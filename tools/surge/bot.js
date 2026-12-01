const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const c = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 664 } });
  for (const race of (process.argv[2] || 'human,plant,orca').split(',')) {
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + require('path').resolve(__dirname, '../../surge.html')); await p.waitForTimeout(400);
    await p.evaluate(r => { localStorage.clear(); }, race);
    await p.reload(); await p.waitForTimeout(400);
    await p.click(`[data-race="${race}"]`); await p.click('#goBtn');
    const r = await p.evaluate(() => {
      const Q = window.__sv;
      // 簡單的自動駕駛: 躲開附近敵人和子彈, 沒危險時去撿經驗晶, 被包圍時衝刺
      window.__botInput = () => {
        const P = Q.P, R = Q.R; let x = 0, y = 0;
        for (const f of R.foes) { const dx = P.x - f.x, dy = P.y - f.y, d = Math.hypot(dx, dy); if (d < 260) { const w = (260 - d) / 260 * (f.boss ? 3 : 1); x += dx / d * w * 3; y += dy / d * w * 3; } }
        for (const e of R.eshots) { const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy); if (d < 120) { x += dx / d * 2; y += dy / d * 2; } }
        let gb = null, gd = 1e9; for (const q of R.gems) { const d = Math.hypot(q.x - P.x, q.y - P.y); if (d < gd) { gd = d; gb = q; } }
        if (gb && gd < 700) { x += (gb.x - P.x) / gd * 1.2; y += (gb.y - P.y) / gd * 1.2; }
        const m = Math.hypot(x, y); return m ? { x: x / m, y: y / m, mag: 1 } : { x: 0, y: 0, mag: 0 };
      };
      let t = 0; const log = [];
      while (t < 1500 && Q.R && !Q.R.over && !Q.P.dead && !Q.R.won) {
        if (!document.getElementById('lvlScr').hidden) { document.querySelector('#cards [data-pick]').click(); continue; }
        Q.paused = false; Q.update(1 / 30); t += 1 / 30;
        const near = Q.R.foes.filter(f => Math.hypot(f.x - Q.P.x, f.y - Q.P.y) < 90).length; if (near >= 3 && Q.P.dashCd <= 0) { document.getElementById('dashBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }
        if (Math.abs(t % 120) < 1 / 30) log.push(`${Math.round(t)}s w${Q.R.wave} lv${Q.P.lv} hp${Math.round(Q.P.hp)}/${Math.round(Q.P.hpMax)} foes${Q.R.foes.length}`);
      }
      return { t: Math.round(t), wave: Q.R.wave, lv: Q.P.lv, kills: Q.R.kills, dead: Q.P.dead, won: Q.R.won, weap: JSON.stringify(Q.P.weap), pass: JSON.stringify(Q.P.pass), log: log.join(' | ') };
    });
    console.log(race, JSON.stringify(r));
    await p.close();
  }
  console.log(errs.slice(0, 5)); await b.close();
})();
