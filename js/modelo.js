/* A PÁGINA DE UM MODELO (#8sw, #nano, #loop…). Recebe em `H` as peças do
   main.js e devolve a função que monta o HTML. Textos em `models` do
   js/content.js, fotos em assets/fotos/ (scripts/fotos/gerar.mjs).

   Na ordem: abertura (nome, preço, ficha) · os `blocks` do modelo · para quem é
   · conexões · compra · os outros modelos. Tipos de bloco:
     pair   duas fotos lado a lado, cada uma com título e frase
     split  foto (ou uma tela num tablet) de um lado, texto do outro
     notes  três frases em colunas
   `sec` marca o trecho a que levam os endereços #<modelo>/info, /conects e
   /comprar. */
window.BF_MODELO = function (H) {
  'use strict';
  var C = H.C, T = C.pageText, esc = H.esc;

  function paras(t) { return [].concat(t || []).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join(''); }
  function notes(list) {
    return list ? '<dl class="notes">' + list.map(function (n) { return '<div><dt>' + esc(n[0]) + '</dt><dd>' + esc(n[1]) + '</dd></div>'; }).join('') + '</dl>' : '';
  }
  function open(b, cls) { return '<section class="sec ' + cls + '"' + (b.sec ? ' id="sec-' + b.sec + '"' : '') + '>'; }

  var BLOCK = {
    pair: function (m, b) { return open(b, 'pair') + H.pair(b, m.hash + '-') + '</section>'; },
    split: function (m, b) {
      return open(b, 'split') +
        (b.tablet ? '<div class="tablet"><img src="assets/fotos/' + esc(b.tablet) + '.webp" width="692" height="519" alt="' + esc(b.alt) + '" loading="lazy" decoding="async"></div>'
          : H.photo(m.hash + '-' + b.photo, b.alt, '(max-width: 860px) 92vw, 600px', b.frame ? 'is-frame' : '')) +
        '<div class="split__txt"><h2>' + esc(b.title) + '</h2>' + paras(b.body) + notes(b.notes) + '</div></section>';
    },
    notes: function (m, b) { return open(b, 'notes-sec') + '<h2>' + esc(b.title) + '</h2>' + notes(b.notes) + '</section>'; }
  };

  /* PARA QUEM É: honesto de propósito, manda para outro modelo quando for o caso. */
  function fit(m) {
    var loop = m.kind === 'loop';
    return '<section class="sec fit"><div><h2>' + esc(loop ? T.fitLoop : T.fit.replace('{a}', m.art)) + '</h2><ul>' +
      m.fit.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h2>' + esc(loop ? T.otherLoop : T.other) + '</h2><ul>' + m.other.map(function (o) {
        var to = H.byHash(o[0]);
        return '<li>' + esc(o[1]) + ': <a href="#' + esc(o[0]) + '">' + esc(to ? to.tab : T.all) + '</a></li>';
      }).join('') + '</ul></div></section>';
  }

  /* CONEXÕES: uma linha sai de cada porta da foto até a etiqueta. No celular as
     etiquetas viram números, os mesmos da lista. */
  function port(k) { return typeof k === 'string' ? C.ports[k] : k.port ? Object.assign({}, C.ports[k.port], k) : k; }
  function rear(m) {
    var R = m.rear, t = R.cut[0], h = R.cut[1] - t;
    var ports = R.at.map(function (a) { return { p: port(a[0]), x: a[1], y: (a[2] - t) / h * 100 }; });
    var list = ports.map(function (o, i) { return Object.assign({ n: i + 1 }, o.p); }).filter(function (p) { return p.name; });
    ['bluetooth', 'wifi'].forEach(function (k) { if (m.ports.indexOf(k) >= 0) list.push(C.ports[k]); });
    return '<section class="sec rear" id="sec-conects"><h2>' + esc(T.rear) + '</h2>' +
      '<figure class="rear__fig"><div class="rear__crop" style="aspect-ratio:1600/' + (h * 10) + '">' +
        '<img src="assets/fotos/' + m.hash + '-traseira.webp" srcset="assets/fotos/' + m.hash + '-traseira-sm.webp 800w, assets/fotos/' + m.hash + '-traseira.webp 1600w"' +
          ' sizes="(max-width: 860px) 92vw, 980px" width="1600" height="1000" style="top:' + (-t / h * 100).toFixed(2) + '%" alt="' + esc(R.alt) + '" loading="lazy" decoding="async">' +
        ports.map(function (o) { return '<i class="rear__line" style="left:' + o.x + '%;top:' + o.y.toFixed(1) + '%"></i>'; }).join('') +
      '</div><div class="rear__tags" aria-hidden="true">' +
        ports.map(function (o, i) { return '<span style="left:' + o.x + '%"><b class="tag">' + esc(o.p.tag) + '</b><b class="num">' + (i + 1) + '</b></span>'; }).join('') +
      '</div></figure>' +
      '<dl class="ports">' + list.map(function (p) {
        return '<div><dt>' + (p.n ? '<b class="num" aria-hidden="true">' + esc(p.nums || p.n) + '</b>' : '') + '<b class="tag' + (p.air ? ' is-air' : '') + '">' + esc(p.listTag || p.tag) + '</b></dt>' +
          '<dd><b>' + esc(p.name) + '</b> ' + esc(p.role) + '</dd></div>';
      }).join('') + '</dl></section>';
  }

  function buyBtn(m, cls) { return '<a class="btn ' + (cls || '') + '" href="' + esc(m.store) + '">' + esc(T.buy) + '</a>'; }

  return function (m) {
    var price = H.price(m);
    return '<div class="wrap model">' + H.tabs(m) +
      '<div class="model__top">' +
        '<div class="model__txt"><h1>' + esc(m.tab) + '</h1><p class="lead">' + esc(m.lead) + '</p>' +
          '<p class="price' + (price ? '' : ' is-soon') + '">' + esc(price || C.soon) + '</p>' +
          (price ? buyBtn(m) : H.ext(T.askHref, T.ask, 'btn btn--line')) + H.facts(m) + '</div>' +
        H.photo(m.hash + '-hero', m.alt, '(max-width: 860px) 92vw, 720px', 'model__photo', true) +
      '</div>' +
      m.blocks.map(function (b) { return BLOCK[b.kind](m, b); }).join('') +
      fit(m) + rear(m) +
      '<section class="sec buy" id="sec-comprar">' + H.shot(m, '360px') +
        '<div class="buy__txt"><h2>' + esc(m.id) + '</h2><p class="price' + (price ? '' : ' is-soon') + '">' + esc(price || C.soon) + '</p></div>' +
        '<div class="buy__go">' + (price
          ? buyBtn(m) + '<p class="small">' + esc(T.store) + '</p>' + (m.wait ? '<p class="small">' + H.ext(m.wait, T.wait) + '</p>' : '')
          : '<p>' + esc(T.soon) + '</p>' + H.ext(T.askHref, T.ask, 'btn btn--line')) + '</div></section>' +
      '<section class="sec"><div class="head"><h2>' + esc(T.others) + '</h2><a class="more" href="#comparar">' + esc(T.compare) + '</a></div>' + H.row(m) + '</section>' +
    '</div>';
  };
};
