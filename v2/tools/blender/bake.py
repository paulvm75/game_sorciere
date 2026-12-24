import sys;sys.path.insert(0,'/home/claude/art/bl')
from look import *
import numpy as np,time
bpy.ops.wm.open_mainfile(filepath='/home/claude/art/bl/quay.blend');mats(win=2.2);scatter();lights(260)
# keep the light bulbs clear of their own glass
for o in bpy.data.objects:
    if 'LAMPGLASS' in o.name or 'LAMPCORE' in o.name or (o.name.startswith('P_lamp') and 'IRONP' in o.name):o.hide_render=True
S=cyc(48);S.cycles.use_denoising=False;S.cycles.max_bounces=3;S.cycles.diffuse_bounces=3;S.cycles.sample_clamp_indirect=6;S.render.bake.use_pass_color=False;S.render.bake.use_pass_direct=True;S.render.bake.use_pass_indirect=True;S.render.bake.margin=3
V=[o for o in bpy.data.objects if (o.name.startswith('F_') and o.name[2:] in('STONE','TRIM','ZINC','PAINT','CLOTH','POT','SIGN')) or (o.name.startswith('G_') and o.name[2:] in('STONE','TRIM','CURB','PAINT'))]
Gd=[bpy.data.objects['G_COBBLE'],bpy.data.objects['G_SLAB']]
W,H=3072,768
for o in Gd:
    u=o.data.uv_layers.new(name='LM');co=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',co);co=co.reshape(-1,3);vi=np.empty(len(o.data.loops),np.int32);o.data.loops.foreach_get('vertex_index',vi);c=co[vi];uv=np.stack([(c[:,0]+94)/187.0,(c[:,1]+15)/44.0],1).astype(np.float32)
    # vertical faces (the quay wall top band) collapse to a line: harmless
    u.data.foreach_set('uv',uv.ravel());o.data.uv_layers.active=u
def sel(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
for o in V:
    for n in('lamp','sky'):o.data.color_attributes.new(name=n,type='FLOAT_COLOR',domain='POINT')
def bakeV(n):
    for o in V:
        t=time.time();o.data.color_attributes.active_color_index=[a.name for a in o.data.color_attributes].index(n);sel(o);S.render.bake.target='VERTEX_COLORS';bpy.ops.object.bake(type='DIFFUSE');print(n,o.name,round(time.time()-t,1),flush=True)
def bakeG(n):
    im=bpy.data.images.new('lm_'+n,W,H,float_buffer=True);im.colorspace_settings.name='Non-Color'
    for k,o in enumerate(Gd):
        m=o.data.materials[0];t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.nodes.active=t;sel(o);S.render.bake.target='IMAGE_TEXTURES';S.render.bake.use_clear=(k==0);q=time.time();bpy.ops.object.bake(type='DIFFUSE');print(n,o.name,round(time.time()-q,1),flush=True);m.node_tree.nodes.remove(t)
    a=np.empty(W*H*4,np.float32);im.pixels.foreach_get(a);np.save('/home/claude/art/bl/g_%s.npy'%n,a.reshape(H,W,4)[:,:,:3])
world((0,0,0),0);S.cycles.samples=64;bakeV('lamp');S.cycles.samples=24;bakeG('lamp')
for l in bpy.data.lights:l.energy=0
for n in('LIT','SHOPLIT','LAMPGLASS','LAMPCORE'):
    for q in bpy.data.materials[n].node_tree.nodes:
        if q.type=='BSDF_PRINCIPLED':q.inputs['Emission Strength'].default_value=0
world((1,1,1),1);S.cycles.max_bounces=2;S.cycles.samples=48;bakeV('sky');S.cycles.samples=16;bakeG('sky')

exec(open('/home/claude/art/bl/fin.py').read())
finish(V,'lamp','sky','/home/claude/art/bl/quay_out.glb',extra=[o for o in bpy.data.objects if o.name in('F_GLASS','F_LIT','F_SHOPLIT','F_IRON','G_COBBLE','G_SLAB') or (o.name.startswith('P_') and '.' not in o.name and not o.get('inst'))]);print('DONE')
