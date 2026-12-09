// GERADO por scripts/story3d/build.mjs a partir do modelo do kit de vídeo.
// Não edite: rode o build de novo.
// BFMIDI 8SW com placa 8SW+. Coordenadas em metros, eixo Y para cima.
// Uso: cena.add(await criarModelo8SW(THREE));
export async function criarModelo8SW(THREE, { url } = {}) {
  const buffer = await carregarBuffer(url);
  const montagem = new THREE.Group();
  montagem.name = '8SW com 8SW+';
  const materiais = descricoes.map(({ pbrMetallicRoughness: pbr, name, alphaMode, doubleSided }) => {
    const [r, g, b, opacidade] = pbr.baseColorFactor ?? [1, 1, 1, 1];
    return new THREE.MeshStandardMaterial({
      name: name || 'Gabinete', color: new THREE.Color(r, g, b),
      metalness: pbr.metallicFactor ?? 1, roughness: pbr.roughnessFactor ?? 1,
      side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
      opacity: opacidade, transparent: alphaMode === 'BLEND', depthWrite: alphaMode !== 'BLEND'
    });
  });
  function textura(dados, largura, altura, formato = THREE.RGBAFormat) {
    const mapa = new THREE.DataTexture(dados, largura, altura, formato);
    mapa.magFilter = THREE.LinearFilter;
    mapa.minFilter = THREE.LinearMipmapLinearFilter;
    mapa.generateMipmaps = true;
    mapa.anisotropy = 8;
    mapa.needsUpdate = true;
    return mapa;
  }
  // O mesmo relevo aparece no topo e nas dobras da chapa. A foto fornece
  // a variação local de cor, altura e rugosidade sem fixar reflexos na caixa.
  const amostra = new Uint8Array(buffer, ...mapas['pintura.gray']);
  const pigmento = new Uint8Array(amostra.length * 4);
  const relevo = new Uint8Array(amostra.length);
  for (let i = 0; i < amostra.length; i++) {
    const tom = Math.max(11, Math.min(48, 26 + (amostra[i] - 31) * .95));
    pigmento.set([tom, tom + 1, tom + 2, 255], i * 4);
    relevo[i] = Math.min(255, Math.max(0, 118 + (amostra[i] - 31) * 5));
  }
  const corCaixa = textura(pigmento, 256, 256);
  corCaixa.colorSpace = THREE.SRGBColorSpace;
  const alturaCaixa = textura(relevo, 256, 256, THREE.RedFormat);
  for (const mapa of [corCaixa, alturaCaixa]) {
    mapa.wrapS = mapa.wrapT = THREE.MirroredRepeatWrapping;
  }
  const caixa = new THREE.MeshPhysicalMaterial({
    name: 'Pintura preta microtexturizada', map: corCaixa, bumpMap: alturaCaixa,
    bumpScale: .000034, roughness: .56, metalness: .08, specularIntensity: .57,
    side: THREE.DoubleSide
  });
  materiais[0] = materiais[1] = caixa;
  materiais[9].setValues({ name:'Ferragens niqueladas', color:0xe5d9c8, metalness:1, roughness:.2 });
  materiais[66].setValues({ name:'Anel niquelado do jack', color:0xd1d4d8, metalness:.94, roughness:.21 });
  materiais[65].setValues({ name:'Corpo isolante do jack', color:0x121317, metalness:0, roughness:.45 });
  materiais[11] = new THREE.MeshPhysicalMaterial({
    name:'Nylon leitoso', color:0xd3d9e7, roughness:.33, metalness:0,
    ior:1.49, clearcoat:.24, clearcoatRoughness:.26, side:THREE.DoubleSide
  });
  materiais[21].setValues({ name:'Moldura preta da tela', color:0x141518, metalness:.18, roughness:.28 });
  materiais[23].setValues({ name:'Borda do visor', color:0x0d1014, roughness:.26 });
  materiais[24] = new THREE.MeshPhysicalMaterial({ name:'Vidro do display', color:0x090b0e,
    metalness:.04, roughness:.22, specularIntensity:.42, side:THREE.DoubleSide });
  const paineis = {
    amplificador: ['display.rgba',[0,0x006bff,0,0,0,0,0,0]],
    classic: ['classic.rgba',[0x003cff,0x608aff,0xff4226,0xfd0640,0x6c16ff,0xffca76,0x006bff,0x00deb3]],
    'classic-amp': ['classic-amp.rgba',[0x798fff,0x004eff,0xff4b48,0xff4741,0,0,0,0x00ed74]],
    ambient: ['ambient.rgba',[0x005fff,0x00cbef,0xff2447,0xff2447,0x9924ff,0xffcb77,0x006bff,0x00e9cc]]
  };
  const lcd = new THREE.MeshPhysicalMaterial({name:'Tela ligada',color:0x040506,
    emissive:0xffffff,emissiveIntensity:.97,roughness:.21,specularIntensity:.23,
    toneMapped:false,side:THREE.DoubleSide});
  const telas = new Map(), emissores = new Map();
  const diametro = 192;
  const nylon = new Uint8Array(diametro*diametro*4);
  const intensidade = new Float32Array(diametro*diametro);
  const luzBranca = new Float32Array(intensidade.length);
  for (let j=0;j<diametro;j++) for (let i=0;i<diametro;i++) {
    const x=(i+.5)*2/diametro-1, y=(j+.5)*2/diametro-1;
    const r=Math.hypot(x,y), a=Math.atan2(y,x);
    const faixa=Math.exp(-Math.pow((r-.839)/.12,2));
    const pontos=.47+.53*Math.pow(.5+.5*Math.cos(a*8+.35),2);
    const id=(j*diametro+i)*4;
    intensidade[id/4]=.43+.55*faixa*(.63+.37*pontos);
    luzBranca[id/4]=.55*faixa*pontos*pontos;
    const tom=201+47*Math.exp(-Math.pow((r-.84)/.14,2));
    nylon.set([tom,tom+2,Math.min(255,tom+8),255],id);
  }
  materiais[11].map=textura(nylon,diametro,diametro);
  materiais[11].map.colorSpace=THREE.SRGBColorSpace;
  function nylonIluminado(cor) {
    if (emissores.has(cor)) return emissores.get(cor);
    const rgb=[cor>>16,(cor>>8)&255,cor&255];
    const px=new Uint8Array(nylon.length);
    for(let i=0;i<intensidade.length;i++) {
      for(let c=0;c<3;c++) {
        const base=rgb[c]*intensidade[i];
        px[i*4+c]=base+(255-base)*luzBranca[i];
      }
      px[i*4+3]=255;
    }
    const mapa=textura(px,diametro,diametro);
    mapa.colorSpace=THREE.SRGBColorSpace;
    const mat=materiais[11].clone();
    mat.name='Nylon iluminado';
    mat.color.setHex(0x24262b);
    mat.emissive.setHex(0xffffff);
    mat.emissiveMap=mapa;
    mat.toneMapped=false;
    emissores.set(cor,mat);
    return mat;
  }
  const aros=[];
  let visor;
  for (const { parte, material, aro, pos, nor, ind } of malhas) {
    let grupo = montagem.getObjectByName(parte);
    if (!grupo) {
      grupo = new THREE.Group();
      grupo.name = parte;
      montagem.add(grupo);
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buffer, ...pos), 3));
    geometria.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(buffer, ...nor), 3));
    geometria.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer, ...ind), 1));
    const p = geometria.attributes.position, n = geometria.attributes.normal;
    if (material <= 1 || material === 24 || material === 11) {
      const uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) {
        const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
        if (material === 24) {
          uv[i*2]=(x+.03663)/.07344;
          uv[i*2+1]=(z+.06119)/.04896;
        } else if(material===11) {
          const centro=centrosAros.reduce((a,b)=>Math.hypot(x-a[0],z-a[1])<Math.hypot(x-b[0],z-b[1])?a:b);
          uv[i*2]=.5+(x-centro[0])/.020;
          uv[i*2+1]=.5+(z-centro[1])/.020;
        } else {
          const nx=Math.abs(n.getX(i)), ny=Math.abs(n.getY(i)), nz=Math.abs(n.getZ(i));
          uv[i*2]=(nx>ny && nx>nz ? z : x)/.008;
          uv[i*2+1]=(ny>=nx && ny>=nz ? z : y)/.008;
        }
      }
      geometria.setAttribute('uv', new THREE.BufferAttribute(uv,2));
    }
    const peca = new THREE.Mesh(geometria, materiais[material]);
    peca.castShadow = peca.receiveShadow = true;
    grupo.add(peca);
    if (material===11) aros[aro]=peca;
    if (material===24) visor=peca;
  }
  const reflexos=montarChaves(THREE, montagem.getObjectByName('PCB 8SW+'), textura,
    new Uint8Array(buffer,...mapas['metal.gray']));
  montarAcabamentoExterno(THREE,montagem.getObjectByName('Tampa'));
  // Reflexo difuso do aro na pintura. A mancha fica presa à chapa e some
  // junto com ela quando a tampa é retirada.
  const banho=new Uint8Array(diametro*diametro*4);
  for(let j=0;j<diametro;j++) for(let i=0;i<diametro;i++) {
    const raio=Math.hypot(i+.5-diametro/2,j+.5-diametro/2)*.029/diametro;
    const queda=Math.exp(-Math.max(0,raio-.0098)/.00118);
    banho.set([255,255,255,raio<.0143?Math.round(queda*255):0],(j*diametro+i)*4);
  }
  const mapaBanho=textura(banho,diametro,diametro);
  const plano=new THREE.PlaneGeometry(.029,.029);
  const manchas=aros.map(aro=>{
    aro.geometry.computeBoundingBox();
    const centro=aro.geometry.boundingBox.getCenter(new THREE.Vector3());
    const m=new THREE.MeshBasicMaterial({map:mapaBanho,transparent:true,opacity:.115,
      depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
    const mancha=new THREE.Mesh(plano,m);
    mancha.rotation.x=-Math.PI/2;
    mancha.position.set(centro.x,.041013,centro.z);
    montagem.getObjectByName('Tampa').add(mancha);
    return mancha;
  });
  // A máscara vem do path do SVG em tamanho físico. O canal verde é lido
  // pelo alphaMap do Three.js. As áreas vazadas deixam ver a pintura.
  const mascara = new Uint8Array(buffer, ...mapas['tinta.gray']);
  const tinta = new Uint8Array(mascara.length * 2);
  for (let i=0; i<mascara.length; i++) tinta[i*2+1]=mascara[i];
  const mapaTinta = textura(tinta, 2048, 1781, THREE.RGFormat);
  mapaTinta.flipY = true;
  const serigrafia = new THREE.Mesh(new THREE.PlaneGeometry(.155915,.135564),
    new THREE.MeshStandardMaterial({ name:'Serigrafia branca', color:0xf6f6f3,
      roughness:.76, alphaMap:mapaTinta, transparent:true, depthWrite:false }));
  serigrafia.name = 'Inscrições da tampa';
  serigrafia.rotation.x = -Math.PI/2;
  serigrafia.position.set(.00253,.041005,.000282);
  serigrafia.receiveShadow=true;
  montagem.getObjectByName('Tampa').add(serigrafia);
  /* Site: a tela é uma textura entregue pelo palco (desenhada por código)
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
  return montagem;
}

// Perfis em milímetros, medidos a partir do fundo da caixa. As oito chaves
// compartilham geometrias e materiais; só o acionador desliza na bucha.
function montarChaves(T, placa, textura, amostraMetal) {
  function torneado(perfil) {
    return new T.LatheGeometry(perfil.map(([r,y])=>new T.Vector2(r/1000,y/1000)),96);
  }
  function metal(nome, cor, rugosidade) {
    const material = new T.MeshStandardMaterial({name:nome,color:cor,metalness:1,roughness:rugosidade});
    material.userData.ferragemDaChave = true;
    return material;
  }
  const cromo = metal('Cromo polido da capa',0xebedf0,.115);
  const aco = metal('Aço escovado da haste',0xa7a8a7,.46);
  aco.metalness=.94;
  const assento = metal('Rebaixo da guia',0x474748,.31);
  const niquel = metal('Níquel da bucha roscada',0xc5bfb5,.235);
  niquel.vertexColors = true;
  const topo = metal('Face acetinada do botão',0xd5c9b7,.37);
  // Marcas circulares de torneamento. O mapa varia a rugosidade, deixando
  // as faixas de luz da cena se moverem sobre a face quando a câmera gira.
  const lado=512, pixels=new Uint8Array(lado*lado*4), pigmento=new Uint8Array(pixels.length);
  for(let y=0;y<lado;y++) for(let x=0;x<lado;x++) {
    const r=Math.hypot(x+.5-lado/2,y+.5-lado/2)/(lado/2);
    const sulco=.55*Math.sin(r*310+.45*Math.sin(r*18))+.45*Math.sin(r*143);
    const valor=Math.round(197+23*sulco);
    pixels.set([valor,valor,valor,255],(y*lado+x)*4);
    const amostra=amostraMetal[Math.floor(y*112/lado)*112+Math.floor(x*112/lado)];
    const tom=Math.min(251,Math.max(174,220+(amostra-140)*1.85));
    pigmento.set([tom,tom,tom,255],(y*lado+x)*4);
  }
  topo.roughnessMap=textura(pixels,lado,lado);
  topo.map=textura(pigmento,lado,lado);
  topo.map.colorSpace=T.SRGBColorSpace;
  const face=torneado([[3.86,54.79],[3.79,54.87],[3.66,54.92],[2.62,54.965],[.95,54.978],[0,54.978]]);
  const pos=face.attributes.position;
  for(let i=0;i<pos.count;i++) face.attributes.uv.setXY(i,.5+pos.getX(i)/.0078,.5+pos.getZ(i)/.0078);
  const capa=torneado([[3.49,49.61],[3.89,49.61],[4.14,49.68],[4.31,49.85],[4.35,50.03],
    [4.35,53.9],[4.31,54.15],[4.19,54.38],[3.99,54.56],[3.88,54.60],
    [3.82,54.61],[3.80,54.67],[3.86,54.75],[3.86,54.79]]);
  const haste=torneado([[3.39,41.28],[3.53,41.47],[3.53,48.98],[3.55,49.25],
    [3.50,49.44],[3.48,49.52],[3.49,49.61]]);
  // O escovado acompanha a circunferência da haste. A capa espelhada acima
  // dela conserva o reflexo nítido do estúdio.
  const grao=new Uint8Array(32*256*4);
  for(let y=0;y<256;y++) for(let x=0;x<32;x++) {
    const valor=Math.round(208+17*Math.sin(y*2.27)+10*Math.sin(y*.72+.3*Math.cos(x*Math.PI/16)));
    grao.set([valor,valor,valor,255],(y*32+x)*4);
  }
  aco.roughnessMap=textura(grao,32,256);
  const posHaste=haste.attributes.position;
  for(let i=0;i<posHaste.count;i++) haste.attributes.uv.setY(i,(posHaste.getY(i)-.04128)/.00833);
  const guia=torneado([[5.85,46.25],[5.85,46.39],[5.62,46.65],[5.36,46.74],[4.23,46.74],
    [3.98,46.63],[3.83,46.41],[3.83,45.98]]);
  const vedacao=torneado([[3.83,46.27],[3.79,46.32],[3.61,46.32],[3.56,46.27],[3.56,45.92]]);
  // Uma hélice contínua, com crista truncada, duas faces e fundo de filete.
  // A saída do filete converge para a guia lisa no topo.
  const vertices=[], cores=[], indices=[];
  const setores=96, passo=.70, inicio=43.32, fim=46.44;
  const perfil=[[0,5.65,.46],[.12,5.65,.51],[.46,6.03,.91],[.60,6.03,1],[.93,5.65,.52]];
  const linhas=Math.ceil((fim-inicio)/passo)+2;
  for(let volta=-1;volta<linhas;volta++) {
    for(const [fase,raio,tom] of perfil) {
      for(let j=0;j<=setores;j++) {
        const fracao=j/setores, angulo=fracao*Math.PI*2;
        const y=Math.max(inicio,Math.min(fim,inicio+(volta+fase+fracao)*passo));
        const saida=Math.min(1,(fim-y)/.27,(y-inicio)/.18);
        const r=5.85+(raio-5.85)*saida;
        vertices.push(Math.sin(angulo)*r/1000,y/1000,Math.cos(angulo)*r/1000);
        cores.push(tom,tom,tom);
      }
    }
  }
  const colunas=setores+1;
  for(let i=0;i<vertices.length/3-colunas;i++) {
    if(i%colunas===setores) continue;
    indices.push(i,i+1,i+colunas,i+1,i+colunas+1,i+colunas);
  }
  const rosca=new T.BufferGeometry();
  rosca.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  rosca.setAttribute('color',new T.Float32BufferAttribute(cores,3));
  rosca.setIndex(indices);
  rosca.computeVertexNormals();
  function adicionar(pai, geometria, material) {
    const malha=new T.Mesh(geometria,material);
    malha.castShadow=malha.receiveShadow=true;
    pai.add(malha);
  }
  const reflexos=[];
  for(const [x,z] of centrosAros) {
    const fixa=new T.Group();
    fixa.name='Bucha da chave';
    fixa.position.set(x,0,z);
    placa.add(fixa);
    const bucha=niquel.clone();
    bucha.emissiveIntensity=.12;
    const indice=z<-.02?(x<0?0:7):(z>.03?1:4)+(x<-.03?0:x>.03?2:1);
    reflexos[indice]=bucha;
    adicionar(fixa,rosca,bucha);
    adicionar(fixa,guia,cromo);
    adicionar(fixa,vedacao,assento);
    // Na peça montada ficam visíveis poucos filetes acima da porca.
    fixa.scale.y=.82;
    fixa.position.y=.04332*(1-fixa.scale.y);
    const movel=new T.Group();
    movel.name='Acionador da chave';
    movel.userData.acionador8SW=true;
    movel.position.set(x,0,z);
    placa.add(movel);
    adicionar(movel,haste,aco);
    adicionar(movel,capa,cromo);
    adicionar(movel,face,topo);
  }
  return reflexos;
}
// O aro do visor acompanha o recorte da tampa. O perfil desce até o vidro
// para que a espessura e os dois reflexos finos apareçam nas vistas oblíquas.
function montarAcabamentoExterno(T,tampa) {
  const perfil=[
    [80.2,54.6,2.25,40.92],[80.2,54.6,2.25,41.08],[79.95,54.35,2.15,41.23],
    [79.55,53.95,2.05,41.29],[78.3,52.7,1.85,41.27],[77.8,52.2,1.65,41.12],
    [73.15,48.6,1.3,38.96],[72.85,48.32,1.25,38.88],[72.85,48.32,1.25,38.77]
  ];
  const xyz=[], idx=[];
  const porContorno=4*13;
  for(const [w,h,r,y] of perfil) {
    for(let canto=0;canto<4;canto++) {
      const cx=(canto===0||canto===3?1:-1)*(w/2-r);
      const cz=(canto<2?1:-1)*(h/2-r);
      for(let j=0;j<=12;j++) {
        const ang=(canto+j/12)*Math.PI/2;
        xyz.push((.16+cx+r*Math.cos(ang))/1000,y/1000,(-36.58+cz+r*Math.sin(ang))/1000);
      }
    }
  }
  for(let k=0;k<perfil.length-1;k++) for(let j=0;j<porContorno;j++) {
    const a=k*porContorno+j,b=k*porContorno+(j+1)%porContorno;
    idx.push(a,a+porContorno,b,b,a+porContorno,b+porContorno);
  }
  const moldura=new T.BufferGeometry();
  moldura.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  moldura.setIndex(idx); moldura.computeVertexNormals();
  const aro=new T.Mesh(moldura,new T.MeshPhysicalMaterial({color:0x101114,
    metalness:.06,roughness:.32,specularIntensity:.31,clearcoat:.08,clearcoatRoughness:.27,side:T.DoubleSide}));
  aro.name='Guarnição da janela do display';
  aro.receiveShadow=true; aro.castShadow=true;
  tampa.add(aro);

  // Cabeça abaulada com encaixe Phillips vazado e fundo recuado.
  const contorno=new T.Shape();
  contorno.absarc(0,0,3.15,0,Math.PI*2,false);
  const cruz=new T.Path();
  const entalhe=[[.39,1.57],[-.39,1.57],[-.46,.49],[-1.57,.36],[-1.57,-.36],
    [-.46,-.49],[-.39,-1.57],[.39,-1.57],[.46,-.49],[1.57,-.36],[1.57,.36],[.46,.49]];
  cruz.moveTo(...entalhe[0]);
  for(const ponto of entalhe.slice(1)) cruz.lineTo(...ponto);
  cruz.closePath();
  contorno.holes.push(cruz);
  const cabeca=new T.ExtrudeGeometry(contorno,{depth:.73,bevelEnabled:true,bevelThickness:.12,
    bevelSize:.10,bevelSegments:3,curveSegments:32});
  const p=cabeca.attributes.position;
  for(let i=0;i<p.count;i++) {
    const z=p.getZ(i),r=Math.hypot(p.getX(i),p.getY(i))/3.26;
    p.setZ(i,z+Math.max(0,z)*.93*(1-Math.min(1,r*r)));
  }
  cabeca.computeVertexNormals();
  const aco=new T.MeshStandardMaterial({color:0x35363a,metalness:.79,roughness:.30});
  const fundo=new T.MeshStandardMaterial({color:0x111215,metalness:.32,roughness:.57});
  const disco=new T.CircleGeometry(2,32);
  for(const lado of [-1,1]) for(const extremo of [-1,1]) {
    const fixacao=new T.Group();
    fixacao.name='Parafuso Phillips da tampa';
    fixacao.position.set(extremo*.07635,.0055,lado*.07137);
    fixacao.rotation.y=lado===1?0:Math.PI;
    fixacao.rotateZ(lado*extremo*.24);
    fixacao.scale.setScalar(.001);
    const metal=new T.Mesh(cabeca,aco);
    metal.castShadow=metal.receiveShadow=true;
    fixacao.add(metal,new T.Mesh(disco,fundo));
    tampa.add(fixacao);
  }
}

const centrosAros = [[0.06689135000000002,-0.04745030000000001],[0.06724135000000005,0.0486197],[0.06724135000000005,0.0007496999999999964],[0.0007953500000000133,0.0008036999999999841],[-0.06605264999999998,0.0008036999999999841],[0.0007953500000000133,0.04862369999999999],[-0.06575264999999997,-0.04729630000000001],[-0.06605264999999998,0.04862369999999999]];
const descricoes = [{"pbrMetallicRoughness":{"baseColorFactor":[0.05612849004241121,0.06847816983662762,0.09530746662221588,1],"metallicFactor":0.45,"roughnessFactor":0.55},"doubleSided":true},{"pbrMetallicRoughness":{"baseColorFactor":[0.05612849004241121,0.06847816983662762,0.09530746662221588,1],"metallicFactor":0.45,"roughnessFactor":0.55},"doubleSided":true},{"pbrMetallicRoughness":{"baseColorFactor":[0.6453084945678711,0.6382831931114197,0.5721226930618286,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_0","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.7775542736053467,0.7697200179100037,0.626096785068512,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_1","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.007452868856489658,0.007985828444361687,0.009116772562265396,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_2","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.7755914330482483,0.7697200179100037,0.626096785068512,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_3","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.016753941774368286,0.13427433371543884,0.48740535974502563,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_4","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.010022825561463833,0.010022825561463833,0.011645430698990822,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_5","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.3931231200695038,0.1473190039396286,0.04696420207619667,1],"metallicFactor":0.88,"roughnessFactor":0.34},"doubleSided":true,"name":"mat_6","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6038273572921753,0.6209158897399902,0.6559306979179382,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_7","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.5704815983772278,0.17064493894577026,0.06372379511594772,1],"metallicFactor":0.88,"roughnessFactor":0.34},"doubleSided":true,"name":"mat_8","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.911407470703125,0.9331068396568298,0.868899405002594,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_9","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6920710802078247,0.7105664610862732,0.7484140992164612,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_10","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6738595366477966,0.6920710802078247,0.7293471097946167,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_11","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.11862315237522125,0.059253524988889694,0.03797231987118721,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_12","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.01915069669485092,0.018478471785783768,0.018478471785783768,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_13","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.4352785348892212,0.39842209219932556,0.3162173628807068,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_14","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.0134117491543293,0.1873166710138321,0.5704815983772278,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_15","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.7484140992164612,0.47699978947639465,0.05497173219919205,1],"metallicFactor":0.88,"roughnessFactor":0.34},"doubleSided":true,"name":"mat_16","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.017389101907610893,0.017389101907610893,0.01960664801299572,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_17","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.848088264465332,0.848088264465332,0.7874122858047485,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_18","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.09462962299585342,0.10048151016235352,0.11280478537082672,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_19","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.7874122858047485,0.7874122858047485,0.7484140992164612,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_20","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.0023219813592731953,0.0023219813592731953,0.0030959751456975937,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_21","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.010022825561463833,0.07323895394802094,0.34239163994789124,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_22","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6038273572921753,0.21404114365577698,0.017389101907610893,1],"metallicFactor":0.88,"roughnessFactor":0.34},"doubleSided":true,"name":"mat_23","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.03310476616024971,0.021980946883559227,0.010022825561463833,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_24","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.7874122858047485,0.7293471097946167,0.5382355451583862,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_25","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.05087608844041824,0.027211781591176987,0.0134117491543293,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_26","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6382831931114197,0.6382831931114197,0.6738595366477966,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_27","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.015325203537940979,0.015325203537940979,0.017389101907610893,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_28","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.8900054097175598,0.8900054097175598,0.8900054097175598,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_29","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.16202937066555023,0.16202937066555023,0.16202937066555023,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_30","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_31","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.5906188488006592,0.637596845626831,0.8549926280975342,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_32","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6514056324958801,0.42869049310684204,0.039546236395835876,1],"metallicFactor":0.88,"roughnessFactor":0.34},"doubleSided":true,"name":"mat_33","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.05126945674419403,0.05126945674419403,0.05126945674419403,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_34","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.5271151065826416,0.5271151065826416,0.5271151065826416,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_35","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.4019777774810791,0.4019777774810791,0.4019777774810791,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_36","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.040915198624134064,0.040915198624134064,0.040915198624134064,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_37","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.3762621283531189,0.34191441535949707,0.3049873113632202,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_38","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.3762621283531189,0.23074005544185638,0,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_39","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.007194409146904945,0.03968190774321556,0.34239163994789124,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_40","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.004896310158073902,0.004896310158073902,0.005981059744954109,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_41","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.7105664610862732,0.47699978947639465,0.11928018927574158,1],"metallicFactor":0.88,"roughnessFactor":0.34},"doubleSided":true,"name":"mat_42","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6382831931114197,0.6559306979179382,0.6920710802078247,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_43","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.005981059744954109,0.005981059744954109,0.007194409146904945,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_44","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.47699978947639465,0.295699805021286,0.13286831974983215,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_45","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.007194409146904945,0.007194409146904945,0.00854038167744875,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_46","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.8900054097175598,0.03310476616024971,0.01960664801299572,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_47","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.004896310158073902,0.07323895394802094,0.021980946883559227,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_48","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.07323895394802094,0.07323895394802094,0.08353512734174728,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_49","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6038273572921753,0.6038273572921753,0.6382831931114197,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_50","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.8275708556175232,0.8275708556175232,0.8275708556175232,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_51","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.027211781591176987,0.10653922706842422,0.5704815983772278,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_52","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.7105664610862732,0.5070785284042358,0.08353512734174728,1],"metallicFactor":0.88,"roughnessFactor":0.34},"doubleSided":true,"name":"mat_53","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.3931231200695038,0.23302200436592102,0.10653922706842422,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_54","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.7775542736053467,0.7697200179100037,0.626096785068512,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_55","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.2210865318775177,0.2210865318775177,0.2210865318775177,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_56","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6453084945678711,0.6382831931114197,0.5721226930618286,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_57","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.01915069669485092,0.018478471785783768,0.018478471785783768,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_58","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.848088264465332,0.848088264465332,0.7874122858047485,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_59","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.7874122858047485,0.47699978947639465,0.05087608844041824,1],"metallicFactor":0.88,"roughnessFactor":0.34},"doubleSided":true,"name":"mat_60","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6738595366477966,0.6920710802078247,0.7293471097946167,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_61","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6038273572921753,0.6038273572921753,0.6382831931114197,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_62","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.009721217676997185,0.009721217676997185,0.009721217676997185,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_63","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.8962693810462952,0.5972017645835876,0.2015562504529953,1],"metallicFactor":0.88,"roughnessFactor":0.34},"doubleSided":true,"name":"mat_64","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.9130986332893372,0.9130986332893372,0.9215818643569946,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_65","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.43965718150138855,0.009721217676997185,0.009721217676997185,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_66","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[1,0.6239603757858276,0.2158605009317398,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_67","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.8468732237815857,0.6172065734863281,0.5457244515419006,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_68","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[1,0.8879231214523315,0.7835378050804138,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_69","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.004024717025458813,1,0.8148465752601624,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_70","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.637596845626831,0.6038273572921753,0.5271151065826416,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_71","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.6239603757858276,0.7379103899002075,0.7605245113372803,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_72","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.672443151473999,0.17144110798835754,0.12477181851863861,1],"metallicFactor":0.88,"roughnessFactor":0.34},"doubleSided":true,"name":"mat_73","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[0.039546236395835876,0.0802198201417923,0.35153260827064514,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_74","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.026241222396492958,0.02518685907125473,0.028426039963960648,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_75","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.043233636766672134,0.043233636766672134,0.04696420207619667,1],"metallicFactor":0.1,"roughnessFactor":1},"doubleSided":true,"name":"mat_76","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.699999988079071,0.6100000143051147,0,1],"metallicFactor":0.1,"roughnessFactor":0.55},"doubleSided":true,"name":"mat_77","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.5,0.5,0.5,1],"metallicFactor":0.88,"roughnessFactor":0.3},"doubleSided":true,"name":"mat_78","extras":{"bfMetal":true}},{"pbrMetallicRoughness":{"baseColorFactor":[1,1,1,0.8999999761581421],"metallicFactor":0,"roughnessFactor":0.8999999761581421},"alphaMode":"BLEND","doubleSided":true,"name":"mat_79","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[1,1,1,0.8999999761581421],"metallicFactor":0,"roughnessFactor":0.8999999761581421},"alphaMode":"BLEND","doubleSided":true,"name":"mat_80","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.07999999821186066,0.20000000298023224,0.14000000059604645,0.8299999833106995],"metallicFactor":0,"roughnessFactor":0.6000000238418579},"alphaMode":"BLEND","doubleSided":true,"name":"mat_81","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.07999999821186066,0.20000000298023224,0.14000000059604645,0.8299999833106995],"metallicFactor":0,"roughnessFactor":0.6000000238418579},"alphaMode":"BLEND","doubleSided":true,"name":"mat_82","extras":{"bfMetal":false}},{"pbrMetallicRoughness":{"baseColorFactor":[0.41999998688697815,0.44999998807907104,0.28999999165534973,0.9800000190734863],"metallicFactor":0,"roughnessFactor":0.800000011920929},"alphaMode":"BLEND","doubleSided":true,"name":"mat_83","extras":{"bfMetal":false}}];
const malhas = [{"parte":"Base","material":0,"aro":-1,"pos":[0,11916],"nor":[47664,11916],"ind":[95328,3972]},{"parte":"Tampa","material":1,"aro":-1,"pos":[111216,40716],"nor":[274080,40716],"ind":[436944,13572]},{"parte":"PCB 8SW+","material":2,"aro":-1,"pos":[491232,51936],"nor":[698976,51936],"ind":[906720,43236]},{"parte":"PCB 8SW+","material":3,"aro":-1,"pos":[1079664,360],"nor":[1081104,360],"ind":[1082544,252]},{"parte":"PCB 8SW+","material":4,"aro":-1,"pos":[1083552,360],"nor":[1084992,360],"ind":[1086432,180]},{"parte":"PCB 8SW+","material":5,"aro":-1,"pos":[1087152,19296],"nor":[1164336,19296],"ind":[1241520,17856]},{"parte":"PCB 8SW+","material":6,"aro":-1,"pos":[1312944,1728],"nor":[1319856,1728],"ind":[1326768,1584]},{"parte":"PCB 8SW+","material":7,"aro":-1,"pos":[1333104,23904],"nor":[1428720,23904],"ind":[1524336,21984]},{"parte":"PCB 8SW+","material":8,"aro":-1,"pos":[1612272,3072],"nor":[1624560,3072],"ind":[1636848,2592]},{"parte":"PCB 8SW+","material":9,"aro":-1,"pos":[1647216,124608],"nor":[2145648,124608],"ind":[2644080,129552]},{"parte":"PCB 8SW+","material":10,"aro":-1,"pos":[3162288,13104],"nor":[3214704,13104],"ind":[3267120,18240]},{"parte":"PCB 8SW+","material":11,"aro":7,"pos":[3340080,2850],"nor":[3351480,2850],"ind":[3362880,4284]},{"parte":"PCB 8SW+","material":13,"aro":-1,"pos":[3380016,9216],"nor":[3416880,9216],"ind":[3453744,8640]},{"parte":"PCB 8SW+","material":14,"aro":-1,"pos":[3488304,576],"nor":[3490608,576],"ind":[3492912,432]},{"parte":"PCB 8SW+","material":15,"aro":-1,"pos":[3494640,528],"nor":[3496752,528],"ind":[3498864,348]},{"parte":"PCB 8SW+","material":16,"aro":-1,"pos":[3500256,120],"nor":[3500736,120],"ind":[3501216,60]},{"parte":"PCB 8SW+","material":11,"aro":3,"pos":[3501456,2850],"nor":[3512856,2850],"ind":[3524256,4284]},{"parte":"PCB 8SW+","material":11,"aro":6,"pos":[3541392,2850],"nor":[3552792,2850],"ind":[3564192,4284]},{"parte":"PCB 8SW+","material":11,"aro":5,"pos":[3581328,2850],"nor":[3592728,2850],"ind":[3604128,4284]},{"parte":"PCB 8SW+","material":17,"aro":-1,"pos":[3621264,4878],"nor":[3640776,4878],"ind":[3660288,4812]},{"parte":"PCB 8SW+","material":18,"aro":-1,"pos":[3679536,18420],"nor":[3753216,18420],"ind":[3826896,17508]},{"parte":"PCB 8SW+","material":19,"aro":-1,"pos":[3896928,1296],"nor":[3902112,1296],"ind":[3907296,756]},{"parte":"PCB 8SW+","material":20,"aro":-1,"pos":[3910320,72],"nor":[3910608,72],"ind":[3910896,36]},{"parte":"PCB 8SW+","material":21,"aro":-1,"pos":[3911040,1152],"nor":[3915648,1152],"ind":[3920256,1008]},{"parte":"PCB 8SW+","material":22,"aro":-1,"pos":[3924288,72],"nor":[3924576,72],"ind":[3924864,36]},{"parte":"PCB 8SW+","material":23,"aro":-1,"pos":[3925008,144],"nor":[3925584,144],"ind":[3926160,96]},{"parte":"PCB 8SW+","material":24,"aro":-1,"pos":[3926544,72],"nor":[3926832,72],"ind":[3927120,36]},{"parte":"PCB 8SW+","material":25,"aro":-1,"pos":[3927264,162],"nor":[3927912,162],"ind":[3928560,96]},{"parte":"PCB 8SW+","material":26,"aro":-1,"pos":[3928944,72],"nor":[3929232,72],"ind":[3929520,36]},{"parte":"PCB 8SW+","material":27,"aro":-1,"pos":[3929664,216],"nor":[3930528,216],"ind":[3931392,108]},{"parte":"PCB 8SW+","material":28,"aro":-1,"pos":[3931824,216],"nor":[3932688,216],"ind":[3933552,108]},{"parte":"PCB 8SW+","material":29,"aro":-1,"pos":[3933984,9792],"nor":[3973152,9792],"ind":[4012320,4896]},{"parte":"PCB 8SW+","material":30,"aro":-1,"pos":[4031904,192],"nor":[4032672,192],"ind":[4033440,96]},{"parte":"PCB 8SW+","material":31,"aro":-1,"pos":[4033824,10107],"nor":[4074252,10107],"ind":[4114680,8898]},{"parte":"PCB 8SW+","material":11,"aro":4,"pos":[4150272,2850],"nor":[4161672,2850],"ind":[4173072,4284]},{"parte":"PCB 8SW+","material":11,"aro":2,"pos":[4190208,2850],"nor":[4201608,2850],"ind":[4213008,4284]},{"parte":"PCB 8SW+","material":32,"aro":-1,"pos":[4230144,3636],"nor":[4244688,3636],"ind":[4259232,2430]},{"parte":"PCB 8SW+","material":33,"aro":-1,"pos":[4268952,19824],"nor":[4348248,19824],"ind":[4427544,15918]},{"parte":"PCB 8SW+","material":34,"aro":-1,"pos":[4491216,23895],"nor":[4586796,23895],"ind":[4682376,19509]},{"parte":"PCB 8SW+","material":35,"aro":-1,"pos":[4760412,14274],"nor":[4817508,14274],"ind":[4874604,8904]},{"parte":"PCB 8SW+","material":36,"aro":-1,"pos":[4910220,660],"nor":[4912860,660],"ind":[4915500,516]},{"parte":"PCB 8SW+","material":37,"aro":-1,"pos":[4917564,3552],"nor":[4931772,3552],"ind":[4945980,2928]},{"parte":"PCB 8SW+","material":38,"aro":-1,"pos":[4957692,108],"nor":[4958124,108],"ind":[4958556,108]},{"parte":"PCB 8SW+","material":39,"aro":-1,"pos":[4958988,12267],"nor":[5008056,12267],"ind":[5057124,11709]},{"parte":"PCB 8SW+","material":40,"aro":-1,"pos":[5103960,2370],"nor":[5113440,2370],"ind":[5122920,2088]},{"parte":"PCB 8SW+","material":41,"aro":-1,"pos":[5131272,19200],"nor":[5208072,19200],"ind":[5284872,15840]},{"parte":"PCB 8SW+","material":11,"aro":0,"pos":[5348232,2850],"nor":[5359632,2850],"ind":[5371032,4284]},{"parte":"PCB 8SW+","material":42,"aro":-1,"pos":[5388168,1266],"nor":[5393232,1266],"ind":[5398296,1224]},{"parte":"PCB 8SW+","material":43,"aro":-1,"pos":[5403192,144],"nor":[5403768,144],"ind":[5404344,84]},{"parte":"PCB 8SW+","material":44,"aro":-1,"pos":[5404680,324],"nor":[5405976,324],"ind":[5407272,180]},{"parte":"PCB 8SW+","material":45,"aro":-1,"pos":[5407992,3321],"nor":[5421276,3321],"ind":[5434560,3852]},{"parte":"PCB 8SW+","material":46,"aro":-1,"pos":[5449968,144],"nor":[5450544,144],"ind":[5451120,84]},{"parte":"PCB 8SW+","material":47,"aro":-1,"pos":[5451456,288],"nor":[5452608,288],"ind":[5453760,144]},{"parte":"PCB 8SW+","material":48,"aro":-1,"pos":[5454336,72],"nor":[5454624,72],"ind":[5454912,36]},{"parte":"PCB 8SW+","material":49,"aro":-1,"pos":[5455056,72],"nor":[5455344,72],"ind":[5455632,36]},{"parte":"PCB 8SW+","material":11,"aro":1,"pos":[5455776,2850],"nor":[5467176,2850],"ind":[5478576,4284]},{"parte":"PCB 8SW+","material":50,"aro":-1,"pos":[5495712,1560],"nor":[5501952,1560],"ind":[5508192,1524]},{"parte":"PCB 8SW+","material":51,"aro":-1,"pos":[5514288,600],"nor":[5516688,600],"ind":[5519088,492]},{"parte":"PCB 8SW+","material":52,"aro":-1,"pos":[5521056,792],"nor":[5524224,792],"ind":[5527392,396]},{"parte":"PCB 8SW+","material":53,"aro":-1,"pos":[5528976,1302],"nor":[5534184,1302],"ind":[5539392,1044]},{"parte":"PCB 8SW+","material":54,"aro":-1,"pos":[5543568,384],"nor":[5545104,384],"ind":[5546640,324]},{"parte":"PCB 8SW+","material":55,"aro":-1,"pos":[5547936,510],"nor":[5549976,510],"ind":[5552016,420]},{"parte":"PCB 8SW+","material":56,"aro":-1,"pos":[5553696,216],"nor":[5554560,216],"ind":[5555424,108]},{"parte":"PCB 8SW+","material":57,"aro":-1,"pos":[5555856,1272],"nor":[5560944,1272],"ind":[5566032,918]},{"parte":"PCB 8SW+","material":58,"aro":-1,"pos":[5569704,1866],"nor":[5577168,1866],"ind":[5584632,1548]},{"parte":"PCB 8SW+","material":59,"aro":-1,"pos":[5590824,132],"nor":[5591352,132],"ind":[5591880,72]},{"parte":"PCB 8SW+","material":60,"aro":-1,"pos":[5592168,747],"nor":[5595156,747],"ind":[5598144,1074]},{"parte":"PCB 8SW+","material":61,"aro":-1,"pos":[5602440,3846],"nor":[5617824,3846],"ind":[5633208,3144]},{"parte":"PCB 8SW+","material":62,"aro":-1,"pos":[5645784,432],"nor":[5647512,432],"ind":[5649240,216]},{"parte":"PCB 8SW+","material":63,"aro":-1,"pos":[5650104,8886],"nor":[5685648,8886],"ind":[5721192,7524]},{"parte":"PCB 8SW+","material":64,"aro":-1,"pos":[5751288,9261],"nor":[5788332,9261],"ind":[5825376,8574]},{"parte":"PCB 8SW+","material":65,"aro":-1,"pos":[5859672,15516],"nor":[5921736,15516],"ind":[5983800,15984]},{"parte":"PCB 8SW+","material":66,"aro":-1,"pos":[6047736,450],"nor":[6049536,450],"ind":[6051336,432]},{"parte":"PCB 8SW+","material":67,"aro":-1,"pos":[6053064,1836],"nor":[6060408,1836],"ind":[6067752,1512]},{"parte":"PCB 8SW+","material":68,"aro":-1,"pos":[6073800,1176],"nor":[6078504,1176],"ind":[6083208,1086]},{"parte":"PCB 8SW+","material":69,"aro":-1,"pos":[6087552,864],"nor":[6091008,864],"ind":[6094464,708]},{"parte":"PCB 8SW+","material":70,"aro":-1,"pos":[6097296,39288],"nor":[6254448,39288],"ind":[6411600,35382]},{"parte":"PCB 8SW+","material":71,"aro":-1,"pos":[6553128,321],"nor":[6554412,321],"ind":[6555696,267]},{"parte":"PCB 8SW+","material":72,"aro":-1,"pos":[6556764,117],"nor":[6557232,117],"ind":[6557700,57]},{"parte":"PCB 8SW+","material":73,"aro":-1,"pos":[6557928,27639],"nor":[6668484,27639],"ind":[6779040,21831]},{"parte":"PCB 8SW+","material":74,"aro":-1,"pos":[6866364,72],"nor":[6866652,72],"ind":[6866940,36]},{"parte":"PCB 8SW+","material":75,"aro":-1,"pos":[6867084,72],"nor":[6867372,72],"ind":[6867660,36]},{"parte":"PCB 8SW+","material":76,"aro":-1,"pos":[6867804,3252],"nor":[6880812,3252],"ind":[6893820,3318]},{"parte":"PCB 8SW+","material":77,"aro":-1,"pos":[6907092,8226],"nor":[6939996,8226],"ind":[6972900,7581]},{"parte":"PCB 8SW+","material":78,"aro":-1,"pos":[7003224,15627],"nor":[7065732,15627],"ind":[7128240,15129]},{"parte":"PCB 8SW+","material":79,"aro":-1,"pos":[7188756,343434],"nor":[8562492,343434],"ind":[9936228,296400]},{"parte":"PCB 8SW+","material":80,"aro":-1,"pos":[11121828,168072],"nor":[11794116,168072],"ind":[12466404,152256]},{"parte":"PCB 8SW+","material":81,"aro":-1,"pos":[13075428,40608],"nor":[13237860,40608],"ind":[13400292,39252]},{"parte":"PCB 8SW+","material":82,"aro":-1,"pos":[13557300,16248],"nor":[13622292,16248],"ind":[13687284,16266]},{"parte":"PCB 8SW+","material":83,"aro":-1,"pos":[13752348,18759],"nor":[13827384,18759],"ind":[13902420,20193]},{"parte":"PCB 8SW+","material":84,"aro":-1,"pos":[13983192,7719],"nor":[14014068,7719],"ind":[14044944,8193]},{"parte":"PCB 8SW+","material":85,"aro":-1,"pos":[14077716,33876],"nor":[14213220,33876],"ind":[14348724,28212]}];
const mapas = {"tinta.gray":[14461572,3647488],"pintura.gray":[18109060,65536],"metal.gray":[18174596,12544]};
const PACOTE = {"tamanho":18187140,"pos":1251498,"ind":1112397,"mn":[-0.09000000357627869,-1.4859224369718823e-17,-0.07169830054044724],"mx":[0.09000000357627869,0.04332000017166138,0.07137000560760498],"malhas":[[11916,3972],[40716,13572],[51936,43236],[360,252],[360,180],[19296,17856],[1728,1584],[23904,21984],[3072,2592],[124608,129552],[13104,18240],[2850,4284],[9216,8640],[576,432],[528,348],[120,60],[2850,4284],[2850,4284],[2850,4284],[4878,4812],[18420,17508],[1296,756],[72,36],[1152,1008],[72,36],[144,96],[72,36],[162,96],[72,36],[216,108],[216,108],[9792,4896],[192,96],[10107,8898],[2850,4284],[2850,4284],[3636,2430],[19824,15918],[23895,19509],[14274,8904],[660,516],[3552,2928],[108,108],[12267,11709],[2370,2088],[19200,15840],[2850,4284],[1266,1224],[144,84],[324,180],[3321,3852],[144,84],[288,144],[72,36],[72,36],[2850,4284],[1560,1524],[600,492],[792,396],[1302,1044],[384,324],[510,420],[216,108],[1272,918],[1866,1548],[132,72],[747,1074],[3846,3144],[432,216],[8886,7524],[9261,8574],[15516,15984],[450,432],[1836,1512],[1176,1086],[864,708],[39288,35382],[321,267],[117,57],[27639,21831],[72,36],[72,36],[3252,3318],[8226,7581],[15627,15129],[343434,296400],[168072,152256],[40608,39252],[16248,16266],[18759,20193],[7719,8193],[33876,28212]],"mapas":[3647488,65536,12544]};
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
