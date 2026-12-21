import * as T from 'three';
import { Bag } from './build3d.js';
// Hamma odamlar bitta tizimda: har tana qismi InstancedMesh
const N = 64, O = new T.Object3D(), Pm = new T.Matrix4(), Mx = new T.Matrix4(), Col = new T.Color();
function parts() {
  const torso = new Bag, head = new Bag, hair = new Bag, arm = new Bag, leg = new Bag;
  const t = new T.CapsuleGeometry(.19, .34, 3, 10); t.scale(1.12, 1, .72); torso.add(t, 0xffffff, 0, 1.16, 0); torso.add(new T.CylinderGeometry(.17, .19, .16, 8), 0xf0f0f0, 0, .88, 0);
  for (const q of [-1, 1]) torso.add(new T.CapsuleGeometry(.072, .12, 2, 6), 0xf4f4f4, q * .235, 1.31, 0, 0, 0, q * .22);
  head.add(new T.CylinderGeometry(.055, .065, .12, 8), 0xeeeeee, 0, 1.49, 0); const h = new T.SphereGeometry(.125, 10, 8); h.scale(.92, 1.14, 1); head.add(h, 0xffffff, 0, 1.64, .005); head.add(new T.SphereGeometry(.022, 4, 3), 0xf2dccc, 0, 1.63, .13);
  for (const q of [-1, 1]) { head.add(new T.SphereGeometry(.015, 4, 3), 0x1a1512, q * .045, 1.665, .115); head.add(new T.SphereGeometry(.027, 4, 3), 0xf0f0f0, q * .118, 1.635, 0); }
  const hr = new T.SphereGeometry(.137, 10, 5, 0, 6.3, 0, 1.45); hair.add(hr, 0xffffff, 0, 1.665, -.012, 0, -.25);
  arm.add(new T.CapsuleGeometry(.043, .42, 1, 6), 0xffffff, 0, -.27, 0); arm.add(new T.SphereGeometry(.052, 6, 4), 0xffffff, 0, -.53, .01);
  leg.add(new T.CapsuleGeometry(.075, .62, 1, 6), 0xffffff, 0, -.4, 0); const s = new T.BoxGeometry(.11, .08, .25); leg.add(s, 0x25211f, 0, -.82, .045);
  return { torso, head, hair, arm, leg };
}
export class People {
  constructor(scene) {
    const p = parts(), mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 }); this.m = {};
    for (const [k, b] of Object.entries({ torso: p.torso, head: p.head, hair: p.hair, armL: p.arm, armR: p.arm, legL: p.leg, legR: p.leg })) {
      const im = new T.InstancedMesh(b.geo(), mat, N); im.castShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage); this.m[k] = im; scene.add(im);
      for (let i = 0; i < N; i++) im.setColorAt(i, Col.set(0xffffff));
    }
    for (let i = 0; i < N; i++) { this.look(i); this.hide(i); }
  }
  look(i, o = {}) {
    const R = a => a[Math.floor(Math.random() * a.length)], skin = o.skin ?? R([0xd9a37c, 0xc98f68, 0xe2b48f]), shirt = o.shirt ?? R([0xb4322f, 0x2d5d8c, 0xe5ddc9, 0x2f7a5f, 0xd18b2c, 0x57406e, 0x3c4147, 0x8fb7c9]), pants = o.pants ?? R([0x23262e, 0x39414f, 0x5a4d40, 0x2b3a55]), hair = o.hair ?? R([0x17120f, 0x17120f, 0x2a1c13, 0x101820, 0x8d8a85]);
    const c = { torso: shirt, head: skin, hair, armL: skin, armR: skin, legL: pants, legR: pants };
    for (const k in c) { this.m[k].setColorAt(i, Col.set(c[k])); this.m[k].instanceColor.needsUpdate = true; }
  }
  hide(i) { Mx.makeScale(0, 0, 0); for (const k in this.m) this.m[k].setMatrixAt(i, Mx); }
  set(i, x, y, z, rot, phase = 0, amp = 0, pose = 0, s = 1) { // pose: 1 yuk ko'taradi, 2 rasmga tushadi
    const bob = Math.abs(Math.sin(phase)) * .035 * Math.min(amp, 1.4);
    O.position.set(x, y + bob, z); O.rotation.set(amp > 1.2 ? .1 : 0, rot, 0, 'YXZ'); O.scale.setScalar(s); O.updateMatrix(); Pm.copy(O.matrix);
    const sw = Math.sin(phase) * .55 * amp, put = (k, px, py, rx, rz) => { O.position.set(px, py, 0); O.rotation.set(rx, 0, rz, 'XYZ'); O.scale.setScalar(1); O.updateMatrix(); Mx.multiplyMatrices(Pm, O.matrix); this.m[k].setMatrixAt(i, Mx); };
    for (const k of ['torso', 'head', 'hair']) this.m[k].setMatrixAt(i, Pm);
    put('legL', -.095, .86, sw, 0); put('legR', .095, .86, -sw, 0);
    if (pose === 1) { put('armL', -.25, 1.33, -1.25, .1); put('armR', .25, 1.33, -1.25, -.1); }
    else if (pose === 2) { put('armL', -.25, 1.33, 0, -.12); put('armR', .25, 1.33, 0, 2.7); }
    else { put('armL', -.25, 1.33, -sw * .85, -.1); put('armR', .25, 1.33, sw * .85, .1); }
  }
  flush() { for (const k in this.m) this.m[k].instanceMatrix.needsUpdate = true; }
}
