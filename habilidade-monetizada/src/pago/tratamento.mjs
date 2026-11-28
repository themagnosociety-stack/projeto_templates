/**
 * Como a pessoa prefere ser chamada no cumprimento do painel
 * ("Olá, Ana Criadora." / "Olá, Ana Criador." / "Olá, Ana. Seu lado Criador.").
 *
 * O site não pergunta gênero. A pessoa escolhe, se quiser, a forma do nome do
 * perfil; sem escolha, o painel usa a forma que serve para qualquer pessoa
 * ("seu lado Criador"). Os nomes dos perfis como estão cadastrados não mudam.
 */

export const FORMAS = ['feminino', 'masculino', 'perfil']

/** Nome do perfil em cada forma. "perfil" usa o nome como está cadastrado. */
export const NOMES = {
  EST: { feminino: 'Estrategista', masculino: 'Estrategista', perfil: 'Estrategista' },
  CRI: { feminino: 'Criadora', masculino: 'Criador', perfil: 'Criador' },
  COM: { feminino: 'Comunicadora', masculino: 'Comunicador', perfil: 'Comunicador' },
  REA: { feminino: 'Realizadora', masculino: 'Realizador', perfil: 'Realizador' },
  CMD: { feminino: 'Comandante', masculino: 'Comandante', perfil: 'Comandante' },
  PIO: { feminino: 'Pioneira', masculino: 'Pioneiro', perfil: 'Pioneiro' },
  SOL: { feminino: 'Solucionadora', masculino: 'Solucionador', perfil: 'Solucionador' },
}

export const formaValida = (f) => FORMAS.includes(f)

/**
 * Partes do cumprimento, para a tela grifar só o nome do perfil.
 * Sem forma escolhida (null), usa "perfil".
 */
export function saudacao(nome, perfil, forma) {
  const f = formaValida(forma) ? forma : 'perfil'
  const n = NOMES[perfil]
  const quem = nome ? `Olá, ${nome}` : 'Olá'
  if (!n) return { antes: `${quem}.`, grifo: null, depois: '' }
  if (f === 'perfil') return { antes: `${quem}. Seu lado `, grifo: n.perfil, depois: '.' }
  return { antes: `${quem} `, grifo: n[f], depois: '.' }
}
