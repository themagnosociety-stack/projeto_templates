/**
 * Conta da administradora na área de membros: entra como se tivesse comprado
 * o Mapa, para ver e testar as telas por dentro.
 *
 * - Login: admin@habilidademonetizada.com (só para entrar; não é caixa de e-mail).
 * - A senha não está aqui: só o hash dela (scrypt), o mesmo formato de todas as senhas.
 * - Acesso de cortesia de 12 meses, registrado como compra "cortesia", valor zero,
 *   sem passar pelo Mercado Pago. Renova sozinho quando o servidor sobe.
 * - Para desligar: MAPA_ADMIN=desligado no painel da Hostinger (e reiniciar).
 */

import { novoId } from './seguranca.mjs'

export const EMAIL_ADMIN = 'admin@habilidademonetizada.com'
const HASH_ADMIN = 'scrypt$16384$8$1$0sgHPqkZmrX/GvOJob+FaA==$1nCVhrkz0V+Lr2y1B62MEp5tfTAVref82CogVKgZ+bsE2OWuQQ68znUe5UJz6EFaddcZMafVam73DKy5TvCP9g=='

export async function garantirContaAdmin(db, log = console.log, hash = HASH_ADMIN) {
  const q = (sql, ...a) => db.$queryRawUnsafe(sql, ...a)
  const x = (sql, ...a) => db.$executeRawUnsafe(sql, ...a)
  const agora = new Date()

  if ((process.env.MAPA_ADMIN || '').trim().toLowerCase() === 'desligado') {
    await x("UPDATE paid_purchases SET status = 'revoked', updated_at = ? WHERE provider = 'cortesia' AND email = ? AND status = 'approved'", agora, EMAIL_ADMIN)
    log('conta da administradora desligada (MAPA_ADMIN=desligado).')
    return null
  }

  let user = await db.user.findUnique({ where: { email: EMAIL_ADMIN } })
  if (!user) {
    user = await db.user.create({ data: { email: EMAIL_ADMIN, passwordHash: hash, name: 'Administradora', emailVerifiedAt: agora } })
  } else if (user.passwordHash !== hash) {
    user = await db.user.update({ where: { id: user.id }, data: { passwordHash: hash } })
  }

  const ativa = await q(
    "SELECT id FROM paid_purchases WHERE provider = 'cortesia' AND email = ? AND status = 'approved' AND access_until > ? LIMIT 1",
    EMAIL_ADMIN,
    new Date(agora.getTime() + 30 * 24 * 60 * 60 * 1000),
  )
  if (!ativa.length) {
    const ate = new Date(agora)
    ate.setMonth(ate.getMonth() + 12)
    await x(
      `INSERT INTO paid_purchases (id, email, first_name, user_id, provider, external_reference, status, amount_cents, currency, paid_at, access_until, created_at, updated_at)
       VALUES (?, ?, 'Administradora', ?, 'cortesia', ?, 'approved', 0, 'BRL', ?, ?, ?, ?)`,
      novoId(), EMAIL_ADMIN, user.id, 'cortesia-' + novoId(), agora, ate, agora, agora,
    )
  }
  log('conta da administradora pronta.')
  return user.id
}
