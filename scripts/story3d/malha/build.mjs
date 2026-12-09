/* Gera o palco 3D da Visão geral da 8SW+ (dez/2026).

   Entrada: o modelo Three.js do kit de vídeo
     ../marketing/KIT_VIDEO/01_CONTROLADORA_3D/threejs/modelo-8sw.mjs
   (7,5 MB: a geometria vai dentro dele em base64 de gzip) e o three.js
   copiado no kit (vendor/three.module.js + three.core.js).

   Saída (as três vão para o site; NÃO edite à mão):
     assets/3d/8sw.bin                  geometria + três mapas, quantizados
                                        e comprimidos (~1 MB, era 5,6 MB)
     scripts/story3d/modelo.gerado.mjs  o código do modelo, lendo o .bin
     js/story3d.js                      palco.mjs + modelo + three, num
                                        módulo só (carregado sob demanda
                                        pelo js/story.js)

   Uso (na raiz do Site/):  node scripts/story3d/build.mjs
   Precisa do esbuild do webApp/ (webApp/node_modules), sem npm install
   aqui. As telas do display NÃO saem do kit: as de lá mostram marcas de
   terceiros. O palco desenha a tela da controladora por código. */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../..');   // (movido para malha/ em 09/dez/2026)
const repo = path.resolve(site, '..');
const kit = path.join(repo, 'marketing/KIT_VIDEO/01_CONTROLADORA_3D');
const fonte = fs.readFileSync(path.join(kit, 'threejs/modelo-8sw.mjs'), 'utf8');

function pegar(re, nome) {
  const m = fonte.match(re);
  if (!m) throw new Error('Não achei ' + nome + ' no modelo do kit.');
  return m[1];
}
const raw = zlib.gunzipSync(Buffer.from(pegar(/const dados = "([^"]+)"/, 'dados'), 'base64'));
const ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
const malhas = JSON.parse(pegar(/const malhas = (\[.*?\]);\n/s, 'malhas'));
const mapas = JSON.parse(pegar(/const mapas = (\{[^}]+\})/, 'mapas'));
const descricoes = pegar(/const descricoes = (\[.*?\]);\n/s, 'descricoes');
const centrosAros = pegar(/const centrosAros = (\[.*?\]);/s, 'centrosAros');

/* ---------- 1. o pacote binário ------------------------------------ */
const MAPAS = ['tinta.gray', 'pintura.gray', 'metal.gray'];
const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
for (const m of malhas) {
  const p = new Float32Array(ab, ...m.pos);
  for (let i = 0; i < p.length; i++) { const a = i % 3; if (p[i] < mn[a]) mn[a] = p[i]; if (p[i] > mx[a]) mx[a] = p[i]; }
}
let nPos = 0, nInd = 0;
for (const m of malhas) { nPos += m.pos[1]; nInd += m.ind[1]; if (m.nor[1] !== m.pos[1]) throw new Error('normais ≠ posições'); }
const qPos = new Uint16Array(nPos), qNor = new Int8Array(nPos), qInd = new Uint32Array(nInd);
{
  let k = 0, j = 0;
  for (const m of malhas) {
    const p = new Float32Array(ab, ...m.pos), n = new Float32Array(ab, ...m.nor), ind = new Uint32Array(ab, ...m.ind);
    for (let i = 0; i < p.length; i++, k++) {
      const a = i % 3;
      qPos[k] = Math.round(((p[i] - mn[a]) / (mx[a] - mn[a])) * 65535);
      qNor[k] = Math.max(-127, Math.min(127, Math.round(n[i] * 127)));
    }
    qInd.set(ind, j); j += ind.length;
  }
}
/* Delta por componente (posição) e por índice, e os bytes separados por
   plano: é o que deixa o gzip achar repetição. */
const dPos = new Int16Array(nPos);
for (let i = 0; i < nPos; i++) dPos[i] = i < 3 ? qPos[i] : (qPos[i] - qPos[i - 3]);
const dInd = new Int32Array(nInd);
for (let i = 0, prev = 0; i < nInd; i++) { dInd[i] = qInd[i] - prev; prev = qInd[i]; }
function planos(typed, w) {
  const u8 = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength), L = typed.length, o = Buffer.alloc(u8.length);
  for (let j = 0; j < L; j++) for (let b = 0; b < w; b++) o[b * L + j] = u8[j * w + b];
  return o;
}
const partes = [planos(dPos, 2), Buffer.from(qNor.buffer), planos(dInd, 4)];
for (const k of MAPAS) partes.push(raw.subarray(mapas[k][0], mapas[k][0] + mapas[k][1]));
const pacote = zlib.gzipSync(Buffer.concat(partes), { level: 9 });
fs.mkdirSync(path.join(site, 'assets/3d'), { recursive: true });
fs.writeFileSync(path.join(site, 'assets/3d/8sw.bin'), pacote);

/* O buffer que o navegador monta: floats e índices nos lugares novos. */
let off = 0;
const novasMalhas = malhas.map(m => {
  const n = { ...m };
  n.pos = [off, m.pos[1]]; off += m.pos[1] * 4;
  n.nor = [off, m.nor[1]]; off += m.nor[1] * 4;
  n.ind = [off, m.ind[1]]; off += m.ind[1] * 4;
  return n;
});
const novosMapas = {};
for (const k of MAPAS) { novosMapas[k] = [off, mapas[k][1]]; off += mapas[k][1]; off = Math.ceil(off / 4) * 4; }
const meta = {
  tamanho: off, pos: nPos, ind: nInd, mn, mx,
  malhas: malhas.map(m => [m.pos[1], m.ind[1]]),
  mapas: MAPAS.map(k => mapas[k][1])
};

/* ---------- 2. o código do modelo ---------------------------------- */
let codigo = fonte.slice(0, fonte.indexOf('const mapas = '));
function trocar(de, para) {
  if (!codigo.includes(de)) throw new Error('Trecho mudou no modelo do kit: ' + de.slice(0, 70));
  codigo = codigo.replace(de, para);
}
trocar("export async function criarModelo8SW(THREE, { ligado = false, painel = 'amplificador' } = {}) {",
       'export async function criarModelo8SW(THREE, { url } = {}) {');
trocar(`  const bytes = Uint8Array.from(atob(dados), caractere => caractere.charCodeAt(0));
  const fluxo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const buffer = await new Response(fluxo).arrayBuffer();`, '  const buffer = await carregarBuffer(url);');
const ini = codigo.indexOf('  let aceso=ligado;');
const fim = codigo.indexOf('  return montagem;\n}', ini);
if (ini < 0 || fim < 0) throw new Error('Trecho do painel mudou no modelo do kit.');
codigo = codigo.slice(0, ini) + `  /* Site: a tela é uma textura entregue pelo palco (desenhada por código)
     e cada anel recebe a cor dele, 0 = apagado. Índices: 0 LIVE MODE,
     1..3 footswitches 1..3, 4..6 footswitches 4..6, 7 GLOBAL SWITCH. */
  const apagado=materiais[24];
  montagem.userData.aplicar=(cores,tela)=>{
    if(tela){ if(lcd.emissiveMap!==tela){ lcd.emissiveMap=tela; lcd.needsUpdate=true; } visor.material=lcd; }
    else visor.material=apagado;
    aros.forEach((aro,i)=>{
      const cor=cores?(cores[i]|0):0;
      aro.material=cor?nylonIluminado(cor):materiais[11];
      reflexos[i].emissive.setHex(cor);
      manchas[i].visible=Boolean(cor);
      manchas[i].material.color.setHex(cor);
    });
  };
  const acionadores=[];
  montagem.traverse(o=>{
    if(!o.userData.acionador8SW) return;
    const x=o.position.x,z=o.position.z;
    acionadores[z<-.02?(x<0?0:7):(z>.03?1:4)+(x<-.03?0:x>.03?2:1)]=o;
  });
  montagem.userData.acionadores=acionadores;
  montagem.userData.lcd=lcd;
  montagem.userData.aplicar(null,null);
` + codigo.slice(fim);

const gerado = `// GERADO por scripts/story3d/build.mjs a partir do modelo do kit de vídeo.
// Não edite: rode o build de novo.
${codigo}
const centrosAros = ${centrosAros};
const descricoes = ${descricoes};
const malhas = ${JSON.stringify(novasMalhas)};
const mapas = ${JSON.stringify(novosMapas)};
const PACOTE = ${JSON.stringify(meta)};
async function carregarBuffer(url) {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error('Modelo 3D: HTTP ' + resp.status);
  let ab = await resp.arrayBuffer(), u8 = new Uint8Array(ab);
  if (u8[0] === 0x1f && u8[1] === 0x8b) {
    const fluxo = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'));
    ab = await new Response(fluxo).arrayBuffer(); u8 = new Uint8Array(ab);
  }
  const P = PACOTE, out = new ArrayBuffer(P.tamanho);
  const pos = new Float32Array(P.pos), nor = new Float32Array(P.pos), ind = new Uint32Array(P.ind);
  let o = 0;
  const q = new Uint16Array(P.pos), esc = [0, 1, 2].map(a => (P.mx[a] - P.mn[a]) / 65535);
  for (let j = 0; j < P.pos; j++) {
    const d = ((u8[o + j] | (u8[o + P.pos + j] << 8)) << 16) >> 16;
    q[j] = j < 3 ? d : (q[j - 3] + d) & 0xffff;
    const a = j % 3; pos[j] = P.mn[a] + q[j] * esc[a];
  }
  o += P.pos * 2;
  for (let j = 0; j < P.pos; j++) nor[j] = ((u8[o + j] << 24) >> 24) / 127;
  o += P.pos;
  const L = P.ind;
  for (let j = 0, prev = 0; j < L; j++) {
    const d = u8[o + j] | (u8[o + L + j] << 8) | (u8[o + 2 * L + j] << 16) | (u8[o + 3 * L + j] << 24);
    prev = (prev + d) >>> 0; ind[j] = prev;
  }
  o += L * 4;
  let kp = 0, ki = 0;
  P.malhas.forEach(([np, ni], i) => {
    const m = malhas[i];
    new Float32Array(out, m.pos[0], np).set(pos.subarray(kp, kp + np));
    new Float32Array(out, m.nor[0], np).set(nor.subarray(kp, kp + np));
    new Uint32Array(out, m.ind[0], ni).set(ind.subarray(ki, ki + ni));
    kp += np; ki += ni;
  });
  Object.keys(mapas).forEach((k, i) => {
    new Uint8Array(out, mapas[k][0], P.mapas[i]).set(u8.subarray(o, o + P.mapas[i]));
    o += P.mapas[i];
  });
  return out;
}
`;
fs.writeFileSync(path.join(here, 'modelo.gerado.mjs'), gerado);

/* ---------- 3. o módulo do site ------------------------------------ */
const require = createRequire(path.join(repo, 'webApp/package.json'));
const esbuild = require('esbuild');
await esbuild.build({
  entryPoints: [path.join(here, 'palco.mjs')],
  bundle: true, format: 'esm', minify: true, target: ['es2020'],
  outfile: path.join(site, 'js/story3d_malha.js'),   // não é carregado por ninguém
  alias: { three: path.join(kit, 'vendor/three.module.js') },
  legalComments: 'none',
  banner: { js: '/* BFMIDI · palco 3D da 8SW+ (gerado por scripts/story3d/build.mjs). three.js © 2010-2026 Three.js Authors, MIT. */' }
});
const kb = f => (fs.statSync(f).size / 1024).toFixed(0) + ' KB';
console.log('assets/3d/8sw.bin ' + kb(path.join(site, 'assets/3d/8sw.bin')) +
            ' · js/story3d.js ' + kb(path.join(site, 'js/story3d.js')) +
            ' (gzip ' + (zlib.gzipSync(fs.readFileSync(path.join(site, 'js/story3d.js'))).length / 1024).toFixed(0) + ' KB)');
