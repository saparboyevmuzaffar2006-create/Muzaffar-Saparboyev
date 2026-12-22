"""Poly Haven (CC0) suratlaridan va protsedurali chizmalardan o'yin teksturalarini tayyorlaydi.
Ishlatish: python3 -I tools/bake_textures.py <yuklangan papka> assets/tex"""
import sys, os, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
S, O = sys.argv[1:3]; random.seed(4); rng = np.random.default_rng(4)
tx = lambda n, k: Image.open(f'{S}/tex/{n}_{k}.jpg').convert('RGB')
def sv(im, n, q=80): im.save(f'{O}/{n}.webp', quality=q, method=6); print(n, im.size, os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
def tone(im, rgb, k=1, sat=1): # o'rtacha rangni berilganiga keltiradi
    a = np.asarray(im).astype(float) / 255; g = a.mean(2, keepdims=True); a = g + (a - g) * sat; a = a / a.mean((0, 1)) ; a = 1 + (a - 1) * k; return Image.fromarray((np.clip(a * np.array(rgb), 0, 1) * 255).astype('u1'))
for n, s, sz, rgb, k in [('asfalt', 'asphalt_02', 1024, (.30, .30, .31), .8), ('yolak', 'concrete_pavement', 1024, (.60, .575, .54), 1), ('maysa', 'leafy_grass', 1024, (.27, .36, .15), 1), ('tuproq', 'farm_soil', 1024, (.44, .33, .22), 1), ('dasht', 'sandy_gravel_02', 1024, (.60, .52, .39), 1), ('tom', 'box_profile_metal_sheet', 512, (.75, .75, .75), 1), ('gisht', 'white_sandstone_bricks_03', 1024, (.76, .62, .44), 1), ('pol', 'floor_tiles_06', 512, (.68, .64, .58), 1), ('qizilgisht', 'brick_wall_001', 512, (.62, .42, .32), 1), ('bark', 'bark_brown_02', 256, (.40, .33, .26), 1)]:
    sv(tone(tx(s, 'd'), rgb, k, 1 if n not in ('tom',) else 0).resize((sz, sz), Image.LANCZOS), n)
    if n != 'bark': sv(tx(s, 'n').resize((sz // 2, sz // 2), Image.LANCZOS), n + '_n', 78)
sv(tone(tx('painted_plaster_wall', 'd'), (.72,) * 3, 1.1, .3).resize((512, 512), Image.LANCZOS), 'suvoq'); sv(tx('painted_plaster_wall', 'n').resize((512, 512), Image.LANCZOS), 'suvoq_n', 78)
for n, s in (('osmon', 'kloofendal_48d_partly_cloudy_puresky'), ('shom', 'belfast_sunset_puresky')):
    im = Image.open(f'{S}/hdr/{s}.jpg').convert('RGB'); w, h = im.size; im = im.crop((0, 0, w, h // 2)).resize((4096, 1024), Image.LANCZOS); a = np.asarray(im).astype(int); y, x = np.unravel_index(a.sum(2).argmax(), a.shape[:2]); print(n, 'quyosh u', x / 4096, 'balandlik', 90 - y / 1024 * 90); sv(im, n, 86)
refl = Image.open(f'{S}/hdr/kloofendal_48d_partly_cloudy_puresky.jpg').convert('RGB').resize((1024, 512))
C = 256; N = 4
def normal(h, k=3.):
    dx = np.roll(h, -1, 1) - np.roll(h, 1, 1); dy = np.roll(h, -1, 0) - np.roll(h, 1, 0); n = np.stack([-dx * k, dy * k, np.ones_like(h)], 2); n /= np.linalg.norm(n, axis=2, keepdims=True); return Image.fromarray(((n * .5 + .5) * 255).astype('u1'))
def facade(kind):
    W = C * N; base = tone(tx('painted_plaster_wall' if kind != 'glass' else 'concrete_wall_008', 'd'), (.86, .85, .83), .55, .3).resize((W, W), Image.LANCZOS); d = ImageDraw.Draw(base, 'RGBA'); hm = Image.new('L', (W, W), 128); hd = ImageDraw.Draw(hm); em = Image.new('RGB', (W, W)); ed = ImageDraw.Draw(em); rg = Image.new('L', (W, W), 215); rd = ImageDraw.Draw(rg)
    def glass(x0, y0, x1, y1, lit):
        ox, oy = random.randint(0, 600), random.randint(120, 300); p = refl.crop((ox, oy, ox + 260, oy + 150)).resize((x1 - x0, y1 - y0)); dark = random.uniform(.30, .5) if kind != 'glass' else random.uniform(.5, .72); p = Image.fromarray((np.asarray(p) * dark * np.array([.8, .95, 1])).astype('u1')); base.paste(p, (x0, y0))
        g = ImageDraw.Draw(base, 'RGBA')
        if kind != 'glass':
            if random.random() < .65: # parda
                c = random.choice([(226, 214, 190), (210, 200, 196), (190, 172, 140), (222, 222, 214)]); w = (x1 - x0) * random.uniform(.18, .42)
                for q in range(int(w)):
                    f = .62 + .22 * math.sin(q * .8); col = tuple(int(v * f) for v in c); g.line([(x0 + q, y0), (x0 + q, y1)], fill=col + (225,)); g.line([(x1 - q * .8, y0), (x1 - q * .8, y1)], fill=col + (225,))
            g.rectangle([x0, y0, x1, y0 + 9], fill=(0, 0, 0, 90)); g.rectangle([x0, y0, x0 + 5, y1], fill=(0, 0, 0, 60))
        hd.rectangle([x0, y0, x1, y1], fill=84); rd.rectangle([x0, y0, x1, y1], fill=28)
        if lit: c = random.choice([(255, 205, 130), (255, 222, 165), (255, 190, 105), (200, 220, 255)]); ed.rectangle([x0, y0, x1, y1], fill=c); ed.rectangle([x0, y1 - (y1 - y0) // 3, x1, y1], fill=tuple(int(v * .7) for v in c))
    for i in range(N):
        for j in range(N):
            x, y = i * C, j * C; lit = random.random() < .48
            if kind == 'glass':
                glass(x + 6, y + 6, x + C - 6, y + C - 40, lit); glass(x + 6, y + C - 34, x + C - 6, y + C - 6, False); g = ImageDraw.Draw(base, 'RGBA')
                for r in ([x, y, x + 6, y + C], [x + C - 6, y, x + C, y + C], [x, y, x + C, y + 6], [x, y + C - 40, x + C, y + C - 34], [x, y + C - 6, x + C, y + C]): g.rectangle(r, fill=(196, 201, 203, 255)); hd.rectangle(r, fill=170); rd.rectangle(r, fill=90)
                continue
            g = ImageDraw.Draw(base, 'RGBA')
            if kind == 'panel':
                for r in ([x, y, x + C, y + 5], [x, y, x + 4, y + C]): g.rectangle(r, fill=(70, 62, 52, 120)); hd.rectangle(r, fill=92)
            else: g.rectangle([x, y + C - 16, x + C, y + C - 4], fill=(255, 250, 240, 90)); hd.rectangle([x, y + C - 16, x + C, y + C - 4], fill=160)
            wide = kind == 'panel' and i % 2; a, b, c0, e = (x + 34, y + 40, x + 222, y + 232) if wide else (x + 62, y + 46, x + 194, y + 194)
            if kind == 'brick': g.rectangle([a - 16, b - 16, c0 + 16, e + 12], fill=(246, 241, 230, 235)); hd.rectangle([a - 16, b - 16, c0 + 16, e + 12], fill=168)
            g.rectangle([a - 7, b - 7, c0 + 7, e + 7], fill=(240, 240, 236, 255)); hd.rectangle([a - 7, b - 7, c0 + 7, e + 7], fill=150); rd.rectangle([a - 7, b - 7, c0 + 7, e + 7], fill=110)
            parts = [(a, c0 - 62), (c0 - 54, c0)] if wide else [(a, (a + c0) // 2 - 4), ((a + c0) // 2 + 4, c0)]
            for q, (u, v) in enumerate(parts): glass(u, b, v, e - (56 if wide and q == 0 else 0), lit)
            g = ImageDraw.Draw(base, 'RGBA'); g.rectangle([a - 14, e + 7, c0 + 14, e + 14], fill=(205, 203, 196, 255)); hd.rectangle([a - 14, e + 7, c0 + 14, e + 14], fill=205)
            for q in range(26): g.line([(a - 12 + (c0 - a + 24) * random.random(), e + 15), (a - 12 + (c0 - a + 24) * random.random(), e + 15 + random.randint(5, 14 if wide else 40))], fill=(60, 50, 40, 14), width=3)
    h = np.asarray(hm.filter(ImageFilter.GaussianBlur(1.3))).astype(float) / 255 * 6; h += np.asarray(base.convert('L')).astype(float) / 255 * .25
    sv(base, 'f_' + kind, 82); sv(normal(h, 1.1).resize((512, 512), Image.LANCZOS), 'f_' + kind + '_n', 78); sv(em.filter(ImageFilter.GaussianBlur(1)).resize((512, 512)), 'f_' + kind + '_e', 70); sv(rg.resize((512, 512)).convert('RGB'), 'f_' + kind + '_r', 60)
for k in ('panel', 'brick', 'glass'): facade(k)
def leaf(n, cnt, col, ln, wd, size=512, droop=0): # barg shodasi
    k = 2; W = size * k; im = Image.new('RGBA', (W, W), col + (0,)); order = []
    for q in range(cnt): a = random.uniform(0, 6.283); r = W * .43 * math.sqrt(random.random()); order.append((W / 2 + math.cos(a) * r, W / 2 + math.sin(a) * r * .92, random.uniform(0, 6.283) if not droop else 1.57 + random.uniform(-.35, .35), q / cnt))
    for x, y, a, z in order:
        L = ln * k * random.uniform(.75, 1.2); w = wd * k * random.uniform(.8, 1.15); f = .45 + .62 * z + random.uniform(-.1, .1); ca, sa = math.cos(a), math.sin(a); up, dn = [], []
        for t in range(11): u = t / 10; b = math.sin(math.pi * u ** .8) * w / 2; px = (u - .5) * L; up.append((x + px * ca - b * sa, y + px * sa + b * ca)); dn.append((x + px * ca + b * sa, y + px * sa - b * ca))
        mid = [((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) for p, q in zip(up, dn)]; c = lambda g: tuple(int(min(255, v * f * g)) for v in col) + (255,); d = ImageDraw.Draw(im); d.polygon(up + mid[::-1], fill=c(1.08)); d.polygon(dn + mid[::-1], fill=c(.86)); d.line(mid, fill=c(1.35), width=k)
    sv(im.resize((size, size), Image.LANCZOS), n, 85)
leaf('barg', 210, (104, 138, 58), 62, 34); leaf('tol', 250, (128, 156, 72), 92, 13, droop=1); leaf('terak', 260, (92, 126, 60), 36, 30)
W = 1024; im = Image.new('RGBA', (W, W // 2), (96, 122, 48, 0)); d = ImageDraw.Draw(im)
for q in range(330):
    x = W / 2 + random.gauss(0, W * .19); h = W * .46 * random.uniform(.35, 1); b = random.uniform(-.35, .35) + (x - W / 2) / W; f = random.uniform(.6, 1.2); c = tuple(int(min(255, v * f)) for v in (104, 128, 52)) + (255,); pts = [(x + b * h * (t / 8) ** 2, W / 2 - h * t / 8) for t in range(9)]
    for t in range(8): d.line([pts[t], pts[t + 1]], fill=c, width=max(1, int(9 * (1 - t / 8))))
sv(im.resize((512, 256), Image.LANCZOS), 'ot', 80)
