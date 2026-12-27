// Taksi: ilovadan kelgan buyurtmalar, ko'chada qo'l ko'targan yo'lovchi, maxsus buyurtmalar (tungi smena, poyezd, mo'rt yuk, to'y karvoni) va doimiy mijozlar.
// Yo'lovchi yo'lkada turadi, mashinaga o'zi yurib kelib o'tiradi, manzilda tushib eshigigacha boradi
import * as T from 'three';
import { S, G, P, car, mode, $, esc, sin, cos, abs, min, max, PI, hypot, random, floor, round, clamp, wrap, atan2, dist, sign, tugma } from './umumiy.js';
import { CARS, PLACES, fmt, short } from './data.js';
import { ZAKAZ, YOLOVCHI, HIKOYA, TOIFA } from './data15.js';
import { zakazHaq, toifa, reyting, mh } from './qoida15.js';
import { daraja, ustama } from './qoida.js';
import { LINES, SON, QADAM, CHET, RW, HOVLILAR, KVARTAL, hudud } from './dunyo.js';
import { JOM } from './shahar.js';
import { ustida } from './joy15.js';
import { tamirda } from './tamir.js';
import { traffic, tosiq, qatordan, qatorga } from './harakat.js';
import { carM, orinQoy } from './mashina.js';
import { kuzovUsti } from './avto.js';
import { prop } from './assets.js';
import { scene } from './sahna.js';
import { tos, yerda } from './yurish.js';
import { open, close, ochiq, bt, row, bajar, kirim, toast } from './ekran.js';
import { gap } from './suhbat.js';
import { gapir } from './musiqa.js';
import { sound, eshikT, bagajT, gudokQisqa } from './tovush.js';
import { charchagan, sarf } from './ishlar.js';
import { ypxBor } from './ypx.js';
import { hud } from './hud.js';
const tan = L => L[floor(random() * L.length)], SL = 64, HL = 67, KET = 68, YQN = 9.5; // odam o'rinlari: 64-66 yo'lovchi, 67 qo'l ko'targan, 68-71 tushib ketayotganlar

// ---------- joylar ----------
const yaqL = v => LINES[clamp(round((v + CHET) / QADAM), 0, SON)], tort = (v, l) => abs(v - l) < 18 ? l + (v < l ? -18 : 18) : v;
/** Manzilga eng yaqin yo'l cheti: x, z - yo'lkada turadigan joy, tx, tz - mashina to'xtaydigan joy, r - ko'chaga qarab turish. f - bino yuzi qaysi ko'chaga qaragani */
function chet(x, z, f = 0) {
  if (x < -CHET - 12) { const s = z >= 0 ? 1 : -1; return { x, z: s * 7.6, tx: x, tz: s * 4.4, r: s > 0 ? PI : 0 }; } const lx = yaqL(x); let lz = yaqL(z); if (f && (lz - z) * f < 0) lz = clamp(lz + f * QADAM, -CHET, CHET);
  if (!f && abs(x - lx) < abs(z - lz)) { const s = x < lx ? -1 : 1; let q = tort(z, lz); if (abs(q - 60) < 20) q = q < 60 ? 38 : 82; if (tamirda(lx, q)) q += q < lz ? -26 : 26; return { x: lx + s * 7.4, z: q, tx: lx + s * 4.4, tz: q, r: s > 0 ? -PI / 2 : PI / 2 }; }
  const s = z < lz ? -1 : 1; let q = tort(x, lx); if (tamirda(q, lz)) q += q < lx ? -26 : 26; return { x: q, z: lz + s * 7.4, tx: q, tz: lz + s * 4.4, r: s > 0 ? PI : 0 };
}
const NOM = { bozor: ['Dehqon bozori', 'Bozorga'], choyxona: ['Milliy taomlar', 'Milliy taomlarga'], kutubxona: ['Kutubxona', 'Kutubxonaga'], maktab: ['Maktab', 'Maktabga'], servis: ['Avtoservis', 'Avtoservisga'], vokzal: ['Vokzal', 'Vokzalga'], xiyobon: ['Xiyobon', 'Xiyobonga'], muzey: ['Muzey', 'Muzeyga'], mehmonxona: ['Mehmonxona', 'Mehmonxonaga'], teatr: ['Teatr', 'Teatrga'], savdo: ['Savdo markazi', 'Savdo markaziga'], shifoxona: ['Shifoxona', 'Shifoxonaga'], sport: ['Sport majmuasi', 'Sport majmuasiga'], toyxona: ['To‘yxona', 'To‘yxonaga'], saroy: ['Madaniyat saroyi', 'Madaniyat saroyiga'], aeroport: ['Aeroport', 'Aeroportga'], dori: ['Dorixona', 'Dorixonaga'], xiva: ['Xiva, Ichan Qal’a', 'Xivaga'], savdouyi: ['Savdo uyi', 'Savdo uyiga'] };
const PJ = { bozor: 'bozor', choyxona: 'oshxona', servis: 'servis', vokzal: 'vokzal', aeroport: 'aeroport', dori: 'dori', xiva: 'xiva' };
const masofa = (a, b) => round(abs(a.x - b.x) + abs(a.z - b.z));
/** Hovli: q dan lo..hi metr uzoqlikdagisi */
function hovli(q, lo, hi) { const L = HOVLILAR.map((h, n) => ({ n, h })).filter(({ n, h }) => { const d = abs(h.gx - q.x) + abs(h.gz - q.z); return n !== S.uy.no && d > lo && d < hi; }); if (!L.length) return null; const { n, h } = tan(L); return { k: 'mahalla', ...chet(h.gx, h.gz), ex: h.gx, ez: h.gz, nom: `${n + 1}-hovli`, ga: `${n + 1}-hovliga` }; }
/** k - joy kaliti. q - qayerga yaqini kerak */
function joy(k, q = car, lo = 60, hi = 1100) {
  if (k === 'mahalla') return hovli(q, lo, hi) || hovli(q, 0, 3000); const N = NOM[k]; if (PJ[k]) { const p = PLACES[PJ[k]]; return { k, ...chet(p.x, p.z), ex: p.x, ez: p.z, nom: N[0], ga: N[1] }; }
  if (k === 'xiyobon') { const b = KVARTAL.filter(b => b.t === 'P' || b.t === 'p').sort((a, b) => masofa(a, q) - masofa(b, q))[0]; return { k, ...chet(b.x + 24, b.z + 40, 1), ex: b.x + 24, ez: b.z + 40, nom: N[0], ga: N[1] }; }
  const L = JOM.filter(j => j.t === k).sort((a, b) => masofa(a, q) - masofa(b, q)); if (!L.length) return null; const j = L.find(j => masofa(j, q) > lo) || L[0]; return { k, ...chet(j.x, j.z, j.f), ex: j.x, ez: j.z + j.f * 11, nom: N[0], ga: N[1] };
}

// ---------- yo'lovchilar ----------
const ODAM = { rush: [['m1', 'Sardor'], ['m1', 'Otabek'], ['p_kastyum', 'Davron']], buvi: [['w3', 'Oyposhsha aya'], ['w3', 'Saodat aya'], ['w3', 'Bibijon aya']], tal: [['w1', 'Nilufar'], ['w2', 'Madina'], ['w2', 'Sevara']], say: [['m3', 'Temur'], ['m3', 'Aziz']], boz: [['m4', 'Matnazar aka'], ['m2', 'Hamid aka'], ['m4', 'Quvondiq aka']] };
const QAYER = { rush: ['savdo', 'vokzal', 'aeroport', 'saroy', 'mehmonxona', 'savdouyi'], buvi: ['bozor', 'shifoxona', 'mahalla', 'dori', 'mahalla'], tal: ['maktab', 'kutubxona', 'savdo', 'sport', 'mahalla'], say: ['muzey', 'mehmonxona', 'xiyobon', 'teatr', 'choyxona', 'xiva'], boz: ['bozor', 'bozor', 'mahalla', 'savdouyi', 'choyxona'] };
const GAP = { rush: ['Iltimos, tezroq! Yig‘ilishga kechikyapman.', 'Vaqtim juda ziq, eng qisqa yo‘ldan yuring.'], buvi: ['Shoshilma, bolam. Sekin yursang ham yetamiz.', 'Nabiralarimga somsa olib ketyapman, silkitma-a!'], tal: ['Imtihonga ulgursam bo‘ldi, aka!', 'Stipendiya tushdi, bugun taksida yuraman.'], say: ['Shahringiz juda chiroyli ekan.', 'Bu yerda eng mazali palov qayerda?'], boz: ['Yukxonada pomidor bor, chuqurdan ehtiyot bo‘ling.', 'Bugun savdo zo‘r bo‘ldi, barakalla!'] }, GAPOV = { say: [null, 'say1'] };
const VOY = { B: 'Voy! Ehtiyot bo‘l, bolam!', F: 'Voy! Sekinroq, iltimos!', M: 'Hoy! Ehtiyot bo‘ling, aka!' }, RAHMAT = { B: 'Rahmat, omon bo‘l, bolam!', F: 'Rahmat, yaxshi haydadingiz!', M: 'Rahmat, yaxshi haydadingiz!' };
const dedi = (o, t, ov) => { toast(`${o.ism}: ${t}`); if (ov) gapir(ov); };
const turTanla = () => { const h = S.hour, L = ['rush', 'rush', 'buvi', 'say', 'say', ...(h > 6 && h < 18 ? ['tal', 'tal', 'buvi'] : ['rush']), ...(h > 5 && h < 15 ? ['boz', 'boz'] : [])]; return tan(L); };
const haq = (o, y = 5) => zakazHaq(S, { k: o.k, m: o.m, y, p: o.tur, u: o.u }, ustama(S));

// ---------- buyurtma tuzish ----------
function tuz(k, tayyor) {
  const uz = car.x < -900; let o = null;
  for (let n = 0; n < 24 && !o; n++) {
    if (k === 'yol') { const tur = turTanla(), [kim, ism] = tan(ODAM[tur]), a = tayyor || (uz ? joy('xiva') : random() < .55 ? joy('mahalla', car, 70, 430) : joy(tan(['bozor', 'savdo', 'maktab', 'choyxona', 'mehmonxona', 'shifoxona', 'xiyobon', 'savdouyi', 'dori']), car, 0)), b = a && joy(uz ? tan(['bozor', 'vokzal', 'mehmonxona']) : tan(QAYER[tur]), a, 220, 1100); if (!a || !b || !tayyor && !uz && masofa(a, car) > 650) continue; const m = masofa(a, b); if (m < 180 || m > 2700 || b.k === 'xiva' && random() < .5) continue; o = { k, tur, ism, a, b: [b], m, Y: [[kim, 0]], gu: YOLOVCHI[tur].gu, eh: YOLOVCHI[tur].ehtiyot, sabr: YOLOVCHI[tur].vaqt }; }
    else if (k === 'tun') { const a = joy(tan(['vokzal', 'savdo', 'bozor']), car, 0), L = []; let q = a; for (let i = 0; i < 3; i++) { const h = joy('mahalla', q, 130, 420); if (h) { L.push(h); q = h; } } const m = L.reduce((s, h, i) => s + masofa(i ? L[i - 1] : a, h), 0); o = { k, ism: 'Smena ishchilari', a, b: L, m, Y: [['m4', 0], ['w4', 1], ['m3', 2]], gu: 'M' }; }
    else if (k === 'poyezd') { const b = joy('vokzal'), a = joy('mahalla', b, 420, 900), [kim, ism] = tan(ODAM.rush); o = { k, tur: 'rush', ism, a, b: [b], m: masofa(a, b), Y: [[kim, 0]], gu: 'M' }; }
    else if (k === 'mort') { const a = joy(tan(['bozor', 'savdouyi']), car, 0), b = joy(tan(['muzey', 'mehmonxona', 'teatr']), a, 200); if (masofa(a, b) < 200) continue; o = { k, ism: 'Rustam usta', a, b: [b], m: masofa(a, b), Y: [], yuk: 1, gu: 'M' }; }
    else if (k === 'toy') { const b = joy('toyxona'), a = joy('mahalla', b, 350, 900); o = { k, ism: 'Jamshid', a, b: [b], m: masofa(a, b), Y: [['p_kastyum', 2], ['kelin', 1]], gu: 'F' }; }
  } if (!o) return null; o.m = min(3000, o.m); o.eh ??= ZAKAZ[k].ehtiyot; o.sabr = ZAKAZ[k].vaqt * (k === 'yol' ? o.sabr / 1.3 : 1); return o;
}
/** Doimiy mijozning navbatdagi uchrashuvi */
function hikTuz(k) { const h = HIKOYA[k], q = h.L[S.hik[k] || 0]; if (!q) return null; const a = joy(q.j[0], car, 90, 700), b = joy(q.j[1], a, 200); return { k: 'yol', hik: k, tur: h.ovoz, ism: h.name, a, b: [b], m: min(3000, masofa(a, b)), Y: [[h.kim, 0]], gu: YOLOVCHI[h.ovoz].gu, eh: YOLOVCHI[h.ovoz].ehtiyot, sabr: 1.5, L: q }; }
const hikBor = k => (S.hik[k] || 0) < HIKOYA[k].L.length && daraja(S) >= HIKOYA[k].d, tunmi = () => S.hour >= 20 || S.hour < 6, dam = {};
/** Maxsus buyurtma nega ochilmagan: matn yoki null */
const yopiq = k => { const z = ZAKAZ[k], q = (dam[k] || 0) - Date.now(); return daraja(S) < z.d ? `${z.d}-darajadan ochiladi` : k === 'tun' && !tunmi() ? 'Kechqurun 20:00 dan' : k === 'toy' && (S.hour < 8 || S.hour > 21) ? 'Kunduzi 8:00 dan' : k === 'toy' && mh(S).k > 35 ? 'Avval mashinani yuvdiring' : k !== 'mort' && !toifa(S.car) ? 'Bu mashinaga sig‘maydi' : q > 0 ? `${max(1, round(q / 6e4))} daqiqadan keyin` : null; };

// ---------- kartochka: taklif va baho ----------
const kart = $('taklif'), YUL = '<svg viewBox="0 0 24 24"><path d="M12 2.500l2.900 6 6.600.900-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.900z"/></svg>'; let kartT = 0;
const kartYop = () => { kart.hidden = true; kartT = 0; };
function taklifKor(o) {
  const n = haq(o, 4); kart.className = ''; kart.innerHTML = `<b>${esc(o.hik ? `${o.ism}: doimiy mijoz` : o.k === 'yol' ? `${o.ism}${o.b[0].k === 'xiva' ? ', uzoq safar' : ''}` : ZAKAZ[o.k].name)}</b><p>${esc(o.a.nom)} – ${esc(o.b.at(-1).nom)}</p><p>Sizgacha ${uz(masofa(o.a, car))}, yo‘l ${uz(o.m)}. <strong>${fmt(n)}</strong></p><div><button data-t="1">Olish</button><button data-t="0" class="alt">O‘tkazish</button></div><i></i>`; kart.hidden = false; const i = kart.querySelector('i'); requestAnimationFrame(() => requestAnimationFrame(() => { i.style.transform = 'scaleX(0)'; })); sound(740, .12); setTimeout(() => sound(990, .16), 130);
}
const uz = m => m < 1000 ? `${max(10, round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`;
kart.onclick = e => { const b = e.target.closest('button'), J = G.J; if (!b || J?.t !== 'taksi' || !J.tk) return; const o = J.tk; J.tk = null; kartYop(); if (b.dataset.t === '1') ol(o); else J.w = 2 + random() * 3; hud(); };
function bahoKor(y, r, o, kech) { kart.className = 'baho'; kart.innerHTML = `<div class="yul">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= y ? 'on' : ''}">${YUL}</span>`).join('')}</div><b>${r.n ? `+${fmt(r.n)}` : 'Haq to‘lanmadi'}</b>${r.ch ? `<p>Choychaqa +${fmt(r.ch)}</p>` : ''}<p>${esc(kech ? 'Vaqtida yetib bormadingiz' : y === 5 ? `${o.ism} juda mamnun` : y === 4 ? 'Yaxshi safar bo‘ldi' : y === 3 ? 'O‘rtacha: ravonroq haydang' : 'Yo‘lovchi norozi bo‘ldi')}</p>`; kart.hidden = false; kartT = 4; }

// ---------- odam harakati ----------
const yerY = o => ustida(o.x, o.z) === 'yol' ? 0 : yerda(o.x, o.z, .6, .5);
function bor(o, g, dt, tez = 1.45) { const dx = g.x - o.x, dz = g.z - o.z, d = hypot(dx, dz); if (d < .14) { o.v = 0; return true; } o.v = (o.v || 0) + (tez - (o.v || 0)) * min(1, dt * 6); o.r = wrap(o.r + wrap(atan2(dx, dz) - o.r) * min(1, dt * 8)); const q = min(d, o.v * dt); o.x += dx / d * q; o.z += dz / d * q; return false; }
const chiz = (sl, o, poz = 0) => { G.people.look(sl, o.kim); o.y = yerY(o); G.people.set(sl, o.x, o.y, o.z, o.r, 0, 0, poz, 1); if (o.y < .05 && ustida(o.x, o.z) === 'yol') tosiq.push(o); };
/** Mashinaga nisbatan nuqta: a - oldinga, b - chapga */
const yon = (a, b) => ({ x: car.x + sin(car.h) * a + cos(car.h) * b, z: car.z + cos(car.h) * a - sin(car.h) * b }), ichki = p => { const dx = p.x - car.x, dz = p.z - car.z; return [dx * sin(car.h) + dz * cos(car.h), dx * cos(car.h) - dz * sin(car.h)]; };
/** Eshik (0 oldingi o'ng, 1 orqa o'ng, 2 orqa chap, 3 yukxona) oldigacha yo'l: kuzovni aylanib o'tadi */
function eshikYol(p, i) { const c = CARS[S.car], [a, b] = ichki(p), W = c.W / 2 + .5, L = c.L / 2 + .65; if (i === 3) return abs(b) > c.W / 2 && a > -L ? [[-L, sign(b) * W], [-L, 0]] : [[-L, 0]]; const s = i === 2 ? 1 : -1, e = [i ? -c.L * .16 : c.L * .06, s * W]; if (b * s > 0) return [e]; const o = abs(a + L) < abs(a - L) ? -L : L; return [[o, -s * W], [o, s * W], e]; }
const eshikJ = i => { const c = CARS[S.car]; return i === 3 ? yon(-c.L / 2 - .65, 0) : yon(i ? -c.L * .16 : c.L * .06, (i === 2 ? 1 : -1) * (c.W / 2 + .5)); };
const ketL = []; // tushib, eshigiga ketayotganlar
const ketdi = (o, g, yukli) => { const i = [0, 1, 2, 3].find(i => !ketL.some(k => k.sl === KET + i)) ?? 0; ketL.splice(0, ketL.length, ...ketL.filter(k => k.sl !== KET + i)); ketL.push({ ...o, sl: KET + i, g, t: 0, yukli, q: [] }); };
function ketQadam(dt) { for (const o of [...ketL]) { o.t += dt; const uzoq = hypot(o.x - P.x, o.z - P.z); let b = false; if (o.q.length) { const [a, c] = o.q[0], g = yon(a, c); if (bor(o, g, dt)) o.q.shift(); } else { b = bor(o, { x: o.g.ex, z: o.g.ez }, dt); tos().push(o, .27, .3, 1.6, .4); } if (b || uzoq > 75 || o.t > 14 && uzoq > 34 || o.t > 45) { ketL.splice(ketL.indexOf(o), 1); G.people.hide(o.sl); if (o.yukli && qut) qut.visible = false; continue; } chiz(o.sl, o, o.yukli ? 1 : 0); if (o.yukli) qutQoy(o); } }
let qut = null; const qutQoy = o => { if (!qut) { qut = prop('cardboard_box_01'); scene.add(qut); } qut.visible = true; qut.position.set(o.x + sin(o.r) * .42, o.y + .92, o.z + cos(o.r) * .42); qut.rotation.y = o.r; };
/** Salonda o'tirganlar: oynadan ko'rinadi */
function orinda(o) { o.Y.forEach(([kim, i], n) => { const y = o.O[n]; if (!y || y.b !== 'ich') return; if (!orinQoy(SL + n, kim, carM, car, i + 1)) G.people.hide(SL + n); }); }

// ---------- to'y karvoni ----------
let karvon = null;
function karvonTuz(o) { const { tx, tz, x } = o.a, bx = tx === x, s = bx ? sign(o.a.z - tz) : sign(x - tx), h = bx ? s * PI / 2 : s > 0 ? PI : 0, L = traffic.filter(c => !c.ypx && !c.quv).sort((a, b) => dist(b, car) - dist(a, car)).slice(0, 3); karvon = { L, iz: [], u: [], b: 0, uzoq: 0, gud: 5 }; const E = bx ? [0, s * .9] : [s * .9, 0]; L.forEach((c, i) => { const d = 13 + i * 8.5; Object.assign(c, { x: tx - sin(h) * d + E[0], z: tz - cos(h) * d + E[1], h, v: 0, vx: 0, vz: 0, ox: 0, oz: 0, oh: 0, vw: 0, stop: 0 }); qatordan(c, () => { c.v = 0; }); }); }
function karvonYur() { const k = karvon; if (!k) return; k.b = 1; const N = [...k.L].reverse().map(c => ({ x: c.x, z: c.z })); N.push({ x: car.x, z: car.z }); k.iz = [{ ...N[0], u: 0 }]; for (let i = 1; i < N.length; i++) { const a = N[i - 1], b = N[i], d = dist(a, b), n = max(1, round(d / 1.2)); for (let j = 1; j <= n; j++) izQosh(k, a.x + (b.x - a.x) * j / n, a.z + (b.z - a.z) * j / n); } k.u = k.L.map(c => k.iz.reduce((q, p) => dist(p, c) < dist(q, c) ? p : q).u); k.L.forEach((c, i) => qatordan(c, dt => ergash(dt, c, i))); }
const izQosh = (k, x, z) => { const l = k.iz.at(-1); k.iz.push({ x, z, u: l.u + hypot(x - l.x, z - l.z) }); if (k.iz.length > 400) k.iz.shift(); };
function ergash(dt, c, i) { // iz bo'ylab yuradi: tezlik oshsa oraliq ham uzayadi
  const k = karvon; if (!k) return; const U = k.iz.at(-1).u, mo = U - (7.6 + abs(car.v) * .42) * (i + 1); let tgt = clamp(max(0, car.v) + (mo - k.u[i]) * .8, 0, 17); if (mo - k.u[i] < .3 && car.v < .5) tgt = 0; const s0 = sin(c.h), k0 = cos(c.h); for (const t of traffic) { if (k.L.includes(t) || !t.kor) continue; const ex = t.x - c.x, ez = t.z - c.z, f = ex * s0 + ez * k0; if (f > 0 && f < 7 && abs(ex * k0 - ez * s0) < 1.8) tgt = 0; } c.v += clamp(tgt - c.v, -9 * dt, 4.5 * dt); if (c.v < .04) c.v = 0; k.u[i] += c.v * dt;
  const qidir = u => { let a = 0, b = k.iz.length - 1; while (b - a > 1) { const m = a + b >> 1; k.iz[m].u <= u ? a = m : b = m; } const p = k.iz[a], q = k.iz[b], w = clamp((u - p.u) / max(.01, q.u - p.u), 0, 1); return [p.x + (q.x - p.x) * w, p.z + (q.z - p.z) * w]; }; const [x, z] = qidir(k.u[i] - 1.3), [X, Z] = qidir(k.u[i] + 1.3); if (hypot(X - x, Z - z) > .4) c.h = wrap(c.h + wrap(atan2(X - x, Z - z) - c.h) * min(1, dt * 9)); c.x = (x + X) / 2; c.z = (z + Z) / 2;
}
const karvonTugat = () => { if (!karvon) return; const L = karvon.L; karvon = null; for (const c of L) if (hypot(c.x - P.x, c.z - P.z) < 160) qatorga(c); else { c.quv = null; c.x = c.z = 1e5; } };

// ---------- mashinadagi bezaklar: taksi belgisi va to'y lentasi ----------
let belgi = null, lenta = null, lentaK = '';
const usti = (x, z) => kuzovUsti(carM, x, z);
function belgiQoy(k) {
  if (!k || !carM?.children[0]?.geometry || G.J?.o?.k === 'toy') { belgi?.removeFromParent(); return; } if (belgi?.parent === carM) { belgi.material[4].emissiveIntensity = belgi.material[5].emissiveIntensity = .15 + G.night * 1.1; return; }
  if (!belgi) { const c = document.createElement('canvas'); c.width = 256; c.height = 72; const x = c.getContext('2d'); x.fillStyle = '#ffc61a'; x.fillRect(0, 0, 256, 72); for (let i = 0; i < 16; i++) for (const j of [0, 1]) { x.fillStyle = (i + j) % 2 ? '#15171a' : '#fff'; x.fillRect(i * 16, 54 + j * 9, 16, 9); } x.fillStyle = '#15171a'; x.font = '800 44px Rubik,Arial'; x.textAlign = 'center'; x.fillText('TAKSI', 128, 44); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const yon = new T.MeshStandardMaterial({ color: 0xffc61a, roughness: .4 }), old = () => new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .15, roughness: .4 }); belgi = new T.Mesh(new T.BoxGeometry(.5, .14, .15), [yon, yon, yon, yon, old(), old()]); belgi.castShadow = true; }
  const L = CARS[S.car].L; let y = null, z = 0; for (const q of [-.02, -.06, .02]) { y = usti(0, L * q); if (y > 1) { z = L * q; break; } } if (!(y > .9)) return; belgi.position.set(0, y + .06, z); carM.add(belgi);
}
function lentaQoy(k) {
  if (!k) { lenta?.removeFromParent(); lenta = null; return; } if (lenta?.parent === carM && lentaK === S.car || !carM?.children[0]?.geometry) return; lenta?.removeFromParent(); lentaK = S.car; lenta = new T.Group; const c = CARS[S.car], M = new T.MeshStandardMaterial({ color: 0xd61f4c, roughness: .35, side: T.DoubleSide }), OQ = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .45 }), p = [], ix = [];
  for (const s of [1, -1]) { let n = 0; for (let i = 0; i <= 16; i++) { const w = i / 16, z = c.L * (.485 - .26 * w), x = s * c.W * .36 * w, y = usti(x, z); if (y === null || y < .45) continue; const b = p.length / 3; p.push(x - .035, y + .012, z, x + .035, y + .012, z); if (n++) ix.push(b - 2, b, b - 1, b - 1, b, b + 1); } } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); lenta.add(new T.Mesh(g, M));
  const gul = (x, z, r, m) => { const y = usti(x, z); if (y === null) return; for (const [mat, a] of [[M, 0], [OQ, 1]]) { const q = new T.InstancedMesh(new T.IcosahedronGeometry(.034, 1), mat, m), D = new T.Object3D; for (let i = 0; i < m; i++) { const f = (i * 2 + a) * 2.4, l = r * Math.sqrt((i + a * .5) / m); D.position.set(x + sin(f) * l, y + .03 + (1 - l / r) * .06, z + cos(f) * l); D.updateMatrix(); q.setMatrixAt(i, D.matrix); } q.castShadow = true; lenta.add(q); } }; gul(0, c.L * .4, .17, 14); for (const s of [1, -1]) gul(s * c.W * .35, c.L * .23, .08, 5); carM.add(lenta);
}

// ---------- ish kuni ----------
let JO = null; const oxirgi = {}; // oxirgi: doimiy mijoz qachon qo'ng'iroq qilgani
/** Taksi ishini boshlaydi. o - darrov olinadigan buyurtma */
function boshla(o) { if (G.J?.t !== 'taksi') { if (G.J) return toast('Avval ishni tugating'); if (mode.trip) return toast('Taksi Urganchda ishlaydi'); if (charchagan()) return; if (!toifa(S.car) && o?.k !== 'mort') return toast('Bu mashinaga yo‘lovchi sig‘maydi. Garajdan boshqasini tanlang'); G.J = { t: 'taksi', b: 'kut', o: null, w: 3, hw: 6, his: 100, car: S.car, son: 0, pul: 0 }; toast('Taksi ishi boshlandi. Omad!'); } close(); G.nav = null; if (o) ol(o); hud(); }
export function taksiTugat() { const J = G.J?.t === 'taksi' ? G.J : JO; if (G.J === J) G.J = null; tozala(J); JO = null; hud(); }
function tozala(J) { for (let i = SL; i <= HL; i++) G.people.hide(i); if (J) J.h = null; kartYop(); karvonTugat(); belgiQoy(0); lentaQoy(0); if (qut && !ketL.some(k => k.yukli)) qut.visible = false; G.yolovchi = false; }
function ol(o) { const J = G.J; if (J?.t !== 'taksi' || J.o || !o) return; if (J.h) { G.people.hide(HL); J.h = null; } J.tk = null; kartYop(); J.o = o; J.i = 0; J.his = 100; J.b = 'bor'; J.kut = masofa(o.a, car) / 7 + 75; J.tur = 0; o.O = o.Y.map(([kim], n) => ({ kim, x: o.a.x + (o.a.r === 0 || o.a.r === PI ? n * .8 : 0), z: o.a.z + (o.a.r === 0 || o.a.r === PI ? 0 : n * .8), r: o.a.r, b: 'kut' })); if (o.yuk) o.O = [{ kim: 'm2', x: o.a.x, z: o.a.z, r: o.a.r, b: 'kut', yuk: 1 }]; for (const y of o.O) tos().push(y, .3, .3, 1.6, .4); if (o.k === 'toy') karvonTuz(o); if (o.hik) oxirgi[o.hik] = Date.now(); toast(o.hik ? `${o.ism} kutyapti: ${o.a.nom}` : 'Buyurtma olindi. Yo‘lovchi yoniga boring'); hud(); }
/** Buyurtma bekor bo'ldi. sabab - yozuv */
function bekor(sabab) { const J = G.J, o = J?.o; if (!o) return; if (J.b === 'yur' || J.b === 'chiq') for (const [n, y] of o.O.entries()) if (y.b === 'ich') { const e = eshikJ(o.Y[n]?.[1] ?? 0); ketdi({ kim: y.kim, ...e, r: car.h }, { ex: e.x + sin(car.h + 2) * 30, ez: e.z + cos(car.h + 2) * 30 }); } for (let i = SL; i < HL; i++) G.people.hide(i); if (qut) qut.visible = false; J.o = null; J.b = 'kut'; J.w = 4; G.yolovchi = false; karvonTugat(); lentaQoy(0); if (sabab) toast(sabab); hud(); }
export const taksiTugma = () => { const J = G.J; if (J.b === 'tush') return; if (J.o) return open('Buyurtmani bekor qilasizmi?', `<p>${G.yolovchi ? 'Yo‘lovchi shu yerda tushib qoladi, haq to‘lanmaydi.' : 'Yo‘lovchi boshqa taksi chaqiradi.'}</p><div class="btns">${bt('txBekor', 'Ha, bekor qilish')}${bt('txYop', 'Yo‘q', '', 0, 1, 'alt')}</div>`); const n = J.son, p = J.pul; taksiTugat(); toast(n ? `Bugungi ish: ${n} safar, ${fmt(p)} so‘m` : 'Taksi ishi tugadi'); };
/** Xavfsiz to'xtagan: tezlik nolga yaqin va .35 soniya o'tgan */
const toxtadi = (J, dt) => { J.tur = abs(car.v) < .7 ? (J.tur || 0) + dt : 0; return J.tur > .35; };
const kerakJoy = J => J.b === 'bor' || J.b === 'chiq' ? J.o.a : J.o.b[J.i];
export const taksiNishon = () => { const J = G.J; if (!J.o) return G.nav || (J.h ? { x: J.h.x, z: J.h.z, name: 'Yo‘lovchi' } : null); if (!mode.in) return car; const j = kerakJoy(J); return { x: j.tx, z: j.tz, name: j.nom }; };
export function taksiYozuvi() {
  const J = G.J, o = J.o, v = t => `${floor(max(0, t) / 60)}:${String(floor(max(0, t) % 60)).padStart(2, '0')}`; if (!mode.in && J.b !== 'gap') return ['Taksi', 'Mashinangizga o‘tiring', o ? 'Bekor qilish' : 'Ishni tugatish']; if (!o) return ['Taksi', J.h ? 'Oldinda odam qo‘l ko‘taryapti. Yonida to‘xtang' : 'Buyurtma kutilyapti. Ko‘chada aylanib turing', 'Ishni tugatish'];
  const j = kerakJoy(J), d = masofa(j, car); if (J.b === 'bor') return ['Taksi', `${o.yuk ? 'Yukni oling' : o.ism}: ${j.nom}, ${uz(d)}. ${v(J.kut)} kutadi`, 'Bekor qilish']; if (J.b !== 'yur') return ['Taksi', J.b === 'tush' ? 'Yo‘lovchi tushyapti' : o.yuk ? 'Yuk ortilyapti, kuting' : 'Yo‘lovchi o‘tiryapti, kuting', J.b === 'tush' ? '' : 'Bekor qilish'];
  return ['Taksi', `${o.b.length > 1 ? `${J.i + 1} / ${o.b.length}: ` : ''}${j.ga}, ${uz(d)}. ${J.vaqt > 0 ? v(J.vaqt) + ' qoldi' : 'Kechikdingiz'}. Kayfiyati ${J.his >= 86 ? 'a’lo' : J.his >= 70 ? 'yaxshi' : J.his >= 50 ? 'o‘rtacha' : 'yomon'}`, 'Bekor qilish'];
}
/** Yo'lovchining kayfiyati tushadi. n - necha ball, matn va ovoz - gapi */
let jimT = 0; function xafa(n, t, ov) { const J = G.J; if (J?.t !== 'taksi' || J.b !== 'yur') return; J.his = max(0, J.his - n * J.o.eh); if (t && jimT <= 0) { jimT = 5; dedi(J.o, t, ov); } }
G.zarbaBoldi = z => { const o = G.J?.o; if (o) xafa(min(40, z * 3.4), o.yuk ? null : VOY[o.gu], 'ouch' + o.gu); if (o?.yuk && G.J.b === 'yur') toast('Idishlar jaranglab ketdi! Ehtiyot bo‘ling'); };
G.qoidaBuzdi = () => { const o = G.J?.o; if (o && !o.yuk) xafa(7, o.tur === 'rush' ? 'Shoshyapman, lekin tirik yetib boraylik!' : 'Qoidani buzmang, iltimos.'); else xafa(3); };

let v0 = 0, w0 = 0, tezT = 0;
export function taksiQadam(dt) {
  jimT -= dt; if (kartT > 0 && (kartT -= dt) <= 0 && !G.J?.tk) kartYop(); if (ketL.length) ketQadam(dt); const J = G.J?.t === 'taksi' ? G.J : null; if (J !== JO) { if (JO) tozala(JO); JO = J; } if (!J) return; if (mode.trip || mode.fall) return taksiTugat(); if (J.car !== S.car) { if (J.o) bekor('Mashina almashdi, buyurtma bekor bo‘ldi'); J.car = S.car; if (!toifa(S.car)) { taksiTugat(); return toast('Bu mashinada taksi qilib bo‘lmaydi'); } }
  const o = J.o; belgiQoy(1); lentaQoy(o?.k === 'toy' && (J.b !== 'bor' || dist(o.a, car) < 60)); G.yolovchi = !!o && !o.yuk && J.b !== 'bor';
  if (!o) return kutish(J, dt); const j = kerakJoy(J), d = dist(j, car);
  if (J.b === 'bor') { // yo'lovchi yo'lkada kutyapti
    J.kut -= dt; const yaq = d < 75; o.O.forEach((y, n) => { if (!yaq) return G.people.hide(SL + n); y.r = d < 45 ? wrap(y.r + wrap(atan2(car.x - y.x, car.z - y.z) - y.r) * min(1, dt * 4)) : y.r; chiz(SL + n, y, y.yuk ? 1 : n === 0 && d < 45 && d > 7 ? 2 : 0); if (y.yuk) qutQoy(y); }); if (o.yuk && !yaq && qut) qut.visible = false; if (J.kut < 0 && d > 20) return bekor(o.yuk ? 'Yuk egasi boshqa mashina topdi' : 'Yo‘lovchi boshqa taksiga ketdi');
    if (!mode.in || d > YQN || !toxtadi(J, dt) || ypxBor()) return; if (o.L && !o.gapdi) { J.b = 'gap'; o.gapdi = 1; return hikGap(J, o); } return minsin(J);
  }
  if (J.b === 'gap') { o.O.forEach((y, n) => chiz(SL + n, y, 8)); if (!G.gap) minsin(J); return; }
  if (J.b === 'chiq') {
    if (abs(car.v) > 1.6) { if (o.O.every(y => y.b !== 'ich')) { J.b = 'bor'; J.tur = 0; J.kut = max(J.kut, 40); o.O.forEach(y => { y.b = 'kut'; }); toast('Yo‘lovchi hali o‘tirmadi. To‘xtab turing'); return; } }
    let hamma = true; o.O.forEach((y, n) => { if (y.b === 'ich' || y.b === 'ket') return; hamma = false; const [a, b] = y.q[0], g = yon(a, b), yet = abs(car.v) < .6 && bor(y, g, dt, o.tur === 'buvi' ? 1.05 : 1.5); chiz(SL + n, y, y.yuk ? 1 : 0); if (y.yuk) qutQoy(y); if (!yet) return; y.q.shift(); if (y.q.length) return; if (y.yuk) { y.b = 'ket'; qut.visible = false; G.people.hide(SL); bagajT(); ketdi({ kim: y.kim, x: y.x, z: y.z, r: y.r }, o.a); } else { y.b = 'ich'; eshikT(); } }); orinda(o); if (hamma) jona(J); return;
  }
  orinda(o); if (J.b === 'tush') { J.tt -= dt; if (J.tt <= 0) { if (J.i + 1 < o.b.length) { J.i++; J.b = 'yur'; J.tur = 0; vaqtBer(J); toast(`Keyingisi: ${o.b[J.i].ga.toLowerCase()}`); } else yakun(J); } return; }
  // yo'lda
  if (!G.gap) J.vaqt -= dt; const ax = clamp((car.v - v0) / max(dt, .001) * sign(car.v || 1), -30, 30), yo = abs(car.w * car.v); v0 = car.v; w0 += (max(0, -ax - 11) * .8 + max(0, ax - 8.6) + max(0, yo - 9) - w0) * min(1, dt * 6); if (w0 > .4) xafa(w0 * dt * 3, w0 > 2.4 ? o.yuk ? null : VOY[o.gu] : null, 'ouch' + o.gu); else J.his = min(100, J.his + dt * .35);
  const kmh = abs(car.v) * 3.6; J.ot = (J.ot || 0) + dt; if (o.tur && !o.hik && !J.g1 && J.ot > 2.4) { J.g1 = 1; dedi(o, GAP[o.tur][0], (GAPOV[o.tur] || [])[0] === null ? null : o.tur + 0); } if (o.tur && !o.hik && J.g1 && !J.g2 && o.m > 380 && d < o.m * .55 && jimT <= 0) { J.g2 = 1; dedi(o, GAP[o.tur][1], o.tur + 1); }
  if (karvon) { const k = karvon, l = k.iz.at(-1); if (l && car.v > .3 && dist(l, car) > 1.2) izQosh(k, car.x, car.z); tezT = kmh > 52 ? tezT + dt : max(0, tezT - dt); if (tezT > 1.6) { tezT = 0; J.his = max(0, J.his - 12); toast('Sekinroq: karvon ortda qolyapti'); } if ((k.gud -= dt) < 0) { k.gud = 5 + random() * 8; gudokQisqa(.22, .16); setTimeout(() => gudokQisqa(.4, .16), 330); } }
  if (d < YQN + (karvon ? 3 : 0) && toxtadi(J, dt)) tushsin(J);
}
/** Bo'sh yurganda: ilova buyurtma beradi yoki ko'chada odam qo'l ko'taradi */
function kutish(J, dt) {
  if (!mode.in) { if (J.h) { G.people.hide(HL); J.h = null; } return; } if (G.gap || ypxBor()) return; const h = J.h;
  if (J.tk) { if ((J.tkT -= dt) < 0) { J.tk = null; kartYop(); J.w = 3 + random() * 4; } } else if (!h && (J.w -= dt) < 0 && !ochiq()) { const H = Object.keys(HIKOYA).filter(k => hikBor(k) && Date.now() - (oxirgi[k] || 0) > 24e4), M = ['tun', 'poyezd', 'mort', 'toy'].filter(k => !yopiq(k)); let o = null; if (car.x > -900) { if (H.length && random() < .4) { const k = tan(H); oxirgi[k] = Date.now(); o = hikTuz(k); } else if (M.length && J.son && random() < .22) o = tuz(tan(M)); } o ||= tuz('yol'); if (!o) { J.w = 3; return; } J.tk = o; J.tkT = 15; taklifKor(o); }
  // qo'l ko'targan odam: harakat yo'nalishida, o'ng tomonda
  if (!h) { if (J.tk || (J.hw -= dt) > 0 || abs(car.v) < 4 || hudud(car.x, car.z) !== 'shahar') return; J.hw = 2; const s = sin(car.h), k = cos(car.h), bx = abs(s) > .95, by = abs(k) > .95; if (!bx && !by) return; const l = yaqL(bx ? car.z : car.x); if (abs((bx ? car.z : car.x) - l) > RW) return; const ol = 75 + random() * 45, a = (bx ? car.x + sign(s) * ol : car.z + sign(k) * ol), y = yaqL(a); if (abs(a - y) < 20 || abs(a) > CHET - 20 || !bx && abs(a - 60) < 20) return; const q = bx ? { x: a, z: l + sign(s) * 7.4, r: s > 0 ? PI : 0 } : { x: l - sign(k) * 7.4, z: a, r: k > 0 ? PI / 2 : -PI / 2 }, tur = turTanla(), [kim, ism] = tan(ODAM[tur]); if (tamirda(q.x, q.z)) return; const p = { ...q }; tos().push(p, .3, .3, 1.6, .4); if (hypot(p.x - q.x, p.z - q.z) > .8) return; J.h = { ...p, kim, ism, tur, hx: bx ? sign(s) : 0, hz: bx ? 0 : sign(k) }; J.hw = 16 + random() * 22; return; }
  const d = dist(h, car); chiz(HL, h, 2); h.r = wrap(h.r + wrap(atan2(car.x - h.x, car.z - h.z) - h.r) * min(1, dt * 3)); const ot = (car.x - h.x) * h.hx + (car.z - h.z) * h.hz; if (d > 150 || ot > 38) { G.people.hide(HL); J.h = null; return; } if (d < YQN && toxtadi(J, dt)) savdolash(J, h);
}
/** Ko'chadagi yo'lovchi bilan kelishish */
function savdolash(J, h) {
  let o = null; const a = { k: 'kocha', x: h.x, z: h.z, tx: h.x, tz: h.z, r: h.r, ex: h.x, ez: h.z, nom: 'Shu yer', ga: '' }; for (let n = 0; n < 30 && !o; n++) { const q = joy(tan(QAYER[h.tur]), a, 220, 1000), m = q && masofa(a, q); if (m > 200 && m < 1900) o = { k: 'yol', tur: h.tur, ism: h.ism, a, b: [q], m, Y: [[h.kim, 0]], gu: YOLOVCHI[h.tur].gu, eh: YOLOVCHI[h.tur].ehtiyot, sabr: YOLOVCHI[h.tur].vaqt, kocha: 1 }; } if (!o) { G.people.hide(HL); J.h = null; return; }
  J.tk = null; kartYop(); J.h = null; G.people.hide(HL); const q = () => ({ x: h.x, z: h.z, y: yerY(h) }), n = haq(o, 4), n2 = haq({ ...o, u: 1 }, 4), y = { ...h }; J.gapda = y; let ok = false; const oldi = u => { ok = true; if (u) o.u = 1; ol(o); o.O = [{ kim: h.kim, x: h.x, z: h.z, r: h.r, b: 'kut' }]; minsin(J); }, g = (matn, jav, ov) => gap({ kim: h.ism, kasb: 'Yo‘lovchi', matn, jav, q, ovoz: ov, yopildi() { G.people.hide(HL); if (!ok) { ketdi({ kim: h.kim, x: h.x, z: h.z, r: h.r }, { ex: h.x + (h.hx ? 40 : 0), ez: h.z + (h.hz ? 40 : 0) }); J.w = min(J.w, 5); J.hw = 14; } } });
  const men = h.tur === 'buvi' ? 'bolam' : 'aka'; chiz(HL, h, 8); g(`Assalomu alaykum, ${men}! ${o.b[0].ga} olib borasizmi? ${fmt(n)} so‘m beraman.`, [['Mayli, o‘tiring', () => oldi(0)], [`${fmt(n2)} bo‘lsa boraman`, () => { if (random() < .5 + (reyting(S) > 4.5 ? .2 : 0)) g(tan(['Xo‘p, mayli, kelishdik.', 'Ha, bo‘pti. Faqat ehtiyot yuring.']), [['Marhamat, o‘tiring', () => oldi(1)]]); else g(`Yo‘q, qimmat-ku. ${fmt(n)} dan ortiq bermayman.`, [['Mayli, shunga boramiz', () => oldi(0)], ['Unda uzr', () => toast('Kelisha olmadingiz')]]); }], ['Uzr, yo‘lim boshqa', () => toast('Yo‘lovchi boshqa taksi kutadi')]]);
}
function hikGap(J, o) { const L = o.L, q = () => ({ x: o.O[0].x, z: o.O[0].z, y: yerY(o.O[0]) }), k = { kim: o.ism, kasb: `Doimiy mijoz, ${(S.hik[o.hik] || 0) + 1}-uchrashuv`, q }; gap({ ...k, matn: L.t, jav: L.a.map((a, i) => [a, () => gap({ ...k, matn: L.r[i], jav: [[`${o.b[0].ga} ketdik`, () => {}]] })]) }); }
/** Yo'lovchilar mashinaga yura boshlaydi */
function minsin(J) { const o = J.o; J.b = 'chiq'; J.tur = 0; o.O.forEach((y, n) => { y.q = eshikYol(y, y.yuk ? 3 : o.Y[n][1]); y.v = 0; }); const kir = mh(S).k; if (kir > 65 && !o.yuk) { J.his = 90; toast(`${o.ism}: mashinangiz ancha kir ekan`); } }
const vaqtBer = J => { const o = J.o, a = J.i ? o.b[J.i - 1] : o.a; J.vaqt = masofa(a, o.b[J.i]) / 9 * o.sabr + 30; J.kech = J.kech || false; };
function jona(J) { const o = J.o; J.b = 'yur'; J.i = 0; J.ot = 0; J.g1 = J.g2 = 0; J.kech = false; J.tur = 0; v0 = car.v; w0 = 0; vaqtBer(J); karvonYur(); G.yolovchi = !o.yuk; toast(o.yuk ? `Yuk ortildi. ${o.b[0].ga} ehtiyot yetkazing` : o.k === 'toy' ? 'Karvon yo‘lga chiqdi. 50 dan oshmang' : `${o.b[0].ga} ketdik`); hud(); }
/** Manzil: kimdir tushadi (tungi smenada bittadan) */
function tushsin(J) {
  const o = J.o, j = o.b[J.i]; if (J.vaqt < 0) J.kech = true; J.b = 'tush'; J.tt = 1.3; if (o.yuk) { bagajT(); ketdi({ kim: 'm1', ...eshikJ(3), r: car.h }, j, 1); return; } const n = o.b.length > 1 ? [J.i] : o.O.map((_, i) => i); for (const i of n) { const y = o.O[i], e = o.Y[i][1]; y.b = 'ket'; G.people.hide(SL + i); setTimeout(eshikT, n.indexOf(i) * 260); const p = { kim: y.kim, ...eshikJ(e), r: car.h + (e === 2 ? PI / 2 : -PI / 2) }; ketdi(p, j); const c = CARS[S.car], b = ichki(j)[1], s = e === 2 ? 1 : -1; if (b * s < 0) ketL.at(-1).q = [[-c.L / 2 - .7, s * (c.W / 2 + .5)], [-c.L / 2 - .7, -s * (c.W / 2 + .7)]]; }
}
function yakun(J) {
  const o = J.o, h = J.his, y = max(1, (h >= 86 ? 5 : h >= 70 ? 4 : h >= 50 ? 3 : h >= 30 ? 2 : 1) - (J.kech ? 1 : 0)), a = o.hik ? { t: 'hikoya', k: o.hik, m: o.m, y } : { t: 'zakaz', k: o.k, m: o.m, y, j: o.b.at(-1).k, p: o.tur, ...(J.kech && { kech: 1 }), ...(o.u && { u: 1 }) }, r = bajar(a); J.o = null; J.b = 'kut'; J.w = 3 + random() * 5; J.hw = 12; G.yolovchi = false; for (let i = SL; i < HL; i++) G.people.hide(i); if (o.k !== 'yol') dam[o.k] = Date.now() + 18e4; if (o.k === 'toy') { gudokQisqa(.6, .3); setTimeout(karvonTugat, 2500); setTimeout(() => lentaQoy(0), 9000); }
  sarf(3); if (r.er) return; J.son++; J.pul += r.n + (r.ch || 0); kirim(r.n + (r.ch || 0)); bahoKor(y, { n: r.n, ch: r.ch || 0 }, o, J.kech); if (y > 3 && !o.yuk) gapir('thx' + o.gu); if (y > 3 && o.k === 'yol') toast(`${o.ism}: ${RAHMAT[o.gu]}`); if (r.sovga) setTimeout(() => open('Sovg‘a', `<p><b>${esc(o.ism)}</b> bilan hikoyangiz yakuniga yetdi.</p><p>${esc(r.sovga)}.</p><button id="ok">Rahmat</button>`) || ($('ok').onclick = close), 2600); hud();
}

// ---------- taksi sahifasi ----------
export function taksi() {
  const J = G.J?.t === 'taksi' ? G.J : null, t = toifa(S.car), r = reyting(S), band = !!J?.o; open('Taksi', `<p>${S.hs.ybn ? `Bahoyingiz <b>${r.toFixed(2).replace('.', ',')}</b>, ${S.hs.ybn} ta safar.` : 'Hali safaringiz yo‘q. Birinchi yo‘lovchini oling.'} ${CARS[S.car].name}: ${t ? `${t[1]} toifasi${t[2] > 1 ? `, haq ${round((t[2] - 1) * 100)}% baland` : ''}` : 'yo‘lovchi sig‘maydi'}.</p><div class="btns">${bt('txIsh', J ? 'Ishni tugatish' : 'Ishni boshlash', '', band)}</div><p>Ilova buyurtma yuboradi, ko‘chada esa odamlar qo‘l ko‘taradi. Ravon haydang: keskin tormoz, zarba va qoidabuzarlik bahoni tushiradi. 5 yulduzga choychaqa ham beriladi.</p>`
    + '<h3>Maxsus buyurtmalar</h3>' + ['tun', 'poyezd', 'mort', 'toy'].map(k => { const y = yopiq(k); return row(ZAKAZ[k].name, ZAKAZ[k].note, bt('txOl', y || 'Olish', k, !!y || band)); }).join('')
    + '<h3>Doimiy mijozlar</h3>' + Object.entries(HIKOYA).map(([k, h]) => { const q = S.hik[k] || 0, n = h.L.length, tt = q >= n; return row(h.name, tt ? `Hikoya tugadi. ${h.sovga}` : `${q} / ${n} uchrashuv. Yakunida sovg‘asi bor`, tt ? '' : bt('txHik', daraja(S) < h.d ? `${h.d}-daraja` : 'Borish', k, daraja(S) < h.d || band)); }).join('')
    + `<h3>Toifalar</h3><p>${TOIFA.map((q, i) => `${q[1]}: ${i ? `${short(q[0])} so‘mdan qimmat mashina, haq ${round((q[2] - 1) * 100)}% baland` : 'istalgan mashina'}`).join('. ')}.</p>`);
}
Object.assign(tugma, { taksi, txIsh() { if (G.J?.t === 'taksi') { close(); taksiTugma(); } else boshla(); }, txOl(k) { if (!yopiq(k)) { const o = tuz(k); o ? boshla(o) : toast('Hozir buyurtma yo‘q'); } }, txHik(k) { if (hikBor(k)) { const o = hikTuz(k); o && boshla(o); } }, txBekor() { close(); bekor('Buyurtma bekor qilindi'); }, txYop: close });
/** Oddiy safar haqi: eng kam va eng ko'p (Ish topish ro'yxati uchun) */
export const taksiHaq = () => { const n = m => fmt(zakazHaq(S, { k: 'yol', m, y: 5 }, ustama(S))); return `Bitta safar ${n(250)}–${n(1100)} so‘m, choychaqa ham bor`; };
export const taksiSinov = { tuz, hikTuz, joy, ol, NOM, chet, usti, ketL, karvon: () => karvon, haq, dam };
