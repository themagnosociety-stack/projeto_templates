/**
 * Link pessoal do resultado (09/12/2026).
 *
 * Cada resultado com perfis tem um endereço próprio e permanente, com o
 * primeiro nome: /resultado/jose-k7m2qa. Quem tem o link vê o resultado
 * (primeiro nome, perfis, habilidades e rendas), nunca o e-mail. O código
 * tem uma parte aleatória, então não dá para adivinhar o link de ninguém.
 *
 * Desde 10/12/2026 a parte aleatória tem 12 caracteres (60 bits). Os links de
 * 6 caracteres criados antes continuam abrindo.
 */

import crypto from 'node:crypto'

const LETRAS = 'abcdefghijkmnpqrstuvwxyz23456789'
/** Nome, hífen e a parte aleatória: 12 caracteres (ou 6, nos links antigos). */
export const CODIGO = /^[a-z0-9]{1,24}-(?:[a-z0-9]{6}|[a-z0-9]{12})$/

/** "José Maria" → "jose" (só o primeiro nome, sem acento). */
export function slugDoNome(nome) {
  const primeiro = String(nome || '').trim().split(/\s+/)[0] || ''
  const s = primeiro
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 24)
  return s || 'resultado'
}

function aleatorio(n = 12) {
  const b = crypto.randomBytes(n)
  let out = ''
  for (let i = 0; i < n; i++) out += LETRAS[b[i] % LETRAS.length]
  return out
}

/** Devolve o código do resultado, criando na primeira vez. */
export async function codigoDoResultado(db, resultId, nome) {
  const [ja] = await db.$queryRawUnsafe('SELECT code FROM result_shares WHERE quiz_result_id = ? LIMIT 1', resultId)
  if (ja) return ja.code
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const code = `${slugDoNome(nome)}-${aleatorio()}`
    try {
      await db.$executeRawUnsafe('INSERT INTO result_shares (code, quiz_result_id) VALUES (?, ?)', code, resultId)
      return code
    } catch (err) {
      // Outro pedido criou o link do mesmo resultado ao mesmo tempo: usa o dele.
      const [outro] = await db.$queryRawUnsafe('SELECT code FROM result_shares WHERE quiz_result_id = ? LIMIT 1', resultId)
      if (outro) return outro.code
      if (tentativa === 4) throw err
    }
  }
  return null
}

/** O resultado de um código, ou null. */
export async function resultadoDoCodigo(db, code) {
  if (!CODIGO.test(String(code || ''))) return null
  const [l] = await db.$queryRawUnsafe('SELECT quiz_result_id AS id FROM result_shares WHERE code = ? LIMIT 1', code)
  return l ? db.quizResult.findUnique({ where: { id: l.id } }) : null
}
