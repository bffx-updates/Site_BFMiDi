/* Prints da Visão geral da 8SW+, trecho por trecho, num Chrome sem janela
   (F4 do PLANO_LANDING_FOTOS_BLENDER.md). Precisa do site servido em
   http://localhost:8966 (config vitrine-local-win do .claude/launch.json, ou
   node tools/serve_static.mjs Site 8966).

   Uso: node scripts/story_fotos/prints.mjs <pasta de saída> [prefixo]
   Grava <prefixo>-pc-<trecho>.png (1440×900) e <prefixo>-cel-<trecho>.png
   (375×812, 2x). Usa o cliente do DevTools do kit de vídeo. */
import fs from 'node:fs';
import path from 'node:path';
import { abrirChrome, dormir } from '../../../marketing/KIT_VIDEO/03_APP_SIMULADO/gravador/cdp.mjs';

const saida = path.resolve(process.argv[2] || 'prints');
const prefixo = process.argv[3] || 'print';
const URL_SITE = process.env.SITE_URL || 'http://localhost:8966/';
fs.mkdirSync(saida, { recursive: true });

const TRECHOS = [['hero', '.st-hero'], ['controle', '#st-controle'], ['preset', '#st-preset'], ['live', '#st-live'],
  ['tela', '#st-tela'], ['conexoes', '#st-conexoes'], ['final', '.st-final']];
const TELAS = [
  { nome: 'pc', w: 1440, h: 900, dpr: 1, mobile: false, linha: .3, so: null },
  { nome: 'cel', w: 375, h: 812, dpr: 2, mobile: true, linha: .6, so: null }
];

const { cdp, fechar } = await abrirChrome({ largura: 1440, altura: 900, extras: ['--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  for (const t of TELAS) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: t.w, height: t.h, deviceScaleFactor: t.dpr, mobile: t.mobile });
    await cdp.send('Page.navigate', { url: URL_SITE + '?print=' + Date.now() + '#8sw' });
    await dormir(1500);
    let pronto = false;
    for (let i = 0; i < 60 && !pronto; i++) {
      await dormir(250);
      pronto = await cdp.js(`!!document.querySelector('.st-stage.is-3d')`);
    }
    if (!pronto) console.log(t.nome + ': o palco animado não subiu (ficaram as fotos)');
    await dormir(1200);
    for (const [nome, sel] of TRECHOS) {
      await cdp.js(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); const st = document.querySelector('.st-stage').getBoundingClientRect(); const alvo = innerWidth <= 960 ? st.bottom + (innerHeight - st.bottom) * .25 : innerHeight * ${t.linha}; scrollTo(0, Math.max(0, el.getBoundingClientRect().top + scrollY - alvo)); })()`);
      await dormir(900);
      // de novo: no celular a foto só fica presa depois de rolar, e a conta usa a posição dela
      await cdp.js(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); const st = document.querySelector('.st-stage').getBoundingClientRect(); const alvo = innerWidth <= 960 ? st.bottom + (innerHeight - st.bottom) * .25 : innerHeight * ${t.linha}; scrollTo(0, Math.max(0, el.getBoundingClientRect().top + scrollY - alvo)); })()`);
      await dormir(3200);
      const shot = await cdp.js(`document.querySelector('.st-stage').getAttribute('data-shot')`);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const arq = path.join(saida, `${prefixo}-${t.nome}-${nome}.png`);
      fs.writeFileSync(arq, Buffer.from(data, 'base64'));
      console.log(arq + (shot !== nome ? '  (palco em ' + shot + ')' : ''));
    }
  }
} finally { fechar(); }
