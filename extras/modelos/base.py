import bpy, math, sys, os, time
from mathutils import Vector
LUZ_FUNDO=True
CORES={'azul':'#4C8DFF','rosa':'#FF559F','verde':'#2FC27F','laranja':'#FF8220','lilas':'#9A74FF','amarelo':'#FFC21F','turquesa':'#1FBFCB','vermelho':'#F2402F'}
def lin(h,a=1):
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)+(a,)
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=48; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.max_bounces=6; c.transparent_max_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.film_transparent=True; s.view_settings.view_transform='Khronos PBR Neutral'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.threads_mode='AUTO'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=lin('#8C86D8'); b.inputs[1].default_value=.55
    return s
def mat(nome,cor,rug=.35,metal=0,coat=0,emi=None,forca=0,sss=0,trans=0):
    m=bpy.data.materials.new(nome); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; I=p.inputs; I['Base Color'].default_value=lin(cor); I['Roughness'].default_value=rug; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.05
    if emi: I['Emission Color'].default_value=lin(emi); I['Emission Strength'].default_value=forca
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Scale'].default_value=.3
    if trans: I['Transmission Weight'].default_value=trans
    return m
def obj(o,m,liso=True):
    if m: o.data.materials.append(m)
    if liso and hasattr(o.data,'polygons'):
        for f in o.data.polygons: f.use_smooth=True
    return o
def torno(perfil,m,seg=96,nome='t',mats=None,faixa=None):
    # sólido de revolução a partir de pontos (r,z); faixa(i_seg, i_perfil)->índice do material
    vs=[];fs=[];n=len(perfil)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in perfil: vs.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        for k in range(n-1): a=i*n+k; b=((i+1)%seg)*n+k; fs.append((a,b,b+1,a+1))
    me=bpy.data.meshes.new(nome); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new(nome,me); bpy.context.collection.objects.link(o)
    for x in (mats or [m]): me.materials.append(x)
    for j,f in enumerate(me.polygons):
        f.use_smooth=True
        if faixa: f.material_index=faixa(j//(n-1),j%(n-1))
    return o
def arco(cx,cz,r,a0,a1,n=8): return [(cx+r*math.cos(math.radians(a0+(a1-a0)*i/n)),cz+r*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def esfera(r,p,m,seg=48): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=p,segments=seg,ring_count=seg//2); return obj(bpy.context.object,m)
def anel(R,r,p,m): bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,major_segments=96,minor_segments=20); return obj(bpy.context.object,m)
def bloco(sx,sy,sz,p,m,b=.08,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); mo=o.modifiers.new('b','BEVEL'); mo.width=b; mo.segments=5; obj(o,m); return o
def cilindro(r,h,p,m,rot=(0,0,0),b=.02,seg=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=p,rotation=rot,vertices=seg); o=bpy.context.object
    if b: mo=o.modifiers.new('b','BEVEL'); mo.width=b; mo.segments=4; mo.limit_method='ANGLE'
    return obj(o,m)
def luz(p,tam,forca,cor='#FFFFFF',alvo=(0,0,0)):
    l=bpy.data.lights.new('l','AREA'); l.energy=forca; l.size=tam; l.color=lin(cor)[:3]; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(alvo)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
def luzes(k=1):
    # só a luz principal (redonda) se vê refletida; as outras iluminam sem deixar janelas no plástico
    p=luz((-2.6,-2.2,6.2),2.6,560*k,'#FFF4E4'); p.data.shape='DISK'
    for q in (luz((4.5,-3.5,3.2),2.5,210*k,'#FFC27A'),luz((1,5,4),3.5,360*k,'#A9B8FF'),luz((0,-6,1.6),2.4,120*k,'#FFD9B0')): q.visible_glossy=False
    f=luz((0,4.6,2.6),4.5,90*k,'#C9D2FF',(0,0,.8)); f.data.shape='RECTANGLE'; f.data.size=5; f.data.size_y=.5; f.visible_glossy=LUZ_FUNDO
def chao(z=0): bpy.ops.mesh.primitive_plane_add(size=30,location=(0,0,z)); o=bpy.context.object; o.is_shadow_catcher=True; return o
def camara(elev,dist,alvo=(0,0,0),lente=85,orto=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); e=math.radians(elev); o.location=(alvo[0],alvo[1]-dist*math.cos(e),alvo[2]+dist*math.sin(e)); o.rotation_euler=(Vector(alvo)-o.location).to_track_quat('-Z','Y').to_euler(); c.lens=lente
    if orto: c.type='ORTHO'; c.ortho_scale=orto
    if elev>=89.9: o.rotation_euler=(0,0,0)
    bpy.context.scene.camera=o; return o
def halos(ficheiro,pts,raio,cor=(255,168,48),alfa=.85):
    # brilho à volta das lâmpadas acesas, por baixo e por cima da peça
    from bpy_extras.object_utils import world_to_camera_view as w2c
    from PIL import Image, ImageDraw, ImageFilter, ImageChops
    s=bpy.context.scene; im=Image.open(ficheiro).convert('RGBA'); W,H=im.size; m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m)
    for p in pts:
        v=w2c(s,s.camera,Vector(p)); x,y=v.x*W,(1-v.y)*H; d.ellipse([x-raio*.62,y-raio*.62,x+raio*.62,y+raio*.62],fill=int(255*alfa))
    g=m.filter(ImageFilter.GaussianBlur(raio*.62)); lay=Image.new('RGBA',(W,H),cor+(0,)); lay.putalpha(g); im=Image.alpha_composite(im,lay); m2=Image.new('L',(W,H),0); d=ImageDraw.Draw(m2)
    for p in pts:
        v=w2c(s,s.camera,Vector(p)); x,y=v.x*W,(1-v.y)*H; r=raio*.24; d.ellipse([x-r,y-r,x+r,y+r],fill=235)
    q=m2.filter(ImageFilter.GaussianBlur(raio*.13)); lay=Image.new('RGBA',(W,H),(255,244,200,0)); lay.putalpha(q); Image.alpha_composite(im,lay).save(ficheiro)
def tira(ficheiro,w,h,am=48):
    s=bpy.context.scene; s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.cycles.samples=am; s.render.filepath=ficheiro; t=time.time(); bpy.ops.render.render(write_still=True); print('>>',ficheiro,round(time.time()-t,1),'s',flush=True)
