/**
 * Carrega os arquivos de src/data/seed/ no banco.
 *
 * Usa upsert por identificador estável (§36): rodar duas vezes não duplica
 * nada, apenas atualiza o que mudou.
 *
 * Uso: npm run seed
 */

import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PrismaClient } from '@prisma/client'
import { impressaoDigital, garantirTabelaDeEstado, gravarImpressao } from '../src/setup.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SEED = join(ROOT, 'src', 'data', 'seed')
const load = (f) => JSON.parse(readFileSync(join(SEED, f), 'utf8'))

const db = new PrismaClient()

/** Sobe uma coleção inteira por chave única, em blocos. */
async function upsertAll(label, rows, model, keyField, map) {
  let n = 0
  for (const row of rows) {
    const data = map(row)
    await model.upsert({
      where: { [keyField]: row[keyField] },
      create: data,
      update: data,
    })
    n++
  }
  console.log(String(n).padStart(5), label)
  return n
}

async function main() {
  let total = 0

  total += await upsertAll('profiles', load('profiles.json'), db.profile, 'code', (r) => ({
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
  }))

  // Perguntas primeiro: as alternativas dependem delas.
  const questions = load('quiz_questions.json')
  for (const q of questions) {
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
  console.log(String(questions.length).padStart(5), 'quiz_questions')
  total += questions.length

  const qIndex = Object.fromEntries(
    (await db.quizQuestion.findMany()).map((q) => [`${q.questionId}|${q.quizVersion}`, q.id]),
  )

  const options = load('quiz_options.json')
  for (const o of options) {
    const data = {
      optionId: o.option_id,
      quizVersion: o.quiz_version,
      questionRefId: qIndex[`${o.question_id}|${o.quiz_version}`],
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
  console.log(String(options.length).padStart(5), 'quiz_options')
  total += options.length

  const pairs = load('profile_pairs.json')
  for (const r of pairs) {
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
  console.log(String(pairs.length).padStart(5), 'profile_pairs')
  total += pairs.length

  // O par de cada combinação é resolvido pelos dois perfis, nunca remontado
  // alfabeticamente (§3.4).
  const pairOf = (a, b) =>
    pairs.find(
      (p) =>
        (p.profile_a === a && p.profile_b === b) || (p.profile_a === b && p.profile_b === a),
    )?.pair_id

  const interps = load('directional_interpretations.json')
  for (const i of interps) {
    const pairId = pairOf(i.dominant_profile, i.secondary_profile)
    if (!pairId) throw new Error(`sem par para ${i.combination_id}`)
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
  console.log(String(interps.length).padStart(5), 'directional_interpretations')
  total += interps.length

  const pSkills = load('profile_skills.json')
  for (const s of pSkills) {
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
  console.log(String(pSkills.length).padStart(5), 'profile_skills')
  total += pSkills.length

  const cSkills = load('combined_skills.json')
  for (const s of cSkills) {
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
  console.log(String(cSkills.length).padStart(5), 'combined_skills')
  total += cSkills.length

  const strengths = load('directional_strengths.json')
  for (const s of strengths) {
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
  console.log(String(strengths.length).padStart(5), 'directional_strengths')
  total += strengths.length

  const apps = load('applications.json')
  for (const a of apps) {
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
  console.log(String(apps.length).padStart(5), 'applications')
  total += apps.length

  // Registra qual conteúdo ficou carregado, para o servidor não achar que
  // precisa recarregar tudo de novo no próximo arranque.
  await garantirTabelaDeEstado(db)
  await gravarImpressao(db, impressaoDigital(), total)

  console.log(`\n${total} registros no banco.`)
}

main()
  .catch((e) => {
    console.error('\n✖ Falha no seed:', e.message)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
