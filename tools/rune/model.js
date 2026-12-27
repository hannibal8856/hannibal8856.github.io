// 符文遠征隊造型檢查: BABYLON=路徑 node tools/rune/model.js 輸出.png  (十種職業排一排的近照)
// 先準備 Babylon: 在任一個暫存資料夾 npm pack babylonjs@6.49.0, 解開後把 package/babylon.js 的路徑放進環境變數 BABYLON
const { chromium } = require('playwright'); const PAGE = 'file://' + require('path').resolve(__dirname, '../../rune.html');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n')[1]));
  await p.route('**/babylon.js', r => r.fulfill({ path: process.env.BABYLON, contentType: 'text/javascript' })); await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto(PAGE); await p.waitForTimeout(500);
  await p.evaluate(() => { __rn.start('war'); const S = __rn.S; __rn.engine.stopRenderLoop(); const ks = Object.keys(__rn.CLS); ks.slice(1).forEach(k => S.hs.push(__rn.newHero(k, 0, false)));
    S.hs.forEach((h, i) => { h.x = (i % 5 - 2) * 2.3; h.z = i < 5 ? 2.2 : -2.2; h.a = -Math.PI / 2 + .45; h.mv = i % 2 === 0; h.bob = 1; h.lead = false; });
    const c = __rn.scene.activeCamera; __rn.draw(0); c.radius = 10.5; c.beta = 1.25; c.target.set(0, 1.1, 0); document.getElementById('hud').hidden = document.getElementById('party').hidden = document.getElementById('toast').hidden = true; document.getElementById('labels').hidden = true; __rn.scene.render(); __rn.scene.render(); });
  await p.screenshot({ path: process.argv[2] || 'models.png' }); await b.close();
})();
