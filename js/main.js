/* ============================================================================
   BFMIDI — LANDING (Site/) · COMPORTAMENTO
   ============================================================================
   Nada de copy aqui: todo texto nasce em js/content.js (window.BF_CONTENT),
   carregado ANTES deste arquivo.

   O QUE ESTE ARQUIVO FAZ
     1. monta o MENU pelo conteúdo            5. páginas Comparar e Comprar
     2. troca de MODELO e troca de PAINEL     6. um clique só: [data-go]
     3. link direto por hash (#8sw, #8sw/info) 7. anúncio para leitor de tela
     4. as fotos do HOME

   ----------------------------------------------------------------------------
   O ESTADO DA PÁGINA INTEIRA SÃO DOIS NÚMEROS: qual modelo e qual vista.

       vista 'home'    ->  a VISÃO GERAL do modelo (a foto grande)
       vista 'info' | 'conects' | 'comprar'
                       ->  o painel daquela opção, DENTRO do modelo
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

  /* A banda daquele painel. Rotulada pelo campo `panel`, e NÃO pela posição no
     array: um modelo pode ter só a de conexões, ou nenhuma. */
  function bandFor(m, key) {
    var b = m.bands || [];
    for (var i = 0; i < b.length; i++) if (b[i].panel === key) return b[i];
    return null;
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
     segunda em laranja) e o lead. Todo texto chega de content.js.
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
  var heroWordmark = $('#hero-wordmark');
  /* O <p> que envolve a palavra e o campo de luz. Recebe `is-flash` na
     troca de modelo (o clarão do CSS) e a devolve sozinho no fim. */
  var heroWordmarkBox = $('.hero-wordmark');
  if (heroWordmarkBox) heroWordmarkBox.addEventListener('animationend', function (e) {
    if (e.animationName === 'bf-rays-flash') heroWordmarkBox.classList.remove('is-flash');
  });
  var stage    = $('#hero-stage');

  /* A vista 'home' é a VISÃO GERAL do modelo — a foto grande: o modelo na
     faixa de modelos e a seção "Visão geral" levam a ela. */
  var panels = { home: $('#panel-home') };
  RES.forEach(function (item) { panels[item.key] = $('#panel-' + item.key); });
  SUB.forEach(function (s) { panels[s.key] = $('#panel-' + s.key); });
  EXTRA.forEach(function (s) { panels[s.key] = $('#panel-' + s.key); });

  /* -------------------------------------------------------- fotos do HOME */

  /* A HOME é um PALCO composto por DADOS, sem ajuste por modelo:

       · CHÃO COMUM — as quatro controladoras pousam na mesma linha, logo
         acima do nome, e a luz de estúdio (.bf-stage, css/pages.css) prende
         a sombra de contato à base de cada uma;
       · ESCALA REAL — a altura do palco vale a controladora mais funda
         (models[].dimensions) e cada modelo ocupa a fração que a medida
         dele pede: a MICRO sai menor que a 8SW+ porque é menor. Numa tela
         estreita manda a largura, e cada uma cabe inteira;
       · CAIXA RECORTADA NO CORPO — HOME_MEDIA.body tira a borda
         transparente do arquivo, então a sombra encosta no pedal.
     A conta mora em css/home.css; daqui só saem as variáveis de cada
     <figure> (--home-ar, --home-rel, --crop-*).

     SÓ A FOTO À VISTA É BAIXADA. A do primeiro modelo vem no HTML (é o LCP
     e não pode esperar este script); a do modelo do link entra assim que a
     HOME aparece; as outras nascem como <figure> vazia e ganham a <img> na
     primeira intenção de troca (ponteiro, foco ou toque na aba do modelo)
     ou com o navegador ocioso depois do load. Um link direto para outra
     vista (#nano/info) não baixa foto de HOME até a HOME aparecer.

     Depois de montada, a foto só troca de opacidade: recriar a <img> a cada
     clique refaria a decodificação e piscaria entre modelos. A <img> do HTML
     é ADOTADA, nunca reescrita — reescrever descartaria a imagem já
     decodificada e o srcset que a pré-carga do <head> casou. */
  var mounted = stage.querySelector('.shot[data-i="0"]');

  /* Geometria das fotos do HOME, medida no canal alfa de cada arquivo (a
     mesma convenção do INFO_MEDIA):
       w, h ..... tamanho do arquivo grande, em px
       sm, md ... largura das variantes -sm/-md que existem (0 = não existe)
       body ..... recuo do CORPO do pedal dentro do arquivo, em % — esquerda
                  e direita da largura, cima e baixo da altura
     Foto nova sem entrada aqui: caixa = arquivo inteiro, proporção 3:2. */
  var HOME_MEDIA = {
    '8sw-hero-front': { w: 1600, h: 1146, sm: 800, md: 0,    body: [1, 1.25, 1.05, 0.96] },
    '6sw-hero':       { w: 1600, h: 541,  sm: 800, md: 1200, body: [0, 0, 0, 0] },
    'nano-hero':      { w: 1536, h: 1024, sm: 800, md: 1200, body: [2.2, 2.15, 6.93, 8.59] },
    'micro-hero':     { w: 1494, h: 1398, sm: 800, md: 1200, body: [0, 0, 0, 0] }
  };
  /* Largura em que a foto aparece. No desktop ela acompanha a ALTURA da
     janela (o teto do palco), então uma medida fixa pegaria o arquivo
     de 800px numa tela de 2560 e o ampliaria. */
  var HOME_SIZES = '(max-width: 600px) 92vw, (max-width: 860px) 84vw, 56vw';
  var HOME_DEEPEST = MODELS.reduce(function (max, m) {
    return Math.max(max, (m.dimensions && m.dimensions.height) || 0);
  }, 0);

  function r4(v) { return Math.round(v * 10000) / 10000; }
  function homeNums(m) {
    var g = HOME_MEDIA[m.shot], b = g ? g.body : [0, 0, 0, 0];
    return {
      b: b,
      ar: r4(g ? (g.w * (100 - b[0] - b[1])) / (g.h * (100 - b[2] - b[3])) : 1.5),
      rel: r4(m.dimensions && HOME_DEEPEST ? m.dimensions.height / HOME_DEEPEST : 1)
    };
  }
  function homeGeom(m) {
    var n = homeNums(m), b = n.b;
    return '--home-ar:' + n.ar + ';--home-rel:' + n.rel +
           ';--crop-l:' + b[0] + ';--crop-r:' + b[1] + ';--crop-t:' + b[2] + ';--crop-b:' + b[3];
  }
  /* Até 860px o palco tem a altura do pedal MAIS ALTO dos quatro na
     largura atual (css/home.css, --home-tall): trocar de modelo não move
     o chão nem o nome. É a mesma conta de cada pedal — o teto vezes a
     escala real, ou a largura dividida pela proporção —, e o maior vence. */
  stage.style.setProperty('--home-tall', 'max(' + MODELS.map(function (m) {
    var n = homeNums(m);
    return 'min(calc(var(--home-cap) * ' + n.rel + '), calc(100cqw / ' + n.ar + '))';
  }).join(', ') + ')');

  function homeImg(m, eager) {
    var g = HOME_MEDIA[m.shot] || {}, base = 'assets/' + m.shot;
    var set = [];
    if (g.sm) set.push(base + '-sm.webp ' + g.sm + 'w');
    if (g.md) set.push(base + '-md.webp ' + g.md + 'w');
    set.push(base + '.webp ' + (g.w || 1600) + 'w');
    return '<img src="' + esc(base) + '.webp" srcset="' + esc(set.join(', ')) + '"' +
           ' sizes="' + HOME_SIZES + '" alt="' + esc(m.shotAlt || '') + '"' +
           ' fetchpriority="' + (eager ? 'high' : 'low') + '" decoding="async">';
  }

  function mapFigure(m, extraClass) {
    /* Sem foto: o mapa de footswitches do modelo. Os círculos são ornamento
       (aria-hidden); quem carrega o fato para o leitor de tela é o texto. */
    var dots = '';
    for (var d = 0; d < m.switches; d++) dots += '<span class="map-sw"></span>';
    return '<div class="shot-map' + (extraClass ? ' ' + extraClass : '') + '">' +
             '<div class="map-grid is-' + m.switches + '" aria-hidden="true">' + dots + '</div>' +
             '<p class="silk">' + esc(m.switches) + ' footswitches · ' +
               esc(C.pending.shot) + '</p>' +
           '</div>';
  }

  /* Uma <figure> por modelo, VAZIA: a luz de estúdio (contraluz e chão) já
     vem nela, e a foto entra em mountShot(). */
  var HOME_LIGHT = '<i class="bf-stage__rim" aria-hidden="true"></i>' +
                   '<i class="bf-stage__floor" aria-hidden="true"></i>';
  stage.insertAdjacentHTML('beforeend', MODELS.map(function (m, i) {
    if (i === 0 && mounted) return '';
    return '<figure class="shot bf-stage' + (i === 0 ? ' is-on' : '') + '" data-i="' + i + '"' +
           ' style="' + homeGeom(m) + '">' + HOME_LIGHT + '</figure>';
  }).join(''));

  /* Ordenado por `data-i`, e não pela ordem do DOM: a foto do primeiro modelo
     veio do HTML e as outras foram anexadas depois, então só o atributo
     garante que shots[i] seja mesmo o modelo i. */
  var shots = Array.prototype.slice.call(stage.querySelectorAll('.shot'))
    .sort(function (a, b) {
      return Number(a.getAttribute('data-i')) - Number(b.getAttribute('data-i'));
    });

  /* Foto decodificada, por modelo. Quem troca de modelo com a foto nova
     ainda a caminho segura a anterior (`is-hold`) até ela decodificar — no
     máximo HOME_HOLD_MS, para o nome e a foto não ficarem em desacordo. */
  var homeReady = [];
  var HOME_HOLD_MS = 450;

  function watchShot(i, img) {
    var done = function () { homeReady[i] = true; homeSettle(); };
    if (!img) { done(); return; }
    if (img.decode) img.decode().then(done, function () {
      /* decode() recusa quando o arquivo ainda não chegou em alguns
         navegadores: aí quem avisa é o load (ou o erro). */
      if (img.complete) done();
      else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
    });
    else if (img.complete) done();
    else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
  }

  function mountShot(i, eager) {
    var fig = shots[i], m = MODELS[i];
    if (!fig || !m || fig.hasAttribute('data-mount')) return;
    fig.setAttribute('data-mount', '');
    if (!m.shot) {
      fig.insertAdjacentHTML('beforeend', mapFigure(m));
      watchShot(i, null);
      return;
    }
    fig.insertAdjacentHTML('beforeend', '<div class="shot-body">' + homeImg(m, eager) + '</div>');
    watchShot(i, fig.querySelector('img'));
  }

  /* A figura do HTML é adotada como está (ver acima). */
  if (mounted) {
    mounted.setAttribute('style', homeGeom(MODELS[0]));
    mounted.setAttribute('data-mount', '');
    watchShot(0, mounted.querySelector('img'));
  }

  /* O micro-rótulo sob o nome: categoria + etiqueta do chassi. A etiqueta
     repete o modelo que o h1 já anunciou, por isso fica fora da leitura. */
  var heroKicker = $('#hero-kicker');
  function homeKicker(i) {
    var m = MODELS[i];
    if (!heroKicker || !m || !C.ui || !C.ui.header) return;
    if (heroKicker.getAttribute('data-for') === m.hash) return;
    heroKicker.setAttribute('data-for', m.hash);
    heroKicker.innerHTML = '<span>' + esc(C.ui.header) + '</span><b aria-hidden="true">' + esc(m.id) + '</b>';
    homePitch(m);
  }

  /* A frase do que a controladora faz, o preço do modelo à vista e os
     dois caminhos (13/11/2026): a HOME é a tela que o anúncio abre, e
     sem isto ela não dizia o que é nem quanto custa. Os links usam o
     [data-go] de sempre, então trocam o painel sem sair da página. */
  var heroPitch = $('#hero-pitch');
  function homePitch(m) {
    var P = C.ui && C.ui.pitch;
    if (!heroPitch || !P) return;
    var amount = priceOf(m);
    heroPitch.innerHTML =
      '<p class="hero-pitch__line">' + esc(m.lead || P.line) + '</p>' +
      '<div class="hero-pitch__row">' +
        (amount ? '<p class="hero-pitch__price">' + esc(amount) + '</p>' : '') +
        '<a class="hero-pitch__btn is-ghost" href="#' + esc(m.hash) + '/info" data-go="view:info">' + esc(P.details) + '</a>' +
        '<a class="hero-pitch__btn" href="#' + esc(m.hash) + '/comprar" data-go="view:comprar">' + esc(fillCopy(P.buy, { model: m.tab })) + '</a>' +
      '</div>';
  }

  /* Abaixo de 900px a luz do nome acompanha a LARGURA da palavra
     (css/home.css usa --wm-w); no desktop os valores --wm-* seguem
     travados e esta medida não é lida. */
  if (window.ResizeObserver && heroWordmark && heroWordmarkBox) {
    new ResizeObserver(function () {
      heroWordmarkBox.style.setProperty('--wm-w', heroWordmark.offsetWidth + 'px');
      fitWordmark();
    }).observe(heroWordmark);
  }

  /* Nome comprido (a MICRO S3, 05/11/2026): a palavra fica numa linha só.
     --wm-em é a largura dela medida em em — não depende do tamanho da
     letra —, e o css/home.css só baixa a fonte quando a palavra passaria
     da largura do palco. Medida de novo quando a palavra troca, quando a
     fonte chega e quando a caixa muda; com a HOME fora de cena a medida
     dá 0 e é ignorada (o ResizeObserver mede quando ela volta). */
  function fitWordmark() {
    if (!heroWordmark || !heroWordmarkBox || !heroWordmark.firstChild) return;
    var r = document.createRange();
    r.selectNodeContents(heroWordmark);
    var w = r.getBoundingClientRect().width;
    var fs = parseFloat(getComputedStyle(heroWordmark).fontSize);
    if (w > 0 && fs > 0) heroWordmarkBox.style.setProperty('--wm-em', (w / fs).toFixed(3));
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWordmark);

  /* Estado da troca. Quem decide o modelo e a vista é apply(); daqui só se
     OBSERVA o resultado (a classe is-on das figuras e do painel HOME), para
     esta parte não precisar de gancho dentro da navegação. */
  var homeOn = -1, homeVisible = false, homeHold = null, homeHoldTimer = 0, homeIdleArmed = false;

  function homeRelease() {
    clearTimeout(homeHoldTimer);
    if (homeHold) homeHold.classList.remove('is-hold');
    homeHold = null;
  }

  /* Só mexe na classe quando ela muda de fato: classList.remove() sempre
     reescreve o atributo, e cada escrita acordaria o observador de novo. */
  function homeSettle() {
    shots.forEach(function (fig, i) {
      if (homeReady[i] && fig.classList.contains('is-pending')) fig.classList.remove('is-pending');
    });
    if (homeHold && homeReady[homeOn]) homeRelease();
  }

  /* As outras fotos, quando o navegador folgar — nunca com economia de
     dados ligada; aí cada uma espera a intenção de troca. */
  function homeIdle() {
    if (homeIdleArmed) return;
    homeIdleArmed = true;
    if (navigator.connection && navigator.connection.saveData) return;
    var run = function () { shots.forEach(function (fig, i) { mountShot(i, false); }); };
    var later = function () {
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 4000 });
      else setTimeout(run, 1500);
    };
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
  }

  function homeSync() {
    var on = -1;
    for (var i = 0; i < shots.length; i++) if (shots[i].classList.contains('is-on')) { on = i; break; }
    if (on < 0) return;
    homeKicker(on);
    /* A proporção do modelo à vista: numa tela estreita o palco encolhe
       até a altura dele (css/home.css), em vez de sobrar céu em cima. */
    stage.style.setProperty('--home-on-ar', shots[on].style.getPropertyValue('--home-ar') || '1.5');
    stage.style.setProperty('--home-on-rel', shots[on].style.getPropertyValue('--home-rel') || '1');
    var visible = panels.home.classList.contains('is-on');
    if (!visible) { homeVisible = false; homeRelease(); return; }
    /* Troca DENTRO da HOME (e não a chegada nela): a foto que entra vem
       do lado do modelo escolhido, e a que sai espera a nova decodificar. */
    var swap = homeVisible && homeOn >= 0 && on !== homeOn;
    mountShot(on, true);
    if (swap) {
      homeRelease();
      stage.style.setProperty('--dir', on > homeOn ? '1' : '-1');
      stage.setAttribute('data-swap', '');
      if (!homeReady[on]) {
        shots[on].classList.add('is-pending');
        homeHold = shots[homeOn];
        homeHold.classList.add('is-hold');
        homeHoldTimer = setTimeout(homeRelease, HOME_HOLD_MS);
      }
    } else if (!homeVisible) {
      /* Chegada à HOME vinda de outro painel: quem anima é o painel. */
      stage.removeAttribute('data-swap');
    }
    homeOn = on;
    homeVisible = true;
    homeSettle();
    homeIdle();
  }

  if (window.MutationObserver) {
    var homeWatch = new MutationObserver(homeSync);
    shots.forEach(function (fig) { homeWatch.observe(fig, { attributes: true, attributeFilter: ['class'] }); });
    homeWatch.observe(panels.home, { attributes: true, attributeFilter: ['class'] });
  }
  /* A primeira leitura espera apply() terminar (ele roda no fim deste
     arquivo): um microtask entra depois do script inteiro. */
  Promise.resolve().then(homeSync);

  /* Intenção de troca: a foto do modelo apontado começa a descer antes
     do clique, e o clique já a encontra decodificada. */
  function homeIntent(event) {
    var b = event.target && event.target.closest && event.target.closest('[data-go^="model:"]');
    if (b) mountShot(Number(b.getAttribute('data-go').slice(6)), false);
  }
  var intentZone = $('#mstrip');   /* a faixa de modelos do menu */
  if (intentZone) {
    intentZone.addEventListener('pointerover', homeIntent);
    intentZone.addEventListener('focusin', homeIntent);
    intentZone.addEventListener('touchstart', homeIntent, { passive: true });
  }

  /* --------------------------------------------------------------- painéis */

  function eyebrowOf(key) {
    var items = SUB.concat(RES, EXTRA);
    for (var i = 0; i < items.length; i++) if (items[i].key === key) return items[i].eyebrow;
    return '';
  }

  /* ================================================================= INFO ==
     O painel INFO fala a língua da página de Apps (css/pages.css): o
     cabeçalho `pgHead`, a controladora no palco com as COTAS em desenho
     técnico, os quatro números da ficha em cartões grafite com o anel de LED
     de 3 arcos, e a faixa dos anéis de LED como o momento de destaque.

     UM template para os quatro modelos, sempre na mesma ordem: cabeçalho,
     a nota "Recursos da …" (quando o modelo tem), o cartão dos anéis de LED
     e, do outro lado, a foto no ESTÚDIO ÚNICO (`.bf-stage`, css/pages.css);
     depois os quatro números da ficha e o cartão de PRÓXIMO PASSO. O que
     muda de um modelo para o outro sai dos dados, nunca de um `if` por
     modelo: a foto e o recorte da tela, as cotas, a quantidade de
     footswitches da faixa de LED e a de presets por banco na matriz do
     cartão de presets. A foto larga da 6SW+ (26 × 9 cm) só troca a
     proporção das colunas, pela classe `inf--wide`.

     Estilo em css/info.css, tudo dentro de #panel-info. */

  /* Geometria das fotos do INFO, medida no canal alfa de cada arquivo.
       w, h ..... tamanho do arquivo em px
       body ..... recuo do CORPO do pedal dentro do arquivo, em % — esquerda
                  e direita da largura, cima e baixo da altura. A caixa da
                  foto é recortada nesse corpo, então as cotas encostam no
                  pedal e não na borda transparente (a 8sw-top tem 7,8% de
                  transparência à direita e a nano-top, 9% embaixo)
       screen ... viewBox, em px do arquivo, que recorta a TELA do pedal:
                  o cartão da tela mostra a tela daquele modelo
     Foto nova sem entrada aqui: cotas na borda da imagem, cartão sem
     recorte. */
  var INFO_MEDIA = {
    '8sw-top':    { w: 1200, h: 867,  body: [0.5, 0.4, 7.8, 5.6], screen: '320 60 470 300' },
    'nano-top':   { w: 1200, h: 805,  body: [0.5, 3.0, 0.6, 9.2], screen: '340 206 520 324' },
    '6sw-hero':   { w: 1600, h: 541,  body: [0, 0, 0, 0],         screen: '65 93 482 315' },
    '6sw-top':    { w: 1600, h: 543,  body: [0, 0, 0, 0],         screen: '62 89 485 316' },
    'micro-hero': { w: 1494, h: 1398, body: [0, 0, 0, 0],         screen: '249 372 993 673' }
  };

  /* Cores dos anéis, as que as fotos mostram acesas. Cada par é
     [ligado, desligado]: a faixa de LED alterna cada footswitch entre as
     duas, que é exatamente o que o texto dela promete. */
  var INFO_LEDS = [
    ['#2f8cff', '#ff5a4f'], ['#39e1a0', '#ff9a3d'], ['#ffac61', '#3d7bff'], ['#ff579c', '#39e1e9'],
    ['#ab65ff', '#ffd166'], ['#39e1e9', '#ff579c'], ['#ff6b4a', '#57df95'], ['#ffe9c7', '#ab65ff']
  ];
  /* Cor do anel de cada cartão da ficha, na ordem de `specs`: a cor é a do
     ASSUNTO (tabela --led-* em css/tokens.css), a mesma que o assunto tem
     em IN/OUT, Apps e Downloads — footswitches, presets, tela e LIVE. */
  var INFO_SPEC_KEYS = ['switches', 'presets', 'screen', 'live'];
  var INFO_SPEC_COLORS = ['var(--led-midi)', 'var(--led-presets)', 'var(--led-screen)', 'var(--led-live)'];

  /* `{chave}` do texto trocada pelo valor; o texto vem de content.js. */
  function fillCopy(text, vars) {
    return String(text || '').replace(/\{(\w+)\}/g, function (all, k) {
      return vars[k] != null ? vars[k] : all;
    });
  }

  /* Ícone de traço que vai DENTRO do anel de LED do cartão. */
  function infoIcon(key) {
    var paths = {
      switches: '<ellipse cx="16" cy="24" rx="11" ry="5"/><path d="M9 11v11c0 5 14 5 14 0V11"/><ellipse cx="16" cy="10" rx="7" ry="4"/>',
      presets: '<path d="m16 4 12 7-12 7L4 11Z"/><path d="m4 17 12 7 12-7M4 23l12 7 12-7"/>',
      screen: '<rect x="3" y="5" width="26" height="19" rx="2"/><path d="M16 24v5m-7 0h14"/>',
      live: '<path d="m18 2-12 17h9l-1 11 12-18h-9Z" fill="currentColor" stroke="none"/>'
    };
    return '<svg class="pg-ring__ico" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[key] || '') + '</svg>';
  }

  /* O footswitch metálico com o anel de LED de 3 arcos (falhas às 12h, 4h
     e 8h, o mesmo desenho do `.pg-ring`). `pathLength="120"` deixa a conta
     do tracejado legível: 32 de arco + 8 de falha, três vezes. `color`
     pode ser 'currentColor' (o cartão da ficha pinta pela cor do assunto).

     Com `off` (a faixa dos anéis), o desenho vira DUAS camadas: o SVG de
     base (fundo, anel desligado e o botão de metal) e, por cima, um <span>
     `inf-sw__lit` com o anel aceso e o halo. É o <span> que o CSS apaga e
     acende: opacidade de elemento HTML vai para o compositor; a de um <g>
     de SVG repinta o desenho a cada quadro. O anel e o halo não encostam
     no metal (o botão termina no raio ~32; o halo nasce transparente no
     31,8 e o anel começa no 36), então ficar por cima não muda o desenho. */
  function switchArt(id, color, off) {
    function ring(cls, c) {
      return '<circle class="' + cls + '" cx="55" cy="57" r="40" pathLength="120" fill="none" stroke="' + c + '"' +
             ' stroke-width="8" stroke-linecap="round" stroke-dasharray="32 8" stroke-dashoffset="26"/>';
    }
    var halo = '<radialGradient id="halo-' + id + '"><stop offset=".6" stop-color="' + color + '" stop-opacity="0"/><stop offset=".78" stop-color="' + color + '" stop-opacity=".5"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></radialGradient>';
    var lit = '<circle cx="55" cy="57" r="53" fill="url(#halo-' + id + ')"/>' + ring('inf-sw__ring', color);
    var metal = '<g transform="translate(0 -2)">' +
        '<path d="m30 35 29-8 24 21-3 29-29 10-25-22Z" fill="url(#metal-' + id + ')" stroke="#111b22" stroke-width="3"/>' +
        '<ellipse cx="53" cy="56" rx="25" ry="28" fill="url(#metal-' + id + ')" stroke="#dedacf" stroke-width="2"/>' +
        '<path d="M30 41v15c0 24 43 24 43 0V41" fill="url(#metal-' + id + ')" stroke="#444c52" stroke-width="2"/>' +
        '<ellipse cx="51" cy="41" rx="22" ry="23" fill="#cbc9c1" stroke="#f0ede2" stroke-width="2"/>' +
      '</g>';
    var base = '<svg class="inf-sw" viewBox="0 0 110 110" aria-hidden="true"><defs>' +
      '<linearGradient id="metal-' + id + '" x2=".8" y2="1"><stop stop-color="#fff3dc"/><stop offset=".3" stop-color="#a9aaa9"/><stop offset=".5" stop-color="#404950"/><stop offset=".72" stop-color="#dfded5"/><stop offset="1" stop-color="#707779"/></linearGradient>' +
      (off ? '' : halo) +
      '</defs>' +
      '<circle cx="55" cy="57" r="45" fill="#070b10"/>' +
      (off ? ring('inf-sw__ring inf-sw__ring--off', off) : lit) +
      metal + '</svg>';
    if (!off) return base;
    return '<span class="inf-sw-stack">' + base +
      '<span class="inf-sw__lit"><svg class="inf-sw__glow" viewBox="0 0 110 110" aria-hidden="true"><defs>' + halo + '</defs>' + lit + '</svg></span>' +
    '</span>';
  }

  /* Matriz dos presets: uma coluna por banco (A..J) e uma linha por preset
     do banco. Desenha o número do cartão: 10 × 6 = 60 na maioria, 10 × 4 =
     40 na MICRO. O A1 aceso é o preset em cena. */
  function presetsArt(perBank) {
    var cols = 10, rows = Math.max(1, Math.min(perBank, 8)), cell = 10, gap = 5, cells = '';
    for (var c = 0; c < cols; c++) for (var r = 0; r < rows; r++) {
      cells += '<rect x="' + c * (cell + gap) + '" y="' + r * (cell + gap) + '" width="' + cell + '" height="' + cell + '" rx="2.5"' +
               (c === 0 ? ' class="' + (r === 0 ? 'is-on' : 'is-bank') + '"' : '') + '/>';
    }
    return '<svg class="inf-matrix" viewBox="-2 -2 ' + (cols * (cell + gap) - gap + 4) + ' ' + (rows * (cell + gap) - gap + 4) + '" aria-hidden="true">' + cells + '</svg>';
  }

  /* A arte de cada cartão: o footswitch, a matriz, a tela DAQUELE modelo
     (recortada da própria foto do painel) e a onda do LIVE. */
  function specArt(key, spec, photo) {
    if (key === 'switches') return switchArt('spec-sw', 'currentColor');
    if (key === 'presets') return presetsArt(Math.round(Number(spec.value) / 10) || 6);
    if (key === 'screen') {
      var g = photo && INFO_MEDIA[photo.key];
      if (!g || !g.screen) return '';
      /* Recorte por fundo, e não por <image> num SVG: a imagem inteira
         ficaria com a caixa do tamanho da foto, vazando da tela. */
      var r = g.screen.split(' ').map(Number), pc = function (v) { return (Math.round(v * 100) / 100) + '%'; };
      return '<span class="inf-screen"><span class="inf-screen__glass" style="aspect-ratio:' + r[2] + '/' + r[3] +
        ';background-image:url(assets/' + esc(photo.key) + '.webp)' +
        ';background-size:' + pc(g.w / r[2] * 100) + ' auto' +
        ';background-position:' + pc(r[0] / (g.w - r[2]) * 100) + ' ' + pc(r[1] / (g.h - r[3]) * 100) + '"></span></span>';
    }
    if (key === 'live') {
      return '<svg class="inf-wave" viewBox="0 0 220 150" fill="none" aria-hidden="true"><path d="M0 125C28 124 32 32 68 35S112 155 145 119 183-13 220 9L220 85C180 46 184 146 145 142S101 67 68 70 30 147 0 125" fill="currentColor" opacity=".12"/><path d="M0 125C28 124 32 32 68 35S112 155 145 119 183-13 220 9M0 137C34 158 40 72 76 66S119 146 151 136 181 43 220 68" stroke="currentColor" stroke-width="3"/></svg>';
    }
    return '';
  }

  /* Os nove comportamentos do LIVE viram etiquetas de serigrafia. A lista
     sai da própria `note` do spec ("Stomp, macros, … steps e control."),
     para não existir uma segunda cópia do fato; se o texto mudar de forma e
     não render lista, ele volta a ser um parágrafo. */
  function modeTags(note, label) {
    var items = String(note || '').replace(/\.\s*$/, '').split(/,\s*|\s+e\s+/).filter(Boolean);
    if (items.length < 2) return '<p class="inf-spec__desc">' + esc(note) + '</p>';
    return '<ul class="pg-tags inf-spec__tags" aria-label="' + esc(label) + '">' + items.map(function (t) {
      return '<li>' + esc(t) + '</li>';
    }).join('') + '</ul>';
  }

  /* Os quatro números da ficha, lidos como um painel de instrumento: as
     quatro linhas de cada cartão (rótulo, número, frase, descrição) são as
     MESMAS linhas da grade da fileira (subgrid em css/info.css), então os
     números e as frases dos quatro cartões ficam na mesma altura. O rótulo
     é o título do cartão (é por ele que o leitor de tela navega) e fica
     neutro (`pg-label`): a cor do assunto mora só no anel. O número é a
     leitura de instrumento (`pg-readout`). */
  function specStrip(m, photo) {
    return '<ul class="inf-specs">' + m.specs.map(function (s, i) {
      var key = INFO_SPEC_KEYS[i] || 'switches', copy = C.infoCards[key] || {}, color = INFO_SPEC_COLORS[i] || 'var(--led-doc)';
      var art = specArt(key, s, photo);
      var body = key === 'live'
        ? modeTags(s.note, s.label)
        : '<p class="inf-spec__desc">' + esc(copy.description === '' ? '' : copy.description || s.note) + '</p>';
      return '<li class="inf-spec pg-card inf-spec--' + key + '" style="--c:' + color + '">' +
        '<h3 class="inf-spec__label pg-label">' + ledRing(color, infoIcon(key)) + '<span>' + esc(s.label) + '</span></h3>' +
        '<p class="inf-spec__value pg-readout">' + esc(s.value) + '</p>' +
        (art ? '<div class="inf-spec__art" aria-hidden="true">' + art + '</div>' : '') +
        '<p class="inf-spec__title">' + esc(copy.title || s.note) + '</p>' +
        body +
      '</li>';
    }).join('') + '</ul>';
  }

  /* A mídia dos painéis usa a foto de DETALHE da banda quando existe: a foto
     em perspectiva o visitante já viu na lista de modelos, e repeti-la aqui
     não acrescentaria nada. Sem banda e sem foto, entra o mapa. */
  function panelMedia(m, band, sizes) {
    var key = (band && band.img) || null;
    var alt = (band && band.alt) || m.shotAlt;
    if (!key && m.shot) { key = m.shot; alt = m.shotAlt; }
    if (!key) return mapFigure(m);
    return '<figure class="panel-shot">' + imgTag(key, alt, sizes, false) + '</figure>';
  }

  /* A foto do INFO: a de DETALHE da banda quando existe (a 8SW+ e a NANO+
     têm a vista de cima com os anéis acesos), senão a principal. */
  function infoPhoto(m, band) {
    if (band && band.img) return { key: band.img, alt: band.alt || m.shotAlt };
    if (m.shot) return { key: m.shot, alt: m.shotAlt };
    return null;
  }

  /* O palco: a foto recortada no corpo do pedal, sob a luz do ESTÚDIO ÚNICO
     (`.bf-stage` de css/pages.css — feixe âmbar de cima, contraluz azul
     atrás, poça quente e sombra de contato no chão, a mesma luz dos outros
     painéis), com as cotas em desenho técnico por cima (linhas de chamada,
     linha de cota com setas e a medida numa etiqueta de serigrafia). As
     cotas são ornamento para quem vê; quem as lê em voz alta é a legenda
     `sr-only` da figura.

     A figura ocupa a coluna inteira (e, no desktop, a altura inteira da
     coluna do texto); o estúdio cobre a figura e a moldura `.inf-shot`
     (a foto + o espaço das cotas) fica centrada no pé dela. O estúdio acha
     o pedal só com CSS: o centro, a largura e a altura da foto saem de
     --shot-h, --arn e --room-r (css/info.css). */
  function dimensionedInfoMedia(m, photo) {
    var D = C.infoCards.dims || {}, d = m.dimensions;
    var dimsText = d ? fillCopy(D.label, { model: m.id, w: d.width, h: d.height }) : '';
    var cap = dimsText ? '<figcaption class="sr-only">' + esc(dimsText) + '</figcaption>' : '';

    if (!photo) {
      return '<figure class="inf-stage inf-stage--map">' + mapFigure(m, 'inf-map') + cap + '</figure>';
    }
    var g = INFO_MEDIA[photo.key], shot, arn = 1.4;
    if (g) {
      var b = g.body, bx = g.w * b[0] / 100, by = g.h * b[1] / 100;
      var bw = g.w * (1 - (b[0] + b[2]) / 100), bh = g.h * (1 - (b[1] + b[3]) / 100);
      var pct = function (v) { return (Math.round(v * 1000) / 1000) + '%'; };
      /* A caixa tem a proporção do CORPO; a imagem é maior que ela e
         desloca as margens transparentes para fora do recorte. */
      arn = Math.round(bw / bh * 1000) / 1000;
      shot = '<div class="inf-shot__photo" style="aspect-ratio:' + Math.round(bw) + '/' + Math.round(bh) + '">' +
          '<span class="inf-shot__img" style="width:' + pct(g.w / bw * 100) + ';height:' + pct(g.h / bh * 100) + ';left:' + pct(-bx / bw * 100) + ';top:' + pct(-by / bh * 100) + '">' +
            imgTag(photo.key, photo.alt, '(max-width: 860px) 92vw, 50vw', false) +
          '</span>' +
        '</div>';
    } else {
      shot = '<div class="inf-shot__photo is-free">' +
        imgTag(photo.key, photo.alt, '(max-width: 860px) 92vw, 50vw', false) + '</div>';
    }
    if (d) {
      shot += '<span class="inf-dim inf-dim--w" aria-hidden="true"><i></i><b>' + esc(fillCopy(D.value, { v: d.width })) + '</b></span>' +
              '<span class="inf-dim inf-dim--h" aria-hidden="true"><i></i><b>' + esc(fillCopy(D.value, { v: d.height })) + '</b></span>';
    }
    /* `--arn` (largura ÷ altura do corpo) mora na figura: a foto, as cotas
       e a luz do estúdio saem da mesma conta de largura. */
    return '<figure class="inf-stage' + (d ? ' has-dims' : '') + '" style="--arn:' + arn + '">' +
      '<div class="bf-stage inf-studio" aria-hidden="true">' +
        '<i class="bf-stage__key"></i><i class="bf-stage__rim"></i><i class="bf-stage__floor"></i>' +
      '</div>' +
      '<div class="inf-shot">' + shot + '</div>' + cap +
    '</figure>';
  }

  /* A nota do modelo (a banda "Recursos da …"): na coluna do texto, logo
     abaixo do cabeçalho — o mesmo lugar nos quatro modelos. Sem nota (a
     8SW+, cuja banda de INFO é o próprio texto dos anéis), nada. */
  function infoNote(note) {
    if (!note) return '';
    return '<div class="inf-note">' +
      (note.title ? '<p class="inf-note__title">' + esc(note.title) + '</p>' : '') +
      '<p class="inf-note__body">' + esc(note.body) + '</p>' +
    '</div>';
  }

  /* O "Comprar" do próximo passo, com o rótulo honesto: modelo SEM loja
     (o botão do SHOP sai desabilitado, `primary.href` '#') não promete
     compra — o botão diz "Grupo de espera" (`buy.waitKicker`, o mesmo nome
     do bloco do WhatsApp que ele abre) e continua levando ao SHOP. */
  function nextComprar(m, N) {
    var p = (m.buy && m.buy.primary) || (C.buy && C.buy.primary);
    var noStore = !p || !p.href || p.href === '#';
    if (!N.comprar || !noStore || !C.buy || !C.buy.waitKicker) return N.comprar;
    return { label: C.buy.waitKicker, view: N.comprar.view };
  }

  /* A faixa dos anéis: um footswitch por pé do modelo (8, 6 ou 4), cada um
     alternando entre a cor de ligado e a de desligado, em tempos
     defasados — o texto ao lado diz que as duas cores são escolha sua. */
  function ledBand(m) {
    var L = C.infoCards.leds || {};
    var n = Math.max(1, Math.min(m.switches || 6, INFO_LEDS.length));
    var cols = n > 5 ? Math.ceil(n / 2) : n;
    var sw = '';
    for (var i = 0; i < n; i++) {
      sw += '<li style="--i:' + i + '">' + switchArt('led-' + i, INFO_LEDS[i][0], INFO_LEDS[i][1]) + '</li>';
    }
    return '<section class="inf-led pg-card" aria-labelledby="inf-led-title">' +
      '<div class="inf-led__copy">' +
        '<h3 class="inf-led__title" id="inf-led-title">' + esc(L.title) + '</h3>' +
        '<p class="inf-led__text">' + esc(L.description) + '</p>' +
      '</div>' +
      '<ul class="inf-led__row pg-well" style="--n:' + n + ';--cols:' + cols + '" aria-hidden="true">' + sw + '</ul>' +
    '</section>';
  }

  function renderInfo(m) {
    var band = bandFor(m, 'info');
    var photo = infoPhoto(m, band);
    var H = C.infoCards.head || {};
    var g = photo && INFO_MEDIA[photo.key];
    /* Foto mais que duas vezes mais larga que alta (a 6SW+): a coluna da
       foto fica maior; a ordem das peças é a mesma dos outros modelos. */
    var wide = !!(g && (g.w * (1 - (g.body[0] + g.body[2]) / 100)) / (g.h * (1 - (g.body[1] + g.body[3]) / 100)) > 2);
    /* A banda de INFO da 8SW+ É o texto dos anéis de LED, que já tem o
       cartão próprio; nos outros modelos ela é a nota "Recursos da …". */
    var note = band && band.body && band.body !== (C.infoCards.leds || {}).description ? band : null;
    var d = m.dimensions;
    /* O lead diz o que diferencia o modelo: quantos pés, a tela e o corpo
       ({n}, {tela}, {w} × {h} — a tela é o número do cartão de tela). */
    var screen = m.specs && m.specs[INFO_SPEC_KEYS.indexOf('screen')];
    var lead = fillCopy(d ? H.lead : H.leadNoDims, {
      w: d && d.width, h: d && d.height, model: m.id, n: m.switches, tela: screen && screen.value
    });
    /* `.pg` é o container da consulta; a grade mora num filho porque um
       container não responde à própria @container. */
    return '<div class="panel-inner pg inf inf--' + esc(m.hash) + (wide ? ' inf--wide' : '') + (note ? ' has-note' : '') + '"><div class="inf-grid">' +
      '<div class="inf-head">' + pgHead({ kicker: eyebrowOf('info'), model: m.id, title: H.title, hot: H.hot, lead: lead }) + '</div>' +
      dimensionedInfoMedia(m, photo) +
      infoNote(note) +
      specStrip(m, photo) +
      ledBand(m) +
    '</div></div>';
  }

  /* ------------------------------------------------- CONEXÕES (IN/OUT) ----
     Duas peças, na ordem de leitura em qualquer largura: o cabeçalho com a
     foto traseira num palco iluminado (css/conects.css, `.cx-hero`) e o
     PAINEL DE CONEXÕES (`.cx-rack`), uma placa grafite com as portas
     agrupadas por família, cada família sob uma etiqueta de serigrafia com
     o anel de LED dela. Todo texto vem de content.js (banda `conects` e
     `C.ports`), e o painel fecha com o cartão de próximo passo (`C.ui.next`). */

  /* Família de cada porta: a cor do anel de LED e o ícone da etiqueta do
     grupo. Apresentação, não copy — por isso mora aqui. A cor é o código de
     ASSUNTO do site inteiro (os --led-* de css/tokens.css): o anel do USB
     aqui é o mesmo dos Apps e dos Downloads. Porta sem família conhecida sai
     com anel branco e sem ícone. */
  var CX_FAMILY = {
    din5: 'midi', trs: 'midi', usbDevice: 'usb', usbHost: 'usb',
    bluetooth: 'air', wifi: 'air', dualSw: 'in', exp: 'in'
  };
  var CX_LED = { midi: 'var(--led-midi)', usb: 'var(--led-usb)', air: 'var(--led-wireless)', in: 'var(--led-input)' };
  var CX_ICO = {
    midi: '<circle cx="12" cy="12" r="8.6"/><path d="M10.4 20.4v-2h3.2v2"/>' +
          '<g fill="currentColor" stroke="none"><circle cx="7.4" cy="12.4" r="1.25"/><circle cx="16.6" cy="12.4" r="1.25"/>' +
          '<circle cx="8.9" cy="8.5" r="1.25"/><circle cx="15.1" cy="8.5" r="1.25"/><circle cx="12" cy="7" r="1.25"/></g>',
    usb:  '<path d="M12 3.2v14"/><path d="m9.6 5.6 2.4-2.4 2.4 2.4"/><path d="M12 13.6 7.6 11V8.8"/><path d="m12 15.6 4.4-2.6v-2.4"/>' +
          '<circle cx="7.6" cy="7.6" r="1.3"/><rect x="15.2" y="8.2" width="2.4" height="2.4" rx=".4"/><circle cx="12" cy="19.2" r="1.9"/>',
    air:  '<path d="M4.4 9.4a10.8 10.8 0 0 1 15.2 0"/><path d="M7.6 12.8a6.2 6.2 0 0 1 8.8 0"/>' +
          '<circle cx="12" cy="16.6" r="1.5" fill="currentColor" stroke="none"/>',
    in:   '<path d="M2.8 12h9.4"/><path d="m8.8 8.4 3.6 3.6-3.6 3.6"/><rect x="14.6" y="5.6" width="6.6" height="12.8" rx="2"/>'
  };
  function cxIcon(fam) {
    if (!CX_ICO[fam]) return '';
    return '<svg class="pg-ring__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + CX_ICO[fam] + '</svg>';
  }

  /* A miniatura de cada porta é o CONECTOR recortado da arte (content.js,
     `ports.*.img`), sem moldura e sem legenda. Bluetooth e Wi-Fi não têm
     conector para mostrar: no lugar da foto entra um glifo de traço, na
     tinta neutra do texto, desenhado aqui. A chave é a da porta.
     As duas ENTRADAS também são glifos: o conector delas é o mesmo P10 da
     saída TRS, e três plugues iguais no painel não diziam qual é qual. O
     que as distingue é o que se liga nelas, redesenhado a partir do
     pictograma da arte de 18/09: dois footswitches que descem num cabo
     só (Dual Switch) e o pedal de expressão de perfil (Expressão). */
  var CX_GLYPH = {
    bluetooth: '<path d="M7.2 7.6 16.8 16.6 12 21V3l4.8 4.4-9.6 9"/>',
    wifi: '<path d="M2.8 9.3a13.2 13.2 0 0 1 18.4 0"/><path d="M5.9 12.6a8.8 8.8 0 0 1 12.2 0"/><path d="M9 15.8a4.4 4.4 0 0 1 6 0"/>' +
          '<circle cx="12" cy="19" r="1.4" fill="currentColor" stroke="none"/>',
    dualSw: '<path d="M5.2 11V6.4a1.3 1.3 0 0 1 2.6 0V11"/><rect x="2.6" y="11" width="7.8" height="4.2" rx="1.4"/>' +
            '<path d="M16.2 11V6.4a1.3 1.3 0 0 1 2.6 0V11"/><rect x="13.6" y="11" width="7.8" height="4.2" rx="1.4"/>' +
            '<path d="M6.5 15.2v2.3a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-2.3M12 19v2.4"/>',
    exp: '<path d="M2.6 15.8h18.8v2.4a1.3 1.3 0 0 1-1.3 1.3H3.9a1.3 1.3 0 0 1-1.3-1.3z"/>' +
         '<path d="M19.9 15 4.2 8.1l1-2.3 15.8 6.9z"/>'
  };
  function cxPortArt(k, p) {
    if (CX_GLYPH[k]) {
      return '<svg class="cx-port__glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + CX_GLYPH[k] + '</svg>';
    }
    return p.img ? '<img src="assets/' + esc(p.img) + '.webp" width="240" height="240" alt="" loading="lazy" decoding="async">' : '';
  }

  /* As etiquetas do chassi descem em duas fileiras, como as chamadas de um
     desenho técnico, e a fileira de cada uma é decidida AQUI, na pior
     largura: a foto de 288px do celular de 320, com a etiqueta no tamanho do
     celular (11px, ~7,3px por letra + 14px de respiro). Duas regras: vizinhas
     na mesma fileira ficam a 8px uma da outra, e o fio de uma etiqueta de
     baixo não atravessa uma de cima. Das combinações possíveis fica a que
     cumpre as duas e mais se parece com a alternância simples; o que ainda
     faltar vira um empurrão lateral da etiqueta (`--dx`, em px do celular),
     sempre com o fio dentro dela. Em tela maior a foto cresce mais que a
     etiqueta, e a folga só aumenta. Os `silk` medidos no content.js não mudam. */
  var CX_SILK = { photo: 288, pad: 14, ch: 7.3, gap: 8, wire: 3, keep: 6 };
  function cxSilkLayout(silk) {
    var P = CX_SILK, n = silk.length, best = null, it, rows, pass, i, j;
    it = silk.map(function (s, k) {
      return { k: k, x: Number(s[1]) * P.photo / 100, w: P.pad + String(s[0]).length * P.ch, dx: 0, row: k % 2 };
    }).sort(function (a, b) { return a.x - b.x; });
    function clash(r) {
      var over = 0;
      for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) {
        var A = it[a], B = it[b], d = B.x - A.x;
        if (r[a] === r[b]) over += Math.max(0, (A.w + B.w) / 2 + P.gap - d);
        else over += Math.max(0, (r[a] ? B.w : A.w) / 2 + P.wire - d);
      }
      return over;
    }
    for (var mask = 0; mask < (1 << n); mask++) {
      rows = it.map(function (t, a) { return (mask >> a) & 1; });
      var alt = rows.filter(function (r, a) { return r !== it[a].k % 2; }).length;
      var cost = clash(rows) * 100 + alt;
      if (!best || cost < best.cost) best = { cost: cost, rows: rows };
    }
    it.forEach(function (t, a) { t.row = best.rows[a]; });
    function nudge(t, v) { var lim = t.w / 2 - P.keep; t.dx = Math.max(-lim, Math.min(lim, t.dx + v)); }
    for (pass = 0; pass < 4; pass++) {
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
        var A = it[i], B = it[j], d = (B.x + B.dx) - (A.x + A.dx), need;
        if (A.row === B.row) {
          need = (A.w + B.w) / 2 + P.gap - d;
          if (need > 0) { nudge(A, -need / 2); nudge(B, need / 2); }
        } else {
          var top = A.row ? B : A, low = A.row ? A : B, gap = Math.abs(low.x - (top.x + top.dx));
          need = top.w / 2 + P.wire - gap;
          if (need > 0) nudge(top, low.x > top.x + top.dx ? -need : need);
        }
      }
    }
    return it.sort(function (a, b) { return a.k - b.k; }).map(function (t) {
      return { row: t.row, dx: Math.round(t.dx * 2) / 2 };
    });
  }

  /* O palco com a foto traseira. A caixa da foto tem a proporção EXATA do
     arquivo (`size` da banda), e é por isso que as etiquetas do chassi
     (`silk`, posição em % da largura da foto) caem em cima de cada conector
     em qualquer largura. As etiquetas descem em duas alturas (cxSilkLayout):
     conectores vizinhos da 6SW+ ficam a 6% um do outro, e numa linha só as
     etiquetas se encostariam. São decorativas — o alt da foto já lista os
     mesmos nomes. Sem banda (ou banda sem foto), entra a foto principal do
     modelo; sem foto, o mapa. */
  function cxStage(m, band) {
    var fromBand = !!(band && band.img);
    var key = fromBand ? band.img : m.shot;
    var alt = fromBand ? band.alt : m.shotAlt;
    var size = fromBand ? band.size : null;
    var silk = fromBand && band.silk ? band.silk : [];
    var body;
    if (!key) {
      body = mapFigure(m, 'cx-map');
    } else {
      var ratio = size ? Number(size[0]) / Number(size[1]) : 1.9;
      var floor = fromBand && band.floor ? ';--floor:' + Number(band.floor) + '%' : '';
      body = '<div class="cx-shot" style="aspect-ratio:' + ratio.toFixed(4) + ';--ar:' + ratio.toFixed(4) + floor + '">' +
          imgTag(key, alt, '(max-width: 860px) 92vw, 900px', false) +
          (silk.length ? '<div class="cx-silk" aria-hidden="true">' + (function (lay) {
            return silk.map(function (s, i) {
              return '<span class="cx-silk__tag' + (lay[i].row ? ' is-low' : '') + '" style="--x:' + Number(s[1]) + '%' +
                (lay[i].dx ? ';--dx:' + lay[i].dx : '') + '"><b class="pg-tag">' + esc(s[0]) + '</b></span>';
            }).join('');
          })(cxSilkLayout(silk)) + '</div>' : '') +
        '</div>';
    }
    return '<figure class="cx-stage' + (silk.length ? ' has-silk' : '') + '">' +
      '<span class="cx-lights" aria-hidden="true"><i class="cx-light cx-light--rim"></i><i class="cx-light cx-light--beam"></i></span>' +
      body +
    '</figure>';
  }

  /* O painel de conexões: um bloco por família (`group` de C.ports), na
     ordem em que as portas aparecem em `m.ports`. Chave desconhecida é
     pulada em silêncio. `--g` é o número de grupos (colunas da placa no
     desktop médio) e `--k` o de portas do grupo: no desktop largo os grupos
     dividem a placa na proporção das portas, e todas saem da mesma largura.
     Grupo com uma porta só usa o nome no singular (`groupOne`), quando a
     porta o tiver: nos modelos sem DIN5, "Saídas MIDI" vira "Saída MIDI". */
  function portGrid(m, band) {
    var keys = (m.ports || []).filter(function (k) { return C.ports && C.ports[k]; });
    if (!keys.length) return '';
    var alias = (band && band.portTags) || {};
    var groups = [], byName = {};
    keys.forEach(function (k) {
      var g = C.ports[k].group || '';
      if (!Object.prototype.hasOwnProperty.call(byName, g)) { byName[g] = { label: g, one: C.ports[k].groupOne || '', keys: [] }; groups.push(byName[g]); }
      byName[g].keys.push(k);
    });
    return '<div class="cx-rack" style="--n:' + keys.length + ';--g:' + groups.length + '">' + groups.map(function (g) {
      var fam = CX_FAMILY[g.keys[0]];
      var led = CX_LED[fam] || '#ffffff';
      var label = g.keys.length === 1 && g.one ? g.one : g.label;
      return '<div class="cx-group" style="--c:' + led + ';--k:' + g.keys.length + '">' +
        (label ? '<h3 class="cx-group__head">' + ledRing(led, cxIcon(fam)) + '<span class="cx-group__name pg-label">' + esc(label) + '</span></h3>' : '') +
        '<ul class="cx-ports">' + g.keys.map(function (k) {
          var p = C.ports[k];
          var tag = alias[k] || p.tag || '';
          return '<li class="cx-port"><div class="cx-port__in">' +
            '<span class="cx-port__art">' + cxPortArt(k, p) + '</span>' +
            '<span class="cx-port__txt">' +
              '<span class="cx-port__id">' + (tag ? '<span class="pg-tag">' + esc(tag) + '</span>' : '') +
                '<strong class="cx-port__name">' + esc(p.name || p.label) + '</strong></span>' +
              (p.role ? '<span class="cx-port__role">' + esc(p.role) + '</span>' : '') +
            '</span>' +
          '</div></li>';
        }).join('') + '</ul>' +
      '</div>';
    }).join('') + '</div>';
  }

  function renderConects(m) {
    var band = bandFor(m, 'conects');
    /* O micro-rótulo diz "Conexões" e a etiqueta do chassi diz de QUAL
       modelo. Sem banda, o título é o NOME do modelo e o lead é o texto de
       espera — então a etiqueta sai, senão o nome apareceria duas vezes
       seguidas. */
    var head = band
      ? pgHead({ kicker: eyebrowOf('conects'), model: m.id, title: band.title, hot: band.hot, lead: band.body })
      : pgHead({ kicker: eyebrowOf('conects'), title: m.id, lead: C.pending.conects });

    return '<div class="panel-inner pg cx">' +
      '<div class="cx-hero">' +
        '<div class="cx-copy">' + head + '</div>' +
        cxStage(m, band) +
      '</div>' +
      portGrid(m, band) +
      cxNext(m) +
    '</div>';
  }

  /* O fim do painel: o próximo passo (css/pages.css, `.pg-next`) — baixar o
     editor (secundário) e comprar (primário, por último). Os rótulos vêm de
     `C.ui.next`, a chave da navegação; sem ela, ou sem um dos dois destinos,
     o cartão simplesmente não sai. Os links trocam de painel sem sair da
     página (`data-go`), e o href é o mesmo link direto do hash. */
  function cxNext(m) {
    var N = C.ui && C.ui.next;
    if (!N || !N.apps || !N.comprar) return '';
    function go(o, cls) {
      return '<a class="' + cls + '" href="#' + esc(m.hash) + '/' + esc(o.view) + '" data-go="view:' + esc(o.view) + '">' + esc(o.label) + '</a>';
    }
    return '<aside class="pg-card pg-next cx-next"' + (N.kicker ? ' aria-labelledby="cx-next-kicker"' : '') + '>' +
      (N.kicker ? '<p class="pg-kicker" id="cx-next-kicker">' + esc(N.kicker) + '</p>' : '') +
      '<div class="pg-next__actions">' + go(N.apps, 'pg-ghost') + go(nextComprar(m, N), 'pg-cta') + '</div>' +
    '</aside>';
  }

  /* ---------------------------------------------------- painel SHOP ----
     Mesma linguagem de INFO e IN/OUT (css/pages.css + css/shop.css):
     cabeçalho pgHead com a etiqueta branca do modelo, a foto num palco
     com luz (feixe âmbar de cima, contraluz azul, sombra de contato), a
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
    var K = C.buy.compat;
    var compat = K
      ? '<div class="shop-compat"><p class="shop-compat__t">' + esc(K.title) + '</p>' +
          '<p class="shop-compat__x">' + esc(K.text) + '</p>' +
          '<ul class="shop-compat__list">' + K.brands.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>'
      : '';

    var details = b.hideDetails ? '' :
      '<div class="shop-details"><p class="shop-price">' + esc(b.price) + '</p>' + listTag(b.list) + '</div>';

    /* O preço da loja, à vista no topo do cartão (05/11/2026). Vale também
       com `hideDetails`: o que ela esconde é o "Sob consulta" genérico. */
    var amount = priceOf(m);
    var priceTag = amount
      ? '<p class="shop-amount"><span class="pg-label">' + esc(C.buy.priceLabel || '') + '</span>' +
          '<span class="shop-amount__v pg-readout">' + esc(amount) + '</span></p>'
      : '';

    /* A ficha: os mesmos quatro números do painel INFO, sem as notas, na
       mesma leitura de instrumento (.pg-readout) e com o rótulo neutro
       de cartão (.pg-label). */
    var facts = (m.specs && m.specs.length)
      ? '<dl class="shop-facts">' + m.specs.map(function (s) {
          return '<div class="shop-fact"><dt class="pg-label">' + esc(s.label) + '</dt><dd class="pg-readout">' + esc(s.value) + '</dd></div>';
        }).join('') + '</dl>'
      : '';

    /* Conexões: etiqueta curta à vista (serigrafia), descrição longa de
       `ports` para o leitor de tela. Chave desconhecida é pulada. Um
       chassi que imprime outro nome (a 6SW+ antiga chamava o dual switch de
       SW1/2) declara isso no `portTags` da banda de conexões, e o SHOP usa o
       mesmo nome da foto e do IN/OUT. */
    var keys = (m.ports || []).filter(function (k) { return C.ports && C.ports[k]; });
    var tags = C.buy.portTags || {};
    var alias = (bandFor(m, 'conects') || {}).portTags || {};
    var ports = keys.length
      ? '<div class="shop-ports"><p class="pg-label shop-label" id="shop-ports-label">' + esc(eyebrowOf('conects')) + '</p>' +
          '<ul class="pg-tags" aria-labelledby="shop-ports-label">' + keys.map(function (k) {
            return '<li><span aria-hidden="true">' + esc(alias[k] || tags[k] || C.ports[k].label) + '</span>' +
                   '<span class="sr-only">' + esc(C.ports[k].label) + '</span></li>';
          }).join('') + '</ul></div>'
      : '';

    /* O palco: a caixa tem proporção fixa no CSS (sem salto de layout) e
       a foto pousa na linha do chão. Luz e chão são só gradiente. */
    var stage = '<figure class="shop-stage">' +
        '<div class="shop-stage__lights" aria-hidden="true"><i class="shop-light shop-light--haze"></i><i class="shop-light shop-light--rim"></i><i class="shop-light shop-light--beam"></i></div>' +
        '<div class="shop-stage__floor" aria-hidden="true"></div>' +
        '<div class="shop-stage__shot">' +
          (m.shot ? imgTag(m.shot, m.shotAlt, '(max-width: 860px) 92vw, 50vw', false) : mapFigure(m)) +
        '</div>' +
      '</figure>';

    /* `shop--<hash>`: ajuste fino de proporção do palco por modelo (css). */
    return '<div class="panel-inner pg"><div class="shop shop--' + esc(m.hash) + (off ? ' is-off' : '') + '">' +
      /* O micro-rótulo leva a etiqueta do modelo, como INFO e IN/OUT: as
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

  var RENDER = { info: renderInfo, conects: renderConects, comprar: renderComprar };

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
    var K = C.compare, cur = curModel >= 0 ? curModel : 0;
    var YES = '<svg class="cmp-yes" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span class="sr-only">' + esc(K.yes) + '</span>';
    var NO = '<span class="cmp-no" aria-hidden="true">—</span><span class="sr-only">' + esc(K.no) + '</span>';
    function cell(row, m) {
      if (row.port) return (m.ports || []).indexOf(row.port) >= 0 ? YES : NO;
      if (row.field === 'switches') return esc(String(m.switches));
      if (row.field === 'dimensions') return esc(sizeOf(m));
      if (row.field === 'price') return priceOf(m) ? '<strong class="cmp-price">' + esc(priceOf(m)) + '</strong>' : '—';
      if (row.spec) return esc(specOf(m, row.spec));
      return '—';
    }
    /* A coluna do modelo aberto fica marcada (`is-cur`): quem chega pelo
       Comparar da 8SW+ vê a 8SW+ destacada entre as outras. */
    function col(i) { return i === cur ? ' class="is-cur"' : ''; }
    var head = '<tr><th scope="col" class="cmp-corner"><span class="sr-only">' + esc(K.feature) + '</span></th>' + MODELS.map(function (m, i) {
      return '<th scope="col"' + col(i) + '><a class="cmp-model" href="#' + esc(m.hash) + '" data-go="model:' + i + '">' +
        '<span class="cmp-model__img">' + thumbTag(m) + '</span>' +
        '<span class="cmp-model__name">' + esc(m.tab) + '</span>' +
        '<span class="cmp-model__note">' + esc(noteText(m)) + '</span></a></th>';
    }).join('') + '</tr>';
    var body = (K.rows || []).map(function (g) {
      return '<tr class="cmp-group"><th scope="colgroup" colspan="' + (MODELS.length + 1) + '">' + esc(g.group) + '</th></tr>' +
        g.items.map(function (row) {
          return '<tr><th scope="row">' + esc(row.label) + '</th>' +
            MODELS.map(function (m, i) { return '<td' + col(i) + '>' + cell(row, m) + '</td>'; }).join('') + '</tr>';
        }).join('');
    }).join('');
    var foot = '<tr class="cmp-actions"><th scope="row"><span class="sr-only">' + esc(K.actions) + '</span></th>' + MODELS.map(function (m, i) {
      var buy = m.buy && m.buy.primary;
      var shop = buy && buy.href && buy.href !== '#';
      return '<td' + col(i) + '>' +
        '<a class="pg-ghost cmp-btn" href="#' + esc(m.hash) + '" data-go="model:' + i + '">' + esc(K.details) + '<span class="sr-only"> ' + esc(m.id) + '</span></a>' +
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
        (priceOf(m) ? '<p class="lj-card__price pg-readout">' + esc(priceOf(m)) + '</p>' : '') +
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

    /* ------------------------------------------- a fileira dos quatro modelos
       Cada modelo é uma coluna. A foto fica em pé no chão comum, com a largura
       que a medida real pede: a mais larga (6SW+, 26 cm) ocupa a coluna
       inteira e as outras, a fração delas. O recorte do corpo dentro do
       arquivo é o mesmo da visão geral (HOME_MEDIA do main.js). */
    var WIDEST = MODELS.reduce(function (max, m) { return Math.max(max, (m.dimensions && m.dimensions.width) || 0); }, 0);

    function pedal(m, full) {
      var g = H.HOME_MEDIA[m.shot] || { w: 3, h: 2, body: [0, 0, 0, 0] }, b = g.body;
      var ar = (g.w * (100 - b[0] - b[1])) / (g.h * (100 - b[2] - b[3]));
      var rel = m.dimensions && WIDEST ? m.dimensions.width / WIDEST : 1;
      return '<span class="ln-stage" style="--ln-rel:' + rel.toFixed(4) + '">' +
        '<span class="ln-body" style="--ln-ar:' + ar.toFixed(4) +
          ';--crop-l:' + b[0] + ';--crop-r:' + b[1] + ';--crop-t:' + b[2] + ';--crop-b:' + b[3] + '">' +
          '<img src="assets/' + esc(m.shot) + '-sm.webp" srcset="assets/' + esc(m.shot) + '-xs.webp 400w, assets/' + esc(m.shot) + '-sm.webp 800w"' +
            ' sizes="' + (full ? '(max-width: 800px) 44vw, 19vw' : '(max-width: 600px) 38vw, 17vw') + '" alt=""' +
            (full ? '' : ' loading="lazy"') + ' decoding="async">' +
        '</span></span>';
    }

    /* Versão curta (Início): a coluna inteira é o link do modelo. */
    function lineupShort() {
      return '<ul class="ln ln--short" role="list">' + MODELS.map(function (m, i) {
        var price = H.priceOf(m);
        return '<li class="ln-col"><a class="ln-link pg-card" href="#' + esc(m.hash) + '" data-go="model:' + i + '">' +
          pedal(m) +
          '<span class="ln-name">' + esc(m.tab) + '</span>' +
          '<span class="ln-note">' + esc(H.noteText(m)) + '</span>' +
          (price ? '<span class="ln-price">' + esc(price) + '</span>' : '') +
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
          '<dl class="ln-facts">' +
            fact(F.switches, String(m.switches)) +
            fact(F.presets, H.specOf(m, F.presetsSpec)) +
            fact(F.midi, midiOut(m)) +
            fact(F.inputs, inputs(m)) +
            fact(F.size, H.sizeOf(m)) +
          '</dl>' +
          (price ? '<p class="ln-price pg-readout">' + esc(price) + '</p>' : '') +
          '<div class="ln-go">' +
            '<a class="pg-ghost" href="#' + esc(m.hash) + '" data-go="model:' + i + '"><span>' + esc(LN.see) +
              '<span class="ln-go__m">' + esc(LN.seeModel.replace('{model}', m.tab)) + '</span></span></a>' +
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
        '<div class="ini-top ini-top--3d">' +
          '<div class="ini-top__txt">' +
            H.pgHead({ id: 'inicio-title', title: HM.head.title, hot: HM.head.hot, lead: HM.head.lead }) +
            '<div class="ini-top__go">' +
              '<a class="pg-cta" href="#controladoras" data-go="view:controladoras">' + esc(HM.toLineup) + arrow(false) + '</a>' +
            '</div>' +
          '</div>' +
          /* A 8SW+ em 3D (09/12/2026): o mesmo palco da leitura guiada, só
             com a abertura. Quem monta é o js/story.js; sem WebGL 2 fica a foto. */
          '<div class="ini-stage" data-model="8sw">' +
            '<img class="ini-stage__photo" src="assets/8sw-hero-front-sm.webp" srcset="assets/8sw-hero-front-sm.webp 800w, assets/8sw-hero-front.webp 1600w"' +
              ' sizes="(max-width: 860px) 92vw, 50vw" alt="' + esc(HM.stageAlt) + '" decoding="async">' +
            '<canvas class="ini-stage__canvas" aria-hidden="true"></canvas>' +
          '</div>' +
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
    noteText: noteText, sizeOf: sizeOf, specOf: specOf, icon: icon, shopSvg: shopSvg, HOME_MEDIA: HOME_MEDIA, RES: RES });
  RENDER.inicio = SITE_PAGES.inicio;
  RENDER.controladoras = SITE_PAGES.controladoras;
  SITE_PAGES.footer($('#site-footer'));

  /* O painel é remontado só quando MUDA o modelo que ele está mostrando — o
     atributo é a memória disso. Sem ele, cada ida e volta pelas seções
     recriaria as <img> e devolveria o piscar que o HOME evita. */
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
       2 MODELOS         #mstrip: os quatro + Comparar, só nas telas de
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
     ele leva à página com os quatro. */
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

  /* UMA PÁGINA POR MODELO (09/12/2026, pedido do dono): Visão geral,
     Recursos e Conexões rolam juntos, um embaixo do outro. As três abas do
     #msec viram atalhos para a seção (o endereço continua #8sw, #8sw/info,
     #8sw/conects) e a aba acesa acompanha a rolagem.
     Na 8SW+ e na NANO+ a leitura guiada (js/story.js) já cobre recursos e portas:
     Recursos leva ao trecho 01 e Conexões ao trecho 05, sem painel a mais.
     Nos outros modelos os painéis INFO e IN/OUT entram abaixo da HOME. */
  var STACK = { home: 1, info: 1, conects: 1 };
  function hasStory(m) { return !!(C.stories && C.stories[m.hash]); }
  function stackOf(m) { return hasStory(m) ? [] : ['info', 'conects']; }
  var STORY_SEC = { info: 'st-controle', conects: 'st-conexoes' };
  function sectionEl(mi, view) {
    if (view === 'home') return null;
    return document.getElementById(hasStory(MODELS[mi]) ? STORY_SEC[view] : 'panel-' + view);
  }
  function goSection(mi, view, smooth) {
    var el = sectionEl(mi, view), how = smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant';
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
      var el = sectionEl(curModel, k);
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
      goSection(mi, view, true);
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
    if (heroWordmark.textContent !== m.h1[1]) {
      heroWordmark.textContent = m.h1[1];
      fitWordmark();
      /* A palavra nova acende: clarão curto no campo de luz. Não na
         primeira pintura — ali não há troca, só chegada. Tirar e repor a
         classe com um reflow no meio é o que reinicia a animação. */
      if (!first && heroWordmarkBox) {
        heroWordmarkBox.classList.remove('is-flash');
        void heroWordmarkBox.offsetWidth;
        heroWordmarkBox.classList.add('is-flash');
      }
    }
    shots.forEach(function (shot, i) { shot.classList.toggle('is-on', i === mi); shot.setAttribute('aria-hidden', String(i !== mi)); });
    var stack = STACK[view] ? stackOf(m) : [];
    if (STACK[view]) stack.forEach(function (key) { ensurePanel(key, mi); });
    else if (view !== 'home') ensurePanel(view, mi);
    document.documentElement.toggleAttribute('data-stack', stack.length > 0);
    Object.keys(panels).forEach(function (key) {
      var panel = panels[key], on = STACK[view] ? key === 'home' || stack.indexOf(key) >= 0 : key === view;
      if (!panel) return;
      panel.classList.toggle('is-on', on);
      panel.setAttribute('aria-hidden', String(!on));
      panel.inert = !on;
    });
    /* Toda troca de vista começa do topo: sem isto, quem estava no fim do
       INFO abria o Comprar rolado pela metade, e a HOME abria descida. O
       foco não se mexe (quem clicou continua no item que clicou). */
    if (STACK[view] && view !== 'home') requestAnimationFrame(function () { requestAnimationFrame(function () { goSection(mi, view, false); }); });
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
       página com os quatro. */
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
