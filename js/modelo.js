/* A PÁGINA DE UM MODELO (#8sw, #nano, #loop…). Recebe em `H` as peças do
   main.js e devolve a função que monta o HTML. Textos em `models` do
   js/content.js, fotos em assets/fotos/ (scripts/fotos/cinza/).

   Na ordem: capa (nome, preço) · ficha · os `blocks` do modelo · para quem é
   · conexões · compra · os outros modelos. Tipos de bloco:
     pair   duas fotos lado a lado, cada uma com título e frase
     split  foto (ou uma tela num tablet) de um lado, texto do outro
     notes  três frases em colunas: [título, texto] e, se houver, [rótulo, endereço] de um link
   `sec` marca o trecho a que levam os endereços #<modelo>/info, /conects e
   /comprar. */
window.BF_MODELO = function (H) {
  'use strict';
  var C = H.C, T = C.pageText, esc = H.esc;

  function paras(t) { return [].concat(t || []).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join(''); }
  function notes(list) {
    return list ? '<dl class="notes">' + list.map(function (n) { return '<div><dt>' + esc(n[0]) + '</dt><dd>' + esc(n[1]) + (n[3] ? ' ' + H.ext(n[3], n[2]) : '') + '</dd></div>'; }).join('') + '</dl>' : '';
  }
  function open(b, cls) { return '<section class="sec ' + cls + '"' + (b.sec ? ' id="sec-' + b.sec + '"' : '') + '>'; }

  var BLOCK = {
    pair: function (m, b) { return open(b, 'pair') + H.pair(m, b) + '</section>'; },
    split: function (m, b) {
      return open(b, 'split') +
        (b.tablet ? '<div class="tablet"><img src="assets/fotos/' + esc(b.tablet) + '.webp" width="692" height="519" alt="' + esc(b.alt) + '" loading="lazy" decoding="async"></div>'
          : H.figure(m, b, '(max-width: 860px) 92vw, 680px')) +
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
    var R = m.rear;
    var ports = R.at.map(function (a) { return { p: port(a[0]), x: a[1], y: a[2] }; });
    var list = ports.map(function (o, i) { return Object.assign({ n: i + 1 }, o.p); }).filter(function (p) { return p.name; });
    ['bluetooth', 'wifi'].forEach(function (k) { if (m.ports.indexOf(k) >= 0) list.push(C.ports[k]); });
    return '<section class="sec rear" id="sec-conects"><h2>' + esc(T.rear) + '</h2><div class="rear__box">' +
      '<figure class="rear__fig"><div class="rear__crop">' +
        '<img src="assets/fotos/' + m.hash + '-traseira.webp" srcset="assets/fotos/' + m.hash + '-traseira-sm.webp 800w, assets/fotos/' + m.hash + '-traseira.webp 1600w"' +
          ' sizes="(max-width: 1330px) 94vw, 1280px" width="1600" height="600" alt="' + esc(R.alt) + '" loading="lazy" decoding="async">' +
        ports.map(function (o) { return '<i class="rear__line" style="left:' + o.x + '%;top:' + o.y + '%"></i>'; }).join('') +
      '</div><div class="rear__tags" aria-hidden="true">' +
        ports.map(function (o, i) { return '<span style="left:' + o.x + '%"><b class="tag">' + esc(o.p.tag) + '</b><b class="num">' + (i + 1) + '</b></span>'; }).join('') +
      '</div></figure>' +
      '<dl class="ports">' + list.map(function (p) {
        return '<div><dt>' + (p.n ? '<b class="num" aria-hidden="true">' + esc(p.nums || p.n) + '</b>' : '') + '<b class="tag' + (p.air ? ' is-air' : '') + '">' + esc(p.listTag || p.tag) + '</b></dt>' +
          '<dd><b>' + esc(p.name) + '</b> ' + esc(p.role) + '</dd></div>';
      }).join('') + '</dl></div></section>';
  }

  function buyBtn(m) { return '<a class="btn" href="' + esc(m.store) + '">' + esc(T.buy) + '</a>'; }

  return function (m) {
    var price = H.price(m), go = m.store ? buyBtn(m) : H.ext(T.askHref, T.ask, 'btn');
    return H.capa(m, m.tab, m.lead, go + '<span class="price">' + esc(price || C.soon) + '</span>', m.tab.length > 6 ? 'is-long' : '') + '<div class="wrap model">' + H.tabs(m) + H.facts(m) +
      m.blocks.map(function (b) { return BLOCK[b.kind](m, b); }).join('') +
      rear(m) + fit(m) +
      '<section class="sec buy" id="sec-comprar"><div class="buy__in">' + H.shot(m, '(max-width: 860px) 92vw, 640px') +
        '<div class="buy__txt"><h2>' + esc(m.id) + '</h2><p class="price' + (price ? '' : ' is-soon') + '">' + esc(price || C.soon) + '</p>' +
        '<div class="buy__go">' + go + '<p class="small">' + esc(m.store ? T.store : T.soon) + '</p>' + (m.wait ? '<p class="small">' + H.ext(m.wait, T.wait) + '</p>' : '') + '</div></div></div></section>' +
      '<section class="sec"><div class="head"><h2>' + esc(T.others) + '</h2><a class="more" href="#comparar">' + esc(T.compare) + '</a></div>' + H.row(m) + '</section>' +
    '</div>';
  };
};
