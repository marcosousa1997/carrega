# Prémios da quermesse, pódio e bifana
import sys
import emblemas as E
from emblemas import *
def roseta(p,t,rot=(0,0,0)):
    def f():
        N=16; fo=m_('rfita','#FFCB2E',.36,.35,sheen=.3); rev([(.55+.45*k/7,.06-.01*k) for k in range(8)],fo,N*12,lambda a,k,r,h:(r+.08*abs(math.cos(N*a/2))*(k/7)**2,h+.07*math.cos(N*a)*min(1,k/3)))
        rev([(.62,0),(.63,.14),(.56,.20),(.0,.22)],m_('rmeio','#FFE27A',.3,.6),64); estrela((0,-.26,0),.34,'#F0503E')
        for s in (-1,1): tubo([(s*.12,.04,-.6),(s*.34,.02,-1.05),(s*.42,0,-1.62)],[.18,.20,.20],fo,achata=.14,cima=(0,1,0),seg=16,redondo=False)
    grupo(f,t,rot,p)
def talher(tipo,L=1.7):
    a=m_('prata','#F2F4FF',.14,.4,metal=.85); g=O_()
    tubo([(0,0,0),(0,0,L*.30),(0,0,L*.46)],[.075,.06,.04],g,seg=14,achata=.6,cima=(0,1,0)); elips((0,0,.02),(.085,.05,.10),g,nu=16,nv=10)
    if tipo=='faca': tubo([(0,0,L*.46),(.02,0,L*.62),(.02,0,L*.86),(-.03,0,L)],[.045,.10,.10,.02],a,achata=.22,cima=(0,1,0),seg=16)
    elif tipo=='colher': tubo([(0,0,L*.46),(0,0,L*.70)],[.035,.045],a,seg=12); elips((0,-.01,L*.84),(.135,.05,.21),a,nu=24,nv=14); elips((0,-.045,L*.84),(.09,.03,.15),m_('prata2','#AEB6D6',.12,.4,metal=.9),nu=20,nv=12)
    else:
        tubo([(0,0,L*.46),(0,0,L*.66)],[.035,.045],a,seg=12); elips((0,0,L*.71),(.13,.05,.10),a,nu=20,nv=12); [tubo([(x,0,L*.72),(x,0,L*.98)],[.032,.018],a,seg=8,n=5) for x in (-.095,-.032,.032,.095)]
def faqueiro():
    mb,vl,ou=MAD('#9A5A2C'),pano('veludo','#C4202E'),O_(); T=['faca','faca','faca','garfo','garfo','garfo','colher','colher','colher']
    def cx(h):
        caixa(4.0,2.5,h,(0,0,0),mb,.10); caixa(3.62,2.12,.10,(0,0,h/2),vl,.04)
        for s in (-1,1): caixa(4.04,.16,.12,(0,s*1.19,h/2+.03),ou,.03); caixa(.16,2.54,.12,(s*1.94,0,h/2+.03),ou,.03)
        for y in (-.62,.40): caixa(3.4,.13,.13,(0,y,h/2+.09),vl,.05)
        for k,t in enumerate(T): grupo(lambda:talher(t,1.78),1,(-90,0,0),(-1.44+.36*k,-.92,h/2+.20))
    grupo(lambda:cx(.62),1,(0,0,0),(0,0,.31)); caixa(.5,.10,.30,(0,-1.29,.42),ou,.04)
    grupo(lambda:cx(.42),1,(76,0,0),(0,1.62,1.75)); roseta((1.55,.95,2.75),.62,(-8,0,0))
def porco():
    r=m_('porco','#FF9FB8',.62,.08,sheen=.6); r2=m_('porco2','#FF7F9F',.55,.15,sheen=.4); pt=m_('pupila','#120F28',.06,1); lz=m_('luz','#FFFFFF',.1,.5,emi='#FFFFFF',forca=1.2); ln=m_('costura','#D85A7E',.6)
    elips((0,.05,1.30),(1.35,1.15,1.30),r,nu=56,nv=36); elips((0,-.75,1.15),(.92,.42,.90),m_('barriga','#FFC4D2',.6,.08,sheen=.6),nu=40,nv=26); elips((0,-.18,3.05),(1.22,1.05,1.05),r,nu=56,nv=36)
    elips((0,-1.12,2.86),(.52,.34,.38),r2,nu=36,nv=22); [elips((s*.18,-1.45,2.88),(.085,.05,.13),m_('narp','#B8405F',.5),nu=16,nv=10) for s in (-1,1)]
    for s in (-1,1):
        elips((s*.50,-1.06,3.36),(.15,.09,.20),pt,nu=24,nv=14); elips((s*.50+.05,-1.14,3.44),(.055,.03,.06),lz,nu=12,nv=8); elips((s*.86,-.86,2.84),(.24,.12,.20),m_('bochp','#FF6B8B',.6),nu=20,nv=12)
        tubo([(s*.62,-.10,3.90),(s*1.02,-.24,4.22),(s*1.30,-.55,3.98),(s*1.34,-.78,3.66)],[.36,.40,.30,.04],r,achata=.36,cima=(0,1,0),seg=26); tubo([(s*.76,-.26,3.98),(s*1.04,-.42,4.10),(s*1.22,-.64,3.92)],[.18,.22,.05],r2,achata=.30,cima=(0,1,0),seg=20)
        tubo([(s*1.0,-.35,1.95),(s*1.35,-.75,1.50),(s*1.25,-1.05,1.12)],[.34,.33,.28],r,seg=26); elips((s*1.24,-1.12,.98),(.27,.27,.22),r2,nu=24,nv=16)
        tubo([(s*.75,-.3,.55),(s*1.15,-1.0,.42),(s*1.28,-1.55,.42)],[.50,.46,.36],r,seg=28); elips((s*1.30,-1.80,.44),(.33,.20,.33),r2,nu=28,nv=16)
    tubo([(-.34,-1.13,2.56),(-.18,-1.16,2.44),(0,-1.17,2.41),(.18,-1.16,2.44),(.34,-1.13,2.56)],[.035,.05,.055,.05,.035],m_('bocap','#A3304F',.5),seg=12); [tubo([(.02,-1.12+.15*abs(z-1.3)**2,z),(.02,-1.12+.15*abs(z+.09-1.3)**2,z+.09)],[.022,.022],ln,seg=6,n=3) for z in ()]
    torno2([(.98,2.12),(1.04,2.20),(1.0,2.32)],O_(),n=10,sy=.90,c=(0,-.05)); roseta((.52,-1.10,1.86),.50,(-10,0,16))
def galo_louca():
    a=tudo(); G.galo('neutro'); bpy.context.view_layer.update(); novos=[]
    for o in list(tudo()-a):
        nm=[m.name.split('.')[0] for m in o.data.materials] if hasattr(o.data,'materials') else []; b=[(o.matrix_world@Vector(c)).z for c in o.bound_box]
        if any(n in ('perna','unha','garra') for n in nm) or max(b)<.95: bpy.data.objects.remove(o)
        else: novos.append(o)
    for m in bpy.data.materials:
        if m.use_nodes and 'Principled BSDF' in m.node_tree.nodes and not m.name.startswith('ouro'): p=m.node_tree.nodes['Principled BSDF']; p.inputs['Coat Weight'].default_value=1; p.inputs['Coat Roughness'].default_value=.03; p.inputs['Roughness'].default_value=.25; p.inputs['Sheen Weight'].default_value=0
    T=Tela(2048,512,'#2E6FE0',(0,8),(0,2)); 
    for k in range(12): x=k*8/12+.33; T.flor(x,1.0,.26,('#FF5A47','#FFC93A','#FF7EB6')[k%3],meio='#FFFFFF' if k%3==1 else '#FFC93A'); T.elipse(x+.33,.98,.07,.07,'#8FE0B8'); T.elipse(x+.33,1.32,.04,.04,'#FFFFFF'); T.elipse(x+.33,.66,.04,.04,'#FFFFFF')
    b=m_('peanha','#2E6FE0',.2,1,tex=T.arr()); torno2([(1.42,-.62),(1.46,-.50),(1.30,-.08),(1.02,.34)],b,n=24); torno2([(.02,-.70),(1.48,-.70),(1.54,-.62),(1.46,-.54)],O_(),n=20); torno2([(1.02,.30),(1.10,.38),(1.02,.46),(.80,.62),(.60,.95)],O_(),n=20); roseta((.62,-1.42,.10),.42,(-10,0,0))
def bifana():
    # carcaça: comprida, com bicos nas pontas, racha ao meio e farinha
    X,Y=2.28,1.66; pinca=lambda d:1-.30*abs(d[0])**5
    rn=random.Random(6); T=Tela(1024,512,'#DE9340',(0,1),(0,1))
    for k in range(260): T.elipse(rn.random(),rn.uniform(.45,1),rn.uniform(.01,.05),rn.uniform(.01,.05),'#F0B565' if k%3 else '#C87B2C',al=.10)
    for k in range(900): x,y=rn.random(),1-abs(rn.gauss(0,.22)); T.elipse(x,y,rn.uniform(.002,.007),rn.uniform(.003,.009),'#FFF4DC',al=rn.uniform(.10,.42))
    c=m_('pao','#DE9340',.55,.18,tex=T.arr()); cb=m_('pao2','#D98C3C',.55,.18)
    def pao(z0,rz,m,cima):
        def forma_(d):
            g=pinca(d)
            if cima and d[2]>0: g*=1-.13*math.exp(-(d[1]+.30)**2/.012)*max(0,1-abs(d[0])**3)*min(1,d[2]*2.2)
            return g
        n,k=120,70; vs=[];uv=[]
        for j in range(k+1):
            th=math.pi*j/k
            for i in range(n+1): ph=2*math.pi*i/n; d=(math.sin(th)*math.sin(ph),-math.sin(th)*math.cos(ph),math.cos(th)); g=forma_(d); gz=1 if d[2]>0 or not cima else .55; vs.append((X*d[0]*(1+.05*abs(d[0])**6),Y*d[1]*g,z0+rz*d[2]*g*gz)); uv.append((i/n,1-j/k))
        return malha('pao',vs,grelha(n+1,k+1),m,uv)
    pao(-.92,.62,cb,False); m1=m_('miolo','#FBE7BC',.8); elips((0,0,-.52),(2.22,1.45,.16),m1,nu=60,nv=14); elips((0,0,.12),(2.22,1.45,.14),m1,nu=60,nv=14)
    fr=[m_('carne3','#A9572F',.30,.7),m_('carne4','#CB7A48',.30,.7),m_('carne5','#BC6A3C',.30,.7)]; g_=m_('gord','#F6D9B4',.35,.6)
    # febras: fatias onduladas que saem do pão
    for k,(x0,larg,z0,out,ph) in enumerate(((-1.25,1.9,-.40,.34,0),(1.15,2.0,-.42,.38,2),(-.10,2.1,-.20,.46,4),(-1.45,1.5,-.12,.26,1),(1.40,1.6,-.14,.28,3))):
        n,j_=44,12; vs=[]
        for j in range(j_+1):
            v=j/j_
            for i in range(n+1):
                u=i/n; x=x0+(u-.5)*larg; yb=-Y*math.sqrt(max(.02,1-(min(2.25,abs(x))/X)**2))*pinca((x/X,0,0)); y=yb*(.35+.65*v)-out*v*(1+.35*math.sin(u*9+ph)); vs.append((x+.10*math.sin(v*4+ph),y,z0+.09*math.sin(u*15+ph)*v+.05*math.sin(u*31+ph)*v-.30*v**3))
        grossura(malha('febra',vs,grelha(n+1,j_+1),fr[k%3]),.12); tubo([vs[j_*(n+1)+i] for i in range(2,n-1,4)],[.05,.075,.05],g_ if k%2==0 else fr[(k+1)%3],seg=10)
    mt=m_('molho','#F7B21E',.10,1)
    for x,l in ((-1.30,.42),(-.15,.62),(.98,.36)): y=-Y*math.sqrt(1-(x/X)**2)-.36; tubo([(x-.05,y+.22,-.16),(x,y-.06,-.34),(x+.02,y-.02,-.42-l*.6),(x+.02,y+.06,-.42-l)],[.12,.12,.09,.115],mt,seg=18)
    pao(.22,1.18,c,True)
def podio():
    # 8 x 4,8 unidades = 800 x 480 px; a frente dos degraus está em y=0
    ouro,verm=O_(),m_('tapete','#E5301A',.75,0); LPS=[]
    for x0,x1,h,cor in ((.30,2.75,2.55,'#C98A4B'),(5.25,7.70,2.00,'#C98A4B'),(2.70,5.30,3.80,'#D69A58')):
        w=x1-x0; cx=(x0+x1)/2; fr=-.12 if h>3 else 0; caixa(w-.12,1.45,h-.1,(cx,.78+fr,h/2),m_('sombra','#5A3218',.8),.02); n=round(h/.42); a=(h-.16)/n
        for k in range(n): caixa(w-.04,.12,a-.045,(cx,.06+fr,a*(k+.5)),MAD(('#C98A4B','#D69A58','#BE7E42')[(k*2+int(x0))%3]),.035)
        for s in (-1,1):
            caixa(.22,.10,h-.16,(cx+s*(w/2-.13),-.03+fr,h/2-.08),MAD('#A8693A'),.03); [elips((cx+s*(w/2-.13),-.09+fr,z),(.045,.03,.045),ouro,nu=12,nv=8) for z in (.25,h*.5,h-.42)]
        caixa(w+.10,1.72,.17,(cx,.78+fr,h-.06),verm,.06); caixa(w+.12,.06,.07,(cx,-.10+fr,h-.06),ouro,.02)
        # lâmpadas em grinalda
        P=[(x0+.14+(w-.28)*t,-.14+fr,h-.30-.30*4*t*(1-t)) for t in np.linspace(0,1,9)]; tubo(P,[.02,.02],m_('fio','#3A2A5B',.6),seg=6)
        for k in range(6 if w<2.5 else 7): t=(k+.5)/(6 if w<2.5 else 7); p=(x0+.14+(w-.28)*t,-.18+fr,h-.40-.30*4*t*(1-t)); elips(p,(.075,.075,.10),m_('lampada','#FFE2A0',.25,.4,emi='#FFB640',forca=2.2),nu=16,nv=10); LPS.append(p)
    CS=['#FF5A47','#FFC93A','#3CC08E','#4C8DFF','#FF7EB6']; 
    for k in range(7): t=(k+.5)/7; x=2.95+2.1*t; z=2.92-.22*4*t*(1-t); o=malha('b',[(x-.14,-.22,z),(x+.14,-.22,z),(x,-.24,z-.34)],[(0,1,2)],pano(f'bd{k%5}',CS[k%5])); grossura(o,.03)
    tubo([(2.95+2.1*t,-.22,2.92-.22*4*t*(1-t)) for t in np.linspace(0,1,9)],[.018,.018],m_('fio','#3A2A5B',.6),seg=6); return LPS
def luz_p(c=(0,0,0),k=1):
    # luz principal em cima à esquerda, enchimento quente e contraluz frio; k aumenta o tamanho da cena
    x,y,z=c; d=1.0 if k==1 else 1.25; e=1 if k==1 else 1.9
    p=luz((x-4.2*d,y-7.5*d,z+6.5*d),3.6,980*e,'#FFF4E4',c); p.data.shape='DISK'
    for q_ in (luz((x+5.5*d,y-6*d,z+1.2),3,360*e,'#FFC98A',c),luz((x-1,y-7*d,z-3),4,170*e,'#C9C4FF',c),luz((x+3*d,y+5*d,z+5*d),4,620*e,'#C9D2FF',c)): q_.visible_glossy=False
def nova(): limpa(); MATS.clear(); mod.Q=1
O2='/home/claude/render/out/'
if __name__=='__main__':
    am,k=int(sys.argv[1]),float(sys.argv[2])
    for n in sys.argv[3:]:
        nova(); r=lambda v:round(v*k)
        if n=='faqueiro': grupo(faqueiro,1,(0,0,-24),(0,0,0)); luz_p((0,.4,1.6)); camara(24,40,(.06,.3,1.72),50,orto=5.3); tira(O2+'p-faqueiro.png',r(620),r(620),am)
        elif n=='porco': grupo(porco,1,(0,0,-14),(0,0,0)); luz_p((0,0,2.2)); camara(7,40,(0,0,2.18),50,orto=5.15); tira(O2+'p-porco.png',r(620),r(620),am)
        elif n=='galo': galo_louca(); cena_luz(1.0); camara(5,40,(.28,0,2.30),50,orto=6.4); tira(O2+'p-galo.png',r(620),r(620),am)
        elif n=='bifana': grupo(bifana,1,(0,0,8),(0,0,0)); luz_p((0,0,0)); camara(14,40,(0,0,-.05),50,orto=5.3); tira(O2+'p-bifana.png',r(700),r(572),am)
        elif n=='podio':
            L=podio(); luz_p((4,0,2),6); [setattr(o.data,'color',(1,.93,.86)) for o in bpy.data.objects if o.type=='LIGHT' and o.location.y>0]; e=math.radians(11.5); camara(11.5,40,(4,0,(451/100-2.4)/math.cos(e)),50,orto=8); f=O2+'p-podio.png'; tira(f,r(1000),r(600),am); halos(f,L,r(1000)*.017,alfa=.6)
