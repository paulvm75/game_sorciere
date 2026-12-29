import json,math,numpy as np,shapely
from shapely import STRtree
from shapely.geometry import shape
from frame import *
import mons
from mons import MON,place,quad
B=json.load(open('raw/batiment.json'));P=[];M=[]
for b in B:
    for g in shape(b['g']).geoms:P.append(shapely.force_2d(g));M.append(b['p'])
P=shapely.make_valid(np.array([T(g) for g in P],dtype=object));tr=STRtree(P);import pickle;pickle.dump((P,M),open('raw/polys.pkl','wb'))
for k,v in MON.items():
    x,z,t=place(k);c=shapely.Point(x,z);q=quad(k) if v['hw'] else c.buffer(14);print(k,'at',round(x),round(z),'turn',round(math.degrees(t)),'half',v['hw'],v['dp'])
    r=[]
    for i in tr.query(q,predicate='intersects'):
        o=P[i].intersection(q).area
        if P[i].area>120:r.append((o,i))
    for o,i in sorted(r,reverse=True)[:5]:
        g=P[i];R=np.asarray(shapely.oriented_envelope(g).exterior.coords);a,b=R[1]-R[0],R[2]-R[1];la,lb=np.hypot(*a),np.hypot(*b);cc=shapely.oriented_envelope(g).centroid
        print('    area',round(g.area),'in',round(o/g.area,2),'cover',round(o/q.area,2),'env',round(la),'x',round(lb),'dir',round(math.degrees(math.atan2(a[0],a[1]))%180),'c',round(cc.x),round(cc.y),'h',M[i]['hauteur'],M[i]['nature'],M[i]['usage_1'])
