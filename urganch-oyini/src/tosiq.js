// 3D to'siqlar: balandligi bor devorlar, qavat pollari, zinapoyalar. Binolar yaqinlashganda qo'shiladi, uzoqlashganda olinadi
const K = 5, { floor, min, max, abs, hypot } = Math, kal = (i, j) => (i + 8000) * 16001 + j + 8000;
export class Tosiq {
  constructor() { this.b = new Map; this.p = new Map; this.id = new Map; }
  #joy(M, q, o) { for (let i = floor(q[0] / K), I = floor(q[1] / K); i <= I; i++) for (let j = floor(q[2] / K), J = floor(q[3] / K); j <= J; j++) { const k = kal(i, j); let l = M.get(k); if (!l) M.set(k, l = []); l.push(q); o.push(l, q); } }
  /** sol: [x0, x1, z0, z1, y0, y1], pol: [x0, x1, z0, z1, kx, kz, c0, ymin, ymax] (dunyo koordinatasida) */
  qosh(id, sol = [], pol = []) { this.ol(id); const o = []; for (const s of sol) this.#joy(this.b, s, o); for (const s of pol) this.#joy(this.p, s, o); this.id.set(id, o); }
  bor(id) { return this.id.has(id); }
  ol(id) { const o = this.id.get(id); if (!o) return; for (let i = 0; i < o.length; i += 2) { const l = o[i], k = l.indexOf(o[i + 1]); if (k >= 0) { l[k] = l.at(-1); l.pop(); } } this.id.delete(id); }
  box(x, z, w, d, y0 = -1, y1 = 9) { const id = 'q' + (this.n = (this.n || 0) + 1); this.qosh(id, [[x - w / 2, x + w / 2, z - d / 2, z + d / 2, y0, y1]]); return id; }
  /** Doirani devordan chiqaradi, tegsa normalni qaytaradi. qadam - ustiga chiqib ketsa bo'ladigan balandlik */
  push(p, r, y = p.y || 0, h = 1.6, qadam = .46) {
    let hit = null; const a = y + qadam, b = y + h;
    for (let t = 0; t < 3; t++) { let bor = false; const i0 = floor((p.x - r) / K), i1 = floor((p.x + r) / K), j0 = floor((p.z - r) / K), j1 = floor((p.z + r) / K);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const l = this.b.get(kal(i, j)); if (!l) continue; for (const s of l) {
        if (s[5] <= a || s[4] >= b) continue; const cx = max(s[0], min(p.x, s[1])), cz = max(s[2], min(p.z, s[3])); let dx = p.x - cx, dz = p.z - cz, d = hypot(dx, dz); if (d >= r - 1e-6) continue;
        if (d < 1e-4) { const e0 = p.x - s[0], e1 = s[1] - p.x, e2 = p.z - s[2], e3 = s[3] - p.z, m = min(e0, e1, e2, e3); dx = m === e0 ? -1 : m === e1 ? 1 : 0; dz = dx ? 0 : m === e2 ? -1 : 1; p.x += dx * (m + r); p.z += dz * (m + r); } else { dx /= d; dz /= d; p.x += dx * (r - d); p.z += dz * (r - d); } hit = { x: dx, z: dz }; bor = true; } }
      if (!bor) break; } return hit;
  }
  /** Burilgan to'rtburchak (yarim eni w, yarim bo'yi d, burchak a) y0..y1 oralig'ida biror to'siqqa tegadimi */
  tegadi(x, z, w, d, a, y0, y1) {
    const s = Math.sin(a), c = Math.cos(a), ex = abs(w * c) + abs(d * s), ez = abs(w * s) + abs(d * c); for (let i = floor((x - ex) / K), I = floor((x + ex) / K); i <= I; i++) for (let j = floor((z - ez) / K), J = floor((z + ez) / K); j <= J; j++) for (const b of this.b.get(kal(i, j)) || []) {
      if (b[5] <= y0 || b[4] >= y1 || b[1] <= x - ex || b[0] >= x + ex || b[3] <= z - ez || b[2] >= z + ez) continue; const hx = (b[1] - b[0]) / 2, hz = (b[3] - b[2]) / 2, X = (b[0] + b[1]) / 2 - x, Z = (b[2] + b[3]) / 2 - z; if (abs(X * c - Z * s) >= w + hx * abs(c) + hz * abs(s) || abs(X * s + Z * c) >= d + hx * abs(s) + hz * abs(c)) continue; return true; } return false;
  }
  /** Oyoq ostidagi eng baland yuza (y + qadam dan past) yoki null */
  yer(x, z, y, qadam = .5) { const l = this.p.get(kal(floor(x / K), floor(z / K))); let b = null; if (l) for (const s of l) if (x >= s[0] && x <= s[1] && z >= s[2] && z <= s[3]) { const h = max(s[7], min(s[8], s[4] * x + s[5] * z + s[6])); if (h <= y + qadam && (b === null || h > b)) b = h; } return b; }
  /** Oldinda tizza-ko'krak balandligidagi pol cheti bormi (baland supa, taxt, zina osti): uning ostiga kirib bo'lmaydi */
  tepa(x, z, y, a = .5, b = 1.3) { const l = this.p.get(kal(floor(x / K), floor(z / K))); if (l) for (const s of l) if (x >= s[0] && x <= s[1] && z >= s[2] && z <= s[3]) { const h = max(s[7], min(s[8], s[4] * x + s[5] * z + s[6])); if (h > y + a && h < y + b) return true; } return false; }
  /** a dan b gacha nur: to'siqqacha bo'lgan ulush (0..1). Kamera devor va shiftdan o'tmasligi uchun */
  nur(ax, ay, az, bx, by, bz, r = .12) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, kor = new Set; let t = 1; const n = max(1, Math.ceil(hypot(dx, dz) / (K * .5)));
    for (let q = 0; q <= n; q++) { const i = floor((ax + dx * q / n) / K), j = floor((az + dz * q / n) / K), k = kal(i, j); if (kor.has(k)) continue; kor.add(k);
      for (const s of this.b.get(k) || []) { let a = 0, b = t; const f = (o, d, l, h) => { if (abs(d) < 1e-7) { if (o < l || o > h) b = -1; return; } let p = (l - o) / d, u = (h - o) / d; if (p > u) [p, u] = [u, p]; a = max(a, p); b = min(b, u); }; f(ax, dx, s[0] - r, s[1] + r); if (b < a) continue; f(az, dz, s[2] - r, s[3] + r); if (b < a) continue; f(ay, dy, s[4] - r, s[5] + r); if (b >= a && a > 0) t = min(t, a); }
      for (const s of this.p.get(k) || []) { const h0 = s[4] * ax + s[5] * az + s[6], h1 = s[4] * bx + s[5] * bz + s[6], u = ay - h0, w = by - h1; if (u > 0 === w > 0) { if (u > 0 || w <= -r * 2.4) continue; } const q = u > 0 ? (u - r) / (u - w) : (u + r * 2.4) / (u - w); if (q < 0 || q > t) continue; const x = ax + dx * q, z = az + dz * q; if (x >= s[0] && x <= s[1] && z >= s[2] && z <= s[3]) t = max(0, q); } }
    return t;
  }
}
