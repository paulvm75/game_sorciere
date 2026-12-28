import sys;sys.path.insert(0,'/tmp/kn')
from kl import *
from scipy.spatial import cKDTree
m=load('kaen2');T=m['tex'].copy();S=T.shape[0]
# where each texel sits in space
uv=m['uv']*S;Z,I,B=ras(np.concatenate([uv,np.zeros((len(uv),1),'f4')],1),m['ix'],S,S);ok=I>=0;t=m['ix'][np.maximum(I,0)];pos=(m['p'][t]*B[...,None]).sum(2);nor=(m['n'][t]*B[...,None]).sum(2)
hd=ok&(pos[...,1]>1.575);ys,xs=np.nonzero(hd);P=pos[ys,xs];N=nor[ys,xs];C=T[ys,xs].astype('f4');b,g,r=C.T;lum=.3*r+.59*g+.11*b
skin=(r>g+8)&(g>b-6)&(r>120)&(lum>105);hairc=(lum<95)&(b>=r-14)
# the face as a smooth surface
fr=(P[:,2]>0)&(N[:,2]>.25)&(P[:,1]>1.60)&(P[:,1]<1.775)&(abs(P[:,0])<.075)
nose=(abs(P[:,0])<.024)&(P[:,1]<1.70)&(P[:,1]>1.61)
def F(p):x=p[:,0]*12;y=(p[:,1]-1.68)*12;return np.stack([np.ones_like(x),x,y,x*x,x*y,y*y,x*x*y,y**3,x**4,x*x*y*y,y**4],1)
q=fr&skin&~nose;w=np.ones(q.sum())
for i in range(8):
    A=F(P[q]);c=np.linalg.lstsq(A*w[:,None],P[q][:,2]*w,rcond=None)[0];res=P[q][:,2]-A@c;w=1/(1+(np.abs(res)/.003)**2)
d=P[:,2]-F(P)@c;print('res',np.percentile(np.abs(res),[50,80,95]))
x,y=P[:,0],P[:,1]
inface=(abs(x)<.066)&(y>1.60)&(y<1.79)&(P[:,2]>0)
strand=inface&(d>.0055)&~nose&(y>1.625)&(abs(x)>.018)|inface&(y>1.735)&(d>.003)
box=(y>1.6605)&(y<1.6935)&(abs(x)<.0575)              # eyes and brows stay as painted
surf=inface&~strand&~nose&(np.abs(d)<.0055)&(y<1.738)
badH=strand&(lum>78)&((r>b-18)|(lum>120))&(abs(x)>.0245)&(y>1.634)&~((abs(x)>.044)&(y<1.668)&(d<.0095))
_t=cKDTree(P[hairc]);_dd,_=_t.query(P[badH],k=12);_k=np.nonzero(badH)[0];badH[_k[_dd[:,-1]>.007]]=False
purple=(b>r+4)|(lum<120)
badS=surf&~box&purple&((abs(x)>.026)|(y>1.70))&(y>1.622)
badS|=surf&(y>1.688)&(y<1.735)&(x>.024)&(lum<165)     # the shadow of the lock printed on the brow side
print('strand',strand.sum(),'badH',badH.sum(),'badS',badS.sum())
def heal(bad,good,k):
    tr=cKDTree(P[good]);dd,ii=tr.query(P[bad],k=k);col=np.median(C[good][ii],1);return col
C2=C.copy()
gh=(strand|((P[:,1]>1.66)&hairc))&~badH&(lum<78);C2[badH]=heal(badH,gh,24)
gs=surf&skin&~badS&~box&(lum>165);C2[badS]=heal(badS,gs,60)
# speckles anywhere on the hair: small bright dots in a dark neighbourhood
T2=T.copy();T2[ys,xs]=np.clip(C2,0,255);
med=cv2.medianBlur(T2,21);l1=cv2.cvtColor(T2,cv2.COLOR_BGR2GRAY).astype('f4');l2=cv2.cvtColor(med,cv2.COLOR_BGR2GRAY).astype('f4');sp=hd&(l2<62)&(l1>l2+34)&(med[...,0].astype('f4')>=med[...,2]-6.);sp=cv2.dilate(sp.astype('u1'),np.ones((3,3)))>0;T2[sp&hd]=med[sp&hd]
# ear rings: the hanging tufts under the ears turn to hair, no pale ends
low=hd&(pos[...,1]<1.668)&(pos[...,1]>1.60)&(np.abs(pos[...,0])>.0605)&(pos[...,2]<.075)&(pos[...,2]>-.02)&(np.abs(pos[...,0])<.09)
# neck: remove the dark strokes
nk=ok&(pos[...,1]<1.638)&(pos[...,1]>1.56)&(np.abs(pos[...,0])<.066)&(pos[...,2]<.07)&(np.abs(nor[...,1])<.8);ny,nx=np.nonzero(nk);cN=T2[ny,nx].astype('f4');lN=cN@[.11,.59,.3];rN=cN[:,2]-cN[:,0]
# light dots on the forehead
fh=hd&(np.abs(pos[...,0])<.034)&(pos[...,1]>1.674)&(pos[...,1]<1.742)&(pos[...,2]>.05);m2=cv2.medianBlur(T2,13);dl=np.abs(T2.astype('f4')-m2).sum(2);fx=fh&(dl>9)&((np.abs(pos[...,0])<.010)|(pos[...,1]>1.698))&(cv2.cvtColor(m2,cv2.COLOR_BGR2GRAY)>150);T2[fx]=m2[fx]
# last word to what is really seen: some triangles share their paint, so decide from the visible surface
O=m['tex'];hcol=np.median(C[hairc&(b>r+14)&(y<1.70)],0)
def seen(a,h=.27,cx=0,Sx=1600):
    q=rot(m['p'],a);k=Sx*1./h;X=np.stack([(q[:,0]-cx)*k+Sx/2,Sx/2-(q[:,1]-1.68)*k,q[:,2]*k],1);z,i2,b2=ras(X,m['ix'],Sx,Sx);v=i2>=0;tt=m['ix'][i2[v]];bb=b2[v][...,None];pp=(m['p'][tt]*bb).sum(1);u=(m['uv'][tt]*bb).sum(1)*S;nn=(m['n'][tt]*bb).sum(1);return pp,np.clip(u.astype(int),0,S-1),nn
for a,cx in((0,0),(.35,0),(-.35,0),(.7,-.02),(-.7,.02),(1.2,-.03),(-1.2,.03),(1.8,-.02),(-1.8,.02),(2.6,0),(-2.6,0)):
    pp,u,nn=seen(a,cx=cx);o=O[u[:,1],u[:,0]].astype('f4');X_,Y_,Z_=pp.T;ax=abs(X_);dd=Z_-F(pp)@c
    sk=(o[:,2]>o[:,1]+8)&(o[:,1]>o[:,0]-6)&(o@[.11,.59,.3]>105)
    face=(Z_>.0)&(ax<.062)&(Y_>1.575)&(Y_<1.735)&((dd<.0050)|(ax<.024)|(Y_<1.634));keep=face&sk&~((ax>.024)&(Y_>1.688)&(o@[.11,.59,.3]<165))
    T2[u[keep,1],u[keep,0]]=O[u[keep,1],u[keep,0]]
    ear=(ax>.066)&(Y_>1.645)&(Z_<.05)&sk;T2[u[ear,1],u[ear,0]]=O[u[ear,1],u[ear,0]]
    tuft=(ax>.0585)&(ax<.09)&(Y_>1.606)&(Y_<1.6425)&(Z_<.065)&(Z_>-.075);n_=tuft.sum();T2[u[tuft,1],u[tuft,0]]=np.clip(hcol*(.75+.5*np.random.rand(n_,1)),0,255)
    nk=(ax<.060)&(Y_>1.55)&(Y_<1.625)&(Z_<.062)&(np.hypot(X_,Z_-.005)<.0625)&~sk;
    if nk.sum() and (sk&(Y_<1.63)).sum()>50:
        sN=sk&(Y_<1.635)&(ax<.062);tr=cKDTree(pp[sN]);D_,I_=tr.query(pp[nk],k=20);g_=D_[:,-1]<.012;q_=np.nonzero(nk)[0][g_];T2[u[q_,1],u[q_,0]]=np.median(o[sN][I_[g_]],1)
# smear the healed skin a little so that no patch edge shows
mk=np.zeros((S,S),'f4');mk[ys[badS],xs[badS]]=1;mk=cv2.GaussianBlur(cv2.dilate(mk,np.ones((5,5))),(0,0),2.2);bl=cv2.GaussianBlur(T2,(0,0),2.5);T2=(T2*(1-mk[...,None])+bl*mk[...,None]).astype('u1')
# gutters
inv=(~ok).astype('u1');near=cv2.dilate(ok.astype('u1'),np.ones((9,9)));g=(near>0)&(~ok);lab=cv2.inpaint(T2,(g).astype('u1'),3,cv2.INPAINT_TELEA) if False else T2
cv2.imwrite('/tmp/kn/kaen2/tex2.png',lab);m['tex']=lab
cv2.imwrite('/tmp/kn/w/hi.jpg',np.hstack([view(m,0,S=1000,W=900,h=.22,cy=1.69),view(m,-.7,S=1000,W=800,h=.25,cy=1.69,cx=.03),view(m,.7,S=1000,W=800,h=.25,cy=1.69,cx=-.03)]))
