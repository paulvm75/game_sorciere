import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=44100;D=16;X=2;n=int(sr*(D+X));rng=np.random.default_rng(7)
def bp(x,a,b,o=2):
    return sosfilt(butter(o,[a,b],'bandpass',fs=sr,output='sos'),x)
def slow(f,lo,hi):
    m=int((D+X)*f)+4;p=rng.uniform(lo,hi,m);t=np.linspace(0,m-1,n);return np.interp(t,np.arange(m),p)
out=[]
for c in range(2):
    w=rng.normal(size=n)
    a=bp(w,900,7500)*.20*slow(.7,.8,1.15)            # sheet of rain
    a+=bp(rng.normal(size=n),180,700)*.16*slow(.4,.7,1.2)  # body, on the river
    a+=bp(rng.normal(size=n),4000,12000)*.05*slow(1.2,.6,1.3)
    # single drops on stone, zinc, leaves
    d=np.zeros(n)
    for _ in range(5200):
        i=rng.integers(0,n-3000);f=rng.uniform(1400,6500);L=int(rng.uniform(80,420));t=np.arange(L)/sr
        g=rng.pareto(2.6)*.05
        d[i:i+L]+=g*np.sin(2*np.pi*f*t*(1-.15*t/t[-1]))*np.exp(-t/(L/sr/5))
    for _ in range(170): # heavy ones from the gutters
        i=rng.integers(0,n-6000);f=rng.uniform(420,1100);L=int(rng.uniform(900,2600));t=np.arange(L)/sr
        d[i:i+L]+=rng.uniform(.03,.10)*np.sin(2*np.pi*f*t*(1+2.2*t))*np.exp(-t/(L/sr/4))
    out.append(a+np.clip(d,-.6,.6)*.55)
y=np.stack(out,1);x=int(sr*X);k=np.linspace(0,1,x)[:,None]
y[:x]=y[:x]*np.sqrt(k)+y[-x:]*np.sqrt(1-k);y=y[:-x];y=y/np.abs(y).max()*.85
wavfile.write('rain.wav',sr,(y*32767).astype(np.int16))
