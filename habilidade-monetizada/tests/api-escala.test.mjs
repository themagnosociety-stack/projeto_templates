/**
 * Quiz de escala pela API, contra o banco real (Lote 1, 09/12/2026):
 * 35 frases, respostas de 1 a 5, resultado E1 V4.
 */
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'

process.env.NODE_ENV = 'test'
delete process.env.QUIZ_VERSION // o padrão é o quiz de escala
const { app, db, limitesDoLink, limites } = await import('../src/server.mjs')
const { limitesCheckout } = await import('../src/pago/mercadopago.mjs')
const { prepararBanco } = await import('../src/setup.mjs')

let server
let base

before(async () => {
  await prepararBanco(db, () => {})
  server = app.listen(0)
  await new Promise((r) => server.once('listening', r))
  base = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  server.close()
  await db.$disconnect()
})

const post = (path, body) =>
  fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
const get = (path) => fetch(base + path)

/** Responde todas as frases; `valor(perfil)` diz quanto marcar em cada perfil. */
async function responder(email, valor) {
  const s = await (await post('/api/quiz/session', { firstName: 'Teste', email })).json()
  const qs = await (await get('/api/quiz/questions')).json()
  const perfilDe = Object.fromEntries(
    (await db.quizQuestion.findMany({ where: { quizVersion: qs.quiz_version }, include: { options: true } })).map((q) => [
      q.questionId,
      q.options[0].profileCode,
    ]),
  )
  for (const q of qs.questions) {
    const v = String(valor(perfilDe[q.question_id], q))
    const o = q.options.find((x) => x.key === v)
    const r = await post('/api/quiz/answer', { session_token: s.session_token, question_id: q.question_id, selected_option_id: o.option_id })
    assert.equal(r.status, 200)
  }
  return { token: s.session_token, sessao: s, qs }
}

test('o quiz padrão é o de escala: 35 frases com 5 respostas, sem perfil na tela', async () => {
  const qs = await (await get('/api/quiz/questions')).json()
  assert.equal(qs.quiz_version, 'HM_QUIZ_V3_SCALE')
  assert.equal(qs.total, 35)
  for (const q of qs.questions) {
    assert.deepEqual(q.options.map((o) => o.text), [
      'Faz muito sentido pra mim',
      'Faz sentido pra mim em partes',
      'Mais ou menos',
      'Faz pouquíssimo sentido pra mim',
      'Não tem nada a ver comigo',
    ])
  }
  const out = JSON.stringify(qs)
  for (const proibido of ['profile', 'evidence', 'EST', 'CMD', 'divisora']) assert.ok(!out.includes(proibido), proibido)
  const s = await (await post('/api/quiz/session', {})).json()
  assert.equal(s.total_questions, 35)
})

test('percurso completo: notas por perfil, principal e secundário, resultado V4 com 4 rendas', async () => {
  const nota = { CMD: 5, PIO: 4, EST: 3, CRI: 3, REA: 2, COM: 2, SOL: 1 }
  const { token } = await responder(`escala-${Date.now()}@ex.com`, (p) => nota[p])
  const f = await post('/api/quiz/finalize', { session_token: token })
  assert.equal(f.status, 200)
  const r = await (await get(`/api/quiz/result?token=${token}`)).json()
  assert.equal(r.status, 'ok')
  assert.equal(r.primary.name, 'Comandante')
  assert.equal(r.secondary.name, 'Pioneiro')
  assert.equal(r.primarySkills.length, 2)
  assert.ok(!('income' in r) && r.bloqueio, 'T06: rendas com cadeado')
  // Habilidades pelas respostas: Comandante e Pioneiro com nota igual em todas as frases → as 2 primeiras da lista.
  assert.deepEqual(r.primarySkills.map((x) => x.name), ['Delegação', 'Mobilização'])
  assert.deepEqual(r.secondarySkills.map((x) => x.name), ['Experimentação', 'Navegação em incerteza'])

  const sessao = await db.quizSession.findFirst({ where: { quizVersion: 'HM_QUIZ_V3_SCALE' }, orderBy: { startedAt: 'desc' }, include: { result: true } })
  assert.equal(sessao.result.resultVersion, 'HM_FREE_E1_V8')
  assert.equal(sessao.result.profileScores.CMD, 5)
  assert.equal(sessao.result.profileScores.SOL, 1)
})

test('respostas quase todas iguais: não sai resultado e o quiz pede para responder de novo', async () => {
  const { token } = await responder(`iguais-${Date.now()}@ex.com`, () => 4)
  const f = await post('/api/quiz/finalize', { session_token: token })
  assert.equal(f.status, 422)
  assert.equal((await f.json()).code, 'RESPOSTAS_IGUAIS')
  // Respondendo de novo com variação, sai o resultado.
  const qs = await (await get('/api/quiz/questions')).json()
  for (const [i, q] of qs.questions.entries()) {
    const o = q.options.find((x) => x.key === String((i % 5) + 1))
    await post('/api/quiz/answer', { session_token: token, question_id: q.question_id, selected_option_id: o.option_id })
  }
  const g = await post('/api/quiz/finalize', { session_token: token })
  assert.equal(g.status, 200)
})

test('não finaliza com frases em aberto', async () => {
  const s = await (await post('/api/quiz/session', {})).json()
  const f = await post('/api/quiz/finalize', { session_token: s.session_token })
  assert.equal(f.status, 400)
  const corpo = await f.json()
  assert.equal(corpo.total, 35)
})

test('empate: a finalização pede uma escolha, nunca entrega empate; a escolha fecha o resultado', async () => {
  // Só EST e CRI altos e iguais: empate no principal.
  const { token } = await responder(`desempate-${Date.now()}@ex.com`, (p) => (p === 'EST' || p === 'CRI' ? 4 : p === 'REA' ? 3 : 2))
  const f = await (await post('/api/quiz/finalize', { session_token: token })).json()
  assert.equal(f.status, 'desempate')
  assert.equal(f.opcoes.length, 2)
  assert.ok(!JSON.stringify(f).includes('EST'))
  const g = await (await post('/api/quiz/finalize', { session_token: token, desempate: [1] })).json()
  assert.equal(g.status, 'completed')
  const r = await (await get(`/api/quiz/result?token=${token}`)).json()
  assert.equal(r.status, 'ok')
  assert.equal(r.primary.name, 'Criador')
  assert.equal(r.secondary.name, 'Estrategista')
})

test('empate antigo do quiz de escala: abre com a pergunta extra e o mesmo registro vira resultado', async () => {
  const { token } = await responder(`antigo-${Date.now()}@ex.com`, (p) => (p === 'SOL' || p === 'PIO' ? 5 : p === 'COM' ? 3 : 2))
  const sessao = await db.quizSession.findFirst({ where: { quizVersion: 'HM_QUIZ_V3_SCALE' }, orderBy: { startedAt: 'desc' } })
  // Grava como os empates de antes desta mudança.
  const antigo = await db.quizResult.create({
    data: { sessionId: sessao.id, quizVersion: 'HM_QUIZ_V3_SCALE', profileScores: {}, evidenceCounts: {}, technicalTie: true, resultVersion: 'HM_FREE_E1_V6', contentVersion: 'HM_CONTENT_E1_V6', selectionVersion: 'HM_SELECTION_E1_V4', resultSnapshot: JSON.stringify({ public: { status: 'technical_tie' } }), snapshotAt: new Date() },
  })
  await db.quizSession.update({ where: { id: sessao.id }, data: { status: 'technical_tie' } })
  const r0 = await (await get(`/api/quiz/result?token=${token}`)).json()
  assert.equal(r0.status, 'technical_tie')
  assert.equal(r0.pode_desempatar, true)
  const f = await (await post('/api/quiz/finalize', { session_token: token })).json()
  assert.equal(f.status, 'desempate')
  const g = await (await post('/api/quiz/finalize', { session_token: token, desempate: [0] })).json()
  assert.equal(g.status, 'completed')
  const depois = await db.quizResult.findUnique({ where: { sessionId: sessao.id } })
  assert.equal(depois.id, antigo.id, 'mesmo registro')
  assert.equal(depois.technicalTie, false)
  assert.ok(depois.dominantProfile && depois.secondaryProfile)
  const r = await (await get(`/api/quiz/result?token=${token}`)).json()
  assert.equal(r.status, 'ok')
  // Depois de fechado, não muda mais.
  const h = await (await post('/api/quiz/finalize', { session_token: token, desempate: [1] })).json()
  assert.equal(h.already, true)
})

test('link pessoal: permanente, com o primeiro nome, abre o resultado sem e-mail e baixa o PDF', async () => {
  const email = `link-${Date.now()}@ex.com`
  const nota = { CRI: 5, SOL: 4, EST: 3, PIO: 3, REA: 2, COM: 2, CMD: 1 }
  const s = await (await post('/api/quiz/session', { firstName: 'José Maria', email })).json()
  const qs = await (await get('/api/quiz/questions')).json()
  const perfilDe = Object.fromEntries(
    (await db.quizQuestion.findMany({ where: { quizVersion: qs.quiz_version }, include: { options: true } })).map((q) => [q.questionId, q.options[0].profileCode]),
  )
  for (const q of qs.questions) {
    const o = q.options.find((x) => x.key === String(nota[perfilDe[q.question_id]]))
    await post('/api/quiz/answer', { session_token: s.session_token, question_id: q.question_id, selected_option_id: o.option_id })
  }
  await post('/api/quiz/finalize', { session_token: s.session_token })
  const dono = await (await get(`/api/quiz/result?token=${s.session_token}`)).json()
  assert.match(dono.link, /^\/resultado\/jose-[a-z0-9]{12}$/)
  // Abrir de novo devolve o mesmo link.
  const de_novo = await (await get(`/api/quiz/result?token=${s.session_token}`)).json()
  assert.equal(de_novo.link, dono.link)

  const code = dono.link.split('/').pop()
  const pub = await get('/api/resultado/' + code)
  assert.equal(pub.headers.get('x-robots-tag'), 'noindex')
  const r = await pub.json()
  assert.equal(r.compartilhado, true)
  assert.equal(r.firstName, 'José Maria')
  assert.equal(r.primary.name, 'Criador')
  assert.equal(r.secondary.name, 'Solucionador')
  assert.ok(!JSON.stringify(r).includes(email), 'o link não mostra o e-mail')

  const pagina = await get('/resultado/' + code)
  assert.equal(pagina.status, 200)
  assert.match(await pagina.text(), /tela-resultado-e1/)

  const pdf = await get(`/api/resultado/${code}/pdf`)
  assert.equal(pdf.status, 200)
  assert.equal(pdf.headers.get('content-type'), 'application/pdf')
  assert.match(pdf.headers.get('content-disposition'), /resultado-jose\.pdf/)
  const bytes = Buffer.from(await pdf.arrayBuffer())
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
  assert.ok(bytes.length > 3000)

  assert.equal((await get('/api/resultado/jose-xxxxxx')).status, 404)
  assert.equal((await get('/api/resultado/qualquer')).status, 404)
  assert.equal((await get('/api/resultado/jose-xxxxxx/pdf')).status, 404)

  // Links de 6 caracteres criados antes de 10/12/2026 continuam abrindo.
  const antigo = 'jose-' + code.slice(-6)
  await db.$executeRawUnsafe('UPDATE result_shares SET code = ? WHERE code = ?', antigo, code)
  const velho = await get('/api/resultado/' + antigo)
  assert.equal(velho.status, 200)
  assert.equal((await velho.json()).firstName, 'José Maria')
  await db.$executeRawUnsafe('UPDATE result_shares SET code = ? WHERE code = ?', code, antigo)
  limitesDoLink.erros.zerar()
})

test('link pessoal: quem erra 20 códigos seguidos é barrado por 15 minutos', async () => {
  limitesDoLink.erros.zerar()
  for (let i = 0; i < 20; i++) {
    assert.equal((await get(`/api/resultado/ana-${String(i).padStart(12, 'x')}`)).status, 404)
  }
  const barrado = await get('/api/resultado/ana-xxxxxxxxxxxx')
  assert.equal(barrado.status, 429)
  assert.equal((await barrado.json()).code, 'LIMITE')
  assert.equal((await get('/api/resultado/ana-xxxxxxxxxxxx/pdf')).status, 429)
  limitesDoLink.erros.zerar()
  assert.equal((await get('/api/resultado/ana-xxxxxxxxxxxx')).status, 404)
  limitesDoLink.erros.zerar()
})

test('limites: começar o quiz, lista de espera e checkout respondem 429 com mensagem amigável (T03)', async () => {
  for (const l of [...Object.values(limites), ...Object.values(limitesCheckout)]) l.zerar()
  const msg = 'Muitas tentativas seguidas. Tente de novo em alguns minutos.'

  // Mesmo e-mail: 5 quizzes por hora; o 6º é barrado; outro e-mail segue normal.
  const email = `limite-${Date.now()}@ex.com`
  for (let i = 0; i < 5; i++) assert.equal((await post('/api/quiz/session', { firstName: 'Bia', email })).status, 200)
  const barrado = await post('/api/quiz/session', { firstName: 'Bia', email: email.toUpperCase() })
  assert.equal(barrado.status, 429)
  assert.deepEqual(await barrado.json(), { error: msg, code: 'LIMITE' })
  assert.equal((await post('/api/quiz/session', { firstName: 'Caio', email: 'outro-' + email })).status, 200)

  // Por IP, com folga: 60 começos em 15 minutos (sem e-mail); o 61º é barrado.
  limites.quizIp.zerar()
  for (let i = 0; i < 60; i++) assert.equal((await post('/api/quiz/session', {})).status, 200)
  assert.equal((await post('/api/quiz/session', {})).status, 429)
  limites.quizIp.zerar()

  // Lista de espera: 20 pedidos por IP em 15 minutos.
  for (let i = 0; i < 20; i++) assert.notEqual((await post('/api/mapa/interesse', {})).status, 429)
  const espera = await post('/api/mapa/interesse', {})
  assert.equal(espera.status, 429)
  assert.equal((await espera.json()).error, msg)

  // Checkout: o limite vem antes de qualquer chamada ao Mercado Pago. Uma compra
  // normal (algumas tentativas seguidas do mesmo celular) nunca é barrada.
  const abrir = (e) => post('/api/mapa/checkout', { email: e, firstName: 'Bia', computador: true })
  const abertas = process.env.VENDAS_MAPA
  process.env.VENDAS_MAPA = 'abertas'
  try {
    for (let i = 0; i < 5; i++) assert.notEqual((await abrir('compra-' + email)).status, 429)
    limitesCheckout.ip.zerar()
    for (let i = 0; i < 10; i++) await abrir('compra2-' + email)
    assert.equal((await abrir('compra2-' + email)).status, 429, 'o 11º checkout do mesmo e-mail na hora é barrado')
  } finally {
    if (abertas === undefined) delete process.env.VENDAS_MAPA
    else process.env.VENDAS_MAPA = abertas
    for (const l of [...Object.values(limites), ...Object.values(limitesCheckout)]) l.zerar()
  }
})

test('banco fora do ar: a resposta diz só "serviço indisponível" e o detalhe fica no log (T04)', async () => {
  const { spawn } = await import('node:child_process')
  const porta = 39000 + Math.floor(Math.random() * 1000)
  const env = { ...process.env, NODE_ENV: 'production', PORT: String(porta), DATABASE_URL: 'mysql://usuario_secreto:senha_secreta@127.0.0.1:1/banco_secreto' }
  const filho = spawn(process.execPath, ['src/server.mjs'], { env, cwd: new URL('..', import.meta.url).pathname })
  let log = ''
  filho.stdout.on('data', (d) => (log += d))
  filho.stderr.on('data', (d) => (log += d))
  try {
    let saude = null
    for (let i = 0; i < 100 && !saude; i++) {
      await new Promise((r) => setTimeout(r, 100))
      saude = await fetch(`http://127.0.0.1:${porta}/api/health`).catch(() => null)
    }
    assert.ok(saude, 'o servidor sobe mesmo sem banco')
    assert.equal(saude.status, 503)
    const corpo = await saude.text()
    const api = await fetch(`http://127.0.0.1:${porta}/api/quiz/questions`)
    assert.equal(api.status, 503)
    const corpoApi = await api.text()
    for (const t of [corpo, corpoApi]) {
      assert.match(t, /Serviço indisponível/)
      for (const segredo of ['usuario_secreto', 'banco_secreto', '127.0.0.1', 'DATABASE_URL', 'mysql://']) assert.ok(!t.includes(segredo), `a resposta não mostra ${segredo}`)
    }
    for (let i = 0; i < 50 && !/indisponível \(tentativa/.test(log); i++) await new Promise((r) => setTimeout(r, 100))
    assert.match(log, /Banco de dados indisponível \(tentativa 1\)/, 'o motivo vai para o log')
  } finally {
    filho.kill()
  }
})
