// Daraxt, buta va maysa: barg shodalari tasviri bilan
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { A } from './assets.js';
const R = (a, b) => a + Math.random() * (b - a);
function cards(list) { // [x,y,z,o'lcham] -> tashqariga qaragan normalli kartalar
  const c = list.reduce((a, p) => [a[0] + p[0] / list.length, a[1] + p[1] / list.length, a[2] + p[2] / list.length], [0, 0, 0]), E = new T.Euler, Q = new T.Quaternion, out = []; let mr = 0; for (const p of list) mr = Math.max(mr, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
  for (const [x, y, z, s, up] of list) { const g = new T.PlaneGeometry(s, s); g.applyQuaternion(Q.setFromEuler(E.set(up ? 0 : R(-.7, .7), R(0, 6.3), up ? 0 : R(-.5, .5)))); g.translate(x, y, z); const P = g.attributes.position, N = g.attributes.normal, col = new Float32Array(12); for (let i = 0; i < 4; i++) { const v = [P.getX(i) - c[0], P.getY(i) - c[1] + mr * .8, P.getZ(i) - c[2]], l = Math.hypot(...v) || 1; N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); const k = .66 + .42 * Math.min(1, Math.hypot(x - c[0], y - c[1], z - c[2]) / mr) * (.75 + .35 * (P.getY(i) - c[1]) / mr); col.set([k, k, k], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); out.push(g); }
  return mergeGeometries(out);
}
const crown = (n, rx, ry, cy, s) => Array.from({ length: n }, () => { const a = R(0, 6.283), u = R(-1, 1), r = Math.cbrt(R(.25, 1)), q = Math.sqrt(1 - u * u); return [Math.cos(a) * q * r * rx, cy + u * r * ry, Math.sin(a) * q * r * rx, s * R(.8, 1.2)]; });
const trunk = (r0, r1, h, br = 0) => { const l = [new T.CylinderGeometry(r1, r0, h, 8, 1, true).translate(0, h / 2, 0)]; for (let i = 0; i < br; i++) l.push(new T.CylinderGeometry(r1 * .3, r1 * .7, h * .6, 5, 1, true).translate(0, h * .3, 0).rotateZ(R(.5, .9)).rotateY(i * 6.283 / br).translate(0, h * .8, 0)); return mergeGeometries(l); };
let K; const kinds = () => K ||= [
  { t: trunk(.2, .13, 2.8, 4), l: cards(crown(46, 2, 1.45, 4.1, 1.7)), m: 'barg' }, { t: trunk(.18, .1, 4, 0), l: cards(crown(30, .75, 3.1, 4.9, 1.6)), m: 'terak' },
  { t: trunk(.24, .16, 2.6, 4), l: cards([...crown(20, 1.9, 1.1, 4, 2), ...Array.from({ length: 16 }, (_, i) => [Math.cos(i * .3927) * 1.9, 2.6, Math.sin(i * .3927) * 1.9, 2.1, 1])]), m: 'tol' }, { t: null, l: cards(crown(6, .45, .16, .3, .8)), m: 'barg' }];
// Kameraga juda yaqin barglar nuqtalab yo'qoladi: daraxt tagida turganda ko'rinish to'silmaydi
const YAQIN_BARG = '#include <alphatest_fragment>\n{float q=smoothstep(.8,3.4,length(vViewPosition));if(q<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}';
const mat = {}, leafM = k => { if (mat[k]) return mat[k]; const m = mat[k] = new T.MeshStandardMaterial({ map: A.tex[k], alphaTest: .42, side: T.DoubleSide, vertexColors: true, color: k === 'ot' ? 0xb9c79a : 0xf4f6e2, roughness: .95, envMapIntensity: 1.25 }); m.onBeforeCompile = s => s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <alphatest_fragment>', YAQIN_BARG); return m; };
// ---------- yaqin daraxt haqiqiy modelda, uzoqdagisi o'sha modelning suratida (2 uchburchak) ----------
const YQ = 58, UZ = 430, G = 40;
/** Har turdan bitta surat: model yon tomondan tasvirga olinadi */
function suratlar(R) {
  return kinds().slice(0, 3).map(k => {
    k.t.computeBoundingBox(); k.l.computeBoundingBox(); const b = k.l.boundingBox, w = Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z) * 2, h = b.max.y, s = new T.Scene, c = new T.OrthographicCamera(-w / 2, w / 2, h, 0, .1, 50), rt = new T.WebGLRenderTarget(256, 256, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, colorSpace: T.SRGBColorSpace }), v = new T.MeshBasicMaterial({ map: A.tex[k.m], alphaTest: .42, side: T.DoubleSide, vertexColors: true, toneMapped: false });
    s.add(new T.Mesh(k.t, new T.MeshBasicMaterial({ map: A.tex.bark, toneMapped: false })), new T.Mesh(k.l, v)); c.position.z = 20; const o = new T.Color, oa = R.getClearAlpha(), ot = R.getRenderTarget(); R.getClearColor(o); R.setClearColor(0x4b5a2c, 0); R.setRenderTarget(rt); R.clear(); R.render(s, c); R.setRenderTarget(ot); R.setClearColor(o, oa);
    const g = new T.PlaneGeometry(w, h).translate(0, h / 2, 0), N = g.attributes.normal; [[-.75, .62, .25], [.75, .62, .25], [-.62, -.1, .6], [.62, -.1, .6]].forEach((n, i) => N.setXYZ(i, ...n)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(12).fill(1), 3)); g.computeBoundingSphere();
    const m = new T.MeshStandardMaterial({ map: rt.texture, alphaTest: .36, side: T.DoubleSide, roughness: .95, envMapIntensity: 1.25, color: 0xf4f6e2 }); m.onBeforeCompile = q => q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); return { g, m };
  });
}
export class Tabiat {
  /** trees: [x, z, tur, o'lcham, y] ro'yxati. Turlar: 0 bargli, 1 terak, 2 tol, 3 buta */
  constructor(scene, R, trees) {
    this.g = new T.Group; scene.add(this.g); this.k = new Map; this.sif = 1; this.n = trees.length; const bm = mat.bark ||= new T.MeshStandardMaterial({ map: A.tex.bark, roughness: 1 });
    for (const [x, z, t, s, y = .15] of trees) { const i = Math.floor(x / G), j = Math.floor(z / G), k = i + '|' + j, r = x * 7 + z, sy = s * (.9 + (Math.abs(x * 13) % 1) * .3), c = Math.cos(r) * s, q = Math.sin(r) * s; let o = this.k.get(k); if (!o) this.k.set(k, o = { x: (i + .5) * G, z: (j + .5) * G, h: 0, uk: -1, yop: false, l: [] }); o.h = Math.max(o.h, y + 9.4 * sy); o.l.push({ x, y, z, t, s, sy, e: new Float32Array([c, 0, -q, 0, 0, sy, 0, 0, q, 0, c, 0, x, y, z, 1]) }); }
    const im = (g, m, n, sh, yq = 100) => { const q = new T.InstancedMesh(g, m, n); q.yq = yq; q.frustumCulled = false; q.count = 0; q.castShadow = sh; q.receiveShadow = true; q.instanceMatrix.setUsage(T.DynamicDrawUsage); this.g.add(q); return q; };
    this.yq = kinds().map((k, t) => [k.t && im(k.t, bm, 260, true), im(k.l, leafM(k.m), t === 3 ? 420 : 260, t < 3)]); this.uz = suratlar(R).map(q => im(q.g, q.m, 2600, false, 400)); this.fr = new T.Frustum; this.M = new T.Matrix4; this.sp = new T.Sphere(new T.Vector3, G * .75 + 6);
    this.ot = tufts(Array.from({ length: 1500 }, () => [0, 0])); this.ot.count = 0; this.ot.yq = 100; this.ot.frustumCulled = false; this.ot.instanceMatrix.setUsage(T.DynamicDrawUsage); this.g.add(this.ot); this.ox = 1e9; this.butalar = [];
  }
  /** maysa(x, z): shu nuqtada maysa o'sadimi */
  yur(P, cam, maysa, olam) {
    cam.updateMatrixWorld(); this.fr.setFromProjectionMatrix(this.M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const cx = cam.position.x, cz = cam.position.z, U = UZ * this.sif, Y2 = (YQ * Math.min(1, this.sif * 1.1)) ** 2, n = [0, 0, 0, 0], u = [0, 0, 0], el = cam.matrixWorld.elements, ya = Math.atan2(el[8], el[10]), c = Math.cos(ya), s = Math.sin(ya);
    for (const o of this.k.values()) { const dx = o.x - cx, dz = o.z - cz; if (Math.abs(dx) > U || Math.abs(dz) > U || dx * dx + dz * dz > U * U) continue; this.sp.center.set(o.x, 5, o.z); const kor = this.fr.intersectsSphere(this.sp); if (!kor && dx * dx + dz * dz > 5000) continue; if (o.uk !== olam.uv) { o.uk = olam.uv; o.yop = olam.yashirin(o.x - G / 2 - 3, o.x + G / 2 + 3, o.z - G / 2 - 3, o.z + G / 2 + 3, o.h); }
      for (const t of o.l) { const a = t.x - cx, b = t.z - cz, d = a * a + b * b; if (d < Y2) { if (n[t.t] < this.yq[t.t][1].instanceMatrix.count) this.yq[t.t][1].instanceMatrix.array.set(t.e, n[t.t]++ * 16); } else if (kor && !o.yop && t.t < 3 && u[t.t] < 2600) { const m = this.uz[t.t].instanceMatrix.array, i = u[t.t]++ * 16; m[i] = c * t.s; m[i + 1] = 0; m[i + 2] = -s * t.s; m[i + 3] = 0; m[i + 4] = 0; m[i + 5] = t.sy; m[i + 6] = 0; m[i + 7] = 0; m[i + 8] = s * t.s; m[i + 9] = 0; m[i + 10] = c * t.s; m[i + 11] = 0; m[i + 12] = t.x; m[i + 13] = t.y; m[i + 14] = t.z; m[i + 15] = 1; } } }
    for (const b of this.butalar) if (n[3] < 420) { const e = this.yq[3][1].instanceMatrix.array, i = n[3]++ * 16, k = b.r, r = b.x * 7 + b.z, q = Math.cos(r) * k, w = Math.sin(r) * k; e.set([q, 0, -w, 0, 0, k, 0, 0, w, 0, q, 0, b.x, b.y, b.z, 1], i); }
    const yoz = (m, k) => { if (!m) return; m.count = k; m.visible = k > 0; if (k) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, k * 16); m.instanceMatrix.needsUpdate = true; } };
    this.yq.forEach(([t, l], i) => { if (t && n[i]) t.instanceMatrix.array.set(l.instanceMatrix.array.subarray(0, n[i] * 16)); yoz(t, n[i]); yoz(l, n[i]); }); this.uz.forEach((m, i) => yoz(m, u[i]));
    if (Math.hypot(P.x - this.ox, P.z - this.oz) > 5) this.#maysa(P, maysa);
  }
  #maysa(P, f) { this.ox = P.x; this.oz = P.z; const h = 1.15, R = this.sif > .8 ? 25 : 16, e = this.ot.instanceMatrix.array; let k = 0; for (let i = Math.floor((P.x - R) / h); i < (P.x + R) / h; i++) for (let j = Math.floor((P.z - R) / h); j < (P.z + R) / h; j++) { const r = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 39.34 + j * 11.13) * 24634.63) % 1, x = (i + r) * h, z = (j + r2) * h; if (k >= 1500 || Math.hypot(x - P.x, z - P.z) > R || !f(x, z)) continue; const s = .55 + r * .5, a = r2 * 6.28, c = Math.cos(a) * s, q = Math.sin(a) * s; e.set([c, 0, -q, 0, 0, s, 0, 0, q, 0, c, 0, x, .16, z, 1], k++ * 16); } this.ot.count = k; this.ot.visible = k > 0; this.ot.instanceMatrix.needsUpdate = true; }
}
export function plant(trees, y0 = .1, split = 1) { // [x, z, tur, o'lcham]
  const g = new T.Group, O = new T.Object3D, bm = mat.bark ||= new T.MeshStandardMaterial({ map: A.tex.bark, roughness: 1 });
  kinds().forEach((k, t) => { const by = {}; for (const q of trees) if (q[2] === t) (by[split ? `${q[0] > 0}${q[1] > 0}` : 0] ||= []).push(q); for (const l of Object.values(by)) for (const [geo, m] of [[k.t, bm], [k.l, leafM(k.m)]]) { if (!geo) continue; const im = new T.InstancedMesh(geo, m, l.length); l.forEach(([x, z, , s], i) => { O.position.set(x, y0, z); O.rotation.y = x * 7 + z; O.scale.set(s, s * (.9 + (Math.abs(x * 13) % 1) * .3), s); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.castShadow = t < 3; im.receiveShadow = true; g.add(im); } }); return g;
}
export function tufts(list) { const p = [0, 1.05, 2.1].map(a => new T.PlaneGeometry(1.1, .42).translate(0, .2, 0).rotateY(a)), g = mergeGeometries(p), N = g.attributes.normal, col = new Float32Array(N.count * 3); for (let i = 0; i < N.count; i++) { N.setXYZ(i, 0, 1, 0); const v = g.attributes.position.getY(i) > .2 ? 1.1 : .75; col.set([v, v, v], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); const m = new T.InstancedMesh(g, leafM('ot'), list.length), O = new T.Object3D; list.forEach(([x, z], i) => { O.position.set(x, .19, z); O.rotation.y = x * 5; O.scale.setScalar(R(.6, 1.15)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.receiveShadow = true; return m; }
