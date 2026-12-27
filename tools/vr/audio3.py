import numpy as np,wave
sr=44100;DUR=300;N=sr*DUR;rng=np.random.default_rng(9);mrng=np.random.default_rng(21);t=np.arange(N)/sr
K=lambda *k:np.interp(t,[a for a,b in k],[b for a,b in k])
def noise(lo,hi,p,seg=N):
    f=np.fft.rfftfreq(seg,1/sr);X=np.fft.rfft(rng.standard_normal(seg));y=np.fft.irfft(X*np.where(f>lo,1/np.maximum(f,1)**p,0)*np.exp(-(f/hi)**2),seg);return y/np.std(y)
def two(*a):return np.stack([noise(*a),noise(*a)],1)
def mono(*a,w=.35):
    m=noise(*a)[:,None];return m*(1-w)+two(*a)*w
o=np.zeros((N,2))
rpm=K((0,.6),(42,.62),(48,1.25),(118,1.25),(130,1.12),(180,1.06),(215,.92),(300,.88));ab=K((46.8,0),(47.5,1),(118,1),(128,0))
fl=K((0,0),(65,0),(67.5,.35),(95,.55),(125,.75),(180,.8),(200,.62),(300,.55))
# 使用者指定: 航艦上只留引擎聲和其他飛機的作業聲. 沒有海風, 浪聲, 雨聲, 呼吸聲
o+=mono(25,190,.55)*(.050*rpm**2+.105*ab)[:,None]                 # 低頻轟鳴
o+=mono(120,1500,.75)*(.022*rpm+.050*ab)[:,None]
roar=K((0,0),(44,0),(48.5,1),(118,1),(130,.72),(182,.60),(200,.38),(300,.32))
o+=mono(38,340,.62)*(.075*roar)[:,None]+mono(300,2200,.9)*(.020*roar)[:,None]   # 持續引擎轟鳴
cr=np.abs(noise(2,14,.2));o+=mono(60,700,.6)*(ab*.035*np.clip(cr-1,0,2))[:,None]   # 後燃器劈啪
ph=2*np.pi*np.cumsum(2300*rpm**.8+9*np.sin(2*np.pi*.31*t))/sr
o+=((np.sin(ph)+.5*np.sin(ph*1.503)+.25*np.sin(ph*2.01))*(.0065*K((0,1),(47,1),(49,.45),(130,.5),(300,.35))))[:,None]
o+=two(250,2600,.55)*(fl*.026)[:,None]                               # 氣流
def add(s,t0,g,pan=.5):
    i=int(t0*sr);n=min(len(s),N-i)
    if n>0 and i>=0:o[i:i+n,0]+=s[:n]*g*np.cos(pan*np.pi/2)*1.41;o[i:i+n,1]+=s[:n]*g*np.sin(pan*np.pi/2)*1.41
# 甲板上其他飛機的作業聲: 慢車, 試車, 滑行經過, 另一架彈射. 起飛後 (65 秒起) 很快聽不到
def deck(t0,d,env,g,lo,hi,whine=0,pan=(.5,.5),p=.65):
    m=int(d*sr);x=np.arange(m)/sr;e=np.interp(x/d,[a for a,b in env],[b for a,b in env]);s=noise(lo,hi,p,m)*e
    if whine:s=s+np.sin(2*np.pi*np.cumsum(whine*(.55+.45*e**.6))/sr+.6*np.sin(2*np.pi*3.1*x))*e*.13
    i=int(t0*sr);q=np.linspace(pan[0],pan[1],m)*np.pi/2;dk=np.interp(t[i:i+m],[0,65,68],[1,1,0]);o[i:i+m,0]+=s*g*np.cos(q)*1.41*dk;o[i:i+m,1]+=s*g*np.sin(q)*1.41*dk
deck(0,70,[(0,1),(1,1)],.013,60,900,1650,(.72,.72))                                                   # 右側待命機慢車
deck(3,15,[(0,0),(.35,.9),(.5,1),(.7,.85),(1,0)],.034,45,1100,2050,(.85,.62))                           # 試車後收油門
deck(15,13,[(0,0),(.45,1),(.6,.9),(1,0)],.026,80,1700,2600,(.95,.15))                                   # 滑行經過
deck(23.5,7.5,[(0,.05),(.35,1),(.62,1),(1,.0)],.060,32,800,1500,(.70,.86));x_=np.arange(int(1.2*sr))/sr;add(np.sin(2*np.pi*(40*x_-7*x_*x_))*np.exp(-x_*4),27.3,.085,.75)   # 遠處另一架全推力彈射
deck(28.2,7,[(0,.9),(.2,.6),(1,0)],.034,40,500,0,(.80,.55))
deck(34,14,[(0,0),(.3,.7),(.8,.6),(1,0)],.022,70,1300,1900,(.30,.10))
# 擋焰板液壓, 彈射器張緊
x=np.arange(int(3.4*sr))/sr;add(np.sin(2*np.pi*(95*x+14*x*x))*np.sin(np.pi*x/3.4)**.5+.4*np.sin(2*np.pi*(190*x+28*x*x)),40.5,.022,.5)
def thud(f,d,n=.5):
    x=np.arange(int(d*sr))/sr;return np.sin(2*np.pi*(f*x+f*.5*np.exp(-x*18)/18*-1))*np.exp(-x*5/d*1.2)+n*np.convolve(rng.standard_normal(len(x)),np.ones(60)/8,'same')*np.exp(-x*14/d)
add(thud(48,.6),44,.10);add(thud(60,.4),46.2,.08)
# 彈射: 蒸氣衝擊 + 滑軌 + 行程末端
add(thud(34,1.4,.9),65.0,.42)
m=int(3.6*sr);x=np.arange(m)/sr;h=noise(400,7000,.3,m)*np.interp(x,[0,.05,2.4,2.7,3.6],[0,.8,1,.4,0]);add(h,64.95,.085)
rat=noise(40,500,.4,m)*(.6+.4*np.sign(np.sin(2*np.pi*np.cumsum(6+22*np.clip(x/2.5,0,1))/sr)))*np.interp(x,[0,.05,2.45,2.55,3.6],[0,1,1,0,0]);add(rat,65,.10)
add(thud(42,.9,1.0),67.45,.36);add(thud(70,.5),74.3,.05);add(thud(58,.6,.7),78.8,.11);add(thud(80,.3),84,.05)
# 亂流
o+=mono(12,60,.3)*(K((122,0),(130,1),(172,1),(182,0))*np.abs(np.interp(t,np.arange(0,301,.4),rng.standard_normal(753)))*.028)[:,None]
o*=(1-.42*np.clip((K((178,0),(192,1)))[:,None],0,1))              # 出雲後艙內變安靜
# 原創配樂: 出雲後展開
mu=np.zeros((N,2));bpm=66;beat=60/bpm
def pad(f,t0,d,g,pan):
    n=int(d*sr);x=np.arange(n)/sr;e=np.clip(x/2.2,0,1)*np.clip((d-x)/2.6,0,1);s=sum(np.sin(2*np.pi*f*k*(1+dt)*x+k*pan*5)/k**1.7 for k in range(1,7) for dt in(-.0018,.0021))*e;i=int(t0*sr);n=min(n,N-i)
    if n>0:mu[i:i+n,0]+=s[:n]*g*np.cos(pan*np.pi/2);mu[i:i+n,1]+=s[:n]*g*np.sin(pan*np.pi/2)
def bell(f,t0,g,pan):
    n=int(3.2*sr);x=np.arange(n)/sr;s=(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)*np.exp(-x*3)+.12*np.sin(6.01*np.pi*f*x)*np.exp(-x*6))*np.exp(-x*1.5)*np.clip(x/.012,0,1)
    for k in range(4):
        i=int((t0+k*beat*.75)*sr);m=min(n,N-i)
        if m>0:q=pan if k%2==0 else 1-pan;mu[i:i+m,0]+=s[:m]*g*.42**k*np.cos(q*np.pi/2);mu[i:i+m,1]+=s[:m]*g*.42**k*np.sin(q*np.pi/2)
hz=lambda m:440*2**((m-69)/12);bar=beat*8
prog=[(38,57,62,66,69),(43,55,59,62,66),(45,57,61,64,69),(47,54,59,62,66),(43,55,59,62,71),(38,57,62,66,74)]
mel=[(74,0),(78,1.5),(81,3),(78,5),(76,6)],[(74,0),(79,2),(78,4),(74,6)],[(76,0),(81,2),(85,3.5),(81,5)],[(78,0),(74,2),(71,4),(74,6)],[(79,0),(83,2),(81,4),(78,6)],[(81,0),(78,2),(74,4)]
b0=179.6;i=0
while b0+i*bar<292:
    c=prog[i%6];T1=b0+i*bar
    for q,m_ in enumerate(c):pad(hz(m_),T1,bar+2.4,.020 if q else .040,.15+.17*q)
    if i>=1:
        for m_,bt in mel[(i-1)%6]:bell(hz(m_),T1+bt*beat,.030,.3+.4*rng.random())
    if i>=3:
        for bt in range(16):bell(hz(c[1+bt%4]+12),T1+bt*beat/2,.007,bt%2*.6+.2)
    i+=1
pad(hz(38),125,56,.018,.5);pad(hz(45),150,31,.016,.4)
mu*=K((0,1),(286,1),(299,0))[:,None]
o=o+mu*1.0
o*=(np.clip(t/2.5,0,1)*np.clip((DUR-t)/6,0,1))[:,None]
o=np.tanh(o*1.5)/1.0;o*=.86/np.abs(o).max()
w=wave.open('a3.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype('<i2').tobytes())
for a,b in((5,35),(48,60),(65,68),(90,110),(140,170),(200,280)):print(a,b,'rms %.3f'%np.sqrt((o[a*sr:b*sr]**2).mean()))
