/**
 * Resultado gratuito E1: conferências do doc 10 §9 sobre o conteúdo e a
 * montagem, sem banco.
 *
 * Uso: node --test tests/e1.test.mjs
 */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, cpSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

import { carregarConteudoE1, versaoDoResultado, RESULTADO_LEGADO } from '../src/e1/conteudo.mjs'
import { selecionarE1, montarSnapshotE1 } from '../src/e1/montagem.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const C = carregarConteudoE1('HM_CONTENT_E1_V3')
const PERFIS = ['EST', 'CRI', 'REA', 'COM', 'CMD', 'PIO', 'SOL']
const PARES = JSON.parse(readFileSync(join(ROOT, 'src/data/seed/profile_pairs.json'), 'utf8'))
const parDe = (a, b) =>
  PARES.find((p) => (p.profile_a === a && p.profile_b === b) || (p.profile_a === b && p.profile_b === a)).pair_id

/** As 42 direções, cada uma com seleção e snapshot montados. */
const DIRECOES = []
for (const d of PERFIS) {
  for (const s of PERFIS) {
    if (d === s) continue
    const alvo = { dominant: d, secondary: s, pairId: parDe(d, s), combinationId: `${d}_${s}` }
    const ids = selecionarE1(C, alvo)
    DIRECOES.push({ alvo, ids, snap: montarSnapshotE1(C, 'HM_FREE_E1_V3', alvo, ids) })
  }
}

test('conteúdo: contagens da versão aprovada', () => {
  assert.equal(C.perfis.size, 7)
  assert.equal(C.direcoes.size, 42)
  assert.equal(C.habilidades.filter((s) => s.status === 'active').length, 97)
  assert.equal(C.habilidades.filter((s) => s.status === 'legacy').length, 44)
  assert.equal(C.combinadas.filter((s) => s.status === 'active').length, 105)
  assert.equal(C.combinadas.filter((s) => s.status === 'legacy').length, 1)
  assert.equal(C.habilidades.filter((s) => s.free_display).length, 21)
  assert.equal(C.combinadas.filter((s) => s.free_display).length, 63)
  assert.equal(C.rendas.size, 48)
  assert.equal(C.curadorias.size, 21)
  assert.equal(C.habilidades.find((s) => s.skill_id === 'EST_DIAGNOSTICO_PROBLEMAS').status, 'active')
  assert.equal(C.combinadas.find((s) => s.combined_skill_id === 'CS_COM_SOL_03').status, 'legacy')
})

test('conteúdo: as 21 curadorias estão aprovadas, com a exceção registrada', () => {
  for (const c of C.curadorias.values()) {
    assert.equal(c.approval_status, 'aprovada', c.pair_id)
    assert.equal(c.selection_version, 'HM_SELECTION_E1_V3')
  }
  const excecoes = [...C.curadorias.values()].filter((c) => c.coverage_exception)
  assert.deepEqual(excecoes.map((c) => c.pair_id), ['PAIR_CMD_PIO'])
  assert.equal(excecoes[0].coverage_exception.total_aprovado, 10)
})

test('as 42 direções devolvem 3+3+3 habilidades e 4 destaques', () => {
  assert.equal(DIRECOES.length, 42)
  for (const { alvo, ids, snap } of DIRECOES) {
    assert.equal(ids.primary_skill_ids.length, 3, alvo.combinationId)
    assert.equal(ids.secondary_skill_ids.length, 3, alvo.combinationId)
    assert.equal(ids.combined_skill_ids.length, 3, alvo.combinationId)
    assert.equal(ids.highlighted_opportunity_ids.length, 4, alvo.combinationId)
    const esperado = alvo.pairId === 'PAIR_CMD_PIO' ? 10 : 12
    assert.equal(ids.opportunity_ids.length, esperado, alvo.combinationId)
    assert.equal(new Set(ids.opportunity_ids).size, esperado, `${alvo.combinationId}: sem repetição`)
    assert.equal(snap.public.income.title, `${esperado} formas de começar uma renda extra`)
    assert.equal(snap.public.income.highlights.length, 4)
    assert.equal(snap.public.income.additional.length, esperado - 4)
  }
})

test('as duas ordens de um par: mesmas combinadas e rendas, textos e blocos diferentes', () => {
  const porCombinacao = new Map(DIRECOES.map((x) => [x.alvo.combinationId, x]))
  for (const { alvo, ids, snap } of DIRECOES) {
    const outra = porCombinacao.get(`${alvo.secondary}_${alvo.dominant}`)
    assert.deepEqual(ids.combined_skill_ids, outra.ids.combined_skill_ids, alvo.combinationId)
    assert.deepEqual(ids.opportunity_ids, outra.ids.opportunity_ids, alvo.combinationId)
    assert.deepEqual(ids.primary_skill_ids, outra.ids.secondary_skill_ids, 'blocos de perfil invertidos')
    assert.notDeepEqual(snap.public.combination.summary, outra.snap.public.combination.summary, 'texto direcional distinto')
    assert.notEqual(snap.public.primary.name, outra.snap.public.primary.name)
  }
})

test('os 4 destaques têm âncora entre as 9 habilidades exibidas', () => {
  for (const { alvo, ids } of DIRECOES) {
    const exibidas = new Set([...ids.primary_skill_ids, ...ids.secondary_skill_ids, ...ids.combined_skill_ids])
    for (const id of ids.highlighted_opportunity_ids) {
      const ancoras = C.rendas.get(id).anchor_skill_ids
      assert.ok(ancoras.some((s) => exibidas.has(s)), `${alvo.combinationId} ${id} sem âncora exibida`)
    }
  }
})

test('diversidade: no máximo 3 por família e pelo menos 5 famílias', () => {
  for (const { alvo, ids } of DIRECOES) {
    const familias = {}
    for (const id of ids.opportunity_ids) {
      const f = C.rendas.get(id).opportunity_family
      familias[f] = (familias[f] || 0) + 1
    }
    assert.ok(Math.max(...Object.values(familias)) <= 3, `${alvo.combinationId}: ${JSON.stringify(familias)}`)
    assert.ok(Object.keys(familias).length >= 5, `${alvo.combinationId}: ${Object.keys(familias).length} famílias`)
  }
})

test('todo card traz texto e condição de acesso; destaques trazem habilidades e pedido típico', () => {
  for (const { alvo, snap } of DIRECOES) {
    const { income } = snap.public
    for (const h of income.highlights) {
      assert.ok(h.title && h.delivery && h.typicalRequest, alvo.combinationId)
      assert.match(h.condition, /^Essa possibilidade faz mais sentido se você/, `${alvo.combinationId} ${h.title}`)
      assert.ok(h.skillNames.length >= 1, `${alvo.combinationId} ${h.title} sem habilidade exibida`)
    }
    for (const a of income.additional) {
      assert.ok(a.title && a.delivery, alvo.combinationId)
      assert.match(a.condition, /^Essa possibilidade faz mais sentido se você/, `${alvo.combinationId} ${a.title}`)
    }
    for (const s of [...snap.public.primarySkills, ...snap.public.secondarySkills]) assert.ok(s.name && s.phrase)
    for (const s of snap.public.combinedSkills) assert.ok(s.name && s.phrase && s.example)
  }
})

test('nomes nos destaques são nomes oficiais das habilidades exibidas', () => {
  const nomes = new Map([...C.habilidades, ...C.combinadas].map((s) => [s.skill_id || s.combined_skill_id, s.name]))
  for (const { alvo, ids, snap } of DIRECOES) {
    const exibidas = new Set(
      [...ids.primary_skill_ids, ...ids.secondary_skill_ids, ...ids.combined_skill_ids].map((id) => nomes.get(id)),
    )
    for (const h of snap.public.income.highlights) {
      for (const n of h.skillNames) assert.ok(exibidas.has(n), `${alvo.combinationId}: "${n}" não está na tela`)
    }
  }
})

test('o que vai para a tela não tem pontuação, evidência nem identificador interno', () => {
  for (const { snap } of DIRECOES) {
    const out = JSON.stringify(snap.public)
    for (const proibido of ['PAIR_', 'CS_', 'RE0', 'RE1', 'EST_', 'SOL_', 'score', 'evidence', 'anchor']) {
      assert.ok(!out.includes(proibido), `não pode aparecer na tela: ${proibido}`)
    }
  }
})

test('comparação com a matriz aprovada: EST_CRI, CRI_EST e CMD_PIO', () => {
  const matriz = JSON.parse(readFileSync(join(ROOT, 'revisao/e1v3/dados_v3/curadoria_por_par_v3.json'), 'utf8'))
  const daMatriz = (pair) => {
    const m = matriz.find((x) => x.pair_id === pair)
    return [...m.highlight_ids, ...m.additional_ids]
  }
  const por = (cid) => DIRECOES.find((x) => x.alvo.combinationId === cid).ids.opportunity_ids
  assert.deepEqual(por('EST_CRI'), daMatriz('PAIR_EST_CRI'))
  assert.deepEqual(por('CRI_EST'), daMatriz('PAIR_EST_CRI'))
  assert.deepEqual(por('CMD_PIO'), daMatriz('PAIR_CMD_PIO'))
  assert.deepEqual(por('PIO_CMD'), daMatriz('PAIR_CMD_PIO'))
})

test('mesma direção, mesmo resultado (sem aleatoriedade)', () => {
  const alvo = { dominant: 'SOL', secondary: 'COM', pairId: parDe('SOL', 'COM'), combinationId: 'SOL_COM' }
  const a = montarSnapshotE1(C, 'HM_FREE_E1_V3', alvo, selecionarE1(C, alvo))
  const b = montarSnapshotE1(C, 'HM_FREE_E1_V3', alvo, selecionarE1(C, alvo))
  assert.deepEqual(a, b)
})

test('uma versão publicada não pode ser editada sem ser recusada', () => {
  const copia = mkdtempSync(join(tmpdir(), 'hm-e1-'))
  cpSync(join(ROOT, 'src/data/e1/HM_CONTENT_E1_V3'), join(copia, 'HM_CONTENT_E1_V3'), { recursive: true })
  // Sem edição, a cópia é aceita.
  assert.equal(carregarConteudoE1('HM_CONTENT_E1_V3', copia).rendas.size, 48)

  const editada = mkdtempSync(join(tmpdir(), 'hm-e1-'))
  cpSync(join(ROOT, 'src/data/e1/HM_CONTENT_E1_V3'), join(editada, 'HM_CONTENT_E1_V3'), { recursive: true })
  const arq = join(editada, 'HM_CONTENT_E1_V3', 'opportunities.json')
  writeFileSync(arq, readFileSync(arq, 'utf8').replace('"title": "', '"title": "X'))
  assert.throws(() => carregarConteudoE1('HM_CONTENT_E1_V3', editada), /alterado depois de publicado/)
})

test('RESULT_VERSION: padrão é o E1, legado é aceito, valor desconhecido é recusado', () => {
  const antes = process.env.RESULT_VERSION
  try {
    delete process.env.RESULT_VERSION
    assert.equal(versaoDoResultado(), 'HM_FREE_E1_V8')
    process.env.RESULT_VERSION = 'HM_FREE_E1_V7'
    assert.equal(versaoDoResultado(), 'HM_FREE_E1_V7')
    process.env.RESULT_VERSION = 'HM_FREE_E1_V6'
    assert.equal(versaoDoResultado(), 'HM_FREE_E1_V6')
    process.env.RESULT_VERSION = 'HM_FREE_E1_V5'
    assert.equal(versaoDoResultado(), 'HM_FREE_E1_V5')
    process.env.RESULT_VERSION = 'HM_FREE_E1_V4'
    assert.equal(versaoDoResultado(), 'HM_FREE_E1_V4')
    process.env.RESULT_VERSION = 'HM_FREE_E1_V3'
    assert.equal(versaoDoResultado(), 'HM_FREE_E1_V3')
    process.env.RESULT_VERSION = RESULTADO_LEGADO
    assert.equal(versaoDoResultado(), RESULTADO_LEGADO)
    process.env.RESULT_VERSION = 'QUALQUER_COISA'
    assert.throws(() => versaoDoResultado(), /desconhecida/)
  } finally {
    if (antes === undefined) delete process.env.RESULT_VERSION
    else process.env.RESULT_VERSION = antes
  }
})

test('faltando peça na curadoria, recusa em vez de completar', () => {
  const quebrado = { ...C, curadorias: new Map(C.curadorias) }
  const c = { ...quebrado.curadorias.get('PAIR_EST_CRI') }
  c.additional_ids = c.additional_ids.slice(0, 7)
  quebrado.curadorias.set('PAIR_EST_CRI', c)
  assert.throws(
    () => selecionarE1(quebrado, { dominant: 'EST', secondary: 'CRI', pairId: 'PAIR_EST_CRI', combinationId: 'EST_CRI' }),
    /4\+7/,
  )
})
