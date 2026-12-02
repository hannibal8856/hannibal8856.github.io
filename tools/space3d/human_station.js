      } else { // human: 2026-12-02 第二版, 盡量照使用者的圖: 暗鐵灰色厚外環, 十字主臂, 跨在環上的大機庫, 八角指揮塔和下垂塔柱, 貨櫃堆, 燃料槽, 太陽能板
        const H1 = hullMat('stHullA', '#8a8f96', [3, 3]), H2 = hullMat('stHullB', '#6c7178', [2, 2]), H3 = hullMat('stHullC', '#4a4e55', [2, 2]);
        const winB = glowMat('stWinB', '#5fb4ff'), winY = glowMat('stWinY', '#ffb44a'), yel = mat('stYel', '#d8a020', { spec: '#ffe0a0', pow: 60 }), pad = mat('stPad', '#2e3238', { spec: '#202228' });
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
          block(len, 4, 6, H3, P(a, RR + 12, 17), ry); block(len, 4, 6, H3, P(a, RR - 12, 17), ry); block(len, 1.5, 10, haz, P(a, RR, 15.5), ry);
          winRow(a, RR + 25.5, 4, len * .75, winB); winRow(a, RR + 25.5, -6, len * .5, winB); winRow(a, RR - 25.5, 4, len * .6, i % 2 ? winY : winB);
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
        for (const a of [Math.PI / 4 + Math.PI / 2, Math.PI / 4 + Math.PI, Math.PI / 4 + Math.PI * 1.5, Math.PI / 4]) {
          const c = P(a, 165, -14);
          part(oct(5, 92), pad, r, c).rotation.y = Math.PI / 8;
          part(MB.CreateTorus('pc', { diameter: 50, thickness: 1.8, tessellation: 28 }, scene), yel, r, c.add(V(0, 3, 0)));
          for (let k = 0; k < 8; k++) { const b = k / 8 * 6.283; block(18, 1.2, 4, haz, c.add(V(Math.cos(b) * 40, 3, Math.sin(b) * 40)), -b + Math.PI / 2); }
          const sh = new B.TransformNode('shuttle', scene); sh.parent = r; sh.position = c.add(V(0, 6, 0)); sh.rotation.y = -a;
          along(part(MB.CreateCylinder('sb', { height: 26, diameterTop: 2, diameterBottom: 9, tessellation: 6 }, scene), H1, sh));
          part(MB.CreateBox('sw', { width: 10, height: 1.2, depth: 22 }, scene), H1, sh, V(-4, 0, 0));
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
