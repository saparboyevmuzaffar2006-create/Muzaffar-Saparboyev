// Boshqa o'yinchilar: silliq harakat, mashinasi, qoldirib ketgan mashinasi, ustidagi ism va mikrofon belgisi
import * as T from 'three';
import { scene, cam } from './sahna.js';
import { carMesh, carGeo } from './cars.js';
import { avtoBor, avtoMat, loadAvto } from './avto.js';
import { CARS, CLOTHES } from './data.js';
import { $, S, G, P, car, mode, sin, cos, abs, min, max, hypot, exp, wrap, clamp, PI } from './umumiy.js';
import { yerda, tos } from './yurish.js';
import { carM, orinQoy } from './mashina.js';
const ASOS = 100, JOY = 28, MIK = '<svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg>', V = new T.Vector3;
/** Uzoq safar sahnalari raqami (0 - shahar va uning atrofi): bir joyga borganlar o'sha yerda ham bir-birini ko'radi */
export const SAHNA = { toshkent: 1, istanbul: 2, dubay: 3, parij: 4 }, sahnam = () => mode.sahna ? SAHNA[mode.trip?.id] || 9 : 0;
/** Serverdagi vaqtinchalik raqam -> o'yinchi */
export const odamlar = new Map; let mash = [];
const bosh = () => { const b = new Set([...odamlar.values()].map(o => o.slot)); for (let i = 0; i < JOY; i++) if (!b.has(ASOS + i)) return ASOS + i; return -1; };
const mashOl = m => { if (!m) return; const u = m.userData; scene.remove(m); u.yoq = true; if (u.y) { u.y.userData.yoq = true; u.y.children[0]?.material.dispose(); } u.u?.material?.dispose(); };
/** Boshqa o'yinchi mashinasi: yaqinda to'liq (salon, aylanadigan g'ildirak), uzoqda yengil nusxa */
function mashLod(g, o, d) {
  const u = g.userData, bor = avtoBor(o.car), yaq = !bor || d < (u.y?.visible ? 25 : 21); if (yaq && !u.y) { u.y = carMesh(o.car, o.col ?? undefined); g.add(u.y); }
  if (!yaq && !u.u) { u.u = {}; loadAvto([o.car]).then(() => { if (u.yoq) return; u.u = new T.Mesh(carGeo(o.car, .45).paint, avtoMat(o.car, o.col ?? CARS[o.car].color)); u.u.castShadow = true; g.add(u.u); }).catch(() => { u.u = null; }); } if (u.u?.isMesh) u.u.visible = !yaq; if (u.y) u.y.visible = yaq || !u.u?.isMesh;
}
const korinadi = o => o.x !== null && o.sah === sahnam() && !S.hid.includes(o.p);
/** Ko'rinishi: ism, mashina, kiyim, qoldirgan mashinasining joyi */
export function keldi(i) {
  let o = odamlar.get(i.k); if (!o) odamlar.set(i.k, o = { no: i.k, slot: bosh(), x: null, y: 0, z: 0, r: 0, h: 0, v: 0, m: 0, sah: 0, t0: 0, ph: 0, sp: 0, w: 0, kor: false, tos: 0, gap: false });
  if (o.n !== i.n || o.own !== i.own) { o.el?.remove(); const e = document.createElement('span'); e.innerHTML = MIK; e.append(i.n); if (i.own) e.classList.add('ega'); if (o.gap) e.classList.add('gap'); e.hidden = true; $('nomlar').append(e); o.el = e; }
  const c = CARS[i.car] ? i.car : 'shovot', col = i.col ?? null; if (o.car !== c || o.col !== col) { mashOl(o.cm); o.cm = null; o.car = c; o.col = col; } const out = CLOTHES[i.out] ? i.out : 'p_oddiy'; if (o.slot >= 0 && o.out !== out) { G.people.look(o.slot, out); G.people.hide(o.slot); }
  Object.assign(o, { p: i.p, n: i.n, l: i.l, own: i.own, out }); if (i.cp) { o.cp = { x: i.cp[0], z: i.cp[1], h: i.cp[2] / 65536 * 2 * PI, y: null, v: 0 }; } else o.cp = null;
}
export function ketdi(no) { const o = odamlar.get(no); if (!o) return; o.el?.remove(); mashOl(o.cm); if (o.slot >= 0) G.people.hide(o.slot); odamlar.delete(no); }
export const hammasiKetdi = () => { for (const n of [...odamlar.keys()]) ketdi(n); mash = []; };
/** Joylashuvlar (ikkilik xabar): har biri 17 bayt */
export function joylar(b) {
  const d = new DataView(b), now = performance.now(); for (let i = 1; i + 17 <= d.byteLength; i += 17) {
    const o = odamlar.get(d.getUint16(i)); if (!o) continue; const m = d.getUint8(i + 2), x = d.getInt32(i + 3) / 100, z = d.getInt32(i + 7) / 100, y = d.getInt16(i + 11) / 50, r = d.getUint16(i + 13) / 65536 * 2 * PI, v = d.getInt16(i + 15) / 100, dt = (now - o.t0) / 1000, uz = o.x === null || o.sah !== m >> 4 || hypot(x - o.x, z - o.z) > 30;
    o.m = m & 15; o.sah = m >> 4; o.w = !uz && (o.m === 1 || o.m === 6) && dt < 1.2 ? clamp(wrap(r - o.tr) / max(.12, dt), -1.7, 1.7) : 0; if (uz) { o.x = x; o.z = z; o.y = y; o.r = r; o.sp = 0; } Object.assign(o, { tx: x, tz: z, ty: y, tr: r, v, t0: now });
  }
}
/** Har kadrda: server sekundiga 2-5 marta aytgan joylar orasini tezlik bo'yicha silliqlaydi (kameradan oldin) */
export function odamYur(dt) {
  const now = performance.now(); mash = []; for (const o of odamlar.values()) {
    if (o.x === null) continue; const a = min(.75, (now - o.t0) / 1000), mv = abs(o.v) > .15, av = o.m === 1 || o.m === 6, r = o.tr + o.w * min(a, .4), rm = o.tr + o.w * min(a, .4) * .5, ox = o.x, oz = o.z, k = 1 - exp(-dt * (av ? 9 : 11));
    o.x += (o.tx + (mv ? sin(rm) * o.v * a : 0) - o.x) * k; o.z += (o.tz + (mv ? cos(rm) * o.v * a : 0) - o.z) * k; o.y += (o.ty - o.y) * (1 - exp(-dt * 12)); o.r = wrap(o.r + wrap(r - o.r) * (1 - exp(-dt * 10))); o.h = o.r; const s = hypot(o.x - ox, o.z - oz) / max(dt, .001); o.sp += (s - o.sp) * min(1, dt * 9); o.yo = (o.x - ox) * sin(o.r) + (o.z - oz) * cos(o.r); o.kor = korinadi(o);
    if (o.kor && !mode.sahna) { if (o.m === 1) mash.push(o); else if (o.cp && hypot(o.cp.x - P.x, o.cp.z - P.z) < 190) mash.push(o.cp); }
  }
}
/** Kimningdir mashinasida ketayotgan o'yinchi: o'sha mashinaning bo'sh o'rindig'iga o'tiradi. o bo'lmasa - o'zim */
let orinB = new Map; const JO = [1, 3, 2]; function yolda(o) {
  let m = null, q = null, id = 0; const x = o ? o.x : P.x, z = o ? o.z : P.z; if (o && mode.in && hypot(car.x - x, car.z - z) < 3) { m = carM; q = car; } else for (const b of odamlar.values()) if (b.m === 1 && b.kor && hypot(b.x - x, b.z - z) < 3 && b.cm?.userData.y?.visible) { m = b.cm.userData.y; q = { x: b.x, y: b.y, z: b.z, h: b.r }; id = b.no; break; } if (!m) return false;
  const L = orinB.get(id) || orinB.set(id, new Set(m === carM ? (G.yolovchi ? G.J.o.Y.map(y => y[1] + 1) : []) : [])).get(id), i = JO.find(i => !L.has(i)); if (!i) return false; L.add(i); return orinQoy(o ? o.slot : 0, o ? o.out : S.outfit, m, q, i);
}
/** Har kadrda kameradan keyin: gavda, mashina va ism */
export function odamChiz(dt) {
  if (!odamlar.size) return; orinB = new Map; if (mode.yol) yolda(null); cam.updateMatrixWorld(); const W = innerWidth, H = innerHeight, Y = []; let n = 0;
  for (const o of odamlar.values()) {
    if (o.x === null) continue; const d = hypot(o.x - P.x, o.z - P.z), hay = o.m === 1, c = o.cp; let mk = false;
    if (o.kor && !mode.sahna && (hay ? d < 230 : c && hypot(c.x - P.x, c.z - P.z) < 190)) { if (!o.cm) scene.add(o.cm = new T.Group); mashLod(o.cm, o, hay ? d : hypot(c.x - P.x, c.z - P.z)); mk = true; if (hay) { o.cm.position.set(o.x, o.y, o.z); o.cm.rotation.y = o.r; if (abs(o.yo) < 4 && o.cm.userData.y?.visible) o.cm.userData.y.userData.yur?.(o.yo, clamp(o.sp > 1 ? o.w * 2.4 / o.sp : 0, -.5, .5), 0); } else { if (c.y === null || (o.tos -= dt) < 0) { o.tos = 1; c.y = yerda(c.x, c.z, 1.2); } o.cm.position.set(c.x, c.y, c.z); o.cm.rotation.y = c.h; } } if (o.cm) o.cm.visible = mk;
    // rulda yoki yo'lovchi o'rindig'ida: yaqindagi mashina oynasidan ko'rinadi
    const sal = o.slot >= 0 && o.kor && d < 34 && !mode.sahna && (hay ? mk && o.cm.userData.y?.visible && orinQoy(o.slot, o.out, o.cm.userData.y, { x: o.x, y: o.y, z: o.z, h: o.r }, 0) : o.m === 6 && yolda(o));
    if (sal) ; else if (o.slot >= 0) { if (o.kor && !hay && o.m !== 6 && d < 130) { const s = o.sp, ot = o.m === 4 || o.m === 5 || o.m === 7; if (!ot) o.ph += min(s, 6.5) * dt * (s > 3.6 ? 1.75 : 2.3); G.people.set(o.slot, o.x, o.y, o.z, o.r, o.ph, ot || s < .12 ? 0 : s < 3.4 ? s / 5 : clamp(s / 4.4, .7, 1.3), o.m === 3 ? 1 : ot ? o.m : 0); } else G.people.hide(o.slot); }
    // ism: yaqinda, devor ortida emas
    const e = o.el; let ko = o.kor && d < (hay ? 60 : 38); if (ko) { const h = o.y + (hay || o.m === 6 ? CARS[o.car].H + .4 : o.m === 5 ? 1.25 : o.m === 7 ? .7 : o.m === 4 ? 1.1 : 2.02); if ((o.dv = (o.dv ?? 0) - dt) < 0) { o.dv = .25 + n * .013; o.dev = !mode.sahna && tos().nur(cam.position.x, cam.position.y, cam.position.z, o.x, h - .3, o.z, .02) < .97; } V.set(o.x, h, o.z).project(cam); ko = !o.dev && V.z < 1 && abs(V.x) < 1.02 && abs(V.y) < 1.02;
      if (ko) { const x = (V.x + 1) * W / 2; let y = (1 - V.y) * H / 2; for (const q of Y) if (abs(q[0] - x) < 70 && abs(q[1] - y) < 17) y = q[1] - 18; Y.push([x, y]); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; e.style.opacity = clamp(1.5 - d / 30, .4, 1).toFixed(2); } } if (e.hidden === ko) e.hidden = !ko; n++;
  }
}
/** Mashinalar to'qnashuv va yo'l harakati uchun: haydalayotgani ham, qo'yib ketilgani ham */
export const mashinalar = () => mash;
export const koringanlar = () => [...odamlar.values()].filter(o => o.kor);
/** Kim gapiryapti: ismi yonida mikrofon belgisi */
export const gapir = (no, v) => { const o = odamlar.get(no); if (!o || o.gap === v) return; o.gap = v; o.el?.classList.toggle('gap', v); };
export const pidli = p => { for (const o of odamlar.values()) if (o.p === p) return o; return null; };
