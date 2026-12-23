// Bino qoliplari: foydalanuvchi rasmlaridagi do'kon, uy va shahar binolari. Kalit: 'dokon:3', 'npc:oziq', ...
import * as T from 'three';
import { Qur, ravoq } from './qur.js';
import { dokonIchi, POL, DEV } from './jihoz.js';
const { PI, max, min, round, abs, floor } = Math;
export const QOLIP = {};
/** Qolipni yasaydi: kalit 'nom:param:param', lod 0..2 */
export function yasa(k, lod = 0) { const [n, ...p] = k.split(':'), q = new Qur(lod), f = QOLIP[n]; if (!f) throw new Error('Qolip yo‘q: ' + k); f(q, ...p); return q.tugat(); }
const KR = 0xf3e9d2, YG = 0xffffff, TQ = 0xe3d6ba; // krem bezak, yog'och, tosh
/** To'rt devorli quti. o: w d h t m c im ic, old/orqa/chap/ong - teshiklar, yer - pol balandligi */
export function devorlar(q, o) {
  const { w, d, h, t = .3, m = 'gisht' } = o, a = { c: o.c, im: o.im || 'suvoq', ic: o.ic ?? 0xf1e8d6, ig: o.ig || 'ich0', sol: o.sol, tepa: o.tepa, sg: o.sg };
  q.at(0, o.y || 0, d / 2 - t / 2, 0, q => q.devor(o.mo || m, w, h, t, o.old || [], { ...a, c: o.co ?? o.c })); q.at(0, o.y || 0, -d / 2 + t / 2, PI, q => q.devor(o.mk || m, w, h, t, o.orqa || [], { ...a, c: o.ck ?? o.c }));
  q.at(w / 2 - t / 2, o.y || 0, 0, PI / 2, q => q.devor(o.my || m, d, h, t, o.ong || [], { ...a, c: o.cy ?? o.c })); q.at(-w / 2 + t / 2, o.y || 0, 0, -PI / 2, q => q.devor(o.my || m, d, h, t, o.chap || [], { ...a, c: o.cy ?? o.c })); return q;
}
/** Sokl: eshik oldida uziladi */
export function sokl(q, w, d, h, e, m, c, o = {}) {
  for (const [ops, l, x, z, r] of [[o.old, w + 2 * e, 0, d / 2, 0], [o.ong, d, w / 2, 0, PI / 2], [o.orqa, w + 2 * e, 0, -d / 2, PI], [o.chap, d, -w / 2, 0, -PI / 2]]) q.at(x, 0, z, r, q => { let u = -l / 2; const E = (ops || []).filter(p => p.tur !== 'd' && p.y < h).sort((a, b) => a.x - b.x); const put = (a, b) => { if (b - a > .04) q.quti(m, b - a, h, e, (a + b) / 2, 0, e / 2, { c, f: 'ocnt' }); }; for (const p of E) { put(u, p.x - p.w / 2 - .08); u = p.x + p.w / 2 + .08; } put(u, l / 2); }); return q;
}
/** Pol, shift va yurish yuzasi (ichki guruhda) */
export function polShift(q, w, d, y, H, o = {}) { q.gr(o.g || 'ich0', () => { const a = w / 2, b = d / 2; q.taxta(o.pm || 'plitka', -a, a, -b, b, y, [], { c: o.pc, yur: 1, yot: o.yot }); if (H) q.taxta(o.sm || 'suvoq', -a, a, -b, b, H, [], { c: o.sc ?? 0xf4efe4, shift: 1, s: o.ss }); }); return q; }
export const pogona = (q, w, d, h, z, n = 1, x = 0, o = {}) => { for (let i = 0; i < n; i++) { const y = h * (n - i) / n, l = d * (i + 1); q.quti(o.m || 'tosh', w + i * .5, h / n, l, x, y - h / n, z + l / 2, { c: o.c ?? 0xcfc4ad, f: 'ocnt' }); q.yuza(x - w / 2 - i * .25, z, x + w / 2 + i * .25, z + l, y); } return q; };
/** Peshlavha: ramkali taxta, ustiga ism yoziladi */
export const lavha = (q, w, h, x, y, z, o = {}) => { q.quti('suvoq', w, h, .1, x, y, z + .05, { c: o.c ?? 0xf6eedb, f: 'ocntp' }); const k = { c: o.rc ?? 0xd8c9a8, f: 'ocntp' }, r = o.r ?? .08; for (const s of [-1, 1]) { q.quti('oq', w + 2 * r, r, .16, x, y + (s > 0 ? h : -r), z + .08, k); if (q.lod < 2) q.quti('oq', r, h, .16, x + s * (w / 2 + r / 2), y, z + .08, k); } q.nuqta('yozuv', x, y + h / 2, z + .115, 0, { w: w * .94, h: h * .86, fg: o.fg ?? '#5a3a1c', bg: o.bg }); return q; };

// ---------- o'yinchi do'koni: 4 daraja (rasm: "shop levels") ----------
export const DOKON = { 1: { w: 7.4, d: 8.6, h: 3.9, H: 5.1 }, 2: { w: 7.8, d: 9, h: 4, H: 5.4 }, 3: { w: 8.4, d: 9.4, h: 4.1, H: 5.75 }, 4: { w: 9.2, d: 10.4, h: 4.5, H: 5.4, P: 7 } }, PY = .16;
const E = (x, w, h, o = {}) => ({ tur: 'e', x, w, y: PY, h, ...o }), D = (x, w, y, h, o = {}) => ({ tur: 'd', x, w, y, h, ...o });
/** Kartush: ikki uchi pog'onali krem lavha (4-daraja do'kon va jamoat binolari peshtog'ida) */
export function kartush(q, L, y0, y1, zz, o = {}) { const ym = (y0 + y1) / 2, yh = (y1 - y0) / 2, k = yh / .6, c = { c: o.c ?? 0xf7eed9 }, X = [[-L / 2, .28], [-L / 2 + .2 * k, .62], [-L / 2 + .36 * k, .62], [-L / 2 + .56 * k, 1]], m = L - 1.12 * k; q.tort([-m / 2, y0, zz], [m / 2, y0, zz], [m / 2, y1, zz], [-m / 2, y1, zz], 'suvoq', c); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const [x, k] = X[i], [x2, k2] = X[i + 1], A = [[s * x, ym - yh * k, zz], [s * x2, ym - yh * k2, zz], [s * x2, ym + yh * k2, zz], [s * x, ym + yh * k, zz]]; q.tort(...(s < 0 ? [A[1], A[0], A[3], A[2]] : A), 'suvoq', c); } if (!q.lod) { const r = { c: 0xb98f56 }, P = []; for (const s of [1, -1]) for (const [x, k] of s > 0 ? X : [...X].reverse()) P.push([x * s, 0, k]); const up = P.map(([x, , k]) => [x, ym + yh * k, zz]), dn = P.map(([x, , k]) => [x, ym - yh * k, zz]); for (const R of [up, dn]) for (let i = 0; i < R.length - 1; i++) q.brus('oyma', R[i], R[i + 1], .05, r); for (const e of [0, up.length - 1]) q.brus('oyma', dn[e], up[e], .05, r); } q.nuqta('yozuv', 0, ym, zz + .02, 0, { w: L * .8, h: (y1 - y0) * .62, fg: o.fg ?? '#6b3a16' }); return q; }
const DK = {
  1(q) {
    const { w, d, h, H } = DOKON[1], op = { old: [D(-1.15, 2.3, 1.12, 1.9, { rc: 0xb9b3a4, rm: 'oq', nx: 3, fr: .7, tokc: 0xb9ad97 }), E(1.65, 1.42, 2.95, { et: 'temir', tep: .5, rc: 0x7f7a6c, rm: 'oq', uc: 0x9aa7ab })], ong: [], orqa: [E(-2.2, 1, 2.2, { et: 'temir', rm: 'oq', rc: 0x8f979a, k: 'orqa' })] };
    devorlar(q, { w, d, h: H, m: 'eski', ...op }); sokl(q, w, d, .48, .07, 'beton', 0xd9cfba, op); polShift(q, w - .5, d - .5, PY, h, { pm: 'beton', pc: 0xe7e0d2 }); pogona(q, 1.8, .55, PY, d / 2, 1, 1.65, { c: 0xbdb19c });
    if (!q.lod) { q.quti('yogoch', 2.6, .14, .1, -1.15, 3.04, d / 2 + .03, { c: 0xb9ad9a, yot: 1, f: 'ocntp' }); q.quti('yogoch', 1.7, .14, .1, 1.65, 3.13, d / 2 + .03, { c: 0xb9ad9a, yot: 1, f: 'ocntp' }); }
    q.belbog('eski', w, d, H, .1, .05, { c: 0xe6dccb }); q.belbog('eski', w, d, H + .1, .1, .14, { c: 0xf0e6d4 }); q.yassiTom(w, d, H, { h: .22, m: 'eski' });
    lavha(q, 4.6, .84, 0, 4.2, d / 2 - .02, { c: 0xefe9dc, rc: 0x8f8069, r: .1 }); q.at(-.2, 0, d / 2, 0, q => q.gofra(6.9, 1.3, 3.98, { m: 'gofra', c: 0xf2e3d2, h: .5, tir: [-3, 0, 3] }));
  },
  2(q) {
    const { w, d, h, H } = DOKON[2], c = 0xefdcc0, op = { old: [D(-1.1, 2.6, 1.08, 1.98, { rc: 0xf7f7f3, rm: 'oq', nx: 3, fr: .76, tokc: 0xcfc6b2 }), E(1.7, 1.42, 2.95, { et: 'oq', tep: .5, rc: 0xf7f7f3, rm: 'oq' })], orqa: [E(-2.4, 1, 2.2, { et: 'temir', rm: 'oq', rc: 0xcfd3d2, k: 'orqa' })] };
    devorlar(q, { w, d, h: H, m: 'suvoq', c, ...op }); sokl(q, w, d, .54, .12, 'beton', 0xdad5c9, op); polShift(q, w - .5, d - .5, PY, h); pogona(q, 1.9, .6, PY, d / 2, 1, 1.7);
    for (const s of [-1, 1]) for (const [y0, y1] of [[.54, 4.03], [4.27, H]]) { q.quti('gisht', .88, y1 - y0, .08, s * (w / 2 - .42), y0, d / 2 + .04, { f: 'ocn' }); q.quti('gisht', .08, y1 - y0, .88, s * (w / 2 + .04), y0, d / 2 - .4, { f: s > 0 ? 'nok' : 'cok' }); }
    for (const y of [4.03, H]) { q.belbog('suvoq', w, d, y, .1, .12, { c: 0xcfc5ae }); q.belbog('suvoq', w, d, y + .1, .14, .2, { c: 0xe2d9c4 }); } q.yassiTom(w, d, H, { h: .25, m: 'suvoq', c: 0xe8dcc4 });
    lavha(q, 4.8, .82, 0, 4.42, d / 2 - .02, { rc: 0xe6dabd }); q.at(-.1, 0, d / 2, 0, q => q.soyabon(5.9, 1.3, 4, { c: 0xfaeedb, h: .72 }));
  },
  3(q) {
    const { w, d, h, H } = DOKON[3], k = 0x4d555a, R = { rc: 0x343a3e, rm: 'oq' }, op = { old: [D(-1.95, 2.05, .58, 2.82, { ...R, nx: 1, fr: .8, tok: 0 }), E(0, 1.85, 3.24, { et: 'shisha', ikki: 1, tep: .58, ...R }), D(1.95, 2.05, .58, 2.82, { ...R, nx: 1, fr: .8, tok: 0 })], orqa: [E(-2.7, 1, 2.2, { et: 'temir', rm: 'oq', rc: 0x5a6266, k: 'orqa' })] };
    devorlar(q, { w, d, h: H, ...op }); sokl(q, w, d, .58, .09, 'beton', 0x9a9c98, op); polShift(q, w - .5, d - .5, PY, h, { pc: 0xe9e9e4 }); pogona(q, 2.4, .6, PY, d / 2, 1, 0, { m: 'beton', c: 0xd5d2c9 });
    for (const [l, x, z, r] of [[w, 0, d / 2, 0], [d, w / 2, 0, PI / 2], [w, 0, -d / 2, PI], [d, -w / 2, 0, -PI / 2]]) q.at(x, 0, z, r, q => { const n = round(l / 1.5); for (let i = 0; i < n; i++) q.quti('suvoq', l / n - .025, H - 4.32, .07, -l / 2 + (i + .5) * l / n, 4.32, .035, { c: 0xf2e6d2, f: 'ocn' }); });
    q.belbog('oq', w, d, 4.1, .22, .13, { c: k }); q.belbog('oq', w, d, H - .02, .27, .15, { c: k }); q.yassiTom(w, d, H, { h: .25, m: 'oq', c: k, kc: k }); lavha(q, 5.5, .88, 0, 4.55, d / 2 + .04, { c: 0xffffff, rc: k, r: .1, fg: '#1d2a33' });
    q.at(0, 0, d / 2, 0, q => { const c = { c: 0x5c656a }, W = 3.25; q.tort([-W, 3.56, 1.05], [W, 3.56, 1.05], [W, 4.06, .1], [-W, 4.06, .1], 'oq', c); q.tort([W, 3.5, 1.05], [-W, 3.5, 1.05], [-W, 4, .1], [W, 4, .1], 'oq', c); q.quti('oq', 2 * W, .2, .06, 0, 3.38, 1.05, c); for (const s of [-1, 1]) q.tort(...(s > 0 ? [[W, 3.38, 1.05], [W, 3.38, .1], [W, 4.06, .1], [W, 3.56, 1.05]] : [[-W, 3.38, .1], [-W, 3.38, 1.05], [-W, 3.56, 1.05], [-W, 4.06, .1]]), 'oq', c); });
  },
  4(q) {
    const { w, d, h, H, P } = DOKON[4], W = w - .5, dd = d - 1.4, R = { rc: 0xffffff }, op = { old: [D(-1.9, 1.05, .75, 2.85, { ...R, nx: 1, fr: .78, zr: -.05, tok: 0 }), E(0, 2.4, 3.6, { et: 'oyma', ikki: 1, tep: .7, tepp: 'panjara', ...R, zr: -.03 }), D(1.9, 1.05, .75, 2.85, { ...R, nx: 1, fr: .78, zr: -.05, tok: 0 })], orqa: [E(-2.6, 1, 2.2, { et: 'yogoch', k: 'orqa' })] };
    q.at(0, 0, -.7, 0, q => { devorlar(q, { w: W, d: dd, h: H, ...op }); sokl(q, W, dd, .72, .08, 'tosh', TQ, { ...op, old: [{ x: 0, w: 99, y: 0 }] }); q.karniz('gisht', W, dd, H, { f: 'kcn' }); q.yassiTom(W, dd, H, { h: .5 }); polShift(q, W - .5, dd - .5, PY, h, { pm: 'marmar', sm: 'shift', sc: 0xffffff }); });
    const z = d / 2, a = 3.28, top = 4.7, kx = w / 2 - .8, B = 1.35, zz = z - B / 2, n = 1.4; // peshtoq
    for (const s of [-1, 1]) { q.quti('gisht', w / 2 - a, P, B, s * (w / 2 + a) / 2, 0, zz, { f: 'okcn', sol: 1 }); q.koshin(0, s * kx, .8, z + .012, .7, P - 1.42, 1); if (!q.lod) for (const e of [-.4, .4]) q.quti('gisht', .07, P - 1.5 + (e * s > 0 ? .78 : 0), .05, s * kx + e, .78, z + .025, { f: 'ocn', c: 0xf5e6c8 }); q.quti('tosh', w / 2 - a + .16, .75, B + .14, s * (w / 2 + a) / 2 + s * .04, 0, zz, { c: TQ, f: 'okcnt' }); q.quti('tosh', .6, .75, .6, s * (a - .45), 0, z - .42, { c: TQ, f: 'okcnt' }); q.ustun(top - .4 - .75, .17, s * (a - .45), .75, z - .42, { asos: .12, tc: TQ }); }
    q.quti('gisht', 2 * a, P - top, B, 0, top, zz, { f: 'okp' }); q.koshin(0, 0, P - .98 + .02, z + .012, 2 * kx + .7, .7); if (!q.lod) { q.quti('gisht', 2 * kx + .87, .07, .05, 0, P - .25, z + .025, { f: 'ocntp', c: 0xf5e6c8 }); q.quti('gisht', 2 * kx - .73, .07, .05, 0, P - 1.03, z + .025, { f: 'ocntp', c: 0xf5e6c8 }); }
    q.yassi('islimi', z + .012, { k: [.8, .8], o: [0, 5.35] })(-a + .06, a - .06, [4.78, 4.78, P - 1.1, P - 1.1]); if (!q.lod) for (const y of [4.72, P - 1.12]) q.quti('gisht', 2 * a, .06, .06, 0, y, z + .03, { f: 'ocntp', c: 0xf5e6c8 }); kartush(q, 5.2, 4.9, P - 1.22, z + .06);
    q.tosin(2 * a, 0, top - .4, z - .42, { h: .38, t: .36, qosh: [-a + .45, a - .45] }); q.tort([-a, top - .02, z - n], [a, top - .02, z - n], [a, top - .02, z], [-a, top - .02, z], 'shift', { r: [0, 0, 4, 1] });
    q.at(0, 0, zz, 0, q => { q.karniz('gisht', w, B, P - .04, { f: 'ocnk', e: .14, tish: q.lod ? 0 : 1, st: .3 }); q.quti('suvoq', w + .4, .1, B + .4, 0, P + .34, 0, { c: KR, f: 'okcntp' }); }); pogona(q, 5.4, .5, PY, z, 1, 0, { c: 0xe6dcc6 }); q.quti('tosh', 2 * a, PY, n, 0, 0, z - n / 2, { c: 0xe6dcc6, f: 'ot' }); q.yuza(-a, z - n, a, z, PY);
  },
};
QOLIP.dokon = (q, l) => DK[l](q);

/** Do'kon ichining o'lchami: joylashtirish uchun (olam.js har bir do'kon ichini alohida yasaydi) */
export const DICH = { 1: { w: 6.9, d: 8.1, h: 3.9, z: 0, e: 1 }, 2: { w: 7.3, d: 8.5, h: 4, z: 0, e: 1 }, 3: { w: 7.9, d: 8.9, h: 4.1, z: 0, e: 0 }, 4: { w: 8.2, d: 8.5, h: 4.5, z: -.7, e: 0 } };
QOLIP.dichi = (q, l, tur = 'oziq', bor = 1) => { const { w, d, h, z, e } = DICH[l], P = POL[tur]; q.at(0, 0, z, 0, q => polShift(q, w, d, PY + .004, h - .004, { pm: P[0], pc: P[1], sm: P[2], sc: P[3], ss: P[4] })); dokonIchi(q, w, d, h, { tur, e, z, bor: +bor }); };

// ---------- shahar do'konlari: 6 tur (rasm: "Shop 1-6") ----------
const YR = { rc: 0xe6c9a6 }, zinaP = (q, w, z, x = 0, c = 0xcfcabd) => pogona(q, w, .42, PY, z, 2, x, { m: 'beton', c });
/** Umumiy tana: old devor g'isht/suvoq, yon devorlar suvoq, burchaklarda g'isht ustunlar */
function tana(q, tur, o) {
  const { w = 10, d = 9, H = 5, h = 3.8 } = o, P = POL[tur], op = { old: o.old }; devorlar(q, { w, d, h: H, m: 'suvoq', c: o.c ?? 0xf4e9d6, mo: o.mo, co: o.co ?? (o.mo === 'gisht' ? 0xffffff : undefined), my: o.my, cy: o.cy, ic: DEV[tur], ...op }); polShift(q, w - .5, d - .5, PY, h, { pm: P[0], pc: P[1], sm: P[2], sc: P[3], ss: P[4] }); if (!q.lod) dokonIchi(q, w - .5, d - .5, h, { tur, e: 0 }); return { w, d, H };
}
const NPC = {
  gisht(q, tur, old, o = {}) { // 1-3: g'isht peshtoqli do'konlar
    const { w, d, H } = tana(q, tur, { old, mo: 'gisht' }), b = { c: 0xf3e6cc }; for (const s of [-1, 1]) { q.quti('gisht', .62, H, .1, s * (w / 2 - .31), 0, d / 2 + .05, { f: 'ocn' }); q.quti('gisht', .1, H, .7, s * (w / 2 + .05), 0, d / 2 - .25, { f: s > 0 ? 'nok' : 'cok' }); q.quti('gisht', .1, H, .6, s * (w / 2 + .05), 0, -d / 2 + .3, { f: s > 0 ? 'nok' : 'cok' }); q.quti('gisht', .1, .85, d - 1.3, s * (w / 2 + .05), H - .85, 0, { f: s > 0 ? 'nokp' : 'cokp' }); }
    q.quti('gisht', w - 1.2, .55, .1, 0, H - .55, d / 2 + .05, { f: 'op' }); sokl(q, w, d, .5, .16, 'gisht', 0xf6ecda, { old }); if (o.karniz !== 0) q.karniz('gisht', w, d, H - .06, { e: .2, st: .3 }); else { q.belbog('gisht', w, d, H, .16, .18, b); } q.belbog('suvoq', w, d, H + (o.karniz !== 0 ? .32 : .16), .1, .26, { c: 0xe9dcc0 }); q.yassiTom(w, d, H, { h: .4 }); zinaP(q, 2.9, d / 2 + .1); lavha(q, 3.7, .82, 0, 4.12, d / 2 + .08, { rc: 0xcdbd9c });
  },
  oziq(q) { NPC.gisht(q, 'oziq', [D(-2.9, 2.4, .7, 2.75, { ...YR, nx: 2, fr: .8, vit: 1 }), E(0, 1.9, 3.2, { et: 'yogsh', ikki: 1, tep: .5, ...YR }), D(2.9, 2.4, .7, 2.75, { ...YR, nx: 2, fr: .8, vit: 1 })]); q.at(0, 0, 4.6, 0, q => q.soyabon(9.1, 1.4, 3.98, { c: 0x4f9a68, h: .72 })); },
  kiyim(q) { NPC.gisht(q, 'kiyim', [D(-2.9, 2.4, .7, 2.75, { ...YR, nx: 2, fr: .8, vit: 2 }), E(0, 1.9, 3.2, { et: 'yogsh', ikki: 1, tep: .5, ...YR }), D(2.9, 2.4, .7, 2.75, { ...YR, nx: 2, fr: .8, vit: 2 })]); q.at(0, 0, 4.6, 0, q => { q.soyabon(8.9, 1.4, 3.98, { c: 0xf2e6d2, h: .72, et: .28 }); if (!q.lod) q.koshin(2, 0, 3.05, 1.42, 8.9, .14); }); },
  telefon(q) { const R = { rc: 0x59636a, rm: 'oq', rq: .06, tok: 0 }; NPC.gisht(q, 'telefon', [D(-2.5, 3.05, .3, 3.55, { ...R, nx: 2, fr: .78, vit: 3 }), E(0, 1.95, 3.69, { et: 'shisha', ikki: 1, tep: .78, ...R }), D(2.5, 3.05, .3, 3.55, { ...R, nx: 2, fr: .78, vit: 3 })], { karniz: 0 }); },
  dori(q) {
    const R = { rc: 0xffffff, rm: 'oq', rq: .06, tok: 0 }, t = 0x4aa3a8, old = [D(-2.5, 3.05, .3, 3.5, { ...R, nx: 2, fr: .78, vit: 4 }), E(0, 1.95, 3.64, { et: 'oqsh', ikki: 1, tep: .78, ...R }), D(2.5, 3.05, .3, 3.5, { ...R, nx: 2, fr: .78, vit: 4 })], { w, d, H } = tana(q, 'dori', { old, c: 0xffffff, mo: 'oq', my: 'oq', co: 0xffffff, cy: 0xffffff, mk: 'oq' });
    sokl(q, w, d, .28, .12, 'beton', 0xc3c5c2, { old }); q.belbog('oq', w, d, 4.1, .16, .3, { c: t }); q.belbog('oq', w, d, 4.26, .62, .18, { c: 0xfbfbf9 }); q.belbog('oq', w, d, 4.88, .2, .3, { c: t }); q.yassiTom(w, d, H, { h: .1, m: 'oq', c: 0xffffff, kc: t }); zinaP(q, 2.9, d / 2 + .05); lavha(q, 4.2, .86, 0, 4.22, d / 2 + .3, { c: 0xffffff, rc: t, fg: '#1d6f78' });
  },
  qurilish(q) {
    const old = [E(0, 4.3, 3.2, { et: 'temir', ikki: 1, rm: 'oq', rc: 0x7f8b90, y: .06, h: 3.3 })], { w, d, H } = tana(q, 'qurilish', { old, c: 0xf0e2ca }); sokl(q, w, d, .5, .16, 'gisht', 0xf4e8d2, { old }); for (const s of [-1, 1]) q.quti('suvoq', .7, H, .1, s * (w / 2 - .35), 0, d / 2 + .05, { c: 0xf0e2ca, f: 'ocn' }); q.quti('suvoq', w - 1.4, .85, .1, 0, H - .85, d / 2 + .05, { c: 0xf0e2ca, f: 'op' }); q.belbog('suvoq', w, d, H, .14, .18, { c: 0xcfc3aa }); q.yassiTom(w, d, H, { h: .2, m: 'suvoq', c: 0xf0e2ca });
    lavha(q, 4.3, .86, 0, 4.72, d / 2 + .1, { rc: 0x8b8272 }); q.at(0, 0, d / 2 + .05, 0, q => q.gofra(6.2, 1.5, 4.12, { m: 'gofra', c: 0xd9e4ea, h: .42, tir: [-2.8, 2.8] })); q.quti('beton', 5, .07, 1.2, 0, 0, d / 2 + .6, { c: 0xcfcabd, f: 'ocnt' }); q.yuza(-2.5, d / 2, 2.5, d / 2 + 1.2, .07); if (!q.lod) q.fonar(0, 3.72, d / 2 + .02);
  },
  choyxona(q) {
    const w = 10.4, d = 8.2, v = 2.6, old = [D(-2.7, 1.15, 1.05, 1.85, { ...YR, nx: 2, fr: .74, hosh: { t: 'yogoch', w: .1, c: 0xe6c9a6 } }), E(0, 1.5, 2.75, { et: 'oyma', tep: .34, ...YR, hosh: { t: 'yogoch', w: .12, c: 0xe6c9a6 } }), D(2.7, 1.15, 1.05, 1.85, { ...YR, nx: 2, fr: .74, hosh: { t: 'yogoch', w: .1, c: 0xe6c9a6 } })], y = .5;
    q.quti('gisht', w + .6, y, d + v + .5, 0, 0, v / 2 + .05, { c: 0xf6ecda, f: 'okcn' }); q.tort([-w / 2 - .3, y, d / 2 + v + .3], [w / 2 + .3, y, d / 2 + v + .3], [w / 2 + .3, y, d / 2 - .1], [-w / 2 - .3, y, d / 2 - .1], 'taxta'); q.yuza(-w / 2 - .3, -d / 2, w / 2 + .3, d / 2 + v + .3, y); q.sol(-w / 4 - .6, d / 2 + v + .28, w / 2 - 1.2, .06, 0, .3); q.sol(w / 4 + .6, d / 2 + v + .28, w / 2 - 1.2, .06, 0, .3);
    q.at(0, y - PY, 0, 0, q => { tana(q, 'choyxona', { w, d, H: 4.2, h: 3.7, old, c: 0xf8eedc, cy: 0xf0e2ca }); }); const zf = d / 2 + v; pogona(q, 3, .45, y, zf + .25, 3, 0, { m: 'gisht', c: 0xf6ecda });
    for (const x of [-w / 2 + .3, -1.7, 1.7, w / 2 - .3]) { q.quti('tosh', .42, .5, .42, x, y, zf - .1, { c: TQ }); q.ustun(2.95 - .5, .14, x, y + .5, zf - .1, { asos: .06 }); } q.tosin(w + .2, 0, y + 2.95, zf - .1, { h: .26, qosh: [-w / 2 + .3, -1.7, 1.7, w / 2 - .3] }); for (const s of [-1, 1]) q.at(s * (w / 2 - .3), 0, d / 2 + v / 2, PI / 2, q => q.tosin(v, 0, y + 2.95, 0, { h: .26 }));
    if (!q.lod) for (let i = 0; i < 21; i++) q.quti('yogoch', .13, .15, v + .75, -w / 2 + .1 + i * (w - .2) / 20, y + 3.21, d / 2 + v / 2 + .3, { f: 'ocnp' }); q.quti('yogoch', w + .7, .06, v + .8, 0, y + 3.36, d / 2 + v / 2 + .35, { c: 0xe6c9a6, f: 'ocnpt', yot: 1 }); q.quti('suvoq', w + .5, .72, d + v + .55, 0, y + 3.42, v / 2 + .1, { c: 0xf4e8d2, f: 'okcn' }); q.quti('suvoq', w + .7, .1, d + v + .75, 0, y + 4.14, v / 2 + .1, { c: 0xd6cdbb, f: 'okcnt' });
    for (const s of [-1, 1]) { q.tutqich([s * 1.95, y, zf - .1], [s * (w / 2 - .5), y, zf - .1], { m: 'yogoch', c: 0xffffff, w: .055, h: .8, q: .16, sol: 1 }); q.tutqich([s * (w / 2 - .3), y, zf - .4], [s * (w / 2 - .3), y, d / 2 + .1], { m: 'yogoch', c: 0xffffff, w: .055, h: .8, q: .16, sol: 1 }); q.fonar(s * 1.25, y + 2.2, d / 2); } lavha(q, 4, .82, 0, y + 3.5, zf + .32, { rc: 0xa9794a });
  },
};
QOLIP.npc = (q, t) => NPC[t](q);

// ---------- eshik tabaqalari ----------
const TABAQA = {}; export const DARV = {};
/** Tabaqa: oshiq-moshig'i x=0 da, +x tomonga 1 m, bo'yi 1 m (o'lchami joyida cho'ziladi) */
export function tabaqa(tur, w, h) {
  const k = `${tur}|${w.toFixed(2)}|${h.toFixed(2)}`; if (TABAQA[k]) return TABAQA[k]; const q = new Qur(0), t = .05, f = (m, W, H, x, y, z = 0, d = t, o = {}) => q.quti(m, W, H, d, x, y, z, { f: 'okcntp', ...o });
  if (tur === 'oyma') { f('yogoch', w, h, w / 2, 0, 0, .05, { c: 0xffffff }); const n = 3, a = .07, H = [h * .46, h * .2, h * .2]; let y = a; for (const ph of [h * .2, h * .46, h * .2]) { for (const s of [1, -1]) { q.quti('oyma', w - 2 * a, ph, .012, w / 2, y, s * .032, { f: 'okcntp', c: 0xffffff }); for (const e of [0, 1]) { q.quti('yogoch', w - 2 * a + .03, .025, .03, w / 2, y - .02 + e * ph, s * .035, { c: 0xffe2c0, yot: 1, f: 'okcntp' }); q.quti('yogoch', .025, ph, .03, a - .01 + e * (w - 2 * a + .02), y, s * .035, { c: 0xffe2c0, f: 'okcntp' }); } } y += ph + a * .75; } for (const s of [1, -1]) q.aylan('oq', [[.05, 0], [.05, .02], [.02, .03]], w - .09, h * .47, s * .05, 8, { c: 0xd8a94f }); }
  else if (tur === 'yogoch') { f('yogoch', w, h, w / 2, 0); for (const s of [1, -1]) for (const [y, ph] of [[.12, h * .34], [h * .34 + .24, h * .56 - .16]]) q.quti('yogoch', w - .26, ph, .014, w / 2, y, s * .03, { c: 0xd9b48c, f: 'okcntp' }); }
  else if (tur === 'temir') { f('temir', w, h, w / 2, 0, 0, .05, { c: 0xa9b8bd }); for (const s of [1, -1]) { q.quti('temir', w - .14, h - .16, .012, w / 2, .08, s * .03, { c: 0xb6c4c8, f: 'okcntp' }); q.quti('temir', w - .14, .03, .02, w / 2, h * .48, s * .035, { c: 0x9aa9ad, f: 'okcntp' }); } }
  else if (tur === 'yogsh') { f('yogoch', .13, h, .065, 0); f('yogoch', .13, h, w - .065, 0); f('yogoch', w, .14, w / 2, h - .14, 0, t, { yot: 1 }); f('yogoch', w - .26, h * .34, w / 2, 0); for (const s of [1, -1]) q.quti('oyma', w - .34, h * .24, .012, w / 2, h * .05, s * .028, { f: 'okcntp' }); q.gr('sha', () => q.tort([.13, h * .34, 0], [w - .13, h * .34, 0], [w - .13, h - .14, 0], [.13, h - .14, 0], 'oq')); }
  else if (tur === 'oqsh') { const c = { c: 0xf7f7f3 }; f('oq', .07, h, .035, 0, 0, t, c); f('oq', .07, h, w - .035, 0, 0, t, c); f('oq', w, .08, w / 2, h - .08, 0, t, c); f('oq', w, .14, w / 2, 0, 0, t, c); q.gr('sha', () => q.tort([.07, .14, 0], [w - .07, .14, 0], [w - .07, h - .08, 0], [.07, h - .08, 0], 'oq')); }
  else if (tur === 'oq') { const c = { c: 0xf7f7f3 }; f('oq', .1, h, .05, 0, 0, t, c); f('oq', .1, h, w - .05, 0, 0, t, c); f('oq', w, .1, w / 2, h - .1, 0, t, c); f('oq', w - .2, h * .4, w / 2, 0, 0, t, c); f('oq', w - .2, h * .3, w / 2, .1, 0, t + .02, { c: 0xe6e6e0 }); q.gr('sha', () => q.tort([.1, h * .4, 0], [w - .1, h * .4, 0], [w - .1, h - .1, 0], [.1, h - .1, 0], 'oq')); }
  else if (tur === 'shisha') { const c = { c: 0x3a4145 }; f('oq', .07, h, .035, 0, 0, t, c); f('oq', .07, h, w - .035, 0, 0, t, c); f('oq', w, .08, w / 2, h - .08, 0, t, c); f('oq', w, .16, w / 2, 0, 0, t, c); q.gr('sha', () => q.tort([.07, .16, 0], [w - .07, .16, 0], [w - .07, h - .08, 0], [.07, h - .08, 0], 'oq')); }
  else if (tur.startsWith('dar')) return TABAQA[k] = DARV.f(q, +tur[3], w, h);
  else if (tur === 'rol') { const n = 5; for (let i = 0; i < n; i++) q.quti('oq', w, h / n - .015, .05, w / 2, i * h / n, 0, { c: 0xdfe2e0, f: 'okcntp' }); q.quti('oq', .3, .06, .08, w / 2, .12, 0, { c: 0x6d7376, f: 'okcntp' }); return TABAQA[k] = q; }
  else { const c = { c: 0xefe6d6 }; f('oq', w, h, w / 2, 0, 0, t, c); for (const s of [1, -1]) for (const [y, ph] of [[.14, h * .32], [h * .32 + .28, h * .56 - .2]]) { q.quti('oq', w - .28, ph, .01, w / 2, y, s * .028, { c: 0xe0d4bf, f: 'okcntp' }); } }
  for (const s of [1, -1]) if (tur !== 'oyma') { q.quti('oq', .03, .03, .06, w - .1, h * .47, s * .05, { c: 0x8a8f92, f: 'okcntp' }); q.quti('oq', /sh/.test(tur) ? .03 : .13, /sh/.test(tur) ? .5 : .025, .025, w - (/sh/.test(tur) ? .1 : .15), h * .47 - (/sh/.test(tur) ? .2 : 0), s * .085, { c: 0xb9bdbd, f: 'okcntp' }); }
  return TABAQA[k] = q;
}
/** Sinov uchun: eshik tabaqalari bitta guruhda */
export function eshikMesh(e, mat, och = 0) { const g = new T.Group; const n = e.ikki ? 2 : 1, w = e.w / n; for (let i = 0; i < n; i++) { const q = tabaqa(e.tur, w, e.h), h = new T.Group; for (const k in q.b) { if (k === 'sha') continue; const m = new T.Mesh(q.b[k].geo(), mat); m.castShadow = true; h.add(m); } h.position.set(i ? e.w / 2 : -e.w / 2, 0, 0); h.rotation.y = i ? PI + (och || 0) * -1.4 + 0 : (och || 0) * 1.4; g.add(h); } g.position.set(e.x, e.y, e.z); g.rotation.y = e.ry; return g; }
