// O'yinchi holatini tekshirish: server faqat shu yerdan o'tgan holatni saqlaydi.
import { CARS, COLORS, GOODS, MATS, TRIPS, CLOTHES, SHOP, SELLER_PRICE, STAGES, LAND_PRICE, FOOD } from '../src/data.js';
import { FURN_PRICE } from '../src/narx.js';
export const START = [[60, -128, 67, -125.4, Math.PI / 2], [-52, 129, -44, 125.4, Math.PI / 2], [41, -9.5, 49, -5.4, -Math.PI / 2], [-172, 129, -164, 125.4, Math.PI / 2], [-172, -128, -164, -125.4, Math.PI / 2], [150, -129, 158, -125.4, Math.PI / 2], [96, 129, 104, 125.4, Math.PI / 2], [172, -9.5, 180, -5.4, -Math.PI / 2]];
export const yangi = i => ({ money: 100000, xp: 0, day: 1, hour: 8, cars: ['shovot'], car: 'shovot', colors: {}, fuel: { shovot: 22 }, trunk: {}, stats: { jobs: 0, sold: 0, earned: 0 }, shop: { lvl: 0, seller: false, till: 0, stock: {}, price: {} }, trips: {}, pos: START[i % START.length], food: 80, en: 90, fridge: 0, outfit: 'p_oddiy', clothes: ['p_oddiy'], land: { own: false, stage: 0, mats: {}, until: 0 }, furn: [], hid: [] });
const num = (v, a, b, d = a) => typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d, int = (v, a, b, d) => Math.floor(num(v, a, b, d));
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), keys = (v, o) => [...new Set(Array.isArray(v) ? v : [])].filter(k => typeof k === 'string' && has(o, k)), dict = (v, o, f) => { const r = {}; if (v && typeof v === 'object') for (const k of Object.keys(o)) if (has(v, k)) { const x = f(v[k], k); if (x !== undefined) r[k] = x; } return r; };
export function tozala(s) {
  if (!s || typeof s !== 'object') return null; const o = s.shop || {}, l = s.land || {}, st = s.stats || {}, cars = keys(['shovot', ...(s.cars || [])], CARS), clothes = keys(['p_oddiy', ...(s.clothes || [])], CLOTHES), ALL = { ...GOODS, ...MATS };
  return { money: int(s.money, 0, 1e12), xp: num(s.xp, 0, 1e8), day: int(s.day, 0, 1e7), hour: num(s.hour, 0, 24), cars, car: cars.includes(s.car) ? s.car : 'shovot', colors: dict(s.colors, CARS, c => COLORS.includes(c) ? c : undefined), fuel: dict(s.fuel, CARS, (v, k) => num(v, 0, CARS[k].tank)), trunk: dict(s.trunk, ALL, v => int(v, 0, 40)),
    stats: { jobs: int(st.jobs, 0, 1e9), sold: int(st.sold, 0, 1e9), earned: int(st.earned, 0, 1e13) }, shop: { lvl: int(o.lvl, 0, SHOP.length), seller: !!o.seller, till: int(o.till, 0, 1e9), stock: dict(o.stock, GOODS, v => int(v, 0, 2000)), price: dict(o.price, GOODS, v => num(v, .7, 1.6, 1)) },
    trips: dict(s.trips, TRIPS, v => int(v, 0, 1e6)), pos: Array.isArray(s.pos) && s.pos.length === 5 ? s.pos.map((v, i) => num(v, i > 3 ? -100 : -258, i > 3 ? 100 : 258, 0)) : null, food: num(s.food, 0, 100, 50), en: num(s.en, 0, 100, 50), fridge: int(s.fridge, 0, 1000), outfit: clothes.includes(s.outfit) ? s.outfit : 'p_oddiy', clothes,
    land: { own: !!l.own, stage: l.own ? int(l.stage, 0, 5) : 0, mats: dict(l.mats, MATS, v => int(v, 0, 500)), until: num(l.until, 0, 1e9) }, furn: keys(s.furn, FURN_PRICE), mute: !!s.mute, hid: (Array.isArray(s.hid) ? s.hid : []).filter(x => typeof x === 'string' && x.length < 12).slice(-200) };
}
/** Umumiy boylik: pul va sotib olingan hamma narsa narxi. Tez o'sib ketsa, holat soxtalashtirilgan bo'ladi. */
export function boylik(s) {
  let w = s.money + s.shop.till; const sum = (a, f) => { for (const k of a) w += f(k); }; sum(s.cars, k => CARS[k].price); sum(s.clothes, k => CLOTHES[k].price); sum(s.furn, k => FURN_PRICE[k]);
  for (let i = 0; i < s.shop.lvl; i++) w += SHOP[i].price; if (s.shop.seller) w += SELLER_PRICE; for (const k in s.shop.stock) w += GOODS[k].cost * s.shop.stock[k]; for (const k in s.trunk) w += GOODS[k] ? GOODS[k].cost * GOODS[k].box * s.trunk[k] : MATS[k].cost * s.trunk[k];
  if (s.land.own) { w += LAND_PRICE; for (const k in s.land.mats) w += MATS[k].cost * s.land.mats[k]; for (let i = 0; i < s.land.stage; i++) { w += STAGES[i].pay; for (const k in STAGES[i].need) w += MATS[k].cost * STAGES[i].need[k]; } } return w + s.fridge * 14000;
}
export const daraja = s => Math.floor(Math.sqrt(s.xp / 40)) + 1;
/** Bir daqiqada ishlab topish mumkin bo'lgan eng ko'p pul (zaxirasi bilan) */
export const tezlik = s => s.shop.lvl ? 5e6 : 1e6, ZAXIRA = 1e7;
