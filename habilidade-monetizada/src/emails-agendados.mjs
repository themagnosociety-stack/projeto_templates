/**
 * T23 · E-mails para quem fez o quiz e não comprou, e lembrete de compra não concluída.
 *
 * Sem tabela nova (aprovado em 27/12/2026):
 *   - communication_logs guarda cada envio; a chave de idempotência única
 *     ("seq1:<lead>", "lembrete_compra:<email>") impede o mesmo e-mail duas vezes;
 *   - access_tokens guarda o link de sair da lista (purpose "sair_email1" … "sair_email4");
 *   - paid_origins (T19) liga a compra à campanha do e-mail pelas UTMs.
 *
 * Quem dispara: rodarEmailsAgendados(), chamada pelo servidor a cada 15 minutos.
 *
 * Regras:
 *   - a sequência só vai para quem marcou que aceita receber e-mails
 *     (leads.marketing_opt_in) e conta a partir do e-mail com o link do resultado;
 *   - para no momento em que a pessoa compra; se o servidor ficou fora do ar,
 *     um e-mail que perdeu o dia não sai atrasado depois que o próximo já venceu;
 *   - o lembrete vai uma vez só, para quem começou a compra e não pagou em 2 horas.
 */
import crypto from 'node:crypto'
import { enviar, envioLigado } from './email.mjs'
import { montarEmailTexto } from './pago/emails.mjs'

const HORA = 60 * 60 * 1000
const DIA = 24 * HORA
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')

/** A sequência: dia, nome da campanha (utm_campaign) e o texto. */
export const SEQUENCIA = [
  { n: 1, dias: 1, campanha: 'email1_perfis' },
  { n: 2, dias: 3, campanha: 'email2_quem_somos' },
  { n: 3, dias: 5, campanha: 'email3_duvidas' },
  { n: 4, dias: 7, campanha: 'email4_ultimo' },
]
export const CAMPANHA_LEMBRETE = 'lembrete_compra'

const site = () => (process.env.SITE_URL || '').replace(/\/+$/, '')
const comUtm = (caminho, campanha) => {
  const sep = caminho.includes('?') ? '&' : '?'
  return `${site()}${caminho}${sep}utm_source=email&utm_medium=email&utm_campaign=${campanha}`
}

/** Copy aprovada no Plano HM (T23, 27/12/2026). */
export function textoDaSequencia(n, { nome, p1, p2, trecho, linkResultado, linkMapa }) {
  const oi = nome ? `Oi, ${nome}` : 'Oi'
  const mapa = { texto: 'Conhecer o Mapa', link: linkMapa }
  if (n === 1) {
    return {
      assunto: `${nome ? nome + ', o' : 'O'} que o seu jeito ${p1} + ${p2} faz bem`,
      paragrafos: [
        `${oi}! Ontem você descobriu que o seu jeito combina ${p1} e ${p2}.${trecho ? ' ' + trecho : ''} Essa combinação abre caminhos que não aparecem para quem tem só um dos dois perfis.`,
        'No Mapa da Renda Extra, uma entrevista de uns 8 minutos cruza o seu jeito com o seu tempo e a sua rotina, e mostra por qual renda começar.',
      ],
      botoes: [...(linkResultado ? [{ texto: 'Ver o meu resultado', link: linkResultado }] : []), mapa],
    }
  }
  if (n === 2) {
    return {
      assunto: 'Quem está por trás do Mapa',
      paragrafos: [
        `${oi}. Somos a Mariana e a Daiane. Cada uma de nós trabalha há mais de 8 anos com o digital, vendendo e comunicando pela internet.`,
        'A Daiane é formada em Publicidade e Propaganda e, desde 2018, é gestora, criadora e estrategista de uma marca de produtos digitais; antes disso, vendeu online como afiliada e trabalhou como social media e designer.',
        'A Mariana trabalha com comunicação online desde 2018 e já atendeu dezenas de clientes como social media, designer e estrategista de marcas.',
        'O Mapa nasceu do que a gente via toda semana: gente que sabe fazer muita coisa, mas não sabe por onde começar a cobrar por isso. Por isso ele não entrega uma lista de ideias, e sim uma renda para começar e o passo a passo dos primeiros 30 dias, com as mensagens prontas.',
      ],
      botoes: [mapa],
    }
  }
  if (n === 3) {
    return {
      assunto: 'As três dúvidas que mais ouvimos',
      paragrafos: [
        `${oi}.`,
        '‘Não tenho muito tempo.’ O plano se ajusta às horas que você tem; quem tem até 5 horas por semana recebe tarefas menores.',
        '‘Só tenho celular.’ A entrevista pergunta isso e mostra o que dá para começar com o aparelho que você tem.',
        '‘E se não for para mim?’ Você pode pedir o reembolso em até 7 dias, sem precisar explicar.',
      ],
      botoes: [mapa],
    }
  }
  return {
    assunto: 'Suas rendas continuam guardadas',
    paragrafos: [
      `${oi}. As rendas que combinam com o seu jeito ${p1} + ${p2} continuam com cadeado no seu resultado. Quando quiser ver quais são e por qual começar, o Mapa está aqui.`,
      'Este é o último e-mail desta série.',
    ],
    botoes: [mapa],
  }
}

export function textoDoLembrete({ nome, link }) {
  return {
    assunto: 'Seu Mapa ficou na metade do caminho',
    paragrafos: [
      `${nome ? `Oi, ${nome}` : 'Oi'}. Você começou a compra do Mapa da Renda Extra, mas o pagamento não foi concluído.`,
      'Se foi só uma interrupção, é só continuar por aqui:',
    ],
    botoes: [{ texto: 'Continuar a compra', link }],
    depois: 'Se teve algum problema no pagamento, responda este e-mail que a gente ajuda.',
  }
}

/** Grava o registro antes de mandar: se a chave já existe, não manda. */
async function enviarUmaVez(db, { leadId, quizSessionId = null, tipo, chave, para, email, cabecalhos }) {
  try {
    await db.communicationLog.create({
      data: { leadId, quizSessionId, communicationType: tipo, provider: 'resend', recipient: para, status: 'pending', idempotencyKey: chave },
    })
  } catch {
    return 'ja_enviado'
  }
  try {
    const id = await enviar({ para, assunto: email.assunto, html: email.html, texto: email.texto, cabecalhos })
    await db.communicationLog.update({ where: { idempotencyKey: chave }, data: { status: 'sent', sentAt: new Date(), externalMessageId: id } })
    return 'enviado'
  } catch (err) {
    console.error('[e-mails agendados] falha no envio:', err.message)
    await db.communicationLog.update({ where: { idempotencyKey: chave }, data: { status: 'failed', errorCode: String(err.codigo || 'erro').slice(0, 64), errorMessage: err.message } }).catch(() => {})
    return 'falhou'
  }
}

async function jaComprou(db, email) {
  const l = await db.$queryRawUnsafe(
    "SELECT 1 FROM paid_purchases WHERE email = ? AND status = 'approved' AND provider <> 'cortesia' LIMIT 1",
    email,
  )
  return l.length > 0
}

async function linkDeSair(db, leadId, n) {
  const bruto = crypto.randomBytes(24).toString('hex')
  await db.accessToken.create({
    data: { leadId, purpose: `sair_email${n}`, tokenHash: sha(bruto), status: 'active', expiresAt: new Date(Date.now() + 365 * DIA) },
  })
  return `${site()}/sair/${bruto}`
}

/** A sequência do quiz para um momento (agora). Devolve quantos e-mails saíram. */
export async function rodarSequencia(db, { agora = new Date(), codigoDoResultado, protegerResultado } = {}) {
  // Base de cada lead com aceite: o e-mail com o link do resultado mais recente que saiu.
  const bases = await db.$queryRawUnsafe(
    `SELECT l.id AS lead_id, l.email, l.first_name, c.quiz_session_id, c.sent_at
       FROM leads l
       JOIN communication_logs c ON c.lead_id = l.id AND c.communication_type = 'quiz_result' AND c.status = 'sent'
      WHERE l.marketing_opt_in = 1 AND c.sent_at > ? AND c.sent_at <= ?
        AND c.sent_at = (SELECT MAX(c2.sent_at) FROM communication_logs c2 WHERE c2.lead_id = l.id AND c2.communication_type = 'quiz_result' AND c2.status = 'sent')`,
    new Date(agora.getTime() - 9 * DIA),
    new Date(agora.getTime() - DIA),
  )
  let enviados = 0
  for (const b of bases) {
    const desde = agora.getTime() - new Date(b.sent_at).getTime()
    // O e-mail do dia: o último que já venceu, desde que o seguinte ainda não tenha vencido.
    const passo = [...SEQUENCIA].reverse().find((s) => desde >= s.dias * DIA)
    if (!passo) continue
    const enviadosAntes = await db.communicationLog.findMany({ where: { leadId: b.lead_id, communicationType: { startsWith: 'seq' } }, select: { communicationType: true } })
    if (enviadosAntes.some((e) => Number(e.communicationType.slice(3)) >= passo.n)) continue
    if (await jaComprou(db, b.email)) continue

    let p1 = '', p2 = '', trecho = '', linkResultado = null
    const r = b.quiz_session_id ? await db.quizResult.findUnique({ where: { sessionId: b.quiz_session_id } }) : null
    if (r && protegerResultado) {
      try {
        const snap = await protegerResultado(db, r)
        const pub = snap?.public || {}
        p1 = pub.primary?.name || ''
        p2 = pub.secondary?.name || ''
        trecho = [].concat(pub.combination?.summary || [])[0] || ''
        if (codigoDoResultado) linkResultado = comUtm('/resultado/' + (await codigoDoResultado(db, r.id, b.first_name)), passo.campanha)
      } catch (err) {
        console.error('[e-mails agendados] resultado ilegível para a sequência:', err.message)
      }
    }
    if (!p1 || !p2) continue // sem os perfis, o e-mail não faz sentido

    const sair = await linkDeSair(db, b.lead_id, passo.n)
    const t = textoDaSequencia(passo.n, { nome: b.first_name, p1, p2, trecho, linkResultado, linkMapa: comUtm('/comprar-mapa/', passo.campanha) })
    const email = montarEmailTexto({ ...t, rodape: { texto: 'Você recebe estes e-mails porque aceitou no quiz.', rotulo: 'Sair da lista', link: sair } })
    const res = await enviarUmaVez(db, {
      leadId: b.lead_id, quizSessionId: b.quiz_session_id, tipo: `seq${passo.n}`, chave: `seq${passo.n}:${b.lead_id}`, para: b.email, email,
      cabecalhos: { 'List-Unsubscribe': `<${sair}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    })
    if (res === 'enviado') enviados++
  }
  return enviados
}

/** Lembrete de compra não concluída: um só por pessoa. */
export async function rodarLembretes(db, { agora = new Date() } = {}) {
  const compras = await db.$queryRawUnsafe(
    `SELECT p.id, p.email, p.first_name FROM paid_purchases p
      WHERE p.provider = 'mercadopago' AND p.status IN ('created', 'pending', 'rejected')
        AND p.created_at <= ? AND p.created_at > ?
        AND NOT EXISTS (SELECT 1 FROM paid_purchases a WHERE a.email = p.email AND a.status = 'approved')
      ORDER BY p.created_at`,
    new Date(agora.getTime() - 2 * HORA),
    new Date(agora.getTime() - 3 * DIA),
  )
  let enviados = 0
  const vistos = new Set()
  for (const c of compras) {
    if (vistos.has(c.email)) continue
    vistos.add(c.email)
    const lead = await db.lead.upsert({ where: { email: c.email }, create: { email: c.email, firstName: c.first_name || '' }, update: {} })
    const t = textoDoLembrete({ nome: c.first_name || lead.firstName, link: comUtm('/comprar-mapa/', CAMPANHA_LEMBRETE) })
    const email = montarEmailTexto({ assunto: t.assunto, paragrafos: t.paragrafos, botoes: t.botoes, depois: [t.depois] })
    const res = await enviarUmaVez(db, { leadId: lead.id, tipo: CAMPANHA_LEMBRETE, chave: `lembrete_compra:${sha(c.email)}`, para: c.email, email })
    if (res === 'enviado') enviados++
  }
  return enviados
}

export async function rodarEmailsAgendados(db, opcoes = {}) {
  if (!envioLigado()) return { sequencia: 0, lembretes: 0, desligado: true }
  const sequencia = await rodarSequencia(db, opcoes)
  const lembretes = await rodarLembretes(db, opcoes)
  return { sequencia, lembretes }
}

/**
 * Link de sair da lista: tira o aceite na hora. Serve pelo clique (GET) e
 * pelo botão "cancelar inscrição" do Gmail (POST, List-Unsubscribe-Post).
 */
export async function sairDaLista(db, bruto) {
  if (!/^[0-9a-f]{48}$/.test(String(bruto || ''))) return false
  const t = await db.accessToken.findUnique({ where: { tokenHash: sha(bruto) } })
  if (!t || !t.purpose.startsWith('sair_')) return false
  await db.lead.update({ where: { id: t.leadId }, data: { marketingOptIn: false } })
  if (!t.usedAt) await db.accessToken.update({ where: { id: t.id }, data: { status: 'used', usedAt: new Date() } })
  return true
}
