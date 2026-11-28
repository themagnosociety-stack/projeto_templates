/* Caderno do produto pago: entrar, criar senha, painel, diagnóstico, Mapa e planos.
   Tudo vem do servidor (/api/conta e /api/caderno); nada fica guardado só no navegador. */
(function () {
  'use strict'

  var pag = document.getElementById('pagina')
  var cache = { perguntas: null, mapas: {} }
  var diag = null // diagnóstico em andamento: { id, pagina, respostas }

  // ---------------------------------------------------------------- utilidades

  function el(tag, attrs, filhos) {
    var e = document.createElement(tag)
    for (var k in attrs || {}) {
      if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) continue
      if (k === 'text') e.textContent = attrs[k]
      else if (k === 'onclick') e.onclick = attrs[k]
      else if (k === 'onsubmit') e.onsubmit = attrs[k]
      else e.setAttribute(k, attrs[k])
    }
    ;(filhos || []).forEach(function (f) {
      if (f) e.appendChild(typeof f === 'string' ? document.createTextNode(f) : f)
    })
    return e
  }
  /** Texto com um trecho marcado em limão (sem interpretar HTML). */
  function marcado(tag, antes, marca, depois, attrs) {
    return el(tag, attrs, [antes, el('span', { class: 'marca', text: marca }), depois || ''])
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

  function mostrar(aba, nos) {
    pag.innerHTML = ''
    nos.forEach(function (n) { if (n) pag.appendChild(n) })
    var abas = document.getElementById('abas')
    abas.innerHTML = ''
    ABAS.forEach(function (a, n) {
      abas.appendChild(el('div', { class: 'aba' + (n === aba ? ' ativa' : ''), style: 'background:' + a[1], text: a[0] }))
    })
  }

  function carregando() { mostrar(-1, [el('p', { class: 'carregando', text: 'um instante…' })]) }

  /** Erro de API: sem login vai para entrar; sem acesso mostra o aviso; o resto aparece na página. */
  function tratarErro(err) {
    if (err.status === 401) return ir('entrar')
    if (err.code === 'SEM_ACESSO') return telaSemAcesso()
    mostrar(-1, [
      el('h2', { text: 'Não deu certo agora' }),
      el('p', { text: err.message }),
      el('button', { class: 'btn', text: 'Tentar de novo', onclick: desenhar }),
    ])
  }

  function menu(logado) {
    document.getElementById('menu').classList.toggle('oculto', !logado)
  }

  var ABAS = [['Seu jeito', 'var(--aba1)'], ['O que sabe', 'var(--aba2)'], ['Sua vida', 'var(--aba3)'], ['O que quer', 'var(--aba4)'], ['Seu Mapa', 'var(--aba5)']]

  // ---------------------------------------------------------------- entrar, senha, compra

  function campo(rotulo, attrs) {
    return el('label', { class: 'campo' }, [el('span', { text: rotulo }), el('input', attrs)])
  }

  function telaEntrar(modo) {
    menu(false)
    var esqueci = modo === 'esqueci'
    var msg = el('p', { class: 'erro', role: 'alert' })
    var form = el('form', { novalidate: 'novalidate' }, [
      campo('Seu e-mail', { type: 'email', id: 'f-email', autocomplete: 'email', required: 'required' }),
      esqueci ? null : campo('Sua senha', { type: 'password', id: 'f-senha', autocomplete: 'current-password', required: 'required' }),
      el('button', { class: 'btn cheio', type: 'submit', text: esqueci ? 'Mandar o link' : 'Entrar' }),
    ])
    form.onsubmit = function (e) {
      e.preventDefault()
      msg.textContent = ''
      var botao = form.querySelector('button')
      botao.disabled = true
      var email = document.getElementById('f-email').value.trim()
      var pedido = esqueci
        ? api('POST', '/api/conta/esqueci', { email: email })
        : api('POST', '/api/conta/entrar', { email: email, senha: document.getElementById('f-senha').value })
      pedido.then(function (r) {
        if (esqueci) {
          form.replaceWith(el('p', { class: 'ok', role: 'status', text: r.mensagem }))
        } else {
          ir('painel')
        }
      }).catch(function (err) {
        botao.disabled = false
        msg.textContent = err.message
      })
    }
    mostrar(-1, [
      el('p', { class: 'capitulo', text: 'Mapa de Habilidades Monetizáveis' }),
      el('h1', { text: esqueci ? 'Esqueci minha senha' : 'Entrar no meu caderno' }),
      el('p', { class: 'dica', text: esqueci ? 'mandamos um link para criar uma senha nova' : 'use o e-mail da sua compra' }),
      form,
      msg,
      el('p', { style: 'margin-top:18px' }, [
        el('button', {
          class: 'link', type: 'button', text: esqueci ? 'Voltar para entrar' : 'Esqueci minha senha',
          onclick: function () { ir(esqueci ? 'entrar' : 'esqueci') },
        }),
      ]),
      esqueci ? el('p', { style: 'font-size:15px;color:var(--suave)', text: 'Comprou e ainda não criou sua senha? Use esta mesma opção: o link serve para criar a primeira senha.' }) : null,
    ])
    document.getElementById('f-email').focus()
  }

  /** Como a pessoa prefere ser chamada no painel. Opcional; dá para mudar depois. */
  var FORMAS = [
    ['feminino', 'No feminino', 'Olá, Ana Criadora.'],
    ['masculino', 'No masculino', 'Olá, Ana Criador.'],
    ['perfil', 'Não quero personalização', 'Olá, Ana. Seu lado Criador.'],
  ]
  function escolhaForma(atual, aoEscolher) {
    var caixa = el('div', { class: 'opcoes', role: 'radiogroup', 'aria-label': 'Como você prefere que a gente te chame?' })
    FORMAS.forEach(function (f) {
      var marcada = atual === f[0]
      var item = el('div', { class: 'opcao radio' + (marcada ? ' marcada' : ''), role: 'radio', 'aria-checked': String(marcada), tabindex: '0' },
        [el('span', { class: 'caixa', 'aria-hidden': 'true' }), el('span', {}, [el('strong', { text: f[1] }), el('br'), el('span', { style: 'font-size:14px;color:var(--suave)', text: 'ex.: ' + f[2] })])])
      item.onclick = function () { aoEscolher(f[0]) }
      item.onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); aoEscolher(f[0]) } }
      caixa.appendChild(item)
    })
    return caixa
  }

  function telaSenha(token) {
    menu(false)
    var msg = el('p', { class: 'erro', role: 'alert' })
    var form = el('form', { novalidate: 'novalidate' }, [
      campo('Crie uma senha (pelo menos 8 caracteres)', { type: 'password', id: 'f-s1', autocomplete: 'new-password', minlength: '8' }),
      campo('Repita a senha', { type: 'password', id: 'f-s2', autocomplete: 'new-password', minlength: '8' }),
      el('p', { class: 'bloco-titulo', text: 'Como você prefere que a gente te chame?' }),
      el('div', { id: 'f-forma' }),
      el('p', { style: 'font-size:14px;color:var(--suave)', text: 'É opcional e dá para mudar depois, no painel.' }),
      el('button', { class: 'btn cheio', type: 'submit', text: 'Salvar senha e entrar' }),
    ])
    var forma = null
    function desenharForma() {
      var alvo = form.querySelector('#f-forma'); alvo.innerHTML = ''
      alvo.appendChild(escolhaForma(forma, function (f) { forma = f; desenharForma() }))
    }
    desenharForma()
    form.onsubmit = function (e) {
      e.preventDefault()
      var s1 = document.getElementById('f-s1').value
      var s2 = document.getElementById('f-s2').value
      msg.textContent = ''
      if (s1.length < 8) { msg.textContent = 'A senha precisa ter pelo menos 8 caracteres.'; return }
      if (s1 !== s2) { msg.textContent = 'As duas senhas não estão iguais.'; return }
      var botao = form.querySelector('button')
      botao.disabled = true
      api('POST', '/api/conta/senha', { token: token, senha: s1, forma: forma })
        .then(function () {
          history.replaceState(null, '', location.pathname + '#painel') // o link não fica no histórico
          desenhar()
        })
        .catch(function (err) {
          botao.disabled = false
          msg.textContent = err.message
        })
    }
    mostrar(-1, [
      el('p', { class: 'capitulo', text: 'Mapa de Habilidades Monetizáveis' }),
      el('h1', { text: 'Crie sua senha' }),
      el('p', { class: 'dica', text: 'é com ela e com o seu e-mail que você entra no caderno' }),
      form,
      msg,
    ])
    document.getElementById('f-s1').focus()
  }

  /** Volta do Mercado Pago. Mostra o status; quem libera é o aviso do Mercado Pago, não esta página. */
  function telaCompra(ref, tentativa) {
    menu(false)
    api('GET', '/api/mapa/compra/' + encodeURIComponent(ref)).then(function (r) {
      if (r.status === 'approved') {
        return mostrar(-1, [
          el('div', { class: 'carimbo', style: 'position:static;margin:0 0 18px auto', text: 'pago!' }),
          marcado('h1', 'Pagamento ', 'confirmado', '.'),
          el('p', { text: 'Enviamos para o seu e-mail o link para criar sua senha. Ele chega em alguns minutos; confira também a caixa de spam e de promoções.' }),
          el('p', { text: 'Depois de criar a senha, é só entrar e começar o diagnóstico.' }),
          el('button', { class: 'btn cheio', text: 'Já criei minha senha: entrar', onclick: function () { ir('entrar') } }),
          el('button', { class: 'btn vazado cheio', text: 'O e-mail não chegou', onclick: function () { ir('esqueci') } }),
        ])
      }
      if (r.status === 'rejected') {
        return mostrar(-1, [
          el('h1', { text: 'O pagamento não foi aprovado' }),
          el('p', { text: 'Nenhum valor foi cobrado. Você pode tentar de novo, com outro cartão ou pelo Pix.' }),
          el('a', { class: 'btn cheio', href: '/', text: 'Voltar ao site' }),
        ])
      }
      // Ainda sem resposta do Mercado Pago (ou Pix/boleto em processamento): espera um pouco.
      var n = tentativa || 0
      mostrar(-1, [
        el('h1', { text: 'Estamos confirmando seu pagamento' }),
        el('p', { class: 'dica', text: n < 20 ? 'isso costuma levar alguns segundos…' : 'está demorando mais que o normal' }),
        el('p', { text: 'Assim que o Mercado Pago confirmar, enviamos para o seu e-mail o link para criar sua senha. Se você pagou por Pix ou boleto, a confirmação pode levar mais tempo. Pode fechar esta página: o e-mail chega do mesmo jeito.' }),
      ])
      if (n < 40) setTimeout(function () { telaCompra(ref, n + 1) }, 3000)
    }).catch(function () {
      mostrar(-1, [el('h1', { text: 'Compra não encontrada' }), el('a', { class: 'btn', href: '/', text: 'Voltar ao site' })])
    })
  }

  function telaSemAcesso() {
    menu(true)
    mostrar(-1, [
      el('h1', { text: 'Seu acesso não está ativo' }),
      el('p', { text: 'O acesso ao Mapa dura 12 meses a partir do pagamento. Se você acabou de pagar, espere alguns minutos e entre de novo.' }),
      el('a', { class: 'btn cheio', href: '/', text: 'Ir para o site' }),
    ])
  }

  // ---------------------------------------------------------------- painel

  function telaPainel() {
    carregando()
    var vez = 0
    try { vez = Number(localStorage.getItem('hm_painel_vez') || 0) + 1; localStorage.setItem('hm_painel_vez', String(vez)) } catch (e) { vez = Math.floor(Math.random() * 2) }
    api('GET', '/api/caderno/painel?vez=' + vez).then(function (p) {
      menu(true)
      var L = [
        el('p', { class: 'capitulo', text: 'Seu painel' }),
        el('h1', {}, [p.saudacao.antes, p.saudacao.grifo ? el('span', { class: 'marca', text: p.saudacao.grifo }) : null, p.saudacao.depois]),
        el('p', { class: 'dica', text: 'seu Mapa e seus planos ficam guardados aqui' }),
      ]
      var atual = p.mapas[0]
      if (p.rascunho || !atual) {
        L.push(el('span', { class: 'etiqueta', text: 'Diagnóstico' }))
        L.push(el('div', { class: 'ficha' }, [
          el('h3', { text: p.rascunho ? 'Seu diagnóstico está pela metade' : 'Seu diagnóstico está esperando por você' }),
          el('p', { text: 'Leva uns 10 minutos. Suas respostas ficam salvas a cada página.' }),
          el('button', { class: 'btn cheio', text: p.rascunho ? 'Continuar de onde parei' : 'Começar o diagnóstico', onclick: function () { ir('diagnostico') } }),
        ]))
      }
      if (atual) {
        L.push(el('span', { class: 'etiqueta', text: 'Meu Mapa' }))
        L.push(el('div', { class: 'ficha' }, [
          el('div', { class: 'carimbo', text: 'mapa pronto' }),
          el('p', { class: 'capitulo', text: 'A renda que mais combina com você agora' }),
          el('h2', { text: atual.primeira || 'Seu Mapa', style: 'max-width:80%' }),
          el('div', { class: 'pilulas' }, [
            el('span', { text: atual.n_prioritarias + ' prioritárias' }),
            el('span', { text: atual.n_outras + ' outras' }),
            el('span', { text: 'Feito em ' + dataBr(atual.feito_em) }),
          ]),
          el('button', { class: 'btn cheio', text: 'Consultar meu Mapa', onclick: function () { ir('mapa/' + atual.id) } }),
          p.rascunho ? null : el('div', { class: 'botoes' }, [
            el('button', {
              class: 'btn vazado', text: 'Refazer o diagnóstico', onclick: function () {
                if (confirm('Você vai responder o diagnóstico de novo. O Mapa de hoje continua guardado aqui no painel.')) ir('diagnostico')
              },
            }),
            p.mapas[1]
              ? el('button', { class: 'btn vazado', text: 'Ver o Mapa de ' + dataBr(p.mapas[1].feito_em), onclick: function () { ir('mapa/' + p.mapas[1].id) } })
              : null,
          ]),
        ]))
        L.push(el('span', { class: 'etiqueta', text: 'Meu plano de 30 dias' }))
        var ativo = atual.plano_ativo
        if (ativo) {
          L.push(el('div', { class: 'ficha' }, [
            el('h3', { text: ativo.titulo }),
            barra(ativo.feitas, ativo.total),
            el('p', { text: ativo.feitas + ' de ' + ativo.total + ' tarefas feitas', style: 'font-size:14px;color:var(--suave)' }),
            el('button', { class: 'btn cheio', text: 'Continuar meu plano', onclick: function () { ir('plano/' + atual.id + '/' + ativo.id) } }),
          ]))
        } else {
          L.push(el('div', { class: 'ficha' }, [
            el('p', { text: 'Você ainda não começou um plano. Abra o seu Mapa e escolha uma renda para testar por 30 dias.' }),
            el('button', { class: 'btn cheio', text: 'Escolher uma renda', onclick: function () { ir('mapa/' + atual.id) } }),
          ]))
        }
        if (p.mapas.length > 2) {
          L.push(el('p', { class: 'bloco-titulo', text: 'Mapas anteriores' }))
          L.push(el('ul', { class: 'lista-simples mapas-antigos' }, p.mapas.slice(1).map(function (m) {
            return el('li', {}, [
              el('span', { text: dataBr(m.feito_em) + (m.primeira ? ' · ' + m.primeira : '') }),
              el('button', { class: 'link', text: 'abrir', onclick: function () { ir('mapa/' + m.id) } }),
            ])
          })))
        }
      }
      L.push(el('p', { style: 'font-size:14px;color:var(--suave);margin-top:24px', text: 'Seu acesso vai até ' + dataBr(p.acesso_ate) + '.' }))
      var trocar = el('div', { class: 'oculto' })
      L.push(el('p', { style: 'font-size:14px' }, [el('button', { class: 'link', text: 'Mudar como a gente te chama', onclick: function () { trocar.classList.toggle('oculto') } })]))
      trocar.appendChild(escolhaForma(p.forma_tratamento, function (f) {
        api('PUT', '/api/conta/tratamento', { forma: f }).then(telaPainel).catch(tratarErro)
      }))
      L.push(trocar)
      mostrar(-1, L)
    }).catch(tratarErro)
  }

  function barra(feitas, total) {
    return el('div', { class: 'barra' }, [el('div', { style: 'width:' + (total ? Math.round((100 * feitas) / total) : 0) + '%' })])
  }

  // ---------------------------------------------------------------- diagnóstico

  function opcoes(campo, lista, multipla) {
    // lista: [[valor, texto], ...]
    var caixa = el('div', { class: 'opcoes', role: multipla ? 'group' : 'radiogroup' })
    lista.forEach(function (o) {
      var valor = o[0]
      var marcada = multipla ? (diag.respostas[campo] || []).indexOf(valor) >= 0 : diag.respostas[campo] === valor
      var alternar = function () {
        if (multipla) {
          var sel = (diag.respostas[campo] = (diag.respostas[campo] || []).slice())
          var i = sel.indexOf(valor)
          if (i >= 0) sel.splice(i, 1)
          else sel.push(valor)
        } else {
          diag.respostas[campo] = valor
        }
        telaDiagnostico()
        var foco = pag.querySelector('[data-campo="' + campo + '"][data-valor="' + String(valor) + '"]')
        if (foco) foco.focus()
      }
      var item = el('div', {
        class: 'opcao' + (multipla ? '' : ' radio') + (marcada ? ' marcada' : ''),
        role: multipla ? 'checkbox' : 'radio',
        'aria-checked': String(marcada),
        tabindex: '0',
        'data-campo': campo,
        'data-valor': String(valor),
        onclick: alternar,
      }, [el('span', { class: 'caixa', 'aria-hidden': 'true' }), el('span', { text: o[1] })])
      item.onkeydown = function (e) {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); alternar() }
      }
      caixa.appendChild(item)
    })
    return caixa
  }

  function vinte() {
    return Object.keys(cache.perguntas.opcoes).map(function (k) { return [Number(k), cache.perguntas.opcoes[k]] })
  }
  function q4(de, ate) {
    var l = []
    for (var i = de; i <= ate; i++) l.push([i, cache.perguntas.q4[String(i)].texto])
    return l
  }

  /** Páginas do diagnóstico. `campos`: o que a página responde; `obrigatorias`: o que precisa ter resposta para seguir. */
  var PAGINAS = [
    { aba: -1, campos: [], corpo: function () {
      return [
        el('p', { class: 'capitulo', text: 'Mapa de Habilidades Monetizáveis' }),
        marcado('h1', 'Meu caderno de ', 'renda extra'),
        el('p', { class: 'dica', text: 'leva uns 10 minutos — dá para parar e voltar depois' }),
        el('p', { text: 'Aqui você responde, com calma, sobre o que já faz bem, o que te cansa e como está a sua vida hoje. No fim, recebe as rendas que mais combinam com você e um plano de 30 dias para testar uma delas.' }),
        el('p', { text: 'Não existe resposta certa. Marque o que é verdade hoje. Suas respostas ficam salvas a cada página.' }),
      ]
    } },
    { aba: 0, campos: ['pedem'], corpo: function () {
      return [el('p', { class: 'capitulo', text: 'Parte 1 · Seu jeito' }), el('h2', { text: 'O que as pessoas costumam te pedir ajuda?' }), el('p', { class: 'dica', text: 'pode marcar várias' }), opcoes('pedem', vinte(), true)]
    } },
    { aba: 0, campos: ['facil'], corpo: function () {
      return [el('p', { class: 'capitulo', text: 'Parte 1 · Seu jeito' }), el('h2', { text: 'O que você faz com facilidade?' }), el('p', { class: 'dica', text: 'aquilo que sai sem esforço' }), opcoes('facil', vinte(), true)]
    } },
    { aba: 0, campos: ['cansa'], corpo: function () {
      return [el('p', { class: 'capitulo', text: 'Parte 1 · Seu jeito' }), el('h2', { text: 'O que te cansa, mesmo quando você faz bem?' }), el('p', { class: 'dica', text: 'pode marcar várias, ou nenhuma' }), opcoes('cansa', vinte(), true)]
    } },
    { aba: 1, campos: ['sabe_usar'], corpo: function () {
      var L = [el('p', { class: 'capitulo', text: 'Parte 2 · O que você já sabe fazer' }), el('h2', { text: 'O que você já sabe usar ou fazer?' }), el('p', { class: 'dica', text: 'pode marcar várias' })]
      cache.perguntas.blocos_q4.forEach(function (b) {
        L.push(el('p', { class: 'bloco-titulo', text: b[0] }))
        L.push(opcoes('sabe_usar', q4(b[1], b[2]), true))
      })
      return L
    } },
    { aba: 1, campos: ['ja_recebeu'], corpo: function () {
      var marcadas = (diag.respostas.sabe_usar || []).slice().sort(function (a, b) { return a - b })
      var L = [el('p', { class: 'capitulo', text: 'Parte 2 · O que você já sabe fazer' }), el('h2', { text: 'Alguma dessas coisas você já fez em troca de dinheiro?' })]
      if (!marcadas.length) {
        L.push(el('p', { class: 'dica', text: 'você não marcou nada na página anterior, então pode seguir' }))
        return L
      }
      L.push(el('p', { class: 'dica', text: 'mesmo que tenha sido uma vez só' }))
      L.push(opcoes('ja_recebeu', marcadas.map(function (i) { return [i, cache.perguntas.q4[String(i)].texto] }), true))
      return L
    } },
    { aba: 2, campos: ['horas', 'horario_fixo'], obrigatorias: ['horas', 'horario_fixo'], corpo: function () {
      return [
        el('p', { class: 'capitulo', text: 'Parte 3 · Sua vida hoje' }),
        el('h2', { text: 'Quantas horas por semana você teria para isso?' }), opcoes('horas', cache.perguntas.horas, false),
        el('h2', { text: 'Você consegue reservar o mesmo horário todos os dias, por exemplo das 9h às 12h?', style: 'margin-top:26px' }),
        opcoes('horario_fixo', cache.perguntas.horario_fixo, false),
      ]
    } },
    { aba: 2, campos: ['investimento', 'aparelho'], obrigatorias: ['investimento', 'aparelho'], corpo: function () {
      return [
        el('p', { class: 'capitulo', text: 'Parte 3 · Sua vida hoje' }),
        el('h2', { text: 'Quanto você poderia investir para começar?' }), opcoes('investimento', cache.perguntas.investimento, false),
        el('h2', { text: 'Você tem computador ou notebook?', style: 'margin-top:26px' }), opcoes('aparelho', cache.perguntas.aparelho, false),
      ]
    } },
    { aba: 3, campos: ['a_vontade'], corpo: function () {
      return [el('p', { class: 'capitulo', text: 'Parte 4 · O que você quer' }), el('h2', { text: 'Com o que você se sente à vontade?' }), el('p', { class: 'dica', text: 'pode marcar várias' }), opcoes('a_vontade', cache.perguntas.a_vontade, true)]
    } },
    { aba: 3, campos: ['formato'], obrigatorias: ['formato'], corpo: function () {
      return [el('p', { class: 'capitulo', text: 'Parte 4 · O que você quer' }), el('h2', { text: 'Como você prefere trabalhar?' }), opcoes('formato', cache.perguntas.formato, false)]
    } },
  ]

  /** Respostas que valem para a página atual: ja_recebeu só com o que foi marcado na pergunta 4. */
  function respostasLimpas() {
    var r = {}
    for (var k in diag.respostas) r[k] = diag.respostas[k]
    if (r.ja_recebeu) {
      var sabe = r.sabe_usar || []
      r.ja_recebeu = r.ja_recebeu.filter(function (x) { return sabe.indexOf(x) >= 0 })
    }
    return r
  }

  function iniciarDiagnostico() {
    carregando()
    var perguntas = cache.perguntas ? Promise.resolve(cache.perguntas) : api('GET', '/api/caderno/diagnostico/perguntas')
    perguntas.then(function (q) {
      cache.perguntas = q
      return api('POST', '/api/caderno/diagnostico', {})
    }).then(function (novo) {
      return api('GET', '/api/caderno/diagnostico/' + novo.id)
    }).then(function (d) {
      diag = { id: d.id, pagina: Math.min(d.pagina, PAGINAS.length - 1), respostas: d.respostas || {} }
      menu(true)
      telaDiagnostico()
    }).catch(tratarErro)
  }

  function telaDiagnostico() {
    var p = PAGINAS[diag.pagina]
    var L = p.corpo()
    var ultima = diag.pagina === PAGINAS.length - 1
    var aviso = el('p', { class: 'erro', role: 'alert' })
    L.push(aviso)
    var voltar = el('button', { class: 'btn vazado', text: diag.pagina === 0 ? 'Painel' : 'Voltar' })
    var seguir = el('button', { class: 'btn', text: ultima ? 'Ver meu Mapa' : 'Continuar' })
    voltar.onclick = function () {
      if (diag.pagina === 0) return ir('painel')
      diag.pagina--
      salvarRascunho()
      telaDiagnostico()
      scrollTo(0, 0)
    }
    seguir.onclick = function () {
      var falta = (p.obrigatorias || []).filter(function (c) { return diag.respostas[c] === undefined })
      if (falta.length) { aviso.textContent = 'Escolha uma resposta para seguir.'; return }
      // Pergunta de várias respostas visitada e deixada em branco vale como "nenhuma".
      p.campos.forEach(function (c) { if (diag.respostas[c] === undefined && !(p.obrigatorias || []).length) diag.respostas[c] = [] })
      if (!ultima) {
        diag.pagina++
        salvarRascunho()
        telaDiagnostico()
        scrollTo(0, 0)
        return
      }
      seguir.disabled = true
      seguir.textContent = 'Montando seu Mapa…'
      api('POST', '/api/caderno/diagnostico/' + diag.id + '/concluir', { respostas: respostasLimpas() })
        .then(function (r) {
          var id = diag.id
          diag = null
          ir('mapa/' + (r.id || id))
        })
        .catch(function (err) {
          seguir.disabled = false
          seguir.textContent = 'Ver meu Mapa'
          aviso.textContent = err.code === 'INCOMPLETO' ? 'Falta responder alguma pergunta. Volte as páginas e confira.' : err.message
        })
    }
    L.push(el('div', { class: 'rodape' }, [voltar, el('span', { class: 'numero', text: 'página ' + (diag.pagina + 1) + ' de ' + PAGINAS.length }), seguir]))
    mostrar(p.aba, L)
  }

  function salvarRascunho() {
    api('PUT', '/api/caderno/diagnostico/' + diag.id, { respostas: respostasLimpas(), pagina: diag.pagina }).catch(function (err) {
      if (err.status === 401) ir('entrar')
    })
  }

  // ---------------------------------------------------------------- Mapa e planos

  function carregarMapa(id) {
    if (cache.mapas[id]) return Promise.resolve(cache.mapas[id])
    return api('GET', '/api/caderno/mapa/' + encodeURIComponent(id)).then(function (m) {
      cache.mapas[id] = m
      return m
    })
  }

  function totalDe(c) {
    return c.plano.etapas.reduce(function (n, e) { return n + e.tarefas.length }, 0)
  }

  function notaPrioritaria(m, c, n) {
    var feitas = (m.progresso[c.id] || []).length
    return el('section', { class: 'nota' }, [
      el('div', { class: 'fita', 'aria-hidden': 'true' }),
      el('span', { class: 'num', text: String(n) }),
      el('h3', { text: c.titulo }),
      el('p', { text: c.entrega }),
      c.motivos.length ? el('div', { class: 'porque' }, [el('span', { text: 'Por que está aqui:' }), el('ul', {}, c.motivos.map(function (t) { return el('li', { text: t }) }))]) : null,
      el('p', {}, [el('strong', { text: 'Pedido típico: ' }), '“' + c.pedido + '”']),
      el('div', { class: 'cond', text: c.condicao }),
      c.avisos.length ? el('div', { class: 'aviso', text: c.avisos.join(' · ') }) : null,
      el('button', {
        class: 'btn cheio so-tela',
        text: feitas ? 'Continuar meu plano de 30 dias (' + feitas + ' de ' + totalDe(c) + ')' : 'Ver o plano de 30 dias',
        onclick: function () { ir('plano/' + m.id + '/' + c.id) },
      }),
    ])
  }

  function telaMapa(id) {
    carregando()
    carregarMapa(id).then(function (m) {
      menu(true)
      var s = m.mapa
      var L = [
        el('p', { class: 'capitulo', text: 'Seu Mapa · feito em ' + dataBr(m.feito_em) }),
        el('h1', {}, [m.nome ? m.nome + ',' : '', m.nome ? el('br') : null, 'seu ', el('span', { class: 'marca', text: 'Mapa' }), ' ficou pronto.']),
        el('button', { class: 'btn vazado cheio so-tela', text: 'Salvar em PDF', onclick: function () { print() } }),
      ]
      if (s.prioritarias.length) {
        L.push(el('p', { class: 'dica', style: 'margin-top:22px', text: s.prioritarias.length === 1 ? 'esta é a que mais combina com você agora' : 'estas ' + s.prioritarias.length + ' são as que mais combinam com você agora' }))
      }
      if (s.aviso) L.push(el('p', { class: 'recado', text: s.aviso }))
      s.prioritarias.forEach(function (c, n) { L.push(notaPrioritaria(m, c, n + 1)) })
      if (s.fortes.length) {
        L.push(el('h2', { text: 'Também combinam com você', style: 'margin-top:30px' }))
        s.fortes.forEach(function (c) {
          L.push(el('div', { class: 'linha-forte' }, [
            el('div', {}, [el('h3', { text: c.titulo }), el('div', { text: c.entrega, style: 'font-size:15px' })]),
            el('button', { class: 'btn vazado so-tela', text: 'Ver plano', onclick: function () { ir('plano/' + m.id + '/' + c.id) } }),
          ]))
        })
      }
      if (s.adicionais.length) {
        L.push(el('p', { class: 'bloco-titulo', text: 'Para guardar para depois' }))
        L.push(el('ul', { class: 'lista-simples' }, s.adicionais.map(function (c) {
          return el('li', { text: c.titulo + (c.avisos.length ? ' — ' + c.avisos.join('; ') : '') })
        })))
      }
      if (s.bonus.length) {
        L.push(el('p', { class: 'bloco-titulo', text: 'Se você também puder atender presencialmente' }))
        L.push(el('ul', { class: 'lista-simples' }, s.bonus.map(function (c) { return el('li', { text: c.titulo }) })))
      }
      if (!s.prioritarias.length && !s.fortes.length) {
        L.push(el('p', { class: 'recado', text: 'Com as respostas de hoje, poucas rendas combinaram com você. Isso costuma acontecer quando sobra pouco tempo ou quando quase nada foi marcado em "faço com facilidade". Você pode refazer o diagnóstico pelo painel quando quiser.' }))
      }
      L.push(el('div', { class: 'rodape' }, [el('button', { class: 'btn vazado', text: 'Ir para o painel', onclick: function () { ir('painel') } })]))
      mostrar(4, L)
    }).catch(tratarErro)
  }

  function telaPlano(id, renda) {
    carregando()
    carregarMapa(id).then(function (m) {
      menu(true)
      desenharPlano(m, id, renda)
    }).catch(tratarErro)
  }

  function desenharPlano(m, id, renda) {
      var c = m.mapa.prioritarias.concat(m.mapa.fortes).filter(function (x) { return x.id === renda })[0]
      if (!c) return ir('mapa/' + id)
      var feitas = (m.progresso[c.id] || []).slice()
      var total = totalDe(c)
      var L = [
        el('p', { class: 'capitulo', text: 'Seu plano de 30 dias' }),
        el('h2', { text: c.titulo }),
        el('p', { class: 'dica', text: 'faça cada tarefa quando der, dentro dos dias da etapa' }),
        barra(feitas.length, total),
        el('p', { text: feitas.length + ' de ' + total + ' tarefas feitas', style: 'font-size:14px;color:var(--suave)' }),
        el('button', { class: 'btn vazado cheio so-tela', text: 'Salvar em PDF', onclick: function () { print() } }),
      ]
      var k = 0
      c.plano.etapas.forEach(function (e) {
        L.push(el('div', { class: 'etapa' }, [el('h3', { text: e.nome }), el('span', { class: 'dias', text: 'dias ' + e.dias })]))
        e.tarefas.forEach(function (t) {
          var n = k++
          var feita = feitas.indexOf(n) >= 0
          var alternar = function () {
            var i = feitas.indexOf(n)
            if (i >= 0) feitas.splice(i, 1)
            else feitas.push(n)
            m.progresso[c.id] = feitas.slice()
            m.plano_ativo = c.id
            desenharPlano(m, id, renda)
            api('PUT', '/api/caderno/mapa/' + m.id + '/plano/' + c.id, { feitas: feitas }).catch(tratarErro)
          }
          var item = el('div', { class: 'tarefa' + (feita ? ' feita' : ''), role: 'checkbox', 'aria-checked': String(feita), tabindex: '0', onclick: alternar },
            [el('span', { class: 'caixa', 'aria-hidden': 'true' }), el('span', { text: t })])
          item.onkeydown = function (ev) { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); alternar() } }
          L.push(item)
        })
      })
      L.push(el('p', { class: 'bloco-titulo', text: 'No fim dos 30 dias, responda' }))
      L.push(el('ul', { class: 'lista-simples' }, c.plano.avaliacao.map(function (q) { return el('li', { text: q }) })))
      L.push(el('p', { class: 'bloco-titulo', text: 'E escolha um caminho' }))
      L.push(el('ul', { class: 'lista-simples' }, c.plano.saidas.map(function (q) { return el('li', { text: q }) })))
      L.push(el('p', { class: 'recado', style: 'margin-top:14px', text: c.plano.medida_de_sucesso }))
      L.push(el('div', { class: 'rodape' }, [
        el('button', { class: 'btn vazado', text: 'Voltar ao Mapa', onclick: function () { ir('mapa/' + id) } }),
        el('button', { class: 'btn', text: 'Painel', onclick: function () { ir('painel') } }),
      ]))
      var y = scrollY
      mostrar(4, L)
      scrollTo(0, y)
  }

  // ---------------------------------------------------------------- rotas

  document.getElementById('m-sair').onclick = function () {
    api('POST', '/api/conta/sair', {}).then(function () { cache.mapas = {}; ir('entrar') }).catch(function () { ir('entrar') })
  }

  function desenhar() {
    var compra = new URLSearchParams(location.search).get('compra')
    var rota = (location.hash || '#painel').slice(1)
    if (compra && /^[0-9a-f]{32}$/.test(compra) && (!location.hash || rota === 'obrigado')) return telaCompra(compra)
    var partes = rota.split('/')
    if (partes[0] === 'entrar') return telaEntrar('entrar')
    if (partes[0] === 'esqueci') return telaEntrar('esqueci')
    if (partes[0] === 'senha' && /^[0-9a-f]{64}$/.test(partes[1] || '')) return telaSenha(partes[1])
    if (partes[0] === 'diagnostico') return diag ? telaDiagnostico() : iniciarDiagnostico()
    if (partes[0] === 'mapa' && partes[1]) return telaMapa(partes[1])
    if (partes[0] === 'plano' && partes[1] && partes[2]) return telaPlano(partes[1], partes[2])
    telaPainel()
  }

  window.addEventListener('hashchange', function () {
    if (!/^#diagnostico/.test(location.hash)) diag = null
    desenhar()
    scrollTo(0, 0)
  })
  desenhar()
})()
