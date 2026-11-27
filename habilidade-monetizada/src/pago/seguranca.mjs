/**
 * Senha, sessão por cookie e limite de tentativas do produto pago.
 *
 * - Senha com scrypt (embutido no Node), sal aleatório por pessoa. O banco
 *   guarda só "scrypt$N$r$p$sal$hash"; a senha em si nunca é gravada.
 * - Sessão: o cookie leva um token aleatório; o banco guarda só o hash.
 *   HttpOnly (o JavaScript da página não lê), SameSite=Lax e Secure em https.
 * - Links de criar e trocar senha: token aleatório, uso único, com prazo.
 */

import crypto from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(crypto.scrypt)
const N = 16384
const R = 8
const P = 1
const TAMANHO = 64

export const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')
export const novoToken = () => crypto.randomBytes(32).toString('hex')
export const novoId = () => crypto.randomUUID()

export const SENHA_MIN = 8
export const SENHA_MAX = 200

export async function gerarHashSenha(senha) {
  const sal = crypto.randomBytes(16)
  const hash = await scrypt(senha.normalize('NFKC'), sal, TAMANHO, { N, r: R, p: P })
  return `scrypt$${N}$${R}$${P}$${sal.toString('base64')}$${hash.toString('base64')}`
}

/** Hash de mentira, para quem tenta um e-mail que não existe levar o mesmo tempo. */
let hashFalso = null

export async function conferirSenha(senha, guardado) {
  if (!guardado) {
    hashFalso ||= await gerarHashSenha('senha-que-nao-existe')
    await conferirSenha(senha, hashFalso)
    return false
  }
  const partes = String(guardado).split('$')
  if (partes.length !== 6 || partes[0] !== 'scrypt') return false
  const [, n, r, p, salB64, hashB64] = partes
  const esperado = Buffer.from(hashB64, 'base64')
  const calculado = await scrypt(String(senha).normalize('NFKC'), Buffer.from(salB64, 'base64'), esperado.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  })
  return crypto.timingSafeEqual(esperado, calculado)
}

// ------------------------------------------------------------------ cookie

export const COOKIE = 'hm_conta'
export const DIAS_SESSAO = 30

export function lerCookie(req, nome = COOKIE) {
  const bruto = req.headers.cookie || ''
  for (const parte of bruto.split(';')) {
    const i = parte.indexOf('=')
    if (i < 0) continue
    if (parte.slice(0, i).trim() === nome) {
      try {
        return decodeURIComponent(parte.slice(i + 1).trim())
      } catch {
        return null
      }
    }
  }
  return null
}

function seguro() {
  return /^https:/i.test(process.env.SITE_URL || '')
}

export function gravarCookie(res, token, dias = DIAS_SESSAO) {
  const partes = [
    `${COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${dias * 24 * 60 * 60}`,
  ]
  if (seguro()) partes.push('Secure')
  res.append('Set-Cookie', partes.join('; '))
}

export function apagarCookie(res) {
  const partes = [`${COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0']
  if (seguro()) partes.push('Secure')
  res.append('Set-Cookie', partes.join('; '))
}

/**
 * Pedidos que mudam alguma coisa precisam vir do próprio site. O cookie já é
 * SameSite=Lax e a API só aceita JSON, mas conferir a origem fecha a porta de
 * vez para formulários de outros sites.
 */
export function origemPermitida(req) {
  const origem = req.headers.origin
  if (!origem) return true
  const site = (process.env.SITE_URL || '').replace(/\/+$/, '')
  if (site && origem === site) return true
  const host = req.headers.host
  return Boolean(host) && (origem === `https://${host}` || origem === `http://${host}`)
}
