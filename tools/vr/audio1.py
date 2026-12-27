import numpy as np,wave
sr=48000;N=sr*60;rng=np.random.default_rng(3);t=np.arange(N)/sr
def noise(shape):
    f=np.fft.rfftfreq(N,1/sr);X=np.fft.rfft(rng.standard_normal(N))*shape(f);y=np.fft.irfft(X,N);return y/np.std(y)
band=lambda lo,hi,p:(lambda f:np.where(f>lo,1/np.maximum(f,1)**p,0)*np.exp(-(f/hi)**2))
slow=lambda s:np.interp(t,np.arange(0,62,s),rng.uniform(.45,1,len(np.arange(0,62,s))))
L=np.zeros(N);Rr=np.zeros(N)
near=np.interp(t,[0,34,46,60],[1,1,.45,.4])     # 小溪到湖面, 水聲變輕
for ch in (L,Rr):
    ch+=.030*noise(band(60,700,.8))*slow(4)                    # 風
    ch+=.022*noise(band(350,3800,.45))*slow(.37)*near          # 水流
def add(s,t0,pan,g):
    i=int(t0*sr);n=min(len(s),N-i)
    if n<=0:return
    s=s[:n]*g;L[i:i+n]+=s*np.cos(pan*np.pi/2);d=int(abs(pan-.5)*40);Rr[i:i+n]+=np.roll(s,d)*np.sin(pan*np.pi/2)
# 水泡聲
for _ in range(520):
    t0=rng.uniform(0,59);d=rng.uniform(.03,.09);x=np.arange(int(d*sr))/sr;f0=rng.uniform(350,1300)
    add(np.sin(2*np.pi*(f0*x+f0*2.2*x*x))*np.exp(-x*55)*np.minimum(1,x*900),t0,rng.random(),rng.uniform(.01,.035)*np.interp(t0,[34,46],[1,.4]))
# 鳥鳴: 四種
def chirp(fs,d):
    x=np.linspace(0,1,int(d*sr));f=np.interp(x,np.linspace(0,1,len(fs)),fs);p=2*np.pi*np.cumsum(f)/sr;return (np.sin(p)+.12*np.sin(2*p))*np.sin(np.pi*x)**1.3
def song(k,b):
    o=[]
    if k==0:
        for i in range(rng.integers(3,6)):o+=[chirp([b*1.25,b,b*1.1],.11),np.zeros(int(.07*sr))]
    elif k==1:
        for i in range(rng.integers(6,12)):o+=[chirp([b,b*1.35,b*.95],.05),np.zeros(int(.03*sr))]
    elif k==2:o=[chirp([b,b*1.02,b],.35),np.zeros(int(.1*sr)),chirp([b*.8,b*.78],.5)]
    else:
        for i in range(5):o+=[chirp(b*rng.uniform(.75,1.3,4),.14),np.zeros(int(.04*sr))]
    return np.concatenate(o)
birds=[(0,3900,.2),(1,4700,.8),(2,2500,.65),(3,3200,.35)]
t0=1.5
while t0<57:
    k,b,p=birds[rng.integers(4)];s=song(k,b*rng.uniform(.96,1.04));g=rng.uniform(.02,.075)*np.interp(t0,[36,48],[1,.55])
    e=s
    add(e,t0,p,g)
    for j in range(1,7):add(e,t0+j*.083+rng.uniform(0,.03),rng.random(),g*.22*.68**j)   # 山谷回音
    t0+=rng.uniform(.7,2.6)
env=np.clip(t/2.5,0,1)*np.clip((60-t)/3,0,1);y=np.stack([L,Rr],1)*env[:,None];y*=.6/np.abs(y).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32767).astype('<i2').tobytes())
