# versões leves: geometria por partes + um atlas por personagem (3 expressões)
import sys, json, struct
from cab1 import *
from PIL import Image
PIV={'cabeca':(0,0,2.30),'face':(0,0,2.30),'olhos':(0,0,2.30),'tronco':(0,0,1.2),'bracoE':(-.62,0,2.18),'bracoD':(.62,0,2.18),'pernaE':(-.34,0,1.20),'pernaD':(.34,0,1.20)}
def atlas(texs):
    # caras em cima (3 de 340), resto empacotado por linhas
    A=Image.new('RGB',(1024,1024),(255,255,255)); pos={}; x=y=0; lin=0
    for n,im,(w,h) in texs:
        if x+w>1016: x=0; y+=lin; lin=0
        A.paste(im.resize((w,h),Image.LANCZOS),(x,y)); pos[n]=((x+1.5)/1024,(y+1.5)/1024,(w-3)/1024,(h-3)/1024); x+=w; lin=max(lin,h)
    assert y+lin<=1016,(y+lin); return A,pos
def imagem(nome):
    im=bpy.data.images[nome]; a=np.empty(im.size[0]*im.size[1]*4,'float32'); im.pixels.foreach_get(a); a=a.reshape(im.size[1],im.size[0],4)[::-1]; return Image.fromarray((a[...,:3]*255).round().clip(0,255).astype('uint8'))
def exporta(c):
    mod.Q=0; texs=[]
    for e in ('feliz','triste','normal'): limpa_cena(); F[c]('normal',e); o=bpy.data.objects['face']; texs.append(('face_'+e,imagem(o.data.materials[0]['tex']),(338,338)))
    objs=[o for o in bpy.data.objects if o.type=='MESH']; vistos=set()
    for o in objs:
        for m in o.data.materials:
            if 'tex' in m and m['tex'] not in vistos and not o.name.startswith('face'):
                vistos.add(m['tex']); im=imagem(m['tex']); r=im.width/im.height; texs.append((m['tex'],im,(512,128) if r>=4 else (400,200) if r>=2 else (256,256)))
    texs=texs[:3]+sorted(texs[3:],key=lambda t:-t[2][1]); A,pos=atlas(texs); P={}
    for o in objs:
        me=o.data; me.calc_loop_triangles(); pt=o['parte']; nm=[m.name for m in me.materials]
        if o.name.startswith('face'): pt='face'
        elif nm[0].split('.')[0] in ('olho','pupila','luz'): pt='olhos'
        d=P.setdefault(pt,{'v':[],'k':{},'i':[]}); M=o.matrix_world; uvl=me.uv_layers[0].data if me.uv_layers else None; pv=np.array(PIV[pt]); nr=[tuple(n.vector) for n in me.corner_normals]
        # faces viradas para fora: o Blender não liga, mas o jogo só desenha a frente
        V0=np.array([tuple(M@v.co) for v in me.vertices]); TR=np.array([tuple(t.vertices) for t in me.loop_triangles]); pa,pb,pc=V0[TR[:,0]],V0[TR[:,1]],V0[TR[:,2]]; N0=np.cross(pb-pa,pc-pa); ct=(pa+pb+pc)/3; ce=V0.mean(0); m1=(N0*(ct-ce)).sum(); tam=np.abs(N0).sum()*np.ptp(V0,axis=0).max()
        nmb=o.name.split('.')[0]
        if nmb in ('casca','face','nuca'): m1=(N0*(ct-np.array([0,0,3.55]))).sum()
        elif abs(m1)<.06*tam or nmb in ('gola','ponta','pala','colete','xaile'): m1=(N0*(ct*np.array([1,1,0])+np.array([0,-.0,0]))).sum()
        inv=m1<0
        for t in me.loop_triangles:
            m=me.materials[t.material_index]; tx=m.get('tex') if hasattr(m,'get') else None; cor=(255,255,255) if tx else tuple(int(m['cor'][i:i+2],16) for i in (1,3,5)); bx=pos['face_normal'] if pt=='face' else pos[tx] if tx else None
            for l in (reversed(t.loops) if inv else t.loops):
                co=M@me.vertices[me.loops[l].vertex_index].co; p=(co.x-pv[0],co.z-pv[2],-(co.y-pv[1])); n=nr[l]; n=(n[0],n[2],-n[1]) if not inv else (-n[0],-n[2],n[1])
                if bx: u,v=uvl[l].uv; u=min(1,max(0,u)); v=min(1,max(0,v)); uv=(bx[0]+u*bx[2],bx[1]+(1-v)*bx[3])
                else: uv=(1020/1024,1020/1024)
                k=(tuple(round(a*4096) for a in p),tuple(round(a*24) for a in n),cor,(round(uv[0]*65535),round(uv[1]*65535)))
                if k not in d['k']: d['k'][k]=len(d['v']); d['v'].append((k[0],tuple(max(-127,min(127,round(a*127))) for a in n),cor,k[3]))
                d['i'].append(d['k'][k])
    cab=[];dados=b''; tri=0
    for n,d in P.items():
        V=d['v']; tri+=len(d['i'])//3; b=np.array([v[0]+(0,) for v in V],'int16').tobytes()+np.array([v[1]+(0,) for v in V],'int8').tobytes()+np.array([v[2]+(255,) for v in V],'uint8').tobytes()+np.array([v[3] for v in V],'uint16').tobytes()+np.array(d['i'],'uint16').tobytes(); b+=b'\0'*(-len(b)%4)
        assert len(V)<65535; x,y,z=PIV[n]; cab.append({'n':n,'o':len(dados),'v':len(V),'i':len(d['i']),'p':[x,z,-y]}); dados+=b
    f=pos['face_normal']; dif={e:[pos['face_'+e][0]-f[0],pos['face_'+e][1]-f[1]] for e in ('feliz','triste')}
    j=json.dumps({'p':cab,'d':dif}).encode(); j+=b' '*(-len(j)%4); D='/home/claude/carrega/mj/pers/'; open(D+c+'.bin','wb').write(struct.pack('<I',len(j))+j+dados); A.save(D+c+'.webp',quality=86,method=6)
    import os; print(c,'triângulos',tri,'vértices',sum(x['v'] for x in cab),os.path.getsize(D+c+'.bin')//1024,'KB',os.path.getsize(D+c+'.webp')//1024,'KB',{x['n']:x['i']//3 for x in cab},flush=True)
for c in sys.argv[1:]: exporta(c)
