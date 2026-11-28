/**
 * Área administrativa (/admin): números do quiz, lista de espera do Mapa,
 * vendas e acessos, e ações sobre uma pessoa.
 *
 * Só entra quem estiver logado com uma conta de administração: a conta
 * admin@habilidademonetizada.com e, se houver, os e-mails da variável
 * ADMIN_EMAILS (separados por vírgula). O login é o mesmo da área de membros.
 *
 * Os números deixam de fora a conta de administração e os resultados de exemplo.
 */

import { Router } from 'express'

import { novoId, origemPermitida } from './seguranca.mjs'
import { normalizarEmail, emailValido } from './conta.mjs'
import { EMAIL_ADMIN } from './cortesia.mjs'
import { envioLigado } from '../email.mjs'

const DIA = 24 * 60 * 60 * 1000
const MESES_CORTESIA = 12

export function emailsAdmin() {
  const extra = String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(normalizarEmail)
    .filter(emailValido)
  return new Set([EMAIL_ADMIN, ...extra])
}

export function criarAdmin(db, conta) {
  const q = (sql, ...a) => db.$queryRawUnsafe(sql, ...a)
  const x = (sql, ...a) => db.$executeRawUnsafe(sql, ...a)
  const n = (v) => Number(v || 0)

  async function exigirAdmin(req, res, next) {
    try {
      const s = await conta.usuarioDaSessao(req)
      if (!s) return res.status(401).json({ error: 'Entre com a conta de administração.', code: 'LOGIN' })
      if (!emailsAdmin().has(s.user.email)) return res.status(403).json({ error: 'Esta conta não tem acesso à área administrativa.', code: 'NAO_ADMIN' })
      req.admin = s.user
      next()
    } catch (err) {
      next(err)
    }
  }

  const r = Router()
  r.use((req, res, next) => {
    if (req.method !== 'GET' && !origemPermitida(req)) return res.status(403).json({ error: 'Pedido recusado.', code: 'ORIGEM' })
    res.set('Cache-Control', 'no-store')
    next()
  })
  r.use(exigirAdmin)

  /** Quem está na área administrativa. */
  r.get('/eu', (req, res) => res.json({ email: req.admin.email, nome: req.admin.name || null, envio_email: envioLigado() }))

  // ---------------------------------------------------------------- números do quiz

  r.get('/quiz', async (req, res, next) => {
    try {
      const dias = Math.max(7, Math.min(365, Number.parseInt(req.query.dias, 10) || 30))
      const desde = new Date(Date.now() - dias * DIA)
      // Fora: a conta de administração (resultado de exemplo).
      const FORA = `(s.lead_id IS NULL OR s.lead_id NOT IN (SELECT id FROM leads WHERE email = ?))`

      const [tot] = await q(
        `SELECT COUNT(*) AS comecaram,
                SUM(CASE WHEN r.id IS NOT NULL THEN 1 ELSE 0 END) AS terminaram,
                SUM(CASE WHEN r.technical_tie = 1 THEN 1 ELSE 0 END) AS empates,
                SUM(CASE WHEN s.lead_id IS NOT NULL THEN 1 ELSE 0 END) AS com_email
           FROM quiz_sessions s LEFT JOIN quiz_results r ON r.session_id = s.id
          WHERE s.created_at >= ? AND ${FORA}`,
        desde,
        EMAIL_ADMIN,
      )
      const porDia = await q(
        `SELECT DATE(s.created_at) AS dia, COUNT(*) AS comecaram, SUM(CASE WHEN r.id IS NOT NULL THEN 1 ELSE 0 END) AS terminaram
           FROM quiz_sessions s LEFT JOIN quiz_results r ON r.session_id = s.id
          WHERE s.created_at >= ? AND ${FORA}
          GROUP BY DATE(s.created_at) ORDER BY dia`,
        desde,
        EMAIL_ADMIN,
      )
      const perfis = await q(
        `SELECT r.dominant_profile AS perfil, COUNT(*) AS n
           FROM quiz_results r JOIN quiz_sessions s ON s.id = r.session_id
          WHERE r.calculated_at >= ? AND r.technical_tie = 0 AND ${FORA}
          GROUP BY r.dominant_profile ORDER BY n DESC`,
        desde,
        EMAIL_ADMIN,
      )
      const combinacoes = await q(
        `SELECT r.dominant_profile AS a, r.secondary_profile AS b, COUNT(*) AS n
           FROM quiz_results r JOIN quiz_sessions s ON s.id = r.session_id
          WHERE r.calculated_at >= ? AND r.technical_tie = 0 AND ${FORA}
          GROUP BY r.dominant_profile, r.secondary_profile ORDER BY n DESC LIMIT 10`,
        desde,
        EMAIL_ADMIN,
      )
      // Um dia sem quiz aparece como zero, para o gráfico não pular dias.
      const mapa = new Map(porDia.map((d) => [new Date(d.dia).toISOString().slice(0, 10), d]))
      const serie = []
      for (let i = dias - 1; i >= 0; i--) {
        const dia = new Date(Date.now() - i * DIA).toISOString().slice(0, 10)
        const d = mapa.get(dia)
        serie.push({ dia, comecaram: n(d?.comecaram), terminaram: n(d?.terminaram) })
      }
      res.json({
        dias,
        totais: { comecaram: n(tot.comecaram), terminaram: n(tot.terminaram), empates: n(tot.empates), com_email: n(tot.com_email) },
        por_dia: serie,
        perfis: perfis.map((p) => ({ perfil: p.perfil, n: n(p.n) })),
        combinacoes: combinacoes.map((c) => ({ principal: c.a, secundario: c.b, n: n(c.n) })),
      })
    } catch (err) {
      next(err)
    }
  })

  // ---------------------------------------------------------------- lista de espera

  async function listaDeEspera() {
    return q('SELECT email, first_name, created_at FROM map_interest ORDER BY created_at DESC')
  }

  r.get('/espera', async (_req, res, next) => {
    try {
      const l = await listaDeEspera()
      res.json({ total: l.length, pessoas: l.map((p) => ({ email: p.email, nome: p.first_name, em: p.created_at })) })
    } catch (err) {
      next(err)
    }
  })

  /** A mesma lista em planilha (CSV, separado por ponto e vírgula, que o Excel em português abre direto). */
  r.get('/espera.csv', async (_req, res, next) => {
    try {
      const l = await listaDeEspera()
      const cel = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"'
      const linhas = [['nome', 'email', 'data'].join(';')].concat(
        l.map((p) => [cel(p.first_name), cel(p.email), cel(new Date(p.created_at).toISOString().slice(0, 10))].join(';')),
      )
      res.set('Content-Type', 'text/csv; charset=utf-8')
      res.set('Content-Disposition', 'attachment; filename="lista-de-espera-mapa.csv"')
      res.send('﻿' + linhas.join('\r\n') + '\r\n')
    } catch (err) {
      next(err)
    }
  })

  // ---------------------------------------------------------------- vendas e acessos

  r.get('/vendas', async (_req, res, next) => {
    try {
      const l = await q(
        `SELECT id, email, first_name, provider, status, provider_status, amount_cents, created_at, paid_at, access_until
           FROM paid_purchases WHERE status <> 'created' OR created_at > ? ORDER BY created_at DESC LIMIT 300`,
        new Date(Date.now() - 2 * DIA),
      )
      const agora = new Date()
      const vendas = l.map((p) => ({
        id: p.id,
        email: p.email,
        nome: p.first_name,
        tipo: p.provider === 'cortesia' ? 'cortesia' : 'compra',
        status: p.status,
        valor_centavos: n(p.amount_cents),
        criada_em: p.created_at,
        paga_em: p.paid_at,
        acesso_ate: p.access_until,
        acesso_ativo: p.status === 'approved' && p.access_until && new Date(p.access_until) > agora,
      }))
      const pagas = vendas.filter((v) => v.tipo === 'compra' && v.status === 'approved')
      res.json({
        resumo: {
          vendas: pagas.length,
          receita_centavos: pagas.reduce((s, v) => s + v.valor_centavos, 0),
          acessos_ativos: vendas.filter((v) => v.acesso_ativo).length,
          em_revisao: vendas.filter((v) => v.status === 'review').length,
          cortesias: vendas.filter((v) => v.tipo === 'cortesia' && v.acesso_ativo).length,
        },
        vendas,
      })
    } catch (err) {
      next(err)
    }
  })

  // ---------------------------------------------------------------- uma pessoa

  async function fichaDe(email) {
    const user = await db.user.findUnique({ where: { email } })
    const compras = await q(
      'SELECT id, provider, status, amount_cents, created_at, paid_at, access_until FROM paid_purchases WHERE email = ? ORDER BY created_at DESC',
      email,
    )
    const quiz = await q(
      `SELECT r.dominant_profile AS a, r.secondary_profile AS b, r.technical_tie AS empate, r.calculated_at AS em
         FROM quiz_results r JOIN quiz_sessions s ON s.id = r.session_id JOIN leads l ON l.id = s.lead_id
        WHERE l.email = ? ORDER BY r.calculated_at DESC LIMIT 5`,
      email,
    )
    const espera = await q('SELECT created_at FROM map_interest WHERE email = ? LIMIT 1', email)
    let diagnosticos = []
    if (user) {
      diagnosticos = await q('SELECT status, created_at, completed_at FROM paid_diagnostics WHERE user_id = ? ORDER BY created_at DESC LIMIT 10', user.id)
    }
    const agora = new Date()
    return {
      email,
      conta: user ? { nome: user.name, tem_senha: Boolean(user.passwordHash), criada_em: user.createdAt } : null,
      acesso_ate: (await conta.acessoAtivo({ id: user?.id || '-', email })) || null,
      compras: compras.map((c) => ({
        id: c.id,
        tipo: c.provider === 'cortesia' ? 'cortesia' : 'compra',
        status: c.status,
        valor_centavos: n(c.amount_cents),
        criada_em: c.created_at,
        acesso_ate: c.access_until,
        ativa: c.status === 'approved' && c.access_until && new Date(c.access_until) > agora,
      })),
      quiz: quiz.map((x) => ({ principal: x.a, secundario: x.b, empate: Boolean(x.empate), em: x.em })),
      na_lista_de_espera: espera.length ? espera[0].created_at : null,
      diagnosticos: diagnosticos.map((d) => ({ status: d.status, comecou: d.created_at, terminou: d.completed_at })),
    }
  }

  function emailDo(req) {
    const email = normalizarEmail(req.body?.email ?? req.query.email)
    return emailValido(email) ? email : null
  }

  r.get('/pessoa', async (req, res, next) => {
    try {
      const email = emailDo(req)
      if (!email) return res.status(400).json({ error: 'Informe um e-mail válido.', code: 'EMAIL' })
      res.json(await fichaDe(email))
    } catch (err) {
      next(err)
    }
  })

  /** Dá acesso de cortesia (12 meses) e manda o link de criar senha para quem ainda não tem. */
  r.post('/pessoa/cortesia', async (req, res, next) => {
    try {
      const email = emailDo(req)
      if (!email) return res.status(400).json({ error: 'Informe um e-mail válido.', code: 'EMAIL' })
      const lead = await db.lead.findUnique({ where: { email } })
      const nome = String(req.body?.nome || '').trim().slice(0, 120) || lead?.firstName || null
      let user = await db.user.findUnique({ where: { email } })
      if (!user) user = await db.user.create({ data: { email, name: nome } })
      const agora = new Date()
      const ate = new Date(agora)
      ate.setMonth(ate.getMonth() + MESES_CORTESIA)
      await x(
        `INSERT INTO paid_purchases (id, email, first_name, user_id, provider, external_reference, status, amount_cents, currency, paid_at, access_until, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'cortesia', ?, 'approved', 0, 'BRL', ?, ?, ?, ?)`,
        novoId(), email, nome, user.id, 'cortesia-' + novoId(), agora, ate, agora, agora,
      )
      const link = user.passwordHash ? null : await conta.enviarLinkSenha(user, 'criar', nome)
      res.json({ ok: true, link: link?.link || null, email_enviado: Boolean(link?.enviado), ficha: await fichaDe(email) })
    } catch (err) {
      next(err)
    }
  })

  /** Encerra todos os acessos ativos da pessoa (compras e cortesias). Não apaga nada. */
  r.post('/pessoa/encerrar', async (req, res, next) => {
    try {
      const email = emailDo(req)
      if (!email) return res.status(400).json({ error: 'Informe um e-mail válido.', code: 'EMAIL' })
      if (emailsAdmin().has(email)) return res.status(400).json({ error: 'Não dá para encerrar o acesso de uma conta de administração por aqui.', code: 'ADMIN' })
      const n2 = await x("UPDATE paid_purchases SET status = 'revoked', updated_at = ? WHERE email = ? AND status = 'approved'", new Date(), email)
      res.json({ ok: true, encerrados: n2, ficha: await fichaDe(email) })
    } catch (err) {
      next(err)
    }
  })

  /** Novo link de criar (ou trocar) senha. Devolve o link para copiar, além de mandar por e-mail. */
  r.post('/pessoa/link', async (req, res, next) => {
    try {
      const email = emailDo(req)
      if (!email) return res.status(400).json({ error: 'Informe um e-mail válido.', code: 'EMAIL' })
      const user = await db.user.findUnique({ where: { email } })
      if (!user) return res.status(404).json({ error: 'Essa pessoa ainda não tem conta. Dê um acesso primeiro.', code: 'SEM_CONTA' })
      const l = await conta.enviarLinkSenha(user, user.passwordHash ? 'trocar' : 'criar')
      if (!l) return res.status(500).json({ error: 'Não foi possível criar o link agora.', code: 'LINK' })
      res.json({ ok: true, link: l.link, email_enviado: l.enviado })
    } catch (err) {
      next(err)
    }
  })

  return { router: r }
}
