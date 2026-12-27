/**
 * E-mails do produto pago: criar a senha depois da compra e trocar a senha.
 * Mesmo visual curto do e-mail do resultado gratuito (src/email.mjs).
 */

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const TEXTOS = {
  criar: {
    assunto: 'Seu Mapa está liberado: crie sua senha',
    chamada: 'Seu pagamento foi confirmado e o acesso ao Mapa da Renda Extra está liberado por 12 meses.',
    passo: 'Para entrar, crie sua senha pelo botão abaixo. O link vale por 7 dias e só pode ser usado uma vez.',
    botao: 'Criar minha senha',
  },
  trocar: {
    assunto: 'Troque sua senha do Habilidade Monetizada',
    chamada: 'Recebemos um pedido para trocar a senha da sua conta.',
    passo: 'O link vale por 2 horas e só pode ser usado uma vez. Se não foi você, ignore este e-mail: sua senha continua a mesma.',
    botao: 'Criar uma nova senha',
  },
  liberado: {
    assunto: 'Seu acesso ao Mapa foi renovado',
    chamada: 'Seu pagamento foi confirmado e o acesso ao Mapa da Renda Extra está liberado por 12 meses.',
    passo: 'Entre com o mesmo e-mail e a senha que você já criou.',
    botao: 'Entrar no meu caderno',
  },
}

export function montarEmailConta({ tipo, firstName, link }) {
  const t = TEXTOS[tipo]
  const saudacao = firstName ? `Oi, ${esc(firstName)}.` : 'Oi.'
  const html = `<!doctype html>
<html lang="pt-BR"><body style="margin:0;padding:0;background:#f2f1ea">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f1ea">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px">
<tr><td style="padding:32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#171c63">
<p style="margin:0 0 16px">${saudacao}</p>
<p style="margin:0 0 16px">${esc(t.chamada)}</p>
<p style="margin:0 0 24px">${esc(t.passo)}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="background:#171c63;border-radius:8px">
<a href="${esc(link)}" style="display:inline-block;padding:14px 28px;color:#cff033;text-decoration:none;font-weight:600">${esc(t.botao)}</a>
</td></tr></table>
<p style="margin:24px 0 0;font-size:14px;color:#5c6489">Se o botão não abrir, copie este endereço no navegador:<br>${esc(link)}</p>
</td></tr></table>
<p style="margin:16px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:12px;color:#5c6489">Habilidade Monetizada</p>
</td></tr></table>
</body></html>`
  const texto = [firstName ? `Oi, ${firstName}.` : 'Oi.', '', t.chamada, t.passo, '', `${t.botao}:`, link, '', 'Habilidade Monetizada'].join('\n')
  return { assunto: t.assunto, html, texto }
}

/**
 * E-mail curto de texto, no mesmo visual: parágrafos, botões opcionais e um
 * rodapé opcional (o link de sair da lista, na T23). Usado pelo reembolso
 * (T22), pela sequência do quiz e pelo lembrete de compra (T23).
 */
export function montarEmailTexto({ assunto, paragrafos, botoes = [], depois = [], rodape = null }) {
  const fonte = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
  const ps = paragrafos.map((p) => `<p style="margin:0 0 16px">${esc(p)}</p>`).join('\n')
  const bs = botoes.length
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 0"><tr>${botoes
        .map((b, i) => `<td style="${i ? 'padding-left:10px' : ''}"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${i ? '#ffffff;border:2px solid #171c63' : '#171c63'};border-radius:8px"><a href="${esc(b.link)}" style="display:inline-block;padding:12px 22px;color:${i ? '#171c63' : '#cff033'};text-decoration:none;font-weight:600">${esc(b.texto)}</a></td></tr></table></td>`)
        .join('')}</tr></table>`
    : ''
  const pe = rodape ? `<p style="margin:12px 0 0;font-family:${fonte};font-size:12px;color:#5c6489">${esc(rodape.texto)} <a href="${esc(rodape.link)}" style="color:#5c6489">${esc(rodape.rotulo)}</a></p>` : ''
  const html = `<!doctype html>
<html lang="pt-BR"><body style="margin:0;padding:0;background:#f2f1ea">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f1ea">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px">
<tr><td style="padding:32px;font-family:${fonte};font-size:16px;line-height:1.6;color:#171c63">
${ps}
${bs}
${depois.map((p) => `<p style="margin:16px 0 0">${esc(p)}</p>`).join('\n')}
</td></tr></table>
<p style="margin:16px 0 0;font-family:${fonte};font-size:12px;color:#5c6489">Habilidade Monetizada</p>
${pe}
</td></tr></table>
</body></html>`
  const texto = [
    ...paragrafos.flatMap((p) => [p, '']),
    ...botoes.flatMap((b) => [`${b.texto}: ${b.link}`]),
    ...depois.flatMap((p) => ['', p]),
    '',
    'Habilidade Monetizada',
    ...(rodape ? ['', `${rodape.texto} ${rodape.rotulo}: ${rodape.link}`] : []),
  ].join('\n')
  return { assunto, html, texto }
}

/** T22: confirmação do reembolso (copy aprovada em 27/12/2026). */
export function montarEmailReembolso(firstName) {
  return montarEmailTexto({
    assunto: 'Seu reembolso foi feito',
    paragrafos: [
      firstName ? `Oi, ${firstName}.` : 'Oi.',
      'O reembolso do Mapa da Renda Extra foi feito pelo Mercado Pago, na mesma forma de pagamento da compra. O prazo para o valor aparecer depende do seu banco.',
      'O seu acesso ao Mapa foi encerrado.',
      'Obrigada por ter experimentado.',
    ],
  })
}
