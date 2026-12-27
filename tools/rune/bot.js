// 符文遠征隊平衡測試: BABYLON=路徑 node tools/rune/bot.js war,mag,kni 1 30 all  (隊長代號, 每位幾局, 波數 30 或 10, 加 all 表示十種職業全解鎖). 機器人邊躲邊撿結晶, 夠了就去祭壇
// 先準備 Babylon: 在任一個暫存資料夾 npm pack babylonjs@6.49.0, 解開後把 package/babylon.js 的路徑放進環境變數 BABYLON
const { chromium } = require('playwright'); const PAGE = 'file://' + require('path').resolve(__dirname, '../../rune.html');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const N = +(process.argv[3] || 3), leads = (process.argv[2] || 'war').split(',');
  await Promise.all(leads.map(async c => {
    const p = await b.newPage({ viewport: { width: 390, height: 664 } }); p.on('pageerror', e => console.log('ERR', c, e.message, (e.stack || '').split('\n')[1]));
    await p.route('**/babylon.js', r => r.fulfill({ path: process.env.BABYLON, contentType: 'text/javascript' })); await p.route('**/fonts.g*/**', r => r.abort());
    await p.goto(PAGE); await p.waitForTimeout(500);
    for (let g = 0; g < N; g++) {
      const r = await p.evaluate(([c, M, un]) => {
        __rn.engine.stopRenderLoop(); const st = window.setTimeout; window.setTimeout = (f, t) => t === 350 ? f() : st(f, t); __rn.SV.u = un; __rn.start(c, M);
        const log = []; let us = 0, mh = 1, n = 0, lw = 0, mx = 0, skill = .5;
        while (n++ < 30 * 60 * 30) {
          const S = __rn.S;
          if (!document.getElementById('endScr').hidden) break;
          if (!document.getElementById('pickScr').hidden) { const B = [...document.querySelectorAll('#pkL .pick')]; const q = B.find(x => /普通|稀有|史詩|傳說/.test(x.innerText)) || B[0]; q.click(); continue; }
          if (n % 3 === 1) {
            const L = S.L; let fx = 0, fz = 0, close = 0; for (const e of S.fs) { const d = Math.hypot(e.x - L.x, e.z - L.z); if (d < 5) { const w = (e.f.boss ? 3 : 1) / Math.max(.4, d - e.f.r) ** 1.5; fx -= (e.x - L.x) / d * w; fz -= (e.z - L.z) / d * w; if (d < 2.6 + e.f.r) close++; } }
            const A = __rn.ALT.map(a => ({ a, need: a.cost(a.num) - a.p })), want = S.hs.length < 5 ? A[0] : A.slice().sort((x, y) => x.need - y.need)[0];
            let tx, tz, stay = 0; if (S.gem >= Math.min(want.need, 40)) { tx = want.a.x; tz = want.a.z; if (Math.hypot(tx - L.x, tz - L.z) < 1.5 && close < 6) stay = 1; } else { let bd = 1e9; for (const q of S.gs) { const d = Math.hypot(q.x - L.x, q.z - L.z); if (d < bd) { bd = d; tx = q.x; tz = q.z; } } if (tx == null) { tx = 0; tz = 0; } }
            const d = Math.hypot(tx - L.x, tz - L.z) || 1; let x = (tx - L.x) / d + fx * .9, z = (tz - L.z) / d + fz * .9; const rr = Math.hypot(L.x, L.z); if (rr > 29) { x -= L.x / rr; z -= L.z / rr; } const m = Math.hypot(x, z) || 1; if (stay) __rn.setMove(0, 0); else __rn.setMove(x / m, z / m);
            S.hs.forEach((h, i) => { if (h.mana >= 100 && (close > 3 || S.boss || h.hp < h.mhp * .5)) __rn.ult(i); });
          }
          __rn.update(1 / 30); const LL = __rn.S.L; mh = Math.min(mh, LL.hp / LL.mhp); if (__rn.S.used && !us) { log.push('羽'); } us = __rn.S.used; if (S.wave === M && n % 1800 === 0 && S.boss) { const q = S.boss, nd = Math.min(...S.hs.filter(h => !h.down).map(h => Math.hypot(h.x - q.x, h.z - q.z))); log.push(`[王血${Math.round(q.hp)} 位${q.x.toFixed(0)},${q.z.toFixed(0)} 隊長${LL.x.toFixed(0)},${LL.z.toFixed(0)} 最近${nd.toFixed(1)} 隊${S.hs.map(h => h.cls + (h.down ? '倒' : '')).join('/')}]`); } mx = Math.max(mx, S.fs.length);
          if (S.wave !== lw) { lw = S.wave; log.push(`${lw}:${S.hs.length}人/殺${S.kills}/lv${S.lv}/低${Math.round(mh * 100)}`); mh = 1; }
        }
        const S = __rn.S; return `${S.won === true ? 'WIN ' : 'lose'} w${S.wave} t${Math.round(S.t)} max${mx} 魔晶${S.got} altars ${__rn.ALT.map(a => a.num)} | ${log.join(' ')}`;
      }, [c, +(process.argv[4] || 30), process.argv[5] ? ['kni','sum','dru','alc','bar'] : []]); console.log(c, r);
    }
  })); await b.close();
})();
