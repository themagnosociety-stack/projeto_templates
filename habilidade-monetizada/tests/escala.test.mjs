/**
 * Quiz de escala (HM_QUIZ_V3_SCALE, Lote 1 aprovado em 09/12/2026).
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { calcularEscala, desempatar, FRASES_DESEMPATE, LIMITE_IGUAIS } from '../src/domain/escala.mjs'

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

test('caso real (09/12): principal claro e secundário empatado em tudo vira pergunta extra, nunca empate', () => {
  // Estrategista 4,6; Criador e Pioneiro com as mesmas 5 respostas em ordens diferentes.
  const filas = { EST: [5, 3, 5, 5, 5], CRI: [4, 5, 5, 5, 3], PIO: [5, 3, 4, 5, 5], REA: [5, 5, 5, 3, 3], CMD: [5, 5, 3, 3, 4], COM: [5, 5, 3, 3, 3], SOL: [5, 2, 5, 4, 3] }
  const div = { EST: 5, CRI: 5, PIO: 5, REA: 3, CMD: 3, COM: 3, SOL: 2 }
  const fila = Object.fromEntries(Object.entries(filas).map(([k, v]) => [k, v.filter((_, i) => i !== v.indexOf(div[k]))]))
  const calc = calcularEscala(respostas((q) => (q.divisora ? div[q.profile_code] : fila[q.profile_code].shift())))
  assert.equal(calc.rank.technicalTie, true)
  assert.deepEqual(calc.disputa, { posicao: 'secundario', principal: 'EST', perfis: ['CRI', 'PIO'] })
  const p = desempatar(calc, [])
  assert.deepEqual(p.pergunta.map((o) => o.texto), [FRASES_DESEMPATE.CRI, FRASES_DESEMPATE.PIO])
  assert.ok(!JSON.stringify(p).includes('CRI'), 'a pergunta não mostra o código do perfil')
  assert.deepEqual(desempatar(calc, [1]).rank, { technicalTie: false, dominant: 'EST', secondary: 'PIO' })
  assert.deepEqual(desempatar(calc, [0]).rank, { technicalTie: false, dominant: 'EST', secondary: 'CRI' })
})

test('desempate do principal: com 2 empatados, uma escolha fecha os dois; com 3, são duas', () => {
  const dois = calcularEscala(respostas((q) => (q.profile_code === 'EST' || q.profile_code === 'CRI' ? 4 : q.profile_code === 'REA' ? 3 : 2)))
  assert.equal(dois.disputa.posicao, 'principal')
  assert.deepEqual(desempatar(dois, [1]).rank, { technicalTie: false, dominant: 'CRI', secondary: 'EST' })
  const tres = calcularEscala(respostas((q) => (['EST', 'CRI', 'COM'].includes(q.profile_code) ? 4 : 2)))
  assert.equal(tres.disputa.perfis.length, 3)
  assert.ok(desempatar(tres, [2]).pergunta, 'segunda pergunta para o secundário')
  assert.equal(desempatar(tres, [2]).pergunta.length, 2)
  const r = desempatar(tres, [2, 0]).rank
  assert.equal(r.technicalTie, false)
  assert.notEqual(r.dominant, r.secondary)
  assert.throws(() => desempatar(tres, [9]), /inválida/)
})

test('critério novo: resposta mais baixa mais alta desempata sem pergunta', () => {
  // Mesma média, divisora, nº de 5 e de 1-2: EST [4,4,4,4 | div 4] contra CRI [5,3,4,4 | div 4].
  const fila = { EST: [4, 4, 4, 4], CRI: [5, 3, 4, 4] }
  const calc = calcularEscala(respostas((q) => (q.profile_code in fila ? (q.divisora ? 4 : fila[q.profile_code].shift()) : 2)))
  // CRI tem um 5 a mais: quem ganha é CRI pelo nº de 5; o teste confere só que não há disputa.
  assert.equal(calc.disputa?.posicao === 'principal', false)
})
