#!/usr/bin/env python3
"""Audio-driven lip sync.

For every dialogue file in public/audio/<speaker>/ this analyses the real voice audio frame by
frame (24 fps) and writes src/audio/lipsync/<name>.json with, per frame:
    [open, wide, round]
  open  – jaw/mouth opening, from loudness (RMS in dB)
  wide  – spread lips (i / e / s / sh), from high-frequency energy ratio
  round – rounded lips (o / u), from low-mid energy with a low spectral centroid
The mouth leads the audio by one frame (~40 ms), as in hand-made lip sync.
"""
import json, subprocess, sys, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
FPS = 24
SR = 16000


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def analyse(x):
    hop = SR // FPS
    win = hop * 2
    n = int(np.ceil(len(x) / hop)) + 1
    x = np.concatenate([np.zeros(win // 2), x, np.zeros(win * 2)])
    freqs = np.fft.rfftfreq(win, 1 / SR)
    w = np.hanning(win)
    feats = []
    for i in range(n):
        seg = x[i * hop: i * hop + win] * w
        rms = np.sqrt(np.mean(seg ** 2) + 1e-12)
        db = 20 * np.log10(rms)
        spec = np.abs(np.fft.rfft(seg)) ** 2 + 1e-12
        tot = spec[(freqs > 80) & (freqs < 7000)].sum()
        high = spec[(freqs > 2500) & (freqs < 7000)].sum() / tot
        lowmid = spec[(freqs > 250) & (freqs < 900)].sum() / tot
        centroid = (spec * freqs).sum() / spec.sum()
        feats.append((db, high, lowmid, centroid))
    feats = np.array(feats)
    peak = np.percentile(feats[:, 0], 97)
    # map the speech dynamic range (peak-24 dB .. peak-4 dB) to closed..open, with contrast so syllables separate
    openv = np.clip((feats[:, 0] - (peak - 24)) / 20, 0, 1) ** 1.35
    wide = np.clip((feats[:, 1] - 0.08) / 0.35, 0, 1) * (openv > 0.05)
    roundv = np.clip((feats[:, 2] - 0.35) / 0.4, 0, 1) * np.clip((1800 - feats[:, 3]) / 1200, 0, 1) * (openv > 0.05)
    out = np.stack([openv, wide, roundv], 1)
    # attack / release smoothing
    sm = np.zeros_like(out)
    for i in range(len(out)):
        prev = sm[i - 1] if i else np.zeros(3)
        k = np.where(out[i] > prev, 0.7, 0.45)
        sm[i] = prev + (out[i] - prev) * k
    # mouth leads audio by one frame
    sm = np.concatenate([sm[1:], np.zeros((1, 3))])
    return sm


def main():
    outdir = ROOT / 'src' / 'audio' / 'lipsync'
    outdir.mkdir(parents=True, exist_ok=True)
    files = sorted((ROOT / 'public' / 'audio').glob('*/scene*_*.mp3'))
    if not files:
        sys.exit('no dialogue audio found')
    for f in files:
        frames = analyse(decode(f))
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)],
                                   capture_output=True, text=True).stdout)
        data = {'source': str(f.relative_to(ROOT)), 'fps': FPS, 'duration': dur,
                'frames': [[round(float(v), 3) for v in r] for r in frames]}
        (outdir / (f.stem + '.json')).write_text(json.dumps(data))
        speaking = (frames[:, 0] > 0.15).mean()
        print(f'{f.name}: {len(frames)} frames, {dur:.2f}s, mouth open {speaking*100:.0f}% of frames, '
              f'max open {frames[:,0].max():.2f}, mean wide {frames[:,1].mean():.2f}, mean round {frames[:,2].mean():.2f}')


if __name__ == '__main__':
    main()
