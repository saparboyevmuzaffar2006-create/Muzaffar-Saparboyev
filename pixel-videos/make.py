"""Foydalanish:
  python3 make.py 1.1 1.2      # tanlangan mavzular
  python3 make.py all          # I bobning hammasi
  python3 make.py --stills 1.3 # tekshirish uchun kadrlar (PNG)
"""
import os
import sys

from PIL import Image

import engine
from topics import TOPICS

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
TMP = os.environ.get("PIXEL_TMP", "/tmp")


def stills(key, dest):
    os.makedirs(dest, exist_ok=True)
    for si, sc in enumerate(TOPICS[key]()):
        for frac in (0.5, 0.97):
            img = Image.new("RGB", (engine.W, engine.H), engine.P["ink"])
            sc.draw(img, sc.dur * frac)
            img.resize((engine.W * 2, engine.H * 2), Image.NEAREST).save(
                os.path.join(dest, f"{key}_{si:02d}_{type(sc).__name__}_{int(frac*100)}.png"))


def main(args):
    if args and args[0] == "--stills":
        for k in args[1:]:
            stills(k, os.path.join(TMP, "stills"))
        return
    keys = list(TOPICS) if (not args or args == ["all"]) else args
    os.makedirs(OUT, exist_ok=True)
    for k in keys:
        out = os.path.join(OUT, f"mavzu_{k.replace('.', '_')}.mp4")
        dur = engine.render(TOPICS[k](), out, os.path.join(TMP, f"music_{k}.wav"))
        print(f"{k}: {dur:.1f} s -> {out}", flush=True)


if __name__ == "__main__":
    main(sys.argv[1:])
