/**
 * Resultado gratuito com cadeado (T06, Plano HM, 23/12/2026).
 *
 * O gratuito mostra o que a pessoa já tem (perfis e habilidades) e guarda as
 * rendas para o Mapa pago. As rendas continuam gravadas no snapshot de cada
 * resultado (nada muda no banco), mas não saem mais para o navegador nem para
 * o PDF: o corte é feito na hora de responder e vale para todos os resultados,
 * antigos e novos.
 *
 * Por que não mostrar rendas com nome: o gratuito escolhe 4 rendas só pelo quiz,
 * e o Mapa pago escolhe de novo depois da entrevista, com outros pesos. A copy
 * promete o formato do Mapa, que é fixo.
 */

import { carregarConteudoE1, VERSOES_E1, RESULTADO_PADRAO } from './conteudo.mjs'

/** Copy final aprovada no Plano HM (T06). */
export const BLOQUEIO_MAPA = {
  titulo: 'Agora falta descobrir por onde começar',
  texto:
    'Você já viu as habilidades que tem. No Mapa da Renda Extra, uma entrevista rápida cruza essas ' +
    'habilidades com a sua rotina e mostra quais rendas fazem mais sentido para você, por qual começar ' +
    'e como conseguir o primeiro cliente.',
  cartoes: ['Renda mais indicada nº 1', 'Renda mais indicada nº 2', 'Renda mais indicada nº 3'],
  recebe: [
    'As 3 rendas mais indicadas para você e outras 4 que também funcionam',
    'Por qual começar e o passo a passo até o primeiro cliente',
    'A mensagem pronta para oferecer às pessoas que você já conhece',
    // Voltou com a T12 (faixas de preço por renda, publicada em 27/12/2026).
    'Quanto cobrar por cada serviço',
    // T21 (24/12/2026).
    'Todas as suas habilidades, com as rendas em que cada uma é usada',
  ],
  botao: 'Desbloquear meu Mapa',
}

/**
 * T21: quantas habilidades a pessoa tem além das abertas, em cada grupo (perfil
 * principal, perfil secundário e combinação). Conta as habilidades ativas e com
 * frase aprovada do conteúdo atual, que são as que o Mapa pago mostra.
 *
 * Só números saem daqui: nenhum nome ou frase de habilidade bloqueada vai para o
 * navegador (Cuidado técnico da T21).
 */
export function habilidadesExtras(ids) {
  if (!ids?.primary_skill_ids?.length || !ids?.secondary_skill_ids?.length || !ids?.combined_skill_ids?.length) return null
  const C = carregarConteudoE1(VERSOES_E1[RESULTADO_PADRAO])
  const perfilDe = (id) => C.habilidades.find((h) => h.skill_id === id)?.primary_profile
  const parDe = (id) => C.combinadas.find((h) => h.combined_skill_id === id)?.pair_id
  const p1 = perfilDe(ids.primary_skill_ids[0])
  const p2 = perfilDe(ids.secondary_skill_ids[0])
  const par = parDe(ids.combined_skill_ids[0])
  if (!p1 || !p2 || !par) return null
  const ativa = (h) => h.status === 'active' && h.public_phrase
  const fora = (lista, abertas) => lista.filter((h) => !abertas.includes(h.skill_id || h.combined_skill_id)).length
  const n1 = fora(C.habilidades.filter((h) => h.primary_profile === p1 && ativa(h)), ids.primary_skill_ids)
  const n2 = fora(C.habilidades.filter((h) => h.primary_profile === p2 && ativa(h)), ids.secondary_skill_ids)
  const nc = fora(C.combinadas.filter((h) => h.pair_id === par && ativa(h)), ids.combined_skill_ids)
  return { perfil1: n1, perfil2: n2, combinacao: nc }
}

/** Copy final do bloco das habilidades com cadeado (T21, Plano HM). */
export function blocoHabilidades(pub, extras) {
  if (!extras) return null
  const abertas = pub.primarySkills.length + pub.secondarySkills.length + pub.combinedSkills.length
  const mais = extras.perfil1 + extras.perfil2 + extras.combinacao
  if (!mais) return null
  const p1 = pub.primary.name
  const p2 = pub.secondary.name
  const grupo = (rotulo, n, cartao) => ({ rotulo, n, cartao })
  return {
    titulo: `Você tem mais habilidades do que estas ${abertas}`,
    texto:
      `Estas são as que mais apareceram nas suas respostas. Somando o seu perfil ${p1}, o seu perfil ${p2} ` +
      `e a combinação dos dois, você tem ${abertas + mais} habilidades. No Mapa da Renda Extra você vê todas, ` +
      'com uma frase sobre cada uma e as rendas em que ela é usada.',
    grupos: [
      grupo(`${p1}: mais ${extras.perfil1} habilidades`, extras.perfil1, 'Habilidade do seu perfil'),
      grupo(`${p2}: mais ${extras.perfil2} habilidades`, extras.perfil2, 'Habilidade do seu perfil'),
      grupo(`Combinação ${p1} + ${p2}: mais ${extras.combinacao} habilidades`, extras.combinacao, 'Habilidade da sua combinação'),
    ].filter((g) => g.n > 0),
    selo: 'No seu Mapa',
    botao: 'Desbloquear no meu Mapa',
    pdf: `Você tem mais ${mais} habilidades. Veja todas no seu Mapa.`,
  }
}

/**
 * O resultado público sem as rendas e com o bloco do Mapa no lugar delas.
 * @param ids os IDs do snapshot (para contar as habilidades bloqueadas, T21)
 */
export function cortarGratuito(pub, ids) {
  if (!pub || pub.status !== 'ok' || pub.layout !== 'e1') return pub
  // eslint-disable-next-line no-unused-vars
  const { income, map, ...resto } = pub
  const out = { ...resto, bloqueio: BLOQUEIO_MAPA }
  let hab = null
  try {
    hab = blocoHabilidades(pub, habilidadesExtras(ids))
  } catch {
    hab = null
  }
  if (hab) out.habilidadesBloqueadas = hab
  return out
}
