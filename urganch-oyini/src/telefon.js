// O'yin telefoni: xarita, do'stlar, xabarlar, uy, do'kon, hisob va sozlamalar
import { $, S, G, P, mode, round, esc, once, ochir, saqlangan, tugma } from './umumiy.js';
import { open, close, ochiq, bt, row, bajar, toast, fmt, short, saqla } from './ekran.js';
import { boylik, daraja } from './qoida.js';
import { UYLAR, CARS, SHOPS } from './data.js';
import { RULLAR, rulTur } from './boshqaruv.js';
import { kuchQoy, sound } from './tovush.js';
import { giro, giroOch, giroNol, titra } from './sezgi.js';
import { katta } from './xarita.js';
import { hud } from './hud.js';
const I = { xarita: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>', dost: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c0-4 3-6.4 6.5-6.4s6.500 2.400 6.500 6.400M16 5a3.200 3.200 0 0 1 0 6.200M18 14c2.300.8 3.500 3 3.500 6"/>', xabar: '<path d="M3 5h18v14H3z"/><path d="M3 6l9 7 9-7"/>', odam: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3.600-7.600 8-7.600s8 2.600 8 7.600"/>', uy: '<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>', dokon: '<path d="M4 9l1.500-5h13L20 9M4 9h16v2a2.700 2.700 0 0 1-5.300 0 2.700 2.700 0 0 1-5.400 0A2.700 2.700 0 0 1 4 11zM5.500 14v6h13v-6"/>', ish: '<path d="M3 8h18v12H3zM8 8V5h8v3M3 13h18"/>', mashina: '<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="7.500" cy="17" r="1.700"/><circle cx="16.500" cy="17" r="1.700"/>', hisob: '<path d="M3 6h18v13H3zM3 10h18M15 14.500h3"/>', albom: '<path d="M3 5h18v14H3z"/><circle cx="8.500" cy="10" r="1.700"/><path d="M4 18l5-4 3 2 4-5 5 6"/>', soz: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/>', kabinet: '<path d="M4 4h16v16H4zM4 9h16M9 9v11"/>', promo: '<path d="M3 7h18v4a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v11"/>' };
const ilova = (a, n, i, son) => `<button data-a="${a}"><svg viewBox="0 0 24 24">${I[i]}</svg>${n}${son ? `<i>${son > 99 ? '99+' : son}</i>` : ''}</button>`;
export function telefon() {
  if (ochiq() && $('ph').textContent === 'Telefon') return close(); const on = G.net.on, s = on ? G.net.sanoq() : {};
  open('Telefon', `<div class="ilova">${ilova('katta', 'Xarita', 'xarita')}${on ? ilova('dostlar', 'Do‘stlar', 'dost', s.sorov) + ilova('xabarlar', 'Xabarlar', 'xabar', s.xabar) + ilova('odamlar', 'O‘yinchilar', 'odam') : ''}${ilova('uyim', 'Uyim', 'uy')}${ilova('dokonim', 'Do‘konim', 'dokon')}${ilova('ishlar', 'Ish topish', 'ish')}${ilova('garajT', 'Mashinam', 'mashina')}${ilova('hisobim', 'Hisobim', 'hisob')}${ilova('albom', 'Albom', 'albom')}${on ? ilova('promokod', 'Promokod', 'promo') : ''}${on && G.net.me?.egasi ? ilova('kabinet', 'Kabinet', 'kabinet') : ''}${ilova('sozlama', 'Sozlamalar', 'soz')}</div>`);
}
G.telefon = telefon;
const hisobim = () => { const s = S.shop, u = S.uy, n = (a, b) => `<div class="row"><span>${a}</span><b>${b}</b></div>`; open('Hisobim', (G.net.on ? G.net.hisobYozuv() : '<p>Oflayn hisob: shu telefonda saqlanadi.</p>') + n('Pul', fmt(S.money) + ' so‘m') + n('Umumiy boylik', fmt(boylik(S)) + ' so‘m') + n('Daraja', daraja(S)) + n('Uy', `${u.no + 1}-hovli, ${u.quril ? 'qurilyapti' : UYLAR[u.tur].name.toLowerCase()}`) + n('Do‘kon', s.lvl ? `${s.no + 1}-do‘kon, ${s.lvl}-daraja` : 'Yo‘q') + n('Mashinalar', S.cars.length) + n('Bajarilgan ishlar', S.stats.jobs) + n('Sotilgan mol', S.stats.sold) + n('Jami daromad', fmt(S.stats.earned)) + n('Kun', S.day)); };

// ---------- sozlamalar ----------
/** Giroskopga o'tish: ruxsat berilmasa yoki sensor bo'lmasa oldingi boshqaruvga qaytadi */
async function giroYoq() { const ol = await giroOch(), qayt = x => { if (S.soz.bur !== 2) return; S.soz.bur = 0; sozQolla(); sozSaqla(); toast(x); if (ochiq() && $('ph').textContent === 'Sozlamalar') sozlama(); }; setTimeout(() => { if (!giro.bor) qayt(ol ? 'Bu qurilmada giroskop topilmadi' : 'Telefon harakatidan foydalanishga ruxsat berilmadi'); else giroNol(); }, 1600); }
const qiy = (k, d) => S.soz[k] ?? d, surgich = (k, n, d, a = 0, b = 1) => `<div class="row" style="grid-template-columns:minmax(0,1fr) minmax(120px,220px)"><span>${n}</span><input type="range" aria-label="${n}" min="${a}" max="${b}" step=".05" value="${qiy(k, d)}" data-s="${k}"></div>`, tanlov = (k, n, d, L) => `<div class="row"><span>${n}</span><div class="btns tab" style="margin:0">${L.map((t, i) => `<button data-a="sQoy" data-k="${k}" data-n="${i}" class="${qiy(k, d) === i ? '' : 'alt'}">${t}</button>`).join('')}</div></div>`;
export function sozlama() {
  const on = G.net.on; open('Sozlamalar', '<h3 style="margin-top:0">Mashina boshqaruvi</h3>' + tanlov('bur', 'Burish', 0, ['< > tugmalar', 'Rul', 'Giroskop']) + (!S.soz.bur ? '' : `<div class="rullar">${RULLAR.map(([n, s], i) => `<button data-a="sQoy" data-k="ruld" data-n="${i}" class="${(S.soz.ruld | 0) === i ? 'on' : ''}"><svg viewBox="0 0 200 200">${s}</svg>${n}</button>`).join('')}</div>`) + (S.soz.bur === 2 ? '<p>Telefonni rul kabi o‘ngga yoki chapga buring. Ekrandagi rulni bossangiz, telefonning shu holati to‘g‘ri yurish bo‘ladi.</p>' + surgich('gs', 'Sezgirligi', .5) : '') + tanlov('tit', 'To‘qnashuvda tebranish', 0, ['Yoqiq', 'O‘chiq']) + tanlov('kam', 'Kamera', 0, ['Tashqi', 'Old', 'Ichki'])
    + '<h3>O‘yin tovushi</h3>' + surgich('ov', 'Balandligi', .8) + (on ? '<h3>Ovozli chat</h3>' + G.ovoz.sozlama(tanlov, surgich) + '<h3>Matnli chat</h3>' + tanlov('ch', 'Yangi xabarlar', 0, ['Ko‘rsatish', 'Yashirish']) + row('Bloklanganlar', `${S.hid.length} kishi`, bt('bloklar', 'Ko‘rish', '', !S.hid.length)) : '<p>Ovozli va matnli chat onlayn shaharda ishlaydi.</p>')
    + '<h3>Ko‘rinish sifati</h3>' + tanlov('sif', 'Sifat', 0, ['O‘zi tanlaydi', 'Past', 'Yuqori']) + (on ? G.net.hisobSoz(tanlov) : '') + `<p style="margin-top:16px">${bt('bosh', 'Bosh sahifaga chiqish', '', 0, 1, 'alt')}</p>`);
  $('pb').oninput = e => { const k = e.target.dataset.s; if (!k) return; S.soz[k] = +e.target.value; kuchQoy(); G.ovoz?.yangila(); }; $('pb').onchange = e => { if (e.target.dataset.s) { if (e.target.dataset.s === 'ov') sound(660, .12); sozSaqla(); } };
}
export const sozSaqla = () => { G.net.on ? G.net.holat(true) : saqla(); };
export const sozQolla = () => { rulTur(); kuchQoy(); G.sifatQoy?.(); G.ovoz?.yangila(); };
Object.assign(tugma, { katta: () => mode.trip ? toast('Xarita Urganchda ishlaydi') : katta(), hisobim, sozlama, mashinaYol() { G.nav = { x: G.car.x, z: G.car.z, name: 'Mashinam' }; close(); }, bosh() { saqla(); G.net.chiq?.(); setTimeout(() => location.reload(), 400); } });
// data-n="0" ham kerak: umumiy bosish (+n || 1) nolni 1 ga aylantiradi, shuning uchun qiymat to'g'ridan-to'g'ri olinadi
tugma.sQoy = (k, _, d) => { S.soz[k] = +d.n; if (k === 'bur' && +d.n === 2) giroYoq(); if (k === 'tit') titra(80); if (k === 'kam') G.birinchi = true; sozQolla(); sozSaqla(); sozlama(); };
$('tel').onclick = telefon; $('mapbox').onclick = () => tugma.katta();
void P; void esc; void once; void ochir; void saqlangan; void SHOPS; void short; void bajar; void hud;
