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

import { SEQUENCIA, CAMPANHA_LEMBRETE } from '../emails-agendados.mjs'
import { Router } from 'express'
import crypto from 'node:crypto'

import { novoId, origemPermitida } from './seguranca.mjs'
import { normalizarEmail, emailValido } from './conta.mjs'
import { EMAIL_ADMIN, quizMaisRecenteDoEmail } from './cortesia.mjs'
import { envioLigado } from '../email.mjs'
import { pacoteE1, VERSOES_E1, RESULTADO_PADRAO } from '../e1/conteudo.mjs'
import { pacotePago } from './conteudo.mjs'
import { PERGUNTAS_DIAG, opcoesDe } from './diag-textos.mjs'
import { vendasAbertas, pendenciasDeVenda, precoEmCentavos, formatarPreco } from './mercadopago.mjs'
import { CAMPOS, edicaoDe, validarCampos, salvarTextos, voltarAoOriginal, marcarExcluida } from '../edicoes.mjs'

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
      // Acompanhamento do quiz de escala (Lote 1), desde que entrou no ar: perfis e empates.
      const NOVO = 'HM_QUIZ_V3_SCALE'
      const [nv] = await q(
        `SELECT COUNT(*) AS terminaram, SUM(CASE WHEN r.technical_tie = 1 THEN 1 ELSE 0 END) AS empates
           FROM quiz_results r JOIN quiz_sessions s ON s.id = r.session_id
          WHERE s.quiz_version = ? AND ${FORA}`,
        NOVO,
        EMAIL_ADMIN,
      )
      const perfisNovo = await q(
        `SELECT r.dominant_profile AS perfil, COUNT(*) AS n
           FROM quiz_results r JOIN quiz_sessions s ON s.id = r.session_id
          WHERE s.quiz_version = ? AND r.technical_tie = 0 AND ${FORA}
          GROUP BY r.dominant_profile ORDER BY n DESC`,
        NOVO,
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
        quiz_novo: { terminaram: n(nv?.terminaram), empates: n(nv?.empates), revisar_com: 30, perfis: perfisNovo.map((p) => ({ perfil: p.perfil, n: n(p.n) })) },
      })
    } catch (err) {
      next(err)
    }
  })

  // ---------------------------------------------------------------- leads (quizzes respondidos)

  /** Filtro comum da lista e da planilha. Fora: a conta de administração. */
  function filtroLeads(req) {
    const onde = ['(l.email IS NULL OR l.email <> ?)']
    const args = [EMAIL_ADMIN]
    if (req.query.so_email === '1') onde.push('l.id IS NOT NULL')
    const busca = String(req.query.busca || '').trim().slice(0, 120)
    if (busca) {
      onde.push('(l.email LIKE ? OR l.first_name LIKE ?)')
      args.push(`%${busca}%`, `%${busca}%`)
    }
    return { onde, args }
  }
  const SQL_LEADS = `SELECT s.id, r.calculated_at AS em, l.first_name AS nome, l.email, l.marketing_opt_in AS aceitou,
                            r.dominant_profile AS a, r.secondary_profile AS b, r.technical_tie AS empate, s.utm_source AS origem
                       FROM quiz_results r JOIN quiz_sessions s ON s.id = r.session_id LEFT JOIN leads l ON l.id = s.lead_id`
  const linhaLead = (x) => ({
    id: x.id, em: x.em, nome: x.nome || null, email: x.email || null, whatsapp: null, aceitou_contato: Boolean(Number(x.aceitou)),
    principal: x.a || null, secundario: x.b || null, empate: Boolean(Number(x.empate)), origem: x.origem || null,
  })

  /**
   * Leads agrupados por pessoa: quem deixou e-mail vira um grupo só, com todos
   * os quizzes que fez; quem não deixou aparece um por quiz.
   */
  r.get('/leads', async (req, res, next) => {
    try {
      const { onde, args } = filtroLeads(req)
      const [tot] = await q(
        `SELECT COUNT(*) AS total, COUNT(DISTINCT l.id) AS pessoas, SUM(CASE WHEN l.id IS NOT NULL THEN 1 ELSE 0 END) AS com_email,
                COUNT(DISTINCT CASE WHEN l.marketing_opt_in = 1 THEN l.id END) AS aceitaram
           FROM quiz_results r JOIN quiz_sessions s ON s.id = r.session_id LEFT JOIN leads l ON l.id = s.lead_id
          WHERE (l.email IS NULL OR l.email <> ?)`,
        EMAIL_ADMIN,
      )
      const limite = 40
      const antes = req.query.antes ? new Date(String(req.query.antes)) : null
      const ter = antes && !Number.isNaN(antes.getTime()) ? 'HAVING ultimo < ?' : ''
      const grupos = await q(
        `SELECT COALESCE(l.id, CONCAT('s:', s.id)) AS chave, MAX(r.calculated_at) AS ultimo, COUNT(*) AS n
           FROM quiz_results r JOIN quiz_sessions s ON s.id = r.session_id LEFT JOIN leads l ON l.id = s.lead_id
          WHERE ${onde.join(' AND ')}
          GROUP BY chave ${ter} ORDER BY ultimo DESC LIMIT ${limite + 1}`,
        ...args,
        ...(ter ? [antes] : []),
      )
      const pagina = grupos.slice(0, limite)
      const leadIds = pagina.filter((g) => !g.chave.startsWith('s:')).map((g) => g.chave)
      const sessIds = pagina.filter((g) => g.chave.startsWith('s:')).map((g) => g.chave.slice(2))
      const conds = []
      const a2 = []
      if (leadIds.length) { conds.push(`s.lead_id IN (${leadIds.map(() => '?').join(',')})`); a2.push(...leadIds) }
      if (sessIds.length) { conds.push(`s.id IN (${sessIds.map(() => '?').join(',')})`); a2.push(...sessIds) }
      const quizzes = conds.length ? await q(`${SQL_LEADS} WHERE ${conds.join(' OR ')} ORDER BY r.calculated_at DESC`, ...a2) : []
      const porChave = new Map()
      const chaveDe = (x) => (x.email ? 'L' + x.email : 's:' + x.id)
      for (const x of quizzes) {
        const k = chaveDe(x)
        if (!porChave.has(k)) porChave.set(k, [])
        porChave.get(k).push(linhaLead(x))
      }
      const lista = []
      for (const x of quizzes) {
        const k = chaveDe(x)
        const qs = porChave.get(k)
        if (!qs || lista.some((g) => g.chave === k)) continue
        const u = qs[0]
        lista.push({
          chave: k, nome: u.nome, email: u.email, whatsapp: u.whatsapp, aceitou_contato: qs.some((z) => z.aceitou_contato),
          ultimo_em: u.em, total: qs.length, quizzes: qs,
        })
      }
      lista.sort((a, b) => new Date(b.ultimo_em) - new Date(a.ultimo_em))
      res.json({
        totais: { respondidos: n(tot.total), pessoas: n(tot.pessoas), com_email: n(tot.com_email), aceitaram: n(tot.aceitaram) },
        grupos: lista,
        mais: grupos.length > limite,
        cursor: pagina.length ? pagina[pagina.length - 1].ultimo : null,
      })
    } catch (err) {
      next(err)
    }
  })

  /**
   * Apaga um quiz respondido: a sessão, as 21 respostas e o resultado (em
   * cascata) e os links de acesso a ele. O cadastro da pessoa (nome e e-mail)
   * continua, assim como compras e lista de espera. Fica registrado no histórico.
   */
  r.delete('/leads/:id', async (req, res, next) => {
    try {
      const [x] = await q(`${SQL_LEADS} WHERE s.id = ? AND (l.email IS NULL OR l.email <> ?)`, String(req.params.id), EMAIL_ADMIN)
      if (!x) return res.status(404).json({ error: 'Quiz não encontrado.', code: 'NAO_ENCONTRADO' })
      await db.$transaction([
        db.$executeRawUnsafe('DELETE FROM access_tokens WHERE quiz_session_id = ?', x.id),
        db.$executeRawUnsafe('DELETE FROM quiz_sessions WHERE id = ?', x.id),
        db.$executeRawUnsafe(
          'INSERT INTO admin_content_log (id, scope, kind, item_id, action, before_json, after_json, by_email, created_at) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, NOW(3))',
          novoId(), 'lead', 'quiz', x.id, 'apagar',
          JSON.stringify({ email: x.email || null, em: x.em, principal: x.a || null, secundario: x.b || null, empate: Boolean(Number(x.empate)) }),
          req.admin.email,
        ),
      ])
      res.json({ ok: true })
    } catch (err) {
      next(err)
    }
  })

  /** As respostas de um quiz, na ordem das perguntas, com o texto de cada opção escolhida. */
  r.get('/leads/:id/respostas', async (req, res, next) => {
    try {
      const [x] = await q(`${SQL_LEADS} WHERE s.id = ? AND (l.email IS NULL OR l.email <> ?)`, String(req.params.id), EMAIL_ADMIN)
      if (!x) return res.status(404).json({ error: 'Quiz não encontrado.', code: 'NAO_ENCONTRADO' })
      const respostas = await q(
        `SELECT qq.position AS n, qq.question_text AS pergunta, a.selected_option_key AS letra, o.option_text AS resposta, a.profile_code AS perfil
           FROM quiz_answers a
           LEFT JOIN quiz_questions qq ON qq.question_id = a.question_id AND qq.quiz_version = a.quiz_version
           LEFT JOIN quiz_options o ON o.option_id = a.selected_option_id AND o.quiz_version = a.quiz_version
          WHERE a.session_id = ?
          ORDER BY qq.position, a.question_id`,
        x.id,
      )
      const [pontos] = await q('SELECT profile_scores FROM quiz_results WHERE session_id = ?', x.id)
      let pontuacao = null
      try { pontuacao = typeof pontos?.profile_scores === 'string' ? JSON.parse(pontos.profile_scores) : pontos?.profile_scores || null } catch {}
      res.json({
        lead: linhaLead(x),
        pontuacao,
        respostas: respostas.map((r) => ({ n: n(r.n), pergunta: r.pergunta, letra: r.letra, resposta: r.resposta, perfil: r.perfil })),
      })
    } catch (err) {
      next(err)
    }
  })

  /**
   * Link para abrir o resultado de um quiz exatamente como a pessoa vê (o
   * mesmo link do e-mail, /r/…). Vale 7 dias e não é enviado para ninguém.
   * Funciona também para os quizzes da conta de administração (de teste).
   */
  r.post('/leads/:id/link', async (req, res, next) => {
    try {
      const [x] = await q(
        'SELECT s.id, s.lead_id, r.id AS rid FROM quiz_sessions s JOIN quiz_results r ON r.session_id = s.id WHERE s.id = ?',
        String(req.params.id),
      )
      if (!x) return res.status(404).json({ error: 'Quiz não encontrado.', code: 'NAO_ENCONTRADO' })
      if (!x.lead_id) return res.status(400).json({ error: 'Este quiz foi feito sem nome e e-mail, então não tem link de resultado.', code: 'SEM_LEAD' })
      const bruto = crypto.randomBytes(32).toString('hex')
      await db.accessToken.create({
        data: {
          leadId: x.lead_id,
          purpose: 'view_results',
          tokenHash: crypto.createHash('sha256').update(bruto).digest('hex'),
          status: 'active',
          expiresAt: new Date(Date.now() + 7 * DIA),
          quizSessionId: x.id,
          quizResultId: x.rid,
        },
      })
      res.json({ link: `/r/${bruto}` })
    } catch (err) {
      next(err)
    }
  })

  /** Histórico do que foi feito na área administrativa (edições, exclusões), mais recente primeiro. */
  r.get('/historico', async (req, res, next) => {
    try {
      const l = await q('SELECT scope, kind, item_id, action, before_json, by_email, created_at FROM admin_content_log ORDER BY created_at DESC LIMIT 200')
      res.json({ itens: l.map((x) => ({ escopo: x.scope, tipo: x.kind, item: x.item_id, acao: x.action, antes: x.before_json, por: x.by_email, em: x.created_at })) })
    } catch (err) {
      next(err)
    }
  })

  /** Planilha com os mesmos filtros da tela (até 10 mil linhas). */
  r.get('/leads.csv', async (req, res, next) => {
    try {
      const { onde, args } = filtroLeads(req)
      const l = await q(`${SQL_LEADS} WHERE ${onde.join(' AND ')} ORDER BY r.calculated_at DESC LIMIT 10000`, ...args)
      // Aspas sempre; e um apóstrofo antes de =, +, - ou @ para o Excel não ler como fórmula.
      const cel = (v) => '"' + String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"'
      const linhas = [['data', 'nome', 'email', 'whatsapp', 'perfil_principal', 'perfil_secundario', 'empate', 'aceitou_contato', 'origem'].join(';')].concat(
        l.map(linhaLead).map((x) =>
          [x.em ? new Date(x.em).toISOString().slice(0, 10) : '', x.nome, x.email, x.whatsapp, x.principal, x.secundario, x.empate ? 'sim' : 'não', x.aceitou_contato ? 'sim' : 'não', x.origem]
            .map(cel)
            .join(';'),
        ),
      )
      res.set('Content-Type', 'text/csv; charset=utf-8')
      res.set('Content-Disposition', 'attachment; filename="leads-quiz.csv"')
      res.send('﻿' + linhas.join('\r\n') + '\r\n')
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
        // Situação da venda: só nomes de variáveis que faltam, nunca valores.
        config: {
          abertas: vendasAbertas(),
          faltam: pendenciasDeVenda(),
          preco: precoEmCentavos() ? formatarPreco(precoEmCentavos()) : null,
          link: (process.env.SITE_URL || '').replace(/\/+$/, '') + '/comprar-mapa/',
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
      `SELECT s.id, r.dominant_profile AS a, r.secondary_profile AS b, r.technical_tie AS empate, r.calculated_at AS em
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
      quiz: quiz.map((x) => ({ id: x.id, principal: x.a, secundario: x.b, empate: Boolean(x.empate), em: x.em })),
      na_lista_de_espera: espera.length ? espera[0].created_at : null,
      diagnosticos: diagnosticos.map((d) => ({ status: d.status, comecou: d.created_at, terminou: d.completed_at })),
    }
  }

  function emailDo(req) {
    const email = normalizarEmail(req.body?.email ?? req.query.email)
    return emailValido(email) ? email : null
  }

  /**
   * T19: por campanha e por criativo, no período: quizzes iniciados, e-mails
   * deixados e compras pagas (com a receita). Fora: o quiz dentro do Mapa,
   * a conta de administração e as cortesias.
   */
  r.get('/origens', async (req, res, next) => {
    try {
      const dias = Math.min(Math.max(parseInt(req.query.dias, 10) || 30, 1), 365)
      const desde = new Date(Date.now() - dias * DIA)
      const quizzes = await q(
        `SELECT s.utm_source AS fonte, s.utm_campaign AS campanha, s.utm_content AS criativo,
                COUNT(*) AS quizzes, SUM(CASE WHEN s.lead_id IS NOT NULL THEN 1 ELSE 0 END) AS emails
           FROM quiz_sessions s LEFT JOIN leads l ON l.id = s.lead_id
          WHERE s.created_at >= ? AND (s.utm_source IS NULL OR s.utm_source <> 'mapa_pago') AND (l.email IS NULL OR l.email <> ?)
          GROUP BY fonte, campanha, criativo`,
        desde, EMAIL_ADMIN,
      )
      const compras = await q(
        `SELECT o.utm_source AS fonte, o.utm_campaign AS campanha, o.utm_content AS criativo,
                COUNT(*) AS compras, SUM(p.amount_cents) AS receita
           FROM paid_purchases p LEFT JOIN paid_origins o ON o.kind = 'compra' AND o.ref_id = p.id
          WHERE p.status = 'approved' AND p.provider <> 'cortesia' AND p.paid_at >= ? AND p.email <> ?
          GROUP BY fonte, campanha, criativo`,
        desde, EMAIL_ADMIN,
      )
      const linhas = new Map()
      const chave = (x) => [x.fonte || '', x.campanha || '', x.criativo || ''].join('\u0001')
      const linha = (x) => {
        const k = chave(x)
        if (!linhas.has(k)) linhas.set(k, { fonte: x.fonte || null, campanha: x.campanha || null, criativo: x.criativo || null, quizzes: 0, emails: 0, compras: 0, receita_centavos: 0 })
        return linhas.get(k)
      }
      for (const x of quizzes) { const l = linha(x); l.quizzes += n(x.quizzes); l.emails += n(x.emails) }
      for (const x of compras) { const l = linha(x); l.compras += n(x.compras); l.receita_centavos += n(x.receita) }
      const lista = [...linhas.values()].sort((a, b) => b.compras - a.compras || b.emails - a.emails || b.quizzes - a.quizzes)
      const total = lista.reduce((t, l) => ({ quizzes: t.quizzes + l.quizzes, emails: t.emails + l.emails, compras: t.compras + l.compras, receita_centavos: t.receita_centavos + l.receita_centavos }), { quizzes: 0, emails: 0, compras: 0, receita_centavos: 0 })
      res.json({ dias, linhas: lista, total })
    } catch (err) {
      next(err)
    }
  })

  /** T23: uma linha por e-mail da sequência (e o lembrete): enviados, quem saiu da lista e compras pelas UTMs. */
  r.get('/emails', async (_req, res, next) => {
    try {
      const linhas = []
      for (const e of [...SEQUENCIA.map((s) => ({ tipo: `seq${s.n}`, campanha: s.campanha, nome: `E-mail ${s.n} · dia ${s.dias}`, sair: `sair_email${s.n}` })), { tipo: CAMPANHA_LEMBRETE, campanha: CAMPANHA_LEMBRETE, nome: 'Lembrete de compra', sair: null }]) {
        const [env] = await q("SELECT COUNT(*) AS n FROM communication_logs WHERE communication_type = ? AND status = 'sent'", e.tipo)
        const [sa] = e.sair ? await q('SELECT COUNT(DISTINCT lead_id) AS n FROM access_tokens WHERE purpose = ? AND used_at IS NOT NULL', e.sair) : [{ n: null }]
        const [co] = await q(
          `SELECT COUNT(*) AS n, SUM(p.amount_cents) AS receita FROM paid_purchases p JOIN paid_origins o ON o.kind = 'compra' AND o.ref_id = p.id
            WHERE p.status = 'approved' AND p.provider <> 'cortesia' AND o.utm_source = 'email' AND o.utm_campaign = ?`,
          e.campanha,
        )
        linhas.push({ nome: e.nome, campanha: e.campanha, enviados: n(env.n), sairam: sa.n === null ? null : n(sa.n), compras: n(co.n), receita_centavos: n(co.receita) })
      }
      res.json({ linhas })
    } catch (err) {
      next(err)
    }
  })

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
      // Cortesia dada pela equipe: liga o Mapa ao quiz mais recente daquele e-mail, se houver (T01).
      // Sem quiz, a pessoa responde o quiz no começo da entrevista do Mapa (T13).
      const quizResultId = await quizMaisRecenteDoEmail(db, email)
      await x(
        `INSERT INTO paid_purchases (id, email, first_name, user_id, quiz_result_id, provider, external_reference, status, amount_cents, currency, paid_at, access_until, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 'cortesia', ?, 'approved', 0, 'BRL', ?, ?, ?, ?)`,
        novoId(), email, nome, user.id, quizResultId, 'cortesia-' + novoId(), agora, ate, agora, agora,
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

  // ---------------------------------------------------------------- conteúdo: perfis, habilidades e rendas

  const E1 = () => pacoteE1(VERSOES_E1[RESULTADO_PADRAO])
  const ESCOPOS = { e1: 'Quiz gratuito', pago: 'Mapa pago' }

  /** Item do pacote, sem edições. */
  function original(escopo, tipo, id) {
    if (escopo === 'e1') {
      const P = E1()
      if (tipo === 'perfil') return P.perfis.get(id)
      if (tipo === 'habilidade') return P.habilidades.find((h) => h.skill_id === id && h.status === 'active')
      if (tipo === 'renda') {
        const x = P.rendas.get(id)
        return x && x.status === 'active' ? x : undefined
      }
    }
    if (escopo === 'pago' && tipo === 'renda') return pacotePago().rendas.get(id)
    if (escopo === 'pago' && tipo === 'diag_pergunta') {
      const p = PERGUNTAS_DIAG.find((x) => x.campo === id)
      return p ? { titulo: p.titulo, ajuda: p.ajuda } : undefined
    }
    if (escopo === 'pago' && tipo === 'diag_opcao') {
      const [fonte, chave] = String(id).split(':')
      if (!fonte || chave === undefined || fonte === 'blocos_q4' || !pacotePago().diagnostico[fonte]) return undefined
      const o = opcoesDe(pacotePago().diagnostico, fonte).find((x) => x[0] === chave)
      return o ? { texto: o[1] } : undefined
    }
    if (escopo === 'quiz') return originalDoQuiz(tipo, id)
    return undefined
  }

  /** Pergunta ou alternativa do quiz gratuito como está no banco (o conteúdo oficial). */
  async function originalDoQuiz(tipo, id) {
    if (tipo === 'pergunta') {
      const [x] = await q("SELECT question_text FROM quiz_questions WHERE question_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1", id)
      return x ? { text: x.question_text } : undefined
    }
    if (tipo === 'opcao') {
      const [x] = await q("SELECT option_text FROM quiz_options WHERE option_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1", id)
      return x ? { text: x.option_text } : undefined
    }
    return undefined
  }

  /** Textos atuais, originais e se foi editado/excluído. */
  function vista(escopo, tipo, id, obj) {
    const e = edicaoDe(escopo, tipo, id)
    const textos = {}
    const orig = {}
    for (const k of CAMPOS[escopo][tipo]) {
      orig[k] = obj[k] ?? ''
      textos[k] = typeof e?.dados?.[k] === 'string' ? e.dados[k] : orig[k]
    }
    return { textos, original: orig, editado: Boolean(e && Object.keys(e.dados).length), excluida: Boolean(e?.excluida) }
  }

  /** Em quais pares do quiz gratuito cada renda aparece. */
  function usoNoGratuito() {
    const uso = new Map()
    for (const cur of E1().curadorias.values()) {
      for (const id of [...cur.highlight_ids, ...cur.additional_ids]) {
        const u = uso.get(id) || { pares: 0, destaque: 0 }
        u.pares += 1
        if (cur.highlight_ids.includes(id)) u.destaque += 1
        uso.set(id, u)
      }
    }
    return uso
  }

  function itemRenda(escopo, r, uso, noOutro) {
    return {
      id: r.opportunity_id,
      familia: r.opportunity_family,
      ...vista(escopo, 'renda', r.opportunity_id, r),
      ...(escopo === 'e1' ? { uso: uso.get(r.opportunity_id) || { pares: 0, destaque: 0 } } : {}),
      tambem_no_outro: noOutro.has(r.opportunity_id),
    }
  }

  r.get('/conteudo/perfis', (_req, res, next) => {
    try {
      const P = E1()
      res.json({
        perfis: [...P.perfis.values()].map((p) => ({ code: p.code, nome: p.name, ...vista('e1', 'perfil', p.code, p) })),
        habilidades: P.habilidades
          .filter((h) => h.status === 'active')
          .map((h) => ({ id: h.skill_id, perfil: h.primary_profile, no_quiz: Boolean(h.free_display), ordem: h.free_order ?? null, ...vista('e1', 'habilidade', h.skill_id, h) })),
      })
    } catch (err) {
      next(err)
    }
  })

  r.get('/conteudo/rendas', (req, res, next) => {
    try {
      const escopo = req.query.escopo === 'pago' ? 'pago' : 'e1'
      const P = E1()
      const doGratuito = [...P.rendas.values()].filter((x) => x.status === 'active')
      const doPago = pacotePago().biblioteca
      const lista = escopo === 'e1' ? doGratuito : doPago
      const outro = new Set((escopo === 'e1' ? doPago : doGratuito).map((x) => x.opportunity_id))
      const uso = usoNoGratuito()
      res.json({ escopo, nome: ESCOPOS[escopo], rendas: lista.map((x) => itemRenda(escopo, x, uso, outro)) })
    } catch (err) {
      next(err)
    }
  })

  async function alvo(req, res) {
    const { escopo, tipo, id } = req.params
    if (!CAMPOS[escopo]?.[tipo]) {
      res.status(404).json({ error: 'Conteúdo não encontrado.', code: 'NAO_ENCONTRADO' })
      return null
    }
    const obj = await original(escopo, tipo, id)
    if (!obj) {
      res.status(404).json({ error: 'Conteúdo não encontrado.', code: 'NAO_ENCONTRADO' })
      return null
    }
    return { escopo, tipo, id, obj }
  }

  /** Perguntas do quiz gratuito e da calibragem do Mapa (diagnóstico), com os textos atuais. */
  r.get('/conteudo/perguntas', async (_req, res, next) => {
    try {
      const pergs = await q(
        "SELECT question_id, position, question_text FROM quiz_questions WHERE quiz_version = ? AND status = 'active' ORDER BY position",
        process.env.QUIZ_VERSION || 'HM_QUIZ_V3_SCALE',
      )
      const ops = await q(
        `SELECT o.option_id, o.option_key, o.option_text, o.profile_code, qq.question_id
           FROM quiz_options o JOIN quiz_questions qq ON qq.id = o.question_ref_id
          WHERE qq.quiz_version = ? AND o.status = 'active' ORDER BY qq.position, o.position`,
        process.env.QUIZ_VERSION || 'HM_QUIZ_V3_SCALE',
      )
      const quiz = pergs.map((p) => ({
        id: p.question_id,
        n: n(p.position),
        ...vista('quiz', 'pergunta', p.question_id, { text: p.question_text }),
        opcoes: ops.filter((o) => o.question_id === p.question_id).map((o) => ({
          id: o.option_id, letra: o.option_key, perfil: o.profile_code, ...vista('quiz', 'opcao', o.option_id, { text: o.option_text }),
        })),
      }))
      const D = pacotePago().diagnostico
      const vistas = new Set()
      const diagnostico = PERGUNTAS_DIAG.map((p, i) => {
        const repetida = Boolean(p.fonte) && vistas.has(p.fonte)
        if (p.fonte) vistas.add(p.fonte)
        return {
          id: p.campo,
          n: i + 1,
          unica: Boolean(p.unica),
          fonte: p.fonte,
          mesmas_opcoes_de: repetida ? PERGUNTAS_DIAG.find((x) => x.fonte === p.fonte).campo : null,
          ...vista('pago', 'diag_pergunta', p.campo, { titulo: p.titulo, ajuda: p.ajuda }),
          opcoes: repetida ? [] : opcoesDe(D, p.fonte).map(([k, t]) => ({ id: `${p.fonte}:${k}`, ...vista('pago', 'diag_opcao', `${p.fonte}:${k}`, { texto: t }) })),
        }
      })
      res.json({ quiz, diagnostico })
    } catch (err) {
      next(err)
    }
  })

  /** Edita os textos de um perfil, habilidade ou renda. */
  r.put('/conteudo/:escopo/:tipo/:id', async (req, res, next) => {
    try {
      const a = await alvo(req, res)
      if (!a) return
      const v = validarCampos(a.escopo, a.tipo, req.body)
      if (v.erro) return res.status(400).json({ error: v.erro, code: 'TEXTO' })
      if (!Object.keys(v.dados).length) return res.status(400).json({ error: 'Nada para salvar.', code: 'TEXTO' })
      await salvarTextos(db, { ...a, dados: v.dados, original: a.obj, por: req.admin.email })
      res.json({ ok: true, item: vista(a.escopo, a.tipo, a.id, a.obj) })
    } catch (err) {
      next(err)
    }
  })

  /** Volta os textos ao original publicado. */
  r.post('/conteudo/:escopo/:tipo/:id/original', async (req, res, next) => {
    try {
      const a = await alvo(req, res)
      if (!a) return
      await voltarAoOriginal(db, { ...a, por: req.admin.email })
      res.json({ ok: true, item: vista(a.escopo, a.tipo, a.id, a.obj) })
    } catch (err) {
      next(err)
    }
  })

  /** Exclui ou restaura uma renda extra. */
  for (const [acao, excluir] of [['excluir', true], ['restaurar', false]]) {
    r.post(`/conteudo/:escopo/:tipo/:id/${acao}`, async (req, res, next) => {
      try {
        if (req.params.tipo !== 'renda') return res.status(404).json({ error: 'Só rendas extras podem ser excluídas.', code: 'NAO_ENCONTRADO' })
        const a = await alvo(req, res)
        if (!a) return
        await marcarExcluida(db, { escopo: a.escopo, id: a.id, excluir, por: req.admin.email })
        res.json({ ok: true, item: vista(a.escopo, a.tipo, a.id, a.obj) })
      } catch (err) {
        next(err)
      }
    })
  }

  return { router: r }
}
