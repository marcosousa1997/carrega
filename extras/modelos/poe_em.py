# põe os emblemas, prémios, pódio e bifana no jogo
import os
from PIL import Image
O='/home/claude/render/out/'; D='/home/claude/carrega/img/'; tot=0
def g(im,n,q=86):
    global tot
    im.save(D+n+'.webp',quality=q,method=6,alpha_quality=92); tot+=os.path.getsize(D+n+'.webp')
def corta(im,m=4): x0,y0,x1,y1=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); return im.crop((max(0,x0-m),max(0,y0-m),min(im.width,x1+m),min(im.height,y1+m)))
for f in sorted(os.listdir(O)):
    if f.startswith('ronda-') and f.endswith('.png'): g(Image.open(O+f).convert('RGBA').resize((360,360),Image.LANCZOS),f[:-4].replace('_','-'))
for n,h in (('faqueiro',340),('porco',340),('galo',340)): im=corta(Image.open(O+f'p-{n}.png').convert('RGBA')); g(im.resize((round(im.width*h/im.height),h),Image.LANCZOS),'premio-'+n)
im=corta(Image.open(O+'p-bifana.png').convert('RGBA')); g(im.resize((520,round(im.height*520/im.width)),Image.LANCZOS),'bifana'); g(Image.open(O+'p-podio.png').convert('RGBA'),'podio',84); print(tot//1024,'KB')
