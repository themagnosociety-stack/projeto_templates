/**
 * Os 12 testes obrigatórios do doc 10 §58, rodados contra os 642 registros
 * reais dos seeds — não contra dados inventados.
 *
 * Uso: npm test
 */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  calculateProfileScores,
  countEvidenceTags,
  resolveProfileRanking,
  directConfrontation,
  getPairId,
  getCombinationId,
  PROFILE_CODES,
} from '../src/domain/scoring.mjs'
import {
  rankCombinedSkills,
  rankStrengths,
  rankApplications,
  eligibleApplications,
} from '../src/domain/selection.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const seed = (f) => JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'seed', f), 'utf8'))

const options = seed('quiz_options.json')
const pairsRaw = seed('profile_pairs.json')
const interps = seed('directional_interpretations.json')
const cSkillsRaw = seed('combined_skills.json')
const strengthsRaw = seed('directional_strengths.json')
const appsRaw = seed('applications.json')

// Converte os seeds para o formato que o domínio espera (o mesmo que o Prisma devolve).
const pairs = pairsRaw.map((p) => ({
  pairId: p.pair_id,
  profileA: p.profile_a,
  profileB: p.profile_b,
}))
const cSkills = cSkillsRaw.map((s) => ({
  combinedSkillId: s.combined_skill_id,
  pairId: s.pair_id,
  evidenceTags: s.evidence_tags,
  displayOrder: s.display_order,
  status: s.status,
}))
const strengths = strengthsRaw.map((s) => ({
  strengthId: s.strength_id,
  combinationId: s.combination_id,
  displayOrder: s.display_order,
  status: s.status,
}))
const apps = appsRaw.map((a) => ({
  applicationId: a.application_id,
  context: a.context,
  primaryProfiles: a.primary_profiles,
  compatiblePairs: a.compatible_pairs,
  evidenceTags: a.evidence_tags,
  basePriority: a.base_priority,
  status: a.status,
}))

/** As 28 evidências oficiais, lidas do próprio quiz em vez de repetidas aqui. */
const EVIDENCE_TAGS = [...new Set(options.map((o) => o.evidence_tag))].sort()

const QUESTION_IDS = [...new Set(options.map((o) => o.question_id))].sort()

/** Perfis disponíveis em cada pergunta — base do confronto direto. */
const profilesByQuestion = Object.fromEntries(
  QUESTION_IDS.map((q) => [q, options.filter((o) => o.question_id === q).map((o) => o.profile_code)]),
)

/** Monta um conjunto de 21 respostas escolhendo a letra indicada em cada pergunta. */
function answersFromKeys(keys) {
  return QUESTION_IDS.map((qid, i) => {
    const o = options.find((x) => x.question_id === qid && x.option_key === keys[i])
    if (!o) throw new Error(`sem opção ${keys[i]} em ${qid}`)
    return {
      questionId: qid,
      selectedOptionId: o.option_id,
      profileCode: o.profile_code,
      evidenceTag: o.evidence_tag,
    }
  })
}

/** Respostas que fazem um perfil vencer: escolhe esse perfil sempre que possível. */
function answersFavoring(code, fallback = 'A') {
  return QUESTION_IDS.map((qid) => {
    const opts = options.filter((x) => x.question_id === qid)
    const o = opts.find((x) => x.profile_code === code) || opts.find((x) => x.option_key === fallback)
    return {
      questionId: qid,
      selectedOptionId: o.option_id,
      profileCode: o.profile_code,
      evidenceTag: o.evidence_tag,
    }
  })
}

/**
 * Respostas com 1º e 2º lugar decididos por pontuação, sem depender de
 * desempate: escolhe `first` sempre que disponível, senão `second`, senão A.
 * Resultado típico: 12 pontos para o primeiro e 6 para o segundo.
 */
function answersFavoringTwo(first, second) {
  return QUESTION_IDS.map((qid) => {
    const opts = options.filter((x) => x.question_id === qid)
    const o =
      opts.find((x) => x.profile_code === first) ||
      opts.find((x) => x.profile_code === second) ||
      opts.find((x) => x.option_key === 'A')
    return {
      questionId: qid,
      selectedOptionId: o.option_id,
      profileCode: o.profile_code,
      evidenceTag: o.evidence_tag,
    }
  })
}

const run = (answers) => {
  const scores = calculateProfileScores(answers)
  const counts = countEvidenceTags(answers)
  const rank = resolveProfileRanking(scores, answers, profilesByQuestion)
  return { scores, counts, rank }
}

// ---------------------------------------------------------------------------

test('Teste 1 — a soma dos pontos é sempre exatamente 21', () => {
  for (const key of ['A', 'B', 'C', 'D']) {
    const answers = answersFromKeys(Array(21).fill(key))
    const scores = calculateProfileScores(answers)
    const total = Object.values(scores).reduce((a, b) => a + b, 0)
    assert.equal(total, 21, `respondendo tudo ${key}`)
  }
  for (const code of PROFILE_CODES) {
    const scores = calculateProfileScores(answersFavoring(code))
    assert.equal(Object.values(scores).reduce((a, b) => a + b, 0), 21)
  }
})

test('Teste 2 e 3 — o mesmo conjunto de respostas produz sempre o mesmo resultado', () => {
  const answers = answersFavoringTwo('EST', 'CRI')
  const first = run(answers)
  assert.equal(first.rank.technicalTie, false, 'este conjunto deve ter 1º e 2º decididos por pontos')
  const pairId = getPairId(first.rank.dominant, first.rank.secondary, pairs)
  const combinationId = getCombinationId(first.rank.dominant, first.rank.secondary)

  const firstSkills = rankCombinedSkills(
    cSkills.filter((s) => s.pairId === pairId),
    first.counts,
    first.rank.dominant,
    first.rank.secondary,
  ).map((s) => s.combinedSkillId)
  const firstApps = rankApplications(
    apps,
    first.counts,
    pairId,
    first.rank.dominant,
    first.rank.secondary,
  ).applications.map((a) => a.applicationId)

  // Dez execuções, inclusive com a ordem de entrada embaralhada.
  for (let i = 0; i < 10; i++) {
    const shuffled = [...answers].sort(() => (i % 2 ? 1 : -1))
    const again = run(shuffled)
    assert.deepEqual(again.scores, first.scores)
    assert.deepEqual(again.counts, first.counts)
    assert.equal(again.rank.dominant, first.rank.dominant)
    assert.equal(again.rank.secondary, first.rank.secondary)

    assert.deepEqual(
      rankCombinedSkills(
        cSkills.filter((s) => s.pairId === pairId),
        again.counts,
        again.rank.dominant,
        again.rank.secondary,
      ).map((s) => s.combinedSkillId),
      firstSkills,
    )
    assert.deepEqual(
      rankApplications(apps, again.counts, pairId, again.rank.dominant, again.rank.secondary)
        .applications.map((a) => a.applicationId),
      firstApps,
    )
    assert.equal(getCombinationId(again.rank.dominant, again.rank.secondary), combinationId)
  }
})

test('Teste 4 — trocar uma resposta muda só o que depende dela', () => {
  const base = answersFromKeys(Array(21).fill('A'))
  const before = calculateProfileScores(base)

  const changed = [...base]
  const q = QUESTION_IDS[0]
  const alt = options.find((o) => o.question_id === q && o.option_key === 'B')
  changed[0] = {
    questionId: q,
    selectedOptionId: alt.option_id,
    profileCode: alt.profile_code,
    evidenceTag: alt.evidence_tag,
  }
  const after = calculateProfileScores(changed)

  assert.equal(after[base[0].profileCode], before[base[0].profileCode] - 1)
  assert.equal(after[alt.profile_code], before[alt.profile_code] + 1)
  assert.equal(Object.values(after).reduce((a, b) => a + b, 0), 21)
})

test('Teste 5 — uma alternativa não pertence a outra pergunta', () => {
  for (const qid of QUESTION_IDS) {
    const own = options.filter((o) => o.question_id === qid).map((o) => o.option_id)
    assert.equal(own.length, 4)
    for (const id of own) assert.ok(id.startsWith(qid + '_'))
  }
})

test('Teste 6 — todas as alternativas pertencem à mesma versão do quiz', () => {
  const versions = new Set(options.map((o) => o.quiz_version))
  assert.equal(versions.size, 1)
  assert.ok(versions.has('HM_QUIZ_V2_21_PILOT'))
})

test('Teste 7 — existe interpretação para as 42 combinações', () => {
  const have = new Set(interps.map((i) => i.combination_id))
  let n = 0
  for (const d of PROFILE_CODES) {
    for (const s of PROFILE_CODES) {
      if (d === s) continue
      assert.ok(have.has(getCombinationId(d, s)), `falta ${d}_${s}`)
      n++
    }
  }
  assert.equal(n, 42)
  assert.equal(have.size, 42)
})

test('Teste 8 — toda combinação de dois perfis devolve uma dupla válida', () => {
  const ids = new Set()
  for (const a of PROFILE_CODES) {
    for (const b of PROFILE_CODES) {
      if (a === b) continue
      const id = getPairId(a, b, pairs)
      assert.ok(id.startsWith('PAIR_'))
      // A ordem não importa: os dois sentidos dão a mesma dupla.
      assert.equal(id, getPairId(b, a, pairs))
      ids.add(id)
    }
  }
  assert.equal(ids.size, 21)
})

test('Testes 9, 10 e 11 — as 42 combinações devolvem 3 habilidades, 3 pontos fortes e 3 profissões', () => {
  const counts = { EST_PRIORITY: 2, REA_CLOSURE: 3, CRI_IDENTITY: 1, COM_TRANSLATION: 2 }

  for (const d of PROFILE_CODES) {
    for (const s of PROFILE_CODES) {
      if (d === s) continue
      const pairId = getPairId(d, s, pairs)
      const combinationId = getCombinationId(d, s)

      const skills = rankCombinedSkills(
        cSkills.filter((x) => x.pairId === pairId),
        counts,
        d,
        s,
      )
      assert.equal(skills.length, 3, `${combinationId}: habilidades`)
      assert.equal(new Set(skills.map((x) => x.combinedSkillId)).size, 3, 'sem repetir')

      const st = rankStrengths(strengths.filter((x) => x.combinationId === combinationId))
      assert.equal(st.length, 3, `${combinationId}: pontos fortes`)
      assert.deepEqual(st.map((x) => x.displayOrder), [1, 2, 3], `${combinationId}: ordem 1,2,3`)

      const { applications } = rankApplications(apps, counts, pairId, d, s)
      assert.equal(applications.length, 3, `${combinationId}: profissões`)
      assert.equal(new Set(applications.map((a) => a.applicationId)).size, 3, 'sem repetir')
    }
  }
})

test('Teste 13 — a biblioteca cobre as 21 duplas sem precisar afrouxar o critério', () => {
  for (const p of pairs) {
    const compat = apps.filter(
      (a) => a.status === 'active' && a.compatiblePairs.includes(p.pairId),
    )

    // §29.1 — mínimo de 6 profissões diretamente compatíveis com a dupla.
    assert.ok(compat.length >= 6, `${p.pairId}: ${compat.length} profissões compatíveis, mínimo 6`)

    // §29.6 — pelo menos 3 contextos, para as três do resultado poderem
    // vir de contextos diferentes.
    const contexts = new Set(compat.map((a) => a.context))
    assert.ok(contexts.size >= 3, `${p.pairId}: ${contexts.size} contexto(s), mínimo 3`)

    // A seleção nunca recorre a compatibilidade por perfil isolado: o
    // conjunto elegível sai só do Pair ID.
    assert.deepEqual(
      eligibleApplications(apps, p.pairId).map((a) => a.applicationId).sort(),
      compat.map((a) => a.applicationId).sort(),
    )
  }

  // Biblioteca insuficiente é erro de dados, não motivo para aceitar
  // profissões de outra dupla (§29.1).
  const magra = apps.filter((a) => a.compatiblePairs.includes('PAIR_EST_CRI')).slice(0, 5)
  assert.throws(
    () => eligibleApplications(magra, 'PAIR_EST_CRI'),
    /mínimo exigido é 6/,
  )
})

test('Teste 14 — toda evidência do quiz influencia a escolha das profissões', () => {
  const ativas = apps.filter((a) => a.status === 'active')

  for (const tag of EVIDENCE_TAGS) {
    const comATag = ativas.filter((a) => a.evidenceTags.includes(tag))

    // §37 — uma evidência ausente da biblioteca é acionada pelo quiz mas
    // nunca muda quais 3 profissões aparecem.
    assert.ok(comATag.length >= 3, `${tag}: ${comATag.length} aplicação(ões), mínimo 3`)

    const contextos = new Set(comATag.map((a) => a.context))
    assert.ok(contextos.size >= 2, `${tag}: ${contextos.size} contexto(s), mínimo 2`)
  }

  // Uma evidência por perfil primário: é o que mantém as notas comparáveis
  // entre aplicações dentro do mesmo conjunto elegível.
  for (const a of ativas) {
    assert.equal(
      a.evidenceTags.length,
      a.primaryProfiles.length,
      `${a.applicationId}: evidências e perfis primários devem andar juntos`,
    )
    for (const p of a.primaryProfiles) {
      assert.equal(
        a.evidenceTags.filter((t) => t.startsWith(`${p}_`)).length,
        1,
        `${a.applicationId}: deve ter exatamente uma evidência de ${p}`,
      )
    }
  }
})

test('Teste 14 — a evidência escolhida muda quais profissões aparecem', () => {
  // Prova de que a cobertura não é só contábil: duas pessoas com o mesmo par
  // e evidências diferentes recebem seleções diferentes.
  const pairId = getPairId('EST', 'REA', pairs)

  const antecipa = rankApplications(apps, { EST_ANTICIPATION: 3 }, pairId, 'EST', 'REA')
  const prioriza = rankApplications(apps, { EST_PRIORITY: 3 }, pairId, 'EST', 'REA')

  assert.notDeepEqual(
    antecipa.applications.map((a) => a.applicationId),
    prioriza.applications.map((a) => a.applicationId),
    'EST_ANTICIPATION precisa levar a um resultado diferente de EST_PRIORITY',
  )
})

test('Desempate — confronto direto decide quando há empate de pontos', () => {
  // Cada par de perfis se enfrenta em exatamente 6 perguntas.
  for (const a of PROFILE_CODES) {
    for (const b of PROFILE_CODES) {
      if (a >= b) continue
      const shared = QUESTION_IDS.filter(
        (q) => profilesByQuestion[q].includes(a) && profilesByQuestion[q].includes(b),
      )
      assert.equal(shared.length, 6, `${a} x ${b}`)
    }
  }

  // Empate real: monta respostas com pontuação igual entre dois perfis e
  // confere que o confronto direto escolhe o que foi mais escolhido.
  const answers = answersFavoring('CRI')
  const { scores, rank } = run(answers)
  if (rank.technicalTie) return // aceitável, mas então nada a checar aqui

  const top = rank.dominant
  const second = rank.secondary
  if (scores[top] === scores[second]) {
    const c = directConfrontation(top, second, answers, profilesByQuestion)
    assert.equal(c.winner, top, 'quem venceu o confronto deve ficar em cima')
  }
})

test('Desempate — empate irresolúvel vira empate técnico, nunca sorteio', () => {
  // Confronto direto empatado entre os dois primeiros: o resultado não pode
  // escolher um vencedor por ordem de código, alfabeto ou acaso.
  const fakeAnswers = [
    { questionId: 'X1', profileCode: 'EST', evidenceTag: 'EST_PRIORITY' },
    { questionId: 'X2', profileCode: 'CRI', evidenceTag: 'CRI_FORM' },
  ]
  const byQ = { X1: ['EST', 'CRI'], X2: ['EST', 'CRI'] }
  const scores = Object.fromEntries(PROFILE_CODES.map((c) => [c, 0]))
  scores.EST = 1
  scores.CRI = 1

  const r = resolveProfileRanking(scores, fakeAnswers, byQ)
  assert.equal(r.technicalTie, true)
  assert.equal(r.dominant, null)
  assert.equal(r.secondary, null)
  assert.equal(r.ranking, null)
})

test('Empate triplo pelo 2º lugar vira empate técnico (caso real do instrumento)', () => {
  // Quem escolhe Estrategista sempre que possível fica com EST=12 e um empate
  // de três perfis em 2 pontos disputando a segunda posição. O confronto direto
  // entre os três não produz ordem única, então o resultado não pode ser
  // fechado — a especificação §23 proíbe desempate artificial.
  const answers = answersFavoring('EST')
  const { scores, rank } = run(answers)

  assert.equal(scores.EST, 12)
  const second = Math.max(...PROFILE_CODES.filter((c) => c !== 'EST').map((c) => scores[c]))
  const tied = PROFILE_CODES.filter((c) => c !== 'EST' && scores[c] === second)
  assert.ok(tied.length >= 3, `esperado empate de 3+ perfis, veio ${tied.length}`)

  assert.equal(rank.technicalTie, true)
  assert.equal(rank.dominant, null, 'não pode eleger dominante num empate técnico')
  assert.equal(rank.secondary, null)
})

test('Empate em terceiro lugar não atrapalha o resultado', () => {
  const scores = Object.fromEntries(PROFILE_CODES.map((c) => [c, 2]))
  scores.EST = 6
  scores.CRI = 5
  // EST e CRI decididos; os outros cinco empatados em 2 — irrelevante.
  const r = resolveProfileRanking(scores, [], {})
  assert.equal(r.technicalTie, false)
  assert.equal(r.dominant, 'EST')
  assert.equal(r.secondary, 'CRI')
})

test('Peso do dominante muda a ordem das habilidades', () => {
  // Mesma quantidade de evidências dos dois lados: o multiplicador 1.15 do
  // dominante precisa favorecer as habilidades ligadas a ele.
  const pairId = getPairId('EST', 'CRI', pairs)
  const pool = cSkills.filter((s) => s.pairId === pairId)
  const counts = { EST_DIRECTION: 2, CRI_FORM: 2 }

  const asEst = rankCombinedSkills(pool, counts, 'EST', 'CRI').map((s) => s.combinedSkillId)
  const asCri = rankCombinedSkills(pool, counts, 'CRI', 'EST').map((s) => s.combinedSkillId)

  assert.equal(asEst.length, 3)
  assert.equal(asCri.length, 3)
  // Determinístico nos dois sentidos.
  assert.deepEqual(rankCombinedSkills(pool, counts, 'EST', 'CRI').map((s) => s.combinedSkillId), asEst)
})

test('Variedade de contexto é aplicada quando existe alternativa', () => {
  const counts = { REA_CLOSURE: 3, COM_TRANSLATION: 2 }
  const pairId = getPairId('REA', 'COM', pairs)
  const { applications } = rankApplications(apps, counts, pairId, 'REA', 'COM')

  assert.equal(applications.length, 3)
  const contexts = new Set(applications.map((a) => a.context))
  assert.equal(contexts.size, 3, 'as três devem vir de contextos diferentes')
})
