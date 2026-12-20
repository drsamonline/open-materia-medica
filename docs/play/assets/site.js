/* Open Materia Medica — © 2026 Dr. Sohil Momin, BHMS. All rights reserved. OMM-JS-SIGNATURE:D6AAAAC90A
   Watermarked source; unauthorised copying or redistribution is prohibited. */
/* Open Materia Medica — shared UI behaviour.
   Progressive enhancement only: every page works without it. */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  var framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }

  /* inside the compare page's iframes, the chrome would be drawn twice */
  if (framed) document.documentElement.classList.add('is-framed');

  try{console.info("Open Materia Medica · © 2026 Dr. Sohil Momin, BHMS · all rights reserved · OMM-"+("4862E16746"));}catch(e){}

  /* keep the browser UI colour in step with the live theme + mood */
  function syncThemeColor() {
    try {
      var c = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
      if (!c) return;
      document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.remove(); });
      var m2 = document.createElement('meta');
      m2.setAttribute('name', 'theme-color');
      m2.setAttribute('content', c);
      document.head.appendChild(m2);
    } catch (e) {}
  }

  ready(function () {
    var header = document.querySelector('header.site');

    /* ---- mobile nav toggle ---- */
    if (header) {
      var toggle = header.querySelector('.nav-toggle');
      if (toggle) {
        toggle.addEventListener('click', function () {
          var open = header.classList.toggle('nav-open');
          toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        /* close the menu when a link is used (a same-page hash route does not reload) */
        function closeNav() {
          header.classList.remove('nav-open');
          toggle.setAttribute('aria-expanded', 'false');
        }
        header.querySelectorAll('nav.nav a').forEach(function (a) {
          a.addEventListener('click', closeNav);
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') closeNav();
        });
        document.addEventListener('click', function (e) {
          if (header.classList.contains('nav-open') && !header.contains(e.target)) closeNav();
        });
      }

      /* ---- highlight the current page in the nav ---- */
      var here = location.pathname.split('/').pop() || 'index.html';
      header.querySelectorAll('nav.nav a').forEach(function (a) {
        var target = a.getAttribute('href').split('#')[0].split('/').pop();
        if (target && target === here) a.setAttribute('aria-current', 'page');
      });
    }

    syncThemeColor();

    /* ---- light / dark theme toggle ---- */
    var tt = document.getElementById('theme-toggle');
    if (tt) {
      tt.addEventListener('click', function () {
        var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        var next = cur === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('omm-theme', next); } catch (e) {}
        tt.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
        syncThemeColor();
      });
    }

    /* ---- random colour mood ---- */
    var mt = document.getElementById('mood-toggle');
    if (mt) {
      var MOODS = ['sage', 'amber', 'indigo', 'rose', 'clay'];
      mt.addEventListener('click', function () {
        var cur = document.documentElement.getAttribute('data-mood') || 'sage';
        var next = cur;
        while (next === cur && MOODS.length > 1) next = MOODS[Math.floor(Math.random() * MOODS.length)];
        document.documentElement.setAttribute('data-mood', next);
        try { localStorage.setItem('omm-mood', next); } catch (e) {}
        mt.setAttribute('title', 'Colour mood: ' + next);
        syncThemeColor();
      });
    }

    /* ---- remedy of the day (index page, built from the listed rows) ---- */
    var rotd = document.getElementById('rotd');
    if (rotd) {
      var rows = document.querySelectorAll('a[href^="remedies/"]');
      if (rows.length) {
        var day = Math.floor(Date.now() / 86400000);
        var a = rows[day % rows.length];
        var tr = a.closest('tr');
        var made = tr && tr.children[1] ? tr.children[1].textContent : '';
        var line = tr && tr.children[2] ? tr.children[2].textContent : '';
        rotd.innerHTML = '<a href="' + a.getAttribute('href') + '">' + a.textContent + '</a>'
          + '<span class="tagline">' + made + '</span>'
          + '<span class="essence">' + line + '</span>';
      }
    }

    /* ---- random remedy (index page) ---- */
    var rnd = document.getElementById('random-remedy');
    if (rnd) rnd.addEventListener('click', function () {
      var links = document.querySelectorAll('a[href^="remedies/"]');
      if (links.length) location.href = links[Math.floor(Math.random() * links.length)].getAttribute('href');
    });

    /* ---- back to top + reading progress (not inside compare frames) ---- */
    if (framed) return;
    var top = document.createElement('button');
    top.className = 'totop';
    top.setAttribute('aria-label', 'Back to top');
    top.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(top);

    var bar = document.createElement('div');
    bar.className = 'progress';
    document.body.appendChild(bar);

    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop;
      top.classList.toggle('show', y > 520);
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  });

  /* ---- service worker (offline app) ---- */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(
        (location.pathname.indexOf('/remedies/') !== -1 ? '../' : '') + 'sw.js'
      ).catch(function () {});
    });
  }
})();

/* ==========================================================================
   Book banner — a slim bar pinned to the bottom of every page in the reader.
   Injected from this one file, so all 366 pages get it without being touched.
   Colours come from the page's own CSS variables, so it follows light/dark.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__ommBookbar) return;
  window.__ommBookbar = true;

  /* ---- edit these to change what the bar says ----
     Prices show in whichever currencies are filled in. Leave one blank and it
     is simply not shown — no placeholder, no guess. Kindle USD is the published
     US price; the rupee figure is set per-store by Amazon.in, so paste it here
     once you have it. Paperback is currently US-only (amazon.in returns 404). */
  var KINDLE    = 'https://www.amazon.com/Open-Materia-Medica-classical-language-ebook/dp/B0HQP2K44S/';
  var PAPERBACK = 'https://www.amazon.com/dp/B0HRJTCD79';
  var KINDLE_USD    = '3.18';
  var KINDLE_INR    = '';        // e.g. '299'  ->  shows as  $3.18 · ₹299
  var PAPERBACK_USD = '';
  var PAPERBACK_INR = '';
  var SUPPORT   = 'https://drsamonline.github.io/open-materia-medica/#support';

  /* "$3.18", "₹299" or "$3.18 · ₹299" — empty string when neither is known */
  function money(usd, inr) {
    var parts = [];
    if (usd) parts.push('$' + usd);
    if (inr) parts.push('₹' + inr);
    return parts.join(' · ');
  }

  var KEY = 'omm-bookbar-dismissed';
  try { if (localStorage.getItem(KEY) === '1') return; } catch (e) {}

  function go() {
    if (document.getElementById('omm-bookbar')) return;

    var css = document.createElement('style');
    css.textContent = [
      '#omm-bookbar{position:fixed;left:0;right:0;bottom:0;z-index:9990;',
      'display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;',
      'padding:10px 14px;background:var(--card);color:var(--ink);',
      'border-top:1px solid var(--line-2);font-size:.85rem;line-height:1.3;',
      'box-shadow:0 -8px 24px -16px rgba(0,0,0,.45)}',
      '#omm-bookbar .bk-t{flex:1 1 190px;min-width:0}',
      '#omm-bookbar .bk-t b{display:block;font-size:.9rem}',
      '#omm-bookbar .bk-t span{color:var(--ink-soft);font-size:.76rem}',
      '#omm-bookbar a.bk-buy{display:inline-flex;align-items:center;padding:9px 16px;',
      'border-radius:999px;background:#0f7a66;color:#fff;font-weight:600;',
      'text-decoration:none;white-space:nowrap;font-size:.82rem}',
      '#omm-bookbar a.bk-buy:hover{background:#12876f}',
      '#omm-bookbar a.bk-alt{padding:9px 13px;border-radius:999px;',
      'border:1px solid var(--line-2);color:var(--ink);text-decoration:none;',
      'white-space:nowrap;font-size:.82rem}',
      '#omm-bookbar a.bk-alt:hover{background:var(--paper-2)}',
      '#omm-bookbar .bk-x{background:none;border:0;color:var(--ink-soft);',
      'font-size:1.15rem;line-height:1;cursor:pointer;padding:4px 7px;border-radius:8px}',
      '#omm-bookbar .bk-x:hover{color:var(--ink);background:var(--paper-2)}',
      '@media(max-width:620px){#omm-bookbar{padding:9px 11px;gap:8px}',
      '#omm-bookbar .bk-t{flex-basis:100%}}'
    ].join('');
    document.head.appendChild(css);

    var bar = document.createElement('div');
    bar.id = 'omm-bookbar';
    bar.setAttribute('role', 'complementary');
    bar.setAttribute('aria-label', 'Buy the book');
    bar.innerHTML =
      '<div class="bk-t"><b>Open Materia Medica is now a book</b>' +
      '<span>' + (function () {
        var k = money(KINDLE_USD, KINDLE_INR), p = money(PAPERBACK_USD, PAPERBACK_INR);
        var bits = [];
        if (k) bits.push('Kindle ' + k);
        if (p) bits.push('paperback ' + p);
        return '758 pages. ' + (bits.length ? bits.join(' · ') + '. ' : '') +
               'The web edition stays free.';
      })() + '</span></div>' +
      '<a class="bk-buy" href="' + PAPERBACK + '" rel="noopener noreferrer">Buy on Amazon</a>' +
      '<a class="bk-alt" href="' + KINDLE + '" rel="noopener noreferrer">Kindle</a>' +
      '<a class="bk-alt" href="' + SUPPORT + '" rel="noopener noreferrer">Support</a>' +
      '<button class="bk-x" type="button" aria-label="Dismiss">&times;</button>';

    document.body.appendChild(bar);

    function pad() { document.body.style.paddingBottom = bar.offsetHeight + 'px'; }
    pad();
    window.addEventListener('resize', pad);

    bar.querySelector('.bk-x').addEventListener('click', function () {
      bar.remove();
      document.body.style.paddingBottom = '';
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();

/* ==========================================================================
   Contents rail for wide screens.
   Built from the page's own <h2>s, so all 344 remedy pages get it without a
   single edit to their markup. Hidden below 1100px, where the CSS turns it off.
   ========================================================================== */
(function () {
  'use strict';

  function build() {
    var main = document.querySelector('main#main');
    var wrap = document.querySelector('.wrap');
    if (!main || !wrap || wrap.querySelector('.omm-toc')) return;

    var heads = [].slice.call(main.querySelectorAll('h2'));
    if (heads.length < 3) return;                 // not worth a rail

    var nav = document.createElement('nav');
    nav.className = 'omm-toc';
    nav.setAttribute('aria-label', 'On this page');

    var items = [];
    heads.forEach(function (h, i) {
      if (!h.id) h.id = 'sec-' + (i + 1);
      // drop the little level chips that sit inside the heading
      var clone = h.cloneNode(true);
      [].slice.call(clone.querySelectorAll('.lvl, .small')).forEach(function (n) { n.remove(); });
      var text = clone.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = text;
      var li = document.createElement('li');
      li.appendChild(a);
      items.push({ link: a, head: h });
      nav.appendChild(li);
    });
    if (items.length < 3) return;

    var title = document.createElement('div');
    title.className = 'omm-toc-h';
    title.textContent = 'On this page';
    nav.insertBefore(title, nav.firstChild);

    var top = document.createElement('a');
    top.className = 'omm-toc-top';
    top.href = '#top';
    top.textContent = 'Back to top ↑';
    nav.appendChild(top);

    wrap.appendChild(nav);

    // highlight whichever section is currently in view
    if ('IntersectionObserver' in window) {
      var current = null;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var hit = items.filter(function (it) { return it.head === e.target; })[0];
          if (!hit) return;
          if (current) current.classList.remove('is-current');
          hit.link.classList.add('is-current');
          current = hit.link;
        });
      }, { rootMargin: '-90px 0px -70% 0px', threshold: 0 });
      items.forEach(function (it) { io.observe(it.head); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
