import { mulberry, vnoise, clamp } from '/core/lib.js';
import { sheet, full, put, bloom, W, H, P, F } from './paper.js';
export const ridge = (g, y0, amp, seed, f = .004, peaky = 0) => { g.beginPath(); g.moveTo(-P, H + P); for (let x = -P; x <= W + P; x += 6) { const n = vnoise(x * f + seed) * .7 + vnoise(x * f * 2.7 + seed * 3) * .3; g.lineTo(x, y0 - amp * (peaky ? Math.pow(n, .8) : n)); } g.lineTo(W + P, H + P); g.fill(); };
export const poplar = (g, x, y, h) => { g.beginPath(); g.moveTo(x, y - h); g.bezierCurveTo(x + h * .16, y - h * .62, x + h * .12, y - h * .1, x, y - h * .06); g.bezierCurveTo(x - h * .12, y - h * .1, x - h * .16, y - h * .62, x, y - h); g.fill(); g.fillRect(x - h * .018, y - h * .1, h * .036, h * .1 + 14); };
export const round = (g, x, y, s, seed = 1) => { const r = mulberry(seed); g.fillRect(x - s * .06, y - s * .5, s * .12, s * .5 + 10); for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x + (r() - .5) * s * .75, y - s * (.62 + r() * .4), s * (.2 + r() * .12), 0, 7); g.fill(); } };
// paxsa uy: yassi tom, chiqib turgan to‘sin
export const house = (g, x, y, w, h) => { g.fillRect(x, y - h, w, h + 30); g.fillRect(x - 12, y - h - 10, w + 24, 16); for (let i = 0; i < w / 26; i++) g.fillRect(x + 8 + i * 26, y - h + 4, 9, 12); g.fillRect(x + w * .74, y - h - 44, 22, 40); };
export const ayvan = (g, cut, x, y, w, h, n = 3) => { g.fillRect(x - 10, y - h - 10, w + 20, 26); g.fillRect(x, y - 14, w, 44); for (let i = 0; i <= n; i++) { const cx = x + 10 + i * (w - 20) / n; g.beginPath(); g.moveTo(cx - 5, y - h); g.lineTo(cx - 20, y - h + 6); g.lineTo(cx - 6, y - h + 38); g.lineTo(cx - 8, y); g.lineTo(cx + 8, y); g.lineTo(cx + 6, y - h + 38); g.lineTo(cx + 20, y - h + 6); g.closePath(); g.fill(); } };
export const win = (g, x, y, w, h, a, seed = 0) => { if (a <= 0) { g.fillStyle = 'rgba(4,6,18,.55)'; g.fillRect(x, y, w, h); return; } g.fillStyle = 'rgba(4,6,18,.55)'; g.fillRect(x, y, w, h); g.save(); g.globalAlpha *= a; const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, '#ffd58a'); d.addColorStop(1, '#ff9f45'); g.fillStyle = d; g.fillRect(x, y, w, h); g.fillStyle = '#3a1c14'; g.fillRect(x + w / 2 - w * .035, y, w * .07, h); g.fillRect(x, y + h * .42, w, h * .05); g.restore(); bloom(g, x + w / 2, y + h / 2, Math.max(w, h) * 2.1, a * .6); };
// old ramka: ravoqli teshik va girih panjara
export const arch = () => full('#070a1c', (g, cut) => {
  g.fillRect(-P, -P, W + 2 * P, H + 2 * P);
  cut(q => { q.beginPath(); q.moveTo(62, H - 150); q.lineTo(62, 560); q.bezierCurveTo(62, 250, 330, 170, 540, 60); q.bezierCurveTo(750, 170, 1018, 250, 1018, 560); q.lineTo(1018, H - 150); q.closePath(); q.fill(); });
  const star = (q, x, y, r) => { q.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + Math.PI / 8, k = i % 2 ? r * .62 : r; q.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } q.closePath(); q.fill(); };
  cut(q => { for (let i = -1; i < 10; i++) { star(q, 60 + i * 120, H - 72, 36); star(q, 120 + i * 120, H - 72, 13); } for (const [x, y, r] of [[96, 110, 46], [984, 110, 46], [190, 60, 22], [890, 60, 22], [60, 230, 22], [1020, 230, 22]]) star(q, x, y, r); });
}, { glow: { x: 540, y: 1300, r: 1500, a: .1 }, rim: .8, sb: 34, sy: 26, sa: .75 });
export const curtain = side => sheet(700, H + 200, '#0a0c1e', (g) => { g.beginPath(); if (side < 0) { g.moveTo(0, 0); g.lineTo(600, 0); for (let i = 0; i < 24; i++) g.quadraticCurveTo(640, i * 88 + 44, 600, (i + 1) * 88); g.lineTo(0, H + 200); } else { g.moveTo(700, 0); g.lineTo(60, 0); for (let i = 0; i < 24; i++) g.quadraticCurveTo(100, i * 88 + 44, 60, (i + 1) * 88); g.lineTo(700, H + 200); } g.fill(); }, { pad: 70, sa: .8, sb: 30, rim: .8 });
// —— odamlar ——
const face = (g, x, y, s, look = 0, sad = 0) => { g.strokeStyle = '#5a2c1e'; g.lineWidth = 4 * s; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.arc(x + k * 21 * s + look, y, 9 * s, .25, Math.PI - .25); g.stroke(); g.beginPath(); g.moveTo(x + k * 12 * s + look, y - (19 + sad * 5) * s); g.lineTo(x + k * 31 * s + look, y - (20 - sad * 3) * s); g.stroke(); } g.beginPath(); if (sad) g.arc(x + look, y + 41 * s, 11 * s, Math.PI + .5, -.5); else g.arc(x + look, y + 24 * s, 13 * s, .3, Math.PI - .3); g.stroke(); g.fillStyle = 'rgba(214,90,64,.3)'; for (const k of [-1, 1]) { g.beginPath(); g.arc(x + k * 33 * s + look, y + 17 * s, 9 * s, 0, 7); g.fill(); } };
const E = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
const flower = (g, x, y, r) => { for (let i = 0; i < 6; i++) E(g, x + Math.cos(i * 1.047) * r, y + Math.sin(i * 1.047) * r, r * .5, r * .5); };
export function mother(o = {}) {   // 620×760, o‘tirgan; o.alone: qo‘lida chaqaloq yo‘q
  const sad = o.alone ? 1 : 0, sh = { sa: .45, sb: 12, sy: 10 };
  return {
    dress: sheet(620, 760, o.dress || '#8a2f3a', g => { g.beginPath(); g.moveTo(230, 250); g.bezierCurveTo(270, 222, 370, 222, 410, 250); g.bezierCurveTo(490, 300, 500, 470, 520, 560); g.bezierCurveTo(610, 610, 620, 700, 600, 760); g.lineTo(30, 760); g.bezierCurveTo(10, 690, 40, 610, 120, 570); g.bezierCurveTo(130, 440, 150, 300, 230, 250); g.fill(); }, { ...sh, glow: { x: 320, y: 420, r: 420, a: .22 }, over: g => { g.fillStyle = 'rgba(255,205,130,.34)'; for (let i = 0; i < 16; i++) flower(g, 70 + i * 73 % 520, 560 + (i * 61) % 190, 10); } }),
    scarf: sheet(620, 760, o.scarf || '#d9573d', g => { g.beginPath(); g.moveTo(320, 38); g.bezierCurveTo(425, 38, 434, 150, 414, 220); g.bezierCurveTo(430, 262, 448, 300, 440, 330); g.bezierCurveTo(380, 300, 262, 300, 198, 330); g.bezierCurveTo(192, 296, 212, 262, 226, 220); g.bezierCurveTo(206, 150, 215, 38, 320, 38); g.fill(); }, { ...sh, glow: { x: 320, y: 120, r: 220, a: .25 }, over: g => { g.fillStyle = 'rgba(255,225,170,.5)'; for (let i = 0; i < 13; i++) { const a = Math.PI * (.9 + i / 12 * 1.2); E(g, 320 + Math.cos(a) * 92, 150 + Math.sin(a) * 98, 5, 5); } } }),
    face: sheet(620, 760, '#f0be8e', g => { E(g, 320, 163, 64, 78); }, { ...sh, sa: .3, over: g => { g.fillStyle = '#2c1512'; g.beginPath(); g.moveTo(254, 150); g.bezierCurveTo(262, 70, 378, 70, 386, 150); g.bezierCurveTo(370, 112, 330, 100, 318, 98); g.bezierCurveTo(304, 102, 272, 112, 254, 150); g.fill(); face(g, 316, 166, 1, sad ? -6 : -4, sad); } }),
    baby: sheet(420, 260, '#f7e8c8', g => { g.save(); g.translate(210, 130); g.rotate(-.24); E(g, 24, 0, 150, 68); E(g, -100, -4, 58, 60); g.restore(); }, { ...sh, over: g => { g.save(); g.translate(210, 130); g.rotate(-.24); g.fillStyle = '#f3c69a'; E(g, -98, -2, 38, 41); face(g, -98, -2, .62); g.strokeStyle = 'rgba(207,74,50,.55)'; g.lineWidth = 8; for (const x of [0, 58, 112]) { g.beginPath(); g.moveTo(x, -74); g.quadraticCurveTo(x + 22, 0, x - 4, 74); g.stroke(); } g.restore(); } }),
    arm: sheet(620, 760, o.sleeve || '#a43c42', g => { g.lineWidth = 78; g.beginPath(); if (o.alone) { g.moveTo(420, 312); g.quadraticCurveTo(500, 470, 360, 548); } else { g.moveTo(425, 315); g.quadraticCurveTo(520, 500, 372, 505); } g.stroke(); }, { ...sh, glow: { x: 380, y: 450, r: 260, a: .16 } }),
    hand: sheet(620, 760, '#f0be8e', g => { if (o.alone) E(g, 312, 556, 40, 22, -.15); else E(g, 312, 502, 40, 22, .08); }, { ...sh, sa: .35 })
  };
}
export function drawMother(g, m, x, y, s, t, o = {}) {
  const br = Math.sin(t * 1.5) * .008, rock = Math.sin(t * 1.256) * .03; g.save(); g.translate(x, y); g.scale((o.flip ? -1 : 1) * s, s); g.translate(-320, -760);
  put(g, m.dress, 0, 0); g.save(); g.translate(320, 260); g.rotate(br + (o.bow || 0) + rock * .5); g.translate(-320, -260); put(g, m.scarf, 0, 0); put(g, m.face, 0, 0); g.restore();
  if (!o.alone) { g.save(); g.translate(320, 440); g.rotate(rock); g.translate(-240, -128); put(g, m.baby, 0, 0); g.restore(); }
  g.save(); g.translate(425, 315); g.rotate(rock * .6); g.translate(-425, -315); put(g, m.arm, 0, 0); put(g, m.hand, 0, 0); g.restore(); g.restore();
}
export function nurse() {   // 420×900, tik turgan
  const sh = { sa: .45, sb: 12, sy: 10 };
  return {
    legs: sheet(420, 900, '#3a2036', g => { g.fillRect(140, 640, 52, 230); g.fillRect(226, 640, 52, 230); E(g, 160, 876, 46, 20); E(g, 252, 876, 46, 20); }, sh),
    coat: sheet(420, 900, '#f4ead6', g => { g.beginPath(); g.moveTo(150, 232); g.bezierCurveTo(180, 212, 240, 212, 270, 232); g.bezierCurveTo(330, 262, 320, 420, 330, 700); g.lineTo(88, 700); g.bezierCurveTo(100, 420, 92, 262, 150, 232); g.fill(); }, { ...sh, over: g => { g.strokeStyle = 'rgba(90,50,60,.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(210, 300); g.lineTo(210, 700); g.stroke(); g.fillStyle = '#4f8f8c'; g.beginPath(); g.moveTo(166, 222); g.lineTo(210, 312); g.lineTo(254, 222); g.fill(); g.strokeStyle = '#2d3a55'; g.lineWidth = 8; g.beginPath(); g.moveTo(168, 230); g.quadraticCurveTo(176, 390, 250, 400); g.stroke(); g.beginPath(); g.moveTo(254, 230); g.quadraticCurveTo(262, 340, 250, 400); g.stroke(); g.fillStyle = '#2d3a55'; E(g, 250, 414, 17, 17); } }),
    hair: sheet(420, 900, '#2e1a1c', g => { E(g, 210, 126, 86, 92); E(g, 296, 160, 32, 36); }, sh),
    face: sheet(420, 900, '#eab685', g => { E(g, 204, 140, 62, 74); g.fillRect(186, 190, 40, 44); }, { ...sh, sa: .3, over: g => { g.fillStyle = '#2e1a1c'; g.beginPath(); g.moveTo(140, 132); g.bezierCurveTo(150, 58, 262, 58, 268, 132); g.bezierCurveTo(240, 104, 170, 96, 140, 132); g.fill(); face(g, 196, 146, .98, -6); } }),
    cap: sheet(420, 900, '#fbf3e2', g => { g.beginPath(); g.moveTo(132, 78); g.quadraticCurveTo(210, 24, 288, 78); g.lineTo(276, 104); g.quadraticCurveTo(210, 66, 144, 104); g.fill(); }, { ...sh, over: g => { g.fillStyle = '#cf4a32'; g.fillRect(204, 52, 12, 34); g.fillRect(193, 63, 34, 12); } }),
    arm: sheet(420, 500, '#e6d9c2', g => { g.lineWidth = 60; g.beginPath(); g.moveTo(330, 60); g.quadraticCurveTo(290, 220, 170, 230); g.stroke(); }, sh),
    hand: sheet(420, 500, '#eab685', g => { E(g, 132, 230, 34, 24); }, sh),
    pad: sheet(180, 220, '#c98a54', g => { g.fillRect(0, 0, 170, 214); }, { ...sh, over: g => { g.fillStyle = '#fbf0d8'; g.fillRect(14, 22, 142, 178); g.fillStyle = '#8a5a4a'; for (let i = 0; i < 5; i++) g.fillRect(52, 46 + i * 30, 90 - (i % 2) * 24, 7); g.fillStyle = '#cf4a32'; for (let i = 0; i < 5; i++) E(g, 33, 50 + i * 30, 8, 8); } })
  };
}
export function drawNurse(g, n, x, y, s, t) {
  const nod = Math.sin(t * 1.7) * .018 - .02, a = Math.sin(t * 1.25 + 1) * .035; g.save(); g.translate(x, y); g.scale(s, s); g.translate(-210, -896);
  put(g, n.legs, 0, 0); put(g, n.coat, 0, 0); g.save(); g.translate(210, 230); g.rotate(nod); g.translate(-210, -230); put(g, n.hair, 0, 0); put(g, n.face, 0, 0); put(g, n.cap, 0, 0); g.restore();
  g.save(); g.translate(306, 280); g.rotate(a); g.translate(-330, -60); put(g, n.pad, 20, 110); put(g, n.arm, 0, 0); put(g, n.hand, 0, 0); g.restore(); g.restore();
}
// —— buyumlar ——
export const lantern = (w, h, col = '#c9773a', dark = 0) => ({
  w, h, body: sheet(w, h, col, g => { g.beginPath(); g.moveTo(w * .3, h * .1); g.bezierCurveTo(-w * .08, h * .22, -w * .08, h * .78, w * .3, h * .9); g.lineTo(w * .7, h * .9); g.bezierCurveTo(w * 1.08, h * .78, w * 1.08, h * .22, w * .7, h * .1); g.fill(); }, { pad: 40, over: g => { g.strokeStyle = 'rgba(60,20,16,.35)'; g.lineWidth = 3; for (const k of [.22, .5, .78]) { g.beginPath(); g.moveTo(0, h * k); g.quadraticCurveTo(w / 2, h * k + (k - .5) * 50, w, h * k); g.stroke(); } } }),
  caps: sheet(w, h, '#20141c', g => { g.fillRect(w * .26, 0, w * .48, h * .12); g.fillRect(w * .26, h * .88, w * .48, h * .1); }, { pad: 40, shadow: false })
});
export function drawLantern(g, l, x, y, a, t, txt, o = {}) {   // x,y = ilgak nuqtasi
  const sw = Math.sin(t * 1.3 + x * .01) * (o.sw ?? .03), { w, h } = l; g.save(); g.translate(x, y); g.rotate(sw);
  g.strokeStyle = 'rgba(8,8,18,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -(o.cord ?? 40)); g.lineTo(0, 6); g.stroke();
  g.save(); if (a < 1) g.filter = `brightness(${.3 + .7 * clamp(a)})`; put(g, l.body, -w / 2, 0); g.restore(); put(g, l.caps, -w / 2, 0);
  if (a > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= clamp(a) * flickk(t, x); const d = g.createRadialGradient(0, h / 2, 0, 0, h / 2, h * .5); d.addColorStop(0, o.core || 'rgba(255,196,110,.62)'); d.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = d; g.beginPath(); g.ellipse(0, h / 2, w * .5, h * .4, 0, 0, 7); g.fill(); g.restore(); bloom(g, 0, h / 2, h * 1.15, a * .5, o.col); }
  if (txt) { g.font = F(o.px ?? 60); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = a > .4 ? '#2a0f0a' : 'rgba(255,220,170,.45)'; g.fillText(txt, 0, h / 2 + 3); g.textAlign = 'left'; }
  g.restore();
}
const flickk = (t, x) => 1 + .05 * Math.sin(7.3 * t + x) * Math.sin(3.1 * t + x);
export const cradle = () => {   // beshik 760×560
  const sh = { sa: .5, sb: 14, sy: 12 };
  return {
    back: sheet(760, 560, '#7a3a2a', (g, cut) => { g.fillRect(90, 300, 580, 120); g.fillRect(70, 60, 620, 26); }, sh),
    baby: sheet(500, 230, '#f7e8c8', g => { E(g, 285, 130, 200, 70); E(g, 105, 108, 74, 76); }, { ...sh, over: g => { g.fillStyle = '#f3c69a'; E(g, 108, 112, 50, 54); face(g, 108, 112, .82); g.strokeStyle = 'rgba(207,74,50,.55)'; g.lineWidth = 10; for (const x of [230, 310, 390]) { g.beginPath(); g.moveTo(x, 40); g.quadraticCurveTo(x + 26, 130, x - 4, 210); g.stroke(); } } }),
    front: sheet(760, 560, '#b5532f', (g, cut) => { g.beginPath(); g.moveTo(70, 340); g.quadraticCurveTo(380, 385, 690, 340); g.lineTo(690, 460); g.lineTo(70, 460); g.fill(); cut(q => { for (let i = 0; i < 9; i++) { const x = 140 + i * 60; q.beginPath(); q.moveTo(x, 382); q.lineTo(x + 17, 412); q.lineTo(x, 442); q.lineTo(x - 17, 412); q.fill(); } }); }, { ...sh, glow: { x: 380, y: 400, r: 360, a: .3 } }),
    ends: sheet(760, 560, '#8f3d28', (g, cut) => { for (const x of [70, 690]) { g.lineWidth = 34; g.beginPath(); g.moveTo(x - 38, 500); g.lineTo(x - 38, 200); g.arc(x, 200, 38, Math.PI, 0); g.lineTo(x + 38, 500); g.stroke(); g.fillRect(x - 40, 330, 80, 60); g.lineWidth = 26; g.beginPath(); g.moveTo(x - 80, 505); g.quadraticCurveTo(x, 570, x + 80, 505); g.stroke(); g.fillRect(x - 8, 60, 16, 110); E(g, x, 62, 24, 24); } }, sh)
  };
};
export const drawCradle = (g, c, x, y, s, t) => { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(t * 1.256) * .035); g.translate(-380, -545); put(g, c.back, 0, 0); put(g, c.baby, 135, 175); put(g, c.front, 0, 0); put(g, c.ends, 0, 0); g.restore(); };
export const starS = (r, col) => sheet(2 * r, 2 * r, col, g => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .46 : r; g.lineTo(r + Math.cos(a) * k, r + Math.sin(a) * k); } g.fill(); }, { pad: 30 });
export const moonS = (r, col = '#f7e3b8') => sheet(2 * r, 2 * r, col, g => E(g, r, r, r, r), { pad: 40, sa: .35, over: g => { g.fillStyle = 'rgba(170,120,80,.16)'; for (const [x, y, q] of [[.6, .7, .22], [1.35, .55, .16], [1.2, 1.4, .26], [.55, 1.35, .12]]) E(g, r * x, r * y, r * q, r * q * .85); } });
export const vial = () => sheet(230, 330, '#cfe0ea', g => { g.beginPath(); g.roundRect(20, 80, 190, 245, 26); g.fill(); g.fillRect(66, 40, 98, 60); }, { sa: .55, over: g => { g.fillStyle = '#b8433a'; g.fillRect(56, 34, 118, 38); g.fillStyle = '#fff6e2'; g.fillRect(20, 140, 190, 128); g.fillStyle = '#2b1712'; g.font = F(46); g.textAlign = 'center'; g.fillText('anti-D', 115, 196); g.font = F(36); g.fillStyle = '#b8433a'; g.fillText('300 mkg', 115, 244); } });
