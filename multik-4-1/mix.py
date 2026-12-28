# Musiqa (original), chiroq va qog‘oz tovushlari: hammasi kodda. 72 bpm, 3/4, takt 2,5 s
import json, os, sys
import numpy as np
from scipy.signal import fftconvolve
import soundfile as sf
sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio'))
from sfx import SR, bp, lp, hp, noise, env_exp, t_, norm, brown
H = os.path.dirname(os.path.abspath(__file__)); EV = json.load(open(H + '/events.json')); EV = EV['ev']
D = 75.0; N = int((D + 3) * SR); mus = np.zeros((N, 2)); fol = np.zeros((N, 2)); amb = np.zeros((N, 2)); wet = np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12); rg = np.random.default_rng(41)
def add(b, t, x, g=1., pan=0., rv=.35):
    i = int(t * SR); x = x[:N - i]; a = (pan + 1) * np.pi / 4; st = np.stack([x * np.cos(a), x * np.sin(a)], 1) * g; b[i:i + len(x)] += st; wet[i:i + len(x)] += st * rv
def box(m, d=2.6):   # musiqa qutichasi
    f = hz(m); t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / q) for k, a, q in [(1, 1, .8), (2.01, .22, .4), (5.42, .16, .12), (8.9, .05, .05)]) + .12 * bp(noise(d), 3000, 7000) * np.exp(-t / .004)
def harp(m, d=2.6):
    f = hz(m); t = t_(d); x = sum(np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (1.1 + .55 * k)) / k ** 1.5 * abs(np.sin(np.pi * k * .23)) for k in range(1, 9) if f * k < 9000); return norm(x) * np.minimum(1, t / .004)
def pad(m, d):
    t = t_(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * (1 + e) * t + rg.random() * 6 + .6 * np.sin(2 * np.pi * 4.6 * t) * .02 * k * 8) / k ** 1.9 for k in range(1, 6) for e in (-.0022, .0004, .0025)); return norm(x) * np.clip(np.minimum(t / .9, (d - t) / 1.0), 0, 1)
B = 2.5; q = B / 3
CH = {'G': [43, 55, 59, 62], 'Em': [40, 52, 59, 64], 'C': [48, 55, 60, 64], 'D': [50, 57, 62, 66], 'Bm': [47, 54, 59, 62], 'Am': [45, 57, 60, 64]}
prog = 'G Em C D | G Bm G G | C G Am D | G D Em C | Em C G D | Em Am C Em | - - - | G C G'.replace('|', '').split()
mel = {0: [(1, 74), (2, 71)], 1: [(0, 79), (1.5, 78), (2, 76)], 2: [(0, 72), (1, 76), (2, 79)], 3: [(0, 78), (2, 74)],
  6: [(0, 79), (1, 83), (2, 86)], 7: [(0, 83), (1.5, 81), (2, 79)], 8: [(0, 76), (1, 79), (2, 76)], 9: [(0, 74), (2, 71)], 10: [(0, 72), (1, 76), (2, 81)], 11: [(0, 78), (1.5, 76), (2, 74)],
  12: [(0, 83), (1, 81), (2, 79)], 13: [(0, 78), (2, 74)], 14: [(0, 76), (1, 79), (2, 83)], 15: [(0, 84), (1.5, 83), (2, 79)], 16: [(0, 76), (2, 79)], 17: [(0, 76), (2, 72)], 18: [(0, 74), (1, 79)], 19: [(0, 78), (2, 81)],
  20: [(0, 71)], 21: [(1, 72), (2, 69)], 22: [(0, 67)], 23: [(1, 71)], 27: [(0, 79), (1, 83), (2, 86)], 28: [(0, 88), (1.5, 86), (2, 84)], 29: [(0, 79), (1, 74), (1.6, 79)]}
for b, c in enumerate(prog):
    t0 = b * B
    if c == '-': continue
    n = CH[c]; quiet = b in (5, 20, 21, 22, 23); box_only = 12 <= b < 16
    if b != 5: 
        for m in n[1:]: add(mus, t0, pad(m, B + .9), .05 if not box_only else .028, (m - 60) / 30, .5)
    if not quiet:
        for k, m in enumerate([n[0] if n[0] > 42 else n[0] + 12, n[1], n[2], n[3], n[2], n[1]]):
            if b == 4 and k > 3: break
            add(mus, t0 + k * q / 2, harp(m + (12 if box_only else 0)), (.17 if k else .24) * (.6 if box_only else 1), -.25 + k * .1, .4)
    elif b > 5: add(mus, t0, harp(n[1]), .16, -.2, .6); add(mus, t0 + q, harp(n[2]), .11, 0, .6)
    for p, m in mel.get(b, []): add(mus, t0 + p * q, box(m), .17 if not quiet else .12, .2, .5)
SC = [67, 69, 71, 74, 76, 79, 81, 83, 86]
def rustle(d, v=1): t = t_(d); return norm(bp(noise(d), 1400, 7500) * (np.abs(lp(noise(d), 24)) ** 1.2) * np.sin(np.pi * t / d) ** .7) * v
def tap(v=1): return norm(bp(noise(.09), 250, 1900) * env_exp(.09, .012) + .7 * np.sin(2 * np.pi * 170 * t_(.09)) * env_exp(.09, .02)) * v
def click(): return norm(hp(noise(.03), 2200) * env_exp(.03, .003) + .4 * np.sin(2 * np.pi * 1300 * t_(.03)) * env_exp(.03, .006))
for e in EV:
    t, k = e['t'], e['type']
    if k == 'light':
        add(fol, t, click(), .22, 0); s = t_(1.4); add(fol, t + .02, norm(hp(noise(1.4), 5000) * np.sin(np.pi * s / 1.4) ** 2 * np.exp(-s)), .03, 0, .8)
        for i, m in enumerate([79, 83, 86, 91] if e.get('big') == 2 else [79, 86]): add(fol, t + .03 + i * .07, box(m, 3), .2 if e['big'] == 2 else .12, .2, .8)
    elif k == 'lamp': add(fol, t, click(), .1, -.4 + .1 * e['i']); add(fol, t, box(SC[e['i']] + (12 if e.get('q') else 0), 1.8), .055 if e.get('q') else .13, -.4 + .1 * e['i'], .6)
    elif k == 'drop': add(fol, t, rustle(.45), .09); add(fol, t + .42, tap(), .16)
    elif k == 'slide': add(fol, t, rustle(.4), .1, -.2); add(fol, t + .36, tap(.6), .07, .1)
    elif k == 'curtain': add(fol, t, rustle(.6), .17); add(fol, t + .5, tap(), .2); add(fol, t + .64, rustle(.6), .13)
    elif k == 'pop': add(fol, t, rustle(.25), .1); add(fol, t + .3, tap(), .15); add(fol, t + .3, box(95, 1), .05)
    elif k == 'off': add(fol, t, click(), .3); add(fol, t, tap(), .2)
    elif k == 'alarm':
        s = t_(2.2); add(fol, t, norm(np.sin(2 * np.pi * 62 * s) * np.exp(-s * 5) + .55 * np.sin(2 * np.pi * 124 * s) * np.exp(-s * 6) + .3 * np.sin(2 * np.pi * 186 * s) * np.exp(-s * 7)), .42, 0, .5); add(fol, t + .02, pad(64, 2.2), .05, -.2, .7); add(fol, t + .02, pad(65, 2.2), .05, .2, .7)
# muhit: chigirtka, xona, shamol
def bed(a, b, x, g, f=1.): n = int((b - a) * SR); y = x[:n] * np.clip(np.minimum(np.arange(n) / SR / f, (n - np.arange(n)) / SR / f), 0, 1); i = int(a * SR); amb[i:i + n, 0] += y * g; amb[i:i + n, 1] += np.roll(y, 700) * g
tt = t_(22); cr = np.sin(2 * np.pi * 4300 * tt) * (np.clip(np.sin(2 * np.pi * 21 * tt), 0, 1) ** 2) * (np.sin(2 * np.pi * .9 * tt) > .1); cr = lp(cr, 6000) + .5 * np.roll(cr, 21000)
bed(0, 20, cr, .012); bed(67.6, 75, cr, .012, .6); room = lp(brown(22), 500); bed(19.5, 40, room, .02); w = brown(22); w = bp(w, 200, 900) * (.6 + .4 * np.sin(2 * np.pi * .13 * t_(22))); bed(39.5, 60, norm(w), .02); bed(61, 67.4, norm(w), .015)
ir = noise(2.2) * np.exp(-t_(2.2) / .5); ir = hp(lp(ir, 5200), 250); ir2 = np.roll(ir, 331); rv = np.stack([fftconvolve(wet[:, 0], ir)[:N], fftconvolve(wet[:, 1], ir2)[:N]], 1); rv *= .5 * np.sqrt((mus ** 2).mean()) / np.sqrt((rv ** 2).mean() + 1e-12)
# ikki sukunat: 9-chiroqdan oldin va chiroq o‘chganda
T = np.arange(N) / SR; duck = np.interp(T, [14.45, 14.7, 14.98, 15.0, 60.0, 60.25, 60.8, 60.86], [1, .12, .12, 1, 1, .05, .05, 1])[:, None]
x = (mus + rv) * duck + fol + amb * np.interp(T, [14.45, 14.8, 15, 60, 60.1, 60.8, 61.2], [1, .4, 1, 1, .1, .1, 1])[:, None]
x = x[:int(D * SR)] * np.interp(T[:int(D * SR)], [73.6, 75], [1, 0])[:, None]; x = np.tanh(x / np.abs(x).max() * 1.5) * .8
os.makedirs(H + '/out', exist_ok=True); sf.write(H + '/out/mix.wav', x, SR); print('mix', x.shape, 'rms dB', 20 * np.log10(np.sqrt((x ** 2).mean())))
