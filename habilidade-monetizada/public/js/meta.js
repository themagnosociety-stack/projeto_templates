/*
 * T18 · Pixel da Meta, só depois do "Aceitar" no aviso de cookies (T17).
 *
 * Carregar depois de /js/consentimento.js. Enquanto o servidor não tiver o
 * META_PIXEL_ID, nada é carregado. Os eventos pedidos antes do aceite ficam
 * na fila e só saem se a pessoa aceitar.
 *   hmMeta.evento('Lead')
 *   hmMeta.evento('Purchase', { value: 47, currency: 'BRL' }, 'compra-<ref>')
 *   hmMeta.dadosDaCompra()  → o que o checkout manda para a API de Conversões
 */
;(function () {
  var fila = []
  var pronto = false

  function cookie(nome) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + nome + '=([^;]*)'))
    return m ? decodeURIComponent(m[1]) : null
  }
  function aceito() { return Boolean(window.hmConsentimento && window.hmConsentimento.aceito()) }

  function enviar(e) {
    if (e.id) window.fbq('track', e.nome, e.dados || {}, { eventID: e.id })
    else window.fbq('track', e.nome, e.dados || {})
  }

  function carregar(pixel) {
    if (pronto) return
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js')
    /* eslint-enable */
    window.fbq('init', pixel)
    window.fbq('track', 'PageView')
    pronto = true
    var f = fila; fila = []
    f.forEach(enviar)
  }

  window.hmMeta = {
    evento: function (nome, dados, id) {
      var e = { nome: nome, dados: dados, id: id }
      if (pronto) enviar(e); else fila.push(e)
    },
    /** Para o checkout: só com o aceite; sem ele, a compra não vai para a Meta. */
    dadosDaCompra: function () {
      if (!aceito()) return null
      return { consentimento: true, fbp: cookie('_fbp'), fbc: cookie('_fbc') }
    },
  }

  try {
    fetch('/api/meta', { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : {} })
      .then(function (c) {
        if (!c || !c.pixel_id || !window.hmConsentimento) return
        window.hmConsentimento.quandoAceitar(function () { carregar(c.pixel_id) })
      })
      .catch(function () {})
  } catch (e) {}
})()
