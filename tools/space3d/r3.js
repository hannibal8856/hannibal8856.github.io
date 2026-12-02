  // ---------- 3D 世界 (Babylon.js) ----------
  // 規則和 2D 版完全一樣; 這裡只把太空中的物體畫成 3D. 雷射, 爆炸, 文字, 箭頭, 搖桿仍由原本的 2D 程式畫在上面那層透明畫布.
  // 座標: 遊戲的 (x, y) 對應 3D 的 (x, 0, -y); 正交相機 45 度往下看, 北方永遠在上面, 所以 2D 疊層只要把 y 壓扁成 sin 45°.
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
    const bg = MB.CreatePlane('bg', { size: 1 }, scene);
    const bgM = new B.StandardMaterial('bgM', scene); bgM.disableLighting = true; bgM.backFaceCulling = false; bg.material = bgM;
    bg.parent = cam; bg.position.z = 30000; bg.isPickable = false; glow.addExcludedMesh(bg);

    // ---- shared helpers ----
    const along = m => { m.rotation.z = -Math.PI / 2; return m; };   // cylinder axis Y -> X (ship nose is +X)
    function part(m, material, parent, pos, rot, sc) { m.material = material; m.parent = parent; if (pos) m.position = pos; if (rot) m.rotation = rot; if (sc) m.scaling = sc; m.isPickable = false; return m; }
    function finish(root) { root.getChildMeshes().forEach(m => { m.isPickable = false; m.alwaysSelectAsActiveMesh = false; }); root.setEnabled(false); return root; }
    let tplN = 0;

    // ---- ship models, unit size (2D size = 1): about 2.6 long, nose toward +X ----
    function humanShip(k) {
      const r = new B.TransformNode('tplH' + k + '_' + (tplN++), scene), L = 1.25 + k * .05, Wd = .55 + k * .05;
      const hull = mat('hHull', '#a9b4c2', { spec: '#c8d4e4', pow: 64 }), dark = mat('hDark', '#3a4352'), glass = mat('hGlass', '#123a5c', { em: '#3fb0ff' }), warn = mat('hWarn', '#e0a020', { em: '#3a2600' });
      part(MB.CreateBox('b', { width: 2 * L, height: .32, depth: Wd }, scene), hull, r);
      const nose = part(MB.CreateCylinder('n', { height: .9, diameterTop: 0, diameterBottom: Wd * 1.05, tessellation: 4 }, scene), hull, r, V(L + .38, 0, 0)); along(nose); nose.rotation.x = Math.PI / 4; nose.scaling.z = .45;
      part(MB.CreateBox('s', { width: 2 * L * .85, height: .12, depth: Wd * .28 }, scene), dark, r, V(-.05, .2, 0));
      const br = part(MB.CreateBox('br', { width: .45, height: .18, depth: Wd * .6 }, scene), glass, r, V(L * .55, .22, 0)); br.rotation.z = -.25;
      part(MB.CreateBox('w1', { width: .2, height: .34, depth: Wd * 1.02 }, scene), warn, r, V(-L * .35, 0, 0));
      for (const s of [-1, 1]) { const f = part(MB.CreateBox('fin', { width: .5, height: .06, depth: .45 + k * .04 }, scene), hull, r, V(-L * .8, .02, s * (Wd / 2 + .2))); f.rotation.y = s * .5; }
      const E = HUMAN_ENG(k);
      for (const y of E.ys) {
        const z = y * 2.2 * Wd, ep = part(MB.CreateCylinder('e', { height: .45, diameter: E.r * 4 + .12, tessellation: 12 }, scene), dark, r, V(-L - .1, 0, z)); along(ep);
        part(MB.CreateSphere('eg', { diameter: E.r * 3.4 + .1, segments: 8 }, scene), glowMat('hEng', '#58b8ff'), r, V(-L - .34, 0, z)).metadata = 'eng';
      }
      const guns = SHIPS[k].guns;
      for (let i = 0; i < guns; i++) { const x = L * .3 - (i >> 1) * (1.5 * L / Math.max(1, Math.ceil(guns / 2))), s = i % 2 ? 1 : -1; const t = part(MB.CreateCylinder('t', { height: .1, diameter: .22, tessellation: 10 }, scene), dark, r, V(x, .2, s * Wd * .32)); part(MB.CreateBox('tb', { width: .32, height: .05, depth: .05 }, scene), dark, t, V(.16, .06, 0)); }
      return finish(r);
    }
    function plantShip(k) {
      const r = new B.TransformNode('tplP' + k + '_' + (tplN++), scene), L = 1.2 + k * .04;
      const bark = mat('pBark', '#6b4a2e', { spec: '#2a2018', pow: 8 }), leaf = mat('pLeaf', '#3f8f3a', { spec: '#1a3018', pow: 8 }), leaf2 = mat('pLeaf2', '#5fb04a', { spec: '#1a3018', pow: 8 }), pod = glowMat('pPod', '#b8ff7a'), bulb = mat('pBulb', '#1d4a3a', { em: '#7fffd0' });
      along(part(MB.CreateCylinder('trunk', { height: 2 * L, diameterTop: .32, diameterBottom: .62, tessellation: 10 }, scene), bark, r));
      part(MB.CreateSphere('bulb', { diameter: .5, segments: 10 }, scene), bulb, r, V(L + .1, .05, 0));
      const R = prng(31 + k);
      for (let i = 0; i < 6 + k * 3; i++) part(MB.CreateSphere('c', { diameter: .3 + R() * .35, segments: 6 }, scene), R() < .5 ? leaf : leaf2, r, V(-.4 + R() * 1.2, .25 + R() * .2, (R() - .5) * .6));
      for (const s of [-1, 1]) for (let i = 0; i < 1 + (k > 1 ? 1 : 0); i++) { const lf = part(MB.CreateBox('lf', { width: .9 + k * .08, height: .03, depth: .22 }, scene), leaf, r, V(-.3 - i * .4, 0, s * (.42 + i * .1))); lf.rotation.y = s * (.7 + i * .2); }
      for (let i = 0; i < 3; i++) { const rt = part(MB.CreateCylinder('rt', { height: .9, diameterTop: .02, diameterBottom: .07, tessellation: 6 }, scene), bark, r, V(-L - .35, -.05, (i - 1) * .14)); along(rt); rt.rotation.z = Math.PI / 2; rt.rotation.y = (i - 1) * .3; }
      for (let i = 0; i < SHIPS[k].guns; i++) { const s = i % 2 ? 1 : -1; part(MB.CreateSphere('pod', { diameter: .18, segments: 6 }, scene), pod, r, V(L * .4 - (i >> 1) * .45, .05, s * .3)); }
      part(MB.CreateSphere('eg', { diameter: .3, segments: 8 }, scene), glowMat('pEng', '#a6ff6a'), r, V(-L - .1, 0, 0)).metadata = 'eng';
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
      if (race === 'plant') { const bark = mat('pBark', '#6b4a2e'), podM = mat('fPod', '#4f8a3a', { em: '#1a3010' }); along(part(MB.CreateCylinder('v', { height: 2.4, diameter: .08, tessellation: 6 }, scene), bark, r)); for (let i = 0; i < 4; i++) part(MB.CreateSphere('p', { diameter: .55, segments: 8 }, scene), podM, r, V(.9 - i * .6, 0, 0), null, V(1, .7, .8)); }
      else if (race === 'orca') { const sk = mat('fOrca', '#1e242e', { spec: '#8aa0c0', pow: 60 }), glass = mat('fBub', '#2a7fb0', { em: '#1f5f88', alpha: .75 }); part(MB.CreateSphere('w', { diameter: 1, segments: 12 }, scene), sk, r, null, null, V(2.2, .55, .8)); part(MB.CreateSphere('bub', { diameter: .8, segments: 12 }, scene), glass, r, V(-.1, .35, 0)); }
      else { const frame = mat('fFrame', '#7a8494'), cols = ['#c0452f', '#2f7dc0', '#d0a02a', '#3a9a5a']; part(MB.CreateBox('sp', { width: 2.4, height: .12, depth: .16 }, scene), frame, r); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) part(MB.CreateBox('ct', { width: .5, height: .3, depth: .32 }, scene), mat('fC' + i, cols[(i + (s > 0 ? 1 : 0)) % 4]), r, V(.8 - i * .55, 0, s * .2)); part(MB.CreateBox('cab', { width: .4, height: .3, depth: .5 }, scene), frame, r, V(1.3, .05, 0)); }
      part(MB.CreateSphere('eg', { diameter: .26, segments: 8 }, scene), glowMat('fEng', '#7fd8ff'), r, V(-1.3, 0, 0)).metadata = 'eng';
      return finish(r);
    }
    const tpl = new Map();
    function template(key, make) { if (!tpl.has(key)) tpl.set(key, make()); return tpl.get(key); }
    function shipTemplate(race, k) { return template('s' + race + k, () => race === 'plant' ? plantShip(k) : race === 'orca' ? orcaShip(k) : humanShip(k)); }
    // 船艦畫在第 1 組: 天體, 太空站, 小行星 (第 0 組) 畫完後清掉深度再畫船, 所以船永遠在最上面, 不會被行星或恆星擋住
    function spawn(t) { const n = t.instantiateHierarchy(null, { doNotInstantiate: true }); n.setEnabled(true); n.getChildMeshes().forEach(m => { m.isPickable = false; m.renderingGroupId = 1; if (m.metadata === 'eng') n.metadata = { eng: m }; }); return n; }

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
        const bark = mat('pBark', '#6b4a2e'), leaf = mat('pLeaf', '#3f8f3a'), fruit = glowMat('sFruit', '#ffe07a');
        part(MB.CreateCylinder('tr', { height: 160, diameterTop: 50, diameterBottom: 90, tessellation: 14 }, scene), bark, r, V(0, 40, 0));
        const R = prng(5); for (let i = 0; i < 26; i++) { const a = R() * 6.283, d = 40 + R() * 150; part(MB.CreateSphere('lf', { diameter: 50 + R() * 60, segments: 6 }, scene), leaf, r, V(Math.cos(a) * d, 110 + R() * 60, Math.sin(a) * d)); }
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; part(MB.CreateSphere('fr', { diameter: 16, segments: 6 }, scene), fruit, r, V(Math.cos(a) * 170, 100, Math.sin(a) * 170)); const rt = part(MB.CreateCylinder('rt', { height: 200, diameterTop: 4, diameterBottom: 20, tessellation: 6 }, scene), bark, r, V(Math.cos(a) * 80, -20, Math.sin(a) * 80)); rt.rotation = V(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); }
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
      } else { // human: metal ring station
        part(MB.CreateCylinder('hub', { height: 120, diameter: 70, tessellation: 24 }, scene), hull, r);
        part(MB.CreateTorus('ring', { diameter: 400, thickness: 34, tessellation: 64 }, scene), hull, r);
        part(MB.CreateTorus('rw', { diameter: 432, thickness: 5, tessellation: 64 }, scene), win, r, V(0, 6, 0));
        for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .785, sp = part(MB.CreateBox('spk', { width: 170, height: 12, depth: 12 }, scene), dark, r, V(Math.cos(a) * 110, 0, Math.sin(a) * 110)); sp.rotation.y = -a; }
        for (const s of [-1, 1]) for (const side of [-1, 1]) part(MB.CreateBox('sol', { width: 120, height: 3, depth: 60 }, scene), mat('sSolar', '#1c2a5c', { spec: '#8aa0ff', pow: 100 }), r, V(side * 95, s * 70, 0));
        part(MB.CreateTorus('lb', { diameter: 74, thickness: 6, tessellation: 24 }, scene), lit, r, V(0, 40, 0));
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
    function setThrust(n, th) { const e = n.metadata && n.metadata.eng; if (e) { const s = .5 + Math.max(0, th) * 1.1; e.scaling.set(s * 1.4, s, s); } }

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
      if (stNode) stNode.rotation.y = -t * (stType === 'smuggler' ? .02 : stType === 'plant' ? .03 : .08);
      if (W.base && !baseNode) { baseNode = pirateBase(); baseNode.position = V(W.base.x, 0, -W.base.y); }
      if (!W.base && baseNode) { baseNode.dispose(); baseNode = null; }
      for (const n of sysNodes) if (n.metadata && n.metadata.disc) n.metadata.disc.rotation.y = t * 1.5;
      // rocks
      pool('rocks', W.rocks, (r, i) => spawnRock(r, i), (n, r) => { const s = r.r; n.position.set(r.x, 0, -r.y); n.scaling.set(s, s, s); n.rotation.y = r.rot; });
      // pirates (fortresses stay 2D)
      pool('pir', W.pirates, p => p.fort ? null : spawn(template('x' + p.t, () => pirateShip(p.t))), (n, p) => {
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
      const key = S.race + S.cls;
      if (key !== playerKey) { if (playerNode) playerNode.dispose(); playerNode = spawn(shipTemplate(S.race, S.cls)); playerKey = key; }
      if (playerNode) {
        playerNode.setEnabled(!pl.dead);
        const sz = SHIPS[S.cls].size * (pl.scale || 1); playerNode.scaling.setAll(sz);
        // bank into turns a little
        const turn = (pl.a - (playerNode.metadata.la ?? pl.a)); playerNode.metadata.la = pl.a;
        at(playerNode, pl.x, pl.y, pl.a); playerNode.rotation.x = clamp(Math.atan2(Math.sin(turn), Math.cos(turn)) * 8, -.5, .5);
        setThrust(playerNode, pl.thrust);
        const vis = pl.hid ? .3 + .1 * Math.sin(t * 5) : pl.inv > 0 && Math.floor(pl.inv * 8) % 2 ? .5 : 1;
        playerNode.getChildMeshes().forEach(m => m.visibility = vis);
      }
      scene.render();
    }
    function blank() { scene.render(); }
    function resize() { engine.resize(); }
    return { sync, blank, resize, sq: SQ, scene };
  })();
  SQ3 = R3 ? R3.sq : 1;
