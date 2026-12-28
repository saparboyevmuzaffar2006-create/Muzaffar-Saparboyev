# Dialog yozuvini gaplarga kesadi: python kes.py yozuv.wav "5.43,10.29,..." 1.2-12 1.3-00 ...  (raqamlar: jimlik boshlanadigan soniyalar)
import sys, os, numpy as np, soundfile as sf
x, sr = sf.read(sys.argv[1]); C = [float(v) for v in sys.argv[2].split(',')]; K = sys.argv[3:]; assert len(K) == len(C) + 1; H = os.path.dirname(os.path.abspath(__file__)); a = 0
for k, c in zip(K, C + [len(x) / sr]):
    b = int(c * sr) + int(.05 * sr); y = x[a:b]; n = np.flatnonzero(np.abs(y) > .004); y = y[max(0, n[0] - int(.05 * sr)):]; sf.write(f'{H}/ovoz/{k}.wav', y, sr); print(k, round(len(y) / sr, 2)); a = b
