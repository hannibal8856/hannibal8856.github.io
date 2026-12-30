"""賽車片 (scene9) 音軌: 引擎 (依實際車速與檔位), 對手呼嘯, 輪胎, 觀眾, 英文無線電, 原創配樂.
用法: 先跑 voice9.py 與 node check9.js tele.json (行車資料), 再 python3 audio9.py 語音資料夾 tele.json 輸出.wav"""
import sys, wave, json, numpy as np
from voice9 import LINES
VD, TJ, OUT = sys.argv[1:4]
sr=44100;DUR=120;N=sr*DUR;rng=np.random.default_rng(31);t=np.arange(N)/sr
C1,LT,OUTT,GO,C2,TF=22.6,34.5,41.3,41.5,86.,116.6
def K(*k,x=None):return np.interp(t if x is None else x,[a for a,b in k],[b for a,b in k])
def noise(lo,hi,p,n=N):
    f=np.fft.rfftfreq(n,1/sr);y=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*np.where(f>lo,1/np.maximum(f,1)**p,0)*np.exp(-(f/hi)**2),n);return y/np.std(y)
def wide(*a,w=.35):
    m=noise(*a)[:,None];return m*(1-w)+np.stack([noise(*a),noise(*a)],1)*w
def band(s,lo,hi):
    n=len(s);f=np.fft.rfftfreq(n,1/sr);return np.fft.irfft(np.fft.rfft(s)/(1+(lo/np.maximum(f,1))**6)/(1+(f/hi)**6),n)
fx=np.zeros((N,2));mu=np.zeros((N,2));vo=np.zeros((N,2))
def add(b,s,t0,g,pan=.5):
    i=int(t0*sr);n=min(len(s),N-i);pan=np.broadcast_to(pan,len(s))[:n]
    if n>0:b[i:i+n,0]+=s[:n]*g*np.cos(pan*np.pi/2)*1.41;b[i:i+n,1]+=s[:n]*g*np.sin(pan*np.pi/2)*1.41
X=lambda d:np.arange(int(d*sr))/sr
# ---- 行車資料 ----
D=json.load(open(TJ));F=len(D);tf=np.arange(F)/30;seg=lambda x:0 if x<C1 else 1 if x<C2 else 2
def speed(i):
    v=np.zeros(F)
    for k in range(1,F):
        a,b=D[k-1][i],D[k][i]
        if a and b and seg(tf[k-1])==seg(tf[k]):v[k]=np.hypot(b[0]-a[0],b[1]-a[1])*30
        else:v[k]=np.nan
    m=np.isnan(v);idx=np.arange(F);n=np.flatnonzero(~m);v[m]=v[n[np.clip(np.searchsorted(n,idx[m]),0,len(n)-1)]];return v
GR=np.array([0,75,115,155,195,235,275,310,400.])
def engine(v,own):
    """回傳引擎聲與油門. 點火頻率 = 轉速/60*3 (V6 四行程)"""
    k=v*3.6;g=np.clip(np.searchsorted(GR,k),1,8);top=GR[g]*np.where(g==8,.90,1)
    r=np.clip(11800*k/top,5200,11900);a=np.gradient(np.convolve(np.pad(v,3,'edge'),np.ones(7)/7,'valid'))*30;th=np.clip((a+1.5)/3.5,0,1);th=np.where(v>82,np.maximum(th,.9),th)
    R=np.interp(t,tf,r);TH=np.interp(t,tf,th);G=g
    cut=np.ones(N);up=[]
    for i in np.flatnonzero(np.diff(G)!=0):
        if seg(tf[i])!=seg(tf[i+1]):continue
        j=int(tf[i]*sr);n=int((.05 if G[i+1]>G[i] else .08)*sr);cut[j:j+n]*=.25 if G[i+1]>G[i] else 1;up.append((tf[i],G[i+1]-G[i]))
    if own:
        s=(t>C1)&(t<GO+.02);R=np.where(s,np.interp(t,[C1,LT+2.3,LT+3.2,OUTT-.6,OUTT,GO],[4300,4300,8200,10600,10900,11300])+260*np.sin(2*np.pi*4.3*t)*np.clip(t-LT-2.5,0,1),R);TH=np.where(s,np.interp(t,[LT+2.3,LT+3.2,OUTT],[.16,.55,.8]),TH)
        m=(t>=GO)&(t<GO+1.5);R=np.where(m,np.maximum(R,np.interp(t,[GO,GO+.25,GO+1.5],[11300,8800,10600])),R)
    q=int(.022*sr);sm=lambda s:np.convolve(np.pad(s,(q//2,q-q//2-1),'edge'),np.ones(q)/q,'valid') if 0 else (lambda c:(c[q:]-c[:-q])/q)(np.cumsum(np.concatenate([[0]*1,np.pad(s,(q//2,q-q//2-1),'edge')])))
    R=sm(R);TH=sm(TH*cut);return R,TH,up
def synth(R,TH,det=1.):
    R=R*det*(1+.004*noise(.5,14,.3));p=2*np.pi*np.cumsum(R/60)/sr+.10*noise(20,260,.4);s=np.zeros(N)
    for o,w in((.5,.34),(1,.30),(1.5,.85),(2,.24),(2.5,.16),(3,.92),(3.5,.14),(4.5,.62),(6,.55),(7.5,.30),(9,.30),(10.5,.14),(12,.16),(15,.07)):s+=w*np.sin(p*o+o*1.7)*(1 if o<=3 else .35+.65*TH)
    s=np.tanh(s*(.7+1.1*TH));b=noise(200,5200,.35)*(.5+.5*np.sin(p*3))**2;return s*(.34+.66*TH)+b*(.10+.24*TH)
v0=speed(0);R,TH,up=engine(v0,True);e=synth(R,TH);e=band(e,75,6200)
fx+=np.stack([e,np.roll(e,17)],1)*.105
fx+=(np.sin(2*np.pi*np.cumsum(R*.62)/sr)*(.0035*TH+.0012))[:,None]                      # 渦輪高音
for u,d in up:
    if d<0:x=X(.10);add(fx,band(rng.standard_normal(len(x)),90,1600)*np.exp(-x*45),u,.085)   # 降檔回火
    else:x=X(.05);add(fx,band(rng.standard_normal(len(x)),60,700)*np.exp(-x*80),u,.060)
V=np.interp(t,tf,v0);fx+=wide(140,2400,.6)*(.040*(V/90)**2)[:,None]+wide(18,120,.6)*(.034*(V/90))[:,None]
# 輪胎: 起跑空轉, 重煞, 髮夾彎
acc=np.interp(t,tf,np.gradient(np.convolve(np.pad(v0,3,'edge'),np.ones(7)/7,'valid'))*30)
y=np.unwrap([d[0][2] for d in D]);lat=np.abs(np.gradient(y)*30*v0);lat[np.abs(tf-C1)<.1]=0;lat[np.abs(tf-C2)<.1]=0;lat=np.interp(t,tf,np.clip(lat,0,45))
sq=band(np.sin(2*np.pi*np.cumsum(980+60*noise(1,20,.3))/sr)*.6+noise(700,2600,.2)*.6,600,2800)
fx+=(sq*(.026*np.clip((-acc-24)/16,0,1)*(V>12)+.012*np.clip((lat-19)/12,0,1)+.05*np.interp(t,[GO,GO+.05,GO+.9,GO+1.3],[0,1,.6,0])))[:,None]
# ---- 對手: 距離, 方位與都卜勒 ----
for i in range(1,len(D[0])):
    if not D[1500][i]:continue
    d=np.full(F,999.);b=np.zeros(F)
    for k in range(F):
        if D[k][i]:
            dx,dz=D[k][i][0]-D[k][0][0],D[k][i][1]-D[k][0][1];yy=D[k][0][2];d[k]=np.hypot(dx,dz);b[k]=(dx*np.cos(yy)-dz*np.sin(yy))/max(d[k],1)
    if i>7:continue
    vi=speed(i);Ri,Ti,_=engine(vi,False);s_=np.interp(t,tf,vi)<.5;Ri=np.where(s_,np.interp(t,[LT+2+i*.11,LT+3.4,OUTT],[4500,8000,10500])+300*np.sin(2*np.pi*(3+i*.37)*t),Ri);Ti=np.where(s_,np.interp(t,[LT+2,LT+3.4],[.15,.6]),Ti)
    rate=np.gradient(d)*30;rate[np.abs(rate)>60]=0;dop=343/(343+np.interp(t,tf,np.convolve(rate,np.ones(5)/5,'same')))
    s=band(synth(Ri,Ti,(1+.013*((i*7)%5-2))*dop),90,4200);g=np.interp(t,tf,(4.5/np.maximum(d,4.5))**1.05);pan=np.interp(t,tf,.5+.42*b);add(fx,s*g,0,.105,pan)
# ---- 觀眾 ----
cr=wide(250,2600,.7,w=.6)*(.6+.4*np.abs(np.interp(t,np.arange(0,121,.5),rng.standard_normal(242))))[:,None]
fx+=cr*(K((0,0),(14,.004),(18.5,.020),(20.5,.022),(22.4,.010),(23,.026),(34,.030),(38.5,.034),(39.5,.014),(41.3,.014),(42,.050),(47,.034),(51,.008),(73,.012),(74.5,.022),(78,.006),(108,.006),(113,.026),(116.3,.050),(117,.085),(120,.075)))[:,None]
fx*=(ss:=np.where(t<C1,1-np.clip((t-C1+.6)/.6,0,1),np.where(t<C2,np.clip((t-C1)/.8,0,1)*(1-np.clip((t-C2+.5)/.5,0,1)),np.clip((t-C2)/.6,0,1))))[:,None]
fx*=(1-.45*K((114.8,0),(117.2,0),(118,1)))[:,None]
def boom(f,d,n=.6,k=5.):
    x=X(d);return np.sin(2*np.pi*(f*x+f*.6*(1-np.exp(-x*9))/9))*np.exp(-x*k/d)+n*noise(30,900,.7,len(x))*np.exp(-x*(k+1)/d)*.6
for k in np.arange(28.6,41.2,.86):add(fx,boom(46,.22,.1),k,.075+.010*max(0,k-LT));add(fx,boom(42,.2,.1),k+.24,.05+.007*max(0,k-LT))   # 心跳
# ---- 無線電 ----
duck=np.zeros(N)
for i,(t0,who,txt,sp) in enumerate(LINES):
    w=wave.open(f'{VD}/{i:02d}.wav');r=w.getframerate();s=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;s=np.interp(np.arange(int(len(s)*sr/r))*r/sr,np.arange(len(s)),s)
    s=np.concatenate([np.zeros(int(.10*sr)),s,np.zeros(int(.10*sr))]);s=band(s,330,3400);s=np.tanh(3.*s/np.abs(s).max());s=band(s,300,3800);m=len(s);x=np.arange(m)/sr;d=m/sr
    st=band(rng.standard_normal(m),700,3800);st/=st.std();e=.018+.10*np.exp(-x*32)+.12*np.exp(-np.abs(x-d+.06)*36);s=s/np.sqrt((s**2).mean())*.14+st*e;s*=np.clip(x/.004,0,1)*np.clip((d-x)/.006,0,1);add(vo,s,t0-.10,1.,.53 if who=='E' else .47)
    a=int((t0-.25)*sr);duck[a:a+m+int(.4*sr)]=1
q=int(.22*sr);c=np.cumsum(np.concatenate([np.zeros(q),duck]));duck=(c[q:]-c[:-q])/q
# ---- 原創配樂: E 小調, 每分鐘 150 拍 ----
hz=lambda m:440*2**((m-69)/12);B=60/150
def pad(m,t0,d,g,pan,at=.6,br=1.5):
    x=X(d);f=hz(m);add(mu,sum(np.sin(2*np.pi*f*k*(1+q)*x+k*pan*5)/k**br for k in range(1,8) for q in(-.002,.0023))*np.clip(x/at,0,1)*np.clip((d-x)/min(1.5,d*.4),0,1),t0,g,pan)
def pluck(m,t0,g,pan):
    x=X(.28);f=hz(m);add(mu,np.tanh(1.6*sum(np.sin(2*np.pi*f*k*x)/k*np.exp(-x*(8+3*k)) for k in range(1,10)))*np.clip(x/.003,0,1),t0,g,pan)
def lead(m,t0,d,g,pan=.5):
    x=X(d);f=hz(m)*(1+.004*np.sin(2*np.pi*5.5*x)*np.clip(x-.2,0,1));p=2*np.pi*np.cumsum(f)/sr;add(mu,np.tanh(1.8*sum(np.sin(p*k*(1+q))/k**1.3 for k in range(1,9) for q in(-.0015,.0015)))*np.clip(x/.02,0,1)*np.clip((d-x)/.12,0,1),t0,g,pan)
def tick(t0,g,pan):
    x=X(.05);add(mu,band(rng.standard_normal(len(x)),5500,13000)*np.exp(-x*90),t0,g,pan)
KD=boom(50,.32,.4,7);SN=band(noise(180,6000,.15,int(.18*sr))*np.exp(-X(.18)*22),170,7000)
prog=[(40,(59,64,67)),(36,(60,64,67)),(43,(59,62,67)),(38,(57,62,66))]
ml=[[(76,0,1.5),(79,1.5,1),(78,2.5,1.5),(76,4,3)],[(76,0,1.5),(74,1.5,1),(72,2.5,1.5),(71,4,3)],[(74,0,1.5),(79,1.5,1),(83,2.5,1.5),(79,4,3)],[(78,0,1.5),(81,1.5,1),(78,2.5,1.5),(74,4,3)]]
def run(a,b,lv,kit=1,mel=False,up=0):
    i=0
    while a+i*4*B<b-.1:
        r,c=prog[(i//2)%4];u=a+i*4*B
        for q in range(8):
            if u+q*B/2<b:pluck(r+up+(12 if q in(3,6) else 0),u+q*B/2,.070*lv,.40+.2*(q%2))
        if kit:
            for q in((0,1,2,3) if kit>1 else (0,2)):u+q*B<b and add(mu,KD,u+q*B,.14*lv)
            for q in(1,3):u+q*B<b and add(mu,SN,u+q*B,.055*lv,.55)
            for q in range(16 if kit>1 else 8):
                h=u+q*B*4/(16 if kit>1 else 8);h<b and tick(h,(.05 if q%4==2 else .022)*lv,.3+.4*(q%2))
        if i%2==0:
            for j,m in enumerate(c):pad(m+up,u,min(8*B,b-u)+.2,.018*lv,.25+.25*j,.15,1.4)
            if mel:
                for m,q,l in ml[(i//2)%4]:u+(q+l)*B<b+.3 and lead(m+up-12,u+q*B,l*B*.95,.022*lv,.45)
        i+=1
run(.6,18.9,.85,1);add(mu,boom(40,1.6,.6),19.,.22)
for j,m in enumerate((52,59,64,67)):pad(m,19,3.6,.030,.2+.2*j,.05)
for m in(40,52,59,66):pad(m,23,12,.026,.3+.005*m,3)
for m in(41,53,60,64):pad(m,34.5,4.4,.024,.3+.005*m,2)
for i in range(5):add(mu,boom(60+4*i,.5,.3),LT+i,.13)                                       # 每亮一盞燈一聲低鼓
add(mu,boom(38,2.2,1.),GO,.30);run(44.7,71.1,.95,1);run(74.2,85.4,1.0,2,True)
run(86.6,99.4,.80,1);run(99.4,109.7,1.05,2,True);run(110.6,TF-.05,1.2,2,True,2)
add(mu,boom(38,2.4,1.),TF,.34)
for j,m in enumerate((42,54,57,62,66,69,74)):pad(m-(4 if m==42 else 0),TF,3.4,.034,.15+.11*j,.04)
for m,q,l in((74,0,.3),(74,.3,.3),(78,.6,.5),(81,1.1,2.2)):lead(m,TF+q,l,.040)
def verb(s):
    n=int(1.6*sr);r=np.stack([noise(150,6000,.3,n),noise(150,6000,.3,n)],1)*np.exp(-np.arange(n)/sr*4.2)[:,None];L=N+n;return np.fft.irfft(np.fft.rfft(s,L,0)*np.fft.rfft(r,L,0),L,0)[:N]
v=verb(mu);mu=mu+v*(.20*mu.std()/v.std())
rm=lambda s:np.sqrt((s**2).mean())
o=(fx*1.15*(1-.50*duck[:,None])+mu*.90*(1-.40*duck[:,None])+vo)*(np.clip(t/.8,0,1)*np.clip((DUR-t)/1.3,0,1))[:,None]
print('對話比背景大幾 dB:',' '.join('%.0f'%(20*np.log10(rm(vo[int(a*sr):int((a+1)*sr)])/rm((o-vo)[int(a*sr):int((a+1)*sr)]))) for a,*_ in LINES))
for a,b in((2,18),(46,70),(100,115)):print('引擎比配樂大 %.1f dB'%(20*np.log10(rm(fx[int(a*sr):int(b*sr)])*1.15/rm(mu[int(a*sr):int(b*sr)])/.90)))
o=np.tanh(o*1.5);o*=.87/np.abs(o).max()
w=wave.open(OUT,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype('<i2').tobytes())
for a,b in((1,19),(23,34),(35,39),(39.6,41.2),(41.5,45),(46,71),(75,85),(87,110),(111,116),(116.6,119)):print(a,b,'%.1f dB'%(20*np.log10(rm(o[int(a*sr):int(b*sr)]))))
