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
 *   3. menos respostas 1 e 2;
 *   4. resposta mais baixa mais alta (quem respondeu de forma mais firme).
 * Se ainda assim não der para separar o 1º do 2º, ou o 2º do 3º, a pessoa
 * responde uma pergunta extra de um clique (desempatar), sem refazer o quiz
 * (decisão de 09/12/2026). Função pura: mesmas respostas, mesmo resultado.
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
      minimo: vs.length ? Math.min(...vs) : 0,
    }
  })

  // Ordem: média, divisora, nº de 5 (maior primeiro), nº de 1 e 2 (menor primeiro), resposta mais baixa.
  const comparar = (a, b) =>
    b.media - a.media || b.divisora - a.divisora || b.cincos - a.cincos || a.baixos - b.baixos || b.minimo - a.minimo
  linhas.sort((a, b) => comparar(a, b) || PROFILE_CODES.indexOf(a.code) - PROFILE_CODES.indexOf(b.code))
  const iguais = (a, b) => comparar(a, b) === 0

  const technicalTie = iguais(linhas[0], linhas[1]) || iguais(linhas[1], linhas[2])
  const scores = Object.fromEntries(linhas.map((l) => [l.code, l.media]))

  // O que a pergunta extra precisa decidir: o principal (quando o 1º empata) ou só o secundário.
  let disputa = null
  if (iguais(linhas[0], linhas[1])) {
    disputa = { posicao: 'principal', perfis: linhas.filter((l) => iguais(l, linhas[0])).map((l) => l.code) }
  } else if (iguais(linhas[1], linhas[2])) {
    disputa = { posicao: 'secundario', principal: linhas[0].code, perfis: linhas.filter((l) => iguais(l, linhas[1])).map((l) => l.code) }
  }

  return {
    scores,
    detalhes: linhas,
    disputa,
    todasIguais,
    rank: technicalTie
      ? { technicalTie: true, dominant: null, secondary: null }
      : { technicalTie: false, dominant: linhas[0].code, secondary: linhas[1].code },
  }
}

/** Uma frase por perfil para a pergunta extra (aprovadas em 09/12/2026). */
export const FRASES_DESEMPATE = {
  EST: 'Gosto de pensar antes e escolher o melhor caminho.',
  CRI: 'Gosto de criar coisas com a minha cara.',
  REA: 'Gosto de colocar a mão na massa e terminar.',
  COM: 'Gosto de explicar e fazer as pessoas entenderem.',
  CMD: 'Gosto de assumir a frente e fazer as coisas andarem.',
  PIO: 'Gosto de testar coisas novas antes de todo mundo.',
  SOL: 'Gosto de descobrir o que está errado e consertar.',
}

export const PERGUNTA_DESEMPATE = 'Para fechar: qual destas frases tem mais a ver com você?'

/**
 * Fecha o resultado com as escolhas da pergunta extra (índices na lista de
 * opções, na ordem em que foram mostradas). Sem disputa, devolve o rank.
 * Com disputa e sem escolha suficiente, devolve a próxima pergunta. Nunca
 * termina em empate. As opções não levam o código do perfil: só o índice.
 *
 * @param {ReturnType<typeof calcularEscala>} calc
 * @param {number[]} escolhas
 */
export function desempatar(calc, escolhas = []) {
  if (!calc.disputa) return { rank: calc.rank }
  const fila = [...escolhas]
  const perguntar = (perfis) => ({ pergunta: perfis.map((p, i) => ({ indice: i, texto: FRASES_DESEMPATE[p] })) })
  const escolher = (perfis) => {
    const i = fila.shift()
    if (!Number.isInteger(i) || !perfis[i]) throw new Error(`escolha de desempate inválida: ${i}`)
    return perfis[i]
  }

  let dominant = calc.disputa.principal || null
  let restantes = calc.disputa.perfis
  if (!dominant) {
    if (!fila.length) return perguntar(restantes)
    dominant = escolher(restantes)
    restantes = restantes.filter((p) => p !== dominant)
  }
  if (restantes.length === 1) return { rank: { technicalTie: false, dominant, secondary: restantes[0] } }
  if (!fila.length) return perguntar(restantes)
  return { rank: { technicalTie: false, dominant, secondary: escolher(restantes) } }
}
