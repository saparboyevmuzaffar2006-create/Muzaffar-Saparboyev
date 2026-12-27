// Mashina parvarishi: shoxobchada quyish, jihozlar do'koni, avtoservis, o'z mashinasini yuvdirish, evakuator, «Mashinam» sahifasi
import { CARS, PLACES, fmt, short } from './data.js';
import { YQ, QISM, YUVISH_NARX, EVAK_NARX } from './data15.js';
import { mh, elektr, ballon, yukJoy, yoqHol, tuzatNarx } from './qoida15.js';
import { yukSoni } from './qoida.js';
import { SHOXOB, USTAXONA, MOYKALAR, yaqinShox } from './joy15.js';
import { S, G, P, car, mode, $, dist, round, floor, random, sin, cos, PI, lerp, clamp, hypot, tugma, ishda } from './umumiy.js';
import { cam } from './sahna.js';
import { open, close, bt, row, toast, bajar, xarid, float } from './ekran.js';
import { sound } from './tovush.js';
import { zarra } from './zarra.js';
import { carM, mashinaQoy } from './mashina.js';
import { yerda } from './yurish.js';
import { hud } from './hud.js';
const n1 = v => v < 10 ? v.toFixed(1).replace('.', ',') : round(v), yaqin = (j, r = 16) => dist(car, j) < r;

// ---------- qisqa sahna: ustalar yoki moyka ishlayotganda kamera chetdan ko'rsatadi ----------
/** o: T - davomi, cam: [x,y,z, qarash x,y,z], qadam(k 0..1, dt), oxir() */
export function sahnacha(o) { close(); G.sc = { t: 0, ...o }; car.v = car.vl = car.w = car.gas = 0; $('hud').classList.add('kino'); G.panelda?.(); }
export function sahnaQadam(dt) { const s = G.sc; s.t += dt; const k = clamp(s.t / s.T, 0, 1), c = s.cam; s.qadam(k, dt, s); cam.position.set(c[0] + (c[6] || 0) * k, c[1], c[2] + (c[7] || 0) * k); cam.lookAt(c[3], c[4], c[5]); if (k >= 1) { G.sc = null; $('hud').classList.remove('kino'); G.people.hide(43); s.oxir(); if (mode.in) { P.x = car.x; P.z = car.z; } G.birinchi = true; G.camY = car.h; hud(); } }
const usta = (x, z, r, p = 3) => { G.people.look(43, 'p_usta'); G.people.set(43, x, yerda(x, z, .4), z, r, 0, 0, p); };

// ---------- shoxobcha ----------
let shox = SHOXOB[0];
export function shoxobcha(s = shox) {
  shox = s; const m = mh(S), E = elektr(S.car), y = yaqin(s, 18), T = CARS[S.car].tank, b = S.fuel[S.car] ?? 0, narx = [...s.t].map(k => `${YQ[k].name} ${fmt(YQ[k].price)}`).join(', ');
  const q = (k, bori, sig) => row(YQ[k].name, `${fmt(YQ[k].price)} so‘m / ${YQ[k].birlik}. ${k === 'b' ? 'Bakda' : k === 'e' ? 'Batareyada' : 'Ballonda'} ${n1(bori)} / ${sig}`, `<div class="btns">${bt('quy', `10 ${YQ[k].birlik}`, k, !y || sig - bori < .5, 10, 'alt')}${bt('quy', 'To‘ldirish', k, !y || sig - bori < .5, 999)}</div>`);
  let h = `<p>${y ? '' : 'Mashinangizni kolonka yoniga olib keling. '}Narxlar: ${narx.toLowerCase()} so‘m.</p>`, bor = 0;
  for (const k of s.t) { if (k === 'b' && !E) { h += q('b', b, T); bor++; } else if (k === 'e' && E) { h += q('e', b, T); bor++; } else if ((k === 'p' || k === 'm') && m.g === k) { h += q(k, m.gl, ballon(S.car, k)); bor++; } else if ((k === 'p' || k === 'm') && !E && !m.g) h += row(YQ[k].name, `${fmt(YQ[k].price)} so‘m / ${YQ[k].birlik}. Mashinangizda ${YQ[k].name.toLowerCase()} uskunasi yo‘q`, bt('go', 'Jihoz do‘koni', 'ehtiyot', 0, 1, 'alt')); }
  const kerak = E ? 'e' : m.g || 'b'; if (!bor || !s.t.includes(kerak)) { const o = yaqinShox(P.x, P.z, kerak); h += `<p>${YQ[kerak].name} bu yerda yo‘q.</p>` + bt('go', `${YQ[kerak].name} shoxobchasiga yo‘l`, o.k); } if (m.g) h += almashQator(); open(s.name, h);
}
const almashQator = () => { const m = mh(S), g = YQ[m.g].name; return row(`Hozir ${m.f ? g.toLowerCase() + 'da' : 'benzinda'} yuryapti`, m.f ? 'Gaz tugasa, benzinga o‘zi o‘tadi' : `${g} arzonroq`, bt('yoqtur', m.f ? 'Benzinga o‘tish' : `${g}ga o‘tish`)); };
/** Gaz va benzinni almashtirish: panelda ham, asboblar yonidagi tugmada ham */
export function yoqAlmash() { const m = mh(S); if (!m.g) return; const f = m.f ? 0 : 1; if (f && m.gl < .1) return toast(`${YQ[m.g].name} tugagan. Shoxobchada quying`); if (!bajar({ t: 'yoqtur', f }).er) { sound(420, .06, 'square', .04); toast(f ? `${YQ[m.g].name}ga o‘tdi` : 'Benzinga o‘tdi'); } }

// ---------- jihozlar do'koni ----------
export const jihozlar = () => open('Avto jihozlar', `<p>Jihozni shu yerdan olasiz, avtoservisda mashinaga o‘rnatishadi. Sizda ${fmt(S.money)} so‘m bor.</p>` + Object.entries(QISM).map(([k, f]) => row(f.name, `${f.note}.${S.qism[k] ? ` Omborda ${S.qism[k]} ta` : ''}${f.gaz ? mh(S).g === k ? ' Mashinangizda bor' : '' : mh(S).q.includes(k) ? ' Mashinangizda bor' : ''}`, bt('qismOl', short(f.price), k))).join('') + `<p style="margin-top:14px">${bt('go', 'Avtoservisga yo‘l', 'servis', 0, 1, 'alt')}</p>`);

// ---------- avtoservis ----------
const SB = [USTAXONA.servis.lot[0] - 1.6, USTAXONA.servis.lot[1] - 3.6], SO = [SB[0], USTAXONA.servis.lot[1] + 5.4]; // ko'targich va bino oldi
const HOL = h => h > 90 ? 'a’lo' : h > 70 ? 'yaxshi' : h > 45 ? 'ta’mir kerak' : h > 25 ? 'yomon' : 'juda yomon';
export function servis() {
  const m = mh(S), y = yaqin({ x: SO[0], z: SO[1] }, 24), E = elektr(S.car), n = tuzatNarx(S), O = Object.entries(S.qism).filter(([k]) => QISM[k]);
  open('Avtoservis', `<p>${y ? `${CARS[S.car].name}: holati ${HOL(m.h)}, ${round(m.h)}%.` : 'Mashinangizni servis oldiga olib keling.'}${m.h < 60 ? ' Shikastlangan mashina sekinroq yuradi.' : ''}</p>` + row('Ta’mirlash', m.h > 99 ? 'Mashinangiz butun' : 'Kuzov va dvigatel to‘liq tuzatiladi', bt('tuzat', m.h > 99 ? 'Butun' : `${fmt(n)} so‘m`, '', !y || m.h > 99))
    + '<h3>O‘rnatish</h3>' + (O.length ? O.map(([k, s]) => { const f = QISM[k], bor = f.gaz ? m.g : m.q.includes(k), yo = E && (f.gaz || f.yoqE); return row(f.name, yo ? 'Elektromobilga mos emas' : bor ? f.gaz && m.g !== k ? 'Avval turgan uskunani yechdiring' : 'O‘rnatilgan' : `${f.note}. Omborda ${s} ta`, bt('ornat', short(f.ish), k, !y || bor || yo)); }).join('') : `<p>Omboringizda jihoz yo‘q.</p>${bt('go', 'Jihozlar do‘koniga yo‘l', 'ehtiyot', 0, 1, 'alt')}`)
    + (m.g || m.q.length ? '<h3>Mashinada turganlari</h3>' + [...(m.g ? [m.g] : []), ...m.q].map(k => row(QISM[k].name, 'Yechilgani omboringizga tushadi', bt('yech', short(QISM[k].ish / 2), k, !y, 1, 'alt'))).join('') : ''));
}
/** Mashina ko'targichda: usta ishlaydi, keyin bino oldiga chiqariladi */
function ustaIsh(yozuv, qanday) {
  const x = SB[0], z = SB[1], y0 = .19; let ur = 0; sahnacha({ T: 5.2, cam: [x - 1.7, 1.95, z + 5.75, x + .15, 1.25, z, .5, -.25], qadam(k, dt) { const h = clamp(k / .28, 0, 1), p = clamp((1 - k) / .16, 0, 1), y = y0 + 1.15 * (h * h * (3 - 2 * h)) * (p * p * (3 - 2 * p)); mashinaQoy(x, y, z, 0); usta(x + .95, z + CARS[S.car].L / 2 + .75, PI * 1.06); if ((ur -= dt) < 0 && k > .25 && k < .85) { ur = .55; sound(1700 + random() * 500, .05, 'square', .05, 900); for (let i = 0; i < 7; i++) zarra(x + .6, y + .6, z + CARS[S.car].L / 2, (random() - .5) * 2.4, random() * 2, random() * 1.4, .4, .05, .02, 0xffc46a, 1, 6, .5); } }, oxir() { mashinaQoy(SO[0], .17, SO[1], 0); if (!mode.in) { P.x = SO[0] + 2.4; P.z = SO[1]; } qanday(); toast(yozuv); sound(660, .25, 'triangle', .12, 990); servis(); } });
}

// ---------- o'z mashinasini yuvdirish ----------
let moy = MOYKALAR[0];
export const moyka = (m = moy) => { moy = m; const k = mh(S).k, y = yaqin(m, 18); open(m.name, row('Mashinamni yuvdirish', y ? k < 4 ? 'Mashinangiz toza' : `Kirligi ${round(k)}%` : 'Mashinangizni moyka oldiga olib keling', bt('yuvdir', short(YUVISH_NARX), '', !y || k < 4)) + row('Shu yerda ishlash', 'Mijozlarning mashinasini o‘zingiz yuvasiz, har biriga haq olasiz', bt('yuv', 'Ishlash'))); };
function yuvSahna(b0) {
  const m = moy, [x, z] = m.bay, d = cos(m.h), kir = mh(S).k; let ur = 0; sahnacha({ T: 6.4, cam: [x + 2.7, 2.1, z - d * 11, x, .9, z, -2.2, 0], qadam(k, dt) { const a = clamp(k / .2, 0, 1), c = clamp((k - .82) / .18, 0, 1), zz = z - d * 8.5 * (1 - a * (2 - a)) - d * 8.5 * c * c; mashinaQoy(x, yerda(x, zz, .5), zz, m.h); if (k > .2 && k < .8) { usta(x + 2.35, zz - d * 1.2, -PI / 2); mashinaKir(lerp(b0, 0, (k - .2) / .6)); if ((ur -= dt) < 0) { ur = .035; const L = CARS[S.car].L; for (let i = 0; i < 3; i++) { const s = random() < .5 ? -1 : 1, q = k < .5; zarra(x + s * (.7 + random() * .4), .4 + random() * 1.2, zz + (random() - .5) * L, s * (.3 + random() * .7), .6 + random(), (random() - .5), q ? .9 : .5, q ? .1 : .06, q ? .34 : .12, q ? 0xffffff : 0xcfe6f2, q ? .75 : .6, q ? 1.4 : 7, 1); } sound(2400 + random() * 1800, .05, 'triangle', .012); } } else G.people.hide(43); }, oxir() { const zz = z - d * 14; mashinaQoy(x, yerda(x, zz, .5), zz, m.h + PI); mashinaKir(0); if (!mode.in) { P.x = x + 2.4; P.z = zz; } toast('Mashinangiz yarqirab ketdi'); sound(880, .3, 'triangle', .1, 1320); } }); void kir;
}
/** Kuzovdagi kir va shikast ko'rinishi */
export const mashinaKir = (k = mh(S).k, h = mh(S).h) => carM?.userData.holat?.(k / 100, clamp((88 - h) / 70, 0, 1));

// ---------- «Mashinam» ----------
export function mashinam() {
  const m = mh(S), q = yoqHol(S), Q = [...(m.g ? [m.g] : []), ...m.q].map(k => QISM[k].name.toLowerCase()); open('Mashinam', `<p><b>${CARS[S.car].name}</b>. ${YQ[q.t].name}: ${n1(q.q)} / ${q.T} ${YQ[q.t].birlik}${m.g && m.f ? `, benzin ${n1(S.fuel[S.car] ?? 0)} litr` : m.g ? `, ${YQ[m.g].name.toLowerCase()} ${n1(m.gl)} ${YQ[m.g].birlik}` : ''}.</p>` + (m.g ? almashQator() : '')
    + row('Holati', `${HOL(m.h)}, ${round(m.h)}%`, bt('go', 'Avtoservis', 'servis', 0, 1, 'alt')) + row('Tozaligi', m.k < 10 ? 'Toza' : `Kirligi ${round(m.k)}%`, bt('go', 'Moyka', [...MOYKALAR].sort((a, b) => dist(a, P) - dist(b, P))[0].k, 0, 1, 'alt')) + row('Yukxona', `${yukSoni(S)} / ${yukJoy(S)} quti${Q.length ? `. Jihozlar: ${Q.join(', ')}` : ''}`, bt('go', YQ[q.t].name + ' quyish', yaqinShox(P.x, P.z, q.t).k, 0, 1, 'alt'))
    + `<div class="btns" style="margin-top:14px">${bt('chaqir', 'Yonimga chaqirish: 20 ming')}${bt('mashinaYol', 'Mashinaga yo‘l', '', 0, 1, 'alt')}${bt('evak', `Evakuator servisga: ${short(EVAK_NARX)}`, '', 0, 1, 'alt')}</div><p style="margin-top:12px">Garajingizda ${S.cars.length} ta mashina bor. Boshqasiga uyingizda yoki avtosalonda o‘tasiz.</p>`);
}
Object.assign(tugma, {
  garajT: mashinam, yoqtur() { yoqAlmash(); $('ph').textContent === 'Mashinam' ? mashinam() : shoxobcha(); },
  quy(k, n) { if (Math.abs(car.v) > 1) return toast('Avval to‘xtang'); const r = bajar({ t: 'yoq', ...(k === 'p' || k === 'm' ? { q: 'g' } : {}), ...(n < 999 ? { l: n } : {}) }); if (r.er) return; toast(`${n1(r.l)} ${YQ[k].birlik} ${YQ[k].name.toLowerCase()}: ${fmt(r.n)} so‘m`); float('-' + fmt(r.n), P.x, P.y + 2.2, P.z); for (let i = 0; i < 5; i++) setTimeout(() => sound(k === 'b' ? 150 + i * 26 : 900 - i * 40, .16, k === 'b' ? 'sine' : 'triangle', .05), i * 130); if ((k === 'p' || k === 'm') && !mh(S).f) bajar({ t: 'yoqtur', f: 1 }, true); shoxobcha(); },
  qismOl(k) { if (xarid({ t: 'qism', k })) { toast(`${QISM[k].name} omboringizda. Servisda o‘rnatishadi`); jihozlar(); } },
  ornat(k) { if (Math.abs(car.v) > 1) return toast('Avval to‘xtang'); if (xarid({ t: 'ornat', k })) ustaIsh(`${QISM[k].name} o‘rnatildi`, () => { }); }, yech(k) { if (xarid({ t: 'yech', k })) ustaIsh(`${QISM[k].name} yechib olindi`, () => { }); },
  tuzat() { if (Math.abs(car.v) > 1) return toast('Avval to‘xtang'); const r = bajar({ t: 'tuzat' }); if (!r.er) ustaIsh(r.h > 99 ? 'Mashinangiz yangidek' : `Pulingizga yetgancha tuzatildi: ${round(r.h)}%`, () => mashinaKir()); },
  yuvdir() { if (Math.abs(car.v) > 1) return toast('Avval to‘xtang'); const k = mh(S).k; if (xarid({ t: 'yuvdir' })) yuvSahna(k); },
  evak() { if (mode.trip || mode.yol || G.sc) return toast('Hozir kerak emas'); if (ishda()) return toast('Avval ishni tugating'); if (!xarid({ t: 'evak' })) return; close(); mashinaQoy(SO[0], .17, SO[1], 0); if (mode.in) { P.x = car.x; P.z = car.z; G.birinchi = true; } toast('Evakuator mashinani servis oldiga olib bordi'); if (!mode.in) G.nav = PLACES.servis; hud(); },
});
void sin; void hypot; void floor;
