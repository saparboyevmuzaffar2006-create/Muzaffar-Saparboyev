// O'yin qoidalari: ish haqi, savdo, uy, do'kon, sayohat. Bitta kod telefonda ham, serverda ham ishlaydi:
// telefon darrov natijani ko'rsatadi, server esa har bir amalni o'zi qayta hisoblab, hisobni saqlaydi.
import { CARS, COLORS, PAINT_PRICE, FUEL_PRICE, GOODS, SHOP, SHOPT, SHOPT_PRICE, SELLER_PRICE, SHOPS, TRIPS, MATS, UYLAR, DARVOZA, BOG, FOOD, CLOTHES, BUS, BUS_XIVA, TOW, STAGES, LAND_PRICE, fmt } from './data.js';
import { JIHOZ, UYT, POLX, DEVX, DICH, JAVON, DOKJ_MAX, bezYoz } from './narx.js';
import { HOVLILAR, HOV, UYJOY } from './dunyo.js';
import { AMAL15, DOK_AMAL, yangi15, tozala15, boylik15, holat15, sanoq, yukJoy, dokonlari, dokNarx, turBor, olNarx, rangOchiq } from './qoida15.js';
import { RANG15 } from './data15.js';
const { floor, sqrt, min, max, round, abs, PI } = Math;
export const VER = 2, JIHOZ_MAX = 60;
const bor = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), son = (v, a, b, d = a) => typeof v === 'number' && Number.isFinite(v) ? max(a, min(b, v)) : d, butun = (v, a, b, d) => floor(son(v, a, b, d));

/** Shahar soati (onlaynda hammada bir xil): haqiqiy vaqtdan hisoblanadi, bir o'yin kuni taxminan 11 daqiqa */
export const shaharSoati = ms => max(0, (ms - 1798000000000 + 864e5 * 30) / 1000 * .035);

// ---------- daraja va ish haqi ----------
export const daraja = s => floor(sqrt(s.xp / 40)) + 1, ustama = s => 1 + (daraja(s) - 1) * .08;
const haq = (s, kiyim) => ustama(s) * (kiyim && s.outfit === kiyim ? (kiyim === 'p_usta' ? 1.15 : 1.1) : 1), ming = n => round(n) * 1000;
export const HAQ = {
  quti: s => ming(25 * haq(s, 'p_usta')), qutiOxir: s => ming(40 * haq(s, 'p_usta')), qovun: s => ming(20 * haq(s, 'p_usta')), yuvish: s => ming(70 * haq(s)),
  kuryer: (s, m, kech) => ming(round((70 + m * .32) / 5) * 5 * haq(s, 'p_sport') * (kech ? .5 : 1)),
};

// ---------- hisob-kitob yordamchilari ----------
export const yukSoni = s => { let n = 0; for (const k in s.trunk) n += s.trunk[k]; return n; };
export const qutilar = s => { let n = 0; for (const k in s.shop.stock) n += s.shop.stock[k] / GOODS[k].box; return n; };
export const narx = (s, k) => s.shop.price[k] ?? 1;
/** Uyda (yoki hovlida) shu jihoz qo'yilganmi */
export const uyda = (s, k) => s.uy.jih.some(j => j[0] === k), hovlida = (s, k) => s.uy.bog.includes(k);
/** Xaridor olish ehtimoli: narx, mol turi va do'kon turi */
export const ehtimol = (s, k) => max(.02, min(.98, (1.75 - narx(s, k) * .85) * (GOODS[k].tal ?? 1)));
/** Xaridor necha soniyada bir keladi (o'rtacha) */
export const oraliq = s => SHOP[s.shop.lvl - 1].rate * (s.outfit === 'p_kastyum' ? .75 : 1) * (Object.keys(s.shop.stock).some(k => GOODS[k].tur === s.shop.tur && s.shop.stock[k] >= 1) ? .78 : 1);
/** Bitta xaridor: nima va nechta olishi. O'z turidagi va javonga alohida qo'yilgan mol ko'proq olinadi. Tasodifiy, natijasi 'sot' amaliga beriladi */
export function xaridor(s, rnd = Math.random) { if (s.shop.rux) return null; const K = Object.keys(s.shop.stock).filter(k => s.shop.stock[k] >= 1); if (!K.length) return null; const V = K.map(k => (GOODS[k].tur === s.shop.tur ? 2.2 : 1) * (s.shop.jav.includes(k) ? 1.8 : 1)); let v = rnd() * V.reduce((a, b) => a + b, 0), i = 0; while (i < K.length - 1 && (v -= V[i]) > 0) i++; const k = K[i]; if (rnd() > ehtimol(s, k)) return null; return { t: 'sot', k, n: min(s.shop.stock[k], GOODS[k].bir ? 1 : 1 + floor(rnd() * 3)) }; }
const jurnal = (s, kir, chiq, dona = 0) => { const h = s.shop, L = h.kun, b = L.at(-1); if (b && b[0] === s.day) { b[1] += kir; b[2] += chiq; b[3] += dona; } else { L.push([s.day, kir, chiq, dona]); if (L.length > 7) L.shift(); } h.kir += kir; h.chiq += chiq; };
const topdi = (s, n) => { s.money += n; s.stats.earned += n; s.xp += n / 6000; return n; };
/** Narxi son bo'lmasa (soxta so'rov) hech narsa bo'lmaydi: pul hech qachon buzilmaydi */
const pul = (s, n, f) => !(n >= 0) ? 'Xato so‘rov' : s.money < n ? `Pul yetmaydi: yana ${fmt(n - s.money)} so‘m kerak` : (s.money -= n, f());
const TEZ = 'Juda tez: server bu amalni qabul qilmadi';
/** Tezlik cheklovi (faqat serverda, c.lim bilan): bitta birlik uchun kamida sek soniya; 30 daqiqalik zaxira yig'iladi */
const lim = (c, k, n, sek) => { if (!c.lim) return true; const S = 1800 / sek, l = c.lim[k] || [S * .2, c.hozir], v = min(S, l[0] + (c.hozir - l[1]) / 1000 / sek); if (v < n) return false; c.lim[k] = [round((v - n) * 1000) / 1000, c.hozir]; return true; };
const hisobla = (o, k, n) => { if ((o[k] = (o[k] || 0) + n) <= 0) delete o[k]; };
const jadid = (x, a, b) => { x = son(x, a, b, NaN); return Number.isNaN(x) ? null : round(x * 100) / 100; };

// ---------- jihozning odatiy joyi (hovli markazidan) ----------
export const odatiy = (t, k) => { const [x, z, r, q] = UYT[t].j[k], [ux, uz] = UYJOY[t]; return [k, round((ux + x) * 100) / 100, round((uz + z) * 100) / 100, round(r * 100) / 100, q]; };
const omborga = s => { for (const j of s.uy.jih) hisobla(s.uy.ombor, j[0], 1); s.uy.jih = []; };
/** Ro'yxatdagi i-jihoz. Raqam butun son bo'lishi shart */
const bitta = (L, i) => Number.isInteger(i) && L[i] || null;
/** Do'kondagi jihozlar omborga qaytadi: tur yoki daraja o'zgarsa, ichining tuzilishi boshqa bo'ladi */
const dokOmborga = s => { const n = s.shop.jih.length; for (const j of s.shop.jih) hisobla(s.uy.ombor, j[0], 1); s.shop.jih = []; return { qaytdi: n }; };

// ---------- amallar. (s - hisob, a - amal, c: { soat, online, lim, hozir }). Xato bo'lsa matn, bo'lmasa ma'lumot qaytaradi ----------
const A = {
  // ishlar
  quti(s, a, c) { if (!lim(c, 'quti', 1, 6)) return TEZ; const n = topdi(s, HAQ.quti(s)); let m = 0; s.stats.quti = (s.stats.quti || 0) + 1; sanoq(s, 'quti'); if (s.stats.quti % 6 === 0) { s.stats.jobs++; m = topdi(s, HAQ.qutiOxir(s)); } return { n, m }; },
  qovun(s, a, c) { const n = butun(a.n, 0, 6); if (!n) return 'Qovun yo‘q'; if (!lim(c, 'qovun', n, 2)) return TEZ; s.stats.jobs++; sanoq(s, 'qovun', n); return { n: topdi(s, n * HAQ.qovun(s)) }; },
  kuryer(s, a, c) { const m = butun(a.m, 0, 1700); if (!lim(c, 'kuryer', 4 + m / 24, 1)) return TEZ; s.stats.jobs++; sanoq(s, 'kur'); return { n: topdi(s, HAQ.kuryer(s, m, !!a.kech)) }; },
  yuv(s, a, c) { if (!lim(c, 'yuv', 1, 8)) return TEZ; s.stats.jobs++; sanoq(s, 'yuv'); return { n: topdi(s, HAQ.yuvish(s)) }; },
  // do'kon
  dok(s, a, c) { if (c.online) return 'Do‘kon serverdan olinadi'; return dokOl(s, a.no, a.tur); },
  dtur(s, a, c) { if (!s.shop.lvl) return 'Do‘kon yo‘q'; if (!bor(SHOPT, a.k) || a.k === s.shop.tur) return 'Tanlangan'; if (turBor(c.bosh || s, a.k)) return 'Bu turdagi do‘koningiz bor'; return pul(s, SHOPT_PRICE, () => { s.shop.tur = a.k; s.shop.jav = []; jurnal(s, 0, SHOPT_PRICE); return dokOmborga(s); }); },
  dkatta(s) { const x = SHOP[s.shop.lvl]; if (!s.shop.lvl || !x) return 'Eng katta daraja'; return pul(s, x.price, () => { s.shop.lvl++; jurnal(s, 0, x.price); return dokOmborga(s); }); },
  sotuvchi(s) { if (!s.shop.lvl || s.shop.seller) return 'Sotuvchi bor'; return pul(s, SELLER_PRICE, () => { s.shop.seller = true; jurnal(s, 0, SELLER_PRICE); }); },
  narx(s, a) { if (!bor(GOODS, a.k)) return 'Mol yo‘q'; s.shop.price[a.k] = son(a.v, .7, 1.6, 1); },
  /** d: bugungi ulgurji narxda (1.5 dan) */
  mol(s, a, c) { const n = butun(a.n, 0, 60), g = bor(GOODS, a.k) && GOODS[a.k]; if (!g || !g.cost || !n) return 'Mol yo‘q'; if (yukSoni(s) + n > yukJoy(s)) return 'Yukxonada joy yo‘q'; const p = (a.d ? olNarx(s, a.k, floor(c.soat / 24)) : g.cost * g.box) * n; return pul(s, p, () => { hisobla(s.trunk, a.k, n); jurnal(s, 0, p); }); },
  /** k: faqat shu mol, m: faqat shu do'kon turidagi mollar */
  tushir(s, a) { if (!s.shop.lvl) return 'Do‘kon yo‘q'; let n = 0; const cap = SHOP[s.shop.lvl - 1].cap; for (const k of Object.keys(s.trunk)) if (GOODS[k] && (a.k === undefined || a.k === k) && (!a.m || GOODS[k].tur === s.shop.tur)) while (s.trunk[k] > 0 && qutilar(s) + 1 <= cap + .01) { hisobla(s.shop.stock, k, GOODS[k].box); hisobla(s.trunk, k, -1); n++; if (!s.trunk[k]) break; } return n ? { n } : 'Do‘konda joy qolmadi'; },
  sot(s, a, c) { if (s.shop.rux) return 'Do‘kon yopiq'; const n = butun(a.n, 0, 3), g = bor(GOODS, a.k) && GOODS[a.k]; if (!s.shop.lvl || !g || !n || !(s.shop.stock[a.k] >= n) || g.bir && n > 1) return 'Mol yo‘q'; if (!lim(c, 'sot' + (c.bosh ? s.shop.no : ''), 1 / ehtimol(s, a.k), oraliq(s) * .5)) return TEZ; hisobla(s.shop.stock, a.k, -n); const p = round(n * g.sell * narx(s, a.k) / 100) * 100; s.shop.till += p; s.stats.sold += n; s.stats.earned += p; sanoq(s, 'sot', n); jurnal(s, p, 0, n); return { n: p }; },
  /** Javonga qaysi mol qo'yiladi ('' - aralash) */
  javon(s, a) { const L = JAVON[s.shop.tur], i = a.i; if (!s.shop.lvl || !Number.isInteger(i) || !L[i]) return 'Bunday javon yo‘q'; if (a.k !== '' && !(bor(GOODS, a.k) && (!L[i][1] || L[i][1].includes(a.k)))) return 'Bu mol bu javonga qo‘yilmaydi'; s.shop.jav = L.map((_, q) => q === i ? a.k : s.shop.jav[q] || ''); },
  /** Do'konga kim kira oladi: 0 hamma (xaridorlar ham), 1 do'stlar, 2 hech kim */
  dkirish(s, a) { if (!s.shop.lvl || ![0, 1, 2].includes(a.v)) return 'Xato'; s.shop.rux = a.v; },
  dbez(s, a) { if (!s.shop.lvl) return 'Do‘kon yo‘q'; const [k, L] = a.p !== undefined ? ['pol', POLX] : ['dev', DEVX], v = a.p ?? a.d, b = Number.isInteger(v) && L[v]; if (!b) return 'Bunday bezak yo‘q'; if (s.shop[k] === v) return 'Hozir shu turibdi'; return pul(s, b.price, () => { s.shop[k] = v; if (b.price) jurnal(s, 0, b.price); }); },
  dqoy(s, a) { if (!s.shop.lvl) return 'Do‘kon yo‘q'; if (!(s.uy.ombor[a.k] > 0)) return 'Omborda yo‘q'; if (s.shop.jih.length >= DOKJ_MAX) return 'Do‘konda joy qolmadi'; const j = dokJoy(a, s.shop.lvl); if (!j) return 'Joyi noto‘g‘ri'; hisobla(s.uy.ombor, a.k, -1); s.shop.jih.push(j); return { i: s.shop.jih.length - 1 }; },
  dsur(s, a) { const o = bitta(s.shop.jih, a.i), j = o && dokJoy({ ...a, k: o[0] }, s.shop.lvl); if (!j) return 'Joyi noto‘g‘ri'; s.shop.jih[a.i] = j; },
  dyig(s, a) { const o = bitta(s.shop.jih, a.i); if (!o) return 'Jihoz yo‘q'; s.shop.jih.splice(a.i, 1); hisobla(s.uy.ombor, o[0], 1); return { k: o[0] }; },
  kassa(s) { const n = s.shop.till; if (!n) return 'Kassa bo‘sh'; s.shop.till = 0; s.money += n; s.xp += n / 9000; sanoq(s, 'kassa'); return { n }; },
  // mashina
  mashina(s, a) { if (!bor(CARS, a.k) || s.cars.includes(a.k)) return 'Bu mashina bor'; if (yukSoni(s) > yukJoy(s, a.k)) return 'Yukxonadagi mol sig‘maydi. Avval do‘konga tushiring'; return pul(s, CARS[a.k].price, () => { s.cars.push(a.k); s.car = a.k; s.fuel[a.k] ??= CARS[a.k].tank; }); },
  tanla(s, a) { if (!s.cars.includes(a.k)) return 'Bunday mashinangiz yo‘q'; if (yukSoni(s) > yukJoy(s, a.k)) return 'Yukxonadagi mol sig‘maydi. Avval do‘konga tushiring'; s.car = a.k; s.fuel[a.k] ??= CARS[a.k].tank; },
  boya(s, a) { if (!COLORS.includes(a.c) && !rangOchiq(s, a.c, daraja)) return 'Rang yo‘q'; return pul(s, PAINT_PRICE, () => { s.colors[s.car] = a.c; }); },
  chaqir(s) { return pul(s, TOW, () => { }); },
  avtobus(s, a) { const p = min(s.money, a.uzoq ? BUS_XIVA : BUS); s.money -= p; return { n: p }; },
  // ovqat, dam olish
  ye(s, a) { const f = bor(FOOD, a.k) && FOOD[a.k]; if (!f) return 'Bunday taom yo‘q'; if (s.food > 96 && f.food > 10) return 'Qorningiz to‘q'; return pul(s, f.price, () => ovqat(s, f.food, f.en)); },
  bozorlik(s) { if (s.fridge > 90) return 'Uyda joy qolmadi'; return pul(s, 42000, () => { s.fridge += 3; }); },
  tamaddi(s) { return pul(s, 8000, () => ovqat(s, 18, 2)); },
  vitamin(s) { if (s.en > 96) return 'Kuchingiz to‘la'; return pul(s, 25000, () => ovqat(s, 0, 32)); },
  pishir(s) { if (!s.fridge) return 'Mahsulot yo‘q'; s.fridge--; const n = 45 + (uyda(s, 'plita') ? 25 : 0) + (uyda(s, 'stol') || uyda(s, 'xontaxta') ? 10 : 0) + (hovlida(s, 'tandir') ? 8 : 0); ovqat(s, n, 6); return { n }; },
  dam(s, a, c) { if (c.online && s.en > 80) return 'Hozir charchamagansiz'; if (!c.online) s.hour = min(23.9, s.hour + 2); ovqat(s, -4, 30); },
  uxla(s, a, c) { if (c.online && s.en > 75) return 'Uyqungiz kelmayapti. Kuch kamayganda uxlang'; if (!lim(c, 'uxla', 1, 90)) return TEZ; if (!c.online) { s.day++; s.hour = 8; } s.en = uyda(s, 'karavot') ? 100 : 80; s.food = max(8, s.food - 22); s.xp += min(20, s.uy.jih.length) * 3; },
  yiqil(s, a, c) { const n = min(s.money, 30000); s.money -= n; s.food = 45; s.en = 60; if (!c.online) { s.day++; s.hour = 9; } return { n }; },
  // kiyim
  kiyim(s, a) { if (!bor(CLOTHES, a.k) || s.clothes.includes(a.k)) return 'Bu kiyim bor'; return pul(s, CLOTHES[a.k].price, () => { s.clothes.push(a.k); s.outfit = a.k; }); },
  kiy(s, a) { if (!s.clothes.includes(a.k)) return 'Bunday kiyimingiz yo‘q'; s.outfit = a.k; },
  // uy
  mat(s, a) { const n = butun(a.n, 0, 60); if (!bor(MATS, a.k) || !n) return 'Material yo‘q'; if (yukSoni(s) + n > yukJoy(s)) return 'Yukxonada joy yo‘q'; return pul(s, MATS[a.k].cost * n, () => hisobla(s.trunk, a.k, n)); },
  matber(s) { let n = 0; for (const k of Object.keys(s.trunk)) if (MATS[k]) { n += s.trunk[k]; hisobla(s.uy.mats, k, s.trunk[k]); delete s.trunk[k]; } return n ? { n } : 'Yukxonada material yo‘q'; },
  ruxsat(s, a) { const u = bitta(UYLAR, a.uy); if (!u?.bosq || s.uy.quril || a.uy <= s.uy.tur) return 'Bu uyni hozir qurib bo‘lmaydi'; return pul(s, u.ruxsat, () => { omborga(s); s.uy.bez = {}; s.uy.quril = { t: a.uy, b: 0, until: 0 }; }); },
  qur(s, a, c) { const q = s.uy.quril; if (!q || q.until) return 'Ustalar band'; const st = UYLAR[q.t].bosq[q.b]; for (const k in st.need) if ((s.uy.mats[k] || 0) < st.need[k]) return `${MATS[k].name} yetmaydi`; return pul(s, st.pay, () => { for (const k in st.need) hisobla(s.uy.mats, k, -st.need[k]); q.until = c.soat + st.h; }); },
  qurildi(s, a, c) { const q = s.uy.quril; if (!q?.until || c.soat < q.until - .2) return 'Hali tayyor emas'; q.until = 0; q.b++; s.xp += 40; if (q.b < UYLAR[q.t].bosq.length) return { b: q.b }; s.uy.tur = q.t; s.uy.quril = null; return { tayyor: 1 }; },
  darvoza(s, a) { if (!bitta(DARVOZA, a.n) || s.uy.dar === a.n) return 'Shu darvoza turibdi'; return pul(s, DARVOZA[a.n].price, () => { s.uy.dar = a.n; }); },
  hovli(s, a) { if (!bor(BOG, a.k) || s.uy.bog.includes(a.k)) return 'Hovlingizda bor'; return pul(s, BOG[a.k].price, () => { s.uy.bog.push(a.k); s.xp += 20; }); },
  jihoz(s, a) { const f = bor(JIHOZ, a.k) && JIHOZ[a.k]; if (!f) return 'Bunday jihoz yo‘q'; let n = s.uy.jih.length; for (const k in s.uy.ombor) n += s.uy.ombor[k]; if (n >= JIHOZ_MAX) return 'Uyda joy qolmadi'; return pul(s, f.price, () => { hisobla(s.uy.ombor, a.k, 1); s.xp += 20; }); },
  qoy(s, a) { if (!(s.uy.ombor[a.k] > 0) || s.uy.quril) return 'Omborda yo‘q'; const j = jihJoy(a); if (!j) return 'Joyi noto‘g‘ri'; hisobla(s.uy.ombor, a.k, -1); s.uy.jih.push(j); return { i: s.uy.jih.length - 1 }; },
  sur(s, a) { const o = bitta(s.uy.jih, a.i), j = o && jihJoy({ ...a, k: o[0] }); if (!j) return 'Joyi noto‘g‘ri'; s.uy.jih[a.i] = j; },
  yig(s, a) { const o = bitta(s.uy.jih, a.i); if (!o) return 'Jihoz yo‘q'; s.uy.jih.splice(a.i, 1); hisobla(s.uy.ombor, o[0], 1); return { k: o[0] }; },
  kirish(s, a) { if (![0, 1, 2].includes(a.v)) return 'Xato'; s.uy.kir = a.v; },
  /** Xona bezagi: x - xona raqami (-1 butun uy), p - pol yoki d - devor. Narxi har bir o'zgaradigan xona uchun */
  ubez(s, a) { const u = s.uy, X = UYT[u.tur].x, i = a.p !== undefined ? 0 : 1, v = a.p ?? a.d, b = Number.isInteger(v) && (i ? DEVX : POLX)[v]; if (u.quril) return 'Uy qurilyapti'; if (!b) return 'Bunday bezak yo‘q'; if (a.x !== -1 && !bitta(X, a.x)) return 'Bunday xona yo‘q'; const L = (a.x === -1 ? X.map((_, k) => k) : [a.x]).filter(k => (u.bez[k]?.[i] || 0) !== v); if (!L.length) return 'Hozir shu turibdi'; return pul(s, b.price * L.length, () => { for (const k of L) { const q = u.bez[k] || [0, 0]; q[i] = v; if (q[0] || q[1]) u.bez[k] = q; else delete u.bez[k]; } return { n: L.length }; }); },
  // odamlar: blok (xabari ham, ovozi ham, o'zi ham ko'rinmaydi) va faqat ovozini o'chirish
  blok(s, a) { return royxatga(s, 'hid', a); },
  jim(s, a) { return royxatga(s, 'jim', a); },
  // sayohat
  chipta(s, a) { if (!bor(TRIPS, a.k) || s.safar) return 'Avval bu safarni tugating'; return pul(s, TRIPS[a.k].price, () => { s.safar = { k: a.k, r: 0, e: 0 }; }); },
  esdalik(s) { const f = s.safar; if (!f || f.e >= 4) return 'Boshqa olib bo‘lmaydi'; return pul(s, TRIPS[f.k].souv * 5, () => { f.e++; hisobla(s.shop.stock, 'esdalik', 5); }); },
  rasm(s) { const f = s.safar; if (!f || f.r) return 'Rasmlar sotilgan'; const y = !s.trips[f.k]; f.r = 1; s.trips[f.k] = (s.trips[f.k] || 0) + 1; s.xp += y ? 40 : 10; return { yangi: y, n: topdi(s, round(TRIPS[f.k].price * (y ? .3 : .12) / 1000) * 1000) }; },
  qayt(s, a, c) { if (!s.safar) return 'Safarda emassiz'; s.safar = null; if (!c.online) { s.day++; s.hour = 9; } },
  // to'qlik, kuch, yoqilg'i va joylashuv: faqat kamayishi mumkin
  holat(s, a, c) { holat15(s, a, c, lim); if (Array.isArray(a.p)) s.pos = joyi(a.p) || s.pos; if (typeof a.f === 'number') s.food = son(a.f, 0, s.food, s.food); if (typeof a.e === 'number') s.en = son(a.e, 0, s.en, s.en); if (typeof a.y === 'number') s.fuel[s.car] = son(a.y, 0, s.fuel[s.car] ?? 0, s.fuel[s.car] ?? 0); if (a.z && typeof a.z === 'object') s.soz = sozla(a.z); },
};
Object.assign(A, AMAL15({ pul, topdi, lim, TEZ, hisobla, jurnal, ustama, daraja, qutilar }));
const royxatga = (s, k, a) => { if (typeof a.p !== 'string' || !a.p || a.p.length > 11) return 'Xato'; const L = s[k].filter(p => p !== a.p); if (a.v) { if (L.length >= 200) L.shift(); L.push(a.p); } s[k] = L; };
const ovqat = (s, f, e) => { s.food = max(0, min(100, s.food + f)); s.en = max(0, min(100, s.en + e)); };
const jihJoy = a => { const x = jadid(a.x, -HOV.w / 2, HOV.w / 2), z = jadid(a.z, -HOV.d / 2, HOV.d / 2), r = jadid(a.r, -7, 7), f = [-1, 0, 1].includes(a.f) ? a.f : null; return bor(JIHOZ, a.k) && x !== null && z !== null && r !== null && f !== null ? [a.k, x, z, r, f] : null; };
/** Do'kon ichidagi joy: bino markazidan */
const dokJoy = (a, l) => { const D = DICH[l], x = D ? jadid(a.x, -D.w / 2, D.w / 2) : null, z = D ? jadid(a.z, D.z - D.d / 2, D.z + D.d / 2) : null, r = jadid(a.r, -7, 7); return bor(JIHOZ, a.k) && !JIHOZ[a.k].uy && x !== null && z !== null && r !== null ? [a.k, x, z, r] : null; };
const joyi = p => Array.isArray(p) && p.length >= 5 && p.slice(0, 6).every(Number.isFinite) ? [p[0], p[1], p[2], p[3], p[4], p[5] ?? .15].map((v, i) => i === 4 ? round(son(v, -100, 100) * 100) / 100 : round(son(v, -4000, 4000) * 100) / 100) : null;
const sozla = z => { const r = {}; for (const k of Object.keys(z).slice(0, 24)) if (/^[a-z]{1,10}$/.test(k)) { const v = z[k]; if (typeof v === 'number' && Number.isFinite(v)) r[k] = round(v * 100) / 100; else if (typeof v === 'boolean') r[k] = v ? 1 : 0; } return r; };
/** Do'kon sotib olish: serverda jadval bilan birga chaqiriladi */
export function dokOl(s, no, tur) {
  tur = bor(SHOPT, tur) ? tur : 'oziq'; if (!Number.isInteger(no) || !SHOPS[no] || dokonlari(s).some(h => h.no === no)) return 'Bunday do‘kon yo‘q'; if (turBor(s, tur)) return 'Bu turdagi do‘koningiz bor. Har turdan bittadan ochiladi'; const n = dokNarx(s, tur);
  return pul(s, n, () => { const h = yangiDok(no, tur), K = Object.keys(GOODS).filter(k => GOODS[k].tur === tur); for (const k of K.slice(0, 2)) hisobla(h.stock, k, tur === 'oziq' ? 20 : GOODS[k].box); if (s.shop.lvl) s.biz = [...s.biz, h]; else s.shop = h; jurnal({ ...s, shop: h }, 0, n); return { n }; });
}
const yangiDok = (no = -1, tur = 'oziq') => ({ lvl: no < 0 ? 0 : 1, no, tur, seller: false, till: 0, stock: {}, price: {}, kir: 0, chiq: 0, kun: [], jav: [], jih: [], pol: 0, dev: 0, rux: 0 });
/** Bitta amalni bajaradi. Natija: { er: matn } yoki { ...ma'lumot } */
export function amal(s, a, c = {}) {
  const f = a && bor(A, a.t) && A[a.t]; if (!f) return { er: 'Noma’lum amal' }; let r;
  // b: do'kon raqami. Boshqa do'kon bo'lsa, amal davomida s.shop o'rnida o'sha turadi
  if (Number.isInteger(a.b) && a.b !== s.shop.no && DOK_AMAL.has(a.t)) { const i = s.biz.findIndex(h => h.no === a.b); if (i < 0) return { er: 'Do‘kon topilmadi' }; const asl = s.shop; s.shop = s.biz[i]; try { r = f(s, a, { ...c, bosh: { ...s, shop: asl } }); } finally { s.biz[i] = s.shop; s.shop = asl; } }
  else r = f(s, a, c); return typeof r === 'string' ? { er: r } : r || {};
}
/** O'yinchi yo'g'ida sotuvchi savdosi (soniya). Natija: { n: tushum, dona } */
export function yoqligida(s, sek, rnd = Math.random) { if (sek < 120) return null; let n = 0, d = 0; for (const h of dokonlari(s)) { if (!h.seller || h.rux) continue; const q = { ...s, shop: h }, m = min(500, floor(min(sek, 8 * 3600) / (oraliq(q) * 3))); for (let i = 0; i < m; i++) { const x = xaridor(q, rnd); if (x) { const r = amal(s, { ...x, b: h.no }); if (!r.er) { n += r.n; d += x.n; } } } } return d ? { n, dona: d } : null; }

// ---------- yangi hisob, eski hisobni ko'chirish, tekshirish ----------
/** Hovli darvozasi oldi va mashina to'xtash joyi */
export function uyOldi(no) { const h = HOVLILAR[no], ichki = abs(((h.gz % 120) + 120) % 120 - 60) < 8; return { x: h.gx, z: h.gz + h.f * .6, r: h.f > 0 ? 0 : PI, car: [round((h.gx + h.f * 7.2) * 100) / 100, round((ichki ? h.gz + h.f * .5 : h.gz + h.f * 4.1) * 100) / 100, h.f > 0 ? PI / 2 : -PI / 2] }; }
export const boshJoy = no => { const u = uyOldi(no); return [u.x, u.z, u.car[0], u.car[1], round(u.car[2] * 100) / 100, .15]; };
const boshUy = no => ({ no, tur: 0, quril: null, mats: {}, dar: 1, bog: ['tapchan'], kir: 0, jih: [odatiy(0, 'xontaxta'), odatiy(0, 'korpacha')], ombor: {}, bez: {} });
export const yangi = (no = 30) => ({ ver: VER, money: 100000, xp: 0, day: 1, hour: 8, cars: ['shovot'], car: 'shovot', colors: {}, fuel: { shovot: 22 }, trunk: {}, stats: { jobs: 0, sold: 0, earned: 0, quti: 0 }, shop: yangiDok(), trips: {}, safar: null, pos: boshJoy(no), food: 80, en: 90, fridge: 0, outfit: 'p_oddiy', clothes: ['p_oddiy'], uy: boshUy(no), hid: [], jim: [], soz: {}, ...yangi15() });
/** 1.3 va undan oldingi hisobni yangi ko'rinishga o'tkazadi: pul, mashina, do'kon, uy va jihozlar saqlanadi */
export function kochir(o, no = 30) {
  if (o?.ver >= VER) return tozala(o, no); const s = yangi(no), l = o?.land || {}, sh = o?.shop || {}; if (!o || typeof o !== 'object') return s;
  for (const k of ['money', 'xp', 'day', 'hour', 'cars', 'car', 'colors', 'fuel', 'trunk', 'trips', 'food', 'en', 'fridge', 'outfit', 'clothes', 'hid']) if (o[k] !== undefined) s[k] = o[k]; s.stats = { ...s.stats, ...o.stats }; Object.assign(s.shop, { lvl: sh.lvl || 0, no: sh.lvl ? sh.no ?? 0 : -1, seller: !!sh.seller, till: sh.till || 0, stock: sh.stock || {}, price: sh.price || {} });
  if (l.own) { s.uy.mats = l.mats || {}; const J = [...new Set(o.furn || [])].filter(k => bor(JIHOZ, k)); if (l.stage >= 5) { s.uy.tur = 1; s.uy.jih = J.map(k => odatiy(1, k)); } else { omborga(s); s.uy.quril = { t: 1, b: l.stage || 0, until: l.until || 0 }; for (const k of J) hisobla(s.uy.ombor, k, 1); } }
  return tozala(s, no);
}
const lugat = (v, o, f) => { const r = {}; if (v && typeof v === 'object') for (const k of Object.keys(o)) if (bor(v, k)) { const x = f(v[k], k); if (x !== undefined && x !== 0) r[k] = x; } return r; }, royxat = (v, o) => [...new Set(Array.isArray(v) ? v : [])].filter(k => bor(o, k));
/** Xona bezaklari: faqat shu uyda bor xonalar va bor bezaklar qoladi */
const bezlar = (v, t) => { const r = {}; UYT[t].x.forEach((_, i) => { const b = v?.[i], p = Array.isArray(b) ? butun(b[0], 0, 99) : 0, d = Array.isArray(b) ? butun(b[1], 0, 99) : 0; if (POLX[p] && DEVX[d] && (p || d)) r[i] = [p, d]; }); return r; };
const pidlar = v => (Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && x.length < 12).slice(-200);
/** Bitta do'konni tekshiradi */
const dokT = o => { const L = v => Array.isArray(v) ? v : [], lvl = butun(o.lvl, 0, SHOP.length), tur = bor(SHOPT, o.tur) ? o.tur : 'oziq'; return { lvl, no: lvl && Number.isInteger(o.no) && SHOPS[o.no] ? o.no : lvl ? 0 : -1, tur, seller: !!o.seller, till: butun(o.till, 0, 1e10), stock: lugat(o.stock, GOODS, v => butun(v, 0, 4000)), price: lugat(o.price, GOODS, v => son(v, .7, 1.6, 1)), kir: butun(o.kir, 0, 1e13), chiq: butun(o.chiq, 0, 1e13), kun: L(o.kun).filter(k => Array.isArray(k) && k.length === 4 && k.every(Number.isFinite)).slice(-7),
  jav: L(o.jav).slice(0, JAVON[tur].length).map((k, i) => bor(GOODS, k) && (JAVON[tur][i][1] || [k]).includes(k) ? k : ''), jih: lvl ? L(o.jih).map(j => Array.isArray(j) ? dokJoy({ k: j[0], x: j[1], z: j[2], r: j[3] }, lvl) : null).filter(Boolean).slice(0, DOKJ_MAX) : [], pol: bitta(POLX, o.pol) ? o.pol : 0, dev: bitta(DEVX, o.dev) ? o.dev : 0, rux: butun(o.rux, 0, 2) }; };
/** Har qanday holatni to'g'ri ko'rinishga keltiradi: noto'g'ri qiymatlar tashlanadi */
export function tozala(s, no = 30) {
  const o = s.shop || {}, u = s.uy || {}, st = s.stats || {}, cars = royxat(['shovot', ...(Array.isArray(s.cars) ? s.cars : [])], CARS), clothes = royxat(['p_oddiy', ...(Array.isArray(s.clothes) ? s.clothes : [])], CLOTHES), shop = dokT(o), q = u.quril, t = butun(u.tur, 0, 2), n = Number.isInteger(u.no) && HOVLILAR[u.no] ? u.no : no, f = s.safar, qosh = tozala15({ ...s, shop }, h => { const d = dokT(h); return d.lvl && d.no >= 0 ? d : null; });
  return { ver: VER, money: butun(s.money, 0, 1e12), xp: son(s.xp, 0, 1e8), day: butun(s.day, 1, 1e7), hour: son(s.hour, 0, 24, 8), cars, car: cars.includes(s.car) ? s.car : 'shovot', colors: lugat(s.colors, CARS, c => COLORS.includes(c) || RANG15[c] ? c : undefined), fuel: lugat(s.fuel, CARS, (v, k) => son(v, 0, CARS[k].tank) || .001), trunk: lugat(s.trunk, { ...GOODS, ...MATS }, v => butun(v, 0, 60)),
    stats: { jobs: butun(st.jobs, 0, 1e9), sold: butun(st.sold, 0, 1e9), earned: butun(st.earned, 0, 1e13), quti: butun(st.quti, 0, 1e9) }, shop,
    trips: lugat(s.trips, TRIPS, v => butun(v, 0, 1e6)), safar: f && bor(TRIPS, f.k) ? { k: f.k, r: f.r ? 1 : 0, e: butun(f.e, 0, 4) } : null, pos: joyi(s.pos) || boshJoy(n), food: son(s.food, 0, 100, 50), en: son(s.en, 0, 100, 50), fridge: butun(s.fridge, 0, 1000), outfit: clothes.includes(s.outfit) ? s.outfit : 'p_oddiy', clothes,
    uy: { no: n, tur: t, quril: q && [1, 2].includes(q.t) && q.t > t ? { t: q.t, b: butun(q.b, 0, 4), until: son(q.until, 0, 1e9) } : null, mats: lugat(u.mats, MATS, v => butun(v, 0, 500)), dar: butun(u.dar, 0, 3, 1), bog: royxat(['tapchan', ...(Array.isArray(u.bog) ? u.bog : [])], BOG), kir: butun(u.kir, 0, 2), jih: (Array.isArray(u.jih) ? u.jih : []).map(j => Array.isArray(j) ? jihJoy({ k: j[0], x: j[1], z: j[2], r: j[3], f: j[4] }) : null).filter(Boolean).slice(0, JIHOZ_MAX), ombor: lugat(u.ombor, JIHOZ, v => butun(v, 0, 99)), bez: bezlar(u.bez, t) },
    hid: pidlar(s.hid), jim: pidlar(s.jim), soz: s.soz && typeof s.soz === 'object' ? sozla(s.soz) : {}, ...qosh };
}
/** Umumiy boylik (kabinet va tekshiruv uchun) */
export function boylik(s) {
  let w = s.money + boylik15(s); for (const k of s.cars) w += CARS[k].price; for (const k of s.clothes) w += CLOTHES[k].price; for (const h of [s.shop, ...s.biz]) { w += h.till; for (let i = 0; i < h.lvl; i++) w += SHOP[i].price; if (h.seller) w += SELLER_PRICE; for (const j of h.jih) w += JIHOZ[j[0]].price; w += POLX[h.pol].price + DEVX[h.dev].price; for (const k in h.stock) w += GOODS[k].cost * h.stock[k]; } for (const k in s.trunk) w += GOODS[k] ? GOODS[k].cost * GOODS[k].box * s.trunk[k] : MATS[k].cost * s.trunk[k];
  const u = s.uy, uy = (t, n) => { let v = UYLAR[t].ruxsat; for (let i = 0; i < n; i++) { const b = UYLAR[t].bosq[i]; v += b.pay; for (const k in b.need) v += MATS[k].cost * b.need[k]; } return v; }; if (u.tur) w += uy(u.tur, 5); if (u.quril) w += uy(u.quril.t, u.quril.b); for (const k in u.mats) w += MATS[k].cost * u.mats[k]; for (const j of u.jih) w += JIHOZ[j[0]].price; for (const k in u.bez) w += POLX[u.bez[k][0]].price + DEVX[u.bez[k][1]].price; for (const k in u.ombor) w += JIHOZ[k].price * u.ombor[k]; for (const k of u.bog) if (k !== 'tapchan') w += BOG[k].price; return w + s.fridge * 14000;
}
/** Javonlarning boshqalarga ko'rinadigan yozuvi: har javonga bitta belgi. 0 - aralash, '-' - tanlangan mol tugagan, harf - mol (GOODS tartibida) */
const MOLK = Object.keys(GOODS);
export const javYoz = s => { const L = JAVON[s.shop.tur].map((_, i) => { const k = s.shop.jav[i]; return !k ? '0' : s.shop.stock[k] >= 1 ? String.fromCharCode(97 + MOLK.indexOf(k)) : '-'; }).join(''); return /^0*$/.test(L) ? '' : L; };
/** Matnning qisqa izi (FNV-1a) */
const iz = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193); return (h >>> 0).toString(36); };
/** Boshqalarga ko'rinadigan qism: hovli (b - xona bezaklari) va do'kon (j - javonlar, p - pol, v - devor, r - kirish, q - jihozlar izi: o'zgarsa boshqalar ro'yxatni qayta so'raydi). Odatdagisi yozilmaydi */
export const uyKor = s => { const u = s.uy; return { no: u.no, u: u.quril ? { qur: [u.quril.t, u.quril.b] } : u.tur, dar: u.dar, bog: u.bog, kir: u.kir, b: u.quril ? undefined : bezYoz(u.bez, UYT[u.tur].x.length) || undefined, jih: u.quril ? [] : u.jih }; };
export const dokKor = s => { const h = s.shop; return h.lvl ? { no: h.no, d: h.lvl, t: h.tur, m: min(3, Math.ceil(qutilar(s) / SHOP[h.lvl - 1].cap * 3)), s: h.seller ? 1 : 0, j: javYoz(s) || undefined, p: h.pol || undefined, v: h.dev || undefined, r: h.rux || undefined, q: h.jih.length ? iz(JSON.stringify(h.jih)) : undefined } : null; };
void STAGES; void LAND_PRICE; void sqrt;
