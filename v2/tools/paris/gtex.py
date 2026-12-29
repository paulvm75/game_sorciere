# what lies on the ground, painted once: red = the light of the street lamps, green = how far to the edge of the roadway, blue = how far to the edge of water (dark) or of a garden (bright)
import json,csv,math,numpy as np,cairo,shapely,struct,gzip
from shapely.geometry import shape,Point
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter
from frame import *
from mons import *
from ground import GYa,GY
N=4096;S=10240;MX,MZ=-1669.,45.;K=N/S;OX,OZ=MX-S/2,MZ-S/2
def layer():s=cairo.ImageSurface(cairo.FORMAT_A8,N,N);c=cairo.Context(s);c.scale(K,K);c.translate(-OX,-OZ);c.set_source_rgba(0,0,0,1);return s,c
def arr(s):s.flush();return np.ndarray((N,N),np.uint8,s.get_data(),strides=(s.get_stride(),1)).astype(np.float32)/255
def path(c,g):
    for p in(g.geoms if hasattr(g,'geoms') else[g]):
        if p.geom_type!='Polygon' or p.is_empty:continue
        for r in[p.exterior,*p.interiors]:
            for i,(x,y) in enumerate(np.asarray(r.coords)[:,:2]):(c.line_to if i else c.move_to)(x,y)
            c.close_path()
def sd(m):                                                  # signed metres to the edge, plus inside
    a=m>=.5;d=edt(a)-edt(~a);q=np.where(a,d-.5,d+.5);e=(m>.02)&(m<.98);q[e]=m[e]-.5;return q/K
def line(c,g,w):
    c.set_line_width(w)
    for l in(g.geoms if hasattr(g,'geoms') else[g]):
        for i,(x,y) in enumerate(np.asarray(l.coords)[:,:2]):(c.line_to if i else c.move_to)(x,y)
        c.stroke()
SS=4
def hi(draw,after=None):                                    # distances worked out four times finer than they are kept, block by block
    out=np.zeros((N,N),np.float32);B_=512;pad=20
    for bj in range(0,N,B_):
        for bi in range(0,N,B_):
            n=(B_+2*pad)*SS;s=cairo.ImageSurface(cairo.FORMAT_A8,n,n);c=cairo.Context(s);c.scale(K*SS,K*SS);c.translate(-OX-(bi-pad)/K,-OZ-(bj-pad)/K);c.set_source_rgba(0,0,0,1);draw(c);s.flush();m=np.ndarray((n,n),np.uint8,s.get_data(),strides=(s.get_stride(),1))>127
            if not m.any():d=np.full((n,n),-30.,np.float32)
            elif m.all():d=np.full((n,n),30.,np.float32)
            else:d=(edt(m)-edt(~m)).astype(np.float32)/(K*SS)
            if after:d=after(d,K*SS)
            d=np.clip(d,-12,12);q=pad*SS;e=d[q:q+B_*SS,q:q+B_*SS].reshape(B_,SS,B_,SS).mean((1,3));out[bj:bj+B_,bi:bi+B_]=e
    return out
def close(d,k):                                             # the thin strips between two lanes are road too
    m=d>-3.4
    if m.all() or not m.any():return d
    c=(edt(m)-edt(~m)).astype(np.float32)/k-3.4;return np.maximum(c,d)
R=json.load(open('raw/troncon_de_route.json'));s,c=layer();c.set_line_cap(cairo.LINE_CAP_ROUND);c.set_line_join(cairo.LINE_JOIN_ROUND);s2,c2=layer();c2.set_line_cap(cairo.LINE_CAP_ROUND);cars=[];RL_=[]
for r in R:
    p=r['p']
    if p['position_par_rapport_au_sol'] not in('0','1'):continue
    g=T(shape(r['g']));w=p['largeur_de_chaussee'] or 0
    if p['nature'] in('Sentier','Chemin','Escalier','Route empierrée'):line(c2,g,max(2.6,w));continue
    w=max(w,4.2)+(1.6 if (p['nombre_de_voies'] or 1)<3 else 1);line(c,g,w);RL_.append((g,w))
    if p['importance'] in('1','2','3','4') and p['nature'] in('Route à 1 chaussée','Route à 2 chaussées','Rond-point') and w>5.5:cars.append((g,w,p['sens_de_circulation'],int(p['importance'])))

from shapely import STRtree
_rt=STRtree([g for g,_ in RL_])
def dr(c):
    c.set_line_cap(cairo.LINE_CAP_ROUND);c.set_line_join(cairo.LINE_JOIN_ROUND);x0,y0,x1,y1=c.clip_extents()
    for i in _rt.query(shapely.box(x0-20,y0-20,x1+20,y1+20)):line(c,*RL_[i])
road=hi(dr,close);path_=arr(s2);print('roads',len(cars),flush=True)
wat=WATER0
from shapely import transform
WAT=transform(WATER0,lambda a:np.stack(warp(a[:,0],a[:,1]),1));s,c=layer();path(c,WAT);c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD);c.fill()
pm=[shape(x['g']) for x in json.load(open('raw/surface_hydrographique.json')) if x['p']['nature'] not in('Ecoulement naturel','Canal','Retenue','Réservoir-bassin')]
water=hi(lambda c:(c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD),path(c,WAT),c.fill()))
E2=json.load(open('raw/ev.geojson'));s,c=layer();c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD);tr=Transformer.from_crs(4326,2154,always_xy=True)
def LT(g):return transform(g,lambda a:np.stack(loc(*tr.transform(a[:,0],a[:,1])),1))
for f in E2['features']:
    if not f['geometry'] or f['properties'].get('categorie') in('Murs vegetalises','Terrain de boules'):continue
    path(c,LT(shape(f['geometry'])));c.fill()
Pp=lambda L:shapely.Polygon([ll(a,b) for a,b in L])
for L in([(48.86345,2.32420),(48.86175,2.32345),(48.8607,2.3312),(48.8626,2.3322)][:0],[(48.8657,2.3232),(48.8640,2.3224),(48.8612,2.3304),(48.8631,2.3315)],[(48.8487,2.3330),(48.8488,2.3352),(48.8470,2.3400),(48.8448,2.3398),(48.8440,2.3365),(48.8443,2.3325),(48.8465,2.3312)],[(48.8467,2.3625),(48.8450,2.3650),(48.8425,2.3575),(48.8443,2.3560)],[(48.8573,2.2965),(48.8562,2.2948),(48.8531,2.2994),(48.8542,2.3012)],[(48.8617,2.3120),(48.8617,2.3146),(48.8580,2.3142),(48.8580,2.3116)],[(48.8618,2.2893),(48.8609,2.2880),(48.8593,2.2908),(48.8602,2.2922)]):path(c,Pp(L));c.fill()
for v in json.load(open('raw/zone_de_vegetation.json')):
    if v['p']['nature']!='Haie':path(c,T(shape(v['g'])));c.fill()
gr=arr(s);gr=gr*(1-np.clip(path_,0,1)*.9);gr[road>-1]=0;green=sd(gr)
B=np.where(water>-7,128-water*18,np.where(green>-7,128+green*18,0));B=np.where((water<=-7)&(green<=-7),2+0*B,B)   # placeholder, mixed below
b=np.full((N,N),96.,np.float32);w=np.clip(water,-3,8);g=np.clip(green,-3,8);b=np.where(w>-3,96-(w+3)*96/11,96);b=np.where((g>-3)&(w<=-3),96+(g+3)*159/11,b);BC=np.clip(b,0,255)
# ---- lamps
L=[l.split(',') for l in open('raw/lamps.csv',encoding='utf-8-sig').read().split('\n')[1:] if ',' in l];la=np.array([[float(a),float(b_)] for a,b_ in L]);e,n=tr.transform(la[:,1],la[:,0]);x,z=loc(e,n);ok=(np.abs(x-MX)<S/2-4)&(np.abs(z-MZ)<S/2-4);x,z=x[ok],z[ok]

# beyond the ring road no list says where the lamps are: one every thirty metres, on alternate sides
_h=np.zeros((512,512));np.add.at(_h,(((z-OZ)/S*512).astype(int),((x-OX)/S*512).astype(int)),1);_h=gaussian_filter(_h,2.2);ax=[];az=[]
for r in R:
    p=r['p']
    if p['position_par_rapport_au_sol']!='0' or p['nature'] in('Sentier','Chemin','Escalier','Route empierrée'):continue
    l=T(shape(r['g']));w=(p['largeur_de_chaussee'] or 4)/2+1.6
    for i,d in enumerate(np.arange(14,l.length,30)):
        a=l.interpolate(d);b_=l.interpolate(min(l.length,d+1));i_,j_=int((a.y-OZ)/S*512),int((a.x-OX)/S*512)
        if 0<=i_<512 and 0<=j_<512 and _h[i_,j_]<.10:dx,dz=b_.x-a.x,b_.y-a.y;q=math.hypot(dx,dz)+1e-6;s_=1 if i%2 else -1;ax.append(a.x+dz/q*w*s_);az.append(a.y-dx/q*w*s_)
print('extra lamps',len(ax));x=np.r_[x,ax];z=np.r_[z,az];ok=(np.abs(x-MX)<S/2-4)&(np.abs(z-MZ)<S/2-4);x,z=x[ok],z[ok]
k=np.unique(np.round(x/5).astype(int)*100000+np.round(z/5).astype(int),return_index=True)[1];x,z=x[k],z[k];print('lamps',len(x),flush=True)
quay=(np.abs(x)<276)&(z>-56)&(z<12);x,z=x[~quay],z[~quay]
im=np.zeros((N,N),np.float32);np.add.at(im,(((z-OZ)*K).astype(int),((x-OX)*K).astype(int)),1.)
lum=gaussian_filter(im,2.0)*2*math.pi*4*.62+gaussian_filter(im,6)*2*math.pi*36*.16;lum=1-np.exp(-lum*.95)
RGB=np.stack([np.clip(lum*255,0,255),np.clip(128+road*16,0,255),BC],-1).astype(np.uint8)
from PIL import Image
im=Image.fromarray(RGB);im.save('out/ground.jpg',quality=80,subsampling=0,optimize=True);im.resize((2048,2048),Image.LANCZOS).save('out/ground_s.jpg',quality=82,subsampling=0,optimize=True);im.resize((1100,1100)).save('/tmp/g.png')
# ---- lamps and trees by tile
TS=512
def tiles(x,z,v,scale):
    t={};tx,tz=np.floor(x/TS).astype(int),np.floor(z/TS).astype(int);o=np.random.default_rng(1).permutation(len(x))
    for i in o:t.setdefault((tx[i],tz[i]),[]).append(i)
    out=struct.pack('<I',len(t))
    for (a,b),l in sorted(t.items()):
        l=np.array(l);out+=struct.pack('<hhI',a,b,len(l));out+=np.round((x[l]-a*TS)*64).clip(0,65535).astype('<u2').tobytes()+np.round((z[l]-b*TS)*64).clip(0,65535).astype('<u2').tobytes()+np.asarray(v)[l].astype('u1').tobytes()
    return out
wd=np.asarray(RGB[((z-OZ)*K).astype(int),((x-OX)*K).astype(int),1]);out=tiles(x,z,np.where(wd>150,2,np.where(wd>110,1,0)),64);open('out/lamps.bin','wb').write(gzip.compress(out,9));print('lamps gz',len(gzip.compress(out,9)))
r=list(csv.DictReader(open('raw/arbres.csv',encoding='utf-8-sig'),delimiter=';'));A=np.array([[*map(float,q['geo_point_2d'].split(',')),float(q['hauteurenm'] or 0)] for q in r if q['geo_point_2d']]);kind=np.array([(1 if any(k in(q['libellefrancais'] or '') for k in('Pin','Cèdre','If','Sapin','Epicéa','Séquoia','Cyprès')) else 2 if any(k in(q['libellefrancais'] or '') for k in('Cerisier','Magnolia','Pommier','Prunier')) else 3 if 'Peuplier' in(q['libellefrancais'] or '') else 0) for q in r if q['geo_point_2d']])
e,n=tr.transform(A[:,1],A[:,0]);x,z=loc(e,n);H=np.where(A[:,2]<=0,8,A[:,2]).clip(3,26)
# the woods, the gardens of the State: rows of trees where no list has them
have=np.zeros((N//4,N//4));ii=((z-OZ)*K/4).astype(int).clip(0,N//4-1);jj=((x-OX)*K/4).astype(int).clip(0,N//4-1);np.add.at(have,(ii,jj),1);have=gaussian_filter(have,2)
s,c=layer()
for v in json.load(open('raw/zone_de_vegetation.json')):
    if v['p']['nature']!='Haie':path(c,T(shape(v['g'])));c.fill()
wood=arr(s);rg=np.random.default_rng(3);px,pz=np.meshgrid(np.arange(OX+3,OX+S-3,7.5),np.arange(OZ+3,OZ+S-3,7.5));px=(px+rg.uniform(-2,2,px.shape)).ravel();pz=(pz+rg.uniform(-2,2,pz.shape)).ravel();i=((pz-OZ)*K).astype(int).clip(0,N-1);j=((px-OX)*K).astype(int).clip(0,N-1);k=(wood[i,j]>.5)&(have[i//4,j//4]<.35)&(road[i,j]<-1);print('woods',k.sum())
x=np.r_[x,px[k]];z=np.r_[z,pz[k]];H=np.r_[H,rg.uniform(8,15,k.sum())];kind=np.r_[kind,np.zeros(k.sum(),int)]
i=((z-OZ)*K).astype(int);j=((x-OX)*K).astype(int);ok=(i>4)&(j>4)&(i<N-4)&(j<N-4)&~((np.abs(x)<278)&(z>-56)&(z<14));ok&=water[i.clip(0,N-1),j.clip(0,N-1)]<-.5
import shapely as sh
for q in EXC:sh.prepare(q);ok&=~sh.contains_xy(q,x,z)
x,z,H,kind=x[ok],z[ok],H[ok],kind[ok];out=tiles(x,z,np.round(H).astype(int)*4+kind,64);gz=gzip.compress(out,9);open('out/trees.bin','wb').write(gz);print('trees',len(x),'gz',len(gz))
# ---- cars that stopped when the clocks did
C=[]
for g,w,sn,im_ in cars:
    for l in(g.geoms if hasattr(g,'geoms') else[g]):
        Ln=l.length;d=rg.uniform(0,20)
        while d<Ln-4:
            a=l.interpolate(d);b=l.interpolate(min(Ln,d+2));an=math.atan2(b.x-a.x,b.y-a.y);off=w/4 if w<9 else rg.choice([.17,.34])*w;q=1 if sn!='Sens inverse' else -1
            if sn=='Double sens' and rg.random()<.5:q=-1
            if sn!='Double sens':off*=rg.choice([-1,1])
            X=a.x-math.cos(an)*off*q;Z=a.y+math.sin(an)*off*q
            if not(abs(X)<280 and -56<Z<14):C.append((X,Z,an if q>0 else an+math.pi,int(rg.integers(0,40))))
            d+=rg.exponential({1:20,2:20,3:32,4:60}[im_])+6
C=np.array(C);print('cars',len(C));out=tiles(C[:,0],C[:,1],(np.round((C[:,2]%(2*math.pi))/(2*math.pi)*255)).astype(int),64);open('out/cars.bin','wb').write(gzip.compress(out,9));print(len(gzip.compress(out,9)))
# relief, for the ground and for everything that stands on it
from ground import GRID,GX0,GZ0,G as GG;print('grid',GX0,GZ0,GG,GRID.shape);open('out/relief.bin','wb').write(gzip.compress(np.round(GRID*100).astype('<i2').tobytes(),9))
# the edge of the water. The river lies at -6.4, the canals just under their banks
SE=transform(SEINE0,lambda a:np.stack(warp(a[:,0],a[:,1]),1)).buffer(3);seg=[];tris=[]
import mapbox_earcut as ec
for p in(WAT.geoms if hasattr(WAT,'geoms') else[WAT]):
    se=p.intersection(SE).area>.5*p.area
    for r in[p.exterior,*p.interiors]:
        a=np.asarray(sh.simplify(shapely.segmentize(r,30),.5).coords)[:,:2]
        if shapely.LineString(a).length>60:seg.append((a,se))
    if not se:
        q=sh.simplify(shapely.segmentize(p,40),.3);rr=[np.asarray(c.coords)[:-1,:2] for c in[q.exterior,*q.interiors]];V=np.concatenate(rr);t=ec.triangulate_float64(V,np.cumsum([len(c) for c in rr]).astype(np.uint32)).reshape(-1,3);tris.append((V,t))
out=struct.pack('<I',len(seg))
for a,se in seg:out+=struct.pack('<HH',len(a),int(se))+np.round(a*4).astype('<i2').tobytes()
out+=struct.pack('<I',len(tris))
for V,t in tris:out+=struct.pack('<HH',len(V),len(t))+np.round(V*4).astype('<i2').tobytes()+t.astype('<u2').tobytes()
open('out/banks.bin','wb').write(gzip.compress(out,9));print('banks',len(seg),sum(len(a) for a,_ in seg),'canals',len(tris),[round(V[:,0].mean()) for V,_ in tris][:20])
import pickle;pickle.dump(WAT,open('raw/wat.pkl','wb'))
# where there is water, one bit for every four metres
hn=2560;sm=np.asarray(Image.fromarray((water>-.5).astype(np.uint8)*255).resize((hn,hn),Image.BILINEAR))>127;open('out/water.bin','wb').write(gzip.compress(np.packbits(sm.ravel(),bitorder='little').tobytes(),9));print('water',sm.mean())
# boats: long glass ones in the middle of the stream, homes along the banks
bo=[];SEp=SE.buffer(-3);ed=SEp.boundary;rg=np.random.default_rng(12);mask=water>-.5
def flow(x,z):
    best=None
    for k in range(36):
        t=k/36*math.pi;dx,dz=math.sin(t),math.cos(t);n=0
        for s_ in(-1,1):
            for d in range(10,400,10):
                i,j=int((z+dz*d*s_-OZ)*K),int((x+dx*d*s_-OX)*K)
                if not(0<=i<N and 0<=j<N) or not mask[i,j]:break
                n+=1
        if best is None or n>best[0]:best=(n,t)
    return best[1]
for want,lo,hi,mn,cnt in((0,24,200,240,34),(1,6,9,30,150)):
    P_=[];tr_=0
    while len(P_)<cnt and tr_<60000:
        tr_+=1;x=rg.uniform(-5300,3700);z=rg.uniform(-700,4700);i,j=int((z-OZ)*K),int((x-OX)*K)
        if not(0<=i<N and 0<=j<N) or not(lo<water[i,j]<hi) or not SE.contains(Point(x,z)):continue
        if abs(x)<300 and -20<z<110:continue
        if any((x-a)**2+(z-b)**2<mn*mn for a,b in P_):continue
        P_.append((x,z));bo.append((round(x,1),round(z,1),round(flow(x,z),3),want))
json.dump(bo,open('out/boats.json','w'),separators=(',',':'));print('boats',len(bo))
print('meta',dict(E0=E0,N0=N0,CA=CA,SA=SA))
