from mod import *
import mod
PELE={'azul':'#F2AE86','amarelo':'#F4B48E','laranja':'#EFA981','lilas':'#EFA981','rosa':'#F0AB84','turquesa':'#F8C6A6','verde':'#F4B592','vermelho':'#EFAE8A'}
NOITE='#17142F'; Z0=3.55; A,B,C=1.28,1.12,1.2; PW=2.35
def Hp(d,o=0):
    x,y,z=d; k=(abs(x)**PW+abs(y)**PW+abs(z)**PW)**(-1/PW); p=np.array([x*k*A*(1+.10*max(0,-z)*(1.1-abs(z))),y*k*B,Z0+z*k*C]); n=np.array([x/A,y/B,z/C]); return p+n/np.linalg.norm(n)*o
def frente(x,z,o=0):
    zz=(z)/C; y=-B*max(0,1-abs(x/A)**PW-abs(zz)**PW)**(1/PW); return np.array([x,y-o,Z0+z])
def normalf(x,z): e=.02; a=frente(x+e,z)-frente(x-e,z); b=frente(x,z+e)-frente(x,z-e); n=np.cross(a,b); return n/np.linalg.norm(n)
def esf(nu,nv): return [(i,j,np.array([math.sin(math.pi*j/nv)*math.sin(2*math.pi*i/nu),-math.sin(math.pi*j/nv)*math.cos(2*math.pi*i/nu),math.cos(math.pi*j/nv)])) for j in range(nv+1) for i in range(nu+1)]
def casca(f,m,nu=None,nv=None,nome='casca',lim=-.05):
    # camada sobre a cabeça: f(direção)->altura; onde é negativa some-se para dentro
    nu=nu or q(128,32); nv=nv or q(88,22); vs=[];t=[];uv=[]
    if not mod.Q: nu,nv=round(nu*.8),round(nv*.78)
    for i,j,d in esf(nu,nv): h=f(d); p=Hp(d,max(h,lim)); vs.append(p); uv.append((.5+p[0]/4,.5+(p[2]-Z0)/4)); t.append(h)
    fs=[a for a in grelha(nu+1,nv+1) if max(t[k] for k in a)>-.03]; return malha(nome,vs,fs,m,uv)
ss=lambda a,b,x: (lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
def rosto(o):
    T=Tela(1024,1024,o['pele'],(-1.5,1.5),(-1.5,1.5)); c=T.c; ex=o['expr']; p=o['pele']
    # sombra quente por baixo e luz na testa
    for k in range(12): T.elipse(0,-1.55,1.5-k*.03,.75-k*.03,'#E08A62',al=.018)
    for s in (-1,1):
        for k in range(8): T.elipse(s*.82,-.38,.265+.03*(7-k)/7,.255+.03*(7-k)/7,o.get('bochecha','#EE5148'),al=.12)
        T.elipse(s*.82,-.38,.255,.245,o.get('bochecha','#EE5148')); T.elipse(s*.82-.07,-.28,.066,.04,'#FFFFFF',rot=.5,al=.85)
        # olhos: contorno pintado, o resto é relevo
        if ex=='feliz': T.curva([(s*.50-.24,.03),(s*.50-.12,.22),(s*.50+.12,.22),(s*.50+.24,.03)],NOITE,.085)
        else:
            T.elipse(s*.50,.12,.285,.345,NOITE)
            if o.get('pestanas'):
                for a,l in ((.66,.13),(.34,.125),(.04,.10)): x=s*(.50+.28*math.cos(a)); z=.12+.34*math.sin(a); T.curva([(x,z),(x+s*l*math.cos(a+.2),z+l*math.sin(a+.35))],NOITE,.05)
        sb=o.get('sobr',NOITE); g=o.get('sobr_g',.075); dz={'triste':0,'susto':.13}.get(ex,.03)
        if not o.get('sobr3d'):
            if ex=='triste': T.curva([(s*.26,.72),(s*.48,.66),(s*.76,.48)],sb,g)
            else: T.curva([(s*.27,.57+dz),(s*.49,.665+dz),(s*.77,.54+dz)],sb,g)
    z=o.get('boca_z',-.42)
    if ex=='triste':
        T.curva([(-.30,z-.20),(0,z-.02),(.30,z-.20)],NOITE,.065); T.poli([(.86,.0),(.97,-.20),(.86,-.30),(.75,-.20)],'#7CC4FF')
    elif ex=='susto': T.elipse(0,z-.16,.20,.25,'#5B1020'); T.elipse(0,z-.30,.14,.11,'#FF6B5E')
    else:
        g=1.18 if ex=='feliz' else 1
        def boca(e): c.move_to(-.36*g-e,z+.02+e*.6); c.curve_to(-.2*g,z-.09+e*.4,.2*g,z-.09+e*.4,.36*g+e,z+.02+e*.6); c.curve_to(.34*g+e,z-.42*g-e,.12*g,z-.52*g-e,0,z-.52*g-e); c.curve_to(-.12*g,z-.52*g-e,-.34*g-e,z-.42*g-e,-.36*g-e,z+.02+e*.6); c.close_path()
        boca(.035); T.enche(NOITE); boca(0); c.clip_preserve(); T.enche('#5B1020'); T.elipse(-.10,z-.50*g,.17,.21,'#FF6B5E'); T.elipse(.10,z-.50*g,.17,.21,'#FF6B5E')
        if o.get('dentes'): c.rectangle(-.4,z-.17,.8,.2); T.enche('#FFFFFF')
        c.reset_clip(); T.curva([(-.47*g,z+.10),(-.36*g,z+.02),(-.2*g,z-.04),(0,z-.065),(.2*g,z-.04),(.36*g,z+.02),(.47*g,z+.10)],NOITE,.055); T.curva([(-.13,z-.68*g),(0,z-.73*g),(.13,z-.68*g)],'#A8502F',.04)
    return T.arr()
def cabeca(o):
    mod.PARTE='cabeca'; pele=m_('pele',o['pele'],.42,.18,.12); face=m_('face',o['pele'],.40,.22,.10,tex=rosto(o)); nu,nv=q(112,40),q(80,28); vs=[];uv=[]
    for i,j,d in esf(nu,nv): p=Hp(d); vs.append(p); uv.append((.5+p[0]/3,.5+(p[2]-Z0)/3))
    fs=grelha(nu+1,nv+1); vv=np.array(vs); fr=[f for f in fs if vv[list(f),1].mean()<-.12]; tr=[f for f in fs if vv[list(f),1].mean()>=-.12]; malha('face',vs,fr,face,uv); malha('nuca',vs,tr,pele)
    if o.get('orelhas',1):
        for s in (-1,1): elips((s*1.30,.05,Z0-.08),(.17,.13,.27),pele,(0,s*.12,s*-.35)); elips((s*1.36,-.05,Z0-.08),(.09,.06,.16),m_('orelha','#D07E58',.5,.1),(0,s*.12,s*-.35),q(20,8),q(12,6))
    if o['expr']!='feliz':
        br=m_('olho','#FFFFFF',.12,1); pr=m_('pupila','#120F28',.06,1); al=m_('luz','#FFFFFF',.1,.5,emi='#FFFFFF',forca=1.2); ab=.8 if o['expr']=='triste' else 1; ol={'triste':-.06,'susto':.02}.get(o['expr'],0)
        for s in (-1,1):
            n=normalf(s*.50,.12); c=frente(s*.50,.12+ol); elips(c-n*.02,(.245,.115,.305*ab),br,normal=n); cp=frente(s*.50-s*.045,.10+ol)+n*.055; elips(cp,(.165,.075,.222*ab*(.8 if o['expr']=='susto' else 1)),pr,normal=n)
            elips(cp+n*.062+np.array([.05,0,.085]),(.058,.03,.066),al,normal=n,nu=q(16,8),nv=q(10,6)); elips(cp+n*.066+np.array([-.055,0,-.085]),(.028,.018,.032),al,normal=n,nu=q(12,6),nv=q(8,4))
    k=o.get('nariz','p'); cn=m_('nariz','#E8604A',.3,.5,.1) if k=='g' else pele; r={'p':(.12,.13,.10),'m':(.15,.18,.13),'g':(.27,.26,.22)}[k]; zz={'p':-.17,'m':-.15,'g':-.15}[k]; elips(frente(0,zz)-np.array([0,.05,0]),r,cn)
    if k!='g': elips(frente(0,zz+.17)+np.array([0,.03,0]),(.055,.07,.2),pele)
def mao(p,dir_,m,s):
    p=np.asarray(p,float); d=np.asarray(dir_,float); d/=np.linalg.norm(d); lado=np.cross(d,(0,1,0)); lado/=np.linalg.norm(lado); elips(p+d*.06,(.155,.115,.165),m)
    for k in (-1,0,1): b=p+d*.14+lado*k*.085; tubo([b,b+d*.13+lado*k*.045],[.06,.052],m,n=q(6,3),seg=q(14,6))
    b=p+d*.02-lado*s*.13; tubo([b,b+d*.07-lado*s*.10+np.array([0,-.04,0])],[.06,.05],m,n=q(6,3),seg=q(14,6))
BR={'normal':([.62,0,2.18],[.93,-.02,1.86],[1.10,-.10,1.52]),'feliz':([.62,0,2.18],[1.10,-.12,2.28],[1.46,-.22,2.72]),'triste':([.60,0,2.16],[.80,-.03,1.80],[.84,-.14,1.42]),'susto':([.62,0,2.18],[1.06,-.18,2.10],[1.20,-.42,2.50])}
def bracos(o,manga,punho,balao=0,curta=False):
    pele=m_('pele',o['pele'],.42,.18,.12)
    for s,nm in ((-1,'bracoE'),(1,'bracoD')):
        mod.PARTE=nm; S,E,M=[np.array([v[0]*s,v[1],v[2]]) for v in BR[o['pose'] if not isinstance(o['pose'],tuple) else o['pose'][0 if s<0 else 1]]]; d=(M-E)/np.linalg.norm(M-E)
        if curta: tubo([S,(S+E)/2,E*.8+S*.2],[.2,.33+balao,.24],manga); X=E*.8+S*.2; dd=(E-S)/np.linalg.norm(E-S); folho(X+dd*.06,dd,.25,punho); tubo([X,E,M],[.15,.145,.12],pele)
        else: tubo([S,(S+E)/2,E,M-d*.06],[.2,.27+balao*.6,.29+balao,.19],manga); folho(M-d*.02,d,.20,punho,liso=o.get('punho_liso'))
        mao(M+d*.09,d,pele,s)
def folho(c,d,r,m,liso=False):
    # punho: aro liso ou folho recortado
    d=np.asarray(d,float); x=np.cross(d,(0,1,.2)); x/=np.linalg.norm(x); y=np.cross(d,x); n=q(48,14); vs=[]
    pf=[(.8,-.07),(1.04,-.05),(1.08,.02),(.95,.07),(.6,.06)] if liso else [(.7,-.08),(1.02,-.05),(1.28,.05),(1.22,.10),(.7,.04)]
    for k,(a,h) in enumerate(pf):
        for i in range(n): t=2*math.pi*i/n; w=1 if liso else 1+(.09*math.cos(9*t) if k in (2,3) else 0); vs.append(c+(x*math.cos(t)+y*math.sin(t))*r*a*w+d*h)
    malha('folho',vs,grelha(n,len(pf),True),m)
def pernas(o,meia='#FFFFFF',sap='#1B1830',fivela=True,z=.78):
    for s,nm in ((-1,'pernaE'),(1,'pernaD')):
        mod.PARTE=nm; tubo([(s*.36,0,z),(s*.37,0,.45),(s*.38,0,.2)],[.19,.18,.165],pano('meia',meia)); p=plast('sapato',sap); a=s*.22; dx,dy=math.sin(a),-math.cos(a)
        elips((s*.38+dx*.17,dy*.17,.15),(.225,.40,.20),p,(0,0,a),f=lambda d:1 if d[2]>-.45 else .45/abs(d[2])); elips((s*.38,.12,.13),(.19,.2,.21),p,f=lambda d:1 if d[2]>-.55 else .55/abs(d[2]))
        if fivela: ou=m_('ouro','#FFC54A',.2,0,metal=1); cx,cy=s*.38+dx*.22,dy*.22; tubo([(cx-.1*math.cos(a),cy-.1*math.sin(a),.30),(cx,cy-.02,.35),(cx+.1*math.cos(a),cy+.1*math.sin(a),.30)],[.035,.045,.035],ou,n=q(8,3),seg=q(10,5))
def calcoes(cor,comp=.70,larg=.43,banda=True):
    for s,nm in ((-1,'pernaE'),(1,'pernaD')): mod.PARTE=nm; tubo([(s*.30,0,1.42),(s*.36,0,1.08),(s*.37,0,comp+.06)],[.40,larg,.30 if banda else .27],pano('calca',cor),achata=.92,cima=(0,1,0)); banda and torno2([(.27,comp),(.285,comp+.04),(.285,comp+.12),(.26,comp+.15)],pano('banda',cor),c=(s*.37,0))
TR=[(.05,1.15),(.62,1.18),(.71,1.42),(.69,1.75),(.63,2.08),(.50,2.34),(.26,2.46)]
def tronco(tex,cor='#FFFFFF'): mod.PARTE='tronco'; return torno2(TR,pano('camisa',cor,tex),1,.80)
def camisa(cor='#FFFFFF',bot='#E0362F',racha=True):
    T=Tela(1024,512,cor)
    if racha: T.curva([(.5,1),(.5,.45)],'#C9C6DE',.004)
    for z in (.52,.64,.76):
        for s in (-1,1): T.elipse(.5+s*.018,z,.0085,.02,bot)
    return T.arr()
def gola(cor='#FFFFFF'):
    m=pano('gola',cor); mod.PARTE='tronco'
    for s in (-1,1): vs=[(s*.02,-.50,2.30),(s*.40,-.40,2.44),(s*.36,-.60,2.14),(s*.17,-.66,2.06)]; o=malha('gola',vs,[(0,1,2,3)] if s>0 else [(3,2,1,0)],m,liso=False); grossura(o,.05)
def colete(cor,borda,motivo,ab=30,ponta=True):
    mod.PARTE='tronco'; T=Tela(1024,512,cor); 
    for u,s in ((.0,1),(1.,-1)): T.curva([(u+s*.012,0),(u+s*.012,1)],borda,.014); 
    T.curva([(0,.03),(1,.03)],borda,.03); motivo(T); L=360-2*ab
    pf=[(.73,1.22 if ponta else 1.3),(.765,1.45),(.745,1.78),(.685,2.10),(.55,2.35)]; o=torno2(pf,pano('colete',cor,T.arr()),1,.82,arco=(ab,360-ab)); 
    me=o.data
    if ponta:
        for v in me.vertices:
            a=abs(math.degrees(math.atan2(v.co.x,-v.co.y)));
            if v.co.z<1.75: v.co.z-=.17*ss(ab+34,ab+12,a)*ss(ab-2,ab+12,a)*(1.75-v.co.z)/.5
    grossura(o,.055); return o
def faixa(cor,z=1.24,alt=.30,ponta=1,r=.745):
    mod.PARTE='tronco'; n=5; pf=[(r-.1,z)]+[(r+(.028 if k%2 else .0),z+alt*k/(2*n)) for k in range(2*n+1)]+[(r-.1,z+alt)]; m=pano('faixa',cor); torno2(pf,m,1,.82,n=q(60,10))
    if ponta:
        x=ponta*.40; o=malha('ponta',[(x-.17+.34*i/6+.03*math.sin(j*.7),-.61-.06*math.sin(i/6*3.14)-.10*j/8-.02*math.sin(j*.9+i),z+.14-.66*j/8) for j in range(9) for i in range(7)],grelha(7,9),m); grossura(o,.05)
        for i in range(6): px=x-.145+.058*i+.03*math.sin(5.6); tubo([(px,-.735,z-.50),(px,-.75,z-.66)],[.030,.026],m,n=q(5,2),seg=q(8,4))
def saia(tex,cor,r=1.10,z0=.52,z1=1.80,pregas=11,forro='#FFFFFF'):
    mod.PARTE='tronco'; db=lambda a,t:1+.035*t*math.cos(pregas*a); torno2([(.50,z1),(.62,z1-.18),(.82,z1-.52),(1.0*r/1.1,z1-.95),(r,z0)],pano('saia',cor,tex),1,.90,dobra=db,seg=q(128,28)); torno2([(r-.02,z0+.06),(r+.01,z0-.02),(r-.07,z0-.07),(r-.2,z0-.02)],pano('renda',forro),1,.90,dobra=lambda a,t:1+.03*math.cos(26*a),seg=q(160,28)); torno2([(r-.12,z0+.02),(.1,z0+.3)],pano('dentro','#3A2A44'),1,.9)
def limpa_cena(): limpa(); mod.MATS.clear()
def cena_luz(k=1):
    w=bpy.context.scene.world.node_tree.nodes['Background']; w.inputs[1].default_value=.55; w.inputs[0].default_value=lin('#B9B2E8')
    l=luz((-4.2,-7,7.2),4.2,1150*k,'#FFF3E2',(0,0,2.6)); l.data.shape='DISK'; luz((5.5,-5,3),4,330*k,'#FFCFA0',(0,0,2.2)).visible_glossy=False
    for s in (-1,1): luz((s*4.6,4.4,5.2),2.4,620*k,'#C9D6FF' if s>0 else '#FFE0C0',(0,0,2.8)).visible_glossy=False
    luz((0,-6,-1.2),3,90*k,'#FFD9B0',(0,0,1.6)).visible_glossy=False
