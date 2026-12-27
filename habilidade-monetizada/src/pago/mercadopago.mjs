/**
 * Cobrança pelo Mercado Pago (Checkout Pro): pagamento único, 12 meses de acesso.
 *
 * Configuração, toda pelo painel da Hostinger (nunca no código nem no chat):
 *   VENDAS_MAPA=abertas      abre as vendas. Sem ela, o site segue com a lista de espera.
 *   MAPA_PRECO=47,00         preço em reais.
 *   MP_ACCESS_TOKEN          credencial de produção do Mercado Pago (Access Token).
 *   MP_WEBHOOK_SECRET        assinatura secreta das notificações (Webhooks).
 *   SITE_URL                 endereço do site, para os links de volta e o aviso.
 *
 * Como a liberação acontece:
 *   1. /api/mapa/checkout grava a compra como "created" e pede ao Mercado Pago
 *      uma página de pagamento com a nossa referência (external_reference).
 *   2. O Mercado Pago avisa em /api/pagamentos/mercadopago. O aviso só vale se
 *      a assinatura (x-signature) conferir com MP_WEBHOOK_SECRET.
 *   3. Mesmo com o aviso assinado, o servidor consulta o pagamento direto na API
 *      e só libera se estiver aprovado, com o valor e a moeda da compra.
 *   A volta do navegador (back_url) nunca libera nada: só mostra o status.
 */

import { guardarMetaDaCompra, enviarCompraParaMeta } from './meta.mjs'
import { gravarOrigem, origemDaCompra } from '../origem.mjs'
import crypto from 'node:crypto'
import { Router } from 'express'

import { novoId, origemPermitida } from './seguranca.mjs'
import { normalizarEmail, emailValido } from './conta.mjs'
import { criarLimite, barrarPorLimite } from '../limite.mjs'

/** Limites do checkout (T03): por IP bem folgado (celular divide IP), por e-mail mais curto. */
export const limitesCheckout = {
  ip: criarLimite({ maximo: 30, janelaMs: 15 * 60 * 1000 }),
  email: criarLimite({ maximo: 10, janelaMs: 60 * 60 * 1000 }),
}

const API_PADRAO = 'https://api.mercadopago.com'
let api = API_PADRAO
/** Só para os testes: aponta para um Mercado Pago simulado. */
export function setMercadoPagoBase(url) {
  api = url || API_PADRAO
}

const MESES_DE_ACESSO = 12
const TIMEOUT_MS = 15_000
const siteUrl = () => (process.env.SITE_URL || '').replace(/\/+$/, '')

export const vendasAbertas = () => (process.env.VENDAS_MAPA || '').trim().toLowerCase() === 'abertas'

/** "47", "47,00", "47.9", "1.297,00" → centavos. Inválido → null. */
export function precoEmCentavos(bruto = process.env.MAPA_PRECO) {
  let s = String(bruto ?? '').trim().replace(/^R\$\s*/i, '')
  if (!s) return null
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, '')
  s = s.replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null
  const centavos = Math.round(Number(s) * 100)
  return centavos >= 100 && centavos <= 1_000_000 ? centavos : null
}

export const formatarPreco = (c) =>
  'R$ ' + (c / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')

/** O que falta para vender. Vazio = pronto. Usado também pelo /api/health. */
export function pendenciasDeVenda() {
  const faltam = []
  if (!precoEmCentavos()) faltam.push('MAPA_PRECO')
  if (!process.env.MP_ACCESS_TOKEN) faltam.push('MP_ACCESS_TOKEN')
  if (!process.env.MP_WEBHOOK_SECRET) faltam.push('MP_WEBHOOK_SECRET')
  if (!/^https:\/\//.test(siteUrl())) faltam.push('SITE_URL (https)')
  return faltam
}

async function chamarMP(caminho, { method = 'GET', body, idempotencia } = {}) {
  const controle = new AbortController()
  const relogio = setTimeout(() => controle.abort(), TIMEOUT_MS)
  try {
    const headers = { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` }
    if (body) headers['Content-Type'] = 'application/json'
    if (idempotencia) headers['X-Idempotency-Key'] = idempotencia
    const r = await fetch(api + caminho, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controle.signal,
    })
    const corpo = await r.json().catch(() => ({}))
    if (!r.ok) {
      const erro = new Error(`Mercado Pago respondeu ${r.status}: ${corpo?.message || corpo?.error || ''}`.trim())
      erro.status = r.status
      throw erro
    }
    return corpo
  } finally {
    clearTimeout(relogio)
  }
}

/**
 * Confere a assinatura do aviso (documentação do Mercado Pago, "Webhooks"):
 * x-signature = "ts=<tempo>,v1=<hmac>"; o HMAC-SHA256, com a assinatura
 * secreta, é feito sobre "id:<data.id>;request-id:<x-request-id>;ts:<ts>;".
 */
/** T05: aviso com horário fora desta janela é recusado, mesmo com assinatura certa (evita repetir um aviso antigo). */
export const JANELA_AVISO_MS = { passado: 15 * 60 * 1000, futuro: 5 * 60 * 1000 }

export function assinaturaValida({ assinatura, requestId, dataId, segredo = process.env.MP_WEBHOOK_SECRET, agora = Date.now() }) {
  if (!segredo || !assinatura || !dataId) return false
  let ts = null
  let v1 = null
  for (const parte of String(assinatura).split(',')) {
    const [k, v] = parte.split('=').map((s) => s && s.trim())
    if (k === 'ts') ts = v
    if (k === 'v1') v1 = v
  }
  if (!ts || !v1 || !/^[0-9a-f]{64}$/i.test(v1)) return false
  const id = /^[a-z0-9]+$/i.test(dataId) ? String(dataId).toLowerCase() : String(dataId)
  let manifesto = `id:${id};`
  if (requestId) manifesto += `request-id:${requestId};`
  manifesto += `ts:${ts};`
  const esperado = crypto.createHmac('sha256', segredo).update(manifesto).digest()
  if (!crypto.timingSafeEqual(esperado, Buffer.from(v1, 'hex'))) return false
  // O ts do Mercado Pago pode vir em segundos ou em milissegundos.
  if (!/^\d{9,14}$/.test(ts)) return false
  const quando = ts.length <= 10 ? Number(ts) * 1000 : Number(ts)
  if (agora - quando > JANELA_AVISO_MS.passado || quando - agora > JANELA_AVISO_MS.futuro) {
    console.warn('[mercadopago] aviso recusado: horário fora da janela de 15 minutos.')
    return false
  }
  return true
}

/** Status do Mercado Pago → status da nossa compra. */
function nossoStatus(mp) {
  if (mp === 'approved') return 'approved'
  if (mp === 'refunded' || mp === 'charged_back') return 'refunded'
  if (mp === 'rejected' || mp === 'cancelled') return 'rejected'
  return 'pending' // pending, in_process, authorized, in_mediation
}

export function criarCobranca(db, conta, { sessionFromToken = async () => null, sessionFromAccessToken = async () => null } = {}) {
  const q = (sql, ...args) => db.$queryRawUnsafe(sql, ...args)
  const x = (sql, ...args) => db.$executeRawUnsafe(sql, ...args)

  /**
   * Libera o acesso de uma compra aprovada. Idempotente: o mesmo aviso
   * chegando duas vezes não manda dois e-mails nem estende o prazo.
   */
  async function aplicarPagamento(pagamento) {
    const ref = String(pagamento.external_reference || '')
    const linhas = await q('SELECT * FROM paid_purchases WHERE external_reference = ? LIMIT 1', ref)
    const compra = linhas[0]
    if (!compra) {
      console.warn('[mercadopago] pagamento sem compra correspondente:', pagamento.id)
      return 'desconhecido'
    }
    const idPagamento = String(pagamento.id)
    const status = nossoStatus(pagamento.status)

    // Valor e moeda precisam bater com a compra gravada antes do pagamento.
    const valor = Math.round(Number(pagamento.transaction_amount) * 100)
    if (status === 'approved' && (valor !== compra.amount_cents || pagamento.currency_id !== compra.currency)) {
      console.error('[mercadopago] valor ou moeda não conferem na compra', compra.id)
      await x(
        "UPDATE paid_purchases SET status = 'review', provider_status = ?, provider_payment_id = ?, updated_at = ? WHERE id = ?",
        String(pagamento.status),
        idPagamento,
        new Date(),
        compra.id,
      )
      return 'revisar'
    }

    // Uma compra aprovada não é rebaixada por outra tentativa de pagamento dela.
    if (compra.status === 'approved' && compra.provider_payment_id && compra.provider_payment_id !== idPagamento) {
      return 'ignorado'
    }
    if (compra.status === 'approved' && status === 'approved') return 'ja_aplicado'

    const agora = new Date()
    // T22: disputa aberta no cartão (in_mediation) ou outro "pendente" não tira o acesso de quem já pagou.
    if (compra.status === 'approved' && status === 'pending') return 'ignorado'
    // T22: reembolso ou estorno no cartão encerra o acesso e manda a confirmação, uma vez só.
    if (status === 'refunded') {
      const mudou = await x(
        "UPDATE paid_purchases SET status = 'refunded', provider_status = ?, provider_payment_id = ?, updated_at = ? WHERE id = ? AND status <> 'refunded'",
        String(pagamento.status), idPagamento, agora, compra.id,
      )
      if (!mudou) return 'ja_aplicado'
      if (compra.status === 'approved') await conta.avisarReembolso(compra.email, compra.first_name)
      return 'refunded'
    }
    if (status !== 'approved') {
      await x(
        'UPDATE paid_purchases SET status = ?, provider_status = ?, provider_payment_id = ?, updated_at = ? WHERE id = ?',
        status,
        String(pagamento.status),
        idPagamento,
        agora,
        compra.id,
      )
      return status
    }

    const ate = new Date(agora)
    ate.setMonth(ate.getMonth() + MESES_DE_ACESSO)
    // O UPDATE com "status <> 'approved'" garante que só um aviso libera.
    const mudou = await x(
      `UPDATE paid_purchases SET status = 'approved', provider_status = ?, provider_payment_id = ?,
              paid_at = ?, access_until = ?, updated_at = ?
        WHERE id = ? AND status <> 'approved'`,
      String(pagamento.status),
      idPagamento,
      agora,
      ate,
      agora,
      compra.id,
    )
    if (!mudou) return 'ja_aplicado'

    const user = await db.user.upsert({
      where: { email: compra.email },
      create: { email: compra.email, name: compra.first_name || null },
      update: {},
    })
    await x('UPDATE paid_purchases SET user_id = ? WHERE id = ?', user.id, compra.id)
    if (user.passwordHash) await conta.avisarAcessoLiberado(user, compra.first_name)
    else await conta.enviarLinkSenha(user, 'criar', compra.first_name)
    // T18: a compra vai para a Meta pelo servidor (nunca lança).
    await enviarCompraParaMeta(q, x, compra, { site: siteUrl() })
    return 'approved'
  }

  /**
   * T01: qual quiz é da pessoa que compra. Vale só o que prova que o quiz é dela:
   * a sessão do quiz aberta naquele navegador ou o link do e-mail do resultado.
   * Um quiz feito por outra pessoa com o mesmo e-mail nunca entra.
   */
  async function quizDaCompra(corpo) {
    try {
      const sessao = corpo?.quiz_acesso
        ? await sessionFromAccessToken(String(corpo.quiz_acesso))
        : corpo?.quiz_token
          ? await sessionFromToken(String(corpo.quiz_token))
          : null
      if (!sessao) return null
      const r = await db.quizResult.findUnique({ where: { sessionId: sessao.id } })
      return r && !r.technicalTie && r.dominantProfile ? r.id : null
    } catch {
      return null
    }
  }

  const r = Router()

  /** O que a tela do resultado gratuito precisa saber para mostrar o botão de compra. */
  r.get('/mapa/oferta', (_req, res) => {
    const centavos = precoEmCentavos()
    const aberta = vendasAbertas() && pendenciasDeVenda().length === 0
    res.json(aberta ? { vendas: true, preco: formatarPreco(centavos), meses: MESES_DE_ACESSO } : { vendas: false })
  })

  /** Começa a compra e devolve o endereço da página de pagamento do Mercado Pago. */
  r.post('/mapa/checkout', async (req, res, next) => {
    try {
      if (!origemPermitida(req)) return res.status(403).json({ error: 'Pedido recusado.', code: 'ORIGEM' })
      if (!vendasAbertas()) {
        return res.status(403).json({ error: 'As vendas do Mapa ainda não começaram.', code: 'VENDAS_FECHADAS' })
      }
      // Limites antes de qualquer outra coisa (T03).
      const emailPedido = normalizarEmail(req.body?.email)
      if (barrarPorLimite(res, [[limitesCheckout.ip, String(req.ip || '')], [limitesCheckout.email, emailValido(emailPedido) ? emailPedido : null]])) return
      const faltam = pendenciasDeVenda()
      if (faltam.length) {
        console.error('[mercadopago] vendas abertas, mas falta configurar:', faltam.join(', '))
        return res.status(503).json({ error: 'A compra está indisponível agora. Tente mais tarde.', code: 'CONFIG' })
      }
      const email = normalizarEmail(req.body?.email)
      const firstName = String(req.body?.firstName || '').trim().slice(0, 120) || null
      if (!emailValido(email)) return res.status(400).json({ error: 'Informe um e-mail válido.', code: 'EMAIL' })
      // T22: a compra não pede mais a confirmação de computador; a entrevista pergunta o equipamento e aplica a regra do Só celular.

      const ativa = await q(
        "SELECT id FROM paid_purchases WHERE email = ? AND status = 'approved' AND access_until > ? LIMIT 1",
        email,
        new Date(),
      )
      if (ativa.length) return res.json({ ja_tem_acesso: true, entrar: '/mapa/#entrar' })

      const lead = await db.lead.findUnique({ where: { email } }).catch(() => null)
      const quizResultId = await quizDaCompra(req.body)
      const centavos = precoEmCentavos()
      const ref = crypto.randomBytes(16).toString('hex')
      const id = novoId()
      const agora = new Date()
      await x(
        `INSERT INTO paid_purchases (id, email, first_name, lead_id, quiz_result_id, external_reference, status, amount_cents, currency, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 'created', ?, 'BRL', ?, ?)`,
        id,
        email,
        firstName || lead?.firstName || null,
        lead?.id || null,
        quizResultId,
        ref,
        centavos,
        agora,
        agora,
      )
      // T19: de qual anúncio veio esta compra.
      try {
        const origem = await origemDaCompra(q, req.body, quizResultId)
        await gravarOrigem(x, 'compra', id, origem)
        // T18: o que a API de Conversões vai precisar, só com o aceite dos cookies.
        await guardarMetaDaCompra(x, id, req, origem)
      } catch (e) {
        console.error('[origem]', e.message)
      }

      const site = siteUrl()
      const volta = `${site}/mapa/?compra=${ref}`
      const pref = await chamarMP('/checkout/preferences', {
        method: 'POST',
        idempotencia: ref,
        body: {
          items: [
            {
              id: 'HM_MAPA',
              title: 'Mapa da Renda Extra (12 meses de acesso)',
              quantity: 1,
              unit_price: centavos / 100,
              currency_id: 'BRL',
            },
          ],
          payer: { email, ...(firstName ? { name: firstName } : {}) },
          external_reference: ref,
          back_urls: { success: volta, pending: volta, failure: volta },
          auto_return: 'approved',
          notification_url: `${site}/api/pagamentos/mercadopago`,
          statement_descriptor: 'HABILIDADEMONET',
        },
      })
      await x('UPDATE paid_purchases SET preference_id = ?, updated_at = ? WHERE id = ?', String(pref.id), new Date(), id)
      res.json({ url: pref.init_point })
    } catch (err) {
      next(err)
    }
  })

  /** Status da compra, para a página de volta. A referência é aleatória e não revela nada além disso. */
  r.get('/mapa/compra/:ref', async (req, res, next) => {
    try {
      const ref = String(req.params.ref)
      if (!/^[0-9a-f]{32}$/.test(ref)) return res.status(404).json({ error: 'Compra não encontrada.' })
      const linhas = await q('SELECT status, amount_cents, currency FROM paid_purchases WHERE external_reference = ? LIMIT 1', ref)
      if (!linhas.length) return res.status(404).json({ error: 'Compra não encontrada.' })
      const l = linhas[0]
      // T18: o valor só para a compra aprovada, para o evento Purchase do navegador.
      res.set('Cache-Control', 'no-store').json(l.status === 'approved' ? { status: l.status, valor: Number(l.amount_cents) / 100, moeda: l.currency } : { status: l.status })
    } catch (err) {
      next(err)
    }
  })

  /**
   * Aviso do Mercado Pago. Responde 200 rápido quando o aviso é válido (o
   * Mercado Pago repete o aviso se não receber 200/201). Aviso sem assinatura
   * válida recebe 401 e não toca em nada.
   */
  r.post('/pagamentos/mercadopago', async (req, res) => {
    const tipo = req.query.type || req.query.topic || req.body?.type
    const dataId = String(req.query['data.id'] || req.body?.data?.id || req.query.id || '')
    const valido = assinaturaValida({
      assinatura: req.headers['x-signature'],
      requestId: req.headers['x-request-id'],
      dataId,
    })
    if (!valido) {
      console.warn('[mercadopago] aviso com assinatura inválida recusado')
      return res.status(401).json({ ok: false })
    }
    if (tipo !== 'payment' || !/^\d+$/.test(dataId)) return res.status(200).json({ ok: true, ignorado: true })
    try {
      const pagamento = await chamarMP(`/v1/payments/${dataId}`)
      const resultado = await aplicarPagamento(pagamento)
      res.status(200).json({ ok: true, resultado })
    } catch (err) {
      // Erro do nosso lado ou do Mercado Pago: 500 faz o Mercado Pago tentar de novo mais tarde.
      console.error('[mercadopago] falha ao processar o aviso:', err.message)
      res.status(500).json({ ok: false })
    }
  })

  return { router: r, aplicarPagamento }
}
