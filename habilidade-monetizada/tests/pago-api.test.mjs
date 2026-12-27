/**
 * Produto pago de ponta a ponta, contra um banco real e um Mercado Pago e um
 * Resend simulados (servidores locais): compra, aviso assinado, criação de
 * senha, login, diagnóstico, Mapa, progresso, esqueci a senha e estorno.
 *
 * Uso: DATABASE_URL=mysql://... node --test tests/pago-api.test.mjs
 */

import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createHmac, randomBytes } from 'node:crypto'

process.env.NODE_ENV = 'test'
const { app, db } = await import('../src/server.mjs')
const { prepararBanco } = await import('../src/setup.mjs')
const { setResendEndpoint } = await import('../src/email.mjs')
const { setMercadoPagoBase, precoEmCentavos, assinaturaValida } = await import('../src/pago/mercadopago.mjs')
const { montarMapa } = await import('../src/pago/mapa.mjs')
const { garantirContaAdmin, EMAIL_ADMIN } = await import('../src/pago/cortesia.mjs')
/** A conta de administração já existe de rodadas anteriores: põe a senha de teste direto no banco. */
async function garantirAdmin(db, log, hash) {
  const id = await garantirContaAdmin(db, log, hash)
  if (id && hash) await db.user.update({ where: { id }, data: { passwordHash: hash } })
  return id
}
const { gerarHashSenha } = await import('../src/pago/seguranca.mjs')

const SEGREDO = 'segredo-de-teste'
const sufixo = randomBytes(4).toString('hex')
const EMAIL = `compra.${sufixo}@exemplo.test`

// ------------------------------------------------------------------ simuladores

const mp = { preferencias: [], pagamentos: new Map() }
const emails = []
let servidor, mpServidor, resendServidor, base

function ouvir(handler) {
  const s = createServer(handler)
  return new Promise((r) => s.listen(0, '127.0.0.1', () => r(s)))
}
const corpoDe = (req) =>
  new Promise((r) => {
    let b = ''
    req.on('data', (c) => (b += c))
    req.on('end', () => r(b ? JSON.parse(b) : {}))
  })

before(async () => {
  await prepararBanco(db, () => {})
  mpServidor = await ouvir(async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    if (req.headers.authorization !== 'Bearer TEST-TOKEN') {
      res.statusCode = 401
      return res.end('{}')
    }
    if (req.method === 'POST' && req.url === '/checkout/preferences') {
      const body = await corpoDe(req)
      mp.preferencias.push({ body, idempotencia: req.headers['x-idempotency-key'] })
      return res.end(JSON.stringify({ id: 'pref-' + mp.preferencias.length, init_point: 'https://mp.test/pagar/' + mp.preferencias.length }))
    }
    const m = req.url.match(/^\/v1\/payments\/(\d+)$/)
    if (req.method === 'GET' && m && mp.pagamentos.has(m[1])) return res.end(JSON.stringify(mp.pagamentos.get(m[1])))
    res.statusCode = 404
    res.end('{}')
  })
  resendServidor = await ouvir(async (req, res) => {
    emails.push(await corpoDe(req))
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ id: 'email-' + emails.length }))
  })
  setMercadoPagoBase(`http://127.0.0.1:${mpServidor.address().port}`)
  setResendEndpoint(`http://127.0.0.1:${resendServidor.address().port}`)
  Object.assign(process.env, {
    RESEND_API_KEY: 're_teste',
    EMAIL_FROM_ADDRESS: 'ola@exemplo.test',
    SITE_URL: 'https://exemplo.test',
    MP_ACCESS_TOKEN: 'TEST-TOKEN',
    MP_WEBHOOK_SECRET: SEGREDO,
    MAPA_PRECO: '47,00',
  })
  delete process.env.VENDAS_MAPA
  servidor = app.listen(0)
  await new Promise((r) => servidor.once('listening', r))
  base = `http://127.0.0.1:${servidor.address().port}`
})

after(async () => {
  servidor.close()
  mpServidor.close()
  resendServidor.close()
  setMercadoPagoBase(null)
  setResendEndpoint(null)
  await db.$disconnect()
})

// ------------------------------------------------------------------ ajudantes

function pedir(metodo, caminho, body, cookie, extra = {}) {
  const headers = { ...extra }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (cookie) headers.Cookie = cookie
  return fetch(base + caminho, { method: metodo, headers, body: body === undefined ? undefined : JSON.stringify(body) })
}
const cookieDe = (r) => (r.headers.get('set-cookie') || '').split(';')[0]

function avisoAssinado(id, { segredo = SEGREDO, requestId = 'req-' + id, ts = String(Date.now()) } = {}) {
  const v1 = createHmac('sha256', segredo).update(`id:${id};request-id:${requestId};ts:${ts};`).digest('hex')
  return pedir('POST', `/api/pagamentos/mercadopago?data.id=${id}&type=payment`, { type: 'payment', data: { id } }, null, {
    'x-signature': `ts=${ts},v1=${v1}`,
    'x-request-id': requestId,
  })
}

const linkDoEmail = (e) => e.text.match(/https:\/\/exemplo\.test\/mapa\/#senha\/([0-9a-f]{64})/)?.[1]

// Entrevista nova (T13, HM_MAPA_V2).
const RESP_ANA = {
  situacao: 'A',
  faz_criar: ['canva', 'personalizado', 'videos'], faz_escrever: ['legendas'], faz_falar: ['atender'], faz_organizar: ['organizar', 'planejar'],
  faz_pessoas: ['grupo'], faz_tecnologia: [], faz_internet: ['achados'], faz_ia: [],
  ja_dinheiro: ['canva'], pedem: ['canva', 'personalizado'], cansa: ['organizar'],
  experiencia: ['comercio'], formacao: 'nao', temas: ['festas', 'comida'], rede: ['familias', 'negocios'], objetivo: '300a700',
  horas: 'até 5', horario_fixo: false, investimento: 'nenhum', aparelho: 'celular', a_vontade: ['oferecer'], formato: 'avulso',
}

// ------------------------------------------------------------------ testes

test('preço configurável e assinatura do aviso', () => {
  assert.equal(precoEmCentavos('47'), 4700)
  assert.equal(precoEmCentavos('47,90'), 4790)
  assert.equal(precoEmCentavos('R$ 1.297,00'), 129700)
  assert.equal(precoEmCentavos('abc'), null)
  assert.equal(precoEmCentavos('0'), null)
  assert.equal(precoEmCentavos(''), null)
  const ts = '1700000000'
  const v1 = createHmac('sha256', 's').update('id:123;request-id:r;ts:1700000000;').digest('hex')
  const agora = 1700000000 * 1000 + 60 * 1000 // um minuto depois do aviso
  assert.equal(assinaturaValida({ assinatura: `ts=${ts},v1=${v1}`, requestId: 'r', dataId: '123', segredo: 's', agora }), true)
  assert.equal(assinaturaValida({ assinatura: `ts=${ts},v1=${v1}`, requestId: 'r', dataId: '124', segredo: 's', agora }), false)
  assert.equal(assinaturaValida({ assinatura: `ts=${ts},v1=${v1}`, requestId: 'r', dataId: '123', segredo: 'x', agora }), false)
  assert.equal(assinaturaValida({ assinatura: 'lixo', requestId: 'r', dataId: '123', segredo: 's', agora }), false)
  // T05: assinatura certa, mas horário antigo (16 minutos) ou adiantado demais (6 minutos): recusado.
  assert.equal(assinaturaValida({ assinatura: `ts=${ts},v1=${v1}`, requestId: 'r', dataId: '123', segredo: 's', agora: 1700000000 * 1000 + 16 * 60 * 1000 }), false)
  assert.equal(assinaturaValida({ assinatura: `ts=${ts},v1=${v1}`, requestId: 'r', dataId: '123', segredo: 's', agora: 1700000000 * 1000 - 6 * 60 * 1000 }), false)
  // ts em milissegundos também vale
  const tsMs = '1700000000000'
  const v1ms = createHmac('sha256', 's').update(`id:123;request-id:r;ts:${tsMs};`).digest('hex')
  assert.equal(assinaturaValida({ assinatura: `ts=${tsMs},v1=${v1ms}`, requestId: 'r', dataId: '123', segredo: 's', agora }), true)
})

test('com as vendas fechadas (padrão), a lista de espera continua e a compra é recusada', async () => {
  const oferta = await (await pedir('GET', '/api/mapa/oferta')).json()
  assert.deepEqual(oferta, { vendas: false })
  const r = await pedir('POST', '/api/mapa/checkout', { email: EMAIL , computador: true })
  assert.equal(r.status, 403)
  assert.equal((await r.json()).code, 'VENDAS_FECHADAS')
  const health = await (await pedir('GET', '/api/health')).json()
  assert.deepEqual(health.mapa, { vendas_abertas: false, falta_configurar: [] })
  assert.doesNotMatch(JSON.stringify(health), /TEST-TOKEN|segredo/)
})

let ref
test('compra: cria a preferência com o preço da variável', async () => {
  process.env.VENDAS_MAPA = 'abertas'
  const oferta = await (await pedir('GET', '/api/mapa/oferta')).json()
  assert.deepEqual(oferta, { vendas: true, preco: 'R$ 47,00', meses: 12 })

  const r = await pedir('POST', '/api/mapa/checkout', { email: EMAIL.toUpperCase(), firstName: 'Ana' , computador: true })
  assert.equal(r.status, 200)
  assert.match((await r.json()).url, /^https:\/\/mp\.test\/pagar\//)
  const p = mp.preferencias.at(-1)
  assert.equal(p.body.items[0].unit_price, 47)
  assert.equal(p.body.items[0].currency_id, 'BRL')
  assert.equal(p.body.payer.email, EMAIL)
  assert.equal(p.body.notification_url, 'https://exemplo.test/api/pagamentos/mercadopago')
  assert.match(p.body.back_urls.success, /^https:\/\/exemplo\.test\/mapa\/\?compra=[0-9a-f]{32}$/)
  ref = p.body.external_reference
  assert.match(ref, /^[0-9a-f]{32}$/)
  assert.equal(p.idempotencia, ref)
  assert.equal((await (await pedir('GET', `/api/mapa/compra/${ref}`)).json()).status, 'created')

  const outraOrigem = await pedir('POST', '/api/mapa/checkout', { email: EMAIL , computador: true }, null, { Origin: 'https://golpe.test' })
  assert.equal(outraOrigem.status, 403)
})

test('aviso sem assinatura válida não libera nada', async () => {
  const id = '9000' + sufixo.replace(/\D/g, '1').slice(0, 4)
  mp.pagamentos.set(id, { id: Number(id), status: 'approved', external_reference: ref, transaction_amount: 47, currency_id: 'BRL' })
  const sem = await pedir('POST', `/api/pagamentos/mercadopago?data.id=${id}&type=payment`, { type: 'payment', data: { id } })
  assert.equal(sem.status, 401)
  const errada = await avisoAssinado(id, { segredo: 'outro' })
  assert.equal(errada.status, 401)
  assert.equal((await (await pedir('GET', `/api/mapa/compra/${ref}`)).json()).status, 'created')
  mp.pagamentos.delete(id)
})

test('pagamento com valor diferente fica para revisão, sem liberar', async () => {
  const r0 = await pedir('POST', '/api/mapa/checkout', { email: `outro.${sufixo}@exemplo.test`, computador: true })
  assert.equal(r0.status, 200)
  const refOutro = mp.preferencias.at(-1).body.external_reference
  const id = '7100' + Date.now().toString().slice(-6)
  mp.pagamentos.set(id, { id: Number(id), status: 'approved', external_reference: refOutro, transaction_amount: 1, currency_id: 'BRL' })
  const r = await avisoAssinado(id)
  assert.equal(r.status, 200)
  assert.equal((await r.json()).resultado, 'revisar')
  assert.equal((await (await pedir('GET', `/api/mapa/compra/${refOutro}`)).json()).status, 'review')
})

let idPagamento
let tokenSenha
test('aviso assinado e pagamento aprovado liberam 12 meses e mandam o link de criar senha (uma vez só)', async () => {
  idPagamento = '8100' + Date.now().toString().slice(-6)
  mp.pagamentos.set(idPagamento, {
    id: Number(idPagamento), status: 'approved', external_reference: ref, transaction_amount: 47, currency_id: 'BRL',
  })
  const antes = emails.length
  const r = await avisoAssinado(idPagamento)
  assert.equal(r.status, 200)
  assert.equal((await r.json()).resultado, 'approved')
  assert.equal(emails.length, antes + 1)
  const e = emails.at(-1)
  assert.deepEqual(e.to, [EMAIL])
  assert.match(e.subject, /crie sua senha/)
  tokenSenha = linkDoEmail(e)
  assert.ok(tokenSenha)

  const [compra] = await db.$queryRawUnsafe('SELECT * FROM paid_purchases WHERE external_reference = ?', ref)
  assert.equal(compra.status, 'approved')
  const meses = (new Date(compra.access_until) - new Date(compra.paid_at)) / (1000 * 60 * 60 * 24 * 30.4)
  assert.ok(meses > 11.8 && meses < 12.2, String(meses))

  const repetido = await avisoAssinado(idPagamento)
  assert.equal((await repetido.json()).resultado, 'ja_aplicado')
  assert.equal(emails.length, antes + 1)

  const deNovo = await (await pedir('POST', '/api/mapa/checkout', { email: EMAIL , computador: true })).json()
  assert.equal(deNovo.ja_tem_acesso, true)
})

let cookie
test('criar a senha pelo link entra na conta; o link não serve duas vezes', async () => {
  const curta = await pedir('POST', '/api/conta/senha', { token: tokenSenha, senha: '123' })
  assert.equal(curta.status, 400)
  const formaRuim = await pedir('POST', '/api/conta/senha', { token: tokenSenha, senha: 'minha senha boa', forma: 'x' })
  assert.equal(formaRuim.status, 400)
  const r = await pedir('POST', '/api/conta/senha', { token: tokenSenha, senha: 'minha senha boa', forma: 'feminino' })
  assert.equal(r.status, 200)
  cookie = cookieDe(r)
  assert.match(r.headers.get('set-cookie'), /HttpOnly/)
  assert.match(r.headers.get('set-cookie'), /Secure/)
  assert.match(r.headers.get('set-cookie'), /SameSite=Lax/)
  const conta = await (await pedir('GET', '/api/conta', undefined, cookie)).json()
  assert.equal(conta.email, EMAIL)
  assert.equal(conta.nome, 'Ana')
  assert.equal(conta.tem_acesso, true)
  assert.equal(conta.forma_tratamento, 'feminino')

  const [u] = await db.$queryRawUnsafe('SELECT password_hash FROM users WHERE email = ?', EMAIL)
  assert.match(u.password_hash, /^scrypt\$/)
  assert.doesNotMatch(u.password_hash, /minha senha boa/)

  const deNovo = await pedir('POST', '/api/conta/senha', { token: tokenSenha, senha: 'outra senha boa' })
  assert.equal(deNovo.status, 400)
  assert.equal((await deNovo.json()).code, 'LINK_VENCIDO')
})

test('a área de membros fica em /mapa; o endereço antigo /caderno leva para lá', async () => {
  const r = await fetch(base + '/caderno/?compra=abc', { redirect: 'manual' })
  assert.equal(r.status, 301)
  assert.equal(r.headers.get('location'), '/mapa/?compra=abc')
  const m = await fetch(base + '/mapa/')
  assert.equal(m.status, 200)
  assert.match(await m.text(), /\/mapa\/caderno\.js/)
  assert.equal((await fetch(base + '/mapa/selo.png')).status, 200)
})

test('sem login, o caderno não abre', async () => {
  assert.equal((await pedir('GET', '/api/caderno/painel')).status, 401)
  assert.equal((await pedir('GET', '/api/caderno/painel', undefined, 'hm_conta=' + 'a'.repeat(64))).status, 401)
})

let diagId
test('diagnóstico: rascunho a cada página, conclusão confere tudo, Mapa congelado', async () => {
  const p0 = await (await pedir('GET', '/api/caderno/painel', undefined, cookie)).json()
  assert.equal(p0.nome, 'Ana')
  // sem quiz gratuito com este e-mail, o cumprimento fica só com o nome
  assert.deepEqual(p0.saudacao, { antes: 'Olá, Ana.', grifo: null, depois: '' })
  assert.equal(p0.forma_tratamento, 'feminino')
  assert.equal((await pedir('PUT', '/api/conta/tratamento', { forma: 'nada' }, cookie)).status, 400)
  assert.equal((await pedir('PUT', '/api/conta/tratamento', { forma: 'perfil' })).status, 401)
  const mudou = await (await pedir('PUT', '/api/conta/tratamento', { forma: 'perfil' }, cookie)).json()
  assert.equal(mudou.forma_tratamento, 'perfil')
  assert.equal(p0.rascunho, null)
  assert.deepEqual(p0.mapas, [])

  const perguntas = await (await pedir('GET', '/api/caderno/diagnostico/perguntas', undefined, cookie)).json()
  assert.equal(perguntas.versao, 'HM_MAPA_V3')
  assert.equal(perguntas.situacao.length, 3)
  assert.equal(perguntas.areas.length, 8)
  assert.ok(perguntas.abertura.startsWith('Antes de começar'))
  assert.equal(perguntas.textos.situacao.titulo, 'O que você busca agora?')

  const novo = await pedir('POST', '/api/caderno/diagnostico', {}, cookie)
  assert.equal(novo.status, 201)
  diagId = (await novo.json()).id
  const retomado = await (await pedir('POST', '/api/caderno/diagnostico', {}, cookie)).json()
  assert.deepEqual(retomado, { id: diagId, retomado: true, tem_mapa: false })

  const parcial = await pedir('PUT', `/api/caderno/diagnostico/${diagId}`, { respostas: { faz_criar: ['canva', 'fotos'] }, pagina: 1 }, cookie)
  assert.equal(parcial.status, 200)
  const ruim = await pedir('PUT', `/api/caderno/diagnostico/${diagId}`, { respostas: { faz_criar: ['voar'] }, pagina: 1 }, cookie)
  assert.equal(ruim.status, 400)
  const salvo = await (await pedir('GET', `/api/caderno/diagnostico/${diagId}`, undefined, cookie)).json()
  assert.deepEqual(salvo.respostas, { faz_criar: ['canva', 'fotos'] })
  assert.equal(salvo.pagina, 1)
  assert.equal((await (await pedir('GET', '/api/caderno/painel', undefined, cookie)).json()).rascunho.id, diagId)

  const incompleto = await pedir('POST', `/api/caderno/diagnostico/${diagId}/concluir`, {}, cookie)
  assert.equal(incompleto.status, 400)
  assert.equal((await incompleto.json()).code, 'INCOMPLETO')

  await pedir('PUT', `/api/caderno/diagnostico/${diagId}`, { respostas: RESP_ANA, pagina: 7 }, cookie)
  const fim = await pedir('POST', `/api/caderno/diagnostico/${diagId}/concluir`, {}, cookie)
  assert.equal(fim.status, 200)

  const m = await (await pedir('GET', `/api/caderno/mapa/${diagId}`, undefined, cookie)).json()
  const esperado = montarMapa(RESP_ANA, [])
  assert.deepEqual(m.mapa.prioritarias.map((c) => c.id), esperado.prioritarias.map((c) => c.id))
  // T07: 3 mais indicadas + 4 que também funcionam, todas com plano; sem adicionais nem presenciais.
  assert.equal(m.mapa.prioritarias.length, 3)
  assert.equal(m.mapa.fortes.length, 4)
  assert.deepEqual(m.mapa.fortes.map((c) => c.id), esperado.fortes.map((c) => c.id))
  assert.ok([...m.mapa.prioritarias, ...m.mapa.fortes].every((c) => c.plano && c.plano.etapas.length === 5))
  assert.deepEqual(m.mapa.adicionais, [])
  assert.deepEqual(m.mapa.bonus, [])
  assert.ok(m.mapa.prioritarias[0].titulo && m.mapa.prioritarias[0].condicao)
  assert.doesNotMatch(JSON.stringify(m), /demand_evidence|"pontos"/)
  // V2 (T12, T14, T16): preço da aba, prompt da IA e planos com tempo e "pronto quando".
  const n1 = m.mapa.prioritarias[0]
  assert.ok('preco' in n1 && n1.ia && n1.prompt)
  assert.doesNotMatch(n1.prompt, /Ana|@/)
  assert.ok(n1.plano.etapas[0].tarefas.every((t) => t.tempo && t.pronto))
  assert.ok(m.mapa.instrucao_prompt)
  assert.deepEqual(m.contadores, {})

  // o painel traz o Mapa atual inteiro; sem quiz gratuito com este e-mail, sem perfis
  const painel = await (await pedir('GET', '/api/caderno/painel', undefined, cookie)).json()
  assert.equal(painel.gratuito, null)
  assert.equal(painel.mapa_atual.id, diagId)
  assert.deepEqual(painel.mapa_atual.mapa.prioritarias.map((c) => c.id), esperado.prioritarias.map((c) => c.id))
  const novoComMapa = await (await pedir('POST', '/api/caderno/diagnostico', {}, cookie)).json()
  assert.equal(novoComMapa.tem_mapa, true)

  const fechado = await pedir('PUT', `/api/caderno/diagnostico/${diagId}`, { respostas: {}, pagina: 0 }, cookie)
  assert.equal(fechado.status, 409)
})

test('progresso do plano fica salvo e aparece no painel', async () => {
  const m = await (await pedir('GET', `/api/caderno/mapa/${diagId}`, undefined, cookie)).json()
  const renda = m.mapa.prioritarias[0]
  const ruim = await pedir('PUT', `/api/caderno/mapa/${diagId}/plano/${renda.id}`, { feitas: [999] }, cookie)
  assert.equal(ruim.status, 400)
  const ok = await (await pedir('PUT', `/api/caderno/mapa/${diagId}/plano/${renda.id}`, { feitas: [2, 0, 2] }, cookie)).json()
  assert.deepEqual(ok.feitas, [0, 2])
  const outra = await pedir('PUT', `/api/caderno/mapa/${diagId}/plano/RE999`, { feitas: [] }, cookie)
  assert.equal(outra.status, 404)

  const de = await (await pedir('GET', `/api/caderno/mapa/${diagId}`, undefined, cookie)).json()
  assert.deepEqual(de.progresso[renda.id], [0, 2])
  // T07: marcar tarefas não escolhe a renda principal sozinho.
  let painel = await (await pedir('GET', '/api/caderno/painel', undefined, cookie)).json()
  assert.equal(painel.mapas[0].plano_ativo, null)
  assert.equal(painel.mapas[0].primeira, renda.titulo)

  // Escolher outra das 7 como principal: o progresso de todas continua guardado.
  const outraOpcao = m.mapa.fortes[1]
  await pedir('PUT', `/api/caderno/mapa/${diagId}/plano/${outraOpcao.id}`, { feitas: [1] }, cookie)
  const escolha = await pedir('PUT', `/api/caderno/mapa/${diagId}/principal`, { renda: outraOpcao.id }, cookie)
  assert.equal(escolha.status, 200)
  painel = await (await pedir('GET', '/api/caderno/painel', undefined, cookie)).json()
  assert.equal(painel.mapas[0].plano_ativo.id, outraOpcao.id)
  assert.equal(painel.mapas[0].plano_ativo.feitas, 1)
  assert.equal(painel.mapa_atual.plano_ativo, outraOpcao.id)
  assert.deepEqual(painel.mapa_atual.progresso[renda.id], [0, 2])
  assert.deepEqual(painel.mapa_atual.progresso[outraOpcao.id], [1])
  assert.equal((await pedir('PUT', `/api/caderno/mapa/${diagId}/principal`, { renda: 'RE999' }, cookie)).status, 400)
  // Volta a nº 1 como principal, para os próximos testes.
  assert.equal((await pedir('PUT', `/api/caderno/mapa/${diagId}/principal`, { renda: renda.id }, cookie)).status, 200)
})

test('contador da etapa 4 (T16) fica salvo por plano e não entra no progresso', async () => {
  const m = await (await pedir('GET', `/api/caderno/mapa/${diagId}`, undefined, cookie)).json()
  const renda = m.mapa.prioritarias[0]
  assert.equal((await pedir('PUT', `/api/caderno/mapa/${diagId}/contador/${renda.id}`, { enviadas: -1, respostas: 0 }, cookie)).status, 400)
  assert.equal((await pedir('PUT', `/api/caderno/mapa/${diagId}/contador/RE999`, { enviadas: 1, respostas: 0 }, cookie)).status, 404)
  const ok = await pedir('PUT', `/api/caderno/mapa/${diagId}/contador/${renda.id}`, { enviadas: 12, respostas: 3 }, cookie)
  assert.equal(ok.status, 200)
  const de = await (await pedir('GET', `/api/caderno/mapa/${diagId}`, undefined, cookie)).json()
  assert.deepEqual(de.contadores[renda.id], { enviadas: 12, respostas: 3 })
  assert.ok(!Object.keys(de.progresso).some((k) => k.includes(':')))
})

test('rascunho da entrevista antiga recomeça na entrevista nova; Mapa antigo continua abrindo', async () => {
  const user = (await db.$queryRawUnsafe('SELECT user_id FROM paid_diagnostics WHERE id = ?', diagId))[0].user_id
  await db.$executeRawUnsafe("DELETE FROM paid_diagnostics WHERE id IN ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000b2')")
  await db.$executeRawUnsafe("DELETE FROM paid_diagnostics WHERE user_id = ? AND status = 'draft'", user)
  const agora = new Date()
  await db.$executeRawUnsafe(
    `INSERT INTO paid_diagnostics (id, user_id, status, answers, page, content_version, created_at, updated_at)
     VALUES ('00000000-0000-4000-8000-0000000000a1', ?, 'draft', '{"pedem":[1]}', 3, 'HM_MAPA_V1', ?, ?)`, user, agora, agora)
  const r = await (await pedir('POST', '/api/caderno/diagnostico', {}, cookie)).json()
  assert.equal(r.id, '00000000-0000-4000-8000-0000000000a1')
  const d = await (await pedir('GET', '/api/caderno/diagnostico/00000000-0000-4000-8000-0000000000a1', undefined, cookie)).json()
  assert.deepEqual(d.respostas, {})
  assert.equal(d.pagina, 0)
  const linha = (await db.$queryRawUnsafe('SELECT content_version FROM paid_diagnostics WHERE id = ?', '00000000-0000-4000-8000-0000000000a1'))[0]
  assert.equal(linha.content_version, 'HM_MAPA_V3')
  await db.$executeRawUnsafe("DELETE FROM paid_diagnostics WHERE id = '00000000-0000-4000-8000-0000000000a1'")
  // Um Mapa feito na V1 reabre pelo próprio snapshot, com os planos de texto simples.
  await db.$executeRawUnsafe(
    `INSERT INTO paid_diagnostics (id, user_id, status, answers, page, content_version, map_snapshot, completed_at, created_at, updated_at)
     VALUES ('00000000-0000-4000-8000-0000000000b2', ?, 'done', '{}', 0, 'HM_MAPA_V1', ?, ?, ?, ?)`,
    user, JSON.stringify({ versao: 'HM_MAPA_V1', aviso: null, prioritarias: [{ id: 'RE004', titulo: 'Planilhas', plano: { etapas: [{ nome: 'Preparar', dias: '1–5', tarefas: ['Uma tarefa'] }] } }], fortes: [], adicionais: [], bonus: [] }),
    agora, agora, agora)
  const v1 = await (await pedir('GET', '/api/caderno/mapa/00000000-0000-4000-8000-0000000000b2', undefined, cookie)).json()
  assert.equal(v1.mapa.versao, 'HM_MAPA_V1')
  assert.equal(v1.mapa.prioritarias[0].plano.etapas[0].tarefas[0], 'Uma tarefa')
  await db.$executeRawUnsafe("DELETE FROM paid_diagnostics WHERE id = '00000000-0000-4000-8000-0000000000b2'")
})

test('Mapa antigo (até 24 rendas) continua abrindo e escolhe a principal entre as 7 primeiras (T07)', async () => {
  const { seteDoMapa } = await import('../src/pago/caderno.mjs')
  const r = (id) => ({ id })
  const antigo = { prioritarias: ['A', 'B', 'C', 'D', 'E'].map(r), fortes: ['F', 'G', 'H', 'I', 'J'].map(r), adicionais: [r('K')], bonus: [r('L')] }
  assert.deepEqual(seteDoMapa(antigo).map((c) => c.id), ['A', 'B', 'C', 'F', 'G', 'H', 'I'])
  assert.deepEqual(seteDoMapa({ prioritarias: [r('A')], fortes: [r('F')] }).map((c) => c.id), ['A', 'F'])
})

test('refazer o diagnóstico guarda o Mapa anterior', async () => {
  const novo = await (await pedir('POST', '/api/caderno/diagnostico', {}, cookie)).json()
  assert.notEqual(novo.id, diagId)
  const resp = { ...RESP_ANA, aparelho: 'celular_computador', horas: '10 a 20' }
  const fim = await pedir('POST', `/api/caderno/diagnostico/${novo.id}/concluir`, { respostas: resp }, cookie)
  assert.equal(fim.status, 200)
  const painel = await (await pedir('GET', '/api/caderno/painel', undefined, cookie)).json()
  assert.equal(painel.mapas.length, 2)
  assert.equal(painel.mapas[1].id, diagId)
  assert.equal((await pedir('GET', `/api/caderno/mapa/${diagId}`, undefined, cookie)).status, 200)
})

test('T15: situação C traz o plano "Potencialize o que você já faz" primeiro, com as rendas como opção', async () => {
  const novo = await (await pedir('POST', '/api/caderno/diagnostico', {}, cookie)).json()
  const resp = { ...RESP_ANA, situacao: 'C', oque_faz: 'bolos e doces de festa', para_quem: 'famílias do bairro', formacao: 'sim', ajudar: 'sim' }
  assert.equal((await pedir('POST', `/api/caderno/diagnostico/${novo.id}/concluir`, { respostas: resp }, cookie)).status, 200)
  const m = await (await pedir('GET', `/api/caderno/mapa/${novo.id}`, undefined, cookie)).json()
  const c = m.mapa.plano_c
  assert.equal(c.id, 'POTENCIALIZAR')
  assert.equal(c.titulo, 'Potencialize o que você já faz')
  assert.equal(c.plano.etapas.length, 5)
  assert.match(JSON.stringify(c.plano.etapas), /bolos e doces de festa/)
  assert.match(JSON.stringify(c.plano.etapas), /famílias do bairro/)
  assert.ok(c.plano.etapas.some((e) => /conselho/i.test(e.aviso || '')))
  assert.ok(c.prompt && !/Ana|@/.test(c.prompt))
  assert.equal(m.mapa.prioritarias.length, 3, 'as rendas continuam como opção')
  // O painel mostra o plano como o primeiro; progresso e escolha de principal aceitam o plano.
  const painel = await (await pedir('GET', '/api/caderno/painel', undefined, cookie)).json()
  assert.equal(painel.mapas[0].primeira, 'Potencialize o que você já faz')
  const ok = await (await pedir('PUT', `/api/caderno/mapa/${novo.id}/plano/POTENCIALIZAR`, { feitas: [0, 1] }, cookie)).json()
  assert.deepEqual(ok.feitas, [0, 1])
  assert.equal((await pedir('PUT', `/api/caderno/mapa/${novo.id}/principal`, { renda: 'POTENCIALIZAR' }, cookie)).status, 200)
  // Quem está na situação A não recebe o plano C.
  assert.equal((await (await pedir('GET', `/api/caderno/mapa/${diagId}`, undefined, cookie)).json()).mapa.plano_c, undefined)
})

test('entrar e sair; senha errada várias vezes bloqueia por um tempo', async () => {
  await db.$executeRawUnsafe('DELETE FROM paid_login_attempts') // começa sem tentativas de rodadas anteriores
  const errado = await pedir('POST', '/api/conta/entrar', { email: EMAIL, senha: 'errada demais' })
  assert.equal(errado.status, 401)
  const certo = await pedir('POST', '/api/conta/entrar', { email: EMAIL, senha: 'minha senha boa' })
  assert.equal(certo.status, 200)
  const c2 = cookieDe(certo)
  assert.equal((await pedir('GET', '/api/caderno/painel', undefined, c2)).status, 200)
  assert.equal((await pedir('POST', '/api/conta/sair', {}, c2)).status, 200)
  assert.equal((await pedir('GET', '/api/caderno/painel', undefined, c2)).status, 401)

  const naoExiste = await pedir('POST', '/api/conta/entrar', { email: `ninguem.${sufixo}@exemplo.test`, senha: 'qualquer coisa' })
  assert.equal(naoExiste.status, 401)

  for (let i = 0; i < 4; i++) await pedir('POST', '/api/conta/entrar', { email: EMAIL, senha: 'errada ' + i })
  const bloqueado = await pedir('POST', '/api/conta/entrar', { email: EMAIL, senha: 'minha senha boa' })
  assert.equal(bloqueado.status, 429)
})

test('esqueci a senha: mesma resposta sempre; link de trocar só para quem tem acesso', async () => {
  const antes = emails.length
  const a = await (await pedir('POST', '/api/conta/esqueci', { email: EMAIL })).json()
  const b = await (await pedir('POST', '/api/conta/esqueci', { email: `ninguem.${sufixo}@exemplo.test` })).json()
  assert.deepEqual(a, b)
  assert.equal(emails.length, antes + 1)
  assert.match(emails.at(-1).subject, /Troque sua senha/)
  const token = linkDoEmail(emails.at(-1))
  const r = await pedir('POST', '/api/conta/senha', { token, senha: 'senha nova e boa' })
  assert.equal(r.status, 200)
  // Trocar a senha encerra as outras sessões.
  assert.equal((await pedir('GET', '/api/caderno/painel', undefined, cookie)).status, 401)
  cookie = cookieDe(r)
  assert.equal((await pedir('GET', '/api/caderno/painel', undefined, cookie)).status, 200)
})

test('outra pessoa não abre o Mapa de ninguém', async () => {
  const email2 = `segunda.${sufixo}@exemplo.test`
  await pedir('POST', '/api/mapa/checkout', { email: email2 , computador: true })
  const ref2 = mp.preferencias.at(-1).body.external_reference
  const id2 = '8200' + Date.now().toString().slice(-6)
  mp.pagamentos.set(id2, { id: Number(id2), status: 'approved', external_reference: ref2, transaction_amount: 47, currency_id: 'BRL' })
  await avisoAssinado(id2)
  const r = await pedir('POST', '/api/conta/senha', { token: linkDoEmail(emails.at(-1)), senha: 'segunda pessoa' })
  const c2 = cookieDe(r)
  assert.equal((await pedir('GET', `/api/caderno/mapa/${diagId}`, undefined, c2)).status, 404)
  assert.equal((await pedir('PUT', `/api/caderno/mapa/${diagId}/plano/RE024`, { feitas: [] }, c2)).status, 404)
})

test('estorno ou fim do prazo fecham o caderno', async () => {
  mp.pagamentos.set(idPagamento, { ...mp.pagamentos.get(idPagamento), status: 'refunded' })
  const r = await avisoAssinado(idPagamento)
  assert.equal((await r.json()).resultado, 'refunded')
  const sem = await pedir('GET', '/api/caderno/painel', undefined, cookie)
  assert.equal(sem.status, 403)
  assert.equal((await sem.json()).code, 'SEM_ACESSO')
  assert.equal((await (await pedir('GET', '/api/conta', undefined, cookie)).json()).tem_acesso, false)
})

test('conta da administradora: entra como se tivesse comprado; dá para desligar', async () => {
  // as rodadas anteriores de teste deixam tentativas erradas do mesmo IP
  await db.$executeRawUnsafe('DELETE FROM paid_login_attempts')
  const hash = await gerarHashSenha('senha da admin de teste')
  assert.ok(await garantirAdmin(db, () => {}, hash))
  await garantirAdmin(db, () => {}, hash) // rodar de novo não duplica
  const [{ n }] = await db.$queryRawUnsafe("SELECT COUNT(*) AS n FROM paid_purchases WHERE email = ? AND provider = 'cortesia' AND status = 'approved'", EMAIL_ADMIN)
  assert.equal(Number(n), 1)
  const r = await pedir('POST', '/api/conta/entrar', { email: EMAIL_ADMIN, senha: 'senha da admin de teste' })
  assert.equal(r.status, 200)
  const c = cookieDe(r)
  const p = await (await pedir('GET', '/api/caderno/painel', undefined, c)).json()
  assert.equal(p.nome, 'Ana')
  assert.deepEqual(p.perfis, ['CRI', 'COM'])
  assert.equal(p.gratuito.principal.nome, 'Criador')
  assert.equal(p.gratuito.habilidades.principal.length + p.gratuito.habilidades.secundario.length + p.gratuito.habilidades.combinacao.length, 9)
  assert.equal(p.mapa_atual, null)
  await garantirAdmin(db, () => {}, hash)
  const [{ nr }] = await db.$queryRawUnsafe('SELECT COUNT(*) AS nr FROM quiz_results qr JOIN quiz_sessions s ON s.id = qr.session_id JOIN leads l ON l.id = s.lead_id WHERE l.email = ?', EMAIL_ADMIN)
  assert.equal(Number(nr), 1)
  process.env.MAPA_ADMIN = 'desligado'
  await garantirAdmin(db, () => {}, hash)
  assert.equal((await pedir('GET', '/api/caderno/painel', undefined, c)).status, 403)
  delete process.env.MAPA_ADMIN
  await garantirAdmin(db, () => {}, hash)
  assert.equal((await pedir('GET', '/api/caderno/painel', undefined, c)).status, 200)
})

test('conta da administradora: a senha não fica no código e não é regravada quando o servidor sobe', async () => {
  const fonte = await import('node:fs').then((fs) => fs.readFileSync(new URL('../src/pago/cortesia.mjs', import.meta.url), 'utf8'))
  assert.doesNotMatch(fonte, /scrypt\$16384\$8\$1\$[A-Za-z0-9+/=]{20,}/, 'nenhum hash de senha no código')
  await db.$executeRawUnsafe('DELETE FROM paid_login_attempts')
  const nova = await gerarHashSenha('senha trocada pela admin')
  await garantirAdmin(db, () => {}, nova)
  // O servidor sobe de novo, com outra senha inicial configurada: a senha trocada continua valendo.
  await garantirContaAdmin(db, () => {}, await gerarHashSenha('senha inicial qualquer'))
  await garantirContaAdmin(db, () => {}, null)
  assert.equal((await pedir('POST', '/api/conta/entrar', { email: EMAIL_ADMIN, senha: 'senha trocada pela admin' })).status, 200)
  assert.equal((await pedir('POST', '/api/conta/entrar', { email: EMAIL_ADMIN, senha: 'senha inicial qualquer' })).status, 401)
  await db.$executeRawUnsafe('DELETE FROM paid_login_attempts')
})

test('área administrativa: só a conta de administração entra; números, lista, vendas e ações sobre uma pessoa', async () => {
  await db.$executeRawUnsafe('DELETE FROM paid_login_attempts')
  // sem login e com conta comum: fora
  assert.equal((await pedir('GET', '/api/admin/eu')).status, 401)
  const comum = await pedir('POST', '/api/conta/entrar', { email: `segunda.${sufixo}@exemplo.test`, senha: 'segunda pessoa' })
  assert.equal((await pedir('GET', '/api/admin/eu', undefined, cookieDe(comum))).status, 403)

  const hash = await gerarHashSenha('senha da admin de teste')
  await garantirAdmin(db, () => {}, hash)
  const r = await pedir('POST', '/api/conta/entrar', { email: EMAIL_ADMIN, senha: 'senha da admin de teste' })
  const c = cookieDe(r)
  assert.equal((await pedir('GET', '/api/admin/eu', undefined, c)).status, 200)

  const quiz = await (await pedir('GET', '/api/admin/quiz?dias=7', undefined, c)).json()
  assert.equal(quiz.por_dia.length, 7)
  assert.ok(quiz.totais.comecaram >= quiz.totais.terminaram)

  const espera = await pedir('GET', '/api/admin/espera.csv', undefined, c)
  assert.equal(espera.status, 200)
  assert.match(espera.headers.get('content-type'), /text\/csv/)
  assert.match(await espera.text(), /nome;email;data/)

  const vendas = await (await pedir('GET', '/api/admin/vendas', undefined, c)).json()
  assert.ok(vendas.resumo.vendas >= 1)
  assert.ok(vendas.resumo.em_revisao >= 1)

  // cortesia para uma pessoa nova: cria a conta, libera e devolve o link de criar senha
  const nova = `cortesia.${sufixo}@exemplo.test`
  const antes = await (await pedir('GET', '/api/admin/pessoa?email=' + nova, undefined, c)).json()
  assert.equal(antes.conta, null)
  assert.equal(antes.acesso_ate, null)
  const cort = await (await pedir('POST', '/api/admin/pessoa/cortesia', { email: nova, nome: 'Cora' }, c)).json()
  assert.ok(cort.ficha.acesso_ate)
  assert.match(cort.link, /\/mapa\/#senha\/[0-9a-f]{64}$/)
  assert.equal(cort.email_enviado, true)
  const token = cort.link.split('#senha/')[1]
  const entrou = await pedir('POST', '/api/conta/senha', { token, senha: 'senha da cora' })
  assert.equal(entrou.status, 200)
  const cc = cookieDe(entrou)
  assert.equal((await pedir('GET', '/api/caderno/painel', undefined, cc)).status, 200)

  const link = await (await pedir('POST', '/api/admin/pessoa/link', { email: nova }, c)).json()
  assert.match(link.link, /#senha\//)

  const fim = await (await pedir('POST', '/api/admin/pessoa/encerrar', { email: nova }, c)).json()
  assert.ok(fim.encerrados >= 1)
  assert.equal(fim.ficha.acesso_ate, null)
  assert.equal((await pedir('GET', '/api/caderno/painel', undefined, cc)).status, 403)
  assert.equal((await pedir('POST', '/api/admin/pessoa/encerrar', { email: EMAIL_ADMIN }, c)).status, 400)
  assert.equal((await pedir('POST', '/api/admin/pessoa/cortesia', { email: 'nao-e-email' }, c)).status, 400)

  const pagina = await fetch(base + '/admin/')
  assert.equal(pagina.status, 200)

  // link de compra: a página existe e o admin mostra a situação sem revelar valores
  assert.equal((await fetch(base + '/comprar-mapa/')).status, 200)
  for (const v of ['/comprar', '/mapa-habmonet/']) {
    const velho = await fetch(base + v, { redirect: 'manual' })
    assert.equal(velho.headers.get('location'), '/comprar-mapa/')
  }
  const antigo = await fetch(base + '/?acesso=abc', { redirect: 'manual' })
  assert.equal(antigo.headers.get('location'), '/quiz/?acesso=abc')
  const perfisPub = await (await fetch(base + '/api/perfis')).json()
  assert.equal(perfisPub.perfis.length, 7)
  assert.ok(vendas.config && Array.isArray(vendas.config.faltam))
  assert.match(vendas.config.link, /\/comprar-mapa\/$/)
  assert.ok(!JSON.stringify(vendas.config).includes(process.env.MP_ACCESS_TOKEN || '@@sem-token@@'))
})

test('área administrativa: perfis, habilidades e rendas editáveis; rendas excluídas saem dos resultados novos', async () => {
  const { carregarConteudoE1 } = await import('../src/e1/conteudo.mjs')
  const { carregarConteudoPago } = await import('../src/pago/conteudo.mjs')
  const { selecionarE1, montarSnapshotE1 } = await import('../src/e1/montagem.mjs')
  const { carregarEdicoes } = await import('../src/edicoes.mjs')
  const limpar = async () => {
    await db.$executeRawUnsafe('DELETE FROM admin_content_edits')
    await carregarEdicoes(db)
  }
  await limpar()
  await db.$executeRawUnsafe('DELETE FROM paid_login_attempts')
  const hash = await gerarHashSenha('senha da admin de teste')
  await garantirAdmin(db, () => {}, hash)
  const c = cookieDe(await pedir('POST', '/api/conta/entrar', { email: EMAIL_ADMIN, senha: 'senha da admin de teste' }))
  const comum = cookieDe(await pedir('POST', '/api/conta/entrar', { email: `segunda.${sufixo}@exemplo.test`, senha: 'segunda pessoa' }))
  assert.equal((await pedir('GET', '/api/admin/conteudo/perfis', undefined, comum)).status, 403)
  assert.equal((await pedir('PUT', '/api/admin/conteudo/e1/renda/RE009', { title: 'x' }, comum)).status, 403)

  try {
    const perfis = await (await pedir('GET', '/api/admin/conteudo/perfis', undefined, c)).json()
    assert.equal(perfis.perfis.length, 7)
    assert.equal(perfis.habilidades.length, 97)
    // V4: 2 habilidades por perfil no quiz e a lista única de 101 rendas (sem curadoria por par).
    assert.equal(perfis.habilidades.filter((h) => h.no_quiz).length, 14)

    const e1 = await (await pedir('GET', '/api/admin/conteudo/rendas?escopo=e1', undefined, c)).json()
    assert.equal(e1.rendas.length, 101)
    const re009 = e1.rendas.find((x) => x.id === 'RE009')
    assert.equal(re009.uso.pares, 0)
    const pago = await (await pedir('GET', '/api/admin/conteudo/rendas?escopo=pago', undefined, c)).json()
    assert.equal(pago.rendas.length, 87)

    // validação
    assert.equal((await pedir('PUT', '/api/admin/conteudo/e1/renda/RE009', { title: '   ' }, c)).status, 400)
    assert.equal((await pedir('PUT', '/api/admin/conteudo/e1/renda/RE009', { title: 'x'.repeat(121) }, c)).status, 400)
    assert.equal((await pedir('PUT', '/api/admin/conteudo/e1/renda/NAOEXISTE', { title: 'Nova' }, c)).status, 404)
    assert.equal((await pedir('PUT', '/api/admin/conteudo/pago/perfil/EST', { identity_phrase: 'x' }, c)).status, 404)
    assert.equal((await pedir('POST', '/api/admin/conteudo/e1/habilidade/EST_PLANEJAMENTO/excluir', {}, c)).status, 404)

    // editar habilidade, perfil e renda: o resultado novo mostra o texto novo
    const h = await (await pedir('PUT', '/api/admin/conteudo/e1/habilidade/EST_PLANEJAMENTO', { name: 'Planejamento de verdade', public_phrase: 'Frase nova.' }, c)).json()
    assert.equal(h.item.editado, true)
    assert.equal(h.item.textos.name, 'Planejamento de verdade')
    await pedir('PUT', '/api/admin/conteudo/e1/perfil/EST', { identity_phrase: 'Frase de identidade nova.' }, c)
    await pedir('PUT', '/api/admin/conteudo/e1/renda/RE009', { title: 'Título novo da renda' }, c)
    const C = carregarConteudoE1('HM_CONTENT_E1_V3')
    const alvo = { dominant: 'EST', secondary: 'CRI', pairId: 'PAIR_EST_CRI', combinationId: 'EST_CRI' }
    let snap = montarSnapshotE1(C, 'HM_FREE_E1_V3', alvo, selecionarE1(C, alvo))
    assert.equal(snap.public.primary.identityPhrase, 'Frase de identidade nova.')
    assert.ok(snap.public.primarySkills.some((s) => s.name === 'Planejamento de verdade' && s.phrase === 'Frase nova.'))
    const dest = snap.public.income.highlights.find((x) => x.title === 'Título novo da renda')
    assert.ok(dest, 'renda editada aparece com o título novo')
    if (dest.skillNames.some((n) => /Planejamento/.test(n))) assert.ok(dest.skillNames.includes('Planejamento de verdade'))

    // voltar ao original
    const o = await (await pedir('POST', '/api/admin/conteudo/e1/habilidade/EST_PLANEJAMENTO/original', {}, c)).json()
    assert.equal(o.item.editado, false)
    assert.equal(o.item.textos.name, 'Planejamento')
    // salvar o mesmo texto do original não conta como edição
    const igual = await (await pedir('PUT', '/api/admin/conteudo/e1/renda/RE009', { title: re009.original.title }, c)).json()
    assert.equal(igual.item.editado, false)

    // excluir uma renda do gratuito: sai da curadoria do par, que fica com uma a menos
    const antes = selecionarE1(carregarConteudoE1('HM_CONTENT_E1_V3'), alvo)
    assert.ok(antes.opportunity_ids.includes('RE009'))
    const ex = await (await pedir('POST', '/api/admin/conteudo/e1/renda/RE009/excluir', {}, c)).json()
    assert.equal(ex.item.excluida, true)
    const depois = selecionarE1(carregarConteudoE1('HM_CONTENT_E1_V3'), alvo)
    assert.equal(depois.opportunity_ids.length, antes.opportunity_ids.length - 1)
    assert.ok(!depois.opportunity_ids.includes('RE009'))
    assert.ok(!depois.highlighted_opportunity_ids.includes('RE009'))
    snap = montarSnapshotE1(carregarConteudoE1('HM_CONTENT_E1_V3'), 'HM_FREE_E1_V3', alvo, depois)
    assert.equal(snap.public.income.title, `${antes.opportunity_ids.length - 1} formas de começar uma renda extra`)
    const lista = await (await pedir('GET', '/api/admin/conteudo/rendas?escopo=e1', undefined, c)).json()
    assert.equal(lista.rendas.find((x) => x.id === 'RE009').excluida, true)
    await pedir('POST', '/api/admin/conteudo/e1/renda/RE009/restaurar', {}, c)
    assert.ok(selecionarE1(carregarConteudoE1('HM_CONTENT_E1_V3'), alvo).opportunity_ids.includes('RE009'))

    // excluir uma renda do Mapa pago: sai da biblioteca dos Mapas novos, mas continua no índice
    const idPago = pago.rendas[0].id
    await pedir('PUT', '/api/admin/conteudo/pago/renda/' + idPago, { scope_limit: 'Limite novo.' }, c)
    assert.equal(carregarConteudoPago().rendas.get(idPago).scope_limit, 'Limite novo.')
    await pedir('POST', '/api/admin/conteudo/pago/renda/' + idPago + '/excluir', {}, c)
    assert.ok(!carregarConteudoPago().biblioteca.some((x) => x.opportunity_id === idPago))
    assert.ok(carregarConteudoPago().rendas.has(idPago))
    assert.equal(carregarConteudoPago().biblioteca.length, 86)
    // o gratuito não é afetado pelo pago
    assert.ok(selecionarE1(carregarConteudoE1('HM_CONTENT_E1_V3'), alvo).opportunity_ids.length === antes.opportunity_ids.length)

    const [{ n }] = await db.$queryRawUnsafe('SELECT COUNT(*) AS n FROM admin_content_log WHERE by_email = ?', EMAIL_ADMIN)
    assert.ok(Number(n) >= 8)
  } finally {
    await limpar()
  }
  assert.equal(carregarConteudoPago().biblioteca.length, 87)
})

test('área administrativa: leads do quiz com as respostas de cada um e planilha', async () => {
  await db.$executeRawUnsafe('DELETE FROM paid_login_attempts')
  const hash = await gerarHashSenha('senha da admin de teste')
  await garantirAdmin(db, () => {}, hash)
  const c = cookieDe(await pedir('POST', '/api/conta/entrar', { email: EMAIL_ADMIN, senha: 'senha da admin de teste' }))
  assert.equal((await pedir('GET', '/api/admin/leads')).status, 401)

  // um quiz terminado, com nome que tenta virar fórmula na planilha
  const sessao = await db.quizSession.findFirst({ where: { result: { isNot: null }, answers: { some: {} } }, include: { lead: true } })
  assert.ok(sessao, 'há um quiz terminado no banco de teste')
  const email = `lead.${sufixo}@exemplo.test`
  const lead = await db.lead.create({ data: { firstName: '=Lia', email } })
  await db.quizSession.update({ where: { id: sessao.id }, data: { leadId: lead.id } })
  try {
    // um segundo quiz da mesma pessoa, só para o teste: os dois ficam no mesmo grupo
    const extra = await db.quizSession.create({ data: { sessionId: 'teste-' + sufixo, quizVersion: sessao.quizVersion, status: 'completed', leadId: lead.id, completedAt: new Date() } })
    await db.quizResult.create({ data: { sessionId: extra.id, quizVersion: sessao.quizVersion, profileScores: {}, evidenceCounts: {}, dominantProfile: 'CRI', secondaryProfile: 'COM', technicalTie: false } })

    const d = await (await pedir('GET', '/api/admin/leads?busca=' + encodeURIComponent(email), undefined, c)).json()
    assert.equal(d.grupos.length, 1)
    assert.equal(d.grupos[0].email, email)
    assert.equal(d.grupos[0].total, 2)
    assert.equal(d.grupos[0].quizzes.length, 2)
    assert.equal(d.grupos[0].whatsapp, null)
    assert.ok(d.totais.respondidos >= 2)
    const todos = await (await pedir('GET', '/api/admin/leads', undefined, c)).json()
    assert.ok(!todos.grupos.some((x) => x.email === EMAIL_ADMIN), 'a conta de administração fica de fora')
    const emails = todos.grupos.filter((g) => g.email).map((g) => g.email)
    assert.equal(new Set(emails).size, emails.length, 'cada e-mail aparece uma vez')

    // apagar um quiz: some com o resultado; a outra resposta e o cadastro continuam
    const comum = cookieDe(await pedir('POST', '/api/conta/entrar', { email: `segunda.${sufixo}@exemplo.test`, senha: 'segunda pessoa' }))
    assert.equal((await pedir('DELETE', '/api/admin/leads/' + extra.id, undefined, comum)).status, 403)
    assert.equal((await pedir('DELETE', '/api/admin/leads/' + extra.id, undefined, c)).status, 200)
    assert.equal(await db.quizSession.count({ where: { id: extra.id } }), 0)
    assert.equal(await db.quizResult.count({ where: { sessionId: extra.id } }), 0)
    assert.equal((await pedir('DELETE', '/api/admin/leads/' + extra.id, undefined, c)).status, 404)
    const depois = await (await pedir('GET', '/api/admin/leads?busca=' + encodeURIComponent(email), undefined, c)).json()
    assert.equal(depois.grupos[0].total, 1)
    assert.ok(await db.lead.findUnique({ where: { id: lead.id } }))
    const [{ nl }] = await db.$queryRawUnsafe("SELECT COUNT(*) AS nl FROM admin_content_log WHERE scope = 'lead' AND item_id = ?", extra.id)
    assert.equal(Number(nl), 1)

    const r = await (await pedir('GET', '/api/admin/leads/' + sessao.id + '/respostas', undefined, c)).json()
    assert.equal(r.respostas.length, await db.quizAnswer.count({ where: { sessionId: sessao.id } }))
    assert.ok(r.respostas.every((x) => x.pergunta && x.resposta && x.letra))
    assert.equal((await pedir('GET', '/api/admin/leads/nao-existe/respostas', undefined, c)).status, 404)

    // abrir o resultado como a pessoa vê: link novo que leva à tela do resultado
    const lk = await (await pedir('POST', '/api/admin/leads/' + sessao.id + '/link', {}, c)).json()
    assert.match(lk.link, /^\/r\/[0-9a-f]{64}$/)
    const ida = await fetch(base + lk.link, { redirect: 'manual' })
    assert.match(ida.headers.get('location'), /^\/quiz\/\?acesso=[0-9a-f]{64}$/)
    const viu = await (await fetch(base + '/api/quiz/result?acesso=' + lk.link.slice(3))).json()
    assert.ok(viu.result || viu.public || viu.status, 'o link abre o resultado')
    assert.equal((await pedir('POST', '/api/admin/leads/nao-existe/link', {}, c)).status, 404)

    const csv = await pedir('GET', '/api/admin/leads.csv?busca=' + encodeURIComponent(email), undefined, c)
    const texto = await csv.text()
    assert.match(csv.headers.get('content-type'), /text\/csv/)
    assert.match(texto, /"'=Lia"/)
    assert.ok(texto.includes(email))
  } finally {
    await db.quizSession.update({ where: { id: sessao.id }, data: { leadId: sessao.leadId } })
    await db.lead.delete({ where: { id: lead.id } })
  }
})

test('área administrativa: perguntas do quiz e da calibragem editáveis', async () => {
  const { carregarConteudoPago } = await import('../src/pago/conteudo.mjs')
  const { carregarEdicoes } = await import('../src/edicoes.mjs')
  const limpar = async () => { await db.$executeRawUnsafe('DELETE FROM admin_content_edits'); await carregarEdicoes(db) }
  await limpar()
  await db.$executeRawUnsafe('DELETE FROM paid_login_attempts')
  const hash = await gerarHashSenha('senha da admin de teste')
  await garantirAdmin(db, () => {}, hash)
  const c = cookieDe(await pedir('POST', '/api/conta/entrar', { email: EMAIL_ADMIN, senha: 'senha da admin de teste' }))
  try {
    const d = await (await pedir('GET', '/api/admin/conteudo/perguntas', undefined, c)).json()
    // Quiz de escala (padrão): 35 frases, cada uma com as 5 respostas da escala.
    assert.equal(d.quiz.length, 35)
    assert.ok(d.quiz.every((p) => p.opcoes.length === 5 && p.opcoes.every((o) => o.perfil)))
    assert.equal(d.diagnostico.length, 26)
    assert.equal(d.diagnostico.find((p) => p.id === 'faz_criar').opcoes.length, 6)

    // quiz gratuito: a pergunta e a alternativa novas aparecem para quem vai responder
    const p1 = d.quiz[0], o1 = p1.opcoes[0]
    assert.equal((await pedir('PUT', '/api/admin/conteudo/quiz/pergunta/' + p1.id, { text: 'Pergunta ajustada?' }, c)).status, 200)
    assert.equal((await pedir('PUT', '/api/admin/conteudo/quiz/opcao/' + o1.id, { text: 'Alternativa ajustada' }, c)).status, 200)
    const pub = await (await fetch(base + '/api/quiz/questions')).json()
    const q1 = pub.questions.find((q) => q.question_id === p1.id)
    assert.equal(q1.text, 'Pergunta ajustada?')
    assert.equal(q1.options.find((o) => o.option_id === o1.id).text, 'Alternativa ajustada')
    assert.equal((await pedir('PUT', '/api/admin/conteudo/quiz/pergunta/NAO', { text: 'x' }, c)).status, 404)

    // calibragem: enunciado, ajuda vazia e alternativa
    assert.equal((await pedir('PUT', '/api/admin/conteudo/pago/diag_pergunta/pedem', { titulo: 'O que te pedem?', ajuda: '' }, c)).status, 200)
    assert.equal((await pedir('PUT', '/api/admin/conteudo/pago/diag_pergunta/pedem', { titulo: '' }, c)).status, 400)
    assert.equal((await pedir('PUT', '/api/admin/conteudo/pago/diag_opcao/faz_bem_criar:canva', { texto: 'Artes no Canva ou parecido' }, c)).status, 200)
    assert.equal((await pedir('PUT', '/api/admin/conteudo/pago/diag_opcao/blocos_q4:0', { texto: 'x' }, c)).status, 404)
    assert.equal(carregarConteudoPago().diagnostico.faz_bem_criar[0][1], 'Artes no Canva ou parecido')
    const horas = carregarConteudoPago().diagnostico.horas[0][0]
    assert.equal((await pedir('PUT', '/api/admin/conteudo/pago/diag_opcao/' + encodeURIComponent('horas:' + horas), { texto: 'Pouco tempo' }, c)).status, 200)
    assert.equal(carregarConteudoPago().diagnostico.horas[0][1], 'Pouco tempo')
    assert.equal(carregarConteudoPago().diagnostico.horas[0][0], horas, 'a chave da resposta não muda')
    const de = await (await pedir('GET', '/api/admin/conteudo/perguntas', undefined, c)).json()
    assert.equal(de.diagnostico.find((p) => p.id === 'pedem').textos.titulo, 'O que te pedem?')
  } finally {
    await limpar()
  }
  assert.notEqual(carregarConteudoPago().diagnostico.faz_bem_criar[0][1], 'Artes no Canva ou parecido')
})

// ------------------------------------------------------------------ T01 e T13 ("sem quiz, sem par")

/** Responde o quiz de escala inteiro com uma nota por perfil e fecha (escolhe a 1ª frase se houver desempate). */
async function fazerQuiz(email, nome, nota, token) {
  if (!token) token = (await (await pedir('POST', '/api/quiz/session', email ? { firstName: nome, email } : {})).json()).session_token
  const qs = await (await pedir('GET', '/api/quiz/questions')).json()
  const perfilDe = Object.fromEntries(
    (await db.quizQuestion.findMany({ where: { quizVersion: qs.quiz_version }, include: { options: true } })).map((q) => [q.questionId, q.options[0].profileCode]),
  )
  for (const q of qs.questions) {
    const o = q.options.find((x) => x.key === String(nota[perfilDe[q.question_id]]))
    await pedir('POST', '/api/quiz/answer', { session_token: token, question_id: q.question_id, selected_option_id: o.option_id })
  }
  let escolhas = []
  for (let i = 0; i < 4; i++) {
    const f = await (await pedir('POST', '/api/quiz/finalize', { session_token: token, desempate: escolhas })).json()
    if (f.status !== 'desempate') break
    escolhas = f.escolhas.concat([f.opcoes[0].indice])
  }
  return token
}
const NOTA_CRI_COM = { CRI: 5, COM: 4, EST: 3, PIO: 3, REA: 2, SOL: 2, CMD: 1 }
const NOTA_CMD_SOL = { CMD: 5, SOL: 4, EST: 3, PIO: 3, REA: 2, COM: 2, CRI: 1 }

/** Compra aprovada (Mercado Pago simulado) e senha criada; devolve o cookie da conta. */
async function comprar(email, extra = {}) {
  const r = await pedir('POST', '/api/mapa/checkout', { email, firstName: 'Bia', computador: true, ...extra })
  assert.equal(r.status, 200)
  const refC = mp.preferencias.at(-1).body.external_reference
  const id = '9' + String(Date.now()).slice(-8) + Math.floor(Math.random() * 10)
  mp.pagamentos.set(id, { id: Number(id), status: 'approved', external_reference: refC, transaction_amount: 47, currency_id: 'BRL' })
  await avisoAssinado(id)
  const s = await pedir('POST', '/api/conta/senha', { token: linkDoEmail(emails.at(-1)), senha: 'senha de teste t01' })
  assert.equal(s.status, 200)
  return { cookie: cookieDe(s), ref: refC }
}

test('T01: o Mapa usa só o quiz provado na compra; um quiz com o e-mail da pessoa feito por outra não muda nome nem Mapa', async () => {
  process.env.VENDAS_MAPA = 'abertas'
  try {
    const emailT = `t01.${sufixo}@exemplo.test`
    const meu = await fazerQuiz(emailT, 'Bia', NOTA_CRI_COM)
    const { cookie: c, ref: refT } = await comprar(emailT, { quiz_token: meu })
    const [compra] = await db.$queryRawUnsafe('SELECT quiz_result_id FROM paid_purchases WHERE external_reference = ?', refT)
    assert.ok(compra.quiz_result_id, 'a compra guarda o quiz da pessoa')

    // Outra pessoa faz o quiz com o mesmo e-mail e outro nome.
    await fazerQuiz(emailT, 'Intruso', NOTA_CMD_SOL)
    assert.equal((await db.lead.findUnique({ where: { email: emailT } })).firstName, 'Bia', 'o nome não muda')

    const painel = await (await pedir('GET', '/api/caderno/painel', undefined, c)).json()
    assert.deepEqual(painel.perfis, ['CRI', 'COM'], 'quem compra logo depois do quiz entra com o próprio par')
    assert.equal(painel.gratuito.principal.code, 'CRI')

    // O Mapa sai com o par do quiz da compra, não com o do intruso.
    const d = await (await pedir('POST', '/api/caderno/diagnostico', {}, c, { Origin: base })).json()
    assert.equal((await pedir('POST', `/api/caderno/diagnostico/${d.id}/concluir`, { respostas: RESP_ANA }, c)).status, 200)
    const [diag] = await db.$queryRawUnsafe('SELECT profiles FROM paid_diagnostics WHERE id = ?', d.id)
    assert.equal(diag.profiles, 'CRI+COM')

    // T21: a seção "Suas habilidades" traz as 6 do resultado e todas as outras do par, com frase e "Usada em".
    const m = await (await pedir('GET', `/api/caderno/mapa/${d.id}`, undefined, c)).json()
    const H = m.habilidades
    assert.equal(H.do_resultado.length, 6)
    assert.equal(H.grupos.length, 3)
    assert.equal(H.grupos[2].titulo, 'Combinação Criador + Comunicador')
    assert.equal(H.grupos[2].lista.length, 3)
    const todas = [...H.do_resultado, ...H.grupos.flatMap((g) => g.lista)]
    assert.ok(todas.every((h) => h.nome && h.frase), 'toda habilidade tem frase aprovada')
    assert.equal(new Set(todas.map((h) => h.id)).size, todas.length, 'nenhuma repetida')
    const sete = [...m.mapa.prioritarias, ...m.mapa.fortes].map((x) => x.id)
    const usadas = todas.flatMap((h) => h.usada_em)
    assert.ok(usadas.length > 0, 'alguma habilidade sustenta uma das 7 rendas')
    assert.ok(usadas.every((u) => sete.includes(u.id) && u.titulo), '"Usada em" só aponta para as 7 rendas do Mapa')
    const painelT21 = await (await pedir('GET', '/api/caderno/painel', undefined, c)).json()
    assert.deepEqual(painelT21.mapa_atual.habilidades, H)
    assert.ok(!('abertas' in painelT21.gratuito), 'os IDs internos não vão para a tela')

    // Uma sessão de quiz qualquer (de outra pessoa) não serve de prova na compra.
    const emailU = `t01b.${sufixo}@exemplo.test`
    await pedir('POST', '/api/mapa/checkout', { email: emailU, computador: true, quiz_token: 'f'.repeat(64) })
    const [semProva] = await db.$queryRawUnsafe('SELECT quiz_result_id FROM paid_purchases WHERE email = ? ORDER BY created_at DESC LIMIT 1', emailU)
    assert.equal(semProva.quiz_result_id, null)
  } finally {
    delete process.env.VENDAS_MAPA
  }
})

test('T13 "sem quiz, sem par": quem compra sem quiz responde o quiz dentro do Mapa e recebe o par', async () => {
  process.env.VENDAS_MAPA = 'abertas'
  try {
    const emailS = `t13.${sufixo}@exemplo.test`
    // Um quiz antigo com o mesmo e-mail, sem prova na compra, é ignorado.
    await fazerQuiz(emailS, 'Caio', NOTA_CMD_SOL)
    const { cookie: c } = await comprar(emailS)
    let painel = await (await pedir('GET', '/api/caderno/painel', undefined, c)).json()
    assert.equal(painel.gratuito, null, 'sem quiz ligado, o Mapa pede o quiz')

    const ini = await (await pedir('POST', '/api/caderno/quiz/iniciar', {}, c)).json()
    assert.ok(ini.session_token)
    // Antes de terminar, não liga.
    assert.equal((await pedir('POST', '/api/caderno/quiz/ligar', { session_token: ini.session_token }, c)).status, 409)
    await fazerQuiz(null, null, NOTA_CRI_COM, ini.session_token)
    const lig = await (await pedir('POST', '/api/caderno/quiz/ligar', { session_token: ini.session_token }, c)).json()
    assert.deepEqual(lig.gratuito.codigos, ['CRI', 'COM'])
    painel = await (await pedir('GET', '/api/caderno/painel', undefined, c)).json()
    assert.deepEqual(painel.perfis, ['CRI', 'COM'])

    // A sessão de quiz de outra pessoa não liga na conta.
    const alheio = await fazerQuiz(`alheio.${sufixo}@exemplo.test`, 'Outra', NOTA_CMD_SOL)
    assert.equal((await pedir('POST', '/api/caderno/quiz/ligar', { session_token: alheio }, c)).status, 400)
  } finally {
    delete process.env.VENDAS_MAPA
  }
})

test('T01: cortesia dada no admin liga ao quiz mais recente do e-mail; sem quiz, fica para o quiz dentro do Mapa', async () => {
  await db.$executeRawUnsafe('DELETE FROM paid_login_attempts')
  const { ligarCortesiasAoQuiz } = await import('../src/pago/cortesia.mjs')
  const hash = await gerarHashSenha('senha da admin de teste')
  await garantirAdmin(db, () => {}, hash)
  const adm = cookieDe(await pedir('POST', '/api/conta/entrar', { email: EMAIL_ADMIN, senha: 'senha da admin de teste' }))

  const comQuiz = `cort.${sufixo}@exemplo.test`
  await fazerQuiz(comQuiz, 'Dora', NOTA_CRI_COM)
  assert.equal((await pedir('POST', '/api/admin/pessoa/cortesia', { email: comQuiz }, adm)).status, 200)
  const [c1] = await db.$queryRawUnsafe("SELECT quiz_result_id FROM paid_purchases WHERE email = ? AND provider = 'cortesia'", comQuiz)
  assert.ok(c1.quiz_result_id)

  const semQuiz = `cort2.${sufixo}@exemplo.test`
  await pedir('POST', '/api/admin/pessoa/cortesia', { email: semQuiz }, adm)
  const [c2] = await db.$queryRawUnsafe("SELECT quiz_result_id FROM paid_purchases WHERE email = ? AND provider = 'cortesia'", semQuiz)
  assert.equal(c2.quiz_result_id, null)
  // Se a pessoa fizer o quiz depois, a cortesia passa a usar esse quiz quando o servidor sobe.
  await fazerQuiz(semQuiz, 'Eva', NOTA_CMD_SOL)
  assert.ok((await ligarCortesiasAoQuiz(db, () => {})) >= 1)
  const [c3] = await db.$queryRawUnsafe("SELECT quiz_result_id FROM paid_purchases WHERE email = ? AND provider = 'cortesia'", semQuiz)
  assert.ok(c3.quiz_result_id)
})

test('T17: privacidade e termos no ar, com os dados de quem vende vindos das variáveis e links em todas as páginas', async () => {
  const antes = { ...process.env }
  try {
    for (const k of ['LEGAL_NOME', 'LEGAL_TITULAR', 'LEGAL_DOCUMENTO', 'LEGAL_EMAIL']) delete process.env[k]
    // Sem variáveis: os dados passados pela responsável em 27/12/2026.
    let h = await (await pedir('GET', '/api/health')).json()
    assert.deepEqual(h.legal.falta_configurar, ['LEGAL_DOCUMENTO'])
    const padrao = await (await pedir('GET', '/termos')).text()
    assert.ok(padrao.includes('é Habilidade Monetizada, de Daiane e Mariana Magnus, e o contato é <a href="mailto:habilidademonetizada@gmail.com">'))
    assert.doesNotMatch(padrao, /\{\{|a preencher|CPF/)

    process.env.LEGAL_NOME = 'Loja <Teste>'
    process.env.LEGAL_DOCUMENTO = '00.000.000/0001-00'
    process.env.LEGAL_EMAIL = 'privacidade@exemplo.test'
    h = await (await pedir('GET', '/api/health')).json()
    assert.deepEqual(h.legal.falta_configurar, [])
    assert.doesNotMatch(JSON.stringify(h), /0001-00|exemplo\.test/, 'o health nunca mostra os valores')

    const priv = await pedir('GET', '/privacidade')
    assert.equal(priv.status, 200)
    const tp = await priv.text()
    for (const s of ['Quais dados coletamos', 'Para que usamos', 'Com quem compartilhamos', 'Por quanto tempo guardamos', 'Os seus direitos', 'Mercado Pago', 'Resend', 'Hostinger', 'Meta'])
      assert.ok(tp.includes(s), 'privacidade: ' + s)
    assert.ok(tp.includes('Loja &lt;Teste&gt;') && !tp.includes('Loja <Teste>'), 'nome escapado')
    assert.ok(tp.includes('mailto:privacidade@exemplo.test'))
    assert.doesNotMatch(tp, /\{\{|a preencher/)
    assert.ok(tp.includes('Loja &lt;Teste&gt;, de Daiane e Mariana Magnus, CNPJ 00.000.000/0001-00'))

    const tt = await (await pedir('GET', '/termos')).text()
    for (const s of ['não garante ganho', '12 meses', '7 dias', 'art. 49', 'Depois desse prazo, não há reembolso', 'Mercado Pago'])
      assert.ok(tt.includes(s), 'termos: ' + s)

    // Links no rodapé de todas as páginas, no quiz (perto do e-mail) e na compra; aviso de cookies em todas.
    for (const p of ['/', '/quiz/', '/comprar-mapa/', '/mapa/', '/privacidade', '/termos']) {
      const html = await (await pedir('GET', p)).text()
      assert.ok(html.includes('href="/privacidade"') && html.includes('href="/termos"'), 'links em ' + p)
      assert.ok(html.includes('/js/consentimento.js'), 'aviso de cookies em ' + p)
    }
    const quiz = await (await pedir('GET', '/quiz/')).text()
    assert.equal((quiz.match(/class="aceite-legal"/g) || []).length, 3, 'e-mail do quiz, compra e lista de espera')
    const compra = await (await pedir('GET', '/comprar-mapa/comprar.js')).text()
    assert.match(compra, /aceite-legal/)
  } finally {
    for (const k of ['LEGAL_NOME', 'LEGAL_TITULAR', 'LEGAL_DOCUMENTO', 'LEGAL_EMAIL']) { if (k in antes) process.env[k] = antes[k]; else delete process.env[k] }
  }
})

test('T19: quiz aberto por link com as 4 UTMs termina numa compra que aparece no admin com a campanha e o criativo', async () => {
  process.env.VENDAS_MAPA = 'abertas'
  try {
    await db.$executeRawUnsafe('DELETE FROM paid_login_attempts')
    const camp = `camp-${sufixo}`, criativo = `video-${sufixo}`
    const utm = { utm_source: 'meta', utm_medium: 'pago', utm_campaign: camp, utm_content: criativo, fbclid: 'IwAR-teste' }
    // 1) Quiz pelo link do anúncio: as 5 colunas da sessão e o fbclid ficam guardados.
    const email = `t19.${sufixo}@exemplo.test`
    const s = await (await pedir('POST', '/api/quiz/session', { firstName: 'Lia', email, ...utm, utm_term: 'x'.repeat(300) })).json()
    const token = await fazerQuiz(email, 'Lia', NOTA_CRI_COM, s.session_token)
    const [sess] = await db.$queryRawUnsafe('SELECT id, utm_source, utm_medium, utm_campaign, utm_content, utm_term FROM quiz_sessions WHERE session_token_hash = SHA2(?, 256)', token)
    assert.deepEqual([sess.utm_source, sess.utm_medium, sess.utm_campaign, sess.utm_content], ['meta', 'pago', camp, criativo])
    assert.equal(sess.utm_term.length, 120, 'texto longo é cortado')
    const [fq] = await db.$queryRawUnsafe("SELECT fbclid FROM paid_origins WHERE kind = 'quiz' AND ref_id = ?", sess.id)
    assert.equal(fq.fbclid, 'IwAR-teste')

    // 2) Compra sem a origem no corpo: a origem vem do quiz provado (T01).
    const { ref: r1 } = await comprar(email, { quiz_token: token })
    const [o1] = await db.$queryRawUnsafe("SELECT o.* FROM paid_origins o JOIN paid_purchases p ON p.id = o.ref_id AND o.kind = 'compra' WHERE p.external_reference = ?", r1)
    assert.deepEqual([o1.utm_campaign, o1.utm_content, o1.fbclid], [camp, criativo, 'IwAR-teste'])

    // 3) Compra direta pela página de compra, com a origem guardada no navegador.
    const { ref: r2 } = await comprar(`t19b.${sufixo}@exemplo.test`, { origem: { ...utm, utm_content: criativo + '-b', extra: 'ignorado' } })
    const [o2] = await db.$queryRawUnsafe("SELECT o.* FROM paid_origins o JOIN paid_purchases p ON p.id = o.ref_id AND o.kind = 'compra' WHERE p.external_reference = ?", r2)
    assert.equal(o2.utm_content, criativo + '-b')

    // 4) Relatório do admin: por campanha e criativo.
    const hash = await gerarHashSenha('senha da admin de teste')
    await garantirAdmin(db, () => {}, hash)
    const adm = cookieDe(await pedir('POST', '/api/conta/entrar', { email: EMAIL_ADMIN, senha: 'senha da admin de teste' }))
    assert.equal((await pedir('GET', '/api/admin/origens')).status, 401)
    const rel = await (await pedir('GET', '/api/admin/origens?dias=7', undefined, adm)).json()
    assert.equal(rel.dias, 7)
    const a = rel.linhas.find((l) => l.campanha === camp && l.criativo === criativo)
    assert.deepEqual({ fonte: a.fonte, quizzes: a.quizzes, emails: a.emails, compras: a.compras, receita: a.receita_centavos }, { fonte: 'meta', quizzes: 1, emails: 1, compras: 1, receita: 4700 })
    const b = rel.linhas.find((l) => l.campanha === camp && l.criativo === criativo + '-b')
    assert.deepEqual([b.quizzes, b.compras], [0, 1])
    assert.ok(rel.total.compras >= 2)
  } finally {
    delete process.env.VENDAS_MAPA
  }
})

test('T18: compra com aceite dos cookies vai para a API de Conversões uma vez, com o mesmo id do navegador; sem aceite, não vai', async () => {
  const { setMetaBase } = await import('../src/pago/meta.mjs')
  const chamadas = []
  const meta = await ouvir(async (req, res) => {
    chamadas.push({ url: req.url, body: await corpoDe(req) })
    res.setHeader('Content-Type', 'application/json')
    res.end('{"events_received":1}')
  })
  setMetaBase(`http://127.0.0.1:${meta.address().port}`)
  process.env.VENDAS_MAPA = 'abertas'
  try {
    // Desligado sem as variáveis: o navegador não recebe pixel e o health diz o que falta.
    delete process.env.META_PIXEL_ID; delete process.env.META_CAPI_TOKEN
    assert.deepEqual(await (await pedir('GET', '/api/meta')).json(), { pixel_id: null })
    assert.deepEqual((await (await pedir('GET', '/api/health')).json()).meta.falta_configurar, ['META_PIXEL_ID', 'META_CAPI_TOKEN'])

    process.env.META_PIXEL_ID = '123456789012345'
    process.env.META_CAPI_TOKEN = 'TOKEN-META-TESTE'
    process.env.META_TEST_CODE = 'TEST123'
    assert.deepEqual(await (await pedir('GET', '/api/meta')).json(), { pixel_id: '123456789012345' })
    const h = await (await pedir('GET', '/api/health')).json()
    assert.deepEqual(h.meta.falta_configurar, [])
    assert.doesNotMatch(JSON.stringify(h), /TOKEN-META/)

    // Com aceite: um envio, com e-mail em hash, fbc do fbclid e o id compra-<ref>.
    const email = `t18.${sufixo}@exemplo.test`
    const { ref } = await comprar(email, {
      origem: { utm_source: 'meta', utm_campaign: 'c18', fbclid: 'IwAR-t18-abcdef' },
      meta: { consentimento: true, fbp: 'fb.1.1735300000000.1234567890' },
    })
    assert.equal(chamadas.length, 1)
    const c = chamadas[0]
    assert.equal(c.url, '/v21.0/123456789012345/events?access_token=TOKEN-META-TESTE')
    assert.equal(c.body.test_event_code, 'TEST123')
    const ev = c.body.data[0]
    assert.equal(ev.event_name, 'Purchase')
    assert.equal(ev.event_id, 'compra-' + ref)
    assert.equal(ev.action_source, 'website')
    assert.deepEqual(ev.custom_data.value, 47)
    assert.equal(ev.custom_data.currency, 'BRL')
    assert.equal(ev.user_data.em[0], (await import('node:crypto')).createHash('sha256').update(email).digest('hex'))
    assert.equal(ev.user_data.fbp, 'fb.1.1735300000000.1234567890')
    assert.match(ev.user_data.fbc, /^fb\.1\.\d+\.IwAR-t18-abcdef$/)
    assert.doesNotMatch(JSON.stringify(c.body), new RegExp(email.replace('.', '\\.')), 'o e-mail não vai em texto')
    // Depois do envio, IP e navegador saem do banco.
    const [m] = await db.$queryRawUnsafe('SELECT m.* FROM paid_meta m JOIN paid_purchases p ON p.id = m.purchase_id WHERE p.external_reference = ?', ref)
    assert.ok(m.sent_at)
    assert.equal(m.client_ip, null)
    assert.equal(m.user_agent, null)
    // O navegador recebe o valor para o Purchase com o mesmo id.
    assert.deepEqual(await (await pedir('GET', `/api/mapa/compra/${ref}`)).json(), { status: 'approved', valor: 47, moeda: 'BRL' })

    // Aviso repetido do Mercado Pago não manda de novo.
    const [p] = await db.$queryRawUnsafe('SELECT provider_payment_id FROM paid_purchases WHERE external_reference = ?', ref)
    await avisoAssinado(p.provider_payment_id)
    assert.equal(chamadas.length, 1)

    // Sem aceite (ou recusou): a compra não vai para a Meta.
    await comprar(`t18b.${sufixo}@exemplo.test`, { meta: null })
    await comprar(`t18c.${sufixo}@exemplo.test`, { meta: { consentimento: false } })
    assert.equal(chamadas.length, 1)
  } finally {
    for (const k of ['META_PIXEL_ID', 'META_CAPI_TOKEN', 'META_TEST_CODE', 'VENDAS_MAPA']) delete process.env[k]
    setMetaBase('https://graph.facebook.com')
    meta.close()
  }
})

test('T05: cabeçalhos de segurança em páginas e na API; aviso antigo do Mercado Pago é recusado', async () => {
  for (const p of ['/', '/quiz/', '/comprar-mapa/', '/mapa/', '/privacidade', '/api/health']) {
    const r = await pedir('GET', p)
    const csp = r.headers.get('content-security-policy') || ''
    assert.match(csp, /default-src 'self'/, p)
    assert.match(csp, /script-src 'self' https:\/\/connect\.facebook\.net/, 'pixel da Meta liberado em ' + p)
    assert.match(csp, /frame-ancestors 'none'/, p)
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff', p)
    assert.equal(r.headers.get('x-frame-options'), 'DENY', p)
    assert.equal(r.headers.get('referrer-policy'), 'strict-origin-when-cross-origin', p)
    assert.equal(r.headers.get('x-powered-by'), null, p)
  }
  // Aviso com assinatura certa, mas de 20 minutos atrás: 401 e nada muda.
  const id = '6100' + Date.now().toString().slice(-6)
  mp.pagamentos.set(id, { id: Number(id), status: 'approved', external_reference: 'f'.repeat(32), transaction_amount: 47, currency_id: 'BRL' })
  const velho = await avisoAssinado(id, { ts: String(Date.now() - 20 * 60 * 1000) })
  assert.equal(velho.status, 401)
  const novo = await avisoAssinado(id)
  assert.equal(novo.status, 200)
  mp.pagamentos.delete(id)
})

test('T22: textos novos, compra sem caixa de computador e reembolso que encerra o acesso com e-mail', async () => {
  // Textos públicos sem o produto antigo.
  for (const p of ['/', '/comprar-mapa/', '/comprar-mapa/comprar.js', '/quiz/', '/js/app.js', '/privacidade']) {
    const t = await (await pedir('GET', p)).text()
    assert.doesNotMatch(t, /12 minutos|para quem tem computador|Tenho um computador|Precisa de computador|formas de renda extra (ligadas|relacionadas)|algumas rendas para começar|confirmação de que você tem computador/i, p)
  }
  const home = await (await pedir('GET', '/')).text()
  assert.ok(home.includes('Entrevista de uns 8 minutos') && home.includes('As rendas que combinam com você ficam no Mapa da Renda Extra.'))
  const compra = await (await pedir('GET', '/comprar-mapa/comprar.js')).text()
  assert.ok(compra.includes('Se não for para você, peça o reembolso em até 7 dias.'))

  process.env.VENDAS_MAPA = 'abertas'
  try {
    // Compra sem o campo computador.
    const sem = await pedir('POST', '/api/mapa/checkout', { email: `t22.${sufixo}@exemplo.test`, firstName: 'Rui' })
    assert.equal(sem.status, 200)

    const email = `t22b.${sufixo}@exemplo.test`
    const { cookie: c, ref } = await comprar(email)
    const [p] = await db.$queryRawUnsafe('SELECT provider_payment_id FROM paid_purchases WHERE external_reference = ?', ref)
    const id = p.provider_payment_id
    assert.equal((await pedir('GET', '/api/caderno/painel', undefined, c)).status, 200)

    // Disputa aberta no cartão não tira o acesso de quem pagou.
    mp.pagamentos.set(id, { ...mp.pagamentos.get(id), status: 'in_mediation' })
    assert.equal((await (await avisoAssinado(id)).json()).resultado, 'ignorado')
    assert.equal((await pedir('GET', '/api/caderno/painel', undefined, c)).status, 200)

    // Reembolso: compra reembolsada, acesso encerrado, e-mail de confirmação uma vez só.
    mp.pagamentos.set(id, { ...mp.pagamentos.get(id), status: 'refunded' })
    const antes = emails.length
    assert.equal((await (await avisoAssinado(id)).json()).resultado, 'refunded')
    assert.equal(emails.length, antes + 1)
    const e = emails.at(-1)
    assert.deepEqual(e.to, [email])
    assert.equal(e.subject, 'Seu reembolso foi feito')
    assert.match(e.text, /Oi, Bia\.[\s\S]*O reembolso do Mapa da Renda Extra foi feito pelo Mercado Pago, na mesma forma de pagamento da compra\. O prazo para o valor aparecer depende do seu banco\.[\s\S]*O seu acesso ao Mapa foi encerrado\.[\s\S]*Obrigada por ter experimentado\./)
    assert.equal((await pedir('GET', '/api/caderno/painel', undefined, c)).status, 403)
    assert.equal((await (await avisoAssinado(id)).json()).resultado, 'ja_aplicado')
    assert.equal(emails.length, antes + 1, 'aviso repetido não manda outro e-mail')
    const [st] = await db.$queryRawUnsafe('SELECT status FROM paid_purchases WHERE external_reference = ?', ref)
    assert.equal(st.status, 'refunded')
    // Estorno no cartão (charged_back) também vira reembolso.
    const { ref: ref2 } = await comprar(`t22c.${sufixo}@exemplo.test`)
    const [p2] = await db.$queryRawUnsafe('SELECT provider_payment_id FROM paid_purchases WHERE external_reference = ?', ref2)
    mp.pagamentos.set(p2.provider_payment_id, { ...mp.pagamentos.get(p2.provider_payment_id), status: 'charged_back' })
    assert.equal((await (await avisoAssinado(p2.provider_payment_id)).json()).resultado, 'refunded')
    assert.equal(emails.at(-1).subject, 'Seu reembolso foi feito')
  } finally {
    delete process.env.VENDAS_MAPA
  }
})

test('T23: sequência só para quem aceitou, nos dias certos, para na compra; sair da lista na hora; lembrete de compra uma vez só', async () => {
  const { rodarSequencia, rodarLembretes } = await import('../src/emails-agendados.mjs')
  const { codigoDoResultado } = await import('../src/e1/compartilhar.mjs')
  const { protegerResultado } = await import('../src/e1/snapshot-legado.mjs')
  const op = { codigoDoResultado, protegerResultado }
  const DIA = 24 * 60 * 60 * 1000
  const para = (end) => emails.filter((e) => e.to[0] === end)
  const quiz = async (email, aceita) => {
    const s = await (await pedir('POST', '/api/quiz/session', { firstName: 'Lu', email, aceita_emails: aceita })).json()
    await fazerQuiz(email, 'Lu', NOTA_CRI_COM, s.session_token)
    // O e-mail do resultado sai em segundo plano: espera o registro.
    for (let i = 0; i < 50; i++) {
      const [l] = await db.$queryRawUnsafe("SELECT c.sent_at FROM communication_logs c JOIN leads l ON l.id = c.lead_id WHERE l.email = ? AND c.communication_type = 'quiz_result' AND c.status = 'sent' ORDER BY c.sent_at DESC LIMIT 1", email)
      if (l) return new Date(l.sent_at).getTime()
      await new Promise((r) => setTimeout(r, 100))
    }
    throw new Error('o e-mail do resultado não saiu para ' + email)
  }
  process.env.VENDAS_MAPA = 'abertas'
  try {
    // A caixa de aceite está no quiz.
    assert.match(await (await pedir('GET', '/quiz/')).text(), /id="campo-aceita-emails"[\s\S]*Quero receber e-mails da Habilidade Monetizada sobre o meu resultado e o Mapa\. Dá para sair quando quiser\./)

    const com = `t23a.${sufixo}@exemplo.test`, sem = `t23b.${sufixo}@exemplo.test`, sai = `t23c.${sufixo}@exemplo.test`
    const t0 = await quiz(com, true)
    const t0b = await quiz(sem, false)
    const t0c = await quiz(sai, true)
    const [lead] = await db.$queryRawUnsafe('SELECT marketing_opt_in AS ok FROM leads WHERE email = ?', com)
    assert.equal(Number(lead.ok), 1)

    // Antes de 1 dia: nada.
    await rodarSequencia(db, { ...op, agora: new Date(t0 + DIA - 60000) })
    assert.equal(para(com).filter((e) => !/resultado/i.test(e.subject) || /faz bem/.test(e.subject)).length, 0)

    // Dia 1: e-mail 1, com os perfis, o link do resultado e do Mapa com UTMs, e o link de sair.
    await rodarSequencia(db, { ...op, agora: new Date(t0 + DIA + 60000) })
    let seq = para(com).filter((e) => /faz bem|Quem está|dúvidas|continuam guardadas/.test(e.subject))
    assert.equal(seq.length, 1)
    assert.match(seq[0].subject, /^Lu, o que o seu jeito .+ \+ .+ faz bem$/)
    assert.match(seq[0].text, /Oi, Lu! Ontem você descobriu que o seu jeito combina/)
    assert.match(seq[0].text, /Ver o meu resultado: https:\/\/exemplo\.test\/resultado\/[^?\s]+\?utm_source=email&utm_medium=email&utm_campaign=email1_perfis/)
    assert.match(seq[0].text, /Conhecer o Mapa: https:\/\/exemplo\.test\/comprar-mapa\/\?utm_source=email&utm_medium=email&utm_campaign=email1_perfis/)
    assert.match(seq[0].headers['List-Unsubscribe'], /^<https:\/\/exemplo\.test\/sair\/[0-9a-f]{48}>$/)
    // Rodar de novo no mesmo dia, ou no dia 2: nada novo.
    await rodarSequencia(db, { ...op, agora: new Date(t0 + DIA + 120000) })
    await rodarSequencia(db, { ...op, agora: new Date(t0 + 2 * DIA + 60000) })
    assert.equal(para(com).filter((e) => /faz bem|Quem está|dúvidas|continuam guardadas/.test(e.subject)).length, 1)

    // Sem aceite: nenhum e-mail da sequência.
    await rodarSequencia(db, { ...op, agora: new Date(t0b + DIA + 60000) })
    assert.equal(para(sem).filter((e) => /faz bem/.test(e.subject)).length, 0)

    // Sair da lista funciona na hora.
    await rodarSequencia(db, { ...op, agora: new Date(t0c + DIA + 60000) })
    const e1c = para(sai).find((e) => /faz bem/.test(e.subject))
    const link = e1c.text.match(/Sair da lista: (https:\/\/exemplo\.test(\/sair\/[0-9a-f]{48}))/)
    const pg = await pedir('GET', link[2])
    assert.equal(pg.status, 200)
    assert.match(await pg.text(), /Pronto, você saiu da lista/)
    const [ls] = await db.$queryRawUnsafe('SELECT marketing_opt_in AS ok FROM leads WHERE email = ?', sai)
    assert.equal(Number(ls.ok), 0)
    await rodarSequencia(db, { ...op, agora: new Date(t0c + 3 * DIA + 60000) })
    assert.equal(para(sai).filter((e) => /Quem está/.test(e.subject)).length, 0)
    assert.equal((await pedir('GET', '/sair/' + 'a'.repeat(48))).status, 404)

    // Dia 3: e-mail 2, com o texto da Mariana e da Daiane.
    await rodarSequencia(db, { ...op, agora: new Date(t0 + 3 * DIA + 60000) })
    const e2 = para(com).find((e) => e.subject === 'Quem está por trás do Mapa')
    assert.match(e2.text, /Somos a Mariana e a Daiane\./)
    assert.match(e2.text, /utm_campaign=email2_quem_somos/)

    // Compra vinda do e-mail 2: a sequência para e o admin mostra a compra na linha do e-mail.
    await comprar(com, { origem: { utm_source: 'email', utm_medium: 'email', utm_campaign: 'email2_quem_somos' } })
    await rodarSequencia(db, { ...op, agora: new Date(t0 + 5 * DIA + 60000) })
    await rodarSequencia(db, { ...op, agora: new Date(t0 + 7 * DIA + 60000) })
    assert.equal(para(com).filter((e) => /dúvidas|continuam guardadas/.test(e.subject)).length, 0, 'parou na compra')

    // Lembrete de compra: só depois de 2 horas, uma vez só, e não para quem pagou.
    const ab = `t23d.${sufixo}@exemplo.test`
    assert.equal((await pedir('POST', '/api/mapa/checkout', { email: ab, firstName: 'Ana' })).status, 200)
    assert.equal((await pedir('POST', '/api/mapa/checkout', { email: ab, firstName: 'Ana' })).status, 200)
    await rodarLembretes(db, { agora: new Date(Date.now() + 60 * 60 * 1000) })
    assert.equal(para(ab).length, 0)
    await rodarLembretes(db, { agora: new Date(Date.now() + 2 * 60 * 60 * 1000 + 60000) })
    await rodarLembretes(db, { agora: new Date(Date.now() + 3 * 60 * 60 * 1000) })
    assert.equal(para(ab).length, 1)
    const lb = para(ab)[0]
    assert.equal(lb.subject, 'Seu Mapa ficou na metade do caminho')
    assert.match(lb.text, /Oi, Ana\. Você começou a compra do Mapa da Renda Extra, mas o pagamento não foi concluído\.[\s\S]*Continuar a compra: https:\/\/exemplo\.test\/comprar-mapa\/\?utm_source=email&utm_medium=email&utm_campaign=lembrete_compra[\s\S]*Se teve algum problema no pagamento, responda este e-mail que a gente ajuda\./)
    assert.equal(para(com).filter((e) => e.subject === 'Seu Mapa ficou na metade do caminho').length, 0, 'quem pagou não recebe')

    // Admin: uma linha por e-mail; a compra aparece no e-mail 2.
    const hash = await gerarHashSenha('senha da admin de teste')
    await garantirAdmin(db, () => {}, hash)
    await db.$executeRawUnsafe('DELETE FROM paid_login_attempts')
    const adm = cookieDe(await pedir('POST', '/api/conta/entrar', { email: EMAIL_ADMIN, senha: 'senha da admin de teste' }))
    const rel = await (await pedir('GET', '/api/admin/emails', undefined, adm)).json()
    assert.equal(rel.linhas.length, 5)
    const l2 = rel.linhas.find((l) => l.campanha === 'email2_quem_somos')
    assert.ok(l2.enviados >= 1 && l2.compras >= 1)
    assert.ok(rel.linhas.find((l) => l.campanha === 'email1_perfis').sairam >= 1)

    // /privacidade cita o lembrete.
    assert.match(await (await pedir('GET', '/privacidade')).text(), /Mandar um lembrete por e-mail se você começar a compra e não terminar\./)
  } finally {
    delete process.env.VENDAS_MAPA
  }
})
