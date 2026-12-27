// Xarita: burchakdagi kichik va to'liq ekranli katta xarita. Joyni bosib tanlanadi: yo'l yoki avtobus
import { LINES, QADAM, CHET, SON, tur, markaz, XIVA, SHOPS } from './dunyo.js';
import { JOM, BEKAT } from './shahar.js';
import { PLACES } from './data.js';
import { $, S, G, P, car, mode, min, max, abs, hypot, PI, clamp, floor, round, once, esc } from './umumiy.js';
import { open } from './ekran.js';
import { egasi, mening, dokonNomi } from './dokonlar.js';
import { dokonim } from './qoida15.js';
import { nishon } from './nuqta.js';
const RANG = { m: '#ddd0a9', s: '#e6cda2', f: '#cdc8b7', F: '#cdc8b7', c: '#c6cfc6', p: '#a9c47c', P: '#a9c47c', k: '#c3d09a', A: '#b7bdc1', V: '#d3c7b0', B: '#e2c48f', K: '#d3c7b0', Y: '#cfc6b4', T: '#d9cfc0', O: '#cfcac2' };
const JR = { oshxona: '#b3541e', kiyim: '#6a3f8f', oziq: '#2f8a57', dori: '#2f8a57', qurilish: '#8a4a1c', uy: '#c8402f', bozor: '#d9541e', ulgurji: '#8a4a1c', dala: '#d9541e', kuryer: '#d9541e', moyka: '#d9541e', dokon: '#0b7285', salon: '#6a3f8f', ayoqsh: '#2f8a57', gaz: '#2f8a57', ayoqsh2: '#2f8a57', ayoqsh3: '#2f8a57', ayoqsh4: '#2f8a57', servis: '#1f4e9a', ehtiyot: '#1f4e9a', moyka2: '#d9541e', moyka3: '#d9541e', vokzal: '#0b3a5e', aeroport: '#0b3a5e', xiva: '#0b7285', xivabozor: '#d9541e' };
const BINO = /^(uy|turar|jam|bin|npc|dokon|xiva|sf|qur):/;
/** Shahar asosi (dunyo birligida). x0..z1 - ko'rinadigan oyna, k - 1 metr necha piksel */
export function asos(c, x0, x1, z0, z1, k) {
  const r = (a, b, w, d, f) => { c.fillStyle = f; c.fillRect(a, b, w, d); }; r(x0, z0, x1 - x0, z1 - z0, '#d9c89c'); if (z1 < -2000 || z0 > 2000) return binolar(c, x0, x1, z0, z1);
  if (x0 < -CHET) { r(XIVA.x + XIVA.r, -6, -CHET - XIVA.x - XIVA.r, 12, '#fff'); r(XIVA.x - XIVA.r, -XIVA.r, XIVA.r * 2, XIVA.r * 2, '#e8d9b4'); r(XIVA.x - XIVA.r, -11, XIVA.r * 2, 22, '#f6ecd8'); c.strokeStyle = '#b58f56'; c.lineWidth = 7; c.strokeRect(XIVA.x - XIVA.r, -XIVA.r, XIVA.r * 2, XIVA.r * 2); }
  const i0 = clamp(floor((x0 + CHET) / QADAM), 0, SON - 1), i1 = clamp(floor((x1 + CHET) / QADAM), 0, SON - 1), j0 = clamp(floor((z0 + CHET) / QADAM), 0, SON - 1), j1 = clamp(floor((z1 + CHET) / QADAM), 0, SON - 1);
  if (x1 > -CHET && x0 < CHET && z1 > -CHET && z0 < CHET) { r(-CHET - 7, -CHET - 7, CHET * 2 + 14, CHET * 2 + 14, '#fff'); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const t = tur(i, j), x = markaz(i), z = markaz(j); r(x - 53, z - 53, 106, 106, RANG[t] || '#d3cfb0'); } if (z1 > 50 && z0 < 70) for (let i = i0; i <= i1; i++) r(markaz(i) - 53, 52, 106, 16, '#4aa9b3'); }
  if (k > .55) binolar(c, x0, x1, z0, z1);
}
function binolar(c, x0, x1, z0, z1) { c.fillStyle = '#a99a80'; G.muhit.olam.oynada(x0, x1, z0, z1, p => { if (BINO.test(p.k)) c.fillRect(p.b[0], p.b[2], p.b[1] - p.b[0], p.b[3] - p.b[2]); }); }

// ---------- yo'l chizig'i: ko'chalar bo'ylab ----------
const yaq = v => LINES.reduce((a, b) => abs(v - b) < abs(v - a) ? b : a);
function shaharYol(p, t) { const f = q => { const a = yaq(q.x), b = yaq(q.z); return abs(q.x - a) < abs(q.z - b) ? [0, a] : [1, b]; }, [ka, a] = f(p), [kb, b] = f(t), r = []; if (ka === kb) { if (a === b) r.push(ka ? [p.x, a] : [a, p.z], ka ? [t.x, a] : [a, t.z]); else { const m = yaq(ka ? (p.x + t.x) / 2 : (p.z + t.z) / 2); r.push(...(ka ? [[p.x, a], [m, a], [m, b], [t.x, b]] : [[a, p.z], [a, m], [b, m], [b, t.z]])); } } else r.push(...(ka ? [[p.x, a], [b, a], [b, t.z]] : [[a, p.z], [a, b], [t.x, b]])); return r; }
export function yol(t) { const W = { x: -CHET, z: 0 }, a = P.x < -CHET - 8, b = t.x < -CHET - 8, r = [[P.x, P.z]]; if (a && b) { if (abs(P.x - t.x) > 60) r.push([P.x, 0], [t.x, 0]); } else if (a) r.push([P.x, 0], ...shaharYol(W, t)); else if (b) r.push(...shaharYol(P, W), [t.x, 0]); else r.push(...shaharYol(P, t)); r.push([t.x, t.z]); return r; }

// ---------- kichik xarita ----------
const M = $('mini'), m = M.getContext('2d'), MW = M.width, MK = 1.12;
const strelka = (c, x, y, k) => { c.save(); c.translate(x, y); c.rotate(PI - P.r); c.scale(k, k); c.fillStyle = '#0b3a5e'; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -18); c.lineTo(13, 14); c.lineTo(0, 7); c.lineTo(-13, 14); c.closePath(); c.stroke(); c.fill(); c.restore(); };
export function kichik() {
  const h = MW / 2 / MK, q = (x, z) => [(x - P.x) * MK + MW / 2, (z - P.z) * MK + MW / 2], t = nishon(), nuq = (o, col, r) => { const [x, y] = q(o.x, o.z), X = clamp(x, 12, MW - 12), Y = clamp(y, 12, MW - 12); m.fillStyle = col; m.strokeStyle = '#12283a'; m.lineWidth = 3; m.beginPath(); m.arc(X, Y, r, 0, 7); m.fill(); m.stroke(); };
  if (mode.sahna) { m.fillStyle = '#d9c89c'; m.fillRect(0, 0, MW, MW); } else { m.save(); m.translate(MW / 2, MW / 2); m.scale(MK, MK); m.translate(-P.x, -P.z); asos(m, P.x - h, P.x + h, P.z - h, P.z + h, MK); if (t && !mode.trip) { m.strokeStyle = '#e0701a'; m.lineWidth = 6; m.lineJoin = 'round'; m.beginPath(); yol(t).forEach(p => m.lineTo(...p)); m.stroke(); } m.restore(); }
  if (mode.trip) { nuq({ x: mode.trip.esd[0], z: mode.trip.esd[1] }, '#8a4a1c', 7); mode.trip.joy.forEach((j, i) => mode.trip.shot.includes(i) || nuq(j, '#ffc93c', 9)); for (const o of G.net.dots()) nuq(o, '#7a3fb0', 6); } else { for (const k in PLACES) { const p = PLACES[k]; if (abs(p.x - P.x) < h && abs(p.z - P.z) < h) nuq(p, JR[k], 7); } for (const o of G.net.dots()) nuq(o, '#7a3fb0', 6); if (!mode.in) nuq(car, '#fff', 7); if (t) nuq(t, '#ffc93c', 10); }
  strelka(m, MW / 2, MW / 2, .9);
}

// ---------- katta xarita ----------
const B = [-2090, 790, -790, 790]; let v = null, sel = null, C, c, raf = 0, iv = 0; const D = () => min(devicePixelRatio || 1, 2), W = () => C.clientWidth, H = () => C.clientHeight, kmin = () => max(W() / 6200, min(W() / 2900, H() / 1600));
const joylar = () => { const L = Object.entries(PLACES).map(([k, p]) => ({ k, name: p.name, x: p.x, z: p.z, col: JR[k] })); BEKAT.forEach((b, i) => L.push({ k: '@' + i, name: 'Bekat: ' + b.n, x: b.x, z: b.z, col: '#2f6f9f', kichik: 1 })); JOM.forEach(j => { if (!/vokzal|aeroport|salon/.test(j.t)) L.push({ k: `~${round(j.x)},${round(j.z + j.f * 20)}`, name: j.n[0] + j.n.slice(1).toLowerCase(), x: j.x, z: j.z + j.f * 12, col: '#56604f', kichik: 1 }); }); for (const h of mening()) if (SHOPS[h.no].x !== PLACES.dokon.x || SHOPS[h.no].z !== PLACES.dokon.z) L.push({ k: '#' + h.no, name: dokonNomi(h.no), x: SHOPS[h.no].x, z: SHOPS[h.no].z, col: JR.dokon }); SHOPS.forEach((s, i) => { if (dokonim(S, i) || abs(s.x - v.x) > W() / 2 / v.k || abs(s.z - v.z) > H() / 2 / v.k || v.k < 1.4) return; const e = egasi(i); L.push({ k: '#' + i, name: e ? dokonNomi(i) : 'Bo‘sh do‘kon', x: s.x, z: s.z, col: e ? '#5b3a86' : '#2f8a57', kichik: 2 }); }); return L; };
const fix = () => { v.k = clamp(v.k, kmin(), 7); const a = W() / 2 / v.k, b = H() / 2 / v.k, L = (q, h, p, r) => h * 2 >= r - p ? (p + r) / 2 : clamp(q, p + h, r - h); v.x = L(v.x, a, B[0], B[1]); v.z = L(v.z, b, B[2], B[3]); }, scr = (x, z) => [(x - v.x) * v.k + W() / 2, (z - v.z) * v.k + H() / 2], paint = () => { raf ||= requestAnimationFrame(chiz); };
function chiz() {
  raf = 0; if (!C?.isConnected) return; const d = D(), w = W(), h = H(); if (C.width !== round(w * d) || C.height !== round(h * d)) { C.width = round(w * d); C.height = round(h * d); } fix(); c.setTransform(d, 0, 0, d, 0, 0); const a = w / 2 / v.k, b = h / 2 / v.k;
  c.save(); c.translate(w / 2, h / 2); c.scale(v.k, v.k); c.translate(-v.x, -v.z); asos(c, v.x - a, v.x + a, v.z - b, v.z + b, v.k); const t = sel || nishon(); if (t && !mode.trip) { c.strokeStyle = '#e0701a'; c.lineWidth = 5 / v.k; c.lineJoin = c.lineCap = 'round'; c.beginPath(); yol(t).forEach(p => c.lineTo(...p)); c.stroke(); } c.restore();
  const rows = [], text = (s, x, y, big, force) => { c.font = `700 ${big ? 15 : 13}px Rubik,Arial`; const tw = c.measureText(s).width + 6; for (const X of [x, x + tw / 2 + 12, x - tw / 2 - 12]) { const Y = X === x ? y - 14 : y + 5, b = [X - tw / 2, Y - 14, X + tw / 2, Y + 5]; if (!force && (b[0] < 0 || b[2] > w || rows.some(r => b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]))) continue; rows.push(b); c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.strokeText(s, X, Y); c.fillStyle = '#12283a'; c.fillText(s, X, Y); return; } };
  const dot = (x, y, r, col, br = '#fff') => { c.fillStyle = col; c.strokeStyle = br; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }, J = joylar().map(p => ({ ...p, s: scr(p.x, p.z) })).filter(p => p.s[0] > -30 && p.s[0] < w + 30 && p.s[1] > -20 && p.s[1] < h + 30);
  for (const p of J) if (p.k !== sel?.k) { if (p.kichik && v.k < .55) continue; dot(...p.s, p.kichik ? 4.5 : 7.5, p.col); rows.push([p.s[0] - 6, p.s[1] - 6, p.s[0] + 6, p.s[1] + 6]); }
  if (sel) { const s = scr(sel.x, sel.z); dot(...s, 11, '#ffc93c', '#12283a'); text(sel.name, ...s, true, true); } for (const p of J) if (p.k !== sel?.k && (!p.kichik || v.k > (p.kichik === 2 ? 2.4 : .8))) text(p.name, ...p.s, !p.kichik && v.k > 1);
  if (!mode.sahna) for (const o of G.net.dots()) { const s = scr(o.x, o.z); dot(...s, 6, '#7a3fb0'); if (v.k > .8) text(o.n, ...s); } if (!mode.in && !mode.trip) dot(...scr(car.x, car.z), 6, '#fff', '#12283a'); strelka(c, ...scr(P.x, P.z), .8);
}
const zoom = (f, px = W() / 2, py = H() / 2) => { const wx = v.x + (px - W() / 2) / v.k, wz = v.z + (py - H() / 2) / v.k; v.k = clamp(v.k * f, kmin(), 7); v.x = wx - (px - W() / 2) / v.k; v.z = wz - (py - H() / 2) / v.k; fix(); paint(); };
function tanla(p, go) { sel = p; const b = $('xb'); b.hidden = !p; if (p) { b.innerHTML = `<b>${esc(p.name)}</b>${p.k[0] === '~' ? '' : `<button data-a="bus" data-k="${p.k}">Avtobus</button>`}<button class="${p.k[0] === '~' ? '' : 'alt'}" data-a="go" data-k="${p.k}">Yo‘l</button>`; } if (go) { v.x = p.x; v.z = p.z; v.k = max(v.k, 1.5); fix(); } paint(); }
function barmoq() {
  const Q = new Map; let mv = 0; const at = e => { const r = C.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  C.onpointerdown = e => { once(() => C.setPointerCapture(e.pointerId)); if (!Q.size) mv = 0; else mv = 99; Q.set(e.pointerId, at(e)); };
  C.onpointermove = e => { const a = Q.get(e.pointerId); if (!a) return; const b = at(e), o = [...Q].find(([i]) => i !== e.pointerId)?.[1]; if (o) { const m0 = [(a[0] + o[0]) / 2, (a[1] + o[1]) / 2], m1 = [(b[0] + o[0]) / 2, (b[1] + o[1]) / 2], f = hypot(b[0] - o[0], b[1] - o[1]) / max(8, hypot(a[0] - o[0], a[1] - o[1])); v.x -= (m1[0] - m0[0]) / v.k; v.z -= (m1[1] - m0[1]) / v.k; zoom(f, ...m1); } else { mv += abs(b[0] - a[0]) + abs(b[1] - a[1]); if (mv > 7) { v.x -= (b[0] - a[0]) / v.k; v.z -= (b[1] - a[1]) / v.k; } } Q.set(e.pointerId, b); fix(); paint(); };
  C.onpointerup = e => { const a = Q.get(e.pointerId); Q.delete(e.pointerId); if (!a || Q.size || mv > 7) return; let b = null, bd = 24; for (const p of joylar()) { if (p.kichik && v.k < .55) continue; const s = scr(p.x, p.z), d = hypot(s[0] - a[0], s[1] - a[1]) + (p.kichik ? 5 : 0); if (d < bd) { bd = d; b = p; } } if (!b) { const x = round(v.x + (a[0] - W() / 2) / v.k), z = round(v.z + (a[1] - H() / 2) / v.k); b = sel?.k?.[0] === '~' && hypot(...scr(sel.x, sel.z).map((q, i) => q - a[i])) < 24 ? null : { k: `~${x},${z}`, name: 'Belgilangan joy', x, z, col: '#ffc93c' }; } tanla(b); }; C.onpointercancel = C.onlostpointercapture = e => Q.delete(e.pointerId);
  C.onwheel = e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015), ...at(e)); };
}
export function katta() {
  open('Xarita', '<div id="xm"><div id="xc"><canvas id="big"></canvas><div id="xz"><button id="xka" aria-label="Kattalashtirish">+</button><button id="xki" aria-label="Kichraytirish">−</button><button id="xme">Men</button></div><div id="xb" hidden></div></div><div id="xl"></div></div>', 'keng');
  C = $('big'); c = C.getContext('2d'); sel = null; v = { x: P.x, z: P.z, k: .5 }; barmoq(); $('xka').onclick = () => zoom(1.6); $('xki').onclick = () => zoom(1 / 1.6); $('xme').onclick = () => { v.x = P.x; v.z = P.z; v.k = max(v.k, 1.5); fix(); paint(); };
  const l = $('xl'); for (const p of joylar().filter(p => !p.kichik)) { const b = document.createElement('button'), i = document.createElement('i'); i.style.background = p.col; b.append(i, p.name); b.onclick = () => tanla(p, true); l.append(b); } chiz(); clearInterval(iv); iv = setInterval(() => C.isConnected && !$('panel').hidden ? paint() : clearInterval(iv), 400);
}
void S;
