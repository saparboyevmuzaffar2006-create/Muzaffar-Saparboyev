// Shahar avtobusi: kuzovi, yo'nalishlari, bekatda to'xtashi va bekatda kutayotgan odamlar
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LINES } from './dunyo.js';
import { BEKAT } from './shahar.js';
import { S, G, P, car, sin, cos, abs, min, max, PI, hypot, random, floor, clamp, atan2, sqrt } from './umumiy.js';
import { KAM } from './fayl.js';
import { cam } from './sahna.js';
import { tos } from './yurish.js';
import { eshikT } from './tovush.js';
export const BL = 8.6, BW = 2.42, BH = 3.06; const OLD = 2.45, ORQ = -2.4, GR = .47;
/** Yo'nalishlar: burilish joylari. Harakat o'ng tomonda, shuning uchun bekatlar yo'lning o'ng chetida qoladi */
const YOLLAR = [
  { n: 1, nom: 'VOKZAL – BOZOR', t: [[-360, 120], [360, 120], [360, 0], [-360, 0]], son: 2 },
  { n: 2, nom: 'SAVDO UYI – HAMMOM', t: [[-240, 240], [240, 240], [240, -240], [-240, -240]], son: 1 },
  { n: 3, nom: 'AEROPORT – SPORT', t: [[120, -360], [-360, -360], [-360, -240], [120, -240], [120, -120], [-480, -120], [-480, -480], [120, -480]], son: 1 }];

// ---------- rasm: hamma tomoni bitta varaqda (rang, g'adirlik, yorug'lik) ----------
const PM = 1024 / BL, HP = 336, VP = HP / BH;
function rasmlar() {
  const C = [0, 0, 0].map(() => { const c = document.createElement('canvas'); c.width = c.height = 1024; return c.getContext('2d'); }), [a, r, e] = C; let X0 = 0, Y0 = 0, K = PM;
  const g = v => `rgb(0,${Math.round(v * 255)},0)`, q = (x, y, w, h, c, ro = .35, em = 0) => { const R = [X0 + x * K, Y0 + HP - (y + h) * VP, w * K, h * VP]; a.fillStyle = c; a.fillRect(...R); r.fillStyle = g(ro); r.fillRect(...R); e.fillStyle = em || '#000'; e.fillRect(...R); }, yozuv = (t, x, y, h, c, em) => { for (const [k, f] of [[a, c], [e, em]]) { if (!f) continue; k.fillStyle = f; k.font = `700 ${h * VP}px Rubik,Arial,sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(t, X0 + x * K, Y0 + HP - y * VP); } };
  const OQ = '#eef0ec', YA = '#1f7a5c', T1 = '#145541', OY = '#161c1f', disk = (x, y, rr, c, ro) => { for (const [k, f] of [[a, c], [r, g(ro)], [e, '#000']]) { k.fillStyle = f; k.beginPath(); k.ellipse(X0 + x * K, Y0 + HP - y * VP, rr * K, rr * VP, 0, 0, 7); k.fill(); } };
  C[0].fillStyle = OQ; a.fillRect(0, 0, 1024, 1024); r.fillStyle = g(.38); r.fillRect(0, 0, 1024, 1024); e.fillStyle = '#000'; e.fillRect(0, 0, 1024, 1024);
  const oyna = (x, y, w, h, odam) => { q(x, y, w, h, '#0c0f10', .5); const p = .035; q(x + p, y + p, w - 2 * p, h - 2 * p, OY, .07, '#5a4c33'); a.save(); const R = [X0 + (x + p) * K, Y0 + HP - (y + h - p) * VP, (w - 2 * p) * K, (h - 2 * p) * VP]; a.beginPath(); a.rect(...R); a.clip(); const gr = a.createLinearGradient(0, R[1], 0, R[1] + R[3]); gr.addColorStop(0, '#39464c'); gr.addColorStop(.6, '#20292d'); gr.addColorStop(1, '#14191b'); a.fillStyle = gr; a.fillRect(...R); e.save(); e.beginPath(); e.rect(...R); e.clip(); for (let i = 0; i < odam; i++) { const ox = R[0] + R[2] * (.28 + .5 * i + random() * .1), oy = R[1] + R[3]; for (const [k, f1] of [[a, '#0a0d0e'], [e, '#120e08']]) { k.fillStyle = f1; k.beginPath(); k.arc(ox, oy - 34, 10, 0, 7); k.fill(); k.beginPath(); k.ellipse(ox, oy, 19, 25, 0, 0, 7); k.fill(); } } e.restore(); a.fillStyle = 'rgba(255,255,255,.07)'; a.beginPath(); a.moveTo(R[0] + R[2] * .15, R[1]); a.lineTo(R[0] + R[2] * .5, R[1]); a.lineTo(R[0] + R[2] * .25, R[1] + R[3]); a.lineTo(R[0] - R[2] * .1, R[1] + R[3]); a.fill(); a.restore(); };
  const qirq = (x, w, fn) => { for (const k of C) { k.save(); k.beginPath(); k.rect(x, Y0, w, HP); k.clip(); } fn(); for (const k of C) k.restore(); };
  const yon = (y0, f) => { X0 = 0; Y0 = y0; K = PM; qirq(0, 1024, () => yonC(f)); }, yonC = f => { const X = z => f > 0 ? BL / 2 - z : z + BL / 2, joy = (z0, z1, fn) => { const x = min(X(z0), X(z1)); fn(x, abs(z1 - z0)); }; // f: 1 chap tomon (haydovchi), -1 o'ng tomon (eshiklar)
    q(0, 0, BL, 1.28, YA); q(0, 1.28, BL, .07, T1); q(0, .3, BL, .2, '#23292b', .7); q(0, 2.74, BL, .05, '#cfd3cf', .5); for (const z of [-3.2, -1.4, .55, 1.75]) joy(z, z + .012, (x, w) => q(x, .5, w, .78, '#17614a', .6)); joy(-1.3, 1.6, (x, w) => q(x, .86, w, .035, '#d8b23a'));
    const O = f > 0 ? [[-4.05, -2.75], [-2.68, -1.38], [-1.31, -.01], [.06, 1.36], [1.43, 2.73], [2.95, 3.85]] : [[-4.05, -2.75], [-2.68, -1.38], [.98, 2.28]]; O.forEach(([a0, b0], i) => joy(a0, b0, (x, w) => oyna(x, 1.42, w, 1.22, i > 4 ? 1 : i % 3 === 0 ? 2 : 1)));
    if (f < 0) for (const [z0, z1] of [[-1.28, -.02 + .1], [2.86, 3.96]]) joy(z0, z1, (x, w) => { q(x, .34, w, 2.34, '#101415', .6); for (const s of [0, 1]) oyna(x + .03 + s * (w / 2 - .01), .46, w / 2 - .05, 2.12, 0); });
    joy(2.4, 3.9, (x, w) => { if (f > 0) q(x + w * .5, 1.42, .025, 1.22, '#c4c9c4', .6); }); for (const z of [OLD, ORQ]) { disk(X(z), GR, .62, '#0a0b0b', .95); } for (const z of [-3.9, -.6, 1.7]) joy(z, z + .1, (x, w) => q(x, .72, w, .05, '#d9822b', .2, '#7a3c08')); };
  yon(0, 1); yon(HP, -1);
  const [f1, f2] = [0, 300]; K = 300 / BW; X0 = f1; Y0 = HP * 2; { q(0, 0, BW, 1.18, YA); q(0, 1.18, BW, .06, T1); q(0, .3, BW, .34, '#20272a', .7); q(.09, 1.3, BW - .18, 1.2, '#0c0f10', .5); oyna(.1, 1.31, BW - .2, 1.18, 0); q(BW / 2 - .02, 1.31, .04, 1.18, '#0d1011', .5); q(.12, 2.52, BW - .24, .36, '#0b0d0e', .15, '#0b0d0e'); q(.1, .66, BW - .2, .26, '#14191b', .3); for (const x of [.36, BW - .36]) { disk(x, .8, .125, '#e9eef0', .08); e.fillStyle = '#fff6df'; e.beginPath(); e.arc(X0 + x * K, Y0 + HP - .8 * VP, .11 * K, 0, 7); e.fill(); q(x < 1 ? .1 : BW - .19, .7, .09, .2, '#e08a2e', .2, '#7a3c08'); } q(BW / 2 - .32, .42, .64, .15, '#f3f4f0', .4); yozuv('90 701 AVT', BW / 2, .495, .11, '#111'); }
  X0 = f2; { q(0, 0, BW, 1.28, YA); q(0, 1.28, BW, .07, T1); q(0, .3, BW, .3, '#20272a', .7); oyna(.3, 1.55, BW - .6, 1, 1); q(.4, .72, BW - .8, .46, '#186149', .6); for (let i = 0; i < 6; i++) q(.46, .76 + i * .065, BW - .92, .03, '#0c1413', .8); for (const x of [.1, BW - .24]) { q(x, .98, .14, .24, '#a51a18', .2, '#7d0c0a'); q(x, .82, .14, .14, '#e08a2e', .2, '#5a2c06'); q(x, .7, .14, .1, '#e8ebe8', .2, '#222'); } q(BW / 2 - .32, .42, .64, .15, '#f3f4f0', .4); yozuv('90 701 AVT', BW / 2, .495, .11, '#111'); q(BW / 2 - .3, 2.62, .6, .2, '#0b0d0e', .15); }
  return C.map(c => c.canvas);
}
/** Yo'nalish raqamini old tablosiga yozadi */
const tablo = (c, y) => { const x = c.getContext('2d'); x.fillStyle = '#0b0d0e'; x.fillRect(15, HP * 2 + HP - 2.88 * VP, 270, .36 * VP); x.fillStyle = '#ffb52e'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = `800 ${.3 * VP}px Rubik,Arial,sans-serif`; x.fillText(y.n, 44, HP * 3 - 2.69 * VP); x.font = `700 ${.17 * VP}px Rubik,Arial,sans-serif`; x.fillText(y.nom, 72, HP * 3 - 2.69 * VP, 184); };

// ---------- shakl ----------
const kesim = (w, y0, y1, r) => { const L = []; const b = .07; L.push([w, y0 + b], [w, 1.3], [w - .035, 2.2]); for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; L.push([w - .06 - r + cos(a) * r, y1 - r * .8 + sin(a) * r * .8]); } return [[w - b, y0], ...L]; }; // o'ng yarmi: pastdan tepaga
function kuzov() {
  const p = [], u = [], St = [[-4.3, .16], [-4.27, .07], [-4.18, .015], [-4.05, 0], [3.7, 0], [3.95, .02], [4.12, .075], [4.23, .16], [4.3, .3]], H = BW / 2, qiya = (y, z) => z < 3 ? z : z - ((y > 1.25 ? (y - 1.25) ** 1.25 * .15 : (1.25 - y) * .05)) * (z - 3) / 1.3, V = St.map(([z, d]) => kesim(H - d, .3 + d * .3, BH - d * .5, .22));
  const n = V[0].length, UV = (t, x, y, z) => { const v = 1 - ((t === 1 ? HP : t > 1 ? HP * 2 : 0) + HP - y * VP) / 1024; return t === 0 ? [(BL / 2 - z) / BL, v] : t === 1 ? [(z + BL / 2) / BL, v] : t === 2 ? [(x / BW + .5) * 300 / 1024, v] : t === 3 ? [(300 + (.5 - x / BW) * 300) / 1024, v] : [.8 + x * .05, .1 + z * .01]; };
  const uch = (t, ...l) => { for (const [x, y, z] of l) { p.push(x, y, qiya(y, z)); u.push(...UV(t, x, y, z)); } }, tort = (t, a, b, c, d) => { uch(t, a, b, c); uch(t, a, c, d); };
  for (let k = 0; k < St.length - 1; k++) { const z0 = St[k][0], z1 = St[k + 1][0]; for (let i = 0; i < n - 1; i++) { const [a, b] = [V[k][i], V[k][i + 1]], [c, d] = [V[k + 1][i], V[k + 1][i + 1]], tom = i > 5; tort(tom ? 4 : 0, [a[0], a[1], z0], [b[0], b[1], z0], [d[0], d[1], z1], [c[0], c[1], z1]); tort(tom ? 4 : 1, [-c[0], c[1], z1], [-d[0], d[1], z1], [-b[0], b[1], z0], [-a[0], a[1], z0]); } const A = V[k][n - 1], B = V[k + 1][n - 1]; tort(4, [A[0], A[1], z0], [-A[0], A[1], z0], [-B[0], B[1], z1], [B[0], B[1], z1]); }
  for (const [k, t] of [[0, 3], [St.length - 1, 2]]) { const z = St[k][0], o = V[k]; for (let i = 0; i < n - 1; i++) { const a = o[i], b = o[i + 1]; t === 2 ? tort(2, [-a[0], a[1], z], [a[0], a[1], z], [b[0], b[1], z], [-b[0], b[1], z]) : tort(3, [a[0], a[1], z], [-a[0], a[1], z], [-b[0], b[1], z], [b[0], b[1], z]); } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)).setAttribute('uv', new T.Float32BufferAttribute(u, 2)); // silliq normallar: bir xil nuqtalar o'rtachasi, 40 gradusdan katta burchak qirra bo'lib qoladi
  g.computeVertexNormals(); const N = g.attributes.normal, M = new Map; for (let i = 0; i < N.count; i++) { const k = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]].map(v => Math.round(v * 500)).join(); (M.get(k) || M.set(k, []).get(k)).push(i); } const F = new Float32Array(N.array); for (const l of M.values()) for (const i of l) { let x = 0, y = 0, z = 0; for (const j of l) { const d = F[i * 3] * F[j * 3] + F[i * 3 + 1] * F[j * 3 + 1] + F[i * 3 + 2] * F[j * 3 + 2]; if (d > .72) { x += F[j * 3]; y += F[j * 3 + 1]; z += F[j * 3 + 2]; } } const m = hypot(x, y, z) || 1; N.setXYZ(i, x / m, y / m, z / m); }
  return g;
}
const bo = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); return g; };
function mayda() {
  const L = [], q = (w, h, d, x, y, z, c) => L.push(bo(new T.BoxGeometry(w, h, d).translate(x, y, z), c));
  for (const z of [OLD, ORQ]) for (const s of [1, -1]) { const x = s * (BW / 2 - .17), c = (r, w, X, k, m = 22) => L.push(bo(new T.CylinderGeometry(r, r, w, m).rotateZ(PI / 2).translate(X, GR, z), k)); c(GR, .3, x, 0x17181a); c(.27, .02, x + s * .151, 0x8d9499); c(.19, .02, x + s * .16, 0x2d3134); c(.1, .05, x + s * .165, 0xa9b0b4, 12); for (let i = 0; i < 8; i++) { const a = i * PI / 4; L.push(bo(new T.BoxGeometry(.03, .035, .035).translate(x + s * .17, GR + sin(a) * .15, z + cos(a) * .15), 0xb8bec1)); } }
  for (const s of [1, -1]) { q(.05, .05, .34, s * (BW / 2 - .1), 2.36, 4.2, 0x1c2022); q(.17, .42, .1, s * (BW / 2 + .02), 2.12, 4.34, 0x1a1e20); q(.145, .37, .01, s * (BW / 2 + .02), 2.12, 4.285, 0x8fa3ab); L.push(bo(new T.BoxGeometry(.016, .82, .02).translate(0, .41, 0).rotateZ(s * -.62).translate(s * .62 + .22, 1.34, 4.33), 0x0b0c0d)); }
  q(1.72, .2, 2.3, 0, BH + .09, -.7, 0xe3e6e2); q(1.5, .03, 1.9, 0, BH + .2, -.7, 0x9aa19f); q(.6, .1, .6, 0, BH + .04, 1.9, 0xd5d9d5); q(BW - .3, .12, BL - .5, 0, .27, 0, 0x101213); q(BW - .5, .05, .05, 0, .62, 4.29, 0x0e1011); return mergeGeometries(L);
}
/** Ochiq eshik: qorong'i ichi va tashqariga taxlangan tavaqalar */
function eshiklar() { const L = [], q = (w, h, d, x, y, z, c) => L.push(bo(new T.BoxGeometry(w, h, d).translate(x, y, z), c)), X = -BW / 2; for (const [z0, z1] of [[-1.24, .04], [2.9, 3.92]]) { q(.012, 2.24, z1 - z0, X - .004, 1.5, (z0 + z1) / 2, 0x0b0d0e); q(.02, .05, z1 - z0 - .06, X - .012, .62, (z0 + z1) / 2, 0xc9a23a); q(.02, .05, z1 - z0 - .06, X - .012, .4, (z0 + z1) / 2, 0x8d9499); for (const z of [z0 + .03, z1 - .03]) { q(.3, 2.2, .035, X - .16, 1.5, z, 0x1b2225); q(.2, 1.7, .04, X - .16, 1.6, z, 0x3b484e); q(.03, .9, .03, X - .05, 1.3, z + (z < (z0 + z1) / 2 ? .06 : -.06), 0xd8b23a); } } return mergeGeometries(L); }
let mat = [];
/** n nusxa: [kuzov, mayda qismlar, ochiq eshik] - oxirgisi alohida sanaladi. Har yo'nalishning tablosi o'z rasmida */
export function avtobusTor() {
  const R = rasmlar(), o = KAM ? 512 : 1024, tx = (c, rang) => { const k = document.createElement('canvas'); k.width = k.height = o; k.getContext('2d').drawImage(c, 0, 0, o, o); const t = new T.CanvasTexture(k); if (rang) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }, rough = tx(R[1]), G0 = kuzov(), md = mayda(), es = eshiklar(), M2 = new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .1 }), I = (g, m, n) => { const q = new T.InstancedMesh(g, m, n); q.castShadow = true; q.frustumCulled = false; q.yq = 40; q.count = 0; return q; };
  const T3 = YOLLAR.map(y => { tablo(R[0], y); tablo(R[2], y); const m = new T.MeshStandardMaterial({ map: tx(R[0], 1), roughnessMap: rough, metalness: 0, roughness: 1, emissiveMap: tx(R[2], 1), emissive: 0xffffff, emissiveIntensity: .3, envMapIntensity: 1.1 }); mat.push(m); return I(G0, m, y.son); }), n = YOLLAR.reduce((s, y) => s + y.son, 0);
  return { T3, md: I(md, M2, n), es: I(es, M2, n) };
}
export const avtobusNur = tun => { for (const m of mat) m.emissiveIntensity = .28 + tun * .95; };

// ---------- yo'l: har metrda bitta nuqta ----------
const YON = 2.9, D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function yoltuz(y) {
  const N = y.t.length, X = [], B = [], ln = (x, z, d, s) => [x + D4[d][0] * s - D4[d][1] * YON, z + D4[d][1] * s + D4[d][0] * YON]; let u = 0; const nuqta = (x, z, eg) => { const o = X.at(-1); if (o) { const l = hypot(x - o.x, z - o.z); if (l < .05) return; u += l; } X.push({ x, z, u, eg }); }, d8 = k => { const [a, b] = [y.t[k % N], y.t[(k + 1) % N]]; return D4.findIndex(([dx, dz]) => dx === Math.sign(b[0] - a[0]) && dz === Math.sign(b[1] - a[1])); };
  for (let k = 0; k < N; k++) { const [a, b] = [y.t[k], y.t[(k + 1) % N]], d = d8(k), l = hypot(b[0] - a[0], b[1] - a[1]), nd = d8(k + 1); for (let s = 9; s <= l - 9; s++) { const [x, z] = ln(a[0], a[1], d, s); nuqta(x, z, 0); if ((s + 12) % 120 === 0) B.push({ u, ax: D4[d][0] ? 0 : 1 }); } const p = ln(a[0], a[1], d, l - 9), q = ln(b[0], b[1], nd, 9), m = D4[d][0] ? [q[0], p[1]] : [p[0], q[1]]; for (let i = 1; i <= 18; i++) { const t = i / 18, w = 1 - t; nuqta(w * w * p[0] + 2 * w * t * m[0] + t * t * q[0], w * w * p[1] + 2 * w * t * m[1] + t * t * q[1], 1); } }
  const uz = u + hypot(X[0].x - X.at(-1).x, X[0].z - X.at(-1).z), BK = []; BEKAT.forEach((b, i) => { if (b.uzoq) return; const k = X.findIndex((p, j) => { const n = X[(j + 1) % X.length], dx = n.x - p.x; return !p.eg && abs(dx) > .5 && abs(p.x + Math.sign(dx) * 1.6 - b.x) < .55 && abs(p.z - b.z) < 7; }); if (k >= 0) BK.push({ u: X[k].u, i }); });
  // bekatda yo'l chetiga yaqin keladi
  const O = X.map(p => { let o = 0; for (const b of BK) { let d = p.u - b.u; if (d > uz / 2) d -= uz; if (d < -uz / 2) d += uz; const t = clamp(d < 0 ? (d + 24) / 19 : (20 - d) / 15, 0, 1); o = max(o, t * t * (3 - 2 * t)); } return o * 1.55; }), E = X.map((p, i) => { const n = X[(i + 1) % X.length], l = hypot(n.x - p.x, n.z - p.z) || 1; return [(n.x - p.x) / l, (n.z - p.z) / l]; }); X.forEach((p, i) => { p.x -= E[i][1] * O[i]; p.z += E[i][0] * O[i]; });
  return { ...y, X, uz, B: B.map(b => ({ ...b, u: b.u })), BK };
}
let YL = null; const yollar = () => YL ||= YOLLAR.map(yoltuz);
export const AVTOBUSLAR = () => yollar().flatMap((y, k) => Array.from({ length: y.son }, (_, i) => ({ y, k, u: y.uz * (i / y.son + .13 * k + .05) })));
const joyi = (y, u) => { const X = y.X; u = ((u % y.uz) + y.uz) % y.uz; let a = 0, b = X.length - 1; while (a < b) { const m = (a + b + 1) >> 1; X[m].u <= u ? a = m : b = m - 1; } const p = X[a], n = X[(a + 1) % X.length], l = (a + 1 < X.length ? n.u : y.uz) - p.u, t = l > 0 ? (u - p.u) / l : 0; return { x: p.x + (n.x - p.x) * t, z: p.z + (n.z - p.z) * t, eg: p.eg }; }, old = (y, a, b) => { const d = (b - a) % y.uz; return d < 0 ? d + y.uz : d; };
/** Bitta avtobusning qadami. X - yo'ldagi to'siqlar, yaqin - o'yinchi atrofida */
export function avtobusQadam(dt, c, X, svet, yaqin) {
  const y = c.bus.y; let u = c.bus.u, tgt = 10.5; const dx = sin(c.h), dz = cos(c.h);
  for (const m of [3, 7, 12]) if (joyi(y, u + m).eg) tgt = min(tgt, 4.8 + m * .28); for (const b of y.B) { const d = old(y, u, b.u); if (d < 26 && (svet.ax !== b.ax || svet.sariq && d > 5)) tgt = min(tgt, d < .6 ? 0 : sqrt(4.4 * d)); }
  if (c.esh > 0) { tgt = 0; c.esh -= dt; if (c.esh <= 0) { c.esh = 0; c.otdi = c.bk; c.bk = -1; if (yaqin && hypot(c.x - P.x, c.z - P.z) < 22) eshikT(); } } else for (const b of y.BK) { const d = old(y, u, b.u); if (b.i !== c.otdi && d < 34) { tgt = min(tgt, d < .35 ? 0 : sqrt(2.6 * d)); if (d < .5 && c.v < .5) { c.esh = 6.5 + random() * 3; c.bk = b.i; if (yaqin && hypot(c.x - P.x, c.z - P.z) < 22) eshikT(); } } else if (b.i === c.otdi && d > 40 && d < y.uz - 40) c.otdi = -1; }
  if (c.stop > 0) { c.stop -= dt; tgt = 0; } let tos = false; if (yaqin && !(c.otkaz > 0)) for (const o of X) { if (o === c || o.yo && !o.kor) continue; const ex = o.x - c.x, ez = o.z - c.z, f = ex * dx + ez * dz; if (f <= 0 || f > 24) continue; const l = abs(ex * dz - ez * dx); if (l > 1.95) continue; const g = f - BL / 2 - (o.yo ? .4 : o.uz || 2.2) - 1.1, v = g <= 0 ? 0 : sqrt(5 * g); if (v < tgt) { tgt = v; tos = true; } }
  if (tos && tgt === 0) c.wait = (c.wait || 0) + dt; else c.wait = 0; c.otkaz = max(0, (c.otkaz || 0) - dt); if (c.wait > 16 && hypot(c.x - P.x, c.z - P.z) > 14 && hypot(c.x - car.x, c.z - car.z) > 12) { c.otkaz = 2.5; c.wait = 0; }
  c.v += clamp(tgt - c.v, -(yaqin ? 7 : 20) * dt, 1.35 * dt); if (c.v < .02 && tgt === 0) c.v = 0; u = c.bus.u = (u + max(0, c.v) * dt) % y.uz; const a = joyi(y, u + 2.3), b = joyi(y, u - 2.3); c.x = (a.x + b.x) / 2; c.z = (a.z + b.z) / 2; c.h = atan2(a.x - b.x, a.z - b.z); c.ox = c.oz = c.vx = c.vz = c.oh = c.vw = 0;
}

// ---------- bekatda kutayotganlar ----------
const K0 = 88, KN = 4, KM = ['w2', 'm1', 'm4', 'w4', 'm2', 'w1', 'w3', 'm3']; let W = null;
const yangi = (b, f, i, n, uz) => { const x = b.x + (i - (n - 1) / 2) * 1.25 + (random() - .5) * .3, z = b.z + f * (-.9 + (i % 2) * .5); return { X: x, Z: z, x: uz ? b.x + (random() < .5 ? -1 : 1) * (15 + random() * 5) : x, z: uz ? b.z : z, r: f > 0 ? 0 : PI, kim: KM[floor(random() * 8)], k: uz ? 'kel' : 'kut', ph: random() * 6, sc: .94 + random() * .1 }; };
export function bekatQadam(dt, bus) {
  let b = null, bd = 58; for (const q of BEKAT) { const d = hypot(q.x - P.x, q.z - P.z); if (!q.uzoq && d < bd) { bd = d; b = q; } } const soat = S.hour, ko = soat < 5.5 || soat > 22.5 ? 0 : soat < 7 || soat > 20 ? 2 : 3;
  if (W?.b !== b) { W = b && { b, f: LINES.reduce((a, l) => abs(l - b.z) < abs(a - b.z) ? l : a, 1e9) > b.z ? 1 : -1, L: [], t: 0 }; for (let i = 0; i < KN; i++) G.people.hide(K0 + i); if (W) for (let i = 0; i < ko; i++) W.L[i] = yangi(b, W.f, i, ko, 0); } if (!W) return;
  const i0 = BEKAT.indexOf(b), c = bus.find(q => q.bk === i0 && q.esh > 0), f = W.f, esh = z => { const s = sin(c.h), k = cos(c.h); return [c.x + s * z - k * (BW / 2 + .35), c.z + k * z + s * (BW / 2 + .35)]; };
  if (c && !W.c) { W.c = c; for (const o of W.L) if (o?.k === 'kut' || o?.k === 'kel') o.k = 'chiq'; const n = soat < 6 ? 0 : 1 + floor(random() * 2); W.tush = n; } if (!c && W.c) { W.c = null; W.t = 14 + random() * 22; for (const o of W.L) if (o?.k === 'chiq') o.k = 'kel'; }
  if (c && W.tush > 0 && c.esh < 6) { const j = [0, 1, 2, 3].find(j => !W.L[j] || W.L[j].k === 'yoq'); if (j !== undefined) { const [x, z] = esh(-.6), y = random() < .5 ? -1 : 1; W.L[j] = { x, z, X: b.x + y * 20, Z: b.z, r: f > 0 ? PI : 0, kim: KM[floor(random() * 8)], k: 'ket', ph: 0, sc: 1, kech: W.tush * .8 }; } W.tush--; }
  if (!c && (W.t -= dt) < 0) { W.t = 9 + random() * 20; const n = W.L.filter(o => o && o.k !== 'yoq').length; if (n < ko) { const j = [0, 1, 2, 3].find(j => !W.L[j] || W.L[j].k === 'yoq'); W.L[j] = yangi(b, f, j, ko, 1); } }
  for (let j = 0; j < KN; j++) { const o = W.L[j], sl = K0 + j; if (!o || o.k === 'yoq') { G.people.hide(sl); continue; } if (o.kech > 0) { o.kech -= dt; G.people.hide(sl); continue; } let X = o.X, Z = o.Z; if (o.k === 'chiq') { if (!c) o.k = 'kel'; else [X, Z] = esh(3.4); } if (o.k === 'ket' && abs(o.z - b.z) > .5 && abs(o.x - X) > 19) X = o.x; const dx = X - o.x, dz = Z - o.z, l = hypot(dx, dz), yur = l > .12; if (yur) { const v = min(l, (o.k === 'chiq' ? 1.7 : 1.35) * dt); if (P.y > 1 || hypot(o.x + dx / l * .5 - P.x, o.z + dz / l * .5 - P.z) > .55) { o.x += dx / l * v; o.z += dz / l * v; o.ph += dt * 4.4; tos().push(o, .26, .15, 1.6, .4); } o.r = atan2(dx, dz); } else if (o.k === 'chiq' || o.k === 'ket') { o.k = 'yoq'; G.people.hide(sl); continue; } else { o.k = 'kut'; o.r += Math.atan2(sin((f > 0 ? 0 : PI) - o.r), cos((f > 0 ? 0 : PI) - o.r)) * min(1, dt * 5); }
    if (hypot(o.x - cam.position.x, o.z - cam.position.z) > 62) { G.people.hide(sl); continue; } G.people.look(sl, o.kim); G.people.set(sl, o.x, .15, o.z, o.r, o.ph, yur ? .6 : 0, 0, o.sc); }
}
