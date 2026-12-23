import os, numpy as np
from PIL import Image
O='/home/claude/render/out/'; D='/home/claude/carrega/img/'
for n,d,q in (('metade','cortina',84),('sanefa','cortina-sanefa',84),('boca','cortina-boca',84)):
    im=Image.open(O+f'c-{n}.png').convert('RGBA'); a=im.getchannel('A')
    if n=='boca': im=im.convert('RGB') if a.getextrema()[0]>250 else im.crop(a.getbbox())
    im.save(D+d+'.webp',quality=q,method=6,alpha_quality=88); print(d,im.size,os.path.getsize(D+d+'.webp')//1024,'KB')
# foco: escuro à volta de um círculo com luz quente (o ecrã é 100/260 da largura)
W,H=1040,585; y,x=np.mgrid[0:H,0:W]; r=np.hypot(x-W/2+.5,y-H/2+.5); R=38.; t=np.clip((r-R)/9,0,1); t=t*t*(3-2*t)
c=np.zeros((H,W,4)); luz=np.array([255,236,190]); esc=np.array([10,7,30]); al_l=.14*(1-.35*np.clip(r/R,0,1)**2); al=al_l*(1-t)+.70*t; m=(t*.70/np.maximum(al,1e-4))[...,None]
c[...,:3]=luz*(1-m)+esc*m; c[...,3]=al*255; Image.fromarray(c.round().astype('uint8'),'RGBA').save(D+'foco.webp',lossless=True,method=6); print('foco',os.path.getsize(D+'foco.webp')//1024,'KB')
