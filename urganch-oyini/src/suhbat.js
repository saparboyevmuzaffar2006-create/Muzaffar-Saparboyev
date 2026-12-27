// Suhbat: ekran pastidagi gaplashuv oynasi va ko'chadagi odamlar bilan muloqot. Oyna ochiq turganda kamera suhbatdoshga qaraydi
import { S, G, P, car, mode, $, esc, random, floor, round, sin, cos, atan2, abs, hypot, lerp, min, dist, PI, once } from './umumiy.js';
import { cam } from './sahna.js';
import { PLACES, GOODS, fmt, short } from './data.js';
import { ulgurjiMaslahat } from './maslahat.js';
import { SHOXOB, yaqinShox } from './joy15.js';
import { bajar, toast } from './ekran.js';
import { gapir } from './musiqa.js';
import { sound } from './tovush.js';
const tan = L => L[floor(random() * L.length)];
/** o: kim, kasb, matn, jav: [[yozuv, amal]], q(): suhbatdosh joyi {x,y,z,r}, ovoz. Javob bosilganda oyna yopiladi, amal yangisini ochishi mumkin */
export function gap(o) {
  const e = $('gap'), yangi = !G.gap; G.gap = { ...o, k: G.gap?.k || 0, q: o.q || G.gap?.q }; e.innerHTML = `<div class="g"><b>${esc(o.kim)}</b>${o.kasb ? `<small>${esc(o.kasb)}</small>` : ''}<p>${esc(o.matn)}</p></div><div class="j${o.jav.length > 3 ? ' kop' : ''}">${o.jav.map((j, i) => `<button data-i="${i}">${esc(j[0])}</button>`).join('')}</div>`; e.hidden = false; $('hud').classList.add('gapda'); if (o.ovoz) gapir(o.ovoz); else sound(420, .05, 'triangle', .03); if (yangi) { P.v = 0; G.panelda?.(); G.gap.y0 = [cam.position.x, cam.position.y, cam.position.z]; }
}
export const gapYop = () => { if (!G.gap) return; const f = G.gap.yopildi; G.gap = null; $('gap').hidden = true; $('hud').classList.remove('gapda'); G.birinchi = true; f?.(); };
$('gap').onclick = e => { const b = e.target.closest('button'); if (!b || !G.gap) return; const j = G.gap.jav[+b.dataset.i], o = G.gap; j[1]?.(); if (G.gap === o) gapYop(); };
addEventListener('keydown', e => { if (G.gap && /^Digit[1-4]$/.test(e.code)) $('gap').querySelectorAll('button')[+e.code[5] - 1]?.click(); });
/** Kamera suhbatdoshning yuziga yumshoq buriladi */
export function gapKamera(dt) {
  const o = G.gap, q = o.q?.(); if (!q) return; o.k = min(1, o.k + dt * 1.7); const k = o.k * o.k * (3 - 2 * o.k), hy = q.y + (q.b || 1.5), m = mode.in ? { x: car.x + sin(car.h) * 2.6 + cos(car.h) * 1.9, z: car.z + cos(car.h) * 2.6 - sin(car.h) * 1.9 } : { x: P.x, z: P.z }, a = atan2(m.x - q.x, m.z - q.z) + (mode.in ? 0 : .42), D = mode.in ? 2.5 : 2; let d = D; if (!mode.sahna) d = Math.max(.7, D * G.muhit.olam.tos.nur(q.x, hy, q.z, q.x + sin(a) * D, hy + .1, q.z + cos(a) * D, .15) - .05);
  const x = q.x + sin(a) * d, z = q.z + cos(a) * d, y = hy + .1; if (!o.c0) o.c0 = cam.position.clone(); cam.position.set(lerp(o.c0.x, x, k), lerp(o.c0.y, y, k), lerp(o.c0.z, z, k)); const yx = cos(a) * .32, yz = -sin(a) * .32; cam.lookAt(q.x + yx * k, hy - .42 * k, q.z + yz * k); if (!mode.in) G.people.hide(0);
}

// ---------- ko'chadagi odamlar ----------
const TOMON = ['janub', 'janubi-sharq', 'sharq', 'shimoli-sharq', 'shimol', 'shimoli-g‘arb', 'g‘arb', 'janubi-g‘arb'];
/** Joygacha qancha va qaysi tomonda: haqiqiy masofa */
const qayer = p => { const d = abs(p.x - P.x) + abs(p.z - P.z), i = (round(atan2(p.x - P.x, p.z - P.z) / (PI / 4)) + 8) % 8, m = d < 950 ? `${Math.max(50, round(d / 50) * 50)} metr` : `${(d / 1000).toFixed(1).replace('.', ',')} km`; return `${TOMON[i]} tomonda, ${m}cha`; };
const ISM = { m1: 'Jasur', m2: 'Rustam aka', m3: 'Bekzod', m4: 'Kamol', w1: 'Dilnoza', w2: 'Malika', w3: 'Hojar aya', w4: 'Zulfiya opa' }, KATTA = { m2: 1, w3: 1, w4: 1 };
const men = t => KATTA[t] ? t === 'w3' ? 'bolam' : 'uka' : 'aka';
const VAQT = () => { const h = S.hour; return h < 5 ? 'tun' : h < 10 ? 'tong' : h < 17 ? 'kun' : h < 21 ? 'oqshom' : 'tun'; };
const SALOM = {
  tong: k => [`Assalomu alaykum! Xayrli tong. Ertalab havo toza, yurgingiz keladi, a?`, `Va alaykum assalom, ${k}! Erta turganga baraka deyishadi.`, `Xayrli tong, ${k}! Tandirdan hozir uzilgan nonga ketyapman.`], kun: k => [`Va alaykum assalom, ${k}! Yaxshi yuribsizmi?`, `Salom! Kun qizib ketdi, soyadan yursangiz-chi.`, `Assalomu alaykum. Tinchlikmi, ${k}? Bir narsa so‘ramoqchimisiz?`], oqshom: k => [`Xayrli oqshom, ${k}! Ishdan qaytyapsizmi?`, `Va alaykum assalom. Oqshom salqinida aylanib yuribman.`, `Assalomu alaykum! Shu paytda shahar juda chiroyli bo‘ladi.`], tun: k => [`Assalomu alaykum. Kech bo‘lib qoldi-ku, ${k}, uxlamayapsizmi?`, `Va alaykum assalom. Tungi Urganch jim, yaxshi.`],
};
const AHVOL = [
  () => S.hour < 11 ? 'Xudoga shukr, yaxshi. Nonushtaga qaymoq bilan issiq non yedik.' : 'Xudoga shukr. Bugun uyda mehmon bor, tuxum barak tugyapmiz.', () => 'Rahmat, yaxshi. Bolalar maktabdan keldimi, uy bozorga aylanadi.', () => 'Yaxshi, o‘zingiz-chi? Ishlaringiz joyidami?', () => 'Shukr. Qovun pishig‘i boshlanganidan beri dalada odam ko‘p, savdo ham yaxshi.',
  () => G.havo?.k === 'yom' ? 'Yaxshi, faqat yomg‘ir ivitib qo‘ydi. Yo‘l ham sirpanchiq, ehtiyot bo‘ling.' : G.havo?.k === 'qor' ? 'Sovqotib qoldim, lekin bolalar qorga juda xursand.' : G.havo?.k === 'tuman' ? 'Yaxshi. Tumanda mashinalar ko‘rinmay qolyapti, sekin haydang.' : 'Yaxshi! Havo ham joyida, kayfiyat ham.', () => 'Zo‘r! Kecha Xivaga borib keldik, Kalta Minor oldida rasmga tushdik.', () => 'Bir amallab yuribmiz. Hamma narsa qimmatlashdi, lekin tirikchilik o‘tadi.',
];
const SAVOLGA = [['Rahmat, hammasi joyida', ['Shunday bo‘lsin! Salomat bo‘ling.', 'Juda yaxshi. Kuningiz xayrli o‘tsin!']], ['Ish ko‘p, charchadim', ['Dam olishni ham unutmang. Sog‘liq birinchi o‘rinda.', 'Bir piyola choy iching, hammasi o‘tib ketadi.']], ['Xursandman, ishlar zo‘r', ['Ko‘z tegmasin! Baraka topsin.', 'Yaxshi gap eshitish ham yaxshi. Omad!']]];
const FIKR = [
  () => S.biz.length > 1 ? `Do‘konlaringiz ko‘payib ketibdi, ko‘z tegmasin! Har biriga sotuvchi qo‘yib, o‘zingiz mol tashing.` : S.shop.lvl ? `Do‘koningiz haqida eshitdim. Narxni ko‘tarib yubormasangiz, xaridor o‘zi keladi.` : 'O‘zingizning ishingizni oching. Do‘kon olsangiz, kichik boshlab, keyin kattalashtirasiz.', () => ulgurjiMaslahat(), () => S.uy.tur < 1 ? 'Eski hovlingiz bor-ku? Asta-sekin yangi uy quring, material narxi hozircha chidasa bo‘ladi.' : 'Uyingiz chiroyli bo‘pti. Ayvoniga supa qo‘ysangiz, yozda uyga kirgingiz kelmaydi.', () => 'YPX hozir qattiq turibdi. Tezlikni oshirmang, qizilda o‘tmang: jarimasi katta.', () => S.trips.xiva ? 'Xivani ko‘ribsiz. Endi Samarqand bilan Buxoroga ham boring.' : 'Xivaga borib keling, yo‘l ochiq. Ichan Qal’ada minoraga chiqsa ham bo‘ladi.', () => 'Mashinangizga propan qo‘ydiring. Benzinning yarim puliga yurasiz.', () => 'Kechqurun taksi qiling: yo‘lovchi ko‘p, haqi ham kunduzgidan baland.',
];
const XAYR = ['Xayr, sog‘ bo‘ling!', 'Omon bo‘ling!', 'Xayr, yaxshi boring!', 'Ko‘rishguncha!'];
const JOYL = [['Bozor', 'bozor'], ['Yoqilg‘i shoxobchasi', '*shox'], ['Avtoservis', 'servis'], ['Oshxona', 'oshxona'], ['Dorixona', 'dori'], ['Vokzal', 'vokzal']];
let hozOdam = null;
/** p: piyoda yoki sotuvchi. kim - qiyofasi, q() - joyi, xil: 'yolovchi', 'sotuvchi', 'ishchi' */
export function suhbatlash(p) {
  const n = ISM[p.kim] || (p.kim === 'p_usta' ? 'Sherzod usta' : 'Aziz'), k = men(p.kim), kasb = p.xil === 'sotuvchi' ? 'Sotuvchi' : p.xil === 'ishchi' ? 'Ishchi' : ''; hozOdam = p; p.gapda = true; const b = (matn, jav, ovoz) => gap({ kim: n, kasb, matn, jav, q: p.q, ovoz, yopildi() { p.gapda = false; hozOdam = null; } });
  const yakun = t => b(t, [['Xayr, sog‘ bo‘ling', () => { toast(tan(XAYR)); }]]), bosh = matn => { const J = [['Ahvollaringiz qalay?', () => { const i = floor(random() * AHVOL.length), t = AHVOL[i](); if (i === 2) b(t, SAVOLGA.map(([s, r]) => [s, () => bosh(tan(r))])); else bosh(t); }], ['Bir maslahat bering', () => bosh(tan(FIKR)())], ['Yo‘l ko‘rsatib yuboring', () => b('Qayerga bormoqchisiz?', JOYL.map(([s, q]) => [s, () => { const o = q === '*shox' ? PLACES[yaqinShox(P.x, P.z).k] : PLACES[q]; yakun(`${s}mi? ${qayer(o)[0].toUpperCase() + qayer(o).slice(1)} yuring. Xaritangizga belgilab qo‘ydim, sariq ustunga qarab boravering.`); G.nav = o; }]))], ['Xayr', () => toast(tan(XAYR))]]; b(matn, J); };
  bajar({ t: 'suhbat' }, true); if (p.xil === 'sotuvchi') bosh(tan([`Keling, ${k}! Marhamat, ko‘raverish bepul.`, 'Assalomu alaykum! Nima qidiryapsiz?', `Xush kelibsiz! Bugun hammasi yangi keldi.`])); else if (p.xil === 'ishchi') bosh(tan(['Va alaykum assalom! Ish ko‘p, lekin gaplashishga vaqt topamiz.', `Assalomu alaykum, ${k}. Ishlayapmiz, tirikchilik.`])); else bosh(tan(SALOM[VAQT()](k)));
}
void GOODS; void fmt; void short; void hypot; void once; void dist; void SHOXOB; void hozOdam;
