import bpy,math,random,sys
import numpy as np
from mathutils import Vector,noise
random.seed(3);D='/home/claude/art/m/';what=sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
mb=bpy.data.metaballs.new('b');mb.resolution=.022;mb.threshold=.6;mo=bpy.data.objects.new('b',mb);bpy.context.collection.objects.link(mo)
def ball(x,y,z,r,sx=1,sy=1,sz=1):
    e=mb.elements.new(type='ELLIPSOID');e.co=(x,y,z);e.radius=r*1.55;e.size_x=sx;e.size_y=sy;e.size_z=sz;return e
def chain(a,b,r0,r1,n=6):
    a=Vector(a);b=Vector(b)
    for i in range(n):
        t=i/(n-1);p=a.lerp(b,t);e=mb.elements.new(type='BALL');e.co=p;e.radius=(r0+(r1-r0)*t)*1.75
extra=[]
def cone(p,d,L,r,col,bend=.0,seg=7,ring=5):extra.append((p,d,L,r,col,bend,seg,ring))
if what=='pig':
    ball(0,.18,.62,.30,1,1.35,1.02);ball(0,-.16,.66,.30,1.02,1.0,1.08);ball(0,.45,.60,.24,1,.9,1)
    ball(0,-.48,.66,.20,1,1.05,1);chain((0,-.58,.62),(0,-.84,.55),.13,.105);ball(0,-.88,.55,.10,1.1,.45,1.0)
    chain((0,-.55,.52),(0,-.80,.44),.08,.05)
    for s in(-1,1):
        chain((s*.17,-.22,.55),(s*.19,-.24,.30),.12,.07);chain((s*.19,-.24,.30),(s*.19,-.25,.06),.062,.05);ball(s*.19,-.28,.04,.06,1,1.25,.7)
        chain((s*.16,.42,.56),(s*.19,.50,.32),.14,.08);chain((s*.19,.50,.32),(s*.19,.44,.06),.062,.05);ball(s*.19,.41,.04,.06,1,1.25,.7)
        cone((s*.13,-.50,.80),(s*.75,-.15,.75),.24,.085,'ear',.5);cone((s*.075,-.80,.50),(s*.45,-.35,.8),.20,.024,'tusk',.8);cone((s*.055,-.74,.52),(s*.5,-.2,.8),.11,.015,'tusk',.6)
        for k in range(5):cone((s*(.05+.008*k),-.84+k*.045,.485),(s*.1,-.1,-1),.045,.011,'tusk')
        ball(s*.10,-.60,.72,.045)
    for i in range(26):
        t=i/25;y=-.52+t*1.05;z=.86+.10*math.sin((1-t)*2.4)-t*.05
        for j in range(3):cone((random.uniform(-.045,.045),y,z-.06),(random.uniform(-.3,.3),.55,.9),random.uniform(.10,.20)*(1.2-t*.6),.014,'hair',.2,4,3)
else:
    ball(0,.42,.52,.30,1,1.25,.95);ball(0,.0,.46,.17,1.1,1.2,.75);ball(0,-.20,.46,.11,1.1,.9,.8)
    for s in(-1,1):cone((s*.05,-.28,.42),(s*.15,-.4,-1),.17,.035,'tusk',.5)
    for i in range(70):
        a=random.uniform(0,6.28);h=random.uniform(-.2,1);r=math.sqrt(max(0,1-h*h));n=Vector((math.cos(a)*r,math.sin(a)*r,h));p=Vector((0,.42,.52))+Vector((n.x*.27,n.y*.34,n.z*.25));cone(tuple(p),tuple(n+Vector((0,.5,.2))),random.uniform(.06,.14),.008,'hair',.1,4,3)
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(mo.evaluated_get(dg));bpy.data.objects.remove(mo)
V=[tuple(v.co) for v in me.vertices];F=[tuple(p.vertices) for p in me.polygons];C=[];part=[]
def body(p):
    p=Vector(p);n=noise.fractal(p*3.2,1,2,4);n2=noise.fractal(p*11,1,2,3)
    if what=='pig':
        base=Vector((.17,.062,.055));dark=Vector((.022,.014,.018));k=min(1,max(0,(.60-p.z)*2.2+n*.9+.30));c=base.lerp(dark,k);c=c*(1+.35*n2)
        if p.y<-.86:c=Vector((.20,.055,.05))
        if p.z<.07:c=Vector((.02,.016,.016))
    else:
        c=Vector((.05,.035,.055))*(1+.5*n2);q=abs(p.x)/(.05+.10*abs(math.sin(p.y*17)));
        if p.y>.1 and p.z>.6 and q<1:c=Vector((.55,.10,.05))
    return c
V2=[]
for p in V:
    q=Vector(p);n=noise.fractal(q*9,1,2,3)*.010+noise.fractal(q*26,1,2,2)*.004;V2.append(q)
me2=bpy.data.meshes.new('m');me2.from_pydata(V,[],F);me2.update();no=[v.normal.copy() for v in me2.vertices]
V=[tuple(Vector(p)+n*(noise.fractal(Vector(p)*9,1,2,3)*.012+noise.fractal(Vector(p)*24,1,2,2)*.005)) for p,n in zip(V,no)];C=[body(p) for p in V];part=['body']*len(V)
COL={'ear':(.10,.035,.035),'tusk':(.62,.52,.36),'hair':(.03,.022,.025)}
for(p,d,L,r,col,bend,seg,ring)in extra:
    p=Vector(p);d=Vector(d).normalized();a=d.cross(Vector((0,0,1)));a=a if a.length>.05 else Vector((1,0,0));a.normalize();b=d.cross(a);i0=len(V)
    for i in range(ring+1):
        t=i/ring;c=p+d*L*t+Vector((0,0,1))*bend*L*t*t*.5;rr=r*(1-t)**.75+.0006
        for k in range(seg):
            an=k/seg*6.2832;w=(.30 if col=='ear' else 1);V.append(tuple(c+a*math.cos(an)*rr*(1.0 if col!='ear' else 1.0)+b*math.sin(an)*rr*w));m=1-.55*t if col=='tusk' and False else 1;C.append(Vector(COL[col])*(1.1-.35*(1-t) if col=='tusk' else 1));part.append(col)
    for i in range(ring):
        for k in range(seg):F.append((i0+i*seg+k,i0+i*seg+(k+1)%seg,i0+(i+1)*seg+(k+1)%seg,i0+(i+1)*seg+k))
if what=='spider':
    LEGS=[]
    for s in(-1,1):
        for k,an in enumerate((.95,.35,-.30,-.95)):
            dx=math.cos(an)*s;dy=-math.sin(an);h=Vector((s*.10,-.02-math.sin(an)*.09,.47));kn=h+Vector((dx*.42,dy*.42,.36));an2=h+Vector((dx*.80,dy*.80,.02));ft=h+Vector((dx*.98,dy*.98,-.47));i0=len(V);LEGS.append((s,k,h,kn,an2,ft))
            P=[(h,.040),(h.lerp(kn,.5),.050),(kn,.032),(kn.lerp(an2,.5),.034),(an2,.022),(an2.lerp(ft,.5),.017),(ft,.003)]
            for j,(c,r) in enumerate(P):
                t=(P[min(j+1,6)][0]-P[max(j-1,0)][0]).normalized();a=t.cross(Vector((0,0,1)));a=a if a.length>.05 else Vector((1,0,0));a.normalize();b=t.cross(a)
                for q in range(7):V.append(tuple(c+a*math.cos(q/7*6.2832)*r+b*math.sin(q/7*6.2832)*r));C.append(Vector((.05,.035,.05))*(2.2 if j in(2,4) else 1));part.append('leg%d%d'%(0 if s<0 else 1,k)+('a' if j<2 else 'ab' if j==2 else 'b' if j<4 else 'bc' if j==4 else 'c'))
            for j in range(6):
                for q in range(7):F.append((i0+j*7+q,i0+j*7+(q+1)%7,i0+(j+1)*7+(q+1)%7,i0+(j+1)*7+q))
m3=bpy.data.meshes.new(what);m3.from_pydata(V,[],F);m3.update();m3.shade_smooth();ob=bpy.data.objects.new(what,m3);bpy.context.collection.objects.link(ob)
ca=m3.color_attributes.new(name='COL',type='FLOAT_COLOR',domain='POINT');ca.data.foreach_set('color',np.array([[*c,1] for c in C],np.float32).ravel());m3.color_attributes.active_color=ca
arm=bpy.data.armatures.new('RIGA');ao=bpy.data.objects.new('RIG',arm);bpy.context.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
if what=='pig':
    BN=[('root',None,(0,.15,.6)),('body','root',(0,.15,.62)),('head','body',(0,-.38,.68)),('jaw','head',(0,-.55,.55))]
    for s,n in((1,'l'),(-1,'r')):BN+=[('f'+n+'1','body',(s*.17,-.22,.55)),('f'+n+'2','f'+n+'1',(s*.19,-.24,.30)),('h'+n+'1','body',(s*.16,.42,.56)),('h'+n+'2','h'+n+'1',(s*.19,.50,.32))]
else:
    BN=[('root',None,(0,.0,.46)),('body','root',(0,0,.46)),('ab','body',(0,.14,.48))]
    for s,k,h,kn,an2,ft in LEGS:
        t='leg%d%d'%(0 if s<0 else 1,k);BN+=[(t+'a','body',tuple(h)),(t+'b',t+'a',tuple(kn)),(t+'c',t+'b',tuple(an2))]
eb={}
for n,p,h in BN:
    e=arm.edit_bones.new(n);e.head=h;e.tail=Vector(h)+Vector((0,.05,0));e.roll=0;eb[n]=e
    if p:e.parent=eb[p]
bpy.ops.object.mode_set(mode='OBJECT')
G={n:ob.vertex_groups.new(name=n) for n,_,_ in BN}
sm=lambda e0,e1,v:(lambda t:t*t*(3-2*t))(min(1,max(0,(v-e0)/(e1-e0))))
for i,p in enumerate(V):
    x,y,z=p;w={}
    if what=='pig':
        hd=1-sm(-.46,-.30,y)
        if part[i]=='ear':hd=1
        s='l' if x>0 else 'r';lg=0
        if part[i]=='body' and hd<.5:
            fr=y<.1;lg=(1-sm(.40,.56,z))*sm(.05,.12,abs(x));a='f' if fr else 'h';k2=1-sm(.26,.34,z);w[a+s+'1']=lg*(1-k2);w[a+s+'2']=lg*k2
        jw=(1-sm(.50,.535,z))*(1-sm(-.62,-.55,y)) if part[i]=='body' else 0
        w['head']=(1-lg)*hd*(1-jw);w['jaw']=(1-lg)*hd*jw;w['body']=(1-lg)*(1-hd)
    else:
        q=part[i]
        if q.startswith('leg'):
            t=q[:5];r=q[5:]
            for c in r:w[t+c]=1/len(r)
        else:
            k=sm(.08,.20,y);w['ab']=k;w['body']=1-k
    for n,v in w.items():
        if v>.01:G[n].add([i],v,'REPLACE')
mat=bpy.data.materials.new('M');mat.use_nodes=True;m3.materials.append(mat);nt=mat.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='COL';b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'];
if b:nt.links.new(at.outputs[0],b[0].inputs['Base Color'])
ob.parent=ao;md=ob.modifiers.new('a','ARMATURE');md.object=ao
bpy.ops.export_scene.gltf(filepath=D+what+'_r.glb',export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_rest_position_armature=True);print('OK',what,len(V),len(BN))
import shutil;shutil.copy(D+what+'_r.glb',D+what+'.glb')
