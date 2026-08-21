/**
 * Pontuação e classificação dos perfis.
 *
 * Funções puras: recebem dados, devolvem resultado. Não acessam banco, não
 * têm aleatoriedade, não dependem de data ou hora. As mesmas respostas
 * produzem sempre o mesmo resultado (doc 10 §58, teste 3).
 */

export const PROFILE_CODES = ['EST', 'CRI', 'REA', 'COM', 'CMD', 'PIO', 'SOL']

/**
 * §20 — Cada alternativa escolhida soma exatamente 1 ponto ao seu perfil.
 * Não existem pesos diferentes entre perguntas.
 *
 * @param {Array<{profileCode: string}>} answers
 * @returns {Record<string, number>} pontuação dos sete perfis
 */
export function calculateProfileScores(answers) {
  const scores = Object.fromEntries(PROFILE_CODES.map((c) => [c, 0]))
  for (const a of answers) {
    if (!(a.profileCode in scores)) {
      throw new Error(`perfil desconhecido na resposta: ${a.profileCode}`)
    }
    scores[a.profileCode] += 1
  }
  return scores
}

/**
 * §21 — Conta quantas vezes cada evidência foi escolhida.
 * Evidências com contagem zero são omitidas.
 *
 * @param {Array<{evidenceTag: string}>} answers
 * @returns {Record<string, number>}
 */
export function countEvidenceTags(answers) {
  const counts = {}
  for (const a of answers) {
    counts[a.evidenceTag] = (counts[a.evidenceTag] || 0) + 1
  }
  return counts
}

/**
 * §23 — Confronto direto entre dois perfis.
 *
 * Olha só as perguntas em que os dois apareceram juntos entre as quatro
 * alternativas e conta o que a pessoa escolheu. Escolhas dos outros dois
 * perfis daquela pergunta não contam para nenhum lado.
 *
 * @param {string} a
 * @param {string} b
 * @param {Array<{questionId: string, profileCode: string}>} answers
 * @param {Record<string, string[]>} profilesByQuestion  perfis disponíveis por pergunta
 * @returns {{a: number, b: number, winner: string|null}}
 */
export function directConfrontation(a, b, answers, profilesByQuestion) {
  let countA = 0
  let countB = 0

  for (const answer of answers) {
    const available = profilesByQuestion[answer.questionId]
    if (!available) continue
    // A pergunta só vale se os dois perfis estavam disponíveis nela.
    if (!available.includes(a) || !available.includes(b)) continue

    if (answer.profileCode === a) countA += 1
    else if (answer.profileCode === b) countB += 1
  }

  return {
    a: countA,
    b: countB,
    winner: countA > countB ? a : countB > countA ? b : null,
  }
}

/**
 * Resolve um grupo de perfis empatados usando confronto direto entre todos
 * os pares do grupo.
 *
 * Devolve a ordem quando ela é única. Devolve null quando não é — seja porque
 * algum confronto terminou empatado, seja porque as vitórias formaram um ciclo
 * (A vence B, B vence C, C vence A). Nos dois casos o resultado vira empate
 * técnico: a especificação proíbe qualquer desempate artificial.
 *
 * @returns {string[]|null}
 */
function resolveTiedGroup(group, answers, profilesByQuestion) {
  if (group.length === 1) return [...group]

  const wins = Object.fromEntries(group.map((c) => [c, 0]))

  for (let i = 0; i < group.length; i++) {
    for (let j = i + 1; j < group.length; j++) {
      const { winner } = directConfrontation(group[i], group[j], answers, profilesByQuestion)
      if (winner === null) return null // confronto empatado
      wins[winner] += 1
    }
  }

  // Se duas contagens de vitória coincidem, não há ordem única.
  const values = Object.values(wins)
  if (new Set(values).size !== values.length) return null

  return [...group].sort((x, y) => wins[y] - wins[x])
}

/**
 * §22 e §23 — Classificação final dos perfis.
 *
 * Ordena por pontuação. Onde houver empate que afete a 1ª ou a 2ª posição,
 * resolve por confronto direto. Se não resolver, marca empate técnico.
 *
 * Empates que afetam só da 3ª posição para baixo são irrelevantes: eles não
 * mudam dominante nem complementar.
 *
 * @returns {{ranking: string[]|null, dominant: string|null, secondary: string|null,
 *            technicalTie: boolean, tieResolved: boolean}}
 */
export function resolveProfileRanking(scores, answers, profilesByQuestion) {
  // Agrupa por pontuação, da maior para a menor.
  const byScore = new Map()
  for (const code of PROFILE_CODES) {
    const s = scores[code]
    if (!byScore.has(s)) byScore.set(s, [])
    byScore.get(s).push(code)
  }
  const groups = [...byScore.entries()].sort((x, y) => y[0] - x[0]).map(([, g]) => g)

  const ranking = []
  let tieResolved = false

  for (const group of groups) {
    // Só precisamos de ordem exata enquanto as duas primeiras posições não
    // estiverem decididas.
    if (ranking.length >= 2) {
      ranking.push(...group)
      continue
    }

    if (group.length === 1) {
      ranking.push(group[0])
      continue
    }

    const ordered = resolveTiedGroup(group, answers, profilesByQuestion)
    if (ordered === null) {
      return {
        ranking: null,
        dominant: null,
        secondary: null,
        technicalTie: true,
        tieResolved: false,
      }
    }
    tieResolved = true
    ranking.push(...ordered)
  }

  return {
    ranking,
    dominant: ranking[0],
    secondary: ranking[1],
    technicalTie: false,
    tieResolved,
  }
}

/**
 * §25 — Combination ID é dominante + "_" + complementar.
 */
export function getCombinationId(dominant, secondary) {
  return `${dominant}_${secondary}`
}

/**
 * §24 e §3.4 — Pair ID vem da tabela, nunca é remontado em tempo de execução.
 * A ordem interna do Pair ID é a do documento 04 e não é alfabética.
 *
 * @param {string} a
 * @param {string} b
 * @param {Array<{pairId: string, profileA: string, profileB: string}>} pairs
 * @returns {string}
 */
export function getPairId(a, b, pairs) {
  const found = pairs.find(
    (p) =>
      (p.profileA === a && p.profileB === b) || (p.profileA === b && p.profileB === a),
  )
  if (!found) {
    throw new Error(`nenhum par cadastrado para ${a} + ${b}`)
  }
  return found.pairId
}
