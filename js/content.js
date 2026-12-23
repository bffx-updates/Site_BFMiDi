/* BFMIDI · CONTEÚDO DO SITE

   A única fonte de texto da página: quem edita copy mexe só aqui. (A página
   Apps é a exceção: ela está escrita no index.html, porque o script que publica
   o instalador do Windows troca lá o link e o tamanho do arquivo.)
   Carregado antes de js/modelo.js e js/main.js. O scripts/build.cjs confere.

     models ..... os produtos, na ordem em que aparecem. Modelo novo vai no fim
     pageText ... o que as páginas de modelo têm em comum
     ports ...... as conexões, uma vez só para todos
     home, lineup, compare, store, support, footer ... as páginas do site

   DE ONDE VÊM OS NÚMEROS: do firmware e do app, não do marketing.
     10 bancos (A..J) x 6 presets ... BANK_MEMORY_LETTERS / _PRESETS. Nas placas
       de 4 footswitches o pé alcança 4 por banco: 40, e não 60
     12 modos no LIVE ............... SW_MODES do app, sem os ocultos
     mais de 60 aparelhos ........... MATCH_MODE_BRANDS do app
   Não escreva garantia, frete ou parcelamento sem o dado confirmado. */
window.BF_CONTENT = (function () {
  'use strict';

  var WA = 'https://wa.me/5516992274195';
  var YT = 'https://www.youtube.com/@BFXTECH-c2z';
  var UPDATER = 'https://bffx-updates.github.io/Update_BFMiDi_v16/';
  var TIMELINE = UPDATER + 'timeline.html';
  var MANUAL = 'https://bffx-updates.github.io/MANUAL_USER/';
  var RIVUS = 'https://www.rivusboardplanner.com/';

  function espera(nome) {
    return WA + '?text=' + encodeURIComponent('Olá Branco! Quero entrar no grupo de espera do próximo lote da BFMIDI ' + nome + '.');
  }

  /* As quatro com tela dividem a mesma página e só trocam o que têm de
     diferente. `photo` vira assets/fotos/<hash>-<photo>.webp. */
  function comTela(nome, o) {
    return [
      { kind: 'pair', sec: 'info', title: 'PRESET troca o som. LIVE controla os efeitos.', cards: [
        { photo: 'preset', alt: nome + ' no modo PRESET: o anel do footswitch 2 aceso e a tela com os presets do banco A.',
          title: 'No PRESET, cada footswitch é um som', body: 'Um toque troca o preset de todos os aparelhos ligados à controladora. São dez bancos, de A a J, com ' + o.banco + ' presets em cada. O anel aceso mostra qual está tocando.' },
        { photo: 'live', alt: nome + ' no modo LIVE: um anel de cada cor e a tela com o nome de cada efeito.',
          title: 'No LIVE, cada footswitch é um efeito', body: 'Liga e desliga efeitos, bate o tempo do delay, faz rampas e sequências. São 12 modos para escolher. ' + o.live }
      ] },
      { kind: 'split', photo: 'perto', frame: true, alt: 'Tela da ' + nome + ' de perto: cada efeito com nome, cor e o estado, ligado ou desligado.',
        title: 'A tela diz o que está ligado.', notes: [
          ['Nome e ícone', o.tela],
          ['Cor do anel', 'Cada footswitch tem um anel de LED com a cor do efeito. A mesma cor aparece na tela.'],
          ['Do seu jeito', 'Ícone e imagem de fundo próprios em cada preset.']
        ] }
    ];
  }

  return {
    nav: {
      label: 'Menu principal', home: 'BFMIDI, página inicial', models: 'Modelos',
      /* `bar`: o nome na barra de baixo do celular (sem ele, o item não entra
         lá: cabem cinco). */
      main: [
        { view: 'inicio',        bar: 'Início' },
        { view: 'controladoras', label: 'Controladoras', bar: 'Modelos' },
        { view: 'comparar',      label: 'Comparar' },
        { view: 'apps',          label: 'App', bar: 'App' },
        { href: 'setlist/',      label: 'Setlist' },
        { view: 'suporte',       label: 'Suporte', bar: 'Suporte' },
        { view: 'comprar',       label: 'Comprar', bar: 'Comprar', cta: true }
      ]
    },
    newTab: 'abre em nova aba',
    soon: 'Em breve',

    /* `tag` é a etiqueta impressa no chassi. */
    ports: {
      din5:      { tag: 'DIN5',      name: 'MIDI OUT',     role: 'MIDI clássico, no cabo de 5 pinos.' },
      trs:       { tag: 'TRS',       name: 'MIDI OUT',     role: 'MIDI por cabo P10 TRS, tipo A.' },
      usbDevice: { tag: 'DEVICE',    name: 'USB para o computador', role: 'MIDI por USB, e o cabo para configurar e atualizar.' },
      usbHost:   { tag: 'HOST',      name: 'USB para os pedais',    role: 'Controla TONEX ONE, GP‑5, Nano Cortex e outros pedais USB, sem computador.' },
      dualSw:    { tag: '2SW',       name: 'Footswitches externos', role: 'Dois footswitches, num P10 TRS.' },
      exp:       { tag: 'EXP',       name: 'Pedal de expressão',    role: 'P10 TRS.' },
      v9:        { tag: '9V',        name: 'Alimentação',           role: 'Fonte de 9 V.' },
      bluetooth: { tag: 'Bluetooth', name: 'MIDI sem fio',          role: 'Bluetooth LE.', air: true },
      wifi:      { tag: 'Wi‑Fi',     name: 'App sem cabo',          role: 'Pela rede da controladora ou pela rede de casa.', air: true }
    },

    /* `cm`: [largura, profundidade]. `shot`: [largura, altura] em px da foto da
       fileira (assets/<hash>-frente.webp). `rear`: onde fica cada porta na foto
       da traseira, em % da foto [porta, x, y], da esquerda para a direita, e o
       trecho da foto que aparece (`cut`, em %).
       Sem `price`, o modelo mostra "Em breve" e não tem botão de compra. Entrou
       na loja? Ponha `price`, `store` (e `wait`, se quiser o grupo de espera). */
    models: [
      { hash: '8sw', tab: '8SW+', id: 'BFMIDI 8SW+', art: 'a', shot: [1600, 1081], cm: [18, 14],
        count: '8 footswitches', price: 1049,
        store: 'https://loja.bffx.com.br/produtos/bfmidi-s3-8sw-417n6', wait: espera('8SW+'),
        ports: ['din5', 'trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi', 'dualSw', 'exp'],
        lead: 'A completa: seis footswitches de preset, mais LIVE MODE e GLOBAL SWITCH dedicados. A única com saída DIN5.',
        alt: 'BFMIDI 8SW+ em ângulo: oito footswitches, tela acesa no banco A e o anel azul do footswitch 1.',
        facts: [['Footswitches', '8'], ['Presets no pé', '60'], ['Tela', '3,5″ colorida'], ['Saída MIDI', 'DIN5, TRS e USB'], ['Entradas', 'Expressão e 2 footswitches'], ['Tamanho', '18 × 14 cm']],
        fit: ['Ligar aparelhos com MIDI de 5 pinos (DIN5)', 'Entrar no LIVE com um footswitch só para isso', 'Ter uma função igual em todos os bancos, no GLOBAL SWITCH'],
        other: [['nano', 'Um corpo menor, com os mesmos 60 presets'], ['6sw', 'Um corpo mais raso, com 9 cm'], ['micro', 'Gastar menos, com quatro footswitches']],
        blocks: comTela('8SW+', { banco: 'seis', live: 'O GLOBAL SWITCH faz a mesma função em todos os bancos.', tela: 'Mostra os presets do banco ou os efeitos do preset.' }),
        rear: { alt: 'Traseira da BFMIDI 8SW+, com as conexões identificadas.', cut: [14, 89],
          at: [['usbDevice', 26, 60], ['dualSw', 36, 60], ['exp', 45, 59], ['din5', 55.5, 59], ['trs', 65.5, 56], ['usbHost', 75, 53], ['v9', 90, 53.5]] } },

      { hash: '6sw', tab: '6SW+', id: 'BFMIDI 6SW+', art: 'a', shot: [1600, 536], cm: [26, 9],
        count: '6 footswitches', price: 939,
        store: 'https://loja.bffx.com.br/produtos/bfmidi-3-6sw-1vsgf', wait: espera('6SW+'),
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi', 'dualSw', 'exp'],
        lead: 'Seis footswitches num corpo largo e raso, com a tela ao lado.',
        alt: 'BFMIDI 6SW+ em ângulo: seis footswitches em duas fileiras, tela acesa à esquerda e o anel azul do footswitch 1.',
        facts: [['Footswitches', '6'], ['Presets no pé', '60'], ['Tela', '3,5″ colorida'], ['Saída MIDI', 'TRS e USB'], ['Entradas', 'Expressão e 2 footswitches'], ['Tamanho', '26 × 9 cm']],
        fit: ['Um corpo raso, com 9 cm de profundidade', 'A tela à esquerda, fora da linha dos footswitches', 'Pedal de expressão e dois footswitches externos'],
        other: [['nano', 'Um corpo mais estreito, com 18 cm'], ['8sw', 'Saída DIN5 ou um footswitch só para o LIVE'], ['micro', 'Gastar menos, com quatro footswitches']],
        blocks: comTela('6SW+', { banco: 'seis', live: 'De fábrica, segurar o footswitch do preset ativo entra no LIVE. O 6 pode virar GLOBAL SWITCH, igual em todos os bancos.', tela: 'Mostra os presets do banco ou os efeitos do preset, à esquerda dos footswitches.' }),
        rear: { alt: 'Traseira da BFMIDI 6SW+, com as conexões identificadas.', cut: [25, 78],
          at: [['v9', 18.5, 56], ['dualSw', 24, 56], ['exp', 30, 55.5], ['usbHost', 47.5, 52], ['trs', 71.5, 51], ['usbDevice', 81, 49.5]] } },

      { hash: 'nano', tab: 'NANO+', id: 'BFMIDI NANO+', art: 'a', shot: [1600, 888], cm: [18, 11],
        count: '6 footswitches', price: 899,
        store: 'https://loja.bffx.com.br/produtos/bfmidi-s3-nano-1o1uu', wait: espera('NANO+'),
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi', 'dualSw', 'exp'],
        lead: 'Seis footswitches e a mesma tela num corpo compacto, 8 cm mais estreito que o da 6SW+.',
        alt: 'BFMIDI NANO+ em ângulo: seis footswitches, tela acesa no meio e o anel azul do footswitch 1.',
        facts: [['Footswitches', '6'], ['Presets no pé', '60'], ['Tela', '3,5″ colorida'], ['Saída MIDI', 'TRS e USB'], ['Entradas', 'Expressão e 2 footswitches'], ['Tamanho', '18 × 11 cm']],
        fit: ['Os 60 presets da 8SW+ em 18 × 11 cm', 'A tela no meio, entre as duas fileiras', 'Pedal de expressão e dois footswitches externos'],
        other: [['8sw', 'Saída DIN5 ou um footswitch só para o LIVE'], ['6sw', 'Um corpo mais raso, com 9 cm'], ['micro', 'Um corpo ainda menor, com 12 cm de largura']],
        blocks: comTela('NANO+', { banco: 'seis', live: 'De fábrica, segurar o footswitch do preset ativo entra no LIVE. O 6 pode virar GLOBAL SWITCH, igual em todos os bancos.', tela: 'Mostra os presets do banco ou os efeitos do preset, entre as duas fileiras de footswitches.' }),
        rear: { alt: 'Traseira da BFMIDI NANO+, com as conexões identificadas.', cut: [17, 88],
          at: [['trs', 26, 59], ['usbHost', 35.5, 55.5], ['v9', 45, 57], ['usbDevice', 63, 54.5], ['dualSw', 71, 54.5], ['exp', 78, 54]] } },

      { hash: 'micro', tab: 'MICRO S3', id: 'BFMIDI MICRO S3', art: 'a', shot: [1600, 1315], cm: [12, 11],
        count: '4 footswitches', price: 649,
        store: 'https://loja.bffx.com.br/produtos/bfmidi-3-micro-qdul0', wait: espera('MICRO S3'),
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi'],
        lead: 'Quatro footswitches e a mesma tela no corpo mais estreito da linha.',
        alt: 'BFMIDI MICRO S3 em ângulo: quatro footswitches, tela acesa no meio e o anel azul do footswitch 1.',
        facts: [['Footswitches', '4'], ['Presets no pé', '40'], ['Tela', '3,5″ colorida'], ['Saída MIDI', 'TRS e USB'], ['Entradas', 'Não tem'], ['Tamanho', '12 × 11 cm']],
        fit: ['Ocupar só 12 cm do pedalboard', 'A mesma tela de 3,5″ das maiores', 'O menor preço entre as que têm tela'],
        other: [['nano', 'Seis footswitches ou pedal de expressão'], ['8sw', 'Saída DIN5'], ['4sw', 'Quatro footswitches em linha, sem tela']],
        blocks: comTela('MICRO S3', { banco: 'quatro', live: 'De fábrica, segurar o footswitch do preset ativo entra no LIVE.', tela: 'Mostra os presets do banco ou os efeitos do preset, entre os footswitches.' }),
        rear: { alt: 'Traseira da BFMIDI MICRO S3, com as conexões identificadas.', cut: [4, 98],
          at: [['trs', 33, 61], ['usbDevice', 45.5, 58.5], ['usbHost', 60, 55], ['v9', 72, 57]] } },

      /* "Tela Estendida" é o nome do recurso no app. */
      { hash: '4sw', tab: '4SW Start', id: 'BFMIDI 4SW Start', art: 'a', shot: [1600, 374], cm: [23, 5],
        count: '4 footswitches',
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi'],
        lead: 'Quatro footswitches em linha, sem display. A tela é o celular ou o tablet que você já tem.',
        alt: 'BFMIDI 4SW Start em ângulo: quatro footswitches em linha com os anéis de LED em vermelho, azul, verde e roxo.',
        facts: [['Footswitches', '4'], ['Presets no pé', '40'], ['Tela', 'Seu celular ou tablet'], ['Saída MIDI', 'TRS e USB'], ['Entradas', 'Não tem'], ['Tamanho', '23 × 5 cm']],
        fit: ['Um corpo fino, com 5 cm de profundidade', 'Usar o celular ou o tablet como tela', 'O sistema BFMiDi completo em quatro footswitches'],
        other: [['micro', 'A tela na própria controladora'], ['nano', 'Seis footswitches ou pedal de expressão']],
        blocks: [
          { kind: 'split', sec: 'info', tablet: '4sw-tela-estendida',
            alt: 'Tela Estendida num tablet: o preset LEAD em letra grande, os efeitos DRIVE, MOD, DELAY e REVERB e os quatro presets do banco.',
            title: 'A tela é a que você já tem.',
            body: ['Abra o BFMiDi Editor num tablet ou celular ao lado do pedal. A Tela Estendida mostra o preset em letra grande, os efeitos ligados e os presets do banco.',
                   'O setlist do show roda na mesma tela, com letra e cifra.'] },
          { kind: 'pair', title: 'PRESET troca o som. LIVE controla os efeitos.', cards: [
            { photo: 'preset', alt: '4SW Start vista de cima no modo PRESET, com um anel aceso.',
              title: 'No PRESET, cada footswitch é um som', body: 'Um toque troca o preset de todos os aparelhos ligados à controladora. São dez bancos, de A a J, com quatro presets em cada.' },
            { photo: 'live', alt: '4SW Start no modo LIVE, com os quatro anéis em cores diferentes.',
              title: 'No LIVE, cada footswitch é um efeito', body: 'Liga e desliga efeitos, bate o tempo do delay, faz rampas e sequências. De fábrica, segurar o footswitch do preset ativo entra no LIVE.' }
          ] },
          { kind: 'split', photo: 'led', frame: true, alt: 'Footswitches da 4SW Start de perto, com os anéis de LED azul e verde acesos.',
            title: 'Sem tela por perto, o anel responde.',
            body: 'No PRESET, o anel aceso é o preset ativo. No LIVE, cada cor é um efeito, ligado ou desligado.' }
        ],
        rear: { alt: 'Traseira da 4SW Start: MIDI OUT, DEVICE, 9V e HOST.', cut: [30, 75],
          at: [[{ port: 'trs', tag: 'MIDI OUT', name: 'MIDI TRS' }, 18.7, 58.5], ['usbDevice', 28, 58], ['v9', 57, 58], ['usbHost', 79.5, 56.5]] } },

      /* BFX MINI LOOP: não é controladora, por isso fica fora da Comparar
         (`kind`). O painel não imprime qual P10 é SEND e qual é RETURN: não
         escreva a ordem. Não afirme estéreo nem true bypass. */
      { kind: 'loop', hash: 'loop', tab: 'Mini Loop', id: 'BFX Mini Loop', art: 'o', shot: [1600, 388], cm: [21, 5],
        count: '4 loops por MIDI', ports: [],
        lead: 'Não é controladora: ele põe até quatro pedais comuns em loops e troca a combinação inteira com um comando MIDI.',
        alt: 'BFX Mini Loop em ângulo: caixa preta baixa com o logo e as etiquetas dos quatro loops.',
        facts: [['Loops de efeito', '4'], ['Presets', '10'], ['Comando', 'MIDI TRS e USB'], ['Áudio', 'P10'], ['Tamanho', '21 × 5 cm']],
        fit: ['Ligar e desligar pedais comuns por MIDI', 'Trocar vários pedais com um toque só', 'Usar com a BFMIDI ou com outra controladora que envie PC ou CC'],
        other: [['controladoras', 'Uma controladora para comandar tudo']],
        blocks: [
          { kind: 'split', sec: 'info', photo: 'loops', frame: true, alt: 'Etiquetas dos loops do Mini Loop de perto.',
            title: 'Cada pedal no seu loop.',
            body: ['Cada loop tem SEND e RETURN em P10. Um relé põe ou tira o pedal do caminho do sinal.',
                   'Com a BFMIDI, ligue o DEVICE do Mini Loop na porta HOST da controladora: o preset que você pisa já traz os loops certos.'] },
          { kind: 'pair', title: 'Um comando para tudo, ou um por loop.', cards: [
            { photo: 'presets', alt: 'Mini Loop visto de cima.',
              title: '10 combinações prontas', body: 'Cada preset guarda quais loops ficam ligados. Um Program Change, de 0 a 9, chama a combinação.' },
            { photo: 'hero', alt: 'Mini Loop em ângulo, com as etiquetas dos loops 1 a 4 no painel.',
              title: 'Loop por loop', body: 'CC 80 a 83, um por loop: 127 liga e 0 desliga. Dá para trocar os números e o canal MIDI.' }
          ] },
          { kind: 'notes', title: 'Configuração pelo Wi‑Fi, sem instalar nada.', notes: [
            ['Rede própria', 'Entre no Wi‑Fi do Mini Loop e abra http://miniloop.local no celular ou no computador.'],
            ['Presets e loops', 'Dê nome a cada um, ligue e desligue ao vivo e veja o MIDI que está chegando.'],
            ['Backup e atualização', 'Guarde a configuração num arquivo e atualize o firmware na mesma página.']
          ] }
        ],
        rear: { alt: 'Traseira do Mini Loop, com os conectores P10 dos quatro loops, MIDI, USB-C e 9V.', cut: [34, 67],
          at: [
            [{ tag: 'IN', name: 'Entrada', role: 'O sinal da guitarra ou do pedal anterior, P10.' }, 10.5, 46.5],
            ['v9', 17, 46.5],
            [{ tag: 'LOOP 1', listTag: 'LOOP 1 a 4', nums: '3 a 6', name: 'Loops de efeito', role: 'Dois P10 por loop: um manda para o pedal, o outro recebe.' }, 26.7, 46.5],
            [{ tag: 'LOOP 2' }, 39.7, 46.5], [{ tag: 'LOOP 3' }, 53.2, 46.5], [{ tag: 'LOOP 4' }, 66.2, 46.5],
            [{ tag: 'DEVICE', name: 'USB MIDI', role: 'USB-C: liga na porta HOST da BFMIDI ou no computador.' }, 76.5, 48.5],
            [{ tag: 'OUT', name: 'Saída', role: 'O sinal para o amplificador ou o próximo pedal, P10.' }, 84, 46.5],
            [{ tag: 'MIDI', name: 'MIDI IN TRS', role: 'Recebe os comandos por cabo TRS.' }, 90.5, 46.5]
          ] } }
    ],

    pageText: {
      buy: 'Comprar na loja online', wait: 'Esgotado? Entre no grupo de espera',
      store: 'A compra é feita na loja online da BFFX, em loja.bffx.com.br.',
      soon: 'Ainda não está à venda.', ask: 'Perguntar no WhatsApp', askHref: WA,
      fit: 'É {a} sua se você quer', fitLoop: 'É o que você procura se quer', other: 'Veja outra se você quer', otherLoop: 'Veja também',
      rear: 'Conexões', others: 'Os outros modelos', compare: 'Comparar as controladoras', all: 'Ver as controladoras',
      cm: '{w} cm'
    },

    home: {
      title: 'Controladoras MIDI de palco',
      lead: 'Um toque no pé troca o som de todos os seus aparelhos MIDI, ou liga e desliga um efeito.',
      go: 'Ver os modelos', compare: 'Comparar',
      stageAlt: 'BFMIDI 8SW+ vista de frente no modo LIVE: um anel de LED de cada cor e a tela com o nome de cada efeito.',
      /* Chamadas da foto: [título, texto, x, y] em % da foto 8sw-live. */
      calls: [
        ['GLOBAL SWITCH', 'Igual em todos os bancos.', 77, 15.5],
        ['Anel de LED', 'A cor do efeito, acesa quando ele está ligado.', 79.5, 42],
        ['Footswitches 1 a 6', 'Um som ou um efeito em cada.', 80.8, 69]
      ],
      models: 'Os modelos, na mesma escala',
      how: { title: 'PRESET troca o som. LIVE controla os efeitos.', cards: [
        { photo: 'nano-preset', alt: 'NANO+ no modo PRESET: o anel do footswitch 2 aceso e a tela com os presets do banco A.',
          title: 'No PRESET, cada footswitch é um som', body: 'Pisou, todos os aparelhos trocam juntos. O anel aceso mostra qual está tocando.' },
        { photo: 'nano-live', alt: 'NANO+ no modo LIVE: um anel de cada cor e a tela com o nome de cada efeito.',
          title: 'No LIVE, cada footswitch é um efeito', body: 'Chorus, drive, delay: cada um com nome na tela e cor no anel.' }
      ] },
      works: { title: 'Funciona com o que você já tem.',
        text: 'Qualquer aparelho que recebe MIDI. Mais de 60 já vêm com os comandos nomeados no app.',
        usb: 'Pedais USB, como TONEX ONE, GP‑5 e Nano Cortex, ligam direto na controladora, sem computador.',
        /* Marca nova no modo amigável do app, nova aqui. */
        brands: ['Kemper', 'Valeton', 'IK Multimedia', 'Neural DSP', 'Line 6', 'Fractal', 'Strymon', 'Universal Audio', 'Boss',
                 'Zoom', 'Hotone', 'HeadRush', 'TC Electronic', 'Eventide', 'Darkglass', 'VTR'], end: 'e outras' },
      app: { title: 'Configure pelo celular ou pelo computador.', text: 'O BFMiDi Editor é o mesmo para todas: navegador, Windows, Mac, iPhone, iPad e Android.',
        go: 'Baixar o app', alt: 'BFMiDi Editor aberto no computador e no celular.' },
      videos: { title: 'Aprenda em vídeo', all: 'Todos os vídeos', sub: 'Inscrever-se no canal' },
      news: { title: 'Novidades', all: 'Todas as versões' }
    },

    /* Vídeos do canal BFX TECH na página inicial (até quatro). A miniatura é
       assets/news/yt-<id>.webp. */
    channel: YT,
    videos: [
      { id: 'XqIWbzxSCW8', title: 'Primeiros passos' },
      { id: 'dG6ewyOUkLs', title: 'O primeiro preset' },
      { id: '1b9tBJ_VoVo', title: 'Conhecendo o aplicativo' },
      { id: 'qKkGJ3Z4GpM', title: 'BFMiDi e Kemper Player' }
    ],

    /* Novidades: as quatro mais recentes que interessam a quem usa. As versões
       estão em production/release_history.json, na raiz do projeto. */
    timeline: TIMELINE,
    news: [
      { date: '2026-12-19', version: '16.10', title: 'Edite os presets do BOSS GT-1000 pelo app' },
      { date: '2026-12-19', version: '16.8',  title: 'SysEx nos footswitches' },
      { date: '2026-12-16', version: '16.7',  title: 'O computador chama os presets da controladora' },
      { date: '2026-12-13', version: '16.6',  title: 'FOCO: pise e veja o que o footswitch faz' }
    ],

    lineup: {
      title: 'Controladoras', lead: 'Todas têm anel de LED em cada footswitch, USB para os pedais, Bluetooth, Wi‑Fi e o mesmo app. O que muda é o tamanho, a tela e as entradas.',
      scale: 'Fotos na mesma escala.', see: 'Ver {art} {model}', buy: 'Comprar', compare: 'Comparar lado a lado'
    },

    /* A tabela: só o que MUDA de uma para outra. `fact` lê a ficha do modelo;
       `port` diz se ele tem a porta. */
    compare: {
      title: 'Comparar', lead: 'Só o que muda entre as controladoras. Em todas: anel de LED, MIDI por TRS e USB, USB para os pedais, Bluetooth, Wi‑Fi e o mesmo app.',
      yes: 'Sim', no: 'Não', price: 'Preço', pick: ['Primeira controladora', 'Segunda controladora'], feature: 'Característica', see: 'Ver', buy: 'Comprar',
      rows: [
        { label: 'Footswitches', fact: 'Footswitches' },
        { label: 'Presets no pé', fact: 'Presets no pé' },
        { label: 'Tela', fact: 'Tela' },
        { label: 'Tamanho', fact: 'Tamanho' },
        { label: 'Saída DIN5 (5 pinos)', port: 'din5' },
        { label: 'Pedal de expressão', port: 'exp' },
        { label: 'Footswitches externos', port: 'dualSw' }
      ]
    },

    store: {
      title: 'Comprar', lead: 'A venda é na loja online da BFFX, em loja.bffx.com.br. Escolha o modelo e o botão leva direto à página dele.',
      buy: 'Comprar', see: 'Ver detalhes', waitTitle: 'Esgotou?', wait: 'Fale com o Branco no WhatsApp para entrar no grupo de espera do próximo lote.', waitGo: 'Chamar no WhatsApp', waitHref: WA,
      doubt: 'Em dúvida entre duas?', compare: 'Comparar as controladoras'
    },

    support: {
      title: 'Suporte', lead: 'Atualize, aprenda e resolva.',
      groups: [
        { title: 'Atualizar e aprender', links: [
          { key: 'updater', title: 'Atualizador', text: 'Atualize a controladora e o USB Host pelo navegador, com o cabo USB.', href: UPDATER },
          { key: 'manual',  title: 'Manual', text: 'Todos os recursos, modos e conexões, com imagens do app.', href: MANUAL },
          { key: 'youtube', title: 'Vídeos', text: 'Tutoriais passo a passo no canal BFX TECH.', href: YT }
        ] },
        { title: 'Ferramentas', links: [
          { key: 'setlist', title: 'Editor de Setlist', text: 'Monte as músicas do show no navegador e leve para o app.', href: 'setlist/index.html' },
          { key: 'backup',  title: 'Backup View', text: 'Abra um backup e veja os presets, os conflitos e a saúde da controladora.', href: 'backup-view/index.html' },
          { key: 'monitor', title: 'Monitor MIDI', text: 'Veja o MIDI que chega pelo USB, com o nome de cada comando do seu pedal.', href: 'monitor-midi/index.html' },
          { key: 'freq',    title: 'Gerador de Frequência', text: 'As notas das cordas da guitarra, para testar afinadores.', href: 'https://bffx-updates.github.io/Gerador_Frequencia/' },
          { key: 'rivus',   title: 'Rivus Board Planner', text: 'Site externo: monte o pedalboard na tela e meça os cabos antes de comprar.', href: RIVUS }
        ] },
        { title: 'Falar com a BFFX', links: [
          { key: 'whatsapp', title: 'WhatsApp', text: 'Dúvidas, pedidos e suporte.', href: WA },
          { key: 'mail',     title: 'contato@bfmidi.com.br', text: 'Por e-mail.', href: 'mailto:contato@bfmidi.com.br' }
        ] }
      ]
    },

    footer: {
      note: '© BFFX · BFMIDI', end: 'Controladoras MIDI de palco',
      /* "OBD": link discreto na linha final, baixa o APK do BFX OBD. Para
         atualizar o app, troque o arquivo em obd/ e publique. */
      obd: { label: 'OBD', href: 'obd/bfx-obd.apk', file: 'BFX-OBD.apk', title: 'Baixar o app BFX OBD para Android (APK)' },
      cols: [
        { title: 'Modelos', models: true },
        { title: 'App e ferramentas', links: [
          { label: 'BFMiDi Editor', href: '#apps' }, { label: 'Editor de Setlist', href: 'setlist/' }, { label: 'Atualizador', href: UPDATER },
          { label: 'Backup View', href: 'backup-view/index.html' }, { label: 'Monitor MIDI', href: 'monitor-midi/index.html' }, { label: 'Rivus Board Planner', href: RIVUS }
        ] },
        { title: 'Suporte', links: [
          { label: 'Suporte e ferramentas', href: '#suporte' }, { label: 'Manual', href: MANUAL }, { label: 'Vídeos no YouTube', href: YT },
          { label: 'WhatsApp', href: WA }, { label: 'contato@bfmidi.com.br', href: 'mailto:contato@bfmidi.com.br' }
        ] },
        { title: 'Loja', links: [
          { label: 'Comprar', href: '#comprar' }, { label: 'Comparar', href: '#comparar' }, { label: 'Loja online', href: 'https://loja.bffx.com.br' }
        ] }
      ]
    }
  };
})();
