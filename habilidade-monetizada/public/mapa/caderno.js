/* Área de membros do Mapa da Renda Extra.
   Telas: entrar, esqueci a senha, criar senha, volta do pagamento, painel (quadro
   Perfis → Habilidades → Mapa), diagnóstico em cards na frente do painel, Mapa
   completo, plano de 30 dias e conta. Tudo vem do servidor (/api/conta e
   /api/caderno); o navegador só guarda a vez do cumprimento. */
(function () {
  'use strict'

  var $ = function (id) { return document.getElementById(id) }
  var P = $('principal')
  var estado = { painel: null, perguntas: null, mapas: {}, coluna: 0, selecionada: null }

  // ---------------------------------------------------------------- utilidades

  function el(tag, attrs, filhos) {
    var e = document.createElement(tag)
    if (typeof attrs === 'string') attrs = { class: attrs }
    for (var k in attrs || {}) {
      var v = attrs[k]
      if (v === null || v === undefined || v === false) continue
      if (k === 'text') e.textContent = v
      else if (k === 'onclick') e.onclick = v
      else e.setAttribute(k, v)
    }
    ;(filhos || []).forEach(function (f) {
      if (f === null || f === undefined || f === false) return
      e.appendChild(typeof f === 'string' ? document.createTextNode(f) : f)
    })
    return e
  }
  function botao(classe, texto, acao, attrs) {
    var b = el('button', Object.assign({ type: 'button', class: classe, text: texto }, attrs || {}))
    b.onclick = acao
    return b
  }

  function api(metodo, caminho, corpo) {
    var op = { method: metodo, credentials: 'same-origin', headers: {} }
    if (corpo !== undefined) {
      op.headers['Content-Type'] = 'application/json'
      op.body = JSON.stringify(corpo)
    }
    return fetch(caminho, op).then(function (r) {
      return r.json().catch(function () { return {} }).then(function (j) {
        if (r.ok) return j
        var erro = new Error(j.error || 'Algo deu errado. Tente de novo.')
        erro.status = r.status
        erro.code = j.code
        throw erro
      })
    })
  }

  function ir(rota) {
    if (location.hash === '#' + rota) desenhar()
    else location.hash = rota
  }
  function dataBr(iso) {
    if (!iso) return ''
    var d = new Date(iso)
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear()
  }
  /** Texto de uma tarefa: os planos antigos guardam só o texto; os novos (T16), também tempo e critério de pronto. */
  function txt(tx) { return typeof tx === 'string' ? tx : tx.texto }
  function total(c) { return c.plano.etapas.reduce(function (n, e) { return n + e.tarefas.length }, 0) }
  function barra(f, t) { return el('div', 'barra', [el('div', { style: 'width:' + (t ? Math.round((100 * f) / t) : 0) + '%' })]) }

  function tratarErro(err) {
    if (err.status === 401) return ir('entrar')
    if (err.code === 'SEM_ACESSO') return telaSemAcesso()
    casca(true)
    P.innerHTML = ''
    P.appendChild(el('div', 'pagina-int', [
      el('h1', { text: 'Não deu certo agora' }),
      el('p', { text: err.message }),
      botao('btn', 'Tentar de novo', desenhar),
    ]))
  }

  /** Mostra a área de membros (menu + conteúdo) ou as telas de fora. */
  function casca(dentro, rotaAtiva) {
    $('app').classList.toggle('oculto', !dentro)
    $('barra-app').classList.toggle('oculto', !dentro)
    $('porta').classList.toggle('oculto', dentro)
    document.querySelectorAll('[data-ir]').forEach(function (b) {
      if (b.dataset.ir === rotaAtiva) b.setAttribute('aria-current', 'page')
      else b.removeAttribute('aria-current')
    })
  }
  function porta(nos) {
    casca(false)
    var c = $('porta-cartao')
    c.innerHTML = ''
    c.appendChild(el('div', 'selo-login', [el('img', { src: '/mapa/selo.png', alt: 'Habilidade Monetizada', width: '358', height: '360' })]))
    nos.forEach(function (n) { if (n) c.appendChild(n) })
  }
  function campo(rotulo, attrs) { return el('label', 'campo', [el('span', { text: rotulo }), el('input', attrs)]) }

  // ---------------------------------------------------------------- entrar, esqueci, senha, compra

  function telaEntrar(esqueci) {
    var msg = el('p', { class: 'erro', role: 'alert' })
    var form = el('form', { novalidate: 'novalidate', style: 'display:grid;gap:12px' }, [
      campo('Seu e-mail', { type: 'email', id: 'f-email', autocomplete: 'email' }),
      esqueci ? null : campo('Sua senha', { type: 'password', id: 'f-senha', autocomplete: 'current-password' }),
      el('button', { type: 'submit', class: 'btn cheio', text: esqueci ? 'Mandar o link' : 'Entrar' }),
    ])
    form.onsubmit = function (e) {
      e.preventDefault()
      msg.textContent = ''
      var b = form.querySelector('button'); b.disabled = true
      var email = $('f-email').value.trim()
      var pedido = esqueci ? api('POST', '/api/conta/esqueci', { email: email }) : api('POST', '/api/conta/entrar', { email: email, senha: $('f-senha').value })
      pedido.then(function (r) {
        if (esqueci) form.replaceWith(el('p', { class: 'ok', role: 'status', text: r.mensagem }))
        else { estado.painel = null; ir('painel') }
      }).catch(function (err) { b.disabled = false; msg.textContent = err.message })
    }
    porta([
      el('h1', { text: esqueci ? 'Esqueci minha senha' : 'Entrar no meu Mapa' }),
      el('p', { text: esqueci ? 'Mandamos um link para o seu e-mail. Ele também serve para criar a primeira senha, se você ainda não criou.' : 'Use o e-mail da sua compra.' }),
      form, msg,
      botao('link', esqueci ? 'Voltar para entrar' : 'Esqueci minha senha', function () { ir(esqueci ? 'entrar' : 'esqueci') }),
    ])
    $('f-email').focus()
  }

  function telaSenha(token) {
    var msg = el('p', { class: 'erro', role: 'alert' })
    var form = el('form', { novalidate: 'novalidate', style: 'display:grid;gap:12px' }, [
      campo('Crie uma senha (pelo menos 8 caracteres)', { type: 'password', id: 'f-s1', autocomplete: 'new-password' }),
      campo('Repita a senha', { type: 'password', id: 'f-s2', autocomplete: 'new-password' }),
      el('button', { type: 'submit', class: 'btn cheio', text: 'Salvar senha e entrar' }),
    ])
    form.onsubmit = function (e) {
      e.preventDefault()
      var s1 = $('f-s1').value, s2 = $('f-s2').value
      msg.textContent = ''
      if (s1.length < 8) { msg.textContent = 'A senha precisa ter pelo menos 8 caracteres.'; return }
      if (s1 !== s2) { msg.textContent = 'As duas senhas não estão iguais.'; return }
      var b = form.querySelector('button'); b.disabled = true
      api('POST', '/api/conta/senha', { token: token, senha: s1 })
        .then(function () { history.replaceState(null, '', location.pathname + '#painel'); estado.painel = null; desenhar() })
        .catch(function (err) { b.disabled = false; msg.textContent = err.message })
    }
    porta([el('h1', { text: 'Crie sua senha' }), el('p', { text: 'É com ela e com o seu e-mail que você entra no seu Mapa.' }), form, msg])
    $('f-s1').focus()
  }

  /** Volta do Mercado Pago. Só mostra o status: quem libera o acesso é o aviso do Mercado Pago. */
  function telaCompra(ref, tentativa) {
    api('GET', '/api/mapa/compra/' + encodeURIComponent(ref)).then(function (r) {
      if (r.status === 'approved') {
        // T18: Purchase no navegador, com o mesmo id que o servidor manda à Meta (conta uma vez só).
        try {
          if (window.hmMeta && localStorage.getItem('hm_compra_meta') !== ref) {
            window.hmMeta.evento('Purchase', { value: r.valor, currency: r.moeda || 'BRL', content_name: 'Mapa da Renda Extra' }, 'compra-' + ref)
            localStorage.setItem('hm_compra_meta', ref)
          }
        } catch (_) {}
        return porta([
          el('h1', { text: 'Pagamento confirmado!' }),
          el('p', { text: 'Enviamos para o seu e-mail o link para criar sua senha. Ele chega em alguns minutos; confira também o spam e a aba de promoções.' }),
          botao('btn cheio', 'Já criei minha senha: entrar', function () { ir('entrar') }),
          botao('link', 'O e-mail não chegou', function () { ir('esqueci') }),
        ])
      }
      if (r.status === 'rejected') {
        return porta([el('h1', { text: 'O pagamento não foi aprovado' }), el('p', { text: 'Nenhum valor foi cobrado. Você pode tentar de novo, com outro cartão ou pelo Pix.' }), el('a', { class: 'btn cheio', href: '/comprar-mapa/', text: 'Tentar de novo', style: 'text-align:center;text-decoration:none' })])
      }
      var n = tentativa || 0
      porta([
        el('h1', { text: 'Estamos confirmando seu pagamento' }),
        el('p', { text: 'Assim que o Mercado Pago confirmar, enviamos para o seu e-mail o link para criar sua senha. Pix e boleto podem levar mais tempo. Pode fechar esta página: o e-mail chega do mesmo jeito.' }),
      ])
      if (n < 40) setTimeout(function () { telaCompra(ref, n + 1) }, 3000)
    }).catch(function () {
      porta([el('h1', { text: 'Compra não encontrada' }), el('a', { class: 'btn cheio', href: '/', text: 'Voltar ao site', style: 'text-align:center;text-decoration:none' })])
    })
  }

  function telaSemAcesso() {
    porta([
      el('h1', { text: 'Seu acesso não está ativo' }),
      el('p', { text: 'O acesso ao Mapa dura 12 meses a partir do pagamento. Se você acabou de pagar, espere alguns minutos e entre de novo.' }),
      el('a', { class: 'btn cheio', href: '/', text: 'Ir para o site', style: 'text-align:center;text-decoration:none' }),
    ])
  }

  // ---------------------------------------------------------------- dados do painel

  function carregarPainel(forcar) {
    if (estado.painel && !forcar) return Promise.resolve(estado.painel)
    var vez = 0
    try { vez = Number(localStorage.getItem('hm_painel_vez') || 0) + 1; localStorage.setItem('hm_painel_vez', String(vez)) } catch (e) { vez = Math.floor(Math.random() * 2) }
    return api('GET', '/api/caderno/painel?vez=' + vez).then(function (p) { estado.painel = p; return p })
  }
  function rendaDoMapa(m, id) {
    return m.mapa.prioritarias.concat(m.mapa.fortes, m.mapa.plano_c ? [m.mapa.plano_c] : []).filter(function (c) { return c.id === id })[0]
  }
  /** T15: o plano "Potencialize o que você já faz" da situação C. */
  function ehPlanoC(c) { return Boolean(c) && c.id === 'POTENCIALIZAR' }
  /**
   * As 7 rendas do Mapa (T07): as 3 primeiras prioritárias e depois as fortes, até 7.
   * Mapas novos já vêm 3 + 4; os antigos (até 24 rendas) são lidos do mesmo jeito.
   */
  function seteDoMapa(m) {
    var base = m.mapa.prioritarias.slice(0, 3), ids = base.map(function (c) { return c.id })
    var sete = base.concat(m.mapa.fortes.filter(function (c) { return ids.indexOf(c.id) < 0 })).slice(0, 7)
    // T15: na situação C, o plano de potencializar vem antes das rendas.
    return m.mapa.plano_c ? [m.mapa.plano_c].concat(sete) : sete
  }
  /** A renda principal: a que a pessoa escolheu, ou a nº 1 do Mapa. */
  function principalDoMapa(m) {
    var sete = seteDoMapa(m)
    return sete.filter(function (c) { return c.id === m.plano_ativo })[0] || sete[0] || null
  }
  /** Primeira tarefa ainda não feita do plano de uma renda. */
  function proximoPasso(m, c) { return proximas(m, c, 1)[0] || null }
  /** Marca ou desmarca tarefas de um plano e atualiza o que está na memória. */
  function salvarProgresso(m, rendaId, feitas) {
    m.progresso[rendaId] = feitas.slice().sort(function (a, b) { return a - b })
    return api('PUT', '/api/caderno/mapa/' + m.id + '/plano/' + rendaId, { feitas: m.progresso[rendaId] })
  }
  /** Escolhe outra das 7 como principal (o progresso de todas continua guardado). */
  function escolherPrincipal(m, rendaId) {
    m.plano_ativo = rendaId
    estado.selecionada = rendaId
    return api('PUT', '/api/caderno/mapa/' + m.id + '/principal', { renda: rendaId })
  }

  /**
   * Bloco "Comece com a ajuda da IA" (T14): o prompt da renda escolhida para começar
   * (ou o da situação C), pronto para copiar e levar à IA que a pessoa preferir.
   * Mapas antigos não têm prompt, e o bloco não aparece.
   */
  function blocoIA(m, principal) {
    var texto = m.mapa.prompt_c || (principal && principal.prompt)
    if (!texto) return null
    var aviso = el('span', { class: 'copiado', role: 'status' })
    var area = el('textarea', { class: 'prompt-texto', readonly: 'readonly', rows: '8', 'aria-label': 'Prompt para a IA' })
    area.value = texto
    function copiar() {
      var feito = function () { aviso.textContent = 'Copiado. Agora é só colar na IA.' }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(feito, function () { area.select(); document.execCommand('copy'); feito() })
      } else { area.select(); document.execCommand('copy'); feito() }
    }
    return el('section', { class: 'bloco-int bloco-ia', id: 'bloco-ia' }, [
      el('h2', { text: 'Comece com a ajuda da IA' }),
      el('p', { text: m.mapa.instrucao_prompt || '' }),
      area,
      el('div', 'acoes-ia', [botao('btn', 'Copiar prompt', copiar), aviso]),
    ])
  }

  // ---------------------------------------------------------------- ilustrações dos perfis (traço)

  var T = 'stroke="#0d1036" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'
  var ILU = {
    CRI: '<path d="M150 20l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#cff033" ' + T + '/><path d="M40 96c18-30 40-44 62-40 18 3 22 22 6 26-14 3-20-14-4-26" fill="none" ' + T + '/><path d="M178 70l-58 40-12 4 4-12 58-40z" fill="#fff" ' + T + '/><path d="M170 62l8 8M196 30l6-6M204 44h8" ' + T + '/>',
    COM: '<path d="M44 22h96a14 14 0 0 1 14 14v30a14 14 0 0 1-14 14H82l-22 18 4-18H44a14 14 0 0 1-14-14V36a14 14 0 0 1 14-14z" fill="#fff" ' + T + '/><path d="M50 42h70M50 56h50" ' + T + '/><path d="M136 50h62a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12h-10l4 14-18-14h-38a12 12 0 0 1-12-12V62a12 12 0 0 1 12-12z" fill="#cff033" ' + T + '/><circle cx="152" cy="74" r="3.5" fill="#0d1036"/><circle cx="167" cy="74" r="3.5" fill="#0d1036"/><circle cx="182" cy="74" r="3.5" fill="#0d1036"/>',
    EST: '<circle cx="120" cy="58" r="40" fill="#fff" ' + T + '/><circle cx="120" cy="58" r="24" fill="none" ' + T + '/><circle cx="120" cy="58" r="9" fill="#cff033" ' + T + '/><path d="M120 58l58-40M168 14l12 2-2 12" fill="none" ' + T + '/><path d="M40 102h40M50 90h20" ' + T + '/>',
    REA: '<rect x="70" y="16" width="100" height="94" rx="10" fill="#fff" ' + T + '/><path d="M100 10h40v14h-40z" fill="#cff033" ' + T + '/><path d="M88 46l7 7 12-12M88 76l7 7 12-12M120 48h36M120 78h28" fill="none" ' + T + '/><path d="M190 30l8-8M196 46h10" ' + T + '/>',
    CMD: '<path d="M30 108l50-62 26 30 20-22 54 54z" fill="#fff" ' + T + '/><path d="M106 76V18l34 12-34 12" fill="#cff033" ' + T + '/><path d="M190 24l8-6M196 38h10M40 30l-6-6" ' + T + '/>',
    PIO: '<path d="M120 14c24 16 30 46 22 74h-44c-8-28-2-58 22-74z" fill="#fff" ' + T + '/><circle cx="120" cy="48" r="9" fill="#cff033" ' + T + '/><path d="M98 76l-16 18 18-2M142 76l16 18-18-2M110 96c2 10 6 16 10 20 4-4 8-10 10-20" fill="none" ' + T + '/><path d="M60 40l-8-6M54 58H42M180 40l8-6M186 58h12" ' + T + '/>',
    SOL: '<circle cx="150" cy="58" r="26" fill="#cff033" ' + T + '/><circle cx="150" cy="58" r="9" fill="#fff" ' + T + '/><path d="M150 22v10M150 84v10M114 58h10M176 58h10M125 33l7 7M168 76l7 7M125 83l7-7M168 40l7-7" ' + T + '/><path d="M44 104l44-44a16 16 0 1 1 18 6l-44 44z" fill="#fff" ' + T + '/>',
  }
  function ilustracao(code) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    s.setAttribute('viewBox', '0 0 240 118'); s.setAttribute('aria-hidden', 'true')
    s.innerHTML = ILU[code] || ''
    return s
  }

  // ---------------------------------------------------------------- painel

  var FRASES = [
    ['🌱', 'Começar pequeno também é começar. Uma tarefa feita hoje já move o seu plano.'],
    ['✨', 'Você não precisa saber tudo para dar o primeiro passo. Só o próximo.'],
    ['🎯', 'Escolha uma tarefa só para hoje. Terminar uma vale mais do que começar cinco.'],
    ['💬', 'Mostrar o seu trabalho para uma pessoa conhecida já conta como ir para o mundo.'],
    ['🧩', 'Errar o preço ou o formato no começo faz parte. É assim que se ajusta.'],
    ['🔥', 'Feito é melhor que perfeito. A primeira versão existe para ser melhorada.'],
    ['🗓️', 'Dez minutos por dia, todos os dias, rendem mais do que uma tarde por mês.'],
    ['🙌', 'Cada tarefa marcada aqui é uma prova de que você está fazendo acontecer.'],
  ]
  var CORES = ['var(--lavanda)', 'var(--pessego)', 'var(--ceu)', 'var(--salvia)', '#eef6c4']
  var frase = FRASES[Math.floor(Math.random() * FRASES.length)]

  function telaPainel() {
    casca(true, 'painel')
    P.innerHTML = ''
    P.appendChild(el('p', 'carregando', ['Abrindo o seu Mapa…']))
    carregarPainel(true).then(function (p) {
      desenharPainel(p)
      // Primeiro acesso (sem Mapa ainda): os cards do diagnóstico vêm na frente do painel.
      if (!p.mapa_atual) abrirDiag(false)
    }).catch(tratarErro)
  }

  function desenharPainel(p) {
    var m = p.mapa_atual
    P.innerHTML = ''
    var ola = el('h1', { id: 'ola' }, [p.saudacao.antes, p.saudacao.grifo ? el('span', { class: 'grifo', text: p.saudacao.grifo }) : null, p.saudacao.depois])
    P.appendChild(el('header', 'topo', [
      el('div', {}, [ola, el('p', { class: 'mao', text: 'Chegou a hora de ganhar dinheiro com sua habilidade' })]),
      el('div', { class: 'avatar', 'aria-hidden': 'true', text: (p.nome || '·').charAt(0).toUpperCase() }),
    ]))

    if (m && p.rascunho) {
      P.appendChild(el('div', 'recado', ['Seu novo diagnóstico está pela metade. ', botao('link', 'Continuar de onde parei', function () { abrirDiag(true) })]))
    }

    // faixa: plano em andamento + incentivo
    var faixa = el('section', { class: 'faixa', 'aria-label': 'Seu plano de 30 dias' })
    var ativo = m && principalDoMapa(m)
    if (ativo) {
      // T07: o Mapa abre na renda principal, com o próximo passo à vista.
      var f = (m.progresso[ativo.id] || []).length, t = total(ativo), passo = proximoPasso(m, ativo)
      faixa.appendChild(el('div', 'agora', [
        el('span', { class: 'rotulo', text: 'Sua renda para começar' }),
        el('h2', { text: ativo.titulo }),
        el('p', { class: 'proximo-passo' }, [el('strong', { text: 'Seu próximo passo: ' }), passo ? passo.texto : 'você concluiu todas as tarefas deste plano.']),
        el('div', 'progresso', [barra(f, t), el('span', { text: f + ' de ' + t + ' tarefas' })]),
        botao('btn', f ? 'Continuar meu plano' : 'Começar meu plano', function () { ir('plano/' + m.id + '/' + ativo.id) }),
      ]))
    } else {
      faixa.appendChild(el('div', 'agora', [el('span', { class: 'rotulo', text: 'Plano de 30 dias' }), el('h2', { text: 'Seu plano aparece aqui' }), el('p', { class: 'mao', text: 'Depois do diagnóstico, você escolhe uma renda e começa.' })]))
    }
    var inc = el('div', { class: 'incentivo' }, [
      $('tpl-rabisco').content.cloneNode(true),
      el('span', { class: 'rotulo', text: 'Para hoje' }),
      el('span', { class: 'emoji', 'aria-hidden': 'true', text: frase[0] }),
      el('blockquote', { text: frase[1] }),
    ])
    if (ativo) inc.appendChild(el('div', 'rodape-inc', [el('span'), botao('outra', 'Fazer minha próxima tarefa', function () { ir('plano/' + m.id + '/' + ativo.id) })]))
    faixa.appendChild(inc)
    P.appendChild(faixa)

    // abas do celular
    var abas = el('div', { class: 'abas', role: 'tablist', 'aria-label': 'Partes do painel' })
    ;['Perfis', 'Habilidades', 'Mapa'].forEach(function (nome, n) {
      abas.appendChild(botao('', nome, function () { irColuna(n) }, { role: 'tab', 'aria-selected': String(n === estado.coluna), 'data-aba': String(n) }))
    })
    P.appendChild(abas)

    var Q = el('div', { class: 'quadro', id: 'quadro' }, [colunaPerfis(p), colunaHabilidades(p), colunaMapa(p)])
    Q.addEventListener('scroll', function () {
      if (!Q.clientWidth || Q.scrollWidth <= Q.clientWidth + 4) return
      var passo = (Q.children[1].offsetLeft - Q.children[0].offsetLeft) || Q.clientWidth
      marcarAba(Math.round(Q.scrollLeft / passo))
    }, { passive: true })
    P.appendChild(Q)
    ajustarLinhas()
  }

  function cabecalho(n, titulo, conta, nota) {
    return [
      el('header', {}, [el('span', { class: 'passo', text: String(n) }), el('h2', { id: 'c-' + n, text: titulo }), conta !== null ? el('span', { class: 'conta', text: String(conta) }) : null]),
      el('p', { class: 'nota-col mao', text: nota }),
    ]
  }

  function colunaPerfis(p) {
    var g = p.gratuito
    var col = el('section', { class: 'coluna', 'aria-labelledby': 'c-1' }, cabecalho(1, 'Perfis', g ? 2 : null, 'como você costuma agir'))
    if (!g) {
      col.appendChild(el('div', 'vazio-mapa', [el('h3', { text: 'Seus perfis aparecem aqui' }), el('p', { text: 'Eles vêm do quiz gratuito feito com o mesmo e-mail da compra. Se você fez o quiz com outro e-mail, fale com a gente.' })]))
      return col
    }
    ;[[g.principal, 'p1', 'Perfil principal'], [g.secundario, 'p2', 'Perfil secundário']].forEach(function (x) {
      col.appendChild(el('article', 'card perfil ' + x[1], [ilustracao(x[0].code), el('span', { class: 'etiqueta', text: x[2] }), el('h3', { text: x[0].nome }), el('p', { text: x[0].frase })]))
    })
    if (g.combinacao) col.appendChild(el('article', 'card combinacao', [el('span', { class: 'rotulo', text: 'Sua combinação' }), el('h3', { text: g.combinacao.titulo }), el('p', { text: g.combinacao.resumo })]))
    return col
  }

  function colunaHabilidades(p) {
    var g = p.gratuito, h = g && g.habilidades
    var n = h ? h.principal.length + h.secundario.length + h.combinacao.length : null
    var col = el('section', { class: 'coluna', 'aria-labelledby': 'c-2' }, cabecalho(2, 'Habilidades', n, 'o que você já sabe fazer bem'))
    if (!h) {
      col.appendChild(el('div', 'vazio-mapa', [el('h3', { text: 'Suas habilidades aparecem aqui' }), el('p', { text: 'Elas vêm do resultado do quiz gratuito feito com o mesmo e-mail da compra.' })]))
      return col
    }
    var grupo = el('div', 'grupo')
    ;[[g.principal.nome, h.principal, 't-p1'], [g.secundario.nome, h.secundario, 't-p2'], ['Da combinação', h.combinacao, 't-c']].forEach(function (x) {
      grupo.appendChild(el('span', { class: 'etiqueta ' + x[2], text: x[0] }))
      x[1].forEach(function (s) { grupo.appendChild(el('div', 'hab', [el('b', { text: s.nome }), el('span', { text: s.frase })])) })
    })
    col.appendChild(grupo)
    return col
  }

  function anel(f, t, tam) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    s.setAttribute('viewBox', '0 0 44 44'); s.setAttribute('class', 'anel'); s.setAttribute('aria-hidden', 'true')
    s.style.width = s.style.height = tam + 'px'; s.style.flexBasis = tam + 'px'
    var c = 2 * Math.PI * 18, pc = t ? f / t : 0
    s.innerHTML = '<circle class="fundo-anel" cx="22" cy="22" r="18"/><circle class="cheio" cx="22" cy="22" r="18" stroke-dasharray="' + c + '" stroke-dashoffset="' + c * (1 - pc) + '"/><text x="22" y="26" text-anchor="middle">' + Math.round(100 * pc) + '%</text>'
    return s
  }

  function proximas(m, c, quantas) {
    var feitas = m.progresso[c.id] || [], out = [], k = 0
    c.plano.etapas.forEach(function (e) {
      e.tarefas.forEach(function (tx) { var n = k++; if (feitas.indexOf(n) < 0 && out.length < quantas) out.push({ n: n, etapa: e.nome, dias: e.dias, texto: txt(tx) }) })
    })
    return out
  }

  function colunaMapa(p) {
    var m = p.mapa_atual
    var col = el('section', { class: 'coluna', 'aria-labelledby': 'c-3' }, cabecalho(3, 'Mapa da Renda Extra', m ? seteDoMapa(m).length : null, 'as rendas que mais combinam com você'))
    if (!m) {
      col.appendChild(el('div', 'vazio-mapa', [el('h3', { text: 'Seu Mapa aparece aqui' }), el('p', { text: 'Ele é montado com as respostas do diagnóstico.' })]))
      return col
    }
    var lista = seteDoMapa(m), principal = principalDoMapa(m)
    if (!lista.length) {
      col.appendChild(el('div', 'vazio-mapa', [
        el('h3', { text: 'Nenhuma renda combinou desta vez' }),
        el('p', { text: 'O diagnóstico ficou com pouca coisa marcada. Refaça com calma para ver as rendas que combinam com você.' }),
        botao('btn', 'Refazer o diagnóstico', function () { abrirDiag(true) }),
      ]))
      return col
    }
    if (!estado.selecionada || !lista.some(function (c) { return c.id === estado.selecionada })) {
      estado.selecionada = principal && principal.id
    }
    var alvo = el('div', { class: 'grupo', id: 'rendas' })
    var ordem = lista.filter(function (c) { return c.id === estado.selecionada }).concat(lista.filter(function (c) { return c.id !== estado.selecionada }))
    ordem.forEach(function (c) {
      var cor = CORES[lista.indexOf(c) % CORES.length]
      var f = (m.progresso[c.id] || []).length, t = total(c), andamento = f > 0
      var ehPrincipal = principal && c.id === principal.id
      var estadoEl = el('span', { class: 'estado' + (andamento ? ' andamento' : ''), text: ehPrincipal ? (ehPlanoC(c) ? 'Seu plano para começar' : 'Sua renda para começar') : andamento ? 'Em andamento' : 'Outra opção' })
      if (c.id !== estado.selecionada) {
        var b = el('button', { type: 'button', class: 'renda-fechada', style: 'background:' + cor, 'aria-label': c.titulo + ', ' + (andamento ? 'em andamento' : 'para testar') + '. Abrir' }, [el('div', 'meio', [estadoEl, el('h3', { text: c.titulo })]), anel(f, t, 38)])
        b.onclick = function () { estado.selecionada = c.id; redesenharMapa() }
        alvo.appendChild(b)
        return
      }
      var card = el('article', { class: 'card renda-aberta', tabindex: '-1' }, [
        el('span', 'selo', [anel(f, t, 46)]),
        estadoEl,
        el('h3', { text: c.titulo }),
        el('p', { text: c.entrega }),
        c.motivos[0] ? el('p', { class: 'mao porque', text: c.motivos[0] }) : null,
        botao('btn', 'Ver o plano completo', function () { ir('plano/' + m.id + '/' + c.id) }),
        ehPrincipal ? null : botao('link', 'Escolher como principal', function () {
          escolherPrincipal(m, c.id).catch(tratarErro)
          redesenharTudo()
        }),
      ])
      var px = proximas(m, c, 3)
      var subs = el('div', 'proximas', [el('span', { class: 'rotulo', text: px.length ? (andamento ? 'Próximas etapas' : 'Para começar') : 'Plano concluído' })])
      px.forEach(function (x) {
        var feito = botao('feito', '', function () {
          salvarProgresso(m, c.id, (m.progresso[c.id] || []).concat([x.n])).catch(tratarErro)
          redesenharTudo()
        }, { 'aria-label': 'Marcar como feita: ' + x.texto })
        feito.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        subs.appendChild(el('div', 'sub', [el('span', { class: 'pilula', text: x.etapa + ' · dias ' + x.dias }), el('p', { text: x.texto }), el('div', 'acoes', [feito])]))
      })
      alvo.appendChild(el('div', 'selecionado', [card, subs]))
    })
    col.appendChild(alvo)
    col.appendChild(el('article', 'card', [botao('link', 'Ver o Mapa completo', function () { ir('mapa') })]))
    return col
  }

  function redesenharMapa() {
    var Q = $('quadro'); if (!Q) return
    Q.replaceChild(colunaMapa(estado.painel), Q.children[2])
    ajustarLinhas()
  }
  function redesenharTudo() {
    var y = scrollY, x = $('quadro') ? $('quadro').scrollLeft : 0
    desenharPainel(estado.painel)
    scrollTo(0, y); if ($('quadro')) $('quadro').scrollLeft = x
  }
  /** A linha tracejada termina no meio do último sub-card. */
  function ajustarLinhas() {
    document.querySelectorAll('.proximas').forEach(function (L) {
      var u = L.lastElementChild
      if (u && u.classList.contains('sub')) L.style.setProperty('--fim', (u.offsetHeight / 2 - 1) + 'px')
    })
  }

  function irColuna(n) {
    estado.coluna = n
    var Q = $('quadro'); if (!Q) return
    var col = Q.children[n]
    if (Q.scrollWidth > Q.clientWidth + 4) Q.scrollTo({ left: col.offsetLeft - Q.offsetLeft, behavior: 'smooth' })
    else col.scrollIntoView({ behavior: 'smooth', block: 'start' })
    marcarAba(n)
  }
  function marcarAba(n) {
    estado.coluna = n
    document.querySelectorAll('.abas [data-aba]').forEach(function (b) { b.setAttribute('aria-selected', String(Number(b.dataset.aba) === n)) })
  }

  // ---------------------------------------------------------------- diagnóstico em cards

  var FORMAS = [['feminino', 'No feminino', 'Olá, Ana Criadora.'], ['masculino', 'No masculino', 'Olá, Ana Criador.'], ['perfil', 'Não quero personalização', 'Olá, Ana. Seu lado Criador.']]
  var ILU_INTRO = '<svg class="ilu" viewBox="0 0 260 170" aria-hidden="true"><path d="M40 40l56-18 64 20 62-20v108l-62 20-64-20-56 18z" fill="#fff" ' + T + '/><path d="M96 22v108M160 42v108" ' + T + '/><path d="M62 112c14-26 34-6 50-28s30-30 48-12 26 10 34-6" fill="none" stroke="#0d1036" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2 8"/><circle cx="62" cy="112" r="7" fill="#cff033" ' + T + '/><path d="M194 66V30l24 9-24 9" fill="#cff033" ' + T + '/><path d="M194 66v6" ' + T + '/><path d="M222 112l-38 30-10 3 3-10 38-30z" fill="#e6def8" ' + T + '/><path d="M24 30l-8-6M28 18l-2-9M18 44H8M236 20l6-7M246 32h9" ' + T + '/></svg>'

  var D = { id: null, R: {}, qi: -1, refazendo: false, perguntas: [], nenhuma: {} }

  /** Perguntas da entrevista nova (T13). */
  function montarPerguntasV2(G, comForma) {
    var L = []
    if (comForma) L.push({ campo: 'forma', unica: true, pre: 'Antes de começar', titulo: 'Como você prefere que a gente te chame?', ajuda: 'Usamos isso para escrever o nome do seu perfil no painel. Dá para mudar depois, em "Minha conta".', alts: function () { return FORMAS } })
    var rot = {}
    G.areas.forEach(function (a) { G['faz_bem_' + a[0]].forEach(function (o) { rot[o[0]] = o[1] }) })
    D.marcadas = function () {
      var out = []
      G.areas.forEach(function (a) { (D.R['faz_' + a[0]] || []).forEach(function (x) { if (out.indexOf(x) < 0) out.push(x) }) })
      return out
    }
    var derivada = function () { return D.marcadas().map(function (id) { return [id, rot[id]] }) }
    var P1 = 'Parte 1 · O que você faz bem hoje', P2 = 'Parte 2 · Aprofundando', P3 = 'Parte 3 · A sua situação hoje'
    L.push({ campo: 'situacao', unica: true, pre: 'Antes de começar', alts: function () { return G.situacao } })
    G.areas.forEach(function (a) { L.push({ campo: 'faz_' + a[0], pre: P1, alts: function () { return G['faz_bem_' + a[0]] } }) })
    L.push(
      { campo: 'ja_dinheiro', pre: P2, derivada: true, alts: derivada },
      { campo: 'pedem', pre: P2, derivada: true, alts: derivada },
      { campo: 'cansa', pre: P2, derivada: true, alts: derivada },
      { campo: 'experiencia', pre: P3, semNenhuma: true, alts: function () { return G.experiencia } },
      { campo: 'oque_faz', pre: P3, texto: true, se: function (R) { return R.situacao === 'C' } },
      { campo: 'para_quem', pre: P3, texto: true, se: function (R) { return R.situacao === 'C' } },
      { campo: 'formacao', pre: P3, unica: true, alts: function () { return G.formacao } },
      { campo: 'ajudar', pre: P3, unica: true, se: function (R) { return R.formacao === 'sim' }, alts: function () { return G.ajudar } },
      { campo: 'temas', pre: P3, max: 3, alts: function () { return G.temas } },
      { campo: 'rede', pre: P3, alts: function () { return G.rede } },
      { campo: 'objetivo', pre: P3, unica: true, alts: function () { return G.objetivo } },
      { campo: 'horas', pre: P3, unica: true, alts: function () { return G.horas } },
      { campo: 'horario_fixo', pre: P3, unica: true, alts: function () { return G.horario_fixo } },
      { campo: 'investimento', pre: P3, unica: true, alts: function () { return G.investimento } },
      { campo: 'aparelho', pre: P3, unica: true, alts: function () { return G.aparelho } },
      { campo: 'a_vontade', pre: P3, alts: function () { return G.a_vontade } },
      { campo: 'formato', pre: P3, unica: true, alts: function () { return G.formato } }
    )
    L.forEach(function (p) {
      var t = G.textos && G.textos[p.campo]
      if (!t) return
      if (t.titulo) p.titulo = t.titulo
      if (typeof t.ajuda === 'string') p.ajuda = t.ajuda || undefined
    })
    return L
  }
  function visivel(q) { return !q.se || q.se(D.R) }

  function montarPerguntas(G, comForma) {
    if (G.situacao) { D.v2 = true; return montarPerguntasV2(G, comForma) }
    D.v2 = false
    var V = function (k) { return Object.keys(G[k]).map(function (n) { return [Number(n), G[k][n].texto || G[k][n]] }) }
    var L = []
    if (comForma) L.push({ campo: 'forma', unica: true, pre: 'Antes de começar', titulo: 'Como você prefere que a gente te chame?', ajuda: 'Usamos isso para escrever o nome do seu perfil no painel. Dá para mudar depois, em "Minha conta".', alts: function () { return FORMAS } })
    L.push(
      { campo: 'pedem', titulo: 'O que as pessoas costumam te pedir ajuda?', alts: function () { return V('opcoes') } },
      { campo: 'facil', titulo: 'O que você faz com facilidade?', ajuda: 'Aquilo que sai sem esforço.', alts: function () { return V('opcoes') } },
      { campo: 'cansa', titulo: 'O que te cansa, mesmo quando você faz bem?', alts: function () { return V('opcoes') } },
      { campo: 'sabe_usar', titulo: 'O que você já sabe usar ou fazer?', blocos: true, alts: function () { return V('q4') } },
      { campo: 'ja_recebeu', titulo: 'Alguma dessas coisas você já fez em troca de dinheiro?', ajuda: 'Mesmo que tenha sido uma vez só.', alts: function () { return (D.R.sabe_usar || []).slice().sort(function (a, b) { return a - b }).map(function (n) { return [n, G.q4[String(n)].texto] }) } },
      { campo: 'horas', unica: true, titulo: 'Quantas horas por semana você teria para isso?', alts: function () { return G.horas } },
      { campo: 'horario_fixo', unica: true, titulo: 'Você consegue reservar o mesmo horário todos os dias, por exemplo das 9h às 12h?', alts: function () { return G.horario_fixo } },
      { campo: 'investimento', unica: true, titulo: 'Quanto você poderia investir para começar?', alts: function () { return G.investimento } },
      { campo: 'aparelho', unica: true, titulo: 'Você tem computador ou notebook?', alts: function () { return G.aparelho } },
      { campo: 'a_vontade', titulo: 'Com o que você se sente à vontade?', alts: function () { return G.a_vontade } },
      { campo: 'formato', unica: true, titulo: 'Como você prefere trabalhar?', alts: function () { return G.formato } }
    )
    // Enunciados ajustados na área administrativa, quando houver.
    L.forEach(function (p) {
      var t = G.textos && G.textos[p.campo]
      if (!t) return
      if (t.titulo) p.titulo = t.titulo
      if (typeof t.ajuda === 'string') p.ajuda = t.ajuda || undefined
    })
    return L
  }

  /** refazer=true: pelo menu "Refazer" (ou para continuar um diagnóstico novo); false: primeiro acesso. */
  // ---------------------------------------------------------------- quiz dentro do Mapa (T13, "sem quiz, sem par")
  // Quem entra no Mapa sem quiz ligado à compra responde as frases do quiz antes da
  // entrevista. O par sai dali e fica ligado à compra (T01): o Mapa usa sempre esse quiz.

  var QZ = {}
  var CHAVE_QUIZ = 'hm_mapa_quiz'
  /** Abre a entrevista; antes, o quiz, se a pessoa ainda não tem um ligado. */
  function abrirDiag(refazer) {
    carregarPainel(false).then(function (p) {
      if (p && !p.gratuito) return quizAntes(function () { abrirDiagDireto(refazer) }, false)
      abrirDiagDireto(refazer)
    }).catch(tratarErro)
  }
  function abrirCamada() {
    $('app').classList.add('fraco'); $('barra-app').classList.add('fraco'); $('app').setAttribute('aria-hidden', 'true')
    $('diag').hidden = false
  }
  function quizAntes(depois, deNovo) {
    QZ.depois = depois
    abrirCamada()
    var salvo = null
    try { salvo = localStorage.getItem(CHAVE_QUIZ) } catch (e) { salvo = null }
    var token = salvo ? Promise.resolve(salvo) : api('POST', '/api/caderno/quiz/iniciar', {}).then(function (r) {
      try { localStorage.setItem(CHAVE_QUIZ, r.session_token) } catch (e) { /* sem armazenamento: segue na memória */ }
      return r.session_token
    })
    Promise.all([token, api('GET', '/api/quiz/questions')]).then(function (x) {
      QZ.token = x[0]
      QZ.perguntas = x[1].questions
      return api('GET', '/api/quiz/progress?token=' + encodeURIComponent(QZ.token)).catch(function () { return null })
    }).then(function (pr) {
      if (!pr) {
        // Sessão vencida (mais de 24 horas): começa outra, uma vez só.
        try { localStorage.removeItem(CHAVE_QUIZ) } catch (e) { /* nada */ }
        if (deNovo) throw new Error('Não foi possível abrir o quiz agora. Tente de novo.')
        return quizAntes(depois, true)
      }
      QZ.resp = pr.answers || {}
      if (pr.status === 'completed' || pr.status === 'technical_tie') return terminarQuiz([])
      var feitas = QZ.perguntas.filter(function (q) { return QZ.resp[q.question_id] }).length
      QZ.i = feitas ? Math.min(feitas, QZ.perguntas.length - 1) : -1
      desenharQuiz()
    }).catch(tratarErro)
  }
  function desenharQuiz() {
    var C = cartaoNovo()
    if (QZ.i < 0) {
      var corpo = el('div', 'q-corpo intro')
      corpo.insertAdjacentHTML('beforeend', ILU_INTRO)
      corpo.appendChild(el('h2', { id: 'q-titulo', text: 'Antes da entrevista, conte um pouco do seu jeito' }))
      corpo.appendChild(el('p', { class: 'ajuda', text: 'Para montar o seu Mapa, usamos os seus dois perfis. Responda estas frases pensando em como você é hoje. Não existe resposta certa ou errada. Depois vem a entrevista.' }))
      C.appendChild(corpo)
      var b = botao('q-seguir', 'Começar', function () { QZ.i = 0; desenharQuiz() })
      C.appendChild(el('div', 'q-pe', [b]))
      b.focus()
      return
    }
    var q = QZ.perguntas[QZ.i]
    // Barra de progresso sem contagem, como no quiz gratuito.
    C.appendChild(el('div', 'q-topo', [barra(QZ.i, QZ.perguntas.length)]))
    var corpoQ = el('div', 'q-corpo')
    corpoQ.appendChild(el('h2', { id: 'q-titulo', text: q.text }))
    var lista = el('div', { class: 'alts', role: 'radiogroup', 'aria-labelledby': 'q-titulo' })
    q.options.forEach(function (o) {
      var marcado = QZ.resp[q.question_id] === o.option_id
      var b = el('button', { type: 'button', class: 'alt', role: 'radio', 'aria-checked': String(marcado) }, [el('span', 'marca-alt'), el('span', { text: o.text })])
      b.onclick = function () {
        lista.querySelectorAll('button').forEach(function (x) { x.disabled = true })
        api('POST', '/api/quiz/answer', { session_token: QZ.token, question_id: q.question_id, selected_option_id: o.option_id }).then(function () {
          QZ.resp[q.question_id] = o.option_id
          if (QZ.i < QZ.perguntas.length - 1) { QZ.i++; desenharQuiz() } else terminarQuiz([])
        }).catch(tratarErro)
      }
      lista.appendChild(b)
    })
    corpoQ.appendChild(lista)
    C.appendChild(corpoQ)
    var pe = el('div', 'q-pe', [el('span', { class: 'aviso', role: 'alert' })])
    if (QZ.i > 0) pe.appendChild(botao('q-voltar', 'Voltar', function () { QZ.i--; desenharQuiz() }))
    C.appendChild(pe)
  }
  /** Fecha o quiz (com a pergunta extra, se der empate) e liga o resultado à compra. */
  function terminarQuiz(escolhas) {
    api('POST', '/api/quiz/finalize', { session_token: QZ.token, desempate: escolhas }).then(function (r) {
      if (r.status === 'desempate') return desenharDesempate(r)
      return api('POST', '/api/caderno/quiz/ligar', { session_token: QZ.token }).then(function () {
        try { localStorage.removeItem(CHAVE_QUIZ) } catch (e) { /* nada */ }
        estado.painel = null
        return carregarPainel(true).then(function () { QZ.depois() })
      })
    }).catch(function (err) {
      if (err.code === 'RESPOSTAS_IGUAIS') {
        var C = cartaoNovo()
        C.appendChild(el('div', 'q-corpo', [el('h2', { id: 'q-titulo', text: 'Parece que as respostas ficaram todas iguais' }), el('p', { class: 'ajuda', text: 'Responda de novo, olhando cada frase. Suas respostas anteriores ficam marcadas.' })]))
        C.appendChild(el('div', 'q-pe', [botao('q-seguir', 'Responder de novo', function () { QZ.i = 0; desenharQuiz() })]))
        return
      }
      tratarErro(err)
    })
  }
  function desenharDesempate(r) {
    var C = cartaoNovo()
    var corpo = el('div', 'q-corpo', [
      el('p', { class: 'ajuda', text: 'Duas partes do seu jeito apareceram com a mesma força. Esta escolha decide qual vem primeiro.' }),
      el('h2', { id: 'q-titulo', text: r.pergunta }),
    ])
    var lista = el('div', { class: 'alts', role: 'radiogroup', 'aria-labelledby': 'q-titulo' })
    r.opcoes.forEach(function (o) {
      lista.appendChild(el('button', { type: 'button', class: 'alt', role: 'radio', 'aria-checked': 'false', onclick: function () { terminarQuiz((r.escolhas || []).concat([o.indice])) } }, [el('span', 'marca-alt'), el('span', { text: o.texto })]))
    })
    corpo.appendChild(lista)
    C.appendChild(corpo)
  }

  function abrirDiagDireto(refazer) {
    var perguntas = estado.perguntas ? Promise.resolve(estado.perguntas) : api('GET', '/api/caderno/diagnostico/perguntas')
    perguntas.then(function (G) {
      estado.perguntas = G
      return api('POST', '/api/caderno/diagnostico', {})
    }).then(function (novo) {
      return api('GET', '/api/caderno/diagnostico/' + novo.id).then(function (d) { return [novo, d] })
    }).then(function (x) {
      var novo = x[0], d = x[1], p = estado.painel || {}
      D.id = d.id
      D.R = d.respostas || {}
      // Lista já salva vazia = a pessoa marcou "Nenhuma dessas".
      D.nenhuma = {}
      for (var c in D.R) if (Array.isArray(D.R[c]) && !D.R[c].length) D.nenhuma[c] = true
      D.refazendo = Boolean(refazer || novo.tem_mapa)
      // A pergunta de como chamar só aparece para quem ainda não escolheu.
      D.perguntas = montarPerguntas(estado.perguntas, !p.forma_tratamento)
      // Página guardada no servidor: 0 = abertura; n = n-ésima pergunta do diagnóstico
      // (sem contar a de como chamar, que pode ou não estar na lista).
      var sem = D.perguntas.filter(function (q) { return q.campo !== 'forma' })
      D.qi = d.pagina ? D.perguntas.indexOf(sem[Math.min(d.pagina, sem.length) - 1]) : (D.refazendo ? 0 : -1)
      $('app').classList.add('fraco'); $('barra-app').classList.add('fraco'); $('app').setAttribute('aria-hidden', 'true')
      $('diag').hidden = false
      desenharQ()
    }).catch(tratarErro)
  }
  function fecharDiag() {
    $('diag').hidden = true
    $('app').classList.remove('fraco'); $('barra-app').classList.remove('fraco'); $('app').removeAttribute('aria-hidden')
  }
  function respostas() {
    var r = {}
    for (var k in D.R) if (k !== 'forma') r[k] = D.R[k]
    if (D.v2) {
      var m = D.marcadas()
      ;['ja_dinheiro', 'pedem', 'cansa'].forEach(function (c) { if (r[c]) r[c] = r[c].filter(function (x) { return m.indexOf(x) >= 0 }) })
      if (r.situacao !== 'C') { delete r.oque_faz; delete r.para_quem }
      if (r.formacao !== 'sim') delete r.ajudar
      return r
    }
    if (r.ja_recebeu) { var s = r.sabe_usar || []; r.ja_recebeu = r.ja_recebeu.filter(function (x) { return s.indexOf(x) >= 0 }) }
    return r
  }
  function guardar() {
    var atual = D.perguntas[D.qi]
    var pagina = !atual || atual.campo === 'forma' ? 0 : D.perguntas.filter(function (q) { return q.campo !== 'forma' }).indexOf(atual) + 1
    api('PUT', '/api/caderno/diagnostico/' + D.id, { respostas: respostas(), pagina: pagina }).catch(function (err) { if (err.status === 401) ir('entrar') })
  }
  function cartaoNovo() {
    var C = $('cartao-q')
    C.innerHTML = ''; C.classList.remove('entra'); void C.offsetWidth; C.classList.add('entra')
    return C
  }

  function desenharIntro() {
    var C = cartaoNovo()
    var corpo = el('div', 'q-corpo intro')
    corpo.insertAdjacentHTML('beforeend', ILU_INTRO)
    if (D.v2) {
      corpo.appendChild(el('h2', { id: 'q-titulo', text: 'Agora vamos montar o seu Mapa' }))
      corpo.appendChild(el('p', { class: 'ajuda', text: (estado.perguntas && estado.perguntas.abertura) || '' }))
      corpo.appendChild(el('p', { class: 'ajuda', text: 'Suas respostas ficam salvas, então dá para parar e continuar depois.' }))
    } else {
      corpo.appendChild(el('h2', { id: 'q-titulo', text: 'Agora que você já deu o primeiro passo para monetizar a sua habilidade, precisamos de mais algumas informações para aperfeiçoar o seu Mapa.' }))
      corpo.appendChild(el('p', { class: 'ajuda', text: 'Vai levar uns 12 minutos, mas é muito importante: é com as suas respostas que montamos as rendas que mais combinam com você e o seu plano de 30 dias. Suas respostas ficam salvas, então dá para parar e continuar depois.' }))
    }
    C.appendChild(corpo)
    var b = botao('q-seguir', 'Começar', function () { D.qi = 0; guardar(); desenharQ() })
    C.appendChild(el('div', 'q-pe', [b]))
    b.focus()
  }

  /** Próxima (passo 1) ou anterior (passo -1) pergunta que aparece para a pessoa. */
  function andar(de, passo) {
    var n = de + passo
    while (n >= 0 && n < D.perguntas.length && !visivel(D.perguntas[n])) n += passo
    return n
  }
  function redesenharMesma(corpo, seletor) {
    var y = corpo.scrollTop
    desenharQ(); $('cartao-q').classList.remove('entra')
    document.querySelector('.q-corpo').scrollTop = y
    var foco = typeof seletor === 'number' ? document.querySelectorAll('.alt')[seletor] : seletor && document.querySelector(seletor)
    if (foco) foco.focus()
  }

  function desenharQ() {
    if (D.qi < 0) return desenharIntro()
    if (!visivel(D.perguntas[D.qi])) { D.qi = andar(D.qi, 1); if (D.qi >= D.perguntas.length) D.qi = andar(D.perguntas.length, -1) }
    var q = D.perguntas[D.qi], alts = q.texto ? [] : q.alts(), C = cartaoNovo()
    var nPerg = D.perguntas.filter(function (x) { return x.campo !== 'forma' }).length
    var numero = D.perguntas.slice(0, D.qi + 1).filter(function (x) { return x.campo !== 'forma' }).length

    var topo
    if (D.v2) {
      // Entrevista nova (T13): barra de progresso sem contagem.
      topo = el('div', 'q-topo', [barra(D.qi, D.perguntas.length)])
    } else {
      var passos = el('div', { class: 'passos', 'aria-hidden': 'true' })
      D.perguntas.forEach(function (_, n) { passos.appendChild(el('i', n < D.qi ? 'feito' : n === D.qi ? 'agora' : '')) })
      topo = el('div', 'q-topo', [passos])
    }
    if (D.refazendo) topo.appendChild(botao('q-depois', '×', fecharDiag, { 'aria-label': 'Fechar e continuar depois' }))
    C.appendChild(topo)

    var corpo = el('div', 'q-corpo')
    corpo.appendChild(el('span', { class: 'mono', text: q.pre || (D.v2 ? '' : 'Pergunta ' + String(numero).padStart(2, '0') + ' de ' + nPerg) }))
    corpo.appendChild(el('h2', { id: 'q-titulo', text: q.titulo }))
    if (q.ajuda) corpo.appendChild(el('p', { class: 'ajuda', text: q.ajuda }))
    var aviso = el('span', { class: 'aviso', role: 'alert' })

    if (q.texto) {
      var entrada = el('input', { type: 'text', class: 'q-texto', maxlength: '120', 'aria-labelledby': 'q-titulo', autocomplete: 'off' })
      entrada.value = D.R[q.campo] || ''
      var espera = null
      entrada.oninput = function () {
        D.R[q.campo] = entrada.value
        clearTimeout(espera); espera = setTimeout(guardar, 600)
      }
      corpo.appendChild(entrada)
      corpo.appendChild(el('p', { class: 'ajuda', text: 'Não escreva nome, telefone ou e-mail: esta resposta vai para o prompt da IA.' }))
    } else {
      corpo.appendChild(el('span', { class: 'mono', text: q.unica ? 'Escolha uma' : q.max ? 'Escolha até ' + q.max : 'Marque quantas quiser' }))
      var lista = el('div', { class: 'alts', role: q.unica ? 'radiogroup' : 'group', 'aria-labelledby': 'q-titulo' })
      if ((q.campo === 'ja_recebeu' || q.derivada) && !alts.length) lista.appendChild(el('p', { class: 'ajuda', text: 'Você não marcou nada nas perguntas anteriores, então pode seguir.' }))
      alts.forEach(function (a, i) {
        if (q.blocos) estado.perguntas.blocos_q4.forEach(function (b) { if (b[1] === a[0]) lista.appendChild(el('span', { class: 'mono bloco', text: b[0] })) })
        var marcado = q.unica ? D.R[q.campo] === a[0] : (D.R[q.campo] || []).indexOf(a[0]) >= 0
        var b = el('button', { type: 'button', class: 'alt' + (q.unica ? '' : ' multi'), role: q.unica ? 'radio' : 'checkbox', 'aria-checked': String(marcado) },
          [el('span', 'marca-alt'), el('span', {}, [a[1], a[2] ? el('small', { text: a[2] }) : null])])
        b.onclick = function () {
          if (q.unica) D.R[q.campo] = a[0]
          else {
            var l = (D.R[q.campo] || []).slice(), j = l.indexOf(a[0])
            if (j >= 0) l.splice(j, 1)
            else if (q.max && l.length >= q.max) { aviso.textContent = 'Escolha até ' + q.max + '.'; return }
            else l.push(a[0])
            D.nenhuma[q.campo] = false
            D.R[q.campo] = l
          }
          if (q.campo !== 'forma') guardar()
          redesenharMesma(corpo, i)
        }
        lista.appendChild(b)
      })
      // Nas perguntas de marcar várias, "Nenhuma dessas" é a resposta para quem não marca nada.
      if (!q.unica && alts.length && !q.semNenhuma) {
        var nada = Boolean(D.nenhuma[q.campo])
        var bn = el('button', { type: 'button', class: 'alt multi nenhuma', role: 'checkbox', 'aria-checked': String(nada) }, [el('span', 'marca-alt'), el('span', { text: 'Nenhuma dessas' })])
        bn.onclick = function () {
          D.nenhuma[q.campo] = !D.nenhuma[q.campo]
          D.R[q.campo] = []
          guardar()
          redesenharMesma(corpo, '.alt.nenhuma')
        }
        lista.appendChild(bn)
      }
      corpo.appendChild(lista)
    }
    C.appendChild(corpo)

    var pe = el('div', 'q-pe', [aviso])
    var anterior = andar(D.qi, -1)
    if (anterior >= 0) pe.appendChild(botao('q-voltar', 'Voltar', function () { D.qi = anterior; guardar(); desenharQ() }))
    var proxima = andar(D.qi, 1)
    var ultima = proxima >= D.perguntas.length
    var seguir = botao('q-seguir', ultima ? 'Ver meu painel' : 'Próxima', function () {
      // Nenhuma pergunta fica sem resposta.
      if (q.texto) {
        if (!String(D.R[q.campo] || '').trim()) { aviso.textContent = 'Escreva uma resposta curta para seguir.'; return }
      } else if (q.unica && D.R[q.campo] === undefined) { aviso.textContent = 'Escolha uma resposta para seguir.'; return }
      else if (!q.unica && alts.length && !(D.R[q.campo] || []).length && !D.nenhuma[q.campo]) {
        aviso.textContent = q.semNenhuma ? 'Marque pelo menos uma opção.' : 'Marque pelo menos uma opção, ou "Nenhuma dessas".'
        return
      }
      if (!q.unica && !q.texto && !D.R[q.campo]) D.R[q.campo] = []
      if (q.campo === 'forma') {
        var forma = D.R.forma
        api('PUT', '/api/conta/tratamento', { forma: forma }).catch(function () {})
        if (estado.painel) estado.painel.forma_tratamento = forma
      }
      if (!ultima) { D.qi = proxima; guardar(); desenharQ(); var sc = document.querySelector('.q-corpo'); if (sc) sc.scrollTop = 0; return }
      seguir.disabled = true; seguir.textContent = 'Montando seu Mapa…'
      api('POST', '/api/caderno/diagnostico/' + D.id + '/concluir', { respostas: respostas() }).then(function () {
        fecharDiag()
        estado.selecionada = null
        telaPainel()
      }).catch(function (err) {
        seguir.disabled = false; seguir.textContent = 'Ver meu painel'
        aviso.textContent = err.code === 'INCOMPLETO' ? 'Falta responder alguma pergunta. Volte e confira.' : err.message
      })
    })
    pe.appendChild(seguir)
    C.appendChild(pe)
    if (q.texto) corpo.querySelector('input').focus()
  }

  // ---------------------------------------------------------------- Mapa completo, plano e conta

  function pagina(rota, nos) {
    casca(true, rota)
    P.innerHTML = ''
    P.appendChild(el('div', 'pagina-int', nos))
  }

  function carregarMapa(id) {
    if (!id) return carregarPainel(false).then(function (p) { return p.mapa_atual })
    if (estado.painel && estado.painel.mapa_atual && estado.painel.mapa_atual.id === id) return Promise.resolve(estado.painel.mapa_atual)
    if (estado.mapas[id]) return Promise.resolve(estado.mapas[id])
    return api('GET', '/api/caderno/mapa/' + encodeURIComponent(id)).then(function (m) {
      var x = { id: m.id, feito_em: m.feito_em, plano_ativo: m.plano_ativo, mapa: m.mapa, progresso: m.progresso, contadores: m.contadores || {}, habilidades: m.habilidades || null }
      estado.mapas[id] = x
      return x
    })
  }

  /** Quando nenhuma renda combinou: explica por quê e convida a refazer o diagnóstico. */
  function mapaVazio(m) {
    if (m && m.mapa.versao && m.mapa.versao !== 'HM_MAPA_V1') {
      var v = el('section', 'mapa-vazio', [
        el('div', { class: 'mapa-vazio-ilu', 'aria-hidden': 'true' }),
        el('h2', { text: 'Nenhuma renda serviu para começar agora' }),
        el('p', { text: 'Preferimos dizer isso com honestidade a indicar algo que não combina com você. As causas mais comuns:' }),
        el('ul', 'lista-simples', [
          el('li', { text: 'pouca coisa marcada em "o que você faz bem hoje";' }),
          el('li', { text: 'as rendas da sua combinação pedem algo que você não marcou em "com o que você se sente à vontade", como chamada de vídeo ou oferecer seu trabalho;' }),
          el('li', { text: 'só celular, quando as rendas da sua combinação pedem computador.' }),
        ]),
        el('p', { text: 'Responda de novo com calma, marcando tudo o que for verdade para você, mesmo o que parece pequeno. Este Mapa continua guardado.' }),
        botao('btn so-tela', 'Refazer o diagnóstico', function () { abrirDiag(true) }),
      ])
      v.querySelector('.mapa-vazio-ilu').innerHTML = ILU_INTRO
      return v
    }
    var c = el('section', 'mapa-vazio', [
      el('div', { class: 'mapa-vazio-ilu', 'aria-hidden': 'true' }),
      el('h2', { text: 'Nenhuma renda combinou com as respostas de hoje' }),
      el('p', { text: 'Isso acontece quando o diagnóstico fica com pouca coisa marcada. As causas mais comuns:' }),
      el('ul', 'lista-simples', [
        el('li', { text: '"Nenhuma dessas" em "o que pedem para você", "o que faz com facilidade" ou "o que já sabe usar";' }),
        el('li', { text: 'pouca coisa marcada em "com o que você se sente à vontade" (por exemplo, conversar com clientes por mensagem);' }),
        el('li', { text: 'pouco tempo livre por semana ou só celular, o que tira as rendas que pedem computador.' }),
      ]),
      el('p', { text: 'Responda de novo com calma, marcando tudo o que for verdade para você, mesmo o que parece pequeno. Este Mapa continua guardado.' }),
      botao('btn so-tela', 'Refazer o diagnóstico', function () { abrirDiag(true) }),
    ])
    c.querySelector('.mapa-vazio-ilu').innerHTML = ILU_INTRO
    return c
  }

  /**
   * Seção "Suas habilidades" (T21): primeiro as do resultado gratuito, com o selo
   * "do seu resultado"; depois todas as outras, em três blocos. "Usada em" leva
   * ao plano da renda que a habilidade sustenta.
   */
  function secaoHabilidades(m) {
    var H = m.habilidades
    function cartaoHab(h, doResultado) {
      var c = el('div', 'hab-item', [
        el('h4', {}, [h.nome, doResultado ? el('span', { class: 'selo-hab', text: 'do seu resultado' }) : null]),
        el('p', { text: h.frase }),
        h.exemplo ? el('p', { class: 'hab-exemplo', text: 'Exemplo: ' + h.exemplo }) : null,
      ])
      if (h.usada_em && h.usada_em.length) {
        var linha = el('p', { class: 'hab-usada' }, [el('strong', { text: 'Usada em: ' })])
        h.usada_em.forEach(function (r, i) {
          if (i) linha.appendChild(document.createTextNode(', '))
          var a = el('a', { href: '#plano/' + m.id + '/' + r.id, text: r.titulo })
          linha.appendChild(a)
        })
        c.appendChild(linha)
      }
      return c
    }
    var sec = el('section', { class: 'bloco-int secao-hab', id: 'suas-habilidades' }, [el('h2', { text: 'Suas habilidades' })])
    if (H.do_resultado.length) {
      sec.appendChild(el('h3', { text: 'Do seu resultado' }))
      var g0 = el('div', 'hab-grade')
      H.do_resultado.forEach(function (h) { g0.appendChild(cartaoHab(h, true)) })
      sec.appendChild(g0)
    }
    H.grupos.forEach(function (g) {
      if (!g.lista.length) return
      var d = el('details', 'hab-grupo', [el('summary', { text: g.titulo + ' · mais ' + g.lista.length + ' habilidades' })])
      var gr = el('div', 'hab-grade')
      g.lista.forEach(function (h) { gr.appendChild(cartaoHab(h, false)) })
      d.appendChild(gr)
      sec.appendChild(d)
    })
    return sec
  }

  function telaMapa(id) {
    carregarMapa(id).then(function (m) {
      if (!m) return ir('painel')
      var s = m.mapa
      var nos = [
        el('span', { class: 'rotulo', text: 'Seu Mapa · feito em ' + dataBr(m.feito_em) }),
        el('h1', { text: 'Mapa da Renda Extra' }),
        el('div', 'acoes-topo so-tela', [botao('btn vazado', 'Salvar em PDF', function () { print() }), botao('btn vazado', 'Voltar ao painel', function () { ir('painel') })]),
      ]
      var sete = seteDoMapa(m), principal = principalDoMapa(m)
      var nada = !sete.length
      if (s.aviso && !nada) nos.push(el('p', { class: 'recado', text: s.aviso }))
      if (s.profissao && !nada) nos.push(el('p', { class: 'recado profissao' }, [el('strong', { text: 'A profissão da sua combinação: ' }), s.profissao.nome + ' (' + s.profissao.par + ').']))
      function cartao(c, comPlano) {
        var f = (m.progresso[c.id] || []).length, t = total(c)
        return el('article', 'renda-mapa', [
          el('h3', { text: c.titulo }), el('p', { text: c.entrega }),
          c.motivos && c.motivos.length ? el('p', { class: 'mao porque', text: 'Por que está aqui: ' + c.motivos.join('; ') }) : null,
          c.pedido ? el('p', { text: /^[“"]/.test(c.pedido) || /^Não há/.test(c.pedido) ? 'Pedido típico: ' + c.pedido : 'Pedido típico: “' + c.pedido + '”' }) : null,
          c.condicao ? el('p', { class: 'cond', text: c.condicao }) : null,
          c.preco !== undefined ? el('p', { class: 'preco-renda', text: 'Preço de iniciante: ' + (c.preco || 'faça a pesquisa da etapa 1 do plano') }) : null,
          c.avisos && c.avisos.length ? el('p', { class: 'avisos', text: c.avisos.join(' · ') }) : null,
          el('div', 'progresso', [barra(f, t), el('span', { text: f + ' de ' + t + ' tarefas', style: 'font-size:14px;color:var(--suave)' })]),
          comPlano ? botao('btn so-tela', 'Ver o plano de 30 dias', function () { ir('plano/' + m.id + '/' + c.id) }) : null,
        ])
      }
      // T07: a renda principal primeiro, com o próximo passo; as outras 6 fechadas abaixo.
      if (principal) {
        var passo = proximoPasso(m, principal)
        nos.push(el('h2', { text: (ehPlanoC(principal) ? 'Seu plano para começar: ' : 'Sua renda para começar: ') + principal.titulo }))
        nos.push(el('p', { class: 'recado proximo-passo' }, [el('strong', { text: 'Seu próximo passo: ' }), passo ? passo.texto : 'você concluiu todas as tarefas deste plano.']))
        nos.push(cartao(principal, true))
      }
      var outras = sete.filter(function (c) { return !principal || c.id !== principal.id })
      if (outras.length) {
        nos.push(el('h2', { text: 'Outras opções para você' }))
        outras.forEach(function (c) {
          var d = el('details', 'renda-outra', [el('summary', { text: c.titulo })])
          d.appendChild(cartao(c, true))
          d.appendChild(botao('btn vazado so-tela', 'Escolher como principal', function () {
            escolherPrincipal(m, c.id).then(function () { telaMapa(m.id) }).catch(tratarErro)
          }))
          nos.push(d)
        })
      }
      if (!nada && m.habilidades) nos.push(secaoHabilidades(m))
      if (!nada) nos.push(blocoIA(m, principal))
      if (nada) nos.push(mapaVazio(m))
      pagina('mapa', nos)
    }).catch(tratarErro)
  }

  /** Contador da etapa 4 (T16): mensagens enviadas e respostas recebidas. */
  function blocoContador(m, c) {
    var v = (m.contadores && m.contadores[c.id]) || { enviadas: 0, respostas: 0 }
    var rot = c.plano.contador === 'mensagens enviadas e respostas recebidas' ? ['Mensagens enviadas', 'Respostas recebidas'] : ['Tarefas feitas', 'Tarefas aprovadas']
    var caixa = el('div', 'contador')
    function linha(chave, nome) {
      var n = el('strong', { text: String(v[chave] || 0), 'aria-live': 'polite' })
      function mudar(d) {
        v[chave] = Math.max(0, Math.min(999, (v[chave] || 0) + d))
        n.textContent = String(v[chave])
        m.contadores = m.contadores || {}
        m.contadores[c.id] = v
        api('PUT', '/api/caderno/mapa/' + m.id + '/contador/' + c.id, { enviadas: v.enviadas || 0, respostas: v.respostas || 0 }).catch(tratarErro)
      }
      return el('div', 'contador-linha', [
        el('span', { text: nome }),
        botao('passo-menos', '−', function () { mudar(-1) }, { 'aria-label': 'Diminuir ' + nome.toLowerCase() }),
        n,
        botao('passo-mais', '+', function () { mudar(1) }, { 'aria-label': 'Aumentar ' + nome.toLowerCase() }),
      ])
    }
    caixa.appendChild(linha('enviadas', rot[0]))
    caixa.appendChild(linha('respostas', rot[1]))
    return el('div', 'bloco-int', [el('h3', { text: 'Contador' }), caixa])
  }
  /** Conta de quanto cobrar (T08, dentro da T12): a própria pessoa preenche; nada fica salvo. */
  function blocoPreco(m, c) {
    var faixa = c.plano.preco
    var chave = 'hm_conta_' + m.id + '_' + c.id
    var preco = el('input', { type: 'number', min: '0', step: '1', inputmode: 'numeric', 'aria-label': 'Seu preço, em reais' })
    var qtd = el('input', { type: 'number', min: '0', step: '1', inputmode: 'numeric', 'aria-label': 'Quantos clientes por mês você quer atender' })
    var res = el('strong', { text: 'R$ 0', 'aria-live': 'polite' })
    function conta() {
      var t = Math.max(0, Number(preco.value) || 0) * Math.max(0, Number(qtd.value) || 0)
      res.textContent = 'R$ ' + t.toLocaleString('pt-BR')
    }
    // Os números ficam guardados só neste navegador, para a conta não zerar ao marcar uma tarefa.
    try { var salvo = JSON.parse(localStorage.getItem(chave) || 'null'); if (salvo) { preco.value = salvo.p || ''; qtd.value = salvo.q || '' } } catch (e) { /* sem armazenamento */ }
    conta()
    function mudou() {
      conta()
      try { localStorage.setItem(chave, JSON.stringify({ p: preco.value, q: qtd.value })) } catch (e) { /* sem armazenamento */ }
    }
    preco.oninput = mudou; qtd.oninput = mudou
    return el('div', 'bloco-int bloco-preco', [
      el('h2', { text: 'Quanto cobrar' }),
      el('p', { text: faixa ? 'Preço de iniciante: ' + faixa + '.' : 'Faça a pesquisa da etapa 1: ela mostra quanto cobram por aqui.' }),
      c.plano.pacote_menor && !/^Não se aplica/.test(c.plano.pacote_menor) ? el('p', { text: 'Pacote menor, para quando disserem "está caro": ' + c.plano.pacote_menor + '.' }) : null,
      el('div', 'conta', [el('label', {}, ['Seu preço (R$) ', preco]), el('span', { text: '×' }), el('label', {}, ['Clientes por mês ', qtd]), el('span', { text: '=' }), res]),
      el('p', { class: 'ajuda', text: 'Essa conta é sua: o número de clientes é você quem decide.' }),
    ])
  }
  function blocoMensagens(c) {
    var R = c.plano.respostas || {}
    var itens = [['Mensagem 1', c.plano.mensagem], ['Mensagem 2, para quem não respondeu', R.mensagem_2], ['Quando perguntarem "quanto custa?"', R.quanto_custa], ['Quando disserem "vou pensar"', R.vou_pensar], ['Quando disserem "está caro"', R.esta_caro]]
    var b = el('div', 'bloco-int mensagens', [el('h3', { text: 'Mensagens prontas' }), el('p', { class: 'ajuda', text: 'Troque o que está entre chaves antes de mandar.' })])
    itens.forEach(function (x) {
      if (!x[1]) return
      b.appendChild(el('div', 'msg', [el('span', { class: 'rotulo', text: x[0] }), el('p', { text: x[1] })]))
    })
    return b
  }

  function telaPlano(id, renda) {
    carregarMapa(id).then(function (m) {
      if (!m) return ir('painel')
      var c = (renda && rendaDoMapa(m, renda)) || principalDoMapa(m)
      if (!c) return ir('mapa')
      var feitas = (m.progresso[c.id] || []).slice(), t = total(c)
      var nos = [
        el('span', { class: 'rotulo', text: 'Plano de 30 dias' }),
        el('h1', { text: c.titulo }),
        el('div', 'progresso', [barra(feitas.length, t), el('span', { text: feitas.length + ' de ' + t + ' tarefas feitas', style: 'font-size:14px;color:var(--suave)' })]),
        el('div', 'acoes-topo so-tela', [botao('btn vazado', 'Salvar em PDF', function () { print() }), botao('btn vazado', 'Voltar ao painel', function () { ir('painel') })]),
      ]
      if (c.plano.aviso_ia) nos.push(el('p', { class: 'recado aviso-ia', text: c.plano.aviso_ia }))
      // T14: o prompt da IA também no plano, logo abaixo do aviso (o mesmo do Mapa, da renda deste plano).
      var ia = blocoIA(m, c)
      if (ia) nos.push(ia)
      if (c.plano.conta) nos.push(blocoPreco(m, c))
      var k = 0
      c.plano.etapas.forEach(function (e, ie) {
        var bloco = el('section', 'etapa-pag', [el('h2', {}, [e.nome, el('span', { text: 'dias ' + e.dias })])])
        if (e.objetivo) bloco.appendChild(el('p', { class: 'objetivo-etapa' }, [el('strong', { text: 'Objetivo: ' }), e.objetivo]))
        // No plano da situação C (T15), o aviso da etapa é o dos conselhos de classe; nos outros, o de semana cheia.
        if (e.aviso) bloco.appendChild(el('p', { class: 'recado ' + (ehPlanoC(c) ? 'aviso-conselho' : 'semana-cheia'), text: e.aviso }))
        e.tarefas.forEach(function (tx) {
          var n = k++, feita = feitas.indexOf(n) >= 0
          var partes = [el('span', { class: 'txt', text: txt(tx) })]
          if (typeof tx !== 'string') {
            var meta = tx.tempo + ' · Pronto quando: ' + tx.pronto
            if (e.aviso && tx.principal) meta = 'Principal · ' + meta
            partes.push(el('span', { class: 'meta', text: meta }))
          }
          var b = el('button', { type: 'button', class: 'tarefa', role: 'checkbox', 'aria-checked': String(feita) }, [el('span', 'caixa'), el('span', 'corpo-tarefa', partes)])
          b.onclick = function () {
            var i = feitas.indexOf(n); if (i >= 0) feitas.splice(i, 1); else feitas.push(n)
            salvarProgresso(m, c.id, feitas).catch(tratarErro)
            var y = scrollY; telaPlano(m.id, c.id); setTimeout(function () { scrollTo(0, y) }, 0)
          }
          bloco.appendChild(b)
        })
        if (e.mensagem) bloco.appendChild(el('div', 'bloco-int mensagens', [el('div', 'msg', [el('span', { class: 'rotulo', text: e.mensagem.rotulo }), el('p', { text: e.mensagem.texto })])]))
        if (e.exemplos) bloco.appendChild(el('p', { class: 'exemplos-etapa' }, [el('strong', { text: 'Exemplos: ' }), e.exemplos]))
        // Etapa 4 dos planos novos: mensagens prontas, contador e regra do plano B.
        if (ie === 3 && c.plano.contador) {
          if (c.plano.mensagem) bloco.appendChild(blocoMensagens(c))
          bloco.appendChild(blocoContador(m, c))
          if (c.plano.plano_b) bloco.appendChild(el('p', { class: 'recado plano-b' }, [el('strong', { text: 'Regra do plano B (dia 23): ' }), c.plano.plano_b]))
        }
        nos.push(bloco)
      })
      nos.push(el('div', 'bloco-int', [el('h2', { text: 'No fim dos 30 dias, responda' }), el('ul', 'lista-simples', c.plano.avaliacao.map(function (x) { return el('li', { text: x }) }))]))
      if (c.plano.saidas && c.plano.saidas.length) nos.push(el('div', 'bloco-int', [el('h2', { text: 'E escolha um caminho' }), el('ul', 'lista-simples', c.plano.saidas.map(function (x) { return el('li', { text: x }) }))]))
      if (c.plano.medida_de_sucesso) nos.push(el('p', { class: 'recado', text: c.plano.medida_de_sucesso }))
      pagina('plano', nos)
    }).catch(tratarErro)
  }

  function telaConta() {
    carregarPainel(false).then(function (p) {
      if (!p.mapa_atual) return ir('painel') // primeiro acesso: antes, o diagnóstico
      var escolha = el('div', { class: 'forma-opcoes', role: 'radiogroup', 'aria-label': 'Como você prefere que a gente te chame?' })
      FORMAS.forEach(function (f) {
        var b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(p.forma_tratamento === f[0]) }, [el('b', { text: f[1] }), el('span', { text: f[2] })])
        b.onclick = function () {
          api('PUT', '/api/conta/tratamento', { forma: f[0] }).then(function () { estado.painel = null; return carregarPainel(true) }).then(telaConta).catch(tratarErro)
        }
        escolha.appendChild(b)
      })
      var nos = [
        el('span', { class: 'rotulo', text: 'Minha conta' }),
        el('h1', { text: p.nome ? p.nome : 'Minha conta' }),
        el('div', 'bloco-int', [el('h2', { text: 'Como você prefere que a gente te chame?' }), escolha]),
        el('div', 'bloco-int', [el('h2', { text: 'Diagnóstico' }), el('p', { text: 'Sua vida mudou? Responda de novo e receba um Mapa novo. O de hoje continua guardado.' }), botao('btn', 'Refazer o diagnóstico', function () { abrirDiag(true) })]),
      ]
      if (p.mapas.length > 1) {
        nos.push(el('div', 'bloco-int', [el('h2', { text: 'Mapas anteriores' }), el('ul', 'lista-simples mapas-antigos', p.mapas.slice(1).map(function (x) {
          return el('li', {}, [el('span', { text: dataBr(x.feito_em) + (x.primeira ? ' · ' + x.primeira : '') }), botao('link', 'Abrir', function () { ir('mapa/' + x.id) })])
        }))]))
      }
      nos.push(el('div', 'bloco-int', [el('p', { text: 'Seu acesso vai até ' + dataBr(p.acesso_ate) + '.' }), botao('btn vazado', 'Sair', sair)]))
      pagina('conta', nos)
    }).catch(tratarErro)
  }

  function sair() {
    api('POST', '/api/conta/sair', {}).catch(function () {}).then(function () { estado.painel = null; estado.mapas = {}; ir('entrar') })
  }

  // ---------------------------------------------------------------- rotas

  document.querySelectorAll('[data-ir]').forEach(function (b) { b.addEventListener('click', function () { ir(b.dataset.ir) }) })
  document.querySelectorAll('[data-coluna]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!$('quadro')) { estado.coluna = Number(b.dataset.coluna); return ir('painel') }
      irColuna(Number(b.dataset.coluna))
    })
  })
  $('btn-refazer').onclick = function () { abrirDiag(true) }

  function desenhar() {
    var compra = new URLSearchParams(location.search).get('compra')
    var rota = (location.hash || '#painel').slice(1)
    if (compra && /^[0-9a-f]{32}$/.test(compra) && !location.hash) return telaCompra(compra)
    var p = rota.split('/')
    if (p[0] === 'entrar') return telaEntrar(false)
    if (p[0] === 'esqueci') return telaEntrar(true)
    if (p[0] === 'senha' && /^[0-9a-f]{64}$/.test(p[1] || '')) return telaSenha(p[1])
    if (p[0] === 'mapa') return telaMapa(p[1])
    if (p[0] === 'plano') return telaPlano(p[1], p[2])
    if (p[0] === 'conta') return telaConta()
    telaPainel()
  }
  window.addEventListener('hashchange', function () { fecharDiag(); desenhar(); scrollTo(0, 0) })
  window.addEventListener('resize', ajustarLinhas)
  desenhar()
})()
