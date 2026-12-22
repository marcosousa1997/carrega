from cab import *
V,VE,AM,BR_,AZ,RO='#E8402F','#2FA35B','#FFC93A','#FFFFFF','#3F93EE','#FF62A5'
def base_o(c,pose='normal',expr='normal',**k): return {'pele':PELE[c],'pose':pose,'expr':expr,**k}
def caracois(m,limite,n,raio=(.27,.36),semente=7,alto=.05):
    random.seed(semente)
    for i in range(n):
        z=1-2*(i+.5)/n; a=i*2.39996; r=math.sqrt(1-z*z); d=np.array([r*math.sin(a),-r*math.cos(a),z])
        if d[2]>limite(d):
            k=random.uniform(*raio); f=random.uniform(0,6); g=random.choice((-1,1)); nn=Hp(d,.2)-Hp(d,0); nn/=np.linalg.norm(nn)
            elips(Hp(d,alto+random.uniform(-.03,.05)),(k,k*.82,k),m,nu=q(34,8),nv=q(20,6),normal=nn,f=lambda e,f=f,g=g:1+.055*math.sin(2*g*math.atan2(e[0],e[2])+7.5*math.acos(max(-1,min(1,-e[1])))+f))
# ---- texturas ----
def tx_colete(cor,motivo): return motivo
def motivo_colete(c1,c2=AM):
    def mt(T):
        for u,s in ((.105,1),(.895,-1)):
            T.flor(u,.26,.034,c1,ky=3.2,meio=AM); T.ramo([(u,.36),(u+s*.016,.55),(u-s*.004,.80)],.036,c2,ky=3.2); T.elipse(u-s*.03,.50,.008,.026,BR_); T.elipse(u+s*.045,.42,.008,.026,BR_)
        T.coracao(.5,.55,.05,c1,3.2,AM); T.ramo([(.42,.4),(.40,.6),(.43,.8)],.03,c2,ky=3.2); T.ramo([(.58,.4),(.60,.6),(.57,.8)],.03,c2,ky=3.2)
    return mt
def cor_colete(corc,cor2=AM):
    def mt(T):
        for u,s in ((.105,1),(.895,-1)): T.coracao(u,.60,.036,corc,3.0,AM); T.ramo([(u,.42),(u+s*.012,.30),(u-s*.01,.18)],.030,cor2,ky=3.2); T.ramo([(u,.76),(u+s*.01,.85),(u,.95)],.026,cor2,ky=3.2)
        T.coracao(.5,.55,.05,corc,3.2,AM)
    return mt
def tx_saia(cor,barra,flores,avental=None,meio=None,recorte=BR_):
    T=Tela(2048,512,cor); ky=4.9
    if meio: meio(T,ky)
    T.onda(.27,22,.05,recorte,.215); T.onda(.262,22,.05,cor,.24) if False else None
    c=T.c; c.rectangle(0,0,1,.20); T.enche(barra); T.onda(.215,22,.045,recorte,.19)
    for i in range(22): T.elipse((i+.5)/22,.235,.0035,.0035*ky,cor)
    for i in range(12): T.flor((i+.5)/12,.085,.0125,flores[i%len(flores)],ky=ky,meio=V if flores[i%len(flores)]==AM else AM)
    if avental:
        c.rectangle(.385,.36,.23,.7); T.enche(avental); T.onda(.37,7,.05,avental,.30,.385,.615)
        T.coracao(.5,.60,.021,V,ky); T.flor(.5,.83,.012,V,ky=ky); T.flor(.462,.77,.011,AM,ky=ky,meio=V); T.flor(.538,.77,.011,AM,ky=ky,meio=V)
        for s in (-1,1): T.ramo([(.5+s*.016,.46),(.5+s*.045,.50),(.5+s*.068,.68)],.015,VE,ky=ky,bagas=V)
    return T.arr()
# ---- personagens ----
def azul(pose,expr):
    o=base_o('azul',pose,expr,punho_liso=True); cabeca(o); mod.PARTE='cabeca'; cb=m_('cabelo','#201D31',.4,.35); li=lambda d:.56-.68*ss(.60,.95,abs(d[0]))-1.0*ss(-.2,.5,d[1])
    caracois(cb,li,q(105,66)); casca(lambda d:.12*ss(0,.12,d[2]-li(d)-.02)-.05,cb)
    tronco(camisa()); gola(); calcoes('#2E7FE0'); pernas(o); colete(AZ,AM,motivo_colete('#F0533F')); faixa('#DB3A34'); bracos(o,pano('manga',BR_),pano('punho','#F1EEFF'))
def amarelo(pose,expr):
    o=base_o('amarelo',pose,expr,nariz='g',punho_liso=True); cabeca(o); mod.PARTE='cabeca'
    T=Tela(1024,256,'#EBC27A'); c=T.c
    for i in range(-12,50): T.curva([(i/40,0),(i/40+.16,1)],'#BE8A42',.0065); T.curva([(i/40,1),(i/40+.16,0)],'#BE8A42',.0065)
    p=m_('palha','#EBC27A',.7,.05,tex=T.arr()); g=[]
    g+=[torno2([(.02,4.99),(.62,4.98),(.93,4.88),(1.00,4.68),(1.04,4.36)],p,1,.95),torno2([(1.02,4.38),(1.40,4.30),(1.78,4.38),(1.86,4.41),(1.80,4.33),(1.40,4.23),(1.00,4.28)],p,1,.95),torno2([(1.03,4.36),(1.075,4.38),(1.05,4.62),(1.00,4.64)],pano('fita',AM),1,.95)]
    T=Tela(2048,512,AM); ky=3.3; T.curva([(.5,1),(.5,.72)],'#B9851C',.004); T.coracao(.5,.40,.024,V,ky); 
    for s in (-1,1): T.flor(.5+s*.03,.62,.015,V,ky=ky,meio=BR_); T.ramo([(.5+s*.02,.24),(.5+s*.05,.30),(.5+s*.066,.52)],.02,VE,ky=ky)
    tronco(T.arr(),AM); gola('#FFD55A'); calcoes('#F5BC25'); pernas(o); colete('#262238','#3B3654',lambda T:None,ab=40,ponta=False); faixa('#1E1A33',ponta=0,alt=.36,z=1.2); bracos(o,pano('manga',AM),pano('punho','#FFD55A'))
def laranja(pose,expr):
    o=base_o('laranja',pose,expr,pestanas=1,orelhas=0); cabeca(o); mod.PARTE='cabeca'; cb=m_('cabelo','#3B241C',.45,.35); LA='#F47A20'
    ab=lambda d:(abs(d[0])/.80)**2.2+(abs(d[2]+.10)/.80)**2.2 if d[1]<.1 else 9
    casca(lambda d:-.05+(.12+.014*math.sin(30*math.atan2(abs(d[0]),d[2]+.5))-.07*math.exp(-(d[0]/.035)**2))*ss(-.02,.10,d[2]-(.40+.24*max(0,1-abs(d[0])/.5)-.60*ss(.52,.80,abs(d[0]))))*ss(.35,.1,d[1]),cb,nu=q(200,40),nv=q(120,28))
    T=Tela(1024,1024,LA,(-2,2),(-2,2)); T.coracao(0,1.17,.20,V,.95,AM)
    for s in (-1,1):
        T.ramo([(s*.24,1.12),(s*.45,1.16),(s*.62,1.02)],.15,VE); T.flor(s*.80,1.0,.12,BR_,meio=V); T.coracao(s*1.22,.34,.13,V,1,AM); T.flor(s*1.08,.66,.10,BR_,meio=V); T.ramo([(s*1.25,.12),(s*1.22,-.10),(s*1.28,-.34)],.12,VE); T.flor(s*1.30,-.52,.09,BR_,meio=V)
    lc=pano('lenco',LA,T.arr()); casca(lambda d:-.05+(.18+.30*ss(.1,-.75,d[2])*ss(.45,.85,abs(d[0]))*ss(.45,-.2,d[1])+.06*ss(0,.8,d[1]))*ss(1.0,1.22,ab(d)),lc,nu=q(180,40),nv=q(130,28))
    l2=pano('lenco2',LA)
    elips((0,-.98,2.38),(.15,.13,.13),l2)
    for s in (-1,1): tubo([(s*.05,-.98,2.38),(s*.32,-1.0,2.42),(s*.50,-.96,2.28)],[.07,.17,.12],l2,achata=.6); tubo([(s*.04,-1.0,2.34),(s*.20,-1.04,2.12),(s*.26,-1.0,1.92)],[.07,.15,.05],l2,achata=.45)
    for s in (-1,1):
        for e in range(3):
            pt=[(s*(1.12+.06*math.sin(t*2.2))+.088*math.sin(t*9.4+e*2.094),-.46-.10*t+.065*math.sin(2*(t*9.4+e*2.094)),2.86-1.42*t) for t in np.linspace(0,1,q(26,9))]; tubo(pt,[.10,.118,.115,.09],cb,seg=q(16,6),n=q(70,14))
        laco((s*1.12,-.50,1.36),.16,l2); tubo([(s*1.12,-.46,1.32),(s*1.15,-.48,1.10),(s*1.08,-.46,.86)],[.09,.16,.02],cb)
    def meio(T,ky): T.coracao(.5,.62,.028,V,ky,AM); [ (T.ramo([(.5+s*.03,.40),(.5+s*.055,.5),(.5+s*.062,.72)],.017,VE,ky=ky),T.flor(.5+s*.03,.85,.012,BR_,ky=ky,meio=V),T.flor(.5+s*.085,.52,.012,BR_,ky=ky,meio=AM),T.coracao(.5+s*.16,.6,.018,V,ky,AM),T.ramo([(.5+s*.19,.4),(.5+s*.21,.55),(.5+s*.2,.75)],.015,VE,ky=ky)) for s in (-1,1)]
    saia(tx_saia(LA,'#1D1A2F',[AM,BR_,'#FF8A5C'],meio=meio,recorte='#FFE3A0'),LA); T=Tela(1024,512,BR_); c=T.c
    for a in ((.0,.40),(.60,1.0)): c.rectangle(a[0],0,a[1]-a[0],1); T.enche(LA)
    T.flor(.5,.80,.022,V,ky=3.3); T.elipse(.47,.68,.008,.026,AM); T.elipse(.53,.68,.008,.026,AM); tronco(T.arr()); faixa('#E36A12',z=1.62,alt=.16,ponta=0,r=.685); pernas(o,fivela=False)
    M=Tela(512,512,BR_); [M.flor(u,v,.075,LA,meio=V) for u in (.1,.35,.6,.85) for v in (.35,.62)]; bracos(o,pano('manga',BR_,M.arr()),pano('punho',BR_),balao=.05)
def laco(p,t,m,cima=0):
    p=np.asarray(p,float); elips(p,(t*.36,t*.34,t*.40),m,nu=q(18,8),nv=q(12,6))
    for s in (-1,1): tubo([p+np.array([s*t*.2,0,0]),p+np.array([s*t*.8,-.02,t*.25]),p+np.array([s*t*1.45,0,t*.1])],[t*.18,t*.55,t*.42],m,achata=.55,cima=(0,1,0),seg=q(20,8))
def lilas(pose,expr):
    o=base_o('lilas',pose,expr,pestanas=1); cabeca(o); mod.PARTE='cabeca'; cb=m_('cabelo','#4A2D22',.42,.4); ou=m_('ouro','#FFC23C',.2,.1,metal=1); LI='#A97BF0'
    hl=lambda d:.50+.20*(1-min(1,abs(d[0])/.62))-.62*ss(.66,.90,abs(d[0]))-1.0*ss(-.15,.4,d[1])
    casca(lambda d:-.05+(.17+.17*ss(.45,.95,abs(d[0]))*ss(.75,.3,d[2])+.014*math.sin(28*math.atan2(abs(d[0]),d[2]+.6))-.08*math.exp(-(d[0]/.03)**2))*ss(-.02,.16,d[2]-hl(d)),cb,nu=q(200,40),nv=q(130,28))
    elips((0,.08,5.12),(.50,.46,.40),cb,f=lambda d:1+.035*math.sin(9*math.atan2(d[0],d[1])+5*d[2])); torno2([(.52,4.78),(.58,4.84),(.50,4.92)],cb,c=(0,.08))
    n=q(23,11); 
    for i in range(n): a=math.radians(-62+124*i/(n-1)); h=.20+.16*math.cos(a*1.4); x=.74*math.sin(a); y=-.62*math.cos(a)-.02; elips((x,y,4.70+h*.5),(.05,.05,h*.55),ou,nu=q(12,6),nv=q(8,4)); elips((x,y-.03,4.72+h),(.055,.05,.055),ou,nu=q(12,6),nv=q(8,4))
    tubo([(.76*math.sin(math.radians(a)),-.66*math.cos(math.radians(a))-.02,4.70) for a in range(-66,67,12)],[.06,.06],ou,seg=q(12,6))
    for s in (-1,1):
        c0=np.array([s*1.42,-.28,2.72]); elips(c0+np.array([0,.05,.40]),(.075,.06,.075),ou,nu=q(14,6),nv=q(10,4))
        for r,ks in ((.13,6),(.0,1)):
            for k in range(ks): a=2*math.pi*k/ks; aro(c0+np.array([r*math.cos(a),0,r*1.35*math.sin(a)]),.07 if ks>1 else .075,.024,ou)
        for k in range(14): a=2*math.pi*k/14; elips(c0+np.array([.225*math.cos(a),0,.33*math.sin(a)]),(.045,.04,.045),ou,nu=q(12,6),nv=q(8,4))
    def meio(T,ky): T.coracao(.5,.42,.026,V,ky,AM); [ (T.ramo([(.5+s*.03,.34),(.5+s*.058,.38),(.5+s*.072,.56)],.017,VE,ky=ky),T.flor(.5+s*.10,.44,.013,AM,ky=ky,meio=V),T.flor(.5+s*.17,.42,.013,V,ky=ky),T.ramo([(.5+s*.2,.34),(.5+s*.23,.4),(.5+s*.24,.56)],.015,VE,ky=ky)) for s in (-1,1)]
    saia(tx_saia(LI,'#8658D6',[AM,'#FF7E6B'],meio=meio),LI,r=1.12); tronco(camisa(BR_,racha=False),BR_); pernas(o,fivela=False)
    mod.PARTE='tronco'; T=Tela(2048,512,'#B48AF5'); ky=4
    for s in (-1,1): T.flor(.5+s*.075,.52,.02,V,ky=ky,meio=AM); T.ramo([(.5+s*.04,.30),(.5+s*.06,.4),(.5+s*.04,.75)],.022,VE,ky=ky); T.ramo([(.5+s*.11,.45),(.5+s*.14,.5),(.5+s*.16,.7)],.022,VE,ky=ky); T.flor(.5+s*.18,.42,.018,AM,ky=ky,meio=V)
    fr=lambda a:1+.10*math.cos(3*a)*.0; v=lambda a:.52*ss(1.25,.0,abs(a)); N=q(96,28); M=q(16,6); vs=[];uv=[]
    for j in range(M):
        t=j/(M-1)
        for i in range(N+1): a=2*math.pi*(i/N-.5); z1=1.86-v(a)*1.05; r=.30+(.72-.10*v(a))*math.sin(t*1.45); vs.append((r*1.04*math.sin(a),-r*.92*math.cos(a)-(.10*t*v(a)),2.50+(z1-2.50)*t**1.25)); uv.append((i/N,1-t))
    sh=malha('xaile',vs,[f[::-1] for f in grelha(N+1,M)],pano('xaile','#B48AF5',T.arr()),uv); grossura(sh,.05); fm=pano('franja','#8E62DE')
    for i in range(0,N,q(2,2)): p=np.array(vs[(M-1)*(N+1)+i]); e=p*np.array([1.05,1.05,1]); e[2]-=.20; tubo([p,(p+e)/2,e],[.026,.030,.022],fm,n=q(5,2),seg=q(8,4))
    pc=np.array([0,-1.02,1.92]); [elips(pc+np.array([.11*math.cos(a),0,.11*math.sin(a)]),(.05,.05,.05),ou,nu=q(12,6),nv=q(8,4)) for a in np.arange(0,6.2,.785)]; elips(pc,(.07,.07,.07),ou)
    bracos(o,pano('manga',BR_),pano('punho',BR_),curta=False)
def aro(c,R,r,m,n=None):
    n=n or q(26,8); k=q(10,4); vs=[]
    for i in range(n):
        a=2*math.pi*i/n
        for j in range(k): b=2*math.pi*j/k; rr=R+r*math.cos(b); vs.append((c[0]+rr*math.cos(a),c[1]+r*math.sin(b),c[2]+rr*math.sin(a)))
    malha('aro',vs,[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)],m)
def rosa(pose,expr):
    o=base_o('rosa',pose,expr,pestanas=1); cabeca(o); mod.PARTE='cabeca'; cb=m_('cabelo','#5A3322',.42,.4); R2='#FF5DA2'
    hl=lambda d:.62+.22*(1-min(1,abs(d[0])/.18))*0-.0+ (.16 if abs(d[0])<.02 else .16*max(0,1-abs(d[0])/.5))-1.15*ss(.66,.90,abs(d[0]))-1.3*ss(-.15,.4,d[1])
    casca(lambda d:-.05+(.15+.015*math.sin(30*math.atan2(abs(d[0]),d[2]+.5))-.10*math.exp(-(d[0]/.035)**2))*ss(-.02,.12,d[2]-hl(d)),cb,nu=q(220,40),nv=q(130,28))
    fl=m_('petala',R2,.5,.2); f2=m_('petala2','#D81E6B',.5,.2); mi=m_('meio',AM,.5,.2); vf=m_('folha','#2FA35B',.5,.2); ft=pano('fita','#FF7DB4')
    for s in (-1,1):
        c0=np.array([s*1.24,-.62,4.28]); nn=np.array([s*.42,-.88,.20]); nn/=np.linalg.norm(nn); ux=np.cross(nn,(0,0,1)); ux/=np.linalg.norm(ux); uy=np.cross(ux,nn); P=lambda a,b,h=0:c0+ux*a+uy*b+nn*h
        for k in range(8): a=2*math.pi*k/8; elips(P(.29*math.cos(a),.29*math.sin(a),.02),(.175,.075,.175),fl,normal=nn,nu=q(20,8),nv=q(14,6))
        for k in range(8): a=2*math.pi*k/8+.39; elips(P(.14*math.cos(a),.14*math.sin(a),.075),(.085,.045,.085),f2,normal=nn,nu=q(14,6),nv=q(10,4))
        for k in range(6): a=2*math.pi*k/6; elips(P(.07*math.cos(a),.07*math.sin(a),.115),(.042,.03,.042),mi,normal=nn,nu=q(12,6),nv=q(8,4))
        for a in (1.05,1.65,-.35 if s<0 else 3.5): v=np.array([math.cos(a),math.sin(a)]); tubo([P(*(v*.34),-.05),P(*(v*.52),-.02),P(*(v*.74),-.06)],[.04,.13,.01],vf,achata=.35,cima=nn,seg=q(16,6))
        for dx,l in ((.0,1.0),(.16,.86)): tubo([(s*(1.30+dx),-.45,4.0),(s*(1.42+dx*1.4),-.42,3.7),(s*(1.36+dx*1.7),-.42,4.0-l*.9)],[.08,.13,.15],ft,achata=.22,cima=(0,1,0),redondo=False)
        laco((s*1.22,-.30,2.88),.17,fl); tubo([(s*1.28,-.24,2.92),(s*1.48,-.28,2.70),(s*1.60,-.32,2.42),(s*1.62,-.34,2.14),(s*1.56,-.34,1.88)],[.10,.25,.28,.20,.015],cb)
    saia(tx_saia(R2,'#2A2240',[AM,'#FF9AC4'],avental=BR_),R2,r=1.16); T=Tela(1024,512,R2); T.coracao(.5,.66,.024,'#C2185B',3.3); [T.ramo([(.5+s*.02,.60),(.5+s*.06,.66),(.5+s*.09,.80)],.022,AM,ky=3.3) for s in (-1,1)]; tronco(T.arr(),R2); pernas(o,fivela=False)
    mod.PARTE='tronco'; folho(np.array([0,-.02,2.40]),(0,0,1),.42,pano('gola',BR_)); M=Tela(512,512,R2); [M.flor(u,v,.085,AM,meio=V) for u in (.12,.38,.62,.88) for v in (.45,)]; bracos(o,pano('manga',R2,M.arr()),pano('punho',BR_),balao=.02,curta=True)
def turquesa(pose,expr):
    o=base_o('turquesa',pose,expr,pestanas=1,orelhas=0,boca_z=-.44); cabeca(o); mod.PARTE='cabeca'; cb=m_('cabelo','#292636',.38,.5); TU='#22B3BC'
    hl=lambda d:.50-.34*d[0]*(1 if d[0]>-.25 else -.55)-1.65*ss(.70,.86,abs(d[0]))-2.2*ss(-.35,.1,d[1])
    casca(lambda d:-.05+(.20+.34*ss(.05,-.72,d[2])*ss(-.98,-.70,d[2])*ss(.30,.8,math.hypot(d[0],max(0,d[1])))+.013*math.sin(34*math.atan2(d[0],-d[1]*.8+.2)))*ss(-.02,.16,d[2]-hl(d))*ss(-.99,-.86,d[2]),cb,nu=q(220,44),nv=q(140,30))
    saia(tx_saia(TU,'#1A97A2',[AM,'#FF8A5C',BR_],avental='#FFF8EA'),TU,r=1.10); T=Tela(1024,512,BR_); c=T.c; c.rectangle(0,0,.42,1); T.enche(TU); c.rectangle(.58,0,.42,1); T.enche(TU)
    for s in (-1,1): T.coracao(.5+s*.115,.62,.018,V,3.3,AM); T.ramo([(.5+s*.115,.76),(.5+s*.12,.82),(.5+s*.11,.92)],.016,AM,ky=3.3); T.curva([(.5+s*.08,0),(.5+s*.08,1)],'#137A84',.006)
    for z in (.45,.58,.71): T.curva([(.42,z),(.58,z+.09)],'#1D1A2F',.006); T.curva([(.58,z),(.42,z+.09)],'#1D1A2F',.006)
    tronco(T.arr()); pernas(o,fivela=False); mod.PARTE='tronco'; l=pano('lenco',TU); torno2([(.40,2.52),(.60,2.42),(.68,2.26),(.50,2.24)],l,1.08,.92,dobra=lambda a,t:1+.03*math.sin(7*a)); elips((0,-.72,2.28),(.12,.11,.11),l)
    for s in (-1,1): tubo([(s*.04,-.73,2.27),(s*.24,-.80,2.16),(s*.34,-.78,1.98)],[.06,.13,.04],l,achata=.5); tubo([(s*.05,-.72,2.30),(s*.30,-.72,2.40),(s*.46,-.62,2.38)],[.06,.12,.06],l,achata=.5)
    bracos(o,pano('manga',BR_),pano('punho',BR_),balao=.05)
def bigode(m,z,larg,gr,sobe=.02,o=0):
    for s in (-1,1): p=[frente(x*s,z+dz,h) for x,dz,h in ((.03,.0,.10),(.26*larg,-.035,.16),(.52*larg,-.02+sobe,.14),(.80*larg,.10+sobe,.05))]; tubo(p,[gr*.75,gr,gr*.7,.012],m,cima=(0,1,0),seg=q(22,8))
def verde(pose,expr):
    o=base_o('verde',pose,expr,nariz='m',boca_z=-.52,sobr3d=1,punho_liso=True); cabeca(o); mod.PARTE='cabeca'; br=m_('cabelo_b','#F4F2FF',.6,.1); G='#1F9A50'
    for s in (-1,1): dz=-.10 if expr=='triste' else .03; tubo([frente(s*.24,.60+dz*(1 if expr!='triste' else -.6),.03),frente(s*.50,.70+dz,.05),frente(s*.80,.52+dz*1.4,.03)],[.06,.10,.05],br,cima=(0,1,0),seg=q(18,8))
    bigode(br,-.30,.92,.17)
    caracois(br,lambda d:9 if abs(d[0])<.74 or d[2]>.50 or d[2]<-.06 or d[1]<-.52 else -9,q(120,60),(.23,.31),3,.02); casca(lambda d:-.05+.13*ss(.2,.35,d[1])*ss(-.45,-.3,d[2]),br)
    T=Tela(1024,1024,G,(-2,2),(-2,2)); T.coracao(0,1.10,.17,V,1,AM); [ (T.ramo([(s*.22,1.02),(s*.40,1.08),(s*.52,1.22)],.13,AM),T.flor(s*.72,.92,.10,V)) for s in (-1,1)]
    casca(lambda d:-.05+.17*ss(.50,.58,d[2]+.10*ss(-.2,.8,d[1])),pano('barrete',G,T.arr()),nu=q(150,36),nv=q(110,26)); gm=pano('barrete2',G); tubo([(-.06,.10,4.20),(.16,.10,4.60),(.78,.04,4.72),(1.36,-.08,4.30),(1.56,-.20,3.72)],[.98,.84,.50,.26,.09],gm,achata=.95,seg=q(40,12)); random.seed(2)
    for i in range(q(34,12)): z=1-2*(i+.5)/q(34,12); a=i*2.4; r=math.sqrt(1-z*z); elips((1.56+.15*r*math.cos(a),-.24+.15*r*math.sin(a),3.52+.15*z),(.085,.085,.085),m_('pompom','#2FBF6A',.8,0),nu=q(10,5),nv=q(8,4))
    tronco(camisa()); gola(); calcoes('#1F8F4B'); pernas(o); colete('#1F9A50',AM,cor_colete(V)); faixa('#DB3A34'); bracos(o,pano('manga',BR_),pano('punho','#F1EEFF'))
def vermelho(pose,expr):
    o=base_o('vermelho',pose,expr,nariz='m',boca_z=-.47,sobr='#1D1A2A',sobr_g=.12,dentes=expr in ('normal','feliz'),punho_liso=True); cabeca(o); mod.PARTE='cabeca'; cb=m_('cabelo','#322A35',.62,.12); C_='#F0604D'
    random.seed(5); fz=[(random.uniform(8,20),random.uniform(8,20),random.uniform(0,6)) for _ in range(5)]; ru=lambda d:sum(math.sin(a*d[0]+b*d[2]+c+3*d[1]) for a,b,c in fz)*.010
    boca=lambda d:math.hypot(d[0]/.40,(d[2]+.40)/.27) if d[1]<0 else 9
    casca(lambda d:-.05+(.13+1.5*ru(d)+.10*ss(-.5,-.95,d[2]))*max(ss(.0,.10,-.30-d[2]+.36*ss(.55,.85,abs(d[0]))+.9*ss(.88,.95,abs(d[0])))*ss(1.0,1.18,boca(d))*ss(.35,-.1,d[1]),ss(-.05,.25,d[1]+.35*0)*ss(-.72,-.55,d[2])),cb,nu=q(200,44),nv=q(150,32)); bigode(cb,-.27,.72,.125,.0)
    T=Tela(1024,1024,C_,(-2,2),(-2,2)); [ (T.coracao(s*.95,1.02,.12,V,1,AM),T.ramo([(s*.62,1.05),(s*.74,1.10),(s*.80,1.22)],.10,AM),T.ramo([(s*1.12,.95),(s*1.28,.98),(s*1.36,1.12)],.10,AM)) for s in (-1,1)]
    bo=pano('boina',C_,T.arr()); vs=[];uv=[]; nu,nv=q(110,28),q(40,12)
    for i,j,d in esf(nu,nv): p=np.array([d[0]*1.56,d[1]*1.42+.06,4.62+d[2]*(.46 if d[2]>0 else .28)]); p[2]+=.05*math.cos(8*math.atan2(d[0],-d[1]))*(1-abs(d[2]))*.4; vs.append(p); uv.append((.5+p[0]/4,.5+(p[2]-Z0)/4))
    malha('boina',vs,grelha(nu+1,nv+1),bo,uv); bp=pano('boina2','#DB4E3D'); tubo([(1.20*math.sin(math.radians(a)),-1.10*math.cos(math.radians(a)),4.34+.05*math.cos(math.radians(a))) for a in range(-180,181,15)],[.10,.10],bp,redondo=False,seg=q(16,8)); elips((0,.06,5.10),(.13,.13,.08),bp)
    malha_pala(bp); tronco(camisa('#FFFDF6')); gola('#FFFDF6'); calcoes('#2A2636',comp=.60,larg=.40,banda=False); pernas(o,z=.66); colete(C_,AM,cor_colete(V)); faixa('#EE5A48'); bracos(o,pano('manga','#FFFDF6'),pano('punho','#F4F0E6'))
def malha_pala(m):
    vs=[]; N=q(30,10)
    for j in range(q(8,4)):
        t=j/(q(8,4)-1)
        for i in range(N+1): a=math.radians(-58+116*i/N); r=1.10+.42*t*math.cos(a*1.45); vs.append((r*1.08*math.sin(a),-r*.99*math.cos(a),4.32-.16*t*t+.02))
    grossura(malha('pala',vs,[f[::-1] for f in grelha(N+1,q(8,4))],m),.07)
F=dict(azul=azul,amarelo=amarelo,laranja=laranja,lilas=lilas,rosa=rosa,turquesa=turquesa,verde=verde,vermelho=vermelho)
def faz(c,pose='normal',expr='normal'): limpa_cena(); F[c](pose,expr); cena_luz()
if __name__=='__main__':
    for x in sys.argv[3:]:
        c,pose,expr=(x.split('-')+['normal','normal'])[:3]; h=int(sys.argv[2]); faz(c,pose,expr); camara(3,26,(0,0,2.72),152); tira(f'/home/claude/render/out/t_{x}.png',int(h*.76),h,int(sys.argv[1])); print(c,sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'),'faces')
