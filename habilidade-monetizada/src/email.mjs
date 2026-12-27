/**
 * Envio de e-mail pelo Resend.
 *
 * Fala com a API por HTTP direto, sem biblioteca: é uma requisição só, e cada
 * dependência a mais é uma superfície a mais para manter e atualizar.
 *
 * Fica desligado enquanto RESEND_API_KEY estiver vazia. O quiz funciona
 * igual — só não envia nada. Assim dá para publicar antes de ter a chave.
 */

const API_PADRAO = 'https://api.resend.com/emails'
const TIMEOUT_MS = 10_000

/** Para onde as mensagens vão. Trocado só pelos testes. */
let endereco = API_PADRAO

/**
 * Aponta o envio para outro endereço. Existe para os testes conseguirem
 * conferir o que sai daqui sem mandar e-mail de verdade. Passar null volta
 * ao endereço do Resend.
 */
export function setResendEndpoint(url) {
  endereco = url || API_PADRAO
}

/** O envio está configurado? */
export function envioLigado() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM_ADDRESS)
}

function remetente() {
  const nome = process.env.EMAIL_FROM_NAME || 'Habilidade Monetizada'
  return `${nome} <${process.env.EMAIL_FROM_ADDRESS}>`
}

/**
 * Manda um e-mail. Devolve o identificador que o Resend deu à mensagem.
 * Lança erro se a API recusar — quem chama decide o que fazer com isso.
 */
export async function enviar({ para, assunto, html, texto, cabecalhos }) {
  const controle = new AbortController()
  const relogio = setTimeout(() => controle.abort(), TIMEOUT_MS)

  try {
    const r = await fetch(endereco, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: remetente(),
        to: [para],
        subject: assunto,
        html,
        text: texto,
        ...(cabecalhos ? { headers: cabecalhos } : {}),
      }),
      signal: controle.signal,
    })

    const corpo = await r.json().catch(() => ({}))
    if (!r.ok) {
      const detalhe = corpo?.message || corpo?.error || `HTTP ${r.status}`
      const erro = new Error(`Resend recusou o envio: ${detalhe}`)
      erro.codigo = corpo?.name || String(r.status)
      throw erro
    }

    return corpo.id || null
  } finally {
    clearTimeout(relogio)
  }
}

/** Escapa texto que vai para dentro do HTML do e-mail. */
const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/**
 * Monta o e-mail do resultado: resumo curto e um botão para a página.
 *
 * Curto de propósito. E-mail comprido e cheio de imagem tem mais chance de
 * cair em promoções, e a página do site mostra o resultado inteiro melhor do
 * que qualquer caixa de entrada mostraria.
 *
 * Nada aqui reescreve conteúdo de metodologia: os nomes dos perfis e o título
 * da combinação saem do banco como estão cadastrados.
 */
export function montarResultado({
  firstName,
  dominante,
  complementar,
  tituloCombinacao,
  link,
  // O resultado novo (E1) chama os perfis de principal e secundário (doc 09).
  rotulos = { dominante: 'dominante', complementar: 'complementar' },
}) {
  const nome = firstName ? esc(firstName) : ''
  const saudacao = nome ? `Oi, ${nome}.` : 'Oi.'

  const empateTecnico = !dominante || !complementar

  const assunto = empateTecnico
    ? 'Seu resultado do Habilidade Monetizada'
    : `Seu resultado: ${dominante} + ${complementar}`

  const chamada = empateTecnico
    ? 'Seu resultado ficou pronto.'
    : `Seu perfil ${rotulos.dominante} é <strong>${esc(dominante)}</strong>, e o ${rotulos.complementar} é <strong>${esc(complementar)}</strong>.`

  const linha = tituloCombinacao ? `<p style="margin:0 0 24px">${esc(tituloCombinacao)}</p>` : ''

  const html = `<!doctype html>
<html lang="pt-BR"><body style="margin:0;padding:0;background:#f2f1ea">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f1ea">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px">
<tr><td style="padding:32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#171c63">
<p style="margin:0 0 16px">${saudacao}</p>
<p style="margin:0 0 16px">${chamada}</p>
${linha}
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="background:#171c63;border-radius:8px">
<a href="${esc(link)}" style="display:inline-block;padding:14px 28px;color:#cff033;text-decoration:none;font-weight:600">Ver meu resultado completo</a>
</td></tr></table>
<p style="margin:24px 0 0;font-size:14px;color:#5c6489">Se o botão não abrir, copie este endereço no navegador:<br>${esc(link)}</p>
</td></tr></table>
<p style="margin:16px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:12px;color:#5c6489">Habilidade Monetizada</p>
</td></tr></table>
</body></html>`

  const texto = [
    saudacao,
    '',
    empateTecnico
      ? 'Seu resultado ficou pronto.'
      : `Seu perfil ${rotulos.dominante} é ${dominante}, e o ${rotulos.complementar} é ${complementar}.`,
    tituloCombinacao || '',
    '',
    'Ver seu resultado completo:',
    link,
    '',
    'Habilidade Monetizada',
  ]
    .filter((l) => l !== null)
    .join('\n')

  return { assunto, html, texto }
}
