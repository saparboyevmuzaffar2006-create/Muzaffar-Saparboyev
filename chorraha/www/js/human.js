// Odamlar: bitta tizim o'yinchi, yo'lovchi, inspektor va piyodalarni chizadi.
// Yurish teskari kinematika bilan: tayanch oyoq yerga nisbatan siljimaydi, tizza va tovon tabiiy bukiladi.
import * as T from '../vendor/three.module.min.js';
import { Batch } from './geo.js';
const TH = .45, SH = .44, HIP = .915, M = () => new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), L = M(), C = new T.Color();
const mul = (out, par, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { L.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz)); return out.multiplyMatrices(par, L); };
const lathe = (pts, sx = 1, sz = 1, n = 12) => new T.LatheGeometry(pts.map(([y, r]) => new T.Vector2(r, y)), n).scale(sx, 1, sz), W3 = 0xffffff;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
export const turn = (a, b, k) => { let d = (b - a) % 6.28319; if (d > Math.PI) d -= 6.28319; if (d < -Math.PI) d += 6.28319; return a + d * k; };

function geos() {
  const g = {}, one = (geo, x = 0, y = 0, z = 0, rx = 0) => new Batch().add(geo, W3, x, y, z, 0, rx);
  g.torso = one(lathe([[-.04, .128], [.05, .133], [.16, .142], [.3, .166], [.4, .166], [.46, .135], [.5, .075], [.52, .05]], 1.18, .74, 16)).build();
  g.pelvis = one(lathe([[-.13, .06], [-.1, .13], [-.02, .152], [.05, .142], [.08, .128]], 1.12, .8, 14)).build();
  g.uarm = one(lathe([[-.29, .036], [-.2, .043], [-.08, .051], [0, .058], [.04, .045], [.06, .002]])).build();
  g.farm = one(lathe([[-.25, .026], [-.16, .036], [-.05, .041], [0, .037], [.02, .002]])).build();
  g.hand = one(new T.SphereGeometry(.042, 8, 8).scale(.62, 1.5, 1), 0, -.055, .004).add(new T.CapsuleGeometry(.011, .035, 2, 6), W3, 0, -.045, .04, 0, -.5).build();
  g.thigh = one(lathe([[-.46, .052], [-.4, .056], [-.25, .068], [-.08, .083], [.02, .084], [.07, .05]], 1, 1.06)).build();
  g.shin = one(lathe([[-.44, .04], [-.36, .04], [-.2, .055], [-.1, .058], [0, .053], [.04, .02]], 1, 1.08)).build();
  g.shoe = one(new T.SphereGeometry(.05, 10, 8).scale(.92, .8, 2.5), 0, -.035, .055).box(.082, .022, .245, 0x999999, 0, -.068, .055).add(new T.CylinderGeometry(.043, .05, .06, 10), W3, 0, 0, -.008).build();
  // bosh: kalla suyagi, jag', burun, quloq, bo'yin
  const h = new T.SphereGeometry(.1, 18, 14), p = h.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const low = clamp(-y / .1, 0, 1); x *= .8 - low * .2; z *= .98 - low * .1; if (z > .05 && y > -.06) z = .05 + (z - .05) * .75; p.setXYZ(i, x, y * 1.2, z + low * .012); } h.computeVertexNormals();
  g.head = one(h, 0, .13, .01).add(new T.ConeGeometry(.016, .046, 6), W3, 0, .118, .1, 0, -.28).add(new T.CylinderGeometry(.046, .056, .12, 12), W3, 0, .01, -.006); for (const s of [-1, 1]) g.head.add(new T.SphereGeometry(.022, 8, 6).scale(.4, 1.15, .8), W3, s * .08, .125, .002); g.head = g.head.build();
  const f = new Batch(); for (const s of [-1, 1]) f.add(new T.SphereGeometry(.0135, 8, 6).scale(1.2, .72, .5), 0xffffff, s * .031, .14, .084).add(new T.SphereGeometry(.0072, 8, 6).scale(1, 1, .5), 0x2b1a10, s * .031, .14, .0905).box(.034, .0065, .008, 0x2a1d15, s * .032, .162, .088, 0, 0, s * -.1); f.box(.038, .007, .008, 0xa04a42, 0, .078, .085); g.face = f.build();
  const cap = (r, y0, cut) => new T.SphereGeometry(r, 16, 10, 0, 6.2832, 0, cut).scale(.86, 1.16, 1.04).translate(0, y0, -.004);
  g.hairM = one(cap(.106, .134, 1.5), 0, 0, -.006, -.22).build();
  g.hairF = one(cap(.109, .134, 1.62), 0, 0, -.006, -.2).add(lathe([[-.2, .045], [-.1, .085], [.02, .098], [.12, .09]], .92, .5), W3, 0, .1, -.062).build();
  g.scarf = one(cap(.115, .13, 1.75), 0, 0, -.006, -.3).add(lathe([[-.1, .135], [-.05, .125], [0, .08], [.05, .075], [.12, .09]], 1, .95), W3, 0, .02, -.016).build();
  const dp = new Batch().add(new T.CylinderGeometry(.088, .096, .062, 4, 1).rotateY(.785), 0x14171a, 0, .222, -.008); for (let q = 0; q < 4; q++) dp.box(.05, .03, .004, 0xf4f1e8, Math.sin(q * 1.5708) * .068, .218, -.008 + Math.cos(q * 1.5708) * .068, q * 1.5708); g.doppi = dp.build();
  g.kepka = new Batch().add(new T.CylinderGeometry(.115, .092, .05, 16), 0x1d3763, 0, .235, -.005).add(new T.CylinderGeometry(.093, .093, .035, 16), 0xd2352f, 0, .203, -.005).add(new T.CylinderGeometry(.075, .075, .008, 16).scale(1, 1, .8), 0x101418, 0, .19, .07).add(new T.SphereGeometry(.013, 8, 6), 0xf0c040, 0, .225, .098).build();
  g.skirt = one(lathe([[-.7, .198], [-.68, .203], [-.35, .178], [-.05, .155], [.06, .135]], 1.05, .92, 16)).build();
  g.umb = new Batch().add(new T.SphereGeometry(.55, 12, 5, 0, 6.2832, 0, 1.05).scale(1, .72, 1), W3, 0, .28, 0).add(new T.CylinderGeometry(.009, .009, .78, 6), 0x555555, 0, .28, 0).build();
  g.wand = new Batch().add(new T.CylinderGeometry(.018, .018, .16, 8), 0x111111, 0, -.07, .05, 0, 1.4).add(new T.CylinderGeometry(.021, .021, .13, 8), 0xffffff, 0, -.045, .19, 0, 1.4).add(new T.CylinderGeometry(.021, .021, .13, 8), 0x111111, 0, -.022, .32, 0, 1.4).add(new T.CylinderGeometry(.021, .021, .1, 8), 0xffffff, 0, -.002, .43, 0, 1.4).build(); return g;
}
const TWO = { uarm: 1, farm: 1, hand: 1, thigh: 1, shin: 1, shoe: 1 }, HATS = ['hairM', 'hairF', 'scarf', 'doppi', 'kepka'], SKIN = [0xe0b08a, 0xd8a27c, 0xc98f68, 0xe8bd9a], CLOTH = [0x2b4c7e, 0x8b3a42, 0x3f6d52, 0xd0c4a8, 0x5c5f66, 0xb0764a, 0x7a86a0, 0x3c3a46, 0xc7d2d6, 0x6d4a78], HAIR = [0x1c1512, 0x2a1d15, 0x3b2a1c, 0x15110f], rnd = a => a[Math.random() * a.length | 0];

export function look(o = {}) { // tashqi ko'rinish
  const g = o.g || (Math.random() < .5 ? 'M' : 'F'), old = g === 'B', fem = g !== 'M', scarf = old || fem && Math.random() < .3;
  return { g, fem, skin: rnd(SKIN), shirt: rnd(CLOTH), pants: fem ? 0x2b2a33 : rnd([0x23283a, 0x2e3440, 0x4a4238, 0x1c1f26]), shoe: rnd([0x17181a, 0x4a3324, 0xe5e2da]), hat: scarf ? 'scarf' : fem ? 'hairF' : Math.random() < .2 ? 'doppi' : 'hairM', hair: scarf ? rnd([0xb3263a, 0xe9dcc0, 0x3a7f86, 0x7b3f8c]) : rnd(HAIR), skirt: old || fem && Math.random() < .55, tall: (fem ? .93 : 1) * (.96 + Math.random() * .08), wide: old ? 1.16 : .95 + Math.random() * .14, ...o };
}
export class Humans {
  constructor(scene, max = 90) {
    this.max = max; this.list = []; this.G = {}; this.n = {}; const m = new T.MeshLambertMaterial({ vertexColors: true }); const g = geos();
    for (const k in g) { const c = TWO[k] ? max * 2 : max, i = new T.InstancedMesh(g[k], m, c); i.frustumCulled = false; i.castShadow = k !== 'face'; i.count = 0; i.setColorAt(0, C.set(W3)); this.G[k] = i; scene.add(i); }
    this.m = Object.fromEntries(['b', 'pel', 'tor', 'hd', 'a', 'b2', 'c'].map(k => [k, M()]));
  }
  add(o = {}) { const h = { x: 0, y: .3, z: 0, h: 0, v: 0, ph: Math.random(), t: Math.random() * 9, sit: 0, pose: '', on: true, vis: true, w: 0, k: 0, ...o, look: look(o.look) }; this.list.push(h); return h; }
  remove(h) { const i = this.list.indexOf(h); if (i >= 0) this.list.splice(i, 1); }
  put(k, m, col) { const g = this.G[k], i = this.n[k]++; g.setMatrixAt(i, m); g.setColorAt(i, C.set(col)); }
  update(dt, cx, cz, far = 100) {
    for (const k in this.G) this.n[k] = 0; let c = 0;
    for (const h of this.list) { if (!h.on || !h.vis || Math.abs(h.x - cx) > far || Math.abs(h.z - cz) > far || ++c > this.max) { if (h.on) h.ph += h.v * dt; continue; } this.draw(h, dt); }
    for (const k in this.G) { const g = this.G[k]; g.count = this.n[k]; if (g.count) { g.instanceMatrix.needsUpdate = true; g.instanceColor.needsUpdate = true; } }
  }
  draw(h, dt) {
    const l = h.look, m = this.m, sp = Math.abs(h.v), run = clamp((sp - 2) / 1.6, 0, 1), sl = (l.skirt ? .72 : 1) * (sp < 1 ? .55 + .65 * sp : lerp(.78 + .42 * sp, 1.15 + .42 * sp, run)), duty = lerp(.62, .37, run); h.t += dt; h.ph = (h.ph + sp / sl * dt / l.tall) % 1;
    h.w += (clamp(sp / .5, 0, 1) - h.w) * Math.min(1, dt * 9); h.k += ((h.pose === 'wave' ? 1 : h.pose === 'talk' ? 2 : h.pose === 'umb' ? 3 : h.pose === 'salute' ? 4 : h.pose === 'drive' ? 5 : h.pose === 'work' ? 6 : 0) && 1 || -1) * dt * 4; h.k = clamp(h.k, 0, 1);
    const w = h.w, s = h.sit, A = sl * duty / 2, p = h.ph, tau = 6.28319, breathe = Math.sin(h.t * 1.7), sway = Math.sin(h.t * .55) * (1 - w) * (1 - s);
    const bob = w * lerp(-.02 * Math.cos(tau * 2 * p), .035 * Math.cos(tau * 2 * (p - duty / 2) + Math.PI), run), hipY = lerp(HIP - .012 - w * lerp(.022, .06, run) + bob, .47, s);
    mul(m.b, L.identity() && this.I, h.x, h.y, h.z, 0, h.h, 0, l.tall * l.wide, l.tall, l.tall * l.wide);
    const yaw = w * lerp(.1, .16, run) * Math.cos(tau * p) * (1 - s), list = w * .045 * Math.sin(tau * p) + sway * .035, lean = (w * lerp(.035, .15, run) + s * -.12);
    mul(m.pel, m.b, sway * .03 + w * .018 * Math.sin(tau * p), hipY, 0, lean * .4, yaw, -list); this.put('pelvis', m.pel, l.skirt ? l.shirt : l.pants);
    mul(m.tor, m.pel, 0, .1, 0, lean * .8 + breathe * .006, -yaw * 2.1, list * 1.5, 1, 1, 1 + breathe * .012); this.put('torso', m.tor, l.shirt);
    const idle = (1 - w) * (1 - s) * Math.sin(h.t * .37) * Math.sin(h.t * .23) * .55, hy = clamp(h.gaze ?? idle, -1.1, 1.1); mul(m.hd, m.tor, 0, .5, .004, -lean * .7 + (h.pose === 'talk' ? Math.sin(h.t * 2.6) * .05 : 0), yaw * 1.1 + hy, -list * .5);
    this.put('head', m.hd, l.skin); this.put('face', m.hd, W3); this.put(l.hat, m.hd, l.hat === 'doppi' || l.hat === 'kepka' ? W3 : l.hair);
    if (l.skirt && s < .5) { mul(m.a, m.pel, 0, .03, 0, lean * -.3 + w * .03 * Math.sin(tau * 2 * p), 0, 0, 1 + w * .08, 1, 1 + w * Math.max(0, (A * .84 + .07) / .188 - 1)); this.put('skirt', m.a, l.shirt); }
    for (const side of [1, -1]) {
      const q = side > 0 ? p : (p + .5) % 1; let fz, fy, pitch; // oyoq nishoni
      if (q < duty) { const u = q / duty; fz = A * .86 - u * 2 * A; pitch = u < .16 ? -.34 * (1 - u / .16) * (1 - run) : u > .62 ? ((u - .62) / .38) ** 1.5 * lerp(.85, 1, run) : 0; fy = 0; }
      else { const u = (q - duty) / (1 - duty), e = u - Math.sin(tau * u) / tau * .55; fz = -A * 1.14 + e * 2 * A; fy = Math.sin(Math.PI * Math.pow(u, .8)) * lerp(.055, l.skirt ? .15 : .3, run); pitch = u < .75 ? lerp(lerp(.85, 1, run), -.12, ease(u / .75)) : lerp(-.12, -.34 * (1 - run), (u - .75) / .25); }
      fz *= w; pitch *= w; fy = fy * w + .078 + Math.max(0, Math.sin(pitch)) * .135 + Math.max(0, -Math.sin(pitch)) * .04; fz += Math.max(0, pitch) * .035 + (1 - w) * (side > 0 ? .05 : -.02);
      fz = lerp(fz, .46, s); fy = lerp(fy, .12, s); pitch = lerp(pitch, h.pose === 'drive' && side < 0 ? .1 : -.1, s);
      const dy = fy - hipY, dz = fz, D = Math.min(Math.hypot(dy, dz), (TH + SH) * .997), th = Math.atan2(dz, -dy), al = Math.acos(clamp((TH * TH + D * D - SH * SH) / (2 * TH * D), -1, 1)), t1 = th + al, kn = Math.acos(clamp((TH * TH + SH * SH - D * D) / (2 * TH * SH), -1, 1)) - Math.PI;
      mul(m.a, m.b, side * lerp(.088, .1, s) + sway * .03, hipY - .015, side * Math.sin(yaw) * -.08, -t1, 0, side * (.012 + (1 - w) * .02) * (1 - s)); if (!l.skirt || s >= .5) this.put('thigh', m.a, l.skirt ? l.shirt : l.pants);
      mul(m.b2, m.a, 0, -TH, 0, -kn, 0, 0); this.put('shin', m.b2, l.fem && l.skirt ? 0x3a3540 : l.pants); mul(m.c, m.b2, 0, -SH, 0, t1 + kn + pitch, side * .1, 0); this.put('shoe', m.c, l.shoe);
      // qo'llar qarama-qarshi oyoq bilan yuradi
      const sw = -Math.cos(tau * (q - .02)) * w; let ax = -sw * lerp(.36, .72, run), az = side * lerp(.1, .17, run), el = lerp(.2 + w * .14 + Math.max(0, sw) * .22, 1.5, run) + breathe * .01, ay = 0; const k = h.k, R = side < 0, P = h.pose || h.last; if (h.pose) h.last = h.pose;
      const to = (x, y, z, e) => { ax = lerp(ax, x, k); ay = lerp(ay, y, k); az = lerp(az, z, k); el = lerp(el, e, k); };
      if (P === 'wave' && R) to(-.25, 0, -2.45 + Math.sin(h.t * 8) * .16, .45 + Math.sin(h.t * 8 + .6) * .3); else if (P === 'talk') to(-.42 + Math.sin(h.t * (R ? 2.7 : 2.1)) * .2, R ? .3 : -.3, side * .14, 1.15 + Math.sin(h.t * (R ? 3.3 : 2.4) + 1) * .4);
      else if (P === 'umb' && R) to(-.62, .1, -.05, 1.75); else if (P === 'salute' && R) to(-.35, .55, -1.35, 2.35); else if (P === 'drive') to(-.98 + side * (h.wheel || 0) * .2, side * -.12, side * .1, .62); else if (P === 'work') to(-.8 + Math.sin(h.t * 3) * .4, 0, side * .1, .9 + Math.sin(h.t * 3) * .3); else if (s > .5) { ax = -.45; el = .95; ay = side * -.25; }
      mul(m.a, m.tor, side * .195, .4, 0, ax, ay, az); this.put('uarm', m.a, l.shirt); mul(m.b2, m.a, 0, -.285, 0, -el, 0, 0); this.put('farm', m.b2, l.bare ? l.skin : l.shirt); mul(m.c, m.b2, 0, -.25, 0, .1, side * 1.57 - (P === 'salute' ? 1.57 * k : 0), 0); this.put('hand', m.c, l.skin);
      if (R && P === 'umb' && k > .5) { mul(m.a, m.b2, 0, -.3, 0, el - ax * -1, 0, -az); this.put('umb', m.a, l.hair); } if (R && l.wand) this.put('wand', m.c, W3);
    }
  }
}
Humans.prototype.I = new T.Matrix4();
const NAMES = { M: ['Aziz', 'Botir', 'Doniyor', 'Farhod', 'Ilhom', 'Komil', 'Nodir', 'Sherzod'], F: ['Gulnora', 'Lola', 'Munisa', 'Nargiza', 'Sevara', 'Umida'], B: ['Oysha aya', 'Robiya aya', 'Tursunoy aya'] };
// Yo'lakda yuradigan piyodalar
export class Peds {
  constructor(H, blocks, n = 56) { this.H = H; this.blocks = blocks; this.list = []; for (let i = 0; i < n; i++) { const g = Math.random() < .12 ? 'B' : Math.random() < .5 ? 'M' : 'F', h = H.add({ look: { g } }), b = blocks[i % blocks.length]; Object.assign(h, { ped: true, b, wd: b.x1 - b.x0 - 6.2, dp: b.z1 - b.z0 - 6.2, dir: Math.random() < .5 ? -1 : 1, pace: g === 'B' ? .85 : 1.15 + Math.random() * .5, off: 0, wait: 0, name: rnd(NAMES[g]), mood: Math.random(), umb: Math.random() < .6 }); h.s = Math.random() * 2 * (h.wd + h.dp); this.list.push(h); } }
  update(dt, cars, foot, rain) {
    for (const p of this.list) {
      if (p.hold) { p.v += (0 - p.v) * Math.min(1, dt * 8); if (foot) p.h = turn(p.h, Math.atan2(foot.x - p.x, foot.z - p.z), Math.min(1, dt * 6)); continue; }
      let want = p.wait > 0 ? 0 : p.pace; p.wait -= dt; if (p.wait < -14 && Math.random() < dt * .05) p.wait = 2 + Math.random() * 5; let scare = false; for (const c of cars) { const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < 3.4 + Math.abs(c.v || 0) * .22) scare = c; }
      if (scare) want = 3.2; p.v += (want - p.v) * Math.min(1, dt * 5); p.off += ((scare ? 2.6 : 0) - p.off) * Math.min(1, dt * (scare ? 5 : .8)); const len = 2 * (p.wd + p.dp); p.s = (p.s + p.dir * p.v * dt + len) % len;
      let s = p.s, x, z, h, nx = 0, nz = 0; const x0 = p.b.x0 + 3.1, z0 = p.b.z0 + 3.1; if (s < p.wd) { x = x0 + s; z = z0; h = Math.PI / 2; nz = 1; } else if ((s -= p.wd) < p.dp) { x = x0 + p.wd; z = z0 + s; h = 0; nx = -1; } else if ((s -= p.dp) < p.wd) { x = x0 + p.wd - s; z = z0 + p.dp; h = -Math.PI / 2; nz = -1; } else { s -= p.wd; x = x0; z = z0 + p.dp - s; h = Math.PI; nx = 1; }
      p.x = x + nx * p.off; p.z = z + nz * p.off; p.y = .15; p.h = turn(p.h, h + (p.dir < 0 ? Math.PI : 0), Math.min(1, dt * 5)); p.pose = rain && p.umb ? 'umb' : '';
    }
  }
}
