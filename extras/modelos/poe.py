# põe as imagens finais no jogo, nos tamanhos de sempre
import os,glob
from PIL import Image
O='/home/claude/render/out/f_'; D='/home/claude/carrega/img/'; tot=0
from PIL import ImageFilter, ImageChops
def halo(im,r,cor,f):
    # luz suave à volta, já na imagem para não custar nada à TV
    a=im.getchannel('A'); b=a.filter(ImageFilter.GaussianBlur(r)).point(lambda v:min(255,int(v*2.1*f))); h=Image.new('RGBA',im.size,cor+(0,)); h.putalpha(b); return Image.alpha_composite(h,im)
def g(im,n):
    global tot
    if 'cara' not in n: im=halo(im,5 if 'galo' in n else 3.5,(255,222,170),.42 if 'galo' in n else .2)
    im.save(D+n+'.webp',quality=86,method=6,alpha_quality=92); tot+=os.path.getsize(D+n+'.webp')
for f in sorted(glob.glob(O+'galo-*.png')):
    im=Image.open(f).convert('RGBA'); g(im.resize((round(im.width*640/im.height),640),Image.LANCZOS),os.path.basename(f)[2:-4])
for c in 'azul amarelo laranja lilas rosa turquesa verde vermelho'.split():
    if not os.path.exists(O+f'cab-{c}-cara.png'): continue
    a=Image.open(O+f'cab-{c}.png').convert('RGBA'); al=a.getchannel('A').point(lambda v:255 if v>24 else 0); x0,y0,x1,y1=al.getbbox(); cx=a.width/2; y0=max(0,y0-3); y1=min(a.height,y1+3)
    for e in ('','-feliz','-triste'):
        m=Image.open(O+f'cab-{c}{e}.png').convert('RGBA'); b=m.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox(); w=max(cx-b[0],b[2]-cx)+3; q=m.crop((round(cx-w),min(y0,b[1]) if e=='' else y0,round(cx+w),y1)); g(q.resize((round(q.width*560/q.height),560),Image.LANCZOS),f'cab-{c}{e}')
    g(Image.open(O+f'cab-{c}-cara.png').convert('RGBA').resize((256,256),Image.LANCZOS),f'cab-{c}-cara')
print(tot//1024,'KB')
