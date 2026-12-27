// 單張: node render.js 場景檔名(不含 .js) 寬 高 輸出資料夾 秒數1,秒數2
// 整支: node render.js 場景檔名 寬 高 輸出資料夾 第幾份/共幾份 每秒格數 總秒數 (已有的檔案會跳過, 可續算)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [scene,W,H,out,spec,fps=30,dur=60]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
(async()=>{const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});r.end(d)})}).listen(0,'127.0.0.1');
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.setDefaultTimeout(0);
p.on('pageerror',e=>{console.log('PAGEERROR',e.message,(e.stack||'').split('\n')[1]);process.exit(1)});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/favicon|404|GPU stall/.test(m.text()))!/INVALID_OPERATION/.test(m.text())&&console.log(m.text().slice(0,900))});
await p.goto(`http://127.0.0.1:${srv.address().port}/page.html?p=${scene}&w=${W}&h=${H}`);await p.waitForFunction('window.ready',null,{timeout:120000});
let jobs;if(spec.includes('/')){const [i,n]=spec.split('/').map(Number);jobs=[];for(let k=i;k<fps*dur;k+=n)jobs.push([k/fps,`f${String(k).padStart(5,'0')}.jpg`])}else jobs=spec.split(',').map(t=>[+t,`t${t}.jpg`]);
for(const [t,n] of jobs){const f=path.join(out,n);if(fs.existsSync(f))continue;const s=Date.now();const d=await p.evaluate(t=>shot(t),t);fs.writeFileSync(f+'.tmp',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(f+'.tmp',f);console.log(n,Date.now()-s,'ms')}
await b.close();srv.close()})().catch(e=>{console.log(e);process.exit(1)});
