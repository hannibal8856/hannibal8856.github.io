      } else { // human: 2026-12-02 照使用者的圖重做: 八角指揮塔, 艙段組成的外環, 機庫, 停機坪, 燃料槽, 太陽能板
        const H1 = hullMat('stHullA', '#b4b8be', [3, 3]), H2 = hullMat('stHullB', '#92989f', [2, 2]), H3 = hullMat('stHullC', '#6a7078', [2, 2]);
        const winB = glowMat('stWinB', '#6fc4ff'), winY = glowMat('stWinY', '#ffc86a'), yel = mat('stYel', '#d8a020', { spec: '#ffe0a0', pow: 60 }), pad = mat('stPad', '#3a3e46', { spec: '#202228' }), red = glowMat('stRedL', '#ff3a3a'), bcR = glowMat('stBeaconR', '#ff3a3a'), bcB = glowMat('stBeaconB', '#7fd0ff');
        const R = prng(2024), oct = (h, d, tess = 8) => MB.CreateCylinder('o', { height: h, diameter: d, tessellation: tess }, scene);
        const block = (w, h, d, m, pos, ry = 0) => { const b = part(MB.CreateBox('bk', { width: w, height: h, depth: d }, scene), m, r, pos); b.rotation.y = ry; return b; };
        const label = (text, w) => { const t = dyn('lbl' + text, 256, 64, (x, W2, H2) => { x.fillStyle = '#7d838b'; x.fillRect(0, 0, W2, H2); x.strokeStyle = '#4a5058'; x.lineWidth = 4; x.strokeRect(2, 2, W2 - 4, H2 - 4); x.fillStyle = '#e8ecf0'; x.font = '900 34px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W2 / 2, H2 / 2 + 2); }); return mat('lblM' + text, '#ffffff', { tex: t, spec: '#303030' }); };
        // ---- central command tower: stacked octagonal tiers with window bands, spires on top ----
        const tiers = [[0, 60, 150], [30, 26, 128], [52, 34, 110], [76, 28, 92], [98, 30, 70], [120, 40, 46], [150, 30, 30]];
        for (const [y, h, d] of tiers) { part(oct(h, d), H1, r, V(0, y, 0)).rotation.y = Math.PI / 8; part(oct(6, d + 4), H3, r, V(0, y + h / 2 + 2, 0)).rotation.y = Math.PI / 8; }
        for (const [y, d] of [[52, 112], [98, 72], [120, 48]]) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + Math.PI / 8 + Math.PI / 8, w = part(MB.CreateBox('tw', { width: d * .3, height: 8, depth: 1 }, scene), winB, r, V(Math.cos(a) * d * .47, y, Math.sin(a) * d * .47)); w.rotation.y = -a + Math.PI / 2; }
        for (const [x, z, hgt] of [[0, 0, 120], [10, 6, 80], [-9, -7, 70], [12, -10, 60]]) part(MB.CreateCylinder('sp', { height: hgt, diameterTop: 0, diameterBottom: 7, tessellation: 6 }, scene), H3, r, V(x, 165 + hgt / 2, z));
        part(MB.CreateSphere('tdome', { diameter: 26, segments: 10 }, scene), H1, r, V(34, 112, 18));
        part(MB.CreateSphere('tdome2', { diameter: 20, segments: 10 }, scene), H1, r, V(-30, 92, -26));
        // lower column hanging under the tower
        for (const [y, h, d] of [[-50, 40, 90], [-95, 50, 64], [-140, 40, 50], [-175, 30, 34]]) { part(oct(h, d), H2, r, V(0, y, 0)).rotation.y = Math.PI / 8; part(oct(4, d + 3), H3, r, V(0, y - h / 2, 0)).rotation.y = Math.PI / 8; }
        for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; part(MB.CreateBox('lw', { width: 12, height: 6, depth: 1 }, scene), i % 2 ? winB : winY, r, V(Math.cos(a) * 33, -95, Math.sin(a) * 33)).rotation.y = -a + Math.PI / 2; }
        part(MB.CreateCylinder('spD', { height: 90, diameterTop: 6, diameterBottom: 0, tessellation: 6 }, scene), H3, r, V(0, -235, 0));
        // ---- outer ring: chunky modules along a circle, with a track on top and window strips ----
        const RR = 250, NSEG = 28;
        for (let i = 0; i < NSEG; i++) {
          const a = i / NSEG * 6.283, len = RR * 6.283 / NSEG * 1.02, x = Math.cos(a) * RR, z = Math.sin(a) * RR;
          block(len, 30, 40, i % 3 ? H1 : H2, V(x, 0, z), -a + Math.PI / 2);
          block(len, 4, 14, H3, V(x, 17, z), -a + Math.PI / 2);
          const w1 = block(len * .7, 4, 1, winB, V(Math.cos(a) * (RR + 20.5), 2, Math.sin(a) * (RR + 20.5)), -a + Math.PI / 2);
          if (i % 2) block(len * .5, 4, 1, winY, V(Math.cos(a) * (RR - 20.5), 2, Math.sin(a) * (RR - 20.5)), -a + Math.PI / 2);
          if (R() < .45) block(len * .6, 14 + R() * 12, 26, R() < .5 ? H2 : H3, V(Math.cos(a) * (RR + 4), 20 + R() * 4, Math.sin(a) * (RR + 4)), -a + Math.PI / 2);
          if (R() < .25) part(MB.CreateCylinder('ant', { height: 30 + R() * 30, diameterTop: 0, diameterBottom: 3, tessellation: 5 }, scene), H3, r, V(x, 40, z));
        }
        // four corridors to the tower, with lit windows
        for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; const c = block(RR - 70, 16, 18, H2, V(Math.cos(a) * (RR / 2 + 35), 0, Math.sin(a) * (RR / 2 + 35)), -a); block(RR - 80, 3, 1, winB, V(Math.cos(a) * (RR / 2 + 35) - Math.sin(a) * 9.5, 2, Math.sin(a) * (RR / 2 + 35) + Math.cos(a) * 9.5), -a); }
        // ---- hangars on the ring with glowing yellow bays and name plates ----
        [['DOCK A', .55], ['DOCK B', 3.35], ['DOCK C', 5.0], ['B7', 2.3]].forEach(([name, a]) => {
          const x = Math.cos(a) * (RR + 14), z = Math.sin(a) * (RR + 14), ry = -a + Math.PI / 2;
          const hb = block(78, 44, 62, H1, V(x, 8, z), ry); hb.convertToFlatShadedMesh();
          const bay = part(MB.CreatePlane('bay', { width: 40, height: 24 }, scene), winY, r, V(Math.cos(a) * (RR - 18), 4, Math.sin(a) * (RR - 18))); bay.rotation.y = -a - Math.PI / 2;
          const lb = part(MB.CreatePlane('lb', { width: 44, height: 11 }, scene), label(name), r, V(Math.cos(a) * (RR + 45.5), 18, Math.sin(a) * (RR + 45.5))); lb.rotation.y = -a + Math.PI / 2;
          for (let k = 0; k < 2; k++) part(MB.CreateCylinder('ha', { height: 26, diameterTop: 0, diameterBottom: 3, tessellation: 5 }, scene), H3, r, V(x + Math.sin(a) * (k * 20 - 10), 44, z - Math.cos(a) * (k * 20 - 10)));
          part(MB.CreateSphere('hd', { diameter: 12, segments: 8 }, scene), H1, r, V(x - Math.sin(a) * 30, 34, z + Math.cos(a) * 30));
        });
        // ---- landing pads inside the ring, each with a parked shuttle and a yellow crane ----
        for (const a of [1.2, 2.9, 4.4, 5.9]) {
          const d = RR * .62, x = Math.cos(a) * d, z = Math.sin(a) * d;
          part(MB.CreateCylinder('pad', { height: 4, diameter: 70, tessellation: 8 }, scene), pad, r, V(x, -6, z)).rotation.y = Math.PI / 8;
          part(MB.CreateTorus('pr', { diameter: 46, thickness: 1.6, tessellation: 24 }, scene), yel, r, V(x, -3.5, z));
          block(30, 1, 3, yel, V(x, -3.5, z), a); block(3, 1, 30, yel, V(x, -3.5, z), a);
          const sh = new B.TransformNode('shuttle', scene); sh.parent = r; sh.position = V(x, 0, z); sh.rotation.y = a * 1.7;
          along(part(MB.CreateCylinder('sb', { height: 22, diameterTop: 2, diameterBottom: 8, tessellation: 6 }, scene), H1, sh));
          part(MB.CreateBox('sw', { width: 8, height: 1, depth: 18 }, scene), H1, sh, V(-3, 0, 0));
          const cr = new B.TransformNode('crane', scene); cr.parent = r; cr.position = V(x + Math.cos(a) * 30, 0, z + Math.sin(a) * 30);
          part(MB.CreateBox('cp', { width: 3, height: 32, depth: 3 }, scene), yel, cr, V(0, 12, 0)); const arm = part(MB.CreateBox('ca', { width: 26, height: 3, depth: 3 }, scene), yel, cr, V(-11, 27, 0)); cr.rotation.y = -a;
        }
        // ---- fuel tank clusters on the outside ----
        for (const a of [1.75, 4.0]) {
          const x = Math.cos(a) * (RR + 50), z = Math.sin(a) * (RR + 50);
          for (let k = 0; k < 3; k++) { const t = part(MB.CreateCylinder('tank', { height: 40, diameter: 22, tessellation: 12 }, scene), k % 2 ? H2 : H1, r, V(x - Math.sin(a) * (k - 1) * 24, 0, z + Math.cos(a) * (k - 1) * 24)); t.rotation.x = Math.PI / 2; t.rotation.y = -a + Math.PI / 2; part(MB.CreateTorus('tr', { diameter: 23, thickness: 1.5, tessellation: 16 }, scene), yel, r, t.position.add(V(0, 0, 0))).rotation = t.rotation.clone(); }
          block(30, 10, 10, H3, V(Math.cos(a) * (RR + 28), 0, Math.sin(a) * (RR + 28)), -a);
        }
        // ---- solar wings on long booms ----
        for (const a of [2.4, 5.55]) {
          const bx = Math.cos(a), bz = Math.sin(a);
          block(140, 6, 6, H3, V(bx * (RR + 70), 0, bz * (RR + 70)), -a);
          for (let k = 0; k < 2; k++) for (const s of [-1, 1]) { const p = block(70, 2, 30, mat('stSolar', '#16204a', { spec: '#8aa0ff', pow: 120 }), V(bx * (RR + 60 + k * 72) - bz * s * 22, 0, bz * (RR + 60 + k * 72) + bx * s * 22), -a); }
        }
        // radar dish
        { const dsh = part(MB.CreateSphere('dish', { diameter: 46, segments: 16, slice: .35, sideOrientation: B.Mesh.DOUBLESIDE }, scene), H1, r, V(Math.cos(.2) * (RR + 10), 52, Math.sin(.2) * (RR + 10))); dsh.rotation = V(Math.PI * .75, 0, 0); part(MB.CreateCylinder('dm', { height: 30, diameter: 5 }, scene), H3, r, V(Math.cos(.2) * (RR + 10), 30, Math.sin(.2) * (RR + 10))); }
        // blinking beacons
        const beacons = [];
        for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2; beacons.push(part(MB.CreateSphere('bc', { diameter: 7, segments: 6 }, scene), i % 2 ? bcR : bcB, r, V(Math.cos(a) * (RR + 22), 26, Math.sin(a) * (RR + 22)))); }
        mergeByMaterial(r);
        const blink = r.getChildMeshes().filter(m => m.material && m.material.name.startsWith('stBeacon'));
        r.metadata = { tick: (t) => { const on = Math.floor(t * 1.5) % 2 === 0; blink.forEach(m => m.isVisible = on); } };
      }
