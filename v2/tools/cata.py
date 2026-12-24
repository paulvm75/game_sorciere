import sys;sys.path.insert(0,'/home/claude/art/bl')
from mb import *
import mb
random.seed(11);tau=2*math.pi
bpy.ops.wm.read_factory_settings(use_empty=True)
B=MB();R=17.0;N=12;H=6.4
P=lambda a,r,z:(math.cos(a)*r,math.sin(a)*r,z)
def patch(mat,f,nu,nv,uvf,flip=False):
    for i in range(nu):
        for j in range(nv):
            q=[(i/nu,j/nv),((i+1)/nu,j/nv),((i+1)/nu,(j+1)/nv),(i/nu,(j+1)/nv)];B.poly(mat,[f(*p) for p in q],[uvf(*p) for p in q],flip=flip)
TUN=(0,4,8)# bays that open on a tunnel; bay 0 is centred on +x ... turned so that one faces south
A0=-math.pi/2
bay=tau/N;pw=.075# half width of a pier, in radians
def flag(x,y):return (x/2.6,y/2.6)
# floor
nr=46
for i in range(nr):
    r0=R*1.02*i/nr;r1=R*1.02*(i+1)/nr;k=120
    for j in range(k):
        a=j/k*tau;b=(j+1)/k*tau;p=[P(a,r0,0),P(a,r1,0),P(b,r1,0),P(b,r0,0)]
        if i==0:p=p[:3]
        B.poly('FLOOR',p,[flag(q[0],q[1]) for q in p])
for n in range(N):
    c=A0+n*bay;a0=c-bay/2+pw;a1=c+bay/2-pw;wid=(a1-a0)*R
    if n in TUN:
        # a round-headed tunnel going out
        W=2.0;hs=2.3;L=11;pr=[(-W,0),(-W,hs*.5),(-W,hs)]+[(-W*math.cos(t/10*math.pi),hs+W*math.sin(t/10*math.pi)) for t in range(1,10)]+[(W,hs),(W,hs*.5),(W,0)]
        ex=(math.cos(c),math.sin(c));ey=(-math.sin(c),math.cos(c));K=lambda l,s,z:(ex[0]*l+ey[0]*s,ex[1]*l+ey[1]*s,z);sl=16
        for i in range(sl):
            l0=R*.985+L*i/sl;l1=R*.985+L*(i+1)/sl;u=0
            for (s0,z0),(s1,z1) in zip(pr,pr[1:]):
                d=math.hypot(s1-s0,z1-z0);m='BONES' if (z0+z1)/2<hs*.98 and i>2 else 'STONE';B.poly(m,[K(l0,s0,z0),K(l0,s1,z1),K(l1,s1,z1),K(l1,s0,z0)],[(l0/3.6,u/3.6),(l0/3.6,(u+d)/3.6),(l1/3.6,(u+d)/3.6),(l1/3.6,u/3.6)]);u+=d
            for k in range(6):s0=-W+2*W*k/6;s1=-W+2*W*(k+1)/6;p=[K(l0,s0,.0),K(l1,s0,.0),K(l1,s1,.0),K(l0,s1,.0)];B.poly('FLOOR',p,[flag(q[0],q[1]) for q in p])
        # end of the tunnel: closed, dark
        B.poly('BLACK',[K(R+L-.2,-W,0),K(R+L-.2,W,0),K(R+L-.2,W,hs+W),K(R+L-.2,-W,hs+W)])
        # wall around the mouth
        nu=26;nv=20
        for i in range(nu):
            for j in range(nv):
                b0=a0+(a1-a0)*i/nu;b1=a0+(a1-a0)*(i+1)/nu;z0=H*j/nv;z1=H*(j+1)/nv;s=((b0+b1)/2-c)*R;z=(z0+z1)/2
                if (abs(s)<W-.02 and z<hs) or math.hypot(s,z-hs)<W-.05:continue
                B.poly('STONE',[P(b0,R,z0),P(b1,R,z0),P(b1,R,z1),P(b0,R,z1)],[(b0*R/2.4,z0/2.4),(b1*R/2.4,z0/2.4),(b1*R/2.4,z1/2.4),(b0*R/2.4,z1/2.4)],flip=True)
        for t in range(13):# voussoirs
            t0=t/13*math.pi;t1=(t+1)/13*math.pi;q=[(-math.cos(t0)*W*.97,hs+math.sin(t0)*W*.97),(-math.cos(t1)*W*.97,hs+math.sin(t1)*W*.97),(-math.cos(t1)*(W+.5),hs+math.sin(t1)*(W+.5)),(-math.cos(t0)*(W+.5),hs+math.sin(t0)*(W+.5))]
            o=.10+.05*(t%2);f=[K(R*.985-o,s,z) for s,z in q];g=[K(R+.2,s,z) for s,z in q];B.poly('STONE',f,[(s/2.4,z/2.4) for s,z in q],flip=True);
            for k in range(4):B.poly('STONE',[f[k],g[k],g[(k+1)%4],f[(k+1)%4]],[(0,0),(.1,0),(.1,.2),(0,.2)],flip=True)
    else:
        # the bones of six million Parisians, between two bands of stone
        patch('STONE',lambda u,v:P(a0+(a1-a0)*u,R-.25,v*.7),14,2,lambda u,v:(u*wid/2.4,v*.3),flip=True)
        patch('STONE',lambda u,v:P(a0+(a1-a0)*u,R-.25+v*.45,.7),14,1,lambda u,v:(u*wid/2.4,v*.2),flip=True)
        def bone(u,v):
            z=.7+v*3.9;bul=.10*math.sin(u*math.pi)+.05*mathutils_noise(u*6+n,v*8);return P(a0+(a1-a0)*u,R+.12-bul,z)
        from mathutils import noise as _n
        mathutils_noise=lambda a,b:_n.noise(Vector((a,b,n*3.1)))
        patch('BONES',bone,18,18,lambda u,v:(u*wid/4.4,(.7+v*3.9)/4.4),flip=True)
        patch('STONE',lambda u,v:P(a0+(a1-a0)*u,R+.12-v*.4,4.6),14,1,lambda u,v:(u*wid/2.4,v*.2),flip=False)
        patch('STONE',lambda u,v:P(a0+(a1-a0)*u,R-.28,4.6+v*1.8),14,8,lambda u,v:(u*wid/2.4,v*.75),flip=True)
    # pier
    pc=c+bay/2;q=pw*R
    def pr(u,z,o=0):
        pts=[(-q,.05),(-q,.75+o),(q,.75+o),(q,.05)];L_=[0,.7,.7+2*q,1.4+2*q];t=u*L_[3]
        for k in range(3):
            if t<=L_[k+1]+1e-6:
                w=(t-L_[k])/(L_[k+1]-L_[k]);s=pts[k][0]+(pts[k+1][0]-pts[k][0])*w;d=pts[k][1]+(pts[k+1][1]-pts[k][1])*w;break
        r=R-d;return (math.cos(pc)*r-math.sin(pc)*s,math.sin(pc)*r+math.cos(pc)*s,z)
    for z0,z1,o,nv in((0,.8,.12,3),(.8,5.7,0,14),(5.7,6.4,.14,3)):
        patch('STONE',lambda u,v:pr(u,z0+(z1-z0)*v,o),12,nv,lambda u,v:(u*3.9/2.4,(z0+(z1-z0)*v)/2.4),flip=True)
        if o:patch('STONE',lambda u,v:pr(u,z1 if z0<1 else z0,o*(1-v)),12,1,lambda u,v:(u,v*.1),flip=z0<1)
    # rib of the vault
    dome=lambda t:(R-(R-2.6)*math.sin(t*math.pi/2)**1.15,H+6.6*(1-math.cos(t*math.pi/2))**.62)
    for i in range(22):
        t0=i/22;t1=(i+1)/22;(r0,z0),(r1,z1)=dome(t0),dome(t1);w0=.34-.12*t0;w1=.34-.12*t1;dz=.36
        for s in(-1,1):
            e=lambda r,s_,z:(math.cos(pc)*r-math.sin(pc)*s_,math.sin(pc)*r+math.cos(pc)*s_,z)
            B.poly('STONE',[e(r0,s*w0,z0),e(r1,s*w1,z1),e(r1-.3,s*w1,z1-dz),e(r0-.3,s*w0,z0-dz)],[(0,t0*8),(0,t1*8),(.2,t1*8),(.2,t0*8)],flip=s>0)
        B.poly('STONE',[e(r0-.3,-w0,z0-dz),e(r0-.3,w0,z0-dz),e(r1-.3,w1,z1-dz),e(r1-.3,-w1,z1-dz)],[(0,t0*8),(.3,t0*8),(.3,t1*8),(0,t1*8)],flip=True)
# the vault and its shaft
patch('STONE',lambda u,v:P(u*tau,*dome(v)),150,26,lambda u,v:(u*44,v*8),flip=True)
patch('STONE',lambda u,v:P(u*tau,2.6,H+6.6+v*6),36,8,lambda u,v:(u*6.8,v*2.5),flip=True)
# columns
COL=[]
for i in range(6):
    a=A0+bay/2+i*tau/6;x,y=math.cos(a)*10.6,math.sin(a)*10.6;COL.append((round(x,2),round(y,2)));sg=22
    prof=[(1.15,0),(1.15,.45),(.95,.6),(.80,.72)]+[(.76,.72+k*.42) for k in range(1,5)]+[(.86,2.5),(.90,2.55),(.90,3.35),(.86,3.4),(.76,3.45)]+[(.75-.01*k,3.45+k*.5) for k in range(1,6)]+[(.90,6.2),(1.25,6.7),(1.3,7.1),(1.0,7.4),(.8,9.5),(.8,12.6)]
    for k in range(sg):
        t0=k/sg*tau;t1=(k+1)/sg*tau
        for(r0,h0),(r1,h1) in zip(prof,prof[1:]):
            m='BONES' if 2.5<=h0<3.35 else 'STONE';B.poly(m,[(x+math.cos(t0)*r0,y+math.sin(t0)*r0,h0),(x+math.cos(t1)*r0,y+math.sin(t1)*r0,h0),(x+math.cos(t1)*r1,y+math.sin(t1)*r1,h1),(x+math.cos(t0)*r1,y+math.sin(t0)*r1,h1)],[(k/sg*(1 if m=='BONES' else 2),h0/(4.6 if m=='BONES' else 2.4)),((k+1)/sg*(1 if m=='BONES' else 2),h0/(4.6 if m=='BONES' else 2.4)),((k+1)/sg*(1 if m=='BONES' else 2),h1/(4.6 if m=='BONES' else 2.4)),(k/sg*(1 if m=='BONES' else 2),h1/(4.6 if m=='BONES' else 2.4))])
# skulls in heaps at the feet of the walls, rubble
def skull(M,s):
    B.push(M@Matrix.Scale(s,4));sg=9
    def ell(cx,cy,cz,rx,ry,rz,mat='SKULL',n=6):
        for i in range(n):
            for j in range(sg):
                f=lambda i,j:(cx+rx*math.sin(i/n*math.pi)*math.cos(j/sg*tau),cy+ry*math.sin(i/n*math.pi)*math.sin(j/sg*tau),cz+rz*math.cos(i/n*math.pi));p=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)]
                if i==0:p=p[:3] if False else [p[0],p[1],p[2]]
                elif i==n-1:p=[p[0],p[1],p[3]]
                B.poly(mat,p,[(0,0)]*len(p))
    ell(0,.02,.12,.092,.118,.098);ell(0,-.075,.055,.058,.052,.062);
    for q in(-1,1):ell(q*.036,-.103,.082,.025,.022,.026,'BLACK',4)
    ell(0,-.122,.045,.012,.01,.018,'BLACK',4);B.pop()
from mathutils import noise as nz
for n in range(N):
    if n in TUN:continue
    c=A0+n*bay
    for k in range(9):
        a=c+random.uniform(-.17,.17);r=R-.45-random.random()*.55;h=max(0,.24-.35*(R-.4-r))*random.random()
        skull(Matrix.Translation(P(a,r,h))@Matrix.Rotation(random.uniform(0,tau),4,'Z')@Matrix.Rotation(random.uniform(-.5,.5),4,'X'),random.uniform(1.0,1.25))
for k in range(70):
    a=random.uniform(0,tau);r=random.uniform(14.6,16.4)
    if min(abs((a-A0-t*bay+math.pi)%tau-math.pi) for t in TUN)<.16:continue
    s=random.uniform(.07,.24);B.push(Matrix.Translation(P(a,r,s*.3))@Euler3(random) if False else Matrix.Translation(P(a,r,s*.35))@Matrix.Rotation(random.uniform(0,tau),4,(random.random(),random.random(),1)));B.box('STONE',-s,s,-s*.7,s*.7,-s*.5,s*.5);B.pop()
# iron lanterns hung from the ribs, candle shelves on the piers
LAN=[]
for i in range(6):
    a=A0+bay/2+bay+i*tau/6;x,y,_=P(a,13.2,0);z=4.3;LAN.append((x,y,z));B.tube('IRON',[(x,y,z+.45),(x,y,z+5.2)],.018,5);B.lathe('IRON',[(.02,.45),(.20,.32),(.20,.28),(.16,.27)],x,y,z,8);B.lathe('IRON',[(.0,-.22),(.17,-.2),(.17,-.15)],x,y,z,8)
    for k in range(4):q=k/4*tau+.4;B.box('IRON',x+math.cos(q)*.16-.012,x+math.cos(q)*.16+.012,y+math.sin(q)*.16-.012,y+math.sin(q)*.16+.012,z-.16,z+.28)
    B.lathe('GLOW',[(.0,-.14),(.135,-.13),(.135,.24),(.0,.25)],x,y,z,8)
CAN=[]
for n in range(N):
    if n in TUN:continue
    c=A0+n*bay
    for k in range(7):
        a=c+(k-3)*.052+random.uniform(-.012,.012);r=R-.12-random.random()*.10;h=random.uniform(.10,.26);x,y,_=P(a,r,0);B.lathe('WAX',[(.034,0),(.032,h*.6),(.030,h),(.0,h-.004)],x,y,.70,8);CAN.append((x,y,.70+h+.03))
O=B.build('C_',smooth=('SKULL','WAX','BONES','FLOOR'))
import json;json.dump({'col':COL,'lan':LAN,'can':CAN,'tun':[A0+t*bay for t in TUN],'R':R},open('/home/claude/art/bl/cata_l.json','w'))
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/art/bl/cata.blend');print('TOTAL',sum(len(o.data.polygons) for o in O),[(o.name,len(o.data.polygons)) for o in O])
