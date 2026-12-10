/* Grava as PASSAGENS entre trechos da Visão geral (clipes do F5 ou fusão), quadro a quadro, num
   Chrome sem janela: rola de um trecho ao seguinte e copia o canvas do palco a cada ~70 ms.

   Uso: node scripts/story_fotos/passagens.mjs <pasta> [modelo=8sw] [pc|cel] [ida|volta]
   Precisa do site servido (SITE_URL, padrão http://localhost:8965/). Sai <pasta>/<de>-<para>/NNN.png
   e uma folha <de>-<para>.jpg com os quadros lado a lado (ffmpeg). */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { abrirChrome, dormir } from '../../../marketing/KIT_VIDEO/03_APP_SIMULADO/gravador/cdp.mjs';

const saida = path.resolve(process.argv[2] || 'passagens');
const modelo = process.argv[3] || '8sw';
const tela = process.argv[4] || 'pc';
const volta = process.argv[5] === 'volta';
const URL_SITE = process.env.SITE_URL || 'http://localhost:8965/';
const T = tela === 'cel' ? { w: 375, h: 812, dpr: 2, mobile: true } : { w: 1440, h: 900, dpr: 1, mobile: false };
let TRECHOS = [['hero', '.st-hero'], ['controle', '#st-controle'], ['preset', '#st-preset'], ['live', '#st-live'],
  ['tela', '#st-tela'], ['conexoes', '#st-conexoes'], ['final', '.st-final']];
if (volta) TRECHOS = TRECHOS.slice().reverse();

const { cdp, fechar } = await abrirChrome({ largura: T.w, altura: T.h, extras: ['--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const rolar = (sel) => cdp.js(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); const st = document.querySelector('.st-stage').getBoundingClientRect(); const alvo = innerWidth <= 960 ? st.bottom + (innerHeight - st.bottom) * .25 : innerHeight * .3; scrollTo(0, Math.max(0, el.getBoundingClientRect().top + scrollY - alvo)); })()`);
try {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: T.w, height: T.h, deviceScaleFactor: T.dpr, mobile: T.mobile });
  await cdp.send('Page.navigate', { url: URL_SITE + '?p=' + Date.now() + '#' + modelo });
  for (let i = 0; i < 80; i++) { await dormir(250); if (await cdp.js(`!!document.querySelector('.st-stage.is-3d')`)) break; }
  await rolar(TRECHOS[0][1]);
  await dormir(4000);
  for (let k = 0; k + 1 < TRECHOS.length; k++) {
    const [de] = TRECHOS[k], [para, sel] = TRECHOS[k + 1];
    const pasta = path.join(saida, de + '-' + para);
    fs.rmSync(pasta, { recursive: true, force: true }); fs.mkdirSync(pasta, { recursive: true });
    await rolar(sel);
    const t0 = Date.now();
    let n = 0;
    while (Date.now() - t0 < 3000) {
      const url = await cdp.js(`(() => { const c = document.querySelector('.st-stage__canvas'); const o = document.createElement('canvas'); o.width = 480; o.height = Math.round(480 * c.height / c.width); const g = o.getContext('2d'); g.fillStyle = '#14171d'; g.fillRect(0, 0, o.width, o.height); g.drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/png'); })()`);
      fs.writeFileSync(path.join(pasta, String(n++).padStart(3, '0') + '.png'), Buffer.from(url.split(',')[1], 'base64'));
      await dormir(90);
    }
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(pasta, '%03d.png'), '-vf', 'tile=6x' + Math.ceil(n / 6), '-frames:v', '1', '-q:v', '3', path.join(saida, de + '-' + para + '.jpg')]);
    console.log(de + ' → ' + para + ': ' + n + ' quadros');
    await dormir(1200);
  }
} finally { await fechar(); }
