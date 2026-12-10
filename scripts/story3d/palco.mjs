/* O palco da Visão geral (8SW+ e NANO+) e do topo do Início, com as FOTOS do estúdio do Blender (F3 do
   PLANO_LANDING_FOTOS_BLENDER.md, dez/2026). Vira js/story3d.js pelo
   scripts/story3d/build.mjs; quem o carrega e decide QUANDO é o js/story.js.

   Cada trecho da página é um ÂNGULO fotografado no estúdio 2 do kit de vídeo
   (Cycles, 128 amostras) e animado pelo compositor do kit
   (marketing/KIT_VIDEO/01_CONTROLADORA_3D/scripts/palco_foto.mjs, importado
   direto, sem cópia): os anéis acendem em qualquer cor e jogam luz no metal,
   a tecla desce de verdade e a tela mostra o que este arquivo desenha.

   - Dentro do mesmo ângulo a câmera é zoom + enquadramento, perseguindo o
     trecho atual com amortecimento (pode trocar de alvo no meio).
   - Entre ângulos vizinhos, um CLIPE renderizado no Blender (F5, 09/dez/2026,
     pedido do dono: "quero que as controladoras mudem de posição naturalmente,
     dando zoom ou rotacionando"): a câmera do estúdio voa de um ângulo ao outro,
     com a mesma luz e lente das fotos. O quadro composto (anéis, tela) apaga
     em 0,15 s no começo e acende no último quadro do clipe. Sem clipe para o
     par, ou com o clipe ainda descendo, a passagem curta de antes: o novo
     entra 6% mais perto e assenta, o antigo sai avançando um pouco.
     Movimento reduzido: corte seco.
   - Os ângulos descem sob demanda (o do trecho e os vizinhos) e os que
     ficaram dois trechos para trás são soltos da memória da placa.
   - As fotos: assets/story8sw/<1800|1000>/, geradas por
     scripts/story_fotos/preparar.py a partir do estudio2/ do kit.

   A tela da controladora é desenhada aqui, no jeito minimalista do firmware.
   As telas do kit não servem: mostram marcas de terceiros. */
import { criarPalcoFoto } from '../../../marketing/KIT_VIDEO/01_CONTROLADORA_3D/scripts/palco_foto.mjs';

/* Cores dos anéis: as da foto da 8SW+ (painel "Classic Rock" do kit).
   Índices: 0 LIVE MODE, 1..3 FS 1..3, 4..6 FS 4..6, 7 GLOBAL SWITCH. */
const COR = { live: 0x2f63ff, fs1: 0x608aff, fs2: 0xff4226, fs3: 0xfd0640, fs4: 0x6c16ff, fs5: 0xffca76, fs6: 0x1f6bff, glob: 0x00deb3 };
const AZUL = 0x3b8cff;
const PRESETS = ['LIMPO', 'CRUNCH', 'SOLO', 'BALADA', 'AMBIENTE', 'PESADO'];
const EFEITOS = [
  { nome: 'COMP', cor: COR.fs1 }, { nome: 'DRIVE', cor: COR.fs2 }, { nome: 'BOOST', cor: COR.fs3 },
  { nome: 'CHORUS', cor: COR.fs4 }, { nome: 'TAP', sub: '120 BPM', cor: COR.fs5 }, { nome: 'DELAY', cor: COR.fs6 }
];

/* Cada trecho: o ângulo, o zoom (1 = o quadro de referência do ângulo
   inteiro no palco) e o ponto que fica no meio. `foco` é uma das receitas de
   lerPontos() abaixo, e `desvio` o empurra (em frações do quadro de referência).
   `tela`, `aneis` e `demo` dizem o que a controladora mostra. */
const CENAS = {
  hero:     { angulo: 'heroi',    escala: .94,  foco: 'objeto',  tela: 'preset', aneis: 'preset' },
  controle: { angulo: 'saidas',   escala: .84,  foco: 'objeto',  tela: 'preset', aneis: 'preset' },   /* 3/4 de trás: DIN5, TRS, USB e HOST com o tampo (09/12) */
  preset:   { angulo: 'geral',    escala: 1.28, foco: 'fs123',   desvio: [0, -.03], tela: 'preset', aneis: 'preset', demo: 'presets' },
  live:     { angulo: 'geral',    escala: 1.12, foco: 'objeto',  desvio: [0, -.04], tela: 'live',   aneis: 'live',   demo: 'stomp' },
  tela:     { angulo: 'tela',     escala: .9,   foco: 'objeto',  tela: 'live',   aneis: 'live' },   /* vista mais aberta: as duas fileiras (09/12) */
  conexoes: { angulo: 'traseira', escala: .86,  foco: 'objeto',  exposicao: -.1, tela: 'live', aneis: 'todos' },   /* a foto nova já ilumina as portas (09/12) */
  final:    { angulo: 'heroi',    escala: 1.02, foco: 'objeto',  tela: 'live',   aneis: 'todos' }
};
/* A NANO+ (09/12/2026): os mesmos trechos nas fotos do estudio2_nano/ (sem DIN5,
   6 chaves; as posições 0 e 7 do JSON ficam fora do quadro e nunca acendem). */
const CENAS_NANO = {
  hero:     { angulo: 'heroi',    escala: .94,  foco: 'objeto',  tela: 'preset', aneis: 'preset' },
  controle: { angulo: 'saidas',   escala: .84,  foco: 'objeto',  tela: 'preset', aneis: 'preset' },
  preset:   { angulo: 'geral',    escala: 1.24, foco: 'fs123',   desvio: [0, -.03], tela: 'preset', aneis: 'preset', demo: 'presets' },
  live:     { angulo: 'geral',    escala: 1.08, foco: 'objeto',  desvio: [0, -.02], tela: 'live',   aneis: 'live',   demo: 'stomp' },
  tela:     { angulo: 'tela',     escala: .9,   foco: 'objeto',  tela: 'live',   aneis: 'live' },
  conexoes: { angulo: 'traseira', escala: .86,  foco: 'objeto',  exposicao: -.1, tela: 'live', aneis: 'todos' },
  final:    { angulo: 'heroi',    escala: 1.02, foco: 'objeto',  tela: 'live',   aneis: 'todos' }
};
/* 6SW+: a tela fica à esquerda das teclas; no trecho dos presets o quadro
   pega a caixa inteira (com fs123 a tela saía pela esquerda). A caixa é
   comprida e fica pequena nas vistas de 3/4: chega mais perto. */
const CENAS_6SW = { ...CENAS_NANO,
  controle: { ...CENAS_NANO.controle, escala: .98 },
  preset:   { ...CENAS_NANO.preset, escala: 1.12, foco: 'objeto', desvio: [0, -.02] },
  live:     { ...CENAS_NANO.live, escala: 1.12 }
};
/* MICRO S3: o molde da NANO+. */
const POR_MODELO = { '8sw': CENAS, nano: CENAS_NANO, '6sw': CENAS_6SW, micro: CENAS_NANO };
const CONTORNO = 'rgb(110,160,255)';   // a luz fria atrás da caixa (separa a chapa preta do fundo)
const TRANSICAO = 650;   // ms da passagem entre ângulos (sem clipe)
const CLIPE_ENTRA = 180; // ms em que o quadro composto apaga sobre o começo do clipe
const CLIPE_SAI = 240;   // ms em que o quadro composto acende sobre o último quadro
const EV_ESTUDIO2 = -.85;  // a exposição das fotos do estúdio 2 (o padrão do kit)
/* O vídeo do clipe: em cima a cor, embaixo a transparência (em cinza), porque o
   H.264 não tem canal alfa e toca em qualquer navegador. Gerado por
   scripts/story_fotos/clipes_video.sh a partir dos quadros do clipes.py. */
const CLIPE_FRAG = `precision highp float;
varying vec2 p;
uniform sampler2D tx; uniform vec2 E, pan; uniform float ev, contraste;
vec3 tom(vec3 c){ return mix(c,c*c*(3.-2.*c),contraste); }
void main(){
  vec2 uv=.1+((p-.5)*E+.5+pan)*.8;   // o quadro de referência é o miolo 80% do clipe
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){ gl_FragColor=vec4(0.); return; }
  uv.y=clamp(uv.y,.002,.998);
  vec3 c=texture2D(tx,vec2(uv.x,uv.y*.5)).rgb;
  float a=texture2D(tx,vec2(uv.x,.5+uv.y*.5)).r;
  a=clamp((a-.004)/.992,0.,1.);
  c=tom(pow(pow(c,vec3(2.2))*exp2(ev),vec3(1./2.2)));
  gl_FragColor=vec4(c*a,a);
}`;
const passo = (u) => u * u * u * (u * (u * 6 - 15) + 10);   // o mesmo do clipes.py (smootherstep)

/* Toca os clipes num WebGL próprio (pequeno) e devolve o quadro pronto. */
function criarClipes(base, larg, meta) {
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const sh = (tipo, src) => { const o = gl.createShader(tipo); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 v;varying vec2 p;void main(){p=vec2(v.x*.5+.5,.5-v.y*.5);gl_Position=vec4(v,0.,1.);}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, CLIPE_FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'v');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const U = Object.fromEntries(['E', 'pan', 'ev', 'contraste'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  gl.clearColor(0, 0, 0, 0);

  const soltarVideo = (v) => { v.removeAttribute('src'); v.load(); if (v._url) URL.revokeObjectURL(v._url); v._url = null; };
  const videos = new Map();   // chave ('heroi-saidas' ou 'heroi-saidas-rev') → <video>
  function video(chave) {
    let v = videos.get(chave);
    if (!v) {
      v = document.createElement('video');
      v.muted = true; v.defaultMuted = true; v.playsInline = true;
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.preload = 'auto';
      /* O arquivo inteiro desce antes (é pequeno) e vira um endereço local: o vídeo fica
         pronto para tocar do começo ao fim sem esperar a rede no meio da passagem. */
      v._pronto = fetch(base + 'passagens/' + larg + '/' + chave + '.mp4')
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
        .then((b) => new Promise((ok, falha) => {
          if (!videos.has(chave)) return falha(new Error('solto'));
          v._url = URL.createObjectURL(b);
          v.addEventListener('canplaythrough', () => ok(v), { once: true });
          v.addEventListener('error', () => falha(v.error), { once: true });
          v.src = v._url; v.load();
        }));
      v._pronto.catch(() => {});
      videos.set(chave, v);
    }
    return v;
  }
  /* O clipe que leva de um ângulo ao outro: o par direto, ou o inverso tocado ao contrário. */
  function achar(de, para) {
    if (meta[de + '-' + para]) return { chave: de + '-' + para, m: meta[de + '-' + para], rev: false };
    if (meta[para + '-' + de]) return { chave: para + '-' + de + '-rev', m: meta[para + '-' + de], rev: true };
    return null;
  }
  return {
    achar,
    preparar: (de, para) => { const c = achar(de, para); if (c) video(c.chave); },
    video,
    /* solta os vídeos que não estão na lista (memória) */
    manter(chaves) {
      for (const [k, v] of videos) if (!chaves.has(k)) { soltarVideo(v); videos.delete(k); }
    },
    filmar(v, W, H, { escala, foco, ev }) {
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      gl.viewport(0, 0, W, H);
      const razao = (W / H) / (meta._proporcao || 1352 / 1124);
      const largura = Math.min(1, razao), altura = largura / razao;
      const ex = largura / escala, ey = altura / escala;
      gl.uniform2f(U.E, ex, ey);
      gl.uniform2f(U.pan, foco[0] - .5, foco[1] - .5);
      gl.uniform1f(U.ev, ev);
      gl.uniform1f(U.contraste, CONTRASTE);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); } catch (e) { /* quadro ainda não decodificado */ }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      /* onde o clipe inteiro cai no quadro (para esfumar a borda, como na foto) */
      const tx = (u) => ((u - .1) / .8 - .5 - (foco[0] - .5)) / ex + .5;
      const ty = (u) => ((u - .1) / .8 - .5 - (foco[1] - .5)) / ey + .5;
      return { canvas: cv, rect: [[tx(0), ty(0)], [tx(1), ty(1)]] };
    },
    /* espera o clipe do par ficar pronto (até `ms`); true = dá para tocar */
    esperar(de, para, ms) {
      const c = achar(de, para);
      if (!c) return Promise.resolve(false);
      const v = video(c.chave);
      if (v.readyState >= 3) return Promise.resolve(true);
      return Promise.race([v._pronto.then(() => true, () => false), new Promise((ok) => setTimeout(() => ok(false), ms))]);
    },
    destruir() { for (const v of videos.values()) soltarVideo(v); videos.clear(); const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
  };
}
const HALO = 1;          // força do halo dos anéis e da tela (0 = sem halo)
const CONTRASTE = .22;   // curva em S da foto (o padrão do kit)
const CONTORNO_FORCA = 0;  // contorno de luz fria atrás da caixa: DESLIGADO — a foto tem a sombra do chão no retângulo inteiro, e a silhueta desenhava esse retângulo (a luz ficou no CSS, .st-stage__light)

const css = (c, f = 1) => 'rgb(' + Math.round((c >> 16) * f) + ',' + Math.round(((c >> 8) & 255) * f) + ',' + Math.round((c & 255) * f) + ')';
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- a tela da controladora (480×320 × 1,5) ------------------- */
const FONTE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function criarTela(n = 6) {
  const W = 720, H = 480;
  const base = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const saida = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const g = base.getContext('2d'), o = saida.getContext('2d');
  function fundo(titulo, modo) {
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0a111d'); bg.addColorStop(1, '#05080e');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.textBaseline = 'middle';
    g.fillStyle = '#e9eef6'; g.font = '700 36px ' + FONTE; g.textAlign = 'left'; g.fillText(titulo, 30, 42);
    g.textAlign = 'right'; g.fillStyle = modo === 'LIVE' ? '#ffd27a' : '#8fb6ff';
    g.font = '800 27px ' + FONTE; g.fillText(modo, W - 30, 43);
  }
  /* Blocos na ordem do pé: em cima 4 5 6, embaixo 1 2 3 (na MICRO S3,
     de quatro: em cima 3 4, embaixo 1 2). */
  const cols = n === 4 ? 2 : 3;
  function bloco(i, desenhar) {
    const col = i % cols, lin = i < cols ? 1 : 0;
    if (cols === 2) desenhar(22 + col * 345, 88 + lin * 192, 331, 178);
    else desenhar(22 + col * 230, 88 + lin * 192, 216, 178);
  }
  return {
    canvas: saida,
    preset(ativo) {
      fundo('BANCO A', 'PRESET');
      for (let i = 0; i < n; i++) bloco(i, (x, y, w, h) => {
        const on = i === ativo;
        rr(g, x, y, w, h, 20);
        g.fillStyle = on ? css(AZUL) : '#121b29'; g.fill();
        g.lineWidth = 3; g.strokeStyle = on ? '#bcd6ff' : '#22324a'; g.stroke();
        g.textAlign = 'center'; g.fillStyle = on ? '#ffffff' : '#c7d3e4';
        g.font = '800 60px ' + FONTE; g.fillText('A' + (i + 1), x + w / 2, y + 72);
        g.font = '700 25px ' + FONTE; g.fillStyle = on ? '#e7f0ff' : '#8597ae';
        g.fillText(PRESETS[i], x + w / 2, y + 136);
      });
    },
    live(ligados) {
      fundo('A1 · CRUNCH', 'LIVE');
      for (let i = 0; i < n; i++) bloco(i, (x, y, w, h) => {
        const e = EFEITOS[i], on = ligados[i];
        rr(g, x, y, w, h, 20);
        g.fillStyle = on ? css(e.cor) : '#0f1622'; g.fill();
        g.lineWidth = on ? 3 : 4; g.strokeStyle = on ? 'rgba(255,255,255,.55)' : css(e.cor, .75); g.stroke();
        g.textAlign = 'center'; g.fillStyle = on ? '#ffffff' : '#c3cfdf';
        g.font = '800 46px ' + FONTE; g.fillText(e.nome, x + w / 2, y + 76);
        g.font = '700 24px ' + FONTE; g.fillStyle = on ? 'rgba(255,255,255,.86)' : '#71829a';
        g.fillText(e.sub || (on ? 'LIGADO' : 'DESLIGADO'), x + w / 2, y + 132);
      });
    },
    /* brilho 0..1: a tela "acende" ao trocar de conteúdo. */
    compor(brilho) {
      o.drawImage(base, 0, 0);
      if (brilho < 1) { o.fillStyle = 'rgba(0,0,0,' + (.7 * (1 - brilho)).toFixed(3) + ')'; o.fillRect(0, 0, W, H); }
    }
  };
}

/* ---------- o palco ------------------------------------------------- */
/* `modelo`: '8sw' ou 'nano' (as cenas de cada um). `cenas`: outras cenas, na ordem
   em que a página as percorre (o topo do Início usa só uma). */
export async function montarPalco(canvas, { base, reduzido = false, aoMudar, modelo = '8sw', cenas = null } = {}) {
  const CENAS = cenas || POR_MODELO[modelo] || POR_MODELO['8sw'];
  const ORDEM = Object.keys(CENAS);
  const ANGULOS = [...new Set(Object.values(CENAS).map((c) => c.angulo))];
  const INICIO = ORDEM[0];
  const fino = matchMedia('(pointer: fine)').matches;
  /* Celular (palco estreito): as fotos de 1000 px; o resto, as de 1800. */
  const larg = innerWidth <= 960 ? 1000 : 1800;
  const pasta = base + larg + '/';
  const pacote = await fetch(base + 'pacote.json').then((r) => r.json());
  const opcoes = { estudio: 2, pasta, ext: '.webp', luzDiferenca: true, pisadaRecortes: true, foraDaLinha: true, semPisada: pacote.semPisada || [] };
  const palco = await criarPalcoFoto({ ...opcoes, modelo, angulos: [CENAS[INICIO].angulo] });
  /* Os clipes de passagem (opcionais: sem o clipes.json, só a fusão). */
  let clipes = null;
  if (!reduzido && !cenas) {
    try {
      const meta = await fetch(base + 'passagens/clipes.json').then((r) => (r.ok ? r.json() : null));
      if (meta) clipes = criarClipes(base, larg, meta);
    } catch (e) { clipes = null; }
  }
  const ctx = canvas.getContext('2d');

  /* Os pontos de cada ângulo (para o foco), lidos dos JSON do pacote. */
  const pontos = new Map();
  async function lerPontos(ang) {
    if (pontos.has(ang)) return pontos.get(ang);
    const [centros, cantos, info] = await Promise.all(['.json', '-lcd.json', '-info.json'].map((s) => fetch(pasta + ang + s).then((r) => r.json())));
    const [x0, y0, x1, y1] = info.ref;
    const q = ([x, y]) => [(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)];
    const media = (ps) => ps.reduce((a, p) => [a[0] + p[0] / ps.length, a[1] + p[1] / ps.length], [0, 0]);
    /* o meio da controladora na foto: a caixa das chaves e da tela (na NANO+ as
       posições que ela não tem vêm em [-1, -1] e ficam de fora) */
    const todos = [...centros.filter(([x]) => x >= 0), ...cantos].map(q);
    const xs = todos.map((t) => t[0]), ys = todos.map((t) => t[1]);
    const p = {
      centro: [.5, .5],
      objeto: [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2],
      fs123: q(media([centros[1], centros[2], centros[3]])),
      liveLcd: q(media([centros[0], media(cantos)])),
      lcd: q(media(cantos)),
      proporcao: info.w / info.h
    };
    pontos.set(ang, p);
    return p;
  }
  await lerPontos(CENAS[INICIO].angulo);

  const tela = criarTela(modelo === 'micro' ? 4 : 6);
  const ligados = [true, true, false, true, false, true];
  let presetAtivo = 0, brilho = 1;
  const curso = new Float32Array(8), cursoAlvo = new Float32Array(8);

  /* Câmera: o ângulo mostrado e o enquadramento (persegue o alvo). */
  let cam = null, alvo = null, saindo = null, entrouEm = 0;
  /* O clipe tocando: { v, m, rev, de (enquadramento de saída), fase 'entra'|'toca'|'sai', t0 } */
  let clipe = null, pendente = '';
  const extra = { x: 0, y: 0 }, extraAlvo = { x: 0, y: 0 };
  let cenaAtual = '', cenaPedida = '', demoTimer = 0, visivel = true, raf = 0, ultimo = 0, rodando = false;

  function enquadramento(c) {
    const p = pontos.get(c.angulo);
    const [dx, dy] = c.desvio || [0, 0];
    return { angulo: c.angulo, escala: c.escala, fx: p[c.foco][0] + dx, fy: p[c.foco][1] + dy, exposicao: c.exposicao };
  }

  function aneis(tipo) {
    const fs = [COR.fs1, COR.fs2, COR.fs3, COR.fs4, COR.fs5, COR.fs6];
    for (let i = 0; i < 8; i++) {
      if (tipo === 'todos') palco.luz(i, css([COR.live, ...fs, COR.glob][i]), 1);
      else if (tipo === 'live') {
        if (i === 0) palco.luz(0, css(COR.live), 1);
        else if (i === 7) palco.luz(7, css(COR.glob), 1);
        /* desligado = a mesma cor bem fraca, como o anel no pé */
        else palco.luz(i, css(fs[i - 1]), ligados[i - 1] ? 1 : .22);
      } else palco.luz(i, i === presetAtivo + 1 ? css(AZUL) : null);
    }
  }
  function mostrar() {
    const c = CENAS[cenaAtual] || CENAS[INICIO];
    if (c.tela === 'preset') tela.preset(presetAtivo); else tela.live(ligados);
    tela.compor(brilho);
    palco.tela(tela.canvas);
    aneis(c.aneis || 'preset');
  }

  function tamanho() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    const zoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const dpr = Math.min((window.devicePixelRatio || 1) * zoom, 2);
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    return true;
  }

  /* Desenha um ângulo no palco. A escala da cena é a do quadro de
     referência INTEIRO no palco (contain): o filmar() do kit enquadra por
     uma das dimensões, então corrige pela proporção do palco. */
  /* Cada camada é montada à parte (camada) e só depois vai para o palco:
     - a borda da FOTO, quando cai dentro do palco (os closes), some num
       degradê em vez de cortar a controladora em linha reta;
     - um contorno de luz fria atrás da caixa, para a chapa preta não sumir
       no fundo escuro;
     - halo: a mesma tomada só com a luz emitida (anéis e tela), reduzida a
       1/4, desfocada em três raios e somada em "screen" (o mesmo do
       compositor de vídeo do kit, 04_COMPOSICAO/compor.mjs). */
  const camada = document.createElement('canvas'), cm = camada.getContext('2d');
  const brilho4 = document.createElement('canvas'), b4 = brilho4.getContext('2d');
  function esfumarBorda(W, H, rect) {
    const r = rect || palco.fotoNaTela();
    if (!r) return;
    const [[x0, y0], [x1, y1]] = r;
    const X0 = x0 * W, X1 = x1 * W, Y0 = y0 * H, Y1 = y1 * H;
    /* A faixa é uma fração da FOTO (não do palco): a sombra do chão cobre a
       foto inteira, e uma faixa estreita deixava o retângulo dela à vista.
       A controladora fica no miolo (o quadro de referência é 80% da foto),
       então nos planos inteiros a faixa só passa pelo chão. */
    const fw = .14 * Math.min(X1 - X0, Y1 - Y0);
    cm.globalCompositeOperation = 'destination-out';
    const faixa = (gx0, gy0, gx1, gy1, rx, ry, rw, rh) => {
      const g = cm.createLinearGradient(gx0, gy0, gx1, gy1);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      cm.fillStyle = g; cm.fillRect(rx, ry, rw, rh);
    };
    if (X0 > -fw) faixa(X0, 0, X0 + fw, 0, X0 - 1, 0, fw + 1, H);
    if (X1 < W + fw) faixa(X1, 0, X1 - fw, 0, X1 - fw, 0, fw + 1, H);
    if (Y0 > -fw) faixa(0, Y0, 0, Y0 + fw, 0, Y0 - 1, W, fw + 1);
    if (Y1 < H + fw) faixa(0, Y1, 0, Y1 - fw, 0, Y1 - fw, W, fw + 1);
    cm.globalCompositeOperation = 'source-over';
  }
  function desenhar(e, alfa, mais = 1, halo = true) {
    const W = canvas.width, H = canvas.height, p = pontos.get(e.angulo);
    const razao = (W / H) / p.proporcao;
    const esc = e.escala * mais * Math.min(razao, 1 / razao);
    const o = { angulo: e.angulo, escala: esc, foco: [e.fx + extra.x, e.fy + extra.y], contraste: CONTRASTE, exposicao: e.exposicao ?? null };
    if (camada.width !== W || camada.height !== H) { camada.width = W; camada.height = H; }
    cm.globalCompositeOperation = 'copy';
    cm.drawImage(palco.filmar(W, H, o), 0, 0);
    cm.globalCompositeOperation = 'source-over';
    esfumarBorda(W, H);
    const bw = Math.max(2, W >> 2), bh = Math.max(2, H >> 2);
    if (brilho4.width !== bw || brilho4.height !== bh) { brilho4.width = bw; brilho4.height = bh; }
    const f = (W / 1300) * e.escala * mais;
    /* contorno: a silhueta da camada, pintada de azul frio e bem desfocada, por baixo */
    if (CONTORNO_FORCA > 0) {
      b4.globalCompositeOperation = 'copy'; b4.drawImage(camada, 0, 0, bw, bh);
      b4.globalCompositeOperation = 'source-in'; b4.fillStyle = CONTORNO; b4.fillRect(0, 0, bw, bh);
      ctx.save();
      ctx.filter = 'blur(' + (26 * f).toFixed(2) + 'px)';
      ctx.globalAlpha = CONTORNO_FORCA * alfa;
      ctx.drawImage(brilho4, 0, 0, W, H);
      ctx.restore();
    }
    ctx.globalAlpha = alfa;
    ctx.drawImage(camada, 0, 0);
    if (!halo || HALO <= 0) return;
    b4.globalCompositeOperation = 'copy';
    b4.drawImage(palco.filmar(W, H, { ...o, luz: true }), 0, 0, bw, bh);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const [raio, forca] of [[4, .5], [14, .46], [40, .3]]) {
      ctx.filter = 'blur(' + (raio * f).toFixed(2) + 'px)';
      ctx.globalAlpha = Math.min(1, forca * HALO) * alfa;
      ctx.drawImage(brilho4, 0, 0, W, H);
    }
    ctx.restore();
  }

  /* Um quadro do clipe, com o enquadramento andando junto com a câmera: o zoom vai do da
     cena de saída ao da de chegada no mesmo passo da câmera do Blender, e o ponto do meio
     segue a caixa (o clipes.json traz onde ela está em cada quadro). */
  function desenharClipe(t, alfa) {
    const W = canvas.width, H = canvas.height, { v, m, rev, de } = clipe;
    const n = m.objeto.length, k = Math.min(n - 1, Math.max(0, t * (n - 1)));
    const ob = (i) => m.objeto[rev ? n - 1 - i : i];
    const i0 = Math.floor(k), i1 = Math.min(n - 1, i0 + 1), f = k - i0;
    const o = [ob(i0)[0] + (ob(i1)[0] - ob(i0)[0]) * f, ob(i0)[1] + (ob(i1)[1] - ob(i0)[1]) * f];
    const s = passo(t), a0 = ob(0), a1 = ob(n - 1);
    const razao = (W / H) / (m.w / m.h), caber = Math.min(razao, 1 / razao);
    const lerp = (x, y) => x + (y - x) * s;
    const escala = lerp(de.escala, cam.escala) * caber;
    const foco = [o[0] + lerp(de.fx - a0[0], cam.fx - a1[0]) + extra.x, o[1] + lerp(de.fy - a0[1], cam.fy - a1[1]) + extra.y];
    const ev = lerp(de.exposicao ?? EV_ESTUDIO2, cam.exposicao ?? EV_ESTUDIO2);
    const q = clipes.filmar(v, W, H, { escala, foco, ev });
    if (camada.width !== W || camada.height !== H) { camada.width = W; camada.height = H; }
    cm.globalCompositeOperation = 'copy';
    cm.drawImage(q.canvas, 0, 0);
    cm.globalCompositeOperation = 'source-over';
    esfumarBorda(W, H, q.rect);
    ctx.globalAlpha = alfa;
    ctx.drawImage(camada, 0, 0);
  }

  function quadro(agora) {
    raf = 0;
    if (!cam || !tamanho()) return;
    const dt = Math.min(.05, ultimo ? (agora - ultimo) / 1000 : .016);
    ultimo = agora;
    const f = reduzido ? 1 : 1 - Math.exp(-dt * 3.4), fx = 1 - Math.exp(-dt * 5);
    let mexendo = false;
    for (const n of ['escala', 'fx', 'fy']) {
      const dv = alvo[n] - cam[n];
      cam[n] = Math.abs(dv) < 1e-5 ? alvo[n] : cam[n] + dv * f;
      if (cam[n] !== alvo[n]) mexendo = true;
    }
    for (const n of ['x', 'y']) {
      const dv = extraAlvo[n] - extra[n];
      extra[n] = Math.abs(dv) < 1e-5 ? extraAlvo[n] : extra[n] + dv * fx;
      if (extra[n] !== extraAlvo[n]) mexendo = true;
    }
    /* O curso do acionador: desce rápido e volta com mola. */
    for (let i = 0; i < 8; i++) {
      const dv = cursoAlvo[i] - curso[i];
      curso[i] = Math.abs(dv) < 1e-3 ? cursoAlvo[i] : curso[i] + dv * (1 - Math.exp(-dt * (dv > 0 ? 40 : 14)));
      if (curso[i] !== cursoAlvo[i]) mexendo = true;
      palco.pressionar(i, curso[i]);
    }
    if (brilho < 1) { brilho = Math.min(1, brilho + dt * 3.2); tela.compor(brilho); palco.marcarTela(); mexendo = true; }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (clipe) {
      const c = clipe, dt0 = agora - c.t0;
      /* toca já no primeiro quadro: a câmera sai devagar (smootherstep), e nesse começo o
         quadro composto (anéis, tela) apaga por cima */
      if (c.fase === 'entra') {
        c.fase = 'toca';
        const pr = c.v.play();
        if (pr && pr.catch) pr.catch(() => { if (clipe === c) { c.fase = 'sai'; c.t0 = performance.now(); } });
      } else if (c.fase === 'toca' && (c.v.ended || (c.v.duration && c.v.currentTime >= c.v.duration - .001) || dt0 > 6000)) {
        c.fase = 'sai'; c.t0 = agora;
      }
      if (c.fase === 'toca') {
        const d = c.v.duration || 1;
        desenharClipe(Math.min(1, c.v.currentTime / d), 1);
        if (dt0 < CLIPE_ENTRA) desenhar(c.de, 1 - suave(0, 1, dt0 / CLIPE_ENTRA), 1, true);
      } else {
        const u = (agora - c.t0) / CLIPE_SAI;
        if (u >= 1) {
          clipe = null;
          reter();
          desenhar(cam, 1);
          if (pendente && pendente !== cenaAtual) { const p = pendente; pendente = ''; aplicar(p); }
          else pendente = '';
        } else {
          desenharClipe(1, 1);
          desenhar(cam, suave(0, 1, u));
        }
      }
      ctx.globalAlpha = 1;
      rodando = true;
      if (visivel) raf = requestAnimationFrame(quadro);
      else ultimo = 0;
      return;
    }
    if (saindo) {
      const t = (agora - entrouEm) / TRANSICAO;
      if (t >= 1) { saindo = null; reter(); }
      else {
        desenhar(saindo, 1 - suave(.3, 1, t), 1 + .04 * suave(0, 1, t), false);
        cam.chegada = suave(0, .7, t);
        mexendo = true;
      }
    }
    desenhar(cam, saindo ? cam.chegada : 1);
    ctx.globalAlpha = 1;
    rodando = mexendo;
    if (mexendo && visivel) raf = requestAnimationFrame(quadro);
    else ultimo = 0;
  }
  function pedir() { if (!raf && visivel && cam) raf = requestAnimationFrame(quadro); }

  function pisar(i) {
    cursoAlvo[i] = 1; pedir();
    setTimeout(() => { cursoAlvo[i] = 0; pedir(); }, 150);
  }
  function pararDemo() { clearInterval(demoTimer); demoTimer = 0; }
  function iniciarDemo() {
    pararDemo();
    const demo = (CENAS[cenaAtual] || {}).demo;
    if (reduzido || !visivel || !demo) return;
    if (demo === 'presets') {
      demoTimer = setInterval(() => {
        presetAtivo = (presetAtivo + 1) % 3;
        pisar(presetAtivo + 1);
        brilho = .4;
        mostrar(); pedir();
        if (aoMudar) aoMudar({ preset: presetAtivo });
      }, 2400);
    } else if (demo === 'stomp') {
      demoTimer = setInterval(() => {
        ligados[2] = !ligados[2];
        pisar(3);
        mostrar(); pedir();
        if (aoMudar) aoMudar({ stomp: ligados[2] });
      }, 2200);
    }
  }

  /* Memória: ficam o ângulo do trecho, os dos vizinhos (já pedidos) e o
     que está saindo; o resto é solto. */
  function angulosPerto(nome, raio) {
    const i = ORDEM.indexOf(nome), s = new Set();
    for (let k = i - raio; k <= i + raio; k++) if (ORDEM[k]) s.add(CENAS[ORDEM[k]].angulo);
    return s;
  }
  function reter() {
    const manter = angulosPerto(cenaPedida || cenaAtual, 2);
    if (cam) manter.add(cam.angulo);
    if (saindo) manter.add(saindo.angulo);
    if (clipe) manter.add(clipe.de.angulo);
    for (const a of ANGULOS) if (!manter.has(a) && palco.temAngulo(a)) palco.liberarAngulo(a);
  }
  /* Clipe tocável já: existe para o par e o vídeo tem dados para tocar sem parar. */
  function clipePronto(de, para, registrar) {
    if (!clipes || reduzido) return false;
    const a = clipes.achar(de, para);
    if (!a) return false;
    const v = clipes.video(a.chave);
    const ok = v.readyState >= 3 && !v.error;
    if (registrar && !ok && window.console) console.info('Clipe ' + a.chave + ' ainda descendo (readyState ' + v.readyState + '): fica a fusão.');
    return ok;
  }
  /* Os clipes que levam do trecho aos vizinhos descem junto com os ângulos; os outros saem. */
  function clipesPerto(nome) {
    if (!clipes) return;
    const manter = new Set();
    if (clipe) manter.add(clipe.v.src.split('/').pop().replace('.mp4', ''));
    /* os do trecho pedido E os do trecho na tela: a passagem entre os dois sai daqui */
    for (const n of new Set([nome, cenaAtual].filter(Boolean))) juntarPerto(n, manter);
    clipes.manter(manter);
  }
  function juntarPerto(nome, manter) {
    const i = ORDEM.indexOf(nome);
    for (const j of [i - 1, i + 1]) {
      if (!ORDEM[j]) continue;
      const de = CENAS[nome].angulo, para = CENAS[ORDEM[j]].angulo;
      if (de === para) continue;
      const a = clipes.achar(de, para);
      if (a) { clipes.video(a.chave); manter.add(a.chave); }
    }
    /* o trecho do meio de dois iguais (PRESET/LIVE): o vizinho do vizinho */
    for (const j of [i - 2, i + 2]) {
      const k = (i + j) / 2;
      if (!ORDEM[j] || !ORDEM[k] || CENAS[ORDEM[k]].angulo !== CENAS[nome].angulo) continue;
      const a = clipes.achar(CENAS[nome].angulo, CENAS[ORDEM[j]].angulo);
      if (a) { clipes.video(a.chave); manter.add(a.chave); }
    }
  }
  function preCarregar(nome) {
    clipesPerto(nome);
    for (const a of angulosPerto(nome, 1)) {
      palco.carregarAngulo(a).then(() => lerPontos(a)).catch((e) => { if (window.console) console.warn('Ângulo ' + a + ' não carregou:', e); });
    }
  }

  function aplicar(nome, imediato) {
    const c = CENAS[nome];
    const trocouTela = !cenaAtual || CENAS[cenaAtual].tela !== c.tela;
    const antes = cam;
    cenaAtual = nome;
    if (nome !== 'preset') presetAtivo = 0;
    if (nome !== 'live') ligados[2] = false;
    alvo = enquadramento(c);
    if (!antes || imediato || reduzido) {
      cam = { ...alvo }; saindo = null;
    } else if (antes.angulo !== c.angulo && clipePronto(antes.angulo, c.angulo, true)) {
      const achado = clipes.achar(antes.angulo, c.angulo);
      const v = clipes.video(achado.chave);
      try { v.pause(); v.currentTime = 0; } catch (e) { /* segue */ }
      cam = { ...alvo }; saindo = null;
      clipe = { v, m: achado.m, rev: achado.rev, de: { ...antes }, fase: 'entra', t0: performance.now() };
    } else if (antes.angulo !== c.angulo) {
      saindo = { ...antes };
      cam = { ...alvo, escala: alvo.escala * 1.06, chegada: 0 };
      entrouEm = performance.now();
    }
    if (trocouTela && antes && !imediato && !reduzido) brilho = .25;
    /* o texto ao lado diz sempre o estado que a foto mostra */
    if (aoMudar) aoMudar({ preset: presetAtivo, stomp: ligados[2] });
    mostrar();
    iniciarDemo();
    reter();
    pedir();
  }

  async function ir(nome, imediato) {
    if (!CENAS[nome] || nome === cenaPedida) return;
    cenaPedida = nome;
    preCarregar(nome);
    const ang = CENAS[nome].angulo;
    if (!palco.temAngulo(ang) || !pontos.has(ang)) {
      try { await palco.carregarAngulo(ang); await lerPontos(ang); } catch (e) { return; }
      /* o visitante já rolou para outro trecho enquanto carregava */
      if (cenaPedida !== nome) return;
    }
    /* o clipe da passagem ainda descendo: espera um pouco por ele antes de cair na fusão */
    if (clipes && !clipe && cam && cam.angulo !== ang) {
      await clipes.esperar(cam.angulo, ang, 1500);
      if (cenaPedida !== nome) return;
    }
    /* com um clipe tocando, a próxima cena espera ele chegar (e vai por clipe ou fusão) */
    if (clipe && !imediato) { pendente = nome; return; }
    if (clipe) { try { clipe.v.pause(); } catch (e) { /* segue */ } clipe = null; }
    aplicar(nome, imediato);
  }

  /* Paralaxe leve com o mouse (só ponteiro fino, sem movimento reduzido). */
  function aoMover(e) {
    if (reduzido || !fino || !visivel) return;
    extraAlvo.x = (e.clientX / innerWidth - .5) * .02;
    extraAlvo.y = (e.clientY / innerHeight - .5) * .014;
    pedir();
  }
  addEventListener('pointermove', aoMover, { passive: true });

  const vis = new IntersectionObserver(([en]) => {
    visivel = en.isIntersecting && !document.hidden;
    if (visivel) { pedir(); iniciarDemo(); } else pararDemo();
  });
  vis.observe(canvas);
  const aoOcultar = () => { visivel = !document.hidden; if (visivel) { pedir(); iniciarDemo(); } else pararDemo(); };
  document.addEventListener('visibilitychange', aoOcultar);
  const ro = new ResizeObserver(() => { ultimo = 0; pedir(); });
  ro.observe(canvas);

  tamanho();
  await ir(INICIO, true);
  quadro(performance.now());

  return {
    ir,
    ocupado: () => rodando,
    destruir() {
      pararDemo(); cancelAnimationFrame(raf); ro.disconnect(); vis.disconnect();
      if (clipes) clipes.destruir();
      removeEventListener('pointermove', aoMover);
      document.removeEventListener('visibilitychange', aoOcultar);
      palco.destruir();
    }
  };
}
