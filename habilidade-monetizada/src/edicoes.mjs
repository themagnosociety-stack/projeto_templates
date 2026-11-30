/**
 * Edições feitas pela área administrativa no conteúdo (textos de perfis,
 * habilidades e rendas extras, e exclusão de rendas).
 *
 * Os pacotes de conteúdo (src/data/e1 e src/data/pago) continuam intocados e
 * conferidos pela impressão digital. As edições ficam no banco, na tabela
 * admin_content_edits, e são aplicadas por cima do pacote na hora de montar
 * um resultado ou um Mapa novo. Resultados e Mapas já entregues reabrem pelo
 * próprio snapshot, então uma edição nunca muda o que alguém já recebeu.
 *
 * Cada mudança também vai para admin_content_log com o antes e o depois, e
 * "voltar ao original" apaga a edição, devolvendo o texto do pacote.
 *
 * O estado fica em memória e é recarregado depois de cada gravação e, por
 * garantia, a cada minuto (se houver mais de um processo do servidor).
 */

import { randomUUID } from 'node:crypto'

/** Campos de texto que podem ser editados, por escopo e tipo. */
export const CAMPOS = {
  e1: {
    perfil: ['identity_phrase', 'short_definition'],
    habilidade: ['name', 'description', 'public_phrase'],
    renda: ['title', 'delivery', 'typical_request', 'public_condition'],
  },
  pago: {
    renda: ['title', 'delivery', 'typical_request', 'public_condition', 'scope_limit'],
    diag_pergunta: ['titulo', 'ajuda'],
    diag_opcao: ['texto'],
  },
  quiz: {
    pergunta: ['text'],
    opcao: ['text'],
  },
}
/** Campos que podem ficar vazios (o texto de ajuda é opcional). */
const OPCIONAIS = new Set(['ajuda'])
/** Tamanho máximo de cada campo (caracteres). */
export const LIMITE = { name: 80, title: 120, titulo: 200, texto: 200, text: 400, ajuda: 200 }
const LIMITE_PADRAO = 600

const vazio = () => ({ e1: new Map(), pago: new Map(), quiz: new Map() })
let estado = vazio()
let versao = 0

const chave = (tipo, id) => `${tipo}:${id}`

/** Versão do estado (muda a cada recarga com diferença), para os caches. */
export function versaoEdicoes() {
  return versao
}

/** A edição de um item, ou undefined. */
export function edicaoDe(escopo, tipo, id) {
  return estado[escopo]?.get(chave(tipo, id))
}

/** Troca o estado inteiro. Usado pela carga do banco e pelos testes. */
export function definirEdicoes(linhas) {
  const novo = vazio()
  for (const l of linhas) {
    if (!novo[l.scope]) continue
    let dados = {}
    try {
      dados = l.data ? JSON.parse(l.data) : {}
    } catch {
      dados = {}
    }
    const vazia = !Object.keys(dados).length && !l.deleted
    if (!vazia) novo[l.scope].set(chave(l.kind, l.item_id), { dados, excluida: Boolean(Number(l.deleted)) })
  }
  const antes = JSON.stringify([...estado.e1, ...estado.pago, ...estado.quiz])
  const depois = JSON.stringify([...novo.e1, ...novo.pago, ...novo.quiz])
  estado = novo
  if (antes !== depois) versao += 1
}

export async function carregarEdicoes(db) {
  const linhas = await db.$queryRawUnsafe('SELECT scope, kind, item_id, data, deleted FROM admin_content_edits')
  definirEdicoes(linhas)
}

let relogio = null
/** Recarrega a cada minuto. O timer não segura o processo aberto. */
export function vigiarEdicoes(db) {
  if (relogio) return
  relogio = setInterval(() => carregarEdicoes(db).catch(() => {}), 60_000)
  relogio.unref?.()
}

// ---------------------------------------------------------------- aplicar

/** O objeto com os textos editados por cima (ou o próprio objeto, sem edição). */
export function textosDe(escopo, tipo, id, obj) {
  return comTextos(escopo, tipo, id, obj)
}

function comTextos(escopo, tipo, id, obj) {
  const e = edicaoDe(escopo, tipo, id)
  if (!e || !Object.keys(e.dados).length) return obj
  const o = { ...obj }
  for (const k of CAMPOS[escopo][tipo]) if (typeof e.dados[k] === 'string') o[k] = e.dados[k]
  return o
}

/**
 * Conteúdo E1 com as edições. Sem edições, devolve o próprio pacote.
 *
 * - textos de perfis, habilidades e rendas trocados;
 * - nomes de habilidade trocados também nas listas de "habilidades
 *   relacionadas" das curadorias;
 * - rendas excluídas continuam no índice (para nada que as cite quebrar) e
 *   vão em `rendasExcluidas`, que a montagem tira da curadoria.
 */
export function aplicarE1(c) {
  if (!estado.e1.size) return c
  const perfis = new Map([...c.perfis].map(([k, p]) => [k, comTextos('e1', 'perfil', k, p)]))
  const renome = new Map()
  const habilidades = c.habilidades.map((h) => {
    const n = comTextos('e1', 'habilidade', h.skill_id, h)
    if (n.name !== h.name) renome.set(h.name, n.name)
    return n
  })
  const rendasExcluidas = new Set()
  const rendas = new Map(
    [...c.rendas].map(([k, r]) => {
      if (edicaoDe('e1', 'renda', k)?.excluida) rendasExcluidas.add(k)
      return [k, comTextos('e1', 'renda', k, r)]
    }),
  )
  const curadorias = renome.size
    ? new Map(
        [...c.curadorias].map(([k, cur]) => [
          k,
          {
            ...cur,
            highlight_skill_names: Object.fromEntries(
              Object.entries(cur.highlight_skill_names || {}).map(([id, nomes]) => [id, nomes.map((n) => renome.get(n) || n)]),
            ),
          },
        ]),
      )
    : c.curadorias
  return { ...c, perfis, habilidades, rendas, curadorias, rendasExcluidas }
}

/**
 * Conteúdo do Mapa pago com as edições: a biblioteca (de onde o Mapa novo
 * escolhe) perde as rendas excluídas; o índice `rendas` continua com todas,
 * porque planos de Mapas já feitos podem citá-las.
 */
export function aplicarPago(c) {
  if (!estado.pago.size) return c
  const rendas = new Map([...c.rendas].map(([k, r]) => [k, comTextos('pago', 'renda', k, r)]))
  const biblioteca = c.biblioteca.filter((r) => !edicaoDe('pago', 'renda', r.opportunity_id)?.excluida).map((r) => rendas.get(r.opportunity_id))
  return { ...c, biblioteca, rendas, diagnostico: aplicarDiagnostico(c.diagnostico) }
}

/** Alternativas do diagnóstico com os textos editados (id da edição: "fonte:chave"). */
function aplicarDiagnostico(d) {
  const t = (fonte, chave, texto) => {
    const e = edicaoDe('pago', 'diag_opcao', `${fonte}:${chave}`)
    return typeof e?.dados?.texto === 'string' ? e.dados.texto : texto
  }
  const novo = {}
  for (const [fonte, v] of Object.entries(d)) {
    if (fonte === 'blocos_q4') novo[fonte] = v
    else if (Array.isArray(v)) novo[fonte] = v.map((x) => [x[0], t(fonte, String(x[0]), x[1]), ...x.slice(2)])
    else novo[fonte] = Object.fromEntries(Object.entries(v).map(([k, o]) => [k, typeof o === 'string' ? t(fonte, k, o) : { ...o, texto: t(fonte, k, o.texto) }]))
  }
  return novo
}

// ---------------------------------------------------------------- gravar

/** Confere e limpa os campos enviados. Devolve { dados } ou { erro }. */
export function validarCampos(escopo, tipo, corpo) {
  const permitidos = CAMPOS[escopo]?.[tipo]
  if (!permitidos) return { erro: 'Tipo de conteúdo desconhecido.' }
  const dados = {}
  for (const k of permitidos) {
    if (corpo?.[k] === undefined) continue
    if (typeof corpo[k] !== 'string') return { erro: 'Texto inválido.' }
    const v = corpo[k].replace(/\s+/g, ' ').trim()
    if (!v && !OPCIONAIS.has(k)) return { erro: 'Nenhum texto pode ficar vazio.' }
    if (v.length > (LIMITE[k] || LIMITE_PADRAO)) return { erro: `Texto longo demais (máximo de ${LIMITE[k] || LIMITE_PADRAO} caracteres).` }
    dados[k] = v
  }
  return { dados }
}

async function registrar(db, { escopo, tipo, id, acao, antes, depois, por }) {
  await db.$executeRawUnsafe(
    'INSERT INTO admin_content_log (id, scope, kind, item_id, action, before_json, after_json, by_email, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(3))',
    randomUUID(),
    escopo,
    tipo,
    id,
    acao,
    antes === undefined ? null : JSON.stringify(antes),
    depois === undefined ? null : JSON.stringify(depois),
    por,
  )
}

async function linhaAtual(db, escopo, tipo, id) {
  const l = await db.$queryRawUnsafe('SELECT data, deleted FROM admin_content_edits WHERE scope = ? AND kind = ? AND item_id = ?', escopo, tipo, id)
  if (!l.length) return { dados: {}, excluida: false }
  let dados = {}
  try {
    dados = l[0].data ? JSON.parse(l[0].data) : {}
  } catch {}
  return { dados, excluida: Boolean(Number(l[0].deleted)) }
}

async function gravarLinha(db, escopo, tipo, id, dados, excluida, por) {
  await db.$executeRawUnsafe(
    'INSERT INTO admin_content_edits (scope, kind, item_id, data, deleted, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(3)) ' +
      'ON DUPLICATE KEY UPDATE data = VALUES(data), deleted = VALUES(deleted), updated_by = VALUES(updated_by), updated_at = VALUES(updated_at)',
    escopo,
    tipo,
    id,
    Object.keys(dados).length ? JSON.stringify(dados) : null,
    excluida ? 1 : 0,
    por,
  )
}

/**
 * Grava textos novos. `original` é o item como está no pacote: um campo que
 * volta a ser igual ao original deixa de ser edição.
 */
export async function salvarTextos(db, { escopo, tipo, id, dados, original, por }) {
  const atual = await linhaAtual(db, escopo, tipo, id)
  const novo = { ...atual.dados }
  for (const [k, v] of Object.entries(dados)) {
    if (v === original[k]) delete novo[k]
    else novo[k] = v
  }
  await gravarLinha(db, escopo, tipo, id, novo, atual.excluida, por)
  await registrar(db, { escopo, tipo, id, acao: 'editar', antes: atual.dados, depois: novo, por })
  await carregarEdicoes(db)
}

/** Volta todos os textos de um item ao original do pacote. */
export async function voltarAoOriginal(db, { escopo, tipo, id, por }) {
  const atual = await linhaAtual(db, escopo, tipo, id)
  await gravarLinha(db, escopo, tipo, id, {}, atual.excluida, por)
  await registrar(db, { escopo, tipo, id, acao: 'original', antes: atual.dados, depois: {}, por })
  await carregarEdicoes(db)
}

/** Exclui (excluir = true) ou restaura (false) uma renda. */
export async function marcarExcluida(db, { escopo, id, excluir, por }) {
  const atual = await linhaAtual(db, escopo, 'renda', id)
  await gravarLinha(db, escopo, 'renda', id, atual.dados, excluir, por)
  await registrar(db, { escopo, tipo: 'renda', id, acao: excluir ? 'excluir' : 'restaurar', por })
  await carregarEdicoes(db)
}
