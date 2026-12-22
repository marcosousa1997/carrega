# Ferramentas de modelação: superfícies, tubos, cascas e bordados pintados
from base import *
import numpy as np, cairocffi as cairo, random
import base
Q=1; PARTE='cabeca'
def q(a,b): return a if Q else b
MATS={}
def m_(nome,cor,rug=.42,coat=.25,sss=.0,metal=0,emi=None,forca=0,tex=None,sheen=0):
    k=(nome,cor); 
    if k in MATS and tex is None: return MATS[k]
    m=mat(nome,cor,rug,metal,coat,emi,forca,sss); p=m.node_tree.nodes['Principled BSDF']
    if sheen: p.inputs['Sheen Weight'].default_value=sheen
    if sss: p.inputs['Subsurface Radius'].default_value=(1,.35,.2); p.inputs['Subsurface Scale'].default_value=.12
    if tex is not None:
        im=bpy.data.images.new(nome,tex.shape[1],tex.shape[0]); im.colorspace_settings.name='sRGB'; a=np.ones((*tex.shape[:2],4),'float32'); a[...,:3]=tex[...,:3]/255; im.pixels.foreach_set(a[::-1].ravel()); im.pack()
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=im; m.node_tree.links.new(t.outputs[0],p.inputs['Base Color']); m['tex']=im.name
    m['cor']=cor; MATS[k]=m; return m
pano=lambda n,c,tex=None: m_(n,c,.72,.05,sheen=.25,tex=tex)
plast=lambda n,c: m_(n,c,.3,.6)
def malha(nome,vs,fs,m,uv=None,liso=True):
    me=bpy.data.meshes.new(nome); me.from_pydata([tuple(map(float,v)) for v in vs],[],fs); me.materials.append(m); 
    if uv is not None:
        l=me.uv_layers.new(name='uv'); idx=np.empty(len(me.loops),'int32'); me.loops.foreach_get('vertex_index',idx); l.data.foreach_set('uv',np.asarray(uv,'float32')[idx].ravel())
    if liso: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.update(); o=bpy.data.objects.new(nome,me); bpy.context.collection.objects.link(o); o['parte']=PARTE; return o
def grelha(nu,nv,fecha=False): return [(j*nu+i,j*nu+(i+1)%nu if fecha else j*nu+i+1,(j+1)*nu+(i+1)%nu if fecha else (j+1)*nu+i+1,(j+1)*nu+i) for j in range(nv-1) for i in range(nu if fecha else nu-1)]
def suave(pts,n):
    # curva pelos pontos (Catmull-Rom)
    P=np.asarray(pts,float); 
    if len(P)==2: t=np.linspace(0,1,n)[:,None]; return P[0]*(1-t)+P[1]*t
    P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); k=len(P)-3; o=[]
    for s in np.linspace(0,k,n):
        i=min(int(s),k-1); t=s-i; a,b,c,d=P[i:i+4]; o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o)
def tubo(pts,raios,m,seg=None,n=None,achata=1.0,cima=(0,0,1),redondo=True,nome='tubo',uvv=False):
    seg=(seg or 24) if Q else max(5,round((seg or 8)*.8)); n=n or q(max(14,len(pts)*8),max(4,len(pts)*2)); C=suave(pts,n); r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(raios)),raios) if len(raios)<3 else np.maximum(.002,suave([[x,0,0] for x in raios],n)[:,0])
    T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; u=np.asarray(cima,float); vs=[]; uv=[]; aneis=[]
    ex=q(5,2) if redondo else 0
    for k in range(ex,0,-1): a=k/ex*math.pi/2; aneis.append((C[0]-T[0]*r[0]*math.sin(a)*.95,T[0],r[0]*max(.02,math.cos(a)),0))
    for i in range(n): aneis.append((C[i],T[i],r[i],i/(n-1)))
    for k in range(1,ex+1): a=k/ex*math.pi/2; aneis.append((C[-1]+T[-1]*r[-1]*math.sin(a)*.95,T[-1],r[-1]*max(.02,math.cos(a)),1))
    for c,t,rr,v in aneis:
        x=np.cross(t,u); L=np.linalg.norm(x); x=x/L if L>1e-4 else np.array([1.,0,0]); y=np.cross(x,t)
        for i in range(seg+1): a=2*math.pi*i/seg; vs.append(c+x*rr*math.cos(a)+y*rr*achata*math.sin(a)); uv.append((i/seg,v))
    fs=grelha(seg+1,len(aneis)); return malha(nome,vs,fs,m,uv)
def elips(c,r,m,rot=(0,0,0),nu=None,nv=None,f=None,nome='e',normal=None):
    nu=nu or q(36,12); nv=nv or q(22,8); vs=[];uv=[]
    if not Q: nu,nv=max(6,round(nu*.8)),max(4,round(nv*.75))
    from mathutils import Euler, Matrix
    R=np.array(Euler(rot).to_matrix()) if normal is None else np.array(Vector((0,-1,0)).rotation_difference(Vector(normal)).to_matrix())
    for j in range(nv+1):
        th=math.pi*j/nv
        for i in range(nu+1):
            ph=2*math.pi*i/nu; d=np.array([math.sin(th)*math.sin(ph),math.sin(th)*math.cos(ph),math.cos(th)]); s=f(d) if f else 1; vs.append(np.asarray(c)+R@(d*np.asarray(r)*s)); uv.append((i/nu,1-j/nv))
    return malha(nome,vs,grelha(nu+1,nv+1),m,uv)
def torno2(pf,m,sx=1,sy=1,seg=None,dobra=None,c=(0,0),arco=None,n=None,nome='torno'):
    # pf [(r,z)], de baixo para cima ou ao contrário; u=.5 à frente; arco=(a0,a1) em graus a partir da frente
    seg=seg or q(72,20); n=n or q(len(pf)*7,len(pf)*2); P=suave([[a,b,0] for a,b in pf],n); a0,a1=(-180,180) if arco is None else arco; z0,z1=P[:,1].min(),P[:,1].max(); vs=[];uv=[]
    for k,(r,z,_) in enumerate(P):
        for i in range(seg+1):
            a=math.radians(a0+(a1-a0)*i/seg); d=dobra(a,k/(n-1)) if dobra else 1; rr=max(0,r)*d; vs.append((c[0]+rr*sx*math.sin(a),c[1]-rr*sy*math.cos(a),z)); uv.append((i/seg,(z-z0)/(z1-z0+1e-9)))
    fs=grelha(seg+1,n); 
    if P[-1,1]<P[0,1]: fs=[f[::-1] for f in fs]
    return malha(nome,vs,fs,m,uv)
def grossura(o,g): 
    if Q: x=o.modifiers.new('s','SOLIDIFY'); x.thickness=g; x.offset=1; b=o.modifiers.new('b','BEVEL'); b.width=g*.4; b.segments=2; b.limit_method='ANGLE'
    return o
# ---------- pintura ----------
class Tela:
    def __init__(s,w,h,fundo,x=(0,1),y=(0,1)):
        s.w,s.h=w,h; s.sf=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); s.c=cairo.Context(s.sf); s.c.set_source_rgb(*s.rgb(fundo)); s.c.paint(); s.c.translate(0,h); s.c.scale(w/(x[1]-x[0]),-h/(y[1]-y[0])); s.c.translate(-x[0],-y[0]); s.c.set_line_cap(cairo.LINE_CAP_ROUND); s.c.set_line_join(cairo.LINE_JOIN_ROUND)
    rgb=staticmethod(lambda h:tuple(int(h[i:i+2],16)/255 for i in (1,3,5)))
    def cor(s,h,a=1): s.c.set_source_rgba(*s.rgb(h),a); return s
    def enche(s,h,a=1): s.cor(h,a); s.c.fill()
    def traco(s,h,l,a=1): s.cor(h,a); s.c.set_line_width(l); s.c.stroke()
    def elipse(s,x,y,a,b,h,rot=0,al=1): c=s.c; c.save(); c.translate(x,y); c.rotate(rot); c.scale(a,b); c.arc(0,0,1,0,7); c.restore(); s.enche(h,al)
    def curva(s,p,h,l,al=1):
        c=s.c; P=suave([[a,b,0] for a,b in p],40); c.move_to(*P[0,:2]); [c.line_to(*q_[:2]) for q_ in P[1:]]; s.traco(h,l,al)
    def poli(s,p,h,n=60,al=1): c=s.c; P=suave([[a,b,0] for a,b in p+[p[0]]],n); c.move_to(*P[0,:2]); [c.line_to(*q_[:2]) for q_ in P[1:]]; c.close_path(); s.enche(h,al)
    def coracao(s,x,y,t,h,ky=1,borda=None):
        def f(e): c=s.c; c.save(); c.translate(x,y); c.scale(t*e,t*e*ky); c.move_to(0,-1); c.curve_to(-.55,-.45,-1.15,.05,-1,.55); c.curve_to(-.88,1.0,-.2,1.0,0,.45); c.curve_to(.2,1.0,.88,1.0,1,.55); c.curve_to(1.15,.05,.55,-.45,0,-1); c.close_path(); c.restore()
        if borda: f(1.28); s.enche(borda)
        f(1); s.enche(h)
    def flor(s,x,y,t,h,meio='#FFC93A',ky=1,n=5,rot=.3):
        for i in range(n): a=2*math.pi*i/n+rot; s.elipse(x+math.cos(a)*t*.62,y+math.sin(a)*t*.62*ky,t*.46,t*.46*ky,h)
        s.elipse(x,y,t*.36,t*.36*ky,meio)
    def folha(s,x,y,t,h,rot=0,ky=1): c=s.c; c.save(); c.translate(x,y); c.scale(1,ky); c.rotate(rot); c.move_to(0,0); c.curve_to(t*.3,t*.42,t*.8,t*.34,t,0); c.curve_to(t*.8,-t*.34,t*.3,-t*.42,0,0); c.close_path(); c.restore(); s.enche(h)
    def ramo(s,p,t,h,ky=1,lado=1,bagas=None):
        P=suave([[a,b,0] for a,b in p],24); s.curva(p,h,t*.16)
        for k,i in enumerate(range(4,23,5)): d=P[min(23,i+1)]-P[i-1]; a=math.atan2(d[1]/ky,d[0]); s.folha(P[i,0],P[i,1],t,h,a+(.75 if k%2 else -.75),ky)
        s.folha(P[-1,0],P[-1,1],t*.9,h,math.atan2((P[-1]-P[-2])[1]/ky,(P[-1]-P[-2])[0]),ky)
        if bagas: s.elipse(P[-1,0],P[-1,1],t*.38,t*.38*ky,bagas)
    def onda(s,y,n,amp,h,baixo,x0=0,x1=1):
        # barra recortada em meias-luas, para baixo de y
        c=s.c; c.move_to(x0,baixo if baixo>y else y); w=(x1-x0)/n; c.move_to(x0,y)
        c.line_to(x1,y); c.line_to(x1,baixo)
        for i in range(n-1,-1,-1): c.curve_to(x0+w*(i+.9),baixo-amp,x0+w*(i+.1),baixo-amp,x0+w*i,baixo)
        c.close_path(); s.enche(h)
    def arr(s): b=np.frombuffer(bytes(s.sf.get_data()),'uint8').reshape(s.h,s.w,4); return b[...,[2,1,0,3]].copy()
