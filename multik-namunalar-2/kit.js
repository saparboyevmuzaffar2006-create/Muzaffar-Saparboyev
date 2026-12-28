import { mulberry, clamp, seg, hash } from '/core/lib.js';
export const W = 1080, H = 1920;
export const cnv = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const PC = new Map(), el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
export function pts(d, st = 7) { const k = d + st; if (!PC.has(k)) { el.setAttribute('d', d); const L = el.getTotalLength(), n = Math.max(2, Math.ceil(L / st)), a = []; for (let i = 0; i <= n; i++) { const p = el.getPointAtLength(L * i / n); a.push([p.x, p.y]); } a.L = L; PC.set(k, a); } return PC.get(k); }
export const circ = (x, y, r, ry = r) => `M${x} ${y - ry}A${r} ${ry} 0 1 1 ${x - .1} ${y - ry}Z`;
// qo‘lda chizilgan chiziq: p = 0..1 qancha chizildi
export function ink(g, d, p, o = {}) {
  if (p <= 0) return; const a = pts(d), n = Math.floor((a.length - 1) * clamp(p)), s = o.seed ?? d.length, ph = (o.boil ?? 0) * 1.7, w = o.w ?? 5, wb = o.wob ?? 2; g.strokeStyle = o.col || '#222'; g.lineCap = g.lineJoin = 'round';
  const q = i => { const [x, y] = a[i], u = i * .35; return [x + wb * (Math.sin(u * .41 + s + ph) + .5 * Math.sin(u * 1.3 + s * 2 + ph * 2)), y + wb * (Math.cos(u * .37 + s * 3 + ph) + .5 * Math.sin(u * 1.1 + s + ph))]; };
  for (let i = 0; i < n; i += 3) { if (o.brk && hash(s * 7 + Math.floor(i / 5)) < o.brk) continue; const e = Math.min(n, i + 3); g.lineWidth = w * (1 + (o.vary ?? .25) * Math.sin(i * .23 + s)); g.beginPath(); g.moveTo(...q(i)); for (let j = i + 1; j <= e; j++) g.lineTo(...q(j)); g.stroke(); }
}
// zigzag bo‘yash
export function hatch(g, d, p, o = {}) {
  if (p <= 0) return; const a = pts(d, 14); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of a) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 10, gap = o.gap ?? 13, rows = Math.ceil(2 * R / gap), r = mulberry(o.seed ?? 3); g.save(); g.clip(new Path2D(d)); g.translate(cx, cy); g.rotate(o.ang ?? -.7); g.strokeStyle = o.col; g.lineCap = 'round'; g.lineJoin = 'round';
  const al = g.globalAlpha; for (let i = 0; i < rows; i++) { const u = r(), v = r(); if (i / rows > p) break; const y = -R + i * gap; g.globalAlpha = al * (o.a ?? .8) * (.8 + .3 * u); g.lineWidth = (o.w ?? gap * 1.05) * (.85 + .3 * v); g.beginPath(); g.moveTo(-R, y + u * 6); g.quadraticCurveTo(0, y + (v - .5) * 14, R, y + gap * .6); g.stroke(); } g.restore();
}
// harfma-harf yozish
export function write(g, s, x, y, f, col, p, o = {}) {
  if (p <= 0) return; g.save(); g.font = f; g.fillStyle = col; g.textBaseline = 'alphabetic'; let w = g.measureText(s).width; let X = o.al === 'l' ? x : x - w / 2; const n = [...s].length * clamp(p), px = parseFloat(f.match(/([\d.]+)px/)[1]), sd = o.seed ?? 1;
  [...s].forEach((c, i) => { const cw = g.measureText(c).width; if (i < n) { const k = Math.min(1, n - i); g.save(); g.translate(X + cw / 2 + (o.j ?? 1) * Math.sin(i * 5 + sd + (o.boil ?? 0) * 2), y + (o.j ?? 1) * 2.4 * Math.sin(i * 3.1 + sd)); g.rotate((o.j ?? 1) * .035 * Math.sin(i * 7.7 + sd + (o.boil ?? 0) * .6)); if (k < 1) { g.beginPath(); g.rect(-cw, -px * 1.1, cw * 2, px * 1.5 * k); g.clip(); } g.fillText(c, -cw / 2, 0); g.restore(); } X += cw; }); g.restore(); return w;
}
export function noiseTile(n, f, seed) { const c = cnv(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), r = mulberry(seed), b = new Float32Array(n * n); for (let i = 0; i < n * n; i++) b[i] = r(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = (X, Y) => b[((y + Y + n) % n) * n + (x + X + n) % n], v = f((q(0, 0) * 2 + q(1, 0) + q(-1, 0) + q(0, 1) + q(0, -1)) / 6, q(0, 0), x, y), i = (y * n + x) * 4; im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = v[3]; } g.putImageData(im, 0, 0); return c; }
export const fillT = (g, t, op = 'source-over', a = 1) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = op; g.globalAlpha = a; g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, W, H); g.restore(); };
// umumiy ona-chaqaloq shakllari, 600×760
export const M = { scarf: 'M300 60C402 60 415 160 398 230C420 268 432 300 424 332C362 300 238 300 176 332C168 300 180 268 202 230C185 160 198 60 300 60Z', face: circ(300, 176, 62, 72), body: 'M192 322C140 350 122 480 112 590C42 620 20 700 30 760L570 760C580 700 558 620 488 590C478 480 460 350 408 322C360 302 240 302 192 322Z',
  baby: 'M178 474C166 418 224 392 264 424C332 408 424 440 444 500C432 548 320 572 240 542C202 538 182 512 178 474Z', bface: circ(226, 474, 37, 39), arm: 'M418 366C478 440 474 562 352 562', hand: circ(326, 556, 30, 18), eyes: ['M264 176Q276 188 288 176', 'M312 176Q324 188 336 176', 'M282 206Q300 222 318 206'], beyes: ['M206 474Q213 481 220 474', 'M232 474Q239 481 246 474', 'M216 490Q226 498 236 490'] };
export const HEART = (x, y, s) => `M${x} ${y + s}C${x - 1.5 * s} ${y} ${x - 1.1 * s} ${y - s} ${x - .45 * s} ${y - .9 * s}C${x - .15 * s} ${y - .85 * s} ${x} ${y - .6 * s} ${x} ${y - .4 * s}C${x} ${y - .6 * s} ${x + .15 * s} ${y - .85 * s} ${x + .45 * s} ${y - .9 * s}C${x + 1.1 * s} ${y - s} ${x + 1.5 * s} ${y} ${x} ${y + s}Z`;
