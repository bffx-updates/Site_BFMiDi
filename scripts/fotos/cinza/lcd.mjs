import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
// As telas que entram no LCD do modelo 3D: tela6.png e tela4.png
const [raiz, saida] = process.argv.slice(2);
const { abrirChrome } = await import(pathToFileURL(raiz + '/marketing/KIT_VIDEO/03_APP_SIMULADO/gravador/cdp.mjs').href);
const {cdp,fechar}=await abrirChrome({porta:9871,largura:800,altura:600});
const f=(n,live)=>`(()=>{const W=1440,H=960,c=Object.assign(document.createElement('canvas'),{width:W,height:H}),g=c.getContext('2d');g.scale(2,2);
g.fillStyle='#060708';g.fillRect(0,0,720,480);g.textBaseline='middle';const F='"Segoe UI",system-ui,sans-serif';
g.fillStyle='#f2f3f4';g.font='600 34px '+F;g.textAlign='left';g.fillText('Banco A',28,42);g.textAlign='right';g.fillStyle='#8b9096';g.font='600 26px '+F;g.fillText('PRESET',692,43);
const N=['LIMPO','CRUNCH','SOLO','BALADA','AMBIENTE','PESADO'],n=${n},k=n===4?2:3,b=k===2?327:214,p=k===2?341:228;
for(let i=0;i<n;i++){const x=26+(i%k)*p,y=86+(i<k?1:0)*192,on=i===0;g.beginPath();g.roundRect(x,y,b,180,14);g.fillStyle=on?'#2f7df6':'#1d2023';g.fill();g.textAlign='center';g.fillStyle=on?'#fff':'#e4e6e8';g.font='600 62px '+F;g.fillText('A'+(i+1),x+b/2,y+76);g.font='600 25px '+F;g.fillStyle=on?'#fff':'#969ba1';g.fillText(N[i],x+b/2,y+136)}
return c.toDataURL('image/png').split(',')[1]})()`;
for(const n of[4,6])fs.writeFileSync(saida+'/tela'+n+'.png',Buffer.from(await cdp.js(f(n)),'base64'));await fechar();process.exit(0);
