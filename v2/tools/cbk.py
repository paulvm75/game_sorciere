import sys;sys.path.insert(0,'/home/claude/art/bl')
from clook import *
import numpy as np,time
bpy.ops.wm.open_mainfile(filepath='/home/claude/art/bl/cata.blend');cm();cl(1,0);glowoff()
S=cyc(72);S.cycles.use_denoising=False;S.cycles.max_bounces=5;S.cycles.diffuse_bounces=5;S.cycles.sample_clamp_indirect=8;S.render.bake.use_pass_color=False;S.render.bake.use_pass_direct=True;S.render.bake.use_pass_indirect=True;S.render.bake.target='VERTEX_COLORS'
V=[o for o in bpy.data.objects if o.type=='MESH' and o.name!='C_GLOW']
# finer floor for the pool of moonlight
for o in V:
    for n in('warm','moon'):o.data.color_attributes.new(name=n,type='FLOAT_COLOR',domain='POINT')
def bk(n):
    t=time.time()
    for o in V:
        o.data.color_attributes.active_color=o.data.color_attributes[n];bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='DIFFUSE')
    print(n,round(time.time()-t),flush=True)
world((0,0,0),0);bk('warm')
for l in bpy.data.lights:l.energy=0
cl(0,1);S.cycles.samples=48;bk('moon')
exec(open('/home/claude/art/bl/fin.py').read())
finish(V,'warm','moon','/home/claude/art/bl/cata_out.glb',extra=[bpy.data.objects['C_GLOW']]);print('DONE')
