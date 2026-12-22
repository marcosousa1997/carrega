from base import *
def botao(cor,quadro):
    s=limpa(); prem=quadro==2
    ouro=mat('ouro','#FFC54A',.22,1); cromo=mat('cromo','#E6E8FF',.08,1); verm=mat('v','#E23B30',.32,0,.6); creme=mat('c','#FFF1D8',.35,0,.5); poco=mat('p','#1B1740',.5); topo=mat('topo','#2C2870',.35,0,.7)
    lado=[(2.02,0)]+arco(2.02,.12,.12,-90,0,4)+[(2.14,.42)]+arco(2.02,.42,.12,0,90,5)
    torno(lado,None,96,'lado',[verm,creme],lambda i,k:(i//4)%2)
    anel(2.03,.075,(0,0,.56),ouro)
    torno([(2.0,.55),(1.5,.62),(1.46,.5),(1.46,.2)],topo,96)
    n=18; botao.p=[]
    for i in range(n):
        a=2*math.pi*(i+.5)/n; lig=prem or i%2==quadro; pt=(1.74*math.cos(a),1.74*math.sin(a),.69); botao.p+=[pt] if lig and (prem or pt[1]<1.35) else []; esfera(.095,(1.74*math.cos(a),1.74*math.sin(a),.64),mat(f'l{i}','#FFD27A' if lig else '#8A6A3A',.25,0,.4,'#FF9A1C',2.2 if lig else .2),20); anel(.1,.03,(1.74*math.cos(a),1.74*math.sin(a),.6),ouro)
    anel(1.48,.09,(0,0,.62),cromo); cilindro(1.46,.1,(0,0,.3),poco,b=0)
    z=.36 if prem else .74; H=1.0; R=1.34
    d=mat('d',CORES[cor],.16,0,1,CORES[cor],(.75 if cor=='amarelo' else 1.5) if prem else .25,.25)
    torno([(R,z-.7),(R,z)]+[(R*math.cos(t)**.82 if t<1.5707 else 0,z+H*math.sin(t)) for t in [i*math.pi/2/28 for i in range(1,29)]],d,128)
    luzes(); chao(0); camara(47,16,(0,0,.62),122)
if __name__=='__main__':
    a=sys.argv[1:]; 
    for c in a[0].split(','):
        for q in (int(x) for x in a[1].split(',')): botao(c,q); tira(f'/home/claude/render/out/botao-{c}-{q}.png',600,540,int(a[2]) if len(a)>2 else 48); halos(f'/home/claude/render/out/botao-{c}-{q}.png',botao.p,34 if q==2 else 30)
