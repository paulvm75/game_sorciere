import sys;sys.path.insert(0,'/home/claude/art/bl')
from mb import *
import mb,glob,os
random.seed(21)
bpy.ops.wm.read_factory_settings(use_empty=True)
P='/home/claude/art/props/'
FZ=14.32;X0,X1=-4.3,4.3;Y0,Y1=13.36,20.1;H=2.95
B=MB();T=1/2.0
def gridq(mat,a,u,v,nu,nv,uvf,flip=False):
    a=Vector(a);u=Vector(u);v=Vector(v)
    for i in range(nu):
        for j in range(nv):
            p=[a+u*(i/nu)+v*(j/nv),a+u*((i+1)/nu)+v*(j/nv),a+u*((i+1)/nu)+v*((j+1)/nv),a+u*(i/nu)+v*((j+1)/nv)];B.poly(mat,p,[uvf(q) for q in p],flip=flip)
S=.11
def wall(p0,p1,holes=(),mat='PAPER'):
    # vertical wall from p0 to p1 (seen from the left hand side), wainscot below, paper above; holes=(a,b,z0,z1) along the wall
    p0=Vector((*p0,0));p1=Vector((*p1,0));L=(p1-p0).length;d=(p1-p0)/L;us=sorted({0,L}|{q for h in holes for q in h[:2]});zs=sorted({0,.95,H}|{q for h in holes for q in h[2:]})
    for ua,ub in zip(us,us[1:]):
        for za,zb in zip(zs,zs[1:]):
            um,zm=(ua+ub)/2,(za+zb)/2
            if any(h[0]<um<h[1] and h[2]<zm<h[3] for h in holes):continue
            m='WAINS' if zb<=.951 else mat;nu=max(1,round((ub-ua)/S));nv=max(1,round((zb-za)/S))
            base=p0+d*ua+Vector((0,0,FZ+za));gridq(m,base,d*(ub-ua),Vector((0,0,zb-za)),nu,nv,lambda q:(((q-p0).dot(d))/1.6,(q.z-FZ)/1.6),flip=True)
    # rails
    n=Vector((-d.y,d.x,0));ang=math.atan2(d.y,d.x);B.push(Matrix.Translation(p0+Vector((0,0,FZ)))@Matrix.Rotation(ang,4,'Z'))
    for ua,ub in zip(us,us[1:]):
        for z,h,o in((0,.16,.03),(.90,.07,.05),(H-.14,.12,.07)):
            if any(q[0]<(ua+ub)/2<q[1] and q[2]<z+h/2<q[3] for q in holes):continue
            k=max(1,round((ub-ua)/.4))
            for i in range(k):B.box('OAK',ua+(ub-ua)*i/k,ua+(ub-ua)*(i+1)/k,0,o,z,z+h,skip='swe',scale=1/1.2)
        if not any(q[0]<(ua+ub)/2<q[1] and q[2]<.5 for q in holes):
            k=max(1,round((ub-ua)/.62));w=(ub-ua)/k
            for i in range(k):
                a=ua+w*i+.07;b=ua+w*(i+1)-.07
                for q in((a,b,.24,.28),(a,b,.80,.84),(a,a+.04,.28,.80),(b-.04,b,.28,.80)):B.box('OAK',q[0],q[1],0,.022,q[2],q[3],skip='s',scale=1/1.2)
    B.pop()
WX=.56
# inside faces point into the room: walk the walls counter-clockwise seen from above ... (n = left of the walking direction)
wall((X0,Y0),(X1,Y0),holes=[(-WX-X0,WX-X0,0,2.12)])          # south, the window
wall((X1,Y0),(X1,Y1))                                          # east
wall((X1,Y1),(X0,Y1),holes=[(X1+2.35,X1+3.35,0,2.1)])         # north, the door to the stairs at x=-2.85
wall((X0,Y1),(X0,Y0),holes=[(2.45,3.85,0,1.05)])              # west, the hearth  y=17.65..16.25
gridq('FLOOR',(X0,Y0-.4,FZ),(X1-X0,0,0),(0,Y1-Y0+.4,0),86,70,lambda q:(q.x/1.5,q.y/1.5))
gridq('CEIL',(X0,Y1,FZ+H),(X1-X0,0,0),(0,Y0-Y1,0),40,34,lambda q:(q.x/1.4,q.y/1.4))
for i in range(6):
    x=X0+.7+i*1.44;k=16
    for j in range(k):B.box('OAK',x-.10,x+.10,Y0+(Y1-Y0)*j/k,Y0+(Y1-Y0)*(j+1)/k,FZ+H-.2,FZ+H,skip='tsn',scale=1/1.2)
for i in range(14):B.box('OAK',X0+(X1-X0)*i/14,X0+(X1-X0)*(i+1)/14,16.55,16.81,FZ+H-.36,FZ+H-.16,skip='we',scale=1/1.2)
# window: casement swung open into the room, curtains
for s in(-1,1):
    B.push(Matrix.Translation((s*WX,Y0+.02,FZ))@Matrix.Rotation(-s*1.25 if s>0 else 1.25+math.pi*0,4,'Z')@Matrix.Scale(-s if s>0 else 1,4,(1,0,0)))
    w=.54
    for a,b,z0,z1 in((0,.06,0,2.1),(w-.06,w,0,2.1),(0,w,0,.1),(0,w,2.02,2.1),(0,w,.7,.74),(0,w,1.36,1.40)):B.box('WPAINT',a,b,-.022,.022,z0,z1)
    B.pop()
    for i in range(16):# curtain folds
        for j in range(18):
            f=lambda i,j:(s*(WX+.05+i*.034*(1+.25*math.sin(j/18*3.1))),Y0+.10+.045*math.sin(i*1.5)+.02*math.sin(i*.7+j*.3),FZ+.03+2.45*j/18);q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)];B.poly('VELVET',q if s>0 else q[::-1],[(i/16,j/9),((i+1)/16,j/9),((i+1)/16,(j+1)/9),(i/16,(j+1)/9)])
B.tube('BRASS',[(-1.35,Y0+.10,FZ+2.52),(1.35,Y0+.10,FZ+2.52)],.018,seg=8)
for s in(-1,1):B.lathe('BRASS',[(0,-.05),(.04,0),(0,.05)],s*1.38,Y0+.10,FZ+2.52,seg=8)
# hearth
B.push(Matrix.Translation((X0,16.95,FZ))@Matrix.Rotation(-math.pi/2,4,'Z')@Matrix.Rotation(math.pi,4,'Z'))
def hb(m,x0,x1,y0,y1,z0,z1,n=6):
    k=max(1,round((x1-x0)/.14));q=max(1,round((z1-z0)/.14))
    for i in range(k):
        for j in range(q):B.box(m,x0+(x1-x0)*i/k,x0+(x1-x0)*(i+1)/k,y0,y1,z0+(z1-z0)*j/q,z0+(z1-z0)*(j+1)/q,skip=('' if j in(0,q-1) or q==1 else 'tb')+('w' if i else '')+('e' if i<k-1 else '')+'n')
hb('HSTONE',-.95,-.62,-.32,0,0,1.12);hb('HSTONE',.62,.95,-.32,0,0,1.12);hb('HSTONE',-.62,.62,-.32,0,.88,1.12);hb('HSTONE',-1.12,1.12,-.44,0,1.12,1.22);hb('HSTONE',-1.05,1.05,-.38,0,1.04,1.12);hb('HSTONE',-1.15,1.15,-.75,0,0,.05)
for i in range(8):
    for j in range(8):B.poly('SOOT',[(-.62+i*.155,.38,.05+j*.105),(-.62+(i+1)*.155,.38,.05+j*.105),(-.62+(i+1)*.155,.38,.05+(j+1)*.105),(-.62+i*.155,.38,.05+(j+1)*.105)])
for s in(-1,1):B.poly('SOOT',[(s*.62,-.32,.05),(s*.62,.38,.05),(s*.62,.38,.9),(s*.62,-.32,.9)][::-s])
B.poly('SOOT',[(-.62,-.32,.052),(.62,-.32,.052),(.62,.38,.052),(-.62,.38,.052)])
for i,(a,z,r) in enumerate(((.1,.13,.06),(-.25,.14,.055),(.35,.25,.05))):B.tube('LOG',[(-.36,.02+.1*math.sin(a*9),z),(0,.05+a*.3,z+.02),(.36,.08-.1*math.sin(a*7),z)],r,seg=9)
hb('HSTONE',-.72,.72,-.16,0,1.22,H-.14)
B.pop()
# wardrobe: carcass here, doors apart (they swing)
WC=(.35,Y1);wd,ww,wh=.62,1.5,2.25
B.push(Matrix.Translation((WC[0],WC[1],FZ)))
def wb(x0,x1,y0,y1,z0,z1,skip=''):
    k=max(1,round((x1-x0)/.2));q=max(1,round((z1-z0)/.2))
    for i in range(k):
        for j in range(q):B.box('WALNUT',x0+(x1-x0)*i/k,x0+(x1-x0)*(i+1)/k,y0,y1,z0+(z1-z0)*j/q,z0+(z1-z0)*(j+1)/q,skip=skip+('' if j==0 else 'b')+('' if j==q-1 else 't')+('w' if i else '')+('e' if i<k-1 else ''),scale=1/1.1)
wb(-ww/2,-ww/2+.05,-wd,0,.1,wh);wb(ww/2-.05,ww/2,-wd,0,.1,wh);wb(-ww/2,ww/2,-.03,0,.1,wh);wb(-ww/2-.04,ww/2+.04,-wd-.04,0,0,.12);wb(-ww/2,ww/2,-wd,0,wh-.05,wh)
B.sweep('WALNUT',[(-wd,wh-.02),(-wd-.05,wh+.02),(-wd-.05,wh+.08),(-wd-.13,wh+.15),(-wd-.13,wh+.20),(0,wh+.20)],-ww/2-.1,ww/2+.1,seg=.2)
for i in range(7):# coats
    x=-.55+i*.17+random.uniform(-.02,.02);c=random.choice(['VELVET','COATA','COATB']);n=10
    for j in range(n):
        a=j/n*2*math.pi;b=(j+1)/n*2*math.pi;R=lambda t,z:(x+math.cos(t)*(.05+.02*math.sin(t*3)),-.3+math.sin(t)*(.17+.05*(1.8-z)/1.2),z);[B.poly(c,[R(a,z0),R(b,z0),R(b,z1),R(a,z1)],[(j/n,z0),((j+1)/n,z0),((j+1)/n,z1),(j/n,z1)]) for z0,z1 in((.75,1.15),(1.15,1.5),(1.5,1.78))]
B.tube('BRASS',[(-.7,-.3,1.85),(.7,-.3,1.85)],.014)
B.pop()
# door to the stairs: frame and dark landing
B.push(Matrix.Translation((-2.85,Y1,FZ)))
for a,b,z0,z1 in((-.62,-.5,0,2.22),(.5,.62,0,2.22),(-.62,.62,2.1,2.24)):B.box('OAK',a,b,-.05,.3,z0,z1,scale=1/1.2)
B.poly('SOOT',[(-.5,1.2,0),(.5,1.2,0),(.5,1.2,2.1),(-.5,1.2,2.1)]);B.poly('OAK',[(-.5,0,0),(.5,0,0),(.5,1.2,0),(-.5,1.2,0)]);B.poly('SOOT',[(-.5,1.2,0),(-.5,0,0),(-.5,0,2.1),(-.5,1.2,2.1)][::-1]);B.poly('SOOT',[(.5,1.2,0),(.5,0,0),(.5,0,2.1),(.5,1.2,2.1)]);B.pop()
# rug
for i in range(24):
    for j in range(24):
        f=lambda i,j:(-1.45+3.1*i/24,15.35+3.1*j/24,FZ+.014+.004*math.sin(i*1.7)*math.sin(j*1.3));B.poly('RUG',[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)],[(i/24,j/24),((i+1)/24,j/24),((i+1)/24,(j+1)/24),(i/24,(j+1)/24)])
# workbench under the east wall
B.push(Matrix.Translation((X1-.40,16.9,FZ)));
for i in range(9):B.box('OAK',-.38,.38,-1.2+i*2.4/9,-1.2+(i+1)*2.4/9,.80,.87,scale=1/1.2)
for x in(-.32,.32):
    for y in(-1.1,1.1):B.box('OAK',x-.045,x+.045,y-.045,y+.045,0,.8,scale=1/1.2)
for i in range(5):B.box('OAK',-.3,.38,-1.1+i*.44,-1.1+(i+1)*.44,.24,.28,scale=1/1.2)
# gears, a vice, small tools
for i in range(26):
    x,y,r=random.uniform(-.3,.2),random.uniform(-1.05,1.05),random.uniform(.012,.055);n=12
    B.lathe('BRASS',[(r*.2,0),(r,0),(r,.008),(r*.2,.008)],x,y,.872+random.uniform(0,.004),seg=14)
B.pop()
R=B.build('A_',smooth=('VELVET','BRASS','COATA','COATB'))
# doors (origin on the hinge)
def door(name,w,h,mat,x,y,z,sgn,panels):
    global B;B=MB();k=max(1,round(h/.2))
    for j in range(k):B.box(mat,0,sgn*w if sgn>0 else 0,-.02,.02,h*j/k,h*(j+1)/k,scale=1/1.1) if sgn>0 else B.box(mat,-w,0,-.02,.02,h*j/k,h*(j+1)/k,scale=1/1.1)
    a0=min(0,sgn*w);
    for z0,z1 in panels:
        for q in((a0+.07,a0+w-.07,z0,z0+.035),(a0+.07,a0+w-.07,z1-.035,z1),(a0+.07,a0+.105,z0,z1),(a0+w-.105,a0+w-.07,z0,z1)):
            for y0,y1 in((-.035,-.02),(.02,.035)):B.box(mat,q[0],q[1],y0,y1,q[2],q[3],scale=1/1.1)
    B.lathe('BRASS',[(0,-.03),(.025,0),(0,.03)],sgn*(w-.05),-.045,h*.47,seg=10)
    os_=B.build(name+'_',smooth=('BRASS',));e=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(e);e.location=(x,y,z)
    for o in os_:o.parent=e
    return e
door('WDL',.70,2.08,'WALNUT',WC[0]-ww/2+.05,Y1-wd-.0,FZ+.12,1,((.12,.9),(1.0,1.95)));door('WDR',.70,2.08,'WALNUT',WC[0]+ww/2-.05,Y1-wd-.0,FZ+.12,-1,((.12,.9),(1.0,1.95)))
door('SDOOR',1.0,2.1,'OAK',-3.35,Y1-.02,FZ,1,((.12,.85),(1.0,1.98)))
# library props
def put(n,x,y,z=0,rot=0,s=1,dec=1,only=None):
    bpy.ops.object.select_all(action='DESELECT');bpy.ops.import_scene.gltf(filepath=P+n+'.glb');sel=[o for o in bpy.context.selected_objects];roots=[o for o in sel if o.parent is None];me=[o for o in sel if o.type=='MESH']
    bpy.context.view_layer.update()
    lo=Vector((1e9,)*3);hi=-lo
    for o in me:
        for c in o.bound_box:
            q=o.matrix_world@Vector(c);lo=Vector(map(min,lo,q));hi=Vector(map(max,hi,q))
    c=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z));M=Matrix.Translation((x,y,FZ+z))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4)@Matrix.Translation(-c)
    for o in me:
        mw=M@o.matrix_world;o.parent=None;o.matrix_world=mw
        if dec<1:q=o.modifiers.new('d','DECIMATE');q.ratio=dec;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d')
        o.name='P_'+n+'_'+o.name
    for o in sel:
        if o.type!='MESH':bpy.data.objects.remove(o)
    return me
h=math.pi/2
put('vintage_grandfather_clock_01',2.0,Y1-.24,0,0);put('wooden_bookshelf_worn',3.35,Y1-.32,0,0);put('ArmChair_01',-2.55,15.45,0,.75);put('Ottoman_01',-1.65,16.1,0,.5,.9);put('round_wooden_table_01',2.5,15.35,0,.3,.72)
put('tea_set_01',2.5,15.35,.727,.8,.7);put('vintage_day_bed',-2.55,Y1-1.35+.65,0,0) if False else None
put('GothicCommode_01',-3.2+.05,14.0,0,h);put('GothicCabinet_01',-1.4,Y1-.56,0,0,.80) if False else None
put('Chandelier_01',0.1,16.9,H-.36-.78,0,.95,.6);put('mantel_clock_01',X0+.22,16.95,1.22,-h if False else h,1.2,.5);put('wooden_candlestick',X0+.24,17.6,1.22,0,1.1,.12);put('wooden_candlestick',X0+.24,16.3,1.22,.7,1.1,.12)
put('potted_plant_01',3.75,13.95,0,.4,.8,.25);put('potted_plant_04',-3.2,14.35,1.21,0,1,.6);put('antique_ceramic_vase_01',-3.2,13.75,1.21,0,.8)
put('vintage_suitcase',-3.75,18.6,0,h,.75);put('wicker_basket_01',-3.6,15.75,0,.4,1,.5);put('treasure_chest',2.9,Y1-1.35,0,.25,.9,.45);put('book_encyclopedia_set_01',X1-.35,18.0,.87,h,1,.3);put('vintage_oil_lamp',X1-.3,16.0,.87,0,.75);put('alarm_clock_01',X1-.35,16.45,.87,-1.2,1.2,.6);put('brass_candleholders',2.75,14.75,.727,1,.45,.35) if False else None
put('WoodenChair_01',3.2,16.9,0,-h,.62,.4);put('Lantern_01',-1.0,Y0+.25,0,.3,1,.4);pass
def onwall(n,x,z,s=1,rot=0,y=None,dec=1):return put(n,x,y,z,rot,s,dec)
for i,(n,x,z,s) in enumerate([('wall_clock',2.65,1.85,.0),]):pass
# the clockmaker's wall (east) and more clocks on the north wall: turned brass bezels, painted dials, blued hands
def clock(M,r,kind,style):
    B.push(M@Matrix.Rotation(math.pi/2,4,'X'));p=[(r*1.0,0),(r*1.13,.0),(r*1.16,.03),(r*1.10,.055),(r*1.02,.05),(r*1.0,.035)] if style!=2 else [(r,0),(r*1.32,0),(r*1.34,.05),(r*1.2,.075),(r*1.05,.05),(r,.035)]
    B.lathe('WALNUT' if style==2 else 'BRASS',p,0,0,0,seg=28);u0=(kind%2)*.5;v0=.5-(kind//2)*.5
    for i in range(28):
        a=i/28*2*math.pi;b=(i+1)/28*2*math.pi;B.poly('DIAL',[(0,0,.032),(math.cos(a)*r,math.sin(a)*r,.032),(math.cos(b)*r,math.sin(b)*r,.032)],[(u0+.25,v0+.25)]+[(u0+.25+math.cos(q)*.25,v0+.25+math.sin(q)*.25) for q in(a,b)])
    for ang,l,w in((-2.62,.55,.045),(-5.92,.8,.03)):# ten past... every clock says twelve minutes to twelve
        c,s_=math.cos(ang),math.sin(ang);f=lambda x,y:((x*c+y*s_),(-x*s_+y*c),.04);B.poly('SOOT',[f(-w*r,-.12*r),f(w*r,-.12*r),f(w*r*.5,l*r),f(-w*r*.5,l*r)][::1])
    B.pop()
B=MB()
E_=lambda y,z:Matrix.Translation((X1-.01,y,FZ+z))@Matrix.Rotation(-math.pi/2,4,'Z')
N_=lambda x,z:Matrix.Translation((x,Y1-.01,FZ+z))
for k,(y,z,r) in enumerate(((14.35,1.72,.17),(14.95,2.15,.13),(15.1,1.5,.12),(15.75,1.85,.27),(16.5,2.28,.12),(16.55,1.52,.15),(17.25,1.95,.20),(17.95,1.55,.11),(18.0,2.2,.16),(18.62,1.85,.22),(19.25,2.25,.11),(19.3,1.5,.13))):clock(E_(y,z),r,k%4,k%3)
for k,(x,z,r) in enumerate(((-1.75,1.95,.20),(-1.15,1.5,.12),(-1.2,2.3,.11),(1.38,1.75,.12),(1.42,2.25,.10))):clock(N_(x,z),r,(k+1)%4,(k+1)%3)
# pendulum wall case and a long shelf of small things
PALB=['2','3','4','7','8','11','13']
def bookrow(M,L,hmin=.17,hmax=.27,fill=.9):
    B.push(M);x=0
    while x<L-.03:
        w=random.uniform(.02,.055);h=random.uniform(hmin,hmax);dd=random.uniform(.12,.17)
        if random.random()<fill:
            B.box('PAINT',x,min(L,x+w)-.002,-dd,0,0,h,uv=pal(int(random.choice(PALB))),skip='nb')
            if random.random()<.6:B.box('PAINT',x+.001,min(L,x+w)-.003,-dd-.001,-dd+.02,h*.72,h*.76,uv=pal(6),skip='nb')
        x+=w
    B.pop()
put('ornate_mirror_01',X0+.20,16.95,1.62,h,1.25);put('hanging_picture_frame_01',X0+.03,15.0,1.5,h,.9);put('hanging_picture_frame_02',X0+.03,18.7,1.55,h,1);put('fancy_picture_frame_01',-1.85,Y1-.03,1.2,0,.0001) if False else None
for i in range(9):put('standing_picture_frame_01',X1-.55,17.5,.87,-1.9,1) if i==0 else None
put('vintage_cabinet_01',2.75,Y0+.36,0,math.pi,.95,.7)
# books on the shelves: find the boards of the bookshelf by their upward faces
def boards(prefix):
    lv={}
    for o in bpy.data.objects:
        if o.name.startswith('P_'+prefix):
            for p in o.data.polygons:
                n=o.matrix_world.to_3x3()@p.normal
                if n.normalized().z>.95:c=o.matrix_world@p.center;k=round(c.z,2);lv[k]=lv.get(k,0)+p.area
    ks=sorted(lv);out=[]
    for k in ks:
        if lv[k]>.05 and (not out or k-out[-1]>.12):out.append(k)
    return out,lv
bz,_=boards('wooden_bookshelf_worn');print('boards',[round(z-FZ,2) for z in bz])
for z in bz[:-1] if len(bz)>2 else bz:bookrow(Matrix.Translation((3.35-.58,Y1-.14,z)),1.16,.16,.25)
bookrow(Matrix.Translation((X1-.12,19.0,FZ+2.42))@Matrix.Rotation(-math.pi/2,4,'Z'),0)
for (x,y,n) in((-3.75,17.9,7),(1.75,19.55,5),(3.9,15.0,8),(-1.0,19.75,6)):
    z=FZ+.01
    for i in range(n):
        t=random.uniform(.03,.055);w,d=random.uniform(.2,.28),random.uniform(.14,.2);B.push(Matrix.Translation((x,y,z))@Matrix.Rotation(random.uniform(-.5,.5),4,'Z'));B.box('PAINT',-w/2,w/2,-d/2,d/2,0,t,uv=pal(int(random.choice(PALB))));B.box('PAINT',-w/2+.004,w/2+.003,-d/2-.002,d/2-.01,.006,t-.006,uv=pal(5));B.pop();z+=t
# dried herbs hanging from the beam, papers and a big open book on the bench
for i in range(9):
    x=X0+.8+i*.5;y=16.5;
    for j in range(16):
        a=random.uniform(0,6.28);r=random.uniform(.02,.08);z=FZ+H-.38-random.uniform(.1,.42);B.poly('HERB',[(x,y,FZ+H-.40),(x+math.cos(a)*r+.012,y+math.sin(a)*r,z),(x+math.cos(a)*r-.012,y+math.sin(a)*r+.01,z)],[(.3,1),(.6,0),(.1,0)])
for i in range(12):
    x,y=X1-.4+random.uniform(-.26,.2),16.9+random.uniform(-1.05,1.05);B.push(Matrix.Translation((x,y,FZ+.874+i*.0006))@Matrix.Rotation(random.uniform(0,6.28),4,'Z'));B.poly('PAINT',[(-.1,-.14,0),(.1,-.14,0),(.1,.14,0),(-.1,.14,0)],[pal(5)]*4);B.pop()
B.build('C_',smooth=('BRASS',))
# count
tot=0
for o in bpy.data.objects:
    if o.type=='MESH':t=sum(len(p.vertices)-2 for p in o.data.polygons);tot+=t
print('TOTAL',tot,'objs',len(bpy.data.objects))
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/art/bl/attic.blend')
