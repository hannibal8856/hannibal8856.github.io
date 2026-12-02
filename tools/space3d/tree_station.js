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
        leafM.emissiveColor = C3('#3a4a10'); leafM.specularColor = C3('#202810'); leafM.alphaCutOff = .4; leafM.transparencyMode = B.Material.MATERIAL_ALPHATEST;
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
        const crown = B.Mesh.MergeMeshes(clumps, true, true); crown.material = leafM; crown.parent = r; crown.isPickable = false;
        // glowing roots: branching tubes spreading out and down from the base of the trunk
        const rootM = glowMat('stRoot', '#cfe8ff'), tubes = [];
        function branch(p, dir, len, rad2, depth) {
          const path = [p.clone()]; let q = p.clone(), d = dir.clone();
          for (let i = 0; i < 5; i++) { d = d.add(V((R() - .5) * .5, -.12, (R() - .5) * .5)).normalize(); q = q.add(d.scale(len / 5)); path.push(q.clone()); }
          tubes.push(MB.CreateTube('rt', { path, radius: rad2, tessellation: 5, cap: B.Mesh.NO_CAP }, scene));
          if (depth > 0) for (let j = 0; j < 2 + (depth > 1 ? 1 : 0); j++) branch(path[2 + Math.floor(R() * 3)], d.add(V((R() - .5) * 1.4, -.2, (R() - .5) * 1.4)).normalize(), len * .6, rad2 * .55, depth - 1);
        }
        for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; branch(V(0, -55, 0), V(Math.cos(a), -.35, Math.sin(a)).normalize(), 130, 4, 2); }
        const roots = B.Mesh.MergeMeshes(tubes, true, true); roots.material = rootM; roots.parent = r; roots.isPickable = false;
        part(MB.CreateSphere('rootGlow', { diameter: 70, segments: 12 }, scene), glowMat('stRootCore', '#a8d0ff'), r, V(0, -60, 0), null, V(1.6, .5, 1.6));
        // streams of light flowing down below the roots
        const streamTex = dyn('stStream', 64, 512, (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(.15, 'rgba(170,180,255,.9)'); gg.addColorStop(1, 'rgba(70,60,220,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(0,0,0,${R() * .5})`; x.fillRect(R() * w, R() * h, 2 + R() * 6, 20 + R() * 60); } });
        streamTex.hasAlpha = true; streamTex.wrapV = B.Texture.WRAP_ADDRESSMODE;
        const streamM = new B.StandardMaterial('stStreamM', scene); streamM.disableLighting = true; streamM.emissiveColor = C3('#8a88ff'); streamM.opacityTexture = streamTex; streamM.backFaceCulling = false; streamM.alphaMode = B.Engine.ALPHA_ADD;
        for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + R(), d = 18 + R() * 30, s = MB.CreateCylinder('stream', { height: 420, diameterTop: 30 + R() * 20, diameterBottom: 8, tessellation: 10, cap: B.Mesh.NO_CAP }, scene); s.material = streamM; s.parent = r; s.position = V(Math.cos(a) * d, -290, Math.sin(a) * d); s.isPickable = false; }
        // bullet-shaped glass capsule around everything
        const prof = []; for (let i = 0; i <= 24; i++) { const k = i / 24, y = -120 + k * 520, rr = k < .55 ? 175 : 175 * Math.sqrt(Math.max(0, 1 - Math.pow((k - .55) / .45, 2))); prof.push(V(rr, y, 0)); }
        const cap = MB.CreateLathe('capsule', { shape: prof, tessellation: 40, sideOrientation: B.Mesh.DOUBLESIDE }, scene);
        const capM = new B.StandardMaterial('stCap', scene); capM.diffuseColor = C3('#8fb0ff'); capM.specularColor = C3('#ffffff'); capM.specularPower = 120; capM.alpha = .12; capM.emissiveColor = C3('#1a2a60');
        capM.emissiveFresnelParameters = new B.FresnelParameters(); capM.emissiveFresnelParameters.leftColor = C3('#9fb8ff'); capM.emissiveFresnelParameters.rightColor = C3('#000000'); capM.emissiveFresnelParameters.power = 3;
        capM.opacityFresnelParameters = new B.FresnelParameters(); capM.opacityFresnelParameters.leftColor = B.Color3.White(); capM.opacityFresnelParameters.rightColor = C3('#202020'); capM.opacityFresnelParameters.power = 2.5;
        cap.material = capM; cap.parent = r; cap.isPickable = false; glow.addExcludedMesh(cap);
        // twinkling stars around the crown
        const twinkles = [];
        for (let i = 0; i < 14; i++) { const a = R() * 6.283, s = part(MB.CreatePlane('tw', { size: 22 + R() * 18 }, scene), null, r, V(Math.cos(a) * (60 + R() * 110), 260 + R() * 150, Math.sin(a) * (60 + R() * 110))); s.billboardMode = B.Mesh.BILLBOARDMODE_ALL; twinkles.push(s); }
        const twTex = dyn('stTw', 128, 128, (x, w) => { x.clearRect(0, 0, w, w); x.translate(w / 2, w / 2); for (const [l, wd] of [[60, 3], [34, 2]]) for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 4 * (k ? 2 : 1)); const gg = x.createLinearGradient(-l, 0, l, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.5, 'rgba(255,255,255,1)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(-l, -wd / 2, l * 2, wd); } const c = x.createRadialGradient(0, 0, 0, 0, 0, 14); c.addColorStop(0, 'rgba(255,255,255,1)'); c.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = c; x.fillRect(-14, -14, 28, 28); });
        twTex.hasAlpha = true;
        const twM = new B.StandardMaterial('stTwM', scene); twM.disableLighting = true; twM.emissiveColor = C3('#e8e0ff'); twM.opacityTexture = twTex; twM.backFaceCulling = false; twM.alphaMode = B.Engine.ALPHA_ADD;
        twinkles.forEach(s => { s.material = twM; glow.addExcludedMesh(s); });
        r.metadata = { tick: (t) => { streamTex.vOffset = t * .45; twinkles.forEach((s, i) => s.scaling.setAll(.5 + .5 * Math.abs(Math.sin(t * 1.7 + i * 1.3)))); } };
