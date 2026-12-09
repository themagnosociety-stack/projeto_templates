/**
 * Cálculo do quiz de escala (HM_QUIZ_V3_SCALE, Lote 1 aprovado em 09/12/2026).
 *
 * Cada resposta vale de 1 ("Não tem nada a ver comigo") a 5 ("Faz muito
 * sentido pra mim") e conta só para o perfil da frase. A nota do perfil é a
 * média das suas 5 frases (4 de faceta e 1 divisora).
 *
 * Desempate, em ordem, só quando duas notas ficam iguais:
 *   1. resposta mais alta na frase divisora;
 *   2. mais respostas 5;
 *   3. menos respostas 1 e 2.
 * Se ainda assim não der para separar o 1º do 2º, ou o 2º do 3º, é empate
 * técnico. Função pura: mesmas respostas, mesmo resultado.
 */

import { PROFILE_CODES } from './scoring.mjs'

export const QUIZ_ESCALA = 'HM_QUIZ_V3_SCALE'
export const ehEscala = (quizVersion) => quizVersion === QUIZ_ESCALA

/** Quantas respostas iguais bastam para pedir que a pessoa responda de novo. */
export const LIMITE_IGUAIS = 33

/**
 * @param {Array<{questionId: string, profileCode: string, evidenceTag: string, selectedOptionKey: string}>} answers
 */
export function calcularEscala(answers) {
  const por = Object.fromEntries(PROFILE_CODES.map((c) => [c, { valores: [], divisora: 0 }]))
  const frequencia = {}
  for (const a of answers) {
    const v = Number(a.selectedOptionKey)
    if (!Number.isInteger(v) || v < 1 || v > 5) throw new Error(`valor fora da escala: ${a.selectedOptionKey}`)
    if (!por[a.profileCode]) throw new Error(`perfil desconhecido na resposta: ${a.profileCode}`)
    por[a.profileCode].valores.push(v)
    if (String(a.evidenceTag || '').endsWith('_DIVISORA')) por[a.profileCode].divisora = v
    frequencia[v] = (frequencia[v] || 0) + 1
  }

  const todasIguais = Math.max(0, ...Object.values(frequencia)) >= LIMITE_IGUAIS

  const linhas = PROFILE_CODES.map((code) => {
    const vs = por[code].valores
    const media = vs.length ? vs.reduce((s, x) => s + x, 0) / vs.length : 0
    return {
      code,
      media: Math.round(media * 100) / 100,
      divisora: por[code].divisora,
      cincos: vs.filter((x) => x === 5).length,
      baixos: vs.filter((x) => x <= 2).length,
    }
  })

  // Ordem: média, divisora, nº de 5 (maior primeiro), nº de 1 e 2 (menor primeiro).
  const comparar = (a, b) => b.media - a.media || b.divisora - a.divisora || b.cincos - a.cincos || a.baixos - b.baixos
  linhas.sort((a, b) => comparar(a, b) || PROFILE_CODES.indexOf(a.code) - PROFILE_CODES.indexOf(b.code))
  const iguais = (a, b) => comparar(a, b) === 0

  const technicalTie = iguais(linhas[0], linhas[1]) || iguais(linhas[1], linhas[2])
  const scores = Object.fromEntries(linhas.map((l) => [l.code, l.media]))

  return {
    scores,
    detalhes: linhas,
    todasIguais,
    rank: technicalTie
      ? { technicalTie: true, dominant: null, secondary: null }
      : { technicalTie: false, dominant: linhas[0].code, secondary: linhas[1].code },
  }
}
