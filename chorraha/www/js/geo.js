// Ko'p mayda shakllarni bitta geometriyaga yig'uvchi yordamchi
import * as T from '../vendor/three.module.min.js';
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(1, 1, 1), C = new T.Color();

export class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  add(geo, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S);
    g.applyMatrix4(M); C.set(color);
    const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv?.array;
    for (let i = 0; i < p.length; i++) { this.p.push(p[i]); this.n.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) { this.c.push(C.r, C.g, C.b); this.u.push(u ? u[i * 2] : 0, u ? u[i * 2 + 1] : 0); }
    return this;
  }
  box(w, h, d, color, x, y, z, ry, rx, rz) { return this.add(new T.BoxGeometry(w, h, d), color, x, y, z, ry, rx, rz); }
  // Deraza teksturasi o'lchamga mos takrorlanadigan quti; y - pastki sath
  tower(w, h, d, color, x, y, z, bay = 13, floor = 12) {
    const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv;
    for (let i = 0; i < 24; i++) {
      const f = i >> 2;
      if (f === 2 || f === 3) u.setXY(i, .004, .004);
      else u.setXY(i, u.getX(i) * Math.max(.25, Math.round((f < 2 ? d : w) / bay * 4) / 4), u.getY(i) * Math.max(.25, Math.round(h / floor * 4) / 4));
    }
    return this.add(g, color, x, y + h / 2, z);
  }
  // Kesik piramida (kabina, tom): pastki va yuqori to'rtburchak
  frustum(color, w0, a0, b0, y0, w1, a1, b1, y1, x = 0, y = 0, z = 0, ry = 0) {
    const v = [[-w0 / 2, y0, a0], [w0 / 2, y0, a0], [w0 / 2, y0, b0], [-w0 / 2, y0, b0], [-w1 / 2, y1, a1], [w1 / 2, y1, a1], [w1 / 2, y1, b1], [-w1 / 2, y1, b1]];
    const q = [[0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0], [4, 7, 6, 5], [0, 1, 2, 3]], p = [];
    for (const f of q) for (const i of [0, 1, 2, 0, 2, 3]) p.push(...v[f[i]]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
    return this.add(g, color, x, y, z, ry);
  }
  strut(color, a, b, t) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), g = new T.BoxGeometry(t, L, t);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
    return this.add(g, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    g.computeBoundingSphere(); return g;
  }
}
export function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
