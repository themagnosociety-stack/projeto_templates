/**
 * Montagem do resultado gratuito E1 (doc 09 e doc 10 §4–§6).
 *
 * As habilidades vêm de free_display/free_order (3+3+3 até a V3, 2+2+2 na V4).
 * As rendas, até a V3, vêm da curadoria aprovada do par; na V4, de uma regra
 * sobre a lista única (rendasV4), com empate decidido por um sorteio com
 * semente (o ID da sessão). O snapshot grava o que saiu, então reabrir o
 * resultado mostra sempre o mesmo. Nada depende de evidências ou IA.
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
    titulo: 'Mapa da Renda Extra',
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

/** Seleção da versão 4: lista única de rendas escolhidas por regra (Lote 5). */
export const SELECAO_V4 = 'HM_SELECTION_E1_V4'
/** V5: igual à V4, com as habilidades de perfil escolhidas pelas respostas do quiz de escala. */
export const SELECAO_V5 = 'HM_SELECTION_E1_V5'
const ehV4 = (conteudo) => conteudo.selectionVersion === SELECAO_V4 || conteudo.selectionVersion === SELECAO_V5

/** Texto de aviso das rendas na versão 4 (Lote 3B, como no briefing). */
const RENDA_INTRO_V4 =
  'Essas são possibilidades relacionadas aos seus perfis. ' +
  'Algumas exigem conhecimentos e ferramentas que o quiz não avalia.'

/** Quantas habilidades aparecem por bloco: 3 até a V3, 2 na V4 (2+2+2). */
const porBloco = (conteudo) => (ehV4(conteudo) ? 2 : 3)

/**
 * V5 (09/12/2026): cada frase do quiz de escala se liga a uma habilidade do
 * perfil (facet_tag). Aparecem as 2 das frases com nota mais alta; no empate,
 * vale a ordem da lista aprovada (facet_order). Sem as notas (quiz antigo ou
 * resultado de exemplo), cai nas 2 fixas.
 */
function habilidadesPelasRespostas(conteudo, perfil, notas) {
  if (conteudo.selectionVersion !== SELECAO_V5 || !notas) return null
  const ligadas = conteudo.habilidades
    .filter((s) => s.primary_profile === perfil && s.facet_tag && s.status === 'active')
    .sort((a, b) => a.facet_order - b.facet_order)
  if (ligadas.length !== 5 || !ligadas.every((s) => Number.isFinite(notas[s.facet_tag]))) return null
  return [...ligadas].sort((a, b) => notas[b.facet_tag] - notas[a.facet_tag] || a.facet_order - b.facet_order).slice(0, 2)
}

/** As habilidades exibidas de um perfil, por free_order. */
function habilidadesDoPerfil(conteudo, perfil, notas) {
  const pelas = habilidadesPelasRespostas(conteudo, perfil, notas)
  if (pelas) return pelas
  const n = porBloco(conteudo)
  const lista = conteudo.habilidades
    .filter((s) => s.primary_profile === perfil && s.free_display && s.status === 'active')
    .sort((a, b) => a.free_order - b.free_order)
  if (lista.length !== n) {
    throw new IntegrityError(`${perfil} tem ${lista.length} habilidades exibidas, esperado ${n}`)
  }
  return lista
}

/** As habilidades combinadas exibidas de um par, por free_order. */
function habilidadesDoPar(conteudo, pairId) {
  const n = porBloco(conteudo)
  const lista = conteudo.combinadas
    .filter((s) => s.pair_id === pairId && s.free_display && s.status === 'active')
    .sort((a, b) => a.free_order - b.free_order)
  if (lista.length !== n) {
    throw new IntegrityError(`${pairId} tem ${lista.length} habilidades combinadas exibidas, esperado ${n}`)
  }
  return lista
}

/** Gerador pseudoaleatório a partir de um texto: a mesma semente dá sempre a mesma ordem. */
function sorteio(semente) {
  let h = 2166136261
  for (const ch of String(semente)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return () => {
    h ^= h << 13
    h ^= h >>> 17
    h ^= h << 5
    return (h >>> 0) / 4294967296
  }
}

/**
 * As 4 rendas da versão 4 (Lote 5):
 * - afinidade: 3 pontos se a renda tem o perfil principal, 2 se tem o
 *   secundário e mais 2 se tem os dois (conta só os 2 perfis de cada renda);
 * - entram só rendas do gratuito, com pelo menos 1 ponto; as de aptidão só
 *   com "perfil forte" (o perfil principal da renda é o principal da pessoa,
 *   ou a renda tem os dois perfis dela);
 * - ordem por pontos, empate sorteado pela semente do resultado;
 * - no máximo 1 por família, pelo menos 1 do perfil secundário, pelo menos
 *   1 que dá para fazer no celular, e gov.br (so_extra) nunca é a primeira.
 */
function rendasV4(conteudo, { dominant, secondary }, semente) {
  const fora = conteudo.rendasExcluidas
  const rnd = sorteio(semente)
  const candidatas = [...conteudo.rendas.values()]
    .filter((r) => r.status === 'active' && r.free_eligible && !fora?.has(r.opportunity_id))
    .map((r) => {
      const p = (r.profiles || []).slice(0, 2)
      const temD = p.includes(dominant)
      const temS = p.includes(secondary)
      const pontos = (temD ? 3 : 0) + (temS ? 2 : 0) + (temD && temS ? 2 : 0)
      return { r, p, temS, pontos, chave: pontos + rnd() * 0.99 }
    })
    .filter((o) => o.pontos > 0)
    .filter((o) => o.r.marking !== 'aptidao' || o.p[0] === dominant || (o.p.includes(dominant) && o.temS))
    .sort((a, b) => b.chave - a.chave)

  const escolhidas = []
  const familias = new Set()
  const cabe = (o) => !familias.has(o.r.opportunity_family) && !escolhidas.includes(o)
  const por = (o) => {
    escolhidas.push(o)
    familias.add(o.r.opportunity_family)
  }
  for (const o of candidatas) {
    if (escolhidas.length === 4) break
    if (!cabe(o)) continue
    if (o.r.marking === 'so_extra' && escolhidas.length === 0) continue
    por(o)
  }
  // Troca a última escolhida (que não seja a única do tipo exigido) pela melhor que falta.
  // Nunca tira a única que atende uma exigência já garantida.
  const exigencias = []
  const garantir = (teste) => {
    if (escolhidas.some(teste)) return exigencias.push(teste)
    for (const alt of candidatas) {
      if (!teste(alt) || escolhidas.includes(alt)) continue
      for (let i = escolhidas.length - 1; i >= 1; i--) {
        const saiu = escolhidas[i]
        const resto = escolhidas.filter((_, j) => j !== i)
        if (resto.some((o) => o.r.opportunity_family === alt.r.opportunity_family)) continue
        if (!exigencias.every((t) => t(alt) || resto.some(t))) continue
        escolhidas[i] = alt
        familias.delete(saiu.r.opportunity_family)
        familias.add(alt.r.opportunity_family)
        return exigencias.push(teste)
      }
    }
  }
  garantir((o) => o.temS)
  garantir((o) => o.r.mobile)
  if (escolhidas.length < 4) {
    throw new IntegrityError(`só ${escolhidas.length} rendas para ${dominant}+${secondary}`)
  }
  return escolhidas.map((o) => o.r.opportunity_id)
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
export function selecionarE1(conteudo, { dominant, secondary, pairId, combinationId }, semente = combinationId, notas = null) {
  const direcao = conteudo.direcoes.get(combinationId)
  if (!direcao || direcao.pair_id !== pairId) {
    throw new IntegrityError(`sem interpretação E1 para ${combinationId}`)
  }
  if (!conteudo.perfis.has(dominant) || !conteudo.perfis.has(secondary)) {
    throw new IntegrityError(`perfil sem texto E1: ${dominant} ou ${secondary}`)
  }

  if (ehV4(conteudo)) {
    const rendas = rendasV4(conteudo, { dominant, secondary }, semente)
    return {
      primary_skill_ids: habilidadesDoPerfil(conteudo, dominant, notas).map((s) => s.skill_id),
      secondary_skill_ids: habilidadesDoPerfil(conteudo, secondary, notas).map((s) => s.skill_id),
      combined_skill_ids: habilidadesDoPar(conteudo, pairId).map((s) => s.combined_skill_id),
      opportunity_ids: rendas,
      highlighted_opportunity_ids: rendas,
    }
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

  const v4 = ehV4(conteudo)
  const curadoria = v4 ? null : conteudo.curadorias.get(alvo.pairId)
  const direcao = conteudo.direcoes.get(alvo.combinationId)
  const destaque = (id) => {
    const r = conteudo.rendas.get(id)
    if (v4) {
      // A partir da V6, produto digital leva o aviso de venda direta (sem página de vendas nem anúncio).
      const h = { title: r.title, delivery: r.delivery, badges: r.badges || [] }
      if (r.public_condition) h.condition = r.public_condition
      return h
    }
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
        intro: v4 ? RENDA_INTRO_V4 : TEXTOS_E1.rendaIntro,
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
