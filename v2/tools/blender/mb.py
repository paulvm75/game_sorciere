# small mesh builder: per material vertex/face/uv lists, with a transform stack (Blender axes: x along the quay, y north, z up)
import bpy,math,random
import numpy as np
from mathutils import Matrix,Vector
class MB:
    def __init__(s): s.m={}; s.T=Matrix.Identity(4); s.st=[]
    def push(s,M): s.st.append(s.T.copy()); s.T=s.T@M
    def pop(s): s.T=s.st.pop()
    def _g(s,mat): return s.m.setdefault(mat,{'v':[],'f':[],'uv':[]})
    def poly(s,mat,pts,uv=None,scale=1/3,flip=False):
        g=s._g(mat); P=[s.T@Vector(p) for p in pts]
        if uv is None:
            n=(P[1]-P[0]).cross(P[2]-P[0]); a=[abs(n.x),abs(n.y),abs(n.z)]
            if a[2]>=max(a[0],a[1]): uv=[(p.x*scale,p.y*scale) for p in P]
            elif a[1]>=a[0]: uv=[(p.x*scale,p.z*scale) for p in P]
            else: uv=[(p.y*scale,p.z*scale) for p in P]
        i=len(g['v']); g['v']+= [tuple(p) for p in P]; idx=list(range(i,i+len(P)))
        if flip: idx=idx[::-1]; uv=list(uv)[::-1]
        g['f'].append(idx); g['uv']+=list(uv)
    def box(s,mat,x0,x1,y0,y1,z0,z1,uv=None,scale=1/3,skip=''):
        # skip: letters of faces to leave out  (b)ottom (t)op (s)outh -y (n)orth +y (w)est (e)ast
        q=lambda k,*p: (k not in skip) and s.poly(mat,p,[uv]*4 if uv else None,scale)
        q('s',(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)); q('n',(x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1))
        q('w',(x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1)); q('e',(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1))
        q('t',(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)); q('b',(x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(x0,y0,z0))
    def sweep(s,mat,prof,x0,x1,seg=1.2,uv=None,caps=True):
        # profile [(y,z)...] swept along x; y negative = outward (south)
        n=max(1,int(round((x1-x0)/seg)))
        for i in range(n):
            a=x0+(x1-x0)*i/n;b=x0+(x1-x0)*(i+1)/n
            for (y0,z0),(y1,z1) in zip(prof,prof[1:]):
                s.poly(mat,[(a,y0,z0),(b,y0,z0),(b,y1,z1),(a,y1,z1)],[uv]*4 if uv else None)
        if caps:
            s.poly(mat,[(x0,y,z) for y,z in prof][::-1],[uv]*len(prof) if uv else None); s.poly(mat,[(x1,y,z) for y,z in prof],[uv]*len(prof) if uv else None)
    def lathe(s,mat,prof,cx,cy,z0,seg=12,uv=None,sx=1,sy=1):
        for i in range(seg):
            a=i/seg*2*math.pi;b=(i+1)/seg*2*math.pi
            for (r0,h0),(r1,h1) in zip(prof,prof[1:]):
                p=[(cx+math.cos(a)*r0*sx,cy+math.sin(a)*r0*sy,z0+h0),(cx+math.cos(b)*r0*sx,cy+math.sin(b)*r0*sy,z0+h0),(cx+math.cos(b)*r1*sx,cy+math.sin(b)*r1*sy,z0+h1),(cx+math.cos(a)*r1*sx,cy+math.sin(a)*r1*sy,z0+h1)]
                if r0<1e-4: p=[p[0],p[2],p[3]]
                elif r1<1e-4: p=p[:3]
                s.poly(mat,p,[uv]*len(p) if uv else [(i/seg*2,h0)]*len(p))
    def tube(s,mat,pts,rad,seg=6,uv=None):
        rings=[];n=len(pts)
        for i,p in enumerate(pts):
            p=Vector(p);d=(Vector(pts[min(n-1,i+1)])-Vector(pts[max(0,i-1)])).normalized();a=d.cross(Vector((0,0,1)));a=a if a.length>.05 else d.cross(Vector((1,0,0)));a.normalize();b=d.cross(a);r=rad[i] if hasattr(rad,'__len__') else rad
            rings.append([p+a*math.cos(k/seg*2*math.pi)*r+b*math.sin(k/seg*2*math.pi)*r for k in range(seg)])
        L=0
        for i in range(n-1):
            l=(Vector(pts[i+1])-Vector(pts[i])).length
            for k in range(seg):
                s.poly(mat,[rings[i][k],rings[i+1][k],rings[i+1][(k+1)%seg],rings[i][(k+1)%seg]],[uv]*4 if uv else [(k/seg,L),(k/seg,L+l),((k+1)/seg,L+l),((k+1)/seg,L)])
            L+=l
    def build(s,prefix,merge=1e-4,smooth=()):
        out=[]
        for k,g in s.m.items():
            me=bpy.data.meshes.new(prefix+k);me.from_pydata(g['v'],[],g['f']);uvl=me.uv_layers.new(name='UVMap');uvl.data.foreach_set('uv',np.array(g['uv'],np.float32).ravel()) if len(g['uv'])==len(me.loops) else print('uv mismatch',k)
            o=bpy.data.objects.new(prefix+k,me);bpy.context.collection.objects.link(o)
            m=bpy.data.materials.get(k) or bpy.data.materials.new(k);me.materials.append(m)
            if k in smooth:
                import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=merge);bm.to_mesh(me);bm.free();me.shade_smooth()
            out.append(o)
        return out
# palette: one 16x1 strip of colours for every painted part
PAL=['0d0f12','23443a','4a1720','1c2c4a','5c4526','d8d2c4','b0803a','7a3326','2b2622','8a8578','36403c','c9b48a','14252b','6b1d1d','e8c67a','3a3a40']
def pal(i): return ((i+.5)/16,.5)
