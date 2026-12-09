/**
 * Preparação automática do banco.
 *
 * Roda sozinho quando o servidor sobe. Confere se as tabelas existem e se o
 * conteúdo oficial está carregado; se faltar alguma coisa, cria e carrega.
 *
 * Assim, instalar o sistema é só: criar um banco vazio no painel, apontar a
 * DATABASE_URL para ele e iniciar. Nada de importar arquivo à mão.
 *
 * É seguro rodar toda vez: se já estiver tudo no lugar, não faz nada.
 */

import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { garantirEstruturaE1 } from './e1/estrutura.mjs'
import { garantirEstruturaPago } from './pago/estrutura.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const seedFile = (f) => JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'seed', f), 'utf8'))

/** Os arquivos de conteúdo, na ordem em que entram na impressão digital. */
const ARQUIVOS_SEED = [
  'profiles.json',
  'quiz_questions.json',
  'quiz_options.json',
  'profile_pairs.json',
  'directional_interpretations.json',
  'profile_skills.json',
  'combined_skills.json',
  'directional_strengths.json',
  'applications.json',
]

/**
 * Impressão digital do conteúdo oficial.
 *
 * A contagem de registros não denuncia uma atualização: os documentos podem
 * trocar textos, evidências ou associações sem mudar quantos registros
 * existem. Foi o que aconteceu quando os docs 03 e 08 foram revisados —
 * 642 registros antes, 642 depois, conteúdo diferente. Esta impressão muda
 * sempre que qualquer byte do conteúdo muda.
 */
export function impressaoDigital() {
  const hash = createHash('sha256')
  for (const arquivo of ARQUIVOS_SEED) {
    hash.update(readFileSync(join(ROOT, 'src', 'data', 'seed', arquivo)))
  }
  return hash.digest('hex')
}

/** Quantos registros cada coleção de conteúdo deve ter. */
/** Versão do quiz que vem dos documentos oficiais (seed). */
const QUIZ_OFICIAL = 'HM_QUIZ_V2_21_PILOT'

/**
 * Quiz de escala (HM_QUIZ_V3_SCALE, Lote 1 aprovado em 09/12/2026): 35 frases,
 * cada uma com 5 alternativas cujo option_key é o valor (1 a 5). Upsert por
 * ID: rodar de novo não duplica nem mexe nas outras versões.
 */
export async function garantirQuizEscala(db, log = console.log) {
  const dados = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'data', 'quiz', 'HM_QUIZ_V3_SCALE.json'), 'utf8'))
  const v = dados.quiz_version
  const ids = new Set(dados.options.map((o) => o.option_id))
  const ja = await db.quizOption.findMany({ where: { quizVersion: v, status: 'active' }, select: { optionId: true } })
  if (ja.length === ids.size && ja.every((o) => ids.has(o.optionId))) return
  for (const q of dados.questions) {
    const data = { questionId: q.question_id, quizVersion: v, position: q.position, questionText: q.question_text, status: q.status }
    await db.quizQuestion.upsert({ where: { question_version: { questionId: q.question_id, quizVersion: v } }, create: data, update: data })
  }
  const indice = Object.fromEntries(
    (await db.quizQuestion.findMany({ where: { quizVersion: v } })).map((q) => [q.questionId, q.id]),
  )
  for (const o of dados.options) {
    const data = {
      optionId: o.option_id, quizVersion: v, questionRefId: indice[o.question_id], optionKey: o.option_key,
      optionText: o.option_text, position: o.position, profileCode: o.profile_code, evidenceTag: o.evidence_tag, status: o.status,
    }
    await db.quizOption.upsert({ where: { option_version: { optionId: o.option_id, quizVersion: v } }, create: data, update: data })
  }
  // O que não está mais no arquivo fica inativo (nunca apagado: respostas antigas apontam para ele).
  const qids = dados.questions.map((q) => q.question_id)
  await db.quizQuestion.updateMany({ where: { quizVersion: v, questionId: { notIn: qids } }, data: { status: 'inactive' } })
  await db.quizOption.updateMany({ where: { quizVersion: v, optionId: { notIn: [...ids] } }, data: { status: 'inactive' } })
  log(`quiz ${v}: ${dados.questions.length} frases carregadas.`)
}

const ESPERADO = {
  profiles: 7,
  quizQuestion: 21,
  quizOption: 84,
  profilePair: 21,
  directionalInterpretation: 42,
  profileSkill: 140,
  combinedSkill: 105,
  directionalStrength: 126,
  application: 96,
}

/** As tabelas existem? */
async function tabelasExistem(db) {
  try {
    await db.$queryRaw`SELECT 1 FROM profiles LIMIT 1`
    return true
  } catch {
    return false
  }
}

/** Cria as tabelas a partir do SQL versionado. */
async function criarTabelas(db, log) {
  const sql = readFileSync(join(ROOT, 'prisma', 'sql', '00_create_tables.sql'), 'utf8')

  // O arquivo só tem comandos de estrutura — nenhum texto de conteúdo — então
  // separar por ponto e vírgula é seguro aqui.
  // As linhas de comentário saem antes da separação: cada comando vem
  // precedido de uma, e deixá-las descartaria o comando junto.
  const comandos = sql
    .split('\n')
    .filter((linha) => !linha.trim().startsWith('--'))
    .join('\n')
    .split(';')
    .map((c) => c.trim())
    .filter(Boolean)

  log(`criando ${comandos.length} estruturas no banco…`)
  for (const comando of comandos) {
    await db.$executeRawUnsafe(comando)
  }
  log('tabelas criadas.')
}

/** Carrega os 642 registros de conteúdo. Usa upsert: rodar de novo não duplica. */
export async function carregarConteudo(db, log = console.log) {
  let total = 0

  const perfis = seedFile('profiles.json')
  for (const r of perfis) {
    const data = {
      code: r.code,
      name: r.name,
      identityPhrase: r.identity_phrase,
      shortDefinition: r.short_definition,
      fullDefinition: r.full_definition,
      centralMechanism: r.central_mechanism,
      typicalQuestion: r.typical_question,
      attentionPoints: r.attention_points,
      naturalMovements: r.natural_movements,
      valueGeneration: r.value_generation,
      successCriterion: r.success_criterion,
      characteristics: r.characteristics,
      functionalExpression: r.functional_expression,
      pressureExpression: r.pressure_expression,
      typicalExcess: r.typical_excess,
      possibleBlockers: r.possible_blockers,
      notMeaning: r.not_meaning,
      status: r.status,
      contentVersion: r.content_version,
    }
    await db.profile.upsert({ where: { code: r.code }, create: data, update: data })
  }
  total += perfis.length

  const perguntas = seedFile('quiz_questions.json')
  for (const q of perguntas) {
    const data = {
      questionId: q.question_id,
      quizVersion: q.quiz_version,
      position: q.position,
      questionText: q.question_text,
      status: q.status,
    }
    await db.quizQuestion.upsert({
      where: { question_version: { questionId: q.question_id, quizVersion: q.quiz_version } },
      create: data,
      update: data,
    })
  }
  total += perguntas.length

  const indice = Object.fromEntries(
    (await db.quizQuestion.findMany()).map((q) => [`${q.questionId}|${q.quizVersion}`, q.id]),
  )

  const alternativas = seedFile('quiz_options.json')
  for (const o of alternativas) {
    const data = {
      optionId: o.option_id,
      quizVersion: o.quiz_version,
      questionRefId: indice[`${o.question_id}|${o.quiz_version}`],
      optionKey: o.option_key,
      optionText: o.option_text,
      position: o.position,
      profileCode: o.profile_code,
      evidenceTag: o.evidence_tag,
      status: o.status,
    }
    await db.quizOption.upsert({
      where: { option_version: { optionId: o.option_id, quizVersion: o.quiz_version } },
      create: data,
      update: data,
    })
  }
  total += alternativas.length

  const pares = seedFile('profile_pairs.json')
  for (const r of pares) {
    const data = {
      pairId: r.pair_id,
      profileA: r.profile_a,
      profileB: r.profile_b,
      title: r.title,
      meaning: r.meaning,
      interaction: r.interaction,
      valuePoints: r.value_points,
      naturalTension: r.natural_tension,
      status: r.status,
    }
    await db.profilePair.upsert({ where: { pairId: r.pair_id }, create: data, update: data })
  }
  total += pares.length

  // O par de cada combinação vem da tabela, nunca é remontado (§3.4).
  const parDe = (a, b) =>
    pares.find(
      (p) => (p.profile_a === a && p.profile_b === b) || (p.profile_a === b && p.profile_b === a),
    )?.pair_id

  const interpretacoes = seedFile('directional_interpretations.json')
  for (const i of interpretacoes) {
    const pairId = parDe(i.dominant_profile, i.secondary_profile)
    if (!pairId) throw new Error(`sem par cadastrado para ${i.combination_id}`)
    const data = {
      combinationId: i.combination_id,
      pairId,
      dominantProfile: i.dominant_profile,
      secondaryProfile: i.secondary_profile,
      title: i.title,
      directionalSummary: i.directional_summary,
      secondaryModifier: i.secondary_modifier,
      characteristics: i.characteristics,
      directionalTension: i.directional_tension,
      status: i.status,
    }
    await db.directionalInterpretation.upsert({
      where: { combinationId: i.combination_id },
      create: data,
      update: data,
    })
  }
  total += interpretacoes.length

  const habilidades = seedFile('profile_skills.json')
  for (const s of habilidades) {
    const data = {
      skillId: s.skill_id,
      name: s.name,
      description: s.description,
      primaryProfile: s.primary_profile,
      evidenceTags: s.evidence_tags,
      status: s.status,
    }
    await db.profileSkill.upsert({ where: { skillId: s.skill_id }, create: data, update: data })
  }
  total += habilidades.length

  const combinadas = seedFile('combined_skills.json')
  for (const s of combinadas) {
    const data = {
      combinedSkillId: s.combined_skill_id,
      name: s.name,
      description: s.description,
      pairId: s.pair_id,
      profiles: s.profiles,
      evidenceTags: s.evidence_tags,
      displayOrder: s.display_order,
      status: s.status,
    }
    await db.combinedSkill.upsert({
      where: { combinedSkillId: s.combined_skill_id },
      create: data,
      update: data,
    })
  }
  total += combinadas.length

  const fortes = seedFile('directional_strengths.json')
  for (const s of fortes) {
    const data = {
      strengthId: s.strength_id,
      combinationId: s.combination_id,
      title: s.title,
      description: s.description,
      blocker: s.blocker,
      displayOrder: s.display_order,
      status: s.status,
    }
    await db.directionalStrength.upsert({
      where: { strengthId: s.strength_id },
      create: data,
      update: data,
    })
  }
  total += fortes.length

  const aplicacoes = seedFile('applications.json')
  for (const a of aplicacoes) {
    const data = {
      applicationId: a.application_id,
      title: a.title,
      description: a.description,
      type: a.type,
      context: a.context,
      primaryProfiles: a.primary_profiles,
      compatiblePairs: a.compatible_pairs,
      evidenceTags: a.evidence_tags,
      entryLevel: a.entry_level,
      formalizationLevel: a.formalization_level,
      requiresSpecificTraining: a.requires_specific_training,
      regulatedActivity: a.regulated_activity,
      basePriority: a.base_priority,
      status: a.status,
    }
    await db.application.upsert({
      where: { applicationId: a.application_id },
      create: data,
      update: data,
    })
  }
  total += aplicacoes.length

  log(`conteúdo carregado: ${total} registros.`)
  return total
}

/** Confere se as contagens batem com o esperado. */
async function conteudoCompleto(db) {
  const [p, q, o, pa, i, ps, cs, st, ap] = await Promise.all([
    db.profile.count(),
    // Só a versão dos documentos oficiais: o quiz de escala (V3) é carregado à parte.
    db.quizQuestion.count({ where: { quizVersion: QUIZ_OFICIAL } }),
    db.quizOption.count({ where: { quizVersion: QUIZ_OFICIAL } }),
    db.profilePair.count(),
    db.directionalInterpretation.count(),
    db.profileSkill.count(),
    db.combinedSkill.count(),
    db.directionalStrength.count(),
    db.application.count(),
  ])
  const atual = [p, q, o, pa, i, ps, cs, st, ap]
  const esperado = Object.values(ESPERADO)
  return atual.every((n, idx) => n === esperado[idx])
}

/**
 * Garante a tabela que guarda a impressão digital.
 *
 * Vai por SQL direto, e não pelo Prisma, porque bancos criados antes desta
 * tabela existir precisam ganhá-la sem ninguém rodar migração à mão.
 */
export async function garantirTabelaDeEstado(db) {
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS content_state (
      id VARCHAR(191) NOT NULL,
      fingerprint VARCHAR(64) NOT NULL,
      records INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL,
      PRIMARY KEY (id)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `)
}

/** Qual conteúdo está carregado hoje, segundo o próprio banco. */
async function impressaoGravada(db) {
  const linhas = await db.$queryRawUnsafe(
    'SELECT fingerprint FROM content_state ORDER BY updated_at DESC LIMIT 1',
  )
  return linhas[0]?.fingerprint ?? null
}

export async function gravarImpressao(db, fingerprint, registros) {
  await db.$executeRawUnsafe('DELETE FROM content_state')
  await db.$executeRawUnsafe(
    'INSERT INTO content_state (id, fingerprint, records, updated_at) VALUES (?, ?, ?, NOW(3))',
    `cs_${Date.now()}`,
    fingerprint,
    registros,
  )
}

/**
 * Prepara o banco se precisar. Chamada quando o servidor sobe.
 *
 * Três situações: banco vazio (cria tudo), conteúdo faltando (recarrega) e
 * conteúdo desatualizado em relação aos documentos (recarrega). O terceiro
 * caso é o que faz uma revisão dos documentos chegar ao ar sozinha, bastando
 * publicar a versão nova.
 *
 * @param {import('@prisma/client').PrismaClient} db
 * @param {(msg: string) => void} log
 */
export async function prepararBanco(db, log = console.log) {
  const estado = await prepararConteudo(db, log)
  // Depois do conteúdo, sempre: acrescenta o que o resultado E1 precisa.
  await garantirEstruturaE1(db, log)
  // E as tabelas do produto pago (também só acréscimos).
  await garantirEstruturaPago(db, log)
  // E o quiz de escala (Lote 1): só acrescenta a versão nova, a atual fica como está.
  await garantirQuizEscala(db, log)
  return estado
}

async function prepararConteudo(db, log) {
  const existem = await tabelasExistem(db)
  const atual = impressaoDigital()

  if (!existem) {
    log('primeira execução: banco vazio detectado.')
    await criarTabelas(db, log)
    const total = await carregarConteudo(db, log)
    await gravarImpressao(db, atual, total)
    return { criou: true, carregou: true }
  }

  await garantirTabelaDeEstado(db)

  const gravada = await impressaoGravada(db)

  if (!(await conteudoCompleto(db))) {
    log('conteúdo incompleto: recarregando…')
    const total = await carregarConteudo(db, log)
    await gravarImpressao(db, atual, total)
    return { criou: false, carregou: true }
  }

  if (gravada !== atual) {
    log(
      gravada
        ? 'os documentos oficiais mudaram: atualizando o conteúdo…'
        : 'conteúdo sem versão registrada: conferindo…',
    )
    const total = await carregarConteudo(db, log)
    await gravarImpressao(db, atual, total)
    return { criou: false, carregou: true }
  }

  return { criou: false, carregou: false }
}
