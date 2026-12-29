# the lie of the land. 0 is the quay of the story
import numpy as np
from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates
from shapely import contains_xy
from frame import *
from frame import _a
_x,_y,_z=_a['x'],_a['y'],_a['z'].astype(float)
CXg,CZg=[float(v) for v in loc(651300,6862430)];G=40;N=264;GX0=CXg-G*N/2;GZ0=CZg-G*N/2
import os
if os.path.exists('raw/grid.npy'):GRID=np.load('raw/grid.npy')
else:
    # inverse of the frame (the bend near the quay does not matter here)
    from mons import MON
    gx=GX0+np.arange(N+1)*G;gz=GZ0+np.arange(N+1)*G;X,Z=np.meshgrid(gx,gz);E=X*CA+Z*SA+E0;Nn=-(-(X)*0)+0
    e=X*CA-(-Z)*SA;n=X*SA+(-Z)*CA;E=E0+e;Nn=N0+n
    c=[(Nn-_y[0])/60,(E-_x[0])/60];H=map_coordinates(_z,c,order=1,mode='nearest')-ZQ
    wet=contains_xy(WATER0.buffer(34),X,Z);i=distance_transform_edt(wet,return_distances=False,return_indices=True);H=H[i[0],i[1]]   # the banks keep the height of the street
    H=gaussian_filter(H,.8);H=np.maximum(H,-1.5)
    q=np.maximum(np.abs(X)-290,0);p=np.maximum(np.maximum(-75-Z,Z-95),0);d=np.hypot(q,p);k=np.clip(d/260,0,1);H=H*(k*k*(3-2*k));GRID=H.astype(np.float32);np.save('raw/grid.npy',GRID)
def GY(x,z):
    u=(x-GX0)/G;v=(z-GZ0)/G;i=int(min(max(u,0),N-1.001));j=int(min(max(v,0),N-1.001));a=u-i;b=v-j;g=GRID;return float((g[j,i]*(1-a)+g[j,i+1]*a)*(1-b)+(g[j+1,i]*(1-a)+g[j+1,i+1]*a)*b)
def GYa(x,z):return map_coordinates(GRID,[(np.asarray(z)-GZ0)/G,(np.asarray(x)-GX0)/G],order=1,mode='nearest')
if __name__=='__main__':
    from mons import MON,place
    print('grid',GRID.shape,GRID.min(),GRID.max())
    for k in('ndame','eiffel','arc','sacre','panth','obel','basti','montp','sibylle'):x,z,_=place(k);print(k,round(x),round(z),round(GY(x,z),1))
