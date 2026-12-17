#!/usr/bin/env python3
"""Original sound effects and music, synthesised from scratch with numpy (no third-party samples,
so there is nothing to license). Writes 48 kHz mono WAVs into public/audio/sfx and public/audio/music.

Footstep timing here must match the run cycle in src/scenes/Scene01/Scene01.js (STEP = 0.32 s).
"""
import pathlib, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
rng = np.random.default_rng(2006)


def t_(d):
    return np.arange(int(d * SR)) / SR


def save(name, x, folder='sfx'):
    p = ROOT / 'public' / 'audio' / folder / f'{name}.wav'
    p.parent.mkdir(parents=True, exist_ok=True)
    x = np.asarray(x, dtype=np.float64)
    pk = np.max(np.abs(x)) or 1
    x = x / pk * 0.89
    with wave.open(str(p), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    print('wrote', p.relative_to(ROOT), f'{len(x)/SR:.2f}s')


def lowpass(x, fc):
    # one-pole low-pass, applied twice
    a = np.exp(-2 * np.pi * fc / SR)
    for _ in range(2):
        y = np.empty_like(x); acc = 0.0
        for i, v in enumerate(x):
            acc = (1 - a) * v + a * acc; y[i] = acc
        x = y
    return x


def bandnoise(d, lo, hi):
    n = int(d * SR)
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, n)


def place(buf, x, at):
    i = int(at * SR); j = min(len(buf), i + len(x))
    buf[i:j] += x[:j - i]


# ---------------- SFX ----------------
def bell_strike(f0, d=0.25, bright=1.0):
    t = t_(d)
    partials = [(1, 1, 0.12), (1.505, 0.6, 0.08), (2.09, 0.45 * bright, 0.06), (2.71, 0.3 * bright, 0.04)]
    return sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / dec) for r, a, dec in partials)


def alarm(d, rate, loud):
    buf = np.zeros(int((d + 0.4) * SR))
    k = 0
    for at in np.arange(0, d, 1 / rate):
        f = 2350 if k % 2 == 0 else 2490
        s = bell_strike(f, 0.2, loud) * (0.8 + 0.2 * rng.random())
        s[:40] += rng.standard_normal(40) * 0.6  # hammer click
        place(buf, s, at); k += 1
    env = np.minimum(1, np.arange(len(buf)) / (0.02 * SR))
    tail = np.ones(len(buf)); n = int(d * SR); tail[n:] = np.exp(-np.arange(len(buf) - n) / (0.06 * SR))
    return buf * env * tail


def click():
    t = t_(0.08)
    return np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.008) + bandnoise(0.08, 1000, 6000) * np.exp(-t / 0.004) * 0.8 + \
        np.sin(2 * np.pi * 160 * t) * np.exp(-t / 0.03) * 0.8


def snore():
    d = 2.4; t = t_(d)
    env = np.where(t < 1.3, np.sin(np.pi * t / 1.3) ** 2, 0.45 * np.sin(np.pi * np.clip((t - 1.35) / 1.0, 0, 1)) ** 2)
    rattle = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (34 + 6 * t) * t))
    voiced = np.where(t < 1.3, rattle, 0.25)
    n = bandnoise(d, 90, 900)
    return n * env * voiced


def whoosh():
    d = 0.9; t = t_(d)
    out = np.zeros_like(t)
    for lo, hi, w in [(300, 900, 0.6), (900, 2500, 0.8), (2500, 6000, 0.4)]:
        out += bandnoise(d, lo, hi) * w * np.exp(-((t - 0.32 * (lo / 900) ** 0.3) / 0.16) ** 2)
    return out


def thump(f=90, d=0.18, noise=0.4):
    t = t_(d)
    return np.sin(2 * np.pi * f * t * (1 - 0.3 * t / d)) * np.exp(-t / 0.045) + bandnoise(d, 200, 3000) * np.exp(-t / 0.012) * noise


def footsteps(start, end, step):
    buf = np.zeros(int((end - start + 0.5) * SR))
    k = 0
    for at in np.arange(0, end - start, step):
        place(buf, thump(80 + 15 * (k % 2), 0.2, 0.35) * (0.8 + 0.2 * rng.random()), at); k += 1
    return buf


def door():
    d = 1.2; t = t_(d)
    f = 320 + 120 * np.sin(2 * np.pi * 3.1 * t) + 60 * t
    phase = np.cumsum(2 * np.pi * f / SR)
    creak = (np.sign(np.sin(phase)) * 0.4 + np.sin(phase * 2.01) * 0.3) * np.exp(-((t - 0.25) / 0.2) ** 2) * 0.35
    creak = lowpass(creak, 2500)
    out = creak.copy()
    place(out, thump(70, 0.5, 0.9) * 1.6, 0.55)  # door hits the wall
    return out


def clock_fall():
    d = 1.6; out = np.zeros(int(d * SR))
    place(out, bell_strike(2350, 1.2, 1.4) * 0.8 + bell_strike(2490, 1.2, 1.2) * 0.6, 0.0)
    place(out, thump(140, 0.3, 1.2) * 1.2, 0.0)
    place(out, bell_strike(2350, 0.6, 1.0) * 0.35, 0.19)
    place(out, thump(180, 0.2, 0.8) * 0.6, 0.19)
    place(out, thump(200, 0.15, 0.6) * 0.3, 0.31)
    return out


def birds(d):
    buf = np.zeros(int(d * SR))
    at = 0.3
    while at < d - 1:
        n = rng.integers(2, 5); f0 = rng.uniform(3200, 5200)
        for k in range(n):
            dd = rng.uniform(0.05, 0.11); t = t_(dd)
            sweep = f0 * (1 + rng.uniform(-0.25, 0.25) * t / dd)
            ch = np.sin(np.cumsum(2 * np.pi * sweep / SR)) * np.sin(np.pi * t / dd) ** 2
            place(buf, ch * rng.uniform(0.4, 1), at + k * rng.uniform(0.09, 0.15))
        at += rng.uniform(0.9, 2.6)
    return buf


def room_tone(d):
    x = np.cumsum(rng.standard_normal(int(d * SR))); x -= np.convolve(x, np.ones(4800) / 4800, 'same')
    return x / np.max(np.abs(x)) * 0.25


# ---------------- MUSIC ----------------
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}


def hz(name):
    n, o = name[:-1], int(name[-1])
    return 440 * 2 ** ((NOTE[n] + 12 * (o - 4) - 9) / 12)


def pluck(f, d, bright=0.5):
    # Karplus-Strong plucked string
    n = int(d * SR); period = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, period); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % period]
        buf[i % period] = 0.5 * (buf[i % period] + buf[(i + 1) % period]) * (0.994 + 0.005 * bright)
    return out * np.minimum(1, np.arange(n) / 60)


def glock(f, d=1.2):
    t = t_(d)
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.1)) * np.exp(-t / 0.45)


def pad(freqs, d):
    t = t_(d)
    x = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t) for f in freqs)
    env = np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.8)
    return x * env / len(freqs)


def morning_theme(d=21.5):
    bpm = 96; beat = 60 / bpm; bar = beat * 4
    chords = [['C3', 'E3', 'G3', 'C4'], ['A2', 'E3', 'A3', 'C4'], ['F2', 'C3', 'F3', 'A3'], ['G2', 'D3', 'G3', 'B3']]
    melody = ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'D5', 'E5', 'C5', 'A4', 'C5', 'D5', 'B4', 'G4', 'B4']
    buf = np.zeros(int((d + 2) * SR))
    for b in range(int(d / bar) + 1):
        ch = chords[b % 4]
        place(buf, pad([hz(n) for n in ch[:3]], bar + 0.4) * 0.18, b * bar)
        for i in range(8):
            n = ch[[0, 2, 1, 3, 2, 3, 1, 2][i]]
            place(buf, pluck(hz(n) * 2, 1.2, 0.3) * 0.35, b * bar + i * beat / 2)
        if b >= 1:
            for i in range(4):
                place(buf, glock(hz(melody[(b * 4 + i) % 16])) * 0.16, b * bar + i * beat)
    buf = buf[:int(d * SR)]
    buf *= np.minimum(1, t_(d) / 1.5)
    return buf


def rush_theme(d=9.5):
    bpm = 152; beat = 60 / bpm
    bass = ['C3', 'C3', 'G2', 'G2', 'A2', 'A2', 'E2', 'G2', 'F2', 'F2', 'C3', 'C3', 'G2', 'G2', 'B2', 'D3']
    mel = ['C5', 'E5', 'G5', 'E5', 'F5', 'D5', 'B4', 'D5', 'E5', 'C5', 'A4', 'C5', 'D5', 'G5', 'F5', 'D5']
    buf = np.zeros(int((d + 2) * SR))
    for i in range(int(d / beat)):
        place(buf, pluck(hz(bass[i % 16]), 0.35, 0.1) * 0.6 * np.exp(-t_(0.35) / 0.12), i * beat)
        place(buf, thump(900, 0.05, 1.2) * 0.12, i * beat + beat / 2)  # woodblock
        if i % 2 == 0 or i % 8 == 7:
            place(buf, pluck(hz(mel[(i // 1) % 16]), 0.25, 0.8) * 0.45 * np.exp(-t_(0.25) / 0.08), i * beat)
    buf = buf[:int(d * SR)]
    return buf


if __name__ == '__main__':
    save('alarm_ring_1', alarm(4.8, 16, 1.0))
    save('alarm_ring_2', alarm(3.8, 22, 1.5))
    save('click', click())
    save('snore', snore())
    save('whoosh', whoosh())
    save('footsteps_run', footsteps(0, 2.6, 0.32))
    save('door', door())
    save('clock_fall', clock_fall())
    save('birds', birds(35))
    save('room_tone', room_tone(35))
    save('morning_theme', morning_theme(), 'music')
    save('rush_theme', rush_theme(), 'music')
