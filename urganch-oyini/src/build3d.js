// Geometriya yordamchilari: ko'p mayda qismlarni bitta meshga yig'adi (telefonda tez ishlashi uchun)
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const C = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
export function tint(g, color) {
  if (g.index) g = g.toNonIndexed();
  C.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b], i * 3);
  g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
}
export class Bag {
  constructor(uv) { this.list = []; this.uv = uv; }
  add(g, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    g = tint(g, color); if (!this.uv) g.deleteAttribute('uv');
    g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.setScalar(s))); this.list.push(g); return this;
  }
  box(w, h, d, color, x, y, z, ry = 0) { return this.add(new T.BoxGeometry(w, h, d), color, x, y + h / 2, z, ry); } // y - tagi
  cyl(r1, r2, h, color, x, y, z, seg = 16) { return this.add(new T.CylinderGeometry(r1, r2, h, seg), color, x, y + h / 2, z); }
  dome(r, color, x, y, z, k = 1.15) { const g = new T.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, k, 1); return this.add(g, color, x, y, z); }
  geo() { return this.list.length ? mergeGeometries(this.list) : null; }
  mesh(mat, cast = true) { const g = this.geo(); if (!g) return new T.Group(); const m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}
export function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
let seed = 7; export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
export const pick = a => a[Math.floor(rnd() * a.length) % a.length];
export function sign(text, w, h, bg = '#0b5f73', fg = '#fff', sub) {
  const k = 512 / w, t = canvasTex(512, Math.round(h * k), (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    let s = H * (sub ? .46 : .6); c.font = `700 ${s}px Rubik,Arial`; const m = c.measureText(text).width; if (m > W * .9) { s *= W * .9 / m; c.font = `700 ${s}px Rubik,Arial`; }
    c.fillText(text, W / 2, H * (sub ? .36 : .53)); if (sub) { c.font = `500 ${H * .22}px Rubik,Arial`; c.fillText(sub, W / 2, H * .76); }
  }, false);
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .25, roughness: .6 }));
}
export const tileTex = () => canvasTex(256, 256, (c, W) => { // Xorazm koshini
  c.fillStyle = '#12818f'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    c.save(); c.translate(i * 64 + 32, j * 64 + 32);
    c.fillStyle = (i + j) % 2 ? '#0d4f8b' : '#26b3b5';
    for (let k = 0; k < 2; k++) { c.rotate(Math.PI / 4); c.fillRect(-20, -20, 40, 40); }
    c.fillStyle = '#f3efe0'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.fillStyle = '#0d4f8b'; c.beginPath(); c.arc(0, 0, 4, 0, 7); c.fill();
    c.strokeStyle = '#f3efe0'; c.lineWidth = 2; c.strokeRect(-20, -20, 40, 40); c.restore();
  }
});
// Peshtoq: o'rtasida ravoqli baland darvoza
export function portal(b, tiles, w, h, d, x, y, z, ry = 0, brick = 0xcfa873) {
  const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  const a = w * .3, t = h * .45, p = new T.Path(); p.moveTo(-a, .01); p.lineTo(-a, t); p.quadraticCurveTo(-a, h * .7, 0, h * .84); p.quadraticCurveTo(a, h * .7, a, t); p.lineTo(a, .01); p.closePath(); s.holes.push(p);
  const co = Math.cos(ry), si = Math.sin(ry), at = (g, col, X, Y, Z, bag = b) => bag.add(g, col, x + X * co + Z * si, y + Y, z - X * si + Z * co, ry);
  at(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), brick, 0, 0, -d / 2);
  at(new T.BoxGeometry(a * 2, h * .8, .3), 0x8a6a45, 0, h * .4, -d / 2 + .3); at(new T.BoxGeometry(a * .9, h * .32, .3), 0x4b2f1c, 0, h * .16, -d / 2 + .6);
  for (const X of [-1, 1]) { const g = new T.PlaneGeometry(w * .13, h * .94); uvm(g, w * .13 / 3, h * .94 / 3); at(g, 0xffffff, X * w * .41, h * .49, d / 2 + .05, tiles); }
  const g = new T.PlaneGeometry(w * .95, h * .11); uvm(g, w * .95 / 3, h * .11 / 3); at(g, 0xffffff, 0, h * .92, d / 2 + .06, tiles);
}
export const uvm = (g, u, v) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return g; };
export function minaret(b, tiles, r, h, x, y, z, brick = 0xc99f69, top = true) {
  b.cyl(r * .62, r, h, brick, x, y, z, 24);
  for (let i = 1; i < 7; i++) { const k = i / 7, R = r * (1 - .38 * k) + .05, bh = h * .045; const g = new T.CylinderGeometry(R, R + .05, bh, 24, 1, true); uvm(g, 8, bh / 2); tiles.add(g, 0xffffff, x, y + h * k, z); }
  if (top) { b.cyl(r * .85, r * .62, h * .04, brick, x, y + h, z, 24); b.cyl(r * .5, r * .5, h * .08, 0xa57c4a, x, y + h * 1.04, z, 12); b.dome(r * .62, 0x1aa3a8, x, y + h * 1.12, z, 1.1); }
}
