/* Área administrativa: números do quiz, lista de espera, vendas e acessos, e busca de pessoa. */
(function () {
  'use strict'

  var $ = function (id) { return document.getElementById(id) }
  var P = $('principal')
  var estado = { dias: 30 }
  var PERFIS = { EST: 'Estrategista', CRI: 'Criador', COM: 'Comunicador', REA: 'Realizador', CMD: 'Comandante', PIO: 'Pioneiro', SOL: 'Solucionador' }

  function el(tag, attrs, filhos) {
    var e = document.createElement(tag)
    if (typeof attrs === 'string') attrs = { class: attrs }
    for (var k in attrs || {}) {
      var v = attrs[k]
      if (v === null || v === undefined || v === false) continue
      if (k === 'text') e.textContent = v
      else e.setAttribute(k, v)
    }
    ;(filhos || []).forEach(function (f) { if (f !== null && f !== undefined && f !== false) e.appendChild(typeof f === 'string' ? document.createTextNode(f) : f) })
    return e
  }
  function botao(classe, texto, acao, attrs) {
    var b = el('button', Object.assign({ type: 'button', class: classe, text: texto }, attrs || {}))
    b.onclick = acao
    return b
  }
  function api(metodo, caminho, corpo) {
    var op = { method: metodo, credentials: 'same-origin', headers: {} }
    if (corpo !== undefined) { op.headers['Content-Type'] = 'application/json'; op.body = JSON.stringify(corpo) }
    return fetch(caminho, op).then(function (r) {
      return r.json().catch(function () { return {} }).then(function (j) {
        if (r.ok) return j
        var e = new Error(j.error || 'Algo deu errado. Tente de novo.'); e.status = r.status; e.code = j.code; throw e
      })
    })
  }
  function data(iso) {
    if (!iso) return '—'
    var d = new Date(iso)
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear()
  }
  function reais(c) { return 'R$ ' + (c / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') }
  function pct(a, b) { return b ? Math.round((100 * a) / b) + '%' : '—' }
  var EMO = { EST: '🧭', CRI: '🎨', COM: '💬', REA: '🛠️', CMD: '👑', PIO: '🚀', SOL: '🧩' }
  function perfilNome(c) { return (EMO[c] ? EMO[c] + ' ' : '') + (PERFIS[c] || c) }
  function bloco(cls, emo, valor, texto) {
    return el('div', 'num ' + cls, [el('i', { class: 'num-emo', 'aria-hidden': 'true', text: emo }), el('b', { text: String(valor) }), el('span', { text: texto })])
  }
  function titulo(texto, emo) { return el('h1', {}, [texto + ' ', el('span', { class: 'emo', 'aria-hidden': 'true', text: emo })]) }
  function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios) }
  function diaTexto(dia) { return data(dia + 'T12:00:00') }

  // Escala com números redondos: 3 faixas de um passo "bonito".
  function escala(max) {
    max = Math.max(1, max)
    var bruto = max / 3, mag = Math.pow(10, Math.floor(Math.log10(bruto)))
    var passo = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(function (k) { return k * mag }).filter(function (v) { return v >= bruto })[0]
    passo = Math.max(1, Math.round(passo))
    return { passo: passo, topo: passo * 3 }
  }
  // Gráfico de barras por dia (uma série). serie: [{ dia, valor, dica }]
  function graficoDias(serie, aria) {
    var max = serie.reduce(function (m, x) { return Math.max(m, x.valor) }, 0)
    var e = escala(max)
    var barras = el('div', { class: 'barras', role: 'img', 'aria-label': aria })
    var marcouMelhor = false
    serie.forEach(function (x, i) {
      var melhor = max > 0 && x.valor === max && !marcouMelhor
      if (melhor) marcouMelhor = true
      var b = el('div', { class: 'barra-dia' + (x.valor ? '' : ' zero') + (i === serie.length - 1 ? ' hoje' : ''), tabindex: '0', style: 'height:' + (x.valor ? Math.max(2, (100 * x.valor) / e.topo) : 100) + '%' },
        melhor ? [el('i', { class: 'fogo', 'aria-hidden': 'true', text: '🔥' })] : [])
      b.onmouseenter = b.onfocus = function (ev) { mostrarDica(ev, x.dica) }
      b.onmouseleave = b.onblur = esconderDica
      barras.appendChild(b)
    })
    return el('div', 'grafico', [
      el('div', 'eixo', [el('span', { text: String(e.topo) }), el('span', { text: String(e.passo * 2) }), el('span', { text: String(e.passo) }), el('span', { text: '0' })]),
      barras,
      el('div', 'datas', [el('span', { text: diaTexto(serie[0].dia) }), el('span', { text: 'hoje' })]),
    ])
  }
  // Anel com a porcentagem no meio.
  function anel(parte, total) {
    var p = total ? parte / total : 0, r = 46, c = 2 * Math.PI * r
    var caixa = el('div', { class: 'anel', role: 'img', 'aria-label': Math.round(p * 100) + '%' })
    caixa.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="' + r + '" fill="none" stroke="var(--trilho)" stroke-width="14"/>' +
      '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="var(--tinta)" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + (c * p).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 60 60)"/></svg>'
    caixa.appendChild(el('b', { text: total ? Math.round(p * 100) + '%' : '—' }))
    return caixa
  }

  function ir(rota) { if (location.hash === '#' + rota) desenhar(); else location.hash = rota }

  function casca(dentro, rota) {
    $('app').classList.toggle('oculto', !dentro)
    $('barra-app').classList.toggle('oculto', !dentro)
    $('porta').classList.toggle('oculto', dentro)
    document.querySelectorAll('[data-ir]').forEach(function (b) {
      if (b.dataset.ir === rota) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current')
    })
    posicionarVolta()
  }
  // A "voltinha": a folha clara sobe numa curva embaixo da aba ativa e desliza quando a aba muda.
  function posicionarVolta() {
    var v = $('adm-volta'), ativo = document.querySelector('.adm-nav [aria-current="page"]')
    if (!v) return
    if (!ativo || !ativo.offsetParent) { v.classList.remove('visivel'); return }
    var topo = v.parentNode.getBoundingClientRect(), r = ativo.getBoundingClientRect()
    v.style.transform = 'translateX(' + Math.round(r.left - topo.left + r.width / 2 - v.offsetWidth / 2) + 'px)'
    v.classList.add('visivel')
  }
  window.addEventListener('resize', posicionarVolta)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(posicionarVolta)
  function pagina(rota, nos) {
    casca(true, rota)
    P.innerHTML = ''
    P.appendChild(el('div', 'adm', nos))
  }
  function carregando(rota) { pagina(rota, [el('p', { class: 'carregando', text: 'Carregando…' })]) }
  function erro(err) {
    if (err.status === 401) return telaEntrar()
    if (err.code === 'NAO_ADMIN') return telaNaoAdmin()
    pagina('', [el('h1', { text: 'Não deu certo agora' }), el('p', { text: err.message }), botao('btn', 'Tentar de novo', desenhar)])
  }

  // ---------------------------------------------------------------- entrar

  function telaEntrar() {
    casca(false)
    var c = $('porta-cartao'); c.innerHTML = ''
    var msg = el('p', { class: 'erro', role: 'alert' })
    var form = el('form', { novalidate: 'novalidate', style: 'display:grid;gap:12px' }, [
      el('label', 'campo', [el('span', { text: 'E-mail' }), el('input', { type: 'email', id: 'f-email', autocomplete: 'email' })]),
      el('label', 'campo', [el('span', { text: 'Senha' }), el('input', { type: 'password', id: 'f-senha', autocomplete: 'current-password' })]),
      el('button', { type: 'submit', class: 'btn cheio', text: 'Entrar' }),
    ])
    form.onsubmit = function (e) {
      e.preventDefault(); msg.textContent = ''
      var b = form.querySelector('button'); b.disabled = true
      api('POST', '/api/conta/entrar', { email: $('f-email').value.trim(), senha: $('f-senha').value })
        .then(function () { desenhar() })
        .catch(function (err) { b.disabled = false; msg.textContent = err.message })
    }
    c.appendChild(el('div', 'selo-login', [el('img', { src: '/mapa/selo.png', alt: 'Habilidade Monetizada', width: '358', height: '360' })]))
    c.appendChild(el('h1', { text: 'Administração' }))
    c.appendChild(el('p', { text: 'Entre com a conta de administração.' }))
    c.appendChild(form); c.appendChild(msg)
    $('f-email').focus()
  }
  function telaNaoAdmin() {
    casca(false)
    var c = $('porta-cartao'); c.innerHTML = ''
    c.appendChild(el('h1', { text: 'Sem acesso' }))
    c.appendChild(el('p', { text: 'Esta conta não tem acesso à área administrativa.' }))
    c.appendChild(botao('btn cheio', 'Sair e entrar com outra conta', function () { api('POST', '/api/conta/sair', {}).then(telaEntrar, telaEntrar) }))
  }

  // ---------------------------------------------------------------- números do quiz

  var dica = null
  function mostrarDica(ev, html) {
    if (!dica) { dica = el('div', { class: 'dica', role: 'status' }); document.body.appendChild(dica) }
    dica.innerHTML = html
    var r = ev.target.getBoundingClientRect()
    dica.style.left = Math.min(window.innerWidth - 170, Math.max(8, r.left + r.width / 2 - 70)) + 'px'
    dica.style.top = Math.max(8, r.top - 58) + 'px'
    dica.hidden = false
  }
  function esconderDica() { if (dica) dica.hidden = true }

  function telaQuiz() {
    carregando('quiz')
    api('GET', '/api/admin/quiz?dias=' + estado.dias).then(function (d) {
      var t = d.totais
      var filtro = el('div', { class: 'filtro', role: 'group', 'aria-label': 'Período' })
      ;[[7, '7 dias'], [30, '30 dias'], [90, '90 dias']].forEach(function (o) {
        filtro.appendChild(botao('', o[1], function () { estado.dias = o[0]; telaQuiz() }, { 'aria-pressed': String(estado.dias === o[0]) }))
      })
      var numeros = el('div', 'numeros', [
        bloco('', '👀', t.comecaram, 'começaram o quiz'),
        bloco('limao', '🎉', t.terminaram, 'terminaram (' + pct(t.terminaram, t.comecaram) + ')'),
        bloco('', '💌', t.com_email, 'deixaram o e-mail'),
        bloco('', '🤝', t.empates, 'deram empate técnico'),
      ])

      // cartão verde de hoje + anel de conclusão
      var hoje = d.por_dia[d.por_dia.length - 1] || { terminaram: 0, comecaram: 0 }
      var melhor = d.por_dia.reduce(function (m, x) { return x.terminaram > (m ? m.terminaram : 0) ? x : m }, null)
      var feito = t.comecaram ? t.terminaram / t.comecaram : 0
      var humor = feito >= 0.7 ? 'Mandando muito bem! 🔥' : feito >= 0.5 ? 'Metade ou mais chega até o fim 👍' : 'Dá pra melhorar, bora 🌱'
      var ola = el('div', 'tres', [
        el('section', 'adm-hoje', [
          el('p', { class: 'rotulo', text: 'Hoje' }),
          el('h2', { text: hoje.terminaram ? plural(hoje.terminaram, 'pessoa terminou', 'pessoas terminaram') + ' o quiz hoje 🎉' : hoje.comecaram ? plural(hoje.comecaram, 'pessoa começou', 'pessoas começaram') + ' o quiz hoje 👀' : 'Ninguém fez o quiz hoje ainda ☕' }),
          el('p', { text: melhor ? 'O melhor dia do período foi ' + diaTexto(melhor.dia) + ', com ' + plural(melhor.terminaram, 'quiz terminado', 'quizzes terminados') + '.' : 'Ainda sem quizzes terminados no período.' }),
        ]),
        el('section', 'cartao-adm anel-cartao', [
          anel(t.terminaram, t.comecaram),
          el('div', {}, [el('h2', { text: 'Chegam até o fim' }), el('p', { class: 'nota', text: humor })]),
        ]),
      ])

      var grafico = graficoDias(d.por_dia.map(function (x) {
        return { dia: x.dia, valor: x.terminaram, dica: '<b>' + diaTexto(x.dia) + '</b><br>' + x.terminaram + ' terminaram<br>' + x.comecaram + ' começaram' }
      }), 'Quizzes terminados por dia nos últimos ' + d.dias + ' dias')

      var maxP = Math.max(1, d.perfis.reduce(function (m, x) { return Math.max(m, x.n) }, 0))
      var perfis = el('div', 'hbarras', d.perfis.length ? d.perfis.map(function (x, i) {
        return el('div', 'hbarra', [el('span', { text: perfilNome(x.perfil) }), el('div', 'trilho-h', [el('div', { class: 'cheio-h', style: 'width:' + (100 * x.n) / maxP + '%' })]), el('b', { text: String(x.n) })])
      }) : [el('p', { class: 'vazio', text: 'Nenhum resultado no período. 🫥' })])

      // dias da semana em que mais terminam o quiz
      var NOMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
      var semana = [0, 0, 0, 0, 0, 0, 0]
      d.por_dia.forEach(function (x) { semana[new Date(x.dia + 'T12:00:00').getDay()] += x.terminaram })
      var ordem = [1, 2, 3, 4, 5, 6, 0], maxS = Math.max.apply(null, semana)
      var colunas = el('div', { class: 'semana', role: 'img', 'aria-label': 'Quizzes terminados por dia da semana: ' + ordem.map(function (k) { return NOMES[k] + ' ' + semana[k] }).join(', ') },
        ordem.map(function (k) {
          var v = semana[k]
          return el('div', 'semana-col', [
            el('small', { text: v ? (v === maxS ? '⭐ ' : '') + v : '' }),
            el('div', 'semana-trilho', [el('div', { class: 'semana-barra', style: 'height:' + (maxS ? (100 * v) / maxS : 0) + '%' })]),
            el('span', { text: NOMES[k] }),
          ])
        }))

      var comb = d.combinacoes.length
        ? el('div', 'combos', d.combinacoes.map(function (c, i) {
            return el('div', 'combo', [
              el('span', { class: 'combo-pos', text: i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : String(i + 1) + 'º' }),
              el('span', 'combo-par', [el('span', { class: 'chip c' + (i % 4), text: perfilNome(c.principal) }), el('span', { class: 'mais', text: '+' }), el('span', { class: 'chip c' + ((i + 1) % 4), text: perfilNome(c.secundario) })]),
              el('b', { text: plural(c.n, 'pessoa', 'pessoas') }),
            ])
          }))
        : el('p', { class: 'vazio', text: 'Nenhum resultado no período. 🫥' })

      // tabela com os mesmos números do gráfico, para ler sem passar o mouse
      var tabelaDias = el('details', {}, [el('summary', { text: 'Ver os números de cada dia' }), el('div', 'tabela-caixa', [el('table', {}, [
        el('thead', {}, [el('tr', {}, [el('th', { text: 'Dia' }), el('th', { class: 'num-col', text: 'Começaram' }), el('th', { class: 'num-col', text: 'Terminaram' })])]),
        el('tbody', {}, d.por_dia.slice().reverse().filter(function (x) { return x.comecaram }).map(function (x) {
          return el('tr', {}, [el('td', { text: diaTexto(x.dia) }), el('td', { class: 'num-col', text: String(x.comecaram) }), el('td', { class: 'num-col', text: String(x.terminaram) })])
        })),
      ])])])

      pagina('quiz', [
        el('div', 'linha-topo', [el('div', {}, [titulo('Números do quiz', '📊'), el('p', { class: 'subtitulo', text: 'Quiz gratuito, últimos ' + d.dias + ' dias.' })]), filtro]),
        ola,
        numeros,
        el('section', 'cartao-adm', [el('h2', { text: 'Quizzes terminados por dia 📈' }), grafico, tabelaDias]),
        el('div', 'duas', [
          el('section', 'cartao-adm', [el('h2', { text: 'Perfil principal mais comum 🏆' }), perfis]),
          el('section', 'cartao-adm', [el('h2', { text: 'Dia da semana campeão 📅' }), colunas]),
        ]),
        el('section', 'cartao-adm', [el('h2', { text: 'Combinações mais comuns 🧪' }), comb]),
      ])
    }).catch(erro)
  }

  // ---------------------------------------------------------------- lista de espera

  function telaEspera() {
    carregando('espera')
    api('GET', '/api/admin/espera').then(function (d) {
      var corpo = d.pessoas.length
        ? el('div', 'tabela-caixa', [el('table', {}, [
            el('thead', {}, [el('tr', {}, [el('th', { text: 'Nome' }), el('th', { text: 'E-mail' }), el('th', { text: 'Entrou em' })])]),
            el('tbody', {}, d.pessoas.map(function (p) {
              return el('tr', {}, [el('td', { text: p.nome || '—' }), el('td', {}, [botao('link', p.email, function () { estado.busca = p.email; ir('pessoa') })]), el('td', { text: data(p.em) })])
            })),
          ])])
        : el('p', { class: 'vazio', text: 'Ninguém na lista ainda. 🌱' })
      // entradas por dia nos últimos 30 dias
      var porDia = {}
      d.pessoas.forEach(function (p) { if (p.em) { var k = new Date(p.em); k = k.getFullYear() + '-' + ('0' + (k.getMonth() + 1)).slice(-2) + '-' + ('0' + k.getDate()).slice(-2); porDia[k] = (porDia[k] || 0) + 1 } })
      var serie = [], semana = 0
      for (var i = 29; i >= 0; i--) {
        var dd = new Date(); dd.setDate(dd.getDate() - i)
        var k = dd.getFullYear() + '-' + ('0' + (dd.getMonth() + 1)).slice(-2) + '-' + ('0' + dd.getDate()).slice(-2)
        var v = porDia[k] || 0
        if (i < 7) semana += v
        serie.push({ dia: k, valor: v, dica: '<b>' + diaTexto(k) + '</b><br>' + plural(v, 'pessoa entrou', 'pessoas entraram') })
      }
      var ultima = d.pessoas.reduce(function (m, p) { return p.em && (!m || p.em > m) ? p.em : m }, null)
      pagina('espera', [
        el('div', 'linha-topo', [
          el('div', {}, [titulo('Lista de espera do Mapa', '⏳'), el('p', { class: 'subtitulo', text: d.total + (d.total === 1 ? ' pessoa pediu' : ' pessoas pediram') + ' para ser avisada quando o Mapa abrir.' })]),
          el('a', { class: 'btn', href: '/api/admin/espera.csv', text: 'Baixar planilha (CSV) 📥' }),
        ]),
        el('div', 'numeros tres-num', [
          bloco('', '🙋', d.total, d.total === 1 ? 'pessoa na lista' : 'pessoas na lista'),
          bloco('limao', '✨', semana, 'entraram nos últimos 7 dias'),
          bloco('', '🕒', ultima ? data(ultima) : '—', 'última entrada'),
        ]),
        el('section', 'cartao-adm', [el('h2', { text: 'Entradas por dia 📈' }), graficoDias(serie, 'Entradas na lista de espera por dia nos últimos 30 dias')]),
        el('section', 'cartao-adm', [el('h2', { text: 'Quem está na lista 💌' }), corpo]),
      ])
    }).catch(erro)
  }

  // ---------------------------------------------------------------- vendas e acessos

  var STATUS = {
    approved: ['pago', 'ok'], review: ['em revisão', 'revisao'], pending: ['aguardando', ''], created: ['iniciada', ''],
    rejected: ['recusado', 'fim'], refunded: ['estornado', 'fim'], revoked: ['encerrado', 'fim'],
  }
  function pilulaStatus(v) {
    var s = STATUS[v.status] || [v.status, '']
    if (v.tipo === 'cortesia' && v.status === 'approved') s = ['cortesia', 'cortesia']
    if (v.status === 'approved' && !v.acesso_ativo) s = ['acesso vencido', 'fim']
    return el('span', { class: 'pilula ' + s[1], text: s[0] })
  }

  function telaVendas() {
    carregando('vendas')
    api('GET', '/api/admin/vendas').then(function (d) {
      var r = d.resumo
      var revisao = d.vendas.filter(function (v) { return v.status === 'review' })
      var nos = [
        el('div', {}, [titulo('Vendas e acessos', '💸'), el('p', { class: 'subtitulo', text: 'Compras pelo Mercado Pago e acessos de cortesia.' })]),
        el('div', 'numeros', [
          bloco('', '🛒', r.vendas, 'vendas pagas'),
          bloco('limao', '💰', reais(r.receita_centavos), 'recebido'),
          bloco('', '🔑', r.acessos_ativos, 'acessos ativos'),
          bloco('', '🔎', r.em_revisao, 'em revisão'),
        ]),
      ]
      if (revisao.length) {
        nos.push(el('section', 'cartao-adm', [
          el('h2', { text: 'Compras em revisão 🔎' }),
          el('p', { class: 'nota', text: 'O valor pago não bateu com o preço da compra, então o acesso não foi liberado. Confira o pagamento no Mercado Pago; se estiver certo, dê um acesso de cortesia para a pessoa.' }),
          el('ul', 'lista-simples', revisao.map(function (v) { return el('li', {}, [botao('link', v.email, function () { estado.busca = v.email; ir('pessoa') }), ' · ' + data(v.criada_em)]) })),
        ]))
      }
      var lista = d.vendas.filter(function (v) { return v.status !== 'created' })
      nos.push(el('section', 'cartao-adm', [
        el('h2', { text: 'Todas as compras 🧾' }),
        lista.length ? el('div', 'tabela-caixa', [el('table', {}, [
          el('thead', {}, [el('tr', {}, [el('th', { text: 'Pessoa' }), el('th', { text: 'Situação' }), el('th', { class: 'num-col', text: 'Valor' }), el('th', { text: 'Data' }), el('th', { text: 'Acesso até' })])]),
          el('tbody', {}, lista.map(function (v) {
            return el('tr', {}, [
              el('td', {}, [botao('link', v.email, function () { estado.busca = v.email; ir('pessoa') }), v.nome ? el('div', { class: 'nota', text: v.nome }) : null]),
              el('td', {}, [pilulaStatus(v)]),
              el('td', { class: 'num-col', text: v.tipo === 'cortesia' ? '—' : reais(v.valor_centavos) }),
              el('td', { text: data(v.paga_em || v.criada_em) }),
              el('td', { text: data(v.acesso_ate) }),
            ])
          })),
        ])]) : el('p', { class: 'vazio', text: 'Nenhuma venda ainda. As vendas estão fechadas até você abrir. 🛌' }),
      ]))
      pagina('vendas', nos)
    }).catch(erro)
  }

  // ---------------------------------------------------------------- buscar pessoa

  function telaPessoa() {
    var input = el('input', { type: 'email', id: 'f-busca', placeholder: 'e-mail da pessoa', autocomplete: 'off', value: estado.busca || '' })
    var form = el('form', { class: 'busca', novalidate: 'novalidate' }, [input, el('button', { type: 'submit', class: 'btn', text: 'Buscar' })])
    var alvo = el('div', { class: 'adm', id: 'ficha' })
    form.onsubmit = function (e) { e.preventDefault(); estado.busca = input.value.trim(); buscar() }
    pagina('pessoa', [el('div', {}, [titulo('Buscar pessoa', '🔎'), el('p', { class: 'subtitulo', text: 'Veja tudo de uma pessoa pelo e-mail e dê ou encerre o acesso ao Mapa.' })]), el('section', 'cartao-adm', [form]), alvo])
    if (estado.busca) buscar()
    else input.focus()

    function buscar(aviso) {
      alvo.innerHTML = ''
      alvo.appendChild(el('p', { class: 'carregando', text: 'Buscando…' }))
      api('GET', '/api/admin/pessoa?email=' + encodeURIComponent(estado.busca)).then(function (f) { mostrar(f, aviso) }).catch(function (err) {
        alvo.innerHTML = ''
        if (err.status === 401 || err.code === 'NAO_ADMIN') return erro(err)
        alvo.appendChild(el('p', { class: 'erro', text: err.message }))
      })
    }

    function mostrar(f, aviso) {
      alvo.innerHTML = ''
      if (aviso) alvo.appendChild(aviso)
      var ativo = Boolean(f.acesso_ate)
      var acoes = el('div', 'acoes-pessoa')
      var confirmar = el('div', { class: 'confirmar oculto' })
      acoes.appendChild(botao('btn', ativo ? 'Dar mais 12 meses de cortesia' : 'Dar acesso de cortesia (12 meses)', function () {
        api('POST', '/api/admin/pessoa/cortesia', { email: f.email }).then(function (r) { mostrar(r.ficha, avisoLink(r, 'Acesso de cortesia liberado por 12 meses.')) }).catch(erroLocal)
      }))
      if (f.conta) {
        acoes.appendChild(botao('btn vazado', f.conta.tem_senha ? 'Gerar link de trocar senha' : 'Reenviar link de criar senha', function () {
          api('POST', '/api/admin/pessoa/link', { email: f.email }).then(function (r) { buscar(avisoLink(r, 'Link criado.')) }).catch(erroLocal)
        }))
      }
      if (ativo) {
        acoes.appendChild(botao('btn vazado', 'Encerrar o acesso', function () { confirmar.classList.remove('oculto') }))
        confirmar.appendChild(el('span', { text: 'Encerrar o acesso de ' + f.email + '? A pessoa deixa de entrar no Mapa. Nada é apagado, e você pode dar acesso de novo depois.' }))
        confirmar.appendChild(el('div', 'acoes-pessoa', [
          botao('btn', 'Sim, encerrar', function () { api('POST', '/api/admin/pessoa/encerrar', { email: f.email }).then(function (r) { mostrar(r.ficha, el('p', { class: 'ok', text: 'Acesso encerrado.' })) }).catch(erroLocal) }),
          botao('btn vazado', 'Cancelar', function () { confirmar.classList.add('oculto') }),
        ]))
      }

      var linhas = [
        ['👤 Conta no Mapa', f.conta ? 'sim' + (f.conta.nome ? ' · ' + f.conta.nome : '') + (f.conta.tem_senha ? ' · já criou a senha' : ' · ainda não criou a senha') : 'não'],
        ['🔑 Acesso ao Mapa', ativo ? 'ativo até ' + data(f.acesso_ate) : 'sem acesso'],
        ['🧩 Quiz gratuito', f.quiz.length ? f.quiz.map(function (q) { return q.empate ? 'empate técnico (' + data(q.em) + ')' : (PERFIS[q.principal] || q.principal) + ' + ' + (PERFIS[q.secundario] || q.secundario) + ' (' + data(q.em) + ')' }).join('; ') : 'não fez com este e-mail'],
        ['🗺️ Diagnóstico do Mapa', f.diagnosticos.length ? f.diagnosticos.map(function (d) { return d.status === 'done' ? 'feito em ' + data(d.terminou) : 'começou em ' + data(d.comecou) + ' (pela metade)' }).join('; ') : 'ainda não fez'],
        ['⏳ Lista de espera', f.na_lista_de_espera ? 'entrou em ' + data(f.na_lista_de_espera) : 'não está'],
      ]
      alvo.appendChild(el('section', 'cartao-adm', [
        el('h2', { text: f.email }),
        el('div', 'tabela-caixa', [el('table', {}, [el('tbody', {}, linhas.map(function (l) { return el('tr', {}, [el('th', { text: l[0] }), el('td', { text: l[1] })]) }))])]),
        acoes, confirmar,
      ]))
      if (f.compras.length) {
        alvo.appendChild(el('section', 'cartao-adm', [el('h2', { text: 'Compras e cortesias 🧾' }), el('div', 'tabela-caixa', [el('table', {}, [
          el('thead', {}, [el('tr', {}, [el('th', { text: 'Situação' }), el('th', { class: 'num-col', text: 'Valor' }), el('th', { text: 'Data' }), el('th', { text: 'Acesso até' })])]),
          el('tbody', {}, f.compras.map(function (c) {
            return el('tr', {}, [el('td', {}, [pilulaStatus({ status: c.status, tipo: c.tipo, acesso_ativo: c.ativa })]), el('td', { class: 'num-col', text: c.tipo === 'cortesia' ? '—' : reais(c.valor_centavos) }), el('td', { text: data(c.criada_em) }), el('td', { text: data(c.acesso_ate) })])
          })),
        ])])]))
      }
    }

    function avisoLink(r, titulo) {
      var a = el('div', 'copiar', [el('strong', { text: titulo })])
      if (r.link) {
        a.appendChild(el('span', { text: r.email_enviado ? 'O link de senha foi enviado por e-mail. Se não chegar, copie e mande por WhatsApp:' : 'O envio de e-mail não está ligado. Copie o link e mande para a pessoa (vale por pouco tempo e uma vez só):' }))
        var code = el('code', { text: r.link })
        a.appendChild(code)
        a.appendChild(botao('btn vazado', 'Copiar o link', function (ev) {
          var b = ev.currentTarget
          navigator.clipboard.writeText(r.link).then(function () { b.textContent = 'Copiado' }, function () {
            var sel = window.getSelection(), rg = document.createRange(); rg.selectNodeContents(code); sel.removeAllRanges(); sel.addRange(rg)
          })
        }))
      }
      return a
    }
    function erroLocal(err) {
      if (err.status === 401 || err.code === 'NAO_ADMIN') return erro(err)
      alvo.insertBefore(el('p', { class: 'erro', text: err.message }), alvo.firstChild)
    }
  }

  // ---------------------------------------------------------------- rotas

  document.querySelectorAll('[data-ir]').forEach(function (b) { b.addEventListener('click', function () { ir(b.dataset.ir) }) })
  $('adm-sair').onclick = function () { api('POST', '/api/conta/sair', {}).then(telaEntrar, telaEntrar) }

  function desenhar() {
    esconderDica()
    api('GET', '/api/admin/eu').then(function (eu) {
      $('adm-nome').textContent = eu.nome || 'Administração'
      $('adm-email').textContent = eu.email
      $('adm-avatar').textContent = (eu.nome || eu.email).charAt(0).toUpperCase()
      var rota = (location.hash || '#quiz').slice(1)
      if (rota === 'espera') return telaEspera()
      if (rota === 'vendas') return telaVendas()
      if (rota === 'pessoa') return telaPessoa()
      telaQuiz()
    }).catch(erro)
  }
  window.addEventListener('hashchange', function () { desenhar(); scrollTo(0, 0) })
  desenhar()
})()
