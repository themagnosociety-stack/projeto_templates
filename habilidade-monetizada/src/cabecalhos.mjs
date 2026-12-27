/**
 * T05 · Cabeçalhos de segurança em todas as respostas.
 *
 * A regra de conteúdo (CSP) libera só o que o site usa:
 *   - fontes do Google (fonts.googleapis.com e fonts.gstatic.com);
 *   - pixel da Meta (connect.facebook.net carrega; *.facebook.com recebe os eventos);
 * O Mercado Pago não precisa de liberação: a compra abre na página dele
 * (o navegador vai para o link do checkout), não dentro do nosso site.
 * Estilos inline continuam liberados porque as telas usam o atributo style.
 */
export const CSP = [
  "default-src 'self'",
  "script-src 'self' https://connect.facebook.net",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https://www.facebook.com https://*.facebook.com",
  "connect-src 'self' https://www.facebook.com https://*.facebook.com https://connect.facebook.net",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

export function cabecalhosDeSeguranca(req, res, next) {
  res.set('Content-Security-Policy', CSP)
  res.set('X-Content-Type-Options', 'nosniff')
  res.set('X-Frame-Options', 'DENY')
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()')
  res.set('Cross-Origin-Opener-Policy', 'same-origin')
  // HTTPS por 180 dias, só quando a conexão chegou por https (atrás do proxy da Hostinger).
  if (req.secure) res.set('Strict-Transport-Security', 'max-age=15552000')
  next()
}
