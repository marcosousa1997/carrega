from base import *
def base_feira(topo_cor='#2C2870'):
    ouro=mat('ouro','#FFC54A',.22,1); verm=mat('v','#E23B30',.32,0,.6); creme=mat('c','#FFF1D8',.35,0,.5); topo=mat('topo',topo_cor,.35,0,.7)
    lado=[(2.02,0)]+arco(2.02,.12,.12,-90,0,4)+[(2.14,.42)]+arco(2.02,.42,.12,0,90,5); torno(lado,None,96,'lado',[verm,creme],lambda i,k:(i//4)%2); anel(2.03,.075,(0,0,.56),ouro); torno([(2.0,.55),(.9,.6),(0,.6)],topo,96); return ouro
def manipulo(cor,pose):
    limpa(); ouro=base_feira(); D={'c':(0,0),'d':(1,0),'b':(0,-1),'e':(-1,0),'t':(0,1)}[pose]
    for k,(dx,dy) in {'d':(1,0),'b':(0,-1),'e':(-1,0),'t':(0,1)}.items():
        ac=k==pose; m=mat('s'+k,'#FFD45A' if ac else '#F4EEDC',.3,0,.5,'#FFA81C' if ac else None,2.4 if ac else 0)
        me=bpy.data.meshes.new('t'); P=[(1.86,0),(1.44,.4),(1.44,-.4)]; R=lambda x,y:(x*dx-y*dy,x*dy+y*dx); v=[(*R(*q),z) for z in (.56,.68) for q in P]; me.from_pydata(v,[],[(2,1,0),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]); o=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o); bv=o.modifiers.new('b','BEVEL'); bv.width=.05; bv.segments=4; me.materials.append(m)
    anel(1.08,.08,(0,0,.62),ouro); borr=mat('b','#15122E',.55); torno([(1.04,.6)]+[p for i in range(4) for p in ((1.0-i*.2,.66+i*.09),(.93-i*.2,.7+i*.09))]+[(.2,1.02)],borr,64)
    a=math.radians(27); ex=Vector((D[0]*math.sin(a),D[1]*math.sin(a),math.cos(a) if pose!='c' else 1)).normalized(); q=Vector((0,0,1)).rotation_difference(ex); p0=Vector((0,0,.72)); L=1.35
    h=cilindro(.15,L,p0+ex*L/2,mat('cr','#E6E8FF',.1,1),b=0); h.rotation_mode='QUATERNION'; h.rotation_quaternion=q
    esfera(.68,p0+ex*(L+.42),mat('bola',CORES[cor],.14,0,1,CORES[cor],.2,.2),64)
    luzes(); chao(0); camara(52,16,(0,.05,.9),121)
def carro(cor):
    limpa(); preto=mat('p','#17142F',.5,0,.3); c=mat('c',CORES[cor],.18,0,1,CORES[cor],.12); creme=mat('cr','#FFF1D8',.25,0,.8); dentro=mat('d','#241F55',.6)
    bloco(3.5,2.5,.5,(0,0,.3),preto,.24); bloco(3.02,2.06,.72,(0,0,.62),c,.34); bloco(1.0,1.5,.2,(.86,0,.98),creme,.1); bloco(1.42,1.42,.16,(-.42,0,.98),dentro,.07); bloco(.42,1.7,.9,(-1.24,0,1.1),c,.2)
    for y in (-.62,.62): esfera(.2,(1.56,y,.72),mat('f','#FFF3C2',.2,0,.5,'#FFD98A',3),24)
    l=luz((-3,2.5,7),4,620,'#FFF4E4'); luz((3,-3,6),4,320,'#FFD9A8').visible_glossy=False; chao(0); camara(90,12,(0,0,0),50,orto=4.3)
def disco(cor):
    limpa(); c=mat('c',CORES[cor],.2,0,1,CORES[cor],.12); creme=mat('cr','#FFF1D8',.3,0,.6); ouro=mat('o','#FFC54A',.22,1); esc=mat('e','#1B1740',.4)
    torno([(1.9,0)]+arco(1.84,.14,.14,-90,0,4)+arco(1.84,.42,.14,0,90,5)+[(1.5,.56),(1.46,.48),(1.24,.48),(1.2,.56),(.82,.56)],None,96,'d',[c,esc],lambda i,k:1 if k in (11,12,13) else 0); torno([(.82,.56),(.78,.64),(0,.68)],creme,64); anel(.82,.05,(0,0,.58),ouro)
    luzes(.9); chao(0); camara(63,16,(0,0,.3),124)
def foguete():
    limpa(); v=mat('v','#E8352B',.18,0,1); a=mat('a','#FFC21F',.18,0,1); r=.62; n=240; pf=[(r,-1.1+2.2*i/n) for i in range(n+1)]
    o=torno(pf,None,480,'c',[v,a],lambda i,k:int(((i/480+k/n*1.3)*3)%2<1)); torno([(0,-1.12),(r,-1.1)],mat('f','#7A1F1A',.5),64); torno([(.86,1.1),(.86,1.16),(.44,1.86),(.06,2.5),(0,2.52)],v,64); torno([(0,1.08),(.86,1.1)],mat('g','#A8241D',.5),64); cilindro(.1,3.0,(.3,.45,-1.75),mat('m','#C98B55',.6),b=.02); cilindro(.05,.55,(-.12,0,-1.34),mat('p','#E9D3A4',.8),b=0)
    for z in (-.95,.95): anel(r+.01,.05,(0,0,z),mat('o','#FFC54A',.22,1))
    luz((-4,-6,4),3,800,'#FFF4E4'); luz((5,-4,1),3,420,'#FFB870').visible_glossy=False; luz((0,6,4),4,500,'#A9B8FF').visible_glossy=False; camara(6,20,(.02,0,-.36),112)
def pedal(prem):
    limpa(); ouro=mat('o','#FFC54A',.22,1); metal=mat('m','#E8EAFA',.3,.45,.3); borr=mat('b','#17142F',.55,0,.2); verm=mat('v','#E23B30',.28,0,.8)
    bloco(4.3,3.3,.34,(0,0,.17),verm,.16); bloco(3.9,2.9,.12,(0,0,.38),mat('t','#2C2870',.35,0,.7),.05)
    for x in (-1.72,1.72):
        for y in (-1.2,1.2): esfera(.13,(x,y,.44),ouro,20)
    a=math.radians(9 if prem else 27); piv=Vector((0,-1.1,.62)); u=Vector((0,math.cos(a),math.sin(a))); nn=Vector((0,-math.sin(a),math.cos(a))); cilindro(.16,3.2,piv,metal,(0,math.pi/2,0))
    bloco(3.0,2.5,.2,piv+u*1.22+nn*.06,metal,.09,(a,0,0))
    for i in range(5): bloco(2.6,.27,.16,piv+u*(.36+i*.43)+nn*.2,borr,.07,(a,0,0))
    if not prem: cilindro(.24,.75,(0,.55,.72),ouro,b=0)
    luzes(); chao(0); camara(44,16,(0,.1,.6),104)
def tabua():
    limpa(); m=mat('w','#C98B55',.5,0,.12); nt=m.node_tree; w=nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=.55; w.inputs['Distortion'].default_value=5; w.inputs['Detail'].default_value=3; w.bands_direction='Y'; r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=lin('#A96B38'); r.color_ramp.elements[1].color=lin('#DDA66C'); t=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(t.outputs['Object'],w.inputs['Vector']); nt.links.new(w.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    bloco(6.2,2.4,.42,(0,0,.21),m,.16); bloco(1.3,.9,.36,(3.5,0,.21),m,.16); luzes(1.1); [setattr(o,'visible_glossy',False) for o in bpy.data.objects if o.type=='LIGHT']; chao(0); camara(20,22,(.3,0,.3),100)
def faca():
    limpa(); aco=mat('a','#EDF0FF',.28,.25,.4); cabo=mat('c','#E23B30',.22,0,1); ouro=mat('o','#FFC54A',.22,1)
    P=[(-.32,2.6),(.3,2.6),(.3,-1.5),(.18,-2.2),(-.32,-2.9)]; me=bpy.data.meshes.new('l'); v=[(x,y,z) for y in (-.05,.05) for x,z in P]; n=5; me.from_pydata(v,[],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); b=o.modifiers.new('b','BEVEL'); b.width=.03; b.segments=2; me.materials.append(aco)
    bloco(.86,.42,2.5,(0,0,3.95),cabo,.2); bloco(.8,.36,.24,(0,0,2.62),ouro,.08)
    for z in (3.3,4.6): esfera(.1,(0,-.2,z),ouro,16)
    luz((-4,-7,5),4,900,'#FFF4E4'); luz((5,-5,1),4,500,'#FFD9B0'); luz((0,6,4),4,400,'#A9B8FF').visible_glossy=False; camara(0,24,(0,0,1.15),88)
T={'manipulo':(manipulo,480,500),'carro':(carro,320,320),'disco':(disco,360,330),'foguete':(foguete,260,560),'pedal':(pedal,600,540),'tabua':(tabua,640,250),'faca':(faca,130,640)}
if __name__=='__main__':
    for q in sys.argv[2:]:
        n,*a=q.split('-'); f,w,h=T[n]; a=[int(x) if x.isdigit() else x for x in a]; f(*a); tira(f'/home/claude/render/out/{q}.png',w,h,int(sys.argv[1]))
        if n=='manipulo' and a[1]!='c': D={'d':(1,0),'b':(0,-1),'e':(-1,0),'t':(0,1)}[a[1]]; halos(f'/home/claude/render/out/{q}.png',[(1.6*D[0],1.6*D[1],.68)],46,(255,176,40),.6)
