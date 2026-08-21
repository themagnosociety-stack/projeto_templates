/**
 * Percurso completo pela API, contra o banco real: começa a sessão, responde
 * as 21 perguntas, finaliza, lê o resultado.
 *
 * Requer o banco populado (npm run seed).
 * Uso: npm run test:api
 */

import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'

process.env.NODE_ENV = 'test'
const { app, db } = await import('../src/server.mjs')

let server
let base

before(async () => {
  server = app.listen(0)
  await new Promise((r) => server.once('listening', r))
  base = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  server.close()
  await db.$disconnect()
})

const post = (path, body) =>
  fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
const get = (path) => fetch(base + path)

/** Responde as 21 perguntas escolhendo `first`, senão `second`, senão a A. */
async function playQuiz(token, questions, first, second) {
  for (const q of questions) {
    // O teste não sabe qual perfil é qual — só a API sabe. Escolhe pelo texto
    // usando o gabarito lido do banco.
    const opt = q.__pick
    const r = await post('/api/quiz/answer', {
      session_token: token,
      question_id: q.question_id,
      selected_option_id: opt,
    })
    assert.equal(r.status, 200, `resposta de ${q.question_id}`)
  }
}

test('percurso completo: sessão → 21 respostas → resultado', async () => {
  // Sessão
  const s = await (await post('/api/quiz/session', { firstName: 'Teste', email: `t${Date.now()}@ex.com` })).json()
  assert.ok(s.session_token)
  assert.equal(s.total_questions, 21)

  // Perguntas — e a confirmação de que nada interno vaza (§19)
  const qs = await (await get('/api/quiz/questions')).json()
  assert.equal(qs.total, 21)
  const raw = JSON.stringify(qs)
  assert.ok(!raw.includes('profile_code'), 'não pode vazar perfil')
  assert.ok(!raw.includes('profileCode'), 'não pode vazar perfil')
  assert.ok(!raw.includes('evidence'), 'não pode vazar evidência')
  for (const q of qs.questions) assert.equal(q.options.length, 4)

  // Escolhe, para cada pergunta, a alternativa de EST se houver, senão CRI,
  // senão a A — usando o gabarito direto do banco.
  const options = await db.quizOption.findMany({
    where: { quizVersion: qs.quiz_version },
    include: { questionRef: { select: { questionId: true } } },
  })
  const picks = qs.questions.map((q) => {
    const own = options.filter((o) => o.questionRef.questionId === q.question_id)
    const o =
      own.find((x) => x.profileCode === 'EST') ||
      own.find((x) => x.profileCode === 'CRI') ||
      own.find((x) => x.optionKey === 'A')
    return { ...q, __pick: o.optionId }
  })

  await playQuiz(s.session_token, picks, 'EST', 'CRI')

  // Progresso
  const prog = await (await get(`/api/quiz/progress?token=${s.session_token}`)).json()
  assert.equal(prog.answered, 21)

  // Finalizar
  const fin = await (await post('/api/quiz/finalize', { session_token: s.session_token })).json()
  assert.equal(fin.status, 'completed', JSON.stringify(fin))

  // Resultado — os 8 blocos
  const r = await (await get(`/api/quiz/result?token=${s.session_token}`)).json()
  assert.equal(r.status, 'ok')
  assert.equal(r.firstName, 'Teste')
  assert.ok(r.dominant.name, 'bloco 1')
  assert.ok(r.secondary.name, 'bloco 2')
  assert.ok(r.combination.summary, 'bloco 3')
  assert.equal(r.combination.characteristics.length, 3, 'bloco 4')
  assert.equal(r.skills.length, 3, 'bloco 5')
  assert.equal(r.strengths.length, 3, 'bloco 6')
  assert.equal(r.applications.length, 3, 'bloco 7')
  for (const st of r.strengths) assert.ok(st.blocker, 'cada ponto forte tem bloqueio')

  // §33 — nada de dado interno na resposta
  const out = JSON.stringify(r)
  for (const proibido of [
    'profileScores', 'evidenceCounts', 'combinationId', 'pairId',
    'PAIR_', 'EST_', 'CS_', 'ST_', 'APP0', 'dominant_weight',
  ]) {
    assert.ok(!out.includes(proibido), `não pode aparecer no resultado: ${proibido}`)
  }
})

test('resultado reaberto é idêntico e não recalcula', async () => {
  const s = await (await post('/api/quiz/session', {})).json()
  const qs = await (await get('/api/quiz/questions')).json()
  const options = await db.quizOption.findMany({
    where: { quizVersion: qs.quiz_version },
    include: { questionRef: { select: { questionId: true } } },
  })
  for (const q of qs.questions) {
    const own = options.filter((o) => o.questionRef.questionId === q.question_id)
    const o = own.find((x) => x.profileCode === 'REA') || own.find((x) => x.profileCode === 'COM') || own[0]
    await post('/api/quiz/answer', {
      session_token: s.session_token,
      question_id: q.question_id,
      selected_option_id: o.optionId,
    })
  }
  await post('/api/quiz/finalize', { session_token: s.session_token })

  const a = await (await get(`/api/quiz/result?token=${s.session_token}`)).json()
  const b = await (await get(`/api/quiz/result?token=${s.session_token}`)).json()
  assert.deepEqual(a, b, 'duas leituras devem dar exatamente o mesmo')

  // Finalizar de novo não cria segundo resultado.
  const again = await (await post('/api/quiz/finalize', { session_token: s.session_token })).json()
  assert.equal(again.already, true)
})

test('não deixa finalizar com perguntas em aberto', async () => {
  const s = await (await post('/api/quiz/session', {})).json()
  const qs = await (await get('/api/quiz/questions')).json()
  await post('/api/quiz/answer', {
    session_token: s.session_token,
    question_id: qs.questions[0].question_id,
    selected_option_id: qs.questions[0].options[0].option_id,
  })

  const r = await post('/api/quiz/finalize', { session_token: s.session_token })
  assert.equal(r.status, 400)
  const body = await r.json()
  assert.equal(body.answered, 1)
})

test('rejeita alternativa que pertence a outra pergunta', async () => {
  const s = await (await post('/api/quiz/session', {})).json()
  const qs = await (await get('/api/quiz/questions')).json()

  const r = await post('/api/quiz/answer', {
    session_token: s.session_token,
    question_id: qs.questions[0].question_id,
    selected_option_id: qs.questions[1].options[0].option_id, // de outra pergunta
  })
  assert.equal(r.status, 400)
})

test('trocar resposta atualiza em vez de duplicar', async () => {
  const s = await (await post('/api/quiz/session', {})).json()
  const qs = await (await get('/api/quiz/questions')).json()
  const q = qs.questions[0]

  for (const key of ['A', 'B', 'C', 'D']) {
    const opt = q.options.find((o) => o.key === key)
    await post('/api/quiz/answer', {
      session_token: s.session_token,
      question_id: q.question_id,
      selected_option_id: opt.option_id,
    })
  }

  const prog = await (await get(`/api/quiz/progress?token=${s.session_token}`)).json()
  assert.equal(prog.answered, 1, 'quatro trocas na mesma pergunta = uma resposta só')
  assert.equal(prog.answers[q.question_id], q.options.find((o) => o.key === 'D').option_id)
})

test('sessão inválida é recusada', async () => {
  const r = await post('/api/quiz/answer', {
    session_token: 'token-inventado',
    question_id: 'Q01',
    selected_option_id: 'Q01_A',
  })
  assert.equal(r.status, 401)
})

test('empate técnico é registrado sem eleger dominante', async () => {
  const s = await (await post('/api/quiz/session', {})).json()
  const qs = await (await get('/api/quiz/questions')).json()
  const options = await db.quizOption.findMany({
    where: { quizVersion: qs.quiz_version },
    include: { questionRef: { select: { questionId: true } } },
  })

  // Escolher sempre EST produz EST=12 e empate triplo pelo 2º lugar.
  for (const q of qs.questions) {
    const own = options.filter((o) => o.questionRef.questionId === q.question_id)
    const o = own.find((x) => x.profileCode === 'EST') || own.find((x) => x.optionKey === 'A')
    await post('/api/quiz/answer', {
      session_token: s.session_token,
      question_id: q.question_id,
      selected_option_id: o.optionId,
    })
  }

  const fin = await (await post('/api/quiz/finalize', { session_token: s.session_token })).json()
  assert.equal(fin.status, 'technical_tie')

  const r = await (await get(`/api/quiz/result?token=${s.session_token}`)).json()
  assert.equal(r.status, 'technical_tie')
  assert.equal(r.dominant, undefined, 'não pode devolver dominante num empate técnico')

  // Mas os dados brutos ficam guardados para análise do piloto (§48).
  const session = await db.quizSession.findFirst({ where: { status: 'technical_tie' } })
  const saved = await db.quizResult.findUnique({ where: { sessionId: session.id } })
  assert.equal(saved.technicalTie, true)
  assert.equal(saved.dominantProfile, null)
  assert.equal(Object.values(saved.profileScores).reduce((a, b) => a + b, 0), 21)
})
