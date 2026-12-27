/*
 * T19 · Origem da visita.
 *
 * Quando a pessoa chega por um link de anúncio (utm_* ou fbclid), guarda esses
 * códigos neste navegador por 30 dias. O quiz e a compra mandam a origem
 * guardada para o servidor, mesmo que a pessoa tenha chegado pela página
 * inicial e só depois aberto o quiz. Vale o último link de anúncio usado.
 */
;(function () {
  var CHAVE = 'hm_origem'
  var DIAS = 30
  var CAMPOS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid']

  function limpar(v, max) {
    v = String(v || '').replace(/[\u0000-\u001f\u007f]/g, '').trim()
    return v ? v.slice(0, max) : null
  }

  try {
    var p = new URLSearchParams(location.search)
    var nova = {}, tem = false
    CAMPOS.forEach(function (c) {
      var v = limpar(p.get(c), c === 'fbclid' ? 255 : 120)
      if (v) { nova[c] = v; tem = true }
    })
    if (tem) { nova.em = Date.now(); localStorage.setItem(CHAVE, JSON.stringify(nova)) }
  } catch (e) {}

  /** A origem guardada (sem a data), ou null se não houver ou tiver mais de 30 dias. */
  window.hmOrigem = function () {
    try {
      var o = JSON.parse(localStorage.getItem(CHAVE) || 'null')
      if (!o || !o.em || Date.now() - o.em > DIAS * 864e5) return null
      var r = {}
      CAMPOS.forEach(function (c) { if (o[c]) r[c] = o[c] })
      return r
    } catch (e) { return null }
  }
})()
