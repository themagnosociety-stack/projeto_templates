/**
 * Plano de 30 dias de uma renda (Doc 14). Mesma regra de
 * revisao/mapa_pago/sprints.py (montar_sprint), conferida pelo teste.
 *
 * Sem referência de preço da internet: o plano dá o roteiro para a pessoa
 * pesquisar e uma base (perto do menor valor para quem começa; o que já
 * cobra para quem já fez por dinheiro).
 */

import { carregarConteudoPago, VERSAO_MAPA, VERSAO_MAPA_V1 } from './conteudo.mjs'
import { montarPlanoV2 } from './planos2.mjs'

/** Primeira letra minúscula, menos em siglas (as duas primeiras letras maiúsculas, como "TikTok" não é, "ENEM" é). */
function minuscula(s) {
  if (!s) return s
  const dois = s.slice(0, 2)
  const maiusculas = dois === dois.toUpperCase() && dois !== dois.toLowerCase()
  return maiusculas ? s : s.charAt(0).toLowerCase() + s.slice(1)
}

/**
 * @param id renda
 * @param perfil { horas, a_vontade, ja_faz, aprender }
 */
export function montarPlano(id, perfil = {}, versao = VERSAO_MAPA) {
  if (versao !== VERSAO_MAPA_V1) return montarPlanoV2(id, perfil, versao)
  const C = carregarConteudoPago(versao)
  const r = C.rendas.get(id)
  const f = C.planos.fichas[id]
  if (!r || !f) return null

  const poucasHoras = perfil.horas === 'até 5'
  const timida = !(perfil.a_vontade ?? ['oferecer']).includes('oferecer')
  const amostras = poucasHoras ? f.amostras.replace(/\b(3|4|5)\b/, '2') : f.amostras
  const valores = {
    comecar: f.comecar,
    amostras,
    pacote: f.pacote,
    publico: f.publico,
    mensagem: f.mensagem,
    onde: minuscula(r.channels.replace(/\.+$/, '')),
    limite: r.scope_limit || 'nada além do pacote combinado; pedido extra é orçado à parte.',
    preco: perfil.ja_faz ? C.planos.preco.ja_faz : C.planos.preco.comecando,
    qtd_ofertas: poucasHoras ? 5 : 10,
  }
  const preencher = (t) => t.replace(/\{(\w+)\}/g, (_, k) => String(valores[k]))
  const modelo = C.planos.modelos[r.modelo_plano]

  const etapas = C.planos.etapas.map(([nome, dias], i) => {
    const lista = modelo.etapas[i].map(preencher)
    if (i === 0) {
      for (const ferramenta of perfil.aprender || []) {
        lista.unshift(
          `Aprenda o básico de: ${ferramenta}. Um tutorial gratuito de 1 hora no YouTube basta para este teste.`,
        )
      }
    }
    if (i === 3 && timida) {
      lista.unshift('Comece pelas pessoas que você já conhece: é mais fácil, e conhecidos indicam para outros.')
    }
    return { nome, dias, tarefas: lista }
  })
  return {
    opportunity_id: id,
    titulo: r.title,
    modelo: modelo.nome,
    etapas,
    avaliacao: C.planos.avaliacao,
    saidas: C.planos.saidas,
    medida_de_sucesso: C.planos.medida_de_sucesso,
  }
}
