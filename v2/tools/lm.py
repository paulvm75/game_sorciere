# The monuments of Paris, floodlit. Everything in metres, y up (three.js), colour in rgb and its own light in alpha.
import math,random,sys,numpy as np
from math import sin,cos,pi,tau
random.seed(5);R=random.uniform
class M:
    def __init__(s):s.V=[];s.C=[];s.F=[]
    def v(s,p,c):s.V.append(tuple(p));s.C.append(c);return len(s.V)-1
    def quad(s,a,b,c,d,col):
        i=len(s.V)
        for p in(a,b,c,d):s.v(p,col)
        s.F.append((i,i+1,i+2,i+3))
    def tri(s,a,b,c,col):
        i=len(s.V)
        for p in(a,b,c):s.v(p,col)
        s.F.append((i,i+1,i+2))
    # box from centre-bottom, optionally turned round y and tapering
    def box(s,x,y,z,w,h,d,col,top=1.0,ang=0,topd=None,cap=True):
        td=top if topd is None else topd;ca,sa=cos(ang),sin(ang)
        def P(a,b,c):return(x+a*ca+c*sa,y+b,z-a*sa+c*ca)
        a,b=w/2,d/2;A=[P(-a,0,b),P(a,0,b),P(a,0,-b),P(-a,0,-b)];T=[P(-a*top,h,b*td),P(a*top,h,b*td),P(a*top,h,-b*td),P(-a*top,h,-b*td)]
        for i in range(4):j=(i+1)%4;s.quad(A[i],A[j],T[j],T[i],col)
        if cap:s.quad(T[0],T[1],T[2],T[3],col)
    def roof(s,x,y,z,w,h,d,col,ang=0,hip=0,gab=None):   # ridge along x
        ca,sa=cos(ang),sin(ang)
        def P(a,b,c):return(x+a*ca+c*sa,y+b,z-a*sa+c*ca)
        a,b=w/2,d/2;r=a-hip;s.quad(P(-a,0,b),P(a,0,b),P(r,h,0),P(-r,h,0),col);s.quad(P(a,0,-b),P(-a,0,-b),P(-r,h,0),P(r,h,0),col);s.tri(P(a,0,b),P(a,0,-b),P(r,h,0),gab or col);s.tri(P(-a,0,-b),P(-a,0,b),P(-r,h,0),gab or col)
    def lathe(s,x,y,z,pr,n,col,ang=0):                  # pr: (radius,height[,colour])
        rows=[]
        for q in pr:
            c=q[2] if len(q)>2 else col;rows.append([s.v((x+q[0]*sin(ang+i/n*tau),y+q[1],z+q[0]*cos(ang+i/n*tau)),c) for i in range(n)])
        for a,b in zip(rows,rows[1:]):
            for i in range(n):j=(i+1)%n;s.F.append((a[i],a[j],b[j],b[i]))
    def beam(s,a,b,t,col):
        a=np.array(a,float);b=np.array(b,float);d=b-a;l=np.linalg.norm(d)
        if l<1e-6:return
        d/=l;u=np.cross(d,(0,1,0) if abs(d[1])<.9 else(1,0,0));u/=np.linalg.norm(u);w=np.cross(d,u);u*=t/2;w*=t/2;c=[u+w,-u+w,-u-w,u-w]
        for i in range(4):s.quad(a+c[i],a+c[(i+1)%4],b+c[(i+1)%4],b+c[i],col)
    def win(s,x,y,z,w,h,nx,nz,col,arch=0):              # a lit opening laid on a wall
        e=.12;t=(-nz,nx);x+=nx*e;z+=nz*e;p=lambda a,b:(x+t[0]*a,y+b,z+t[1]*a);a=w/2
        s.quad(p(a,0),p(-a,0),p(-a,h),p(a,h),col) if True else None
        if arch:
            i=s.v(p(0,h),col);l=[s.v(p(a*cos(k/6*pi),h+a*sin(k/6*pi)*arch),col) for k in range(7)]
            for k in range(6):s.F.append((i,l[k+1],l[k]))
ST=(.62,.55,.45,.34);SD=(.50,.44,.36,.22);SH=(.70,.62,.50,.46);DK=(.03,.03,.035,0);ZN=(.12,.15,.19,.05);SL=(.075,.09,.12,.02);GO=(.85,.55,.16,.55);LIT=(1.0,.66,.30,1.0);LT2=(1.0,.58,.22,.7);IR=(.96,.64,.27,.62);GR=(.10,.20,.17,.10);WH=(.80,.78,.74,.55)
def eiffel():
    m=M();H=[0,57,115,276];W=[62.5,33.5,18.8,5.2];ow=lambda h:float(np.interp(h,[0,14,28,42,57,75,95,115,140,170,200,240,276,300],[62.5,53.5,45.8,39.2,33.5,27.6,22.6,18.8,15.0,11.9,9.6,7.2,5.2,3.4]));lw=lambda h:float(np.interp(h,[0,57,115,150],[25,16.5,11.5,14]))
    def leg(sx,sz,h):o=ow(h);i=o-lw(h);return[(sx*o,h,sz*o),(sx*i,h,sz*o),(sx*i,h,sz*i),(sx*o,h,sz*i)]
    hs=list(np.linspace(0,57,10))+list(np.linspace(57,115,11))[1:]
    for sx in(1,-1):
        for sz in(1,-1):
            for a,b in zip(hs,hs[1:]):
                A,B=leg(sx,sz,a),leg(sx,sz,b);c=tuple([IR[0],IR[1],IR[2],.62+.25*sin(a*.9)**2])
                for k in range(4):
                    j=(k+1)%4;m.beam(A[k],B[k],1.5,c);m.beam(A[k],B[j],.62,c);m.beam(A[j],B[k],.62,c);m.beam(B[k],B[j],.6,c);q=lambda P,Q,t:tuple(P[i]+(Q[i]-P[i])*t for i in range(3));m.beam(q(A[k],A[j],.5),q(B[k],B[j],.5),.4,c)
            m.box(sx*50,-3,sz*50,33,5,33,(.40,.35,.28,.30),.94)
    hs=list(np.linspace(115,276,25))
    for a,b in zip(hs,hs[1:]):
        oa,ob=ow(a),ow(b);A=[(oa,a,oa),(-oa,a,oa),(-oa,a,-oa),(oa,a,-oa)];B=[(ob,b,ob),(-ob,b,ob),(-ob,b,-ob),(ob,b,-ob)];t=.35+oa*.045;c=(IR[0],IR[1],IR[2],.6+.3*(a-115)/160)
        for k in range(4):
            j=(k+1)%4;m.beam(A[k],B[k],t*1.6,c);m.beam(A[k],B[j],t*.75,c);m.beam(A[j],B[k],t*.75,c);m.beam(B[k],B[j],t*.7,c)
            if a<200:
                q=lambda P,Q,u:tuple(P[i]+(Q[i]-P[i])*u for i in range(3));g=.36*(1-(a-115)/90);m.beam(q(A[k],A[j],.5-g*.5),q(B[k],B[j],.5-g*.5),t*.8,c);m.beam(q(A[k],A[j],.5+g*.5),q(B[k],B[j],.5+g*.5),t*.8,c)
    PL=(1.0,.62,.26,.85)
    m.box(0,55,0,71,3.2,71,IR);m.box(0,58.2,0,64,3.2,64,PL);m.box(0,61.4,0,56,1.2,56,SL);m.box(0,113,0,41,2.4,41,IR);m.box(0,115.4,0,36,3.0,36,PL);m.box(0,118.4,0,30,1,30,SL);m.box(0,273.5,0,15,2.2,15,IR);m.box(0,275.7,0,12.5,4.2,12.5,PL);m.lathe(0,280,0,[(5,0),(5.4,2),(4.2,6),(2.2,9),(1.2,12),(.8,24),(.35,44),(.05,50)],10,IR)
    m.lathe(0,281,0,[(0,0),(1.6,.3),(1.6,2),(0,2.4)],8,(1,.96,.85,1))
    for r in range(4):                                       # the great arches
        ca,sa=cos(r*pi/2),sin(r*pi/2);P=lambda x,y,z:(x*ca+z*sa,y,-x*sa+z*ca);pv=None;pw=None
        for i in range(25):
            t=i/24*pi;x=-37.5*cos(t);y=12+38*sin(t);z=ow(min(y,56))-1;q=P(x,y,z);x2=-41*cos(t);y2=12+42*sin(t);q2=P(x2,y2,ow(min(y2,56))-1)
            if pv:m.beam(pv,q,1.1,IR);m.beam(pw,q2,1.1,IR);m.beam(pv,q2,.5,IR);m.beam(pw,q,.5,IR)
            pv,pw=q,q2
    return m
def notredame():
    m=M()                                                    # west front towards -x, 128 m long, towers 69 m
    L=128;m.box(8,0,0,96,33,14,ST);m.roof(8,33,0,96,11,15,SL,hip=0,gab=ST);m.box(10,0,0,92,15,40,SD);m.box(10,15,0,92,1,40,SL)
    for s in(-1,1):m.box(10,16,s*13.5,92,5,13,SL,1,topd=.35)
    m.box(12,0,0,14,33,48,ST);m.roof(12,33,0,48,11,14.4,SL,ang=pi/2,gab=ST);m.lathe(62,0,0,[(20,0),(20,14),(20,15,SL),(9,17,SL),(7.2,17),(7.2,33),(7.6,33,SL),(.2,44,SL)],14,ST)
    for x in range(-28,56,8):                                # flying buttresses
        if 3<x<21:continue
        for s in(-1,1):
            m.box(x,0,s*21.5,1.8,22,3.6,ST);m.box(x,22,s*21.5,1.3,5,2.6,SH,.1);m.beam((x,20,s*21),(x,29,s*7.2),1.3,SH);m.beam((x,14,s*21),(x,22,s*7.2),1.0,ST);m.win(x+4,18,s*7,3.0,9,0,s,LT2,.9);m.win(x+4,3.5,s*20,3.2,7,0,s,LT2,.9)
    for a in range(9):
        t=-pi/2+a/8*pi;m.beam((62+21*cos(t),19,21*sin(t)),(62+7.4*cos(t),30,7.4*sin(t)),1.2,SH);m.box(62+21.5*cos(t),0,21.5*sin(t),2,21,2,ST);m.box(62+21.5*cos(t),21,21.5*sin(t),1.5,5,1.5,SH,.1)
    x=-46;m.box(x,0,0,14,44,42,SH)                            # the front, in three storeys
    for y in(16.5,19.5,29.5,43):m.box(x-.4,y,0,15.4,1.1,43.4,SH)
    for s in(-1,1):
        m.box(x,44,s*14,13.4,25,13.4,SH)
        for dz in(-3,3):
            m.win(x-6.7,47,s*14+dz,3,14,-1,0,(.10,.07,.05,.25),1);m.win(x+6.7,47,s*14+dz,3,14,1,0,(.10,.07,.05,.25),1)
        for dx in(-3,3):
            for q in(-1,1):m.win(x+dx,47,s*14+q*6.7,3,14,0,q,(.10,.07,.05,.25),1)
        for a in(-1,1):
            for b in(-1,1):m.box(x+a*6.2,44,s*14+b*6.2,2.0,27,2.0,SH);
        m.box(x,68,s*14,15,1.6,15,SH)
    for z,w,h in((-14,5.6,8),(0,6.6,9),(14,5.6,8)):m.win(x-7,.2,z,w,h,-1,0,LT2,1.1)
    for z in range(-18,19,3):m.win(x-7.3,17.8,z,1.6,2.0,-1,0,(.9,.62,.34,.5))
    n=24;c=m.v((x-7.35,24.8,0),LIT);l=[m.v((x-7.35,24.8+4.6*sin(i/n*tau),4.6*cos(i/n*tau)),(1,.45,.35,1) if i%2 else(.45,.5,1,1)) for i in range(n)]   # the rose
    for i in range(n):m.F.append((c,l[(i+1)%n],l[i]))
    for s in(-1,1):
        m.win(x-7,22,s*13,4,6,-1,0,LT2,1);c=m.v((12,24,s*24.15),LIT);l=[m.v((12+5*cos(i/n*tau),24+5*sin(i/n*tau),s*24.15),(1,.45,.35,1) if i%2 else(.45,.5,1,1)) for i in range(n)]
        for i in range(n):m.F.append((c,l[i],l[(i+1)%n]) if s>0 else(c,l[(i+1)%n],l[i]))
    m.lathe(12,43,0,[(3.4,0),(3,4),(3.4,5),(1.6,12),(1.2,14),(.7,26),(.12,50),(0,52)],8,(.34,.40,.46,.35));m.lathe(12,95,0,[(0,0),(.7,.4),(.7,1.4),(0,1.9)],6,GO);return m
def arc():
    m=M();
    for s in(-1,1):
        for q in(-1,1):m.box(s*15,0,q*7.4,15,30,7.4,SH)
        m.box(s*15,20,0,15,10,9,ST)
        for q in(-1,1):m.box(s*15,2,q*11.4,8,3,1.8,ST);m.box(s*15,5,q*11.6,6,9,1.6,WH,.5)
    m.box(0,29,0,45,3,22.4,SH)
    N=12;                                                    # the vault
    for q in(-1,1):
        z=q*11.1;pr=None
        for i in range(N+1):
            t=i/N*pi;p=(-7.5*cos(t),20+7.5*sin(t))
            if pr:a,b=(pr[0],pr[1],z),(p[0],p[1],z);c,d=(p[0],30,z),(pr[0],30,z);(m.quad(a,b,c,d,SH) if q>0 else m.quad(b,a,d,c,SH));m.quad((pr[0],pr[1],-z),(p[0],p[1],-z),(p[0],p[1],z),(pr[0],pr[1],z),LT2) if q>0 else None
            pr=p
    m.box(0,32,0,46.5,1.6,24,SH);m.box(0,33.6,0,43,12,20.6,SH);m.box(0,45.6,0,45,1.6,22.4,SH);m.box(0,47.2,0,41,2,18.6,ST)
    for i in range(-9,10):
        for q in(-1,1):m.box(i*2.25,34.5,q*10.4,1.1,9.5,.5,ST)
    m.lathe(0,0,0,[(0,.1),(.9,.2),(.9,.7),(0,1.6)],8,LIT);m.box(0,-.6,0,60,.8,40,(.30,.27,.22,.22));return m
def louvre():
    m=M()                                                    # court opens towards -x
    def wing(x,z,w,d,h=20,a=0,pav=1):
        m.box(x,0,z,w,h,d,ST,ang=a);m.box(x,h,z,w+1.4,1.2,d+1.4,SH,ang=a);m.box(x,h+1.2,z,w,8,d,ZN,.985,ang=a,topd=.45);ca,sa=cos(a),sin(a);n=int(w/4.4)
        for i in range(n):
            u=(i+.5)/n*w-w/2
            for s in(-1,1):
                nx,nz=s*sa,s*ca;bx,bz=x+u*ca+s*d/2*sa,z-u*sa+s*d/2*ca
                m.win(bx,1,bz,2.4,4.2,nx,nz,LT2,1);m.win(bx,8,bz,1.9,4.4,nx,nz,LIT if (i*7+s)%5<2 else(.25,.18,.12,.4),.6);m.win(bx,14.6,bz,1.6,2.8,nx,nz,LIT if (i*5+s)%7<2 else(.2,.15,.11,.4))
    def pav(x,z,w,d,h=27):
        m.box(x,0,z,w,h,d,SH);m.box(x,h,z,w+1.6,1.3,d+1.6,SH);m.box(x,h+1.3,z,w,13,d,ZN,.55);m.box(x,h+14.3,z,w*.5,1.2,d*.5,GO)
        for nx,nz,q in((1,0,w),(-1,0,w),(0,1,d),(0,-1,d)):
            for u in(-.26,.26):
                for y in(2,10,18.5):m.win(x+nx*w/2-nz*u*d,y,z+nz*d/2+nx*u*d,2.6,5,nx,nz,LIT if y<16 else LT2,.8)
    for s in(-1,1):wing(-10,s*64,230,22);wing(20,s*40,130,16,19);pav(-128,s*62,30,30);pav(-46,s*40,20,22);pav(20,s*40,20,22);pav(86,s*52,26,40)
    wing(96,0,90,20,20,pi/2);pav(96,0,26,28,30)
    for s in(-1,1):wing(140,s*44,80,18)
    wing(184,0,100,18,20,pi/2);pav(184,0,24,24)
    # the glass pyramid
    a=17.5;h=21.6;c0=-4;G=(1.0,.74,.40,.85);BB=(.20,.22,.25,.2)
    for r in range(4):
        ca,sa=cos(r*pi/2),sin(r*pi/2);P=lambda x,y,z:(c0+x*ca+z*sa,y,-x*sa+z*ca);m.tri(P(-a,.2,a),P(a,.2,a),P(0,h,0),(G[0],G[1],G[2],.55));n=9
        for i in range(n+1):
            t=i/n;m.beam(P(-a+2*a*t,.3,a+.1),P(-a+a*t,h*(1-t if False else t),a*(1-t)+.1),.28,(1,.86,.60,1));m.beam(P(a-2*a*t,.3,a+.1),P(a-a*t,h*t,a*(1-t)+.1),.28,(1,.86,.60,1))
        m.beam(P(a,.2,a),P(0,h,0),.6,(1,.9,.7,1))
    for x,z in((c0+34,0),(c0,30),(c0,-30)):
        b=5;m.lathe(x,.1,z,[(b*1.414,0),(0,6)],4,(1,.74,.40,.9),ang=pi/4)
    for x,z in((-52,26),(-52,-26),(28,22),(28,-22)):m.box(x,.05,z,30,.4,18,(.10,.16,.22,.5))
    # the little arch of the Carrousel
    for s in(-1,0,1):m.box(-118,0,s*7.6,7,14.5,3.4 if s else .1,SH)
    for s in(-1.5,1.5):m.box(-118,0,s*7,7,14.5,2.6,SH)
    m.box(-118,10.5,0,7.4,4,23.5,SH);m.box(-118,14.5,0,8.4,1,24.5,(.6,.42,.36,.4));m.box(-118,15.5,0,5,3,9,GO,.5);return m
def sacre():
    m=M()                                                    # front towards +z (south), on its hill
    D=lambda x,z,r,y,h,g=1:m.lathe(x,y,z,[(r,0),(r,h*.30),(r*1.12,h*.31),(r*1.08,h*.36),(r*1.10,h*.46),(r*1.0,h*.60),(r*.80,h*.74),(r*.52,h*.86),(r*.24,h*.95),(r*.20,h*.955),(r*.20,h*1.05),(0,h*1.16)],18,WH)
    m.box(0,0,0,46,26,60,WH);m.box(0,26,0,48,1.4,62,WH);m.box(0,27.4,-4,40,6,40,WH,.8);m.box(0,0,34,34,20,12,WH)
    for u in(-10,0,10):m.win(u,1,40,6,9,0,1,LIT,1)
    m.box(0,20,34,36,2,13,WH);m.roof(0,22,34,12,9,24,WH,ang=pi/2,gab=WH);m.win(0,24,41,5,5,0,1,LT2,1)
    for s in(-1,1):m.box(s*13,22,39,4,2,3,WH);m.box(s*13,24,39,2,5,4,GR,.6)
    D(0,-6,11.5,33,50)
    for i in range(16):a=i/16*tau;m.win(11.55*sin(a),36,-6+11.55*cos(a),2.0,8,sin(a),cos(a),LIT,1)
    for sx in(-1,1):
        for z in(-22,14):
            D(sx*17,z,5.6,27,28)
            for i in range(8):a=i/8*tau;m.win(sx*17+5.6*sin(a),28.5,z+5.6*cos(a),1.4,4,sin(a),cos(a),LT2,1)
        for z in range(-24,26,8):m.win(sx*23,6,z,3,11,sx,0,LT2,1)
    m.box(0,0,-40,13,66,13,WH);m.box(0,66,-40,14.4,1.6,14.4,WH)
    for nx,nz in((1,0),(-1,0),(0,1),(0,-1)):m.win(nx*6.5,46,-40+nz*6.5,5,14,nx,nz,(.3,.22,.15,.6),1)
    m.lathe(0,67.6,-40,[(6,0),(6,3),(5.2,7),(3.4,11),(1,14),(1,17),(0,19)],12,WH)
    for i in range(7):m.box(0,-6-i*7,52+i*13,54+i*5,7,14,(.52,.50,.46,.30));m.box(0,-6-i*7,52+i*13,16,7.3,15,(.70,.66,.58,.50))
    return m
def invalides():
    m=M();m.box(0,0,0,56,24,56,ST);m.box(0,24,0,58,1.6,58,SH);m.box(0,25.6,0,40,4,40,ST)
    for u in(-20,-10,0,10,20):
        for nx,nz in((1,0),(-1,0),(0,1),(0,-1)):m.win(nx*28-nz*u,2,nz*28+nx*u,3.2,8,nx,nz,LT2,1);m.win(nx*28-nz*u,14,nz*28+nx*u,2.6,6,nx,nz,LT2)
    m.lathe(0,29.6,0,[(16,0),(16,1.5),(13.6,2),(13.6,18),(15.6,18.4),(15.6,20),(12.6,20.4),(12.6,27),(13.8,27.4),(13.8,29)],32,SH)
    for i in range(24):a=i/24*tau;m.lathe(15.2*sin(a),31.6,15.2*cos(a),[(.8,0),(.7,16)],6,SH);m.win(13.62*sin(a+.13),34,13.62*cos(a+.13),1.7,10,sin(a+.13),cos(a+.13),LT2,1)
    pr=[(13.4*cos(t),58.6+17*sin(t)) for t in [i/12*1.40 for i in range(13)]];m.lathe(0,0,0,pr,48,GO)
    for i in range(12):
        a=i/12*tau
        for (r0,y0),(r1,y1) in zip(pr,pr[1:]):m.beam((r0*1.02*sin(a),y0,r0*1.02*cos(a)),(r1*1.02*sin(a),y1,r1*1.02*cos(a)),.9,(1,.74,.30,.95))
    m.lathe(0,75,0,[(3.4,0,SH),(3.4,1,SH),(2.4,1.4,GO),(2.4,8,GO),(3,8.4,GO),(1.2,11,GO),(.35,22,GO),(0,26,GO)],12,GO)
    def wing(x,z,w,d,h=16):m.box(x,0,z,w,h,d,SD);m.box(x,h,z,w,6,d,SL,.96,topd=.2)
    wing(0,-95,200,16);wing(-92,-50,16,90);wing(92,-50,16,90);wing(-34,-60,14,64);wing(34,-60,14,64)
    for i in range(38):
        u=-97+i*5.2;m.win(u,3,-103,1.8,4,0,-1,LT2);m.win(u,9,-103,1.6,3,0,-1,LIT if i%3==0 else(.2,.15,.1,.4))
    return m
def pantheon():
    m=M();m.box(0,0,0,110,24,32,ST);m.box(0,0,0,34,24,84,ST);m.box(0,24,0,112,1.6,34,SH);m.box(0,24,0,36,1.6,86,SH)
    for i in range(6):m.lathe(-62,0,-12.5+i*5,[(1.1,0),(.95,18.5),(1.5,19.5)],10,SH);m.lathe(-57,0,-12.5+i*5,[(1.1,0),(.95,18.5),(1.5,19.5)],10,SH)
    m.box(-59,19.5,0,12,3.4,32,SH);m.roof(-59,22.9,0,32,7,13,ST,ang=pi/2,gab=WH)
    m.lathe(0,25,0,[(17,0),(17,4),(12,4.4),(12,19),(15.6,19.3),(15.6,21),(12.4,21.4),(12.4,28)],36,SH)
    for i in range(32):a=i/32*tau;m.lathe(15*sin(a),29.4,15*cos(a),[(.62,0),(.55,14.8)],6,WH);m.win(12.02*sin(a+.1),31,12.02*cos(a+.1),1.1,9,sin(a+.1),cos(a+.1),LT2)
    m.lathe(0,0,0,[(12.2*cos(t),53+13*sin(t)) for t in [i/12*1.38 for i in range(13)]],40,(.40,.48,.50,.40));m.lathe(0,65,0,[(3,0),(3,7),(3.6,7.4),(1.6,10),(.3,13),(0,18)],12,SH);return m
def opera():
    m=M();m.box(0,0,0,70,24,120,ST);m.box(0,24,0,72,1.6,122,SH);m.box(0,25.6,-20,44,18,60,ST);m.roof(0,43.6,-20,60,10,46,GR,ang=pi/2,gab=ST)
    m.lathe(0,34,22,[(19,0,ST),(19,5,ST),(19.6,5.4,GO),(18,10),(13,16),(6,20),(5,20.4,GO),(4,24,GO),(0,27,GO)],28,(.16,.34,.29,.32))
    for i in range(9):u=-28+i*7;m.lathe(u,9,60.8,[(1,0),(.85,11.5)],8,WH);m.win(u+3.5 if i<8 else u,10,60.05,3.6,9,0,1,LIT);m.win(u+3.5 if i<8 else u,.5,60.05,3.4,6,0,1,LT2,1)
    m.box(0,20.5,61,66,3.5,4,SH)
    for s in(-1,1):m.box(s*27,24,58,5,9,5,GO,.35);m.box(s*41,0,-5,16,18,30,ST);m.lathe(s*41,18,-5,[(8,0),(7,4),(4,7),(0,9)],16,GR)
    return m
def obelisk():
    m=M();m.box(0,0,0,9,1,9,ST);m.box(0,1,0,4,7,4,SH);m.box(0,8,0,2.6,22,2.6,(.75,.52,.36,.5),.68);m.box(0,30,0,1.8,2.6,1.8,GO,.02)
    for z in(-42,42):m.lathe(0,0,z,[(9,0,ST),(9,1,ST),(8.4,1.1,(.25,.45,.60,.8)),(1.4,1.2,(.25,.45,.60,.8)),(1.2,4,GO),(5,4.6,GO),(4.4,5,GO),(.8,5.2,GO),(.7,8,GO),(2.6,8.4,GO),(0,9.4,GO)],18,ST)
    for i in range(12):a=i/12*tau;m.beam((40*sin(a),0,58*cos(a)),(40*sin(a),9,58*cos(a)),.4,GR);m.lathe(40*sin(a),9,58*cos(a),[(0,0),(.6,.3),(.6,1.2),(0,1.6)],6,LIT)
    return m
def grandpalais():
    m=M();m.box(0,0,0,190,17,46,ST);m.box(0,17,0,192,1.4,48,SH);G=(.42,.60,.66,.50);n=12
    for k in range(19):
        x=-90+k*10
        for i in range(n):
            a,b=i/n*pi,(i+1)/n*pi;p=lambda t,X:(X,18+19*sin(t),-20*cos(t));m.beam(p(a,x),p(b,x),.6,(.65,.80,.72,.75))
            if k<18:m.quad(p(a,x),p(b,x),p(b,x+10),p(a,x+10),(G[0]*(1.2 if (i+k)%3 else 1.7),G[1],G[2],.40+.12*((i*5+k*3)%4)))
    m.lathe(0,30,0,[(22,0),(20,8),(14,15),(6,19),(3,20),(3,25,GO),(0,29,GO)],20,(.50,.70,.72,.60))
    for i in range(26):m.lathe(-88+i*7,0,24.5,[(1.1,0),(.95,15)],8,SH);m.win(-84.5+i*7,2,23.05,3.4,10,0,1,LT2)
    return m
def bridge():                                                # 120 m along z, 16 wide
    m=M();c=(.56,.50,.42,.34);L=120;n=5;s=L/n
    for q in(-1,1):
        x=q*8
        for k in range(n):
            z0=-L/2+k*s;pr=None
            for i in range(11):
                t=i/10;z=z0+s*t;y=-7+6.4*math.sqrt(max(0,1-((t-.5)*2)**2))*(.92 if .06<t<.94 else 0)
                if pr:a,b,cc,d=(x,pr[1],pr[0]),(x,y,z),(x,2.4,z),(x,2.4,pr[0]);m.quad(a,b,cc,d,c) if q<0 else m.quad(b,a,d,cc,c);m.quad((-8,y,z),(-8,pr[1],pr[0]),(8,pr[1],pr[0]),(8,y,z),(.30,.24,.18,.3)) if q<0 else None
                pr=(z,y)
        m.box(q*8.1,2.4,0,.7,1.1,L,SH)
        for k in range(n+1):m.box(q*8.2,-7,-L/2+k*s,2,8.6,3,c);z=-L/2+k*s;m.beam((q*7.6,3,z),(q*7.6,7.2,z),.3,GR);m.lathe(q*7.6,7.2,z,[(0,0),(.7,.3),(.7,1.4),(0,1.9)],6,LIT)
    m.box(0,2.3,0,16,.2,L,(.20,.17,.15,.3));return m
def bastille():
    m=M();m.box(0,0,0,16,4,16,ST);m.lathe(0,4,0,[(3.4,0),(3,2),(2.6,40),(3.6,42),(3.6,44)],16,(.22,.36,.28,.45));m.lathe(0,48,0,[(1,0),(1.4,2),(.7,6),(.2,9)],8,GO);return m
if __name__=='__main__':
    import bpy
    for name,f in dict(eiffel=eiffel,ndame=notredame,arc=arc,louvre=louvre,sacre=sacre,inval=invalides,panth=pantheon,opera=opera,obel=obelisk,gpal=grandpalais,bridge=bridge,basti=bastille).items():
        m=f();bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new(name);me.from_pydata([(p[0],-p[2],p[1]) for p in m.V],[],m.F);me.update();ca=me.color_attributes.new('COL','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.array([[max(0,min(1,q)) for q in c] for c in m.C],'f4').ravel());ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True);mt=bpy.data.materials.new(name.upper());mt.use_nodes=True;me.materials.append(mt);nt=mt.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='COL';bs=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];nt.links.new(at.outputs[0],bs.inputs['Base Color']);nt.links.new(at.outputs[1],bs.inputs['Alpha'])
        bpy.ops.export_scene.gltf(filepath='/home/claude/art/m/lm_%s_r.glb'%name,export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False);print('LM',name,len(m.V),sum(len(q)-2 for q in m.F))
