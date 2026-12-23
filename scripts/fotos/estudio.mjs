/* O ESTÚDIO DAS FOTOS PARADAS do site (dez/2026). Roda dentro de um Chrome sem
   janela, aberto pelo gerar.mjs: monta cada foto com o compositor do kit de
   vídeo (anéis de LED acesos, a luz deles no metal, tecla pisada e a tela
   desenhada) e devolve um WebP com fundo transparente. O site só publica o
   resultado: nenhum three.js nem pacote de fotos vai para o ar.

   A tela é desenhada aqui, no jeito minimalista do firmware: as telas do kit
   mostram marcas de terceiros. */

export const COR = { azul: '#3b8cff', fs: ['#608aff', '#ff4226', '#fd0640', '#6c16ff', '#ffca76', '#1f6bff'], live: '#2f63ff', glob: '#00deb3' };
const PRESETS = ['LIMPO', 'CRUNCH', 'SOLO', 'BALADA', 'AMBIENTE', 'PESADO'];
const EFEITOS = ['COMP', 'DRIVE', 'BOOST', 'CHORUS', 'TAP', 'DELAY'];
const LIGADOS = [true, true, false, true, false, true];
const FONTE = 'system-ui, "Segoe UI", Roboto, sans-serif';
/* A LUZ DO SITE (23/12/2026, "elas estão muito escuras"). A foto do kit foi feita
   para vídeo de fundo preto: no branco, a frente da caixa virava um bloco sem
   forma. Aqui a exposição sobe e quatro luzes separadas (scripts/fotos/luzes.py)
   entram por cima: o rebatedor mostra a frente e os parafusos, as laterais e a
   contraluz desenham as quinas. A caixa continua preta. Valores em luz linear. */
const CONTRASTE = .18, EV = -.14;
const g3 = (v) => [v, v, v];
const CLARO = { ambiente: 1, tinta: .3, contorno: 1, derrama: 1.3, esquerda: g3(.24), direita: g3(.5), rebate: g3(.42), contra: g3(.03) };
const climaDe = (f) => ({ ...CLARO, ...Object.fromEntries(Object.entries(f.luz || {}).map(([k, v]) => [k, typeof v === 'number' && Array.isArray(CLARO[k]) ? g3(v) : v])) });
const novo = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });

function desenharTela(modo, n, ativo) {
  const W = 720, H = 480, cv = novo(W, H), g = cv.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0a111d'); bg.addColorStop(1, '#05080e');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.textBaseline = 'middle';
  g.fillStyle = '#e9eef6'; g.font = '700 36px ' + FONTE; g.textAlign = 'left'; g.fillText(modo === 'live' ? 'A1 · LIMPO' : 'BANCO A', 30, 42);
  g.textAlign = 'right'; g.fillStyle = modo === 'live' ? '#ffd27a' : '#8fb6ff';
  g.font = '800 27px ' + FONTE; g.fillText(modo === 'live' ? 'LIVE' : 'PRESET', W - 30, 43);
  const cols = n === 4 ? 2 : 3, bw = cols === 2 ? 331 : 216, passo = cols === 2 ? 345 : 230;
  for (let i = 0; i < n; i++) {                       // ordem do pé: a fileira 1.. embaixo
    const x = 22 + (i % cols) * passo, y = 88 + (i < cols ? 1 : 0) * 192, h = 178;
    const live = modo === 'live', on = live ? LIGADOS[i] : i === ativo, cor = live ? COR.fs[i] : COR.azul;
    g.beginPath(); g.roundRect(x, y, bw, h, 20);
    g.fillStyle = on ? cor : live ? '#141d2c' : '#1a2638'; g.fill();
    g.lineWidth = 3; g.strokeStyle = on ? 'rgba(255,255,255,.6)' : live ? cor : '#22324a'; g.stroke();
    g.textAlign = 'center'; g.fillStyle = on ? '#fff' : '#dbe5f2';
    g.font = (live ? '800 46px ' : '800 60px ') + FONTE; g.fillText(live ? EFEITOS[i] : 'A' + (i + 1), x + bw / 2, y + 74);
    g.font = '700 25px ' + FONTE; g.fillStyle = on ? 'rgba(255,255,255,.92)' : '#adbdd2';
    g.fillText(live ? (on ? 'LIGADO' : 'DESLIGADO') : PRESETS[i], x + bw / 2, y + 135);
  }
  return cv;
}

/* A borda da FOTO, quando cai dentro do quadro, some num degradê: a sombra do
   chão ocupa a foto inteira, e o retângulo dela apareceria no fundo. Só a
   SOMBRA esmaece (alfa parcial): o corpo do aparelho é opaco e fica inteiro. */
function esfumar(g, W, H, [[x0, y0], [x1, y1]]) {
  const X0 = x0 * W, X1 = x1 * W, Y0 = y0 * H, Y1 = y1 * H, f = .14 * Math.min(X1 - X0, Y1 - Y0);
  const d = g.getImageData(0, 0, W, H), p = d.data, s = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  const fx = new Float32Array(W), fy = new Float32Array(H);
  for (let x = 0; x < W; x++) fx[x] = s((x - X0) / f) * s((X1 - x) / f);
  for (let y = 0; y < H; y++) fy[y] = s((y - Y0) / f) * s((Y1 - y) / f);
  for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (p[i] && p[i] < 252) p[i] *= fx[x] * fy[y];
  g.putImageData(d, 0, 0);
}

/* A sombra que fica é a de CONTATO: acompanha o contorno do aparelho e chega a
   zero antes da borda do quadro. (A do estúdio é uma mancha do tamanho do chão,
   que num fundo claro vira um retângulo cinza.) */
function sombraDeContato(g, W, H) {
  const d = g.getImageData(0, 0, W, H), p = d.data, m = novo(W, H), mg = m.getContext('2d'), md = mg.createImageData(W, H);
  for (let i = 3; i < p.length; i += 4) md.data[i] = p[i] > 249 ? 255 : 0;
  mg.putImageData(md, 0, 0);
  const b = novo(W, H), bg = b.getContext('2d');
  bg.filter = `blur(${W * .024}px)`; bg.drawImage(m, 0, W * .008);
  const f = bg.getImageData(0, 0, W, H).data;
  for (let i = 3; i < p.length; i += 4) if (p[i] && p[i] < 250) { const t = Math.min(1, f[i] / 128); p[i] = Math.max(p[i] > 225 ? p[i] * Math.min(1, t * 2) : 0, p[i] * t * t * (3 - 2 * t)); }
  g.putImageData(d, 0, 0);
}

/* Tira a sombra do chão (a fileira em escala é recortada rente ao corpo, e a
   sombra cortada viraria uma cunha cinza nos cantos). */
function semSombra(g, W, H) {
  const d = g.getImageData(0, 0, W, H), p = d.data;
  for (let i = 3; i < p.length; i += 4) p[i] = p[i] < 215 ? 0 : p[i] > 251 ? 255 : (p[i] - 215) * 7;
  g.putImageData(d, 0, 0);
}

/* Foto que não passa pelo compositor (o Mini Loop e a traseira da 4SW): a mesma
   conta dele, com as mesmas quatro luzes (iluminar() e luzDoPalco() do kit). */
async function revelar(g, W, H, ev, contraste, base, clima) {
  const passe = async (suf) => {
    const r = await fetch(base + suf); if (!r.ok) return null;
    const im = await createImageBitmap(await r.blob()), c = novo(W, H).getContext('2d', { willReadFrequently: true });
    c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, W, H);
    return c.getImageData(0, 0, W, H).data;
  };
  const L = await passe('-luzes.png'), K = await passe('-contra.png');
  if (L && K) {
    const lin = (v) => Math.pow(v, 2.2), cod = Float32Array.from({ length: 256 }, (_, i) => (Math.exp(i / 255 * 5.4848) - 1) / 60), in8 = Float32Array.from({ length: 256 }, (_, i) => lin(i / 255));
    const [e, r, b, c] = ['esquerda', 'direita', 'rebate', 'contra'].map((n) => clima[n][0]), ganho = 2 ** ev * clima.ambiente;
    const d = g.getImageData(0, 0, W, H), p = d.data, suave = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    for (let i = 0; i < p.length; i += 4) if (p[i + 3]) {
      const luz = cod[L[i]] * e + cod[L[i + 1]] * r + cod[L[i + 2]] * b + cod[K[i]] * c;
      const o = [in8[p[i]], in8[p[i + 1]], in8[p[i + 2]]], y = o[0] * .2126 + o[1] * .7152 + o[2] * .0722, m = .7 * suave((y - .05) / .15);
      for (let k = 0; k < 3; k++) {
        let v = o[k] * ganho + luz * (1 - m + m * Math.max(.7, Math.min(1.4, o[k] / Math.max(y, .004))));
        if (v > .55) v = .55 + .45 * (1 - Math.exp(-(v - .55) / .45));
        v = Math.pow(v, 1 / 2.2); p[i + k] = 255 * (v + (v * v * (3 - 2 * v) - v) * contraste);
      }
    }
    g.putImageData(d, 0, 0);
    return;
  }
  console.warn('sem as luzes: ' + base);
  const d = g.getImageData(0, 0, W, H), p = d.data, lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) { const c = Math.pow(Math.min(1, Math.pow(i / 255, 2.2) * 2 ** ev), 1 / 2.2); lut[i] = 255 * (c + (c * c * (3 - 2 * c) - c) * contraste); }
  for (let i = 0; i < p.length; i += 4) { p[i] = lut[p[i]]; p[i + 1] = lut[p[i + 1]]; p[i + 2] = lut[p[i + 2]]; }
  g.putImageData(d, 0, 0);
}

/* A caixa do que é opaco (o aparelho; a sombra do chão tem alfa parcial). */
function caixa(cv) {
  const g = cv.getContext('2d'), { width: W, height: H } = cv, a = g.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (a[(y * W + x) * 4 + 3] > 250) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0, y0, x1 + 2, y1 + 2];
}

const palcos = new Map();
async function palcoDe(kit, m) {
  if (!palcos.has(m.modelo)) {
    for (const [, p] of palcos) p.destruir();
    palcos.clear();
    const { criarPalcoFoto } = await import(kit + 'scripts/palco_foto.mjs');
    const pacote = m.pacote ? { pasta: m.pacote, ext: '.webp', luzDiferenca: true, pisadaRecortes: true } : {};
    palcos.set(m.modelo, await criarPalcoFoto({ estudio: 2, modelo: m.modelo, angulos: [], semPisada: m.semPisada, luzes: true, ...pacote }));
  }
  return palcos.get(m.modelo);
}

/* Desenha a foto inteira do ângulo, com margem, e devolve o canvas grande. */
async function tomada(kit, m, f) {
  const SS = 3000;
  if (f.arquivo) {
    const im = await createImageBitmap(await (await fetch(kit + f.arquivo)).blob());
    const cv = novo(SS, SS * im.height / im.width), g = cv.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, cv.width, cv.height);
    await revelar(g, cv.width, cv.height, f.ev ?? EV, f.contraste ?? CONTRASTE, kit + f.arquivo.replace(/\.png$/, ''), climaDe(f));
    const corpo = caixa(cv);
    if (!f.opaca) esfumar(g, cv.width, cv.height, [[0, 0], [1, 1]]);
    return { cv, corpo };
  }
  const p = await palcoDe(kit, m);
  await p.carregarAngulo(f.angulo);
  for (let i = 0; i < 8; i++) { p.luz(i, null); p.pressionar(i, 0); }
  if (f.aneis === 'preset') p.luz(f.ativo + 1, COR.azul, 1);
  else if (f.aneis) for (let i = 0; i < 8; i++) {
    const cor = i === 0 ? COR.live : i === 7 ? COR.glob : (m.cores || COR.fs)[i - 1] || COR.azul;
    p.luz(i, cor, f.aneis === 'live' && i > 0 && i < 7 && !LIGADOS[i - 1] ? .22 : 1);
  }
  if (f.pisa) p.pressionar(f.pisa, 1);
  p.tela(desenharTela(f.aneis === 'preset' ? 'preset' : 'live', m.teclas, f.ativo || 0));
  const W = SS, H = Math.round(SS / p.proporcao(f.angulo)), macro = f.angulo.startsWith('sw');
  const o = { angulo: f.angulo, escala: macro ? 1 : .8, foco: [.5, .5], contraste: f.contraste ?? CONTRASTE, exposicao: f.ev ?? EV, luzes: climaDe(f) };
  const cv = novo(W, H), g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(p.filmar(W, H, o), 0, 0);
  const corpo = caixa(cv);
  if (!macro) esfumar(g, W, H, p.fotoNaTela());
  /* O halo dos anéis e da tela: só a luz emitida, desfocada e somada. */
  const luz = novo(W / 4, H / 4);
  luz.getContext('2d').drawImage(p.filmar(W, H, { ...o, luz: true }), 0, 0, luz.width, luz.height);
  g.save(); g.globalCompositeOperation = 'screen';
  for (const [r, a] of [[4, .6], [14, .62], [40, .42]]) { g.filter = `blur(${r * W / 1500}px)`; g.globalAlpha = a; g.drawImage(luz, 0, 0, W, H); }
  g.restore();
  return { cv, corpo };
}

/* f.corte: 'corpo' = recorte justo no aparelho (as fotos da fileira em escala);
   f.recorte [x, y, largura], em frações do corpo = um pedaço de perto;
   senão, quadro de proporção `prop` com o aparelho no meio ocupando `ocupa` da
   largura (ou da altura, o que bater primeiro) e `desvio` em frações do quadro. */
export async function foto(kit, m, f, larguras) {
  const { cv, corpo: [x0, y0, x1, y1] } = await tomada(kit, m, f);
  if (f.corte === 'corpo') semSombra(cv.getContext('2d'), cv.width, cv.height);
  let sx, sy, sw, sh;
  if (f.corte === 'corpo') {
    sx = x0; sy = y0; sw = x1 - x0; sh = y1 - y0;
    /* A base termina na primeira linha cheia: abaixo dela só sobram pontos soltos. */
    const cheia = y => { const l = cv.getContext('2d').getImageData(x0, y, sw, 1).data; let n = 0; for (let i = 3; i < l.length; i += 4) n += l[i] > 250; return n > sw * .8; };
    while (sh > 1 && !cheia(sy + sh - 1)) sh--;
  }
  else if (f.recorte) { sw = (x1 - x0) * f.recorte[2]; sh = sw / 1.6; sx = x0 + (x1 - x0) * f.recorte[0]; sy = y0 + (y1 - y0) * f.recorte[1]; }
  else if (f.opaca || f.angulo?.startsWith('sw')) {
    const prop = f.prop || 1.6; sw = Math.min(cv.width, cv.height * prop) / (f.zoom || 1); sh = sw / prop;
    sx = (cv.width - sw) / 2 + (f.desvio?.[0] || 0) * sw; sy = (cv.height - sh) / 2 + (f.desvio?.[1] || 0) * sh;
  } else {
    const prop = f.prop || 1.6, ocupa = f.ocupa || .9;
    sw = Math.max((x1 - x0) / ocupa, (y1 - y0) * prop / Math.min(.94, ocupa)); sh = sw / prop;
    sx = (x0 + x1) / 2 - sw / 2 + (f.desvio?.[0] || 0) * sw; sy = (y0 + y1) / 2 - sh / 2 + (f.desvio?.[1] || 0) * sh;
  }
  const saidas = [];
  for (const larg of larguras) {
    const s = novo(larg, larg * sh / sw), g = s.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(cv, sx, sy, sw, sh, 0, 0, s.width, s.height);
    if (f.corte !== 'corpo' && !f.recorte && !f.opaca && !f.angulo?.startsWith('sw')) { sombraDeContato(g, s.width, s.height); esfumar(g, s.width, s.height, [[0, 0], [1, 1]]); }
    const blob = await new Promise((ok) => s.toBlob(ok, 'image/webp', f.q || (larg > 1000 ? .72 : .78)));
    const b = new Uint8Array(await blob.arrayBuffer());
    let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode(...b.subarray(i, i + 32768));
    saidas.push({ w: s.width, h: s.height, b64: btoa(t) });
  }
  return saidas;
}
