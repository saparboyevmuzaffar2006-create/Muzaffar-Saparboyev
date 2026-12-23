# Ko'p mashinani bir yo'la yasaydi: to'rt ko'rinishli rasm + mashinalar.json dagi o'lchamlar -> kuzov, rang va niqob.
#   python3 tools/mashina/kop.py <rasmlar papkasi> [id ...]
# Natija: assets/car/<id>.bin, .json, .webp (2048), _m.webp (1024), _k.webp va _km.webp (yo'ldagi mashinalar uchun kichik)
import json, sys, os, numpy as np, cv2
from scipy import ndimage as nd
from skimage.measure import marching_cubes
import fast_simplification as fs
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1]; O = os.path.join(HERE, '../../assets/car/'); ALL = json.load(open(os.path.join(HERE, 'mashinalar.json')))
lin = lambda c: (np.clip(c, 0, 255) / 255) ** 2.2
def fill(a, ok): i = np.arange(len(a)); return np.interp(i, i[ok], a[ok])
def mask(sh, ls): g = np.zeros(sh, np.uint8); [cv2.fillPoly(g, [np.int32(np.array(p) * 16)], 255, lineType=cv2.LINE_AA, shift=4) for p in ls]; return g.astype(np.float32) / 255
def inp(J, bx): g = np.zeros(J.shape[:2], np.uint8); [g.__setitem__((slice(int(b), int(d) + 1), slice(int(a), int(c) + 1)), 1) for a, b, c, d in bx]; return cv2.inpaint(J.clip(0, 255).astype(np.uint8), g, 4, cv2.INPAINT_TELEA).astype(np.float32) if bx else J
smax = lambda a, b, k: np.maximum(a, b) + np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
st = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
samp = lambda g, r, c: nd.map_coordinates(g, [np.ravel(r), np.ravel(c)], order=1, mode='nearest').reshape(np.shape(r))
def yasa(i):
    C = ALL[i]; L, W, H = C['L'], C['W'], C['H']; S, F, R, TP = (C[k] for k in ('side', 'front', 'rear', 'top')); rd = lambda p: cv2.imread(os.path.join(D, p)).astype(np.float32)[:, :, ::-1]; im = rd(C['img']); it = rd(TP['img']); q_ = im.shape[1] / 1248; fon = im.min(2) < 240; h_, w_ = fon.shape
    X0, X1 = S['x']; Y0, Y1 = S['y']; px, py = L / (X1 - X0), H / (Y1 - Y0); xs = np.arange(w_)
    # --- yon kontur ---
    m = np.zeros_like(fon); a, b = int(X0) - 6, int(X1) + 7; t0 = max(int(Y0) - 14, 0); m[t0:int(Y1), max(a, 0):b] = fon[t0:int(Y1), max(a, 0):b]; m = nd.binary_fill_holes(nd.binary_opening(m)); lb, n = nd.label(m); m = lb == 1 + np.argmax(nd.sum(m, lb, range(1, n + 1))); yy = np.arange(h_)[:, None]
    if S['cut']: m &= mask(m.shape, S['cut']) < .5
    yb = np.interp(xs, *zip(*S['bottom'])); inn = (xs >= X0) & (xs <= X1); top = np.where(m.any(0), m.argmax(0), 9999).astype(float); ok = (top < 9999)
    for a, b in S['skip']: k = (xs > a) & (xs < b); ok2 = ok & ~k; top = np.where(k, fill(top, ok2), top)
    top = np.where(ok, nd.gaussian_filter1d(np.where(ok, top, fill(top, ok)), .8), 9999) if not S['cut'] else top
    m &= yy >= np.round(top); m |= (yy >= np.round(top)) & (yy < yb) & np.array([any(a < x < b for a, b in S['skip']) for x in xs]) & inn; m &= yy < yb
    for w, _ in C['ax']: a, b = int(w - C['arch'] - 4 * q_), int(w + C['arch'] + 4 * q_); m[:, a:b] |= (yy > C['ax'][0][1] - C['arch'] * .8) & (yy < yb[a:b])
    if S['cut']: a, b = int(C['bed'][0]), int(X1); m[:, a:b] |= (yy > C['bed'][2] - 6) & (yy < yb[a:b])
    y0, x0 = max(int(Y0) - 16, 0), max(int(X0) - 12, 0); mc = np.pad(m[y0:int(Y1) + 4, x0:int(X1) + 12], 12); x0 -= 12; y0 -= 12
    UP = 3; u8 = cv2.GaussianBlur(cv2.resize(mc.astype(np.float32), None, fx=UP, fy=UP, interpolation=cv2.INTER_LINEAR), (0, 0), UP * 1.5) > .5; sdf = lambda q: (nd.distance_transform_edt(~q) - nd.distance_transform_edt(q)) / UP; sd = sdf(u8)
    # --- old kontur: ko'zgu qatorlari tashlanadi, pastki qismi g'ildirakkacha tekis tushadi ---
    fy0, fy1 = F['y']; rows = np.arange(int(fy0) + 1, int(fy1)); mb = C['mir']['box']; hold = int(fy0 + .60 * (fy1 - fy0)); fw = np.zeros(len(rows)); ko = np.zeros(len(rows), bool); lim = int(200 * q_)
    for k, r in enumerate(rows):
        l = np.flatnonzero(fon[r, int(F['c']) - lim:min(int(F['c']) + lim, w_)])
        if len(l) > 2: z = int(F['c']) - lim; fw[k] = min(l[-1] + z + .5 - F['c'], F['c'] - l[0] - z + .5); ko[k] = not (mb[1] - 5 * q_ < r < mb[3] + 9 * q_)
    fw = nd.gaussian_filter1d(fill(fw, ko), 1.2); hv = fw[:hold - rows[0]].max(); fw = np.where(rows > hold, hv - np.clip((rows - hold) / (fy1 - hold), 0, 1) ** 2 * 5 * q_, fw); fu = (rows > hold - 12 * q_) & (rows <= hold); fw[fu] = np.maximum(fw[fu], hv - (hold - rows[fu]) * .05); kx = W / 2 / fw.max(); fhx = fw.max()
    # orqa ko'rinishning yarim kengligi
    lim = int((R['y'][1] - R['y'][0]) * W / H / 2 * 1.12)
    lo, hi = int(R['y'][0] + .5 * (R['y'][1] - R['y'][0])), int(R['y'][0] + .68 * (R['y'][1] - R['y'][0])); rh = max((lambda l: min(l[-1] - lim, lim - l[0]) + .5 if len(l) else 0)(np.flatnonzero(fon[r, max(int(R['c']) - lim, 0):int(R['c']) + lim]) + max(lim - int(R['c']), 0)) for r in range(lo, hi))
    # --- tepa kontur ---
    ft = it.min(2) < 236; a, b, c, d = TP['box']; a -= 2; c += 2; tr = np.arange(a, c); e0 = np.full(len(tr), np.nan); e1 = e0.copy()
    for k, x in enumerate(tr):
        l = np.flatnonzero(nd.binary_opening(ft[b - 2:d + 3, x], iterations=2))
        if len(l) > 2 and not (TP['mir'][0] - 4 < x < TP['mir'][1] + 4): e0[k], e1[k] = l[0] + b - 2, l[-1] + b - 1
    g_ = np.isfinite(e0); tr0, tr1 = tr[g_][0], tr[g_][-1]; mid = np.median((e0 + e1)[g_ & (tr > a + (c - a) * .6) & (tr < a + (c - a) * .8)]) / 2 ; tw = np.minimum(mid - np.where(g_, e0, 0), np.where(g_, e1, 0) - mid); tw = nd.gaussian_filter1d(fill(tw, g_), 1.5)[(tr >= tr0) & (tr <= tr1)]; tr = np.arange(tr0, tr1 + 1).astype(float)
    if TP['st']: u_, v_ = zip(*TP['st']); to_s = lambda x: np.interp(x, [min(u_[0], tr0), *u_[1:-1], max(u_[-1], tr1)], [X0, *v_[1:-1], X1])
    else: to_s = lambda x: X0 + (np.asarray(x, float) - tr0) / (tr1 - tr0) * (X1 - X0)
    trs = to_s(tr); q99 = np.quantile(tw, .97); kt = W / 2 / q99; tw = np.minimum(tw, q99)
    if 'ro' in C: tw = np.where(trs > (X0 + X1) / 2, np.maximum(tw, q99 * C['ro']), tw)  # qutisimon orqa: burchagi o'tkir
    def poly_sdf(h, w): P = np.c_[h, w]; s = 400; o = .15; g = np.zeros((int((P[:, 0].max() - P[:, 0].min() + 2 * o) * s), int((P[:, 1].max() * 2 + 2 * o) * s)), np.uint8); c = g.shape[1] / 2; y = (P[:, 0] - P[:, 0].min() + o) * s; cv2.fillPoly(g, [np.int32(np.r_[np.c_[c + P[:, 1] * s, y], np.c_[c - P[::-1, 1] * s, y[::-1]]])], 1); g = g > 0; return (nd.distance_transform_edt(~g) - nd.distance_transform_edt(g)) / s, s, P[:, 0].min() - o, c
    hy = (fy1 - rows) / (fy1 - fy0) * H; fd, fs_, fo, fc = poly_sdf(hy[::-1], (fw * kx)[::-1]); tz = L / 2 - (trs - X0) * px; td, ts, to, tc = poly_sdf(tz[::-1], (tw * kt)[::-1])
    wz = [L / 2 - (w[0] - X0) * px for w in C['ax']]; wy = (Y1 - C['ax'][0][1]) * py; Ra = C['arch'] * (px + py) / 2; wr = min(C['wr'] * (px + py) / 2, wy * 1.04)
    qx = np.linspace(0, 1, 60); kw = np.clip(tw * kt / (W / 2), 0, 1); hf = len(tz) // 2; sF = np.array([L / 2 - tz[:hf][np.argmax(kw[:hf] >= min(v, .985))] for v in qx]); sR = np.array([tz[hf:][len(kw[hf:]) - 1 - np.argmax(kw[hf:][::-1] >= min(v, .985))] + L / 2 for v in qx]); sF, sR = (nd.gaussian_filter1d(np.minimum(q - q[0], .62), 1.5) for q in (sF, sR)); cf = C.get('cf', .33); h1 = H / 1.514; l2 = L / 2; bed = C.get('bed')
    if bed: sR = sR * 0; bz0, bz1 = l2 - (bed[0] - X0) * px, l2 - (bed[1] - X0) * px; by = (Y1 - bed[2]) * py
    def f(x, y, z):
        ax = np.abs(x); q = ax / (W / 2); cab = 1 if not bed else (z > bz0 + .02); zz = z + ax ** 2 * (cf * np.clip((z + .3) / .9, 0, 1) - (.2 * np.clip((-z - .6) / .7, 0, 1) if not bed else 0)) * np.clip((y - .75 * h1) / .2, 0, 1) + np.interp(q, qx, sF) * st(l2 - 1.29, l2 - .49, z) - np.interp(q, qx, sR) * st(l2 - .79, l2 - .24, -z); yy = y + .045 * q ** 2.6 * np.clip((1.25 * h1 - y) / .2, 0, 1) * np.clip((y - .5) / .25, 0, 1) * cab
        u = ((l2 - zz) / px + X0 - x0 + .5) * UP; v = (Y1 - yy / py - y0 + .5) * UP; a = samp(sd, v, u) * px; b = samp(fd, (y - fo) * fs_, fc + x * fs_); c = samp(td, (z - to) * ts, tc + x * ts); kk = np.clip((y - .2) / .35, .22, 1)
        if bed: kk = np.where(z < bz0 + .1, .15, kk)
        d = smax(smax(a, b, .075 * kk), c, .09 * kk)
        for w in wz: d = np.maximum(d, -np.maximum(np.hypot(z - w, y - wy) - Ra, W / 2 - .368 - ax))
        if bed: d = np.maximum(d, -np.maximum.reduce([ax - W / 2 + .045, z - bz0 + .015, bz1 - z, by - y]))
        return d
    g = .0135 if not bed else .0115; ex = [np.arange(-W / 2 - .05, W / 2 + .05 + g, g), np.arange(.08, H + .06, g), np.arange(-l2 - .06, l2 + .06, g)]; V = np.concatenate([f(*np.stack(np.meshgrid(ex[0], ex[1], zz, indexing='ij'))).astype(np.float32) for zz in np.array_split(ex[2], 6)], 2); V = nd.gaussian_filter(V, .8 if not bed else .5)
    v, t, _, _ = marching_cubes(V, 0, spacing=(g, g, g)); v += [e[0] for e in ex]; ctr = np.einsum('ij,ij->i', np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]), v[t].mean(1) - [0, H / 2, 0]).sum(); t = t[:, ::-1] if ctr < 0 else t
    lb, n = None, None
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; ed = np.r_[t[:, :2], t[:, 1:]]; n, lb = connected_components(coo_matrix((np.ones(len(ed)), ed.T), shape=(len(v),) * 2), False); big = np.bincount(lb).argmax(); keep = lb == big; mp = np.cumsum(keep) - 1; t = mp[t[keep[t[:, 0]]]]; v = v[keep]
    def lod(n):
        a, b = fs.simplify(v.astype(np.float32), t.astype(np.int32), target_count=n, agg=3); N = np.stack([f(*(a + e).T) - f(*(a - e).T) for e in np.eye(3) * (.012 if not bed else .006)], 1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; fn = np.zeros_like(a); c = np.cross(a[b[:, 1]] - a[b[:, 0]], a[b[:, 2]] - a[b[:, 0]]); [np.add.at(fn, b[:, k], c) for k in range(3)]; fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-9; bad = (N * fn).sum(1) < .5; N[bad] = fn[bad]; return a, N, b
    c_, r_ = C['mir'], C['ax'][0]; mw, mh = (mb[2] - mb[0]) * kx, (mb[3] - mb[1]) * H / (fy1 - fy0); meta = {'L': L, 'W': W, 'H': H, 'wz': [round(float(w), 4) for w in wz], 'wr': round(float(wr), 4), 'rim': round(C['rim'] / C['wr'], 3), 'hub': [round(float(v), 5) for v in ((r_[0] - X0) / (X1 - X0), (r_[1] - Y0) / (Y1 - Y0), C['rim'] / (X1 - X0), C['rim'] / (Y1 - Y0))], 'mir': [round(float(v), 3) for v in ((F['c'] - (mb[0] + mb[2]) / 2) * kx, (fy1 - (mb[1] + mb[3]) / 2) * H / (fy1 - fy0), l2 - (c_['x'] - X0) * px, mw / 2, mh / 2, c_['col'])], 'kz': C.get('kz', .55), 'rz': C.get('rz', .92), 'lod': []}
    for k in ('one', 'rails'):
        if k in C: meta[k] = 1
    if bed: meta['bed'] = [round(float(q), 3) for q in (bz0, bz1, by)]
    out = b''
    for n in (11000, 1700):
        a, N, b = lod(n); meta['lod'].append([len(a), len(b)]); out += np.round(a / 4 * 32767).astype('<i2').tobytes() + np.round(N * 127).astype('i1').tobytes() + (b'\0' * (-(len(a) * 9) % 4)) + b.astype('<u2').tobytes(); out += b'\0' * (-len(out) % 4)
    # --- tekstura ---
    AT = {'side': (0, 0, 2048, 680), 'top': (0, 680, 2048, 600), 'front': (0, 1280, 1024, 768), 'rear': (1024, 1280, 1024, 768)}; col = np.zeros((2048, 2048, 3), np.float32); msk = np.zeros((2048, 2048, 3), np.float32)
    for k, (ax, ay, aw, ah) in AT.items():
        q = C[k]; J = (it if k == 'top' else im).copy(); qs = J.shape[1] / 1248; sh = J.shape[:2]; yy, xx = np.mgrid[:sh[0], :sh[1]].astype(np.float32); c = q.get('c', mid if k == 'top' else 0); both = lambda ls: ls if k == 'side' else ls + [[[2 * c - a, b] for a, b in p] for p in ls] if k != 'top' else ls + [[[a, 2 * c - b] for a, b in p] for p in ls]
        if k == 'top': q = dict(q, glass=[[[x, c + 3 if y > max(v for _, v in g) - 1 else y] for x, y in g] for g in q['glass']])  # oyna o'rtada uzilmasin
        E = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n | 1, n | 1)); J = inp(J, q.get('heal', []))
        for a, b, c2, d in q.get('copy', []): a, b, c2, d = map(int, (a, b, c2, d)); J[b:d, a:c2] = J[d:d + 1, a:c2]
        if q.get('dark'): dm = mask(sh, q['dark'])[:, :, None]; J = J * (1 - dm) + 26 * dm
        gls = cv2.dilate(mask(sh, both(q['glass'] if k in ('side', 'top') else [q['glass']])), E(3 if qs < 1.1 else 5)); lmp = mask(sh, both(q.get('lamp', []))); rawp = np.maximum(cv2.erode(mask(sh, both(q.get('raw', []))), E(3)), lmp); lum = cv2.GaussianBlur(lin(J).mean(2), (0, 0), .5); sat = cv2.GaussianBlur(J.max(2) - J.min(2), (0, 0), .6)
        # bo'yoq emas: qora detallar va rangli (qizil, sariq) shishalar
        drk = 1 - st(.085, .165, lum); clr = st(38, 62, sat); raw = np.maximum.reduce([rawp, drk, clr * (np.ones(sh) if k != 'top' else 0)]).astype(np.float32); flt = np.zeros(sh, np.float32)
        if k == 'side':
            sil = np.zeros(sh, bool); sil[:] = nd.binary_erosion(m, iterations=2) | (gls > 0); wh = np.min([np.hypot(xx - w[0], yy - w[1]) for w in C['ax']], 0); raw[wh < C['wr'] * 1.03] = 1; sil |= wh < C['rim'] * 1.05
            for w in C['ax']: hub = np.hypot(xx - w[0], yy - w[1]); r = C['rim']; ring = (hub > r * .13) & (hub < r * .2); hm = (1 - st(r * .10, r * .15, hub))[:, :, None]; cc = np.median(J[ring], 0); cc = np.full(3, cc.mean()); J = J * (1 - hm) + cc * (1.08 - .25 * hub / (r * .15))[:, :, None] * hm # belgisiz markaz
            ex_ = (X0, Y0, X1, Y1)
        elif k == 'top':
            bad = (np.maximum(st(.10, .2, lum) * -1 + 1, st(30, 50, sat)) > .5).astype(np.uint8); bad[(gls > 0)] = 0; thick = cv2.morphologyEx(bad, cv2.MORPH_OPEN, E(round(5 * qs))); fr_ = cv2.dilate((gls > 0).astype(np.uint8), E(round(15 * qs))); thick[fr_ > 0] = 0
            for a, b, c2, d in q['keep']: thick[int(b):int(d), int(max(a, 0)):int(c2)] = 0
            flt = np.minimum(cv2.GaussianBlur(cv2.dilate(thick, E(round(11 * qs))).astype(np.float32), (0, 0), 2 * qs) * 1.2, 1); sil = np.abs(yy - c) < np.interp(xx, tr, tw) - 2.5; sil &= (xx > tr0 + 2) & (xx < tr1 - 2)
            for a, b, c2, d in q['flat']: flt[int(b):int(d), int(a):int(c2)] = 1
            nk = np.ones(sh, np.float32)
            for a, b, c2, d in q['keep']: nk[int(b):int(d), int(max(a, 0)):int(c2)] = 0
            dz = np.minimum(xx - tr0, tr1 - xx); ed_ = (1 - st(9 * qs, 15 * qs, dz)) ; wn = np.interp(xx, tr, tw); ed_ = np.maximum(ed_, 1 - st(7 * qs, 13 * qs, wn - np.abs(yy - c))); flt = np.maximum(flt, ed_.astype(np.float32) * nk * (gls == 0)); raw *= 1 - flt; ex_ = (0, 0, 1, 1)
        else:
            hw = fhx if k == 'front' else rh; sil = nd.binary_erosion(nd.binary_fill_holes(fon), iterations=2) | (gls > 0); hh = (q['y'][1] - yy) / (q['y'][1] - q['y'][0]) * H; sil &= np.abs(xx - c) * W / 2 / hw < np.interp(hh, hy[::-1], (fw * kx)[::-1]) - .012; ex_ = (c - hw, q['y'][0], c + hw, q['y'][1])
            tyr = (hh < C['wr'] * py * 1.0) & (np.abs(xx - c) / hw > .6) & (lum < .05); raw[tyr] = 1
        LL = lin(J).mean(2); pw = ((raw < .3) & (gls == 0) & sil & (flt < .1)).astype(np.float32); s_ = 14 * qs; bl = cv2.GaussianBlur(LL * pw, (0, 0), s_) / (cv2.GaussianBlur(pw, (0, 0), s_) + 1e-3); md = np.median(LL[pw > 0]); ratio = LL / np.maximum(bl, .05) ** .38 / md ** .62; pc = np.repeat((ratio * .62 * (1 - flt) + .62 * flt).clip(0, 1)[:, :, None], 3, 2); w = cv2.GaussianBlur(raw, (0, 0), .5)[:, :, None]; cc = lin(J) * w + pc * (1 - w)
        ix = nd.distance_transform_edt(~sil, return_distances=False, return_indices=True); cc = cc[tuple(ix)].astype(np.float32); mm = np.stack([1 - w[:, :, 0], gls, lmp], 2).astype(np.float32)[tuple(ix)]
        gx, gy = np.meshgrid((np.arange(aw) + .5) / aw, (np.arange(ah) + .5) / ah)
        if k == 'top': sx = X0 + gx * (X1 - X0); t_ = np.linspace(tr0, tr1, 800); mx = np.interp(sx, to_s(t_), t_); my = c + (gy - .5) * 2 * q99
        else: a, b, c2, d = ex_; mx = a + gx * (c2 - a); my = b + gy * (d - b)
        mx, my = (mx - .5 * (k == 'top')).astype(np.float32), my.astype(np.float32); e = cv2.remap(cc, mx, my, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE); m2 = cv2.remap(mm, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); e += .55 * (e - cv2.GaussianBlur(e, (0, 0), 2.2))
        if 'plate' in q:
            a, b, c2, d = ex_; p = q['plate']; u = [round(v) for v in ((p[0] - a) / (c2 - a) * aw, (p[1] - b) / (d - b) * ah, (p[2] - a) / (c2 - a) * aw, (p[3] - b) / (d - b) * ah)]; pw_, ph_ = u[2] - u[0], u[3] - u[1]; P_ = Image.new('RGB', (pw_ * 4, ph_ * 4), (236, 236, 230)); dr = ImageDraw.Draw(P_); dr.rounded_rectangle((3, 3, pw_ * 4 - 4, ph_ * 4 - 4), 10, outline=(30, 32, 36), width=5); fz = int(ph_ * 2.6)
            while True:
                ft_ = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', fz); bb = dr.textlength('90 A 777 UH', font=ft_)
                if bb < pw_ * 4 * .9: break
                fz -= 2
            dr.text((P_.width / 2, P_.height / 2), '90 A 777 UH', font=ft_, fill=(18, 20, 24), anchor='mm'); e[u[1]:u[3], u[0]:u[2]] = lin(cv2.resize(np.asarray(P_, np.float32), (pw_, ph_), interpolation=cv2.INTER_AREA)); m2[u[1]:u[3], u[0]:u[2]] = 0
        col[ay:ay + ah, ax:ax + aw] = e.clip(0, 1); msk[ay:ay + ah, ax:ax + aw] = m2
    sv = lambda n, a, q: cv2.imwrite(O + i + n, (a * 255).clip(0, 255).astype(np.uint8)[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, q]); sz = lambda a, n: cv2.resize(a, (n, n), interpolation=cv2.INTER_AREA); cs = col ** (1 / 2.2); sv('.webp', cs, 82); sv('_m.webp', sz(msk, 1024), 88); sv('_k.webp', sz(cs, 1024), 80); sv('_km.webp', sz(msk, 512), 86)
    open(O + i + '.bin', 'wb').write(out); json.dump(meta, open(O + i + '.json', 'w'), separators=(',', ':')); print(i, meta['lod'], 'chekinish', sF[::12].round(2), sR[::12].round(2), 'rh/fh', round(rh / fhx, 3), 'mir', meta['mir'], flush=True)
if __name__ == '__main__':
    for i in sys.argv[2:] or ALL: yasa(i)
