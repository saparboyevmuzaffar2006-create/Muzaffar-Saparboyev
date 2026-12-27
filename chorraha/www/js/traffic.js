// Shahar harakati: mashinalar, avtobuslar va YPX patruli. Svetofor, masofa, tirbandlik va ob-havoga qaraydi.
import * as T from '../vendor/three.module.min.js';
import { carParts, policeParts } from './cars.js';
import { canvasTex } from './geo.js';
import { LANE } from './data.js';
import { edges, signal, project, route, places } from './world.js';
import { turn, clamp } from './human.js';
const COL = [0xf2f1ec, 0xd9dcdd, 0x9ea6aa, 0x2d3338, 0x7c1f2b, 0x2d5677, 0x4f6b4a, 0xc9b48c], BUS = [0x2f8f6b, 0x2d6fa8, 0x2f8f6b], o = new T.Object3D(), c = new T.Color(), rnd = n => Math.random() * n | 0, hide = new T.Matrix4().makeScale(0, 0, 0);
const KINDS = [['hatch', 11], ['sedan', 13], ['van', 10], ['sport', 8], ['bus', 4], ['police', 3]];
export class Traffic {
  constructor(scene) {
    this.cars = []; const mk = (g, m, n, s) => { const i = new T.InstancedMesh(g, m, n); i.castShadow = s; i.frustumCulled = false; scene.add(i); return i; };
    this.kinds = KINDS.map(([st, n], k) => {
      const p = carParts(st === 'police' ? 'sedan' : st, true), ph = new T.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x444444 }), dt = new T.MeshPhongMaterial({ vertexColors: true, shininess: 90 }), paint = mk(p.paint, ph, n, true);
      for (let i = 0; i < n; i++) { paint.setColorAt(i, c.set(st === 'bus' ? BUS[i % 3] : st === 'police' ? 0xf6f7f5 : COL[rnd(COL.length)])); this.cars.push({ st, k, i, L: p.s.L, x: 0, z: 0, h: 0, v: 0, stun: 0, wait: 0, stop: 0, max: st === 'bus' ? 9.5 : 9.5 + Math.random() * 5 }); }
      const m = [paint, mk(p.det, dt, n), mk(p.lit, new T.MeshBasicMaterial({ vertexColors: true }), n), mk(p.tail, new T.MeshBasicMaterial({ color: 0xc21d22 }), n)]; if (st === 'police') { const q = policeParts(); this.la = new T.MeshBasicMaterial({ vertexColors: true }); this.lb = new T.MeshBasicMaterial({ vertexColors: true }); m.push(mk(q.det, dt, n), mk(q.a, this.la, n), mk(q.b, this.lb, n)); } return m;
    });
    this.pool = mk(new T.PlaneGeometry(6, 15).rotateX(-Math.PI / 2).translate(0, .05, 9.5), new T.MeshBasicMaterial({ color: 0xffedc8, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: canvasTex(64, 64, g => { const q = g.createRadialGradient(32, 40, 0, 32, 34, 32); q.addColorStop(0, '#fff'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }, false) }), this.cars.length); this.pool.renderOrder = 1;
    this.patrols = this.cars.filter(q => q.st === 'police'); this.active = 40; for (const q of this.cars) this.spawn(q, 1e4, 1e4, 0);
  }
  spawn(q, px, pz, min) { for (let k = 0; k < 60; k++) { const e = edges[rnd(edges.length)], f = Math.random() < .5, s = 16 + Math.random() * (e.len - 48); this.set(q, f ? e.a : e.b, f ? e.b : e.a, s); this.place(q); if (Math.hypot(q.x - px, q.z - pz) > min && !this.cars.some(o => o !== q && Math.hypot(o.x - q.x, o.z - q.z) < 9 + (q.L + o.L) / 3)) break; } q.v = 5; q.wait = q.stun = q.stop = 0; q.chase = null; }
  set(q, a, b, s) { const L = Math.hypot(b.x - a.x, b.z - a.z); q.a = a; q.b = b; q.dx = (b.x - a.x) / L; q.dz = (b.z - a.z) / L; q.len = L; q.s = s; q.turn = null; q.halt = null; q.lat = 0; if (q.st === 'bus') { const p = places.find(p => { if (!p.ride) return false; const t = (p.x - a.x) * q.dx + (p.z - a.z) * q.dz, l = (p.x - a.x) * -q.dz + (p.z - a.z) * q.dx; return t > 24 && t < L - 24 && l > 2 && l < 8; }); if (p) q.halt = (p.x - a.x) * q.dx + (p.z - a.z) * q.dz; } }
  clear(P, r = 16) { for (const q of this.cars) if (!q.off && !q.chase && Math.hypot(q.x - P.x, q.z - P.z) < r + q.L / 2) this.spawn(q, P.x, P.z, 60); }
  place(q) {
    if (q.turn) { const [p0, p1, p2] = q.turn.p, t = Math.min(1, q.s / q.turn.L), u = 1 - t; q.x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0]; q.z = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]; q.h = Math.atan2(u * (p1[0] - p0[0]) + t * (p2[0] - p1[0]), u * (p1[1] - p0[1]) + t * (p2[1] - p1[1])); }
    else { const w = LANE - (q.lat || 0); q.x = q.a.x + q.dx * q.s - q.dz * w; q.z = q.a.z + q.dz * q.s + q.dx * w; q.h = Math.atan2(q.dx, q.dz); }
  }
  join(q) { const p = project(q.x, q.z), f = p.e.dx * Math.sin(q.h) + p.e.dz * Math.cos(q.h) > 0; q.chase = null; this.set(q, f ? p.e.a : p.e.b, f ? p.e.b : p.e.a, clamp(f ? p.t : p.e.len - p.t, 10, p.e.len - 12)); }
  pursue(q, dt, P) { // patrul: yo'l bo'ylab quvib yetadi, orqada to'xtaydi
    const d = Math.hypot(P.x - q.x, P.z - q.z); if ((q.rt = (q.rt || 0) - dt) <= 0) { q.rt = .35; q.path = route(q.x, q.z, P.x, P.z); } const pts = q.path.pts, len = q.path.len; let tx = P.x - Math.sin(P.h) * 7, tz = P.z - Math.cos(P.h) * 7;
    if (d > 16) { let left = 8 + q.v * .35; for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], L = Math.hypot(b.x - a.x, b.z - a.z); if (L < .5) continue; const dx = (b.x - a.x) / L, dz = (b.z - a.z) / L, s = k ? 0 : clamp((q.x - a.x) * dx + (q.z - a.z) * dz, 0, L); if (left <= L - s) { tx = a.x + dx * (s + left) - dz * 2.6; tz = a.z + dz * (s + left) + dx * 2.6; break; } left -= L - s; } }
    const dt2 = Math.hypot(tx - q.x, tz - q.z), ang = Math.atan2(tx - q.x, tz - q.z); if (dt2 > .8 && q.v > .2) q.h = turn(q.h, ang, Math.min(1, dt * 4.2)); const off = Math.abs(Math.sin((ang - q.h) / 2)); const want = d < 9 ? 0 : Math.min(27, 2 + (d - 8) * .85) * (1 - off * .75); q.v += clamp(want - q.v, -13 * dt, 7.5 * dt); if (q.v < .1 && want < .1) q.v = 0; q.x += Math.sin(q.h) * q.v * dt; q.z += Math.cos(q.h) * q.v * dt; q.near = d < 13 && q.v < 1; q.dist = len;
  }
  update(dt, time, P, W, hour, honk, foot) {
    // tirbandlik: ertalab va kechqurun ko'p, kechasi kam
    const rush = Math.max(1 - Math.abs(hour - 8.5) / 1.8, 1 - Math.abs(hour - 18) / 2.2, 0), day = hour > 6 && hour < 22; this.rush = rush; this.active = Math.round(day ? 31 + rush * 18 : 20); const slow = (1 - .22 * W.wx.rain - .35 * W.wx.white - .3 * W.wx.fog) * (1 - rush * .12); let idx = 0; const park = this.patrols.filter(q => q.hold && !q.off); if (Math.abs(P.v) < 1) park.push(P);
    for (const q of this.cars) {
      const far = Math.hypot(q.x - P.x, q.z - P.z), special = q.st === 'police' || q.st === 'bus'; if (!special) { const on = idx++ < this.active - 7; if (!on && !q.off && far > 120) q.off = true; if (on && q.off) { q.off = false; this.spawn(q, P.x, P.z, 110); } } if (q.off) { q.x = 1e5; continue; } if (q.chase) { this.pursue(q, dt, P); continue; } if (q.hold) { q.v = 0; continue; }
      if (q.stun > 0) { q.stun -= dt; q.v = 0; if (far > 90) this.spawn(q, P.x, P.z, 120); continue; } if (q.stop > 0) { q.stop -= dt; q.v = 0; continue; }
      if (q.back > 0) { q.back -= dt; const bx = q.x - Math.sin(q.h) * (q.L / 2 + 2.4), bz = q.z - Math.cos(q.h) * (q.L / 2 + 2.4); if (q.s < .3 || this.cars.some(k => k !== q && !k.off && Math.hypot(k.x - bx, k.z - bz) < 2.6) || Math.hypot(P.x - bx, P.z - bz) < 2.6) q.back = 0; else { q.v = 0; q.s -= 1.5 * dt; this.place(q); } continue; }
      let want = (q.turn ? q.st === 'bus' ? 4.6 : 6.5 : q.max) * slow; const fx = Math.sin(q.h), fz = Math.cos(q.h), hl = q.L / 2;
      if (!q.turn) { const rest = q.len - 13.6 - hl - q.s; if (rest < 24) want = Math.min(want, 5 + rest * .35); if (q.b.light && rest > -1.2 && signal(q.b, Math.abs(q.dz) > .5 ? 'z' : 'x', time)) want = Math.min(want, Math.max(0, rest * .6)); if (q.halt) { const r = q.halt - q.s; if (r < .4) { q.halt = null; q.stop = 5; } else if (r < 22) want = Math.min(want, .6 + r * .5); } }
      // yo'l chetida turgan mashinani aylanib o'tish
      let go = 0; if (!q.turn) for (const k of park) { if (k === q) continue; const dx = k.x - q.x, dz = k.z - q.z, f = dx * q.dx + dz * q.dz, l = (k.x - q.a.x) * -q.dz + (k.z - q.a.z) * q.dx; if (l > 4.4 && l < 8.5 && f > -hl - 5 && f < 24 + hl) go = q.st === 'bus' ? 1.95 : 1.6; } q.lat += clamp(go - q.lat, -dt * 1.3, dt * Math.min(1.7, .5 + q.v * .4)); if (go) want = Math.min(want, 5.5); const late = go && q.lat > go * .55;
      let held = false; const look = (x, z, w, L2, who) => { const dx = x - q.x, dz = z - q.z; if (Math.abs(dx) + Math.abs(dz) > 34) return; const f = dx * fx + dz * fz; if (f < .5 || f > 14 + hl + L2) return; if (Math.abs(dx * -fz + dz * fx) > w) return; const g = f - hl - L2 - 1.7; if (g < 9) { want = Math.min(want, Math.max(0, g * 1.1)); if (g < 1) held = who; } };
      if (q.pass > 0) q.pass -= dt; else for (const k of this.cars) if (k !== q && !k.off) look(k.x, k.z, 1.95, k.L / 2 * (Math.abs(Math.cos(k.h - q.h)) * .8 + .2), 'c'); if (!late) look(P.x, P.z, 2, 2.1, 'p'); if (foot) look(foot.x, foot.z, late ? 1.35 : 1.7, .6, 'p');
      if (held && q.v < .4) { q.wait += dt; if (held === 'p' && q.wait > 2.5 && !q.beep) { q.beep = 1; honk(far); } if (q.wait > 9 && held === 'c') { q.pass = 2.5; q.wait = 0; } if (q.wait > 5 && q.turn && held === 'p' && Math.abs(P.v) < .5) { q.back = 3; q.wait = -2; } if (q.wait > 14 && far > 110) this.spawn(q, P.x, P.z, 120); } else { q.wait = 0; q.beep = 0; }
      q.v += clamp(want - q.v, -11 * dt, (q.st === 'bus' ? 1.9 : 3.2) * dt); if (q.v < .03 && want < .05) q.v = 0; q.s += q.v * dt;
      if (q.turn) { if (q.s >= q.turn.L) this.set(q, q.b, q.turn.to, 9 + q.s - q.turn.L); }
      else if (q.s >= q.len - 10) {
        const o2 = q.b.out.filter(k => k.to !== q.a), n = o2[rnd(o2.length)].to, L = Math.hypot(n.x - q.b.x, n.z - q.b.z), ex = (n.x - q.b.x) / L, ez = (n.z - q.b.z) / L, B = q.b;
        const p0 = [B.x - q.dx * 10 - q.dz * LANE, B.z - q.dz * 10 + q.dx * LANE], p2 = [B.x + ex * 9 - ez * LANE, B.z + ez * 9 + ex * LANE], str = Math.abs(ex - q.dx) + Math.abs(ez - q.dz) < .1, p1 = str ? [(p0[0] + p2[0]) / 2, (p0[1] + p2[1]) / 2] : [B.x - (q.dz + ez) * LANE, B.z + (q.dx + ex) * LANE], ch = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]); q.turn = { p: [p0, p1, p2], L: str ? ch : ch * 1.1, to: n }; q.s = 0;
      }
      this.place(q);
    }
    this.cars.forEach((q, i) => { o.position.set(q.x, .02, q.z); o.rotation.set(0, q.h, 0); o.updateMatrix(); for (const m of this.kinds[q.k]) m.setMatrixAt(q.i, q.off ? hide : o.matrix); o.position.addScaledVector(o.up, 0); this.pool.setMatrixAt(i, q.off ? hide : o.matrix); }); this.pool.material.opacity = W.night * .5; this.pool.instanceMatrix.needsUpdate = true;
    const hot = this.patrols.some(q => q.chase || q.hold), f = hot && time * 5 % 2 < 1; this.la.color.setScalar(hot ? f ? 1.6 : .25 : .5); this.lb.color.setScalar(hot ? f ? .25 : 1.6 : .5); for (const k of this.kinds) for (const m of k) m.instanceMatrix.needsUpdate = true;
  }
}
