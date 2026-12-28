// O'z mashinasi: gaz, tormoz, qo'l tormozi, avtomat korobka (vitesni gaz va tormoz o'zi almashtiradi), burilish, sirpanish, to'qnashuv, yoqilg'i
import * as T from 'three';
import { scene } from './sahna.js';
import { CARS } from './data.js';
import { cheklov } from './dunyo.js';
import { S, G, P, car, mode, $, sin, cos, abs, min, max, PI, hypot, clamp, lerp, sign, exp, ceil } from './umumiy.js';
import { keys, inp, sig, faraKor } from './boshqaruv.js';
import { carMesh } from './cars.js';
import { tun, ozTun, orin } from './avto.js';
import { titra } from './sezgi.js';
import { toast } from './ekran.js';
import { sound, dvigatel } from './tovush.js';
import { traffic } from './harakat.js';
import { tos, yerda, tayyor } from './yurish.js';
import { mh, yoqHol, jihozi } from './qoida15.js';
import { YQ } from './data15.js';
import { ustida } from './joy15.js';
import { zarra } from './zarra.js';
import { bajar } from './ekran.js';
const YQN = [1.15, -1.15]; export let carM = null; const spot = new T.SpotLight(0xfff0cf, 0, 60, .55, .6, 1.2); scene.add(spot, spot.target);
export const setCar = () => { if (carM) { scene.remove(carM); carM.userData.yoq = true; } carM = carMesh(S.car, S.colors[S.car], true); scene.add(carM); car.y = carM.position.y = max(0, yerda(car.x, car.z, 1)); S.fuel[S.car] ??= CARS[S.car].tank; holKor(); };
/** Kir va shikast kuzovda ko'rinadi */
const holKor = () => { const m = mh(S); holE = `${m.k | 0}|${m.h | 0}`; carM.userData.holat?.(m.k / 100, clamp((88 - m.h) / 70, 0, 1)); };
/** Odamni m mashinaning i-o'rindig'iga o'tqazadi. q - mashina holati {x, y, z, h}. O'rindiq yo'q yoki oynasi qoraytirilgan bo'lsa false */
export function orinQoy(slot, kim, m, q, i) { const o = m?.visible && orin(m, i); if (!o) return false; const s = sin(q.h), k = cos(q.h); G.people.look(slot, kim); G.people.set(slot, q.x + s * o[2] + k * o[0], q.y + o[1], q.z + k * o[2] - s * o[0], q.h, 0, 0, i ? 12 : 11, o[3]); return true; }
/** O'yinchining o'zi rulda ko'rinadi (salon ichidan qaraganda emas) */
G.haydovchiJoyi = () => carM && orin(carM, 0);
export function haydovchi() { if (!mode.in) return; const h = G.people.s[0]; if (h) h.rulda = car.st || 0; if (S.soz.kam === 2 || !orinQoy(0, S.outfit, carM, car, 0)) G.people.hide(0); }
/** Mashinani shu joyga qo'yadi (evakuator, servis, moyka) */
export function mashinaQoy(x, y, z, h) { Object.assign(car, { x, y, z, h, v: 0, vl: 0, w: 0, gas: 0, st: 0, pt: 0, rl: 0, g: 'P', v0: 0 }); carM.position.set(x, y, z); carM.rotation.set(0, h, 0); if (mode.in) { P.x = x; P.y = y; P.z = z; P.r = h; } }
export const mashinaKor = k => { if (carM) carM.visible = k; };
/** Vites. Yurib ketayotganda P va qarama-qarshi yo'nalish qo'yilmaydi */
export function vites(g) { if (!mode.in || car.g === g) return; if (g === 'P' && abs(car.v) > 1 || g === 'R' && car.v > 1.2 || g === 'D' && car.v < -1.2) return toast('Avval to‘xtang'); car.g = g; sound(240, .05, 'square', .04); }
let zarbKim = 0; // oxirgi zarba: 0 devor, 1 mashinaga o'zi urildi, 2 unga kelib urishdi
const UZAT = [0, .14, .28, .46, .7, 1.02]; // avtomat korobkaning 5 pog'onasi (eng katta tezlikdan ulush)
let quruq = false, chir = 0, kutR = 0, holE = '', urT = 0, tutT = 0, chT = 0, kamT = 0; const ozH = () => S.mas[S.car] ||= { g: 0, gl: 0, f: 0, h: 100, k: 0, q: [] };
export function mashinaQadam(dt) {
  const c = CARS[S.car]; let gas = 0, brk = 0, st = 0, qol = car.qol;
  if (mode.in) { // gaz oldinga yurgizadi; tormoz avval to'xtatadi, bosib turilsa bir lahzadan keyin orqaga yurgizadi
    const o = keys.u || inp.gas, t = keys.d || inp.brk; if (!t) kutR = 0; if (t && (car.v > .4 || o)) { brk = 1; kutR = .35; } else if (t && kutR > 0) { brk = 1; kutR -= dt; } else if (t) { vites('R'); gas = 1; } else if (o) { if (car.v < -.4) brk = 1; else { vites('D'); gas = 1; } } st = inp.rul; if (keys.b || inp.qol) qol = 1; if (gas && car.qol && !keys.b) { car.qol = 0; qol = keys.b || inp.qol ? 1 : 0; }
  } else { qol = 1; car.g = 'P'; }
  car.gas += clamp(gas - car.gas, -dt * 6, dt * 3.4); car.brk += clamp(brk - car.brk, -dt * 9, dt * 7); const yq = yoqHol(S), F = yq.q, bosh = F <= 0, H0 = mh(S), soz = H0.h >= 60 ? 1 : .45 + .55 * H0.h / 60, kuch = YQ[yq.t].kuch * soz * (jihozi(S, 'dv') ? 1.12 : 1), ush = G.ushla?.() ?? 1, top = bosh ? 4.5 : max(4.5, c.max * (soz < 1 ? soz : 1) * (yq.t === 'm' ? .95 : 1)), tr = car.g === 'R' ? 8 : top, yo = car.g === 'R' ? -1 : car.g === 'D' ? 1 : 0, sv = abs(car.v); if (mode.in && bosh && !quruq) { if (H0.f && (S.fuel[S.car] ?? 0) > 0) { bajar({ t: 'yoqtur', f: 0 }, true); toast(`${YQ[H0.g].name} tugadi, benzinga o‘tdi`); } else toast('Yoqilg‘i tugadi. Sekin yurib shoxobchaga boring yoki evakuator chaqiring'); } quruq = bosh; if (mode.in && !bosh && F < yq.T * .12) { if (!kamT) { kamT = 1; toast(`${YQ[yq.t].name} kam qoldi`); } } else kamT = 0;
  // tortish, tormoz, qarshilik
  let a = 0; if (yo) { const v = car.v * yo; a = yo * min(c.acc * kuch, 8.5 * ush) * (car.g === 'R' ? .62 : 1) * car.gas * max(0, 1 - max(0, v / tr) ** 1.7); }
  let sek = .18 + sv * .032 + sv * sv * .0009 + car.brk * 12.5 * ush * (jihozi(S, 'tormoz') ? 1.25 : 1) + (qol ? 6.2 * ush : 0) + (car.g === 'P' ? 9 : 0); const dv = sek * dt; car.v += a * dt; car.v = abs(car.v) <= dv && !(a && car.brk < .1 && !qol) ? (a && !qol && car.brk < .1 ? car.v : 0) : car.v - sign(car.v) * dv;
  // burilish: old g'ildirak rulga, tezlik oshsa kamroq buriladi; shina ushlay olmasa sirpanadi
  car.st = lerp(car.st, st, min(1, dt * 13)); const ang = car.st * lerp(.62, .075, clamp(sv / 34, 0, 1)), g = qol && sv > 3 ? 1 : 0, wm = 9.2 * ush / max(1, sv); let w = car.v / (c.L * .6) * Math.tan(ang); w = clamp(w, -wm, wm) * (g ? 1.5 : 1); car.w += (w - car.w) * min(1, dt * (g ? 5 : 11));
  zarbKim = 0; const s0 = sin(car.h), k0 = cos(car.h); let vx = s0 * car.v + k0 * car.vl, vz = k0 * car.v - s0 * car.vl; car.h -= car.w * dt; const s = sin(car.h), k = cos(car.h); car.v = vx * s + vz * k; car.vl = (vx * k - vz * s) * exp(-dt * (g ? 1.9 : 13 * ush * ush));
  if (sv < .3 && !car.gas) car.vl = 0; vx = s * car.v + k * car.vl; vz = k * car.v - s * car.vl; const ox = car.x, oz = car.z, n = max(1, ceil(hypot(vx, vz) * dt / .35)); let zarb = 0; const yaqin = mode.in || sv > .05;
  for (let i = 0; i < n; i++) { car.x += vx * dt / n; car.z += vz * dt / n; if (!yaqin) continue; const o = c.L * .29, r = c.W * .54, u = (vx * s + vz * k < 0 ? -.47 : .47) * c.L; if (tos().tepa(car.x + s * u, car.z + k * u, car.y, .42)) { car.x -= vx * dt / n; car.z -= vz * dt / n; zarb = max(zarb, hypot(vx, vz)); vx *= -.12; vz *= -.12; }
    for (const e of [1, -1]) { const px = car.x + s * o * e, pz = car.z + k * o * e, p = { x: px, z: pz }; let nn = tos().push(p, r, car.y, 1.3, .34); const H = [];
      for (const t of traffic) { if (!t.kor) continue; for (const q of t.nq || YQN) { const tx = t.x + sin(t.h) * q, tz = t.z + cos(t.h) * q, dx = p.x - tx, dz = p.z - tz, d = hypot(dx, dz), R = r + (t.yr || .92); if (d < R && d > .01) { p.x = tx + dx / d * R; p.z = tz + dz / d * R; H.push([t, dx / d, dz / d, q]); } } }
      for (const t of G.net.mashinalar()) { const d2 = { x: p.x, z: p.z }; for (const q of [1.15, -1.15]) { const tx = t.x + sin(t.h) * q, tz = t.z + cos(t.h) * q, dx = p.x - tx, dz = p.z - tz, d = hypot(dx, dz), R = r + .92; if (d < R && d > .01) { p.x = tx + dx / d * R; p.z = tz + dz / d * R; nn = { x: dx / d, z: dz / d }; zarbKim = 1; } } void d2; }
      for (const [t, nx, nz, q] of H) { const rv = (vx - sin(t.h) * t.v - (t.vx || 0)) * nx + (vz - cos(t.h) * t.v - (t.vz || 0)) * nz; if (rv < 0) { const oz0 = -(vx * nx + vz * nz), J = -rv * (t.ogir ? 1.1 : .62); vx += nx * J; vz += nz * J; if (!t.ogir) { t.vx = (t.vx || 0) - nx * J * .8; t.vz = (t.vz || 0) - nz * J * .8; t.vw = (t.vw || 0) + (sin(t.h) * nz - cos(t.h) * nx) * J * q * .35; } t.stop = 2.6; t.v *= .3; car.w += (s * nz - k * nx) * e * J * .16; if (-rv > zarb) zarbKim = oz0 > -rv * .4 ? 1 : 2; zarb = max(zarb, -rv); } }
      if (nn) { const vn = vx * nn.x + vz * nn.z; if (vn < 0) { const J = -vn * 1.14; vx += nn.x * J; vz += nn.z * J; const fr = 1 - min(.5, dt * 5); vx *= fr; vz *= fr; car.w += (s * nn.z - k * nn.x) * e * J * .2; zarb = max(zarb, -vn); } }
      car.x += p.x - px; car.z += p.z - pz; }
    car.v = vx * s + vz * k; car.vl = vx * k - vz * s; }
  if (zarb > 2.2) { sound(90, .22, 'square', min(.2, .05 + zarb * .012), 38); if (zarb > 6) sound(1500, .18, 'sawtooth', .03, 300); G.silkin = min(.5, zarb * .045); if (mode.in) titra(zarb > 9 ? 220 : zarb > 5 ? 120 : 50); }
  urT -= dt; if (mode.in && zarb > 3 && urT <= 0) { urT = .5; const m = ozH(), o = m.h; m.h = max(0, m.h - min(45, (zarb - 2.2) ** 1.25 * .9)); G.urildi?.(zarb, zarbKim); if (o >= 60 && m.h < 60) toast('Mashina shikastlandi. Avtoservisda tuzattiring'); else if (o >= 25 && m.h < 25) toast('Dvigatel tutayapti. Servisga boring yoki evakuator chaqiring'); for (let i = 0; i < 8; i++) zarra(car.x + sin(car.h) * c.L * .5 * sign(car.v || 1), car.y + .5, car.z + cos(car.h) * c.L * .5 * sign(car.v || 1), (Math.random() - .5) * 4, Math.random() * 2.6, (Math.random() - .5) * 4, .6, .06, .03, i % 2 ? 0x3a3f42 : 0xffb35a, 1, 7, .6); } cheklov(car);
  const yl = hypot(car.x - ox, car.z - oz); if (mode.in && yl > 0) {
    const l = yl * .0022 * (1 + car.gas * .25) * YQ[yq.t].sarf, m = ozH(), y = ustida(car.x, car.z), nam = G.havo?.nam || 0; if (yq.t === 'p' || yq.t === 'm') m.gl = max(0, m.gl - l); else S.fuel[S.car] = max(0, F - l); G.yurdi[0] += yl; m.k = min(100, m.k + yl * (.004 + (y === 'dala' ? .03 : 0) + nam * .02)); if (`${m.k | 0}|${m.h | 0}` !== holE) holKor(); car.ust = y;
    // chang (tuproqda), suv sachrashi (ho'l yo'lda), shina tutuni (sirpanganda)
    if ((chT -= dt) < 0 && sv > 4) { const x = car.x - s * c.L * .42, z = car.z - k * c.L * .42, o = () => (Math.random() - .5); if (nam > .25 || y === 'dala' && nam < .1) { chT = max(.03, .3 / sv); const w = nam > .25; for (const e of [-.7, .7]) zarra(x + k * e + o() * .3, car.y + .12, z - s * e + o() * .3, -s * sv * .12 + o(), .5 + Math.random() * (w ? 1.1 : .8), -k * sv * .12 + o(), w ? .6 : 1.5, w ? .12 : .35, w ? .8 : 1.9, w ? 0xdfe8ec : 0xc7ab7e, (w ? .22 : .34) * min(1, sv / 16), w ? 2.4 : -.1, 1.6); } else if (chir > .45) { chT = .05; for (const e of [-.7, .7]) zarra(x + k * e, car.y + .15, z - s * e, o() * .8, .5, o() * .8, 1.1, .3, 1.5, 0xe4e4e0, .3 * chir, -.15, 1.4); } }
  }
  if (mode.in && (tutT -= dt) < 0) { if (H0.h < 40) { tutT = H0.h < 25 ? .08 : .22; const q = H0.h < 25; zarra(car.x + sin(car.h) * c.L * .36 + (Math.random() - .5) * .5, car.y + 1, car.z + cos(car.h) * c.L * .36 + (Math.random() - .5) * .5, (Math.random() - .5) * .4, .9 + Math.random() * .5, (Math.random() - .5) * .4, 1.8, .25, 1.5, q ? 0x3a3a3c : 0xb9bcbe, q ? .5 : .3, -.25, .5); } else if (yq.t !== 'e' && car.gas > .55 && sv < 9) { tutT = .16; const e = c.W * .28, x = car.x - sin(car.h) * c.L * .5 - cos(car.h) * e, z = car.z - cos(car.h) * c.L * .5 + sin(car.h) * e; zarra(x, car.y + .27, z, -sin(car.h) * .9, .25, -cos(car.h) * .9, .8, .08, .5, 0xc8ccce, .22, -.2, 1.2); } }
  // balandlik, qiyalik va osma
  const f1 = yerda(car.x + s * c.L * .3, car.z + k * c.L * .3, car.y, .45), f2 = yerda(car.x - s * c.L * .3, car.z - k * c.L * .3, car.y, .45), ty = (f1 + f2) / 2; if (tayyor(car) || ty > car.y) car.y = ty > car.y - .5 ? lerp(car.y, ty, min(1, dt * 12)) : max(ty, car.y - dt * 7); const ax = (car.v - (car.v0 ?? car.v)) / max(dt, .001); car.v0 = car.v; car.pt = lerp(car.pt, clamp(-ax * .0042, -.035, .035) - Math.atan2(f1 - f2, c.L * .6), min(1, dt * 7)); car.rl = lerp(car.rl, clamp(car.w * car.v * .0075, -.07, .07), min(1, dt * 5));
  carM.position.set(car.x, car.y, car.z); carM.rotation.set(car.pt, car.h, car.rl * .6, 'YXZ'); carM.userData.yur?.((car.x - ox) * s + (car.z - oz) * k, ang, mode.in && (car.brk > .05 || qol) ? 1 : 0); tun.value = G.night; ozTun.value = car.fara && mode.in ? 1 : 0;
  // tovush va pog'ona
  const u = sv / c.max; let i = 1; while (i < 5 && u > UZAT[i]) i++; if (car.g === 'D') { if (i > (car.vit || 1) || u < UZAT[(car.vit || 1) - 1] - .03) car.vit = i; } else car.vit = 1; const lo = UZAT[car.vit - 1], hi = UZAT[car.vit], ay = car.g === 'N' || car.g === 'P' ? .12 + car.gas * .7 : .16 + .78 * clamp(car.g === 'R' ? sv / 9 : (u - lo * .7) / (hi - lo * .7), 0, 1); car.rpm = lerp(car.rpm || .12, ay, min(1, dt * 7)); chir = lerp(chir, clamp((abs(car.vl) - 1.4) / 5, 0, 1), min(1, dt * 9)); dvigatel(mode.in, car.rpm, car.gas, sv, chir);
  if (mode.in) { P.x = car.x; P.z = car.z; P.y = car.y; P.r = car.h; P.v = 0; }
  const on = car.fara && mode.in; spot.intensity = on ? 6 + 130 * G.night : 0; if (mode.in && (G.night > .45 || (G.havo?.tuman || 0) > .5) && !car.fara) { if (!G.qorongi) { G.qorongi = true; faraKor(); if (sv > 1) toast('Qorong‘i: farani yoqing'); } } else if (G.qorongi) { G.qorongi = false; faraKor(); } if (on) { spot.position.set(car.x + s * 1.6, car.y + 1.1, car.z + k * 1.6); spot.target.position.set(car.x + s * 20, car.y, car.z + k * 20); }
}
/** Mashinadan chiqish joyi: chap, o'ng, orqa — qaysi biri bo'sh bo'lsa */
export function chiqish(x, z, h, W, L) { const s = sin(h), k = cos(h); for (const [a, b] of [[.2, W / 2 + .62], [.2, -W / 2 - .62], [-L / 2 - .7, 0], [L / 2 + .7, 0]]) { const p = { x: x + s * a + k * b, z: z + k * a - s * b }, o = { ...p }; tos().push(p, .3, car.y, 1.7, .48); if (hypot(p.x - o.x, p.z - o.z) < .25) return p; } return { x: x + k * (W / 2 + .7), z: z - s * (W / 2 + .7) }; }
export function minTush() {
  if (mode.trip) return; if (mode.yol) return G.net.tush(); const c = CARS[S.car];
  if (mode.in) { if (abs(car.v) > 4) return toast('Avval to‘xtang'); if (G.yolovchi) return toast('Mashinada yo‘lovchi bor'); mode.in = false; car.g = 'P'; sig(0); const p = chiqish(car.x, car.z, car.h, c.W, c.L); P.x = p.x; P.z = p.z; P.y = yerda(P.x, P.z, car.y + .5); P.vy = 0; P.r = car.h; G.camP = .3; }
  else if (P.pose === 1) toast('Avval yukni qo‘ying'); else { P.otir = null; mode.in = true; P.v = 0; car.g = 'P'; car.qol = 0; G.camP = .24; G.camY = car.h; G.camFree = 0; G.birinchi = true; G.people.hide(0); sound(110, .3, 'sawtooth', .06, 180); }
}
void $; void PI;
