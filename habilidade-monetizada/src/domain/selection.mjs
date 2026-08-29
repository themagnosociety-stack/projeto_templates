/**
 * Seleção do conteúdo do resultado gratuito: 3 habilidades, 3 pontos fortes
 * e 3 profissões.
 *
 * Tudo determinístico. Sem sorteio, sem embaralhar, sem depender de ordem de
 * leitura do banco — os critérios de desempate garantem que a mesma entrada
 * produza sempre a mesma saída (doc 10 §27.4, §29.8 e §58, testes 2 e 3).
 */

import { IntegrityError } from './result.mjs'

const DOMINANT_MULTIPLIER = 1.15
const SECONDARY_MULTIPLIER = 1.0

/** §29.1 — mínimo de profissões compatíveis que a biblioteca precisa ter. */
const MIN_ELIGIBLE_APPLICATIONS = 6

/**
 * §27.2 e §29.2 — Soma as evidências da pessoa que a habilidade ou profissão
 * usa, dando peso maior às do perfil dominante.
 *
 * Evidências que não pertencem a nenhum dos dois perfis valem zero. Uma
 * profissão pode ter evidências de mais de dois perfis, porque serve a mais
 * de uma dupla; no resultado individual só as do dominante e do complementar
 * contam.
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
 * §29.1 — Monta o conjunto de profissões candidatas.
 *
 * Critério único: a dupla da pessoa precisa estar em `compatible_pairs`. Não
 * existe alternativa por perfil isolado. Se a biblioteca não tiver ao menos 6
 * candidatas para a dupla, isso é erro de dados — a base é que precisa ser
 * corrigida, não o critério afrouxado.
 *
 * @returns {Array} profissões elegíveis
 */
export function eligibleApplications(applications, pairId) {
  const pool = applications.filter(
    (a) => a.status === 'active' && (a.compatiblePairs || []).includes(pairId),
  )

  if (pool.length < MIN_ELIGIBLE_APPLICATIONS) {
    throw new IntegrityError(
      `${pairId} tem apenas ${pool.length} profissões compatíveis na base; ` +
        `o mínimo exigido é ${MIN_ELIGIBLE_APPLICATIONS}`,
    )
  }

  return pool
}

/**
 * §29.4 — Nota final de uma profissão.
 *
 * base_priority entra dividido por 10 para não dominar a personalização
 * feita pelas evidências (§29.3).
 *
 * Sem pair_bonus, dominant_bonus ou secondary_bonus: dentro do conjunto
 * elegível eles seriam constantes, porque todas as candidatas já passaram
 * pelo filtro da dupla e todo par de uma profissão é formado por perfis que
 * estão nos `primary_profiles` dela.
 */
function applicationScore(app, evidenceCounts, dominant, secondary) {
  const evidence = evidenceScore(app.evidenceTags, evidenceCounts, dominant, secondary)
  return evidence * 10 + app.basePriority / 10
}

/**
 * §29 — As 3 profissões do resultado.
 *
 * Ordena por nota, depois por prioridade-base, depois por identificador.
 * Em seguida aplica variedade de contexto (§29.6): a 2ª e a 3ª preferem um
 * contexto diferente das anteriores, mas só entre as que já são compatíveis —
 * variedade nunca traz para dentro uma profissão que não caberia.
 *
 * @returns {{applications: Array}}
 */
export function rankApplications(applications, evidenceCounts, pairId, dominant, secondary) {
  const pool = eligibleApplications(applications, pairId)

  const ordered = [...pool]
    .map((a) => ({
      app: a,
      score: applicationScore(a, evidenceCounts, dominant, secondary),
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
    // contexto novo; se não houver, segue a ordem da lista. Como a base
    // garante 3 contextos por dupla, essa repetição não deve acontecer.
    const preferred =
      slot === 0 ? remaining[0] : remaining.find((a) => !usedContexts.has(a.context))

    const pick = preferred || remaining[0]
    chosen.push(pick)
    usedContexts.add(pick.context)
  }

  return { applications: chosen }
}
