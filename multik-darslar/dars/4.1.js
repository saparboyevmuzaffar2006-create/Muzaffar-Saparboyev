import { P, Y, E, K, J, U, T, V, O, KEYINGI, BOSHI, HOL, odam, w, MQ, YUZ, card, seg, rasm } from '../sahna.js';
const S = { ...HOL.shod, nobelly: 1 }, X = { ...HOL.xavotir, nobelly: 1 }, Z = HOL.jiddiy, G = { ...HOL.ogriq, nobelly: 1 }, F = { flash: 1 };
// Madina qo‘lida chaqaloq
const AR = [{ side: 1, to: [70, 330], pose: 'tinch' }, { side: -1, to: [-70, 345], pose: 'tinch' }];
const bolali = (x, y, s) => (a, k, z, t) => rasm(a.g, 'bola2', x, y + Math.sin(t * 1.6) * 5, s, t);
const M = (x = {}) => ({ p: [odam('b', null, { x: 540, y: 900, s: 1.5, gy: .4, ...S, arms: AR })], over: bolali(545, 1255, 2), c: [[540, 960, 1.02], [540, 930, 1.1]], ...x });
const UY = (x = {}) => ({ b: 'tashqi', blur: true, p: [odam('n', null, { x: 300, y: 1040, s: 1.18, yaw: .3, ...S }), odam('b', null, { x: 770, y: 1050, s: 1.14, yaw: -.25, ...S, arms: AR })], over: bolali(775, 1320, 1.5), c: [[540, 1000, 1.03], [540, 980, 1.12]], ...x });
export const TITLES = { 0: ['ONA VA CHAQALOQ', 'IV bob · 4.1-mavzu · tug‘ruqdan keyin'], 1: ['8 TA TASHRIF', 'homiladorlikda'], 2: ['9-TASHRIF', 'tug‘ruqdan so‘ng'], 3: ['1. ONA HOLATI', 'shikoyat, ahvol, kayfiyat'], 4: ['2. MASHQLAR', 'tos tubi mushaklari uchun'], 5: ['3. TROMBOZ XAVFI', 'kompression paypoq'], 6: ['CHAQALOQ UCHUN', 'emizish va parvarish'], 7: ['CHAQALOQ UCHUN', 'skrining va emlash'], 8: ['REZUS-OMIL', 'ona manfiy, chaqaloq musbat'], 9: ['72 SOAT', 'anti-D shu muddatda'], 10: ['KAYFIYAT', 'Edinburg shkalasi: 10 savol'], 11: ['10 BALL VA KO‘P', 'mutaxassisga yuboriladi'], 12: ['DARHOL YORDAM!', '103'], 13: ['ESLAB QOLING', '9-tashrifni o‘tkazib yubormang'] };
export const SUB = {};
export const SHOTS = {
  0: [w(P('n', 'salom', { enter: 1, ...S }, F), 1.1), w(M(F), 1.3), w(UY(), 1)], 1: [E('n', 'taqvim', S, { s: '8', s2: 'tashrif', px: 78, flash: 1 })], 2: [E('b', 'taqvim', S, { s: '9', s2: 'tashrif', px: 78, flash: 1 }), UY()],
  3: [J('n', 'b', null, {}, X, F), J('n', 'b', 'tonometr', {}, S, { v: ['110', '70'] }), Y('b', S)], 4: [E('b', 'yurish', S, F)], 5: [K('oyoq', F), K('paypoq')], 6: [K('emizish', F), M()], 7: [E('n', 'forma', S, F), E('n', 'shpris', S, { chap: 1 })],
  8: [K('probirka', F), w(E('b', 'bola2', S), 1.1), E('n', 'shpris', {}, { chap: 1 })], 9: [YUZ('72', 'soat ichida', F)], 10: [E('b', 'forma', X, F), E('b', 'yurak', S, { chap: 1 })], 11: [w(YUZ('10+', 'ball', F), .9), J('d', 'b', null, S, X)],
  12: [E('b', 'qon', G, F), w(E('b', 'chaqmoq', G, { chap: 1 }), .9), K('raqam', F)],
  13: [E('n', 'taqvim', S, { s: '9', s2: 'tashrif', px: 78, flash: 1 }), w(UY(F), .9), { b: 'tashqi', blur: true, over: (a, k) => card(a.g, 540, 800, seg(k, 0, .4), '4.2-MAVZU', 'ONA SALOMATLIGI', 'tug‘ruqdan keyingi asoratlar'), notitle: 1, c: [[540, 900, 1], [540, 890, 1.05]], w: 1.4 }]
};
export const MUQOVA = MQ(['TUG‘RUQDAN', 'KEYIN'], [odam('n', null, { x: 310, y: 940, s: 1.3, yaw: .25, ...S }), odam('b', null, { x: 790, y: 960, s: 1.25, yaw: -.2, ...S })], 'bola2', { y: 400, r: 195 });
