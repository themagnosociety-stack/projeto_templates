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
// Esta suíte cobre o quiz de 21 perguntas, que segue como volta rápida (QUIZ_VERSION).
// O quiz de escala, que é o padrão, tem a própria suíte: tests/api-escala.test.mjs.
process.env.QUIZ_VERSION ??= 'HM_QUIZ_V2_21_PILOT'
const { app, db } = await import('../src/server.mjs')
const { prepararBanco } = await import('../src/setup.mjs')

let server
let base

before(async () => {
  // Deixa o banco de teste pronto sozinho: tabelas, conteúdo e estrutura E1.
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

/**
 * Roda o trecho com o resultado antigo ligado (rollback leve) e devolve a
 * configuração como estava, mesmo se o trecho falhar.
 */
/** Roda com o resultado E1 V3 (caminho de volta da V4, por RESULT_VERSION). */
async function comV3(fn) {
  const antes = process.env.RESULT_VERSION
  process.env.RESULT_VERSION = 'HM_FREE_E1_V3'
  try {
    return await fn()
  } finally {
    if (antes === undefined) delete process.env.RESULT_VERSION
    else process.env.RESULT_VERSION = antes
  }
}

async function comResultadoAntigo(fn) {
  const antes = process.env.RESULT_VERSION
  process.env.RESULT_VERSION = 'HM_FREE_LEGACY_V1'
  try {
    return await fn()
  } finally {
    if (antes === undefined) delete process.env.RESULT_VERSION
    else process.env.RESULT_VERSION = antes
  }
}

test('percurso completo (resultado antigo): sessão → 21 respostas → resultado', () => comResultadoAntigo(async () => {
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
}))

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

test('no máximo 3 e-mails de resultado por hora para o mesmo endereço (T03)', async () => {
  const recebidos = []
  const falso = createServer((req, res) => {
    let corpo = ''
    req.on('data', (c) => (corpo += c))
    req.on('end', () => {
      recebidos.push(JSON.parse(corpo))
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ id: 'msg_' + recebidos.length }))
    })
  })
  await new Promise((r) => falso.listen(0, r))
  const { setResendEndpoint } = await import('../src/email.mjs')
  setResendEndpoint(`http://127.0.0.1:${falso.address().port}/emails`)
  process.env.RESEND_API_KEY = 'chave_de_teste'
  process.env.EMAIL_FROM_ADDRESS = 'acesso@mail.exemplo.com'
  process.env.SITE_URL = 'https://exemplo.com'
  try {
    const email = `limite-envio-${Date.now()}@ex.com`
    // Um quiz por vez, cada um esperando o seu envio terminar.
    for (let i = 0; i < 4; i++) {
      await quizCompleto(email)
      for (let t = 0; t < 60; t++) {
        const pend = await db.communicationLog.count({ where: { recipient: email, status: 'pending' } })
        if (!pend) break
        await new Promise((r) => setTimeout(r, 50))
      }
      await new Promise((r) => setTimeout(r, 150))
    }
    assert.equal(await db.communicationLog.count({ where: { recipient: email } }), 3, 'o quarto não chega a ser registrado')
    assert.equal(recebidos.filter((e) => e.to[0] === email).length, 3, 'só 3 e-mails saem')
  } finally {
    delete process.env.RESEND_API_KEY
    delete process.env.EMAIL_FROM_ADDRESS
    setResendEndpoint(null)
    falso.close()
  }
})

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
  assert.equal(redir.headers.get("location"), `/quiz/?acesso=${bruto}`)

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
    assert.equal(redir.headers.get('location'), '/quiz/?acesso=expirado', `redireciona ${rotulo}`)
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
    assert.equal(pelaLink.primary.name, 'Realizador')

    // O assunto e o texto trazem os dois perfis, com os nomes do resultado novo.
    assert.match(enviado.subject, /Realizador/)
    assert.match(enviado.text, /Seu perfil principal é Realizador, e o secundário é Comunicador\./)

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

// ---------------------------------------------------------------------------
// Resultado gratuito E1, versionamento e proteção dos resultados antigos
// ---------------------------------------------------------------------------

const { buildFreeResult } = await import('../src/domain/result.mjs')
const { protegerResultadosAntigos } = await import('../src/e1/snapshot-legado.mjs')
const { carregarConteudoE1 } = await import('../src/e1/conteudo.mjs')

const sessaoDe = async (token) =>
  db.quizSession.findUnique({ where: { sessionTokenHash: createHash('sha256').update(token).digest('hex') } })
const resultadoDe = async (token) => db.quizResult.findUnique({ where: { sessionId: (await sessaoDe(token)).id } })

/** Faz o resultado parecer gravado pela versão anterior do código (sem snapshot). */
async function comoSeFosseAntigo(id) {
  await db.quizResult.update({
    where: { id },
    data: { resultVersion: null, contentVersion: null, selectionVersion: null, resultSnapshot: null, snapshotAt: null },
  })
}

/** O que a tela antiga mostrava para um resultado, montado do jeito antigo. */
async function comoATelaAntigaMostrava(result, firstName) {
  const inOrder = (rows, ids, key) => ids.map((id) => rows.find((r) => r[key] === id)).filter(Boolean)
  const [dominantProfile, secondaryProfile, interpretation, skills, strengths, applications] = await Promise.all([
    db.profile.findUnique({ where: { code: result.dominantProfile } }),
    db.profile.findUnique({ where: { code: result.secondaryProfile } }),
    db.directionalInterpretation.findUnique({ where: { combinationId: result.combinationId } }),
    db.combinedSkill.findMany({ where: { combinedSkillId: { in: result.selectedSkillIds } } }),
    db.directionalStrength.findMany({ where: { strengthId: { in: result.selectedStrengthIds } } }),
    db.application.findMany({ where: { applicationId: { in: result.selectedApplicationIds } } }),
  ])
  return buildFreeResult({
    result, dominantProfile, secondaryProfile, interpretation, firstName,
    skills: inOrder(skills, result.selectedSkillIds, 'combinedSkillId'),
    strengths: inOrder(strengths, result.selectedStrengthIds, 'strengthId'),
    applications: inOrder(applications, result.selectedApplicationIds, 'applicationId'),
  })
}

test('E1 V3 (rollback): percurso completo entrega 2 perfis, 3+3+3 habilidades, 12 rendas e o Mapa', async () => {
  const token = await comV3(() => quizCompleto(`e1-${Date.now()}@ex.com`, 'EST', 'CRI'))
  const r = await (await get(`/api/quiz/result?token=${token}`)).json()

  assert.equal(r.status, 'ok')
  assert.equal(r.layout, 'e1')
  assert.equal(r.firstName, 'Teste')
  assert.equal(r.primary.name, 'Estrategista')
  assert.equal(r.secondary.name, 'Criador')
  assert.ok(r.primary.identityPhrase && r.primary.shortDefinition)
  assert.equal(r.combination.title, 'Estrategista + Criador')
  assert.ok(r.combination.summary.length >= 1)
  assert.equal(r.primarySkills.length, 3)
  assert.equal(r.secondarySkills.length, 3)
  assert.equal(r.combinedSkills.length, 3)
  // T06: as rendas não saem mais no resultado gratuito; no lugar delas, o bloco do Mapa com cadeado.
  assert.ok(!('income' in r) && !('map' in r), 'sem rendas no gratuito')
  assert.equal(r.bloqueio.titulo, 'Agora falta descobrir por onde começar')
  assert.equal(r.bloqueio.cartoes.length, 3)
  assert.equal(r.bloqueio.botao, 'Desbloquear meu Mapa')
  // As rendas continuam gravadas no snapshot.
  const gravado = JSON.parse((await resultadoDe(token)).resultSnapshot).public
  assert.equal(gravado.income.title, '12 formas de começar uma renda extra')
  assert.equal(gravado.income.highlights.length, 4)
  assert.equal(gravado.income.additional.length, 8)
  // Nada do resultado antigo aparece no novo.
  for (const antigo of ['strengths', 'applications', 'skills', 'characteristics', 'modifier']) {
    assert.ok(!(antigo in r) && !(antigo in r.combination), `não deveria ter ${antigo}`)
  }
  const out = JSON.stringify(r)
  for (const proibido of ['profileScores', 'evidence', 'PAIR_', 'CS_', 'EST_', 'RE0', 'RE1', 'HM_']) {
    assert.ok(!out.includes(proibido), `não pode aparecer no resultado: ${proibido}`)
  }

  // No banco: versões e IDs gravados com o resultado, na ordem da curadoria.
  const row = await resultadoDe(token)
  assert.equal(row.resultVersion, 'HM_FREE_E1_V3')
  assert.equal(row.contentVersion, 'HM_CONTENT_E1_V3')
  assert.equal(row.selectionVersion, 'HM_SELECTION_E1_V3')
  assert.equal(row.selectedSkillIds, null)
  const snap = JSON.parse(row.resultSnapshot)
  const cur = carregarConteudoE1('HM_CONTENT_E1_V3').curadorias.get('PAIR_EST_CRI')
  assert.deepEqual(snap.ids.opportunity_ids, [...cur.highlight_ids, ...cur.additional_ids])
  assert.deepEqual(snap.ids.highlighted_opportunity_ids, cur.highlight_ids)
  assert.equal(snap.ids.primary_skill_ids.length, 3)
})

test('E1 V3 (rollback): Comandante + Pioneiro mostra as 10 rendas aprovadas', async () => {
  const token = await comV3(() => quizCompleto(`cmdpio-${Date.now()}@ex.com`, 'CMD', 'PIO'))
  const r = await (await get(`/api/quiz/result?token=${token}`)).json()
  assert.equal(r.primary.name, 'Comandante')
  assert.equal(r.secondary.name, 'Pioneiro')
  assert.ok(!('income' in r))
  const gravado = JSON.parse((await resultadoDe(token)).resultSnapshot).public
  assert.equal(gravado.income.title, '10 formas de começar uma renda extra')
  assert.equal(gravado.income.highlights.length + gravado.income.additional.length, 10)
})

test('E1 V4 (padrão): 2+2+2 habilidades, 4 rendas com selos e o Mapa da Renda Extra', async () => {
  const token = await quizCompleto(`e1v4-${Date.now()}@ex.com`, 'CMD', 'PIO')
  const r = await (await get(`/api/quiz/result?token=${token}`)).json()
  assert.equal(r.status, 'ok')
  assert.equal(r.primary.name, 'Comandante')
  assert.equal(r.primarySkills.length, 2)
  assert.equal(r.secondarySkills.length, 2)
  assert.equal(r.combinedSkills.length, 2)
  // T06: as rendas não saem mais no resultado gratuito; no lugar delas, o bloco do Mapa com cadeado.
  assert.ok(!('income' in r) && !('map' in r), 'sem rendas no gratuito')
  assert.equal(r.bloqueio.titulo, 'Agora falta descobrir por onde começar')
  assert.equal(r.bloqueio.cartoes.length, 3)
  assert.equal(r.bloqueio.botao, 'Desbloquear meu Mapa')
  assert.ok(r.bloqueio.recebe.includes('Todas as suas habilidades, com as rendas em que cada uma é usada'))
  // T21: as outras habilidades só como quantidade; nenhum nome ou frase bloqueada sai do servidor.
  const hb = r.habilidadesBloqueadas
  assert.equal(hb.titulo, 'Você tem mais habilidades do que estas 6')
  assert.equal(hb.grupos.length, 3)
  assert.equal(hb.botao, 'Desbloquear no meu Mapa')
  const V8 = carregarConteudoE1('HM_CONTENT_E1_V8')
  const abertas = [...r.primarySkills, ...r.secondarySkills, ...r.combinedSkills].map((x) => x.name)
  const ativas = (p) => V8.habilidades.filter((h) => h.primary_profile === p && h.status === 'active' && h.public_phrase)
  assert.equal(hb.grupos[0].n, ativas('CMD').length - 2)
  assert.equal(hb.grupos[1].n, ativas('PIO').length - 2)
  assert.equal(hb.grupos[2].n, 3)
  const bloqueadas = [...ativas('CMD'), ...ativas('PIO'), ...V8.combinadas.filter((h) => ['PAIR_CMD_PIO', 'PAIR_PIO_CMD'].includes(h.pair_id) && h.status === 'active')]
    .filter((h) => !abertas.includes(h.name))
  const tudo = JSON.stringify(r)
  for (const h of bloqueadas) {
    assert.ok(!tudo.includes(h.name), `nome bloqueado apareceu: ${h.name}`)
    assert.ok(!tudo.includes(h.public_phrase), `frase bloqueada apareceu: ${h.name}`)
  }
  const out = JSON.stringify(r)
  for (const proibido of ['profileScores', 'evidence', 'PAIR_', 'CS_', 'RE0', 'RE1', 'NV', 'VA0', 'PG0', 'HM_']) {
    assert.ok(!out.includes(proibido), `não pode aparecer no resultado: ${proibido}`)
  }
  const row = await resultadoDe(token)
  assert.equal(row.resultVersion, 'HM_FREE_E1_V8')
  assert.equal(row.contentVersion, 'HM_CONTENT_E1_V8')
  assert.equal(row.selectionVersion, 'HM_SELECTION_E1_V5')
  const snap = JSON.parse(row.resultSnapshot)
  assert.equal(snap.public.income.title, '4 formas de começar uma renda extra')
  assert.equal(snap.public.income.highlights.length, 4)
  assert.ok(snap.public.income.highlights.every((h) => h.title && h.delivery && Array.isArray(h.badges)))
  const C4 = carregarConteudoE1('HM_CONTENT_E1_V8')
  const rs = snap.ids.opportunity_ids.map((id) => C4.rendas.get(id))
  assert.ok(rs.some((x) => x.profiles.includes('PIO')), 'pelo menos 1 do secundário')
  // Reabrir devolve as mesmas 4.
  const de_novo = await (await get(`/api/quiz/result?token=${token}`)).json()
  assert.deepEqual(de_novo, r)
})

test('E1: reabrir pela aba ou pelo link do e-mail devolve exatamente a mesma entrega', async () => {
  const token = await quizCompleto(`reabre-${Date.now()}@ex.com`, 'SOL', 'COM')
  const a = await (await get(`/api/quiz/result?token=${token}`)).json()
  const row = await resultadoDe(token)
  const bruto = randomBytes(32).toString('hex')
  await db.accessToken.create({
    data: {
      leadId: (await sessaoDe(token)).leadId, purpose: 'view_results', status: 'active',
      tokenHash: createHash('sha256').update(bruto).digest('hex'),
      expiresAt: new Date(Date.now() + 86400000), quizSessionId: row.sessionId, quizResultId: row.id,
    },
  })
  const b = await (await get(`/api/quiz/result?acesso=${bruto}`)).json()
  assert.deepEqual(a, b)
  assert.equal(a.layout, 'e1')
})

test('rollback leve: trocar RESULT_VERSION muda só as sessões novas', async () => {
  const antigo = await comResultadoAntigo(() => quizCompleto(`flag-a-${Date.now()}@ex.com`, 'EST', 'CRI'))
  const novo = await quizCompleto(`flag-b-${Date.now()}@ex.com`, 'EST', 'CRI')

  const ra = await (await get(`/api/quiz/result?token=${antigo}`)).json()
  const rb = await (await get(`/api/quiz/result?token=${novo}`)).json()
  assert.equal(ra.layout, 'legacy')
  assert.equal(ra.applications.length, 3)
  assert.equal(rb.layout, 'e1')
  assert.equal((await resultadoDe(antigo)).resultVersion, 'HM_FREE_LEGACY_V1')

  // Com a chave de volta no antigo, o resultado novo continua novo, e vice-versa.
  await comResultadoAntigo(async () => {
    assert.deepEqual(await (await get(`/api/quiz/result?token=${novo}`)).json(), rb)
    const cfg = await (await get('/api/quiz/config')).json()
    assert.equal(cfg.layout, 'legacy')
  })
  assert.deepEqual(await (await get(`/api/quiz/result?token=${antigo}`)).json(), ra)
  assert.equal((await (await get('/api/quiz/config')).json()).layout, 'e1')
})

test('resultado gravado antes do E1 reabre com o mesmo texto e fica protegido', async () => {
  const token = await comResultadoAntigo(() => quizCompleto(`pre-${Date.now()}@ex.com`, 'REA', 'CMD'))
  const row = await resultadoDe(token)
  await comoSeFosseAntigo(row.id)

  const esperado = await comoATelaAntigaMostrava(row, 'Teste')
  const r = await (await get(`/api/quiz/result?token=${token}`)).json()
  const { layout, ...semLayout } = r
  assert.equal(layout, 'legacy')
  assert.deepEqual(semLayout, esperado, 'mesmo texto que a tela antiga mostrava')

  const protegido = await db.quizResult.findUnique({ where: { id: row.id } })
  assert.equal(protegido.resultVersion, 'HM_FREE_LEGACY_V1')
  assert.ok(protegido.resultSnapshot)

  // Uma mudança futura no conteúdo antigo não altera o resultado já entregue.
  const skillId = row.selectedSkillIds[0]
  const original = await db.combinedSkill.findUnique({ where: { combinedSkillId: skillId } })
  await db.combinedSkill.update({ where: { combinedSkillId: skillId }, data: { description: 'TEXTO MUDADO' } })
  try {
    assert.deepEqual(await (await get(`/api/quiz/result?token=${token}`)).json(), r)
  } finally {
    await db.combinedSkill.update({ where: { combinedSkillId: skillId }, data: { description: original.description } })
  }
})

test('correções de importação: o resultado mostra o texto limpo e guarda o original', async () => {
  const token = await comResultadoAntigo(() => quizCompleto(`corr-${Date.now()}@ex.com`, 'PIO', 'SOL'))
  const row = await resultadoDe(token)
  // Um resultado antigo que exibiu os dois textos com defeito.
  const skills = ['CS_PIO_SOL_05', ...row.selectedSkillIds.filter((s) => s !== 'CS_PIO_SOL_05')].slice(0, 3)
  const apps = ['APP096', ...row.selectedApplicationIds.filter((a) => a !== 'APP096')].slice(0, 3)
  await db.quizResult.update({ where: { id: row.id }, data: { selectedSkillIds: skills, selectedApplicationIds: apps } })
  await comoSeFosseAntigo(row.id)

  const [cs, app] = await Promise.all([
    db.combinedSkill.findUnique({ where: { combinedSkillId: 'CS_PIO_SOL_05' } }),
    db.application.findUnique({ where: { applicationId: 'APP096' } }),
  ])
  const r = await (await get(`/api/quiz/result?token=${token}`)).json()
  assert.equal(r.skills[0].description, cs.description.split(' Cada um dos 21 pares')[0])
  assert.ok(!r.applications[0].description.includes('|'), 'sem a tabela colada')

  const snap = JSON.parse((await db.quizResult.findUnique({ where: { id: row.id } })).resultSnapshot)
  assert.deepEqual(snap.corrections.map((c) => c.id).sort(), ['APP096', 'CS_PIO_SOL_05'])
  assert.equal(snap.corrections.find((c) => c.id === 'CS_PIO_SOL_05').original, cs.description)
  assert.equal(snap.corrections.find((c) => c.id === 'APP096').original, app.description)

  // As tabelas de conteúdo continuam com o registro original.
  const depois = await db.combinedSkill.findUnique({ where: { combinedSkillId: 'CS_PIO_SOL_05' } })
  assert.equal(depois.description, cs.description)
})

test('proteção em lote: congela os resultados antigos uma vez só', async () => {
  const t1 = await comResultadoAntigo(() => quizCompleto(`lote1-${Date.now()}@ex.com`, 'COM', 'EST'))
  const t2 = await quizCompleto(`lote2-${Date.now()}@ex.com`, 'COM', 'EST')
  const [r1, r2] = [await resultadoDe(t1), await resultadoDe(t2)]
  const r2antes = r2.resultSnapshot
  await comoSeFosseAntigo(r1.id)

  const primeira = await protegerResultadosAntigos(db, () => {})
  assert.ok(primeira.feitos >= 1)
  assert.equal(primeira.falhas.length, 0)
  assert.equal((await db.quizResult.findUnique({ where: { id: r1.id } })).resultVersion, 'HM_FREE_LEGACY_V1')
  assert.equal((await db.quizResult.findUnique({ where: { id: r2.id } })).resultSnapshot, r2antes, 'resultado E1 intocado')
  assert.equal((await protegerResultadosAntigos(db, () => {})).feitos, 0, 'rodar de novo não muda nada')
})

test('empate técnico no E1 fica registrado com a versão', async () => {
  const tie = await db.quizResult.findFirst({ where: { technicalTie: true, resultVersion: 'HM_FREE_E1_V3' } })
  assert.ok(tie, 'o teste de empate acima roda com o E1 ligado')
  assert.equal(JSON.parse(tie.resultSnapshot).public.status, 'technical_tie')
})

test('lista de interesse do Mapa: um clique para quem tem cadastro, sem duplicar', async () => {
  const email = `mapa-${Date.now()}@ex.com`
  const token = await quizCompleto(email, 'EST', 'CRI')
  const a = await (await post('/api/mapa/interesse', { session_token: token })).json()
  assert.deepEqual(a, { ok: true, already: false })
  const b = await (await post('/api/mapa/interesse', { session_token: token })).json()
  assert.deepEqual(b, { ok: true, already: true })
  const linhas = await db.mapInterest.findMany({ where: { email } })
  assert.equal(linhas.length, 1)
  assert.equal(linhas[0].firstName, 'Teste')
  assert.equal(linhas[0].quizResultId, (await resultadoDe(token)).id)
})

test('lista de interesse do Mapa: quem fez sem se identificar informa o e-mail', async () => {
  const s = await (await post('/api/quiz/session', {})).json()
  const sem = await post('/api/mapa/interesse', { session_token: s.session_token })
  assert.equal(sem.status, 400)
  const invalido = await post('/api/mapa/interesse', { session_token: s.session_token, email: 'nao-e-email' })
  assert.equal(invalido.status, 400)
  const email = `anon-${Date.now()}@ex.com`
  const ok = await (await post('/api/mapa/interesse', { session_token: s.session_token, email: email.toUpperCase(), firstName: 'Ana' })).json()
  assert.equal(ok.ok, true)
  assert.ok(await db.mapInterest.findUnique({ where: { email } }), 'e-mail guardado em minúsculas')
  const forjado = await post('/api/mapa/interesse', { session_token: 'x'.repeat(64), email })
  assert.equal(forjado.status, 401)
})
