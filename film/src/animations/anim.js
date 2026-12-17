// Deterministic animation helpers. Everything in the film is a pure function of time t (seconds),
// so any frame can be rendered independently and re-rendered identically.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOut = (t) => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
export const easeIn = (t) => { t = clamp(t); return t * t * t; };
export const easeOutBack = (t) => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

// 0 -> 1 between t0 and t1 with easing
export const ramp = (t, t0, t1, ease = smooth) => ease((t - t0) / (t1 - t0));

// Keyframe track: keys = [[time, value], ...]; value may be number or array. Eased per segment.
export function track(t, keys, ease = easeInOut) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const k = ease((t - t0) / (t1 - t0));
      return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], k)) : lerp(v0, v1, k);
    }
  }
  return keys[keys.length - 1][1];
}

// Smooth deterministic noise (sum of sines) for idle motion / handheld camera.
export function wobble(t, seed = 0, freq = 1) {
  return (Math.sin(t * 1.3 * freq + seed * 12.9898) * 0.5 +
          Math.sin(t * 2.17 * freq + seed * 78.233) * 0.3 +
          Math.sin(t * 3.71 * freq + seed * 37.719) * 0.2);
}

// Natural blinking: returns lid closure 0..1 with blinks at pseudo-random intervals.
export function blink(t, seed = 0) {
  let acc = 0.6 + seed * 0.37;
  let i = 0;
  while (acc < t + 1) {
    const d = t - acc;
    if (d >= 0 && d < 0.16) return Math.sin((d / 0.16) * Math.PI);
    i++;
    acc += 2.2 + 2.6 * Math.abs(Math.sin(i * 12.345 + seed * 4.1));
  }
  return 0;
}

// Lip-sync lookup from per-frame data produced by tools/lipsync.py
export function lipAt(lip, t, start) {
  if (!lip) return { open: 0, wide: 0, round: 0 };
  const f = (t - start) * lip.fps;
  if (f < 0 || f >= lip.frames.length - 1) return { open: 0, wide: 0, round: 0 };
  const i = Math.floor(f), k = f - i;
  const a = lip.frames[i], b = lip.frames[i + 1];
  return { open: lerp(a[0], b[0], k), wide: lerp(a[1], b[1], k), round: lerp(a[2], b[2], k) };
}
