// 1.5 qoidalari: gaz va jihozlar, ta'mirlash, jarimalar, buyurtma va hikoyalar, kunlik vazifalar, bozor savdosi, bir nechta do'kon.
// qoida.js shu faylni qo'shib oladi: bu yerda ham hamma amal telefonda va serverda bir xil ishlaydi
import { CARS, GOODS, SHOP, SHOPT, FUEL_PRICE, orindiq } from './data.js';
import { YQ, ELEKTR, QISM, YUVISH_NARX, EVAK_NARX, QONUN, ZAKAZ, YULDUZ, VAZIFA, YUTUQ, RANG15, XIZMAT, YETKAZ_USTAMA, INKAS_HAQ, HIKOYA, YOLOVCHI, TOIFA, SAVDO } from './data15.js';
const { floor, min, max, round, abs } = Math, bor = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const son = (v, a, b, d = a) => typeof v === 'number' && Number.isFinite(v) ? max(a, min(b, v)) : d, butun = (v, a, b, d) => floor(son(v, a, b, d)), yax = v => round(v * 100) / 100;
/** Tasodif, lekin hammada bir xil: 0..1 */
const hz = (a, b) => { let h = Math.imul(a + 1013, 374761393) + Math.imul(b + 77, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

// ---------- mashina holati ----------
const BOSH = { g: 0, gl: 0, f: 0, h: 100, k: 0, q: [] };
/** Mashina holati: g - gaz uskunasi ('p', 'm' yoki 0), gl - ballondagi gaz, f - hozir gazda yuryaptimi, h - butunligi (100 - soz), k - kirligi (0 - toza), q - o'rnatilgan jihozlar */
export const mh = (s, k = s.car) => s.mas[k] || BOSH;
const mhY = (s, k = s.car) => s.mas[k] ||= { ...BOSH, q: [] };
export const elektr = k => ELEKTR.includes(k), jihozi = (s, q) => mh(s).q.includes(q);
export const ballon = (k, g) => g ? round(CARS[k].tank * QISM[g].hajm) : 0;
/** Yukxona sig'imi: gaz balloni joy oladi */
export const yukJoy = (s, k = s.car) => { const g = mh(s, k).g; return max(1, CARS[k].cargo - (g ? QISM[g].joy : 0)); };
/** Hozir qaysi yoqilg'ida yuryapti: kalit, qoldig'i, sig'imi */
export const yoqHol = (s, k = s.car) => { const m = mh(s, k); return m.f && m.g ? { t: m.g, q: m.gl, T: ballon(k, m.g) } : { t: elektr(k) ? 'e' : 'b', q: s.fuel[k] ?? 0, T: CARS[k].tank }; };
/** Ta'mirlash narxi: qimmat mashinaniki qimmatroq */
export const tuzatNarx = (s, k = s.car) => round((100 - mh(s, k).h) * (1200 + CARS[k].price / 9000) / 1000) * 1000;

// ---------- jarimalar ----------
/** Jarimaning hozirgi summasi */
export const jarSum = (j, soat) => { const t = soat - j.t; return round(j.n * (t < 24 ? .5 : t > 72 ? 1.5 : 1) / 1000) * 1000; };
export const jarJami = (s, soat) => s.jar.reduce((n, j) => n + jarSum(j, soat), 0);

// ---------- do'konlar ----------
/** Hamma do'konlari: birinchisi S.shop, qolganlari S.biz */
export const dokonlari = s => [...(s.shop.lvl ? [s.shop] : []), ...s.biz];
export const dokonim = (s, no) => dokonlari(s).find(h => h.no === no) || null;
/** Shu do'kon bilan ko'rilgan hisob: hisoblash yordamchilari (qutilar, narx, xaridor...) s.shop ga qaraydi */
export const dokBilan = (s, h) => h === s.shop ? s : { ...s, shop: h };
/** Yangi do'kon narxi: har keyingisi qimmatroq. Hojar ayaning sovg'asi choyxonani arzonlashtiradi */
export const dokNarx = (s, tur) => round(SHOP[0].price * (1 + dokonlari(s).length * .8) * (tur === 'choyxona' && (s.hik.hojar || 0) >= 3 ? .6 : 1) / 1e4) * 1e4;
/** Shu turdagi do'koni bormi (har turdan bittadan) */
export const turBor = (s, t) => dokonlari(s).some(h => h.tur === t);

// ---------- bozor narxlari ----------
const MOL = Object.keys(GOODS);
/** Ulgurji ombor narxi: har kuni o'zgaradi (0,86 dan 1,14 gacha) */
export const olNarx = (s, k, kun) => round(GOODS[k].cost * GOODS[k].box * (.86 + .28 * hz(MOL.indexOf(k) * 7, kun)) * ((s.hik.olim || 0) >= 3 ? .92 : 1) / 500) * 500;
/** Bir kunda shu bozor necha quti oladi */
export const talab = k => max(1, min(12, floor(2e6 / (GOODS[k].cost * GOODS[k].box))));
/** Bozorda bir quti uchun beriladigan pul: joy - 'bozor' yoki 'xiva'. Xivada farq kattaroq. Shu kuni ko'p sotilsa narx tushadi */
export const sotNarx = (k, kun, joy, n = 0) => round(GOODS[k].cost * GOODS[k].box * ((joy === 'xiva' ? 1.1 + .34 * hz(MOL.indexOf(k) * 13 + 5, kun) : 1 + .2 * hz(MOL.indexOf(k) * 11 + 3, kun)) - n * .012) / 500) * 500;
export const sotilgan = (s, k, kun, joy) => s.bs.k === kun ? s.bs.n[joy + k] || 0 : 0;

// ---------- kunlik vazifalar ----------
/** Toshkent vaqti bilan kun raqami */
export const kunRaqam = ms => floor((ms + 18e6) / 864e5);
const tanla3 = (s, kun) => { const L = VAZIFA.map((v, i) => [hz(i * 31, kun), i]).filter(([, i]) => !VAZIFA[i][4] || dokonlari(s).length).sort((a, b) => a[0] - b[0]).map(a => a[1]); return L.slice(0, 3); };
/** Vazifaning bajarilgan qismi */
export const vazQism = (s, i) => { const v = VAZIFA[s.vz.i[i]]; return v ? max(0, min(v[1], floor((s.hs[v[0]] || 0) - s.vz.b[i]))) : 0; };
export const sanoq = (s, k, n = 1) => { s.hs[k] = round(((s.hs[k] || 0) + n) * 1000) / 1000; };
export const yutuqSon = (s, k) => k === 'biz' ? dokonlari(s).length : k === 'hik' ? Object.values(s.hik).reduce((a, b) => a + b, 0) : s.hs[k] || 0;
/** Ko'rilmagan sovg'alar soni (telefondagi belgi uchun) */
export const sovgalar = s => s.vz.i.filter((q, i) => VAZIFA[q] && !s.vz.o[i] && vazQism(s, i) >= VAZIFA[q][1]).length + YUTUQ.filter(y => !s.yut.includes(y[0]) && yutuqSon(s, y[1]) >= y[2]).length;
/** Mashinaning taksi toifasi: yo'lovchi sig'masa null */
export const toifa = k => orindiq(k) < 4 ? null : TOIFA.filter(t => CARS[k].price >= t[0]).at(-1);
/** Buyurtma haqi. o: k - turi, m - masofa, y - baho, p - yo'lovchi turi, kech, u - ko'chada savdolashilgan */
export const zakazHaq = (s, o, ust) => o.k === 'poyezd' && o.kech ? 0 : round((70 + o.m * .32) * ZAKAZ[o.k].pay * (o.k === 'yol' && bor(YOLOVCHI, o.p) ? YOLOVCHI[o.p].pay : 1) * (o.k === 'mort' ? 1 : toifa(s.car)?.[2] ?? 1) * YULDUZ[o.y] * (o.kech ? .6 : 1) * (o.u && o.k === 'yol' ? SAVDO : 1) * ust / 5) * 5000;
/** O'rtacha baho */
export const reyting = s => s.hs.ybn ? s.hs.ybs / s.hs.ybn : 0;
export const rangOchiq = (s, c, daraja) => { const r = RANG15[c]; return !!r && (r[2] ? (s.hik[r[2]] || 0) >= 3 : daraja(s) >= r[1]); };

/** Amallar. h: qoida.js dagi umumiy yordamchilar */
export const AMAL15 = ({ pul, topdi, lim, TEZ, hisobla, jurnal, ustama, daraja, qutilar }) => ({
  // ---------- yoqilg'i ----------
  /** q: 'g' - ballonga gaz, aks holda benzin yoki zaryad. l - necha litr (yozilmasa to'ldiradi) */
  yoq(s, a) {
    const m = mh(s), gaz = a.q === 'g', T = gaz ? ballon(s.car, m.g) : CARS[s.car].tank, bori = gaz ? m.gl : s.fuel[s.car] ?? 0; if (gaz && !m.g) return 'Mashinangizda gaz uskunasi yo‘q'; const nx = gaz ? YQ[m.g].price : elektr(s.car) ? YQ.e.price : FUEL_PRICE, n = min(T - bori, a.l === undefined ? T : son(a.l, 0, T)); if (n < .5) return gaz ? 'Ballon to‘la' : 'Bak to‘la';
    const l = min(n, s.money / nx); if (l < .5) return 'Pul yetmaydi'; const p = floor(l * nx); s.money -= p; if (gaz) mhY(s).gl = min(T, bori + l); else s.fuel[s.car] = min(T, bori + l); return { n: p, l };
  },
  yoqtur(s, a) { const m = mh(s); if (!m.g) return 'Mashinangizda gaz uskunasi yo‘q'; mhY(s).f = a.f ? 1 : 0; },
  // ---------- jihoz do'koni va servis ----------
  qism(s, a) { const f = bor(QISM, a.k) && QISM[a.k]; if (!f) return 'Bunday jihoz yo‘q'; if ((s.qism[a.k] || 0) >= 9) return 'Omboringizda yetarli'; return pul(s, f.price, () => hisobla(s.qism, a.k, 1)); },
  ornat(s, a) {
    const f = bor(QISM, a.k) && QISM[a.k], m = mh(s); if (!f || !(s.qism[a.k] > 0)) return 'Avval jihozni do‘kondan oling'; if (elektr(s.car) && (f.gaz || f.yoqE)) return 'Elektromobilga o‘rnatilmaydi'; if (f.gaz ? m.g : m.q.includes(a.k)) return f.gaz ? 'Avval turgan gaz uskunasini yechdiring' : 'Bu jihoz o‘rnatilgan';
    if (f.gaz) { let n = 0; for (const k in s.trunk) n += s.trunk[k]; if (n > max(1, CARS[s.car].cargo - f.joy)) return 'Avval yukxonani bo‘shating: ballon joy oladi'; }
    return pul(s, f.ish, () => { hisobla(s.qism, a.k, -1); const o = mhY(s); if (f.gaz) { o.g = a.k; o.gl = 0; o.f = 0; } else o.q = [...o.q, a.k]; });
  },
  yech(s, a) { const f = bor(QISM, a.k) && QISM[a.k], m = mh(s); if (!f || !(f.gaz ? m.g === a.k : m.q.includes(a.k))) return 'Bu jihoz o‘rnatilmagan'; return pul(s, round(f.ish / 2), () => { const o = mhY(s); if (f.gaz) { o.g = 0; o.gl = 0; o.f = 0; } else o.q = o.q.filter(k => k !== a.k); hisobla(s.qism, a.k, 1); }); },
  tuzat(s) { const n = tuzatNarx(s); if (mh(s).h > 99) return 'Mashinangiz butun'; const o = s.money < n; if (o && s.money < 1000) return 'Pul yetmaydi'; const m = mhY(s), p = o ? floor(s.money / 1000) * 1000 : n, b = m.h; s.money -= p; m.h = o ? min(100, b + (100 - b) * p / n) : 100; sanoq(s, 'tuz'); return { n: p, h: m.h }; },
  yuvdir(s) { if (mh(s).k < 4) return 'Mashinangiz toza'; return pul(s, YUVISH_NARX, () => { mhY(s).k = 0; sanoq(s, 'yuvd'); }); },
  evak(s) { return pul(s, min(s.money, EVAK_NARX), () => { }); },
  // ---------- jarima ----------
  /** h: joyida yarmini to'laydi */
  jarima(s, a, c) { const q = bor(QONUN, a.k) && QONUN[a.k]; if (!q) return 'Xato'; const y = round(q[1] / 2000) * 1000; sanoq(s, 'jar'); if (a.h && s.money >= y) { s.money -= y; sanoq(s, 'jart'); return { n: y, tol: 1 }; } s.jar = [...s.jar, { k: a.k, n: q[1], t: yax(c.soat) }].slice(-30); return { n: y }; },
  /** i: qaysi jarima, -1 hammasi */
  jartol(s, a, c) { if (!s.jar.length) return 'Jarimangiz yo‘q'; const L = a.i === -1 ? s.jar : [s.jar[a.i]]; if (!L[0]) return 'Jarima topilmadi'; const n = L.reduce((n, j) => n + jarSum(j, c.soat), 0); return pul(s, n, () => { s.jar = s.jar.filter(j => !L.includes(j)); sanoq(s, 'jart', L.length); return { n }; }); },
  // ---------- buyurtma va hikoya ----------
  /** k - turi, m - masofa, y - yulduz 1..5, kech - ulgurmadi, j - qayerga, p - yo'lovchi turi, u - savdolashilgan. ch - choychaqa: faqat 5 yulduzda, har kimga ham emas */
  zakaz(s, a, c) {
    const z = bor(ZAKAZ, a.k) && ZAKAZ[a.k], m = butun(a.m, 0, 3000), y = butun(a.y, 1, 5); if (!z) return 'Bunday buyurtma yo‘q'; if (daraja(s) < z.d) return `Bu buyurtma ${z.d}-darajadan ochiladi`; if (a.k !== 'mort' && !toifa(s.car)) return 'Bu mashinaga yo‘lovchi sig‘maydi'; if (!lim(c, 'kuryer', 4 + m / 24, 1)) return TEZ;
    const kech = !!a.kech, i = s.hs.ybn || 0, n = zakazHaq(s, { k: a.k, m, y, kech, p: a.p, u: a.u }, ustama(s)), ch = y === 5 && !kech && hz(i * 17 + 3, m) < .45 ? round(n * (.05 + .1 * hz(i, m + 7)) / 1000) * 1000 : 0; s.stats.jobs++; sanoq(s, z.maxs ? 'maxs' : 'yol'); sanoq(s, 'ybs', y); sanoq(s, 'ybn'); if (y === 5) sanoq(s, 'yb'); if (a.j === 'bozor' && a.k === 'yol') sanoq(s, 'bozor'); if (!n) return { n: 0, ch: 0 }; return { n: topdi(s, n + ch) - ch, ch };
  },
  hikoya(s, a, c) { const h = bor(HIKOYA, a.k) && HIKOYA[a.k], q = h && (s.hik[a.k] || 0); if (!h || q >= h.L.length) return 'Bu hikoya tugagan'; if (daraja(s) < h.d) return `Bu mijoz ${h.d}-darajadan qo‘ng‘iroq qiladi`; const m = butun(a.m, 0, 3000); if (!lim(c, 'kuryer', 4 + m / 24, 1)) return TEZ; s.hik[a.k] = q + 1; s.stats.jobs++; sanoq(s, 'ybs', butun(a.y, 1, 5)); sanoq(s, 'ybn'); const n = topdi(s, round((90 + m * .32) * ustama(s) / 5) * 5000); if (q + 1 < h.L.length) return { n }; if (a.k === 'dilnoza') hisobla(s.qism, 'dv', 1); s.xp += 60; return { n, sovga: h.sovga }; },
  suhbat(s, a, c) { if (!lim(c, 'suh', 1, 8)) return TEZ; sanoq(s, 'suh'); s.xp += .5; },
  // ---------- kunlik vazifa va yutuqlar ----------
  vkun(s, a, c) { const k = kunRaqam(c.hozir || Date.now()); if (s.vz.k === k) return 'Bugungi vazifalar turibdi'; const q = s.vz.k === k - 1 && s.vz.o.length === 3 && s.vz.o.every(v => v) ? s.vz.q : 0, i = tanla3(s, k); s.vz = { k, i, b: i.map(v => s.hs[VAZIFA[v][0]] || 0), o: [0, 0, 0], q }; },
  vol(s, a) { const i = a.i, v = Number.isInteger(i) && VAZIFA[s.vz.i[i]]; if (!v || s.vz.o[i]) return 'Mukofot olingan'; if (vazQism(s, i) < v[1]) return 'Vazifa hali tugamagan'; s.vz.o[i] = 1; sanoq(s, 'kunv'); let n = round(v[3] * ustama(s) / 1000) * 1000, b = 0; if (s.vz.o.every(q => q)) { s.vz.q = min(30, s.vz.q + 1); b = 5e4 * min(7, s.vz.q); } topdi(s, n + b); return { n, b, q: s.vz.q }; },
  yutuq(s, a) { const y = YUTUQ.find(q => q[0] === a.k); if (!y || s.yut.includes(y[0])) return 'Mukofot olingan'; if (yutuqSon(s, y[1]) < y[2]) return 'Hali bajarilmagan'; s.yut = [...s.yut, y[0]]; return { n: topdi(s, y[4]) }; },
  // ---------- savdo ----------
  /** Yukxonadagi molni bozorda ulgurji sotish. j: 'bozor' yoki 'xiva' */
  bsot(s, a, c) {
    const k = a.k, kun = floor(c.soat / 24), j = a.j === 'xiva' ? 'xiva' : 'bozor'; if (!bor(GOODS, k) || !GOODS[k].cost || !(s.trunk[k] > 0)) return 'Yukxonada bu mol yo‘q'; if (s.bs.k !== kun) s.bs = { k: kun, n: {} }; let n = min(butun(a.n, 0, 60), s.trunk[k]), son = 0, p = 0; if (!n) return 'Mol yo‘q';
    while (n-- > 0 && (s.bs.n[j + k] || 0) < talab(k)) { p += sotNarx(k, kun, j, s.bs.n[j + k] || 0); s.bs.n[j + k] = (s.bs.n[j + k] || 0) + 1; son++; } if (!son) return 'Bugun bu molni boshqa olishmaydi. Ertaga keling'; hisobla(s.trunk, k, -son); const f = max(0, p - GOODS[k].cost * GOODS[k].box * son); s.money += p; s.stats.earned += f; s.xp += f / 6000; sanoq(s, 'bfoyda', f); return { n: p, son, f };
  },
  /** Do'konga yetkazib berish: ulgurji narx va 12% xizmat haqi */
  yetkaz(s, a, c) { const n = butun(a.n, 0, 60), g = bor(GOODS, a.k) && GOODS[a.k]; if (!s.shop.lvl) return 'Do‘kon yo‘q'; if (daraja(s) < XIZMAT.yetkaz) return `Bu xizmat ${XIZMAT.yetkaz}-darajadan ochiladi`; if (!g || !g.cost || !n) return 'Mol yo‘q'; if (qutilar(s) + n > SHOP[s.shop.lvl - 1].cap + .01) return 'Do‘konda joy yetmaydi'; const p = round(olNarx(s, a.k, floor(c.soat / 24)) * n * YETKAZ_USTAMA / 500) * 500; return pul(s, p, () => { hisobla(s.shop.stock, a.k, n * g.box); jurnal(s, 0, p); return { n: p }; }); },
  /** Hamma kassani bir yo'la yig'ish: inkassator 4% oladi */
  inkas(s) { if (daraja(s) < XIZMAT.inkas) return `Bu xizmat ${XIZMAT.inkas}-darajadan ochiladi`; let n = 0; for (const h of dokonlari(s)) { n += h.till; h.till = 0; } if (!n) return 'Kassalar bo‘sh'; const x = round(n * INKAS_HAQ); s.money += n - x; s.xp += n / 9000; sanoq(s, 'kassa'); return { n: n - x, x }; },
});
/** b bilan (do'kon raqami) yuborilsa boshqa do'konda bajariladigan amallar */
export const DOK_AMAL = new Set(['dtur', 'dkatta', 'sotuvchi', 'narx', 'tushir', 'sot', 'javon', 'dkirish', 'dbez', 'dqoy', 'dsur', 'dyig', 'kassa', 'yetkaz']);

// ---------- hisobga qo'shimcha maydonlar ----------
export const yangi15 = () => ({ mas: {}, qism: {}, jar: [], biz: [], hs: {}, vz: { k: 0, i: [], b: [], o: [], q: 0 }, yut: [], hik: {}, bs: { k: 0, n: {} } });
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, L = v => Array.isArray(v) ? v : [], HS = /^[a-z]{2,8}$/;
/** dokT(o): do'konni tekshiradigan qoida.js yordamchisi */
export function tozala15(s, dokT) {
  const mas = {}; for (const k of Object.keys(CARS)) if (bor(obj(s.mas), k)) { const m = obj(s.mas[k]), g = !elektr(k) && (m.g === 'p' || m.g === 'm') ? m.g : 0; mas[k] = { g, gl: g ? son(m.gl, 0, ballon(k, g)) : 0, f: g && m.f ? 1 : 0, h: son(m.h, 0, 100, 100), k: son(m.k, 0, 100), q: [...new Set(L(m.q))].filter(q => bor(QISM, q) && !QISM[q].gaz) }; }
  const sonlar = (o, f) => { const r = {}; for (const k of Object.keys(obj(o)).slice(0, 80)) { const v = f(o[k], k); if (v !== undefined) r[k] = v; } return r; }, vz = obj(s.vz), vi = L(vz.i).filter(i => Number.isInteger(i) && VAZIFA[i]).slice(0, 3), T = new Set(s.shop?.lvl ? [s.shop.tur] : []), B = []; for (const h of L(s.biz)) { const d = dokT(obj(h)); if (d && !T.has(d.tur) && d.no !== s.shop?.no && !B.some(b => b.no === d.no)) { T.add(d.tur); B.push(d); } }
  return { mas, qism: sonlar(s.qism, (v, k) => bor(QISM, k) && v >= 1 ? butun(v, 1, 9) : undefined), jar: L(s.jar).filter(j => bor(QONUN, j?.k)).map(j => ({ k: j.k, n: QONUN[j.k][1], t: son(j.t, 0, 1e9) })).slice(-30), biz: B, hs: sonlar(s.hs, (v, k) => HS.test(k) && typeof v === 'number' && v > 0 ? son(v, 0, 1e13) : undefined),
    vz: vi.length === 3 ? { k: butun(vz.k, 0, 1e6), i: vi, b: vi.map((_, i) => son(L(vz.b)[i], 0, 1e13)), o: vi.map((_, i) => L(vz.o)[i] ? 1 : 0), q: butun(vz.q, 0, 30) } : { k: 0, i: [], b: [], o: [], q: 0 }, yut: YUTUQ.map(y => y[0]).filter(k => L(s.yut).includes(k)), hik: sonlar(s.hik, (v, k) => bor(HIKOYA, k) && v >= 1 ? butun(v, 1, HIKOYA[k].L.length) : undefined), bs: { k: butun(obj(s.bs).k, 0, 1e8), n: sonlar(obj(s.bs).n, v => butun(v, 0, 60)) } };
}
/** Umumiy boylikka qo'shimcha: jihozlar. Do'konlarni qoida.js qo'shadi */
export const boylik15 = s => { let w = 0; for (const k in s.qism) w += QISM[k].price * s.qism[k]; for (const k in s.mas) { const m = s.mas[k]; if (m.g) w += QISM[m.g].price; for (const q of m.q) w += QISM[q].price; } return w; };
/** Yo'lda eskirish: gaz, butunlik faqat kamayadi, kir faqat oshadi. m: [gl, h, k] */
export const holat15 = (s, a, c, lim) => { if (Array.isArray(a.m)) { const o = mhY(s); if (o.g) o.gl = son(a.m[0], 0, o.gl, o.gl); o.h = son(a.m[1], 0, o.h, o.h); o.k = son(a.m[2], o.k, 100, o.k); } if (Array.isArray(a.d)) { const m = son(a.d[0], 0, 4e4), p = son(a.d[1], 0, 1e4); if (m > 0 && lim(c, 'km', m, 1 / 65)) sanoq(s, 'km', m / 1000); if (p > 0 && lim(c, 'piy', p, 1 / 6.5)) sanoq(s, 'piy', p); } };
void SHOPT; void abs;
