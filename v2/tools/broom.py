# the broom of the film: worn red-brown handle with its knots and rounded end, a flared straw collar, three turns of dark cord, a full fan of golden straw in pointed tufts
# handle points to -Y (= +Z in three.js), origin where she sits
import bpy,math,random,sys
from math import sin,cos,pi,tau
random.seed(7);R=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
V=[];F=[];C=[]
def ring(c,u,w,r,n,col):
    b=len(V)
    for i in range(n):
        a=i/n*tau;k=r(a) if callable(r) else r;V.append(tuple(c[j]+u[j]*cos(a)*k+w[j]*sin(a)*k for j in range(3)));C.append(col(a) if callable(col) else col)
    return b
def link(a,b,n):
    for i in range(n):F.append((a+i,a+(i+1)%n,b+(i+1)%n,b+i))
mix=lambda a,b,t:tuple(x+(y-x)*t for x,y in zip(a,b));cl=lambda x:max(0,min(1,x))
U=(1,0,0);W=(0,0,1)
# s runs along the axis, forward positive
bend=lambda s:(.012*sin(s*3.1+.6),.030*sin((s+.4)*1.75)-.012)
P=lambda s,x=0,z=0:(bend(s)[0]*(s>-.4)+x,-s,bend(s)[1]+z)
knots=[(-.02,.7,.007),(.33,3.6,.009),(.71,1.9,.006),(.98,5.0,.006)]
N=18;prev=None;S0,S1=-.52,1.22;M=150
def rad(s,a):
    r=.0262+.0025*sin(s*5)+.0012*sin(a*3+s*9)+.0008*sin(a*7-s*31)
    for ks,ka,kh in knots:r+=kh*math.exp(-((s-ks)/.022)**2)*(.35+.65*max(0,cos(a-ka)))
    if s>1.17:r*=math.sqrt(max(0,1-((s-1.17)/.052)**2))*.97+.0
    return r
def wood(s,a):
    g=.5+.5*sin(a*9+sin(s*11)*1.7+s*3);g2=.5+.5*sin(a*23+s*47+sin(s*29)*2)
    c=mix((.150,.055,.026),(.40,.170,.080),.35+.4*g+.25*g2)
    c=mix(c,(.56,.29,.15),.40*max(0,sin(a+.4))**3)              # polished by hands on the top
    for ks,ka,kh in knots:c=mix(c,(.07,.026,.014),.75*math.exp(-((s-ks)/.013)**2)*max(0,cos(a-ka)))
    if .45<s<.80:c=mix(c,(.52,.25,.125),.30)
    if s>1.16:c=mix(c,(.62,.36,.20),.55)
    if s<-.28:c=mix(c,(.05,.022,.012),cl((-.28-s)/.12))
    return c
for i in range(M+1):
    s=S0+(S1-S0)*i/M;b=ring(P(s),U,W,lambda a:max(.0004,rad(s,a)),N,lambda a:wood(s,a))
    if prev is not None:link(b,prev,N)
    prev=b
# cord: three turns, laid like rope
for t,(s,r) in enumerate([(-.405,.0535),(-.428,.055),(-.451,.0555)]):
    K=72;pr=None;first=None
    for i in range(K):
        a=i/K*tau;c=(cos(a)*r,-s,sin(a)*r+bend(s)[1]);u=(cos(a),0,sin(a));w=(0,1,0)
        def rr(b,a=a):return .0118*(1+.14*sin(a*26+b*1+t))
        q=ring(c,u,w,rr,8,lambda b,a=a:mix((.055,.022,.014),(.27,.125,.070),cl(.35+.5*sin(a*26+b)+.4*cos(b))))
        if pr is not None:link(pr,q,8)
        else:first=q
        pr=q
    link(pr,first,8)
# straw. radius profile along the axis (s), then tufts that gather into points
def prof(s):
    pts=[(-.235,.092),(-.30,.074),(-.37,.048),(-.43,.041),(-.50,.054),(-.60,.098),(-.74,.142),(-.90,.156),(-1.05,.140),(-1.20,.100)]
    if s>=pts[0][0]:return pts[0][1]
    for (a,ra),(b,rb) in zip(pts,pts[1:]):
        if s>=b:
            t=(a-s)/(a-b);t=t*t*(3-2*t);return ra+(rb-ra)*t
    return pts[-1][1]
TUFT=[(R(0,tau),R(.55,1),R(-1.20,-.98)) for _ in range(44)]
def strand(a,k,s0,s1,tf,th,shade):
    seg=8;pr=None
    for i in range(seg+1):
        t=i/seg;s=s0+(s1-s0)*t;r=prof(s)*k
        if tf and s<-.62:
            q=cl((-.62-s)/(-.62-tf[2]))**1.6*.86;da=math.atan2(sin(tf[0]-a),cos(tf[0]-a));aa=a+da*q;r=r*(1-q)+prof(s)*tf[1]*q
        else:aa=a
        wob=.004*sin(t*7+a*5)
        c=(cos(aa)*(r+wob),-s,sin(aa)*(r+wob)*.92+bend(max(s,-.4))[1]-max(0,(-.5-s))*.05)
        u=(-sin(aa),0,cos(aa));w=(cos(aa),0,sin(aa));wd=th*(1 if t<.55 else 1-(t-.55)/.45*.93)
        if s>-.30:wd*=.55+.45*cl((-.235-s)/-.065+1) if False else .8
        g=(.5+.5*sin(a*37+s*9));deep=cl((k-.35)/.65)
        col=mix((.30,.165,.055),(.80,.585,.270),cl(.15+.55*deep+.30*g)*shade*(.55+.45*deep))
        col=mix(col,(.93,.76,.43),.45*cl((t-.6)/.4)*deep)
        col=mix(col,(.13,.065,.026),.80*math.exp(-((s+.43)/.055)**2))
        if s>-.30:col=mix(col,(.95,.80,.50),.35)
        b=len(V)
        for e,h in((1,-.15),(0,.75),(-1,-.15)):V.append(tuple(c[j]+u[j]*wd*e+w[j]*wd*h for j in range(3)));C.append(mix(col,(.10,.05,.02),.35) if e else col)
        if pr is not None:
            F.append((pr,pr+1,b+1,b));F.append((pr+1,pr+2,b+2,b+1));F.append((pr+2,pr,b,b+2))
        pr=b
for i in range(430):
    a=R(0,tau);k=R(.62,1.04) if i%4 else R(.2,.6);tf=min(TUFT,key=lambda q:abs(math.atan2(sin(q[0]-a),cos(q[0]-a)))+abs(q[1]-k)*.5)
    strand(a,k,-.40,tf[2]+R(-.05,.10),tf,R(.0065,.0105),R(.75,1.05))
for i in range(70):                                              # stray ones
    a=R(0,tau);strand(a,R(.95,1.18),-.42,R(-.88,-.66),None,R(.004,.006),R(.8,1.1))
for i in range(84):                                              # the collar, flared like a crown of straw
    a=i/84*tau+R(-.05,.05);strand(a,R(.82,1.06),-.44,R(-.262,-.225),None,R(.0065,.0095),R(.85,1.1))
me=bpy.data.meshes.new('broom');me.from_pydata(V,[],F);me.update();ca=me.color_attributes.new('COL','FLOAT_COLOR','POINT')
for i,c in enumerate(C):ca.data[i].color=(*c,1)
for p in me.polygons:p.use_smooth=True
ob=bpy.data.objects.new('broom',me);bpy.context.collection.objects.link(ob)
bpy.context.view_layer.objects.active=ob;ob.select_set(True)
import bmesh
bm=bmesh.new();bm.from_mesh(me);
# only the handle and cord need consistent normals; straw prisms are fine as they are
bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
mat=bpy.data.materials.new('BROOM');mat.use_nodes=True;me.materials.append(mat);nt=mat.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='COL';bs=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];nt.links.new(at.outputs[0],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.6
print('tris',sum(len(p.vertices)-2 for p in me.polygons),len(V))
bpy.ops.export_scene.gltf(filepath='/home/claude/art/m/broom_r.glb',export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False)
if '--r' in sys.argv:
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=True;sc.render.resolution_x=1300;sc.render.resolution_y=560;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.55,.6,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
    l=bpy.data.lights.new('l','SUN');l.energy=3.2;l.color=(1,.9,.75);lo=bpy.data.objects.new('l',l);lo.rotation_euler=(.7,.5,.3);sc.collection.objects.link(lo)
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;c.lens=60;co.location=(3.6,-.05,.6);co.rotation_euler=(1.40,0,pi/2);sc.view_settings.view_transform='Standard'
    sc.render.filepath='/home/claude/art/br/r1.png';bpy.ops.render.render(write_still=True)
    co.location=(.62,.35,.45);c.lens=42;import mathutils;co.rotation_euler=(mathutils.Vector((0,.66,-.02))-co.location).to_track_quat('-Z','Y').to_euler();sc.render.filepath='/home/claude/art/br/r2.png';bpy.ops.render.render(write_still=True)
