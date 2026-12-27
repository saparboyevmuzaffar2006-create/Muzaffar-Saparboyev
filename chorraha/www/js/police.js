// YPX: qoidabuzarlikni aniqlash, kamera, patrul to'xtatishi va inspektor bilan suhbat
import { G, S, $, addFine, pay, ev, fineSum, som, rating, has, clamp } from './state.js';
import { LAW } from './data.js';
import { talk } from './panels.js';
import { project, places, nodes } from './world.js';
import * as A from './audio.js';
const cd = {}, t = { wrong: 0, walk: 0, speed: 0, light: 0 }; let stop = null, posts = [], later = [];
export const active = () => stop;
export function setup(H) { const p = places.find(q => q.type === 'police'), at = (x, z, h) => H.add({ x, z, y: .15, h, look: LOOK(), post: true }); posts = [at(p.px - 6, p.pz, Math.atan2(p.ox, p.oz)), (() => { const n = nodes.find(k => k.i === 3 && k.j === 3); return at(n.x + 10.4, n.z + 10.4, -2.3); })()]; }
const LOOK = () => ({ g: 'M', shirt: 0xc4e03a, pants: 0x1c2740, shoe: 0x111214, hat: 'kepka', wand: true, tall: 1.02, wide: 1 });
export function violate(k) {
  if (cd[k] > 0 || G.mode !== 'drive' || stop) return; cd[k] = 14; if (k === 'speed2') cd.speed = 14; const P = G.P, near = G.traffic.patrols.filter(q => !q.off).map(q => ({ q, d: Math.hypot(q.x - P.x, q.z - P.z) })).sort((a, b) => a.d - b.d)[0], post = posts.find(o => Math.hypot(o.x - P.x, o.z - P.z) < 38); if (G.job?.stage === 1) G.job.mood -= 5; G.buzz('MEDIUM'); if (G.job) G.job.dirty = true;
  if (post || near.d < 85) { stop = { k, t: 0, still: 0, post, q: post ? null : near.q, phase: 'chase' }; if (post) A.sfx.whistle(); else { near.q.chase = true; near.q.off = false; } A.voice('ypx1'); G.toast(`YPX: ${LAW[k][0].toLowerCase()}`); banner(); return; }
  addFine(k); A.sfx.camera(); $('flash').classList.add('on'); setTimeout(() => $('flash').classList.remove('on'), 90); G.toast(`Kamera qayd etdi: ${LAW[k][0]}. Jarima ${som(LAW[k][1])}`); G.hud();
}
const banner = () => { $('ypx').hidden = !stop || stop.phase === 'talk'; if (stop) $('ypx').textContent = stop.phase === 'chase' ? 'YPX: yoʻl chetiga chiqib toʻxtang' : 'Inspektor kelyapti, joyingizda turing'; };
function end(back = true) { const s = stop; stop = null; banner(); if (s?.o && !s.post) { s.o.pose = ''; s.o.v = 0; later.push([2.2, () => G.H.remove(s.o)]); } if (s?.post && s.home) { Object.assign(s.o, s.home, { v: 0 }); s.o.pose = ''; } if (s?.q) { s.q.hold = false; later.push([back ? 3.2 : 0, () => { if (!s.q.chase) { G.traffic.join(s.q); s.q.hold = false; } }]); s.q.chase = null; s.q.hold = back; } }
export const reset = () => { if (stop) end(false); for (const k in cd) cd[k] = 0; };
export function update(dt) { // siren kuchini qaytaradi
  for (const k in cd) cd[k] -= dt; for (const l of later) if ((l[0] -= dt) <= 0) l[1](); later = later.filter(l => l[0] > 0); const P = G.P, v = Math.abs(P.v), sp = Math.hypot(P.vx, P.vz);
  if (!G.foot && !stop) {
    const kmh = sp * 3.6; t.speed = kmh > 68 ? t.speed + dt : 0; if (t.speed > 1) { violate(kmh > 92 ? 'speed2' : 'speed'); } t.light = G.W.night > .6 && !S.beam && v > 4 ? t.light + dt : 0; if (t.light > 7) { t.light = 0; violate('light'); }
    const p = project(P.x, P.z), e = p.e, mid = p.t > 17 && p.t < e.len - 17; if (mid && v > 4 && p.d < 7.8 && P.v > 0) { const dir = Math.sin(P.h) * e.dx + Math.cos(P.h) * e.dz, s = Math.sign(dir), lat = ((P.x - p.x) * -e.dz + (P.z - p.z) * e.dx) * s; t.wrong = Math.abs(dir) > .8 && lat < -1.3 ? t.wrong + dt : 0; if (t.wrong > 2.4) { t.wrong = 0; violate('wrong'); } } else t.wrong = 0;
    const svc = places.some(q => !q.ride && Math.hypot(P.x - q.px, P.z - q.pz) < 34); t.walk = p.d > 9.4 && v > 3.5 && !svc ? t.walk + dt : 0; if (t.walk > 1.6) { t.walk = 0; violate('walk'); }
  }
  if (!stop) return 0; const s = stop; s.t += dt; if (s.phase === 'chase') {
    s.still = v < .6 ? s.still + dt : 0; const here = s.post ? s.still > .6 : s.q.near && s.still > .5 || s.still > 13;
    if (here) { s.phase = 'walk'; s.w = 0; const c = G.car.s, H = P.h, wx = (x, z) => ({ x: P.x + x * Math.cos(H) + z * Math.sin(H), z: P.z - x * Math.sin(H) + z * Math.cos(H) }); s.to = wx(c.W / 2 + 1.05, c.wz[0] - 1.35); s.via = wx(c.W / 2 + 1.7, -c.L / 2 - .8); if (s.post) { s.o = s.post; s.home = { x: s.o.x, z: s.o.z, h: s.o.h }; } else { const q = s.q, b = q.near ? { x: q.x + Math.cos(q.h) * 1.5, z: q.z - Math.sin(q.h) * 1.5 } : wx(2, -9); s.o = G.H.add({ x: b.x, z: b.z, y: .02, h: H, look: LOOK() }); q.v = 0; } A.sfx.door(); banner(); }
    else if (s.t > 26 && sp > 6) { addFine('flee'); addFine(s.k, 2); G.toast(`YPXdan qochdingiz: ikki baravar jarima va ${som(LAW.flee[1])}`); G.hud(); end(false); }
  } else if (s.phase === 'walk') { s.w += dt; const o = s.o, g = s.via && Math.hypot(o.x - s.to.x, o.z - s.to.z) > 2.2 ? s.via : s.to, d = Math.hypot(g.x - o.x, g.z - o.z); if (g === s.via && d < .7) s.via = null; const far = d > 9; o.v += ((d > .25 ? far ? 4 : 1.55 : 0) - o.v) * Math.min(1, dt * 6); if (d > .1) { o.h = G.turn(o.h, Math.atan2(g.x - o.x, g.z - o.z), Math.min(1, dt * 8)); o.x += Math.sin(o.h) * o.v * dt; o.z += Math.cos(o.h) * o.v * dt; } if (v > 4) { s.phase = 'chase'; s.t = 12; s.still = 0; if (!s.post) G.H.remove(o); else Object.assign(o, s.home); banner(); return 1; }
    if (g === s.to && d < .45 || s.w > 14) { o.x = s.to.x; o.z = s.to.z; o.v = 0; o.h = P.h - Math.PI / 2; s.phase = 'talk'; banner(); dialog(s); } }
  return s.q && s.phase === 'chase' ? 1 : 0;
}
function dialog(s) {
  const o = s.o, L = LAW[s.k], who = ['YPX inspektori', 'Yoʻl patrul xizmati']; o.pose = 'salute'; A.voice('ypx0'); const c = 0xc4e03a;
  const bye = (t, good) => { o.pose = 'salute'; talk(...who, t, [['Xayr, sogʻ boʻling', () => { A.voice('ypx2'); G.toast(good ? 'Ogohlantirish bilan qoʻyib yuborildi' : 'Qoidalarga amal qiling', good); end(); }]], c); };
  const full = () => { addFine(s.k); G.hud(); bye(`Bayonnoma yozildi: ${som(L[1])}. Bir sutka ichida toʻlasangiz, yarmi kechiladi.`); };
  talk(...who, 'Assalomu alaykum. Yoʻl patrul xizmati. Hujjatlaringizni koʻrsating.', [['Marhamat, hujjatlar joyida', () => { o.pose = 'talk'; const op = [['Aybimni tan olaman', () => { const a = Math.round(L[1] / 2); if (S.money < a) return full(); pay(-a, 'Jarimalar'); ev('finepaid'); A.sfx.cash(); bye(`Rahmat, tan olganingiz uchun yarmi olindi: ${som(a)}. Boshqa takrorlamang.`); }], ['Sababini tushuntirish', () => { const p = clamp(.12 + (rating() - 3) * .14 - S.fines.length * .08 + (G.job?.r?.v === 'buvi' ? .15 : 0), .03, .5); Math.random() < p ? bye('Mayli, bu safar ogohlantirish bilan cheklanaman. Ehtiyot boʻling.', true) : full(); }]]; if (has('cam')) op.push(['Videoyozuvni koʻrsatish', () => { ['wrong', 'hit', 'ped', 'speed'].includes(s.k) && Math.random() < .55 ? bye('Yozuvni koʻrdim, vaziyat boshqacha ekan. Bayonnoma tuzilmaydi.', true) : full(); }]); talk(...who, `Siz qoidani buzdingiz: ${L[0].toLowerCase()}. Jarima ${som(L[1])}. Nima deysiz?`, op, c); }]], c);
}
