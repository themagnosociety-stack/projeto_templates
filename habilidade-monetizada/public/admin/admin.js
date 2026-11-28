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
  function ir(rota) { if (location.hash === '#' + rota) desenhar(); else location.hash = rota }

  function casca(dentro, rota) {
    $('app').classList.toggle('oculto', !dentro)
    $('barra-app').classList.toggle('oculto', !dentro)
    $('porta').classList.toggle('oculto', dentro)
    document.querySelectorAll('[data-ir]').forEach(function (b) {
      if (b.dataset.ir === rota) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current')
    })
  }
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
        el('div', 'num', [el('b', { text: String(t.comecaram) }), el('span', { text: 'começaram o quiz' })]),
        el('div', 'num limao', [el('b', { text: String(t.terminaram) }), el('span', { text: 'terminaram (' + pct(t.terminaram, t.comecaram) + ')' })]),
        el('div', 'num', [el('b', { text: String(t.com_email) }), el('span', { text: 'deixaram o e-mail' })]),
        el('div', 'num', [el('b', { text: String(t.empates) }), el('span', { text: 'deram empate técnico' })]),
      ])

      // gráfico: quizzes terminados por dia (uma série; o começaram aparece na dica)
      var max = Math.max(1, d.por_dia.reduce(function (m, x) { return Math.max(m, x.terminaram) }, 0))
      // Escala com números redondos: 3 faixas de um passo "bonito" (1, 1,5, 2, 2,5, 3, 4, 5, 6, 8 ou 10 × potência de 10).
      var bruto = max / 3, mag = Math.pow(10, Math.floor(Math.log10(bruto)))
      var passo = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(function (k) { return k * mag }).filter(function (v) { return v >= bruto })[0]
      passo = Math.max(1, Math.round(passo))
      var topo = passo * 3
      var barras = el('div', { class: 'barras', role: 'img', 'aria-label': 'Quizzes terminados por dia nos últimos ' + d.dias + ' dias' })
      d.por_dia.forEach(function (x) {
        var b = el('div', { class: 'barra-dia' + (x.terminaram ? '' : ' zero'), tabindex: '0', style: 'height:' + (x.terminaram ? Math.max(2, (100 * x.terminaram) / topo) : 100) + '%' })
        var texto = '<b>' + data(x.dia + 'T12:00:00') + '</b><br>' + x.terminaram + ' terminaram<br>' + x.comecaram + ' começaram'
        b.onmouseenter = b.onfocus = function (ev) { mostrarDica(ev, texto) }
        b.onmouseleave = b.onblur = esconderDica
        barras.appendChild(b)
      })
      var grafico = el('div', 'grafico', [
        el('div', 'eixo', [el('span', { text: String(topo) }), el('span', { text: String(passo * 2) }), el('span', { text: String(passo) }), el('span', { text: '0' })]),
        barras,
        el('div', 'datas', [el('span', { text: data(d.por_dia[0].dia + 'T12:00:00') }), el('span', { text: 'hoje' })]),
      ])

      var maxP = Math.max(1, d.perfis.reduce(function (m, x) { return Math.max(m, x.n) }, 0))
      var perfis = el('div', 'hbarras', d.perfis.length ? d.perfis.map(function (x) {
        return el('div', 'hbarra', [el('span', { text: PERFIS[x.perfil] || x.perfil }), el('div', 'trilho-h', [el('div', { class: 'cheio-h', style: 'width:' + (100 * x.n) / maxP + '%' })]), el('b', { text: String(x.n) })])
      }) : [el('p', { class: 'vazio', text: 'Nenhum resultado no período.' })])

      var comb = d.combinacoes.length
        ? el('div', 'tabela-caixa', [el('table', {}, [
            el('thead', {}, [el('tr', {}, [el('th', { text: 'Principal' }), el('th', { text: 'Secundário' }), el('th', { class: 'num-col', text: 'Pessoas' })])]),
            el('tbody', {}, d.combinacoes.map(function (c) { return el('tr', {}, [el('td', { text: PERFIS[c.principal] || c.principal }), el('td', { text: PERFIS[c.secundario] || c.secundario }), el('td', { class: 'num-col', text: String(c.n) })]) })),
          ])])
        : el('p', { class: 'vazio', text: 'Nenhum resultado no período.' })

      // tabela com os mesmos números do gráfico, para ler sem passar o mouse
      var tabelaDias = el('details', {}, [el('summary', { text: 'Ver os números de cada dia' }), el('div', 'tabela-caixa', [el('table', {}, [
        el('thead', {}, [el('tr', {}, [el('th', { text: 'Dia' }), el('th', { class: 'num-col', text: 'Começaram' }), el('th', { class: 'num-col', text: 'Terminaram' })])]),
        el('tbody', {}, d.por_dia.slice().reverse().filter(function (x) { return x.comecaram }).map(function (x) {
          return el('tr', {}, [el('td', { text: data(x.dia + 'T12:00:00') }), el('td', { class: 'num-col', text: String(x.comecaram) }), el('td', { class: 'num-col', text: String(x.terminaram) })])
        })),
      ])])])

      pagina('quiz', [
        el('div', 'linha-topo', [el('div', {}, [el('h1', { text: 'Números do quiz' }), el('p', { class: 'subtitulo', text: 'Quiz gratuito, últimos ' + d.dias + ' dias.' })]), filtro]),
        numeros,
        el('section', 'cartao-adm', [el('h2', { text: 'Quizzes terminados por dia' }), grafico, tabelaDias]),
        el('div', 'duas', [
          el('section', 'cartao-adm', [el('h2', { text: 'Perfil principal mais comum' }), perfis]),
          el('section', 'cartao-adm', [el('h2', { text: 'Combinações mais comuns' }), comb]),
        ]),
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
        : el('p', { class: 'vazio', text: 'Ninguém na lista ainda.' })
      pagina('espera', [
        el('div', 'linha-topo', [
          el('div', {}, [el('h1', { text: 'Lista de espera do Mapa' }), el('p', { class: 'subtitulo', text: d.total + (d.total === 1 ? ' pessoa pediu' : ' pessoas pediram') + ' para ser avisada quando o Mapa abrir.' })]),
          el('a', { class: 'btn', href: '/api/admin/espera.csv', text: 'Baixar planilha (CSV)' }),
        ]),
        el('section', 'cartao-adm', [corpo]),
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
        el('div', {}, [el('h1', { text: 'Vendas e acessos' }), el('p', { class: 'subtitulo', text: 'Compras pelo Mercado Pago e acessos de cortesia.' })]),
        el('div', 'numeros', [
          el('div', 'num', [el('b', { text: String(r.vendas) }), el('span', { text: 'vendas pagas' })]),
          el('div', 'num limao', [el('b', { text: reais(r.receita_centavos) }), el('span', { text: 'recebido' })]),
          el('div', 'num', [el('b', { text: String(r.acessos_ativos) }), el('span', { text: 'acessos ativos' })]),
          el('div', 'num', [el('b', { text: String(r.em_revisao) }), el('span', { text: 'em revisão' })]),
        ]),
      ]
      if (revisao.length) {
        nos.push(el('section', 'cartao-adm', [
          el('h2', { text: 'Compras em revisão' }),
          el('p', { class: 'nota', text: 'O valor pago não bateu com o preço da compra, então o acesso não foi liberado. Confira o pagamento no Mercado Pago; se estiver certo, dê um acesso de cortesia para a pessoa.' }),
          el('ul', 'lista-simples', revisao.map(function (v) { return el('li', {}, [botao('link', v.email, function () { estado.busca = v.email; ir('pessoa') }), ' · ' + data(v.criada_em)]) })),
        ]))
      }
      var lista = d.vendas.filter(function (v) { return v.status !== 'created' })
      nos.push(el('section', 'cartao-adm', [
        el('h2', { text: 'Todas' }),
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
        ])]) : el('p', { class: 'vazio', text: 'Nenhuma venda ainda. As vendas estão fechadas até você abrir.' }),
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
    pagina('pessoa', [el('div', {}, [el('h1', { text: 'Buscar pessoa' }), el('p', { class: 'subtitulo', text: 'Veja tudo de uma pessoa pelo e-mail e dê ou encerre o acesso ao Mapa.' })]), el('section', 'cartao-adm', [form]), alvo])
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
        ['Conta no Mapa', f.conta ? 'sim' + (f.conta.nome ? ' · ' + f.conta.nome : '') + (f.conta.tem_senha ? ' · já criou a senha' : ' · ainda não criou a senha') : 'não'],
        ['Acesso ao Mapa', ativo ? 'ativo até ' + data(f.acesso_ate) : 'sem acesso'],
        ['Quiz gratuito', f.quiz.length ? f.quiz.map(function (q) { return q.empate ? 'empate técnico (' + data(q.em) + ')' : (PERFIS[q.principal] || q.principal) + ' + ' + (PERFIS[q.secundario] || q.secundario) + ' (' + data(q.em) + ')' }).join('; ') : 'não fez com este e-mail'],
        ['Diagnóstico do Mapa', f.diagnosticos.length ? f.diagnosticos.map(function (d) { return d.status === 'done' ? 'feito em ' + data(d.terminou) : 'começou em ' + data(d.comecou) + ' (pela metade)' }).join('; ') : 'ainda não fez'],
        ['Lista de espera', f.na_lista_de_espera ? 'entrou em ' + data(f.na_lista_de_espera) : 'não está'],
      ]
      alvo.appendChild(el('section', 'cartao-adm', [
        el('h2', { text: f.email }),
        el('div', 'tabela-caixa', [el('table', {}, [el('tbody', {}, linhas.map(function (l) { return el('tr', {}, [el('th', { text: l[0] }), el('td', { text: l[1] })]) }))])]),
        acoes, confirmar,
      ]))
      if (f.compras.length) {
        alvo.appendChild(el('section', 'cartao-adm', [el('h2', { text: 'Compras e cortesias' }), el('div', 'tabela-caixa', [el('table', {}, [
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
