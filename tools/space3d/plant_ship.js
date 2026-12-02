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
      const gm = new B.StandardMaterial('pEnvM', scene); gm.diffuseColor = C3('#9a8aff'); gm.specularColor = C3('#ffffff'); gm.specularPower = 160; gm.alpha = .14; gm.emissiveColor = C3('#2a1a60');
      gm.emissiveFresnelParameters = new B.FresnelParameters(); gm.emissiveFresnelParameters.leftColor = C3('#c8b8ff'); gm.emissiveFresnelParameters.rightColor = C3('#000000'); gm.emissiveFresnelParameters.power = 2.5;
      gm.opacityFresnelParameters = new B.FresnelParameters(); gm.opacityFresnelParameters.leftColor = B.Color3.White(); gm.opacityFresnelParameters.rightColor = C3('#101010'); gm.opacityFresnelParameters.power = 2;
      part(glass, gm, r);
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
      part(MB.CreateSphere('eg', { diameter: .34, segments: 10 }, scene), glowMat('pEng', '#a8c8ff'), r, V(X(0) - .08, 0, 0)).metadata = 'eng';
      // the tree: trunk, a few branches, a broad canopy of leaf clumps
      const barkM = mat('pTrunk', '#8a6438', { spec: '#3a2a18', pow: 20, em: '#1a1006' }), tx = X(.62);
      part(MB.CreateCylinder('trunk', { height: .5, diameterTop: .08, diameterBottom: .16, tessellation: 8 }, scene), barkM, r, V(tx, -.05, 0));
      const brs = [];
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, path = [V(tx, .1, 0), V(tx + Math.cos(a) * .12, .22, Math.sin(a) * .12), V(tx + Math.cos(a) * .28, .3, Math.sin(a) * .26)]; brs.push(MB.CreateTube('tb', { path, radius: .025, tessellation: 5 }, scene)); }
      part(B.Mesh.MergeMeshes(brs, true, true), barkM, r);
      const leafM = new B.StandardMaterial('pCanopy', scene); leafM.diffuseTexture = leafClumpTex(); leafM.useAlphaFromDiffuseTexture = true; leafM.backFaceCulling = false; leafM.transparencyMode = B.Material.MATERIAL_ALPHATEST; leafM.alphaCutOff = .4; leafM.emissiveColor = C3('#3a4410'); leafM.specularColor = C3('#202010');
      const clumps = [], nC = 26 + k * 6;
      for (let i = 0; i < nC; i++) {
        const a = R() * 6.283, d = Math.sqrt(R()) * .34, p = MB.CreatePlane('lc', { size: .22 + R() * .14 }, scene);
        p.position = V(tx + Math.cos(a) * d * 1.1, .3 + (R() - .3) * .12 - d * .15, Math.sin(a) * d * .9); p.rotation = V(Math.PI / 2 + (R() - .5) * .8, R() * 6.283, (R() - .5) * .6); clumps.push(p);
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
      const strM = glowMat('pStream', '#6a6aff'); strM.alpha = .45;
      for (let i = 0; i < 3; i++) { const c = MB.CreateCylinder('str', { height: .9, diameterTop: .14, diameterBottom: .01, tessellation: 8 }, scene); along(c); part(c, strM, r, V(X(0) - .5, (i - 1) * .06, (i - 1) * .1)); }
      return finish(r);
    }
