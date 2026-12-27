/**
 * Caderno do produto pago: painel, diagnóstico, Mapa e planos de 30 dias.
 * Tudo atrás de login com acesso ativo (conta.exigirAcesso).
 *
 * - O diagnóstico é salvo a cada página (rascunho) e pode ser retomado.
 * - Ao concluir, o Mapa e os planos são montados e congelados no snapshot:
 *   reabrir mostra exatamente o que foi entregue, mesmo que o conteúdo mude.
 * - Refazer o diagnóstico cria um novo; os Mapas anteriores continuam guardados.
 */

import { Router } from 'express'

import { carregarConteudoPago, VERSAO_MAPA, VERSAO_MAPA_V1 } from './conteudo.mjs'
import { promptAB, promptC, INSTRUCAO_PROMPT } from './planos2.mjs'
import { montarPlanoC } from './potencializar.mjs'
import { PERGUNTAS_DIAG } from './diag-textos.mjs'
import { textosDe } from '../edicoes.mjs'
import { validarRespostas } from './diagnostico.mjs'
import { montarMapa } from './mapa.mjs'
import { montarPlano } from './planos.mjs'
import { novoId, origemPermitida } from './seguranca.mjs'
import { saudacao } from './tratamento.mjs'
import { carregarConteudoE1, VERSOES_E1, RESULTADO_PADRAO } from '../e1/conteudo.mjs'
import { readFileSync } from 'node:fs'

/** Habilidades âncora de cada renda do Mapa (T21, "Usada em"). Só tela: não muda a regra. */
const ANCORAS = JSON.parse(readFileSync(new URL('../data/pago/ancoras.json', import.meta.url), 'utf8')).ancoras

const PERFIS = new Set(['EST', 'CRI', 'COM', 'REA', 'SOL', 'CMD', 'PIO'])
const SUFIXO_CONTADOR = ':c'
const ID_OK = /^[0-9a-f-]{36}$/

export function criarCaderno(db, conta, { novaSessaoDoQuiz = null, sessionFromToken = async () => null, ORIGEM_MAPA = 'mapa_pago' } = {}) {
  const q = (sql, ...args) => db.$queryRawUnsafe(sql, ...args)
  const x = (sql, ...args) => db.$executeRawUnsafe(sql, ...args)

  /**
   * Perfis, combinação e habilidades do quiz ligado à compra da pessoa, do jeito
   * que ela viu no resultado (snapshot). Resultado antigo (sem snapshot E1) traz só
   * os perfis. Sem quiz ligado: null, e a entrevista pede o quiz antes (T13).
   *
   * T01 (24/12/2026): o quiz vem só da compra (sessão do quiz no mesmo navegador
   * ou link do e-mail) ou da cortesia dada no admin; nunca de "qualquer quiz com o
   * mesmo e-mail", que qualquer pessoa poderia ter feito.
   */
  async function resultadoGratuito(user) {
    const linhas = await q(
      `SELECT r.dominant_profile AS a, r.secondary_profile AS b, r.result_snapshot AS snap
         FROM paid_purchases p
         JOIN quiz_results r ON r.id = p.quiz_result_id
        WHERE (p.user_id = ? OR p.email = ?) AND p.status = 'approved'
          AND r.technical_tie = 0 AND r.dominant_profile IS NOT NULL
        ORDER BY p.paid_at DESC LIMIT 1`,
      user.id,
      user.email,
    )
    const p = linhas[0]
    if (!p || !PERFIS.has(p.a) || !PERFIS.has(p.b)) return null
    const E1 = carregarConteudoE1(VERSOES_E1[RESULTADO_PADRAO])
    const perfil = (code) => {
      const x = E1.perfis.get(code)
      return { code, nome: x.name, frase: x.identity_phrase }
    }
    const out = { codigos: [p.a, p.b], principal: perfil(p.a), secundario: perfil(p.b), combinacao: null, habilidades: null }
    let pub = null
    let ids = null
    try {
      const snap = JSON.parse(p.snap || 'null')
      pub = snap?.public
      ids = snap?.ids || null
    } catch {
      pub = null
    }
    // IDs das habilidades abertas no gratuito, para a seção "Suas habilidades" do Mapa (T21). Não vai para a tela.
    Object.defineProperty(out, 'abertas', { value: ids, enumerable: false })
    if (pub && pub.layout === 'e1' && pub.status === 'ok') {
      const resumo = Array.isArray(pub.combination.summary) ? pub.combination.summary[0] : pub.combination.summary
      const h = (l) => (l || []).map((x) => ({ nome: x.name, frase: x.phrase || '' }))
      out.combinacao = { titulo: pub.combination.title, resumo }
      out.habilidades = { principal: h(pub.primarySkills), secundario: h(pub.secondarySkills), combinacao: h(pub.combinedSkills) }
    }
    return out
  }

  /**
   * Seção "Suas habilidades" do Mapa (T21): primeiro as do resultado gratuito,
   * depois todas as outras habilidades ativas do par, cada uma com a frase
   * aprovada e o "Usada em" das rendas do Mapa que ela sustenta. Vale também
   * para Mapas já entregues, montada com o par guardado.
   */
  function habilidadesDoMapa(gratuito, snap) {
    if (!gratuito || !snap) return null
    const C = carregarConteudoE1(VERSOES_E1[RESULTADO_PADRAO])
    const [a, b] = gratuito.codigos
    const sete = seteDoMapa(snap)
    const usadaEm = (id) => sete.filter((c) => (ANCORAS[c.id] || []).includes(id)).map((c) => ({ id: c.id, titulo: c.titulo }))
    const ativa = (h) => h.status === 'active' && h.public_phrase
    const abertas = gratuito.abertas || {}
    const idsAbertas = [...(abertas.primary_skill_ids || []), ...(abertas.secondary_skill_ids || []), ...(abertas.combined_skill_ids || [])]
    const perfil = (h) => ({ id: h.skill_id, nome: h.name, frase: h.public_phrase, usada_em: usadaEm(h.skill_id) })
    const comb = (h) => ({ id: h.combined_skill_id, nome: h.name, frase: h.public_phrase, exemplo: h.public_example || null, usada_em: usadaEm(h.combined_skill_id) })
    const pares = C.combinadas.filter((h) => ativa(h) && [`PAIR_${a}_${b}`, `PAIR_${b}_${a}`].includes(h.pair_id))
    const porId = new Map([...C.habilidades.map((h) => [h.skill_id, perfil(h)]), ...C.combinadas.map((h) => [h.combined_skill_id, comb(h)])])
    return {
      do_resultado: idsAbertas.map((id) => porId.get(id)).filter(Boolean),
      grupos: [
        { titulo: gratuito.principal.nome, lista: C.habilidades.filter((h) => h.primary_profile === a && ativa(h) && !idsAbertas.includes(h.skill_id)).map(perfil) },
        { titulo: gratuito.secundario.nome, lista: C.habilidades.filter((h) => h.primary_profile === b && ativa(h) && !idsAbertas.includes(h.skill_id)).map(perfil) },
        { titulo: `Combinação ${gratuito.principal.nome} + ${gratuito.secundario.nome}`, lista: pares.filter((h) => !idsAbertas.includes(h.combined_skill_id)).map(comb) },
      ],
    }
  }

  async function diagnosticoDe(userId, id) {
    if (!ID_OK.test(String(id))) return null
    const linhas = await q('SELECT * FROM paid_diagnostics WHERE id = ? AND user_id = ? LIMIT 1', id, userId)
    return linhas[0] || null
  }

  async function progressoDe(diagId) {
    const linhas = await q('SELECT opportunity_id, done FROM paid_plan_progress WHERE diagnostic_id = ?', diagId)
    return Object.fromEntries(linhas.filter((l) => !l.opportunity_id.endsWith(SUFIXO_CONTADOR)).map((l) => [l.opportunity_id, JSON.parse(l.done)]))
  }

  /**
   * Contador da etapa 4 de cada plano (T16): mensagens enviadas e respostas recebidas.
   * Fica na mesma tabela do progresso, numa linha com o ID da renda mais ":c";
   * nada muda na estrutura do banco.
   */
  async function contadoresDe(diagId) {
    const linhas = await q('SELECT opportunity_id, done FROM paid_plan_progress WHERE diagnostic_id = ?', diagId)
    return Object.fromEntries(
      linhas.filter((l) => l.opportunity_id.endsWith(SUFIXO_CONTADOR)).map((l) => [l.opportunity_id.slice(0, -SUFIXO_CONTADOR.length), JSON.parse(l.done)]),
    )
  }

  /** Cartão de uma renda, com os textos de exibição congelados junto. */
  function cartao(item, resp, C, comPlano, extra = {}) {
    const r = C.rendas.get(item.id)
    const c = {
      id: item.id,
      titulo: r.title,
      entrega: r.delivery,
      pedido: r.typical_request,
      condicao: r.public_condition,
      motivos: item.motivos,
      avisos: item.avisos,
    }
    if (C.versao !== VERSAO_MAPA_V1) {
      const f = C.planos.fichas[item.id]
      c.preco = f.faixa || null
      c.so_celular = r.so_celular
      c.ia = f.ia
      if (comPlano) {
        c.prompt = promptAB({ ...extra, ja_faz: item.ja_faz, renda: item.id }, C.versao)
      }
    }
    if (comPlano) {
      c.plano = montarPlano(
        item.id,
        { horas: resp.horas, a_vontade: resp.a_vontade, ja_faz: item.ja_faz, aprender: item.aprender },
        C.versao,
      )
    }
    return c
  }

  /**
   * Monta e congela o Mapa. Na V2 vão junto a profissão do par, a situação e o
   * prompt da IA de cada renda (T14), com os nomes dos perfis e nunca dados de contato.
   */
  function montarSnapshot(resp, gratuito, versao) {
    const C = carregarConteudoPago(versao)
    const perfis = gratuito?.codigos || []
    const m = montarMapa(resp, perfis, versao)
    const extra = {
      perfis: gratuito ? [gratuito.principal.nome, gratuito.secundario.nome] : [],
      horas: resp.horas,
      aparelho: resp.aparelho,
      situacao: resp.situacao,
    }
    const snap = {
      versao,
      aviso: m.aviso_topo,
      prioritarias: m.prioritarias.map((i) => cartao(i, resp, C, true, extra)),
      fortes: m.fortes.map((i) => cartao(i, resp, C, true, extra)),
      adicionais: m.adicionais.map((i) => cartao(i, resp, C, false)),
      bonus: m.bonus.map((i) => cartao(i, resp, C, false)),
    }
    if (versao !== VERSAO_MAPA_V1) {
      snap.profissao = m.profissao
      snap.situacao = m.situacao
      snap.instrucao_prompt = INSTRUCAO_PROMPT
      if (resp.situacao === 'C') {
        snap.prompt_c = promptC({ ...extra, oque_faz: resp.oque_faz, para_quem: resp.para_quem })
        // T15: o plano "Potencialize o que você já faz" é o principal da situação C; as rendas ficam como opção.
        snap.plano_c = montarPlanoC(resp, snap.prompt_c)
      }
    }
    return snap
  }

  const r = Router()
  r.use((req, res, next) => {
    if (req.method !== 'GET' && !origemPermitida(req)) {
      return res.status(403).json({ error: 'Pedido recusado.', code: 'ORIGEM' })
    }
    res.set('Cache-Control', 'no-store')
    next()
  })
  r.use(conta.exigirAcesso)

  /** Painel: nome, Mapas feitos (mais recente primeiro) e o diagnóstico em andamento. */
  r.get('/painel', async (req, res, next) => {
    try {
      const { user, acessoAte } = req.conta
      const linhas = await q(
        `SELECT id, status, page, completed_at, created_at, active_plan, map_snapshot
           FROM paid_diagnostics WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`,
        user.id,
      )
      const rascunho = linhas.find((l) => l.status === 'draft')
      const mapas = []
      for (const l of linhas.filter((l) => l.status === 'done')) {
        const snap = JSON.parse(l.map_snapshot)
        const prog = await progressoDe(l.id)
        const todas = cartoesDoMapa(snap)
        const ativo = l.active_plan && todas.find((c) => c.id === l.active_plan)
        const total = ativo ? ativo.plano.etapas.reduce((n, e) => n + e.tarefas.length, 0) : 0
        mapas.push({
          id: l.id,
          feito_em: l.completed_at,
          primeira: snap.plano_c?.titulo || snap.prioritarias[0]?.titulo || snap.fortes[0]?.titulo || null,
          n_prioritarias: snap.prioritarias.length,
          n_outras: snap.fortes.length + snap.adicionais.length,
          plano_ativo: ativo ? { id: ativo.id, titulo: ativo.titulo, feitas: (prog[ativo.id] || []).length, total } : null,
        })
      }
      // Cumprimento com o perfil do quiz gratuito, alternando entre o principal e o secundário a cada entrada.
      const gratuito = await resultadoGratuito(user)
      const perfis = gratuito?.codigos || []
      const forma = await conta.formaDe(user.id)
      const vez = Number.parseInt(req.query.vez, 10)
      const perfil = perfis.length ? perfis[(Number.isFinite(vez) ? Math.abs(vez) : 0) % perfis.length] : null
      res.json({
        nome: user.name || null,
        perfis,
        forma_tratamento: forma,
        saudacao: saudacao(user.name, perfil, forma),
        acesso_ate: acessoAte,
        rascunho: rascunho ? { id: rascunho.id, pagina: rascunho.page } : null,
        mapas,
        gratuito,
        mapa_atual: await mapaAtual(linhas.find((l) => l.status === 'done'), gratuito),
      })
    } catch (err) {
      next(err)
    }
  })

  /** O Mapa mais recente inteiro, para o quadro do painel. */
  async function mapaAtual(l, gratuito) {
    if (!l) return null
    const mapa = JSON.parse(l.map_snapshot)
    return {
      habilidades: habilidadesDoMapa(gratuito, mapa),
      id: l.id,
      feito_em: l.completed_at,
      plano_ativo: l.active_plan,
      mapa: JSON.parse(l.map_snapshot),
      progresso: await progressoDe(l.id),
      contadores: await contadoresDe(l.id),
    }
  }

  /** As perguntas e alternativas do diagnóstico (versão atual). */
  r.get('/diagnostico/perguntas', (_req, res) => {
    const C = carregarConteudoPago(VERSAO_MAPA)
    // Enunciados (com as edições da área administrativa); a tela usa os seus se faltar algum.
    const textos = Object.fromEntries(PERGUNTAS_DIAG.map((p) => [p.campo, textosDe('pago', 'diag_pergunta', p.campo, { titulo: p.titulo, ajuda: p.ajuda })]))
    res.json({ versao: C.versao, ...C.diagnostico, textos, abertura: C.diagnostico.textos?.abertura || null })
  })

  /** Começa um diagnóstico (ou devolve o rascunho em andamento). */
  r.post('/diagnostico', async (req, res, next) => {
    try {
      const { user } = req.conta
      // Quem ainda não tem Mapa está no primeiro acesso: a tela mostra as boas-vindas e não oferece o painel.
      const feitos = await q("SELECT COUNT(*) AS n FROM paid_diagnostics WHERE user_id = ? AND status = 'done'", user.id)
      const temMapa = Number(feitos[0].n) > 0
      const aberto = await q("SELECT id, content_version FROM paid_diagnostics WHERE user_id = ? AND status = 'draft' LIMIT 1", user.id)
      if (aberto.length) {
        // Rascunho da entrevista antiga: as perguntas mudaram (T13), então ele recomeça na versão nova.
        if (aberto[0].content_version !== VERSAO_MAPA) {
          await x(
            "UPDATE paid_diagnostics SET answers = '{}', page = 0, content_version = ?, updated_at = ? WHERE id = ? AND status = 'draft'",
            VERSAO_MAPA,
            new Date(),
            aberto[0].id,
          )
        }
        return res.json({ id: aberto[0].id, retomado: true, tem_mapa: temMapa })
      }
      const id = novoId()
      const agora = new Date()
      await x(
        `INSERT INTO paid_diagnostics (id, user_id, status, answers, page, content_version, created_at, updated_at)
         VALUES (?, ?, 'draft', '{}', 0, ?, ?, ?)`,
        id,
        user.id,
        VERSAO_MAPA,
        agora,
        agora,
      )
      res.status(201).json({ id, retomado: false, tem_mapa: temMapa })
    } catch (err) {
      next(err)
    }
  })

  r.get('/diagnostico/:id', async (req, res, next) => {
    try {
      const d = await diagnosticoDe(req.conta.user.id, req.params.id)
      if (!d) return res.status(404).json({ error: 'Diagnóstico não encontrado.' })
      res.json({ id: d.id, status: d.status, pagina: d.page, respostas: JSON.parse(d.answers || '{}') })
    } catch (err) {
      next(err)
    }
  })

  /** Salva o rascunho (a cada página). */
  r.put('/diagnostico/:id', async (req, res, next) => {
    try {
      const d = await diagnosticoDe(req.conta.user.id, req.params.id)
      if (!d) return res.status(404).json({ error: 'Diagnóstico não encontrado.' })
      if (d.status !== 'draft') return res.status(409).json({ error: 'Este diagnóstico já foi concluído.', code: 'CONCLUIDO' })
      const v = validarRespostas(req.body?.respostas, { parcial: true, versao: d.content_version })
      if (!v.ok) return res.status(400).json({ error: 'Resposta inválida.', code: 'RESPOSTA', campo: v.campo })
      const pagina = Math.max(0, Math.min(20, Number.parseInt(req.body?.pagina, 10) || 0))
      await x(
        'UPDATE paid_diagnostics SET answers = ?, page = ?, updated_at = ? WHERE id = ?',
        JSON.stringify(v.respostas),
        pagina,
        new Date(),
        d.id,
      )
      res.json({ ok: true })
    } catch (err) {
      next(err)
    }
  })

  /** Conclui: confere todas as respostas, monta o Mapa e os planos e congela. */
  r.post('/diagnostico/:id/concluir', async (req, res, next) => {
    try {
      const { user } = req.conta
      const d = await diagnosticoDe(user.id, req.params.id)
      if (!d) return res.status(404).json({ error: 'Diagnóstico não encontrado.' })
      if (d.status === 'done') return res.json({ id: d.id, ja_concluido: true })
      const bruto = req.body?.respostas ?? JSON.parse(d.answers || '{}')
      const v = validarRespostas(bruto, { versao: d.content_version })
      if (!v.ok) return res.status(400).json({ error: 'Falta responder uma pergunta.', code: 'INCOMPLETO', campo: v.campo })
      const gratuito = await resultadoGratuito(user)
      const perfis = gratuito?.codigos || []
      const snap = montarSnapshot(v.respostas, gratuito, d.content_version)
      const agora = new Date()
      const mudou = await x(
        `UPDATE paid_diagnostics SET status = 'done', answers = ?, profiles = ?, map_snapshot = ?, completed_at = ?, updated_at = ?
          WHERE id = ? AND status = 'draft'`,
        JSON.stringify(v.respostas),
        perfis.join('+') || null,
        JSON.stringify(snap),
        agora,
        agora,
        d.id,
      )
      res.json({ id: d.id, ja_concluido: !mudou })
    } catch (err) {
      next(err)
    }
  })

  /** O Mapa entregue, exatamente como ficou, com o progresso dos planos. */
  r.get('/mapa/:id', async (req, res, next) => {
    try {
      const d = await diagnosticoDe(req.conta.user.id, req.params.id)
      if (!d || d.status !== 'done') return res.status(404).json({ error: 'Mapa não encontrado.' })
      res.json({
        id: d.id,
        nome: req.conta.user.name || null,
        feito_em: d.completed_at,
        plano_ativo: d.active_plan,
        mapa: JSON.parse(d.map_snapshot),
        progresso: await progressoDe(d.id),
        contadores: await contadoresDe(d.id),
        habilidades: habilidadesDoMapa(await resultadoGratuito(req.conta.user), JSON.parse(d.map_snapshot)),
      })
    } catch (err) {
      next(err)
    }
  })

  /** Marca as tarefas feitas de um plano. Guarda a lista inteira (índices das tarefas). */
  r.put('/mapa/:id/plano/:renda', async (req, res, next) => {
    try {
      const d = await diagnosticoDe(req.conta.user.id, req.params.id)
      if (!d || d.status !== 'done') return res.status(404).json({ error: 'Mapa não encontrado.' })
      const snap = JSON.parse(d.map_snapshot)
      const c = cartoesDoMapa(snap).find((c) => c.id === req.params.renda)
      if (!c) return res.status(404).json({ error: 'Plano não encontrado.' })
      const total = c.plano.etapas.reduce((n, e) => n + e.tarefas.length, 0)
      const feitas = req.body?.feitas
      if (!Array.isArray(feitas) || !feitas.every((i) => Number.isInteger(i) && i >= 0 && i < total)) {
        return res.status(400).json({ error: 'Lista de tarefas inválida.', code: 'TAREFAS' })
      }
      const lista = JSON.stringify([...new Set(feitas)].sort((a, b) => a - b))
      const agora = new Date()
      await x(
        `INSERT INTO paid_plan_progress (id, diagnostic_id, opportunity_id, done, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE done = VALUES(done), updated_at = VALUES(updated_at)`,
        novoId(),
        d.id,
        c.id,
        lista,
        agora,
        agora,
      )
      // T07: marcar tarefas não troca mais a renda principal; ela só muda quando a pessoa escolhe.
      res.json({ ok: true, feitas: JSON.parse(lista), total })
    } catch (err) {
      next(err)
    }
  })

  /** Guarda o contador da etapa 4 de um plano (T16): mensagens enviadas e respostas recebidas. */
  r.put('/mapa/:id/contador/:renda', async (req, res, next) => {
    try {
      const d = await diagnosticoDe(req.conta.user.id, req.params.id)
      if (!d || d.status !== 'done') return res.status(404).json({ error: 'Mapa não encontrado.' })
      const snap = JSON.parse(d.map_snapshot)
      const c = cartoesDoMapa(snap).find((c) => c.id === req.params.renda)
      if (!c) return res.status(404).json({ error: 'Plano não encontrado.' })
      const n = (v) => (Number.isInteger(v) && v >= 0 && v <= 999 ? v : null)
      const enviadas = n(req.body?.enviadas)
      const respostas = n(req.body?.respostas)
      if (enviadas === null || respostas === null) return res.status(400).json({ error: 'Contador inválido.', code: 'CONTADOR' })
      const agora = new Date()
      const valor = JSON.stringify({ enviadas, respostas })
      await x(
        `INSERT INTO paid_plan_progress (id, diagnostic_id, opportunity_id, done, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE done = VALUES(done), updated_at = VALUES(updated_at)`,
        novoId(),
        d.id,
        c.id + SUFIXO_CONTADOR,
        valor,
        agora,
        agora,
      )
      res.json({ ok: true, enviadas, respostas })
    } catch (err) {
      next(err)
    }
  })

  // ---------------------------------------------------------------- quiz dentro do Mapa (T13, "sem quiz, sem par")

  /** Começa o quiz para quem entrou no Mapa sem quiz ligado. As perguntas e respostas usam a API do quiz. */
  r.post('/quiz/iniciar', async (req, res, next) => {
    try {
      if (!novaSessaoDoQuiz) return res.status(503).json({ error: 'Indisponível agora.' })
      const { user } = req.conta
      const lead = await db.lead.upsert({ where: { email: user.email }, create: { email: user.email, firstName: user.name || null }, update: {} })
      const { token } = await novaSessaoDoQuiz({ leadId: lead.id, utmSource: ORIGEM_MAPA })
      res.json({ session_token: token })
    } catch (err) {
      next(err)
    }
  })

  /** Liga o quiz respondido dentro do Mapa à compra da pessoa. Só aceita uma sessão dela. */
  r.post('/quiz/ligar', async (req, res, next) => {
    try {
      const { user } = req.conta
      const sessao = await sessionFromToken(String(req.body?.session_token || ''))
      const lead = sessao?.leadId ? await db.lead.findUnique({ where: { id: sessao.leadId } }) : null
      if (!sessao || !lead || lead.email !== user.email || sessao.utmSource !== ORIGEM_MAPA) {
        return res.status(400).json({ error: 'Não encontramos o seu quiz. Responda de novo, por favor.', code: 'QUIZ' })
      }
      const resultado = await db.quizResult.findUnique({ where: { sessionId: sessao.id } })
      if (!resultado || resultado.technicalTie || !resultado.dominantProfile) {
        return res.status(409).json({ error: 'O quiz ainda não terminou.', code: 'QUIZ_ABERTO' })
      }
      await x(
        `UPDATE paid_purchases SET quiz_result_id = ?, updated_at = ?
          WHERE (user_id = ? OR email = ?) AND status = 'approved' AND access_until > ?`,
        resultado.id,
        new Date(),
        user.id,
        user.email,
        new Date(),
      )
      res.json({ ok: true, gratuito: await resultadoGratuito(user) })
    } catch (err) {
      next(err)
    }
  })

  /**
   * Escolhe a renda principal entre as 7 do Mapa (T07). Guarda no campo de plano
   * em andamento (active_plan), que já existia: nada muda na estrutura do banco.
   * O progresso de todas as rendas continua como estava.
   */
  r.put('/mapa/:id/principal', async (req, res, next) => {
    try {
      const d = await diagnosticoDe(req.conta.user.id, req.params.id)
      if (!d || d.status !== 'done') return res.status(404).json({ error: 'Mapa não encontrado.' })
      const snap = JSON.parse(d.map_snapshot)
      const sete = seteDoMapa(snap)
      const renda = String(req.body?.renda || '')
      if (!sete.some((c) => c.id === renda)) return res.status(400).json({ error: 'Escolha uma das rendas do seu Mapa.', code: 'RENDA' })
      await x('UPDATE paid_diagnostics SET active_plan = ?, updated_at = ? WHERE id = ?', renda, new Date(), d.id)
      res.json({ ok: true, principal: renda })
    } catch (err) {
      next(err)
    }
  })

  return { router: r }
}

/**
 * As 7 rendas do Mapa no formato da T07: as 3 primeiras prioritárias e, depois,
 * as fortes, até 7. Mapas novos já vêm assim (3 + 4); os antigos (5 + 5 + 11 + 3)
 * passam a ser lidos do mesmo jeito.
 */
export function seteDoMapa(snap) {
  const base = (snap.prioritarias || []).slice(0, 3)
  const ids = new Set(base.map((c) => c.id))
  const sete = base.concat((snap.fortes || []).filter((c) => !ids.has(c.id))).slice(0, 7)
  // T15: na situação C, o plano "Potencialize o que você já faz" vem antes das 7 rendas.
  return snap.plano_c ? [snap.plano_c, ...sete] : sete
}

/** Tudo o que tem plano no Mapa: as rendas e, na situação C, o plano de potencializar (T15). */
export function cartoesDoMapa(snap) {
  return [...(snap.prioritarias || []), ...(snap.fortes || []), ...(snap.plano_c ? [snap.plano_c] : [])]
}
