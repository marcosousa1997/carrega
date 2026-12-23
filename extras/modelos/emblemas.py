# Emblemas das rondas: uma medalha comum e um objeto em relevo para cada ronda. Centro em (0,0,0), virado para -y.
import sys
import galo as G
from pecas import base_feira
from galo import *
from mathutils import Matrix, Euler
V=lambda *a: np.array(a,float)
PELE_='#F5B58E'
def tudo(): return set(bpy.data.objects)
def grupo(f,esc=1,rot=(0,0,0),des=(0,0,0)):
    # modela à volta da origem e depois roda (graus), escala e desloca
    a=tudo(); f(); bpy.context.view_layer.update(); M=Matrix.Translation(Vector(des))@Euler([math.radians(x) for x in rot]).to_matrix().to_4x4()@Matrix.Scale(esc,4)
    for o in tudo()-a: o.matrix_world=M@o.matrix_world
def rev(pf,m,seg=96,dobra=None):
    # revolução em torno do eixo y (de frente para a câmara): pf=[(raio, altura para a câmara)]
    vs=[];n=len(pf)
    for i in range(seg):
        a=2*math.pi*i/seg
        for k,(r,h) in enumerate(pf): rr,hh=(dobra(a,k,r,h) if dobra else (r,h)); vs.append((rr*math.sin(a),-hh,rr*math.cos(a)))
    return malha('rev',vs,[(i*n+k,i*n+k+1,((i+1)%seg)*n+k+1,((i+1)%seg)*n+k) for i in range(seg) for k in range(n-1)],m)
def medalha():
    N=24
    fo=m_('fita','#FFDC48',.36,.35,sheen=.3); fe=m_('fita2','#FFB62E',.5,.2)
    f=lambda amp,cr: (lambda a,k,r,h: (r+cr*abs(math.cos(N*a/2))*(k/9)**2, h+amp*math.cos(N*a)*min(1,k/4)))
    rev([(2.2+.72*k/9,.10-.012*k) for k in range(10)],fo,N*14,f(.085,.17)); rev([(2.2+.62*k/9,-.12) for k in range(10)],fe,N*14,lambda a,k,r,h:(r+.17*abs(math.sin(N*a/2))*(k/9)**2,h+.07*math.cos(N*a+math.pi)))
    verm=m_('aro','#EF4636',.24,.9); rev([(2.46,0),(2.47,.16),(2.42,.26),(2.32,.32),(2.20,.32),(2.10,.27),(2.06,.18),(2.05,0)],verm,128)
    lamp=m_('lampada','#FFE2A0',.25,.4,emi='#FFB640',forca=2.2); ouro=m_('ouro','#FFC54A',.2,0,metal=1); [LAMP.append((2.26*math.sin(a),-.36,2.26*math.cos(a))) for a in [2*math.pi*(k+.5)/20 for k in range(20)]]
    for p in LAMP: elips(p,(.075,.075,.075),lamp,nu=16,nv=10); 
    T=Tela(512,512,'#231F5C',(-1,1),(-1,1)); c=T.c
    for k in range(16): a=2*math.pi*k/16; c.move_to(0,0); c.line_to(1.5*math.cos(a),1.5*math.sin(a)); c.line_to(1.5*math.cos(a+math.pi/16),1.5*math.sin(a+math.pi/16)); c.close_path(); T.enche('#2D2872')
    for k in range(20): T.elipse(0,0,.62-.03*k,.62-.03*k,'#4A43A8',al=.045)
    m=m_('fundo','#2A2668',.55,.15,tex=T.arr()); n=64; vs=[(0,-.05,0)]+[(2.08*math.sin(2*math.pi*i/n),-.05,2.08*math.cos(2*math.pi*i/n)) for i in range(n)]; uv=[(.5,.5)]+[(.5+.5*math.sin(2*math.pi*i/n),.5+.5*math.cos(2*math.pi*i/n)) for i in range(n)]; malha('fundo',vs,[(0,1+(i+1)%n,1+i) for i in range(n)],m,uv)
LAMP=[]
def luz_em():
    p=luz((-4.5,-9,7.5),3.2,1150,'#FFF4E4'); p.data.shape='DISK'
    for q_ in (luz((6,-7,1.5),3,420,'#FFC98A'),luz((-2,-8,-5),4,240,'#C9C4FF'),luz((3,2.5,7),4,420,'#A9B8FF')): q_.visible_glossy=False
# ---------- peças ----------
def chama(p,h,k=0):
    x,y,z=p; s=1 if k%2 else -1; a=m_('fogo1','#FF6A10',.5,0,emi='#FF5A00',forca=.55); b=m_('fogo2','#FFD23A',.5,0,emi='#FFC000',forca=.75)
    tubo([(x,y,z),(x+s*.05*h,y,z+.30*h),(x-s*.05*h,y,z+.66*h),(x+s*.10*h,y,z+h)],[.17*h,.25*h,.14*h,.012],a,achata=.8,cima=(0,1,0)); tubo([(x,y-.17*h,z+.02*h),(x+s*.03*h,y-.20*h,z+.24*h),(x-s*.03*h,y-.15*h,z+.62*h)],[.11*h,.16*h,.01],b,achata=.8,cima=(0,1,0))
def peixe(L=1,r=.30):
    # ao longo do x, cabeça à direita
    T=Tela(512,256,'#C6D3E6',(0,1),(0,1)); c=T.c; c.rectangle(.02,0,.46,1); T.enche('#3E74B8'); c.rectangle(0,0,.02,1); T.enche('#8FB0D8'); c.rectangle(.47,0,.05,1); T.enche('#8FB0D8')
    for k in range(9): T.elipse(.055,.16+k*.075,.016,.012,'#28507F')
    for k in range(4): T.curva([(0,.25+k*.13),(.10,.27+k*.13),(.22,.25+k*.13)],'#5A3A22',.016)
    m=m_('sard','#9DB4D2',.2,.8,metal=.15,tex=T.arr()); n=30; pts=[(L*(-1.0+1.9*i/(n-1)),0,.10*math.sin(i/(n-1)*3.0)) for i in range(n)]; rs=[max(.03,r*math.sin(math.pi*min(1,(.05+.90*i/(n-1))))**.62*(.72+.36*i/(n-1))) for i in range(n)]
    tubo(pts,rs,m,seg=36,n=60,achata=1.0,cima=(0,0,1),uvv=True); a=m_('barb','#3A689F',.35,.4)
    forma([(0,-.06),(-.34,-.34),(-.42,-.28),(-.24,0),(-.42,.30),(-.34,.36),(0,.08)],.01,.03,a,(-.96*L,0,.02),(1,0,0),(0,0,1)); forma([(-.16,0),(.02,.22),(.14,.20),(.16,0)],.008,.025,a,(-.05*L,0,r*.92+.08),(1,0,0),(0,0,1)); 
    elips((.68*L,-r*.72,.14),(.088,.05,.088),m_('olho','#FFFFFF',.1,1),nu=20,nv=12); elips((.69*L,-r*.72-.04,.14),(.045,.03,.05),m_('pupila','#120F28',.06,1),nu=16,nv=10); tubo([(.52*L,-r*.90,-.06),(.50*L,-r*1.0,.06),(.53*L,-r*.92,.20)],[.018,.022,.012],a,seg=10)
def mao3(tipo,manga='#3E82F0',luva=None,L=1.8):
    # mão com o pulso para cima (+z) e os dedos para baixo (-z); palma para +y
    m=m_('luva',luva,.45,.4) if luva else m_('pele3',PELE_,.45,.15,.10); elips((0,0,0),(.42,.22,.42),m)
    if tipo=='aponta':
        tubo([(-.12,-.04,-.22),(-.14,-.08,-.72),(-.14,-.04,-1.20)],[.165,.155,.135],m,seg=20); 
        for k in range(3): x=.06+.17*k; tubo([(x,-.10,-.24),(x,-.34,-.44),(x-.01,-.42,-.18),(x-.01,-.30,-.02)],[.13,.135,.125,.11],m,seg=18)
        tubo([(-.34,-.06,.02),(-.40,-.26,-.18),(-.18,-.42,-.26)],[.14,.135,.115],m,seg=18)
    elif tipo=='aberta':
        for k,(x,l,a) in enumerate(((-.30,.62,-.16),(-.10,.76,-.05),(.11,.74,.05),(.31,.60,.16))): tubo([(x,-.02,-.22),(x+a*.5,-.10,-.24-l*.5),(x+a,-.02,-.24-l)],[.125,.125,.10],m,seg=18)
        tubo([(-.34,-.02,.06),(-.62,-.08,-.12),(-.78,-.06,-.36)],[.14,.135,.105],m,seg=18)
    elif tipo=='pinca':
        for k in range(4): x=-.24+.17*k; tubo([(x,-.06,-.22),(x,-.30,-.56),(x+.01,-.20,-.94)],[.13,.13,.10],m,seg=18)
        tubo([(-.30,.05,-.02),(-.34,.22,-.42),(-.18,.14,-.84)],[.14,.135,.105],m,seg=18)
    c=m_('punho3','#FFF6E6',.5,.2); 
    if luva: tubo([(0,0,.24),(0,0,.52)],[.34,.38],m,seg=28,redondo=True); tubo([(0,0,.50),(0,0,1.7)],[.40,.48],pano('manga3',manga),seg=28)
    else: tubo([(0,0,.18),(0,0,.40)],[.25,.26],m,seg=24); tubo([(0,0,.40),(0,0,.56)],[.38,.38],c,seg=30); tubo([(0,0,.58),(0,0,L)],[.42,.44+.08*(L-.6)],pano('manga3',manga),seg=30)
def raios(cx,cz,r0,r1,angs,y=-.5,cor='#FFD45A',g=.05):
    m=m_('raio'+cor,cor,.3,.5,emi=cor,forca=.5)
    for a in angs: s,c=math.sin(math.radians(a)),math.cos(math.radians(a)); tubo([(cx+r0*s,y,cz+r0*c),(cx+r1*s,y,cz+r1*c)],[g,g*.75],m,seg=14,n=6)
def estrela(p,t,cor='#FFD45A',rot=0):
    P=[]; 
    for k in range(10): r=t if k%2==0 else t*.46; a=math.pi*k/5+rot; P.append((r*math.sin(a),r*math.cos(a)))
    cu=bpy.data.curves.new('est','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=t*.10; cu.bevel_depth=t*.10; cu.bevel_resolution=3; s=cu.splines.new('POLY'); s.points.add(9); s.use_cyclic_u=True
    for i,(a,b) in enumerate(P): s.points[i].co=(a,b,0,1)
    o=bpy.data.objects.new('est',cu); bpy.context.collection.objects.link(o); o.matrix_world=Matrix.Translation(Vector(p))@Matrix.Rotation(math.pi/2,4,'X'); cu.materials.append(m_('estr'+cor,cor,.25,.6,emi=cor,forca=.35))
def nota(p,t,cor='#FFD45A',dupla=False):
    x,y,z=p; m=m_('nota'+cor,cor,.25,.6,emi=cor,forca=.4); 
    for dx in ((0,.62*t) if dupla else (0,)): elips((x+dx,y,z),(.20*t,.10*t,.15*t),m,(0,-.35,0)); tubo([(x+dx+.17*t,y,z+.04*t),(x+dx+.17*t,y,z+.92*t)],[.045*t,.045*t],m,seg=12)
    if dupla: tubo([(x+.17*t,y,z+.90*t),(x+.79*t,y,z+.90*t)],[.08*t,.08*t],m,seg=12)
    else: tubo([(x+.17*t,y,z+.92*t),(x+.36*t,y,z+.72*t),(x+.42*t,y,z+.44*t)],[.07*t,.06*t,.015*t],m,seg=12)
def caixa(sx,sy,sz,p,m,b=.05,rot=(0,0,0)): return bloco(sx,sy,sz,p,m,b,tuple(math.radians(v) for v in rot))
O_=lambda: m_('ouro','#FFC54A',.2,0,metal=1)
ACO=lambda: m_('aco','#E6EAF8',.22,.3,metal=.75)
MAD=lambda c='#B9743C': m_('mad'+c,c,.5,.2)
# ---------- rondas ----------
def aquecimento():
    def f():
        v=m_('grelhador','#E8432F',.22,1); torno2([(.02,-.95),(.55,-.90),(1.0,-.62),(1.24,-.16),(1.30,.10)],v,n=40); torno2([(1.30,.10),(1.38,.14),(1.38,.22),(1.28,.24),(1.16,.16)],O_(),n=24); torno2([(1.18,.10),(.6,.08),(.02,.08)],m_('brasa','#FF5A10',.7,0,emi='#FF4A00',forca=.6),n=12)
        for s in (-1,1): tubo([(s*.75,-.1,-.75),(s*1.05,-.25,-1.95)],[.075,.075],ACO(),seg=14); tubo([(s*1.34,0,.10),(s*1.62,0,.14),(s*1.62,0,-.10),(s*1.30,0,-.12)],[.07,.07],MAD('#8A4B24'),seg=12)
        tubo([(0,.5,-.8),(0,.75,-1.85)],[.075,.075],ACO(),seg=14); g=ACO()
        for k in range(-5,6): x=k*.22; L=math.sqrt(1.22**2-x*x); tubo([(x,-L,.26),(x,L,.26)],[.032,.032],g,seg=10,n=4)
        grupo(peixe,.62,(-62,0,8),(-.36,-.50,.46)); grupo(peixe,.62,(-62,0,-12),(.42,.20,.46))
        for k,(x,y,h) in enumerate(((-.95,.45,.95),(-.45,.75,1.35),(.10,.85,1.65),(.62,.70,1.25),(1.0,.35,.85))): chama((x,y,.18),h,k)
    grupo(f,1.02,(24,0,0),(0,-1.25,-.10))
def campainha():
    def f():
        base_feira("#FFC21F"); torno2([(1.52,.60),(1.50,.78),(1.40,.84),(1.25,.84)],O_(),n=24); torno2([(1.30,.70),(1.32,1.05),(1.18,1.45),(.80,1.74),(.35,1.86),(.02,1.88)],m_('bola','#F0301F',.12,1),n=40)
    grupo(f,.76,(30,0,0),(-.05,-1.0,-1.38)); grupo(lambda:mao3('aberta',L=1.35),1.02,(-16,-30,0),(.62,-2.35,1.02)); raios(-.1,-.35,1.55,1.92,(-80,-62,-44,-26),-.55); estrela((-1.60,-.5,-.72),.20,rot=.3)
def diz_que_diz():
    import cab1 as C1
    for c,ex,s,rz in (('lilas','normal',-1,34),('rosa','feliz',1,-30)):
        a=tudo(); C1.F[c]('normal',ex); bpy.context.view_layer.update(); novos=[]
        for o in list(tudo()-a):
            if o.get('parte')=='cabeca': novos.append(o)
            else: bpy.data.objects.remove(o)
        M=Matrix.Translation(Vector((s*.94,-1.15,-.62+.06*s)))@Matrix.Rotation(math.radians(s*7),4,'Y')@Matrix.Rotation(math.radians(rz),4,'Z')@Matrix.Scale(.70,4)@Matrix.Translation(Vector((0,0,-3.55)))
        for o in novos: o.matrix_world=M@o.matrix_world
        MATS.clear()
    m=m_('fala','#FFFFFF',.3,.5); forma([(-.72,0),(-.60,.34),(0,.46),(.60,.34),(.72,0),(.60,-.32),(.10,-.42),(-.10,-.72),(-.22,-.42),(-.60,-.32)],.05,.09,m,(0,-1.0,1.42),(1,0,0),(0,0,1))
    for k,c in enumerate(('#EF4636','#FFC21F','#3E82F0')): elips((-.32+.32*k,-1.17,1.45),(.105,.06,.105),plast('p'+c,c),nu=20,nv=12)
def desfolhada():
    def f():
        gr=m_('grao','#FFC933',.25,.7); rng=random.Random(4)
        torno2([(.02,-1.45),(.42,-1.35),(.60,-.8),(.62,0),(.52,.8),(.30,1.35),(.02,1.55)],m_('sabugo','#F0A81E',.5,.1),n=40)
        for j in range(17):
            z=-1.25+j*.165; r=float(np.interp(z,[-1.45,-1.35,-.8,0,.8,1.35,1.55],[.1,.42,.60,.62,.52,.30,.05])); n=max(6,int(2*math.pi*r/.175))
            for i in range(n):
                a=2*math.pi*(i+(j%2)*.5)/n
                if math.cos(a)<-.35: continue
                elips((r*math.sin(a),-r*math.cos(a),z),(.092,.075,.088),gr,(0,0,a),nu=12,nv=8)
        v1,v2=m_('folha1','#4FBF4A',.45,.25),m_('folha2','#8FD957',.45,.25)
        for k,(a,op,h) in enumerate(((-100,.95,.55),(100,.95,.55),(-48,.72,-.10),(48,.72,-.10),(0,.55,-.50),(-150,.9,.6),(150,.9,.6))):
            r=math.radians(a); d=V(math.sin(r),-math.cos(r),0); tubo([V(0,0,-1.55)+d*.18,V(0,0,-1.0)+d*.62,V(0,0,-.35)+d*(.80+op*.15),V(0,0,h*.6+.1)+d*(.95+op*.45),V(0,0,h+.2)+d*(1.15+op*.95)],[.22,.46,.50,.34,.02],v1 if k%2 else v2,achata=.16,cima=tuple(d),seg=22)
        tubo([(0,0,-1.35),(0,0,-1.75),(.06,0,-2.05)],[.30,.20,.17],v2,seg=20)
    grupo(f,1.10,(0,24,0),(-.08,-1.15,.14))
def falta_de_luz():
    def lamp():
        vd=m_('vidro','#7F88C8',.08,1); p=vd.node_tree.nodes['Principled BSDF']; p.inputs['Alpha'].default_value=.55
        torno2([(.36,-.55),(.42,-.35),(.74,.05),(.92,.48),(.82,.95),(.45,1.25),(.02,1.32)],vd,n=50); r=ACO()
        torno2([(.02,-1.22),(.18,-1.20),(.24,-1.08)],m_('ponta','#2A2540',.5),n=12)
        for k in range(4): elips((0,0,-1.02+k*.14),(.37,.37,.085),r,nu=32,nv=10)
        x=m_('xis','#F0301F',.4,.4,emi='#F02000',forca=.25); [tubo([(-s*.34,-1.02,.18),(s*.34,-1.02,.86)],[.085,.085],x,seg=14) for s in (-1,1)]; [tubo([(s*.12,-.1,-.5),(s*.22,-.3,.22)],[.022,.022],r,seg=8) for s in (-1,1)]
    grupo(lamp,1.02,(0,-16,0),(-.74,-1.05,.24))
    def vel():
        torno2([(.02,-1.05),(.70,-1.05),(.86,-.92),(.80,-.88),(.62,-.96),(.02,-.97)],O_(),n=36); tubo([(.70,0,-.95),(1.12,0,-.98),(1.14,0,-.66),(.80,0,-.72)],[.06,.06],O_(),seg=12)
        c=m_('cera','#FFF3D8',.4,.2,.25); torno2([(.36,-.98),(.36,.20),(.32,.30),(.10,.26),(.02,.24)],c,n=30); [tubo([(x,-.34,.22),(x,-.40,z)],[.07,.09],c,seg=14) for x,z in ((-.14,-.10),(.10,-.38),(.22,.02))]
        tubo([(0,0,.24),(.02,0,.46)],[.03,.025],m_('pavio','#2A2230',.6),seg=8); chama((.02,0,.34),1.05,1)
    grupo(vel,1.10,(12,0,0),(.84,-1.35,-.32)); l=luz((.86,-2.5,.6),.3,26,'#FFA040'); l.visible_glossy=False
def a_olho():
    def olho():
        elips((0,0,0),(1.0,.86,1.0),m_('olho','#FFFFFF',.1,1),nu=56,nv=36); f=lambda r,h:rev([(0,h+.02),(r*.6,h+.012),(r,h)],None,48)
        i=m_('iris','#2FA3E8',.12,1); elips((0,-.60,0),(.56,.32,.56),i,nu=48,nv=24); elips((0,-.80,0),(.30,.16,.30),m_('pupila','#0E0C20',.05,1),nu=36,nv=18); elips((.17,-.95,.18),(.10,.05,.11),m_('luz','#FFFFFF',.1,.5,emi='#FFFFFF',forca=1.2),nu=18,nv=10)
        # pálpebra de cima, pestanas e sobrancelha
        n,k=48,16; vs=[]
        for j in range(k+1):
            th=math.radians(-8+98*j/k)
            for i_ in range(n+1): ph=math.radians(-100+200*i_/n); vs.append((1.08*math.sin(ph)*math.cos(th),-.95*math.cos(ph)*math.cos(th),1.08*math.sin(th)+.22*abs(math.sin(ph))*0))
        vs=[(x,y*math.cos(-.95)-z*math.sin(-.95),y*math.sin(-.95)+z*math.cos(-.95)) for x,y,z in vs]
        grossura(malha('palp',vs,grelha(n+1,k+1),m_('pele3',PELE_,.45,.15,.10)),.09)
        pt=m_('sobr','#8A4A22',.5,.2)
        tubo([(-.95,-.62,1.12),(-.2,-.86,1.42),(.55,-.78,1.36),(1.05,-.55,1.05)],[.05,.15,.14,.03],pt,achata=.7,cima=(0,1,0),seg=18)
    grupo(olho,1.10,(-4,0,-8),(-.38,-.95,.36))
    def fita():
        T=Tela(2048,128,'#FFD02E',(0,16),(0,1)); c=T.c
        for k in range(161): L=.62 if k%10==0 else .44 if k%5==0 else .28; c.rectangle(k*.1-.012,1-L,.028 if k%5==0 else .02,L); T.enche('#2A2230')
        m=m_('fitam','#FFD02E',.4,.4,tex=T.arr()); P=[]
        for i in range(140):
            t=i/139
            if t<.5: P.append((-1.65+3.0*t/.5*.86,-.10*math.sin(t*6),0))
            else: a=(t-.5)/.5*4.6*math.pi; r=.50-.021*a; P.append((.93+r*math.sin(a),0,.50-r*math.cos(a)))
        P=np.array(P); vs=[];uv=[]
        for j in (0,1):
            for i,p in enumerate(P): vs.append((p[0],-.30+.60*j,p[2])); uv.append((i/139,1-j))
        grossura(malha('fitam',vs,grelha(140,2),m,uv),.04); caixa(.10,.66,.20,(-1.68,0,.0),ACO(),.03)
    grupo(fita,.98,(50,12,0),(.12,-1.85,-1.12))
def procissao():
    ou=O_(); az=pano('manto','#2E6FE0'); br=m_('branco','#FFF6E6',.45,.3)
    def f():
        caixa(2.7,1.3,.26,(0,0,-1.0),m_('andor','#C23A2E',.3,.6),.08); caixa(2.82,1.42,.10,(0,0,-.86),ou,.04)
        for s in (-1,1): tubo([(-2.05,s*.42,-1.05),(2.05,s*.42,-1.05)],[.075,.075],MAD('#C98B55'),seg=14)
        torno2([(.55,-.80),(.58,-.55),(.50,-.10),(.34,.42),(.22,.62)],az,n=30); torno2([(.30,-.80),(.30,.45)],br,n=6,c=(0,-.28)); elips((0,-.10,.82),(.20,.19,.24),m_('pele3',PELE_,.45,.15,.1)); elips((0,-.02,.86),(.27,.24,.30),br); elips((0,-.14,.80),(.17,.16,.20),m_('pele3',PELE_,.45,.15,.1))
        torno2([(.20,1.06),(.24,1.12),(.26,1.26)],ou,n=8); [elips((.25*math.sin(a),-.25*math.cos(a),1.30),(.045,.045,.07),ou,nu=10,nv=8) for a in np.linspace(0,2*math.pi,9)[:-1]]
        FL=['#FF5A47','#FFC93A','#FF7EB6','#FFFFFF','#FF9440']; rng=random.Random(2)
        def flor3(p,t,c): [elips(V(*p)+V(math.cos(a)*t*.62,0,math.sin(a)*t*.62),(t*.46,t*.30,t*.46),plast('fl'+c,c),nu=12,nv=8) for a in np.linspace(0,2*math.pi,6)[:-1]]; elips(V(*p)+V(0,-t*.25,0),(t*.32,t*.22,t*.32),plast('mi','#FFB31E'),nu=12,nv=8)
        for k in range(15): a=math.radians(-100+200*k/14); p=(1.06*math.sin(a),.05,.30+1.32*math.cos(a)); elips(p,(.24,.20,.24),m_('folhas','#3CA84E',.6,.1),nu=14,nv=10); flor3((p[0]*1.02,-.17,p[2]*1.0),.23,FL[k%5])
        for k in range(9): flor3((-1.2+.30*k,-.60,-.72+.03*(k%2)),.21,FL[(k*2)%5])
        for s in (-1,1):
            for y in (-.35,): tubo([(s*1.55,y,-1.0),(s*1.55,y,.10)],[.09,.085],m_('cera','#FFF3D8',.4,.2,.25),seg=16); chama((s*1.55,y,.10),.52,1 if s>0 else 0); torno2([(.02,-.92),(.17,-.90),(.17,-.84),(.02,-.83)],ou,n=10,c=(s*1.55,y))
    grupo(f,.95,(12,0,0),(0,-1.15,-.18))
def partida():
    def f():
        cs=['#2BB7C4','#F0503E']; caixa(1.75,1.5,1.35,(0,0,-1.0),plast('cx','#2BB7C4'),.08); y=plast('am','#FFC93A')
        for x in (-.82,.82): caixa(.16,1.6,1.42,(x,0,-1.0),y,.05)
        for z in (-1.62,-.38): caixa(1.80,1.58,.16,(0,0,z),y,.05)
        estrela((0,-.80,-1.0),.40,'#FF5A47'); caixa(1.8,1.5,.13,(-.98,.42,-.05),plast('tampa','#F0503E'),.05,(0,62,0))
        P=[(.34*math.cos(a)*1,.34*math.sin(a),-.45+a*.052) for a in np.linspace(0,2*math.pi*4,70)]; tubo(P,[.055,.055],ACO(),seg=10,n=160)
        for a in np.linspace(0,2*math.pi,13)[:-1]: tubo([(0,0,.92),(.50*math.sin(a),-.50*math.cos(a),.84)],[.14,.10],plast('g'+str(int(a*2)%2),['#FFC93A','#3CC08E'][int(round(a/(math.pi/6)))%2]),seg=12,achata=.5)
        elips((0,0,1.42),(.58,.54,.56),m_('pele3',PELE_,.45,.15,.1),nu=44,nv=30); ol=m_('pupila','#120F28',.06,1)
        for s in (-1,1): elips((s*.20,-.50,1.56),(.085,.05,.125),ol,nu=18,nv=12); elips((s*.20+.03,-.545,1.61),(.03,.015,.035),m_('luz','#FFFFFF',.1,.5,emi='#FFFFFF',forca=1.2),nu=10,nv=8); elips((s*.37,-.43,1.34),(.11,.05,.10),m_('boch','#EE5148',.5),nu=16,nv=10); elips((s*.60,-.02,1.42),(.12,.09,.16),m_('pele3',PELE_,.45,.15,.1))
        elips((0,-.60,1.42),(.13,.13,.12),m_('narizv','#F0301F',.15,1),nu=20,nv=14); tubo([(-.24,-.49,1.22),(-.12,-.55,1.10),(0,-.565,1.07),(.12,-.55,1.10),(.24,-.49,1.22)],[.03,.05,.055,.05,.03],m_('boca','#7A1220',.4,.3),seg=12)
        for s,c in ((-1,'#8A5CF0'),(0,'#FFC93A'),(1,'#F0503E')): 
            pts=[(s*.18,0,1.80),(s*.50,-.05,2.22+(.12 if s==0 else 0)),(s*.92+.0,-.05,2.12 if s else 2.72)] if s else [(0,.05,1.80),(0,.05,2.15),(.06,.02,2.52)]
            tubo(pts,[.36,.24,.06],plast('gz'+c,c),seg=22); e=pts[-1]; elips(e,(.12,.12,.12),O_(),nu=18,nv=12)
        for s in (-1,1): tubo([(s*.25,0,.80),(s*.75,-.15,.86),(s*1.12,-.25,1.22)],[.13,.13,.10],plast('mng','#8A5CF0'),seg=16); elips((s*1.18,-.27,1.32),(.17,.12,.17),br_())
    grupo(f,.96,(10,0,-14),(.02,-1.25,-.26))
br_=lambda: m_('branco','#FFF6E6',.45,.3)
def dedo_rapido():
    def crono():
        rev([(0,.10),(1.0,.10),(1.16,.16),(1.22,.10),(1.24,-.12),(1.1,-.24),(0,-.26)],O_(),96); T=Tela(512,512,'#FFFDF6',(-1,1),(-1,1))
        for k in range(12): a=math.pi*k/6; T.curva([(.72*math.sin(a),.72*math.cos(a)),(.90*math.sin(a),.90*math.cos(a))],'#2A2540',.075 if k%3==0 else .04)
        c=T.c; c.move_to(0,0); c.arc(0,0,.62,math.pi/2-1.15,math.pi/2); c.close_path(); T.enche('#FF8A5A')
        n=64; m=m_('mostr','#FFFDF6',.3,.6,tex=T.arr()); malha('mostr',[(0,-.125,0)]+[(1.02*math.sin(2*math.pi*i/n),-.125,1.02*math.cos(2*math.pi*i/n)) for i in range(n)],[(0,1+(i+1)%n,1+i) for i in range(n)],m,[(.5,.5)]+[(.5+.5*math.sin(2*math.pi*i/n),.5+.5*math.cos(2*math.pi*i/n)) for i in range(n)])
        v=plast('pont','#F0301F'); tubo([(0,-.18,0),(.62*math.sin(1.15),-.18,.62*math.cos(1.15))],[.065,.03],v,seg=12); tubo([(0,-.17,0),(0,-.17,.66)],[.055,.035],m_('pupila','#120F28',.06,1),seg=12); elips((0,-.20,0),(.12,.07,.12),v)
        tubo([(0,0,1.18),(0,0,1.40)],[.16,.16],ACO(),seg=20,redondo=False); tubo([(0,0,1.38),(0,0,1.60)],[.27,.27],v,seg=28); [grupo(lambda:tubo([(0,0,1.18),(0,0,1.42)],[.12,.13],ACO(),seg=16),1,(0,a,0)) for a in (-42,42)]
    grupo(crono,1.14,(0,12,10),(.56,-.95,-.20)); grupo(lambda:mao3('aponta',L=1.05),1.02,(0,-104,0),(-1.36,-1.95,-.58)); raios(.44,-.2,1.62,1.92,(-58,-40,-24),-.6)
def carteirista():
    def cart():
        c=m_('couro','#A8562A',.42,.35); 
        for k,(dx,h,cor) in enumerate(((-.12,1.02,'#5CC06E'),(.10,.86,'#8FD98F'),(.26,.72,'#4FAE66'))): caixa(2.0,.05,1.2,(dx,-.02+.09*k,h-.32),m_('nota'+cor,cor,.6,.1),.015,(0,(-7,3,9)[k],0)); elips((dx-.02,-.06+.09*k,h+.10),(.17,.02,.17),br_(),nu=20,nv=8)
        caixa(2.5,.20,1.55,(0,.28,-.55),c,.09); caixa(2.5,.20,1.42,(0,-.20,-.62),c,.09); l=m_('linha','#FFD79A',.6)
        for k in range(12): tubo([(-1.08+k*.196,-.315,.0),(-.98+k*.196,-.315,.0)],[.018,.018],l,seg=6,n=3); tubo([(-1.08+k*.196,-.315,-1.22),(-.98+k*.196,-.315,-1.22)],[.018,.018],l,seg=6,n=3)
        caixa(.62,.16,.42,(1.08,-.30,-.62),m_('couro2','#8A421E',.4,.4),.08); elips((.98,-.42,-.62),(.12,.06,.12),O_(),nu=20,nv=10)
    grupo(cart,1.04,(8,-10,-8),(-.14,-1.05,-.46)); grupo(lambda:mao3('pinca','#2B2550','#5A5F80'),1.08,(0,26,0),(.52,-1.60,1.16)); raios(-.55,.25,1.32,1.66,(-86,-68,-50),-.6)
def rifa():
    def bil(cor,n):
        m=m_('bil'+cor,cor,.5,.2); P=[(-.46,-.85),(.46,-.85),(.46,-.12),(.36,0),(.46,.12),(.46,.85),(-.46,.85),(-.46,.12),(-.36,0),(-.46,-.12)]
        cu=bpy.data.curves.new('b','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.03; cu.bevel_depth=.02; s=cu.splines.new('POLY'); s.points.add(9); s.use_cyclic_u=True
        for i,(a,b) in enumerate(P): s.points[i].co=(a,b,0,1)
        o=bpy.data.objects.new('b',cu); bpy.context.collection.objects.link(o); o.matrix_world=Matrix.Rotation(math.pi/2,4,'X'); cu.materials.append(m); estrela((0,-.06,.42),.24,'#FFFFFF'); [tubo([(-.26,-.055,-.30-.17*k),(.26-.12*k,-.055,-.30-.17*k)],[.035,.035],br_(),seg=8,n=4) for k in range(3)]; [elips((-.33+.11*k,-.05,0),(.028,.02,.028),br_(),nu=8,nv=6) for k in range(7)]
    def tomb():
        g=O_(); cs=['#FF5A47','#FFC93A','#3CC08E','#4C8DFF','#FF7EB6','#FF9440']; rng=random.Random(5)
        for x in (-.95,.95): rev_=[tubo([(x,1.0*math.sin(a),1.0*math.cos(a)) for a in np.linspace(0,2*math.pi,40)],[.075,.075],g,seg=12,n=80,redondo=False)]; [tubo([(x,0,0),(x,.98*math.sin(a),.98*math.cos(a))],[.04,.04],g,seg=8,n=4) for a in np.linspace(0,2*math.pi,7)[:-1]]
        for a in np.linspace(0,2*math.pi,15)[:-1]: tubo([(-.95,1.0*math.sin(a),1.0*math.cos(a)),(.95,1.0*math.sin(a),1.0*math.cos(a))],[.035,.035],ACO(),seg=8,n=4)
        ps=[]; 
        while len(ps)<34:
            p=V(rng.uniform(-.74,.74),rng.uniform(-.8,.8),rng.uniform(-.82,.05))
            if math.hypot(p[1],p[2])<.78 and all(np.linalg.norm(p-q_)>.30 for q_ in ps): ps.append(p)
            elif rng.random()<.002: break
        for k,p in enumerate(ps): elips(p,(.17,.17,.17),plast('bb'+cs[k%6],cs[k%6]),nu=18,nv=12)
        for x in (-1.12,1.12): [tubo([(x,0,0),(x,s*.62,-1.45)],[.085,.085],plast('pe','#EF4636'),seg=12,n=6) for s in (-1,1)]
        caixa(2.7,1.7,.16,(0,0,-1.50),plast('pe','#EF4636'),.06); tubo([(1.1,0,0),(1.42,0,0),(1.42,0,-.55)],[.06,.06],ACO(),seg=10,n=16); tubo([(1.42,0,-.55),(1.80,0,-.55)],[.11,.12],MAD(),seg=16)
    grupo(tomb,.98,(14,0,24),(.42,-1.0,.46)); 
    for k,(c,a,x,z) in enumerate((('#FF7EB6',-34,-1.18,-.62),('#FFC21F',-12,-.78,-.78),('#4C9DFF',12,-.34,-.88))): grupo(lambda:bil(c,k),.92,(-6,a,0),(x,-2.0-.12*k,z))
def sardinha_():
    def pao():
        P=[(-1.55,-.10),(-1.35,.62),(-.55,.86),(.45,.84),(1.30,.62),(1.62,.0),(1.36,-.62),(.5,-.84),(-.6,-.82),(-1.34,-.62)]
        forma(P,.20,.16,m_('codea','#B8742F',.55,.15),(0,0,-.16),(1,0,0),(0,1,0)); forma([(a*.92,b*.88) for a,b in P],.05,.08,m_('miolo','#F6DCA6',.75,0,sheen=.2),(0,0,.12),(1,0,0),(0,1,0)); rng=random.Random(3)
        for k in range(26): x,y=rng.uniform(-1.25,1.25),rng.uniform(-.62,.62); elips((x,y,.255),(rng.uniform(.03,.08),rng.uniform(.03,.06),.012),m_('furo','#DDB670',.8),nu=10,nv=6)
        grupo(lambda:peixe(1.42,.40),1,(-64,0,6),(.02,-.05,.46))
    grupo(pao,1.02,(48,-8,0),(0,-1.15,-.12)); [chama(p,h,k) for k,(p,h) in enumerate((((-1.42,-.45,.10),.95),((1.38,-.45,.0),.85),((.75,-1.95,-1.62),.80)))]
    f=m_('fumo','#C9CEF2',.7,0); [tubo([(x,-.7,.75),(x+.14,-.7,1.02),(x-.10,-.7,1.32),(x+.06,-.7,1.66)],[.02,.06,.055,.012],f,seg=12) for x in (-.42,.08,.56)]
def baile():
    def conc():
        fo,vm,ou=m_('fole','#FFC93A',.42,.25),plast('vm','#E8332A'),O_(); n=17; vs=[]; A0=math.radians(26)
        for i in range(n): a=-A0+2*A0*i/(n-1); r0,r1=2.1,(3.72 if i%2 else 3.52); d=.62 if i%2 else .54; [vs.append((r*math.sin(a),y,r*math.cos(a)-2.9)) for r,y in ((r0+(0 if i%2 else .14),-d),(r1,-d),(r1,d),(r0+(0 if i%2 else .14),d))]
        malha('fole',vs,[(i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4) for i in range(n-1) for j in range(4)],fo,liso=False)
        for s in (-1,1):
            def cx():
                caixa(.62,1.36,1.86,(s*.34,0,0),vm,.12); caixa(.10,1.42,1.92,(s*.02,0,0),ou,.04)
                for k in range(5): 
                    if s<0: [elips((s*(.22+.20*j),-.70,-.62+.31*k),(.075,.05,.075),br_(),nu=14,nv=8) for j in (0,1)]
                    else: caixa(.42,.10,.24,(s*.38,-.70,-.62+.31*k),br_(),.04)
            a=s*A0; c=V(2.90*math.sin(a),0,2.90*math.cos(a)-2.9); grupo(cx,1,(0,math.degrees(a),0),tuple(c+V(s*.02,0,0)))
    grupo(conc,.90,(8,0,-10),(0,-1.1,-.10)); nota((-1.18,-.6,1.02),.62,'#FFD45A'); nota((.62,-.6,1.12),.62,'#FF8FC0',True)
def risca():
    def folha():
        T=Tela(512,640,'#FFFAEE',(0,1),(0,1.25)); 
        for k in range(5): T.curva([(.08,.18+k*.22),(.92,.18+k*.22)],'#BFD0F0',.008)
        T.curva([(.16,1.02),(.42,1.10),(.72,.98),(.30,.84),(.20,.74),(.62,.80),(.80,.68),(.34,.56),(.24,.44),(.55,.46),(.64,.36)],'#3553C8',.034)
        m=m_('papel','#FFFAEE',.6,.1,tex=T.arr()); vs=[];uv=[]; n=24
        for j in range(n+1):
            for i in range(n+1): u,v=i/n,j/n; e=max(0,u+v-1.55); vs.append(((u-.5)*2.1,-.9*e*e-.10*math.sin(u*3),(v-.5)*2.62)); uv.append((u,v))
        grossura(malha('papel',vs,grelha(n+1,n+1),m,uv),.035)
    grupo(folha,.98,(0,-12,0),(-.30,-.50,.02))
    def lapis():
        am=plast('lp','#FFB81E'); vs=[]; 
        for z in (-1.0,1.25): vs+=[(.21*math.cos(math.pi*k/3),.21*math.sin(math.pi*k/3),z) for k in range(6)]
        o=malha('lp',vs,[(k,(k+1)%6,(k+1)%6+6,k+6) for k in range(6)],am,liso=False); b=o.modifiers.new('b','BEVEL'); b.width=.03; b.segments=3
        torno2([(.02,-1.62),(.07,-1.50),(.215,-1.0)],m_('mad3','#F0C48E',.6),n=14); torno2([(.005,-1.66),(.075,-1.47)],m_('mina','#2A2540',.4,.4),n=8); torno2([(.225,1.22),(.225,1.50)],ACO(),n=6); torno2([(.22,1.48),(.23,1.72),(.17,1.84),(.02,1.87)],plast('borr','#FF6F8E'),n=20)
    grupo(lapis,1.0,(-22,38,0),(.72,-1.45,.42)); estrela((1.45,-.6,-1.05),.17,rot=.2); estrela((-1.55,-.6,1.02),.17,rot=-.3)
def pau_de_sebo():
    m=MAD('#C98B55'); tubo([(0,-.7,-2.05),(0,-.7,1.62)],[.23,.19],m,seg=28); elips((0,-.7,1.66),(.24,.24,.12),m_('topo','#F0C48E',.5)); [tubo([(.205*math.cos(a),-.7-.205*math.sin(a),z),(.205*math.cos(a+.9),-.7-.21*math.sin(a+.9),z+.25)],[.014,.014],m_('veio','#9A6231',.6),seg=6,n=6) for a,z in ((.6,-1.4),(1.4,-.7),(.8,-.1),(1.7,.5),(.5,-1.9))]
    tubo([(-1.42,-.80,1.02),(1.42,-.80,1.02)],[.12,.12],MAD('#A9683A'),seg=20); [tubo([(.30*math.cos(a),-.78-.26*math.sin(a),1.02+.10*math.sin(a*2)) for a in np.linspace(-.3,math.pi+.3,12)],[.045,.045],m_('corda','#F2DDB0',.7),seg=8) for _ in (0,)]
    def presunto():
        tubo([(0,0,.62),(0,0,.40),(.02,0,-.02),(.05,0,-.50),(.04,0,-.86)],[.10,.13,.34,.50,.30],m_('pres','#D8703E',.32,.7),seg=36); elips((0,0,.70),(.13,.13,.10),br_()); elips((.05,-.40,-.48),(.30,.10,.36),m_('gord','#FBE3CE',.4,.4)); elips((.05,-.46,-.48),(.235,.08,.29),m_('carne','#E8554A',.35,.5)); elips((.07,-.52,-.46),(.075,.04,.085),br_())
    grupo(presunto,.95,(0,6,0),(.98,-1.05,-.02)); tubo([(.98,-.95,.62),(.98,-.92,1.02)],[.03,.03],m_('corda','#F2DDB0',.7),seg=8)
    def garrafa(): torno2([(.02,-.62),(.26,-.60),(.28,-.10),(.22,.10),(.09,.28),(.09,.52),(.11,.60)],m_('garr','#2E8B57',.08,1),n=36); torno2([(.285,-.50),(.29,-.16)],br_(),n=4); torno2([(.10,.50),(.115,.68),(.02,.70)],plast('lacre','#E8332A'),n=8)
    grupo(garrafa,1.0,(0,-5,0),(-1.05,-1.0,.14)); tubo([(-1.05,-.95,.68),(-1.05,-.92,1.02)],[.03,.03],m_('corda','#F2DDB0',.7),seg=8)
    for s,c in ((-1,'#EF4636'),(1,'#3CC08E'),(-1.0,'#FFC93A'),(1.0,'#3E82F0')):
        k=.55 if c in ('#FFC93A','#3E82F0') else .30; tubo([(s*k,-.95,1.0),(s*(k+.05),-1.05,.78),(s*(k-.03),-1.0,.50),(s*(k+.05),-1.08,.20+(.12 if k>.4 else 0))],[.085,.095,.09,.07],pano('ft'+c,c),achata=.2,cima=(0,1,0),seg=16)
    estrela((0,-.95,1.72),.34)
R=dict(aquecimento=aquecimento,campainha=campainha,diz_que_diz=diz_que_diz,desfolhada=desfolhada,falta_de_luz=falta_de_luz,a_olho=a_olho,procissao=procissao,partida=partida,dedo_rapido=dedo_rapido,carteirista=carteirista,rifa=rifa,sardinha=sardinha_,baile=baile,risca=risca,pau_de_sebo=pau_de_sebo)
def cena(n,base=True):
    limpa(); MATS.clear(); LAMP.clear(); mod.Q=1
    if base: medalha()
    R[n](); luz_em()
if __name__=='__main__':
    am,tam=int(sys.argv[1]),int(sys.argv[2])
    for n in sys.argv[3:]:
        cena(n); camara(5,40,(0,0,0),50,orto=6.35); f=f'/home/claude/render/out/ronda-{n}.png'; tira(f,tam,tam,am); halos(f,LAMP,tam*.022,alfa=.55)
