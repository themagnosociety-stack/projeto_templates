/**
 * Respostas da entrevista nova do Mapa (T13, a partir de HM_MAPA_V2).
 *
 * Confere cada valor contra as alternativas do conteúdo versionado. As duas
 * respostas de texto (só na situação C) são curtas e perdem e-mails e telefones,
 * porque vão para o prompt da IA (T14), que nunca leva dados de contato.
 */

import { carregarConteudoPago } from './conteudo.mjs'

export const TEXTO_MAX = 120
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/g
const TELEFONE = /(\+?\d[\d\s().-]{7,}\d)/g

/** Texto curto e sem dados de contato. */
export function limparTexto(v) {
  return String(v)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(EMAIL, '')
    .replace(TELEFONE, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, TEXTO_MAX)
}

export function camposV2(D) {
  const areas = D.areas.map(([a]) => `faz_${a}`)
  return {
    areas,
    listas: [...areas, 'ja_dinheiro', 'pedem', 'cansa', 'experiencia', 'temas', 'rede', 'a_vontade'],
    unicas: ['situacao', 'formacao', 'objetivo', 'horas', 'horario_fixo', 'investimento', 'aparelho', 'formato'],
  }
}

export function validarRespostasV2(bruto, { parcial = false, versao } = {}) {
  const D = carregarConteudoPago(versao).diagnostico
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return { ok: false, campo: 'respostas' }
  const { areas, listas, unicas } = camposV2(D)
  const ids = (lista) => new Set(lista.map(([v]) => v))
  const permitido = {
    ja_dinheiro: null, pedem: null, cansa: null, // conferidas depois, contra o que a pessoa marcou
    experiencia: ids(D.experiencia), temas: ids(D.temas), rede: ids(D.rede), a_vontade: ids(D.a_vontade),
  }
  for (const [a] of D.areas) permitido[`faz_${a}`] = ids(D[`faz_bem_${a}`])
  const todasHab = new Set(areas.flatMap((c) => [...permitido[c]]))

  const r = {}
  for (const campo of listas) {
    const v = bruto[campo]
    if (v === undefined || v === null) {
      if (parcial || ['ja_dinheiro', 'pedem', 'cansa'].includes(campo)) continue
      return { ok: false, campo }
    }
    if (!Array.isArray(v) || v.length > 40) return { ok: false, campo }
    const ok = permitido[campo] || todasHab
    if (!v.every((x) => typeof x === 'string' && ok.has(x))) return { ok: false, campo }
    r[campo] = [...new Set(v)]
  }
  if (r.temas && r.temas.length > 3) return { ok: false, campo: 'temas' }
  if (r.experiencia?.includes('nunca') && r.experiencia.length > 1) r.experiencia = r.experiencia.filter((x) => x !== 'nunca')

  for (const campo of unicas) {
    const v = bruto[campo]
    if (v === undefined || v === null) {
      if (parcial) continue
      return { ok: false, campo }
    }
    if (!D[campo].some(([x]) => x === v)) return { ok: false, campo }
    r[campo] = v
  }
  // Só quem tem formação responde se gostaria de ajudar outras pessoas com esse conhecimento (T15, etapa 5).
  if (r.formacao === 'sim') {
    const v = bruto.ajudar
    if (v !== undefined && v !== null) {
      if (!D.ajudar.some(([x]) => x === v)) return { ok: false, campo: 'ajudar' }
      r.ajudar = v
    } else if (!parcial) return { ok: false, campo: 'ajudar' }
  }
  // Situação C: o que a pessoa faz e para quem vende, em texto curto.
  for (const campo of ['oque_faz', 'para_quem']) {
    const v = bruto[campo]
    if (v === undefined || v === null || v === '') {
      if (!parcial && r.situacao === 'C') return { ok: false, campo }
      continue
    }
    if (typeof v !== 'string') return { ok: false, campo }
    const t = limparTexto(v)
    if (!t && !parcial && r.situacao === 'C') return { ok: false, campo }
    if (t) r[campo] = t
  }
  if (r.situacao && r.situacao !== 'C') { delete r.oque_faz; delete r.para_quem }

  // A Parte 2 só mostra o que a pessoa marcou na Parte 1.
  const marcadas = new Set(areas.flatMap((c) => r[c] || []))
  for (const campo of ['ja_dinheiro', 'pedem', 'cansa']) {
    if (r[campo]) r[campo] = r[campo].filter((x) => marcadas.has(x))
    else if (!parcial) r[campo] = []
  }
  return { ok: true, respostas: r }
}
