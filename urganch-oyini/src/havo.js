// Ob-havo: yomg'ir, qor, tuman, bulut. Shahar soatidan aniq hisoblanadi: internetda hamma o'yinchida bir xil. To'rt kun - bir fasl
import * as T from 'three';
import { scene, cam, HV } from './sahna.js';
import { U } from './tekstura.js';
import { faslQoy } from './nature.js';
import { KAM } from './fayl.js';
import { S, G, P, car, mode, sin, cos, abs, min, max, floor, random, clamp, lerp, hNow } from './umumiy.js';
import { TOM } from './avto.js';
import { carM } from './mashina.js';
import { jihozi } from './qoida15.js';
import { tos } from './yurish.js';
import { zarra } from './zarra.js';
import { toast, ochiq } from './ekran.js';
import { momaqaldiroq } from './tovush.js';
export const FASL = ['Bahor', 'Yoz', 'Kuz', 'Qish'], BLOK = 8, FKUN = 4;
// har fasldagi ehtimollar: yomg'ir, qor, bulut, tong tumani (qolgani ochiq havo)
const EHT = [[.34, 0, .22, .16], [.08, 0, .14, 0], [.34, 0, .26, .4], [0, .5, .22, .3]], hs = n => { n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; n = Math.imul(n ^ n >>> 12, 0x297a2d39); return ((n ^ n >>> 15) >>> 0) / 4294967296; }, sil = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
export const fasl = H => floor(max(0, H) / 24 / FKUN) % 4;
/** 8 soatlik bo'lakning havosi: { k: 'ochiq' | 'bulut' | 'yom' | 'qor' | 'tuman', q: kuchi, s: shamol } */
export function blok(b) { const f = fasl(b * BLOK + 1), [y, q, u, t] = EHT[f], r = hs(b * 7 + 3), q2 = hs(b * 13 + 5), k = b % 3 === 0 && hs(b * 5 + 1) < t ? 'tuman' : r < y ? 'yom' : r < y + q ? 'qor' : r < y + q + u ? 'bulut' : 'ochiq'; return { k, q: .45 + q2 * .55, s: hs(b * 3 + 11) }; }
const MAY = [[.96, 1.06, .82], [1, 1, 1], [1.12, 1, .74], [1.22, .98, .72]], KO = { ochiq: [0, 0, 0, 0], bulut: [.75, 0, 0, 0], yom: [1, 1, 0, 0], qor: [.92, 0, 1, 0], tuman: [.55, 0, 0, 1] };
/** H soatdagi yog'in: [bulut, yomg'ir, qor, tuman, shamol, tur] */
function hol(H) { const b = floor(H / BLOK), a = blok(b), o = blok(b - 1), w = sil((H - b * BLOK) / .9), v = (t, i) => KO[t.k][i] * (i ? t.q : 1); return [0, 1, 2, 3].map(i => lerp(v(o, i), v(a, i), w)).concat(lerp(o.s, a.s, w), w > .4 ? a.k : o.k); }
let nam = 0, qor = 0, soat = null, yil = null, kOld = null, maj = null; const kunmi = H => { const h = H % 24; return h > 7 && h < 18 ? 1 : 0; };
/** Yer namligi va qor qalinligi vaqt bilan to'planadi va ketadi */
function yer(H, dh) { const q = hol(H), qish = fasl(H) === 3; nam = clamp(nam + dh * (q[1] * 2.6 * (1 - nam) + (qor > .02 && !qish ? .5 : 0) - nam * (.22 + .4 * kunmi(H)) * (q[1] > .1 ? 0 : 1)), 0, 1); qor = clamp(qor + dh * (q[2] * .5 * (1 - qor) - (qish ? qor * .035 : .3) * (q[2] > .1 ? 0 : 1)), 0, 1); }
const noldan = H => { nam = qor = 0; for (let h = H - 60; h < H; h += .5) yer(h, .5); };

// ---------- yomg'ir tomchilari va qor uchqunlari ----------
const N = KAM ? 300 : 680, NQ = KAM ? 420 : 950, Q = { c: { value: new T.Vector3 }, o: { value: new T.Vector3 }, v: { value: new T.Vector3 }, k: { value: 0 }, y: { value: 1 }, b: { value: 700 }, t: { value: 0 } }, B = new T.Vector3(17, 11, 17);
const yomM = (() => { const p = new Float32Array(N * 12), e = new Float32Array(N * 12), I = []; for (let i = 0; i < N; i++) { const a = [random(), random(), random()], r = random(); for (let j = 0; j < 4; j++) { p.set(a, (i * 4 + j) * 3); e.set([j & 1 ? 1 : -1, j >> 1, r], (i * 4 + j) * 3); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); } const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(p, 3)).setAttribute('e', new T.BufferAttribute(e, 3)).setIndex(I);
  return new T.Mesh(g, new T.ShaderMaterial({ uniforms: Q, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `attribute vec3 e;uniform vec3 c,o,v;uniform float k;varying vec3 a;void main(){vec3 B=vec3(17.,11.,17.),p=mod(position*B+o-c,B)-B*.5+c;vec3 d=normalize(v);p-=d*e.y*(.42+e.z*.3);vec3 z=cameraPosition-p;float l=length(z);p+=normalize(cross(d,z))*e.x*(.0045+.0011*l);a=vec3(e.x,e.y,step(e.z,k)*step(.03,p.y)*smoothstep(.5,1.6,l)*(1.-smoothstep(4.5,8.5,l)));gl_Position=a.z>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`, fragmentShader: 'uniform float y;varying vec3 a;void main(){gl_FragColor=vec4(vec3(.78,.84,.9)*y,a.z*.46*(1.-abs(a.x))*smoothstep(1.,.1,a.y));\n#include <colorspace_fragment>\n}' })); })();
const qorM = (() => { const p = new Float32Array(NQ * 3), e = new Float32Array(NQ); for (let i = 0; i < NQ; i++) { p.set([random(), random(), random()], i * 3); e[i] = random(); } return new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(p, 3)).setAttribute('e', new T.BufferAttribute(e, 1)), new T.ShaderMaterial({ uniforms: Q, transparent: true, depthWrite: false, vertexShader: 'attribute float e;uniform vec3 c,o;uniform float k,b,t;varying float a;void main(){vec3 B=vec3(17.,11.,17.),p=mod(position*B+o+vec3(sin(t*.9+e*40.),0.,cos(t*.7+e*31.))*.35-c,B)-B*.5+c;vec4 q=viewMatrix*vec4(p,1.);float l=-q.z;a=step(e,k)*step(.03,p.y)*smoothstep(.4,1.2,l)*(1.-smoothstep(6.,8.5,l));gl_Position=a>0.?projectionMatrix*q:vec4(2.,2.,2.,1.);gl_PointSize=clamp((.022+.02*fract(e*17.))*b/max(.4,l),1.6,20.);}', fragmentShader: 'uniform float y;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float q=a*.9*smoothstep(1.,.25,d);if(q<.02)discard;gl_FragColor=vec4(vec3(.95,.97,1.)*y,q);\n#include <colorspace_fragment>\n}' })); })();
for (const m of [yomM, qorM]) { m.frustumCulled = false; m.visible = false; m.renderOrder = 7; scene.add(m); }

/** Shina yo'lni qanchalik ushlaydi: 1 - quruq asfalt */
G.ushla = () => { if (!G.havo) return 1; const y = 1 - (1 - .24 * nam) * (1 - .44 * qor); return 1 - y * (jihozi(S, 'qish') ? .38 : 1); };
const XB = { yom: () => mode.in ? 'Yomg‘ir yog‘yapti. Yo‘l sirpanchiq, masofa saqlang' : 'Yomg‘ir yog‘yapti', qor: () => !mode.in ? 'Qor yog‘yapti' : `Qor yog‘yapti. Yo‘l sirpanchiq, sekin haydang${jihozi(S, 'qish') ? '' : '. Avto jihozlar do‘konida qishki shina bor'}`, tuman: () => mode.in ? 'Tuman tushdi. Farani yoqing va sekinroq yuring' : 'Tuman tushdi' };
let tomT = 0, tom = false, chaq = 20, chT = 0, saT = 0;
export function havoQadam(dt) {
  const H = maj ? maj.H ?? hNow() : hNow(); if (soat === null || H - soat > 1.2 || H < soat - .01) noldan(H); else if (H > soat) yer(H, H - soat); soat = H; if (maj?.nam !== undefined) nam = maj.nam; if (maj?.qor !== undefined) qor = maj.qor;
  const [bu, y0, q0, tum, sh, k] = maj?.v || hol(H), ich = G.ich || mode.sahna, F = maj?.f ?? fasl(H), W = G.havo ||= {}, sahna = mode.sahna; Object.assign(W, { k: sahna ? 'ochiq' : k, nam: sahna ? 0 : nam, qor: sahna ? 0 : qor, yom: sahna ? 0 : y0, qorY: sahna ? 0 : q0, tuman: sahna ? 0 : tum, shamol: clamp(sh * .6 + y0 * .4, 0, 1), fasl: F, sekin: 1 - .22 * nam - .32 * qor - .25 * tum }); W.nam = max(W.nam, W.qor * .5);
  HV.bu = sahna ? 0 : max(bu, (sh > .55 ? .22 : .08)); HV.tum = sahna ? 0 : tum; HV.yog = sahna ? 0 : max(y0 * .7, q0); U.hav.value.set(sahna ? 0 : nam, sahna ? 0 : qor); U.may.value.set(...MAY[F]); if (yil !== `${F}|${round1(qor)}`) { yil = `${F}|${round1(qor)}`; faslQoy(F, qor); }
  if (G.playing && !sahna) { if (kOld !== null && kOld !== k && XB[k] && !ochiq() && !G.gap && !G.sc) toast(XB[k]()); kOld = k; }
  // yog'in: kamera atrofidagi qutida aylanadi
  if ((tomT -= dt) < 0) { tomT = .4; const c = cam.position; tom = !ich && !sahna && P.y < 40 && (y0 > .02 || q0 > .02) && tos().nur(c.x, c.y, c.z, c.x, c.y + 14, c.z, .02) < .98 && (mode.in || tos().nur(P.x, P.y + 1.8, P.z, P.x, P.y + 14, P.z, .02) < .98); } const kor = !ich && !tom && !sahna; yomM.visible = kor && y0 > .02; qorM.visible = kor && q0 > .02; const wx = sin(sh * 6.28) * (1 + sh * 3), wz = cos(sh * 6.28) * (1 + sh * 3), yor = 1 - G.night * .72; Q.t.value += dt; Q.y.value = yor;
  if (yomM.visible || qorM.visible) { const yv = yomM.visible, v = Q.v.value.set(wx, yv ? -11.5 : -1.7, wz); Q.o.value.addScaledVector(v, dt); for (const a of ['x', 'y', 'z']) Q.o.value[a] = ((Q.o.value[a] % B[a]) + B[a]) % B[a]; if (yv && mode.in) v.set(wx - sin(car.h) * car.v * .5, -11.5, wz - cos(car.h) * car.v * .5); Q.c.value.copy(cam.position); Q.c.value.y += 1.6; Q.k.value = yv ? .25 + y0 * .75 : .2 + q0 * .8; Q.b.value = innerHeight * min(devicePixelRatio || 1, 1.6) * .9; }
  if (yomM.visible && (saT -= dt) < 0) { saT = .035 / (.3 + y0); const f = Math.atan2(-cam.matrixWorld.elements[8], -cam.matrixWorld.elements[10]) + (random() - .5) * 1.5, r = 2.5 + random() * 11, x = cam.position.x + sin(f) * r, z = cam.position.z + cos(f) * r; if (cam.position.y < 9 && P.y < 1) zarra(x, .1, z, 0, .5, 0, .22, .03, .16, 0xdfe9ef, .32, 2, 0); }
  // oynadagi tomchi va artgich: o'z mashinamizning oynalarida
  TOM.k.value = kor ? max(y0, q0) : 0; if (TOM.k.value > .04) { TOM.t.value += dt * (mode.in ? 1 : 0); TOM.q.value = q0 > y0 ? 1 : 0; TOM.y.value = yor; TOM.f.value += dt * abs(car.v); } { const q = carM?.userData.tomchi; if (q) q.visible = TOM.k.value > .04; }
  // chaqmoq: faqat kuchli yomg'irda
  if ((chaq -= dt) < 0) { chaq = 18 + random() * 40; if (y0 > .62 && F !== 2) { chT = .34; const m = .6 + random() * 2.6; setTimeout(() => momaqaldiroq(ich || mode.in ? .5 : 1), m * 1000); } } chT = max(0, chT - dt); HV.chaq = chT > .24 || chT > 0 && chT < .12 ? 1 : 0;
}
const round1 = v => (Math.round(v * 12) / 12).toFixed(2);
/** Sinov uchun: majburiy havo. null - tabiiy holat */
export const havoSinov = o => { maj = o; if (o?.H !== undefined) soat = null; };
