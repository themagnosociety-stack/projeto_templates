/* Habilidade Monetizada — lógica das telas.
 *
 * Este arquivo só cuida da navegação e de mostrar o que o servidor devolveu.
 * Nenhum cálculo do quiz acontece aqui: pontuação, desempate e escolha do
 * conteúdo são feitos no servidor, e o navegador nunca sabe qual perfil está
 * por trás de cada alternativa.
 */

;(function () {
  'use strict'

  var CHAVE_TOKEN = 'hm_session_token'

  var estado = {
    token: null,
    acesso: null, // código do link do e-mail, quando a pessoa voltou por ele
    identificada: false, // fez o quiz com nome e e-mail
    perguntas: [],
    indice: 0,
    respostas: {}, // question_id -> option_id
  }

  // ------------------------------------------------------------- utilidades

  function $(id) {
    return document.getElementById(id)
  }

  function mostrarTela(id) {
    var telas = document.querySelectorAll('.tela')
    for (var i = 0; i < telas.length; i++) telas[i].classList.add('oculto')
    $(id).classList.remove('oculto')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function carregando(texto) {
    $('texto-carregando').textContent = texto || 'Carregando…'
    mostrarTela('tela-carregando')
  }

  function falhar(mensagem) {
    $('texto-erro').textContent = mensagem || 'Tente novamente em alguns instantes.'
    mostrarTela('tela-erro')
  }

  function api(caminho, opcoes) {
    return fetch(caminho, opcoes).then(function (r) {
      return r.json().then(function (corpo) {
        if (!r.ok) {
          var erro = new Error(corpo.error || 'Erro inesperado.')
          erro.code = corpo.code
          throw erro
        }
        return corpo
      })
    })
  }

  function post(caminho, corpo) {
    return api(caminho, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    })
  }

  /** Insere texto sem interpretar HTML — o conteúdo vem do banco. */
  function texto(el, valor) {
    el.textContent = valor || ''
  }

  function listaDe(ul, itens) {
    ul.innerHTML = ''
    ;(itens || []).forEach(function (item) {
      var li = document.createElement('li')
      li.textContent = item
      ul.appendChild(li)
    })
  }

  // ------------------------------------------------------------------ início

  $('btn-comecar').addEventListener('click', function () {
    mostrarTela('tela-identificacao')
    $('campo-nome').focus()
  })

  $('link-pular').addEventListener('click', function (e) {
    e.preventDefault()
    iniciarSessao({})
  })

  $('form-identificacao').addEventListener('submit', function (e) {
    e.preventDefault()
    var nome = $('campo-nome').value.trim()
    var email = $('campo-email').value.trim()
    var erro = $('erro-identificacao')

    if (!nome) return mostrarErroForm('Informe seu primeiro nome.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return mostrarErroForm('Informe um e-mail válido.')
    }

    erro.classList.add('oculto')
    iniciarSessao({ firstName: nome, email: email })
  })

  function mostrarErroForm(mensagem) {
    var erro = $('erro-identificacao')
    erro.textContent = mensagem
    erro.classList.remove('oculto')
  }

  function iniciarSessao(dados) {
    carregando('Preparando suas perguntas…')

    // T19: origem do link de anúncio (desta página ou guardada por origem.js em outra).
    var params = new URLSearchParams(window.location.search)
    var guardada = (window.hmOrigem && window.hmOrigem()) || {}
    ;['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(function (c) {
      dados[c] = params.get(c) || guardada[c] || null
    })

    // T18: Lead quando a pessoa deixa o e-mail (só sai depois do aceite dos cookies).
    if (dados.email && window.hmMeta) window.hmMeta.evento('Lead')
    post('/api/quiz/session', dados)
      .then(function (s) {
        estado.token = s.session_token
        try {
          sessionStorage.setItem(CHAVE_TOKEN, s.session_token)
        } catch (_) {
          /* navegação anônima: seguimos só com a memória */
        }
        return api('/api/quiz/questions')
      })
      .then(function (q) {
        if (!q.questions || q.questions.length === 0) {
          throw new Error('Não foi possível carregar as perguntas.')
        }
        estado.perguntas = q.questions
        estado.indice = 0
        $('topo-tag').textContent = 'quiz em andamento'
        mostrarTela('tela-quiz')
        renderizarPergunta()
      })
      .catch(function (e) {
        falhar(e.message)
      })
  }

  // -------------------------------------------------------------------- quiz

  /** Quiz de escala (Lote 1): as alternativas são os valores 1 a 5. */
  function ehEscala(q) {
    return q.options.length === 5 && q.options.every(function (o) { return /^[1-5]$/.test(o.key) })
  }

  var INSTRUCAO = 'Responda como você é hoje, não como gostaria de ser. Não existe resposta certa.'

  function renderizarPergunta() {
    var q = estado.perguntas[estado.indice]
    var total = estado.perguntas.length
    var numero = estado.indice + 1
    var escala = ehEscala(q)

    // No quiz de escala a pessoa não vê quantas faltam: só a barra vai enchendo.
    $('contador').classList.toggle('oculto', escala)
    $('pct').classList.toggle('oculto', escala)
    texto($('contador'), 'Pergunta ' + numero + ' de ' + total)
    $('pct').textContent = Math.round((numero / total) * 100) + '%'
    $('barra').style.width = (numero / total) * 100 + '%'
    texto($('texto-pergunta'), q.text)
    texto($('dica'), escala ? 'Quanto essa frase tem a ver com você?' : 'Escolha a que mais parece com você')
    var instrucao = $('instrucao')
    if (escala && estado.indice === 0) {
      texto(instrucao, estado.aviso || INSTRUCAO)
      instrucao.classList.remove('oculto')
    } else {
      instrucao.classList.add('oculto')
    }

    var caixa = $('opcoes')
    caixa.innerHTML = ''
    caixa.classList.toggle('opcoes--escala', escala)

    q.options.forEach(function (opcao) {
      var botao = document.createElement('button')
      botao.type = 'button'
      botao.className = escala ? 'opcao opcao--escala' : 'opcao'
      botao.setAttribute('aria-pressed', estado.respostas[q.question_id] === opcao.option_id)

      if (!escala) {
        var letra = document.createElement('span')
        letra.className = 'opcao__letra'
        letra.textContent = opcao.key
        botao.appendChild(letra)
      }

      var frase = document.createElement('span')
      frase.textContent = opcao.text
      botao.appendChild(frase)
      botao.addEventListener('click', function () {
        selecionar(q.question_id, opcao.option_id, escala)
      })
      caixa.appendChild(botao)
    })

    var ultima = numero === total
    $('btn-voltar').classList.remove('oculto')
    $('btn-voltar').disabled = estado.indice === 0
    $('btn-avancar').disabled = !estado.respostas[q.question_id]
    $('btn-avancar').textContent = ultima ? 'Ver meu resultado' : 'Avançar'
    // Na escala a próxima frase aparece sozinha; o botão só aparece no fim.
    $('btn-avancar').classList.toggle('oculto', escala && !ultima)
  }

  function selecionar(questionId, optionId, escala) {
    estado.respostas[questionId] = optionId
    renderizarPergunta()
    if (escala && estado.indice < estado.perguntas.length - 1) {
      var indice = estado.indice
      setTimeout(function () {
        if (estado.indice === indice) avancar()
      }, 280)
      return
    }

    // Grava no servidor em segundo plano. Se falhar, a resposta continua na
    // tela e será reenviada quando a pessoa avançar.
    post('/api/quiz/answer', {
      session_token: estado.token,
      question_id: questionId,
      selected_option_id: optionId,
    }).catch(function () {
      /* silencioso: o avanço confere de novo */
    })
  }

  $('btn-voltar').addEventListener('click', function () {
    if (estado.indice > 0) {
      estado.indice--
      renderizarPergunta()
    }
  })

  $('btn-avancar').addEventListener('click', avancar)

  function avancar() {
    var q = estado.perguntas[estado.indice]
    var escolha = estado.respostas[q.question_id]
    if (!escolha) return

    var ultima = estado.indice === estado.perguntas.length - 1

    // Confirma a gravação antes de seguir, para não perder resposta.
    post('/api/quiz/answer', {
      session_token: estado.token,
      question_id: q.question_id,
      selected_option_id: escolha,
    })
      .then(function () {
        if (!ultima) {
          estado.indice++
          renderizarPergunta()
          return
        }
        finalizar()
      })
      .catch(function (e) {
        falhar(e.message)
      })
  }

  // -------------------------------------------------------------- resultado

  /** Credencial da sessão: o token da aba ou o código do link do e-mail. */
  function credencial() {
    return estado.acesso ? { acesso: estado.acesso } : { session_token: estado.token }
  }

  function urlDoResultado() {
    return estado.acesso
      ? '/api/quiz/result?acesso=' + encodeURIComponent(estado.acesso)
      : '/api/quiz/result?token=' + encodeURIComponent(estado.token)
  }

  /**
   * Empate que as notas não separam: uma pergunta extra de um clique, no mesmo
   * cartão do quiz. Cada clique manda as escolhas feitas até ali.
   */
  function mostrarDesempate(r) {
    estado.desempate = r.escolhas || []
    $('topo-tag').textContent = 'quase lá'
    mostrarTela('tela-quiz')
    $('contador').classList.add('oculto')
    $('pct').classList.add('oculto')
    $('barra').style.width = '100%'
    var instrucao = $('instrucao')
    texto(instrucao, 'Duas partes do seu jeito apareceram com a mesma força. Esta escolha decide qual vem primeiro.')
    instrucao.classList.remove('oculto')
    texto($('texto-pergunta'), r.pergunta)
    texto($('dica'), 'Escolha uma')
    var caixa = $('opcoes')
    caixa.innerHTML = ''
    caixa.classList.add('opcoes--escala')
    r.opcoes.forEach(function (o) {
      var botao = document.createElement('button')
      botao.type = 'button'
      botao.className = 'opcao opcao--escala'
      var frase = document.createElement('span')
      frase.textContent = o.texto
      botao.appendChild(frase)
      botao.addEventListener('click', function () {
        finalizar(estado.desempate.concat([o.indice]))
      })
      caixa.appendChild(botao)
    })
    $('btn-voltar').classList.add('oculto')
    $('btn-avancar').classList.add('oculto')
  }

  function finalizar(desempate) {
    carregando('Calculando seu resultado…')

    var corpo = credencial()
    if (desempate) corpo.desempate = desempate
    post('/api/quiz/finalize', corpo)
      .then(function (r) {
        if (r.status === 'desempate') {
          mostrarDesempate(r)
          return null
        }
        if (r.status === 'technical_tie') {
          $('topo-tag').textContent = 'resultado'
          mostrarTela('tela-empate')
          return null
        }
        return api(urlDoResultado())
      })
      .then(function (resultado) {
        if (!resultado) return
        if (resultado.status === 'technical_tie') {
          if (resultado.pode_desempatar) return finalizar([])
          mostrarTela('tela-empate')
          return
        }
        $('btn-voltar').classList.remove('oculto')
        renderizarResultado(resultado)
      })
      .catch(function (e) {
        if (e.code === 'RESPOSTAS_IGUAIS') {
          // Quase tudo com a mesma resposta: volta ao começo e pede para olhar cada frase.
          estado.respostas = {}
          estado.indice = 0
          estado.aviso = 'Suas respostas ficaram quase todas iguais. Responda de novo, com calma, olhando cada frase. ' + INSTRUCAO
          mostrarTela('tela-quiz')
          renderizarPergunta()
          return
        }
        falhar(e.message)
      })
  }

  /** Os dois formatos de resultado: o novo (E1) e o antigo, para resultados gravados antes. */
  function renderizarResultado(r) {
    if (r.layout === 'e1') return renderizarResultadoE1(r)
    return renderizarResultadoAntigo(r)
  }

  function paragrafos(caixa, lista) {
    caixa.innerHTML = ''
    ;(lista || []).forEach(function (t) {
      var p = document.createElement('p')
      p.textContent = t
      caixa.appendChild(p)
    })
  }

  var SELOS = { computador: '💻 Precisa de computador', produto_digital: '📦 Produto digital' }

  function el(tag, classe, conteudo) {
    var e = document.createElement(tag)
    if (classe) e.className = classe
    if (conteudo !== undefined) e.textContent = conteudo
    return e
  }

  function habilidades(caixa, lista) {
    caixa.innerHTML = ''
    lista.forEach(function (s) {
      var c = el('div', 'habilidade')
      c.appendChild(el('h3', null, s.name))
      c.appendChild(el('p', null, s.phrase))
      if (s.example) {
        var ex = el('p', 'habilidade__exemplo')
        ex.appendChild(el('strong', null, 'Exemplo: '))
        ex.appendChild(document.createTextNode(s.example))
        c.appendChild(ex)
      }
      caixa.appendChild(c)
    })
  }

  // Ilustrações em traço de cada perfil (as mesmas da área de membros).
  var T = 'stroke="#0d1036" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'
  var ILU = {
    Criador: '<path d="M150 20l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#cff033" ' + T + '/><path d="M40 96c18-30 40-44 62-40 18 3 22 22 6 26-14 3-20-14-4-26" fill="none" ' + T + '/><path d="M178 70l-58 40-12 4 4-12 58-40z" fill="#fff" ' + T + '/><path d="M170 62l8 8M196 30l6-6M204 44h8" ' + T + '/>',
    Comunicador: '<path d="M44 22h96a14 14 0 0 1 14 14v30a14 14 0 0 1-14 14H82l-22 18 4-18H44a14 14 0 0 1-14-14V36a14 14 0 0 1 14-14z" fill="#fff" ' + T + '/><path d="M50 42h70M50 56h50" ' + T + '/><path d="M136 50h62a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12h-10l4 14-18-14h-38a12 12 0 0 1-12-12V62a12 12 0 0 1 12-12z" fill="#cff033" ' + T + '/><circle cx="152" cy="74" r="3.5" fill="#0d1036"/><circle cx="167" cy="74" r="3.5" fill="#0d1036"/><circle cx="182" cy="74" r="3.5" fill="#0d1036"/>',
    Estrategista: '<circle cx="120" cy="58" r="40" fill="#fff" ' + T + '/><circle cx="120" cy="58" r="24" fill="none" ' + T + '/><circle cx="120" cy="58" r="9" fill="#cff033" ' + T + '/><path d="M120 58l58-40M168 14l12 2-2 12" fill="none" ' + T + '/><path d="M40 102h40M50 90h20" ' + T + '/>',
    Realizador: '<rect x="70" y="16" width="100" height="94" rx="10" fill="#fff" ' + T + '/><path d="M100 10h40v14h-40z" fill="#cff033" ' + T + '/><path d="M88 46l7 7 12-12M88 76l7 7 12-12M120 48h36M120 78h28" fill="none" ' + T + '/><path d="M190 30l8-8M196 46h10" ' + T + '/>',
    Comandante: '<path d="M30 108l50-62 26 30 20-22 54 54z" fill="#fff" ' + T + '/><path d="M106 76V18l34 12-34 12" fill="#cff033" ' + T + '/><path d="M190 24l8-6M196 38h10M40 30l-6-6" ' + T + '/>',
    Pioneiro: '<path d="M120 14c24 16 30 46 22 74h-44c-8-28-2-58 22-74z" fill="#fff" ' + T + '/><circle cx="120" cy="48" r="9" fill="#cff033" ' + T + '/><path d="M98 76l-16 18 18-2M142 76l16 18-18-2M110 96c2 10 6 16 10 20 4-4 8-10 10-20" fill="none" ' + T + '/><path d="M60 40l-8-6M54 58H42M180 40l8-6M186 58h12" ' + T + '/>',
    Solucionador: '<circle cx="150" cy="58" r="26" fill="#cff033" ' + T + '/><circle cx="150" cy="58" r="9" fill="#fff" ' + T + '/><path d="M150 22v10M150 84v10M114 58h10M176 58h10M125 33l7 7M168 76l7 7M125 83l7-7M168 40l7-7" ' + T + '/><path d="M44 104l44-44a16 16 0 1 1 18 6l-44 44z" fill="#fff" ' + T + '/>',
  }
  function ilustrar(caixa, nome) {
    if (!caixa) return
    caixa.innerHTML = ILU[nome] ? '<svg viewBox="0 0 240 118">' + ILU[nome] + '</svg>' : ''
  }

  var CHAVE_RESULTADO = 'hm_meu_resultado'

  /**
   * Caixa do link pessoal: copiar, compartilhar e baixar o PDF. Quem fez o
   * quiz passa a ver o endereço do link na barra (dá para salvar ou voltar
   * depois); quem abriu o link de outra pessoa vê o convite para fazer o seu.
   */
  function linkPessoal(r) {
    var caixa = $('e1-link')
    if (!r.link) { caixa.classList.add('oculto'); return }
    var url = location.origin + r.link
    caixa.classList.remove('oculto')
    $('e1-link-url').textContent = url.replace(/^https?:\/\//, '')
    $('e1-link-url').href = url
    $('e1-pdf').href = '/api' + r.link + '/pdf'
    $('e1-pdf').setAttribute('download', '')
    var dono = !r.compartilhado
    texto($('e1-link-rotulo'), dono ? 'Seu link pessoal' : 'Link deste resultado')
    $('e1-link-nota').classList.toggle('oculto', !dono)
    $('e1-fazer-meu').classList.toggle('oculto', dono)
    if (dono) {
      try { localStorage.setItem(CHAVE_RESULTADO, r.link) } catch (_) {}
      if (location.pathname !== r.link) history.replaceState(null, '', r.link)
    }
    var compartilhar = $('e1-compartilhar')
    compartilhar.classList.toggle('oculto', !navigator.share)
    compartilhar.onclick = function () {
      navigator.share({ title: 'Meu resultado · Habilidade Monetizada', text: 'Fiz o quiz da Habilidade Monetizada. Olha meu resultado:', url: url }).catch(function () {})
    }
    $('e1-copiar').onclick = function () {
      var feito = function () {
        $('e1-copiar').textContent = '✅ Link copiado'
        setTimeout(function () { $('e1-copiar').textContent = '🔗 Copiar link' }, 2000)
      }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(feito).catch(function () { window.prompt('Copie o link:', url) })
      else window.prompt('Copie o link:', url)
    }
  }

  function renderizarResultadoE1(r) {
    $('topo-tag').textContent = 'seu resultado'

    var perfis = 'os perfis ' + r.primary.name + ' e ' + r.secondary.name + '.'
    texto($('e1-ola'), r.compartilhado
      ? (r.firstName ? r.firstName + ' tirou ' : 'Este resultado tem ') + perfis
      : (r.firstName ? 'Oi, ' + r.firstName + '! Você tirou ' : 'Você tirou ') + perfis)
    linkPessoal(r)
    texto($('e1-principal'), r.primary.name)
    texto($('e1-principal-nome'), r.primary.name)
    ilustrar($('e1-ilu-principal'), r.primary.name)
    ilustrar($('e1-ilu-secundario'), r.secondary.name)
    texto($('e1-principal-frase'), r.primary.identityPhrase)
    texto($('e1-principal-def'), r.primary.shortDefinition)

    texto($('e1-secundario'), r.secondary.name)
    texto($('e1-secundario-frase'), r.secondary.identityPhrase)
    texto($('e1-secundario-def'), r.secondary.shortDefinition)

    texto($('e1-comb-titulo'), r.combination.title)
    paragrafos($('e1-comb-resumo'), r.combination.summary)

    // 9 nos resultados antigos (3+3+3), 6 nos novos (2+2+2).
    texto($('e1-hab-titulo'), 'Suas ' + (r.primarySkills.length + r.secondarySkills.length + r.combinedSkills.length) + ' habilidades')
    habilidades($('e1-hab-principal'), r.primarySkills)
    habilidades($('e1-hab-secundario'), r.secondarySkills)
    habilidades($('e1-hab-combinacao'), r.combinedSkills)

    // T21: as outras habilidades com cadeado (só a quantidade de cada grupo; nome e frase ficam no Mapa).
    var hm = r.habilidadesBloqueadas
    var caixaMais = $('e1-hab-mais')
    caixaMais.classList.toggle('oculto', !hm || Boolean(r.compartilhado))
    if (hm) {
      texto($('e1-hab-mais-titulo'), hm.titulo)
      texto($('e1-hab-mais-texto'), hm.texto)
      var grupos = $('e1-hab-mais-grupos')
      grupos.innerHTML = ''
      hm.grupos.forEach(function (g) {
        var bloco = el('div', 'hab-mais__grupo')
        var topo = el('div', 'hab-mais__topo')
        topo.appendChild(el('strong', null, g.rotulo))
        var desb = el('button', 'btn-discreto', '🔒 ' + hm.botao)
        desb.type = 'button'
        desb.onclick = abrirCompraDoMapa
        topo.appendChild(desb)
        bloco.appendChild(topo)
        var cards = el('div', 'hab-mais__cartoes')
        for (var i = 0; i < Math.min(3, g.n); i++) {
          var c = el('div', 'cadeado cadeado--hab')
          c.appendChild(el('span', 'cadeado__icone', '🔒'))
          c.appendChild(el('span', 'cadeado__borrado', g.cartao))
          c.appendChild(el('span', 'cadeado__selo', hm.selo))
          cards.appendChild(c)
        }
        bloco.appendChild(cards)
        grupos.appendChild(bloco)
      })
    }

    // T06: no lugar das rendas, o bloco do Mapa com três cartões de cadeado.
    var bl = r.bloqueio
    texto($('e1-mapa-titulo'), bl.titulo)
    texto($('e1-mapa-texto'), bl.texto)
    var cad = $('e1-cadeados')
    cad.innerHTML = ''
    bl.cartoes.forEach(function (t) {
      var c = el('div', 'cadeado')
      c.appendChild(el('span', 'cadeado__icone', '🔒'))
      c.appendChild(el('strong', null, t))
      c.appendChild(el('span', 'cadeado__borrado', 'Renda que combina com você'))
      cad.appendChild(c)
    })
    listaDe($('e1-recebe'), bl.recebe)
    texto($('e1-btn-mapa'), bl.botao)
    // Preço logo abaixo do botão, só com as vendas abertas (vem do MAPA_PRECO).
    var preco = $('e1-mapa-preco')
    preco.classList.add('oculto')
    fetch('/api/mapa/oferta')
      .then(function (x) { return x.ok ? x.json() : { vendas: false } })
      .catch(function () { return { vendas: false } })
      .then(function (o) {
        if (!o.vendas) return
        preco.textContent = o.preco.replace(/,00$/, '') + ', pagamento único'
        preco.classList.remove('oculto')
      })
    // Quem abriu o link de outra pessoa vê o convite para fazer o próprio quiz, não a compra.
    $('e1-mapa').classList.toggle('oculto', Boolean(r.compartilhado))

    estado.identificada = Boolean(r.firstName)
    estado.primeiroNome = r.firstName || ''
    $('e1-interesse').classList.add('oculto')
    $('e1-compra').classList.add('oculto')
    $('e1-btn-mapa').classList.remove('oculto')

    // T18: ViewContent quando a pessoa abre o próprio resultado (não o link de outra pessoa).
    if (!r.compartilhado && window.hmMeta) window.hmMeta.evento('ViewContent', { content_name: 'Resultado do quiz' })
    mostrarTela('tela-resultado-e1')
  }

  // ------------------------------------------- lista de interesse do Mapa

  /** Os botões "Desbloquear no meu Mapa" (T21) levam à mesma compra do botão principal (T06). */
  function abrirCompraDoMapa() {
    var b = $('e1-btn-mapa')
    if (b.classList.contains('oculto')) { $('e1-mapa').scrollIntoView({ behavior: 'smooth', block: 'start' }); return }
    b.click()
    $('e1-mapa').scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  $('e1-btn-mapa').addEventListener('click', function () {
    $('e1-btn-mapa').classList.add('oculto')
    // Com as vendas abertas, o botão leva à compra; senão, à lista de espera.
    fetch('/api/mapa/oferta')
      .then(function (r) { return r.ok ? r.json() : { vendas: false } })
      .catch(function () { return { vendas: false } })
      .then(function (o) {
        if (o.vendas) {
          // A compra fica numa página própria; o nome já vai preenchido.
          try { if (estado.primeiroNome) sessionStorage.setItem('hm_compra_nome', estado.primeiroNome) } catch (_) {}
          location.href = '/comprar-mapa/'
          return
        }
        mostrarListaDeEspera()
      })
  })

  function mostrarCompra(oferta) {
    $('e1-compra-preco').textContent = oferta.preco
    $('e1-compra').classList.remove('oculto')
    // T18: o formulário de compra dentro do resultado conta como abrir a compra.
    if (window.hmMeta) window.hmMeta.evento('InitiateCheckout', { content_name: 'Mapa da Renda Extra' })
    if (estado.primeiroNome) $('e1-compra-nome').value = estado.primeiroNome
    $('e1-compra-email').focus()
  }

  $('e1-form-compra').addEventListener('submit', function (e) {
    e.preventDefault()
    var erro = $('e1-compra-erro')
    erro.classList.add('oculto')
    var corpo = { firstName: $('e1-compra-nome').value.trim(), email: $('e1-compra-email').value.trim() }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(corpo.email)) {
      erro.textContent = 'Informe um e-mail válido.'
      erro.classList.remove('oculto')
      return
    }
    corpo.computador = $('e1-compra-pc').checked
    // T01: a prova de que este quiz é da pessoa (sessão do quiz ou link do e-mail).
    if (estado.acesso) corpo.quiz_acesso = estado.acesso
    else if (estado.token) corpo.quiz_token = estado.token
    if (window.hmOrigem && window.hmOrigem()) corpo.origem = window.hmOrigem() // T19
    if (window.hmMeta && window.hmMeta.dadosDaCompra()) corpo.meta = window.hmMeta.dadosDaCompra() // T18
    if (!corpo.computador) {
      erro.textContent = 'Confirme que você tem um computador para continuar.'
      erro.classList.remove('oculto')
      return
    }
    var botao = $('e1-btn-compra')
    botao.disabled = true
    post('/api/mapa/checkout', corpo)
      .then(function (r) {
        if (r.ja_tem_acesso) {
          location.href = r.entrar
          return
        }
        location.href = r.url
      })
      .catch(function (err) {
        botao.disabled = false
        erro.textContent = err.message || 'Não foi possível abrir o pagamento agora. Tente de novo.'
        erro.classList.remove('oculto')
      })
  })

  function mostrarListaDeEspera() {
    $('e1-interesse').classList.remove('oculto')
    // Quem fez o quiz com e-mail entra na lista com um clique.
    $('e1-interesse-campos').classList.toggle('oculto', estado.identificada)
    if (!estado.identificada) $('e1-interesse-nome').focus()
  }

  $('e1-form-interesse').addEventListener('submit', function (e) {
    e.preventDefault()
    var erro = $('e1-interesse-erro')
    erro.classList.add('oculto')

    var corpo = estado.acesso ? { acesso: estado.acesso } : { session_token: estado.token }
    if (!estado.identificada) {
      corpo.firstName = $('e1-interesse-nome').value.trim()
      corpo.email = $('e1-interesse-email').value.trim()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(corpo.email)) {
        erro.textContent = 'Informe um e-mail válido.'
        erro.classList.remove('oculto')
        return
      }
    }

    var botao = $('e1-btn-interesse')
    botao.disabled = true
    post('/api/mapa/interesse', corpo)
      .then(function () {
        $('e1-form-interesse').classList.add('oculto')
        var ok = $('e1-interesse-ok')
        ok.textContent = 'Pronto, seu nome está na lista. Avisamos você por e-mail quando o Mapa abrir.'
        ok.classList.remove('oculto')
      })
      .catch(function (err) {
        botao.disabled = false
        erro.textContent = err.message || 'Não foi possível registrar agora. Tente de novo.'
        erro.classList.remove('oculto')
      })
  })

  function renderizarResultadoAntigo(r) {
    $('topo-tag').textContent = 'seu resultado'

    texto($('res-ola'), r.firstName ? r.firstName + ', aqui está o que suas respostas mostraram.' : 'Aqui está o que suas respostas mostraram.')
    texto($('res-dominante'), r.dominant.name)
    texto($('res-frase'), r.dominant.identityPhrase)

    texto($('res-dom-def'), r.dominant.fullDefinition)
    listaDe($('res-dom-caracts'), r.dominant.characteristics)

    texto($('res-secundario'), r.secondary.name)
    texto($('res-sec-frase'), r.secondary.identityPhrase)
    texto($('res-sec-def'), r.secondary.shortDefinition)

    texto($('res-comb-titulo'), r.combination.title)
    texto($('res-comb-resumo'), r.combination.summary)
    texto($('res-comb-modif'), r.combination.modifier)
    listaDe($('res-comb-caracts'), r.combination.characteristics)

    // 3 habilidades
    var hab = $('res-habilidades')
    hab.innerHTML = ''
    r.skills.forEach(function (s, i) {
      var c = document.createElement('div')
      c.className = 'cartao'
      c.innerHTML = '<div class="cartao__n">HABILIDADE ' + (i + 1) + '</div>'
      var h = document.createElement('h3')
      h.textContent = s.name
      var p = document.createElement('p')
      p.textContent = s.description
      c.appendChild(h)
      c.appendChild(p)
      hab.appendChild(c)
    })

    // 3 pontos fortes com bloqueio
    var fortes = $('res-fortes')
    fortes.innerHTML = ''
    r.strengths.forEach(function (s, i) {
      var c = document.createElement('div')
      c.className = 'cartao cartao--limao'
      c.innerHTML = '<div class="cartao__n">PONTO FORTE ' + (i + 1) + '</div>'
      var h = document.createElement('h3')
      h.textContent = s.title
      var p = document.createElement('p')
      p.textContent = s.description
      var bloq = document.createElement('div')
      bloq.className = 'bloqueio'
      var rot = document.createElement('strong')
      rot.textContent = 'Possível bloqueio'
      var bt = document.createElement('span')
      bt.textContent = s.blocker
      bloq.appendChild(rot)
      bloq.appendChild(bt)
      c.appendChild(h)
      c.appendChild(p)
      c.appendChild(bloq)
      fortes.appendChild(c)
    })

    // 3 aplicações
    var apps = $('res-aplicacoes')
    apps.innerHTML = ''
    r.applications.forEach(function (a) {
      var c = document.createElement('div')
      c.className = 'cartao'
      var h = document.createElement('h3')
      h.textContent = a.title
      var p = document.createElement('p')
      p.textContent = a.description
      c.appendChild(h)
      c.appendChild(p)

      // §29.9 — sinaliza quando a atividade é regulamentada ou exige formação.
      if (a.regulated) {
        var s1 = document.createElement('span')
        s1.className = 'selo'
        s1.textContent = 'atividade regulamentada'
        c.appendChild(s1)
      }
      if (a.requiresTraining) {
        var s2 = document.createElement('span')
        s2.className = 'selo'
        s2.textContent = 'exige formação específica'
        c.appendChild(s2)
      }
      apps.appendChild(c)
    })

    mostrarTela('tela-resultado')
  }

  // ------------------------------------------------------------------ erros

  $('btn-tentar').addEventListener('click', function () {
    window.location.reload()
  })

  $('btn-refazer').addEventListener('click', function () {
    try {
      sessionStorage.removeItem(CHAVE_TOKEN)
    } catch (_) {}
    window.location.href = '/quiz/'
  })

  // ------------------------------------- volta pelo link do e-mail

  /**
   * Quem clica no link do e-mail chega em /?acesso=CODIGO. Aqui o resultado
   * é carregado por esse código, sem depender da aba original.
   */
  function abrirPorLink(codigo) {
    estado.acesso = codigo
    // T01: o link do e-mail prova que o quiz é desta pessoa; a página de compra manda junto.
    try { if (codigo !== 'expirado') sessionStorage.setItem('hm_quiz_acesso', codigo) } catch (_) {}
    if (codigo === 'expirado') {
      falhar('Este link expirou. Refaça o quiz para gerar um resultado novo.')
      return true
    }

    api('/api/quiz/result?acesso=' + encodeURIComponent(codigo))
      .then(function (resultado) {
        // Empate antigo do quiz de escala: completa agora com a pergunta extra.
        if (resultado.status === 'technical_tie' && resultado.pode_desempatar) return finalizar([])
        if (resultado.status === 'technical_tie') {
          $('topo-tag').textContent = 'resultado'
          mostrarTela('tela-empate')
          return
        }
        renderizarResultado(resultado)
      })
      .catch(function () {
        falhar('Não foi possível abrir este resultado. O link pode ter expirado.')
      })

    return true
  }

  // ------------------------------------- retomada de uma sessão em andamento

  // Texto da tela inicial conforme a versão do resultado que está ligada.
  ;(function textoDoInicio() {
    api('/api/quiz/config')
      .then(function (c) {
        if (c.layout !== 'legacy') return
        texto($('inicio-calcula'), 'Identifica seu perfil dominante e o complementar, e como os dois se combinam.')
        texto($('inicio-recebe'), '3 habilidades da sua combinação, 3 pontos fortes com seus bloqueios e 3 caminhos de aplicação.')
      })
      .catch(function () {
        /* sem resposta: fica o texto do resultado novo */
      })
  })()

  ;(function retomar() {
    // Link pessoal: /resultado/jose-k7m2qa abre direto o resultado.
    var m = window.location.pathname.match(/^\/resultado\/([a-z0-9]{1,24}-(?:[a-z0-9]{6}|[a-z0-9]{12}))\/?$/)
    if (m) {
      carregando('Abrindo o resultado…')
      api('/api/resultado/' + m[1])
        .then(function (r) {
          // O próprio dono (mesmo navegador) continua vendo "Oi, você tirou...".
          try { if (localStorage.getItem(CHAVE_RESULTADO) === r.link) r.compartilhado = false } catch (_) {}
          renderizarResultado(r)
        })
        .catch(function () { falhar('Não encontramos este resultado. Confira se o link está completo.') })
      return
    }

    var acesso = new URLSearchParams(window.location.search).get('acesso')
    if (acesso && abrirPorLink(acesso)) return

    // Quem já fez o quiz neste navegador vê um atalho para o próprio resultado.
    try {
      var ultimo = localStorage.getItem(CHAVE_RESULTADO)
      if (ultimo && /^\/resultado\//.test(ultimo)) {
        $('link-meu-resultado').href = ultimo
        $('link-meu-resultado').classList.remove('oculto')
      }
    } catch (_) {}

    var salvo = null
    try {
      salvo = sessionStorage.getItem(CHAVE_TOKEN)
    } catch (_) {}
    if (!salvo) return

    api('/api/quiz/progress?token=' + encodeURIComponent(salvo))
      .then(function (p) {
        if (p.status === 'completed' || p.status === 'technical_tie') {
          estado.token = salvo
          return finalizar()
        }
        if (p.answered === 0) return

        estado.token = salvo
        estado.respostas = p.answers || {}
        return api('/api/quiz/questions').then(function (q) {
          estado.perguntas = q.questions
          // Volta para a primeira pergunta ainda sem resposta.
          var i = 0
          while (i < q.questions.length && estado.respostas[q.questions[i].question_id]) i++
          estado.indice = Math.min(i, q.questions.length - 1)
          $('topo-tag').textContent = 'quiz em andamento'
          mostrarTela('tela-quiz')
          renderizarPergunta()
        })
      })
      .catch(function () {
        /* token velho ou inválido: começa do início, sem alarde */
      })
  })()
})()
