// Original mashina modellari (kod bilan chizilgan)
import * as T from '../vendor/three.module.min.js';
import { Batch } from './geo.js';

// L uzunlik, W kenglik, belt - deraza pasti, roof - tom, g - kabina [old past, old tepa, orqa tepa, orqa past], hood/trunk - balandlik
const STYLES = {
  hatch: { L: 3.7, W: 1.62, belt: .98, roof: 1.55, g: [.95, .35, -1.3, -1.72], hood: .84, trunk: .96, wz: [1.18, -1.2], r: .31 },
  sedan: { L: 4.5, W: 1.76, belt: .95, roof: 1.48, g: [.95, .3, -.95, -1.6], hood: .84, trunk: .95, wz: [1.42, -1.36], r: .33 },
  van: { L: 4.7, W: 1.86, belt: 1.12, roof: 1.9, g: [1.55, .85, -2.05, -2.22], hood: .98, trunk: 1.12, wz: [1.5, -1.42], r: .34 },
  sport: { L: 4.45, W: 1.86, belt: .86, roof: 1.27, g: [.8, -.05, -.95, -1.85], hood: .72, trunk: .9, wz: [1.42, -1.36], r: .36 },
  lux: { L: 4.95, W: 1.9, belt: .95, roof: 1.46, g: [1.35, .45, -1.2, -2.15], hood: .84, trunk: .92, wz: [1.62, -1.55], r: .37 },
};

export function carParts(style, withWheels, open) {
  if (style === 'bus') return busParts();
  const s = STYLES[style], H = s.L / 2, paint = new Batch(), det = new Batch(), lit = new Batch(), tail = new Batch(), glass = new Batch();
  const bev = .07, w = s.W - bev * 2, y0 = .3, sh = new T.Shape();
  sh.moveTo(H - .06, y0);
  for (const z of s.wz) { sh.lineTo(z + s.r + .09, y0); sh.absarc(z, y0 + .04, s.r + .09, 0, Math.PI, false); }
  sh.lineTo(-H + .08, y0); sh.lineTo(-H, .52); sh.lineTo(-H + .06, s.trunk - .05); sh.lineTo(-H + .2, s.trunk);
  sh.lineTo(s.g[3], s.belt); sh.lineTo(s.g[0], s.belt); sh.quadraticCurveTo(H - .5, s.hood + .05, H - .12, s.hood - .1); sh.lineTo(H, .55); sh.closePath();
  const body = new T.ExtrudeGeometry(sh, { depth: w, bevelSize: bev * .6, bevelThickness: bev, bevelSegments: 2, curveSegments: 7 });
  body.translate(0, 0, -w / 2); body.rotateY(-Math.PI / 2); paint.add(body, 0xffffff);
  // kabina
  const gw = s.W * .9, tw = s.W * .74, [a, b, c, d] = s.g, R = s.roof;
  (open ? glass : det).frustum(open ? 0x9fb8c0 : 0x1b2a33, gw, d, a, s.belt, tw, c, b, R - .03);
  paint.frustum(0xffffff, tw + .04, c - .03, b + .03, R - .05, tw - .12, c + .1, b - .1, R + .03);
  for (const x of [-1, 1]) {
    const g2 = gw / 2 * x, t2 = tw / 2 * x, m = (a + d) / 2 + .05;
    paint.strut(0xffffff, [g2, s.belt, a], [t2, R - .02, b], .07).strut(0xffffff, [g2, s.belt, d], [t2, R - .02, c], .1).strut(0xffffff, [g2, s.belt, m], [t2, R - .02, (b + c) / 2 + .05], .08);
    if (style === 'van') paint.strut(0xffffff, [g2, s.belt, -1.1], [t2, R - .02, -1.05], .08);
    paint.box(.17, .12, .1, 0xffffff, x * (s.W / 2 + .08), s.belt + .06, a - .22);
    det.box(.02, .035, .17, 0xd8d8d4, x * (s.W / 2 + .005), s.belt - .13, m - .18).box(.02, .035, .17, 0xd8d8d4, x * (s.W / 2 + .005), s.belt - .13, d + .5);
    for (const z of [m, a - .25]) det.box(.012, s.belt - .5, .014, 0x2a2a2a, x * (s.W / 2 + .003), (s.belt + .42) / 2, z);
    det.box(.05, .08, s.wz[0] - s.wz[1] - s.r * 2 - .25, 0x222428, x * (s.W / 2 - .02), .33, (s.wz[0] + s.wz[1]) / 2);
    lit.box(.4, style === 'lux' ? .06 : .14, .08, 0xfff4d6, x * (s.W / 2 - .3), .66, H - .02);
    tail.box(.36, .13, .06, 0xffffff, x * (s.W / 2 - .28), s.trunk - .17, -H + .0);
  }
  if (style === 'lux') lit.box(s.W - .5, .025, .06, 0xbfeee8, 0, .72, H - .02), tail.box(s.W - .6, .04, .05, 0xffffff, 0, s.trunk - .15, -H);
  if (style === 'sport') paint.box(s.W - .3, .05, .28, 0xffffff, 0, s.trunk + .2, -H + .25).box(.05, .2, .1, 0xffffff, .6, s.trunk + .1, -H + .27).box(.05, .2, .1, 0xffffff, -.6, s.trunk + .1, -H + .27);
  det.box(s.W - .85, .16, .05, 0x17191c, 0, .56, H + .02).box(s.W - .1, .14, .12, 0x2a2d31, 0, .36, H - .03).box(s.W - .1, .14, .12, 0x2a2d31, 0, .36, -H + .03);
  det.box(.5, .12, .03, 0xf5f5f0, 0, .38, H + .05).box(.5, .12, .03, 0xf5f5f0, 0, .52, -H - .03).box(s.W - .3, .1, s.L - .5, 0x121315, 0, .27, 0);
  if (withWheels) for (const z of s.wz) for (const x of [-1, 1]) wheel(det, s.r, x * (s.W / 2 - .12), s.r, z);
  return { s, paint: paint.build(), det: det.build(), lit: lit.build(), tail: tail.build(), glass: open && glass.build() };
}
function busParts() { // shahar avtobusi, 10.4 m
  const L = 10.4, W = 2.4, H = L / 2, paint = new Batch(), det = new Batch(), lit = new Batch(), tail = new Batch(), wz = [3.3, -2.9], r = .47;
  paint.box(W, 1.02, L, 0xffffff, 0, .92, 0).frustum(0xffffff, W, -H, H, 2.62, W - .16, -H + .1, H - .16, 2.95).box(W - .5, .22, 3, 0xe8e8e2, 0, 3.02, -1); det.box(W - .06, 1.2, L - .08, 0x1b2a33, 0, 2.03, 0).box(W + .02, .16, L + .02, 0xf4f1e8, 0, 1.36, 0);
  for (const x of [-1, 1]) { for (let q = 0; q <= 7; q++) paint.box(.05, 1.22, .13, 0xffffff, x * (W / 2 - .015), 2.03, -H + .1 + q * (L - .2) / 7); for (const z of wz) { det.box(.03, .95, 1.2, 0x15171a, x * (W / 2 + .002), .62, z); wheel(det, r, x * (W / 2 - .1), r, z); } lit.box(.42, .2, .06, 0xfff4d6, x * .85, .78, H + .01); tail.box(.24, .5, .05, 0xffffff, x * 1, 1, -H - .01); }
  for (const z of [4.35, .2]) for (const q of [-.32, .32]) det.box(.04, 1.95, .58, 0x24343c, -W / 2 - .01, 1.5, z + q); lit.box(1.7, .26, .05, 0xffb52e, 0, 2.74, H - .04); det.box(W - .1, .24, .1, 0x222428, 0, .42, H).box(W - .1, .24, .1, 0x222428, 0, .42, -H).box(.5, .13, .03, 0xf5f5f0, 0, .56, H + .04);
  return { s: { L, W, wz, r }, paint: paint.build(), det: det.build(), lit: lit.build(), tail: tail.build() };
}
export function policeParts() { // YPX patruli uchun qo'shimcha bezak: chiziq va mayoq
  const s = STYLES.sedan, det = new Batch(), a = new Batch(), b = new Batch(); for (const x of [-1, 1]) { det.box(.012, .17, 2.05, 0x1f4fa0, x * (s.W / 2 + .006), .66, .03).box(.013, .05, 2.05, 0xd2352f, x * (s.W / 2 + .006), .53, .03); }
  det.box(1.05, .05, .26, 0x15181b, 0, s.roof + .05, -.25).box(.18, .12, .24, 0xe8e8e4, 0, s.roof + .12, -.25); a.box(.4, .13, .24, 0x2a6bff, -.31, s.roof + .13, -.25); b.box(.4, .13, .24, 0xff2f2a, .31, s.roof + .13, -.25); return { det: det.build(), a: a.build(), b: b.build() };
}
function wheel(b, r, x, y, z) {
  b.add(new T.CylinderGeometry(r, r, .22, 16), 0x17181a, x, y, z, 0, 0, Math.PI / 2);
  b.add(new T.CylinderGeometry(r * .64, r * .64, .235, 10), 0xb9bdc2, x, y, z, 0, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) b.box(.24, r * .5, .045, 0x3a3d42, x, y + Math.cos(i * 1.2566) * r * .32, z + Math.sin(i * 1.2566) * r * .32, 0, i * 1.2566, 0);
}

export function playerCar(def, color) {
  const p = carParts(def.style, false, true), s = p.s, root = new T.Group(), body = new T.Group(); root.add(body);
  const paint = new T.MeshPhongMaterial({ color, vertexColors: true, shininess: 90, specular: 0x666666 }), det = new T.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x333a3e }), tail = new T.MeshBasicMaterial({ color: 0x7a1016 }), lit = new T.MeshBasicMaterial({ vertexColors: true });
  const glass = new T.MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: .34, shininess: 160, specular: 0xffffff, depthWrite: false });
  const mesh = (g, m, par = body, sh = true) => { const k = new T.Mesh(g, m); k.castShadow = sh; par.add(k); return k; };
  for (const [g, m] of [[p.paint, paint], [p.det, det], [p.lit, lit], [p.tail, tail]]) mesh(g, m); const gm = mesh(p.glass, glass, body, false); gm.renderOrder = 2;
  const [a, b, c, d] = s.g, mid = (a + d) / 2 + .05, gw = s.W * .9, tw = s.W * .74, R = s.roof, B = s.belt, front = a - .25, rear = Math.max(d + .3, s.wz[1] + s.r + .13);
  // eshiklar: old ilgak atrofida ochiladi, ostida qorong'i o'yiq
  const hole = new Batch(), doors = {}, topAt = z => { const t = z > b ? clamp((z - b) / (a - b), 0, 1) : z < c ? clamp((c - z) / (c - d), 0, 1) : 0; return R - .04 - t * (R - .04 - B); }, inX = y => gw / 2 - (gw - tw) / 2 * (y - B) / (R - B);
  for (const x of [1, -1]) for (const [nm, z1, z0] of [['f', front, mid], ['r', mid - .02, rear]]) {
    const bp = new Batch(), bd = new Batch(), l = z1 - z0, zc = (z0 + z1) / 2, X = s.W / 2, h = B - .4, off = z => z - z1; bp.box(.03, h, l - .025, 0xffffff, 0, .4 + h / 2, -l / 2); bd.box(.035, .035, .17, 0xd8d8d4, x * .02, B - .13, -l + .2).box(.05, h - .08, l - .1, 0x2b2622, -x * .03, .4 + h / 2, -l / 2);
    const fr = [[z1, B], [z1 - .02, topAt(z1) - .03], [z0 + .02, topAt(z0) - .03], [z0, B]].map(([z, y]) => [x * (inX(y) + .028 - X - .02), Math.max(B, y), off(z)]); for (let q = 0; q < 3; q++) { bp.strut(0xffffff, fr[q], fr[q + 1], .035); const i2 = v => [v[0] - x * .022, v[1] - .004, v[2]]; bd.strut(0x2a2826, i2(fr[q]), i2(fr[q + 1]), .036); }
    const n = Math.floor(l / .13); for (let q = 0; q < n; q++) for (let j = 0; j < 2; j++) bd.box(.008, .085, l / n, (q + j + (nm === 'r' ? 1 : 0)) % 2 ? 0x10302f : 0xf7f3e6, x * .019, .56 + j * .085, -(q + .5) * l / n);
    const g = new T.Group(); g.position.set(x * (X + .018), 0, z1); mesh(bp.build(), paint, g); mesh(bd.build(), det, g); body.add(g); doors[(x > 0 ? 'l' : 'r') + nm] = { g, x, open: 0, want: 0, z: zc, side: x * (X + .62) }; hole.box(.004, h - .06, l - .08, 0x0c0d0f, x * (X + .002), .4 + h / 2, zc);
  }
  mesh(hole.build(), det, body, false);
  // salon
  const inn = new Batch(), fz = Math.min(mid + .25, b + .02), SEAT = 0x3a332d; for (const x of [-1, 1]) { inn.box(.46, .5, .12, SEAT, x * .36, B + .12, fz - .42, 0, -.14).box(.24, .16, .09, SEAT, x * .36, Math.min(B + .44, R - .13), fz - .47); } inn.box(s.W * .7, .42, .12, SEAT, 0, B + .08, Math.max(d + .38, fz - 1.35), 0, -.14);
  inn.box(gw - .05, .014, a - d - .12, 0x1b1c1e, 0, B + .05, (a + d) / 2).box(tw - .02, .012, b - c, 0xb9b3a4, 0, R - .052, (b + c) / 2);
  for (const x of [-1, 1]) { const g2 = (gw / 2 - .035) * x, t2 = (tw / 2 - .03) * x; for (const [z0, z1, k] of [[a - .1, b - .05, .07], [d + .04, c + .03, .1], [mid - .05, (b + c) / 2, .085]]) inn.strut(0x2a2826, [g2, B + .05, z0], [t2, R - .04, z1], k); inn.box(.14, .09, .012, 0x8fa6ad, x * (s.W / 2 + .08), B + .06, a - .276); }
  inn.box(gw - .1, .11, .42, 0x23282c, 0, B + .03, a - .28).box(.44, .13, .2, 0x15191c, .36, B + .12, a - .42).box(.24, .15, .03, 0x0b2f36, 0, B + .13, a - .47, 0, -.2).box(.2, .055, .03, 0x111315, 0, R - .1, b - .02); mesh(inn.build(), det, body, false);
  const sw = new T.Group(); sw.position.set(.36, B + .13, a - .6); sw.rotation.x = -.42; const rim = new T.Group(), rb = new Batch().add(new T.TorusGeometry(.17, .017, 8, 28), 0x131517).box(.3, .03, .02, 0x24282b, 0, 0, 0).box(.03, .16, .02, 0x24282b, 0, -.08, 0).add(new T.CylinderGeometry(.045, .045, .03, 14), 0x2c3236, 0, 0, 0, 0, Math.PI / 2); mesh(rb.build(), det, rim, false);
  const hands = new T.Group(); for (const x of [-1, 1]) { const k = new T.Mesh(new Batch().add(new T.SphereGeometry(.036, 10, 8).scale(1, 1.3, .9), 0xd8a27c, x * .165, .045, -.015).strut(0x2f5f6b, [x * .17, .02, -.05], [x * .22, -.16, -.34], .062).build(), det); hands.add(k); } hands.visible = false; rim.add(hands); sw.add(rim); body.add(sw);
  const wipers = [-.32, .3].map(x => { const g = new T.Group(), k = new T.Mesh(new Batch().box(.018, .46, .015, 0x111111, 0, .23, 0).build(), det); g.add(k); g.position.set(x, B + .07, a + .035); g.rotation.x = -Math.atan2(a - b, R - B); body.add(g); return g; });
  // burilish chiroqlari
  const blink = [1, -1].map(x => { const m = new T.MeshBasicMaterial({ color: 0x5a3a10 }); mesh(new Batch().box(.14, .09, .1, 0xffffff, x * (s.W / 2 - .08), .54, s.L / 2 - .05).box(.12, .12, .07, 0xffffff, x * (s.W / 2 - .07), s.trunk - .17, -s.L / 2 + .02).box(.03, .05, .05, 0xffffff, x * (s.W / 2 + .165), B + .06, a - .19).build(), m, body, false); return m; });
  const sm = mesh(new Batch().frustum(0xffc648, .62, -.13, .13, 0, .5, -.08, .08, .19).build(), new T.MeshBasicMaterial({ vertexColors: true })); sm.position.set(0, s.roof + .03, (b + c) / 2 + .15);
  // to'y bezagi
  const rib = new Batch(), hz = s.L / 2 - .14; for (const x of [-1, 1]) rib.strut(0xd2352f, [0, s.hood + .02, hz], [x * .6, B + .02, a + .06], .05).strut(0xf4f1e8, [x * .07, s.hood + .02, hz], [x * .67, B + .02, a + .06], .03); for (let q = 0; q < 9; q++) rib.add(new T.SphereGeometry(.07, 8, 6), [0xf4f1e8, 0xe58aa8, 0xd2352f][q % 3], Math.cos(q * .7) * .13, s.hood + .07, hz - .12 + Math.sin(q * .7) * .1); const ribbon = mesh(rib.build(), det); ribbon.visible = false;
  const wheels = s.wz.flatMap((z, k) => [-1, 1].map(x => { const bb = new Batch(); wheel(bb, s.r, 0, 0, 0); const piv = new T.Group(), m = mesh(bb.build(), det, piv); piv.position.set(x * (s.W / 2 - .12), s.r, z); root.add(piv); return { piv, m, front: k === 0 }; }));
  return { root, body, wheels, tail, lit, sign: sm, s, paint, base: new T.Color(color), doors, rim, hands, wipers, blink, ribbon, glass: gm, seat: { d: [.36, fz - .2], r: [-.36, Math.max(d + .62, fz - 1.12)], y: Math.min(0, R - 1.53) - .02, eye: [.36, Math.min(R - .16, 1.3), fz + .02] }, dispose() { root.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); } };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
