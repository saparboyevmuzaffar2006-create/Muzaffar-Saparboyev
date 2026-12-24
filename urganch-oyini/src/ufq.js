// To'silib qolgan narsani topish. Kamera atrofidagi yaqin devorlardan "ufq" yasaladi: har yo'nalishda devor qancha balandlikkacha to'sadi.
// Undan pastda, ya'ni devor ortida to'liq qolgan bino, odam yoki mashina chizilmaydi. three.js siz ishlaydi.
const { abs, min, max, hypot, floor, ceil } = Math, N = 1024, K = N / 4, QAT = [8, 12, 18, 26, 38, 54, 76], L = QAT.length, YOQ = -1e9;
/** Yo'nalish -> 0..N (burchak bilan bir tartibda o'sadi, lekin trigonometriyasiz) */
const burch = (x, z) => { const a = z / (abs(x) + abs(z) || 1e-9); return (x >= 0 ? a < 0 ? a + 4 : a : 2 - a) * K; };
const CO = new Float64Array(N + 1), SI = new Float64Array(N + 1); for (let i = 0; i <= N; i++) { const q = i / K, z = q < 1 ? q : q < 3 ? 2 - q : q - 4, x = q < 2 ? 1 - q : q - 3, l = hypot(x, z); CO[i] = abs(x / l); SI[i] = abs(z / l); }
export class Ufq {
  constructor() { this.H = Array.from({ length: L }, () => new Float32Array(N)); this.lu = new Float32Array(N); this.lt = new Float32Array(N); this.lk = new Int8Array(N); this.ru = new Float32Array(N); this.rt = new Float32Array(N); this.rk = new Int8Array(N); this.x = this.y = this.z = 1e9; this.bor = false; this.a = this.b = 0; this.w0 = 0; this.w1 = N; this.v0 = 0; this.v1 = N; }
  /** Kamera qaysi yo'nalishlarni ko'ryapti: m - kameraning dunyo matritsasi, tx va ty - yarim burchaklar tangensi. Hisoblangan oraliqdan chiqib ketgan bo'lsa true (qayta hisoblash kerak) */
  qara(m, tx, ty) {
    const fy = -m[9], uy = m[5]; let a = 1e9, b = -1e9; if (abs(fy) > uy * .95 / ty) { this.v0 = 0; this.v1 = N; } // oyoq osti yoki tepa kadrda: hamma yo'nalish
    else { const f = burch(-m[8], -m[10]); for (let i = 0; i < 4; i++) { const p = i & 1 ? tx : -tx, q = i & 2 ? ty : -ty; let d = burch(m[0] * p + m[4] * q - m[8], m[2] * p + m[6] * q - m[10]) - f; d -= N * floor(d / N + .5); if (d < a) a = d; if (d > b) b = d; } a = floor(f + a) - 3; b = ceil(f + b) + 3; const s = N * floor(a / N); this.v0 = a - s; this.v1 = b - s; }
    const { v0, v1, w0, w1 } = this; return !(w1 - w0 >= N || v0 >= w0 && v1 <= w1 || v0 + N >= w0 && v1 + N <= w1 || v0 - N >= w0 && v1 - N <= w1);
  }
  /** To'rtburchakning kameradan ko'rinadigan ikki chekkasi: this.a, this.b. Ichida bo'lsa false */
  #chek(x0, x1, z0, z1) {
    const x = this.x, z = this.z, i = x < x0 ? 0 : x > x1 ? 2 : 1, j = z < z0 ? 0 : z > z1 ? 2 : 1; let ax, az, bx, bz; if (i === 1 && j === 1) return false;
    if (i === 0) { ax = j === 0 ? x1 : x0; az = z0; bx = j === 2 ? x1 : x0; bz = z1; } else if (i === 2) { ax = j === 2 ? x0 : x1; az = z1; bx = j === 0 ? x0 : x1; bz = z0; } else if (j === 0) { ax = x1; bx = x0; az = bz = z0; } else { ax = x0; bx = x1; az = bz = z1; }
    this.a = burch(ax - x, az - z); this.b = burch(bx - x, bz - z); if (this.b < this.a) this.b += N; return true;
  }
  /** T: devorlar ro'yxati, har biri 6 ta son [o'q (0: z = q bo'ylab, 1: x = q bo'ylab), q, a, b, h+, h-]: h+ kamera q dan katta tomonda bo'lgandagi balandlik. Faqat kamera ko'rayotgan tomon (qara) va uning ikki yonidan ozgina hisoblanadi */
  qur(cx, cy, cz, T, n) {
    this.x = cx; this.y = cy; this.z = cz; const { H, lu, lt, lk, ru, rt, rk } = this; if (this.v1 - this.v0 > N - 60) { this.w0 = 0; this.w1 = N; } else { this.w0 = this.v0 - 28; this.w1 = this.v1 + 28; if (this.w0 < 0) { this.w0 += N; this.w1 += N; } } const { w0, w1 } = this;
    for (const h of H) h.fill(YOQ); lu.fill(2); ru.fill(-1);
    for (let t = 0; t < n; t += 6) {
      const ox = T[t], q = T[t + 1], a = T[t + 2], b = T[t + 3], D = (ox ? cx : cz) - q, top = D > 0 ? T[t + 4] : T[t + 5], d = abs(D); if (d < .05 || top < -90) continue; const h = top - cy; if (!(ox ? this.#chek(q, q, a, b) : this.#chek(a, b, q, q))) continue;
      const A = this.a, B = this.b, i0 = floor(A), i1 = ceil(B), tr = ox ? CO : SI; if (B - A < .3) continue;
      for (let s = -N; s <= N; s += N) for (let i = max(i0, w0 + s), e = min(i1, w1 + s); i < e; i++) {
        const m = i & N - 1, p = tr[m], r = tr[m + 1], mn = p < r ? p : r, uz = d / (mn + 1e-9); let k = 0; while (k < L && QAT[k] < uz) k++; if (k === L) continue; const v = h > 0 ? h * mn / d : h * (p < r ? r : p) / d;
        if (i >= A && i + 1 <= B) { if (v > H[k][m]) H[k][m] = v; } // yo'lak to'liq to'silgan
        else if (i < A && i + 1 <= B) { const u = A - i; if (u < lu[m] || u === lu[m] && v > lt[m]) { lu[m] = u; lt[m] = v; lk[m] = k; } } // o'ng tomoni to'silgan
        else if (i >= A) { const u = B - i; if (u > ru[m] || u === ru[m] && v > rt[m]) { ru[m] = u; rt[m] = v; rk[m] = k; } }
      }
    }
    for (let j = w0; j < w1; j++) { const i = j & N - 1; if (lu[i] <= ru[i] + 1e-3) { const k = max(lk[i], rk[i]), v = min(lt[i], rt[i]); if (v > H[k][i]) H[k][i] = v; } } // ikki devor burchagi bitta yo'lakda tutashgan
    for (let k = 1; k < L; k++) { const a = H[k - 1], b = H[k]; for (let j = w0; j < w1; j++) { const i = j & N - 1; if (a[i] > b[i]) b[i] = a[i]; } } this.bor = n > 0;
  }
  /** Shu quti devorlar ortida to'liq qolganmi. Shubha bo'lsa: yo'q */
  yopiq(x0, x1, z0, z1, top) {
    if (!this.bor) return false; const x = this.x, z = this.z, dn = hypot(max(x0 - x, 0, x - x1), max(z0 - z, 0, z - z1)); let k = L - 1; while (k >= 0 && QAT[k] > dn) k--; if (k < 0 || !this.#chek(x0, x1, z0, z1)) return false;
    const h = top - this.y, t = (h > 0 ? h / dn : h / hypot(max(x1 - x, x - x0), max(z1 - z, z - z0))) + .012, H = this.H[k], { w0, w1 } = this, a = floor(this.a) - 2, b = ceil(this.b) + 2; let n = 0; for (let s = -N; s <= N; s += N) for (let i = max(a, w0 + s), e = min(b, w1 + s); i < e; i++, n++) if (H[i & N - 1] < t) return false; return n > 0;
  }
}
