# puts a small skeleton in a generated animal: distance weights along bone segments, smoothed over the surface
import bpy,sys,json,numpy as np
from mathutils import Vector
name=sys.argv[1];D='/home/claude/art/m/'
cfg=json.load(open(D+name+'.json'))
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=D+name+'.glb')
o=[q for q in bpy.data.objects if q.type=='MESH' and q.name!='Icosphere'][0];bpy.context.view_layer.objects.active=o;o.select_set(True)
if o.parent:
    mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for q in list(bpy.data.objects):
    if q is not o:bpy.data.objects.remove(q)
me=o.data;n=len(me.vertices);co=np.empty(n*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
B=cfg['bones'];names=[b[0] for b in B]
def seg(p,a,b):
    a=np.array(a);b=np.array(b);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-(a+t[:,None]*d),axis=1)
W=np.zeros((n,len(B)),np.float32)
for i,b in enumerate(B):
    nm,par,h,t,r=b[:5];opt=b[5] if len(b)>5 else {}
    d=seg(co,h,t)/r;w=1/(d**cfg.get('pow',5)+1e-4)
    if 'side' in opt:w*=(co[:,0]*opt['side']>-.02)
    if 'zmax' in opt:w*=1/(1+np.exp((co[:,2]-opt['zmax'])/opt.get('soft',.03)))
    if opt.get('none'):w*=0
    if 'plane' in opt:# keep what lies on the far side of a plane: normal and offset
        N=np.array(opt['plane'][:3]);w*=1/(1+np.exp(-((co@N)-opt['plane'][3])/opt.get('soft',.02)))
    if 'cut' in opt:
        N=np.array(opt['cut'][:3]);w*=1/(1+np.exp(((co@N)-opt['cut'][3])/opt.get('soft',.02)))
    W[:,i]=w
W/=W.sum(1,keepdims=True)
# weld map for smoothing across uv seams
key=np.round(co*5000).astype(np.int64);u,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();m=len(u);WW=np.zeros((m,len(B)));cnt=np.bincount(inv,minlength=m)
for i in range(len(B)):WW[:,i]=np.bincount(inv,W[:,i],m)/cnt
E=np.empty(len(me.edges)*2,np.int32);me.edges.foreach_get('vertices',E);E=inv[E].reshape(-1,2);E=E[E[:,0]!=E[:,1]]
deg=np.bincount(E.ravel(),minlength=m)+1e-6
for it in range(cfg.get('smooth',14)):
    N2=np.zeros_like(WW)
    for i in range(len(B)):N2[:,i]=np.bincount(E[:,0],WW[E[:,1],i],m)+np.bincount(E[:,1],WW[E[:,0],i],m)
    WW=.5*WW+.5*N2/deg[:,None]
W=WW[inv]
idx=np.argsort(-W,1)[:,4:];np.put_along_axis(W,idx,0,1);W[W<.02]=0;W/=W.sum(1,keepdims=True)
arm=bpy.data.armatures.new('RIGA');ao=bpy.data.objects.new('RIG',arm);bpy.context.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
# every bone points up the same way (no rest rotation), so that code can turn them in plain axes
eb={}
for b in B:
    e=arm.edit_bones.new(b[0]);e.head=b[2];e.tail=Vector(b[2])+Vector((0,.05,0));e.roll=0;eb[b[0]]=e
    if b[1]:e.parent=eb[b[1]]
bpy.ops.object.mode_set(mode='OBJECT')
for i,nm in enumerate(names):
    g=o.vertex_groups.new(name=nm);nz=np.nonzero(W[:,i])[0]
    for v in nz:g.add([int(v)],float(W[v,i]),'REPLACE')
o.parent=ao;md=o.modifiers.new('a','ARMATURE');md.object=ao
bpy.ops.export_scene.gltf(filepath=D+name+'_r.glb',export_format='GLB',export_yup=True,export_animations=False,export_def_bones=False,export_rest_position_armature=True)
print('RIGGED',n,len(B))
