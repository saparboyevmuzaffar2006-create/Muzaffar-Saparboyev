// Zarralar: chang, tutun, suv sachrashi, ko'pik. Bitta chizish, tayyor hovuz: yangi zarra eng eskisining o'rnini oladi
import * as T from 'three';
import { scene } from './sahna.js';
import { KAM } from './fayl.js';
const N = KAM ? 110 : 220, pos = new Float32Array(N * 3), dat = new Float32Array(N * 4), rng = new Float32Array(N * 3), v = new Float32Array(N * 3), hol = Array.from({ length: N }, () => ({ t: 0, T: 0, a: 0, b: 0, k: 0, g: 0, q: 0 }));
const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('dat', new T.BufferAttribute(dat, 4)).setAttribute('rng', new T.BufferAttribute(rng, 3)), U = { yor: { value: 1 }, bal: { value: 700 } };
const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 dat;attribute vec3 rng;varying vec4 c;uniform float yor,bal;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(260.,dat.x*bal/max(.3,-p.z));c=vec4(rng*yor,dat.y*smoothstep(.3,1.4,-p.z));}', fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=c.a*smoothstep(1.,.15,d);if(a<.004)discard;gl_FragColor=vec4(c.rgb,a);\n#include <colorspace_fragment>\n}' });
const P = new T.Points(g, m); P.frustumCulled = false; P.renderOrder = 6; P.visible = false; scene.add(P); let nav = 0, tirik = 0;
const C = new T.Color;
/** Bitta zarra: joyi, tezligi, umri (s), boshidagi va oxiridagi kattaligi (m), rangi, quyuqligi, og'irligi (musbat - pastga), qarshilik */
export function zarra(x, y, z, vx, vy, vz, umr, a, b, rang, alfa, og = 0, qar = 1) { const i = nav; nav = (nav + 1) % N; pos.set([x, y, z], i * 3); v.set([vx, vy, vz], i * 3); C.setHex(rang); rng.set([C.r, C.g, C.b], i * 3); Object.assign(hol[i], { t: umr, T: umr, a, b, k: alfa, g: og, q: qar }); tirik = Math.max(tirik, umr); }
export function zarraQadam(dt, balandlik, tun = 0) {
  if (tirik <= 0) { P.visible = false; return; } tirik -= dt; P.visible = true; U.bal.value = balandlik; U.yor.value = 1 - tun * .82;
  for (let i = 0; i < N; i++) { const h = hol[i]; if (h.t <= 0) { dat[i * 4 + 1] = 0; continue; } h.t -= dt; const k = 1 - Math.max(0, h.t) / h.T, e = Math.exp(-dt * h.q); v[i * 3] *= e; v[i * 3 + 2] *= e; v[i * 3 + 1] = v[i * 3 + 1] * e - h.g * dt; pos[i * 3] += v[i * 3] * dt; pos[i * 3 + 1] = Math.max(.03, pos[i * 3 + 1] + v[i * 3 + 1] * dt); pos[i * 3 + 2] += v[i * 3 + 2] * dt; dat[i * 4] = h.a + (h.b - h.a) * Math.sqrt(k); dat[i * 4 + 1] = h.k * Math.min(1, k * 8) * (1 - k); }
  for (const a of ['position', 'dat', 'rng']) g.attributes[a].needsUpdate = true;
}
