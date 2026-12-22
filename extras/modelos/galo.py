from cab1 import *
PT='#25232F'; YAW=math.radians(-23); F0=np.array([math.sin(YAW),-math.cos(YAW),0]); L0=np.array([math.cos(YAW),math.sin(YAW),0]); UP=np.array([0,0,1.])
HC=np.array([-.10,-.12,3.62])
PF=[(.02,.72),(.55,.78),(.98,1.18),(1.12,1.72),(1.00,2.25),(.72,2.72),(.58,3.10),(.62,3.45),(.64,3.75),(.54,4.05),(.29,4.23),(.02,4.28)]
def raio(z): zs=[b for a,b in PF]; rs=[a for a,b in PF]; return float(np.interp(z,zs,rs))
def eixo(z): t=ss(2.2,3.4,z); return np.array([-.10*t,-.12*t])
def sup(az,z,o=0): # ponto na superfície: az em graus a partir da frente da câmara
    a=math.radians(az); r=raio(z)+o; e=eixo(z); return np.array([e[0]+r*math.sin(a),e[1]-r*.96*math.cos(a),z]), np.array([math.sin(a),-math.cos(a),0])
def bordado():
    T=Tela(2048,1024,PT); ky=2.1; U=lambda az:.5+az/360; Vz=lambda z:(z-.72)/3.56
    cf=-16; CO,OU,VD,RS,LJ='#F2402F','#FFC24A','#3CC08E','#FF7EB6','#FF9440'
    T.coracao(U(cf),Vz(1.84),.046,CO,ky,OU)
    for s in (-1,1):
        T.coracao(U(cf+s*31),Vz(2.13),.018,OU,ky); T.ramo([(U(cf+s*17),Vz(2.16)),(U(cf+s*24),Vz(2.30)),(U(cf+s*19),Vz(2.42))],.018,VD,ky=ky); T.flor(U(cf+s*37),Vz(1.50),.026,CO,ky=ky,meio=OU,n=6)
        T.ramo([(U(cf+s*30),Vz(1.72)),(U(cf+s*42),Vz(1.80)),(U(cf+s*46),Vz(1.98))],.018,VD,ky=ky); T.ramo([(U(cf+s*12),Vz(1.36)),(U(cf+s*24),Vz(1.24)),(U(cf+s*36),Vz(1.22))],.018,VD,ky=ky)
        for k,(a,z,h) in enumerate(((50,2.2,LJ),(54,2.06,RS),(55,1.55,LJ),(60,1.42,VD),(64,1.62,RS),(48,1.28,LJ),(56,1.2,RS),(26,2.44,LJ))): T.elipse(U(cf+s*a),Vz(z),.0055,.0055*ky,h)
    for dz,sg in ((2.42,1),(1.27,-1)):
        for k in (-1,0,1): c=T.c; c.save(); c.translate(U(cf+k*6.5),Vz(dz)); c.scale(1,ky); c.rotate(-k*.55); c.scale(1,sg); T.elipse(0,.016,.0068,.022,CO); c.restore()
    for k,(a,z,h) in enumerate(((22,2.95,LJ),(30,3.02,CO),(38,2.93,OU),(26,3.12,OU),(34,3.18,LJ),(44,3.08,CO),(52,2.96,LJ),(47,3.24,OU))): T.elipse(U(a),Vz(z),.0055,.0055*ky,h)
    for k in range(4): T.elipse(U(24+k*8),Vz(2.78),.0062,.024*ky/2,(OU,CO,LJ,OU)[k])
    return T.arr()
def tx_pena(cor2,sem):
    T=Tela(256,1024,PT); random.seed(sem); ky=.42; c0,c1,c2=[('#3CC08E','#FF5A47','#FFC24A'),('#FF9440','#FF7EB6','#3CC08E'),('#FFC24A','#FF5A47','#FF7EB6')][sem%3]
    for u in (.25,.75):
        T.curva([(u,.10),(u-.02,.35),(u+.01,.60)],c0,.022)
        for k in range(7): v=.14+k*.066; [T.folha(u,v,.17,(c0,c1,c2)[(k+(s>0))%3],(math.pi/2-s*.85) ,ky=ky) for s in (-1,1)]
        T.coracao(u,.70,.13,c1,ky); T.elipse(u,.79,.05,.05*ky,'#FFFFFF'); T.elipse(u+.02,.85,.04,.04*ky,c2); T.elipse(u,.90,.028,.028*ky,c1)
    return T.arr()
def forma(pts,esp,bis,m,pos,ex,ey,nome='forma'):
    # recorte 2D fofo
    P=suave([[a,b,0] for a,b in pts+[pts[0]]],len(pts)*q(10,3))[:-1]; cu=bpy.data.curves.new(nome,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=esp; cu.bevel_depth=bis; cu.bevel_resolution=q(5,1); s=cu.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=True
    for i,p in enumerate(P): s.points[i].co=(p[0],p[1],0,1)
    o=bpy.data.objects.new(nome,cu); bpy.context.collection.objects.link(o); ex,ey=Vector(ex).normalized(),Vector(ey).normalized(); ez=ex.cross(ey); from mathutils import Matrix
    o.matrix_world=Matrix.Translation(Vector(pos))@Matrix((ex,ey,ez)).transposed().to_4x4(); cu.materials.append(m); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(o.matrix_world); bpy.data.objects.remove(o); no=bpy.data.objects.new(nome,me); bpy.context.collection.objects.link(no); no['parte']=mod.PARTE; [setattr(f,'use_smooth',True) for f in me.polygons]; return no
def olhos(ex):
    br=m_('olho','#FFFFFF',.12,1); pr=m_('pupila','#0E0C20',.06,1); al=m_('luz','#FFFFFF',.1,.5,emi='#FFFFFF',forca=1.2); pp=m_('palpebra','#34313F',.4,.4); ou=m_('risco','#5A5668',.4,.3)
    for s,az in ((-1,-51),(1,5)):
        z=3.80; p,n=sup(az,z); fech=ex=='feliz' or (ex=='pisca' and s>0)
        if fech:
            pts=[sup(az+dx,z+dz,.02)[0] for dx,dz in ((-20,-.06),(-11,.08),(0,.125),(11,.08),(20,-.06))]; tubo(pts,[.03,.045,.05,.045,.03],m_('claro','#F6F1FF',.3,.4),seg=q(14,6)); continue
        gr=1.16 if ex=='susto' else 1; elips(p-n*.03,(.235*gr,.115,.315*gr),br,normal=n)
        dx,dz={'cima':(.03,.10),'triste':(-.03,-.10),'susto':(0,0),'lado':(-.07,.02)}.get(ex,(-.055,-.005)); k=.62 if ex=='susto' else 1; lat=np.array([math.cos(math.radians(az)),math.sin(math.radians(az)),0]); cp=p+n*.045+lat*dx+UP*dz
        elips(cp,(.142*k,.07,.205*k),pr,normal=n); elips(cp+n*.052+lat*.035+UP*.07*k,(.045*k,.022,.052*k),al,normal=n,nu=q(14,6),nv=q(10,4)); elips(cp+n*.055-lat*.04-UP*.07*k,(.022,.014,.026),al,normal=n,nu=q(12,6),nv=q(8,4))
        if ex in ('triste','preocupa','cima'):
            b=[sup(az-s*13,4.18 if ex!='triste' else 4.12,.03)[0],sup(az,4.14,.045)[0],sup(az+s*16,4.03,.03)[0]]; tubo(b,[.03,.05,.03],ou,seg=q(12,6))
            if ex=='triste': elips(p+n*.01+UP*.19,(.25,.135,.155),pp,normal=n)
def bico(ab,ex):
    m=m_('bico','#FFB62E',.32,.5); b=HC+F0*.54+UP*-.16; 
    tubo([b-F0*.16+UP*.10,b+F0*.14+UP*.09,b+F0*.44+UP*-.02,b+F0*.64+UP*-.20],[.30,.275,.17,.02],m,achata=.72,seg=q(28,10)); bz=-.16-ab*.20
    tubo([b-F0*.14+UP*-.09,b+F0*.10+UP*(-.13-ab*.12),b+F0*(.40-ab*.06)+UP*(bz-.03)],[.23,.20,.05],m,achata=.55,seg=q(24,8))
    if ab>.2: tubo([b+F0*.0+UP*(-.04-ab*.04),b+F0*.24+UP*(-.06-ab*.11)],[.15,.09],m_('lingua','#E0344A',.4,.4),achata=.4)
    for s in (-1,1): elips(b+F0*.10+L0*s*.11+UP*.26,(.03,.02,.018),m_('narina','#A8661A',.5),nu=q(10,5),nv=q(8,4))
def mao_g(p,d,tipo,s,m):
    p=np.asarray(p,float); d=np.asarray(d,float); d/=np.linalg.norm(d); w=np.cross(d,(0,1,0)); w/=np.linalg.norm(w)+1e-9
    if tipo=='punho':
        elips(p+d*.12,(.23,.20,.22),m); [tubo([p+d*.24+w*k*.10+np.array([0,-.10,0]),p+d*.12+w*k*.10+np.array([0,-.21,0]),p+d*.02+w*k*.10+np.array([0,-.16,0])],[.07,.075,.06],m,seg=q(14,6),n=q(10,3)) for k in (-1.3,-.45,.45,1.3)]
    else:
        elips(p+d*.10,(.19,.13,.20),m)
        for k,l in ((-1.2,.20),(-.4,.27),(.4,.27),(1.2,.20)): b=p+d*.20+w*k*.095; tubo([b,b+d*l*.6+w*k*.05,b+d*l+w*k*.08],[.07,.068,.05],m,seg=q(14,6),n=q(10,3))
        b=p+d*.05-w*s*.15; tubo([b,b+d*.10-w*s*.13],[.07,.05],m,seg=q(14,6),n=q(8,3))
CP=['#3CC08E','#FF9440','#FF5A47','#FF7EB6']
def braco(s,pts,tipo):
    m=m_('preto',PT,.34,.45); S,E,M=[np.asarray(v,float) for v in pts]; d=M-E; d/=np.linalg.norm(d); tubo([S,(S+E)/2,E,M],[.30,.29,.25,.17],m,seg=q(26,10)); mao_g(M,d,tipo,s,m); an=np.cross(d,(0,1,0)); an/=np.linalg.norm(an)+1e-9
    if an[2]>0: an=-an
    for k in range(4): b=E+(M-E)*(.05+.22*k)+an*.12+np.array([0,.03,0]); c=b+an*(.46-.05*k)+np.array([s*.10-.02*k,0,-.10]); tubo([b,(b+c)/2+np.array([s*.05,-.03,0]),c],[.09,.12,.02],m_(f'pena{k}',CP[k],.45,.3),achata=.4,cima=(0,1,0),seg=q(16,6))
def asa_dobrada(s,dx=0):
    T=Tela(512,512,PT); ky=1.5
    for u in (.75,.25):
        T.coracao(u,.44,.082,'#F2402F',-ky,'#FFC24A')
        for v,h in ((.70,'#FFC24A'),(.80,'#FF9440')):
            for k in range(-2,3): T.curva([(u+k*.09-.045,v-abs(k)*.02),(u+k*.09,v+.07-abs(k)*.02),(u+k*.09+.045,v-abs(k)*.02)],h,.016)
        for k in range(7): T.elipse(u-.16+k*.053,.20+.03*math.sin(k),.011,.011*ky,('#FFC24A','#FF9440','#FF7EB6')[k%3])
    tubo([(s*.78+dx,-.52,2.42),(s*1.03+dx,-.58,2.02),(s*1.17+dx,-.46,1.62),(s*1.26+dx,-.34,1.34)],[.30,.47,.40,.20],pano('asa',PT,T.arr()),achata=.44,cima=(0,1,0),seg=q(44,12))
    for k in range(4): b=np.array([s*(1.02+.07*k)+dx,-.58+.05*k,1.56+.02*k]); c=b+np.array([s*(.22+.12*k),.05,-.52+.09*k]); tubo([b,(b+c)/2+np.array([s*.02,-.04,-.02]),c],[.11,.13,.02],m_(f'pena{k}',CP[k],.45,.3),achata=.4,cima=(0,1,0),seg=q(18,6))
def perna(s,quadril,joelho,pe,dirp,m2):
    m=m_('perna','#F5A92A',.42,.3); Qd,J,P=[np.asarray(v,float) for v in (quadril,joelho,pe)]; elips((Qd*.8+J*.2),(.36,.36,.42),m2); tubo([Qd*.4+J*.6,J*.6+P*.4,P],[.15,.115,.12],m,seg=q(18,8)); d=np.array([math.sin(dirp),-math.cos(dirp),0.]); 
    for k in range(3): c=J+(P-J)*(.35+.2*k); aro_z(c,.122,.022,m)
    for a,l in ((-.55,.48),(0,.56),(.55,.48),(2.9,.28)): e=np.array([math.sin(dirp+a),-math.cos(dirp+a),0]); tubo([P+UP*.0,P+e*l*.5+UP*.05,P+e*l+UP*-.03],[.11,.085,.075],m,seg=q(16,6)); tubo([P+e*l+UP*-.02,P+e*(l+.14)+UP*-.06],[.05,.012],m_('unha','#7A4A16',.4,.3),seg=q(10,5),n=q(6,3))
def aro_z(c,R,r,m):
    n,k=q(24,8),q(8,4); vs=[(c[0]+(R+r*math.cos(2*math.pi*j/k))*math.cos(2*math.pi*i/n),c[1]+(R+r*math.cos(2*math.pi*j/k))*math.sin(2*math.pi*i/n),c[2]+r*math.sin(2*math.pi*j/k)) for i in range(n) for j in range(k)]; malha('aroz',vs,[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)],m)
def galo(pose):
    mod.PARTE='corpo'; pr=m_('preto',PT,.34,.45); ve=m_('crista','#DE2A20',.34,.45,.05)
    ex,ab={'neutro':('n',0),'fala':('n',.75),'aponta':('pisca',.75),'festa':('feliz',.9),'pensa':('cima',0),'triste':('triste',.0),'espanto':('susto',.7),'baile':('feliz',.8),'sardinha':('susto',.9),'apagao':('preocupa',.35),'pau':('preocupa',.3),'logo':('n',.85)}[pose]
    o=torno2(PF,pano('corpo',PT,bordado()),1,.96,seg=q(140,32),n=q(90,26)); mm=o.data.materials[0].node_tree.nodes['Principled BSDF']; mm.inputs['Roughness'].default_value=.42; mm.inputs['Coat Weight'].default_value=.18
    for v in o.data.vertices: e=eixo(v.co.z); v.co.x+=e[0]; v.co.y+=e[1]
    for k in range(q(18,10)):
        a=-180+360*k/q(18,10)
        if -88<a<44: continue
        p,n=sup(a,2.86,-.03); e,_=sup(a,2.55,.05); tubo([p,(p+e)/2+n*.05,e],[.13,.15,.015],pr,achata=.35,cima=tuple(n),seg=q(14,6))
    olhos(ex); bico(ab,ex)
    p,n=sup(26,3.36); elips(p-n*.03,(.20,.09,.20),ve,normal=n); p,n=sup(-84,3.36); elips(p-n*.05,(.14,.08,.18),ve,normal=n)
    for s in (-1,1): c=HC+F0*.66+L0*s*.13+UP*-.56; elips(c,(.155,.13,.29),ve,(0,s*.10,0),f=lambda d:1-.28*max(0,d[2]))
    cr=[(-.52,.02),(-.60,.42),(-.44,.66),(-.28,.46),(-.16,.86),(.06,1.02),(.10,.66),(.36,.92),(.56,.78),(.44,.52),(.72,.56),(.82,.30),(.70,-.12),(.50,-.42),(.30,-.30),(.10,-.02),(-.20,-.06)]
    cr=[(a*.86,b*.84) for a,b in cr]
    forma(cr,.05,.13,ve,(HC[0]+.08,HC[1]+.02,4.24) if pose!='triste' else (HC[0]-.12,HC[1]-.12,4.22),(.97,.24,0) if pose!='triste' else (.40,.10,.90),(0,0,1) if pose!='triste' else (-.90,-.1,.42))
    lb=m_('laco','#3E82F0',.42,.4); p,n=sup(-20,2.70,.22); laco2(p,.235,lb)
    # cauda
    for k,(px,h,gr) in enumerate(((( 1.55,2.62),(2.25,3.02),.30),((1.62,2.32),(2.42,2.36),.30),((1.55,2.02),(2.32,1.72),.27),((1.42,1.78),(1.98,1.22),.22),((1.36,2.86),(1.72,3.56),.24))): b=np.array([.70,.52+.05*k,1.95]); mt=pano(f'cauda{k}',PT,tx_pena(None,k)); mp=np.array([px[0],.62+.06*k,px[1]+.42]); fim=np.array([h[0],.58+.06*k,h[1]-.30]); tubo([b,(b+mp)/2+np.array([.02,0,.22]),mp,(mp+fim)/2+np.array([.16,0,.16]),fim],[.13,.26,gr,gr*.85,.02],mt,achata=.42,cima=(0,1,0),seg=q(30,10),n=q(44,12))
    for k in range(5): a=-.5+k*.35; tubo([(.72,.40,1.95),(1.05+.12*math.cos(a),.34,1.95+.32*math.sin(a)),(1.32+.18*math.cos(a),.30,1.92+.62*math.sin(a))],[.20,.17,.02],pr,achata=.45,cima=(0,1,0),seg=q(16,6))
    E=lambda *p:[np.array(v,float) for v in p]
    SE,SD=(-.80,-.30,2.35),(.86,-.25,2.35)
    anca_e=E(SE,(-1.42,-.35,1.95),(-1.05,-.62,1.52)); anca_d=E(SD,(1.50,-.35,1.98),(1.14,-.62,1.52))
    if pose=='neutro': asa_dobrada(1); asa_dobrada(-1,.10)
    elif pose=='triste': asa_dobrada(1,-.06); asa_dobrada(-1,.12)
    elif pose=='fala': asa_dobrada(1); braco(-1,E(SE,(-1.38,-.55,1.98),(-1.36,-1.0,2.42)),'punho'); micro((-1.36,-1.12,2.62))
    elif pose=='aponta': braco(-1,anca_e,'punho'); braco(1,E(SD,(1.42,-.55,2.12),(1.92,-.75,2.36)),'aberta')
    elif pose=='logo': braco(-1,E(SE,(-1.38,-.40,2.40),(-1.62,-.55,2.98)),'aberta'); braco(1,E(SD,(1.40,-.40,2.38),(1.66,-.55,2.94)),'aberta')
    elif pose=='festa': braco(-1,E(SE,(-1.42,-.35,2.45),(-1.52,-.45,3.05)),'punho'); braco(1,E(SD,(1.42,-.35,2.42),(1.46,-.45,3.02)),'punho')
    elif pose=='pensa': braco(1,anca_d,'punho'); braco(-1,E(SE,(-1.30,-.80,2.05),(-.92,-1.18,2.72)),'punho')
    elif pose=='espanto': asa_dobrada(1); braco(-1,E(SE,(-1.32,-.70,2.20),(-1.08,-1.10,2.86)),'aberta')
    elif pose=='baile': concertina(); braco(-1,E(SE,(-1.42,-.55,2.00),(-1.28,-.98,1.96)),'punho'); braco(1,E(SD,(1.42,-.55,1.98),(1.02,-1.05,1.92)),'punho')
    elif pose=='sardinha': braco(-1,E(SE,(-1.40,-.50,2.42),(-1.52,-.75,3.02)),'aberta'); braco(1,E(SD,(1.40,-.45,2.36),(1.62,-.55,2.92)),'aberta'); sardinha((-1.42,-.85,4.42))
    elif pose=='apagao': asa_dobrada(1); braco(-1,E(SE,(-1.36,-.60,2.02),(-1.34,-1.0,2.46)),'punho'); vela((-1.34,-1.14,2.62))
    elif pose=='pau': braco(-1,E(SE,(-1.25,-.55,2.55),(-1.12,-.72,2.92)),'punho'); braco(1,E(SD,(.10,-1.30,2.10),(-.86,-1.32,2.18)),'punho'); poste()
    if pose=='festa': perna(-1,(-.42,-.05,1.0),(-.62,-.15,.72),(-.98,-.42,.26),-.6,pr); perna(1,(.42,-.05,1.0),(.62,-.15,.72),(1.02,-.42,.26),.6,pr)
    elif pose=='baile': perna(-1,(-.38,-.02,.98),(-.40,-.02,.58),(-.42,-.02,-.10),-.35,pr); perna(1,(.48,-.10,1.05),(.80,-.35,.92),(1.18,-.62,.72),.8,pr)
    elif pose=='pau': perna(-1,(-.45,-.3,1.0),(-.72,-.72,.92),(-1.02,-1.05,.80),-.5,pr); perna(1,(.25,-.35,.95),(-.20,-.90,.68),(-.78,-1.20,.42),-1.0,pr)
    else: perna(-1,(-.40,-.02,.98),(-.42,-.02,.58),(-.44,-.02,-.10),-.35,pr); perna(1,(.42,.02,.98),(.44,.0,.58),(.46,-.02,-.10),.12,pr)
def laco2(p,t,m):
    elips(p+np.array([-.02,-.06,0]),(t*.42,t*.42,t*.52),m)
    for s in (-1,1): forma([(0,.10*t/.23),(.30,.23),(.40,.05),(.40,-.10),(.28,-.24),(0,-.11)],.02,.055,m,p+np.array([s*.06,-.02,0]),(s*.96,.18 if s>0 else .10,.10),(0,0,1) if s>0 else (0,0,1))
def micro(p): p=np.array(p); tubo([p+np.array([-.12,.0,-.52]),p],[.075,.10],m_('mic','#23212E',.35,.4),seg=q(18,8)); elips(p+np.array([.04,0,.17]),(.20,.20,.22),m_('grelha','#8A90A6',.55,.1,metal=.35)); aro_z(p+np.array([.01,0,.04]),.13,.03,m_('ouro','#FFC54A',.2,0,metal=1))
def vela(p):
    p=np.array(p); torno2([(.02,0),(.34,.0),(.38,.06),(.30,.05),(.10,.06)],m_('ouro','#FFC54A',.2,0,metal=1),c=(p[0],p[1])); [setattr(v,'co',v.co+Vector((0,0,p[2]))) for v in bpy.context.collection.objects[-1].data.vertices]
    tubo([p+UP*.05,p+UP*.52],[.13,.125],m_('cera','#FFF6E0',.4,.2,.3),seg=q(24,8)); elips(p+UP*.84,(.13,.12,.27),m_('chama','#FFB02E',.5,0,emi='#FF7A08',forca=2.4),f=lambda d:1-.35*max(0,d[2])); elips(p+UP*.76+np.array([0,-.05,0]),(.07,.08,.14),m_('chama2','#FFF3B0',.5,0,emi='#FFD24A',forca=3)); luz(tuple(p+np.array([.1,-.4,.9])),.3,46,'#FFA23C',tuple(HC)).visible_glossy=False
def concertina():
    ce=m_('fole','#F3C14B',.5,.1); vm=m_('verm','#D8322B',.3,.6); ou=m_('ouro','#FFC54A',.2,0,metal=1); n=13; vs=[]
    for i in range(n): t=i/(n-1); x=-.98+1.76*t; y=-1.28-.12*math.sin(t*math.pi); r=.44+(.07 if i%2 else 0); z=1.98-.05*math.sin(t*math.pi); vs+=[(x,y-r*.62,z+r),(x,y-r*.62,z-r),(x,y+r*.4,z-r),(x,y+r*.4,z+r)]
    malha('fole',vs,[(i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4) for i in range(n-1) for j in range(4)],ce,liso=False)
    for x,s in ((-1.10,-1),(.90,1)):
        o=bloco(.26,.62,1.06,(x,-1.30,1.98),vm,.08); o['parte']='corpo'
        for k in range(5): elips((x,-1.62,1.62+.18*k),(.05,.03,.05),ou,nu=q(12,6),nv=q(8,4))
    forma([(0,-.20),(-.18,.02),(-.14,.18),(0,.10),(.14,.18),(.18,.02)],.01,.03,vm,(-.10,-1.75,1.98),(1,0,0),(0,0,1))
def sardinha(p):
    T=Tela(1024,512,'#5B7FA6'); c=T.c; T.poli([(0,-.2),(1,-.2),(1,.46),(.5,.42),(0,.46)],'#D7DEE8'); [T.curva([(.30+k*.09,.30),(.34+k*.09,.72)],'#3A2A22',.018) for k in range(6)]; [T.curva([(.34+k*.09,.30),(.30+k*.09,.72)],'#3A2A22',.012) for k in range(6)]
    m=m_('peixe','#8FA6C2',.25,.6,tex=T.arr()); p=np.array(p); N,Mx=q(40,14),q(24,8); vs=[];uv=[]
    for i in range(N+1):
        t=i/N; r=.27*math.sin(math.pi*min(1,t*.92+.06))**.7*(1-.35*t)+.02
        for j in range(Mx+1): a=2*math.pi*j/Mx; vs.append(p+np.array([.66-1.28*t,.45*r*math.cos(a),.9*r*math.sin(a)+.10*math.sin(t*3)+.10-.16*t])); uv.append((1-t,.5+.5*math.sin(a)))
    malha('peixe',vs,[f[::-1] for f in grelha(Mx+1,N+1)],m,uv); b=m_('barbatana','#4C6A8C',.35,.4)
    forma([(0,0),(-.30,.26),(-.24,.02),(-.32,-.24)],.01,.025,b,p+np.array([-.60,0,-.02]),(1,0,0),(0,0,1)); elips(p+np.array([.48,-.105,.17]),(.065,.03,.065),m_('olho','#FFFFFF',.12,1)); elips(p+np.array([.49,-.13,.17]),(.035,.02,.035),m_('pupila','#0E0C20',.06,1))
def poste():
    T=Tela(512,1024,'#C98E4E'); [T.curva([(k/14,0),(k/14+.02,.5),(k/14-.01,1)],'#A06A34',.008) for k in range(15)]; tubo([(-1.10,-1.02,-.1),(-1.10,-1.02,4.35)],[.27,.27],m_('pau','#C98E4E',.5,.2,tex=T.arr()),redondo=False,seg=q(40,12),n=q(10,4)); s=m_('sebo','#FFD75E',.12,1,.2)
    torno2([(.02,4.62),(.26,4.58),(.36,4.42),(.34,4.24),(.28,4.20)],s,c=(-1.10,-1.02),dobra=lambda a,t:1+.05*math.sin(5*a))
    for a,l in ((-40,.7),(5,.42),(38,.95),(80,.5)): r=math.radians(a); x,y=-1.10+.30*math.sin(r),-1.02-.30*math.cos(r); tubo([(x,y,4.32),(x,y,4.3-l*.6),(x,y,4.3-l)],[.09,.06,.085],s,seg=q(14,6))
POSES_G='neutro fala aponta festa pensa triste espanto baile sardinha apagao pau'.split()
if __name__=='__main__':
    for p in sys.argv[3:]:
        limpa_cena(); galo(p); cena_luz(.42 if p=='apagao' else 1.02); h=int(sys.argv[2]); camara(4,26,(.12,0,2.46),156); tira(f'/home/claude/render/out/g_{p}.png',int(h*1.0),h,int(sys.argv[1])); print(p,sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'))
