/* BFMIDI · COMPORTAMENTO DO SITE (dez/2026)

   Uma página só: o endereço depois do # diz o que mostrar, e trocar de página é
   seguir um link comum (o voltar do navegador funciona). Nenhum texto aqui: tudo
   vem de js/content.js. A página de um modelo está em js/modelo.js; a página
   Apps está escrita no index.html e só é mostrada ou escondida.

     #inicio  #controladoras  #comparar  #comprar  #apps  #suporte
     #<modelo>  e os trechos  #<modelo>/info  /conects  /comprar
   Endereços antigos continuam valendo (ver ALIAS). */
(function () {
  'use strict';
  var C = window.BF_CONTENT, M = C.models;
  var CTRLS = M.filter(function (m) { return m.kind !== 'loop'; });
  var WIDEST = Math.max.apply(null, M.map(function (m) { return m.cm[0]; }));
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ------------------------------------------------------------- peças */
  function byHash(h) { return M.filter(function (m) { return m.hash === h; })[0]; }
  function price(m) { return m.price ? 'R$ ' + m.price.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+,)/, '.') : ''; }
  function isExt(h) { return /^https?:/.test(h); }
  /* Link que sai do site: abre em outra aba e avisa o leitor de tela. */
  function ext(href, label, cls) {
    return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(href) + '"' + (isExt(href) ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(label) +
      (isExt(href) ? '<span class="sr-only"> (' + esc(C.newTab) + ')</span>' : '') + '</a>';
  }
  function photo(name, alt, sizes, cls, first) {
    var b = 'assets/fotos/' + esc(name);
    return '<div class="photo ' + (cls || '') + '"><img src="' + b + '.webp" srcset="' + b + '-sm.webp 800w, ' + b + '.webp 1600w" sizes="' + sizes + '" width="1600" height="1000" alt="' + esc(alt) + '" decoding="async"' +
      (first ? ' fetchpriority="high"' : ' loading="lazy"') + '></div>';
  }
  /* A foto da fileira, em escala: --k é a largura do modelo dividida pela do
     mais largo. Decorativa (o nome está ao lado). */
  function shot(m, sizes) {
    var b = 'assets/' + m.hash + '-frente';
    return '<span class="shot" style="--k:' + (m.cm[0] / WIDEST).toFixed(4) + '"><img src="' + b + '-sm.webp" srcset="' + b + '-xs.webp 400w, ' + b + '-sm.webp 800w, ' + b + '.webp 1600w" sizes="' + sizes + '" width="' + m.shot[0] + '" height="' + m.shot[1] + '" alt="" loading="lazy" decoding="async"></span>';
  }
  function cota(m) { return '<span class="cota" style="--k:' + (m.cm[0] / WIDEST).toFixed(4) + '">' + esc(C.pageText.cm.replace('{w}', m.cm[0])) + '</span>'; }
  function facts(m) {
    return '<dl class="facts">' + m.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>';
  }
  /* A FILEIRA: todos na mesma escala. No celular vira lista, foto à esquerda. */
  function row(skip) {
    var list = M.filter(function (m) { return m !== skip; });
    return '<ul class="row" style="--cols:' + list.map(function (m) { return m.cm[0] + 'fr'; }).join(' ') + '">' + list.map(function (m) {
      var p = price(m);
      return '<li><a href="#' + m.hash + '">' + shot(m, '(max-width: 999px) 40vw, 270px') + cota(m) +
        '<span class="row__txt"><b class="row__name">' + esc(m.tab) + '</b><span class="row__n">' + esc(m.count) + '</span>' +
        '<span class="row__p' + (p ? '' : ' is-soon') + '">' + esc(p || C.soon) + '</span></span></a></li>';
    }).join('') + '</ul>';
  }
  function pair(b, prefix) {
    return '<h2>' + esc(b.title) + '</h2><div class="pair__in">' + b.cards.map(function (c) {
      return '<div>' + photo((prefix || '') + c.photo, c.alt, '(max-width: 860px) 92vw, 590px', c.frame ? 'is-frame' : '') + '<h3>' + esc(c.title) + '</h3><p>' + esc(c.body) + '</p></div>';
    }).join('') + '</div>';
  }
  function tabs(cur) {
    return '<nav class="tabs" aria-label="' + esc(C.nav.models) + '">' + M.map(function (m) {
      return '<a href="#' + m.hash + '"' + (m === cur ? ' aria-current="page"' : '') + '>' + esc(m.tab) + '</a>';
    }).join('') + '</nav>';
  }
  function top(o) { return '<header class="top"><h1>' + esc(o.title) + '</h1><p class="lead">' + esc(o.lead) + '</p></header>'; }
  function date(iso) {
    var p = iso.split('-').map(Number);
    return new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(Date.UTC(p[0], p[1] - 1, p[2]));
  }

  /* ----------------------------------------------------------- páginas */
  var VIEW = {
    inicio: function () {
      var K = C.home, N = K.news, V = K.videos;
      return '<div class="wrap">' +
        '<div class="hero"><div class="hero__txt"><h1>' + esc(K.title) + '</h1><p class="lead">' + esc(K.lead) + '</p>' +
          '<p class="acts"><a class="btn" href="#controladoras">' + esc(K.go) + '</a><a class="more" href="#comparar">' + esc(K.compare) + '</a></p></div>' +
          '<div class="hero__fig">' + photo('8sw-live', K.stageAlt, '(max-width: 860px) 92vw, 560px', '', true) +
            '<ul class="calls">' + K.calls.map(function (c) {
              return '<li style="--x:' + c[2] + '%;--y:' + c[3] + '%"><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></li>';
            }).join('') + '</ul></div></div>' +
        '<section class="sec sec--near"><h2>' + esc(K.models) + '</h2>' + row() + '</section>' +
        '<section class="sec pair">' + pair(K.how) + '</section>' +
        '<section class="sec works"><h2>' + esc(K.works.title) + '</h2><div><p class="works__b">' + esc(K.works.brands.join(', ') + ' ' + K.works.end) + '.</p>' +
          '<p>' + esc(K.works.text) + '</p><p>' + esc(K.works.usb) + '</p></div></section></div>' +
        '<section class="band"><div class="wrap band__in"><div><h2>' + esc(K.app.title) + '</h2><p>' + esc(K.app.text) + '</p><a class="btn" href="#apps">' + esc(K.app.go) + '</a></div>' +
          '<div class="screens" role="img" aria-label="' + esc(K.app.alt) + '"><img class="screens__d" src="assets/apps/editor-mac-live.webp" srcset="assets/apps/editor-mac-live-720.webp 720w, assets/apps/editor-mac-live.webp 1440w" sizes="(max-width: 860px) 88vw, 680px" width="1440" height="900" alt="" loading="lazy" decoding="async">' +
          '<img class="screens__p" src="assets/apps/editor-iphone-preset-300.webp" width="300" height="652" alt="" loading="lazy" decoding="async"></div></div></section>' +
        '<div class="wrap"><section class="sec"><div class="head"><h2>' + esc(V.title) + '</h2>' + ext(C.channel, V.all, 'more') + '</div><ul class="vids">' + C.videos.slice(0, 4).map(function (v) {
            return '<li><a href="https://www.youtube.com/watch?v=' + esc(v.id) + '" target="_blank" rel="noopener noreferrer"><img src="assets/news/yt-' + esc(v.id) + '.webp" width="640" height="360" alt="" loading="lazy" decoding="async"><span>' + esc(v.title) + '</span><span class="sr-only"> (' + esc(C.newTab) + ')</span></a></li>';
          }).join('') + '</ul><p>' + ext(C.channel + '?sub_confirmation=1', V.sub, 'btn btn--line') + '</p></section>' +
          '<section class="sec news"><div class="head"><h2>' + esc(N.title) + '</h2>' + ext(C.timeline, N.all, 'more') + '</div><ul>' + C.news.slice(0, 4).map(function (n) {
            return '<li><time datetime="' + esc(n.date) + '">' + esc(date(n.date)) + '</time><b>' + esc(n.title) + '</b><span>' + esc(n.version) + '</span></li>';
          }).join('') + '</ul></section></div>';
    },

    controladoras: function () {
      var K = C.lineup;
      return '<div class="wrap">' + top(K) + '<ul class="list">' + M.map(function (m) {
        var p = price(m);
        return '<li><a class="list__img" href="#' + m.hash + '" tabindex="-1" aria-hidden="true">' + shot(m, '(max-width: 860px) 80vw, 400px') + cota(m) + '</a>' +
          '<div class="list__txt"><h2><a href="#' + m.hash + '">' + esc(m.tab) + '</a></h2><p>' + esc(m.lead) + '</p>' + facts(m) + '</div>' +
          '<div class="list__go"><p class="price' + (p ? '' : ' is-soon') + '">' + esc(p || C.soon) + '</p>' + (p ? '<a class="btn" href="' + esc(m.store) + '">' + esc(K.buy) + '<span class="sr-only"> ' + esc(m.id) + '</span></a>' : '') +
          '<a class="btn btn--line" href="#' + m.hash + '">' + esc(K.see.replace('{art}', m.art).replace('{model}', m.tab)) + '</a></div></li>';
      }).join('') + '</ul><p class="end"><span>' + esc(K.scale) + '</span> <a class="more" href="#comparar">' + esc(K.compare) + '</a></p></div>';
    },

    comparar: function () {
      var K = C.compare;
      function factOf(m, label) { var f = m.facts.filter(function (x) { return x[0] === label; })[0]; return f ? f[1] : K.no; }
      function cell(m, i, html, no) { return '<td data-c="' + i + '"' + (no ? ' class="is-no"' : '') + '>' + html + '</td>'; }
      function line(label, fn) { return '<tr><th scope="row">' + esc(label) + '</th>' + CTRLS.map(fn).join('') + '</tr>'; }
      function pick(n) {
        return '<label class="pick"><span class="sr-only">' + esc(K.pick[n]) + '</span><select data-pick="' + n + '">' + CTRLS.map(function (m, i) { return '<option value="' + i + '">' + esc(m.tab) + '</option>'; }).join('') + '</select></label>';
      }
      return '<div class="wrap">' + top(K) + '<div class="picks">' + pick(0) + pick(1) + '</div>' +
        '<table class="cmp"><thead><tr><th scope="col"><span class="sr-only">' + esc(K.feature) + '</span></th>' + CTRLS.map(function (m, i) {
          return '<th scope="col" data-c="' + i + '"><a href="#' + m.hash + '">' + shot(m, '180px') + '<b>' + esc(m.tab) + '</b></a></th>';
        }).join('') + '</tr></thead><tbody>' +
        line(K.price, function (m, i) { return cell(m, i, '<b' + (m.price ? '' : ' class="is-soon"') + '>' + esc(price(m) || C.soon) + '</b>'); }) +
        K.rows.map(function (r) {
          return line(r.label, function (m, i) {
            var has = !r.port || m.ports.indexOf(r.port) >= 0;
            return cell(m, i, esc(r.port ? (has ? K.yes : K.no) : factOf(m, r.fact)), !has);
          });
        }).join('') +
        '</tbody><tfoot><tr><td></td>' + CTRLS.map(function (m, i) {
          return cell(m, i, m.price ? '<a class="btn btn--line" href="' + esc(m.store) + '">' + esc(K.buy) + '<span class="sr-only"> ' + esc(m.id) + '</span></a>' : '<a class="more" href="#' + m.hash + '">' + esc(K.see) + '<span class="sr-only"> ' + esc(m.id) + '</span></a>');
        }).join('') + '</tr></tfoot></table></div>';
    },

    comprar: function () {
      var K = C.store;
      return '<div class="wrap">' + top(K) + '<ul class="shop">' + M.map(function (m) {
        var p = price(m);
        return '<li>' + shot(m, '(max-width: 860px) 34vw, 240px') + '<div class="shop__txt"><h2><a href="#' + m.hash + '">' + esc(m.tab) + '</a></h2><p>' + esc(m.count) + ', ' + esc(m.cm.join(' × ')) + ' cm</p></div>' +
          '<p class="price' + (p ? '' : ' is-soon') + '">' + esc(p || C.soon) + '</p>' +
          (p ? '<a class="btn" href="' + esc(m.store) + '">' + esc(K.buy) + '<span class="sr-only"> ' + esc(m.id) + '</span></a>' : '<a class="btn btn--line" href="#' + m.hash + '">' + esc(K.see) + '<span class="sr-only"> ' + esc(m.id) + '</span></a>') + '</li>';
      }).join('') + '</ul><div class="sec two"><div><h2>' + esc(K.waitTitle) + '</h2><p>' + esc(K.wait) + '</p>' + ext(K.waitHref, K.waitGo, 'btn btn--line') + '</div>' +
        '<div><h2>' + esc(K.doubt) + '</h2><p><a href="#comparar">' + esc(K.compare) + '</a></p></div></div></div>';
    },

    suporte: function () {
      return '<div class="wrap">' + top(C.support) + C.support.groups.map(function (g) {
        return '<section class="help"><h2>' + esc(g.title) + '</h2><ul>' + g.links.map(function (l) {
          return '<li><a href="' + esc(l.href) + '"' + (/^mailto/.test(l.href) ? '' : ' target="_blank" rel="noopener noreferrer"') + '><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + ICON[l.key] + '</svg><b>' + esc(l.title) + '</b><span>' + esc(l.text) + '</span>' +
            (/^mailto/.test(l.href) ? '' : '<span class="sr-only"> (' + esc(C.newTab) + ')</span>') + '</a></li>';
        }).join('') + '</ul></section>';
      }).join('') + '</div>';
    }
  };
  VIEW.modelo = window.BF_MODELO({ C: C, esc: esc, byHash: byHash, price: price, ext: ext, photo: photo, shot: shot, facts: facts, row: row, pair: pair, tabs: tabs });

  /* ------------------------------------------------------ menu e rodapé */
  var ICON = {
    inicio: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 10v9.5h11V10"/>',
    controladoras: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/>',
    apps: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    suporte: '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.4-2.6 3.9"/><path d="M12 17.3h.01"/>',
    comprar: '<path d="M3 3h2l3 12h11l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    /* Suporte: a chave é a `key` do link, no content.js. */
    updater: '<path d="M12 4v10.5M7.8 10.5l4.2 4.2 4.2-4.2"/><path d="M4.5 15.5v4h15v-4"/>',
    manual: '<path d="M12 6.5C10.2 5 7.6 4.5 4 4.5v13.4c3.6 0 6.2.6 8 2.1 1.8-1.5 4.4-2.1 8-2.1V4.5c-3.6 0-6.2.5-8 2z"/><path d="M12 6.5V20"/>',
    youtube: '<rect x="3" y="5.5" width="18" height="13" rx="3.5"/><path d="M10.2 9.2v5.6l4.8-2.8z"/>',
    setlist: '<path d="M4 6h9M4 11h9M4 16h5"/><path d="M17.5 16.5V6.5l3 1.6"/><circle cx="15.3" cy="16.8" r="2.2"/>',
    backup: '<path d="M13 3.5H5.5v17h7M13 3.5l4.5 4.5v2.5M13 3.5V8h4.5"/><circle cx="16.3" cy="15.8" r="3"/><path d="m18.5 18 2.3 2.4"/>',
    monitor: '<circle cx="12" cy="12" r="9"/><path d="M10.3 3.2v2h3.4v-2"/><g class="dots"><circle cx="6.6" cy="12" r="1"/><circle cx="8.2" cy="15.8" r="1"/><circle cx="12" cy="17.4" r="1"/><circle cx="15.8" cy="15.8" r="1"/><circle cx="17.4" cy="12" r="1"/></g>',
    freq: '<path d="M2.5 12c1.6-7.3 3.8-7.3 5.4 0s3.8 7.3 5.4 0 3.8-7.3 5.4 0c.5 2.2 1.1 3.7 1.8 4.6"/>',
    rivus: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><rect x="5.5" y="7.5" width="4.5" height="9" rx="1"/><rect x="14" y="7.5" width="4.5" height="9" rx="1"/><path d="M10 10.5h4"/><g class="dots"><circle cx="7.75" cy="14" r=".9"/><circle cx="16.25" cy="14" r=".9"/></g>',
    whatsapp: '<path d="M4.2 19.8 5.4 16A8.3 8.3 0 1 1 8.4 18.8z"/><path d="M9 8.6c-.6 2.9 3.5 7 6.4 6.4l.6-1.6-2-1-1 .9c-1-.5-1.8-1.3-2.3-2.3l.9-1-1-2z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.8 7 8.2 6.2L20.2 7"/>'
  };
  function buildNav() {
    $('#nav').innerHTML = C.nav.main.filter(function (i) { return i.label; }).map(function (i) {
      return '<a href="' + esc(i.href || '#' + i.view) + '"' + (i.view ? ' data-v="' + i.view + '"' : '') + (i.cta ? ' class="btn"' : '') + '>' + esc(i.label) + '</a>';
    }).join('');
    $('#bar').innerHTML = C.nav.main.filter(function (i) { return i.bar; }).map(function (i) {
      return '<a href="#' + i.view + '" data-v="' + i.view + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[i.view] + '</svg>' + esc(i.bar) + '</a>';
    }).join('');
  }
  function buildFooter() {
    var F = C.footer;
    $('#footer').innerHTML = '<div class="wrap"><div class="foot">' + F.cols.map(function (c) {
      var links = c.models ? M.map(function (m) { return { label: m.tab, href: '#' + m.hash }; }) : c.links;
      return '<nav aria-label="' + esc(c.title) + '"><h2>' + esc(c.title) + '</h2><ul>' + links.map(function (l) { return '<li>' + ext(l.href, l.label) + '</li>'; }).join('') + '</ul></nav>';
    }).join('') + '</div><p class="foot__end">' + esc(F.note) + ' · <a href="' + esc(F.obd.href) + '" download="' + esc(F.obd.file) + '" title="' + esc(F.obd.title) + '" aria-label="' + esc(F.obd.title) + '">' + esc(F.obd.label) + '</a><span>' + esc(F.end) + '</span></p></div>';
  }

  /* ------------------------------------------------------------- rotas */
  var ALIAS = { '': 'inicio', inicio: 'inicio', controladoras: 'controladoras', comparar: 'comparar', comprar: 'comprar', loja: 'comprar',
    apps: 'apps', software: 'apps', suporte: 'suporte', downloads: 'suporte', manual: 'suporte' };
  var SEC = { info: 1, conects: 1, comprar: 1 };
  function route() {
    var p = location.hash.slice(1).toLowerCase().split('/'), m = byHash(p[0]);
    if (m) return SEC[p[1]] || !ALIAS[p[1]] || !p[1] ? { view: 'modelo', m: m, sec: SEC[p[1]] ? p[1] : '' } : { view: ALIAS[p[1]] };
    return ALIAS[p[0]] ? { view: ALIAS[p[0]] } : null;
  }
  var view = $('#view'), apps = $('#panel-apps'), now = '';
  /* Voltar devolve o lugar em que a página estava; clique em link abre no topo. */
  var pos = {}, link = false;
  function scrollTo(sec, smooth) {
    var el = sec && $('#sec-' + sec), how = smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant';
    if (el) el.scrollIntoView({ behavior: how, block: 'start' }); else window.scrollTo({ top: 0, behavior: how });
  }
  function show(first) {
    var back = !first && !link; link = false;
    var r = route();
    if (!r) { if (!first) return; r = { view: 'inicio' }; }
    var key = r.m ? r.m.hash : r.view;
    if (key === now) { scrollTo(r.sec, true); return; }
    pos[now] = window.scrollY; now = key;
    view.hidden = r.view === 'apps';
    apps.hidden = r.view !== 'apps';
    if (r.view === 'apps') view.innerHTML = ''; else view.innerHTML = VIEW[r.view](r.m);
    var area = r.m ? 'controladoras' : r.view;
    $$('[data-v]').forEach(function (a) { if (a.getAttribute('data-v') === area) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var h1 = $('h1', r.view === 'apps' ? apps : view), name = r.m ? r.m.id : r.view === 'inicio' ? '' : h1.textContent.trim();
    document.title = name ? name + ' | BFMIDI' : 'BFMIDI — ' + C.home.title;
    if (r.view === 'comparar') compare();
    /* A aba do modelo aberto à vista, quando a fileira de abas rola de lado. */
    var tab = $('.tabs [aria-current]', view); if (tab) tab.parentNode.scrollLeft = tab.offsetLeft - 20;
    if (!first) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
    if (!first || r.sec) requestAnimationFrame(function () { if (back && pos[key]) window.scrollTo(0, pos[key]); else scrollTo(r.sec); });
    if (r.view === 'inicio' && location.hash) history.replaceState(null, '', location.pathname + location.search);
  }

  /* COMPARAR no celular: duas colunas, escolhidas nos dois seletores. */
  function compare() {
    var picks = $$('.picks select', view);
    function paint() {
      var on = picks.map(function (s) { return s.value; });
      $$('.cmp [data-c]', view).forEach(function (c) { c.classList.toggle('is-off', on.indexOf(c.getAttribute('data-c')) < 0); });
    }
    picks[0].value = '0'; picks[1].value = '2';
    picks.forEach(function (s, i) {
      s.addEventListener('change', function () {
        var o = picks[1 - i];
        if (o.value === s.value) o.value = String((+s.value + 1) % CTRLS.length);
        paint();
      });
    });
    paint();
  }

  window.addEventListener('hashchange', function () { show(false); });
  /* Tocar no link da página já aberta volta ao topo (ou ao trecho). */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.classList.contains('skip')) { e.preventDefault(); var h = $('h1', view.hidden ? apps : view); h.tabIndex = -1; h.focus(); return; }
    link = a.getAttribute('href') !== (location.hash || '#inicio');
    if (!link) { e.preventDefault(); scrollTo((route() || {}).sec, true); }
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  buildNav(); buildFooter(); show(true);
})();
