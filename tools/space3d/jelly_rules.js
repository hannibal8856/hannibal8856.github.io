  // ---------- 星海水母 (3D 版限定, 2026-12-02 使用者要求, 取代太空美人魚) ----------
  // 每個星系固定有一隻, 在出生點附近慢慢漂. 發現玩家的船受傷 (900 以內) 就漂過來, 260 以內慢慢修好船體並提高士氣 (最多 +20, 可以超過上限),
  // 修好後休息 150 秒. 也會修附近受傷的友軍 NPC.
  function jellyFor(i) {
    const R = prng((S.seed || 1) * 31 + i * 7919 + 17);
    let x = 0, y = 0;
    for (let k = 0; k < 30; k++) {
      const a = R() * 6.283, d = 1600 + R() * 2600; x = Math.cos(a) * d; y = Math.sin(a) * d;
      const okSun = !W.stars || W.stars.every(o => Math.hypot(x - o.x, y - o.y) > o.r + 900);
      const okGate = W.gates.every(gt => Math.hypot(x - gt.x, y - gt.y) > 600);
      if (okSun && okGate) break;
    }
    return { x0: x, y0: y, x, y, ph: R() * 50, cd: 0, boost: 0, heal: false, seen: false };
  }
  function updateJelly(dt) {
    const j = W.jelly; if (!j || !pl) return;
    j.ph += dt; j.cd = Math.max(0, j.cd - dt);
    const s = st(), d = Math.hypot(pl.x - j.x, pl.y - j.y);
    const hurt = !pl.dead && pl.hull < s.hull * .98;
    let tx = j.x0 + Math.cos(j.ph * .07) * 260, ty = j.y0 + Math.sin(j.ph * .05) * 200;
    if (hurt && j.cd <= 0 && d < 900) { tx = pl.x; ty = pl.y - 40; if (!j.seen) { j.seen = true; toast('🪼 星海水母發現你的船受傷了，正朝你漂過來'); } }
    const dx = tx - j.x, dy = ty - j.y, dd = Math.hypot(dx, dy);
    if (dd > 4) { const v = Math.min(dd, (j.seen ? 110 : 35) * dt); j.x += dx / dd * v; j.y += dy / dd * v; }
    j.heal = false;
    if (hurt && j.cd <= 0 && d < 260) {
      j.heal = true;
      pl.hull = Math.min(s.hull, pl.hull + s.hull * .12 * dt);
      const add = Math.min(20 - j.boost, 8 * dt); if (add > 0) { j.boost += add; S.morale = Math.min(100, S.morale + add); }
      if (Math.random() < dt * 6) W.floaters.push({ x: pl.x + rnd(-30, 30), y: pl.y - 50, t: 1, text: pick(['✚', '✦', '♥']), col: '#c8b8ff' });
      if (pl.hull >= s.hull * .98) {
        j.cd = 150; j.seen = false; snd('mermaid');
        showMsg('🪼 星海水母', `巨大的水母用發光的觸手輕輕包住你的船，船殼上的裂痕一道道合起來了。船員們看著窗外一閃一閃的光，心情變得很平靜。<br><b>船體修好了</b>，士氣 +${Math.round(j.boost)}（可以超過上限，之後會慢慢回到上限）。`);
        j.boost = 0;
      }
    } else if (!hurt) j.seen = false;
    // 也會幫附近受傷的友軍
    for (const n of W.npcs) if (n.hp < n.hp0 && Math.hypot(n.x - j.x, n.y - j.y) < 260) n.hp = Math.min(n.hp0, n.hp + n.hp0 * .1 * dt);
  }
