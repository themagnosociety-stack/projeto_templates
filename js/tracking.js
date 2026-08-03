/* =============================================================================
   tracking.js — Meta Pixel + GA4
   -----------------------------------------------------------------------------
   COMO CONFIGURAR (só isto precisa ser preenchido):
     1. META_PIXEL_ID       -> ID do Pixel do Meta (Events Manager)
     2. GA4_MEASUREMENT_ID  -> Measurement ID do GA4 (formato G-XXXXXXXXXX)

   Enquanto os IDs estiverem com o valor placeholder, NENHUM script externo é
   carregado e os eventos só são logados no console (modo debug). Assim a página
   continua rápida e testável antes da integração.

   Eventos implementados aqui:
     ViewContent        -> no carregamento da página
     AddToCart          -> clique em qualquer CTA principal
     InitiateCheckout   -> clique no CTA que leva ao checkout (dispara junto do AddToCart)
     Purchase           -> NÃO implementado aqui. Deve disparar na página de
                           obrigado, pós-checkout (thank-you page).
   ========================================================================== */

(function (window, document) {
  'use strict';

  /* ---------------------------------------------------------------------
     1) IDs — PREENCHER AQUI
     --------------------------------------------------------------------- */
  var META_PIXEL_ID      = 'PIXEL_ID_AQUI';      // <-- Meta Pixel ID, ex.: '1234567890123456'
  var GA4_MEASUREMENT_ID = 'G-MEASUREMENT_ID';   // <-- GA4 Measurement ID, ex.: 'G-AB12CD34EF'

  /* ---------------------------------------------------------------------
     2) Dados do produto (usados no payload dos eventos)
     --------------------------------------------------------------------- */
  var PRODUCT = {
    id: 'booked-beautiful-content-system',
    name: 'The Booked & Beautiful Content System',
    category: 'Digital Product',
    value: 37.00,
    currency: 'USD'
  };

  var DEBUG = true; // logs no console; pode deixar true, não afeta performance

  function isConfigured(id, placeholder) {
    return typeof id === 'string' && id.length > 0 && id !== placeholder;
  }
  var PIXEL_READY = isConfigured(META_PIXEL_ID, 'PIXEL_ID_AQUI');
  var GA4_READY   = isConfigured(GA4_MEASUREMENT_ID, 'G-MEASUREMENT_ID');

  function log() {
    if (DEBUG && window.console && console.log) {
      console.log.apply(console, ['[tracking]'].concat([].slice.call(arguments)));
    }
  }

  /* ---------------------------------------------------------------------
     3) UTM params -> sessionStorage (persistem durante toda a sessão)
     --------------------------------------------------------------------- */
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  var UTM_STORAGE_KEY = 'bb_utm';

  function safeSession(action, key, value) {
    try {
      if (action === 'get') return window.sessionStorage.getItem(key);
      if (action === 'set') return window.sessionStorage.setItem(key, value);
    } catch (e) {
      // Safari private mode / cookies bloqueados: falha silenciosa
      return null;
    }
  }

  function captureUTMs() {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) {
      return getStoredUTMs();
    }

    var found = {};
    var hasNew = false;

    UTM_KEYS.forEach(function (key) {
      var value = params.get(key);
      if (value) {
        found[key] = value.slice(0, 200); // limite defensivo
        hasNew = true;
      }
    });

    // Só sobrescreve o que já está salvo se a URL atual trouxer UTMs novas.
    if (hasNew) {
      found.landing_page = window.location.pathname;
      found.captured_at = new Date().toISOString();
      if (document.referrer) found.referrer = document.referrer;
      safeSession('set', UTM_STORAGE_KEY, JSON.stringify(found));
      log('UTMs capturadas', found);
      return found;
    }

    return getStoredUTMs();
  }

  function getStoredUTMs() {
    var raw = safeSession('get', UTM_STORAGE_KEY);
    if (!raw) return {};
    try { return JSON.parse(raw) || {}; } catch (e) { return {}; }
  }

  /* ---------------------------------------------------------------------
     4) Carregamento dos scripts (assíncrono, nunca bloqueia o render)
     --------------------------------------------------------------------- */

  // --- Meta Pixel base code (só roda com PIXEL_ID preenchido) ---
  function loadMetaPixel() {
    if (!PIXEL_READY || window.fbq) return;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
    (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', META_PIXEL_ID); // <-- entra o Pixel ID
    window.fbq('track', 'PageView');
    log('Meta Pixel inicializado', META_PIXEL_ID);
  }

  // --- GA4 / gtag.js (só roda com MEASUREMENT_ID preenchido) ---
  function loadGA4() {
    if (!GA4_READY || window.gtag) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_MEASUREMENT_ID);
    document.head.appendChild(s);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA4_MEASUREMENT_ID); // <-- entra o Measurement ID
    log('GA4 inicializado', GA4_MEASUREMENT_ID);
  }

  /* ---------------------------------------------------------------------
     5) Wrappers seguros — nunca quebram a página se o script não carregou
     --------------------------------------------------------------------- */
  function fbqTrack(eventName, payload) {
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, payload);
    } else {
      log('fbq indisponível (fila local):', eventName, payload);
    }
  }

  function gtagEvent(eventName, payload) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    } else {
      log('gtag indisponível (fila local):', eventName, payload);
    }
  }

  /* ---------------------------------------------------------------------
     6) Eventos — Meta Pixel e GA4 lado a lado na mesma função
     --------------------------------------------------------------------- */

  // Evento: ViewContent — dispara no carregamento da página
  function trackViewContent(extra) {
    var utm = getStoredUTMs();

    // --- Meta Pixel ---
    fbqTrack('ViewContent', {
      content_ids: [PRODUCT.id],
      content_name: PRODUCT.name,
      content_type: 'product',
      content_category: PRODUCT.category,
      value: PRODUCT.value,
      currency: PRODUCT.currency
    });

    // --- GA4 ---
    gtagEvent('view_item', {
      currency: PRODUCT.currency,
      value: PRODUCT.value,
      items: [{ item_id: PRODUCT.id, item_name: PRODUCT.name, price: PRODUCT.value, quantity: 1 }],
      utm_source: utm.utm_source || '(none)',
      utm_medium: utm.utm_medium || '(none)',
      utm_campaign: utm.utm_campaign || '(none)',
      utm_content: utm.utm_content || '(none)'
    });

    log('ViewContent', extra || {});
  }

  // Evento: AddToCart — clique em qualquer CTA principal
  function trackAddToCart(extra) {
    var meta = extra || {};
    var utm = getStoredUTMs();

    // --- Meta Pixel ---
    fbqTrack('AddToCart', {
      content_ids: [PRODUCT.id],
      content_name: PRODUCT.name,
      content_type: 'product',
      value: PRODUCT.value,
      currency: PRODUCT.currency
    });

    // --- GA4 ---
    gtagEvent('add_to_cart', {
      currency: PRODUCT.currency,
      value: PRODUCT.value,
      items: [{ item_id: PRODUCT.id, item_name: PRODUCT.name, price: PRODUCT.value, quantity: 1 }],
      cta_location: meta.location || 'unknown',
      utm_campaign: utm.utm_campaign || '(none)',
      utm_content: utm.utm_content || '(none)'
    });

    log('AddToCart', meta);
  }

  // Evento: InitiateCheckout — clique no CTA que leva ao checkout
  // (mesmo elemento do AddToCart; os dois são disparados, nesta ordem)
  function trackInitiateCheckout(extra) {
    var meta = extra || {};
    var utm = getStoredUTMs();

    // --- Meta Pixel ---
    fbqTrack('InitiateCheckout', {
      content_ids: [PRODUCT.id],
      content_name: PRODUCT.name,
      content_type: 'product',
      num_items: 1,
      value: PRODUCT.value,
      currency: PRODUCT.currency
    });

    // --- GA4 ---
    gtagEvent('begin_checkout', {
      currency: PRODUCT.currency,
      value: PRODUCT.value,
      items: [{ item_id: PRODUCT.id, item_name: PRODUCT.name, price: PRODUCT.value, quantity: 1 }],
      cta_location: meta.location || 'unknown',
      utm_source: utm.utm_source || '(none)',
      utm_medium: utm.utm_medium || '(none)',
      utm_campaign: utm.utm_campaign || '(none)',
      utm_content: utm.utm_content || '(none)'
    });

    log('InitiateCheckout', meta);
  }

  /* Evento: Purchase
     NÃO dispara nesta página. Deve ser implementado na página de obrigado
     (thank-you page), após a confirmação do processador de pagamento:

       fbq('track', 'Purchase', { value: 37.00, currency: 'USD',
                                  content_ids: ['booked-beautiful-content-system'],
                                  content_type: 'product' });
       gtag('event', 'purchase', { transaction_id: '<ID_DO_PEDIDO>',
                                   value: 37.00, currency: 'USD',
                                   items: [{ item_id: 'booked-beautiful-content-system',
                                             item_name: 'The Booked & Beautiful Content System',
                                             price: 37.00, quantity: 1 }] });
  */

  /* ---------------------------------------------------------------------
     7) Helper: repassa as UTMs salvas para o link de checkout
     --------------------------------------------------------------------- */
  function appendUTMsToUrl(url) {
    var utm = getStoredUTMs();
    if (!url || url.charAt(0) === '#') return url; // placeholder '#checkout' fica intacto

    try {
      var parsed = new URL(url, window.location.href);
      UTM_KEYS.forEach(function (key) {
        if (utm[key] && !parsed.searchParams.has(key)) parsed.searchParams.set(key, utm[key]);
      });
      return parsed.toString();
    } catch (e) {
      return url;
    }
  }

  /* ---------------------------------------------------------------------
     8) Bootstrap
     --------------------------------------------------------------------- */
  captureUTMs();
  loadMetaPixel();
  loadGA4();

  // ViewContent no carregamento da página
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { trackViewContent(); });
  } else {
    trackViewContent();
  }

  /* ---------------------------------------------------------------------
     9) API pública (consumida por js/main.js)
     --------------------------------------------------------------------- */
  window.BBTracking = {
    trackViewContent: trackViewContent,
    trackAddToCart: trackAddToCart,
    trackInitiateCheckout: trackInitiateCheckout,
    getUTMs: getStoredUTMs,
    appendUTMsToUrl: appendUTMsToUrl,
    product: PRODUCT
  };

})(window, document);
