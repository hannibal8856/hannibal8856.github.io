"""賽車片的英文無線電. 用法: python3 voice9.py 模型資料夾 輸出資料夾 (模型與套件見 voice7.py). E = 工程師, D = 車手, A = 場邊廣播. 時間配合 scene9.js"""
import sys, os, numpy as np, wave
LINES = [
 (3.0, 'E', "Clear track ahead. Push now, push now.", 1.1),
 (11.0, 'E', "Purple in the last sector. Bring it home.", 1.1),
 (19.6, 'E', "P four! P four! Great lap!", 1.1),
 (25.2, 'E', "Okay, P four on the grid. Clean start, and watch turn one.", 1.05),
 (30.4, 'D', "Copy. Let's go racing.", 1.0),
 (49.8, 'E', "Great start! You are P three.", 1.12),
 (55.2, 'E', "Gap to P two, zero point three. Stay with him.", 1.1),
 (63.2, 'E', "Use the boost. Brake late into the hairpin.", 1.12),
 (75.2, 'E', "Yes! What a move! P two!", 1.15),
 (80.2, 'D', "Where is the leader?", 1.05),
 (82.0, 'E', "One point eight ahead. Go get him.", 1.12),
 (87.4, 'E', "Final lap. Gap is zero point six.", 1.1),
 (99.6, 'E', "He's struggling with his tyres. Pressure him.", 1.15),
 (111.2, 'E', "He's gone wide! Go, go, go!", 1.2),
 (116.75, 'E', "You won the race! Brilliant!", 1.12),
]
if __name__ == '__main__':
    import sherpa_onnx as so
    m, o = sys.argv[1:3]; os.makedirs(o, exist_ok=True)
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=m+'/model.onnx', voices=m+'/voices.bin', tokens=m+'/tokens.txt', data_dir=m+'/espeak-ng-data'), num_threads=2)))
    prev = 0
    for i, (t, who, txt, sp) in enumerate(LINES):
        a = tts.generate(txt, sid={'E': 9, 'D': 5}[who], speed=sp); x = np.asarray(a.samples); k = np.flatnonzero(abs(x) > .01); x = x[max(0, k[0]-600):k[-1]+2400]
        with wave.open(f'{o}/{i:02d}.wav', 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(a.sample_rate); w.writeframes((x/abs(x).max()*.9*32767).astype('<i2').tobytes())
        e = t+len(x)/a.sample_rate; print(f'{t:6.1f}-{e:6.1f} {who} {txt}', '  <-- 重疊' if t < prev+.15 else ''); prev = e
