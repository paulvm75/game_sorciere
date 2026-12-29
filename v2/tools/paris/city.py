import json,math,numpy as np,struct,gzip,sys,time
from shapely import STRtree,points,prepare,contains_xy
from shapely.geometry import shape,Polygon,box,Point
from shapely.ops import unary_union
import shapely,mapbox_earcut as ec
from frame import *
t0=time.time();R=4950;CX,CZ=[float(v) for v in loc(651300,6862430)]
import pickle;P,M=pickle.load(open('raw/polys.pkl','rb'));q=[i for i,m in enumerate(M) if not m['construction_legere']];P=P[q];M=[M[i] for i in q]
ar=shapely.area(P);c=shapely.centroid(P);cx,cz=shapely.get_x(c),shapely.get_y(c)
# ---- heights
h=np.array([(m['hauteur'] or 0) for m in M],float);et=np.array([(m['nombre_d_etages'] or 0) for m in M],float);h=np.where(h<=0,np.where(et>0,et*3.1+1.2,0),h)
am=np.array([(m['altitude_maximale_toit'] or 0) for m in M],float);gm=np.array([(m['altitude_minimale_sol'] or 0) for m in M],float);tm=np.array([(m['altitude_minimale_toit'] or 0) for m in M],float)
rise=np.where((am>0)&(tm>0),am-tm,-1);print('rise known',(rise>=0).mean(),np.percentile(rise[rise>=0],[5,25,50,75,95]) if (rise>=0).any() else '')
from scipy.spatial import cKDTree
k=h>0;kt=cKDTree(np.c_[cx[k],cz[k]]);d,i=kt.query(np.c_[cx,cz],5);h=np.where(h>0,h,np.median(h[k][i],1)*np.where(ar<60,.5,.9))
keep=(np.hypot(cx-CX,cz-CZ)<R)&(ar>16)&~((h<3.2)&(ar<70))&np.array([g.geom_type=='Polygon' for g in P])
# ---- what the story and the monuments put there instead
from mons import EXC
from mons import EXC,PAL,VOSGES
quay=box(-277,-53.5,277,11);ex=[quay]+EXC;tr=STRtree(ex);gi,ei=tr.query(P,predicate='intersects');cut=np.zeros(len(P),bool);trim=0
for a,b in zip(gi,ei):
    if not keep[a] or cut[a]:continue
    o=P[a].intersection(ex[b]).area/ar[a]
    if o>.62 or (o>.28 and ar[a]<1200):cut[a]=True
    elif o>.004:
        d=P[a].difference(ex[b]);d=max(d.geoms,key=lambda g:g.area) if hasattr(d,'geoms') else d
        if d.geom_type=='Polygon' and d.area>40:P[a]=d;trim+=1
        else:cut[a]=True
print('trimmed',trim)
keep&=~cut;print('cut',cut.sum(),'keep',keep.sum(),flush=True)
np.savez('raw/kept.npz',keep=keep)
ar=shapely.area(P);P=P[keep];M=[m for m,q in zip(M,keep) if q];h=h[keep];rise=rise[keep];ar=ar[keep];cx=cx[keep];cz=cz[keep]
P=np.array([g if g.geom_type=='Polygon' and not g.is_empty else o for g,o in zip(shapely.simplify(P,.7),P)],dtype=object)
# ---- kinds. walls: 0 dressed stone 1 old plaster 2 brick 3 millstone 4 concrete 5 tower of glass 6 stone of churches 7 shed. roofs: 0 zinc 1 slate 2 tile 3 flat 4 glass 5 copper
rng=np.random.default_rng(4);W=np.zeros(len(P),int);RF=np.zeros(len(P),int)
for i,m in enumerate(M):
    w=(m['materiaux_des_murs'] or '00')[0];r=(m['materiaux_de_la_toiture'] or '00')[0];y=(m['date_d_apparition'] or '')[:4];y=int(y) if y.isdigit() else 0;n=m['nature'];u=m['usage_1']
    if n in('Eglise','Chapelle','Monument','Château','Tour, donjon','Arc de triomphe') or u=='Religieux':W[i],RF[i]=6,1 if r!='1' else 2;continue
    if n in('Serre',):W[i],RF[i]=7,4;continue
    if n.startswith('Industriel') or u in('Industriel',):W[i],RF[i]=7,0;continue
    if h[i]>37:W[i],RF[i]=(5 if u!='Résidentiel' or rng.random()<.25 else 4),3;continue
    if y>=1945 or w=='3' or w=='5' or r=='4':W[i],RF[i]=4,3;continue
    if w=='4':W[i]=2
    elif w=='2':W[i]=3
    elif y and y<1800 or (h[i]<16 and u=='Résidentiel' and rng.random()<.6):W[i]=1
    RF[i]=2 if r=='1' else 1 if r=='2' or(r=='0' and rng.random()<.12) else 0
PF=np.zeros(len(P),int);PF[np.array([any((cx[i]-x)**2+(cz[i]-z)**2<r*r and h[i]>11 and W[i] in(0,1,6) for x,z,r in PAL) for i in range(len(P))])]=64
v=np.hypot(cx-VOSGES[0],cz-VOSGES[1])<VOSGES[2];W[v]=2;RF[v]=1;PF[v]=64
from collections import Counter;print(PF.sum()//64,'palaces');print(Counter(W),Counter(RF))
# ---- the ground under them
from ground import GY
gy=np.array([min(GY(x,z) for x,z in np.asarray(g.exterior.coords)[:-1][:12]) for g in P])
# ---- edges, neighbours
PX=[];PZ=[];own=[];ei_=[];rings=[]
for i,g in enumerate(P):
    g=shapely.geometry.polygon.orient(g,1.0);rr=[]
    for r in [g.exterior,*[q for q in g.interiors if Polygon(q).area>9]]:
        a=np.asarray(r.coords)[:-1]
        if len(a)>=3:rr.append(a)
    rings.append(rr)
tr=STRtree(P);Q=[];K=[]
for i,rr in enumerate(rings):
    for ri,a in enumerate(rr):
        b=np.roll(a,-1,0);e=b-a;l=np.hypot(e[:,0],e[:,1])+1e-9;n=np.c_[e[:,1],-e[:,0]]/l[:,None]   # outward for a ring turned this way
        for t in(.15,.5,.85):
            Q.append(a+e*t+n*.75);K.append(np.c_[np.full(len(a),i),np.full(len(a),ri),np.arange(len(a)),np.full(len(a),int(t*100))])
Q=np.concatenate(Q);K=np.concatenate(K);qi,bi=tr.query(points(Q),predicate='within');top=np.full(len(Q),-99.);ok=bi!=K[qi,0];np.maximum.at(top,qi[ok],(gy+h)[bi[ok]]);print('edges',len(Q)//3,'t',round(time.time()-t0),flush=True)
NB={}
from PIL import Image;_im=np.asarray(Image.open('out/ground.jpg').convert('RGB'));_K=4096/10240;_R=_im[...,0]
def street(x,z):
    i=int((z-45+5120)*_K);j=int((x+1669+5120)*_K);return 0<=i<4096 and 0<=j<4096 and _R[i,j]>46
for (i,ri,j,t),v in zip(K,top):NB.setdefault((i,ri,j),[]).append(v)
# ---- roofs: every free edge leans in, unless the shape cannot take it
def inset(rr,fr,d):
    out=[]
    for a,f in zip(rr,fr):
        n=len(a);b=np.roll(a,-1,0);e=b-a;l=np.hypot(e[:,0],e[:,1])+1e-9;u=e/l[:,None];nn=np.c_[-u[:,1],u[:,0]];o=np.where(f,d,0.);r=np.zeros_like(a)
        for k in range(n):
            p=(k-1)%n;c=u[p,0]*u[k,1]-u[p,1]*u[k,0]
            if abs(c)<.08:r[k]=a[k]+nn[k]*max(o[p],o[k]) if o[p]==o[k] or True else a[k];continue
            q=a[k]+nn[p]*o[p];w=a[k]+nn[k]*o[k];t=((w[0]-q[0])*u[k,1]-(w[1]-q[1])*u[k,0])/c;v=q+u[p]*t
            if np.hypot(*(v-a[k]))>d*3.2:return None
            r[k]=v
        out.append(r)
    return out
def good(rr,o,A):
    try:g=Polygon(o[0],o[1:])
    except Exception:return False
    return g.is_valid and g.area>.06*A and all((np.einsum('ij,ij->i',np.roll(q,-1,0)-q,np.roll(a,-1,0)-a)>-1e-6).all() for a,q in zip(rr,o))
TS=512;tiles={};nW=nT=0;stat=Counter()
for i,rr in enumerate(rings):
    H=h[i];rf=RF[i];fr=[];code=[]
    for ri,a in enumerate(rr):
        f=[];co=[]
        for j in range(len(a)):
            v=NB[(i,ri,j)];lo=min(v)
            if lo>gy[i]+H-1.0:co.append(255);f.append(False)
            elif lo>gy[i]+2.5:co.append(max(1,min(253,int((lo-gy[i]-.6)*4))) if lo-gy[i]<63 else 1);f.append(lo<gy[i]+H-5)
            else:
                b_=a[(j+1)%len(a)];e_=b_-a[j];l_=math.hypot(*e_)+1e-9;mx,mz=(a[j]+b_)/2;co.append(254 if street(mx+e_[1]/l_*4.5,mz-e_[0]/l_*4.5) or street(mx+e_[1]/l_*8,mz-e_[0]/l_*8) else 0);f.append(True)
        fr.append(np.array(f));code.append(co)
    want={0:(2.5,5.0),1:(3.2,5.4),2:(4.6,3.4),3:(.45,1.0),4:(3.,2.),5:(3,5)}[rf]
    if W[i]==6:want=(min(9,math.sqrt(ar[i])*.28),min(11,math.sqrt(ar[i])*.34))
    if rise[i]>1.2 and rf!=3:want=(want[0]*min(1.3,max(.6,rise[i]/want[1])),min(12,max(2.,rise[i])))
    o=None;d=want[0];rz=want[1]
    for q in(1,.7,.45,.25):
        o=inset(rr,fr,d*q)
        if o and good(rr,o,ar[i]):d=d*q;rz=rz*(q**.6);break
        o=None
    if o is None:o=rr;d=0;rz=.6;stat['flat']+=1
    V=np.concatenate(o);re=np.cumsum([len(a) for a in o]).astype(np.uint32)
    if len(V)>250:stat['big']+=1
    tri=ec.triangulate_float64(V.reshape(-1,2),re).reshape(-1,3)
    n=len(V)
    if n>250 or len(tri)==0:
        stat['drop']+=1;continue
    tx,tz=int(cx[i]//TS),int(cz[i]//TS);ox,oz=tx*TS,tz*TS;A=np.concatenate(rr)
    fx=lambda v:np.clip(np.round(v*32),-32767,32767).astype('<i2')
    by=struct.pack('<BBBBBBhHBB',n,len(rr),PF[i]+W[i]*8+RF[i],int(rng.integers(256)),len(tri)&255,len(tri)>>8,int(round(gy[i]*10)),int(round(H*10)),int(round(rz*10)),min(255,int(round(d*20))))
    by+=bytes([len(a) for a in rr])+fx(A-[ox,oz]).tobytes()+np.concatenate(code).astype('u1').tobytes() if False else bytes([len(a) for a in rr])+fx(A-[ox,oz]).tobytes()+bytes([c for q in code for c in q])
    # where the slope ends, as a small step from the wall
    by+=np.clip(np.round((V-A)*12),-127,127).astype('i1').tobytes()+tri.astype('u1').tobytes()
    tiles.setdefault((tx,tz),[]).append(by);nW+=sum(c<255 for q in code for c in q);nT+=len(tri)
print(stat,'walls',nW,'caps',nT,'tiles',len(tiles),max(len(v) for v in tiles.values()),'t',round(time.time()-t0))
out=struct.pack('<I',len(tiles))+b''.join(struct.pack('<hhHI',a,b,len(v),sum(map(len,v))) for (a,b),v in sorted(tiles.items()))+b''.join(b''.join(v) for _,v in sorted(tiles.items()))
z=gzip.compress(out,9);open('out/houses.bin','wb').write(z);print('raw',len(out),'gz',len(z))
