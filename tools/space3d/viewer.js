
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
          <button type="button" id="v3dX" style="pointer-events:auto;font:inherit;font-weight:800;border:0;border-radius:999px;padding:9px 16px;background:#ffffff22;color:#fff;cursor:pointer">關閉</button></div>
        <div style="position:absolute;left:0;right:0;bottom:0;padding:0 16px calc(env(safe-area-inset-bottom,0px) + 16px);text-align:center;font-size:13px;color:#8fa3c4;pointer-events:none">拖曳旋轉・雙指或滾輪縮放</div>`;
      document.body.appendChild(box);
      box.querySelector('#v3dX').onclick = close;
      const cv = box.querySelector('#v3dCv');
      engine = new B.Engine(cv, true, { stencil: true }, true);
      engine.setHardwareScalingLevel(1 / Math.min(2, devicePixelRatio || 1));
      scene = new B.Scene(engine); scene.clearColor = new B.Color4(0.008, 0.015, 0.035, 1);
      cam = new B.ArcRotateCamera('vc', -2.2, 1.05, 6, B.Vector3.Zero(), scene);
      cam.lowerRadiusLimit = 2.2; cam.upperRadiusLimit = 14; cam.wheelDeltaPercentage = .01; cam.pinchDeltaPercentage = .004; cam.minZ = .05;
      cam.attachControl(cv, true); cam.useAutoRotationBehavior = true; cam.autoRotationBehavior.idleRotationSpeed = .25; cam.autoRotationBehavior.idleRotationWaitTime = 2500;
      const hemi = new B.HemisphericLight('h', new B.Vector3(0, 1, 0), scene); hemi.intensity = .35; hemi.groundColor = B.Color3.FromHexString('#1a2340');
      const key = new B.DirectionalLight('k', new B.Vector3(-.6, -.7, .4), scene); key.intensity = 2.2; key.diffuse = B.Color3.FromHexString('#fff1dd');
      const rim = new B.DirectionalLight('r', new B.Vector3(.7, -.1, -.6), scene); rim.intensity = 1.1; rim.diffuse = B.Color3.FromHexString('#7fb8ff');
      const glow = new B.GlowLayer('vg', scene, { mainTextureSamples: 2, blurKernelSize: 48 }); glow.intensity = .8;
      const pipe = new B.DefaultRenderingPipeline('vp', true, scene, [cam]);
      pipe.fxaaEnabled = true; pipe.bloomEnabled = true; pipe.bloomThreshold = .75; pipe.bloomWeight = .35; pipe.bloomKernel = 48;
      pipe.imageProcessingEnabled = true; pipe.imageProcessing.toneMappingEnabled = true; pipe.imageProcessing.toneMappingType = B.ImageProcessingConfiguration.TONEMAPPING_ACES; pipe.imageProcessing.contrast = 1.15;
      pipe.imageProcessing.vignetteEnabled = true; pipe.imageProcessing.vignetteWeight = 2;
      kit = makeKit(scene, glow);
      // starry backdrop and a planet below, like the concept art
      const sky = B.MeshBuilder.CreateSphere('sky', { diameter: 400, segments: 16, sideOrientation: B.Mesh.BACKSIDE }, scene);
      const sm = new B.StandardMaterial('skyM', scene); sm.disableLighting = true; sm.backFaceCulling = false; sm.emissiveTexture = kit.bgTexture(0); sky.material = sm; sky.infiniteDistance = true; glow.addExcludedMesh(sky);
      const pl3 = kit.planetMesh(4, 60); pl3.position = new B.Vector3(40, -80, 60);
      engine.runRenderLoop(() => { if (box.style.display !== 'none') scene.render(); });
      addEventListener('resize', () => engine && engine.resize());
    }
    function open(race, k, title, sub) {
      if (!box) build();
      if (shipNode) shipNode.dispose();
      shipNode = kit.spawn(kit.shipTemplate(race, k));
      shipNode.getChildMeshes().forEach(m => m.renderingGroupId = 0);
      for (const e of (shipNode.metadata && shipNode.metadata.eng) || []) e.scaling.set(1.5, 1.1, 1.1);
      const L = 2.4 + k * .1; cam.radius = L * 2.2; cam.alpha = -2.2; cam.beta = 1.05;
      box.querySelector('#v3dName').textContent = title || '';
      box.querySelector('#v3dSub').textContent = sub || '';
      box.style.display = 'block'; engine.resize();
    }
    function close() { if (box) box.style.display = 'none'; }
    return { open, close };
  })();
