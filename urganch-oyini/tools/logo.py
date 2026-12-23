"""Kiyim teksturalaridagi begona belgilarni (MakeHuman, Nike) o'chiradi. bake_people.py dan keyin bir marta: python3 tools/logo.py"""
import os, cv2, numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(__file__), '..', 'assets')
# fayl: [(x0, y0, x1, y1, chegara)] - shu to'rtburchak ichida fonidan ajralib turgan joylar bo'yaladi
JOY = {'p_oddiy': [(1225, 120, 1322, 164, 14), (1480, 125, 1662, 206, 14)], 'p_ish': [(1530, 104, 1662, 236, 26), (745, 1433, 775, 1449, 30)], 'p_sport': [(1534, 106, 1662, 240, 26), (745, 1433, 775, 1449, 30)],
       'w2': [(874, 74, 960, 160, 24)], 'm3': [(372, 714, 387, 726, 24)]}
def tozala(n, joylar):
    f = os.path.join(A, n + '.webp'); im = Image.open(f).convert('RGBA'); a = np.array(im); rgb = a[..., :3].copy()
    for x0, y0, x1, y1, ch in joylar:
        if x1 <= x0 or y1 <= y0: continue
        p = 10; X0, Y0, X1, Y1 = max(0, x0 - p), max(0, y0 - p), x1 + p, y1 + p; c = rgb[Y0:Y1, X0:X1]
        m = np.zeros(c.shape[:2], np.uint8); ich = c[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0].astype(int); fon = np.median(np.concatenate([c[:p].reshape(-1, 3), c[-p:].reshape(-1, 3)]), axis=0)
        m[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = (np.abs(ich - fon).max(axis=2) > ch).astype(np.uint8) * 255; m = cv2.dilate(m, np.ones((5, 5), np.uint8))
        t = cv2.inpaint(c, m, 7, cv2.INPAINT_TELEA); s = cv2.GaussianBlur(t, (0, 0), 5); g = np.random.default_rng(1).normal(0, float(np.std(c[:p].astype(float) - cv2.GaussianBlur(c, (0, 0), 3)[:p])), m.shape)[..., None]
        k = (cv2.GaussianBlur(m, (0, 0), 1.2) / 255.)[..., None]; rgb[Y0:Y1, X0:X1] = np.clip(t * (1 - k) + (s + g) * k, 0, 255).astype(np.uint8)
    a[..., :3] = rgb; Image.fromarray(a).save(f, quality=90, method=6, exact=True); print(n, os.path.getsize(f) // 1024, 'KB')
if __name__ == '__main__':
    for n, j in JOY.items(): tozala(n, j)
