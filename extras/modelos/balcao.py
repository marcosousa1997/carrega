from base import *
import random
def balcao():
    limpa(); random.seed(4); s=bpy.context.scene
    def madeira(k,a,b):
        m=mat(f'w{k}',a,.42,0,.25); nt=m.node_tree; w=nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=.7; w.inputs['Distortion'].default_value=7; w.inputs['Detail'].default_value=4; w.inputs['Phase Offset'].default_value=k*3.1; w.bands_direction='X'; r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=lin(a); r.color_ramp.elements[1].color=lin(b); t=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,.18,1); mp.inputs['Location'].default_value=(k*2.7,k,0); nt.links.new(t.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs[0],w.inputs['Vector']); nt.links.new(w.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); return m
    ms=[madeira(0,'#6B3A22','#8E5231'),madeira(1,'#5F331F','#7F4829'),madeira(2,'#754026','#9A5C38')]
    for i in range(-7,8): bloco(1.16,9,.3,(i*1.2,-1.6,-.15),ms[(i*7)%3],.05)
    bloco(20,.35,.62,(0,2.95,.02),mat('v','#E23B30',.3,0,.7),.12); ouro=mat('o','#FFC54A',.22,1); bloco(20,.14,.14,(0,2.74,.3),ouro,.05)
    luz((0,1.5,6.5),2.2,620,'#FFD9A0',(0,-1,0)); luz((-6,-4,6),4,160,'#FFB26B'); luz((6,-4,6),4,160,'#8F8BFF'); [setattr(o,'visible_glossy',False) for o in bpy.data.objects if o.type=='LIGHT']; camara(47,17,(0,-.75,0),64)
balcao(); tira('/home/claude/render/out/balcao.png',900,760,24)
