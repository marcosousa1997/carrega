# Cortina de teatro da entrega dos prémios: uma metade, a sanefa e a boca de cena
# uso: python3 cortina.py <amostras> <escala> [metade sanefa boca]
import sys
import premios as P
from premios import *
O2='/home/claude/render/out/'
VEL,OURO='#B5121F','#FFC93A'
def veludo(): return m_('veludoc',VEL,.70,.0,sheen=.22)
def ouro(): return m_('ouroc',OURO,.34,.45,metal=.35)
def franja_m(): return m_('franja','#F7BE3A',.5,.2,metal=.15)
def luzes_c(cx,cz,L,g=1):
    a=luz((cx-11,-12,cz+8),5,3300*g,'#FFF1E0',(cx,0,cz)); b=luz((cx+8,-11,cz-1),6,520*g,'#FFB870',(cx,0,cz)); c=luz((cx,-7,cz-9),L,900*g,'#FFC27A',(cx,0,cz-1)); d=luz((cx+3,-9,cz+11),8,320*g,'#A9B8FF',(cx,0,cz+2))
    for q in (b,c,d): q.visible_glossy=False
def fase(x,z,k): return x*k+.16*np.sin(x*1.13+1.1)+.05*np.sin(z*.50+x*2.3)+.03*np.sin(z*1.1+x*.7)
def dobras(x,z,k,H=9.):
    # fundo das pregas: fase com irregularidades, mais apertadas em cima e abertas em baixo
    f=fase(x,z,k); s=.5+.5*np.cos(2*np.pi*f); amp=.80+.20*np.sin(np.floor(f+.5)*2.4)
    return -(s**.62)*(.62+.16*(1-z/H))*amp-.05*np.sin(np.pi*f+.7)
def pano_(nome,x0,x1,z0,z1,nx,nz,m,k,avanco=0,ond=None,fino=0):
    X,Z=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(z0,z1,nz)); Y=dobras(X,Z,k)-avanco
    if fino: Y=Y-fino*np.abs(np.sin(X*34))
    if ond is not None: Z=Z+ond(X,Z)
    malha(nome,np.stack([X,Y,Z],-1).reshape(-1,3),grelha(nx,nz),m)
def metade():
    L,k=8.16,1.36; onda=lambda X,Z:-.07*np.cos(2*np.pi*fase(X,Z,k))*(1-Z/9)
    pano_('cort',0,L,.42,9.3,1100,160,veludo(),k,0,onda)
    pano_('galao',0,L,.44,.72,1500,8,ouro(),k,.035,onda,.012); pano_('galao2',0,L,.98,1.08,1100,5,ouro(),k,.03,onda)
    # franja: muitos fios finos presos ao galão
    rn=random.Random(4); m=franja_m(); vs=[];fs=[]; n=300
    for i in range(n):
        x=L*(i+.5)/n; a=rn.uniform(-.02,.02); ln=rn.uniform(.40,.47); b=len(vs); N=7
        for j in range(5):
            t=j/4; z=.50-ln*t; xx=x+a*t; y=float(dobras(np.array(xx),np.array(z),k))-.045; r=.0175*(1-.35*t)
            for q in range(N): w=2*math.pi*q/N; vs.append((xx+r*math.cos(w),y+r*math.sin(w),z+float(onda(np.array(xx),np.array(z)))))
        for j in range(4):
            for q in range(N): fs.append((b+j*N+q,b+j*N+(q+1)%N,b+(j+1)*N+(q+1)%N,b+(j+1)*N+q))
    malha('fios',vs,fs,m)
    # debrum dourado na borda que fica ao centro
    Zs=np.linspace(.42,9.3,90); vs=[]
    for z in Zs:
        for x in np.linspace(L-.15,L,7): vs.append((x,float(dobras(np.array(x),np.array(z),k))-.04-.03*math.sin(math.pi*(x-L+.15)/.15),z))
    malha('debrum',vs,grelha(7,90),ouro()); luzes_c(4,4.5,8); return L,9.,(L/2,0,4.5)
def borla(x,z,t=1.):
    g,f=ouro(),franja_m(); torno2([(.02,.30),(.07,.29),(.05,.20),(.14,.12),(.15,.02),(.09,-.05),(.13,-.08)],g,n=20,c=(0,0)); o=bpy.context.collection.objects[-1]
    fios=[]
    for k in range(26): a=2*math.pi*k/26; fios.append(tubo([(.09*math.cos(a),.09*math.sin(a),-.06),(.15*math.cos(a),.15*math.sin(a),-.30),(.13*math.cos(a),.13*math.sin(a),-.62)],[.026,.024,.012],f,seg=6,n=6))
    return o
def sanefa():
    W=16.; N=5; w=W/N; v=m_('veludos','#A81020',.70,.0,sheen=.22); g=ouro(); fr=franja_m()
    # pano liso por trás, para não se ver o céu entre as grinaldas
    X,Z=np.meshgrid(np.linspace(-.2,W+.2,900),np.linspace(.92,1.9,12)); Y=.45-.12*np.cos(X*2*np.pi*1.9); malha('fundo',np.stack([X,Y,Z],-1).reshape(-1,3),grelha(900,12),m_('veludof','#8E1220',.7,.0,sheen=.4))
    for i in range(N):
        cx=w*(i+.5); nu,nv=120,110; U,T=np.meshgrid(np.linspace(-1,1,nu),np.linspace(0,1,nv)); q=1-U**2
        h=1.72-T*(.52+.72*q**.8); X=cx+U*w*.515*(1-.05*T*q); d=np.abs(np.sin(np.pi*(4.6*T**.85+.10*np.sin(3*U+i))))**.7
        Y=-(.10+.42*T*q**.6+.17*d*(.35+.65*q)); malha('grin',np.stack([X,Y,h],-1).reshape(-1,3),grelha(nu,nv),v)
        us=np.linspace(-1,1,60); H=1.72-(.52+.72*(1-us**2)**.8); XX=cx+us*w*.515*(1-.05*(1-us**2)); YY=-(.14+.42*(1-us**2)**.6+.12)
        tubo([(a,b,c) for a,b,c in zip(XX,YY,H)],[.05,.05],g,seg=10,n=120)
        for j in range(118):
            u=-1+2*(j+.5)/118; q_=1-u*u; x=cx+u*w*.515*(1-.05*q_); z=1.72-(.52+.72*q_**.8); y=-(.16+.42*q_**.6+.10); tubo([(x,y,z),(x,y,z-.24)],[.018,.011],fr,seg=6,n=3)
    for i in range(N+1):
        x=w*i; a=tudo(); borla(0,0); grupo_mov(a,(x,-.62,1.02),1.0); elips((x,-.42,1.50),(.17,.13,.17),g,nu=24,nv=16)
    # régua dourada em cima
    for z,r in ((1.80,.10),(1.98,.06)): tubo([(-.3,-.35,z),(W+.3,-.35,z)],[r,r],g,seg=16,n=4)
    caixa(W+.6,.5,.5,(W/2,-.05,2.0),MAD('#7A2B1E'),.03); luzes_c(8,1,14); return W,2.3,(8,0,.95)
def grupo_mov(antes,p,t):
    bpy.context.view_layer.update()
    for o in tudo()-antes: o.matrix_world=Matrix.Translation(Vector(p))@Matrix.Scale(t,4)@o.matrix_world
def boca():
    W=16.; T=MAD('#8A4A22'); caixa(W+.4,2.2,.10,(8,.6,.62),MAD('#B06A34'),.02); caixa(W+.4,.3,.58,(8,-.42,.30),T,.03); g=ouro()
    tubo([(-.2,-.60,.63),(16.2,-.60,.63)],[.07,.07],g,seg=14,n=4); tubo([(-.2,-.60,.03),(16.2,-.60,.03)],[.05,.05],g,seg=12,n=4)
    lz=m_('lampc','#FFE9A8',.2,.6,emi='#FFC860',forca=2.6)
    for k in range(20): x=.4+.8*k; elips((x,-.62,.33),(.13,.09,.13),lz,nu=20,nv=14); rev_a=tubo([(x+.17*math.cos(a),-.58,.33+.17*math.sin(a)) for a in np.linspace(0,2*math.pi,20)],[.03,.03],g,seg=8,n=30)
    luzes_c(8,1,14); return W,.74,(8,0,.35)
F={'metade':(metade,972/9.),'sanefa':(sanefa,1728/16.),'boca':(boca,1728/16.)}
if __name__=='__main__':
    am,k=int(sys.argv[1]),float(sys.argv[2])
    for n in sys.argv[3:] or list(F):
        nova(); f,px=F[n]; w,h,al=f(); camara(0,40,al,50,orto=max(w,h)); t0=time.time(); tira(O2+f'c-{n}.png',round(w*px*k),round(h*px*k),am); print(n,round(time.time()-t0),'s')
