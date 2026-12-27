// Sahna: render, osmon, quyosh, kun va tun. Hamma ko'rinish shu yerda sozlanadi
import * as T from 'three';
import { A } from './assets.js';
const { sin, cos, abs, min, max, PI } = Math, clamp = (v, a, b) => max(a, min(b, v));
export const cv = document.getElementById('view'), R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .92; R.info.autoReset = false;
export const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, .12, 1500); scene.fog = new T.Fog(0xcfe0e0, 110, 600);
export const hemi = new T.HemisphereLight(0xcfe6f5, 0x9c8a62, .9), sun = new T.DirectionalLight(0xfff0d2, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05;
const sc = sun.shadow.camera; sc.left = sc.bottom = -52; sc.right = sc.top = 52; sc.near = 10; sc.far = 260; scene.add(hemi, sun, sun.target);
/** Ob-havo ta'siri: bulut, tuman, yog'in, chaqmoq (0..1) va tumanning oddiy chegaralari (sifatga qarab) */
export const HV = { bu: 0, tum: 0, yog: 0, chaq: 0, near: 110, far: 600 };
const tx = A.tex, skyU = { bu: { value: 0 }, tm: { value: 0 }, day: { value: tx.osmon }, dusk: { value: tx.shom }, kd: { value: 0 }, nt: { value: 0 }, rot: { value: new T.Vector2 }, gain: { value: 1 }, s: { value: new T.Vector3(0, 1, 0) }, gr: { value: scene.fog.color }, lo: { value: -.01 } }, envU = { ...skyU, gr: { value: new T.Color(0x6b6250) }, lo: { value: -.05 } };
const sky = new T.Mesh(new T.SphereGeometry(1200, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;uniform sampler2D day,dusk;uniform float kd,nt,gain,bu,tm;uniform vec2 rot;uniform vec3 s,gr;uniform float lo;
float hs(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5);}
void main(){vec3 n=normalize(v);float a=atan(n.z,n.x)/6.28319+.5,y=clamp(asin(clamp(n.y,-1.,1.))/1.5708,.004,.996);vec3 c=mix(texture2D(day,vec2(a+rot.x,y)).rgb,texture2D(dusk,vec2(a+rot.y,y)).rgb*1.15,kd);
vec3 q=n*150.;float st=step(.997,hs(floor(q)))*smoothstep(.34,.1,length(fract(q)-.5))*smoothstep(.05,.3,n.y);vec3 ng=mix(vec3(.022,.036,.075),vec3(.004,.008,.024),pow(max(n.y,0.),.5))+st*.7;float mo=dot(n,s);ng+=nt*(smoothstep(.9993,.9995,mo)*vec3(.9,.92,.85)+pow(max(mo,0.),60.)*.05);
vec3 ov=mix(vec3(.62,.65,.68),vec3(.36,.39,.43),smoothstep(0.,.8,n.y))*(.66+.75*dot(texture2D(day,vec2(a+rot.x*.6,y*.8+.12)).rgb,vec3(.33)));c=mix(mix(c,ng+c*.03,nt),mix(ov*(1.-kd*.4),vec3(.014,.018,.026),nt),bu);c=mix(gr,c,smoothstep(lo,lo+.17,n.y));c=mix(c,gr*1.04,tm*(1.-.55*smoothstep(.15,.95,n.y)));gl_FragColor=vec4(c*gain,1.);
#include <colorspace_fragment>
}` })); sky.frustumCulled = false; sky.renderOrder = 9; scene.add(sky);
// Avval yaqindagilar, keyin uzoqdagilar, eng oxirida osmon chiziladi: to'silgan joy ikki marta bo'yalmaydi. Masofa pog'onalari ichida bir xil materiallar yonma-yon turadi. yq - ko'p nusxali to'rdagi eng yaqin nusxa masofasi
const pog = d => d < 8 ? 0 : d < 25 ? 1 : d < 60 ? 2 : d < 150 ? 3 : 4;
R.setOpaqueSort((a, b) => { if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder; if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder; const p = a.object.yq ?? a.z, q = b.object.yq ?? b.z; return pog(p) - pog(q) || a.material.id - b.material.id || p - q || a.id - b.id; });
const pm = new T.PMREMGenerator(R), envS = new T.Scene, envSky = sky.clone(); envSky.material = sky.material.clone(); envSky.material.uniforms = envU; envSky.scale.setScalar(.05); envS.add(envSky); let envT = null, envKey = ''; // osmon yorug'ligi: bino, mashina va odamga tushadi
const bakeEnv = () => { const k = `${skyU.kd.value.toFixed(1)}|${skyU.nt.value.toFixed(1)}|${Math.round(HV.bu * 4)}`; if (k === envKey) return; envKey = k; envU.gr.value.setHex(0x6b6250).multiplyScalar(1 - skyU.nt.value * .93); skyU.gain.value = 1.7; const t = pm.fromScene(envS, .01, .1, 200); skyU.gain.value = 1; scene.environment = t.texture; envT?.dispose(); envT = t; pm._pingPongRenderTarget?.dispose(); };
const cs = ['#0b1424', '#c3d5e3', '#d9a98c', '#a3adb5', '#c4cacc'].map(c => new T.Color(c)), azi = v => Math.atan2(v.z, v.x) / (2 * PI) + .5;
/** Soatga qarab yorug'lik. Tun ulushini (0..1) qaytaradi */
export function daylight(h) {
  const d = clamp(sin((h - 5.7) / 14 * PI) * 2.6, 0, 1) * (h > 5.7 && h < 19.7 ? 1 : 0), dusk = clamp(max(1 - abs(h - 6.4) / 1.3, 1 - abs(h - 19) / 1.7), 0, 1), tun = 1 - d;
  const a = (clamp(h, 6, 19.4) - 5) / 15.4 * PI, v = d > .02 ? [cos(a), max(.2, sin(a) * .85), .5] : [.4, .7, -.6]; skyU.s.value.set(...v).normalize(); skyU.kd.value = min(1, dusk * 1.5); skyU.nt.value = clamp(1 - d * 2.4 - dusk * .8, 0, 1); skyU.rot.value.set(.6 - azi(skyU.s.value), .574 - azi(skyU.s.value));
  scene.fog.color.copy(cs[1]).lerp(cs[2], min(1, dusk * 1.2) * (1 - HV.bu * .7)).lerp(cs[3], HV.bu * .8).lerp(cs[4], HV.tum * .85).lerp(cs[0], skyU.nt.value * (1 - HV.tum * .12)); skyU.bu.value = HV.bu; skyU.tm.value = max(HV.tum, HV.yog * .5); scene.fog.near = HV.near * (1 - .96 * HV.tum) * (1 - .6 * HV.yog); scene.fog.far = (HV.far + (62 - HV.far) * HV.tum ** .45) * (1 - .45 * HV.yog);
  sun.color.setHex(d > .02 ? 0xfff1dc : 0x9db8ea).lerp(cs[2], dusk * .7 * (d > .02)); sun.intensity = d > .02 ? .4 + 3.1 * d : .35; hemi.intensity = .34 - .04 * d; sun.intensity *= (1 - .87 * HV.bu) * (1 - .5 * HV.tum); hemi.intensity += .42 * HV.bu * d; if (HV.chaq) { hemi.intensity += 2.2; } scene.environmentIntensity = .75 + .35 * tun; bakeEnv(); return tun;
}
/** Quyosh soyasi o'yinchi atrofida yuradi (piksel bo'ylab qadamlab: soya titramasligi uchun) */
export function sunAt(x, z, y = 0) { const s = skyU.s.value, k = 104 / sun.shadow.mapSize.x * 4, X = Math.round(x / k) * k, Z = Math.round(z / k) * k; sun.target.position.set(X, y, Z); sun.position.set(X + s.x * 130, y + s.y * 130, Z + s.z * 130); sky.position.set(cam.position.x, 0, cam.position.z); }
export const ekran = { dpr: min(devicePixelRatio || 1, 1.6), hiQ: 2 };
export const size = () => { R.setPixelRatio(ekran.dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 70 : 56; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
