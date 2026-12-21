import * as T from 'three';
import { Bag } from './build3d.js';
import { CARS } from './data.js';
const cache = {};
// Mashina modeli: paint (rangi o'zgaradi), rest (oyna, g'ildirak, detal), lamp (chiroqlar)
export function carGeo(id) {
  if (cache[id]) return cache[id];
  const { L, W, H, kind } = CARS[id], p = new Bag, r = new Bag, l = new Bag, h = L / 2;
  const wr = kind === 'suv' ? .39 : kind === 'van' ? .34 : kind === 'hatch' ? .28 : .33, gc = kind === 'suv' ? .28 : kind === 'sport' ? .14 : .19;
  const belt = H * ({ sport: .62, van: .52, suv: .6 }[kind] || .6), fx = h * .64, rx = -h * .62;
  const hood = belt * ({ van: .98, sport: .86 }[kind] || .94);
  const s = new T.Shape(); s.moveTo(-h + .06, gc + .06); s.lineTo(rx - wr - .06, gc); s.absarc(rx, wr, wr + .06, Math.PI, 0, true); s.lineTo(fx - wr - .06, gc); s.absarc(fx, wr, wr + .06, Math.PI, 0, true); s.lineTo(h - .08, gc);
  s.quadraticCurveTo(h, gc + .05, h, gc + .22); s.lineTo(h - .03, hood * .74); s.quadraticCurveTo(h - .06, hood * .9, h - .3, hood * .93); s.quadraticCurveTo(h * .6, hood, h * .36, belt); s.lineTo(-h + .3, belt * (kind === 'sport' ? 1.06 : 1.01)); s.quadraticCurveTo(-h + .03, belt, -h + .02, belt * .8); s.lineTo(-h, gc + .25); s.closePath();
  const ext = (sh, d, b = 0) => { const g = new T.ExtrudeGeometry(sh, { depth: d - b * 2, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b * .5, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -d / 2 + b); g.rotateY(-Math.PI / 2); return g; };
  const taper = g => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); if (y > belt) a.setX(i, a.getX(i) * (1 - (y - belt) / (H - belt) * (kind === 'van' ? .1 : .2))); } g.computeVertexNormals(); return g; };
  p.add(ext(s, W, .09), 0xffffff);
  const [a0, a1, b1, b0] = { sedan: [.4, .1, -.34, -.66], hatch: [.44, .14, -.72, -.94], van: [.7, .34, -.9, -.97], suv: [.42, .14, -.74, -.93], sport: [.34, -.02, -.3, -.74] }[kind].map(v => v * h);
  const trap = (k, y0 = belt - .03, y1 = H - .05) => { const t = new T.Shape(); t.moveTo(a0 - k, y0); t.lineTo(a1 - k * .6, y1); t.lineTo(b1 + k * .6, y1); t.lineTo(b0 + k, y0); t.closePath(); return t; };
  r.add(taper(ext(trap(.02), W - .2)), 0x11181d);
  const fr = trap(0), n = kind === 'sport' ? 1 : 2, y0 = belt + .05, y1 = H - .12, xa = y => a0 + (a1 - a0) * (y - belt) / (H - belt) - .1, xb = y => b0 + (b1 - b0) * (y - belt) / (H - belt) + .12, mid = (a1 + b1) / 2 + .06;
  const hole = (q) => { const o = new T.Path(); o.moveTo(...q[0]); q.slice(1).forEach(v => o.lineTo(...v)); o.closePath(); fr.holes.push(o); };
  if (n === 1) hole([[xa(y0), y0], [xa(y1), y1], [xb(y1), y1], [xb(y0), y0]]);
  else { hole([[xa(y0), y0], [xa(y1), y1], [mid + .05, y1], [mid + .05, y0]]); if (kind !== 'van') hole([[mid - .05, y0], [mid - .05, y1], [xb(y1), y1], [xb(y0), y0]]); }
  for (const sd of [-1, 1]) { const g = new T.ExtrudeGeometry(fr, { depth: .05, bevelEnabled: false }); g.translate(0, 0, sd * (W / 2 - .1) - .025); g.rotateY(-Math.PI / 2); p.add(taper(g), 0xffffff); }
  const rw = W * (kind === 'van' ? .87 : .78), rl = a1 - b1; const roof = new T.BoxGeometry(rw, .06, rl + .06); p.add(roof, 0xffffff, 0, H - .03, (a1 + b1) / 2);
  if (kind === 'suv') for (const q of [-1, 1]) r.box(.05, .06, rl * .9, 0x9aa3ab, q * rw * .42, H, (a1 + b1) / 2);
  if (kind === 'sport') { p.box(W * .86, .05, .3, 0xffffff, 0, belt + .24, -h + .22); for (const q of [-1, 1]) r.box(.06, .2, .12, 0x15181b, q * W * .3, belt + .05, -h + .24); }
  for (const q of [-1, 1]) {
    for (const z of [fx, rx]) {
      const X = q * (W / 2 - .13); r.add(new T.CylinderGeometry(wr, wr, .22, 20), 0x14161a, X, wr, z, 0, 0, Math.PI / 2); r.add(new T.CylinderGeometry(wr * .68, wr * .68, .23, 16), 0xb9c0c6, X, wr, z, 0, 0, Math.PI / 2);
      for (let k = 0; k < 5; k++) { const a = k * 1.2566; r.add(new T.BoxGeometry(.235, wr * .16, wr * .24), 0x2b2f34, X, wr + Math.sin(a) * wr * .42, z + Math.cos(a) * wr * .42, 0, -a); }
    }
    p.box(.16, .12, .1, 0xffffff, q * (W / 2 + .06), belt + .02, a0 - .2);
    for (const z of [mid + .28, mid - .5]) r.box(.03, .03, .16, 0xc9ced2, q * (W / 2 + .005), belt * .86, z);
    l.box(W * .2, .12, .08, 0xfff4d6, q * W * .35, hood * .7, h - .02); l.box(W * .2, .12, .07, 0xd8121a, q * W * .36, belt * .74, -h - .015);
  }
  r.box(W * .5, .13, .06, 0x15181b, 0, hood * .66, h - .035); r.box(W * .8, .1, .08, 0x1c2024, 0, gc + .05, h - .04); r.box(W * .8, .1, .08, 0x1c2024, 0, gc + .08, -h);
  r.box(.5, .11, .03, 0xf5f5f0, 0, gc + .2, h + .0); r.box(.5, .11, .03, 0xf5f5f0, 0, belt * .56, -h - .025); r.box(W * .72, .05, L * .5, 0x101214, 0, gc - .02, 0);
  return cache[id] = { paint: p.geo(), rest: r.geo(), lamp: l.geo() };
}
export const paintMat = c => new T.MeshStandardMaterial({ color: c, roughness: .28, metalness: .35, vertexColors: true });
export const restMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .22, metalness: .3 });
export const lampMat = new T.MeshBasicMaterial({ vertexColors: true });
export function carMesh(id, color) {
  const g = carGeo(id), o = new T.Group(); o.add(new T.Mesh(g.paint, paintMat(color ?? CARS[id].color)), new T.Mesh(g.rest, restMat), new T.Mesh(g.lamp, lampMat));
  o.children[0].castShadow = o.children[1].castShadow = true; o.children[0].receiveShadow = true; return o;
}
