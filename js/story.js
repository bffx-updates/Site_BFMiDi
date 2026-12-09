/* A VISÃO GERAL DA 8SW+ como leitura guiada (dez/2026).

   Só vale com a 8SW+ aberta na visão geral (#8sw). Monta, dentro do
   #panel-home, uma coluna de texto com as perguntas de quem avalia a
   controladora e, ao lado (embaixo dela no celular, presa no topo), o
   PALCO: a 8SW+ nas fotos do estúdio do Blender, animadas (js/story3d.js,
   carregado sob demanda; anéis, tecla e tela mexem) ou, sem WebGL 2 ou com
   economia de dados, as fotos da galeria da 8SW+ trocando conforme o trecho.

   Quem decide o trecho é a ROLAGEM do visitante: o trecho cuja parte de
   cima já passou da linha de leitura (meio da tela no computador, abaixo
   do palco no celular) é o atual. Nada aqui rola a página sozinho, fora o
   botão "Ver como funciona".

   O main.js não sabe deste arquivo: ele continua trocando o modelo e o
   painel, e daqui só se OBSERVA o resultado (a figura da 8SW+ acesa e o
   painel HOME aceso), como o próprio main.js faz com a HOME. Textos no
   C.story8sw do content.js. */
(function () {
  'use strict';
  var C = window.BF_CONTENT, S = C && C.story8sw;
  var panel = document.getElementById('panel-home');
  if (!S || !panel) return;
  var model = (C.models || []).filter(function (m) { return m.hash === S.hash; })[0];
  if (!model) return;
  var html = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function price() {
    if (!model.price) return '';
    return 'R$ ' + model.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* Fotos de reserva (e de espera, enquanto o 3D carrega): uma por trecho,
     da mesma galeria do site. */
  var PHOTOS = {
    hero:     { img: '8sw-hero-front', w: 1600, sm: 800 },
    controle: { img: '8sw-gallery-4',  w: 1600, sm: 800 },
    preset:   { img: '8sw-gallery-1',  w: 1600, sm: 800 },
    live:     { img: '8sw-gallery-6',  w: 1600, sm: 800 },
    tela:     { img: '8sw-top',        w: 1600, sm: 800 },
    conexoes: { img: '8sw-rear',       w: 1200, sm: 800 },
    final:    { img: '8sw-gallery-4',  w: 1600, sm: 800 }
  };
  var PHOTO_SIZES = '(max-width: 860px) 92vw, (max-width: 1200px) 82vw, 1000px';   /* = a pré-carga do <head> */
  function photoTag(key, eager) {
    var p = PHOTOS[key], base = 'assets/' + p.img;
    return '<img class="st-photo" data-shot="' + key + '" src="' + base + '.webp" srcset="' + base + '-sm.webp ' + p.sm + 'w, ' + base + '.webp ' + p.w + 'w"' +
           ' sizes="' + PHOTO_SIZES + '" alt="" decoding="async"' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
  }

  function cta(kind, label, go, href) {
    return '<a class="st-btn' + (kind ? ' is-' + kind : '') + '" href="' + esc(href) + '" data-go="' + esc(go) + '">' +
           '<span>' + esc(label) + '</span>' +
           (kind === 'buy' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>' : '') + '</a>';
  }

  function stepHtml(st, i) {
    var body = '';
    if (st.nums) {
      body += '<dl class="st-nums">' + st.nums.map(function (n) {
        return '<div class="st-num"><dt><b>' + esc(n.v) + '</b> ' + esc(n.l) + '</dt><dd>' + esc(n.note) + '</dd></div>';
      }).join('') + '</dl>';
      var brands = (C.buy && C.buy.compat && C.buy.compat.brands) || [];
      if (brands.length) body += '<p class="st-brands"><span>' + esc(st.brandsLabel) + '</span> ' +
        brands.map(function (b) { return '<em>' + esc(b) + '</em>'; }).join('') + '</p>';
    }
    if (st.presets) {
      body += '<div class="st-now" aria-hidden="true"><span class="st-now__k">' + esc(st.live) + '</span>' +
        '<span class="st-now__v" data-now>' + esc(st.presets[0]) + '</span></div>';
    }
    if (st.modes) {
      body += '<ul class="st-modes" aria-label="' + esc(st.modesLabel) + '">' + st.modes.map(function (m) {
        return '<li>' + esc(m) + '</li>';
      }).join('') + '</ul>' +
      '<div class="st-now is-live" aria-hidden="true"><span class="st-now__k">' + esc(st.live) + '</span>' +
        '<span class="st-now__v" data-stomp>' + esc(st.off) + '</span></div>';
    }
    if (st.points) {
      body += '<ul class="st-points">' + st.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>';
    }
    if (st.ports) {
      var P = C.ports || {};
      body += '<ul class="st-ports">' + st.ports.filter(function (k) { return P[k]; }).map(function (k) {
        return '<li><span class="st-tag">' + esc(P[k].tag) + '</span><span>' + esc(P[k].role) + '</span></li>';
      }).join('') + (st.power ? '<li><span class="st-tag">' + esc(st.power.tag) + '</span><span>' + esc(st.power.role) + '</span></li>' : '') +
      '</ul>' + (st.more ? '<p class="st-more">' + cta('link', st.more, 'view:conects', '#' + model.hash + '/conects') + '</p>' : '');
    }
    return '<section class="st-step st-q" data-shot="' + st.shot + '" id="st-' + st.shot + '" aria-labelledby="st-h-' + st.shot + '">' +
      '<p class="st-q__k"><span class="st-q__n">' + esc(st.n) + '</span>' + esc(st.q) + '</p>' +
      '<h3 class="st-q__t" id="st-h-' + st.shot + '">' + esc(st.title) + '</h3>' +
      '<p class="st-q__b">' + esc(st.body) + '</p>' + body + '</section>';
  }

  function render() {
    var H = S.hero, F = S.final, amount = price();
    var root = document.createElement('div');
    root.className = 'st';
    root.id = 'story';
    root.innerHTML =
      '<div class="st-stage" data-shot="hero">' +
        '<div class="st-stage__light" aria-hidden="true"></div>' +
        '<div class="st-stage__photos" aria-hidden="true">' + Object.keys(PHOTOS).filter(function (k) { return k !== 'final'; }).map(function (k) { return photoTag(k, k === 'hero'); }).join('') + '</div>' +
        '<canvas class="st-stage__canvas" role="img" aria-label="' + esc(S.stageLabel) + '"></canvas>' +
      '</div>' +
      '<div class="st-flow">' +
        '<header class="st-step st-hero" data-shot="hero">' +
          '<p class="st-hero__k">' + esc(H.kicker) + '</p>' +
          '<h2 class="st-hero__t" id="st-title"><span>' + esc(H.title[0]) + '</span> <span>' + esc(H.title[1]) + '</span></h2>' +
          '<p class="st-hero__lead">' + esc(H.lead) + '</p>' +
          '<div class="st-hero__buy">' +
            (amount ? '<p class="st-price">' + esc(amount) + '</p>' : '') +
            cta('buy', H.buy, 'view:comprar', '#' + model.hash + '/comprar') +
            '<button class="st-btn is-ghost" type="button" data-st-how><span>' + esc(H.how) + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v13M6 13l6 6 6-6"/></svg></button>' +
          '</div>' +
          '<ul class="st-facts">' + H.facts.map(function (f) {
            return '<li><b>' + esc(f.v) + '</b><span>' + esc(f.l) + '</span></li>';
          }).join('') + '</ul>' +
        '</header>' +
        S.steps.map(stepHtml).join('') +
        '<section class="st-step st-final" data-shot="final" aria-labelledby="st-h-final">' +
          '<h3 class="st-final__t" id="st-h-final"><span>' + esc(F.title[0]) + '</span> <span>' + esc(F.title[1]) + '</span></h3>' +
          '<p class="st-final__lead">' + esc(F.lead) + '</p>' +
          '<div class="st-final__buy">' + (amount ? '<p class="st-price">' + esc(amount) + '</p>' : '') +
            cta('buy', F.buy, 'view:comprar', '#' + model.hash + '/comprar') + '</div>' +
          '<p class="st-final__links">' +
            (F.details ? cta('link', F.details, 'view:info', '#' + model.hash + '/info') : '') +
            cta('link', F.compare, 'view:comparar', '#comparar') +
            cta('link', F.app, 'view:apps', '#apps') +
          '</p>' +
        '</section>' +
      '</div>';
    panel.appendChild(root);
    return root;
  }

  var root = null, stage, canvas, steps = [], current = '', palco = null, tried = false;

  /* O trecho atual: o último cuja parte de cima passou da linha. No
     celular a linha fica logo abaixo da foto presa: a foto troca quando o
     título do trecho chega embaixo dela, e os dois aparecem juntos. */
  var ticking = false;
  function pickStep() {
    ticking = false;
    if (!root || !panel.classList.contains('is-story')) return;
    var narrow = window.innerWidth <= 960;
    var line = window.innerHeight * .52;
    if (narrow) {
      var fundo = stage.getBoundingClientRect().bottom;
      line = fundo + (window.innerHeight - fundo) * .35;
    }
    var key = steps[0].getAttribute('data-shot');
    for (var i = 0; i < steps.length; i++) {
      if (steps[i].getBoundingClientRect().top <= line) key = steps[i].getAttribute('data-shot');
    }
    setStep(key);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(pickStep); } }

  function setStep(key) {
    if (key === current) return;
    current = key;
    stage.setAttribute('data-shot', key);
    steps.forEach(function (s) { s.classList.toggle('is-current', s.getAttribute('data-shot') === key); });
    if (palco) palco.ir(key);
    /* As fotos de reserva: a do trecho (o "final" repete a do controle). */
    var photo = key === 'final' ? 'controle' : key;
    root.querySelectorAll('.st-photo').forEach(function (img) {
      var on = img.getAttribute('data-shot') === photo;
      img.classList.toggle('is-on', on);
      if (on && img.loading === 'lazy') img.loading = 'eager';
    });
  }

  /* Pode carregar o palco animado? WebGL 2, sem economia de dados nem rede
     lenta, e um mínimo de memória quando o navegador conta. */
  function canRun3d() {
    var nc = navigator.connection;
    if (nc && (nc.saveData || /(^|-)2g|3g/.test(nc.effectiveType || ''))) return false;
    if (navigator.deviceMemory && navigator.deviceMemory < 3) return false;
    try { var t = document.createElement('canvas'); return !!t.getContext('webgl2'); } catch (e) { return false; }
  }

  function load3d() {
    if (tried || !root) return;
    tried = true;
    if (!canRun3d()) { stage.classList.add('is-photo'); return; }
    stage.classList.add('is-loading');
    var url = new URL('js/story3d.js', document.baseURI).href;
    import(url).then(function (mod) {
      return mod.montarPalco(canvas, {
        base: new URL('assets/story8sw/', document.baseURI).href,
        reduzido: reduce.matches,
        aoMudar: onDemo
      });
    }).then(function (p) {
      palco = p;
      stage.classList.remove('is-loading');
      stage.classList.add('is-3d');
      if (current) p.ir(current, true);
    }).catch(function (err) {
      if (window.console) console.warn('Palco 3D indisponível, ficam as fotos:', err);
      stage.classList.remove('is-loading');
      stage.classList.add('is-photo');
    });
  }

  /* O que a demonstração do palco está fazendo, escrito ao lado. */
  function onDemo(ev) {
    if (!root) return;
    if (ev.preset !== undefined) {
      var st = S.steps.filter(function (s) { return s.presets; })[0];
      var el = root.querySelector('[data-now]');
      if (st && el) el.textContent = st.presets[ev.preset] || st.presets[0];
    }
    if (ev.stomp !== undefined) {
      var lv = S.steps.filter(function (s) { return s.modes; })[0];
      var s2 = root.querySelector('[data-stomp]');
      if (lv && s2) { s2.textContent = ev.stomp ? lv.on : lv.off; s2.parentNode.classList.toggle('is-on', ev.stomp); }
    }
  }

  function setup() {
    root = render();
    stage = root.querySelector('.st-stage');
    canvas = root.querySelector('canvas');
    steps = Array.prototype.slice.call(root.querySelectorAll('.st-step'));
    setStep('hero');
    root.querySelector('[data-st-how]').addEventListener('click', function () {
      var target = document.getElementById('st-controle');
      if (target) target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
    });
    /* Entrada dos trechos: uma vez, quando aparecem. */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -12% 0px' });
      steps.forEach(function (s) { io.observe(s); });
    } else steps.forEach(function (s) { s.classList.add('is-in'); });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    /* O 3D entra depois da página carregar e de o navegador folgar: a
       primeira pintura é a foto e o texto. */
    var later = function () {
      if (window.requestIdleCallback) requestIdleCallback(load3d, { timeout: 2500 });
      else setTimeout(load3d, 900);
    };
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
  }

  /* Ligado só com a 8SW+ na visão geral. */
  var shot0 = document.querySelector('#hero-stage .shot[data-i="0"]');
  function sync() {
    var on = panel.classList.contains('is-on') && !!shot0 && shot0.classList.contains('is-on');
    panel.classList.toggle('is-story', on);
    if (on) html.setAttribute('data-story', ''); else html.removeAttribute('data-story');
    if (on && !root) setup();
    if (on) { current = ''; onScroll(); }
  }
  if (window.MutationObserver) {
    var mo = new MutationObserver(sync);
    mo.observe(panel, { attributes: true, attributeFilter: ['class'] });
    if (shot0) mo.observe(shot0, { attributes: true, attributeFilter: ['class'] });
  }
  sync();
  Promise.resolve().then(sync);
})();
