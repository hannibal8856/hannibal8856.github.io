"""空戰片的英文無線電對話. 用法: python3 voice7.py 模型資料夾 輸出資料夾
需要 pip 套件 sherpa-onnx==1.12.40 (2.x 版不支援這個模型), 模型 kokoro-en-v0_19 (Apache 2.0), 從 k2-fsa/sherpa-onnx 的 GitHub 發布頁 tts-models 下載.
R = 後座雷達官, P = 飛行員. 時間要配合 dogfight.js 的 T."""
import sys, os, json, numpy as np, wave
LINES = [
 (20.5, 'R', "Contact! One bogey, on the nose, forty miles.", 1.08),
 (26.6, 'R', "He's coming in hot. Mach one point two, closing fast.", 1.08),
 (33.0, 'P', "Copy. Run the I F F.", 1.05),
 (40.0, 'R', "Interrogating... No response. Negative friendly.", 1.08),
 (47.0, 'R', "I've got him on the camera. Twin tails... It's a MiG twenty nine!", 1.12),
 (53.4, 'P', "Confirmed hostile. We are cleared to engage.", 1.08),
 (59.4, 'R', "Radar locked! Radar locked! He's all yours.", 1.12),
 (72.2, 'P', "Fox three!", 1.05),
 (74.4, 'R', "Phoenix away!", 1.1),
 (79.0, 'R', "Tracking... Five seconds.", 1.1),
 (85.0, 'R', "It missed! No impact!", 1.15),
 (89.2, 'P', "He's still coming. Head on!", 1.12),
 (96.0, 'R', "Here he comes, left side!", 1.15),
 (101.3, 'P', "Breaking right! Hang on!", 1.15),
 (113.2, 'R', "Look up! He's right above us!", 1.12),
 (128.5, 'P', "Got him. He's on the nose.", 1.1),
 (137.0, 'R', "He's breaking left! Stay with him!", 1.15),
 (147.0, 'P', "He's trying to shake us. I'm still on him.", 1.12),
 (160.5, 'R', "Keep on him! Keep on him!", 1.15),
 (172.0, 'P', "Switching to Sidewinder.", 1.08),
 (184.0, 'P', "Good tone. Good tone.", 1.08),
 (190.5, 'P', "Fox two!", 1.08),
 (193.6, 'P', "Fox two! Second one away!", 1.15),
 (196.2, 'R', "Flares! First one's gone for the flares!", 1.2),
 (200.45, 'R', "It's a hit!", 1.15),
 (201.5, 'P', "Fireball! Breaking right!", 1.2),
 (211.0, 'R', "Splash one! Splash one MiG!", 1.1),
 (221.5, 'P', "Skies are clear. Let's head on home.", 1.02),
]
if __name__ == '__main__':
    import sherpa_onnx as so
    m, o = sys.argv[1:3]; os.makedirs(o, exist_ok=True)
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(
        model=m+'/model.onnx', voices=m+'/voices.bin', tokens=m+'/tokens.txt', data_dir=m+'/espeak-ng-data'), num_threads=3)))
    prev = 0
    for i, (t, who, txt, sp) in enumerate(LINES):
        a = tts.generate(txt, sid={'R': 6, 'P': 5}[who], speed=sp); x = np.asarray(a.samples)
        k = np.flatnonzero(abs(x) > .01); x = x[max(0, k[0]-600):k[-1]+2400]
        with wave.open(f'{o}/{i:02d}.wav', 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(a.sample_rate); w.writeframes((x/abs(x).max()*.9*32767).astype('<i2').tobytes())
        e = t+len(x)/a.sample_rate; print(f'{t:6.1f}-{e:6.1f} {who} {txt}', '  <-- 與前一句重疊' if t < prev+.15 else ''); prev = e
