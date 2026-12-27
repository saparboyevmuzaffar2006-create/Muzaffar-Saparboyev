// O'yinchining do'koni: sotib olish, mol, narx, javonlar, bezak, sotuvchi, daraja, tur, kirish ruxsati, xaridorlar va hisobot
import { SHOPS, SHOP, SHOPT, SHOPT_PRICE, SELLER_PRICE, GOODS, PLACES, CARS, fmt, short } from './data.js';
import { qutilar, narx, xaridor, oraliq, dokKor, yukSoni } from './qoida.js';
import { yukJoy } from './qoida15.js';
import { JIHOZ, POLX, DEVX, DICH, JAVON, DOKJ_MAX } from './narx.js';
import { dokMarkaz, hovGa } from './dunyo.js';
import { S, G, P, car, mode, abs, hypot, random, floor, dist, esc, PI, atan2, ceil, tugma } from './umumiy.js';
import { open, close, bt, row, namuna, bajar, xarid, float, toast, saqla } from './ekran.js';
import { sound, coin } from './tovush.js';
import { hud } from './hud.js';
import { yerda } from './yurish.js';
/** Qaysi do'kon kimniki: onlaynda server aytadi, oflaynda faqat o'zimizniki bor */
export const meniki = () => S.shop.lvl ? S.shop.no : -1, egasi = i => i === meniki() ? { n: 'Mening', men: 1, ...dokKor(S) } : G.net.on ? G.net.dokonlar.get(i) || null : null;
export const dokonNomi = i => { const e = egasi(i); return e ? e.men ? 'Mening do‘konim' : `${e.n} do‘koni` : 'Bo‘sh do‘kon'; };
/** Eng yaqin sotiladigan do'kon */
export const boshi = () => { let b = -1, bd = 1e9; SHOPS.forEach((s, i) => { const d = hypot(s.x - P.x, s.z - P.z); if (d < bd && !egasi(i)) { b = i; bd = d; } }); return b; };
/** Muhitga: shu raqamdagi do'kon ko'rinishi */
export const dokonHoli = i => { const e = egasi(i); return e && { n: (e.men ? 'MENING DO‘KONIM' : `${e.n} DO‘KONI`).toUpperCase(), d: e.d, t: e.t, m: e.m, j: e.j, p: e.p, v: e.v }; };
/** Do'kon ichining koordinatasi: markazi va yo'nalishi (dunyo.js: hovDan, hovGa shu bilan ishlaydi) */
export const dokH = no => { const s = SHOPS[no], [x, z] = dokMarkaz(s); return { x, z, f: s.f }; };
/** Nuqta shu do'kon ichidami. d - do'kon darajasi, r - qo'shimcha masofa */
export const dokIch = (no, d, x, z, r = 0) => { const D = DICH[d], [u, v] = hovGa(dokH(no), x, z); return abs(u) < D.w / 2 + r && abs(v - D.z) < D.d / 2 + r; };
/** O'z do'koni ichidami */
export const dokdaman = (r = 0) => !mode.trip && !mode.sahna && S.shop.lvl > 0 && dokIch(S.shop.no, S.shop.lvl, P.x, P.z, r);
let kalit = '', kNo = -1, bNo = -2, kJ = '';
/** Do'kon o'zgarganda binosini yangilaydi */
export function dokonYangila() {
  const m = meniki(), k = m < 0 ? '' : JSON.stringify(dokonHoli(m)); if (m !== kNo || k !== kalit) { if (kNo >= 0 && kNo !== m) G.muhit.dokonQoy(kNo, dokonHoli(kNo)); if (m >= 0) G.muhit.dokonQoy(m, dokonHoli(m)); kNo = m; kalit = k; } const q = m < 0 ? '' : JSON.stringify([m, S.shop.lvl, S.shop.jih]); if (q !== kJ) { kJ = q; if (m >= 0) G.dokJihoz?.(m); }
  if (m >= 0) Object.assign(PLACES.dokon, { x: SHOPS[m].x, z: SHOPS[m].z, name: 'Mening do‘konim' }); else if (bNo !== m || !G.nav) { const b = boshi(); if (b >= 0) Object.assign(PLACES.dokon, { x: SHOPS[b].x, z: SHOPS[b].z, name: 'Sotiladigan do‘kon' }); }
}
const yaqin = r => hypot(car.x - PLACES.dokon.x, car.z - PLACES.dokon.z) < r, molYuk = () => Object.keys(S.trunk).some(k => GOODS[k]);

// ---------- xaridorlar ----------
const olarmon = []; let bT = 0, kT = 0, kY = null;
const ishda = () => S.hour > 7 && S.hour < 23;
/** Bitta savdo. Yaqinda bo'lsa puli havoda ko'rinadi */
function sotuv(x) { const a = xaridor(S); if (!a) return; const r = bajar(a, true); if (!r.er && x) { float('+' + fmt(r.n), x.x, x.y + 2.1, x.z); sound(990, .08, 'sine', .05); } }
/** Xaridor yuradigan yo'l: eshik (x), ichkaridagi burilish joyi (z) va kassa (k; ichi hali yuklanmagan bo'lsa yo'q). Jihoz ham shu yo'lga qo'yilmaydi (uylar.js: yolak) */
export function xaridYoli() { const s = SHOPS[S.shop.no], F = s.f, k = G.muhit.olam.nuqtalar({ x: s.x, y: 0, z: s.z - F * 6 }, 12, ['kassa']).find(n => n.p.dok === S.shop.no), x = s.x + F * DICH[S.shop.lvl].ex; return { x, k, z: k && F * (s.z - k.z) < 5 ? k.z : s.z - 5 * F, j: k ? [x, k.x, k.z].join() : '' }; }
const xarYol = (y, t) => { const s = SHOPS[S.shop.no], F = s.f; return [[y.x, s.z + .6 * F], ...(y.k ? [[y.x, y.z], [y.k.x, y.k.z, 1], [y.x, y.z]] : [[y.x, s.z - .6 * F, 1]]), [y.x, s.z + 1.2 * F], [s.x - t * 28, s.z + 1.6 * F]]; };
const ketkaz = i => { G.people.hide(olarmon[i].slot); olarmon.splice(i, 1); };
export function dokonQadam(dt) {
  if (!S.shop.lvl) { while (olarmon.length) ketkaz(0); return; } const no = S.shop.no, s = SHOPS[no], F = s.f, shu = !mode.trip && !mode.sahna && hypot(P.x - s.x, P.z - s.z) < 42; bT -= dt; if ((kT -= dt) <= 0 || !kY) { kT = .5; kY = xaridYoli(); }
  if (bT <= 0 && ishda() && !S.shop.rux && qutilar(S) > 0 && (S.shop.seller || shu)) { bT = oraliq(S) * (.7 + random() * .6); if (shu && olarmon.length < 6) { const t = random() < .5 ? -1 : 1, slot = [45, 46, 47, 48, 49, 50].find(q => !olarmon.some(b => b.slot === q)); kY = xaridYoli(); olarmon.push({ slot, no, t, j: kY.j, x: s.x + t * 26, z: s.z + 1.6 * F, y: .15, ph: 0, w: 0, q: 0, yol: xarYol(kY, t) }); G.people.look(slot, ['m1', 'm2', 'm3', 'm4', 'w1', 'w2', 'w3', 'w4'][floor(random() * 8)]); } else sotuv(null); }
  for (let i = olarmon.length; i--;) {
    const b = olarmon[i]; if (b.no !== no) { ketkaz(i); continue; } if (kY.j && b.j !== kY.j) { if (!b.q) { b.yol = xarYol(kY, b.t); b.j = kY.j; } else if (b.j) { ketkaz(i); continue; } } // do'kon ichi almashdi: ko'chadagisi yangi kassaga yuradi, ichkaridagisi ketadi
    const g = b.yol[b.q], dx = g[0] - b.x, dz = g[1] - b.z, d = hypot(dx, dz), l = Math.min(d, 2.1 * dt); let mv = 1; if (d < .12) { if (g[2] && b.w < 1.7) { mv = 0; b.w += dt; if (b.w >= 1.7) sotuv(shu ? b : null); } else if (++b.q >= b.yol.length) { ketkaz(i); continue; } } else { b.x += dx / d * l; b.z += dz / d * l; b.r = atan2(dx, dz); } const y = yerda(b.x, b.z, b.y, .5); b.y += (y - b.y) * .3; b.ph += dt * 5.4 * mv; if (shu) G.people.set(b.slot, b.x, b.y, b.z, b.r || 0, b.ph, mv * .7); else G.people.hide(b.slot);
  }
}
/** Kassadagi pulni olish: do'kon ichida yoki eshigi oldida */
export function kassaOl() { const r = bajar({ t: 'kassa' }); if (!r.er) { coin(); float('+' + fmt(r.n), P.x, P.y + 2.3, P.z); dokonPanel(); } }

// ---------- panel ----------
const TURLAR = k => Object.entries(SHOPT).map(([t, n]) => `<button data-a="${k}" data-k="${t}" class="${(k === 'dolTur' ? tanlov : S.shop.tur) === t ? '' : 'alt'}">${n}</button>`).join('');
let tanlov = 'oziq', olNo = -1, bolim = 'mol';
export function dokonPanel(i = meniki()) {
  const s = S.shop, m = meniki(), e = i >= 0 ? egasi(i) : null; if (i < 0) i = boshi(); if (i < 0) return open('Do‘konlar', '<p>Hozir bo‘sh do‘kon qolmadi.</p>');
  if (i !== m) { if (e || s.lvl) return open(e ? `${esc(e.n)} do‘koni` : 'Bo‘sh do‘kon', `<p>${e ? `${SHOPT[e.t] || 'Do‘kon'}, ${e.d}-daraja. ${e.r === 2 ? 'Egasi hozir yopib qo‘ygan. ' : e.r === 1 ? 'Egasining do‘stlari kira oladi. ' : ''}` : 'Bu do‘kon sotiladi. '}${s.lvl ? 'Sizda do‘kon bor, bir kishiga bittadan.' : 'Bu do‘kon band.'}</p><div class="btns">${bt('go', s.lvl ? 'Do‘konimga yo‘l' : 'Bo‘sh do‘konga yo‘l', 'dokon')}</div>`); olNo = i; return open('Do‘kon sotiladi', `<p>Olsangiz, faqat sizniki bo‘ladi. Mol olib kelasiz, narx qo‘yasiz, xaridor o‘zi keladi. Qaysi turdagi do‘kon ochasiz?</p><div class="btns">${TURLAR('dolTur')}</div><p style="margin-top:14px">${bt('dol', `Sotib olish: ${short(SHOP[0].price)} so‘m`, i, S.money < SHOP[0].price)}</p><p>Sizda ${fmt(S.money)} so‘m bor.</p>`); }
  if (molYuk() && yaqin(18)) { const r = bajar({ t: 'tushir' }, true); toast(r.er || `${r.n} quti mol tushirildi`); }
  const x = SHOP[s.lvl], D = SHOP[s.lvl - 1], tab = [['mol', 'Mollar'], ['jav', 'Javonlar'], ['bez', 'Bezatish'], ['bosh', 'Do‘kon'], ['hisob', 'Hisobot']].map(([k, n]) => `<button data-a="dBol" data-k="${k}" class="${bolim === k ? '' : 'alt'}">${n}</button>`).join('');
  let h = `<div class="btns tab">${tab}</div><p>Kassada <b>${fmt(s.till)}</b> so‘m. ${s.till ? bt('dKassa', 'Olish') : ''}</p>`;
  if (bolim === 'mol') { h += `<p>Joy: ${ceil(qutilar(S))} / ${D.cap} quti. ${qutilar(S) ? '' : 'Mol yo‘q. Ulgurji ombordan mashinaga yuklab keling. '}${yukSoni(S) ? `Yukxonada ${yukSoni(S)} quti bor.` : ''}</p>`; const K = Object.entries(GOODS).filter(([k, g]) => s.stock[k] || g.tur === s.tur || S.trunk[k]).sort((a, b) => (b[1].tur === s.tur) - (a[1].tur === s.tur)); h += K.map(([k, g]) => `<div class="row"><div><b>${g.name}</b><small>${s.stock[k] || 0} dona, narxi <span id="p-${k}">${fmt(g.sell * narx(S, k))}</span> so‘m${g.tur && g.tur !== s.tur ? '. Bu turdagi do‘konda sekinroq sotiladi' : ''}</small></div></div><input type="range" aria-label="${g.name} narxi" min=".7" max="1.6" step=".05" value="${narx(S, k)}" data-p="${k}">`).join('') + '<p><small>Qimmat bo‘lsa xaridor kam oladi, arzon bo‘lsa tez sotiladi.</small></p>'; }
  else if (bolim === 'jav') h += '<p>Har bir javonga qaysi mol turishini tanlang. Javonga alohida qo‘yilgan mol tezroq sotiladi.</p>' + JAVON[s.tur].map(([n, L], i) => { const k = s.jav[i] || '', T = Object.keys(GOODS).filter(q => (!L || L.includes(q)) && (s.stock[q] >= 1 || GOODS[q].tur === s.tur || q === k)); return row(n, !k ? 'Mollar aralash teriladi' : s.stock[k] >= 1 ? `${s.stock[k]} dona bor` : 'Mol tugagan, javon bo‘sh turibdi', `<select data-j="${i}" aria-label="${n}"><option value="">Aralash</option>${T.map(q => `<option value="${q}" ${q === k ? 'selected' : ''}>${GOODS[q].name}${s.stock[q] >= 1 ? '' : ' (tugagan)'}</option>`).join('')}</select>`); }).join('');
  else if (bolim === 'bez') h += bezatish();
  else if (bolim === 'bosh') h += row('Sotuvchi', s.seller ? 'Ishlayapti: siz yo‘g‘ingizda ham savdo boradi' : 'Siz yo‘g‘ingizda ham savdo qiladi', s.seller ? '<b>Bor</b>' : bt('dSot', short(SELLER_PRICE))) + (x ? row(`${s.lvl + 1}-daraja: ${x.name}`, `${x.cap} quti joy, xaridor ko‘proq, bino va ichi yangilanadi`, bt('dKatta', short(x.price))) : row('Do‘kon darajasi', 'Eng katta daraja', '<b>4 / 4</b>')) + `<h3>Do‘kon turi: ${SHOPT[s.tur]}</h3><p>Ichki bezak va javonlar turga qarab o‘zgaradi. Almashtirish ${short(SHOPT_PRICE)} so‘m.</p><div class="btns">${TURLAR('dTur')}</div><h3>Kimlar kira oladi</h3>` + [['Hamma', 'Do‘kon ochiq, xaridorlar kelaveradi'], ['Do‘stlarim', 'Faqat do‘stlaringiz kiradi, savdo to‘xtab turadi'], ['Hech kim', 'Eshik qulf, savdo to‘xtab turadi']].map(([n, t], v) => row(n, t, s.rux === v ? '<b>Tanlangan</b>' : bt('dKir', 'Tanlash', v))).join('');
  else { const L = s.kun; h += `<div class="row"><span>Jami kirim</span><b>${fmt(s.kir)}</b></div><div class="row"><span>Jami chiqim</span><b>${fmt(s.chiq)}</b></div><div class="row"><span>Foyda</span><b>${fmt(s.kir - s.chiq)}</b></div><h3>Oxirgi kunlar</h3>` + (L.length ? `<table><tr><th>Kun</th><th>Kirim</th><th>Chiqim</th><th>Sotildi</th></tr>${[...L].reverse().map(k => `<tr><td>${k[0]}</td><td>${fmt(k[1])}</td><td>${fmt(k[2])}</td><td>${k[3]}</td></tr>`).join('')}</table>` : '<p>Hali savdo bo‘lmadi.</p>'); }
  open('Mening do‘konim', h); document.getElementById('pb').oninput = e => { const k = e.target.dataset.p; if (k) document.getElementById('p-' + k).textContent = fmt(GOODS[k].sell * e.target.value); }; document.getElementById('pb').onchange = e => { const { p, j } = e.target.dataset; if (p) bajar({ t: 'narx', k: p, v: +e.target.value }); else if (j) { bajar({ t: 'javon', i: +j, k: e.target.value }); yangilaOch(); } };
}
/** Bezatish: pol, devor va jihozlar. Jihoz uy bilan umumiy omborda turadi */
function bezatish() {
  const s = S.shop, bu = dokdaman(), O = Object.entries(S.uy.ombor).filter(([k]) => !JIHOZ[k].uy); return `<h3>Pol</h3>${namuna('dPol', POLX, s.pol)}<h3>Devor</h3>${namuna('dDev', DEVX, s.dev)}<h3>Jihozlar: ${s.jih.length} / ${DOKJ_MAX}</h3>` + (bu ? '' : '<p>Jihozni joylashtirish uchun do‘koningiz ichiga kiring.</p>') + O.map(([k, n]) => row(JIHOZ[k].name, `Omborda ${n} ta`, bt('dQoy', 'Joylashtirish', k, !bu))).join('') + s.jih.map((j, i) => row(JIHOZ[j[0]].name, 'Do‘konda turibdi', `<div class="btns">${bt('dSur', 'Surish', i, !bu)}${bt('dYig', 'Yig‘ish', i, !bu, 1, 'alt')}</div>`)).join('') + '<h3>Sotib olish</h3>' + Object.entries(JIHOZ).filter(([, f]) => !f.uy).map(([k, f]) => row(f.name, f.note, bt('dOl', short(f.price), k))).join('');
}
const yangilaOch = () => { dokonYangila(); dokonPanel(); };
Object.assign(tugma, { dolTur(k) { tanlov = k; dokonPanel(olNo); }, dol(k) { if (G.net.on) return G.net.dokonOl(+k, tanlov); if (xarid({ t: 'dok', no: +k, tur: tanlov })) { toast('Do‘kon sizniki! Ichida biroz mol bor'); yangilaOch(); } }, dBol(k) { bolim = k; dokonPanel(); }, dKassa: kassaOl, dSot() { if (xarid({ t: 'sotuvchi' })) yangilaOch(); }, dKatta: () => almash({ t: 'dkatta' }), dTur(k) { if (k !== S.shop.tur) almash({ t: 'dtur', k }); },
  dKir(v) { if (!bajar({ t: 'dkirish', v: +v }).er) { toast(['Do‘kon hammaga ochiq', 'Endi faqat do‘stlaringiz kiradi', 'Do‘kon yopildi'][v]); dokonPanel(); } }, dPol(p) { if (xarid({ t: 'dbez', p: +p })) yangilaOch(); }, dDev(d) { if (xarid({ t: 'dbez', d: +d })) yangilaOch(); },
  dOl(k) { if (!xarid({ t: 'jihoz', k })) return; if (dokdaman() && S.shop.jih.length < DOKJ_MAX) G.joylash(k, -1, true); else { toast('Omborga tushdi. Do‘kon ichida joylashtirasiz'); dokonPanel(); } }, dQoy: k => G.joylash(k, -1, true), dSur: i => G.joylash(S.shop.jih[+i][0], +i, true), dYig(i) { if (!bajar({ t: 'dyig', i: +i }).er) yangilaOch(); }, dokonim: () => dokonPanel() });
/** Tur yoki daraja almashsa, do'kon ichi boshqacha bo'ladi: turgan jihozlar omborga qaytadi */
function almash(a) { const n = S.shop.jih.length; if (!xarid(a)) return; toast('Do‘kon yangilandi' + (n ? `. ${n} ta jihoz omborga qaytdi` : '')); yangilaOch(); }
// ---------- ulgurji ----------
export const ulgurji = () => { const c = CARS[S.car], f = yukJoy(S) - yukSoni(S), y = dist(car, P) < 30; open('Ulgurji ombor', `<p>${y ? `${c.name} yukxonasi: ${yukSoni(S)} / ${yukJoy(S)} quti.` : 'Mashinangizni shu yerga olib keling: mol yukxonaga ortiladi.'}</p>` + Object.entries(GOODS).filter(([, g]) => g.cost).sort((a, b) => (b[1].tur === S.shop.tur) - (a[1].tur === S.shop.tur)).map(([k, g]) => row(g.name, `${g.box} dona ${fmt(g.cost * g.box)} so‘m, ${SHOPT[g.tur].toLowerCase()}. Yukxonada: ${S.trunk[k] || 0} quti`, `<div class="btns">${bt('mol', '1 quti', k, !y || f < 1)}${bt('mol', '5 quti', k, !y || f < 5, 5, 'alt')}</div>`)).join('')); };
Object.assign(tugma, { mol(k, n) { if (xarid({ t: 'mol', k, n })) ulgurji(); }, ulgurji });
void close; void hud; void PI; void saqla;
