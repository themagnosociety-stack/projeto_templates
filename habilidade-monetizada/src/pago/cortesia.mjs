/**
 * Conta da administradora na área de membros: entra como se tivesse comprado
 * o Mapa, para ver e testar as telas por dentro.
 *
 * - Login: admin@habilidademonetizada.com (só para entrar; não é caixa de e-mail).
 * - A senha não fica no código (desde 23/12/2026). O servidor cria a conta só se
 *   ela não existir e nunca mexe na senha de uma conta que já existe: trocar a
 *   senha pelo link de trocar senha (área administrativa > pessoa) vale para sempre.
 * - Instalação nova: a senha inicial vem de ADMIN_SENHA_HASH no painel da
 *   Hostinger (a senha já embaralhada, no formato scrypt$..., nunca a senha em
 *   si). Sem a variável, a conta nasce sem senha.
 * - Acesso de cortesia de 12 meses, registrado como compra "cortesia", valor zero,
 *   sem passar pelo Mercado Pago. Renova sozinho quando o servidor sobe.
 * - Para desligar: MAPA_ADMIN=desligado no painel da Hostinger (e reiniciar).
 * - Vem com o resultado do quiz gratuito da Ana de exemplo (Criador + Comunicador).
 */

import crypto from 'node:crypto'
import { novoId } from './seguranca.mjs'
import { carregarConteudoE1, VERSOES_E1, RESULTADO_PADRAO } from '../e1/conteudo.mjs'
import { selecionarE1, montarSnapshotE1 } from '../e1/montagem.mjs'

/**
 * Respostas da conta de administradora dadas antes deste momento são apagadas
 * quando o servidor sobe, para os cards do início aparecerem de novo.
 * Para zerar outra vez, é só trocar a data e publicar.
 */
const ZERAR_ANTES = new Date('2026-11-28T19:47:32Z')

/** Exemplo de resultado do quiz gratuito para a conta de administradora: a Ana, Criador + Comunicador. */
const EXEMPLO = { nome: 'Ana', dominant: 'CRI', secondary: 'COM', pairId: 'PAIR_CRI_COM', combinationId: 'CRI_COM' }

export const EMAIL_ADMIN = 'admin@habilidademonetizada.com'

/** Senha inicial (embaralhada) para uma instalação nova; ignorada se não estiver no formato scrypt. */
const hashInicial = () => {
  const h = String(process.env.ADMIN_SENHA_HASH || '').trim()
  return /^scrypt\$\d+\$\d+\$\d+\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+$/.test(h) ? h : null
}

export async function garantirContaAdmin(db, log = console.log, hash = hashInicial()) {
  const q = (sql, ...a) => db.$queryRawUnsafe(sql, ...a)
  const x = (sql, ...a) => db.$executeRawUnsafe(sql, ...a)
  const agora = new Date()

  if ((process.env.MAPA_ADMIN || '').trim().toLowerCase() === 'desligado') {
    await x("UPDATE paid_purchases SET status = 'revoked', updated_at = ? WHERE provider = 'cortesia' AND email = ? AND status = 'approved'", agora, EMAIL_ADMIN)
    log('conta da administradora desligada (MAPA_ADMIN=desligado).')
    return null
  }

  let user = await db.user.findUnique({ where: { email: EMAIL_ADMIN } })
  // Só cria. A senha de uma conta que já existe nunca é tocada aqui.
  if (!user) {
    user = await db.user.create({ data: { email: EMAIL_ADMIN, passwordHash: hash || null, name: 'Administradora', emailVerifiedAt: agora } })
    if (!hash) log('conta da administradora criada sem senha: defina ADMIN_SENHA_HASH ou gere um link de senha.')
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
  await dadosDeExemplo(db, user)
  log('conta da administradora pronta.')
  return user.id
}

/** Nome, resultado do quiz gratuito da Ana e respostas zeradas (uma vez, ver ZERAR_ANTES). */
async function dadosDeExemplo(db, user) {
  const x = (sql, ...a) => db.$executeRawUnsafe(sql, ...a)
  if (user.name !== EXEMPLO.nome) await db.user.update({ where: { id: user.id }, data: { name: EXEMPLO.nome } })

  const lead = await db.lead.upsert({
    where: { email: EMAIL_ADMIN },
    create: { email: EMAIL_ADMIN, firstName: EXEMPLO.nome },
    update: {},
  })
  const temResultado = await db.quizResult.findFirst({ where: { session: { leadId: lead.id }, technicalTie: false } })
  if (!temResultado) {
    const conteudo = carregarConteudoE1(VERSOES_E1[RESULTADO_PADRAO])
    const ids = selecionarE1(conteudo, EXEMPLO)
    const snap = montarSnapshotE1(conteudo, RESULTADO_PADRAO, EXEMPLO, ids)
    const agora = new Date()
    const sessao = await db.quizSession.create({
      data: { sessionId: crypto.randomUUID(), quizVersion: 'HM_QUIZ_V2_21_PILOT', status: 'completed', answerCount: 21, completedAt: agora, leadId: lead.id },
    })
    await db.quizResult.create({
      data: {
        sessionId: sessao.id,
        quizVersion: 'HM_QUIZ_V2_21_PILOT',
        profileScores: { exemplo: true },
        evidenceCounts: { exemplo: true },
        dominantProfile: EXEMPLO.dominant,
        secondaryProfile: EXEMPLO.secondary,
        pairId: EXEMPLO.pairId,
        combinationId: EXEMPLO.combinationId,
        resultVersion: RESULTADO_PADRAO,
        contentVersion: snap.content_version,
        selectionVersion: snap.selection_version,
        resultSnapshot: JSON.stringify(snap),
        snapshotAt: agora,
      },
    })
  }

  // Zera o que a conta respondeu antes de ZERAR_ANTES: diagnósticos, progresso dos planos e como prefere ser chamada.
  await x(
    'DELETE FROM paid_plan_progress WHERE diagnostic_id IN (SELECT id FROM paid_diagnostics WHERE user_id = ? AND created_at < ?)',
    user.id,
    ZERAR_ANTES,
  )
  await x('DELETE FROM paid_diagnostics WHERE user_id = ? AND created_at < ?', user.id, ZERAR_ANTES)
  await x('DELETE FROM paid_user_settings WHERE user_id = ? AND updated_at < ?', user.id, ZERAR_ANTES)
}
