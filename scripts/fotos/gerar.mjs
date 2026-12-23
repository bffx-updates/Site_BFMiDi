/* DO VISUAL ANTERIOR (até dez/2026). As fotos de hoje saem do cinza/fotos.py, e
   rodar este aqui escreve por cima de algumas delas: por isso ele só anda com
   --visual-antigo.

   Gera as FOTOS PARADAS das páginas de produto: assets/fotos/<hash>-<cena>.webp
   (1600 px) e -sm.webp (800 px), e as fotos recortadas da fileira de modelos
   (assets/<shot>.webp, -sm, -xs e -thumb) dos modelos que nasceram no 3D.

   Uso (na raiz do Site/):  node scripts/fotos/gerar.mjs [filtro ...]
     node scripts/fotos/gerar.mjs            todas
     node scripts/fotos/gerar.mjs 4sw        só as que têm "4sw" no nome
   Precisa do Chrome instalado e do kit de vídeo (marketing/KIT_VIDEO), de onde
   vêm as fotos do estúdio do Blender. A 6SW+ e a MICRO S3 usam as cópias de
   scripts/fotos/origem/, porque o kit não tem os quatro ângulos delas.

   As luzes somadas a cada foto saem do luzes.py (Blender) e ficam em luzes/.

   Foto nova = uma linha em FOTOS. O que cada campo faz está no estudio.mjs. */
import fs from 'node:fs';
import path from 'node:path';
if (!process.argv.includes('--visual-antigo')) { console.error('Fotos do visual anterior. As de hoje: python scripts/fotos/cinza/fotos.py'); process.exit(1); }
import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url)), site = path.resolve(aqui, '../..');
let raiz = site;
while (!fs.existsSync(path.join(raiz, 'marketing/KIT_VIDEO'))) {
  if (path.dirname(raiz) === raiz) throw new Error('Não achei o marketing/KIT_VIDEO acima do site.');
  raiz = path.dirname(raiz);
}
const KIT = '/marketing/KIT_VIDEO/01_CONTROLADORA_3D/';
const url = (p) => '/' + path.relative(raiz, p).split(path.sep).map(encodeURIComponent).join('/');
const { abrirChrome } = await import(pathToFileURL(path.join(raiz, 'marketing/KIT_VIDEO/03_APP_SIMULADO/gravador/cdp.mjs')).href);

const origem = (h) => url(path.join(aqui, 'origem', h)) + '/';
const semGeral = ['heroi', 'saidas', 'tela', 'traseira'];
const M = {
  '8sw':   { modelo: '8sw', teclas: 6, semPisada: semGeral },
  '6sw':   { modelo: '6sw', teclas: 6, semPisada: semGeral, pacote: origem('6sw') },
  nano:    { modelo: 'nano', teclas: 6, semPisada: semGeral },
  micro:   { modelo: 'micro', teclas: 4, semPisada: semGeral, pacote: origem('micro') },
  /* cores bem diferentes: sem tela, é o anel que diz qual efeito está ligado */
  '4sw':   { modelo: '4sw', teclas: 4, semPisada: [], cores: ['#ff2d3d', '#3b8cff', '#1fe05a', '#8a2bff'] },
  loop:    { modelo: 'loop' }
};
/* As quatro com tela: as mesmas seis fotos. A `perto` é a tela e os anéis de
   perto, recortados do mesmo ângulo da `live`. */
const PERTO = {
  '8sw': [.19, .012, .62], '6sw': [.055, .01, .42], nano: [.19, .03, .62], micro: [.11, .12, .78]
};
/* Vistas mais de cima: a frente aparece estreita e pede mais do rebatedor. */
const FRENTE = { rebate: .8 };
const comTela = (h) => [
  { m: h, cena: 'hero',     angulo: 'heroi',    aneis: 'preset', ativo: 0 },
  { m: h, cena: 'saidas',   angulo: 'saidas',   aneis: 'preset', ativo: 0 },
  { m: h, cena: 'preset',   angulo: 'geral',    aneis: 'preset', ativo: 1, pisa: 2, luz: FRENTE },
  { m: h, cena: 'live',     angulo: 'tela',     aneis: 'live' },
  { m: h, cena: 'perto',    angulo: 'tela',     aneis: 'live', recorte: PERTO[h] },
  { m: h, cena: 'traseira', angulo: 'traseira', aneis: 'todos' }
];
const FOTOS = [
  ...comTela('8sw'), ...comTela('6sw'), ...comTela('nano'), ...comTela('micro'),
  { m: '4sw', cena: 'hero',     angulo: 'geral',    aneis: 'todos', luz: FRENTE },
  { m: '4sw', cena: 'preset',   angulo: 'superior', aneis: 'preset', ativo: 2, pisa: 3, luz: FRENTE },
  { m: '4sw', cena: 'live',     angulo: 'direita',  aneis: 'todos', luz: FRENTE },
  { m: '4sw', cena: 'led',      angulo: 'sw3',      aneis: 'todos' },
  { m: '4sw', cena: 'traseira', arquivo: 'estudio2_4sw/traseira.png' },
  { m: '4sw', shot: '4sw-frente', angulo: 'reto', aneis: 'preset', ativo: 0, corte: 'corpo' },
  /* a fileira em escala (Início, Controladoras, menu, Comprar): todas iguais */
  { m: '8sw', shot: '8sw-frente', angulo: 'tela', aneis: 'preset', ativo: 0, corte: 'corpo' },
  { m: '6sw', shot: '6sw-frente', angulo: 'tela', aneis: 'preset', ativo: 0, corte: 'corpo' },
  { m: 'nano', shot: 'nano-frente', angulo: 'tela', aneis: 'preset', ativo: 0, corte: 'corpo' },
  { m: 'micro', shot: 'micro-frente', angulo: 'tela', aneis: 'preset', ativo: 0, corte: 'corpo' },
  { m: 'loop', cena: 'hero',     arquivo: 'estudio2_miniloop/geral.png' },
  { m: 'loop', cena: 'loops',    arquivo: 'estudio2_miniloop/close-loops.png', opaca: true },
  { m: 'loop', cena: 'presets',  arquivo: 'estudio2_miniloop/superior.png' },
  { m: 'loop', cena: 'logo',     arquivo: 'estudio2_miniloop/close-logo.png', opaca: true },
  { m: 'loop', cena: 'traseira', arquivo: 'estudio2_miniloop/conectores.png' },
  { m: 'loop', shot: 'loop-frente', arquivo: 'estudio2_miniloop/reto.png', corte: 'corpo' }
];

const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
const servidor = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/vazio.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end('<!doctype html><meta charset=utf-8>'); return; }
  let f = path.join(raiz, p);
  /* as luzes que o kit não tem moram aqui: luzes/<pasta do kit ou de origem>/ */
  const luz = /([^/]+)\/([^/]+-(?:luzes|contra))\.(?:png|webp)$/.exec(p);
  if (luz && !fs.existsSync(f)) f = path.join(aqui, 'luzes', luz[1], luz[2] + '.webp');
  if (!f.startsWith(raiz) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const base = 'http://127.0.0.1:' + servidor.address().port;

const filtros = process.argv.slice(2);
const nome = (f) => f.shot || f.m + '-' + f.cena;
const lista = FOTOS.filter((f) => !filtros.length || filtros.some((x) => nome(f).includes(x)));
/* Provas: SAIDA=<pasta> grava fora do site; AJUSTE='{"ev":0}' muda os campos de todas. */
const saida = process.env.SAIDA || path.join(site, 'assets');
if (process.env.AJUSTE) lista.forEach((f) => Object.assign(f, JSON.parse(process.env.AJUSTE)));
fs.mkdirSync(path.join(saida, 'fotos'), { recursive: true });
const { cdp, fechar } = await abrirChrome({ porta: +process.env.PORTA || 9471, largura: 800, altura: 600, extras: ['--enable-gpu', '--ignore-gpu-blocklist'] });
let falhas = 0;
try {
  const pronta = cdp.uma('Page.loadEventFired');
  await cdp.send('Page.navigate', { url: base + '/vazio.html' });
  await pronta;
  await cdp.js(`import(${JSON.stringify(base + url(path.join(aqui, 'estudio.mjs')))}).then((m) => { window.E = m; return 1; })`);
  for (const f of lista) {
    /* na fileira em escala: a grande, a -sm, a -xs e a miniatura do menu */
    const larg = f.shot ? [1600, 800, 400, 460] : [1600, 800], suf = f.shot ? ['', '-sm', '-xs', '-thumb'] : ['', '-sm'];
    try {
      const r = await cdp.js(`E.foto(${JSON.stringify(base + KIT)}, ${JSON.stringify(M[f.m])}, ${JSON.stringify(f)}, ${JSON.stringify(larg)})`);
      const kb = r.map((x, i) => {
        const b = Buffer.from(x.b64, 'base64');
        fs.writeFileSync(path.join(saida, f.shot ? '' : 'fotos', nome(f) + suf[i] + '.webp'), b);
        return Math.round(b.length / 1024);
      });
      console.log(nome(f).padEnd(16), r[0].w + '×' + r[0].h, kb.join(' / ') + ' KB');
    } catch (e) { falhas++; console.error('FALHOU ' + nome(f) + ': ' + e.message); }
  }
} finally { fechar(); servidor.close(); }
process.exitCode = falhas ? 1 : 0;
