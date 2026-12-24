import sys;sys.path.insert(0,'/home/claude/art/bl')
from mb import *
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
B=MB()
FL=[4.4,3.4,3.3,3.1,2.8]          # floor heights: shop, 1..4
def Z(k): return sum(FL[:k])
CORN=Z(5)
def frame(mat,x0,x1,z0,z1,w,d,y=0,uv=None,bottom=True):
    # flat moulding around an opening, sticking out by d
    for a in ((x0-w,x0,z0-(w if bottom else 0),z1+w),(x1,x1+w,z0-(w if bottom else 0),z1+w),(x0,x1,z1,z1+w))+(((x0,x1,z0-w,z0),) if bottom else ()):
        B.box(mat,a[0],a[1],y-d,y,a[2],a[3],uv=uv,skip='n')
def room(mat,x0,x1,y,z0,z1):
    k=random.randrange(16);u=(k%4)/4;v=1-(k//4+1)/4
    B.poly(mat,[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[(u+.01,v+.01),(u+.24,v+.01),(u+.24,v+.24),(u+.01,v+.24)])
def window(x,z0,w,h,lit,arch=False,bars=3,shut=False):
    d=.30;x0=x-w/2;x1=x+w/2;z1=z0+h
    # reveals
    B.poly('STONE',[(x0,0,z0),(x0,d,z0),(x0,d,z1),(x0,0,z1)]);B.poly('STONE',[(x1,d,z0),(x1,0,z0),(x1,0,z1),(x1,d,z1)])
    B.poly('STONE',[(x0,d,z1),(x1,d,z1),(x1,0,z1),(x0,0,z1)]);B.poly('STONE',[(x0,0,z0),(x1,0,z0),(x1,d,z0),(x0,d,z0)])
    room('LIT' if lit else 'GLASS',x0,x1,d-.02,z0,z1)
    W=pal(5);f=.055
    for a in (x0,x-.04,x1-f): B.box('PAINT',a,a+(.08 if a==x-.04 else f),d-.10,d-.03,z0,z1,uv=W,skip='ntb')
    for i in range(bars+1):
        zz=z0+(h-f)*i/bars; B.box('PAINT',x0,x1,d-.09,d-.03,zz,zz+f*.8,uv=W,skip='nwe')
    if shut:
        for sx in(-1,1):
            a=x+sx*(w/2+.02);b=a+sx*w*.5;B.box('PAINT',min(a,b),max(a,b),-.05,0,z0,z1,uv=pal(9),skip='n')
            for i in range(9):B.box('PAINT',min(a,b)+.05,max(a,b)-.05,-.075,-.05,z0+.12+i*(h-.24)/9,z0+.12+i*(h-.24)/9+.12,uv=pal(9),skip='nwe')
def rail(x0,x1,y,z,h=.95,side=0):
    # iron work card + solid top rail
    L=x1-x0;n=max(1,round(L/2.0));
    B.poly('IRON',[(x0,y,z),(x1,y,z),(x1,y,z+h),(x0,y,z+h)],[(0,0),(n,0),(n,1),(0,1)])
    B.box('PAINT',x0,x1,y-.03,y+.03,z+h,z+h+.05,uv=pal(0))
    if side:
        for x in(x0,x1):
            B.poly('IRON',[(x,y,z),(x,y+side,z),(x,y+side,z+h),(x,y,z+h)],[(0,0),(.4,0),(.4,1),(0,1)]);B.box('PAINT',x-.03,x+.03,y,y+side,z+h,z+h+.05,uv=pal(0))
def corbel(x,z,w=.22,d=.55,h=.6):
    B.sweep('TRIM',[(0,z-h),(-d*.25,z-h*.8),(-d*.45,z-h*.4),(-d,z-.08),(-d,z),(0,z)],x-w/2,x+w/2,seg=9)
def shop(x0,x1,style,lit=True,door_at=.5):
    # painted wooden shop front, sign, big window, door
    c=[1,7,3,0,1,12,4,13][style];H=FL[0]-.55;W=x1-x0
    B.box('PAINT',x0,x1,-.16,.02,H-.62,H,uv=pal(c),skip='n');B.sweep('PAINT',[(0,H),(-.30,H),(-.34,H+.06),(-.34,H+.12),(0,H+.2)],x0-.06,x1+.06,seg=3,uv=pal(c))
    r=style;s0=(x0+x1)/2-min(W,5.2)/2+.1;s1=(x0+x1)/2+min(W,5.2)/2-.1
    B.poly('SIGN',[(s0,-.17,H-.6),(s1,-.17,H-.6),(s1,-.17,H-.02),(s0,-.17,H-.02)],[(0,1-(r+1)/8),(1,1-(r+1)/8),(1,1-r/8),(0,1-r/8)])
    n=max(2,round(W/1.7));cw=W/n;dk=int(n*door_at)
    for i in range(n+1):
        x=x0+cw*i;a,b=max(x0,x-.11),min(x1,x+.11);B.box('PAINT',a,b,-.20,0,0,H-.62,uv=pal(c),skip='ntb');B.box('PAINT',a-.03,b+.03,-.24,0,0,.3,uv=pal(c),skip='nb');B.box('PAINT',a-.03,b+.03,-.24,0,H-.8,H-.62,uv=pal(c),skip='n')
    for i in range(n):
        a=x0+cw*i+.11;b=x0+cw*(i+1)-.11;zb=0.05 if i==dk else .72
        if i!=dk:
            B.box('PAINT',a,b,-.08,.02,0,zb,uv=pal(c),skip='nwe');B.box('PAINT',a+.12,b-.12,-.115,-.08,.12,zb-.12,uv=pal(c),skip='n')
        room('SHOPLIT' if lit else 'GLASS',a,b,.10,zb,H-.62)
        for zz in(zb,H-1.35,H-.68):B.box('PAINT',a,b,-.02,.06,zz,zz+.055,uv=pal(6 if zz==H-1.35 else c),skip='nwe')
        if i==dk:B.box('PAINT',(a+b)/2-.03,(a+b)/2+.03,-.02,.06,zb,H-1.35,uv=pal(c),skip='nwe');B.box('PAINT',a,b,-.03,.06,0,.75,uv=pal(c),skip='nwe');B.box('PAINT',(a+b)/2+.06,(a+b)/2+.10,-.08,-.03,1.0,1.4,uv=pal(6))
def awning(x0,x1,z,c0,c1):
    n=max(4,round((x1-x0)/.32));w=(x1-x0)/n
    for i in range(n):
        c=pal(c0 if i%2 else c1);a=x0+i*w;b=a+w;B.poly('CLOTH',[(a,-1.25,z-.75),(b,-1.25,z-.75),(b,-.1,z),(a,-.1,z)],[c]*4);B.poly('CLOTH',[(a,-1.25,z-.98),((a+b)/2,-1.25,z-1.05),(b,-1.25,z-.98),(b,-1.25,z-.75),(a,-1.25,z-.75)],[c]*5)
def building(W,shops,lit=.38,home=False,ped=0,seed=0,dormer=1,bal2=True,bal5=True,blank='we'):
    nb=max(3,round(W/2.35));bw=W/nb
    # walls: every bay is a ring of quads round its opening (so the baked light has points to live on)
    for k in range(1,5):
        z=Z(k);h=FL[k];wh=[0,2.35,2.25,2.05,1.65][k];wz=[0,.28,.28,.30,.35][k];ww=1.12
        for i in range(nb):
            hw=home and k==4 and i==nb//2
            if k==4:wh,wz=(2.12,.12) if hw else (1.65,.35)
            x0=i*bw;x1=x0+bw;xc=(x0+x1)/2;a=xc-ww/2;b=xc+ww/2;zz=[z,z+wz,z+wz+wh*.5,z+wz+wh,z+h]
            for p in range(4):
                for (u0,u1) in ((x0,a),(a,b),(b,x1)):
                    if u0==a and p in(1,2):continue
                    B.poly('STONE',[(u0,0,zz[p]),(u1,0,zz[p]),(u1,0,zz[p+1]),(u0,0,zz[p+1])])
            L=random.random()<lit or (home and k==4 and i in(nb//2,)) 
            if home and k==4 and i in(nb//2-1,nb//2+1):L=False
            if not hw:window(xc,z+wz,ww,wh,L,shut=(k in(2,3) and seed%3==1))
            else:
                for q in((a,a),(b,b)):pass
                B.poly('STONE',[(a,0,z+wz),(a,.36,z+wz),(a,.36,z+wz+wh),(a,0,z+wz+wh)]);B.poly('STONE',[(b,.36,z+wz),(b,0,z+wz),(b,0,z+wz+wh),(b,.36,z+wz+wh)]);B.poly('STONE',[(a,.36,z+wz+wh),(b,.36,z+wz+wh),(b,0,z+wz+wh),(a,0,z+wz+wh)]);B.poly('STONE',[(a,0,z+wz),(b,0,z+wz),(b,.36,z+wz),(a,.36,z+wz)])
            frame('TRIM',a,b,z+wz,z+wz+wh,.15,.07,bottom=k in(3,4))
            if k==1:
                B.sweep('TRIM',[(0,z+wz+wh+.2),(-.12,z+wz+wh+.22),(-.2,z+wz+wh+.34),(-.2,z+wz+wh+.42),(0,z+wz+wh+.5)],a-.26,b+.26,seg=9)
                for s in(-1,1):B.box('TRIM',xc+s*(ww/2+.18)-.07,xc+s*(ww/2+.18)+.07,-.14,0,z+wz+wh-.12,z+wz+wh+.2,skip='n')
                if (i+ped)%2==0:
                    zt=z+wz+wh+.42;B.poly('TRIM',[(a-.26,-.2,zt),(b+.26,-.2,zt),(xc,-.2,zt+.36)]);B.poly('TRIM',[(a-.26,-.2,zt),(xc,-.2,zt+.36),(xc,0,zt+.36),(a-.26,0,zt)]);B.poly('TRIM',[(xc,-.2,zt+.36),(b+.26,-.2,zt),(b+.26,0,zt),(xc,0,zt+.36)])
            elif k in(2,3):
                B.box('TRIM',xc-.13,xc+.13,-.13,0,z+wz+wh-.02,z+wz+wh+.3,skip='n')
            if k in(2,3): B.box('TRIM',a-.08,b+.08,-.2,0,z+wz-.1,z+wz,skip='n');rail(a-.05,b+.05,-.17,z+wz,.8)
    # string courses
    for k in(1,2,3,4):
        z=Z(k);p=.16 if k in(2,3) else .24;B.sweep('TRIM',[(0,z-.16),(-p*.6,z-.12),(-p,z-.03),(-p,z+.05),(0,z+.09)],0,W,seg=bw/2)
    # long balconies on the first and the last floor
    for k,on,dp in((1,bal2,.75),(4,bal5,.85)):
        if not on:continue
        z=Z(k);B.box('TRIM',.05,W-.05,-dp,0,z-.02,z+.12);rail(.08,W-.08,-dp+.05,z+.12,.95,side=dp-.05)
        for i in range(nb+1):corbel(min(W-.2,max(.2,i*bw)),z-.02,d=dp*.85)
    # ground floor
    if shops is not None:
        n=len(shops);sw=(W-.5*(n+1))/n;x=.5;H=FL[0]
        for i in range(n+1):
            a=0 if i==0 else x-.5;b=a+.5;B.box('STONE',a,b,-.06,0,0,H-.17,skip='n');B.box('TRIM',a-.02,b+.02,-.11,0,0,.55,skip='n')
            if i<n:
                s=shops[i]
                if s=='door':porte(x,x+sw)
                else:
                    shop(x,x+sw,s,lit=s>=0 and (home or random.random()<.7),door_at=.5)
                    if s in(1,3,4):awning(x+.1,x+sw-.1,FL[0]-.62,*{1:(13,5),3:(12,11),4:(1,5)}[s])
                B.poly('STONE',[(x,0,H-.55),(x+sw,0,H-.55),(x+sw,0,H-.17),(x,0,H-.17)]);x+=sw+.5
    # cornice with its teeth
    z=CORN;B.sweep('TRIM',[(0,z-.5),(-.1,z-.42),(-.1,z-.3),(-.28,z-.2),(-.34,z-.04),(-.55,z+.06),(-.6,z+.2),(-.6,z+.27),(0,z+.32)],0,W,seg=bw/2)
    n=int(W/.34)
    for i in range(n):x=(i+.5)*W/n;B.box('TRIM',x-.07,x+.07,-.27,-.08,z-.36,z-.22,skip='nt')
    # mansard
    zr=z+.3;mh=2.9;off=1.05
    for i in range(nb):
        B.poly('ZINC',[(i*bw,.05,zr),((i+1)*bw,.05,zr),((i+1)*bw,off,zr+mh),(i*bw,off,zr+mh)],[(i*bw/2.6,0),((i+1)*bw/2.6,0),((i+1)*bw/2.6,mh/2.6),(i*bw/2.6,mh/2.6)])
    B.sweep('TRIM',[(off,zr+mh-.05),(off-.14,zr+mh),(off-.14,zr+mh+.14),(off+.2,zr+mh+.2)],0,W,seg=3)
    B.poly('ZINC',[(0,off+.1,zr+mh+.15),(W,off+.1,zr+mh+.15),(W,6.0,zr+mh+1.5),(0,6.0,zr+mh+1.5)],[(0,0),(W/2.6,0),(W/2.6,2.2),(0,2.2)])
    B.poly('ZINC',[(0,6.0,zr+mh+1.5),(W,6.0,zr+mh+1.5),(W,11,zr+mh+.15),(0,11,zr+mh+.15)],[(0,0),(W/2.6,0),(W/2.6,2.2),(0,2.2)])
    for i in range(nb):# dormers
        if dormer==2 and i%2:continue
        xc=(i+.5)*bw;w=.95;h=1.7;zb=zr+.42;a=xc-w/2;b=xc+w/2;y=-.02
        room('LIT' if random.random()<lit*.8 else 'GLASS',a,b,y+.12,zb,zb+h);frame('TRIM' if seed%2 else 'ZINC',a,b,zb,zb+h,.16,.12,y=y+.1)
        for xx in(a,xc-.03,b-.05):B.box('PAINT',xx,xx+.055,y+.04,y+.10,zb,zb+h,uv=pal(5),skip='ntb')
        for zz in(.55,1.1):B.box('PAINT',a,b,y+.05,y+.10,zb+zz,zb+zz+.045,uv=pal(5),skip='nwe')
        for s in(-1,1):
            xx=xc+s*(w/2+.16);B.poly('ZINC',[(xx,y,zb-.16),(xx,off+.2,zb-.16),(xx,off+.2,zb+h+.2),(xx,y,zb+h+.2)][::s],[(0,0),(.4,0),(.4,.7),(0,.7)])
        n=6;R=w/2+.24;top=[(xc-math.cos(j/n*math.pi)*R,zb+h+.16+math.sin(j/n*math.pi)*R*.62) for j in range(n+1)]
        for (xa,za),(xb,zb2) in zip(top,top[1:]):
            B.poly('ZINC',[(xa,y-.08,za),(xb,y-.08,zb2),(xb,off+.4,zb2),(xa,off+.4,za)],[(0,0),(.2,0),(.2,.5),(0,.5)])
        B.poly('TRIM' if seed%2 else 'ZINC',[(xc-R,y-.04,zb+h+.14)]+[(xa,y-.04,za) for xa,za in top[1:-1]][::-1]+[(xc+R,y-.04,zb+h+.14)][::1] if False else [(xc-R,y-.04,zb+h+.14),(xc+R,y-.04,zb+h+.14)]+[(xa,y-.04,za) for xa,za in top[1:-1]][::-1])
    # chimney stacks on the party walls
    for x in(.35,W-.35):
        zt=zr+mh+2.1;B.box('STONE',x-.32,x+.32,1.6,4.6,zr,zt);B.box('TRIM',x-.38,x+.38,1.54,4.66,zt,zt+.16)
        for i in range(5):B.lathe('POT',[(.13,0),(.15,.1),(.11,.55),(.14,.62),(.1,.62)],x,1.95+i*.56,zt+.16,seg=8,uv=pal(7))
    # side walls (blind)
    for x,s in((0,1),(W,-1)):
        if ('w' if x==0 else 'e') not in blank:continue
        for k in range(6):
            z0=k*CORN/6+(.0);B.poly('STONE',[(x,11,z0),(x,0,z0),(x,0,z0+CORN/6),(x,11,z0+CORN/6)][::s])
        B.poly('STONE',[(x,11,CORN),(x,0,CORN),(x,off,zr+mh+.15),(x,6,zr+mh+1.5),(x,11,zr+mh+.15)][::s])
def porte(x0,x1):
    # carriage door under an arch
    H=FL[0]-.55;xc=(x0+x1)/2;w=min(1.25,(x1-x0)/2-.15);zs=2.35;n=10
    arc=[(xc-math.cos(i/n*math.pi)*w,zs+math.sin(i/n*math.pi)*w) for i in range(n+1)]
    for s in(0,1):
        a,b=(x0,xc-w) if s==0 else (xc+w,x1)
        B.poly('STONE',[(a,0,0),(b,0,0),(b,0,zs),(a,0,zs)])
    pts=[(x0,zs)]+arc+[(x1,zs)]
    for i in range(n):
        (xa,za),(xb,zb)=arc[i],arc[i+1];B.poly('STONE',[(xa,0,za),(xb,0,zb),(xb,0,max(H,zs+w+.05)),(xa,0,max(H,zs+w+.05))]);B.poly('TRIM',[(xa,.0,za),(xa,.5,za),(xb,.5,zb),(xb,0,zb)])
        k=1.16;B.poly('TRIM',[(xa,-.09,za),(xb,-.09,zb),(xc+(xb-xc)*k,-.09,zs+(zb-zs)*k),(xc+(xa-xc)*k,-.09,zs+(za-zs)*k)])
    B.poly('STONE',[(x0,0,zs),(xc-w,0,zs),(xc-w,0,H),(x0,0,H)]);B.poly('STONE',[(xc+w,0,zs),(x1,0,zs),(x1,0,H),(xc+w,0,H)])
    for s in(-1,1):B.poly('STONE',[(xc+s*w,0,0),(xc+s*w,.5,0),(xc+s*w,.5,zs),(xc+s*w,0,zs)][::-s])
    B.box('PAINT',xc-w,xc+w,.42,.5,0,zs+w,uv=pal(1),skip='n');
    for s in(-1,1):
        for z0,z1 in((.2,.95),(1.1,2.2)):B.box('PAINT',xc+s*w*.52-w*.36,xc+s*w*.52+w*.36,.37,.42,z0,z1,uv=pal(10),skip='n')
    B.box('PAINT',xc-.02,xc+.02,.36,.42,0,zs+w-.05,uv=pal(0),skip='n');B.lathe('PAINT',[(0,-.05),(.05,0),(0,.05)],xc+.14,.36,1.05,seg=8,uv=pal(6))
def place(x,y,rot): B.push(Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z'))
R90=math.pi/2
# --- the quay, west to east; the front line is y=13
row=[(-94,13,[2,'door']),(-81,14,['door',5]),(-67,13,[7,4]),(-54,14,['door',3,3]),(-40,12,[6,'door']),(-28,11,[5]),(-17,11,['door',2]),(-6,12,[0,'door']),(6,12,[1,'door']),(18,12,[3,'door'])]
for i,(x,W,sh) in enumerate(row):
    place(x,13,0);building(W,sh,seed=i,home=(x==-6),ped=i%2,blank='w' if x==18 else 'we',dormer=1+(i%3==2),bal2=(i%4!=3));B.pop()
# --- the square, open on the river: west side faces east, back faces south, east side faces west
place(30,13,R90);building(15,['door',4],seed=3,blank='w');B.pop()
for i,(x,W,sh) in enumerate([(30,12,[2,'door']),(42,12,['door',3]),(54,12,[6,'door'])]):
    place(x,28,0);building(W,sh,seed=i+5,ped=1);B.pop()
place(66,28,-R90);building(15,[7,'door'],seed=8,blank='e');B.pop()
for i,(x,W,sh) in enumerate([(66,13,[4,'door']),(79,14,['door',2])]):
    place(x,13,0);building(W,sh,seed=i+9,blank='e' if x==66 else 'we');B.pop()
FAC=B.build('F_',smooth=('POT',))
# --- ground: road, kerbs, pavements, square, parapet, quay wall
B=MB();G=B
def grid(mat,x0,x1,y0,y1,z,sx,sy,scale=1/3):
    nx=max(1,round((x1-x0)/sx));ny=max(1,round((y1-y0)/sy))
    for i in range(nx):
        for j in range(ny):
            a=x0+(x1-x0)*i/nx;b=x0+(x1-x0)*(i+1)/nx;c=y0+(y1-y0)*j/ny;d=y0+(y1-y0)*(j+1)/ny;zz=z if callable(z) else (lambda x,y:z)
            G.poly(mat,[(a,c,zz(a,c)),(b,c,zz(b,c)),(b,d,zz(b,d)),(a,d,zz(a,d))],None,scale)
crown=lambda x,y:.02+.09*(1-((y-1.75)/6.75)**2) if abs(y-1.75)<6.75 else .02
grid('COBBLE',-94,93,-5,8.5,crown,4,1.6875)
grid('SLAB',-94,30,8.85,13.05,.17,3,1.4);grid('SLAB',66,93,8.85,13.05,.17,3,1.4)
grid('COBBLE',30,66,8.5,28.05,.02,3,2.4);grid('SLAB',-94,93,-8.9,-5.35,.17,3,1.2)
for a,b in((-94,30),(66,93)):G.sweep('CURB',[(8.5,0),(8.5,.15),(8.56,.18),(8.86,.18)],a,b,seg=1.2)
G.sweep('CURB',[(-5.36,.18),(-5.06,.18),(-5,.15),(-5,0)],-94,93,seg=1.2)
G.poly('CURB',[(30,8.5,0),(30,13.05,0),(30,13.05,.18),(30,8.5,.18)]);G.poly('CURB',[(66,13.05,0),(66,8.5,0),(66,8.5,.18),(66,13.05,.18)])
# parapet with cap stones, broken by two stair openings closed with a chain
for a,b in((-94,-22),(-19,48),(51,93)):
    G.sweep('STONE',[(-8.9,.17),(-8.9,.95)][::1],a,b,seg=1.5,caps=False);n=int((b-a)/1.55);w=(b-a)/n
    for i in range(n):G.box('TRIM',a+i*w+.015,a+(i+1)*w-.015,-9.5,-8.82,.95,1.13)
    G.sweep('STONE',[(-9.42,.95),(-9.42,-1),(-9.6,-3),(-9.9,-6.5)],a,b,seg=3,caps=True)
    for x in(a,b):G.box('STONE',x-.3,x+.3,-9.55,-8.78,.1,1.3);G.lathe('TRIM',[(.3,0),(.34,.06),(.12,.14),(.26,.34),(.2,.52),(0,.6)],x,-9.17,1.3,seg=14)
for a in(-22,48):
    for i in range(16):G.box('CURB',a+.3,a+2.7,-9.4-i*.32-.32,-9.4-i*.32,-.1-(i+1)*.19,.14-i*.19,skip='b')
    pts=[(a+.3+2.4*t/10,-9.0,1.0-.35*math.sin(t/10*math.pi)) for t in range(11)];G.tube('PAINT',pts,.025,uv=pal(0))
G.sweep('SLAB',[(-9.9,-5.4),(-14.5,-5.45),(-14.5,-8)],-94,93,seg=6)
GR=B.build('G_')
# --- props (origin at their base), exported apart and instanced in the game
props={}
def prop(name,fn,smooth=('IRONP',)):
    global B,G;B=MB();G=B;fn();props[name]=B.build('P_'+name+'_',smooth=smooth)
def lamp():
    p=pal(1)
    B.lathe('IRONP',[(.0,0),(.34,0),(.34,.1),(.27,.16),(.29,.5),(.22,.62),(.25,.74),(.13,.95),(.10,1.2),(.12,1.26),(.085,1.34),(.07,2.9),(.095,2.96),(.06,3.04),(.055,3.35),(.1,3.4),(.12,3.46),(.0,3.46)],0,0,0,seg=14,uv=p)
    for s in(0,1):
        a=s*math.pi;B.tube('IRONP',[(math.cos(a)*.05,0,2.98),(math.cos(a)*.42,0,2.98)],.022,uv=p);B.lathe('IRONP',[(0,-.04),(.04,0),(0,.04)],math.cos(a)*.45,0,2.98,seg=8,uv=p)
    for i in range(4):
        a=i*R90+math.pi/4;B.tube('IRONP',[(math.cos(a)*.06,math.sin(a)*.06,3.42),(math.cos(a)*.15,math.sin(a)*.15,3.5),(math.cos(a)*.16,math.sin(a)*.16,3.56)],.014,seg=5,uv=p);B.tube('IRONP',[(math.cos(a)*.17,math.sin(a)*.17,3.55),(math.cos(a)*.27,math.sin(a)*.27,4.05)],.014,seg=5,uv=p)
    s=.118;t=.19
    for i in range(4):
        a=i*R90;c,sn=math.cos(a),math.sin(a);r=lambda x,y,z:(x*c-y*sn,x*sn+y*c,z);B.poly('LAMPGLASS',[r(-s,-s,3.56),r(s,-s,3.56),r(t,-t,4.05),r(-t,-t,4.05)],[(0,0),(1,0),(1,1),(0,1)])
        B.poly('IRONP',[r(-t-.03,-t-.03,4.05),r(t+.03,-t-.03,4.05),r(.07,-.07,4.3),r(-.07,-.07,4.3)],[p]*4)
    B.lathe('IRONP',[(.07,0),(.09,.05),(.04,.1),(.05,.16),(0,.24)],0,0,4.28,seg=10,uv=p);B.lathe('LAMPCORE',[(0,0),(.05,.05),(.04,.14),(0,.24)],0,0,3.64,seg=8,uv=p)
prop('lamp',lamp)
def bench():
    p=pal(1);w=pal(1)
    for x in(-.85,0,.85):
        for s in(-1,1):B.tube('IRONP',[(x,s*.36,0),(x,s*.30,.2),(x,s*.1,.4),(x,0,.44)],.03,uv=p)
        B.tube('IRONP',[(x,0,.42),(x,0,.98)],.03,uv=p)
        for s in(-1,1):B.tube('IRONP',[(x,s*.45,.44),(x,0,.40)],.025,uv=p)
    for s in(-1,1):
        for i in range(4):y=s*(.10+i*.105);B.box('PAINT',-1.1,1.1,y-.045,y+.045,.445,.48,uv=w)
        for i in range(2):B.box('PAINT',-1.1,1.1,s*.05-.015,s*.05+.015,.66+i*.16,.78+i*.16,uv=w)
prop('bench',bench)
def morris():
    p=pal(1)
    B.lathe('IRONP',[(0,0),(.82,0),(.82,.22),(.72,.3),(.72,.5),(.66,.58)],0,0,0,seg=24,uv=p)
    n=24
    for i in range(n):
        a=i/n*2*math.pi;b=(i+1)/n*2*math.pi;B.poly('POSTER',[(math.cos(a)*.64,math.sin(a)*.64,.58),(math.cos(b)*.64,math.sin(b)*.64,.58),(math.cos(b)*.64,math.sin(b)*.64,2.75),(math.cos(a)*.64,math.sin(a)*.64,2.75)],[(i/n,0),((i+1)/n,0),((i+1)/n,1),(i/n,1)])
    B.lathe('IRONP',[(.64,2.75),(.78,2.82),(.86,2.95),(.86,3.08),(.74,3.16),(.70,3.32),(.60,3.6),(.38,3.85),(.16,3.98),(.1,4.1),(.13,4.2),(.05,4.3),(.03,4.6),(0,4.66)],0,0,0,seg=24,uv=p)
    for i in range(12):a=i/12*2*math.pi;B.lathe('IRONP',[(0,-.05),(.04,0),(0,.06)],math.cos(a)*.86,math.sin(a)*.86,2.95,seg=6,uv=pal(6))
prop('morris',morris)
def wallace():
    p=pal(1)
    B.lathe('IRONP',[(0,0),(.62,0),(.62,.12),(.5,.16),(.5,.5),(.42,.58),(.42,.92),(.52,1.0),(.52,1.08),(.0,1.08)],0,0,0,seg=8,uv=p)
    for i in range(4):# caryatids, simplified robed figures
        a=i*R90+math.pi/4;x,y=math.cos(a)*.34,math.sin(a)*.34;B.lathe('IRONP',[(.0,0),(.12,0),(.10,.35),(.075,.62),(.10,.8),(.105,.92),(.04,1.0),(.045,1.03),(.07,1.1),(.06,1.2),(0,1.24)],x,y,1.08,seg=10,uv=p);B.tube('IRONP',[(x*.98+math.sin(a)*.09,y*.98-math.cos(a)*.09,1.98),(x*1.05+math.sin(a)*.14,y*1.05-math.cos(a)*.14,2.2),(x+math.sin(a)*.04,y-math.cos(a)*.04,2.38)],.028,seg=6,uv=p);B.tube('IRONP',[(x*.98-math.sin(a)*.09,y*.98+math.cos(a)*.09,1.98),(x*1.05-math.sin(a)*.14,y*1.05+math.cos(a)*.14,2.2),(x-math.sin(a)*.04,y+math.cos(a)*.04,2.38)],.028,seg=6,uv=p)
    B.lathe('IRONP',[(0,2.32),(.5,2.32),(.56,2.4),(.5,2.46),(.46,2.62),(.34,2.8),(.16,2.9),(.1,3.0),(.14,3.1),(.05,3.2),(0,3.34)],0,0,0,seg=16,uv=p)
prop('wallace',wallace)
def books():# bouquiniste box
    p=pal(1);B.box('PAINT',-.95,.95,-.35,.35,0,.36,uv=p);B.push(Matrix.Translation((0,-.35,.36))@Matrix.Rotation(-1.15,4,'X'));B.box('PAINT',-.95,.95,-.02,.72,0,.03,uv=p);B.pop();x=-.9
    while x<.88:
        w=random.uniform(.025,.06);h=random.uniform(.16,.26);B.box('PAINT',x,x+w-.004,.05,.25,.36,.36+h,uv=pal(random.choice([2,3,4,7,8,11,13,9])));x+=w
prop('books',books)
def table():
    p=pal(0);B.lathe('IRONP',[(0,0),(.24,0),(.22,.03),(.03,.07),(.03,.68),(.07,.7),(0,.7)],0,0,0,seg=12,uv=p);B.lathe('TRIMP',[(0,.70),(.31,.70),(.33,.715),(.31,.73),(0,.73)],0,0,0,seg=24,uv=pal(5))
    for a in(.4,2.7):
        x,y=math.cos(a)*.62,math.sin(a)*.62;B.push(Matrix.Translation((x,y,0))@Matrix.Rotation(a+math.pi/2,4,'Z'))
        for s in(-1,1):B.tube('IRONP',[(s*.19,-.2,0),(s*.17,-.17,.44),(s*.17,-.19,.88),(0,-.21,.96)],.013,seg=5,uv=p);B.tube('IRONP',[(s*.18,.19,0),(s*.16,.17,.44)],.013,seg=5,uv=p)
        B.lathe('PAINT',[(0,.44),(.2,.44),(.2,.465),(0,.465)],0,0,0,seg=16,uv=pal(13));B.pop()
prop('table',table)
def bollard():B.lathe('IRONP',[(0,0),(.13,0),(.12,.06),(.08,.12),(.07,.6),(.1,.66),(.1,.7),(.12,.8),(.08,.9),(0,.94)],0,0,0,seg=12,uv=pal(0))
prop('bollard',bollard)
# plane tree: trunk, limbs, twigs, leaf cards; wind weight goes in the vertex colour alpha at run time (height)
def tree(seed):
    def f():
        rnd=random.Random(seed);tips=[]
        def limb(p,d,L,r,dep):
            pts=[p];rr=[r];q=Vector(p);dd=Vector(d).normalized();n=5
            for i in range(n):
                dd=(dd+Vector((rnd.uniform(-.2,.2),rnd.uniform(-.2,.2),rnd.uniform(-.05,.22 if dep else .05)))).normalized();q=q+dd*L/n;pts.append(tuple(q));rr.append(r*(1-.55*(i+1)/n))
                if dep and i>=2:tips.append((tuple(q),dep))
            B.tube('BARK',pts,rr,seg=9 if dep==0 else 6 if dep==1 else 4)
            if dep<3:
                k=[5,3,3][dep]
                for j in range(k):
                    a=j/k*2*math.pi+rnd.uniform(-.5,.5);t=.98 if dep==0 else rnd.uniform(.45,1);i=min(n,int(t*n));up=[.75,.55,.35][dep];limb(pts[i],(math.cos(a)*.8+dd.x*.6,math.sin(a)*.8+dd.y*.6,up+dd.z*.3),L*[.62,.62,.6][dep]*rnd.uniform(.85,1.15),rr[i]*.72,dep+1)
        limb((0,0,-.1),(rnd.uniform(-.06,.06),rnd.uniform(-.06,.06),1),4.3,.24,0)
        c=Vector((0,0,7.2))
        for p,dep in tips:
            if dep<2:continue
            for j in range(1 if dep==2 else 2):
                s=rnd.uniform(.8,1.35);q=Vector(p)+Vector([rnd.uniform(-.35,.35) for _ in range(3)]);M=Matrix.Translation(q)@Matrix.Rotation(rnd.uniform(0,6.28),4,'Z')@Matrix.Rotation(rnd.uniform(-.9,.9),4,'X')@Matrix.Rotation(rnd.uniform(-.6,.6),4,'Y')
                B.push(M);B.poly('LEAF',[(-s,0,-s),(s,0,-s),(s,0,s),(-s,0,s)],[(0,0),(1,0),(1,1),(0,1)]);B.pop()
    return f
prop('tree0',tree(3),smooth=('BARK',));prop('tree1',tree(8),smooth=('BARK',))
# leaves: normals point away from the crown centre, so the mass is lit like a volume
for n in('tree0','tree1'):
    for o in props[n]:
        if o.name.endswith('LEAF'):
            me=o.data;c=Vector((0,0,6.6));me.normals_split_custom_set_from_vertices([(((v.co-c)*Vector((1,1,1.2))).normalized()*.8+Vector((0,0,.35))).normalized() for v in me.vertices])
tot=0
for o in bpy.data.objects:
    if o.type=='MESH':t=sum(len(p.vertices)-2 for p in o.data.polygons);tot+=t;print(o.name,len(o.data.vertices),t)
print('TOTAL',tot)
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/art/bl/quay.blend')
