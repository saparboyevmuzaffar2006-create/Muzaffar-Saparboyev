import { clamp, lerp, seg, ss, eio, eo, back, mulberry } from '/core/lib.js';
import { W, H, P, sheet, full, put, putFull, bloom, flick, layer, plaque, strip, TX, F } from './paper.js';
import * as A from './art.js';
await Promise.all([document.fonts.load('700 60px Lora', 'Tug‘ruq'), document.fonts.load('500 60px Lora', 'Tug‘ruq')]);
const g0 = document.getElementById('c').getContext('2d');
const T = [0, 10, 20, 30, 40, 50, 60, 67.5, 75], EV = []; const ev = (t, type, a = {}) => EV.push({ t, type, ...a });
const text = (list) => { const s = list; return (g, t) => s.forEach(f => f(g, t)); };
const pq = (id, l, y, a, b, o) => { ev(a, 'drop'); return plaque(id, l, y, a, b, o); };
const st = (id, s, x, y, a, b, o) => { ev(a, 'slide'); return strip(id, s, x, y, a, b, o); };
const sky = (col, stars, glow, seed = 3) => full(col, g => g.fillRect(-P, -P, W + 2 * P, H + 2 * P), { shadow: false, rim: 0, glow, over: g => { const r = mulberry(seed); g.fillStyle = '#ffeec4'; for (let i = 0; i < stars; i++) { g.globalAlpha = .25 + r() * .7; g.beginPath(); g.arc(r() * W, r() * 1150, 1 + r() * 2.6, 0, 7); g.fill(); } g.globalAlpha = 1; } });

// ——— qishloq (1- va 8-sahna) ———
const WINS = [];   // [layer, x,y,w,h]
function village() {
  const hs = { far: [[60, 1130, 130, 74], [300, 1110, 150, 84], [690, 1120, 140, 80], [880, 1140, 150, 76]], mid: [[-40, 1330, 260, 140], [800, 1320, 300, 150]], near: [[-90, 1590, 330, 200], [850, 1600, 340, 190]] };
  const w = { far: [], mid: [], near: [] };
  for (const k in hs) for (const [x, y, a, b] of hs[k]) { const n = k === 'far' ? 2 : 2; for (let i = 0; i < n; i++) w[k].push([x + a * (.16 + i * .34), y - b * .62, a * .16, b * .36]); }
  return {
    w, sky: sky('#1a2858', 90, { x: 540, y: 420, r: 1100, a: .34, col: '150,170,255' }), moon: A.moonS(62),
    m1: full('#5f7cbc', g => A.ridge(g, 1010, 300, 4.2, .0042, 1), { glow: { x: 600, y: 900, r: 800, a: .22, col: '180,200,255' }, sb: 24 }),
    m2: full('#46609f', g => { A.ridge(g, 1130, 170, 11, .005); for (const [x, y, a, b] of hs.far) A.house(g, x, y, a, b); for (const [x, h] of [[30, 150], [215, 170], [480, 190], [520, 150], [640, 200], [845, 180], [1050, 160]]) A.poplar(g, x, 1140, h); }, { glow: { x: 540, y: 1150, r: 700, a: .2 } }),
    m3: full('#2f437f', g => { A.ridge(g, 1350, 60, 21, .004); for (const [x, y, a, b] of hs.mid) A.house(g, x, y, a, b); for (const [x, h] of [[250, 330], [300, 270], [770, 350]]) A.poplar(g, x, 1360, h); A.round(g, 1060, 1350, 190, 4); }, { glow: { x: 540, y: 1330, r: 650, a: .28 } }),
    home: full('#8a4f3c', g => { A.house(g, 300, 1560, 480, 310); g.fillRect(-P, 1550, W + 2 * P, 600); }, { glow: { x: 540, y: 1400, r: 520, a: .34 }, over: g => { g.fillStyle = '#25346a'; g.fillRect(-P, 1552, W + 2 * P, 600); g.fillStyle = 'rgba(40,16,16,.6)'; g.fillRect(322, 1360, 84, 190); } }),
    m4: full('#141d42', g => { A.ridge(g, 1640, 40, 31, .006); for (const [x, y, a, b] of hs.near) A.house(g, x, y, a, b); A.round(g, 262, 1640, 200, 7); A.poplar(g, 830, 1640, 420); }, { glow: { x: 540, y: 1500, r: 500, a: .14 } }),
    arch: A.arch(), mom: A.mother()
  };
}
function drawVillage(g, V, cam, lt, t, L, all) {   // L: bosh deraza, all(i): qolganlari
  let k = 0; const ws = n => V.w[n].forEach(q => A.win(g, ...q, all(k++)));
  layer(g, cam, .15, g => { putFull(g, V.sky, 1); }); layer(g, cam, .2, g => { put(g, V.moon, 540 - 62, 150); bloom(g, 540, 212, 260, .28, '170,185,255'); });
  layer(g, cam, .35, g => putFull(g, V.m1, 1)); layer(g, cam, .55, g => { putFull(g, V.m2, .4 + L * .6); ws('far'); }); layer(g, cam, .75, g => { putFull(g, V.m3, .3 + L * .7); ws('mid'); });
  layer(g, cam, 1, g => {
    putFull(g, V.home, L); const x = 440, y = 1318, w = 250, h = 200;
    g.fillStyle = '#0a0d20'; g.fillRect(x - 12, y - 12, w + 24, h + 24);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#1a1530'; g.fillRect(x, y, w, h); g.globalAlpha = L; const d = g.createRadialGradient(x + w * .5, y + h * .4, 10, x + w / 2, y + h / 2, w * .75); d.addColorStop(0, '#ffe2a0'); d.addColorStop(1, '#f08a3a'); g.fillStyle = d; g.fillRect(x, y, w, h); g.globalAlpha = 1; A.drawMother(g, V.mom, x + w / 2, y + h + 62, .33, t); g.restore();
    g.fillStyle = '#3a1c1a'; g.fillRect(x - 8, y - 8, w + 16, 9); g.fillRect(x - 14, y + h, w + 28, 14); bloom(g, x + w / 2, y + h / 2, 420, L * .5 * flick(t));
  });
  layer(g, cam, 1.25, g => { putFull(g, V.m4, L); ws('near'); });
}
const S = [];
// 1
S[0] = () => { const V = village(), tx = text([pq('s1p', ['Tug‘ruqdan keyin', 'ona va chaqaloqni', 'kuzatish'], 372, 1.0, 9.6, { px: 70 }), st('s1a', 'Chaqaloq tug‘ildi.', 'c', 760, 3.2, 9.6, { dot: false }), st('s1b', 'Kuzatuv esa davom etadi', 'c', 862, 4.6, 9.6, { dot: false })]);
  ev(.45, 'light', { big: 1 });
  return (g, t) => { const z = lerp(1, 1.13, ss(seg(t, 0, 10.5))), cam = { x: 0, y: lerp(0, 40, ss(seg(t, 0, 10.5))), z }; drawVillage(g, V, cam, t, t, ss(seg(t, .45, 1.1)) * flick(t), () => 0); g.fillStyle = '#c98842'; g.fillRect(0, 0, 214, 168), g.fillRect(866, 0, 214, 168), g.fillRect(0, 200, 86, 60), g.fillRect(994, 200, 86, 60), g.fillRect(0, H - 118, W, 96), putFull(g, V.arch, .6); tx(g, t); }; };
// 2
const L8 = [[210, 1390, '1', '12 haftagacha'], [540, 1420, '2', '18–20 hafta'], [870, 1390, '3', '26 hafta'], [870, 1085, '4', '30 hafta'], [540, 1115, '5', '34 hafta'], [210, 1085, '6', '36 hafta'], [210, 785, '7', '38 hafta'], [510, 815, '8', '40 hafta']];
S[1] = () => {
  const V = { sky: sky('#1c2a5e', 110, { x: 820, y: 760, r: 1000, a: .3, col: '150,170,255' }, 8), m1: full('#5a76b6', g => A.ridge(g, 900, 260, 7.7, .0045, 1), { glow: { x: 820, y: 800, r: 700, a: .25 } }), m2: full('#3f5897', g => { A.ridge(g, 1130, 130, 15, .005); for (const [x, h] of [[60, 190], [700, 170], [1010, 220]]) A.poplar(g, x, 1110, h); }), m3: full('#2b3d77', g => { A.ridge(g, 1430, 110, 25, .005); A.poplar(g, 1040, 1420, 260); }), m4: full('#18234e', g => A.ridge(g, 1720, 60, 35, .006)),
    road: full('#c7a878', g => { g.lineWidth = 46; g.beginPath(); g.moveTo(-160, 1400); g.lineTo(860, 1390); g.bezierCurveTo(1085, 1385, 1085, 1092, 860, 1090); g.lineTo(220, 1090); g.bezierCurveTo(-5, 1085, -5, 795, 220, 790); g.lineTo(860, 790); g.stroke(); }, { glow: { x: 540, y: 1300, r: 800, a: .1 }, sa: .4 }), l: A.lantern(118, 150, '#8f4a36'), big: A.lantern(190, 236, '#d9573d') };
  const t9 = 25 - 10; const tags = L8.map((q, i) => { ev(10.9 + i * .4167, 'lamp', { i }); return strip('w' + i, q[3], q[0] - (A_tw(q[3], 34) + 64) / 2, q[1] + 156, 10.9 + i * .4167, 19.6, { px: 34, dot: false }); });
  ev(t9, 'light', { big: 2 });
  const tx = text([pq('s2p', ['Homiladorlikda', '8 ta tashrif'], 232, 10.2, 14.7), pq('s2q', ['9-tashrif:', 'tug‘ruqdan so‘ng'], 232, 15.35, 19.6, { color: '#5b1d22' })]);
  return (g, t) => { const u = ss(seg(t, 9.6, 14.6)), cam = { x: 0, y: lerp(170, 0, u), z: 1 + .05 * ss(seg(t, 14.6, 20)) }, a9 = ss(seg(t, t9, t9 + .5));
    layer(g, cam, .15, g => putFull(g, V.sky, 1)); layer(g, cam, .35, g => putFull(g, V.m1, .5 + a9)); layer(g, cam, .55, g => putFull(g, V.m2, 1)); layer(g, cam, .75, g => putFull(g, V.m3, 1)); layer(g, cam, .9, g => { putFull(g, V.m4, 1); putFull(g, V.road, 1); });
    layer(g, cam, 1, g => { L8.forEach((q, i) => { const a = eo(seg(t, 10.9 + i * .4167, 11.25 + i * .4167)); A.drawLantern(g, V.l, q[0], q[1], a * (1 - .35 * a9), t, q[2]); tags[i](g, t); });
      g.save(); g.translate(845, 700); const k = 1 + .12 * back(seg(t, t9, t9 + .7)); g.scale(k, k); A.drawLantern(g, V.big, 0, 0, a9, t, '9', { px: 104, cord: 900 }); g.restore(); bloom(g, 845, 820, 620, a9 * .45); });
    tx(g, t); }; };
const _m = document.createElement('canvas').getContext('2d'); function A_tw(s, px) { _m.font = F(px); return _m.measureText(s).width; }
// 3 — xona
S[2] = () => {
  const V = { wall: full('#c98a55', g => g.fillRect(-P, -P, W + 2 * P, H + 2 * P), { shadow: false, rim: 0, glow: { x: 540, y: 1150, r: 900, a: .42 }, over: g => { g.fillStyle = 'rgba(120,50,36,.28)'; for (let y = 0; y < 14; y++) for (let x = 0; x < 9; x++) { const X = x * 140 + (y % 2) * 70 - 40, Y = y * 110 + 180; g.beginPath(); g.moveTo(X, Y - 18); g.lineTo(X + 13, Y); g.lineTo(X, Y + 18); g.lineTo(X - 13, Y); g.fill(); } } }),
    suz: sheet(420, 330, '#8f3a30', (g, cut) => { g.fillRect(0, 0, 420, 320); for (let i = 0; i < 21; i++) g.fillRect(4 + i * 20, 318, 9, 16); }, { over: g => { for (const [x, y, r] of [[210, 160, 84], [66, 66, 40], [354, 66, 40], [66, 254, 40], [354, 254, 40]]) { ['#f0c88a', '#8f3a30', '#e08a4a', '#5e2222'].forEach((c, i) => { g.fillStyle = c; for (let k = 0; k < 12; k++) { g.beginPath(); g.arc(x + Math.cos(k * .5236) * r * (1 - i * .25), y + Math.sin(k * .5236) * r * (1 - i * .25), r * .2, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y, r * (1 - i * .25), 0, 7); g.fill(); }); } } }),
    bed: full('#7c3a30', g => { g.beginPath(); g.roundRect(330, 1590, 900, 300, 40); g.fill(); g.beginPath(); g.roundRect(860, 1330, 400, 330, 60); g.fill(); }, { glow: { x: 700, y: 1500, r: 500, a: .2 }, over: g => { ['#d9914e', '#4f7f7d', '#c9563f'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-P, 1626 + i * 40, W + 2 * P, 15); }); } }),
    floor: full('#3c1c20', g => g.fillRect(-P, 1770, W + 2 * P, 500)), mom: A.mother(), nur: A.nurse() };
  const a = 20.5, b = 29.6, tx = text([pq('s3p', ['Ona: nimalarga', 'e’tibor beriladi?'], 232, a, b), st('s3a', 'Shikoyati va umumiy holati', 70, 508, 21.9, b), st('s3b', 'Kayfiyati va ruhiy salomatligi', 70, 606, 23.15, b), st('s3c', 'Tos tubi mashqlari', 70, 704, 24.4, b), st('s3d', 'Tromboz xavfi bo‘lsa:', 70, 802, 25.4, b), st('s3e', 'kompression paypoq, 6 hafta', 116, 892, 25.65, b, { dot: false })]);
  return (g, t) => { const cam = { x: lerp(-46, 46, ss(seg(t, 19.5, 30.5))), y: 0, z: 1.03 }, L = flick(t) * .95;
    layer(g, cam, .4, g => { putFull(g, V.wall, L); put(g, V.suz, 560, 990, .5); }); layer(g, cam, .8, g => { putFull(g, V.floor, 1); putFull(g, V.bed, L); });
    layer(g, cam, 1, g => { A.drawMother(g, V.mom, 735, 1790, .98, t, { bow: -.03 }); A.drawNurse(g, V.nur, 262, 1838, .92, t); }); tx(g, t); }; };
// 4 — beshik
S[3] = () => {
  const V = { wall: full('#d59a62', g => g.fillRect(-P, -P, W + 2 * P, H + 2 * P), { shadow: false, rim: 0, glow: { x: 540, y: 1300, r: 900, a: .45 }, over: g => { g.fillStyle = 'rgba(140,60,40,.2)'; for (let y = 0; y < 16; y++) for (let x = 0; x < 10; x++) { g.beginPath(); g.arc(x * 120 + (y % 2) * 60, y * 104 + 190, 8, 0, 7); g.fill(); } } }),
    hill: full('#a65f3e', g => { g.beginPath(); g.moveTo(-P, 1500); g.quadraticCurveTo(540, 1390, W + P, 1500); g.lineTo(W + P, H + P); g.lineTo(-P, H + P); g.fill(); }, { glow: { x: 540, y: 1450, r: 600, a: .3 } }), rug: full('#5a2624', g => { g.beginPath(); g.ellipse(540, 1770, 560, 120, 0, 0, 7); g.fill(); g.fillRect(-P, 1810, W + 2 * P, 400); }, { over: g => { g.strokeStyle = 'rgba(240,190,120,.5)'; g.lineWidth = 8; for (const k of [500, 440]) { g.beginPath(); g.ellipse(540, 1770, k, k * .2, 0, 0, 7); g.stroke(); } } }),
    cur: full('#2a1118', g => { for (const s of [0, 1]) { g.save(); if (s) { g.translate(W, 0); g.scale(-1, 1); } g.beginPath(); g.moveTo(-P, -P); g.lineTo(90, -P); g.bezierCurveTo(70, 700, 60, 1100, -20, 1250); g.lineTo(46, 1960); g.lineTo(-P, 1960); g.fill(); g.restore(); } }, { blur: 4, glow: { x: 540, y: 1300, r: 800, a: .1 } }), c: A.cradle(), s1: A.starS(34, '#ffe0a0'), s2: A.starS(24, '#d9573d') };
  const a = 30.5, b = 39.6, Q = [['Emizish va parvarish', 506, 31.7], ['K vitamini profilaktikasi', 610, 32.95], ['Skrining tekshiruvi', 714, 34.2], ['Emlash haqida suhbat', 818, 35.45]];
  const tx = text([pq('s4p', ['Chaqaloq'], 262, a, b, { px: 96 }), ...Q.map((q, i) => st('s4' + i, q[0], 'c', q[1], q[2], b, { px: 52 }))]);
  return (g, t) => { const cam = { x: 0, y: lerp(-10, 36, ss(seg(t, 29.5, 40.5))), z: lerp(1, 1.1, ss(seg(t, 29.5, 40.5))) }, L = flick(t);
    layer(g, cam, .4, g => putFull(g, V.wall, L)); layer(g, cam, .7, g => putFull(g, V.hill, L)); layer(g, cam, .9, g => putFull(g, V.rug, 1));
    layer(g, cam, 1, g => { bloom(g, 540, 1360, 620, .16, '255,140,70'); A.drawCradle(g, V.c, 540, 1790, 1.13, t); [[250, 1060, 0], [400, 1130, 1], [540, 1070, 0], [680, 1130, 1], [830, 1060, 0]].forEach(([x, y, k], i) => { const sw = Math.sin(t * 1.4 + i) * .05, sp = k ? V.s2 : V.s1, r = k ? 24 : 34; g.save(); g.translate(x, 0); g.rotate(sw * .3); g.strokeStyle = 'rgba(60,20,20,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 966); g.lineTo(0, y - r); g.stroke(); put(g, sp, -r, y - r); g.restore(); }); g.fillStyle = '#5a2624'; g.fillRect(200, 960, 680, 10); });
    layer(g, cam, 1.4, g => putFull(g, V.cur, .6)); tx(g, t); }; };
// 5 — 72 soat
S[4] = () => {
  const V = { sky: sky('#5d529c', 60, { x: 540, y: 1000, r: 950, a: .34, col: '255,190,210' }, 21), m1: full('#8379c2', g => A.ridge(g, 1330, 230, 41, .0048, 1), { glow: { x: 540, y: 1150, r: 700, a: .25, col: '255,200,190' } }), m2: full('#483d86', g => { A.ridge(g, 1450, 120, 51, .005); for (const [x, h] of [[80, 180], [960, 200], [1010, 150]]) A.poplar(g, x, 1440, h); }), m3: full('#1c1642', g => A.ridge(g, 1690, 70, 61, .005)), moon: A.moonS(112), red: A.moonS(130, '#ee7a55'), vial: A.vial() };
  const a = 40.5, b = 49.6, M = [[205, '24', 43.8], [520, '48', 44.7], [860, '72', 45.6]]; M.forEach((m, i) => ev(m[2], 'lamp', { i: i * 3 + 1 }));
  const tx = text([pq('s5p', ['Ona rezusi', 'manfiy bo‘lsa'], 232, a, b, { color: '#1d1846' }), st('s5a', 'Chaqaloq rezusi darhol aniqlanadi', 56, 510, 41.7, b, { px: 46 }), st('s5b', 'Musbat bo‘lsa, onaga anti-D', 56, 606, 42.95, b, { px: 46 }), st('s5c', 'Eng yaxshisi: 2 soat ichida', 56, 702, 44.2, b, { px: 46 }), st('s5d', '72 soatdan kechiktirilmaydi', 56, 798, 45.6, b, { px: 46, color: '#cf4a32', ink: '#fff3dc', dotCol: '#ffd58a' })]);
  return (g, t) => { const cam = { x: 0, y: lerp(60, -20, ss(seg(t, 39.5, 47))), z: 1.02 };
    layer(g, cam, .2, g => putFull(g, V.sky, 1));
    layer(g, cam, .45, g => M.forEach(([x, n, tt], i) => { const u = eo(seg(t, tt - .5, tt + .5)), r = i === 2 ? 130 : 112, y = 1056 + (1 - u) * 330; if (u <= 0) return; g.save(); g.globalAlpha = ss(u * 2); put(g, i === 2 ? V.red : V.moon, x - r, y - r); bloom(g, x, y, r * 2.4, .5 * u, i === 2 ? '255,130,80' : '255,220,170'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b1230'; g.font = F(i === 2 ? 104 : 86); g.fillText(n, x, y - 10); g.font = F(38); g.fillText('soat', x, y + (i === 2 ? 66 : 56)); g.restore(); }));
    layer(g, cam, .65, g => putFull(g, V.m1, 1)); layer(g, cam, .85, g => putFull(g, V.m2, 1));
    layer(g, cam, 1, g => { const u = back(seg(t, 42.9, 43.7), 1.2); if (t > 42.9) { bloom(g, 540, 1500, 400, .4 * u); g.save(); g.translate(540, 1690); g.rotate(Math.sin(t * 1.2) * .02); g.scale(u * 1.1, u * 1.1); put(g, V.vial, -115, -325); g.restore(); } }); layer(g, cam, 1.2, g => putFull(g, V.m3, 1)); tx(g, t); }; };
ev(42.9, 'pop');
// 6 — Edinburg
S[5] = () => {
  const V = { wall: full('#3d6270', g => g.fillRect(-P, -P, W + 2 * P, H + 2 * P), { shadow: false, rim: 0, glow: { x: 540, y: 850, r: 800, a: .16, col: '170,215,225' }, over: g => { g.fillStyle = 'rgba(10,30,44,.25)'; for (let x = 0; x < 14; x++) g.fillRect(x * 96 - 40, -P, 6, H + 2 * P); } }),
    night: sheet(560, 470, '#162a48', g => g.fillRect(0, 0, 560, 470), { over: g => { const r = mulberry(4); g.fillStyle = '#ffe9bd'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(r() * 560, r() * 300, 1 + r() * 2.4, 0, 7); g.fill(); } } }), moon: A.moonS(40),
    frame: sheet(620, 530, '#20404e', (g, cut) => { g.fillRect(0, 0, 620, 530); cut(q => { q.fillRect(34, 34, 552, 440); }); g.fillRect(-0, 474, 620, 56); }, { pad: 50 }), bar: sheet(16, 440, '#20404e', g => g.fillRect(0, 0, 16, 440), { pad: 20 }),
    floor: full('#0f2029', g => { g.fillRect(-P, 1700, W + 2 * P, 500); }), mom: A.mother({ alone: 1, dress: '#54707c', sleeve: '#648491', scarf: '#9fb4b6' }), l: [A.lantern(200, 236, '#9a6a3c'), A.lantern(200, 236, '#a85a34'), A.lantern(200, 236, '#c04632')] };
  const a = 50.4, b = 59.6, X = [205, 540, 875], N = ['0–4', '5–11', '12+'], K = ['past', 'o‘rta', 'yuqori'], TT = [53.3, 53.95, 54.6]; TT.forEach((t, i) => ev(t, 'lamp', { i: i * 2 }));
  const tags = K.map((k, i) => strip('k' + i, k, X[i] - (A_tw(k, 42) + 64) / 2, 1456, TT[i], b, { px: 42, dot: false }));
  const tx = text([pq('s6p', ['Kayfiyat ham', 'tekshiriladi'], 232, a, b, { color: '#0e2230' }), st('s6a', 'Edinburg shkalasi: 10 ta savol', 'c', 1040, 51.7, b, { px: 48 }), st('s6b', 'Depressiya ehtimoli, ball:', 'c', 1132, 52.9, b, { px: 42, dot: false }), st('s6c', '10 va undan ko‘p: mutaxassisga', 'c', 1556, 55.7, b, { px: 48, color: '#cf4a32', ink: '#fff3dc', dotCol: '#ffd58a' })]);
  return (g, t) => { const cam = { x: 0, y: lerp(-24, 10, ss(seg(t, 49.5, 60))), z: lerp(1.09, 1, ss(seg(t, 49.5, 60))) };
    layer(g, cam, .4, g => { putFull(g, V.wall, 1); }); layer(g, cam, .8, g => { put(g, V.night, 260, 526); put(g, V.moon, 660, 586); bloom(g, 700, 626, 150, .25, '220,225,255'); g.save(); g.beginPath(); g.rect(262, 528, 556, 476); g.clip(); A.drawMother(g, V.mom, 500, 1046, .66, t * .6, { alone: 1, bow: .13 }); g.restore(); put(g, V.bar, 620, 530); put(g, V.frame, 230, 492); });
    layer(g, cam, 1, g => { putFull(g, V.floor, 1); X.forEach((x, i) => { A.drawLantern(g, V.l[i], x, 1222, eo(seg(t, TT[i], TT[i] + .4)), t, N[i], { px: 66, cord: 20 }); tags[i](g, t); }); }); tx(g, t); }; };
// 7 — xavf
S[6] = () => {
  const V = { sky: sky('#0d1024', 26, { x: 540, y: 1150, r: 700, a: .32, col: '220,60,40' }, 31), m1: full('#1a1a34', g => { A.ridge(g, 1380, 80, 71, .005); A.house(g, -30, 1420, 300, 190); A.house(g, 780, 1420, 330, 220); A.poplar(g, 720, 1420, 330); A.poplar(g, 310, 1420, 280); }, { glow: { x: 540, y: 1200, r: 600, a: .3, col: '210,60,40' } }), m2: full('#07081a', g => { A.ridge(g, 1700, 50, 81, .006); A.round(g, 980, 1700, 260, 5); }), l: A.lantern(330, 410, '#d23a2a') };
  const b = 67.1, tx = text([pq('s7p', ['Darhol yordam', 'chaqiring:'], 232, 61.15, b, { color: '#4a1218' }), st('s7a', 'Kuchli qon ketish', 'c', 500, 61.7, b, { px: 60, dotCol: '#cf4a32' }), st('s7b', 'Tutqanoq (talvasa)', 'c', 626, 62.3, b, { px: 60 }), st('s7c', 'Tug‘ruqdan keyin ham bo‘lishi mumkin', 'c', 1500, 62.9, b, { px: 42, dot: false })]);
  ev(60, 'off'); ev(60.85, 'alarm'); ev(63.35, 'alarm'); ev(65.85, 'alarm');
  return (g, t) => { const cam = { x: 0, y: 0, z: 1 }, on = ss(seg(t, 60.85, 61.05)), L = on * (.78 + .22 * Math.cos((t - 60.85) * Math.PI * 2 / 1.25));
    putFull(g, V.sky, L); layer(g, cam, .7, g => putFull(g, V.m1, L)); A.drawLantern(g, V.l, 540, 860, L, t, '', { cord: 900, sw: .07, core: 'rgba(255,130,90,.75)', col: '255,70,40' }); bloom(g, 540, 1070, 760, L * .42, '255,60,40');
    if (L > 0) { g.save(); g.translate(540, 1066); g.rotate(Math.sin(t * 1.3 + 5.4) * .07); g.fillStyle = `rgba(255,240,214,${on})`; g.beginPath(); g.moveTo(-17, -104); g.lineTo(17, -104); g.lineTo(11, 34); g.lineTo(-11, 34); g.fill(); g.beginPath(); g.arc(0, 78, 18, 0, 7); g.fill(); g.restore(); } putFull(g, V.m2, 0); tx(g, t); }; };
// 8
S[7] = () => { const V = village(), b = 76; ev(67.9, 'light', { big: 1 }); for (let i = 0; i < 12; i++) ev(68.6 + i * .16, 'lamp', { i: i % 9, q: 1 });
  const tx = text([pq('s8p', ['9-tashrifni', 'o‘tkazib yubormang'], 372, 68.3, b, { px: 74 }), st('s8a', 'Ona ham, chaqaloq ham kuzatuvda', 'c', 640, 69.6, b, { px: 46, dot: false }), strip('s8m', 'Manba: «Antenatal parvarish» milliy klinik protokoli, 2024', 'c', 1690, 70.6, b, { px: 27, dot: false, pass: true, color: '#c9b48c' })]);
  return (g, t) => { const u = ss(seg(t, 67, 75)), cam = { x: 0, y: lerp(60, 0, u), z: lerp(1.2, 1, u) }; drawVillage(g, V, cam, t, t, ss(seg(t, 67.9, 68.5)) * flick(t), i => eo(seg(t, 68.6 + i * .16, 68.95 + i * .16)) * .95); g.fillStyle = '#c98842'; g.fillRect(0, 0, 214, 168), g.fillRect(866, 0, 214, 168), g.fillRect(0, 200, 86, 60), g.fillRect(994, 200, 86, 60), g.fillRect(0, H - 118, W, 96), putFull(g, V.arch, .6); tx(g, t); g.fillStyle = `rgba(3,4,12,${.0 + ss(seg(t, 74.5, 75)) * .85})`; g.fillRect(0, 0, W, H); }; };

// ——— o‘tishlar ———
const live = {}; const scene = i => { if (!live[i]) { for (const k in live) if (Math.abs(k - i) > 1) delete live[k]; live[i] = S[i](); } return live[i]; };
let CU; const off = document.createElement('canvas'); off.width = W; off.height = H; const og = off.getContext('2d');
const TR = [, 'dis', 'cur', 'dis', 'cur', 'dis', 'cut', 'cut'];
[20, 40].forEach(t => ev(t - .55, 'curtain')); 
S.forEach((f, i) => { });   // sahnalar yengil quriladi; hodisalar birinchi qurishda yoziladi
let vig = null;
window.DUR = 75;
window.render = t => {
  let i = 0; while (i < 7 && t >= T[i + 1]) i++;
  const g = g0; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#04050c'; g.fillRect(0, 0, W, H);
  g.save(); scene(i)(g, t); g.restore();
  for (const j of [i, i + 1]) if (TR[j] && Math.abs(t - T[j]) < .6) {
    const d = t - T[j];
    if (TR[j] === 'dis' && Math.abs(d) < .45) { const a = ss((d + .45) / .9), o = d < 0 ? j : j - 1; og.save(); og.fillStyle = '#04050c'; og.fillRect(0, 0, W, H); scene(o)(og, t); og.restore(); g.globalAlpha = d < 0 ? a : 1 - a; g.drawImage(off, 0, 0); g.globalAlpha = 1; }
    if (TR[j] === 'cur') { CU ??= [A.curtain(-1), A.curtain(1)]; const k = d < -.08 ? eio((d + .6) / .52) : d > .08 ? 1 - eio((d - .08) / .52) : 1; put(g, CU[0], -700 + k * 660, -100); put(g, CU[1], W - k * 660, -100); }
  }
  if (t < .3) { g.fillStyle = `rgba(3,4,12,${.5 * (1 - t / .3)})`; g.fillRect(0, 0, W, H); }
  vig ??= (() => { const d = g.createRadialGradient(W / 2, H * .52, 700, W / 2, H * .52, 1250); d.addColorStop(0, 'rgba(0,0,8,0)'); d.addColorStop(1, 'rgba(0,0,8,.5)'); return d; })(); g.fillStyle = vig; g.fillRect(0, 0, W, H);
};
// matn ro‘yxati va hodisalar to‘liq bo‘lishi uchun hamma sahna bir marta quriladi
for (let i = 0; i < 8; i++) { live[i] = S[i](); if (i > 1) delete live[i]; }
const EV0 = EV.slice().sort((a, b) => a.t - b.t), TX0 = TX.slice(); window.EV = EV0;
window.TEXTS = t => TX0.filter(b => t >= b.t0 && t < b.t1).map(({ id, text, x0, y0, x1, y1 }) => ({ id, text, x0, y0, x1, y1 }));
if (location.search.includes('textonly')) window.render = () => {};   // readcheck uchun
window.READY = true;
