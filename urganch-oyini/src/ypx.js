// YPX: qoidabuzarlikni aniqlash, kamera, chorrahadagi inspektor, patrul mashinasi quvib to'xtatishi, inspektor bilan suhbat, jarimalar sahifasi
import { S, G, P, car, mode, $, sin, cos, abs, min, max, PI, hypot, random, floor, round, clamp, wrap, atan2, dist, hNow, tugma } from './umumiy.js';
import { CARS, fmt, short } from './data.js';
import { QONUN, TEZLIK } from './data15.js';
import { jarSum, jarJami, jihozi } from './qoida15.js';
import { LINES, CHET, QADAM, RW, XIVA, hudud } from './dunyo.js';
import { INSPEKTOR, ustida } from './joy15.js';
import { traffic, svetofor, tosiq, qatorga, qatordan } from './harakat.js';
import { patrulChiroq } from './patrul.js';
import { open, close, bt, row, bajar, xarid, toast } from './ekran.js';
import { gap, gapYop } from './suhbat.js';
import { gapir, sirena } from './musiqa.js';
import { hushtak, kameraT, eshikT, sound } from './tovush.js';
import { titra } from './sezgi.js';
import { hud } from './hud.js';
const YP = 44, INS = 51, cd = {}, T = { tez: 0, qarshi: 0, yolak: 0, fara: 0 }, iz = []; let st = null, ichida = false, ox = 0, oz = 0, vaqt = 0, keyin = [];
const ishda = () => S.hour > 6 && S.hour < 23, KUT = { tez: 30, tez2: 30, qizil: 6, qarshi: 20, yolak: 20, fara: 40, yth: 12, odam: 12 };
/** Shu joydagi tezlik chegarasi */
export const chegara = (x, z) => x < -CHET - RW - 12 && x > XIVA.yol ? TEZLIK.yol : TEZLIK.shahar;
export const ypxBor = () => !!st;

/** Qoida buzildi: yaqinda patrul yoki inspektor bo'lsa to'xtatadi, bo'lmasa kamera qayd etadi */
export function buz(k) {
  if (cd[k] > 0 || !mode.in || mode.sahna || G.sc || G.gap) return; cd[k] = KUT[k] || 14; if (k === 'tez2') cd.tez = KUT.tez; G.qoidaBuzdi?.(k); titra(60); if (st) { if (st.b === 'quv' && k !== 'tez' && k !== 'tez2') jarimaYoz(k); return; }
  const post = ishda() && INSPEKTOR.find(o => dist(o, car) < 42), P0 = traffic.filter(c => c.ypx && c.x < 9e4).sort((a, b) => dist(a, car) - dist(b, car))[0];
  if (post) { st = { k, t: 0, tur: 0, b: 'quv', post, o: { x: post.x, z: post.z, r: post.r, v: 0 } }; hushtak(); } else if (P0 && dist(P0, car) < 130 && hudud(car.x, car.z) === 'shahar') { st = { k, t: 0, tur: 0, b: 'quv', c: P0 }; if (!P0.kor) ortidan(P0); qatordan(P0, quv); } else return jarimaYoz(k);
  gapir('ypx1'); toast(`YPX: ${QONUN[k][0].toLowerCase()}`); banner();
}
function jarimaYoz(k, h) { const r = bajar({ t: 'jarima', k, ...(h && { h: 1 }) }, true); if (r.er) return r; if (!h) { kameraT(); const f = $('flash'); f.style.transition = 'none'; f.style.opacity = .55; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; })); toast(`Kamera: ${QONUN[k][0].toLowerCase()}. Jarima ${fmt(QONUN[k][1])} so‘m`); } hud(); return r; }
const banner = () => { const e = $('ypx'), m = !st || st.b === 'gap' || st.b === 'ket' ? '' : st.b === 'kel' ? 'Inspektor kelyapti, kutib turing' : 'YPX: yo‘l chetiga chiqib to‘xtang'; e.hidden = !m; if (m && e.textContent !== m) e.textContent = m; };

// ---------- patrul mashinasi ----------
/** Ko'rinmayotgan patrul o'yinchi bosib o'tgan yo'lda, orqaroqda paydo bo'ladi */
function ortidan(c) { const i = iz.length - 26; if (i < 1) return; const p = iz[i], q = iz[i + 1]; c.x = p.x; c.z = p.z; c.h = atan2(q.x - p.x, q.z - p.z); c.v = abs(car.v) * .9 + 3; }
/** O'yinchining izidan haydaydi va 8 metr orqasida to'xtaydi */
function quv(dt, c) {
  const L = CARS[S.car].L; if (st?.c !== c) return; let b = 0, bd = 1e9; for (let i = 0; i < iz.length; i++) { const d = hypot(iz[i].x - c.x, iz[i].z - c.z); if (d <= bd) { bd = d; b = i; } } const s0 = sin(car.h), k0 = cos(car.h), orqa = { x: car.x - s0 * (L / 2 + 4.6), z: car.z - k0 * (L / 2 + 4.6) }, tugri = hypot(orqa.x - c.x, orqa.z - c.z), n = min(iz.length - 1, b + 5), m = tugri < 13 || !iz.length ? orqa : iz[n], yol = tugri < 13 ? tugri : (iz.length - 1 - b) * 1.7 + bd, oldda = (c.x - car.x) * s0 + (c.z - car.z) * k0 > -L / 2 - 3;
  let tgt = clamp((yol - 1.2) * .75, 0, 12) + max(0, car.v) * (yol > 5 ? 1 : .6); if (tugri < 1.6 || abs(car.v) < 1 && dist(c, car) < L / 2 + 6.2 && !oldda) tgt = 0; tgt = min(tgt, 38); c.v += clamp(tgt - c.v, -14 * dt, 7 * dt); if (tgt > 0 && c.v < 3 && tugri > 6) c.v = min(3, c.v + 6 * dt); if (c.v < .05) c.v = 0;
  const a = wrap(atan2(m.x - c.x, m.z - c.z) - c.h); c.h = wrap(c.h + clamp(a * 3.2, -1.9, 1.9) * dt * min(1, c.v / 4)); c.x += sin(c.h) * c.v * dt; c.z += cos(c.h) * c.v * dt; for (const o of traffic) if (o !== c && !o.ypx && hypot(o.x - c.x, o.z - c.z) < 7) o.stop = max(o.stop, .6);
}

// ---------- to'xtatish ----------
const oyna = r => { const c = CARS[S.car], s = sin(car.h), k = cos(car.h), y = c.W / 2 + .62; return { x: car.x + k * y - s * .15 + r * s, z: car.z - s * y - k * .15 + r * k }; }; // haydovchi oynasi yoni
function yurgiz(o, g, dt, tez = 1.55) { const dx = g.x - o.x, dz = g.z - o.z, d = hypot(dx, dz), v = d > 9 ? 3.4 : tez; if (d < .12) { o.v = 0; return true; } o.v += (v - o.v) * min(1, dt * 6); o.r = wrap(o.r + wrap(atan2(dx, dz) - o.r) * min(1, dt * 8)); const q = min(d, o.v * dt); o.x += dx / d * q; o.z += dz / d * q; return false; }
export function ypxQadam(dt) {
  vaqt += dt; for (const k in cd) cd[k] -= dt; for (const l of keyin) if ((l[0] -= dt) <= 0) l[1](); keyin = keyin.filter(l => l[0] > 0);
  // iz: patrul shu yo'ldan keladi
  if (mode.in) { const l = iz.at(-1), d = l ? hypot(car.x - l.x, car.z - l.z) : 99; if (d > 25) iz.length = 0; if (d > 1.7) { iz.push({ x: car.x, z: car.z }); if (iz.length > 150) iz.shift(); } } if (mode.in && !G.sc && !mode.sahna) kuzat(dt); else ichida = false;
  inspektorlar(); let sr = 0; tosiq.length = 0; if (st) { sr = tortish(dt); if (st?.o) tosiq.push(st.o); } patrulChiroq(!!st?.c, vaqt); sirena(sr);
}
function kuzat(dt) {
  const sv = abs(car.v), kmh = sv * 3.6, x = car.x, z = car.z, ch = chegara(x, z), old = car.g !== 'R'; const e = $('dash'); e.classList.toggle('tez', kmh > ch + 3); T.tez = kmh > ch + 10 ? T.tez + dt : 0; if (T.tez > 1.3) { T.tez = 0; buz(kmh > ch + 35 ? 'tez2' : 'tez'); }
  T.fara = G.night > .62 && !car.fara && sv > 4 ? T.fara + dt : 0; if (T.fara > 8) { T.fara = 0; buz('fara'); }
  const j = ustida(x, z); T.yolak = j === 'yolak' && sv > 3.4 && !G.yolakMumkin ? T.yolak + dt : max(0, T.yolak - dt); if (T.yolak > 1.9) { T.yolak = 0; buz('yolak'); }
  // qarama-qarshi qator: kesishmadan uzoqda, yo'l bo'ylab ketayotganda
  let bz = false; if (old && sv > 4 && j === 'yol') { const s = sin(car.h), k = cos(car.h); if (x < -CHET - RW) bz = abs(s) > .85 && z * s < -1.2; else { const lx = yaqL(x), lz = yaqL(z), a = abs(x - lx), b = abs(z - lz); if (a < RW && b > 17) bz = abs(k) > .85 && (x - lx) * k > 1.2; else if (b < RW && a > 17) bz = abs(s) > .85 && (z - lz) * s < -1.2; } } T.qarshi = bz ? T.qarshi + dt : max(0, T.qarshi - dt * 2); if (T.qarshi > 2.8) { T.qarshi = 0; buz('qarshi'); }
  // qizil chiroq: kesishmaga kirgan payt
  const lx = yaqL(x), lz = yaqL(z), R = RW + .2, ic = abs(lx) < CHET && abs(lz) < CHET && abs(x - lx) < R && abs(z - lz) < R; if (ic && !ichida && sv > 2.6 && hypot(x - ox, z - oz) < 4) { const ax = abs(ox - lx) >= R ? 0 : 1, q = svetofor(); if (q.ax !== ax && q.t > .8) buz('qizil'); } ichida = ic; ox = x; oz = z;
}
const yaqL = v => LINES[clamp(round((v + CHET) / QADAM), 0, LINES.length - 1)];
/** Zarba: boshqa mashinaga urilsa hodisa hisoblanadi (mashina.js chaqiradi) */
G.urildi = (zarb, kim) => { G.zarbaBoldi?.(zarb); if (kim === 1 && zarb > 3.6) buz('yth'); }; G.odamXavf = () => buz('odam');
function tortish(dt) {
  const s = st, sv = abs(car.v); s.t += dt; if (!mode.in && s.b !== 'gap' && s.b !== 'ket') { if (s.b === 'quv') s.b = 'quv'; }
  if (s.b === 'quv') {
    s.tur = sv < .6 ? s.tur + dt : 0; const L = CARS[S.car].L, yaq = s.post ? dist(s.post, car) < 60 : dist(s.c, car) < L + 9 && s.c.v < .8; if (s.post) { s.o.r = atan2(car.x - s.o.x, car.z - s.o.z); G.people.look(YP, 'ypx'); G.people.set(YP, s.o.x, s.post.y ?? .15, s.o.z, s.o.r, 0, 0, sv > 1 ? 10 : 0); if (dist(s.post, car) > 95) return qochdi(s); }
    if (s.tur > .6 && yaq || s.tur > 9) { s.b = 'kel'; s.w = 0; if (s.c) { const c = s.c, k = cos(c.h), q = sin(c.h); s.o = { x: c.x + k * 1.35 + q * .3, z: c.z - q * 1.35 + k * .3, r: c.h, v: 0 }; eshikT(); } const a = oyna(0), b = (s.o.x - car.x) * cos(car.h) - (s.o.z - car.z) * sin(car.h); s.yo = b < .4 ? [oyna(-L / 2 - 1.2 + .15), a] : [a]; if (b < -.4) s.yo.unshift({ x: 2 * (car.x - sin(car.h) * (L / 2 + 1.2)) - s.yo[0].x, z: 2 * (car.z - cos(car.h) * (L / 2 + 1.2)) - s.yo[0].z }); banner(); }
    else if (s.t > 30 && sv > 6) return qochdi(s); return s.c ? clamp(1.2 - dist(s.c, car) / 90, .15, 1) : 0;
  }
  if (s.b === 'kel') { s.w += dt; const o = s.o; if (yurgiz(o, s.yo[0], dt) && s.yo.length > 1) s.yo.shift(); G.people.look(YP, 'ypx'); const y = yer(o); G.people.set(YP, o.x, y, o.z, o.r, 0, 0, 0); if (sv > 3) { s.b = 'quv'; s.t = 14; s.tur = 0; if (!s.post) { G.people.hide(YP); s.o = null; } else { o.x = s.post.x; o.z = s.post.z; } banner(); return 0; } const a = oyna(0); if (hypot(o.x - a.x, o.z - a.z) < .3 || s.w > 16) { o.x = a.x; o.z = a.z; o.r = atan2(car.x - o.x, car.z - o.z); o.v = 0; s.b = 'gap'; s.w = 0; banner(); suhbat(s); } return 0; }
  if (s.b === 'gap') { s.w += dt; const o = s.o; G.people.set(YP, o.x, yer(o), o.z, o.r, 0, 0, s.poz ?? (s.w < 1.8 ? 9 : 8)); if (!G.gap) tamom(s); return 0; }
  // qaytib ketyapti
  s.w += dt; const o = s.o, g = s.c ? { x: s.c.x + cos(s.c.h) * 1.3, z: s.c.z - sin(s.c.h) * 1.3 } : s.post, yet = yurgiz(o, g, dt, 1.7); G.people.set(YP, o.x, yer(o), o.z, o.r, 0, 0, 0); if (yet || s.w > 14) { G.people.hide(YP); if (s.c) { eshikT(); const c = s.c; keyin.push([1.6, () => qatorga(c)]); } st = null; banner(); } return 0;
}
const yer = o => ustida(o.x, o.z) === 'yol' ? 0 : .15;
function qochdi(s) { jarimaYoz('qoch'); jarimaYoz(s.k); toast(`YPX dan qochdingiz: yana ${fmt(QONUN.qoch[1])} so‘m jarima`); if (s.c) qatorga(s.c); G.people.hide(YP); st = null; banner(); return 0; }
const tamom = s => { s.b = 'ket'; s.w = 0; banner(); };
function suhbat(s) {
  const o = s.o, L = QONUN[s.k], n = fmt(round(L[1] / 2000) * 1000), kim = { kim: 'YPX inspektori', kasb: 'Yo‘l-patrul xizmati', q: () => ({ ...o, y: yer(o) }) }, g = (matn, jav, ovoz) => gap({ ...kim, matn, jav, ovoz }), xayr = (t, yaxshi) => { s.poz = 9; g(t, [['Xayr, sog‘ bo‘ling', () => { gapir('ypx2'); toast(yaxshi ? 'Ogohlantirish bilan qo‘yib yubordi' : 'Qoidalarga amal qiling'); }]]); };
  const yoz = (t = '') => { jarimaYozJim(s.k); xayr(`${t}Bayonnoma yozildi: ${fmt(L[1])} so‘m. Bir sutka ichida to‘lasangiz, yarmi kechiladi.`); }, eski = min(6, S.jar.length);
  s.poz = undefined; g('Assalomu alaykum. Yo‘l-patrul xizmati. Hujjatlaringizni ko‘rsating.', [['Marhamat, hujjatlar joyida', () => { s.poz = 8; const J = [[`Aybimni tan olaman, joyida to‘layman: ${n}`, () => { const r = bajar({ t: 'jarima', k: s.k, h: 1 }, true); if (!r.er && !r.tol) return xayr(`Pulingiz yetmas ekan. Bayonnoma yozildi: ${fmt(L[1])} so‘m. Bir sutkada to‘lasangiz, yarmi kechiladi.`); sound(500, .1); xayr(`Rahmat, tan olganingiz uchun yarmi olindi: ${fmt(r.n || 0)} so‘m. Boshqa takrorlamang.`); }], ['Sababini tushuntiraman', () => { const p = clamp(.34 - eski * .07 - (s.k === 'tez2' || s.k === 'odam' ? .2 : 0), .04, .4); random() < p ? xayr(sabab(s.k), true) : yoz('Tushunaman, lekin qoida hammaga bir xil. '); }]]; if (jihozi(S, 'reg')) J.push(['Videoyozuvni ko‘rsataman', () => { random() < (['yth', 'qarshi', 'tez'].includes(s.k) ? .6 : .25) ? xayr('Yozuvni ko‘rdim, vaziyat boshqacha ekan. Bayonnoma tuzilmaydi.', true) : yoz('Yozuvda qoidabuzarlik aniq ko‘rinib turibdi. '); }]); g(`Siz qoidani buzdingiz: ${L[0].toLowerCase()}. Jarimasi ${fmt(L[1])} so‘m. Nima deysiz?`, J); }]], 'ypx0');
}
const sabab = k => ['Mayli, bu safar ogohlantirish bilan cheklanaman. Ehtiyot bo‘ling.', k === 'fara' ? 'Farangizni yoqib oling, ko‘rinmay qolasiz. Bu safar kechirdim.' : 'Shoshib turgan ekansiz. Lekin bir daqiqa umrdan qimmat emas. Bu safar ogohlantirish.'][floor(random() * 2)];
const jarimaYozJim = k => bajar({ t: 'jarima', k }, true);

// ---------- chorrahada turgan inspektorlar ----------
let ins = null; function inspektorlar() { const o = !mode.sahna && ishda() && INSPEKTOR.find(o => dist(o, P) < 62 && !(st && st.post === o)); if (!o) { if (ins) { G.people.hide(INS); ins = null; } return; } if (ins !== o) { ins = o; G.people.look(INS, 'ypx'); } const t = (vaqt * .5 + o.x) % 12; G.people.set(INS, o.x, o.y ?? .15, o.z, o.r + sin(vaqt * .22 + o.x) * .7, 0, 0, t < 1.6 ? 10 : 0); }

// ---------- jarimalar sahifasi ----------
const muddat = q => q < 24 ? `Yana ${max(1, round(24 - q))} soat yarmi kechiladi` : q > 72 ? 'Muddati o‘tgan: bir yarim baravar' : `${max(1, round(72 - q))} soatdan keyin bir yarim baravar bo‘ladi`;
export const jarimalar = () => { const h = hNow(), L = S.jar; open('Jarimalar', L.length ? `<p>Jami ${fmt(jarJami(S, h))} so‘m.</p>${L.length > 1 ? bt('jarTola', `Hammasini to‘lash: ${short(jarJami(S, h))}`, -1) : ''}` + L.map((j, i) => row(QONUN[j.k][0], muddat(h - j.t), bt('jarTola', short(jarSum(j, h)), i))).join('') : `<p>Jarimangiz yo‘q. Shunday davom eting.</p><p>Shaharda ${TEZLIK.shahar}, Xiva yo‘lida ${TEZLIK.yol} km/soatgacha yuring. Qizilda to‘xtang, o‘ng qatorda yuring, qorong‘ida farani yoqing. Jarimani bir sutkada to‘lasangiz, yarmi kechiladi.</p>`); };
Object.assign(tugma, { jarimalar, jarTola(k) { if (xarid({ t: 'jartol', i: +k })) { toast('Jarima to‘landi'); jarimalar(); } } });
/** Ish, safar yoki boshqa sabab bilan to'xtatish bekor bo'ladi */
export const ypxBekor = () => { if (!st) return; if (st.c) qatorga(st.c); if (G.gap) gapYop(); G.people.hide(YP); st = null; banner(); };
void close; void PI;
