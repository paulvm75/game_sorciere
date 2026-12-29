# from the ground of France (Lambert 93, metres) to the ground of the game: x along the quay, z towards the river, nothing scaled
import json,math,numpy as np
from shapely.geometry import shape,box,Polygon,LineString,Point
from shapely.ops import unary_union
from pyproj import Transformer
LL=Transformer.from_crs(4326,2154,always_xy=True)
ANG=math.radians(-28.6);CA,SA=math.cos(ANG),math.sin(ANG);E0,N0=652752.0+40*math.cos(math.radians(-28.6)),6861690.0+40*math.sin(math.radians(-28.6));ZQ=33.6
def raw(E,N):
    e=np.asarray(E,float)-E0;n=np.asarray(N,float)-N0
    return e*CA+n*SA,-(-e*SA+n*CA)
def rawp(g):
    from shapely import transform
    return transform(g,lambda a:np.stack(raw(a[:,0],a[:,1]),1))
_W=[w for w in json.load(open('raw/surface_hydrographique.json')) if w['p']['nature'] in('Ecoulement naturel','Canal','Retenue','Réservoir-bassin') and w['p'].get('position_par_rapport_au_sol') in('0',None,'')]
WATER0=unary_union([rawp(shape(w['g']).buffer(0)) for w in _W]).buffer(.5).buffer(-.5)
SEINE0=unary_union([rawp(shape(w['g']).buffer(0)) for w in _W if w['p']['nature']=='Ecoulement naturel']).buffer(1).buffer(-1)
XS=np.arange(-460,461,10.);_b=[];_s=[]
for x in XS:
    c=LineString([(x,-120),(x,190)]).intersection(SEINE0);L=[g for g in(c.geoms if hasattr(c,'geoms') else[c]) if g.length>30]
    L.sort(key=lambda g:abs(g.centroid.y-46));y=[p[1] for p in L[0].coords] if L else[np.nan,np.nan];_b.append(min(y));_s.append(max(y))
B_=np.array(_b);B_[np.isnan(B_)]=8;_s=[90 if v!=v else v for v in _s];B_=np.clip(B_,-40,8);S_=np.array(_s);S_=np.where((XS<0)&(S_>74),73.5,np.minimum(S_,90))
def warp(x,z):
    x=np.asarray(x,float);z=np.asarray(z,float);w=np.clip((430-np.abs(x))/130,0,1);w=w*w*(3-2*w);b=np.interp(x,XS,B_);s=np.interp(x,XS,S_);b1=b+(9.4-b)*w;s1=s+(83-s)*w
    k0=b-190;k1=s+190
    z2=np.where(z<k0,z,np.where(z<b,k0+(z-k0)/(b-k0)*(b1-k0),np.where(z<s,b1+(z-b)/(s-b)*(s1-b1),np.where(z<k1,s1+(z-s)/(k1-s)*(k1-s1),z))))
    return x,np.where(w>0,z2,z)
def loc(E,N):return warp(*raw(E,N))
def T(g):
    from shapely import transform
    return transform(g,lambda a:np.stack(loc(a[:,0],a[:,1]),1))
def ll(lat,lon):
    e,n=LL.transform(lon,lat);x,z=loc(e,n);return float(x),float(z)
_a=np.load('raw/alti.npz')
if __name__=='__main__':
    print('north bank',np.round(B_[::4],1));print('south bank',np.round(S_[::4],1))
    for n,a,o in[('ndame',48.85296,2.34990),('eiffel',48.85826,2.29450),('arc',48.87378,2.29503),('sacre',48.88670,2.34311),('bastille',48.85318,2.36915),('montp',48.8421,2.3220),('bnf',48.8335,2.3760)]:print(n,[round(v) for v in ll(a,o)])
