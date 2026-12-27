/**
 * Regra que transforma as respostas do diagnóstico pago nas rendas do Mapa.
 *
 * É a mesma regra de revisao/mapa_pago/montar_mapa.py (Doc 12 §3), portada
 * linha a linha. O teste tests/pago.test.mjs compara o resultado daqui com o
 * do Python em 62 casos, para as duas nunca se separarem.
 *
 * 1. Filtros: tiram o que a pessoa não consegue ou não aceita fazer.
 * 2. Pontuação: soma os sinais das respostas sobre cada renda.
 * 3. Camadas: 5 prioritárias, 5 fortes e 11 adicionais, mais até 3 presenciais
 *    como bônus. Sem completar artificialmente.
 */

import { carregarConteudoPago, VERSAO_MAPA, VERSAO_MAPA_V1 } from './conteudo.mjs'
import { montarMapaV2 } from './mapa2.mjs'

const AVISO_PROSPECTAR =
  'Quase todas estas rendas pedem que você ofereça seu trabalho para quem ainda não conhece. ' +
  'O plano de 30 dias mostra como fazer isso passo a passo.'

const inter = (a, b) => a.filter((x) => b.has(x))
const minusculaInicial = (s) => s.charAt(0).toLowerCase() + s.slice(1)

/** Ordenação do Python: números do maior para o menor, depois o ID em ordem de texto. */
const porId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)

/**
 * @param resp respostas já validadas (ver validarRespostas em diagnostico.mjs)
 * @param perfis [principal, secundário] do quiz gratuito, ou [] se não houver
 */
export function montarMapa(resp, perfis = [], versao = VERSAO_MAPA) {
  if (versao !== VERSAO_MAPA_V1) return montarMapaV2(resp, perfis, versao)
  const C = carregarConteudoPago(versao)
  const { pesos: P, horas: HORAS, investimento: INVEST, opcoes_curtas: CURTAS } = C.regra
  const Q4 = C.diagnostico.q4

  const doPerfil = new Set()
  for (const p of perfis) for (const id of C.regra.habilidades_por_perfil[p] || []) doPerfil.add(id)
  if (perfis.length === 2) {
    for (const [par, ids] of Object.entries(C.regra.combinadas_por_par)) {
      const lados = par.split('_').slice(1)
      if (lados.length === 2 && lados.includes(perfis[0]) && lados.includes(perfis[1]) && perfis[0] !== perfis[1]) {
        for (const id of ids) doPerfil.add(id)
      }
    }
  }

  const q4 = new Set(resp.sabe_usar)
  const q5 = new Set(resp.ja_recebeu)
  const vontade = new Set(resp.a_vontade)
  const facilSet = new Set(resp.facil)
  const pedemSet = new Set(resp.pedem)
  const cansaSet = new Set(resp.cansa)
  const online = []
  const bonus = []
  const fora = {}

  for (const r of C.biblioteca) {
    const rid = r.opportunity_id
    let motivo = null
    // ---------------- filtros
    if (resp.aparelho === 'celular' && r.aparelho === 'computador') motivo = 'precisa de computador'
    else if (HORAS[r.horas_semana] > HORAS[resp.horas] + 1) motivo = 'pede muito mais horas'
    else if (r.horario_fixo && !resp.horario_fixo) motivo = 'pede horário fixo'
    else if (INVEST[r.investimento] > INVEST[resp.investimento]) motivo = 'pede mais investimento'
    else if (r.video_audio === 'obrigatório' && !vontade.has('video') && !vontade.has('audio'))
      motivo = 'exige aparecer em vídeo ou áudio'
    else if (rid === 'PG005' && !vontade.has('audio')) motivo = 'exige gravar a própria voz'
    else if (r.conversar_clientes === 'sim' && !vontade.has('mensagem')) motivo = 'exige conversar com clientes'
    else if (r.remuneracao === 'comissão' && !vontade.has('oferecer') && !vontade.has('vender'))
      motivo = 'paga só por comissão'

    const aprender = []
    if (!motivo) {
      for (const grupo of r.requisitos_q4) {
        if (grupo.some((o) => q4.has(o))) continue
        const faceis = grupo.filter((o) => Q4[String(o)].facil)
        if (faceis.length) aprender.push(Q4[String(faceis[0])].texto)
        else {
          motivo = 'exige: ' + Q4[String(grupo[0])].texto
          break
        }
      }
    }
    if (motivo) {
      fora[rid] = motivo
      continue
    }

    // ---------------- pontuação
    const opc = r.opcoes_diagnostico
    const facil = inter(opc, facilSet)
    const pedem = inter(opc, pedemSet)
    const cansa = inter(opc, cansaSet)
    const exigidas = [...new Set(r.requisitos_q4.flat())]
    const recebeu = exigidas.filter((o) => q5.has(o)).sort((a, b) => a - b)
    const dinheiro = recebeu.length > 0
    let s = P.facil * facil.length + P.pedem * pedem.length + P.cansa * cansa.length
    s += P.dinheiro * (dinheiro ? 1 : 0) + P.aprender * aprender.length
    if (resp.formato !== 'tanto faz' && r.formato.includes(resp.formato)) s += P.formato
    const avisos = aprender.map((a) => `precisa aprender antes: ${a}`)
    const maisHoras = HORAS[r.horas_semana] > HORAS[resp.horas]
    if (maisHoras) avisos.push(`pede ${r.horas_semana} horas por semana para começar`)
    if (r.prospectar === 'sim' && !vontade.has('oferecer')) s += P.prospectar
    if (r.remuneracao === 'comissão') avisos.push('ganho só por comissão')
    if (r.anchor_skill_ids.some((id) => doPerfil.has(id))) s += P.perfil
    if (r.remuneracao === 'por trabalho' && !r.tem_evidencia_contratacao) s += P.sem_evidencia
    const sinais = facil.length + pedem.length + (dinheiro ? 1 : 0)

    const ordem = (l) => [...l].sort((a, b) => a - b)
    let motivos = []
    if (dinheiro) motivos.push('você já ganhou dinheiro com ' + recebeu.map((o) => minusculaInicial(Q4[String(o)].texto)).join(', '))
    if (facil.length) motivos.push('você faz com facilidade: ' + ordem(facil).map((o) => CURTAS[String(o)]).join('; '))
    if (pedem.length) motivos.push('as pessoas te pedem ajuda para ' + ordem(pedem).map((o) => CURTAS[String(o)]).join('; '))
    motivos = motivos.slice(0, 2)

    const item = {
      id: rid,
      pontos: s,
      sinais,
      motivos,
      avisos,
      aprender,
      ja_faz: dinheiro,
      familia: r.opportunity_family,
      _facil: facil.length > 0,
      _comissao: r.remuneracao === 'comissão',
      _cansa: cansa.length > 0,
      _maisHoras: maisHoras,
    }
    ;(r.modalidade === 'presencial' ? bonus : online).push(item)
  }

  online.sort((a, b) => b.pontos - a.pontos || b.sinais - a.sinais || porId(a, b))
  bonus.sort((a, b) => b.pontos - a.pontos || porId(a, b))

  // ---------------- camadas (T07, 23/12/2026: 3 mais indicadas + 4 que também funcionam)
  // As 3 principais saem das "aptas" (até max_familia_prioritarias por família). Se não houver
  // 3 aptas, completam com as melhores que também combinam; as 4 seguintes vêm das que combinam
  // e, se faltar, das que tiveram algum sinal. Sem candidatas suficientes, o Mapa mostra as que há.
  const PRINCIPAIS = 3
  const OUTRAS = 4
  const combina = (x) => x.sinais >= 1 && !x._comissao && !x._cansa && !x._maisHoras
  const prioritarias = []
  const fam = {}
  for (const x of online) {
    const apta =
      (x._facil || x.ja_faz) && x.sinais >= 2 && !x._comissao && !x.aprender.length && !x._cansa && !x._maisHoras
    if (prioritarias.length < PRINCIPAIS && apta && (fam[x.familia] || 0) < C.regra.max_familia_prioritarias) {
      prioritarias.push(x)
      fam[x.familia] = (fam[x.familia] || 0) + 1
    }
  }
  for (const x of online) {
    if (prioritarias.length >= PRINCIPAIS) break
    if (!prioritarias.includes(x) && combina(x)) prioritarias.push(x)
  }
  const fortes = []
  for (const x of online) {
    if (fortes.length >= OUTRAS) break
    if (!prioritarias.includes(x) && combina(x)) fortes.push(x)
  }
  for (const x of online) {
    if (fortes.length >= OUTRAS) break
    if (!prioritarias.includes(x) && !fortes.includes(x) && x.sinais >= 1 && x.pontos > 0) fortes.push(x)
  }

  const limpar = (x) => ({
    id: x.id,
    pontos: x.pontos,
    motivos: x.motivos,
    avisos: x.avisos,
    aprender: x.aprender,
    ja_faz: x.ja_faz,
  })
  return {
    versao,
    prioritarias: prioritarias.map(limpar),
    fortes: fortes.map(limpar),
    // Saíram na T07 (adicionais e presenciais); os campos ficam vazios para os Mapas antigos e novos lerem igual.
    adicionais: [],
    bonus: [],
    fora,
    aviso_topo: vontade.has('oferecer') ? null : AVISO_PROSPECTAR,
  }
}
