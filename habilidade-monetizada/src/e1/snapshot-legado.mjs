/**
 * Proteção dos resultados gravados antes do E1.
 *
 * Esses resultados guardam só os IDs do conteúdo e, até agora, reabriam
 * buscando o texto atual de cada ID nas tabelas. Qualquer mudança futura
 * nessas tabelas mudaria o que a pessoa vê ao clicar no link do e-mail. O
 * snapshot congela o texto de cada resultado na própria linha dele, uma vez:
 * daí em diante a reabertura lê só o snapshot.
 *
 * Correções de importação (três textos que o extrator antigo colou com lixo
 * de tabela) entram no snapshot já corrigidas, e o texto original fica
 * registrado ao lado, em `corrections`, para poder ser recuperado. As tabelas
 * de conteúdo não são alteradas.
 *
 * Só escreve em colunas que estavam vazias (result_version nula). Rodar de
 * novo não muda nada.
 */

import { buildFreeResult, IntegrityError } from '../domain/result.mjs'
import { RESULTADO_LEGADO, carregarConteudoE1, VERSOES_E1, RESULTADO_PADRAO } from './conteudo.mjs'

/** Conteúdo legado: as tabelas do banco carregadas pelos seeds de src/data/seed. */
export const CONTEUDO_LEGADO = 'HM_CONTENT_LEGACY_SEED'

/** Registro das correções de importação aprovadas (D5), por ID. */
function correcoes() {
  return carregarConteudoE1(VERSOES_E1[RESULTADO_PADRAO]).correcoes
}

const emOrdem = (linhas, ids, chave) =>
  (ids || []).map((id) => linhas.find((r) => r[chave] === id)).filter(Boolean)

/**
 * Monta o snapshot de um resultado antigo a partir das tabelas, exatamente
 * como a tela antiga o montava, aplicando as correções de importação.
 */
export async function montarSnapshotLegado(db, result) {
  if (result.technicalTie) {
    return {
      result_version: RESULTADO_LEGADO,
      content_version: CONTEUDO_LEGADO,
      selection_version: null,
      ids: null,
      public: { status: 'technical_tie' },
    }
  }

  // Busca por identificador, sem filtrar por status: conteúdo desativado
  // depois não pode sumir de um resultado já gerado (§31).
  const [dominantProfile, secondaryProfile, interpretation, skills, strengths, applications] =
    await Promise.all([
      db.profile.findUnique({ where: { code: result.dominantProfile } }),
      db.profile.findUnique({ where: { code: result.secondaryProfile } }),
      db.directionalInterpretation.findUnique({ where: { combinationId: result.combinationId } }),
      db.combinedSkill.findMany({ where: { combinedSkillId: { in: result.selectedSkillIds || [] } } }),
      db.directionalStrength.findMany({ where: { strengthId: { in: result.selectedStrengthIds || [] } } }),
      db.application.findMany({ where: { applicationId: { in: result.selectedApplicationIds || [] } } }),
    ])

  if (!dominantProfile || !secondaryProfile || !interpretation) {
    throw new IntegrityError(`resultado ${result.id} aponta para conteúdo inexistente`)
  }

  const habilidades = emOrdem(skills, result.selectedSkillIds, 'combinedSkillId')
  const fortes = emOrdem(strengths, result.selectedStrengthIds, 'strengthId')
  const aplicacoes = emOrdem(applications, result.selectedApplicationIds, 'applicationId')

  const publico = buildFreeResult({
    result,
    dominantProfile,
    secondaryProfile,
    interpretation,
    skills: habilidades,
    strengths: fortes,
    applications: aplicacoes,
    firstName: '',
  })
  delete publico.firstName
  publico.layout = 'legacy'

  // Correções de importação: o texto exibido passa a ser o corrigido, e o
  // original fica guardado ao lado.
  const registro = correcoes()
  const aplicadas = []
  const corrigir = (item, id, tabela) => {
    const c = registro.get(id)
    if (c && c.tabela === tabela && item.description === c.original) {
      item.description = c.corrigido
      aplicadas.push({ id, tabela, campo: 'description', original: c.original, motivo: c.motivo })
    }
  }
  habilidades.forEach((s, i) => corrigir(publico.skills[i], s.combinedSkillId, 'combined_skills'))
  aplicacoes.forEach((a, i) => corrigir(publico.applications[i], a.applicationId, 'applications'))

  return {
    result_version: RESULTADO_LEGADO,
    content_version: CONTEUDO_LEGADO,
    selection_version: null,
    ids: {
      selected_skill_ids: result.selectedSkillIds,
      selected_strength_ids: result.selectedStrengthIds,
      selected_application_ids: result.selectedApplicationIds,
    },
    corrections: aplicadas,
    public: publico,
  }
}

/**
 * Grava o snapshot de um resultado antigo, se ainda não tiver. A condição
 * `resultVersion: null` impede sobrescrever um snapshot que já exista, mesmo
 * com duas gravações ao mesmo tempo.
 *
 * @returns o snapshot que vale para este resultado
 */
export async function protegerResultado(db, result) {
  if (result.resultSnapshot) return JSON.parse(result.resultSnapshot)

  const snap = await montarSnapshotLegado(db, result)
  const { count } = await db.quizResult.updateMany({
    where: { id: result.id, resultVersion: null },
    data: {
      resultVersion: snap.result_version,
      contentVersion: snap.content_version,
      resultSnapshot: JSON.stringify(snap),
      snapshotAt: new Date(),
    },
  })
  if (count === 0) {
    // Outra gravação chegou antes: vale a que está no banco.
    const atual = await db.quizResult.findUnique({ where: { id: result.id } })
    return JSON.parse(atual.resultSnapshot)
  }
  return snap
}

/**
 * Protege todos os resultados antigos que ainda não têm snapshot, em lotes.
 * Um resultado com problema é registrado no log e pulado; os outros seguem.
 */
export async function protegerResultadosAntigos(db, log = console.log) {
  let feitos = 0
  const falhas = []
  for (;;) {
    const lote = await db.quizResult.findMany({
      where: { resultVersion: null, id: { notIn: falhas } },
      orderBy: { id: 'asc' },
      take: 100,
    })
    if (lote.length === 0) break
    for (const r of lote) {
      try {
        await protegerResultado(db, r)
        feitos += 1
      } catch (err) {
        falhas.push(r.id)
        log(`resultado ${r.id} não pôde ser protegido: ${err.message}`)
      }
    }
  }
  if (feitos || falhas.length) {
    log(`resultados antigos protegidos com snapshot: ${feitos}` + (falhas.length ? `; com problema: ${falhas.length}` : ''))
  }
  return { feitos, falhas }
}
