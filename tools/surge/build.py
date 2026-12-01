import re
import os
root=os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../')
sp=open(root+'space.html',encoding='utf-8').read().split('\n')
def find(prefix, start=0):
    for i in range(start, len(sp)):
        if sp[i].startswith(prefix): return i
    raise SystemExit('missing '+prefix)
a=find('  const SHIPS = ['); b=find('  ];', a)
ships='\n'.join(sp[a:b+1])
a=find('  const PIR = ['); b=find('  ];', a)
pir='\n'.join(sp[a:b+1])
# 三族顏色
cols={}
for race in ['human','plant','orca']:
    line=[l for l in sp if l.startswith(f'    {race}: {{ name:')][0]
    cols[race]=re.search(r"cols: (\[[^\]]*\])",line).group(1)
races='  const RACES = { '+', '.join(f"{k}: {{ cols: {v} }}" for k,v in cols.items())+' };'
a=find('  function gunPos('); b=find('  // 小行星: 不規則外形')
art='\n'.join(sp[a:b])
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src.html'),encoding='utf-8').read()
art=art.replace('const SRES = 3;','const SRES = 2;   // 星海突圍敵人多, 快取圖解析度降一點')
assert 'const SRES = 2;' in art
src=src.replace('/*ART*/', ships+'\n'+pir+'\n'+races+'\n'+art)
pin=open(root+'pinshu.html',encoding='utf-8').read()
m=re.search(r'<meta name="viewport"[^>]*>\n(.*?)<title>',pin,re.S)
src=src.replace('/*PWA*/', m.group(1))
open(root+'surge.html','w',encoding='utf-8').write(src)
print('ok', len(src))
