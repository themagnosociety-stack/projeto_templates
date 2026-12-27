/**
 * Respostas do diagnóstico pago (Doc 12 §2): 11 perguntas, todas de escolha.
 *
 * Confere cada valor contra a lista de alternativas do conteúdo versionado.
 * Nada que venha do navegador entra na regra sem passar por aqui.
 */

import { carregarConteudoPago, VERSAO_MAPA, VERSAO_MAPA_V1 } from './conteudo.mjs'
import { validarRespostasV2 } from './diagnostico2.mjs'

const LISTAS = ['pedem', 'facil', 'cansa', 'sabe_usar', 'ja_recebeu', 'a_vontade']
const UNICAS = ['horas', 'horario_fixo', 'investimento', 'aparelho', 'formato']
export const CAMPOS = [...LISTAS, ...UNICAS]

/**
 * @param bruto objeto vindo do navegador
 * @param parcial true para o rascunho salvo a cada página (aceita perguntas em branco)
 * @returns {{ok: true, respostas} | {ok: false, campo}}
 */
export function validarRespostas(bruto, { parcial = false, versao = VERSAO_MAPA } = {}) {
  if (versao !== VERSAO_MAPA_V1) return validarRespostasV2(bruto, { parcial, versao })
  const D = carregarConteudoPago(versao).diagnostico
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return { ok: false, campo: 'respostas' }

  const opcoes = new Set(Object.keys(D.opcoes).map(Number))
  const q4 = new Set(Object.keys(D.q4).map(Number))
  const vontade = new Set(D.a_vontade.map(([v]) => v))
  const valores = (lista) => lista.map(([v]) => v)
  const unicas = {
    horas: valores(D.horas),
    horario_fixo: valores(D.horario_fixo),
    investimento: valores(D.investimento),
    aparelho: valores(D.aparelho),
    formato: valores(D.formato),
  }

  const r = {}
  for (const campo of LISTAS) {
    const v = bruto[campo]
    if (v === undefined || v === null) {
      if (parcial) continue
      return { ok: false, campo }
    }
    if (!Array.isArray(v) || v.length > 30) return { ok: false, campo }
    const permitido = campo === 'a_vontade' ? vontade : campo === 'sabe_usar' || campo === 'ja_recebeu' ? q4 : opcoes
    if (!v.every((x) => permitido.has(x))) return { ok: false, campo }
    const unicos = [...new Set(v)]
    r[campo] = campo === 'a_vontade' ? unicos : unicos.sort((a, b) => a - b)
  }
  for (const campo of UNICAS) {
    const v = bruto[campo]
    if (v === undefined || v === null) {
      if (parcial) continue
      return { ok: false, campo }
    }
    if (!unicas[campo].includes(v)) return { ok: false, campo }
    r[campo] = v
  }
  // A pergunta 5 só mostra o que foi marcado na 4.
  if (r.ja_recebeu) {
    const sabe = new Set(r.sabe_usar || [])
    r.ja_recebeu = r.ja_recebeu.filter((x) => sabe.has(x))
  }
  return { ok: true, respostas: r }
}
