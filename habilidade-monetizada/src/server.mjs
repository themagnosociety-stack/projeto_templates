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

import { rodarEmailsAgendados, sairDaLista } from './emails-agendados.mjs'
import { cabecalhosDeSeguranca } from './cabecalhos.mjs'
import { pixelId, pendenciasMeta } from './pago/meta.mjs'
import { limparOrigem, gravarOrigem } from './origem.mjs'
import { rotasLegais, pendenciasLegais } from './legal.mjs'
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
import { assertResultIntegrity, IntegrityError } from './domain/result.mjs'
import { prepararBanco } from './setup.mjs'
import { envioLigado, enviar, montarResultado } from './email.mjs'
import {
  RESULTADO_LEGADO,
  VERSOES_E1,
  RESULTADO_PADRAO,
  versaoDoResultado,
  carregarConteudoE1,
} from './e1/conteudo.mjs'
import { selecionarE1, montarSnapshotE1, snapshotEmpate } from './e1/montagem.mjs'
import { QUIZ_ESCALA, ehEscala, calcularEscala, desempatar, PERGUNTA_DESEMPATE } from './domain/escala.mjs'
import { protegerResultado, protegerResultadosAntigos } from './e1/snapshot-legado.mjs'
import { codigoDoResultado, resultadoDoCodigo } from './e1/compartilhar.mjs'
import { escreverPdf } from './e1/pdf.mjs'
import { cortarGratuito } from './e1/corte.mjs'
import { criarLimite, barrarPorLimite } from './limite.mjs'
import { criarConta } from './pago/conta.mjs'
import { criarCobranca, vendasAbertas, pendenciasDeVenda } from './pago/mercadopago.mjs'
import { criarCaderno } from './pago/caderno.mjs'
import { garantirContaAdmin, ligarCortesiasAoQuiz } from './pago/cortesia.mjs'
import { criarAdmin } from './pago/admin.mjs'
import { carregarEdicoes, vigiarEdicoes, textosDe } from './edicoes.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
// Quiz de escala (Lote 1) é o padrão. Para voltar ao quiz de 21 perguntas sem
// publicar código: QUIZ_VERSION=HM_QUIZ_V2_21_PILOT no painel.
const QUIZ_VERSION = process.env.QUIZ_VERSION || QUIZ_ESCALA

/** Quantas perguntas ativas a versão tem (21 no quiz antigo, 35 no de escala). */
const totais = new Map()
async function totalDe(quizVersion) {
  if (!totais.has(quizVersion)) {
    totais.set(quizVersion, await db.quizQuestion.count({ where: { quizVersion, status: 'active' } }))
  }
  return totais.get(quizVersion)
}
const PORT = Number(process.env.PORT || 3000)

/**
 * Monta a DATABASE_URL a partir de campos separados, quando ela não vier
 * pronta.
 *
 * Existe porque montar o endereço à mão é a etapa que mais dá errado na
 * instalação: uma senha com `@`, `:`, `/` ou `#` quebra a leitura e o erro que
 * aparece ("invalid port number") não tem relação óbvia com a causa.
 *
 * Com os campos separados a senha vai crua no painel e o escape fica por
 * nossa conta.
 */
function montarUrlDoBanco() {
  if (process.env.DATABASE_URL) return

  const nome = process.env.DB_NAME
  const usuario = process.env.DB_USER
  const senha = process.env.DB_PASSWORD
  if (!nome || !usuario || senha === undefined) return

  const servidor = process.env.DB_HOST || 'localhost'
  const porta = process.env.DB_PORT || '3306'

  process.env.DATABASE_URL =
    `mysql://${encodeURIComponent(usuario)}:${encodeURIComponent(senha)}` +
    `@${servidor}:${porta}/${nome}`

  console.log('DATABASE_URL montada a partir de DB_NAME, DB_USER e DB_PASSWORD.')
}

montarUrlDoBanco()

const db = new PrismaClient()
const app = express()
// A Hostinger entrega os pedidos por um proxy: o IP de quem acessa vem no cabeçalho.
app.set('trust proxy', 1)
// T05: cabeçalhos de segurança em tudo, e sem anunciar que é Express.
app.disable('x-powered-by')
app.use(cabecalhosDeSeguranca)
app.use(express.json({ limit: '32kb' }))

/**
 * Estado do banco. O servidor sobe mesmo sem banco pronto, para que o painel
 * mostre a aplicação de pé e as mensagens de erro fiquem legíveis. Sair do
 * processo faria o gerenciador reiniciar em laço, o que só polui o log.
 */
const banco = {
  // Nos testes o banco já vem preparado pelo próprio teste, então entra pronto.
  pronto: process.env.NODE_ENV === 'test',
  erro: null,
  tentativas: 0,
}

const INDISPONIVEL = 'Serviço indisponível. Tente de novo em alguns minutos.'

/** Enquanto o banco não estiver pronto, a API responde de forma clara, sem detalhes internos. */
app.use('/api', (req, res, next) => {
  if (banco.pronto || req.path === '/health') return next()
  // O detalhe do erro fica só no log: pode trazer usuário e endereço do banco.
  res.status(503).json({ error: INDISPONIVEL, code: 'DB_NOT_READY' })
})


const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')
/** Marca das sessões do quiz respondido dentro do Mapa pago (T13). */
const ORIGEM_MAPA = 'mapa_pago'
const newToken = () => crypto.randomBytes(32).toString('hex')

/** Recupera a sessão pelo token, conferindo validade. */
async function sessionFromToken(token) {
  if (!token) return null
  const s = await db.quizSession.findUnique({ where: { sessionTokenHash: sha(token) } })
  if (!s) return null
  if (s.sessionTokenExpiresAt && s.sessionTokenExpiresAt < new Date()) return null
  return s
}

/** Quanto tempo o link do e-mail continua abrindo o resultado. */
const DIAS_DE_ACESSO = 90

/**
 * Recupera a sessão por um link de acesso enviado por e-mail.
 *
 * É um caminho separado do token de sessão de propósito: quem clica no link
 * semanas depois não deve derrubar uma aba aberta em outro aparelho.
 */
async function sessionFromAccessToken(token) {
  if (!token) return null

  const acesso = await db.accessToken.findUnique({ where: { tokenHash: sha(token) } })
  if (!acesso) return null
  if (acesso.purpose !== 'view_results') return null
  if (acesso.status === 'revoked') return null
  if (acesso.expiresAt < new Date()) return null
  if (!acesso.quizSessionId) return null

  // Registra a primeira abertura sem invalidar o link: ele serve para a
  // pessoa voltar quantas vezes quiser dentro do prazo.
  if (!acesso.usedAt) {
    await db.accessToken.update({ where: { id: acesso.id }, data: { usedAt: new Date() } })
  }

  return db.quizSession.findUnique({ where: { id: acesso.quizSessionId } })
}

/**
 * Manda o resultado por e-mail. Nunca lança: uma falha de envio não pode
 * atrapalhar quem acabou de terminar o quiz e já está vendo o resultado
 * na tela.
 *
 * A duplicidade é barrada pelo banco, não por verificação: a chave de
 * idempotência é única, então duas tentativas para a mesma sessão fazem a
 * segunda falhar na hora de criar o registro, antes de qualquer envio.
 */
async function enviarResultadoPorEmail(session, result) {
  try {
    if (!envioLigado() || !session.leadId) return
    // Quiz feito dentro do Mapa pago (T13): a pessoa já vê o resultado lá, sem e-mail.
    if (session.utmSource === ORIGEM_MAPA) return

    const lead = await db.lead.findUnique({ where: { id: session.leadId } })
    if (!lead?.email) return

    const chave = `quiz_result:${session.id}`

    // Limite por destinatário: o resultado continua na tela, só o e-mail não sai.
    const recentes = await db.communicationLog.count({
      where: { recipient: lead.email, communicationType: 'quiz_result', createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) } },
    })
    if (recentes >= EMAILS_RESULTADO_POR_HORA) {
      console.warn('[e-mail] limite de e-mails de resultado por hora atingido; este não foi enviado.')
      return
    }

    let registro
    try {
      registro = await db.communicationLog.create({
        data: {
          leadId: lead.id,
          quizSessionId: session.id,
          communicationType: 'quiz_result',
          provider: 'resend',
          recipient: lead.email,
          status: 'pending',
          idempotencyKey: chave,
        },
      })
    } catch {
      return // já existe registro para esta sessão: não envia de novo
    }

    const bruto = newToken()
    await db.accessToken.create({
      data: {
        leadId: lead.id,
        purpose: 'view_results',
        tokenHash: sha(bruto),
        status: 'active',
        expiresAt: new Date(Date.now() + DIAS_DE_ACESSO * 24 * 60 * 60 * 1000),
        quizSessionId: session.id,
        quizResultId: result.id,
      },
    })

    const site = (process.env.SITE_URL || '').replace(/\/+$/, '')
    const link = `${site}/r/${bruto}`

    // Nomes e título saem do snapshot do resultado, exatamente como a
    // pessoa vê na tela (§26).
    const snap = await protegerResultado(db, result)
    const pub = snap.public
    const e1 = pub.layout === 'e1'
    const { assunto, html, texto } = montarResultado({
      firstName: lead.firstName,
      dominante: pub.status === 'ok' ? (e1 ? pub.primary.name : pub.dominant.name) : null,
      complementar: pub.status === 'ok' ? pub.secondary.name : null,
      tituloCombinacao: pub.status === 'ok' ? pub.combination.title : null,
      rotulos: e1 ? { dominante: 'principal', complementar: 'secundário' } : undefined,
      link,
    })

    try {
      const id = await enviar({ para: lead.email, assunto, html, texto })
      await db.communicationLog.update({
        where: { id: registro.id },
        data: { status: 'sent', externalMessageId: id, sentAt: new Date() },
      })
    } catch (err) {
      await db.communicationLog.update({
        where: { id: registro.id },
        data: {
          status: 'failed',
          errorCode: String(err.codigo || 'erro').slice(0, 64),
          errorMessage: String(err.message).slice(0, 2000),
        },
      })
      console.error('falha ao enviar o resultado por e-mail:', err.message)
    }
  } catch (err) {
    console.error('erro inesperado no envio do resultado:', err.message)
  }
}

// ---------------------------------------------------------------------------
// Início do quiz
// ---------------------------------------------------------------------------

/**
 * Limites contra abuso (T03, 23/12/2026). Por IP com folga, porque na internet
 * de celular muita gente sai pelo mesmo IP; por e-mail para ninguém trocar de IP
 * e encher a caixa de alguém. Contagem em memória (zera quando o servidor reinicia).
 */
const MIN = 60 * 1000
const limites = {
  quizIp: criarLimite({ maximo: 60, janelaMs: 15 * MIN }),
  quizEmail: criarLimite({ maximo: 5, janelaMs: 60 * MIN }),
  esperaIp: criarLimite({ maximo: 20, janelaMs: 15 * MIN }),
}
/** No máximo 3 e-mails de resultado por hora para o mesmo endereço (contados no banco). */
const EMAILS_RESULTADO_POR_HORA = 3
const emailDoPedido = (v) => String(v || '').toLowerCase().trim() || null

/** §15 — Começar o quiz não exige login. */
app.post('/api/quiz/session', async (req, res) => {
  const { firstName, email } = req.body || {}
  if (barrarPorLimite(res, [[limites.quizIp, String(req.ip || '')], [limites.quizEmail, email && firstName ? emailDoPedido(email) : null]])) return

  let leadId = null
  if (email && firstName) {
    // T01: o e-mail não é confirmado aqui, então um quiz novo nunca troca o nome
    // de quem já existe. O nome só entra quando o contato é novo (ou estava sem nome).
    const endereco = String(email).toLowerCase().trim()
    const nome = String(firstName).trim().slice(0, 120)
    let lead = await db.lead.upsert({ where: { email: endereco }, create: { email: endereco, firstName: nome }, update: {} })
    if (!lead.firstName && nome) lead = await db.lead.update({ where: { id: lead.id }, data: { firstName: nome } })
    // T23: a caixa "Quero receber e-mails" (desmarcada por padrão) só liga o aceite; nunca desliga aqui.
    if (req.body?.aceita_emails === true && !lead.marketingOptIn) {
      lead = await db.lead.update({ where: { id: lead.id }, data: { marketingOptIn: true, marketingOptInAt: new Date() } })
    }
    leadId = lead.id
  }

  // T19: as 5 UTMs vão para a sessão; o fbclid, para paid_origins.
  const origem = limparOrigem(req.body)
  const { token, session } = await novaSessaoDoQuiz({
    leadId,
    utmSource: origem?.utm_source || null,
    utmMedium: origem?.utm_medium || null,
    utmCampaign: origem?.utm_campaign || null,
    utmContent: origem?.utm_content || null,
    utmTerm: origem?.utm_term || null,
  })
  if (origem?.fbclid) await gravarOrigem((sql, ...a) => db.$executeRawUnsafe(sql, ...a), 'quiz', session.id, { fbclid: origem.fbclid }).catch((e) => console.error('[origem]', e.message))
  res.json({ session_token: token, total_questions: await totalDe(QUIZ_VERSION), started_at: session.startedAt })
})

/** Cria uma sessão do quiz e devolve o token (usada pelo quiz gratuito e pelo quiz dentro do Mapa, T13). */
async function novaSessaoDoQuiz({ leadId = null, utmSource = null, utmMedium = null, utmCampaign = null, utmContent = null, utmTerm = null } = {}) {
  const token = newToken()
  const session = await db.quizSession.create({
    data: {
      sessionId: crypto.randomUUID(),
      quizVersion: QUIZ_VERSION,
      status: 'started',
      sessionTokenHash: sha(token),
      sessionTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      leadId,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      utmTerm,
    },
  })
  return { token, session }
}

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
      text: textosDe('quiz', 'pergunta', q.questionId, { text: q.questionText }).text,
      options: q.options.map((o) => ({
        option_id: o.optionId,
        key: o.optionKey,
        text: textosDe('quiz', 'opcao', o.optionId, { text: o.optionText }).text,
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
    data: { answerCount, status: 'in_progress' },
  })

  res.json({ saved: true, answered: answerCount, total: await totalDe(session.quizVersion) })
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
    total: await totalDe(session.quizVersion),
    answers: Object.fromEntries(answers.map((a) => [a.questionId, a.selectedOptionId])),
  })
})

// ---------------------------------------------------------------------------
// Finalizar e calcular
// ---------------------------------------------------------------------------

app.post('/api/quiz/finalize', async (req, res, next) => {
  try {
    // A aba do quiz usa session_token; quem volta pelo link do e-mail (para
    // responder a pergunta de desempate) usa acesso.
    const session = req.body?.acesso
      ? await sessionFromAccessToken(req.body.acesso)
      : await sessionFromToken(req.body?.session_token)
    if (!session) return res.status(401).json({ error: 'Sessão inválida ou expirada.' })

    // Escolhas da pergunta extra de desempate (índices das opções mostradas).
    const escolhas = Array.isArray(req.body?.desempate) ? req.body.desempate.map(Number) : []

    // Já finalizado: devolve o que existe, sem recalcular (§31). A exceção é o
    // empate do quiz de escala, que agora se completa com a pergunta extra: o
    // mesmo registro passa a ter o resultado (autorizado em 09/12/2026).
    const existing = await db.quizResult.findUnique({ where: { sessionId: session.id } })
    const substituir = existing && existing.technicalTie && ehEscala(session.quizVersion) ? existing.id : null
    if (existing && !substituir) return res.json({ status: 'completed', already: true })
    const salvar = (data) =>
      substituir ? db.quizResult.update({ where: { id: substituir }, data }) : db.quizResult.create({ data })

    const answers = await db.quizAnswer.findMany({
      where: { sessionId: session.id },
      orderBy: { questionId: 'asc' },
    })

    const totalPerguntas = await totalDe(session.quizVersion)
    if (answers.length < totalPerguntas) {
      // §18 — não deixa finalizar com perguntas em aberto.
      return res.status(400).json({
        error: 'Responda todas as frases antes de finalizar.',
        answered: answers.length,
        total: totalPerguntas,
      })
    }

    assertResultIntegrity(answers, session.quizVersion, totalPerguntas)

    // --- quiz de escala (Lote 1): média por perfil e desempate próprio ---
    const escala = ehEscala(session.quizVersion) ? calcularEscala(answers) : null
    if (escala?.todasIguais) {
      // Quase tudo com a mesma resposta: não sai resultado, a pessoa responde de novo.
      return res.status(422).json({
        error: 'Parece que as respostas ficaram todas iguais. Responda de novo, olhando cada frase.',
        code: 'RESPOSTAS_IGUAIS',
      })
    }

    let scores, evidenceCounts, rank
    if (escala) {
      // Empate que as notas não separam: uma pergunta extra de um clique, nunca "refaça o quiz".
      let fechado
      try {
        fechado = desempatar(escala, escolhas)
      } catch {
        return res.status(400).json({ error: 'Escolha uma das frases.', code: 'DESEMPATE' })
      }
      if (fechado.pergunta) {
        return res.json({ status: 'desempate', pergunta: PERGUNTA_DESEMPATE, opcoes: fechado.pergunta, escolhas })
      }
      // Notas de 1 a 5 por perfil, o detalhe do desempate e, se houve, a pergunta extra.
      scores = escala.scores
      evidenceCounts = { escala: escala.detalhes, desempate: escala.disputa ? { ...escala.disputa, escolhas } : null }
      rank = fechado.rank
    } else {
      scores = calculateProfileScores(answers)
      const total = Object.values(scores).reduce((a, b) => a + b, 0)
      if (total !== 21) throw new IntegrityError(`soma das pontuações é ${total}, esperado 21`)

      evidenceCounts = countEvidenceTags(answers)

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

      rank = resolveProfileRanking(scores, answers, profilesByQuestion)
    }

    // Versão do resultado que esta sessão recebe. Decidida antes de gravar,
    // e gravada junto: a reabertura nunca depende da configuração atual.
    // O resultado antigo (legado) depende das evidências do quiz de 21: com o
    // quiz de escala, usa sempre o resultado E1.
    const pedida = versaoDoResultado()
    const resultVersion = escala && pedida === RESULTADO_LEGADO ? RESULTADO_PADRAO : pedida
    const conteudoE1 =
      resultVersion === RESULTADO_LEGADO ? null : carregarConteudoE1(VERSOES_E1[resultVersion])

    // --- empate técnico: registra e para aqui (§48) ---
    if (rank.technicalTie) {
      const snap = conteudoE1
        ? snapshotEmpate(resultVersion, conteudoE1)
        : snapshotEmpate(RESULTADO_LEGADO, null)
      const registrado = await salvar({
          sessionId: session.id,
          quizVersion: session.quizVersion,
          profileScores: scores,
          evidenceCounts,
          technicalTie: true,
          resultVersion: snap.result_version,
          contentVersion: snap.content_version,
          selectionVersion: snap.selection_version,
          resultSnapshot: JSON.stringify(snap),
          snapshotAt: new Date(),
      })
      await db.quizSession.update({
        where: { id: session.id },
        data: { status: 'technical_tie', completedAt: new Date() },
      })
      res.json({ status: 'technical_tie' })

      // Depois de responder: quem terminou o quiz não espera o e-mail sair.
      enviarResultadoPorEmail(session, registrado)
      return
    }

    const { dominant, secondary } = rank
    const pairs = await db.profilePair.findMany({
      select: { pairId: true, profileA: true, profileB: true },
    })
    const pairId = getPairId(dominant, secondary, pairs)
    const combinationId = getCombinationId(dominant, secondary)

    // --- resultado novo (E1): seleção fixa e snapshot gravados juntos ---
    if (conteudoE1) {
      const alvo = { dominant, secondary, pairId, combinationId }
      // A semente é o ID da sessão: o empate entre rendas varia de pessoa para pessoa.
      // Notas de cada frase (quiz de escala): escolhem as habilidades de perfil a partir da V7.
      const notas = escala ? Object.fromEntries(answers.map((x) => [x.evidenceTag, Number(x.selectedOptionKey)])) : null
      const ids = selecionarE1(conteudoE1, alvo, session.sessionId, notas)
      const snap = montarSnapshotE1(conteudoE1, resultVersion, alvo, ids)

      const registrado = await salvar({
          sessionId: session.id,
          quizVersion: session.quizVersion,
          profileScores: scores,
          evidenceCounts,
          dominantProfile: dominant,
          secondaryProfile: secondary,
          pairId,
          combinationId,
          technicalTie: false,
          resultVersion,
          contentVersion: conteudoE1.contentVersion,
          selectionVersion: conteudoE1.selectionVersion,
          resultSnapshot: JSON.stringify(snap),
          snapshotAt: new Date(),
      })
      await db.quizSession.update({
        where: { id: session.id },
        data: { status: 'completed', completedAt: new Date() },
      })
      res.json({ status: 'completed' })
      // Quem completou um empate antigo já recebeu o e-mail com o link, que agora mostra o resultado.
      if (!substituir) enviarResultadoPorEmail(session, registrado)
      return
    }

    // --- resultado antigo (RESULT_VERSION=HM_FREE_LEGACY_V1) ---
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
    const registrado = await db.quizResult.create({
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
    // Congela o texto na hora, como nos resultados novos.
    await protegerResultado(db, registrado)

    await db.quizSession.update({
      where: { id: session.id },
      data: { status: 'completed', completedAt: new Date() },
    })

    res.json({ status: 'completed' })

    // Depois de responder, e sem await: uma lentidão do Resend não pode
    // segurar a tela de quem acabou de terminar.
    enviarResultadoPorEmail(session, registrado)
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
    // Dois caminhos: a aba que acabou de fazer o quiz usa `token`; quem
    // voltou pelo link do e-mail usa `acesso`.
    const session = req.query.acesso
      ? await sessionFromAccessToken(req.query.acesso)
      : await sessionFromToken(req.query.token)
    if (!session) return res.status(401).json({ error: 'Sessão inválida ou expirada.' })

    const result = await db.quizResult.findUnique({ where: { sessionId: session.id } })
    if (!result) return res.status(404).json({ error: 'Resultado ainda não calculado.' })

    const lead = session.leadId ? await db.lead.findUnique({ where: { id: session.leadId } }) : null
    const firstName = lead?.firstName || ''

    // Reabre pelo snapshot: o texto é o que foi entregue, qualquer que seja
    // o conteúdo ou a configuração de hoje. Resultados antigos sem snapshot
    // ganham um agora, montado exatamente como a tela antiga montava.
    const snap = await protegerResultado(db, result)
    // Empate do quiz de escala: a tela oferece a pergunta extra em vez de pedir para refazer.
    const extra = result.technicalTie && ehEscala(session.quizVersion) ? { pode_desempatar: true } : {}
    // Link pessoal (permanente) para guardar, compartilhar e baixar o PDF.
    if (snap.public.status === 'ok' && snap.public.layout === 'e1') {
      extra.link = '/resultado/' + (await codigoDoResultado(db, result.id, firstName))
    }
    // T06: rendas guardadas para o Mapa pago (o snapshot continua inteiro no banco).
    res.json({ ...cortarGratuito(snap.public, snap.ids), ...extra, firstName })
  } catch (err) {
    next(err)
  }
})

// ---------------------------------------------------------------------------
// Lista de interesse do Mapa (enquanto ele não abre)
// ---------------------------------------------------------------------------

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Registra o interesse no Mapa. Quem fez o quiz com e-mail entra com um clique
 * (o e-mail vem do cadastro, pela sessão ou pelo link); quem fez sem se
 * identificar informa nome e e-mail. Pedir de novo não duplica.
 */
app.post('/api/mapa/interesse', async (req, res, next) => {
  try {
    if (barrarPorLimite(res, [[limites.esperaIp, String(req.ip || '')]])) return
    const { session_token, acesso } = req.body || {}
    const session = acesso
      ? await sessionFromAccessToken(acesso)
      : await sessionFromToken(session_token)
    if (!session) return res.status(401).json({ error: 'Sessão inválida ou expirada.' })

    const lead = session.leadId ? await db.lead.findUnique({ where: { id: session.leadId } }) : null
    const email = (lead?.email || String(req.body?.email || '')).toLowerCase().trim()
    const firstName = (lead?.firstName || String(req.body?.firstName || '')).trim().slice(0, 120) || null
    if (!EMAIL_OK.test(email) || email.length > 190) {
      return res.status(400).json({ error: 'Informe um e-mail válido.', code: 'EMAIL' })
    }

    const result = await db.quizResult.findUnique({ where: { sessionId: session.id }, select: { id: true } })
    const antes = await db.mapInterest.findUnique({ where: { email } })
    await db.mapInterest.upsert({
      where: { email },
      create: { email, firstName, leadId: lead?.id || null, quizResultId: result?.id || null },
      update: { firstName: firstName || antes?.firstName || null },
    })
    res.json({ ok: true, already: Boolean(antes) })
  } catch (err) {
    next(err)
  }
})

// ---------------------------------------------------------------------------
// Produto pago: conta, cobrança e caderno (src/pago/)
// ---------------------------------------------------------------------------

const conta = criarConta(db)
app.use('/api/conta', conta.router)
app.use('/api', criarCobranca(db, conta, { sessionFromToken, sessionFromAccessToken }).router)
app.use('/api/caderno', criarCaderno(db, conta, { novaSessaoDoQuiz, sessionFromToken, ORIGEM_MAPA }).router)
app.use('/api/admin', criarAdmin(db, conta).router)

/** O que a tela inicial precisa saber da configuração (sem nada interno). */
app.get('/api/quiz/config', (_req, res) => {
  let layout = 'e1'
  try {
    layout = versaoDoResultado() === RESULTADO_LEGADO ? 'legacy' : 'e1'
  } catch {
    /* versão inválida: a finalização vai recusar; a tela inicial segue com o texto novo */
  }
  res.json({ layout })
})

// ---------------------------------------------------------------------------

/**
 * Diagnóstico. Responde mesmo com o banco fora do ar. O motivo da falha vai
 * para o log da aplicação, não para a resposta (T04, 23/12/2026).
 */
app.get('/api/health', async (_req, res) => {
  if (!banco.pronto) {
    // Diagnóstico completo só no log da aplicação (tentarPrepararBanco), nunca na resposta.
    return res.status(503).json({ ok: false, problema: INDISPONIVEL })
  }
  const profiles = await db.profile.count()
  // Só nomes de variáveis que faltam, nunca valores.
  const mapa = { vendas_abertas: vendasAbertas(), falta_configurar: pendenciasDeVenda() }
  res.json({ ok: true, quiz_version: QUIZ_VERSION, profiles, mapa, legal: { falta_configurar: pendenciasLegais() }, meta: { falta_configurar: pendenciasMeta() } })
})

// Telas prontas (geradas pelo build do front-end).
/**
 * O link que vai no e-mail. Confere o acesso e manda para a tela do
 * resultado com o mesmo código na barra de endereço.
 *
 * Redireciona em vez de responder direto para o endereço final ficar
 * compartilhável e recarregável.
 */
app.get('/r/:token', async (req, res) => {
  const session = await sessionFromAccessToken(req.params.token)
  if (!session) return res.redirect('/quiz/?acesso=expirado')
  res.redirect(`/quiz/?acesso=${encodeURIComponent(req.params.token)}`)
})

// A área de membros fica em /mapa/. O endereço antigo (/caderno) leva para lá, com o mesmo pedido.
app.get(['/caderno', '/caderno/'], (req, res) => {
  const i = req.originalUrl.indexOf('?')
  res.redirect(301, '/mapa/' + (i >= 0 ? req.originalUrl.slice(i) : ''))
})

// O quiz saiu da raiz para /quiz/. Links antigos com /?acesso=… continuam abrindo o resultado.
app.get('/', (req, res, next) => {
  if (req.query.acesso !== undefined) {
    const i = req.originalUrl.indexOf('?')
    return res.redirect(302, '/quiz/' + req.originalUrl.slice(i))
  }
  next()
})
// A página de compra mudou de /comprar e /mapa-habmonet para /comprar-mapa.
app.get(['/comprar', '/comprar/', '/mapa-habmonet', '/mapa-habmonet/'], (req, res) => {
  const i = req.originalUrl.indexOf('?')
  res.redirect(301, '/comprar-mapa/' + (i >= 0 ? req.originalUrl.slice(i) : ''))
})

/** Os 7 perfis para a página inicial (com os textos editados no admin). */
app.get('/api/perfis', (_req, res, next) => {
  try {
    const C = carregarConteudoE1(VERSOES_E1[RESULTADO_PADRAO])
    res.set('Cache-Control', 'public, max-age=300')
    res.json({ perfis: [...C.perfis.values()].map((p) => ({ code: p.code, nome: p.name, frase: p.identity_phrase, definicao: p.short_definition })) })
  } catch (err) {
    next(err)
  }
})

// ---------------------------------------------------------------------------
// Link pessoal do resultado (09/12/2026)
// ---------------------------------------------------------------------------

/** Resultado aberto pelo link pessoal: primeiro nome e resultado, nunca o e-mail. */
async function resultadoCompartilhado(code) {
  const result = await resultadoDoCodigo(db, code)
  if (!result) return null
  const snap = await protegerResultado(db, result)
  if (snap.public.status !== 'ok' || snap.public.layout !== 'e1') return null
  const session = await db.quizSession.findUnique({ where: { id: result.sessionId } })
  const lead = session?.leadId ? await db.lead.findUnique({ where: { id: session.leadId } }) : null
  return { pub: cortarGratuito(snap.public, snap.ids), firstName: lead?.firstName || '' }
}

/**
 * Limites do link pessoal, por IP, numa janela de 15 minutos: 20 códigos
 * errados barram o IP (ninguém sai testando links até achar um), e 30 PDFs
 * no máximo (cada PDF dá trabalho ao servidor).
 */
const QUINZE_MIN = 15 * 60 * 1000
const limitesDoLink = {
  erros: criarLimite({ maximo: 20, janelaMs: QUINZE_MIN }),
  pdfs: criarLimite({ maximo: 30, janelaMs: QUINZE_MIN }),
}
function barrarLink(req, res, { pdf = false } = {}) {
  const ip = String(req.ip || '')
  if (limitesDoLink.erros.estourou(ip) || (pdf && limitesDoLink.pdfs.estourou(ip))) {
    res.set('Retry-After', '900')
    res.status(429).json({ error: 'Muitos pedidos seguidos. Espere 15 minutos e tente de novo.', code: 'LIMITE' })
    return true
  }
  return false
}
function naoEncontrado(req, res) {
  limitesDoLink.erros.anotar(String(req.ip || ''))
  res.status(404).json({ error: 'Resultado não encontrado.' })
}

app.get('/api/resultado/:code', async (req, res, next) => {
  try {
    if (barrarLink(req, res)) return
    const r = await resultadoCompartilhado(req.params.code)
    if (!r) return naoEncontrado(req, res)
    res.set('X-Robots-Tag', 'noindex')
    res.json({ ...r.pub, firstName: r.firstName, compartilhado: true, link: '/resultado/' + req.params.code })
  } catch (err) {
    next(err)
  }
})

app.get('/api/resultado/:code/pdf', async (req, res, next) => {
  try {
    if (barrarLink(req, res, { pdf: true })) return
    const r = await resultadoCompartilhado(req.params.code)
    if (!r) return naoEncontrado(req, res)
    limitesDoLink.pdfs.anotar(String(req.ip || ''))
    const site = (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '')
    const nomeArquivo = `resultado-${req.params.code.split('-')[0]}.pdf`
    res.set('Content-Type', 'application/pdf')
    res.set('Content-Disposition', `attachment; filename="${nomeArquivo}"`)
    res.set('X-Robots-Tag', 'noindex')
    escreverPdf(r.pub, { nome: r.firstName, link: `${site}/resultado/${req.params.code}`, comprar: `${site}/comprar-mapa/` }, res)
  } catch (err) {
    next(err)
  }
})

/** A página do link pessoal é a mesma do quiz, que abre direto no resultado. */
app.get('/resultado/:code', (req, res) => {
  res.set('X-Robots-Tag', 'noindex')
  res.sendFile(join(ROOT, 'public', 'quiz', 'index.html'))
})

// T18: o ID do pixel (público) para o navegador; null enquanto não estiver configurado.
app.get('/api/meta', (_req, res) => res.set('Cache-Control', 'no-store').json({ pixel_id: pixelId() }))

// T23: sair da lista de e-mails, na hora. GET pelo link do e-mail; POST pelo botão do Gmail.
const PAGINA_SAIU = (ok) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Lista de e-mails · Habilidade Monetizada</title><link rel="stylesheet" href="/css/styles.css?v=20261227a"><link rel="stylesheet" href="/css/legal.css?v=2"></head><body class="legal"><main class="wrap legal-texto"><h1>${ok ? 'Pronto, você saiu da lista' : 'Link inválido'}</h1><p>${ok ? 'Você não vai mais receber os e-mails da Habilidade Monetizada sobre o seu resultado e o Mapa. Os e-mails do serviço, como o da compra, continuam chegando quando for o caso.' : 'Este link de sair da lista não vale. Se quiser sair, responda qualquer e-mail nosso pedindo.'}</p><p><a href="/">Voltar ao site</a></p></main></body></html>`
app.get('/sair/:token', async (req, res, next) => {
  try {
    res.set('X-Robots-Tag', 'noindex')
    const ok = await sairDaLista(db, req.params.token)
    res.status(ok ? 200 : 404).type('html').send(PAGINA_SAIU(ok))
  } catch (err) { next(err) }
})
app.post('/sair/:token', async (req, res, next) => {
  try {
    const ok = await sairDaLista(db, req.params.token)
    res.status(ok ? 200 : 404).json({ ok })
  } catch (err) { next(err) }
})

// T17: política de privacidade e termos, com os dados de quem vende vindos das variáveis.
rotasLegais(app, ROOT)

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

/**
 * Tenta preparar o banco. Na primeira execução cria as tabelas e carrega o
 * conteúdo oficial; nas seguintes não faz nada.
 *
 * Se falhar, NÃO encerra o processo: agenda nova tentativa e deixa o servidor
 * de pé. Assim, quem acabou de configurar a variável no painel só precisa
 * esperar — e enquanto isso /api/health explica o que está faltando.
 */
async function tentarPrepararBanco() {
  banco.tentativas += 1
  try {
    await prepararBanco(db)
    // Edições de conteúdo da área administrativa, antes de liberar a API.
    await carregarEdicoes(db)
    vigiarEdicoes(db)
    banco.pronto = true
    banco.erro = null
    console.log('banco pronto.')
    // Conta da administradora na área de membros (src/pago/cortesia.mjs).
    garantirContaAdmin(db)
      .catch((err) => console.error('falha na conta da administradora:', err.message))
      // Cortesias antigas sem quiz ligado passam a usar o quiz mais recente do e-mail (T01).
      .then(() => ligarCortesiasAoQuiz(db))
      .catch((err) => console.error('falha ao ligar cortesias ao quiz:', err.message))
    // Congela o texto dos resultados antigos. Roda depois de liberar a API:
    // um resultado aberto antes de ser protegido é protegido na própria abertura.
    protegerResultadosAntigos(db).catch((err) =>
      console.error('falha ao proteger resultados antigos:', err.message),
    )
  } catch (err) {
    banco.erro = err.message
    banco.pronto = false

    console.error('\n✖ Banco de dados indisponível (tentativa ' + banco.tentativas + ').')
    console.error('  ' + err.message.split('\n')[0])

    if (!process.env.DATABASE_URL) {
      console.error('\n  A variável DATABASE_URL não está definida.')
      console.error('  Defina-a nas configurações da aplicação, no formato:')
      console.error('  mysql://usuario:senha@localhost:3306/nome_do_banco')
    } else {
      console.error('\n  A DATABASE_URL existe, mas a conexão falhou.')
      console.error('  Confira usuário, senha e nome do banco — o nome costuma')
      console.error('  ter um prefixo, algo como u123456789_habilidade.')
    }

    // Nova tentativa em 30s. O site continua no ar enquanto isso.
    console.error('\n  Nova tentativa em 30 segundos.\n')
    setTimeout(tentarPrepararBanco, 30_000).unref()
  }
}

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Habilidade Monetizada rodando em http://localhost:${PORT}`)
    tentarPrepararBanco()
  })
  // T23: a cada 15 minutos, os e-mails da sequência do quiz e o lembrete de compra que venceram.
  setInterval(() => {
    if (!banco.pronto) return
    rodarEmailsAgendados(db, { codigoDoResultado, protegerResultado })
      .then((r) => { if (r.sequencia || r.lembretes) console.log(`[e-mails agendados] sequência: ${r.sequencia}, lembretes: ${r.lembretes}`) })
      .catch((err) => console.error('[e-mails agendados]', err.message))
  }, 15 * 60 * 1000).unref()
}

export { app, db, limitesDoLink, limites }
