# To'rt ko'rinishli chizmadan (yon, old, orqa, tepa) mashina kuzovini yasaydi.
#   python3 tools/mashina/yasa.py tools/mashina/kobalt.json <rasmlar papkasi>
# Natija: assets/car/<id>.bin (nuqtalar), <id>.webp (rang), <id>_m_m.webp (niqob: R bo'yoq, G oyna, B chiroq), <id>.json
import json, sys, os, numpy as np, cv2
from scipy import ndimage as nd
from skimage.measure import marching_cubes
import fast_simplification as fs
from PIL import Image, ImageDraw, ImageFont
C = json.load(open(sys.argv[1])); D = sys.argv[2]; O = os.path.join(os.path.dirname(__file__), '../../assets/car/'); L, W, H = C['L'], C['W'], C['H']
im = cv2.imread(os.path.join(D, C['img'])).astype(np.float32)[:, :, ::-1]; S, F, R, TP = (C[k] for k in ('side', 'front', 'rear', 'top'))
fon = im.min(2) < 243
def crop(v, m=6): x0, x1 = v['x']; y0, y1 = v['y']; return int(x0) - m, int(y0) - m, int(x1) + m, int(y1) + m
def fill(a, ok): i = np.arange(len(a)); return np.interp(i, i[ok], a[ok])
# --- konturlar ---
x0, y0, x1, y1 = crop(S); m = fon[y0:y1, x0:x1]; m = nd.binary_fill_holes(nd.binary_opening(m)); bx, by = zip(*S['bottom']); xs = np.arange(x0, x1); yb = np.interp(xs, bx, by); ad = np.zeros(m.shape, np.uint8); [cv2.fillPoly(ad, [np.int32(np.array(p) - [x0, y0])], 1) for p in S.get('add', [])]; m |= ad > 0; m[C['side']['chek'][1] - y0:, C['side']['chek'][0] - x0:] = 0; m &= np.arange(y0, y1)[:, None] < yb
for w in C['ax']: # g'ildirak qirqilmasin: arka tagigacha to'ldiramiz
    a, b = w - C['arch'] - 4 - x0, w + C['arch'] + 4 - x0; m[:, a:b] |= (np.arange(y0, y1)[:, None] > 300) & (np.arange(y0, y1)[:, None] < yb[a:b])
top = np.where(m.any(0), m.argmax(0), 999).astype(float); ok = top < 999
for a, b in S['skip']: ok2 = ok & ~((xs > a) & (xs < b)); top = np.where((xs > a) & (xs < b), fill(top, ok2), top)
for i in range(len(xs)):
    if ok[i]: m[:int(round(top[i])), i] = 0; m[int(round(top[i])):int(yb[i]) - y0, i] |= any(a < xs[i] < b for a, b in S['skip'])
UP = 3; up = lambda q: cv2.GaussianBlur(cv2.resize(q.astype(np.float32), None, fx=UP, fy=UP, interpolation=cv2.INTER_LINEAR), (0, 0), UP * 1.6) > .5
sdf = lambda q: (nd.distance_transform_edt(~q) - nd.distance_transform_edt(q)) / UP
sd_s = sdf(up(m)); px, py = L / (S['x'][1] - S['x'][0]), H / (S['y'][1] - S['y'][0])
def half(v, axis, skip, n0, n1): # simmetrik yarim kenglik
    r = np.arange(n0, n1); w = np.zeros(len(r)); k = np.zeros(len(r), bool)
    for i, q in enumerate(r):
        l = np.flatnonzero(fon[q, v['x'][0] - 8:v['x'][1] + 8] if axis else fon[v['y'][0] - 8:v['y'][1] + 8, q])
        if len(l) > 2: b = (v['x'] if axis else v['y'])[0] - 8; w[i] = min(l[-1] + b + .5 - v['c'], v['c'] - l[0] - b + .5); k[i] = not (skip[0] < q < skip[1])
    return r, nd.gaussian_filter1d(fill(w, k), 1.2)
fr, fw = half(F, 1, F['mirror'], int(F['y'][0]) + 1, int(F['y'][1])); fw = np.where(fr > F['hold'], np.maximum(fw, 0) * 0 + fw[fr == F['hold']][0] - np.clip((fr - F['hold']) / 80, 0, 1) ** 2 * 5, fw)
tr, tw = half(TP, 0, TP['mirror'], TP['x'][0], TP['x'][1])
kx = W / 2 / fw.max(); kt = W / 2 / tw.max(); tz = lambda z: TP['x'][0] + (L / 2 - z) / L * (TP['x'][1] - TP['x'][0])
def poly_sdf(h, w): # (qator, yarim kenglik) dan masofa maydoni, metrda
    P = np.array([[a, b] for a, b in zip(h, w)]); s = 400; o = .15; g = np.zeros((int((P[:, 0].max() - P[:, 0].min() + 2 * o) * s), int((P[:, 1].max() * 2 + 2 * o) * s)), np.uint8); c = g.shape[1] / 2; y = (P[:, 0] - P[:, 0].min() + o) * s
    cv2.fillPoly(g, [np.int32(np.r_[np.c_[c + P[:, 1] * s, y], np.c_[c - P[::-1, 1] * s, y[::-1]]])], 1); g = g > 0; return (nd.distance_transform_edt(~g) - nd.distance_transform_edt(g)) / s, s, P[:, 0].min() - o, c
hy = (F['y'][1] - fr) / (F['y'][1] - F['y'][0]) * H; fd, fs_, fo, fc = poly_sdf(hy[::-1], (fw * kx)[::-1]); tz_ = L / 2 - (tr - TP['x'][0]) / (TP['x'][1] - TP['x'][0]) * L; td, ts, to, tc = poly_sdf(tz_[::-1], (tw * kt)[::-1])
samp = lambda g, r, c: nd.map_coordinates(g, [np.ravel(r), np.ravel(c)], order=1, mode='nearest').reshape(np.shape(r))
smax = lambda a, b, k: np.maximum(a, b) + np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
wz = [L / 2 - (w - S['x'][0]) * px for w in C['ax']]; wy = (S['y'][1] - C['wv']) * py; Ra = C['arch'] * px
# burchaklar yumaloqligi: tepadan ko'rinishda tumshuq va orqa qanchalik chekinsa, yon profil ham shuncha chekinadi
qx = np.linspace(0, 1, 60); kw = tw * kt / (W / 2); hf = len(tz_) // 2
sagF = np.array([L / 2 - tz_[:hf][np.argmax(kw[:hf] >= min(v, .985))] for v in qx]); sagR = np.array([tz_[hf:][len(kw[hf:]) - 1 - np.argmax(kw[hf:][::-1] >= min(v, .985))] + L / 2 for v in qx]); sagF -= sagF[0]; sagR -= sagR[0]; sagF, sagR = (nd.gaussian_filter1d(np.minimum(q, .62), 1.5) for q in (sagF, sagR)); print('chekinish', sagF[::10].round(2), sagR[::10].round(2))
st = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def f(x, y, z, arch=True):
    ax = np.abs(x); q = ax / (W / 2); zz = z + ax ** 2 * (.33 * np.clip((z + .3) / .9, 0, 1) - .2 * np.clip((-z - .6) / .7, 0, 1)) * np.clip((y - .75) / .2, 0, 1) + np.interp(q, qx, sagF) * st(.95, 1.75, z) - np.interp(q, qx, sagR) * st(1.45, 2.0, -z); yy = y + .045 * q ** 2.6 * np.clip((1.25 - y) / .2, 0, 1) * np.clip((y - .5) / .25, 0, 1)
    u = ((L / 2 - zz) / px + S['x'][0] - x0 + .5) * UP; v = (S['y'][1] - yy / py - y0 + .5) * UP; a = samp(sd_s, v, u) * px
    b = samp(fd, (y - fo) * fs_, fc + x * fs_); c = samp(td, (z - to) * ts, tc + x * ts); kk = np.clip((y - .2) / .35, .22, 1); d = smax(smax(a, b, .075 * kk), c, .09 * kk)
    if arch:
        for w in wz: e = np.maximum(np.hypot(z - w, y - wy) - Ra, .5 - ax); d = np.maximum(d, -e)
    return d
g = .0135; X = np.arange(-W / 2 - .04, W / 2 + .04 + g, g); Y = np.arange(.1, H + .05, g); Z = np.arange(-L / 2 - .05, L / 2 + .05, g); G = np.stack(np.meshgrid(X, Y, Z, indexing='ij')); V = f(*G).astype(np.float32); V = nd.gaussian_filter(V, .8)
v, t, _, _ = marching_cubes(V, 0, spacing=(g, g, g)); v += [X[0], Y[0], Z[0]]; t = t[:, ::-1] if np.einsum('i,i', np.cross(v[t[0, 1]] - v[t[0, 0]], v[t[0, 2]] - v[t[0, 0]]), [f(*(v[t[0]].mean(0) + e)) - f(*(v[t[0]].mean(0) - e)) for e in np.eye(3) * .01]) < 0 else t
def lod(n):
    a, b = fs.simplify(v.astype(np.float32), t.astype(np.int32), target_count=n, agg=3); h = .012; N = np.stack([f(*(a + e).T) - f(*(a - e).T) for e in np.eye(3) * h], 1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    fn = np.zeros_like(a); c = np.cross(a[b[:, 1]] - a[b[:, 0]], a[b[:, 2]] - a[b[:, 0]]); [np.add.at(fn, b[:, i], c) for i in range(3)]; fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-9; bad = (N * fn).sum(1) < .5; N[bad] = fn[bad]; return a, N, b
meta = {'L': L, 'W': W, 'H': H, 'wz': [round(float(w), 4) for w in wz], 'wr': round(C['wr'] * px, 4), 'lod': []}; out = b''
for n in (10000, 1500):
    a, N, b = lod(n); meta['lod'].append([len(a), len(b)]); out += np.round(a / 4 * 32767).astype('<i2').tobytes() + np.round(N * 127).astype('i1').tobytes() + (b'\0' * (-(len(a) * 9) % 4)) + b.astype('<u2').tobytes(); out += b'\0' * (-len(out) % 4); print('uchburchak', len(b), 'nuqta', len(a))
# --- tekstura ---
AT = {'side': (0, 0, 2048, 680), 'top': (0, 680, 2048, 600), 'front': (0, 1280, 1024, 768), 'rear': (1024, 1280, 1024, 768)}; col = np.zeros((2048, 2048, 3), np.float32); msk = np.zeros((2048, 2048, 3), np.float32); lin = lambda c: (c / 255) ** 2.2
for k, (ax, ay, aw, ah) in AT.items():
    q = C[k]; J = im.copy(); poly = lambda ls: [np.int32(np.array(p) * 16) for p in ls]; mk = lambda ls: (lambda g: (cv2.fillPoly(g, poly(ls), 255, lineType=cv2.LINE_AA, shift=4) if ls else 0, g.astype(np.float32) / 255)[1])(np.zeros(im.shape[:2], np.uint8))
    for a, b, c, d in q.get('heal', []): g_ = np.zeros(im.shape[:2], np.uint8); g_[b:d, a:c] = 1; J = cv2.inpaint(J.clip(0, 255).astype(np.uint8), g_, 5, cv2.INPAINT_TELEA).astype(np.float32)
    for a, b, c, d in q.get('copy', []): J[b:d, a:c] = J[d:d + 1, a:c] # ko'zgu soyasi o'rniga pastdagi toza bo'yoq
    for a, b, c, d in q.get('yon', []): J[b:d, a:c] = J[b:d, a - 1:a] # chetdagi buzilgan joyni yonidagi ustun bilan yopamiz
    if 'bar' in q: a, b, c, d = q['bar']; w = np.linspace(0, 1, c - a)[None, :, None]; J[b:d, a:c] = J[b:d, a - 2:a - 1] * (1 - w) + J[b:d, c + 1:c + 2] * w
    for p in q.get('dark', []): cv2.fillPoly(J, [np.int32(p)], (38, 40, 42), lineType=cv2.LINE_AA)
    if k in C.get('plate', {}): # davlat raqami: 4 barobar katta chizib, so'ng kichraytiramiz
        a, b, c, d = C['plate'][k]; P_ = Image.new('RGB', ((c - a) * 8, (d - b) * 8), (236, 236, 230)); dr = ImageDraw.Draw(P_); ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', int((d - b) * 5.2)); dr.text((P_.width / 2, P_.height / 2), C['plate']['matn'], font=ft, fill=(18, 20, 24), anchor='mm'); PL = (np.asarray(P_, np.float32), a, b, c, d)
    else: PL = None
    raw, gls, lmp = cv2.erode(mk(q['raw']), np.ones((3, 3))), cv2.dilate(mk(q['glass']), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))), mk(q['lamp']); qz = ((J[:, :, 0] - J[:, :, 1] > 28) & (cv2.dilate(mk(q['raw']), np.ones((7, 7))) > 0)).astype(np.float32); raw = np.maximum(raw, qz) if k in ('side', 'rear') else raw; raw = np.maximum(raw, (cv2.GaussianBlur((mk(q.get('qora', [])) > 0) * np.float32(lin(J).mean(2) < .17), (0, 0), .6) * (cv2.dilate(mk(q['glass']), np.ones((3, 3))) == 0)).astype(np.float32)); flt = mk(q.get('flat', [])); sil = nd.binary_erosion(nd.binary_fill_holes(fon), iterations=2) | (gls > 0)
    if k in ('front', 'rear'): r0, wd = fr, fw; yy, xx = np.mgrid[:im.shape[0], :im.shape[1]]; h_ = (q['y'][1] - yy) / (q['y'][1] - q['y'][0]) * H; sil &= np.abs(xx - q['c']) * W / (q['x'][1] - q['x'][0]) < np.interp(h_, hy[::-1], (fw * kx)[::-1]) - .012
    if 'yoq' in q: sil &= mk(q['yoq']) == 0
    if k == 'top': yy, xx = np.mgrid[:im.shape[0], :im.shape[1]]; sil &= np.abs(yy - q['c']) < np.interp(xx, tr, tw) - 2
    if k == 'side': sil[:, C['side']['x'][0]:C['side']['x'][1]] &= np.arange(im.shape[0])[:, None] > np.interp(np.arange(*C['side']['x']), xs, top + y0) + 1.5
    lum = lin(J).mean(2); pw = ((raw == 0) & (gls == 0) & sil & (flt == 0) & (lum > .12)).astype(np.float32); bl = cv2.GaussianBlur(lum * pw, (0, 0), 14) / (cv2.GaussianBlur(pw, (0, 0), 14) + 1e-3); ratio = lum / np.maximum(bl, .05) ** .5 / np.median(lum[pw > 0]) ** .5; pc = np.repeat((ratio * .62 * (1 - flt) + .62 * flt).clip(0, 1)[:, :, None], 3, 2); w = cv2.GaussianBlur(raw.astype(np.float32), (0, 0), .6)[:, :, None]; c_ = lin(J) * w + pc * (1 - w)
    ix = nd.distance_transform_edt(~sil, return_distances=False, return_indices=True); c_ = c_[tuple(ix)]; m_ = np.stack([1 - w[:, :, 0], gls, lmp], 2).astype(np.float32)[tuple(ix)]
    M = np.array([[aw / (q['x'][1] - q['x'][0]), 0, 0], [0, ah / (q['y'][1] - q['y'][0]), 0]], np.float32); M[:, 2] = [-(q['x'][0]) * M[0, 0], -(q['y'][0]) * M[1, 1]]; wa = lambda g, i: cv2.warpAffine(g, M, (aw, ah), flags=i, borderMode=cv2.BORDER_REPLICATE)
    if 'sur' in q: # burchakda bamper chiziqlari yon rasmdagi balandlikka tushsin
        yy, xx = np.mgrid[:im.shape[0], :im.shape[1]].astype(np.float32); py_ = H / (q['y'][1] - q['y'][0]); h_ = (q['y'][1] - yy) * py_; w_ = np.clip((np.abs(xx - q['c']) * W / (q['x'][1] - q['x'][0]) - .42) / .22, 0, 1); w_ = w_ * w_ * (3 - 2 * w_); my = (yy + np.interp(h_, *zip(*[(a + b, b) for a, b in q['sur']])) * w_ / py_).astype(np.float32); c_, m_ = (cv2.remap(g_.astype(np.float32), xx, my, cv2.INTER_CUBIC if g_ is c_ else cv2.INTER_LINEAR) for g_ in (c_, m_))
    e = wa(c_, cv2.INTER_LANCZOS4); e += .5 * (e - cv2.GaussianBlur(e, (0, 0), 2.4)); 
    if PL: p_, a, b, c, d = PL; X0, Y0 = M @ [a, b, 1]; X1, Y1 = M @ [c, d, 1]; X0, Y0, X1, Y1 = map(round, (X0, Y0, X1, Y1)); e[Y0:Y1, X0:X1] = lin(cv2.resize(p_, (X1 - X0, Y1 - Y0), interpolation=cv2.INTER_AREA))
    col[ay:ay + ah, ax:ax + aw] = e.clip(0, 1); msk[ay:ay + ah, ax:ax + aw] = wa(m_, cv2.INTER_LINEAR)
sv = lambda n, a, q: cv2.imwrite(O + n, (a * 255).clip(0, 255).astype(np.uint8)[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, q]); i = C['id']; sv(i + '.webp', col ** (1 / 2.2), 84); sv(i + '_m.webp', cv2.resize(msk, (1024, 1024), interpolation=cv2.INTER_AREA), 90)
open(O + i + '.bin', 'wb').write(out); json.dump(meta, open(O + i + '.json', 'w')); print({n: os.path.getsize(O + n) for n in sorted(os.listdir(O))})
