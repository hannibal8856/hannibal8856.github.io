# 毛毛蟲的旅程: 原創配樂與音效, 120 秒, 全部用程式合成
import numpy as np, wave
from scipy.signal import fftconvolve, butter, sosfilt
SR=44100;D=120;N=SR*D;rng=np.random.default_rng(6);dry=np.zeros((N+SR*8,2));fx=np.zeros((N+SR*8,2))
def put(b,t,s,pan=0,v=1):
    i=int(t*SR);j=max(0,-i);i=max(0,i);n=min(len(b)-i,len(s)-j);b[i:i+n,0]+=s[j:j+n]*v*np.cos((pan+1)*np.pi/4);b[i:i+n,1]+=s[j:j+n]*v*np.sin((pan+1)*np.pi/4)
F=lambda m:440*2**((m-69)/12)
def piano(m,t,v,pan=0,d=3):
    f=F(m);x=np.arange(int(d*SR))/SR;s=sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*x+k)*np.exp(-x*(.9+.55*k)*(f/260)**.35)/k**1.25 for k in range(1,9) if f*k<9000);put(dry,t,s*np.minimum(1,x/.004)*np.minimum(1,(d-x)/.1),pan,v)
def bell(m,t,v,pan=0):
    f=F(m);x=np.arange(int(2.6*SR))/SR;put(dry,t,(np.sin(2*np.pi*f*x)*np.exp(-x*2)+.35*np.sin(2*np.pi*f*3.01*x)*np.exp(-x*5)+.15*np.sin(2*np.pi*f*5.4*x)*np.exp(-x*9))*np.minimum(1,x/.002),pan,v)
def pizz(m,t,v,pan=0):
    f=F(m);x=np.arange(int(.7*SR))/SR;put(dry,t,sum(np.sin(2*np.pi*f*k*x)*np.exp(-x*(7+2.5*k))/k**1.1 for k in range(1,8))*np.minimum(1,x/.003),pan,v)
def pad(m,t,d,v,pan=0,a=.6,r=1.0,br=5,vib=.004):
    f=F(m);n=int((d+r)*SR);x=np.arange(n)/SR;s=np.zeros(n)
    for j,q in enumerate((-.0032,0,.0029)):
        ph=2*np.pi*(f*(1+q)*x+f*vib/(2*np.pi*5)*np.sin(2*np.pi*(4.9+.3*j)*x+j*2)*np.minimum(1,x))+rng.random()*6
        for k in range(1,14):
            if f*k<9000:s+=np.sin(k*ph)/k/(1+(k/br)**3)
    put(dry,t,s*np.minimum(1,x/a)**1.3*np.where(x>d,np.clip((d+r-x)/r,0,1)**1.7,1)/3,pan,v)
def flute(m,t,d,v,pan=0):
    f=F(m);n=int((d+.25)*SR);x=np.arange(n)/SR;ph=2*np.pi*f*x+.03*f/5/6*np.sin(2*np.pi*5.2*x)*np.minimum(1,x*1.5)
    nz=sosfilt(butter(2,[f*.9,f*2.2],'band',fs=SR,output='sos'),rng.standard_normal(n))*.05
    put(dry,t,(np.sin(ph)+.28*np.sin(2*ph)+.08*np.sin(3*ph)+nz)*np.minimum(1,x/.06)*np.clip((d+.25-x)/.25,0,1),pan,v)
bp=lambda x,lo,hi,o=2:sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x,axis=0)
ch={'G':(43,[59,62,67]),'Em':(40,[59,64,67]),'C':(36,[60,64,67]),'D':(38,[57,62,66]),'Am':(45,[60,64,69]),'Bm':(47,[59,62,66]),'D7':(38,[60,62,66]),'Cm':(36,[60,63,67]),'B':(47,[59,63,66]),'F':(41,[60,65,69]),'A':(45,[61,64,69]),'Gs':(43,[60,62,67])}
P=('Em C G D Em C Am '                     # 0 夜晚來訪
   'G Em C D G Bm C '                       # 14 早晨
   'G D Em C Am D '                         # 28 飼養箱
   'G C G Em C D C '                        # 40 餵食
   'Am Em F Em B G C D Em '                 # 54 逃走, 回頭
   'C G Am Em F C D '                       # 72 結蛹
   'Em C G D C D D7 '                       # 86 羽化
   'G D Em Bm C D G C D7 G').split()   # 100 飛舞  (每和弦 2 秒)
assert len(P)==60
sec=lambda t:next(i for i,(a,b) in enumerate([(0,14),(14,28),(28,40),(40,54),(54,64),(64,72),(72,86),(86,100),(100,111),(111,115),(115,121)]) if a<=t<b)
for i,c in enumerate(P):
    t=i*2.0;b,q=ch[c];s=sec(t);u=t/120
    if s==0:
        for j,m in enumerate([b+12,q[0],q[1],q[2],q[1]+12,q[2],q[1],q[0]]):piano(m,t+j*.25+rng.normal(0,.006),.055+.03*(j==0),-.3+j*.08)
        pad(b+12,t,2,.028,.1,a=.9)
    elif s in(1,3):
        for j in range(4):pizz((b if j%2==0 else b+7)+12 if j%2==0 else q[(j//2)%3],t+j*.5,.13,-.2)
        for j,m in enumerate([q[0],q[1],q[2],q[0]+12]):piano(m+(12 if s==3 else 0),t+j*.5+.25,.05,.25)
        for j,m in enumerate(q):pad(m,t,2,.018,-.5+.5*j,a=.7)
    elif s==2:
        for j in range(8):pizz([b+12,q[1],q[2],q[1]][j%4],t+j*.25,.10 if j%2==0 else .07,-.3+.1*j)
        for j,m in enumerate(q):pad(m+12,t,2,.014,-.5+.5*j)
    elif s==4:
        pizz(b,t,.16);pizz(b+12,t+.75,.09,.3);pizz(q[1],t+1.0,.07,-.3);pizz(b+7,t+1.5,.10)
        for m in(q[0]-12,q[1]-12):pad(m,t,2,.034,-.4,a=1,br=3)
        for j in range(16):pad(q[2],t+j*.125,.05,.010,.4,a=.02,r=.06,br=7)
    elif s==5:
        for j,m in enumerate([q[0],q[1],q[2],q[1]+12]):bell(m+12,t+j*.5,.05,-.3+.2*j)
        for j,m in enumerate(q):pad(m,t,2,.026,-.5+.5*j,a=.9)
        pad(b,t,2,.03,0,a=.9)
    elif s==6:
        k=1+(t-72)/14
        for j,m in enumerate([b+12,q[0],q[2],q[1]+12,q[2]+12,q[1]+12,q[2],q[0]]):piano(m,t+j*.25,.045*k,-.3+j*.09)
        for j,m in enumerate(q):pad(m,t,2,.022*k,-.6+.6*j)
        pad(b,t,2,.035*k,0)
    elif s==7:
        k=.6+1.3*((t-86)/14)**1.3
        for j,m in enumerate([q[0],q[1],q[2],q[0]+12]*2):bell(m+12,t+j*.25,.024*k,.5-.12*j)
        for j,m in enumerate(q+[q[0]+12]):pad(m,t,2,.036*k,-.6+.4*j,br=5+4*k)
        pad(b,t,2,.055*k,0,br=4);pad(b+12,t,2,.035*k,.1)
    elif s==8:
        for j,m in enumerate(q+[q[1]+12,q[2]+12]):pad(m,t,2,.050,-.7+.35*j,a=.25,br=9)
        pad(b,t,2,.085,0,a=.2);pad(b-12 if b>40 else b,t,2,.05,0,a=.2,br=3)
        for j,m in enumerate([b+12,q[0],q[1],q[2],q[0]+12,q[1]+12,q[2]+12,q[1]+12]):piano(m+12 if j>2 else m,t+j*.25,.07,-.5+.14*j)
        for r in range(2):
            x=np.arange(int(1.3*SR))/SR;put(dry,t+r,np.sin(2*np.pi*F(b)*x+.5*np.exp(-x*30))*np.exp(-x*3.2),0,.16 if r==0 else .08)
    elif s==9:
        for j,m in enumerate([q[0],q[1],q[2],q[1]+12]):bell(m+12,t+j*.5,.06,-.3+.2*j)
        for j,m in enumerate(q):pad(m,t,2,.026,-.5+.5*j)
    else:
        for j,m in enumerate(q+[q[1]+12]):pad(m,t,2 if t<118 else 1.4,.042,-.6+.4*j,a=.35,br=7)
        pad(b,t,1.9,.07,0,a=.3)
        for j,m in enumerate([q[0],q[1],q[2],q[0]+12,q[1]+12,q[2]+12]):bell(m+12,t+j*.22,.035,-.5+.2*j)
def mel(t,seq,f):
    for m,d in seq:
        if m:f(m,t,d)
        t+=d
# 主題 (原創): 毛毛蟲動機 G-A-B-D
fl=lambda v,p=.2,o=0:(lambda m,t,d:flute(m+o,t,d*.94,v,p))
st=lambda v,p=0,o=0:(lambda m,t,d:pad(m+o,t,d*.95,v,p,a=.09,r=.35,br=8,vib=.006))
bl=lambda v,p=0,o=0:(lambda m,t,d:bell(m+o,t,v,p))
A=[(67,.5),(69,.5),(71,.5),(74,.5),(76,1),(74,1),(72,.5),(71,.5),(69,.5),(67,.5),(69,1.5),(0,.5)]
mel(4,[(71,1),(74,1),(69,1.5),(66,.5),(67,1.5),(71,.5),(72,1),(71,1)],fl(.045,.3))
mel(14,A+[(67,.5),(69,.5),(71,.5),(74,.5),(78,1),(74,1)],fl(.075))
mel(28,[(74,.5),(71,.25),(74,.25),(79,1),(78,.5),(74,.25),(78,.25),(81,1),(79,.5),(76,.25),(79,.25),(83,1),(84,.5),(83,.5),(79,1),(76,.5),(72,.5),(76,1),(74,2)],bl(.075,.2))
mel(42,[(72,.5),(76,.5),(79,1)]+A+[(76,.5),(79,.5),(76,1)],fl(.07))
mel(64,[(79,1),(83,1),(84,1),(79,1),(78,1),(74,1)],bl(.10))
mel(74,[(71,1),(74,1),(72,1),(76,1),(79,2),(77,1),(81,1),(79,1),(84,1),(81,1),(78,1)],fl(.055,-.2))
mel(90,[(71,1),(74,1),(78,1),(81,1),(79,1),(84,1),(81,1),(86,.5)],st(.05))
Tm=[(79,.5),(81,.5),(83,.5),(86,.5),(81,1),(78,1),(79,.5),(83,.5),(88,1),(86,1),(83,1),(84,.5),(83,.5),(81,.5),(79,.5),(81,1.0),(78,.5)]
mel(100,Tm,st(.095,.1));mel(100,Tm,fl(.05,-.3));mel(100,Tm,st(.05,-.2,-12))
mel(111.5,[(67,.5),(69,.5),(71,.5),(74,1.0)],bl(.12));mel(115,[(79,.5),(81,.5),(83,.5),(86,.5),(90,1),(91,2)],st(.055,.2));mel(115,[(79,.5),(81,.5),(83,.5),(86,.5),(90,1),(91,2)],bl(.06))
def swell(t,d,v):
    n=int(d*SR);x=np.arange(n)/SR/d;s=bp(rng.standard_normal((n+SR*2,2)),3500,13000);e=np.concatenate([x**3,np.exp(-np.arange(SR*2)/SR*2.6)]);i=int(t*SR);dry[i:i+len(e)]+=s*e[:,None]*v
swell(97.4,2.6,.10);swell(113.4,1.2,.03)
# ---- 音效 ----
env=lambda t0,t1,f=.8:np.clip(np.minimum((np.arange(N)/SR-t0)/f,(t1-np.arange(N)/SR)/f),0,1)
tt=np.arange(N)/SR
def crick(f,rate,ph,pan,E,v):
    c=(np.sin(2*np.pi*f*tt)*(.5+.5*np.sin(2*np.pi*62*tt))*np.clip(np.sin(2*np.pi*rate*tt+ph),0,1)**.6)*(np.sin(2*np.pi*rate/5*tt+ph)>-.35)*E*v
    fx[:N,0]+=c*np.cos((pan+1)*np.pi/4);fx[:N,1]+=c*np.sin((pan+1)*np.pi/4)
NT=env(0,14)+.4*env(54,64)+.9*env(64,72)
crick(4300,3.1,0,-.7,NT,.022);crick(4750,2.6,1.7,.6,NT,.017);crick(3900,3.7,3,.1,NT,.010)
def bird(t,f,n,pan,v):
    for i in range(n):
        d=rng.uniform(.06,.13);x=np.arange(int(d*SR))/SR;g=f*rng.uniform(.85,1.2)*(1+rng.uniform(-.25,.3)*x/d);put(fx,t+i*rng.uniform(.12,.17),np.sin(2*np.pi*np.cumsum(g)/SR)*np.sin(np.pi*x/d)**1.2,pan,v)
for a,b,v in[(14.5,27,.035),(29,39,.014),(41,53,.012),(73,80,.03),(87,99,.035),(100,118,.035)]:
    t=a
    while t<b:bird(t,rng.uniform(2400,4600),rng.integers(2,7),rng.uniform(-.9,.9),v*rng.uniform(.4,1));t+=rng.uniform(.7,2)
w=bp(rng.standard_normal((N,2)),150,900);E=.05*env(0,14)+.05*env(72,86)+.045*env(86,120.5,1.2)+.03*env(64,72);fx[:N]+=w*(E*(.7+.3*np.sin(tt*.8)))[:,None]
r=bp(rng.standard_normal((N,2)),1200,9000);fx[:N]+=r*(.085*env(82,85,.6))[:,None]
for _ in range(260):
    t=rng.uniform(82.1,84.9);x=np.arange(900)/SR;put(fx,t,np.sin(2*np.pi*rng.uniform(900,2600)*x)*np.exp(-x*280),rng.uniform(-1,1),.05)
# 吃葉子
t=45.4
while t<53.6:
    for j in range(3):
        n=int(.035*SR);x=np.arange(n)/SR;put(fx,t+j*.035+rng.uniform(0,.012),bp(rng.standard_normal(n),1500,6500)*np.exp(-x*110),.25,.30)
    t+=1/2.7
def knock(t,f,v,pan=0):
    x=np.arange(int(.25*SR))/SR;put(fx,t,(np.sin(2*np.pi*f*x)*np.exp(-x*38)+.5*np.sin(2*np.pi*f*2.7*x)*np.exp(-x*60)+.3*rng.standard_normal(len(x))*np.exp(-x*160)),pan,v)
knock(38.15,310,.20);knock(38.24,350,.11,.3);knock(59.35,420,.06,-.2);knock(59.6,460,.05,-.2);knock(63.9,380,.05)
n=int(1.0*SR);x=np.arange(n)/SR;ck=np.sign(np.sin(2*np.pi*np.cumsum(38+34*x+6*np.sin(x*23))/SR));put(fx,59.2,bp(ck,500,2600)*np.sin(np.pi*x),-.2,.030)
n=int(1.6*SR);x=np.arange(n)/SR/1.6;put(fx,21.2,bp(rng.standard_normal(n),300,3200)*np.sin(np.pi*x)**2,.2,.07)   # 掀被
for t in(88.8,89.2,89.7,90.2):                                                                                     # 蛹裂開
    x=np.arange(int(.08*SR))/SR;put(fx,t,bp(rng.standard_normal(len(x)),1800,8000)*np.exp(-x*60),0,.20)
def flaps(a,b,f,v):
    t=a
    while t<b:
        n=int(.13*SR);x=np.arange(n)/SR;put(fx,t,bp(rng.standard_normal(n),160,1400)*np.sin(np.pi*x/.13)**2,.1*np.sin(t),v);t+=1/f
flaps(98.4,100,4.4,.22);flaps(100.4,111,4.3,.10);flaps(114.7,118,5,.13)
# 殘響與輸出
n=int(2.4*SR);x=np.arange(n)/SR;ir=rng.standard_normal((n,2))*np.exp(-x*2.7)[:,None]*np.minimum(1,x/.012)[:,None];ir=bp(ir,180,6500);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(dry[:,i]+.25*fx[:,i],ir[:,i])[:len(dry)] for i in(0,1)],1)
o=(dry*.8+wet*.42+fx)[:N];o*=(np.clip(tt/1.0,0,1)*np.clip((120-tt)/1.8,0,1))[:,None]
k=np.convolve(np.abs(o).max(1),np.ones(2048)/2048,'same');print('rms by 10s',[round(float(np.sqrt((o[i*10*SR:(i+1)*10*SR]**2).mean())),4) for i in range(12)])
o=np.tanh(o/np.percentile(np.abs(o),99.95)*.95)*.86
with wave.open('a6.wav','wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((o*32767).astype('<i2').tobytes())
