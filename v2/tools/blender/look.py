import sys;sys.path.insert(0,'/home/claude/art/bl')
import bpy,math
from layout import *
from mathutils import Matrix,Vector,Euler
A='/home/claude/game_sorciere/v2/a/'
def img(n,srgb=True):
    i=bpy.data.images.load(A+n,check_existing=True);i.colorspace_settings.name='sRGB' if srgb else 'Non-Color';return i
def mat(k,tex=None,rough=.8,metal=0,alpha=False,em=0,col=(1,1,1),tint=None):
    m=bpy.data.materials.get(k)
    if not m:return
    m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');b=nt.nodes.new('ShaderNodeBsdfPrincipled');b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Base Color'].default_value=(*col,1)
    if tex:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=img(tex);src=t.outputs['Color']
        if tint:x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;nt.links.new(src,x.inputs[6]);x.inputs[7].default_value=(*tint,1);src=x.outputs[2]
        nt.links.new(src,b.inputs['Base Color'])
        if alpha:nt.links.new(t.outputs['Alpha'],b.inputs['Alpha'])
        if em:nt.links.new(t.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=em
    elif em:b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=em
    nt.links.new(b.outputs[0],o.inputs[0])
def mats(win=1.6):
    mat('STONE','stone_d.webp',.85);mat('TRIM',None,.8,col=(.72,.62,.47));mat('ZINC','zinc_d.webp',.45,.3);mat('GLASS',None,.1,col=(.02,.03,.05));mat('LIT','rooms.webp',.8,em=win);mat('SHOPLIT','rooms.webp',.8,em=win*1.5)
    mat('PAINT','pal.png',.5);mat('IRON','iron.webp',.5,alpha=True);mat('SIGN','signs.webp',.5);mat('CLOTH','pal.png',.9);mat('POT','pal.png',.8);mat('COBBLE','cobble_d.webp',.55);mat('SLAB','stone_d.webp',.7,tint=(.42,.44,.5));mat('CURB',None,.7,col=(.3,.31,.34))
    mat('IRONP','pal.png',.4);mat('LAMPGLASS',None,.2,col=(1,.75,.4),em=5);mat('LAMPCORE',None,.2,col=(1,.8,.5),em=40);mat('BARK',None,.9,col=(.16,.14,.11));mat('LEAF','leaves_d.webp',.8,alpha=True);mat('POSTER','posters.webp',.7);mat('TRIMP','pal.png',.4)
def scatter(props=True):
    col=bpy.context.collection
    def inst(n,M):
        for o in [q for q in bpy.data.objects if q.name.startswith('P_'+n+'_') and '.' not in q.name and not q.get('inst')]:
            c=o.copy();c['inst']=1;c.matrix_world=M;col.objects.link(c)
    for x,y,z in LAMPS:inst('lamp',Matrix.Translation((x,y,z)))
    for x,y,r,s,k in TREES:inst('tree%d'%k,Matrix.Translation((x,y,.15))@Matrix.Rotation(r,4,'Z')@Matrix.Scale(s,4))
    for n,l in PROPS.items():
        for x,y,r in l:inst(n,Matrix.Translation((x,y,1.13 if n=='books' else .18 if (y<-5 or(8.5<y<13.1 and not(30<x<66))) else .03))@Matrix.Rotation(r,4,'Z'))
    for o in list(bpy.data.objects):
        if o.name.startswith('P_') and not o.get('inst'):o.hide_render=True;o.location.z=-100
def lights(e=60):
    for i,(x,y,z) in enumerate(LAMPS):
        l=bpy.data.lights.new('L%d'%i,'POINT');l.energy=e;l.color=(1,.62,.28);l.shadow_soft_size=.12;o=bpy.data.objects.new('L%d'%i,l);o.location=(x,y,z+3.95);bpy.context.collection.objects.link(o)
def world(c,s):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;n=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');n.inputs[0].default_value=(*c,1);n.inputs[1].default_value=s
    o=w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld');w.node_tree.links.new(n.outputs[0],o.inputs[0])
def cyc(spp):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.cycles.transparent_max_bounces=12;s.render.threads_mode='FIXED';s.render.threads=2;return s
def shot(path,pos,to,w=960,h=540,lens=24,spp=24):
    s=cyc(spp);c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(to)-Vector(pos)).to_track_quat('-Z','Y').to_euler();s.camera=o;s.render.resolution_x=w;s.render.resolution_y=h;s.render.filepath=path;s.view_settings.view_transform='AgX';bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    bpy.ops.wm.open_mainfile(filepath='/home/claude/art/bl/quay.blend');mats();scatter();lights();world((.10,.16,.30),.35)
    m=bpy.data.lights.new('m','SUN');m.energy=.5;m.color=(.6,.75,1);m.angle=.01;o=bpy.data.objects.new('m',m);o.rotation_euler=Euler((.9,.0,.7));bpy.context.collection.objects.link(o)
    shot('/home/claude/work/q1.png',(-20,-3,1.8),(20,8,6));shot('/home/claude/work/q2.png',(40,-6,2.2),(52,28,7));shot('/home/claude/work/q3.png',(0,-8,2),(0,13,9))
