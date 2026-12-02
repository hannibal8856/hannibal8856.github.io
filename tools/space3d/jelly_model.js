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
      const bell = new B.StandardMaterial('jBell', scene); bell.diffuseColor = C3('#6a5ad8'); bell.emissiveTexture = veinTex(); bell.emissiveColor = C3('#ffffff'); bell.alpha = .62; bell.backFaceCulling = false; bell.specularColor = C3('#c8c0ff'); bell.specularPower = 80;
      const arm = new B.StandardMaterial('jArm', scene); arm.diffuseColor = C3('#8a7aff'); arm.emissiveTexture = veinTex(); arm.emissiveColor = C3('#d8d0ff'); arm.alpha = .5; arm.backFaceCulling = false;
      const ten = new B.StandardMaterial('jTen', scene); ten.disableLighting = true; ten.emissiveColor = C3('#9a90ff'); ten.alpha = .55;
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
      r.getChildMeshes().forEach(m => m.isPickable = false);
      r.metadata = {
        tick(t, heal) {
          const p = Math.sin(t * 1.6);
          bell.scaling.set(1 - p * .04, .5 * (1 + p * .1), 1 - p * .04); inner.scaling.set(1 - p * .05, .42 * (1 + p * .12), 1 - p * .05);
          rim.scaling.set(1 - p * .04, 1, 1 - p * .04);
          for (const s of sway) { s.n.rotation.x = Math.sin(t * 1.1 + s.ph) * s.amp; s.n.rotation.z = Math.cos(t * .9 + s.ph) * s.amp; }
          M.bell.emissiveColor.set(heal ? 1.4 : 1, heal ? 1.4 : 1, heal ? 1.5 : 1);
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
