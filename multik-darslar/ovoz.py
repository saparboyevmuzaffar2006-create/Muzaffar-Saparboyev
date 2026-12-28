# Ovoz jadvali va miks: python ovoz.py 1.1 → dars/1.1.json, out/1.1.wav
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
H = os.path.dirname(os.path.abspath(__file__)); V = H + '/../pixel-videos/voice'; SR = 48000; FPS = 24
d = sys.argv[1]; T = json.load(open(H + '/dars/tartib.json'))[d]; scr = json.load(open(f'{V}/script_{d}.json')); lin = json.load(open(f'{V}/lines_{d}.json'))
WHO = {'akmal': 'doktor', 'nigora': 'hamshira', 'madina': 'bemor'}
def dec(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
src = dec(f'{V}/d_{d}.opus'); flt = lambda x, f, t, n=2: sosfilt(butter(n, f, t, fs=SR, output='sos'), x)
t = T['head']; L = []; clips = []
for i in T['order']:
    new = f'{H}/ovoz/{d}-{i:02d}.wav'; text = T.get('text', {}).get(str(i)) or scr[i]['text']
    x = dec(new) if os.path.exists(new) else src[int(lin[i]['start'] * SR):int(lin[i]['end'] * SR)].copy()
    a = np.flatnonzero(np.abs(x) > .012); x = x[max(0, a[0] - 1200):a[-1] + 2400]; x = flt(x, 80, 'high'); x *= .13 / np.sqrt((x[np.abs(x) > .02] ** 2).mean()); f = 480; x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    if L: t += T.get('gaps', {}).get(str(i), T['gap'])
    n = int(len(x) / SR * FPS) + 2; lo = flt(flt(x, 200, 'high'), 900, 'low'); hi = flt(x, 1600, 'high'); w = int(.045 * SR)
    e = lambda y: np.array([np.sqrt((y[max(0, int(k / FPS * SR) - w // 2):int(k / FPS * SR) + w // 2 + 1] ** 2).mean() + 1e-12) if k / FPS * SR < len(y) + w // 2 - 2 else 0 for k in range(n)])
    E, B = e(lo), e(hi); q = np.percentile(E, 92); o = np.clip((E / q - .12) / .88, 0, 1) ** .8; wd = np.clip((B / (E + B + 1e-6) - .3) * 2.4, -.5, 1)
    nv = np.sqrt(np.convolve(x ** 2, np.ones(960) / 960, 'same'))[::240]; z = np.flatnonzero(np.diff(np.concatenate([[0], (nv < .012).astype(int), [0]]))); P = [[round(p * .005, 3), round(r * .005, 3)] for p, r in zip(z[::2], z[1::2]) if (r - p) * .005 >= .07 and p > 10 and r < len(nv) - 12]
    L.append(dict(i=i, who=T.get('who', {}).get(str(i)) or WHO[scr[i]['voice_id']], text=text, pauza=P, start=round(t, 3), dur=round(len(x) / SR, 3), env=[round(float(v), 2) for v in o], wide=[round(float(v), 2) for v in wd])); clips.append((t, x)); t += len(x) / SR
D = round(t + T['tail'], 2); json.dump(dict(id=d, dur=D, lines=L), open(f'{H}/dars/{d}.json', 'w'), ensure_ascii=False)
# musiqa: iliq torli akkordlar + royal, 80 bpm (original)
N = int((D + 3) * SR); mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); rg = np.random.default_rng(int(float(d) * 10)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(b, t, x, g, p=0.):
    i = int(t * SR); x = x[:max(0, N - i)]; b[i:i + len(x), 0] += x * g * np.cos((p + 1) * np.pi / 4); b[i:i + len(x), 1] += x * g * np.sin((p + 1) * np.pi / 4)
def pad(m, s): u = np.arange(int(s * SR)) / SR; f = hz(m); return sum(np.sin(2 * np.pi * f * k * (1 + e) * u + rg.random() * 6) / k ** 2 for k in range(1, 6) for e in (-.002, .0025)) * np.clip(np.minimum(u / .8, (s - u) / .9), 0, 1)
def pno(m, s=2.4): u = np.arange(int(s * SR)) / SR; f = hz(m); return sum(np.sin(2 * np.pi * f * k * (1 + .0003 * k * k) * u) * np.exp(-u * (1.3 + .8 * k)) / k ** 1.4 for k in range(1, 8)) * np.minimum(1, u / .004)
CH = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [41, 53, 57, 60], [38, 57, 62, 65], [43, 55, 59, 62]]; b = .75
for j in range(int(D / (4 * b)) + 1):
    c = CH[j % 8]; t0 = j * 4 * b
    for m in c[1:]: add(mus, t0, pad(m, 4 * b + .9), .045, (m - 60) / 24)
    add(mus, t0, pad(c[0], 4 * b + .5), .05)
    for k, z in enumerate([0, 2, 3, 2, 1, 3, 2, 3]):
        if (j % 4 != 3 or k < 6): add(mus, t0 + k * b / 2, pno(c[z] + (12 if z else 0)), .075 if k else .11, -.3 + k * .08)
ir = rg.standard_normal(int(1.8 * SR)) * np.exp(-np.arange(int(1.8 * SR)) / SR / .4); ir = flt(ir, 4500, 'low'); wet = np.stack([fftconvolve(mus[:, 0], ir)[:N], fftconvolve(mus[:, 1], np.roll(ir, 400))[:N]], 1); mus += wet * .4 * np.sqrt((mus ** 2).mean() / (wet ** 2).mean())
nz = lambda s: rg.standard_normal(int(s * SR)); 
for l in L:  # yangi sarlavhada yengil shuvillash va qo‘ng‘iroq
    if l['i'] in T.get('chime', []): u = np.arange(int(.7 * SR)) / SR; add(fx, l['start'] - .45, flt(nz(.7), [500, 3500], 'band') * np.sin(np.pi * u / .7) ** 3, .10); [add(fx, l['start'] - .1 + k * .06, pno(m, 1.8), .06) for k, m in enumerate((84, 88, 91))]
v = np.zeros(N); on = np.zeros(N)
for t0, x in clips: i = int(t0 * SR); v[i:i + len(x)] += x; on[i:i + len(x)] = 1
k = np.convolve(np.convolve(on[::480], np.ones(30) / 30, 'same'), np.ones(20) / 20, 'same'); duck = 1 - .55 * np.interp(np.arange(N), np.arange(len(k)) * 480, k); mus *= .05 / np.sqrt((mus ** 2).mean())
o = (mus * duck[:, None] + fx + v[:, None])[:int(D * SR)]; o *= np.interp(np.arange(len(o)) / SR, [0, .4, D - 1.2, D], [0, 1, 1, 0])[:, None]; os.makedirs(H + '/out', exist_ok=True); sf.write(f'{H}/out/{d}.wav', np.tanh(o * 1.25) * .93, SR)
r = lambda y: 20 * np.log10(np.sqrt((y ** 2).mean())); q = on > 0; print(d, 'uzunlik', D, 'gaplar', len(L), 'ovoz %.1f dB musiqa %.1f dB' % (r(v[q]), r((mus * duck[:, None])[q].mean(1))))
