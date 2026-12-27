// Saqlanadigan holat, iqtisod, vazifalar va yutuqlar
import { CARS, FUELS, BIZ, GOODS, MARKETS, TRUNK, TASKS, AWARDS, RANKS, LAW, STORY } from './data.js';
export const G = { on: {} }, $ = id => document.getElementById(id), rnd = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' '), som = n => num(n) + ' soʻm', r500 = n => Math.round(n / 500) * 500;
export const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const KEY = 'chorraha.save.v1', newCar = id => ({ paint: 0, up: {}, parts: [], hp: 100, dirt: .1, tank: { [id === 'humo' ? 'e' : 'b']: 1 }, use: id === 'humo' ? 'e' : 'b' });
export const S = { money: 30000, trips: 0, stars: 0, rated: 0, car: 'zirak', own: { zirak: newCar('zirak') }, day: 1, hour: 8.5, wx: 'ochiq', beam: 0, seen: 0, kits: {}, goods: {}, bought: {}, biz: {}, fines: [], stat: {}, daily: {}, ach: {}, story: {}, storyAt: 0, log: {}, best: {}, name: '', off: 0, set: { sound: true, music: .6, voice: true, steer: 'btn', high: true, cam: 0 } };
try {
  const d = JSON.parse(localStorage.getItem(KEY)); if (d) { const set = { ...S.set, ...d.set }; if (d.set && 'wheel' in d.set) { set.steer = d.set.wheel ? 'wheel' : 'btn'; delete set.wheel; delete set.radio; } Object.assign(S, d, { set }); }
  for (const id in S.own) { const o = S.own[id], n = newCar(id); S.own[id] = { ...n, ...o, tank: o.tank || { [n.use]: S.fuel ?? 1 }, hp: o.hp ?? S.hp ?? 100 }; } delete S.fuel; delete S.hp; if (typeof S.seen !== 'number') S.seen = 0;
} catch { }
export const save = () => { S.off = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
export const me = () => S.own[S.car], has = p => me().parts.includes(p), carDef = (id = S.car) => CARS.find(c => c.id === id), addCar = id => S.own[id] = newCar(id);
export const rankN = () => RANKS.filter(r => S.trips >= r[0]).length - 1, rank = () => RANKS[rankN()][1], rating = () => S.rated ? S.stars / S.rated : 5, clock = () => S.day * 24 + S.hour;
export function pay(n, why) { S.money = Math.max(0, S.money + n); const k = S.log[why] ||= [0, 0]; k[n > 0 ? 0 : 1] += Math.abs(n); G.hud?.(); }

/* yoqilg'i */
export const fuelsOf = () => S.car === 'humo' ? ['e'] : ['b', ...['p', 'm'].filter(has)], cap = f => G.st.tank * FUELS[f].cap;
export function burn(units) { const o = me(); let f = o.use; if (!(o.tank[f] > 0)) { const n = fuelsOf().find(k => o.tank[k] > .002); if (!n) return false; o.use = f = n; G.toast?.(`${FUELS[f].name}ga oʻtildi`, true); } o.tank[f] = Math.max(0, o.tank[f] - units / cap(f)); return o.tank[f] > 0 || fuelsOf().some(k => o.tank[k] > .002); }
export const fuelAll = () => { const o = me(); let a = 0, b = 0; for (const f of fuelsOf()) { a += (o.tank[f] || 0) * cap(f); b += cap(f); } return a / b; };

/* voqealar: kunlik vazifa, yutuq */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export function daily() {
  const t = today(); if (S.daily.date !== t) { const y = new Date(Date.now() - 864e5), ys = `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`; let h = 7; for (const c of t) h = h * 31 + c.charCodeAt(0) >>> 0; const L = [...TASKS], list = []; while (list.length < 3) { const i = h % L.length; h = h * 1103515245 + 12345 >>> 0; const [k, n, text, r] = L.splice(i, 1)[0]; list.push({ k, n, text, r, v: 0 }); } S.daily = { date: t, list, streak: S.daily.date === ys && S.daily.list?.every(q => q.ok) ? (S.daily.streak || 0) + 1 : 0 }; } return S.daily;
}
export function ev(k, v = 1) {
  S.stat[k] = (S.stat[k] || 0) + v; for (const q of daily().list) if (q.k === k && !q.ok) { q.v += v; if (q.v >= q.n - 1e-6) { q.ok = true; const r = Math.round(q.r * (1 + Math.min(5, S.daily.streak) * .1) / 500) * 500; pay(r, 'Vazifalar'); G.big?.('Vazifa bajarildi', `${q.text} · +${som(r)}`); } }
  AWARDS.forEach(([a, n, t, r], i) => { if (a === k && !S.ach[i] && S.stat[k] >= n) { S.ach[i] = 1; pay(r, 'Yutuqlar'); G.big?.('Yutuq: ' + t, '+' + som(r)); } });
}

/* jarimalar */
export const fineSum = f => f.a * (clock() - f.t < 24 ? .5 : clock() - f.t > 72 ? 1.5 : 1), debt = () => S.fines.reduce((a, f) => a + fineSum(f), 0);
export const addFine = (k, m = 1) => { S.fines.push({ k, a: Math.round(LAW[k][1] * m), t: clock() }); S.clean = 0; };
export function payFine(i) { const f = S.fines[i], a = Math.round(fineSum(f)); if (S.money < a) return false; pay(-a, 'Jarimalar'); S.fines.splice(i, 1); ev('finepaid'); return true; }

/* biznes: soatlik hisob */
export const bizCost = b => Math.round(b.cost * (b.id === 'choy' && (S.story.hojar || 0) > 2 ? .6 : 1)), unit = b => b.g * ((S.story.olim || 0) > 2 ? .88 : 1), bizRate = (b, o) => b.n * 1.35 ** (o.l - 1), bizCap = (b, o) => Math.max(6, Math.ceil(bizRate(b, o) * 26)), upCost = (b, o) => Math.round(b.cost * .6 * 1.55 ** (o.l - 1) / 1000) * 1000;
export const PRICES = [['Arzon', .82, 1.32], ['Oʻrtacha', 1, 1], ['Qimmat', 1.24, .62]];
export function bizHour(h) {
  for (const b of BIZ) { const o = S.biz[b.id]; if (!o) continue; const [, pm, dm] = PRICES[o.pr], open = h >= 7 && h < 23 ? 1 : .2, wet = S.wx === 'yomgir' || S.wx === 'qor' ? .8 : 1; let d = bizRate(b, o) * dm * o.rep * open * wet * (.7 + Math.random() * .6) + (o.fr || 0), n = Math.min(d | 0, o.st); o.fr = d % 1; const room = bizRate(b, o) * b.p * 30 - o.cash; n = Math.min(n, Math.max(0, room / (b.p * pm) | 0)); o.st -= n; let inc = n * b.p * pm; if (o.man) inc *= .86; o.cash += inc; o.sold = (o.sold || 0) + n; o.day = (o.day || 0) * .96 + inc;
    o.rep = clamp(o.rep + ((d | 0) > n + .5 ? -.03 : .006 * (o.pr === 0 ? 2 : o.pr === 2 ? .3 : 1)), .4, 1.6); if (o.man) { const c = bizCap(b, o); if (o.st < c * .35) { const k = Math.min(c - o.st, o.cash / (unit(b) * 1.06) | 0); o.st += k; o.cash -= k * unit(b) * 1.06; } } }
}
export function offline() { if (!S.off) return null; const h = Math.min(24, (Date.now() - S.off) / 34000 | 0); if (h < 3 || !Object.keys(S.biz).length) return null; const a = Object.values(S.biz).reduce((q, o) => q + o.cash, 0); for (let i = 0; i < h; i++) bizHour((S.hour + i) % 24); return Object.values(S.biz).reduce((q, o) => q + o.cash, 0) - a; }

/* savdo */
const hash = (a, b, c) => { let h = a * 374761 + b * 668265 + c * 97 >>> 0; h = Math.imul(h ^ h >>> 13, 1274126177) >>> 0; return (h >>> 8) % 1000 / 1000; };
export const price = (place, i, day = S.day) => Math.round(GOODS[i].base * MARKETS[place][i] * (.86 + .28 * hash(day, place.length * 7 + i, i + 3)) / 50) * 50, sellPrice = (place, i) => Math.round(price(place, i) * .94 / 50) * 50, load = () => Object.values(S.goods).reduce((a, g) => a + g.n, 0), trunk = () => TRUNK[S.car];
export const left = (place, i) => 30 - (S.bought[`${S.day}|${place}|${i}`] || 0);
export function trade(place, i, n) { const id = GOODS[i].id, g = S.goods[id] ||= { n: 0, avg: 0 }; if (n > 0) { n = Math.min(n, trunk() - load(), left(place, i), S.money / price(place, i) | 0); if (n < 1) return 0; const c = n * price(place, i); g.avg = (g.avg * g.n + c) / (g.n + n); g.n += n; pay(-c, 'Savdo'); const k = `${S.day}|${place}|${i}`; S.bought[k] = (S.bought[k] || 0) + n; return n; } n = Math.min(-n, g.n); if (n < 1) return 0; const c = n * sellPrice(place, i), pr = c - n * g.avg; g.n -= n; pay(c, 'Savdo'); if (pr > 0) ev('trade', pr); return n; }

export const nextStory = () => S.trips - S.storyAt < 2 && S.storyAt ? null : STORY.find(s => (S.story[s.id] || 0) < 3 && rankN() >= s.r - (S.story[s.id] ? 1 : 0));
// do'st bilan bellashuv kodi: ism, safar, daromad, reyting va nazorat soni
const sum = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 1296, 7).toString(36).padStart(2, '0');
export const myCode = () => { const t = [S.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 10) || 'Haydovchi', S.trips.toString(36), Math.round((S.stat.income || 0) / 1000).toString(36), Math.round(rating() * 10).toString(36)].join('-'); return 'CH-' + t + '-' + sum(t); };
export function readCode(c) { const p = c.trim().split('-'); if (p.length !== 6 || p[0] !== 'CH' || sum(p.slice(1, 5).join('-')) !== p[5]) return null; return { name: p[1], trips: parseInt(p[2], 36), inc: parseInt(p[3], 36) * 1000, rate: parseInt(p[4], 36) / 10 }; }
