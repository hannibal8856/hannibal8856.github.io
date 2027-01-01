"""夜隼片 (scene10) 音軌: 風, 腳步, 喘息, 光索, 車流, 跑車引擎, 撞擊, 原創管弦配樂 (D 小調, 每分鐘 120 拍).
用法: node check10.js tele.json; python3 audio10.py tele.json 輸出.wav"""
import sys, wave, json, numpy as np
D=json.load(open(sys.argv[1]));OUT=sys.argv[2]
sr=44100;DUR=120;N=sr*DUR;rng=np.random.default_rng(10);t=np.arange(N)/sr;F=np.array(D['F']);tf=np.arange(len(F))/30;TJ=D['TJ'];C1,C2,TL=D['C1'],D['C2'],D['TL']
def K(*k):return np.interp(t,[a for a,b in k],[b for a,b in k])
def noise(lo,hi,p,n=N):
    f=np.fft.rfftfreq(n,1/sr);y=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*np.where(f>lo,1/np.maximum(f,1)**p,0)*np.exp(-(f/hi)**2),n);return y/np.std(y)
def wide(*a,w=.4):
    m=noise(*a)[:,None];return m*(1-w)+np.stack([noise(*a),noise(*a)],1)*w
def band(s,lo,hi):
    n=len(s);f=np.fft.rfftfreq(n,1/sr);return np.fft.irfft(np.fft.rfft(s)/(1+(lo/np.maximum(f,1))**6)/(1+(f/hi)**6),n)
def sm(s,d):
    q=max(2,int(d*sr));c=np.cumsum(np.concatenate([[0],np.pad(s,(q//2,q-q//2-1),'edge')]));return (c[q:]-c[:-q])/q
fx=np.zeros((N,2));mu=np.zeros((N,2))
def add(b,s,t0,g,pan=.5):
    i=int(t0*sr);n=min(len(s),N-i);pan=np.broadcast_to(pan,len(s))[:n]
    if n>0 and i>=0:b[i:i+n,0]+=s[:n]*g*np.cos(pan*np.pi/2)*1.41;b[i:i+n,1]+=s[:n]*g*np.sin(pan*np.pi/2)*1.41
X=lambda d:np.arange(int(d*sr))/sr
def boom(f,d,n=.6,k=5.):
    x=X(d);return np.sin(2*np.pi*(f*x+f*.6*(1-np.exp(-x*9))/9))*np.exp(-x*k/d)+n*noise(30,900,.7,len(x))*np.exp(-x*(k+1)/d)*.6
I=lambda c:np.interp(t,tf,c)
# ---- 風: 隨速度變強變亮 ----
v=F[:,3]*1.0;v=np.convolve(np.pad(v,9,'edge'),np.ones(19)/19,'valid');v=I(v);gu=.75+.35*np.interp(t,np.arange(0,121,1.3),rng.standard_normal(94));gu=np.clip(gu,.3,1.5)
k=v/35;fx+=wide(70,620,.8)*((.030+.050*k)*gu)[:,None]+wide(350,2600,.7)*((.006+.040*k**1.6)*gu)[:,None]+wide(1500,7000,.5)*((.001+.012*k**2)*gu)[:,None]
fx+=wide(90,700,.8)*K((C1,0),(C1+2,.02),(38,.045),(42.6,.07),(43.6,.02),(44,0))[:,None]
# ---- 城市底噪: 越低越清楚 ----
hgt=I(F[:,1]);car=I(F[:,7]);cit=1/(1+(hgt/330)**1.3)*K((0,.5),(30,.6),(C1,.8),(C2,1),(74,1),(80,.5),(110,1),(120,1));fx+=wide(45,520,.9)*(.085*cit)[:,None]+wide(300,1900,.7)*(.014*cit)[:,None]
near=np.clip(1-car/260,0,1)**2;fx+=(noise(120,1700,.6)*.05*near)[:,None]
def horn(t0,f,d,g,p):
    x=X(d);s=sum(np.sin(2*np.pi*q*h*x)/h**.8 for q in(f,f*1.26) for h in range(1,7));add(fx,band(np.tanh(s),250,3200)*np.clip(x/.015,0,1)*np.clip((d-x)/.05,0,1),t0,g,p)
for a in((47.6,392,.35,.020,.25),(48.1,392,.5,.020,.25),(52.9,330,.7,.024,.8),(58.2,415,.4,.02,.3),(63.4,349,.9,.022,.7),(68.3,440,.3,.022,.2),(75.8,370,.8,.02,.7),(81.,415,.5,.014,.7),(107.6,370,.5,.02,.6),(112.6,330,.9,.040,.15),(114.9,415,.6,.036,.85),(116.3,349,.5,.030,.2)):horn(*a)
# ---- 腳步, 落地, 衣甲 ----
def step(t0,g,p):
    x=X(.16);add(fx,np.sin(2*np.pi*(92*x-120*x*x))*np.exp(-x*38)+.55*noise(900,5200,.3,len(x))*np.exp(-x*60)+.25*noise(180,900,.4,len(x))*np.exp(-x*34),t0,g,p)
for a,b in D['RUN']:
    for j,s in enumerate(np.arange(a+.62,b-.05,1/4.2)):step(s,.16,.42+.16*(j%2))
for a in(TJ[1],TJ[3],TJ[5]):
    add(fx,boom(52,.5,.9),a,.36);x=X(.9);add(fx,noise(1200,8000,.3,len(x))*np.exp(-x*6)*np.clip(x/.01,0,1),a+.02,.030)
for a in(TJ[0],TJ[2],TJ[4],TJ[6]):
    step(a,.20,.5);x=X(.9);add(fx,band(rng.standard_normal(len(x)),250,2200)*np.sin(np.pi*x/.9)**2,a,.075)
x=X(.7);add(fx,band(rng.standard_normal(len(x)),120,1500)*np.exp(-x*6)*np.clip(x/.02,0,1),30.3,.20);add(fx,band(rng.standard_normal(len(x)),120,1500)*np.exp(-x*6)*np.clip(x/.02,0,1),74.9,.17)    # 滑翔翼張開
# 頭盔裡的喘息
def breath(t0,d,g,out):
    x=X(d);n=len(x);s=noise(300 if out else 700,1500 if out else 3600,.5,n)+.5*band(rng.standard_normal(n),900,1400);add(fx,s*np.sin(np.pi*(x/d)**(.6 if out else 1.3))**1.5,t0,g)
u=2.2
while u<117:
    hard=np.interp(u,[0,11,13,30,31.5,41,45,74,80,92,100,109,111,117],[.3,.5,.9,1,.5,.5,.9,.8,.5,.6,.5,.7,1,.8]);P_=np.interp(hard,[.3,1],[3.6,1.35])
    if not any(abs(u-a)<.25 for a in TJ):breath(u,P_*.38,.016*hard+.004,False);breath(u+P_*.46,P_*.42,.019*hard+.004,True)
    u+=P_
# ---- 光索: 彈射, 接上, 拉緊, 放開 ----
for a,b,c,s,g in D['CB']:
    if g==2 and a<C2:a=None
    p=.5+.24*s
    if a:
        x=X(.5);f=2600*np.exp(-x*9)+240;add(fx,np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/sr))*np.exp(-x*11)*.6+noise(1500,9000,.3,len(x))*np.exp(-x*26),a,.13,p);add(fx,boom(120,.2,.6,6),a,.10,p)
        x=X(.6);add(fx,sum(np.sin(2*np.pi*q*x)*np.exp(-x*r) for q,r in((1180,9),(1790,13),(2660,18)))+noise(800,6000,.3,len(x))*np.exp(-x*50),b,.035,.5+.3*s)
    if c<C2 or g==1:continue
    d=min(c,110)-max(b,C2);x=X(d);f=86+30*np.sin(np.pi*x/d);ph=2*np.pi*np.cumsum(f)/sr;e=np.sin(np.pi*x/d)**.7;add(fx,(np.tanh(1.5*np.sin(ph)+.7*np.sin(2.01*ph))*.5+.25*band(rng.standard_normal(len(x)),500,1500))*e,max(b,C2),.030,p)
    x=X(.35);add(fx,np.sin(2*np.pi*(320*x+500*x*x))*np.exp(-x*12),c,.05,p)
# ---- 跑車引擎 (原創合成, 低沉八缸) ----
dx,dz=F[:,5]-F[:,0],F[:,6]-F[:,2];d=np.sqrt(dx**2+dz**2+F[:,1]**2);d=np.where(tf>=TL,14,d);pan=np.clip(.5+.45*dx/np.maximum(d,1),.05,.95);pan=np.where(tf>=TL,.5,pan)
rpm=K((60,3600),(69,3900),(70,5200),(75,4600),(76,6000),(82,5000),(84,6300),(89,5200),(90,6500),(97,5600),(99,6700),(106,5900),(109.9,6100),(110.1,5300),(111.2,6900),(113.2,5600),(113.6,7000),(115.3,5700),(115.7,7200),(117.3,5900),(120,7300));rpm=sm(rpm,.12)*(1+.006*noise(.5,10,.3));ph=2*np.pi*np.cumsum(rpm/60)/sr+.12*noise(20,240,.4);s=np.zeros(N)
for o,w in((.5,.5),(1,.55),(1.5,.5),(2,.9),(2.5,.35),(3,.4),(4,.8),(5,.2),(6,.38),(8,.34),(12,.12)):s+=w*np.sin(ph*o+o*2.1)
s=np.tanh(s*.9)+.22*noise(150,2600,.4)*(.5+.5*np.sin(ph*4))**2;s=band(s,55,4200);a=I((60/np.maximum(d,60))**.9)*K((66,0),(68,.9),(74,1.8),(104,2.2),(109.9,2.2),(110.02,.62),(117,.62),(120,.4));add(fx,s*a,0,.16,I(pan))
sq=band(np.sin(2*np.pi*np.cumsum(900+70*noise(1,20,.3))/sr)*.6+noise(700,2600,.2)*.6,600,2800);e=np.zeros(N)
for a,g in((67.3,.10),(72.4,.25),(80.5,.2),(87.4,.2),(111.9,1),(113.7,1.1),(115.8,1.1),(118,.8)):e+=g*np.interp(t,[a-.05,a+.15,a+.9,a+1.5],[0,1,.7,0])
fx+=(sq*e*.040)[:,None]
# ---- 落到車頂 ----
add(fx,boom(44,1.3,.9,6),TL,.62);x=X(1.6);r=sum(np.sin(2*np.pi*f*x+f)*np.exp(-x*q)*w for f,q,w in((173,5,1),(262,6,.8),(411,7,.9),(655,9,.7),(1040,12,.5),(1710,16,.4),(2890,22,.3)));add(fx,np.tanh(r)+noise(900,8000,.2,len(x))*np.exp(-x*24),TL,.24);add(fx,noise(2500,11000,.1,len(x))*np.exp(-x*9)*(rng.random(len(x))>.985)*6,TL+.05,.05)
for a in(110.5,111.3,113.3,115.5):x=X(.4);add(fx,sum(np.sin(2*np.pi*f*x)*np.exp(-x*q) for f,q in((310,18),(560,24),(930,30)))+.4*noise(400,3000,.4,len(x))*np.exp(-x*28),a,.05,.45)   # 護甲碰車頂
# 換場淡出淡入
fx*=(1-K((C1-.25,0),(C1,.85),(C1+.3,0)))[:,None]*(1-K((C2-.22,0),(C2,.7),(C2+.25,0)))[:,None]
# ======== 配樂 ========
hz=lambda m:440*2**((m-69)/12);B=.5
def strg(m,t0,d,g,pan,at=.5,br=1.35,trem=0):
    x=X(d);f=hz(m);s=sum(np.sin(2*np.pi*f*k*(1+q)*x+k*pan*7+q*900)/k**br for k in range(1,int(min(12,9000/f))+1) for q in(-.0026,.0004,.0031));e=np.clip(x/at,0,1)*np.clip((d-x)/min(.9,d*.35),0,1)
    if trem:e=e*(.62+.38*np.abs(np.sin(2*np.pi*trem*x)))
    add(mu,s*e,t0,g,pan)
def spic(m,t0,g,pan):
    x=X(.24);f=hz(m);add(mu,(sum(np.sin(2*np.pi*f*k*(1+q)*x)/k**1.05*np.exp(-x*(9+2.2*k)) for k in range(1,11) for q in(-.002,.002))+.25*noise(1500,6000,.4,len(x))*np.exp(-x*70))*np.clip(x/.004,0,1),t0,g,pan)
def brass(m,t0,d,g,pan=.5,br=1.):
    x=X(d);f=hz(m)*(1+.0035*np.sin(2*np.pi*5.2*x)*np.clip((x-.35)/.5,0,1))*(1-.012*np.exp(-x*40));p=2*np.pi*np.cumsum(f)/sr;e=np.clip(x/.045,0,1)*np.clip((d-x)/.10,0,1);o=np.clip(x/.09,0,1)*(.75+.25*np.exp(-x*3))
    add(mu,sum(np.sin(p*k*(1+q)+k)/k**.75*np.exp(-np.maximum(k-1,0)*(.62-.40*o*br)) for k in range(1,15) for q in(-.0013,.0015))*e,t0,g,pan)
def timp(m,t0,g,pan=.5):
    x=X(1.);f=hz(m);add(mu,sum(np.sin(2*np.pi*f*q*x)*np.exp(-x*r)*w for q,r,w in((1,4,1),(1.5,6,.5),(1.99,8,.35)))+.5*noise(60,900,.6,len(x))*np.exp(-x*30),t0,g,pan)
TK=boom(54,.75,.55,6.5);TS=band(boom(96,.35,.7,6.5),60,3000);SD=band(noise(200,7000,.15,int(.2*sr))*np.exp(-X(.2)*24),190,8000);CY=noise(3000,13000,.05,int(3.2*sr))*np.exp(-X(3.2)*1.5)*np.clip(X(3.2)/.004,0,1)
def crash(t0,g):add(mu,CY,t0,g)
def riser(a,b,g):
    x=X(b-a);q=x/(b-a);add(mu,noise(1500,11000,.1,len(x))*q**3*1.0,a,g);p=2*np.pi*np.cumsum(110*2**(q*2))/sr;add(mu,(np.sin(p)+.5*np.sin(2*p)+.3*np.sin(3*p))*q**2,a,g*.55)
CH=[(38,(57,62,65)),(34,(58,62,65)),(41,(57,60,65)),(36,(55,60,64)),(43,(58,62,67)),(34,(58,62,65)),(36,(60,64,67)),(33,(57,61,64))]
ML=[[(69,0,1),(74,1,2),(76,3,1)],[(77,0,2.5),(76,2.5,.5),(74,3,1)],[(72,0,2),(69,2,1),(72,3,1)],[(79,0,3),(76,3,1)],[(74,0,1),(79,1,2),(81,3,1)],[(82,0,2.5),(81,2.5,.5),(77,3,1)],[(79,0,2),(76,2,1),(79,3,1)],[(81,0,4)]]
OST=(0,7,12,7,3,7,12,7)
def bars(a,n,lv,drum=0,ost=1,mel=0,pads=1,up=0,start=0):
    for i in range(n):
        r,c=CH[(i+start)%8];u=a+i*4*B
        if ost:
            for q in range(16 if ost>1 else 8):
                w=q*B*4/(16 if ost>1 else 8);m=[c[0],c[1],c[2],c[1]][q%4]+up+(12 if ost>1 and q%8 in(2,6) else 0);spic(m,u+w,(.040 if q%4==0 else .027)*lv,.3);spic(r+up+(0 if q%4 else 0),u+w,(.045 if q%(4 if ost>1 else 2)==0 else .018)*lv,.68)
        if pads:
            for j,m in enumerate(c):strg(m+up,u,4*B+.25,.0085*lv,.25+.25*j,.2)
            strg(r+up,u,4*B+.25,.015*lv,.6,.12,1.2);strg(r-12+up,u,4*B+.25,.014*lv,.5,.12,1.5)
        if drum:
            for q,g in((0,1),(1.5,.6),(2,.85),(3,.7),(3.5,.5)) if drum>1 else((0,1),(2.5,.6)):add(mu,TK,u+q*B,.22*g*lv)
            if drum>1:
                for q in range(16):add(mu,TS,u+q*B/4,(.050 if q%4==2 else .020)*lv*rng.uniform(.8,1.1),.3+.4*(q%2))
                for q in(1,3):add(mu,SD,u+q*B,.060*lv,.55)
        if mel:
            for m,q,l in ML[(i+start)%8]:
                brass(m-12+up,u+q*B,l*B*.97,.0155*lv,.42)
                if mel>1:brass(m+up,u+q*B,l*B*.97,.0085*lv,.60,.8);strg(m+12+up,u+q*B,l*B*1.02,.0050*lv,.3,.06,1.25)
# 樓頂: 低音弦樂慢慢靠近
for i,(m,g) in enumerate(((26,.020),(38,.018),(45,.011),(50,.008))):strg(m,.2,12.2,g,.3+.14*i,3.5,1.5)
strg(53,4,8.2,.008,.62,2.5);strg(57,6,6.2,.008,.38,2.5,trem=5);strg(64,8.2,4.,.0055,.7,2.,trem=6)
for m,q,l in((69,4.0,1.5),(74,5.5,2.6),(76,8.2,1.0),(77,9.2,2.6)):brass(m-12,q,l,.0062,.5,.35)
for q in np.arange(9.,12,.5):timp(38,q,.035+.022*(q-9))
riser(9.8,12,.030)
# 連跳: 鼓點與斷奏
crash(12,.05);bars(12,3,.80,1,1,0,1);bars(18,3,.92,2,2,0,1,0,3);bars(24,3,1.,2,2,1,1,0,5)
for a in(TJ[1],TJ[3],TJ[5]):timp(38,a,.13);add(mu,TK,a,.20)
# 俯衝: 懸空, 弦樂震音往上, 停一拍
crash(29.9,.055)
for i,(m,a) in enumerate(((50,30),(57,30),(62,30),(65,32),(69,34),(70,36),(74,38),(77,40))):strg(m,a,43-a,.0100,.2+.08*i,1.4,1.3,trem=7)
strg(34,30,6.2,.022,.5,.6,1.4);strg(36,36,4.1,.022,.5,.4,1.4);strg(33,40,3.,.024,.5,.3,1.4)
for m,q,l in((74,31,2),(77,33,3),(76,36,2),(79,38,2),(81,40,2.9)):brass(m,q,l,.0052,.5,.4);strg(m+12,q,l+.1,.0048,.35,.5)
for q in np.arange(38,43,.5):timp(33 if q>=40 else 36,q,.03+.022*(q-38))
riser(38.5,43.,.060)
# 擺盪: 主題全開 (43.0 到 44.0 靜止)
crash(44,.11);timp(38,44,.25);add(mu,TK,44,.34);bars(44,8,1.08,2,2,2,1);crash(60,.10);bars(60,7,1.16,2,2,2,1,0,0)
for a in(49,54,59,64,69):crash(a,.030)
# 追車: 節奏收緊, 再一路往上推
crash(74,.07);bars(74,4,.84,1,2,0,1,0,0);bars(82,3,.95,2,2,1,1,0,4);bars(88,2,1.,2,2,1,1,0,6);riser(88,92,.05)
# 橋塔最高點: 升高全音, 全片最滿
crash(92,.13);add(mu,TK,92,.32);bars(92,8,1.28,2,2,2,1,2,0);crash(100,.10)
for m in(62,66,69,74,78):strg(m+2,92,16.,.0042,.5,1.2)
bars(108,1,1.0,2,2,0,1,0,7);riser(106.5,109.9,.07)
# 車頂: 重擊, 緊繃收尾
for m in(26,38,45,50,53):brass(m,TL,2.2,.030,.5,1.)
crash(TL,.13);timp(38,TL,.32);add(mu,TK,TL,.45);bars(112,2,.80,2,2,0,1,0,0);bars(116,1,.90,2,2,0,0,0,7);riser(115,118,.05)
for m in(26,38,45,50,57,62,65,69):brass(m,118,1.9,.019,.35+.04*(m%8),1.)
crash(118,.14);timp(38,118,.36);add(mu,TK,118,.5);add(mu,TK,118.02,.3)
mu*=(1-K((42.95,0),(43.06,1),(43.97,1),(43.995,0)))[:,None]
# 音樂廳殘響
L=int(2.4*sr);ir=rng.standard_normal((L,2))*np.exp(-np.arange(L)/sr*2.9)[:,None]*np.clip(np.arange(L)/(.02*sr),0,1)[:,None];M=N+L
for c in range(2):
    i=band(ir[:,c],180,5200);i/=np.sqrt((i**2).sum());w=np.fft.irfft(np.fft.rfft(mu[:,c],M)*np.fft.rfft(i,M),M)[:N];mu[:,c]=mu[:,c]+.30*w*(1-.8*K((43.1,0),(43.4,1),(43.97,1),(44,0)))
r=lambda s:20*np.log10(np.sqrt((s**2).mean())+1e-9)
for a,b in((0,12),(12,30),(31,42),(45,74),(74,92),(92,109),(110,118)):i,j=int(a*sr),int(b*sr);print(a,b,'效果',round(r(fx[i:j]),1),'配樂',round(r(mu[i:j]),1))
mix=fx*.95+mu*1.0
e=np.sqrt(sm((mix**2).mean(1),.35));mix*=(1/(1+np.maximum(e/.20-1,0)*.45))[:,None]
mix/=np.percentile(np.abs(mix),99.9);mix=np.tanh(mix*1.05)*.86;mix*=K((0,0),(.8,1),(118.9,1),(119.95,0))[:,None]
o=wave.open(OUT,'w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes());print('峰值',np.abs(mix).max())
