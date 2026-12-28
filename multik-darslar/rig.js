// Personajlar: doktor, hamshira, bemor. Hammasi kod bilan chiziladi.
import { clamp, lerp, mulberry } from '/core/lib.js';
export const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const LINE = '#2b1512';
// nuqtalardan silliq yo‘l; 3-qiymat 1 bo‘lsa burchak
export function blob(p, close = true, k = .5, into) {
  const o = into || new Path2D(), n = p.length, at = i => close ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  o.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), q = k / 3 * 2;
    const t1 = b[2] ? [0, 0] : [(c[0] - a[0]) * q / 2, (c[1] - a[1]) * q / 2], t2 = c[2] ? [0, 0] : [(d[0] - b[0]) * q / 2, (d[1] - b[1]) * q / 2];
    o.bezierCurveTo(b[0] + t1[0], b[1] + t1[1], c[0] - t2[0], c[1] - t2[1], c[0], c[1]);
  }
  if (close) o.closePath(); return o;
}
export const move = (p, x, y, s = 1) => { const q = new Path2D(); q.addPath(p, new DOMMatrix([s, 0, 0, s, x, y])); return q; };
const inv = p => { const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(p); return q; };
// shakl: asos rang + soya (o‘ng-past) + yorug‘ chet (chap-yuqori) + siyoh chiziq
export function form(g, p, base, o = {}) {
  g.save(); g.clip(p); g.fillStyle = base; g.fillRect(-2000, -2000, 4000, 4000);
  o.in?.(g);
  if (o.sh !== null) { g.globalCompositeOperation = 'multiply'; g.fillStyle = o.sh || 'rgba(176,112,100,.6)'; g.fill(inv(move(p, o.sx ?? -16, o.sy ?? -8)), 'evenodd'); if (o.sh2) { g.fillStyle = o.sh2; g.fill(inv(move(p, (o.sx ?? -16) * 2.1, (o.sy ?? -8) * 2)), 'evenodd'); } }
  if (o.hl) { g.globalCompositeOperation = 'screen'; g.fillStyle = o.hl; g.fill(inv(move(p, o.hx ?? 6, o.hy ?? 4)), 'evenodd'); }
  g.globalCompositeOperation = 'source-over'; o.top?.(g); g.restore();
  if (o.w !== 0) { g.strokeStyle = o.line || LINE; g.lineWidth = o.w ?? 4; g.lineJoin = 'round'; g.stroke(p); }
}
export const line = (g, p, w = 3, c = LINE, a = 1) => { g.save(); g.globalAlpha *= a; g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(p instanceof Path2D ? p : blob(p, false)); g.restore(); };
// uchlari ingichka chiziq
export function taper(g, p, w, c = LINE, a = 1, bias = .5) {
  const N = 22, q = []; const n = p.length - 1;
  for (let i = 0; i <= N; i++) { const u = i / N * n, k = Math.min(n - 1, Math.floor(u)), f = u - k, P = j => p[clamp(j, 0, n)], A = P(k - 1), B = P(k), C = P(k + 1), D = P(k + 2); q.push([0, 1].map(j => .5 * (2 * B[j] + (C[j] - A[j]) * f + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * f * f + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * f * f * f))); }
  const L = [], R = []; q.forEach((b, i) => { const d = q[Math.min(N, i + 1)], e = q[Math.max(0, i - 1)], dx = d[0] - e[0], dy = d[1] - e[1], m = Math.hypot(dx, dy) || 1, u = i / N, h = w / 2 * Math.pow(Math.sin(Math.PI * Math.pow(u, Math.log(.5) / Math.log(bias))), .7); L.push([b[0] - dy / m * h, b[1] + dx / m * h]); R.unshift([b[0] + dy / m * h, b[1] - dx / m * h]); });
  g.save(); g.globalAlpha *= a; g.fillStyle = c; g.beginPath(); [...L, ...R].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); g.restore();
}
const lin = (g, x0, y0, x1, y1, ...s) => { const d = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => d.addColorStop(i / (s.length - 1), c)); return d; };
const rad = (g, x, y, r, ...s) => { const d = g.createRadialGradient(x, y, 0, x, y, r); s.forEach((c, i) => d.addColorStop(i / (s.length - 1), c)); return d; };

// atlas (ikat) naqshi
export const ATLAS = (() => {
  const c = cnv(240, 320), g = c.getContext('2d'), r = mulberry(5); g.fillStyle = '#7a1f3d'; g.fillRect(0, 0, 240, 320);
  const dia = (x, y, w, h, col) => { for (let k = -w; k <= w; k += 3) { const e = h * (1 - Math.abs(k) / w) * (.9 + r() * .3); g.fillStyle = col; g.fillRect(x + k, y - e, 3.2, e * 2); } };
  for (const [ox, oy] of [[60, 80], [180, 240]]) for (const dx of [-240, 0, 240]) for (const dy of [-320, 0, 320]) { const x = ox + dx, y = oy + dy; dia(x, y, 58, 100, '#e8b23a'); dia(x, y, 46, 78, '#f3e6c8'); dia(x, y, 36, 60, '#1f7a6b'); dia(x, y, 22, 36, '#d8432f'); dia(x, y, 9, 15, '#f7d774'); }
  for (const [ox, oy] of [[180, 80], [60, 240]]) for (const dy of [-320, 0, 320]) { dia(ox, oy + dy, 26, 60, '#34306e'); dia(ox, oy + dy, 14, 32, '#e8b23a'); }
  return c;
})();

export const CAST = {
  doktor: { skin: '#e6ad84', sk2: '#d3936a', hair: '#1c1413', hair2: '#4a352e', iris: '#5b3417', lip: '#b9705a', male: 1, brow: 13, eh: 13.5, ew: 24 },
  hamshira: { skin: '#f0bf9a', sk2: '#dda07c', hair: '#2a1813', hair2: '#6d4431', iris: '#4d3218', lip: '#c4564f', brow: 7.5, eh: 17, ew: 26 },
  bemor: { skin: '#eeb992', sk2: '#d99a75', hair: '#1d1110', hair2: '#5a3429', iris: '#603915', lip: '#bd5a52', brow: 8, eh: 17.5, ew: 26.5 },
};
const SKSH = 'rgba(196,118,92,.62)';

// ---------- bosh ----------
export function head(g, who, s) {
  const C = CAST[who], a = s.yaw || 0, sa = Math.sin(a), ca = Math.cos(a), pt = s.pitch || 0, M = C.male, o = clamp(s.open || 0), wd = s.wide || 0, sm = s.smile ?? .25;
  const P = (x, y, z) => { if (z === undefined) z = Math.sqrt(Math.max(0, 118 * 118 - x * x - y * y * .35)); return [x * ca + z * sa, y - pt * z * .55 + o * 0]; };
  const jaw = M ? 1 : .93, ch = o * 9;
  const F = [P(-101, -52, 6), P(-103, 6, 12), P(-94 * jaw, 60, 26), P(-66 * jaw, 104 + ch * .6, 58), P(-26, 131 + ch, 84), P(0, 135 + ch, 90), P(26, 131 + ch, 84), P(66 * jaw, 104 + ch * .6, 58), P(94 * jaw, 60, 26), P(103, 6, 12), P(101, -52, 6), P(66, -118, 20), P(0, -138, 30), P(-66, -118, 20)];
  const face = blob(F);
  HAIR[who].back?.(g, C, P, a, s);
  // quloqlar
  for (const d of [-1, 1]) { const out = -d * sa * 26, x = d * 101 * ca + sa * 4 + (d * sa < 0 ? d * 3 : -d * 10 * Math.abs(sa) * 3), e = blob([[x - d * 6, -20], [x + d * 13, -26], [x + d * 20, -4], [x + d * 13, 22], [x + d * 2, 36], [x - d * 8, 24]].map(q => [q[0], q[1] + 12 - pt * 10])); form(g, e, C.skin, { sh: SKSH, sx: -6, sy: -3, w: 3.4 }); line(g, [[x + d * 2, -4], [x + d * 13, -8], [x + d * 11, 12], [x + d * 4, 22]].map(q => [q[0], q[1] + 6]), 2.2, '#8a4a38', .8); if (!M) { g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(x + d * 3, 52 - pt * 10, 5, 0, 7); g.fill(); line(g, blob([[x + d * 3, 57], [x + d * 3 - 6, 70], [x + d * 3, 78], [x + d * 3 + 6, 70]].map(q => [q[0], q[1] - pt * 10])), 3, '#d99a2b'); } }
  form(g, face, lin(g, -100, -120, 90, 140, C.skin, C.skin, C.sk2), {
    sh: SKSH, sx: -20 + sa * 12, sy: -10, hl: 'rgba(255,226,170,.55)', hx: 5, hy: 2, w: 4.2, top: g => {
      // sochdan peshonaga soya
      g.globalCompositeOperation = 'multiply'; g.fillStyle = rad(g, ...P(-54, 50), 46, 'rgba(236,110,96,.34)', 'rgba(236,110,96,0)'); g.fillRect(-200, -200, 400, 400); g.fillStyle = rad(g, ...P(54, 50), 46, 'rgba(236,110,96,.34)', 'rgba(236,110,96,0)'); g.fillRect(-200, -200, 400, 400);
      if (M) { g.fillStyle = lin(g, 0, 40, 0, 130, 'rgba(120,96,96,0)', 'rgba(120,96,100,.3)'); g.fillRect(-200, 40, 400, 120); }
      for (const d of [-1, 1]) { g.fillStyle = rad(g, ...P(d * 42, 0), 40, 'rgba(190,104,84,.4)', 'rgba(190,104,84,0)'); g.fillRect(-200, -200, 400, 400); }
    }
  });
  // burun
  const nz = 122, side = a > .05 ? 1 : a < -.05 ? -1 : 1, B = P(side * 5, 2, nz - 10), T = P(side * 2, 48, nz + 26), W1 = P(side * 17, 56, nz - 8), W2 = P(-side * 16, 56, nz - 8), U = P(0, 62, nz + 8);
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(205,126,100,.6)'; g.fill(blob([[...B, 1], [lerp(B[0], T[0], .6) + side * 3, 28], T, U, [W1[0], W1[1], 1], [W1[0] - side * 1, W1[1] - 12]])); g.restore();
  if (Math.abs(a) > .14) taper(g, [B, [lerp(B[0], T[0], .55) + side * 1, lerp(B[1], T[1], .6)], [T[0] + side * 3, T[1]]], 3, '#8a4430', .75, .65);
  taper(g, [[W2[0], W2[1] - 3], [W2[0] + side * 7, W2[1] + 5], [U[0], U[1]], [W1[0] - side * 6, W1[1] + 5], [W1[0], W1[1] - 4]], 4.4, '#6d3022', .95);
  g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = rad(g, T[0] - 4, T[1] - 6, 10, 'rgba(255,240,215,.6)', 'rgba(255,240,215,0)'); g.fillRect(T[0] - 16, T[1] - 18, 26, 26); g.restore();
  // ko‘zlar
  const bl = clamp(s.blink || 0), sq = s.squint || 0, gx = (s.gx || 0), gy = (s.gy || 0);
  for (const d of [-1, 1]) {
    const cx = d * 43, cy = 6, hw = C.ew, h = C.eh * (1 - sq * .35) * (s.big ? 1 + s.big * .22 : 1), Y = lerp(-h, h * .5, bl), lo = h * .62 - sq * 4 - sm * 1.5;
    const I = P(cx - d * hw, cy + 5), O = P(cx + d * hw, cy - 2), U1 = P(cx - d * hw * .45, cy + Y * .86), U2 = P(cx + d * hw * .35, cy + Y), U3 = P(cx + d * hw * .82, cy + Y * .55 - 1), L1 = P(cx + d * hw * .5, cy + lo), L2 = P(cx - d * hw * .4, cy + lo);
    const eye = blob([[...I, 1], U1, U2, U3, [...O, 1], L1, L2]);
    g.save(); g.clip(eye); g.fillStyle = '#fbf6ee'; g.fillRect(-300, -100, 600, 200);
    const [ix, iy] = P(cx + gx * 9, cy + 1 + gy * 6), r = M ? 13.5 : 15.5, sc = clamp(ca * (1 - Math.abs(cx * sa) / 300) + .05);
    g.save(); g.translate(ix, iy); g.scale(d * sa > 0 ? sc * .92 : 1, 1); g.fillStyle = '#1d0e09'; g.beginPath(); g.arc(0, 0, r + 1.2, 0, 7); g.fill(); g.fillStyle = lin(g, 0, -r, 0, r, '#1d0e09', C.iris, '#b9763a'); g.beginPath(); g.arc(0, 0, r - 1, 0, 7); g.fill(); g.fillStyle = '#0c0504'; g.beginPath(); g.arc(0, 0, r * .47, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-r * .36, -r * .4, r * .32, r * .36, 0, 0, 7); g.fill(); g.globalAlpha = .7; g.beginPath(); g.arc(r * .4, r * .42, r * .15, 0, 7); g.fill(); g.restore();
    g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(g, 0, cy + Y - 2, 0, cy + Y + h * .95, 'rgba(120,80,90,.75)', 'rgba(120,80,90,0)'); g.fillRect(-300, -100, 600, 200); g.restore();
    if (s.tear) { g.save(); g.fillStyle = 'rgba(220,240,255,.8)'; const q = P(cx, cy + lo - 1); g.beginPath(); g.ellipse(q[0], q[1], 14, 3, 0, 0, 7); g.fill(); g.restore(); }
    const E = P(cx + d * (hw + (M ? 2 : 8)), cy - (M ? 3 : 8) + bl * 8);
    taper(g, [I, U1, U2, U3, M ? O : E], M ? 6.5 : 8.5, LINE, 1, .62);
    if (!M) { taper(g, [U3, P(cx + d * (hw + 9), cy + Y * .55 - 9 + bl * 14)], 4, LINE); taper(g, [U2, U3, P(cx + d * (hw + 11), cy - 2 + bl * 6)], 4.5, LINE); }
    taper(g, [L2, L1, O], 2.4, '#7a3c2c', .7);
    if (bl < .6) taper(g, [P(cx - d * hw * .75, cy + Y - 5), P(cx, cy + Y - 11), P(cx + d * hw * .9, cy + Y * .6 - 9)], 2.6, '#8a4430', .75);
    // qosh
    const wy = s.worry || 0, br = s.brow || 0, fr = s.frown || 0, by = -34 - br * 9 - (M ? 0 : 3), t = C.brow;
    const b0 = P(cx - d * (hw + 1), cy + by + 5 - wy * 12 + fr * 9), b1 = P(cx - d * 2, cy + by - 5 - wy * 3 + fr * 2), b2 = P(cx + d * (hw + 9), cy + by + 5 + wy * 5);
    g.fillStyle = C.hair; g.fill(blob([[b0[0], b0[1] - t * .5], [b1[0], b1[1] - t * .55], [...b2, 1], [b1[0], b1[1] + t * .5], [b0[0], b0[1] + t * .5]]));
  }
  // og‘iz
  const my = 86, mw = (M ? 27 : 25) * (1 + wd * .22 + sm * .22), zc = 96, mc = 104, lf = sm * 7 - (s.sad || 0) * 6, dn = o * 25, K = [P(-mw, my - lf, zc), P(mw, my - lf, zc)], up = P(0, my + 1 - o * 3, mc + 10), dw = P(0, my + 3 + dn, mc + 6), lt = M ? 4 : 7, lb = M ? 6 : 9.5;
  const top = blob([[...K[0], 1], P(-9, my - lt - o * 3 - lf * .25, mc + 8), P(0, my - lt + 2.5 - o * 3 - lf * .2, mc + 10), P(9, my - lt - o * 3 - lf * .25, mc + 8), [...K[1], 1], P(mw * .5, up[1] + pt * 60 * 0 + (0), mc)].map((q, i) => i === 5 ? [up[0], up[1]] : q));
  const bot = blob([[...K[0], 1], P(-mw * .5, my + 1 + dn * .82 + (1 - lf * .1) * 1, mc), dw, P(mw * .5, my + 1 + dn * .82, mc), [...K[1], 1], P(mw * .52, my + lb * .8 + dn, mc), P(0, my + lb + 1 + dn, mc + 6), P(-mw * .52, my + lb * .8 + dn, mc)]);
  if (o > .04) { const mth = blob([[...K[0], 1], P(-mw * .5, my - o * 2, mc), up, P(mw * .5, my - o * 2, mc), [...K[1], 1], P(mw * .55, my + dn * .85 + 2, mc), [dw[0], dw[1] + 2], P(-mw * .55, my + dn * .85 + 2, mc)]); g.save(); g.clip(mth); g.fillStyle = '#4a1414'; g.fillRect(-300, 0, 600, 200); g.fillStyle = '#d2625c'; g.beginPath(); g.ellipse(dw[0], dw[1] + 5, mw * .62, 9 + o * 4, 0, 0, 7); g.fill(); const td = Math.min(8, 2 + dn * .32); g.fillStyle = '#fffaf0'; g.fill(blob([[K[0][0] + 3, K[0][1] - 12, 1], [up[0], up[1] - 14], [K[1][0] - 3, K[1][1] - 12, 1], [K[1][0] - 4, K[1][1] + 1, 1], [up[0], up[1] + td], [K[0][0] + 4, K[0][1] + 1, 1]])); g.restore(); }
  g.save(); g.fillStyle = C.lip; g.fill(bot); g.fillStyle = lin(g, 0, my - 8, 0, my + 3, C.lip, M ? '#9c5644' : '#9c3a3a'); g.fill(top); if (!M) { g.fillStyle = 'rgba(255,220,205,.5)'; g.beginPath(); g.ellipse(dw[0] - 5, dw[1] + 5, 7, 2, 0, 0, 7); g.fill(); } g.restore();
  taper(g, [K[0], [lerp(K[0][0], up[0], .5), lerp(K[0][1], up[1], .75)], up, [lerp(K[1][0], up[0], .5), lerp(K[1][1], up[1], .75)], K[1]], 3.6, '#5d1f1a', .95);
  for (const [q, d] of [[K[0], -1], [K[1], 1]]) taper(g, [[q[0] + d * 1, q[1] - 5], [q[0] + d * 4, q[1]], [q[0] + d * 1, q[1] + 5]], 2.6, '#8a4430', .7);
  taper(g, [P(-14, 107 + dn * .8, 96), P(0, 110 + dn * .8, 98), P(14, 107 + dn * .8, 96)], 3, '#b06a4e', .55);
  g.save(); g.clip(face); HAIR[who].cast?.(g, C, P, a); g.restore();
  HAIR[who].front(g, C, P, a, s);
}
const strands = (g, L, c, w = 3, a = .8) => L.forEach(p => taper(g, p, w, c, a));
const HAIR = {
  doktor: {
    cast(g, C, P) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(180,104,84,.55)'; g.fill(blob([P(-110, -60, 0), P(-92, -58), P(-60, -78), P(-10, -70), P(40, -78), P(88, -58), P(112, -60, 0), P(90, -160, 0), P(-90, -160, 0)])); },
    front(g, C, P, a) {
      const p = blob([P(-104, 14, 0), P(-108, -40, 0), P(-114, -92, 0), P(-92, -146, 0), P(-44, -176, 0), P(14, -184, 0), P(70, -168, 0), P(108, -124, 0), P(114, -70, 0), P(106, 14, 0).concat(1), P(97, -18, 20), P(92, -56, 30), P(76, -86, 60), P(40, -84, 90), P(-8, -96, 90), P(-44, -104, 80).concat(1), P(-70, -84, 60), P(-90, -52, 30), P(-96, -16, 20)]);
      form(g, p, lin(g, -100, -180, 90, 0, '#3b2a25', C.hair, '#120b0b'), { sh: 'rgba(60,40,60,.5)', hl: 'rgba(190,140,100,.5)', w: 4 });
      g.save(); g.clip(p); strands(g, [[P(-46, -104, 80), P(-14, -146, 30), P(44, -160, 0)], [P(-34, -100, 80), P(20, -132, 40), P(80, -132, 0)], [P(-10, -96, 90), P(44, -114, 60), P(96, -96, 10)], [P(-50, -108, 70), P(-60, -140, 20), P(-30, -166, 0)], [P(-62, -96, 60), P(-88, -120, 10), P(-70, -150, 0)]], '#7a5a46', 6, .55); strands(g, [[P(-42, -102, 80), P(10, -140, 30), P(70, -148, 0)], [P(-20, -96, 90), P(36, -122, 50), P(92, -112, 0)], [P(-90, -40, 20), P(-100, -80, 0), P(-90, -124, 0)], [P(92, -40, 20), P(104, -70, 0), P(96, -110, 0)]], '#0a0606', 4, .8); g.restore();
    }
  },
  hamshira: {
    back(g, C, P, a) { const x = -Math.sin(a) * 60; form(g, blob([[x - 52, -120], [x - 60, -170], [x - 20, -206], [x + 36, -200], [x + 60, -160], [x + 44, -120]]), C.hair, { hl: 'rgba(190,130,90,.5)', sh: 'rgba(60,30,40,.5)' }); form(g, blob([P(-108, 40, -30), P(-122, -40, -30), P(-104, -130, -20), P(0, -166, 0), P(104, -130, -20), P(122, -40, -30), P(108, 40, -30), P(70, 84, -30), P(-70, 84, -30)]), C.hair, { sh: 'rgba(60,30,40,.5)' }); },
    cast(g, C, P) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(196,112,90,.5)'; g.fill(blob([P(-110, 20, 0), P(-84, -30), P(-40, -74), P(20, -86), P(76, -44), P(110, 10, 0), P(110, -160, 0), P(-110, -160, 0)])); },
    front(g, C, P, a) {
      const p = blob([P(-104, 44, 0).concat(1), P(-112, -30, 0), P(-104, -100, 0), P(-60, -146, 0), P(0, -158, 0), P(60, -146, 0), P(104, -100, 0), P(112, -30, 0), P(104, 44, 0).concat(1), P(96, -6, 20), P(80, -52, 50), P(48, -84, 80), P(26, -104, 80).concat(1), P(-16, -84, 88), P(-60, -56, 70), P(-88, -10, 40)]);
      form(g, p, lin(g, -100, -160, 90, 20, '#5b392c', C.hair, '#1a0d0b'), { sh: 'rgba(70,40,50,.5)', hl: 'rgba(220,160,110,.5)', w: 4 });
      g.save(); g.clip(p); strands(g, [[P(24, -104, 80), P(-40, -96, 60), P(-96, -30, 10)], [P(20, -112, 70), P(-50, -116, 40), P(-104, -60, 0)], [P(30, -106, 80), P(70, -86, 50), P(100, -30, 10)]], '#9a684b', 6, .6); strands(g, [[P(24, -106, 80), P(-46, -106, 50), P(-100, -44, 0)], [P(30, -110, 70), P(82, -90, 30), P(106, -44, 0)]], '#160a08', 4, .8); g.restore();
      // qalpoqcha
      const cap = blob([P(-84, -112, 30).concat(1), P(-88, -156, 0), P(-66, -190, -10), P(0, -202, -10), P(66, -190, -10), P(88, -156, 0), P(84, -112, 30).concat(1), P(44, -134, 60), P(0, -140, 70), P(-44, -134, 60)]);
      form(g, cap, lin(g, -80, -200, 80, -110, '#ffffff', '#f1ede6'), { sh: 'rgba(168,168,204,.6)', hl: 'rgba(255,255,255,.6)', w: 4 });
      line(g, [P(-86, -130, 25), P(-44, -152, 50), P(0, -158, 60), P(44, -152, 50), P(86, -130, 25)], 7, '#2f9c95'); const q = P(0, -178, 30); g.fillStyle = '#2f9c95'; g.fill(heart(q[0], q[1], 9));
    }
  },
  bemor: {
    back(g, C, P, a, s) { form(g, blob([P(-108, 60, -30), P(-124, -40, -30), P(-110, -124, -20), P(0, -172, 0), P(110, -124, -20), P(124, -40, -30), P(104, 40, -30), P(70, 84, -30), P(-74, 90, -30)]), C.hair, { sh: 'rgba(60,30,40,.5)' }); },
    cast(g, C, P) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(196,112,90,.5)'; g.fill(blob([P(-112, 40, 0), P(-90, -10), P(-60, -62), P(-6, -96), P(0, -100), P(6, -96), P(60, -62), P(90, -10), P(112, 40, 0), P(112, -160, 0), P(-112, -160, 0)])); },
    front(g, C, P, a) {
      const p = blob([P(-106, 70, 0).concat(1), P(-118, -10, 0), P(-114, -90, 0), P(-70, -152, 0), P(0, -170, 0), P(70, -152, 0), P(114, -90, 0), P(118, -10, 0), P(106, 70, 0).concat(1), P(98, 10, 20), P(86, -36, 40), P(56, -78, 70), P(4, -116, 78).concat(1), P(-56, -78, 70), P(-86, -36, 40), P(-98, 10, 20)]);
      form(g, p, lin(g, -100, -170, 90, 40, '#4a2c24', C.hair, '#120909'), { sh: 'rgba(70,40,50,.5)', hl: 'rgba(210,150,110,.5)', w: 4 });
      g.save(); g.clip(p); for (const d of [-1, 1]) { strands(g, [[P(d * 6, -118, 74), P(d * 66, -98, 40), P(d * 106, -20, 0)], [P(d * 6, -134, 50), P(d * 76, -116, 20), P(d * 112, -40, 0)]], '#8a5a46', 6, .55); strands(g, [[P(d * 6, -124, 64), P(d * 74, -106, 30), P(d * 110, -30, 0)], [P(d * 8, -150, 20), P(d * 84, -126, 0), P(d * 116, -60, 0)]], '#0c0505', 4, .8); } line(g, [P(3, -116, 78), P(2, -142, 40), P(0, -168, 0)], 4, '#d79a78', .8); g.restore();
      // soch taqinchog‘i
      const b = (y, z, c, w) => line(g, [P(-112, y + 34, 0), P(-72, y - 20, 40), P(0, y - 42, 60), P(72, y - 20, 40), P(112, y + 34, 0)], w, c); b(-88, 0, LINE, 17); b(-88, 0, '#b02a45', 11); for (let i = -3; i <= 3; i++) { const q = P(i * 28, -130 + i * i * 4.4, 55 - Math.abs(i) * 10); g.fillStyle = '#f6cf5a'; g.beginPath(); g.arc(q[0], q[1], 3.6, 0, 7); g.fill(); }
    }
  }
};
export const heart = (x, y, s) => { const p = new Path2D(); p.moveTo(x, y + s); p.bezierCurveTo(x - 2 * s, y - .3 * s, x - .9 * s, y - 1.5 * s, x, y - .45 * s); p.bezierCurveTo(x + .9 * s, y - 1.5 * s, x + 2 * s, y - .3 * s, x, y + s); return p; };

// ---------- qo‘l ----------
const FN = { // har barmoq: asos x,y → bo‘g‘im → uch, qalinlik
  ochiq: [[-34, -14, -50, -34, -60, -56, 15], [-18, -52, -26, -80, -30, -104, 13], [-5, -56, -7, -88, -7, -114, 13.5], [8, -54, 13, -82, 16, -106, 13], [20, -46, 29, -68, 35, -86, 11.5]],
  tinch: [[-32, -12, -42, -32, -40, -52, 15], [-18, -50, -24, -72, -20, -92, 13], [-5, -54, -8, -78, -4, -98, 13.5], [8, -52, 8, -74, 10, -92, 13], [20, -44, 22, -62, 22, -78, 11.5]],
  korsat: [[-30, -14, -26, -38, -8, -46, 15], [-16, -50, -20, -84, -22, -118, 13.5], [-2, -52, 2, -70, -2, -54, 14], [10, -50, 14, -66, 10, -50, 13], [21, -42, 25, -56, 21, -42, 12]],
  musht: [[-28, -12, -26, -34, -6, -40, 15], [-17, -48, -17, -64, -15, -48, 14], [-4, -52, -3, -68, -3, -50, 14], [9, -50, 11, -64, 9, -48, 13], [21, -42, 24, -54, 21, -40, 12]]
};
export function hand(g, C, pose = 'tinch', o = {}) {
  const f = FN[pose], cap = (q, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[2], q[3], q[4], q[5]); g.stroke(); };
  const palm = blob([[-19, 8, 1], [-28, -14], [-28, -40], [-16, -58], [8, -60], [27, -48], [29, -22], [19, 8, 1]]);
  const F = i => { cap(f[i], f[i][6] + 7, LINE); cap(f[i], f[i][6], C.skin); const q = f[i]; g.save(); g.globalCompositeOperation = 'multiply'; g.translate(3, 1); cap(q, 4, 'rgba(214,140,112,.35)'); g.restore(); };
  for (const i of [4, 3, 2, 1]) F(i);
  g.strokeStyle = LINE; g.lineWidth = 7; g.stroke(palm); F(0);
  form(g, palm, C.skin, { sh: SKSH, sx: -7, sy: -2, w: 0 });
  for (const q of f) { const k = .3; cap([q[0], q[1], lerp(q[0], q[2], k), lerp(q[1], q[3], k), lerp(q[0], q[2], k * 1.6), lerp(q[1], q[3], k * 1.6)], q[6] - .5, C.skin); }
  if (pose === 'ochiq') { line(g, [[-18, -34], [2, -40], [22, -34]], 2, '#b8694e', .6); line(g, [[-22, -10], [-8, -24], [-6, -44]], 2, '#b8694e', .6); }
  else line(g, [[-10, -46], [-9, -38]], 2, '#b8694e', .5), line(g, [[4, -48], [4, -40]], 2, '#b8694e', .5);
}
// yeng: yelka → tirsak → bilak
export function arm(g, C, S, H, o = {}) {
  const l1 = o.l1 ?? 230, l2 = o.l2 ?? 220, dx = H[0] - S[0], dy = H[1] - S[1], d = Math.min(l1 + l2 - 2, Math.max(60, Math.hypot(dx, dy))), b = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), Q = z => [S[0] + l1 * Math.cos(b + z), S[1] + l1 * Math.sin(b + z)], q1 = Q(k), q2 = Q(-k), sc = q => q[1] + (o.out || 0) * q[0] * .9;
  const E = sc(q1) > sc(q2) ? q1 : q2, n = (p, q, w) => { const x = q[0] - p[0], y = q[1] - p[1], m = Math.hypot(x, y) || 1; return [-y / m * w, x / m * w]; };
  const w0 = o.w0 ?? 62, w1 = o.w1 ?? 50, w2 = o.w2 ?? 36, a = n(S, E, 1), c = n(E, H, 1), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], ml = Math.hypot(...m) || 1, mm = [m[0] / ml, m[1] / ml], R = [H[0] - (H[0] - E[0]) * .1, H[1] - (H[1] - E[1]) * .1];
  const p = blob([[S[0] + a[0] * w0, S[1] + a[1] * w0], [(S[0] + E[0]) / 2 + a[0] * (w0 + w1) / 2, (S[1] + E[1]) / 2 + a[1] * (w0 + w1) / 2], [E[0] + mm[0] * w1, E[1] + mm[1] * w1], [R[0] + c[0] * w2, R[1] + c[1] * w2, 1], [R[0] - c[0] * w2, R[1] - c[1] * w2, 1], [E[0] - mm[0] * w1, E[1] - mm[1] * w1], [(S[0] + E[0]) / 2 - a[0] * (w0 + w1) / 2, (S[1] + E[1]) / 2 - a[1] * (w0 + w1) / 2], [S[0] - a[0] * w0, S[1] - a[1] * w0]]);
  const an = Math.atan2(H[1] - E[1], H[0] - E[0]) + Math.PI / 2;
  g.save(); g.translate(...H); g.rotate(o.ha !== undefined ? o.ha : an); g.scale((o.flip ? -1 : 1) * (o.hs ?? 1.12), o.hs ?? 1.12); hand(g, C, o.pose); g.restore();
  o.under?.(g);
  form(g, p, o.fill, { sh: o.sh, sx: -14, sy: -8, w: 0 });
  { const top = [(a[0] * -1), (a[1] * -1)], q = (z, k0) => { const A = [S[0] + a[0] * w0 * z, S[1] + a[1] * w0 * z], B = [(S[0] + E[0]) / 2 + a[0] * (w0 + w1) / 2 * z, (S[1] + E[1]) / 2 + a[1] * (w0 + w1) / 2 * z]; return blob([[lerp(A[0], B[0], k0), lerp(A[1], B[1], k0)], ...(k0 < .9 ? [B] : []), [E[0] + mm[0] * w1 * z, E[1] + mm[1] * w1 * z], [R[0] + c[0] * w2 * z, R[1] + c[1] * w2 * z]], false); }; const zo = (a[0] * (o.out || 1) > 0 || Math.abs(a[0]) < .25 && a[1] < 0) ? 1 : -1; line(g, q(zo, .02), 4.2); line(g, q(-zo, .35), 4.2); line(g, blob([[R[0] + c[0] * w2, R[1] + c[1] * w2], [R[0] - c[0] * w2, R[1] - c[1] * w2]], false), 4.2); }
  g.save(); g.clip(p); const f = o.fold || 'rgba(120,118,160,.6)'; for (const s of [-1, 1]) taper(g, [[E[0] - mm[0] * w1 * s, E[1] - mm[1] * w1 * s], [E[0] - mm[0] * w1 * .2 * s - 8, E[1] - mm[1] * w1 * .2 * s + 10]], 7, f, .8); taper(g, [[E[0] + mm[0] * w1, E[1] + mm[1] * w1 + 22], [E[0], E[1] + 24]], 5, f, .7); g.restore();
  line(g, blob([[R[0] + c[0] * w2 - (H[0] - E[0]) * .07, R[1] + c[1] * w2 - (H[1] - E[1]) * .07], [R[0] - c[0] * w2 - (H[0] - E[0]) * .07, R[1] - c[1] * w2 - (H[1] - E[1]) * .07]], false), 2.6, f, .9);
  return { E, an };
}
// ---------- gavda ----------
export const COAT = { fill: '#f7f4ee', sh: 'rgba(160,162,204,.62)', hl: 'rgba(255,240,205,.8)' };
export function person(g, who, s = {}) {
  const C = CAST[who], M = C.male, br = Math.sin((s.t || 0) * 1.7 + (who === 'doktor' ? 1 : 0)) * 2.4, tilt = s.tilt || 0, yaw = s.yaw || 0;
  g.save(); g.translate(s.lean || 0, 0);
  const sh = M ? 188 : 156, yS = (M ? 74 : 72) + br;
  const hx = Math.sin(tilt) * 60 + yaw * 14, hy = -150 + br * .7 + (s.nod || 0) * 8;
  // bosh orqasi sochi bo‘yin ortida qolishi uchun avval bo‘yin
  const torso = M ? [[-50, -6, 1], [-90, 28], [-sh, yS], [-sh - 34, yS + 70], [-sh - 22, 330], [-sh - 4, 620], [-sh - 12, 1100], [sh + 12, 1100], [sh + 4, 620], [sh + 22, 330], [sh + 34, yS + 70], [sh, yS], [90, 28], [50, -6, 1]] : [[-40, 0, 1], [-74, 34], [-sh, yS + 6], [-sh - 28, yS + 70], [-sh + 2, 290], [-sh + 6, 470], [-sh - 34, 760], [-sh - 60, 1100], [sh + 60, 1100], [sh + 34, 760], [sh - 6, 470], [sh - 2, 290], [sh + 28, yS + 70], [sh, yS + 6], [74, 34], [40, 0, 1]];
  const T = blob(torso);
  if (s.armsBack) s.armsBack(g, C);
  if (who === 'bemor') { // o‘rilgan soch orqada qolmasin: chap yelkadan oldinga tushadi
    form(g, T, '#7a1f3d', { sh: 'rgba(90,50,110,.55)', sx: -22, hl: 'rgba(255,210,150,.4)', in: g => { g.save(); const pt = g.createPattern(ATLAS, 'repeat'); pt.setTransform(new DOMMatrix([.62, 0, 0, .62, -76, 0])); g.fillStyle = pt; g.fillRect(-500, -100, 1000, 1400); g.restore(); } });
    const bx = (s.bside ?? 1) * 26; const by = 500 + br; const belly = blob([[bx - 150, by - 60], [bx - 70, by - 150], [bx + 60, by - 152], [bx + 150, by - 50], [bx + 150, by + 90], [bx + 60, by + 176], [bx - 70, by + 176], [bx - 156, by + 80]]);
    if (!s.nobelly) form(g, belly, '#7a1f3d', { sh: 'rgba(80,40,100,.6)', sx: -34, sy: -30, hl: 'rgba(255,220,170,.35)', hx: 10, hy: 8, w: 3.4, in: g => { const pt = g.createPattern(ATLAS, 'repeat'); pt.setTransform(new DOMMatrix([.74, 0, 0, .74, bx - 89, by - 150])); g.fillStyle = pt; g.fillRect(-500, -100, 1000, 1400); g.fillStyle = rad(g, bx - 40, by - 50, 200, 'rgba(255,240,200,.35)', 'rgba(255,240,200,0)'); g.fillRect(-500, 100, 1000, 1000); } });
    for (const d of [-1, 1]) line(g, [[d * 60, 150], [d * 96, 250], [d * 118, 360]], 3, '#3a0e22', .6);
  } else {
    form(g, T, COAT.fill, { ...COAT, sx: -26, top: g => { g.fillStyle = lin(g, 0, 300, 0, 1000, 'rgba(120,110,160,0)', 'rgba(120,110,160,.25)'); g.fillRect(-500, 200, 1000, 1000); } });
  }
  // bo‘yin
  const nw = M ? 52 : 38, neck = blob([[-nw + hx * .4, -96], [-nw, -30], [-nw - 14, 6], [0, M ? 60 : 66], [nw + 14, 6], [nw, -30], [nw + hx * .4, -96]]);
  form(g, neck, C.skin, { sh: SKSH, sx: -12, w: 3.6, top: g => { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(178,96,78,.62)'; g.beginPath(); g.ellipse(hx * .8 + 8, -62, 84, 58, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; line(g, [[-14, 28], [-4, 40]], 3, '#b06a4e', .7); line(g, [[14, 28], [6, 40]], 3, '#b06a4e', .7); } });
  if (who === 'doktor') {
    form(g, blob([[-46, -4, 1], [0, 52, 1], [46, -4, 1], [78, 60], [40, 330, 1], [-40, 330, 1], [-78, 60]]), '#a9cbe4', { sh: 'rgba(90,120,180,.5)', w: 3.4 });
    form(g, blob([[-15, 50, 1], [15, 50, 1], [12, 82, 1], [24, 250], [0, 340, 1], [-24, 250], [-12, 82, 1]]), lin(g, 0, 50, 0, 330, '#1f6f78', '#154f58'), { w: 3, sh: 'rgba(40,60,90,.5)', sx: -6 }); line(g, [[-12, 82], [12, 82]], 2.6);
    for (const d of [-1, 1]) form(g, blob([[d * 52, -12, 1], [d * 64, 14], [d * 34, 78, 1], [d * 2, 48, 1]]), '#c2dcee', { w: 3.2, sh: 'rgba(90,120,180,.4)', sx: -5 });
    lapel(g, 1.05);
  } else if (who === 'hamshira') {
    form(g, blob([[-44, 2, 1], [0, 118, 1], [44, 2, 1], [70, 60], [36, 300, 1], [-36, 300, 1], [-70, 60]]), '#7fd0c4', { sh: 'rgba(40,120,130,.45)', w: 3.2 });
    form(g, blob([[-37, 4, 1], [0, 98, 1], [37, 4, 1], [20, 30], [-20, 30]]), C.skin, { sh: SKSH, w: 0 }); line(g, [[-40, 2], [0, 104, 1], [40, 2]], 6, '#4fb0a4'); lapel(g, .92);
  } else {
    form(g, blob([[-52, 4, 1], [-24, 62], [0, 74], [24, 62], [52, 4, 1], [70, 26], [34, 92], [0, 106], [-34, 92], [-70, 26]]), '#f0c24b', { w: 3.2, sh: 'rgba(170,90,40,.5)', sx: -6 }); for (let i = -4; i <= 4; i++) { g.fillStyle = '#b02a45'; g.beginPath(); g.arc(i * 13, 90 - i * i * 3.7, 3, 0, 7); g.fill(); }
  }
  if (who === 'doktor') { // stetoskop
    const q = blob([[-66, 0], [-84, 90], [-62, 190], [-30, 236]], false), r = blob([[66, 0], [88, 90], [92, 180], [92, 250]], false); for (const z of [q, r]) { line(g, z, 14, LINE); line(g, z, 8, '#34495e'); line(g, move(z, -2, -1), 2, '#9fb6cc', .8); }
    g.fillStyle = LINE; g.beginPath(); g.arc(92, 272, 27, 0, 7); g.fill(); g.fillStyle = lin(g, 70, 250, 114, 296, '#f3f6fa', '#8f9db0'); g.beginPath(); g.arc(92, 272, 22, 0, 7); g.fill(); g.strokeStyle = '#6b7a90'; g.lineWidth = 3; g.beginPath(); g.arc(92, 272, 13, 0, 7); g.stroke();
  }
  if (who !== 'bemor' && !s.nobadge) { const X = M ? -84 : 66, Y = M ? 300 : 262, lb = M ? 'SHIFOKOR' : 'HAMSHIRA'; if (M) { line(g, [[X - 44, Y - 34], [X + 44, Y - 34]], 3, '#8f90b4'); line(g, [[X - 44, Y - 34], [X - 42, Y + 70], [X + 42, Y + 70], [X + 44, Y - 34]], 2.4, '#8f90b4', .8); for (const [dx, c] of [[-22, '#c0392b'], [-4, '#1f4e8c']]) { g.fillStyle = LINE; g.fillRect(X + dx - 5, Y - 64, 11, 34); g.fillStyle = c; g.fillRect(X + dx - 2.5, Y - 62, 6, 30); } } g.fillStyle = LINE; g.beginPath(); g.roundRect(X - 46, Y - 19, 92, 38, 6); g.fill(); g.fillStyle = '#fffdf7'; g.beginPath(); g.roundRect(X - 43, Y - 16, 86, 32, 4); g.fill(); g.fillStyle = '#1f7f79'; g.fillRect(X - 43, Y - 16, 86, 7); g.font = '700 14px Sans'; g.textAlign = 'center'; g.fillStyle = '#23324a'; g.fillText(lb, X, Y + 9); g.textAlign = 'left'; }
  // orqadagi qo‘l
  s.armsMid?.(g, C);
  g.save(); g.translate(hx, hy); g.rotate(tilt); g.scale(1.06, 1.06); head(g, who, s); g.restore();
  const AR = [...(s.arms || [])]; for (const d of [-1, 1]) if (!AR.some(q => q.side === d) && !s.noarms) AR.unshift({ side: d, to: [d * (sh + 22), yS + 500], pose: 'tinch' }); for (const A of AR) { const fl = A.side; arm(g, C, [fl * (sh - 26), yS + 60], A.to, { out: fl, pose: A.pose, flip: A.flip ?? fl > 0, ha: A.ha, hs: M ? 1.22 : 1.06, l1: M ? 250 : 215, l2: M ? 235 : 200, w0: M ? 60 : 46, w1: M ? 50 : 38, w2: M ? 38 : 30, under: A.under, ...(who === 'bemor' ? { fill: (() => { const pt = g.createPattern(ATLAS, 'repeat'); pt.setTransform(new DOMMatrix([.5, .1, 0, .5, 0, 0])); return pt; })(), sh: 'rgba(90,50,110,.55)', hl: 'rgba(255,210,150,.4)', fold: 'rgba(50,10,40,.7)' } : COAT) }); A.over?.(g, A.to); }
  // o‘rilgan soch
  if (who === 'bemor') { const d = s.braid ?? -1; for (let i = 0; i < 12; i++) { const y = -52 + i * 32, x = d * (96 + Math.sin(i * .35) * 16) + hx * (1 - Math.min(1, i / 4)) * .7, w = 27 - i * .9; if (i < 11) for (const k of [-1, 1]) form(g, blob([[x - k * 4, y - 6], [x + k * w * .8, y - 12], [x + k * w, y + 10], [x - k * 6, y + 34]]), i % 2 ? '#3a211b' : '#2c1814', { w: 2.6, sh: 'rgba(50,30,40,.5)', sx: -5, hl: 'rgba(200,140,100,.45)', hx: 3, hy: 3 }); else { form(g, blob([[x - 9, y], [x + 9, y], [x + 15, y + 46], [x, y + 62], [x - 15, y + 46]]), '#2c1814', { w: 2.6 }); line(g, [[x - 10, y + 4], [x + 10, y + 4]], 9, '#d8432f'); } } }
  g.restore();
}
function lapel(g, k) { for (const d of [-1, 1]) { form(g, blob([[d * 52 * k, -10, 1], [d * 84 * k, 22], [d * 118 * k, 92, 1], [d * 88 * k, 118, 1], [d * 104 * k, 150, 1], [d * 34 * k, 352, 1], [d * 60 * k, 150], [d * 58 * k, 50]]), '#fbf9f4', { ...COAT, sx: -9, w: 3.6 }); } line(g, [[34 * k, 350], [14, 420], [8, 700], [8, 1100]], 3.4, '#6d6a92', .9); for (const y of [430, 530, 630]) { g.fillStyle = '#c9c7dc'; g.beginPath(); g.arc(-6, y, 7.5, 0, 7); g.fill(); g.strokeStyle = '#6d6a92'; g.lineWidth = 2; g.stroke(); } }
