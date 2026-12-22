/* ============================================================================
   BFMIDI — LANDING (Site/) · COMPORTAMENTO
   ============================================================================
   Nada de copy aqui: todo texto nasce em js/content.js (window.BF_CONTENT),
   carregado ANTES deste arquivo.

   O QUE ESTE ARQUIVO FAZ
     1. monta o MENU pelo conteúdo            5. páginas Comparar e Comprar
     2. troca de MODELO e troca de PAINEL     6. um clique só: [data-go]
     3. link direto por hash (#8sw, #8sw/info) 7. anúncio para leitor de tela
     4. a página do modelo (js/modelo.js)

   ----------------------------------------------------------------------------
   O ESTADO DA PÁGINA INTEIRA SÃO DOIS NÚMEROS: qual modelo e qual vista.

       vista 'home'    ->  a PÁGINA do modelo
       vista 'info' | 'conects'
                       ->  a mesma página, já na seção pedida
       vista 'comprar' ->  a compra daquele modelo
       vista 'apps' | 'downloads' (Suporte) | 'manual' | 'comparar' | 'loja'
                       ->  páginas do site; o modelo fica guardado

   A página ROLA como uma leitura normal, mas a navegação toda continua cabendo
   em `apply(modelo, vista)`: o painel troca por opacidade, dentro da mesma
   caixa, e cada troca de vista volta ao topo (sem scrollIntoView, âncora nem
   seção). Quem abre o painel pelo meio de uma rolagem anterior perderia o
   título de vista.

   ----------------------------------------------------------------------------
   O MENU (out/2026) TEM TRÊS NÍVEIS, cada um com um papel só (bloco MENU, no
   fim do arquivo; textos em ui.nav do content.js; visual em css/refine.css):
     1 o MENU PRINCIPAL, as seções do site, sempre as mesmas (topo no
       computador, barra de baixo no celular);
     2 os MODELOS, só nas telas de controladora;
     3 as SEÇÕES do modelo aberto, dentro da página.
   Os três são <nav> com links de verdade e o item aceso é
   aria-current="page" — e não abas nem grupo de botões: cada clique troca a
   PÁGINA (título do documento, URL, painel), que é o que um link faz.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.BF_CONTENT;
  if (!C || !C.models || !C.models.length) return;   /* sem conteúdo, sem página */

  var MODELS = C.models;
  var SUB = (C.sub && C.sub.items) || [];
  var RES = C.resources.items;
  /* As duas páginas do menu que não são de um modelo nem um recurso
     (out/2026): Comparar e Comprar. Textos em C.compare e C.store. */
  var EXTRA = [
    { key: 'comparar', eyebrow: C.compare.eyebrow },
    { key: 'loja',     eyebrow: C.store.eyebrow },
    { key: 'inicio',        eyebrow: C.home.eyebrow },
    { key: 'controladoras', eyebrow: C.lineup.eyebrow }
  ];
  /* Vistas do SITE que não dependem do modelo aberto: montadas uma vez. */
  var SITE_ONCE = { inicio: 1, controladoras: 1 };

  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ------------------------------------------------------------------ util */

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* `<img>` de mídia. `width`/`height` NÃO são declarados porque a altura real
     depende do recorte de cada arquivo; em vez disso a caixa que a contém tem
     proporção fixa no CSS, então também não há salto de layout (CLS). */
  function imgTag(key, alt, sizes, eager) {
    return '<img src="assets/' + esc(key) + '.webp"' +
           ' srcset="assets/' + esc(key) + '-sm.webp 800w, assets/' + esc(key) + '.webp 1600w"' +
           ' sizes="' + esc(sizes) + '"' +
           ' alt="' + esc(alt || '') + '"' +
           (eager ? ' fetchpriority="high"' : ' decoding="async"') +
           '>';
  }

  function listTag(items) {
    if (!items || !items.length) return '';
    return '<ul class="band-list">' + items.map(function (li) {
      return '<li>' + esc(li) + '</li>';
    }).join('') + '</ul>';
  }


  /* ------------------------------------------------ peças compartilhadas */

  /* Anel de LED de 3 arcos, o mesmo desenho do anel dos footswitches (estilo
     em css/pages.css, `.pg-ring`). `color` é a cor do ASSUNTO, passada como
     string de token: 'var(--led-usb)' (tabela em css/tokens.css). `ico` é SVG
     opcional, já com a classe `pg-ring__ico`. Decorativo: quem carrega o
     sentido é o texto ao lado. */
  function ledRing(color, ico) {
    return '<span class="pg-ring" style="--c:' + esc(color) + '" aria-hidden="true">' +
      '<svg class="pg-ring__svg" viewBox="0 0 100 100"><circle class="pg-ring__off" cx="50" cy="50" r="38" pathLength="360"/><circle cx="50" cy="50" r="38" pathLength="360"/></svg>' +
      '<span class="pg-ring__glow"></span>' + (ico || '') + '</span>';
  }

  /* Cabeçalho dos painéis (css/pages.css, `.pg-head`): micro-rótulo com o
     nome do modelo na etiqueta branca do chassi, título em duas linhas (a
     segunda num tom mais baixo) e o lead. Todo texto chega de content.js.
       o.kicker  a palavra do micro-rótulo
       o.model   a etiqueta branca (o nome do modelo); o.tag é sinônimo, para
                 etiqueta que não é modelo. Sem nenhum dos dois, o micro-rótulo
                 sai sem etiqueta (Downloads, Manual)
       o.id      id do <h2>, para aria-labelledby e para o foco do "Pular"
       o.title / o.hot / o.lead  as duas linhas do título e o lead
     Sem palavra e sem etiqueta, o micro-rótulo não é desenhado. */
  function pgHead(o) {
    var tag = o.model || o.tag;
    /* Sem micro-rótulo acima do título (13/11/2026): a faixa de modelos
       já diz qual modelo está aberto, e o título fala por si. `kicker` e
       `model` continuam aceitos e são ignorados. */
    void tag;
    return '<header class="pg-head">' +
      '<h2 class="pg-title"' + (o.id ? ' id="' + esc(o.id) + '"' : '') + '><span class="pg-title__line">' + esc(o.title) + '</span>' +
        (o.hot ? '<span class="pg-title__line pg-title__hot">' + esc(o.hot) + '</span>' : '') + '</h2>' +
      (o.lead ? '<p class="pg-lead">' + esc(o.lead) + '</p>' : '') +
    '</header>';
  }

  /* --------------------------------------------------------------- elementos */

  var live     = $('#live-region');

  var heroH1b  = $('#hero-h1b');

  /* A vista 'home' é a PÁGINA DO MODELO (js/modelo.js): o modelo na faixa
     de modelos e a aba "Visão geral" levam a ela. */
  var panels = { home: $('#panel-home') };
  RES.forEach(function (item) { panels[item.key] = $('#panel-' + item.key); });
  SUB.forEach(function (s) { panels[s.key] = $('#panel-' + s.key); });
  EXTRA.forEach(function (s) { panels[s.key] = $('#panel-' + s.key); });

  /* As fotos da fileira em escala (assets/<shot>.webp, recorte justo no
     corpo): largura e altura do arquivo grande, em px. Foto nova entra aqui. */
  var SHOT_SIZE = {
    '8sw-frente': [1600, 1084], '6sw-frente': [1600, 536], 'nano-frente': [1600, 889],
    'micro-frente': [1600, 1317], '4sw-frente': [1600, 375], 'loop-frente': [1600, 388]
  };
  /* As controladoras, sem o Mini Loop (que é um looper): a tabela Comparar. */
  var CTRLS = MODELS.filter(function (m) { return m.kind !== 'loop'; });

  function eyebrowOf(key) {
    var items = SUB.concat(RES, EXTRA);
    for (var i = 0; i < items.length; i++) if (items[i].key === key) return items[i].eyebrow;
    return '';
  }

  /* ---------------------------------------------------- painel SHOP ----
     Mesma linguagem dos outros painéis (css/pages.css + css/shop.css):
     cabeçalho pgHead com a etiqueta branca do modelo, a foto da
     página do modelo, a
     ficha em números (.pg-readout + .pg-label, como no INFO), as
     etiquetas de porta do chassi e o cartão de compra com o WhatsApp do
     grupo de espera no mesmo acabamento.

     O que o dono ESCONDEU com `buy.hideDetails` (preço, lead genérico e
     lista) continua escondido; sem a flag o bloco volta, dentro do cartão.
     Botão sem loja (`primary.href` '#') sai desabilitado, com a ficha
     `buy.soon` e a frase `unavailable` (id buy-unavailable) embaixo. */
  var SHOP_ICONS = {
    cart: '<path d="M3 3h2l3 12h11l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    go: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    out: '<path d="M7 17 17 7M9 7h8v8"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.4"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    wa: '<path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.3-4.7A8.5 8.5 0 1 1 20.5 11.8Z"/><path d="M8.3 7.5c.2-.4.4-.4.7-.4h.5l.8 2c.1.3 0 .5-.2.7l-.6.7c-.2.2-.1.4 0 .6a9 9 0 0 0 3.5 3.1c.3.1.5.1.7-.1l.8-1c.2-.3.5-.3.8-.2l1.9.9c.3.1.4.3.4.5 0 .4-.2 1.3-.8 1.8-.6.6-1.5.9-2.5.6-1.1-.3-2.8-.9-4.7-2.6-1.6-1.5-2.7-3.3-3-4.4-.3-1 .1-1.8.5-2.2.3-.3.8-.5 1.2-.5Z"/>'
  };
  function shopSvg(key, cls) {
    return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SHOP_ICONS[key] || '') + '</svg>';
  }
  /* O endereço da loja à vista, tirado do próprio link: trocou o `href`
     no content.js, o texto acompanha. */
  function shopHost(href) {
    var hit = /^https?:\/\/([^\/?#]+)/i.exec(href || '');
    return hit ? hit[1].replace(/^www\./i, '') : '';
  }

  /* O preço da loja (`price` do modelo, em reais), no formato que a loja
     mostra: R$ 1.049,00. Modelo sem `price` não mostra preço nenhum. */
  function priceOf(m) {
    if (!m || typeof m.price !== 'number') return '';
    try {
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(m.price);
    } catch (e) {
      return 'R$ ' + m.price.toFixed(2).replace('.', ',');
    }
  }

  function renderComprar(m) {
    var modelBuy = m.buy || {};
    var b = {
      unavailable: modelBuy.unavailable || C.buy.unavailable,
      price: modelBuy.price || C.buy.price,
      lead: modelBuy.lead || C.buy.lead,
      list: modelBuy.list || C.buy.list,
      primary: modelBuy.primary || C.buy.primary,
      ghost: modelBuy.ghost || C.buy.ghost,
      waitlist: modelBuy.waitlist || null,
      hideDetails: modelBuy.hideDetails === true
    };
    var off = !b.primary || !b.primary.href || b.primary.href === '#';

    /* O botão de compra. Sem loja, ele continua na tela (desabilitado)
       para o visitante saber que o modelo existe e que a compra não é
       por aqui AINDA — o caminho ativo passa a ser o WhatsApp. */
    var cta = '';
    if (b.primary && b.primary.label) {
      if (off) {
        cta = '<button class="pg-cta shop-cta is-off" type="button" disabled aria-describedby="buy-unavailable">' +
                shopSvg('cart', 'shop-cta__ico') + '<span class="shop-cta__label">' + esc(b.primary.label) + '</span>' +
                '<span class="shop-soon">' + esc(C.buy.soon) + '</span></button>' +
              '<p class="shop-dest is-off" id="buy-unavailable">' + shopSvg('clock', 'shop-dest__ico') +
                '<span>' + esc(b.unavailable) + '</span></p>';
      } else {
        var host = shopHost(b.primary.href);
        cta = '<a class="pg-cta shop-cta" href="' + esc(b.primary.href) + '">' +
                shopSvg('cart', 'shop-cta__ico') + '<span class="shop-cta__label">' + esc(b.primary.label) + '</span>' +
                shopSvg('go', 'shop-cta__go') + '</a>' +
              /* "Loja online da BFFX · loja.bffx.com.br": o ponto separa os
                 dois nomes à vista; para o leitor de tela sobra o espaço. */
              (host ? '<p class="shop-dest">' + shopSvg('lock', 'shop-dest__ico') +
                '<span>' + esc(C.buy.storeNote) + ' <span class="shop-dest__host">' +
                '<span class="shop-dest__sep" aria-hidden="true">·</span> <b>' + esc(host) + '</b></span></span></p>' : '');
      }
    }

    /* O grupo de espera (13/11/2026) virou um link discreto abaixo do
       destino da loja: logo abaixo do botão, um bloco grande dizendo
       "caso esteja esgotado" plantava a dúvida na hora da compra. */
    var wait = b.waitlist
      ? '<p class="shop-wait"><a href="' + esc(b.waitlist.href) + '" target="_blank" rel="noopener noreferrer">' +
          esc(C.buy.waitShort || b.waitlist.label) + shopSvg('out', 'shop-wait__go') +
          '<span class="sr-only"> (' + esc(C.buy.newTab) + ')</span></a></p>'
      : '';

    /* Com o que ela funciona: a pergunta que mais trava a compra. */
    var K = m.kind === 'loop' ? null : C.buy.compat;
    var compat = K
      ? '<div class="shop-compat"><p class="shop-compat__t">' + esc(K.title) + '</p>' +
          '<p class="shop-compat__x">' + esc(K.text) + '</p>' +
          '<ul class="shop-compat__list">' + K.brands.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>'
      : '';

    var details = b.hideDetails ? '' :
      '<div class="shop-details"><p class="shop-price">' + esc(b.price) + '</p>' + listTag(b.list) + '</div>';

    /* O preço da loja, à vista no topo do cartão (05/11/2026). Vale também
       com `hideDetails`: o que ela esconde é o texto genérico de C.buy. */
    var amount = priceOf(m);
    /* Modelo que ainda não está à venda: "Em breve" no lugar do preço e do botão. */
    if (!amount) cta = '<p class="shop-dest"><span>' + esc(C.buy.soonNote) + '</span></p>';
    var priceTag = amount
      ? '<p class="shop-amount"><span class="pg-label">' + esc(C.buy.priceLabel || '') + '</span>' +
          '<span class="shop-amount__v pg-readout">' + esc(amount) + '</span></p>'
      : '<p class="shop-amount is-soon"><span class="shop-amount__v pg-readout">' + esc(C.buy.soon) + '</span></p>';

    /* A ficha: os quatro números do modelo, sem as notas, na
       mesma leitura de instrumento (.pg-readout) e com o rótulo neutro
       de cartão (.pg-label). */
    var facts = (m.specs && m.specs.length)
      ? '<dl class="shop-facts">' + m.specs.map(function (s) {
          return '<div class="shop-fact"><dt class="pg-label">' + esc(s.label) + '</dt><dd class="pg-readout">' + esc(s.value) + '</dd></div>';
        }).join('') + '</dl>'
      : '';

    /* Conexões: etiqueta curta à vista (serigrafia), descrição longa de
       `ports` para o leitor de tela. Chave desconhecida é pulada. Um
       chassi que imprime outro nome (a 4SW Start chama a saída TRS de
       MIDI OUT) declara isso no `portTags` do modelo. */
    var keys = (m.ports || []).filter(function (k) { return C.ports && C.ports[k]; });
    var tags = C.buy.portTags || {};
    var alias = m.portTags || {};
    var ports = keys.length
      ? '<div class="shop-ports"><p class="pg-label shop-label" id="shop-ports-label">' + esc(eyebrowOf('conects')) + '</p>' +
          '<ul class="pg-tags" aria-labelledby="shop-ports-label">' + keys.map(function (k) {
            return '<li><span aria-hidden="true">' + esc(alias[k] || tags[k] || C.ports[k].label) + '</span>' +
                   '<span class="sr-only">' + esc(C.ports[k].label) + '</span></li>';
          }).join('') + '</ul></div>'
      : '';

    var stage = '<figure class="shop-stage mp-photo">' + imgTag('fotos/' + m.hash + '-hero', m.shotAlt, '(max-width: 860px) 92vw, 50vw', false) + '</figure>';

    /* `shop--<hash>`: ajuste fino de proporção do palco por modelo (css). */
    return '<div class="panel-inner pg"><div class="shop shop--' + esc(m.hash) + (off ? ' is-off' : '') + '">' +
      /* O micro-rótulo leva a etiqueta do modelo: as
         três abas do modelo abrem com a mesma gramática. */
      pgHead({
        kicker: eyebrowOf('comprar'),
        model: m.id,
        title: m.h1[0],
        hot: m.h1[1],
        lead: b.hideDetails ? m.lead : b.lead
      }) +
      stage +
      '<div class="shop-buy">' + priceTag + details + cta + wait + '</div>' +
      compat +
      facts +
      ports +
    '</div></div>';
  }


  /* Ícones em traço do MENU (out/2026): os itens do menu principal (pela
     `key` de ui.nav.main, mais o Comprar) e o Comparar da faixa de modelos. */
  var NAV_ICONS = {
    inicio: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 10v9.5h11V10"/>',
    ctrl: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/>',
    apps: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    sup: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/><path d="m5.6 5.6 3.9 3.9m5 5 3.9 3.9m0-12.8-3.9 3.9m-5 5-3.9 3.9"/>',
    buy: '<path d="M3 3h2l3 12h11l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    cmp: '<path d="M8 3v18M16 3v18"/><path d="M3 8h5M3 16h5M16 8h5M16 16h5"/>',
    setlist: '<path d="M4 6h11M4 11h11M4 16h7"/><circle cx="17.5" cy="18" r="2.4"/><path d="M19.9 18V8.5l-3.4 1"/>'
  };
  function icon(key) { return '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (NAV_ICONS[key] || '') + '</svg>'; }
  /* ------------------------------------ painéis DOWNLOADS e MANUAL ----
     Os dois com o mesmo desenho (css/downloads.css): cabeçalho pg-head e
     cartões grafite com anel de LED, micro-rótulo, título, descrição e o
     botão, que cobre o cartão inteiro. Link externo abre em nova aba e diz
     isso à vista; link interno (`data-go`) troca o painel sem sair. */
  var DL_ICONS = {
    apps: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    updater: '<path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    central: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    downloads: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    manual: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5V20"/>',
    backup: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6"/><path d="M7 15s2-3 5-3 5 3 5 3-2 3-5 3-5-3-5-3Z"/><circle cx="12" cy="15" r="1"/>',
    /* Tutoriais no YouTube: tela com o botão de play. */
    youtube: '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9.2 5 2.8-5 2.8z"/>',
    /* Monitor MIDI: o sinal chegando (linha de atividade). */
    monitor: '<path d="M2.5 12h4l2.5-6.5 4 13 3-9 1.5 2.5h4"/>',
    /* Gerador de Frequência: uma senoide. */
    freq: '<path d="M2.5 12c2-6.5 4.3-6.5 6.3 0s4.3 6.5 6.3 0 4.3-6.5 6.4 0"/>',
    /* Editor de Setlist: lista com nota musical (o ícone do setlist no app). */
    setlist: '<path d="M4 6h11M4 11h11M4 16h7"/><circle cx="17.5" cy="18" r="2.4"/><path d="M19.9 18V8.5l-3.4 1"/>'
  };
  /* A cor do anel de cada cartão é o ASSUNTO dele (tabela em css/tokens.css):
     o editor é MIDI, o atualizador e a lista de downloads são USB (firmware
     pelo cabo), o manual é documentação, o Backup View lê presets e o
     Monitor MIDI mostra MIDI. A cor
     mora só no anel e no brilho de canto; rótulo e botão ficam neutros. */
  var DL_COLORS = {
    apps: 'var(--led-midi)', central: 'var(--led-midi)',
    updater: 'var(--led-usb)', downloads: 'var(--led-usb)',
    manual: 'var(--led-doc)', youtube: 'var(--led-doc)', backup: 'var(--led-presets)', monitor: 'var(--led-midi)',
    freq: 'var(--led-input)', setlist: 'var(--led-presets)'
  };

  function dlCard(o, D) {
    var ext = !o.go;
    var color = DL_COLORS[o.k] || 'var(--led-usb)';
    return '<li class="dl-card pg-card" style="--c:' + esc(color) + '">' +
      '<div class="dl-card__top">' +
        ledRing(color, '<svg class="pg-ring__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (DL_ICONS[o.k] || DL_ICONS.downloads) + '</svg>') +
        '<p class="dl-card__k pg-label">' + esc(o.kicker || '') + '</p>' +
      '</div>' +
      '<h3 class="dl-card__t">' + esc(o.title) + '</h3>' +
      '<p class="dl-card__p">' + esc(o.text) + '</p>' +
      '<div class="dl-card__foot">' +
        '<a class="dl-card__go pg-ghost" href="' + esc(o.href) + '"' +
          (ext ? ' target="_blank" rel="noopener noreferrer"' : ' data-go="' + esc(o.go) + '"') + '>' +
          '<span>' + esc(o.label) + '</span>' +
          (ext ? '<span class="sr-only"> (' + esc(String(D.newTab || '').toLowerCase()) + ')</span>' : '') +
          shopSvg(ext ? 'out' : 'go', 'dl-card__arrow') +
        '</a>' +
        '<span class="dl-card__dest" aria-hidden="true">' + esc(ext ? (D.newTabShort || D.newTab) : D.here) + '</span>' +
      '</div>' +
    '</li>';
  }

  function renderResource(item) {
    var D = RES.find(function (entry) { return entry.key === 'downloads'; }) || {};
    var model = MODELS[curModel >= 0 ? curModel : 0];
    function byKey(list, key) {
      return (list || []).find(function (link) { return link.key === key; });
    }
    function fromLink(link) {
      return link && { k: link.key, kicker: link.kicker, title: link.title, text: link.description, label: link.label, href: link.href };
    }
    var cards = [];
    if (item.key === 'downloads') {
      var manualItem = RES.find(function (entry) { return entry.key === 'manual'; });
      cards.push(fromLink(byKey(item.links, 'updater')));
      cards.push(fromLink(manualItem && (byKey(manualItem.links, 'manual') || manualItem.links[0])));
      cards.push(fromLink(byKey(item.links, 'youtube')));
      cards.push(fromLink(byKey(item.links, 'backup')));
      // Editor de Setlist (setlist/): só aparece quando o link existe no
      // content.js (ligado em 20/out/2026).
      cards.push(fromLink(byKey(item.links, 'setlist')));
      cards.push(fromLink(byKey(item.links, 'monitor')));
      cards.push(fromLink(byKey(item.links, 'freq')));
    } else {
      (item.links || []).forEach(function (link) { cards.push(fromLink(link)); });
      (item.related || []).forEach(function (key) {
        var other = RES.find(function (entry) { return entry.key === key; });
        if (other) cards.push({
          k: key, kicker: other.eyebrow, title: other.title, text: other.lead,
          label: other.goLabel || other.label, href: '#' + model.hash + '/' + key, go: 'view:' + key
        });
      });
    }
    cards = cards.filter(Boolean);
    var head = item.head || { title: item.title };
    return '<div class="panel-inner pg"><div class="dl dl--' + esc(item.key) + '" style="--n:' + cards.length + '">' +
      '<div class="dl-lights" aria-hidden="true"></div>' +
      pgHead({ id: item.key + '-title', kicker: item.eyebrow, title: head.title, hot: head.hot, lead: item.lead }) +
      '<ul class="dl-grid" role="list">' + cards.map(function (o) { return dlCard(o, D); }).join('') + '</ul>' +
    '</div></div>';
  }

  var RENDER = { comprar: renderComprar };

  RES.forEach(function (item) {
    if (item.key !== 'apps') RENDER[item.key] = function () { return renderResource(item); };
  });

  /* ------------------------------------- páginas COMPARAR e COMPRAR ----
     As duas do menu (out/2026), montadas SÓ com os dados que os modelos
     já têm no content.js (switches, specs, dimensions, ports, buy, note).
     Visual em css/compare.css. A miniatura de cada modelo é
     assets/<shot>-thumb.webp (o recorte do corpo, 300px de altura). */
  function thumbTag(m) {
    return '<img src="assets/' + esc(m.shot) + '-thumb.webp" alt="" decoding="async">';
  }
  function noteText(m) { return (m.note || []).join(' · '); }
  function sizeOf(m) {
    return m.dimensions ? m.dimensions.width + ' × ' + m.dimensions.height + ' cm' : '—';
  }
  function specOf(m, label) {
    var s = (m.specs || []).find(function (x) { return x.label === label; });
    return s ? s.value : '—';
  }

  function renderComparar() {
    var K = C.compare, open = MODELS[curModel >= 0 ? curModel : 0];
    var YES = '<svg class="cmp-yes" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span class="sr-only">' + esc(K.yes) + '</span>';
    var NO = '<span class="cmp-no" aria-hidden="true">—</span><span class="sr-only">' + esc(K.no) + '</span>';
    function cell(row, m) {
      if (row.port) return (m.ports || []).indexOf(row.port) >= 0 ? YES : NO;
      if (row.field === 'switches') return esc(String(m.switches));
      if (row.field === 'dimensions') return esc(sizeOf(m));
      if (row.field === 'price') return priceOf(m) ? '<strong class="cmp-price">' + esc(priceOf(m).replace(/\u00a0/g, ' ')) + '</strong>' : esc(C.store.noPrice);
      if (row.spec) return specOf(m, row.spec) === '—' ? NO : esc(specOf(m, row.spec));
      return '—';
    }
    /* A coluna do modelo aberto fica marcada (`is-cur`): quem chega pelo
       Comparar da 8SW+ vê a 8SW+ destacada entre as outras. */
    function col(m) { return m === open ? ' class="is-cur"' : ''; }
    var head = '<tr><th scope="col" class="cmp-corner"><span class="sr-only">' + esc(K.feature) + '</span></th>' + CTRLS.map(function (m) {
      return '<th scope="col"' + col(m) + '><a class="cmp-model" href="#' + esc(m.hash) + '" data-go="model:' + MODELS.indexOf(m) + '">' +
        '<span class="cmp-model__img">' + thumbTag(m) + '</span>' +
        '<span class="cmp-model__name">' + esc(m.tab) + '</span>' +
        '<span class="cmp-model__note">' + esc(noteText(m)) + '</span></a></th>';
    }).join('') + '</tr>';
    var body = (K.rows || []).map(function (g) {
      return '<tr class="cmp-group"><th scope="colgroup" colspan="' + (CTRLS.length + 1) + '">' + esc(g.group) + '</th></tr>' +
        g.items.map(function (row) {
          return '<tr><th scope="row">' + esc(row.label) + '</th>' +
            CTRLS.map(function (m) { return '<td' + col(m) + '>' + cell(row, m) + '</td>'; }).join('') + '</tr>';
        }).join('');
    }).join('');
    var foot = '<tr class="cmp-actions"><th scope="row"><span class="sr-only">' + esc(K.actions) + '</span></th>' + CTRLS.map(function (m) {
      var buy = m.buy && m.buy.primary;
      var shop = buy && buy.href && buy.href !== '#';
      return '<td' + col(m) + '>' +
        '<a class="pg-ghost cmp-btn" href="#' + esc(m.hash) + '" data-go="model:' + MODELS.indexOf(m) + '">' + esc(K.details) + '<span class="sr-only"> ' + esc(m.id) + '</span></a>' +
        (shop ? '<a class="pg-cta cmp-btn" href="' + esc(buy.href) + '" target="_blank" rel="noopener noreferrer">' + esc(K.buy) + '<span class="sr-only"> ' + esc(m.id) + ' (' + esc(K.newTab) + ')</span></a>' : '') +
      '</td>';
    }).join('') + '</tr>';
    return '<div class="panel-inner pg"><div class="cmpg">' +
      pgHead({ id: 'comparar-title', kicker: K.kicker, title: K.title, hot: K.hot, lead: K.lead }) +
      '<div class="cmp-wrap"><table class="cmp"><thead>' + head + '</thead><tbody>' + body + '</tbody><tfoot>' + foot + '</tfoot></table></div>' +
    '</div></div>';
  }

  function renderLoja() {
    var K = C.store;
    var cards = MODELS.map(function (m, i) {
      var buy = m.buy && m.buy.primary, wait = m.buy && m.buy.waitlist;
      var shop = buy && buy.href && buy.href !== '#';
      return '<li class="lj-card pg-card">' +
        '<a class="lj-card__img" href="#' + esc(m.hash) + '" data-go="model:' + i + '" tabindex="-1" aria-hidden="true">' + thumbTag(m) + '</a>' +
        '<h3 class="lj-card__t">' + esc(m.id) + '</h3>' +
        '<p class="lj-card__note">' + esc(noteText(m)) + ' · ' + esc(sizeOf(m)) + '</p>' +
        '<p class="lj-card__price pg-readout">' + esc(priceOf(m) || K.noPrice) + '</p>' +
        '<div class="lj-card__go">' +
          (shop ? '<a class="pg-cta" href="' + esc(buy.href) + '" target="_blank" rel="noopener noreferrer">' + esc(buy.label) + shopSvg('out', 'lj-arrow') + '<span class="sr-only"> (' + esc(K.newTab) + ')</span></a>' : '') +
          '<a class="pg-ghost" href="#' + esc(m.hash) + '" data-go="model:' + i + '">' + esc(K.details) + '<span class="sr-only"> ' + esc(m.id) + '</span></a>' +
        '</div>' +
        (wait && wait.href ? '<a class="lj-card__wait" href="' + esc(wait.href) + '" target="_blank" rel="noopener noreferrer">' + esc(K.wait) + '<span class="sr-only"> ' + esc(m.id) + ' (' + esc(K.newTab) + ')</span></a>' : '') +
      '</li>';
    }).join('');
    var m0 = MODELS[curModel >= 0 ? curModel : 0];
    return '<div class="panel-inner pg"><div class="cmpg">' +
      pgHead({ id: 'loja-title', kicker: K.kicker, title: K.title, hot: K.hot, lead: K.lead }) +
      '<ul class="lj-grid" role="list">' + cards + '</ul>' +
      '<p class="lj-cmp"><a href="#' + esc(m0.hash) + '/comparar" data-go="view:comparar">' + esc(K.compare) + '</a></p>' +
    '</div></div>';
  }
  RENDER.comparar = renderComparar;
  RENDER.loja = renderLoja;

  /* ---------------------------------------- INÍCIO, CONTROLADORAS E RODAPÉ
     (dez/2026) As duas páginas do SITE que não dependem do modelo aberto, e
     o rodapé em colunas. Nenhum texto aqui: tudo vem do content.js (`home`,
     `news`, `videos`, `lineup`, `footer`). Visual em css/inicio.css. Fica num
     escopo próprio, que recebe em `H` as peças deste arquivo. Os links usam
     o [data-go] de sempre: 'view:<vista>' e 'model:<índice>'. */
  var SITE_PAGES = (function (H) {
    var C = H.C, MODELS = H.MODELS, esc = H.esc;
    var HM = C.home, LN = C.lineup;

    /* ------------------------------------------------------------------ util */

    function extAttrs() { return ' target="_blank" rel="noopener noreferrer"'; }
    function newTab(txt) { return '<span class="sr-only"> (' + esc(txt || HM.newTab) + ')</span>'; }
    function arrow(ext) { return H.shopSvg(ext ? 'out' : 'go', 'ini-arrow'); }

    /* '2026-12-07' -> '7 de dezembro'. A data é do calendário, sem fuso. */
    function dateText(iso) {
      var p = String(iso || '').split('-');
      if (p.length !== 3) return '';
      try {
        var opts = { day: 'numeric', month: 'long', timeZone: 'UTC' };
        if (+p[0] !== new Date().getFullYear()) opts.year = 'numeric';
        return new Intl.DateTimeFormat('pt-BR', opts).format(new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])));
      } catch (e) { return p[2] + '/' + p[1] + '/' + p[0]; }
    }
    function meta(n) {
      return '<p class="ini-meta">' + (n.tag ? '<span class="pg-tag">' + esc(n.tag) + '</span>' : '') +
        (n.date ? '<time datetime="' + esc(n.date) + '">' + esc(dateText(n.date)) + '</time>' : '') + '</p>';
    }

    /* Um link do content.js original, pela `key` (Atualizador, Manual…). */
    function resLink(key) {
      for (var i = 0; i < H.RES.length; i++) {
        var links = H.RES[i].links || [];
        for (var j = 0; j < links.length; j++) if (links[j].key === key) return links[j];
      }
      return null;
    }

    function ytUrl(id) { return 'https://www.youtube.com/watch?v=' + encodeURIComponent(id); }
    var PLAY = '<span class="ini-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 5.6v12.8a.6.6 0 0 0 .92.5l10-6.4a.6.6 0 0 0 0-1l-10-6.4a.6.6 0 0 0-.92.5Z"/></svg></span>';

    /* ------------------------------------------- a fileira dos modelos  
       Cada modelo é uma coluna. A foto fica em pé no chão comum, com a largura
       que a medida real pede: a mais larga (6SW+, 26 cm) ocupa a coluna
       inteira e as outras, a fração delas. */
    var WIDEST = MODELS.reduce(function (max, m) { return Math.max(max, (m.dimensions && m.dimensions.width) || 0); }, 0);

    function pedal(m, full) {
      var g = H.SHOT_SIZE[m.shot] || [3, 2];
      return '<span class="ln-stage" style="--ln-rel:' + (m.dimensions.width / WIDEST).toFixed(4) + '">' +
          '<img class="ln-body" src="assets/' + esc(m.shot) + '-sm.webp" srcset="assets/' + esc(m.shot) + '-xs.webp 400w, assets/' + esc(m.shot) + '-sm.webp 800w"' +
            ' sizes="' + (full ? '(max-width: 800px) 44vw, 28vw' : '(max-width: 600px) 42vw, 15vw') + '" width="' + g[0] + '" height="' + g[1] + '" alt=""' +
            (full ? '' : ' loading="lazy"') + ' decoding="async">' +
        '</span>';
    }

    /* Versão curta (Início): a coluna inteira é o link do modelo. */
    function lineupShort() {
      return '<ul class="ln ln--short" role="list">' + MODELS.map(function (m, i) {
        var price = H.priceOf(m);
        return '<li class="ln-col"><a class="ln-link pg-card" href="#' + esc(m.hash) + '" data-go="model:' + i + '">' +
          pedal(m) +
          '<span class="ln-name">' + esc(m.tab) + '</span>' +
          '<span class="ln-note">' + esc(H.noteText(m)) + '</span>' +
          '<span class="ln-price">' + esc(price || LN.noPrice) + '</span>' +
          '<span class="ln-see">' + esc(HM.lineup.see) + arrow(false) + '</span>' +
        '</a></li>';
      }).join('') + '</ul>';
    }

    /* O que a lista `ports` do modelo diz, em palavras. */
    function hasPort(m, k) { return (m.ports || []).indexOf(k) >= 0; }
    function midiOut(m) {
      var F = LN.facts, out = ['din5', 'trs'].filter(function (k) { return hasPort(m, k); })
        .map(function (k) { return (C.ports[k] && C.ports[k].tag) || k; });
      return out.length ? out.join(F.and) : F.inputsNone;
    }
    function inputs(m) {
      var F = LN.facts, out = [];
      if (hasPort(m, 'exp')) out.push(F.inputsExp);
      if (hasPort(m, 'dualSw')) out.push(F.inputsSw);
      return out.length ? out.join(F.and) : F.inputsNone;
    }
    function fact(label, value) { return '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>'; }

    /* Versão completa (página Controladoras). */
    function lineupFull() {
      var F = LN.facts;
      return '<ul class="ln ln--full" role="list">' + MODELS.map(function (m, i) {
        var price = H.priceOf(m), buy = m.buy && m.buy.primary, shop = buy && buy.href && buy.href !== '#';
        var pitch = (LN.pitch && LN.pitch[m.hash]) || m.lead;
        var wide = m.dimensions ? LN.wide.replace('{w}', m.dimensions.width) : '';
        var brand = m.id.slice(0, m.id.length - m.tab.length);
        return '<li class="ln-col">' +
          '<a class="ln-photo" href="#' + esc(m.hash) + '" data-go="model:' + i + '" tabindex="-1" aria-hidden="true">' + pedal(m, true) +
            (wide ? '<span class="ln-w" style="--ln-rel:' + (m.dimensions.width / WIDEST).toFixed(4) + '"><span>' + esc(wide) + '</span></span>' : '') +
          '</a>' +
          '<h3 class="ln-name">' + (brand ? '<span class="ln-name__b">' + esc(brand) + '</span>' : '') + esc(m.tab) + '</h3>' +
          (pitch ? '<p class="ln-lead">' + esc(pitch) + '</p>' : '') +
          '<dl class="ln-facts">' + (m.lineFacts ? m.lineFacts.map(function (f) { return fact(f[0], f[1]); }).join('') + fact(F.size, H.sizeOf(m)) :
            fact(F.switches, String(m.switches)) +
            fact(F.presets, H.specOf(m, F.presetsSpec)) +
            fact(F.midi, midiOut(m)) +
            fact(F.inputs, inputs(m)) +
            fact(F.size, H.sizeOf(m))) +
          '</dl>' +
          '<p class="ln-price pg-readout">' + esc(price || LN.noPrice) + '</p>' +
          '<div class="ln-go">' +
            '<a class="pg-ghost" href="#' + esc(m.hash) + '" data-go="model:' + i + '"><span>' + esc(LN.see) +
              '<span class="ln-go__m">' + esc(LN.seeModel.replace('{art}', m.art || 'a').replace('{model}', m.tab)) + '</span></span></a>' +
            (shop ? '<a class="pg-cta" href="' + esc(buy.href) + '"' + extAttrs() + '>' + esc(LN.buy) +
              '<span class="sr-only"> ' + esc(m.id) + '</span>' + newTab(LN.newTab) + '</a>' : '') +
          '</div>' +
        '</li>';
      }).join('') + '</ul>';
    }

    /* --------------------------------------------------- os quatro destaques */

    function tileFeature(n) {
      var acts = (n.actions || []).map(function (a, i) {
        return '<a class="pg-ghost" href="' + esc(a.href) + '"' + extAttrs() + '>' +
          esc(a.label) + arrow(true) + newTab() + '</a>';
      }).join('');
      return '<article class="ini-tile ini-feat pg-card" style="--c:var(--led-usb)">' +
        '<div class="ini-feat__media bf-stage" style="--stage-w:78%;--stage-base:90%;--stage-mid:52%">' +
          '<i class="bf-stage__key" aria-hidden="true"></i><i class="bf-stage__rim" aria-hidden="true"></i><i class="bf-stage__floor" aria-hidden="true"></i>' +
          '<img src="assets/' + esc(n.shot) + '.webp" srcset="assets/' + esc(n.shot) + '-sm.webp 800w, assets/' + esc(n.shot) + '.webp 1600w"' +
            ' sizes="(max-width: 860px) 92vw, 45vw" alt="' + esc(n.alt || '') + '" fetchpriority="high">' +
        '</div>' +
        '<div class="ini-feat__body">' +
          meta(n) +
          '<h3 class="ini-feat__t">' + esc(n.title) + '</h3>' +
          '<p class="ini-tile__p">' + esc(n.text) + '</p>' +
          '<div class="ini-tile__go">' + acts + '</div>' +
        '</div>' +
      '</article>';
    }

    function tileChannel() {
      var K = HM.channel, v = (C.videos || [])[0];
      return '<article class="ini-tile ini-yt pg-card" style="--c:var(--led-doc)">' +
        (v ? '<a class="ini-thumb" href="' + esc(ytUrl(v.id)) + '"' + extAttrs() + '>' +
          '<img src="assets/news/yt-' + esc(v.id) + '-lg.webp" srcset="assets/news/yt-' + esc(v.id) + '.webp 640w, assets/news/yt-' + esc(v.id) + '-lg.webp 1280w"' +
            ' sizes="(max-width: 860px) 92vw, 32vw" alt="" decoding="async">' + PLAY +
          '<span class="sr-only">' + esc(K.watch) + ': ' + esc(v.title) + '</span>' + newTab() + '</a>' : '') +
        '<div class="ini-tile__body">' +
          '<h3 class="ini-tile__t">' + esc(K.title) + '</h3>' +
          '<p class="ini-tile__p">' + esc(K.text) + '</p>' +
          (v ? '<p class="ini-meta"><span class="pg-tag">' + esc(K.latest) + '</span><span>' + esc(v.title) + '</span></p>' : '') +
          '<div class="ini-tile__go"><a class="pg-ghost" href="' + esc(K.href) + '"' + extAttrs() + '>' + esc(K.go) + arrow(true) + newTab() + '</a></div>' +
        '</div>' +
      '</article>';
    }

    function tileApps() {
      var K = HM.apps;
      return '<article class="ini-tile ini-apps pg-card" style="--c:var(--led-midi)">' +
        '<div class="ini-tile__body">' +
          '<h3 class="ini-tile__t">' + esc(K.title) + '</h3>' +
          '<p class="ini-tile__p">' + esc(K.text) + '</p>' +
          '<p class="ini-meta ini-apps__plat">' + esc(K.platforms.join(' · ')) + '</p>' +
          '<div class="ini-tile__go"><a class="pg-ghost" href="#apps" data-go="view:apps">' + esc(K.go) + arrow(false) + '</a></div>' +
        '</div>' +
        '<div class="ini-apps__media" role="img" aria-label="' + esc(K.alt) + '">' +
          '<span class="ini-apps__desk"><img src="assets/apps/editor-mac-live-720.webp" srcset="assets/apps/editor-mac-live-720.webp 720w, assets/apps/editor-mac-live.webp 1440w" sizes="(max-width: 860px) 80vw, 26vw" alt="" loading="lazy" decoding="async"></span>' +
          '<span class="ini-apps__phone"><img src="assets/apps/editor-iphone-preset-300.webp" alt="" loading="lazy" decoding="async"></span>' +
        '</div>' +
      '</article>';
    }

    /* O desenho do Rivus é autoral: um pedalboard visto de cima, com uma
       controladora, três pedais e o comprimento de cada cabo. Não usa imagem
       nem marca do site deles. */
    function boardArt() {
      function pedalBox(x, y, c) {
        return '<g transform="translate(' + x + ' ' + y + ')">' +
          '<rect class="rv-pedal" width="74" height="104" rx="9"/>' +
          '<rect width="74" height="7" rx="3.5" fill="' + c + '"/>' +
          '<circle class="rv-knob" cx="22" cy="32" r="8"/><circle class="rv-knob" cx="52" cy="32" r="8"/>' +
          '<circle class="rv-foot" cx="37" cy="78" r="11"/></g>';
      }
      function len(x, y, t) {
        return '<g transform="translate(' + x + ' ' + y + ')"><rect class="rv-tag" x="-36" y="-15" width="72" height="30" rx="4"/>' +
          '<text class="rv-tag-t" y="7" text-anchor="middle">' + t + '</text></g>';
      }
      var foots = '';
      for (var i = 0; i < 6; i++) foots += '<circle class="rv-foot" cx="' + (34 + (i % 3) * 66) + '" cy="' + (i < 3 ? 26 : 74) + '" r="9"/>';
      return '<svg class="ini-rivus__art" viewBox="0 0 560 330" aria-hidden="true">' +
        '<rect class="rv-board" x="14" y="14" width="532" height="302" rx="20"/>' +
        '<path class="rv-rail" d="M34 66h492M34 132h492M34 198h492M34 264h492"/>' +
        /* controladora -> pedal 1 -> pedal 2 -> pedal 3 -> controladora */
        '<path class="rv-cable" d="M150 246C70 246 56 110 102 96"/>' +
        '<path class="rv-cable" d="M176 100c14 40 50 40 64 0"/>' +
        '<path class="rv-cable" d="M314 100c22 44 66 44 88 0"/>' +
        '<path class="rv-cable" d="M476 100c62 14 58 146-126 146"/>' +
        pedalBox(102, 40, 'var(--led-live)') + pedalBox(240, 40, 'var(--led-presets)') + pedalBox(402, 40, 'var(--led-input)') +
        '<g transform="translate(150 196)"><rect class="rv-ctrl" width="200" height="100" rx="12"/>' + foots +
          '<rect class="rv-screen" x="62" y="38" width="76" height="24" rx="4"/></g>' +
        len(74, 176, '30 cm') + len(208, 140, '15 cm') + len(358, 142, '20 cm') + len(500, 190, '40 cm') +
      '</svg>';
    }

    function tileRivus() {
      var K = HM.rivus;
      return '<article class="ini-tile ini-rivus pg-card" style="--c:var(--led-usb)">' +
        '<div class="ini-tile__body">' +
          '<h3 class="ini-tile__t">' + esc(K.title) + '</h3>' +
          '<p class="ini-tile__p">' + esc(K.text) + '</p>' +
          '<p class="ini-meta"><span class="pg-tag">' + esc(K.ext) + '</span><span>' + esc(K.site) + '</span></p>' +
          '<div class="ini-tile__go"><a class="pg-ghost" href="' + esc(K.href) + '"' + extAttrs() + '>' + esc(K.go) + arrow(true) + newTab() + '</a></div>' +
        '</div>' +
        '<div class="ini-rivus__media pg-well" role="img" aria-label="' + esc(K.alt) + '">' + boardArt() + '</div>' +
      '</article>';
    }

    /* ----------------------------------------------------------- as seções */

    function secHead(id, S, link) {
      return '<div class="ini-sec__head"><h3 class="ini-sec__t" id="' + id + '">' + esc(S.title) + '</h3>' + (link || '') + '</div>';
    }
    function moreLink(S) {
      return '<a class="ini-more" href="' + esc(S.href) + '"' + extAttrs() + '>' + esc(S.more) + arrow(true) + newTab() + '</a>';
    }

    function secNews(list) {
      if (!list.length) return '';
      return '<section class="ini-sec" aria-labelledby="ini-news-t">' + secHead('ini-news-t', HM.news, moreLink(HM.news)) +
        '<ul class="ini-news" role="list">' + list.slice(0, 6).map(function (n) {
          var open = n.href ? '<a class="ini-new" href="' + esc(n.href) + '"' + extAttrs() + '>' : '<div class="ini-new">';
          return '<li>' + open +
            '<span class="ini-new__img pg-well"><img src="assets/news/' + esc(n.img) + '.webp" alt="' + esc(n.alt || '') + '" loading="lazy" decoding="async"></span>' +
            '<span class="ini-new__b">' + meta(n) +
            '<span class="ini-new__t" role="heading" aria-level="4">' + esc(n.title) + '</span>' +
            '<span class="ini-new__p">' + esc(n.text) + '</span></span>' +
            (n.href ? newTab() + '</a>' : '</div>') +
          '</li>';
        }).join('') + '</ul></section>';
    }

    function secLineup() {
      return '<section class="ini-sec" aria-labelledby="ini-line-t">' +
        secHead('ini-line-t', HM.lineup, '<a class="ini-more" href="#comparar" data-go="view:comparar">' + esc(HM.lineup.more) + arrow(false) + '</a>') +
        lineupShort() + '</section>';
    }

    function secCompat() {
      var K = C.buy && C.buy.compat;
      if (!K) return '';
      return '<section class="ini-compat" aria-labelledby="ini-compat-t">' +
        '<div class="ini-compat__txt"><h3 class="ini-sec__t" id="ini-compat-t">' + esc(K.title) + '</h3>' +
          '<p class="ini-tile__p">' + esc(K.text) + '</p></div>' +
        '<ul class="ini-compat__list" role="list">' + K.brands.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' +
      '</section>';
    }

    function secVideos() {
      var list = (C.videos || []).slice(1, 5);
      if (!list.length) return '';
      return '<section class="ini-sec" aria-labelledby="ini-vid-t">' + secHead('ini-vid-t', HM.videos, moreLink(HM.videos)) +
        '<ul class="ini-vids" role="list">' + list.map(function (v) {
          return '<li><a class="ini-vid" href="' + esc(ytUrl(v.id)) + '"' + extAttrs() + '>' +
            '<span class="ini-thumb"><img src="assets/news/yt-' + esc(v.id) + '.webp" alt="" loading="lazy" decoding="async">' + PLAY + '</span>' +
            '<span class="ini-vid__t">' + esc(v.title) + '</span>' + newTab() + '</a></li>';
        }).join('') + '</ul></section>';
    }

    /* A chamada para o canal (imagem do dono, 08/dez/2026): logo do YouTube,
       "Inscreva-se no YouTube", o fio azul, o nome do canal e o botão. O
       vermelho é a cor da MARCA do YouTube (como o verde do WhatsApp). */
    function secSubscribe() {
      var S = HM.subscribe;
      if (!S) return '';
      return '<section class="ini-sub pg-card" aria-labelledby="ini-sub-t">' +
        '<svg class="ini-sub__logo" viewBox="0 0 68 48" aria-hidden="true" focusable="false">' +
          '<path fill="#f03" d="M66.5 7.5a8.5 8.5 0 0 0-6-6C55.2 0 34 0 34 0S12.800 0 7.500 1.500a8.500 8.500 0 0 0-6 6C0 12.800 0 24 0 24s0 11.200 1.500 16.500a8.500 8.500 0 0 0 6 6C12.800 48 34 48 34 48s21.200 0 26.500-1.500a8.500 8.500 0 0 0 6-6C68 35.200 68 24 68 24s0-11.200-1.500-16.500z"/>' +
          '<path fill="#fff" d="M27 34.300 45 24 27 13.700z"/></svg>' +
        '<div class="ini-sub__txt">' +
          '<h3 class="ini-sub__t" id="ini-sub-t">' + esc(S.title) + ' <span>' + esc(S.hot) + '</span></h3>' +
          '<i class="ini-sub__bar" aria-hidden="true"></i>' +
          '<p class="ini-sub__ch">' + esc(S.pre) + ' <b>' + esc(S.handle) + '</b></p>' +
          '<p class="ini-sub__d">' + esc(S.text) + '</p>' +
        '</div>' +
        '<a class="pg-cta ini-sub__go" href="' + esc(S.href) + '"' + extAttrs() + '>' + esc(S.cta) + arrow(true) + newTab() + '</a>' +
      '</section>';
    }

    function secClose() {
      var K = HM.close;
      return '<section class="ini-close pg-card" style="--c:var(--orange)" aria-labelledby="ini-close-t">' +
        '<h3 class="ini-close__t" id="ini-close-t">' + esc(K.title) + ' <span>' + esc(K.hot) + '</span></h3>' +
        '<div class="ini-tile__go">' +
          '<a class="pg-ghost" href="#controladoras" data-go="view:controladoras">' + esc(K.secondary) + '</a>' +
          '<a class="pg-cta" href="#comprar" data-go="view:loja">' + esc(K.primary) + arrow(false) + '</a>' +
        '</div></section>';
    }

    /* ----------------------------------------------------------- as páginas */

    function inicio() {
      var news = C.news || [];
      var feat = news.filter(function (n) { return n.feature; })[0] || news[0];
      var rest = news.filter(function (n) { return n !== feat; });
      return '<div class="panel-inner pg"><div class="ini">' +
        '<div class="ini-top ini-top--foto">' +
          '<div class="ini-top__txt">' +
            H.pgHead({ id: 'inicio-title', title: HM.head.title, hot: HM.head.hot, lead: HM.head.lead }) +
            '<div class="ini-top__go">' +
              '<a class="pg-cta" href="#controladoras" data-go="view:controladoras">' + esc(HM.toLineup) + arrow(false) + '</a>' +
            '</div>' +
          '</div>' +
          '<div class="mp-photo"><img src="assets/fotos/8sw-hero.webp" srcset="assets/fotos/8sw-hero-sm.webp 800w, assets/fotos/8sw-hero.webp 1600w"' +
            ' sizes="(max-width: 860px) 92vw, 50vw" width="1600" height="1000" alt="' + esc(HM.stageAlt) + '" fetchpriority="high" decoding="async"></div>' +
        '</div>' +
        '<section class="ini-mosaic" aria-label="' + esc(HM.mosaic) + '">' +
          (feat ? tileFeature(feat) : '') + tileChannel() + tileApps() + tileRivus() +
        '</section>' +
        secLineup() + secCompat() + secNews(rest) + secVideos() + secSubscribe() + secClose() +
      '</div></div>';
    }

    function controladoras() {
      return '<div class="panel-inner pg"><div class="lnp">' +
        '<div class="lnp-top">' +
          H.pgHead({ id: 'controladoras-title', title: LN.head.title, hot: LN.head.hot, lead: LN.head.lead }) +
          '<p class="lnp-top__go"><span>' + esc(LN.scale) + '</span>' +
            '<a class="ini-more" href="#comparar" data-go="view:comparar">' + esc(LN.compare.top) + arrow(false) + '</a></p>' +
        '</div>' +
        lineupFull() +
        '<p class="lnp-cmp"><span>' + esc(LN.compare.text) + '</span> ' +
          '<a class="pg-ghost" href="#comparar" data-go="view:comparar">' + esc(LN.compare.go) + arrow(false) + '</a></p>' +
      '</div></div>';
    }

    /* -------------------------------------------------------------- rodapé */

    /* O endereço de cada vista do site (o mesmo mapa do SITE_ROUTE). */
    var VIEW_HASH = { inicio: 'inicio', controladoras: 'controladoras', comparar: 'comparar', apps: 'apps', downloads: 'suporte', manual: 'manual', loja: 'comprar' };

    function footer(el) {
      var F = C.footer;
      if (!el || !F) return;
      function item(l) {
        var r = l.res ? resLink(l.res) : null;
        var href = r ? r.href : l.href;
        if (l.view) return '<a href="#' + esc(VIEW_HASH[l.view] || l.view) + '" data-go="view:' + esc(l.view) + '">' + esc(l.label) + '</a>';
        var ext = l.ext || /^https?:/.test(href || '');
        return '<a href="' + esc(href || '#') + '"' + (ext ? extAttrs() : '') + '>' + esc(l.label) + (ext ? newTab(F.newTab) : '') + '</a>';
      }
      el.innerHTML = '<div class="ft-cols">' + F.cols.map(function (col) {
        var links = (col.models ? MODELS.map(function (m, i) {
          return '<li><a href="#' + esc(m.hash) + '" data-go="model:' + i + '">' + esc(m.id) + '</a></li>';
        }) : []).concat((col.links || []).map(function (l) { return '<li>' + item(l) + '</li>'; }));
        return '<nav class="ft-col" aria-label="' + esc(col.title) + '"><h2 class="ft-col__t">' + esc(col.title) + '</h2><ul role="list">' + links.join('') + '</ul></nav>';
      }).join('') + '</div>' +
      '<div class="ft-end"><p>' + esc(F.note) +
        (F.obd ? ' <span aria-hidden="true">·</span> <a class="ft-obd" href="' + esc(F.obd.href) + '" download="' + esc(F.obd.file) +
          '" title="' + esc(F.obd.title) + '" aria-label="' + esc(F.obd.title) + '">' + esc(F.obd.label) + '</a>' : '') +
        '</p><p>' + esc(F.end) + '</p></div>';
    }

    return { inicio: inicio, controladoras: controladoras, footer: footer };
  })({ C: C, MODELS: MODELS, esc: esc, pgHead: pgHead, priceOf: priceOf, thumbTag: thumbTag,
    noteText: noteText, sizeOf: sizeOf, specOf: specOf, icon: icon, shopSvg: shopSvg, SHOT_SIZE: SHOT_SIZE, RES: RES });
  RENDER.home = window.BF_MODELO({ C: C, esc: esc, pgHead: pgHead, priceOf: priceOf, shopSvg: shopSvg });
  RENDER.inicio = SITE_PAGES.inicio;
  RENDER.controladoras = SITE_PAGES.controladoras;
  SITE_PAGES.footer($('#site-footer'));

  /* O painel é remontado só quando MUDA o modelo que ele está mostrando — o
     atributo é a memória disso. Sem ele, cada ida e volta recriaria as
     <img> e a página piscaria. */
  function ensurePanel(key, mi) {
    var el = panels[key];
    if (!el || !RENDER[key] || key === 'apps') return;
    var forKey = SITE_ONCE[key] ? 'site' : String(mi);
    if (el.getAttribute('data-for') === forKey) return;
    el.innerHTML = RENDER[key](MODELS[mi]);
    el.setAttribute('data-for', forKey);
    el.scrollTop = 0;
  }

  /* ------------------------------------------------------------------ MENU */

  /* O MENU (out/2026). Três níveis, cada um com um papel só, textos em
     C.ui.nav (ver o comentário lá):

       1 MENU PRINCIPAL  #mnav-main + #mnav-buy (topo, computador) e #mbar
                         (barra de baixo, celular). Sempre os mesmos itens,
                         no mesmo lugar: as seções do site e o Comprar;
       2 MODELOS         #mstrip: os modelos + Comparar, só nas telas de
                         controladora (área 'ctrl');
       3 SEÇÕES          #msec: Visão geral + os itens de `sub` sem
                         `menu: false`, só dentro de um modelo.

     São <nav> com LINKS de verdade: o href é o link direto da vista (abrir
     em nova aba funciona) e o item aceso é aria-current="page". O clique
     simples passa pelo [data-go] (ver o listener de clique). Montados UMA
     VEZ a partir do content.js — o HTML traz a mesma coisa como versão da
     primeira pintura — e, a cada troca de vista, só mudam os href e o item
     aceso. Cada nível some quando não vale (atributo `hidden` + data-area e
     data-sec no <html>, que o script do <head> já grava antes da primeira
     pintura). */
  var NAV = C.ui.nav;
  var mnavMain = $('#mnav-main'), mnavBuy = $('#mnav-buy'), mbar = $('#mbar');
  var mstrip = $('#mstrip'), msec = $('#msec'), brand = $('.mnav__brand');
  var SECS = [{ key: 'home', label: C.ui.overview }].concat(SUB.filter(function (s) { return s.menu !== false; }));

  var SITE_ROUTE = { inicio: 'inicio', controladoras: 'controladoras', comparar: 'comparar', apps: 'apps', downloads: 'suporte', manual: 'manual', loja: 'comprar' };
  function viewHref(mi, view) {
    if (SITE_ROUTE[view]) return '#' + SITE_ROUTE[view];
    return '#' + MODELS[mi].hash + (view && view !== 'home' ? '/' + view : '');
  }
  /* O que vai para a barra de endereço: o Início é o endereço puro. */
  function viewUrl(mi, view) { return view === 'inicio' ? location.pathname + location.search : viewHref(mi, view); }
  /* DENTRO de um modelo: a visão geral e as vistas de `sub` (INFO, IN/OUT,
     a compra dele). É onde as seções aparecem e onde o Comprar leva à
     compra daquele modelo; fora (Apps, Suporte, Manual, Comparar, Comprar),
     ele leva à página com todos. */
  function inModel(view) { return view === 'home' || SUB.some(function (s) { return s.key === view; }); }
  /* Qual item do menu principal fica aceso. Comparar é da área das
     controladoras (a faixa de modelos continua à vista). */
  function areaOf(view) {
    if (view === 'loja') return 'buy';
    var item = NAV.main.find(function (it) { return it.view && (it.view === view || (it.view === 'downloads' && view === 'manual')); });
    return item ? item.key : 'ctrl';
  }
  function goOf(it) { return it.key === 'buy' ? 'buy' : it.view ? 'view:' + it.view : 'home'; }
  /* Item com `href` (o Editor de Setlist) é um link comum para outra página:
     sem [data-go], e o markNav não mexe no endereço dele. */
  function navAttrs(it) { return it.href ? 'href="' + esc(it.href) + '"' : 'href="#" data-go="' + goOf(it) + '"'; }

  function buildNav() {
    mnavMain.setAttribute('aria-label', NAV.label);
    mnavMain.innerHTML = NAV.main.map(function (it) {
      return '<a class="mnav__item" ' + navAttrs(it) + ' data-key="' + esc(it.key) + '">' + icon(it.key) + '<span>' + esc(it.label) + '</span></a>';
    }).join('');
    mnavBuy.innerHTML = icon('buy') + '<span>' + esc(NAV.buy) + '</span>';
    mbar.setAttribute('aria-label', NAV.label);
    mbar.innerHTML = NAV.main.filter(function (it) { return it.bar !== false; }).concat([{ key: 'buy', short: NAV.buy }]).map(function (it) {
      return '<a class="mbar__item" ' + navAttrs(it) + ' data-key="' + esc(it.key) + '">' + icon(it.key) + '<span>' + esc(it.short) + '</span></a>';
    }).join('');
    mstrip.setAttribute('aria-label', NAV.models);
    mstrip.innerHTML = '<div class="mstrip__in">' + MODELS.map(function (m, i) {
      var n = m.note || [];
      return '<a class="mstrip__card" href="#' + esc(m.hash) + '" data-go="model:' + i + '">' +
        '<span class="mstrip__img">' + thumbTag(m) + '</span>' +
        '<span class="mstrip__txt"><span class="mstrip__name">' + esc(m.tab) + '</span>' +
        '<span class="mstrip__note"><span class="note-a">' + esc(n[0] || '') + '</span>' +
        (n[1] ? '<span class="note-b"> · ' + esc(n[1]) + '</span>' : '') + '</span></span></a>';
    }).join('') +
      '<a class="mstrip__cmp" href="#" data-go="view:comparar">' + icon('cmp') + '<span>' + esc(NAV.compare) + '</span></a></div>';
    msec.setAttribute('aria-label', NAV.sections);
    msec.innerHTML = '<div class="msec__in">' + SECS.map(function (s) {
      return '<a class="msec__tab" href="#" data-go="' + (s.key === 'home' ? 'home' : 'view:' + esc(s.key)) + '" data-view="' + esc(s.key) + '">' + esc(s.label) + '</a>';
    }).join('') + '</div>';
    if (brand) brand.setAttribute('aria-label', NAV.brand);
  }

  function markNav(mi, view) {
    var area = areaOf(view), own = inModel(view), buyView = view === 'comprar' || view === 'loja';
    var root = document.documentElement;
    function cur(el, on) { if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); }
    root.setAttribute('data-area', view === 'controladoras' ? 'lineup' : area);
    if (own) root.setAttribute('data-sec', ''); else root.removeAttribute('data-sec');
    if (brand) brand.href = viewHref(mi, 'inicio');
    mnavMain.querySelectorAll('.mnav__item').forEach(function (a) {
      var it = NAV.main.find(function (x) { return x.key === a.getAttribute('data-key'); }) || {};
      if (it.href) return;
      a.href = viewHref(mi, it.view);
      cur(a, it.key === area);
    });
    mnavBuy.href = viewHref(mi, own ? 'comprar' : 'loja');
    cur(mnavBuy, buyView);
    /* Na barra do celular um item só fica aceso: na compra de um modelo é o
       Comprar, e não o Modelos (no computador os dois, porque a faixa de
       modelos está à vista e diz de qual é a compra). */
    mbar.querySelectorAll('.mbar__item').forEach(function (a) {
      var key = a.getAttribute('data-key');
      var it = NAV.main.find(function (x) { return x.key === key; }) || {};
      if (it.href) return;
      a.href = key === 'buy' ? mnavBuy.getAttribute('href') : viewHref(mi, it.view);
      cur(a, buyView ? key === 'buy' : key === area);
    });
    mstrip.hidden = area !== 'ctrl' || view === 'controladoras';
    mstrip.querySelectorAll('.mstrip__card').forEach(function (a, i) { cur(a, i === mi && view !== 'comparar'); });
    var cmp = mstrip.querySelector('.mstrip__cmp');
    cmp.href = viewHref(mi, 'comparar');
    cur(cmp, view === 'comparar');
    msec.hidden = !own;
    msec.querySelectorAll('.msec__tab').forEach(function (a) {
      var v = a.getAttribute('data-view');
      a.href = viewHref(mi, v);
      cur(a, v === view);
    });
  }

  /* ------------------------------------------------------------ aplicação */

  /* O modelo é preservado em Apps, Suporte, Comparar e Comprar: voltar por
     Controladoras devolve o último modelo visto. */
  var curModel = -1, curView = '';
  function isView(view) { return SUB.concat(RES, EXTRA).some(function (item) { return item.key === view; }); }

  /* UMA PÁGINA POR MODELO: Visão geral, Recursos e Conexões rolam juntos, um
     embaixo do outro (js/modelo.js). As abas do #msec são atalhos para a
     seção (#sec-info, #sec-conects; o endereço continua #8sw, #8sw/info,
     #8sw/conects), e a aba acesa acompanha a rolagem. */
  var STACK = { home: 1, info: 1, conects: 1 };
  function sectionEl(view) { return view === 'home' ? null : document.getElementById('sec-' + view); }
  function goSection(view, smooth) {
    var el = sectionEl(view), how = smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant';
    spyHold = Date.now() + (how === 'smooth' ? 900 : 120);
    if (el) el.scrollIntoView({ behavior: how, block: 'start' });
    else window.scrollTo({ top: 0, left: 0, behavior: how });
  }
  /* A aba acesa segue a seção que passou da linha de leitura (40% da
     janela). Enquanto a rolagem pedida por um clique anda, a aba clicada
     fica (spyHold). */
  var spyHold = 0, spyTick = false;
  function spy() {
    spyTick = false;
    if (!STACK[curView] || Date.now() < spyHold) return;
    var line = window.innerHeight * .4, view = 'home';
    ['info', 'conects'].forEach(function (k) {
      var el = sectionEl(k);
      if (el && el.getClientRects().length && el.getBoundingClientRect().top <= line) view = k;
    });
    if (view === curView) return;
    curView = view;
    markNav(curModel, view);
    if (history.replaceState) history.replaceState(null, '', viewUrl(curModel, view));
  }
  window.addEventListener('scroll', function () { if (!spyTick) { spyTick = true; requestAnimationFrame(spy); } }, { passive: true });

  function apply(mi, view) {
    mi = Number.isFinite(mi) ? Math.max(0, Math.min(MODELS.length - 1, Math.trunc(mi))) : 0;
    if (view !== 'home' && !isView(view)) view = 'home';
    if (mi === curModel && view === curView) return;
    if (mi === curModel && STACK[view] && STACK[curView]) {
      curView = view;
      markNav(mi, view);
      if (history.replaceState) history.replaceState(null, '', viewUrl(mi, view));
      goSection(view, true);
      return;
    }
    /* `special`: páginas do SITE (Apps, Suporte, Manual, Comparar, Comprar),
       e não de um modelo — o título não leva o nome dele. */
    var first = curView === '', m = MODELS[mi], special = !inModel(view);
    curModel = mi;
    curView = view;
    var helpDialog = $('#ajuda-dialog');
    if (view !== 'apps' && helpDialog && helpDialog.open) helpDialog.close();
    markNav(mi, view);
    document.documentElement.removeAttribute('data-boot');
    /* O h1 mora fora dos painéis e acompanha a vista: o mesmo texto do
       document.title, sem o " | BFFX". */
    heroH1b.textContent = view === 'inicio' ? C.home.h1 : special ? eyebrowOf(view) + ' — BFMIDI'
      : STACK[view] ? m.id : m.id + ' · ' + eyebrowOf(view);
    ensurePanel(STACK[view] ? 'home' : view, mi);
    Object.keys(panels).forEach(function (key) {
      var panel = panels[key], on = key === (STACK[view] ? 'home' : view);
      if (!panel) return;
      panel.classList.toggle('is-on', on);
      panel.setAttribute('aria-hidden', String(!on));
      panel.inert = !on;
    });
    /* Toda troca de vista começa do topo: sem isto, quem estava no fim do
       INFO abria o Comprar rolado pela metade, e a HOME abria descida. O
       foco não se mexe (quem clicou continua no item que clicou). */
    if (STACK[view] && view !== 'home') requestAnimationFrame(function () { requestAnimationFrame(function () { goSection(view, false); }); });
    else if (!first) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.title = (view === 'inicio' ? C.home.h1 : special ? eyebrowOf(view) + ' — BFMIDI'
      : STACK[view] ? m.id + ' — Controladoras MIDI de palco'
      : m.id + ' · ' + eyebrowOf(view)) + ' | BFFX';
    if (!first && window.history && history.replaceState) history.replaceState(null, '', viewUrl(mi, view));
    if (!first && live) live.textContent = special ? eyebrowOf(view) : m.id + (view === 'home' ? ' selecionado.' : ' · ' + eyebrowOf(view));
  }

  /* O modelo aceso na faixa: o destino do foco na volta à HOME (Esc, ou o
     item clicado que sumiu junto com a vista). */
  function focusModel() {
    var card = mstrip.querySelectorAll('.mstrip__card')[curModel];
    if (card) card.focus();
  }

  document.addEventListener('click', function (event) {
    var control = event.target.closest('[data-go]');
    if (!control) return;
    /* Link com modificador (Cmd/Ctrl/Shift/Alt) é do navegador: abre a
       aba ou a janela nova no href, que já é a rota certa (o fromHash a
       resolve lá). Só o clique simples troca a vista aqui. */
    if (control.tagName === 'A' && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    event.preventDefault();
    var go = control.getAttribute('data-go');
    var prev = curView;
    /* O Comprar leva à compra do modelo aberto; fora de um modelo, à
       página com todos. */
    if (go === 'buy') apply(curModel, inModel(curView) ? 'comprar' : 'loja');
    else if (go === 'home') apply(curModel, 'home');
    else if (go.indexOf('model:') === 0) apply(Number(go.slice(6)), 'home');
    else if (go.indexOf('view:') === 0) apply(curModel, go.slice(5));
    /* O controle acionado pode ter sumido junto com a vista (link dentro de
       um painel que virou inert, a faixa de modelos que saiu): o foco caía
       no <body> e o Tab seguinte recomeçava do lugar antigo, pulando o
       painel novo. Ele vai para o título da vista (o mesmo alvo do "Pular")
       ou, na HOME, para o modelo aceso na faixa. */
    if (prev === curView) return;
    var lost = !control.isConnected || control.closest('.panel:not(.is-on), [hidden], [inert]') || !control.getClientRects().length;
    if (!lost && document.activeElement !== document.body) return;
    if (curView === 'home') { focusModel(); return; }
    var title = document.querySelector('.panel.is-on .pg-title, .panel.is-on .ap-title');
    if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
  });

  /* "Pular para o conteúdo": leva o foco ao título da vista aberta, SEM
     trocar o hash — o #panels caía no hashchange e devolvia a HOME da 8SW+
     a quem estava, por exemplo, na compra da NANO+. */
  var skip = $('.skip-link');
  if (skip) skip.addEventListener('click', function (event) {
    event.preventDefault();
    var target = document.querySelector('.panel.is-on .pg-title, .panel.is-on .ap-title, .panel.is-on h1, .panel.is-on h2') || $('#panels');
    if (target.id !== 'panels') target.tabIndex = -1;
    target.focus();
  });
  /* Esc fora da HOME volta à visão geral do modelo aberto. */
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || curView === 'home' || !inModel(curView) || document.querySelector('dialog[open]')) return;
    apply(curModel, 'home');
    focusModel();
  });
  /* Hash sem modelo conhecido (o #panels do "Pular", um âncora qualquer)
     devolve null e é ignorado; hash vazio é a HOME do primeiro modelo. O
     antigo #<modelo>/software (painel que saiu) abre os Apps. */
  var SITE_HASH = { inicio: 'inicio', controladoras: 'controladoras', comparar: 'comparar', apps: 'apps', software: 'apps',
    suporte: 'downloads', downloads: 'downloads', manual: 'manual', comprar: 'loja', loja: 'loja' };
  function fromHash() {
    var parts = (location.hash || '').slice(1).toLowerCase().split('/');
    var keep = curModel >= 0 ? curModel : 0;
    if (!parts[0]) return { model: keep, view: 'inicio' };
    if (SITE_HASH[parts[0]]) return { model: keep, view: SITE_HASH[parts[0]] };
    var model = MODELS.findIndex(function (m) { return m.hash === parts[0]; });
    if (model < 0) return null;
    if (parts[1] === 'software') parts[1] = 'apps';
    return { model: model, view: isView(parts[1]) && !SITE_ONCE[parts[1]] ? parts[1] : 'home' };
  }
  window.addEventListener('hashchange', function () { var state = fromHash(); if (state) apply(state.model, state.view); });

  /* A rolagem é nossa: o navegador não restaura a posição de uma vista na
     outra (ver o scrollTo do apply). */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  document.querySelectorAll('[data-copy]').forEach(function (el) { var copy = C.ui && C.ui[el.getAttribute('data-copy')]; if (copy) el.textContent = copy; });
  buildNav();

  var start = fromHash() || { model: 0, view: 'inicio' };
  apply(start.model, start.view);
  if (history.replaceState && location.hash && viewUrl(start.model, start.view) !== location.hash) history.replaceState(null, '', viewUrl(start.model, start.view));
  /* O link antigo #<modelo>/software abre os Apps e já corrige o endereço. */
  if (/\/software$/i.test(location.hash) && history.replaceState) history.replaceState(null, '', '#' + MODELS[start.model].hash + '/apps');
})();
