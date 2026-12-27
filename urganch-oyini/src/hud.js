// Ekran chetidagi ko'rsatkichlar va maqsad qatori
import { $, S, G, P, mode, car, floor, round, min, max, dist } from './umumiy.js';
import { CARS, GOODS, MATS, SHOP, SHOPT, SELLER_PRICE, TRIPS, UYLAR, PLACES, fmt, short } from './data.js';
import { daraja, qutilar, uyda } from './qoida.js';
import { ishYozuvi } from './ishlar.js';
import { mh, yoqHol, dokonlari, dokBilan } from './qoida15.js';
import { yoqAlmash } from './ustaxona.js';
const HARF = { b: 'B', p: 'P', m: 'M', e: 'E' }; $('yoqT').onclick = () => yoqAlmash();
const goodsN = () => { let n = 0; for (const k in S.trunk) if (GOODS[k]) n += S.trunk[k]; return n; };
/** Keyingi qadam: [matn, joy] */
export function maqsad() {
  const s = S.shop, u = S.uy, q = u.quril, n = Object.keys(S.trips).length; if (!S.stats.jobs) return ['Bozorda hammollik qilib pul ishlang', 'bozor']; if (S.food < 25) return ['Ovqatlanib oling', S.fridge ? 'uy' : 'oshxona']; if (S.en < 18) return ['Uyda uxlab oling', 'uy'];
  if (!s.lvl) return S.money < SHOP[0].price ? [`Do‘kon uchun ${short(SHOP[0].price)} yig‘ing`, null] : ['Do‘kon sotib oling', 'dokon']; if (goodsN()) return ['Yukxonadagi molni do‘konga olib boring', 'dokon']; const D = dokonlari(S), t = D.find(h => qutilar(dokBilan(S, h)) < 1); if (t) return [D.length > 1 ? `Mol tugadi: ${SHOPT[t.tur].toLowerCase()}. Ulgurji ombordan oling` : 'Do‘konda mol tugadi. Ulgurji ombordan oling', 'ulgurji']; if (D.some(h => !h.seller) && S.money >= SELLER_PRICE) return ['Sotuvchi yollang: savdo sizsiz ham boradi', 'dokon'];
  if (Object.keys(S.trunk).some(k => MATS[k])) return ['Qurilish materialini uyingizga olib boring', 'uy'];
  if (q && !q.until) { const st = UYLAR[q.t].bosq[q.b], y = Object.entries(st.need).filter(([k, n]) => (u.mats[k] || 0) < n); return y.length ? [`${st.name} uchun kerak: ` + y.map(([k, n]) => `${MATS[k].name.toLowerCase()} ${n - (u.mats[k] || 0)}`).join(', '), 'qurilish'] : [`${st.name}: material tayyor. Ustalarni boshlang`, 'uy']; }
  if (!q && u.tur < 2) { const y = UYLAR[u.tur + 1]; if (S.money >= y.ruxsat * 1.5) return [`${y.name} qurish vaqti keldi`, 'uy']; if (!u.tur) return [`Yangi uy uchun ${short(y.ruxsat * 1.5)} so‘m yig‘ing`, null]; } if (!q && !uyda(S, 'karavot')) return ['Uyingizni jihozlang', 'uy'];
  if (n < 7) { const [k, t] = Object.entries(TRIPS).find(([k]) => !S.trips[k]); return S.money < t.price ? [`${t.name} safari uchun ${short(t.price)} so‘m yig‘ing`, null] : [`${t.name} sizni kutmoqda. Chipta oling`, t.from]; } return ['Hamma joyni ko‘rdingiz. Biznesni kattalashtiring', 'dokon'];
}
// Maqsad yozuvi: yangisi 5 soniya ko'rinib, kichkina tugmaga yig'iladi; bosilsa ochiladi. Ish paytida bir qator bo'lib turadi
let mqT, mqK = ''; export const maqsadOch = o => { $('task').classList.toggle('mini', !o); clearTimeout(mqT); if (o) mqT = setTimeout(() => $('task').classList.add('mini'), 5000); };
export function hud() {
  if (!G.net) return; $('fd').style.width = S.food + '%'; $('en').style.width = S.en + '%'; $('needs').classList.toggle('low', S.food < 20 || S.en < 15);
  $('money').textContent = fmt(S.money); const l = daraja(S), a = (l - 1) ** 2 * 40, b = l * l * 40; $('lvl').textContent = l; $('xp').style.width = (S.xp - a) / (b - a) * 100 + '%'; const tb = $('tbtn'); let c = 'Maqsad', t, btn = '';
  if (mode.trip) { c = mode.trip.name; t = mode.trip.shot.length < 3 ? `Suratga tushing: ${mode.trip.shot.length} / 3` : 'Rasmlar tayyor. Esdalik oling yoki uyga qayting'; btn = 'Uyga qaytish'; }
  else if (G.J) [c, t, btn] = ishYozuvi();
  else { const g = maqsad(); t = g[0]; if (g[1] && G.nav !== PLACES[g[1]]) btn = 'Yo‘l'; else if (!g[1]) btn = 'Ish topish'; }
  const ish = !!(G.J || mode.trip); $('task').classList.toggle('ish', ish); $('toast').classList.toggle('yon', ish); if (ish) { mqK = 'ish'; clearTimeout(mqT); $('task').classList.remove('mini'); } else if (mqK !== t && G.playing) { mqK = t; maqsadOch(true); } $('tcap').textContent = c; $('ttext').textContent = t; tb.hidden = !btn; tb.textContent = btn; $('task').hidden = !!G.joy;
}
/** Tez o'zgaradigan ko'rsatkichlar: soat, tezlik, vites */
export function hudTez() {
  const h = floor(S.hour); $('clock').textContent = `${String(h).padStart(2, '0')}:${String(floor((S.hour - h) * 6) * 10).padStart(2, '0')}`; const D = mode.in; $('hud').classList.toggle('drive', D); $('hud').classList.toggle('yol', !!mode.yol); $('dash').hidden = !D;
  if (D) { $('spd').textContent = round(Math.abs(car.v) * 3.6); const q = yoqHol(S), y = $('yoqT'); $('fuel').style.width = min(100, max(0, q.q / q.T * 100)) + '%'; if (y.dataset.t !== q.t) { y.dataset.t = q.t; y.textContent = HARF[q.t]; } y.disabled = !mh(S).g; $('dash').classList.toggle('kam', q.q < q.T * .12); $('qol').classList.toggle('on', !!car.qol); $('vit').textContent = car.g === 'D' ? 'D' + (car.vit || 1) : car.g; }
}
void P; void dist;
