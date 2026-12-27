// Binolar uchun bitta tekstura to'plami va bitta material: butun shahar shu bilan chiziladi (telefonda tez ishlashi uchun)
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Q, TEKIS, M, QSON } from './qatlam.js';
import { fayl, KAM } from './fayl.js';
import { siqBor, siqil, bosh } from './siq.js';
export { M, QSON };
const rasm = u => new Promise((ok, xato) => { const i = new Image; i.onload = () => ok(i); i.onerror = () => xato(new Error('Rasm ochilmadi: ' + u)); i.src = u; });
let rangT, relT; export const U = { ich: { value: .4 }, tun: { value: 0 }, rel: { value: 1 }, hav: { value: new T.Vector2 }, may: { value: new T.Vector3(1, 1, 1) } };
/** Siqilgan qatlamlar (siq.js). Birortasi chiqmasa null: unda hammasi oddiy yo'l bilan yuklanadi */
async function siqiq(kalit, w, srgb, on) {
  const D = kalit.length; let m = null; const ok = await Promise.all(kalit.map(async (k, i) => { const s = typeof k === 'string' ? await siqil(`assets/q/${k}.webp`, { w, h: w, ag: 1, srgb }) : k; if (!s) return false; m ||= s.L.map(([width, height, , z]) => ({ data: new Uint8Array(z * D), width, height, z })); s.L.forEach(([, , j, z], l) => m[l].data.set(s.o.subarray(j, j + z), z * i)); on(); return true; }));
  if (ok.includes(false)) return null; const t = bosh(new T.CompressedArrayTexture(m, w, w, D, T.RGBA_ASTC_4x4_Format)); if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}
export async function teksturalar(on = () => {}) {
  if (await siqBor() && (rangT = await siqiq(Q.map(([k]) => k), 512, true, on))) { relT = await oddiy(on, true); return; }
  await oddiy(on);
}
async function oddiy(on, faqatRelyef) {
  const kam = KAM, S = kam ? 256 : 512, N = kam ? 128 : 256, D = Q.length, a = faqatRelyef ? null : new Uint8Array(S * S * 4 * D), b = new Uint8Array(N * N * 4 * D).fill(128);
  const joy = async (k, i, w, buf) => { const im = await rasm(fayl(`assets/q/${k}.webp`)), c = document.createElement('canvas'); c.width = c.height = w; const x = c.getContext('2d', { willReadFrequently: true }); x.translate(0, w); x.scale(1, -1); x.drawImage(im, 0, 0, w, w); buf.set(x.getImageData(0, 0, w, w).data, i * w * w * 4); on(); };
  for (let i = 0; i < D; i++) if (TEKIS.has(Q[i][0])) for (let q = i * N * N * 4, e = q + N * N * 4; q < e; q += 4) b[q + 2] = 255;
  await Promise.all(Q.flatMap(([k], i) => [...a ? [joy(k, i, S, a)] : [], ...TEKIS.has(k) ? [] : [joy(k + '_n', i, N, b)]]));
  const mk = (d, w, srgb) => { const t = new T.DataArrayTexture(d, w, w, D); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; setTimeout(() => { t.image.data = null; }); }; return t; }; // videokartaga o'tgach, xotiradagi nusxa kerak emas
  if (faqatRelyef) return mk(b, N, 0); rangT = mk(a, S, 1); relT = mk(b, N, 0);
}
const PR = Q.map(([, , r, m, n, y]) => new T.Vector4(r, m, n, y || 0));
/** Bino materiali. Atributlar: position, normal, uv (takror birligida), color (rgb = √rang, a = ichki yorug'lik), aux (qatlam, soya, .., ..) */
export function devorMat(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uQ: { value: rangT }, uN: { value: relT }, uPr: { value: PR }, uIch: U.ich, uTun: U.tun, uRel: U.rel, uHv: U.hav, uMay: U.may });
    s.vertexShader = `attribute vec4 aux;uniform vec4 uPr[${Q.length}];varying vec2 vQ;varying float vAo,vYr;flat varying float vL,vNy;flat varying vec4 vPr;flat varying vec2 vIn,vNr;\n` + s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
      vColor.rgb*=vColor.rgb;vQ=uv;vL=aux.x;vAo=aux.y/255.;vYr=position.y;vNy=abs(normal.y);vPr=aux.x>99.?vec4(.08,0.,0.,0.):uPr[int(aux.x+.5)];vIn=vec2(0.);vNr=aux.zw/255.;
      #ifdef USE_INSTANCING
      vIn=floor(instanceMatrix[3].xz);
      #else
      vIn=floor(modelMatrix[3].xz);
      #endif`);
    s.fragmentShader = `uniform highp sampler2DArray uQ,uN;uniform float uIch,uTun,uRel;uniform vec2 uHv;uniform vec3 uMay;varying vec2 vQ;varying float vAo,vYr;flat varying float vL,vNy;flat varying vec4 vPr;flat varying vec2 vIn,vNr;vec3 qNur=vec3(0.);float qRg=1.,qMt=0.,qHo=0.,qKo=0.,qQo=0.;
      float qH(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.);}
      float qN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(qH(i),qH(i+vec2(1.,0.)),f.x),mix(qH(i+vec2(0.,1.)),qH(i+1.),f.x),f.y);}\n` + s.fragmentShader
      .replace('#include <map_fragment>', '').replace('#include <color_fragment>', `
      if(vL>99.){vec2 id=floor(vQ),f=fract(vQ);float h=qH(id+vIn),h2=qH(id*1.7+vIn+3.1),c=smoothstep(0.,.03,abs(f.x-.5)-mix(.2,.45,h2))*step(.4,h);
        diffuseColor.rgb=vColor.rgb*mix(mix(vec3(.075,.085,.09),vec3(.15,.165,.17),f.y),vec3(.62,.57,.48)*(.82+.18*sin(f.x*70.)),c*.75);qMt=.3*(1.-c);qRg=.08;
        float y=step(1.-uTun*.5,qH(id+vIn+7.7));qNur=mix(vec3(1.,.7,.36),vec3(.85,.92,1.),step(.82,h2))*(.45+.45*f.y)*y*mix(1.,.6,c);}
      else{vec3 q=texture(uQ,vec3(vQ,vL)).rgb;if(abs(vPr.w-1.)<.5)q*=clamp(.5+.5*texture(uQ,vec3(vQ*.087+.37,vL)).g/max(.03,textureLod(uQ,vec3(.5,.5,vL),9.).g),.72,1.3);diffuseColor.rgb*=vColor.rgb*q;if(abs(vL-${M.maysa.i}.)<.5)diffuseColor.rgb*=uMay;}
      diffuseColor.rgb*=vAo*mix(smoothstep(-.6,1.3,vYr)*.24+.76,1.,step(.5,vNy));
      if(uHv.x+uHv.y>.004&&vPr.w>.5&&vNy>.45&&vColor.a<.01){float yo=step(abs(vL-${M.asfalt.i}.),.5),a=qN(vQ*${'1.1'}),b=qN(vQ*5.3+9.);qHo=uHv.x;qKo=step(vPr.w,1.5)*smoothstep(.62,.78,a*.75+b*.25)*smoothstep(.35,.8,uHv.x)*smoothstep(.9,.97,vNy);diffuseColor.rgb*=1.-qHo*.34-qKo*.16;
        qQo=smoothstep(0.,.5,uHv.y*1.45-(a*.55+b*.35)*mix(1.,1.35,yo))*mix(1.,.62,yo);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.9)*(.9+.12*b)*mix(1.,.82,yo),qQo*.95);qKo*=1.-qQo;qHo*=1.-qQo;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vL>99.?qRg:mix(mix(vPr.x,.45,qHo*.85),.045,qKo);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vL>99.?qMt:vPr.y;')
      .replace('#include <normal_fragment_maps>', `if(uRel>.5&&vL<99.&&vPr.z>0.){vec3 n3=texture(uN,vec3(vQ,vL)).xyz;roughnessFactor*=mix(.55+.6*n3.z,1.,qKo);vec2 xy=(n3.xy*2.-1.)*vPr.z*(1.-qKo*.96)*(1.-qQo*.6);vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vQ),s1=dFdy(vQ);vec3 a=cross(q1,normal),b=cross(normal,q0),t=a*s0.x+b*s1.x,u=a*s0.y+b*s1.y;float d=max(dot(t,t),dot(u,u)),k=d==0.?0.:inversesqrt(d);normal=normalize((t*xy.x+u*xy.y)*k+normal);}`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=qNur+diffuseColor.rgb*(vColor.a*uIch+vNr.x*uTun*4.+vNr.y*2.2);');
  };
  m.customProgramCacheKey = () => 'devor'; return m;
}
export const shishaMat = () => new T.MeshStandardMaterial({ color: 0xa9c4c9, roughness: .04, metalness: 0, transparent: true, opacity: .2, depthWrite: false, envMapIntensity: 1.6, side: T.DoubleSide });
export { mergeGeometries };
