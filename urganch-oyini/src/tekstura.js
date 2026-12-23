// Binolar uchun bitta tekstura to'plami va bitta material: butun shahar shu bilan chiziladi (telefonda tez ishlashi uchun)
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// [nom, bir takrorning o'lchami (m), g'adirlik, metall, relyef kuchi, yer (katta dog'li)]
const Q = [['gisht', 2.9, .92, 0, 1], ['qizil', 1.7, .92, 0, 1], ['suvoq', 3, .95, 0, .6], ['eski', 4.2, .95, 0, 1], ['paxsa', 2.6, .97, 0, 1], ['tosh', 1.9, .85, 0, .9], ['beton', 2.6, .9, 0, .6], ['oq', 2, .8, 0, .35],
  ['tunuka', 2.4, .5, .45, 1], ['gofra', 2.6, .5, .5, 1.3], ['zang', 2.4, .75, .3, 1.2], ['taxtatom', 2.2, .9, 0, 1], ['qamish', 2.2, 1, 0, 1.3], ['laminat', 2.2, .45, 0, .5], ['taxta', 1.9, .5, 0, .7], ['plitka', 2, .35, 0, .8], ['kafel', 1.5, .2, 0, .8], ['marmar', 2.4, .3, 0, .4], ['gishtpol', 2, .9, 0, 1],
  ['yolak', 4, .88, 0, .9, 1], ['asfalt', 5, .92, 0, .8, 1], ['maysa', 4, 1, 0, .8, 1], ['tuproq', 4.5, 1, 0, 1, 1], ['dasht', 7, 1, 0, 1, 1], ['yogoch', 1.3, .6, 0, .5], ['jalyuzi', 1.6, .5, .35, 1], ['qop', .5, 1, 0, 1],
  ['hoshiya1', 2, .25, 0, .5], ['hoshiya2', 2, .25, 0, .5], ['islimi', 2, .25, 0, .5], ['girih', 2, .25, 0, .5], ['feruza', 1.6, .16, 0, .9], ['oyma', 1, .5, 0, 1.2], ['panjara', .9, .6, 0, 1], ['gilam', 1, 1, 0, .5], ['atlas', 1, .8, 0, 0], ['shift', 1.3, .7, 0, .5], ['ganch', 1.4, .9, 0, 1], ['gnaqsh', 2.4, .9, 0, 1], ['mol1', 2, .6, 0, 0], ['mol2', 2, .6, 0, 0], ['mol3', 2, .7, 0, 0], ['vitrin', 1, .3, 0, 0], ['temir', 2, .5, .25, .6]];
const TEKIS = new Set(['atlas', 'mol1', 'mol2', 'mol3', 'vitrin']);
/** Qatlamlar: M.gisht = { i: raqami, s: bir takrori necha metr } */
export const M = Object.fromEntries(Q.map(([k, s], i) => [k, { i, s }])); M.oyna = { i: 100, s: 1 };
export const QSON = Q.length * 2 - TEKIS.size;
const rasm = u => new Promise((ok, xato) => { const i = new Image; i.onload = () => ok(i); i.onerror = () => xato(new Error('Rasm ochilmadi: ' + u)); i.src = u; });
let rangT, relT; export const U = { ich: { value: .4 }, tun: { value: 0 }, rel: { value: 1 } };
export async function teksturalar(on = () => {}) {
  const kam = (navigator.deviceMemory || 4) < 4, S = kam ? 256 : 512, N = kam ? 128 : 256, D = Q.length, a = new Uint8Array(S * S * 4 * D), b = new Uint8Array(N * N * 4 * D).fill(128);
  const joy = async (k, i, w, buf) => { const im = await rasm(`assets/q/${k}.webp`), c = document.createElement('canvas'); c.width = c.height = w; const x = c.getContext('2d', { willReadFrequently: true }); x.translate(0, w); x.scale(1, -1); x.drawImage(im, 0, 0, w, w); buf.set(x.getImageData(0, 0, w, w).data, i * w * w * 4); on(); };
  for (let i = 0; i < D; i++) if (TEKIS.has(Q[i][0])) for (let q = i * N * N * 4, e = q + N * N * 4; q < e; q += 4) b[q + 2] = 255;
  await Promise.all(Q.flatMap(([k], i) => TEKIS.has(k) ? [joy(k, i, S, a)] : [joy(k, i, S, a), joy(k + '_n', i, N, b)]));
  const mk = (d, w, srgb) => { const t = new T.DataArrayTexture(d, w, w, D); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; setTimeout(() => { t.image.data = null; }); }; return t; }; // videokartaga o'tgach, xotiradagi nusxa kerak emas
  rangT = mk(a, S, 1); relT = mk(b, N, 0);
}
const PR = Q.map(([, , r, m, n, y]) => new T.Vector4(r, m, n, y || 0));
/** Bino materiali. Atributlar: position, normal, uv (takror birligida), color (rgb = √rang, a = ichki yorug'lik), aux (qatlam, soya, .., ..) */
export function devorMat(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uQ: { value: rangT }, uN: { value: relT }, uPr: { value: PR }, uIch: U.ich, uTun: U.tun, uRel: U.rel });
    s.vertexShader = `attribute vec4 aux;uniform vec4 uPr[${Q.length}];varying vec2 vQ;varying float vAo,vYr;flat varying float vL,vNy;flat varying vec4 vPr;flat varying vec2 vIn,vNr;\n` + s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
      vColor.rgb*=vColor.rgb;vQ=uv;vL=aux.x;vAo=aux.y/255.;vYr=position.y;vNy=abs(normal.y);vPr=aux.x>99.?vec4(.08,0.,0.,0.):uPr[int(aux.x+.5)];vIn=vec2(0.);vNr=aux.zw/255.;
      #ifdef USE_INSTANCING
      vIn=floor(instanceMatrix[3].xz);
      #endif`);
    s.fragmentShader = `uniform highp sampler2DArray uQ,uN;uniform float uIch,uTun,uRel;varying vec2 vQ;varying float vAo,vYr;flat varying float vL,vNy;flat varying vec4 vPr;flat varying vec2 vIn,vNr;vec3 qNur=vec3(0.);float qRg=1.,qMt=0.;
      float qH(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.);}\n` + s.fragmentShader
      .replace('#include <map_fragment>', '').replace('#include <color_fragment>', `
      if(vL>99.){vec2 id=floor(vQ),f=fract(vQ);float h=qH(id+vIn),h2=qH(id*1.7+vIn+3.1),c=smoothstep(0.,.03,abs(f.x-.5)-mix(.2,.45,h2))*step(.4,h);
        diffuseColor.rgb=vColor.rgb*mix(mix(vec3(.075,.085,.09),vec3(.15,.165,.17),f.y),vec3(.62,.57,.48)*(.82+.18*sin(f.x*70.)),c*.75);qMt=.3*(1.-c);qRg=.08;
        float y=step(1.-uTun*.5,qH(id+vIn+7.7));qNur=mix(vec3(1.,.7,.36),vec3(.85,.92,1.),step(.82,h2))*(.45+.45*f.y)*y*mix(1.,.6,c);}
      else{vec3 q=texture(uQ,vec3(vQ,vL)).rgb;if(vPr.w>.5)q*=clamp(.5+.5*texture(uQ,vec3(vQ*.087+.37,vL)).g/max(.03,textureLod(uQ,vec3(.5,.5,vL),9.).g),.72,1.3);diffuseColor.rgb*=vColor.rgb*q;}
      diffuseColor.rgb*=vAo*mix(smoothstep(-.6,1.3,vYr)*.24+.76,1.,step(.5,vNy));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vL>99.?qRg:vPr.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vL>99.?qMt:vPr.y;')
      .replace('#include <normal_fragment_maps>', `if(uRel>.5&&vL<99.&&vPr.z>0.){vec3 n3=texture(uN,vec3(vQ,vL)).xyz;roughnessFactor*=.55+.6*n3.z;vec2 xy=(n3.xy*2.-1.)*vPr.z;vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vQ),s1=dFdy(vQ);vec3 a=cross(q1,normal),b=cross(normal,q0),t=a*s0.x+b*s1.x,u=a*s0.y+b*s1.y;float d=max(dot(t,t),dot(u,u)),k=d==0.?0.:inversesqrt(d);normal=normalize((t*xy.x+u*xy.y)*k+normal);}`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=qNur+diffuseColor.rgb*(vColor.a*uIch+vNr.x*uTun*4.+vNr.y*2.2);');
  };
  m.customProgramCacheKey = () => 'devor'; return m;
}
export const shishaMat = () => new T.MeshStandardMaterial({ color: 0xa9c4c9, roughness: .04, metalness: 0, transparent: true, opacity: .2, depthWrite: false, envMapIntensity: 1.6, side: T.DoubleSide });
export { mergeGeometries };
