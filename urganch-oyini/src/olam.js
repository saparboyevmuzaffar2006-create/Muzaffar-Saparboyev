// Olam: minglab binoni telefonda chizadigan dvigatel. Uzoqdagisi oddiy (lod 2), yaqindagisi batafsil (lod 0), yonidagisining ichi ham chiziladi.
// Geometriya ishchi oqimda (assets/ishchi.js) yasaladi. Eshik va liftlar ham shu yerda yuradi.
import * as T from 'three';
import { devorMat, shishaMat } from './tekstura.js';
import { Tosiq } from './tosiq.js';
import { fayl } from './fayl.js';
import { Ufq } from './ufq.js';
const { floor, min, max, abs, hypot, round, sqrt, ceil } = Math, GR = [40, 120], UZ = [200, 640];
const cs = [[1, 0], [0, 1], [-1, 0], [0, -1]], kal = (i, j) => (i + 4000) * 8001 + j + 4000;

// ---------- ishchi oqim ----------
let kod = null; const ishKod = async () => kod ||= await fetch(fayl('assets/ishchi.js')).then(r => { if (!r.ok) throw new Error('ishchi.js'); return r.text(); });
class Ishchi {
  constructor(on) { this.on = on; this.nav = new Map; this.band = 0; this.w = null; }
  async och() { const t = await ishKod(); try { const w = new Worker(URL.createObjectURL(new Blob([t], { type: 'text/javascript' }))); await new Promise((ok, xato) => { const v = setTimeout(() => xato(new Error('ishchi javob bermadi')), 6000); w.onerror = e => { clearTimeout(v); xato(e); }; w.onmessage = () => { clearTimeout(v); ok(); }; w.postMessage({ k: 'ora:4:x', l: 2 }); }); w.onerror = e => console.error('ishchi', e.message); w.onmessage = e => this.keldi(e.data); this.w = w; } catch (e) { // worker ochilmasa, o'sha kod asosiy oqimda ishlaydi
      const s = { postMessage: m => queueMicrotask(() => this.keldi(m)) }; new Function('self', t)(s); this.w = { postMessage: m => setTimeout(() => s.onmessage({ data: m }), 0) }; } }
  sora(k, l, d) { const n = k + '|' + l, o = this.nav.get(n); if (o) { if (!o.y) o.d = min(o.d, d); return; } this.nav.set(n, { k, l, d }); this.yur(); }
  yur() { while (this.w && this.band < 3) { let b = null; for (const o of this.nav.values()) if (!o.y && (!b || o.d < b.d)) b = o; if (!b) return; b.y = 1; this.band++; this.w.postMessage({ k: b.k, l: b.l }); } }
  keldi(m) { this.band--; this.nav.delete(m.k + '|' + m.l); if (m.x) console.error('Qolip', m.k, m.l, m.x); this.on(m); this.yur(); }
}
export const bufer = b => { const g = new T.BufferGeometry, f = (k, a, s, n) => g.setAttribute(k, new T.BufferAttribute(a, s, n)); f('position', b.p, 3); f('normal', b.n, 4, true); f('uv', b.u, 2); f('color', b.c, 4, true); f('aux', b.a, 4, false); g.setIndex(new T.BufferAttribute(b.i, 1)); g.boundingSphere = new T.Sphere(new T.Vector3, 1e5); return g; };
/** Uchburchaklarni balandlik bo'yicha saraydi: oynani qavatlab ko'rsatish uchun */
function saralash(b) { const n = b.i.length / 3, y = new Float32Array(n), o = Array.from({ length: n }, (_, i) => i); for (let i = 0; i < n; i++) y[i] = (b.p[b.i[i * 3] * 3 + 1] + b.p[b.i[i * 3 + 1] * 3 + 1] + b.p[b.i[i * 3 + 2] * 3 + 1]) / 3; o.sort((p, q) => y[p] - y[q]); const I = new b.i.constructor(b.i.length), Y = new Float32Array(n); o.forEach((k, i) => { I[i * 3] = b.i[k * 3]; I[i * 3 + 1] = b.i[k * 3 + 1]; I[i * 3 + 2] = b.i[k * 3 + 2]; Y[i] = y[k]; }); b.i = I; return Y; }
const past = (Y, v) => { let a = 0, b = Y.length; while (a < b) { const m = a + b >> 1; Y[m] < v ? a = m + 1 : b = m; } return a; };

const M4 = new T.Matrix4, M5 = new T.Matrix4, M6 = new T.Matrix4, KA = new T.Vector3, KB = new T.Vector3, V1 = new T.Vector3(1, 1, 1), QQ = new T.Quaternion, VV = new T.Vector3, UP = new T.Vector3(0, 1, 0);
export class Olam {
  /** o: { qulf(joy, eshik): yopiqmi, odamlar(): yaqindagi odamlar [[x, y, z]], xira() } */
  constructor(scene, o = {}) {
    this.o = o; this.g = new T.Group; scene.add(this.g); this.dev = devorMat(); this.sha = shishaMat(); this.suv = new T.MeshStandardMaterial({ color: 0x2f7f8a, roughness: .06, metalness: .1, envMapIntensity: 1.4 });
    this.tos = new Tosiq; this.set = [new Map, new Map]; this.guruh = new Map; this.geo = new Map; this.ol = new Map; this.mesh = new Map; this.faol = []; this.ichki = new Map; this.esh = new Map; this.lift = new Map; this.sif = 1; this.px = 1e9; this.pz = 1e9; this.vaqt = 0; this.mod = new Map;
    this.ish = new Ishchi(m => this.#keldi(m)); this.fr = new T.Frustum; this.sph = new T.Sphere; this.oxir = 0; this.kechik = []; this.ufq = new Ufq; this.dv = new Float64Array(6 * 2048); this.dn = 0; this.uv = 0; this.ue = 1; this.chet = [];
  }
  /** Boshlang'ich yuklash: ishchi va barcha qoliplarning uzoq ko'rinishi (o'lchami ham shundan) */
  async yukla(keys, on = () => { }) { await this.ish.och(); let n = 0; await Promise.all([...new Set(keys)].map(k => this.kut(k, 2, 0).then(() => on(++n)))); }
  kut(k, l, d = 0) { const g = this.geo.get(k + '|' + l); if (g?.st > 1) return Promise.resolve(g.st === 2 ? g : null); return new Promise(ok => { const n = k + '|' + l, q = this.kutq ||= new Map; if (!q.has(n)) q.set(n, []); q.get(n).push(ok); this.#sora(k, l, d); }); }
  #sora(k, l, d) { const n = k + '|' + l, g = this.geo.get(n); if (g) return g; if (this.mod.has(k)) { const m = this.mod.get(k), g = { st: 2, k, l, g: m.g, q: { sol: m.sol || [], pol: [], nuq: [], esh: [], lif: [] }, ich: [], model: m }; this.geo.set(n, g); this.kutq?.get(n)?.forEach(f => f(g)); return g; } this.geo.set(n, { st: 1, k, l }); this.ish.sora(k, l, d); }
  /** GLB jihozni ham qolip sifatida ishlatish: g = [{ geo, mat }] */
  model(k, g, olch, sol) { this.mod.set(k, { g, sol }); this.ol.set(k, olch); }
  #keldi(m) {
    const n = m.k + '|' + m.l; if (m.x) { this.geo.set(n, { st: 3 }); this.kutq?.get(n)?.forEach(f => f(null)); this.kutq?.delete(n); return; }
    const G = { st: 2, k: m.k, l: m.l, g: {}, q: { sol: m.sol, pol: m.pol, nuq: m.nuq, esh: m.esh, lif: m.lif }, toq: m.toq, v: this.vaqt }; const B = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; G.ich = [];
    for (const k in m.b) { const b = m.b[k]; if (!k.startsWith('ich')) for (let i = 0; i < b.p.length; i += 3) { const x = b.p[i], y = b.p[i + 1], z = b.p[i + 2]; if (x < B[0]) B[0] = x; if (x > B[1]) B[1] = x; if (z < B[2]) B[2] = z; if (z > B[3]) B[3] = z; if (y < B[4]) B[4] = y; if (y > B[5]) B[5] = y; }
      if (k.startsWith('ich')) { let a = 1e9, c = -1e9; for (let i = 1; i < b.p.length; i += 3) { if (b.p[i] < a) a = b.p[i]; if (b.p[i] > c) c = b.p[i]; } G.ich.push({ k, i: +k.slice(3), y0: a, y1: c, b }); continue; } if (m.l === 0 && (k === 'och' || k === 'sha')) G['y' + k] = saralash(b); G.g[k] = bufer(b); }
    G.ich.sort((a, b) => a.y0 - b.y0); if (!this.ol.has(m.k)) { const O = B[1] < B[0] ? m.o : B; if (O[1] >= O[0]) this.ol.set(m.k, O); } this.geo.set(n, G); G.tepa = B[5]; this.oxir = 0; this.kutq?.get(n)?.forEach(f => f(G)); this.kutq?.delete(n);
  }
  // ---------- joylashtirish ----------
  /** Guruh joylaydi (bor bo'lsa almashtiradi). L: [{ k, x, y, z, r: 0..3 yoki a: burchak, c: rang, id }] */
  qoy(id, L) {
    this.olib(id); const l = []; for (const p of L) { if (!this.ol.has(p.k)) { this.kut(p.k, 2, 50).then(() => { if (this.guruh.get(id) === l && this.ol.has(p.k)) { l.push(this.#tayyor(p, id)); this.oxir = 0; } }); continue; } l.push(this.#tayyor(p, id)); } this.guruh.set(id, l); this.oxir = 0; return l;
  }
  #tayyor(p, id) {
    const B = this.ol.get(p.k), y = p.y ?? .15, q = { ...p, y, g: id, lod: -1, k0: p.k0 || p.k }; let c, s; if (p.a !== undefined) { c = Math.cos(p.a); s = Math.sin(p.a); } else [c, s] = cs[p.r || 0]; q.c = c; q.s = s; const X = [B[0], B[1]].flatMap(x => [B[2], B[3]].map(z => p.x + x * c + z * s)), Z = [B[0], B[1]].flatMap(x => [B[2], B[3]].map(z => p.z - x * s + z * c)); q.b = [min(...X), max(...X), min(...Z), max(...Z), y + B[4], y + B[5]];
    q.cx = (q.b[0] + q.b[1]) / 2; q.cz = (q.b[2] + q.b[3]) / 2; q.cy = (q.b[4] + q.b[5]) / 2; q.R = hypot(q.b[1] - q.b[0], q.b[3] - q.b[2], q.b[5] - q.b[4]) / 2; const S = max(B[1] - B[0], B[3] - B[2], B[5] - B[4]); q.S = S; q.yas = B[5] - B[4] < .7 ? 30 : 0; q.uk = -1; const u = p.uz || 1; q.d0 = max(16, min(60, S * 1.1 + 15)) * u; q.d1 = max(40, min(175, S * 5 + 26)) * u; q.d2 = max(70, min(UZ[1], S * 21 + 40)) * u; const v = p.m || 1; q.e = new Float32Array([c * v, 0, -s * v, 0, 0, v, 0, 0, s * v, 0, c * v, 0, p.x, y, p.z, 1]);
    const t = p.c ?? 1; q.rg = Array.isArray(t) ? t : [t, t, t]; q.t = S > 11 ? 1 : 0; const G = GR[q.t]; q.kj = kal(floor(q.cx / G), floor(q.cz / G)); let l = this.set[q.t].get(q.kj); if (!l) this.set[q.t].set(q.kj, l = []); l.push(q); return q;
  }
  olib(id) { const l = this.guruh.get(id); if (!l) return; for (const p of l) { const a = this.set[p.t].get(p.kj), i = a.indexOf(p); if (i >= 0) a.splice(i, 1); p.yoq = 1; this.tos.ol(p); this.#ichdan(p); this.esh.delete(p); this.lift.delete(p); } this.guruh.delete(id); this.faol = this.faol.filter(p => !p.yoq); this.oxir = 0; }
  // ---------- tanlash: qaysi bino qaysi ko'rinishda ----------
  #tanla(P) {
    const L = [], sif = this.sif; this.px = P.x; this.pz = P.z;
    for (let t = 0; t < 2; t++) { const G = GR[t], R = UZ[t] * (t ? min(1, sif * 1.05) : sif), i0 = floor((P.x - R) / G), i1 = floor((P.x + R) / G), j0 = floor((P.z - R) / G), j1 = floor((P.z + R) / G);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const l = this.set[t].get(kal(i, j)); if (l) for (const p of l) {
        const b = p.b, d = hypot(max(b[0] - P.x, 0, P.x - b[1]), max(b[2] - P.z, 0, P.z - b[3])), h = (k, v) => d < v * sif * (p.lod >= 0 && p.lod <= k ? 1.1 : 1); p.d = d; let w = h(0, p.d0) ? 0 : h(1, p.d1) ? 1 : h(2, p.d2) ? 2 : 3; if (p.faqat !== undefined && d > p.faqat) w = 3; if (w === 3) { if (p.lod >= 0) { p.lod = -1; this.#ichdan(p); this.esh.delete(p); this.tos.ol(p); } continue; }
        while (w < 3) { const k = w ? p.k : p.k0, g = this.geo.get(k + '|' + w); if (g?.st === 2) { g.v = this.vaqt; break; } if (!g) this.#sora(k, w, d); if (g?.st === 3 && w === 2) break; w++; } if (w === 3) { const g = this.geo.get(p.k + '|1') || this.geo.get(p.k0 + '|0'); if (g?.st === 2) w = g.l; else continue; } const G0 = this.geo.get((w ? p.k : p.k0) + '|' + w); if (G0?.st !== 2) continue; if (p.ich && p.G !== G0) this.#ichdan(p); p.lod = w; p.G = G0; L.push(p);
        if (d < 62 && !this.tos.bor(p) && !p.sir) { const g = this.geo.get(p.k0 + '|0'); if (g?.st === 2) this.tos.qosh(p, ...this.#dunyoga(p, g.q)); else if (!g) this.#sora(p.k0, 0, d); } else if (d > 95 && this.tos.bor(p)) this.tos.ol(p);
        const ik = w === 0 && p.G.ich.length && d < (this.ichki.has(p) ? 27 : 21); if (ik && !this.ichki.has(p)) this.#ichga(p); else if (!ik && this.ichki.has(p)) this.#ichdan(p);
      } } }
    L.sort((a, b) => a.d - b.d); this.faol = L; this.oxir = this.vaqt; this.#devorlar(); if (this.vaqt - (this.toz || 0) > 20) this.#tozala();
  }
  #dunyoga(p, q) { const { c, s, x, y, z } = p, r = (a, b, d, e) => { const X = [[a, d], [b, e]].map(([u, v]) => x + u * c + v * s), Z = [[a, d], [b, e]].map(([u, v]) => z - u * s + v * c); return [min(...X), max(...X), min(...Z), max(...Z)]; }; return [q.sol.map(b => [...r(b[0], b[1], b[2], b[3]), b[4] + y, b[5] + y]), q.pol.map(b => { const kx = b[4] * c + b[5] * s, kz = -b[4] * s + b[5] * c; return [...r(b[0], b[1], b[2], b[3]), kx, kz, b[6] - kx * x - kz * z + y, b[7] + y, b[8] + y]; })]; }
  /** Yaqin binolarning ko'rinishni to'sadigan devorlari dunyo o'qlarida: [o'q, q, a, b, h+, h-] (ufq.js) */
  #devorlar() {
    let n = 0; const D = this.dv; for (const p of this.faol) {
      if (p.d > 62 || n > D.length - 6) break; const T = p.G.toq; if (!T || p.a !== undefined || p.m || p.y > .4) continue; const { x, z, y, c, s } = p, k = p.ich ? 6 : 4, tik = abs(c) > .5;
      for (let i = 0; i < T.length && n < D.length; i += 8) { const ox = T[i], q = T[i + 1], a = T[i + 2], b = T[i + 3], hp = T[i + k], hm = T[i + k + 1]; if (hp < 1.2 && hm < 1.2) continue; const v = ox ? (tik ? c : s) : tik ? c : -s, musb = ox ? (tik ? c : -s) : tik ? c : s; D[n] = tik ? ox : 1 - ox; D[n + 1] = D[n] ? x + (ox ? q * c : q * s) : z + (ox ? -q * s : q * c); const o = D[n] ? z : x, A = o + a * v, B = o + b * v; D[n + 2] = min(A, B); D[n + 3] = max(A, B); D[n + 4] = y + (musb > 0 ? hp : hm); D[n + 5] = y + (musb > 0 ? hm : hp); n += 6; }
    } this.dn = n; this.ue = 1;
  }
  /** Kamera joyidan qaraganda shu quti yaqin devorlar ortida to'liq qolganmi */
  yashirin(x0, x1, z0, z1, top) { return this.ufq.yopiq(x0, x1, z0, z1, top); }
  /** Uzoq vaqt kerak bo'lmagan batafsil geometriyani xotiradan bo'shatadi */
  #tozala() { this.toz = this.vaqt; const bor = new Set(this.faol.map(p => p.G)); let n = 0; for (const g of this.geo.values()) if (g.st === 2 && !g.model) for (const k in g.g) n += g.g[k].index.count; if (n < 1.6e6) return; for (const [k, g] of this.geo) if (g.st === 2 && g.l < 2 && !g.model && !bor.has(g) && this.vaqt - g.v > 40) { for (const q in g.g) { g.g[q].dispose(); const w = this.mesh.get(k + '|' + q); if (w) { this.g.remove(w.m); w.m.dispose(); this.mesh.delete(k + '|' + q); } } this.geo.delete(k); } }
  // ---------- yaqin bino ichi ----------
  #ichga(p) {
    const G = p.G, g = new T.Group; g.matrixAutoUpdate = false; g.matrix.fromArray(p.e); g.matrixWorldNeedsUpdate = true; const I = { g, q: [], a: -1, b: -1 }; for (const i of G.ich) { i.geo ||= bufer(i.b); const m = new T.Mesh(i.geo, this.dev); m.castShadow = m.receiveShadow = true; m.visible = false; m.matrixAutoUpdate = false; g.add(m); I.q.push(m); }
    for (const [k, mat] of [['sha', this.sha], ['och', this.dev], ['och', this.dev]]) if (G.g[k]) { const b = G.g[k], ge = new T.BufferGeometry; for (const a in b.attributes) ge.setAttribute(a, b.attributes[a]); ge.setIndex(b.index); ge.boundingSphere = b.boundingSphere; const m = new T.Mesh(ge, mat); m.matrixAutoUpdate = false; if (k === 'sha') m.renderOrder = 3; g.add(m); (I[k] ||= []).push(m); }
    this.g.add(g); this.ichki.set(p, I); p.ich = I; this.#qavat(p, this.P); if (G.q.lif.length && !this.lift.has(p)) this.lift.set(p, G.q.lif.map((l, i) => this.#liftYasa(p, l, i)));
  }
  #ichdan(p) { const I = this.ichki.get(p); if (!I) return; this.g.remove(I.g); this.ichki.delete(p); p.ich = null; const L = this.lift.get(p); if (L) { for (const l of L) { this.g.remove(l.m); this.tos.ol(l); for (const e of l.esh) this.tos.ol(e); } this.lift.delete(p); } }
  /** O'yinchi turgan qavat va uning yonidagilarini ko'rsatadi */
  #qavat(p, P) {
    const I = p.ich, Q = p.G.ich, y = P.y - p.y; let f = 0; for (let i = 0; i < Q.length; i++) if (Q[i].y0 <= y + 1) f = i; const ich = p.d < .5, a = ich ? max(0, f - 1) : max(0, min(f, Q.length - 1) - (f ? 1 : 0)), b = min(Q.length - 1, ich ? f + 1 : f + 1); p.qav = [Q[a].y0 - .3, Q[b].y1 + .3]; if (I.a === a && I.b === b) return; I.a = a; I.b = b; I.q.forEach((m, i) => { m.visible = i >= a && i <= b; });
    const kes = (Y, n) => [past(Y, a ? Q[a].y0 - .2 : -99), past(Y, b < Q.length - 1 ? Q[b + 1].y0 - .2 : 1e5)], G = p.G; if (I.sha) { const [u, v] = kes(G.ysha); I.sha[0].geometry.setDrawRange(u * 3, (v - u) * 3); I.sha[0].visible = v > u; } if (I.och) { const [u, v] = kes(G.yoch); I.och[0].geometry.setDrawRange(0, u * 3); I.och[0].visible = u > 0; I.och[1].geometry.setDrawRange(v * 3, (G.yoch.length - v) * 3); I.och[1].visible = v < G.yoch.length; }
  }
  // ---------- chizish ro'yxati ----------
  #oq(n, geo, mat, soya) { let w = this.mesh.get(n); if (!w) this.mesh.set(n, w = { n: 0, ns: 0, nk: 0, cap: 0, geo, mat, soya }); return w; }
  #qosh(w, e, rg, yaqin, d) { if (w.n >= w.cap) this.#kat(w); if (!w.n) w.yq = d; e.length === 16 ? w.a.set(e, w.n * 16) : 0; if (w.r) { const o = w.n * 3; w.r[o] = rg[0]; w.r[o + 1] = rg[1]; w.r[o + 2] = rg[2]; } w.n++; if (yaqin) w.ns = w.n; }
  #kat(w) {
    const cap = max(8, w.cap * 2), m = new T.InstancedMesh(w.geo, w.mat, cap), old = w.m; m.frustumCulled = false; m.matrixAutoUpdate = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); if (w.mat === this.dev) { m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); m.instanceColor.setUsage(T.DynamicDrawUsage); if (old) m.instanceColor.array.set(old.instanceColor.array); w.r = m.instanceColor.array; } if (old) { m.instanceMatrix.array.set(old.instanceMatrix.array); this.g.remove(old); old.dispose(); }
    m.receiveShadow = true; m.renderOrder = w.mat === this.sha ? 3 : 0; m.onBeforeShadow = () => { m.count = w.ns; w.su = w.ns > 0; }; m.onAfterShadow = () => { m.count = w.nk; }; w.m = m; w.a = m.instanceMatrix.array; w.cap = cap; this.g.add(m);
  }
  /** Bitta binoni ro'yxatga qo'shadi (soya: soya tushiradimi, dd: chizish navbati uchun masofa, chet: kadrdan tashqarida) */
  #chiz(p, soya, dd, od, dt, chet) {
    const G = p.G; if (G.model) { G.model.g.forEach((m, i) => { this.#qosh(this.#oq(p.k + '|m' + i, m.geo, m.mat, 1), p.e, p.rg, p.d < 30, dd); }); return; }
    const N = G.ws ||= Object.keys(G.g).filter(k => k !== 'sha').map(k => [k, `${G.k}|${G.l}|${k}`]); for (const [k, n] of N) { if (p.ich && k === 'och' || chet && k === 'suv') continue; this.#qosh(this.#oq(n, G.g[k], k === 'suv' ? this.suv : this.dev, k !== 'suv'), p.e, p.rg, soya, dd); }
    if (p.lod === 0) { if (p.ich) this.#qavat(p, this.P); if (G.q.esh.length && p.d < 48) this.#eshiklar(p, od, dt); }
  }
  /** Har kadrda: P - o'yinchi {x, y, z}, cam - kamera. Diqqat: three.js soya tushirgan nusxalarni keyingi kadrda faqat soya chizayotganda yangilaydi, shuning uchun soyadan chiqqan to'r yana bir kadr soya ro'yxatida turadi (su), aks holda binolar bir lahza eski joyida ko'rinadi */
  yur(dt, P, cam) {
    this.vaqt += dt; this.P = P; this.kam = cam.position; if (this.oxir === 0 || this.vaqt - this.oxir > .3 || hypot(P.x - this.px, P.z - this.pz) > 3) this.#tanla(P);
    for (const w of this.mesh.values()) w.n = w.ns = 0; cam.updateMatrixWorld(); M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.fr.setFromProjectionMatrix(M4); const S = this.sph, od = this.o.odamlar?.() || [[P.x, P.y, P.z]], U = this.ufq, K = cam.position, ky = 1 / cam.projectionMatrix.elements[5], kx = 1 / cam.projectionMatrix.elements[0], ch = this.chet; let nc = 0; if (U.qara(cam.matrixWorld.elements, kx, ky) || this.ue || abs(K.x - U.x) + abs(K.y - U.y) + abs(K.z - U.z) > .12) { this.ue = 0; this.uv++; U.qur(K.x, K.y, K.z, this.dv, this.dn); } const uv = this.uv;
    for (const p of this.faol) {
      S.center.set(p.cx, p.cy, p.cz); S.radius = p.R; const kor = this.fr.intersectsSphere(S); if (!kor && p.d > 34) continue; const G = p.G, y = p.d < 56 && p.lod < 2, dd = p.d + p.yas; if (!y) { if (p.uk !== uv) { const b = p.b; p.uk = uv; p.yop = U.yopiq(b[0] - .4, b[1] + .4, b[2] - .4, b[3] + .4, max(b[5], p.y + (G.tepa || 0)) + .15); } if (p.yop) continue; } if (!kor && p.lod === 0) { ch[nc++] = p; continue; }
      this.#chiz(p, y, dd, od, dt);
    }
    // Kadrdan tashqaridagi, faqat soyasi kerak bo'lganlar oxirida: ular asosiy rasmda chizilmaydi (nk), soyada chiziladi (ns)
    for (const w of this.mesh.values()) w.nk = w.n; for (let i = 0; i < nc; i++) { const p = ch[i]; this.#chiz(p, p.d < 56, p.d + p.yas, od, dt, 1); } ch.length = nc;
    for (const L of this.lift.values()) for (const l of L) this.#liftYur(l, dt, P);
    for (const [k, w] of this.mesh) { if (!w.m) continue; w.m.count = w.nk; w.m.yq = w.yq; w.m.visible = w.n > 0; w.m.castShadow = w.soya && (w.ns > 0 || !!w.su); if (w.n) { w.m.instanceMatrix.clearUpdateRanges(); w.m.instanceMatrix.addUpdateRange(0, w.n * 16); w.m.instanceMatrix.needsUpdate = true; if (w.r) { w.m.instanceColor.clearUpdateRanges(); w.m.instanceColor.addUpdateRange(0, w.n * 3); w.m.instanceColor.needsUpdate = true; } } }
  }
  // ---------- eshiklar ----------
  #eshiklar(p, od, dt) {
    let H = this.esh.get(p); if (!H) this.esh.set(p, H = p.G.q.esh.map(e => ({ e, k: 0, X: p.x + e.x * p.c + e.z * p.s, Z: p.z - e.x * p.s + e.z * p.c, Y: p.y + e.y })));
    for (const h of H) { const e = h.e; if (e.ich && !p.ich) continue; if (e.ich && (e.y < p.qav[0] || e.y > p.qav[1])) continue; const dar = e.tur[0] === 'd', rol = e.tur === 'rol', R = dar ? 3 : rol ? 5 : 2.1; let yaq = false; for (const o of od) if (abs(o[1] - h.Y) < 1.9 && hypot(o[0] - h.X, o[2] - h.Z) < (o[3] && (dar || rol) ? 4.8 : R)) { yaq = true; break; }
      const q = yaq && this.o.qulf?.(p, e); if (q && !h.q) { h.q = 1; const W = e.w / 2, a = abs(p.c * Math.cos(e.ry) - p.s * Math.sin(e.ry)) > .7, w = a ? W : .12, d = a ? .12 : W; this.tos.qosh(h, [[h.X - w, h.X + w, h.Z - d, h.Z + d, h.Y - .1, h.Y + e.h]]); } else if (!q && h.q) { h.q = 0; this.tos.ol(h); } const t = yaq && !q ? 1 : 0; if (h.k !== t) h.k = t > h.k ? min(1, h.k + dt * (dar ? 1.1 : 2.6)) : max(0, h.k - dt * (dar ? .9 : 1.7));
      const o = h.k * h.k * (3 - 2 * h.k), n = e.ikki ? 2 : 1, w = e.w / n; for (let i = 0; i < n; i++) { M5.makeRotationY(e.ry).setPosition(e.x, e.y + (rol ? o * e.h * .93 : 0), e.z); M4.fromArray(p.e).multiply(M5); M5.makeRotationY(rol ? 0 : i ? Math.PI - o * 1.45 : o * 1.45).setPosition(i ? e.w / 2 : -e.w / 2, 0, 0); if (rol) M5.scale(VV.set(1, 1 - o * .9, 1)); M4.multiply(M5); if (!rol && h.k > .2 && p.d < 6 && this.#tosdi(w, e.h)) continue; const k = `esh:${e.tur}:${w.toFixed(2)}:${e.h.toFixed(2)}`, G = this.geo.get(k + '|0'); if (G?.st !== 2) { if (!G) this.#sora(k, 0, p.d); continue; } G.v = this.vaqt; for (const g in G.g) this.#qosh(this.#oq(k + '|0|' + g, G.g[g], g === 'sha' ? this.sha : this.dev, g !== 'sha'), M4.elements, [1, 1, 1], p.d < 30, p.d); } }
  }
  /** Ochiq eshik tabaqasi (M4) kamera bilan o'yinchi orasiga tushib qoldimi: unda chizilmaydi, o'yinchi ko'rinib turadi */
  #tosdi(w, h) { const P = this.P, a = KA.copy(this.kam).applyMatrix4(M6.copy(M4).invert()), b = KB.set(P.x, P.y + 1.1, P.z).applyMatrix4(M6); if (a.z > 0 === b.z > 0) return false; const t = a.z / (a.z - b.z), x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; return x > -.3 && x < w + .3 && y > -.4 && y < h + .4; }
  /** Yopiq turgan eshik va darvoza kamerani to'sadimi: a dan b gacha nurning ulushi (t dan oshmaydi) */
  eshikNur(ax, ay, az, bx, by, bz, t = 1) { for (const [p, H] of this.esh) { if (p.d > 9) continue; for (const h of H) { if (h.k > .55 || h.e.ich && !p.ich || abs(h.X - ax) > 9 || abs(h.Z - az) > 9) continue; const e = h.e, s = Math.sin(e.ry), c = Math.cos(e.ry), nx = s * p.c + c * p.s, nz = c * p.c - s * p.s, u = (ax - h.X) * nx + (az - h.Z) * nz, w = (bx - h.X) * nx + (bz - h.Z) * nz; if (u > 0 === w > 0) continue; const q = u / (u - w); if (q >= t) continue; const X = ax + (bx - ax) * q - h.X, Z = az + (bz - az) * q - h.Z, Y = ay + (by - ay) * q; if (abs(X * nz - Z * nx) < e.w / 2 + .1 && Y > h.Y - .1 && Y < h.Y + e.h + .15) t = max(.05, q - .06); } } return t; }
  // ---------- lift ----------
  #liftYasa(p, l, i) {
    const X = p.x + l.x * p.c + l.z * p.s, Z = p.z - l.x * p.s + l.z * p.c, k = `kabina:${l.w.toFixed(2)}:${l.d.toFixed(2)}`, m = new T.Group, L = { p, i, X, Z, w: l.w, d: l.d, c: Math.cos(l.ry) * p.c - Math.sin(l.ry) * p.s, s: Math.sin(l.ry) * p.c + Math.cos(l.ry) * p.s, Y: l.y.map(v => v + p.y), y: l.y[0] + p.y, q: 0, ga: -1, eshik: 0, kut: 0, m, id: `${p.g}:${i}`, esh: l.y.map(() => ({})), tabaqa: [] }; m.position.set(X, L.y, Z); m.rotation.y = Math.atan2(L.s, L.c); this.g.add(m);
    this.kut(k, 0, 0).then(G => { if (G) for (const g in G.g) { const q = new T.Mesh(G.g[g], this.dev); q.receiveShadow = true; m.add(q); } }); this.kut('kabeshik', 0, 0).then(G => { if (!G) return; for (let f = 0; f < l.y.length; f++) for (const s of [-1, 1]) { const q = new T.Mesh(G.g.dev, this.dev); q.userData = { f, s }; m.parent && this.g.add(q); L.tabaqa.push(q); q.visible = false; } }); return L;
  }
  /** Liftni f-qavatga yuborish. Kabinadagi hamma birga ko'tariladi */
  liftga(L, f) { if (f === L.q && L.ga < 0 || !L.Y[f]) return; L.ga = f; }
  #liftYur(L, dt, P) {
    const dx = P.x - L.X, dz = P.z - L.Z, u = dx * L.c - dz * L.s, v = dx * L.s + dz * L.c, ichida = abs(u) < L.w / 2 + .1 && abs(v) < L.d / 2 + .12, qav = L.Y.reduce((a, y, i) => abs(y - P.y) < abs(L.Y[a] - P.y) ? i : a, 0), oldida = !ichida && abs(u) < 1.1 && v > 0 && v < L.d / 2 + 2.1 && abs(L.Y[qav] - P.y) < 1.2; L.men = ichida && abs(P.y - L.y) < 1.4; L.old = oldida;
    if (oldida && L.ga < 0 && L.q !== qav && !L.bosh) L.ga = qav; if (L.ga >= 0 && L.ga !== L.q || L.ga >= 0 && abs(L.y - L.Y[L.ga]) > .01) { L.eshik = max(0, L.eshik - dt * 1.8); if (L.eshik === 0) { const t = L.Y[L.ga], q = t - L.y, vm = 2.6; L.v = min(vm, (L.v || 0) + dt * 2, sqrt(2 * 2 * abs(q)) + .15); const s = min(abs(q), L.v * dt) * Math.sign(q); L.y += s; if (L.men) P.y += s; if (abs(t - L.y) < .012) { L.y = t; L.q = L.ga; L.ga = -1; L.v = 0; if (L.men) P.y = t; this.o.lift?.(L); } } }
    else { L.ga = -1; const och = ichida || oldida && qav === L.q; L.eshik = och ? min(1, L.eshik + dt * 1.6) : max(0, L.eshik - dt * 1.1); }
    L.m.position.y = L.y; const r = Math.atan2(L.s, L.c); for (const q of L.tabaqa) { const { f, s } = q.userData, o = f === L.q && L.ga < 0 ? L.eshik : f === L.q ? L.eshik : 0, yaqin = abs(L.Y[f] - P.y) < 4.5; q.visible = yaqin; if (!yaqin) continue; const k = s * (.25 + o * .47), zz = L.d / 2 - .02; q.position.set(L.X + k * L.c + zz * L.s, L.Y[f], L.Z - k * L.s + zz * L.c); q.rotation.y = r; }
    this.tos.qosh(L, [], [[L.X - (abs(L.c) > .5 ? L.w : L.d) / 2, L.X + (abs(L.c) > .5 ? L.w : L.d) / 2, L.Z - (abs(L.c) > .5 ? L.d : L.w) / 2, L.Z + (abs(L.c) > .5 ? L.d : L.w) / 2, 0, 0, L.y, L.y, L.y]]);
    L.esh.forEach((e, f) => { const yop = !(f === L.q && L.eshik > .55); if (yop === !!e.y) return; e.y = yop; const zz = L.d / 2, a = abs(L.c) > .5, x = L.X + zz * L.s, z = L.Z + zz * L.c; yop ? this.tos.qosh(e, [[x - (a ? .6 : .08), x + (a ? .6 : .08), z - (a ? .08 : .6), z + (a ? .08 : .6), L.Y[f] - .05, L.Y[f] + 2.2]]) : this.tos.ol(e); });
  }
  /** Yaqindagi lift (oldida yoki ichida turgan bo'lsa) */
  liftim() { for (const L of this.lift.values()) for (const l of L) if (l.men || l.old) return l; return null; }
  // ---------- nuqtalar ----------
  /** r metr atrofidagi nuqtalar (tur bo'yicha): sotuvchi, kassa, otir, bekat, ... */
  nuqtalar(P, r, turlar) { const o = []; for (const p of this.faol) { if (p.d > r) break; const G = this.geo.get(p.k0 + '|0'); if (G?.st !== 2) continue; for (const n of G.q.nuq) { if (turlar && !turlar.includes(n.tur)) continue; const x = p.x + n.x * p.c + n.z * p.s, z = p.z - n.x * p.s + n.z * p.c, y = p.y + n.y; if (hypot(x - P.x, z - P.z) < r) o.push({ tur: n.tur, x, y, z, r: n.r, d: n.d, ry: n.ry + Math.atan2(p.s, p.c), p }); } } return o; }
  /** p atrofidagi binolarning to'siqlari yuklanganmi: yuklanmagan bo'lsa o'yinchi polni topa olmaydi */
  tayyormi(p) { for (const q of this.faol) { if (q.d > 40 && abs(p.x - this.px) < 4 && abs(p.z - this.pz) < 4) break; if (q.sir || p.x < q.b[0] - .5 || p.x > q.b[1] + .5 || p.z < q.b[2] - .5 || p.z > q.b[3] + .5) continue; if (!this.tos.bor(q) && this.geo.get(q.k0 + '|0')?.st !== 3) return false; } return this.faol.length > 0; }
  /** Barcha o'yinchi tegib turgan bino (ichida bo'lsa) */
  ichida(P) { for (const p of this.faol) { if (p.d > .1) break; if (p.G.ich?.length && P.y < p.b[5]) return p; } return null; }
  /** To'rtburchak ichidagi barcha joylashgan binolar (xarita uchun) */
  oynada(x0, x1, z0, z1, f) { for (let t = 0; t < 2; t++) { const G = GR[t]; for (let i = floor(x0 / G) - 1, I = floor(x1 / G) + 1; i <= I; i++) for (let j = floor(z0 / G) - 1, J = floor(z1 / G) + 1; j <= J; j++) for (const p of this.set[t].get(kal(i, j)) || []) if (p.b[1] > x0 && p.b[0] < x1 && p.b[3] > z0 && p.b[2] < z1) f(p); } }
  sana() { let n = 0, t = 0; for (const w of this.mesh.values()) if (w.n) { n++; t += w.geo.index ? w.geo.index.count / 3 * w.n : 0; } return { chaqiruv: n, uchburchak: round(t), faol: this.faol.length, ichki: this.ichki.size, geo: this.geo.size, kutyapti: this.ish.nav.size }; }
}
