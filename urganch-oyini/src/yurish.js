// Piyoda yurish: qavat, zina, lift, tushib ketish, o'tirish. Kamera ham shu yerda
import { cam } from './sahna.js';
import * as T from 'three';
import { groundY, cheklov } from './dunyo.js';
import { CARS } from './data.js';
import { S, G, P, car, mode, sin, cos, abs, min, max, PI, hypot, ceil, clamp, lerp, wrap, atan2 } from './umumiy.js';
import { inp } from './boshqaruv.js';
import { traffic } from './harakat.js';
export const tos = () => G.muhit.olam.tos;
/** Oyoq ostidagi yuza: bino poli, zina yoki yer */
export const yerda = (x, z, y = 99, q = .5) => { if (mode.sahna) return 0; const f = tos().yer(x, z, y, q), g = groundY(x, z); return f !== null && f > g ? f : g; };
/** Yaqin binolarning to'siqlari yuklanganmi (yuklanmagan bo'lsa pastga tushib ketmaslik uchun kutiladi) */
export const tayyor = p => mode.sahna || G.muhit.olam.tayyormi(p);
/** Nuqtani mashina kuzovidan chiqaradi */
export function kuzovdan(p, c, L, W, r = .3) { const dx = p.x - c.x, dz = p.z - c.z; if (abs(dx) + abs(dz) > L + 2) return false; const s = sin(c.h), k = cos(c.h), a = dx * s + dz * k, b = dx * k - dz * s, A = L / 2 + r, B = W / 2 + r; if (abs(a) >= A || abs(b) >= B) return false; const ea = A - abs(a), eb = B - abs(b); let na = a, nb = b; if (ea < eb) na = a < 0 ? -A : A; else nb = b < 0 ? -B : B; p.x = c.x + na * s + nb * k; p.z = c.z + na * k - nb * s; return true; }
/** O'yinchini ko'chiradi: yangi joyda bemalol tursin */
export function kochir(x, z, r = P.r, y) { P.x = x; P.z = z; P.r = r; P.v = P.vy = 0; P.otir = null; P.pose = 0; if (!mode.sahna) { cheklov(P); P.y = y ?? .3; tos().push(P, .3, P.y, 1.7, .48); P.y = yerda(P.x, P.z, y ?? 1.2); } else P.y = 0; G.birinchi = true; }

export function yur(dt) {
  if (P.otir) { const o = P.otir; if (hypot(inp.x, inp.y) > .35) { turish(); } else { P.v = 0; P.x = o.x; P.z = o.z; P.r = o.r; G.people.set(0, o.x, o.y, o.z, o.r, 0, 0, o.yot ? 7 : o.yer ? 5 : 4); return; } }
  const ich = !mode.sahna && G.ich, m = min(1, hypot(inp.x, inp.y)); if (m > .1) { const f = [sin(G.camY), cos(G.camY)], a = atan2(f[0] * inp.y - f[1] * inp.x, f[1] * inp.y + f[0] * inp.x); P.r = wrap(P.r + wrap(a - P.r) * min(1, dt * 12)); }
  const eng = P.pose === 1 ? 2.3 : ich ? 2.6 : 5.4, sp = m > .1 ? qadamT(m, eng) * (S.outfit === 'p_ish' ? 1.12 : 1) * (S.en < 15 || S.food < 12 ? .6 : 1) * (1 - .36 * min(1, (P.qiya || 0) / .5)) : 0; P.v = lerp(P.v, sp, min(1, dt * (sp > P.v ? 6.5 : 9))); if (P.v < .02) P.v = 0;
  const s = P.v * dt, n = max(1, ceil(s / .14)), dx = sin(P.r) * s / n, dz = cos(P.r) * s / n, ok = tayyor(P), x0 = P.x, z0 = P.z, y0 = P.y;
  for (let i = 0; i < n; i++) { const ox = P.x, oz = P.z; P.x += dx; P.z += dz; if (mode.sahna) { mode.sahna.solids.push(P, .35); continue; } const t = tos(); t.push(P, .28, P.y, 1.7, .48); if (t.tepa(P.x, P.z, P.y) && !t.tepa(ox, oz, P.y)) { if (!t.tepa(P.x, oz, P.y)) P.z = oz; else if (!t.tepa(ox, P.z, P.y)) P.x = ox; else { P.x = ox; P.z = oz; } } }
  if (!mode.sahna) { let t = false; if (abs(P.y - car.y) < 1.4) t = kuzovdan(P, car, CARS[S.car].L, CARS[S.car].W) || t; if (P.y < 1) for (const c of traffic) if (c.kor) t = kuzovdan(P, c, c.L || 4.4, c.W || 1.75) || t; for (const c of G.net.mashinalar()) t = kuzovdan(P, c, 4.4, 1.75) || t; if (t) tos().push(P, .28, P.y, 1.7, .48); cheklov(P); }
  const f = yerda(P.x, P.z, P.y), d = f - P.y; if (!ok && d < -.4) P.vy = 0; else if (d > -.42 || P.vy >= 0 && d > -.6 && P.vy === 0) { P.y += abs(d) < .015 ? d : d * min(1, dt * 22); P.vy = 0; } else { P.vy = max(-18, P.vy - 17 * dt); P.y = max(f, P.y + P.vy * dt); if (P.y === f) P.vy = 0; }
  const yl = hypot(P.x - x0, P.z - z0); if (!mode.sahna && yl < 1) G.yurdi[1] += yl; P.qiya = lerp(P.qiya || 0, yl > .004 ? min(1, abs(P.y - y0) / yl) : 0, min(1, dt * 8)); const vv = yl / max(dt, .001); P.ph += min(P.v, vv + .4) * dt * (P.v > 3.6 ? 1.75 : 2.3);
  G.people.set(0, P.x, P.y, P.z, P.r, P.ph, P.v < 3.4 ? P.v / 5 : clamp(P.v / 4.4, .7, 1.3), P.pose);
}
/** Joystik ozgina surilsa sekin yuradi, oxirigacha surilsa chopadi */
const qadamT = (m, eng) => eng < 3 || inp.sekin ? min(eng, inp.sekin ? 1.5 : 99) * m : m < .62 ? m / .62 * 1.9 : 1.9 + (m - .62) / .38 * (eng - 1.9);
/** Turgan joyida yerga o'tirish yoki yotish. Yotganda gavda sig'adigan tomon tanlanadi. Joy bo'lmasa false */
export function yerga(yot) {
  if (P.otir) turish(); if (P.vy || mode.sahna && !mode.sahna.solids) return false; const y = P.y, T0 = mode.sahna ? null : tos(), bosh = (r, a) => { const s = sin(r) * a, k = cos(r) * a; if (!T0) { const p = { x: P.x + s, z: P.z + k }; return !mode.sahna.solids.push(p, .2); } return T0.nur(P.x, y + .35, P.z, P.x + s, y + .35, P.z + k, .16) > .99 && T0.nur(P.x, y + .9, P.z, P.x + s, y + .9, P.z + k, .1) > .99 && abs(yerda(P.x + s, P.z + k, y, .4) - y) < .12; };
  if (yot) { let r = null; for (let i = 0; i < 8 && r === null; i++) { const a = P.r + (i % 2 ? 1 : -1) * ceil(i / 2) * PI / 4; if (bosh(a, 1.05) && bosh(a + PI, 1)) r = a; } if (r === null) return false; P.r = wrap(r); } else if (!bosh(P.r, .6)) return false;
  otirish({ x: P.x, y, z: P.z, r: P.r, yer: 1, yot }); return true;
}
export const turish = () => { const o = P.otir; if (!o) return; P.otir = null; P.x = o.ox; P.z = o.oz; P.y = o.oy; };
/** Skameyka, divan, ko'rpachaga o'tirish. n: { x, y (o'rindiq balandligi), z, r, yer: polda } */
export const otirish = n => { P.otir = { ...n, ox: P.x, oz: P.z, oy: P.y }; P.v = 0; };

// ---------- kamera ----------
const look = new T.Vector3;
export function kamera(dt) {
  const inC = mode.in || mode.yol, c = CARS[S.car], q = inC && mode.yol ? G.net.haydovchi() || P : car;
  if (inC) { G.camFree -= dt; if (G.camFree < 0 && abs(q.v) > 1) { G.camY = wrap(G.camY + wrap(q.h - G.camY) * min(1, dt * 2.8)); G.camP = lerp(G.camP, .22, min(1, dt * 1.5)); } }
  const kam = mode.in ? S.soz.kam | 0 : 0; if (kam) return ichkamera(dt, kam, c);
  const ich = G.ich && !inC, D = inC ? c.L * .9 + 3 + abs(q.v) * .05 : ich ? 2.6 : P.otir ? 3 : 4.1, tx = P.x, tz = P.z, ty = P.y + (inC ? 1.3 : P.otir ? P.otir.yot ? .7 : 1.05 : 1.48), p = G.camP, pc = max(p, -.16), k = cos(pc); let dx = -sin(G.camY) * k, dz = -cos(G.camY) * k, dy = sin(pc), d = D;
  if (mode.sahna) { for (let e = .8; e < D; e += .35) { const a = { x: tx + dx * e, z: tz + dz * e }, o = { ...a }; if (ty + dy * e < 7 && mode.sahna.solids.push(a, .2) && hypot(a.x - o.x, a.z - o.z) > .15) { d = max(1.1, e - .3); break; } } }
  else { const q = [tx + dx * D, ty + dy * D, tz + dz * D]; d = max(.05, D * G.muhit.olam.eshikNur(tx, ty, tz, ...q, tos().nur(tx, ty, tz, ...q, .16)) - .06); }
  G.camD = G.birinchi ? d : lerp(G.camD, d, min(1, dt * (d < G.camD ? 22 : 3.4))); if (!inC) { const h = G.people.s[0]; if (h) h.visible = G.camD > .62; }
  G.silkin = max(0, G.silkin - dt); const e = G.camD; cam.position.set(tx + dx * e, max(P.y + .22, ty + dy * e) + G.silkin * sin(performance.now() * .09) * .35, tz + dz * e); const kk = cos(p); look.set(cam.position.x + sin(G.camY) * kk, cam.position.y - sin(p), cam.position.z + cos(G.camY) * kk); cam.lookAt(look); G.birinchi = false;
}
/** 1: kapot, 2: haydovchi ko'zi */
/** Salon ichidan qarash: ko'z haydovchi o'rnida. Ichi ishlanmagan mashinada kapotdan qaraladi */
function ichkamera(dt, kam, c) {
  const o = kam === 2 && G.haydovchiJoyi?.(); if (kam === 2 && !o) kam = 1;
  const s = sin(car.h), k = cos(car.h), [a, b, y] = kam === 1 ? [c.L * .2, 0, 1.32] : [o[2] + .05, o[0] * .96, o[1] + .755 * o[3]], yaw = G.camFree > 0 ? G.camY : car.h, p = G.camFree > 0 ? G.camP - .12 : .05; if (G.camFree <= 0) G.camY = car.h;
  cam.position.set(car.x + s * a + k * b, car.y + y + G.silkin * sin(performance.now() * .09) * .2, car.z + k * a - s * b); G.silkin = max(0, G.silkin - dt); look.set(cam.position.x + sin(yaw), cam.position.y - sin(p), cam.position.z + cos(yaw)); cam.lookAt(look); G.birinchi = false;
}
void PI;
