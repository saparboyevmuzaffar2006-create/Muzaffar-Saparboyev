#!/usr/bin/env python3
"""Mix a scene's soundtrack from its cue sheet (src/scenes/SceneXX/cues.json).

Dialogue stays on top: music is ducked by 9 dB and SFX by 4 dB while anyone speaks.
Usage: python3 tools/mix.py Scene01  -> out/Scene01_mix.wav (48 kHz stereo)
"""
import json, subprocess, sys, pathlib, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ROOT / path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def db(g):
    return 10 ** (g / 20)


def main(scene):
    cues = json.loads((ROOT / 'src' / 'scenes' / scene / 'cues.json').read_text())
    n = int(cues['duration'] * SR)
    L = {k: np.zeros(n) for k in ('dlg', 'sfx', 'mus')}
    R = {k: np.zeros(n) for k in ('dlg', 'sfx', 'mus')}
    speech = np.zeros(n)

    def put(bus, x, start, gain=0.0, pan=0.0):
        i = int(start * SR); j = min(n, i + len(x))
        if j <= i: return
        seg = x[:j - i] * db(gain)
        L[bus][i:j] += seg * np.sqrt((1 - pan) / 2) * np.sqrt(2)
        R[bus][i:j] += seg * np.sqrt((1 + pan) / 2) * np.sqrt(2)

    for c in cues['dialogue']:
        x = load(c['file'])
        x = x / (np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)) + 1e-9) * db(-18)  # level-match voices
        put('dlg', x, c['start'], c.get('gain', 0))
        i = int(c['start'] * SR); speech[i:i + len(x)] = 1
    for c in cues['sfx']:
        put('sfx', load(c['file']), c['start'], c.get('gain', 0), c.get('pan', 0))
    for c in cues['music']:
        x = load(c['file']).copy()
        t = np.arange(len(x)) / SR
        x *= np.minimum(1, t / max(1e-3, c.get('fadeIn', 0.01)))
        if 'fadeOutAt' in c:
            x *= np.clip(1 - (t + c['start'] - c['fadeOutAt']) / c.get('fadeOut', 0.5), 0, 1)
        put('mus', x, c['start'], c.get('gain', 0))

    # ducking envelope (0.15 s attack, 0.4 s release)
    k = int(0.4 * SR)
    duck = np.convolve(speech, np.ones(k) / k, 'same')
    duck = np.clip(duck * 3, 0, 1)
    mL = L['dlg'] + L['sfx'] * (1 - duck * (1 - db(-4))) + L['mus'] * (1 - duck * (1 - db(-9)))
    mR = R['dlg'] + R['sfx'] * (1 - duck * (1 - db(-4))) + R['mus'] * (1 - duck * (1 - db(-9)))
    mix = np.stack([mL, mR], 1)
    peak = np.max(np.abs(mix))
    mix = np.tanh(mix / peak * 1.2) / np.tanh(1.2) * db(-1)
    out = ROOT / 'out' / f'{scene}_mix.wav'
    out.parent.mkdir(exist_ok=True)
    with wave.open(str(out), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype('<i2').tobytes())
    # report dialogue vs background level while speaking
    sp = speech > 0
    d_rms = 20 * np.log10(np.sqrt(np.mean(L['dlg'][sp] ** 2)) + 1e-9)
    bg = L['sfx'] * (1 - duck * (1 - db(-4))) + L['mus'] * (1 - duck * (1 - db(-9)))
    b_rms = 20 * np.log10(np.sqrt(np.mean(bg[sp] ** 2)) + 1e-9)
    print(f'wrote {out.relative_to(ROOT)}  dialogue {d_rms:.1f} dB vs background {b_rms:.1f} dB while speaking')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'Scene01')
