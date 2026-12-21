// Avtopilot haqiqiy boshqaruv bilan (gaz, tormoz, rul) bir necha safarni bajaradi va transport oqimini o'lchaydi
import { createRequire } from 'node:module'; import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await serve(8124), b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 420, height: 200 } }); p.setDefaultTimeout(90000);
const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8124/'); await p.waitForFunction(() => window.chorraha);
await p.evaluate(() => { document.getElementById('play').click(); }); await p.waitForTimeout(1500); await p.evaluate(() => document.getElementById('hOk').click());
const res = await p.evaluate(async () => {
  const c = chorraha, { P, S, inp, traffic } = c, $ = i => document.getElementById(i), log = []; const { signal, nodes } = await import('./js/world.js'); let T = 0, moving = 0, n = 0, overlap = 0, off = 0, t0 = performance.now();
  for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 300 && $('offers').hidden; k++) c.tick(1); document.querySelector('#oList button').click(); const m0 = S.money, start = T; let hp = S.hp;
    while (T - start < 300 && $('done').hidden && c.mode === 'drive') {
      c.tick(1); T += .033; const pts = c.path?.pts; if (!pts) continue; let left = 7 + P.v * .55, tx, tz, turn = 1e9, acc = 0, total = 0; for (let k = 0; k + 1 < pts.length; k++) total += Math.hypot(pts[k + 1].x - pts[k].x, pts[k + 1].z - pts[k].z);
      const base = { x: P.x, z: P.z }; for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], q = pts[k + 1], L = Math.hypot(q.x - a.x, q.z - a.z); if (L < .5) continue; const dx = (q.x - a.x) / L, dz = (q.z - a.z) / L, s0 = k ? 0 : Math.max(0, (P.x - a.x) * dx + (P.z - a.z) * dz), end = k + 2 >= pts.length; if (k + 2 < pts.length) turn = Math.min(turn, acc + L - s0); if (tx === undefined && (left <= L - s0 || end)) { const s = Math.min(L, left + s0), lane = end && L - s0 < 25 ? 4.6 : 3.7; tx = a.x + dx * s - dz * lane; tz = a.z + dz * s + dx * lane; } left -= L - s0; acc += L - s0; }
      const g = c.job.stage ? c.job.b : c.job.a; if (tx === undefined) { tx = g.x; tz = g.z; } const dg = Math.hypot(P.x - g.x, P.z - g.z), fx = Math.sin(P.h), fz = Math.cos(P.h), dx = tx - P.x, dz = tz - P.z; let want = Math.min(15, 5 + Math.max(0, turn - 12) * .5); if (dg < 45) want = Math.min(want, dg < 4 ? 0 : 2 + dg * .25);
      for (const q of nodes) if (q.light) { const ax = Math.abs(fx) > Math.abs(fz) ? 'x' : 'z', f = (q.x - P.x) * fx + (q.z - P.z) * fz, l = Math.abs((q.x - P.x) * -fz + (q.z - P.z) * fx); if (l < 8 && f > 11 && f < 38 && signal(q, ax, c.time)) want = Math.min(want, Math.max(0, (f - 13.5) * .55)); }
      for (const q of traffic.cars) { const f = (q.x - P.x) * fx + (q.z - P.z) * fz, l = Math.abs((q.x - P.x) * -fz + (q.z - P.z) * fx); if (f > 0 && f < 22 && l < 2) want = Math.min(want, Math.max(0, (f - 7) * .8)); }
      const ang = Math.atan2(dx * -fz + dz * fx, dx * fx + dz * fz); inp.w = Math.max(-1, Math.min(1, ang * 2.2)); inp.g = P.v < want - .3 ? 1 : 0; inp.b = P.v > want + .6 ? 1 : 0;
      if (++n % 30 === 0) { const cs = traffic.cars; moving += cs.filter(q => q.v > .5).length / cs.length; off++; for (let i = 0; i < cs.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(cs[i].x - cs[j].x, cs[i].z - cs[j].z) < 2.2) overlap++; }
    }
    inp.g = inp.b = inp.w = 0; log.push({ ok: !$('done').hidden, sec: Math.round(T - start), earned: S.money - m0, damage: +(hp - S.hp).toFixed(1) }); if ($('done').hidden) { log.push({ mode: c.mode, stage: c.job?.stage, x: P.x, z: P.z, h: P.h, goal: c.job && c.job[c.job.stage ? 'b' : 'a'].name }); break; } $('dOk').click();
  }
  return { log, trafficMoving: +(moving / off).toFixed(2), overlapsPerSample: +(overlap / off).toFixed(2), msPerTick: +((performance.now() - t0) / n).toFixed(2), rating: S.stars / S.rated, fuel: +S.fuel.toFixed(2) };
});
console.log(JSON.stringify(res, null, 1), 'xatolar:', errs); await b.close(); srv.close(); process.exit(errs.length || res.log.some(l => !l.ok) ? 1 : 0);
