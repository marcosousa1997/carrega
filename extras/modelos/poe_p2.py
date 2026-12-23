import os
from PIL import Image
O='/home/claude/render/out/'; D='/home/claude/carrega/img/'
def corta(im,m=4): x0,y0,x1,y1=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); return im.crop((max(0,x0-m),max(0,y0-m),min(im.width,x1+m),min(im.height,y1+m)))
import premios2 as Q
tot=0
def g(im,n,h):
    global tot; im=corta(im); w=round(im.width*h/im.height)
    if w>460: h=round(h*460/w); w=460
    im.resize((w,h),Image.LANCZOS).save(D+n+'.webp',quality=86,method=6,alpha_quality=90); tot+=os.path.getsize(D+n+'.webp')
for n in Q.D: g(Image.open(O+f'p-{n}.png').convert('RGBA'),'premio-'+n,340)
for n in Q.TT: g(Image.open(O+f'p-t-{n}.png').convert('RGBA'),'titulo-'+n,320)
print(tot//1024,'KB')
