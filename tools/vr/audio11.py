"""耶誕樹片 (scene11) 音軌: 腳步鈴鐺, 肚子咕嚕, 吞嚥, 吐出, 叫聲 (全部合成, 沒有對白), 原創耶誕風配樂 (C 大調, 每分鐘 120 拍).
用法: node tele11.mjs tele.json; python3 audio11.py tele.json 輸出.wav"""
import sys, wave, json, numpy as np
D=json.load(open(sys.argv[1]));OUT=sys.argv[2];E=D['EV']
sr=44100;DUR=60;N=sr*DUR;rng=np.random.default_rng(11);t=np.arange(N)/sr
fx=np.zeros((N,2));mu=np.zeros((N,2));X=lambda d:np.arange(int(d*sr))/sr
def noise(lo,hi,p,n):
    f=np.fft.rfftfreq(n,1/sr);y=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*np.where(f>lo,1/np.maximum(f,1)**p,0)*np.exp(-(f/hi)**2),n);return y/np.std(y)
def band(s,lo,hi):
    n=len(s);f=np.fft.rfftfreq(n,1/sr);return np.fft.irfft(np.fft.rfft(s)/(1+(lo/np.maximum(f,1))**6)/(1+(f/hi)**6),n)
def add(b,s,t0,g,pan=.5):
    i=int(t0*sr);n=min(len(s),N-i)
    if n>0 and i>=0:b[i:i+n,0]+=s[:n]*g*np.cos(pan*np.pi/2)*1.41;b[i:i+n,1]+=s[:n]*g*np.sin(pan*np.pi/2)*1.41
pn=lambda x,z:.5+.42*np.sin(np.arctan2(x,-z))
dist=lambda x,z:min(1.3,16/max(6,np.hypot(x,z)))
phi=lambda f:2*np.pi*np.cumsum(f)/sr
# ---- 音效 ----
fx+=(noise(60,500,.9,N)*.0035)[:,None]
def bell(t0,f,g,p,k=6,d=1.2):
    x=X(d);add(fx,sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k*(1+.5*i)) for i,(r,a) in enumerate(((1,1),(2.76,.5),(5.4,.28),(8.9,.12)))),t0,g,p)
def jing(t0,g,p):
    for i in range(3):bell(t0+.03*i+rng.random()*.02,2300+900*rng.random(),g*.5,p,16,.4)
def rustle(t0,d,g,p,lo=1800,hi=8500):
    x=X(d);add(fx,band(rng.standard_normal(len(x)),lo,hi)*np.sin(np.pi*x/d)**1.5*(.6+.4*np.abs(np.sin(x*31))),t0,g,p)
def thud(t0,g,p,f=78):
    x=X(.22);add(fx,np.sin(2*np.pi*(f*x-70*x*x))*np.exp(-x*26)+.25*noise(200,1500,.4,len(x))*np.exp(-x*55),t0,g,p)
def shoe(t0,g,p):
    x=X(.1);add(fx,np.sin(2*np.pi*(150*x-250*x*x))*np.exp(-x*50)*.7+.5*noise(700,4200,.3,len(x))*np.exp(-x*75),t0,g,p)
for a,x,z in D['tree']:
    p=pn(x,z);thud(a+.30,.15,p);jing(a+.31,.020,p);rustle(a+.05,.3,.018,p)
for a,x,z in D['A']:shoe(a+.2,.15*dist(x,z),pn(x,z))
for a,x,z in D['B']:shoe(a+.30,.11*dist(x,z),pn(x,z))
for a,x,z in D['A2']:shoe(a+.28,.10*dist(x,z),pn(x,z))
def rumble(t0,d,g,p=.45):
    x=X(d);f=58+26*np.sin(2*np.pi*1.7*x)+20*np.sin(2*np.pi*3.3*x+1);y=np.tanh(1.8*np.sin(phi(f)))*(.35+.65*np.abs(np.sin(2*np.pi*(5.5*x+1.2*np.sin(4*x))))**2);b=band(y+.25*noise(80,500,.6,len(x)),55,620);add(fx,b*np.sin(np.pi*x/d)**.6,t0,g,p)
    for i in range(7):
        u=t0+d*(.15+.1*i);q=X(.09);add(fx,np.sin(phi(170+900*q+60*i%90))*np.sin(np.pi*q/.09),u,g*.30,p)
for r in E['rumble']:rumble(r,1.25,.34)
# 眼睛張開, 眨眼
for a,f in((2.15,1250),(2.5,1500)):bell(a,f,.045,.42,7)
def pop(t0,f0,f1,d,g,p=.5):
    x=X(d);add(fx,np.sin(phi(f0*(f1/f0)**(x/d)))*np.sin(np.pi*x/d)**.5,t0,g,p)
# 起身抖動
rustle(5.95,.75,.085,.44);rustle(6.7,1.2,.06,.44)
for i in range(12):jing(5.95+i*.06,.014,.44)
x=X(1.1);add(fx,band(np.sign(np.sin(phi(60+45*x+8*np.sin(40*x))))*.5,180,900)*np.sin(np.pi*x/1.1),6.75,.05,.44)   # 木頭咿呀聲
def whoosh(t0,d,g,p,up=True):
    x=X(d);s=rng.standard_normal(len(x));k=x/d if up else 1-x/d;add(fx,(band(s,250,1200)*(1-k)+band(s,900,4200)*k)*np.sin(np.pi*x/d)**2,t0,g,p)
def gulp(t0,p):
    whoosh(t0-.28,.36,.16,p);thud(t0+.02,.42,p,95);rustle(t0-.05,.35,.10,p);x=X(.12);add(fx,noise(300,2600,.4,len(x))*np.exp(-x*40),t0+.03,.16,p)
gulp(E['gulpA'],.62);gulp(E['gulpB'],.62)
def muff(t0,t1,f0,g,p):  # 嘴裡的悶叫
    u=t0
    while u<t1:
        d=.16+.14*rng.random();x=X(d);f=f0*(1+.25*rng.random())*(1+.12*np.sin(2*np.pi*x/d));s=sum(np.sin(h*phi(f))/h for h in range(1,9));add(fx,band(s,140,560)*np.sin(np.pi*x/d)**.5,u,g,p);u+=d+.05+.1*rng.random()
muff(14.3,16.3,210,.085,.54);muff(32.8,34.0,150,.10,.52)
for a,b in((14.5,16.3),(33,34)):
    for u in np.arange(a,b,.27):rustle(u,.2,.05,.52)
def slurp(t0,d,p):
    x=X(d);f=280+900*(x/d)**2;s=noise(300,3500,.4,len(x))*(.5+.5*np.sin(phi(38+30*x/d)));add(fx,(band(s,300,2600)*.6+.5*np.sin(phi(f)))*np.sin(np.pi*x/d)**.7,t0,.13,p);pop(t0+d-.01,300,95,.16,.34,p)
slurp(16.12,.56,.53);slurp(33.87,.52,.5)
def chew(a,b,p):
    for i,u in enumerate(np.arange(a,b,2*np.pi/15)):
        x=X(.15);add(fx,band(rng.standard_normal(len(x)),350,2600)*np.exp(-x*26)*(.6+.4*np.sign(np.sin(2*np.pi*47*x))),u,.085,p);thud(u+.02,.07,p,120);jing(u,.008,p)
chew(16.85,18.35,.52);chew(34.6,35.65,.49)
x=X(.5);add(fx,band(rng.standard_normal(len(x)),400,3000)*np.exp(-x*9),47.5,.04,.25);chew(47.7,48.6,.25)
# 乾嘔
def voice(t0,f,fm,d,g,p,tr=5.5,nz=.06,lp=4200):  # f, fm: 隨時間 0..1 的函式; fm 回傳三個共振峰
    x=X(d);k=x/d;F0=f(k)*(1+.018*np.sin(2*np.pi*tr*x));ph=phi(F0);src=sum(np.sin(h*ph)/h**1.05*(h*F0<8000) for h in range(1,28))+nz*rng.standard_normal(len(x))*3;o=np.zeros(len(x));m=fm(.5)
    for (fc,bw,a) in m:
        n=len(x);fr=np.fft.rfftfreq(n,1/sr);o+=a*np.fft.irfft(np.fft.rfft(src)/(1+((fr-fc)/bw)**2),n)
    o=band(o,90,lp);o/=np.max(np.abs(o))+1e-9;add(fx,o*np.clip(x/.03,0,1)*np.clip((d-x)/.08,0,1),t0,g,p)
AH=lambda k:((800,110,1),(1250,130,.6),(2700,200,.3));EE=lambda k:((380,80,1),(1950,160,.5),(2700,200,.3));UH=lambda k:((560,90,1),(1050,120,.5),(2500,200,.15));OH=lambda k:((480,80,1),(850,110,.6),(2500,200,.12))
for a,d in((18.95,.38),(19.42,.45)):voice(a,lambda k:70+14*np.sin(3*np.pi*k),UH,d,.16,.46,24,.3,1200)
voice(19.88,lambda k:65+60*k,UH,.26,.16,.46,20,.5,1600)
def spit(t0,g,p,soft=0):
    x=X(.34);add(fx,noise(200,5200,.35,len(x))*np.exp(-x*(13+6*soft))*np.clip(x/.004,0,1),t0-.02,.22*g,p);pop(t0-.02,90,420,.11,.42*g,p);thud(t0,.30*g,p,110);whoosh(t0+.03,.42,.12*g,p+.08)
    for i in range(int(22*g)):bell(t0+.15+rng.random()*1.5,2600+3600*rng.random(),.010*g,.35+.5*rng.random(),9,.6)
spit(E['spitA'],1,.44);spit(E['spitB'],.62,.48,1)
def slide(t0,d,g,p,f0,f1):
    x=X(d);add(fx,band(rng.standard_normal(len(x)),500,3800)*(1-x/d)**1.2,t0,g,p);add(fx,np.sin(phi(f0*(f1/f0)**(x/d)+12*np.sin(50*x)))*(1-x/d)*np.sin(np.pi*np.minimum(1,x/d*4)/2),t0,g*.28,p)
thud(20.63,.42,.6,85);slide(20.65,.75,.085,.62,900,380);thud(38.36,.34,.64,80);slide(38.38,.45,.055,.66,700,420)
# 鞋子落地
whoosh(14.75,.6,.05,.66);shoe(15.37,.30,.74);shoe(15.67,.14,.74)
# 客人 A: 愣住, 噁心, 甩手, 大叫跑走
voice(20.28,lambda k:260+120*np.sin(np.pi*k),AH,.42,.13,.55);voice(21.55,lambda k:150-25*k,UH,.5,.11,.62)
for a in(22.40,22.62):whoosh(a,.16,.05,.63)
voice(22.95,lambda k:235-75*k+22*np.sin(7*k),EE,.85,.15,.62,7)
for i in range(9):
    x=X(.05);add(fx,noise(500,3000,.4,len(x))*np.exp(-x*70),23.05+i*.1,.07,.5+.25*(i%2))
voice(25.28,lambda k:330+90*np.sin(np.pi*k**.6)-60*k,AH,1.35,.20,.60,8,.1,5200);voice(26.72,lambda k:360-90*k,AH,.75,.075,.57,8,.1,2600)
# 門
def door(t0,g):
    x=X(.35);add(fx,band(np.sign(np.sin(phi(210+160*x))),300,1800)*np.sin(np.pi*x/.35),t0,g*.22,.59);bell(t0+.05,1850,g*.6,.58,4,1.5);bell(t0+.20,2300,g*.5,.58,4,1.5)
door(25.95,.085);thud(28.5,.22,.58,70);x=X(2.6);add(fx,noise(200,1200,.7,len(x))*np.sin(np.pi*x/2.6)**2,26.0,.030,.58);door(47.9,.04)
# 失望嘆氣, 看到蛋糕
x=X(1.1);add(fx,band(rng.standard_normal(len(x)),250,1100)*np.sin(np.pi*(x/1.1)**.5)**1.5,27.5,.07,.42);voice(27.6,lambda k:120-45*k,OH,.95,.085,.42,4,.3,900)
for i,f in enumerate((1568,1976,2349)):bell(30.5+i*.09,f,.035,.43,5)
# 客人 B: 倒抽一口氣, 發愣, 笑
x=X(.32);add(fx,band(rng.standard_normal(len(x)),800,3400)*(x/.32)**1.5*np.clip((.32-x)/.03,0,1),31.68,.11,.66);voice(32.05,lambda k:170+40*k,UH,.24,.09,.66)
voice(39.05,lambda k:125+45*k,UH,.42,.10,.68);voice(40.55,lambda k:120+70*k**2,OH,.5,.08,.68);voice(42.95,lambda k:150+50*np.sin(np.pi*k),OH,.5,.10,.66)
for i,a in enumerate(np.arange(43.5,44.9,.2)):voice(a,lambda k:185-30*k-6*i,AH if i%2 else OH,.15,.115*(1-.06*i),.66,5,.25,3200)
# 好吃!
for i,f in enumerate((1047,1319,1568,2093,2637,3136)):bell(35.85+i*.055,f,.055,.46,4,1.6)
for i in range(26):bell(36.1+rng.random()*1.4,2400+3000*rng.random(),.010,.25+.5*rng.random(),8,.6)
voice(36.15,lambda k:98+38*np.sin(np.pi*k),OH,.9,.13,.47,6,.12,1600)
for i,f in enumerate((1319,1976)):bell(39.7+i*.10,f,.055,.46,4,1.4)
bell(41.62,1760,.05,.5,5);rustle(41.0,.6,.03,.45);bell(42.95,2093,.05,.6,4,1.5);rustle(42.3,.5,.03,.5)
# 結尾: 叉子碰盤子, 遞盤子, 滿足
for a,p in((46.75,.28),(50.75,.30),(55.25,.52)):bell(a,3100,.022,p,14,.3)
bell(54.3,2500,.022,.5,10,.4);voice(50.0,lambda k:105+40*k,OH,.45,.085,.22,6,.12,1500);voice(56.3,lambda k:190-45*k,OH,.6,.065,.52);voice(57.0,lambda k:92-18*k,OH,.9,.085,.22,5,.15,1200)
# ---- 配樂 ----
nf=lambda m:440*2**((m-69)/12)
def nt(s):
    n={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[s[0]];a=s.count('#')-s.count('b');return 12*(int(s[-1])+1)+n+a
def piz(t0,m,g,p=.5):
    f=nf(m);x=X(.7);add(mu,sum(np.sin(2*np.pi*f*h*x+h)/h**1.3*np.exp(-x*(6+2.6*h)) for h in range(1,9))*np.clip(x/.003,0,1),t0,g,p)
def xyl(t0,m,g,p=.5):
    f=nf(m);x=X(.35);add(mu,(np.sin(2*np.pi*f*x)*np.exp(-x*13)+.45*np.sin(2*np.pi*f*3*x)*np.exp(-x*26)+.15*np.sin(2*np.pi*f*6.2*x)*np.exp(-x*50)),t0,g,p)
def cel(t0,m,g,p=.5):
    f=nf(m);x=X(2.2);add(mu,sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k) for r,a,k in((1,1,2.6),(2,.35,4),(4.0,.22,7),(6.8,.07,13)))*np.clip(x/.002,0,1),t0,g,p)
def pno(t0,m,g,d=2.6,p=.5):
    f=nf(m);x=X(d);add(mu,sum(np.sin(2*np.pi*f*h*np.sqrt(1+.0004*h*h)*x)/h**1.45*np.exp(-x*(1.0+.55*h+f/900)) for h in range(1,11))*np.clip(x/.004,0,1)*np.clip((d-x)/.15,0,1),t0,g,p)
def reed(t0,m,d,g,p=.5,bend=0,br=1500,vib=5.2):
    f=nf(m);x=X(d);F_=f*2**(bend*(x/d)**2/12)*(1+.006*np.sin(2*np.pi*vib*x)*np.clip(x/.25,0,1));ph=phi(F_);s=sum(np.sin(h*ph)/h**.9*(1 if h%2 else .55) for h in range(1,14));add(mu,band(s,60,br)*np.clip(x/.03,0,1)*np.clip((d-x)/.07,0,1),t0,g,p)
def strg(t0,ms,d,g,at=.7):
    x=X(d+.8)
    for m in ms:
        for j,c in enumerate((-.07,.0,.08)):
            f=nf(m+c);s=sum(np.sin(2*np.pi*f*h*x+rng.random()*6)/h for h in range(1,9));add(mu,band(s,100,2600)*np.clip(x/at,0,1)*np.clip((d+.8-x)/.9,0,1),t0,g/3,.2+.3*j)
def sleigh(t0,g):
    x=X(.16);add(mu,band(rng.standard_normal(len(x)),5200,11500)*np.exp(-x*26),t0,g,.5)
    for q in(5300,6400,7700):add(mu,np.sin(2*np.pi*q*x)*np.exp(-x*30),t0,g*.25,.5)
def stab(t0,ms,g):
    for m in ms:reed(t0,m,.28,g,.5,0,2600)
b=.5
# 0-6 音樂盒
for i,n in enumerate('G5 E5 C5 E5 G5 C6 B5 G5 A5 F5 D5 F5 B5'.split()):
    if .5+i*b*.9<5.9:cel(.6+i*.42,nt(n),.055,.4+.02*i)
strg(.5,[nt('C4'),nt('G4')],2.3,.012);strg(3.1,[nt('D4'),nt('A4')],2.4,.012)
# 8-13.5 躡手躡腳
def sneak(t0,bars,g=1):
    ba=['A2','E3','A2','E3','D3','A2','E3','G#2'];me=[None,'A4','C5',None,'E5',None,'D#5','E5',None,'F5','E5',None,'B4',None,'D5','G#4']
    for k in range(int(bars*8)):
        u=t0+k*.25
        if k%2==0:reed(u,nt(ba[(k//2)%8]),.17,.050*g,.45,0,700);piz(u,nt(ba[(k//2)%8])+12,.075*g,.4)
        n=me[k%16]
        if n:piz(u,nt(n),.085*g,.58);xyl(u,nt(n)+12,.016*g,.6)
piz(6.0,nt('A2'),.1);piz(6.5,nt('B2'),.1);piz(7.0,nt('C3'),.1);piz(7.5,nt('D#3'),.1);reed(7.0,nt('E3'),.85,.05,.45,0,900)
sneak(8.0,2.75);sneak(30.0,1.0,1.05)
for k in range(5):piz(31.0+k*.25,nt('E4')+k,.08+.01*k,.5)
stab(E['gulpA']+.02,[nt(n) for n in('E3','Bb3','E4')],.055);stab(E['gulpB']+.02,[nt(n) for n in('E3','Bb3','E4')],.055)
# 踢腿: 快速木琴
def frantic(t0,t1,g=1,root='A4'):
    sc=[0,2,3,7,8,7,3,2,0,-1,0,3,7,12,8,7];r=nt(root);i=0;u=t0
    while u<t1:
        xyl(u,r+sc[i%16]+(i//16%2)*2,.050*g,.45+.15*(i%2))
        if i%2==0:piz(u,r-24+(0 if i%4==0 else 7),.085*g,.45)
        u+=.125;i+=1
frantic(14.25,16.1);frantic(32.75,33.85,1,'B4');frantic(25.25,27.3,1.05,'C5')
for i,n in enumerate((79,77,75,73,71,69,67,65,63)):xyl(16.12+i*.055,n,.045);xyl(33.87+i*.05,n,.045)
# 咀嚼, 噁心
for i,(n,d) in enumerate((('C3',.22),('E3',.22),('G3',.22),('E3',.22))):reed(16.85+i*.42,nt(n),d,.055,.47,0,1000)
reed(18.55,nt('Gb3'),.45,.06,.47,-.6,1000);reed(19.05,nt('F3'),.8,.06,.47,-1.5,900)
stab(E['spitA'],[nt(n) for n in('G3','B3','F4')],.05)
for i,(n,d) in enumerate((('Bb3',.34),('A3',.34),('Ab3',.34),('G3',1.0))):reed(21.45+i*.46,nt(n),d,.062,.52,-.5 if i<3 else -1.2,1700,6)
piz(23.9,nt('G2'),.1);piz(24.3,nt('A2'),.1);piz(24.7,nt('B2'),.1);xyl(25.1,nt('G6'),.03)
# 失望
for a,n,d in((27.7,'E4',.55),(28.25,'D4',.3),(28.55,'C4',.6),(29.2,'B3',.75)):reed(a,nt(n),d,.040,.45,0,1300)
strg(27.6,[nt('A3'),nt('C4')],1.1,.016,.3);strg(28.8,[nt('E3'),nt('G#3')],1.0,.016,.3)
for i,(n) in enumerate(('C3','E3')):reed(34.62+i*.5,nt(n),.25,.055,.47,0,1000)
# 好吃: 歡樂耶誕
ch=[('C',(60,64,67)),('F',(65,69,72)),('G',(67,71,74)),('C',(60,64,67))]
for i,n in enumerate('E5 G5 C6 G5 A5 C6 E6 C6 D6 B5'.split()):
    u=36.0+i*.14;cel(u,nt(n),.075);xyl(u,nt(n),.04)
strg(35.95,[60,64,67,72],1.1,.030,.08);stab(35.95,[48,60,64,67],.035)
for k in range(11):sleigh(35.95+k*.125,.030)
piz(37.42,nt('G3'),.1);stab(E['spitB'],[nt(n) for n in('G3','B3','D4')],.032)
for a,n in((38.9,'C4'),(39.2,'E4'),(39.4,'D4'),(39.95,'G4'),(40.2,'E4'),(40.5,'C4')):piz(a,nt(n),.085,.5)
# 41-45.5 賠禮, 46-58 一起吃蛋糕: 溫柔鋼琴 (三拍)
def waltz(t0,bars,mel,g=1,str_=True,bt=.5):
    for k,(rt,c) in enumerate(bars):
        u=t0+k*3*bt;pno(u,nt(rt),.105*g,1.9,.42)
        for j in(1,2):
            for m in c:pno(u+j*bt,m,.036*g,1.1,.48)
        if str_:strg(u,[c[0],c[2]],3*bt-.15,.018*g,.35)
    for a,n,d in mel:
        pno(t0+a*bt,nt(n),.115*g,d*bt+1.0,.57);cel(t0+a*bt,nt(n)+12,.014*g,.6)
Cc,Fc,Gc,Am,Dm,Em=(60,64,67),(60,65,69),(59,62,67),(60,64,69),(62,65,69),(59,64,67)
waltz(41.0,[('C3',Cc),('F3',Fc),('G2',Gc)],[(0,'E5',1),(1,'G5',1),(2,'E5',1),(3,'A5',2),(5,'G5',1),(6,'F5',1),(7,'E5',1),(8,'D5',1)],.9)
waltz(46.0,[('C3',Cc),('E3',Em),('F3',Fc),('G2',Gc),('A2',Am),('F3',Fc),('G2',Gc),('C3',Cc)],[(0,'G5',2),(2,'E5',1),(3,'B5',2),(5,'G5',1),(6,'A5',1),(7,'C6',1),(8,'A5',1),(9,'G5',2),(11,'D5',1),(12,'E5',1),(13,'A5',1),(14,'C6',1),(15,'D6',1),(16,'C6',1),(17,'A5',1),(18,'G5',1.5),(19.5,'A5',.5),(20,'B5',1),(21,'C6',3)],1.05)
for k in range(24):
    if k%3:sleigh(46+k*.5,.012)
strg(56.6,[48,55,60,64,67],1.9,.022,.5)
for i,n in enumerate('C5 E5 G5 C6 E6 G6'.split()):cel(57.5+i*.13,nt(n),.035,.35+.05*i)
# ---- 殘響, 混音 ----
def rev(b,d,g):
    n=int(d*sr);x=np.arange(n)/sr;L=1<<int(np.ceil(np.log2(N+n)));o=b.copy()
    for c in(0,1):
        ir=band(rng.standard_normal(n),200,5200)*np.exp(-x*6.5/d);ir/=np.sqrt(np.sum(ir**2));o[:,c]+=g*np.fft.irfft(np.fft.rfft(b[:,c],L)*np.fft.rfft(ir,L),L)[:N]
    return o
fx=rev(fx,.55,.20);mu=rev(mu,1.5,.26)
m=fx*1.0+mu*1.15;fd=np.interp(t,[0,.4,58.2,59.7],[0,1,1,0])[:,None];m*=fd
m=m/np.percentile(np.abs(m),99.9)*.70;m=np.tanh(m*1.05)/1.05
m=m/np.max(np.abs(m))*.80
for a in range(0,60,4):
    s=slice(a*sr,(a+4)*sr);print(a,'音效 %.1f'%(20*np.log10(np.std(fx[s])+1e-6)),'配樂 %.1f'%(20*np.log10(np.std(mu[s]*1.15)+1e-6)),'合計 %.1f'%(20*np.log10(np.std(m[s])+1e-6)))
w=wave.open(OUT,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
