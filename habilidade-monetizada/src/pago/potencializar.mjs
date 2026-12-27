/**
 * Plano "Potencialize o que você já faz" (T15, copy aprovada pela responsável em 23/12/2026).
 *
 * É o que a situação C recebe (já tem um trabalho ou negócio e quer ganhar mais
 * com ele). Um plano só para todas as profissões: muda o que a pessoa preencheu
 * na entrevista ({o que você faz} e {para quem você vende}). O que está entre
 * colchetes a pessoa completa. As rendas (3 + 4) continuam no Mapa como opção.
 *
 * A etapa 5 (ganhar com o que você sabe) só entra para quem tem formação e quer
 * ajudar outras pessoas com esse conhecimento (pergunta filtro da T13).
 */

export const ID_PLANO_C = 'POTENCIALIZAR'
export const TITULO_PLANO_C = 'Potencialize o que você já faz'

export const AVISO_CONSELHOS =
  'Se a sua profissão tem conselho (OAB, medicina, odontologia, psicologia, nutrição e outros), confira as regras de ' +
  'publicidade dele antes de postar. Elas costumam limitar fotos de antes e depois, preços em anúncio e promessas de resultado.'

const ETAPAS = [
  {
    nome: 'Clareza',
    dias: '1–5',
    objetivo: 'Saber dizer em uma frase o que você faz, para quem e por que comprar de você.',
    tarefas: [
      'Complete a frase: “Eu faço {oque_faz} para {para_quem} que querem ___.”',
      'Pense nos 3 clientes que você mais gostou de atender. O que eles tinham em comum? Esse é o seu público principal.',
      'Anote as 5 perguntas que as pessoas mais fazem antes de comprar de você.',
      'Pergunte para 3 clientes: “Por que você escolheu comprar comigo?” As respostas mostram o seu jeito, o que você faz diferente.',
      'Feche a sua frase e uma bio curta.',
    ],
    exemplos:
      'Confeiteira: “Faço bolos de aniversário para festas em casa, com entrega no dia e decoração no tema que a criança escolher.” ' +
      'Dentista: “Atendo famílias com crianças, com consulta sem pressa e cada etapa explicada.”',
  },
  {
    nome: 'Presença digital básica',
    dias: '6–10',
    objetivo: 'Quem procura você encontra, entende o que você faz e consegue falar com você em um clique.',
    tarefas: [
      'Instagram profissional: foto clara, nome com o que você faz, a bio da etapa 1, link do WhatsApp e de 3 a 5 destaques (serviços, como pedir, resultados, depoimentos, dúvidas).',
      'Perfil da empresa no Google: endereço ou região de atendimento, horário, fotos e link.',
      'WhatsApp Business: perfil completo, catálogo com o que você vende e o preço (ou “a partir de”), mensagem de boas-vindas e respostas rápidas para as 5 perguntas da etapa 1.',
      'Um link que junta tudo: uma página simples ou um link na bio com WhatsApp, catálogo e localização.',
    ],
  },
  {
    nome: 'Mostrar o trabalho',
    dias: '11–15',
    objetivo: 'Provar, com o seu trabalho real, que vale a pena comprar de você.',
    tarefas: [
      'Junte o que você já tem: fotos e vídeos do processo, resultados e prints de elogios (sempre com autorização de quem aparece).',
      'Peça 3 depoimentos para clientes recentes, com a mensagem pronta abaixo.',
      'Monte uma rotina que você consegue manter: 3 posts por semana, alternando quatro tipos (bastidor do trabalho, resultado, dúvida respondida e depoimento).',
      'Use a IA para transformar as suas fotos e anotações em legendas e roteiros.',
      'Grave pelo menos 1 vídeo curto mostrando como você trabalha.',
    ],
    aviso: AVISO_CONSELHOS,
    mensagem: {
      rotulo: 'Mensagem para pedir depoimento',
      texto: '“Oi, {nome do cliente}! Adorei fazer [o trabalho] para você. Você me ajudaria com uma frase curta contando como foi? Se você autorizar, vou usar no meu Instagram.”',
    },
  },
  {
    nome: 'Vender mais pela internet',
    dias: '16–23',
    objetivo: 'Transformar quem vê em quem compra, e quem já comprou em quem indica.',
    tarefas: [
      'Organize o que você vende em até 3 ofertas claras (por exemplo: básico, completo e especial), com preço ou “a partir de”.',
      'Coloque as ofertas no catálogo do WhatsApp e no seu link.',
      'Responda em até 1 hora no seu horário de atendimento, usando as respostas rápidas.',
      'Mande uma mensagem para quem comprou de você nos últimos 6 meses, contando as novidades e pedindo indicação.',
      'Se você vende produto: veja se faz sentido entrar no iFood (comida) ou num marketplace (Shopee, Mercado Livre).',
      'Combine indicação mútua com um negócio que atende o mesmo público e não concorre com você (ex.: confeiteira e decoradora de festas, esteticista e cabeleireira).',
    ],
  },
  {
    nome: 'Ganhar com o que você sabe',
    dias: '24–30',
    objetivo: 'Testar uma forma de ganhar com o seu conhecimento, além do trabalho de sempre. Primeiro um serviço, depois um produto.',
    tarefas: [
      'Liste o que colegas ou iniciantes da sua área costumam perguntar para você: preço, organização, técnica, como conseguir clientes.',
      'Escolha um serviço de conhecimento para testar: mentoria individual de 1 hora, revisão do trabalho de outra pessoa, consultoria rápida ou aula para um grupo pequeno.',
      'Ofereça para 5 pessoas que já te conhecem: colegas, ex-alunas, seguidoras da sua área.',
      'Depois de atender 3 pessoas, veja o que se repetiu. Isso é o conteúdo de um futuro material pronto (checklist, planilha, guia).',
      'Só depois crie o produto. Se for vender sem anúncio, ele pode ser barato. Para vender com anúncio, não recomendamos produto barato.',
    ],
    exemplos:
      'Confeiteira: mentoria de precificação para confeiteiras iniciantes, que depois vira uma planilha de precificação. ' +
      'Social media: revisão de perfil para colegas que estão começando. ' +
      'Advogada: aula para estudantes ou advogados iniciantes sobre a área dela, conferindo antes as regras da OAB.',
  },
]

const AVALIACAO = ['Alguém se interessou?', 'O que mais trouxe clientes?', 'Você gostou de fazer?', 'O que você mantém no mês 2?']

/**
 * Monta o plano da situação C com as respostas da entrevista.
 * @param resp respostas validadas (situacao 'C', oque_faz, para_quem, formacao, ajudar)
 * @param promptC o prompt único da situação C (T14)
 */
export function montarPlanoC(resp, promptC) {
  const valores = { oque_faz: resp.oque_faz || '[o que você faz]', para_quem: resp.para_quem || '[para quem você vende]' }
  const preencher = (t) => t.replace(/\{(oque_faz|para_quem)\}/g, (_, k) => valores[k])
  const comEtapa5 = resp.formacao === 'sim' && resp.ajudar === 'sim'
  const etapas = (comEtapa5 ? ETAPAS : ETAPAS.slice(0, 4)).map((e) => ({ ...e, tarefas: e.tarefas.map(preencher) }))
  return {
    id: ID_PLANO_C,
    titulo: TITULO_PLANO_C,
    entrega: `O digital para fazer o que você já faz render mais: ${valores.oque_faz}, para ${valores.para_quem}.`,
    motivos: ['você contou que já tem um trabalho ou negócio e quer ganhar mais com ele'],
    avisos: [],
    prompt: promptC,
    plano: {
      opportunity_id: ID_PLANO_C,
      titulo: TITULO_PLANO_C,
      modelo: 'Potencializar o que você já faz',
      etapas,
      aviso_ia: 'A IA faz o rascunho, você faz a entrega. Revise tudo antes de mandar ao cliente, e nunca use a IA para decidir o seu preço.',
      avaliacao: AVALIACAO,
      // A copy aprovada fecha só com as perguntas do dia 30; sem lista de caminhos nem medida de sucesso.
      saidas: [],
      medida_de_sucesso: null,
      conta: false,
      contador: null,
    },
  }
}
