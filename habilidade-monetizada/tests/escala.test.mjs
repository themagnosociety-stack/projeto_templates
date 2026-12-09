/**
 * Quiz de escala (HM_QUIZ_V3_SCALE, Lote 1 aprovado em 09/12/2026).
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { calcularEscala, LIMITE_IGUAIS } from '../src/domain/escala.mjs'

const DADOS = JSON.parse(readFileSync(new URL('../src/data/quiz/HM_QUIZ_V3_SCALE.json', import.meta.url), 'utf8'))
const Q = DADOS.questions

/** Respostas com um valor por perfil (e opcionalmente por pergunta). */
function respostas(valorDe) {
  return Q.map((q) => ({ questionId: q.question_id, profileCode: q.profile_code, evidenceTag: q.evidence_tag, selectedOptionKey: String(valorDe(q)) }))
}

test('dados: 35 frases, 5 por perfil, 1 divisora por perfil, 5 alternativas de 1 a 5', () => {
  assert.equal(Q.length, 35)
  const por = {}
  for (const q of Q) por[q.profile_code] = (por[q.profile_code] || 0) + 1
  assert.deepEqual(Object.values(por), [5, 5, 5, 5, 5, 5, 5])
  assert.equal(Q.filter((q) => q.divisora).length, 7)
  assert.equal(new Set(Q.filter((q) => q.divisora).map((q) => q.profile_code)).size, 7)
  assert.equal(DADOS.options.length, 175)
  for (const q of Q) {
    const ops = DADOS.options.filter((o) => o.question_id === q.question_id)
    assert.deepEqual(ops.map((o) => o.option_key).sort(), ['1', '2', '3', '4', '5'])
    assert.ok(ops.every((o) => o.profile_code === q.profile_code))
  }
})

test('dados: duas frases do mesmo perfil nunca ficam seguidas', () => {
  const ordenadas = [...Q].sort((a, b) => a.position - b.position)
  for (let i = 1; i < ordenadas.length; i++) assert.notEqual(ordenadas[i].profile_code, ordenadas[i - 1].profile_code)
})

test('cálculo: maior média é o principal, segunda é o secundário', () => {
  const nota = { CMD: 5, PIO: 4, EST: 3, CRI: 3, REA: 2, COM: 2, SOL: 1 }
  const r = calcularEscala(respostas((q) => nota[q.profile_code]))
  assert.equal(r.rank.technicalTie, false)
  assert.equal(r.rank.dominant, 'CMD')
  assert.equal(r.rank.secondary, 'PIO')
  assert.equal(r.scores.CMD, 5)
  assert.equal(r.todasIguais, false)
})

test('desempate: média igual, ganha quem respondeu mais alto na divisora', () => {
  // EST e SOL com média 4: EST com divisora 5, SOL com divisora 3.
  const fila = { EST: [4, 4, 4, 3], SOL: [4, 4, 4, 5] }
  const r = calcularEscala(
    respostas((q) => {
      if (q.profile_code === 'EST') return q.divisora ? 5 : fila.EST.shift()
      if (q.profile_code === 'SOL') return q.divisora ? 3 : fila.SOL.shift()
      if (q.profile_code === 'CRI') return 3
      return 2
    }),
  )
  assert.equal(r.scores.EST, r.scores.SOL)
  assert.equal(r.rank.dominant, 'EST')
  assert.equal(r.rank.secondary, 'SOL')
})

test('empate técnico quando nada separa o 1º do 2º', () => {
  const r = calcularEscala(respostas((q) => (q.profile_code === 'EST' || q.profile_code === 'CRI' ? 4 : 2)))
  assert.equal(r.rank.technicalTie, true)
})

test(`respostas quase todas iguais (${LIMITE_IGUAIS} ou mais) não geram resultado`, () => {
  let i = 0
  const r = calcularEscala(respostas(() => (i++ < 2 ? 1 : 4)))
  assert.equal(r.todasIguais, true)
  let j = 0
  const ok = calcularEscala(respostas(() => (j++ < 3 ? 1 : 4)))
  assert.equal(ok.todasIguais, false)
})

test('valor fora da escala é recusado', () => {
  const rs = respostas(() => 3)
  rs[0].selectedOptionKey = '6'
  assert.throws(() => calcularEscala(rs), /fora da escala/)
})

test('mesmas respostas, mesmo resultado', () => {
  const f = (q) => (q.position % 5) + 1
  assert.deepEqual(calcularEscala(respostas(f)), calcularEscala(respostas(f)))
})
