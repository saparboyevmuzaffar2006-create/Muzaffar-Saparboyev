"""MakeHuman (CC0) ma'lumotidan o'yin uchun yengil odam modellarini yig'adi.
Ishlatish: python3 -I tools/bake_people.py <ara3d-data/package/assets> assets"""
import gzip, struct, json, sys, os
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
DT = dict(Uint32Array='<u4', Uint8Array='u1', Float32Array='<f4', Uint16Array='<u2')
def load(f):
    b = gzip.decompress(open(os.path.join(SRC, f), 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); o = 8 + n
    return h['meta'], {a['name']: np.frombuffer(b, DT[a['type']], a['length'], o + a['offset']) for a in h['arrays']}
CAT = json.load(open(os.path.join(SRC, 'catalog.json')))
BM, BA = load('base.pack'); TM, TA = load('targets.pack'); POS = BA['positions'].reshape(-1, 3).astype(float); NV = len(POS)
def target(name):
    o, n, s = TM['targets'][name]; r = np.zeros((NV, 3)); idx = TA['idx'][o:o + n]
    v = np.stack([(TA[c + 'lo'][o:o + n].astype(np.uint16) | (TA[c + 'hi'][o:o + n].astype(np.uint16) << 8)).view(np.int16) for c in 'xyz'], 1) * s
    r[idx] = v; return r
def rotm(ax, a):
    ax = ax / np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def between(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); c = np.cross(a, b); return np.eye(3) if np.linalg.norm(c) < 1e-6 else rotm(c, np.arccos(np.clip(a @ b, -1, 1)))
BONES = BM['bones']; BI = {b['name']: i for i, b in enumerate(BONES)}
W = np.zeros((NV, len(BONES))); off = BA['wOff']
for v in range(NV):
    for k in range(off[v], off[v + 1]): W[v, BA['wBone'][k]] += BA['wVal'][k]
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
KEEP = ['root', 'spine03', 'neck01', 'head', 'upperarm01.L', 'lowerarm01.L', 'wrist.L', 'upperarm01.R', 'lowerarm01.R', 'wrist.R', 'upperleg01.L', 'lowerleg01.L', 'foot.L', 'upperleg01.R', 'lowerleg01.R', 'foot.R']
PAR = [-1, 0, 1, 2, 1, 4, 5, 1, 7, 8, 0, 10, 11, 0, 13, 14]
def keepof(b):
    while b not in KEEP: b = BONES[BI[b]]['parent']
    return KEEP.index(b)
RED = np.zeros((len(BONES), len(KEEP)))
for i, b in enumerate(BONES): RED[i, keepof(b['name'])] = 1
def pose(P):
    J = {k: P[v].mean(0) for k, v in BM['joints'].items()}; H = lambda b: J[BONES[BI[b]]['head']]; T = lambda b: J[BONES[BI[b]]['tail']]; R = {}; AIM = {}; FT = {}
    for s, q in (('L', 1), ('R', -1)):
        AIM['upperarm01.' + s] = (H('lowerarm01.' + s) - H('upperarm01.' + s), (q * .13, -1, -.03)); AIM['lowerarm01.' + s] = (H('wrist.' + s) - H('lowerarm01.' + s), (q * .02, -1, .16))
        AIM['upperleg01.' + s] = (H('lowerleg01.' + s) - H('upperleg01.' + s), (q * .015, -1, .02)); AIM['lowerleg01.' + s] = (H('foot.' + s) - H('lowerleg01.' + s), (q * .02, -1, -.05)); FT['foot.' + s] = rotm(np.array([0, 1., 0]), -q * .06)
        ac = H('finger5-1.' + s) - H('finger2-1.' + s)
        for f in range(1, 6):
            for j in range(1, 4):
                b = f'finger{f}-{j}.{s}'; d = T(b) - H(b); ax = ac if f > 1 else np.cross(d, np.array([0, 0, 1.])) * q; an = .34 if f > 1 else .12
                if (rotm(ax, .2) @ d)[1] > d[1]: ax = -ax
                R[b] = rotm(ax, an)
    M = {}
    def mat(b):
        if b in M: return M[b]
        p = BONES[BI[b]]['parent']; A, t = mat(p) if p else (np.eye(3), np.zeros(3)); r = R.get(b, np.eye(3)); h = H(b)
        if b in AIM: r = between(AIM[b][0], A.T @ np.array(AIM[b][1]))
        if b in FT: r = A.T @ FT[b]
        M[b] = (A @ r, A @ (h - r @ h) + t); return M[b]
    q = np.zeros_like(P)
    for i, b in enumerate(BONES):
        w = W[:, i]; k = w > 0
        if k.any(): A, t = mat(b['name']); q[k] += w[k, None] * (P[k] @ A.T + t)
    jt = [mat(k)[0] @ H(k) + mat(k)[1] for k in KEEP]; return q, np.array(jt)
def proxy(P, f, delv):
    m, a = load(f); s = np.array([abs(P[q[0], i] - P[q[1], i]) / q[2] if q else np.nan for i, q in enumerate(m['scale'])]); s = np.where(np.isnan(s), np.nanmean(s) if not np.isnan(s).all() else 1, s); r = a['refs'].reshape(-1, 3); w = a['weights'].reshape(-1, 3)
    v = (P[r] * w[..., None]).sum(1) + a['offsets'].reshape(-1, 3) * s; wt = (W[r] * w[..., None]).sum(1); dele = delv[r].all(1) if delv is not None else None
    return m, a, v, wt, dele, r
def tris(a, dele=None):
    out = []; k = 0; sz = a['faceSizes'] if 'faceSizes' in a else np.full(len(a['faceVerts']) // 4, 4)
    fv, fu = a['faceVerts'], a['faceUVs']; st = len(fv) // len(sz)
    for i, n in enumerate(sz.tolist()):
        o = i * st if st * len(sz) == len(fv) else k; k += n; V = fv[o:o + n]; U = fu[o:o + n]
        if n == 4 and V[3] == V[2]: n = 3
        if dele is not None and dele[V[:n]].any(): continue
        out.append(((V[0], U[0]), (V[1], U[1]), (V[2], U[2])))
        if n == 4: out.append(((V[0], U[0]), (V[2], U[2]), (V[3], U[3])))
    return out
def item(kind, i): return next(x for x in CAT[kind] if x['id'] == i)
CELL = dict(skin=(0, 0, .5, 2 / 3), outfit=(.5, 0, .5, 2 / 3), hair=(0, 2 / 3, .25, 1 / 3), shoes=(.25, 2 / 3, .25, 1 / 3), eyes=(.5, 2 / 3, .125, 1 / 6), brows=(.625, 2 / 3, .125, 1 / 6))
def bake(name, mix, body, skin, outfit, hair, shoes, size, eyes='brown', brow='eyebrow001', haircol=None, normal=False, tint=None, q=82):
    P = POS.copy()
    for t, w in mix: P += target(t) * w
    refP = P; V, N, UV, WT, IDX = [], [], [], [], []; base = 0; im = Image.new('RGBA', (size, size * 3 // 4), (128, 128, 128, 255)); nm = Image.new('RGB', im.size, (128, 128, 255)); W0, H0 = im.size
    delv = np.zeros(NV, bool); parts = []
    for kind, i in (('outfits', outfit), ('shoes', shoes)):
        it = item(kind, i); m, a = load(it['file']); delv[a['deleteVerts']] = True; parts.append((kind, it))
    PP, JT = pose(P)
    def paste(cell, img, target=im, mode='RGBA'):
        x, y, w, h = CELL[cell]; s = (round(w * W0), round(h * H0)); target.paste(img.convert(mode).resize(s, Image.LANCZOS), (round(x * W0), round(y * H0)))
    def bleed(img): # shaffof joy rangini soch rangi bilan to'ldiradi
        a = np.asarray(img.convert('RGBA')).astype(float); al = a[..., 3:] / 255; c = (a[..., :3] * al).sum((0, 1)) / max(al.sum(), 1); a[..., :3] = a[..., :3] * al + c * (1 - al); return Image.fromarray(a.astype('u1'))
    def add(cell, v, wt, a, dele, uvs, push=0):
        nonlocal base
        T = tris(a, dele); n = np.zeros_like(v)
        for t in T:
            i, j, k = t[0][0], t[1][0], t[2][0]; c = np.cross(v[j] - v[i], v[k] - v[i]); n[i] += c; n[j] += c; n[k] += c
        n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); mp = {}; x, y, w, h = CELL[cell]
        for t in T:
            for vi, ui in t:
                if (vi, ui) not in mp:
                    mp[vi, ui] = base; base += 1; V.append(v[vi] + n[vi] * push); N.append(n[vi]); u = np.clip(uvs[ui], .002, .998); UV.append((x + u[0] * w, y + (1 - u[1]) * h)); WT.append(wt[vi] @ RED)
                IDX.append(mp[vi, ui])
    tex = lambda f: Image.open(os.path.join(SRC, 'textures', f))
    # tana
    if body: m, a, v, wt, dele, r = proxy(refP, item('bodies', body)['file'], delv); v = (PP[r] * a['weights'].reshape(-1, 3)[..., None]).sum(1); add('skin', v, wt, a, dele, a['uvs'].reshape(-1, 2))
    else: add('skin', PP, W, BA, delv, BA['uvs'].reshape(-1, 2))
    paste('skin', tex(item('skins', skin)['material']['bare' if False else 'diffuse']))
    def prox(cell, f, push=0):
        m, a, v, wt, d, r = proxy(refP, f, None)
        # kiyim nuqtasini tana bilan birga pozaga o'tkazish: har nuqta o'z vaznlari bilan
        ref0 = (refP[r] * a['weights'].reshape(-1, 3)[..., None]).sum(1); ref1 = (PP[r] * a['weights'].reshape(-1, 3)[..., None]).sum(1); add(cell, ref1 + rotoff(r, v - ref0), wt, a, None, a['uvs'].reshape(-1, 2), push)
    def rotoff(r, o): # siljishni mahalliy burilish bo'yicha aylantirish
        out = np.empty_like(o)
        for i in range(len(o)):
            A = refP[r[i]]; B = PP[r[i]]; e1, e2 = A[1] - A[0], A[2] - A[0]; f1, f2 = B[1] - B[0], B[2] - B[0]
            c, d = np.cross(e1, e2), np.cross(f1, f2)
            if np.linalg.norm(c) < 1e-7 or np.linalg.norm(d) < 1e-7: out[i] = o[i]; continue
            fr = lambda a, n: np.stack([a / np.linalg.norm(a), n / np.linalg.norm(n), np.cross(a / np.linalg.norm(a), n / np.linalg.norm(n))], 1); out[i] = fr(f1, d) @ fr(e1, c).T @ o[i]
        return out
    prox('eyes', 'proxies/eyes_low-poly.pack'); paste('eyes', tex(f'eyes_{eyes}.png'))
    for kind, it in parts:
        c = 'outfit' if kind == 'outfits' else 'shoes'; prox(c, it['file']); mt = it['material']; g = tex(mt['diffuse']).convert('RGB')
        if tint and c == 'outfit': g = Image.fromarray(np.clip(np.asarray(g) * np.array(tint), 0, 255).astype('u1'))
        paste(c, g)
        if normal and mt.get('normal'): paste(c, tex(mt['normal']), nm, 'RGB')
    if hair:
        it = item('hair', hair); prox('hair', it['file']); g = bleed(tex(it['material']['diffuse']))
        if haircol: a = np.asarray(g).astype(float); l = a[..., :3].mean(2, keepdims=True) / max(a[..., :3].mean(), 1); a[..., :3] = np.clip(l * np.array(haircol), 0, 255); g = Image.fromarray(a.astype('u1'))
        x, y, w, h = CELL['hair']; g = g.resize((round(w * W0), round(h * H0)), Image.LANCZOS); im.paste(g, (round(x * W0), round(y * H0)))
    it = item('eyebrows', brow); prox('brows', it['file'], .004); g = bleed(tex(it['material']['diffuse'])); x, y, w, h = CELL['brows']; im.paste(g.resize((round(w * W0), round(h * H0)), Image.LANCZOS), (round(x * W0), round(y * H0)))
    V, N, UV, WT = map(np.array, (V, N, UV, WT)); y0 = V[:, 1].min(); V[:, 1] -= y0; JT[:, 1] -= y0; V *= .1; JT = JT * .1
    si = np.argsort(-WT, 1)[:, :4]; sw = np.take_along_axis(WT, si, 1); sw /= sw.sum(1, keepdims=True); sw = np.round(sw * 255).astype(int); sw[:, 0] += 255 - sw.sum(1)
    im.save(os.path.join(OUT, name + '.webp'), quality=q, method=6)
    if normal: nm.resize((W0 // 2, H0 // 2), Image.LANCZOS).save(os.path.join(OUT, name + '_n.webp'), quality=80)
    print(name, 'verts', len(V), 'tris', len(IDX) // 3, 'h %.2f' % V[:, 1].max(), os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB', flush=True)
    return dict(name=name, joints=np.round(JT, 4).tolist(), nv=len(V), ni=len(IDX), normal=normal), [V.astype('<f4').tobytes(), np.round(N * 127).astype('i1').tobytes(), np.round(UV * 65535).astype('<u2').tobytes(), si.astype('u1').tobytes(), sw.astype('u1').tobytes(), np.array(IDX, '<u2').tobytes()]
def mk(g, eth, age='young', weight='averageweight', muscle='averagemuscle', k=1):
    m = [(f'macrodetails/{e}-{g}-{age}', w) for e, w in eth]; m.append((f'macrodetails/universal-{g}-{age}-{muscle}-{weight}', k)); return m
if __name__ == '__main__':
    mixm = [('caucasian', .55), ('asian', .45)]; me = mk('male', mixm); hc = (30, 24, 20)
    L = [('p_ish', me, None, 'young_asian_male', 'male_casualsuit04', 'short04', 'shoes06', 2048, dict(normal=True))]
    if True:
        L += [('p_sport', me, None, 'young_asian_male', 'male_casualsuit02', 'short04', 'shoes06', 2048, dict(normal=True)), ('p_oddiy', me, None, 'young_asian_male', 'male_casualsuit06', 'short04', 'shoes03', 2048, dict(normal=True)), ('p_kastyum', me, None, 'young_asian_male', 'male_elegantsuit01', 'short04', 'shoes02', 2048, dict(normal=True)), ('p_usta', me, None, 'young_asian_male', 'male_worksuit01', 'short04', 'shoes03', 2048, dict(normal=True)),
              ('m1', mk('male', [('caucasian', .4), ('asian', .6)]), 'male1591', 'middleage_caucasian_male', 'male_casualsuit01', 'short04', 'shoes03', 1024, dict(tint=(.75, .95, 1.1))), ('m2', mk('male', [('caucasian', 1)], 'old'), 'male1591', 'old_caucasian_male', 'male_elegantsuit01', 'short03', 'shoes02', 1024, dict(haircol=(150, 148, 145))), ('m3', mk('male', [('asian', 1)], weight='maxweight'), 'male1591', 'young_caucasian_male2', 'male_casualsuit03', 'short01', 'shoes06', 1024, {}), ('m4', mk('male', [('caucasian', .7), ('asian', .3)], muscle='maxmuscle'), 'male1591', 'middleage_asian_male', 'male_worksuit01', 'short02', 'shoes03', 1024, {}),
              ('w1', mk('female', mixm), 'female1605', 'young_caucasian_female', 'toigo_female_suit', 'long01', 'shoes05', 1024, dict(tint=(.95, .75, .7))), ('w2', mk('female', [('asian', 1)]), 'female1605', 'young_asian_female', 'female_casualsuit01', 'ponytail01', 'shoes05', 1024, dict(tint=(1.5, .7, .75))), ('w3', mk('female', [('caucasian', 1)], 'old'), 'female1605', 'old_caucasian_female', 'female_elegantsuit01', 'bob01', 'shoes05', 1024, dict(haircol=(120, 112, 106))), ('w4', mk('female', [('caucasian', .5), ('asian', .5)], weight='maxweight'), 'female1605', 'middleage_caucasian_female', 'toigo_female_double-breasted_suit', 'braid01', 'shoes05', 1024, {})]
    only = sys.argv[3].split(',') if len(sys.argv) > 3 else None; L = [x for x in L if not only or x[0] in only]; tag = only[0] if only else 'people'
    heads, blob = [], b''
    for n, mix, body, skin, outfit, hair, shoes, size, kw in L:
        kw.setdefault('haircol', hc); h, bufs = bake(n, mix, body, skin, outfit, hair, shoes, size, **kw); h['o'] = []
        for b in bufs: blob += b'\0' * (-len(blob) % 4); h['o'].append(len(blob)); blob += b
        heads.append(h)
    json.dump(dict(bones=KEEP, parents=PAR, chars=heads), open(os.path.join(OUT, tag + '.json'), 'w'), separators=(',', ':')); open(os.path.join(OUT, tag + '.bin'), 'wb').write(blob); print('people.bin', len(blob) // 1024, 'KB')
