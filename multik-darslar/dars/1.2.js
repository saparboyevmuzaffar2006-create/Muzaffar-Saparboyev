import { P, Y, E, K, J, U, T, V, O, KEYINGI, BOSHI, HOL, odam, w, MQ, YUZ, hands, bigHeart, glow, belgi, seg } from '../sahna.js';
const X = HOL.xavotir, S = HOL.shod;
export const TITLES = { 0: ['ANTENATAL PARVARISH', 'I bob · 1.2-mavzu · tushuncha, maqsad, vazifalar'], 1: ['BU NIMA?', 'homiladorlikdagi muntazam kuzatuv'], 2: ['MAQSADI', 'ona va bola sog‘ bo‘lsin'], 3: ['ASOSIY VAZIFALAR', '7 ta vazifa'], 4: ['1. ERTA ANIQLASH', 'va kuzatuvga olish'], 5: ['2. MUNTAZAM BAHOLASH', 'ona va homila holati'], 6: ['3. XAVFNI TOPISH', 'asoratni erta aniqlash'], 7: ['4. PROFILAKTIKA', 'oldini olish'], 8: ['5. MASLAHAT', 'turmush tarzi va xavf belgilari'], 9: ['6. TAYYORGARLIK', 'tug‘ruq va emizish'], 10: ['7. YO‘NALTIRISH', 'o‘z vaqtida'], 11: ['ESLAB QOLING', 'bir martalik ko‘rik emas'], 12: ['KEYINGI MAVZU'] };
export const SHOTS = {
  0: BOSHI([K('bachadon'), J('n', 'b', 'stet', S, S)]),
  1: [P('d', 'ochiq'), K('bola', { flash: 1 }), J('n', 'b', 'tonometr', {}, {}, { v: ['110', '70'], lp: 'ochiq' }), E('d', 'lupa', HOL.jiddiy), U('n', ['shpris', 'dori', 'kitob'], S, { hammasi: 1, oraliq: .4 }), O([odam('b', 'qorin', { x: 560, y: 1080, s: 1.1, smile: .8 })]), K('zanjir')],
  2: [P('d', 'korsat', S), E('b', 'yurak', S, { poz: 'qorin' }), K('emizish', { flash: 1 }), E('d', 'qalqon'), O([odam('b', 'qorin', { x: 710, y: 1080, s: 1.1, ...S }), odam('n', null, { x: 360, y: 1060, s: 1.12, yaw: .35 })])],
  3: [P('d', 'ochiq2', S, { flash: 1 })], 4: [E('b', 'test', HOL.hayron), J('n', 'b', 'forma', S, S)], 5: [J('d', 'b', 'tonometr', {}, S, { v: ['110', '70'] }), K('monitor')], 6: [E('d', 'lupa', HOL.jiddiy, { chap: 1 }), K('ogoh')],
  7: [w(E('n', 'dori'), 1.1), w(E('n', 'shpris', {}, { chap: 1 }), .8), w(K('probirka'), 1)], 8: [E('n', 'tarelka', S), J('n', 'b', 'ogoh', { ...HOL.jiddiy }, HOL.tinglaydi)], 9: [E('b', 'sumka', S), K('emizish')], 10: [K('yordam'), O([odam('d', 'korsat', { x: 540, y: 1050, s: 1.2, ...HOL.jiddiy })]), K('shifoxona')],
  11: [P('d', 'korsat', {}, { flash: 1 }), w(E('d', 'taqvim', HOL.jiddiy, { s: '1', s2: 'marta?' }), .9), K('taqvim'), { b: 'nur', over: (a, k, s, t) => { hands(a.g, t, 1); bigHeart(a.g, 540, 580, 96, t); }, c: [[540, 900, 1.05], [540, 880, 1.16]], flash: 1 }],
  12: KEYINGI('1.3-MAVZU', 'TASHRIFLAR MODELI', 'va kuzatuv tamoyillari')
};
export const MUQOVA = MQ(['ANTENATAL', 'PARVARISH'], [odam('n', null, { x: 300, y: 900, s: 1.3, yaw: .25, ...S }), odam('b', 'qorin', { x: 770, y: 930, s: 1.28, yaw: -.25, ...S })], 'bola', { y: 400, r: 190 });
