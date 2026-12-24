// Realistik odamlar: bitta skelet, protsedurali yurish. Modellar assets/people.* (tools/bake_people.py yig'adi)
import * as T from 'three';
import { fayl, yengil } from './fayl.js';
export const OUTFITS = { p_ish: 'Ko‘ylak va jinsi', p_oddiy: 'Yengil kiyim', p_sport: 'Kundalik kiyim', p_usta: 'Ish kiyimi', p_kastyum: 'Kostyum' };
const B = {}; ['root', 'spine', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'].forEach((k, i) => B[k] = i);
export async function loadPeople(base = 'assets/', step = () => {}) {
  const [j, b] = await Promise.all([fetch(fayl(base + 'people.json')).then(r => r.json()), fetch(fayl(base + 'people.bin')).then(r => r.arrayBuffer())]), lib = {}, tl = new T.TextureLoader; step();
  await Promise.all(j.chars.map(async c => {
    const g = new T.BufferGeometry, n = c.nv, [p, nr, uv, si, sw, ix] = c.o;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(b, p, n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(b, nr, n * 3), 3, true)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(b, uv, n * 2), 2, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(b, si, n * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(b, sw, n * 4), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(b, ix, c.ni), 1));
    const map = yengil(await tl.loadAsync(fayl(base + c.name + '.webp'))); map.flipY = false; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    const m = new T.MeshStandardMaterial({ map, roughness: .78, metalness: 0, alphaTest: .45, side: T.DoubleSide, envMapIntensity: .7 }); if (c.normal) { m.normalMap = await tl.loadAsync(fayl(base + c.name + '_n.webp')); m.normalMap.flipY = false; }
    const gl = [g, ...(c.lod || []).map(([o, n]) => { const q = new T.BufferGeometry; for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(new T.BufferAttribute(new Uint16Array(b, o, n), 1)); return q; })]; lib[c.name] = { g, gl, m, joints: c.joints, parents: j.parents }; step();
  })); return lib;
}
const SHAR = new T.Sphere(new T.Vector3(0, .95, 0), 1.35), LOD = [10, 28, 26]; // shu masofadan (metr) yengil nusxa, eng yengil nusxa; soya shu yergacha
function make(def) {
  const bones = def.joints.map((q, i) => { const o = new T.Bone, p = def.parents[i], r = p < 0 ? [0, 0, 0] : def.joints[p]; o.position.set(q[0] - r[0], q[1] - r[1], q[2] - r[2]); return o; }); bones.forEach((o, i) => def.parents[i] >= 0 && bones[def.parents[i]].add(o));
  const m = new T.SkinnedMesh(def.g, def.m), h = new T.Group; m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(bones)); m.castShadow = m.receiveShadow = true; m.boundingSphere = SHAR.clone(); h.add(m); h.gl = def.gl; h.lod = 0; h.bones = bones; h.rootY = bones[0].position.y; h.visible = false; return h;
}
const NPC = ['m1', 'w1', 'm3', 'w2', 'm4', 'w3', 'm2', 'w4'];
export class People {
  constructor(scene, lib, n = 60) { this.s = []; this.lib = lib; this.scene = scene; this.n = n; this.cam = null; this.q = 1; }
  look(i, name) { const o = this.s[i]; name ||= NPC[i % 8]; if (o?.kind === name) return o; if (o) { this.scene.remove(o); o.children[0].skeleton.dispose(); } const h = make(this.lib[name]); h.kind = name; this.s[i] = h; this.scene.add(h); return h; }
  hide(i) { if (this.s[i]) this.s[i].visible = false; }
  // amp: 0 turibdi, ~0.65 yuradi, 1.3 yuguradi. pose: 1 yuk ko'taradi, 2 qo'l siltaydi, 3 bolg'a uradi, 4 stulda, 5 yerda o'tiradi
  set(i, x, y, z, rot, ph = 0, amp = 0, pose = 0, sc = 1) {
    const h = this.s[i] || this.look(i), b = h.bones; h.visible = true; h.position.set(x, y, z); h.rotation.y = rot; h.scale.setScalar(sc);
    if (i && this.cam) { const c = this.cam.position, d = Math.hypot(x - c.x, y - c.y, z - c.z) / this.q, l = h.lod, k = d < LOD[0] * (l > 0 ? .9 : 1) ? 0 : d < LOD[1] * (l > 1 ? .9 : 1) ? 1 : 2, m = h.children[0]; if (k !== l) { h.lod = k; m.geometry = h.gl[k] || h.gl[0]; } m.castShadow = d < LOD[2]; }
    const R = (k, rx, ry = 0, rz = 0) => b[B[k]].rotation.set(rx, ry, rz), run = Math.max(0, Math.min(1, (amp - .75) / .5)), a = Math.min(1, amp / .6), t = performance.now() * .001 + i * 1.7, sn = Math.sin(ph), cs = Math.cos(ph), br = Math.sin(t * 1.6) * .012 * (1 - a);
    const st = (.46 + run * .32) * a, bend = p => a * (.12 + (.62 + run * .75) * Math.max(0, Math.sin(p + .55)) ** 1.6);
    b[0].position.y = h.rootY - a * (.012 + run * .03) + Math.abs(cs) * a * (.022 + run * .035); R('root', 0, sn * .09 * a, cs * .03 * a);
    R('spine', .03 * a + run * .17 + br, -sn * .17 * a, -cs * .03 * a); R('neck', -run * .07, sn * .06 * a); R('head', -run * .06 - br, Math.sin(t * .35) * .22 * (1 - a) + sn * .03 * a);
    const kl = bend(ph + Math.PI), kr = bend(ph); R('legL', -sn * st - run * .08); R('legR', sn * st - run * .08); R('shinL', kl); R('shinR', kr); R('footL', -kl * .28 + Math.max(0, sn) * .16 * a); R('footR', -kr * .28 + Math.max(0, -sn) * .16 * a);
    const sw = (.38 + run * .4) * a, el = -.16 - a * .16 - run * 1.05; R('armL', sn * sw, 0, .03 + run * .05); R('armR', -sn * sw, 0, -.03 - run * .05); R('foreL', el - Math.max(0, -sn) * .22 * a); R('foreR', el - Math.max(0, sn) * .22 * a);
    if (pose === 1) { R('armL', -.62, 0, -.02); R('armR', -.62, 0, .02); R('foreL', -1.05, 0, -.2); R('foreR', -1.05, 0, .2); }
    else if (pose === 2) { R('armR', -.25, 0, -2.35); R('foreR', -.2, 0, -.35 + Math.sin(t * 5) * .25); }
    else if (pose === 4) { b[0].position.y = .1; R('root', -.06); R('spine', .05 + br); R('legL', -1.46, 0, .07); R('legR', -1.46, 0, -.07); R('shinL', 1.5); R('shinR', 1.5); R('footL', 0); R('footR', 0); R('armL', -.42, 0, .1); R('armR', -.42, 0, -.1); R('foreL', -.95, 0, -.12); R('foreR', -.95, 0, .12); } // stulda: y - o'rindiq balandligi
    else if (pose === 5) { b[0].position.y = .1; R('root', -.05); R('spine', .1 + br); R('legL', -1.42, 0, .92); R('legR', -1.38, 0, -.92); R('shinL', 0, 0, -2.2); R('shinR', .1, 0, 2.2); R('footL', .5); R('footR', .5); R('armL', -.5, 0, .22); R('armR', -.5, 0, -.22); R('foreL', -.75, 0, -.2); R('foreR', -.75, 0, .2); } // yerda chordana
    else if (pose === 3) { const q = Math.sin(t * 7); R('spine', .28); R('armR', -1.35 - q * .55); R('foreR', -.9 - q * .4); R('armL', -.6); R('foreL', -.7); }
  }
  flush() {}
}
