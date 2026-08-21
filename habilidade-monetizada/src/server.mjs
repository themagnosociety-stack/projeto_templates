/**
 * Servidor do quiz Habilidade Monetizada.
 *
 * Um processo só: entrega as telas e responde a API.
 *
 * Regra de segurança que atravessa o arquivo inteiro (§42): o navegador nunca
 * informa perfil, evidência nem pontuação. Ele manda apenas qual alternativa
 * foi escolhida, e o servidor busca no banco o que aquela alternativa
 * significa. Assim ninguém consegue forjar um resultado editando a requisição.
 */

import 'dotenv/config' // lê o arquivo .env antes de qualquer outra coisa
import express from 'express'
import crypto from 'node:crypto'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PrismaClient } from '@prisma/client'

import {
  calculateProfileScores,
  countEvidenceTags,
  resolveProfileRanking,
  getPairId,
  getCombinationId,
} from './domain/scoring.mjs'
import { rankCombinedSkills, rankStrengths, rankApplications } from './domain/selection.mjs'
import { buildFreeResult, assertResultIntegrity, IntegrityError } from './domain/result.mjs'
import { prepararBanco } from './setup.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const QUIZ_VERSION = process.env.QUIZ_VERSION || 'HM_QUIZ_V2_21_PILOT'
const PORT = Number(process.env.PORT || 3000)

const db = new PrismaClient()
const app = express()
app.use(express.json({ limit: '32kb' }))

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')
const newToken = () => crypto.randomBytes(32).toString('hex')

/** Recupera a sessão pelo token, conferindo validade. */
async function sessionFromToken(token) {
  if (!token) return null
  const s = await db.quizSession.findUnique({ where: { sessionTokenHash: sha(token) } })
  if (!s) return null
  if (s.sessionTokenExpiresAt && s.sessionTokenExpiresAt < new Date()) return null
  return s
}

// ---------------------------------------------------------------------------
// Início do quiz
// ---------------------------------------------------------------------------

/** §15 — Começar o quiz não exige login. */
app.post('/api/quiz/session', async (req, res) => {
  const token = newToken()
  const { firstName, email } = req.body || {}

  let leadId = null
  if (email && firstName) {
    const lead = await db.lead.upsert({
      where: { email: String(email).toLowerCase().trim() },
      create: { email: String(email).toLowerCase().trim(), firstName: String(firstName).trim() },
      update: { firstName: String(firstName).trim() },
    })
    leadId = lead.id
  }

  const session = await db.quizSession.create({
    data: {
      sessionId: crypto.randomUUID(),
      quizVersion: QUIZ_VERSION,
      status: 'started',
      sessionTokenHash: sha(token),
      sessionTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      leadId,
      utmSource: req.body?.utm_source || null,
      utmMedium: req.body?.utm_medium || null,
      utmCampaign: req.body?.utm_campaign || null,
    },
  })

  res.json({ session_token: token, total_questions: 21, started_at: session.startedAt })
})

// ---------------------------------------------------------------------------
// Perguntas
// ---------------------------------------------------------------------------

/**
 * §19 — A tela mostra número, texto e as quatro alternativas.
 * Nunca o perfil, a evidência ou a pontuação de cada alternativa.
 */
app.get('/api/quiz/questions', async (_req, res) => {
  const questions = await db.quizQuestion.findMany({
    where: { quizVersion: QUIZ_VERSION, status: 'active' },
    orderBy: { position: 'asc' },
    include: {
      options: {
        where: { status: 'active' },
        orderBy: { position: 'asc' },
      },
    },
  })

  res.json({
    quiz_version: QUIZ_VERSION,
    total: questions.length,
    questions: questions.map((q) => ({
      question_id: q.questionId,
      position: q.position,
      text: q.questionText,
      options: q.options.map((o) => ({
        option_id: o.optionId,
        key: o.optionKey,
        text: o.optionText,
        // profileCode e evidenceTag ficam de fora de propósito.
      })),
    })),
  })
})

// ---------------------------------------------------------------------------
// Gravar uma resposta
// ---------------------------------------------------------------------------

/**
 * §42 — O navegador manda só a alternativa escolhida.
 * §16 — Responder de novo a mesma pergunta atualiza, não duplica.
 */
app.post('/api/quiz/answer', async (req, res) => {
  const { session_token, question_id, selected_option_id } = req.body || {}

  const session = await sessionFromToken(session_token)
  if (!session) return res.status(401).json({ error: 'Sessão inválida ou expirada.' })
  if (session.status === 'completed') {
    return res.status(409).json({ error: 'Este quiz já foi finalizado.' })
  }

  // A alternativa precisa existir, estar ativa, ser desta versão e pertencer
  // exatamente à pergunta informada (§58, testes 5 e 6).
  const option = await db.quizOption.findUnique({
    where: { option_version: { optionId: selected_option_id, quizVersion: session.quizVersion } },
    include: { questionRef: true },
  })

  if (!option || option.status !== 'active') {
    return res.status(400).json({ error: 'Alternativa inexistente.' })
  }
  if (option.questionRef.questionId !== question_id) {
    return res.status(400).json({ error: 'Esta alternativa não pertence a esta pergunta.' })
  }

  // Perfil e evidência vêm da base, nunca da requisição.
  await db.quizAnswer.upsert({
    where: { session_question: { sessionId: session.id, questionId: question_id } },
    create: {
      sessionId: session.id,
      quizVersion: session.quizVersion,
      questionId: question_id,
      selectedOptionId: option.optionId,
      selectedOptionKey: option.optionKey,
      profileCode: option.profileCode,
      evidenceTag: option.evidenceTag,
    },
    update: {
      selectedOptionId: option.optionId,
      selectedOptionKey: option.optionKey,
      profileCode: option.profileCode,
      evidenceTag: option.evidenceTag,
      answeredAt: new Date(),
    },
  })

  const answerCount = await db.quizAnswer.count({ where: { sessionId: session.id } })
  await db.quizSession.update({
    where: { id: session.id },
    data: { answerCount, status: answerCount >= 21 ? 'in_progress' : 'in_progress' },
  })

  res.json({ saved: true, answered: answerCount, total: 21 })
})

/** Retomar de onde parou (§44). */
app.get('/api/quiz/progress', async (req, res) => {
  const session = await sessionFromToken(req.query.token)
  if (!session) return res.status(401).json({ error: 'Sessão inválida ou expirada.' })

  const answers = await db.quizAnswer.findMany({
    where: { sessionId: session.id },
    select: { questionId: true, selectedOptionId: true },
  })

  res.json({
    status: session.status,
    answered: answers.length,
    total: 21,
    answers: Object.fromEntries(answers.map((a) => [a.questionId, a.selectedOptionId])),
  })
})

// ---------------------------------------------------------------------------
// Finalizar e calcular
// ---------------------------------------------------------------------------

app.post('/api/quiz/finalize', async (req, res, next) => {
  try {
    const session = await sessionFromToken(req.body?.session_token)
    if (!session) return res.status(401).json({ error: 'Sessão inválida ou expirada.' })

    // Já finalizado: devolve o que existe, sem recalcular (§31).
    const existing = await db.quizResult.findUnique({ where: { sessionId: session.id } })
    if (existing) return res.json({ status: 'completed', already: true })

    const answers = await db.quizAnswer.findMany({
      where: { sessionId: session.id },
      orderBy: { questionId: 'asc' },
    })

    if (answers.length < 21) {
      // §18 — não deixa finalizar com perguntas em aberto.
      return res.status(400).json({
        error: 'Responda todas as 21 perguntas antes de finalizar.',
        answered: answers.length,
        total: 21,
      })
    }

    assertResultIntegrity(answers, session.quizVersion, 21)

    const scores = calculateProfileScores(answers)
    const total = Object.values(scores).reduce((a, b) => a + b, 0)
    if (total !== 21) throw new IntegrityError(`soma das pontuações é ${total}, esperado 21`)

    const evidenceCounts = countEvidenceTags(answers)

    // Perfis disponíveis por pergunta: base do confronto direto (§23).
    const allOptions = await db.quizOption.findMany({
      where: { quizVersion: session.quizVersion, status: 'active' },
      include: { questionRef: { select: { questionId: true } } },
    })
    const profilesByQuestion = {}
    for (const o of allOptions) {
      const q = o.questionRef.questionId
      ;(profilesByQuestion[q] ??= []).push(o.profileCode)
    }

    const rank = resolveProfileRanking(scores, answers, profilesByQuestion)

    // --- empate técnico: registra e para aqui (§48) ---
    if (rank.technicalTie) {
      await db.quizResult.create({
        data: {
          sessionId: session.id,
          quizVersion: session.quizVersion,
          profileScores: scores,
          evidenceCounts,
          technicalTie: true,
        },
      })
      await db.quizSession.update({
        where: { id: session.id },
        data: { status: 'technical_tie', completedAt: new Date() },
      })
      return res.json({ status: 'technical_tie' })
    }

    const { dominant, secondary } = rank
    const pairs = await db.profilePair.findMany({
      select: { pairId: true, profileA: true, profileB: true },
    })
    const pairId = getPairId(dominant, secondary, pairs)
    const combinationId = getCombinationId(dominant, secondary)

    const interpretation = await db.directionalInterpretation.findUnique({
      where: { combinationId },
    })
    if (!interpretation) {
      // §25 — ausência de interpretação é erro de dados, não motivo para
      // inventar conteúdo substituto.
      throw new IntegrityError(`não existe interpretação cadastrada para ${combinationId}`)
    }

    const [poolSkills, poolStrengths, poolApps] = await Promise.all([
      db.combinedSkill.findMany({ where: { pairId, status: 'active' } }),
      db.directionalStrength.findMany({ where: { combinationId, status: 'active' } }),
      db.application.findMany({ where: { status: 'active' } }),
    ])

    const skills = rankCombinedSkills(poolSkills, evidenceCounts, dominant, secondary)
    const strengths = rankStrengths(poolStrengths)
    const { applications } = rankApplications(
      poolApps,
      evidenceCounts,
      pairId,
      dominant,
      secondary,
    )

    // §30 — congela a seleção. O resultado nunca muda depois disso.
    await db.quizResult.create({
      data: {
        sessionId: session.id,
        quizVersion: session.quizVersion,
        profileScores: scores,
        evidenceCounts,
        dominantProfile: dominant,
        secondaryProfile: secondary,
        pairId,
        combinationId,
        technicalTie: false,
        selectedSkillIds: skills.map((s) => s.combinedSkillId),
        selectedStrengthIds: strengths.map((s) => s.strengthId),
        selectedApplicationIds: applications.map((a) => a.applicationId),
      },
    })

    await db.quizSession.update({
      where: { id: session.id },
      data: { status: 'completed', completedAt: new Date() },
    })

    res.json({ status: 'completed' })
  } catch (err) {
    next(err)
  }
})

// ---------------------------------------------------------------------------
// Resultado
// ---------------------------------------------------------------------------

/**
 * §31 — Reabrir um resultado carrega os identificadores gravados.
 * Nunca recalcula: se a biblioteca crescer amanhã, este resultado continua igual.
 */
app.get('/api/quiz/result', async (req, res, next) => {
  try {
    const session = await sessionFromToken(req.query.token)
    if (!session) return res.status(401).json({ error: 'Sessão inválida ou expirada.' })

    const result = await db.quizResult.findUnique({ where: { sessionId: session.id } })
    if (!result) return res.status(404).json({ error: 'Resultado ainda não calculado.' })

    const lead = session.leadId ? await db.lead.findUnique({ where: { id: session.leadId } }) : null
    const firstName = lead?.firstName || ''

    if (result.technicalTie) {
      return res.json(buildFreeResult({ result, firstName }))
    }

    // Busca por identificador, sem filtrar por status: conteúdo desativado
    // depois não pode sumir de um resultado já gerado (§31).
    const [dominantProfile, secondaryProfile, interpretation, skills, strengths, applications] =
      await Promise.all([
        db.profile.findUnique({ where: { code: result.dominantProfile } }),
        db.profile.findUnique({ where: { code: result.secondaryProfile } }),
        db.directionalInterpretation.findUnique({ where: { combinationId: result.combinationId } }),
        db.combinedSkill.findMany({ where: { combinedSkillId: { in: result.selectedSkillIds } } }),
        db.directionalStrength.findMany({
          where: { strengthId: { in: result.selectedStrengthIds } },
        }),
        db.application.findMany({ where: { applicationId: { in: result.selectedApplicationIds } } }),
      ])

    // O banco devolve em ordem arbitrária: reordena pela ordem gravada.
    const inOrder = (rows, ids, key) => ids.map((id) => rows.find((r) => r[key] === id)).filter(Boolean)

    res.json(
      buildFreeResult({
        result,
        dominantProfile,
        secondaryProfile,
        interpretation,
        skills: inOrder(skills, result.selectedSkillIds, 'combinedSkillId'),
        strengths: inOrder(strengths, result.selectedStrengthIds, 'strengthId'),
        applications: inOrder(applications, result.selectedApplicationIds, 'applicationId'),
        firstName,
      }),
    )
  } catch (err) {
    next(err)
  }
})

// ---------------------------------------------------------------------------

app.get('/api/health', async (_req, res) => {
  const profiles = await db.profile.count()
  res.json({ ok: true, quiz_version: QUIZ_VERSION, profiles })
})

// Telas prontas (geradas pelo build do front-end).
app.use(express.static(join(ROOT, 'public')))

/** §47 — mensagens funcionais e neutras; nada de interpretação metodológica. */
app.use((err, _req, res, _next) => {
  if (err instanceof IntegrityError) {
    console.error('[integridade]', err.message)
    return res.status(422).json({
      error: 'Não foi possível montar seu resultado. Nossa equipe foi avisada.',
      code: 'INTEGRITY',
    })
  }
  console.error('[erro]', err)
  res.status(500).json({ error: 'Erro inesperado. Tente novamente.', code: 'INTERNAL' })
})

if (process.env.NODE_ENV !== 'test') {
  // Prepara o banco antes de aceitar visitas: na primeira execução cria as
  // tabelas e carrega o conteúdo oficial sozinho. Nas seguintes, não faz nada.
  prepararBanco(db)
    .then(() => {
      app.listen(PORT, () =>
        console.log(`Habilidade Monetizada rodando em http://localhost:${PORT}`),
      )
    })
    .catch((err) => {
      console.error('\n✖ Não foi possível preparar o banco de dados.')
      console.error('  ' + err.message)
      console.error('\n  Confira a linha DATABASE_URL do arquivo .env:')
      console.error('  mysql://usuario:senha@localhost:3306/nome_do_banco\n')
      process.exit(1)
    })
}

export { app, db }
