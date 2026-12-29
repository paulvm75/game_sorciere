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
# ---------- what sails between the two shores ----------
def hull(m,L,B,D,H,col,boot,band,n=40,sheer=1.6,flare=.34,stern=.55,rail=.9):
    """a real hull: a sharp stem that leans forward, a full body, a counter that tucks under. returns deck(t): x, half beam, height"""
    def half(t):return B/2*min(1,(1-t)*2.9+.0)**.62*min(1,t*3.2+stern)**.8
    def sect(t):
        w=half(t);h=H+sheer*((t-.42)*1.72)**2*(1.35 if t>.42 else .8);x=-L/2+L*t;bow=max(0,(t-.80)/.20);st=max(0,(.10-t)/.10);r=[]
        for k in range(8):
            u=k/7;y=-D+(h+D)*u;f=(u**.32)*(1-flare*bow*(1-u))*(1-.62*st*(1-u)**1.4);r.append((x+bow*bow*(u-.35)*L*.045-st*(1-u)*(-L*.045),y,w*f))
        return r
    S=[sect(i/n) for i in range(n+1)]
    for i in range(n):
        for k in range(7):
            u=(k+.5)/7;c=boot if S[i][k][1]<.25 and S[i][k+1][1]<1.6 else (band if k==6 else col)
            for q in(-1,1):
                a,b,cc,d=[(p[0],p[1],p[2]*q) for p in(S[i][k],S[i+1][k],S[i+1][k+1],S[i][k+1])];m.quad(a,b,cc,d,c)
        a,b=S[i][7],S[i+1][7];m.quad((a[0],a[1]-.25,-a[2]),(a[0],a[1]-.25,a[2]),(b[0],b[1]-.25,b[2]),(b[0],b[1]-.25,-b[2]),(.30,.21,.13,.34))
        if rail:
            for q in(-1,1):m.beam((a[0],a[1]+rail,a[2]*q),(b[0],b[1]+rail,b[2]*q),.12,(.80,.76,.68,.5))
    for q in(0,n):
        for k in range(7):a,b=S[q][k],S[q][k+1];m.quad((a[0],a[1],-a[2]),(a[0],a[1],a[2]),(b[0],b[1],b[2]),(b[0],b[1],-b[2]),col)
    def at(t):p=sect(t)[7];return p
    return at,sect
def lights(m,a,b,sag,n,s=.42):
    pr=None
    for i in range(n+1):
        t=i/n;p=(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t)
        if pr:m.beam(pr,p,.07,DK)
        if 0<i<n:m.box(p[0],p[1]-s,p[2],s,s,s,(1.0,.80,.42,1.0))
        pr=p
def liner():
    """the night boat: black hull, cream decks one on the other, two raked funnels, every lamp lit"""
    m=M();N=(.035,.045,.075,.16);RD=(.42,.045,.035,.26);G_=(.86,.62,.22,.6);W=(.80,.74,.62,.52);W2=(.70,.64,.53,.40);TK=(.34,.22,.12,.34);L=132
    at,sec=hull(m,L,19,5,8.2,N,RD,G_,n=52,sheer=2.0)
    for i in range(48):                                        # two rows of portholes
        t=.07+i*.0172;p=sec(t);
        for k,fr in((4,.45),(5,.55)):
            a,b=p[k],p[k+1];y=a[1]+(b[1]-a[1])*fr;z=a[2]+(b[2]-a[2])*fr
            for q in(-1,1):
                if R(0,1)<.84:m.win(a[0],y,q*(z-.02),.72,.66,0,q,(1.0,.74,.36,1.0),.3)
    def deck(x0,x1,y,h,b,col,win,step=2.5,wh=1.5,ww=1.35,gal=0):
        """a house with a round front, windows all along, and a gallery on slender posts"""
        xs=[x0]+[x1-7*(1-sin(k/6*pi/2)) for k in range(0,7)];hs=[b/2]+[b/2*cos(k/6*pi/2*.86) for k in range(7)];pts=list(zip(xs,hs))
        for (xa,za),(xb,zb) in zip(pts,pts[1:]):
            for q in(-1,1):m.quad((xa,y,za*q),(xb,y,zb*q),(xb,y+h,zb*q),(xa,y+h,za*q),col)
            m.quad((xa,y+h,-za),(xa,y+h,za),(xb,y+h,zb),(xb,y+h,-zb),W2)
        xe,ze=pts[-1];m.quad((xe,y,-ze),(xe,y,ze),(xe,y+h,ze),(xe,y+h,-ze),col);m.quad((x0,y,-b/2),(x0,y,b/2),(x0,y+h,b/2),(x0,y+h,-b/2),col)
        for i in range(int((x1-7-x0-2)/step)):
            x=x0+2+i*step
            for q in(-1,1):m.win(x,y+.75,q*b/2,ww,wh,0,q,win if R(0,1)<.88 else (.08,.10,.14,.2),.35)
        for (xa,za),(xb,zb) in list(zip(pts,pts[1:]))[1:]:
            d=math.hypot(xb-xa,zb-za);nx,nz=(zb-za)/-d,(xb-xa)/d
            for q in(-1,1):m.win((xa+xb)/2,y+.8,q*(za+zb)/2,d*.55,wh,nx,nz*q,win)
        for q in(-1,1):m.win(xe,y+.8,q*ze*.45,1.5,wh,1,0,win)
        if gal:
            g=b/2+gal
            for q in(-1,1):
                m.quad((x0-3,y+h,q*b/2),(x1-6,y+h,q*b/2),(x1-6,y+h,q*g),(x0-3,y+h,q*g),W);m.quad((x0-3,y+h-.02,q*g),(x1-6,y+h-.02,q*g),(x1-6,y+h+.42,q*g),(x0-3,y+h+.42,q*g),W)
                for i in range(int((x1-x0-4)/5)+1):x=x0-2.6+i*5;m.beam((x,y,q*(g-.12)),(x,y+h,q*(g-.12)),.17,W);m.box(x,y+h-.6,q*(g-.7),.34,.34,.34,(1.0,.82,.46,1.0))
                m.beam((x0-3,y+1,q*(g-.1)),(x1-6,y+1,q*(g-.1)),.10,W)
    Wn=(1.0,.70,.32,1.0);deck(-47,41,8.0,3.3,14.0,W,Wn,gal=2.0);deck(-42,35,11.3,3.2,12.6,W,Wn,gal=1.7);deck(-34,28,14.5,3.0,10.6,W,Wn,gal=1.2);deck(13,26,17.5,3.0,9.4,W,(1.0,.80,.46,.95),1.5,1.4,1.15)
    for q in(-1,1):m.box(20.5,17.5,q*7.0,2.4,1.1,5.0,W);m.box(20.5,18.6,q*8.9,2.2,1.8,1.4,W);m.win(20.5,19.0,q*9.6,1.2,.9,0,q,(1.0,.80,.46,.9));m.box(20.5,20.5,q*8.9,.5,.5,.5,(1.0,.10,.05,1.0) if q<0 else (.10,1.0,.30,1.0))
    m.box(20,20.5,0,8,.3,9.8,W2)
    # the great saloon has a roof of glass
    for i in range(9):a,b=i/9*pi,(i+1)/9*pi;m.quad((-10,17.5+2.6*sin(a),4*cos(a)),(6,17.5+2.6*sin(a),4*cos(a)),(6,17.5+2.6*sin(b),4*cos(b)),(-10,17.5+2.6*sin(b),4*cos(b)),(1.0,.76,.40,.86) if i%2 else (.92,.62,.30,.74))
    for x in range(-10,8,4):
        for i in range(9):a,b=i/9*pi,(i+1)/9*pi;m.beam((x,17.5+2.7*sin(a),4.1*cos(a)),(x,17.5+2.7*sin(b),4.1*cos(b)),.18,DK)
    def funnel(x,h=15):                                        # raked, oval, a gold band
        n=22;rk=.20;row=[]
        for u,c in((0,RD),(.62,RD),(.63,G_),(.72,G_),(.73,RD),(.86,RD),(.87,(.02,.02,.025,.05)),(1,(.02,.02,.025,.05))):
            y=17.4+h*u;row.append([((x-rk*h*u+3.0*cos(k/n*tau)*(1.03 if u>.99 else 1),y,2.1*sin(k/n*tau)),c) for k in range(n)])
        for a,b in zip(row,row[1:]):
            for k in range(n):j=(k+1)%n;m.quad(a[k][0],a[j][0],b[j][0],b[k][0],b[k][1])
        t=row[-1];i=m.v((x-rk*h,17.4+h-.8,0),(.01,.01,.01,0));l=[m.v(p[0],(.01,.01,.01,0)) for p in t]
        for k in range(n):m.F.append((i,l[(k+1)%n],l[k]))
        for q in(-1,1):m.beam((x-rk*h*.8,17.4+h*.8,q*2),(x-9,17.6,q*4.6),.09,DK);m.beam((x-rk*h*.8,17.4+h*.8,q*2),(x+7,17.6,q*4.6),.09,DK)
        m.beam((x+3.2-rk*h*.15,17.4+h*.1,0),(x+3.2-rk*h*.95,17.4+h*.95,0),.34,G_)
    funnel(6.5);funnel(-19)
    for i in range(6):                                         # boats under their davits
        x=-33+i*9.4
        for q in(-1,1):
            z=q*7.2;y=18.4
            for j in range(8):
                a,b=-1+j/4,-1+(j+1)/4;wa,wb=1.05*max(0,1-a*a)**.5,1.05*max(0,1-b*b)**.5;za,zb=x+a*3.2,x+b*3.2
                for s in(-1,1):m.quad((za,y+.25*a*a,z+s*wa),(zb,y+.25*b*b,z+s*wb),(zb,y-1.0+.5*b*b,z+s*wb*.25),(za,y-1.0+.5*a*a,z+s*wa*.25),W)
                m.quad((za,y+.25*a*a,z-wa),(za,y+.25*a*a+.3,z),(zb,y+.25*b*b+.3,z),(zb,y+.25*b*b,z-wb),TK);m.quad((za,y+.25*a*a+.3,z),(za,y+.25*a*a,z+wa),(zb,y+.25*b*b,z+wb),(zb,y+.25*b*b+.3,z),TK)
            for s in(-2.5,2.5):m.beam((x+s,17.4,z-q*1.6),(x+s,20.4,z-q*1.1),.2,W);m.beam((x+s,20.4,z-q*1.1),(x+s,20.7,z),.2,W);m.beam((x+s,20.7,z),(x+s,18.5,z),.06,DK)
    for x in(-41,-28,-6,9.5):                                  # the horns that drink the wind
        for q in(-1,1):
            z=q*3.6;m.lathe(x,17.4 if x>-34 else 14.4,z,[(.42,0),(.42,1.9),(.75,2.4)],9,W);y=(17.4 if x>-34 else 14.4)+2.6;m.lathe(x+.2,y-.5,z,[(.85,0),(.75,.7),(.1,1.0)],9,W)
    fm=(45,8,0);ft=(41,41,0);bm=(-45,11,0);bt=(-49,40,0)
    for a,b in((fm,ft),(bm,bt)):m.beam(a,b,.62,TK);m.beam((b[0],b[1],0),(b[0]-.4,b[1]+4,0),.22,TK)
    m.box(42.0,31,0,1.5,1.9,1.5,W);m.win(42.1,32,0,1.1,.8,1,0,(1.0,.80,.46,.9));m.box(41,42.2,0,.6,.6,.6,(1.0,.92,.72,1.0));m.box(-49,41.2,0,.6,.6,.6,(1.0,.92,.72,1.0))
    for a,b in((ft,bt),):
        for q in(-.8,.8):m.beam((a[0],a[1],q),(b[0],b[1],q),.07,DK)
    p0,p1=at(.985),at(.012);lights(m,(p0[0],p0[1]+1,0),ft,1.2,13);lights(m,ft,(4,34,0),1.6,12);lights(m,(-22,34,0),bt,1.4,9);lights(m,bt,(p1[0]+1,p1[1]+1.5,0),1.2,12)
    for q in(-1,1):
        for k in(-4,0,4):m.beam((ft[0],36,0),(45+k,9.6,q*6),.07,DK);m.beam((bt[0],35,0),(-46+k,11,q*6.4),.07,DK)
    for i in range(7):a=i*.9;b=(i+1)*.9;z=lambda t:.35*t**.5*sin(t*1.4);m.quad((p1[0]-a,p1[1]+3.0-.06*a*a,z(a)),(p1[0]-b,p1[1]+3.0-.06*b*b,z(b)),(p1[0]-b,p1[1]+5.6-.06*b*b,z(b)),(p1[0]-a,p1[1]+5.6-.06*a*a,z(a)),(.06,.10,.36,.5) if i<2 else (.82,.80,.74,.6) if i<5 else (.70,.05,.05,.5))
    m.beam((p1[0],p1[1],0),(p1[0]-.6,p1[1]+6.2,0),.2,TK);m.win(p1[0]+.6,3.6,0,7,1.0,-1,0,G_);return m
def clipper():
    """three masts and all her canvas: nobody has seen her for a hundred years, and she is on time"""
    m=M();N=(.06,.035,.022,.14);G_=(.86,.62,.22,.6);TK=(.30,.19,.10,.26);SA=(.74,.62,.46,.44);SB=(.62,.48,.34,.32);L=62
    at,sec=hull(m,L,11,3.4,5.6,N,(.10,.20,.16,.2),G_,n=34,sheer=2.6,flare=.45)
    for i in range(17):
        p=sec(.10+i*.043);a,b=p[5],p[6];
        for q in(-1,1):m.win((a[0]+b[0])/2,(a[1]+b[1])/2-.35,q*((a[2]+b[2])/2),.8,.7,0,q,(1.0,.66,.28,1.0) if i%3 else (.05,.04,.04,.05))
    p=at(.02);m.box(p[0]+7,p[1]-.4,0,12,2.5,7.4,TK,top=.96)
    for z in(-2.4,-.8,.8,2.4):m.win(p[0]+1,p[1]+.3,z,1.1,1.2,-1,0,(1.0,.70,.32,1.0),.4)
    for x,q in((p[0]+.4,-3.4),(p[0]+.4,3.4)):m.beam((x,p[1],q),(x,p[1]+3.1,q),.2,G_);m.box(x,p[1]+3.0,q,.8,1.1,.8,(1.0,.72,.30,1.0),top=.7)
    b=at(.99);sp=(b[0]+15,b[1]+5.2,0);m.beam((b[0]-3,b[1]-.2,0),sp,.55,TK)
    M_=[(16,39),(-1,43),(-18,35)]
    def sail(x,y0,y1,w0,w1,c,bel):                          # square canvas with the wind in it
        n=8;k_=5;g=lambda u,v:(x+bel*sin(pi*(v*.86+.10))*(1-.55*(2*u-1)**2),y0+(y1-y0)*v+.55*(1-v)*sin(pi*u),(u-.5)*(w0+(w1-w0)*v))
        for i in range(n):
            for k in range(k_):q=[g(i/n,k/k_),g((i+1)/n,k/k_),g((i+1)/n,(k+1)/k_),g(i/n,(k+1)/k_)];m.quad(*q,c)
    for j,(x,h) in enumerate(M_):
        y=5.4;m.beam((x,y,0),(x-1.2,y+h,0),.62,TK);W=[19,17,14.5,11.5,8.5][: 5 if j<2 else 4];hs=[7.6,7.2,6.2,5.2,4.4];yy=y+5.0
        for k,w in enumerate(W):
            hh=hs[k];sail(x+.6,yy,yy+hh*.93,w,w*.88,SA if (k+j)%2 else SB,2.5-.25*k);m.beam((x+.4,yy+hh*.95,-w*.5),(x+.4,yy+hh*.95,w*.5),.3,TK);yy+=hh
        for q in(-1,1):
            for d in(-2.4,0,2.4):m.beam((x-.6,y+h*.62,0),(x-1+d,6.0,q*4.9),.08,DK)
            for r in range(9):t=r/10;m.beam((x-3.2+2.4*t,6+(h*.55)*t,q*4.8*(1-t)),(x+1.2-1.6*t,6+(h*.55)*t,q*4.8*(1-t)),.05,DK)
        m.box(x-1.2,y+h,0,.5,.7,.5,(1.0,.80,.42,1.0));
        for i in range(6):a=i*.8;c=(i+1)*.8;f=lambda t:(x-1.2-t,y+h+1.4+.25*sin(t*1.7),.4*sin(t*1.2));A,C=f(a),f(c);m.quad(A,C,(C[0],C[1]+1.0-.14*c,C[2]),(A[0],A[1]+1.0-.14*a,A[2]),(.56,.05,.05,.45))
    for j,(yy,x0) in enumerate(((9,24),(14,21),(20,18.5))):     # the jibs
        A=(sp[0]-1.5-j*4,sp[1]+.2-j*1.4,0);B_=(15.6,yy+18,0);C_=(x0-6,yy-1,2.6);n=6
        for i in range(n):
            u,v=i/n,(i+1)/n;P=lambda s,o:tuple((A[k]+(B_[k]-A[k])*s)*(1-o)+(C_[k]*(1-s)+B_[k]*s)*o+(1.2*sin(pi*s)*sin(pi*o) if k==2 else 0) for k in range(3))
            for o in(0,.5):m.quad(P(u,o),P(v,o),P(v,o+.5),P(u,o+.5),SA)
        m.beam(A,B_,.07,DK)
    x,h=M_[2];n=6;A,B_,C_,D_=(x-1,8,0),(x-1.4,27,0),(x-11,30,1.6),(x-16,8.6,2.2)      # the spanker
    for i in range(n):
        for k in range(4):P=lambda u,v:tuple((A[q]*(1-u)+D_[q]*u)*(1-v)+(B_[q]*(1-u)+C_[q]*u)*v+(1.5*sin(pi*u)*sin(pi*v) if q==2 else 0) for q in range(3));m.quad(P(i/n,k/4),P((i+1)/n,k/4),P((i+1)/n,(k+1)/4),P(i/n,(k+1)/4),SB)
    m.beam(A,D_,.3,TK);m.beam(B_,C_,.26,TK);lights(m,(M_[0][0]-1.2,44,0),(M_[1][0]-1.2,48,0),1.4,8,.34);lights(m,(M_[1][0]-1.2,48,0),(M_[2][0]-1.2,40,0),1.4,8,.34);return m
def trawler():
    """a small one from Boulogne: a red sail, a wheelhouse, one lamp for the nets"""
    m=M();c=R(0,1);N=(.05,.14,.20,.24);TK=(.30,.19,.10,.26);RS=(.52,.13,.06,.36);L=17
    at,sec=hull(m,L,5.6,1.7,1.9,N,(.36,.06,.04,.2),(.82,.76,.62,.5),n=18,sheer=1.5,flare=.4,rail=.5)
    m.box(-3.6,1.8,0,3.4,2.5,2.9,(.78,.72,.60,.5),top=.95);m.box(-3.6,4.3,0,4.0,.25,3.4,TK)
    for q in(-1,1):m.win(-3.6,2.9,q*1.42,2.2,.95,0,q,(1.0,.74,.36,1.0));m.box(-3.6,4.6,q*1.2,.34,.34,.34,(1.0,.10,.05,1.0) if q<0 else (.10,1.0,.30,1.0))
    m.win(-1.9,2.9,0,1.9,.95,1,0,(1.0,.74,.36,1.0));m.beam((1.6,1.5,0),(1.2,13,0),.3,TK);m.beam((1.4,3.2,0),(-7.6,4.2,.8),.2,TK);m.beam((1.3,9.4,0),(-5.4,12.6,.6),.18,TK)
    A,D_,C_,B_=(1.3,3.5,0),(-7.4,4.6,.8),(-5.2,12.3,.6),(1.2,9.4,0);n=5;P=lambda u,v:tuple((A[q]*(1-u)+D_[q]*u)*(1-v)+(B_[q]*(1-u)+C_[q]*u)*v+(.9*sin(pi*u)*sin(pi*v) if q==2 else 0) for q in range(3))
    for i in range(n):
        for k in range(3):m.quad(P(i/n,k/3),P((i+1)/n,k/3),P((i+1)/n,(k+1)/3),P(i/n,(k+1)/3),RS)
    b=at(.99);m.beam((1.25,12.4,0),(b[0]+2.4,b[1]+.5,0),.05,DK);m.beam((b[0]-.6,b[1],0),(b[0]+2.6,b[1]+.6,0),.2,TK)
    for i in range(4):
        u,v=i/4,(i+1)/4;a=lambda t:(1.4+(b[0]+2-1.4)*t,11.6+(b[1]+.6-11.6)*t,0);k=lambda t:(1.7+(b[0]+1.6-1.7)*t,3.4+(b[1]+.6-3.4)*t,.7*sin(pi*t));m.quad(a(u),a(v),k(v),k(u),RS)
    m.box(1.2,13,0,.6,.7,.6,(1.0,.84,.50,1.0));m.box(-5.9,5.0,0,.55,.7,.55,(1.0,.80,.42,1.0))
    for i in range(5):m.box(3.2+R(-.8,.8),1.9,R(-1.2,1.2),.8,.5,.6,(.46,.33,.18,.3),ang=R(0,3))
    return m
if __name__=='__main__':
    ONLY=sys.argv[1:]
    import bpy
    for name,f in dict(bigben=bigben,westb=westbridge,towerb=towerbridge,tower=tower,stpaul=stpauls,eye=eye,shard=shard,gherkin=gherkin,light=lighthouse,castle=castle,ferry=ferry,wreck=wreck,telbox=telbox,bus=bus,cab=cab,liner=liner,clipper=clipper,trawler=trawler).items():
        if ONLY and name not in ONLY:continue
        m=f();bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new(name);me.from_pydata([(p[0],-p[2],p[1]) for p in m.V],[],m.F);me.update();ca=me.color_attributes.new('COL','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.array([[max(0,min(1,q)) for q in c] for c in m.C],'f4').ravel());ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True);mt=bpy.data.materials.new(name.upper());mt.use_nodes=True;me.materials.append(mt);nt=mt.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='COL';bs=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];nt.links.new(at.outputs[0],bs.inputs['Base Color']);nt.links.new(at.outputs[1],bs.inputs['Alpha'])
        bpy.ops.export_scene.gltf(filepath='/home/claude/art/m/ld_%s_r.glb'%name,export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False);print('LM',name,len(m.V),sum(len(q)-2 for q in m.F))
