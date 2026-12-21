"""Dialog yozuvini qatorlarga ajratish: jimliklar + DP (belgilar soniga proporsional).
Foydalanish: python3 align.py voice/d_1.1.wav voice/script_1.1.json voice/lines_1.1.json"""
import json
import subprocess
import sys

import numpy as np

SR, HOP = 24000, 240


def silences(path, th=0.01, min_len=0.15):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    n = len(x) // HOP
    e = np.sqrt((x[: n * HOP].reshape(n, HOP) ** 2).mean(1))
    sil = e < th
    gaps, i = [], 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]:
                j += 1
            if (j - i) * HOP / SR >= min_len:
                gaps.append((i * HOP / SR, j * HOP / SR))
            i = j
        else:
            i += 1
    return gaps, len(x) / SR


def zero_runs(path, min_len=0.17):
    import wave
    w = wave.open(path)
    sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    z = np.abs(x) <= 2
    idx = np.flatnonzero(np.diff(np.concatenate([[0], z.astype(int), [0]])))
    runs = [(a / sr, b / sr) for a, b in zip(idx[::2], idx[1::2]) if (b - a) / sr >= min_len]
    return runs, len(x) / sr


def align(path, texts, voices=None):
    gaps, total = zero_runs(path)
    lead = gaps[0][1] if gaps and gaps[0][0] < 0.05 else 0.0
    tail = gaps[-1][0] if gaps and gaps[-1][1] > total - 0.05 else total
    inner = [g for g in gaps if g[0] > lead + 0.05 and g[1] < tail - 0.05]
    k = len(texts) - 1
    chars = np.array([max(4, len(t)) for t in texts], float)
    speech = (tail - lead) - sum(min(b - a, 0.6) for a, b in inner[:k])
    rate = chars.sum() / max(speech, 1)
    exp = chars / rate
    m = len(inner)
    INF = 1e18
    # dp[i][j]: i-chi qator j-chi jimlikda tugaydi
    cost = np.full((k + 1, m + 1), INF)
    back = np.zeros((k + 1, m + 1), int)

    def seg_cost(t0, t1, i):
        d = t1 - t0
        return ((d - exp[i]) / exp[i]) ** 2

    def bpen(i, j):
        """i-chi chegara (i-1 va i qatorlar orasi), j-chi jimlik."""
        L = inner[j][1] - inner[j][0]
        if voices is not None and voices[i - 1] != voices[i]:
            return 0.0 if L >= 0.38 else 50.0
        if voices is not None and L >= 0.39 and abs(L - 0.4) < 0.03:
            return 50.0  # ovoz almashish pauzasi faqat ovoz almashganda
        return -1.0 * L

    for j in range(m):
        cost[1][j] = seg_cost(lead, inner[j][0], 0) + bpen(1, j)
    for i in range(2, k + 1):
        for j in range(i - 1, m):
            best, bj = INF, -1
            for p in range(i - 2, j):
                if cost[i - 1][p] >= INF:
                    continue
                c = cost[i - 1][p] + seg_cost(inner[p][1], inner[j][0], i - 1)
                if c < best:
                    best, bj = c, p
            cost[i][j] = best + bpen(i, j)
            back[i][j] = bj
    best, bj = INF, -1
    for j in range(k - 1, m):
        c = cost[k][j] + seg_cost(inner[j][1], tail, k)
        if c < best:
            best, bj = c, j
    cuts, j = [], bj
    for i in range(k, 0, -1):
        cuts.append(j)
        j = back[i][j]
    cuts = cuts[::-1]
    lines, st = [], lead
    for c in cuts:
        lines.append({"start": round(max(0, st - 0.03), 3), "end": round(inner[c][0] + 0.06, 3)})
        st = inner[c][1]
    lines.append({"start": round(max(0, st - 0.03), 3), "end": round(min(total, tail + 0.06), 3)})
    return lines, exp


if __name__ == "__main__":
    audio, script, out = sys.argv[1:4]
    js = json.load(open(script))
    texts = [d["text"] for d in js]
    lines, exp = align(audio, texts, [d["voice_id"] for d in js])
    for l, e, t in zip(lines, exp, texts):
        d = l["end"] - l["start"]
        print(f"{l['start']:7.2f} {d:5.2f} (kutilgan {e:5.2f}) {t[:50]}")
    json.dump(lines, open(out, "w"), indent=0)
