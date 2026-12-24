// Xarid joylari: ovqat, kiyim, dorixona, qurilish mollari, avtosalon, garaj, avtobus, chiptalar, albom
import { safarYuk } from './assets.js';
import { fayl } from './fayl.js';
import { CARS, COLORS, PAINT_PRICE, MATS, FOOD, CLOTHES, UYLAR, PLACES, SHOPS, BUS, BUS_XIVA, TOW, TRIPS } from './data.js';
import { LINES, CHET } from './dunyo.js';
import { BEKAT } from './shahar.js';
import { yukSoni } from './qoida.js';
import { S, G, P, car, mode, abs, round, max, PI, dist, clamp, once, esc, tugma } from './umumiy.js';
import { open, close, bt, row, bajar, xarid, toast, fade, fmt, short, saqla } from './ekran.js';
import { hud } from './hud.js';
import { setCar } from './mashina.js';
import { scene } from './sahna.js';
import { carMesh } from './cars.js';
import { kochir } from './yurish.js';
import { kiyimKor } from './uylar.js';
import { dokonNomi } from './dokonlar.js';

// ---------- ovqat, kiyim, dori ----------
export const oshxona = () => open('Milliy taomlar', `<p>To‘qlik ${round(S.food)}%, kuch ${round(S.en)}%.</p>` + Object.entries(FOOD).map(([k, f]) => row(f.name, `To‘qlik +${f.food}, kuch +${f.en}`, bt('ye', short(f.price), k))).join(''));
export const oziq = () => open('Oziq-ovqat', `<p>Uyda pishirish oshxonadan arzon. Uyingizda ${S.fridge} marta ovqatga yetadigan mahsulot bor.</p>` + row('Bozorlik', 'Go‘sht, guruch, sabzavot: 3 marta ovqatga yetadi', bt('bozorlik', short(42000))) + row('Non va qatiq', 'Yo‘l-yo‘lakay: to‘qlik +18', bt('tamaddi', short(8000))));
export const kiyimlar = () => open('Kiyim do‘koni', `<p>Kiyim ko‘rinishingizni o‘zgartiradi va ishda foyda beradi.</p>` + Object.entries(CLOTHES).map(([k, c]) => row(c.name, c.note, S.outfit === k ? '<button disabled>Kiygansiz</button>' : S.clothes.includes(k) ? bt('kiy', 'Kiyish', k) : bt('kiyim', short(c.price), k))).join(''));
export const dorixona = () => open('Dorixona', `<p>Kuch ${round(S.en)}%.</p>` + row('Vitaminlar', 'Kuch +32, uxlamasdan tiklanish', bt('vitamin', short(25000))));
export const qurilishMol = () => { const f = CARS[S.car].cargo - yukSoni(S), y = dist(car, P) < 30, q = S.uy.quril, st = q && !q.until ? UYLAR[q.t].bosq[q.b] : null; open('Qurilish mollari', `<p>${y ? `${CARS[S.car].name} yukxonasi: ${yukSoni(S)} / ${CARS[S.car].cargo}.` : 'Mashinangizni shu yerga olib keling: mol yukxonaga ortiladi.'}</p>` + Object.entries(MATS).map(([k, m]) => { const n = st ? max(0, (st.need[k] || 0) - (S.uy.mats[k] || 0) - (S.trunk[k] || 0)) : 0; return row(m.name + (n ? ` (yana ${n} kerak)` : ''), `Birligi ${fmt(m.cost)} so‘m. Yukxonada: ${S.trunk[k] || 0}`, `<div class="btns">${bt('mat', '1 ta', k, !y || f < 1)}${bt('mat', '5 ta', k, !y || f < 5, 5, 'alt')}</div>`); }).join('')); };
Object.assign(tugma, { ye(k) { if (xarid({ t: 'ye', k })) { oshxona(); toast('Yoqimli ishtaha!'); } }, bozorlik() { if (xarid({ t: 'bozorlik' })) oziq(); }, tamaddi() { if (xarid({ t: 'tamaddi' })) oziq(); }, vitamin() { if (xarid({ t: 'vitamin' })) dorixona(); }, kiyim(k) { if (xarid({ t: 'kiyim', k })) { kiyimKor(); kiyimlar(); toast(`${CLOTHES[k].name} kiydingiz`); } }, mat(k, n) { if (xarid({ t: 'mat', k, n })) qurilishMol(); } });

// ---------- mashina: garaj, avtosalon, yoqilg'i ----------
const rasmi = k => `<img alt="" loading="lazy" width="132" height="72" src="${fayl(`assets/car/r_${k}.webp`)}">`, mqator = (k, note, btn) => `<div class="row car">${rasmi(k)}<div><b>${CARS[k].name}</b><small>${note}</small></div>${btn}</div>`, tanlash = k => `<button data-a="tanla" data-k="${k}" ${S.car === k ? 'disabled' : ''}>${S.car === k ? 'Haydayapsiz' : 'Haydash'}</button>`;
export const garaj = () => open('Garaj', S.cars.map(k => mqator(k, `${round(CARS[k].max * 3.6)} km/soat, ${CARS[k].cargo} quti yuk`, tanlash(k))).join(''));
export const salon = () => open('Avtosalon', `<p>Sizda ${fmt(S.money)} so‘m bor. Mashina nomlari o‘ylab topilgan.</p>` + Object.entries(CARS).map(([k, c]) => mqator(k, `${c.note}. ${round(c.max * 3.6)} km/soat, ${c.cargo} quti yuk`, S.cars.includes(k) ? tanlash(k) : bt('mashina', short(c.price), k))).join('') + `<h3>${CARS[S.car].name} rangi: ${short(PAINT_PRICE)} so‘m</h3><div class="btns">${COLORS.map(c => `<button class="sw" aria-label="Rang" data-a="boya" data-k="${c}" style="background:#${c.toString(16).padStart(6, '0')}"></button>`).join('')}</div>`);
const almash = () => { const y = dist(car, P) < 60; if (!y && !mode.trip && !mode.in) mashinaChaqir(); setCar(); };
/** Mashinani o'yinchi yonidagi yo'l chetiga qo'yadi */
export function mashinaChaqir() {
  const yaq = v => LINES.reduce((a, b) => abs(v - b) < abs(v - a) ? b : a), l = yaq(P.x), m = yaq(P.z), Q = CHET - 14; if (P.x < -CHET - 10) { car.x = max(P.x, -1552); car.z = P.z > 0 ? 3.4 : -3.4; car.h = P.z > 0 ? PI / 2 : -PI / 2; if (P.x < -1552) { car.x = -1556; car.z = 14; car.h = PI / 2; } } else if (abs(P.x - l) < abs(P.z - m)) { car.x = l + (P.x > l ? 4.6 : -4.6); car.z = clamp(P.z, -Q, Q); car.h = P.x > l ? PI : 0; } else { car.z = m + (P.z > m ? 4.6 : -4.6); car.x = clamp(P.x, -Q, Q); car.h = P.z > m ? PI / 2 : -PI / 2; } car.v = car.vl = car.w = 0; car.g = 'P'; car.y = 0; saqla();
}
Object.assign(tugma, { garaj, salon, tanla(k) { if (mode.in && abs(car.v) > 1) return toast('Avval to‘xtang'); if (!bajar({ t: 'tanla', k }).er) { almash(); toast(`${CARS[k].name} tayyor`); close(); } }, mashina(k) { if (xarid({ t: 'mashina', k })) { almash(); toast(`${CARS[k].name} sizniki!`); salon(); } }, boya(c) { if (xarid({ t: 'boya', c: +c })) { setCar(); toast('Mashina bo‘yaldi'); } }, chaqir() { if (mode.in || mode.trip || mode.yol) return toast('Hozir kerak emas'); if (xarid({ t: 'chaqir' })) { mashinaChaqir(); close(); toast(`Mashina yetib keldi: ${fmt(TOW)} so‘m`); } } });
export const yoqilgi = () => { if (!mode.in) return toast('Mashinada keling'); const r = bajar({ t: 'yoq' }); if (!r.er) toast(`${round(r.l)} litr quyildi: ${fmt(r.n)} so‘m`); };

// ---------- joylar va avtobus ----------
/** Kalit bo'yicha joy: PLACES, '#n' - n-do'kon, '@n' - n-bekat, '~x,z' - xaritadagi nuqta */
export const joyi = k => { if (k[0] === '#') { const s = SHOPS[+k.slice(1)]; return s && { x: s.x, z: s.z, name: dokonNomi(+k.slice(1)) }; } if (k[0] === '@') { const b = BEKAT[+k.slice(1)]; return b && { x: b.x, z: b.z, name: b.n, uzoq: b.uzoq }; } if (k[0] === '~') { const [x, z] = k.slice(1).split(',').map(Number); return { x, z, name: 'Belgilangan joy' }; } return PLACES[k]; };
export function avtobus(k) {
  const p = joyi(k); if (!p) return; if (mode.trip) return toast('Avval uyga qayting'); if (G.J) return toast('Avval ishni tugating'); if (mode.in && abs(car.v) > 4) return toast('Avval to‘xtang'); if (mode.yol) G.net.tush(); close();
  fade(`Avtobus: ${p.name}`, () => { if (mode.in) { mode.in = false; car.v = 0; car.g = 'P'; } bajar({ t: 'avtobus', uzoq: p.x < -800 || P.x < -800 }); G.camP = .3; kochir(p.x, p.z, P.r); G.nav = null; hud(); saqla(); });
}
export const bekat = () => open('Avtobus bekati', `<p>Shahar ichida ${fmt(BUS)} so‘m, Xivaga ${fmt(BUS_XIVA)} so‘m. Avtobus darrov olib boradi.</p>` + BEKAT.map((b, i) => [b, i, dist(b, P)]).filter(b => b[2] > 40).sort((a, b) => a[2] - b[2]).map(([b, i, d]) => row(b.n, d > 1000 ? `${(d / 1000).toFixed(1).replace('.', ',')} km` : `${round(d / 10) * 10} m`, bt('bus', short(b.uzoq || P.x < -800 ? BUS_XIVA : BUS), '@' + i))).join(''));
Object.assign(tugma, { bekat, go(k) { const p = joyi(k); if (!p) return; G.nav = p; close(); toast(`Yo‘l ko‘rsatildi: ${p.name}`); } });

// ---------- chipta va albom ----------
export const chiptalar = from => (safarYuk().catch(() => {}), open(from === 'vokzal' ? 'Poyezd chiptalari' : 'Samolyot chiptalari', `<p>Sizda ${fmt(S.money)} so‘m bor. Borgan joyingizda 3 ta rasm oling: albomga tushadi, daromad ham keltiradi.</p>` + Object.entries(TRIPS).filter(([, t]) => t.from === from).map(([k, t]) => row(t.name, t.place + (S.trips[k] ? '. Bo‘lgansiz' : ''), bt('chipta', short(t.price), k))).join('')));
// Avtosalon ko'rgazmasi: supalarda haqiqiy mashinalar turadi. Yaqinlashganda yuklanadi, uzoqlashganda olinadi
const VIT = ['shohona', 'qoplon', 'sulton', 'amu', 'ipak', 'malika', 'jayhun'], vit = new Map; let vitT = 0;
export function vitrinaQadam(dt) {
  if ((vitT -= dt) > 0) return; vitT = .5; const L = new Map; if (!mode.sahna && dist(P, PLACES.salon) < 130) for (const n of G.muhit.olam.nuqtalar(P, 130, ['mashina'])) L.set(`${round(n.x)},${round(n.z)}`, n);
  for (const [k, n] of L) { if (vit.has(k)) continue; const tash = abs(n.z + 15.4) < 1.5, id = VIT[tash ? 3 + clamp(round((n.x - 154) / 17.4), 0, 3) : 1 + clamp(round((n.x - 180) / 8.65), -1, 1)], c = CARS[id], m = carMesh(id), h = tash ? -.5 : .55, s = Math.sin(h), q = Math.cos(h); m.position.set(n.x, n.y, n.z); m.rotation.y = h; scene.add(m); vit.set(k, m); G.muhit.olam.tos.qosh('vit' + k, [-1, 0, 1].map(e => { const a = e * (c.L - c.W) / 2, w = c.W * .47; return [n.x + s * a - w, n.x + s * a + w, n.z + q * a - w, n.z + q * a + w, n.y, n.y + 1.4]; })); }
  for (const [k, m] of vit) if (!L.has(k)) { scene.remove(m); m.userData.yoq = true; vit.delete(k); G.muhit.olam.tos.ol('vit' + k); }
}

const RK = 'urganch-rasm', rasmlar = once(() => JSON.parse(localStorage.getItem(RK))) || {};
/** Sayohat suratlari telefonda saqlanadi (onlaynda server nusxasi ham bor) */
export const suratlar = rasmlar, suratQoy = (k, d) => { rasmlar[k] = d; once(() => localStorage.setItem(RK, JSON.stringify(rasmlar))); };
export const albom = () => open('Sayohat albomi', `<p>${Object.keys(S.trips).length} / 7 joy ko‘rildi.</p><div class="pics">${Object.entries(TRIPS).map(([k, t]) => `<figure>${/^data:image\/jpeg;base64,[\w+/=]+$/.test(rasmlar[k] || '') ? `<img alt="${t.name}" src="${rasmlar[k]}">` : `<div>${S.trips[k] ? 'Rasmsiz' : 'Hali borilmagan'}</div>`}<figcaption>${t.name}, ${t.place}</figcaption></figure>`).join('')}</div>`);
Object.assign(tugma, { albom });
void esc;
