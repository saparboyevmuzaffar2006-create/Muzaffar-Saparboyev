// YPX patrul mashinasi: oq kuzov, ko'k yo'l-yo'l, yozuv va tomidagi chiroq. Yo'ldagi hamma patrul bitta ko'p nusxali to'r bilan chiziladi
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { avtoMat } from './avto.js';
import { carGeo } from './cars.js';
import { CARS } from './data.js';
export const PM = 'amu'; // qaysi mashina
const kuzov = () => { const m = avtoMat(PM, 0xffffff), f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('if(zar>.01&&vQ.x<.5){', 'if(vQ.x<.5){float yb=vP.y-.02*vP.z,e=smoothstep(.55,.565,yb)*(1.-smoothstep(.7,.715,yb)),d=step(.5,fract((vP.z+vP.y)*1.9))*step(vP.z,-.75),p=smoothstep(.735,.742,yb)*(1.-smoothstep(.757,.764,yb));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.02,.09,.42),vec3(.95,.75,.03),d)*(.55+.6*dot(diffuseColor.rgb,vec3(.33))),max(e,p)*nq.r);}\n      if(zar>.01&&vQ.x<.5){'); }; m.customProgramCacheKey = () => 'patrul'; return m; };
const yozuv = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#12307c'; x.font = '900 88px Rubik,Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YPX', 128, 52); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
let kokM, qizM;
/** n - nechta nusxa. [kuzov, yozuv, chiroq tagi, ko'k chiroq, qizil chiroq] */
export function patrulTor(n) {
  const c = CARS[PM], h = c.H || 1.5, L = c.L, W = c.W, q = (w, y, d, X, Y, Z) => new T.BoxGeometry(w, y, d).translate(X, Y, Z), I = (g, m, soya) => { const o = new T.InstancedMesh(g, m, n); o.castShadow = !!soya; o.frustumCulled = false; o.yq = 40; return o; };
  const p = (x, r, z) => new T.PlaneGeometry(.62, .23).rotateY(r).translate(x, .84, z), y = mergeGeometries([p(W / 2 - .012, Math.PI / 2, -.12), p(-W / 2 + .012, -Math.PI / 2, -.12), new T.PlaneGeometry(.7, .26).rotateX(-Math.PI / 2 + .19).translate(0, .985, L * .345)]);
  kokM = new T.MeshStandardMaterial({ color: 0x1d3fd8, emissive: 0x2a55ff, emissiveIntensity: .25, roughness: .25 }); qizM = new T.MeshStandardMaterial({ color: 0xc01818, emissive: 0xff2010, emissiveIntensity: .25, roughness: .25 });
  return [I(carGeo(PM, .45).paint, kuzov(), 1), I(y, new T.MeshStandardMaterial({ map: yozuv(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, roughness: .4 })), I(mergeGeometries([q(.98, .035, .2, 0, h - .005, -.12), q(.1, .1, .19, 0, h + .055, -.12), q(.04, .06, .22, .42, h - .03, -.12), q(.04, .06, .22, -.42, h - .03, -.12)]), new T.MeshStandardMaterial({ color: 0x1b1f23, roughness: .5 })), I(q(.42, .085, .17, .26, h + .055, -.12), kokM), I(q(.42, .085, .17, -.26, h + .055, -.12), qizM)];
}
/** Chiroqlar miltillaydi (on) yoki xira turadi */
export function patrulChiroq(on, t) { if (!kokM) return; const a = on ? (t * 2.2 % 1 < .5 ? 1 : 0) * (t * 13 % 1 < .6 ? 1 : .15) : 0, b = on ? (t * 2.2 % 1 >= .5 ? 1 : 0) * (t * 13 % 1 < .6 ? 1 : .15) : 0; kokM.emissiveIntensity = .2 + a * 5; qizM.emissiveIntensity = .2 + b * 5; }
