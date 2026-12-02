"""Build space3d.html (星際艦長 3D) from space.html.

The 3D version is its own game on the site (own card, own save slots sc3-slot-*, own online rooms),
but it shares every rule with the 2D game: this script copies space.html and only
changes how the world is drawn. Run it again after space.html changes:

    python3 tools/space3d/build.py

What changes:
- Babylon.js is loaded from jsDelivr, and a second canvas (#cv3) sits under the 2D canvas.
- tools/space3d/r3.js is inserted just before render(). It draws ships, pirates, NPCs, rocks,
  stations, planets, stars, gates and the background in 3D with a 45-degree orthographic camera.
- render() skips the 2D drawing of those objects and squashes its y axis by sin(45 deg) so
  lasers, explosions, labels and arrows still line up with the 3D world.
- If Babylon.js cannot load (or WebGL is missing), R3 is null and the game draws exactly like 2D.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
src = open(os.path.join(ROOT, 'space.html'), encoding='utf-8').read()
r3 = open(os.path.join(HERE, 'r3.js'), encoding='utf-8').read()
s = src


def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit(f'build failed: expected {count} match(es), found {n}:\n{old[:120]}')
    s = s.replace(old, new)


# title and home-screen name
s = re.sub(r'<title>星際艦長</title>', '<title>星際艦長 3D</title>', s, count=1)

# 3D 版是獨立的一款 (使用者 2026-12-01 要求): 自己的存檔欄位和連線房間, 不跟 2D 版共用
rep("const slotKey = i => 'sc-slot-' + i;", "const slotKey = i => 'sc3-slot-' + i;")
rep("const old = store.get('sc-save');", "const old = store.get('sc3-save');")
rep("'hannibal-space-'", "'hannibal-space3d-'")
rep('<div class="title">星際艦長</div>', '<div class="title">星際艦長 3D</div>')

# 3D canvas under the 2D one, and the engine script before the game script
rep('<canvas id="cv"></canvas>', '<canvas id="cv3"></canvas><canvas id="cv"></canvas>')
rep('#cv { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }',
    '#cv, #cv3 { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }\n#cv3 { outline: none; }')
first_game_script = s.index('<script>', s.index('<canvas id="cv3">'))
s = s[:first_game_script] + '<script src="https://cdn.jsdelivr.net/npm/babylonjs@6.49.0/babylon.js"></script>\n' + s[first_game_script:]

# R3 lives in a var so resize() can test it before the 3D code has run
rep("  const cv = $('cv'), g = cv.getContext('2d');", "  const cv = $('cv'), g = cv.getContext('2d');\n  var R3 = null, SQ3 = 1;   // 3D 版: 見 render() 前面")
rep('function resize() { DPR = Math.min(2.5, devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR; }',
    'function resize() { DPR = Math.min(2.5, devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR; if (R3) R3.resize(); }')

# insert the 3D module just before render()
rep('  function render() {\n', r3 + '\n  function render() {\n')

# ---- render(): skip 2D drawing of what 3D now draws ----
rep("    g.fillStyle = '#02050b'; g.fillRect(0, 0, VW, VH);\n    if (!W || !pl) return;",
    "    if (R3) g.clearRect(0, 0, VW, VH); else { g.fillStyle = '#02050b'; g.fillRect(0, 0, VW, VH); }\n    if (!W || !pl) { if (R3) R3.blank(); return; }")
rep('    drawBackground(cx, cy);\n    g.save();\n    g.translate(VW / 2, VH / 2); g.scale(zoom, zoom); g.translate(-cx, -cy);',
    '    if (R3) R3.sync(zoom, cx, cy); else drawBackground(cx, cy);\n    g.save();\n    g.translate(VW / 2, VH / 2); g.scale(zoom, zoom * SQ3); g.translate(-cx, -cy);')
rep('const vw = VW / zoom / 2 + 200, vh = VH / zoom / 2 + 200;', 'const vw = VW / zoom / 2 + 200, vh = VH / zoom / SQ3 / 2 + 200;')
rep('      for (const o of W.stars) if (vis(o.x, o.y, o.r * 4)) drawStar(o, t);', '      if (!R3) for (const o of W.stars) if (vis(o.x, o.y, o.r * 4)) drawStar(o, t);')
rep('        drawPlanetAt(q.spr, q.x, q.y, q.r);', '        if (!R3) drawPlanetAt(q.spr, q.x, q.y, q.r);')
rep('      drawPlanetAt((W.i + 7) % SYS.length, pp.x, pp.y, pp.r);', '      if (!R3) drawPlanetAt((W.i + 7) % SYS.length, pp.x, pp.y, pp.r);')
# gates: keep only the name label in 2D
a = s.index('    for (const gt of W.gates) if (vis(gt.x, gt.y, 200)) {')
b = s.index("      g.fillStyle = '#cfeaff'; g.font = '900 26px", a)
body_start = s.index('\n', a) + 1
s = s[:body_start] + '      if (!R3) {\n' + s[body_start:b] + '      }\n' + s[b:]
# station: keep the dashed safe-zone circle and the name
rep('    if (W.station) drawStation(W.station.x, W.station.y, performance.now() / 1000);',
    "    if (W.station) { if (!R3) drawStation(W.station.x, W.station.y, performance.now() / 1000); else { const x = W.station.x, y = W.station.y; g.strokeStyle = 'rgba(63,224,255,.12)'; g.lineWidth = 2; g.setLineDash([12, 14]); g.beginPath(); g.arc(x, y, 650, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#9fe8ff'; g.font = '900 24px \"Noto Sans TC\", sans-serif'; g.textAlign = 'center'; g.fillText(SYS[W.i].station, x, y - 250); } }")
rep('    if (W.base) { g.save(); g.globalAlpha = .45; drawPirateBase(W.base.x, W.base.y, 0); g.restore(); }',
    '    if (W.base && !R3) { g.save(); g.globalAlpha = .45; drawPirateBase(W.base.x, W.base.y, 0); g.restore(); }')
rep('    for (const r of W.rocks) if (vis(r.x, r.y, r.r)) drawRock(r);', '    if (!R3) for (const r of W.rocks) if (vis(r.x, r.y, r.r)) drawRock(r);')
rep("      const ev = W.event; g.save(); g.translate(ev.x, ev.y); g.rotate(.4); drawShip(g, ev.k, SHIPS[ev.k].size, null, { race: ev.race }); g.restore();",
    "      const ev = W.event; if (!R3) { g.save(); g.translate(ev.x, ev.y); g.rotate(.4); drawShip(g, ev.k, SHIPS[ev.k].size, null, { race: ev.race }); g.restore(); }")
rep("      drawShip(g, 'p' + p.t, p.size, PIR[p.t].col, { thrust: .6, flash: p.hit > 0 });", "      if (!R3) drawShip(g, 'p' + p.t, p.size, PIR[p.t].col, { thrust: .6, flash: p.hit > 0 });")
rep("        g.save(); g.translate(o.dx, o.dy); g.rotate(o.da); drawShip(g, o.cls, sz, RACES[o.race].cols[o.cls], { thrust: o.th, race: o.race }); g.restore();",
    "        if (!R3) { g.save(); g.translate(o.dx, o.dy); g.rotate(o.da); drawShip(g, o.cls, sz, RACES[o.race].cols[o.cls], { thrust: o.th, race: o.race }); g.restore(); }")
rep("      drawShip(g, S.cls, s.size, st().col, { thrust: pl.thrust, race: S.race });", "      if (!R3) drawShip(g, S.cls, s.size, st().col, { thrust: pl.thrust, race: S.race });")
# NPCs: ship body in 3D, lights and health bar stay 2D
a = s.index('  function drawNpc(n, t) {')
b = s.index('    // 巡邏艦的閃燈', a)
seg = s[a:b]
seg = seg.replace('    g.save(); g.translate(n.x, n.y); g.rotate(n.a);', '    if (!R3) { g.save(); g.translate(n.x, n.y); g.rotate(n.a);', 1)
seg = seg.replace('    g.restore();\n', '    g.restore(); }\n', 1)
s = s[:a] + seg + s[b:]
# ship showcase (R3V in r3.js): a button on the station screen, and tapping a ship picture in the shipyard
rep("  var R3 = null, SQ3 = 1;", "  var R3 = null, SQ3 = 1, R3V = null;")
rep('<span class="money2" id="stMoney"></span></h2>',
    '<span class="money2" id="stMoney"></span><button type="button" id="view3d" style="font:inherit;font-size:13px;font-weight:800;border:0;border-radius:999px;padding:6px 12px;margin-left:8px;background:#1e7bd8;color:#fff;cursor:pointer">🔍 3D 看我的船</button></h2>')
rep("    $('pane').querySelectorAll('canvas[data-ship]').forEach(c => { const k = +c.dataset.ship, x = c.getContext('2d'); x.translate(96, 60); const sz = 20 + k * 7; drawShip(x, k, sz, null, { thrust: .5, race: S.race }); });",
    "    $('pane').querySelectorAll('canvas[data-ship]').forEach(c => { const k = +c.dataset.ship, x = c.getContext('2d'); x.translate(96, 60); const sz = 20 + k * 7; drawShip(x, k, sz, null, { thrust: .5, race: S.race }); if (R3V) { c.style.cursor = 'zoom-in'; c.title = '點一下用 3D 看'; c.onclick = () => R3V.open(S.race, k, shipName(k), SHIPS[k].en + '・船廠展示'); } });")
rep('  function render() {\n', "  if (R3V) $('view3d').onclick = () => R3V.open(S.race, S.cls, shipName(S.cls), (S.name || '') + '艦長的船・' + SHIPS[S.cls].en);\n  else $('view3d').hidden = true;\n  function render() {\n")

# ---- 星海水母 (3D 版限定, 取代太空美人魚) ----
jelly = open(os.path.join(HERE, 'jelly_rules.js'), encoding='utf-8').read()
rep('  function render() {\n', jelly + '\n  function render() {\n')
a = s.index('    W = { i, rocks, npcs: [], npcT: 0,')
b = s.index('\n', a)
s = s[:a] + s[a:b] + ' W.jelly = jellyFor(i);' + s[b:]
rep('    // 寶藏\n', '    updateJelly(dt);\n    // 寶藏\n')
rep("    if (sy.danger <= 2 && (S.time - (S.lastMermaid || -999)) > 300 && !W.mermaid) {", "    if (false) {   // 3D 版: 美人魚換成星海水母 (見 updateJelly)")
rep("    if (W.mermaid) targets.push(", "    if (W.jelly && !pl.dead && pl.hull < st().hull * .7 && W.jelly.cd <= 0) targets.push({ x: W.jelly.x, y: W.jelly.y, col: '#b8a0ff', label: '🪼' });\n    if (W.mermaid) targets.push(")
rep("    if (W.chest) { const [x, y] = P(W.chest.x, W.chest.y); mg.fillStyle = '#ffd860';",
    "    if (W.jelly) { const [x, y] = P(W.jelly.x, W.jelly.y); mg.fillStyle = W.jelly.cd > 0 ? '#6a5a9a' : '#c8a8ff'; mg.beginPath(); mg.arc(x, y, 4, 0, 7); mg.fill(); }\n    if (W.chest) { const [x, y] = P(W.chest.x, W.chest.y); mg.fillStyle = '#ffd860';")
# healing light between the jellyfish and the ship (2D layer), and a simple 2D jellyfish when 3D is off
rep("    // 太空美人魚\n",
    "    if (W.jelly) { const j = W.jelly, tt = performance.now() / 1000;\n"
    "      if (!R3) { g.save(); g.globalCompositeOperation = 'lighter'; const jg = g.createRadialGradient(j.x, j.y, 0, j.x, j.y, 120); jg.addColorStop(0, 'rgba(190,160,255,.6)'); jg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = jg; g.beginPath(); g.arc(j.x, j.y, 120, 0, 7); g.fill(); g.strokeStyle = 'rgba(170,150,255,.5)'; g.lineWidth = 3; for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(j.x + (k - 6) * 14, j.y + 20); for (let q = 1; q <= 8; q++) g.lineTo(j.x + (k - 6) * 14 + Math.sin(tt * 2 + k + q) * 8, j.y + 20 + q * 22); g.stroke(); } g.restore(); }\n"
    "      if (j.heal) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(200,180,255,${.25 + .2 * Math.sin(tt * 6 + k)})`; g.lineWidth = 10 - k * 3; g.beginPath(); g.moveTo(j.x, j.y + 40); g.quadraticCurveTo((j.x + pl.x) / 2 + Math.sin(tt * 3 + k) * 30, (j.y + pl.y) / 2, pl.x, pl.y); g.stroke(); } const hg = g.createRadialGradient(pl.x, pl.y, 0, pl.x, pl.y, 70); hg.addColorStop(0, 'rgba(200,180,255,.45)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hg; g.beginPath(); g.arc(pl.x, pl.y, 70, 0, 7); g.fill(); g.restore(); }\n"
    "    }\n    // 太空美人魚\n")

# off-screen arrows use screen distance, which is squashed vertically
rep('const dx = (t.x - cx) * zoom, dy = (t.y - cy) * zoom;', 'const dx = (t.x - cx) * zoom, dy = (t.y - cy) * zoom * SQ3;')

out = os.path.join(ROOT, 'space3d.html')
open(out, 'w', encoding='utf-8').write(s)
print('wrote', out, len(s), 'bytes')
