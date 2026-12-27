// 符文遠征隊造型檢查: node tools/rune/model.js 輸出.png  (所有角色和怪物排在一張圖上)
const { chromium } = require('playwright'); const PAGE = 'file://' + require('path').resolve(__dirname, '../../rune.html');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1130 } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto(PAGE); await p.waitForTimeout(500);
  await p.evaluate(() => {
    __rn.engine.stopRenderLoop(); document.body.innerHTML = '<canvas id="q" width="1500" height="1130" style="position:fixed;inset:0"></canvas>'; const X = document.getElementById('q').getContext('2d'); X.fillStyle = '#2b3f4c'; X.fillRect(0, 0, 1500, 1130);
    const put = (k, f, a, x, y, z) => { const s = __rn.spr(k, f, a), u = 42 * z; X.drawImage(s.c, x - s.ox * u, y - s.oy * u, s.w * u, s.h * u); };
    Object.keys(__rn.CLS).forEach((k, i) => { put(k, 0, 0, 75 + i * 148, 250, 1.35); put(k, 2, 0, 50 + i * 148, 420, .9); put(k, 3, 2, 115 + i * 148, 420, .9); });
    ['slime', 'ember', 'bat', 'goblin', 'skel', 'dkn', 'golem', 'wolf', 'garg', 'bear'].forEach((k, i) => put(k, 2, 0, 75 + i * 148, 620, 1));
    ['king', 'magma', 'storm', 'lich', 'lord', 'colo'].forEach((k, i) => put(k, 1, 0, 130 + i * 250, 1060, 1));
  });
  await p.screenshot({ path: process.argv[2] || 'models.png' }); await b.close();
})();
