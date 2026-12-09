/* F4 do PLANO_LANDING_FOTOS_BLENDER.md: mede o tempo de cada quadro do palco da Visão geral
   (8SW+) no Chrome sem janela, em quatro momentos (passagem entre ângulos, zoom, parado com a
   demonstração, PRESET → LIVE). Precisa da vitrine servida (SITE_URL, padrão localhost:8966).
   Uso: node scripts/story_fotos/medir.mjs */
import { abrirChrome, dormir } from '../../../marketing/KIT_VIDEO/03_APP_SIMULADO/gravador/cdp.mjs';
const URL_SITE = process.env.SITE_URL || 'http://localhost:8966/';
const { cdp, fechar } = await abrirChrome({ largura: 1440, altura: 900, extras: ['--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: URL_SITE + '?m=' + Date.now() + '#8sw' });
  for (let i = 0; i < 80; i++) { await dormir(250); if (await cdp.js(`!!document.querySelector('.st-stage.is-3d')`)) break; }
  await dormir(1500);
  console.log(await cdp.js(`(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })()`));
  const r = await cdp.js(`(async () => {
    const go=(id)=>{const el=document.getElementById(id); scrollTo(0, el.getBoundingClientRect().top+scrollY-innerHeight*.3);};
    const medir=(ms)=>new Promise(res=>{const ts=[]; const t0=performance.now(); const f=(t)=>{ts.push(t); if(t-t0<ms) requestAnimationFrame(f); else { const d=ts.slice(1).map((v,i)=>v-ts[i]); d.sort((a,b)=>a-b); res([d.length, d[d.length>>1].toFixed(1), d[Math.floor(d.length*.95)].toFixed(1), d[d.length-1].toFixed(1)].join(' / ')); } }; requestAnimationFrame(f);});
    const out={};
    go('st-controle'); out.passagem = await medir(1000);
    go('st-preset'); out.passagemZoom = await medir(1500);
    await new Promise(r=>setTimeout(r,1500)); out.paradoComDemo = await medir(2600);
    go('st-live'); out.preset2live = await medir(1500);
    return out; })()`);
  console.log(JSON.stringify(r, null, 1), '(quadros / mediana / p95 / máx, ms)');
} finally { fechar(); }
