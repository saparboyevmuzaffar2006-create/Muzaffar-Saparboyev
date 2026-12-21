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

export function carParts(style, withWheels) {
  const s = STYLES[style], H = s.L / 2, paint = new Batch(), det = new Batch(), lit = new Batch(), tail = new Batch();
  const bev = .07, w = s.W - bev * 2, y0 = .3, sh = new T.Shape();
  sh.moveTo(H - .06, y0);
  for (const z of s.wz) { sh.lineTo(z + s.r + .09, y0); sh.absarc(z, y0 + .04, s.r + .09, 0, Math.PI, false); }
  sh.lineTo(-H + .08, y0); sh.lineTo(-H, .52); sh.lineTo(-H + .06, s.trunk - .05); sh.lineTo(-H + .2, s.trunk);
  sh.lineTo(s.g[3], s.belt); sh.lineTo(s.g[0], s.belt); sh.quadraticCurveTo(H - .5, s.hood + .05, H - .12, s.hood - .1); sh.lineTo(H, .55); sh.closePath();
  const body = new T.ExtrudeGeometry(sh, { depth: w, bevelSize: bev * .6, bevelThickness: bev, bevelSegments: 2, curveSegments: 7 });
  body.translate(0, 0, -w / 2); body.rotateY(-Math.PI / 2); paint.add(body, 0xffffff);
  // kabina
  const gw = s.W * .9, tw = s.W * .74, [a, b, c, d] = s.g, R = s.roof;
  det.frustum(0x1b2a33, gw, d, a, s.belt, tw, c, b, R - .03);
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
  return { s, paint: paint.build(), det: det.build(), lit: lit.build(), tail: tail.build() };
}
function wheel(b, r, x, y, z) {
  b.add(new T.CylinderGeometry(r, r, .22, 16), 0x17181a, x, y, z, 0, 0, Math.PI / 2);
  b.add(new T.CylinderGeometry(r * .64, r * .64, .235, 10), 0xb9bdc2, x, y, z, 0, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) b.box(.24, r * .5, .045, 0x3a3d42, x, y + Math.cos(i * 1.2566) * r * .32, z + Math.sin(i * 1.2566) * r * .32, 0, i * 1.2566, 0);
}

export function playerCar(def, color) {
  const p = carParts(def.style, false), s = p.s, root = new T.Group(), body = new T.Group(); root.add(body);
  const paint = new T.MeshPhongMaterial({ color, vertexColors: true, shininess: 90, specular: 0x666666 });
  const det = new T.MeshPhongMaterial({ vertexColors: true, shininess: 120, specular: 0x556066 });
  const tail = new T.MeshBasicMaterial({ color: 0x7a1016 });
  for (const [g, m] of [[p.paint, paint], [p.det, det], [p.lit, new T.MeshBasicMaterial({ vertexColors: true })], [p.tail, tail]]) { const k = new T.Mesh(g, m); k.castShadow = true; body.add(k); }
  // taksi belgilari: katakli yo'l-yo'l va tom chirog'i
  const t = new Batch(), n = Math.floor((s.wz[0] - s.wz[1] - s.r * 2 - .3) / .13), z0 = (s.wz[0] + s.wz[1]) / 2 - n * .065;
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) for (const x of [-1, 1]) t.box(.012, .085, .13, (i + j) % 2 ? 0x10302f : 0xf7f3e6, x * (s.W / 2 + .004), .56 + j * .085, z0 + i * .13 + .065);
  body.add(new T.Mesh(t.build(), det));
  const sign = new Batch().frustum(0xffc648, .62, -.13, .13, 0, .5, -.08, .08, .19).build(), sm = new T.Mesh(sign, new T.MeshBasicMaterial({ vertexColors: true }));
  sm.position.set(0, s.roof + .03, (s.g[1] + s.g[2]) / 2 + .15); body.add(sm);
  const wheels = s.wz.flatMap((z, k) => [-1, 1].map(x => {
    const b = new Batch(); wheel(b, s.r, 0, 0, 0);
    const piv = new T.Group(), m = new T.Mesh(b.build(), det); m.castShadow = true; piv.add(m); piv.position.set(x * (s.W / 2 - .12), s.r, z); root.add(piv); return { piv, m, front: k === 0 };
  }));
  return { root, body, wheels, tail, sign: sm, s, dispose() { root.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); } };
}
