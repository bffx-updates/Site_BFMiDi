# deixa o modelo pronto para entrar em qualquer cena: acabamento, tela e anel acesos, tudo sob um vazio "RAIZ"
import bpy,sys,math,json
import numpy as np
from pathlib import Path
nome,kit,out=sys.argv[sys.argv.index('--')+1:]
sys.path.insert(0,kit+'/scripts'); import acabamento_real
s=bpy.context.scene; O=s.objects
rings=[o for o in O if o.name.endswith('| Difusor LED')]
def mat(n):
    m=bpy.data.materials.new(n);m.use_nodes=True;return m
if rings:
    neutro,aceso=mat('Anel apagado'),mat('Anel aceso'); acabamento_real.aplicar(neutro,aceso,1.0,.00045)
    n=256;y,x=np.mgrid[0:n,0:n]/(n-1)-.5;p=np.full((n,n),.30)
    for g in (270,30,150):
        a=math.radians(g);xx=x-.408*math.cos(a);yy=y-.408*math.sin(a);r=xx*math.cos(a)+yy*math.sin(a);t=-xx*math.sin(a)+yy*math.cos(a);p+=2.0*np.exp(-.5*((r/.058)**2+(t/.138)**2))
    q=np.ones((n,n,4),np.float32);q[:,:,:3]=p[:,:,None];im=bpy.data.images.new('LEDs',n,n,float_buffer=True);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(q.ravel());im.pack()
    nt=aceso.node_tree;bs=next(d for d in nt.nodes if d.type=='BSDF_PRINCIPLED');tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im;bs.inputs['Emission Color'].default_value=(.05,.22,1,1);nt.links.new(tx.outputs['Color'],bs.inputs['Emission Strength'])
    for r in rings: r.material_slots[0].material=aceso if r.name.startswith('1 ') else neutro
else: acabamento_real.aplicar(None,None,1.0,0)
lcd=next((o for o in O if o.name.startswith('LCD •')),None)
if lcd:
    uv=lcd.data.uv_layers.active.data
    for l in lcd.data.loops:
        v=lcd.data.vertices[l.vertex_index].co;uv[l.index].uv=((v.x+.03663)/.07344,(v.y-.01223)/.04896)
    m=mat('LCD com imagem');nt=m.node_tree;bs=next(d for d in nt.nodes if d.type=='BSDF_PRINCIPLED');bs.inputs['Base Color'].default_value=(.004,.005,.006,1);bs.inputs['Roughness'].default_value=.12
    tx=nt.nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(str(Path(out).parent.parent/('tela4.png' if nome=='micro' else 'tela6.png')));tx.image.pack();nt.links.new(tx.outputs['Color'],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=1.0
    lcd.material_slots[0].material=m
for m in bpy.data.materials:
    if 'forca_acesa' in m: next(d for d in m.node_tree.nodes if d.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=m['forca_acesa']
raiz=bpy.data.objects.new('RAIZ '+nome,None);col=bpy.data.collections.new('P '+nome);s.collection.children.link(col);col.objects.link(raiz)
lo=[9]*3;hi=[-9]*3
from mathutils import Vector
fora=[o for o in O if o.type in('CAMERA',) or o.name=='Superfície do estúdio' or (o.type=='LIGHT' and 'acesa' not in o) or o.name.startswith('Ponto • ')]
for o in fora: bpy.data.objects.remove(o,do_unlink=True)
bpy.context.view_layer.update()
for o in list(O):
    if o is raiz: continue
    if o.type=='LIGHT': o.data.energy=o['acesa']
    if o.type=='MESH' and not o.hide_render:
        for c in o.bound_box:
            w=o.matrix_world@Vector(c)
            for i in range(3): lo[i]=min(lo[i],w[i]);hi[i]=max(hi[i],w[i])
    for c in list(o.users_collection): c.objects.unlink(o)
    col.objects.link(o)
    if o.parent is None: o.parent=raiz
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=out,compress=False)
print('PRONTO',nome,'x %.0f..%.0f y %.0f..%.0f z %.0f..%.0f mm'%tuple(v*1000 for a in zip(lo,hi) for v in a),len(col.objects),[o.name for o in col.objects if o.hide_render][:5],flush=True)
