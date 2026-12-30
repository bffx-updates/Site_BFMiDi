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
  var UPDATER = 'https://bffx-updates.github.io/Update_BFMiDi_v17/';
  var UPDATER_LOOP = 'https://bffx-updates.github.io/Update_MiniLoop/';
  var TIMELINE = UPDATER + 'timeline.html';
  var MANUAL = 'https://bffx-updates.github.io/MANUAL_USER/';
  var RIVUS = 'https://www.rivusboardplanner.com/';

  function espera(nome, marca) {
    return WA + '?text=' + encodeURIComponent('Olá Branco! Quero entrar no grupo de espera do próximo lote ' + (marca || 'da BFMIDI') + ' ' + nome + '.');
  }

  /* As quatro com tela dividem a mesma página e só trocam o que têm de
     diferente. `photo` vira assets/fotos/<hash>-<photo>.webp e `screen` vira
     assets/fotos/tela-<screen>.webp (a tela, com 6 ou 4 blocos). */
  function comTela(nome, o) {
    var n = o.banco === 'seis' ? 6 : 4;
    return [
      { kind: 'pair', sec: 'info', title: 'PRESET troca o som. LIVE controla os efeitos.', cards: [
        { screen: 'preset-' + n, alt: 'A tela no modo PRESET: os presets do banco A, com o A1 escolhido.',
          title: 'No PRESET, cada footswitch é um som', body: 'Um toque troca o preset de todos os aparelhos ligados à controladora. São dez bancos, de A a J, com ' + o.banco + ' presets em cada. Pise de novo no que está tocando para ir ao próximo banco.' },
        { screen: 'live-' + n, alt: 'A tela no modo LIVE: o nome de cada efeito, com DELAY e REVERB ligados.',
          title: 'No LIVE, cada footswitch é um efeito', body: 'Liga e desliga efeitos, bate o tempo do delay, faz rampas e sequências. São 12 modos para escolher. ' + o.live }
      ] },
      { kind: 'split', photo: 'perto', alt: 'A tela e os footswitches da ' + nome + ' de perto.',
        title: 'A tela diz onde você está.', notes: [
          ['Nome e estado', o.tela],
          ['Cor do anel', 'Cada footswitch tem um anel de LED, na cor que você escolher.'],
          ['Do seu jeito', 'Ícone e imagem de fundo próprios em cada preset.']
        ] }
    ];
  }

  return {
    nav: {
      models: 'Modelos',
      /* `cta`: o botão no canto. No celular os outros ficam no Menu. */
      open: 'Menu',
      main: [
        { view: 'controladoras', label: 'Modelos' },
        { view: 'comparar',      label: 'Comparar' },
        { view: 'apps',          label: 'App' },
        { href: 'setlist/',      label: 'Setlist' },
        { view: 'suporte',       label: 'Suporte' },
        { view: 'comprar',       label: 'Comprar', cta: true }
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
      v9:        { tag: '9V',        name: 'Alimentação',           role: 'Fonte de 9 V de pedal, centro negativo.' },
      bluetooth: { tag: 'Bluetooth', name: 'MIDI sem fio',          role: 'Bluetooth LE.', air: true },
      wifi:      { tag: 'Wi‑Fi',     name: 'App sem cabo',          role: 'Pela rede da controladora ou pela rede de casa.', air: true }
    },

    /* `cm`: [largura, profundidade]. `x`: onde o modelo está na foto dos seis
       (assets/fotos/linha.webp), em %. As fotos de cada um: <hash>-capa, -cel
       (a capa no celular), -topo (os cartões, todos na mesma escala) e
       -traseira, em assets/fotos/. `rear`: onde fica cada porta na foto
       da traseira, em % da foto [porta, x, y], da esquerda para a direita.
       Sem `price`, o modelo mostra "Em breve". Com `price` e sem `store`, mostra
       o preço, sem botão de compra. Entrou na loja? Ponha `store` (e `wait`, se
       quiser o grupo de espera). */
    models: [
      { hash: '8sw', x: 9.9, tab: '8SW+', id: 'BFMIDI 8SW+', art: 'a', cm: [18, 14],
        screenAt: 'No alto', live: true,
        count: '8 footswitches', price: 1049,
        store: 'https://loja.bffx.com.br/produtos/bfmidi-s3-8sw-417n6', wait: espera('8SW+'),
        ports: ['din5', 'trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi', 'dualSw', 'exp'],
        lead: 'A completa: seis footswitches de preset, um só para o LIVE e um com a mesma função em todos os bancos. A única com saída DIN5, o MIDI de 5 pinos.',
        alt: 'BFMIDI 8SW+ vista de cima: oito footswitches, tela acesa no banco A e o anel azul do footswitch 1.',
        facts: [['Footswitches', '8'], ['Presets no pé', '60'], ['Tela', '3,5″ colorida'], ['Saída MIDI', '5 pinos (DIN5), TRS e USB'], ['Entradas', 'Expressão e 2 footswitches'], ['Largura × profundidade', '18 × 14 cm']],
        fit: ['Ligar aparelhos com MIDI de 5 pinos (DIN5)', 'Entrar no LIVE com um footswitch só para isso', 'Ter uma função igual em todos os bancos, no GLOBAL SWITCH'],
        other: [['nano', 'Um corpo menor, com os mesmos 60 presets'], ['6sw', 'Um corpo com só 9 cm de profundidade'], ['micro', 'Gastar menos, com quatro footswitches']],
        blocks: comTela('8SW+', { banco: 'seis', live: 'O LIVE MODE entra e sai do LIVE. O GLOBAL SWITCH faz a mesma função em todos os bancos.', tela: 'Mostra os presets do banco ou os efeitos do preset.' }),
        rear: { alt: 'Traseira da BFMIDI 8SW+, com as conexões identificadas.',
          at: [['usbDevice', 27.4, 55.1], ['dualSw', 34.8, 56.1], ['exp', 42, 56.1], ['din5', 50.6, 59.3], ['trs', 58.8, 56.1], ['usbHost', 67, 51.9], ['v9', 80.1, 55.1]] } },

      { hash: '6sw', x: 27.4, tab: '6SW+', id: 'BFMIDI 6SW+', art: 'a', cm: [26, 9],
        screenAt: 'À esquerda',
        count: '6 footswitches', price: 939,
        store: 'https://loja.bffx.com.br/produtos/bfmidi-3-6sw-1vsgf', wait: espera('6SW+'),
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi', 'dualSw', 'exp'],
        lead: 'Seis footswitches num corpo largo, com só 9 cm de profundidade e a tela ao lado.',
        alt: 'BFMIDI 6SW+ vista de cima: seis footswitches em duas fileiras, tela acesa à esquerda e o anel azul do footswitch 1.',
        facts: [['Footswitches', '6'], ['Presets no pé', '60'], ['Tela', '3,5″ colorida'], ['Saída MIDI', 'TRS e USB'], ['Entradas', 'Expressão e 2 footswitches'], ['Largura × profundidade', '26 × 9 cm']],
        fit: ['Um corpo com só 9 cm de profundidade', 'A tela à esquerda, fora da linha dos footswitches', 'Pedal de expressão e dois footswitches externos'],
        other: [['nano', 'Um corpo mais estreito, com 18 cm'], ['8sw', 'Saída DIN5 ou um footswitch só para o LIVE'], ['micro', 'Gastar menos, com quatro footswitches']],
        blocks: comTela('6SW+', { banco: 'seis', live: 'De fábrica, segurar o footswitch do preset ativo entra no LIVE. O 6 pode virar GLOBAL SWITCH, igual em todos os bancos.', tela: 'Mostra os presets do banco ou os efeitos do preset, à esquerda dos footswitches.' }),
        rear: { alt: 'Traseira da BFMIDI 6SW+, com as conexões identificadas.',
          at: [['v9', 16.2, 52.1], ['dualSw', 21.2, 53], ['exp', 26.4, 53], ['usbHost', 43.3, 49.4], ['trs', 67.4, 53], ['usbDevice', 77.7, 52.1]] } },

      { hash: 'nano', x: 44.9, tab: 'NANO+', id: 'BFMIDI NANO+', art: 'a', cm: [18, 11],
        screenAt: 'No meio',
        count: '6 footswitches', price: 899,
        store: 'https://loja.bffx.com.br/produtos/bfmidi-s3-nano-1o1uu', wait: espera('NANO+'),
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi', 'dualSw', 'exp'],
        lead: 'Seis footswitches e a mesma tela num corpo compacto, 8 cm mais estreito que o da 6SW+.',
        alt: 'BFMIDI NANO+ vista de cima: seis footswitches, tela acesa no meio e o anel azul do footswitch 1.',
        facts: [['Footswitches', '6'], ['Presets no pé', '60'], ['Tela', '3,5″ colorida'], ['Saída MIDI', 'TRS e USB'], ['Entradas', 'Expressão e 2 footswitches'], ['Largura × profundidade', '18 × 11 cm']],
        fit: ['Os 60 presets da 8SW+ em 18 × 11 cm', 'A tela no meio, entre as duas fileiras', 'Pedal de expressão e dois footswitches externos'],
        other: [['8sw', 'Saída DIN5 ou um footswitch só para o LIVE'], ['6sw', 'Um corpo com só 9 cm de profundidade'], ['micro', 'Um corpo ainda menor, com 12 cm de largura']],
        blocks: comTela('NANO+', { banco: 'seis', live: 'De fábrica, segurar o footswitch do preset ativo entra no LIVE. O 6 pode virar GLOBAL SWITCH, igual em todos os bancos.', tela: 'Mostra os presets do banco ou os efeitos do preset, entre as duas fileiras de footswitches.' }),
        rear: { alt: 'Traseira da BFMIDI NANO+, com as conexões identificadas.',
          at: [['trs', 26.7, 54.7], ['usbHost', 34.4, 50.4], ['v9', 41.6, 53.6], ['usbDevice', 56.9, 53.6], ['dualSw', 63.6, 54.7], ['exp', 69.7, 54.7]] } },

      { hash: 'micro', x: 57.5, tab: 'MICRO S3', id: 'BFMIDI MICRO S3', art: 'a', cm: [12, 11],
        screenAt: 'No meio',
        count: '4 footswitches', price: 649,
        store: 'https://loja.bffx.com.br/produtos/bfmidi-3-micro-qdul0', wait: espera('MICRO S3'),
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi'],
        lead: 'Quatro footswitches e a mesma tela no corpo mais estreito da linha.',
        alt: 'BFMIDI MICRO S3 vista de cima: quatro footswitches, tela acesa no meio e o anel azul do footswitch 1.',
        facts: [['Footswitches', '4'], ['Presets no pé', '40'], ['Tela', '3,5″ colorida'], ['Saída MIDI', 'TRS e USB'], ['Entradas', 'Não tem'], ['Largura × profundidade', '12 × 11 cm']],
        fit: ['Ocupar só 12 cm do pedalboard', 'A mesma tela de 3,5″ das maiores', 'O menor preço entre as que têm tela'],
        other: [['nano', 'Seis footswitches ou pedal de expressão'], ['8sw', 'Saída DIN5'], ['4sw', 'Quatro footswitches em linha, sem tela']],
        blocks: comTela('MICRO S3', { banco: 'quatro', live: 'De fábrica, segurar o footswitch do preset ativo entra no LIVE.', tela: 'Mostra os presets do banco ou os efeitos do preset, entre os footswitches.' }),
        rear: { alt: 'Traseira da BFMIDI MICRO S3, com as conexões identificadas.',
          at: [['trs', 36.8, 55.1], ['usbDevice', 44, 53.9], ['usbHost', 52.6, 50.4], ['v9', 60, 53.9]] } },

      /* "Tela Estendida" é o nome do recurso no app. */
      { hash: '4sw', x: 71.7, tab: '4SW Start', id: 'BFMIDI 4SW Start', art: 'a', cm: [23, 5],
        screenAt: 'Sem tela',
        count: '4 footswitches', price: 559,
        store: 'https://loja.bffx.com.br/produtos/bfmidi-4sw-start', wait: espera('4SW Start'),
        ports: ['trs', 'usbDevice', 'usbHost', 'bluetooth', 'wifi'],
        lead: 'Quatro footswitches em linha, sem display. A tela é o celular ou o tablet que você já tem.',
        alt: 'BFMIDI 4SW Start vista de cima: quatro footswitches em linha e o anel azul do footswitch 1.',
        facts: [['Footswitches', '4'], ['Presets no pé', '40'], ['Tela', 'Seu celular ou tablet'], ['Saída MIDI', 'TRS e USB'], ['Entradas', 'Não tem'], ['Largura × profundidade', '23 × 5 cm']],
        fit: ['Um corpo fino, com 5 cm de profundidade', 'Usar o celular ou o tablet como tela', 'O sistema BFMIDI completo em quatro footswitches'],
        other: [['micro', 'A tela na própria controladora'], ['nano', 'Seis footswitches ou pedal de expressão']],
        blocks: [
          { kind: 'split', sec: 'info', tablet: '4sw-tela-estendida',
            alt: 'Tela Estendida num tablet: o preset LEAD em letra grande, os efeitos DRIVE, MOD, DELAY e REVERB e os quatro presets do banco.',
            title: 'A tela é a que você já tem.',
            body: ['Abra o BFMiDi Editor num tablet ou celular ao lado do pedal. A Tela Estendida mostra o preset em letra grande, os efeitos ligados e os presets do banco.',
                   'O setlist do show roda na mesma tela, com letra e cifra.'] },
          { kind: 'pair', title: 'PRESET troca o som. LIVE controla os efeitos.', cards: [
            { photo: 'preset', alt: '4SW Start no modo PRESET: um anel aceso, o do som que está tocando.',
              title: 'No PRESET, cada footswitch é um som', body: 'Um toque troca o preset de todos os aparelhos ligados à controladora. São dez bancos, de A a J, com quatro presets em cada. Pise de novo no que está tocando para ir ao próximo banco.' },
            { photo: 'live', alt: '4SW Start no modo LIVE: dois anéis acesos, os dos efeitos ligados.',
              title: 'No LIVE, cada footswitch é um efeito', body: 'Liga e desliga efeitos, bate o tempo do delay, faz rampas e sequências. De fábrica, segurar o footswitch do preset ativo entra no LIVE.' }
          ] },
          { kind: 'split', photo: 'perto', alt: 'Footswitches da 4SW Start de perto, com o anel do 1 aceso.',
            title: 'Sem tela por perto, o anel responde.',
            body: 'No PRESET, o anel aceso é o som que está tocando. No LIVE, cada anel mostra se o efeito está ligado.' }
        ],
        rear: { alt: 'Traseira da 4SW Start: MIDI OUT, DEVICE, 9V e HOST.',
          at: [[{ port: 'trs', tag: 'MIDI OUT', name: 'MIDI TRS' }, 21.9, 57.4], ['usbDevice', 29.9, 56.6], [{ port: 'v9', role: 'Fonte de 9 V de pedal, centro negativo. Consome 250 mA.' }, 54.6, 56.4], ['usbHost', 73.9, 53.5]] } },

      /* BFX MINI LOOP: não é controladora, por isso fica fora da Comparar
         (`kind`). O painel não imprime qual P10 é SEND e qual é RETURN: não
         escreva a ordem. Não afirme estéreo nem true bypass. */
      { kind: 'loop', hash: 'loop', x: 89.1, tab: 'Mini Loop', id: 'BFX Mini Loop', art: 'o', cm: [21, 5],
        count: '4 loops por MIDI', price: 649, ports: ['bluetooth'],
        store: 'https://loja.bffx.com.br/produtos/bfx-mini-loop', wait: espera('Mini Loop', 'do BFX'),
        lead: 'Não é controladora: ele põe até quatro pedais comuns em loops e troca a combinação inteira com um comando MIDI, por cabo ou por Bluetooth.',
        alt: 'BFX Mini Loop visto de cima: caixa preta baixa com o logo e as etiquetas dos quatro loops.',
        facts: [['Loops de efeito', '4'], ['Combinações prontas', '16'], ['Presets seus', '10'], ['Comando', 'Bluetooth, USB e MIDI TRS'], ['Áudio', 'P10'], ['Largura × profundidade', '21 × 5 cm']],
        fit: ['Ligar e desligar pedais comuns por MIDI', 'Trocar vários pedais com um toque só', 'Usar com a BFMIDI sem passar cabo MIDI, ou com outra controladora que envie PC ou CC'],
        other: [['controladoras', 'Uma controladora para comandar tudo']],
        blocks: [
          { kind: 'split', sec: 'info', photo: 'loops', alt: 'Etiquetas dos loops do Mini Loop de perto.',
            title: 'Cada pedal no seu loop.',
            body: ['Cada loop tem SEND e RETURN em P10. Um relé põe ou tira o pedal do caminho do sinal.',
                   'Com a BFMIDI, ele conecta por Bluetooth, sem cabo MIDI: o preset que você pisa já traz os loops certos. Se preferir cabo, ligue o DEVICE do Mini Loop na porta HOST da controladora.'] },
          { kind: 'pair', title: 'Um comando para tudo, ou um por loop.', cards: [
            { photo: 'topo', alt: 'Mini Loop visto de cima.',
              title: '16 combinações prontas', body: 'Todas as combinações dos quatro loops já vêm prontas. No app da BFMIDI, escolha pelo nome, como Loops 1 + 3. Em outra controladora, use os Program Changes 100 a 115.' },
            { photo: 'perto', alt: 'Logo BFX Mini Loop de perto, com o símbolo do infinito em azul.',
              title: 'Loop por loop', body: 'CC 80 a 83, um por loop: 127 liga e 0 desliga. Dá para trocar os números e o canal MIDI.' }
          ] },
          { kind: 'notes', title: 'Configuração pelo Wi‑Fi, sem instalar nada.', notes: [
            ['Rede própria', 'Entre no Wi‑Fi do Mini Loop e abra http://miniloop.local no celular ou no computador.'],
            ['Presets e loops', 'Dê nome aos loops e guarde até 10 presets seus, chamados pelos Program Changes 0 a 9. Ligue e desligue ao vivo e veja o MIDI que está chegando.'],
            ['Backup e atualização', 'Guarde a configuração num arquivo e atualize o firmware na mesma página. Ou atualize com o cabo USB, no computador.', 'Abrir o atualizador', UPDATER_LOOP]
          ] }
        ],
        rear: { alt: 'Traseira do Mini Loop, com os conectores P10 dos quatro loops, MIDI, USB-C e 9V.',
          at: [
            [{ tag: 'IN', name: 'Entrada', role: 'O sinal da guitarra ou do pedal anterior, P10.' }, 10.6, 56.1],
            [{ port: 'v9', role: 'Fonte de 9 V.' }, 16.8, 56.1],
            [{ tag: 'LOOP 1', listTag: 'LOOP 1 a 4', nums: '3 a 6', name: 'Loops de efeito', role: 'Dois P10 por loop: um manda para o pedal, o outro recebe.' }, 26.2, 56.1],
            [{ tag: 'LOOP 2' }, 38.8, 56.1], [{ tag: 'LOOP 3' }, 51.3, 56.1], [{ tag: 'LOOP 4' }, 63.8, 56.1],
            [{ tag: 'DEVICE', name: 'USB MIDI', role: 'USB-C: liga na porta HOST da BFMIDI ou no computador.' }, 74, 59.4],
            [{ tag: 'OUT', name: 'Saída', role: 'O sinal para o amplificador ou o próximo pedal, P10.' }, 80.7, 56.1],
            [{ tag: 'MIDI', name: 'MIDI IN TRS', role: 'Recebe os comandos por cabo TRS.' }, 86.9, 56.1]
          ] } }
    ],

    pageText: {
      buy: 'Comprar na loja online', wait: 'Se estiver esgotado, entre no grupo de espera',
      store: 'A compra é na loja da BFX, a empresa da BFMIDI, em loja.bffx.com.br.',
      soon: 'Ainda não está à venda.', ask: 'Perguntar no WhatsApp', askHref: WA,
      fit: 'É {a} sua se você quer', fitLoop: 'É o que você procura se quer', other: 'Veja outra se você quer', otherLoop: 'Veja também',
      rear: 'Conexões', others: 'Os outros modelos', compare: 'Comparar as controladoras', all: 'Ver as controladoras'
    },

    home: {
      title: 'Controladoras MIDI de palco',
      /* A capa: a frase e a foto de um modelo, que ganha um link com o preço. */
      hero: { model: '8sw', text: 'Um toque troca o som de todos os seus aparelhos MIDI ao mesmo tempo.', go: 'Ver os modelos', href: '#controladoras' },
      /* Os dois cartões (assets/fotos/<photo>.webp). */
      duo: [
        { photo: 'cartao-controladoras', alt: '8SW+, 6SW+ e MICRO S3 vistas de cima.', title: 'Controladoras', text: 'De quatro a oito footswitches.', go: 'Ver os modelos', href: '#controladoras' },
        { photo: 'cartao-loop', alt: 'BFX Mini Loop visto de cima.', title: 'Mini Loop', text: 'Liga e desliga pedais que não têm MIDI.', go: 'Ver o Mini Loop', href: '#loop' }
      ],
      models: 'Escolha pelo tamanho', modelsAlt: 'Os seis lado a lado, vistos de cima, na mesma escala.',
      works: { title: 'Funciona com os seus aparelhos MIDI.',
        text: 'Qualquer aparelho que recebe MIDI. Mais de 60 já vêm com os comandos nomeados no app:',
        usb: 'Pedais USB, como TONEX ONE, GP‑5 e Nano Cortex, ligam direto na controladora, sem computador.',
        /* Marca nova no modo amigável do app, nova aqui. */
        brands: ['Kemper', 'Valeton', 'IK Multimedia', 'Neural DSP', 'Line 6', 'Fractal', 'Strymon', 'Universal Audio', 'Boss',
                 'Zoom', 'Hotone', 'HeadRush', 'TC Electronic', 'Eventide', 'Darkglass', 'VTR'], end: 'e outras' },
      app: { title: 'Configure pelo celular ou pelo computador', text: 'Grátis no iPhone, iPad, Android, Windows e Mac, e no Chrome ou Edge do computador.',
        go: 'Baixar o app', alt: 'BFMiDi Editor aberto no computador e no celular.' },
      faq: { title: 'Perguntas frequentes', list: [
        ['O que uma controladora MIDI faz?', 'Ela manda os comandos que você mandaria mexendo em cada pedal. Um toque troca o preset do amp, do delay e do reverb ao mesmo tempo.'],
        ['Funciona com os meus pedais?', 'Funciona com qualquer aparelho que recebe MIDI. Mais de 60 já vêm com os comandos nomeados no app. Pedais USB, como TONEX ONE, GP‑5 e Nano Cortex, ligam direto na controladora, sem computador.'],
        ['Preciso de computador para configurar?', 'Não. O BFMiDi Editor roda no celular, no tablet e no computador: iPhone, iPad, Android, Windows, Mac e navegador.'],
        ['E os pedais que não têm MIDI?', 'Para eles existe o Mini Loop, com quatro loops comandados por MIDI.'],
        ['Qual modelo escolher?', 'A 8SW+ é a completa, com saída DIN5. A NANO+ tem os mesmos 60 presets num corpo menor. A 6SW+ é a mais rasa das que têm tela, com 9 cm, e a tela fica ao lado dos footswitches. A MICRO S3 ocupa só 12 cm do pedalboard.']
      ] }
    },

    /* Vídeos do canal BFX TECH na página Suporte (até quatro). A miniatura é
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
      title: 'Modelos', lead: 'As controladoras têm anel de LED em cada footswitch, USB para os pedais, Bluetooth, Wi‑Fi e o mesmo app. O que muda é o tamanho, a tela e as entradas. O Mini Loop comanda pedais sem MIDI.',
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
        { label: 'Largura × profundidade', fact: 'Largura × profundidade' },
        { label: 'Posição da tela', key: 'screenAt' },
        { label: 'Saída DIN5 (plugue MIDI redondo)', port: 'din5' },
        { label: 'Pedal de expressão', port: 'exp' },
        { label: 'Footswitches externos', port: 'dualSw' },
        { label: 'Footswitch só para o LIVE (os efeitos)', key: 'live' }
      ]
    },

    store: {
      title: 'Comprar', lead: 'A venda é na loja da BFX, a empresa da BFMIDI, em loja.bffx.com.br. O botão leva direto à página do modelo.',
      buy: 'Comprar', see: 'Ver detalhes', waitTitle: 'Se estiver esgotado', wait: 'Fale com a gente no WhatsApp para entrar no grupo de espera do próximo lote.', waitGo: 'Chamar no WhatsApp', waitHref: WA,
      doubt: 'Em dúvida entre duas?', compare: 'Comparar as controladoras'
    },

    support: {
      title: 'Suporte', lead: 'Atualize, aprenda e resolva.',
      videos: { title: 'Aprenda em vídeo', all: 'Todos os vídeos' }, news: { title: 'Novidades do app e da controladora', all: 'Todas as versões' },
      groups: [
        { title: 'Atualizar e aprender', links: [
          { key: 'updater', title: 'Atualizador', text: 'Atualize a controladora e o USB Host pelo navegador, com o cabo USB.', href: UPDATER },
          { key: 'updater', title: 'Atualizador do Mini Loop', text: 'Atualize o Mini Loop pelo navegador, com o cabo USB.', href: UPDATER_LOOP },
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
        { title: 'Falar com a gente', links: [
          { key: 'whatsapp', title: 'WhatsApp', text: 'Dúvidas, pedidos e suporte.', href: WA },
          { key: 'mail',     title: 'contato@bfmidi.com.br', text: 'Por e-mail.', href: 'mailto:contato@bfmidi.com.br' }
        ] }
      ]
    },

    footer: {
      note: '© BFX · BFMIDI', end: 'Controladoras MIDI de palco',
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
