// Sayohat: Xiva, Samarqand va Buxoro katta dunyoning o'zida (ichiga kirsa bo'ladi), uzoq shaharlar alohida sahnada
import * as T from 'three';
import { scene, cam, cv, R, daylight, sunAt } from './sahna.js';
import { TRIPS, fmt } from './data.js';
import { XIVA, REGISTON, KALON } from './dunyo.js';
import { A, safarYuk } from './assets.js';
import { buildTrip } from './trips.js';
import { sahnaMat } from './eski.js';
import { $, S, G, P, car, mode, sin, cos, abs, min, max, PI, atan2, random, dist, once, tugma } from './umumiy.js';
import { open, close, bajar, xarid, toast, fade, kirim } from './ekran.js';
import { sound } from './tovush.js';
import { hud } from './hud.js';
import { kochir } from './yurish.js';
import { mashinaKor, minTush } from './mashina.js';
import { yashir, jonla } from './harakat.js';
import { suratQoy } from './savdo.js';
const at = (c, L) => L.map(([x, z, lx, lz, ly]) => ({ x: c.x + x, z: c.z + z, look: [c.x + lx, ly, c.z + lz] }));
/** Katta dunyodagi sayohat joylari: b - boshlanish [x, z, burilish], j - surat joylari [x, z, nishon x, z, balandlik], e - esdalik */
const KATTA = {
  xiva: { b: [XIVA.x + 196, 0, -PI / 2], j: at(XIVA, [[-52, 4, -80, 28, 13], [46, 30, 74, 62, 26], [-128, 2, -134, -30, 9]]), e: [XIVA.x + 119.2, 5.4] },
  samarqand: { b: [REGISTON.x, REGISTON.z + 74, PI], j: at(REGISTON, [[0, 6, 0, -70, 15], [-22, 14, -80, 0, 14], [22, 14, 76, 0, 14]]), e: [REGISTON.x + 24, REGISTON.z + 88] },
  buxoro: { b: [KALON.x, KALON.z + 84, PI], j: at(KALON, [[4, 84, -10, 48, 24], [-14, 6, -72, 0, 13], [2, -8, 62, 0, 12]]), e: [KALON.x + 24, KALON.z + 88] },
};
const boshqasi = k => !KATTA[k];
export function safarga(k, davom) {
  if (boshqasi(k) && !A.safar) { toast('Safar yuklanmoqda'); safarYuk().then(() => safarga(k, davom), () => open('Safar yuklanmadi', `<p>Internetni tekshirib, qayta urinib ko‘ring. Chiptangiz saqlandi.</p><button data-a="safarQ" data-k="${k}">Qayta urinish</button>`)); return; }
  close(); fade(`${TRIPS[k].name} sari yo‘l oldik`, () => {
    if (mode.in) { car.v = 0; minTush(); mode.in = false; } const t = mode.trip = { id: k, name: TRIPS[k].name, shot: [], back: [P.x, P.z, P.r], sahna: null }; G.nav = null; P.pose = 0; G.net.yashir(); yashir(); S.hour = G.net.on ? S.hour : max(10, min(S.hour, 16));
    if (boshqasi(k)) { const s = buildTrip(k, sahnaMat()); mode.sahna = t.sahna = s; scene.add(s.group); G.muhit.kor(false); mashinaKor(false); t.joy = s.spots.map(([x, z]) => ({ x, z, look: [s.look[0], s.look[2] * .8, s.look[1]] })); t.esd = [12, 33.6]; t.folk = Array.from({ length: 14 }, (_, i) => { G.people.look(i + 1); return { x: (random() - .5) * 44, z: random() * 50 - 14, a: random() * 6, ph: 0, w: random() * 4 }; }); kochir(0, 44, PI); G.camY = PI; }
    else { const q = KATTA[k]; t.joy = q.j; t.esd = q.e; kochir(q.b[0], q.b[1], q.b[2]); G.camY = q.b[2]; } G.camP = .12; if (davom) toast('Safaringiz davom etadi'); daylight(t.sahna ? max(10, min(S.hour, 16)) : S.hour); hud();
  });
}
export function safarTugat(jim) {
  const t = mode.trip; if (!t || G.snap) return; fade('Urganchga qaytyapmiz', () => { if (t.sahna) { scene.remove(t.sahna.group); t.sahna.group.traverse(o => o.geometry?.dispose()); } mode.trip = mode.sahna = null; G.muhit.kor(true); mashinaKor(true); yashir(); jonla(); kochir(t.back[0], t.back[1], t.back[2]); bajar({ t: 'qayt' }, true); if (S.shop.seller && !G.net.on) G.tunSavdo?.(); hud(); if (!jim && Object.keys(S.trips).length === 7) toast('Tabriklaymiz! Hamma joyni ko‘rdingiz. Endi biznesni kattalashtiring'); });
}
const V = new T.Vector3; void V;
export function surat(i) { const t = mode.trip, j = t.joy[i]; kochir(j.x, j.z); const d = atan2(j.look[0] - P.x, j.look[2] - P.z); G.snap = { d, t: .5, i, look: j.look }; P.r = d + PI; P.v = 0; }
export function suratQadam(dt) {
  const { d, look, i } = G.snap, t = mode.trip; cam.position.set(P.x - sin(d) * 3.6 + cos(d) * .9, P.y + 1.35, P.z - cos(d) * 3.6 - sin(d) * .9); cam.lookAt(...look); G.people.set(0, P.x, P.y, P.z, P.r, 0, 0, 2); G.people.s[0].visible = true; G.snap.t -= dt; if (G.snap.t > 0) return; G.muhit.yur(0, P, cam); sunAt(P.x, P.z, P.y > 3 ? P.y : 0); R.render(scene, cam); const c = document.createElement('canvas'); c.width = 360; c.height = 225; const w = cv.width, h = cv.height, k = min(w / 360, h / 225);
  once(() => { c.getContext('2d').drawImage(cv, (w - 360 * k) / 2, (h - 225 * k) / 2, 360 * k, 225 * k, 0, 0, 360, 225); const u = c.toDataURL('image/jpeg', .72); suratQoy(t.id, u); G.net.photo(t.id, u); }); t.shot.push(i); G.snap = null; G.birinchi = true; $('flash').animate([{ opacity: 1 }, { opacity: 0 }], 500); sound(1800, .06, 'square', .08); G.camY = P.r + PI;
  if (t.shot.length === 3) { const r = bajar({ t: 'rasm' }, true); if (!r.er) { kirim(r.n); toast(r.yangi ? 'Joy albomga tushdi. Rasmlaringiz pul keltirdi!' : 'Rasmlar sotildi'); } } hud();
}
export function safarNuqtalari() { const t = mode.trip, l = t.joy.map((j, i) => ({ x: j.x, z: j.z, r: 3, label: 'Suratga tushish', fn: () => surat(i), i })).filter(p => !t.shot.includes(p.i)); l.push({ x: t.esd[0], z: t.esd[1], r: 4.5, label: 'Esdalik olish', yon: 1, fn: esdalik }); return l; }
const esdalik = () => { const t = mode.trip, e = S.safar?.e || 0, c = TRIPS[t.id].souv * 5; open('Esdaliklar', `<p>5 dona ${fmt(c)} so‘m. Urganchdagi do‘koningizda donasi 150 000 so‘mdan sotiladi.</p><p>Olingan: ${e} / 4 quti</p><button data-a="esdalik" ${e >= 4 ? 'disabled' : ''}>Sotib olish</button>`); };
Object.assign(tugma, { safarQ: k => { close(); safarga(k, true); }, chipta(k) { if (G.J) return toast('Avval ishni tugating'); if (xarid({ t: 'chipta', k })) safarga(k); }, esdalik() { if (xarid({ t: 'esdalik' })) esdalik(); }, qayt: () => { close(); safarTugat(); } });
/** Kichik sahnadagi odamlar */
export function sayrQadam(dt) { const s = mode.sahna; if (!s) return; mode.trip.folk.forEach((f, i) => { f.w -= dt; if (f.w < -5) { f.w = random() * 4; f.a = random() * 6.3; } const mv = f.w < 0; if (mv) { f.x += sin(f.a) * 1.3 * dt; f.z += cos(f.a) * 1.3 * dt; f.ph += dt * 5.4; if (abs(f.x) > 30 || f.z > 48 || f.z < -14) f.a = atan2(-f.x, 15 - f.z); s.solids.push(f, .4); } G.people.set(i + 1, f.x, 0, f.z, f.a, f.ph, mv ? .65 : 0, !mv && i % 4 === 0 ? 2 : 0); if (G.snap && dist(f, P) < 9) G.people.hide(i + 1); }); }
