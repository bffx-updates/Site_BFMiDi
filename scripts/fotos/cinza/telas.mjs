import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
// As telas soltas dos modos PRESET e LIVE: tela-<modo>-<6|4>.webp
// node scripts/fotos/cinza/telas.mjs <raiz do BFMiDi> assets/fotos
const [raiz, saida] = process.argv.slice(2);
const { abrirChrome } = await import(pathToFileURL(raiz + '/marketing/KIT_VIDEO/03_APP_SIMULADO/gravador/cdp.mjs').href);
const {cdp,fechar}=await abrirChrome({porta:9872,largura:800,altura:600});
// a letra do site
await cdp.js(`(async()=>{const l=Object.assign(document.createElement('link'),{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Albert+Sans:wght@500&display=swap'});document.head.append(l);await new Promise((k,e)=>{l.onload=k;l.onerror=e});await document.fonts.load('500 40px "Albert Sans"','Aaçé0');return document.fonts.check('500 40px "Albert Sans"')})()`).then((ok)=>{if(!ok)throw new Error('Sem a Albert Sans (internet?).')});
const f=(live,n)=>`(()=>{const W=960,H=640,c=Object.assign(document.createElement('canvas'),{width:W,height:H}),g=c.getContext('2d');g.scale(W/720,W/720);
g.fillStyle='#0c0d0e';g.fillRect(0,0,720,480);g.textBaseline='middle';const F='"Albert Sans",sans-serif',L=${live},Q=${n},k=Q===4?2:3,b=k===2?327:214,pp=k===2?341:228;
g.fillStyle='#f2f3f4';g.font='500 34px '+F;g.textAlign='left';g.fillText(L?'A1 LIMPO':'Banco A',28,42);g.textAlign='right';g.fillStyle='#9ba0a6';g.font='500 26px '+F;g.fillText(L?'LIVE':'PRESET',692,43);
const N=L?['DRIVE','CHORUS','DELAY','REVERB','BOOST','TAP']:['LIMPO','CRUNCH','SOLO','BALADA','AMBIENTE','PESADO'],A=L?[0,0,1,1,0,0]:[1,0,0,0,0,0];
for(let i=0;i<Q;i++){const x=26+(i%k)*pp,y=86+(i<k?1:0)*192,on=A[i];g.beginPath();g.roundRect(x,y,b,180,14);g.fillStyle=on?'#1f6fe5':'#22262a';g.fill();g.textAlign='center';g.fillStyle=on?'#fff':'#e4e6e8';
if(L){g.font='500 37px '+F;g.fillText(N[i],x+b/2,y+78);g.font='500 25px '+F;g.fillStyle=on?'#fff':'#9ba0a6';if(N[i]!='TAP')g.fillText(on?'LIGADO':'DESLIGADO',x+b/2,y+132)}
else{g.font='500 62px '+F;g.fillText('A'+(i+1),x+b/2,y+76);g.font='500 25px '+F;g.fillStyle=on?'#fff':'#9ba0a6';g.fillText(N[i],x+b/2,y+136)}}
return c.toDataURL('image/webp',.92).split(',')[1]})()`;
for(const n of[6,4])for(const l of[0,1])fs.writeFileSync(saida+'/tela-'+(l?'live-':'preset-')+n+'.webp',Buffer.from(await cdp.js(f(l,n)),'base64'));await fechar();process.exit(0);
