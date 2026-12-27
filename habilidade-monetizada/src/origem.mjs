/**
 * T19 · Origem do lead até a compra.
 *
 * As colunas utm_* das sessões do quiz já existiam; utm_content e utm_term
 * passam a ser preenchidas. O fbclid e a origem de cada compra ficam na tabela
 * nova paid_origins (só acréscimo, criada em src/pago/estrutura.mjs):
 *   kind = 'quiz'   ref_id = quiz_sessions.id (só quando veio fbclid)
 *   kind = 'compra' ref_id = paid_purchases.id
 */
import crypto from 'node:crypto'

export const CAMPOS_ORIGEM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid']

/** Só os 6 campos, como texto limpo e curto; null quando não veio nada. */
export function limparOrigem(bruto) {
  if (!bruto || typeof bruto !== 'object') return null
  const o = {}
  let tem = false
  for (const c of CAMPOS_ORIGEM) {
    const v = typeof bruto[c] === 'string' ? bruto[c].replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, c === 'fbclid' ? 255 : 120) : ''
    o[c] = v || null
    if (v) tem = true
  }
  return tem ? o : null
}

export async function gravarOrigem(x, kind, refId, origem) {
  const o = limparOrigem(origem)
  if (!o) return false
  await x(
    `INSERT INTO paid_origins (id, kind, ref_id, utm_source, utm_medium, utm_campaign, utm_content, utm_term, fbclid, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    crypto.randomUUID(), kind, refId, o.utm_source, o.utm_medium, o.utm_campaign, o.utm_content, o.utm_term, o.fbclid, new Date(),
  )
  return true
}

/**
 * Origem de uma compra: a que o navegador mandou no checkout; se não veio
 * nenhuma, a da sessão do quiz que a pessoa provou ser dela (T01).
 */
export async function origemDaCompra(q, corpo, quizResultId) {
  const doNavegador = limparOrigem(corpo?.origem)
  if (doNavegador) return doNavegador
  if (!quizResultId) return null
  const [s] = await q(
    `SELECT s.id, s.utm_source, s.utm_medium, s.utm_campaign, s.utm_content, s.utm_term
       FROM quiz_results r JOIN quiz_sessions s ON s.id = r.session_id WHERE r.id = ?`,
    quizResultId,
  )
  if (!s) return null
  const [f] = await q("SELECT fbclid FROM paid_origins WHERE kind = 'quiz' AND ref_id = ? LIMIT 1", s.id)
  return limparOrigem({ ...s, fbclid: f?.fbclid || '' })
}
