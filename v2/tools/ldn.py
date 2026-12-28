# The far side of the water: London, its towers, the lights of the Channel. Same hand as lm.py.
import sys;sys.path.insert(0,'/home/claude/art/city')
from lm import *
import lm
BS=(.66,.56,.42,.36);BH=(.76,.66,.50,.52);BD=(.52,.43,.32,.24);BW=(1.0,.70,.34,.85);LEAD=(.13,.15,.18,.06);BL=(.16,.34,.46,.40);WHT=(.82,.80,.74,.42);RED=(.55,.06,.05,.35);GL=(.10,.14,.18,.18);PT=(.60,.58,.54,.30);DIAL=(1.0,.93,.72,.58)
def disc(m,x,y,z,r,nx,nz,col,n=28,e=.15):
    t=(-nz,nx);x+=nx*e;z+=nz*e;i=m.v((x,y,z),col);l=[m.v((x+t[0]*r*cos(k/n*tau),y+r*sin(k/n*tau),z+t[1]*r*cos(k/n*tau)),col) for k in range(n)]
    for k in range(n):m.F.append((i,l[(k+1)%n],l[k]) if (nx+nz)>0 else (i,l[k],l[(k+1)%n]))
def ringq(m,x,y,z,r0,r1,nx,nz,col,n=36,e=.22):
    t=(-nz,nx);x+=nx*e;z+=nz*e;P=lambda r,k:(x+t[0]*r*cos(k/n*tau),y+r*sin(k/n*tau),z+t[1]*r*cos(k/n*tau))
    for k in range(n):m.quad(P(r0,k),P(r1,k),P(r1,k+1),P(r0,k+1),col)
def pinn(m,x,y,z,w,h,c=BH):m.box(x,y,z,w,h*.45,w,c);m.box(x,y+h*.45,z,w*1.1,h*.55,w*1.1,c,top=.02)
def bigben():
    m=M();w=13.0
    m.box(0,0,0,w+2.4,5,w+2.4,BD);m.box(0,5,0,w,50,w,BS)
    for nx,nz in((0,1),(0,-1),(1,0),(-1,0)):
        t=(-nz,nx);P=lambda a,b,e=0:(nx*(w/2+e)+t[0]*a,b,nz*(w/2+e)+t[1]*a)
        for a in(-6.0,-3.6,-1.2,1.2,3.6,6.0):m.beam(P(a,5,.25),P(a,55,.25),.75,BH)
        for y in(14,24,34,44,54):m.beam(P(-6.6,y,.3),P(6.6,y,.3),.8,BH)
        for y in range(7,54,5):
            for a in(-2.4,0,2.4):m.win(*P(a,y),.62,2.7,nx,nz,(.62,.36,.14,.36),1)
    m.box(0,55,0,w+1.6,1.6,w+1.6,BH);m.box(0,56.6,0,w+.8,11.4,w+.8,BS);m.box(0,68,0,w+2.6,1.4,w+2.6,GO)
    for nx,nz in((0,1),(0,-1),(1,0),(-1,0)):
        h=(w+.8)/2;c=(nx*h,62.3,nz*h);ringq(m,*c,4.6,5.35,nx,nz,GO);disc(m,*c,4.6,nx,nz,DIAL)
        t=(-nz,nx);X=lambda a,b,e:(nx*(h+e)+t[0]*a,62.3+b,nz*(h+e)+t[1]*a)
        for k in range(12):
            a=k/12*tau;m.beam(X(3.7*sin(a),3.7*cos(a),.3),X(4.35*sin(a),4.35*cos(a),.3),.28,DK)
        for a,l,tk in((.0,3.9,.34),(-.18,2.5,.5)):m.beam(X(0,0,.42),X(l*sin(a),l*cos(a),.42),tk,DK)
        for a in(-6.2,6.2):m.beam(X(a,-5.6,.1),X(a,5.6,.1),.9,BH)
        for a in(-4.6,-2.3,0,2.3,4.6):m.win(nx*(h-.9)+t[0]*a,70,nz*(h-.9)+t[1]*a,1.5,4.2,nx,nz,(1.0,.80,.42,.9),1)
    for sx in(-1,1):
        for sz in(-1,1):pinn(m,sx*7.2,69.4,sz*7.2,1.3,8)
    m.box(0,69.4,0,w-1,7.2,w-1,BD);m.box(0,76.6,0,w+.4,1,w+.4,GO);m.box(0,77.6,0,w,8.5,w,LEAD,top=.42);m.box(0,86.1,0,w*.44,3.2,w*.44,(1.0,.80,.42,.8));m.box(0,89.3,0,w*.5,.6,w*.5,GO);m.box(0,89.9,0,w*.44,9,w*.44,LEAD,top=.03);m.lathe(0,98,0,[(.2,0),(.5,.8,GO),(.1,1.6),(.05,4.5)],6,GO)
    # the palace runs away to the west
    def wing(x0,x1,z,d,h,rf):
        L=x1-x0;xc=(x0+x1)/2;m.box(xc,0,z,L,h,d,BS);m.roof(xc,h,z,L,rf,d-2,LEAD,hip=3)
        n=int(L/5)
        for i in range(n+1):
            x=x0+i*L/n
            for q in(-1,1):
                m.beam((x,0,z+q*(d/2+.35)),(x,h+1,z+q*(d/2+.35)),1.0,BH)
                if i%2==0:pinn(m,x,h,z+q*(d/2+.2),1.0,6)
                if i<n:
                    for y,hh in((2,4.2),(8.5,5.2),(15.6,4.4)):
                        if y+hh<h:
                            for k in(-1,1):m.win(x+L/n/2+k*.95,y,z+q*d/2,1.25,hh,0,q,((.95,.60,.26,.55) if (i*7+k+int(y))%3 else (.16,.14,.12,.05)),1)
    wing(-118,-14,4,30,22,9);wing(-230,-150,4,30,22,9);wing(-150,-118,2,40,27,11)
    m.box(-134,0,0,18,36,18,BS);m.lathe(-134,36,0,[(9,0),(8.4,14),(8.8,15),(5,24),(4.2,30),(.4,46),(0,49)],8,BS)
    vx=-246;m.box(vx,0,0,24,88,24,BS)
    for nx,nz in((0,1),(0,-1),(1,0),(-1,0)):
        t=(-nz,nx)
        for y,hh in((6,14),(26,11),(42,11),(58,18)):
            for a in(-6.5,0,6.5):m.win(vx+nx*12+t[0]*a,y,nz*12+t[1]*a,2.6,hh,nx,nz,(.70,.42,.18,.45),1)
        for y in(22,39,55,80):m.beam((vx+nx*12.3+t[0]*-12,y,nz*12.3+t[1]*-12),(vx+nx*12.3+t[0]*12,y,nz*12.3+t[1]*12),1.3,BH)
    for sx in(-1,1):
        for sz in(-1,1):m.lathe(vx+sx*12,0,sz*12,[(2.6,0),(2.4,90),(2.9,91),(2.4,96),(.2,106)],8,BH)
    m.box(vx,88,0,25,2,25,GO);m.beam((vx,90,0),(vx,118,0),.5,DK);return m
def westbridge():                                            # 150 along z, 28 wide, deck at y=3
    m=M();L=150;n=7;s=L/n;c=(.20,.34,.26,.34)
    for q in(-1,1):
        x=q*14
        for k in range(n):
            z0=-L/2+k*s;pr=None
            for i in range(13):
                t=i/12;z=z0+1.6+(s-3.2)*t;y=-5+6.6*math.sqrt(max(0,1-((t-.5)*2)**2))
                if pr:
                    a,b,cc,d=(x,pr[1],pr[0]),(x,y,z),(x,2.7,z),(x,2.7,pr[0]);m.quad(a,b,cc,d,c)
                    if q<0:m.quad((-14,y,z),(-14,pr[1],pr[0]),(14,pr[1],pr[0]),(14,y,z),(.22,.24,.18,.30))
                pr=(z,y)
            m.win(x,-1.2,z0+s/2,1,.1,q,0,GO)
        for k in range(n+1):z=-L/2+k*s;m.box(q*12,-9,z,7,11.7,3.4,PT);m.lathe(q*15.3,-9,z,[(1.8,0),(1.8,11.6),(2.2,12)],8,PT)
        m.beam((x,2.75,-L/2),(x,2.75,L/2),.55,GO)
    return m
def towerbridge():
    m=M();S1=(.58,.52,.43,.36);S2=(.70,.63,.52,.50)
    for zt in(-41,41):
        m.box(0,-9,zt,30,13,26,PT,top=.95);m.box(0,4,zt,17,46,17,S1)
        for sx in(-1,1):
            for sz in(-1,1):m.lathe(sx*8.6,4,zt+sz*8.6,[(2.3,0),(2.2,47),(2.6,48),(2.2,52),(.15,64)],8,S2);m.lathe(sx*8.6,68,zt+sz*8.6,[(.25,0),(.45,.6),(.05,3)],5,GO)
        m.box(0,50,zt,18,1.4,18,S2);m.box(0,51.4,zt,15,15,15,LEAD,top=.10);m.lathe(0,66,zt,[(.7,0),(1,1),(.15,2),(.05,7)],6,GO)
        for nx,nz in((0,1),(0,-1),(1,0),(-1,0)):
            t=(-nz,nx)
            for y,hh in((20,5),(28,5),(36,5),(43,4)):
                for a in(-3.6,0,3.6):m.win(nx*8.5+t[0]*a,y,zt+nz*8.5+t[1]*a,1.8,hh,nx,nz,BW,1)
            if nx:
                for y in(18.5,26.5,34.5,42):m.beam((nx*8.8,y,zt-8.5),(nx*8.8,y,zt+8.5),.7,S2)
        for q in(-1,1):m.win(0,5,zt+q*8.5,8.4,8,0,q,(.05,.05,.06,.0),1)
    for x in(-5.4,5.4):
        m.box(x,44,0,3.2,4.2,65,BL)
        for k in range(16):
            z=-32+k*4
            for q in(-1,1):m.beam((x+q*1.7,44,z),(x+q*1.7,48.2,z+4),.35,WHT);m.beam((x+q*1.7,48.2,z),(x+q*1.7,44,z+4),.35,WHT)
    m.box(0,2.6,0,15,1.2,250,(.20,.19,.19,.22));
    for x in(-7.6,7.6):
        m.beam((x,4.6,-125),(x,4.6,125),.5,BL)
        for q in(-1,1):
            pr=None
            for i in range(17):
                t=i/16;z=q*(50+75*t);y=43-60*t+27*t*t+ (0 if t<.999 else 0);y=max(y,5+ (t-.72)*26 if t>.72 else 7)
                if pr:m.beam(pr,(x,y,z),1.3,BL);m.beam((x,y,z),(x,4.4,z),.28,WHT)
                pr=(x,y,z)
            m.box(x,-6,q*125,5,24,8,S1)
    return m
def tower():
    m=M();W1=(.62,.56,.46,.34);W2=(.52,.47,.39,.26)
    m.box(0,0,0,36,27,33,W1)
    for k in range(9):
        for q in(-1,1):m.box(-16+k*4,27,q*16,2,1.6,1.2,W1)
    for k in range(8):
        for q in(-1,1):m.box(q*17.5,27,-14+k*4,1.2,1.6,2,W1)
    for i,(sx,sz) in enumerate(((-1,-1),(1,-1),(1,1),(-1,1))):
        if i==1:m.lathe(sx*17.5,0,sz*16,[(4.6,0),(4.6,34),(5,35),(4.4,36),(4.2,39,LEAD),(2.2,42.5,LEAD),(.3,44.5,LEAD),(.1,49,GO)],14,W1)
        else:m.box(sx*17.5,0,sz*16,8,34,8,W1);m.lathe(sx*17.5,34,sz*16,[(3.9,0),(4.1,3,LEAD),(2.2,7,LEAD),(.3,9,LEAD),(.1,14,GO)],10,LEAD)
    for nx,nz,h in((0,1,16.5),(0,-1,16.5),(1,0,18),(-1,0,18)):
        t=(-nz,nx)
        for y in(7,15,22):
            for a in(-11,-5.5,0,5.5,11):m.win(nx*h+t[0]*a,y,nz*h+t[1]*a,1.5,3,nx,nz,BW if y>7 else (.05,.05,.05,0),1)
        for a in(-13.5,-8.2,-2.7,2.7,8.2,13.5):m.beam((nx*(h+.3)+t[0]*a,0,nz*(h+.3)+t[1]*a),(nx*(h+.3)+t[0]*a,27,nz*(h+.3)+t[1]*a),1.0,W2)
    def wall(R,h,n,r,ht):
        for k in range(4):
            a=k*pi/2;ca,sa=cos(a),sin(a);P=lambda u,v:(u*ca+v*sa,-u*sa+v*ca)
            x,z=P(0,R);
            if k==0:                                           # the gate, towards the river
                for q in(-1,1):X,Z=P(q*(R/2+4),R);m.box(X,0,Z,R-8,h,3,W2,ang=a)
            else:m.box(x,0,z,2*R,h,3,W2,ang=a)
            for i in range(int(2*R/5)):
                u=-R+2.5+i*5
                if k==0 and abs(u)<9:continue
                X,Z=P(u,R+1);m.box(X,h,Z,2.4,1.5,1,W1,ang=a)
            for i in range(n):
                u=-R+2*R*i/n
                if k==0 and i==n//2 and n%2==0:
                    for q in(-1,1):X,Z=P(q*8,R);m.lathe(X,0,Z,[(r,0),(r*.96,ht+3),(r*1.1,ht+4),(r*1.05,ht+6)],14,W1)
                    continue
                X,Z=P(u,R);m.lathe(X,0,Z,[(r,0),(r*.94,ht),(r*1.08,ht+1),(r*1.02,ht+2.6),(0,ht+2.6)],14,W1);
                for q in range(3):m.win(X+r*.97*sin(a+q-1),ht*.55,Z+r*.97*cos(a+q-1),.6,2.6,sin(a+q-1),cos(a+q-1),LIT)
    wall(62,11,4,5.4,16);wall(88,7,3,4.6,10);return m
def stpauls():
    m=M();P1=(.66,.63,.57,.36);P2=(.78,.74,.66,.52);D=(.30,.36,.38,.40)
    m.box(0,0,0,152,30,34,P1);m.box(8,0,0,38,30,76,P1);m.roof(-40,30,0,70,8,20,LEAD);m.roof(48,30,0,54,8,20,LEAD)
    for x in range(-72,76,7):
        for q in(-1,1):
            m.lathe(x,0,q*17.6,[(1,0),(.9,14)],8,P2);m.lathe(x,15.5,q*17.6,[(1,0),(.9,13)],8,P2);m.win(x+3.5,3,q*17,3,8,0,q,BW,1);m.win(x+3.5,18,q*17,2.6,7,0,q,(.1,.09,.08,.1),1)
    for q in(-1,1):m.box(0,14.6,q*17.6,154,1,1.6,P2);m.box(0,29.4,q*17.6,154,1.2,1.6,P2)
    m.lathe(8,28,0,[(21,0),(21,10),(22,11),(17.5,11.5),(17.5,30),(19,31),(19,32),(16.4,33),(16.4,37),(16.2,38,D),(15.6,44,D),(13.6,50,D),(10,56,D),(5.5,60,D),(3.4,61,P2),(3.2,71,P2),(4,72,P2),(2,76,LEAD),(1.5,78,GO),(1.9,80,GO),(.3,82,GO),(.2,86,GO)],32,P1)
    for i in range(32):a=i/32*tau;m.lathe(8+19.3*sin(a),40,19.3*cos(a),[(.9,0),(.8,17)],6,P2);m.win(8+17.5*sin(a+.1),43,17.5*cos(a+.1),1.6,9,sin(a+.1),cos(a+.1),BW,1) if i%2 else None
    for q in(-1,1):m.box(-72,0,q*17,15,40,15,P1);m.lathe(-72,40,q*17,[(6,0),(5.6,9),(6.4,10),(4.4,11),(4.2,18),(4.8,19),(2.6,22,LEAD),(1,25,LEAD),(.2,28,GO)],14,P2)
    for i in range(6):m.lathe(-80,0,-12+i*4.8,[(1.3,0),(1.1,14)],10,P2);m.lathe(-80,15.5,-9+i*3.6,[(1,0),(.9,12)],10,P2)
    m.box(-79,14,0,6,1.5,32,P2);m.box(-79,28,0,6,1.4,28,P2);m.roof(-79,29.4,0,6,7,28,P2);return m
def eye():
    m=M();R=60;cy=69;n=64;C=(.70,.78,.92,.45)
    for rr,xo in((R,-1.6),(R,1.6),(R-5,0)):
        for i in range(n):a,b=i/n*tau,(i+1)/n*tau;m.beam((rr*sin(a),cy+rr*cos(a),xo),(rr*sin(b),cy+rr*cos(b),xo),.75,C)
    for i in range(n):
        a=i/n*tau
        if i%2==0:m.beam((0,cy,2 if i%4 else -2),((R-5)*sin(a),cy+(R-5)*cos(a),0),.16,(.6,.66,.8,.5))
        m.beam(((R-5)*sin(a),cy+(R-5)*cos(a),0),(R*sin(a),cy+R*cos(a),1.6 if i%2 else -1.6),.35,C)
    for i in range(32):a=(i+.5)/32*tau;x,y=(R+3.4)*sin(a),cy+(R+3.4)*cos(a);m.lathe(x,y-2,0,[(0,0),(2,.6),(2.4,2),(2,3.4),(0,4)],10,(.50,.66,.90,.58))
    m.lathe(0,cy-1.6,0,[(0,0),(3,.4),(3,2.8),(0,3.2)],12,C)
    for q in(-1,1):m.beam((q*20,0,30),(0,cy,3),2.4,WHT)
    m.beam((0,cy,-3),(0,cy,8),2.2,WHT);return m
def shard():
    m=M();H=300;n=60;w=30
    for k in range(n):
        y,y1=k/n*H,(k+1)/n*H;a,b=w*(1-y/H*.96),w*(1-y1/H*.96)
        for q in range(4):
            c0=[(a,a),(a,-a),(-a,-a),(-a,a)];c1=[(b,b),(b,-b),(-b,-b),(-b,b)];A,B,C_,D=c0[q],c0[(q+1)%4],c1[(q+1)%4],c1[q]
            for s in range(6):
                f=lambda P,Q,t:(P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t);p0,p1,p2,p3=f(A,B,s/6),f(A,B,(s+1)/6),f(D,C_,(s+1)/6),f(D,C_,s/6);on=R(0,1);c=(1.0,.80,.50,.75) if on<.20 and y<H*.8 else (.14,.19,.25,.16+.10*(s%2))
                m.quad((p0[0],y,p0[1]),(p1[0],y,p1[1]),(p2[0],y1,p2[1]),(p3[0],y1,p3[1]),c)
    return m
def gherkin():
    m=M();n=24;rows=40;H=178;r=lambda t:max(.2,28*math.sin(.95+t*2.0)*(1 if t<.8 else max(0,(1-((t-.8)/.2)**2))**.5))
    for k in range(rows):
        for i in range(n):
            t,t1=k/rows,(k+1)/rows;a,b=(i+k*.45)/n*tau,(i+1+k*.45)/n*tau;a1,b1=(i+(k+1)*.45)/n*tau,(i+1+(k+1)*.45)/n*tau;c=(.10,.14,.16,.12) if (i%4) else (1.0,.86,.56,.55);m.quad((r(t)*sin(a),t*H,r(t)*cos(a)),(r(t)*sin(b),t*H,r(t)*cos(b)),(r(t1)*sin(b1),t1*H,r(t1)*cos(b1)),(r(t1)*sin(a1),t1*H,r(t1)*cos(a1)),c)
    return m
def lighthouse():
    m=M();A=(.82,.80,.76,.30);B=(.50,.07,.06,.30)
    m.box(0,-6,0,16,8,16,(.45,.43,.40,.2),top=.96);m.lathe(0,2,0,[(5,0,A),(4.6,6,A),(4.6,6,B),(4.2,13,B),(4.2,13,A),(3.8,20,A),(3.8,20,B),(3.4,27,B),(3.4,27,A),(3.2,31,A),(4.6,32,DK),(4.6,33,DK),(2.4,33,DK),(2.4,33.2,LIT),(2.4,37,LIT),(3.2,37.2,B),(2,39.4,B),(.3,41,B),(.1,44,DK)],20,A)
    for i in range(16):a=i/16*tau;m.beam((4.5*sin(a),35,4.5*cos(a)),(4.5*sin(a),36.4,4.5*cos(a)),.12,DK);b=(i+1)/16*tau;m.beam((4.5*sin(a),36.4,4.5*cos(a)),(4.5*sin(b),36.4,4.5*cos(b)),.12,DK)
    for y in(8,16,24):m.win(0,y+2,4.4-y*.05,1,1.8,0,1,LIT,1)
    return m
def castle():
    m=M();S=(.44,.41,.36,.20);m.box(0,0,0,32,28,32,S)
    for sx in(-1,1):
        for sz in(-1,1):m.box(sx*15,0,sz*15,8,33,8,S)
    for k in range(4):
        a=k*pi/2
        for q in(-1,0,1):m.win(16*sin(a)+q*7*cos(a),14,16*cos(a)-q*7*sin(a),1.6,4,sin(a),cos(a),LIT,1)
    n=16
    for i in range(n):
        a,b=i/n*tau,(i+1)/n*tau;R0=68+9*sin(i*2.1);R1=68+9*sin((i+1)%n*2.1);x,z,X,Z=R0*sin(a),R0*cos(a),R1*sin(b),R1*cos(b);L=math.hypot(X-x,Z-z);m.box((x+X)/2,-4,(z+Z)/2,L,13,3,S,ang=math.atan2(-(Z-z),X-x))
        if i%2==0:m.box(x,-4,z,9,19,9,S)
    m.beam((0,28,0),(0,42,0),.4,DK);return m
def ferry():
    m=M();W=(.72,.74,.78,.34);H=(.07,.10,.22,.10);pr=None;n=22;L=120
    for i in range(n+1):
        t=i/n;x=-L/2+L*t;w=10.5*min(1,(1-t)*5+.03)**.6*min(1,t*9+.8);yb=-3+ (1.8 if t>.93 else 0);yt=8+3*max(0,t-.8)*5*.3
        if pr:
            X,W0,YB,YT=pr
            for q in(-1,1):a,b,c,d=(X,YB,q*W0*.8),(x,yb,q*w*.8),(x,yt,q*w),(X,YT,q*W0);m.quad(a,b,c,d,H)
            m.quad((X,YT,-W0),(X,YT,W0),(x,yt,w),(x,yt,-w),(.3,.32,.34,.2))
        pr=(x,w,yb,yt)
    m.quad((-L/2,-3,-8),(-L/2,-3,8),(-L/2,8,8),(-L/2,8,-8),H)
    for k,(l,w,h) in enumerate(((92,19,3.4),(84,18,3.2),(70,16,3.2),(26,17,3))):
        y=8+k*3.35;xc=-6+(16 if k==3 else 0);m.box(xc,y,0,l,h,w,W)
        for i in range(int(l/3)):
            for q in(-1,1):m.win(xc-l/2+1.6+i*3,y+1,q*w/2,1.7,1.2,0,q,LIT if R(0,1)<.75 else GL)
    m.box(-24,21,0,10,9,6,(.55,.10,.08,.4),top=.9);m.beam((14,24,0),(14,34,0),.5,W);return m
def wreck():
    m=M();C=(.10,.085,.07,.02);n=13
    for i in range(n):
        x=-22+i*3.6;w=6.4*math.sqrt(max(.02,1-((i-n/2)/(n/2))**2));h=9+ (i>n-4)*(i-n+4)*1.5;pr={-1:None,1:None}
        for q in(-1,1):
            for k in range(7):
                t=k/6;p=(x+.2*k,-3+h*t**1.4,q*w*(math.sin(t*pi/2)**.7));
                if pr[q]:m.beam(pr[q],p,.55-.03*k,C)
                pr[q]=p
    for q in(-1,1):
        for y,o in((1.5,.72),(3.3,.88),(5.2,.97)):
            pp=None
            for i in range(n-(3 if q>0 else 1)):
                x=-22+i*3.6;w=6.5*math.sqrt(max(.02,1-((i-n/2)/(n/2))**2))*o;p=(x+.4,y,q*w)
                if pp and R(0,1)<.8:m.beam(pp,p,.5,C)
                pp=p
    m.beam((-24,-3,0),(24,-1,0),1,C);m.beam((-6,-3,0),(-9,22,2),.8,C);m.beam((-14,14,-3),(-2,17,6),.35,C);m.beam((10,-3,0),(13,13,-3),.7,C);return m
def telbox():
    m=M();c=(.62,.045,.04,.30);m.box(0,0,0,1.0,.18,1.0,(.08,.02,.02,.1));m.box(0,.18,0,.92,2.05,.92,c);m.box(0,2.23,0,1.02,.26,1.02,c);m.lathe(0,2.49,0,[(.62,0),(.4,.14),(.02,.2)],4,c,ang=pi/4)
    for nx,nz in((0,1),(1,0),(-1,0),(0,-1)):
        t=(-nz,nx);m.win(nx*.52,2.29,nz*.52,.76,.13,nx,nz,(1.0,.92,.75,1.0))if 0 else None
        for i in range(3):
            for k in range(6):x=nx*.42+t[0]*(i-1)*.24;z=nz*.42+t[1]*(i-1)*.24;e=.05;w=.10;y=.42+k*.28;p=lambda a,b:(x+nx*e+t[0]*a,y+b,z+nz*e+t[1]*a);m.quad(p(w,0),p(-w,0),p(-w,.23),p(w,.23),(1.0,.84,.52,.85))
    return m
def bus():
    m=M();c=(.60,.035,.035,.32);m.box(0,.45,0,2.5,3.9,10.6,c,top=.97);m.box(0,4.3,0,2.34,.12,10.3,(.75,.72,.66,.2))
    for q in(-1,1):
        for y in(1.5,3.05):
            for i in range(7):m.win(q*1.215+(0 if y<2 else -q*.02),y,-4.2+i*1.42,1.18,.95,q,0,(1.0,.80,.46,.75) if R(0,1)<.8 else (.05,.05,.06,.05))
        for z in(-3.2,3.4):
            for s in range(12):a,b=s/12*tau,(s+1)/12*tau;m.tri((q*1.28,.5,z),(q*1.28,.5+.5*cos(a),z+.5*sin(a)),(q*1.28,.5+.5*cos(b),z+.5*sin(b)),(.02,.02,.022,0))
        for y in(1.4,3.0):m.win(0,y,q*5.28,2.1,1.1,0,q,(.30,.34,.38,.3) if y<2 else (1.0,.80,.46,.6))
        m.win(0,2.72,q*5.3,1.7,.24,0,q,(1.0,.92,.62,1.0))
        for x in(-.9,.9):m.win(x,.75,q*5.32,.3,.24,0,q,(1.0,.95,.8,1.0) if q>0 else (1.0,.08,.04,1.0))
    return m
def cab():
    m=M();c=(.022,.022,.026,.05);m.box(0,.32,0,1.75,.72,4.5,c,top=.97);m.box(0,1.04,-.25,1.62,.74,2.7,c,top=.86)
    for q in(-1,1):
        for z in(-.95,.15):m.win(q*.80,1.1,z,.95,.52,q,0,(.12,.13,.15,.2))
        for z in(-1.45,1.4):
            for s in range(12):a,b=s/12*tau,(s+1)/12*tau;m.tri((q*.9,.36,z),(q*.9,.36+.36*cos(a),z+.36*sin(a)),(q*.9,.36+.36*cos(b),z+.36*sin(b)),(.03,.03,.032,0))
        for x in(-.62,.62):m.win(x,.62,q*2.24,.24,.2,0,q,(1.0,.95,.8,1.0) if q>0 else (1.0,.08,.04,1.0))
    m.box(0,1.78,.5,.5,.16,.22,(1.0,.62,.12,1.0));m.win(0,1.1,1.05,1.3,.55,0,1,(.12,.13,.15,.2));return m
def bhut():
    m=M();m.box(0,0,0,2.2,.3,2.6,(.30,.24,.18,.1));return m
if __name__=='__main__':
    import bpy
    for name,f in dict(bigben=bigben,westb=westbridge,towerb=towerbridge,tower=tower,stpaul=stpauls,eye=eye,shard=shard,gherkin=gherkin,light=lighthouse,castle=castle,ferry=ferry,wreck=wreck,telbox=telbox,bus=bus,cab=cab).items():
        m=f();bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new(name);me.from_pydata([(p[0],-p[2],p[1]) for p in m.V],[],m.F);me.update();ca=me.color_attributes.new('COL','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.array([[max(0,min(1,q)) for q in c] for c in m.C],'f4').ravel());ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True);mt=bpy.data.materials.new(name.upper());mt.use_nodes=True;me.materials.append(mt);nt=mt.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='COL';bs=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];nt.links.new(at.outputs[0],bs.inputs['Base Color']);nt.links.new(at.outputs[1],bs.inputs['Alpha'])
        bpy.ops.export_scene.gltf(filepath='/home/claude/art/m/ld_%s_r.glb'%name,export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False);print('LM',name,len(m.V),sum(len(q)-2 for q in m.F))
