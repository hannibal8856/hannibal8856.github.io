  // ---------- 3D 世界 (Babylon.js) ----------
  // 規則和 2D 版完全一樣; 這裡只把太空中的物體畫成 3D. 雷射, 爆炸, 文字, 箭頭, 搖桿仍由原本的 2D 程式畫在上面那層透明畫布.
  // 座標: 遊戲的 (x, y) 對應 3D 的 (x, 0, -y); 正交相機 45 度往下看, 北方永遠在上面, 所以 2D 疊層只要把 y 壓扁成 sin 45°.
  // 3D 零件工具箱: 遊戲畫面和船艦展示共用 (每個 scene 各做一份)
  function makeKit(scene, glow) {
    const B = window.BABYLON, MB = B.MeshBuilder, V = (x, y, z) => new B.Vector3(x, y, z), C3 = h => B.Color3.FromHexString(h);
    // ---- materials ----
    const mats = new Map();
    function mat(key, col, o = {}) {
      if (mats.has(key)) return mats.get(key);
      const m = new B.StandardMaterial(key, scene);
      m.diffuseColor = C3(col); m.specularColor = C3(o.spec || '#5a6478'); m.specularPower = o.pow || 48;
      if (o.em) m.emissiveColor = C3(o.em);
      if (o.flat) { m.disableLighting = true; m.emissiveColor = C3(o.em || col); }
      if (o.alpha != null) m.alpha = o.alpha;
      if (o.tex) m.diffuseTexture = o.tex;
      if (o.emTex) { m.emissiveTexture = o.emTex; }
      if (o.back) m.backFaceCulling = false;
      mats.set(key, m); return m;
    }
    function dyn(name, w, h, draw) { const t = new B.DynamicTexture(name, { width: w, height: h }, scene, true); draw(t.getContext(), w, h); t.update(); return t; }
    const glowMat = (key, col) => mat(key, '#000000', { em: col, flat: true });

    // ---- background: nebula and stars on a plane fixed behind everything, with a slow parallax ----
    const bgTex = {};
    function bgTexture(i) {
      if (bgTex[i]) return bgTex[i];
      const col = SYS[i].color || '#3a5a9a';
      const t = dyn('bg' + i, 1024, 1024, (x, w, h) => {
        x.fillStyle = '#03060d'; x.fillRect(0, 0, w, h);
        const R = prng(77 + i);
        for (let k = 0; k < 14; k++) { const px = R() * w, py = R() * h, r = 120 + R() * 280, gg = x.createRadialGradient(px, py, 0, px, py, r); gg.addColorStop(0, hexA(col, .16)); gg.addColorStop(1, hexA(col, 0)); x.fillStyle = gg; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { x.save(); x.translate(ox, oy); x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.restore(); } }
        for (let k = 0; k < 1300; k++) { const b = R(); x.fillStyle = `rgba(${200 + b * 55},${215 + b * 40},255,${.25 + b * .75})`; const s = b > .985 ? 2.6 : b > .9 ? 1.6 : 1; x.fillRect(R() * w, R() * h, s, s); }
      });
      t.wrapU = t.wrapV = B.Texture.WRAP_ADDRESSMODE; t.uScale = t.vScale = 2;
      return bgTex[i] = t;
    }

    // ---- shared helpers ----
    const along = m => { m.rotation.z = -Math.PI / 2; return m; };   // cylinder axis Y -> X (ship nose is +X)
    function part(m, material, parent, pos, rot, sc) { m.material = material; m.parent = parent; if (pos) m.position = pos; if (rot) m.rotation = rot; if (sc) m.scaling = sc; m.isPickable = false; return m; }
    function finish(root) { root.getChildMeshes().forEach(m => { m.isPickable = false; m.alwaysSelectAsActiveMesh = false; }); root.setEnabled(false); return root; }
    let tplN = 0;

    // ---- ship models, unit size (2D size = 1): about 2.6 long, nose toward +X ----
    // ---- 人類船 (2026-12-02 照使用者的概念圖重做): 斜切裝甲船身, 面板紋理和凹凸, 多面玻璃艦橋, 雙管砲塔, 1~3 具大引擎 ----
    let hullMaps = null;
    function panelMaps() {
      if (hullMaps) return hullMaps;
      const N = 1024, cH = document.createElement('canvas'); cH.width = cH.height = N;
      const h = cH.getContext('2d'), R = prng(4242);
      const alb = dyn('hullAlb', N, N, (a) => {
        a.fillStyle = '#8f969e'; a.fillRect(0, 0, N, N); h.fillStyle = '#808080'; h.fillRect(0, 0, N, N);
        // split into panels again and again, each with its own shade
        const rects = [[0, 0, N, N]];
        for (let i = 0; i < 260; i++) { const k = Math.floor(R() * rects.length), [x, y, w, hh] = rects[k]; if (w < 40 && hh < 40) continue; rects.splice(k, 1); if (w > hh) { const c = Math.round(w * (.3 + R() * .4)); rects.push([x, y, c, hh], [x + c, y, w - c, hh]); } else { const c = Math.round(hh * (.3 + R() * .4)); rects.push([x, y, w, c], [x, y + c, w, hh - c]); } }
        for (const [x, y, w, hh] of rects) {
          const v = 128 + (R() - .5) * 40, warm = R() < .06; a.fillStyle = warm ? `rgb(${v + 10},${v},${v - 12})` : `rgb(${v},${v + 4},${v + 10})`; a.fillRect(x, y, w, hh);
          h.fillStyle = `rgb(${120 + R() * 20 | 0},${120},${120})`; h.fillRect(x, y, w, hh);
          // dirt toward one corner
          const gg = a.createLinearGradient(x, y, x + w, y + hh); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(1, `rgba(20,22,28,${R() * .25})`); a.fillStyle = gg; a.fillRect(x, y, w, hh);
          // rivets along the edges
          if (w > 60 && hh > 60 && R() < .5) for (let t = 8; t < w - 4; t += 16) for (const yy of [y + 6, y + hh - 6]) { a.fillStyle = 'rgba(40,44,52,.6)'; a.fillRect(x + t, yy, 3, 3); h.fillStyle = '#c8c8c8'; h.fillRect(x + t, yy, 3, 3); }
          // vents
          if (w > 70 && hh > 40 && R() < .12) { for (let t = 0; t < 6; t++) { a.fillStyle = '#3a3f48'; a.fillRect(x + 10, y + 10 + t * 6, w * .5, 3); h.fillStyle = '#404040'; h.fillRect(x + 10, y + 10 + t * 6, w * .5, 3); } }
          // warning stripes
          if (w > 60 && hh > 24 && R() < .05) { a.save(); a.beginPath(); a.rect(x + 6, y + 6, Math.min(70, w - 12), 14); a.clip(); for (let t = -20; t < 90; t += 12) { a.fillStyle = '#e8a020'; a.beginPath(); a.moveTo(x + 6 + t, y + 20); a.lineTo(x + 12 + t, y + 20); a.lineTo(x + 18 + t, y + 6); a.lineTo(x + 12 + t, y + 6); a.fill(); } a.restore(); }
          if (R() < .025) { a.fillStyle = '#9a3028'; a.fillRect(x + 4, y + 4, Math.min(w - 8, 50), Math.min(hh - 8, 10)); }
        }
        // panel seams: dark lines in colour, grooves in height
        a.strokeStyle = 'rgba(30,34,40,.85)'; a.lineWidth = 2.5; h.strokeStyle = '#303030'; h.lineWidth = 3;
        for (const [x, y, w, hh] of rects) { a.strokeRect(x + 1, y + 1, w - 2, hh - 2); h.strokeRect(x + 1, y + 1, w - 2, hh - 2); }
      });
      // height -> normal map
      const hd = h.getImageData(0, 0, N, N).data;
      const nrm = dyn('hullNrm', N, N, (a) => {
        const out = a.createImageData(N, N), o = out.data, H = (x, y) => hd[(((y + N) % N) * N + ((x + N) % N)) * 4] / 255;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          let nx = (H(x - 1, y) - H(x + 1, y)) * 3, ny = (H(x, y - 1) - H(x, y + 1)) * 3, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
          const i = (y * N + x) * 4; o[i] = (nx * .5 + .5) * 255; o[i + 1] = (ny * .5 + .5) * 255; o[i + 2] = (nz * .5 + .5) * 255; o[i + 3] = 255;
        }
        a.putImageData(out, 0, 0);
      });
      return hullMaps = { alb, nrm };
    }
    function hullMat(key, tint, uv) {
      if (mats.has(key)) return mats.get(key);
      const { alb, nrm } = panelMaps(), m = new B.StandardMaterial(key, scene), src = (t) => t.getContext().canvas;
      const ta = dyn(key + 'A', 1024, 1024, a => a.drawImage(src(alb), 0, 0)), tn = dyn(key + 'N', 1024, 1024, a => a.drawImage(src(nrm), 0, 0));
      ta.wrapU = ta.wrapV = tn.wrapU = tn.wrapV = B.Texture.WRAP_ADDRESSMODE; ta.uScale = tn.uScale = uv[0]; ta.vScale = tn.vScale = uv[1];
      m.diffuseTexture = ta; m.bumpTexture = tn; m.bumpTexture.level = .9; m.diffuseColor = C3(tint); m.specularColor = C3('#9aa6b8'); m.specularPower = 40;
      mats.set(key, m); return m;
    }
    // beveled cross-section swept along X; t = 0 stern, 1 bow
    function bevelHull(name, L, Wd, Hh, bev, x0, profile) {
      const b = bev, shape = [[Wd / 2 - b, Hh / 2], [Wd / 2, Hh / 2 - b], [Wd / 2, -Hh / 2 + b], [Wd / 2 - b, -Hh / 2], [-Wd / 2 + b, -Hh / 2], [-Wd / 2, -Hh / 2 + b], [-Wd / 2, Hh / 2 - b], [-Wd / 2 + b, Hh / 2], [Wd / 2 - b, Hh / 2]].map(([z, y]) => V(z, y, 0));
      const n = 24, path = []; for (let i = 0; i <= n; i++) path.push(V(x0 + i / n * L, 0, 0));
      const m = MB.ExtrudeShapeCustom(name, { shape, path, scaleFunction: i => Math.max(.02, profile(i / n)), rotationFunction: () => 0, cap: B.Mesh.CAP_ALL }, scene);
      m.convertToFlatShadedMesh(); return m;
    }
    // merge every part that shares a material, so a whole ship is only a few draw calls
    function mergeByMaterial(root) {
      const groups = new Map();
      for (const m of root.getChildMeshes(false)) { if (m.metadata === 'eng' || !m.material) continue; m.computeWorldMatrix(true); const k = m.material; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); }
      for (const [, list] of groups) { if (list.length < 2) continue; const mm = B.Mesh.MergeMeshes(list, true, true, undefined, false, false); if (mm) { mm.parent = root; mm.isPickable = false; } }
    }
    function humanShip(k) {
      const r = new B.TransformNode('tplH' + k + '_' + (tplN++), scene);
      const L = 2.4 + k * .1, Wd = .64 + k * .05, Hh = .3 + k * .015, x0 = -L / 2 - .1;
      const hull = hullMat('hHullHD', '#c4c8ce', [2, 1]), hull2 = hullMat('hHull2HD', '#a2a8b0', [1.5, 1.5]), dark = hullMat('hDarkHD', '#5a6068', [2, 2]);
      const glass = mat('hGlassHD', '#0c2a44', { em: '#2f8fe0', spec: '#ffffff', pow: 200 }), win = glowMat('hWinHD', '#6fc4ff'), gold = mat('hGold', '#b08a3a', { spec: '#ffe0a0', pow: 90 }), nozzle = mat('hNoz', '#2a2e36', { spec: '#606878', pow: 30 }), red = mat('hRed', '#9a3028');
      const prof = t => t > .7 ? 1 - (t - .7) / .3 * .82 : t < .08 ? .88 + t * 1.5 : 1;
      part(bevelHull('hull', L, Wd, Hh, .1, x0, prof), hull, r);
      // upper deck and superstructure
      part(bevelHull('deck', L * .7, Wd * .6, Hh * .55, .05, x0 + L * .1, t => t > .75 ? 1 - (t - .75) / .25 * .7 : 1), hull2, r, V(0, Hh / 2 + Hh * .2, 0));
      part(bevelHull('keel', L * .62, Wd * .55, Hh * .4, .04, x0 + L * .12, t => t > .8 ? 1 - (t - .8) / .2 * .6 : 1), dark, r, V(0, -Hh / 2 - Hh * .15, 0));
      if (k >= 1) part(bevelHull('tower', L * .18, Wd * .38, Hh * .6, .04, x0 + L * .25, () => 1), hull2, r, V(0, Hh / 2 + Hh * .6, 0));
      // faceted glass bridge at the bow
      const br = part(MB.CreateSphere('br', { diameter: 1, segments: 3 }, scene), glass, r, V(x0 + L * .74, Hh * .34, 0), null, V(L * .2, Hh * .55, Wd * .5)); br.convertToFlatShadedMesh();
      // side armour plates and sponsons
      const R = prng(77 + k), nPl = 3 + k;
      for (const s of [-1, 1]) {
        for (let i = 0; i < nPl; i++) { const x = x0 + L * (.12 + i * (.55 / nPl)), p = part(MB.CreateBox('pl', { width: L * .5 / nPl * 1.4, height: Hh * .75, depth: .05 }, scene), i % 2 ? hull2 : hull, r, V(x, (R() - .5) * .04, s * (Wd / 2 + .02))); p.rotation.x = s * -.18; }
        part(MB.CreateBox('fin', { width: L * .22, height: .05, depth: .28 + k * .03 }, scene), hull2, r, V(x0 + L * .14, 0, s * (Wd / 2 + .14))).rotation.y = s * .35;
        // window rows
        for (let i = 0; i < 5 + k * 2; i++) part(MB.CreateBox('w', { width: .035, height: .022, depth: .01 }, scene), win, r, V(x0 + L * (.2 + i * (.5 / (5 + k * 2))), Hh * .12, s * (Wd / 2 + .052)));
        part(MB.CreateBox('red', { width: .16, height: .05, depth: .02 }, scene), red, r, V(x0 + L * .2, Hh * .3, s * (Wd / 2 + .04)));
      }
      // turrets: housing on a base with twin barrels
      const guns = SHIPS[k].guns;
      for (let i = 0; i < guns; i++) {
        const s = i % 2 ? 1 : -1, x = x0 + L * (.62 - (i >> 1) * (.45 / Math.max(1, Math.ceil(guns / 2)))), z = s * Wd * .33, y = Hh / 2 + .02;
        const t = new B.TransformNode('tur', scene); t.parent = r; t.position = V(x, y, z);
        part(MB.CreateCylinder('tb', { height: .05, diameter: .2, tessellation: 10 }, scene), dark, t);
        part(MB.CreateBox('th', { width: .2, height: .08, depth: .15 }, scene), hull2, t, V(0, .06, 0)).convertToFlatShadedMesh();
        for (const q of [-.035, .035]) along(part(MB.CreateCylinder('bar', { height: .3, diameter: .022, tessellation: 6 }, scene), nozzle, t, V(.24, .07, q)));
      }
      // antennas and small greebles on the deck
      for (const [x, y, hgt] of [[x0 + L * .78, Hh / 2 + .02, .22], [x0 + L * .36, Hh / 2 + Hh * .9, .3], [x0 + L * .32, Hh / 2 + Hh * .9, .2]]) part(MB.CreateCylinder('ant', { height: hgt, diameterTop: 0, diameterBottom: .03, tessellation: 5 }, scene), nozzle, r, V(x, y + hgt / 2, 0));
      for (const s of [-1, 1]) part(MB.CreateCylinder('antD', { height: .2, diameterTop: 0, diameterBottom: .025, tessellation: 5 }, scene), nozzle, r, V(x0 + L * .5, -Hh / 2 - .15, s * Wd * .25), V(Math.PI, 0, 0));
      for (let i = 0; i < 10 + k * 4; i++) part(MB.CreateBox('g', { width: .04 + R() * .1, height: .02 + R() * .04, depth: .03 + R() * .08 }, scene), R() < .5 ? dark : hull2, r, V(x0 + L * (.15 + R() * .55), Hh / 2 + Hh * .48, (R() - .5) * Wd * .55));
      if (k >= 1) part(MB.CreateSphere('dome', { diameter: .14, segments: 8, slice: .5 }, scene), hull2, r, V(x0 + L * .3, Hh / 2 + Hh * .9, 0));
      // engines: segmented pods with a gold ring and a glowing nozzle
      const E = HUMAN_ENG(k), er = .13 + k * .018;
      for (const y of E.ys) {
        const z = y * Wd * 1.9;
        const pod = new B.TransformNode('pod', scene); pod.parent = r; pod.position = V(x0 + .05, 0, z);
        along(part(MB.CreateCylinder('p1', { height: .55, diameter: er * 2.3, tessellation: 12 }, scene), dark, pod, V(-.05, 0, 0))).convertToFlatShadedMesh();
        along(part(MB.CreateCylinder('p2', { height: .22, diameterTop: er * 2.3, diameterBottom: er * 2.6, tessellation: 12 }, scene), hull2, pod, V(-.4, 0, 0))).convertToFlatShadedMesh();
        const ring = part(MB.CreateTorus('ring', { diameter: er * 2.35, thickness: .03, tessellation: 20 }, scene), gold, pod, V(-.25, 0, 0)); ring.rotation.z = Math.PI / 2;
        along(part(MB.CreateCylinder('noz', { height: .12, diameterTop: er * 2.2, diameterBottom: er * 1.7, tessellation: 14 }, scene), nozzle, pod, V(-.56, 0, 0)));
        const disc = part(MB.CreateDisc('nd', { radius: er * .85, tessellation: 16 }, scene), glowMat('hNozGlow', '#5fb8ff'), pod, V(-.63, 0, 0)); disc.rotation.y = Math.PI / 2;
        part(MB.CreateSphere('eg', { diameter: er * 1.6, segments: 8 }, scene), glowMat('hEng', '#58b8ff'), pod, V(-.7, 0, 0)).metadata = 'eng';
        if (Math.abs(z) > .01) part(MB.CreateBox('strut', { width: .4, height: .06, depth: Math.abs(z) }, scene), dark, r, V(x0 + .1, 0, z / 2));
      }
      mergeByMaterial(r);
      // MergeMeshes disposes the originals; keep only the merged meshes and the engine glows
      return finish(r);
    }
    // ---- 樹人船 (2026-12-02 照使用者的圖): 葉形紫色玻璃艙裡一棵大樹和小平台, 船尾是金色樹枝編成的骨架和藍色光球引擎, 兩側葉片鰭 ----
    let leafClumpT = null, leafFinT = null;
    function leafClumpTex() {
      if (leafClumpT) return leafClumpT;
      const R = prng(808);
      leafClumpT = dyn('shipLeafClump', 256, 256, (x, w) => {
        x.clearRect(0, 0, w, w);
        for (let i = 0; i < 160; i++) { const a = R() * 6.283, d = Math.pow(R(), .6) * w * .42, s = 6 + R() * 9, g2 = 130 + R() * 100; x.fillStyle = `rgba(${g2 * .6 + R() * 50 | 0},${g2 | 0},${30 + R() * 40 | 0},${.8 + R() * .2})`; x.save(); x.translate(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d); x.rotate(R() * 6.283); x.beginPath(); x.ellipse(0, 0, s, s * .45, 0, 0, 7); x.fill(); x.restore(); }
        for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(255,240,170,.9)'; x.beginPath(); x.arc(w / 2 + (R() - .5) * w * .7, w / 2 + (R() - .5) * w * .7, 2 + R() * 2, 0, 7); x.fill(); }
      });
      leafClumpT.hasAlpha = true; return leafClumpT;
    }
    function leafFinTex() {
      if (leafFinT) return leafFinT;
      // u along the leaf (base -> tip), v across it; veins in gold on pale translucent green
      leafFinT = dyn('shipLeafFin', 256, 128, (x, w, h) => {
        x.clearRect(0, 0, w, h);
        const gg = x.createLinearGradient(0, 0, w, 0); gg.addColorStop(0, 'rgba(200,230,170,.55)'); gg.addColorStop(1, 'rgba(235,240,200,.4)'); x.fillStyle = gg; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(230,190,90,1)'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke();
        x.lineWidth = 2; for (let i = 1; i < 9; i++) { const u = i / 9 * w; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(u, h / 2); x.quadraticCurveTo(u + 14, h / 2 + s * h * .25, u + 26, h / 2 + s * h * .48); x.stroke(); } }
        x.strokeStyle = 'rgba(255,220,120,1)'; x.lineWidth = 5; x.strokeRect(1, 1, w - 2, h - 2);
      });
      leafFinT.hasAlpha = true; return leafFinT;
    }
    function plantShip(k) {
      const r = new B.TransformNode('tplP' + k + '_' + (tplN++), scene), R = prng(31 + k), L = 1.3 + k * .03;
      // hull profile along X: t = 0 stern, 1 bow tip
      const hullR = t => t < .12 ? .24 + t * 1.6 : t < .55 ? .43 + (t - .12) * .3 : .56 * Math.pow(Math.max(0, 1 - Math.pow((t - .55) / .45, 1.6)), .75);
      const X = t => -L + t * 2 * L * 1.04;
      // purple glass envelope (lathe around Y, then turned so Y points to the bow)
      const prof = []; for (let i = 0; i <= 30; i++) { const t = i / 30; prof.push(V(Math.max(.001, hullR(t)), X(t), 0)); }
      const glass = MB.CreateLathe('pEnv', { shape: prof, tessellation: 28, sideOrientation: B.Mesh.DOUBLESIDE }, scene);
      glass.rotation.z = -Math.PI / 2; glass.scaling.x = .82;
      const gm = new B.StandardMaterial('pEnvM', scene); gm.diffuseColor = C3('#9a8aff'); gm.specularColor = C3('#ffffff'); gm.specularPower = 160; gm.alpha = .06; gm.emissiveColor = C3('#100830');
      gm.emissiveFresnelParameters = new B.FresnelParameters(); gm.emissiveFresnelParameters.leftColor = C3('#000000'); gm.emissiveFresnelParameters.rightColor = C3('#8a78e0'); gm.emissiveFresnelParameters.power = 2.5;
      gm.opacityFresnelParameters = new B.FresnelParameters(); gm.opacityFresnelParameters.leftColor = C3('#000000'); gm.opacityFresnelParameters.rightColor = B.Color3.White(); gm.opacityFresnelParameters.power = 3;
      part(glass, gm, r); glow.addExcludedMesh(glass);
      // golden woven branches over the lower and rear hull
      const goldM = mat('pGoldBark', '#b08a4a', { spec: '#ffe0a0', pow: 50, em: '#2a1a08' }), tubes = [];
      const nb = 10 + k * 2;
      for (let i = 0; i < nb; i++) {
        const a0 = (i / nb) * 6.283, path = [];
        for (let j = 0; j <= 14; j++) { const t = .02 + j / 14 * .62, a = a0 + Math.sin(t * 9 + i) * .55 * (i % 2 ? 1 : -1), rr = hullR(t) * .97; if (Math.sin(a) > .45 && t > .3) break; path.push(V(X(t), Math.sin(a) * rr * .82, Math.cos(a) * rr)); }
        if (path.length > 2) tubes.push(MB.CreateTube('br', { path, radius: .022 + (i % 3) * .008, tessellation: 5, cap: B.Mesh.NO_CAP }, scene));
      }
      const lattice = B.Mesh.MergeMeshes(tubes, true, true); part(lattice, goldM, r);
      // glowing blue orbs in the stern act as engines
      const orbM = glowMat('pOrb', '#8fb8ff');
      for (let i = 0; i < 3 + (k > 2 ? 2 : 0); i++) { const a = i / (3 + (k > 2 ? 2 : 0)) * 6.283; part(MB.CreateSphere('orb', { diameter: .14, segments: 8 }, scene), orbM, r, V(X(.1), Math.sin(a) * .12, Math.cos(a) * .14)); }
      part(MB.CreateSphere('eg', { diameter: .18, segments: 10 }, scene), glowMat('pEng', '#7a9cff'), r, V(X(0) - .06, 0, 0)).metadata = 'eng';
      // the tree: trunk, a few branches, a broad canopy of leaf clumps
      const barkM = mat('pTrunk', '#8a6438', { spec: '#3a2a18', pow: 20, em: '#1a1006' }), tx = X(.62);
      part(MB.CreateCylinder('trunk', { height: .5, diameterTop: .08, diameterBottom: .16, tessellation: 8 }, scene), barkM, r, V(tx, -.05, 0));
      const brs = [];
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, path = [V(tx, .1, 0), V(tx + Math.cos(a) * .12, .22, Math.sin(a) * .12), V(tx + Math.cos(a) * .28, .3, Math.sin(a) * .26)]; brs.push(MB.CreateTube('tb', { path, radius: .025, tessellation: 5 }, scene)); }
      part(B.Mesh.MergeMeshes(brs, true, true), barkM, r);
      const leafM = new B.StandardMaterial('pCanopy', scene); leafM.diffuseTexture = leafClumpTex(); leafM.useAlphaFromDiffuseTexture = true; leafM.backFaceCulling = false; leafM.transparencyMode = B.Material.MATERIAL_ALPHATEST; leafM.alphaCutOff = .4; leafM.emissiveColor = C3('#4a5a14'); leafM.specularColor = C3('#202010');
      const clumps = [], nC = 40 + k * 8;
      for (let i = 0; i < nC; i++) {
        const a = R() * 6.283, d = Math.sqrt(R()) * .4, p = MB.CreatePlane('lc', { size: .26 + R() * .16 }, scene);
        p.position = V(tx + Math.cos(a) * d * 1.1, .26 + R() * .14 - d * .2, Math.sin(a) * d * .85); p.rotation = V(Math.PI / 2 + (R() - .5) * .8, R() * 6.283, (R() - .5) * .6); clumps.push(p);
      }
      // terraces with little trees and waterfalls between the tree and the stern
      const terM = mat('pTerrace', '#c8a060', { spec: '#ffe0a0', pow: 40, em: '#201408' }), fallM = glowMat('pFall', '#bfe8ff');
      for (let i = 0; i < 2 + (k > 1 ? 1 : 0); i++) {
        const x = X(.42 - i * .1), z = (i % 2 ? 1 : -1) * .12;
        part(MB.CreateCylinder('ter', { height: .025, diameter: .3, tessellation: 12 }, scene), terM, r, V(x, -.08 - i * .05, z));
        for (let j = 0; j < 3; j++) { const p = MB.CreatePlane('lc', { size: .12 }, scene); p.position = V(x + (R() - .5) * .16, -.02 - i * .05, z + (R() - .5) * .16); p.rotation = V(Math.PI / 2, R() * 6, 0); clumps.push(p); }
        part(MB.CreatePlane('fall', { width: .04, height: .16 }, scene), fallM, r, V(x - .12, -.15 - i * .05, z), V(0, Math.PI / 2, 0));
      }
      const canopy = B.Mesh.MergeMeshes(clumps, true, true); part(canopy, leafM, r);
      // leaf fins sweeping back from the sides (pairs, more on bigger ships)
      const finM = new B.StandardMaterial('pFinM', scene); finM.diffuseTexture = leafFinTex(); finM.useAlphaFromDiffuseTexture = true; finM.backFaceCulling = false; finM.emissiveColor = C3('#3a3418'); finM.specularColor = C3('#fff0c0'); finM.specularPower = 60;
      const nf = 2 + Math.min(2, k >> 1);
      for (let i = 0; i < nf; i++) for (const s of [-1, 1]) {
        const x0 = X(.42 - i * .14), len = .7 + k * .05 - i * .08, A = [], Bq = [];
        for (let j = 0; j <= 12; j++) { const u = j / 12, wdt = Math.sin(u * Math.PI) * .13 * (1 - u * .3); const bx = x0 - u * len * .8, bz = s * (hullR(.4 - i * .14) * .8 + u * len * .75), by = -.02 + u * .08 * (i % 2 ? 1 : -1); A.push(V(bx + wdt, by, bz + s * wdt * .3)); Bq.push(V(bx - wdt, by, bz - s * wdt * .3)); }
        part(MB.CreateRibbon('fin', { pathArray: [A, Bq], sideOrientation: B.Mesh.DOUBLESIDE }, scene), finM, r);
      }
      // a small leaf ornament at the bow tip
      { const A = [], Bq = []; for (let j = 0; j <= 8; j++) { const u = j / 8, wdt = Math.sin(u * Math.PI) * .07; A.push(V(X(.9) + u * .3, .04 + wdt, 0)); Bq.push(V(X(.9) + u * .3, .04 - wdt, 0)); } part(MB.CreateRibbon('tipLeaf', { pathArray: [A, Bq], sideOrientation: B.Mesh.DOUBLESIDE }, scene), finM, r); }
      // light streaming out behind
      const strM = glowMat('pStream', '#4a4ad0'); strM.alpha = .35;
      for (let i = 0; i < 3; i++) { const c = MB.CreateCylinder('str', { height: .9, diameterTop: .14, diameterBottom: .01, tessellation: 8 }, scene); along(c); part(c, strM, r, V(X(0) - .5, (i - 1) * .06, (i - 1) * .1)); }
      return finish(r);
    }
    let orcaSkin = null;
    function orcaShip(k) {
      const r = new B.TransformNode('tplO' + k + '_' + (tplN++), scene), L = 2.5;
      if (!orcaSkin) orcaSkin = dyn('orcaSkin', 512, 512, (g2, w, h) => {
        const X = u => u * w, Y = v => (1 - v) * h;
        g2.fillStyle = '#1e242e'; g2.fillRect(0, 0, w, h);
        g2.fillStyle = '#e9edf2'; g2.beginPath(); g2.moveTo(X(.5), Y(.98)); for (let v = .98; v >= .08; v -= .02) g2.lineTo(X(.36 - .04 * Math.sin(v * 9)), Y(v)); for (let v = .08; v <= .98; v += .02) g2.lineTo(X(.64 + .04 * Math.sin(v * 9)), Y(v)); g2.fill();
        for (const u of [.2, .8]) { g2.beginPath(); g2.ellipse(X(u), Y(.86), w * .07, h * .045, 0, 0, 7); g2.fill(); }
        g2.strokeStyle = '#3fd0ff'; g2.lineWidth = 5; g2.beginPath(); g2.moveTo(X(0), Y(.05)); g2.lineTo(X(0), Y(.9)); g2.stroke(); g2.beginPath(); g2.moveTo(X(1), Y(.05)); g2.lineTo(X(1), Y(.9)); g2.stroke();
        g2.fillStyle = '#6fe0ff'; for (const u of [.13, .87]) for (const v of [.6, .48, .34]) { g2.beginPath(); g2.ellipse(X(u), Y(v), w * .03, h * .04, 0, 0, 7); g2.fill(); }
      });
      const skinM = mat('oSkin', '#ffffff', { tex: orcaSkin, spec: '#8aa0c0', pow: 80, back: true });
      skinM.emissiveTexture = orcaSkin; skinM.emissiveColor = new B.Color3(.18, .2, .24);
      const shape = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; shape.push(V(Math.sin(a) * .5, Math.cos(a) * .34, 0)); }
      const path = []; for (let i = 0; i <= 30; i++) path.push(V(-L / 2 + i / 30 * L, 0, 0));
      const rad = t => t < .62 ? .14 + .86 * Math.pow(Math.sin(t / .62 * Math.PI / 2), 1.3) : Math.sqrt(Math.max(0, 1 - Math.pow((t - .62) / .38, 2.2)));
      part(MB.ExtrudeShapeCustom('ob', { shape, path, scaleFunction: i => rad(i / 30), rotationFunction: () => 0, cap: B.Mesh.NO_CAP }, scene), skinM, r);
      const fin = mat('oFin', '#1e242e', { spec: '#8aa0c0', pow: 80, back: true }), white = mat('oWhite', '#e9edf2', { back: true }), glass = mat('oGlass', '#0e3550', { em: '#4fc8ff', back: true });
      const ribbon = (lead, trail, m) => { const A = [], Bp = []; for (let i = 0; i <= 10; i++) { A.push(lead(i / 10)); Bp.push(trail(i / 10)); } return part(MB.CreateRibbon('rb', { pathArray: [A, Bp], sideOrientation: B.Mesh.DOUBLESIDE }, scene), m, r); };
      for (const s of [1, -1]) {
        ribbon(t => V(.35 - .9 * t - .2 * t * t, -.05, s * (.4 + 1.0 * Math.sin(t * Math.PI / 2))), t => V(-.2 - .75 * t * t - .4 * t, -.05, s * (.38 + 1.02 * Math.pow(t, 1.4))), fin);
        ribbon(t => V(-.2 - .95 * t - .2 * t * t, -.04, s * (.38 + 1.02 * Math.pow(t, 1.4))), t => V(-.26 - .97 * t - .22 * t * t, -.04, s * (.36 + 1.0 * Math.pow(t, 1.4))), white);
        ribbon(t => V(-L / 2 + .15 - .35 * t - .25 * t * t, 0, s * (.05 + .85 * Math.sin(t * Math.PI / 2))), t => V(-L / 2 - .15 - .1 * t - .35 * t * t, 0, s * (.02 + .9 * Math.pow(t, 1.3))), glass);
      }
      ribbon(t => V(.1 - .4 * t - .1 * t * t, .3 + .38 * Math.sin(t * Math.PI / 2), 0), t => V(-.45 - .05 * t - .1 * t * t, .28 + .4 * Math.pow(t, 1.2), 0), fin);
      part(MB.CreateSphere('eg', { diameter: .22, segments: 8 }, scene), glowMat('oEng', '#5fd0ff'), r, V(-L / 2 - .08, 0, 0)).metadata = 'eng';
      return finish(r);
    }
    function pirateShip(t) {
      const r = new B.TransformNode('tplX' + t + '_' + (tplN++), scene), big = t >= 3, rust = mat('xRust' + t, PIR[t].col, { spec: '#3a2018', pow: 16 }), dark = mat('xDark', '#2a2224'), red = glowMat('xRed', '#ff3030');
      const body = part(MB.CreateCylinder('b', { height: 2.2, diameterTop: .05, diameterBottom: .9, tessellation: 6 }, scene), rust, r); along(body); body.scaling.x = .55;
      part(MB.CreateBox('d', { width: 1.2, height: .2, depth: .5 }, scene), dark, r, V(-.3, .12, 0));
      for (const s of [-1, 1]) {
        const w = part(MB.CreateCylinder('w', { height: .9 + (big ? .4 : 0), diameterTop: 0, diameterBottom: .35, tessellation: 4 }, scene), rust, r, V(-.35, 0, s * .55)); w.rotation.x = s * 1.9; w.scaling.z = .3;
        if (big) { const w2 = part(MB.CreateCylinder('w2', { height: .7, diameterTop: 0, diameterBottom: .28, tessellation: 4 }, scene), rust, r, V(.25, 0, s * .4)); w2.rotation.x = s * 2.2; w2.scaling.z = .3; }
        part(MB.CreateSphere('l', { diameter: .12, segments: 6 }, scene), red, r, V(.2, .12, s * .2));
      }
      part(MB.CreateSphere('eg', { diameter: .3, segments: 8 }, scene), glowMat('xEng', '#ff8a3a'), r, V(-1.15, 0, 0)).metadata = 'eng';
      return finish(r);
    }
    function freighter(race) {
      const r = new B.TransformNode('tplF' + race + '_' + (tplN++), scene);
      if (race === 'plant') {
        // 樹人運輸船 (2026-12-02, 照樹人船和樹人站的風格): 金色樹枝編成的長骨架, 夾著三顆紫色玻璃貨艙 (裡面是發光的種子貨物), 船首玻璃泡裡一棵小樹, 船尾葉片鰭和藍色光流
        const gold = mat('pGoldBark', '#b08a4a', { spec: '#ffe0a0', pow: 50, em: '#2a1a08' }), R = prng(4711);
        const glassM = new B.StandardMaterial('fGlassP', scene); glassM.diffuseColor = C3('#9a8aff'); glassM.specularColor = C3('#ffffff'); glassM.specularPower = 160; glassM.alpha = .08; glassM.emissiveColor = C3('#100830'); glassM.backFaceCulling = false;
        glassM.emissiveFresnelParameters = new B.FresnelParameters(); glassM.emissiveFresnelParameters.leftColor = C3('#000000'); glassM.emissiveFresnelParameters.rightColor = C3('#8a78e0'); glassM.emissiveFresnelParameters.power = 2.5;
        glassM.opacityFresnelParameters = new B.FresnelParameters(); glassM.opacityFresnelParameters.leftColor = C3('#000000'); glassM.opacityFresnelParameters.rightColor = B.Color3.White(); glassM.opacityFresnelParameters.power = 2.5;
        const seedM = glowMat('fSeed', '#ffcf6a'), seedM2 = glowMat('fSeed2', '#9fe8a0');
        const tubes = [];
        // spine and woven branches around the pods
        tubes.push(MB.CreateTube('sp', { path: [V(-1.35, 0, 0), V(-.6, .05, 0), V(.2, -.03, 0), V(1, .03, 0), V(1.35, 0, 0)], radius: .05, tessellation: 6 }, scene));
        const pods = [[-.62, .34], [.0, .38], [.62, .32]];
        for (const [px, pr] of pods) {
          const pod = part(MB.CreateSphere('pod', { diameter: pr * 2, segments: 16 }, scene), glassM, r, V(px, .02, 0), null, V(1.15, .85, .85)); glow.addExcludedMesh(pod);
          for (let k = 0; k < 7; k++) part(MB.CreateSphere('seed', { diameter: .09 + R() * .07, segments: 6 }, scene), k % 3 ? seedM : seedM2, r, V(px + (R() - .5) * pr * 1.1, (R() - .6) * pr * .7, (R() - .5) * pr * .9));
          for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + R() * .3, path = []; for (let q = 0; q <= 10; q++) { const u = q / 10, ang = a + Math.sin(u * 3.14) * .5, x = px - pr * 1.15 + u * pr * 2.3, rr = Math.sin(u * 3.14) * pr * .9 + .02; path.push(V(x, Math.sin(ang) * rr * .9, Math.cos(ang) * rr * .9)); } tubes.push(MB.CreateTube('wv', { path, radius: .018, tessellation: 5 }, scene)); }
        }
        part(B.Mesh.MergeMeshes(tubes, true, true), gold, r);
        // bow: glass bubble with a little tree
        part(MB.CreateSphere('bowG', { diameter: .5, segments: 16 }, scene), glassM, r, V(1.25, .08, 0), null, V(1.3, 1, 1));
        part(MB.CreateCylinder('trunk', { height: .22, diameterTop: .03, diameterBottom: .06, tessellation: 6 }, scene), mat('pTrunk', '#8a6438', { spec: '#3a2a18', pow: 20, em: '#1a1006' }), r, V(1.25, 0, 0));
        const leafM = new B.StandardMaterial('fCanopy', scene); leafM.diffuseTexture = leafClumpTex(); leafM.useAlphaFromDiffuseTexture = true; leafM.backFaceCulling = false; leafM.transparencyMode = B.Material.MATERIAL_ALPHATEST; leafM.alphaCutOff = .4; leafM.emissiveColor = C3('#4a5a14');
        const cl = []; for (let k = 0; k < 10; k++) { const a = R() * 6.283, d = R() * .12, q = MB.CreatePlane('lc', { size: .16 + R() * .08 }, scene); q.position = V(1.25 + Math.cos(a) * d, .14 + R() * .06, Math.sin(a) * d); q.rotation = V(Math.PI / 2 + (R() - .5) * .8, R() * 6, 0); cl.push(q); }
        // small leafy tufts growing on the branches
        for (let k = 0; k < 8; k++) { const q = MB.CreatePlane('lc', { size: .14 }, scene); q.position = V(-1 + R() * 2, .28 + R() * .1, (R() - .5) * .5); q.rotation = V(Math.PI / 2, R() * 6, 0); cl.push(q); }
        part(B.Mesh.MergeMeshes(cl, true, true), leafM, r);
        // leaf fins at the stern
        const finM = new B.StandardMaterial('fFinM', scene); finM.diffuseTexture = leafFinTex(); finM.useAlphaFromDiffuseTexture = true; finM.backFaceCulling = false; finM.emissiveColor = C3('#3a3418');
        for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { const A = [], Bq = []; for (let q = 0; q <= 10; q++) { const u = q / 10, w = Math.sin(u * Math.PI) * .1; const bx = -1 - i * .15 - u * .55, bz = sd * (.25 + u * .55); A.push(V(bx + w, (i ? .1 : -.05) * u, bz)); Bq.push(V(bx - w, (i ? .1 : -.05) * u, bz)); } part(MB.CreateRibbon('fin', { pathArray: [A, Bq], sideOrientation: B.Mesh.DOUBLESIDE }, scene), finM, r); }
        // blue orbs and a light stream
        for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283; part(MB.CreateSphere('orb', { diameter: .1, segments: 6 }, scene), glowMat('pOrb', '#8fb8ff'), r, V(-1.3, Math.sin(a) * .08, Math.cos(a) * .08)); }
        const strM = glowMat('pStream', '#4a4ad0'); strM.alpha = .35; const c = MB.CreateCylinder('str', { height: .8, diameterTop: .12, diameterBottom: .01, tessellation: 8 }, scene); along(c); part(c, strM, r, V(-1.8, 0, 0));
      }
      else if (race === 'orca') { const sk = mat('fOrca', '#1e242e', { spec: '#8aa0c0', pow: 60 }), glass = mat('fBub', '#2a7fb0', { em: '#1f5f88', alpha: .75 }); part(MB.CreateSphere('w', { diameter: 1, segments: 12 }, scene), sk, r, null, null, V(2.2, .55, .8)); part(MB.CreateSphere('bub', { diameter: .8, segments: 12 }, scene), glass, r, V(-.1, .35, 0)); }
      else { const frame = mat('fFrame', '#7a8494'), cols = ['#c0452f', '#2f7dc0', '#d0a02a', '#3a9a5a']; part(MB.CreateBox('sp', { width: 2.4, height: .12, depth: .16 }, scene), frame, r); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) part(MB.CreateBox('ct', { width: .5, height: .3, depth: .32 }, scene), mat('fC' + i, cols[(i + (s > 0 ? 1 : 0)) % 4]), r, V(.8 - i * .55, 0, s * .2)); part(MB.CreateBox('cab', { width: .4, height: .3, depth: .5 }, scene), frame, r, V(1.3, .05, 0)); }
      part(MB.CreateSphere('eg', { diameter: .26, segments: 8 }, scene), glowMat('fEng', '#7fd8ff'), r, V(-1.3, 0, 0)).metadata = 'eng';
      return finish(r);
    }
    const tpl = new Map();
    function template(key, make) { if (!tpl.has(key)) tpl.set(key, make()); return tpl.get(key); }
    function shipTemplate(race, k) { return template('s' + race + k, () => race === 'plant' ? plantShip(k) : race === 'orca' ? orcaShip(k) : humanShip(k)); }
    // 船艦畫在第 1 組: 天體, 太空站, 小行星 (第 0 組) 畫完後清掉深度再畫船, 所以船永遠在最上面, 不會被行星或恆星擋住
    function spawn(t) { const n = t.instantiateHierarchy(null, { doNotInstantiate: true }); n.setEnabled(true); n.getChildMeshes().forEach(m => { m.isPickable = false; m.renderingGroupId = 1; if (m.metadata === 'eng') (n.metadata || (n.metadata = { eng: [] })).eng.push(m); }); return n; }

    // ---- rocks: a few lumpy templates shared by instances ----
    const rockTpl = [];
    function rockTemplate(i, crystal) {
      const key = (crystal ? 'c' : 'r') + (i % 6);
      if (rockTpl[key]) return rockTpl[key];
      const m = MB.CreateIcoSphere('rock' + key, { radius: 1, subdivisions: 2, flat: true, updatable: true }, scene);
      const pos = m.getVerticesData(B.VertexBuffer.PositionKind), R = prng(900 + (i % 6) + (crystal ? 50 : 0));
      const bump = new Map();
      for (let j = 0; j < pos.length; j += 3) { const key2 = pos[j].toFixed(3) + pos[j + 1].toFixed(3) + pos[j + 2].toFixed(3); if (!bump.has(key2)) bump.set(key2, .72 + R() * .45); const s = bump.get(key2); pos[j] *= s; pos[j + 1] *= s * .7; pos[j + 2] *= s; }
      m.updateVerticesData(B.VertexBuffer.PositionKind, pos); const nm = []; B.VertexData.ComputeNormals(pos, m.getIndices(), nm); m.updateVerticesData(B.VertexBuffer.NormalKind, nm);
      m.material = crystal ? mat('rockC', '#4a3a5e', { spec: '#3a2a50', pow: 12 }) : mat('rockR', '#7a6e62', { spec: '#2a2420', pow: 6 });
      if (crystal) for (let c = 0; c < 4; c++) { const cr = MB.CreateCylinder('cr', { height: .9, diameterTop: 0, diameterBottom: .28, tessellation: 5 }, scene); cr.material = glowMat('crys', '#c88cff'); cr.parent = m; cr.position = V((R() - .5) * .8, .45, (R() - .5) * .8); cr.rotation = V((R() - .5) * .9, 0, (R() - .5) * .9); }
      m.isPickable = false; m.setEnabled(false);
      return rockTpl[key] = m;
    }
    function spawnRock(r, idx) {
      const t = rockTemplate(idx, r.crystal);
      if (!r.crystal) { const n = t.createInstance('ri'); n.isPickable = false; return n; }
      const n = t.clone('rc', null, false); n.setEnabled(true); return n;
    }

    // ---- stations ----
    function station(type) {
      const r = new B.TransformNode('st' + type, scene), hull = mat('sHull', '#b8c2cf', { spec: '#d0dae8', pow: 64 }), dark = mat('sDark', '#3a4352'), lit = glowMat('sLit', '#7fe8ff'), win = glowMat('sWin', '#ffd88a');
      if (type === 'plant') {
        // 樹人太空站 (2026-12-02 照使用者的圖): 子彈形玻璃艙裡的一棵大樹, 樹冠一層一層, 發光的樹根往下散開, 底下流出藍紫色的光
        const R = prng(5);
        const leafTex = dyn('leafClump', 256, 256, (x, w) => {
          x.clearRect(0, 0, w, w);
          for (let i = 0; i < 140; i++) {
            const a = R() * 6.283, d = Math.pow(R(), .6) * w * .42, px = w / 2 + Math.cos(a) * d, py = w / 2 + Math.sin(a) * d, s = 7 + R() * 9, g2 = 120 + R() * 90;
            x.fillStyle = `rgba(${g2 * .55 + R() * 40 | 0},${g2 | 0},${30 + R() * 30 | 0},${.75 + R() * .25})`;
            x.save(); x.translate(px, py); x.rotate(R() * 6.283); x.beginPath(); x.ellipse(0, 0, s, s * .45, 0, 0, 7); x.fill(); x.restore();
          }
        });
        leafTex.hasAlpha = true;
        const leafM = new B.StandardMaterial('stLeaf', scene); leafM.diffuseTexture = leafTex; leafM.useAlphaFromDiffuseTexture = true; leafM.backFaceCulling = false;
        leafM.emissiveColor = C3('#1c2608'); leafM.specularColor = C3('#202810'); leafM.alphaCutOff = .4; leafM.transparencyMode = B.Material.MATERIAL_ALPHATEST;
        const barkTex = dyn('stBark', 256, 512, (x, w, h) => { x.fillStyle = '#4a3220'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${30 + R() * 40 | 0},${20 + R() * 25 | 0},10,.8)`; x.lineWidth = 2 + R() * 5; x.beginPath(); const xx = R() * w; x.moveTo(xx, 0); for (let y = 0; y <= h; y += 32) x.lineTo(xx + Math.sin(y * .02 + i) * 8, y); x.stroke(); } });
        const barkM = mat('stBarkM', '#ffffff', { tex: barkTex, spec: '#100c08' });
        // trunk
        part(MB.CreateCylinder('trunk', { height: 260, diameterTop: 18, diameterBottom: 46, tessellation: 16 }, scene), barkM, r, V(0, 70, 0));
        // crown: tiers of leaf clumps (crossed quads), narrowing toward the top like the picture
        const clumps = [];
        const tiers = 9;
        for (let t = 0; t < tiers; t++) {
          const k = t / (tiers - 1), y = 40 + k * 260, rad = 150 * (1 - k * .78) * (t % 2 ? .92 : 1), n = Math.round(8 + rad * .16);
          for (let i = 0; i < n; i++) {
            const a = i / n * 6.283 + R() * .4, d = rad * (.55 + R() * .45), sz = 70 - k * 30 + R() * 25;
            for (let q = 0; q < 2; q++) { const p = MB.CreatePlane('lc', { size: sz }, scene); p.position = V(Math.cos(a) * d, y + (R() - .5) * 26, Math.sin(a) * d); p.rotation = V((R() - .5) * 1.2, a + q * Math.PI / 2, (R() - .5) * .6); clumps.push(p); }
            if (R() < .5) { const p = MB.CreatePlane('lc', { size: sz * .8 }, scene); p.position = V(Math.cos(a) * d * .9, y + 14, Math.sin(a) * d * .9); p.rotation = V(Math.PI / 2, R() * 6.283, 0); clumps.push(p); }
          }
          // inner fill so the crown is not hollow
          for (let i = 0; i < 4; i++) { const p = MB.CreatePlane('lc', { size: rad * 1.1 }, scene); p.position = V(0, y, 0); p.rotation = V((R() - .5) * .4, i * .8, 0); clumps.push(p); }
        }
        const crown = B.Mesh.MergeMeshes(clumps, true, true); crown.material = leafM; crown.parent = r; crown.isPickable = false; glow.addExcludedMesh(crown);
        // glowing roots: branching tubes spreading out and down from the base of the trunk
        const rootM = glowMat('stRoot', '#8fb8f0'), tubes = [];
        function branch(p, dir, len, rad2, depth) {
          const path = [p.clone()]; let q = p.clone(), d = dir.clone();
          for (let i = 0; i < 5; i++) { d = d.add(V((R() - .5) * .5, -.12, (R() - .5) * .5)).normalize(); q = q.add(d.scale(len / 5)); path.push(q.clone()); }
          tubes.push(MB.CreateTube('rt', { path, radius: rad2, tessellation: 5, cap: B.Mesh.NO_CAP }, scene));
          if (depth > 0) for (let j = 0; j < 2 + (depth > 1 ? 1 : 0); j++) branch(path[2 + Math.floor(R() * 3)], d.add(V((R() - .5) * 1.4, -.2, (R() - .5) * 1.4)).normalize(), len * .6, rad2 * .55, depth - 1);
        }
        for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; branch(V(0, -55, 0), V(Math.cos(a), -.35, Math.sin(a)).normalize(), 130, 4, 2); }
        const roots = B.Mesh.MergeMeshes(tubes, true, true); roots.material = rootM; roots.parent = r; roots.isPickable = false;
        part(MB.CreateSphere('rootGlow', { diameter: 40, segments: 12 }, scene), glowMat('stRootCore', '#8fb8f0'), r, V(0, -60, 0), null, V(1.6, .5, 1.6));
        // streams of light flowing down below the roots
        const streamTex = dyn('stStream', 64, 512, (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(.15, 'rgba(170,180,255,.9)'); gg.addColorStop(1, 'rgba(70,60,220,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(0,0,0,${R() * .5})`; x.fillRect(R() * w, R() * h, 2 + R() * 6, 20 + R() * 60); } });
        streamTex.hasAlpha = true; streamTex.wrapV = B.Texture.WRAP_ADDRESSMODE;
        const streamM = new B.StandardMaterial('stStreamM', scene); streamM.disableLighting = true; streamM.emissiveColor = C3('#4a46c8'); streamM.alpha = .7; streamM.opacityTexture = streamTex; streamM.backFaceCulling = false; streamM.alphaMode = B.Engine.ALPHA_ADD;
        for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + R(), d = 18 + R() * 30, s = MB.CreateCylinder('stream', { height: 420, diameterTop: 30 + R() * 20, diameterBottom: 8, tessellation: 10, cap: B.Mesh.NO_CAP }, scene); s.material = streamM; s.parent = r; s.position = V(Math.cos(a) * d, -290, Math.sin(a) * d); s.isPickable = false; glow.addExcludedMesh(s); }
        // bullet-shaped glass capsule around everything
        const prof = []; for (let i = 0; i <= 24; i++) { const k = i / 24, y = -120 + k * 520, rr = k < .55 ? 175 : 175 * Math.sqrt(Math.max(0, 1 - Math.pow((k - .55) / .45, 2))); prof.push(V(rr, y, 0)); }
        const cap = MB.CreateLathe('capsule', { shape: prof, tessellation: 40, sideOrientation: B.Mesh.DOUBLESIDE }, scene);
        const capM = new B.StandardMaterial('stCap', scene); capM.diffuseColor = C3('#8fb0ff'); capM.specularColor = C3('#ffffff'); capM.specularPower = 120; capM.alpha = .05; capM.emissiveColor = C3('#0a1230');
        capM.emissiveFresnelParameters = new B.FresnelParameters(); capM.emissiveFresnelParameters.leftColor = C3('#9fb8ff'); capM.emissiveFresnelParameters.rightColor = C3('#000000'); capM.emissiveFresnelParameters.power = 3;
        capM.opacityFresnelParameters = new B.FresnelParameters(); capM.opacityFresnelParameters.leftColor = B.Color3.White(); capM.opacityFresnelParameters.rightColor = C3('#080808'); capM.opacityFresnelParameters.power = 2.5;
        cap.material = capM; cap.parent = r; cap.isPickable = false; glow.addExcludedMesh(cap);
        // twinkling stars around the crown
        const twinkles = [];
        for (let i = 0; i < 14; i++) { const a = R() * 6.283, s = part(MB.CreatePlane('tw', { size: 22 + R() * 18 }, scene), null, r, V(Math.cos(a) * (60 + R() * 110), 260 + R() * 150, Math.sin(a) * (60 + R() * 110))); s.billboardMode = B.Mesh.BILLBOARDMODE_ALL; twinkles.push(s); }
        const twTex = dyn('stTw', 128, 128, (x, w) => { x.clearRect(0, 0, w, w); x.translate(w / 2, w / 2); for (const [l, wd] of [[60, 3], [34, 2]]) for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 4 * (k ? 2 : 1)); const gg = x.createLinearGradient(-l, 0, l, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.5, 'rgba(255,255,255,1)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(-l, -wd / 2, l * 2, wd); } const c = x.createRadialGradient(0, 0, 0, 0, 0, 14); c.addColorStop(0, 'rgba(255,255,255,1)'); c.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = c; x.fillRect(-14, -14, 28, 28); });
        twTex.hasAlpha = true;
        const twM = new B.StandardMaterial('stTwM', scene); twM.disableLighting = true; twM.emissiveColor = C3('#e8e0ff'); twM.opacityTexture = twTex; twM.backFaceCulling = false; twM.alphaMode = B.Engine.ALPHA_ADD;
        twinkles.forEach(s => { s.material = twM; glow.addExcludedMesh(s); });
        r.scaling.setAll(.62);
        r.metadata = { tick: (t) => { streamTex.vOffset = t * .45; twinkles.forEach((s, i) => s.scaling.setAll(.5 + .5 * Math.abs(Math.sin(t * 1.7 + i * 1.3)))); } };
      } else if (type === 'orca') {
        const shell = mat('sShell', '#e8d8c8', { spec: '#ffffff', pow: 90 }), pearl = mat('sPearl', '#d8e8ff', { em: '#4a6a8a', spec: '#ffffff', pow: 120 }), coral = mat('sCoral', '#ff7a8a', { em: '#3a1018' }), water = mat('sWater', '#2a7fb0', { em: '#1f5f88', alpha: .5 });
        for (let i = 0; i < 6; i++) part(MB.CreateTorus('sh', { diameter: 320 - i * 45, thickness: 34 - i * 3, tessellation: 40 }, scene), shell, r, V(0, i * 18, 0));
        part(MB.CreateSphere('pe', { diameter: 110, segments: 20 }, scene), pearl, r, V(0, 90, 0));
        part(MB.CreateTorus('wa', { diameter: 420, thickness: 16, tessellation: 60 }, scene), water, r);
        for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; part(MB.CreateCylinder('co', { height: 70, diameterTop: 4, diameterBottom: 18, tessellation: 6 }, scene), coral, r, V(Math.cos(a) * 190, 30, Math.sin(a) * 190)); }
      } else if (type === 'trade') {
        part(MB.CreateCylinder('core', { height: 90, diameter: 150, tessellation: 8 }, scene), hull, r);
        part(MB.CreateTorus('band', { diameter: 152, thickness: 8, tessellation: 8 }, scene), lit, r, V(0, 30, 0));
        const cols = ['#c0452f', '#2f7dc0', '#d0a02a', '#3a9a5a'];
        for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, arm = part(MB.CreateBox('arm', { width: 200, height: 14, depth: 14 }, scene), dark, r, V(Math.cos(a) * 170, 0, Math.sin(a) * 170)); arm.rotation.y = -a; for (let j = 0; j < 3; j++) part(MB.CreateBox('ct', { width: 36, height: 22, depth: 26 }, scene), mat('fC' + ((i + j) % 4), cols[(i + j) % 4]), r, V(Math.cos(a) * (120 + j * 45), 18, Math.sin(a) * (120 + j * 45))).rotation.y = -a; }
      } else if (type === 'smuggler') {
        const rock = rockTemplate(3, false).clone('sr', r, false); rock.setEnabled(true); rock.scaling = V(170, 170, 170);
        for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; part(MB.CreateBox('sc', { width: 10, height: 120, depth: 10 }, scene), dark, r, V(Math.cos(a) * 190, 30, Math.sin(a) * 190)); part(MB.CreateSphere('l', { diameter: 14, segments: 6 }, scene), i % 2 ? glowMat('xRed', '#ff3030') : win, r, V(Math.cos(a) * 190, 95, Math.sin(a) * 190)); }
      } else if (String(type).startsWith('alien')) {
        const col = (typeof ALIENS !== 'undefined' && ALIENS[String(type).slice(6)] && ALIENS[String(type).slice(6)].col) || '#c88cff';
        const cr = mat('aCr' + type, '#2a2040', { em: col, alpha: .85 });
        for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, h = 120 + (i % 3) * 60; part(MB.CreateCylinder('sp', { height: h, diameterTop: 0, diameterBottom: 50, tessellation: 5 }, scene), cr, r, V(Math.cos(a) * (i ? 120 : 0), h / 2, Math.sin(a) * (i ? 120 : 0))); }
        part(MB.CreateTorus('ring', { diameter: 330, thickness: 6, tessellation: 50 }, scene), glowMat('aRing' + type, col), r, V(0, 60, 0));
      } else { // human: 2026-12-02 第二版, 盡量照使用者的圖: 暗鐵灰色厚外環, 十字主臂, 跨在環上的大機庫, 八角指揮塔和下垂塔柱, 貨櫃堆, 燃料槽, 太陽能板
        const H1 = hullMat('stHullA', '#8a8f96', [3, 3]), H2 = hullMat('stHullB', '#6c7178', [2, 2]), H3 = hullMat('stHullC', '#4a4e55', [2, 2]);
        const winB = glowMat('stWinB', '#3c86c8'), winY = glowMat('stWinY', '#d89038'), yel = mat('stYel', '#d8a020', { spec: '#ffe0a0', pow: 60 }), pad = mat('stPad', '#2e3238', { spec: '#202228' });
        const bcR = glowMat('stBeaconR', '#ff3a3a'), bcB = glowMat('stBeaconB', '#7fd0ff');
        const hz = dyn('stHaz', 128, 32, (x, w, h) => { x.fillStyle = '#2a2a2a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0a020'; for (let i = -2; i < 12; i++) { x.beginPath(); x.moveTo(i * 14, h); x.lineTo(i * 14 + 7, h); x.lineTo(i * 14 + 17, 0); x.lineTo(i * 14 + 10, 0); x.fill(); } });
        const haz = mat('stHazM', '#ffffff', { tex: hz, spec: '#303030' });
        const R = prng(2024), oct = (h, d) => MB.CreateCylinder('o', { height: h, diameter: d, tessellation: 8 }, scene);
        const P = (a, d, y = 0) => V(Math.cos(a) * d, y, Math.sin(a) * d);
        const block = (w, h, d, m, pos, ry = 0) => { const b = part(MB.CreateBox('bk', { width: w, height: h, depth: d }, scene), m, r, pos); b.rotation.y = ry; return b; };
        const spike = (pos, len, up) => part(MB.CreateCylinder('spk', { height: len, diameterTop: up ? 0 : 4, diameterBottom: up ? 4 : 0, tessellation: 5 }, scene), H3, r, pos.add(V(0, up ? len / 2 : -len / 2, 0)));
        const label = (text) => { const t = dyn('lbl' + text, 256, 64, (x, W2, H2) => { x.fillStyle = '#6a6f76'; x.fillRect(0, 0, W2, H2); x.fillStyle = '#e8ecf0'; x.font = '900 36px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W2 / 2, H2 / 2 + 2); }); return mat('lblM' + text, '#ffffff', { tex: t, spec: '#303030' }); };
        const winRow = (a, d, y, len, m) => block(len, 5, 1, m, P(a, d, y), -a + Math.PI / 2);
        const RR = 250;
        // ---- central command tower: wide stepped octagons, window bands, a cluster of spires ----
        for (const [y, h, d, m] of [[6, 46, 200, H2], [40, 26, 176, H1], [64, 30, 150, H1], [92, 30, 122, H2], [120, 30, 96, H1], [148, 30, 72, H2], [176, 30, 50, H1], [204, 26, 34, H2]]) {
          part(oct(h, d), m, r, V(0, y, 0)).rotation.y = Math.PI / 8; part(oct(5, d + 6), H3, r, V(0, y + h / 2 + 2, 0)).rotation.y = Math.PI / 8;
        }
        for (const [y, d, m] of [[40, 178, winB], [64, 152, winY], [92, 124, winB], [148, 74, winB], [176, 52, winY]]) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; winRow(a, d * .46, y, d * .26, m); }
        for (const [x, z, hgt, d] of [[0, 0, 170, 9], [12, 8, 120, 7], [-12, 6, 100, 7], [6, -12, 110, 6], [-8, -10, 80, 6]]) part(MB.CreateCylinder('spire', { height: hgt, diameterTop: 0, diameterBottom: d, tessellation: 6 }, scene), H3, r, V(x, 218 + hgt / 2, z));
        for (const [x, y, z, d] of [[40, 130, 24, 22], [-36, 104, -30, 18], [30, 160, -26, 16]]) part(MB.CreateSphere('dome', { diameter: d, segments: 10 }, scene), H1, r, V(x, y, z));
        // big plates on the tower faces (the picture has an emblem there; we use a plain plate)
        for (const a of [Math.PI / 2, -Math.PI / 2]) { const p = block(60, 26, 3, H1, P(a, 96, 18), -a + Math.PI / 2); }
        // column hanging below the tower
        for (const [y, h, d] of [[-38, 40, 120], [-80, 44, 90], [-122, 40, 70], [-160, 36, 54], [-194, 30, 40]]) { part(oct(h, d), H2, r, V(0, y, 0)).rotation.y = Math.PI / 8; part(oct(4, d + 4), H3, r, V(0, y - h / 2, 0)).rotation.y = Math.PI / 8; }
        for (const y of [-80, -160]) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; winRow(a, y === -80 ? 42 : 25, y, 14, i % 2 ? winB : winY); }
        spike(V(0, -210, 0), 110, false); spike(V(14, -170, 10), 60, false); spike(V(-14, -150, -8), 50, false);
        // ---- thick outer ring: big blocks with a double rail on top and window strips on both sides ----
        const NSEG = 24;
        for (let i = 0; i < NSEG; i++) {
          const a = i / NSEG * 6.283, len = RR * 6.283 / NSEG * 1.03, ry = -a + Math.PI / 2;
          block(len, 30, 50, i % 4 ? H1 : H2, P(a, RR, 0), ry);
          block(len, 4, 6, H3, P(a, RR + 12, 17), ry); block(len, 4, 6, H3, P(a, RR - 12, 17), ry); if (i % 3 === 0) block(len * .4, 1.5, 6, haz, P(a, RR, 15.5), ry);
          for (let q = 0; q < 5; q++) block(len * .1, 4, 1, winB, P(a + (q - 2) * len * .18 / RR, RR + 25.5, 4), ry); winRow(a, RR + 25.5, -6, len * .3, winB); winRow(a, RR - 25.5, 4, len * .6, i % 2 ? winY : winB);
          block(len * .8, 10, 30, H3, P(a, RR, -20), ry);
          if (i % 3 === 1) { block(len * .6, 18, 34, H2, P(a, RR + 2, 26), ry); winRow(a, RR + 19.5, 26, len * .4, winB); }
          if (R() < .5) spike(P(a, RR + (R() - .5) * 30, -25), 30 + R() * 40, false);
          if (R() < .3) spike(P(a, RR + (R() - .5) * 30, 34), 20 + R() * 30, true);
        }
        // ---- four main arms: corridors from the tower, through the ring, ending in big modules; the south arm is the longest ----
        for (const [a, reach] of [[Math.PI / 2, 340], [0, 360], [-Math.PI / 2, 430], [Math.PI, 340]]) {
          const ry = -a, mid = (100 + reach) / 2;
          block(reach - 100, 20, 30, H2, P(a, mid, 6), ry); block(reach - 110, 4, 14, H3, P(a, mid, 18), ry);
          for (const s of [-1, 1]) { const q = P(a, mid, 6).add(V(-Math.sin(a) * s * 15.5, 0, Math.cos(a) * s * 15.5)); const w = block(reach - 120, 4, 1, winB, q, ry); }
          const end = P(a, reach, 0);
          block(70, 50, 64, H1, end.add(V(0, 8, 0)), ry); block(50, 20, 50, H2, end.add(V(0, 42, 0)), ry);
          for (const s of [-1, 1]) block(40, 6, 1, winB, end.add(V(-Math.sin(a) * s * 32.5, 12, Math.cos(a) * s * 32.5)), ry);
          block(1, 14, 30, winB, end.add(V(Math.cos(a) * 35.5, 16, Math.sin(a) * 35.5)), ry);
          for (let k = 0; k < 3; k++) spike(end.add(V((R() - .5) * 40, 40 + 12, (R() - .5) * 40)), 30 + R() * 30, true);
          spike(end.add(V(0, -18, 0)), 60, false);
          if (reach > 400) { // the long south arm carries a hanging tower like the picture
            for (const [y, h, d] of [[-40, 40, 56], [-80, 40, 44], [-114, 30, 34]]) part(oct(h, d), H2, r, end.add(V(0, y, 0))).rotation.y = Math.PI / 8;
            spike(end.add(V(0, -130, 0)), 80, false);
            block(46, 30, 46, H1, P(a, reach - 70, 0).add(V(0, 8, 0)), ry);
          }
        }
        // ---- hangars straddling the ring, glowing bays on both faces, name plates, ramps ----
        [['DOCK A', Math.PI / 4], ['DOCK B', Math.PI * 1.08], ['DOCK C', -Math.PI * .38], ['B7', Math.PI * 1.27]].forEach(([name, a]) => {
          const ry = -a + Math.PI / 2, c = P(a, RR + 6, 0);
          block(96, 54, 90, H1, c.add(V(0, 12, 0)), ry).convertToFlatShadedMesh();
          block(80, 14, 70, H2, c.add(V(0, 45, 0)), ry);
          for (const s of [1, -1]) { const bay = part(MB.CreatePlane('bay', { width: 50, height: 30 }, scene), winY, r, P(a, RR + 6 + s * 45.5, 4)); bay.rotation.y = s > 0 ? -a + Math.PI / 2 + Math.PI : -a + Math.PI / 2; }
          const lb = part(MB.CreatePlane('lb', { width: 56, height: 14 }, scene), label(name), r, P(a, RR + 52, 30)); lb.rotation.y = -a + Math.PI / 2 + Math.PI;
          const ramp = block(16, 3, 50, H3, P(a, RR - 70, -4), ry); ramp.rotation.x = .12;
          for (let k = 0; k < 3; k++) spike(c.add(V((R() - .5) * 60, 52 + 6, (R() - .5) * 60)), 24 + R() * 30, true);
          for (const s of [-1, 1]) block(20, 1.5, 70, haz, c.add(V(-Math.sin(a) * s * 49, -10, Math.cos(a) * s * 49)), ry);
        });
        // radar dish on top of DOCK A
        { const c = P(Math.PI / 4, RR + 6, 0), dsh = part(MB.CreateSphere('dish', { diameter: 52, segments: 16, slice: .35, sideOrientation: B.Mesh.DOUBLESIDE }, scene), H1, r, c.add(V(10, 92, 0))); dsh.rotation = V(Math.PI * .72, .6, 0); part(MB.CreateCylinder('dm', { height: 34, diameter: 6 }, scene), H3, r, c.add(V(10, 66, 0))); }
        // ---- container stacks (rounded pods) on the outside of the ring ----
        for (const a of [-.25, .2, Math.PI * .92, Math.PI * 1.42]) {
          const base = P(a, RR + 60, 0), tang = V(-Math.sin(a), 0, Math.cos(a));
          for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
            const pp = base.add(tang.scale((i - 1) * 30)).add(V(0, j * 26 - 6, 0));
            const pod = block(34, 22, 26, j ? H2 : H1, pp, -a + Math.PI / 2); pod.scaling.set(1, 1, 1);
            block(26, 3, 1, winB, pp.add(V(Math.cos(a) * 13.5, 2, Math.sin(a) * 13.5)), -a + Math.PI / 2);
          }
          block(30, 10, 12, H3, P(a, RR + 30, 0), -a);
        }
        // ---- upright fuel tanks beside B7 ----
        { const a = Math.PI * 1.17, base = P(a, RR + 64, 0), tang = V(-Math.sin(a), 0, Math.cos(a));
          for (let i = 0; i < 4; i++) { const p0 = base.add(tang.scale((i - 1.5) * 26)); part(MB.CreateCylinder('tank', { height: 56, diameter: 24, tessellation: 14 }, scene), i % 2 ? H2 : H1, r, p0); part(MB.CreateSphere('tc', { diameter: 24, segments: 10, slice: .5 }, scene), H1, r, p0.add(V(0, 28, 0))); part(MB.CreateTorus('tr', { diameter: 25, thickness: 2, tessellation: 18 }, scene), yel, r, p0.add(V(0, 10, 0))); part(MB.CreateTorus('tr2', { diameter: 25, thickness: 2, tessellation: 18 }, scene), yel, r, p0.add(V(0, -14, 0))); }
          block(40, 10, 10, H3, P(a, RR + 34, 0), -a); }
        // ---- landing pads inside the ring: octagonal pads, yellow circles, a parked shuttle, a gantry crane ----
        // 2026-12-02: 東北角 (a = π/4) 的平台是玩家的泊位 (R3.berth): 沒有停接駁艇, 邊上是綠色導航燈
        for (const a of [Math.PI / 4 + Math.PI / 2, Math.PI / 4 + Math.PI, Math.PI / 4 + Math.PI * 1.5, Math.PI / 4]) {
          const c = P(a, 165, -14), mine = a === Math.PI / 4;
          part(oct(5, 92), pad, r, c).rotation.y = Math.PI / 8;
          part(MB.CreateTorus('pc', { diameter: 50, thickness: 1.8, tessellation: 28 }, scene), mine ? glowMat('stBerth', '#58ff9a') : yel, r, c.add(V(0, 3, 0)));
          for (let k = 0; k < 8; k++) { const b = k / 8 * 6.283; block(18, 1.2, 4, mine ? glowMat('stBerthL', '#3ad878') : haz, c.add(V(Math.cos(b) * 40, 3, Math.sin(b) * 40)), -b + Math.PI / 2); }
          if (!mine) { const sh = new B.TransformNode('shuttle', scene); sh.parent = r; sh.position = c.add(V(0, 6, 0)); sh.rotation.y = -a;
          along(part(MB.CreateCylinder('sb', { height: 26, diameterTop: 2, diameterBottom: 9, tessellation: 6 }, scene), H1, sh));
          part(MB.CreateBox('sw', { width: 10, height: 1.2, depth: 22 }, scene), H1, sh, V(-4, 0, 0)); }
          const g0 = c.add(V(-Math.sin(a) * 44, 0, Math.cos(a) * 44));
          block(4, 36, 4, yel, g0.add(V(Math.cos(a) * 16, 18, Math.sin(a) * 16)), -a); block(4, 36, 4, yel, g0.add(V(-Math.cos(a) * 16, 18, -Math.sin(a) * 16)), -a);
          block(4, 4, 44, yel, g0.add(V(0, 36, 0)), -a + Math.PI / 2);
          part(oct(18, 20), H3, r, c.add(V(0, -12, 0)));
        }
        // ---- solar arrays on long trusses (north-west and south-east) ----
        const solar = mat('stSolar', '#141c3c', { spec: '#8aa0ff', pow: 120 });
        for (const a of [Math.PI * .78, -Math.PI * .22]) {
          block(200, 6, 6, H3, P(a, RR + 110, 10), -a);
          for (let k = 0; k < 2; k++) for (const s of [-1, 1]) { const c = P(a, RR + 70 + k * 92, 10).add(V(-Math.sin(a) * s * 42, 0, Math.cos(a) * s * 42)); block(86, 2, 64, solar, c, -a); block(86, 2.5, 2, H3, c, -a); }
        }
        // blinking beacons on the hangars and arm ends
        for (const [a, d] of [[Math.PI / 4, RR + 6], [Math.PI * 1.08, RR + 6], [-Math.PI * .38, RR + 6], [Math.PI * 1.27, RR + 6], [Math.PI / 2, 340], [0, 360], [-Math.PI / 2, 430], [Math.PI, 340]]) part(MB.CreateSphere('bc', { diameter: 8, segments: 6 }, scene), R() < .5 ? bcR : bcB, r, P(a, d, 66));
        mergeByMaterial(r);
        const blink = r.getChildMeshes().filter(m => m.material && m.material.name.startsWith('stBeacon'));
        r.metadata = { tick: (t) => { const on = Math.floor(t * 1.5) % 2 === 0; blink.forEach(m => m.isVisible = on); } };
      }
      r.getChildMeshes().forEach(m => m.isPickable = false);
      return r;
    }
    function pirateBase() {
      const r = new B.TransformNode('base', scene), rock = rockTemplate(2, false).clone('br', r, false); rock.setEnabled(true); rock.scaling = V(120, 120, 120); rock.material = mat('baseR', '#4a3632', { spec: '#200', pow: 6 });
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; part(MB.CreateSphere('l', { diameter: 16, segments: 6 }, scene), glowMat('xRed', '#ff3030'), r, V(Math.cos(a) * 130, 40, Math.sin(a) * 130)); }
      return r;
    }

    // ---- planets and stars ----
    const planetTex = {};
    function planetTexture(i) {
      if (planetTex[i]) return planetTex[i];
      const col = rgbOf(SYS[i].color || '#6a8ac0'), R = prng(400 + i);
      return planetTex[i] = dyn('pl' + i, 512, 256, (x, w, h) => {
        for (let y = 0; y < h; y++) { const k = (Math.sin(y * .07 + i) + Math.sin(y * .021 + i * 2) * .7 + 1.7) / 3.4, f = .55 + k * .7; x.fillStyle = `rgb(${Math.min(255, col[0] * f) | 0},${Math.min(255, col[1] * f) | 0},${Math.min(255, col[2] * f) | 0})`; x.fillRect(0, y, w, 1); }
        for (let k = 0; k < 50; k++) { x.fillStyle = `rgba(255,255,255,${R() * .08})`; x.beginPath(); x.ellipse(R() * w, R() * h, 20 + R() * 80, 2 + R() * 5, 0, 0, 7); x.fill(); }
      });
    }
    function planetMesh(idx, rad) { const m = MB.CreateSphere('planet', { diameter: rad * 2, segments: 32 }, scene); m.material = mat('plM' + idx, '#ffffff', { tex: planetTexture(idx), spec: '#000000' }); m.isPickable = false; glow.addExcludedMesh(m); return m; }
    function starMesh(o) {
      const r = new B.TransformNode('star', scene);
      part(MB.CreateSphere('core', { diameter: o.r * 2, segments: 32 }, scene), mat('stC' + o.col, '#000000', { em: o.col, flat: true }), r);
      const halo = part(MB.CreatePlane('halo', { size: o.r * 8 }, scene), null, r); halo.billboardMode = B.Mesh.BILLBOARDMODE_ALL;
      const hm = new B.StandardMaterial('hal' + o.col, scene); hm.disableLighting = true; hm.emissiveColor = C3(o.col); hm.opacityTexture = haloTex(); hm.backFaceCulling = false; halo.material = hm; glow.addExcludedMesh(halo);
      return r;
    }
    let haloT = null;
    function haloTex() { if (haloT) return haloT; haloT = dyn('halo', 256, 256, (x, w) => { const gg = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(.2, 'rgba(255,255,255,.55)'); gg.addColorStop(.55, 'rgba(255,255,255,.12)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, w); }); haloT.hasAlpha = true; return haloT; }
    function gateMesh(gt) {
      const r = new B.TransformNode('gate', scene);
      part(MB.CreateTorus('ring', { diameter: gt.r * 2 + 28, thickness: 14, tessellation: 48 }, scene), mat('gRing', '#b8c4d0', { spec: '#ffffff', pow: 80 }), r);
      part(MB.CreateTorus('glow', { diameter: gt.r * 2 - 6, thickness: 5, tessellation: 48 }, scene), glowMat('gGlow', '#8fd8ff'), r);
      const disc = part(MB.CreateDisc('d', { radius: gt.r - 6, tessellation: 40 }, scene), null, r); disc.rotation.x = Math.PI / 2;
      const dm = new B.StandardMaterial('gDisc', scene); dm.disableLighting = true; dm.emissiveColor = C3('#3a8cff'); dm.alpha = .45; dm.backFaceCulling = false; disc.material = dm;
      r.metadata = { disc };
      return r;
    }

    // ---- 星海水母 (照使用者的圖): 半透明紫藍色鐘形傘, 發光的網狀脈絡和光點, 中間垂下的口腕, 一圈細長觸手, 旁邊幾隻小水母 ----
    let veinT = null;
    function veinTex() {
      if (veinT) return veinT;
      const R = prng(6060);
      veinT = dyn('jellyVein', 512, 512, (x, w) => {
        x.fillStyle = '#0a0620'; x.fillRect(0, 0, w, w);
        const gg = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w * .7); gg.addColorStop(0, 'rgba(120,90,255,.5)'); gg.addColorStop(1, 'rgba(40,30,140,.2)'); x.fillStyle = gg; x.fillRect(0, 0, w, w);
        function vein(px, py, a, len, wd, depth) {
          x.strokeStyle = `rgba(${170 + R() * 60 | 0},${150 + R() * 80 | 0},255,${.5 + R() * .4})`; x.lineWidth = wd; x.beginPath(); x.moveTo(px, py);
          for (let i = 0; i < 8; i++) { a += (R() - .5) * .7; px += Math.cos(a) * len / 8; py += Math.sin(a) * len / 8; x.lineTo(px, py); }
          x.stroke();
          if (depth > 0) for (let k = 0; k < 2; k++) vein(px, py, a + (R() - .5) * 1.6, len * .6, wd * .6, depth - 1);
        }
        for (let i = 0; i < 26; i++) vein(R() * w, R() * w, R() * 6.283, 120 + R() * 120, 2.5, 2);
        for (let i = 0; i < 160; i++) { const px = R() * w, py = R() * w, r = 1 + R() * 3; const s = x.createRadialGradient(px, py, 0, px, py, r * 4); s.addColorStop(0, 'rgba(255,255,255,1)'); s.addColorStop(.3, 'rgba(220,200,255,.6)'); s.addColorStop(1, 'rgba(160,140,255,0)'); x.fillStyle = s; x.fillRect(px - r * 4, py - r * 4, r * 8, r * 8); }
      });
      veinT.wrapU = veinT.wrapV = B.Texture.WRAP_ADDRESSMODE;
      return veinT;
    }
    function jellyMats() {
      if (mats.has('jBell')) return { bell: mats.get('jBell'), arm: mats.get('jArm'), ten: mats.get('jTen'), rim: mats.get('jRim') };
      const bell = new B.StandardMaterial('jBell', scene); bell.disableLighting = true; bell.diffuseColor = C3('#6a5ad8'); bell.emissiveTexture = veinTex(); bell.emissiveColor = C3('#9080e0'); bell.alpha = .5; bell.alphaMode = B.Engine.ALPHA_ADD; bell.backFaceCulling = true; bell.backFaceCulling = false; bell.specularColor = C3('#c8c0ff'); bell.specularPower = 80;
      const arm = new B.StandardMaterial('jArm', scene); arm.disableLighting = true; arm.diffuseColor = C3('#8a7aff'); arm.emissiveTexture = veinTex(); arm.emissiveColor = C3('#8878e0'); arm.alpha = .35; arm.alphaMode = B.Engine.ALPHA_ADD; arm.emissiveColor = C3('#5a4cb0'); arm.backFaceCulling = false;
      const ten = new B.StandardMaterial('jTen', scene); ten.disableLighting = true; ten.emissiveColor = C3('#7a70e8'); ten.alpha = .5;
      const rim = new B.StandardMaterial('jRim', scene); rim.disableLighting = true; rim.emissiveColor = C3('#c8b8ff');
      for (const m of [bell, arm, ten, rim]) mats.set(m.name, m);
      return { bell, arm, ten, rim };
    }
    function jellyfish(scale, nTent, nArm) {
      const r = new B.TransformNode('jelly', scene), M = jellyMats(), R = prng(9090 + nTent);
      const bell = MB.CreateSphere('bell', { diameter: 2, segments: 32, slice: .52, sideOrientation: B.Mesh.DOUBLESIDE }, scene); bell.material = M.bell; bell.parent = r; bell.scaling.set(1, .5, 1);
      const inner = MB.CreateSphere('bellIn', { diameter: 1.7, segments: 24, slice: .52 }, scene); inner.material = M.arm; inner.parent = r; inner.scaling.set(1, .42, 1); inner.position.y = -.05;
      const rim = MB.CreateTorus('rim', { diameter: 2, thickness: .04, tessellation: 64 }, scene); rim.material = M.rim; rim.parent = r; rim.position.y = .02;
      const sway = [];
      // oral arms: frilly ribbons hanging from the middle
      for (let i = 0; i < nArm; i++) {
        const a = i / nArm * 6.283, n = new B.TransformNode('armN', scene); n.parent = r; n.position = V(Math.cos(a) * .15, -.1, Math.sin(a) * .15);
        const A = [], Bq = [];
        for (let k = 0; k <= 20; k++) { const u = k / 20, y = -u * 2.4, wv = Math.sin(u * 9 + i) * .14 * u, wd = .22 * (1 - u * .6); A.push(V(Math.cos(a) * (u * .25 + wv) - Math.sin(a) * wd, y, Math.sin(a) * (u * .25 + wv) + Math.cos(a) * wd)); Bq.push(V(Math.cos(a) * (u * .25 + wv) + Math.sin(a) * wd, y, Math.sin(a) * (u * .25 + wv) - Math.cos(a) * wd)); }
        const rb = MB.CreateRibbon('arm', { pathArray: [A, Bq], sideOrientation: B.Mesh.DOUBLESIDE }, scene); rb.material = M.arm; rb.parent = n;
        sway.push({ n, ph: R() * 6, amp: .12 });
      }
      // long thin tentacles from the rim
      for (let i = 0; i < nTent; i++) {
        const a = i / nTent * 6.283 + R() * .2, n = new B.TransformNode('tenN', scene); n.parent = r; n.position = V(Math.cos(a) * .95, 0, Math.sin(a) * .95);
        const len = 2.2 + R() * 1.6, path = [];
        for (let k = 0; k <= 12; k++) { const u = k / 12; path.push(V(Math.cos(a) * u * .3 + Math.sin(u * 7 + i) * .06, -u * len, Math.sin(a) * u * .3 + Math.cos(u * 6 + i) * .06)); }
        const tb = MB.CreateTube('ten', { path, radiusFunction: (k) => .02 * (1 - k / 13) + .004, tessellation: 4, cap: B.Mesh.NO_CAP }, scene); tb.material = M.ten; tb.parent = n;
        sway.push({ n, ph: R() * 6, amp: .18 });
      }
      r.scaling.setAll(scale);
      r.getChildMeshes().forEach(m => { m.isPickable = false; if (m.material === M.bell || m.material === M.arm) glow.addExcludedMesh(m); });
      r.metadata = {
        tick(t, heal) {
          const p = Math.sin(t * 1.6);
          bell.scaling.set(1 - p * .04, .5 * (1 + p * .1), 1 - p * .04); inner.scaling.set(1 - p * .05, .42 * (1 + p * .12), 1 - p * .05);
          rim.scaling.set(1 - p * .04, 1, 1 - p * .04);
          for (const s of sway) { s.n.rotation.x = Math.sin(t * 1.1 + s.ph) * s.amp; s.n.rotation.z = Math.cos(t * .9 + s.ph) * s.amp; }
          const k = heal ? 1.5 + .25 * Math.sin(t * 6) : 1; M.bell.emissiveColor.set(.32 * k, .26 * k, .7 * k);
        },
      };
      return r;
    }
    function jellyGroup() {
      const g = new B.TransformNode('jellyGroup', scene), big = jellyfish(1, 30, 6); big.parent = g;
      const kids = [];
      for (let i = 0; i < 4; i++) { const k = jellyfish(.16 + i * .03, 10, 4); k.parent = g; kids.push({ k, a: i * 1.6, d: 2.2 + i * .5, y: -1 - i * .4 }); }
      g.metadata = { tick(t, heal) { big.metadata.tick(t, heal); for (const c of kids) { c.k.position.set(Math.cos(t * .15 + c.a) * c.d, c.y + Math.sin(t * .7 + c.a) * .2, Math.sin(t * .15 + c.a) * c.d); c.k.metadata.tick(t + c.a, heal); } } };
      return g;
    }
    return { mat, dyn, glowMat, bgTexture, template, shipTemplate, spawn, spawnRock, rockTemplate, pirateShip, freighter, station, pirateBase, planetMesh, starMesh, gateMesh, jellyGroup };
  }
  R3 = (() => {
    const B = window.BABYLON, cv3 = $('cv3');
    if (!B || !cv3) return null;
    let engine;
    try { engine = new B.Engine(cv3, true, { stencil: false, preserveDrawingBuffer: false, antialias: true }, true); } catch (e) { return null; }
    if (!engine || !engine._gl) return null;
    engine.setHardwareScalingLevel(1 / Math.min(2, devicePixelRatio || 1));
    const scene = new B.Scene(engine);
    scene.clearColor = new B.Color4(0.008, 0.02, 0.045, 1);
    scene.skipPointerMovePicking = true; scene.autoClear = true;
    const PITCH = Math.PI / 4, SQ = Math.sin(PITCH);
    const V = (x, y, z) => new B.Vector3(x, y, z), C3 = h => B.Color3.FromHexString(h);
    const cam = new B.FreeCamera('cam3', V(0, 1000, -1000), scene);
    cam.mode = B.Camera.ORTHOGRAPHIC_CAMERA; cam.minZ = 1; cam.maxZ = 40000; cam.inputs.clear();
    const hemi = new B.HemisphericLight('hemi', V(0, 1, 0), scene); hemi.intensity = 0.55; hemi.groundColor = C3('#1b2440');
    const sun = new B.DirectionalLight('sun', V(0.45, -1, 0.35), scene); sun.intensity = 1.6; sun.diffuse = C3('#fff1dd');
    const glow = new B.GlowLayer('glow3', scene, { mainTextureSamples: 1, blurKernelSize: 32, mainTextureRatio: 0.4 }); glow.intensity = 0.75;
    const MB = B.MeshBuilder;
    const { mat, dyn, glowMat, bgTexture, template, shipTemplate, spawn, spawnRock, rockTemplate, pirateShip, freighter, station, pirateBase, planetMesh, starMesh, gateMesh, jellyGroup } = makeKit(scene, glow);
    const bg = MB.CreatePlane('bg', { size: 1 }, scene);
    const bgM = new B.StandardMaterial('bgM', scene); bgM.disableLighting = true; bgM.backFaceCulling = false; bg.material = bgM;
    bg.parent = cam; bg.position.z = 30000; bg.isPickable = false; glow.addExcludedMesh(bg);

    // ECM 天線 (2026-12-02): 有裝 ECM 的船背上多一座旋轉的碟形天線; 一般 ECM 天線尖端發藍光, 進階 ECM 發紫光
    function addDish(n, lvl) {
      if (!n || !lvl) return n;
      const d = new B.TransformNode('ecm', scene); d.parent = n; d.position.set(-.15, .5, 0); d.scaling.setAll(1.6);
      const metal = mat('ecmM', '#aab4c0', { spec: '#ffffff', pow: 40 }), tip = glowMat(lvl === 2 ? 'ecmT2' : 'ecmT1', lvl === 2 ? '#c08aff' : '#7fd8ff');
      const mast = MB.CreateCylinder('ecmMast', { height: .3, diameter: .05, tessellation: 8 }, scene); mast.material = metal; mast.parent = d; mast.position.y = -.14;
      const dish = MB.CreateCylinder('ecmDish', { height: .05, diameterTop: .46, diameterBottom: .08, tessellation: 20 }, scene); dish.material = metal; dish.parent = d; dish.rotation.z = .55;
      const tp = MB.CreateSphere('ecmTip', { diameter: .09, segments: 8 }, scene); tp.material = tip; tp.parent = d; tp.position.set(.09, .1, 0);
      for (const m of [mast, dish, tp]) { m.isPickable = false; m.renderingGroupId = 1; }
      (n.metadata || (n.metadata = {})).dish = d; return n;
    }
    // 進階射控搜索系統 (2026-12-02): 船頭後方一座旋轉的長條雷達 (綠色發光邊)
    function addFcs(n, on) {
      if (!n || !on) return n;
      const d = new B.TransformNode('fcs', scene); d.parent = n; d.position.set(.35, .45, 0); d.scaling.setAll(1.5);
      const metal = mat('ecmM', '#aab4c0', { spec: '#ffffff', pow: 40 }), lit = glowMat('fcsG', '#6dff9a');
      const mast = MB.CreateCylinder('fcsMast', { height: .3, diameter: .05, tessellation: 8 }, scene); mast.material = metal; mast.parent = d; mast.position.y = -.14;
      const bar = MB.CreateBox('fcsBar', { width: .07, height: .14, depth: .5 }, scene); bar.material = metal; bar.parent = d;
      const edge = MB.CreateBox('fcsEdge', { width: .02, height: .1, depth: .46 }, scene); edge.material = lit; edge.parent = d; edge.position.x = .045;
      for (const m of [mast, bar, edge]) { m.isPickable = false; m.renderingGroupId = 1; }
      (n.metadata || (n.metadata = {})).fcs = d; return n;
    }
    const spinDish = (n, t) => { const d = n.metadata && n.metadata.dish; if (d) d.rotation.y = t * 2.2; const f = n.metadata && n.metadata.fcs; if (f) f.rotation.y = -t * 3.2; };

    // ---- bookkeeping: one 3D node per game object, removed when the object goes away ----
    const pools = {};
    function pool(name, list, make, upd) {
      const P = pools[name] || (pools[name] = new Map()), seen = new Set();
      for (let i = 0; i < list.length; i++) { const o = list[i]; if (!o) continue; let n = P.get(o); if (!n) { n = make(o, i); if (!n) continue; P.set(o, n); } seen.add(o); upd(n, o, i); }
      for (const [o, n] of P) if (!seen.has(o)) { n.dispose(); P.delete(o); }
    }
    function clearPools() { for (const k in pools) { for (const n of pools[k].values()) n.dispose(); pools[k].clear(); } }

    let sysW = null, sysNodes = [], stNode = null, stType = null, baseNode = null, planetNode = null, playerNode = null, playerKey = '';
    function buildSys() {
      sysNodes.forEach(n => n.dispose()); sysNodes = []; clearPools();
      if (stNode) { stNode.dispose(); stNode = null; } if (baseNode) { baseNode.dispose(); baseNode = null; } if (planetNode) { planetNode.dispose(); planetNode = null; }
      bgM.emissiveTexture = bgTexture(W.i);
      if (W.stars) {
        for (const o of W.stars) { const n = starMesh(o); n.position = V(o.x, 0, -o.y); sysNodes.push(n); }
        for (const q of W.planets) { const m = planetMesh(q.spr, q.r); m.position = V(q.x, 0, -q.y); m.rotation.y = (q.x + q.y) * .001; sysNodes.push(m); }
        const s0 = W.stars[0]; sun.direction = V(-s0.x, -Math.hypot(s0.x, s0.y) * .8, s0.y).normalize();
      }
      for (const gt of W.gates) { const n = gateMesh(gt); n.position = V(gt.x, 0, -gt.y); sysNodes.push(n); }
      if (W.station) { stType = stationType(W.i); stNode = station(stType); stNode.position = V(W.station.x, -40, -W.station.y); }
      if (W.planet) { planetNode = planetMesh((W.i + 7) % SYS.length, W.planet.r); planetNode.position = V(W.planet.x, 0, -W.planet.y); }
      sysW = W;
    }
    const at = (n, x, y, a, h = 0) => { n.position.set(x, h, -y); n.rotation.y = a; };
    function setThrust(n, th) { const es = n.metadata && n.metadata.eng; if (es) { const s = .5 + Math.max(0, th) * 1.1; for (const e of es) e.scaling.set(s * 1.4, s, s); } }

    function sync(zoom, cx, cy) {
      const t = performance.now() / 1000;
      if (W !== sysW) buildSys();
      // camera
      const hw = VW / 2 / zoom, hh = VH / 2 / zoom;
      cam.orthoLeft = -hw; cam.orthoRight = hw; cam.orthoTop = hh; cam.orthoBottom = -hh;
      const T = V(cx, 0, -cy), D = 8000;
      cam.position.set(cx, Math.sin(PITCH) * D, -cy - Math.cos(PITCH) * D); cam.setTarget(T);
      bg.scaling.set(hw * 2.4, hh * 2.4, 1);
      if (bgM.emissiveTexture) { const tx = bgM.emissiveTexture; tx.uScale = hw * 2.4 / 1400; tx.vScale = hh * 2.4 / 1400; tx.uOffset = cx / 4000; tx.vOffset = -cy / 4000; }
      // station, base, gates
      if (stNode) stNode.rotation.y = -t * (stType === 'smuggler' ? .02 : stType === 'plant' ? .03 : stType === 'human' ? 0 : .08);
      if (stNode && stNode.metadata && stNode.metadata.tick) stNode.metadata.tick(t);
      if (W.base && !baseNode) { baseNode = pirateBase(); baseNode.position = V(W.base.x, 0, -W.base.y); }
      if (!W.base && baseNode) { baseNode.dispose(); baseNode = null; }
      for (const n of sysNodes) if (n.metadata && n.metadata.disc) n.metadata.disc.rotation.y = t * 1.5;
      // rocks
      pool('rocks', W.rocks, (r, i) => spawnRock(r, i), (n, r) => { const s = r.r; n.position.set(r.x, 0, -r.y); n.scaling.set(s, s, s); n.rotation.y = r.rot; });
      // 星海水母
      pool('jelly', W.jelly ? [W.jelly] : [], () => jellyGroup(), (n, j) => { n.scaling.setAll(110); n.position.set(j.x, 110, -j.y); n.metadata.tick(t, j.heal); });
      // pirates (fortresses stay 2D)
      pool('pir', W.pirates, p => p.fort ? null : addDish(spawn(template('x' + p.t, () => pirateShip(p.t))), p.ecm), (n, p) => {
        spinDish(n, t);
        n.scaling.setAll(p.size); at(n, p.x, p.y, p.a + (p.spin > 0 ? Math.sin(p.spin * 14) * p.spin * .7 : 0)); n.rotation.x = p.spin > 0 ? Math.sin(p.spin * 9) * .5 : 0; setThrust(n, .6);
      });
      // NPC freighters and patrols
      pool('npc', W.npcs, nn => spawn(nn.vip ? shipTemplate(nn.race, 2) : nn.kind === 'freighter' ? template('f' + nn.race, () => freighter(nn.race)) : shipTemplate(nn.race, nn.k || 0)), (n, nn) => { n.scaling.setAll(nn.size); at(n, nn.x, nn.y, nn.a); setThrust(n, .5); });
      // friends online
      const fr = Object.values(NET.others).filter(o => o.sys === W.i && !o.dead && o.dx != null);
      pool('fr', fr, o => spawn(shipTemplate(o.race, o.cls)), (n, o) => { n.scaling.setAll(SHIPS[o.cls].size); at(n, o.dx, o.dy, o.da); setThrust(n, o.th); });
      // distress ship
      pool('sos', W.event && W.event.type === 'distress' ? [W.event] : [], ev => spawn(shipTemplate(ev.race, ev.k)), (n, ev) => { n.scaling.setAll(SHIPS[ev.k].size); at(n, ev.x, ev.y, .4); n.rotation.z = Math.sin(t) * .2; });
      // player
      const s3 = st(), elv = s3.ecm2 ? 2 : s3.ecm ? 1 : 0, key = S.race + S.cls + ':' + elv + ':' + (s3.fcs ? 1 : 0);   // ECM 裝上或拆下時換一個有 / 沒有天線的模型
      if (key !== playerKey) { if (playerNode) playerNode.dispose(); playerNode = addFcs(addDish(spawn(shipTemplate(S.race, S.cls)), elv), s3.fcs); playerKey = key; }
      if (playerNode) {
        playerNode.setEnabled(!pl.dead);
        const sz = SHIPS[S.cls].size * (pl.scale || 1); playerNode.scaling.setAll(sz);
        // bank into turns a little
        const md = playerNode.metadata || (playerNode.metadata = {}), turn = pl.a - (md.la ?? pl.a); md.la = pl.a;
        at(playerNode, pl.x, pl.y, pl.a, pl.dh || 0); playerNode.rotation.x = clamp(Math.atan2(Math.sin(turn), Math.cos(turn)) * 8, -.5, .5);
        setThrust(playerNode, pl.thrust); spinDish(playerNode, t);
        const vis = pl.hid ? .3 + .1 * Math.sin(t * 5) : pl.inv > 0 && Math.floor(pl.inv * 8) % 2 ? .5 : 1;
        playerNode.getChildMeshes().forEach(m => m.visibility = vis);
      }
      scene.render();
    }
    function blank() { scene.render(); }
    function resize() { engine.resize(); }
    // 人類太空站的玩家泊位 (東北角平台, 見 station() 的 landing pads): 給 space.html 的停靠動畫用
    // 平台中心在站的 (cos π/4 · 165, 高度 -14), 站本身放在 y = -40; 船縮到大約 70 長才放得進直徑 92 的平台
    function berth() {
      if (!W || !W.station || stType !== 'human' || !playerNode) return null;
      const bb = playerNode.getHierarchyBoundingVectors(true), cur = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z), base = cur / (pl.scale || 1);
      const s = Math.min(1, 70 / base), hh = (bb.max.y - bb.min.y) / (pl.scale || 1) * s / 2;
      return { x: W.station.x + Math.cos(Math.PI / 4) * 165, y: W.station.y - Math.sin(Math.PI / 4) * 165, s, h: -40 - 14 + 2.5 + hh, beam: false };
    }
    return { sync, blank, resize, sq: SQ, scene, berth };
  })();
  SQ3 = R3 ? R3.sq : 1;

  // ---------- 船艦展示 (2026-12-02 使用者要求): 全螢幕 3D 大圖, 手指拖曳旋轉, 雙指縮放 ----------
  R3V = (() => {
    const B = window.BABYLON;
    if (!B || !R3) return null;
    let box = null, engine = null, scene = null, cam = null, shipNode = null, kit = null;
    function build() {
      box = document.createElement('div'); box.id = 'v3d';
      box.style.cssText = 'position:fixed;inset:0;z-index:200;background:#02050b;display:none';
      box.innerHTML = `<canvas id="v3dCv" style="position:absolute;inset:0;width:100%;height:100%;display:block;outline:none;touch-action:none"></canvas>
        <div style="position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 12px) max(16px,env(safe-area-inset-right,0px)) 0 max(16px,env(safe-area-inset-left,0px));display:flex;gap:10px;align-items:flex-start;pointer-events:none">
          <div style="flex:1;min-width:0"><div id="v3dName" style="font-weight:900;font-size:20px;color:#e8f1ff;text-shadow:0 1px 6px #000"></div><div id="v3dSub" style="font-size:13px;color:#9fb4d0;margin-top:2px"></div></div>
          <button type="button" id="v3dCab" style="pointer-events:auto;font:inherit;font-weight:800;border:0;border-radius:999px;padding:9px 14px;background:#1e7bd8;color:#fff;cursor:pointer">🛏 透視船艙</button>
          <button type="button" id="v3dX" style="pointer-events:auto;font:inherit;font-weight:800;border:0;border-radius:999px;padding:9px 16px;background:#ffffff22;color:#fff;cursor:pointer">關閉</button></div>
        <div style="position:absolute;left:0;right:0;bottom:0;padding:0 16px calc(env(safe-area-inset-bottom,0px) + 16px);text-align:center;pointer-events:none">
          <div id="v3dInfo" hidden style="margin:0 auto 10px;max-width:560px;text-align:left;font-size:14px;line-height:1.5;color:#e8f1ff;background:#0b1626e6;border:1px solid #2c4466;border-radius:12px;padding:10px 12px"></div>
          <div id="v3dHint" style="font-size:13px;color:#8fa3c4">拖曳旋轉・雙指或滾輪縮放</div></div>`;
      document.body.appendChild(box);
      box.querySelector('#v3dX').onclick = close;
      box.querySelector('#v3dCab').onclick = () => setCabin(!cabin);
      const cv = box.querySelector('#v3dCv');
      engine = new B.Engine(cv, true, { stencil: true }, true);
      engine.setHardwareScalingLevel(1 / Math.min(2, devicePixelRatio || 1));
      scene = new B.Scene(engine); scene.clearColor = new B.Color4(0.008, 0.015, 0.035, 1);
      cam = new B.ArcRotateCamera('vc', -2.2, 1.05, 6, B.Vector3.Zero(), scene);
      cam.lowerRadiusLimit = 2.2; cam.upperRadiusLimit = 14; cam.wheelDeltaPercentage = .01; cam.pinchDeltaPercentage = .004; cam.minZ = .05;
      cam.attachControl(cv, true); cam.useAutoRotationBehavior = true; cam.autoRotationBehavior.idleRotationSpeed = .25; cam.autoRotationBehavior.idleRotationWaitTime = 2500;
      const hemi = new B.HemisphericLight('h', new B.Vector3(0, 1, 0), scene); hemi.intensity = .25; hemi.groundColor = B.Color3.FromHexString('#1a2340');
      const key = new B.DirectionalLight('k', new B.Vector3(-.6, -.7, .4), scene); key.intensity = 1.25; key.diffuse = B.Color3.FromHexString('#fff1dd');
      const rim = new B.DirectionalLight('r', new B.Vector3(.7, -.1, -.6), scene); rim.intensity = .8; rim.diffuse = B.Color3.FromHexString('#7fb8ff');
      const glow = new B.GlowLayer('vg', scene, { mainTextureSamples: 2, blurKernelSize: 48 }); glow.intensity = .8;
      const pipe = new B.DefaultRenderingPipeline('vp', true, scene, [cam]);
      pipe.fxaaEnabled = true; pipe.bloomEnabled = true; pipe.bloomThreshold = .9; pipe.bloomWeight = .25; pipe.bloomKernel = 48;
      pipe.imageProcessingEnabled = true; pipe.imageProcessing.toneMappingEnabled = true; pipe.imageProcessing.toneMappingType = B.ImageProcessingConfiguration.TONEMAPPING_ACES; pipe.imageProcessing.contrast = 1.15;
      pipe.imageProcessing.vignetteEnabled = true; pipe.imageProcessing.vignetteWeight = 2;
      kit = makeKit(scene, glow);
      // starry backdrop and a planet below, like the concept art
      const sky = B.MeshBuilder.CreateSphere('sky', { diameter: 400, segments: 16, sideOrientation: B.Mesh.BACKSIDE }, scene);
      const sm = new B.StandardMaterial('skyM', scene); sm.disableLighting = true; sm.backFaceCulling = false; sm.emissiveTexture = kit.bgTexture(0); sky.material = sm; sky.infiniteDistance = true; glow.addExcludedMesh(sky);
      const pl3 = kit.planetMesh(4, 60); pl3.position = new B.Vector3(40, -80, 60);
      glowL = glow;
      // 透視船艙的名牌層 (畫布上面, 名牌可以點)
      lbl = document.createElement('div'); lbl.hidden = true; lbl.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
      const css = document.createElement('style'); css.textContent = '.v3dTag{position:absolute;left:0;top:0;white-space:nowrap;pointer-events:auto;cursor:pointer;font-size:12px;font-weight:800;color:#f2f6ff;background:#0b1424e0;border:1.5px solid #d8e4f4;border-radius:8px;padding:3px 8px}.v3dTag.sel{border-color:#ffc94a;color:#ffd36a}';
      box.appendChild(css); box.insertBefore(lbl, box.children[1]);
      scene.onPointerObservable.add(pi => {
        if (!cabin || pi.type !== B.PointerEventTypes.POINTERTAP) return;
        const h = scene.pick(scene.pointerX, scene.pointerY, m => !!(m.metadata && m.metadata.room != null));
        if (h && h.hit) { selRoom = h.pickedMesh.metadata.room; showInfo(); }
      });
      engine.runRenderLoop(() => {
        if (box.style.display === 'none') return;
        if (cabin && inner) tickInterior();
        scene.render();
      });
      addEventListener('resize', () => engine && engine.resize());
    }
    // 透視船艙 (2026-12-02): 一開始是把平面圖貼成船裡的甲板; 同一天使用者給了樹人船的剖面概念圖, 改成照圖做:
    // 船身變半透明並加高, 裡面照 space.html 的 cutLayout() 一層一層放 3D 小房間 (跟裝備連動), 中間是豎井
    // (人類是玻璃電梯, 樹人是發光的樹幹, 頂上長出樹冠, 虎鯨是氣泡水道), 船員在樓層間走動; 每間房拉一條線到外面的名牌, 點房間看說明.
    let inner = null, CL = null, cabin = false, own = false, glowL = null, lbl = null, ticks = [], walkers = [], anchors = [], selRoom = -1, lastT = 0, GEO = null;
    const hexMul = (hex, f) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('');
    function buildInterior() {
      if (inner) inner.dispose();
      ticks = []; walkers = []; anchors = [];
      const MB = B.MeshBuilder, V = (x, y, z) => new B.Vector3(x, y, z), race = S.race, M = kit.mat, G = kit.glowMat, plant = race === 'plant', orca = race === 'orca';
      CL = cutLayout();
      shipNode.scaling.setAll(1); shipNode.computeWorldMatrix(true);
      const bb = shipNode.getHierarchyBoundingVectors(true), len = bb.max.x - bb.min.x, Lb = len * .74, cx = (bb.max.x + bb.min.x) / 2 - len * .03;
      const nL = CL.nL, hL = Lb * .13, H = nL * hL, D = Lb * .17, th = hL * .05;
      // 船身加高加寬到裝得下艙室 (概念圖的船也是胖胖的)
      const ys = Math.max(1, H * 1.32 / (bb.max.y - bb.min.y)), zs = Math.max(1, D * 1.5 / (bb.max.z - bb.min.z));
      shipNode.scaling.set(1, ys, zs);
      const cy = (bb.max.y + bb.min.y) / 2 * ys, y0 = cy - H / 2, X = f => cx + (f - .5) * Lb;
      GEO = { cx, cy, y0, H, Lb, hL, D, top: bb.max.y * ys, bot: bb.min.y * ys };
      inner = new B.TransformNode('inner', scene);
      const part = (mesh, mat, x, y, z) => { mesh.material = mat; mesh.parent = inner; mesh.position.set(x, y, z); mesh.renderingGroupId = 1; mesh.isPickable = false; return mesh; };
      const box = (w, h, d, mat, x, y, z) => part(MB.CreateBox('b', { width: w, height: h, depth: d }, scene), mat, x, y, z);
      const cyl = (h, d, mat, x, y, z, tess = 16) => part(MB.CreateCylinder('c', { height: h, diameter: d, tessellation: tess }, scene), mat, x, y, z);
      const sph = (d, mat, x, y, z) => part(MB.CreateSphere('s', { diameter: d, segments: 12 }, scene), mat, x, y, z);
      const floorM = M('cFloor' + race, race === 'human' ? '#5a6472' : plant ? '#8a6a3a' : '#b8c4d0', { em: race === 'human' ? '#14181e' : plant ? '#1e1408' : '#1e242c' });
      const frameM = race === 'human' ? M('cFrameH', '#8a96a6', { em: '#14181e' }) : plant ? M('cFrameP', '#c89a3a', { em: '#2e1e06', spec: '#fff0b0' }) : M('cFrameO', '#2a3a4e', { em: '#0a1420' });
      const wallM = cat => { const col = { f: '#3a4656', w: '#6a2e2a', s: '#23405e', l: '#5a2a5e', e: '#1a2230' }[cat]; return M('cWall' + race + cat, col, { em: hexMul(col, .5) }); };
      const crateM = M('cCrate', '#a8784a', { em: '#2a1a0a' }), crate2 = M('cCrate2', '#6a7a8a', { em: '#1a1e24' }), dark = M('cDark', '#3a4250', { em: '#0e1218' }), white = M('cWhite', '#e8e8e8', { em: '#4a4a4a' });
      const water = M('cWater', '#3fb8ff', { em: '#1a5aa8', alpha: .85 }), glass = M('cGlass', '#9fd8ff', { em: '#203850', alpha: .25, back: true });
      const cyan = G('cCyan', '#5ae6ff'), purple = G('cPurple', '#c890ff'), green = G('cGreen', '#7aff9a'), red = G('cRed', '#ff4a3a'), amber = G('cAmber', '#ffc860'), blueG = G('cBlueG', '#7fc8ff');
      // ---- 豎井 ----
      const sx = (X(CL.shaft[0]) + X(CL.shaft[1])) / 2, sw = X(CL.shaft[1]) - X(CL.shaft[0]);
      if (plant) {
        cyl(H + hL * .9, sw * .8, M('cTrunk', '#9a7430', { em: '#3a2808' }), sx, y0 + (H + hL * .9) / 2, 0, 12);
        const core = cyl(H + hL * .7, sw * .18, purple, sx, y0 + (H + hL * .7) / 2, -sw * .3, 8);
        ticks.push(t => core.scaling.x = core.scaling.z = 1 + .3 * Math.sin(t * 3));
        // 樹冠: 在船殼頂上長出來
        const leafM = M('cLeaf', '#5aa82a', { em: '#1e4008' }), leaf2 = M('cLeaf2', '#8ac84a', { em: '#2e5a12' }), ct = GEO.top + hL * .5;
        cyl(ct - (y0 + H), sw * .5, M('cTrunk', '#9a7430'), sx, (ct + y0 + H) / 2, 0, 10);
        [[0, .9, 0, 1.5], [-.9, .55, .2, 1.1], [.9, .6, -.1, 1.15], [-.4, 1.35, -.2, 1], [.5, 1.3, .3, 1], [-1.5, .25, 0, .75], [1.5, .3, .1, .8], [0, .5, .7, 1], [0, .55, -.7, 1]].forEach(([dx, dy, dz, r], i) => {
          const m = sph(hL * 1.25 * r, i % 2 ? leaf2 : leafM, sx + dx * hL, ct + dy * hL, dz * hL); ticks.push(t => m.position.y = ct + dy * hL + Math.sin(t * 1.2 + i) * hL * .03);
        });
      } else {
        box(sw * .8, H, D * .6, glass, sx, y0 + H / 2, 0);
        if (orca) { for (let k = 0; k < 8; k++) { const b = sph(hL * (.06 + (k % 3) * .03), glass, sx, 0, 0); ticks.push(t => { const f = (t * .25 + k / 8) % 1; b.position.set(sx + Math.sin(t * 2 + k) * sw * .2, y0 + f * H, (k % 3 - 1) * D * .1); }); } }
        else { const car = box(sw * .7, hL * .55, D * .5, dark, sx, 0, 0); box(sw * .6, hL * .08, D * .45, blueG, sx, 0, 0).parent = car; car.getChildMeshes()[0].position.set(0, hL * .1, -D * .01); ticks.push(t => car.position.y = y0 + hL * .3 + (H - hL * .6) * (.5 + .5 * Math.sin(t * .6))); }
      }
      // 樹人: 金色樹枝骨架 (在艙室後面, 從船殼裡透出來)
      if (plant) {
        for (let k = 0; k < 6; k++) {
          const xa = X(-.1 + k * .24), pts = [V(xa - hL, GEO.bot * .9, D * .62), V(xa + hL * .3, cy - H * .2, D * .62), V(xa - hL * .3, cy + H * .2, D * .62), V(xa + hL, GEO.top * .9, D * .62)];
          const tube = MB.CreateTube('rib', { path: B.Curve3.CreateCatmullRomSpline(pts, 8).getPoints(), radius: hL * .05, tessellation: 6 }, scene); part(tube, frameM, 0, 0, 0);
        }
      }
      // 半透明外殼: 把艙室包成一顆膠囊 (樹人紫色玻璃, 人類鋼藍色, 虎鯨深色), 畫在艙室後面
      { const shM = M('cShell' + race, race === 'human' ? '#7a8ea8' : plant ? '#a070ff' : '#1a2230', { em: race === 'human' ? '#1a2a40' : plant ? '#3a1a6a' : '#0a1018', alpha: .22, back: true });
        const sh = sph(1, shM, cx + Lb * .04, cy, 0); sh.scaling.set(Lb * 1.22, H * 1.5, D * 1.7); sh.renderingGroupId = 0; }
      // ---- 艙室 ----
      CL.rooms.forEach((r, idx) => {
        const x0 = X(r.x0), x1 = X(r.x1), w = x1 - x0 - th * 2, h = r.lv < 0 ? H : hL, yb = r.lv < 0 ? y0 : y0 + r.lv * hL, xc = (x0 + x1) / 2;
        const fl = box(w, th, D, floorM, xc, yb + th / 2, 0), bk = box(w, h - th, th, wallM(r.cat), xc, yb + h / 2, D / 2);
        for (const m of [fl, bk]) { m.isPickable = true; m.metadata = { room: idx }; }
        box(th, h, D, frameM, x0 + th / 2, yb + h / 2, 0); box(th, h, D, frameM, x1 - th / 2, yb + h / 2, 0);
        if (r.lv === nL - 1 || r.lv < 0) box(w + th * 2, th, D, frameM, xc, yb + h - th / 2, 0);
        anchors.push({ r, idx, p: V(xc, yb + h * .55, -D * .2) });
        roomProps(r, xc, yb + th, w, h - th * 2, D, { box, cyl, sph, part, MB, V, M, G, cyan, purple, green, red, amber, blueG, white, dark, water, glass, crateM, crate2, plant, nL, ticks });
      });
      // ---- 船員: 沿樓層走, 換樓層走到豎井 ----
      const bodyM = race === 'human' ? M('cSuit', '#ff9a3a', { em: '#5a2a08' }) : plant ? M('cTreeman', '#6ab83a', { em: '#2a4a12' }) : M('cOrca', '#14181f', { em: '#05070a' });
      const headM = race === 'human' ? M('cHelm', '#e8eef4', { em: '#404850' }) : plant ? M('cLeafHat', '#b8e86a', { em: '#4a6a1a' }) : white;
      const floorY = l => y0 + l * hL + th;
      for (let i = 0; i < Math.min(CREW[S.cls], 14); i++) {
        const n = new B.TransformNode('crew', scene); n.parent = inner;
        if (orca) { const b = sph(hL * .3, bodyM, 0, 0, 0); b.scaling.set(1.6, .8, .8); b.parent = n; const belly = sph(hL * .26, headM, 0, -hL * .05, 0); belly.scaling.set(1.4, .5, .7); belly.parent = n; }
        else { const b = part(MB.CreateCapsule('cb', { radius: hL * .07, height: hL * .34, tessellation: 8 }, scene), bodyM, 0, hL * .17, 0); b.parent = n; const hd = sph(hL * .14, headM, 0, hL * .4, 0); hd.parent = n; }
        const r0 = CL.rooms[i % CL.rooms.length], l = Math.max(0, r0.lv);
        walkers.push({ n, lv: l, x: X((r0.x0 + r0.x1) / 2) + (Math.random() - .5) * hL * .4, y: floorY(l), z: -D * (.05 + Math.random() * .25), path: [], wait: Math.random() * 3, ph: Math.random() * 6 });
      }
      GEO.floorY = floorY; GEO.sx = sx; GEO.X = X;
      // 只有發光材質 (螢幕, 水晶, 引擎光) 進泛光層, 其他房間結構不要糊成一片
      for (const m of inner.getChildMeshes()) if (!(m.material && m.material.disableLighting)) glowL.addExcludedMesh(m);
    }
    // 每種艙室的 3D 小道具 (xc: 中心, yb: 地板上緣, w / h / D: 房間大小)
    function roomProps(r, xc, yb, w, h, D, K) {
      const { box, cyl, sph, MB, M, cyan, purple, green, red, amber, blueG, white, dark, water, glass, crateM, crate2, plant, nL, ticks } = K, k = r.k, x0 = xc - w / 2, zb = D * .3;
      const along = m => { m.rotation.z = Math.PI / 2; return m; };
      if (k === 'bridge') {
        for (let j = 0; j < 3; j++) { const s = box(w * .24, h * .32, h * .02, cyan, x0 + w * (.2 + j * .3), yb + h * .62, D * .45); ticks.push(t => s.scaling.y = .95 + .05 * Math.sin(t * 2 + j)); }
        box(w * .6, h * .22, D * .25, dark, xc, yb + h * .11, zb * .6); cyl(h * .25, h * .2, M('cChair', '#c8a050', { em: '#3a2a10' }), xc, yb + h * .2, -D * .05);
        const ring = MB.CreateTorus('rg', { diameter: w * .5, thickness: h * .03, tessellation: 24 }, scene); K.part(ring, amber, xc, yb + h * .02, -D * .05);
      } else if (k === 'quarters') {
        const n = Math.max(1, Math.round(w / (h * .9)));
        for (let j = 0; j < n; j++) for (let lv = 0; lv < 2; lv++) { const bx = x0 + w * (j + .5) / n; box(w / n * .8, h * .08, D * .45, M('cBed', '#8a6a4a', { em: '#2a1a0a' }), bx, yb + h * (.12 + lv * .38), zb * .5); box(w / n * .75, h * .05, D * .4, white, bx, yb + h * (.18 + lv * .38), zb * .5); }
        sph(h * .1, amber, x0 + w * .9, yb + h * .8, D * .4);
      } else if (k === 'hold' || k === 'cargo') {
        const full = k === 'hold' ? cargoUsed() / Math.max(1, st().cargo) : .6, s = h * .28, cols = Math.max(2, Math.floor(w / (s * 1.1))), n = Math.ceil(full * cols * 2);
        for (let j = 0; j < n; j++) box(s, s, s, j % 3 ? crateM : crate2, x0 + s * .6 + (j % cols) * s * 1.1, yb + s / 2 + Math.floor(j / cols) * s, zb * ((j % 2) ? .2 : .8));
      } else if (k === 'engine') {
        for (let j = 0; j < nL; j++) { const ey = yb + h * (j + .5) / nL, c = along(cyl(w * .8, h / nL * .55, M('cEng', '#a8b0bc', { em: '#2a3038' }), xc, ey, 0)); const d = along(cyl(w * .05, h / nL * .45, plant ? purple : blueG, x0 + w * .05, ey, 0)); ticks.push(t => d.scaling.x = d.scaling.z = .85 + .15 * Math.sin(t * 8 + j)); }
      } else if (k === 'pool' || k === 'spa') {
        const wt = box(w * .85, h * .4, D * .7, water, xc, yb + h * .2, 0); ticks.push(t => wt.scaling.y = 1 + .04 * Math.sin(t * 3));
        if (k === 'spa') for (let j = 0; j < 5; j++) { const b = sph(h * .06, white, 0, 0, 0); ticks.push(t => { const f = (t * .4 + j / 5) % 1; b.position.set(x0 + w * (.15 + j * .17), yb + h * (.1 + f * .5), (j % 2 - .5) * D * .3); }); }
      } else if (k === 'holo' || k === 'holo2') {
        const g = box(w * .85, h * .8, D * .7, k === 'holo2' ? purple : cyan, xc, yb + h * .4, 0); g.material = M('cHoloW' + k, '#000000', { em: k === 'holo2' ? '#c890ff' : '#5affd8', flat: true }); g.material.wireframe = true;
        const o = sph(h * .2, green, xc, yb + h * .45, 0); ticks.push(t => { o.position.x = xc + Math.sin(t) * w * .25; o.position.y = yb + h * (.45 + .1 * Math.sin(t * 2)); });
      } else if (k === 'bar') {
        box(w * .8, h * .3, D * .25, M('cBar', '#7a4a22', { em: '#2a1408' }), xc, yb + h * .15, zb);
        for (let j = 0; j < 5; j++) cyl(h * .14, h * .06, [amber, green, red][j % 3], x0 + w * (.2 + j * .15), yb + h * .37, zb);
        for (let j = 0; j < 3; j++) cyl(h * .25, h * .12, dark, x0 + w * (.25 + j * .25), yb + h * .12, -D * .1);
      } else if (k === 'gym') {
        box(w * .45, h * .1, D * .3, dark, x0 + w * .3, yb + h * .05, zb * .5);
        const bar = along(cyl(w * .3, h * .04, white, x0 + w * .75, yb + h * .4, 0)); const p1 = cyl(h * .05, h * .22, dark, 0, 0, 0); const p2 = cyl(h * .05, h * .22, dark, 0, 0, 0);
        ticks.push(t => { const y = yb + h * (.3 + .2 * Math.abs(Math.sin(t * 2))); bar.position.y = y; p1.position.set(x0 + w * .6, y, 0); p2.position.set(x0 + w * .9, y, 0); p1.rotation.z = p2.rotation.z = Math.PI / 2; });
      } else if (k === 'missile' || k === 'bigmag') {
        const n = Math.max(2, Math.floor(w / (h * .16)));
        for (let j = 0; j < n; j++) { const mx = x0 + w * (j + .5) / n; cyl(h * .55, h * .1, white, mx, yb + h * .3, zb * .4); cyl(h * .1, h * .1, red, mx, yb + h * .62, zb * .4); }
      } else if (k === 'qtorp') {
        for (let j = 0; j < 2; j++) { along(cyl(w * .85, h * .2, dark, xc, yb + h * (.2 + j * .32), 0)); along(cyl(w * .7, h * .06, green, xc, yb + h * (.2 + j * .32), -h * .1)); }
      } else if (k === 'turret' || k === 'railgun' || k === 'rlance' || k === 'ciws') {
        box(w * .35, h * .45, D * .5, dark, x0 + w * .3, yb + h * .22, 0);
        const br = along(cyl(w * .55, h * .1, k === 'rlance' ? purple : k === 'railgun' ? blueG : white, x0 + w * .68, yb + h * .32, 0)); ticks.push(t => br.position.x = x0 + w * .68 - Math.max(0, Math.sin(t * 2)) ** 8 * w * .05);
      } else if (k === 'hangar') {
        const f = box(w * .4, h * .08, D * .4, M('cFighter', '#9aa6b4', { em: '#2a3038' }), xc, yb + h * .1, 0); box(w * .15, h * .05, D * .7, M('cFighter', '#9aa6b4'), xc - w * .05, yb + h * .1, 0);
      } else if (k === 'spore') {
        for (let j = 0; j < 3; j++) { cyl(h * .55, h * .25, M('cJar', '#7aff7a', { em: '#1a5a1a', alpha: .45 }), x0 + w * (.2 + j * .3), yb + h * .28, 0); const b = sph(h * .06, green, 0, 0, 0); ticks.push(t => b.position.set(x0 + w * (.2 + j * .3), yb + h * (.1 + ((t * .3 + j * .3) % 1) * .4), 0)); }
      } else if (k === 'wave') {
        const tr = MB.CreateTorus('wv', { diameter: h * .6, thickness: h * .05, tessellation: 24 }, scene); K.part(tr, purple, xc, yb + h * .45, 0); tr.rotation.x = Math.PI / 2; ticks.push(t => { tr.rotation.y = t; tr.scaling.setAll(.8 + .2 * Math.sin(t * 3)); });
      } else if (k === 'ecm' || k === 'ecm2' || k === 'fcs') {
        cyl(h * .4, h * .06, dark, x0 + w * .35, yb + h * .2, 0);
        const dish = MB.CreateSphere('dish', { diameter: h * .5, segments: 12, slice: .35, sideOrientation: B.Mesh.DOUBLESIDE }, scene); K.part(dish, k === 'ecm2' ? purple : k === 'fcs' ? green : blueG, x0 + w * .35, yb + h * .5, 0); dish.rotation.x = Math.PI;
        ticks.push(t => dish.rotation.y = t * 1.2);
        box(w * .25, h * .3, h * .03, green, x0 + w * .75, yb + h * .55, D * .45);
      } else if (k === 'shieldb' || k === 'rshield') {
        const o = sph(h * .45, k === 'rshield' ? purple : blueG, xc, yb + h * .4, 0); ticks.push(t => o.scaling.setAll(.85 + .15 * Math.sin(t * 3)));
        box(w * .3, h * .1, D * .3, dark, xc, yb + h * .05, 0);
      } else if (k === 'turbo' || k === 'rengine') {
        along(cyl(w * .75, h * .4, M('cTurbo', '#7a8494', { em: '#20242c' }), xc, yb + h * .3, 0)); const g = along(cyl(w * .7, h * .1, amber, xc, yb + h * .3, -h * .18)); ticks.push(t => g.scaling.x = g.scaling.z = .8 + .2 * Math.sin(t * 10));
      } else if (k === 'printer') {
        const fr = box(w * .7, h * .75, D * .5, dark, xc, yb + h * .38, 0); fr.material = M('cPrinterW', '#000000', { em: '#8a96a8', flat: true }); fr.material.wireframe = true;
        const hd = box(h * .12, h * .08, h * .12, amber, xc, yb + h * .7, 0); ticks.push(t => hd.position.x = xc + Math.sin(t * 2) * w * .28);
      } else if (k === 'cloak') {
        const c = box(w * .7, h * .7, D * .5, M('cCloak', '#c8dcff', { em: '#6a7a9a', alpha: .2 }), xc, yb + h * .35, 0); ticks.push(t => c.visibility = .4 + .4 * Math.sin(t * 5));
      } else if (k === 'drill') {
        box(w * .4, h * .25, D * .4, dark, x0 + w * .25, yb + h * .12, 0); const beam = along(cyl(w * .45, h * .03, red, x0 + w * .7, yb + h * .15, 0)); ticks.push(t => beam.visibility = .5 + .5 * Math.sin(t * 12));
      } else if (k === 'rhull') {
        const s = MB.CreateSphere('sh', { diameter: h * .8, segments: 12, slice: .5 }, scene); K.part(s, M('cShell', '#f0d8c0', { em: '#4a3a2a' }), xc, yb, 0);
      } else if (k === null) {
        const g = box(w * .85, h * .85, D * .7, dark, xc, yb + h * .43, 0); g.material = M('cEmpty', '#000000', { em: '#5a6a80', flat: true }); g.material.wireframe = true;
      } else {
        box(w * .5, h * .45, D * .4, dark, xc, yb + h * .22, 0); for (let j = 0; j < 3; j++) { const l = box(h * .06, h * .06, h * .02, green, x0 + w * (.35 + j * .15), yb + h * .35, -D * .2 - h * .01); ticks.push(t => l.visibility = (Math.floor(t * 3) + j) % 3 ? 1 : .2); }
      }
    }
    // 每格: 動畫, 船員走路, 名牌位置
    function tickInterior() {
      const t = performance.now() / 1000, dt = Math.min(.05, t - (lastT || t)); lastT = t;
      for (const f of ticks) f(t);
      const { X, floorY, sx, Lb, hL } = GEO, orca = S.race === 'orca', sp = Lb / (orca ? 9 : 14);
      for (const p of walkers) {
        if (!p.path.length) {
          p.wait -= dt;
          if (p.wait <= 0) { const r = CL.rooms[Math.floor(Math.random() * CL.rooms.length)], tl = r.lv < 0 ? Math.floor(Math.random() * CL.nL) : r.lv, tx = X(r.x0 + (r.x1 - r.x0) * (.25 + Math.random() * .5)); p.path = tl === p.lv ? [[tx, floorY(tl), tl]] : [[sx, floorY(p.lv), p.lv], [sx, floorY(tl), tl], [tx, floorY(tl), tl]]; p.wait = 1.5 + Math.random() * 3; }
        } else {
          const [tx, ty, tl] = p.path[0], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy), s = sp * dt;
          if (d <= s) { p.x = tx; p.y = ty; p.lv = tl; p.path.shift(); } else { p.x += dx / d * s; p.y += dy / d * s; if (Math.abs(dx) > 1e-4) p.dir = Math.sign(dx); }
        }
        p.ph += dt * 6;
        p.n.position.set(p.x, p.y + (orca ? hL * .3 + Math.sin(p.ph * .5) * hL * .05 : p.path.length ? Math.abs(Math.sin(p.ph)) * hL * .03 : 0), p.z);
        p.n.rotation.y = (p.dir || 1) > 0 ? 0 : Math.PI;
      }
      placeLabels();
    }
    // 名牌: 最上層和引擎室的放在船上方, 其他放在船下方, 太擠就往外多排一列; 線拉到房間
    function placeLabels() {
      const W = engine.getRenderWidth(), Hh = engine.getRenderHeight(), k = engine.getHardwareScalingLevel(), vp = cam.viewport.toGlobal(W, Hh), mtx = scene.getTransformMatrix(), I = B.Matrix.Identity();
      const pr = v => { const p = B.Vector3.Project(v, I, mtx, vp); return [p.x * k, p.y * k]; };
      const topY = pr(new B.Vector3(GEO.cx, GEO.top + GEO.hL * (S.race === 'plant' ? 2.4 : .6), 0))[1], botY = pr(new B.Vector3(GEO.cx, GEO.bot - GEO.hL * .3, 0))[1];
      const rows = { up: [], dn: [] }, svg = lbl.querySelector('svg');
      let lines = '';
      const items = anchors.map(a => ({ a, s: pr(a.p), up: a.r.lv < 0 || a.r.lv === CL.nL - 1 })).sort((p, q) => p.s[0] - q.s[0]);
      for (const it of items) {
        const el = it.a.el, wd = it.a.wd || (it.a.wd = el.offsetWidth || 70), side = it.up ? rows.up : rows.dn;
        let left = Math.max(4, Math.min(innerWidth - wd - 4, it.s[0] - wd / 2)), row = 0;
        while ((side[row] ?? -1e9) > left - 4) row++;
        side[row] = left + wd;
        const y = it.up ? topY - 30 - row * 28 : botY + 6 + row * 28;
        el.style.transform = `translate(${left}px,${y}px)`;
        el.classList.toggle('sel', it.a.idx === selRoom);
        lines += `<line x1="${left + wd / 2}" y1="${it.up ? y + 24 : y}" x2="${it.s[0]}" y2="${it.s[1]}" stroke="${it.a.idx === selRoom ? '#ffc94a' : 'rgba(230,240,255,.75)'}" stroke-width="1.5"/><circle cx="${it.s[0]}" cy="${it.s[1]}" r="3.5" fill="#fff"/>`;
      }
      svg.innerHTML = lines;
    }
    function makeLabels() {
      lbl.innerHTML = '<svg style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"></svg>';
      for (const a of anchors) { const el = document.createElement('div'); el.className = 'v3dTag'; el.textContent = `${a.r.icon} ${a.r.name}`; el.onclick = () => { selRoom = a.idx; showInfo(); }; lbl.appendChild(el); a.el = el; }
    }
    function showInfo() {
      const el = box.querySelector('#v3dInfo'), r = cabin && CL && CL.rooms[selRoom];
      el.hidden = !cabin;
      el.innerHTML = r ? roomInfo(r) : `點艙室或名牌看說明・士氣 ${Math.round(S.morale)}／${st().moraleCap}・船員 ${CREW[S.cls]} 人` + (inStation ? '' : '<br>停靠太空站時可以在「裝備」換裝備');
    }
    function setCabin(on) {
      cabin = on && own;
      box.querySelector('#v3dCab').textContent = cabin ? '🚀 外觀' : '🛏 透視船艙';
      box.querySelector('#v3dCab').hidden = !own;
      shipNode.getChildMeshes().forEach(m => m.visibility = cabin ? .55 : 1);
      cam.useAutoRotationBehavior = !cabin; selRoom = -1;
      if (cabin) {
        buildInterior(); makeLabels();
        // 從側面偏左前上方看 (像概念圖), 船頭朝右, 整艘船加上名牌塞進畫面寬度
        const asp = engine.getRenderWidth() / engine.getRenderHeight(), hf = 2 * Math.atan(Math.tan(cam.fov / 2) * asp), need = GEO.Lb * (asp < 1 ? 1.45 : 1.25);
        cam.target.set(GEO.cx, GEO.cy + GEO.hL * (S.race === 'plant' ? .5 : 0), 0); cam.alpha = -Math.PI / 2 - .3; cam.beta = 1.36;
        cam.radius = Math.min(cam.upperRadiusLimit, Math.max(cam.lowerRadiusLimit, need / 2 / Math.tan(Math.min(hf, cam.fov) / 2)));
      } else {
        if (inner) { inner.dispose(); inner = null; }
        shipNode.scaling.setAll(1); cam.target.set(0, 0, 0); lbl.innerHTML = '';
      }
      lbl.hidden = !cabin;
      showInfo();
    }
    function open(race, k, title, sub, opt) {
      if (!box) build();
      own = !!(opt && opt.own);
      if (shipNode) shipNode.dispose();
      shipNode = kit.spawn(kit.shipTemplate(race, k));
      shipNode.getChildMeshes().forEach(m => m.renderingGroupId = 0);
      for (const e of (shipNode.metadata && shipNode.metadata.eng) || []) e.scaling.set(1.2, .9, .9);
      const L = 2.4 + k * .1; cam.radius = L * 2.6 + (cam.getEngine().getRenderWidth() < cam.getEngine().getRenderHeight() ? L * 1.2 : 0); cam.alpha = -2.2; cam.beta = 1.05;
      box.querySelector('#v3dName').textContent = title || '';
      box.querySelector('#v3dSub').textContent = sub || '';
      box.style.display = 'block'; engine.resize();
      setCabin(!!(opt && opt.cabin));
    }
    function close() { if (box) box.style.display = 'none'; }
    return { open, close };
  })();
