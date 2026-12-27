// Shahar hayoti: yo'ldagi mashinalar, piyodalar, ishchilar va sotuvchilar. Hammasi o'yinchi atrofida yig'iladi: xarita kattaysa ham yuk oshmaydi
import * as T from 'three';
import { scene, cam, ekran } from './sahna.js';
import { YOL } from './assets.js';
import { carGeo, paintMat, restMat, lampMat } from './cars.js';
import { avtoBor, avtoMat } from './avto.js';
import { LINES, SON, QADAM, CHET, tur, markaz, hudud } from './dunyo.js';
import { S, G, P, car, mode, sin, cos, abs, min, max, PI, hypot, random, floor, clamp, lerp, atan2, exp } from './umumiy.js';
import { tos, yerda } from './yurish.js';
import { patrulTor } from './patrul.js';
import { avtobusTor, avtobusNur, avtobusQadam, bekatQadam, AVTOBUSLAR } from './avtobus.js';
import { tamirQadam, chetlab } from './tamir.js';
import { YPX_POST } from './joy15.js';
import { KAM } from './fayl.js';

// ---------- yo'l harakati ----------
export const traffic = []; const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]], NT = 40, UZ = 235, YON = 2.9, D = new T.Object3D, tM = {}, trafG = new T.Group; scene.add(trafG); let sig = 0, sigT = 0, sariq = 0;
const poolM = new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 50, 0, 32, 40, 32); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })() });
const NP2 = 2, nurM = new T.InstancedMesh(new T.PlaneGeometry(4.4, 11).rotateX(-PI / 2).rotateY(PI).translate(0, .06, 7.4), poolM, NT + NP2 + 6); nurM.frustumCulled = false; trafG.add(nurM);
const ok = (i, j) => i >= 0 && j >= 0 && i <= SON && j <= SON, lane = (i, j, d, s) => { const [dx, dz] = dirs[d]; return [LINES[i] + dx * s - dz * YON, LINES[j] + dz * s + dx * YON]; };
YOL.forEach(k => { const g = carGeo(k, .45), n = NT / 8; tM[k] = [g.paint, g.rest, g.lamp].filter(q => q).map((q, j) => { const m = new T.InstancedMesh(q, j === 0 ? avtoBor(k) ? avtoMat(k, 0xffffff) : paintMat(0xffffff) : j === 1 ? restMat : lampMat, n); m.castShadow = j < 2; m.frustumCulled = false; m.yq = 40; trafG.add(m); return m; }); for (let q = 0; q < n; q++) { const col = new T.Color([0xffffff, 0xf4f4ee, 0x9aa3ab, 0x1b1d21, 0xffffff, 0x1f4e79, 0x8e1f26, 0xffffff][floor(random() * 8)]); tM[k][0].setColorAt(q, col); traffic.push({ k, col, i: 0, j: 0, d: 0, s: 20, v: 8, vm: 9 + random() * 4.5, turn: null, x: 1e5, z: 1e5, h: 0, stop: 0 }); } });
// YPX patrullari: ikkitasi yo'lda yuradi, biri post yonida turadi
tM.ypx = patrulTor(NP2 + 1); trafG.add(...tM.ypx); const OQ = new T.Color(0xffffff); for (let q = 0; q < NP2; q++) traffic.push({ k: 'ypx', ypx: 1, col: OQ, i: 0, j: 0, d: 0, s: 20, v: 8, vm: 9.5, turn: null, x: 1e5, z: 1e5, h: 0, stop: 0 }); const TURLAR = [...YOL, 'ypx'];
// Avtobuslar: o'z yo'nalishida butun shahar bo'ylab yuradi
const BT = avtobusTor(), BUSLAR = []; trafG.add(...BT.T3, BT.md, BT.es); const busOch = () => { for (const b of AVTOBUSLAR()) { const c = { k: 'bus', bus: b, uz: 4.4, L: 8.7, W: 2.5, nq: [3.2, 1.1, -1.1, -3.2], yr: 1.2, ogir: 1, x: 1e5, z: 1e5, h: 0, v: 5, vm: 10, stop: 0, esh: 0, bk: -1, otdi: -1, col: OQ, turn: null }; c.quv = dt => { const d = hypot(c.x - busQ.x, c.z - busQ.z); avtobusQadam(dt, c, busX, { ax: sig, sariq }, d < UZ + 30); }; BUSLAR.push(c); traffic.push(c); } }; let busX = [], busQ = P;
/** Kunning shu vaqtida yo'lda nechta mashina: ertalab va kechqurun tirband, tunda siyrak */
const ZICH = [[0, 9], [5.5, 9], [7, 26], [8, 40], [9.5, 34], [11, 24], [16, 26], [17.5, 40], [19, 38], [20.5, 24], [22.5, 14], [24, 9]], zichlik = h => { const i = ZICH.findIndex(z => z[0] > h) - 1, [a, b] = [ZICH[i], ZICH[i + 1]]; return lerp(a[1], b[1], (h - a[0]) / (b[0] - a[0])) * (KAM ? .75 : 1); }, tirband = () => { const h = S.hour; return h > 7.2 && h < 9.7 || h > 17 && h < 19.4; }, asosiy = (i, j, d) => dirs[d][0] ? j === 6 || j === 7 : i === 5 || i === 6;
/** Svetofor holati: ax - yashil yo'nalish (0: x bo'ylab, 1: z bo'ylab), t - yonganiga necha soniya bo'ldi */
export const svetofor = (a, t) => { if (a !== undefined) { sig = a; sigT = t; sariq = 0; } return { ax: sig, t: sigT }; }; const SVET = 11, SARIQ = 9;
/** Qo'shimcha to'siqlar (yo'ldagi inspektor, yo'l ta'miri): mashinalar ularga urilmaydi */
export const tosiq = [];
/** Patrulni qatordan chiqaradi: f(dt, c) o'zi haydaydi */
export const qatordan = (c, f) => { c.quv = f; c.turn = null; };
/** Eng yaqin qatorga qaytaradi: chetga chiqqan qismi asta yo'qoladi */
export function qatorga(c) { c.quv = null; let b = null, bd = 1e9; for (let d = 0; d < 4; d++) { if (cos(wrapA(atan2(...dirs[d]) - c.h)) < .3) continue; const g = dirs[d][0] !== 0, i = clamp(floor((c.x + CHET) / QADAM + (g ? 0 : .5)), 0, SON), j = clamp(floor((c.z + CHET) / QADAM + (g ? .5 : 0)), 0, SON), I = dirs[d][0] < 0 ? i + 1 : i, J = dirs[d][1] < 0 ? j + 1 : j; if (!ok(I, J) || !ok(I + dirs[d][0], J + dirs[d][1])) continue; const s = clamp((c.x - LINES[I]) * dirs[d][0] + (c.z - LINES[J]) * dirs[d][1], 9, 108), [x, z] = lane(I, J, d, s), l = hypot(x - c.x, z - c.z); if (l < bd) { bd = l; b = { i: I, j: J, d, s, ox: c.x - x, oz: c.z - z, oh: wrapA(c.h - atan2(...dirs[d])) }; } } if (!b || bd > 9) { c.x = c.z = 1e5; return; } Object.assign(c, b, { turn: null, stop: 0, wait: 0, vx: 0, vz: 0, vw: 0, katta: bd > 3 ? bd + 1 : 0 }); }
const wrapA = a => atan2(sin(a), cos(a));
/** Mashinani o'yinchi atrofidagi ko'chaga qo'yadi: a..b metr uzoqlikda, boshqalarga tegmaydigan joyga */
function chiqar(c, q, a, b, chet0) { for (let n = 0; n < 14; n++) { const f = random() * 2 * PI, r = a + random() * (b - a), x = q.x + sin(f) * r, z = q.z + cos(f) * r, d = floor(random() * 4), g = dirs[d][0] !== 0, i = clamp(floor((x + CHET) / QADAM + (g ? 0 : .5)), 0, SON), j = clamp(floor((z + CHET) / QADAM + (g ? .5 : 0)), 0, SON), I = dirs[d][0] < 0 ? i + 1 : i, J = dirs[d][1] < 0 ? j + 1 : j; if (!ok(I, J) || !ok(I + dirs[d][0], J + dirs[d][1]) || tirband() && n < 9 && !asosiy(I, J, d) && random() < .55) continue; const s = 14 + random() * 88, [X, Z] = lane(I, J, d, s), l = hypot(X - q.x, Z - q.z); if (l < a * .8 || l > UZ + 20 || n < 10 && l < 135 && chet0 && !chet0(X - cam.position.x, Z - cam.position.z) || traffic.some(o => o !== c && hypot(o.x - X, o.z - Z) < (o.uz ? 17 : 12))) continue; Object.assign(c, { i: I, j: J, d, s, turn: null, x: X, z: Z, h: atan2(...dirs[d]), v: c.vm * .7, stop: 0, wait: 0, ox: 0, oz: 0, oh: 0, vx: 0, vz: 0, vw: 0 }); return true; } c.x = c.z = 1e5; return false; }
let boshi = true;
export function yolQadam(dt, q = mode.in ? car : P) {
  const shaharda = hudud(q.x, q.z) === 'shahar' && !mode.sahna; trafG.visible = shaharda; sigT += dt; if (sigT > SVET) { sigT = 0; sariq = 0; sig = sig ? 0 : 1; G.muhit.signal(sig); } else if (sigT > SARIQ && !sariq) { sariq = 1; G.muhit.signal(sig, 1); } if (!shaharda) { for (const c of traffic) c.kor = false; return; }
  const E = cam.matrixWorld.elements, En = hypot(E[8], E[10]) || 1, fx = -E[8] / En, fz = -E[10] / En, tg = Math.tan(cam.fov * PI / 360) * cam.aspect, kadrda = (x, z) => { const f = x * fx + z * fz; return f < -14 || abs(x * fz - z * fx) > max(18, f * tg + 9); }; // kamera ko'rmaydigan mashina chizilmaydi
  const cnt = {}, bn = [0, 0, 0]; let nb = 0, bm = 0, be = 0; const men = { x: q.x, z: q.z, v: q.v }, X = [men, ...(mode.in ? [] : [car]), ...G.net.mashinalar(), ...tosiq];
  if (!BUSLAR.length) busOch(); busQ = q; busX = [...X, ...traffic, ...peds]; tamirQadam(dt); bekatQadam(dt, BUSLAR); const uzq = tirband() ? 165 : UZ, SON1 = Math.round(zichlik(S.hour)), sekin = G.havo?.sekin ?? 1; let tn = -1;
  for (const c of traffic) {
    if (!c.ypx && !c.bus) tn++; if (c.quv) c.quv(dt, c); else {
    if (!c.ypx && tn * 17 % NT >= SON1) { if (c.x > 9e4) { c.kor = false; continue; } if (!c.kor || hypot(c.x - cam.position.x, c.z - cam.position.z) > 90 && kadrda(c.x - cam.position.x, c.z - cam.position.z)) { c.x = c.z = 1e5; c.kor = false; continue; } }
    if (hypot(c.x - q.x, c.z - q.z) > uzq + 30) { if (!chiqar(c, q, boshi ? 30 : uzq - 70, uzq, !boshi && kadrda)) { c.kor = false; continue; } }
    const dx = sin(c.h), dz = cos(c.h); let tgt = c.vm * sekin; const kor = o => { if (o === c) return; const ex = o.x - c.x, ez = o.z - c.z, f = ex * dx + ez * dz - (o.uz ? 2.3 : 0), l = abs(ex * dz - ez * dx); if (f > 0 && f < 14 && l < (o.uz ? 2.05 : 1.9)) tgt = min(tgt, f < 7 ? 0 : (f - 7) * 1.35); }; for (const o of traffic) kor(o); for (const o of X) kor(o); for (const p of peds) if (p.yo && p.kor) kor(p);
    if (!c.turn) { const left = 111 - c.s, ax = dirs[c.d][0] ? 0 : 1; if (left < 18 && left > .2 && (sig !== ax || sariq && left > 7)) tgt = min(tgt, max(0, left - 1) * .85); if (left < 30) tgt = min(tgt, 8); } else tgt = min(tgt, 6.5);
    const chet = c.turn ? null : chetlab(c); if (chet?.[2]) tgt = min(tgt, 4.6); if (c.stop > 0) { c.stop -= dt; tgt = 0; } if (tgt === 0) c.wait = (c.wait || 0) + dt; else c.wait = 0; if (c.wait > 14 && hypot(c.x - q.x, c.z - q.z) > 12) { tgt = 4; if (c.wait > 16) c.wait = 0; }
    c.v += clamp(tgt - c.v, -13 * dt, 3.6 * dt); c.s += max(0, c.v) * dt;
    if (!c.turn && c.s >= 111) { const i = c.i + dirs[c.d][0], j = c.j + dirs[c.d][1], o = [0, 0, 1, 3].map(k => (c.d + k) % 4).filter(d => ok(i + dirs[d][0], j + dirs[d][1])), nd = o[floor(random() * o.length)], a = lane(c.i, c.j, c.d, 111), b = lane(i, j, nd, 9), dd = dirs[c.d], m = nd === c.d ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : dd[0] ? [b[0], a[1]] : [a[0], b[1]]; c.turn = { a, b, m, l: hypot(a[0] - b[0], a[1] - b[1]) * 1.12, nd, i, j }; c.s -= 111; }
    if (c.turn) { const t = c.turn, u = min(1, c.s / t.l), w = 1 - u; c.x = w * w * t.a[0] + 2 * w * u * t.m[0] + u * u * t.b[0]; c.z = w * w * t.a[1] + 2 * w * u * t.m[1] + u * u * t.b[1]; c.h = atan2(w * (t.m[0] - t.a[0]) + u * (t.b[0] - t.m[0]), w * (t.m[1] - t.a[1]) + u * (t.b[1] - t.m[1])); if (u >= 1) { c.i = t.i; c.j = t.j; c.d = t.nd; c.s = 9; c.turn = null; } }
    if (!c.turn) { [c.x, c.z] = lane(c.i, c.j, c.d, c.s); c.h = atan2(...dirs[c.d]); const e = chet; if (e) { const [ax, az] = dirs[c.d]; c.x += az * e[0]; c.z -= ax * e[0]; c.h = atan2(ax + az * e[1], az - ax * e[1]); } }
    // urilganda surilib, keyin asta qatoriga qaytadi
    if (c.vx || c.vz || c.ox || c.oz || c.oh) { const e = exp(-dt * 2.6), r = c.stop > 0 ? 1 : exp(-dt * .9); const kk = c.katta || 3; c.ox = clamp((c.ox + c.vx * dt) * r, -kk, kk); c.oz = clamp((c.oz + c.vz * dt) * r, -kk, kk); c.oh = clamp((c.oh + c.vw * dt) * r, -1.3, 1.3); c.vx *= e; c.vz *= e; c.vw *= e; if (abs(c.ox) + abs(c.oz) + abs(c.oh) + abs(c.vx) + abs(c.vz) < .02) c.ox = c.oz = c.oh = c.vx = c.vz = c.vw = c.katta = 0; c.x += c.ox; c.z += c.oz; c.h += c.oh; }
    }
    const uz = hypot(c.x - cam.position.x, c.z - cam.position.z); c.kor = uz < 215; if (!c.kor || kadrda(c.x - cam.position.x, c.z - cam.position.z) || uz > 75 && G.muhit.yashirin(c.x, c.z, c.uz || 2.7, c.uz ? 3.2 : 2.1)) continue; if (c.bus) { D.position.set(c.x, 0, c.z); D.rotation.y = c.h; D.updateMatrix(); BT.T3[c.bus.k].setMatrixAt(bn[c.bus.k]++, D.matrix); BT.md.setMatrixAt(bm++, D.matrix); if (c.esh > 0) BT.es.setMatrixAt(be++, D.matrix); nurM.setMatrixAt(nb++, D.matrix); continue; } const id = cnt[c.k] = (cnt[c.k] ?? -1) + 1; D.position.set(c.x, 0, c.z); D.rotation.y = c.h; D.updateMatrix(); for (const m of tM[c.k]) m.setMatrixAt(id, D.matrix); tM[c.k][0].setColorAt(id, c.col); nurM.setMatrixAt(nb++, D.matrix);
  } boshi = false; [[BT.T3[0], bn[0]], [BT.T3[1], bn[1]], [BT.T3[2], bn[2]], [BT.md, bm], [BT.es, be]].forEach(([m, n]) => { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }); avtobusNur(G.night);
  { const [x, z, h] = YPX_POST.mashina; if (hypot(x - cam.position.x, z - cam.position.z) < 215 && !kadrda(x - cam.position.x, z - cam.position.z)) { const id = cnt.ypx = (cnt.ypx ?? -1) + 1; D.position.set(x, 0, z); D.rotation.y = h; D.updateMatrix(); for (const m of tM.ypx) m.setMatrixAt(id, D.matrix); tM.ypx[0].setColorAt(id, OQ); } }
  for (const k of TURLAR) { tM[k].forEach(m => { m.count = (cnt[k] ?? -1) + 1; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }); if (tM[k][0].instanceColor) tM[k][0].instanceColor.needsUpdate = true; } nurM.count = nb; nurM.instanceMatrix.needsUpdate = true; nurM.visible = G.night > .3; poolM.opacity = G.night * .6;
}

// ---------- piyodalar ----------
const NP = 42, YOLKA = 51, UZUN = 8 * YOLKA, peds = Array.from({ length: NP }, () => ({ cx: 1e5, cz: 1e5, s: 0, v: (1.1 + random() * .6) * (random() < .5 ? -1 : 1), ph: random() * 6, off: 0, sc: .92 + random() * .14, x: 1e5, z: 1e5, tm: 0 }));
const yurilmaydi = new Set(['k']), qirra = (s, h = YOLKA) => { const k = ((s % UZUN) + UZUN) % UZUN, e = floor(k / (2 * h)), t = k - e * 2 * h - h; return e === 0 ? [t, -h, PI / 2] : e === 1 ? [h, t, 0] : e === 2 ? [-t, h, -PI / 2] : [-h, -t, PI]; };
/** Tomosha qilib yuruvchilar (obidalar atrofida): tasodifiy yo'nalish, devordan qaytadi */
function sayr(p, q, dt) { if (hypot(p.x - q.x, p.z - q.z) > 70 || p.y > 3) { for (let n = 0; n < 8; n++) { const f = random() * 6.28, r = 18 + random() * 45, o = { x: q.x + sin(f) * r, z: q.z + cos(f) * r }, a = { ...o }; tos().push(o, .5, .15, 1.6, .4); if (hypot(o.x - a.x, o.z - a.z) > .1 || hudud(o.x, o.z) === 'shahar') continue; p.x = o.x; p.z = o.z; p.y = yerda(o.x, o.z, .8); p.a = random() * 6.28; break; } p.tm = 2 + random() * 5; } p.tm -= dt; if (p.tm < -3 - (p.sc * 50) % 4) { p.tm = 3 + random() * 7; p.a += (random() - .5) * 3; } const mv = p.tm > 0; if (mv) { p.x += sin(p.a) * 1.25 * dt; p.z += cos(p.a) * 1.25 * dt; const n = tos().push(p, .34, p.y, 1.6, .4); if (n) p.a = atan2(n.x, n.z) + (random() - .5) * 1.6; const f = yerda(p.x, p.z, p.y, .5); p.y += clamp(f - p.y, -3 * dt, 3 * dt); p.ph += dt * 5; } return mv; }
const odam = (sl, x, y, z, a, ph, amp, pose, sc, d) => { if (d > 36 && G.muhit.yashirin(x, z, .6, y + 2.2)) return G.people.hide(sl); G.people.set(sl, x, y, z, a, ph, amp, pose, sc); }; // devor ortida qolgan odam chizilmaydi (soyasi yaqinda bo'lsa kerak)
export function piyodaQadam(dt, q = mode.in ? car : P) {
  const joy = hudud(q.x, q.z), tashqi = joy !== 'shahar', R = ekran.hiQ > 1 ? 72 : 45, soat = S.hour, tun = soat < 6 || soat > 23, yog = max(G.havo?.yom || 0, G.havo?.qorY || 0), soni = mode.sahna ? 0 : floor((tashqi ? 14 : tun ? 10 : NP) * (1 - .55 * yog)); if (mode.sahna) return;
  peds.forEach((p, i) => {
    if (i >= soni) { p.x = 1e5; p.kor = false; return G.people.hide(i + 1); }
    if (tashqi) { if (joy === 'xiva' && q.x > -1520) { p.kor = false; return G.people.hide(i + 1); } if (p.sh) { p.sh = 0; p.x = 1e5; } const mv = p.gapda ? (p.a = atan2(P.x - p.x, P.z - p.z), false) : sayr(p, q, dt), d = hypot(p.x - P.x, p.z - P.z); p.kor = d < R; return p.kor ? odam(i + 1, p.x, p.y, p.z, p.a, p.ph, mv ? .62 : 0, p.gapda ? 8 : !mv && i % 5 === 0 ? 2 : 0, p.sc, d) : G.people.hide(i + 1); }
    if (!p.sh || hypot(p.x - q.x, p.z - q.z) > 118) { p.kor = false; for (let n = 0; n < 6; n++) { const I = clamp(floor((q.x + CHET) / QADAM) + floor(random() * 3) - 1, 0, SON - 1), J = clamp(floor((q.z + CHET) / QADAM) + floor(random() * 3) - 1, 0, SON - 1); if (yurilmaydi.has(tur(I, J))) continue; const cx = markaz(I), cz = markaz(J), s = random() * UZUN, [x, z] = qirra(s), d = hypot(cx + x - q.x, cz + z - q.z); if (d > 112 || d < (p.sh ? 46 : 5)) continue; Object.assign(p, { cx, cz, s, sh: 1, x: cx + x, z: cz + z, off: 0 }); break; } if (!p.sh) return G.people.hide(i + 1); }
    let [x, z, a] = qirra(p.s); x += p.cx; z += p.cz; if (p.v < 0) a += PI; const d = hypot(x - q.x, z - q.z), yaq = d < (mode.in ? 5 : 1.2); p.off = lerp(p.off, yaq && mode.in ? 1.7 : 0, min(1, dt * 6)); const k = 1 - p.off / YOLKA; x = p.cx + (x - p.cx) * k; z = p.cz + (z - p.cz) * k; const mv = yaq || p.gapda ? 0 : 1; if (mode.in && d < 2.3 && abs(car.v) > 5 && !(p.xf > S.day * 24 + S.hour)) { p.xf = S.day * 24 + S.hour + .5; G.odamXavf?.(); } if (p.gapda) a = atan2(P.x - x, P.z - z); p.s += p.v * dt * mv; p.ph += dt * 3.4 * abs(p.v) * mv; p.x = x; p.z = z; const l = hypot(x - P.x, z - P.z); p.kor = l < R; p.a = a; p.kor ? odam(i + 1, x, .15, z, a, p.ph, mv * .65, p.gapda ? 8 : 0, p.sc, l) : G.people.hide(i + 1);
  });
}

/** Suhbatlashsa bo'ladigan eng yaqin odam: piyoda, ishchi yoki sotuvchi */
export function yaqinOdam() {
  let b = null, bd = 2.3; peds.forEach((p, i) => { if (!p.kor || p.gapda) return; const d = hypot(p.x - P.x, p.z - P.z); if (d < bd && abs((p.y || .15) - P.y) < 1.2) { bd = d; b = p; p.kim = G.people.s[i + 1]?.kind; p.xil = 'yolovchi'; p.q = () => ({ x: p.x, z: p.z, y: p.sh ? .15 : p.y || .15 }); } }); if (b) return b;
  XODIM.forEach((x, i) => { const d = hypot(x[0] - P.x, x[1] - P.z); if (d < 2.6 && d < bd + .3 && G.people.s[X0 + i]?.visible && P.y < 1) { bd = d; b = { x: x[0], z: x[1], kim: x[4], xil: 'ishchi', q: () => ({ x: x[0], z: x[1], y: .15 }) }; } }); if (b) return b;
  for (const n of sotL) { const d = hypot(n.x - P.x, n.z - P.z); if (d < 2.6 && d < bd + .3) { bd = d; const h = abs(floor(n.x * 3 + n.z * 7)) % 8; b = { x: n.x, z: n.z, kim: KIY[h], xil: 'sotuvchi', q: () => ({ x: n.x, z: n.z, y: n.y }) }; } } return b;
}

// ---------- joyida ishlayotganlar: [x, z, burilish, holat, kim] ----------
const ish = () => S.hour > 7 && S.hour < 20.5, XODIM = [[-93.6, 127.4, 1, 0, 'm3'], [-86.2, 128, 2, 1, 'p_usta'], [156, -152, .4, 3, 'm3'], [163, -166, 2, 3, 'w4'], [172, -149, -1, 3, 'p_usta'], [181, -172, .9, 3, 'm1'], [203, -139.4, 0, 0, 'w3'], [28, 137.6, PI, 1, 'p_sport'], [40.4, 137.4, 2.8, 0, 'm2'], [94.6, 139.4, -2, 3, 'p_usta'], [97.6, 138.6, 2.4, 0, 'm4'], [214, 134.6, 1.2, 1, 'm3']], X0 = 52, SOT = 76, KIY = ['w4', 'm2', 'w1', 'm4', 'w3', 'm1', 'w2', 'm3'];
let sotV = 0, sotL = [];
export function xodimQadam(dt) {
  const R = ekran.hiQ > 1 ? 62 : 38; XODIM.forEach(([x, z, r, p, k], i) => { const sl = X0 + i, d = hypot(x - P.x, z - P.z); if (mode.sahna || !ish() || d > R) return G.people.hide(sl); G.people.look(sl, k); odam(sl, x, .15, z, r, 0, 0, p, 1, d); });
  sotV -= dt; if (sotV < 0) { sotV = .3; sotL = mode.sahna ? [] : G.muhit.olam.nuqtalar(P, 30, ['sotuvchi']).filter(n => abs(n.y - P.y) < 5 && G.sotuvchiBor(n)).map(n => ({ ...n, l: hypot(n.x - P.x, n.z - P.z) })).sort((a, b) => a.l - b.l).slice(0, 12); }
  for (let i = 0; i < 12; i++) { const n = sotL[i], sl = SOT + i; if (!n) { G.people.hide(sl); continue; } const h = abs(floor(n.x * 3 + n.z * 7)) % 8; G.people.look(sl, KIY[h]); odam(sl, n.x, n.y, n.z, n.ry, 0, 0, 0, 1, n.l); }
}
/** Qorong'i sahnaga o'tganda hammani yashiradi */
export const yashir = () => { for (let i = 1; i < 100; i++) G.people.hide(i); trafG.visible = false; for (const c of traffic) c.kor = false; for (const p of peds) { p.sh = 0; p.x = 1e5; } boshi = true; };
export const jonla = () => { boshi = true; for (const c of traffic) c.x = 1e5; for (const p of peds) { p.sh = 0; p.x = 1e5; } };
