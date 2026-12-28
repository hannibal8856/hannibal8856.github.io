"""空戰片 (scene7) 音軌: 引擎, 雷達與鎖定音, 飛彈, 爆炸, 英文無線電對話, 原創配樂.
用法: 先跑 voice7.py, 再 python3 audio7.py 語音資料夾 輸出.wav. 時間對應 dogfight.js 的 T."""
import sys, wave, numpy as np
from voice7 import LINES
VD, OUT = sys.argv[1:3]
sr=44100;DUR=240;N=sr*DUR;rng=np.random.default_rng(29);t=np.arange(N)/sr
T=dict(lock=59.,phx=73.,miss=84.4,merge=100.,a1=191.4,a2=194.3,hit=199.5)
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
# ---- 引擎與風切 ----
ab=K((104,0),(106,1),(172,1),(176,0));rpm=K((0,.9),(100,.95),(105,1.2),(172,1.2),(178,.98),(200,1),(203,1.12),(214,.9),(240,.88))
g=K((104,0),(107,1),(127,1),(133,.35),(138,.7),(171,.7),(181,.1),(200.7,0),(202.4,.8),(206,.3),(212,0))
fx+=wide(25,190,.55)*(.046*rpm**2+.060*ab)[:,None]+wide(120,1500,.75)*(.017*rpm+.026*ab)[:,None]
ph=2*np.pi*np.cumsum(2150*rpm**.8+9*np.sin(2*np.pi*.31*t))/sr;fx+=((np.sin(ph)+.5*np.sin(ph*1.503))*.0028)[:,None]
fx+=wide(280,2600,.55)*(.010+.030*g)[:,None]
fx+=wide(12,60,.3)*(g*np.abs(np.interp(t,np.arange(0,241,.35),rng.standard_normal(689)))*.030)[:,None]
# ---- 座艙提示音 ----
def beep(f,d,s=.006):
    x=X(d);return np.sin(2*np.pi*f*x)*np.clip(x/s,0,1)*np.clip((d-x)/s,0,1)
for k in np.arange(20.2,58,2.4):add(fx,beep(1180,.07),k,.030,.55)                     # 雷達掃到目標
add(fx,beep(1500,.09),20.0,.055);add(fx,beep(1500,.09),20.16,.055)
for k in(39.2,39.45,39.7):add(fx,beep(880,.12),k,.034)                                  # IFF 詢問
for k in np.arange(T['lock'],T['lock']+1.2,.15):add(fx,beep(1750,.08),k,.050)            # 鎖定
x=X(T['phx']-T['lock']-1.6);add(fx,beep(1420,T['phx']-T['lock']-1.6)*(.6+.4*np.sign(np.sin(2*np.pi*4*x))),T['lock']+1.6,.011)
for k in(85.0,85.3,85.6):add(fx,beep(520,.2),k,.040)                                    # 落空
# 響尾蛇尋標器: 低吼, 鎖穩後變高
x=X(T['a2']-181.5);tt=x+181.5;f=np.interp(tt,[181.5,183.2,184,194.3],[330,420,760,820]);s=np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f+22*np.sin(2*np.pi*27*x))/sr))
add(fx,band(s,250,2600)*np.interp(tt,[181.5,182.2,183.6,184.2,194.1,194.3],[0,.55,.6,1,1,0]),181.5,.024)
# ---- 飛彈, 錯身, 爆炸 ----
def boom(f,d,n=.6,k=5.):
    x=X(d);return np.sin(2*np.pi*(f*x+f*.6*(1-np.exp(-x*9))/9))*np.exp(-x*k/d)+n*noise(30,900,.7,len(x))*np.exp(-x*(k+1)/d)*.6
def rocket(t0,d,g,p0,p1):
    x=X(d);e=np.clip(x/.06,0,1)*np.exp(-x*3.2/d);add(fx,noise(60,3200,.55,len(x))*e,t0,g,np.interp(x/d,[0,.4,1],[p0,p1,.5]))
add(fx,boom(52,.5),T['phx'],.20);rocket(T['phx']+.75,6.5,.150,.5,.5)
for k,p in((T['a1'],.15),(T['a2'],.85)):add(fx,boom(90,.25,1.),k,.13,p);rocket(k+.03,4.2,.150,p,.45 if p<.5 else .55)
x=X(5.0);d=np.hypot(14,205*(x-2.5));add(fx,noise(50,2600,.6,len(x))*(14/d)**.8*np.where(x>2.5,1,.5),T['merge']-2.42,.20,np.interp(x,[0,2.2,2.8,5],[.45,.05,.05,.3]))
x=X(2.2);fd=np.interp(x,[0,1,1.2,2.2],[1500,1420,760,700]);add(fx,np.sin(2*np.pi*np.cumsum(fd)/sr)*np.exp(-((x-1.1)/.35)**2),T['merge']-1.1,.028,.1)
for k in np.arange(188.6,199,.34):add(fx,band(rng.standard_normal(int(.12*sr)),500,2500)*np.exp(-X(.12)*40),k+.35,.018,.45)
h=T['hit']+.38                                                                            # 距離約 130 公尺, 聲音晚 0.38 秒到
add(fx,boom(36,3.6,1.1,4.5),h,.50,.44);add(fx,boom(62,1.2,.8),h+.05,.22,.40);x=X(6);add(fx,noise(25,320,.6,len(x))*np.exp(-x*.75)*np.clip(x/.1,0,1),h+.1,.13,.42)
x=X(4.4);d=np.hypot(48,np.interp(x,[0,1.9,4.4],[130,0,300]));add(fx,noise(35,900,.6,len(x))*(48/d)**1.3,T['hit']+.6,.19,np.interp(x,[0,1.7,3,4.4],[.4,.12,.1,.3]))
for k in(201.15,201.6,201.75,202.2):add(fx,boom(140+60*rng.random(),.16,1.2),k,.035,.2+.3*rng.random())
fx*=(1-.25*K((0,1),(100,1),(105,0),(205,0),(216,1)))[:,None]
# ---- 對話: 窄頻, 輕微失真, 前後有按鍵聲和雜訊 ----
duck=np.zeros(N)
for i,(t0,who,txt,sp) in enumerate(LINES):
    w=wave.open(f'{VD}/{i:02d}.wav');r=w.getframerate();s=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;s=np.interp(np.arange(int(len(s)*sr/r))*r/sr,np.arange(len(s)),s)
    s=np.concatenate([np.zeros(int(.10*sr)),s,np.zeros(int(.10*sr))]);s=band(s,330,3300);s=np.tanh(3.2*s/np.abs(s).max());s=band(s,300,3600);m=len(s);x=np.arange(m)/sr;d=m/sr
    st=band(rng.standard_normal(m),700,3800);st/=st.std();e=.022+.11*np.exp(-x*32)+.13*np.exp(-np.abs(x-d+.06)*36)
    s=s/np.sqrt((s**2).mean())*.13+st*e;s*=np.clip(x/.004,0,1)*np.clip((d-x)/.006,0,1);add(vo,s,t0-.10,1.75 if 199<t0<203 else 1.0,.56 if who=='R' else .46)
    a=int((t0-.25)*sr);duck[a:a+m+int(.4*sr)]=1
q=int(.22*sr);c=np.cumsum(np.concatenate([np.zeros(q),duck]));duck=(c[q:]-c[:-q])/q
# ---- 原創配樂: D 小調, 每分鐘 126 拍的低音撥奏與鼓, 結尾轉 D 大調 ----
hz=lambda m:440*2**((m-69)/12);B=60/126
def pad(m,t0,d,g,pan,at=1.2,br=1.6):
    x=X(d);f=hz(m);s=sum(np.sin(2*np.pi*f*k*(1+q)*x+k*pan*5)/k**br for k in range(1,8) for q in(-.002,.0023))*np.clip(x/at,0,1)*np.clip((d-x)/min(1.8,d*.4),0,1);add(mu,s,t0,g,pan)
def pluck(m,t0,g,pan):
    x=X(.34);f=hz(m);add(mu,sum(np.sin(2*np.pi*f*k*x)/k*np.exp(-x*(7+3.2*k)) for k in range(1,9))*np.clip(x/.003,0,1),t0,g,pan)
def horn(m,t0,d,g,pan=.5):
    x=X(d);f=hz(m)*(1+.003*np.sin(2*np.pi*5.1*x)*np.clip(x-.35,0,1));p=2*np.pi*np.cumsum(f)/sr;b=np.clip(x/.12,0,1);s=sum(np.sin(p*k)/k**(2.0-.65*b) for k in range(1,9))*np.clip(x/.05,0,1)*np.clip((d-x)/.22,0,1);add(mu,s,t0,g,pan)
def drum(t0,g,f=52,pan=.5):add(mu,boom(f,.55,.35,7),t0,g,pan)
def tick(t0,g,pan):
    x=X(.05);add(mu,band(rng.standard_normal(len(x)),5000,12000)*np.exp(-x*90),t0,g,pan)
# 0-58 巡航到接觸: 長音, 接觸後加心跳般的低鼓
for t0,c in((1,(38,57,62,65)),(10.5,(34,53,58,62)),(20,(38,57,62,64)),(29.5,(36,55,60,63)),(39,(34,53,58,62)),(48.5,(33,52,57,61))):
    for j,m in enumerate(c):pad(m,t0,11.5,.026 if j else .042,.2+.18*j,3.)
for k in np.arange(20,58,B*4):drum(k,.09);drum(k+B*.75,.05)
prog=[(38,(62,65,69)),(34,(62,65,70)),(36,(60,64,67)),(33,(61,64,69))]
def run(a,b,lv,kit,brass=False):
    i=0;bar=4*B
    while a+i*bar<b-.1:
        r,c=prog[(i//2)%4];u=a+i*bar
        for q in range(8):
            if u+q*B/2<b:pluck(r+(12 if q%8 in(3,6) else 0),u+q*B/2,.075*lv,.42+.16*(q%2))
        if kit:
            for q,gg in((0,1),(1.5,.6),(2,.8),(3.5,.5)):
                if u+q*B<b:drum(u+q*B,.15*lv*gg)
            for q in(1,3):add(mu,band(noise(180,5000,.2,int(.16*sr))*np.exp(-X(.16)*24),180,6000),u+q*B,.050*lv,.55) if u+q*B<b else None
            for q in range(16):tick(u+q*B/4,(.05 if q%4==2 else .025)*lv,.3+.4*(q%2))
        if i%2==0:
            for j,m in enumerate(c):pad(m,u,min(2*bar,b-u)+.3,.021*lv,.25+.25*j,.25,1.4)
            if brass:
                for m,q,l in([(74,0,2.5),(72,3,1),(70,4,3.5)],[(70,0,2.5),(69,3,1),(65,4,3.5)],[(67,0,2),(72,2,2),(76,4,3.5)],[(73,0,3),(69,3,1),(76,4,3.7)])[(i//2)%4]:
                    if u+(q+l)*B<b+.3:horn(m-12,u+q*B,l*B*.96,.034*lv,.42);horn(m-5-12,u+q*B,l*B*.96,.020*lv,.6)
        i+=1
run(59,72.9,.75,False);run(73.8,84.4,.95,True);drum(84.4,.25,40)
for m in(38,57,58):pad(m,85,11,.030,.3+.01*m,2.5)
run(88.5,99.7,.62,False);drum(100,.30,40);run(104,181,1.0,True,True)
for m in(33,57,61,64):pad(m,181,9.6,.026,.2+.01*m,1.5)
for k in np.arange(182,190.4,B*2):drum(k,.10)
run(191.4,199.5,1.08,True)
# 命中後: 一拍靜默, 大調主題, 慢下來到結束
b2=60/76;maj=[(38,(57,62,66,69)),(43,(55,59,62,67)),(45,(57,61,64,69)),(38,(57,62,66,74))]
mel=[[(74,0,1.5),(78,1.5,.5),(81,2,2)],[(79,0,1.5),(78,1.5,.5),(74,2,2)],[(76,0,1.5),(78,1.5,.5),(76,2,2)],[(74,0,4)]]
for i in range(8):
    u=205.6+i*4*b2;r,c=maj[i%4]
    if u>236:break
    pad(r,u,4*b2+1.2,.050,.5,.5)
    for j,m in enumerate(c):pad(m,u,4*b2+1.4,.023,.2+.2*j,.7)
    if i<7:
        for m,q,l in mel[i%4]:horn(m-(12 if i<4 else 0),u+q*b2,l*b2*.98,.040 if i<4 else .022,.46);horn(m-(24 if i<4 else 12),u+q*b2,l*b2*.98,.020,.6)
    if i<5:drum(u,.14);drum(u+2*b2,.08)
mu*=K((0,1),(230,1),(239,0))[:,None]
# 殘響
def verb(s):
    n=int(2.2*sr);r=np.stack([noise(150,5000,.3,n),noise(150,5000,.3,n)],1)*np.exp(-np.arange(n)/sr*3.2)[:,None];L=N+n;return np.fft.irfft(np.fft.rfft(s,L,0)*np.fft.rfft(r,L,0),L,0)[:N]
v=verb(mu);mu=mu+v*(.22*mu.std()/v.std())
rm=lambda s:np.sqrt((s**2).mean())
o=(fx*(1-.45*duck[:,None])+mu*.95*(1-.42*duck[:,None])+vo*1.0)*(np.clip(t/2.5,0,1)*np.clip((DUR-t)/4,0,1))[:,None]
print('對話比背景大幾 dB:',' '.join('%.0f'%(20*np.log10(rm(vo[int(a*sr):int((a+1)*sr)])/rm((o-vo)[int(a*sr):int((a+1)*sr)]))) for a,*_ in LINES))
o=np.tanh(o*1.35);o*=.87/np.abs(o).max()
w=wave.open(OUT,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype('<i2').tobytes())
for a,b in((2,19),(21,58),(60,72),(74,84),(88,99),(105,180),(182,190),(192,199),(199.7,203),(206,235)):print(a,b,'%.1f dB'%(20*np.log10(rm(o[int(a*sr):int(b*sr)]))))
