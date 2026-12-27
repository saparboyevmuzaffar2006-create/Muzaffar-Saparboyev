"""Chorraha musiqasi: uchta original kuy shu dastur bilan bastalanib, sintez qilinadi (tashqi namuna ishlatilmagan).
Ishga tushirish: python3 scripts/music.py  (numpy va ffmpeg kerak)"""
import numpy as np, subprocess, pathlib
SR = 32000; OUT = pathlib.Path(__file__).parent.parent / 'www/audio'
rs = np.random.RandomState(41)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, v=1, bright=.5):                      # torli cholg'u (Karplus-Strong)
    n = int(SR * d); N = int(SR / hz(m)); b = rs.uniform(-1, 1, N); b = np.convolve(np.r_[b, b], np.ones(3) / 3, 'same')[:N]; out = np.zeros(n); k = .994 + .003 * bright
    for i in range(0, n, N):
        s = min(N, n - i); out[i:i + s] = b[:s]; b = k * ((.5 + bright * .3) * b + (.5 - bright * .3) * np.roll(b, 1))
    out *= np.minimum(1, np.linspace(0, 1, n) * d * 400); out *= np.minimum(1, np.linspace(1, 0, n) * d * 25); return out * v
def lp(x, a):
    from numpy.fft import rfft, irfft, rfftfreq
    f = rfftfreq(len(x), 1 / SR); return irfft(rfft(x) / np.sqrt(1 + (f / a) ** 4), len(x))
def dum(v): t = np.arange(int(SR * .38)) / SR; return v * np.sin(2 * np.pi * (62 * t + 5.2 * (1 - np.exp(-t * 26)))) * np.exp(-t * 11)
def tak(v): t = np.arange(int(SR * .13)) / SR; x = rs.randn(len(t)); return v * (.5 * (x - lp(x, 1500)) * np.exp(-t * 55) + .5 * np.sin(2 * np.pi * 340 * t) * np.exp(-t * 48))
def zil(v): t = np.arange(int(SR * .07)) / SR; x = rs.randn(len(t)); return v * (x - lp(x, 6500)) * np.exp(-t * 60)
def bass(m, d, v): t = np.arange(int(SR * d)) / SR; f = hz(m); return v * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5)) * np.minimum(1, t * 90) * np.minimum(1, (d - t) * 18) * np.exp(-t * .9)
def pad(ms, d, v):
    t = np.arange(int(SR * d)) / SR; x = sum(np.sin(2 * np.pi * hz(m) * r * t + p) + .3 * np.sin(4 * np.pi * hz(m) * r * t) for m in ms for r, p in ((.997, 0), (1.003, 1.7)))
    return v * x * np.minimum(1, t * .9) * np.minimum(1, (d - t) * .9)
def nay(m, d, v):                                       # mayin puflama ovoz
    t = np.arange(int(SR * d)) / SR; f = hz(m) * (1 + .005 * np.sin(2 * np.pi * 5.1 * t) * np.minimum(1, t * 3)); ph = 2 * np.pi * np.cumsum(f) / SR
    return v * (np.sin(ph) + .22 * np.sin(2 * ph) + .08 * np.sin(3 * ph) + .02 * rs.randn(len(t))) * np.minimum(1, t * 14) * np.minimum(1, (d - t) * 10)
def song(name, bpm, root, scale, chords, phrases, drums, lead, bars):
    s = 60 / bpm / 4; total = int(SR * s * 16 * bars); L = np.zeros(total + SR * 4); R = L.copy()
    def put(x, at, pan=0): i = int(at * SR); L[i:i + len(x)] += x * (1 - max(0, pan)); R[i:i + len(x)] += x * (1 + min(0, pan))
    deg = lambda d: root + 12 * (d // len(scale)) + scale[d % len(scale)]
    for b in range(bars):
        t0 = b * 16 * s; ch = chords[b % len(chords)]; sec = b // 8; quiet = b < 2 or (sec % 4 == 2 and b % 8 < 4)
        put(pad([deg(d) - 12 for d in ch], 16 * s * 1.06, .022), t0)
        for st, l, v in ((0, 5, .3), (6, 3, .2), (10, 5, .24)): put(bass(deg(ch[0]) - 24, l * s, v), t0 + st * s)
        if not quiet:
            for st, c in enumerate(drums[b % len(drums)]):
                h = rs.uniform(-.004, .004) + .004
                if c == 'D': put(dum(.55), t0 + st * s + h)
                if c == 'T': put(tak(.3), t0 + st * s + h, .25)
                if c == 't': put(tak(.13), t0 + st * s + h, -.25)
                if st % 2 == 0: put(zil(.05 if st % 4 else .08), t0 + st * s, -.4)
        for st in range(0, 16, 2):                      # dutor jo'rligi: ikki torli zarb
            if st in (4, 12) and b % 2: continue
            put(pluck(deg(ch[0]) - 12, .7, .11, .2), t0 + st * s, -.35); put(pluck(deg(ch[(st // 2) % len(ch)]), .6, .09, .35), t0 + st * s + .012, -.3)
        if b >= 2:
            for st, l, d in phrases[(sec * 3 + b % 4) % len(phrases) if b % 8 < 6 else (sec + b) % len(phrases)]:
                m = deg(d); at = t0 + st * s
                if lead == 'nay' or (sec % 2 and lead == 'mix'): put(nay(m, l * s * .97, .1), at, .15)
                else:
                    put(pluck(m, max(.5, l * s * 1.5), .34, .6), at, .2)
                    if l >= 4: [put(pluck(m, .3, .12, .6), at + q * s, .2) for q in range(2, l)]
    for X in (L, R): X[:SR * 4] += X[total:total + SR * 4]
    L, R = L[:total], R[:total]
    for X, dl in ((L, .137), (R, .181)):                 # xona aks-sadosi
        w = lp(X, 2600)
        for k in range(1, 5): X += np.roll(w, int(SR * dl * k)) * .24 * .55 ** k
    x = np.stack([L, R], 1); x /= np.abs(x).max(); x = np.tanh(x * 1.5) * .8
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '80k', str(OUT / f'{name}.mp3')], input=x.astype('f4').tobytes(), check=True); print(name, round(total / SR, 1), 's')
D1 = ['D..tT.D.D..tT.t.', 'D..tT.D.D.t.TtT.']; D2 = ['D.TtD.T.D.TtDtTt', 'D.TtD.T.DDTtDtTT']; D3 = ['D.....T...D...T.', 'D.....T..tD...T.']
song('m_menu', 92, 62, [0, 2, 4, 5, 7, 9, 10], [(0, 2, 4), (3, 5, 7), (6, 8, 10), (0, 2, 4), (5, 7, 9), (3, 5, 7), (4, 6, 8), (0, 2, 4)],
     [[(0, 3, 7), (3, 1, 8), (4, 4, 9), (8, 2, 8), (10, 2, 7), (12, 4, 6)], [(0, 4, 7), (6, 2, 5), (8, 6, 4)], [(0, 2, 9), (2, 2, 10), (4, 6, 11), (10, 2, 10), (12, 4, 9)], [(0, 3, 8), (3, 3, 7), (6, 2, 6), (8, 8, 7)], [(2, 2, 4), (4, 2, 5), (6, 2, 7), (8, 6, 8)]], D1, 'mix', 24)
song('m_kun', 108, 57, [0, 2, 3, 5, 7, 8, 10], [(0, 2, 4), (0, 2, 4), (5, 7, 9), (6, 8, 10), (3, 5, 7), (0, 2, 4), (4, 6, 8), (0, 2, 4)],
     [[(0, 2, 7), (2, 2, 7), (4, 1, 8), (5, 1, 9), (6, 2, 8), (8, 4, 7), (12, 2, 6), (14, 2, 5)], [(0, 3, 4), (3, 3, 7), (6, 2, 9), (8, 6, 8)], [(0, 1, 11), (1, 1, 10), (2, 2, 9), (4, 2, 10), (6, 2, 9), (8, 2, 8), (10, 6, 7)], [(2, 2, 9), (4, 4, 11), (8, 2, 10), (10, 2, 9), (12, 4, 7)], [(0, 2, 5), (2, 2, 7), (4, 2, 8), (6, 4, 9), (10, 2, 8), (12, 4, 7)]], D2, 'mix', 32)
song('m_tun', 78, 55, [0, 1, 4, 5, 7, 8, 10], [(0, 2, 4), (1, 3, 5), (0, 2, 4), (6, 8, 10), (3, 5, 7), (1, 3, 5), (0, 2, 4), (0, 2, 4)],
     [[(0, 6, 7), (6, 2, 8), (8, 8, 9)], [(4, 4, 11), (8, 2, 10), (10, 6, 9)], [(0, 3, 9), (3, 1, 8), (4, 8, 7)], [(2, 6, 4), (8, 2, 5), (10, 6, 7)]], D3, 'nay', 20)
