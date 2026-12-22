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
   O índice também é o que o link direto usa (#8sw, #6sw, #nano,
   #micro, #4sw, #loop), então
   reordenar troca o destino de links já publicados. Modelo novo vai no FIM.

   ----------------------------------------------------------------------------
   A PÁGINA ROLA como uma leitura normal, e cada troca de vista volta ao topo.

   ONDE CADA TEXTO DESTE ARQUIVO APARECE
     · `models` ............ o menu de modelos, Controladoras, Comparar, a
                             compra e a loja (`shot` = a foto da fileira em
                             escala, assets/<shot>.webp)
     · `pages` ............. a página de cada modelo (js/modelo.js), pela
                             `hash`; as fotos são assets/fotos/<hash>-<foto>
     · `ports` ............. as conexões, uma vez só para todos
     · `buy` ............... a página de compra

   FOTO NOVA: uma linha em scripts/fotos/gerar.mjs e rodar o gerador.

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
         ou, fora de um modelo, à página com todos (`store`). */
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
      }
    },
    /* O painel de conexões (IN/OUT). Uma entrada por porta; cada modelo lista
       em `ports` as chaves que tem, NA ORDEM em que devem aparecer (saídas
       MIDI, USB, sem fio, entradas). Modelo sem `ports` não mostra o painel.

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
      din5:      { label: 'MIDI OUT (DIN5)',
                   tag: 'DIN5',   name: 'MIDI OUT',        group: 'Saídas MIDI', groupOne: 'Saída MIDI',
                   role: 'MIDI clássico, no cabo de 5 pinos.' },
      trs:       { label: 'MIDI OUT (TRS-A)',
                   tag: 'TRS',    name: 'MIDI OUT TRS',    group: 'Saídas MIDI', groupOne: 'Saída MIDI',
                   role: 'MIDI por cabo P10 TRS, tipo A.' },
      usbDevice: { label: 'USB MIDI DEVICE',
                   tag: 'DEVICE', name: 'USB MIDI DEVICE', group: 'USB',
                   role: 'MIDI por USB, com o computador.' },
      usbHost:   { label: 'USB HOST',
                   tag: 'HOST',   name: 'USB HOST',        group: 'USB',
                   role: 'Controla TONEX ONE, GP-5, Nano Cortex e outros pedais USB, sem computador.' },
      bluetooth: { label: 'Conexão Bluetooth MIDI — BLE (MIDI wireless)',
                   tag: 'BLE',    name: 'Bluetooth MIDI',  group: 'Sem fio',
                   role: 'MIDI sem fio, por Bluetooth LE.' },
      wifi:      { label: 'Conexão Wi-Fi para o app',
                   tag: 'WI-FI',  name: 'Wi-Fi',           group: 'Sem fio',
                   role: 'Conecta o app e o editor, sem cabo.' },
      dualSw:    { label: 'Entrada Dual Switch — P10 TRS',
                   tag: '2SW',    name: 'Dual Switch',     group: 'Entradas',
                   role: 'Dois footswitches externos, P10 TRS.' },
      exp:       { label: 'Entrada Pedal de Expressão — P10 TRS',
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
        shot: '8sw-frente',
        shotAlt: 'BFMIDI 8SW+ vista de cima em ângulo: seis footswitches de preset, LIVE MODE e GLOBAL SWITCH, com a tela colorida acesa.',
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
        }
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
        shot: '6sw-frente',
        shotAlt: 'BFMIDI 6SW+ vista de cima em ângulo: seis footswitches em duas fileiras e a tela colorida à esquerda.',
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
        }
      },

      /* --------------------------------------------------------------- NANO+ */
      {
        hash: 'nano',
        tab: 'NANO+',
        note: ['6 compacta', 'tela 3,5″'],
        id: 'BFMIDI NANO+',
        h1: ['BFMIDI', 'NANO+'],
        lead: 'Seis footswitches e tela colorida em formato compacto.',
        shot: 'nano-frente',
        shotAlt: 'BFMIDI NANO+ vista de cima em ângulo: seis footswitches e a tela colorida entre as duas fileiras.',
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
        }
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
        shot: 'micro-frente',
        shotAlt: 'BFMIDI MICRO S3 vista de cima em ângulo: quatro footswitches em volta da tela colorida.',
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
        }
      },

      /* ----------------------------------------------------------- 4SW START */
      /* BFMIDI-S3 4SW Start (dez/2026): quatro footswitches em linha, sem
         display. Ainda não está à venda: modelo sem `price` mostra "Em breve"
         e fica sem botão de compra. Entrou na loja? Ponha `price` e, no
         `buy`, o `primary` (label e href) como nos outros modelos. */
      {
        hash: '4sw',
        tab: '4SW Start',
        note: ['4 em linha', 'sem tela'],
        id: 'BFMIDI 4SW Start',
        h1: ['BFMIDI', '4SW Start'],
        lead: 'Quatro footswitches em linha, sem display, com o sistema BFMiDi completo.',
        shot: '4sw-frente',
        shotAlt: 'BFMIDI 4SW Start vista de cima em ângulo: quatro footswitches em linha com os anéis de LED acesos.',
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi'],
        portTags: { trs: 'MIDI OUT' },
        switches: 4,
        dimensions: { width: 23, height: 5 },
        specs: [
          specSwitches(4, 'Quatro footswitches em linha.'),
          specPresets(4),
          { value: '23 × 5', label: 'Centímetros', note: 'O corpo mais fino da linha.' },
          SPEC_MODES
        ],
        buy: { hideDetails: true }
      },

      /* ----------------------------------------------------------- MINI LOOP */
      /* BFX Mini Loop: não é controladora, é um looper comandado por MIDI.
         `kind: 'loop'` o tira da tabela Comparar e troca a ficha dele na
         página Controladoras por `lineFacts`. "Em breve", como a 4SW
         Start. */
      {
        kind: 'loop',
        art: 'o',   /* "Ver o Mini Loop"; sem ele, "a" */
        hash: 'loop',
        tab: 'Mini Loop',
        note: ['4 loops', 'por MIDI'],
        id: 'BFX Mini Loop',
        h1: ['BFX', 'Mini Loop'],
        lead: 'Quatro loops de efeito ligados e desligados por MIDI.',
        shot: 'loop-frente',
        shotAlt: 'BFX Mini Loop visto de cima em ângulo: caixa preta baixa com o logo e as etiquetas dos quatro loops.',
        ports: [],
        switches: 0,
        dimensions: { width: 21, height: 5 },
        specs: [
          { value: '4', label: 'Loops', note: 'SEND e RETURN em cada um.' },
          { value: '10', label: 'Presets', note: 'Chamados por Program Change.' },
          { value: '2', label: 'Entradas MIDI', note: 'TRS e USB.' },
          { value: '21 × 5', label: 'Centímetros', note: 'Cabe no canto do pedalboard.' }
        ],
        lineFacts: [['Loops', '4'], ['Presets', '10'], ['Comando', 'MIDI TRS e USB'], ['Áudio', 'P10']],
        buy: { hideDetails: true }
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

    /* PÁGINA COMPARAR (#<modelo>/comparar, out/2026): as controladoras
       numa tabela, montada SÓ com os dados que eles já têm aqui. Cada
       linha de `rows` lê um campo do modelo: `field` ('switches' ou
       'dimensions'), `spec` (o `value` da ficha com aquele `label`) ou
       `port` (a porta está na lista `ports` do modelo: ✓ ou —). */
    compare: {
      eyebrow: 'Comparar modelos',
      kicker: 'Comparar',
      title: 'Qual BFMIDI',
      hot: 'é a sua?',
      lead: 'As cinco controladoras lado a lado. Toque no nome de uma para ver tudo sobre ela.',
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

    /* PÁGINA COMPRAR (#<modelo>/loja, out/2026): todos lado a lado.
       Abre quando o Comprar do menu é tocado FORA de um modelo (Apps,
       Suporte, Comparar); dentro de um modelo ele leva ao painel de
       compra daquele modelo. Os botões usam o `buy` de cada modelo. */
    store: {
      eyebrow: 'Comprar',
      kicker: 'Comprar',
      title: 'Escolha',
      hot: 'o seu.',
      lead: 'As quatro com tela estão na loja online da BFFX (loja.bffx.com.br). A 4SW Start e o Mini Loop chegam em breve.',
      noPrice: 'Em breve',
      details: 'Ver detalhes',
      wait: 'Esgotou? Grupo de espera no WhatsApp',
      compare: 'Não sabe qual? Compare as controladoras',
      newTab: 'abre em nova aba'
    },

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
      soonNote: 'Ainda não está à venda.',   /* embaixo do "Em breve", no painel Comprar */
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
     os aplicativos e o Rivus Board Planner. Embaixo: os modelos,
     as outras novidades, mais vídeos e a chamada final. */
  C.home = {
    eyebrow: 'Início',
    h1: 'BFMIDI — Controladoras MIDI de palco',
    /* O título diz o PRODUTO (quem chega de um anúncio ou do YouTube não
       conhece a marca); as novidades vêm logo abaixo, no mosaico. */
    head: {
      title: 'Controladoras MIDI',
      hot: 'de palco.',
      lead: 'Cinco modelos, de 4 a 8 footswitches, com anel de LED em cada um e o mesmo app. E o Mini Loop, para comutar seus pedais por MIDI.'
    },
    stageAlt: 'BFMIDI 8SW+ com a tela acesa e o anel azul do footswitch 1.',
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
    lineup: { title: 'Controladoras e looper', more: 'Comparar as controladoras', see: 'Ver' },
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

  /* PÁGINA CONTROLADORAS: os modelos lado a lado, na escala real
     (a largura de cada foto sai de `dimensions.width`). O texto de cada
     coluna é o `lead` que o modelo já tem no content.js. */
  C.lineup = {
    eyebrow: 'Controladoras',
    head: {
      title: 'Cinco controladoras',
      hot: 'e um looper.',
      lead: 'As cinco têm anel de LED em cada footswitch, USB HOST, Bluetooth, Wi-Fi e o mesmo app. Muda o número de footswitches, o tamanho, a tela e as entradas.'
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
      'micro': 'Quatro footswitches e tela no corpo mais estreito da linha. Não tem entradas para expressão e footswitches externos.',
      '4sw':   'Quatro footswitches em linha, sem display. A tela é o celular ou o tablet que você já tem.',
      'loop':  'Não é controladora: põe até quatro pedais em loops e troca a combinação por MIDI.'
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
    see: 'Ver', seeModel: ' {art} {model}',
    buy: 'Comprar', noPrice: 'Em breve',
    compare: { text: 'Em dúvida entre duas?', go: 'Comparar lado a lado', top: 'Comparar as controladoras' },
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
      { title: 'Produtos', models: true, links: [
        { label: 'Comparar as controladoras', view: 'comparar' }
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

/* ============================================================================
   A PÁGINA DE CADA MODELO (js/modelo.js), pela `hash`
   ----------------------------------------------------------------------------
     title, lead, facts ... a abertura, ao lado da foto <hash>-hero (`alt`)
     blocks ............... os blocos, na ordem; os tipos estão no topo do
                            js/modelo.js. `photo` vira assets/fotos/<hash>-<photo>
     end .................. a frase do fecho (sem ela, vale pageText.end)
   As quatro com tela dividem o mesmo molde (`comTela`) e só trocam o que têm
   de diferente. Números e portas: os mesmos de `models` — mudou lá, confira
   aqui.
   ========================================================================== */
(function () {
  'use strict';
  var C = window.BF_CONTENT;
  if (!C) return;

  C.pageText = {
    buy: 'Comprar {model}',
    ports: 'Ver as conexões',
    app: 'BFMiDi Editor',
    compare: 'Comparar',
    lineup: 'Ver as controladoras',
    end: 'Configuração pelo BFMiDi Editor, no celular ou no computador.'
  };

  /* A fonte, no fim da lista de conexões de todos. */
  var V9 = { tag: '9V', name: 'Alimentação', role: 'Fonte de 9 V.' };

  function comTela(nome, o) {
    var porBanco = o.presets / 10;
    return {
      title: o.title, lead: o.lead, alt: o.alt, facts: o.facts,
      blocks: [
        { kind: 'split', sec: 'info', photo: 'saidas', alt: 'BFMIDI ' + nome + ' em ângulo, com a traseira e as portas à vista.',
          title: o.midi, body: 'A porta HOST controla pedais USB, como TONEX ONE, GP-5 e Nano Cortex, sem computador.',
          nums: [
            { v: String(o.presets), l: 'presets', note: '10 bancos, de A a J, com ' + porBanco + ' em cada' },
            { v: '9', l: 'comportamentos', note: 'por footswitch, no modo LIVE' },
            { v: '60+', l: 'aparelhos', note: 'com comandos prontos no editor' }
          ],
          brands: 'Comandos prontos para' },
        { kind: 'pair', title: 'PRESET troca o som. LIVE controla os efeitos.', cards: [
          { photo: 'preset', alt: nome + ' no modo PRESET: o anel do footswitch 2 aceso e a tela com os presets do banco A.',
            title: 'Um footswitch, um preset.', body: 'Cada footswitch envia o PC e os comandos extras para todos os aparelhos. O anel aceso indica o preset ativo.' },
          { photo: 'live', alt: nome + ' no modo LIVE: um anel de cada cor e a tela com o nome de cada efeito.',
            title: 'Um footswitch, um efeito.', body: 'Liga e desliga efeitos, tap tempo, rampas e sequências. ' + o.live }
        ] },
        { kind: 'notes', title: 'Nome, ícone e cor de cada efeito.', items: [
          { t: 'Tela de 3,5″', p: o.tela },
          { t: 'Anel de LED', p: 'Um por footswitch, com cor de ligado e de desligado. A cor se repete na tela.' },
          { t: 'Do seu jeito', p: 'Ícone e imagem de fundo próprios em cada preset.' }
        ] },
        { kind: 'rear', sec: 'conects', photo: 'traseira', alt: 'Traseira da BFMIDI ' + nome + ', com as conexões identificadas.',
          title: 'Conexões', body: o.size, ports: o.ports.concat(V9) }
      ]
    };
  }

  C.pages = {
    '8sw': comTela('8SW+', {
      title: ['Controladora MIDI', 'de 8 footswitches.'],
      lead: 'Anel de LED em cada footswitch, tela colorida de 3,5″ e MIDI por DIN5, TRS e USB ao mesmo tempo.',
      alt: 'BFMIDI 8SW+ em ângulo: oito footswitches, tela acesa no banco A e o anel azul do footswitch 1.',
      facts: [{ v: '8', l: 'footswitches' }, { v: '60', l: 'presets no pé' }, { v: '3,5″', l: 'tela colorida' }, { v: '18 × 14', l: 'centímetros' }],
      midi: 'DIN5, TRS e USB ao mesmo tempo.', presets: 60,
      live: 'O GLOBAL SWITCH faz a mesma função em todos os bancos.',
      tela: 'Mostra os presets do banco ou os efeitos do preset, com nome e ícone.',
      size: '18 × 14 cm. A única da linha com saída DIN5.',
      ports: ['usbDevice', 'dualSw', 'exp', 'din5', 'trs', 'usbHost', 'bluetooth', 'wifi']
    }),
    '6sw': comTela('6SW+', {
      title: ['Controladora MIDI', 'de 6 footswitches.'],
      lead: 'Seis footswitches com anel de LED, tela colorida de 3,5″ ao lado e MIDI por TRS e USB, num corpo largo e baixo.',
      alt: 'BFMIDI 6SW+ em ângulo: seis footswitches em duas fileiras, tela acesa à esquerda e o anel azul do footswitch 1.',
      facts: [{ v: '6', l: 'footswitches' }, { v: '60', l: 'presets no pé' }, { v: '3,5″', l: 'tela colorida' }, { v: '26 × 9', l: 'centímetros' }],
      midi: 'TRS e USB ao mesmo tempo.', presets: 60,
      live: 'Entra no LIVE pisando os footswitches 1 e 2 juntos; o 6 pode virar GLOBAL SWITCH.',
      tela: 'A mesma da 8SW+, à esquerda dos footswitches.',
      size: '26 × 9 cm.',
      ports: ['usbDevice', 'trs', 'usbHost', 'exp', 'dualSw', 'bluetooth', 'wifi']
    }),
    nano: comTela('NANO+', {
      title: ['Controladora MIDI', 'compacta.'],
      lead: 'Seis footswitches com anel de LED, tela colorida de 3,5″ e MIDI por TRS e USB, em 18 × 11 cm.',
      alt: 'BFMIDI NANO+ em ângulo: seis footswitches, tela acesa no meio e o anel azul do footswitch 1.',
      facts: [{ v: '6', l: 'footswitches' }, { v: '60', l: 'presets no pé' }, { v: '3,5″', l: 'tela colorida' }, { v: '18 × 11', l: 'centímetros' }],
      midi: 'TRS e USB ao mesmo tempo.', presets: 60,
      live: 'Entra no LIVE pisando dois footswitches juntos; o 6 pode virar GLOBAL SWITCH.',
      tela: 'A mesma da 8SW+, entre as duas fileiras de footswitches.',
      size: '18 × 11 cm.',
      ports: ['exp', 'dualSw', 'usbDevice', 'usbHost', 'trs', 'bluetooth', 'wifi']
    }),
    micro: comTela('MICRO S3', {
      title: ['Controladora MIDI', 'de 4 footswitches.'],
      lead: 'Quatro footswitches com anel de LED, tela colorida de 3,5″ e MIDI por TRS e USB, em 12 × 11 cm.',
      alt: 'BFMIDI MICRO S3 em ângulo: quatro footswitches, tela acesa no meio e o anel azul do footswitch 1.',
      facts: [{ v: '4', l: 'footswitches' }, { v: '40', l: 'presets no pé' }, { v: '3,5″', l: 'tela colorida' }, { v: '12 × 11', l: 'centímetros' }],
      midi: 'TRS e USB ao mesmo tempo.', presets: 40,
      live: 'Entra no LIVE pisando os footswitches 1 e 3 juntos.',
      tela: 'A mesma da 8SW+, entre os footswitches.',
      size: '12 × 11 cm. Sem entradas para expressão e footswitches externos.',
      ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi']
    }),

    /* 4SW START: sem display. "Tela Estendida" é o nome do recurso no app. */
    '4sw': {
      title: ['Quatro footswitches.', 'Sem display.'],
      lead: 'O sistema BFMiDi completo em 23 × 5 cm: presets, modo LIVE, USB HOST e Bluetooth MIDI. A tela é o celular ou o tablet que você já tem.',
      alt: 'BFMIDI 4SW Start em ângulo: quatro footswitches em linha com os anéis de LED em vermelho, azul, verde e roxo.',
      facts: [{ v: '4', l: 'footswitches' }, { v: '40', l: 'presets no pé' }, { v: '9', l: 'comportamentos em LIVE' }, { v: '23 × 5', l: 'centímetros' }],
      blocks: [
        { kind: 'split', sec: 'info', tablet: '4sw-tela-estendida',
          alt: 'Tela Estendida num tablet: o preset LEAD em letra grande, os efeitos DRIVE, MOD, DELAY e REVERB e os quatro presets do banco.',
          title: 'A tela é a que você já tem.',
          body: ['Abra o BFMiDi Editor num tablet ou celular ao lado do pedal. A Tela Estendida mostra o preset em letra grande, os efeitos ligados e os presets do banco.',
                 'O setlist do show roda na mesma tela, com letra e cifra.'] },
        { kind: 'split', photo: 'led', frame: true, alt: 'Footswitches da 4SW Start de perto, com os anéis de LED azul e verde acesos.',
          title: 'Sem tela por perto, o anel responde.',
          body: 'Cada footswitch tem o próprio anel de LED. No PRESET, o aceso é o preset ativo. No LIVE, cada cor é um efeito, ligado ou desligado.' },
        { kind: 'pair', title: 'PRESET troca o som. LIVE controla os efeitos.', cards: [
          { photo: 'preset', alt: '4SW Start vista de cima no modo PRESET, com um anel aceso.',
            title: '40 presets no pé.', body: 'Dez bancos, de A a J, com quatro presets cada. Um toque envia o PC e os comandos extras para todos os aparelhos.' },
          { photo: 'live', alt: '4SW Start no modo LIVE, com os quatro anéis em cores diferentes.',
            title: 'Quatro efeitos por preset.', body: 'Liga e desliga efeitos, tap tempo, rampas e sequências. De fábrica, segurar o footswitch do preset ativo entra no LIVE.' }
        ] },
        { kind: 'rear', sec: 'conects', photo: 'traseira', alt: 'Traseira da 4SW Start: HOST, 9V, DEVICE e MIDI OUT.',
          title: 'Conexões', body: '23 × 5 × 3 cm. Sem entradas para expressão e footswitches externos.',
          ports: ['usbHost', 'usbDevice', { port: 'trs', tag: 'MIDI OUT', name: 'MIDI TRS' }, 'bluetooth', 'wifi', V9] }
      ]
    },

    /* BFX MINI LOOP. O painel não imprime qual P10 é SEND e qual é RETURN:
       não escreva a ordem. Não afirme estéreo nem true bypass. */
    loop: {
      title: ['Quatro loops', 'comandados por MIDI.'],
      lead: 'Ligue até quatro pedais nos loops e troque a combinação inteira com um comando MIDI, sem pisar em cada um.',
      alt: 'BFX Mini Loop em ângulo: caixa preta baixa com o logo e as etiquetas dos quatro loops.',
      facts: [{ v: '4', l: 'loops de efeito' }, { v: '10', l: 'presets' }, { v: '2', l: 'entradas MIDI: TRS e USB' }, { v: '21 × 5', l: 'centímetros' }],
      end: 'Funciona com a BFMIDI e com qualquer controladora que envie PC ou CC.',
      blocks: [
        { kind: 'split', sec: 'info', photo: 'loops', frame: true, alt: 'Etiquetas dos loops do Mini Loop de perto.',
          title: 'Cada pedal no seu loop.',
          body: ['Cada loop tem SEND e RETURN em P10. Um relé põe ou tira o pedal do caminho do sinal.',
                 'Com a BFMIDI, ligue o DEVICE do Mini Loop na porta USB HOST da controladora: o preset que você pisa já traz os loops certos.'] },
        { kind: 'pair', title: 'Um comando para tudo, ou um por loop.', cards: [
          { photo: 'presets', alt: 'Mini Loop visto de cima.',
            title: '10 combinações prontas.', body: 'Cada preset guarda quais loops ficam ligados. Um Program Change, de 0 a 9, chama a combinação.' },
          { photo: 'logo', frame: true, alt: 'Logo BFX Mini Loop de perto, com o símbolo do infinito em azul.',
            title: 'Loop por loop.', body: 'CC 80 a 83, um por loop: 127 liga e 0 desliga. Dá para trocar os números e o canal MIDI.' }
        ] },
        { kind: 'notes', title: 'Configuração pelo Wi-Fi, sem instalar nada.', items: [
          { t: 'Rede própria', p: 'Entre no Wi-Fi do Mini Loop e abra http://miniloop.local no celular ou no computador.' },
          { t: 'Presets e loops', p: 'Dê nome a cada um, ligue e desligue ao vivo e veja o MIDI que está chegando.' },
          { t: 'Backup e atualização', p: 'Guarde a configuração num arquivo e atualize o firmware na mesma página.' }
        ] },
        { kind: 'rear', sec: 'conects', photo: 'traseira', alt: 'Traseira do Mini Loop, com os conectores P10 dos quatro loops, MIDI, USB-C e 9V.',
          title: 'Conexões', body: '21 × 5 × 3 cm.',
          ports: [
            { tag: 'IN', name: 'Entrada', role: 'O sinal da guitarra ou do pedal anterior, P10.' },
            { tag: 'LOOP 1 a 4', name: 'SEND e RETURN', role: 'Dois P10 por loop: um manda para o pedal, o outro recebe.' },
            { tag: 'OUT', name: 'Saída', role: 'O sinal para o amplificador ou o próximo pedal, P10.' },
            { tag: 'MIDI', name: 'MIDI IN TRS', role: 'Recebe os comandos por cabo TRS.' },
            { tag: 'DEVICE', name: 'USB MIDI', role: 'USB-C: liga na porta HOST da BFMIDI ou no computador.' },
            V9
          ] }
      ]
    }
  };
})();
