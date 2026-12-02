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
      const { alb, nrm } = panelMaps(), m = new B.StandardMaterial(key, scene);
      const ta = alb.clone(), tn = nrm.clone(); ta.uScale = tn.uScale = uv[0]; ta.vScale = tn.vScale = uv[1];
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
      const hull = hullMat('hHullHD', '#ffffff', [2, 1]), hull2 = hullMat('hHull2HD', '#c8ccd2', [1.5, 1.5]), dark = hullMat('hDarkHD', '#6a7078', [2, 2]);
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
        part(MB.CreateSphere('eg', { diameter: er * 2.4, segments: 8 }, scene), glowMat('hEng', '#58b8ff'), pod, V(-.75, 0, 0)).metadata = 'eng';
        if (Math.abs(z) > .01) part(MB.CreateBox('strut', { width: .4, height: .06, depth: Math.abs(z) }, scene), dark, r, V(x0 + .1, 0, z / 2));
      }
      mergeByMaterial(r);
      // MergeMeshes disposes the originals; keep only the merged meshes and the engine glows
      return finish(r);
    }
