/* ============================================================================
   BFMIDI — LANDING (Site/) · CONTEÚDO
   ============================================================================
   ESTE ARQUIVO É A ÚNICA FONTE DE TEXTO DA PÁGINA.
   Nenhuma frase de modelo, ficha, painel ou rótulo deve ser escrita direto no
   index.html nem no main.js. Quem edita copy mexe só aqui.

   Carregue ANTES de js/main.js:
       <script src="js/content.js" defer></script>
       <script src="js/main.js"    defer></script>

   ----------------------------------------------------------------------------
   A ORDEM DO ARRAY É A ORDEM DO SELETOR.
   O índice também é o que o link direto usa (#8sw, #6sw, #nano, #micro), então
   reordenar troca o destino de links já publicados. Modelo novo vai no FIM.

   ----------------------------------------------------------------------------
   A PÁGINA ROLA como uma leitura normal, e cada troca de vista volta ao topo.
   Quem troca o que está em cena é a navegação: a cápsula de MODELOS em cima e a
   barra de baixo (HOME · INFO · IN/OUT · SHOP no modelo; o modelo · APPS ·
   DOWNLOADS · MANUAL nas vistas de recursos), e cada item é um painel.

   ONDE CADA TEXTO DESTE ARQUIVO APARECE
     · `h1`, `shot` .......................... painel HOME (a lista de modelos)
       (`lead` não aparece mais em lugar nenhum: abria o painel INFO e saiu
        em 19/09/2026; fica no arquivo como descrição do modelo)
     · `specs` + banda `panel:'info'` ...... painel INFO
     · banda `panel:'conects'` ............. painel CONECTS (IN/OUT): o título
                                              em duas linhas (`title` + `hot`),
                                              o lead (`body`), a foto traseira
                                              (`img`, `size` = largura×altura do
                                              arquivo) e `silk`, as etiquetas do
                                              chassi em cima de cada conector:
                                              [nome, % da largura da foto],
                                              medidas na própria foto; `floor`
                                              = % da altura da foto em que o
                                              chassi termina (dali saem a
                                              sombra no chão e os fios das
                                              etiquetas)
     · `ports` (chaves de `ports`) ......... painel CONECTS, o painel de
                                              conexões abaixo da foto
     · `buy` (compartilhado) ............... painel COMPRAR

   MODELO SEM FOTO  ->  `shot: null`
   O main.js troca a foto por um MAPA DE FOOTSWITCHES daquele modelo (desenhado
   a partir de `switches`), que já entrega o fato principal — quantos pés o
   aparelho tem — enquanto a fotografia não existe. Não é caixa de erro: é
   informação verdadeira num formato provisório.

   MODELO SEM BANDA  ->  o painel correspondente cai no texto de espera. A
   banda exige foto: sem arquivo, ela vira meia tela vazia. A BANDA É ROTULADA
   PELO CAMPO `panel`, e não pela posição no array — é ele que decide se o
   texto vai para INFO ou para CONECTS.

   ----------------------------------------------------------------------------
   DE ONDE VÊM OS NÚMEROS
   Do firmware, não do marketing:
     · 10 bancos (A..J) x 6 presets .......... BANK_MEMORY_LETTERS / _PRESETS
     · alcance do pé por banco ............... boardPresetCount() — as placas de
       4 footswitches chegam a 4 presets por letra, não 6, então MICRO diz 40 e
       não 60. Vender 60 numa MICRO seria vender um número que o pé não alcança.
     · 480x320 ............................... DISPLAY_480x320, família BFMIDI-3
     · rótulos do painel ..................... silkscreen real das fotos
   Mudou o firmware? Este arquivo é o espelho — corrija aqui também.
   ========================================================================== */

window.BF_CONTENT = (function () {
  'use strict';

  /* Os 9 comportamentos de footswitch do modo LIVE. Lista compartilhada: é a
     mesma em todos os modelos, porque quem a define é o firmware, não a placa. */
  var LIVE_MODES = 'Stomp, macros, momentâneo, tap tempo, spin, rampa, ' +
                   'envio único, steps e control.';

  function specSwitches(n, note) {
    return { value: String(n), label: 'Footswitches', note: note };
  }
  function specPresets(perBank) {
    return {
      value: String(perBank * 10),
      label: 'Presets ao alcance do pé',
      note: '10 bancos, de A a J, com ' + perBank + ' presets cada.'
    };
  }
  var SPEC_SCREEN = {
    value: '480×320',
    label: 'Tela colorida',
    note: 'Fundo por imagem, ícone e cor próprios em cada footswitch.'
  };
  var SPEC_SCREEN_35 = {
    value: '3,5″',
    label: 'Tela colorida',
    note: 'Fundo por imagem, ícone e cor próprios em cada footswitch.'
  };
  var SPEC_MODES = {
    value: '9',
    label: 'Comportamentos em LIVE',
    note: LIVE_MODES
  };

  return {
    ui: {
      header: 'CONTROLADORAS MIDI DE PALCO',
      headerLink: 'Conexões',
      collection: 'MODELOS',
      overview: 'Visão geral',
      buy: 'Comprar',
      footerEnd: 'Controladoras MIDI',
      /* A HOME (13/11/2026): o que a controladora faz, numa frase, mais o
         preço do modelo à vista e dois caminhos. O preço e o nome do modelo
         saem do próprio modelo (`price`, `tab`). */
      pitch: {
        line: 'Controladora MIDI de palco com tela colorida e anel de LED em cada footswitch.',
        details: 'Ver recursos',
        buy: 'Comprar {model}'
      },
      /* O MENU (out/2026). Três níveis, cada um com um papel só:
           1 `main`  o menu principal: as seções do site, sempre as mesmas,
                     mais o botão `buy`. No computador fica no topo; no
                     celular vira a barra fixa de baixo, com o nome `short`;
           2 os modelos (`models`), só nas telas de controladora, com o
             `note` de cada modelo e o atalho `compare`;
           3 as seções do modelo (`sections`): `overview` + os itens de
             `sub` que não têm `menu: false`, dentro da página.
         `view` é a vista que o item abre; sem `view`, ele abre a visão
         geral do modelo aberto. O Comprar leva à compra do modelo aberto
         ou, fora de um modelo, à página com os quatro (`store`). */
      nav: {
        label: 'Menu principal',
        brand: 'BFMIDI, página inicial',
        /* `view` é a vista que o item abre. `bar: false` tira o item da
           barra de baixo do celular (cinco itens cabem; seis não). */
        main: [
          { key: 'inicio', label: 'Início',       short: 'Início',  view: 'inicio' },
          { key: 'ctrl', label: 'Controladoras', short: 'Modelos', view: 'controladoras' },
          { key: 'apps', label: 'Apps',          short: 'Apps',    view: 'apps' },
          /* `href` = página própria fora da vitrine (o Editor de Setlist,
             setlist/): link comum, sem vista e sem item aceso. */
          { key: 'setlist', label: 'Setlist',    short: 'Setlist', href: 'setlist/', bar: false },
          { key: 'sup',  label: 'Suporte',       short: 'Suporte', view: 'downloads' }
        ],
        buy: 'Comprar',
        models: 'Modelos BFMIDI',
        compare: 'Comparar',
        sections: 'Seções do modelo'
      },
      /* O cartão de PRÓXIMO PASSO no fim do INFO e do IN/OUT. `view` é a
         chave do painel de destino (o botão leva ao #<modelo>/<view>). O
         INFO fecha com [conects, comprar]; o IN/OUT, com [apps, comprar]. */
      next: {
        kicker:  'Próximo passo',
        conects: { label: 'Ver as conexões', view: 'conects' },
        comprar: { label: 'Comprar',         view: 'comprar' },
        apps:    { label: 'Baixar o editor', view: 'apps' }
      }
    },
    /* Painel INFO. `head` é o cabeçalho (o micro-rótulo "Informações" e o
       nome do modelo vêm de `sub` e de `models`); `{w}`/`{h}` são as medidas
       de `dimensions` do modelo, `{n}` os footswitches (`switches`) e `{tela}`
       o número do cartão de tela (`specs[2].value`): o lead diz o que
       diferencia um modelo do outro. `leadNoDims` vale para modelo sem medidas.
       `dims` são as cotas da foto: `value` é a etiqueta desenhada e `label`
       a frase que o leitor de tela ouve no lugar do desenho. A foto é vista
       de cima, então a segunda medida é a PROFUNDIDADE, e não a altura. */
    infoCards: {
      head: {
        title: 'Recursos',
        hot: '',
        lead: '{n}\u00a0footswitches com anel de LED próprio e tela colorida de {tela}, num corpo de {w}\u00a0×\u00a0{h}\u00a0cm.',
        leadNoDims: '{n}\u00a0footswitches com anel de LED próprio e tela colorida de {tela}.'
      },
      dims: {
        value: '{v}\u00a0cm',
        label: 'Medidas da {model} vista de cima: {w} cm de largura por {h} cm de profundidade.'
      },
      switches: { description: '' },
      presets: { description: '' },
      screen: { title: 'Nome e ícone de cada efeito.' },
      live: { title: 'Escolhidos em cada footswitch.' },
      leds: {
        title: 'Anéis de LED independentes',
        description: 'Cada footswitch tem anel de LED próprio, com cor de ligado e de desligado configurável.'
      }
    },
    /* O painel de conexões (IN/OUT). Uma entrada por porta; cada modelo lista
       em `ports` as chaves que tem, NA ORDEM em que devem aparecer (saídas
       MIDI, USB, sem fio, entradas). Modelo sem `ports` não mostra o painel.

       `img`   miniatura da porta: assets/<img>.webp, 240×240 com fundo
               transparente — o CONECTOR recortado da arte de 18/09/2026
               (assets/port-*.webp, 480×477), sem a moldura azul e sem a
               legenda impressa, que no painel ficava ilegível. A imagem é
               decorativa (alt vazio): o nome vem em texto (`name`).
               Bluetooth e Wi-Fi não têm conector, e as duas entradas usam o
               mesmo P10 da saída TRS; nas quatro o painel desenha um glifo
               de traço no lugar (CX_GLYPH no main.js), e o `img` delas
               aponta para a arte de origem só para o build validar.
       `label` o nome completo da porta, como está na arte.
       `tag`   a etiqueta branca, como a serigrafia do chassi. Um modelo cujo
               chassi imprima outro nome troca só o dele, na banda de
               conexões (`portTags`). (A 6SW+ antiga imprimia SW1/2; o chassi
               de nov/2026 imprime 2SW, como as outras, e hoje nenhum usa.)
       `name`  o nome em texto; `role` o que a porta faz, numa frase.
       `group` a família no painel. Portas vizinhas com o mesmo `group`
               ficam sob a mesma etiqueta ("Saídas MIDI", "USB"…).
               `groupOne` é o mesmo nome no singular, para quando o modelo
               tem uma porta só daquela família (a TRS sem a DIN5). */
    ports: {
      din5:      { img: 'port-din5-240',        label: 'MIDI OUT (DIN5)',
                   tag: 'DIN5',   name: 'MIDI OUT',        group: 'Saídas MIDI', groupOne: 'Saída MIDI',
                   role: 'MIDI clássico, no cabo de 5 pinos.' },
      trs:       { img: 'port-trs-240',         label: 'MIDI OUT (TRS-A)',
                   tag: 'TRS',    name: 'MIDI OUT TRS',    group: 'Saídas MIDI', groupOne: 'Saída MIDI',
                   role: 'MIDI por cabo P10 TRS, tipo A.' },
      usbDevice: { img: 'port-usb-device-240',  label: 'USB MIDI DEVICE',
                   tag: 'DEVICE', name: 'USB MIDI DEVICE', group: 'USB',
                   role: 'MIDI por USB, com o computador.' },
      usbHost:   { img: 'port-usb-host-240',    label: 'USB HOST',
                   tag: 'HOST',   name: 'USB HOST',        group: 'USB',
                   role: 'Liga TONEX ONE, GP-5, Nano Cortex e outros pedais USB, sem computador.' },
      bluetooth: { img: 'port-bluetooth',       label: 'Conexão Bluetooth MIDI — BLE (MIDI wireless)',
                   tag: 'BLE',    name: 'Bluetooth MIDI',  group: 'Sem fio',
                   role: 'MIDI sem fio, por Bluetooth LE.' },
      wifi:      { img: 'port-wifi',            label: 'Conexão Wi-Fi para o app',
                   tag: 'WI-FI',  name: 'Wi-Fi',           group: 'Sem fio',
                   role: 'Conecta o app e o editor, sem cabo.' },
      dualSw:    { img: 'port-dual-switch',     label: 'Entrada Dual Switch — P10 TRS',
                   tag: '2SW',    name: 'Dual Switch',     group: 'Entradas',
                   role: 'Dois footswitches externos, P10 TRS.' },
      exp:       { img: 'port-expression',      label: 'Entrada Pedal de Expressão — P10 TRS',
                   tag: 'EXP',    name: 'Expressão',       group: 'Entradas',
                   role: 'Pedal de expressão, P10 TRS.' }
    },

    models: [
      /* ---------------------------------------------------------------- 8SW+ */
      {
        hash: '8sw',
        tab: '8SW+',
        /* O diferencial do modelo em duas partes, na faixa de modelos, na
           Comparar e na Comprar: o nome sozinho não diz a diferença. No
           celular só a primeira parte aparece. */
        note: ['8 foots', 'tela 3,5″'],
        id: 'BFMIDI 8SW+',
        h1: ['BFMIDI', '8SW+'],
        lead: 'MIDI DIN5, TRS e USB. Entradas para expressão e footswitches externos.',
        cta: 'Ver detalhes',
        shot: '8sw-hero-front',
        shotAlt: 'BFMIDI 8SW+ visto de frente: oito footswitches, LIVE MODE e GLOBAL SWITCH, ' +
                 'tela colorida com amplificador e o anel azul do footswitch 1 aceso.',
        ports: ['din5', 'trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi', 'dualSw', 'exp'],
        switches: 8,
        /* Preço da loja online, em reais (05/11/2026). O main.js formata
           como a loja mostra (R$ 1.049,00) no painel Comprar, na página
           Comprar e na Comparar. Mudou na loja, mude aqui. */
        price: 1049,
        dimensions: { width: 18, height: 14 },
        specs: [
          specSwitches(8, '6 de presets, LIVE MODE e GLOBAL SWITCH.'),
          specPresets(6),
          SPEC_SCREEN_35,
          SPEC_MODES
        ],
        buy: {
          hideDetails: true,
          primary: {
            label: 'Comprar 8SW+',
            href: 'https://loja.bffx.com.br/produtos/bfmidi-s3-8sw-417n6'
          },
          waitlist: {
            text: 'Caso esteja esgotado, fale com o Branco para entrar no grupo de espera do próximo lote.',
            label: 'Chamar no WhatsApp',
            href: 'https://wa.me/5516992274195?text=Ol%C3%A1%20Branco%21%20Quero%20entrar%20no%20grupo%20de%20espera%20do%20pr%C3%B3ximo%20lote%20da%20BFMIDI%208SW%2B.'
          }
        },
        bands: [
          {
            panel: 'info',
            img: '8sw-top',
            alt: 'BFMIDI 8SW+ vista de cima com os anéis de LED acesos em cores ' +
                 'diferentes e a tela mostrando seis ícones de efeito.',
            title: 'Anéis de LED independentes',
            body: 'Cada footswitch tem anel de LED próprio, com cor de ligado e de desligado configurável.',
            list: [
              'Anel independente por footswitch',
              'Cor de ligado e desligado definidas por você',
              'A tela repete a mesma cor no ícone do efeito'
            ]
          },
          {
            panel: 'conects',
            img: '8sw-rear',
            size: [1200, 644],
            floor: 90.7,
            alt: 'Painel traseiro da BFMIDI 8SW+ com as entradas e saídas ' +
                 'identificadas: DEVICE, 2SW, EXP, DIN5, TRS, HOST e 9V.',
            title: 'Conexões',
            body: 'MIDI por DIN5, TRS e USB ao mesmo tempo. A porta HOST controla pedais USB sem computador.',
            silk: [['DEVICE', 21.4], ['2SW', 31.3], ['EXP', 40.8], ['DIN5', 52],
                   ['TRS', 63.6], ['HOST', 75], ['9V', 86]]
          }
        ]
      },

      /* ---------------------------------------------------------------- 6SW+ */
      {
        hash: '6sw',
        tab: '6SW+',
        /* Fotos novas em 05/11/2026 (pedido do dono): o chassi atual tem os
           seis footswitches em duas fileiras de três, com a tela à esquerda,
           e imprime 2SW (não mais SW1/2) na entrada dos footswitches
           externos. */
        note: ['6 alongada', 'tela 3,5″'],
        id: 'BFMIDI 6SW+',
        h1: ['BFMIDI', '6SW+'],
        lead: 'Seis footswitches, tela colorida e acesso ao modo LIVE.',
        cta: 'Ver detalhes',
        shot: '6sw-hero',
        shotAlt: 'BFMIDI 6SW+ vista de cima: seis footswitches em duas fileiras de ' +
                 'três, anel azul aceso no footswitch 1, tela colorida à esquerda ' +
                 'com um amplificador num estúdio, e as conexões DEVICE, TRS, HOST, ' +
                 'EXP, 2SW e 9V na borda de cima.',
        /* O que a foto mostra na borda de cima: DEVICE, TRS, HOST, EXP e 2SW
           (mais o 9V). Sem DIN5, como a NANO+. */
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi', 'dualSw', 'exp'],
        switches: 6,
        price: 939,
        dimensions: { width: 26, height: 9 },
        specs: [
          specSwitches(6, 'Seis footswitches para presets, com acesso ao modo LIVE.'),
          specPresets(6),
          SPEC_SCREEN_35,
          SPEC_MODES
        ],
        buy: {
          hideDetails: true,
          /* Na loja desde 06/11/2026 (pedido do dono). */
          primary: {
            label: 'Comprar 6SW+',
            href: 'https://loja.bffx.com.br/produtos/bfmidi-3-6sw-1vsgf'
          },
          waitlist: {
            text: 'Caso esteja esgotado, fale com o Branco para entrar no grupo de espera do próximo lote.',
            label: 'Chamar no WhatsApp',
            href: 'https://wa.me/5516992274195?text=Ol%C3%A1%20Branco%21%20Quero%20entrar%20no%20grupo%20de%20espera%20do%20pr%C3%B3ximo%20lote%20da%20BFMIDI%206SW%2B.'
          }
        },
        /* A banda de INFO tem a vista de cima com os anéis acesos (como a
           8SW+ e a NANO+); a de CONEXÕES tem a foto traseira. */
        bands: [
          {
            panel: 'info',
            img: '6sw-top',
            alt: 'BFMIDI 6SW+ vista de cima com os seis anéis de LED acesos em ' +
                 'cores diferentes e a tela mostrando o preset MODERN AMBIENT com ' +
                 'ícones e pedais de efeito.',
            title: 'Recursos da 6SW+',
            body: 'Seis footswitches em duas fileiras e a tela da 8SW+ ao lado. LIVE MODE: footswitches 1 e 2 juntos.',
            list: [
              'Seis footswitches com anel de LED próprio',
              'LIVE MODE pisando os footswitches 1 e 2 juntos',
              'Mesmo editor, mesmos presets, mesma memória'
            ]
          },
          {
            panel: 'conects',
            img: '6sw-rear',
            size: [1600, 535],
            floor: 98.3,
            alt: 'Painel traseiro da BFMIDI 6SW+ com as conexões identificadas: ' +
                 '9V, 2SW, EXP, USB HOST, TRS e USB DEVICE.',
            title: 'Conexões',
            body: 'MIDI por TRS e USB. A porta HOST controla pedais USB sem computador.',
            /* Medidas na foto traseira de 05/11/2026 (centro de cada conector,
               em % da largura). O chassi novo imprime 2SW, como as outras,
               então o `portTags` com SW1/2 saiu. */
            silk: [['9V', 14.1], ['2SW', 19.7], ['EXP', 25.7], ['HOST', 43.9],
                   ['TRS', 70.7], ['DEVICE', 82.4]]
          }
        ]
      },

      /* --------------------------------------------------------------- NANO+ */
      {
        hash: 'nano',
        tab: 'NANO+',
        note: ['6 compacta', 'tela 3,5″'],
        id: 'BFMIDI NANO+',
        h1: ['BFMIDI', 'NANO+'],
        lead: 'Seis footswitches e tela colorida em formato compacto.',
        cta: 'Ver detalhes',
        shot: 'nano-hero',
        shotAlt: 'BFMIDI NANO+ vista de frente: seis footswitches, tela colorida ' +
                 'com o preset CLASSIC ROCK e anel azul aceso no footswitch 1.',
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi', 'dualSw', 'exp'],
        switches: 6,
        price: 899,
        dimensions: { width: 18, height: 11 },
        specs: [
          specSwitches(6, 'Os mesmos seis presets por banco, num corpo bem menor.'),
          specPresets(6),
          SPEC_SCREEN_35,
          SPEC_MODES
        ],
        buy: {
          hideDetails: true,
          primary: {
            label: 'Comprar NANO+',
            href: 'https://loja.bffx.com.br/produtos/bfmidi-s3-nano-1o1uu'
          },
          waitlist: {
            text: 'Caso esteja esgotado, fale com o Branco para entrar no grupo de espera do próximo lote.',
            label: 'Chamar no WhatsApp',
            href: 'https://wa.me/5516992274195?text=Ol%C3%A1%20Branco%21%20Quero%20entrar%20no%20grupo%20de%20espera%20do%20pr%C3%B3ximo%20lote%20da%20BFMIDI%20NANO%2B.'
          }
        },
        bands: [
          {
            panel: 'info',
            img: 'nano-top',
            alt: 'BFMIDI NANO+ vista de cima com os seis anéis de LED acesos em ' +
                 'cores diferentes e a tela mostrando ícones de efeito.',
            title: 'Recursos da NANO+',
            body: 'Os mesmos presets, tela e comportamentos da 8SW+, em corpo compacto.',
            list: [
              'Seis footswitches com anel de LED próprio',
              'Mesma tela colorida da 8SW+',
              'Mesmo editor, mesmos presets, mesma memória'
            ]
          },
          {
            panel: 'conects',
            img: 'nano-gallery-6',
            size: [1600, 563],
            floor: 96.2,
            alt: 'Painel traseiro da BFMIDI NANO+ com as entradas e saídas ' +
                 'identificadas: EXP, 2SW, DEVICE, 9V, HOST e TRS.',
            title: 'Conexões',
            body: 'MIDI por TRS e USB. A porta HOST controla pedais USB sem computador.',
            silk: [['TRS', 20.8], ['HOST', 31], ['9V', 41], ['DEVICE', 61.3],
                   ['2SW', 70.5], ['EXP', 79]]
          }
        ]
      },

      /* ------------------------------------------------------------ MICRO S3 */
      /* Era "BFMIDI MICRO" até 05/11/2026, quando a MICRO passou a ser a
         MICRO S3 (pedido do dono): chassi novo, 12 × 11 cm, a tela de 3,5″
         da NANO+ (a placa BFMIDI-S3 MICRO usa o mesmo painel 480×320 no
         firmware, e a foto mostra a tela inteira) e as portas na ordem 9V,
         HOST, DEVICE, TRS. O `hash` continua 'micro': os links já
         publicados (#micro, #micro/info…) seguem valendo. */
      {
        hash: 'micro',
        tab: 'MICRO S3',
        note: ['4 foots', 'tela 3,5″'],
        id: 'BFMIDI MICRO S3',
        h1: ['BFMIDI', 'MICRO S3'],
        lead: 'Quatro footswitches e 40 presets ao alcance do pé.',
        cta: 'Ver detalhes',
        shot: 'micro-hero',
        shotAlt: 'BFMIDI MICRO S3 vista de cima: quatro footswitches, anel azul aceso ' +
                 'no footswitch 1, tela colorida com um amplificador e o preset ' +
                 'CLASSIC ROCK, e as portas 9V, HOST, DEVICE e TRS no topo.',
        /* O que a foto mostra no topo: HOST, DEVICE e TRS (mais o 9V). Sem
           DIN5, e sem entrada de expressão ou dual switch. */
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi'],
        switches: 4,
        price: 649,
        dimensions: { width: 12, height: 11 },
        specs: [
          specSwitches(4, 'Quatro footswitches, para quem conta cada centímetro da placa.'),
          /* 4 por banco, e não 6: nas placas de quatro footswitches o pé alcança
             quatro presets por letra. Ver boardPresetCount() no firmware. */
          specPresets(4),
          SPEC_SCREEN_35,
          SPEC_MODES
        ],
        buy: {
          hideDetails: true,
          primary: {
            label: 'Comprar MICRO S3',
            href: 'https://loja.bffx.com.br/produtos/bfmidi-3-micro-qdul0'
          },
          waitlist: {
            text: 'Caso esteja esgotado, fale com o Branco para entrar no grupo de espera do próximo lote.',
            label: 'Chamar no WhatsApp',
            href: 'https://wa.me/5516992274195?text=Ol%C3%A1%20Branco%21%20Quero%20entrar%20no%20grupo%20de%20espera%20do%20pr%C3%B3ximo%20lote%20da%20BFMIDI%20MICRO%20S3.'
          }
        },
        /* A banda de INFO não traz `img` e cai na foto principal (main.js).
           A de CONEXÕES também usa a foto de cima, enquanto não existe uma
           foto traseira da MICRO S3: a traseira antiga (micro-rear) é do
           chassi anterior, com as portas em outra ordem. Sem `silk`: as
           etiquetas do chassi já estão impressas no topo da foto, e as do
           site desceriam até a borda de baixo, longe das portas. */
        bands: [
          {
            panel: 'info',
            title: 'Recursos da MICRO S3',
            body: 'Quatro footswitches, tela colorida e os nove comportamentos de LIVE. LIVE MODE: footswitches 1 e 3 juntos.',
            list: [
              'Quatro footswitches com anel de LED próprio',
              'LIVE MODE pisando os footswitches 1 e 3 juntos',
              'Mesmo editor, mesmos presets, mesma memória'
            ]
          },
          {
            panel: 'conects',
            img: 'micro-hero',
            size: [1494, 1398],
            floor: 99.8,
            alt: 'BFMIDI MICRO S3 vista de cima, com as conexões identificadas no ' +
                 'topo do chassi: 9V, HOST, DEVICE e TRS.',
            title: 'Conexões',
            body: 'MIDI por TRS e USB. A porta HOST controla pedais USB sem computador. Portas no topo.'
          }
        ]
      }
    ],

    /* ------------------------------------------------------- AS OPÇÕES ----
       A segunda cápsula, embaixo da de modelos. A ORDEM É A ORDEM DAS ABAS, e `key` é ao
       mesmo tempo o id do painel (`#panel-<key>`) e o pedaço do link direto
       (`#8sw/info`). Renomear uma chave quebra links já publicados.

       `eyebrow` é o micro-rótulo impresso no topo do painel — ele existe para
       o painel se identificar sozinho quando a aba já rolou para longe do
       olho, e por isso é uma palavra por extenso, não a sigla da aba. */
    sub: {
      items: [
        { key: 'info',    label: 'Recursos',       eyebrow: 'Informações' },
        { key: 'conects', label: 'Conexões',       eyebrow: 'Conexões' },
        /* Sem aba própria: quem chega aqui é o Comprar do menu principal. */
        { key: 'comprar', label: 'Preço e compra', eyebrow: 'Comprar', menu: false }
      ]
    },

    /* RECURSOS: Apps, Suporte (a vista `downloads`) e Manual. Os dois
       primeiros estão no menu principal (`ui.nav.main`); o Manual não tem
       item próprio — o cartão dele está no Suporte, e #<modelo>/manual
       continua abrindo, para links antigos. (O antigo painel "Sistema
       BFMiDi" saiu em 24/09/2026: repetia os Apps, e o link
       #<modelo>/software abre os Apps.) */
    resources: {
      items: [
        { key: 'apps', label: 'Apps', eyebrow: 'Apps', title: 'BFMiDi Editor' },
        /* PAINEL SUPORTE (#8sw/downloads — a chave continua `downloads`
           para os links antigos valerem). O título sai em duas linhas —
           `head.title` em branco, `head.hot` em laranja. Os cartões, NA
           ORDEM: o atualizador (`links`, key 'updater'), o manual (o link
           do item `manual` abaixo), o Backup View (key 'backup'), o Editor
           de Setlist (key 'setlist'), o Monitor MIDI (key 'monitor') e o
           Gerador de Frequência (key 'freq'). O cartão do Editor saiu em
           out/2026: ele só levava de volta para Apps, que agora está no
           menu principal. Com número ímpar de cartões, o primeiro ocupa a
           fileira inteira (css/downloads.css).
           `kicker` é o micro-rótulo de cada cartão. A Central
           de downloads (key 'central') fica fora dos cartões: a seção Apps
           do site já cumpre esse papel. `newTabShort`/`here` dizem, à vista,
           se o cartão abre outra aba ou fica no site (`newTab`, a frase
           inteira, vai para o leitor de tela); `goLabel` é o botão do
           cartão que traz para cá a partir do painel Manual. */
        { key: 'downloads', label: 'Suporte', eyebrow: 'Suporte', title: 'Suporte e downloads',
          head: { title: 'Suporte e', hot: 'downloads.' },
          lead: 'Atualizar a controladora, o manual e as ferramentas da sua BFMIDI.',
          newTab: 'Abre em nova aba',
          newTabShort: 'Nova aba',
          here: 'Neste site',
          goLabel: 'Ver o suporte',
          links: [
            { key: 'central', kicker: 'Aplicativos', title: 'Central de downloads', description: 'Escolha o aplicativo compatível com o seu dispositivo.', label: 'Abrir downloads', href: 'https://bffx-updates.github.io/Download_Apps/' },
            { key: 'updater', kicker: 'Firmware', title: 'Atualizador BFMIDI', description: 'Consulte as instruções e atualize o firmware pelo navegador.', label: 'Abrir atualizador', href: 'https://bffx-updates.github.io/Update_BFMiDi_v16/' },
            /* Canal do YouTube com os vídeos tutoriais (07/12/2026). */
            { key: 'youtube', kicker: 'Vídeos', title: 'Tutoriais no YouTube', description: 'Vídeos passo a passo: primeiros passos, atualização, modo LIVE e os pedais.', label: 'Abrir canal', href: 'https://www.youtube.com/@BFXTECH-c2z' },
            { key: 'backup', kicker: 'Ferramenta', title: 'Backup View', description: 'Abra um backup BFMiDi: presets e conflitos, configuração da controladora, saúde e últimas mudanças.', label: 'Abrir Backup View', href: 'backup-view/index.html' },
            /* EDITOR DE SETLIST (PLANO_SETLIST_SITE.md). A página (setlist/) é
               GERADA por `node webApp/build_setlist_site.mjs` — não edite lá. */
            { key: 'setlist', kicker: 'Ferramenta', title: 'Editor de Setlist', description: 'Monte suas músicas e setlists do modo palco no navegador e leve para o app por um arquivo.', label: 'Abrir editor', href: 'setlist/index.html' },
            /* A página mora só aqui (monitor-midi/). A lista de pedais dela,
               pedal_data.js, sai de `node Site/scripts/monitor_pedals.mjs`. */
            { key: 'monitor', kicker: 'Ferramenta', title: 'Monitor MIDI', description: 'Veja em tempo real o MIDI que chega pelo USB, com o nome de cada CC e PC do seu pedal.', label: 'Abrir Monitor MIDI', href: 'monitor-midi/index.html' },
            /* Repo próprio (bffx-updates/Gerador_Frequencia); a fonte é a
               pasta GERADOR DE FREQUENCIA/ na raiz do projeto. */
            { key: 'freq', kicker: 'Ferramenta', title: 'Gerador de Frequência', description: 'Tom senoidal com as notas das cordas da guitarra, para testar afinadores. Dá para desafinar em cents.', label: 'Abrir gerador', href: 'https://bffx-updates.github.io/Gerador_Frequencia/' }
          ] },
        /* PAINEL MANUAL (#8sw/manual): mesmo desenho do de Downloads. Os
           `links` viram cartões e `related` acrescenta cartões internos para
           outros painéis desta lista (pela `key`). */
        { key: 'manual', label: 'Manual', eyebrow: 'Manual', title: 'Manual BFMIDI',
          head: { title: 'Manual', hot: 'da BFMIDI.' },
          lead: 'Consulte as instruções de configuração e uso da controladora.',
          related: ['downloads'],
          links: [
            { key: 'manual', kicker: 'Documentação', title: 'Manual online', description: 'Consulte os recursos, os modos de operação e as conexões.', label: 'Abrir manual', href: 'https://bffx-updates.github.io/MANUAL_USER/' }
          ] }
      ]
    },

    /* PÁGINA COMPARAR (#<modelo>/comparar, out/2026): os quatro modelos
       numa tabela, montada SÓ com os dados que eles já têm aqui. Cada
       linha de `rows` lê um campo do modelo: `field` ('switches' ou
       'dimensions'), `spec` (o `value` da ficha com aquele `label`) ou
       `port` (a porta está na lista `ports` do modelo: ✓ ou —). */
    compare: {
      eyebrow: 'Comparar modelos',
      kicker: 'Comparar',
      title: 'Qual BFMIDI',
      hot: 'é a sua?',
      lead: 'As quatro lado a lado. Toque no nome de uma para ver tudo sobre ela.',
      feature: 'Recurso',
      actions: 'Ações',
      yes: 'Sim',
      no: 'Não',
      details: 'Detalhes',
      buy: 'Comprar',
      newTab: 'abre em nova aba',
      rows: [
        { group: 'Controladora', items: [
          { label: 'Footswitches',             field: 'switches' },
          { label: 'Presets ao alcance do pé', spec: 'Presets ao alcance do pé' },
          { label: 'Tela colorida',            spec: 'Tela colorida' },
          { label: 'Tamanho',                  field: 'dimensions' },
          { label: 'Preço',                    field: 'price' }
        ] },
        { group: 'Saídas MIDI', items: [
          { label: 'DIN5 (5 pinos)', port: 'din5' },
          { label: 'TRS (P10)',      port: 'trs' }
        ] },
        { group: 'USB e sem fio', items: [
          { label: 'USB DEVICE',     port: 'usbDevice' },
          { label: 'USB HOST',       port: 'usbHost' },
          { label: 'Bluetooth MIDI', port: 'bluetooth' },
          { label: 'Wi-Fi',          port: 'wifi' }
        ] },
        { group: 'Entradas', items: [
          { label: 'Pedal de expressão',    port: 'exp' },
          { label: 'Footswitches externos', port: 'dualSw' }
        ] }
      ]
    },

    /* PÁGINA COMPRAR (#<modelo>/loja, out/2026): os quatro lado a lado.
       Abre quando o Comprar do menu é tocado FORA de um modelo (Apps,
       Suporte, Comparar); dentro de um modelo ele leva ao painel de
       compra daquele modelo. Os botões usam o `buy` de cada modelo. */
    store: {
      eyebrow: 'Comprar',
      kicker: 'Comprar',
      title: 'Escolha a sua',
      hot: 'BFMIDI.',
      lead: 'As quatro estão na loja online da BFFX (loja.bffx.com.br).',
      details: 'Ver detalhes',
      wait: 'Esgotou? Grupo de espera no WhatsApp',
      compare: 'Não sabe qual? Compare os quatro modelos',
      newTab: 'abre em nova aba'
    },

    /* Texto do estado provisório. Fica aqui, e não no main.js, porque é copy. */
    pending: {
      shot:  'Fotografia em produção',
      bands: 'As fotos de detalhe deste modelo estão em produção. ' +
             'A ficha ao lado já é a definitiva.',
      /* PREENCHER quando a traseira da 6SW+ e da MICRO estiver confirmada:
         basta acrescentar ao modelo uma banda com `panel: 'conects'`, e este
         texto some sozinho. Enquanto isso, o painel não inventa conexão que
         não foi conferida no aparelho. */
      conects: 'A ficha de conexões deste modelo está em confirmação. ' +
               'Fale com a BFFX que a gente responde com o painel completo.'
    },

    /* Bloco do editor — igual para todos os modelos, e por isso vive fora da
       lista. Aparece no fim do painel CONECTS: conectar ao editor é a última
       conexão da lista, e é a que diferencia o aparelho. */

    /* ----------------------------------------------------------- COMPRAR ----
       PREENCHER: `price` e os dois `href`. Eles nascem em '#' de propósito —
       um link falso que parece real é pior que um placeholder visível. Troque
       por link de loja, WhatsApp ou e-mail e nada mais precisa mudar.

       Os itens de `list` são fatos do produto (firmware e editor), não
       promessa comercial: só entre aqui o que a BFFX consegue cumprir. */
    buy: {
      unavailable: 'O canal de contato estará disponível em breve.',
      price: 'Sob consulta',
      lead: 'Fale direto com a BFFX: a gente confirma preço, prazo e a versão ' +
            'certa para o seu setup antes de fechar.',
      list: [
        'Editor no navegador, sem instalar nada e sem assinatura',
        'Atualização de firmware pelo próprio navegador',
        'Presets de fábrica já gravados, prontos para tocar'
      ],
      primary: { label: 'Falar com a BFFX', href: '#' },
      ghost:   { label: 'Abrir o manual',   href: 'https://bffx-updates.github.io/MANUAL_USER/' },

      /* Textos do painel SHOP redesenhado (24/09/2026). Nenhum é oferta:
         `storeNote` acompanha o endereço da loja, que o main.js tira do
         próprio `primary.href` (trocou o link, o endereço acompanha);
         `soon` é a ficha do botão sem loja (href '#'); `waitKicker`
         separa o bloco do WhatsApp; `newTab` é o aviso, para leitor de
         tela, do link que abre outra aba. `portTags` é o nome CURTO de
         cada conexão, como na serigrafia do chassi — a descrição longa
         continua em `ports` e vai para o leitor de tela. */
      priceLabel: 'Preço',
      storeNote: 'Loja online da BFFX',
      soon: 'Em breve',
      waitKicker: 'Grupo de espera',
      waitShort: 'Esgotado? Entre no grupo de espera pelo WhatsApp',
      /* Compatibilidade (13/11/2026): fato do produto. Toda BFMIDI manda
         MIDI comum; o modo amigável do editor já traz os comandos com nome
         de 60 aparelhos (MATCH_MODE_BRANDS no webApp). Marca nova lá, nova
         aqui. */
      compat: {
        title: 'Funciona com o seu equipamento',
        text: 'Qualquer aparelho que recebe MIDI. Mais de 60 já vêm com os comandos nomeados no editor:',
        brands: ['Kemper', 'Valeton', 'IK Multimedia', 'Neural DSP', 'Line 6', 'Fractal',
                 'Strymon', 'Universal Audio', 'Boss', 'Zoom', 'Hotone', 'HeadRush',
                 'TC Electronic', 'Eventide', 'VTR']
      },
      newTab: 'abre em nova aba',
      portTags: {
        din5: 'DIN5',
        trs: 'TRS',
        usbDevice: 'USB DEVICE',
        usbHost: 'USB HOST',
        bluetooth: 'BLUETOOTH',
        wifi: 'WI-FI',
        dualSw: '2SW',
        exp: 'EXP'
      }
    }
  };
})();

/* ============================================================================
   PÁGINAS DO SITE (dez/2026): Início, Controladoras e rodapé
   ----------------------------------------------------------------------------
     home .......... a página Início (#inicio, e o endereço puro)
     news .......... as novidades (a ordem da lista é a ordem na tela)
     videos ........ os vídeos do canal (id do YouTube + título)
     lineup ........ a página Controladoras (#controladoras)
     footer ........ o rodapé em colunas

   IMAGENS: `img` é o nome do arquivo sem extensão, em assets/news/. A foto
   do destaque (`shot`) é uma das fotos de assets/. A miniatura de um vídeo é
   assets/news/yt-<id>.webp (o primeiro da lista também tem yt-<id>-lg.webp).
   O scripts/build.cjs confere se todas existem.
   ========================================================================== */
(function () {
  'use strict';
  var C = window.BF_CONTENT;
  if (!C) return;

  /* O mesmo endereço do cartão "Tutoriais no YouTube" do Suporte (canal
     UCSZ8PZ7sXfKy-hMmV-mxVYw). */
  var YT = 'https://www.youtube.com/@BFXTECH-c2z';
  var TIMELINE = 'https://bffx-updates.github.io/Update_BFMiDi_v16/timeline.html';
  var UPDATER = 'https://bffx-updates.github.io/Update_BFMiDi_v16/';

  /* PÁGINA INÍCIO. A abertura é um mosaico de quatro destaques: a novidade
     principal (o item de `news` com `feature: true`), o canal do YouTube,
     os aplicativos e o Rivus Board Planner. Embaixo: as outras novidades, as
     quatro controladoras, mais vídeos e a chamada final. */
  C.home = {
    eyebrow: 'Início',
    h1: 'BFMIDI — Controladoras MIDI de palco',
    /* O título diz o PRODUTO (quem chega de um anúncio ou do YouTube não
       conhece a marca); as novidades vêm logo abaixo, no mosaico. */
    head: {
      title: 'Controladoras MIDI',
      hot: 'de palco.',
      lead: 'Quatro modelos, de 4 a 8 footswitches. Tela colorida de 3,5″, anel de LED em cada footswitch e o mesmo app.'
    },
    stageAlt: 'BFMIDI 8SW+ em 3D, com a tela acesa e os anéis de LED dos footswitches.',
    toLineup: 'Ver as controladoras',
    mosaic: 'Destaques',
    newTab: 'abre em nova aba',

    channel: {
      title: 'Canal BFX TECH',
      text: 'Tutoriais em português.',
      latest: 'Vídeo novo',
      watch: 'Assistir',
      go: 'Ver o canal',
      href: YT
    },
    apps: {
      title: 'BFMiDi Editor',
      text: 'Configuração pelo celular, tablet ou computador.',
      platforms: ['Navegador', 'Windows', 'Mac', 'iPhone e iPad', 'Android'],
      go: 'Baixar o app',
      alt: 'BFMiDi Editor aberto no computador e no celular.'
    },
    /* RIVUS BOARD PLANNER (pedido do dono, 08/dez/2026). O texto vem da
       descrição que o próprio site deles publica. A CONFIRMAR com o dono: a
       relação com a BFMIDI (se as controladoras estão no catálogo deles) e
       se o Rivus autoriza o nome e o link aqui. */
    rivus: {
      title: 'Rivus Board Planner',
      text: 'Monte o pedalboard na tela e meça os cabos antes de comprar.',
      go: 'Abrir o planner',
      href: 'https://www.rivusboardplanner.com/',
      site: 'rivusboardplanner.com',
      ext: 'Site externo',
      alt: 'Desenho de um pedalboard visto de cima, com uma controladora, três pedais e o comprimento de cada cabo.'
    },

    news:   { title: 'O que há de novo', more: 'Todas as versões', href: TIMELINE },
    lineup: { title: 'Controladoras', more: 'Comparar os quatro', see: 'Ver' },
    videos: { title: 'Mais no canal', more: 'Todos os vídeos', href: YT },
    /* A chamada para se inscrever no canal (o ?sub_confirmation=1 abre o
       YouTube já com a pergunta "Inscrever-se?"). */
    subscribe: { title: 'Inscreva-se', hot: 'no YouTube', pre: 'no canal', handle: '@BFXTECH-C2Z',
                 text: 'Tutoriais de BFMiDi na prática', cta: 'Inscrever-se', href: YT + '?sub_confirmation=1' },
    close:  { title: 'Escolha a sua', hot: 'BFMIDI.', primary: 'Comprar', secondary: 'Ver as controladoras' }
  };

  /* NOVIDADES. A primeira com `feature: true` vai para o destaque grande;
     as outras, para a grade (no máximo seis na tela). `actions` só vale no
     destaque; `href` faz o cartão da grade virar link. Datas no formato
     AAAA-MM-DD. O título do destaque diz o BENEFÍCIO; o número da versão
     fica na etiqueta (`tag`). */
  C.news = [
    { key: 'fw-16-5', feature: true, tag: 'Versão 16.5', date: '2026-12-07',
      title: 'O efeito liga e desliga sozinho na rampa',
      text: 'No modo RAMP, o efeito liga antes de a rampa subir e desliga no fim.',
      shot: '8sw-gallery-5',
      alt: 'BFMIDI 8SW+ vista em ângulo, com a tela acesa e os anéis de LED coloridos.',
      actions: [
        { label: 'Ver o que mudou', href: TIMELINE },
        { label: 'Atualizar a controladora', href: UPDATER }
      ] },
    { key: 'exp-repouso', tag: 'Versão 16.4', date: '2026-12-04',
      title: 'Repouso no pedal de expressão',
      text: 'Parou no calcanhar, o efeito desliga. Pisou, ele liga e já responde ao pedal.',
      href: TIMELINE, img: 'dez-exp', alt: 'Pedal de expressão: parado manda CC 10 com valor 0; pisado, 127.' },
    { key: 'stomp-timer', tag: 'Versão 16.4', date: '2026-12-04',
      title: 'Timer no STOMP',
      text: 'Ligou, ele volta sozinho para OFF em 0,25 a 3 segundos.',
      href: TIMELINE, img: 'dez-timer', alt: 'Relógio de 3 segundos voltando para OFF.' },
    { key: 'led-grupos', tag: 'Versão 16.3', date: '2026-12-04',
      title: 'Grupos de LED no SINGLE',
      text: 'Até 4 grupos por preset. Cada grupo deixa aceso o último footswitch tocado.',
      href: TIMELINE, img: 'dez-led', alt: 'Seis anéis de LED em dois grupos, um aceso em cada grupo.' },
    { key: 'minimalista', tag: 'Versão 15.21', date: '2026-11-24',
      title: 'Design minimalista na tela',
      text: 'Um bloco grande por footswitch na tela.',
      href: TIMELINE, img: 'minimalista', alt: 'Tela da controladora no design minimalista, com seis blocos.' }
  ];

  /* VÍDEOS do canal BFX TECH, do mais novo para o mais antigo (lista pública
     do canal em 08/dez/2026). A miniatura é assets/news/yt-<id>.webp. O
     primeiro vai para o destaque do canal; os quatro seguintes, para a
     fileira "Mais no canal". */
  C.videos = [
    { id: 'qKkGJ3Z4GpM', title: 'BFMiDi & Kemper Player' },
    { id: '0NwBlisag7U', title: 'Tonex One & BFMiDi' },
    { id: 'VJpmVTvvbzo', title: 'Tutorial 2 Pedais' },
    { id: '1b9tBJ_VoVo', title: 'Conhecendo o Aplicativo' },
    { id: 'dG6ewyOUkLs', title: 'O primeiro Preset' },
    { id: 'XqIWbzxSCW8', title: 'Primeiros Passos BFMiDi' },
    { id: 'CjsNmTN-05Q', title: 'Como atualizar a BFMiDi' },
    { id: 'bwP367JorXg', title: 'Modo LIVE da BFMiDi: os 12 modos de footswitch explicados' }
  ];

  /* PÁGINA CONTROLADORAS: os quatro modelos lado a lado, na escala real
     (a largura de cada foto sai de `dimensions.width`). O texto de cada
     coluna é o `lead` que o modelo já tem no content.js. */
  C.lineup = {
    eyebrow: 'Controladoras',
    head: {
      title: 'Quatro tamanhos,',
      hot: 'o mesmo controle.',
      lead: 'Todas têm tela colorida de 3,5″, anel de LED em cada footswitch, USB HOST, Bluetooth, Wi-Fi e o mesmo app. Muda o número de footswitches, o tamanho e as entradas.'
    },
    scale: 'Fotos na mesma escala.',
    wide: '{w} cm',
    /* PARA QUEM É cada modelo, pela chave `hash`. Só fatos que o modelo já
       declara no content.js (footswitches, portas, medidas). Sem a chave, a
       coluna mostra o `lead` do modelo. */
    pitch: {
      '8sw':   'A completa: seis footswitches de preset, mais LIVE MODE e GLOBAL SWITCH dedicados. A única com saída DIN5.',
      '6sw':   'Seis footswitches num corpo largo e baixo, com a tela ao lado.',
      'nano':  'Os mesmos seis footswitches num corpo compacto, 8 cm mais estreito que o da 6SW+.',
      'micro': 'Quatro footswitches no menor corpo da linha. Não tem entradas para expressão e footswitches externos.'
    },
    /* A ficha. `presetsSpec` é o rótulo da ficha do modelo de onde sai o
       número; Saída MIDI e Entradas saem da lista `ports` do modelo. */
    facts: {
      switches: 'Footswitches',
      presets: 'Presets ao alcance do pé', presetsSpec: 'Presets ao alcance do pé',
      midi: 'Saída MIDI',
      inputs: 'Entradas', inputsExp: 'Expressão', inputsSw: '2 externos', inputsNone: 'Não tem',
      size: 'Tamanho',
      and: ' e '
    },
    see: 'Ver', seeModel: ' a {model}',
    buy: 'Comprar',
    compare: { text: 'Em dúvida entre duas?', go: 'Comparar os quatro lado a lado', top: 'Comparar os quatro' },
    newTab: 'abre em nova aba'
  };

  /* RODAPÉ em colunas. `model: true` lista os modelos; `view` abre uma
     vista do site; `res` aponta para um link que o content.js já tem em
     `resources` (pela `key`), para o endereço não ficar em dois lugares. */
  C.footer = {
    note: '© BFFX · BFMIDI',
    end: 'Controladoras MIDI de palco',
    newTab: 'abre em nova aba',
    /* "OBD": link discreto na linha final, ao lado do ©. Baixa o APK do
       BFX OBD (o painel de carro para a central multimídia Android). O
       arquivo mora em obd/; para atualizar o app, troque o arquivo e
       publique. `file` é o nome com que o arquivo é salvo. */
    obd: { label: 'OBD', href: 'obd/bfx-obd.apk', file: 'BFX-OBD.apk', title: 'Baixar o app BFX OBD para Android (APK)' },
    cols: [
      { title: 'Controladoras', models: true, links: [
        { label: 'Comparar os quatro', view: 'comparar' }
      ] },
      { title: 'Apps e ferramentas', links: [
        { label: 'BFMiDi Editor', view: 'apps' },
        { label: 'Editor de Setlist', href: 'setlist/' },
        { label: 'Atualizador', res: 'updater' },
        { label: 'Backup View', res: 'backup' },
        { label: 'Monitor MIDI', res: 'monitor' }
      ] },
      { title: 'Suporte', links: [
        { label: 'Suporte e downloads', view: 'downloads' },
        { label: 'Manual', res: 'manual' },
        { label: 'WhatsApp', href: 'https://wa.me/5516992274195', ext: true },
        { label: 'contato@bfmidi.com.br', href: 'mailto:contato@bfmidi.com.br' },
        { label: 'Canal no YouTube', res: 'youtube' }
      ] },
      { title: 'Loja', links: [
        { label: 'Comprar', view: 'loja' },
        { label: 'Loja online', href: 'https://loja.bffx.com.br', ext: true }
      ] }
    ]
  };
})();

/* A VISÃO GERAL DA 8SW+ (#8sw) como uma leitura guiada (dez/2026).
   Montada pelo js/story.js no lugar do palco compartilhado da HOME, só
   quando a 8SW+ está aberta; os outros três modelos seguem com a HOME de
   sempre. Cada `steps[]` responde uma pergunta de quem está avaliando a
   controladora, e o `shot` diz para onde a câmera do palco vai
   (js/story3d.js, com as fotos do estúdio; as cenas moram em
   scripts/story3d/palco.mjs).
   Números e portas: os mesmos do modelo 8SW+ acima (specs, ports) — mudou
   lá, confira aqui. `{price}` vira o preço do modelo. */
(function () {
  var C = window.BF_CONTENT;
  if (!C) return;
  C.story8sw = {
    hash: '8sw',
    assets: 'story8sw',
    /* fotos de reserva (sem WebGL 2 ou economia de dados): trecho -> [arquivo, largura] */
    photos: {
      hero: ['8sw-hero-front', 1600], controle: ['8sw-gallery-4', 1600], preset: ['8sw-gallery-1', 1600],
      live: ['8sw-gallery-6', 1600], tela: ['8sw-top', 1600], conexoes: ['8sw-rear', 1200], final: ['8sw-gallery-4', 1600]
    },
    stageLabel: 'BFMIDI 8SW+, fotografada em estúdio, mostrando o que o trecho ao lado descreve.',
    hero: {
      kicker: 'BFMIDI 8SW+',
      title: ['Controladora MIDI', 'de 8 footswitches.'],
      lead: 'Anel de LED em cada footswitch, tela colorida de 3,5″ e MIDI por DIN5, TRS e USB ao mesmo tempo.',
      buy: 'Comprar 8SW+',
      how: 'Ver como funciona',
      facts: [
        { v: '8', l: 'footswitches' },
        { v: '60', l: 'presets no pé' },
        { v: '3,5″', l: 'tela colorida' },
        { v: '3', l: 'saídas MIDI juntas' }
      ]
    },
    steps: [
      {
        shot: 'controle',
        n: '01',
        q: 'Saídas MIDI',
        title: 'DIN5, TRS e USB ao mesmo tempo.',
        body: 'A porta HOST controla pedais USB, como TONEX ONE, GP-5 e Nano Cortex, sem computador.',
        nums: [
          { v: '60', l: 'presets', note: '10 bancos, de A a J, com 6 em cada' },
          { v: '9', l: 'comportamentos', note: 'por footswitch, no modo LIVE' },
          { v: '60+', l: 'aparelhos', note: 'com comandos prontos no editor' }
        ],
        brandsLabel: 'Comandos prontos para'
      },
      {
        shot: 'preset',
        n: '02',
        q: 'Modo PRESET',
        title: 'Um footswitch, um preset.',
        body: 'Cada footswitch envia o PC e os comandos extras para todos os aparelhos. O anel aceso indica o preset ativo.',
        live: 'Tocando agora',
        presets: ['A1 · LIMPO', 'A2 · CRUNCH', 'A3 · SOLO']
      },
      {
        shot: 'live',
        n: '03',
        q: 'Modo LIVE',
        title: 'Cada footswitch controla um efeito.',
        body: 'Liga e desliga efeitos, tap tempo, rampas e sequências. O GLOBAL SWITCH faz a mesma função em todos os bancos.',
        modesLabel: 'Comportamentos',
        modes: ['Stomp', 'Macros', 'Momentâneo', 'Tap tempo', 'Spin', 'Rampa', 'Envio único', 'Steps', 'Control'],
        live: 'FS 3 · BOOST',
        on: 'ligado',
        off: 'desligado'
      },
      {
        shot: 'tela',
        n: '04',
        q: 'Tela e LEDs',
        title: 'Nome, ícone e cor de cada efeito.',
        body: 'A tela de 3,5″ mostra os efeitos do preset; o anel de cada footswitch repete a cor.',
        points: ['Cor de ligado e desligado por footswitch', 'Ícone e imagem de fundo por preset']
      },
      {
        shot: 'conexoes',
        n: '05',
        q: 'Conexões',
        title: 'Portas e medidas.',
        body: '18 × 14 cm. Fonte de 9 V.',
        ports: ['usbDevice', 'dualSw', 'exp', 'din5', 'trs', 'usbHost', 'bluetooth', 'wifi'],
        power: { tag: '9V', role: 'Fonte de 9 V.' }
      }
    ],
    final: {
      title: ['BFMIDI 8SW+', ''],
      lead: 'Configuração pelo BFMiDi Editor, no celular ou no computador.',
      buy: 'Comprar 8SW+',
      compare: 'Comparar os modelos',
      app: 'BFMiDi Editor'
    }
  };

  /* A NANO+ (09/12/2026): o mesmo roteiro, com o que ela tem de diferente.
     Sem DIN5 (MIDI por TRS e USB), sem LIVE MODE e GLOBAL SWITCH dedicados:
     entra no LIVE por um combo de dois footswitches, e o footswitch 6 pode
     virar GLOBAL (BOARDS.h, "BFMIDI-S3 NANO+"). 18 × 11 cm. Fotos do palco em
     assets/storynano/, do estudio2_nano/ do kit. */
  C.storyNano = {
    hash: 'nano',
    assets: 'storynano',
    photos: {
      hero: ['nano-hero', 1536], controle: ['nano-gallery-2', 1536], preset: ['nano-gallery-1', 1536],
      live: ['nano-gallery-3', 1536], tela: ['nano-top', 1200], conexoes: ['nano-rear', 1200], final: ['nano-hero', 1536]
    },
    stageLabel: 'BFMIDI NANO+, fotografada em estúdio, mostrando o que o trecho ao lado descreve.',
    hero: {
      kicker: 'BFMIDI NANO+',
      title: ['Controladora MIDI', 'compacta.'],
      lead: 'Seis footswitches com anel de LED, tela colorida de 3,5″ e MIDI por TRS e USB, em 18 × 11 cm.',
      buy: 'Comprar NANO+',
      how: 'Ver como funciona',
      facts: [
        { v: '6', l: 'footswitches' },
        { v: '60', l: 'presets no pé' },
        { v: '3,5″', l: 'tela colorida' },
        { v: '18 × 11', l: 'cm' }
      ]
    },
    steps: [
      {
        shot: 'controle',
        n: '01',
        q: 'Saídas MIDI',
        title: 'TRS e USB ao mesmo tempo.',
        body: 'A porta HOST controla pedais USB, como TONEX ONE, GP-5 e Nano Cortex, sem computador.',
        nums: [
          { v: '60', l: 'presets', note: '10 bancos, de A a J, com 6 em cada' },
          { v: '9', l: 'comportamentos', note: 'por footswitch, no modo LIVE' },
          { v: '60+', l: 'aparelhos', note: 'com comandos prontos no editor' }
        ],
        brandsLabel: 'Comandos prontos para'
      },
      {
        shot: 'preset',
        n: '02',
        q: 'Modo PRESET',
        title: 'Um footswitch, um preset.',
        body: 'Cada footswitch envia o PC e os comandos extras para todos os aparelhos. O anel aceso indica o preset ativo.',
        live: 'Tocando agora',
        presets: ['A1 · LIMPO', 'A2 · CRUNCH', 'A3 · SOLO']
      },
      {
        shot: 'live',
        n: '03',
        q: 'Modo LIVE',
        title: 'Cada footswitch controla um efeito.',
        body: 'Liga e desliga efeitos, tap tempo, rampas e sequências. Entra no LIVE pisando dois footswitches juntos; o 6 pode virar GLOBAL SWITCH.',
        modesLabel: 'Comportamentos',
        modes: ['Stomp', 'Macros', 'Momentâneo', 'Tap tempo', 'Spin', 'Rampa', 'Envio único', 'Steps', 'Control'],
        live: 'FS 3 · BOOST',
        on: 'ligado',
        off: 'desligado'
      },
      {
        shot: 'tela',
        n: '04',
        q: 'Tela e LEDs',
        title: 'Nome, ícone e cor de cada efeito.',
        body: 'A mesma tela de 3,5″ da 8SW+, entre as duas fileiras; o anel de cada footswitch repete a cor.',
        points: ['Cor de ligado e desligado por footswitch', 'Ícone e imagem de fundo por preset']
      },
      {
        shot: 'conexoes',
        n: '05',
        q: 'Conexões',
        title: 'Portas e medidas.',
        body: '18 × 11 cm. Fonte de 9 V.',
        ports: ['exp', 'dualSw', 'usbDevice', 'usbHost', 'trs', 'bluetooth', 'wifi'],
        power: { tag: '9V', role: 'Fonte de 9 V.' }
      }
    ],
    final: {
      title: ['BFMIDI NANO+', ''],
      lead: 'Configuração pelo BFMiDi Editor, no celular ou no computador.',
      buy: 'Comprar NANO+',
      compare: 'Comparar os modelos',
      app: 'BFMiDi Editor'
    }
  };

  /* 6SW+ e MICRO S3 (09/12/2026), nos modelos 3D montados pelo
     montar_variante.py do kit. Trechos e textos do mesmo molde da NANO+.
     6SW+: sem DIN5, LIVE por combo, o 6 pode virar GLOBAL ("BFMIDI-S3 6SW+"
     no BOARDS.h). MICRO S3: 4 footswitches, 40 presets (4 por banco), LIVE
     por combo de 1 e 3, sem EXP nem 2SW e sem GLOBAL ("BFMIDI-S3 MICRO"). */
  var common = {
    how: 'Ver como funciona',
    preset: { shot: 'preset', n: '02', q: 'Modo PRESET', title: 'Um footswitch, um preset.',
      body: 'Cada footswitch envia o PC e os comandos extras para todos os aparelhos. O anel aceso indica o preset ativo.',
      live: 'Tocando agora', presets: ['A1 · LIMPO', 'A2 · CRUNCH', 'A3 · SOLO'] },
    modes: ['Stomp', 'Macros', 'Momentâneo', 'Tap tempo', 'Spin', 'Rampa', 'Envio único', 'Steps', 'Control'],
    tela: { shot: 'tela', n: '04', q: 'Tela e LEDs', title: 'Nome, ícone e cor de cada efeito.',
      points: ['Cor de ligado e desligado por footswitch', 'Ícone e imagem de fundo por preset'] },
    brands: 'Comandos prontos para'
  };
  function outros(hash, nome, o) {
    return {
      hash: hash,
      assets: 'story' + hash,
      photos: o.photos,
      stageLabel: 'BFMIDI ' + nome + ', fotografada em estúdio, mostrando o que o trecho ao lado descreve.',
      hero: { kicker: 'BFMIDI ' + nome, title: o.title, lead: o.lead, buy: 'Comprar ' + nome, how: common.how, facts: o.facts },
      steps: [
        { shot: 'controle', n: '01', q: 'Saídas MIDI', title: 'TRS e USB ao mesmo tempo.',
          body: 'A porta HOST controla pedais USB, como TONEX ONE, GP-5 e Nano Cortex, sem computador.',
          nums: o.nums, brandsLabel: common.brands },
        common.preset,
        { shot: 'live', n: '03', q: 'Modo LIVE', title: 'Cada footswitch controla um efeito.',
          body: o.live, modesLabel: 'Comportamentos', modes: common.modes, live: 'FS 3 · BOOST', on: 'ligado', off: 'desligado' },
        { shot: common.tela.shot, n: common.tela.n, q: common.tela.q, title: common.tela.title, body: o.tela, points: common.tela.points },
        { shot: 'conexoes', n: '05', q: 'Conexões', title: 'Portas e medidas.', body: o.size + ' Fonte de 9 V.',
          ports: o.ports, power: { tag: '9V', role: 'Fonte de 9 V.' } }
      ],
      final: { title: ['BFMIDI ' + nome, ''], lead: 'Configuração pelo BFMiDi Editor, no celular ou no computador.',
        buy: 'Comprar ' + nome, compare: 'Comparar os modelos', app: 'BFMiDi Editor' }
    };
  }
  C.story6sw = outros('6sw', '6SW+', {
    photos: { hero: ['6sw-hero', 1600], controle: ['6sw-rear', 1600], preset: ['6sw-hero', 1600], live: ['6sw-top', 1600],
              tela: ['6sw-top', 1600], conexoes: ['6sw-rear', 1600], final: ['6sw-hero', 1600] },
    title: ['Controladora MIDI', 'de 6 footswitches.'],
    lead: 'Seis footswitches com anel de LED, tela colorida de 3,5″ ao lado e MIDI por TRS e USB, em 26 × 9 cm.',
    facts: [{ v: '6', l: 'footswitches' }, { v: '60', l: 'presets no pé' }, { v: '3,5″', l: 'tela colorida' }, { v: '26 × 9', l: 'cm' }],
    nums: [
      { v: '60', l: 'presets', note: '10 bancos, de A a J, com 6 em cada' },
      { v: '9', l: 'comportamentos', note: 'por footswitch, no modo LIVE' },
      { v: '60+', l: 'aparelhos', note: 'com comandos prontos no editor' }
    ],
    live: 'Liga e desliga efeitos, tap tempo, rampas e sequências. Entra no LIVE pisando os footswitches 1 e 2 juntos; o 6 pode virar GLOBAL SWITCH.',
    tela: 'A mesma tela de 3,5″ da 8SW+, à esquerda dos footswitches; o anel de cada um repete a cor.',
    size: '26 × 9 cm.',
    ports: ['usbDevice', 'trs', 'usbHost', 'exp', 'dualSw', 'bluetooth', 'wifi']
  });
  C.storyMicro = outros('micro', 'MICRO S3', {
    photos: { hero: ['micro-hero', 1494], controle: ['micro-hero', 1494], preset: ['micro-hero', 1494], live: ['micro-hero', 1494],
              tela: ['micro-hero', 1494], conexoes: ['micro-hero', 1494], final: ['micro-hero', 1494] },
    title: ['Controladora MIDI', 'de 4 footswitches.'],
    lead: 'Quatro footswitches com anel de LED, tela colorida de 3,5″ e MIDI por TRS e USB, em 12 × 11 cm.',
    facts: [{ v: '4', l: 'footswitches' }, { v: '40', l: 'presets no pé' }, { v: '3,5″', l: 'tela colorida' }, { v: '12 × 11', l: 'cm' }],
    nums: [
      { v: '40', l: 'presets', note: '10 bancos, de A a J, com 4 em cada' },
      { v: '9', l: 'comportamentos', note: 'por footswitch, no modo LIVE' },
      { v: '60+', l: 'aparelhos', note: 'com comandos prontos no editor' }
    ],
    live: 'Liga e desliga efeitos, tap tempo, rampas e sequências. Entra no LIVE pisando os footswitches 1 e 3 juntos.',
    tela: 'A mesma tela de 3,5″ da 8SW+, entre os footswitches; o anel de cada um repete a cor.',
    size: '12 × 11 cm. Sem entradas para expressão e footswitches externos.',
    ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi']
  });

  /* Os modelos com leitura guiada, pela `hash` (js/story.js, main.js; e o
     <head> do index.html). */
  C.stories = { '8sw': C.story8sw, '6sw': C.story6sw, nano: C.storyNano, micro: C.storyMicro };
})();
