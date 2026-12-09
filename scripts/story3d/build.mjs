/* Gera o js/story3d.js: o palco da Visão geral da 8SW+ com as fotos do
   estúdio (palco.mjs) + o compositor do kit de vídeo (palco_foto.mjs) + o
   three.js do kit, num módulo só, carregado sob demanda pelo js/story.js.

   As fotos NÃO saem daqui: são as de assets/story8sw/, geradas por
   scripts/story_fotos/preparar.py.

   Uso (na raiz do Site/):  node scripts/story3d/build.mjs
   Precisa do esbuild do webApp/ (webApp/node_modules), sem npm install aqui.

   O palco antigo, com a malha 3D em tempo real (assets/3d/8sw.bin), ficou
   em scripts/story3d/malha/ e não é mais gerado (decisão D5 do plano). */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../..');
const repo = path.resolve(site, '..');
// ESBUILD_DIR: uma pasta com o esbuild desta máquina (no Mac o webApp/node_modules
// que chega pelo OneDrive traz o binário do Windows).
const require = createRequire(path.join(process.env.ESBUILD_DIR || path.join(repo, 'webApp'), 'package.json'));
const esbuild = require('esbuild');
const saida = path.join(site, 'js/story3d.js');
await esbuild.build({
  entryPoints: [path.join(here, 'palco.mjs')],
  bundle: true, format: 'esm', minify: true, target: ['es2020'],
  outfile: saida,
  legalComments: 'none',
  banner: { js: '/* BFMIDI · palco da 8SW+ com as fotos do estúdio (gerado por scripts/story3d/build.mjs). three.js © 2010-2026 Three.js Authors, MIT. */' }
});
const kb = (n) => (n / 1024).toFixed(0) + ' KB';
const bytes = fs.readFileSync(saida);
console.log('js/story3d.js ' + kb(bytes.length) + ' (gzip ' + kb(zlib.gzipSync(bytes).length) + ')');
