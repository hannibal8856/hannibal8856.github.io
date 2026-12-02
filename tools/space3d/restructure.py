import os
D = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(D, 'r3.js'), encoding='utf-8').read()
hd = open(os.path.join(D, 'human_hd.js'), encoding='utf-8').read()

a = s.index('    // ---- materials ----')
b = s.index('    // ---- bookkeeping')
seg = s[a:b]
# the background plane belongs to the game scene (it hangs on the game camera), not to the kit
bg0 = seg.index("    const bg = MB.CreatePlane('bg'")
bg1 = seg.index('\n', seg.index('bg.parent = cam;')) + 1
bgcode = seg[bg0:bg1]
seg = seg[:bg0] + seg[bg1:]
# replace the old human ship with the detailed one
h0 = seg.index('    function humanShip(k) {')
h1 = seg.index('    function plantShip(k) {')
seg = seg[:h0] + hd + seg[h1:]
# every engine glow follows the throttle
seg = seg.replace("if (m.metadata === 'eng') n.metadata = { eng: m };", "if (m.metadata === 'eng') (n.metadata || (n.metadata = { eng: [] })).eng.push(m);")
names = ['mat', 'dyn', 'glowMat', 'bgTexture', 'template', 'shipTemplate', 'spawn', 'spawnRock', 'rockTemplate', 'pirateShip', 'freighter', 'station', 'pirateBase', 'planetMesh', 'starMesh', 'gateMesh']
kit = ('  // 3D 零件工具箱: 遊戲畫面和船艦展示共用 (每個 scene 各做一份)\n'
       '  function makeKit(scene, glow) {\n'
       '    const B = window.BABYLON, MB = B.MeshBuilder, V = (x, y, z) => new B.Vector3(x, y, z), C3 = h => B.Color3.FromHexString(h);\n'
       + seg +
       '    return { ' + ', '.join(names) + ' };\n'
       '  }\n')
head = s[:a]
tail = s[b:]
r3_start = head.index('  R3 = (() => {')
head = head[:r3_start] + kit + head[r3_start:]
head = head.replace("    const MB = B.MeshBuilder;\n", "    const MB = B.MeshBuilder;\n    const { " + ', '.join(names) + " } = makeKit(scene, glow);\n" + bgcode, 1)
tail = tail.replace("function setThrust(n, th) { const e = n.metadata && n.metadata.eng; if (e) { const s = .5 + Math.max(0, th) * 1.1; e.scaling.set(s * 1.4, s, s); } }",
                    "function setThrust(n, th) { const es = n.metadata && n.metadata.eng; if (es) { const s = .5 + Math.max(0, th) * 1.1; for (const e of es) e.scaling.set(s * 1.4, s, s); } }")
tail = tail.replace("const turn = (pl.a - (playerNode.metadata.la ?? pl.a)); playerNode.metadata.la = pl.a;",
                    "const md = playerNode.metadata || (playerNode.metadata = {}), turn = pl.a - (md.la ?? pl.a); md.la = pl.a;")
out = head + tail
open(os.path.join(D, 'r3.js'), 'w', encoding='utf-8').write(out)
print('ok', len(out))
