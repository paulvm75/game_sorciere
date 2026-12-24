import sys;sys.path.insert(0,'/home/claude/art/bl')
from look import *
import json
J=json.load(open('/home/claude/art/bl/cata_l.json'))
def cm():
    mat('STONE','stone_d.webp',.85,tint=(.62,.58,.54));mat('BONES','bones_d.webp',.8);mat('FLOOR','stone_d.webp',.5,tint=(.42,.40,.40));mat('SKULL',None,.7,col=(.55,.45,.32));mat('WAX',None,.5,col=(.7,.6,.42));mat('IRON',None,.5,col=(.03,.03,.035));mat('BLACK',None,.9,col=(.005,.005,.005));mat('GLOW',None,.3,col=(1,.6,.25),em=6)
def cl(w=1,m=0):
    def pt(p,e,c,r):
        l=bpy.data.lights.new('l','POINT');l.energy=e;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=p;bpy.context.collection.objects.link(o)
    if w:
        for p in J['lan']:pt((p[0],p[1],p[2]+.03),700*w,(1,.55,.22),.1)
        for i,p in enumerate(J['can']):
            if i%7 in(1,5):pt((p[0]*.985,p[1]*.985,p[2]+.05),34*w,(1,.52,.2),.04)
        for a in J['tun']:pt((math.cos(a)*25,math.sin(a)*25,2.6),120*w,(1,.4,.14),.2)
    if m:
        l=bpy.data.lights.new('s','SPOT');l.energy=26000*m;l.spot_size=.5;l.spot_blend=.4;l.shadow_soft_size=.6;o=bpy.data.objects.new('s',l);o.location=(0,0,26);bpy.context.collection.objects.link(o)
def glowoff():
    for o in bpy.data.objects:
        if o.name=='C_GLOW':o.hide_render=True
if __name__=='__main__':
    bpy.ops.wm.open_mainfile(filepath='/home/claude/art/bl/cata.blend');cm();cl(1,.5);world((0,0,0),0)
    shot('/home/claude/work/c1.png',(3,-14,1.8),(-2,8,4),lens=17,spp=20);shot('/home/claude/work/c2.png',(-8,4,1.7),(-16,-7,2.2),lens=20,spp=20)
