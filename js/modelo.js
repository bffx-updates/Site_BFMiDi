/* A PÁGINA DE UM MODELO (#8sw, #nano, #4sw, #loop…), dez/2026.

   Fotos PARADAS e texto: nada de vídeo, 3D, palco preso ou troca de imagem
   conforme a rolagem. Cada foto só é baixada quando está perto da tela.
   Os textos moram em C.pages (js/content.js) e as fotos em assets/fotos/,
   geradas por scripts/fotos/gerar.mjs. Visual em css/modelo.css.

   Blocos de uma página, na ordem de `blocks`:
     split  foto de um lado, texto do outro (`frame`: foto com moldura;
            `tablet`: no lugar da foto, uma tela do app num tablet)
     pair   dois cartões lado a lado, cada um com a sua foto
     notes  três frases curtas em colunas
     rear   a foto da traseira e a lista de conexões
   `sec` ('info' ou 'conects') marca o bloco a que levam as abas Recursos e
   Conexões, e os endereços #<modelo>/info e #<modelo>/conects. */
window.BF_MODELO = function (H) {
  'use strict';
  var C = H.C, esc = H.esc;

  function foto(name, alt, sizes, first) {
    var b = 'assets/fotos/' + esc(name);
    return '<img src="' + b + '.webp" srcset="' + b + '-sm.webp 800w, ' + b + '.webp 1600w" sizes="' + sizes + '"' +
      ' width="1600" height="1000" alt="' + esc(alt || '') + '" decoding="async"' + (first ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
  }
  function fig(m, b, sizes) {
    return '<div class="mp-photo' + (b.frame ? ' is-frame' : '') + '">' + foto(m.hash + '-' + b.photo, b.alt, sizes) + '</div>';
  }
  function tablet(b) {
    return '<div class="mp-tablet"><img src="assets/fotos/' + esc(b.tablet) + '.webp" width="692" height="519" alt="' + esc(b.alt || '') + '" loading="lazy" decoding="async"></div>';
  }
  function link(cls, go, href, label, arrow) {
    return '<a class="' + cls + '" href="' + esc(href) + '" data-go="' + go + '">' + esc(label) + (arrow ? H.shopSvg('go', '') : '') + '</a>';
  }
  function paras(t) { return [].concat(t || []).map(function (x) { return '<p class="mp-p">' + esc(x) + '</p>'; }).join(''); }
  function nums(list) {
    return list ? '<dl class="mp-nums">' + list.map(function (n) {
      return '<div><dt><b class="pg-readout">' + esc(n.v) + '</b> ' + esc(n.l) + '</dt><dd>' + esc(n.note) + '</dd></div>';
    }).join('') + '</dl>' : '';
  }
  function brands(b) {
    var K = C.buy.compat;
    return b.brands ? '<p class="mp-brands"><b>' + esc(b.brands) + '</b> ' + esc(K.brands.join(', ')) + '.</p>' : '';
  }
  function open(b, cls) { return '<section class="mp-sec ' + cls + '"' + (b.sec ? ' id="sec-' + b.sec + '"' : '') + '>'; }

  var BLOCK = {
    split: function (m, b) {
      return open(b, 'mp-split') +
        (b.tablet ? tablet(b) : fig(m, b, '(max-width: 860px) 92vw, 46vw')) +
        '<div class="mp-txt"><h3 class="mp-t">' + esc(b.title) + '</h3>' + paras(b.body) + nums(b.nums) + brands(b) + '</div></section>';
    },
    pair: function (m, b) {
      return open(b, 'mp-pair') + (b.title ? '<h3 class="mp-t">' + esc(b.title) + '</h3>' : '') +
        '<div class="mp-cards">' + b.cards.map(function (c) {
          return '<article class="mp-card pg-card">' + fig(m, c, '(max-width: 860px) 92vw, 40vw') +
            '<h4 class="mp-card__t">' + esc(c.title) + '</h4>' + paras(c.body) + '</article>';
        }).join('') + '</div></section>';
    },
    notes: function (m, b) {
      return open(b, 'mp-notes') + '<h3 class="mp-t">' + esc(b.title) + '</h3><ul role="list">' + b.items.map(function (n) {
        return '<li><b>' + esc(n.t) + '</b> ' + esc(n.p) + '</li>';
      }).join('') + '</ul></section>';
    },
    /* Conexões: `ports` aceita a chave de C.ports ou { tag, name, role }. */
    rear: function (m, b) {
      return open(b, 'mp-rear') + '<div class="mp-rear__head"><h3 class="mp-t">' + esc(b.title) + '</h3>' + paras(b.body) + '</div>' +
        fig(m, b, '(max-width: 860px) 92vw, 70vw') +
        '<dl class="mp-ports">' + b.ports.map(function (k) {
          var p = typeof k === 'string' ? C.ports[k] : k.port ? Object.assign({}, C.ports[k.port], k) : k;
          return '<div><dt><span class="pg-tag">' + esc(p.tag) + '</span> <b>' + esc(p.name) + '</b></dt><dd>' + esc(p.role) + '</dd></div>';
        }).join('') + '</dl></section>';
    }
  };

  return function (m) {
    var P = C.pages[m.hash], T = C.pageText, price = H.priceOf(m), at = '#' + m.hash,
        /* Sem preço, o modelo ainda não está à venda: "Em breve", sem botão de compra. */
        buy = price ? link('pg-cta', 'view:comprar', at + '/comprar', T.buy.replace('{model}', m.tab), true) : '';
    return '<div class="panel-inner pg"><div class="mp mp--' + esc(m.hash) + '">' +
      '<div class="mp-hero">' +
        '<div class="mp-hero__txt">' +
          H.pgHead({ id: 'modelo-title', title: P.title[0], hot: P.title[1], lead: P.lead }) +
          '<p class="mp-price pg-readout">' + esc(price || C.buy.soon) + '</p>' +
          '<div class="mp-go">' + buy +
            link('pg-ghost', 'view:conects', at + '/conects', T.ports) + '</div>' +
        '</div>' +
        '<div class="mp-photo">' + foto(m.hash + '-hero', P.alt, '(max-width: 860px) 92vw, 52vw', true) + '</div>' +
        '<dl class="mp-facts">' + P.facts.map(function (f) {
          return '<div><dt>' + esc(f.l) + '</dt><dd class="pg-readout">' + esc(f.v) + '</dd></div>';
        }).join('') + '</dl>' +
      '</div>' +
      P.blocks.map(function (b) { return BLOCK[b.kind](m, b); }).join('') +
      '<section class="mp-end pg-card"><div><h3 class="mp-t">' + esc(m.id) + '</h3>' + paras(P.end || T.end) + '</div>' +
        '<div class="mp-go">' + (m.kind === 'loop'
          ? link('pg-ghost', 'view:controladoras', '#controladoras', T.lineup)
          : link('pg-ghost', 'view:apps', '#apps', T.app) + link('pg-ghost', 'view:comparar', '#comparar', T.compare)) +
          buy + '</div></section>' +
    '</div></div>';
  };
};
