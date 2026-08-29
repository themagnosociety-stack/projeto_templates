/**
 * Validações obrigatórias da especificação (§37 contagens, §38 relações).
 * Sai com erro se qualquer uma falhar.
 *
 * Uso: npm run seed:validate
 */

import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SEED = join(ROOT, 'src', 'data', 'seed')
const load = (f) => JSON.parse(readFileSync(join(SEED, f), 'utf8'))

const CODES = ['EST', 'CRI', 'REA', 'COM', 'CMD', 'PIO', 'SOL']
const TAGS = CODES.flatMap((c) =>
  ({
    EST: ['CAUSALITY', 'PRIORITY', 'DIRECTION', 'ANTICIPATION'],
    CRI: ['FORM', 'RECOMBINATION', 'IDENTITY', 'REFINEMENT'],
    REA: ['INITIATION', 'SEQUENCE', 'PROGRESS', 'CLOSURE'],
    COM: ['RECEPTOR', 'TRANSLATION', 'CONNECTION', 'ALIGNMENT'],
    CMD: ['RESPONSIBILITY', 'DISTRIBUTION', 'DECISION', 'MOBILIZATION'],
    PIO: ['EXPLORATION', 'EXPERIMENTATION', 'UNCERTAINTY', 'ALTERNATIVES'],
    SOL: ['BOTTLENECK', 'DIAGNOSIS', 'TESTING', 'RESTORATION'],
  })[c].map((s) => `${c}_${s}`),
)

const fails = []
const warns = []
const check = (ok, msg) => { if (!ok) fails.push(msg) }

const profiles = load('profiles.json')
const questions = load('quiz_questions.json')
const options = load('quiz_options.json')
const pairs = load('profile_pairs.json')
const interps = load('directional_interpretations.json')
const pSkills = load('profile_skills.json')
const cSkills = load('combined_skills.json')
const strengths = load('directional_strengths.json')
const apps = load('applications.json')

// --- §37 contagens ---------------------------------------------------------
check(profiles.length === 7, `perfis: ${profiles.length}, esperado 7`)
check(questions.length === 21, `perguntas: ${questions.length}, esperado 21`)
check(options.length === 84, `alternativas: ${options.length}, esperado 84`)
check(pairs.length === 21, `pares: ${pairs.length}, esperado 21`)
check(interps.length === 42, `combinações: ${interps.length}, esperado 42`)
check(pSkills.length === 140, `habilidades por perfil: ${pSkills.length}, esperado 140`)
check(cSkills.length === 105, `habilidades combinadas: ${cSkills.length}, esperado 105`)
check(strengths.length === 126, `pontos fortes: ${strengths.length}, esperado 126`)
check(apps.length === 96, `aplicações: ${apps.length}, esperado 96`)

// --- nenhum campo obrigatório vazio ----------------------------------------
const nonEmpty = (rows, label, skip = []) => {
  rows.forEach((r, i) => {
    for (const [k, v] of Object.entries(r)) {
      if (skip.includes(k) || typeof v === 'boolean' || typeof v === 'number') continue
      const empty = v === null || v === undefined || (typeof v === 'string' && !v.trim()) ||
                    (Array.isArray(v) && v.length === 0)
      if (empty) fails.push(`${label}[${i}] campo vazio: ${k}`)
    }
  })
}
nonEmpty(profiles, 'profiles')
nonEmpty(questions, 'quiz_questions')
nonEmpty(options, 'quiz_options')
nonEmpty(pairs, 'profile_pairs')
nonEmpty(interps, 'directional_interpretations', ['pair_id'])
nonEmpty(pSkills, 'profile_skills')
nonEmpty(cSkills, 'combined_skills')
nonEmpty(strengths, 'directional_strengths')
nonEmpty(apps, 'applications')

// --- §37 balanceamento do quiz ---------------------------------------------
const byQ = {}
options.forEach((o) => (byQ[o.question_id] ??= []).push(o))
Object.entries(byQ).forEach(([q, os]) => {
  check(os.length === 4, `${q}: ${os.length} alternativas, esperado 4`)
  check(
    ['A', 'B', 'C', 'D'].every((k) => os.filter((o) => o.option_key === k).length === 1),
    `${q}: deve ter exatamente uma alternativa A, B, C e D`,
  )
  check(new Set(os.map((o) => o.profile_code)).size === 4, `${q}: perfis repetidos entre alternativas`)
})
CODES.forEach((c) => {
  const all = options.filter((o) => o.profile_code === c)
  check(all.length === 12, `perfil ${c} aparece ${all.length}x nas alternativas, esperado 12`)
  'ABCD'.split('').forEach((k) => {
    const n = all.filter((o) => o.option_key === k).length
    check(n === 3, `perfil ${c} na posição ${k}: ${n}x, esperado 3`)
  })
})

// §37 — as 28 evidências oficiais aparecem, e cada uma exatamente 3 vezes.
// Sem isso, uma evidência nunca pontuaria e a personalização ficaria torta.
const tagCount = {}
options.forEach((o) => (tagCount[o.evidence_tag] = (tagCount[o.evidence_tag] || 0) + 1))
check(
  Object.keys(tagCount).length === 28,
  `evidências distintas nas alternativas: ${Object.keys(tagCount).length}, esperado 28`,
)
TAGS.forEach((t) =>
  check(tagCount[t] === 3, `evidência ${t} aparece ${tagCount[t] || 0}x nas alternativas, esperado 3`),
)

// --- cada par se confronta 6 vezes (base da regra de desempate) ------------
const confronto = {}
Object.values(byQ).forEach((os) => {
  const cs = os.map((o) => o.profile_code).sort()
  for (let i = 0; i < cs.length; i++)
    for (let j = i + 1; j < cs.length; j++) {
      const k = `${cs[i]}|${cs[j]}`
      confronto[k] = (confronto[k] || 0) + 1
    }
})
check(Object.keys(confronto).length === 21, `pares em confronto: ${Object.keys(confronto).length}, esperado 21`)
Object.entries(confronto).forEach(([k, n]) =>
  check(n === 6, `par ${k} se confronta ${n}x, esperado 6`),
)

// --- §38 integridade das relações ------------------------------------------
const codeSet = new Set(profiles.map((p) => p.code))
const pairSet = new Set(pairs.map((p) => p.pair_id))
const combSet = new Set(interps.map((i) => i.combination_id))

check(CODES.every((c) => codeSet.has(c)), 'faltam códigos de perfil oficiais')
options.forEach((o) => {
  check(codeSet.has(o.profile_code), `${o.option_id}: perfil inválido ${o.profile_code}`)
  check(TAGS.includes(o.evidence_tag), `${o.option_id}: evidência inválida ${o.evidence_tag}`)
})
interps.forEach((i) => {
  check(codeSet.has(i.dominant_profile) && codeSet.has(i.secondary_profile), `${i.combination_id}: perfil inválido`)
  check(i.characteristics.length === 3, `${i.combination_id}: ${i.characteristics.length} características, esperado 3`)
})
check(combSet.size === 42, `combinações únicas: ${combSet.size}, esperado 42`)

pSkills.forEach((s) => {
  check(codeSet.has(s.primary_profile), `${s.skill_id}: perfil inválido`)
  s.evidence_tags.forEach((t) => check(TAGS.includes(t), `${s.skill_id}: evidência inválida ${t}`))
})
cSkills.forEach((s) => {
  check(pairSet.has(s.pair_id), `${s.combined_skill_id}: par inválido ${s.pair_id}`)
  s.evidence_tags.forEach((t) => check(TAGS.includes(t), `${s.combined_skill_id}: evidência inválida ${t}`))
})
pairs.forEach((p) => {
  const n = cSkills.filter((s) => s.pair_id === p.pair_id).length
  check(n === 5, `${p.pair_id}: ${n} habilidades combinadas, esperado 5`)
  const ords = cSkills.filter((s) => s.pair_id === p.pair_id).map((s) => s.display_order).sort()
  check(ords.join() === '1,2,3,4,5', `${p.pair_id}: ordem das habilidades ${ords.join()}`)
})
interps.forEach((i) => {
  const n = strengths.filter((s) => s.combination_id === i.combination_id).length
  check(n === 3, `${i.combination_id}: ${n} pontos fortes, esperado 3`)
})
strengths.forEach((s) => check(combSet.has(s.combination_id), `${s.strength_id}: combinação inválida`))

const TYPES = ['renda_extra', 'servico', 'oficio', 'emprego', 'profissao', 'produto', 'negocio']
apps.forEach((a) => {
  check(TYPES.includes(a.type), `${a.application_id}: tipo inválido ${a.type}`)
  check(['baixo', 'medio', 'alto'].includes(a.entry_level), `${a.application_id}: entry_level inválido`)
  check(['informal', 'formal', 'ambos'].includes(a.formalization_level), `${a.application_id}: formalization inválido`)
  a.primary_profiles.forEach((p) => check(codeSet.has(p), `${a.application_id}: perfil inválido ${p}`))
  a.compatible_pairs.forEach((p) => check(pairSet.has(p), `${a.application_id}: par inválido ${p}`))
  a.evidence_tags.forEach((t) => check(TAGS.includes(t), `${a.application_id}: evidência inválida ${t}`))

  // §37 — de 2 a 4 perfis primários. Menos de 2 não forma par; mais de 4
  // significa que a associação virou genérica.
  check(
    a.primary_profiles.length >= 2 && a.primary_profiles.length <= 4,
    `${a.application_id}: ${a.primary_profiles.length} primary_profiles, esperado entre 2 e 4`,
  )

  // §38 — todo par declarado é formado por dois perfis primários do próprio
  // registro. É isto que torna os antigos bônus redundantes (§29.4).
  a.compatible_pairs.forEach((p) => {
    const [, x, y] = p.split('_')
    check(
      a.primary_profiles.includes(x) && a.primary_profiles.includes(y),
      `${a.application_id}: ${p} usa perfil que não está em primary_profiles`,
    )
  })

  // §38 — todo perfil primário tem pelo menos uma evidência sua no registro,
  // senão ele nunca pontuaria para quem tem esse perfil.
  a.primary_profiles.forEach((p) =>
    check(
      a.evidence_tags.some((t) => t.startsWith(`${p}_`)),
      `${a.application_id}: perfil ${p} sem nenhuma evidence_tag correspondente`,
    ),
  )
})

// §37 e Teste 13 — cobertura da biblioteca por dupla. Como a seleção não tem
// mais critério de emergência (§29.1), estas duas contas deixaram de ser
// aviso e viraram condição para publicar.
pairs.forEach((p) => {
  const compat = apps.filter((a) => a.status === 'active' && a.compatible_pairs.includes(p.pair_id))
  check(
    compat.length >= 6,
    `${p.pair_id}: ${compat.length} aplicações compatíveis, mínimo 6 (§29.1)`,
  )
  const ctx = new Set(compat.map((a) => a.context))
  check(ctx.size >= 3, `${p.pair_id}: aplicações em ${ctx.size} contexto(s), mínimo 3 (§29.6)`)
})

// --- unicidade dos identificadores -----------------------------------------
const uniq = (rows, key, label) => {
  const seen = new Set()
  rows.forEach((r) => {
    if (seen.has(r[key])) fails.push(`${label}: ${key} duplicado ${r[key]}`)
    seen.add(r[key])
  })
}
uniq(profiles, 'code', 'profiles')
uniq(options, 'option_id', 'quiz_options')
uniq(pairs, 'pair_id', 'profile_pairs')
uniq(interps, 'combination_id', 'directional_interpretations')
uniq(pSkills, 'skill_id', 'profile_skills')
uniq(cSkills, 'combined_skill_id', 'combined_skills')
uniq(strengths, 'strength_id', 'directional_strengths')
uniq(apps, 'application_id', 'applications')

// --- §37 e Teste 14: cobertura de evidências na biblioteca -----------------
// Uma evidência ausente daqui é acionada pelo quiz mas nunca muda quais 3
// profissões aparecem — parte do instrumento ficaria inerte nesse bloco.
const appTagCount = {}
const appTagCtx = {}
apps
  .filter((a) => a.status === 'active')
  .forEach((a) =>
    a.evidence_tags.forEach((t) => {
      appTagCount[t] = (appTagCount[t] || 0) + 1
      ;(appTagCtx[t] ??= new Set()).add(a.context)
    }),
  )
TAGS.forEach((t) => {
  const n = appTagCount[t] || 0
  const c = appTagCtx[t]?.size || 0
  check(n >= 3, `evidência ${t}: ${n} aplicação(ões), mínimo 3 (§37)`)
  check(c >= 2, `evidência ${t}: ${c} contexto(s), mínimo 2 (§37)`)
})

// A comparabilidade do ranking depende de toda aplicação somar sobre a mesma
// base: uma evidência por perfil primário, nem a mais nem a menos. Uma tag
// extra faria a aplicação pontuar mais sem ser mais aderente.
apps.forEach((a) =>
  check(
    a.evidence_tags.length === a.primary_profiles.length,
    `${a.application_id}: ${a.evidence_tags.length} evidências para ` +
      `${a.primary_profiles.length} perfis primários — esperado uma por perfil`,
  ),
)

// ---------------------------------------------------------------------------
const total = [profiles, questions, options, pairs, interps, pSkills, cSkills, strengths, apps]
  .reduce((n, a) => n + a.length, 0)

if (warns.length) {
  console.log(`\n⚠  ${warns.length} aviso(s) — não bloqueiam, mas precisam de decisão editorial:\n`)
  warns.forEach((w) => console.log('   •', w))
}

if (fails.length) {
  console.error(`\n✖  ${fails.length} erro(s):\n`)
  fails.slice(0, 40).forEach((f) => console.error('   •', f))
  if (fails.length > 40) console.error(`   ... e mais ${fails.length - 40}`)
  process.exit(1)
}

console.log(`\n✓  Todas as validações passaram — ${total} registros íntegros.\n`)
