/**
 * T18 · Pixel da Meta e API de Conversões.
 *
 * Fica desligado até a Dai colocar na Hostinger:
 *   META_PIXEL_ID     ID do pixel (só números; é público, vai para o navegador)
 *   META_CAPI_TOKEN   token da API de Conversões (secreto; nunca sai do servidor)
 *   META_TEST_CODE    opcional: código do "Testar eventos" do Gerenciador de Eventos
 *
 * O navegador manda PageView, Lead, ViewContent, InitiateCheckout e Purchase,
 * só depois do "Aceitar" no aviso de cookies (T17). A compra também sai do
 * servidor, pela API de Conversões, com o mesmo event_id do navegador
 * ("compra-<referência>"), para a Meta contar a venda uma vez só. Quem não
 * aceitou os cookies não tem a compra enviada à Meta por nenhum dos dois lados.
 */
import crypto from 'node:crypto'

const VERSAO_API = 'v21.0'
let base = 'https://graph.facebook.com'
/** Só para os testes: aponta para uma Meta simulada. */
export function setMetaBase(url) { base = url }

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')

export function pixelId(env = process.env) {
  const id = String(env.META_PIXEL_ID || '').trim()
  return /^\d{5,20}$/.test(id) ? id : null
}

/** Só nomes de variáveis que faltam, nunca valores. */
export function pendenciasMeta(env = process.env) {
  const f = []
  if (!pixelId(env)) f.push('META_PIXEL_ID')
  if (!String(env.META_CAPI_TOKEN || '').trim()) f.push('META_CAPI_TOKEN')
  return f
}

/** fbc no formato da Meta, a partir do fbclid do link de anúncio. */
export function fbcDoFbclid(fbclid, quando = Date.now()) {
  const v = String(fbclid || '').trim()
  return /^[\w-]{10,255}$/.test(v) ? `fb.1.${quando}.${v}` : null
}

/**
 * No checkout: guarda o que a API de Conversões vai precisar quando o
 * pagamento for aprovado, só se a pessoa aceitou os cookies de medição.
 */
export async function guardarMetaDaCompra(x, purchaseId, req, origem) {
  const m = req.body?.meta
  if (!m || m.consentimento !== true) return false
  const fbp = /^fb\.\d\.\d{10,16}\.\d{1,20}$/.test(String(m.fbp || '')) ? String(m.fbp) : null
  const fbcCookie = /^fb\.\d\.\d{10,16}\.[\w-]{10,255}$/.test(String(m.fbc || '')) ? String(m.fbc) : null
  const fbc = fbcCookie || fbcDoFbclid(origem?.fbclid)
  await x(
    `INSERT INTO paid_meta (purchase_id, consent, fbp, fbc, client_ip, user_agent, created_at) VALUES (?, 1, ?, ?, ?, ?, ?)`,
    purchaseId, fbp, fbc, String(req.ip || '').slice(0, 64) || null, String(req.get('user-agent') || '').slice(0, 400) || null, new Date(),
  )
  return true
}

/**
 * Depois do pagamento aprovado: manda a compra pela API de Conversões.
 * Nunca lança; devolve o que aconteceu ('enviado', 'desligado', 'sem_aceite', 'erro').
 */
export async function enviarCompraParaMeta(q, x, compra, { site } = {}) {
  try {
    const pixel = pixelId()
    const token = String(process.env.META_CAPI_TOKEN || '').trim()
    if (!pixel || !token) return 'desligado'
    const [m] = await q('SELECT * FROM paid_meta WHERE purchase_id = ? LIMIT 1', compra.id)
    if (!m || !Number(m.consent)) return 'sem_aceite'
    if (m.sent_at) return 'enviado'
    const user_data = { em: [sha(String(compra.email).trim().toLowerCase())] }
    if (m.fbp) user_data.fbp = m.fbp
    if (m.fbc) user_data.fbc = m.fbc
    if (m.client_ip) user_data.client_ip_address = m.client_ip
    if (m.user_agent) user_data.client_user_agent = m.user_agent
    const corpo = {
      data: [{
        event_name: 'Purchase',
        event_time: Math.floor(Date.now() / 1000),
        event_id: 'compra-' + compra.external_reference,
        action_source: 'website',
        event_source_url: (site || '') + '/comprar-mapa/',
        user_data,
        custom_data: { value: compra.amount_cents / 100, currency: compra.currency || 'BRL', content_name: 'Mapa da Renda Extra' },
      }],
    }
    const teste = String(process.env.META_TEST_CODE || '').trim()
    if (teste) corpo.test_event_code = teste
    const controle = new AbortController()
    const relogio = setTimeout(() => controle.abort(), 8000)
    let r
    try {
      r = await fetch(`${base}/${VERSAO_API}/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), signal: controle.signal,
      })
    } finally {
      clearTimeout(relogio)
    }
    if (!r.ok) {
      console.error('[meta] a API de Conversões recusou a compra:', r.status)
      return 'erro'
    }
    // Enviado: IP e navegador não ficam guardados depois disso.
    await x('UPDATE paid_meta SET sent_at = ?, client_ip = NULL, user_agent = NULL WHERE purchase_id = ?', new Date(), compra.id)
    return 'enviado'
  } catch (err) {
    console.error('[meta] falha ao enviar a compra:', err.message)
    return 'erro'
  }
}
