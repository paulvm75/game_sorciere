import numpy as np,cv2,json
K=json.load(open('quay_out.glb.json'))
a=np.load('g_lamp.npy');b=np.load('g_sky.npy').mean(2)
def f(x,s):
    x=np.clip(x,0,None).astype(np.float32);v=(x>1e-5).astype(np.float32);x=np.minimum(x,cv2.blur(x,(9,9))*1.6)
    for k in range(3):x=cv2.medianBlur(x,3)
    n=cv2.GaussianBlur(x*v,(0,0),s);w=cv2.GaussianBlur(v,(0,0),s)+1e-4;return np.where(v>0,n/w,0)
lum=a@np.array([.35,.5,.15],np.float32);lum=f(lum,2.6);B=f(b,3.0)
lum=np.minimum(lum,2.2);tint=np.array([1.62,.96,.42],np.float32)
rgb=lum[...,None]*tint
Ka=float(np.percentile(rgb.max(2),99.6));q=json.load(open('/home/claude/game_sorciere/v2/a/quay.json'));q['ga']=Ka;q['a']=K['a'];q['b']=K['b'];print(Ka,K)
A=np.clip(rgb/Ka,0,1)**.5;Bq=np.clip(B/K['b'],0,1)**.5
rng=np.random.default_rng(1);im=np.dstack([A[:,:,::-1],Bq])*255+rng.random((768,3072,4))-.5;im=np.clip(im,0,255).astype(np.uint8)[::-1]
cv2.imwrite('/home/claude/game_sorciere/v2/a/lm_quay.webp',im,[cv2.IMWRITE_WEBP_QUALITY,96]);json.dump(q,open('/home/claude/game_sorciere/v2/a/quay.json','w'));cv2.imwrite('/home/claude/work/zz.jpg',cv2.resize(im[:,:,:3],(1536,384)))
