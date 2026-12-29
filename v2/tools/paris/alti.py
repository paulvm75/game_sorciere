import json,subprocess,numpy as np,time
from pyproj import Transformer
B=(646300,6858500,656200,6866300);S=60;t=Transformer.from_crs(2154,4326,always_xy=True)
X=np.arange(B[0],B[2]+S,S);Y=np.arange(B[1],B[3]+S,S);G=np.array([(x,y) for y in Y for x in X]);lo,la=t.transform(G[:,0],G[:,1]);Z=[]
N=2000
for i in range(0,len(G),N):
    b=json.dumps({"lon":"|".join(f"{v:.6f}" for v in lo[i:i+N]),"lat":"|".join(f"{v:.6f}" for v in la[i:i+N]),"resource":"ign_rge_alti_wld","delimiter":"|","zonly":"true"})
    for k in range(4):
        r=subprocess.run(['curl','-s','-m','90','-X','POST','-H','Content-Type: application/json','-d','@-','https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json'],input=b.encode(),capture_output=True).stdout
        try:Z+=json.loads(r)['elevations'];break
        except Exception as e:print(i,r[:200],flush=True);time.sleep(5)
    else:raise SystemExit
    print(len(Z),len(G),flush=True);time.sleep(.3)
np.savez('raw/alti.npz',z=np.array(Z,dtype=np.float32).reshape(len(Y),len(X)),x=X,y=Y)
