/*
 * T17 · Aviso de cookies.
 *
 * Mostra o aviso até a pessoa escolher "Aceitar" ou "Recusar" e guarda a
 * escolha neste navegador. Nada de medição roda antes do "Aceitar".
 *
 * Para a T18 (pixel da Meta): registre o carregamento do pixel com
 *   window.hmConsentimento.quandoAceitar(function () { ...carrega o pixel... })
 * A função só roda depois do "Aceitar" (na hora, se a pessoa já aceitou antes).
 * O link com o atributo data-cookies-preferencias reabre o aviso.
 */
;(function () {
  var CHAVE = 'hm_cookies'
  var esperando = []
  var aviso = null

  function ler() { try { return localStorage.getItem(CHAVE) } catch (e) { return null } }
  function gravar(v) { try { localStorage.setItem(CHAVE, v) } catch (e) {} }
  function aceito() { return ler() === 'aceito' }

  function rodarEsperando() {
    var fila = esperando; esperando = []
    fila.forEach(function (fn) { try { fn() } catch (e) {} })
  }

  function escolher(v) {
    gravar(v)
    fechar()
    if (v === 'aceito') rodarEsperando()
    else if (window.hmConsentimento.aoRecusar) window.hmConsentimento.aoRecusar()
  }

  function fechar() { if (aviso) { aviso.remove(); aviso = null } }

  function abrir() {
    if (aviso) return
    aviso = document.createElement('div')
    aviso.className = 'cookies-aviso'
    aviso.setAttribute('role', 'region')
    aviso.setAttribute('aria-label', 'Aviso de cookies')
    aviso.innerHTML =
      '<p>Usamos cookies necessários para o site funcionar. Com o seu aceite, usamos também cookies de medição ' +
      'de anúncios (Meta). <a href="/privacidade">Saiba mais</a></p>' +
      '<div class="cookies-botoes">' +
      '<button type="button" class="cookies-recusar">Recusar</button>' +
      '<button type="button" class="cookies-aceitar">Aceitar</button>' +
      '</div>'
    aviso.querySelector('.cookies-aceitar').onclick = function () { escolher('aceito') }
    aviso.querySelector('.cookies-recusar').onclick = function () { escolher('recusado') }
    document.body.appendChild(aviso)
  }

  window.hmConsentimento = {
    aceito: aceito,
    /** Roda fn só depois do "Aceitar". */
    quandoAceitar: function (fn) { if (aceito()) { try { fn() } catch (e) {} } else esperando.push(fn) },
    abrir: abrir,
    aoRecusar: null,
  }

  function iniciar() {
    // Estilo próprio, para o aviso funcionar em qualquer página do site.
    if (!document.getElementById('cookies-estilo')) {
      var st = document.createElement('style')
      st.id = 'cookies-estilo'
      st.textContent =
        '.cookies-aviso{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;' +
        'background:#0d1036;color:#f2f1ea;border-radius:20px;padding:16px 18px;box-shadow:0 12px 32px rgba(13,16,54,.25);' +
        'font:14px/1.45 "Plus Jakarta Sans",system-ui,sans-serif;display:grid;gap:12px}' +
        '.cookies-aviso p{margin:0}.cookies-aviso a{color:#cff033}' +
        '.cookies-botoes{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}' +
        '.cookies-botoes button{font:600 14px "Plus Jakarta Sans",system-ui,sans-serif;border-radius:99px;padding:9px 18px;cursor:pointer;border:2px solid #f2f1ea}' +
        '.cookies-recusar{background:transparent;color:#f2f1ea}.cookies-aceitar{background:#cff033;color:#0d1036;border-color:#cff033!important}' +
        '@media print{.cookies-aviso{display:none}}'
      document.head.appendChild(st)
    }
    if (!ler()) abrir()
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('[data-cookies-preferencias]')
      if (a) { ev.preventDefault(); abrir() }
    })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar)
  else iniciar()
})()
