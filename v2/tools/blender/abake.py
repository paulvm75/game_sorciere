import sys;sys.path.insert(0,'/home/claude/art/bl')
from alook import *
import numpy as np,time
bpy.ops.wm.open_mainfile(filepath='/home/claude/art/bl/attic.blend');amats();alights(1,0)
S=cyc(96);S.cycles.use_denoising=False;S.cycles.max_bounces=5;S.cycles.diffuse_bounces=5;S.cycles.sample_clamp_indirect=8;S.render.bake.use_pass_color=False;S.render.bake.use_pass_direct=True;S.render.bake.use_pass_indirect=True;S.render.bake.target='VERTEX_COLORS'
# the doors stay closed for the bake; metals would bake black, so everything is baked as a plain diffuse surface
for m in bpy.data.materials:
    if m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                for l in list(n.inputs['Metallic'].links):m.node_tree.links.remove(l)
                n.inputs['Metallic'].default_value=0
V=[o for o in bpy.data.objects if o.type=='MESH']
for o in V:
    if o.data.users>1:o.data=o.data.copy()
    for a in list(o.data.color_attributes):o.data.color_attributes.remove(a)
    for n in('warm','win'):o.data.color_attributes.new(name=n,type='FLOAT_COLOR',domain='POINT')
def bk(n):
    t=time.time()
    for o in V:
        o.data.color_attributes.active_color=o.data.color_attributes[n];bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        try:bpy.ops.object.bake(type='DIFFUSE')
        except Exception as e:print('ERR',o.name,str(e)[:100])
    print(n,round(time.time()-t),flush=True)
world((0,0,0),0);bk('warm')
for l in bpy.data.lights:l.energy=0
alights(0,1);S.cycles.samples=64;bk('win')
exec(open('/home/claude/art/bl/fin.py').read())
for o in V:
    a=o.data.color_attributes['warm'];c=np.empty(len(a.data)*4,np.float32);a.data.foreach_get('color',c);a.data.foreach_set('color',np.minimum(c,3.2))
finish(V,'warm','win','/home/claude/art/bl/attic_out.glb');print('DONE')
