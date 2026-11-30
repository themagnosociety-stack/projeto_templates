/**
 * Enunciados das perguntas do diagnóstico (calibragem) do Mapa, com a fonte
 * das alternativas de cada uma. Os textos podem ser ajustados na área
 * administrativa (src/edicoes.mjs, tipo diag_pergunta); as alternativas vêm de
 * diagnostico.json (tipo diag_opcao).
 */
export const PERGUNTAS_DIAG = [
  { campo: 'pedem', titulo: 'O que as pessoas costumam te pedir ajuda?', ajuda: '', fonte: 'opcoes' },
  { campo: 'facil', titulo: 'O que você faz com facilidade?', ajuda: 'Aquilo que sai sem esforço.', fonte: 'opcoes' },
  { campo: 'cansa', titulo: 'O que te cansa, mesmo quando você faz bem?', ajuda: '', fonte: 'opcoes' },
  { campo: 'sabe_usar', titulo: 'O que você já sabe usar ou fazer?', ajuda: '', fonte: 'q4' },
  { campo: 'ja_recebeu', titulo: 'Alguma dessas coisas você já fez em troca de dinheiro?', ajuda: 'Mesmo que tenha sido uma vez só.', fonte: 'q4' },
  { campo: 'horas', titulo: 'Quantas horas por semana você teria para isso?', ajuda: '', fonte: 'horas', unica: true },
  { campo: 'horario_fixo', titulo: 'Você consegue reservar o mesmo horário todos os dias, por exemplo das 9h às 12h?', ajuda: '', fonte: 'horario_fixo', unica: true },
  { campo: 'investimento', titulo: 'Quanto você poderia investir para começar?', ajuda: '', fonte: 'investimento', unica: true },
  { campo: 'aparelho', titulo: 'Você tem computador ou notebook?', ajuda: '', fonte: 'aparelho', unica: true },
  { campo: 'a_vontade', titulo: 'Com o que você se sente à vontade?', ajuda: '', fonte: 'a_vontade' },
  { campo: 'formato', titulo: 'Como você prefere trabalhar?', ajuda: '', fonte: 'formato', unica: true },
]

/** As alternativas de uma fonte do diagnóstico, como [chave, texto]. */
export function opcoesDe(diagnostico, fonte) {
  const v = diagnostico[fonte]
  if (Array.isArray(v)) return v.map((x) => [String(x[0]), x[1]])
  return Object.keys(v).map((k) => [k, typeof v[k] === 'string' ? v[k] : v[k].texto])
}
