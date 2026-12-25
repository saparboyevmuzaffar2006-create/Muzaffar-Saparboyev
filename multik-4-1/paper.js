// Qog‘oz qatlamlar: har bir varaq = niqob + tola + yuqori yorug‘ chet + pastki soya + orqa yorug‘lik + tushgan soya
import { mulberry, clamp, back, ss, seg, eo } from '/core/lib.js';
export const W = 1080, H = 1920, P = 170;
export const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const tile = (n, f) => { const c = cnv(n, n); f(c.getContext('2d'), n); return c; };
const FIBRE = tile(512, (g, n) => {
  const r = mulberry(5);
  for (let i = 0; i < 5200; i++) {
    const x = r() * n, y = r() * n, a = r() * 6.3, l = 3 + r() * 13;
    g.strokeStyle = r() < .5 ? `rgba(255,245,225,${.03 + r() * .07})` : `rgba(0,0,10,${.03 + r() * .08})`; g.lineWidth = .6 + r() * .9;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 3, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
});
const PULP = tile(512, (g, n) => {
  const r = mulberry(9); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, n, n); g.filter = 'blur(14px)';
  for (let i = 0; i < 90; i++) {
    const x = r() * n, y = r() * n, s = 14 + r() * 38; g.fillStyle = r() < .5 ? 'rgba(255,255,255,.5)' : 'rgba(120,120,120,.35)';
    for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * .6, 0, 0, 7); g.fill(); }
  }
});
// asosiy varaq. draw(g, cut): oq bilan chizadi; cut(fn) teshik ochadi
export function sheet(w, h, color, draw, o = {}) {
  const pad = o.pad ?? 50, cw = w + 2 * pad, ch = h + 2 * pad, m = cnv(cw, ch), g = m.getContext('2d');
  g.translate(pad, pad); g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = g.lineCap = 'round';
  draw(g, fn => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = '#000'; fn(g); g.restore(); });
  const tint = (f) => { const c = cnv(cw, ch), x = c.getContext('2d'); x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-in'; f(x); return c; };
  const edge = (dy, col) => { const c = cnv(cw, ch), x = c.getContext('2d'); x.drawImage(m, 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(m, 0, dy); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, cw, ch); return c; };
  const art = tint(x => { x.fillStyle = color; x.fillRect(0, 0, cw, ch); x.globalCompositeOperation = 'source-atop'; x.fillStyle = x.createPattern(FIBRE, 'repeat'); x.fillRect(0, 0, cw, ch); });
  const a = art.getContext('2d'); a.globalCompositeOperation = 'source-over';
  a.globalAlpha = .5; a.drawImage(edge(-5, '#05060f'), 0, 0); a.globalAlpha = o.rim ?? .5; a.drawImage(edge(3, o.rimCol || '#ffdba0'), 0, 0); a.globalAlpha = 1;
  if (o.over) { a.save(); a.globalCompositeOperation = 'source-atop'; a.translate(pad, pad); o.over(a); a.restore(); }
  const c = cnv(cw, ch), x = c.getContext('2d');
  if (o.shadow !== false) { x.filter = `blur(${o.sb ?? 16}px)`; x.globalAlpha = o.sa ?? .5; x.drawImage(tint(q => { q.fillStyle = '#04040c'; q.fillRect(0, 0, cw, ch); }), 0, o.sy ?? 14); x.filter = 'none'; x.globalAlpha = 1; }
  if (o.blur) x.filter = `blur(${o.blur}px)`; x.drawImage(art, 0, 0); x.filter = 'none';
  let gl = null;
  if (o.glow) {   // orqadan o‘tgan yorug‘lik
    const { x: gx, y: gy, r, a: ga = .5, col = '255,190,110', base = 0 } = o.glow;
    gl = tint(q => { const d = q.createRadialGradient(gx + pad, gy + pad, 0, gx + pad, gy + pad, r); d.addColorStop(0, `rgba(${col},${ga + base})`); d.addColorStop(.45, `rgba(${col},${ga * .38 + base})`); d.addColorStop(1, `rgba(${col},${base})`); q.fillStyle = d; q.fillRect(0, 0, cw, ch); q.globalCompositeOperation = 'destination-in'; q.fillStyle = q.createPattern(PULP, 'repeat'); q.fillRect(0, 0, cw, ch); });
    if (o.blur) { const b = cnv(cw, ch), y = b.getContext('2d'); y.filter = `blur(${o.blur}px)`; y.drawImage(gl, 0, 0); gl = b; }
  }
  return { c, gl, w, h, pad };
}
export const full = (color, draw, o = {}) => sheet(W + 2 * P, H + 2 * P, color, (g, cut) => { g.translate(P, P); draw(g, cut); }, { pad: 0, ...o, glow: o.glow && { ...o.glow, x: o.glow.x + P, y: o.glow.y + P }, over: o.over && (g => { g.translate(P, P); o.over(g); }) });
export function put(g, s, x, y, L = 1) { g.drawImage(s.c, x - s.pad, y - s.pad); if (s.gl && L > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= Math.min(1, L); g.drawImage(s.gl, x - s.pad, y - s.pad); g.restore(); } }
export const putFull = (g, s, L) => put(g, s, -P, -P, L);
const BL = {};
export function bloom(g, x, y, r, a, col = '255,150,72') {
  if (a <= 0) return;
  const s = BL[col] ??= (() => { const c = cnv(256, 256), q = c.getContext('2d'), d = q.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 10; i++) { const u = i / 10; d.addColorStop(u, `rgba(${col},${Math.pow(1 - u, 2.6)})`); } q.fillStyle = d; q.fillRect(0, 0, 256, 256); return c; })();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= Math.min(1, a); g.drawImage(s, x - r, y - r, 2 * r, 2 * r); g.restore();
}
export const flick = t => 1 + .05 * Math.sin(7.3 * t) * Math.sin(3.1 * t);
// kamera: p = qatlam chuqurligi (0 uzoq … 1 hikoya … 1.6 old)
export function layer(g, cam, p, fn) { const s = 1 + (cam.z - 1) * p; g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-W / 2 - cam.x * p, -H / 2 - cam.y * p); fn(g); g.restore(); }
// —— matnli qog‘oz ——
const MG = cnv(8, 8).getContext('2d');
export const F = (px, w = 700) => `${w} ${px}px Lora`;
export const tw = (s, f) => { MG.font = f; return MG.measureText(s).width; };
const cache = new Map(); const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const TX = [];   // {id,text,x0,y0,x1,y1,t0,t1}
// osma lavha: qoramtir qog‘oz, harflari yonadi
export function plaque(id, lines, y, t0, t1, o = {}) {
  const px = o.px ?? 74, lh = px * 1.24, f = F(px), w = Math.min(960, Math.max(...lines.map(l => tw(l, f))) + 110), h = lines.length * lh + 64, x = (W - w) / 2;
  if (w > 959) console.error('lavha keng: ' + lines);
  TX.push({ id, text: lines.join(' '), x0: x, y0: y, x1: x + w, y1: y + h, t0: t0 + .8, t1 });
  return (g, t) => {
    if (t < t0 || t > t1 + .6) return;
    const s = memo('pq' + id, () => ({
      b: sheet(w, h, o.color || '#141a38', (q) => { q.beginPath(); q.moveTo(34, 0); q.lineTo(w - 34, 0); q.quadraticCurveTo(w - 34, 34, w, 34); q.lineTo(w, h - 34); q.quadraticCurveTo(w - 34, h - 34, w - 34, h); q.lineTo(34, h); q.quadraticCurveTo(34, h - 34, 0, h - 34); q.lineTo(0, 34); q.quadraticCurveTo(34, 34, 34, 0); q.fill(); }, { rim: .7, sa: .6, sb: 20, sy: 20 }),
      t: (() => { const c = cnv(w, h), q = c.getContext('2d'); q.font = f; q.textAlign = 'center'; q.textBaseline = 'middle'; lines.forEach((l, i) => { const yy = 32 + lh * (i + .5) + 3; q.shadowColor = 'rgba(255,160,70,.75)'; q.shadowBlur = 22; q.fillStyle = o.ink || '#ffe3ae'; q.fillText(l, w / 2, yy); q.shadowBlur = 0; q.fillText(l, w / 2, yy); }); return c; })()
    }));
    const a = back(seg(t, t0, t0 + .7), 1.1), sw = Math.exp(-(t - t0) * 1.6) * Math.sin((t - t0) * 5) * .035;
    g.save(); g.translate(W / 2, y - 260); g.rotate(sw); g.translate(0, (1 - a) * -(y + h + 80));
    g.strokeStyle = 'rgba(8,8,20,.7)'; g.lineWidth = 3; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * w * .33, -400); g.lineTo(k * w * .33, 262); g.stroke(); }
    put(g, s.b, -w / 2, 260); g.globalAlpha *= ss(seg(t, t0 + .35, t0 + .8)); g.drawImage(s.t, -w / 2, 260); g.restore();
  };
}
// qaymoqrang lenta: uyadan sirg‘alib chiqadi
export function strip(id, text, x, y, t0, t1, o = {}) {
  const px = o.px ?? 48, f = F(px, o.w ?? 700), dot = o.dot === false ? 0 : 46, w = tw(text, f) + 64 + dot, h = px * 1.72, X = x === 'c' ? (W - w) / 2 : x;
  if (X + w > W - 50 || X < 50) console.error(`lenta chetdan chiqdi: ${text} ${Math.round(X)}..${Math.round(X + w)}`);
  if (!o.pass) TX.push({ id, text, x0: X, y0: y, x1: X + w, y1: y + h, t0: t0 + .6, t1 });
  return (g, t) => {
    if (t < t0 || t > t1 + .6) return;
    const s = memo('st' + id, () => sheet(w, h, o.color || '#f3dcb2', q => { q.beginPath(); q.moveTo(0, 0); q.lineTo(w, 0); q.lineTo(w - 14, h / 2); q.lineTo(w, h); q.lineTo(0, h); q.closePath(); q.fill(); }, {
      pad: 40, sa: .55, sb: 12, sy: 10, rimCol: '#fffaf0', over: q => { q.font = f; q.textBaseline = 'middle'; q.fillStyle = o.ink || '#2b1712'; q.fillText(text, 26 + dot, h / 2 + 2); if (dot) { q.fillStyle = o.dotCol || '#cf4a32'; q.beginPath(); q.moveTo(38, h / 2 - 13); q.lineTo(51, h / 2); q.lineTo(38, h / 2 + 13); q.lineTo(25, h / 2); q.fill(); } }
    }));
    const a = eo(seg(t, t0, t0 + .55)); g.save(); g.beginPath(); g.rect(X - 40, y - 40, (w + 80) * a, h + 80); g.clip(); put(g, s, X - (1 - a) * 60, y); g.restore();
  };
}
