/**
 * Produto pago: a regra do servidor tem de chegar ao mesmo Mapa e aos mesmos
 * planos que a regra aprovada em Python (revisao/mapa_pago/), nos casos
 * gerados por revisao/mapa_pago/exportar.py.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, cpSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

import { montarMapa } from '../src/pago/mapa.mjs'
import { montarPlano } from '../src/pago/planos.mjs'
import { carregarConteudoPago, VERSAO_MAPA } from '../src/pago/conteudo.mjs'
import { validarRespostas } from '../src/pago/diagnostico.mjs'
import { saudacao, NOMES, FORMAS } from '../src/pago/tratamento.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url))
const REF = JSON.parse(readFileSync(join(AQUI, 'fixtures', 'pago_referencia.json'), 'utf8'))

test('Mapa igual ao da regra aprovada em todos os casos de referência', () => {
  assert.ok(REF.casos.length >= 60)
  for (const c of REF.casos) {
    const m = montarMapa(c.respostas, c.perfis)
    for (const camada of ['prioritarias', 'fortes', 'adicionais', 'bonus']) {
      assert.deepEqual(m[camada].map((x) => x.id), c.mapa[camada], `${c.nome} · ${camada}`)
      for (const x of m[camada]) {
        assert.deepEqual(x.motivos, c.itens[x.id].motivos, `${c.nome} · ${x.id} · motivos`)
        assert.deepEqual(x.avisos, c.itens[x.id].avisos, `${c.nome} · ${x.id} · avisos`)
        if (camada !== 'bonus') assert.equal(x.pontos, c.pontos[x.id], `${c.nome} · ${x.id} · pontos`)
      }
    }
    assert.deepEqual(m.fora, c.fora, `${c.nome} · fora`)
    assert.equal(m.aviso_topo, c.aviso_topo, `${c.nome} · aviso`)
  }
})

test('planos iguais aos da regra aprovada', () => {
  let n = 0
  for (const p of REF.planos) {
    assert.deepEqual(montarPlano(p.id, p.perfil), p.plano, p.id)
    n++
  }
  for (const c of REF.casos.filter((c) => c.planos)) {
    const m = montarMapa(c.respostas, c.perfis)
    for (const x of [...m.prioritarias, ...m.fortes]) {
      const perfil = { horas: c.respostas.horas, a_vontade: c.respostas.a_vontade, ja_faz: x.ja_faz, aprender: x.aprender }
      assert.deepEqual(montarPlano(x.id, perfil), c.planos[x.id], `${c.nome} · ${x.id}`)
      n++
    }
  }
  assert.ok(n > 50)
})

test('todas as 84 rendas têm plano montável e sem marcador sobrando', () => {
  const C = carregarConteudoPago()
  assert.equal(C.biblioteca.length, 84)
  for (const r of C.biblioteca) {
    const p = montarPlano(r.opportunity_id, { horas: 'até 5', a_vontade: [], aprender: ['Canva'] })
    assert.ok(p, r.opportunity_id)
    assert.equal(p.etapas.length, 5)
    assert.doesNotMatch(JSON.stringify(p), /\{\w+\}|undefined|null/, r.opportunity_id)
  }
})

test('o Mapa e os planos não trazem preço tirado da internet nem evidência de mercado', () => {
  const C = carregarConteudoPago()
  // O orçamento de quem pede ("até R$ 150" no pedido típico) e a faixa de investimento podem ter valor;
  // o que a renda paga, não.
  const semValor = C.biblioteca.map(({ typical_request, investimento, ...r }) => r)
  const texto = JSON.stringify([semValor, C.planos])
  assert.doesNotMatch(texto, /R\$\s?\d/)
  assert.doesNotMatch(JSON.stringify(C.biblioteca), /demand_evidence|fontes?:/i)
})

test('versão editada depois de publicada é recusada', () => {
  const base = mkdtempSync(join(tmpdir(), 'hm-pago-'))
  const origem = join(AQUI, '..', 'src', 'data', 'pago', VERSAO_MAPA)
  cpSync(origem, join(base, VERSAO_MAPA), { recursive: true })
  const arq = join(base, VERSAO_MAPA, 'planos.json')
  writeFileSync(arq, readFileSync(arq, 'utf8').replace('Preparar', 'Prepara'))
  assert.throws(() => carregarConteudoPago(VERSAO_MAPA, base), /alterado depois de publicado/)
})

test('respostas do diagnóstico: aceita as válidas e recusa as estranhas', () => {
  const ok = validarRespostas({
    pedem: [1, 2], facil: [3], cansa: [], sabe_usar: [1, 8], ja_recebeu: [8],
    horas: 'até 5', horario_fixo: false, investimento: 'nenhum', aparelho: 'celular',
    a_vontade: ['mensagem'], formato: 'avulso',
  })
  assert.equal(ok.ok, true)
  assert.deepEqual(ok.respostas.ja_recebeu, [8])

  // ja_recebeu só vale para o que foi marcado na pergunta 4
  const filtrado = validarRespostas({ ...ok.respostas, ja_recebeu: [8, 9] })
  assert.deepEqual(filtrado.respostas.ja_recebeu, [8])

  for (const ruim of [
    { ...ok.respostas, pedem: [0] },
    { ...ok.respostas, pedem: [21] },
    { ...ok.respostas, sabe_usar: [28] },
    { ...ok.respostas, horas: 'muitas' },
    { ...ok.respostas, aparelho: undefined },
    { ...ok.respostas, a_vontade: ['dançar'] },
    { ...ok.respostas, formato: 'x' },
    { ...ok.respostas, horario_fixo: 'sim' },
  ]) {
    assert.equal(validarRespostas(ruim).ok, false, JSON.stringify(ruim))
  }
})

test('cumprimento: forma escolhida pela pessoa; sem escolha, a forma que serve para qualquer pessoa', () => {
  assert.deepEqual(saudacao('Ana', 'CRI', 'feminino'), { antes: 'Olá, Ana ', grifo: 'Criadora', depois: '.' })
  assert.deepEqual(saudacao('Ana', 'COM', 'masculino'), { antes: 'Olá, Ana ', grifo: 'Comunicador', depois: '.' })
  assert.deepEqual(saudacao('Ana', 'PIO', null), { antes: 'Olá, Ana. Seu lado ', grifo: 'Pioneiro', depois: '.' })
  assert.deepEqual(saudacao('Ana', 'PIO', 'qualquer'), saudacao('Ana', 'PIO', 'perfil'))
  assert.deepEqual(saudacao(null, null, 'feminino'), { antes: 'Olá.', grifo: null, depois: '' })
  // a forma "perfil" é o nome como está cadastrado nos perfis do quiz
  const perfis = JSON.parse(readFileSync(join(AQUI, '..', 'src', 'data', 'e1', 'HM_CONTENT_E1_V3', 'profiles.json'), 'utf8'))
  for (const p of perfis) {
    assert.equal(NOMES[p.code].perfil, p.name, p.code)
    for (const f of FORMAS) assert.ok(NOMES[p.code][f], `${p.code} ${f}`)
  }
})
