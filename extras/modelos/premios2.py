# Mais prémios da quermesse (pódio e consolação) e medalhas dos títulos especiais
import sys
import premios as P
from premios import *
def fig(cor,exp=.03): return m_('f'+cor,cor,.35,.5)
def texto(T,s,x,y,t,cor,neg=True):
    c=T.c; c.save(); c.select_font_face('DejaVu Sans',0,1 if neg else 0); c.set_font_size(1); e=c.text_extents(s); c.translate(x,y); c.scale(t,-t); c.move_to(-e[2]/2-e[0],e[3]/2); c.show_text(s); c.restore(); T.cor(cor); 
def escreve(T,s,x,y,t,cor): T.cor(cor); texto(T,s,x,y,t,cor)
def placa_tex(w,h,T,p,rot=(0,0,0),esp=.05,onda=None,nome='placa'):
    n=20; vs=[];uv=[]
    for j in range(n+1):
        for i in range(n+1): u,v=i/n,j/n; dy=onda(u,v) if onda else 0; vs.append(((u-.5)*w,dy,(v-.5)*h)); uv.append((u,v))
    m=m_(nome,'#FFFFFF',.5,.15,tex=T.arr()); a=tudo(); grupo(lambda:grossura(malha(nome,vs,grelha(n+1,n+1),m,uv),esp),1,rot,p)
# ---------- 1.º lugar ----------
def presunto():
    md=MAD('#A9683A'); caixa(3.6,1.5,.24,(0,0,.12),md,.08); caixa(.20,.20,1.5,(-1.35,.2,.95),MAD('#8A4B24'),.05); torno2([(.16,1.62),(.20,1.70),(.16,1.78)],O_(),n=8,c=(-1.35,.2))
    def f():
        pr=m_('pres','#C9622F',.30,.8); tubo([(-1.75,0,0),(-1.45,0,.02),(-.95,0,.0),(-.25,0,-.05),(.55,0,-.10),(1.15,0,-.06)],[.14,.20,.36,.72,.92,.70],pr,seg=48,n=60,achata=.86,cima=(0,1,0)); elips((-1.88,0,.02),(.20,.17,.17),br_()); tubo([(-1.92,0,.02),(-2.16,0,.06),(-2.30,-.02,.0)],[.15,.14,.07],m_('casco','#3A2A30',.4,.5),seg=18)
        elips((.62,-.66,-.06),(.70,.18,.62),m_('gord','#FCE7D3',.35,.5),nu=40,nv=20); elips((.62,-.76,-.06),(.58,.14,.50),m_('carne','#D8433C',.30,.6),nu=40,nv=20); elips((.70,-.87,-.02),(.17,.07,.18),br_(),nu=24,nv=14); g=m_('gord','#FCE7D3',.35,.5); [tubo(p,[.02,.035,.02],g,seg=8) for p in ([(.22,-.86,.10),(.38,-.885,.02),(.34,-.87,-.22)],[(.86,-.87,.26),(1.02,-.84,.10),(1.04,-.82,-.12)],[(.48,-.88,-.34),(.70,-.885,-.38),(.90,-.86,-.30)])]
        co=m_('corda','#F2DDB0',.7); [tubo([(x,r*math.cos(a)*.86,r*math.sin(a)) for a in np.linspace(0,2*math.pi,30)],[.035,.035],co,seg=8,n=50) for x,r in ((-1.18,.33),(-1.10,.36))]
    grupo(f,1,(0,-22,0),(.05,-.05,1.32)); roseta((1.45,-.80,.62),.52,(-8,0,0))
def televisao():
    md=MAD('#A8642F'); caixa(3.5,1.7,2.5,(0,0,1.55),md,.16); caixa(3.3,.12,2.30,(0,-.86,1.55),m_('frente','#F2E3C4',.45,.3),.10)
    T=Tela(640,480,'#101026',(0,4),(0,3)); 
    for k,c in enumerate(('#FFFFFF','#FFD23A','#35C9D6','#3CC04E','#D64BC0','#F0432F','#3565E8')): T.c.rectangle(k*4/7,.7,4/7+.01,2.3); T.enche(c)
    for k,c in enumerate(('#3565E8','#101026','#D64BC0','#101026','#35C9D6','#101026','#FFFFFF')): T.c.rectangle(k*4/7,.35,4/7+.01,.36); T.enche(c)
    T.elipse(2,1.75,.72,.72,'#101026'); T.coracao(2,1.70,.44,'#F0432F')
    m=m_('ecra','#FFFFFF',.12,1,tex=T.arr()); e=m.node_tree.nodes['Principled BSDF']; t=[n for n in m.node_tree.nodes if n.type=='TEX_IMAGE'][0]; m.node_tree.links.new(t.outputs['Color'],e.inputs['Emission Color']); e.inputs['Emission Strength'].default_value=.45
    n=28; vs=[];uv=[]
    for j in range(n+1):
        for i in range(n+1):
            u,v=2*i/n-1,2*j/n-1; k=.10; x=u*math.sqrt(1-v*v*k); z=v*math.sqrt(1-u*u*k); vs.append((-.42+x*1.16,-1.0-.16*(1-u*u)*(1-v*v)**.7 if abs(u)<1 and abs(v)<1 else -.94,1.58+z*.90)); uv.append((i/n,j/n))
    tubo([(-.42+1.20*math.copysign(abs(math.cos(a))**.35,math.cos(a)),-.93,1.58+.94*math.copysign(abs(math.sin(a))**.35,math.sin(a))) for a in np.linspace(0,2*math.pi,60)],[.10,.10],m_('mold','#4A3A44',.3,.7),seg=14,n=140); malha('ecra',vs,grelha(n+1,n+1),m,uv)
    for z in (2.28,1.72): rev_=grupo(lambda:rev([(.24,0),(.24,.10),(.19,.16),(0,.17)],O_(),40),1,(0,0,0),(1.24,-.92,z)); tubo([(1.24,-1.10,z),(1.24,-1.10,z+.17)],[.028,.028],m_('pt','#4A3A44',.4),seg=8,n=3)
    for k in range(5): caixa(.52,.05,.055,(1.24,-.93,1.30-.13*k),m_('grl','#4A3A44',.5),.015)
    for s in (-1,1):
        for y in (-.5,.5): tubo([(s*1.25,y,.34),(s*1.45,y*1.2,-.35)],[.10,.06],MAD('#6B3A1E'),seg=14)
        tubo([(s*.06,.1,2.78),(s*.95,.05,4.15)],[.035,.025],ACO(),seg=8); elips((s*.95,.05,4.17),(.08,.08,.08),plast('ant','#F0432F'),nu=14,nv=10)
    elips((0,.1,2.80),(.34,.26,.16),m_('mold','#4A3A44',.3,.7)); roseta((1.30,-1.0,.78),.46,(-6,0,0))
def bicicleta():
    vm,ac,pt=plast('quadro','#E8332A'),ACO(),m_('pneu','#2B2838',.7); 
    for x in (-1.45,1.45):
        C=(x,0,1.0); tubo([(x+.98*math.sin(a),0,1.0+.98*math.cos(a)) for a in np.linspace(0,2*math.pi,60)],[.105,.105],pt,seg=16,n=120); tubo([(x+.86*math.sin(a),0,1.0+.86*math.cos(a)) for a in np.linspace(0,2*math.pi,60)],[.045,.045],ac,seg=10,n=120)
        for a in np.linspace(0,2*math.pi,15)[:-1]: tubo([C,(x+.85*math.sin(a),0,1.0+.85*math.cos(a))],[.014,.014],ac,seg=6,n=3)
        tubo([(x,-.16,1.0),(x,.16,1.0)],[.10,.10],ac,seg=16); tubo([(x+1.16*math.sin(a),0,1.0+1.16*math.cos(a)) for a in np.linspace(-1.5,1.35 if x<0 else 1.0,24)],[.10,.10],m_('gl','#FFF3DC',.3,.7),seg=16,achata=.35,cima=(0,1,0))
    A,B,C,D,E_=(-1.45,0,1.0),(-.28,0,.86),(-.62,0,2.10),(.98,0,2.18),(1.45,0,1.0)
    for a,b,r in ((A,B,.055),(A,C,.05),(B,C,.085),(B,(1.03,0,1.98),.085),((-.52,0,1.80),D,.075)): tubo([a,b],[r,r],vm,seg=16)
    tubo([(.92,0,2.42),(1.06,0,1.90),(1.20,0,1.55),E_],[.075,.075,.06,.05],vm,seg=16); tubo([C,(-.72,0,2.46)],[.05,.05],ac,seg=12); elips((-.80,0,2.54),(.42,.26,.12),MAD('#7A3F1F'),nu=30,nv=16,f=lambda d:1-.35*max(0,d[0]))
    tubo([(.92,0,2.40),(.86,0,2.72)],[.05,.05],ac,seg=12); tubo([(.52,-.62,2.70),(.70,-.52,2.86),(.90,0,2.80),(.70,.52,2.86),(.52,.62,2.70)],[.05,.05],ac,seg=12); [tubo([(.52,s*.62,2.70),(.26,s*.66,2.62)],[.085,.085],MAD('#7A3F1F'),seg=14) for s in (-1,1)]
    tubo([(-.28,-.13,.86),(-.10,-.20,.42)],[.045,.045],ac,seg=10); caixa(.34,.26,.08,(-.08,-.30,.40),pt,.02); grupo(lambda:rev([(.30,0),(.30,.05),(.0,.05)],ac,36),1,(0,0,0),(-.28,-.05,.86)); elips((-.28,-.13,.86),(.08,.05,.08),O_())
    vi=m_('vime','#D9A35A',.6,.1); torno2([(.30,2.10),(.38,2.30),(.46,2.72),(.50,2.76)],vi,n=16,c=(1.46,0)); [tubo([(1.46+(.33+.05*k)*math.cos(a),(.33+.05*k)*math.sin(a),2.18+.17*k) for a in np.linspace(0,2*math.pi,24)],[.035,.035],MAD('#B9803C'),seg=8,n=48) for k in range(4)]
    F=['#FF5A47','#FFC93A','#FF7EB6','#FFFFFF','#8A5CF0','#FF9440']; [elips((1.46+.30*math.cos(a)*(k%2*.6+.4),.30*math.sin(a),2.86+.10*(k%3)),(.17,.17,.15),plast('fb'+F[k%6],F[k%6]),nu=14,nv=10) for k,a in enumerate(np.linspace(0,2*math.pi,10)[:-1])]; roseta((-.10,-.20,1.75),.50,(0,0,0))
# ---------- 2.º lugar ----------
def garrafao():
    vd=m_('vidrov','#2F8F4E',.06,1); p=vd.node_tree.nodes['Principled BSDF']; p.inputs['Alpha'].default_value=.80; torno2([(.02,.10),(.9,.10),(1.35,.45),(1.48,1.15),(1.30,1.85),(.80,2.40),(.36,2.72),(.27,3.05),(.27,3.42),(.34,3.46),(.34,3.60),(.27,3.62)],vd,n=70)
    vn=m_('vinho','#5A1030',.2,.6); torno2([(.02,.2),(.85,.2),(1.26,.5),(1.38,1.15),(1.25,1.70),(.02,1.72)],vn,n=40)
    vi=m_('vimeg','#E2B066',.6,.1); vj=m_('vimeg2','#C08A3E',.6,.1); N=30
    for k in range(9): z=.16+.145*k; r=float(np.interp(z,[.1,.45,1.15,1.5],[.95,1.40,1.54,1.50])); tubo([((r+.055*math.cos(N*a/2+math.pi*(k%2)))*math.cos(a),(r+.055*math.cos(N*a/2+math.pi*(k%2)))*math.sin(a),z) for a in np.linspace(0,2*math.pi,150)],[.085,.085],vi if k%2 else vj,seg=8,n=300)
    tubo([(1.56*math.cos(a),1.56*math.sin(a),1.46) for a in np.linspace(0,2*math.pi,50)],[.11,.11],vj,seg=10,n=100); 
    for s in (-1,1): tubo([(s*1.52,-.35,1.42),(s*1.80,-.35,1.80),(s*1.86,0,1.90),(s*1.80,.35,1.80),(s*1.52,.35,1.42)],[.085,.085],vi,seg=12)
    torno2([(.24,3.50),(.23,3.82),(.02,3.84)],MAD('#D9A060'),n=12); T=Tela(512,300,'#FFF6E0',(0,1.7),(0,1)); T.curva([(.06,.06),(1.64,.06)],'#B8262E',.03); T.curva([(.06,.94),(1.64,.94)],'#B8262E',.03); escreve(T,'TINTO',.85,.60,.36,'#B8262E'); escreve(T,'DA QUINTA',.85,.26,.17,'#4A3A44')
    vs=[];uv=[]; n=20
    for j in range(5):
        for i in range(n+1): a=math.radians(-32+64*i/n); z=1.72+.50*j/4; r=float(np.interp(z,[1.15,1.85,2.40],[1.50,1.33,.84]))+.02; vs.append((r*math.sin(a),-r*math.cos(a),z)); uv.append((i/n,j/4))
    malha('rot',vs,grelha(n+1,5),m_('rot','#FFF6E0',.6,.1,tex=T.arr()),uv); roseta((.95,-1.42,.70),.50,(-6,0,10))
def ventoinha():
    az=plast('vent','#38BFC4'); torno2([(.02,0),(1.05,0),(1.14,.10),(1.05,.24),(.55,.34),(.24,.42),(.02,.44)],az,n=40); tubo([(0,.10,.36),(0,.16,1.45)],[.17,.13],az,seg=22); [elips((-.36+.36*k,-.82,.26),(.12,.10,.08),plast('b'+c,c),nu=16,nv=10) for k,c in enumerate(('#F0432F','#FFFFFF','#FFC93A'))]
    def cab():
        elips((0,.45,0),(.46,.52,.46),az); a=m_('pas','#FFE07A',.25,.7)
        for k in range(4): b=k*math.pi/2+.35; d=V(math.sin(b),0,math.cos(b)); q_=V(math.cos(b),0,-math.sin(b)); tubo([d*.10,d*.42+q_*.10+V(0,-.10,0),d*.80+q_*.16+V(0,-.16,0),d*1.08+q_*.06+V(0,-.10,0)],[.14,.36,.44,.12],a,seg=24,achata=.10,cima=(q_[0]*.42,1,q_[2]*.42))
        elips((0,-.12,0),(.20,.16,.20),O_()); g=ACO()
        for R,y in ((1.42,.0),(1.05,-.30),(.62,-.42),(1.05,.28)): tubo([(R*math.sin(t),y,R*math.cos(t)) for t in np.linspace(0,2*math.pi,60)],[.045 if R>1.4 else .024]*2,g,seg=10,n=120)
        for k in range(24): b=2*math.pi*k/24; s,c=math.sin(b),math.cos(b); tubo([(.20*s,-.46,.20*c),(.62*s,-.42,.62*c),(1.05*s,-.30,1.05*c),(1.34*s,-.12,1.34*c),(1.42*s,0,1.42*c)],[.018,.018],g,seg=6,n=20)
        elips((0,-.47,0),(.25,.08,.25),az)
    grupo(cab,1,(-6,0,0),(0,0,2.62)); roseta((.0,-1.12,.72),.46,(-12,0,0))
def panela():
    a=m_('inox','#F1F3FC',.20,.7,metal=.5); pt=m_('cabo','#2B2838',.35,.7); torno2([(.02,.05),(1.35,.05),(1.55,.20),(1.58,1.55),(1.66,1.60),(1.66,1.72)],a,n=50); torno2([(1.70,1.70),(1.70,1.84),(1.45,1.98),(.9,2.12),(.02,2.16)],a,n=40); torno2([(1.59,1.20),(1.62,1.24),(1.59,1.28)],plast('risca','#F0432F'),n=8)
    for z,m in ((1.80,pt),(1.42,pt)): tubo([(1.55,-.25 if z>1.5 else -.22,z),(2.2,-.40,z+.03),(3.0,-.58,z+.05)],[.17,.20,.17],m,seg=20,achata=.75,cima=(0,0,1))
    tubo([(-1.58,-.32,1.40),(-1.98,-.32,1.42),(-1.98,.32,1.42),(-1.58,.32,1.40)],[.11,.11],pt,seg=14); caixa(.30,1.0,.16,(0,0,2.22),pt,.06); caixa(2.6,.26,.12,(0,0,2.20),a,.05)
    torno2([(.17,2.24),(.17,2.44),(.24,2.46),(.24,2.72),(.14,2.80),(.02,2.81)],plast('valv','#F0432F'),n=20,c=(.0,-.02)); f=m_('fumo','#D9DEF8',.7,0); [tubo([(x,-.1,2.92),(x+.16,-.1,3.18),(x-.12,-.1,3.52),(x+.10,-.1,3.88)],[.05,.13,.11,.02],f,seg=14) for x in (-.42,.02,.46)]; roseta((-.35,-1.62,.78),.56,(-4,0,0))
# ---------- 3.º lugar ----------
def peixinho():
    def pei():
        o=m_('px','#FF7A0E',.25,.8,emi='#FF6A00',forca=.22); o2=m_('px2','#FFA62E',.3,.5,emi='#FF9010',forca=.2); tubo([(-.62,0,0),(-.35,0,.02),(.05,0,.04),(.42,0,.02),(.62,0,-.02)],[.10,.28,.42,.36,.12],o,seg=32,n=40,achata=.72,cima=(0,1,0)); elips((.10,-.20,-.10),(.34,.14,.20),o2)
        for s in (-1,1): tubo([(-.55,0,.02),(-.85,.0,s*.20),(-1.18,-.04,s*.46)],[.09,.20,.05],o2,seg=18,achata=.22,cima=(0,1,0))
        tubo([(-.20,0,.36),(.0,0,.60),(-.28,0,.72)],[.14,.14,.03],o2,seg=16,achata=.25,cima=(0,1,0)); tubo([(.05,-.28,-.08),(-.12,-.44,-.20),(-.32,-.46,-.24)],[.10,.12,.03],o2,seg=14,achata=.3,cima=(0,1,0)); elips((.42,-.25,.12),(.12,.07,.13),m_('olho','#FFFFFF',.1,1),nu=20,nv=12); elips((.45,-.31,.12),(.062,.035,.07),m_('pupila','#120F28',.06,1),nu=16,nv=10); tubo([(.58,-.16,-.10),(.52,-.22,-.16),(.44,-.25,-.16)],[.02,.025,.015],m_('bocap','#A3401A',.5),seg=8)
    ag=m_('agua','#4FC0F5',.06,1); p=ag.node_tree.nodes['Principled BSDF']; p.inputs['Alpha'].default_value=.62; sc=m_('saco','#DDF3FF',.05,1); p=sc.node_tree.nodes['Principled BSDF']; p.inputs['Alpha'].default_value=.26
    torno2([(.02,.02),(.85,.08),(1.22,.45),(1.36,1.05),(1.28,1.62),(1.20,1.80),(.02,1.82)],ag,n=50,sy=.72); torno2([(.02,-.04),(.90,.02),(1.30,.42),(1.45,1.05),(1.36,1.70),(1.05,2.35),(.50,2.90),(.16,3.14)],sc,n=60,sy=.74); 
    rng=random.Random(3); m=m_('dobra','#EAF8FF',.2,.6); fd=lambda a,k: (.10+.62*(k/6)**.8)*(1+.16*math.cos(7*a))
    vs=[]; n=70
    for k in range(7):
        for i in range(n): a=2*math.pi*i/n; r=fd(a,k); vs.append((r*math.cos(a),r*.6*math.sin(a),3.16+.62*k/6+.05*math.cos(7*a)*k/6))
    s2=m_('saco2','#E4F6FF',.1,.9); s2.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.75; malha('folho',vs,grelha(n,7,True),s2)
    fi=pano('fitap','#F0432F'); tubo([(.17*math.cos(a),.15*math.sin(a),3.14) for a in np.linspace(0,2*math.pi,24)],[.075,.075],fi,seg=12,n=40); [tubo([(0,-.16,3.14),(s*.36,-.30,3.34),(s*.62,-.28,3.14),(s*.34,-.28,2.98),(0,-.18,3.12)],[.06,.13,.15,.13,.06],fi,seg=14,achata=.45,cima=(0,1,0)) for s in (-1,1)]
    grupo(pei,1.30,(0,0,-10),(.06,-1.42,.98)); bo=m_('bolha','#FFFFFF',.05,1); bo.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.6; [elips(q_,(r,r,r),bo,nu=16,nv=12) for q_,r in (((1.0,-1.2,1.30),.09),((.86,-1.2,1.56),.06),((1.02,-1.1,1.72),.045))]; 
    [tubo([(x,-.80*math.sqrt(max(0,1-(x/1.45)**2))*1.32,z) for x,z in L],[.02,.045,.02],m_('brilho','#FFFFFF',.1,.4,emi='#FFFFFF',forca=.5),seg=8) for L in ([(-1.02,.70),(-1.10,1.10),(-1.0,1.55)],[(-.86,1.90),(-.74,2.14)])]; roseta((.95,-.95,.42),.44,(-10,0,8))
def manjerico():
    bt=m_('barro','#D9703C',.6,.15); torno2([(.02,0),(.78,0),(.84,.06),(1.06,1.0),(1.18,1.04),(1.20,1.30),(1.08,1.34),(1.0,1.22),(.02,1.20)],bt,n=50); torno2([(.90,.36),(.97,.40),(1.0,.62),(.95,.66)],pano('ftm','#F0432F'),n=10)
    rng=random.Random(11); g=[m_(f'mj{k}',c,.5,.2) for k,c in enumerate(('#3FA347','#57BC4E','#2F8A3C','#79CF5C'))]; elips((0,0,2.42),(1.30,1.25,1.22),g[2],nu=40,nv=26)
    N=620
    for i in range(N):
        z=1-2*(i+.5)/N; a=i*2.399963; r=math.sqrt(1-z*z); d=V(r*math.cos(a),r*math.sin(a),z)
        if d[1]>.45 or d[2]<-.86: continue
        p=V(0,0,2.42)+d*V(1.36,1.31,1.28)*rng.uniform(.97,1.07); elips(tuple(p),(rng.uniform(.09,.14),rng.uniform(.06,.09),rng.uniform(.10,.15)),g[rng.choice((0,1,1,3,0))],(rng.uniform(-.6,.6),rng.uniform(-.6,.6),a),nu=8,nv=6)
    cr=plast('cravo','#F0303A'); c=V(-.35,-.95,3.20); [elips(tuple(c+V(.24*math.cos(a)*k,-.06*(2-k),.24*math.sin(a)*k)),(.17,.11,.17),cr,(0,a,0),nu=12,nv=8) for k in (1,1.5) for a in np.linspace(0,2*math.pi,9)[:-1]]; elips(tuple(c+V(0,-.10,0)),(.20,.13,.20),cr)
    T=Tela(420,300,'#FFF8E6',(0,1.4),(0,1)); [T.curva([(.16,.80-.18*k),(1.22-.25*(k%2),.80-.18*k)],'#4A3A7A',.045) for k in range(4)]; T.coracao(1.18,.22,.11,'#F0303A')
    tubo([(.62,-.85,2.3),(.72,-1.10,3.55)],[.03,.03],MAD('#D9A060'),seg=8); placa_tex(1.30,.92,T,(1.32,-1.12,3.42),(0,-4,6),.03,lambda u,v:.10*math.sin(u*5),'quadra'); roseta((.0,-1.22,.52),.40,(-8,0,0))
def chinelos():
    def um():
        T=Tela(512,512,'#D8362E',(0,8),(0,8)); 
        for k in range(8): T.c.rectangle(k+.15,0,.34,8); T.enche('#2B3A8C',.62); T.c.rectangle(0,k+.15,8,.34); T.enche('#2B3A8C',.62); T.c.rectangle(k+.72,0,.06,8); T.enche('#FFE9B0'); T.c.rectangle(0,k+.72,8,.06); T.enche('#FFE9B0')
        xd=m_('xadrez','#D8362E',.85,0,tex=T.arr(),sheen=.4); so=m_('sola','#4A3A44',.7); pe=m_('pelo','#FFF3DC',.9,0,sheen=.7); L=[(-.42,-1.55),(-.62,-.9),(-.60,-.1),(-.46,.75),(-.44,1.25),(-.22,1.55),(.16,1.56),(.42,1.28),(.50,.7),(.56,-.1),(.60,-.95),(.36,-1.52),(0,-1.68)]
        forma([(a*1.06,b*1.04) for a,b in L],.07,.06,so,(0,0,.10),(1,0,0),(0,1,0)); forma(L,.05,.07,pe,(0,0,.27),(1,0,0),(0,1,0))
        n,k=36,18; vs=[];uv=[]
        for j in range(k+1):
            v=j/k; y=-1.72+1.75*v; w=.70*min(1,(.35+1.5*v)**.6)*(1 if v>.25 else .72+1.1*v); h=.30+.62*math.sin(min(1,.25+v*.85)*math.pi/2)*(1-.12*v)
            for i in range(n+1): a=math.pi*i/n; vs.append((-.01-w*math.cos(a),y+.0,.20+h*math.sin(a)**.75)); uv.append((i/n*1.0,v*.8))
        grossura(malha('peito',vs,grelha(n+1,k+1),xd,uv),.07); E1=[(-.01-.72*math.cos(a),.05,.20+.86*math.sin(a)**.75) for a in np.linspace(0,math.pi,30)]; tubo(E1,[.10,.10],pe,seg=14,n=50); rng=random.Random(5)
        for i in range(70): z=1-2*(i+.5)/70; a=i*2.4; r=math.sqrt(1-z*z); elips((-.01+.20*r*math.cos(a),-1.05+.20*r*math.sin(a),1.02+.20*z),(.075,.075,.075),plast('pomp','#FFC93A'),nu=8,nv=6)
    grupo(um,1,(0,0,16),(-.86,.1,0)); grupo(um,1,(0,0,-12),(.86,-.25,0)); roseta((1.55,-1.0,1.35),.46,(-30,0,0))
# ---------- consolação ----------
def rifa_branca():
    T=Tela(900,520,'#FFF8E6',(0,1.8),(0,1.04)); c=T.c; c.rectangle(.05,.05,1.70,.94); T.traco('#F0432F',.02); c.rectangle(0,0,.36,1.04); T.enche('#FFC21F'); [T.elipse(.36,.04+.12*k,.024,.024,'#C9A98A') for k in range(9)]
    escreve(T,'RIFA',1.06,.80,.20,'#F0432F'); escreve(T,'TENTA',1.06,.52,.15,'#4A3A7A'); escreve(T,'OUTRA VEZ',1.06,.30,.15,'#4A3A7A'); c.save(); c.translate(.18,.52); c.rotate(math.pi/2); escreve(T,'000',0,0,.20,'#7A3A10'); c.restore()
    placa_tex(3.9,2.25,T,(0,0,0),(-8,-10,8),.05,lambda u,v:.30*math.sin(u*math.pi*1.2+.2)+.10*math.sin(v*5),'bilhete')
def guardanapo():
    T=Tela(600,600,'#FFFDF6',(0,1),(0,1)); 
    for k in range(10): T.c.rectangle(k*.1,0,.05,.05); T.enche('#F0432F'); T.c.rectangle(k*.1+.05,.05,.05,.05); T.enche('#F0432F'); T.c.rectangle(0,k*.1+.05,.05,.05); T.enche('#F0432F'); T.c.rectangle(.05,k*.1,.05,.05); T.enche('#F0432F')
    for x,y,a,b,c in ((.60,.62,.17,.13,'#E8B04A'),(.63,.60,.12,.09,'#F2A51E'),(.34,.36,.07,.055,'#D98A3C'),(.80,.34,.05,.04,'#E8B04A'),(.44,.80,.035,.03,'#C9622F')): T.elipse(x,y,a,b,c,.4,.85)
    f=lambda u,v:.28*math.sin(u*7+v*3)*(.4+u*.6)+.18*math.sin(v*9-u*2)*(.3+.7*v)-.5*max(0,u+v-1.55)**1.5*2.2
    placa_tex(3.0,3.0,T,(0,0,.1),(-14,38,0),.03,f,'guard'); mi=m_('migalha','#D98C3C',.8); [elips(q_,(r,r*.8,r*.8),mi,nu=10,nv=8) for q_,r in (((1.25,-.7,-1.55),.13),((.80,-.8,-1.80),.09),((1.62,-.6,-1.30),.07),((-1.35,-.7,-1.62),.10))]
def sardinha_queimada():
    caixa(.01,.01,.01,(0,0,-9),ACO(),.001); pr=m_('prato','#F4F6FF',.18,.9); torno2([(.02,-.30),(1.2,-.30),(1.35,-.20),(2.15,.05),(2.20,.12),(2.10,.14),(1.38,-.08),(.02,-.12)],pr,n=50,sy=.72); torno2([(1.70,.045),(1.95,.115)],plast('azp','#3E74E8'),n=4,sy=.72)
    T=Tela(512,256,'#3A3038',(0,1),(0,1)); rng=random.Random(2); [T.elipse(rng.random(),rng.random(),rng.uniform(.02,.09),rng.uniform(.01,.05),rng.choice(('#1E181E','#5A4038','#2A2228','#6A3A22')),rng.random()*3,.75) for _ in range(150)]; [T.c.rectangle(0,.22+.16*k,1,.045) or T.enche('#0E0A10',.9) for k in range(5)]
    m=m_('queimada','#3A3038',.7,.15,tex=T.arr()); L=1.62; n=30; pts=[(L*(-1.0+1.9*i/(n-1)),0,.22+.16*math.sin(i/(n-1)*3.0)) for i in range(n)]; rs=[max(.03,.40*math.sin(math.pi*min(1,(.05+.90*i/(n-1))))**.62*(.72+.36*i/(n-1))) for i in range(n)]; tubo(pts,rs,m,seg=36,n=60,uvv=True)
    a=m_('barbq','#1E181E',.7,.1); forma([(0,-.08),(-.44,-.44),(-.54,-.36),(-.32,0),(-.54,.38),(-.44,.46),(0,.10)],.01,.03,a,(-1.55,0,.24),(1,0,0),(0,0,1)); forma([(-.22,0),(.02,.28),(.18,.25),(.22,0)],.008,.025,a,(-.05,0,.70),(1,0,0),(0,0,1)); w=br_(); [tubo([(1.12+s*.10,-.36,.36-.10),(1.12-s*.10,-.36,.36+.10)],[.026,.026],w,seg=8) for s in (-1,1)]
    f=m_('fumoq','#8F8AA8',.8,0); [tubo([(x,-.1,.85),(x+.18,-.1,1.16),(x-.14,-.1,1.55),(x+.10,-.1,2.0)],[.04,.12,.10,.02],f,seg=14) for x in (-.75,.0,.75)]
def balao_furado():
    b=m_('balao','#F0432F',.18,.9); elips((0,0,0),(1,.55,1),b,nu=60,nv=40,f=lambda d:(1.0+.12*math.sin(6*math.atan2(d[2],d[0])+1)*(1-abs(d[1]))+.05*math.sin(11*math.atan2(d[2],d[0])))*(1-.32*max(0,d[2])**2))
    for o in [bpy.context.scene.objects[-1]]: pass
    [tubo([(math.sin(a)*.28,-.52,math.cos(a)*.28-.05),(math.sin(a)*.60,-.46,math.cos(a)*.60),(math.sin(a+.1)*.86,-.30,math.cos(a+.1)*.86)],[.015,.05,.015],m_('ruga','#B8241C',.3,.6),seg=8) for a in (.4,1.5,2.5,3.7,4.6,5.6)]
    tubo([(0,-.02,-.95),(.03,-.02,-1.16)],[.12,.16],b,seg=18); tubo([(.03,-.04,-1.12),(.32,-.06,-1.45),(-.10,-.06,-1.80),(.30,-.06,-2.10),(.70,-.06,-2.05),(1.05,-.06,-2.22)],[.028,.028],m_('fio2','#FFF3DC',.6),seg=8)
    def penso():
        pe=m_('penso','#F2C08E',.6,.1); tubo([(-.44,0,0),(.44,0,0)],[.15,.15],pe,seg=20,achata=.22,cima=(0,1,0)); caixa(.30,.08,.24,(0,-.03,0),m_('gaze','#FFF3DC',.8),.03); [elips((s*.34+dx,-.045,dz),(.018,.01,.018),m_('fp','#C98A4B',.6),nu=8,nv=6) for s in (-1,1) for dx in (-.05,.05) for dz in (-.05,.05)]
    grupo(penso,1.05,(0,38,0),(.14,-.60,.16)); grupo(penso,1.05,(0,-38,0),(.14,-.66,.16)); [tubo([(.96+.10*k,-.2,.56+.16*k),(1.22+.13*k,-.2,.62+.20*k)],[.03,.02],m_('ar','#C9CEF2',.6),seg=8) for k in (0,1,2)]
def copo_vazio():
    vi=m_('copo','#EAF4FF',.08,1); vi.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.42; torno2([(.02,.05),(.78,.05),(.82,.10),(1.12,2.55),(1.20,2.60),(1.12,2.66)],vi,n=60); a=m_('nerv','#FFFFFF',.15,.8); a.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.55; [tubo([(r*math.cos(t),r*math.sin(t),z) for t in np.linspace(0,2*math.pi,50)],[.035,.035],a,seg=8,n=100) for r,z in ((.90,.62),(.94,.98),(1.13,2.60))]
    torno2([(.02,.10),(.78,.10),(.81,.26),(.02,.24)],m_('cerv','#F2A51E',.1,.9),n=14); es=m_('espuma','#FFF8E6',.8); rng=random.Random(9); [elips((.80*math.cos(t)*rng.uniform(.55,1),.80*math.sin(t)*rng.uniform(.55,1),.29),(rng.uniform(.08,.15),)*2+(.06,),es,nu=12,nv=8) for t in np.linspace(0,2*math.pi,22)]; [elips((r*math.sin(t),-r*math.cos(t),z),(rng.uniform(.05,.11),.03,rng.uniform(.05,.12)),es,nu=12,nv=8) for t,z,r in ((-.7,2.05,1.04),(-.45,2.18,1.055),(-.25,2.0,1.035),(.55,2.12,1.05),(.75,1.95,1.03),(.35,1.55,.99),(-.6,1.6,1.0))]
    st=plast('palha','#F0432F'); tubo([(-.35,.1,.25),(.35,.0,2.75),(.42,0,3.05),(.95,-.05,3.35)],[.075,.075],st,seg=16); [tubo([(.355+.02*k,0,2.80+.07*k),(.365+.02*k,0,2.83+.07*k)],[.09,.09],br_(),seg=14,n=3) for k in range(3)]
# ---------- títulos ----------
def fundo_t(cor,cor2):
    N=20; fo=m_('ftt',cor,.36,.35,sheen=.3); f2=m_('ftt2',cor2,.45,.25)
    for s in (-1,1): tubo([(s*.55,.12,-1.6),(s*.92,.10,-2.5),(s*1.08,.05,-3.35)],[.46,.50,.50],f2,achata=.10,cima=(0,1,0),seg=18,redondo=False)
    rev([(1.85+.75*k/9,.10-.012*k) for k in range(10)],fo,N*14,lambda a,k,r,h:(r+.18*abs(math.cos(N*a/2))*(k/9)**2,h+.085*math.cos(N*a)*min(1,k/4))); ou=m_('ourot','#FFC628',.22,.9); rev([(2.12,0),(2.14,.18),(2.06,.30),(1.92,.32),(1.80,.24),(1.76,0)],ou,96)
    rev([(1.80,.06),(0,.08)],m_('fdt','#2D2872',.5,.2),64); [elips((2.0*math.sin(a),-.30,2.0*math.cos(a)),(.06,.06,.06),br_(),nu=10,nv=8) for a in np.linspace(0,2*math.pi,25)[:-1]]
def forma3(pts,esp,m,p,b=.06):
    cu=bpy.data.curves.new('f3','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=esp; cu.bevel_depth=b; cu.bevel_resolution=4; s=cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
    for i,(a,c) in enumerate(pts): s.points[i].co=(a,c,0,1)
    o=bpy.data.objects.new('f3',cu); bpy.context.collection.objects.link(o); o.matrix_world=Matrix.Translation(Vector(p))@Matrix.Rotation(math.pi/2,4,'X'); cu.materials.append(m); return o
def t_rapido():
    fundo_t('#4C9DFF','#2F6FE0'); forma3([(.35,1.45),(-.85,-.12),(-.12,-.12),(-.42,-1.45),(.85,.28),(.10,.28)],.12,m_('raiot','#FFD23A',.2,.8,emi='#FFB800',forca=.25),(0,-.62,0)); [tubo([(-1.55+.12*k,-.5,.55-.42*k),(-.95+.05*k,-.5,.55-.42*k)],[.05,.05],br_(),seg=10) for k in range(3)]
def t_azarado():
    fundo_t('#8A5CF0','#6A3FD0'); n=m_('nuvem','#B9BFE0',.6,.1); [elips(p,r,n) for p,r in (((0,-.55,.45),(.85,.42,.62)),((-.72,-.50,.22),(.55,.36,.45)),((.72,-.50,.24),(.58,.36,.46)),((.25,-.55,.72),(.60,.38,.55)),((-.35,-.55,.70),(.50,.36,.46)))]
    pt=m_('pupila','#120F28',.06,1); [elips((s*.30,-1.0,.44),(.09,.05,.13),pt,nu=16,nv=10) for s in (-1,1)]; tubo([(-.20,-.98,.10),(0,-1.0,.20),(.20,-.98,.10)],[.035,.045,.035],pt,seg=10); [tubo([(s*.46,-.96,.72),(s*.20,-1.0,.64)],[.04,.03],pt,seg=8) for s in (-1,1)]
    g=m_('gota','#5CC8FF',.1,1); [grupo(lambda:torno2([(.01,.30),(.07,.16),(.13,0),(.10,-.12),(.01,-.16)],g,n=16),1.15,(0,12,0),(x,-.6,z)) for x,z in ((-.78,-.52),(-.28,-.82),(.26,-.52),(.74,-.86))]
def t_minijogos():
    fundo_t('#F0503E','#C8302A'); ou=m_('ourot','#FFC628',.22,.9)
    def cor_():
        pf=[]; N=5; vs=[]; n=100
        for k in range(8):
            for i in range(n): a=2*math.pi*i/n; pico=.55+.75*abs(math.cos(N*a/2+math.pi/2))**1.0*0+.75*(1-abs(((a*N/(2*math.pi)+.0)%1)*2-1))**1.1; z=pico*k/7; vs.append(((1.02+.16*z)*math.sin(a),-(1.02+.16*z)*.62*math.cos(a),z))
        grossura(malha('coroa',vs,grelha(n,8,True),ou),.09); torno2([(1.05,-.08),(1.12,0),(1.12,.22),(1.05,.30)],ou,n=16,sy=.62); G=['#F0303A','#3CC08E','#4C8DFF']
        for i in range(N): a=2*math.pi*(i+.5)/N; elips((1.23*math.sin(a),-1.23*.62*math.cos(a),1.36),(.13,.13,.13),plast('pg'+G[i%3],G[i%3]),nu=18,nv=12)
        for k,a in enumerate((-.9,-.45,0,.45,.9)): elips((1.14*math.sin(a),-1.14*.62*math.cos(a)-.02,.11),(.09,.05,.09),plast('pg'+G[k%3],G[k%3]),nu=16,nv=10)
        elips((0,0,.35),(.92,.55,.62),pano('vel','#C4202E'))
    grupo(cor_,1.08,(10,0,-6),(0,-1.0,-.62))
def t_queimado():
    fundo_t('#FF9440','#E86A1E'); [chama((x,y,-1.15),h,k) for k,(x,y,h) in enumerate(((-.75,-.25,1.55),(-.25,-.15,2.25),(.35,-.18,2.45),(.85,-.28,1.60)))]
    grupo(lambda:mao3('aberta','#3E82F0',L=1.0),1.10,(180,0,0),(.02,-1.0,-.35)); vm=m_('verm','#F0432F',.5,.2,emi='#F02010',forca=.2)
    for x,z in ((-.31,.72),(-.10,.92),(.13,.90),(.35,.70)): elips((x*1.10*1.35,-1.02,z*.92),(.12,.13,.15),vm,nu=16,nv=12)
def t_ladrao():
    fundo_t('#3CC08E','#23986A'); [grupo(lambda:(caixa(1.9,.05,1.0,(0,0,0),m_('nt'+c,c,.6,.1),.02),elips((0,-.04,0),(.26,.02,.26),br_()),caixa(1.7,.055,.8,(0,.0,0),m_('nt2','#8FE0A8',.6,.1),.01)),1,(0,a,0),(x,-.35-.08*k,z)) for k,(a,x,z,c) in enumerate(((-24,-.35,-.62,'#4FAE66'),(16,.40,-.70,'#5CC06E')))]
    pr=m_('masc','#F0432F',.3,.7); L=[(0,.16),(.35,.40),(.95,.48),(1.38,.30),(1.30,-.12),(.95,-.42),(.48,-.38),(.12,-.10),(0,-.02),(-.12,-.10),(-.48,-.38),(-.95,-.42),(-1.30,-.12),(-1.38,.30),(-.95,.48),(-.35,.40)]; from mathutils import Vector as VV
    S=suave([[a,b,0] for a,b in L+[L[0]]],90)[:-1]; forma3([(float(a),float(b)) for a,b,_ in S],.10,pr,(0,-.95,.42),.07)
    for s in (-1,1): elips((s*.68,-1.10,.42),(.34,.09,.23),m_('olho','#FFFFFF',.1,1),(0,-s*.12,0)); elips((s*.68+.10,-1.18,.42),(.13,.05,.16),m_('pupila','#120F28',.06,1),nu=20,nv=14); tubo([(s*1.36,-.92,.50),(s*1.62,-.8,.66),(s*1.72,-.75,.40)],[.09,.10,.05],pr,seg=12,achata=.5,cima=(0,1,0))
def t_reviravolta():
    fundo_t('#FFC21F','#E89A12'); g=m_('seta','#3CC04E',.22,.9); [caixa(.52,.36,h,(-1.02+.62*k,-.45,-1.05+h/2),plast('deg'+c,c),.05) for k,(h,c) in enumerate(((.45,'#4C8DFF'),(.85,'#8A5CF0'),(1.30,'#F0503E')))]
    tubo([(-1.32,-.95,-.42),(-.72,-.95,-.10),(-.12,-.95,-.02),(.45,-.95,.40),(.78,-.95,.86)],[.13,.15,.16,.17,.17],g,seg=22); forma3([(-.48,-.30),(.48,-.30),(0,.52)],.12,g,(.95,-.95,1.08),.06).matrix_world=Matrix.Translation(Vector((.94,-.95,1.05)))@Matrix.Rotation(math.radians(34),4,'Y')@Matrix.Rotation(math.pi/2,4,'X')
#            função, rotação z, elevação, alvo, escala orto
D={'presunto':(presunto,-12,12,(-.05,0,1.42),4.7),'televisao':(televisao,-22,9,(0,0,1.95),4.95),'bicicleta':(bicicleta,-16,8,(.05,0,1.72),5.3),
 'garrafao':(garrafao,-10,8,(0,0,1.86),4.85),'ventoinha':(ventoinha,-20,7,(.05,0,2.0),4.6),'panela':(panela,-6,14,(.55,0,1.85),5.3),
 'peixinho':(peixinho,0,7,(0,0,1.82),4.6),'manjerico':(manjerico,-8,9,(.22,0,1.86),4.85),'chinelos':(chinelos,-14,34,(.1,-.1,.55),4.3),
 'rifa-branca':(rifa_branca,-8,4,(0,0,0),4.3),'guardanapo':(guardanapo,0,4,(0,0,-.1),5.0),'sardinha-queimada':(sardinha_queimada,-6,26,(0,0,.62),4.9),'balao-furado':(balao_furado,-6,4,(.15,0,-.55),3.9),'copo-vazio':(copo_vazio,0,12,(.1,0,1.72),4.0)}
TT={'rapido':t_rapido,'azarado':t_azarado,'minijogos':t_minijogos,'queimado':t_queimado,'ladrao':t_ladrao,'reviravolta':t_reviravolta}
if __name__=='__main__':
    am,k=int(sys.argv[1]),float(sys.argv[2]); L=sys.argv[3:] or list(D)+['t-'+x for x in TT]
    for n in L:
        try:
            nova()
            if n.startswith('t-'): TT[n[2:]](); luz_em(); camara(5,40,(0,0,-.40),50,orto=6.6); tira(O2+f'p-{n}.png',round(600*k),round(600*k),am)
            else:
                f,rz,el,al,ot=D[n]; grupo(f,1,(0,0,rz),(0,0,0)); luz_p(al); camara(el,40,al,50,orto=ot); tira(O2+f'p-{n}.png',round(600*k),round(600*k),am)
        except Exception as e: print('ERRO',n,type(e).__name__,e)
