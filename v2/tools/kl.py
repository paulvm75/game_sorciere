import numpy as np,ctypes,cv2,json
R=ctypes.CDLL('/tmp/kn/ras.so').ras
fp=ctypes.POINTER(ctypes.c_float);up=ctypes.POINTER(ctypes.c_uint);ip=ctypes.POINTER(ctypes.c_int)
def load(k):
    d='/tmp/kn/'+k+'/';f=lambda n,t,c:np.fromfile(d+n,t).reshape(-1,c)
    return dict(p=f('p','f4',3),n=f('n','f4',3),uv=f('uv','f4',2),ix=f('ix','u4',3),j=f('j','u2',4),w=f('w','f4',4),bones=json.load(open(d+'bones.json')),tex=cv2.imread(d+'tex.png')[...,:3])
def ras(P,ix,W,H,cull=0):
    P=np.ascontiguousarray(P,'f4');ix=np.ascontiguousarray(ix,'u4');Z=np.zeros((H,W),'f4');I=np.zeros((H,W),'i4');B=np.zeros((H,W,3),'f4')
    R(P.ctypes.data_as(fp),ix.ctypes.data_as(up),len(ix),W,H,Z.ctypes.data_as(fp),I.ctypes.data_as(ip),B.ctypes.data_as(fp),cull);return Z,I,B
def rot(p,a,c=(0,0,0)):
    q=p-np.array(c,'f4');s,co=np.sin(a),np.cos(a);return np.stack([q[:,0]*co-q[:,2]*s,q[:,1],q[:,0]*s+q[:,2]*co],1)+np.array(c,'f4')
def view(m,a=0,cx=0,cy=1.7,h=.36,S=1024,ss=2,shade=0,bg=(120,110,105),ret=0,p=None,W=None):
    """orthographic, looking at the front; a = turn of the model"""
    p=m['p'] if p is None else p;W=W or S;q=rot(p,a);H=S*ss;k=H/h;X=np.stack([(q[:,0]-cx)*k+W*ss/2,H/2-(q[:,1]-cy)*k,q[:,2]*k],1)
    Z,I,B=ras(X,m['ix'],W*ss,H);ok=I>=0;t=m['ix'][I[ok]];b=B[ok];uv=(m['uv'][t]*b[...,None]).sum(1);T=m['tex'];mp=np.zeros((H,W*ss,2),'f4');mp[ok]=uv*[T.shape[1],T.shape[0]]-.5
    im=cv2.remap(T,mp[...,0],mp[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP).astype('f4')
    if shade:
        n=rot(m['n'],a);nn=(n[t]*b[...,None]).sum(1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-6;L=np.array([-.45,.45,.77]);l=np.clip(nn@L,0,1);im[ok]*=(.45+.75*l)[:,None]
    im[~ok]=bg;im=cv2.resize(np.clip(im,0,255).astype('u1'),(W,S),interpolation=cv2.INTER_AREA)
    return (im,Z,I,B,k) if ret else im
