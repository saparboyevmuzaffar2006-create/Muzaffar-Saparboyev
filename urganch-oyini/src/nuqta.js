// O'zaro ta'sir nuqtalari: yaqin turganda ekranda bitta tugma chiqadi
import { taksiNishon } from './buyurtma.js';
import { PLACES, SHOPS, CARS } from './data.js';
import { S, G, P, car, mode, abs, hypot, dist, sin, cos } from './umumiy.js';
import { toast, ochiq } from './ekran.js';
import { ISHLAR, ishNuqtalari } from './ishlar.js';
import { dokonPanel, kassaOl, dokonNomi, dokNomi, egasi, ulgurji, bozorPanel, molYuk, mashinaYaqin, mening, yukOyna } from './dokonlar.js';
import { dokonim } from './qoida15.js';
import { uyNuqtalari, uyPanel, hovEga } from './uylar.js';
import { oshxona, oziq, kiyimlar, dorixona, qurilishMol, salon, bekat, chiptalar } from './savdo.js';
import { SHOXOB, MOYKALAR } from './joy15.js';
import { shoxobcha, jihozlar, servis, moyka } from './ustaxona.js';
import { yaqinOdam } from './harakat.js';
import { suhbatlash } from './suhbat.js';
import { safarNuqtalari } from './safar.js';
import { otirish } from './yurish.js';
import { HOVLILAR } from './dunyo.js';
// bino kaliti -> [yozuv, amal]: shu binoning kassasi yonida ishlaydi
const KASSA = { 'npc:oziq': ['Oziq-ovqat olish', () => oziq()], 'npc:choyxona': ['Ovqatlanish', () => oshxona()], 'npc:kiyim': ['Kiyim olish', () => kiyimlar()], 'npc:dori': ['Dori olish', () => dorixona()], 'npc:qurilish': ['Qurilish mollari', () => qurilishMol()], 'jam:vokzal': ['Poyezd chiptasi', () => chiptalar('vokzal')], 'jam:aeroport': ['Samolyot chiptasi', () => chiptalar('aeroport')], 'jam:salon': ['Avtosalon', () => salon()], 'yb:shox': ['Tamaddi olish', () => oziq()], 'yb:servis': ['Avtoservis', () => servis()], 'yb:ehtiyot': ['Avto jihozlar', () => jihozlar()] };
/** Yukxonada mol bor va mashina bozor oldida */
const bozorda = () => molYuk() && dist(car, PLACES.bozor) < 40;
const poi = (k, r, label, fn) => ({ k, r, label, fn, get x() { return PLACES[k].x; }, get z() { return PLACES[k].z; } });
const YOQL = [...SHOXOB.map(s => ({ ...poi(s.k, s.r, 'Yoqilg‘i quyish', () => shoxobcha(s)), x: s.x, z: s.z, yoq: 1 })), { ...poi('servis', 9, 'Avtoservis', () => servis()), x: PLACES.servis.x, z: PLACES.servis.z, yoq: 1 }];
/** Eshik oldi va ochiq joylar: mashinada ham, piyoda ham */
const DOIM = [poi('uy', 4.5, 'Uyim', () => uyPanel()), { ...poi('bozor', 8, '', () => bozorda() ? bozorPanel('bozor') : ISHLAR.bozor()), x: PLACES.bozor.x, z: PLACES.bozor.z, get label() { return bozorda() ? 'Molni sotish' : 'Bozorda hammollik'; } }, { x: PLACES.xivabozor.x, z: PLACES.xivabozor.z, r: 5, label: 'Xiva bozori: mol sotish', fn: () => bozorPanel('xiva') }, poi('dala', 8, 'Qovun terish', () => ISHLAR.dala()), poi('kuryer', 6, 'Kuryerlik', () => ISHLAR.kuryer()), ...MOYKALAR.map(m => ({ x: m.x, z: m.z, r: 6.5, label: 'Moyka', fn: () => moyka(m) })), poi('ulgurji', 7, 'Ulgurji ombor', () => ulgurji()), poi('qurilish', 5, 'Qurilish mollari', () => qurilishMol()), ...YOQL];
export function nuqtalar() {
  if (G.joy || G.sc || G.gap) return []; if (mode.trip) return [...safarNuqtalari(), ...G.net.nuqtalar()]; if (G.J?.t === 'taksi' && G.J.o) return [...YOQL.filter(p => abs(p.x - P.x) < 12 && abs(p.z - P.z) < 12)]; if (G.J && G.J.t !== 'taksi') return G.J.t === 'kuryer' ? [...ishNuqtalari(), ...YOQL.filter(p => abs(p.x - P.x) < 12 && abs(p.z - P.z) < 12)] : ishNuqtalari(); const L = DOIM.filter(p => abs(p.x - P.x) < 12 && abs(p.z - P.z) < 12); if (P.otir) return []; const yuk = molYuk();
  if (yuk) for (const h of mening()) if (mashinaYaqin(h)) { const q = CARS[S.car].L / 2 + .5; L.push({ x: car.x - sin(car.h) * q, z: car.z - cos(car.h) * q, r: mode.in ? 9 : 2.6, ust: mode.in ? 3 : 0, label: 'Yukni tushirish', fn: () => yukOyna(h.no) }); }
  // do'konlar: eshik oldida
  for (let i = 0; i < SHOPS.length; i++) { const s = SHOPS[i]; if (abs(s.x - P.x) > 6 || abs(s.z - P.z) > 9) continue; const e = egasi(i); L.push({ x: s.x, z: s.z + s.f * .6, r: 3.4, label: e?.men ? yuk && mashinaYaqin(dokonim(S, i)) ? 'Yukni tushirish' : dokNomi(dokonim(S, i)) : e ? dokonNomi(i) : 'Do‘kon sotiladi', fn: () => e?.men && yuk && mashinaYaqin(dokonim(S, i)) ? yukOyna(i) : dokonPanel(i) }); }
  if (!mode.in) {
    for (const n of G.muhit.olam.nuqtalar(P, 5, ['kassa', 'kiosk', 'otir', 'bekat'])) { if (abs(n.y - P.y) > 1.4) continue; const b = { x: n.x, z: n.z, r: n.tur === 'kassa' ? 2.1 : n.r || 1.8 }, K = KASSA[n.p.k] || KASSA[n.p.k.split(':', 2).join(':')];
      if (n.tur === 'kassa') { if (K) L.push({ ...b, label: K[0], fn: K[1] }); else { const h = dokonim(S, n.p.dok); if (h) L.push({ ...b, label: h.till ? 'Kassadagi pulni olish' : dokNomi(h), fn: () => h.till ? kassaOl(h.no) : dokonPanel(h.no) }); } } else if (n.tur === 'kiosk') L.push({ ...b, label: 'Tamaddi olish', fn: oziq }); else if (n.tur === 'bekat') L.push({ ...b, r: 2.4, label: 'Avtobus', fn: bekat }); else if (hypot(n.x - P.x, n.z - P.z) < 1.3) L.push({ ...b, r: 1.3, label: 'O‘tirish', fn: () => otirish({ x: n.x, y: n.y, z: n.z, r: n.ry }) }); }
    const b = G.muhit.olam.ichida(P); if (b?.k === 'jam:taomxona' && P.y < 3) L.push({ x: b.x + b.s * 2.6, z: b.z + b.c * 2.6, r: 4, label: 'Ovqatlanish', fn: oshxona });
    L.push(...uyNuqtalari(), ...G.net.nuqtalar()); const o = !P.otir && yaqinOdam(); if (o) L.push({ x: o.x, z: o.z, r: 2.6, ust: -1.2, label: 'Gaplashish', fn: () => suhbatlash(o) });
    if (G.net.on) HOVLILAR.forEach((h, n) => { if (n === S.uy.no || abs(h.gx - P.x) > 4 || abs(h.gz - P.z) > 4) return; const e = hovEga(n); if (e) L.push({ x: h.gx, z: h.gz, r: 2.6, label: `${e.n} hovlisi`, fn: () => G.net.odam(e.pid) }); });
  }
  return L;
}
/** Eng yaqin nuqta */
export function yaqini() { let b = null, bd = 1e9; for (const p of nuqtalar()) { const d = dist(p, P); if (d < p.r && d - (p.ust || 0) < bd) { b = p; bd = d - (p.ust || 0); } } return b; }
export const bos = () => { if (!G.cur || ochiq() || G.snap) return; if (mode.in && abs(car.v) > 5) return toast('Sekinlang'); G.cur.fn(); };
/** Yo'l ko'rsatiladigan joy: ish yoki tanlangan manzil */
export function nishon() { if (G.J?.t === 'taksi') return taksiNishon(); if (mode.trip || G.J) { const l = nuqtalar().filter(p => !p.yon && !p.yoq); if (G.J?.t === 'kuryer') return G.J; if (G.J?.t === 'dala' && G.J.have === 6) return l[0]; return l.reduce((a, b) => !a || dist(b, P) < dist(a, P) ? b : a, null); } return G.nav; }
void sin; void cos;
