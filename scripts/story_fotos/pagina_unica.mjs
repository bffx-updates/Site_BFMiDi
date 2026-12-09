/* Confere a PÁGINA ÚNICA do modelo (09/12/2026): Visão geral, Recursos e
   Conexões rolando juntos. Para cada modelo, num Chrome sem janela:
   clica em cada aba do #msec e confere se a seção certa chegou ao topo,
   se a aba acesa e o endereço acompanham, e se a rolagem manual acende a
   aba da seção. Grava um print de cada seção (computador e celular).

   Uso: SITE_URL=http://localhost:8965/ node scripts/story_fotos/pagina_unica.mjs <pasta> */
import fs from 'node:fs';
import path from 'node:path';
import { abrirChrome, dormir } from '../../../marketing/KIT_VIDEO/03_APP_SIMULADO/gravador/cdp.mjs';

const saida = path.resolve(process.argv[2] || 'prints');
const URL_SITE = process.env.SITE_URL || 'http://localhost:8966/';
fs.mkdirSync(saida, { recursive: true });
const MODELOS = ['8sw', '6sw', 'nano', 'micro'];
const TELAS = [{ nome: 'pc', w: 1440, h: 900, dpr: 1, mobile: false }, { nome: 'cel', w: 375, h: 812, dpr: 2, mobile: true }];
let falhas = 0;

const { cdp, fechar } = await abrirChrome({ largura: 1440, altura: 900, extras: ['--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  for (const t of TELAS) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: t.w, height: t.h, deviceScaleFactor: t.dpr, mobile: t.mobile });
    for (const m of MODELOS) {
      await cdp.send('Page.navigate', { url: URL_SITE + '?t=' + Date.now() + '#' + m });
      await dormir(2200);
      for (const v of ['conects', 'info', 'home']) {
        await cdp.js(`document.querySelector('.msec__tab[data-view="${v}"]').click()`);
        await dormir(1600);
        const r = await cdp.js(`(() => {
          const story = !!document.querySelector('#panel-home.is-story');
          const id = ${JSON.stringify(v)} === 'home' ? null : story ? ({ info: 'st-controle', conects: 'st-conexoes' })[${JSON.stringify(v)}] : 'panel-' + ${JSON.stringify(v)};
          const el = id && document.getElementById(id);
          return { y: Math.round(scrollY), topo: el ? Math.round(el.getBoundingClientRect().top) : null,
            aba: (document.querySelector('.msec__tab[aria-current]') || {}).dataset?.view, hash: location.hash };
        })()`);
        const ok = r.aba === v && (v === 'home' ? r.y < 5 : r.topo > -5 && r.topo < 480) && r.hash.endsWith(v === 'home' ? m : v);
        if (!ok) falhas++;
        console.log(`${t.nome} ${m.padEnd(5)} ${v.padEnd(7)} ${ok ? 'ok ' : 'ERRO'} ${JSON.stringify(r)}`);
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
        fs.writeFileSync(path.join(saida, `unica-${t.nome}-${m}-${v}.jpg`), Buffer.from(data, 'base64'));
      }
      // rolagem manual: do topo até o fim, a aba acesa tem de passar por info e conects
      const vistas = await cdp.js(`(async () => {
        const visto = new Set(); scrollTo(0, 0); await new Promise(r => setTimeout(r, 300));
        for (let y = 0; y < document.documentElement.scrollHeight; y += 200) {
          scrollTo(0, y); await new Promise(r => setTimeout(r, 120));
          visto.add(document.querySelector('.msec__tab[aria-current]').dataset.view);
        }
        return [...visto].join(',');
      })()`);
      const ok = vistas.includes('info') && vistas.includes('conects');
      if (!ok) falhas++;
      console.log(`${t.nome} ${m.padEnd(5)} rolagem ${ok ? 'ok ' : 'ERRO'} ${vistas}`);
    }
  }
} finally { fechar(); }
console.log(falhas ? falhas + ' falha(s)' : 'tudo certo');
