/* Página de compra do Mapa: mostra o preço e leva para o pagamento no Mercado Pago. */
(function () {
  'use strict'
  var caixa = document.getElementById('caixa')

  function el(tag, attrs, filhos) {
    var e = document.createElement(tag)
    for (var k in attrs || {}) {
      if (attrs[k] === null || attrs[k] === undefined) continue
      if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k])
    }
    ;(filhos || []).forEach(function (f) { if (f) e.appendChild(typeof f === 'string' ? document.createTextNode(f) : f) })
    return e
  }

  function fechado() {
    caixa.innerHTML = ''
    caixa.appendChild(el('div', { class: 'fechado' }, [
      el('p', { text: 'As vendas do Mapa abrem em breve. 🌱' }),
      el('p', { text: 'Enquanto isso, faça o quiz gratuito: ele mostra seus perfis, suas habilidades e algumas rendas para começar, e no final você pode pedir para receber um aviso quando o Mapa abrir.' }),
      el('a', { class: 'btn', href: '/quiz/', text: 'Fazer o quiz gratuito' }),
    ]))
  }

  function aberto(o) {
    caixa.innerHTML = ''
    var nome = el('input', { type: 'text', id: 'c-nome', autocomplete: 'given-name', maxlength: '120' })
    var email = el('input', { type: 'email', id: 'c-email', autocomplete: 'email', required: 'required' })
    var erro = el('p', { class: 'erro-compra', role: 'alert', hidden: 'hidden' })
    var botao = el('button', { type: 'submit', class: 'btn cheio', text: 'Ir para o pagamento', disabled: 'disabled' })
    // Confirmação obrigatória de computador (Lote 3B): sem marcar, o botão fica desativado.
    var pc = el('input', { type: 'checkbox', id: 'c-pc' })
    pc.onchange = function () { botao.disabled = !pc.checked }
    var form = el('form', { class: 'form-compra', novalidate: 'novalidate' }, [
      el('div', { class: 'preco' }, [el('b', { text: o.preco }), el('small', { text: 'pagamento único · ' + o.meses + ' meses de acesso' })]),
      el('label', { class: 'campo' }, [el('span', { text: 'Seu primeiro nome' }), nome]),
      el('label', { class: 'campo' }, [el('span', { text: 'Seu e-mail (é por ele que você entra no Mapa)' }), email]),
      el('label', { class: 'confirma-pc' }, [pc, el('span', { text: 'Tenho um computador (notebook ou desktop) e uso com frequência.' })]),
      el('p', { class: 'confirma-pc__nota', text: 'Se hoje você só usa o celular, o resultado gratuito do quiz já mostra rendas que dão para começar por ele.' }),
      el('p', { class: 'aceite-legal' }, ['Ao continuar, você concorda com os ', el('a', { href: '/termos', target: '_blank', text: 'Termos de uso' }), ' e a ', el('a', { href: '/privacidade', target: '_blank', text: 'Política de privacidade' }), '. Você pode desistir em até 7 dias e receber o valor de volta.']),
      botao,
      erro,
      el('p', { class: 'seguro', text: '🔒 Pagamento pelo Mercado Pago: Pix, cartão ou boleto. Depois do pagamento, você recebe por e-mail o link para criar a sua senha.' }),
    ])
    form.onsubmit = function (e) {
      e.preventDefault()
      erro.hidden = true
      var corpo = { firstName: nome.value.trim(), email: email.value.trim(), computador: pc.checked }
      // T01: quem chega do resultado do quiz leva junto a prova de que o quiz é dela
      // (sessão do quiz nesta aba ou link do e-mail), para o Mapa usar esse quiz.
      try {
        var acesso = sessionStorage.getItem('hm_quiz_acesso'), sessao = sessionStorage.getItem('hm_session_token')
        if (acesso) corpo.quiz_acesso = acesso
        else if (sessao) corpo.quiz_token = sessao
      } catch (_) {}
      if (window.hmOrigem && window.hmOrigem()) corpo.origem = window.hmOrigem() // T19
      if (window.hmMeta && window.hmMeta.dadosDaCompra()) corpo.meta = window.hmMeta.dadosDaCompra() // T18
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(corpo.email)) { erro.textContent = 'Informe um e-mail válido.'; erro.hidden = false; email.focus(); return }
      botao.disabled = true; botao.textContent = 'Abrindo o pagamento…'
      fetch('/api/mapa/checkout', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
        .then(function (r) { return r.json().catch(function () { return {} }).then(function (j) { if (!r.ok) throw new Error(j.error || 'Não foi possível abrir o pagamento agora. Tente de novo.'); return j }) })
        .then(function (r) { location.href = r.ja_tem_acesso ? r.entrar : r.url })
        .catch(function (err) { botao.disabled = !pc.checked; botao.textContent = 'Ir para o pagamento'; erro.textContent = err.message; erro.hidden = false })
    }
    try { var n = sessionStorage.getItem('hm_compra_nome'); if (n) nome.value = n } catch (_) {}
    caixa.appendChild(form)
  }

  fetch('/api/mapa/oferta', { cache: 'no-store' })
    .then(function (r) { return r.json() })
    .then(function (o) { if (o.vendas) aberto(o); else fechado() })
    .catch(fechado)
  // T18: InitiateCheckout quando a página de compra abre (só sai depois do aceite dos cookies).
  if (window.hmMeta) window.hmMeta.evento('InitiateCheckout', { content_name: 'Mapa da Renda Extra' })
})()
