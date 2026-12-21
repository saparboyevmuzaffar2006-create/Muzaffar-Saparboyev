// Shahar harakati: mashinalar chiziq bo'ylab yuradi, svetofor va oldidagiga qaraydi. Piyodalar yo'lakda.
import * as T from '../vendor/three.module.min.js';
import { Batch } from './geo.js';
import { carParts } from './cars.js';
import { LANE } from './data.js';
import { edges, blocks, signal } from './world.js';
const COL = [0xf2f1ec, 0xd9dcdd, 0x9ea6aa, 0x2d3338, 0x7c1f2b, 0x2d5677, 0x4f6b4a, 0xc9b48c], o = new T.Object3D(), c = new T.Color(), rnd = n => Math.random() * n | 0;

export class Traffic {
  constructor(scene, n = 40) {
    this.cars = []; this.kinds = ['hatch', 'sedan', 'van', 'sport'].map((st, k) => { const p = carParts(st, true), cnt = Math.ceil(n / 4), mk = (g, m, s) => { const i = new T.InstancedMesh(g, m, cnt); i.castShadow = s; i.frustumCulled = false; scene.add(i); return i; };
      const paint = mk(p.paint, new T.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x444444 }), true); for (let i = 0; i < cnt; i++) { paint.setColorAt(i, c.set(COL[rnd(COL.length)])); this.cars.push({ kind: k, i, L: p.s.L, x: 0, z: 0, h: 0, v: 0, stun: 0, wait: 0, max: 9 + Math.random() * 5 }); }
      return [paint, mk(p.det, new T.MeshPhongMaterial({ vertexColors: true, shininess: 90 })), mk(p.lit, new T.MeshBasicMaterial({ vertexColors: true })), mk(p.tail, new T.MeshBasicMaterial({ color: 0xc21d22 }))]; });
    for (const q of this.cars) this.spawn(q, 0, 0, 30);
    const body = new Batch().add(new T.CapsuleGeometry(.24, .5, 3, 8), 0xffffff, 0, 1.12, 0), skin = new Batch().add(new T.SphereGeometry(.17, 10, 8), 0xd8a27c, 0, 1.78, 0).add(new T.SphereGeometry(.18, 10, 6, 0, 6.3, 0, 1.5), 0x2a1f1a, 0, 1.82, -.02), leg = new Batch().box(.15, .8, .17, 0x2e3440, 0, -.38, 0);
    const m = new T.MeshLambertMaterial({ vertexColors: true }), N = 60, im = (g, k) => { const i = new T.InstancedMesh(g, m, k); i.castShadow = true; i.frustumCulled = false; scene.add(i); return i; };
    this.pb = im(body.build(), N); this.ps = im(skin.build(), N); this.pl = im(leg.build(), N * 2); this.peds = [];
    for (let i = 0; i < N; i++) { const b = blocks[rnd(blocks.length)], w = b.x1 - b.x0 - 7.6, d = b.z1 - b.z0 - 7.6; this.peds.push({ b, w, d, s: Math.random() * 2 * (w + d), v: (Math.random() < .5 ? -1 : 1) * (1 + Math.random() * .6), off: 0 }); this.pb.setColorAt(i, c.setHSL(Math.random(), .45, .5)); }
  }
  spawn(q, px, pz, min) {
    for (let k = 0; k < 60; k++) { const e = edges[rnd(edges.length)], f = Math.random() < .5, s = 14 + Math.random() * (e.len - 44); this.set(q, f ? e.a : e.b, f ? e.b : e.a, s); this.place(q); if (Math.hypot(q.x - px, q.z - pz) > min && !this.cars.some(o => o !== q && Math.hypot(o.x - q.x, o.z - q.z) < 12)) break; }
    q.v = 5; q.wait = 0; q.stun = 0;
  }
  set(q, a, b, s) { const L = Math.hypot(b.x - a.x, b.z - a.z); q.a = a; q.b = b; q.dx = (b.x - a.x) / L; q.dz = (b.z - a.z) / L; q.len = L; q.s = s; q.turn = null; }
  place(q) {
    if (q.turn) { const [p0, p1, p2] = q.turn.p, t = Math.min(1, q.s / q.turn.L), u = 1 - t; q.x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0]; q.z = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]; q.h = Math.atan2(u * (p1[0] - p0[0]) + t * (p2[0] - p1[0]), u * (p1[1] - p0[1]) + t * (p2[1] - p1[1])); }
    else { q.x = q.a.x + q.dx * q.s - q.dz * LANE; q.z = q.a.z + q.dz * q.s + q.dx * LANE; q.h = Math.atan2(q.dx, q.dz); }
  }
  update(dt, time, P, honk) {
    for (const q of this.cars) {
      const far = Math.hypot(q.x - P.x, q.z - P.z); if (q.stun > 0) { q.stun -= dt; q.v = 0; if (far > 90) this.spawn(q, P.x, P.z, 120); continue; }
      let want = q.turn ? 6.5 : q.max; const fx = Math.sin(q.h), fz = Math.cos(q.h);
      if (!q.turn) { const rest = q.len - 13.6 - q.L / 2 - q.s; if (rest < 24) want = Math.min(want, 5 + rest * .35); if (q.b.light && rest > -1.2 && signal(q.b, Math.abs(q.dz) > .5 ? 'z' : 'x', time)) want = Math.min(want, Math.max(0, rest * .6)); }
      let held = false;
      const look = (x, z, w, player) => { const dx = x - q.x, dz = z - q.z, f = dx * fx + dz * fz; if (f < .5 || f > 17) return; if (Math.abs(dx * -fz + dz * fx) > w) return; const g = f - 6.2; if (g < 8) { want = Math.min(want, Math.max(0, g * 1.1)); if (g < 1) held = player ? 'p' : 'c'; } };
      if (q.pass > 0) q.pass -= dt; else for (const k of this.cars) if (k !== q) look(k.x, k.z, 1.9);
      look(P.x, P.z, 2, true);
      if (held && q.v < .4) { q.wait += dt; if (held === 'p' && q.wait > 2.5 && !q.beep) { q.beep = 1; honk(far); } if (q.wait > 9 && held === 'c') { q.pass = 2.5; q.wait = 0; } if (q.wait > 14 && far > 110) this.spawn(q, P.x, P.z, 120); } else { q.wait = 0; q.beep = 0; }
      q.v += Math.max(-11 * dt, Math.min(3.4 * dt, want - q.v)); if (q.v < .03 && want < .05) q.v = 0; q.s += q.v * dt;
      if (q.turn) { if (q.s >= q.turn.L) this.set(q, q.b, q.turn.to, 9 + q.s - q.turn.L); }
      else if (q.s >= q.len - 10) {
        const o2 = q.b.out.filter(k => k.to !== q.a), n = o2[rnd(o2.length)].to, L = Math.hypot(n.x - q.b.x, n.z - q.b.z), ex = (n.x - q.b.x) / L, ez = (n.z - q.b.z) / L, B = q.b;
        const p0 = [B.x - q.dx * 10 - q.dz * LANE, B.z - q.dz * 10 + q.dx * LANE], p2 = [B.x + ex * 9 - ez * LANE, B.z + ez * 9 + ex * LANE], str = Math.abs(ex - q.dx) + Math.abs(ez - q.dz) < .1;
        const p1 = str ? [(p0[0] + p2[0]) / 2, (p0[1] + p2[1]) / 2] : [B.x - (q.dz + ez) * LANE, B.z + (q.dx + ex) * LANE], ch = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]); q.turn = { p: [p0, p1, p2], L: str ? ch : ch * 1.1, to: n }; q.s = 0;
      }
      this.place(q);
    }
    for (const q of this.cars) { o.position.set(q.x, .02, q.z); o.rotation.set(0, q.h, 0); o.updateMatrix(); for (const m of this.kinds[q.kind]) m.setMatrixAt(q.i, o.matrix); }
    for (const k of this.kinds) for (const m of k) m.instanceMatrix.needsUpdate = true;
    this.peds.forEach((p, i) => {
      const L = 2 * (p.w + p.d); p.s = (p.s + p.v * dt + L) % L; let s = p.s, x, z, h, nx = 0, nz = 0; const x0 = p.b.x0 + 3.8, z0 = p.b.z0 + 3.8;
      if (s < p.w) { x = x0 + s; z = z0; h = Math.PI / 2; nz = 1; } else if ((s -= p.w) < p.d) { x = x0 + p.w; z = z0 + s; h = 0; nx = -1; } else if ((s -= p.d) < p.w) { x = x0 + p.w - s; z = z0 + p.d; h = -Math.PI / 2; nz = -1; } else { s -= p.w; x = x0; z = z0 + p.d - s; h = Math.PI; nx = 1; }
      const nr = Math.hypot(P.x - x, P.z - z) < 7; p.off += ((nr ? 4.5 : 0) - p.off) * Math.min(1, dt * (nr ? 5 : 1)); x += nx * p.off; z += nz * p.off; p.x = x; p.z = z; const a = time * 6 * Math.abs(p.v) + i;
      o.position.set(x, .3 + Math.abs(Math.sin(a)) * .04, z); o.rotation.set(0, h + (p.v < 0 ? Math.PI : 0), 0); o.updateMatrix(); this.pb.setMatrixAt(i, o.matrix); this.ps.setMatrixAt(i, o.matrix);
      const H = o.rotation.y; for (const k of [-1, 1]) { o.position.set(x + Math.cos(H) * k * .11, 1.1, z - Math.sin(H) * k * .11); o.rotation.set(Math.sin(a) * .5 * k, H, 0, 'YXZ'); o.updateMatrix(); this.pl.setMatrixAt(i * 2 + (k + 1) / 2, o.matrix); }
    });
    this.pb.instanceMatrix.needsUpdate = this.ps.instanceMatrix.needsUpdate = this.pl.instanceMatrix.needsUpdate = true;
  }
}
