# Monta e fotografa as cenas do cenas.json (chamado pelo fotos.py).
# blender -b --factory-startup --python cena.py -- <pasta de trabalho> <pasta do kit 3D> prova|final nome [nome...]
import bpy,sys,math,json,time
from mathutils import Vector
import os
AQUI=os.path.dirname(os.path.abspath(__file__))
D,KIT,modo,*nomes=sys.argv[sys.argv.index('--')+1:];D+='/'
C=json.load(open(AQUI+'/cenas.json',encoding='utf8'))
sys.path.insert(0,KIT+'/scripts');import placa_de_video
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def area(s,nome,loc,alvo,tam,pot,cor=(1,1,1),cam=False):
    d=bpy.data.lights.new(nome,'AREA');d.shape='RECTANGLE';d.size,d.size_y=tam;d.energy=pot;d.color=cor;o=bpy.data.objects.new(nome,d);s.collection.objects.link(o)
    o.location=loc;o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=cam;return o
def fundo(s,c):
    # ciclorama: chão que sobe em curva atrás. "parede" = distância até a subida (m)
    p=c.get('parede',1.6);r=.5;L=6;pts=[(-3,0)]+[(p+r*math.sin(a),r-r*math.cos(a)) for a in [i*math.pi/2/24 for i in range(25)]]+[(p+r,4)]
    v=[];f=[]
    for y,z in pts: v+=[(-L,y,z),(L,y,z)]
    for i in range(len(pts)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('fundo');me.from_pydata(v,[],f);me.polygons.foreach_set('use_smooth',[True]*len(f));o=bpy.data.objects.new('fundo',me);s.collection.objects.link(o)
    m=bpy.data.materials.new('papel');m.use_nodes=True;nt=m.node_tree;bs=nt.nodes['Principled BSDF'] if 'Principled BSDF' in nt.nodes else next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    k=c.get('papel',.5);k=k if isinstance(k,list) else [k]*3
    bs.inputs['Base Color'].default_value=(*k,1);bs.inputs['Roughness'].default_value=c.get('fosco',.85);bs.inputs['Specular IOR Level'].default_value=c.get('brilho',.15);me.materials.append(m)
    if c.get('grao'):
        n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=900;n.inputs['Detail'].default_value=3;co=nt.nodes.new('ShaderNodeTexCoord');b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=c['grao'];b.inputs['Distance'].default_value=.0004
        nt.links.new(co.outputs['Object'],n.inputs['Vector']);nt.links.new(n.outputs['Fac'],b.inputs['Height']);nt.links.new(b.outputs['Normal'],bs.inputs['Normal'])
def grao(m,fat,cor,de_cima):
    # Textura da pintura: `fat` engrossa o grão, para ele não sumir na redução da foto, e `cor` clareia
    # a crista e escurece o fundo dele (é o que o olho lê como textura; o redutor de ruído também a preserva).
    nt=m.node_tree;N=nt.nodes;B=next(n for n in N if n.type=='BSDF_PRINCIPLED');li=B.inputs['Specular IOR Level'].links
    if li and li[0].from_node.inputs[0].is_linked: alto=li[0].from_node.inputs[0].links[0].from_socket
    else:   # o Mini Loop só tem relevo, que some na luz de cima: recebe o mesmo grão na cor
        n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=5200;n.inputs['Detail'].default_value=2;n.inputs['Roughness'].default_value=.55
        k=N.new('ShaderNodeValToRGB');k.color_ramp.elements[0].position=.42;k.color_ramp.elements[1].position=.60;x=N.new('ShaderNodeTexCoord');nt.links.new(x.outputs['Object'],n.inputs['Vector']);nt.links.new(n.outputs['Fac'],k.inputs['Fac']);alto=k.outputs['Color']
        e=N.new('ShaderNodeMapRange');e.inputs['From Min'].default_value=.6;e.inputs['To Min'].default_value=.22;e.inputs['To Max'].default_value=.85;nt.links.new(alto,e.inputs['Value']);nt.links.new(e.outputs[0],B.inputs['Specular IOR Level']);cor=min(1,cor*(1.8 if de_cima else 1.1))
    for n in N:
        if n.type=='TEX_NOISE' and n.inputs['Scale'].default_value>3000: n.inputs['Scale'].default_value/=fat
        if n.type=='BUMP': n.inputs['Distance'].default_value*=fat
    en=B.inputs['Base Color'];r=N.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=1-cor;r.inputs['To Max'].default_value=1+cor;nt.links.new(alto,r.inputs['Value'])
    g=N.new('ShaderNodeMix');g.data_type='RGBA';g.blend_type='MULTIPLY';g.clamp_result=False;g.inputs[0].default_value=1
    if en.is_linked: nt.links.new(en.links[0].from_socket,g.inputs[6])
    else: g.inputs[6].default_value=en.default_value
    for n in N:   # a serigrafia não leva grão: a tinta branca parece gasta
        f=n.inputs[0].links if n.type=='MIX_RGB' else []
        if f and f[0].from_node.type=='TEX_IMAGE' and f[0].from_socket.name=='Alpha':
            u=N.new('ShaderNodeMath');u.operation='SUBTRACT';u.inputs[0].default_value=1;nt.links.new(f[0].from_socket,u.inputs[1]);nt.links.new(u.outputs[0],g.inputs[0]);break
    nt.links.new(r.outputs[0],g.inputs[7]);nt.links.new(g.outputs[2],en)
def acende(m,B,k):
    li=B.inputs['Emission Strength'].links
    if m.get('forte') or not li: return
    m['forte']=1;x=m.node_tree.nodes.new('ShaderNodeMath');x.operation='MULTIPLY';x.inputs[1].default_value=k;m.node_tree.links.new(li[0].from_socket,x.inputs[0]);m.node_tree.links.new(x.outputs[0],B.inputs['Emission Strength'])
def fazer(nome):
    c={**C['padrao'],**C[nome]};limpa();s=bpy.context.scene;t=time.time()
    placa=placa_de_video.ligar(s,cpu='--cpu' in sys.argv)
    fundo(s,c)
    for p in c['itens']:
        with bpy.data.libraries.load(D+'prep/%s.blend'%p['m'],link=False) as (a,b): b.collections=[n for n in a.collections if n.startswith('P ')]
        col=b.collections[0];s.collection.children.link(col);r=next(o for o in col.objects if o.name.startswith('RAIZ'))
        r.location=(p.get('x',0),p.get('y',0),p.get('z',0)-(.0112 if p['m']=='4sw' else 0));r.rotation_euler=[math.radians(v) for v in p.get('r',[0,0,p.get('g',0)])]
        for m in {sl.material for o in col.objects if o.type=='MESH' for sl in o.material_slots if sl.material}:
            if m.use_nodes and ('intura' in m.name or m.name.startswith(('Tampa','Gabinete'))) and not m.get('ok'):
                m['ok']=1;x=c.get('caixa',4.2);T=(x*.38,x*.38,x*.38) if p['m']=='loop' else (x,x*.95,x*.92);B=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED');en=B.inputs['Base Color']
                if en.is_linked:
                    g=m.node_tree.nodes.new('ShaderNodeMix');g.data_type='RGBA';g.blend_type='MULTIPLY';g.inputs[0].default_value=1;de=en.links[0].from_socket;m.node_tree.links.new(de,g.inputs[6]);g.inputs[7].default_value=(*T,1);m.node_tree.links.new(g.outputs[2],en)
                else: k=en.default_value;en.default_value=(k[0]*T[0],k[1]*T[1],k[2]*T[2],1)
                grao(m,c.get('textura',1.5),c.get('grao_cor',.4),c['camera']['el']==90)
        # `aneis`: quais footswitches ficam com o anel aceso (sem ele, só o 1)
        if 'aneis' in p:
            D2=[o for o in col.objects if o.name.endswith('| Difusor LED')];M2={}
            for o in D2:
                k=o.material_slots[0].material;M2['aceso' if k.name.startswith('Anel aceso') else 'apagado']=k
            for o in D2:
                k=M2.get('aceso' if any(o.name.startswith('%d '%n) for n in p['aneis']) else 'apagado')
                if k: o.material_slots[0].material=k
        # anel apagado: o nylon é branco leitoso
        for o in col.objects:
            for sl in o.material_slots if o.type=='MESH' else []:
                if sl.material and sl.material.name.startswith('Anel apagado'): next(n for n in sl.material.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=(.82,.85,.89,1)
        for o in col.objects:
            if o.type=='LIGHT': o.data.energy*=c.get('led',1)
            if o.type=='MESH':
                for sl in o.material_slots:
                    if sl.material and sl.material.name.startswith('LCD com'):
                        for n in sl.material.node_tree.nodes:
                            if n.type=='BSDF_PRINCIPLED': n.inputs['Emission Strength'].default_value=c.get('tela',1)*p.get('tela',1);n.inputs['Specular IOR Level'].default_value=.12;n.inputs['Roughness'].default_value=.3
                    if sl.material and sl.material.name.startswith('Anel aceso'):
                        for n in sl.material.node_tree.nodes:
                            if n.type=='BSDF_PRINCIPLED': n.inputs['Emission Color'].default_value=(.012,.20,1,1);n.inputs['Base Color'].default_value=(.02,.07,.22,1);acende(sl.material,n,c.get('brilho_anel',1.7))
                    if sl.material and sl.material.name.startswith('Anel aceso') and not p.get('anel',1):
                        for n in sl.material.node_tree.nodes:
                            if n.type=='BSDF_PRINCIPLED':
                                for l in list(n.inputs['Emission Strength'].links): sl.material.node_tree.links.remove(l)
                                n.inputs['Emission Strength'].default_value=0
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;a=c.get('ambiente',.3);a=a if isinstance(a,list) else [a]*3
    bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs[0].default_value=(*a,1)
    for i,l in enumerate(c['luzes']): lz=area(s,'luz%d'%i,l['de'],l.get('para',[0,0,0]),l['tam'],l['w'],l.get('cor',(1,1,1)));lz.visible_glossy=not l.get('sem_reflexo')   # vista de cima, a luz do teto vira um espelho branco no topo dos botões
    k=c['camera'];cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));s.collection.objects.link(cam);s.camera=cam
    az,el=math.radians(k['az']),math.radians(k['el']);d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)));alvo=Vector(k['alvo'])
    cam.location=alvo+d*k['dist'];cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler() if k['el']<89 else (0,0,-az);cam.data.lens=k.get('lente',85);cam.data.shift_x,cam.data.shift_y=k.get('desloca',[0,0]);cam.data.clip_start=.01
    if k.get('orto'): cam.data.type='ORTHO';cam.data.ortho_scale=k['orto']
    if k.get('f'): cam.data.dof.use_dof=True;cam.data.dof.focus_distance=k.get('foco',k['dist']);cam.data.dof.aperture_fstop=k['f']
    W,H=c['px'];q=1 if modo=='final' else 640/max(W,H)
    s.render.resolution_x,s.render.resolution_y=round(W*q),round(H*q);s.render.resolution_percentage=100
    s.render.engine='CYCLES';s.cycles.samples=c.get('amostras',96) if modo=='final' else 24;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.02;s.cycles.use_denoising=True;s.cycles.max_bounces=6
    s.view_settings.view_transform='Standard'   # o 'PBR Neutral' esmaga os pretos, e a caixa vira uma mancha
    s.view_settings.look='None';s.view_settings.exposure=c.get('ev',0)
    s.render.image_settings.file_format='PNG';s.render.filepath=D+modo+'/'+nome+'.png';bpy.ops.render.render(write_still=True)
    print('CENA',nome,[m.name for m in bpy.data.materials if m.get('ok')][:3],placa,'%.0f s'%(time.time()-t),flush=True)
for n in nomes: fazer(n)
