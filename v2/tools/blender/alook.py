import sys;sys.path.insert(0,'/home/claude/art/bl')
from look import *
FZ=14.32
def amats():
    mat('PAPER','wallpaper_d.webp',.8);mat('OAK','oak_d.webp',.55);mat('WAINS','oak_d.webp',.55);mat('WALNUT','oak_d.webp',.45,tint=(.5,.36,.28));mat('FLOOR','parquet_d.webp',.45,tint=(.8,.72,.66));mat('CEIL','oak_d.webp',.7,tint=(.6,.55,.5));mat('VELVET',None,.9,col=(.32,.03,.05));mat('COATA',None,.9,col=(.05,.07,.12));mat('COATB',None,.9,col=(.18,.11,.06));mat('BRASS',None,.25,1,col=(.85,.6,.28));mat('WPAINT',None,.5,col=(.62,.6,.55));mat('HSTONE',None,.7,col=(.55,.5,.44));mat('SOOT',None,.95,col=(.02,.018,.016));mat('LOG',None,.9,col=(.07,.04,.03));mat('RUG','rug_d.webp',.95);mat('DIAL','dials.webp',.5);mat('PAINT','pal.png',.7);mat('HERB',None,.9,col=(.2,.2,.1))
def alights(fire=1,win=0):
    def pt(p,e,c,r=.05):
        e*=2.2
        l=bpy.data.lights.new('l','POINT');l.energy=e;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=p;bpy.context.collection.objects.link(o)
    if fire:
        w=(1,.45,.14);pt((-4.15,16.95,FZ+.35),70*fire,w,.18)
        for x,y,z in((-4.06,17.6,1.5),(-4.06,16.3,1.5)):pt((x,y,FZ+z),5*fire,(1,.6,.26),.02)
        pt((4.0,16.0,FZ+1.42),11*fire,(1,.62,.28),.04);pt((2.25,15.0,FZ+1.25),7*fire,(1,.62,.28),.03)
        for i in range(6):a=i/6*6.283;pt((.1+math.cos(a)*.27,16.9+math.sin(a)*.27,FZ+2.32),4.2*fire,(1,.62,.28),.03)
    if win:
        l=bpy.data.lights.new('w','AREA');l.shape='RECTANGLE';l.size=1.1;l.size_y=2.1;l.energy=60*win;l.color=(1,1,1);o=bpy.data.objects.new('w',l);o.location=(0,13.0,FZ+1.15);o.rotation_euler=(math.pi/2,0,0);o.rotation_euler=Euler((math.radians(90-18),0,math.pi)) if False else Vector((0,1,-.28)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
if __name__=='__main__':
    bpy.ops.wm.open_mainfile(filepath='/home/claude/art/bl/attic.blend');amats();alights(1,.35);world((.1,.16,.3),.1)
    shot('/home/claude/work/a1.png',(3.6,14.0,FZ+1.6),(-2,18.5,FZ+1.1),lens=18,spp=20);shot('/home/claude/work/a2.png',(-3.6,19.3,FZ+1.65),(2.6,15.2,FZ+1.1),lens=18,spp=24)
