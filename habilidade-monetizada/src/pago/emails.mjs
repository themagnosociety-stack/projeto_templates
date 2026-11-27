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
    chamada: 'Seu pagamento foi confirmado e o acesso ao Mapa de Habilidades Monetizáveis está liberado por 12 meses.',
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
    chamada: 'Seu pagamento foi confirmado e o acesso ao Mapa de Habilidades Monetizáveis está liberado por 12 meses.',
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
