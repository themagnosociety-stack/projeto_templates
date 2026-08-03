/* =============================================================================
   main.js — interações da landing page (JS vanilla, sem dependências)
     · CTAs  -> AddToCart + InitiateCheckout
     · Sticky CTA mobile (aparece depois do hero)
     · Filtro de categorias do showcase
     · Accordion do FAQ (acessível via teclado)
   ========================================================================== */

(function (window, document) {
  'use strict';

  var tracking = window.BBTracking || null;

  /* ---------------------------------------------------------------------
     CTAs — todo elemento [data-cta] dispara AddToCart e, quando leva ao
     checkout, também InitiateCheckout (nesta ordem).
     --------------------------------------------------------------------- */
  function initCTAs() {
    var ctas = document.querySelectorAll('[data-cta]');

    Array.prototype.forEach.call(ctas, function (cta) {
      cta.addEventListener('click', function () {
        var meta = {
          location: cta.getAttribute('data-cta-location') || 'unknown',
          label: (cta.textContent || '').trim()
        };

        if (!tracking) return;

        // Todo CTA principal conta como AddToCart...
        tracking.trackAddToCart(meta);

        // ...e o CTA que leva ao checkout dispara também InitiateCheckout.
        if (cta.getAttribute('data-cta') === 'checkout') {
          tracking.trackInitiateCheckout(meta);
        }

        // Quando o href real do checkout for colocado, as UTMs salvas na
        // sessão são repassadas automaticamente para a URL de destino.
        var href = cta.getAttribute('href');
        if (href && href.charAt(0) !== '#') {
          cta.setAttribute('href', tracking.appendUTMsToUrl(href));
        }
      });
    });
  }

  /* ---------------------------------------------------------------------
     Sticky CTA no mobile — aparece quando o hero sai da viewport
     --------------------------------------------------------------------- */
  function initStickyBar() {
    var bar = document.getElementById('stickyBar');
    var hero = document.getElementById('hero');
    var finalCta = document.getElementById('final-cta');
    if (!bar || !hero) return;

    var link = bar.querySelector('a');
    var heroVisible = true;
    var finalVisible = false;

    function render() {
      // Esconde a barra sobre o hero e sobre o CTA final (evita CTA duplicado)
      var show = !heroVisible && !finalVisible;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      if (link) link.setAttribute('tabindex', show ? '0' : '-1');
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.target === hero) heroVisible = entry.isIntersecting;
          if (entry.target === finalCta) finalVisible = entry.isIntersecting;
        });
        render();
      }, { threshold: 0 }).observe(hero);

      if (finalCta) {
        new IntersectionObserver(function (entries) {
          finalVisible = entries[0].isIntersecting;
          render();
        }, { threshold: 0.25 }).observe(finalCta);
      }
      return;
    }

    // Fallback (navegadores sem IntersectionObserver)
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        heroVisible = window.pageYOffset < hero.offsetHeight * 0.8;
        render();
        ticking = false;
      });
    }, { passive: true });
    render();
  }

  /* ---------------------------------------------------------------------
     Showcase — filtro por categoria
     --------------------------------------------------------------------- */
  function initFilters() {
    var buttons = document.querySelectorAll('.filter');
    var items = document.querySelectorAll('#templateGrid .tpl');
    var empty = document.getElementById('templateEmpty');
    if (!buttons.length || !items.length) return;

    function apply(filter) {
      var shown = 0;

      Array.prototype.forEach.call(items, function (item) {
        var match = filter === 'all' || item.getAttribute('data-category') === filter;
        item.hidden = !match;
        if (match) shown++;
      });

      Array.prototype.forEach.call(buttons, function (btn) {
        var active = btn.getAttribute('data-filter') === filter;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      if (empty) empty.hidden = shown > 0;
    }

    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener('click', function () {
        apply(btn.getAttribute('data-filter') || 'all');
      });
    });
  }

  /* ---------------------------------------------------------------------
     FAQ — accordion (um painel aberto por vez)
     --------------------------------------------------------------------- */
  function initAccordion() {
    var accordion = document.getElementById('accordion');
    if (!accordion) return;

    var buttons = accordion.querySelectorAll('.acc__btn');

    function close(btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', 'false');
      if (panel) panel.hidden = true;
    }

    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener('click', function () {
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var panel = document.getElementById(btn.getAttribute('aria-controls'));

        Array.prototype.forEach.call(buttons, close);

        if (!expanded) {
          btn.setAttribute('aria-expanded', 'true');
          if (panel) panel.hidden = false;
        }
      });
    });

    // Navegação por setas entre as perguntas
    accordion.addEventListener('keydown', function (event) {
      var current = document.activeElement;
      if (!current || !current.classList.contains('acc__btn')) return;

      var list = Array.prototype.slice.call(buttons);
      var index = list.indexOf(current);
      var next = null;

      if (event.key === 'ArrowDown') next = list[(index + 1) % list.length];
      else if (event.key === 'ArrowUp') next = list[(index - 1 + list.length) % list.length];
      else if (event.key === 'Home') next = list[0];
      else if (event.key === 'End') next = list[list.length - 1];

      if (next) {
        event.preventDefault();
        next.focus();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Ano do rodapé
     --------------------------------------------------------------------- */
  function initYear() {
    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* --------------------------------------------------------------------- */
  function init() {
    initCTAs();
    initStickyBar();
    initFilters();
    initAccordion();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})(window, document);
