"""Bino teksturalarini bitta to'plamga yig'adi: python3 -I tools/tekstura.py <polyhaven papka> <naqsh papka> <chiqish>
Poly Haven (CC0) rasmlari, o'yindagi eski teksturalar va tools/naqsh dagi chizmalar. Chiqish: rang 512 (webp), normal+g'adirlik 256 (webp)."""
import sys, os, json
import numpy as np
from PIL import Image
PH, NQ, OUT = sys.argv[1:4]
ESKI = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'tex')
os.makedirs(OUT, exist_ok=True)
S, N = 512, 256
def ph(k, m='diff'): return Image.open(f'{PH}/{k}.jpg' if m == 'diff' else f'{PH}/{k}_{m}.jpg').convert('RGB')
def arr(im): return np.asarray(im.convert('RGB'), np.float32) / 255
def lin(a): return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def srgb(a): a = np.clip(a, 0, 1); return np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055)
def hx(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
def crop(im, k=1.0, w=None):
    a = min(im.size); n = int(a * k); return im.crop((0, 0, n, n)).resize((w or S, w or S), Image.LANCZOS)
def tus(a, h, con=1.0, sat=1.0):
    """O'rtacha rangni h ga keltiradi, tafsilot (kontrast) va to'yinganlik saqlanadi"""
    l = lin(a); m = l.mean((0, 1)); g = l @ np.array([.2126, .7152, .0722], np.float32); gm = g.mean()
    d = (l / m) * sat + (g / gm)[..., None] * (1 - sat); d = np.maximum(0, 1 + (d - 1) * con)
    return srgb(d * lin(hx(h)))
def tekis(a):
    """Katta dog'larni olib tashlaydi: takrorlanish ko'rinmaydi"""
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); w = im.size[0]
    t = Image.new('RGB', (w * 3, w * 3)); [t.paste(im, (i * w, j * w)) for i in range(3) for j in range(3)]
    k = t.resize((18, 18), Image.BOX).resize((w * 3, w * 3), Image.BICUBIC).crop((w, w, 2 * w, 2 * w)); b = arr(k); return np.clip(a / np.maximum(b, .02) * b.mean((0, 1)), 0, 1)
def normal(h, k=2.0):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    n = np.dstack([-dx, dy, np.ones_like(h)]); return n / np.linalg.norm(n, axis=2, keepdims=True)
def lum(a): return a @ np.array([.3, .59, .11], np.float32)
Q = []  # (nom, rang, normal, g'adirlik xaritasi 0..1 ko'paytma)
def qosh(nom, a, n=None, r=None): Q.append((nom, np.clip(a, 0, 1), n, r)); print(len(Q) - 1, nom, (np.clip(a, 0, 1).mean((0, 1)) * 255).round().astype(int))
def fph(nom, k, h, con=1., sat=1., z=1., nk=1., rot=0):
    c = crop(ph(k), z); f = f'{PH}/{k}_nor.jpg'; a = arr(c); a = tekis(a) if con <= 1.6 else a
    n = arr(crop(Image.open(f).convert('RGB'), z)) * 2 - 1 if os.path.exists(f) else normal(lum(a), 3)
    if rot: a = np.rot90(a); n = np.rot90(n); n = np.dstack([n[..., 1], -n[..., 0], n[..., 2]])
    n = n * np.array([nk, nk, 1]); g = f'{PH}/{k}_rough.jpg'; r = arr(crop(Image.open(g).convert('RGB'), z))[..., 0] if os.path.exists(g) else None
    qosh(nom, tus(a, h, con, sat), n / np.linalg.norm(n, axis=2, keepdims=True), r)
def eski(nom, k, h=None, con=1.):
    a = arr(Image.open(f'{ESKI}/{k}.webp').convert('RGB').resize((S, S), Image.LANCZOS)); f = f'{ESKI}/{k}_n.webp'
    n = arr(Image.open(f).convert('RGB').resize((S, S), Image.LANCZOS)) * 2 - 1 if os.path.exists(f) else normal(lum(a), 3)
    qosh(nom, tus(tekis(a), h, con) if h else a, n / np.linalg.norm(n, axis=2, keepdims=True))
def naq(nom, k, nk=2.2):
    a = arr(Image.open(f'{NQ}/{k}.png').convert('RGB').resize((S, S), Image.LANCZOS)); f = f'{NQ}/{k}_h.png'
    if nom == 'oyma': a = tus(a, '#99704a', .5, .72)
    qosh(nom, a, normal(lum(arr(Image.open(f).convert('RGB').resize((S, S), Image.LANCZOS))), nk) if os.path.exists(f) else None)
def plitka(nom, k, h, n, chok, con=1.):
    a = tus(tekis(arr(crop(ph(k), 1))), h, con); c = S // n; rg = np.random.default_rng(5); hh = np.ones((S, S), np.float32)
    for i in range(n):
        for j in range(n): a[j * c:(j + 1) * c, i * c:(i + 1) * c] *= 1 + rg.uniform(-.045, .045)
    d = np.minimum(np.arange(S) % c, c - 1 - np.arange(S) % c); m = np.minimum(d[None, :], d[:, None]); e = np.clip((m - 1.2) / 2.2, 0, 1)[..., None]; a = a * e + hx(chok) * (1 - e); hh = np.clip(m / 4, 0, 1).astype(np.float32)
    qosh(nom, a, normal(hh, 1.4), .55 + .45 * (1 - e[..., 0]))
def shovqin(seed, b=1.6, lo=1, hi=200):
    """Takrorlanadigan (choksiz) shovqin, 0..1 bo'yicha tekis taqsimlangan"""
    g = np.random.default_rng(seed); f = np.fft.fftfreq(S) * S; r = np.hypot(f[None, :], f[:, None]); a = np.where((r >= lo) & (r <= hi), 1 / np.maximum(r, 1) ** b, 0)
    z = np.fft.ifft2(np.fft.fft2(g.standard_normal((S, S))) * a).real; o = np.empty(S * S); o[z.ravel().argsort()] = np.linspace(0, 1, S * S); return o.reshape(S, S).astype(np.float32)
def pog(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return (t * t * (3 - 2 * t))[..., None]
def rel(k, z=1.):
    n = arr(crop(Image.open(f'{PH}/{k}_nor.jpg').convert('RGB'), z)) * 2 - 1; return n
def eski_devor():
    """Ko'chgan suvoq: ostidan g'isht ko'rinadi (rasmdagi 1-daraja do'kon kabi)"""
    g = tus(tekis(arr(crop(ph('brick_wall_11'), 1))), '#c6ac86', 1.0, .55); p = tus(tekis(arr(crop(ph('plastered_wall_02'), 1))), '#e0d0b2', .75)
    m = shovqin(3, 1.9, 1, 60) * .86 + shovqin(8, .9, 12, 200) * .14; k = pog(.735, .75, m); chet = pog(.69, .74, m) * (1 - k); dog = shovqin(21, 1.7, 1, 40)[..., None]
    p = p * (1.03 - .06 * dog) * (1 - .03 * pog(.55, .9, shovqin(5, 1.1, 6, 120))); yoriq = np.abs(shovqin(31, 1.5, 2, 60) - .5); y = (1 - pog(.0, .0035, yoriq)) * pog(.45, .6, shovqin(12, 2, 1, 8)); p = p * (1 - .38 * y)
    a = (p * (1 - chet * .2)) * (1 - k) + g * k * (.86 + .14 * pog(.75, .82, m)); h = 1 - k[..., 0]; n = rel('plastered_wall_02') * (1 - k) + rel('brick_wall_11') * k + normal(h * .5 - y[..., 0] * .15, 2.6) * 1.2
    qosh('eski', a, n / np.linalg.norm(n, axis=2, keepdims=True))
def temir():
    """Bo'yoqli temir (eshik, quti): ozgina zang dog'i bilan"""
    d = shovqin(4, 1.4, 1, 80)[..., None]; a = np.ones((S, S, 3), np.float32) * hx('#d6dadb') * (.93 + .12 * d); z = pog(.965, .99, shovqin(9, 1.25, 3, 160)); a = a * (1 - .62 * z) + hx('#8a5230') * .62 * z; qosh('temir', a, normal(shovqin(4, 1.3, 2, 120) * .5 - z[..., 0] * .2, .6), .8 + .2 * z[..., 0])
# --- devorlar ---
fph('gisht', 'brick_wall_11', '#d2b78f', 1.05, .6, 1, 1.1)
eski('qizil', 'qizilgisht', '#bb8a70', .36)
fph('suvoq', 'plastered_wall_02', '#e8ddc8', .9)
eski_devor()
fph('paxsa', 'patterned_clay_plaster', '#c8ab80', 1.15)
fph('tosh', 'sandstone_blocks_08', '#d9ccb0', 1.15)
fph('beton', 'gravel_concrete', '#b1aca1', 1.1)
fph('oq', 'white_stucco', '#efece4', .8)
# --- tomlar ---
fph('tunuka', 'box_profile_metal_sheet', '#8f9ca6', 1.1, .15)
fph('gofra', 'corrugated_iron_02', '#9aa0a2', 1.1, .3)
fph('zang', 'worn_corrugated_iron', '#a08d7a', .85, .55)
fph('taxtatom', 'roof_planks', '#b08c60', .9, .45)
fph('qamish', 'thatch_roof_angled', '#bfa066', 1.0, .5)
# --- pollar ---
fph('laminat', 'laminate_floor_02', '#b08b63', 1.1)
fph('taxta', 'wood_floor', '#9c7248', 1.1)
plitka('plitka', 'white_plaster_02', '#ddd1bb', 4, '#a99e8a', .8)
plitka('kafel', 'white_stucco', '#eceeea', 6, '#b9bdb8', .8)
fph('marmar', 'marble_01', '#dccdaf', 1.0)
fph('gishtpol', 'herringbone_brick', '#c2ab88', 1.0, .35)
eski('yolak', 'yolak'); eski('asfalt', 'asfalt'); eski('maysa', 'maysa'); eski('tuproq', 'tuproq'); eski('dasht', 'dasht')
# --- yog'och, metall, mato ---
fph('yogoch', 'walnut_veneer', '#8f6843', 1.35, .68)
fph('jalyuzi', 'painted_metal_shutter', '#c3c7c6', 1.0, .3)
fph('qop', 'hessian_230', '#b79f73', 1.0)
# --- naqshlar ---
for k in ['hoshiya1', 'hoshiya2', 'islimi', 'girih', 'feruza', 'oyma', 'panjara', 'gilam', 'atlas', 'shift', 'ganch', 'gnaqsh', 'mol1', 'mol2', 'mol3', 'vitrin']: naq(k, k)
temir()
json.dump([q[0] for q in Q], open(f'{OUT}/../qatlam.json', 'w'))
for i, (nom, a, n, r) in enumerate(Q):
    Image.fromarray((a * 255).round().astype(np.uint8)).save(f'{OUT}/{nom}.webp', quality=86, method=6)
    if n is None: n = np.dstack([np.zeros((S, S)), np.zeros((S, S)), np.ones((S, S))])
    b = np.clip(r, 0, 1) if r is not None else np.full((S, S), .8, np.float32)
    v = np.dstack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, b]).astype(np.float32); im = Image.fromarray((v * 255).round().clip(0, 255).astype(np.uint8)).resize((N, N), Image.BOX); im.save(f'{OUT}/{nom}_n.webp', quality=88, method=6)
print(len(Q), 'qatlam', sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) // 1024, 'KB')
