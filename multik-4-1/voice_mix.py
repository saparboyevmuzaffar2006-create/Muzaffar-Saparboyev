# Diktor (Dilnoza) iboralarini sahnaga qo‘yadi, gap paytida musiqani pasaytiradi → out/mix_ovoz.wav
import numpy as np, soundfile as sf, soxr
from scipy.signal import butter, sosfilt
SR = 48000; D = 75.0
m, _ = sf.read('out/mix.wav'); load = lambda f: soxr.resample(*[sf.read(f)[0]], 24000, SR)
s1, rest = load('voice/s1.wav'), load('voice/rest.wav')
# (manba, boshlanish, tugash, videodagi vaqt)
C = [(s1, .2, 5.6, .55), (rest, .0, 2.02, 10.5), (rest, 2.58, 5.04, 15.5),
     (rest, 5.4, 6.38, 20.9), (rest, 6.7, 8.74, 22.2), (rest, 9.22, 10.84, 24.55), (rest, 11.26, 12.38, 26.5), (rest, 12.68, 14.14, 27.85),
     (rest, 14.74, 15.46, 30.9), (rest, 15.96, 17.74, 31.95), (rest, 18.04, 20.28, 34.3),
     (rest, 20.8, 22.02, 40.95), (rest, 22.38, 25.24, 42.5), (rest, 25.7, 27.66, 45.7),
     (rest, 28.36, 30.88, 51.0), (rest, 31.34, 34.4, 55.75), (rest, 34.74, 37.12, 61.6), (rest, 37.44, 38.7, 64.35), (rest, 39.02, 40.1, 68.6), (rest, 40.5, 41.43, 69.98)]
v = np.zeros(int(D * SR)); act = np.zeros(int(D * SR)); end = 0
for x, a, b, t in C:
    a2, b2 = max(0, a - .07), b + .07; c = x[int(a2 * SR):int(b2 * SR)].copy(); f = int(.02 * SR); c[:f] *= np.linspace(0, 1, f); c[-f:] *= np.linspace(1, 0, f)
    i = int((t - (a - a2)) * SR); assert i >= end, t; end = i + len(c); v[i:end] += c; act[i:end] = 1
v = sosfilt(butter(2, 85, 'high', fs=SR, output='sos'), v)
e = np.sqrt(sosfilt(butter(1, 12, 'low', fs=SR, output='sos'), v ** 2).clip(1e-10)); g = np.where(e > .06, (e / .06) ** -.55, 1); v = v * g; v *= .13 / np.sqrt((v[act > 0] ** 2).mean())
k = np.convolve(act[::480], np.ones(35) / 35, 'same'); k = np.convolve(k, np.ones(25) / 25, 'same'); duck = 1 - .62 * np.clip(np.interp(np.arange(len(v)), np.arange(len(k)) * 480, k) * 1.4, 0, 1)
bg = m * .62 * duck[:, None]; o = bg + v[:, None]
db = lambda y: 20 * np.log10(np.sqrt((y ** 2).mean())); q = act > 0
print('ovoz %.1f dB, ostidagi musiqa %.1f dB, max %.2f' % (db(v[q]), db(bg[q].mean(1)), abs(o).max())); sf.write('out/mix_ovoz.wav', np.tanh(o * 1.0), SR)
