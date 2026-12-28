// Dvigatel: vaqt jadvali (dars/<id>.json) + sahnalar (dars/<id>.js) → kadr
import { clamp, lerp, seg, ss, eio, eo, back, hash, mulberry } from '/core/lib.js';
import { cnv, person, blob, form, line, heart, LINE } from './rig.js';
import { bg, X0, Y0, BW, BH } from './bg.js';
// raqam va qisqartmalarning aytilishdagi uzunligi (subtitr vaqti uchun)
const BIR = ['', 'bir', 'ikki', 'uch', 'tort', 'besh', 'olti', 'yetti', 'sakkiz', 'toqqiz'], ON = ['', 'on', 'yigirma', 'ottiz', 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', 'toqson'];
const soz = n => n >= 1000 ? BIR[n / 1000 | 0] + 'ming' + soz(n % 1000) : n >= 100 ? BIR[n / 100 | 0] + 'yuz' + soz(n % 100) : ON[n / 10 | 0] + BIR[n % 10];
const aytil = s => s.replace(/ \/ /g, ' ').replace(/(\d+)–(\d+)/g, '$1dan $2gacha').replace(/(\d+)-(?=[a-z])/g, '$1inchi').replace(/\d+/g, n => soz(+n)).replace(/\bmg\b/, 'milligramm').replace(/\bmkg\b/, 'mikrogramm').replace(/OIV/, 'oiviye');
// matnni avtomatik subtitr bo‘laklariga ajratish: | bo‘lak, / qator
function subt(t) {
  const P = t.replace(/O-I-V/g, 'OIV').match(/[^.,:;!?—]+[.,:;!?—]*[”)]*\s*/g).map(s => s.trim()).filter(Boolean), A = []; for (const s of P) { const p = A.at(-1); if (p && !/[.!?:]$/.test(p) && (p + ' ' + s).length <= 32) A[A.length - 1] = p + ' ' + s; else A.push(s); }
  const cut = (s, m) => { const mid = s.length / 2; let b = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (b < 0 || Math.abs(i - mid) < Math.abs(b - mid))) b = i; return b < 0 ? [s] : [s.slice(0, b), s.slice(b + 1)]; }, big = s => s.length > 46 ? cut(s).flatMap(big) : [s];
  return A.flatMap(big).map(s => s.length > 23 ? cut(s).join(' / ') : s).join(' | ');
}
const id = new URLSearchParams(location.search).get('d') || '1.1';
const J = await (await fetch(`dars/${id}.json`)).json(), EP = await import(`./dars/${id}.js`);
const W = 1080, H = 1920, cv = document.getElementById('c'), g = cv.getContext('2d'), FPS = 24;
const NAMES = { doktor: 'DOKTOR', hamshira: 'HAMSHIRA NODIRA', bemor: 'MADINA' };
// kadrlar ro‘yxati
const SH = []; J.lines.forEach((L, i) => { const q = EP.SHOTS[L.i], a = i ? L.start - .12 : 0, b = i < J.lines.length - 1 ? J.lines[i + 1].start - .12 : J.dur, tot = q.reduce((s, x) => s + (x.w || 1), 0); let t = a; q.forEach(x => { const d = (b - a) * (x.w || 1) / tot; SH.push({ ...x, fon: x.b || 'xona', a: t, b: t + d, L }); t += d; }); });
// subtitr bo‘laklari
for (const L of J.lines) { const ch = (EP.SUB?.[L.i] || subt(L.text)).split('|').map(s => s.trim()), w = ch.map(s => aytil(s).replace(/\s/g, '').length + 3), T = w.reduce((a, b) => a + b); const E = []; let t = 0, rest = T, used = 0; ch.forEach((s, i) => { const v = L.dur - t, e = t + v * w[i] / rest; let r = e; if (i < ch.length - 1 && /[.,!?:;—”]$/.test(s)) { const q = (L.pauza || []).filter(p => p[0] > Math.max(used, t + .15)).map(p => [Math.abs(p[0] - e) - (p[1] - p[0]) * 1.2, p]).sort((x, y) => x[0] - y[0])[0]; if (q && Math.abs(q[1][0] - e) < .9) { r = q[1][1] - .04; used = q[1][1]; } } E.push([t, i === ch.length - 1 ? L.dur : r]); t = r; rest -= w[i]; }); L.ch = ch.map((s, i) => ({ s, a: L.start + E[i][0], b: L.start + E[i][1] })); L.ch.at(-1).b += .25; }
window.SUBS = J.lines.map(L => [L.i, L.dur, L.ch.map(c => [c.s, +(c.b - c.a).toFixed(2)])]);
const voice = (L, t) => { const k = (t - L.start) * FPS, i = Math.floor(k); if (i < 0 || i >= L.env.length - 1) return [0, 0]; const f = k - i; return [lerp(L.env[i], L.env[i + 1], f), lerp(L.wide[i], L.wide[i + 1], f)]; };
const blink = (t, s) => { const P = 3.1, k = Math.floor(t / P + s), u = t / P + s - k, c = .25 + hash(k + s * 13) * .5, d = Math.abs(u - c) * P; return d < .09 ? 1 - d / .09 * .6 : d < .16 ? .4 * (1 - (d - .09) / .07) : 0; };
const act = (t, L, p) => { const me = L.who === p.w, [e, w] = me ? voice(L, t) : [0, 0], sd = { doktor: .2, hamshira: .55, bemor: .8 }[p.w], sl = Math.sin(t * .9 + sd * 9), on = t > L.start && t < L.start + L.dur; return { ...p, t, open: e, wide: w, smile: (p.smile ?? .3) * (1 - e * .4), blink: Math.max(p.blink || 0, blink(t, sd)), yaw: (p.yaw || 0) + sl * .025 + (me && on ? .035 * Math.sin(t * 2.3) : 0), tilt: (p.tilt || 0) + .018 * Math.sin(t * 1.3 + sd * 5) + (me && on ? .014 * Math.sin(t * 3.7) : 0), pitch: (p.pitch || 0) + (me && on ? .05 * Math.sin(t * 2.9 + 1) : 0) + (p.nodding ? .16 * Math.max(0, Math.sin(t * 5.2)) : 0), nod: p.nodding ? 1.5 * Math.max(0, Math.sin(t * 5.2)) : 0, brow: (p.brow || 0) + (me ? e * .35 : 0), gx: (p.gx || 0) + (hash(Math.floor(t * .8 + sd * 7)) - .5) * .18 }; };
const dust = Array.from({ length: 46 }, (_, i) => [hash(i + .1), hash(i + 50.3), .4 + hash(i + 9.7), hash(i + 77.7)]);
const LO = cnv(270, 480), lo = LO.getContext('2d'), GR = (() => { const c = cnv(256, 256), q = c.getContext('2d'), im = q.createImageData(256, 256), r = mulberry(4); for (let i = 0; i < 65536; i++) { const v = r() * 255; im.data.set([v, v, v, 13], i * 4); } q.putImageData(im, 0, 0); return c; })();
const cam = (s, t) => { const u = seg(t, s.a, s.b), k = s.ease ? eio(u) : u, [a, b] = s.c || [[540, 960, 1], [540, 960, 1.04]]; return [0, 1, 2].map(i => lerp(a[i], b[i], k)); };
export const api = { g, W, H, clamp, lerp, seg, ss, eio, eo, back, hash, blob, form, line, heart, LINE, person };
function scene(s, t) {
  const [cx, cy, z] = cam(s, t), L = s.L, k = t - s.a, dep = .55, bz = 1 + (z - 1) * dep;
  g.save(); g.translate(540, 960); g.scale(bz, bz); g.translate(-540 - (cx - 540) * .7, -960 - (cy - 960) * .7); if (s.flip) { g.translate(1080, 0); g.scale(-1, 1); } g.drawImage(bg(s.fon, s.blur ?? z > 1.25), X0, Y0, BW, BH); g.restore();
  if ((s.fon) === 'xona') { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { const a = .13 + .04 * Math.sin(t * .7 + i * 2); const q = g.createLinearGradient(0, 200, 900, 1500); q.addColorStop(0, `rgba(255,224,150,${a})`); q.addColorStop(1, 'rgba(255,210,130,0)'); g.fillStyle = q; g.beginPath(); const x = (s.flip ? 900 : -60) + i * 95, d = s.flip ? -1 : 1; g.moveTo(x, 100); g.lineTo(x + 60, 100); g.lineTo(x + d * 820 + 170, 1700); g.lineTo(x + d * 820 - 10, 1700); g.fill(); } g.restore(); }
  g.save(); g.translate(540, 960); g.scale(z, z); g.translate(-cx, -cy);
  s.under?.(api, k, s, t);
  for (const p of s.p || []) { g.save(); g.translate(p.x ?? 540, p.y ?? 900); g.scale(p.s ?? 1.5, p.s ?? 1.5); if (p.enter) g.translate(p.enter * 300 * (1 - eo(k / .5)), 0); const q = act(t, L, p); person(g, p.w, { ...q, arms: p.arms ? (typeof p.arms === 'function' ? p.arms(k, t) : p.arms) : undefined }); g.restore(); }
  s.over?.(api, k, s, t); g.restore();
  // changlar
  g.save(); g.globalCompositeOperation = 'screen'; for (const [a, b, c, d] of dust) { const x = ((a + t * .008 * (d - .3)) % 1 + 1) % 1 * W, y = (1 - (b + t * .012 * c) % 1) * H * .85; g.globalAlpha = .55 * (.4 + .6 * Math.sin(t * 1.4 + d * 20) ** 2); g.fillStyle = '#ffe2a4'; g.beginPath(); g.arc(x, y, 1.4 + c * 2.4, 0, 7); g.fill(); } g.restore();
}
function grade(dark) {
  lo.globalCompositeOperation = 'copy'; lo.filter = 'blur(6px) brightness(.95) contrast(1.35)'; lo.drawImage(cv, 0, 0, 270, 480); g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .5; g.drawImage(LO, 0, 0, W, H); g.globalCompositeOperation = 'screen'; g.globalAlpha = .13; g.drawImage(LO, 0, 0, W, H); g.restore();
  let q = g.createRadialGradient(540, 820, 520, 540, 900, 1250); q.addColorStop(0, 'rgba(30,8,20,0)'); q.addColorStop(1, 'rgba(24,6,18,.62)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  q = g.createLinearGradient(0, 1130, 0, H); q.addColorStop(0, 'rgba(14,6,12,0)'); q.addColorStop(.45, 'rgba(14,6,12,.58)'); q.addColorStop(1, 'rgba(10,4,9,.94)'); g.fillStyle = q; g.fillRect(0, 1130, W, H - 1130);
  if (dark) { q = g.createLinearGradient(0, 0, 0, 520); q.addColorStop(0, 'rgba(18,6,16,.86)'); q.addColorStop(.55, 'rgba(18,6,16,.6)'); q.addColorStop(1, 'rgba(18,6,16,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 520); }
}
const fit = (s, f, px, mw) => { g.font = `${px}px ${f}`; const w = g.measureText(s).width; if (w > mw) g.font = `${px * mw / w}px ${f}`; };
const shad = (b = 14, a = .85) => { g.shadowColor = `rgba(10,3,8,${a})`; g.shadowBlur = b; g.shadowOffsetY = 3; };
function text(t, s) {
  const L = s.L, T = EP.TITLES[L.i]; g.textAlign = 'center';
  if (T && !s.notitle) { const k = eo((t - L.start + .1) / .45), out = 1; g.save(); g.globalAlpha = k * out; shad(18); g.fillStyle = '#f7cf55'; fit(T[0], 'Bosh', 74, 930); g.fillText(T[0], 540, 252 - (1 - k) * 24); if (T[1]) { g.fillStyle = '#fff'; fit(T[1], 'SansR', 34, 900); g.fillText(T[1], 540, 312); } g.restore(); }
  const c = L.ch.find(q => t >= q.a && t < q.b); if (c) { g.save(); shad(12, .95); const k = eo((t - c.a) / .16), R = c.s.split(' / ').map(x => x.trim()); g.globalAlpha = .3 + .7 * k; g.fillStyle = '#f7cf55'; g.font = '27px Sans'; g.letterSpacing = '3px'; g.fillText(NAMES[L.who], 542, 1482); g.letterSpacing = '0px'; g.fillStyle = '#fff'; R.forEach((r, i) => { fit(r, 'Sans', 56, 960); g.lineWidth = 9; g.strokeStyle = 'rgba(20,6,14,.75)'; g.lineJoin = 'round'; g.strokeText(r, 540, 1556 + i * 72); g.fillText(r, 540, 1556 + i * 72); }); g.restore(); }
}
window.DUR = J.dur; window.CH = J.lines.map(L => L.ch); window.SHOTS = SH.map(s => [s.a, s.b, s.L.i]);
window.render = t => {
  if (t < 0) return muqova(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.textAlign = 'left';
  t = Math.min(t, J.dur - 1e-3); const s = SH.find(q => t < q.b) || SH.at(-1); scene(s, t); grade(!!EP.TITLES[s.L.i] || s.dark);
  s.top?.(api, t - s.a, s, t); g.globalAlpha = .32; g.globalCompositeOperation = "overlay"; g.fillStyle = g.createPattern(GR, 'repeat'); const n = Math.floor(t * 12); g.save(); g.translate(-(hash(n) * 256), -(hash(n + 7) * 256)); g.fillRect(0, 0, W + 256, H + 256); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  text(t, s); const u = t - s.a; if (s.flash && u < .22) { g.fillStyle = `rgba(255,236,190,${.75 * (1 - u / .22)})`; g.fillRect(0, 0, W, H); }
  const f = Math.max(1 - t / .3, seg(t, J.dur - .7, J.dur)); if (f > 0 && !(t < .3 && EP.nofade)) { g.fillStyle = `rgba(0,0,0,${f})`; g.fillRect(0, 0, W, H); }
};
function muqova() {
  const M = EP.MUQOVA; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.textAlign = 'left';
  scene({ fon: M.fon || 'xona', blur: true, a: 0, b: 1, c: [[540, 960, 1.05], [540, 960, 1.05]], p: M.p, L: { start: 9, dur: 1, who: '' }, over: M.over }, .3); grade(!M.over);
  let q = g.createLinearGradient(0, 1000, 0, 1500); q.addColorStop(0, 'rgba(20,6,16,0)'); q.addColorStop(1, 'rgba(20,6,16,.92)'); g.fillStyle = q; g.fillRect(0, 1000, W, 920); g.textAlign = 'center'; shad(20, .9);
  const s = `${id}-DARS`; g.font = '46px Sans'; const w = g.measureText(s).width + 90; g.fillStyle = '#f7cf55'; g.beginPath(); g.roundRect(540 - w / 2, 1240, w, 88, 44); g.fill(); g.shadowBlur = 0; g.fillStyle = '#3a1220'; g.fillText(s, 540, 1301); shad(20, .9); g.fillStyle = '#fff3dc'; M.t.forEach((r, i) => { fit(r, 'Bosh', 124, 960); g.fillText(r, 540, 1466 + i * 132); });
  const y = 1466 + M.t.length * 132 - 60; g.fillStyle = '#f7cf55'; g.fillRect(340, y, 400, 6); g.font = '36px Sans'; g.letterSpacing = '5px'; g.fillText('ANTENATAL PARVARISH', 542, y + 66); g.letterSpacing = '0px'; g.shadowColor = 'transparent';
}
window.READY = true;
