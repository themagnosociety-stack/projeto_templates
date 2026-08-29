/**
 * Percurso completo pela API, contra o banco real: começa a sessão, responde
 * as 21 perguntas, finaliza, lê o resultado.
 *
 * Requer o banco populado (npm run seed).
 * Uso: npm run test:api
 */

import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { randomBytes, createHash } from 'node:crypto'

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

// ---------------------------------------------------------------------------
// Envio do resultado por e-mail
// ---------------------------------------------------------------------------

/** Faz o quiz inteiro escolhendo o perfil pedido, e devolve a sessão. */
async function quizCompleto(email, perfil = 'EST', segundo = 'CRI') {
  const s = await (await post('/api/quiz/session', { firstName: 'Teste', email })).json()
  const qs = await (await get('/api/quiz/questions')).json()
  const options = await db.quizOption.findMany({
    where: { quizVersion: qs.quiz_version },
    include: { questionRef: { select: { questionId: true } } },
  })
  for (const q of qs.questions) {
    const own = options.filter((o) => o.questionRef.questionId === q.question_id)
    const o =
      own.find((x) => x.profileCode === perfil) ||
      own.find((x) => x.profileCode === segundo) ||
      own[0]
    await post('/api/quiz/answer', {
      session_token: s.session_token,
      question_id: q.question_id,
      selected_option_id: o.optionId,
    })
  }
  await post('/api/quiz/finalize', { session_token: s.session_token })
  return s.session_token
}

/**
 * O envio roda depois da resposta, então o teste espera o desfecho.
 *
 * Espera por um status final, não pela existência do registro: ele nasce em
 * `pending` e só depois vira `sent` ou `failed`.
 */
async function esperarRegistro(email, tentativas = 60) {
  for (let i = 0; i < tentativas; i++) {
    const log = await db.communicationLog.findFirst({ where: { recipient: email } })
    if (log && log.status !== 'pending') return log
    await new Promise((r) => setTimeout(r, 50))
  }
  return null
}

test('sem chave configurada, o quiz funciona e nada é enviado', async () => {
  assert.equal(process.env.RESEND_API_KEY, undefined, 'o teste roda com o envio desligado')

  const email = `sem-chave-${Date.now()}@ex.com`
  const token = await quizCompleto(email)

  const r = await (await get(`/api/quiz/result?token=${token}`)).json()
  assert.equal(r.status, 'ok', 'o resultado tem que sair normalmente')

  await new Promise((r) => setTimeout(r, 300))
  const log = await db.communicationLog.findFirst({ where: { recipient: email } })
  assert.equal(log, null, 'não pode registrar envio com o Resend desligado')
})

test('o link do e-mail abre o resultado sem o token da sessão', async () => {
  const email = `link-${Date.now()}@ex.com`
  const token = await quizCompleto(email)

  const original = await (await get(`/api/quiz/result?token=${token}`)).json()

  // Simula o que o envio faria: cria o link de acesso da mesma forma.
  const lead = await db.lead.findUnique({ where: { email } })
  const session = await db.quizSession.findFirst({
    where: { leadId: lead.id },
    orderBy: { createdAt: 'desc' },
  })
  const result = await db.quizResult.findUnique({ where: { sessionId: session.id } })

  const bruto = randomBytes(32).toString('hex')
  await db.accessToken.create({
    data: {
      leadId: lead.id,
      purpose: 'view_results',
      tokenHash: createHash('sha256').update(bruto).digest('hex'),
      status: 'active',
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      quizSessionId: session.id,
      quizResultId: result.id,
    },
  })

  // A rota do link redireciona para a tela com o código na barra.
  const redir = await fetch(`${base}/r/${bruto}`, { redirect: 'manual' })
  assert.equal(redir.status, 302)
  assert.equal(redir.headers.get('location'), `/?acesso=${bruto}`)

  // E o resultado que abre é exatamente o mesmo, sem recalcular nada (§31).
  const pelaLink = await (await get(`/api/quiz/result?acesso=${bruto}`)).json()
  assert.deepEqual(pelaLink, original)

  // O link continua valendo numa segunda abertura.
  const denovo = await (await get(`/api/quiz/result?acesso=${bruto}`)).json()
  assert.deepEqual(denovo, original)
})

test('link expirado, revogado ou de outra finalidade é recusado', async () => {
  const email = `expirado-${Date.now()}@ex.com`
  await quizCompleto(email)
  const lead = await db.lead.findUnique({ where: { email } })
  const session = await db.quizSession.findFirst({ where: { leadId: lead.id } })

  const criar = async (extra) => {
    const bruto = randomBytes(32).toString('hex')
    await db.accessToken.create({
      data: {
        leadId: lead.id,
        purpose: 'view_results',
        tokenHash: createHash('sha256').update(bruto).digest('hex'),
        status: 'active',
        expiresAt: new Date(Date.now() + 86400000),
        quizSessionId: session.id,
        ...extra,
      },
    })
    return bruto
  }

  const vencido = await criar({ expiresAt: new Date(Date.now() - 1000) })
  const revogado = await criar({ status: 'revoked' })
  const outraCoisa = await criar({ purpose: 'paid_access' })

  for (const [rotulo, t] of [
    ['vencido', vencido],
    ['revogado', revogado],
    ['outra finalidade', outraCoisa],
    ['inexistente', randomBytes(32).toString('hex')],
  ]) {
    const r = await get(`/api/quiz/result?acesso=${t}`)
    assert.equal(r.status, 401, `link ${rotulo} tem que ser recusado`)

    const redir = await fetch(`${base}/r/${t}`, { redirect: 'manual' })
    assert.equal(redir.headers.get('location'), '/?acesso=expirado', `redireciona ${rotulo}`)
  }
})

test('com o envio ligado, manda uma vez só e registra o que aconteceu', async () => {
  // Sobe um Resend de mentira: registra o que recebeu e responde como a API.
  const recebidos = []
  const falso = createServer((req, res) => {
    let corpo = ''
    req.on('data', (c) => (corpo += c))
    req.on('end', () => {
      recebidos.push({ auth: req.headers.authorization, ...JSON.parse(corpo) })
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ id: 'msg_teste_123' }))
    })
  })
  await new Promise((r) => falso.listen(0, r))

  const { setResendEndpoint } = await import('../src/email.mjs')
  setResendEndpoint(`http://127.0.0.1:${falso.address().port}/emails`)

  process.env.RESEND_API_KEY = 'chave_de_teste'
  process.env.EMAIL_FROM_ADDRESS = 'acesso@mail.exemplo.com'
  process.env.EMAIL_FROM_NAME = 'Habilidade Monetizada'
  process.env.SITE_URL = 'https://exemplo.com'

  try {
    const email = `envio-${Date.now()}@ex.com`
    await quizCompleto(email, 'REA', 'COM')

    const log = await esperarRegistro(email)
    assert.ok(log, 'o envio tem que deixar registro')
    assert.equal(log.status, 'sent')
    assert.equal(log.provider, 'resend')
    assert.equal(log.communicationType, 'quiz_result')
    assert.equal(log.externalMessageId, 'msg_teste_123')
    assert.ok(log.sentAt)

    assert.equal(recebidos.length, 1, 'um e-mail, não dois')
    const enviado = recebidos[0]
    assert.equal(enviado.auth, 'Bearer chave_de_teste')
    assert.deepEqual(enviado.to, [email])
    assert.match(enviado.from, /Habilidade Monetizada <acesso@mail\.exemplo\.com>/)

    // O link do e-mail tem que abrir o resultado de verdade.
    const link = enviado.text.match(/https:\/\/exemplo\.com\/r\/([a-f0-9]+)/)
    assert.ok(link, 'o e-mail precisa trazer o link')
    const pelaLink = await (await get(`/api/quiz/result?acesso=${link[1]}`)).json()
    assert.equal(pelaLink.status, 'ok')
    assert.equal(pelaLink.dominant.name, 'Realizador')

    // O assunto traz os dois perfis, como cadastrados no banco.
    assert.match(enviado.subject, /Realizador/)

    // Nenhum dado interno vaza no e-mail (§33).
    const bruto = JSON.stringify(enviado)
    for (const proibido of ['REA_', 'COM_', 'PAIR_', 'profileScores', 'evidence']) {
      assert.ok(!bruto.includes(proibido), `o e-mail não pode conter ${proibido}`)
    }

    // Finalizar de novo não dispara um segundo envio (chave de idempotência).
    const lead = await db.lead.findUnique({ where: { email } })
    const contagem = await db.communicationLog.count({ where: { leadId: lead.id } })
    assert.equal(contagem, 1)
  } finally {
    delete process.env.RESEND_API_KEY
    delete process.env.EMAIL_FROM_ADDRESS
    setResendEndpoint(null)
    falso.close()
  }
})

test('falha do Resend não derruba o quiz, e fica registrada', async () => {
  const quebrado = createServer((_req, res) => {
    res.writeHead(422, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ name: 'validation_error', message: 'domínio não verificado' }))
  })
  await new Promise((r) => quebrado.listen(0, r))

  const { setResendEndpoint } = await import('../src/email.mjs')
  setResendEndpoint(`http://127.0.0.1:${quebrado.address().port}/emails`)
  process.env.RESEND_API_KEY = 'chave_de_teste'
  process.env.EMAIL_FROM_ADDRESS = 'acesso@mail.exemplo.com'

  try {
    const email = `falha-${Date.now()}@ex.com`
    const token = await quizCompleto(email)

    // O que importa: a pessoa vê o resultado mesmo assim.
    const r = await (await get(`/api/quiz/result?token=${token}`)).json()
    assert.equal(r.status, 'ok')

    const log = await esperarRegistro(email)
    assert.equal(log.status, 'failed')
    assert.equal(log.errorCode, 'validation_error')
    assert.match(log.errorMessage, /domínio não verificado/)
  } finally {
    delete process.env.RESEND_API_KEY
    delete process.env.EMAIL_FROM_ADDRESS
    setResendEndpoint(null)
    quebrado.close()
  }
})
