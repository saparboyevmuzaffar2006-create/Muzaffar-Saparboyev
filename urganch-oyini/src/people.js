// Realistik odamlar: bitta skelet, protsedurali yurish. Modellar assets/people.* (tools/bake_people.py yig'adi)
import * as T from 'three';
import { fayl } from './fayl.js';
import { rasm } from './siq.js';
export const OUTFITS = { p_ish: 'Ko‘ylak va jinsi', p_oddiy: 'Yengil kiyim', p_sport: 'Kundalik kiyim', p_usta: 'Ish kiyimi', p_kastyum: 'Kostyum' };
const B = {}; ['root', 'spine', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'].forEach((k, i) => B[k] = i);
export async function loadPeople(base = 'assets/', step = () => {}) {
  const [j, b] = await Promise.all([fetch(fayl(base + 'people.json')).then(r => r.json()), fetch(fayl(base + 'people.bin')).then(r => r.arrayBuffer())]), lib = {}, tl = new T.TextureLoader; step();
  await Promise.all(j.chars.map(async c => {
    const g = new T.BufferGeometry, n = c.nv, [p, nr, uv, si, sw, ix] = c.o;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(b, p, n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(b, nr, n * 3), 3, true)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(b, uv, n * 2), 2, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(b, si, n * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(b, sw, n * 4), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(b, ix, c.ni), 1));
    const map = await rasm(base + c.name + '.webp', { srgb: true }); map.anisotropy = 4;
    const m = new T.MeshStandardMaterial({ map, roughness: .78, metalness: 0, alphaTest: .45, side: T.DoubleSide, envMapIntensity: .7 }); if (c.normal) { m.normalMap = await tl.loadAsync(fayl(base + c.name + '_n.webp')); m.normalMap.flipY = false; }
    const gl = [g, ...(c.lod || []).map(([o, n]) => { const q = new T.BufferGeometry; for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(new T.BufferAttribute(new Uint16Array(b, o, n), 1)); return q; })]; lib[c.name] = { g, gl, m, joints: c.joints, parents: j.parents }; step();
  })); return lib;
}
const { sin, cos, abs, min, max, PI, hypot, exp, acos } = Math, TAU = PI * 2, Q1 = new T.Quaternion, clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, k) => a + (b - a) * k, silliq = k => k * k * (3 - 2 * k), hv = i => (Math.imul(i + 7, 2654435761) >>> 8) % 997 / 997;
/** Ikki qadam uzunligi (metr): v - tezlik, r - yugurish ulushi. Tez yurgan odam ham qadamini, ham sur'atini oshiradi */
const qadamL = (v, r) => lerp(2 * Math.sqrt(.33 * v), v * 2 / (2.5 + .08 * v), r);
const SHAR = new T.Sphere(new T.Vector3(0, .95, 0), 1.35), LOD = [10, 28, 26]; // shu masofadan (metr) yengil nusxa, eng yengil nusxa; soya shu yergacha
function make(def) {
  const bones = def.joints.map((q, i) => { const o = new T.Bone, p = def.parents[i], r = p < 0 ? [0, 0, 0] : def.joints[p]; o.position.set(q[0] - r[0], q[1] - r[1], q[2] - r[2]); return o; }); bones.forEach((o, i) => def.parents[i] >= 0 && bones[def.parents[i]].add(o));
  const m = new T.SkinnedMesh(def.g, def.m), h = new T.Group; m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(bones)); m.castShadow = m.receiveShadow = true; m.boundingSphere = SHAR.clone(); h.add(m); h.gl = def.gl; h.lod = 0; h.bones = bones; h.rootY = bones[0].position.y; { const j = def.joints, a = [j[11][1] - j[10][1], j[11][2] - j[10][2]], b = [j[12][1] - j[11][1], j[12][2] - j[11][2]]; h.J = { a: hypot(...a), b: hypot(...b), L: hypot(...a) + hypot(...b), a1: Math.atan2(a[1], -a[0]), a2: Math.atan2(b[1], -b[0]), oy: j[12][1], hx: j[10][0], hy: j[10][1] - j[0][1], hz: j[10][2] - j[0][2], rz: j[0][2] }; } h.visible = false; return h;
}
/** YPX inspektori: kostyumli odam to'q ko'k formada, sariq nimchada; boshida kepka, qo'lida tayoqcha */
export function ypxKiyim(L) {
  const m = L.m.clone(); m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;'); s.fragmentShader = 'varying vec3 vB;float nr;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { nr=0.; vec3 c=diffuseColor.rgb; float l=dot(c,vec3(.3,.59,.11)),ter=step(.02,c.r-c.b)*step(.09,l)*step(c.b*1.32,c.r),ax=abs(vB.x),qol=step(.165,ax)*step(vB.y,.915);
      if(vB.y<1.445&&(ter<.5||vB.y<1.37)&&qol<.5&&vB.y>.075){ c=mix(vec3(.012,.02,.045),vec3(.03,.045,.085),smoothstep(0.,.35,l)); if(vB.y>1.385&&ax<.075)c=vec3(.42,.55,.7)*max(.4,l);
        if(ax<.158&&vB.y>.93&&!(vB.z>0.&&ax<.055+(vB.y-1.12)*.16&&vB.y>1.12)){ float yp=max(1.-smoothstep(.022,.026,abs(vB.y-1.02)),max(1.-smoothstep(.022,.026,abs(vB.y-1.15)),(1.-smoothstep(.018,.022,abs(ax-.105)))*step(1.15,vB.y))); c=mix(vec3(.5,.78,.03)*(.55+l*1.2),vec3(.72,.74,.76),yp); nr=yp; } diffuseColor.rgb=c; } }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.12)*nr;'); }; m.customProgramCacheKey = () => 'ypx';
  const q = (g, c, rough = .6) => { const o = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: rough })); o.castShadow = true; return o; };
  return { ...L, m, kiy: h => { const b = h.bones, y0 = L.joints[3][1], z0 = L.joints[3][2], k = new T.Group; const tep = q(new T.LatheGeometry([[0, .1], [.108, .098], [.135, .078], [.132, .062], [.1, .04], [.0985, 0], [.094, 0]].map(v => new T.Vector2(...v)), 28), 0x0d1a33), taj = q(new T.CylinderGeometry(.1005, .1005, .03, 28, 1, true).translate(0, .018, 0), 0x2c61b8, .5), soy = q(new T.CylinderGeometry(.115, .118, .008, 24, 1, false, -1.15, 2.3).translate(0, .002, .014).rotateX(.24), 0x0a0d12, .25), gerb = q(new T.CylinderGeometry(.016, .016, .006, 12).rotateX(PI / 2).translate(0, .058, .126), 0xd8b04a, .3); k.add(tep, taj, soy, gerb); k.position.set(0, 1.634 - y0, .022 - z0); k.scale.set(.86, .95, 1.02); k.rotation.x = -.05; b[B.head].add(k);
    const t = new T.Group, w = L.joints[9]; for (let i = 0; i < 6; i++) t.add(q(new T.CylinderGeometry(.013, .013, .075, 10).translate(0, -.12 - i * .075, 0), i % 2 ? 0x14181b : 0xf3f3ef)); t.position.set(-.012, -.045, .03); t.rotation.x = -.25; b[B.handR].add(t); h.tayoq = t; void w; } };
}
const NPC = ['m1', 'w1', 'm3', 'w2', 'm4', 'w3', 'm2', 'w4'];
export class People {
  constructor(scene, lib, n = 60) { this.s = []; this.lib = lib; this.scene = scene; this.n = n; this.cam = null; this.q = 1; this.vaqt = 0; }
  look(i, name) { const o = this.s[i]; name ||= NPC[i % 8]; if (o?.kind === name) return o; if (o) { this.scene.remove(o); o.children[0].skeleton.dispose(); if (this.lib[o.kind]?.kiy) o.bones.forEach(b => b.traverse(q => q.isMesh && (q.geometry.dispose(), q.material.dispose()))); } const h = make(this.lib[name]); h.kind = name; this.lib[name].kiy?.(h); this.s[i] = h; this.scene.add(h); return h; }
  hide(i) { if (this.s[i]) this.s[i].visible = false; }
  /** Bitta qadam vaqti: tezlik va qadam uzunligi shundan hisoblanadi */
  vaqtOt(dt) { this.vaqt += dt; }
  // Tezlik joyning o'zgarishidan olinadi: qadam uzunligi har doim yurilgan yo'lga teng, oyoq yerda sirpanmaydi.
  // pose: 1 yuk ko'taradi, 2 qo'l siltaydi, 3 bolg'a uradi, 4 stulda, 5 yerda o'tiradi, 7 yotibdi, 8 gaplashyapti, 9 qo'lini chakkasiga qo'yib salom beradi, 10 to'xtash tayoqchasi
  set(i, x, y, z, rot, ph = 0, amp = 0, pose = 0, sc = 1) {
    const h = this.s[i] || this.look(i), b = h.bones, u = h.u ||= { t: this.vaqt, x, z, v: 0, w: 0, r: 0, f: (i * .37) % 1, og: 0, pose, bt: 9, h: hv(i), rot, bur: 0 }; const yangi = !h.visible || this.vaqt - u.t > .6 || hypot(x - u.x, z - u.z) > 2.5; h.visible = true; h.scale.setScalar(sc);
    if (i && this.cam) { const c = this.cam.position, d = hypot(x - c.x, y - c.y, z - c.z) / this.q, l = h.lod, k = d < LOD[0] * (l > 0 ? .9 : 1) ? 0 : d < LOD[1] * (l > 1 ? .9 : 1) ? 1 : 2, m = h.children[0]; if (k !== l) { h.lod = k; m.geometry = h.gl[k] || h.gl[0]; } m.castShadow = d < LOD[2]; }
    // tezlik va qadam fazasi
    const dt = clamp(this.vaqt - u.t, 0, .2), o = pose === 4 || pose === 5 || pose === 7; if (yangi) { u.v = u.w = u.bur = 0; u.pose = pose; u.bt = 9; } else if (dt > 0) { const l = hypot(x - u.x, z - u.z), yo = (x - u.x) * sin(rot) + (z - u.z) * cos(rot) < -l * .3 ? -1 : 1, vv = o ? 0 : min(7, l / dt), k = 1 - exp(-dt * 9); u.v += (vv - u.v) * k; if (u.v < .05) u.v = 0; u.w += ((u.v > .14 ? 1 : 0) - u.w) * (1 - exp(-dt * (u.v > .14 ? 10 : 7))); u.r += ((u.v > 2.35 ? 1 : 0) - u.r) * (1 - exp(-dt * 8)); u.f = (u.f + yo * l / (qadamL(max(.45, u.v), u.r) * sc) + 1) % 1; u.og += (clamp((vv - u.v) * .05, -.12, .12) - u.og) * k; const db = Math.atan2(sin(rot - u.rot), cos(rot - u.rot)) / dt; u.bur += (clamp(db, -4, 4) * min(1, u.v / 3) - u.bur) * k; }
    if (pose !== u.pose) { u.q0 = b.map(q => q.quaternion.clone()); u.p0 = b[0].position.clone(); u.o0 = [h.position.x - x, h.position.y - y, h.position.z - z, h.rotation.y]; u.pose = pose; u.bt = 0; } u.t = this.vaqt; u.x = x; u.z = z; u.rot = rot;
    h.position.set(x, y, z); h.rotation.set(0, rot, 0);
    const R = (k, rx, ry = 0, rz = 0) => b[B[k]].rotation.set(rx, ry, rz), T0 = this.vaqt + u.h * 40, w = o ? 0 : u.w, r = u.r * w, a = 1 - w, f = u.f, br = sin(T0 * 1.5) * .014 * (1 - r * .5), J = h.J;
    // tos: tik turganda og'irlik bir oyoqdan ikkinchisiga o'tadi, yurganda tayanch oyoq ustiga siljiydi
    const vaz = sin(T0 * .33 + u.h * 9), v1 = clamp(vaz * 3, -1, 1) * a, yaw = cos(TAU * f) * lerp(.085, .15, r) * w, list = -sin(TAU * f) * lerp(.05, .035, r) * w + v1 * .035, sx = sin(TAU * f) * lerp(.022, .008, r) * w * -1 + v1 * .02;
    // tovon va barmoq harakati: q - oyoq davri (0 tovon tegdi), d - yerda turish ulushi
    const d = lerp(.61, lerp(.4, .31, clamp((u.v - 2.4) / 3, 0, 1)), r), SL = qadamL(max(.45, u.v), u.r) * w, oy = J.oy, F = [0, 1].map(k => { const q = (f + k * .5) % 1, S = SL * d, A = lerp(.47, .4, r); let zz, yy = 0, pi;
      if (q < d) { const e = q / d; zz = S * (A - e); pi = e < .14 ? -lerp(.36, .04, r) * (1 - e / .14) : e > .58 ? ((e - .58) / .42) ** 1.6 * lerp(.95, 1.05, r) : 0; }
      else { const e = (q - d) / (1 - d), s = e - sin(TAU * e) / TAU * .72; zz = S * (A - 1) + S * s + sin(PI * e) * r * .02; yy = sin(PI * e ** .72) * lerp(.035, lerp(.16, .3, clamp((u.v - 2.4) / 3, 0, 1)), r) + sin(PI * e) * lerp(.02, .05, r); pi = e < .62 ? lerp(lerp(.95, 1.05, r), -.1, silliq(e / .62)) : lerp(-.1, -lerp(.36, .04, r), (e - .62) / .38); }
      pi *= w; // tovon yoki barmoq uchi atrofida aylanadi: to'piq o'rni
      return pi > 0 ? { z: zz + .125 + (-.125 * cos(pi) + oy * sin(pi)), y: yy * w + oy * cos(pi) + .125 * sin(pi), p: pi, q } : { z: zz - .055 + (.055 * cos(pi) + oy * sin(pi)), y: yy * w + oy * cos(pi) - .055 * sin(pi), p: pi, q }; });
    // tos balandligi: tayanch oyoq yetadigan joygacha, ozgina bukilgan tizza bilan
    const sy = sin(yaw), cy = cos(yaw), H = [[J.hx, 0], [-J.hx, 1]].map(([X]) => ({ x: sx + X * cy + J.hz * sy, z: J.rz - X * sy + J.hz * cy, y: J.hy + X * list })); let py = h.rootY - lerp(.004 + abs(v1) * .006, lerp(.024, .062, r), w) + w * (cos(TAU * 2 * (f - (r > .5 ? d / 2 + .25 : .06))) * lerp(-.012, .032, r));
    for (let k = 0; k < 2; k++) if (F[k].q < d || a > .5) { const dz = F[k].z - H[k].z, l = J.L * .998; py = min(py, F[k].y + Math.sqrt(max(.1, l * l - dz * dz)) - H[k].y); } u.py = yangi || !u.py ? py : u.py + (py - u.py) * min(1, max(.02, dt) * 30); py = max(py - .03, min(u.py, py)); if (o) py = h.rootY;
    b[0].position.set(sx, py, J.rz); const lean = lerp(0, lerp(.02, .055, r), w); R('root', 0, yaw, list - u.bur * .035 * w);
    for (let k = 0; k < 2; k++) { const g = F[k], q = H[k], dz = g.z - q.z, dy = py + q.y - g.y, l = clamp(hypot(dz, dy), .3, J.L - .001), al = Math.atan2(dz, dy), be = acos(clamp((J.a * J.a + l * l - J.b * J.b) / (2 * J.a * l), -1, 1)), kn = PI - acos(clamp((J.a * J.a + J.b * J.b - l * l) / (2 * J.a * J.b), -1, 1)), t1 = al + be, t2 = t1 - kn, A = J.a1 - t1, C = J.a2 - t2 - A, s = k ? -1 : 1, fx = s * lerp(.115, lerp(.082, .06, r), w), rz = Math.atan2(fx - q.x, dy); R(k ? 'legR' : 'legL', A, -yaw + s * lerp(.12, .05, w), rz - list); R(k ? 'shinR' : 'shinL', C); R(k ? 'footR' : 'footL', g.p - A - C, 0, -rz); }
    // gavda, yelka va bosh: yelka tosga teskari buriladi, bosh oldinga qarab turadi
    const ty = -yaw * lerp(1.9, 2.3, r), qar = (sin(T0 * .41) + sin(T0 * .93 + 2)) * .16 * a; R('spine', lean + lerp(0, .15, r) + u.og + br, ty, -list * 1.05 + u.bur * .02); R('neck', -lerp(0, .08, r) - lean * .3, -(yaw + ty) * .55); R('head', -lerp(0, .07, r) - u.og * .5 - br * .8, -(yaw + ty) * .4 + qar, 0);
    // qo'llar: qarama-qarshi oyoq bilan birga, tirsak oldinga kelganda ko'proq bukiladi
    for (let k = 0; k < 2; k++) { const s = k ? -1 : 1, c = -cos(TAU * (f + k * .5 - .03)) * w, kn = .85 + u.h * .35, sw = lerp(.33 * min(1.25, .45 + u.v * .42), .62, r) * kn, e = lerp(.17 + .1 * w + max(0, c) * .24 * w, 1.5 + c * .22, r); R(k ? 'armR' : 'armL', -c * sw + lerp(.02, .1, r) - br * .6, s * lerp(0, -.32, r), s * (lerp(.045, .1, r) + .012 * sin(T0 * 1.1 + k))); R(k ? 'foreR' : 'foreL', -e, s * lerp(-.12, -.35, r)); R(k ? 'handR' : 'handL', -lerp(.1, .02, r), 0, s * -.06); }
    if (h.tayoq) h.tayoq.visible = true; const t = T0; if (pose === 1) { R('armL', -.62, 0, -.02); R('armR', -.62, 0, .02); R('foreL', -1.05, 0, -.2); R('foreR', -1.05, 0, .2); b[B.spine].rotation.x -= .07; }
    else if (pose === 2) { R('armR', -.25, 0, -2.35); R('foreR', -.2, 0, -.35 + sin(t * 5) * .25); }
    else if (pose === 4) { b[0].position.y = .1; R('root', -.06); R('spine', .05 + br); R('legL', -1.46, 0, .07); R('legR', -1.46, 0, -.07); R('shinL', 1.5); R('shinR', 1.5); R('footL', 0); R('footR', 0); R('armL', -.42, 0, .1); R('armR', -.42, 0, -.1); R('foreL', -.95, 0, -.12); R('foreR', -.95, 0, .12); } // stulda: y - o'rindiq balandligi
    else if (pose === 5) { b[0].position.y = .1; R('root', -.05); R('spine', .1 + br); R('legL', -1.42, 0, .92); R('legR', -1.38, 0, -.92); R('shinL', 0, 0, -2.2); R('shinR', .1, 0, 2.2); R('footL', .5); R('footR', .5); R('armL', -.5, 0, .22); R('armR', -.5, 0, -.22); R('foreL', -.75, 0, -.2); R('foreR', -.75, 0, .2); } // yerda chordana
    else if (pose === 7) { b[0].position.set(0, .13, -.02); R('root', -PI / 2); R('spine', .02 + br * 1.4); R('neck', .1); R('head', .12, sin(t * .2) * .2); R('legL', -.08, 0, .09); R('legR', -.62, 0, -.1); R('shinL', .1); R('shinR', 1.16); R('footL', .35); R('footR', .1); R('armL', .02, 0, .34); R('foreL', -.32); R('armR', -.3, 0, -.2); R('foreR', -1.5, 0, .75); } // chalqancha yotibdi, bir qo'li qornida
    else if (pose === 3) { const q = sin(t * 7); R('spine', .28); R('armR', -1.35 - q * .55); R('foreR', -.9 - q * .4); R('armL', -.6); R('foreL', -.7); }
    else if (pose === 8) { const q = sin(t * 2.3), p = sin(t * 1.37 + 1); R('armR', -.42 - q * .16, 0, -.1); R('foreR', -1.05 - p * .35, 0, .22 + q * .2); R('armL', -.18 - p * .1, 0, .06); R('foreL', -.62 + q * .2, 0, -.16); b[B.head].rotation.x += sin(t * 3.1) * .045; b[B.head].rotation.y = q * .06; } // gaplashganda qo'l harakati
    else if (pose === 9) { if (h.tayoq) h.tayoq.visible = false; R('armR', -.95, 0, -.95); R('foreR', -2.05, 0, .28); R('handR', 0, 0, .3); }
    else if (pose === 10) { R('armR', -1.45 + sin(t * 2.6) * .1, 0, -.12); R('foreR', -.12); }
    if (u.bt < 9) { u.bt += dt; const g = u.bt / .5; if (g >= 1) u.bt = 9; else { const k = silliq(g), n = u.o0; b.forEach((q, j) => { Q1.copy(q.quaternion); q.quaternion.copy(u.q0[j]).slerp(Q1, k); }); b[0].position.lerpVectors(u.p0, b[0].position, k); if (hypot(n[0], n[2]) < 2.6) { h.position.x += n[0] * (1 - k); h.position.y += n[1] * (1 - k); h.position.z += n[2] * (1 - k); } h.rotation.y = rot + Math.atan2(sin(n[3] - rot), cos(n[3] - rot)) * (1 - k); } } void ph; void amp;
  }
  flush() {}
}
