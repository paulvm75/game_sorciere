# More of Paris, floodlit: everything that is not in lm.py. Real metres, y up, the front looks to +z.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lm import *
BR=(.42,.20,.13,.26);BK=(.05,.055,.065,.03);GL=(.14,.22,.30,.30);CU=(.22,.42,.36,.20);BZ=(.16,.24,.20,.22);RD=(1.0,.08,.05,1.0);BL_=(.10,.30,.95,.8);GN=(.12,.62,.28,.7);WL=(.80,.80,.78,.46);PK=(.78,.52,.40,.34);SIL=(.70,.72,.76,.40);TL=(.34,.14,.08,.06);GRS=(.06,.12,.05,.10);WT=(.10,.24,.36,.55);D0=(.05,.045,.05,.05)
FACES=((0,1),(0,-1),(1,0),(-1,0))
def wins(m,x,y,z,w,d,rows,step=5,sz=(2.2,4),col=LIT,p=.55,arch=0,faces=FACES,seed=3):      # rows of windows round a box
    rg=random.Random(seed);off=(.20,.16,.12,.30)
    for nx,nz in faces:
        L=w if nz else d;n=max(1,int(L/step))
        for r in rows:
            for i in range(n):
                u=(i+.5)/n*L-L/2;m.win(x+(nx*w/2 or u),y+r,z+(nz*d/2 or u),sz[0],sz[1],nx,nz,col if rg.random()<p else off,arch)
def cols(m,x0,z0,x1,z1,n,y,h,r=.8,c=SH,k=10):
    for i in range(n):
        t=i/(n-1) if n>1 else .5;m.lathe(x0+(x1-x0)*t,y,z0+(z1-z0)*t,[(r*1.25,0),(r*1.25,h*.03),(r,h*.04),(r*.86,h*.93),(r*1.3,h*.96),(r*1.35,h)],k,c)
def ped(m,x,y,z,w,h,d,c=SH,face=WH,ang=pi/2):m.roof(x,y,z,d,h,w,c,ang=ang,gab=face)     # a pediment that looks to +z
def dome(m,x,y,z,r,h,c,n=28,top=1.4,ribs=0,rc=GO):
    pr=[(r*cos(t),h*sin(t)) for t in[i/11*top for i in range(12)]];m.lathe(x,y,z,pr,n,c)
    for i in range(ribs):
        a=i/ribs*tau
        for(r0,y0),(r1,y1) in zip(pr,pr[1:]):m.beam((x+r0*1.02*sin(a),y+y0,z+r0*1.02*cos(a)),(x+r1*1.02*sin(a),y+y1,z+r1*1.02*cos(a)),max(.22,r*.05),rc)
    return y+h*sin(top)
def lant(m,x,y,z,r,h,c=SH,tip=GO):m.lathe(x,y,z,[(r*1.3,0,c),(r*1.3,h*.06,c),(r,h*.07,c),(r,h*.36,c),(r*1.25,h*.38,c),(r*.8,h*.50,tip),(r*.2,h*.60,tip),(r*.12,h*.95,tip),(0,h,tip)],12,c)
def mans(m,x,y,z,w,h,d,c=SL,t=.8,cor=SH):m.box(x,y,z,w+1.2,1,d+1.2,cor);m.box(x,y+1,z,w,h,d,c,t if w<d*2 else 1-(1-t)*d/w,topd=t)
def clock(m,x,y,z,r,nx,nz,rim=GO):
    t=(-nz,nx);e=.35;i=m.v((x+nx*e,y,z+nz*e),(1,.95,.80,1));l=[m.v((x+nx*e+t[0]*r*cos(k/20*tau),y+r*sin(k/20*tau),z+nz*e+t[1]*r*cos(k/20*tau)),(1,.93,.74,1)) for k in range(20)]
    for k in range(20):m.F.append((i,l[(k+1)%20],l[k]));a,b=k/20*tau,(k+1)/20*tau;P=lambda q:(x+nx*e*1.2+t[0]*r*1.06*cos(q),y+r*1.06*sin(q),z+nz*e*1.2+t[1]*r*1.06*cos(q));m.beam(P(a),P(b),r*.14,rim)
    for an,l_ in((1.1,.55),(2.4,.8)):m.beam((x+nx*.5,y,z+nz*.5),(x+nx*.5+t[0]*r*l_*cos(an),y+r*l_*sin(an),z+nz*.5+t[1]*r*l_*cos(an)),r*.08,DK)
def rose(m,x,y,z,r,nx,nz,cs=((.95,.25,.45,1),(.30,.40,1,1),(1,.65,.25,1))):
    t=(-nz,nx);e=.2
    for ring in range(3):
        r0,r1=r*ring/3+.02,r*(ring+.86)/3;n=8*(ring+1)
        for k in range(n):
            a,b=k/n*tau,(k+.82)/n*tau;P=lambda q,s:(x+nx*e+t[0]*s*cos(q),y+s*sin(q),z+nz*e+t[1]*s*cos(q));m.quad(P(b,r0),P(a,r0),P(a,r1),P(b,r1),cs[(k+ring)%len(cs)])
def figure(m,x,y,z,h,c,arm=1):                              # a standing figure in a long robe
    m.lathe(x,y,z,[(h*.17,0),(h*.13,h*.25),(h*.09,h*.55),(h*.12,h*.72),(h*.10,h*.80),(h*.035,h*.84),(h*.065,h*.90),(h*.06,h*.95),(0,h)],10,c)
    if arm:m.beam((x+h*.09,y+h*.76,z),(x+h*.24,y+h*1.12,z+h*.05),h*.05,c);m.beam((x-h*.09,y+h*.76,z),(x-h*.17,y+h*.48,z+h*.1),h*.05,c)
def horse(m,x,y,z,s,c,ang=0,rider=1):
    ca,sa=cos(ang),sin(ang);P=lambda a,b,q:(x+(a*ca+q*sa)*s,y+b*s,z+(-a*sa+q*ca)*s)
    m.beam(P(0,1.5,-.8),P(0,1.65,.8),.8*s,c);m.beam(P(0,1.8,.7),P(0,2.7,1.25),.42*s,c);m.beam(P(0,2.7,1.15),P(0,2.45,1.75),.32*s,c)
    for a,q,f in((-.25,-.7,0),(.25,-.7,.1),(-.25,.7,.5),(.25,.7,0)):m.beam(P(a,1.4,q),P(a,.7,q+f),.2*s,c);m.beam(P(a,.7,q+f),P(a,f*.8,q+f*.4),.16*s,c)
    m.beam(P(0,1.7,-.8),P(0,1.0,-1.3),.2*s,c)
    if rider:m.beam(P(0,1.8,0),P(0,2.9,.05),.42*s,c);m.lathe(*P(0,2.9,.08),[(.1*s,0),(.17*s,.15*s),(.14*s,.32*s),(0,.4*s)],8,c)
def base(m,w,d,c=ST,h=4):m.box(0,-h,0,w,h+.3,d,c)
def pinn(m,x,y,z,r,h,c=ST):m.box(x,y,z,r*2,h*.4,r*2,c);m.box(x,y+h*.4,z,r*2,h*.6,r*2,c,.05)
def glasshall(m,x,y,z,w,h,d,n=8,c=GL,rib=(.70,.80,.78,.5),step=6,along='z'):       # an iron vault, its axis along z
    k=max(1,int(d/step))
    for j in range(k+1):
        q=z-d/2+j*d/k
        for i in range(n):
            a,b=i/n*pi,(i+1)/n*pi;P=lambda t,v:(x-w/2*cos(t),y+h*sin(t),v);m.beam(P(a,q),P(b,q),.45,rib)
            if j<k:e=((i*5+j*3)%5)/5;m.quad(P(b,q),P(a,q),P(a,q+d/k),P(b,q+d/k),(c[0]+e*.18,c[1]+e*.10,c[2],c[3]+e*.3))
# ------------------------------------------------------------------ the centre
def hdv():
    m=M();base(m,148,96)
    def bl(x,z,w,d,h,rf,p=.5):m.box(x,0,z,w,h,d,ST);wins(m,x,0,z,w,d,(1.5,9.5,16),5,(2.4,5),p=p,arch=1 if h<21 else 0);mans(m,x,h,z,w,rf,d,SL,.72);m.box(x,7.6,z,w+.8,.7,d+.8,SH);m.box(x,14.8,z,w+.7,.6,d+.7,SH)
    bl(0,38,148,18,20,8);bl(0,-38,148,18,20,8);bl(-65,0,18,60,20,8);bl(65,0,18,60,20,8);bl(-22,0,12,60,18,6);bl(22,0,12,60,18,6)
    for x in(-66,66):
        for z in(-39,39):bl(x,z,22,22,26,17)
    for x in(-27,27):bl(x,40,17,20,27,18)
    bl(0,40,37,20,23,10);m.box(0,24,46,14,9,5,SH);m.box(0,33,46,15.5,1,6,SH);clock(m,0,29.4,48.6,3,0,1);ped(m,0,34,46,14,4,5)
    for s in(-1,1):figure(m,s*9,25,47,6,WH,0)
    m.lathe(0,33,38,[(4.4,0,SH),(4.4,6,SH),(5,6.4,SH),(3,8,SL),(2.6,13,GO),(3.3,13.6,GO),(1.4,17,GO),(.3,24,GO),(0,28,GO)],8,SH)
    for x in range(-70,71,10):figure(m,x,20.6,47.5,3.4,WH,0)
    for x in range(-60,61,12):m.box(x,21,46.4,2.4,4.5,1.2,SH);m.win(x,22,47,1.5,2.4,0,1,LIT,1)
    for s in(-1,1):m.box(s*30,0,64,8,.6,8,ST);m.lathe(s*30,.6,64,[(3.6,0,WT),(3.6,.3,WT),(.4,.4,WT),(.5,3,BZ),(1.7,3.3,BZ),(0,4.6,WT)],14,WT)
    return m
def tsj():
    m=M();base(m,19,19);m.box(0,0,0,17,2,17,ST)
    for s in(-1,1):
        for t in(-1,1):m.box(s*5.4,2,t*5.4,3.6,10,3.6,ST)
    m.box(0,12,0,13.2,40,13.2,ST);m.box(0,2,0,2,10,2,D0)
    for nx,nz in FACES:
        for y,h in((16,11),(31,14)):
            for u in(-2.5,2.5):m.win(nx*6.6-nz*u,y,nz*6.6+nx*u,2.6,h,nx,nz,LT2,1.4)
        for y in(13,29,47):m.box(nx*6.6,y,nz*6.6,13.6 if nz else .8,.8,13.6 if nx else .8,SH)
        for u in range(-3,4):m.beam((nx*6.8-nz*u*2,13,nz*6.8+nx*u*2),(nx*6.8-nz*u*2,51,nz*6.8+nx*u*2),.32,SH)
    for s in(-1,1):
        for t in(-1,1):
            m.box(s*6.6,0,t*6.6,2.6,50,2.6,ST,.75);pinn(m,s*6.4,50,t*6.4,.9,8,SH)
    m.box(0,52,0,14.4,1.2,14.4,SH);m.lathe(5.5,53,5.5,[(1.7,0),(1.7,5),(.2,6)],8,ST);figure(m,5.5,58.6,5.5,4,WH);return m
def horloge():                                              # the corner tower of the clock, and the round towers along the water
    m=M();base(m,12,12)
    m.box(0,0,0,11,33,11,ST);m.box(0,33,0,12,1,12,SH);m.box(0,34,0,11,8,11,SL,.42);m.box(0,42,0,4,4,4,SH);m.box(0,46,0,4.6,8,4.6,SL,.02);wins(m,0,0,0,11,11,(22,27),4,(1.6,3.4),p=.7)
    m.box(-5.9,8,0,.8,12,6.6,BL_,1);clock(m,-6.1,14.5,0,2.4,-1,0);m.roof(-6,20,0,2.4,3.2,8,SL,ang=0);clock(m,0,16,5.6,2,0,1)
    for x,z,r,h in((44,2,5.2,24),(60,2,5.2,24),(104,1,5,19)):
        m.lathe(x,-6,z,[(r+.5,0),(r,6),(r,h+6),(r+.7,h+6.6),(r+.7,h+8.4)],20,ST);m.lathe(x,h+2.4,z,[(r+.7,0),(r*.5,8.5),(.15,17),(0,19)],20,SL)
        for y in(7,15):
            for a in(-.7,0,.7):m.win(x+r*sin(a),y,z+r*cos(a),1.1,3,sin(a),cos(a),LIT,1)
    m.box(52,-6,-8,11,28,16,ST);mans(m,52,22,-8,11,9,16,SL,.3);m.box(26,-6,-3,40,25,12,ST);wins(m,26,0,-3,40,12,(3,11),6,(2.2,5),p=.5,arch=1);mans(m,26,19,-3,40,9,12,SL,.35);m.box(82,-6,-3,34,24,12,ST);wins(m,82,0,-3,34,12,(3,10),6,(2.2,4.4),p=.5,arch=1);mans(m,82,18,-3,34,8,12,SL,.35);return m
def stechap():                                              # front to the west, nave along z
    m=M();base(m,20,42);m.box(0,0,0,16,33,36,ST);m.lathe(0,0,-18,[(8,0),(8,33)],12,ST);C=[(.85,.12,.30,1),(.22,.26,1,1),(.55,.20,.90,1),(1,.45,.20,1)]
    for i in range(5):
        z=-14+i*7.4
        for s in(-1,1):
            m.box(s*9,0,z-3.7,3,31,1.6,ST,.9);pinn(m,s*9.2,31,z-3.7,.8,7,SH)
            for q in range(4):m.win(s*8,11+q*4.6,z,4.4,4.2 if q<3 else 4,s,0,C[(i+q)%4],1.2 if q==3 else 0)
            m.win(s*8,2,z,3.6,4,s,0,LT2,1)
    for a in(-.9,-.3,.3,.9):
        for q in range(4):m.win(8.02*sin(a),11+q*4.6,-18-8.02*cos(a),2.6,4.2,sin(a),-cos(a),C[q],1.2 if q==3 else 0)
    m.roof(0,33,0,36,12,17,SL,ang=pi/2,gab=ST);m.lathe(0,33,-18,[(8.6,0),(0,11)],12,SL);m.beam((0,45.2,-18),(0,45.2,18),.5,GO)
    m.lathe(0,42,2,[(2,0,SL),(1.8,8,SL),(2.3,8.4,GO),(1.2,13,SL),(.12,32,SL),(0,34,GO)],8,SL)
    for s in(-1,1):m.box(s*7,0,18,4,36,4,ST);m.lathe(s*7,36,18,[(2.2,0),(2,5),(.1,15)],8,SL)
    rose(m,0,24,18.2,5,0,1,C);m.win(0,1,18.1,5,7,0,1,LT2,1.2);m.win(0,11,18.1,8,6,0,1,LT2,1);return m
def institut():
    m=M();base(m,40,46);m.box(0,0,0,30,20,34,ST);m.box(0,20,0,31.5,1.2,35.5,SH);cols(m,-10,19,10,19,6,1,15,1);m.box(0,0,18,26,1,5,SH);m.box(0,16,18.6,24,3.2,5,SH);ped(m,0,19.2,18.6,24,5,5);m.win(0,1,17.2,5,9,0,1,LIT,1)
    m.lathe(0,21,-2,[(12.6,0,ST),(12.6,9,ST),(13.4,9.4,SH),(13.4,10.4,SH)],28,ST)
    for i in range(14):a=i/14*tau;m.win(12.65*sin(a),23,-2+12.65*cos(a),2,5,sin(a),cos(a),LIT,1)
    y=dome(m,0,31,-2,12.4,13,SL,28,1.42,12);lant(m,0,y-.4,-2,2.2,15)
    for s in(-1,1):                                         # the two arms that bend towards the bridge
        pv=None
        for i in range(7):
            a=i/6*1.2;x=s*(17+30*sin(a));z=6+24*(1-cos(a));
            if i<6:b=(i+.5)/6*1.2;xx=s*(17+30*sin(b));zz=6+24*(1-cos(b));an=-s*b*.78;m.box(xx,0,zz,6.8,14,11,ST,ang=an);m.box(xx,14,zz,7,4,10,SL,1,ang=an,topd=.6);nx,nz=sin(an),cos(an);[m.win(xx+nx*5.5,yy,zz+nz*5.5,2.2,q,nx,nz,LIT if (i+k)%3 else LT2,1) for k,(yy,q) in enumerate(((1,4),(8.5,4)))]
        m.box(s*49,0,26,17,20,20,ST);wins(m,s*49,0,26,17,20,(1.5,11),5,(2.3,5),p=.6,arch=1);mans(m,s*49,20,26,17,9,20,SL,.6)
    return m
def orsay():                                                # the river side, 175 m of station
    m=M();base(m,182,78);m.box(0,0,14,176,20,46,ST);m.box(0,20,14,178,1.6,48,SH);m.box(0,0,-24,176,24,24,ST);wins(m,0,0,-24,176,24,(1.5,8,14.5,20),6,(2.4,4),p=.35);mans(m,0,24,-24,176,7,24,ZN,.6)
    pv=None;n=10
    for k in range(19):
        x=-68+k*8
        for i in range(n):
            a,b=i/n*pi,(i+1)/n*pi;P=lambda t,X:(X,21+13*sin(t),12-19*cos(t));m.beam(P(a,x),P(b,x),.6,(.62,.70,.70,.6))
            if k<17:e=((i*3+k*5)%5)/5;m.quad(P(a,x),P(b,x),P(b,x+8),P(a,x+8),(.20+e*.5,.24+e*.26,.30,.45+e*.4))
    for i in range(7):
        x=-54+i*18;m.box(x,0,38,14,23,3,SH);m.win(x,1,39.6,11,12,0,1,(1,.62,.28,.85),1)
        for u in(-3.6,0,3.6):m.beam((x+u,1,39.9),(x+u,17,39.9),.4,IR)
        m.beam((x-5.5,12,39.9),(x+5.5,12,39.9),.4,IR)
    for s in(-1,1):m.box(s*76,0,26,24,31,28,ST);wins(m,s*76,0,26,24,28,(2,),7,(3.4,9),arch=1,p=1);mans(m,s*76,31,26,24,8,28,ZN,.55);m.box(s*76,21,40,14,13,1.4,SH);clock(m,s*76,25,40.8,5,0,1);ped(m,s*76,34,40,14,4,2)
    for i in range(5):figure(m,-34+i*17,21.6,37.5,5,WH,0)
    return m
def temple(w,d,nf,ns,h,step=6,roof=ZN,pedh=9,cella=LT2):
    m=M();base(m,w+step*2,d+step*2,ST,4)
    for i in range(6):m.box(0,i*step/6.,0,w+(6-i)*1.6,step/6.,d+(6-i)*1.6,SH)
    m.box(0,step,0,w-9,h,d-10,ST);a,b=w/2-1.6,d/2-1.6
    for z in(-b,b):cols(m,-a,z,a,z,nf,step,h,1.05)
    for x in(-a,a):cols(m,x,-b,x,b,ns,step,h,1.05)
    cols(m,-a+5,b-5,a-5,b-5,nf-2,step,h,1);m.box(0,step+h,0,w,3.4,d,SH);m.roof(0,step+h+3.4,0,d,pedh,w,roof,ang=pi/2,gab=WH);m.win(0,step+.2,b-6.2,5,11,0,1,cella)
    for i in range(9):figure(m,(i-4)*w*.082,step+h+3.6,d/2+.1,(1-abs(i-4)/5)*pedh*.66+.6,WH,0)
    for s in(-1,1):
        for z in range(int(-b+6),int(b-4),8):m.win(s*(w/2-4.5),step+3,z,2.4,7,s,0,cella,1)
    return m
def madel():return temple(43,96,8,18,19,6.4,(.13,.16,.19,.05),9)
def brongn():
    m=temple(48,68,14,20,10,3,ZN,.8);m.box(0,17,0,34,5,48,ST);mans(m,0,22,0,34,4,48,ZN,.6);return m
def assemblee():
    m=M();base(m,62,34)
    for i in range(10):m.box(0,i*.7,14-i*.55,36,.7,10,SH)
    m.box(0,0,-3,60,21,24,ST);cols(m,-15,12.5,15,12.5,12,7,12,.95);m.box(0,19,11.5,34,3,7,SH);ped(m,0,22,11.5,34,6,7);m.box(0,21,-3,61,1.4,25,SH);mans(m,0,22.4,-5,58,4,18,ZN,.6)
    for s in(-1,1):
        for u in(20,26):m.win(s*u,9,9.1,2.4,6,0,1,LIT)
        for u in(6,14):figure(m,s*u,0,21,5,WH,0);m.box(s*u,-1,21,2.6,1.4,2.6,ST)
    for u in(-9,0,9):m.win(u,7.3,9.1,3,8,0,1,LIT)
    m.beam((0,28,10),(0,40,10),.3,WH);[m.box(.9+i*1.7,36,10,1.7,3.6,.12,c) for i,c in enumerate(((.05,.12,.55,.8),(.95,.95,.95,.9),(.8,.05,.08,.8)))];return m
def vendome():
    m=M();base(m,7,7);m.box(0,0,0,6,6.4,6,ST,.92);m.box(0,6.4,0,6.4,.7,6.4,SH);m.lathe(0,7,0,[(2.3,0),(2,1),(1.85,1.4),(1.7,30),(2.6,31.4),(2.7,32.4)],18,BZ);n=150
    for i in range(n):
        a,b=i/n*22*tau/2,(i+1)/n*22*tau/2;y0,y1=8.4+i/n*28,8.4+(i+1)/n*28;m.beam((1.95*sin(a),y0,1.95*cos(a)),(1.95*sin(b),y1,1.95*cos(b)),.34,(.34,.44,.36,.42))
    m.lathe(0,39.4,0,[(1.3,0),(1.3,1.6),(1,2)],12,BZ);figure(m,0,41.4,0,4,BZ,0)
    for i in range(20):a=i/20*tau;m.lathe(11*sin(a),0,11*cos(a),[(.2,0),(.16,4.4),(.5,4.7),(.55,5.5),(0,6.1)],8,(1,.72,.38,.9))
    return m
def pompidou():
    m=M();base(m,172,62);L,D,H=166,48,42;m.box(0,.3,0,L-4,H,D-4,(.10,.13,.17,.10));rg=random.Random(4)
    for f in range(6):
        y=f*7
        for s in(-1,1):m.box(0,y+6.6,s*(D/2),L,.7,.8,WL)
        for i in range(52):
            u=(i+.5)/52*(L-6)-(L-6)/2
            for s in(-1,1):
                if rg.random()<.62:m.win(u,y+1,s*(D/2-2),2.7,4.9,0,s,LIT if rg.random()<.5 else(.9,.86,.80,.9))
    for i in range(14):
        x=-L/2+i*L/13
        for s in(-1,1):
            m.beam((x,0,s*(D/2+3)),(x,H+1,s*(D/2+3)),.8,WL);m.beam((x,0,s*(D/2)),(x,H+1,s*(D/2)),1.1,WL)
            for f in range(1,7):m.beam((x,f*7,s*(D/2)),(x,f*7,s*(D/2+3)),.6,WL)
            if i<13:
                for f in range(6):m.beam((x,f*7,s*(D/2+3)),(x+L/13,f*7+7,s*(D/2+3)),.26,WL);m.beam((x,f*7+7,s*(D/2+3)),(x+L/13,f*7,s*(D/2+3)),.26,WL)
    P=[(-70,3),(-52,9),(-46,9),(-20,16.5),(-14,16.5),(8,23.5),(16,23.5),(38,30.5),(46,30.5),(68,38),(80,38)]    # the glass caterpillar that climbs the front
    for(x0,y0),(x1,y1) in zip(P,P[1:]):
        m.beam((x0,y0,D/2+6),(x1,y1,D/2+6),4.0,(1,.40,.22,.75));m.beam((x0,y0-2.2,D/2+6),(x1,y1-2.2,D/2+6),2.6,(.95,.06,.05,.9))
    C=[(.05,.16,.62,.34),(.05,.16,.62,.34),(.04,.38,.16,.30),(.72,.50,.04,.34),(.66,.06,.05,.34)]                    # the pipes at the back, blue for air, green for water, yellow for power, red for lifts
    for i in range(26):
        x=-78+i*6.2;c=C[(i*7)%5];r=1.0+(i%3)*.5;m.lathe(x,0,-D/2-5,[(r,0),(r,H+2+(i*5)%6)],10,c)
        if i%2:m.beam((x,12+(i%4)*7,-D/2-5),(x+12.4,12+(i%4)*7,-D/2-5),1.6,c)
    for x in(-60,-30,4,40,66):m.box(x,H,-6,14,4,20,WL);m.lathe(x,H+4,2,[(1.8,0),(1.8,3),(2.6,4.4)],12,WL)
    for x in(-88,-94,-100):m.lathe(x,0,18,[(1.2,0),(1.2,4),(1.3,5),(2.4,7)],12,WL)
    return m
def church(L=80,W=30,H=26,aisle=14,tow=None,trans=1,roofc=SL,spire=0,but=1,ros=5,apse=1,tr=None,c=ST,win=LT2,flech=0):  # a gothic body, front at +z
    m=M();base(m,W+6,L+8);nw=W*.46;m.box(0,0,0,W,aisle,L,c);m.box(0,aisle,0,W+.8,.8,L+.8,SH)
    for s in(-1,1):m.quad((s*W/2,aisle+.8,-L/2),(s*W/2,aisle+.8,L/2),(s*nw/2,aisle+5,L/2),(s*nw/2,aisle+5,-L/2),ZN) if s<0 else m.quad((s*W/2,aisle+.8,L/2),(s*W/2,aisle+.8,-L/2),(s*nw/2,aisle+5,-L/2),(s*nw/2,aisle+5,L/2),ZN)
    m.box(0,aisle,0,nw,H-aisle,L,c);m.roof(0,H,0,L,nw*.72,nw+1.4,roofc,ang=pi/2,gab=c)
    if apse:m.lathe(0,0,-L/2,[(W/2,0,c),(W/2,aisle,c),(W/2,aisle+.05,ZN),(nw/2,aisle+4,ZN),(nw/2,aisle+4.05,c),(nw/2,H,c),(nw/2+.6,H+.2,SH),(nw/2+.5,H+.25,roofc),(0,H+nw*.68,roofc)],12,c)
    n=int(L/8)
    for i in range(n):
        z=-L/2+(i+.5)*L/n
        for s in(-1,1):
            m.win(s*W/2,3.4,z,2.8,aisle-7,s,0,win,1.3);m.win(s*nw/2,aisle+5.6,z,3,H-aisle-9,s,0,win,1.3)
            if but and i<n-1:
                zz=z+L/n/2;m.box(s*(W/2+.9),0,zz,2,aisle+3,1.4,c,.8);pinn(m,s*(W/2+.6),aisle+3,zz,.6,5,SH);m.beam((s*(W/2+.4),aisle+3.6,zz),(s*nw/2,H-3,zz),.8,c)
    if trans:
        z=-L*.12;m.box(0,0,z,W+4,H,nw,c);m.roof(0,H,z,W+4,nw*.7,nw+1,roofc,gab=c)
        for s in(-1,1):rose(m,s*(W/2+2),H*.72,z,nw*.30,s,0);m.win(s*(W/2+2),2,z,4,8,s,0,win,1.2)
    if ros:rose(m,0,H*.70,L/2+.1,ros*.8,0,1)
    m.win(0,.4,L/2+.05,4,7,0,1,LIT,1.2)
    for s in(-1,1):m.win(s*W*.32,.4,L/2+.05,3,5,0,1,LIT,1.2)
    for s,h,top in(tow or()):                                # towers: side, height, kind of top
        w=W*.27;x=s*(W/2-w/2) if s else 0;z=L/2-w/2+(0 if s else 1);m.box(x,0,z,w,h,w,c)
        for y in(H*.42,H*.78,h-1):m.box(x,y,z,w+.8,.8,w+.8,SH)
        for nx,nz in FACES:
            for u in(-.2,.2):m.win(x+nx*w/2-nz*u*w,h-10,z+nz*w/2+nx*u*w,w*.22,6,nx,nz,(.24,.18,.12,.5),1.2)
        if top=='flat':
            for a in(-1,1):
                for b in(-1,1):pinn(m,x+a*w*.42,h,z+b*w*.42,.7,6,SH)
        elif top=='spire':m.lathe(x,h,z,[(w*.56,0),(w*.42,3),(.2,h*.5),(0,h*.52)],8,SL)
        elif top=='roof':m.box(x,h,z,w+.8,w*1.1,w+.8,SL,.04)
        elif top=='dome':dome(m,x,h,z,w*.46,w*.5,CU,16);lant(m,x,h+w*.5,z,w*.14,w)
    if flech:m.lathe(0,H+nw*.6,-L*.12,[(1.5,0),(1.3,6),(.1,flech)],8,SL)
    return m
def eustache():
    m=church(92,42,33,20,[(-1,38,'flat'),(1,30,'flat')],1,flech=16,ros=5);m.box(0,0,45,18,36,6,SH);cols(m,-8,49,8,49,4,1,13,1);cols(m,-8,49,8,49,4,16,11,.9);m.box(0,14,49,19,1.6,3,SH);m.box(0,27,49,19,1.6,3,SH);ped(m,0,28.6,48,19,6,5);return m
def merri():return church(66,24,22,12,[(1,30,'flat')],1,ros=4,flech=14)
def stetienne():
    m=church(66,27,25,17,[(-1,46,'dome')],1,ros=4);m.box(0,0,34,14,17,3,SH);ped(m,0,17,34,14,5,3);m.box(0,22,33,10,6,2,SH);ped(m,0,28,33,10,7,2);cols(m,-5,36.4,5,36.4,4,.6,9,.7);return m
def stgerm():return church(62,22,20,11,[(0,33,'roof')],1,ros=0,but=1,flech=0)
def vincentp():
    m=church(74,30,24,14,[(-1,52,'flat'),(1,52,'flat')],0,but=0,ros=3);cols(m,-7,40,7,40,6,3,13,.9);m.box(0,16,40,17,2,5,SH);ped(m,0,18,40,17,5,5)
    for i in range(6):m.box(0,i*.6-1,44+(6-i)*1.1,26,.6,8,SH)
    return m
def sulpice():
    m=M();base(m,62,122);b=church(96,46,32,20,None,1,ZN,ros=0,but=0);[m.V.extend([(p[0],p[1],p[2]-10) for p in b.V]),m.C.extend(b.C)];k=0;m2=m
    m.F.extend([tuple(i+len(m.V)-len(b.V) for i in f) for f in b.F])
    z=44;cols(m,-22,z+7,22,z+7,8,2,11,1.1);m.box(0,13,z+4,50,2.2,9,SH);cols(m,-22,z+7,22,z+7,8,15.4,10,1);m.box(0,25.4,z+4,50,2.2,9,SH);m.box(0,2,z,50,24,5,ST)
    for u in(-18,-9,0,9,18):m.win(u,2.4,z+2.6,3.4,7,0,1,LIT,1);m.win(u,16,z+2.6,3,6,0,1,LIT,1)
    for s,h in((-1,70),(1,60)):
        x=s*24;m.box(x,0,z,12,40,12,ST);m.box(x,40,z,13,1.4,13,SH);cols(m,x-4.6,z+6.4,x+4.6,z+6.4,3,29,10,.7)
        for nx,nz in FACES:m.win(x+nx*6,30,z+nz*6,3,7,nx,nz,(.3,.22,.14,.6),1);m.win(x+nx*5,43,z+nz*5,3,h-55,nx,nz,(.3,.22,.14,.6),1);ped(m,x+nx*5.2,h-10,z+nz*5.2,8,2.6,1.4,ang=pi/2 if nz else 0)
        m.box(x,41.4,z,10,h-52,10,ST);m.lathe(x,h-8,z,[(5.4,0),(5.4,6),(6,6.4),(6,8)],16,SH)
        for i in range(16):a=i/16*tau;m.lathe(x+5.9*sin(a),h,z+5.9*cos(a),[(.25,0),(.2,1.4)],6,SH)
    m.lathe(0,0,z+46,[(9,0,ST),(9,1.2,ST),(8.4,1.3,WT),(4,1.4,WT),(4,4,ST),(3.6,4.4,ST),(2.4,8,SH),(3,8.4,SH),(0,13,SL)],8,ST);return m
def valgrace():
    m=church(56,34,20,14,None,0,SL,ros=0,but=0,apse=0);m.box(0,0,29,24,14,5,ST);cols(m,-10,33,10,33,6,1,11,.9);m.box(0,12,33,25,2,5,SH);ped(m,0,14,33,25,5,5);m.box(0,14,30,16,13,4,ST);ped(m,0,27,30,17,5,5);m.win(0,16,32.1,4,7,0,1,LT2,1)
    z=-10;m.lathe(0,19,z,[(11,0),(11,14),(12.4,14.4),(12.4,16)],28,ST)
    for i in range(16):a=i/16*tau;m.win(11.05*sin(a),22,z+11.05*cos(a),1.9,7,sin(a),cos(a),LT2,1);m.box(11.6*sin(a+.2),19,z+11.6*cos(a+.2),1.3,17,1.3,SH,ang=a+.2)
    for i in range(16):a=i/16*tau;pinn(m,12*sin(a),35,z+12*cos(a),.5,4,WH)
    y=dome(m,0,35,z,11.4,13,SL,32,1.4,16,(.75,.50,.18,.5));lant(m,0,y-.4,z,2.1,15);return m
def sorbonne():
    m=church(38,26,20,13,None,0,SL,ros=0,but=0);cols(m,-9,20,9,20,6,1,10,.8);m.box(0,11,20,24,1.6,3,SH);m.box(0,12,19,15,10,3,ST);ped(m,0,22,19,16,4.4,4);clock(m,0,17.5,20.6,1.8,0,1);z=-3;m.lathe(0,20,z,[(7.4,0),(7.4,9),(8.4,9.4),(8.4,10.4)],24,ST)
    for i in range(8):a=i/8*tau;m.win(7.45*sin(a),22,z+7.45*cos(a),2,5,sin(a),cos(a),LT2,1)
    y=dome(m,0,30,z,7.8,9,SL,24,1.4,8);lant(m,0,y-.3,z,1.5,11);return m
def observ():
    m=M();base(m,60,40);m.box(0,0,0,32,24,28,ST);wins(m,0,0,0,32,28,(2,10,18),7,(2.4,5.4),p=.4,arch=1);m.box(0,24,0,33,1.2,29,SH)
    for s in(-1,1):m.lathe(s*16,0,12,[(7,0),(7,24),(7.5,25)],8,ST)
    m.lathe(16,25,10,[(6.6,0,ST),(6.6,3,ST)],20,ST);dome(m,16,28,10,6.6,6.4,WL,20,1.5);m.box(16,30,14.6,1.6,5,3,D0)
    for s in(-1,1):m.box(s*22,0,-4,14,9,12,ST);dome(m,s*22,9,-4,4,3.6,WL,16,1.5)
    return m
def montp():
    m=M();base(m,66,40);rg=random.Random(8);H=205;w=[(-24,13),(-14,15.5),(0,16),(14,15.5),(24,13)]
    for s in(-1,1):
        for(x0,d0),(x1,d1) in zip(w,w[1:]):
            a,b=(x0,0,s*d0),(x1,0,s*d1);n=55
            m.quad(*((a,b,(x1,H,s*d1),(x0,H,s*d0)) if s>0 else (b,a,(x0,H,s*d0),(x1,H,s*d1))),(.055,.05,.055,.03));L=math.hypot(x1-x0,d1-d0);nx,nz=-(d1-d0)/L*s*s,s*(x1-x0)/L;nx=-(s*d1-s*d0)/L*(1 if s>0 else -1);k=int(L/2.0)
            for f in range(n):
                run=0
                for i in range(k):
                    if run<=0 and rg.random()<.20:run=rg.randint(1,5);lc=(1,.80,.50,rg.uniform(.6,1)) if rg.random()<.8 else(.70,.85,1,.8)
                    if run>0:run-=1;t=(i+.5)/k;m.win(x0+(x1-x0)*t,3+f*3.68,s*(d0+(d1-d0)*t),1.75,2.4,nx,nz,lc)
    for s in(-1,1):m.box(s*24.4,0,0,1.2,H,26,(.05,.045,.05,.04));m.box(s*25,0,0,.6,H,5,(.02,.02,.025,0))
    m.box(0,H,0,46,2,26,D0);m.box(0,H+2,0,30,3,18,D0)
    for x in(-16,16):
        for z in(-9,9):m.lathe(x,H+2,z,[(0,0),(.9,.4),(.9,1.6),(0,2)],8,RD)
    m.beam((0,H+4,0),(0,H+14,0),.4,WL);m.box(0,0,0,66,9,40,(.10,.10,.11,.1));wins(m,0,0,0,66,40,(1.5,),4,(3,4.6),col=(1,.85,.6,.9),p=.85);return m
# ------------------------------------------------------------------ mills, stations, columns
def mill(r=9,red=1):
    m=M();base(m,9,9);C=(.70,.05,.05,.85) if red else(.30,.19,.12,.35);K=(1,.10,.06,1) if red else(.62,.46,.30,.55);m.lathe(0,0,0,[(4.6,0),(3.8,9),(4.4,9.3),(4.4,9.8)],8,C);m.lathe(0,9.8,0,[(3.9,0),(2.6,3.6),(0,5)],8,D0 if red else TL)
    for i in range(8):a=i/8*tau;m.win(4.05*sin(a+.39),4,4.05*cos(a+.39),1.2,2.2,sin(a+.39),cos(a+.39),LIT)
    c=np.array((0,11,4.6));m.beam((0,11,0),(0,11,5.2),1,C)
    for k in range(4):
        a=k/4*tau+.5;u=np.array((cos(a),sin(a),0));v=np.array((-sin(a),cos(a),0));m.beam(c,c+u*r,.34,K)
        for i in range(8):p=c+u*(r*.2+i*r*.107);m.beam(p,p+v*1.7,.15,K)
        m.beam(c+u*r*.2+v*1.7,c+u*r*.96+v*1.7,.15,K)
        if red:
            for i in range(12):p=c+u*(1+i*.68)+np.array((0,0,.3));m.lathe(*p,[(0,-.2),(.2,0),(0,.2)],5,(1,.75,.5,1))
    return m
def mrouge():
    m=mill(9.5);m.box(0,0,-9,30,9,14,(.30,.05,.06,.4));m.box(0,0,-1.5,30,6,3,(.24,.04,.05,.5));m.box(0,6,.2,30,1.8,.8,(1,.10,.06,1))
    for i in range(9):m.win(-12+i*3,1,.1,2.2,3.4,0,1,(1,.6,.3,1))
    for i in range(32):m.lathe(-15.5+i,8,.8,[(0,-.22),(.22,0),(0,.22)],5,(1,.82,.5,1))
    for x in(-10,-6,6,10):m.box(x,9.2,.4,2.6,2.6,.5,(1,.14,.10,1))
    return m
def galette():m=mill(8,0);m.box(9,0,2,10,5,8,(.36,.24,.15,.3));m.roof(9,5,2,10,2.6,8.6,TL);return m
def glyon():
    m=M();base(m,110,30);m.box(0,0,0,104,20,18,ST);m.box(0,20,0,106,1.4,20,SH);mans(m,0,21.4,0,104,9,18,ZN,.45)
    for i in range(7):x=-42+i*14;m.box(x,0,9.6,11,19,1.4,SH);m.win(x,1,10.4,8,10,0,1,LIT,1);
    wins(m,0,0,0,104,18,(14.6,),5,(2.2,3.6),p=.5)
    x=-60;m.box(x,0,2,8.6,52,8.6,ST);m.box(x,44,2,10,1,10,SH)
    for nx,nz in FACES:clock(m,x+nx*4.4,50.5,2+nz*4.4,3.6,nx,nz);m.win(x+nx*4.3,8,2+nz*4.3,2.2,24,nx,nz,LT2,1)
    m.box(x,52,2,9.6,4,9.6,SH);dome(m,x,56,2,4.6,6,ZN,16,1.4,8);lant(m,x,61.5,2,1,7)
    for k in(-26,26):glasshall(m,k,8,-70,46,14,110,8,(.10,.15,.20,.34),step=9)
    return m
def gnord():
    m=M();base(m,184,40);m.box(0,0,0,178,20,26,ST);m.box(0,20,0,180,1.4,28,SH);wins(m,0,0,0,178,26,(12.5,),7,(3,5),p=.6,arch=1)
    m.box(0,0,3,60,30,24,ST);m.roof(0,30,3,24,11,60,ZN,ang=pi/2,gab=SH);m.win(0,8,15.1,24,11,0,1,(1,.70,.36,.95),1.05)
    for u in range(-4,5):m.beam((u*2.7,8,15.5),(u*2.7,8+11+math.sqrt(max(0,1-(u/4.5)**2))*11,15.5),.4,ST)
    for s in(-1,1):m.box(s*31,0,4,5,34,26,SH);m.win(s*20,8,15.1,9,7,0,1,LT2,1);m.box(s*80,0,3,20,25,26,ST);mans(m,s*80,25,3,20,8,26,ZN,.5);m.win(s*80,6,16.1,11,9,0,1,LT2,1)
    for x in(-31,-14,0,14,31):figure(m,x,41-abs(x)*.30 if x else 41.5,14,6,WH,0)
    for x in(-58,-47,47,58):figure(m,x,21.4,13,5,WH,0)
    cols(m,-28,16.6,28,16.6,12,0,8,.7);clock(m,0,33.8,15.4,2.2,0,1)
    for k in(-54,0,54):glasshall(m,k,7,-90,50,19 if not k else 13,150,8,(.10,.15,.20,.34),step=10)
    return m
def gest():
    m=M();base(m,160,40);m.box(0,0,-2,150,18,18,ST);m.box(0,18,-2,151,1.2,19,SH);wins(m,0,0,-2,150,18,(1.5,10.5),6,(2.8,5),p=.6,arch=1);mans(m,0,19,-2,150,5,18,ZN,.5)
    for x in(-54,54):
        m.box(x,0,0,42,24,20,ST);m.roof(x,24,0,20,12,42,ZN,ang=pi/2,gab=SH);r=15;c=(x,12)                     # the great half roses
        for k in range(9):
            a,b=(k+.06)/9*pi,(k+.94)/9*pi
            for q0,q1 in((.22,.6),(.65,1)):P=lambda t,q:(x+r*q*cos(t),12+r*q*sin(t),10.3);m.quad(P(a,q0*1),P(a,q1),P(b,q1),P(b,q0),(1,.72,.38,.95))
        for i in range(5):m.win(x-14+i*7,1,10.1,4,6,0,1,LIT,1)
        for s in(-1,1):m.box(x+s*22,0,1,4,28,22,SH)
        figure(m,x,35.5,9,6,WH,0);glasshall(m,x,8,-70,40,14,120,8,(.10,.15,.20,.34),step=10)
    clock(m,0,22,7.6,2.6,0,1);m.box(0,18,6,9,8,3,SH);m.box(0,26,6,9,3,3,SL,.4);return m
def repub():
    m=M();base(m,18,18);m.lathe(0,0,0,[(8.6,0,ST),(8.6,.8,ST),(6,1,ST),(5.4,6,ST),(5.9,6.4,SH),(3.2,7,ST),(2.8,14.6,ST),(3.4,15,SH),(3.4,15.6,SH)],24,ST)
    for i in range(3):a=i/3*tau;figure(m,5*sin(a),6.8,5*cos(a),5.4,WH,0)
    figure(m,0,15.6,0,9.5,(.30,.42,.34,.55));m.beam((0,2,7.6),(0,2,10.2),1.8,BZ);m.beam((0,2.8,9.4),(0,3.4,11.2),1.4,BZ);return m
def nation():
    m=M();base(m,34,34);m.lathe(0,0,0,[(17,0,ST),(17,.7,ST),(16.4,.8,WT),(8,.9,WT),(8,2.4,ST),(6,3,ST)],28,ST);m.box(0,3,0,5,4,9,BZ);m.lathe(0,7,0,[(1.6,0),(1.6,1.6),(0,1.7)],12,BZ);figure(m,0,8.6,0,5.4,(.36,.46,.36,.6))
    for s in(-1,1):horse(m,s*2.4,2,8,1.5,BZ,.1*s,0);figure(m,s*5,3,3,4,BZ,0)
    for s in(-1,1):m.box(s*36,-3,128,14,17,14,ST);m.box(s*36,14,128,15,1.4,15,SH);m.lathe(s*36,15,128,[(2.4,0),(2.2,1.2),(1.9,1.8),(1.7,26),(2.7,28),(2.7,29.4)],16,SH);figure(m,s*36,44.4,128,4.4,WH);[m.win(s*36+nx*7,1,128+nz*7,4,7,nx,nz,LT2,1) for nx,nz in FACES]
    return m
def bercy():
    m=M();base(m,122,122);m.box(0,0,0,118,26,118,GRS,.60);
    for nx,nz in FACES:
        for k in range(7):t=(k+.5)/7;w=118*(1-.40*t)/2;m.box(nx*(w+.3),26*t,nz*(w+.3),2*w if nz else .5,.5,2*w if nx else .5,(.55,.65,.60,.45))
        m.win(nx*59,0,nz*59,26,8,nx,nz,(.55,.40,1,1))
    m.box(0,26,0,66,4,66,(.20,.24,.30,.35))
    for i in range(7):
        q=-33+i*11;m.beam((q,31,-33),(q,31,33),1.0,WL);m.beam((-33,33,q),(33,33,q),1.0,WL)
        if i<6:m.beam((q,31,-33),(q+11,33,33),.4,WL)
    for a in(-1,1):
        for b in(-1,1):m.lathe(a*30,0,b*30,[(2.6,0),(2.6,38)],14,(.55,.55,.58,.35));m.lathe(a*30,38,b*30,[(0,0),(1,.4),(1,2),(0,2.4)],8,(.6,.4,1,1))
    return m
def lutece():
    m=M();n=40
    for t in range(9):
        r=26+t*2.6;y=t*1.0-1
        for i in range(n):
            a,b=(i/n*.80+.10)*tau,((i+1)/n*.80+.10)*tau;P=lambda q,R_,h:(R_*sin(q),h,R_*.82*cos(q));m.quad(P(b,r,y-1),P(a,r,y-1),P(a,r,y+1),P(b,r,y+1),ST);m.quad(P(b,r,y+1),P(a,r,y+1),P(a,r+2.7,y+1),P(b,r+2.7,y+1),SH)
    i0=m.v((0,.2,0),PK);l=[m.v((26*sin(i/n*tau),.2,21.4*cos(i/n*tau)),PK) for i in range(n)]
    for i in range(n):m.F.append((i0,l[i],l[(i+1)%n]))
    for i in range(12):a=i/12*tau;m.lathe(27*sin(a),0,22*cos(a),[(.15,0),(.12,3),(.5,3.3),(0,4.4)],6,LIT)
    return m
def serres():
    m=M();base(m,102,32);G_=(.30,.62,.50,.62)
    for x in(-36,36):
        glasshall(m,x,6,0,26,12,30,8,G_,(.8,.9,.86,.7),5);m.box(x,0,0,26,6,30,(.24,.44,.38,.55));wins(m,x,0,0,26,30,(.8,),2.6,(2,4.8),col=(.65,1,.7,.85),p=.8)
    m.box(0,0,0,46,9,16,(.24,.44,.38,.5));wins(m,0,0,0,46,16,(.8,),2.6,(2,7),col=(.65,1,.7,.85),p=.8);glasshall(m,0,9,0,46,5,16,8,G_,(.8,.9,.86,.7),4)
    for x in range(-44,45,8):m.box(x,0,26,5,.5,10,(.30,.10,.18,.4) if (x//8)%2 else(.24,.22,.06,.4))
    return m
def minaret():
    m=M();base(m,10,10);W_=(.82,.78,.70,.5);T_=(.10,.42,.32,.45);m.box(0,0,0,6.4,26,6.4,W_);m.box(0,26,0,7.4,1.2,7.4,T_)
    for i in range(4):
        for j in(-1.0,-.34,.34,1.0):
            nx,nz=FACES[i];m.box(nx*3.2-nz*j*3,27.2,nz*3.2+nx*j*3,.9,1.3,.9,W_)
    for nx,nz in FACES:m.win(nx*3.2,7,nz*3.2,3.6,13,nx,nz,T_,1);m.win(nx*3.22,9,nz*3.22,1.6,6,nx,nz,LIT,1);m.box(nx*3.2,22,nz*3.2,6.4 if nz else .3,2.4,6.4 if nx else .3,T_)
    m.box(0,27,0,3.6,6,3.6,W_);m.box(0,33,0,4.2,2.6,4.2,T_,.04);m.lathe(0,35.4,0,[(.1,0),(.5,.6),(.1,1.2),(.35,1.8),(0,3)],8,GO)
    m.box(16,0,-14,30,9,26,W_);m.roof(16,9,-14,30,3,27,T_);dome(m,20,11,-14,5,6,T_,16);m.box(-14,0,-14,22,7,22,W_);m.roof(-14,7,-14,23,2.6,23,T_);return m
def augustin():
    m=church(74,36,26,15,None,0,ZN,ros=0,but=0,apse=0);m.box(0,0,37,22,32,5,ST);m.roof(0,32,37,5,9,22,ZN,ang=pi/2,gab=SH);rose(m,0,24,39.6,5.4,0,1)
    for u in(-6.4,0,6.4):m.win(u,.6,39.6,4,8,0,1,LIT,1)
    for i in range(13):figure(m,-9.6+i*1.6,14.6,39.8,3,WH,0)
    z=-18;m.box(0,0,z,46,28,34,ST);m.lathe(0,28,z,[(14,0,ST),(14,10,ST),(15.4,10.6,SH),(15.4,12,SH)],28,ST)
    for i in range(20):a=i/20*tau;m.win(14.05*sin(a),30,z+14.05*cos(a),2,5,sin(a),cos(a),LT2,1)
    y=dome(m,0,40,z,14.4,18,ZN,28,1.42,16,(.45,.52,.55,.4));lant(m,0,y-.4,z,2.4,17)
    for a in(-1,1):
        for b in(-1,1):m.lathe(a*21,0,z+b*15,[(4,0),(4,32)],8,ST);dome(m,a*21,32,z+b*15,4,5.5,ZN,12);lant(m,a*21,37,z+b*15,.9,6)
    return m
def trinite():
    m=church(76,32,28,16,None,1,SL,ros=0,but=1);m.box(0,0,40,34,20,8,ST);m.box(0,20,40,35,1.4,9,SH);m.box(0,20,38,18,14,7,ST);rose(m,0,27,41.7,4.6,0,1);ped(m,0,34,38,18,6,7)
    for u in(-11,0,11):m.win(u,.6,44.1,6,8,0,1,LIT,1)
    m.box(0,34,36,9,16,9,ST)
    for nx,nz in FACES:m.win(nx*4.5,37,36+nz*4.5,4,8,nx,nz,(.3,.22,.14,.6),1);clock(m,nx*4.5,48,36+nz*4.5,1.3,nx,nz)
    m.box(0,50,36,10,1,10,SH);m.lathe(0,51,36,[(4.4,0),(4.4,6),(4.8,6.4),(0,14)],8,SL)
    for s in(-1,1):m.lathe(s*14,20,39,[(2.6,0),(2.6,9),(3,9.4),(0,15)],8,ST);m.lathe(s*13,0,62,[(5,0,ST),(5,1,ST),(4.6,1.1,WT),(0,1.2,WT)],16,ST)
    return m
def gate(w=24,h=24,d=5,arch=8,ah=15):
    m=M();base(m,w+2,d+2);r=arch/2;s=(w-arch)/2
    for q in(-1,1):m.box(q*(arch/2+s/2),0,0,s,ah,d,ST);m.win(q*(arch/2+s/2),0,d/2,2,4,0,1,D0,1);[m.beam((q*(arch/2+s/2),5,k*(d/2+.5)),(q*(arch/2+s/2),ah,k*(d/2+.5)),1.4,SH) for k in(-1,1)]
    m.box(0,ah,0,w,h-ah,d,ST);m.box(0,ah+1,0,w+1,.7,d+1,SH);m.box(0,h-4.5,0,w+1.4,.9,d+1.4,SH);m.box(0,h,0,w+.6,.8,d+.6,SH)
    for k in range(10):
        a,b=k/10*pi,(k+1)/10*pi;P=lambda t,z:(r*cos(t),ah-r+r*sin(t),z);m.quad(P(a,-d/2),P(a,d/2),P(b,d/2),P(b,-d/2),LT2)
        for z in(-d/2-.06,d/2+.06):q=lambda t:(r*cos(t),ah,z);[m.quad(P(a,z),q(a),q(b),P(b,z),ST),m.quad(P(b,z),q(b),q(a),P(a,z),ST)]
    for z in(-1,1):m.box(0,h-3.4,z*(d/2+.05),w*.7,2.4,.2,GO)
    return m
def pstdenis():return gate(25,24.6,5,8,15.4)
def pstmartin():return gate(18,17.6,4.5,5,10.5)
def carrousel():
    m=M();base(m,24,8);H=14.6
    for x in(-9.6,-3.6,3.6,9.6):m.box(x,0,0,3.4 if abs(x)>5 else 2.6,9.6,6.6,ST)
    m.box(0,9.6,0,22.6,1.8,6.8,PK);m.box(0,11.4,0,23.4,.8,7.4,SH);m.box(0,12.2,0,20,3,6,ST);m.box(0,15.2,0,20.6,.6,6.6,SH)
    for z in(-1,1):cols(m,-9.8,z*4,9.8,z*4,4,0,9.8,.5,(.72,.40,.32,.5));[figure(m,x,12.2,z*4,3,WH,0) for x in(-9.8,-3.4,3.4,9.8)]
    for x,w in((-6.5,2.6),(0,4.6),(6.5,2.6)):m.box(x,8.2,0,w+.4,1.4,6.2,LT2)
    for x in(-1.8,-.6,.6,1.8):horse(m,x,15.8,1.6,.95,GO,0,0)
    m.box(0,15.8,-1,2,1.4,2.4,GO);figure(m,0,17,-1,3.4,GO,0);return m
def pyramide():
    m=M();G_=(1.0,.74,.40,.85)
    for x,z,a,h in((0,0,17.7,21.6),(0,-34,4,5),(-34,0,4,5),(34,0,4,5)):
        n=16 if a>9 else 4
        for r in range(4):
            ca,sa=cos(r*pi/2),sin(r*pi/2);P=lambda u,y,v:(x+u*ca+v*sa,y,z-u*sa+v*ca);m.tri(P(-a,.2,a),P(a,.2,a),P(0,h,0),(1,.76,.44,.5))
            for i in range(n+1):t=i/n;m.beam(P(-a+2*a*t,.3,a+.1),P(-a+a*t,h*t,a*(1-t)+.1),.22,G_);m.beam(P(a-2*a*t,.3,a+.1),P(a-a*t,h*t,a*(1-t)+.1),.22,G_)
            m.beam(P(a,.2,a),P(0,h,0),.5,(1,.9,.7,1))
    for r in range(4):
        ca,sa=cos(r*pi/2+pi/4),sin(r*pi/2+pi/4);P=lambda u,y,v:(u*ca+v*sa,y,-u*sa+v*ca);m.quad(P(-15,.25,40),P(15,.25,40),P(4,.25,24),P(-4,.25,24),WT)
    return m
def ecolemil():
    m=M();base(m,42,34);m.box(0,0,0,36,22,26,ST);wins(m,0,0,0,36,26,(1.5,11),5,(2.4,6),p=.6);cols(m,-9,14,9,14,8,1,18,1.05);m.box(0,19,13.4,24,3,5,SH);ped(m,0,22,13.4,24,5.4,5);m.box(0,22,0,37,1.2,27,SH)
    P=[(12.4,0),(12,4),(10.6,9),(7.6,13.6),(5,15)];[m.box(0,23.2+a[1],0,a[0]*2,b[1]-a[1],a[0]*2,SL,b[0]/a[0]) for a,b in zip(P,P[1:])];m.box(0,38,0,10,1,10,GO);lant(m,0,39,0,2,9)
    for a in(-1,1):
        for b in(-1,1):figure(m,a*12,23,b*11,4,WH,0)
    return m
def liberte():
    m=M();G_=(.30,.52,.44,.66);m.box(0,-5,0,16,6,16,ST,.95);m.box(0,1,0,7,8,7,ST,.86);m.box(0,9,0,6.6,.8,6.6,SH);y=9.8
    m.lathe(0,y,0,[(1.9,0),(1.6,2.6),(1.25,5.2),(1.35,6.6),(1.0,7.6),(.42,8),(.36,8.4),(.62,8.8),(.66,9.4),(.3,10),(0,10.1)],14,G_)
    for i in range(7):a=(i-3)*.42;m.beam((0,y+9.6,0),(1.5*sin(a),y+9.7+1.3*cos(a),.2),.14,G_)
    m.beam((1.0,y+7,0),(1.7,y+10.6,.2),.62,G_);m.lathe(1.75,y+10.6,.2,[(.2,0),(.5,.6),(.5,.8)],8,G_);m.lathe(1.75,y+11.4,.2,[(.4,0),(.42,.5),(0,1.5)],8,(1,.7,.25,1));m.box(-1.2,y+4.6,.8,1.1,1.7,.5,G_,1,.3);return m
def sibylle():                                              # a little temple on a rock in a lake
    m=M();rg=random.Random(2);n=22;K=(.44,.40,.32,.26);pr=[(30,-14),(25,-8),(22,2),(17,12),(14.5,20),(12.5,25),(9,27.6),(0,28)];rows=[]
    j=[[rg.uniform(.82,1.2) for _ in range(n)] for _ in pr]
    for k,(r,y) in enumerate(pr):rows.append([m.v((r*j[k][i]*sin(i/n*tau),y,r*j[k][i]*cos(i/n*tau)),K if k<5 else GRS) for i in range(n)])
    for a,b in zip(rows,rows[1:]):
        for i in range(n):q=(i+1)%n;m.F.append((a[i],a[q],b[q],b[i]))
    y=27.6;m.lathe(0,y,0,[(4.6,0),(4.6,.6)],20,SH)
    for i in range(8):a=i/8*tau;m.lathe(3.7*sin(a),y+.6,3.7*cos(a),[(.42,0),(.34,5.2),(.55,5.6)],8,WH)
    m.lathe(0,y+6.2,0,[(4.5,0),(4.6,1),(4,1.4)],20,SH);dome(m,0,y+7.4,0,4,2.8,(.66,.58,.46,.45),20,1.45);lant(m,0,y+10,0,.6,3.4);m.lathe(0,y+.7,0,[(1,0),(1,1.6),(0,2.4)],10,LIT)
    m.lathe(0,-13.5,0,[(74,0),(0,.05)],28,(.06,.14,.18,.30));m.beam((-9,26,8),(-52,22,46),1.6,SH);return m
def ballon():
    m=M();y=112;pr=[(2.2,-15),(5,-11),(9,-5),(11,2),(10.6,6),(8.4,10.4),(5,13.4),(0,14.6)];n=24;rows=[]
    for r,h in pr:rows.append([m.v((r*sin(i/n*tau),y+h,r*cos(i/n*tau)),(.95,.90,.82,.75) if (i//2)%2 else(.16,.34,.72,.8)) for i in range(n)])
    for a,b in zip(rows,rows[1:]):
        for i in range(n):j=(i+1)%n;m.F.append((a[i],a[j],b[j],b[i]))
    for i in range(8):a=i/8*tau;m.beam((2.2*sin(a),y-15,2.2*cos(a)),(2.4*sin(a),y-22,2.4*cos(a)),.12,GO)
    m.lathe(0,y-24.4,0,[(1.2,0),(3,0),(3.1,2.2),(2.7,2.2),(2.6,.3)],16,(.55,.34,.18,.7));m.beam((0,0,0),(0,y-24,0),.16,SIL);m.lathe(0,0,0,[(16,0),(16,.4),(0,.5)],24,(.40,.40,.44,.5));return m
def roue():
    m=M();r=30;c=(0,34,0);n=36
    for z in(-1.8,1.8):
        for i in range(n):
            a,b=i/n*tau,(i+1)/n*tau;P=lambda t,R_:(R_*cos(t),34+R_*sin(t),z);m.beam(P(a,r),P(b,r),.34,(.8,.9,1,1));m.beam(P(a,r-3),P(b,r-3),.24,(.6,.75,1,.9))
            if i%2==0:m.beam((0,34,z),P(a,r),.16,(.95,.85,.70,.9))
        for s in(-1,1):m.beam((s*14,0,z*3),(0,34,z),1,WL)
    m.beam((0,34,-4),(0,34,4),2.4,WL)
    for i in range(n):a=i/n*tau;x,y=(r+.4)*cos(a),34+(r+.4)*sin(a);m.box(x,y-2.8,0,1.9,2.4,2.4,(.95,.96,1,.9));m.box(x,y-2.0,0,2.0,1.1,2.5,LIT)
    m.box(0,-1,0,34,2,10,(.3,.3,.34,.4));return m
def bourse():
    m=M();base(m,46,46);m.lathe(0,0,0,[(23,0,ST),(23,16,ST),(24,16.4,SH),(24,17.6,SH),(20,18,ZN),(19.6,20,ZN)],40,ST)
    for i in range(25):a=i/25*tau;m.win(23.05*sin(a),1.4,23.05*cos(a),3,5,sin(a),cos(a),LIT,1);m.win(23.05*sin(a),10,23.05*cos(a),2.2,3.4,sin(a),cos(a),LT2);b=a+tau/50;m.box(23.2*sin(b),0,23.2*cos(b),1,16,1,SH,ang=b)
    n=24;R_=19.6
    for i in range(n):
        a,b=i/n*tau,(i+1)/n*tau
        for k in range(6):
            t,u=k/6*1.45,(k+1)/6*1.45;P=lambda q,w:(R_*cos(w)*sin(q),20+14*sin(w),R_*cos(w)*cos(q));e=((i*3+k)%4)/4;m.quad(P(a,t),P(b,t),P(b,u),P(a,u),(.62+e*.3,.60+e*.2,.52,.55+e*.35) if k else SL);m.beam(P(a,t),P(a,u),.4,SIL);m.beam(P(a,u),P(b,u),.3,SIL)
    m.lathe(29,0,-6,[(1.6,0),(1.5,1),(1.3,1.2),(1.2,26),(1.7,27),(1.7,28),(0,29)],14,SH);return m
def lafayette():
    m=M();y=30;m.lathe(0,y,0,[(17,0,SH),(17,3,SH)],30,SH);n=30;R_=16.5;C=[(1,.62,.22,1),(.95,.40,.30,1),(.35,.62,.85,.95),(1,.78,.42,1)]
    for i in range(n):
        a,b=i/n*tau,(i+1)/n*tau
        for k in range(7):
            t,u=k/7*1.42,(k+1)/7*1.42;P=lambda q,w:(R_*cos(w)*sin(q),y+3+11*sin(w),R_*cos(w)*cos(q));m.quad(P(a,t),P(b,t),P(b,u),P(a,u),C[(k+(i%3==0))%4])
        m.beam(P(a,0),P(a,.7),.3,IR);m.beam(P(a,.7),P(a,1.42),.3,IR)
    lant(m,0,y+13.6,0,1.4,7);m.box(20,y,0,4,3,3,(1,.35,.2,1));return m
def printemps():
    m=M()
    for x in(-30,30):m.lathe(x,26,0,[(6.4,0,SH),(6.4,8,SH),(7,8.4,GO),(6.6,9.4,GO)],16,SH);[m.win(x+6.45*sin(a),28,6.45*cos(a),1.8,4,sin(a),cos(a),LIT,1) for a in[i/8*tau for i in range(8)]];yy=dome(m,x,35.4,0,6.3,8.6,(.30,.45,.42,.35),20,1.35,8);lant(m,x,yy-.3,0,1.3,8)
    m.box(0,30,0,40,1.2,1.2,(1,.75,.4,1));return m
def cirque():
    m=M();base(m,46,46);C=(.80,.30,.22,.5);m.lathe(0,0,0,[(21,0,ST),(21,5,ST),(21.4,5.2,SH),(20.6,5.4,C),(20.6,15,C),(21.8,15.4,GO),(21.8,16.4,SH),(5,24,ZN),(4.6,24.2,GO),(4,27,GO),(0,30,GO)],20,ST)
    for i in range(20):a=(i+.5)/20*tau;r=20.4;m.win(r*sin(a)*.992,7,r*cos(a)*.992,3.2,5,sin(a),cos(a),LIT,1);b=i/20*tau;m.lathe(21*sin(b),5.4,21*cos(b),[(.55,0),(.45,9.4),(.7,9.8)],8,WH)
    for i in range(60):a=i/60*tau;m.lathe(22*sin(a),16.6,22*cos(a),[(0,-.2),(.24,0),(0,.2)],5,(1,.8,.45,1))
    m.box(0,0,22,9,9,4,ST);ped(m,0,9,22,10,3.4,5);[m.win(u,.5,24.1,2.2,5.6,0,1,LIT,1) for u in(-2.8,0,2.8)];horse(m,-6,9,22,1,GO,0);horse(m,6,9,22,1,GO,0);return m
def onion(m,x,y,z,r,c=GO,cross=1):
    m.lathe(x,y,z,[(r*.72,0),(r*.95,r*.35),(r*1.02,r*.75),(r*.88,r*1.2),(r*.5,r*1.7),(r*.18,r*2.15),(r*.06,r*2.6)],16,c)
    if cross:h=r*2.6+y;m.beam((x,h,z),(x,h+r*1.3,z),r*.10,GO);m.beam((x-r*.4,h+r*.8,z),(x+r*.4,h+r*.8,z),r*.10,GO)
def nevsky():
    m=M();base(m,32,34);W_=(.80,.74,.62,.5);m.box(0,0,0,20,16,26,W_);m.box(0,0,0,28,16,14,W_);m.box(0,16,0,21,.8,27,SH);m.box(0,16,0,29,.8,15,SH);wins(m,0,0,0,28,14,(3,9),5,(1.6,4),p=.7,arch=1);wins(m,0,0,0,20,26,(3,9),5,(1.6,4),p=.7,arch=1)
    m.lathe(0,16.8,0,[(4.6,0,W_),(4.4,11,W_),(4.8,11.4,GO),(3.4,13,GO),(1.7,22,GO),(1.6,24,GO)],8,W_);onion(m,0,40.4,0,2)
    for a in(-1,1):
        for b in(-1,1):x,z=a*9.5,b*9;m.lathe(x,14,z,[(2.5,0,W_),(2.4,9,W_),(2.7,9.4,GO),(1.8,11,GO),(.9,17,GO)],8,W_);onion(m,x,30.6,z,1.3)
    m.box(0,0,15,8,9,5,W_);m.roof(0,9,15,5,4,8.6,GO,ang=pi/2,gab=W_);m.win(0,.5,17.6,3.4,5,0,1,LIT,1);rose(m,0,12.6,13.2,2,0,1);return m
def russe():
    m=M();base(m,34,38);W_=(.86,.82,.74,.6);m.box(0,0,0,30,17,34,W_)
    for i in range(16):m.box(0,1+i,0,30.5,.35,34.5,(.62,.58,.50,.4))
    for x,z,r,h in((0,0,6,8),(-10,-10,3,5),(10,-10,3,5),(-10,10,3,5),(10,10,3,5)):m.lathe(x,17,z,[(r*.86,0),(r*.86,h)],20,W_);[m.win(x+r*.87*sin(a),18,z+r*.87*cos(a),r*.22,h-2,sin(a),cos(a),LIT,1) for a in[i/8*tau for i in range(8)]];onion(m,x,17+h,z,r)
    return m
def luxemb():                                               # the round pond of the garden, its queens and its boats
    m=M();m.lathe(0,0,0,[(24,0,ST),(24,.8,ST),(23,.9,WT),(0,.9,WT)],8,ST);m.lathe(0,.9,0,[(1.4,0,ST),(1,2,ST),(2.6,2.6,SH),(0,2.8,WT)],14,ST);m.beam((0,3.4,0),(0,8,0),.4,(.7,.85,1,1))
    for i in range(20):
        a=i/20*tau;x,z=52*sin(a),46*cos(a)
        if abs(sin(a))<.25:continue
        m.box(x,0,z,1.8,2,1.8,ST);figure(m,x,2,z,3.4,WH,0)
    for i,(x,z) in enumerate(((8,9),(-11,4),(4,-13),(-6,-9),(14,-3))):m.box(x,.9,z,.6,.4,1.6,WL);m.tri((x,1.4,z-.7),(x,1.4,z+.7),(x,3.2,z-.1),((.95,.3,.2,.9),(.9,.9,.85,.9),(.2,.5,.9,.9))[i%3])
    return m
def lion(m,x,y,z,s,c,ang=0):
    ca,sa=cos(ang),sin(ang);P=lambda a,b,q:(x+(a*ca+q*sa)*s,y+b*s,z+(-a*sa+q*ca)*s);m.beam(P(0,.7,-1.8),P(0,1.1,1),1.0*s,c);m.beam(P(0,1.0,.8),P(0,2.1,1.5),1.15*s,c);m.lathe(*P(0,1.5,1.6),[(.3*s,0),(.85*s,.4*s),(.8*s,1.0*s),(.3*s,1.4*s),(0,1.5*s)],10,c);m.beam(P(0,2.1,1.9),P(0,2.0,2.7),.55*s,c)
    for a in(-.4,.4):m.beam(P(a,.25,.9),P(a,.2,2.4),.34*s,c);m.beam(P(a*1.2,.4,-1.4),P(a*1.2,.2,-.5),.42*s,c)
    m.beam(P(0,.5,-2.1),P(.5,.3,-3.3),.2*s,c)
def denfert():m=M();base(m,14,24);m.box(0,0,0,7,4,14,ST);m.box(0,4,0,7.6,.6,14.6,SH);lion(m,0,4.6,-1,2.5,(.36,.46,.38,.5));return m
def chatelet():
    m=M();m.lathe(0,0,0,[(9,0,ST),(9,1,ST),(8.4,1.1,WT),(5,1.2,WT),(5,2.4,ST),(3.4,2.6,ST)],24,ST);m.box(0,2.4,0,4,3.6,4,ST);m.lathe(0,6,0,[(1.3,0),(1.1,1),(1,12),(1.7,14),(1.8,15),(1,15.4),(.9,16.6),(0,17)],14,SH);figure(m,0,22.6,0,3.4,GO);
    for i in range(4):a=i/4*tau+pi/4;lion(m,5.4*sin(a),2.4,5.4*cos(a),.7,ST,a)
    return m
def stmichel():
    m=M();base(m,28,10);m.box(0,0,0,26,18,5,ST);m.box(0,18,0,27,1.2,6,SH);m.box(0,19,0,20,6,4.6,ST);ped(m,0,25,0,20,4,5);m.win(0,3,2.5,7,8,0,1,(.45,.36,.26,.4),1)
    for x in(-11,-5.6,5.6,11):m.lathe(x,2,3.2,[(.7,0),(.58,13),(1,14)],10,(.72,.36,.28,.55));figure(m,x,16.4,3.2,3.4,BZ,0)
    figure(m,0,6.6,3.4,5.4,BZ);m.beam((-.6,10,3.2),(-3,13.4,2.8),.5,BZ);m.beam((.6,10,3.2),(3,13.4,2.8),.5,BZ);m.lathe(0,2,3.6,[(3,0),(2.6,2.6),(1.4,4.8)],9,(.34,.32,.28,.4))
    for i in range(4):m.box(0,2.2-i*.7,6+i*2.2,14+i*3,.4,2.6,WT)
    for s in(-1,1):lion(m,s*10,0,9,.8,BZ)
    return m
def vosges():
    m=M();m.box(0,0,0,4,3.2,7,ST);horse(m,0,3.2,0,1.5,WH)
    for a in(-1,1):
        for b in(-1,1):m.lathe(a*31,0,b*31,[(5.4,0,ST),(5.4,.8,ST),(5,.9,WT),(1,1,WT),(.8,3,ST),(3,3.6,ST),(2.8,3.8,WT),(.5,4,ST),(.4,5.6,ST),(1.6,6,ST),(0,6.8,WT)],20,ST)
    return m
def halles():
    m=M();base(m,150,140);Y=(.92,.80,.46,.72);nx,nz=22,24;H=lambda u,v:14.5+4.2*sin(u*2.6+.6)*cos(v*2.0)-5.5*math.exp(-((u*1.1)**2+(v*1.3)**2)*2.2)
    for i in range(nx):
        u0,u1=i/nx*2-1,(i+.78)/nx*2-1
        for j in range(nz):v0,v1=j/nz*2-1,(j+1)/nz*2-1;c=(Y[0]*(.8+.2*((i*3+j)%3)/2),Y[1]*(.85+.15*((i+j)%2)),Y[2],.5+.35*((i*5+j*2)%4)/3);P=lambda u,v,t:(u*74,H(u,v)+t,v*68);m.quad(P(u0,v0,0),P(u0,v1,0),P(u1,v1,.9),P(u1,v0,.9),c)
    for s in(-1,1):m.box(s*56,0,0,32,10.5,124,(.30,.34,.34,.30));wins(m,s*56,0,0,32,124,(.8,5.8),4,(3.3,4),col=(1,.84,.55,.95),p=.75)
    return m
def panth():
    m=pantheon()                                            # its long blind walls get their garlands and their light
    for z in(-16.06,16.06):
        for i in range(12):x=-49+i*9;m.beam((x-2.6,17,z),(x,15.6,z),.5,WH);m.beam((x,15.6,z),(x+2.6,17,z),.5,WH)
    for i in range(6):
        for z in(-1,1):m.box(-40+i*18,0,z*16.2,1.6,24,.7,SH)
    for x in(-34,34,88):m.box(0 if x!=88 else 0,24,0,.1,.1,.1,ST)
    m.roof(-34,25.6,0,42,5,30,ZN);m.roof(38,25.6,0,34,5,30,ZN);m.roof(0,25.6,-30,24,5,32,ZN,ang=pi/2);m.roof(0,25.6,30,24,5,32,ZN,ang=pi/2);return m
def garnier():                                              # front to +z
    m=M();base(m,104,170);G2=(.20,.42,.35,.30);m.box(0,0,52,68,19,34,ST);m.box(0,19,52,70,1.4,36,SH);m.box(0,20.4,52,66,5,32,ST);m.box(0,25.4,52,68,1.2,34,GO)
    for i in range(7):x=-24+i*8;m.win(x,.6,69.1,4.4,6,0,1,LT2,1);m.win(x,11,69.1,3.4,6,0,1,LIT);
    for i in range(8):x=-28+i*8;[m.lathe(x+q,9,70.6,[(.8,0),(.62,9.4),(1,10)],10,WH) for q in(-.9,.9)]
    m.box(0,8.2,70.4,68,.9,3.6,SH);m.box(0,19,70.4,68,1.6,3.6,SH)
    for s in(-1,1):m.box(s*30,0,54,11,28,34,ST);m.roof(s*30,28,68,4,3,11,SH,ang=pi/2,gab=GO);m.box(s*30,30,66,4,1.4,4,GO);figure(m,s*30,31.4,66,6,GO);figure(m,s*30-2.4,31,66,4.2,GO,0);figure(m,s*30+2.4,31,66,4.2,GO,0)
    m.box(0,0,6,58,26,62,ST);wins(m,0,0,6,58,62,(2,11,19),6,(2.4,5),p=.4,arch=1);m.box(0,26,6,59,1.2,63,SH);m.lathe(0,27,16,[(20,0,ST),(20,5,ST),(21,5.4,SH),(21,6.4,GO)],36,ST)
    for i in range(24):a=i/24*tau;m.win(20.05*sin(a),28.4,16+20.05*cos(a),2,2.6,sin(a),cos(a),LIT)
    m.lathe(0,33.4,16,[(20.4,0),(19,4),(15.4,8),(9,11),(4.4,12.2),(4.6,13,GO),(4.2,15.4,GO),(4.8,15.8,GO),(3,18,GO),(.6,21,GO),(0,22,GO)],36,G2)
    m.box(0,0,-38,62,42,34,ST);m.roof(0,42,-38,34,15,64,G2,ang=pi/2,gab=ST);figure(m,0,56.4,-21,7,GO);wins(m,0,0,-38,62,34,(2,11,20,29),6,(2.2,4.6),p=.35);[figure(m,s*31,42,-21.5,6,GO,0) for s in(-1,1)]
    m.box(0,0,-68,66,20,28,ST);wins(m,0,0,-68,66,28,(2,8,14),5,(2,3.6),p=.4);mans(m,0,20,-68,66,7,28,ZN,.6)
    for s in(-1,1):m.box(s*38,0,10,20,16,26,ST);m.lathe(s*44,16,10,[(9.4,0,ST),(9.4,4,ST),(9.8,4.4,GO),(8.6,7,G2),(5,10.4,G2),(1.4,11.6,G2),(1.4,13,GO),(0,15,GO)],20,ST);wins(m,s*38,0,10,20,26,(1.5,9),5,(2.4,5),p=.6,arch=1)
    for i in range(12):x=-44+i*8;m.lathe(x,0,84,[(.24,0,BZ),(.2,4.4,BZ),(.6,4.8,LIT),(.6,5.7,LIT),(0,6.2,LIT)],8,LIT)
    return m
def juillet():
    m=M();base(m,24,24);m.lathe(0,-1,0,[(12,0),(12,2),(9,2.4),(9,4)],20,ST);m.box(0,3,0,9,5,9,SH);m.box(0,8,0,8,1,8,WH);m.lathe(0,9,0,[(3.6,0),(3.2,1.2),(2.4,1.8),(2.2,32),(3.2,34),(3.8,34.4),(3.8,36.4)],20,(.20,.40,.30,.36))
    for y in(16,23,30):m.lathe(0,y,0,[(2.6,0),(2.66,.7),(2.5,1)],20,GO)
    for i in range(8):a=i/8*tau;m.beam((2.5*sin(a),11,2.5*cos(a)),(2.3*sin(a),41,2.3*cos(a)),.3,(.30,.50,.38,.42))
    m.lathe(0,45.4,0,[(1.6,0),(1.6,2.2),(.6,2.8),(.9,3.6),(0,4.4)],12,GO);figure(m,0,48.6,0,4.6,GO);m.beam((-.4,52.4,0),(-2.6,54.6,-.6),.7,GO);m.beam((.4,52.4,0),(2.4,55,-.6),.7,GO);return m
def grandp():                                               # after the plan: the long nave to the east side, its cross and its dome
    m=M();base(m,100,200);G_=(.28,.44,.46,.52);m.box(0,0,0,56,18,196,ST);m.box(0,18,0,58,1.4,198,SH)
    for x in(-1,1):cols(m,x*30,-80,x*30,80,24,2,13,1);m.box(x*30,15,0,4,3,168,SH);[m.win(x*28,2,z,3.4,10,x,0,LT2,1) for z in range(-77,80,7)]
    glasshall(m,0,18.4,-52,46,20,84,10,G_,step=7);glasshall(m,0,18.4,52,46,20,84,10,G_,step=7)
    m.lathe(0,24,0,[(27,0),(26,6),(22,14),(15,20),(8,23),(6,23.4),(6,27),(2,30,GO),(.3,36,GO),(0,40,GO)],28,G_)
    for i in range(16):
        a=i/16*tau
        for(r0,y0),(r1,y1) in zip([(27,0),(26,6),(22,14),(15,20),(8,23)],[(26,6),(22,14),(15,20),(8,23),(6,24)]):m.beam((r0*sin(a),24+y0,r0*cos(a)),(r1*sin(a),24+y1,r1*cos(a)),.6,(.62,.80,.74,.6))
    for z in(-1,1):m.box(0,0,z*96,50,24,10,ST);m.win(0,2,z*101.05,14,10,0,z,LIT,1);[horse(m,x,24,z*98,2.4,(.22,.42,.34,.5),0 if z>0 else pi,1) for x in(-18,18)]
    return m
def petitp():
    m=M();base(m,122,78);m.box(0,0,22,118,15,24,ST);m.box(0,15,22,120,1.4,26,SH);cols(m,-50,35.4,50,35.4,20,2,11.4,.95);m.box(0,13.4,34.6,106,2,5,SH);[m.win(x,3,34.1,3.4,8,0,1,LT2,1) for x in range(-48,49,7)]
    m.box(0,0,28,24,20,24,ST);m.win(0,1,40.1,10,8,0,1,(1,.74,.32,1),1);[m.beam((10*cos(a)*.62,9+10*sin(a)*.62,40.5),(10*cos(a),9+10*sin(a),40.5),.5,GO) for a in[i/10*pi for i in range(11)]];y=dome(m,0,20,26,11,13,SL,24,1.35,8);lant(m,0,y-.3,26,2.4,9)
    for s in(-1,1):m.box(s*54,0,20,18,19,32,ST);mans(m,s*54,19,20,18,8,32,SL,.5);m.win(s*54,2,36.1,6,9,0,1,LT2,1);m.box(s*44,0,-14,18,13,50,ST);mans(m,s*44,13,-14,18,4,50,ZN,.6)
    m.box(0,0,-34,90,13,14,ST);mans(m,0,13,-34,90,4,14,ZN,.6);m.box(0,0,-10,60,.5,34,GRS);return m
def inval2():                                               # only the church: the long wings are the real ones
    m=M();base(m,62,62);b=invalides();keep=[f for f in b.F if all(abs(b.V[i][0])<30 and b.V[i][2]>-30 for i in f)];o=len(m.V);m.V+=b.V;m.C+=b.C;m.F+=[tuple(i+o for i in f) for f in keep]
    cols(m,-10,29.4,10,29.4,6,1,11,.9);m.box(0,12,29.4,24,1.8,4,SH);cols(m,-8,29.2,8,29.2,4,14,9,.8);m.box(0,23,29.2,20,1.6,4,SH);ped(m,0,24.6,29.2,20,4.4,4);return m
def ndame():                                                # front to +z. 128 m long, towers of 69 m, the spire at 96
    m=M();base(m,52,136);W,NW,H,A=40,14,34,16;z0,z1=-46,52;L=z1-z0;ZL=(.10,.12,.15,.05)
    m.box(0,0,(z0+z1)/2,W,10,L,ST);m.box(0,10,(z0+z1)/2,W+.8,.8,L+.8,SH);m.box(0,10,(z0+z1)/2,28,11,L,ST);m.box(0,21,(z0+z1)/2,28.8,.8,L+.8,SH);m.box(0,21,(z0+z1)/2,NW,H-21,L,ST);m.roof(0,H,(z0+z1)/2,L,11,NW+1.6,ZL,ang=pi/2,gab=ST)
    for s in(-1,1):
        for a,b,y0,y1 in((20,14,10.8,13),(14,7,21.8,24)):q=[(s*a,y0,z0),(s*a,y0,z1),(s*b,y1,z1),(s*b,y1,z0)];m.quad(*(q if s<0 else q[::-1]),ZL)
    n=13                                                   # the bays, their windows, their buttresses that fly over two aisles
    for i in range(n):
        z=z0+(i+.5)*L/n;zz=z+L/n/2
        for s in(-1,1):
            m.win(s*20,2.5,z,3.6,4.6,s,0,LT2,1.3);m.win(s*14,13,z,2.8,5.4,s,0,LT2,1.2);m.win(s*7,24.6,z,3.2,5.4,s,0,LIT,1.3)
            if i<n-1 and not(-12<zz<8):
                m.box(s*21.4,0,zz,3.4,17,1.7,ST,.9);pinn(m,s*21.2,17,zz,1,9,SH);m.beam((s*20.8,17.6,zz),(s*7.2,30.5,zz),1.0,SH);m.beam((s*20.8,15.4,zz),(s*14,20.5,zz),.8,SH);m.beam((s*22,14.5,zz),(s*25,14.2,zz),.5,ST)
            m.win(s*7.02,31.6,z,5.4,.5,s,0,SH)
    m.box(0,0,-2,48,H,15,ST);m.roof(0,H,-2,48,11,16,ZL,gab=ST)                                     # the crossing
    for s in(-1,1):
        rose(m,s*24,21,-2,6.4,s,0,((.55,.20,.95,1),(.25,.35,1,1),(.95,.25,.45,1)));m.win(s*24,1,-2,5,7,s,0,LT2,1.3)
        for u in(-5,-2.5,2.5,5):m.win(s*24,11,-2+u,1.8,3.4,s,0,LT2,1.2)
        for u in(-8.4,8.4):m.box(s*23.6,0,-2+u,3,36,2.4,ST,.8);pinn(m,s*23.6,36,-2+u,1.1,10,SH)
    for r,h0,h1,rr in((20,0,10,14),(14,10,21,7),(7,21,34,0)):m.lathe(0,0,z0,[(r,h0,ST),(r,h1,ST),(r+.5,h1+.1,SH),(r+.5,h1+.8,SH),(r+.4,h1+.85,ZL),(rr if rr else 0,h1+(3 if rr else 11),ZL)],18,ST)
    for i in range(9):                                      # the chevet, the prettiest side
        a=pi/2+(i+.5)/9*pi;c,s=cos(a),sin(a);P=lambda r,y:(r*s,y,z0+r*c);m.win(*P(20.05,2.5),3.4,4.6,s,c,LT2,1.3);m.win(*P(14.05,13),2.6,5,s,c,LT2,1.2);m.win(*P(7.05,24.6),2,5.4,s,c,LIT,1.3)
        a=pi/2+i/9*pi if i else pi/2+.02;c,s=cos(a),sin(a);x,y,z=P(22,0);m.box(x,0,z,1.8,16,3.6,ST,.9,ang=a);pinn(m,x,16,z,1,9,SH);m.beam(P(21.6,17),P(7.2,30),.9,SH);m.beam(P(21,15),P(14,20.5),.7,SH)
    z=z1+6                                                 # the front
    for s in(-1,1):
        x=s*14.6;m.box(x,0,z,14.4,46,13,ST);m.box(x,46,z,12.6,21.5,11.4,ST);m.box(x,67.5,z,14,1.5,12.8,SH);[m.box(x+a*6.4,0,z+b*5.8,2.6,66,2.6,ST,.82) for a in(-1,1) for b in(-1,1)]
        for nx,nz,d in((0,1,5.7),(0,-1,5.7),(1,0,6.3),(-1,0,6.3)):
            for u in(-2.4,2.4):m.win(x+nx*d-nz*u,48,z+nz*d+nx*u,2.6,13,nx,nz,(.36,.24,.13,.72),1.3);[m.box(x+nx*(d+.2)-nz*u,49+k*1.9,z+nz*(d+.2)+nx*u,2.4 if nz else .3,.35,2.4 if nx else .3,SH) for k in range(7)]
        for k in range(8):m.box(x-5.6+k*1.6,69,z+6,.5,1.6,.5,SH)
        for a in(-1,1):m.beam((x+a*6.6,66,z+6),(x+a*8.4,66.6,z+8.4),.5,ST);pinn(m,x+a*6,69,z-5.4,.6,3.4,SH)
    m.box(0,0,z,15,43,12.4,ST)
    for x,w,h in((-14.6,7,9),(0,8,10),(14.6,7,9)):
        for k in range(4):m.win(x,0,z+6.55+(k*.02),w-k*1.2,h-k*1.0,0,1,(SH,ST,(.55,.36,.20,.8),LT2)[k],1.15)
    m.box(0,16.4,z+6.6,43.6,.8,1,SH);m.box(0,21.6,z+6.6,43.6,.9,1.2,SH)
    for i in range(28):figure(m,-20.6+i*1.527,17.2,z+7,3.9,WH,0)
    rose(m,0,30.4,z+6.4,5.6,0,1,((.30,.36,1,1),(.95,.30,.40,1),(.60,.25,.95,1)))
    for s in(-1,1):
        for u in(-2.6,2.6):m.win(s*14.6+u,25.4,z+6.6,3.4,6.4,0,1,LT2,1.3)
    m.box(0,37.4,z+6.6,43.6,.7,1,SH);cols(m,-20.8,z+7,20.8,z+7,26,38,6.4,.3,SH,6);m.box(0,44.4,z+6.4,44,1.3,1.8,SH);m.box(0,38,z+5.4,43,6.4,1,(.50,.36,.22,.55))
    m.lathe(0,H+8,-2,[(2.6,0,ZL),(2.4,9,ZL),(3,9.5,GO),(2,12,ZL),(1.5,20,ZL),(.7,38,ZL),(.15,52,GO),(0,54,GO)],8,ZL);m.lathe(0,96,-2,[(0,0),(.6,.4),(.6,1),(0,1.6)],8,GO)
    for i in range(4):
        a=pi/4+i*pi/2
        for k in range(3):figure(m,(5+k*2.2)*sin(a),H+6-k*2.2,-2+(5+k*2.2)*cos(a),3,CU,0)
    return m
def arc():
    m=M();base(m,56,34);G=(.60,.53,.43,.40);W,D,H=45,22,49.5;aw,ah=14.6,29.2
    for sx in(-1,1):
        for sz in(-1,1):m.box(sx*(aw/2+(W-aw)/4),0,sz*7.6,(W-aw)/2,20,D/2-3.8-.0,ST)
        m.box(sx*(aw/2+(W-aw)/4),20,0,(W-aw)/2,9.2,D,ST);m.quad(*[(sx*(aw/2+q),20,z) for q,z in((0,-3.8),(0,3.8),(15.2,3.8),(15.2,-3.8))],LT2)
        [m.win(sx*(aw/2-.02),0,0,7.4,16,-sx,0,(.16,.10,.06,.6),1),m.win(sx*(W/2),0,0,7.4,15,sx,0,(.22,.14,.08,.7),1)]
    m.box(0,ah,0,W,H-ah-3,D,ST);n=14;r=aw/2;yy=ah-r
    for k in range(n):
        a,b=k/n*pi,(k+1)/n*pi;P=lambda t,z:(r*cos(t),yy+r*sin(t),z);m.quad(P(a,-D/2),P(a,D/2),P(b,D/2),P(b,-D/2),(.95,.58,.26,.85))
        for z in(-D/2,D/2):q=lambda t:(r*cos(t),ah+.01,z);m.quad(P(a,z),q(a),q(b),P(b,z),ST)
        for z in(-D/2-.4,D/2+.4):m.beam((1.06*r*cos(a),yy+1.06*r*sin(a),z),(1.06*r*cos(b),yy+1.06*r*sin(b),z),.9,SH)
    for y,h,e in((20.4,1,1.2),(29.4,1.4,1.8),(34,1.2,2.6),(35.2,.6,3.6),(45.6,1.0,2.2),(46.6,2.9,.0)):m.box(0,y,0,W+e,h,D+e,SH if e else ST)
    for i in range(44):                                     # the long procession of the frieze
        for z in(-1,1):x=-W/2+.6+i*1.02;m.box(x,30.9,z*(D/2+.35),.55,2.6+.35*sin(i*1.7),.5,WH)
        if i<21:
            for s in(-1,1):m.box(s*(W/2+.35),30.9,-D/2+.6+i*1.04,.5,2.6+.35*sin(i*2.1),.55,WH)
    for i in range(16):
        for z in(-1,1):m.box(-W/2+1.6+i*2.8,36.6,z*(D/2+.3),1.9,8,.5,G);m.lathe(-W/2+1.6+i*2.8,40.6,z*(D/2+.6),[(0,-.9),(.9,0),(0,.9)],10,SH)
    for sx in(-1,1):                                        # the four groups at the feet, and the reliefs over them
        for z in(-1,1):
            x=sx*15;m.box(x,0,z*(D/2+1.6),9,4.4,3.4,SH);[figure(m,x+(i-2)*1.7,4.4,z*(D/2+1.7),5+1.2*(2-abs(i-2)),WH,i%2) for i in range(5)];figure(m,x,8.6,z*(D/2+1.2),6,WH);m.beam((x-.4,13.4,z*(D/2+1.2)),(x-3.6,16,z*(D/2+1)),1,WH);m.beam((x+.4,13.4,z*(D/2+1.2)),(x+3.6,16,z*(D/2+1)),1,WH)
            m.box(x,22,z*(D/2+.25),9.4,6,.6,SH);[figure(m,x+(i-2)*1.7,22.6,z*(D/2+.6),4+.5*(i%2),WH,0) for i in range(5)]
    m.beam((0,yy+4,0),(0,yy-9,0),.2,WL);[m.box((i-1)*2.4,yy-8+0,0,2.4,8.6,.12,c) for i,c in enumerate(((.05,.12,.55,.9),(.95,.95,.95,1),(.85,.05,.08,.9)))]
    m.lathe(0,0,0,[(1.6,0,SH),(1.6,.3,SH),(.7,.35,LIT),(.4,1.4,(1,.55,.15,1)),(0,2.4,(1,.4,.08,1))],12,SH)
    for i in range(40):a=i/40*tau;m.lathe(60*sin(a),0,60*cos(a),[(.2,0),(.16,.9),(0,1)],5,SH)
    return m
def concorde():
    m=M();b=obelisk();m.V=b.V;m.C=b.C;m.F=b.F
    for i in range(8):a=(i+.5)/8*tau;x,z=74*sin(a),92*cos(a);m.box(x,0,z,5,5,6,ST);m.box(x,5,z,5.8,.8,6.8,SH);figure(m,x,5.8,z,4.6,WH,0)
    for i in range(18):
        a=i/18*tau;x,z=58*sin(a),76*cos(a);m.lathe(x,0,z,[(.6,0,BZ),(.5,1.6,GO),(.3,2,BZ),(.24,8,BZ),(.5,8.4,GO)],8,BZ);[m.lathe(x+q,8.2,z,[(0,0),(.55,.4),(.5,1.4),(0,1.9)],7,LIT) for q in(-1.1,1.1)];m.beam((x-1.1,8.2,z),(x+1.1,8.2,z),.2,GO)
    return m
def bateau():                                               # a long boat of glass, everybody at table, along z
    m=M();H_=(.80,.80,.78,.35);L=52;pr=[(-26,1.6),(-24,4),(-18,5),(14,5),(21,3.8),(26,.4)]
    for(z0,a),(z1,b) in zip(pr,pr[1:]):
        for s in(-1,1):q=[(s*a*.86,-1,z0),(s*b*.86,-1,z1),(s*b,1.4,z1),(s*a,1.4,z0)];m.quad(*(q if s<0 else q[::-1]),H_)
        m.quad((-a,1.4,z0),(-b,1.4,z1),(b,1.4,z1),(a,1.4,z0),(.35,.26,.18,.4))
    for i in range(14):
        z=-19+i*2.5
        for s in(-1,1):m.quad(*([(s*4.2,1.4,z),(s*4.2,1.4,z+2.3),(s*3.7,3.5,z+2.3),(s*3.7,3.5,z)][::s]),(1,.76,.42,.9));m.quad(*([(s*3.7,3.5,z),(s*3.7,3.5,z+2.3),(0,4.2,z+2.3),(0,4.2,z)][::s]),(.95,.70,.42,.65))
        m.beam((-4.2,1.4,z),(-3.7,3.5,z),.12,WL);m.beam((4.2,1.4,z),(3.7,3.5,z),.12,WL)
    m.box(0,1.4,18,5,2.6,3.6,WL,.8);m.win(0,2.3,19.9,3.6,1.2,0,1,LT2);m.beam((0,4,18),(0,6.6,18),.12,WL)
    for s in(-1,1):m.lathe(s*3,1.6,23,[(0,0),(.35,.2),(0,.7)],6,(1,.95,.8,1))
    return m
def peniche():
    m=M();C=(.10,.13,.17,.12);pr=[(-19,1.6),(-17,2.4),(15,2.5),(19,.5)]
    for(z0,a),(z1,b) in zip(pr,pr[1:]):
        for s in(-1,1):q=[(s*a*.9,-1,z0),(s*b*.9,-1,z1),(s*b,1.3,z1),(s*a,1.3,z0)];m.quad(*(q if s<0 else q[::-1]),C)
        m.quad((-a,1.3,z0),(-b,1.3,z1),(b,1.3,z1),(a,1.3,z0),(.24,.16,.10,.25))
    m.box(0,1.3,-1,3.9,1.1,24,(.42,.12,.08,.3));m.box(0,1.3,-14.6,3.8,2.4,4.4,WL);[m.win(s*1.95,1.6,z,1.1,.6,s,0,LIT) for s in(-1,1) for z in(-10,-6,-2,2,6)];[m.win(s*1.9,2.1,-14.6,2.6,1,s,0,LIT) for s in(-1,1)]
    for z in(-4,3,8):m.lathe(-.8,2.4,z,[(.5,0),(.8,.6),(0,1.5)],6,GRS)
    return m
def quarter():                                              # a car at a stop light is not a monument, but the pieces of the street are made here too
    return M()
L2=dict(hdv=hdv,tsj=tsj,horloge=horloge,stechap=stechap,institut=institut,orsay=orsay,assemblee=assemblee,madel=madel,vendome=vendome,pompidou=pompidou,eustache=eustache,halles=halles,sulpice=sulpice,valgrace=valgrace,sorbonne=sorbonne,observ=observ,montp=montp,mrouge=mrouge,galette=galette,glyon=glyon,gnord=gnord,gest=gest,repub=repub,nation=nation,bercy=bercy,lutece=lutece,serres=serres,minaret=minaret,stgerm=stgerm,augustin=augustin,trinite=trinite,pstdenis=pstdenis,pstmartin=pstmartin,carrousel=carrousel,pyramide=pyramide,ecolemil=ecolemil,liberte=liberte,sibylle=sibylle,vincentp=vincentp,ballon=ballon,roue=roue,bourse=bourse,brongn=brongn,lafayette=lafayette,printemps=printemps,cirque=cirque,nevsky=nevsky,russe=russe,luxemb=luxemb,denfert=denfert,chatelet=chatelet,stetienne=stetienne,merri=merri,stmichel=stmichel,vosges=vosges,panth=panth,opera=garnier,basti=juillet,gpal=grandp,ppal=petitp,ndame=ndame,arc=arc,bateau=bateau,peniche=peniche,obel=concorde,inval=inval2)
def write(name,m,out):
    import bpy
    us=sorted({i for f in m.F for i in f});rm={i:k for k,i in enumerate(us)};m.V=[m.V[i] for i in us];m.C=[m.C[i] for i in us];m.F=[tuple(rm[i] for i in f) for f in m.F]
    bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new(name);me.from_pydata([(p[0],-p[2],p[1]) for p in m.V],[],m.F);me.update();ca=me.color_attributes.new('COL','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.array([[max(0,min(1,q)) for q in(tuple(c)+(.3,))[:4]] for c in m.C],'f4').ravel());ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True);mt=bpy.data.materials.new(name.upper());mt.use_nodes=True;me.materials.append(mt);nt=mt.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='COL';bs=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];nt.links.new(at.outputs[0],bs.inputs['Base Color']);nt.links.new(at.outputs[1],bs.inputs['Alpha'])
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False)
if __name__=='__main__':
    want=sys.argv[1:] or list(L2);tot=0
    for k in want:
        m=L2[k]();t=sum(len(q)-2 for q in m.F);tot+=t;xs=np.array(m.V);print('LM',k,t,xs.min(0).round(),xs.max(0).round(),flush=True);write(k,m,'/home/claude/art/m/lm_%s_r.glb'%k)
    print('LMTOT',tot)
