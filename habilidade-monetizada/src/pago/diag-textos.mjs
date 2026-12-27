/**
 * Enunciados das perguntas do diagnóstico (calibragem) do Mapa, com a fonte
 * das alternativas de cada uma. Os textos podem ser ajustados na área
 * administrativa (src/edicoes.mjs, tipo diag_pergunta); as alternativas vêm de
 * diagnostico.json (tipo diag_opcao).
 */
export const PERGUNTAS_DIAG = [
  { campo: 'situacao', titulo: 'O que você busca agora?', ajuda: '', fonte: 'situacao', unica: true },
  { campo: 'faz_criar', titulo: 'Criar e deixar bonito: quais destas você faz bem hoje?', ajuda: '', fonte: 'faz_bem_criar' },
  { campo: 'faz_escrever', titulo: 'Escrever: quais destas você faz bem hoje?', ajuda: '', fonte: 'faz_bem_escrever' },
  { campo: 'faz_falar', titulo: 'Falar e ensinar: quais destas você faz bem hoje?', ajuda: '', fonte: 'faz_bem_falar' },
  { campo: 'faz_organizar', titulo: 'Organizar e controlar: quais destas você faz bem hoje?', ajuda: '', fonte: 'faz_bem_organizar' },
  { campo: 'faz_pessoas', titulo: 'Pessoas e vendas: quais destas você faz bem hoje?', ajuda: '', fonte: 'faz_bem_pessoas' },
  { campo: 'faz_tecnologia', titulo: 'Tecnologia: quais destas você faz bem hoje?', ajuda: '', fonte: 'faz_bem_tecnologia' },
  { campo: 'faz_internet', titulo: 'Vender pela internet: quais destas você faz bem hoje?', ajuda: '', fonte: 'faz_bem_internet' },
  { campo: 'faz_ia', titulo: 'IA e novidades: quais destas você faz bem hoje?', ajuda: '', fonte: 'faz_bem_ia' },
  { campo: 'ja_dinheiro', titulo: 'Destas, quais você já fez em troca de dinheiro?', ajuda: 'Mesmo que tenha sido uma vez só.', fonte: null },
  { campo: 'pedem', titulo: 'Quais as pessoas costumam te pedir ajuda?', ajuda: '', fonte: null },
  { campo: 'cansa', titulo: 'Alguma delas te cansa, mesmo fazendo bem?', ajuda: '', fonte: null },
  { campo: 'experiencia', titulo: 'Em quais destes lugares você já trabalhou, seja com carteira, como autônoma ou ajudando alguém?', ajuda: '', fonte: 'experiencia' },
  { campo: 'oque_faz', titulo: 'O que você faz hoje?', ajuda: 'Uma resposta curta, como “sou manicure” ou “vendo bolos por encomenda”.', fonte: null, texto: true },
  { campo: 'para_quem', titulo: 'Para quem você vende?', ajuda: 'Por exemplo: “mulheres do meu bairro” ou “pequenas empresas”.', fonte: null, texto: true },
  { campo: 'formacao', titulo: 'Você tem alguma formação ou profissão, mesmo sem diploma?', ajuda: '', fonte: 'formacao', unica: true },
  { campo: 'ajudar', titulo: 'Você gostaria de ajudar outras pessoas com esse conhecimento?', ajuda: '', fonte: 'ajudar', unica: true },
  { campo: 'temas', titulo: 'Sobre quais destes assuntos você mais gosta de conversar, aprender ou ajudar?', ajuda: 'Escolha até 3.', fonte: 'temas' },
  { campo: 'rede', titulo: 'Com quem você mais convive no dia a dia?', ajuda: 'Pense nas pessoas que você conhece. Isso ajuda a escolher por onde começar, quando você já souber o que vai oferecer.', fonte: 'rede' },
  { campo: 'objetivo', titulo: 'Quanto a mais por mês já faria diferença para você agora?', ajuda: 'Usamos só para escolher o tipo de renda. Não é uma promessa.', fonte: 'objetivo', unica: true },
  { campo: 'horas', titulo: 'Quantas horas por semana você teria para isso?', ajuda: '', fonte: 'horas', unica: true },
  { campo: 'horario_fixo', titulo: 'Você consegue reservar o mesmo horário todos os dias, por exemplo das 9h às 12h?', ajuda: '', fonte: 'horario_fixo', unica: true },
  { campo: 'investimento', titulo: 'Quanto você poderia investir para começar?', ajuda: '', fonte: 'investimento', unica: true },
  { campo: 'aparelho', titulo: 'Qual equipamento você tem para começar?', ajuda: '', fonte: 'aparelho', unica: true },
  { campo: 'a_vontade', titulo: 'Com o que você se sente à vontade?', ajuda: '', fonte: 'a_vontade' },
  { campo: 'formato', titulo: 'Como você prefere trabalhar?', ajuda: '', fonte: 'formato', unica: true },
]

/** As alternativas de uma fonte do diagnóstico, como [chave, texto]. */
export function opcoesDe(diagnostico, fonte) {
  const v = fonte ? diagnostico[fonte] : null
  if (!v) return []
  if (Array.isArray(v)) return v.map((x) => [String(x[0]), x[1]])
  return Object.keys(v).map((k) => [k, typeof v[k] === 'string' ? v[k] : v[k].texto])
}
