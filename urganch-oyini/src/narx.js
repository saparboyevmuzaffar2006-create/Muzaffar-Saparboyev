// Uy va do'kon jihozlari: nomi, narxi, foydasi. o - egallagan joyi [yarim eni, yarim bo'yi, balandligi], shift - shiftga osiladi,
// yer - ustidan yurilaveradi, dev - orqasi devorga taqaladi, uy - faqat uyga (do'konga qo'yilmaydi)
export const JIHOZ = {
  karavot: { name: 'Karavot', price: 9e5, note: 'Uxlasangiz kuch to‘liq tiklanadi', o: [1, .5, 1.1], uy: 1 },
  plita: { name: 'Gaz plita', price: 1.2e6, note: 'Uyda ovqat to‘yimliroq pishadi', o: [.27, .32, .9], uy: 1 },
  stol: { name: 'Stol va stullar', price: 8e5, note: 'Uydagi ovqat ko‘proq to‘ydiradi', o: [1.15, .9, 1] },
  divan: { name: 'Divan', price: 1.3e6, note: 'Kunduzi dam olish mumkin', o: [.92, .45, .75] },
  tv: { name: 'Televizor', price: 1.1e6, note: 'Tumbasi bilan', o: [.86, .22, 1.25] },
  shkaf: { name: 'Javon', price: 9e5, note: 'Naqshli yog‘och javon', o: [1.22, .27, .7] },
  gilam: { name: 'Gilam', price: 6e5, note: 'Qizil naqshli xorazm gilami', o: [1.2, 1.6, .02], yer: 1 },
  xontaxta: { name: 'Xontaxta', price: 7e5, note: 'Gilam, ko‘rpacha va choy bilan', o: [1.3, 1.7, .4], yer: 1 },
  korpacha: { name: 'Ko‘rpacha va bolish', price: 2.5e5, note: 'Yerda o‘tirish va dam olish uchun', o: [1, .4, .2], yer: 1 },
  parda: { name: 'Atlas parda', price: 3.5e5, note: 'Deraza yoniga qo‘yiladi', o: [1.4, .12, 2.6] },
  chiroq: { name: 'Yulduz chiroq', price: 5.5e5, note: 'Shiftga osiladigan naqshli chiroq', o: [.4, .4, 3.1], shift: 1 },
  tuvak: { name: 'Gulli tuvak', price: 1.5e5, note: 'Feruza sopol tuvakda yashil gul', o: [.3, .3, 1.2] },
  palak: { name: 'Devor gilami', price: 4e5, note: 'Devorga osiladi', o: [.62, .06, 2.45], dev: 1 },
  vitrina: { name: 'Oynali vitrina', price: 8e5, note: 'Sopol buyumlar oyna ostida turadi', o: [.62, .32, 1.45] },
  oturgich: { name: 'Kutish o‘rindig‘i', price: 6e5, note: 'To‘rt kishilik, mehmon va xaridorlar uchun', o: [1.2, .27, .96] },
};
/** Do'konda turadigan jihozlar soni */
export const DOKJ_MAX = 24;

// ---------- pol va devor bezaklari: xona yoki do'kon uchun. 0 - odatdagisi (bepul) ----------
/** m - material, c - rang, s - naqsh o'lchami */
export const POLX = [{ name: 'Odatdagi pol', price: 0 }, { name: 'Laminat', price: 3e5, m: 'laminat' }, { name: 'Yog‘och taxta', price: 4e5, m: 'taxta' }, { name: 'Plitka', price: 4e5, m: 'plitka' }, { name: 'Marmar', price: 9e5, m: 'marmar' }, { name: 'Girih naqshli koshin', price: 1.2e6, m: 'girih', s: 1.6 }, { name: 'G‘isht pol', price: 2.5e5, m: 'gishtpol' }];
/** p - pastki naqshli qism (balandligi 1.15 m), h - hoshiya raqami */
export const DEVX = [{ name: 'Odatdagi devor', price: 0 }, { name: 'Oq suvoq', price: 1.5e5, m: 'suvoq', c: 0xfbfaf6 }, { name: 'Moviy suvoq', price: 1.5e5, m: 'suvoq', c: 0xbfd9dc }, { name: 'Sariq suvoq', price: 1.5e5, m: 'suvoq', c: 0xf3d99b }, { name: 'G‘isht devor', price: 3.5e5, m: 'gisht' }, { name: 'Girih naqshli koshin', price: 1.1e6, m: 'suvoq', c: 0xf8f2e4, p: 'girih', s: 1.15, h: 0 }, { name: 'Islimi naqshli koshin', price: 1.3e6, m: 'suvoq', c: 0xf8f2e4, p: 'islimi', s: 1.15, h: 5 }, { name: 'Ganch naqsh', price: 1.6e6, m: 'suvoq', c: 0xf6efdf, p: 'gnaqsh', s: 1.15, h: 2 }];
/** Do'kon ichining o'lchami darajasi bo'yicha: w x d ichki pol, h shift, z markaz surilishi, e eshik tomoni, ex eshik o'rni */
export const DICH = { 1: { w: 6.9, d: 8.1, h: 3.9, z: 0, e: 1, ex: 1.65 }, 2: { w: 7.3, d: 8.5, h: 4, z: 0, e: 1, ex: 1.65 }, 3: { w: 7.9, d: 8.9, h: 4.1, z: 0, e: 0, ex: 0 }, 4: { w: 8.2, d: 8.5, h: 4.5, z: -.7, e: 0, ex: 0 } };
/** Javonlar: do'kon turi -> [nomi, turishi mumkin bo'lgan mollar (yozilmasa hammasi)]. Egasi har biriga qaysi mol turishini tanlaydi */
const KIY = ['kiyim', 'atlas'], VIT = ['telefon', 'aksessuar', 'dori', 'vitamin', 'esdalik'], CHOY = ['choy', 'esdalik', 'non', 'somsa'], NON = ['patir', 'non', 'somsa', 'tort'];
export const JAVON = {
  oziq: [['Yon devor javoni'], ['Orqa javon'], ['Muzlatkich', ['suv', 'meva']], ['O‘rta javon, chap yuzi'], ['O‘rta javon, o‘ng yuzi']],
  kiyim: [['Devor osmasi, to‘rda', KIY], ['Devor osmasi, eshik yonida', KIY], ['O‘rtadagi stol'], ['Tik osma', KIY]],
  telefon: [['Yon devor javonlari'], ['Orqa javon'], ['Oynali peshtaxta', VIT]],
  dori: [['Kassa qarshisidagi javonlar'], ['Kassa tomondagi javonlar'], ['Orqa javonlar'], ['Oynali peshtaxta', VIT]],
  qurilish: [['Katta stellaj', ['emal', 'asbob']], ['Orqa javonlar'], ['Past tokchalar']],
  nonvoyxona: [['Yon devor javoni', NON], ['Orqa javon', NON], ['Oynali peshtaxta', ['tort', 'somsa', 'patir']]],
  gulxona: [['Pog‘onali tokcha', ['gul', 'kochat']], ['Orqa tokcha', ['gul', 'kochat']], ['O‘rtadagi chelaklar', ['gul']]],
  kitob: [['Yon devor javonlari', ['kitob', 'daftar']], ['Orqa javon', ['kitob', 'daftar']], ['O‘rtadagi stol', ['kitob', 'daftar', 'esdalik']]],
  hunar: [['Yon devor tokchalari', ['sopol', 'esdalik']], ['Orqa devor', ['gilam', 'atlas']], ['O‘rtadagi stol', ['sopol', 'esdalik']]],
  avto: [['Shina stellaji', ['shina']], ['Orqa javon', ['moy', 'emal', 'asbob']], ['Yon javon', ['moy', 'emal', 'asbob']]],
  mebel: [['Chap qator', ['stul', 'kreslo']], ['O‘ng qator', ['stul', 'kreslo']], ['Orqa tokcha', ['sopol', 'esdalik', 'kochat', 'gilam']]],
  choyxona: [['Peshtaxta', ['choy', 'somsa', 'non']], ['Peshtaxta ortidagi tokcha', CHOY], ['To‘rdagi tokcha', CHOY]],
};
const { PI } = Math;
const xonalar6 = (b, f, q = '') => { const n = v => q ? q + v.toLowerCase() : v; return [[n(f ? 'Yotoqxona' : 'Mehmonxona'), -6.7, -2, 0, b, f], [n(f ? 'Bolalar xonasi' : 'Oshxona'), 2, 6.7, 0, b, f], [n(f ? 'Orqa chap xona' : 'Yotoqxona'), -6.7, -2, -b, 0, f], [n(f ? 'Orqa o‘ng xona' : 'Kichik xona'), 2, 6.7, -b, 0, f], [n('Dahliz'), -2, 2, -b + 1.9, b, f], [n('Yuvinish xonasi'), -2, 2, -b, -b + 1.9, f]]; };
/** Har bir uy turi: f - qavat pollari balandligi, ich - ichki to'rtburchaklar, j - jihozning odatiy joyi [x, z, burilish, qavat] (uy markazidan),
    x - xonalar [nomi, x0, x1, z0, z1, qavat]: har biriga alohida pol va devor bezagi tanlanadi */
export const UYT = [
  { f: [.32], ich: [[-7.6, 7.6, -6.6, -2.6], [-7.6, -2.8, -2.6, 6.6]], j: { karavot: [5.6, -5.6, PI / 2, 0], plita: [-7.1, 5.6, PI / 2, 0], stol: [-5.4, 1.2, 0, 0], divan: [.2, -6, 0, 0], tv: [.2, -3, PI, 0], shkaf: [-5.2, -6.3, 0, 0], gilam: [.2, -4.5, 0, 0], xontaxta: [.2, -4.5, 0, 0], korpacha: [5.4, -3.4, 0, 0], parda: [-5.2, 6.5, PI, 0], chiroq: [.2, -4.6, 0, 0], tuvak: [2.5, -6.2, 0, 0], palak: [7.53, -4.6, -PI / 2, 0], vitrina: [-7.25, -4.6, PI / 2, 0], oturgich: [-7.3, 2.6, PI / 2, 0] },
    x: [['Mehmonxona', -2.6, 3, -6.6, -2.4, 0], ['Yotoqxona', 3, 7.6, -6.6, -2.4, 0], ['Dahliz', -7.6, -2.6, -6.6, -2.4, 0], ['Oshxona', -7.6, -2.6, -2.4, 6.6, 0]] },
  { f: [.5], ich: [[-6.7, 6.7, -4.7, 4.7]], j: { karavot: [-5.4, -3.4, PI / 2, 0], plita: [6.3, 3.9, -PI / 2, 0], stol: [4, 1.6, 0, 0], divan: [-4.4, .7, 0, 0], tv: [-4.4, 4.2, PI, 0], shkaf: [-3.45, -.4, PI, 0], gilam: [-4.4, 2.4, 0, 0], xontaxta: [-4.4, 2.3, 0, 0], korpacha: [4.4, -3.9, 0, 0], parda: [-4.6, 4.6, PI, 0], chiroq: [-4.4, 2.3, 0, 0], tuvak: [-6.3, .5, 0, 0], palak: [-4.4, .14, 0, 0], vitrina: [6.33, -2.4, -PI / 2, 0], oturgich: [-1.62, 0, PI / 2, 0] },
    x: xonalar6(4.7, 0) },
  { f: [.5, 4.05], ich: [[-6.7, 6.7, -5.2, 5.2]], j: { karavot: [-5.4, 3.6, PI / 2, 1], plita: [6.3, 4.2, -PI / 2, 0], stol: [4, 1.8, 0, 0], divan: [-4.4, .7, 0, 0], tv: [-4.4, 4.7, PI, 0], shkaf: [-4.4, .4, 0, 1], gilam: [-4.4, 2.6, 0, 0], xontaxta: [-4.4, 2.5, 0, 0], korpacha: [4.4, 1.2, 0, 1], parda: [-4.9, 5.1, PI, 0], chiroq: [-4.4, 2.6, 0, 0], tuvak: [-6.3, .5, 0, 0], palak: [-4.4, .14, 0, 0], vitrina: [6.33, -2.6, -PI / 2, 0], oturgich: [-1.62, 0, PI / 2, 0] },
    x: [...xonalar6(5.2, 0, '1-qavat: '), ...xonalar6(5.2, 1, '2-qavat: ')] },
];

/** Uy markazidan (x, z) nuqta qaysi xonada (chetda bo'lsa eng yaqini). f - qavat */
export function xonasi(t, x, z, f = 0) { let b = -1, bd = 1e9; UYT[t].x.forEach(([, x0, x1, z0, z1, q], i) => { if (q !== f) return; const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)); if (d < bd - 1e-9) { bd = d; b = i; } }); return b; }
const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
/** Bezaklar qisqa yozuvda: har xona uchun ikki belgi (pol, devor), oxiridagi nollar tashlanadi. Bino kalitida va serverda shu ishlatiladi */
export const bezYoz = (bez, n) => { let r = ''; for (let i = 0; i < n; i++) { const b = bez[i] || [0, 0]; r += B36[b[0]] + B36[b[1]]; } return r.replace(/(00)+$/, ''); };
export const bezOqi = (s = '') => { const r = {}; for (let i = 0; i * 2 < s.length; i++) { const p = B36.indexOf(s[i * 2]), d = B36.indexOf(s[i * 2 + 1]); if (p > 0 || d > 0) r[i] = [p, d]; } return r; };
