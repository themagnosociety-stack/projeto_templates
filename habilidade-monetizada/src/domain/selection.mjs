/**
 * Seleção do conteúdo do resultado gratuito: 3 habilidades, 3 pontos fortes
 * e 3 profissões.
 *
 * Tudo determinístico. Sem sorteio, sem embaralhar, sem depender de ordem de
 * leitura do banco — os critérios de desempate garantem que a mesma entrada
 * produza sempre a mesma saída (doc 10 §27.4 e §58, testes 2 e 3).
 */

const DOMINANT_MULTIPLIER = 1.15
const SECONDARY_MULTIPLIER = 1.0

const PAIR_BONUS = 30
const DOMINANT_BONUS = 10
const SECONDARY_BONUS = 5

/**
 * §27.2 e §29.2 — Soma as evidências da pessoa que a habilidade ou profissão
 * usa, dando peso maior às do perfil dominante.
 *
 * Evidências que não pertencem a nenhum dos dois perfis valem zero.
 */
function evidenceScore(tags, evidenceCounts, dominant, secondary) {
  let total = 0
  for (const tag of tags || []) {
    const count = evidenceCounts[tag]
    if (!count) continue
    const owner = tag.slice(0, 3)
    if (owner === dominant) total += count * DOMINANT_MULTIPLIER
    else if (owner === secondary) total += count * SECONDARY_MULTIPLIER
    // demais perfis: peso 0
  }
  return total
}

/**
 * §27 — As 3 habilidades vêm das 5 cadastradas para a dupla da pessoa.
 *
 * Ordena por: aderência às evidências (maior primeiro), depois a ordem da
 * biblioteca, depois o identificador. Os dois últimos critérios existem para
 * que empates — comuns, já que são só 5 candidatas — resolvam sempre igual.
 *
 * @returns {Array} as 3 escolhidas
 */
export function rankCombinedSkills(skills, evidenceCounts, dominant, secondary) {
  return [...skills]
    .filter((s) => s.status === 'active')
    .map((s) => ({
      skill: s,
      score: evidenceScore(s.evidenceTags, evidenceCounts, dominant, secondary),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.skill.displayOrder - b.skill.displayOrder ||
        a.skill.combinedSkillId.localeCompare(b.skill.combinedSkillId),
    )
    .slice(0, 3)
    .map((x) => x.skill)
}

/**
 * §28 — Os 3 pontos fortes são fixos por combinação. Sem ranking por
 * evidências nesta versão: só a ordem cadastrada.
 */
export function rankStrengths(strengths) {
  return [...strengths]
    .filter((s) => s.status === 'active')
    .sort((a, b) => a.displayOrder - b.displayOrder || a.strengthId.localeCompare(b.strengthId))
    .slice(0, 3)
}

/**
 * §29.1 — Monta o conjunto de profissões candidatas, em três níveis.
 *
 * O nível 1 é o critério real. Os níveis 2 e 3 existem só para não deixar
 * ninguém sem resultado quando a biblioteca não cobre bem aquela dupla.
 *
 * @returns {{pool: Array, level: 1|2|3}}
 */
export function eligibleApplications(applications, pairId, dominant, secondary) {
  const active = applications.filter((a) => a.status === 'active')

  const level1 = active.filter((a) => (a.compatiblePairs || []).includes(pairId))
  if (level1.length >= 3) return { pool: level1, level: 1 }

  const level2 = [
    ...level1,
    ...active.filter(
      (a) =>
        !level1.includes(a) &&
        (a.primaryProfiles || []).includes(dominant) &&
        (a.primaryProfiles || []).includes(secondary),
    ),
  ]
  if (level2.length >= 3) return { pool: level2, level: 2 }

  const level3 = [
    ...level2,
    ...active.filter(
      (a) => !level2.includes(a) && (a.primaryProfiles || []).includes(dominant),
    ),
  ]
  return { pool: level3, level: 3 }
}

/**
 * §29.6 — Nota final de uma profissão.
 *
 * base_priority entra dividido por 10 para não dominar o resultado (§29.5).
 */
function applicationScore(app, evidenceCounts, pairId, dominant, secondary) {
  const evidence = evidenceScore(app.evidenceTags, evidenceCounts, dominant, secondary)
  const pairBonus = (app.compatiblePairs || []).includes(pairId) ? PAIR_BONUS : 0
  const dominantBonus = (app.primaryProfiles || []).includes(dominant) ? DOMINANT_BONUS : 0
  const secondaryBonus = (app.primaryProfiles || []).includes(secondary) ? SECONDARY_BONUS : 0

  return evidence * 10 + pairBonus + dominantBonus + secondaryBonus + app.basePriority / 10
}

/**
 * §29 — As 3 profissões do resultado.
 *
 * Ordena por nota, depois por prioridade-base, depois por identificador.
 * Em seguida aplica variedade de contexto (§29.8): a 2ª e a 3ª preferem um
 * contexto diferente das anteriores, mas só entre as que já são compatíveis —
 * variedade nunca traz para dentro uma profissão que não caberia.
 *
 * @returns {{applications: Array, level: 1|2|3}}
 */
export function rankApplications(applications, evidenceCounts, pairId, dominant, secondary) {
  const { pool, level } = eligibleApplications(applications, pairId, dominant, secondary)

  const ordered = [...pool]
    .map((a) => ({
      app: a,
      score: applicationScore(a, evidenceCounts, pairId, dominant, secondary),
    }))
    .sort(
      (x, y) =>
        y.score - x.score ||
        y.app.basePriority - x.app.basePriority ||
        x.app.applicationId.localeCompare(y.app.applicationId),
    )
    .map((x) => x.app)

  const chosen = []
  const usedContexts = new Set()

  for (let slot = 0; slot < 3 && ordered.length > chosen.length; slot++) {
    const remaining = ordered.filter((a) => !chosen.includes(a))
    if (remaining.length === 0) break

    // A primeira é sempre a de maior nota. Da segunda em diante, prefere
    // contexto novo; se não houver, segue a ordem da lista.
    const preferred =
      slot === 0 ? remaining[0] : remaining.find((a) => !usedContexts.has(a.context))

    const pick = preferred || remaining[0]
    chosen.push(pick)
    usedContexts.add(pick.context)
  }

  return { applications: chosen, level }
}
