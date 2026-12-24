import cv2,numpy as np,sys
R='/home/claude/art/raw/';O='/home/claude/game_sorciere/v2/a/'
def tile(im,b=96):# blend the borders so it wraps
    h,w=im.shape[:2];s=np.roll(np.roll(im,w//2,1),h//2,0).astype(np.float32);f=im.astype(np.float32)
    return im
def nrm(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
    n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return ((n*.5+.5)*255).astype(np.uint8)
def go(n,size,k,rough,blur=1.2,inv=False,q=88,seam=True,lap=0,hf=None):
    im=cv2.imread(R+n+'.png');im=cv2.resize(im,(size,size),interpolation=cv2.INTER_AREA)
    if seam:# cross fade the outer band with the opposite side
        b=size//24
        for ax in(0,1):
            a=im.astype(np.float32);
            if ax:a=a.transpose(1,0,2)
            w=np.linspace(.5,0,b)[:,None,None];top=a[:b].copy();bot=a[-b:][::-1].copy();a[:b]=top*(1-w)+bot*w;a[-b:]=(bot*(1-w)+top*w)[::-1]
            if ax:a=a.transpose(1,0,2)
            im=np.clip(a,0,255).astype(np.uint8)
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    big=cv2.GaussianBlur(np.tile(g,(3,3)),(0,0),size/18)[size:2*size,size:2*size]
    d=g-big;h=cv2.GaussianBlur(np.tile(d,(3,3)),(0,0),blur)[size:2*size,size:2*size]
    if hf is not None:h=hf(h)
    cv2.imwrite(O+n+'_d.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
    N=nrm(h,k*size/1024)
    # pack: normal xy in RG, roughness in B  (z rebuilt in the shader), cavity ao in alpha -> separate jpg avoided
    lo,hi=rough;r=np.clip(hi-(d-d.min())/(d.max()-d.min()+1e-6)*(hi-lo),0,1)
    ao=np.clip(1+h*3.2,.25,1)
    P=np.dstack([(ao*255).astype(np.uint8),N[:,:,1],N[:,:,0]]) # BGR: B=ao G=ny R=nx
    cv2.imwrite(O+n+'_n.webp',P,[cv2.IMWRITE_WEBP_QUALITY,92])
    print(n,im.shape,h.min(),h.max())
sig=lambda a,s:(lambda h:(1/(1+np.exp(-(h-a)*s))-.5)*.35)
go('cobble',2048,9,(.35,.9),2.2,hf=sig(-.05,26))
go('stone',1024,7,(.6,.95),1.4)
go('zinc',1024,6,(.35,.7),1.6)
go('parquet',1024,4,(.35,.75),1.2)
go('wallpaper',1024,2.5,(.6,.95),1)
im=cv2.imread(R+'rug.png');im=im[30:2018,40:1998];cv2.imwrite(O+'rug_d.webp',cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,88])
lv=cv2.imread(R+'leaves.png',-1);lv=cv2.resize(lv,(1024,1024),interpolation=cv2.INTER_AREA);a=lv[:,:,3]
# bleed colour under the transparent parts
c=lv[:,:,:3].astype(np.float32);m=(a>40).astype(np.float32);acc=c*m[...,None];w=m.copy()
for s in(4,12,40,120):
    b=cv2.GaussianBlur(acc,(0,0),s);bw=cv2.GaussianBlur(w,(0,0),s)[...,None]+1e-5;f=(b/bw);c=np.where((m[...,None]>0),c,f) if s==4 else np.where((m[...,None]>0)|(cv2.GaussianBlur(w,(0,0),s/3)[...,None]>.02),c,f)
cv2.imwrite(O+'leaves_d.webp',np.dstack([np.clip(c,0,255).astype(np.uint8),a]),[cv2.IMWRITE_WEBP_QUALITY,88])
sk=cv2.imread(R+'sky.png');print(sk.shape);sk=cv2.resize(sk,(8192,1024),interpolation=cv2.INTER_AREA);cv2.imwrite(O+'skyline.webp',sk,[cv2.IMWRITE_WEBP_QUALITY,86])
