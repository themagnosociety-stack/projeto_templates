/**
 * Mapa pago a partir da HM_MAPA_V2 (T12, T13, T14 e T16).
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { montarMapa } from '../src/pago/mapa.mjs'
import { montarPlano } from '../src/pago/planos.mjs'
import { carregarConteudoPago, VERSAO_MAPA } from '../src/pago/conteudo.mjs'
import { validarRespostas } from '../src/pago/diagnostico.mjs'
import { promptAB, promptC } from '../src/pago/planos2.mjs'

const V2 = 'HM_MAPA_V2'
const C = () => carregarConteudoPago(V2)
// Campos que a própria pessoa preenche (nome de quem recebe a mensagem, preço, dia, nicho escolhido...).
const DA_PESSOA = new Set(['nome', 'dia', 'nicho', 'destino', 'tema', 'idioma'])

const BASE = {
  situacao: 'A',
  faz_criar: [], faz_escrever: [], faz_falar: [], faz_organizar: [], faz_pessoas: [], faz_tecnologia: [], faz_internet: [], faz_ia: [],
  ja_dinheiro: [], pedem: [], cansa: [], experiencia: ['nunca'], formacao: 'nao', temas: [], rede: ['nao_sei'],
  objetivo: '300a1000', horas: '5 a 10', horario_fixo: false, investimento: 'nenhum', aparelho: 'celular_computador',
  a_vontade: ['oferecer', 'chamada'], formato: 'avulso',
}
const resp = (x) => {
  const v = validarRespostas({ ...BASE, ...x }, { versao: V2 })
  assert.ok(v.ok, `resposta inválida: ${v.campo}`)
  return v.respostas
}
const mapa = (x, perfis) => montarMapa(resp(x), perfis, V2)
const ids = (l) => l.map((x) => x.id)

test('a V3 é a usada nos Mapas novos; a V2 continua carregando para os Mapas feitos nela', () => {
  assert.equal(VERSAO_MAPA, 'HM_MAPA_V3')
  const v3 = carregarConteudoPago('HM_MAPA_V3')
  // V3 (27/12/2026): o valor mais alto do objetivo vai até R$ 1.500; o resto do conteúdo é o da V2.
  assert.deepEqual(v3.diagnostico.objetivo.map((x) => x[1]), ['Até R$ 300', 'R$ 300 a R$ 700', 'R$ 700 a R$ 1.000', 'R$ 1.000 a R$ 1.500'])
  assert.equal(v3.biblioteca.length, C().biblioteca.length)
  assert.deepEqual(v3.regra.caminhos, C().regra.caminhos)
  assert.equal(validarRespostas({ ...BASE, objetivo: '1000a2000' }, { versao: 'HM_MAPA_V3' }).ok, false)
  assert.equal(validarRespostas({ ...BASE, objetivo: '1000a1500' }, { versao: 'HM_MAPA_V3' }).ok, true)
})

test('pacote V2: 87 rendas, 21 caminhos e toda renda de caminho existe', () => {
  const c = C()
  assert.equal(c.biblioteca.length, 87)
  assert.equal(Object.keys(c.regra.caminhos).length, 21)
  for (const [par, cam] of Object.entries(c.regra.caminhos)) {
    for (const id of cam.rendas) assert.ok(c.rendas.has(id), `${par}: ${id}`)
  }
  assert.doesNotMatch(JSON.stringify(c.biblioteca), /elo7/i)
})

test('todo plano V2 é montável, com tempo e "pronto quando" em cada tarefa', () => {
  for (const r of C().biblioteca) {
    for (const horas of ['até 5', 'mais de 20']) {
      const p = montarPlano(r.opportunity_id, { horas, a_vontade: [], ja_faz: false }, V2)
      assert.ok(p, r.opportunity_id)
      assert.equal(p.etapas.length, 5, r.opportunity_id)
      const texto = JSON.stringify(p)
      assert.doesNotMatch(texto, /undefined|"null"/, r.opportunity_id)
      for (const [, k] of texto.matchAll(/\{(\w+)\}/g)) assert.ok(DA_PESSOA.has(k), `${r.opportunity_id}: marcador {${k}} sobrando`)
      for (const e of p.etapas) {
        for (const t of e.tarefas) {
          assert.ok(t.texto && t.tempo && t.pronto, `${r.opportunity_id} · ${e.nome}`)
        }
      }
      assert.equal(p.aviso_ia, 'A IA faz o rascunho, você faz a entrega. Revise tudo antes de mandar ao cliente, e nunca use a IA para decidir o seu preço.')
    }
  }
})

test('etapa 4: duas rodadas, 20 mensagens para quem tem até 5 horas e 30 para quem tem mais', () => {
  const poucas = montarPlano('RE025', { horas: 'até 5', a_vontade: ['oferecer'] }, V2).etapas[3].tarefas.map((t) => t.texto).join(' ')
  const muitas = montarPlano('RE025', { horas: '10 a 20', a_vontade: ['oferecer'] }, V2).etapas[3].tarefas.map((t) => t.texto).join(' ')
  assert.match(poucas, /para 10 pessoas/)
  assert.match(muitas, /para 15 pessoas/)
  const p = montarPlano('RE025', { horas: '10 a 20' }, V2)
  assert.match(p.etapas[3].tarefas.find((t) => t.texto.startsWith('Dias 19')).pronto, /30 mensagens/)
  assert.ok(p.plano_b.startsWith('Se até hoje ninguém respondeu'))
  assert.ok(p.respostas.mensagem_2 && p.respostas.quanto_custa && p.respostas.vou_pensar && p.respostas.esta_caro)
  // Plano de plataforma: sem mensagens nem prospecção.
  const plat = montarPlano('HM25', { horas: 'até 5' }, V2)
  assert.equal(plat.mensagem, null)
  assert.doesNotMatch(JSON.stringify(plat.etapas), /mensagem pronta|rodada/i)
  assert.equal(plat.contador, 'tarefas feitas e tarefas aprovadas')
})

test('mensagem 1 de todas as fichas cabe em até 4 linhas de WhatsApp', () => {
  for (const [id, f] of Object.entries(C().planos.fichas)) {
    if (!f.mensagem) continue
    assert.ok(f.mensagem.length <= 230, `${id}: ${f.mensagem.length}`)
  }
})

test('entrevista nova: aceita as respostas válidas e recusa as estranhas', () => {
  const ok = validarRespostas({ ...BASE, faz_criar: ['canva'], ja_dinheiro: ['canva', 'videos'], temas: ['comida'] }, { versao: V2 })
  assert.equal(ok.ok, true)
  assert.deepEqual(ok.respostas.ja_dinheiro, ['canva'], 'a Parte 2 só vale para o que foi marcado na Parte 1')
  for (const ruim of [
    { faz_criar: ['dançar'] },
    { temas: ['comida', 'moda', 'festas', 'viagens'] },
    { situacao: 'D' },
    { aparelho: 'tablet' },
    { situacao: 'C' }, // sem "o que você faz" e "para quem vende"
    { formacao: 'sim' }, // sem "gostaria de ajudar"
    { horas: undefined },
  ]) {
    assert.equal(validarRespostas({ ...BASE, ...ruim }, { versao: V2 }).ok, false, JSON.stringify(ruim))
  }
  const c = validarRespostas({ ...BASE, situacao: 'C', oque_faz: 'Sou manicure, fale comigo em ana@ex.com ou (11) 98888-7777', para_quem: 'mulheres do bairro' }, { versao: V2 })
  assert.equal(c.ok, true)
  assert.doesNotMatch(c.respostas.oque_faz, /@|9888/, 'texto livre perde e-mail e telefone')
  assert.ok(c.respostas.oque_faz.length <= 120)
})

test('as 3 mais indicadas saem do caminho do par', () => {
  const m = mapa({ faz_criar: ['canva', 'personalizado'], ja_dinheiro: ['canva'], pedem: ['canva'] }, ['CRI', 'EST'])
  assert.equal(m.profissao.nome, 'Identidade e posicionamento para pequenos negócios')
  const caminho = C().regra.caminhos.CRI_EST.rendas
  assert.equal(m.prioritarias.length, 3)
  for (const x of m.prioritarias) assert.ok(caminho.includes(x.id), x.id)
  assert.equal(m.fortes.length, 4)
  // Criador + Estrategista recebe o mesmo caminho de Estrategista + Criador.
  assert.deepEqual(ids(mapa({ faz_criar: ['canva', 'personalizado'], ja_dinheiro: ['canva'], pedem: ['canva'] }, ['EST', 'CRI']).prioritarias), ids(m.prioritarias))
})

test('situação B começa pela porta de entrada do caminho', () => {
  const m = mapa({ situacao: 'B', faz_criar: ['canva', 'personalizado', 'fotos'], pedem: ['canva'] }, ['EST', 'CRI'])
  assert.equal(m.prioritarias[0].id, 'RE025')
})

test('travas: escrita, idioma, IA e tráfego pago só para quem marcou o que elas pedem', () => {
  const sem = mapa({ faz_pessoas: ['vender', 'negociar'], faz_falar: ['explicar'], pedem: ['vender'] }, ['COM', 'EST'])
  assert.equal(sem.fora.PG023, 'trava: escrita')
  assert.equal(sem.fora.PG025, 'trava: escrita')
  const comEscrita = mapa({ faz_escrever: ['textos'], faz_pessoas: ['vender'] }, ['COM', 'EST'])
  assert.ok(!('PG025' in comEscrita.fora))
  const semIdioma = mapa({ faz_ia: ['ferramentas'] }, ['COM', 'PIO'])
  assert.equal(semIdioma.fora.HM25, 'trava: idioma')
  assert.equal(semIdioma.fora.HM26, 'trava: ia')
  const anuncioSemDinheiro = mapa({ faz_internet: ['anuncios'], faz_tecnologia: ['automatizar'] }, ['PIO', 'SOL'])
  assert.equal(anuncioSemDinheiro.fora.PG020, 'trava: anuncios_dinheiro')
  const anuncioComDinheiro = mapa({ faz_internet: ['anuncios'], ja_dinheiro: ['anuncios'] }, ['PIO', 'SOL'])
  assert.ok(!('PG020' in anuncioComDinheiro.fora))
})

test('quem só tem celular nunca recebe como principal uma renda marcada Não', () => {
  const nao = new Set(C().biblioteca.filter((r) => r.so_celular === 'Não').map((r) => r.opportunity_id))
  for (const perfis of [['PIO', 'SOL'], ['EST', 'REA'], ['CRI', 'SOL']]) {
    const m = mapa({ aparelho: 'celular', faz_tecnologia: ['problemas', 'automatizar', 'dominio'], faz_organizar: ['planilhas', 'contas'], faz_criar: ['pagina'], pedem: ['planilhas'] }, perfis)
    for (const x of m.prioritarias) assert.ok(!nao.has(x.id), `${perfis.join('+')}: ${x.id}`)
  }
})

test('teste de sites, treinamento de IA e digitalização nunca entram como principal', () => {
  const m = mapa({ faz_escrever: ['idioma'], faz_ia: ['ferramentas', 'ia_trabalho'], pedem: ['idioma'], ja_dinheiro: ['idioma'] }, ['COM', 'PIO'])
  assert.ok(!ids(m.prioritarias).includes('HM25'))
  const f = mapa({ faz_criar: ['fotos'], faz_organizar: ['organizar', 'repetitivo'], ja_dinheiro: ['fotos'], a_vontade: ['oferecer', 'ir_cliente'] }, ['REA', 'SOL'])
  assert.ok(!ids(f.prioritarias).includes('HM24'))
  const b = mapa({ situacao: 'B', faz_criar: ['fotos'], faz_organizar: ['organizar', 'repetitivo'], ja_dinheiro: ['fotos'], a_vontade: ['oferecer', 'ir_cliente'] }, ['REA', 'SOL'])
  assert.equal(b.prioritarias[0].id, 'RE089', 'na situação B, o caminho começa pela restauração')
})

test('o que a pessoa não aceita fazer sai do Mapa', () => {
  const m = mapa({ faz_falar: ['video'], faz_criar: ['videos'], ja_dinheiro: ['video'], a_vontade: ['oferecer'] }, ['COM', 'PIO'])
  assert.equal(m.fora.RE067, 'não aceita: video')
})

test('exceção: experiência mais rede trazem para a nº 1 uma renda de fora do caminho', () => {
  const m = mapa({
    faz_falar: ['atender'], faz_organizar: ['prazos'], ja_dinheiro: ['atender'], pedem: ['atender'],
    experiencia: ['salao_saude', 'atendimento'], rede: ['liberais'],
  }, ['CRI', 'EST'])
  const n1 = C().rendas.get(m.prioritarias[0].id)
  assert.ok(!C().regra.caminhos.CRI_EST.rendas.includes(n1.opportunity_id), `${n1.opportunity_id} é de fora do caminho`)
  assert.ok(n1.experiencia.some((e) => ['salao_saude', 'atendimento'].includes(e)) && n1.rede.includes('liberais'))
  // As outras duas das 3 continuam vindo do caminho do par.
  for (const x of m.prioritarias.slice(1)) assert.ok(C().regra.caminhos.CRI_EST.rendas.includes(x.id), x.id)
})

test('caminho por comissão vem junto com um serviço pago por trabalho', () => {
  const m = mapa({ faz_internet: ['afiliada', 'achados'], ja_dinheiro: ['achados'], pedem: ['achados'] }, ['CMD', 'PIO'])
  assert.ok(m.prioritarias.some((x) => C().rendas.get(x.id).remuneracao === 'por trabalho'))
  assert.notEqual(C().rendas.get(m.prioritarias[0].id).remuneracao, 'comissão')
})

test('prompt da IA: sem dados de contato, sem campo vazio e com no máximo 550 palavras', () => {
  const p = promptAB({ perfis: ['Criador', 'Estrategista'], horas: 'até 5', aparelho: 'celular', situacao: 'A', ja_faz: false, renda: 'RE025' }, V2)
  assert.ok(p.split(/\s+/).length <= 550)
  assert.match(p, /meus perfis são Criador e Estrategista/)
  assert.match(p, /Estou começando do zero/)
  assert.doesNotMatch(p, /\{|undefined|null/)
  // Sem os perfis, a frase sai do prompt em vez de ficar com campo vazio.
  const semPerfis = promptAB({ perfis: [], horas: 'até 5', aparelho: 'celular', situacao: 'B', ja_faz: true, renda: 'HM20' }, V2)
  assert.doesNotMatch(semPerfis, /perfis são/)
  const c = promptC({ perfis: ['Realizador', 'Comunicador'], horas: '5 a 10', aparelho: 'celular_computador', oque_faz: 'sou manicure', para_quem: 'mulheres do bairro' })
  assert.match(c, /trabalho com sou manicure|trabalho com/)
  assert.ok(c.split(/\s+/).length <= 550)
})

// Teste de mesa da T13 (casos do Plano HM, atualizados em 27/12/2026). Em cada área da Parte 1,
// o que não está listado é "nenhuma dessas". Respostas fora da entrevista aprovada ("tanto faz",
// "conversar por mensagem", "vender produtos") ficam de fora.
const CASOS = [
  ['Larissa', ['EST', 'REA'], { situacao: 'A', faz_escrever: ['textos'], faz_falar: ['atender'], faz_organizar: ['organizar', 'planilhas', 'prazos'], faz_ia: ['ia_trabalho'], ja_dinheiro: ['planilhas', 'prazos'], pedem: ['planilhas'], experiencia: ['escritorio'], temas: ['beleza', 'negocios'], rede: ['liberais'], objetivo: '1000a2000', horas: '5 a 10', horario_fixo: true, aparelho: 'celular_computador', a_vontade: ['chamada'], formato: 'mensal' }, ['RE004']],
  ['Joana', ['COM', 'REA'], { faz_falar: ['explicar', 'atender', 'chamada'], faz_organizar: ['prazos'], faz_pessoas: ['reclamacoes'], ja_dinheiro: ['atender', 'prazos'], pedem: ['atender'], experiencia: ['atendimento', 'salao_saude'], temas: ['saude', 'familia'], rede: ['liberais'], aparelho: 'celular', a_vontade: ['audio'], formato: 'mensal' }, ['PG002']],
  ['Bruna', ['CRI', 'COM'], { faz_criar: ['canva', 'fotos', 'videos'], faz_escrever: ['legendas'], faz_falar: ['video'], faz_ia: ['ia_imagem', 'ferramentas'], pedem: ['videos', 'canva'], temas: ['moda', 'comida'], rede: ['criadores'], objetivo: 'ate300', aparelho: 'celular', a_vontade: ['video'], formato: 'avulso' }, ['RE032']],
  ['Sônia', ['COM', 'CMD'], { faz_falar: ['explicar', 'atender'], faz_pessoas: ['vender', 'negociar', 'grupo', 'oferecer'], ja_dinheiro: ['vender', 'negociar'], pedem: ['vender'], experiencia: ['comercio'], temas: ['moda', 'negocios'], rede: ['negocios'], horas: '10 a 20', aparelho: 'celular', a_vontade: ['audio', 'oferecer'], formato: 'avulso' }, ['HM29']],
  ['Carlos', ['SOL', 'PIO'], { situacao: 'B', faz_falar: ['chamada'], faz_tecnologia: ['problemas', 'descobrir', 'whatsapp_business', 'automatizar', 'dominio'], faz_ia: ['ia_trabalho', 'ferramentas'], ja_dinheiro: ['problemas', 'whatsapp_business'], pedem: ['problemas'], experiencia: ['comercio'], formacao: 'sim', ajudar: 'nao', temas: ['tecnologia', 'negocios'], rede: ['negocios'], objetivo: '1000a2000', horas: '10 a 20', investimento: 'até 100', aparelho: 'celular_computador', a_vontade: ['chamada', 'oferecer'], formato: 'mensal' }, ['HM31']],
  ['Rita', ['CRI', 'EST'], { situacao: 'C', oque_faz: 'bolos e doces de festa', para_quem: 'famílias do bairro, para aniversários', faz_criar: ['personalizado', 'canva'], faz_organizar: ['planejar'], faz_pessoas: ['vender'], faz_internet: ['pedidos'], ja_dinheiro: ['personalizado', 'vender'], pedem: ['personalizado'], cansa: ['pedidos'], experiencia: ['alimentacao'], formacao: 'sim', ajudar: 'sim', temas: ['comida', 'festas'], rede: ['familias'], objetivo: '1000a2000', horas: 'até 5', investimento: 'até 100', aparelho: 'celular', a_vontade: ['audio'], formato: 'avulso' }, ['HM01', 'RE031']],
  ['Márcia', ['REA', 'CMD'], { faz_falar: ['atender'], faz_organizar: ['organizar', 'planejar', 'prazos'], faz_pessoas: ['combinar', 'grupo'], pedem: ['planejar', 'combinar'], temas: ['familia', 'festas'], rede: ['familias'], objetivo: 'ate300', horario_fixo: true, aparelho: 'celular', a_vontade: ['audio'], formato: 'mensal' }, ['PG002']],
]

test('teste de mesa da T13: os 7 casos dão a renda nº 1 esperada', () => {
  for (const [nome, perfis, r, esperada] of CASOS) {
    const m = mapa(r, perfis)
    assert.ok(esperada.includes(m.prioritarias[0]?.id), `${nome}: deu ${m.prioritarias[0]?.id}, esperado ${esperada.join(' ou ')}`)
    // Quem só tem celular nunca recebe como nº 1 uma renda marcada Não.
    if (r.aparelho === 'celular') assert.notEqual(C().rendas.get(m.prioritarias[0].id).so_celular, 'Não', nome)
  }
  // Carlos não marcou "criar anúncios pagos": tráfego pago não aparece.
  const carlos = CASOS.find((c) => c[0] === 'Carlos')
  assert.equal(mapa(carlos[2], carlos[1]).fora.PG020, 'trava: anuncios_dinheiro')
})

// T15: situação C ganha o plano "Potencialize o que você já faz", antes das rendas.
test('situação C: plano de potencializar com a profissão, o público e o aviso dos conselhos', async () => {
  const { montarPlanoC, ID_PLANO_C, TITULO_PLANO_C, AVISO_CONSELHOS } = await import('../src/pago/potencializar.mjs')
  const rita = CASOS.find((c) => c[0] === 'Rita')[2]
  const p = montarPlanoC(rita, 'PROMPT')
  assert.equal(p.id, ID_PLANO_C)
  assert.equal(p.titulo, TITULO_PLANO_C)
  assert.equal(p.prompt, 'PROMPT')
  assert.equal(p.plano.etapas.length, 5, 'formação e vontade de ajudar: 5 etapas')
  const texto = JSON.stringify(p.plano.etapas)
  assert.ok(texto.includes('bolos e doces de festa'), 'profissão preenchida')
  assert.ok(texto.includes('famílias do bairro, para aniversários'), 'público preenchido')
  assert.ok(!/\{(oque_faz|para_quem)\}/.test(texto), 'nenhum campo vazio')
  assert.ok(p.plano.etapas.some((e) => e.aviso === AVISO_CONSELHOS), 'aviso dos conselhos')
  assert.ok(p.plano.etapas.every((e) => e.nome && e.dias && e.objetivo && e.tarefas.length))
  assert.ok(p.plano.avaliacao.length >= 1)
  // Sem formação ou sem vontade de ajudar: a etapa 5 (ganhar com o que sabe) fica de fora.
  assert.equal(montarPlanoC({ ...rita, ajudar: 'nao' }, '').plano.etapas.length, 4)
  assert.equal(montarPlanoC({ ...rita, formacao: 'nao', ajudar: undefined }, '').plano.etapas.length, 4)
})
