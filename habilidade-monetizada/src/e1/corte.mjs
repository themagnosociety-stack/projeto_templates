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

/** Copy final aprovada no Plano HM (T06). */
export const BLOQUEIO_MAPA = {
  titulo: 'Agora falta descobrir por onde começar',
  texto:
    'Você já viu as habilidades que tem. No Mapa da Renda Extra, uma entrevista rápida cruza essas ' +
    'habilidades com a sua rotina e mostra quais rendas fazem mais sentido para você, por qual começar ' +
    'e como conseguir o primeiro cliente.',
  cartoes: ['Renda mais indicada nº 1', 'Renda mais indicada nº 2', 'Renda mais indicada nº 3'],
  // "Quanto cobrar por cada serviço" volta para esta lista quando a T12 (faixas de preço) for ao ar.
  recebe: [
    'As 3 rendas mais indicadas para você e outras 4 que também funcionam',
    'Por qual começar e o passo a passo até o primeiro cliente',
    'A mensagem pronta para oferecer às pessoas que você já conhece',
  ],
  botao: 'Desbloquear meu Mapa',
}

/** O resultado público sem as rendas e com o bloco do Mapa no lugar delas. */
export function cortarGratuito(pub) {
  if (!pub || pub.status !== 'ok' || pub.layout !== 'e1') return pub
  // eslint-disable-next-line no-unused-vars
  const { income, map, ...resto } = pub
  return { ...resto, bloqueio: BLOQUEIO_MAPA }
}
