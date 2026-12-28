# Eski ovozdan gapning keraklisini oladi: python qirq.py 2.5-22 "0-0.66,7.3-9.7"  (gap ichidagi soniyalar) → ovoz/2.5-22.wav
import sys, os, json, subprocess, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); V = H + '/../pixel-videos/voice'; k, r = sys.argv[1:3]; d, i = k.split('-'); SR = 48000; b = json.load(open(f'{V}/lines_{d}.json'))[int(i)]['start']; P = []
for q in r.split(','):
    a, e = map(float, q.split('-')); y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(b + a), '-t', str(e - a), '-i', f'{V}/d_{d}.opus', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy(); f = 480; y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); P += [y, np.zeros(int(.3 * SR), np.float32)]
sf.write(f'{H}/ovoz/{k}.wav', np.concatenate(P[:-1]), SR); print(k, round(sum(map(len, P[:-1])) / SR, 2))
