// O'yinchining do'koni: sotib olish, mol, narx, javonlar, bezak, sotuvchi, daraja, tur, kirish ruxsati, xaridorlar va hisobot
import { SHOPS, SHOP, SHOPT, SHOPT_PRICE, SELLER_PRICE, GOODS, PLACES, CARS, fmt, short } from './data.js';
import { qutilar, narx, xaridor, oraliq, dokKor, yukSoni, daraja } from './qoida.js';
import { yukJoy, dokonlari, dokonim, dokBilan, dokNarx, turBor, olNarx, sotNarx, talab } from './qoida15.js';
import { XIZMAT, YETKAZ_USTAMA } from './data15.js';
import { JIHOZ, POLX, DEVX, DICH, JAVON, DOKJ_MAX } from './narx.js';
import { dokMarkaz, hovGa } from './dunyo.js';
import { S, G, P, car, mode, abs, hypot, random, floor, round, dist, esc, PI, atan2, ceil, hNow, tugma } from './umumiy.js';
import { open, close, bt, row, namuna, bajar, xarid, float, toast, saqla } from './ekran.js';
import { sound, coin } from './tovush.js';
import { hud } from './hud.js';
import { yerda } from './yurish.js';
/** O'zimning do'konlarim: har turdan bittadan, cheklanmagan */
export const mening = () => dokonlari(S);
/** Qaysi do'kon kimniki: onlaynda server aytadi, oflaynda faqat o'zimizniki bor */
export const egasi = i => { const h = dokonim(S, i); return h ? { n: 'Mening', men: 1, ...dokKor(dokBilan(S, h)) } : G.net.on ? G.net.dokonlar.get(i) || null : null; };
/** O'z do'konining nomi: bitta bo'lsa "Do'konim", ko'p bo'lsa turi bilan */
export const dokNomi = h => S.biz.length ? SHOPT[h.tur] : 'Do‘konim';
export const dokonNomi = i => { const e = egasi(i); return e ? e.men ? S.biz.length ? `Mening: ${SHOPT[e.t].toLowerCase()}` : 'Mening do‘konim' : `${e.n} do‘koni` : 'Bo‘sh do‘kon'; };
/** Eng yaqin sotiladigan do'kon */
export const boshi = () => { let b = -1, bd = 1e9; SHOPS.forEach((s, i) => { const d = hypot(s.x - P.x, s.z - P.z); if (d < bd && !egasi(i)) { b = i; bd = d; } }); return b; };
/** Eng yaqin o'z do'koni */
const yaqinim = () => { let b = null, bd = 1e9; for (const h of mening()) { const s = SHOPS[h.no], d = hypot(s.x - P.x, s.z - P.z); if (d < bd) { bd = d; b = h; } } return b; };
let fNo = -1;
/** Hozir boshqarilayotgan do'kon: ichida turgani, bo'lmasa oxirgi ochilgani, bo'lmasa eng yaqini */
export const faol = () => mening().find(h => ichida(h)) || dokonim(S, fNo) || yaqinim();
/** Muhitga: shu raqamdagi do'kon ko'rinishi */
export const dokonHoli = i => { const e = egasi(i); return e && { n: (e.men ? S.biz.length ? SHOPT[e.t] : 'MENING DO‘KONIM' : `${e.n} DO‘KONI`).toUpperCase(), d: e.d, t: e.t, m: e.m, j: e.j, p: e.p, v: e.v }; };
/** Do'kon ichining koordinatasi: markazi va yo'nalishi (dunyo.js: hovDan, hovGa shu bilan ishlaydi) */
export const dokH = no => { const s = SHOPS[no], [x, z] = dokMarkaz(s); return { x, z, f: s.f }; };
/** Nuqta shu do'kon ichidami. d - do'kon darajasi, r - qo'shimcha masofa */
export const dokIch = (no, d, x, z, r = 0) => { const D = DICH[d], [u, v] = hovGa(dokH(no), x, z); return abs(u) < D.w / 2 + r && abs(v - D.z) < D.d / 2 + r; };
const ichida = (h, r = 0) => !mode.trip && !mode.sahna && dokIch(h.no, h.lvl, P.x, P.z, r);
/** O'zining (faol) do'koni ichidami */
export const dokdaman = (r = 0) => { const h = faol(); return !!h && ichida(h, r); };
const holi = new Map; let bNo = -2;
/** Do'kon o'zgarganda binosini yangilaydi */
export function dokonYangila() {
  const L = mening(), bor = new Set(L.map(h => h.no)); for (const no of holi.keys()) if (!bor.has(no)) { holi.delete(no); G.muhit.dokonQoy(no, dokonHoli(no)); }
  for (const h of L) { const o = holi.get(h.no) || {}, k = JSON.stringify(dokonHoli(h.no)), q = JSON.stringify([h.lvl, h.jih]); if (o.k !== k) G.muhit.dokonQoy(h.no, dokonHoli(h.no)); if (o.q !== q) G.dokJihoz?.(h.no); holi.set(h.no, { k, q }); }
  const f = mening().find(h => Object.keys(S.trunk).some(k => GOODS[k]?.tur === h.tur)) || yaqinim(); if (f) Object.assign(PLACES.dokon, { x: SHOPS[f.no].x, z: SHOPS[f.no].z, name: dokonNomi(f.no) }), bNo = f.no; else if (bNo !== -1 || !G.nav) { bNo = -1; const b = boshi(); if (b >= 0) Object.assign(PLACES.dokon, { x: SHOPS[b].x, z: SHOPS[b].z, name: 'Sotiladigan do‘kon' }); }
}
/** Yukxonada do'konda sotiladigan mol bormi */
export const molYuk = () => Object.keys(S.trunk).some(k => GOODS[k]);
/** Mashina shu do'kon oldidami: yuk shu yerda tushiriladi */
export const mashinaYaqin = h => hypot(car.x - SHOPS[h.no].x, car.z - SHOPS[h.no].z) < 20;

// ---------- xaridorlar ----------
const olarmon = [], bT = new Map; let kT = 0, kY = null, kH = null;
const ishda = () => S.hour > 7 && S.hour < 23;
/** Bitta savdo. Yaqinda bo'lsa puli havoda ko'rinadi */
function sotuv(h, x) { const a = xaridor(dokBilan(S, h)); if (!a) return; const r = bajar({ ...a, b: h.no }, true); if (!r.er && x) { float('+' + fmt(r.n), x.x, x.y + 2.1, x.z); sound(990, .08, 'sine', .05); } }
/** Xaridor yuradigan yo'l: eshik (x), ichkaridagi burilish joyi (z) va kassa (k; ichi hali yuklanmagan bo'lsa yo'q). Jihoz ham shu yo'lga qo'yilmaydi (uylar.js: yolak) */
export function xaridYoli(h) { const s = SHOPS[h.no], F = s.f, k = G.muhit.olam.nuqtalar({ x: s.x, y: 0, z: s.z - F * 6 }, 12, ['kassa']).find(n => n.p.dok === h.no), x = s.x + F * DICH[h.lvl].ex; return { x, k, z: k && F * (s.z - k.z) < 5 ? k.z : s.z - 5 * F, j: k ? [x, k.x, k.z].join() : '' }; }
const xarYol = (y, t, no) => { const s = SHOPS[no], F = s.f; return [[y.x, s.z + .6 * F], ...(y.k ? [[y.x, y.z], [y.k.x, y.k.z, 1], [y.x, y.z]] : [[y.x, s.z - .6 * F, 1]]), [y.x, s.z + 1.2 * F], [s.x - t * 28, s.z + 1.6 * F]]; };
const ketkaz = i => { G.people.hide(olarmon[i].slot); olarmon.splice(i, 1); };
/** Hamma do'konlarda savdo boradi. Xaridorlar faqat o'yinchi yonidagi do'konda ko'rinadi */
export function dokonQadam(dt) {
  const L = mening(), yaq = !mode.trip && !mode.sahna && yaqinim(), shu = yaq && hypot(P.x - SHOPS[yaq.no].x, P.z - SHOPS[yaq.no].z) < 42 ? yaq : null; if (!L.length) { while (olarmon.length) ketkaz(0); return; } if (shu && ((kT -= dt) <= 0 || kH !== shu.no)) { kT = .5; kH = shu.no; kY = xaridYoli(shu); }
  for (const h of L) { const q = dokBilan(S, h), t = (bT.get(h.no) ?? random() * 5) - dt; bT.set(h.no, t); if (t > 0 || !ishda() || h.rux || !(qutilar(q) > 0) || !h.seller && h !== shu) continue; bT.set(h.no, oraliq(q) * (.7 + random() * .6)); const s = SHOPS[h.no], F = s.f; if (h === shu && olarmon.length < 6) { const t = random() < .5 ? -1 : 1, slot = [45, 46, 47, 48, 49, 50].find(q => !olarmon.some(b => b.slot === q)); olarmon.push({ slot, h, no: h.no, t, j: kY.j, x: s.x + t * 26, z: s.z + 1.6 * F, y: .15, ph: 0, w: 0, q: 0, yol: xarYol(kY, t, h.no) }); G.people.look(slot, ['m1', 'm2', 'm3', 'm4', 'w1', 'w2', 'w3', 'w4'][floor(random() * 8)]); } else sotuv(h, null); }
  for (let i = olarmon.length; i--;) {
    const b = olarmon[i]; if (!shu || b.no !== shu.no) { ketkaz(i); continue; } if (kY.j && b.j !== kY.j) { if (!b.q) { b.yol = xarYol(kY, b.t, b.no); b.j = kY.j; } else if (b.j) { ketkaz(i); continue; } } // do'kon ichi almashdi: ko'chadagisi yangi kassaga yuradi, ichkaridagisi ketadi
    const g = b.yol[b.q], dx = g[0] - b.x, dz = g[1] - b.z, d = hypot(dx, dz), v = 1.45, l = Math.min(d, v * dt); let mv = 1; if (d < .12) { if (g[2] && b.w < 1.7) { mv = 0; b.w += dt; if (b.w >= 1.7) sotuv(shu, b); } else if (++b.q >= b.yol.length) { ketkaz(i); continue; } } else { b.x += dx / d * l; b.z += dz / d * l; b.r = atan2(dx, dz); } const y = yerda(b.x, b.z, b.y, .5); b.y += (y - b.y) * .3; b.ph += dt * v; G.people.set(b.slot, b.x, b.y, b.z, b.r || 0, b.ph, mv * v);
  }
}
/** Yaqin turgan mashinadan molni tushiradi. m: faqat shu do'kon turidagilari */
export function yukTushir(h, k) { const r = bajar({ t: 'tushir', b: h.no, ...(k ? { k } : {}) }); if (r.er) return false; sound(180, .14, 'triangle', .2); setTimeout(() => sound(150, .12, 'triangle', .16), 160); toast(`${r.n} quti tushirildi: ${SHOPT[h.tur].toLowerCase()}`); return true; }
/** Kassadagi pulni olish: do'kon ichida yoki eshigi oldida */
export function kassaOl(no = faol()?.no) { const r = bajar({ t: 'kassa', b: no }); if (!r.er) { coin(); float('+' + fmt(r.n), P.x, P.y + 2.3, P.z); dokonPanel(no); } }

// ---------- panel ----------
const TURLAR = (k, tur) => Object.entries(SHOPT).map(([t, n]) => { const o = turBor(S, t) && t !== tur; return `<button data-a="${k}" data-k="${t}" class="${t === tur ? '' : 'alt'}" ${o ? 'disabled' : ''}>${n}${o ? ' (bor)' : ''}</button>`; }).join('');
let tanlov = 'oziq', olNo = -1, bolim = 'mol';
/** Bo'sh do'konni sotib olish oynasi */
function sotibOl(i) {
  const T = Object.keys(SHOPT), n = mening().length; if (turBor(S, tanlov)) tanlov = T.find(t => !turBor(S, t)); olNo = i; if (!tanlov) { tanlov = 'oziq'; return open('Do‘kon sotiladi', `<p>Sizda ${T.length} xil biznesning hammasi bor. Bitta turdan bitta do‘kon ochiladi.</p>${bt('bizlar', 'Bizneslarim')}`); }
  const p = dokNarx(S, tanlov); open('Do‘kon sotiladi', `<p>Olsangiz, faqat sizniki bo‘ladi. Mol olib kelasiz, narx qo‘yasiz, xaridor o‘zi keladi. ${n ? `Sizda ${n} ta biznes bor: yana xohlagancha ochasiz, lekin har turdan bittadan. Har keyingisi qimmatroq.` : 'Keyin boshqa turdagi bizneslarni ham ochishingiz mumkin.'} Qaysi turdagi do‘kon ochasiz?</p><div class="btns">${TURLAR('dolTur', tanlov)}</div><p style="margin-top:14px">${bt('dol', `Sotib olish: ${short(p)} so‘m`, i, S.money < p)}</p><p>Sizda ${fmt(S.money)} so‘m bor.</p>`);
}
export function dokonPanel(i = faol()?.no ?? -1) {
  if (i < 0) i = boshi(); if (i < 0) return open('Do‘konlar', '<p>Hozir bo‘sh do‘kon qolmadi.</p>'); const s = dokonim(S, i), e = egasi(i), Q = s && dokBilan(S, s);
  if (!s) return e ? open(`${esc(e.n)} do‘koni`, `<p>${SHOPT[e.t] || 'Do‘kon'}, ${e.d}-daraja. ${e.r === 2 ? 'Egasi hozir yopib qo‘ygan. ' : e.r === 1 ? 'Egasining do‘stlari kira oladi. ' : ''}Bu do‘kon band.</p><div class="btns">${mening().length ? bt('bizlar', 'Bizneslarim') : bt('go', 'Bo‘sh do‘konga yo‘l', 'dokon')}</div>`) : sotibOl(i);
  fNo = i; const mos = S.biz.length ? Object.keys(S.trunk).some(k => GOODS[k]?.tur === s.tur) : molYuk(); if (mos && mashinaYaqin(s)) { const r = bajar({ t: 'tushir', b: i, ...(S.biz.length ? { m: 1 } : {}) }, true); toast(r.er || `${r.n} quti mol tushirildi`); }
  const x = SHOP[s.lvl], D = SHOP[s.lvl - 1], tab = [['mol', 'Mollar'], ['jav', 'Javonlar'], ['bez', 'Bezatish'], ['bosh', 'Do‘kon'], ['hisob', 'Hisobot']].map(([k, n]) => `<button data-a="dBol" data-k="${k}" class="${bolim === k ? '' : 'alt'}">${n}</button>`).join('');
  let h = (S.biz.length ? `<p>${bt('bizlar', 'Hamma bizneslarim', '', 0, 1, 'alt')}</p>` : '') + `<div class="btns tab">${tab}</div><p>Kassada <b>${fmt(s.till)}</b> so‘m. ${s.till ? bt('dKassa', 'Olish') : ''}</p>`;
  if (bolim === 'mol') { h += `<p>Joy: ${ceil(qutilar(Q))} / ${D.cap} quti. ${qutilar(Q) ? '' : 'Mol yo‘q. Ulgurji ombordan mashinaga yuklab keling. '}${molYuk() ? mashinaYaqin(s) ? 'Yukxonada mol bor. ' + bt('dYuk', 'Yukni tushirish', i) : 'Yukxonada mol bor: mashinani shu do‘kon oldiga olib keling.' : ''}</p>`; const K = Object.entries(GOODS).filter(([k, g]) => s.stock[k] || g.tur === s.tur || S.trunk[k]).sort((a, b) => (b[1].tur === s.tur) - (a[1].tur === s.tur)); h += K.map(([k, g]) => `<div class="row"><div><b>${g.name}</b><small>${s.stock[k] || 0} dona, narxi <span id="p-${k}">${fmt(g.sell * narx(Q, k))}</span> so‘m${g.tur && g.tur !== s.tur ? '. Bu turdagi do‘konda sekinroq sotiladi' : ''}</small></div></div><input type="range" aria-label="${g.name} narxi" min=".7" max="1.6" step=".05" value="${narx(Q, k)}" data-p="${k}">`).join('') + '<p><small>Qimmat bo‘lsa xaridor kam oladi, arzon bo‘lsa tez sotiladi.</small></p>' + yetkazish(s, D.cap - qutilar(Q)); }
  else if (bolim === 'jav') h += '<p>Har bir javonga qaysi mol turishini tanlang. Javonga alohida qo‘yilgan mol tezroq sotiladi.</p>' + JAVON[s.tur].map(([n, L], i) => { const k = s.jav[i] || '', T = Object.keys(GOODS).filter(q => (!L || L.includes(q)) && (s.stock[q] >= 1 || GOODS[q].tur === s.tur || q === k)); return row(n, !k ? 'Mollar aralash teriladi' : s.stock[k] >= 1 ? `${s.stock[k]} dona bor` : 'Mol tugagan, javon bo‘sh turibdi', `<select data-j="${i}" aria-label="${n}"><option value="">Aralash</option>${T.map(q => `<option value="${q}" ${q === k ? 'selected' : ''}>${GOODS[q].name}${s.stock[q] >= 1 ? '' : ' (tugagan)'}</option>`).join('')}</select>`); }).join('');
  else if (bolim === 'bez') h += bezatish(s);
  else if (bolim === 'bosh') h += row('Sotuvchi', s.seller ? 'Ishlayapti: siz yo‘g‘ingizda ham savdo boradi' : 'Siz yo‘g‘ingizda ham savdo qiladi', s.seller ? '<b>Bor</b>' : bt('dSot', short(SELLER_PRICE))) + (x ? row(`${s.lvl + 1}-daraja: ${x.name}`, `${x.cap} quti joy, xaridor ko‘proq, bino va ichi yangilanadi`, bt('dKatta', short(x.price))) : row('Do‘kon darajasi', 'Eng katta daraja', '<b>4 / 4</b>')) + `<h3>Do‘kon turi: ${SHOPT[s.tur]}</h3><p>Ichki bezak va javonlar turga qarab o‘zgaradi. Almashtirish ${short(SHOPT_PRICE)} so‘m.</p><div class="btns">${TURLAR('dTur', s.tur)}</div><h3>Kimlar kira oladi</h3>` + [['Hamma', 'Do‘kon ochiq, xaridorlar kelaveradi'], ['Do‘stlarim', 'Faqat do‘stlaringiz kiradi, savdo to‘xtab turadi'], ['Hech kim', 'Eshik qulf, savdo to‘xtab turadi']].map(([n, t], v) => row(n, t, s.rux === v ? '<b>Tanlangan</b>' : bt('dKir', 'Tanlash', v))).join('');
  else { const L = s.kun; h += `<div class="row"><span>Jami kirim</span><b>${fmt(s.kir)}</b></div><div class="row"><span>Jami chiqim</span><b>${fmt(s.chiq)}</b></div><div class="row"><span>Foyda</span><b>${fmt(s.kir - s.chiq)}</b></div><h3>Oxirgi kunlar</h3>` + (L.length ? `<table><tr><th>Kun</th><th>Kirim</th><th>Chiqim</th><th>Sotildi</th></tr>${[...L].reverse().map(k => `<tr><td>${k[0]}</td><td>${fmt(k[1])}</td><td>${fmt(k[2])}</td><td>${k[3]}</td></tr>`).join('')}</table>` : '<p>Hali savdo bo‘lmadi.</p>'); }
  open(S.biz.length ? `Mening: ${SHOPT[s.tur].toLowerCase()}` : 'Mening do‘konim', h); document.getElementById('pb').oninput = e => { const k = e.target.dataset.p; if (k) document.getElementById('p-' + k).textContent = fmt(GOODS[k].sell * e.target.value); }; document.getElementById('pb').onchange = e => { const { p, j } = e.target.dataset; if (p) bajar({ t: 'narx', b: i, k: p, v: +e.target.value }); else if (j) { bajar({ t: 'javon', b: i, i: +j, k: e.target.value }); yangilaOch(); } };
}
/** Telefon orqali buyurtma: ulgurji narxga xizmat haqi qo'shiladi, haydash shart emas */
function yetkazish(s, joy) {
  const kun = floor(hNow() / 24); return '<h3>Yetkazib berish xizmati</h3>' + (daraja(S) < XIZMAT.yetkaz ? `<p>${XIZMAT.yetkaz}-darajadan ochiladi: molni ombor o‘zi olib keladi, xizmat haqi ${round((YETKAZ_USTAMA - 1) * 100)}%.</p>` : `<p>Ombor molni o‘zi olib keladi. Narxiga ${round((YETKAZ_USTAMA - 1) * 100)}% xizmat haqi qo‘shilgan.</p>` + Object.entries(GOODS).filter(([, g]) => g.cost && g.tur === s.tur).map(([k, g]) => { const p = olNarx(S, k, kun) * YETKAZ_USTAMA; return row(g.name, `1 quti (${g.box} dona) ${fmt(round(p / 500) * 500)} so‘m`, `<div class="btns">${bt('dYet', '1 quti', k, joy < 1)}${bt('dYet', '5 quti', k, joy < 5, 5, 'alt')}</div>`); }).join(''));
}
/** Hamma bizneslar ro'yxati */
export function bizneslar() {
  const L = mening(), kas = L.reduce((n, h) => n + h.till, 0); if (!L.length) return dokonPanel(); open('Bizneslarim', `<p>${L.length} ta biznes. Kassalarda jami <b>${fmt(kas)}</b> so‘m. ${daraja(S) >= XIZMAT.inkas ? bt('bInkas', 'Hammasini yig‘ish', '', !kas) : ''}</p>` + (daraja(S) >= XIZMAT.inkas ? '<p>Inkassator hamma kassani bir yo‘la olib keladi, xizmat haqi 4%.</p>' : L.length > 1 ? `<p>${XIZMAT.inkas}-darajadan inkassator hamma kassani bir yo‘la yig‘ib keladi.</p>` : '') + L.map(h => { const Q = dokBilan(S, h); return row(SHOPT[h.tur], `${h.lvl}-daraja, mol ${ceil(qutilar(Q))} / ${SHOP[h.lvl - 1].cap} quti, kassada ${fmt(h.till)} so‘m. ${h.seller ? 'Sotuvchi bor' : 'Sotuvchi yo‘q: faqat siz yaqinda bo‘lsangiz savdo boradi'}`, `<div class="btns">${bt('bizOch', 'Boshqarish', h.no)}${bt('go', 'Yo‘l', '#' + h.no, 0, 1, 'alt')}</div>`); }).join('') + (L.length < Object.keys(SHOPT).length ? '<h3>Yangi biznes</h3>' + row('Bo‘sh do‘kon', 'Har turdan bittadan: ' + Object.entries(SHOPT).filter(([t]) => !turBor(S, t)).map(([, n]) => n.toLowerCase()).join(', '), bt('bizYangi', 'Eng yaqiniga yo‘l')) : ''));
}
/** Bezatish: pol, devor va jihozlar. Jihoz uy bilan umumiy omborda turadi */
function bezatish(s) {
  const bu = ichida(s), O = Object.entries(S.uy.ombor).filter(([k]) => !JIHOZ[k].uy); return `<h3>Pol</h3>${namuna('dPol', POLX, s.pol)}<h3>Devor</h3>${namuna('dDev', DEVX, s.dev)}<h3>Jihozlar: ${s.jih.length} / ${DOKJ_MAX}</h3>` + (bu ? '' : '<p>Jihozni joylashtirish uchun do‘koningiz ichiga kiring.</p>') + O.map(([k, n]) => row(JIHOZ[k].name, `Omborda ${n} ta`, bt('dQoy', 'Joylashtirish', k, !bu))).join('') + s.jih.map((j, i) => row(JIHOZ[j[0]].name, 'Do‘konda turibdi', `<div class="btns">${bt('dSur', 'Surish', i, !bu)}${bt('dYig', 'Yig‘ish', i, !bu, 1, 'alt')}</div>`)).join('') + '<h3>Sotib olish</h3>' + Object.entries(JIHOZ).filter(([, f]) => !f.uy).map(([k, f]) => row(f.name, f.note, bt('dOl', short(f.price), k))).join('');
}
const yangilaOch = () => { dokonYangila(); dokonPanel(fNo); }, D1 = a => ({ ...a, b: fNo });
Object.assign(tugma, { dolTur(k) { tanlov = k; dokonPanel(olNo); }, dol(k) { if (G.net.on) return G.net.dokonOl(+k, tanlov); if (xarid({ t: 'dok', no: +k, tur: tanlov })) { toast('Do‘kon sizniki! Ichida biroz mol bor'); fNo = +k; yangilaOch(); } }, dBol(k) { bolim = k; dokonPanel(fNo); }, dKassa: () => kassaOl(fNo), dSot() { if (xarid(D1({ t: 'sotuvchi' }))) yangilaOch(); }, dKatta: () => almash({ t: 'dkatta' }), dTur(k) { if (k !== dokonim(S, fNo)?.tur) almash({ t: 'dtur', k }); },
  dKir(v) { if (!bajar(D1({ t: 'dkirish', v: +v })).er) { toast(['Do‘kon hammaga ochiq', 'Endi faqat do‘stlaringiz kiradi', 'Do‘kon yopildi'][v]); dokonPanel(fNo); } }, dPol(p) { if (xarid(D1({ t: 'dbez', p: +p }))) yangilaOch(); }, dDev(d) { if (xarid(D1({ t: 'dbez', d: +d }))) yangilaOch(); },
  dOl(k) { if (!xarid({ t: 'jihoz', k })) return; const h = dokonim(S, fNo); if (h && ichida(h) && h.jih.length < DOKJ_MAX) G.joylash(k, -1, true); else { toast('Omborga tushdi. Do‘kon ichida joylashtirasiz'); dokonPanel(fNo); } }, dQoy: k => G.joylash(k, -1, true), dSur: i => G.joylash(dokonim(S, fNo).jih[+i][0], +i, true), dYig(i) { if (!bajar(D1({ t: 'dyig', i: +i })).er) yangilaOch(); },
  dokonim: () => mening().length > 1 ? bizneslar() : dokonPanel(), bizlar: bizneslar, bizOch: no => dokonPanel(+no), bizYangi() { const b = boshi(); if (b >= 0) tugma.go('#' + b); }, dYet(k, n) { if (xarid(D1({ t: 'yetkaz', k, n }))) { toast(`${n} quti ${GOODS[k].name.toLowerCase()} yetkazildi`); yangilaOch(); } }, bInkas() { const r = bajar({ t: 'inkas' }); if (!r.er) { coin(); toast(`${fmt(r.n)} so‘m yig‘ildi, xizmat haqi ${fmt(r.x)}`); bizneslar(); } }, dYuk: no => yukOyna(+no), dYukOl(k) { const h = dokonim(S, fNo); if (h && yukTushir(h, k || undefined)) { dokonYangila(); molYuk() ? yukOyna(fNo) : dokonPanel(fNo); } } });
/** Tur yoki daraja almashsa, do'kon ichi boshqacha bo'ladi: turgan jihozlar omborga qaytadi */
function almash(a) { const n = dokonim(S, fNo)?.jih.length; if (!xarid(D1(a))) return; toast('Do‘kon yangilandi' + (n ? `. ${n} ta jihoz omborga qaytdi` : '')); yangilaOch(); }
/** Yukni tushirish: mashina shu do'kon oldida turganda har bir mol alohida yoki hammasi birdan tushiriladi */
export function yukOyna(no = faol()?.no) {
  const h = dokonim(S, no); if (!h) return; fNo = no; const K = Object.keys(S.trunk).filter(k => GOODS[k]), D = SHOP[h.lvl - 1], joy = floor(D.cap - qutilar(dokBilan(S, h)) + .01); if (!K.length) return dokonPanel(no); if (!mashinaYaqin(h)) return toast('Mashinani shu do‘kon oldiga olib keling');
  if (K.length === 1 && GOODS[K[0]].tur === h.tur && yukTushir(h)) { dokonYangila(); return; } open('Yukni tushirish', `<p>${SHOPT[h.tur]}: ${joy} quti joy bor.</p>` + (K.length > 1 ? `<p>${bt('dYukOl', 'Hammasini tushirish', '', joy < 1)}</p>` : '') + K.map(k => row(GOODS[k].name, `Yukxonada ${S.trunk[k]} quti${GOODS[k].tur && GOODS[k].tur !== h.tur ? `. Bu ${SHOPT[GOODS[k].tur].toLowerCase()} moli: bu yerda sekinroq sotiladi` : ''}`, bt('dYukOl', 'Tushirish', k, joy < 1))).join(''));
}
// ---------- ulgurji ombor va bozorda sotish ----------
const foiz = (a, b) => round((a / b - 1) * 100), arz = v => v < -1 ? `Bugun ${-v}% arzon` : v > 1 ? `Bugun ${v}% qimmat` : 'Odatdagi narx';
export const ulgurji = () => { const c = CARS[S.car], f = yukJoy(S) - yukSoni(S), y = dist(car, P) < 30, kun = floor(hNow() / 24), bizda = t => mening().some(h => h.tur === t), L = Object.entries(GOODS).filter(([, g]) => g.cost), q = ([k, g]) => { const p = olNarx(S, k, kun); return row(g.name, `${g.box} dona ${fmt(p)} so‘m. ${arz(foiz(p, g.cost * g.box))}. Bozorda bugun: Urganch ${fmt(sotNarx(k, kun, 'bozor'))}, Xiva ${fmt(sotNarx(k, kun, 'xiva'))}${S.trunk[k] ? `. Yukxonada ${S.trunk[k]} quti` : ''}`, `<div class="btns">${bt('mol', '1 quti', k, !y || f < 1)}${bt('mol', '5 quti', k, !y || f < 5, 5, 'alt')}</div>`); }, A = L.filter(([, g]) => bizda(g.tur)), B = L.filter(([, g]) => !bizda(g.tur)); open('Ulgurji ombor', `<p>${y ? `${c.name} yukxonasi: ${yukSoni(S)} / ${yukJoy(S)} quti.` : 'Mashinangizni shu yerga olib keling: mol yukxonaga ortiladi.'} Narxlar har kuni o‘zgaradi: arzon kuni olib, bozorda yoki Xivada qimmatroqqa sotsangiz ham bo‘ladi.</p>` + (A.length ? '<h3>Do‘konlaringiz uchun</h3>' + A.map(q).join('') + '<h3>Boshqa mollar</h3>' : '') + B.map(q).join('')); };
Object.assign(tugma, { mol(k, n) { if (xarid({ t: 'mol', k, n, d: 1 })) ulgurji(); }, ulgurji });
let bozJ = 'bozor';
/** Bozorda mol sotish: j - 'bozor' (Urganch) yoki 'xiva' */
export function bozorPanel(j = bozJ) {
  bozJ = j; const K = Object.keys(S.trunk).filter(k => GOODS[k]?.cost), y = dist(car, P) < 34, kun = floor(hNow() / 24), nom = j === 'xiva' ? 'Xiva bozori' : 'Dehqon bozori', n = S.bs.k === kun ? S.bs.n : {};
  open(nom, (j === 'xiva' ? '' : `<p>${bt('hammol', 'Hammollik qilish', '', 0, 1, 'alt')}</p>`) + `<p>${K.length ? y ? 'Yukxonangizdagi molni savdogarlar qutilab oladi. Ko‘p sotganingiz sari narx sekin tushadi, ertasiga yana tiklanadi.' : 'Mashinangizni bozor oldiga olib keling: mol yukxonadan sotiladi.' : `Bu yerda yukxonadagi molni qutilab sotasiz. Avval ulgurji ombordan arzon mol oling.${j === 'xiva' ? '' : ' Xivada narx odatda balandroq.'}`}</p>` + K.map(k => { const s = n[j + k] || 0, T = talab(k), p = sotNarx(k, kun, j, s), g = GOODS[k]; return row(g.name, `${s >= T ? 'Bugun boshqa olishmaydi, ertaga keling' : `1 quti ${fmt(p)} so‘m (ombor narxidan ${foiz(p, olNarx(S, k, kun)) >= 0 ? foiz(p, olNarx(S, k, kun)) + '% baland' : -foiz(p, olNarx(S, k, kun)) + '% past'}). Bugun yana ${T - s} quti olishadi`}. Yukxonada ${S.trunk[k]} quti`, `<div class="btns">${bt('bsot', '1 quti', k, !y || s >= T)}${bt('bsot', 'Hammasi', k, !y || s >= T, 60, 'alt')}</div>`); }).join(''));
}
Object.assign(tugma, { bsot(k, n) { const r = bajar({ t: 'bsot', k, n: Math.min(n, S.trunk[k] || 1), j: bozJ }); if (!r.er) { coin(); toast(`${r.son} quti sotildi: ${fmt(r.n)} so‘m`); bozorPanel(); } } });
void close; void hud; void PI; void saqla;
