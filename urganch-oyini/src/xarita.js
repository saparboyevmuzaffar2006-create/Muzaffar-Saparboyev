// Katta xarita: surish, ikki barmoq bilan kattalashtirish, joyni bosib tanlash.
const { min, max, abs, hypot, PI } = Math, clamp = (v, a, b) => max(a, min(b, v)), HALF = 262;
/** Shahar asosi, dunyo birligida (metr) */
export function asos(c, rects, lines) {
  const r = (x, z, w, d, f) => { c.fillStyle = f; c.fillRect(x - w / 2, z - d / 2, w, d); }; r(0, 0, 530, 530, '#d9c89c'); r(0, 60, 530, 16, '#4aa9b3');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = -180 + i * 120, z = -180 + j * 120; if (j === 2) { r(x, 29.5, 106, 45, '#c9d3a0'); r(x, 90.5, 106, 45, '#c9d3a0'); } else r(x, z, 106, 106, i === 3 && j === 0 ? '#b58f56' : i === 1 && j === 1 ? '#9dbb6c' : '#d3cfb0'); }
  for (const l of lines) { r(l, 0, 14, 494, '#fff'); r(0, l, 494, 14, '#fff'); } for (const [x, z, w, d] of rects) r(x, z, w, d, '#a99a80'); c.fillStyle = '#159aa3'; c.beginPath(); c.arc(-60, 186, 17, 0, 7); c.fill();
}
/** g: main.js dan kerakli narsalar. joylar(): [{k, name, x, z, col, kichik}] */
export function xarita(g) {
  let v = null, sel = null, C, c, raf = 0, iv = 0; const D = () => min(devicePixelRatio || 1, 2), W = () => C.clientWidth, H = () => C.clientHeight, kmin = () => min(W(), H()) / (HALF * 2);
  const fix = () => { v.k = clamp(v.k, kmin(), 9); const a = W() / 2 / v.k, b = H() / 2 / v.k, L = (q, h) => h >= HALF ? 0 : clamp(q, h - HALF, HALF - h); v.x = L(v.x, a); v.z = L(v.z, b); }, scr = (x, z) => [(x - v.x) * v.k + W() / 2, (z - v.z) * v.k + H() / 2];
  const paint = () => { raf ||= requestAnimationFrame(draw); };
  function draw() {
    raf = 0; if (!C?.isConnected) return; const d = D(), w = W(), h = H(); if (C.width !== round(w * d) || C.height !== round(h * d)) { C.width = round(w * d); C.height = round(h * d); } fix(); c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#d9c89c'; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h / 2); c.scale(v.k, v.k); c.translate(-v.x, -v.z); asos(c, g.rects, g.lines); const t = sel || g.target(); if (t) { c.strokeStyle = '#e0701a'; c.lineWidth = 5 / v.k; c.lineJoin = c.lineCap = 'round'; c.beginPath(); g.route(t).forEach(p => c.lineTo(...p)); c.stroke(); } c.restore();
    const rows = [], text = (s, x, y, big, force) => { c.font = `700 ${big ? 15 : 13}px Rubik,Arial`; const tw = c.measureText(s).width + 6; for (const X of [x, x + tw / 2 + 12, x - tw / 2 - 12]) { const Y = X === x ? y - 14 : y + 5, b = [X - tw / 2, Y - 14, X + tw / 2, Y + 5]; if (!force && (b[0] < 0 || b[2] > w || rows.some(r => b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]))) continue; rows.push(b); c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.strokeText(s, X, Y); c.fillStyle = '#12283a'; c.fillText(s, X, Y); return; } };
    const dot = (x, y, r, col, br = '#fff') => { c.fillStyle = col; c.strokeStyle = br; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }, J = g.joylar().map(p => ({ ...p, s: scr(p.x, p.z) }));
    for (const p of J) if (p.k !== sel?.k) { if (p.kichik && v.k < 1.1) { c.fillStyle = p.col; c.fillRect(p.s[0] - 2, p.s[1] - 2, 4, 4); } else dot(...p.s, p.kichik ? 5 : 8, p.col); rows.push([p.s[0] - 6, p.s[1] - 6, p.s[0] + 6, p.s[1] + 6]); }
    if (sel) { const s = scr(sel.x, sel.z); dot(...s, 11, '#ffc93c', '#12283a'); text(sel.name, ...s, true, true); } for (const p of J) if (p.k !== sel?.k && (!p.kichik || v.k > 2.6)) text(p.name, ...p.s, !p.kichik && v.k > 1.4);
    for (const o of g.dots()) { const s = scr(o.x, o.z); dot(...s, 6, '#7a3fb0'); if (v.k > 1.4) text(o.n, ...s); } if (g.car()) dot(...scr(g.car().x, g.car().z), 6, '#fff', '#12283a');
    const [x, y] = scr(g.P.x, g.P.z); c.save(); c.translate(x, y); c.rotate(PI - g.P.r); c.scale(.8, .8); c.fillStyle = '#0b3a5e'; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -18); c.lineTo(13, 14); c.lineTo(0, 7); c.lineTo(-13, 14); c.closePath(); c.stroke(); c.fill(); c.restore();
  }
  const round = Math.round, zoom = (f, px = W() / 2, py = H() / 2) => { const wx = v.x + (px - W() / 2) / v.k, wz = v.z + (py - H() / 2) / v.k; v.k = clamp(v.k * f, kmin(), 9); v.x = wx - (px - W() / 2) / v.k; v.z = wz - (py - H() / 2) / v.k; fix(); paint(); };
  function tanla(p, go) { sel = p; const b = g.$('xb'); b.hidden = !p; if (p) { b.innerHTML = `<b></b><button data-a="bus" data-k="${p.k}">Avtobus</button><button class="alt" data-a="go" data-k="${p.k}">Yo‘l</button>`; b.firstChild.textContent = p.name; } if (go) { v.x = p.x; v.z = p.z; v.k = max(v.k, 2.4); fix(); } paint(); }
  function gestures() {
    const P = new Map; let mv = 0; const at = e => { const r = C.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    C.onpointerdown = e => { once(() => C.setPointerCapture(e.pointerId)); if (!P.size) mv = 0; else mv = 99; P.set(e.pointerId, at(e)); };
    C.onpointermove = e => { const a = P.get(e.pointerId); if (!a) return; const b = at(e), o = [...P].find(([i]) => i !== e.pointerId)?.[1]; if (o) { const m0 = [(a[0] + o[0]) / 2, (a[1] + o[1]) / 2], m1 = [(b[0] + o[0]) / 2, (b[1] + o[1]) / 2], f = hypot(b[0] - o[0], b[1] - o[1]) / max(8, hypot(a[0] - o[0], a[1] - o[1])); v.x -= (m1[0] - m0[0]) / v.k; v.z -= (m1[1] - m0[1]) / v.k; zoom(f, ...m1); } else { mv += abs(b[0] - a[0]) + abs(b[1] - a[1]); if (mv > 7) { v.x -= (b[0] - a[0]) / v.k; v.z -= (b[1] - a[1]) / v.k; } } P.set(e.pointerId, b); fix(); paint(); };
    C.onpointerup = e => { const a = P.get(e.pointerId); P.delete(e.pointerId); if (!a || P.size || mv > 7) return; let b = null, bd = 26; for (const p of g.joylar()) { const s = scr(p.x, p.z), d = hypot(s[0] - a[0], s[1] - a[1]) + (p.kichik ? 5 : 0); if (d < bd) { bd = d; b = p; } } tanla(b); }; C.onpointercancel = C.onlostpointercapture = e => P.delete(e.pointerId);
    C.onwheel = e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015), ...at(e)); };
  }
  const once = f => { try { f(); } catch { } };
  return () => {
    g.open('Xarita', '<div id="xm"><div id="xc"><canvas id="big"></canvas><div id="xz"><button id="xka" aria-label="Kattalashtirish">+</button><button id="xki" aria-label="Kichraytirish">−</button><button id="xme">Men</button></div><div id="xb" hidden></div></div><div id="xl"></div></div>'); g.$('panel').classList.add('keng');
    C = g.$('big'); c = C.getContext('2d'); sel = null; v = { x: g.P.x, z: g.P.z, k: kmin() * 1.9 }; gestures(); g.$('xka').onclick = () => zoom(1.6); g.$('xki').onclick = () => zoom(1 / 1.6); g.$('xme').onclick = () => { v.x = g.P.x; v.z = g.P.z; v.k = max(v.k, 2.4); fix(); paint(); };
    const J = g.joylar().filter(p => !p.kichik), l = g.$('xl'); for (const p of J) { const b = document.createElement('button'), i = document.createElement('i'); i.style.background = p.col; b.append(i, p.name); b.onclick = () => tanla(p, true); l.append(b); } draw(); clearInterval(iv); iv = setInterval(() => C.isConnected && !g.$('panel').hidden ? paint() : clearInterval(iv), 400);
  };
}
