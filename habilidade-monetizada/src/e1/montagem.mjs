/**
 * Montagem do resultado gratuito E1 (doc 09 e doc 10 §4–§6).
 *
 * Tudo fixo e pré-cadastrado: as 3 habilidades de cada perfil e as 3 da
 * combinação vêm de free_display/free_order, e as rendas vêm da curadoria
 * aprovada do par. Nada depende de evidências, sorteio, ordem de leitura do
 * banco ou IA. A mesma direção produz sempre o mesmo resultado.
 *
 * As duas ordens de um par (EST_CRI e CRI_EST) recebem as mesmas habilidades
 * combinadas e as mesmas rendas, na mesma ordem. Muda o texto direcional e a
 * ordem dos blocos de perfil.
 */

import { IntegrityError } from '../domain/result.mjs'

/** Textos fixos do doc 09 que entram no snapshot, para a reabertura repetir a entrega. */
export const TEXTOS_E1 = {
  rendaTitulo: (n) => `${n} formas de começar uma renda extra`,
  rendaIntro:
    'Possibilidades acessíveis relacionadas ao seu resultado. ' +
    'Algumas podem depender de conhecimentos ou ferramentas que o quiz não avalia.',
  mapa: {
    titulo: 'Mapa de Habilidades Monetizáveis',
    paragrafos: [
      'Seu resultado mostrou possibilidades a partir dos seus dois perfis.',
      'No Mapa, um diagnóstico mais aprofundado identifica quais habilidades você realmente possui, ' +
        'quais oportunidades fazem mais sentido para a sua realidade e quais valem a pena testar primeiro.',
      // Texto revisado em 27/11/2026: o Mapa não traz evidências de mercado.
      'Depois de escolher uma delas, você recebe um plano de 30 dias para começar a colocá-la em prática.',
    ],
    botao: 'Quero conhecer o Mapa',
  },
}

/** As 3 habilidades exibidas de um perfil, por free_order. */
function habilidadesDoPerfil(conteudo, perfil) {
  const lista = conteudo.habilidades
    .filter((s) => s.primary_profile === perfil && s.free_display && s.status === 'active')
    .sort((a, b) => a.free_order - b.free_order)
  if (lista.length !== 3) {
    throw new IntegrityError(`${perfil} tem ${lista.length} habilidades exibidas, esperado 3`)
  }
  return lista
}

/** As 3 habilidades combinadas exibidas de um par, por free_order. */
function habilidadesDoPar(conteudo, pairId) {
  const lista = conteudo.combinadas
    .filter((s) => s.pair_id === pairId && s.free_display && s.status === 'active')
    .sort((a, b) => a.free_order - b.free_order)
  if (lista.length !== 3) {
    throw new IntegrityError(`${pairId} tem ${lista.length} habilidades combinadas exibidas, esperado 3`)
  }
  return lista
}

/**
 * Quantas rendas o par precisa ter: 12, salvo exceção aprovada e registrada
 * na própria curadoria (hoje só Comandante + Pioneiro, com 10).
 */
function totalEsperado(curadoria) {
  return curadoria.coverage_exception?.total_aprovado ?? 12
}

/**
 * Escolhe os IDs do resultado. Lança erro de integridade se faltar qualquer
 * peça, em vez de completar com outra coisa (doc 09 §5).
 */
export function selecionarE1(conteudo, { dominant, secondary, pairId, combinationId }) {
  const direcao = conteudo.direcoes.get(combinationId)
  if (!direcao || direcao.pair_id !== pairId) {
    throw new IntegrityError(`sem interpretação E1 para ${combinationId}`)
  }
  if (!conteudo.perfis.has(dominant) || !conteudo.perfis.has(secondary)) {
    throw new IntegrityError(`perfil sem texto E1: ${dominant} ou ${secondary}`)
  }

  const curadoria = conteudo.curadorias.get(pairId)
  if (!curadoria || curadoria.approval_status !== 'aprovada') {
    throw new IntegrityError(`${pairId} sem curadoria aprovada`)
  }
  const destaques = curadoria.highlight_ids
  const adicionais = curadoria.additional_ids
  const todas = [...destaques, ...adicionais]
  if (destaques.length !== 4 || todas.length !== totalEsperado(curadoria)) {
    throw new IntegrityError(`${pairId} com ${destaques.length}+${adicionais.length} rendas`)
  }
  if (new Set(todas).size !== todas.length) throw new IntegrityError(`${pairId} com renda repetida`)
  for (const id of todas) {
    const r = conteudo.rendas.get(id)
    if (!r || r.status !== 'active') throw new IntegrityError(`renda ${id} inexistente ou inativa`)
  }

  // Rendas excluídas pela área administrativa saem daqui (o par fica com menos).
  const fora = conteudo.rendasExcluidas
  const visiveis = fora?.size ? todas.filter((id) => !fora.has(id)) : todas

  return {
    primary_skill_ids: habilidadesDoPerfil(conteudo, dominant).map((s) => s.skill_id),
    secondary_skill_ids: habilidadesDoPerfil(conteudo, secondary).map((s) => s.skill_id),
    combined_skill_ids: habilidadesDoPar(conteudo, pairId).map((s) => s.combined_skill_id),
    opportunity_ids: visiveis,
    highlighted_opportunity_ids: destaques.filter((id) => visiveis.includes(id)),
  }
}

/**
 * O snapshot que fica gravado com o resultado: os IDs, as versões e todo o
 * texto que a pessoa vê. Reabrir o resultado lê só daqui, então nenhuma
 * mudança futura de conteúdo altera uma entrega já feita.
 *
 * `public` é o que vai para o navegador. Não leva pontuação, evidências nem
 * identificadores internos (§33).
 */
export function montarSnapshotE1(conteudo, resultVersion, alvo, ids) {
  const perfil = (code) => {
    const p = conteudo.perfis.get(code)
    return { name: p.name, identityPhrase: p.identity_phrase, shortDefinition: p.short_definition }
  }
  const habilidade = (id) => {
    const s = conteudo.habilidades.find((x) => x.skill_id === id)
    return { name: s.name, phrase: s.public_phrase }
  }
  const combinada = (id) => {
    const s = conteudo.combinadas.find((x) => x.combined_skill_id === id)
    return { name: s.name, phrase: s.public_phrase, example: s.public_example }
  }

  const curadoria = conteudo.curadorias.get(alvo.pairId)
  const direcao = conteudo.direcoes.get(alvo.combinationId)
  const destaque = (id) => {
    const r = conteudo.rendas.get(id)
    return {
      title: r.title,
      delivery: r.delivery,
      skillNames: curadoria.highlight_skill_names[id] || [],
      condition: r.public_condition,
      typicalRequest: r.typical_request,
    }
  }
  const adicional = (id) => {
    const r = conteudo.rendas.get(id)
    return { title: r.title, delivery: r.delivery, condition: r.public_condition }
  }

  const total = ids.opportunity_ids.length
  return {
    result_version: resultVersion,
    content_version: conteudo.contentVersion,
    selection_version: conteudo.selectionVersion,
    ids,
    public: {
      status: 'ok',
      layout: 'e1',
      primary: perfil(alvo.dominant),
      secondary: perfil(alvo.secondary),
      combination: { title: direcao.title, summary: direcao.directional_summary },
      primarySkills: ids.primary_skill_ids.map(habilidade),
      secondarySkills: ids.secondary_skill_ids.map(habilidade),
      combinedSkills: ids.combined_skill_ids.map(combinada),
      income: {
        title: TEXTOS_E1.rendaTitulo(total),
        intro: TEXTOS_E1.rendaIntro,
        highlights: ids.highlighted_opportunity_ids.map(destaque),
        additional: ids.opportunity_ids.filter((id) => !ids.highlighted_opportunity_ids.includes(id)).map(adicional),
      },
      map: TEXTOS_E1.mapa,
    },
  }
}

/** Snapshot de um empate técnico: não há conteúdo a congelar além do status. */
export function snapshotEmpate(resultVersion, conteudo) {
  return {
    result_version: resultVersion,
    content_version: conteudo?.contentVersion ?? null,
    selection_version: conteudo?.selectionVersion ?? null,
    ids: null,
    public: { status: 'technical_tie' },
  }
}
