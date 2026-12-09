/* O palco 3D da Visão geral da 8SW+ (dez/2026). Vira js/story3d.js pelo
   scripts/story3d/build.mjs; quem o carrega e decide QUANDO é o js/story.js.

   O que faz: põe a 8SW+ do kit de vídeo numa cena com a luz do estúdio do
   kit, e leva a câmera até a parte da controladora de que cada trecho da
   página fala (`ir(chave)`). A rolagem é do visitante: a página só diz qual
   trecho está no meio da tela, e a câmera persegue esse alvo com um
   amortecimento exponencial (dá para trocar de alvo no meio do caminho).

   Também desenha a TELA da controladora por código, no jeito minimalista
   do firmware (blocos com o nome e a cor de cada footswitch), e acende os
   anéis de LED. Movimento reduzido: a câmera corta direto e as
   demonstrações (preset andando, stomp ligando) ficam paradas. */
import * as THREE from 'three';
import { criarModelo8SW } from './modelo.gerado.mjs';

/* Cores dos anéis: as da foto da 8SW+ (painel "Classic Rock" do kit).
   Índices: 0 LIVE MODE, 1..3 FS 1..3, 4..6 FS 4..6, 7 GLOBAL SWITCH. */
const COR = { live: 0x2f63ff, fs1: 0x608aff, fs2: 0xff4226, fs3: 0xfd0640, fs4: 0x6c16ff, fs5: 0xffca76, fs6: 0x1f6bff, glob: 0x00deb3 };
const AZUL = 0x3b8cff;

/* Os presets do banco A, na ordem do pé (1..6), e os efeitos do LIVE. */
const PRESETS = ['LIMPO', 'CRUNCH', 'SOLO', 'BALADA', 'AMBIENTE', 'PESADO'];
const EFEITOS = [
  { nome: 'COMP', cor: COR.fs1 }, { nome: 'DRIVE', cor: COR.fs2 }, { nome: 'BOOST', cor: COR.fs3 },
  { nome: 'CHORUS', cor: COR.fs4 }, { nome: 'TAP', sub: '120 BPM', cor: COR.fs5 }, { nome: 'DELAY', cor: COR.fs6 }
];

/* Cada trecho da página: alvo (deslocamento em metros a partir do centro
   da caixa), azimute (0 = de frente para o músico, π = traseira),
   elevação (rad, a partir do horizonte) e distância (× a que enquadra a
   caixa inteira). `tela`, `aneis` e `demo` dizem o que a controladora
   mostra ali. */
const CENAS = {
  hero:      { t: [.004, -.006, .004], az: .52,  el: .58, d: .9,   tela: 'preset', demo: 'respira' },
  controle:  { t: [0, 0, 0],         az: 0,    el: 1.32, d: .92, tela: 'live',  aneis: 'todos' },
  preset:    { t: [0, 0, .024],      az: .14,  el: .84, d: .76, tela: 'preset', demo: 'presets' },
  live:      { t: [-.034, .008, -.03], az: -.62, el: .7, d: .5,  tela: 'live',  aneis: 'live', demo: 'stomp' },
  tela:      { t: [0, .012, -.034],  az: 0,    el: 1.04, d: .4, tela: 'live',  aneis: 'live' },
  conexoes:  { t: [-.022, .004, -.04], az: Math.PI - .22, el: .3, d: .76, tela: 'live', aneis: 'todos' },
  final:     { t: [0, 0, 0],         az: -.38, el: .74, d: .94, tela: 'live',  aneis: 'todos', demo: 'respira' }
};

function halfFloat(v) { return THREE.DataUtils.toHalfFloat(v); }

/* O ambiente do estúdio do kit (mesma conta do 8SW.html), em meia precisão
   para valer também nos celulares sem textura float filtrável. */
function ambiente() {
  const w = 256, h = 128, px = new Uint16Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w, v = y / h;
    let g = v < .46 ? .035 : .025;
    if (v > .065 && v < .84 && ((u > .045 && u < .12) || (u > .48 && u < .55))) g += 3.7;
    if (v > .12 && v < .79 && u > .73 && u < .91) g += 1.75;
    g += 1.14 * Math.exp(-((v - .87) ** 2) / .025) * (.64 + .36 * Math.cos(u * Math.PI * 2));
    const q = Math.exp(-((u - .76) ** 2) / .012), i = (y * w + x) * 4;
    /* Toque frio da vitrine: a luz da direita puxa para o azul. */
    px[i] = halfFloat(g * (1 + .06 * q)); px[i + 1] = halfFloat(g * 1.01); px[i + 2] = halfFloat(g * (1.05 + .1 * q)); px[i + 3] = halfFloat(1);
  }
  const t = new THREE.DataTexture(px, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.needsUpdate = true;
  return t;
}

function sombraDeContato() {
  const c = 192, px = new Uint8Array(c * c * 4);
  for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) {
    const a = Math.abs(((x + .5) / c - .5) * .235) - .081, b = Math.abs(((y + .5) / c - .5) * .198) - .062;
    const g = Math.max(0, Math.hypot(Math.max(a, 0), Math.max(b, 0)) - .008);
    px[(y * c + x) * 4 + 3] = Math.round(140 * Math.exp(-g / .0048));
  }
  const t = new THREE.DataTexture(px, c, c);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.235, .198), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = -3e-4;
  return m;
}

/* ---------- a tela da controladora ---------------------------------- */
const FONTE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function hex(c, a = 1) { return 'rgba(' + (c >> 16) + ',' + ((c >> 8) & 255) + ',' + (c & 255) + ',' + a + ')'; }

function criarTela() {
  const cv = document.createElement('canvas');
  cv.width = 640; cv.height = 400;
  const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  /* A malha do visor usa v = 0 no lado de longe (o de cima, para o
     músico): a linha 0 do canvas tem de cair ali. */
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  function fundo(titulo, modo) {
    const bg = g.createLinearGradient(0, 0, 0, 400);
    bg.addColorStop(0, '#0a111d'); bg.addColorStop(1, '#05080e');
    g.fillStyle = bg; g.fillRect(0, 0, 640, 400);
    g.fillStyle = '#e9eef6'; g.font = '700 30px ' + FONTE; g.textBaseline = 'middle';
    g.textAlign = 'left'; g.fillText(titulo, 26, 34);
    g.textAlign = 'right'; g.fillStyle = modo === 'LIVE' ? '#ffd27a' : '#8fb6ff';
    g.font = '800 22px ' + FONTE; g.fillText(modo, 614, 35);
  }
  /* Blocos na ordem do pé: em cima 4 5 6, embaixo 1 2 3. */
  function bloco(i, desenhar) {
    const col = i % 3, lin = i < 3 ? 1 : 0;
    desenhar(20 + col * 204, 72 + lin * 164, 192, 152);
  }
  return {
    tex,
    preset(ativo) {
      fundo('BANCO A', 'PRESET');
      for (let i = 0; i < 6; i++) bloco(i, (x, y, w, h) => {
        const on = i === ativo;
        rr(g, x, y, w, h, 18);
        g.fillStyle = on ? hex(AZUL) : '#121b29'; g.fill();
        g.lineWidth = 3; g.strokeStyle = on ? '#bcd6ff' : '#22324a'; g.stroke();
        g.textAlign = 'center'; g.fillStyle = on ? '#ffffff' : '#c7d3e4';
        g.font = '800 52px ' + FONTE; g.fillText('A' + (i + 1), x + w / 2, y + 62);
        g.font = '700 22px ' + FONTE; g.fillStyle = on ? '#e7f0ff' : '#8597ae';
        g.fillText(PRESETS[i], x + w / 2, y + 116);
      });
      tex.needsUpdate = true;
    },
    live(ligados) {
      fundo('A1 · CRUNCH', 'LIVE');
      for (let i = 0; i < 6; i++) bloco(i, (x, y, w, h) => {
        const e = EFEITOS[i], on = ligados[i];
        rr(g, x, y, w, h, 18);
        g.fillStyle = on ? hex(e.cor, .92) : '#0f1622'; g.fill();
        g.lineWidth = on ? 3 : 4; g.strokeStyle = on ? 'rgba(255,255,255,.55)' : hex(e.cor, .75); g.stroke();
        g.textAlign = 'center'; g.fillStyle = on ? '#ffffff' : '#c3cfdf';
        g.font = '800 40px ' + FONTE; g.fillText(e.nome, x + w / 2, y + 66);
        g.font = '700 21px ' + FONTE; g.fillStyle = on ? 'rgba(255,255,255,.86)' : '#71829a';
        g.fillText(e.sub || (on ? 'LIGADO' : 'DESLIGADO'), x + w / 2, y + 114);
      });
      tex.needsUpdate = true;
    }
  };
}

/* ---------- o palco ------------------------------------------------- */
export async function montarPalco(canvas, { url, reduzido = false, aoMudar } = {}) {
  const fino = matchMedia('(pointer: fine)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const cena = new THREE.Scene();
  cena.environment = ambiente();
  const camera = new THREE.PerspectiveCamera(26, 1, 1e-4, 5);

  const chave = new THREE.DirectionalLight(0xfff5e9, 1.9);
  chave.position.set(-.16, .32, .1);
  chave.castShadow = true;
  Object.assign(chave.shadow.camera, { left: -.15, right: .15, top: .15, bottom: -.15, near: .09, far: .65 });
  chave.shadow.camera.updateProjectionMatrix();
  chave.shadow.mapSize.set(fino ? 2048 : 1024, fino ? 2048 : 1024);
  chave.shadow.normalBias = 7e-5;
  chave.shadow.bias = -14e-5;
  cena.add(chave);
  const preenche = new THREE.DirectionalLight(0xeaefff, .93);
  preenche.position.set(.045, .105, -.22);
  cena.add(preenche);
  /* Recorte azul por trás: a cor da marca riscando as quinas da caixa. */
  const recorte = new THREE.DirectionalLight(0x5a8dff, 1.1);
  recorte.position.set(.2, .09, -.26);
  cena.add(recorte);

  const pedal = await criarModelo8SW(THREE, { url });
  cena.add(pedal, sombraDeContato());
  const ud = pedal.userData;
  const tela = criarTela();

  const caixa = new THREE.Box3().setFromObject(pedal);
  const centro = caixa.getCenter(new THREE.Vector3());
  const raio = caixa.getSize(new THREE.Vector3()).length() / 2;

  /* Estado da câmera: o atual persegue o alvo. */
  const k = ['tx', 'ty', 'tz', 'az', 'el', 'd'];
  const atual = { tx: 0, ty: 0, tz: 0, az: .44, el: .62, d: .9 }, alvo = { ...atual };
  const extra = { az: 0, el: 0 }, extraAlvo = { az: 0, el: 0 };
  let arrasto = 0, arrastoAlvo = 0;
  let cenaAtual = '', demo = '', demoPasso = 0, demoTimer = 0, visivel = true, raf = 0, ultimo = 0, rodando = false;
  const pressao = new Array(8).fill(0), pressaoAlvo = new Array(8).fill(0);
  const ligados = [true, true, false, true, false, true];
  let presetAtivo = 0, brilho = 1;

  function aneis(tipo) {
    if (tipo === 'todos') return [COR.live, COR.fs1, COR.fs2, COR.fs3, COR.fs4, COR.fs5, COR.fs6, COR.glob];
    if (tipo === 'live') {
      const fs = [COR.fs1, COR.fs2, COR.fs3, COR.fs4, COR.fs5, COR.fs6];
      /* Desligado = a mesma cor bem fraca, como o anel no pé. */
      const anel = fs.map((c, i) => ligados[i] ? c : escurecer(c, .16));
      return [COR.live, anel[0], anel[1], anel[2], anel[3], anel[4], anel[5], COR.glob];
    }
    /* PRESET: só o preset tocando acende. */
    const a = new Array(8).fill(0);
    a[presetAtivo + 1] = AZUL;
    return a;
  }
  function escurecer(c, f) {
    return (Math.round((c >> 16) * f) << 16) | (Math.round(((c >> 8) & 255) * f) << 8) | Math.round((c & 255) * f);
  }
  function mostrar() {
    const c = CENAS[cenaAtual] || CENAS.hero;
    if (c.tela === 'preset') tela.preset(presetAtivo); else tela.live(ligados);
    ud.aplicar(aneis(c.aneis || 'preset'), tela.tex);
  }

  function tamanho() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    const zoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    renderer.setPixelRatio(Math.min((window.devicePixelRatio || 1) * zoom, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    return true;
  }

  function enquadrar() {
    const meio = THREE.MathUtils.degToRad(camera.fov / 2);
    const base = raio * 1.02 / Math.sin(Math.min(meio, Math.atan(Math.tan(meio) * camera.aspect)));
    const dist = base * atual.d;
    const alvoPos = new THREE.Vector3(centro.x + atual.tx, centro.y + atual.ty, centro.z + atual.tz);
    const el = THREE.MathUtils.clamp(atual.el + extra.el, .08, 1.5);
    camera.position.setFromSphericalCoords(dist, Math.PI / 2 - el, atual.az + extra.az + arrasto).add(alvoPos);
    camera.near = Math.max(1e-4, dist - raio * 1.6);
    camera.far = dist + raio * 3;
    camera.lookAt(alvoPos);
    camera.updateProjectionMatrix();
  }

  function quadro(agora) {
    raf = 0;
    const dt = Math.min(.05, ultimo ? (agora - ultimo) / 1000 : .016);
    ultimo = agora;
    const f = reduzido ? 1 : 1 - Math.exp(-dt * 3.4), fx = 1 - Math.exp(-dt * 5);
    let mexendo = false;
    for (const n of k) {
      const dv = alvo[n] - atual[n];
      atual[n] = Math.abs(dv) < 1e-5 ? alvo[n] : atual[n] + dv * f;
      if (atual[n] !== alvo[n]) mexendo = true;
    }
    for (const n of ['az', 'el']) {
      const dv = extraAlvo[n] - extra[n];
      extra[n] = Math.abs(dv) < 1e-5 ? extraAlvo[n] : extra[n] + dv * fx;
      if (extra[n] !== extraAlvo[n]) mexendo = true;
    }
    const da = arrastoAlvo - arrasto;
    arrasto = Math.abs(da) < 1e-5 ? arrastoAlvo : arrasto + da * (reduzido ? 1 : fx);
    if (arrasto !== arrastoAlvo) mexendo = true;
    /* O curso do acionador: 1,1 mm, descendo rápido e voltando com mola. */
    ud.acionadores.forEach((a, i) => {
      if (!a) return;
      const dv = pressaoAlvo[i] - pressao[i];
      pressao[i] = Math.abs(dv) < 1e-4 ? pressaoAlvo[i] : pressao[i] + dv * (1 - Math.exp(-dt * (dv > 0 ? 40 : 14)));
      if (pressao[i] !== pressaoAlvo[i]) mexendo = true;
      a.position.y = -.0011 * pressao[i];
    });
    if (brilho < 1) { brilho = Math.min(1, brilho + dt * 3.2); mexendo = true; }
    ud.lcd.emissiveIntensity = .97 * (.35 + .65 * brilho);
    enquadrar();
    renderer.render(cena, camera);
    rodando = mexendo;
    if (mexendo && visivel) raf = requestAnimationFrame(quadro);
    else ultimo = 0;
  }
  function pedir() { if (!raf && visivel) raf = requestAnimationFrame(quadro); }

  function pisar(i) {
    pressaoAlvo[i] = 1;
    pedir();
    setTimeout(() => { pressaoAlvo[i] = 0; pedir(); }, 150);
  }
  function pararDemo() { clearInterval(demoTimer); demoTimer = 0; }
  function iniciarDemo() {
    pararDemo();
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

  function ir(nome, imediato) {
    const c = CENAS[nome];
    if (!c || nome === cenaAtual) return;
    const trocouTela = !cenaAtual || CENAS[cenaAtual].tela !== c.tela;
    cenaAtual = nome;
    demo = c.demo || '';
    if (nome !== 'preset') presetAtivo = 0;
    if (nome !== 'live') ligados[2] = false;
    alvo.tx = c.t[0]; alvo.ty = c.t[1]; alvo.tz = c.t[2];
    alvo.az = c.az; alvo.el = c.el; alvo.d = c.d;
    /* O giro de quem arrastou vale até o próximo trecho. */
    arrastoAlvo = 0;
    if (imediato || reduzido) { Object.assign(atual, alvo); arrasto = 0; }
    if (trocouTela && !imediato && !reduzido) brilho = .25;
    mostrar();
    iniciarDemo();
    pedir();
  }

  /* Paralaxe leve com o mouse (só ponteiro fino, sem movimento reduzido). */
  function aoMover(e) {
    if (reduzido || !fino || !visivel) return;
    extraAlvo.az = (e.clientX / innerWidth - .5) * .14;
    extraAlvo.el = -(e.clientY / innerHeight - .5) * .06;
    pedir();
  }
  addEventListener('pointermove', aoMover, { passive: true });

  /* Girar com o arrasto na horizontal (a rolagem vertical continua da
     página: o canvas tem touch-action: pan-y) e pelas setas. */
  let px = null;
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    px = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-drag');
  });
  canvas.addEventListener('pointermove', e => {
    if (px === null) return;
    arrastoAlvo -= (e.clientX - px) * .008; px = e.clientX;
    if (reduzido) arrasto = arrastoAlvo;
    pedir();
  });
  const soltar = () => { px = null; canvas.classList.remove('is-drag'); };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);
  canvas.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      arrastoAlvo += e.key === 'ArrowLeft' ? .2 : -.2;
      if (reduzido) arrasto = arrastoAlvo;
      pedir(); e.preventDefault();
    } else if (e.key === 'Home') { arrastoAlvo = 0; pedir(); e.preventDefault(); }
  });

  const vis = new IntersectionObserver(([en]) => {
    visivel = en.isIntersecting && !document.hidden;
    if (visivel) { pedir(); iniciarDemo(); } else pararDemo();
  });
  vis.observe(canvas);
  const aoOcultar = () => { visivel = !document.hidden; if (visivel) { pedir(); iniciarDemo(); } else pararDemo(); };
  document.addEventListener('visibilitychange', aoOcultar);
  const ro = new ResizeObserver(() => { if (tamanho()) { enquadrar(); renderer.render(cena, camera); } });
  ro.observe(canvas);

  tamanho();
  ir('hero', true);
  renderer.render(cena, camera);

  return {
    ir,
    ocupado: () => rodando,
    destruir() {
      pararDemo(); cancelAnimationFrame(raf); ro.disconnect(); vis.disconnect();
      removeEventListener('pointermove', aoMover);
      document.removeEventListener('visibilitychange', aoOcultar);
      renderer.dispose();
    }
  };
}
