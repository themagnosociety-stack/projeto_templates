/**
 * Resultado gratuito V4 (Lotes 2 a 5, aprovados em 09/12/2026):
 * lista única de rendas, 4 escolhidas por regra e habilidades 2+2+2.
 */
import test from 'node:test'
import assert from 'node:assert/strict'

import { carregarConteudoE1 } from '../src/e1/conteudo.mjs'
import { selecionarE1, montarSnapshotE1 } from '../src/e1/montagem.mjs'

const C = carregarConteudoE1('HM_CONTENT_E1_V4')
const PERFIS = ['EST', 'CRI', 'REA', 'COM', 'CMD', 'PIO', 'SOL']
const ALVOS = []
for (const d of PERFIS) {
  for (const s of PERFIS) {
    if (d === s) continue
    const dir = C.direcoes.get(`${d}_${s}`)
    ALVOS.push({ dominant: d, secondary: s, pairId: dir.pair_id, combinationId: dir.combination_id })
  }
}

test('V4: pacote com 101 rendas, 94 no gratuito, todas com frase e até 2 perfis', () => {
  assert.equal(C.rendas.size, 101)
  const gratis = [...C.rendas.values()].filter((r) => r.free_eligible)
  assert.equal(gratis.length, 94)
  for (const r of C.rendas.values()) {
    assert.ok(r.title && r.delivery, r.opportunity_id)
    assert.ok(r.profiles.length >= 1 && r.profiles.length <= 2, r.opportunity_id)
  }
})

test('V4: as 42 direções recebem 2+2+2 habilidades e 4 rendas', () => {
  for (const alvo of ALVOS) {
    const ids = selecionarE1(C, alvo, 'semente-fixa')
    assert.equal(ids.primary_skill_ids.length, 2)
    assert.equal(ids.secondary_skill_ids.length, 2)
    assert.equal(ids.combined_skill_ids.length, 2)
    assert.equal(ids.opportunity_ids.length, 4)
  }
})

test('V4: regra das 4 rendas em 4.200 resultados (100 sementes por direção)', () => {
  const vistas = new Set()
  for (const alvo of ALVOS) {
    for (let i = 0; i < 100; i++) {
      const rs = selecionarE1(C, alvo, `s${i}`).opportunity_ids.map((id) => C.rendas.get(id))
      assert.equal(new Set(rs.map((r) => r.opportunity_family)).size, 4, 'uma por família')
      assert.ok(rs.some((r) => r.mobile), 'pelo menos 1 pelo celular')
      assert.ok(rs.some((r) => r.profiles.includes(alvo.secondary)), 'pelo menos 1 do secundário')
      assert.ok(rs.every((r) => r.free_eligible), 'só rendas do gratuito')
      assert.ok(rs.every((r) => r.profiles.includes(alvo.dominant) || r.profiles.includes(alvo.secondary)), 'afinidade')
      assert.notEqual(rs[0].marking, 'so_extra', 'gov.br nunca é a primeira')
      for (const r of rs) {
        if (r.marking === 'aptidao') {
          assert.ok(r.profiles[0] === alvo.dominant || (r.profiles.includes(alvo.dominant) && r.profiles.includes(alvo.secondary)), `aptidão sem perfil forte: ${r.opportunity_id}`)
        }
        vistas.add(r.opportunity_id)
      }
    }
  }
  assert.equal(vistas.size, 94, 'todas as rendas do gratuito aparecem')
})

test('V4: mesma semente, mesmo resultado; sementes diferentes variam', () => {
  const alvo = ALVOS[0]
  assert.deepEqual(selecionarE1(C, alvo, 'abc'), selecionarE1(C, alvo, 'abc'))
  const distintos = new Set(Array.from({ length: 30 }, (_, i) => selecionarE1(C, alvo, `x${i}`).opportunity_ids.join()))
  assert.ok(distintos.size > 1)
})

test('V4: renda excluída no admin não aparece', () => {
  const alvo = ALVOS.find((a) => a.dominant === 'CRI' && a.secondary === 'COM')
  const antes = selecionarE1(C, alvo, 'k').opportunity_ids
  const sem = { ...C, rendasExcluidas: new Set([antes[0]]) }
  assert.ok(!selecionarE1(sem, alvo, 'k').opportunity_ids.includes(antes[0]))
})

test('V4: snapshot leva nome, frase e selos; sem adicionais e com o nome novo do Mapa', () => {
  const alvo = ALVOS[0]
  const snap = montarSnapshotE1(C, 'HM_FREE_E1_V4', alvo, selecionarE1(C, alvo, 'z'))
  assert.equal(snap.content_version, 'HM_CONTENT_E1_V4')
  assert.equal(snap.public.income.highlights.length, 4)
  assert.equal(snap.public.income.additional.length, 0)
  assert.equal(snap.public.income.title, '4 formas de começar uma renda extra')
  for (const h of snap.public.income.highlights) {
    assert.deepEqual(Object.keys(h).sort(), ['badges', 'delivery', 'title'])
  }
  assert.equal(snap.public.map.titulo, 'Mapa da Renda Extra')
  for (const s of [...snap.public.primarySkills, ...snap.public.combinedSkills]) assert.ok(s.phrase, s.name)
  assert.ok(snap.public.combinedSkills.every((s) => s.example))
})

test('V5 (padrão): igual à V4, mas produto digital nunca aparece no gratuito', () => {
  const C5 = carregarConteudoE1('HM_CONTENT_E1_V5')
  assert.equal(C5.rendas.size, 101)
  const gratis = [...C5.rendas.values()].filter((r) => r.free_eligible)
  assert.equal(gratis.length, 81)
  assert.ok(gratis.every((r) => !r.digital_product))
  const vistas = new Set()
  for (const alvo of ALVOS) {
    for (let i = 0; i < 100; i++) {
      const rs = selecionarE1(C5, alvo, `p${i}`).opportunity_ids.map((id) => C5.rendas.get(id))
      assert.ok(rs.every((r) => !r.digital_product), 'sem produto digital')
      assert.equal(new Set(rs.map((r) => r.opportunity_family)).size, 4)
      assert.ok(rs.some((r) => r.mobile))
      assert.ok(rs.some((r) => r.profiles.includes(alvo.secondary)))
      rs.forEach((r) => vistas.add(r.opportunity_id))
    }
  }
  assert.equal(vistas.size, 81)
})

test('V6 (padrão): produto digital no gratuito, sempre com o aviso de venda direta', () => {
  const C6 = carregarConteudoE1('HM_CONTENT_E1_V6')
  const gratis = [...C6.rendas.values()].filter((r) => r.free_eligible)
  assert.equal(gratis.length, 94)
  const produtos = gratis.filter((r) => r.digital_product)
  assert.equal(produtos.length, 13)
  assert.ok(produtos.every((r) => /pessoas que você conhece/.test(r.public_condition) && /anúncio/.test(r.public_condition)))
  assert.ok(gratis.filter((r) => !r.digital_product).every((r) => !r.public_condition))
  let viuProduto = false
  for (const alvo of ALVOS) {
    const ids = selecionarE1(C6, alvo, 'v6')
    const snap = montarSnapshotE1(C6, 'HM_FREE_E1_V6', alvo, ids)
    for (const [i, id] of ids.opportunity_ids.entries()) {
      const h = snap.public.income.highlights[i]
      if (C6.rendas.get(id).digital_product) {
        viuProduto = true
        assert.match(h.condition, /Não precisa de página de vendas nem de anúncio/)
      } else assert.equal(h.condition, undefined)
    }
  }
  assert.ok(viuProduto)
})

test('V7 (padrão): as 2 habilidades de cada perfil vêm das frases com nota mais alta', () => {
  const C7 = carregarConteudoE1('HM_CONTENT_E1_V7')
  const alvo = ALVOS.find((a) => a.dominant === 'EST' && a.secondary === 'CRI')
  const nome = (id) => C7.habilidades.find((h) => h.skill_id === id).name
  // Estrategista: nota máxima em antecipação e causalidade; Criador: refinamento e divisora.
  const notas = {
    EST_DIRECTION: 3, EST_PRIORITY: 4, EST_ANTICIPATION: 5, EST_CAUSALITY: 5, EST_DIVISORA: 2,
    CRI_RECOMBINATION: 2, CRI_IDENTITY: 3, CRI_FORM: 3, CRI_REFINEMENT: 5, CRI_DIVISORA: 5,
  }
  const ids = selecionarE1(C7, alvo, 's', notas)
  assert.deepEqual(ids.primary_skill_ids.map(nome), ['Antecipação de riscos', 'Análise de causas'])
  assert.deepEqual(ids.secondary_skill_ids.map(nome), ['Refinamento', 'Criação de conceitos'])
  // Tudo igual: vale a ordem da lista aprovada.
  const iguais = Object.fromEntries(Object.keys(notas).map((k) => [k, 4]))
  assert.deepEqual(selecionarE1(C7, alvo, 's', iguais).primary_skill_ids.map(nome), ['Direcionamento', 'Priorização'])
  // Sem notas (resultado de exemplo): as 2 fixas do Lote 4.
  assert.deepEqual(selecionarE1(C7, alvo, 's').primary_skill_ids.map(nome), ['Pesquisa', 'Organização de informações'])
  // Toda habilidade que pode aparecer tem frase pública.
  for (const h of C7.habilidades.filter((x) => x.facet_tag)) assert.ok(h.public_phrase, h.name)
  assert.equal(C7.habilidades.filter((x) => x.facet_tag).length, 35)
})
