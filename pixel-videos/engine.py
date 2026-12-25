"""Piksel-art video dvigateli.

Ichki tuval 360x640 piksel, ffmpeg orqali 1080x1920 ga (x3, nearest-neighbor)
kattalashtiriladi. Shu sabab har bir "piksel" ekranda 3x3 bo'lib, juda mayda va tiniq.
"""
import math
import subprocess
import wave
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 360, 640
FPS = 24
SCALE = 3

# ---------------------------------------------------------------- palitra
P = {
    "ink": (26, 28, 44), "navy": (41, 54, 111), "blue": (59, 93, 201),
    "sky": (65, 166, 246), "cyan": (115, 239, 247), "white": (244, 244, 244),
    "lgray": (148, 176, 194), "gray": (86, 108, 134), "dgray": (51, 60, 87),
    "red": (177, 62, 83), "orange": (239, 125, 87), "yellow": (255, 205, 117),
    "lgreen": (167, 240, 112), "green": (56, 183, 100), "teal": (37, 113, 121),
    "purple": (93, 39, 93), "skin": (242, 195, 160), "skin2": (217, 154, 115),
    "hair": (74, 44, 42), "pink": (242, 139, 176), "pink2": (196, 90, 138),
    "wall": (214, 226, 232), "wall2": (196, 212, 222), "brightred": (232, 59, 59),
}

FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
_fonts = {}


def font(size, bold=True):
    k = (size, bold)
    if k not in _fonts:
        _fonts[k] = ImageFont.truetype(FONT_B if bold else FONT_R, size)
    return _fonts[k]


# ---------------------------------------------------------------- dithering
def _bayer(n):
    if n == 1:
        return np.array([[0]])
    b = _bayer(n // 2)
    return np.block([[4 * b, 4 * b + 2], [4 * b + 3, 4 * b + 1]])


BAYER = (_bayer(8) + 0.5) / 64.0
BAYER_FULL = np.tile(BAYER, (H // 8, W // 8))


def dither_gradient(c1, c2, h=H, w=W, y0=0):
    """Vertikal gradient, Bayer bilan piksel-ditheri."""
    ys = (np.arange(h)[:, None] + 0.0) / max(h - 1, 1)
    th = np.tile(BAYER, (h // 8 + 1, w // 8 + 1))[:h, :w]
    m = th < ys
    out = np.empty((h, w, 3), np.uint8)
    out[:] = c1
    out[m] = c2
    return out


def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


def ease_back(t):
    t = max(0.0, min(1.0, t))
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2


def step(v, q=1):
    """Piksel qadamli harakat (sub-piksel yo'q)."""
    return int(round(v / q) * q)


# ---------------------------------------------------------------- matn
def wrap(text, fnt, width):
    lines = []
    for para in text.split("\n"):
        words = para.split(" ")
        cur = ""
        for w_ in words:
            cand = (cur + " " + w_).strip()
            if fnt.getlength(cand) <= width or not cur:
                cur = cand
            else:
                lines.append(cur)
                cur = w_
        lines.append(cur)
    return lines


def text(d, xy, s, fnt, fill, shadow=P["ink"], anchor="la"):
    x, y = xy
    if shadow is not None:
        d.text((x + 1, y + 1), s, font=fnt, fill=shadow, anchor=anchor)
    d.text((x, y), s, font=fnt, fill=fill, anchor=anchor)


def text_outline(d, xy, s, fnt, fill, outline=P["ink"], anchor="la"):
    x, y = xy
    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1), (1, 1), (2, 2)):
        d.text((x + dx, y + dy), s, font=fnt, fill=outline, anchor=anchor)
    d.text((x, y), s, font=fnt, fill=fill, anchor=anchor)


def typed_lines(lines, nchars):
    out, left = [], nchars
    for ln in lines:
        if left <= 0:
            break
        out.append(ln[:left])
        left -= len(ln) + 1
    return out


def draw_lines(d, x, y, lines, fnt, fill, lh, nchars=None, bold_prefix=None):
    shown = lines if nchars is None else typed_lines(lines, nchars)
    for i, ln in enumerate(shown):
        text(d, (x, y + i * lh), ln, fnt, fill)
    return len(shown)


# ---------------------------------------------------------------- UI
def pixel_box(d, x0, y0, x1, y1, fill=P["ink"], border=P["white"], inner=P["gray"]):
    if x1 - x0 < 8 or y1 - y0 < 8:
        return
    d.rectangle((x0 + 1, y0, x1 - 1, y1), fill=border)
    d.rectangle((x0, y0 + 1, x1, y1 - 1), fill=border)
    d.rectangle((x0 + 2, y0 + 2, x1 - 2, y1 - 2), fill=inner)
    d.rectangle((x0 + 3, y0 + 3, x1 - 3, y1 - 3), fill=fill)


def arrow_blink(d, x, y, t):
    if int(t * 3) % 2 == 0:
        d.polygon([(x - 4, y), (x + 4, y), (x, y + 4)], fill=P["white"])


def header(d, num, title):
    d.rectangle((0, 0, W, 27), fill=P["ink"])
    d.line((0, 28, W, 28), fill=P["dgray"])
    d.line((0, 29, W, 29), fill=P["ink"])
    f = font(11)
    tw = int(f.getlength(num))
    d.rectangle((8, 7, 8 + tw + 10, 21), fill=P["pink2"])
    d.rectangle((9, 6, 8 + tw + 9, 22), fill=P["pink2"])
    text(d, (13, 8), num, f, P["white"], shadow=None)
    t = title
    fs = font(10, False)
    while fs.getlength(t) > W - tw - 40 and len(t) > 4:
        t = t[:-2]
    if t != title:
        t = t.rstrip() + "…"
    text(d, (8 + tw + 18, 9), t, fs, P["lgray"], shadow=None)


# ---------------------------------------------------------------- ikonalar
def heart(d, cx, cy, r, col=P["red"], hi=P["pink"]):
    r = max(2, int(r))
    d.ellipse((cx - r * 2, cy - r, cx, cy + r), fill=col)
    d.ellipse((cx, cy - r, cx + r * 2, cy + r), fill=col)
    d.polygon([(cx - r * 2, cy + 1), (cx + r * 2, cy + 1), (cx, cy + r * 2 + 1)], fill=col)
    d.rectangle((cx - r - r // 2, cy - r // 2, cx - r - r // 2 + max(1, r // 3), cy - r // 2 + max(1, r // 3)), fill=hi)


def icon(d, name, cx, cy, s=12, t=0.0):
    """s ~ yarim o'lcham. Barcha ikonalar protsedural, anti-aliassiz."""
    s = int(s)
    if s < 6:
        if s >= 2:
            d.rectangle((cx - s, cy - s, cx + s, cy + s), fill=P["yellow"])
        return
    c = P
    if name == "heart":
        heart(d, cx, cy - s // 3, s // 2)
    elif name == "lock":
        d.arc((cx - s // 2, cy - s, cx + s // 2, cy), 180, 360, fill=c["lgray"], width=3)
        d.rectangle((cx - s // 2 - 3, cy - s // 3, cx + s // 2 + 3, cy + s - 2), fill=c["yellow"])
        d.rectangle((cx - s // 2 - 3, cy + s - 4, cx + s // 2 + 3, cy + s - 2), fill=c["orange"])
        d.rectangle((cx - 1, cy + 1, cx + 1, cy + 6), fill=c["ink"])
    elif name == "check":
        d.ellipse((cx - s, cy - s, cx + s, cy + s), fill=c["green"])
        d.line((cx - s // 2, cy, cx - s // 8, cy + s // 2, cx + s // 2 + 1, cy - s // 2), fill=c["white"], width=3)
    elif name == "chat":
        d.rounded_rectangle((cx - s, cy - s + 2, cx + s, cy + s // 2 + 2), 4, fill=c["sky"])
        d.polygon([(cx - s // 2, cy + s // 2), (cx - s // 2 + 7, cy + s // 2), (cx - s // 2, cy + s)], fill=c["sky"])
        for i in (-1, 0, 1):
            k = 1 if int(t * 4 + i) % 3 == 0 else 0
            d.rectangle((cx + i * 6 - 1, cy - 1 - k, cx + i * 6 + 1, cy + 1 - k), fill=c["white"])
    elif name == "shield":
        d.polygon([(cx - s, cy - s), (cx + s, cy - s), (cx + s, cy), (cx, cy + s + 2), (cx - s, cy)], fill=c["blue"])
        d.polygon([(cx - s + 3, cy - s + 3), (cx, cy - s + 3), (cx, cy + s - 2), (cx - s + 3, cy)], fill=c["sky"])
    elif name == "people":
        for dx, col in ((-s // 2, c["pink2"]), (s // 2, c["teal"])):
            d.ellipse((cx + dx - 4, cy - s, cx + dx + 4, cy - s + 8), fill=c["skin"])
            d.rounded_rectangle((cx + dx - 6, cy - s + 9, cx + dx + 6, cy + s), 3, fill=col)
    elif name.startswith("n") and name[1:].isdigit():
        d.ellipse((cx - s, cy - s, cx + s, cy + s), fill=c["pink2"])
        d.ellipse((cx - s + 2, cy - s + 2, cx + s - 2, cy + s - 2), fill=c["pink"])
        text(d, (cx, cy + 1), name[1:], font(int(s * 1.2)), c["white"], anchor="mm")
    elif name == "target":
        for i, col in enumerate((c["red"], c["white"], c["red"], c["white"])):
            r = s - i * (s // 4)
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
        d.line((cx, cy, cx + s, cy - s), fill=c["ink"], width=2)
    elif name == "calendar":
        d.rectangle((cx - s, cy - s + 3, cx + s, cy + s), fill=c["white"])
        d.rectangle((cx - s, cy - s + 3, cx + s, cy - s + 8), fill=c["red"])
        for i in range(3):
            for j in range(3):
                d.rectangle((cx - s + 4 + i * (s * 2 - 6) // 3, cy - s + 11 + j * 5,
                             cx - s + 6 + i * (s * 2 - 6) // 3, cy - s + 12 + j * 5), fill=c["gray"])
        d.rectangle((cx - s // 2, cy - s, cx - s // 2 + 1, cy - s + 5), fill=c["ink"])
        d.rectangle((cx + s // 2, cy - s, cx + s // 2 + 1, cy - s + 5), fill=c["ink"])
    elif name == "clipboard":
        d.rectangle((cx - s + 2, cy - s, cx + s - 2, cy + s), fill=c["orange"])
        d.rectangle((cx - s + 5, cy - s + 4, cx + s - 5, cy + s - 3), fill=c["white"])
        d.rectangle((cx - 4, cy - s - 2, cx + 4, cy - s + 3), fill=c["gray"])
        for j in range(3):
            y = cy - s + 9 + j * 6
            d.rectangle((cx - s + 8, y, cx - s + 10, y + 2), fill=c["green"])
            d.line((cx - s + 13, y + 1, cx + s - 8, y + 1), fill=c["gray"])
    elif name == "pill":
        d.rounded_rectangle((cx - s, cy - s // 2, cx + s, cy + s // 2), s // 2, fill=c["white"])
        d.rounded_rectangle((cx - s, cy - s // 2, cx, cy + s // 2), s // 2, fill=c["red"])
        d.rectangle((cx - 1, cy - s // 2, cx, cy + s // 2), fill=c["red"])
        d.rectangle((cx - s + 3, cy - s // 2 + 2, cx - s + 5, cy - s // 2 + 3), fill=c["pink"])
    elif name == "syringe":
        d.line((cx - s, cy + s, cx + s - 3, cy - s + 3), fill=c["lgray"], width=7)
        d.line((cx - s + 3, cy + s - 3, cx + 2, cy - 2), fill=c["cyan"], width=3)
        d.line((cx - s, cy + s, cx - s - 3, cy + s + 3), fill=c["gray"], width=1)
        d.line((cx + s - 3, cy - s + 3, cx + s + 2, cy - s - 2), fill=c["gray"], width=3)
    elif name == "tube":
        d.rectangle((cx - 4, cy - s, cx + 4, cy + s - 4), fill=c["white"])
        d.ellipse((cx - 4, cy + s - 8, cx + 4, cy + s), fill=c["white"])
        d.rectangle((cx - 3, cy, cx + 3, cy + s - 4), fill=c["red"])
        d.ellipse((cx - 3, cy + s - 7, cx + 3, cy + s - 1), fill=c["red"])
        d.rectangle((cx - 5, cy - s - 2, cx + 5, cy - s + 1), fill=c["blue"])
    elif name == "scale":
        d.rounded_rectangle((cx - s, cy - s // 2, cx + s, cy + s), 3, fill=c["lgray"])
        d.rectangle((cx - s // 2, cy - s // 2 + 3, cx + s // 2, cy + 2), fill=c["ink"])
        text(d, (cx, cy - 1), "kg", font(7), c["lgreen"], shadow=None, anchor="mm")
    elif name == "drop":
        d.polygon([(cx, cy - s), (cx - s // 2 - 2, cy + 1), (cx + s // 2 + 2, cy + 1)], fill=c["brightred"])
        d.ellipse((cx - s // 2 - 2, cy - 3, cx + s // 2 + 2, cy + s), fill=c["brightred"])
        d.rectangle((cx - 3, cy, cx - 2, cy + 3), fill=c["pink"])
    elif name == "warning":
        d.polygon([(cx, cy - s), (cx - s - 1, cy + s - 1), (cx + s + 1, cy + s - 1)], fill=c["yellow"])
        d.rectangle((cx - 1, cy - s // 2 + 1, cx + 1, cy + s // 3), fill=c["ink"])
        d.rectangle((cx - 1, cy + s // 2, cx + 1, cy + s // 2 + 2), fill=c["ink"])
    elif name == "baby":
        d.rounded_rectangle((cx - s, cy - s, cx + s, cy + s), 3, fill=c["ink"])
        d.ellipse((cx - s + 3, cy - s + 3, cx + s - 3, cy + s - 3), fill=c["dgray"])
        d.ellipse((cx - 5, cy - 6, cx + 2, cy + 1), fill=c["lgray"])
        d.ellipse((cx - 3, cy - 1, cx + 6, cy + 7), fill=c["lgray"])
    elif name == "apple":
        d.ellipse((cx - s, cy - s + 3, cx + s, cy + s), fill=c["red"])
        d.line((cx, cy - s + 4, cx + 2, cy - s - 1), fill=c["hair"], width=2)
        d.ellipse((cx + 2, cy - s - 2, cx + 8, cy - s + 2), fill=c["green"])
        d.rectangle((cx - s + 4, cy - s + 8, cx - s + 6, cy - s + 11), fill=c["pink"])
    elif name == "house":
        d.polygon([(cx - s - 2, cy), (cx, cy - s), (cx + s + 2, cy)], fill=c["red"])
        d.rectangle((cx - s + 2, cy, cx + s - 2, cy + s), fill=c["yellow"])
        d.rectangle((cx - 3, cy + 4, cx + 3, cy + s), fill=c["hair"])
    elif name == "hospital":
        d.rectangle((cx - s, cy - s + 2, cx + s, cy + s), fill=c["white"])
        d.rectangle((cx - 2, cy - s + 5, cx + 2, cy + 3), fill=c["red"])
        d.rectangle((cx - 6, cy - 3, cx + 6, cy + 1), fill=c["red"])
        d.rectangle((cx - s, cy + s - 3, cx + s, cy + s), fill=c["gray"])
    elif name == "phone":
        d.rounded_rectangle((cx - s // 2 - 2, cy - s, cx + s // 2 + 2, cy + s), 3, fill=c["ink"])
        d.rectangle((cx - s // 2 + 1, cy - s + 4, cx + s // 2 - 1, cy + s - 6), fill=c["cyan"] if int(t * 4) % 2 else c["sky"])
        d.rectangle((cx - 1, cy + s - 4, cx + 1, cy + s - 3), fill=c["gray"])
    elif name == "eye":
        d.ellipse((cx - s, cy - s // 2, cx + s, cy + s // 2), fill=c["white"])
        d.ellipse((cx - s // 2, cy - s // 2, cx + s // 2, cy + s // 2), fill=c["blue"])
        d.ellipse((cx - 2, cy - 2, cx + 2, cy + 2), fill=c["ink"])
    elif name == "thermo":
        d.rounded_rectangle((cx - 3, cy - s, cx + 3, cy + s - 4), 3, fill=c["white"])
        d.ellipse((cx - 6, cy + s - 10, cx + 6, cy + s + 2), fill=c["brightred"])
        d.rectangle((cx - 1, cy - s // 3, cx + 1, cy + s - 6), fill=c["brightred"])
    elif name == "walk":
        d.ellipse((cx - 2, cy - s, cx + 4, cy - s + 6), fill=c["skin"])
        d.line((cx + 1, cy - s + 6, cx - 1, cy + 2), fill=c["teal"], width=4)
        d.line((cx - 1, cy + 2, cx - 6, cy + s), fill=c["dgray"], width=3)
        d.line((cx - 1, cy + 2, cx + 5, cy + s), fill=c["dgray"], width=3)
        d.line((cx, cy - s + 9, cx + 7, cy - 1), fill=c["skin"], width=2)
        d.line((cx, cy - s + 9, cx - 7, cy - 2), fill=c["skin"], width=2)
    elif name == "moon":
        d.ellipse((cx - s, cy - s, cx + s, cy + s), fill=c["yellow"])
        d.ellipse((cx - s + 6, cy - s - 3, cx + s + 4, cy + s - 5), fill=c["ink"])
    elif name == "mind":
        d.ellipse((cx - s, cy - s + 2, cx + s, cy + s // 2 + 2), fill=c["pink"])
        d.ellipse((cx - s + 4, cy - s + 6, cx + s - 4, cy + s // 2 - 2), fill=c["pink2"])
        d.ellipse((cx - s + 1, cy + s // 2 + 2, cx - s + 6, cy + s // 2 + 7), fill=c["pink"])
        d.ellipse((cx - s - 3, cy + s - 2, cx - s + 1, cy + s + 2), fill=c["pink"])
    elif name == "bag":
        d.arc((cx - s // 2, cy - s, cx + s // 2, cy - 2), 180, 360, fill=c["hair"], width=2)
        d.rounded_rectangle((cx - s, cy - s // 2, cx + s, cy + s), 3, fill=c["purple"])
        d.rectangle((cx - s, cy, cx + s, cy + 2), fill=c["pink2"])
    elif name == "breast":
        heart(d, cx, cy - 2, s // 2, c["pink"], c["white"])
        d.ellipse((cx - 3, cy - 3, cx + 3, cy + 3), fill=c["skin"])
    elif name == "lungs":
        d.ellipse((cx - s, cy - s + 4, cx - 2, cy + s), fill=c["pink"])
        d.ellipse((cx + 2, cy - s + 4, cx + s, cy + s), fill=c["pink"])
        d.rectangle((cx - 1, cy - s, cx + 1, cy), fill=c["lgray"])
    elif name == "leg":
        d.rectangle((cx - 4, cy - s, cx + 4, cy + s // 2), fill=c["skin"])
        d.ellipse((cx - 7, cy - 2, cx + 7, cy + s // 2 + 4), fill=c["brightred"])
        d.rectangle((cx - 4, cy + s // 2, cx + 10, cy + s), fill=c["skin2"])
    elif name == "bolt":
        d.polygon([(cx + 2, cy - s), (cx - s // 2, cy + 2), (cx, cy + 2), (cx - 2, cy + s),
                   (cx + s // 2 + 1, cy - 2), (cx + 1, cy - 2)], fill=c["yellow"])
    elif name == "pain":
        d.ellipse((cx - s, cy - s, cx + s, cy + s), fill=c["orange"])
        d.arc((cx - s // 2, cy - s // 2, cx + s // 2, cy + s // 2), 0, 300, fill=c["ink"], width=2)
        d.arc((cx - 3, cy - 3, cx + 3, cy + 3), 90, 360, fill=c["ink"], width=2)
    elif name == "vomit":
        d.ellipse((cx - s, cy - s, cx + s, cy + s), fill=c["lgreen"])
        d.rectangle((cx - 5, cy - 4, cx - 3, cy - 2), fill=c["ink"])
        d.rectangle((cx + 3, cy - 4, cx + 5, cy - 2), fill=c["ink"])
        d.ellipse((cx - 4, cy + 2, cx + 4, cy + 8), fill=c["ink"])
    elif name == "doc":
        d.polygon([(cx - s + 2, cy - s), (cx + s // 2, cy - s), (cx + s - 2, cy - s // 2),
                   (cx + s - 2, cy + s), (cx - s + 2, cy + s)], fill=c["white"])
        for j in range(4):
            d.line((cx - s + 5, cy - s // 2 + j * 5, cx + s - 6, cy - s // 2 + j * 5), fill=c["gray"])
    elif name == "pen":
        d.line((cx - s, cy + s, cx + s, cy - s), fill=c["yellow"], width=5)
        d.line((cx - s, cy + s, cx - s + 3, cy + s - 3), fill=c["ink"], width=3)
        d.line((cx + s - 3, cy - s + 3, cx + s, cy - s), fill=c["pink"], width=5)
    elif name == "salt":
        d.rounded_rectangle((cx - s // 2, cy - s // 2, cx + s // 2, cy + s), 2, fill=c["white"])
        d.rectangle((cx - s // 2, cy - s // 2 - 4, cx + s // 2, cy - s // 2), fill=c["lgray"])
        text(d, (cx, cy + 4), "I", font(9), c["purple"], shadow=None, anchor="mm")
    elif name == "tape":
        d.rectangle((cx - s, cy - 4, cx + s, cy + 4), fill=c["yellow"])
        for i in range(-s + 2, s, 4):
            d.line((cx + i, cy - 4, cx + i, cy - (1 if i % 8 else -1)), fill=c["ink"])
    elif name == "steth":
        d.arc((cx - s + 2, cy - s, cx + s - 2, cy + s // 2), 0, 180, fill=c["gray"], width=2)
        d.line((cx, cy + s // 2, cx, cy + s - 3), fill=c["gray"], width=2)
        d.ellipse((cx - 5, cy + s - 6, cx + 5, cy + s + 2), fill=c["lgray"])
    elif name == "flask":
        d.rectangle((cx - 3, cy - s, cx + 3, cy - 2), fill=c["white"])
        d.polygon([(cx - 3, cy - 2), (cx + 3, cy - 2), (cx + s, cy + s), (cx - s, cy + s)], fill=c["white"])
        d.polygon([(cx - s // 2, cy + 3), (cx + s // 2, cy + 3), (cx + s - 1, cy + s - 1), (cx - s + 1, cy + s - 1)], fill=c["lgreen"])
    elif name == "fire":
        d.ellipse((cx - s // 2 - 2, cy - 2, cx + s // 2 + 2, cy + s), fill=c["orange"])
        d.polygon([(cx - s // 2 - 2, cy + 3), (cx, cy - s), (cx + s // 2 + 2, cy + 3)], fill=c["orange"])
        d.ellipse((cx - 3, cy + 2, cx + 3, cy + s - 1), fill=c["yellow"])
    elif name == "noentry":
        d.ellipse((cx - s, cy - s, cx + s, cy + s), fill=c["brightred"])
        d.rectangle((cx - s + 4, cy - 2, cx + s - 4, cy + 2), fill=c["white"])
    elif name == "clock":
        d.ellipse((cx - s, cy - s, cx + s, cy + s), fill=c["white"])
        d.ellipse((cx - s, cy - s, cx + s, cy + s), outline=c["ink"], width=2)
        a = t * 2
        d.line((cx, cy, cx + int(math.cos(a) * (s - 4)), cy + int(math.sin(a) * (s - 4))), fill=c["red"], width=2)
        d.line((cx, cy, cx, cy - s // 2), fill=c["ink"], width=2)
    elif name == "list":
        d.rectangle((cx - s, cy - s, cx + s, cy + s), fill=c["white"])
        for j in range(4):
            y = cy - s + 4 + j * 6
            d.rectangle((cx - s + 3, y, cx - s + 5, y + 2), fill=c["pink2"])
            d.line((cx - s + 8, y + 1, cx + s - 3, y + 1), fill=c["gray"])
    elif name == "star":
        pts = []
        for i in range(10):
            r = s if i % 2 == 0 else s * 0.45
            a = -math.pi / 2 + i * math.pi / 5
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
        d.polygon(pts, fill=c["yellow"])
    elif name == "ambulance":
        d.rectangle((cx - s, cy - s // 2, cx + s, cy + s // 2), fill=c["white"])
        d.rectangle((cx - s, cy, cx + s, cy + 2), fill=c["red"])
        d.ellipse((cx - s + 2, cy + s // 2 - 3, cx - s + 8, cy + s // 2 + 3), fill=c["ink"])
        d.ellipse((cx + s - 8, cy + s // 2 - 3, cx + s - 2, cy + s // 2 + 3), fill=c["ink"])
        d.rectangle((cx - 3, cy - s // 2 - 3, cx + 3, cy - s // 2), fill=c["red"] if int(t * 6) % 2 else c["blue"])
    elif name == "handshake":
        d.line((cx - s, cy - 2, cx, cy + 3), fill=c["skin"], width=6)
        d.line((cx + s, cy - 2, cx, cy + 3), fill=c["skin2"], width=6)
        d.rectangle((cx - s - 2, cy - 7, cx - s + 3, cy + 2), fill=c["pink2"])
        d.rectangle((cx + s - 3, cy - 7, cx + s + 2, cy + 2), fill=c["teal"])
    else:
        icon(d, "star", cx, cy, s, t)


# ---------------------------------------------------------------- personajlar
def draw_woman(t, belly=0.6, talk=False, arm_on_belly=True, hijab=False):
    """Homilador ayol (Madina), o'ngga qaragan. RGBA sprayt 64x100, oyoq y=97."""
    im = Image.new("RGBA", (64, 100), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x, y = 30, 97
    c = P
    d.ellipse((x - 15, y - 2, x + 17, y + 2), fill=(0, 0, 0, 60))
    d.rectangle((x - 6, y - 14, x - 3, y - 2), fill=c["skin2"])
    d.rectangle((x + 2, y - 14, x + 5, y - 2), fill=c["skin"])
    d.rectangle((x - 8, y - 2, x - 2, y), fill=c["hair"])
    d.rectangle((x + 1, y - 2, x + 7, y), fill=c["hair"])
    d.polygon([(x - 9, y - 58), (x + 6, y - 58), (x + 11, y - 13), (x - 13, y - 13)], fill=c["pink"])
    rx, ry = 5 + int(9 * belly), 7 + int(9 * belly)
    bx = x + 3 + int(5 * belly)
    d.ellipse((bx - rx, y - 36 - ry, bx + rx, y - 36 + ry), fill=c["pink"])
    d.polygon([(x - 13, y - 13), (x + 11, y - 13), (x + 10, y - 15), (x - 12, y - 15)], fill=c["pink2"])
    d.rectangle((bx + rx - 3, y - 38, bx + rx - 2, y - 33), fill=c["pink2"]) if belly > 0.2 else None
    d.rectangle((x - 8, y - 56, x - 6, y - 20), fill=c["pink2"])
    # qo'llar
    d.rectangle((x - 11, y - 56, x - 8, y - 46), fill=c["pink2"])
    d.line((x - 10, y - 46, x - 10, y - 32), fill=c["skin2"], width=3)
    if arm_on_belly:
        d.line((x + 2, y - 55, x + 3, y - 44), fill=c["pink2"], width=4)
        d.line((x + 3, y - 44, bx + rx - 4, y - 38), fill=c["skin"], width=3)
    else:
        d.line((x + 3, y - 55, x + 4, y - 32), fill=c["skin"], width=3)
    d.rectangle((x - 2, y - 63, x + 2, y - 58), fill=c["skin2"])
    if hijab:
        d.ellipse((x - 11, y - 83, x + 11, y - 59), fill=c["teal"])
    d.ellipse((x - 9, y - 81, x + 9, y - 62), fill=c["skin"])
    if not hijab:
        d.ellipse((x - 10, y - 84, x + 9, y - 72), fill=c["hair"])
        d.rectangle((x - 11, y - 77, x - 5, y - 50), fill=c["hair"])
        d.rectangle((x - 10, y - 50, x - 6, y - 47), fill=c["hair"])
        d.rectangle((x - 3, y - 78, x + 7, y - 75), fill=c["hair"])
        d.rectangle((x + 8, y - 77, x + 10, y - 73), fill=c["hair"])
        d.rectangle((x - 9, y - 77, x - 7, y - 75), fill=c["pink2"])  # soch qisqich
    blink = (t % 3.7) < 0.12
    if blink:
        d.rectangle((x + 3, y - 71, x + 5, y - 71), fill=c["ink"])
    else:
        d.rectangle((x + 3, y - 72, x + 4, y - 70), fill=c["ink"])
    d.rectangle((x + 1, y - 68, x + 2, y - 67), fill=c["pink"])
    if talk and int(t * 8) % 2 == 0:
        d.rectangle((x + 4, y - 66, x + 6, y - 65), fill=c["red"])
    else:
        d.rectangle((x + 4, y - 66, x + 6, y - 66), fill=c["skin2"])
    return im


def draw_nurse(t, talk=False, board=True):
    """Hamshira (Nodira), o'ngga qaragan holda chiziladi; sahnada aks ettiriladi."""
    im = Image.new("RGBA", (64, 100), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x, y = 30, 97
    c = P
    d.ellipse((x - 15, y - 2, x + 15, y + 2), fill=(0, 0, 0, 60))
    d.rectangle((x - 7, y - 26, x - 2, y - 2), fill=c["teal"])
    d.rectangle((x + 1, y - 26, x + 6, y - 2), fill=c["teal"])
    d.rectangle((x - 8, y - 2, x - 1, y), fill=c["white"])
    d.rectangle((x + 1, y - 2, x + 8, y), fill=c["white"])
    d.polygon([(x - 10, y - 58), (x + 9, y - 58), (x + 11, y - 22), (x - 12, y - 22)], fill=c["white"])
    d.rectangle((x - 1, y - 58, x, y - 22), fill=c["lgray"])
    d.rectangle((x - 9, y - 40, x - 4, y - 36), fill=c["lgray"])
    d.rectangle((x - 12, y - 58, x - 9, y - 30), fill=c["wall2"])
    d.rectangle((x - 12, y - 30, x - 9, y - 27), fill=c["skin2"])
    # stetoskop
    d.line((x - 5, y - 58, x - 3, y - 46), fill=c["gray"], width=1)
    d.line((x + 4, y - 58, x + 2, y - 46), fill=c["gray"], width=1)
    d.ellipse((x - 2, y - 47, x + 2, y - 43), fill=c["lgray"])
    if board:
        d.line((x + 4, y - 55, x + 10, y - 44), fill=c["white"], width=4)
        d.rectangle((x + 9, y - 50, x + 17, y - 38), fill=c["orange"])
        d.rectangle((x + 10, y - 48, x + 16, y - 39), fill=c["white"])
        d.line((x + 11, y - 46, x + 15, y - 46), fill=c["gray"])
        d.line((x + 11, y - 43, x + 15, y - 43), fill=c["gray"])
        d.rectangle((x + 8, y - 45, x + 10, y - 42), fill=c["skin"])
    d.rectangle((x - 2, y - 63, x + 2, y - 58), fill=c["skin2"])
    d.ellipse((x - 9, y - 81, x + 9, y - 62), fill=c["skin"])
    d.ellipse((x - 10, y - 83, x + 9, y - 73), fill=c["hair"])
    d.ellipse((x - 13, y - 79, x - 6, y - 70), fill=c["hair"])
    d.rectangle((x - 9, y - 75, x - 7, y - 66), fill=c["hair"])
    d.rectangle((x - 6, y - 88, x + 6, y - 81), fill=c["white"])
    d.rectangle((x - 1, y - 87, x + 1, y - 82), fill=c["brightred"])
    d.rectangle((x - 3, y - 85, x + 3, y - 84), fill=c["brightred"])
    blink = ((t + 1.3) % 4.1) < 0.12
    if blink:
        d.rectangle((x + 3, y - 71, x + 5, y - 71), fill=c["ink"])
    else:
        d.rectangle((x + 3, y - 72, x + 4, y - 70), fill=c["ink"])
    d.rectangle((x + 1, y - 68, x + 2, y - 67), fill=c["pink"])
    if talk and int(t * 8) % 2 == 0:
        d.rectangle((x + 4, y - 66, x + 6, y - 65), fill=c["red"])
    else:
        d.rectangle((x + 4, y - 66, x + 6, y - 66), fill=c["skin2"])
    return im


def paste_sprite(img, spr, x, y, flip=False):
    """x - markaz, y - oyoq chizig'i."""
    if flip:
        spr = spr.transpose(Image.FLIP_LEFT_RIGHT)
    img.paste(spr, (x - 32, y - 97), spr)


# ---------------------------------------------------------------- fonlar
def stars_bg(t, seed=3):
    arr = dither_gradient(P["ink"], P["navy"]).copy()
    rnd = random.Random(seed)
    for _ in range(90):
        x, y = rnd.randrange(W), rnd.randrange(H)
        ph = rnd.random() * 6.28
        sp = 1 + rnd.random() * 2
        b = math.sin(t * sp + ph)
        if b > 0.2:
            arr[y, x] = P["white"] if b > 0.8 else P["lgray"]
            if b > 0.93 and 1 <= x < W - 1 and 1 <= y < H - 1:
                arr[y, x - 1] = arr[y, x + 1] = arr[y - 1, x] = arr[y + 1, x] = P["gray"]
    return arr


_room_cache = {}


def room_bg(t, floor_y=300, top=30, bottom=332, key="room"):
    if key not in _room_cache:
        im = Image.new("RGB", (W, H), P["ink"])
        d = ImageDraw.Draw(im)
        wall = dither_gradient(P["wall"], P["wall2"], h=floor_y - top - 60, w=W)
        im.paste(Image.fromarray(wall), (0, top))
        d.rectangle((0, floor_y - 62, W, floor_y - 40), fill=P["wall2"])
        d.rectangle((0, floor_y - 40, W, floor_y - 1), fill=P["lgray"])
        d.line((0, floor_y - 41, W, floor_y - 41), fill=P["gray"])
        for i in range(0, W, 24):
            d.line((i, floor_y - 40, i, floor_y - 1), fill=P["wall2"])
        for r, yy in enumerate(range(floor_y, bottom, 8)):
            for i in range(-8, W, 16):
                xx = i + (8 if r % 2 else 0)
                d.rectangle((xx, yy, xx + 7, yy + 7), fill=P["gray"])
                d.rectangle((xx + 8, yy, xx + 15, yy + 7), fill=P["dgray"])
        # deraza
        d.rectangle((136, 52, 224, 140), fill=P["white"])
        d.rectangle((140, 56, 220, 136), fill=P["sky"])
        # plakat
        d.rectangle((28, 70, 86, 140), fill=P["white"])
        d.rectangle((30, 72, 84, 138), fill=P["pink"])
        heart(d, 57, 92, 7, P["red"], P["white"])
        for j in range(4):
            d.line((36, 116 + j * 5, 78, 116 + j * 5), fill=P["pink2"])
        # o'simlik
        d.rectangle((300, floor_y - 22, 322, floor_y - 2), fill=P["orange"])
        d.rectangle((298, floor_y - 26, 324, floor_y - 22), fill=P["red"])
        for a, (dx, dy) in enumerate(((-10, -46), (0, -56), (10, -46), (-6, -36), (8, -38))):
            d.ellipse((311 + dx - 6, floor_y + dy - 6, 311 + dx + 6, floor_y + dy + 8), fill=P["green"] if a % 2 else P["teal"])
        # soat
        d.ellipse((262, 60, 290, 88), fill=P["white"])
        d.ellipse((262, 60, 290, 88), outline=P["dgray"], width=2)
        d.rectangle((0, bottom, W, bottom + 2), fill=P["dgray"])
        _room_cache[key] = im
    im = _room_cache[key].copy()
    d = ImageDraw.Draw(im)
    # bulutlar
    for k, (cy, sp, w_) in enumerate(((76, 6, 26), (104, 4, 34), (122, 8, 18))):
        cx = 140 + int((t * sp + k * 37) % 120) - 20
        for dx in range(0, w_, 6):
            xx = cx + dx
            if 140 <= xx <= 214:
                d.rectangle((xx, cy - (3 if dx % 12 else 6), min(xx + 6, 220), cy + 3), fill=P["white"])
    d.rectangle((178, 56, 181, 136), fill=P["white"])
    d.rectangle((140, 94, 220, 97), fill=P["white"])
    # soat millari
    a = t * 0.8
    d.line((276, 74, 276 + int(math.cos(a) * 10), 74 + int(math.sin(a) * 10)), fill=P["red"], width=1)
    d.line((276, 74, 276, 66), fill=P["ink"], width=2)
    return im


# ---------------------------------------------------------------- sahnalar
CPS = 38       # yozish tezligi (belgi/soniya)
READ = 15.0    # o'qish tezligi (belgi/soniya)


def read_time(s):
    return len(s) / READ


class Scene:
    dur = 3.0

    def draw(self, img, t):
        raise NotImplementedError


class Intro(Scene):
    def __init__(self, chapter, num, title, sub=None):
        self.chapter, self.num, self.title, self.sub = chapter, num, title, sub
        self.dur = 5.5

    def draw(self, img, t):
        img.paste(Image.fromarray(stars_bg(t)))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        # yer chizig'i
        d.rectangle((0, 470, W, H), fill=P["purple"])
        for i in range(0, W, 4):
            d.point((i + (2 if (i // 4) % 2 else 0), 470), fill=P["pink2"])
        arr = dither_gradient(P["purple"], P["ink"], h=170, w=W)
        img.paste(Image.fromarray(arr), (0, 471))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        text(d, (W // 2, 70), self.chapter, font(11), P["pink"], anchor="mm")
        # katta raqam
        k = ease_back(t / 0.7)
        y = step(200 - (1 - k) * 160)
        f = font(64)
        text_outline(d, (W // 2 + 3, y + 3), self.num, f, P["pink2"], P["ink"], anchor="mm")
        text_outline(d, (W // 2, y), self.num, f, P["white"], P["ink"], anchor="mm")
        lines = wrap(self.title, font(17), W - 50)
        n = int(max(0, t - 0.6) * CPS)
        for i, ln in enumerate(typed_lines(lines, n)):
            text_outline(d, (W // 2, 270 + i * 24), ln, font(17), P["yellow"], anchor="mm")
        if self.sub:
            text(d, (W // 2, 270 + len(lines) * 24 + 14), self.sub, font(10, False), P["lgray"], anchor="mm")
        # personajlar yurib kelishadi
        kx = ease_out((t - 0.3) / 1.6)
        wx = step(-40 + kx * 150)
        nx = step(W + 40 - kx * 150)
        bob = 0 if kx >= 1 else (int(t * 8) % 2)
        paste_sprite(img, draw_woman(t), wx, 468 - bob)
        paste_sprite(img, draw_nurse(t), nx, 468 - bob, flip=True)
        if t > 2.0:
            d = ImageDraw.Draw(img)
            pulse = 1 + (1 if (t * 2) % 1 < 0.2 else 0)
            hy = step(380 - ease_out((t - 2.0) / 0.5) * 10)
            heart(d, W // 2, hy, 5 + pulse, P["red"], P["pink"])
            for i in range(6):
                a = i * 1.047 + t
                rr = 18 + (t * 10) % 8
                d.point((W // 2 + int(math.cos(a) * rr), hy + 4 + int(math.sin(a) * rr)), fill=P["yellow"])


class Talk(Scene):
    """Klinika xonasi + RPG matn oynasi. lines: [(speaker, text)], speaker 'n' yoki 'o'."""

    NAMES = {"n": ("Hamshira Nodira", P["cyan"]), "o": ("Madina", P["pink"])}

    def __init__(self, num, title, lines, belly=0.6):
        self.num, self.title, self.lines, self.belly = num, title, lines, belly
        self.times = []
        acc = 0.4
        for sp, s in lines:
            dur = len(s) / CPS + read_time(s) * 0.55 + 1.2
            self.times.append((acc, dur))
            acc += dur
        self.dur = acc + 0.4

    def draw(self, img, t):
        img.paste(room_bg(t, floor_y=380, bottom=412, key="tall"))
        idx = 0
        for i, (st, du) in enumerate(self.times):
            if t >= st:
                idx = i
        sp, s = self.lines[idx]
        st, du = self.times[idx]
        lt = t - st
        typing = lt * CPS < len(s)
        paste_sprite(img, draw_woman(t, self.belly, talk=(sp == "o" and typing)), 115, 384)
        paste_sprite(img, draw_nurse(t, talk=(sp == "n" and typing)), 245, 384, flip=True)
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        bx = 115 if sp == "o" else 245
        by = 270 + (int(t * 4) % 2)
        d.polygon([(bx - 5, by), (bx + 5, by), (bx, by + 6)], fill=P["yellow"])
        pixel_box(d, 10, 432, W - 10, 628)
        name, col = self.NAMES[sp]
        nf = font(13)
        d.rectangle((22, 423, 22 + int(nf.getlength(name)) + 14, 442), fill=col)
        text(d, (29, 425), name, nf, P["ink"], shadow=None)
        lines = wrap(s, font(16), W - 56)
        draw_lines(d, 26, 456, lines, font(16), P["white"], 25, int(lt * CPS))
        if not typing:
            arrow_blink(d, W - 30, 610, t)


class Definition(Scene):
    def __init__(self, num, title, term, body, ico="heart", color="yellow"):
        self.num, self.title, self.term, self.body, self.ico = num, title, term, body, ico
        self.color = P[color]
        self.dur = 1.0 + len(body) / CPS + read_time(body) * 0.7 + 1.5

    def draw(self, img, t):
        img.paste(Image.fromarray(dither_gradient(P["navy"], P["ink"])))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        cx, cy = W // 2, 118
        for i in range(12):
            a = i * math.pi / 6 + t * 0.4
            for r in range(52, 84, 3):
                if (r // 3 + i) % 2 == 0:
                    d.point((cx + int(math.cos(a) * r), cy + int(math.sin(a) * r)), fill=P["blue"])
        k = ease_back(t / 0.6)
        s = max(1, int(28 * k))
        bob = int(math.sin(t * 3) * 2)
        d.ellipse((cx - 48, cy - 48 + bob, cx + 48, cy + 48 + bob), fill=P["dgray"])
        d.ellipse((cx - 44, cy - 44 + bob, cx + 44, cy + 44 + bob), fill=P["navy"])
        icon(d, self.ico, cx, cy + bob, s, t)
        tl = wrap(self.term, font(21), W - 40)
        for i, ln in enumerate(tl):
            text_outline(d, (W // 2, 196 + i * 28), ln, font(21), self.color, anchor="mm")
        y0 = 214 + len(tl) * 28
        lines = wrap(self.body, font(16), W - 56)
        y1 = min(H - 8, y0 + len(lines) * 25 + 34)
        pixel_box(d, 12, y0, W - 12, y1)
        draw_lines(d, 28, y0 + 18, lines, font(16), P["white"], 25, int(max(0, t - 0.7) * CPS))
        if (t - 0.7) * CPS > len(self.body):
            arrow_blink(d, W - 32, y1 - 16, t)
        if H - y1 > 105:
            fy = H - 14
            d.rectangle((0, fy, W, H), fill=P["purple"])
            for i in range(0, W, 4):
                d.point((i + (2 if (i // 4) % 2 else 0), fy), fill=P["pink2"])
            paste_sprite(img, draw_woman(t, 0.6), 70, fy + 2)
            paste_sprite(img, draw_nurse(t), 290, fy + 2, flip=True)


class ListScene(Scene):
    """items: [(icon, bold, text)]"""

    def __init__(self, num, title, heading, items, ico="list"):
        self.num, self.title, self.heading, self.items, self.ico = num, title, heading, items, ico
        n = len(items)
        big = n <= 5
        self.fs = font(14 if big else 12)
        self.fb = self.fs
        self.lh = 19 if big else 15
        self.starts = []
        acc = 0.8
        for ic, b, s in items:
            self.starts.append(acc)
            full = (b + " " + s).strip()
            acc += max(1.4, len(full) / CPS + read_time(full) * 0.75)
        self.dur = acc + 1.6
        self.layout = []
        for ic, b, s in items:
            full = (b + (": " if b and s else "") + s)
            self.layout.append(wrap(full, self.fs, W - 84))

    def draw(self, img, t):
        img.paste(Image.fromarray(dither_gradient(P["ink"], P["navy"])))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        # sarlavha lentasi
        k = ease_out(t / 0.5)
        hw = int((W - 20) * k)
        d.rectangle((10, 40, 10 + hw, 72), fill=P["pink2"])
        d.rectangle((10, 70, 10 + hw, 72), fill=P["purple"])
        if k > 0.6:
            icon(d, self.ico, 30, 56, 10, t)
            hl = wrap(self.heading, font(14), W - 70)
            for i, ln in enumerate(hl[:2]):
                text(d, (48, 49 + i * 16 - (8 if len(hl) > 1 else 0)), ln, font(14), P["white"])
        y = 84
        total_h = sum(max(40 if self.lh > 15 else 36, len(ls) * self.lh + 14) + 6 for ls in self.layout)
        gap = 6 if total_h <= 640 - 84 - 10 else 4
        for i, ((ic, b, s), ls) in enumerate(zip(self.items, self.layout)):
            ch = max(40 if self.lh > 15 else 36, len(ls) * self.lh + 14)
            st = self.starts[i]
            if t >= st:
                lt = t - st
                kx = ease_back(lt / 0.35)
                off = step((1 - kx) * 120, 2)
                active = (i == len(self.starts) - 1 or t < self.starts[i + 1]) and t < self.dur - 1.2
                pixel_box(d, 10 + off, y, W - 10 + off, y + ch,
                          fill=P["dgray"] if active else P["ink"],
                          border=P["yellow"] if active else P["gray"], inner=P["ink"])
                bob = int(math.sin(t * 5) * 1) if active else 0
                icon(d, ic, 32 + off, y + ch // 2 + bob, 11, t)
                n = int(lt * CPS)
                shown = typed_lines(ls, n)
                bl = len(b)
                for j, ln in enumerate(shown):
                    yy = y + 7 + j * self.lh
                    if j == 0 and bl:
                        bpart = ln[:bl + 1]
                        text(d, (56 + off, yy), bpart, self.fb, P["yellow"])
                        text(d, (56 + off + int(self.fb.getlength(bpart)), yy), ln[bl + 1:], self.fs, P["white"])
                    else:
                        text(d, (56 + off, yy), ln, self.fs, P["white"])
            y += ch + gap


class Timeline(Scene):
    """1.3: 8 ta kontakt. Ayol yuradi, qorni kattalashadi."""

    def __init__(self, num, title, stops, note):
        self.num, self.title, self.stops, self.note = num, title, stops, note
        self.per = 1.6
        self.dur = 0.8 + len(stops) * self.per + len(note) / CPS + read_time(note) * 0.6 + 1.5

    def draw(self, img, t):
        img.paste(room_bg(t))
        lt = t - 0.8
        cur = max(0, min(len(self.stops) - 1, int(lt // self.per))) if lt >= 0 else -1
        week = self.stops[max(cur, 0)][0]
        belly = min(1.0, 0.1 + week / 40 * 0.9) if cur >= 0 else 0.05
        walking = lt >= 0 and (lt % self.per) < 0.5 and cur < len(self.stops)
        bob = int(t * 8) % 2 if walking else 0
        paste_sprite(img, draw_woman(t, belly), 150, 304 - bob)
        paste_sprite(img, draw_nurse(t, board=True), 250, 304, flip=True)
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        # hafta hisoblagichi
        pixel_box(d, 14, 40, 124, 78, fill=P["ink"], border=P["pink"], inner=P["pink2"])
        text(d, (24, 46), "HAFTA", font(9), P["pink"])
        text(d, (24, 56), str(week) if cur >= 0 else "0", font(16), P["white"])
        text(d, (78, 46), "KONTAKT", font(8), P["lgray"])
        text(d, (88, 56), str(cur + 1) if cur >= 0 else "-", font(16), P["yellow"])
        # yo'l: 2 qator x 4
        img2 = Image.fromarray(dither_gradient(P["ink"], P["purple"], h=H - 336, w=W))
        img.paste(img2, (0, 336))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        text(d, (W // 2, 350), "JSST: kamida 8 ta kontakt", font(13), P["yellow"], anchor="mm")
        pts = []
        for i in range(8):
            row = i // 4
            col = i % 4 if row == 0 else 3 - i % 4
            pts.append((45 + col * 90, 400 + row * 80))
        for i in range(7):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]
            nseg = 14
            for k in range(nseg):
                if k % 2 == 0:
                    a, b = k / nseg, (k + 1) / nseg
                    col = P["lgreen"] if i < cur else P["gray"]
                    d.line((x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b), fill=col, width=2)
        for i, (x, y) in enumerate(pts):
            done = i <= cur
            r = 13
            if i == cur and (lt % self.per) < 0.3:
                r = 16
            d.ellipse((x - r, y - r, x + r, y + r), fill=P["pink2"] if done else P["dgray"])
            d.ellipse((x - r + 2, y - r + 2, x + r - 2, y + r - 2), fill=P["pink"] if done else P["ink"])
            text(d, (x, y + 1), str(i + 1), font(12), P["white"] if done else P["gray"], anchor="mm")
            lab = self.stops[i][1]
            text(d, (x, y + 24), lab, font(9, False), P["white"] if done else P["gray"], anchor="mm")
        if cur >= 0:
            x, y = pts[cur]
            hy = y - 26 - (int(t * 4) % 2)
            heart(d, x, hy, 3, P["red"], P["pink"])
        nt = t - (0.8 + len(self.stops) * self.per)
        if nt > 0:
            pixel_box(d, 14, 556, W - 14, 630)
            lines = wrap(self.note, font(12), W - 56)
            draw_lines(d, 28, 568, lines, font(12), P["white"], 16, int(nt * CPS))


class Negele(Scene):
    def __init__(self, num, title):
        self.num, self.title = num, title
        self.dur = 13.0
        self.ev = {"c1": 0.0, "a1": 1.8, "c2": 2.4, "a2": 4.0, "c3": 4.6, "sp": 5.4, "box": 6.2}

    def cal(self, d, cx, cy, day, month, hi, k):
        s = int(44 * k)
        if s < 4:
            return
        d.rectangle((cx - s + 3, cy - s + 3, cx + s + 3, cy + s + 3), fill=P["ink"])
        d.rectangle((cx - s, cy - s, cx + s, cy + s), fill=P["white"])
        d.rectangle((cx - s, cy - s, cx + s, cy - s + 18), fill=hi)
        if k > 0.9:
            text(d, (cx, cy - s + 9), month, font(10), P["white"], shadow=None, anchor="mm")
            text(d, (cx, cy + 10), day, font(34), P["ink"], shadow=None, anchor="mm")
        d.rectangle((cx - s // 2, cy - s - 4, cx - s // 2 + 2, cy - s + 4), fill=P["dgray"])
        d.rectangle((cx + s // 2, cy - s - 4, cx + s // 2 + 2, cy - s + 4), fill=P["dgray"])

    def draw(self, img, t):
        img.paste(Image.fromarray(dither_gradient(P["navy"], P["ink"])))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        text_outline(d, (W // 2, 52), "NEGELE QOIDASI", font(18), P["yellow"], anchor="mm")
        text(d, (W // 2, 74), "Taxminiy tug‘ruq sanasini hisoblash", font(11, False), P["lgray"], anchor="mm")
        # 1-qadam
        self.cal(d, 90, 150, "10", "MART", P["red"], ease_back((t - self.ev["c1"]) / 0.5))
        if t > self.ev["c1"] + 0.6:
            text(d, (90, 208), "OHK", font(12), P["pink"], anchor="mm")
            text(d, (90, 222), "(oxirgi hayzning", font(9, False), P["lgray"], anchor="mm")
            text(d, (90, 233), "1-kuni)", font(9, False), P["lgray"], anchor="mm")
        if t > self.ev["a1"]:
            k = ease_out((t - self.ev["a1"]) / 0.4)
            ax = step(150 + k * 50)
            d.line((150, 150, ax, 150), fill=P["lgreen"], width=3)
            if k >= 1:
                d.polygon([(200, 143), (210, 150), (200, 157)], fill=P["lgreen"])
            text(d, (180, 134), "+7 kun", font(12), P["lgreen"], anchor="mm")
        self.cal(d, 270, 150, "17", "MART", P["orange"], ease_back((t - self.ev["c2"]) / 0.5))
        if t > self.ev["a2"]:
            k = ease_out((t - self.ev["a2"]) / 0.4)
            ay = step(200 + k * 70)
            d.line((270, 200, 270, ay), fill=P["cyan"], width=3)
            if k >= 1:
                d.polygon([(263, 268), (277, 268), (270, 278)], fill=P["cyan"])
            text(d, (230, 236), "−3 oy", font(12), P["cyan"], anchor="mm")
            text(d, (318, 236), "(+9 oy)", font(9, False), P["lgray"], anchor="mm")
        self.cal(d, 270, 330, "17", "DEKABR", P["green"], ease_back((t - self.ev["c3"]) / 0.5))
        if t > self.ev["sp"]:
            k = ease_out((t - self.ev["sp"]) / 0.4)
            for i in range(8):
                a = i * math.pi / 4 + t
                r = 56 + int(math.sin(t * 6) * 2)
                d.rectangle((270 + int(math.cos(a) * r) - 1, 330 + int(math.sin(a) * r) - 1,
                             270 + int(math.cos(a) * r) + 1, 330 + int(math.sin(a) * r) + 1), fill=P["yellow"])
            paste_sprite(img, draw_woman(t, 0.9), 96, 384)
            d = ImageDraw.Draw(img)
            d.fontmode = "1"
            heart(d, 140, 300 - int(t * 3) % 3, 3)
        if t > self.ev["box"]:
            pixel_box(d, 14, 410, W - 14, 626)
            body = ("Formula: OHK + 7 kun va −3 oy.\n"
                    "Misol: 10-mart → 17-dekabr.\n"
                    "Hayz tartibsiz yoki OHK noaniq bo‘lsa, muddat birinchi trimestr UTT si bilan aniqlanadi.")
            lines = wrap(body, font(13), W - 56)
            draw_lines(d, 28, 428, lines, font(13), P["white"], 21, int((t - self.ev["box"]) * CPS))


class Gauge(Scene):
    """mode='bp' — arterial bosim, mode='ecg' — homila yurak urishi, mode='case' — vaziyatli masala."""

    def __init__(self, num, title, mode, body):
        self.num, self.title, self.mode, self.body = num, title, mode, body
        self.dur = 3.0 + len(body) / CPS + read_time(body) * 0.6 + 1.2

    def monitor(self, d, t, sys_t, dia_t, x0=40, y0=60):
        d.rounded_rectangle((x0, y0, x0 + 170, y0 + 150), 6, fill=P["lgray"])
        d.rectangle((x0 + 10, y0 + 10, x0 + 160, y0 + 110), fill=P["ink"])
        k = ease_out(t / 1.6)
        sv, dv = int(sys_t * k), int(dia_t * k)
        high = sys_t >= 140 or dia_t >= 90
        col = P["brightred"] if high and k >= 1 and int(t * 3) % 2 == 0 else (P["lgreen"] if not high else P["orange"])
        text(d, (x0 + 18, y0 + 16), "SYS", font(9), P["lgray"], shadow=None)
        text(d, (x0 + 18, y0 + 62), "DIA", font(9), P["lgray"], shadow=None)
        text(d, (x0 + 150, y0 + 16), str(sv), font(34), col, shadow=None, anchor="ra")
        text(d, (x0 + 150, y0 + 62), str(dv), font(34), col, shadow=None, anchor="ra")
        text(d, (x0 + 50, y0 + 96), "mm sim. ust.", font(8, False), P["gray"], shadow=None)
        for i, cc in enumerate((P["green"], P["yellow"], P["red"])):
            d.ellipse((x0 + 20 + i * 18, y0 + 122, x0 + 32 + i * 18, y0 + 134), fill=cc)
        # manjet
        d.line((x0 + 170, y0 + 80, x0 + 220, y0 + 120), fill=P["gray"], width=3)
        d.rounded_rectangle((x0 + 205, y0 + 110, x0 + 290, y0 + 160), 6, fill=P["blue"])
        d.rectangle((x0 + 215, y0 + 120, x0 + 280, y0 + 124), fill=P["sky"])
        return high and k >= 1

    def ecg(self, d, t, bpm, x0=14, y0=70, w=W - 28, h=120):
        d.rectangle((x0, y0, x0 + w, y0 + h), fill=P["ink"])
        for gx in range(x0, x0 + w, 10):
            d.line((gx, y0, gx, y0 + h), fill=(30, 50, 40))
        for gy in range(y0, y0 + h, 10):
            d.line((x0, gy, x0 + w, gy), fill=(30, 50, 40))
        base = y0 + h // 2 + 10
        period = 60.0 / bpm
        prev = None
        head = int((t * 90) % w)
        for x in range(w):
            tt = (x - head) / 90.0 + t
            ph = (tt % period) / period
            v = 0
            if 0.10 < ph < 0.16:
                v = 6
            elif 0.30 < ph < 0.33:
                v = -8
            elif 0.33 < ph < 0.37:
                v = 40
            elif 0.37 < ph < 0.40:
                v = -14
            elif 0.55 < ph < 0.65:
                v = 7
            y = base - v
            dist = (head - x) % w
            if dist < 8:
                continue
            col = P["lgreen"] if dist < w * 0.7 else P["green"]
            if prev:
                d.line((x0 + x - 1, prev, x0 + x, y), fill=col)
            prev = y
        beat = ((t % period) / period) < 0.15
        heart(d, x0 + w - 24, y0 + 16, 4 + (1 if beat else 0))
        text(d, (x0 + w - 40, y0 + 12), str(bpm), font(14), P["lgreen"], shadow=None, anchor="ra")

    def draw(self, img, t):
        img.paste(Image.fromarray(dither_gradient(P["navy"], P["ink"])))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        if self.mode in ("bp", "case"):
            if self.mode == "bp":
                sw = getattr(self, "switch", 4.5)
                phase = 0 if t < sw else 1
                s_, d_ = (120, 80) if phase == 0 else (150, 100)
                self.monitor(d, t if phase == 0 else t - sw, s_, d_)
                label = "Me’yor" if phase == 0 else "≥ 140/90 — YUQORI!"
            else:
                self.monitor(d, t, 150, 100)
                label = "30 hafta · 150/100"
            col = P["lgreen"] if label == "Me’yor" else P["brightred"]
            text_outline(d, (W // 2, 238), label, font(16), col, anchor="mm")
            y0 = 262
        else:
            bpm = 140 + int(math.sin(t * 0.5) * 8)
            self.ecg(d, t, bpm)
            # 110-160 shkala
            d.rectangle((30, 214, W - 30, 226), fill=P["dgray"])
            lo, hi = 90, 180
            x110 = 30 + (110 - lo) * (W - 60) // (hi - lo)
            x160 = 30 + (160 - lo) * (W - 60) // (hi - lo)
            d.rectangle((x110, 214, x160, 226), fill=P["green"])
            mx = 30 + (bpm - lo) * (W - 60) // (hi - lo)
            d.polygon([(mx - 5, 206), (mx + 5, 206), (mx, 213)], fill=P["yellow"])
            text(d, (x110, 236), "110", font(10), P["lgray"], anchor="mm")
            text(d, (x160, 236), "160", font(10), P["lgray"], anchor="mm")
            text(d, (W // 2, 252), "zarba / daqiqa", font(9, False), P["gray"], anchor="mm")
            y0 = 266
        lines = wrap(self.body, font(15), W - 52)
        y1 = min(H - 8, y0 + len(lines) * 23 + 34)
        pixel_box(d, 12, y0, W - 12, y1)
        n = int(max(0, t - 1.0) * CPS)
        draw_lines(d, 26, y0 + 17, lines, font(15), P["white"], 23, n)
        if n > len(self.body):
            arrow_blink(d, W - 32, y1 - 16, t)
        if H - y1 > 105:
            fy = H - 14
            d.rectangle((0, fy, W, H), fill=P["purple"])
            for i in range(0, W, 4):
                d.point((i + (2 if (i // 4) % 2 else 0), fy), fill=P["pink2"])
            paste_sprite(img, draw_woman(t, 0.75, talk=self.mode == "case"), 70, fy + 2)
            paste_sprite(img, draw_nurse(t), 290, fy + 2, flip=True)


class Danger(Scene):
    def __init__(self, num, title, items, heading="Kutmasdan murojaat qiling!", say=None):
        self.num, self.title, self.items = num, title, items
        self.heading = heading
        self.say = say or "Quyidagi xavf belgilari paydo bo‘lsa, kutmasdan murojaat qiling!"
        self.per = 1.25
        self.dur = 1.0 + len(items) * self.per + 2.5

    def draw(self, img, t):
        img.paste(Image.fromarray(dither_gradient(P["ink"], (60, 20, 40))))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        flash = int(t * 3) % 2 == 0
        d.rectangle((10, 38, W - 10, 70), fill=P["brightred"] if flash else P["red"])
        icon(d, "warning", 30, 54, 10)
        text(d, (48, 46), self.heading, font(14), P["white"])
        cols, cw, chh = 2, (W - 30) // 2, 86
        for i, (ic, lab) in enumerate(self.items):
            st = self.starts[i] if hasattr(self, 'starts') else 1.0 + i * self.per
            if t < st:
                continue
            k = ease_back((t - st) / 0.3)
            r, c = i // cols, i % cols
            x = 10 + c * (cw + 10)
            y = 80 + r * (chh + 1)
            if i == len(self.items) - 1 and len(self.items) % 2:
                x = 10 + (W - 20 - cw) // 2
            s = max(0.1, k)
            hw, hh = int(cw / 2 * s), int((chh - 4) / 2 * s)
            cx, cy = x + cw // 2, y + chh // 2
            last = (i == len(self.items) - 1 or t < (self.starts[i + 1] if hasattr(self, 'starts') else st + self.per))
            pixel_box(d, cx - hw, cy - hh, cx + hw, cy + hh, fill=P["ink"],
                      border=P["yellow"] if last else P["brightred"], inner=P["red"])
            if k > 0.8:
                icon(d, ic, x + 22, cy, 11, t)
                ls = wrap(lab, font(12), cw - 50)
                for j, ln in enumerate(ls[:4]):
                    text(d, (x + 40, cy - len(ls[:4]) * 8 + j * 15), ln, font(12), P["white"])


class Ambulance(Scene):
    def __init__(self, num, title, steps):
        self.num, self.title, self.steps = num, title, steps
        self.starts = []
        acc = 1.0
        for s in steps:
            self.starts.append(acc)
            acc += max(1.6, len(s) / CPS + read_time(s) * 0.7)
        self.dur = acc + 1.8

    def draw(self, img, t):
        sky = dither_gradient(P["sky"], P["cyan"], h=250, w=W)
        img.paste(Image.fromarray(sky), (0, 30))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        # binolar (parallaks)
        off = int(t * 20)
        for i in range(-1, 9):
            bx = i * 52 - off % 52
            h = 60 + ((i + off // 52) * 37) % 70
            d.rectangle((bx, 230 - h, bx + 44, 230), fill=P["lgray"])
            for wy in range(230 - h + 8, 226, 12):
                for wx in (bx + 8, bx + 20, bx + 32):
                    d.rectangle((wx, wy, wx + 4, wy + 5), fill=P["wall"] if (wx + wy) % 3 else P["yellow"])
        d.rectangle((0, 230, W, 300), fill=P["dgray"])
        d.rectangle((0, 230, W, 233), fill=P["gray"])
        roff = int(t * 160)
        for i in range(-1, 10):
            x = i * 44 - roff % 44
            d.rectangle((x, 264, x + 22, 267), fill=P["yellow"])
        d.rectangle((0, 296, W, 300), fill=P["gray"])
        # shifoxona oxirida
        fin = self.dur - 2.2
        if t > fin - 1.5:
            hx = step(W + 10 - ease_out((t - fin + 1.5) / 1.5) * 150)
            d.rectangle((hx, 110, hx + 140, 230), fill=P["white"])
            d.rectangle((hx, 110, hx + 140, 124), fill=P["red"])
            text(d, (hx + 70, 117), "SHIFOXONA", font(9), P["white"], shadow=None, anchor="mm")
            d.rectangle((hx + 62, 132, hx + 78, 168), fill=P["red"])
            d.rectangle((hx + 52, 142, hx + 88, 158), fill=P["red"])
            d.rectangle((hx + 56, 190, hx + 84, 230), fill=P["sky"])
        # tez yordam mashinasi
        ax = step(min(150, -80 + t * 120)) if t < fin else step(150 + (t - fin) * 0)
        ay = 270 + (int(t * 10) % 2)
        d.rectangle((ax - 46, ay - 44, ax + 26, ay - 4), fill=P["white"])
        d.polygon([(ax + 26, ay - 34), (ax + 42, ay - 34), (ax + 52, ay - 18), (ax + 52, ay - 4), (ax + 26, ay - 4)], fill=P["white"])
        d.polygon([(ax + 29, ay - 31), (ax + 41, ay - 31), (ax + 48, ay - 19), (ax + 29, ay - 19)], fill=P["sky"])
        d.rectangle((ax - 46, ay - 22, ax + 52, ay - 17), fill=P["brightred"])
        d.rectangle((ax - 18, ay - 40, ax - 12, ay - 26), fill=P["brightred"])
        d.rectangle((ax - 22, ay - 36, ax - 8, ay - 30), fill=P["brightred"])
        fl = int(t * 8) % 2
        d.rectangle((ax - 6, ay - 49, ax + 2, ay - 44), fill=P["brightred"] if fl else P["blue"])
        d.rectangle((ax + 4, ay - 49, ax + 12, ay - 44), fill=P["blue"] if fl else P["brightred"])
        if fl:
            for dx in (-12, 18):
                d.point((ax + dx - 2, ay - 52), fill=P["yellow"])
        for wx in (ax - 30, ax + 34):
            d.ellipse((wx - 8, ay - 10, wx + 8, ay + 6), fill=P["ink"])
            d.ellipse((wx - 4, ay - 6, wx + 4, ay + 2), fill=P["lgray"])
            a = -t * 14
            d.line((wx, ay - 2, wx + int(math.cos(a) * 4), ay - 2 + int(math.sin(a) * 4)), fill=P["ink"])
        header(d, self.num, self.title)
        img.paste(Image.fromarray(dither_gradient(P["ink"], P["navy"], h=H - 300, w=W)), (0, 300))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        text_outline(d, (W // 2, 318), "YO‘NALTIRISH ALGORITMI", font(15), P["yellow"], anchor="mm")
        y = 336
        for i, s in enumerate(self.steps):
            st = self.starts[i]
            if t < st:
                break
            lt = t - st
            active = (i == len(self.steps) - 1 or t < self.starts[i + 1])
            ls = wrap(s, font(13), W - 62)
            hh = len(ls) * 17 + 10
            icon(d, "n%d" % (i + 1), 26, y + hh // 2, 9)
            col = P["white"] if active else P["lgray"]
            draw_lines(d, 44, y + 5, ls, font(13), col, 17, int(lt * CPS))
            y += hh + 2


class Values(Scene):
    """Ko'rsatkichlar paneli. rows: [(icon, label, value, color)]"""

    def __init__(self, num, title, heading, rows, note=None, ico="clipboard"):
        self.num, self.title, self.heading, self.rows, self.note, self.ico = num, title, heading, rows, note, ico
        self.starts = [0.8 + i * 2.2 for i in range(len(rows))]
        self.note_start = self.starts[-1] + 2.4
        self.dur = self.note_start + (len(note) / READ if note else 0) + 1.5

    def draw(self, img, t):
        img.paste(Image.fromarray(dither_gradient(P["ink"], P["navy"])))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        k = ease_out(t / 0.5)
        hw = int((W - 20) * k)
        d.rectangle((10, 40, 10 + hw, 72), fill=P["teal"])
        d.rectangle((10, 70, 10 + hw, 72), fill=P["navy"])
        if k > 0.6:
            icon(d, self.ico, 30, 56, 10, t)
            text(d, (48, 49), self.heading, font(14), P["white"])
        y = 84
        n = len(self.rows)
        rh = min(78, (430 if self.note else 540) // max(n, 1))
        for i, (ic, lab, val, col) in enumerate(self.rows):
            st = self.starts[i]
            if t < st:
                y += rh
                continue
            lt = t - st
            kx = ease_back(lt / 0.35)
            off = step((1 - kx) * 120, 2)
            nxt = self.starts[i + 1] if i + 1 < n else getattr(self, "note_start", 1e9)
            active = t < nxt
            pixel_box(d, 10 + off, y, W - 10 + off, y + rh - 6, fill=P["dgray"] if active else P["ink"],
                      border=P["yellow"] if active else P["gray"], inner=P["ink"])
            icon(d, ic, 32 + off, y + (rh - 6) // 2, 11, t)
            fv = font(20 if len(val) <= 9 else 16)
            vw = int(fv.getlength(val))
            ls = wrap(lab, font(12), W - 90 - vw - 10)
            for j, ln in enumerate(ls[:4]):
                text(d, (56 + off, y + (rh - 6) // 2 - len(ls[:4]) * 8 + j * 16), ln, font(12), P["white"])
            pulse = active and int(t * 3) % 2 == 0
            text_outline(d, (W - 20 + off, y + (rh - 6) // 2), val, fv,
                         P[col] if not pulse else P["white"], anchor="rm")
            y += rh
        if self.note and t > self.note_start:
            lines = wrap(self.note, font(14), W - 52)
            y0 = max(y + 4, H - 20 - len(lines) * 21 - 30)
            pixel_box(d, 12, y0, W - 12, min(H - 6, y0 + len(lines) * 21 + 28))
            draw_lines(d, 26, y0 + 15, lines, font(14), P["white"], 21, int((t - self.note_start) * CPS))


class Growth(Scene):
    """Homila o'sish grafigi: 10/50/90-persentil, homila nuqtasi 10-persentildan pastga tushadi."""

    def __init__(self, num, title, body):
        self.num, self.title, self.body = num, title, body
        self.dur = 1.0 + len(body) / READ + 1.5

    def curve(self, wk, p):
        base = 300 + (wk - 20) * 165  # gramm, taxminiy chiziq (sxematik)
        base = 330 * math.exp((wk - 20) * 0.115)
        return base * {10: 0.82, 50: 1.0, 90: 1.18}[p]

    def draw(self, img, t):
        img.paste(Image.fromarray(dither_gradient(P["navy"], P["ink"])))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        x0, y0, x1, y1 = 44, 50, W - 16, 300
        d.rectangle((x0, y0, x1, y1), fill=P["ink"])
        for wk in range(20, 41, 4):
            x = x0 + (wk - 20) * (x1 - x0) // 20
            d.line((x, y0, x, y1), fill=P["dgray"])
            text(d, (x, y1 + 10), str(wk), font(9), P["lgray"], anchor="mm")
        text(d, ((x0 + x1) // 2, y1 + 24), "homiladorlik muddati (hafta)", font(9, False), P["gray"], anchor="mm")
        text(d, (8, y0 + 2), "vazn", font(9, False), P["gray"])
        vmax = self.curve(40, 90)

        def pt(wk, v):
            return x0 + (wk - 20) * (x1 - x0) / 20, y1 - v / vmax * (y1 - y0 - 6)

        k = min(1.0, t / 1.5)
        for p, col in ((90, P["gray"]), (50, P["green"]), (10, P["orange"])):
            pts = [pt(20 + i * 0.5, self.curve(20 + i * 0.5, p)) for i in range(int(41 * k))]
            if len(pts) > 1:
                d.line(pts, fill=col, width=2)
            if k >= 1:
                lx, ly = pt(40, self.curve(40, p))
                text(d, (lx - 4, ly - 8), f"{p}%", font(9), col, anchor="rm")
        # homila
        wk_now = 20 + min(20, max(0, (t - 1.5) * 2.2))
        def fetal(w):
            drop = 0 if w < 28 else min(0.32, (w - 28) * 0.04)
            return self.curve(w, 50) * (1.0 - drop)
        trail = [pt(20 + i * 0.25, fetal(20 + i * 0.25)) for i in range(int((wk_now - 20) * 4) + 1)]
        if len(trail) > 1:
            d.line(trail, fill=P["cyan"], width=1)
        fx, fy = pt(wk_now, fetal(wk_now))
        below = fetal(wk_now) < self.curve(wk_now, 10)
        col = P["brightred"] if below and int(t * 4) % 2 else P["cyan"]
        d.ellipse((fx - 4, fy - 4, fx + 4, fy + 4), fill=col)
        if below:
            text_outline(d, (W // 2 + 20, y0 + 22), "< 10-persentil!", font(15), P["brightred"], anchor="mm")
        lines = wrap(self.body, font(14), W - 52)
        yb = 340
        pixel_box(d, 12, yb, W - 12, min(H - 6, yb + len(lines) * 21 + 30))
        draw_lines(d, 26, yb + 15, lines, font(14), P["white"], 21, int(max(0, t - 0.8) * CPS))


class Route(Scene):
    """Yo'l xaritasi: ilon izi yo'l, bekatlar birma-bir yonadi, Madina ular bo'ylab yuradi."""

    def __init__(self, num, title, heading, stops, back=None, ico="walk"):
        self.num, self.title, self.heading, self.stops, self.back, self.ico = num, title, heading, stops, back, ico
        self.starts = [0.8 + i * 2.6 for i in range(len(stops) + bool(back))]
        self.dur = self.starts[-1] + 4.2

    def pos(self, i):
        gap = 480 // max(1, len(self.stops) - 1)
        return (62 if i % 2 == 0 else W - 62), 116 + i * min(gap, 96)

    def draw(self, img, t):
        img.paste(Image.fromarray(dither_gradient((38, 92, 88), (24, 58, 74), h=H, w=W)))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        for i in range(90):  # maysa
            gx, gy = (i * 97) % W, 80 + (i * 61) % (H - 84)
            sw = 1 if int(t * 2 + i) % 4 == 0 else 0
            d.line((gx, gy, gx + sw, gy - 3), fill=P["teal"] if i % 3 else P["green"])
        header(d, self.num, self.title)
        k = ease_out(t / 0.5)
        d.rectangle((10, 36, 10 + int((W - 20) * k), 66), fill=P["purple"] if "purple" in P else P["navy"])
        if k > 0.6:
            icon(d, self.ico, 30, 51, 10, t)
            text(d, (48, 44), self.heading, font(14), P["white"])
        n = len(self.stops)
        pts = [self.pos(i) for i in range(n)]
        for a, b in zip(pts, pts[1:]):  # yo'l
            d.line((*a, *b), fill=P["ink"], width=17)
        for a, b in zip(pts, pts[1:]):
            d.line((*a, *b), fill=P["gray"], width=13)
            for q in range(1, 12, 2):
                x0, y0 = a[0] + (b[0] - a[0]) * q / 12, a[1] + (b[1] - a[1]) * q / 12
                x1, y1 = a[0] + (b[0] - a[0]) * (q + 1) / 12, a[1] + (b[1] - a[1]) * (q + 1) / 12
                d.line((x0, y0, x1, y1), fill=P["yellow"])
        cur = max([i for i in range(n) if t >= self.starts[i]], default=-1)
        for i, (ic, lab, sub) in enumerate(self.stops):
            x, y = pts[i]
            on, act = i <= cur, i == cur
            r = 21 + (int(t * 4) % 2 if act else 0)
            d.ellipse((x - r - 2, y - r - 2, x + r + 2, y + r + 2), fill=P["ink"])
            d.ellipse((x - r, y - r, x + r, y + r), fill=P["yellow"] if act else P["white"] if on else P["dgray"])
            d.ellipse((x - r + 3, y - r + 3, x + r - 3, y + r - 3), fill=P["navy"] if on else P["ink"])
            if on:
                icon(d, ic, x, y, 12, t)
            else:
                text(d, (x, y), str(i + 1), font(14), P["gray"], anchor="mm")
        for i, (ic, lab, sub) in enumerate(self.stops):  # yozuvlar
            if i > cur:
                continue
            x, y = pts[i]
            act = i == cur
            f1, f2 = font(13), font(12)
            bw = 222
            l1, l2 = wrap(lab, f1, bw - 18), wrap(sub, f2, bw - 18) if sub else []
            hh = len(l1) * 17 + len(l2) * 15 + 13
            kx = ease_out((t - self.starts[i]) / 0.3)
            left = i % 2 == 0
            bx = (x + 30 + int((1 - kx) * 30)) if left else (x - 30 - bw - int((1 - kx) * 30))
            by = y - hh // 2
            pixel_box(d, bx, by, bx + bw, by + hh, fill=P["dgray"] if act else P["ink"],
                      border=P["yellow"] if act else P["gray"], inner=P["ink"])
            nc = int((t - self.starts[i]) * CPS)
            draw_lines(d, bx + 10, by + 6, l1, f1, P["yellow"] if act else P["white"], 17, nc)
            draw_lines(d, bx + 10, by + 6 + len(l1) * 17, l2, f2, P["white"] if act else P["lgray"], 15,
                       max(0, nc - len(lab)))
        if cur >= 0:  # yurayotgan Madina
            x, y = pts[cur]
            m = min(1.0, (t - self.starts[cur]) / 0.9)
            if cur > 0 and m < 1:
                px, py = pts[cur - 1]
                x, y = step(px + (x - px) * m), step(py + (y - py) * m)
                spr = draw_woman(t, 0.7)
                spr = spr.resize((32, 50), Image.NEAREST)
                if pts[cur][0] < px:
                    spr = spr.transpose(Image.FLIP_LEFT_RIGHT)
                img.paste(spr, (x - 16, y - 46 - int(t * 8) % 2), spr)
        if self.back and t >= self.starts[n]:
            d = ImageDraw.Draw(img)
            d.fontmode = "1"
            lt = t - self.starts[n]
            ls = wrap("↩ " + self.back, font(13), W - 48)
            hh = len(ls) * 18 + 16
            pixel_box(d, 12, H - hh - 8, W - 12, H - 8, fill=P["ink"], border=P["lgreen"], inner=P["ink"])
            draw_lines(d, 24, H - hh, ls, font(13), P["lgreen"], 18, int(lt * CPS))
            for a, b in zip(pts, pts[1:]):  # orqaga oqayotgan nuqtalar
                for q in range(3):
                    f = 1 - ((lt * 0.7 + q / 3) % 1)
                    qx, qy = a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f
                    d.rectangle((qx - 2, qy - 2, qx + 2, qy + 2), fill=P["lgreen"])


class Visit(Scene):
    """Patronaj: hamshira mahalla ko'chasidan yurib uyga keladi, qadamlar pastda chiqadi."""

    def __init__(self, num, title, heading, steps):
        self.num, self.title, self.heading, self.steps = num, title, heading, steps
        self.starts = [1.0 + i * 2.8 for i in range(len(steps))]
        self.dur = self.starts[-1] + 5

    def house(self, d, x, base, wall, roof, t, lit=False):
        d.rectangle((x, base - 62, x + 84, base), fill=wall)
        d.polygon([(x - 8, base - 62), (x + 42, base - 98), (x + 92, base - 62)], fill=roof)
        d.line((x - 8, base - 62, x + 92, base - 62), fill=P["ink"])
        d.rectangle((x + 34, base - 38, x + 52, base), fill=P["hair"])
        d.point((x + 49, base - 19), fill=P["yellow"])
        for wx in (x + 9, x + 60):
            d.rectangle((wx, base - 46, wx + 16, base - 28), fill=P["yellow"] if lit else P["sky"])
            d.line((wx + 8, base - 46, wx + 8, base - 28), fill=P["white"])
            d.line((wx, base - 37, wx + 16, base - 37), fill=P["white"])
            d.rectangle((wx - 1, base - 27, wx + 17, base - 26), fill=P["white"])

    def draw(self, img, t):
        img.paste(Image.fromarray(dither_gradient(P["sky"], (190, 236, 240), h=230, w=W)), (0, 30))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        arrive = 4.6
        off = int(min(t, arrive) * 70)
        d.ellipse((290, 46, 322, 78), fill=P["yellow"])
        for i in range(4):  # bulutlar
            cx = (i * 120 + 40 - int(t * 6)) % (W + 80) - 40
            cy = 66 + (i * 23) % 40
            d.rectangle((cx, cy, cx + 34, cy + 7), fill=P["white"])
            d.rectangle((cx + 7, cy - 5, cx + 25, cy), fill=P["white"])
        for i in range(12):  # tog'lar
            mx = i * 70 - off // 5 % 70 - 40
            d.polygon([(mx, 240), (mx + 45, 176 + (i % 2) * 12), (mx + 90, 240)], fill=(120, 168, 190))
        walls = [P["wall"], (238, 205, 160), (214, 226, 214)]
        roofs = [P["red"], P["orange"], P["teal"]]
        for i in range(6):
            x = i * 128 + 12 - off
            if -100 < x < W + 20:
                self.house(d, x, 246, walls[i % 3], roofs[i % 3], t, lit=(i == 4 and t > arrive))
                tx = x + 106
                d.rectangle((tx - 2, 222, tx + 2, 246), fill=P["hair"])
                d.ellipse((tx - 13, 192, tx + 13, 226), fill=P["green"])
                d.ellipse((tx - 8, 196, tx + 2, 208), fill=P["lgreen"])
        d.rectangle((0, 246, W, 262), fill=P["green"])
        d.rectangle((0, 262, W, 300), fill=P["lgray"])
        for i in range(12):
            x = i * 34 - off % 34
            d.line((x, 262, x - 10, 300), fill=P["gray"])
        header(d, self.num, self.title)
        walking = t < arrive
        nx = step(min(150, 20 + t * 90))
        bob = int(t * 7) % 2 if walking else 0
        spr = draw_nurse(t, talk=not walking and int(t) % 5 < 2)
        paste_sprite(img, spr, nx, 288 - bob)
        if not walking:
            mx = step(235 + (1 - ease_out((t - arrive) / 0.8)) * 30)
            paste_sprite(img, draw_woman(t, 0.8), mx, 288, flip=True)
            d = ImageDraw.Draw(img)
            heart(d, 193, 196 - int(t * 3) % 3, 6)
        img.paste(Image.fromarray(dither_gradient(P["ink"], P["navy"], h=H - 300, w=W)), (0, 300))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        text_outline(d, (W // 2, 318), self.heading.upper(), font(15), P["yellow"], anchor="mm")
        y = 336
        for i, s in enumerate(self.steps):
            st = self.starts[i]
            if t < st:
                break
            act = i == len(self.steps) - 1 or t < self.starts[i + 1]
            ls = wrap(s, font(13), W - 62)
            hh = len(ls) * 17 + 10
            icon(d, "n%d" % (i + 1), 26, y + hh // 2, 9)
            draw_lines(d, 44, y + 5, ls, font(13), P["white"] if act else P["lgray"], 17, int((t - st) * CPS))
            y += hh + 2


class Stock(Scene):
    """Dori ombori: javondagi qutilar kamayadi, minimal chegaraga yetganda buyurtma keladi."""

    def __init__(self, num, title, heading, names, rules):
        self.num, self.title, self.heading, self.names, self.rules = num, title, heading, names, rules
        self.starts = [1.0 + i * 2.8 for i in range(len(rules))]
        self.dur = self.starts[-1] + 5

    def draw(self, img, t):
        img.paste(Image.fromarray(dither_gradient(P["ink"], P["navy"])))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        d.rectangle((14, 40, W - 14, 322), fill=P["hair"])
        d.rectangle((20, 46, W - 20, 316), fill=(58, 44, 52))
        cols = [P["cyan"], P["pink"], P["lgreen"]]
        order = self.starts[1] if len(self.starts) > 1 else 3.0
        for r, nm in enumerate(self.names):
            base = 124 + r * 88
            d.rectangle((20, base, W - 20, base + 7), fill=P["hair"])
            d.line((20, base, W - 20, base), fill=P["orange"])
            full, low = 8, [2, 3, 2][r % 3]
            f = min(1.0, t / max(order, 0.1))
            cnt = full - (full - low + 1) * f
            if t > order + 1.2:
                cnt = low - 1 + (full - low + 1) * min(1.0, (t - order - 1.2) / 1.6)
            c = int(round(cnt))
            for q in range(c):
                x = 30 + q * 28
                col = cols[r % 3]
                d.rectangle((x, base - 34, x + 23, base - 1), fill=col)
                d.rectangle((x, base - 34, x + 23, base - 30), fill=P["white"])
                d.rectangle((x + 21, base - 29, x + 23, base - 1), fill=P["dgray"])
                d.rectangle((x + 8, base - 20, x + 13, base - 9), fill=P["white"])
                d.rectangle((x + 5, base - 17, x + 16, base - 12), fill=P["white"])
            mx = 30 + low * 28 - 3
            for yy in range(base - 44, base, 6):  # minimal chegara
                d.line((mx, yy, mx, yy + 3), fill=P["yellow"])
            text(d, (mx, base - 52), "min", font(9), P["yellow"], anchor="mm")
            bad = c <= low
            text(d, (W - 28, base - 66), nm, font(12), P["white"], anchor="ra")
            bx = 268
            d.rectangle((bx, base - 28, W - 28, base - 8), fill=P["ink"])
            if bad and int(t * 4) % 2:
                d.rectangle((bx, base - 28, W - 28, base - 8), fill=P["red"])
            text(d, ((bx + W - 28) // 2, base - 18), "KAM!" if bad else "BOR", font(11),
                 P["white"] if bad else P["lgreen"], anchor="mm")
        text_outline(d, (W // 2, 342), self.heading.upper(), font(15), P["yellow"], anchor="mm")
        y = 360
        for i, s in enumerate(self.rules):
            st = self.starts[i]
            if t < st:
                break
            act = i == len(self.rules) - 1 or t < self.starts[i + 1]
            ls = wrap(s, font(13), W - 62)
            hh = len(ls) * 17 + 12
            icon(d, "n%d" % (i + 1), 26, y + hh // 2, 9)
            draw_lines(d, 44, y + 6, ls, font(13), P["white"] if act else P["lgray"], 17, int((t - st) * CPS))
            y += hh + 3


class Outro(Scene):
    def __init__(self, num, title, key, nxt):
        self.num, self.title, self.key, self.nxt = num, title, key, nxt
        self.dur = 1.0 + len(key) / CPS + read_time(key) * 0.7 + 3.0

    def draw(self, img, t):
        img.paste(Image.fromarray(stars_bg(t, 7)))
        d = ImageDraw.Draw(img)
        d.fontmode = "1"
        header(d, self.num, self.title)
        k = ease_back(t / 0.6)
        sz = max(1, int(22 * k))
        for i in range(3):
            icon(d, "star", W // 2 - 50 + i * 50, 70 - (8 if i == 1 else 0), sz if i == 1 else max(1, sz - 6))
        text_outline(d, (W // 2, 118), "ESLAB QOLING!", font(22), P["yellow"], anchor="mm")
        lines = wrap(self.key, font(16), W - 56)
        y1 = 142 + len(lines) * 25 + 34
        pixel_box(d, 12, 142, W - 12, y1, border=P["yellow"], inner=P["orange"])
        n = int(max(0, t - 0.8) * CPS)
        draw_lines(d, 28, 160, lines, font(16), P["white"], 25, n)
        fy = H - 14
        d.rectangle((0, fy, W, H), fill=P["purple"])
        for i in range(0, W, 4):
            d.point((i + (2 if (i // 4) % 2 else 0), fy), fill=P["pink2"])
        tl = getattr(self, "tl", 1.0 + len(self.key) / CPS + read_time(self.key) * 0.5)
        if t > tl:
            kk = ease_out((t - tl) / 0.8)
            wx = step(-40 + kk * 90)
            nx = step(W + 40 - kk * 90)
            bob = 0 if kk >= 1 else int(t * 8) % 2
            paste_sprite(img, draw_woman(t, 0.7), wx, fy + 2 - bob)
            paste_sprite(img, draw_nurse(t), nx, fy + 2 - bob, flip=True)
            d = ImageDraw.Draw(img)
            d.fontmode = "1"
            kc = ease_back((t - tl - 0.4) / 0.5)
            if kc > 0:
                cy = min(fy - 60, y1 + (fy - y1) // 2)
                hw = int(105 * kc)
                pixel_box(d, W // 2 - hw, cy - 40, W // 2 + hw, cy + 42, fill=P["navy"], border=P["cyan"], inner=P["blue"])
                if kc > 0.9:
                    text(d, (W // 2, cy - 26), "KEYINGI MAVZU ▶", font(10), P["cyan"], anchor="mm")
                    nl = wrap(self.nxt, font(12), 190)
                    for i, ln in enumerate(nl[:3]):
                        text(d, (W // 2, cy - 6 + i * 16), ln, font(12), P["white"], anchor="mm")


# ---------------------------------------------------------------- render
FADE = 0.3


def fade(arr, alpha):
    if alpha <= 0:
        return arr
    m = BAYER_FULL < alpha
    arr = arr.copy()
    arr[m] = P["ink"]
    return arr


def music(path, dur, seed=0):
    sr = 22050
    n = int(dur * sr)
    out = np.zeros(n, np.float32)
    bpm = 96
    eighth = 60 / bpm / 2
    prog = [(60, 64, 67, 72), (57, 60, 64, 69), (53, 57, 60, 65), (55, 59, 62, 67)]
    pattern = [0, 1, 2, 3, 2, 1, 2, 1]

    def tone(freq, length, kind, vol):
        tt = np.arange(int(length * sr)) / sr
        if kind == "tri":
            w_ = 2 * np.abs(2 * ((tt * freq) % 1) - 1) - 1
        else:
            w_ = np.where((tt * freq) % 1 < 0.25, 1.0, -1.0) * 0.5
        env = np.exp(-tt * 5)
        a = min(len(tt), 60)
        env[:a] *= np.linspace(0, 1, a)
        return (w_ * env * vol).astype(np.float32)

    i = 0
    tpos = 0.0
    while tpos < dur:
        bar = int(i // 8) % 4
        ch = prog[bar]
        note = ch[pattern[i % 8]] + 12
        f = 440 * 2 ** ((note - 69) / 12)
        s = int(tpos * sr)
        w_ = tone(f, eighth * 1.6, "tri", 0.10)
        e = min(n, s + len(w_))
        out[s:e] += w_[: e - s]
        if i % 4 == 0:
            fb = 440 * 2 ** ((ch[0] - 24 - 69) / 12)
            w_ = tone(fb, eighth * 3, "sq", 0.05)
            e = min(n, s + len(w_))
            out[s:e] += w_[: e - s]
        i += 1
        tpos += eighth
    fl = int(2 * sr)
    out[-fl:] *= np.linspace(1, 0, fl)
    fi = int(0.5 * sr)
    out[:fi] *= np.linspace(0, 1, fi)
    pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def render(scenes, out_path, wav_path, preview=None):
    total = sum(s.dur for s in scenes)
    music(wav_path, total)
    cmd = ["ffmpeg", "-y", "-loglevel", "error",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", wav_path,
           "-vf", f"scale={W * SCALE}:{H * SCALE}:flags=neighbor",
           "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-tune", "animation",
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-shortest",
           "-movflags", "+faststart", out_path]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    fno = 0
    for si, sc in enumerate(scenes):
        nf = int(round(sc.dur * FPS))
        for k in range(nf):
            t = k / FPS
            img = Image.new("RGB", (W, H), P["ink"])
            sc.draw(img, t)
            arr = np.asarray(img)
            a = 0.0
            if t < FADE and si > 0:
                a = 1 - t / FADE
            if t > sc.dur - FADE and si < len(scenes) - 1:
                a = (t - (sc.dur - FADE)) / FADE
            if si == len(scenes) - 1 and t > sc.dur - 0.6:
                a = (t - (sc.dur - 0.6)) / 0.6
            arr = fade(arr, a)
            if preview is not None and k == int(nf * 0.8):
                Image.fromarray(arr).resize((W * 2, H * 2), Image.NEAREST).save(preview % si)
            proc.stdin.write(arr.tobytes())
            fno += 1
    proc.stdin.close()
    proc.wait()
    return total
