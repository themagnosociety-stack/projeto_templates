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
        if (!r.ok) throw new Error(corpo.error || 'Erro inesperado.')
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

    var params = new URLSearchParams(window.location.search)
    dados.utm_source = params.get('utm_source') || null
    dados.utm_medium = params.get('utm_medium') || null
    dados.utm_campaign = params.get('utm_campaign') || null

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

  function renderizarPergunta() {
    var q = estado.perguntas[estado.indice]
    var total = estado.perguntas.length
    var numero = estado.indice + 1

    texto($('contador'), 'Pergunta ' + numero + ' de ' + total)
    $('pct').textContent = Math.round((numero / total) * 100) + '%'
    $('barra').style.width = (numero / total) * 100 + '%'
    texto($('texto-pergunta'), q.text)

    var caixa = $('opcoes')
    caixa.innerHTML = ''

    q.options.forEach(function (opcao) {
      var botao = document.createElement('button')
      botao.type = 'button'
      botao.className = 'opcao'
      botao.setAttribute('aria-pressed', estado.respostas[q.question_id] === opcao.option_id)

      var letra = document.createElement('span')
      letra.className = 'opcao__letra'
      letra.textContent = opcao.key

      var frase = document.createElement('span')
      frase.textContent = opcao.text

      botao.appendChild(letra)
      botao.appendChild(frase)
      botao.addEventListener('click', function () {
        selecionar(q.question_id, opcao.option_id)
      })
      caixa.appendChild(botao)
    })

    $('btn-voltar').disabled = estado.indice === 0
    $('btn-avancar').disabled = !estado.respostas[q.question_id]
    $('btn-avancar').textContent = numero === total ? 'Ver meu resultado' : 'Avançar'
  }

  function selecionar(questionId, optionId) {
    estado.respostas[questionId] = optionId
    renderizarPergunta()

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

  $('btn-avancar').addEventListener('click', function () {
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
  })

  // -------------------------------------------------------------- resultado

  function finalizar() {
    carregando('Calculando seu resultado…')

    post('/api/quiz/finalize', { session_token: estado.token })
      .then(function (r) {
        if (r.status === 'technical_tie') {
          $('topo-tag').textContent = 'resultado'
          mostrarTela('tela-empate')
          return null
        }
        return api('/api/quiz/result?token=' + encodeURIComponent(estado.token))
      })
      .then(function (resultado) {
        if (!resultado) return
        if (resultado.status === 'technical_tie') {
          mostrarTela('tela-empate')
          return
        }
        renderizarResultado(resultado)
      })
      .catch(function (e) {
        falhar(e.message)
      })
  }

  function renderizarResultado(r) {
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
    window.location.href = '/'
  })

  // ------------------------------------- volta pelo link do e-mail

  /**
   * Quem clica no link do e-mail chega em /?acesso=CODIGO. Aqui o resultado
   * é carregado por esse código, sem depender da aba original.
   */
  function abrirPorLink(codigo) {
    if (codigo === 'expirado') {
      falhar('Este link expirou. Refaça o quiz para gerar um resultado novo.')
      return true
    }

    api('/api/quiz/result?acesso=' + encodeURIComponent(codigo))
      .then(function (resultado) {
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

  ;(function retomar() {
    var acesso = new URLSearchParams(window.location.search).get('acesso')
    if (acesso && abrirPorLink(acesso)) return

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
