import numpy as np,wave
sr=48000;N=sr*60;rng=np.random.default_rng(3);t=np.arange(N)/sr
def noise(shape):
    f=np.fft.rfftfreq(N,1/sr);X=np.fft.rfft(rng.standard_normal(N))*shape(f);y=np.fft.irfft(X,N);return y/np.std(y)
band=lambda lo,hi,p:(lambda f:np.where(f>lo,1/np.maximum(f,1)**p,0)*np.exp(-(f/hi)**2))
slow=lambda s:np.interp(t,np.arange(0,62,s),rng.uniform(.45,1,len(np.arange(0,62,s))))
L=np.zeros(N);Rr=np.zeros(N)
sw=.75+.25*np.sin(2*np.pi*t/7.3)
for ch in (L,Rr):
    ch+=.050*noise(band(28,170,.7))*slow(5)*sw      # 水下低鳴
    ch+=.010*noise(band(200,900,.6))*slow(3)
def add(s,t0,pan,g):
    i=int(t0*sr);n=min(len(s),N-i)
    if n<=0:return
    s=s[:n]*g;L[i:i+n]+=s*np.cos(pan*np.pi/2);d=int(abs(pan-.5)*40);Rr[i:i+n]+=np.roll(s,d)*np.sin(pan*np.pi/2)

# 一串一串的氣泡, 音高往上
for t0 in np.concatenate([np.arange(1.5,58,3.1)+rng.uniform(-.9,.9,19)]):
    p=rng.random()
    for i in range(rng.integers(7,22)):
        d=rng.uniform(.05,.13);x=np.arange(int(d*sr))/sr;f0=rng.uniform(220,850)
        add(np.sin(2*np.pi*(f0*x+f0*2.6*x*x))*np.exp(-x*32)*np.minimum(1,x*500),t0+i*.075*rng.uniform(.6,1.5),np.clip(p+rng.uniform(-.15,.15),0,1),rng.uniform(.03,.09))
# 礁岩細碎的喀啦聲
for _ in range(700):
    x=np.arange(int(.006*sr))/sr;t0=rng.uniform(0,58);add(np.sin(2*np.pi*rng.uniform(2200,5200)*x)*np.exp(-x*900),t0,rng.random(),rng.uniform(.006,.022)*np.interp(t0,[44,54],[1,.2]))
# 柔和和弦
for t0,ch in zip(range(0,60,10),[(110,164.8,246.9,329.6),(98,146.8,220,293.7),(87.3,130.8,196,329.6),(98,146.8,246.9,293.7),(110,164.8,246.9,392),(87.3,130.8,220,329.6)]):
    x=np.arange(13*sr)/sr;en=np.sin(np.pi*np.clip(x/13,0,1))**1.2
    for q,f in enumerate(ch):add(sum(np.sin(2*np.pi*f*m*x+q+.6*np.sin(2*np.pi*.13*x+q))/m**2.4 for m in(1,2,3))*en,t0-.0,.2+.2*q,.021)
# 遠處鯨歌
for t0,fs,d in[(17,[210,330,290,180],3.2),(33,[160,240,390,350],2.8),(46,[230,310,250,150],3.6),(53,[180,300,340,200],3.0)]:
    x=np.linspace(0,1,int(d*sr));f=np.interp(x,np.linspace(0,1,4),fs);f=np.convolve(np.pad(f,4000,'edge'),np.ones(8001)/8001,'valid');p=2*np.pi*np.cumsum(f)/sr;s=(np.sin(p)+.3*np.sin(2*p+.5)+.1*np.sin(3*p))*np.sin(np.pi*x)**1.5
    for j in range(9):add(s,t0+j*.31,.5+.35*(-1)**j*min(1,j/3),.05*.62**j)
env=np.clip(t/2.5,0,1)*np.clip((60-t)/3,0,1);y=np.stack([L,Rr],1)*env[:,None];y*=.6/np.abs(y).max()
w=wave.open('a2.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32767).astype('<i2').tobytes())
