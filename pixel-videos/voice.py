"""Ovozlashtirish: sahnalardan diktor/dialog matnini yig'adi, NeuronAI vaqt belgilariga
ko'ra sahna vaqtlarini moslaydi va ovozli videoni render qiladi."""
import json
import os
import re
import subprocess
import sys

import numpy as np
from PIL import Image

import engine as E

NARR, NURSE, MOM = "akmal", "nigora", "madina"
ORD = ["", "birinchi", "ikkinchi", "uchinchi", "to‘rtinchi", "beshinchi",
       "oltinchi", "yettinchi", "sakkizinchi", "to‘qqizinchi"]
GAP = 0.35


def topic_words(a, b):
    return f"{ORD[int(a)]} bob, {ORD[int(b)]} mavzu"


def speak(s):
    s = s.replace("\n", " ")
    s = re.sub(r"\((\d)\.(\d) bo‘lim\)", lambda m: f", {ORD[int(m[1])]} bobning {ORD[int(m[2])]} bo‘limiga qarang", s)
    s = re.sub(r"\b(\d)\.(\d)\.\s", lambda m: topic_words(m[1], m[2]).capitalize() + ": ", s)
    s = re.sub(r"≥\s*(\d+)/(\d+) mm sim\. ust\.", r"\1 ga \2 millimetr simob ustuni va undan yuqori", s)
    s = re.sub(r"≥\s*(\d+)/(\d+)", r"\1 ga \2 va undan yuqori", s)
    s = s.replace("marta/daqiqa", "marta daqiqasiga").replace("TMI ga", "tana massa indeksiga")
    s = re.sub(r"(\d+)–(\d+) °C", r"\1 dan \2 darajagacha", s)
    s = s.replace("1,5–2 g", "bir yarimdan ikki grammgacha")
    s = re.sub(r"≥\s*(\d+) ml\b", r"\1 millilitr va undan ko‘p", s)
    s = re.sub(r"(\d+),0\b", r"\1", s)
    s = re.sub(r"(\d+) sm dan\b", r"\1 santimetrdan", s)
    s = re.sub(r"≥\s*(\d+),(\d)", r"\1 butun o‘ndan \2 va undan yuqori", s)
    s = re.sub(r"≥\s*(\d+)", r"\1 va undan yuqori", s)
    s = re.sub(r"<\s*(\d+) hft", r"\1 haftadan oldin", s)
    s = re.sub(r"(\d+)–(\d+) hft", r"\1 dan \2 haftagacha", s)
    s = re.sub(r"(\d+),(\d)\b", r"\1 butun o‘ndan \2", s)
    s = re.sub(r"(\d+)–(\d+) g\b", r"\1 dan \2 grammgacha", s)
    s = re.sub(r"(\d+) g\b", r"\1 gramm", s)
    s = re.sub(r"(\d+) ml\b", r"\1 millilitr", s)
    s = s.replace("mmol/l", "millimol litrga").replace("puls / sistolik AB", "puls, sistolik bosimga bo‘lingani")
    s = re.sub(r"(\d+) sm\b", r"\1 santimetr", s)
    s = s.replace("mm sim. ust.", "millimetr simob ustuni")
    s = re.sub(r"(\d+)/(\d+)", r"\1 ga \2", s)
    s = re.sub(r"(\d+)–(\d+)", r"\1 dan \2 gacha", s)
    s = s.replace("~", "taxminan ")
    s = re.sub(r"\bmkg\b", "mikrogramm", s)
    s = re.sub(r"\bmg\b", "milligramm", s)
    s = re.sub(r"\bUTT si\b", "ultratovush tekshiruvi", s)
    for a, b in (("AB", "arterial bosim"), ("OHK", "oxirgi hayz kuni"), ("UTT", "ultratovush tekshiruvi"),
                 ("TMI", "tana massa indeksi"), ("SFB", "simfiz-fundus balandligi"),
                 ("JSST", "Jahon sog‘liqni saqlash tashkiloti"), ("IV bob", "To‘rtinchi bob"), ("III bob", "Uchinchi bob"), ("II bob", "Ikkinchi bob"),
                 ("4 T", "to‘rt T"), ("TALVASA", "talvasa"), ("OIV", "O-I-V"), ("II bob", "Ikkinchi bob"),
                 ("I bob", "Birinchi bob"), ("VAZIYATLI MASALA", "Vaziyatli masala")):
        s = re.sub(r"\b" + re.escape(a) + r"\b", b, s)
    s = s.replace(" = ", " — bu ").replace(" + ", " va ").replace("+", " va ").replace("→", ", keyin")
    s = s.replace("·", ",").replace(" / ", " yoki ").replace("/", " yoki ")
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"([!?])\.", r"\1", s).replace(" ,", ",").replace("”.", "”")
    s = s[:1].upper() + s[1:]
    if s and s[-1] not in ".!?:":
        s += "."
    return s


def segs(sc):
    n = type(sc).__name__
    if n == "Intro":
        a, b = sc.num.split(".")
        return [(NARR, speak(f"{topic_words(a, b).capitalize()}. {sc.title}"))]
    if n == "Talk":
        return [(NURSE if sp == "n" else MOM, speak(t)) for sp, t in sc.lines]
    if n == "Definition":
        return [(NARR, speak(f"{sc.term}. {sc.body}"))]
    if n == "ListScene":
        out = [(NARR, speak(sc.heading))]
        for ic, b, s in sc.items:
            out.append((NARR, speak(f"{b}: {s}" if b else s)))
        return out
    if n == "Timeline":
        return [(NARR, "Jahon sog‘liqni saqlash tashkiloti kamida sakkizta kontaktni tavsiya qiladi: "
                       "birinchisi o‘n ikki haftagacha, so‘ng yigirma, yigirma olti, o‘ttiz, o‘ttiz to‘rt, "
                       "o‘ttiz olti, o‘ttiz sakkiz va qirq haftalarda."),
                (NARR, speak(sc.note))]
    if n == "Negele":
        return [(NARR, "Negele qoidasi. Oxirgi hayzning birinchi kunini olamiz, masalan, o‘ninchi mart."),
                (NARR, "Unga yetti kun qo‘shamiz: o‘n yettinchi mart."),
                (NARR, "So‘ng uch oy ayiramiz: o‘n yettinchi dekabr. Bu taxminiy tug‘ruq sanasi."),
                (NARR, "Hayz tartibsiz yoki oxirgi hayz kuni noaniq bo‘lsa, muddat birinchi trimestr "
                       "ultratovush tekshiruvi bilan aniqlanadi.")]
    if n == "Gauge":
        return [(NARR, speak(sc.body))]
    if n == "Danger":
        return [(NARR, getattr(sc, "say", "Quyidagi xavf belgilari paydo bo‘lsa, kutmasdan murojaat qiling!"))] + \
               [(NARR, speak(lab)) for ic, lab in sc.items]
    if n == "Values":
        out = [(NARR, speak(sc.heading))]
        for ic, lab, val, col in sc.rows:
            out.append((NARR, speak(f"{val.capitalize()}: {lab}" if getattr(sc, "val_first", False) else
                                    f"{lab}: {val}" if re.search(r"\d", val) else lab)))
        if sc.note:
            out.append((NARR, speak(sc.note)))
        return out
    if n == "Route":
        out = [(NARR, speak(sc.heading))] + [(NARR, speak(f"{a}: {b}" if b else a)) for ic, a, b in sc.stops]
        return out + ([(NARR, speak(sc.back))] if sc.back else [])
    if n in ("Visit", "Stock"):
        return [(NARR, speak(sc.heading))] + [(NARR, speak(s)) for s in (sc.steps if n == "Visit" else sc.rules)]
    if n == "Growth":
        return [(NARR, speak(sc.body))]
    if n == "Ambulance":
        return [(NARR, "Yo‘naltirish algoritmi.")] + [(NARR, speak(s)) for s in sc.steps]
    if n == "Outro":
        return [(NARR, speak("Eslab qoling! " + sc.key)), (NARR, speak("Keyingi mavzu: " + sc.nxt))]
    raise ValueError(n)


def apply(sc, d):
    """d - segment davomiyliklari. Sahna ichidagi ovoz boshlanish vaqtlarini qaytaradi."""
    n = type(sc).__name__
    if n == "Intro":
        sc.dur = max(5.5, 0.7 + d[0] + 0.9)
        return [0.7]
    if n == "Talk":
        acc, offs, times = 0.4, [], []
        for x in d:
            offs.append(acc)
            times.append((acc, x + 0.6))
            acc += x + 0.6
        sc.times, sc.dur = times, acc + 0.5
        return offs
    if n in ("Definition",):
        sc.dur = 0.7 + d[0] + 1.3
        return [0.7]
    if n in ("ListScene", "Danger", "Ambulance", "Route", "Visit", "Stock"):
        offs = [0.3]
        acc = 0.3 + d[0] + GAP
        starts = []
        for x in d[1:]:
            starts.append(acc)
            offs.append(acc)
            acc += x + GAP
        sc.starts = starts
        sc.dur = acc + (1.1 if n == "ListScene" else 1.6 if n == "Danger" else 2.6)
        return offs
    if n == "Values":
        offs = [0.3]
        acc = 0.3 + d[0] + GAP
        starts = []
        k = len(sc.rows)
        for x in d[1:1 + k]:
            starts.append(acc)
            offs.append(acc)
            acc += x + GAP
        sc.starts = starts
        if sc.note:
            sc.note_start = acc
            offs.append(acc)
            acc += d[-1] + GAP
        else:
            sc.note_start = acc + 10
        sc.dur = acc + 1.2
        return offs
    if n == "Growth":
        sc.dur = max(1.5 + 20 / 2.2 + 1.0, 0.8 + d[0] + 1.3)
        return [0.8]
    if n == "Timeline":
        sc.per = max(1.0, d[0] / 8 + 0.05)
        o1 = 0.8 + 8 * sc.per + 0.2
        sc.dur = o1 + d[1] + 1.3
        return [0.5, o1]
    if n == "Negele":
        a = 0.3
        b = a + d[0] + 0.3
        c = b + d[1] + 0.3
        e = c + d[2] + 0.3
        sc.ev = {"c1": a, "a1": b, "c2": b + 0.5, "a2": c, "c3": c + 0.5, "sp": c + 1.2, "box": e}
        sc.dur = e + d[3] + 1.3
        return [a, b, c, e]
    if n == "Gauge":
        sc.dur = 1.0 + d[0] + 1.3
        sc.switch = 1.0 + d[0] * 0.5
        return [1.0]
    if n == "Outro":
        o1 = 0.8 + d[0] + 0.5
        sc.tl = o1 - 0.3
        sc.dur = o1 + d[1] + 1.6
        return [0.8, o1]
    raise ValueError(n)


def script(scenes):
    return [s for sc in scenes for s in segs(sc)]


SR = 44100


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def render_voiced(scenes, audio_path, lines, out_path, tmp):
    """lines: [{"start": s, "end": s}] dialog yozuvidagi har bir qator vaqti."""
    voice = decode(audio_path)
    clips = [voice[int(l["start"] * SR):int(l["end"] * SR)] for l in lines]
    i, placements, t0 = 0, [], 0.0
    for sc in scenes:
        k = len(segs(sc))
        durs = [len(c) / SR for c in clips[i:i + k]]
        offs = apply(sc, durs)
        for o, c in zip(offs, clips[i:i + k]):
            placements.append((t0 + o, c))
        i += k
        t0 += round(sc.dur * E.FPS) / E.FPS
    assert i == len(clips), (i, len(clips))
    total = t0
    track = np.zeros(int((total + 1) * SR), np.float32)
    for st, c in placements:
        a = int(st * SR)
        track[a:a + len(c)] += c[: len(track) - a]
    peak = np.abs(track).max() or 1
    track = track / peak * 0.92
    vw = os.path.join(tmp, "voice.wav")
    import wave
    with wave.open(vw, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((track * 32767).astype(np.int16).tobytes())
    mw = os.path.join(tmp, "music.wav")
    E.music(mw, total)
    W, H = E.W, E.H
    cmd = ["ffmpeg", "-y", "-loglevel", "error",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(E.FPS), "-i", "-",
           "-i", mw, "-i", vw,
           "-filter_complex",
           f"[0:v]scale={W * E.SCALE}:{H * E.SCALE}:flags=neighbor[v];"
           "[1:a]aresample=44100,volume=0.35[m];[2:a]volume=1.0[s];"
           "[m][s]amix=inputs=2:duration=first:normalize=0[a]",
           "-map", "[v]", "-map", "[a]",
           "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-tune", "animation",
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest",
           "-movflags", "+faststart", out_path]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for si, sc in enumerate(scenes):
        nf = int(round(sc.dur * E.FPS))
        for k in range(nf):
            t = k / E.FPS
            img = Image.new("RGB", (W, H), E.P["ink"])
            sc.draw(img, t)
            arr = np.asarray(img)
            a = 0.0
            if t < E.FADE and si > 0:
                a = 1 - t / E.FADE
            if t > sc.dur - E.FADE and si < len(scenes) - 1:
                a = (t - (sc.dur - E.FADE)) / E.FADE
            if si == len(scenes) - 1 and t > sc.dur - 0.6:
                a = (t - (sc.dur - 0.6)) / 0.6
            proc.stdin.write(E.fade(arr, a).tobytes())
    proc.stdin.close()
    proc.wait()
    return total


if __name__ == "__main__":
    from topics import TOPICS
    if sys.argv[1] == "--script":
        tot = 0
        for k in (sys.argv[2:] or TOPICS):
            sc = script(TOPICS[k]())
            json.dump([{"voice_id": v, "text": t} for v, t in sc],
                      open(os.path.join(os.path.dirname(__file__), "voice", f"script_{k}.json"), "w"),
                      ensure_ascii=False, indent=0)
            c = sum(len(t) for v, t in sc)
            tot += c
            print(k, len(sc), "qator", c, "belgi")
        print("JAMI", tot, "belgi ->", round(tot * 0.3), "kredit")
    else:
        k, audio, timings = sys.argv[1], sys.argv[2], sys.argv[3]
        lines = json.load(open(timings))
        out = os.path.join(os.path.dirname(__file__), "out", f"mavzu_{k.replace('.', '_')}_ovozli.mp4")
        tmp = os.environ.get("PIXEL_TMP", "/tmp")
        dur = render_voiced(TOPICS[k](), audio, lines, out, tmp)
        print(k, round(dur, 1), "s ->", out)
