// Darslar uchun tayyor sahna bo‘laklari
import { desk, door, bubble, paper, tick, bigHeart, hands, card, glow, word, pop, line, form } from './props.js';
import { rasm } from './rasm.js'; import { seg, eo, eio, ss, back } from '/core/lib.js';
export { desk, door, bubble, paper, tick, bigHeart, hands, card, glow, word, pop, line, form, rasm, seg, eo, eio, ss, back };
const WHO = { d: { w: 'doktor', s: 1.45, y: 930, smile: .45, yaw: .06 }, n: { w: 'hamshira', s: 1.5, y: 930, smile: .65, yaw: .2, gx: .2 }, b: { w: 'bemor', s: 1.5, y: 930, smile: .3, yaw: -.2, gx: -.2 } };
const POZ = {
  ochiq: k => [{ side: -1, to: [-215, 190 - 60 * eo(k / .4)], pose: 'ochiq', ha: -.35 }], ochiq2: k => [{ side: -1, to: [-235, 80], pose: 'ochiq', ha: -.05 + .06 * Math.sin(k * 4) }], korsat: () => [{ side: 1, to: [225, 90], pose: 'korsat', ha: .05 }], tinch: () => [{ side: 1, to: [30, 300], pose: 'tinch' }],
  salom: k => [{ side: -1, to: [-225 + Math.sin(k * 9) * 14, 60], pose: 'ochiq', ha: -.1 + Math.sin(k * 9) * .16 }], qorin: () => [{ side: 1, to: [50, 460], pose: 'tinch', ha: -1.5 }, { side: -1, to: [-50, 560], pose: 'tinch', ha: 1.45 }], kokrak: () => [{ side: -1, to: [-40, 210], pose: 'tinch' }], ikki: () => [{ side: 1, to: [40, 430], pose: 'tinch' }, { side: -1, to: [-40, 470], pose: 'tinch' }] };
export const HOL = { xavotir: { worry: 1, smile: -.1 }, ogriq: { worry: 1, sad: .9, smile: -.3, frown: .3, blink: .7 }, gam: { worry: .9, sad: .7, smile: -.2, gy: .7, pitch: -.2 }, shod: { smile: .95, brow: .3 }, jiddiy: { smile: .05, frown: .35 }, hayron: { brow: .8, smile: .1, big: .3 }, tinglaydi: { nodding: 1, smile: .6 } };
let n = 0; const alt = (a, b) => n++ % 2 ? [b, a] : [a, b];
export const odam = (q, poz, o = {}) => ({ ...WHO[q], ...o, ...(poz ? { arms: POZ[poz] } : {}) });
// bitta odam: yaqin | o‘rta plan
export const P = (q, poz, o = {}, x = {}) => ({ p: [odam(q, poz, o)], c: x.yaqin ? alt([540, 800, 1.18], [540, 780, 1.28]) : alt([540, 960, 1.02], [540, 930, 1.1]), ...x });
export const Y = (q, o = {}, x = {}) => P(q, null, o, { yaqin: 1, ...x });
// doira ichidagi buyum
export const belgi = (g, x, y, r, k, kind, t = 0, o = {}) => pop(g, x, y, k, g => { const c = (a, f) => { g.fillStyle = f; g.beginPath(); g.arc(0, 0, a, 0, 7); g.fill(); }; g.save(); g.translate(8, 14); c(r + 10, 'rgba(20,5,10,.4)'); g.restore(); c(r + 12, '#2b1512'); c(r + 7, '#f0b443'); c(r, '#2b1512'); const d = g.createRadialGradient(-r * .3, -r * .4, 0, 0, 0, r * 1.2); d.addColorStop(0, '#fffaf0'); d.addColorStop(1, o.fon || '#f1cf9c'); c(r - 5, d); rasm(g, kind, 0, 0, r / 142 * (o.z || 1), t, o); });
// odam yonda, buyum ikkinchi tomonda
export const E = (q, kind, o = {}, x = {}) => { const ch = x.chap, X = ch ? 300 : 780; return { p: [odam(q, x.poz, { x: ch ? 710 : 370, y: 1010, s: 1.4, yaw: ch ? -.3 : .3, gx: ch ? -.3 : .3, ...o })], over: (a, k, s, t) => belgi(a.g, X, 640 + Math.sin(t * 1.7) * 8, 205, seg(k, x.d ?? .02, (x.d ?? .02) + .34), kind, k, x), c: alt([540, 960, 1.01], [540, 945, 1.07]), ...x }; };
// buyumning o‘zi, katta
export const K = (kind, x = {}) => ({ b: 'nur', over: (a, k, s, t) => { const g = a.g; g.save(); g.translate(540, 830); g.rotate(t * .12); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); const d = g.createLinearGradient(0, 0, 0, -900); d.addColorStop(0, 'rgba(255,190,90,.3)'); d.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = d; g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -900); g.lineTo(90, -900); g.fill(); } g.restore(); glow(g, 540, 830, 560, .55); pop(g, 540, 830 + Math.sin(t * 1.8) * 8, seg(k, 0, .32), g => rasm(g, kind, 0, 0, (x.z || 1) * 3.1, k, x)); x.ust?.(a, k, s, t); }, c: alt([540, 900, 1], [540, 880, 1.09]), flash: x.flash, ...x });
// ikki kishi stol atrofida; stolda buyum
export const J = (l, r, kind, lo = {}, ro = {}, x = {}) => ({ p: [odam(l, x.lp, { x: 285, y: 1000, s: 1.16, yaw: .42, gx: .35, ...lo }), odam(r, x.rp, { x: 800, y: 1030, s: 1.14, yaw: -.42, gx: -.35, ...ro })], over: (a, k) => { desk(a.g); if (kind) rasm(a.g, kind, 545, 1300, 1.25, k, x); }, c: alt([540, 960, 1.03], [540, 935, 1.12]), ...x });
// ustun ro‘yxat: avvalgilari turadi, oxirgisi chiqadi
export const U = (q, kinds, o = {}, x = {}) => ({ p: [odam(q, x.poz, { x: 710, y: 1010, s: 1.4, yaw: -.25, gx: -.3, ...o })], over: (a, k, s, t) => { const m = kinds.length, R = m > 3 ? 100 : 118, st = m > 3 ? 232 : 272, y0 = 790 - (m - 1) * st / 2 + 60; kinds.forEach((z, i) => { const d = x.hammasi ? i * (x.oraliq || .5) : i === m - 1 ? 0 : -9; belgi(a.g, 205, y0 + i * st, R, seg(k, d, d + .32), z, Math.max(0, k - d), x); }); }, c: alt([540, 955, 1.01], [540, 945, 1.06]), ...x });
// 2x2 | 2x3 to‘r, birin-ketin
export const T = (kinds, x = {}) => ({ b: 'nur', over: (a, k, s, t) => { const m = kinds.length, c = m === 3 ? 1 : 2, r = Math.ceil(m / c), R = m > 4 ? 142 : m === 3 ? 140 : 178, st = m > 4 ? 335 : m === 3 ? 325 : 420; glow(a.g, 540, 860, 700, .5); kinds.forEach((z, i) => { const d = i * (x.oraliq ?? .5), q = i % c, y = 860 + (Math.floor(i / c) - (r - 1) / 2) * st; belgi(a.g, c === 1 ? 540 : m % 2 && i === m - 1 ? 540 : 540 + (q ? 1 : -1) * (m > 4 ? 200 : 225), y, R, seg(k, d, d + .3), z, Math.max(0, k - d), x); }); }, c: alt([540, 930, 1], [540, 910, 1.06]), ...x });
// varaqdagi ro‘yxat
export const V = (sar, rows, x = {}) => ({ blur: true, over: (a, k) => paper(a.g, 540, 830, 800, x.h || 800, x.rot ?? .015, g => { const h = x.h || 800; word(g, sar, 0, -h / 2 + 125, 66, '#7a1f3d', 'Bosh', 700); const st = Math.min(150, (h - 230) / rows.length); rows.forEach((s, i) => { const d = .15 + i * (x.oraliq ?? .6), y = -h / 2 + 235 + i * st; g.globalAlpha = eo(seg(k, d - .1, d + .2)); g.font = '46px Sans'; const w = g.measureText(s).width; if (w > 560) g.font = `${46 * 560 / w}px Sans`; g.textAlign = 'left'; g.fillStyle = '#2b1512'; g.fillText(s, -240, y); g.globalAlpha = 1; g.strokeStyle = '#7a4d2c'; g.lineWidth = 5; g.strokeRect(-335, y - 43, 54, 54); tick(g, -308, y - 16, 28, seg(k, d, d + .3)); }); }), c: alt([540, 900, 1], [540, 880, 1.07]), ...x });
// tashqarida
export const O = (ps, x = {}) => ({ b: 'tashqi', blur: true, p: ps, c: alt([540, 1000, 1.05], [540, 980, 1.16]), ...x });
export const YUZ = (s, ost, x = {}) => ({ b: 'nur', over: (a, k, z, t) => { glow(a.g, 540, 800, 640, .6); pop(a.g, 540, 830, seg(k, 0, .32), g => { g.shadowColor = 'rgba(20,4,10,.9)'; g.shadowBlur = 24; word(g, s, 0, 60, x.px || 260, '#f7cf55', 'Bosh', 960); if (ost) word(g, ost, 0, 170, 58, '#fff8e8', 'Sans', 900); g.shadowBlur = 0; }); x.ust?.(a, k, z, t); }, c: alt([540, 900, 1], [540, 880, 1.08]), ...x });
// dars oxiri: keyingi mavzu kartasi
export const KEYINGI = (m, a1, b1) => [P('d', 'ochiq', { smile: .7 }), { b: 'tashqi', blur: true, over: (a, k) => card(a.g, 540, 800, seg(k, 0, .4), m, a1, b1), notitle: 1, c: [[540, 900, 1], [540, 890, 1.05]], w: 2 }];
export const BOSHI = kinds => [P('d', 'ikki', { enter: 1, smile: .6 }, { flash: 1 }), ...kinds];
export const w = (s, v) => ({ ...s, w: v });
export function MQ(t, ps, kind, o = {}) { return { t, fon: o.fon, p: ps, over: a => belgi(a.g, o.x ?? 540, o.y ?? 480, o.r ?? 215, 1, kind, .7, o) }; }

// tug‘ruqdan keyingi Madina: qorinsiz, qo‘lida chaqaloq
const QOL = [{ side: 1, to: [70, 330], pose: 'tinch' }, { side: -1, to: [-70, 345], pose: 'tinch' }], bolali = (x, y, s) => (a, k, z, t) => rasm(a.g, 'bola2', x, y + Math.sin(t * 1.6) * 5, s, t);
export const ONA = (o = {}, x = {}) => ({ p: [odam('b', null, { x: 540, y: 900, s: 1.5, gy: .4, smile: .8, ...o, nobelly: 1, arms: QOL })], over: bolali(545, 1255, 2), c: [[540, 960, 1.02], [540, 930, 1.1]], ...x });
export const ONA2 = (q = 'n', o = {}, x = {}) => ({ b: 'tashqi', blur: true, p: [odam(q, null, { x: 300, y: 1040, s: 1.18, yaw: .3, smile: .8 }), odam('b', null, { x: 770, y: 1050, s: 1.14, yaw: -.25, smile: .8, ...o, nobelly: 1, arms: QOL })], over: bolali(775, 1320, 1.5), c: [[540, 1000, 1.03], [540, 980, 1.12]], ...x });
