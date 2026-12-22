# junta os quadros numa tira por cor, em WebP com transparência
import os
from PIL import Image
O='/home/claude/render/out/'; D='/home/claude/carrega/img/'
import numpy as np
def limpa(im):
    # a sombra do chão desfaz-se antes da borda, para não se ver a caixa da imagem
    a=np.asarray(im).astype('float32'); h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; b=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/(min(w,h)*.11); f=np.clip(b,0,1); f=f*f*(3-2*f); al=a[...,3]; so=np.clip((al-10)/245,0,1)*255*f; k=np.clip((al-200)/50,0,1); a[...,3]=al*k+so*(1-k); return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
def cor(im,d):
    # o amarelo e o vermelho perdem força com a luz quente: repõe-se o tom
    if not any(k in d for k in ('amarelo','vermelho','laranja')) : return im
    import colorsys; r=np.asarray(im).astype('float32')/255; rgb=r[...,:3]; mx=rgb.max(-1); mn=rgb.min(-1); c=mx-mn+1e-6; R,G,B=rgb[...,0],rgb[...,1],rgb[...,2]; h=np.where(mx==R,((G-B)/c)%6,np.where(mx==G,(B-R)/c+2,(R-G)/c+4))*60; s_=c/(mx+1e-6)
    if 'amarelo' in d: m=((h>24)&(h<50)&(s_>.22)&(mx>.5)).astype('float32'); h=h+9*m; s_=np.clip(s_*(1+.45*m),0,1)
    elif 'laranja' in d: m=((h>8)&(h<34)&(s_>.3)&(mx>.5)).astype('float32'); s_=np.clip(s_*(1+.4*m),0,1); h=h+3*m
    else: m=(((h<16)|(h>345))&(s_>.3)&(mx>.45)).astype('float32'); s_=np.clip(s_*(1+.32*m),0,1); h=np.where(h>300,h,h+2*m)
    q=(h%360)/60; i=np.floor(q).astype(int)%6; f=q-np.floor(q); p=mx*(1-s_); t1=mx*(1-s_*f); t2=mx*(1-s_*(1-f)); o=np.stack([np.choose(i,[mx,t1,p,p,t2,mx]),np.choose(i,[t2,mx,mx,t1,p,p]),np.choose(i,[p,p,t2,mx,mx,t1])],-1); r=r.copy(); r[...,:3]=o; return Image.fromarray((r*255).clip(0,255).astype('uint8'),'RGBA')
def tira(fs,d,q=78):
    if not all(os.path.exists(O+f+'.png') for f in fs): return
    a=[cor(limpa(Image.open(O+f+'.png').convert('RGBA')),d) for f in fs]; g=Image.new('RGBA',(a[0].width*len(a),a[0].height))
    for i,x in enumerate(a): g.paste(x,(i*x.width,0))
    g.save(D+d+'.webp',quality=q,method=6,alpha_quality=88); print(d,g.size,os.path.getsize(D+d+'.webp')//1024,'KB')
for c in 'azul rosa verde laranja lilas amarelo turquesa vermelho'.split():
    tira([f'botao-{c}-{q}' for q in (0,1,2)],f'botao-{c}'); tira([f'manipulo-{c}-{p}' for p in 'cdbet'],f'manipulo-{c}'); tira([f'carro-{c}'],f'carro-{c}'); tira([f'disco-{c}'],f'disco-{c}')
tira(['pedal-0','pedal-1'],'pedal'); tira(['foguete'],'foguete3d'); tira(['tabua'],'tabua'); tira(['faca'],'faca3d')
if os.path.exists(O+'balcao.png'): Image.open(O+'balcao.png').convert('RGBA').save(D+'balcao.webp',quality=78,method=6); print('balcao',os.path.getsize(D+'balcao.webp')//1024,'KB')
