/**
 * Conta do produto pago: criar senha pelo link do e-mail, entrar, sair,
 * esqueci a senha.
 *
 * Só quem comprou tem conta: o usuário é criado quando o pagamento é
 * confirmado (mercadopago.mjs), e o primeiro acesso é pelo link de criar senha
 * que vai por e-mail. Não existe cadastro aberto.
 */

import { Router } from 'express'

import { envioLigado, enviar } from '../email.mjs'
import { montarEmailConta, montarEmailReembolso } from './emails.mjs'
import { formaValida } from './tratamento.mjs'
import {
  sha,
  novoToken,
  novoId,
  gerarHashSenha,
  conferirSenha,
  lerCookie,
  gravarCookie,
  apagarCookie,
  origemPermitida,
  SENHA_MIN,
  SENHA_MAX,
  DIAS_SESSAO,
} from './seguranca.mjs'

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const HORA = 60 * 60 * 1000
const PRAZO = { criar: 7 * 24 * HORA, trocar: 2 * HORA }

/** Limites de tentativa (janela de 15 minutos para entrar; 1 hora para pedir link). */
export const LIMITES = {
  entrarPorEmail: 5,
  entrarPorIp: 30,
  linkPorEmail: 3,
}

export const normalizarEmail = (e) => String(e || '').trim().toLowerCase()
export const emailValido = (e) => EMAIL_OK.test(e) && e.length <= 190

const siteUrl = () => (process.env.SITE_URL || '').replace(/\/+$/, '')

export function criarConta(db) {
  const q = (sql, ...args) => db.$queryRawUnsafe(sql, ...args)
  const x = (sql, ...args) => db.$executeRawUnsafe(sql, ...args)

  // ---------------------------------------------------------------- acesso

  /** Compra aprovada e dentro do prazo, para este usuário. */
  async function acessoAtivo(user) {
    const linhas = await q(
      `SELECT access_until FROM paid_purchases
        WHERE (user_id = ? OR email = ?) AND status = 'approved' AND access_until > ?
        ORDER BY access_until DESC LIMIT 1`,
      user.id,
      user.email,
      new Date(),
    )
    return linhas[0]?.access_until || null
  }

  async function usuarioDaSessao(req) {
    const token = lerCookie(req)
    if (!token || !/^[0-9a-f]{64}$/.test(token)) return null
    const linhas = await q(
      `SELECT id, user_id FROM paid_login_sessions
        WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > ? LIMIT 1`,
      sha(token),
      new Date(),
    )
    if (!linhas.length) return null
    const user = await db.user.findUnique({ where: { id: linhas[0].user_id } })
    if (!user) return null
    return { user, sessaoId: linhas[0].id }
  }

  /** Middleware: exige estar logado e com acesso ativo. */
  async function exigirAcesso(req, res, next) {
    try {
      const s = await usuarioDaSessao(req)
      if (!s) return res.status(401).json({ error: 'Entre na sua conta para continuar.', code: 'LOGIN' })
      const ate = await acessoAtivo(s.user)
      if (!ate) return res.status(403).json({ error: 'Seu acesso ao Mapa terminou ou não está ativo.', code: 'SEM_ACESSO' })
      req.conta = { user: s.user, acessoAte: ate }
      next()
    } catch (err) {
      next(err)
    }
  }

  async function abrirSessao(res, userId) {
    const token = novoToken()
    await x(
      'INSERT INTO paid_login_sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)',
      novoId(),
      userId,
      sha(token),
      new Date(Date.now() + DIAS_SESSAO * 24 * HORA),
      new Date(),
    )
    gravarCookie(res, token)
  }

  // ---------------------------------------------------------------- como prefere ser chamada

  async function formaDe(userId) {
    const l = await q('SELECT call_form FROM paid_user_settings WHERE user_id = ? LIMIT 1', userId)
    return l[0]?.call_form || null
  }
  async function gravarForma(userId, forma) {
    await x(
      `INSERT INTO paid_user_settings (user_id, call_form, updated_at) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE call_form = VALUES(call_form), updated_at = VALUES(updated_at)`,
      userId,
      forma,
      new Date(),
    )
  }

  // ---------------------------------------------------------------- limite de tentativas

  async function tentativas(chave, janelaMs) {
    const linhas = await q(
      'SELECT COUNT(*) AS n FROM paid_login_attempts WHERE key_hash = ? AND created_at > ?',
      sha(chave),
      new Date(Date.now() - janelaMs),
    )
    return Number(linhas[0].n)
  }
  const anotar = async (chave) => {
    await x('INSERT INTO paid_login_attempts (id, key_hash, created_at) VALUES (?, ?, ?)', novoId(), sha(chave), new Date())
    // T17: a política de privacidade promete guardar as tentativas por no máximo 1 dia.
    await x('DELETE FROM paid_login_attempts WHERE created_at < ?', new Date(Date.now() - 24 * 60 * 60 * 1000))
  }

  // ---------------------------------------------------------------- links de senha

  /**
   * Cria um link de criar ou trocar senha e manda por e-mail. Nunca lança:
   * se o envio falhar, a pessoa pode pedir outro em "Esqueci minha senha".
   */
  async function enviarLinkSenha(user, tipo, firstName) {
    try {
      const token = novoToken()
      const proposito = tipo === 'trocar' ? 'trocar' : 'criar'
      await x(
        'INSERT INTO paid_password_tokens (id, user_id, purpose, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        novoId(),
        user.id,
        proposito,
        sha(token),
        new Date(Date.now() + PRAZO[proposito]),
        new Date(),
      )
      const link = `${siteUrl()}/mapa/#senha/${token}`
      // Devolve o link também, para a área administrativa poder copiar e mandar por outro meio.
      let enviado = false
      try {
        enviado = await mandar(user.email, montarEmailConta({ tipo: proposito, firstName: firstName ?? user.name, link }))
      } catch (err) {
        console.error('falha ao enviar o link de senha:', err.message)
      }
      return { link, enviado }
    } catch (err) {
      console.error('falha ao criar o link de senha:', err.message)
      return null
    }
  }

  /** Aviso de acesso renovado, para quem já tem senha. */
  async function avisarAcessoLiberado(user, firstName) {
    try {
      const link = `${siteUrl()}/mapa/#entrar`
      await mandar(user.email, montarEmailConta({ tipo: 'liberado', firstName: firstName ?? user.name, link }))
    } catch (err) {
      console.error('falha ao avisar o acesso liberado:', err.message)
    }
  }

  /** T22: confirmação do reembolso. Nunca lança. */
  async function avisarReembolso(email, firstName) {
    try {
      return await mandar(email, montarEmailReembolso(firstName))
    } catch (err) {
      console.error('falha ao avisar o reembolso:', err.message)
      return false
    }
  }

  async function mandar(para, { assunto, html, texto }) {
    if (!envioLigado()) {
      console.warn(`[e-mail desligado] "${assunto}" para ${para.replace(/(.).*@/, '$1***@')} não foi enviado.`)
      return false
    }
    await enviar({ para, assunto, html, texto })
    return true
  }

  // ---------------------------------------------------------------- rotas

  const r = Router()

  r.use((req, res, next) => {
    if (req.method !== 'GET' && !origemPermitida(req)) {
      return res.status(403).json({ error: 'Pedido recusado.', code: 'ORIGEM' })
    }
    res.set('Cache-Control', 'no-store')
    next()
  })

  /** Quem está logado (ou 401). A tela usa para decidir entre o caderno e a página de entrar. */
  r.get('/', async (req, res, next) => {
    try {
      const s = await usuarioDaSessao(req)
      if (!s) return res.status(401).json({ error: 'Não entrou.', code: 'LOGIN' })
      const ate = await acessoAtivo(s.user)
      res.json({
        nome: s.user.name || null,
        email: s.user.email,
        tem_acesso: Boolean(ate),
        acesso_ate: ate,
        forma_tratamento: await formaDe(s.user.id),
      })
    } catch (err) {
      next(err)
    }
  })

  /** Criar ou trocar a senha pelo link do e-mail. Já entra na conta. */
  r.post('/senha', async (req, res, next) => {
    try {
      const token = String(req.body?.token || '')
      const senha = String(req.body?.senha ?? '')
      if (!/^[0-9a-f]{64}$/.test(token)) {
        return res.status(400).json({ error: 'Este link não é válido.', code: 'LINK' })
      }
      if (senha.length < SENHA_MIN || senha.length > SENHA_MAX) {
        return res.status(400).json({ error: `A senha precisa ter pelo menos ${SENHA_MIN} caracteres.`, code: 'SENHA' })
      }
      const linhas = await q(
        'SELECT id, user_id, used_at, expires_at FROM paid_password_tokens WHERE token_hash = ? LIMIT 1',
        sha(token),
      )
      const forma = req.body?.forma ?? null
      if (forma !== null && !formaValida(forma)) {
        return res.status(400).json({ error: 'Escolha inválida.', code: 'FORMA' })
      }
      const t = linhas[0]
      if (!t || t.used_at || new Date(t.expires_at) < new Date()) {
        return res.status(400).json({
          error: 'Este link já foi usado ou venceu. Peça outro em "Esqueci minha senha".',
          code: 'LINK_VENCIDO',
        })
      }
      // Marca o uso antes de trocar a senha: dois cliques no mesmo link não passam os dois.
      const usado = await x('UPDATE paid_password_tokens SET used_at = ? WHERE id = ? AND used_at IS NULL', new Date(), t.id)
      if (!usado) return res.status(400).json({ error: 'Este link já foi usado.', code: 'LINK_VENCIDO' })

      const hash = await gerarHashSenha(senha)
      const agora = new Date()
      const user = await db.user.update({
        where: { id: t.user_id },
        data: { passwordHash: hash, emailVerifiedAt: agora },
      })
      // Trocar a senha encerra as sessões abertas em outros aparelhos.
      await x('UPDATE paid_login_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL', agora, user.id)
      if (forma) await gravarForma(user.id, forma)
      await abrirSessao(res, user.id)
      res.json({ ok: true })
    } catch (err) {
      next(err)
    }
  })

  /** Muda como a pessoa prefere ser chamada ("feminino", "masculino" ou "perfil"). */
  r.put('/tratamento', async (req, res, next) => {
    try {
      const s = await usuarioDaSessao(req)
      if (!s) return res.status(401).json({ error: 'Entre na sua conta para continuar.', code: 'LOGIN' })
      const forma = req.body?.forma
      if (!formaValida(forma)) return res.status(400).json({ error: 'Escolha inválida.', code: 'FORMA' })
      await gravarForma(s.user.id, forma)
      res.json({ ok: true, forma_tratamento: forma })
    } catch (err) {
      next(err)
    }
  })

  r.post('/entrar', async (req, res, next) => {
    try {
      const email = normalizarEmail(req.body?.email)
      const senha = String(req.body?.senha ?? '')
      const ip = String(req.ip || '')
      if (!emailValido(email) || !senha || senha.length > SENHA_MAX) {
        return res.status(400).json({ error: 'Informe seu e-mail e sua senha.', code: 'DADOS' })
      }
      const janela = 15 * 60 * 1000
      if (
        (await tentativas(`entrar:${email}`, janela)) >= LIMITES.entrarPorEmail ||
        (await tentativas(`ip:${ip}`, janela)) >= LIMITES.entrarPorIp
      ) {
        return res.status(429).json({
          error: 'Muitas tentativas seguidas. Espere 15 minutos ou use "Esqueci minha senha".',
          code: 'LIMITE',
        })
      }
      const user = await db.user.findUnique({ where: { email } })
      const certo = await conferirSenha(senha, user?.passwordHash || null)
      if (!user || !certo) {
        await anotar(`entrar:${email}`)
        await anotar(`ip:${ip}`)
        return res.status(401).json({ error: 'E-mail ou senha não conferem.', code: 'SENHA_ERRADA' })
      }
      await abrirSessao(res, user.id)
      res.json({ ok: true, tem_acesso: Boolean(await acessoAtivo(user)) })
    } catch (err) {
      next(err)
    }
  })

  r.post('/sair', async (req, res, next) => {
    try {
      const token = lerCookie(req)
      if (token) {
        await x('UPDATE paid_login_sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL', new Date(), sha(token))
      }
      apagarCookie(res)
      res.json({ ok: true })
    } catch (err) {
      next(err)
    }
  })

  /**
   * Esqueci minha senha. A resposta é sempre a mesma, exista a conta ou não,
   * para a página não servir de consulta de quem comprou.
   * Quem comprou e nunca criou a senha recebe o link de criar.
   */
  r.post('/esqueci', async (req, res, next) => {
    try {
      const email = normalizarEmail(req.body?.email)
      if (!emailValido(email)) return res.status(400).json({ error: 'Informe um e-mail válido.', code: 'EMAIL' })
      const resposta = { ok: true, mensagem: 'Se este e-mail tiver acesso ao Mapa, você vai receber um link em alguns minutos.' }
      if ((await tentativas(`link:${email}`, HORA)) >= LIMITES.linkPorEmail) return res.json(resposta)
      await anotar(`link:${email}`)
      const user = await db.user.findUnique({ where: { email } })
      if (user && (await acessoAtivo(user))) {
        await enviarLinkSenha(user, user.passwordHash ? 'trocar' : 'criar')
      }
      res.json(resposta)
    } catch (err) {
      next(err)
    }
  })

  return { router: r, exigirAcesso, usuarioDaSessao, acessoAtivo, enviarLinkSenha, avisarAcessoLiberado, avisarReembolso, formaDe }
}
