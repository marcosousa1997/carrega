import sys
import galo as G
from galo import *
import botao as Bt
from bpy_extras.object_utils import world_to_camera_view as w2c
def tudo(): return set(bpy.data.objects)
def mover(objs,esc,des):
    from mathutils import Matrix
    M=Matrix.Translation(Vector(des))@Matrix.Scale(esc,4)
    for o in objs: o.matrix_world=M@o.matrix_world
def base_logo(fita=True):
    Bt.botao('vermelho',0); 
    for o in list(bpy.data.objects):
        if o.type in ('LIGHT','CAMERA') or getattr(o,'is_shadow_catcher',False): bpy.data.objects.remove(o)
    for m in bpy.data.materials:
        if m.name[0]=='l' and m.name[1:].isdigit(): p=m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Strength'].default_value=2.4; p.inputs['Base Color'].default_value=lin('#FFD27A')
        if m.name.startswith('d'): p=m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Strength'].default_value=.35
    BL.extend((1.74*math.cos(a),1.74*math.sin(a),.72) for a in [2*math.pi*(i+.5)/18 for i in range(18)] if math.sin(a)<.45); mod.MATS.clear(); A=tudo(); mover(A,1.0,(0,0,0)); G.galo('logo'); bpy.context.view_layer.update(); mover(tudo()-A,.86,(.02,.05,1.80))
def fita3():
    T=Tela(2048,256,'#FFFFFF',(0,8),(0,1)); c=T.c
    for y in (0,.86): c.rectangle(0,y,8,.14); T.enche('#F0503E')
    for i in range(48): T.elipse(i/6+.08,.07,.022,.022,'#FFD45A'); T.elipse(i/6+.08,.93,.022,.022,'#FFD45A')
    m=pano('fita',"#FFF6E6",T.arr()); f=lambda u,v:np.array([2.62*math.sin(u*.98)/math.sin(.98),-2.55-1.05*(math.cos(u*.98)-math.cos(.98)),-.62+.62*u*u+(v-.5)*1.16]); N=90; vs=[f(-1+2*i/N,j/6) for j in range(7) for i in range(N+1)]; uv=[(i/N,j/6) for j in range(7) for i in range(N+1)]
    grossura(malha('fita',vs,grelha(N+1,7),m,uv),.07); T2=Tela(512,256,'#E3D3BE',(0,2),(0,1)); c=T2.c
    for y in (0,.86): c.rectangle(0,y,2,.14); T2.enche('#B93327')
    m2=pano('fita2','#E3D3BE',T2.arr())
    for s in (-1,1):
        vs=[];uv=[]
        for j in range(9):
            for i in range(13):
                t=i/12; corte=.30*(1-abs(j/8*2-1)); x=s*(1.98+1.12*t-(corte if i==12 else corte*t)); vs.append((x,-2.10+.25*t,.16+.30*t+(j/8-.5)*1.08)); uv.append((t,j/8))
        grossura(malha('ponta',vs,grelha(13,9) if s>0 else [q_[::-1] for q_ in grelha(13,9)],m2,uv),.07)
    return f
def grinalda():
    CS=['#FF5A47','#FFC93A','#3CC08E','#4C8DFF','#FF7EB6','#FF9440']; k=0
    for s in (-1,1):
        P=lambda t:np.array([s*(3.75-2.75*t),1.6,6.35-1.15*4*t*(1-t)*.62-.05*t]); tubo([P(t) for t in np.linspace(0,1,9)],[.025,.025],m_('fio','#4A3B6B',.6,.1),seg=8)
        for i in range(7):
            p=P((i+.5)/7); k+=1; o=malha('band',[p+np.array(v) for v in ((-.21,0,0),(.21,0,0),(0,-.03,-.50))],[(0,1,2)],pano(f'b{k}',CS[k%6])); grossura(o,.04)
            p=P((i+1)/7)
            if i<6: elips(p+np.array([0,-.02,-.12]),(.085,.085,.11),m_('lamp','#FFD27A',.25,.4,emi='#FF9A1C',forca=2.6),nu=20,nv=14); LP.append(tuple(p+np.array([0,-.05,-.12])))
def confetes():
    random.seed(11); CS=['#FF5A47','#FFC93A','#3CC08E','#4C8DFF','#FF7EB6','#FF9440']; n=0
    while n<46:
        x,z=random.uniform(-3.3,3.3),random.uniform(1.0,5.9)
        if abs(x)<2.15 and z<6: continue
        m=plast(f'cf{n%6}',CS[n%6]); y=random.uniform(-.6,.8); n+=1
        if n%4==0: elips((x,y,z),(.07,.07,.07),m,nu=16,nv=10)
        elif n%4==1: a=random.uniform(0,6); tubo([(x+.10*k*math.cos(a)+.05*math.sin(k*2.2)*math.sin(a),y+.05*math.cos(k*2.2),z+.10*k*math.sin(a)-.05*math.sin(k*2.2)*math.cos(a)) for k in range(6)],[.026,.026],m,seg=8)
        else: o=bloco(.17,.03,.10,(x,y,z),m,.012,(random.uniform(-.6,.6),random.uniform(0,3),random.uniform(-.8,.8)))
LP=[]; BL=[]
if __name__=='__main__':
    am=int(sys.argv[2]); base_logo()
    if sys.argv[1]=='logo':
        f=fita3(); grinalda(); confetes(); cena_luz(1.0); luz((0,-9,1.0),4,260,'#FFF1DA',(0,-2.5,-.4)).visible_glossy=False; h=1050; w=round(h*647/700); camara(9,34,(0,0,2.34),50,orto=8.05); fn=O_='/home/claude/render/out/logo.png'; tira(fn,w,h,am); s=bpy.context.scene; halos(fn,LP,26,alfa=.7); halos(fn,BL,24,alfa=.75)
        pts=[]; 
        for u in np.linspace(-.86,.86,13): p=f(u,.30); v=w2c(s,s.camera,Vector(p+np.array([0,-.08,0]))); pts.append((v.x*647,(1-v.y)*700))
        print('CURVA M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in pts)); print('ALTURA',[round((1-w2c(s,s.camera,Vector(f(0,v_))).y)*700,1) for v_ in (0,1)])
    else:
        cena_luz(1.0); camara(10,34,(.05,0,3.05),50,orto=6.9); tira('/home/claude/render/out/icone.png',900,900,am); halos('/home/claude/render/out/icone.png',BL,30,alfa=.8)
