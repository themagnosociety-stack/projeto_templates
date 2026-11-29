/* Página inicial: pergunta de exemplo, os 7 perfis e o preço do Mapa (se as vendas estiverem abertas). */
(function () {
  'use strict'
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
  var CORES = { EST: 'var(--ceu)', CRI: 'var(--lavanda)', COM: 'var(--pessego)', REA: 'var(--salvia)', CMD: '#f6d2ec', PIO: 'var(--verde)', SOL: '#eef6c4' }
  var PADRAO = [
    { code: 'EST', nome: 'Estrategista' }, { code: 'CRI', nome: 'Criador' }, { code: 'COM', nome: 'Comunicador' }, { code: 'REA', nome: 'Realizador' },
    { code: 'CMD', nome: 'Comandante' }, { code: 'PIO', nome: 'Pioneiro' }, { code: 'SOL', nome: 'Solucionador' },
  ]

  function el(tag, cls, texto) { var e = document.createElement(tag); if (cls) e.className = cls; if (texto) e.textContent = texto; return e }

  function perfis(lista) {
    var g = document.getElementById('perfis-grade'); g.innerHTML = ''
    lista.forEach(function (p) {
      var c = el('article', 'perfil-home'); c.style.background = CORES[p.code] || 'var(--cartao)'
      if (ILU[p.nome]) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 240 118'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ILU[p.nome]; c.appendChild(s) }
      c.appendChild(el('h3', null, p.nome))
      if (p.frase) c.appendChild(el('p', null, p.frase))
      if (p.definicao) c.appendChild(el('p', 'def', p.definicao))
      g.appendChild(c)
    })
    var cta = el('article', 'perfil-home perfil-cta')
    cta.appendChild(el('h3', null, 'E você, qual é?'))
    cta.appendChild(el('p', null, 'Descubra o seu perfil principal e o secundário em uns 7 minutos.'))
    var a = el('a', 'btn btn--limao', 'Fazer o quiz'); a.href = '/quiz/'; cta.appendChild(a)
    g.appendChild(cta)
  }
  perfis(PADRAO)
  fetch('/api/perfis').then(function (r) { return r.ok ? r.json() : null }).then(function (d) { if (d && d.perfis && d.perfis.length) perfis(d.perfis) }).catch(function () {})

  // pergunta de exemplo: qualquer resposta mostra o convite para o quiz
  var ops = document.getElementById('amostra-ops')
  Array.prototype.forEach.call(ops.querySelectorAll('button'), function (b) {
    b.setAttribute('aria-pressed', 'false')
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(ops.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)) })
      document.getElementById('amostra-fim').classList.remove('oculto')
    })
  })

  // preço do Mapa, só quando as vendas estiverem abertas
  fetch('/api/mapa/oferta').then(function (r) { return r.ok ? r.json() : null }).then(function (o) {
    var p = document.getElementById('mapa-preco')
    if (o && o.vendas) p.textContent = o.preco + ' · pagamento único'
    else p.textContent = 'Vendas abrem em breve'
  }).catch(function () {})
})()
