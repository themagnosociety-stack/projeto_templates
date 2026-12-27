/**
 * Plano de 30 dias a partir da versão HM_MAPA_V2 (T16) e prompt da IA (T14).
 *
 * Cada tarefa traz quanto tempo leva e como saber que terminou. A etapa 4 tem
 * duas rodadas de mensagens (20 ou 30 no total), as respostas prontas da ficha
 * e a regra do plano B. Se a soma de uma etapa passar das horas que a pessoa
 * declarou, o plano avisa e marca o que é principal.
 */

import { carregarConteudoPago } from './conteudo.mjs'

const HORAS_SEMANA = { 'até 5': 5, '5 a 10': 5, '10 a 20': 10, 'mais de 20': 20 }
const DIAS_ETAPA = [5, 5, 5, 8, 7]

const minuscula = (s) => {
  if (!s) return s
  const dois = s.slice(0, 2)
  return dois === dois.toUpperCase() && dois !== dois.toLowerCase() ? s : s.charAt(0).toLowerCase() + s.slice(1)
}
const semPonto = (s) => String(s || '').replace(/[.\s]+$/, '')

/** "1" vira "1 ajuste", "1 por vídeo" vira "1 ajuste por vídeo"; sem número, o que está no pacote. */
function textoAjustes(a) {
  const m = /^(\d+)(.*)$/.exec(String(a || '').trim())
  if (!m) return 'o que está no pacote'
  const n = Number(m[1])
  return `${n} ${n === 1 ? 'ajuste' : 'ajustes'}${m[2]}`
}

function textoPreco(C, f, r, jaFaz) {
  const T = C.planos.preco
  if (r.remuneracao === 'comissão') return T.comissao
  if (!f.faixa) return r.modelo_plano === 'produto_digital' ? T.produto_pesquisa : T.pesquisa
  return (jaFaz ? T.faixa_ja_faz : T.faixa_comecando).replace('{faixa}', f.faixa)
}

/**
 * @param id renda
 * @param perfil { horas, a_vontade, ja_faz }
 */
export function montarPlanoV2(id, perfil = {}, versao) {
  const C = carregarConteudoPago(versao)
  const r = C.rendas.get(id)
  const f = C.planos.fichas[id]
  if (!r || !f) return null
  const modelo = C.planos.modelos[r.modelo_plano]
  const poucas = perfil.horas === 'até 5'
  const rodada = poucas ? 10 : 15
  const valores = {
    comecar: semPonto(f.comecar),
    limite: semPonto(minuscula(r.scope_limit)),
    ferramenta: semPonto(f.ferramenta),
    pacote: semPonto(minuscula(f.pacote)),
    preco: textoPreco(C, f, r, perfil.ja_faz),
    manda: semPonto(minuscula(f.manda)),
    prazo: semPonto(minuscula(f.prazo)),
    ajustes: textoAjustes(f.ajustes),
    amostras: semPonto(poucas ? f.amostras.replace(/\b(3|4|5)\b/, '2') : f.amostras),
    onde: semPonto(minuscula(r.channels)),
    publico: semPonto(f.publico),
    rodada: String(rodada),
    total: String(rodada * 2),
  }
  const preencher = (t) => t.replace(/\{(\w+)\}/g, (m, k) => (k in valores ? valores[k] : m))
  const tarefa = (x) => ({ texto: preencher(x.t), tempo: x.tempo, pronto: preencher(x.pronto), principal: x.p !== false, min: x.min })

  const nomes = modelo.nomes_etapas || C.planos.etapas
  const orcamento = (HORAS_SEMANA[perfil.horas] || 5) * 60
  const etapas = nomes.map(([nome, dias], i) => {
    const base = modelo.etapas[i].map(tarefa)
    // Etapa 1: o tutorial da ferramenta da ficha (T16, Parte 3), menos no plano de plataforma, que já tem o dele.
    if (i === 0 && r.modelo_plano !== 'plataforma') {
      base.push({
        texto: `Aprenda o básico de ${valores.ferramenta}. Reserve de 2 a 3 horas: assista a um tutorial gratuito e refaça o exemplo do vídeo antes de criar suas amostras.`,
        tempo: '2 a 3 horas', pronto: 'você tiver refeito o exemplo do vídeo.', principal: true, min: 120,
      })
    }
    if (i === 3 && r.modelo_plano !== 'plataforma' && !(perfil.a_vontade || []).includes('oferecer')) {
      base.unshift({ texto: 'Comece pelas pessoas que você já conhece: é mais fácil, e conhecidos indicam para outros.', tempo: '5 min', pronto: 'você tiver a lista das primeiras pessoas.', principal: true, min: 5 })
    }
    const soma = base.reduce((n, t) => n + t.min, 0)
    const cheia = soma > (orcamento * DIAS_ETAPA[i]) / 7
    return { nome, dias, tarefas: base.map(({ min, ...t }) => t), ...(cheia ? { aviso: C.planos.semana_cheia } : {}) }
  })

  const comMensagens = r.modelo_plano !== 'plataforma'
  return {
    opportunity_id: id,
    titulo: r.title,
    modelo: modelo.nome,
    etapas,
    aviso_ia: C.planos.aviso_ia,
    preco: f.faixa || null,
    pesquisa_preco: !f.faixa && !['comissão', 'plataforma'].includes(r.remuneracao),
    conta: !['comissão', 'plataforma'].includes(r.remuneracao),
    contador: comMensagens ? 'mensagens enviadas e respostas recebidas' : modelo.contador,
    mensagem: comMensagens ? f.mensagem : null,
    respostas: comMensagens ? f.respostas : {},
    plano_b: comMensagens ? C.planos.plano_b : null,
    pacote_menor: f.pacote_menor,
    avaliacao: modelo.avaliacao || C.planos.avaliacao,
    saidas: C.planos.saidas,
    medida_de_sucesso: C.planos.medida_de_sucesso,
  }
}

// ---------------------------------------------------------------- prompt da IA (T14)

const SITUACAO = {
  A: 'Busco uma renda extra, sem largar o que faço hoje.',
  B: 'Quero começar algo meu que possa virar um negócio.',
  C: 'Já tenho um trabalho ou negócio e quero ganhar mais com ele.',
}
const APARELHO = { celular: 'só o celular', celular_computador: 'celular e computador', computador_as_vezes: 'o celular e, às vezes, um computador' }
const HORAS = { 'até 5': 'até 5 horas', '5 a 10': 'de 5 a 10 horas', '10 a 20': 'de 10 a 20 horas', 'mais de 20': 'mais de 20 horas' }

/** Junta as frases que têm todos os dados; as que ficariam com campo vazio saem (regra da T14). */
const frases = (...l) => l.filter(Boolean).join(' ')

export const INSTRUCAO_PROMPT =
  'Abra o ChatGPT, o Gemini ou a IA que você preferir, cole o texto e envie. Use sempre a mesma conversa durante os 30 dias. ' +
  'Se precisar começar outra, ou se a IA começar a sugerir preço, prometer resultado ou fugir do plano, cole o prompt de novo e diga em que dia você está.'

/**
 * Prompt das situações A e B. Nunca leva nome, e-mail ou telefone.
 * @param d { perfis: [nome1, nome2], horas, aparelho, situacao, ja_faz, renda }
 */
export function promptAB(d, versao) {
  const C = carregarConteudoPago(versao)
  const r = C.rendas.get(d.renda)
  const f = C.planos.fichas[d.renda]
  if (!r || !f) return null
  const [p1, p2] = d.perfis || []
  const sobre = frases(
    p1 && p2 ? `meus perfis são ${p1} e ${p2}.` : null,
    HORAS[d.horas] && APARELHO[d.aparelho] ? `Tenho ${HORAS[d.horas]} por semana e uso ${APARELHO[d.aparelho]}.` : null,
    SITUACAO[d.situacao] || null,
    d.ja_faz ? 'Já fiz isso por dinheiro.' : 'Estou começando do zero.',
  )
  const renda = frases(
    `${semPonto(r.title)}.`,
    `Pacote: ${semPonto(minuscula(f.pacote))}.`,
    `Público: ${semPonto(f.publico)}.`,
    `Onde oferecer: ${semPonto(minuscula(r.channels))}.`,
    `Como a IA ajuda nesta renda: ${f.ia}`,
  )
  return [
    'Você vai me acompanhar por 30 dias para eu começar uma renda extra com o que já sei fazer. Fiz o Mapa da Renda Extra do Habilidade Monetizada e vou seguir o plano dele.',
    `Sobre mim: ${sobre}`,
    `A renda que escolhi: ${renda}`,
    'O plano, e como você me ajuda em cada etapa:',
    '- Preparar (dias 1 a 5): me ajude a entender o que vem incluído nesse serviço e as dúvidas de quem contrata. Se eu precisar aprender uma ferramenta, me diga o básico que basta para começar.',
    '- Montar a oferta (dias 6 a 10): me ajude a descrever o pacote e a escrever o combinado, com o prazo, os ajustes incluídos e metade do pagamento antes e metade na entrega.',
    '- Provar que sei (dias 11 a 15): invente negócios fictícios para eu criar amostras e me dê retorno sincero sobre elas.',
    '- Mostrar para o mundo (dias 16 a 23): vou mandar mensagens em duas rodadas. Me ajude a adaptar a mensagem para cada pessoa, a escrever a segunda mensagem para quem não respondeu e a responder “quanto custa?”, “vou pensar” e “está caro”.',
    '- Primeira validação (dias 24 a 30): me ajude a fazer a primeira entrega e, no dia 30, a responder: alguém se interessou? Quanto tempo levou cada entrega? Gostei de fazer? Pediram de novo ou me indicaram? Depois, me ajude a decidir se continuo, ajusto ou troco de renda.',
    'Regras:',
    '- Uma tarefa e uma pergunta por vez.',
    '- Tudo o que você escrever é rascunho: curto, em linguagem simples, e mensagens com no máximo 4 linhas. Eu reviso antes de usar.',
    '- Não sugira preços. O meu preço vem do Mapa e da minha pesquisa.',
    '- Não prometa quanto vou ganhar nem quantos clientes vou ter.',
    '- Se até o dia 23 ninguém responder, me ajude a mudar uma coisa só: o público, o canal ou a mensagem, e a mandar uma nova rodada.',
    'Comece me perguntando em que dia do plano eu estou.',
  ].join('\n')
}

/** Prompt da situação C (já tem um trabalho e quer potencializar, T15). */
export function promptC(d) {
  const [p1, p2] = d.perfis || []
  const sobre = frases(
    d.oque_faz && d.para_quem ? `trabalho com ${semPonto(d.oque_faz)} e atendo principalmente ${semPonto(d.para_quem)}.` : null,
    p1 && p2 ? `Meus perfis são ${p1} e ${p2}.` : null,
    HORAS[d.horas] && APARELHO[d.aparelho] ? `Tenho ${HORAS[d.horas]} por semana para isso e uso ${APARELHO[d.aparelho]}.` : null,
  )
  return [
    'Você vai me acompanhar por 30 dias para eu levar para a internet o trabalho que já faço. Fiz o Mapa da Renda Extra do Habilidade Monetizada e vou seguir o plano dele.',
    `Sobre mim: ${sobre}`,
    'O plano, e como você me ajuda em cada etapa:',
    '- Clareza (dias 1 a 5): me ajude a escrever uma frase que diz o que eu faço, para quem e por que comprar de mim, e uma bio de Instagram de até 150 caracteres, usando o que meus clientes dizem e as perguntas que eles mais fazem.',
    '- Presença digital básica (dias 6 a 10): me ajude a montar o Instagram profissional, o perfil da empresa no Google e o WhatsApp Business, e a escrever respostas rápidas para as perguntas mais comuns, com no máximo 3 linhas cada.',
    '- Mostrar o trabalho (dias 11 a 15): me ajude a montar um calendário de 3 posts por semana (bastidor, resultado, dúvida respondida e depoimento), com a ideia, uma legenda de até 5 linhas e o que fotografar ou filmar, e a pedir depoimentos para clientes.',
    '- Vender mais pela internet (dias 16 a 23): me ajude a organizar o que vendo em até 3 ofertas claras e a escrever uma mensagem para clientes antigos contando as novidades e pedindo indicação, sem parecer insistente.',
    '- Ganhar com o que eu sei (dias 24 a 30): me ajude a escolher um serviço de conhecimento para testar com 5 pessoas que já me conhecem (mentoria, revisão, consultoria rápida ou aula) e a escrever a oferta. No dia 30, me ajude a avaliar: alguém se interessou? O que mais trouxe clientes? Gostei de fazer? O que mantenho no mês 2?',
    'Regras:',
    '- Uma tarefa e uma pergunta por vez.',
    '- Tudo o que você escrever é rascunho, curto e em linguagem simples. Eu reviso antes de usar.',
    '- Não sugira preços (uso os meus) e não prometa resultados, ganhos ou número de clientes.',
    '- Se a minha profissão tem conselho (OAB, medicina, odontologia, psicologia, nutrição e outros), siga as regras de publicidade dele: cuidado com fotos de antes e depois, preços em anúncio e promessas de resultado.',
    'Comece me perguntando em que dia do plano eu estou.',
  ].join('\n')
}
