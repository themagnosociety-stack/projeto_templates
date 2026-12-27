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
    var base = String(rota || '').split('/')[0]
    document.querySelectorAll('[data-ir]').forEach(function (b) {
      if (b.dataset.ir === base) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current')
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

  var relogioQuiz = null
  /** Quiz de frases (Lote 1): perfis principais e empates desde que entrou no ar, até a revisão. */
  function acompanhamentoNovo(nv) {
    if (!nv) return null
    var falta = Math.max(0, nv.revisar_com - nv.terminaram)
    var maxN = Math.max(1, nv.perfis.reduce(function (m, x) { return Math.max(m, x.n) }, 0))
    var total = nv.perfis.reduce(function (t, x) { return t + x.n }, 0)
    var barras = el('div', 'hbarras', nv.perfis.length ? nv.perfis.map(function (x) {
      var pct = total ? Math.round((100 * x.n) / total) : 0
      return el('div', 'hbarra', [el('span', { text: perfilNome(x.perfil) }), el('div', 'trilho-h', [el('div', { class: 'cheio-h', style: 'width:' + (100 * x.n) / maxN + '%' })]), el('b', { text: x.n + ' (' + pct + '%)' })])
    }) : [el('p', { class: 'vazio', text: 'Ninguém terminou o quiz novo ainda. 🌱' })])
    return el('section', 'cartao-adm', [
      el('h2', { text: 'Quiz novo (frases): acompanhamento 🔎' }),
      el('p', { class: 'nota', text: plural(nv.terminaram, 'pessoa terminou', 'pessoas terminaram') + ' · ' + plural(nv.empates, 'empate técnico', 'empates técnicos') + ' · ' +
        (falta ? 'faltam ' + falta + ' para a revisão das frases' : 'já dá para revisar as frases (meta: ' + nv.revisar_com + ')') }),
      barras,
    ])
  }

  function telaQuiz(silencioso) {
    clearTimeout(relogioQuiz)
    relogioQuiz = setTimeout(function () {
      if ((location.hash || '#quiz') === '#quiz' && !document.hidden && !document.querySelector('dialog[open]')) telaQuiz(true)
    }, 60000)
    if (!silencioso) carregando('quiz')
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

      var agora = new Date()
      var hora = ('0' + agora.getHours()).slice(-2) + ':' + ('0' + agora.getMinutes()).slice(-2)
      var atualiza = el('div', 'atualizado', [
        el('span', { text: '🟢 Atualizado às ' + hora + ' · conta de novo a cada minuto' }),
        botao('btn vazado btn-mini-adm', '🔄 Atualizar agora', function () { telaQuiz() }),
      ])
      pagina('quiz', [
        el('div', 'linha-topo', [el('div', {}, [titulo('Números do quiz', '📊'), el('p', { class: 'subtitulo', text: 'Quiz gratuito, últimos ' + d.dias + ' dias.' })]), filtro]),
        atualiza,
        ola,
        numeros,
        el('section', 'cartao-adm', [el('h2', { text: 'Quizzes terminados por dia 📈' }), grafico, tabelaDias]),
        el('div', 'duas', [
          el('section', 'cartao-adm', [el('h2', { text: 'Perfil principal mais comum 🏆' }), perfis]),
          el('section', 'cartao-adm', [el('h2', { text: 'Dia da semana campeão 📅' }), colunas]),
        ]),
        el('section', 'cartao-adm', [el('h2', { text: 'Combinações mais comuns 🧪' }), comb]),
        acompanhamentoNovo(d.quiz_novo),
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
              return el('tr', {}, [el('td', { text: p.nome || '—' }), el('td', { text: p.email }), el('td', { text: data(p.em) })])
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
    rejected: ['recusado', 'fim'], refunded: ['Reembolsado', 'fim'], revoked: ['encerrado', 'fim'],
  }
  function pilulaStatus(v) {
    var s = STATUS[v.status] || [v.status, '']
    if (v.tipo === 'cortesia' && v.status === 'approved') s = ['cortesia', 'cortesia']
    if (v.status === 'approved' && !v.acesso_ativo) s = ['acesso vencido', 'fim']
    return el('span', { class: 'pilula ' + s[1], text: s[0] })
  }

  /** Link de compra e o que falta para a venda funcionar. */
  function cartaoVenda(c) {
    c = c || { faltam: [] }
    var link = c.link && /^https?:\/\//.test(c.link) ? c.link : location.origin + '/comprar-mapa/'
    var pronto = c.faltam.length === 0
    var situacao = c.abertas && pronto ? ['🟢 Vendas abertas', 'ok'] : c.abertas ? ['🟠 Vendas ligadas, mas falta configurar', 'revisao'] : ['⏸️ Vendas fechadas', 'fim']
    var nos = [
      el('div', 'linha-topo', [el('h2', { text: 'Link de compra do Mapa 🔗' }), el('span', { class: 'pilula ' + situacao[1], text: situacao[0] })]),
      el('div', 'copiar', [
        el('code', { text: link }),
        el('div', 'acoes-pessoa', [
          botao('btn vazado', 'Copiar o link', function (ev) { var b = ev.currentTarget; navigator.clipboard.writeText(link).then(function () { b.textContent = 'Copiado ✅' }) }),
          el('a', { class: 'btn vazado', href: link, target: '_blank', rel: 'noopener', text: 'Abrir a página' }),
        ]),
      ]),
      el('p', { class: 'nota', text: c.preco ? 'Preço: ' + c.preco + ' · pagamento único · 12 meses de acesso.' : 'Preço ainda não definido.' }),
    ]
    if (!c.abertas || !pronto) {
      var falta = c.faltam.slice()
      if (!c.abertas) falta.push('VENDAS_MAPA = abertas (é o que abre as vendas, por último)')
      nos.push(el('div', 'confirmar', [
        el('strong', { text: 'Para abrir as vendas, falta colocar nas variáveis do site na Hostinger:' }),
        el('ul', 'lista-simples', falta.map(function (f) { return el('li', { text: f }) })),
        el('span', { class: 'nota', text: 'Enquanto isso, quem abrir o link vê "as vendas abrem em breve".' }),
      ]))
    }
    return el('section', 'cartao-adm', nos)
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
      nos.splice(2, 0, cartaoVenda(d.config))
      if (revisao.length) {
        nos.push(el('section', 'cartao-adm', [
          el('h2', { text: 'Compras em revisão 🔎' }),
          el('p', { class: 'nota', text: 'O valor pago não bateu com o preço da compra, então o acesso não foi liberado. Confira o pagamento no Mercado Pago; se estiver certo, dê um acesso de cortesia para a pessoa.' }),
          el('ul', 'lista-simples', revisao.map(function (v) { return el('li', { text: v.email + ' · ' + data(v.criada_em) }) })),
        ]))
      }
      var lista = d.vendas.filter(function (v) { return v.status !== 'created' })
      nos.push(el('section', 'cartao-adm', [
        el('h2', { text: 'Todas as compras 🧾' }),
        lista.length ? el('div', 'tabela-caixa', [el('table', {}, [
          el('thead', {}, [el('tr', {}, [el('th', { text: 'Pessoa' }), el('th', { text: 'Situação' }), el('th', { class: 'num-col', text: 'Valor' }), el('th', { text: 'Data' }), el('th', { text: 'Acesso até' })])]),
          el('tbody', {}, lista.map(function (v) {
            return el('tr', {}, [
              el('td', {}, [el('span', { text: v.email }), v.nome ? el('div', { class: 'nota', text: v.nome }) : null]),
              el('td', {}, [pilulaStatus(v)]),
              el('td', { class: 'num-col', text: v.tipo === 'cortesia' ? '—' : reais(v.valor_centavos) }),
              el('td', { text: data(v.paga_em || v.criada_em) }),
              el('td', { text: data(v.acesso_ate) }),
            ])
          })),
        ])]) : el('p', { class: 'vazio', text: 'Nenhuma venda ainda. 🛌' }),
      ]))
      // T19: de onde vieram os quizzes, os e-mails e as compras.
      var origens = el('section', 'cartao-adm', [el('h2', { text: 'Por campanha e criativo 📣' }), el('p', { class: 'nota', text: 'Carregando…' })])
      nos.splice(3, 0, origens)
      // T23: sequência de e-mails do quiz e lembrete de compra.
      var mails = el('section', 'cartao-adm', [el('h2', { text: 'E-mails 📬' }), el('p', { class: 'nota', text: 'Carregando…' })])
      nos.splice(4, 0, mails)
      pagina('vendas', nos)
      carregarOrigens(origens, estado.diasOrigens || 30)
      carregarEmails(mails)
    }).catch(erro)
  }

  function carregarEmails(caixa) {
    api('GET', '/api/admin/emails').then(function (d) {
      caixa.innerHTML = ''
      caixa.appendChild(el('h2', { text: 'E-mails 📬' }))
      caixa.appendChild(el('p', { class: 'nota', text: 'A sequência vai só para quem aceitou receber e-mails no quiz e para quando a pessoa compra. O lembrete vai uma vez para quem começou a compra e não pagou em 2 horas. Compras contadas pelas UTMs dos links (utm_source=email).' }))
      caixa.appendChild(el('div', 'tabela-caixa', [el('table', {}, [
        el('thead', {}, [el('tr', {}, [el('th', { text: 'E-mail' }), el('th', { class: 'num-col', text: 'Enviados' }), el('th', { class: 'num-col', text: 'Saíram da lista' }), el('th', { class: 'num-col', text: 'Compras' }), el('th', { class: 'num-col', text: 'Receita' })])]),
        el('tbody', {}, d.linhas.map(function (l) {
          return el('tr', {}, [
            el('td', {}, [el('span', { text: l.nome }), el('div', { class: 'nota', text: l.campanha })]),
            el('td', { class: 'num-col', text: String(l.enviados) }),
            el('td', { class: 'num-col', text: l.sairam === null ? '—' : String(l.sairam) }),
            el('td', { class: 'num-col', text: String(l.compras) }),
            el('td', { class: 'num-col', text: l.receita_centavos ? reais(l.receita_centavos) : '—' }),
          ])
        })),
      ])]))
    }).catch(function () { caixa.innerHTML = ''; caixa.appendChild(el('p', { class: 'vazio', text: 'Não foi possível carregar agora.' })) })
  }

  function carregarOrigens(caixa, dias) {
    estado.diasOrigens = dias
    api('GET', '/api/admin/origens?dias=' + dias).then(function (d) {
      var filtro = el('div', { class: 'filtro', role: 'group', 'aria-label': 'Período' })
      ;[[7, '7 dias'], [30, '30 dias'], [90, '90 dias']].forEach(function (o) {
        filtro.appendChild(botao('', o[1], function () { carregarOrigens(caixa, o[0]) }, { 'aria-pressed': String(d.dias === o[0]) }))
      })
      var nome = function (v, vazio) { return v || vazio }
      caixa.innerHTML = ''
      caixa.appendChild(el('div', 'linha-topo', [el('h2', { text: 'Por campanha e criativo 📣' }), filtro]))
      caixa.appendChild(el('p', { class: 'nota', text: 'Vem dos links de anúncio com utm_campaign (campanha) e utm_content (criativo). Quem chegou sem link de anúncio aparece como "sem campanha".' }))
      if (!d.linhas.length) { caixa.appendChild(el('p', { class: 'vazio', text: 'Nada neste período.' })); return }
      caixa.appendChild(el('div', 'tabela-caixa', [el('table', {}, [
        el('thead', {}, [el('tr', {}, [el('th', { text: 'Campanha' }), el('th', { text: 'Criativo' }), el('th', { class: 'num-col', text: 'Quizzes' }), el('th', { class: 'num-col', text: 'E-mails' }), el('th', { class: 'num-col', text: 'Compras' }), el('th', { class: 'num-col', text: 'Receita' })])]),
        el('tbody', {}, d.linhas.map(function (l) {
          return el('tr', {}, [
            el('td', {}, [el('span', { text: nome(l.campanha, 'sem campanha') }), l.fonte ? el('div', { class: 'nota', text: l.fonte }) : null]),
            el('td', { text: nome(l.criativo, '—') }),
            el('td', { class: 'num-col', text: String(l.quizzes) }),
            el('td', { class: 'num-col', text: String(l.emails) }),
            el('td', { class: 'num-col', text: String(l.compras) }),
            el('td', { class: 'num-col', text: l.receita_centavos ? reais(l.receita_centavos) : '—' }),
          ])
        }).concat([el('tr', { class: 'total' }, [el('td', { text: 'Total' }), el('td', { text: '' }), el('td', { class: 'num-col', text: String(d.total.quizzes) }), el('td', { class: 'num-col', text: String(d.total.emails) }), el('td', { class: 'num-col', text: String(d.total.compras) }), el('td', { class: 'num-col', text: d.total.receita_centavos ? reais(d.total.receita_centavos) : '—' })])])),
      ])]))
    }).catch(function () { caixa.innerHTML = ''; caixa.appendChild(el('p', { class: 'vazio', text: 'Não foi possível carregar agora.' })) })
  }

  // ---------------------------------------------------------------- buscar pessoa

  function telaPessoa() {
    var input = el('input', { type: 'email', id: 'f-busca', placeholder: 'e-mail da pessoa', autocomplete: 'off', value: estado.busca || '' })
    var form = el('form', { class: 'busca', novalidate: 'novalidate' }, [input, el('button', { type: 'submit', class: 'btn', text: 'Buscar' })])
    var alvo = el('div', { class: 'adm', id: 'ficha' })
    form.onsubmit = function (e) { e.preventDefault(); estado.busca = input.value.trim(); buscar() }
    pagina('leads', [abasLeads('leads/pessoa'), el('div', {}, [subtitulo('Buscar pessoa', '🔎'), el('p', { class: 'subtitulo', text: 'Veja tudo de uma pessoa pelo e-mail e dê ou encerre o acesso ao Mapa.' })]), el('section', 'cartao-adm', [form]), alvo])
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
        ['🧩 Quiz gratuito', f.quiz.length ? '' : 'não fez com este e-mail'],
        ['🗺️ Diagnóstico do Mapa', f.diagnosticos.length ? f.diagnosticos.map(function (d) { return d.status === 'done' ? 'feito em ' + data(d.terminou) : 'começou em ' + data(d.comecou) + ' (pela metade)' }).join('; ') : 'ainda não fez'],
        ['⏳ Lista de espera', f.na_lista_de_espera ? 'entrou em ' + data(f.na_lista_de_espera) : 'não está'],
      ]
      alvo.appendChild(el('section', 'cartao-adm', [
        el('h2', { text: f.email }),
        el('div', 'tabela-caixa', [el('table', {}, [el('tbody', {}, linhas.map(function (l) {
          var td = el('td', { text: l[1] })
          if (l[0] === '🧩 Quiz gratuito' && f.quiz.length) {
            td = el('td', {}, f.quiz.map(function (q) {
              return el('div', 'quiz-ficha', [
                el('span', { text: (q.empate ? '🤝 empate técnico' : perfilNome(q.principal) + ' + ' + perfilNome(q.secundario)) + ' · ' + data(q.em) }),
                botaoAbrirResultado(q.id),
              ])
            }))
          }
          return el('tr', {}, [el('th', { text: l[0] }), td])
        }))])]),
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

  // ---------------------------------------------------------------- conteúdo (perfis e rendas em kanban)

  var CORES_PERFIL = { EST: 'var(--ceu)', CRI: 'var(--lavanda)', COM: 'var(--pessego)', REA: 'var(--salvia)', CMD: 'var(--rosa)', PIO: 'var(--verde)', SOL: '#eef6c4' }
  var CORES_COLUNA = ['var(--ceu)', 'var(--lavanda)', 'var(--pessego)', 'var(--verde)', 'var(--rosa)', 'var(--salvia)']
  var FAMILIAS = {
    planilhas: ['📊', 'Planilhas'], 'pesquisa_organização': ['🔍', 'Pesquisa e organização'], produtos_digitais: ['💾', 'Produtos digitais'],
    documentos: ['📄', 'Documentos'], design_documentos: ['🖍️', 'Design de documentos'], festas_design: ['🎈', 'Festas e design'],
    design_identidade: ['🎨', 'Identidade visual'], video_imagem: ['🎬', 'Vídeo e imagem'], tecnologia_suporte: ['💻', 'Tecnologia e suporte'],
    presenca_digital: ['🌐', 'Presença digital'], ensino: ['📚', 'Ensino'], operacao_digital: ['⚙️', 'Operação digital'],
    memoria: ['📸', 'Memória e lembranças'], eventos: ['🎉', 'Eventos'], organizacao_presencial: ['🧺', 'Organização presencial'],
    assistencia_administrativa: ['🗂️', 'Assistência administrativa'], revenda: ['🛍️', 'Revenda'], marketplace: ['🏪', 'Marketplace'],
    casa_reparos: ['🔧', 'Casa e reparos'], presentes_encomenda: ['🎁', 'Presentes sob encomenda'], reparos_roupas: ['🧵', 'Ajustes de roupas'],
    eventos_comunitarios: ['🤝', 'Eventos comunitários'], eventos_online: ['📡', 'Eventos online'], atendimento_vendas: ['💬', 'Atendimento e vendas'],
    vendas_online: ['🛒', 'Vendas online'], redes_sociais: ['📱', 'Redes sociais'], personalizacao: ['✨', 'Personalização'],
    produto_fisico_online: ['📦', 'Produto físico online'], texto_dados: ['✍️', 'Texto e dados'], marketing_digital: ['📣', 'Marketing digital'],
  }
  function familia(code) {
    var f = FAMILIAS[code]
    if (f) return f
    var t = String(code || 'outras').replace(/_/g, ' ')
    return ['🧩', t.charAt(0).toUpperCase() + t.slice(1)]
  }
  var ROTULOS = {
    identity_phrase: 'Frase de identidade', short_definition: 'Definição curta',
    name: 'Nome', description: 'Descrição (uso interno)', public_phrase: 'Frase que a pessoa vê',
    title: 'Título', delivery: 'O que entrega', typical_request: 'Pedido típico', public_condition: 'Condição ("faz mais sentido se…")',
    scope_limit: 'Limite do serviço (não aparece para a pessoa)',
    text: 'Texto', titulo: 'Pergunta', ajuda: 'Texto de ajuda (embaixo da pergunta, pode ficar vazio)', texto: 'Alternativa',
  }
  var CURTOS = { name: 1, title: 1 }

  function selos(lista) { return el('div', 'selos', lista.filter(Boolean).map(function (t) { return el('span', { class: 'selo', text: t }) })) }

  /** Quadro kanban: colunas [{ chave, emoji, titulo, cor, cards: [nós] }]. Guarda a rolagem entre redesenhos. */
  var rolagem = {}
  function quadro(nome, colunas) {
    var q = el('div', { class: 'kanban-adm', tabindex: '0', 'aria-label': 'Quadro' })
    colunas.forEach(function (c) {
      q.appendChild(el('section', { class: 'coluna-adm' + (c.extra ? ' ' + c.extra : ''), 'aria-label': c.titulo }, [
        el('header', { class: 'coluna-topo', style: 'background:' + c.cor }, [
          el('span', { class: 'coluna-emo', 'aria-hidden': 'true', text: c.emoji }),
          el('h2', { text: c.titulo }),
          el('span', { class: 'coluna-n', text: String(c.n !== undefined ? c.n : c.cards.length) }),
        ]),
        el('div', 'coluna-cards', c.cards.length ? c.cards : [el('p', { class: 'vazio', text: 'Nada aqui.' })]),
      ]))
    })
    q.addEventListener('scroll', function () { rolagem[nome] = q.scrollLeft })
    setTimeout(function () { q.scrollLeft = rolagem[nome] || 0 }, 0)
    return q
  }

  function cardItem(classe, titulo, texto, sel, abrir, cor) {
    var b = el('button', { type: 'button', class: 'card-adm ' + classe, style: cor ? 'background:' + cor : null }, [
      el('strong', { text: titulo }),
      texto ? el('p', { text: texto }) : null,
      sel,
    ])
    b.onclick = abrir
    return b
  }

  /**
   * Janela de edição. op: { titulo, escopo, tipo, id, item, extra (nó), excluir: { aviso } , depois(item) }
   */
  function editor(op) {
    var d = el('dialog', { class: 'editor-adm', 'aria-label': op.titulo })
    var msg = el('p', { class: 'erro', role: 'alert' })
    var campos = Object.keys(op.item.textos)
    var form = el('form', { method: 'dialog', novalidate: 'novalidate', class: 'editor-form' })
    form.appendChild(el('div', 'editor-topo', [el('h2', { text: op.titulo }), botao('fechar-adm', '✕', function () { d.close() }, { 'aria-label': 'Fechar' })]))
    if (op.extra) form.appendChild(op.extra)
    campos.forEach(function (k) {
      var attrs = { id: 'ed-' + k, name: k, maxlength: CURTOS[k] ? (k === 'name' ? '80' : '120') : '600' }
      var campo = CURTOS[k] ? el('input', Object.assign({ type: 'text' }, attrs)) : el('textarea', Object.assign({ rows: k === 'description' || k === 'delivery' || k === 'public_condition' || k === 'short_definition' ? '3' : '2' }, attrs))
      campo.value = op.item.textos[k]
      var lbl = el('label', 'campo editor-campo', [el('span', { text: ROTULOS[k] || k }), campo])
      if (op.item.textos[k] !== op.item.original[k]) lbl.appendChild(el('small', { class: 'original', text: 'Original: ' + op.item.original[k] }))
      form.appendChild(lbl)
    })
    var acoes = el('div', 'editor-acoes')
    var salvar = el('button', { type: 'submit', class: 'btn cheio', text: 'Salvar' })
    acoes.appendChild(salvar)
    acoes.appendChild(botao('btn vazado', 'Cancelar', function () { d.close() }))
    if (op.item.editado) acoes.appendChild(botao('btn vazado', '↩️ Voltar ao texto original', function () { enviar('POST', '/original') }))
    var confirmar = el('div', { class: 'confirmar oculto' })
    if (op.excluir) {
      if (op.item.excluida) acoes.appendChild(botao('btn vazado', '♻️ Restaurar renda', function () { enviar('POST', '/restaurar') }))
      else {
        acoes.appendChild(botao('btn perigo', '🗑️ Excluir renda', function () { confirmar.classList.remove('oculto'); confirmar.querySelector('button').focus() }))
        confirmar.appendChild(el('span', { text: op.excluir.aviso }))
        confirmar.appendChild(el('div', 'acoes-pessoa', [
          botao('btn perigo', 'Sim, excluir', function () { enviar('POST', '/excluir') }),
          botao('btn vazado', 'Cancelar', function () { confirmar.classList.add('oculto') }),
        ]))
      }
    }
    form.appendChild(acoes)
    form.appendChild(confirmar)
    form.appendChild(msg)
    form.onsubmit = function (e) {
      e.preventDefault()
      var corpo = {}
      campos.forEach(function (k) { corpo[k] = form.elements[k].value })
      enviar('PUT', '', corpo)
    }
    function enviar(metodo, sufixo, corpo) {
      msg.textContent = ''
      form.querySelectorAll('button').forEach(function (b) { b.disabled = true })
      api(metodo, '/api/admin/conteudo/' + op.escopo + '/' + op.tipo + '/' + encodeURIComponent(op.id) + sufixo, corpo)
        .then(function (r) { d.close(); op.depois(r.item) })
        .catch(function (err) {
          form.querySelectorAll('button').forEach(function (b) { b.disabled = false })
          if (err.status === 401 || err.code === 'NAO_ADMIN') { d.close(); return erro(err) }
          msg.textContent = err.message
        })
    }
    d.appendChild(form)
    d.addEventListener('close', function () { d.remove() })
    document.body.appendChild(d)
    d.showModal()
    var primeiro = form.querySelector('input, textarea'); if (primeiro) primeiro.focus()
  }

  function avisoMudanca() {
    return el('p', { class: 'nota aviso-adm', text: '💡 As mudanças valem para os resultados e Mapas novos. Quem já recebeu o seu continua vendo o texto da época.' })
  }

  // ---------------------------------------------------------------- Big Idea (perfis e rendas)

  /**
   * Submenu de páginas: título da seção e abas com ícone, a ativa sublinhada no verde.
   * abas: [[rota, ícone (id do símbolo), nome]]
   */
  function submenu(tituloSecao, emo, atual, abas) {
    var nav = el('div', { class: 'submenu', role: 'tablist', 'aria-label': tituloSecao })
    abas.forEach(function (a) {
      var b = el('button', { type: 'button', role: 'tab', 'aria-selected': String(atual === a[0]), class: 'submenu-aba' })
      b.innerHTML = '<svg aria-hidden="true"><use href="#' + a[1] + '"/></svg>'
      b.appendChild(el('span', { text: a[2] }))
      b.onclick = function () { if (atual !== a[0]) ir(a[0]) }
      nav.appendChild(b)
    })
    return el('div', 'submenu-topo', [titulo(tituloSecao, emo), nav])
  }
  function abasBigIdea(atual) {
    estado.bigIdea = atual
    return submenu('Big Idea', '🧠', 'bigidea/' + atual, [['bigidea/perfis', 'i-perfis', 'Perfis e habilidades'], ['bigidea/rendas', 'i-renda', 'Rendas extras'], ['bigidea/perguntas', 'i-pergunta', 'Perguntas']])
  }
  function abasLeads(atual) {
    return submenu('Leads', '🙋', atual, [['leads', 'i-lead', 'Leads do quiz'], ['leads/pessoa', 'i-busca', 'Buscar pessoa']])
  }
  /** Título de uma tela dentro de uma seção com submenu. */
  function subtitulo(texto, emo) { return el('h2', { class: 'tela-h2' }, [texto + ' ', el('span', { class: 'emo', 'aria-hidden': 'true', text: emo })]) }

  // ---------------------------------------------------------------- perguntas (quiz e calibragem)

  function telaPerguntas() {
    carregando('bigidea')
    api('GET', '/api/admin/conteudo/perguntas').then(function (d) {
      estado.perguntasAdm = d
      desenharPerguntas()
    }).catch(erro)
  }
  function desenharPerguntas() {
    var d = estado.perguntasAdm, qual = estado.qualPerguntas || 'quiz'
    var abas = el('div', { class: 'filtro', role: 'group', 'aria-label': 'Quais perguntas' })
    ;[['quiz', '🧩 Quiz gratuito (' + d.quiz.length + ')'], ['diag', '🧭 Calibragem do Mapa (' + d.diagnostico.length + ')']].forEach(function (o) {
      abas.appendChild(botao('', o[1], function () { estado.qualPerguntas = o[0]; desenharPerguntas() }, { 'aria-pressed': String(qual === o[0]) }))
    })
    function editavel(classe, texto, item, escopo, tipo, id, tituloEd, extra) {
      var b = el('button', { type: 'button', class: 'editavel ' + classe }, [el('span', { text: texto }), item.editado ? el('span', { class: 'selo', text: '✏️ editado' }) : null])
      b.onclick = function () {
        editor({ titulo: tituloEd, escopo: escopo, tipo: tipo, id: id, item: item, extra: extra,
          depois: function (novo) { Object.assign(item, novo); desenharPerguntas() } })
      }
      return b
    }
    var lista
    if (qual === 'quiz') {
      lista = el('ol', 'perguntas-adm', d.quiz.map(function (p) {
        return el('li', 'pergunta-adm', [
          el('span', { class: 'resp-n', text: String(p.n) }),
          el('div', 'pergunta-corpo', [
            editavel('pergunta-texto', p.textos.text, p, 'quiz', 'pergunta', p.id, 'Pergunta ' + p.n),
            el('div', 'alts-adm', p.opcoes.map(function (o) {
              return el('div', 'alt-adm', [
                el('b', { class: 'alt-letra', text: o.letra }),
                editavel('alt-texto', o.textos.text, o, 'quiz', 'opcao', o.id, 'Pergunta ' + p.n + ' · alternativa ' + o.letra,
                  el('p', { class: 'nota', text: 'Esta alternativa soma pontos para ' + perfilNome(o.perfil) + '. Isso não muda por aqui.' })),
                el('span', { class: 'selo', text: perfilNome(o.perfil) }),
              ])
            })),
          ]),
        ])
      }))
    } else {
      lista = el('ol', 'perguntas-adm', d.diagnostico.map(function (p) {
        var irma = p.mesmas_opcoes_de && d.diagnostico.filter(function (x) { return x.id === p.mesmas_opcoes_de })[0]
        return el('li', 'pergunta-adm', [
          el('span', { class: 'resp-n', text: String(p.n) }),
          el('div', 'pergunta-corpo', [
            editavel('pergunta-texto', p.textos.titulo, p, 'pago', 'diag_pergunta', p.id, 'Pergunta ' + p.n + ' da calibragem'),
            p.textos.ajuda ? el('p', { class: 'nota', text: p.textos.ajuda }) : null,
            el('span', { class: 'selo', text: p.unica ? '☝️ uma resposta' : '✅ várias respostas' }),
            irma ? el('p', { class: 'nota', text: '↪️ Usa as mesmas alternativas da pergunta ' + irma.n + ' ("' + irma.textos.titulo + '"). Editar lá muda aqui também.' })
              : el('div', 'alts-adm', p.opcoes.map(function (o) {
                  return el('div', 'alt-adm', [el('b', { class: 'alt-letra', text: '•' }), editavel('alt-texto', o.textos.texto, o, 'pago', 'diag_opcao', o.id, 'Alternativa da pergunta ' + p.n)])
                })),
          ]),
        ])
      }))
    }
    pagina('bigidea', [
      abasBigIdea('perguntas'),
      el('div', 'linha-topo', [el('div', {}, [subtitulo('Perguntas', '❓'), el('p', { class: 'subtitulo', text: qual === 'quiz' ? 'As 21 perguntas do quiz gratuito. Toque numa pergunta ou alternativa para editar o texto.' : 'As perguntas da calibragem que a pessoa responde depois de comprar o Mapa. Toque num texto para editar.' })]), abas]),
      el('p', { class: 'nota aviso-adm', text: '⚠️ Ajuste palavras, não o sentido: cada alternativa está ligada a um perfil ou a uma regra do Mapa, e mudar o significado muda o resultado. As mudanças valem para quem responder daqui para frente.' }),
      el('section', 'cartao-adm', [lista]),
    ])
  }

  // ---------------------------------------------------------------- perfis

  function telaPerfis() {
    carregando('bigidea')
    api('GET', '/api/admin/conteudo/perfis').then(function (d) {
      estado.perfis = d
      desenharPerfis()
    }).catch(erro)
  }
  function desenharPerfis() {
    var d = estado.perfis
    var so = Boolean(estado.soQuiz)
    var filtro = el('div', { class: 'filtro', role: 'group', 'aria-label': 'Quais habilidades' })
    ;[[false, 'Todas'], [true, '⭐ Só as do quiz grátis']].forEach(function (o) {
      filtro.appendChild(botao('', o[1], function () { estado.soQuiz = o[0]; desenharPerfis() }, { 'aria-pressed': String(so === o[0]) }))
    })
    var colunas = d.perfis.map(function (p) {
      var cor = CORES_PERFIL[p.code] || 'var(--trilho)'
      var habs = d.habilidades.filter(function (h) { return h.perfil === p.code && (!so || h.no_quiz) })
        .sort(function (a, b) { return (b.no_quiz - a.no_quiz) || ((a.ordem || 99) - (b.ordem || 99)) || a.textos.name.localeCompare(b.textos.name) })
      var cards = [cardItem('card-perfil', p.nome, p.textos.identity_phrase, selos([p.editado && '✏️ editado']), function () {
        editor({ titulo: (EMO[p.code] || '') + ' ' + p.nome, escopo: 'e1', tipo: 'perfil', id: p.code, item: p,
          extra: el('p', { class: 'nota', text: 'O nome do perfil não muda por aqui, porque ele é usado em todo o site.' }),
          depois: function (item) { Object.assign(p, item); desenharPerfis() } })
      }, cor)]
      habs.forEach(function (h) {
        cards.push(cardItem('', h.textos.name, h.textos.public_phrase, selos([h.no_quiz && '⭐ no quiz grátis', h.editado && '✏️ editado']), function () {
          editor({ titulo: h.textos.name, escopo: 'e1', tipo: 'habilidade', id: h.id, item: h,
            extra: el('p', { class: 'nota', text: (EMO[p.code] || '') + ' ' + p.nome + (h.no_quiz ? ' · aparece no resultado do quiz grátis' : '') }),
            depois: function (item) { Object.assign(h, item); desenharPerfis() } })
        }))
      })
      return { emoji: EMO[p.code] || '🧩', titulo: p.nome, cor: cor, cards: cards, n: habs.length }
    })
    pagina('bigidea', [
      abasBigIdea('perfis'),
      el('div', 'linha-topo', [el('div', {}, [subtitulo('Perfis e habilidades', '🧬'), el('p', { class: 'subtitulo', text: 'Os 7 perfis do quiz e as habilidades de cada um. Toque num card para editar o texto.' })]), filtro]),
      avisoMudanca(),
      quadro('perfis', colunas),
    ])
  }

  // ---------------------------------------------------------------- rendas extras

  function telaRendas() {
    var escopo = estado.escopoRendas || 'e1'
    carregando('bigidea')
    api('GET', '/api/admin/conteudo/rendas?escopo=' + escopo).then(function (d) {
      estado.rendas = d
      desenharRendas()
    }).catch(erro)
  }
  function desenharRendas() {
    var d = estado.rendas, escopo = d.escopo
    var busca = (estado.buscaRenda || '').trim().toLowerCase()
    var abas = el('div', { class: 'filtro', role: 'group', 'aria-label': 'Biblioteca' })
    ;[['e1', '🆓 Quiz gratuito'], ['pago', '🗺️ Mapa pago']].forEach(function (o) {
      abas.appendChild(botao('', o[1], function () { if (estado.escopoRendas !== o[0]) { estado.escopoRendas = o[0]; telaRendas() } }, { 'aria-pressed': String(escopo === o[0]) }))
    })
    var campoBusca = el('input', { type: 'search', class: 'busca-renda', placeholder: '🔎 Procurar renda…', value: estado.buscaRenda || '', 'aria-label': 'Procurar renda' })
    campoBusca.oninput = function () { estado.buscaRenda = campoBusca.value; clearTimeout(estado.tBusca); estado.tBusca = setTimeout(function () { desenharRendas(); var c = document.querySelector('.busca-renda'); if (c) { c.focus(); c.setSelectionRange(c.value.length, c.value.length) } }, 200) }

    var bate = function (x) { return !busca || (x.textos.title + ' ' + x.textos.delivery + ' ' + familia(x.familia)[1]).toLowerCase().indexOf(busca) >= 0 }
    var ativas = d.rendas.filter(function (x) { return !x.excluida && bate(x) })
    var excluidas = d.rendas.filter(function (x) { return x.excluida && bate(x) })
    var grupos = {}
    ativas.forEach(function (x) { (grupos[x.familia] = grupos[x.familia] || []).push(x) })
    var ordem = Object.keys(grupos).sort(function (a, b) { return grupos[b].length - grupos[a].length || familia(a)[1].localeCompare(familia(b)[1]) })

    function card(x) {
      var uso = x.uso
      return cardItem(x.excluida ? 'card-excluida' : '', x.textos.title, x.textos.delivery, selos([
        uso && uso.destaque ? '⭐ destaque em ' + plural(uso.destaque, 'par', 'pares') : null,
        uso && uso.pares ? '🧩 em ' + plural(uso.pares, 'par', 'pares') : (escopo === 'e1' ? '💤 em nenhum par' : null),
        x.editado && '✏️ editado',
        x.excluida && '🗑️ excluída',
      ]), function () { abrirRenda(x) })
    }
    function abrirRenda(x) {
      var aviso = escopo === 'e1'
        ? 'Excluir "' + x.textos.title + '"? ' + (x.uso && x.uso.pares ? 'Ela sai do resultado de ' + plural(x.uso.pares, 'par', 'pares') + ' de perfis do quiz gratuito' + (x.uso.destaque ? ' (é destaque em ' + x.uso.destaque + ')' : '') + ', que passam a mostrar uma renda a menos. ' : '') + 'Quem já fez o quiz continua vendo. Dá para restaurar depois.'
        : 'Excluir "' + x.textos.title + '"? Ela deixa de aparecer nos Mapas novos. Quem já tem um Mapa com ela continua vendo. Dá para restaurar depois.'
      var f = familia(x.familia)
      editor({ titulo: x.textos.title, escopo: escopo, tipo: 'renda', id: x.id, item: x,
        extra: el('p', { class: 'nota', text: f[0] + ' ' + f[1] + ' · ' + (escopo === 'e1' ? 'Quiz gratuito' : 'Mapa pago') + (x.tambem_no_outro ? ' · também existe no ' + (escopo === 'e1' ? 'Mapa pago' : 'quiz gratuito') + ', e lá muda à parte' : '') }),
        excluir: { aviso: aviso },
        depois: function (item) { Object.assign(x, item); desenharRendas() } })
    }

    var colunas = ordem.map(function (k, i) {
      var f = familia(k)
      return { emoji: f[0], titulo: f[1], cor: CORES_COLUNA[i % CORES_COLUNA.length], cards: grupos[k].sort(function (a, b) { return a.textos.title.localeCompare(b.textos.title) }).map(card) }
    })
    if (excluidas.length) colunas.push({ emoji: '🗑️', titulo: 'Excluídas', cor: 'var(--trilho)', extra: 'coluna-excluidas', cards: excluidas.map(card) })

    var total = d.rendas.filter(function (x) { return !x.excluida }).length
    var editadas = d.rendas.filter(function (x) { return x.editado }).length
    pagina('bigidea', [
      abasBigIdea('rendas'),
      el('div', 'linha-topo', [el('div', {}, [subtitulo('Rendas extras', '💡'), el('p', { class: 'subtitulo', text: plural(total, 'renda ativa', 'rendas ativas') + ' no ' + d.nome + (editadas ? ' · ' + plural(editadas, 'editada', 'editadas') : '') + (excluidas.length ? ' · ' + plural(d.rendas.filter(function (x) { return x.excluida }).length, 'excluída', 'excluídas') : '') + '. Toque numa renda para editar ou excluir.' })]), abas]),
      el('div', 'linha-busca', [campoBusca]),
      avisoMudanca(),
      colunas.length ? quadro('rendas-' + escopo, colunas) : el('p', { class: 'vazio', text: 'Nenhuma renda encontrada. 🤷' }),
    ])
  }

  // ---------------------------------------------------------------- leads (quizzes respondidos)

  function chipPerfil(c, i) { return el('span', { class: 'chip c' + (i % 4), text: perfilNome(c) }) }
  function resultadoLead(x) {
    if (x.empate) return el('span', { class: 'chip c3', text: '🤝 Empate técnico' })
    if (!x.principal) return el('span', { class: 'nota', text: '—' })
    return el('span', 'combo-par', [chipPerfil(x.principal, 0), el('span', { class: 'mais', text: '+' }), chipPerfil(x.secundario, 1)])
  }
  function dataHora(iso) {
    if (!iso) return '—'
    var d = new Date(iso)
    return data(iso) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2)
  }

  function telaLeads() {
    estado.leads = estado.leads || { busca: '', soEmail: false }
    var f = estado.leads
    carregando('leads')
    carregarLeads(null).then(function (d) {
      f.grupos = d.grupos; f.mais = d.mais; f.cursor = d.cursor; f.totais = d.totais
      desenharLeads()
    }).catch(erro)
  }
  function filtrosLeads() {
    var f = estado.leads
    return 'busca=' + encodeURIComponent(f.busca || '') + (f.soEmail ? '&so_email=1' : '')
  }
  function carregarLeads(antes) {
    return api('GET', '/api/admin/leads?' + filtrosLeads() + (antes ? '&antes=' + encodeURIComponent(antes) : ''))
  }

  /** Cartão de uma pessoa, com os quizzes dela (cada um com ver respostas e apagar). */
  function cartaoLead(g) {
    var cartao = el('article', 'lead-cartao')
    var quizzes = el('div', 'lead-quizzes')
    function contar() {
      var n = g.quizzes.length
      cont.textContent = plural(n, 'quiz', 'quizzes')
      if (!n) cartao.remove()
    }
    var cont = el('span', { class: 'selo selo-n' })
    cartao.appendChild(el('header', 'lead-topo', [
      el('span', { class: 'lead-avatar', 'aria-hidden': 'true', text: (g.nome || g.email || '?').charAt(0).toUpperCase() }),
      el('div', 'lead-quem', [
        el('strong', { text: g.nome || (g.email ? 'Sem nome' : 'Quem não se identificou') }),
        g.email ? el('span', {}, [botao('link lead-email', g.email, function () { estado.busca = g.email; ir('leads/pessoa') }, { title: 'Ver a ficha e as ações desta pessoa' })]) : el('span', { class: 'nota', text: 'não deixou e-mail' }),
        el('span', { class: 'nota', text: '📱 ' + (g.whatsapp || 'WhatsApp não informado') }),
      ]),
      el('div', 'selos', [cont, g.aceitou_contato ? el('span', { class: 'selo', text: '✅ aceita contato' }) : null]),
    ]))
    g.quizzes.forEach(function (x) {
      var confirmar = el('div', { class: 'confirmar oculto' })
      var linha = el('div', 'lead-quiz', [
        el('span', { class: 'lead-data', text: dataHora(x.em) }),
        resultadoLead(x),
        el('div', 'lead-acoes', [
          botao('btn vazado btn-mini-adm', '👀 Ver respostas', function () { verRespostas(Object.assign({ nome: g.nome, email: g.email }, x)) }),
          botao('btn perigo btn-mini-adm', '🗑️ Apagar', function () { confirmar.classList.remove('oculto'); confirmar.querySelector('button').focus() }, { 'aria-label': 'Apagar o quiz de ' + dataHora(x.em) }),
        ]),
        confirmar,
      ])
      confirmar.appendChild(el('span', { text: 'Apagar o quiz de ' + dataHora(x.em) + '? As 21 respostas e o resultado somem e não dá para desfazer. O nome e o e-mail da pessoa continuam cadastrados.' }))
      var msg = el('p', { class: 'erro', role: 'alert' })
      confirmar.appendChild(el('div', 'acoes-pessoa', [
        botao('btn perigo', 'Sim, apagar', function (ev) {
          var b = ev.currentTarget; b.disabled = true
          api('DELETE', '/api/admin/leads/' + encodeURIComponent(x.id)).then(function () {
            g.quizzes = g.quizzes.filter(function (y) { return y.id !== x.id })
            var t = estado.leads.totais; if (t) { t.respondidos -= 1; var tl = document.getElementById('total-respondidos'); if (tl) tl.textContent = String(t.respondidos) }
            linha.remove(); contar()
          }).catch(function (err) {
            b.disabled = false
            if (err.status === 401 || err.code === 'NAO_ADMIN') return erro(err)
            msg.textContent = err.message
          })
        }),
        botao('btn vazado', 'Cancelar', function () { confirmar.classList.add('oculto') }),
      ]))
      confirmar.appendChild(msg)
      quizzes.appendChild(linha)
    })
    cartao.appendChild(quizzes)
    contar()
    return cartao
  }

  function desenharLeads() {
    var f = estado.leads, t = f.totais
    var busca = el('input', { type: 'search', class: 'busca-renda', placeholder: '🔎 Procurar por nome ou e-mail…', value: f.busca || '', 'aria-label': 'Procurar lead' })
    busca.oninput = function () {
      f.busca = busca.value; clearTimeout(f.t)
      f.t = setTimeout(function () { telaLeads(); setTimeout(function () { var c = document.querySelector('.busca-renda'); if (c) { c.focus(); c.setSelectionRange(c.value.length, c.value.length) } }, 400) }, 350)
    }
    var filtro = el('div', { class: 'filtro', role: 'group', 'aria-label': 'Quais pessoas' })
    ;[[false, 'Todos'], [true, '💌 Só com e-mail']].forEach(function (o) {
      filtro.appendChild(botao('', o[1], function () { if (f.soEmail !== o[0]) { f.soEmail = o[0]; telaLeads() } }, { 'aria-pressed': String(f.soEmail === o[0]) }))
    })
    var lista = el('div', 'lead-lista', f.grupos.map(cartaoLead))
    var mais = f.mais ? botao('btn vazado', 'Carregar mais', function (ev) {
      var b = ev.currentTarget; b.disabled = true
      carregarLeads(f.cursor).then(function (d) {
        d.grupos.forEach(function (g) { f.grupos.push(g); lista.appendChild(cartaoLead(g)) })
        f.mais = d.mais; f.cursor = d.cursor
        if (!d.mais) b.remove(); else b.disabled = false
      }).catch(erro)
    }) : null
    var tot = bloco('', '🧩', t.respondidos, 'quizzes respondidos'); tot.querySelector('b').id = 'total-respondidos'

    pagina('leads', [
      abasLeads('leads'),
      el('div', 'linha-topo', [
        el('div', {}, [subtitulo('Leads do quiz', '🙋'), el('p', { class: 'subtitulo', text: 'Cada pessoa aparece uma vez, com todos os quizzes que fez pelo mesmo e-mail. Quem não deixou e-mail aparece um por quiz.' })]),
        el('a', { class: 'btn', href: '/api/admin/leads.csv?' + filtrosLeads(), text: 'Baixar planilha (CSV) 📥' }),
      ]),
      el('div', 'numeros', [
        tot,
        bloco('limao', '🙋', t.pessoas, 'pessoas com e-mail'),
        bloco('', '💌', t.com_email, 'quizzes com nome e e-mail'),
        bloco('', '✅', t.aceitaram, 'aceitaram receber e-mails'),
      ]),
      el('div', 'linha-topo', [busca, filtro]),
      f.grupos.length ? lista : el('p', { class: 'vazio', text: 'Nenhum quiz encontrado. 🫥' }),
      mais,
    ])
  }

  /** Abre numa guia nova o resultado como a pessoa vê (link gerado na hora, vale 7 dias). */
  function botaoAbrirResultado(id) {
    return botao('btn vazado btn-mini-adm', '🔗 Abrir o resultado como a pessoa vê', function (ev) {
      var b = ev.currentTarget, guia = window.open('', '_blank')
      b.disabled = true
      api('POST', '/api/admin/leads/' + encodeURIComponent(id) + '/link', {}).then(function (r) {
        b.disabled = false
        if (guia) guia.location = r.link; else location.href = r.link
      }).catch(function (err) { b.disabled = false; if (guia) guia.close(); alert(err.message) })
    })
  }

  function verRespostas(x) {
    var d = el('dialog', { class: 'editor-adm', 'aria-label': 'Respostas do quiz' })
    var dentro = el('div', 'editor-form', [
      el('div', 'editor-topo', [el('h2', { text: 'Respostas de ' + (x.nome || 'quem não se identificou') }), botao('fechar-adm', '✕', function () { d.close() }, { 'aria-label': 'Fechar' })]),
      el('p', { class: 'nota', text: dataHora(x.em) + (x.email ? ' · ' + x.email : '') + (x.origem ? ' · veio de ' + x.origem : '') }),
      el('div', 'acoes-pessoa', [resultadoLead(x), x.email ? botaoAbrirResultado(x.id) : null]),
      el('p', { class: 'carregando', text: 'Carregando as respostas…' }),
    ])
    d.appendChild(dentro)
    d.addEventListener('close', function () { d.remove() })
    document.body.appendChild(d)
    d.showModal()
    api('GET', '/api/admin/leads/' + encodeURIComponent(x.id) + '/respostas').then(function (r) {
      dentro.removeChild(dentro.querySelector('.carregando'))
      if (r.pontuacao) {
        var pts = Object.keys(r.pontuacao).map(function (k) { return [k, Number(r.pontuacao[k]) || 0] }).sort(function (a, b) { return b[1] - a[1] })
        var max = Math.max(1, pts[0] ? pts[0][1] : 1)
        dentro.appendChild(el('details', { class: 'pontos-lead' }, [el('summary', { text: 'Ver a pontuação de cada perfil' }), el('div', 'hbarras', pts.map(function (p) {
          return el('div', 'hbarra', [el('span', { text: perfilNome(p[0]) }), el('div', 'trilho-h', [el('div', { class: 'cheio-h', style: 'width:' + (100 * p[1]) / max + '%' })]), el('b', { text: String(p[1]) })])
        }))]))
      }
      dentro.appendChild(el('ol', 'respostas-lead', r.respostas.map(function (q) {
        return el('li', {}, [
          el('span', { class: 'resp-n', text: String(q.n || '') }),
          el('div', {}, [
            el('p', { class: 'resp-q', text: q.pergunta || '(pergunta não encontrada)' }),
            el('p', { class: 'resp-a' }, [el('b', { text: (q.letra || '?') + ') ' }), q.resposta || '']),
            q.perfil ? el('span', { class: 'selo', text: perfilNome(q.perfil) }) : null,
          ]),
        ])
      })))
      if (!r.respostas.length) dentro.appendChild(el('p', { class: 'vazio', text: 'As respostas deste quiz não foram encontradas.' }))
    }).catch(function (err) {
      var c = dentro.querySelector('.carregando'); if (c) c.remove()
      if (err.status === 401 || err.code === 'NAO_ADMIN') { d.close(); return erro(err) }
      dentro.appendChild(el('p', { class: 'erro', text: err.message }))
    })
  }

  // ---------------------------------------------------------------- links

  var LINKS = [
    ['Para divulgar 📣', [
      ['🏠', 'Página inicial', '/', 'A home do site, com o quiz, os perfis e o Mapa.'],
      ['🧩', 'Quiz gratuito', '/quiz/', 'Direto para o quiz.'],
      ['🗺️', 'Comprar o Mapa', '/comprar-mapa/', 'Página de compra. Com as vendas fechadas, mostra "abrem em breve".'],
    ]],
    ['Para quem comprou 🔑', [
      ['🚪', 'Entrar na área de membros', '/mapa/#entrar', 'Login com e-mail e senha.'],
      ['🤔', 'Esqueci a senha', '/mapa/#esqueci', 'Manda por e-mail um link para criar uma senha nova.'],
      ['📒', 'Área de membros', '/mapa/', 'O painel com o diagnóstico, o Mapa e o plano de 30 dias.'],
    ]],
    ['Administração 🛠️', [
      ['📊', 'Área administrativa', '/admin/', 'Esta área. Só entra a conta de administração.'],
    ]],
    ['Técnicos ⚙️', [
      ['🔔', 'Aviso de pagamento (Mercado Pago)', '/api/pagamentos/mercadopago', 'Vai no Mercado Pago, em Webhooks → Pagamentos. Não é para abrir no navegador.', true],
      ['🩺', 'Saúde do site', '/api/health', 'Mostra se o site e o banco estão funcionando e o que falta configurar.'],
    ]],
  ]

  function telaLinks() {
    var base = location.origin
    var nos = [el('div', {}, [titulo('Links', '🔗'), el('p', { class: 'subtitulo', text: 'Todos os endereços do site, para copiar e mandar.' })])]
    LINKS.forEach(function (g) {
      nos.push(el('section', 'cartao-adm', [el('h2', { text: g[0] }), el('div', 'links-lista', g[1].map(function (l) {
        var url = base + l[2]
        var acoes = [botao('btn vazado', 'Copiar', function (ev) {
          var b = ev.currentTarget
          navigator.clipboard.writeText(url).then(function () { b.textContent = 'Copiado ✅'; setTimeout(function () { b.textContent = 'Copiar' }, 1800) })
        })]
        if (!l[4]) acoes.push(el('a', { class: 'btn vazado', href: url, target: '_blank', rel: 'noopener', text: 'Abrir' }))
        return el('div', 'link-item', [
          el('span', { class: 'link-emo', 'aria-hidden': 'true', text: l[0] }),
          el('div', 'link-texto', [el('strong', { text: l[1] }), el('code', { text: url }), el('small', { text: l[3] })]),
          el('div', 'link-acoes', acoes),
        ])
      }))]))
    })
    pagina('links', nos)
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
      if (rota === 'perfis' || rota === 'bigidea/perfis') return telaPerfis()
      if (rota === 'rendas' || rota === 'bigidea/rendas') return telaRendas()
      if (rota === 'bigidea/perguntas') return telaPerguntas()
      if (rota === 'bigidea') return (estado.bigIdea === 'rendas' ? telaRendas : estado.bigIdea === 'perguntas' ? telaPerguntas : telaPerfis)()
      if (rota === 'leads/pessoa' || rota === 'pessoa') return telaPessoa()
      if (rota === 'links') return telaLinks()
      if (rota === 'leads') return telaLeads()
      telaQuiz()
    }).catch(erro)
  }
  window.addEventListener('hashchange', function () { desenhar(); scrollTo(0, 0) })
  desenhar()
})()
