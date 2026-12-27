/**
 * Regra do Mapa a partir da versão HM_MAPA_V2 (T12 e T13, aprovadas em 22 e 23/12/2026).
 *
 * A combinação dos perfis define o caminho (a profissão do par, aba "Rendas por
 * combinação"); a entrevista escolhe por qual renda começar e o que tirar.
 *
 * 1. Travas e filtros: rendas de escrita, idioma, IA e tráfego pago só para quem
 *    marcou o que elas pedem; o que a pessoa não aceita fazer (vídeo, chamada,
 *    ir até o cliente) sai.
 * 2. Pontuação: "já fiz por dinheiro" e "já me pediram" valem mais que "faço bem";
 *    experiência, rede, temas e formato somam; o que cansa tira.
 * 3. As 3 mais indicadas saem do caminho do par. Exceção: experiência mais rede
 *    trazem para a nº 1 uma renda de fora do caminho. As 4 que também funcionam
 *    podem vir das rendas de cada perfil.
 * 4. Nunca como principal: as rendas marcadas assim e, para quem só tem celular,
 *    as marcadas "Não" em Só celular.
 */

import { carregarConteudoPago } from './conteudo.mjs'

const MODELO_DO_FORMATO = { avulso: ['servico_avulso', 'ensino_consultoria'], mensal: ['clientes_fixos'], produto: ['produto_digital'] }
// V2: as duas faixas acima de R$ 1.000; V3: as duas acima de R$ 700 (o valor mais alto vai até R$ 1.500).
const OBJETIVO_ALTO = new Set(['1000a2000', 'mais2000', '700a1000', '1000a1500'])

/** Junta as respostas da Parte 1 (uma lista por área) numa lista só. */
export function fazBem(resp) {
  const out = []
  for (const [k, v] of Object.entries(resp)) if (k.startsWith('faz_') && Array.isArray(v)) out.push(...v)
  return [...new Set(out)]
}

export function montarMapaV2(resp, perfis, versao) {
  const C = carregarConteudoPago(versao)
  const G = C.regra
  const P = G.pesos
  const D = C.diagnostico
  const rotulo = {}
  for (const [area] of D.areas) for (const [id, txt] of D[`faz_bem_${area}`]) rotulo[id] = txt
  const rotuloDe = (lista, id) => (lista.find((x) => x[0] === id) || [id, id])[1]
  const baixa = (s) => s.charAt(0).toLowerCase() + s.slice(1)

  const bem = new Set(fazBem(resp))
  const dinheiro = new Set(resp.ja_dinheiro || [])
  const pedem = new Set(resp.pedem || [])
  const cansa = new Set(resp.cansa || [])
  const exp = new Set((resp.experiencia || []).filter((x) => x !== 'nunca'))
  const rede = new Set((resp.rede || []).filter((x) => x !== 'nao_sei'))
  const temas = new Set(resp.temas || [])
  const vontade = new Set(resp.a_vontade || [])
  const poucasHoras = resp.horas === 'até 5'

  const chave = perfis.length === 2 ? [...perfis].sort().join('_') : null
  const caminho = chave ? G.caminhos[chave] : null
  const noCaminho = new Map((caminho?.rendas || []).map((id, i) => [id, i]))
  const dosPerfis = (r) => !perfis.length || r.perfis.some((p) => perfis.includes(p))

  const travaOk = (t) => {
    const regra = G.travas[t]
    if (!regra) return true
    if (!regra.qualquer.some((o) => bem.has(o))) return false
    if (regra.dinheiro && !regra.dinheiro.some((o) => dinheiro.has(o))) return false
    return true
  }

  const fora = {}
  const itens = []
  for (const r of C.biblioteca) {
    const id = r.opportunity_id
    const trava = r.travas.find((t) => !travaOk(t))
    if (trava) { fora[id] = `trava: ${trava}`; continue }
    const naoAceita = r.pede.find((p) => !vontade.has(p))
    if (naoAceita) { fora[id] = `não aceita: ${naoAceita}`; continue }

    const hab = r.habilidades
    const hBem = hab.filter((h) => bem.has(h))
    const hPedem = hab.filter((h) => pedem.has(h))
    const hDinheiro = hab.filter((h) => dinheiro.has(h))
    const hCansa = hab.filter((h) => cansa.has(h))
    const eExp = r.experiencia.filter((e) => exp.has(e))
    const eRede = r.rede.filter((e) => rede.has(e))
    const eTema = r.temas.filter((e) => temas.has(e))
    let s = P.faz_bem * hBem.length + P.pedem * hPedem.length + P.dinheiro * hDinheiro.length + P.cansa * hCansa.length
    if (eExp.length) s += P.experiencia
    if (eRede.length) s += P.rede
    if (eTema.length) s += P.tema
    if ((MODELO_DO_FORMATO[resp.formato] || []).includes(r.modelo_plano)) s += P.formato
    if (noCaminho.has(id)) s += P.caminho
    if (r.forca === 'Forte') s += P.forca
    if (r.modelo_plano === 'clientes_fixos' && OBJETIVO_ALTO.has(resp.objetivo)) s += 1
    if (resp.objetivo === 'ate300' && ['servico_avulso', 'produto_digital'].includes(r.modelo_plano)) s += 1
    if (resp.situacao === 'A' && noCaminho.get(id) === 0) s += 1
    if (poucasHoras && r.modelo_plano === 'clientes_fixos') s -= 2

    const avisos = []
    let podePrincipal = r.principal
    if (!r.principal) avisos.push('alternativa extra: não entra como renda principal')
    if (r.so_celular === 'Não') {
      if (resp.aparelho === 'celular') { podePrincipal = false; avisos.push('precisa de computador') }
      else if (resp.aparelho === 'computador_as_vezes') avisos.push('pede computador com frequência')
    }
    if (r.remuneracao === 'comissão') avisos.push('ganho só por comissão')
    if (r.remuneracao === 'plataforma') avisos.push('as tarefas dependem da plataforma')
    if (poucasHoras && r.modelo_plano === 'clientes_fixos') avisos.push('um cliente fixo pede mais de 5 horas por semana')
    if (!vontade.has('oferecer') && !['plataforma', 'produto'].includes(r.remuneracao)) avisos.push('pede oferecer seu trabalho para quem ainda não conhece')

    const motivos = []
    if (hDinheiro.length) motivos.push('você já fez por dinheiro: ' + hDinheiro.map((h) => baixa(rotulo[h])).join('; '))
    if (hPedem.length) motivos.push('as pessoas te pedem ajuda com: ' + hPedem.map((h) => baixa(rotulo[h])).join('; '))
    if (hBem.length && motivos.length < 2) motivos.push('você faz bem: ' + hBem.map((h) => baixa(rotulo[h])).join('; '))
    if (eExp.length && motivos.length < 3) motivos.push('combina com a sua experiência em ' + eExp.map((e) => baixa(rotuloDe(D.experiencia, e))).join(' e '))
    if (noCaminho.has(id) && caminho) motivos.push(`faz parte de “${caminho.profissao}”, a profissão que nasce da combinação dos seus perfis`)

    itens.push({
      id, r, pontos: s, motivos: motivos.slice(0, 3), avisos,
      ja_faz: hDinheiro.length > 0, aprender: [],
      sinais: hBem.length + hPedem.length + hDinheiro.length,
      caminho: noCaminho.has(id) ? noCaminho.get(id) : null,
      podePrincipal, comissao: r.remuneracao === 'comissão',
      excecao: eExp.length > 0 && eRede.length > 0 && hab.some((h) => bem.has(h) || dinheiro.has(h) || pedem.has(h)),
      dosPerfis: dosPerfis(r),
    })
  }

  const porPontos = (a, b) => b.pontos - a.pontos || b.sinais - a.sinais || (a.caminho ?? 99) - (b.caminho ?? 99) || (a.id < b.id ? -1 : 1)

  // ------------------------------------------------ as 3 mais indicadas (do caminho do par)
  const doCaminho = itens.filter((x) => x.caminho !== null && x.podePrincipal).sort(porPontos)
  if (resp.situacao === 'A' || resp.situacao === 'B') {
    // Situações A e B: a porta de entrada do caminho vem primeiro quando a pontuação dela está
    // perto da melhor (T13; caso Larissa do teste de mesa, aprovado em 27/12/2026). Na A, a
    // renda mensal fica como próximo passo; na B, o caminho segue da porta em diante.
    const porta = doCaminho.find((x) => x.caminho === Math.min(...doCaminho.map((y) => y.caminho)))
    if (porta && porta.pontos >= doCaminho[0].pontos - 3) {
      doCaminho.splice(doCaminho.indexOf(porta), 1)
      doCaminho.unshift(porta)
    }
  }
  let tres = doCaminho.slice(0, G.principais)

  // Exceção (teste de mesa, conclusão 2): experiência mais rede trazem uma renda de fora do caminho para a nº 1.
  const excecao = itens.filter((x) => x.caminho === null && x.podePrincipal && x.excecao).sort(porPontos)[0]
  // Só vale com folga de pelo menos 2 pontos sobre a nº 1 do caminho (decisão de 27/12/2026, casos Larissa e Joana).
  if (excecao && (!tres.length || excecao.pontos >= tres[0].pontos + G.folga_excecao)) {
    tres = [excecao, ...tres].slice(0, G.principais)
  }
  // Caminho curto ou sem par: completa com as rendas de cada perfil que podem ser principal.
  for (const x of itens.filter((y) => y.dosPerfis && y.podePrincipal && y.pontos > 0).sort(porPontos)) {
    if (tres.length >= G.principais) break
    if (!tres.includes(x)) tres.push(x)
  }
  // Conclusão 3: começo possível para quem só tem celular e nada mais serviu.
  if (!tres.length && resp.aparelho === 'celular') {
    for (const id of G.comeco_possivel) {
      const x = itens.find((y) => y.id === id && y.podePrincipal)
      if (x && tres.length < G.principais) tres.push(x)
    }
  }
  // Conclusão 5: caminho por comissão vem junto com um serviço pago por trabalho.
  if (tres.length && tres.every((x) => x.comissao)) {
    const pago = itens.filter((x) => !x.comissao && x.podePrincipal && x.dosPerfis && x.r.remuneracao === 'por trabalho').sort(porPontos)[0]
    if (pago) tres = [...tres.slice(0, G.principais - 1), pago]
  }
  if (tres.length && tres[0].comissao) {
    const i = tres.findIndex((x) => !x.comissao)
    if (i > 0) tres = [tres[i], ...tres.filter((_, j) => j !== i)]
  }

  // ------------------------------------------------ as 4 que também funcionam (rendas de cada perfil)
  const usadas = new Set(tres.map((x) => x.id))
  const quatro = []
  for (const x of itens.filter((y) => y.dosPerfis && !usadas.has(y.id) && y.pontos > 0).sort(porPontos)) {
    if (quatro.length >= G.outras) break
    quatro.push(x)
  }

  const limpar = (x) => ({ id: x.id, pontos: x.pontos, motivos: x.motivos, avisos: x.avisos, aprender: x.aprender, ja_faz: x.ja_faz })
  return {
    versao,
    profissao: caminho ? { par: caminho.par, nome: caminho.profissao } : null,
    situacao: resp.situacao || null,
    prioritarias: tres.map(limpar),
    fortes: quatro.map(limpar),
    adicionais: [],
    bonus: [],
    fora,
    aviso_topo: null,
  }
}
