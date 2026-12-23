# imagens finais: Galo (11 poses, sempre à mesma escala e com o corpo no mesmo sítio) e cabeçudos (corpo, feliz, triste, cara)
import sys,os
from galo import *
from PIL import Image
O='/home/claude/render/out/'
def orto(x0,x1,z0,z1,h,f,am,elev=4):
    w=int(round(h*(x1-x0)/(z1-z0))); camara(elev,26,((x0+x1)/2,0,(z0+z1)/2),50,orto=max(x1-x0,z1-z0)); tira(f,w,h,am)
if __name__=='__main__':
    am=int(sys.argv[1])
    for x in sys.argv[2:]:
        t,n,*r=x.split('-')
        if t=='galo': limpa_cena(); galo(n); cena_luz(.45 if n=='apagao' else 1.02); orto(-2.2,2.6,-.34,5.36,1002,O+f'f_{x}.png',am)
        else:
            ex=r[0] if r else 'normal'; faz(n,ex if ex in ('feliz','triste') else 'normal',ex if ex!='cara' else 'normal')
            if ex=='cara': orto(-1.62,1.62,2.18,5.42,512,O+f'f_{x}.png',am,2)
            else: orto(-2.05,2.05,-.12,5.72,800,O+f'f_{x}.png',am,3)
