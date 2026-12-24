// Barcha tashqi fayllarni (tekstura, odam, jihoz) o'yin boshlanishidan oldin yuklaydi
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { loadPeople } from './people.js';
import { loadAvto } from './avto.js';
import { fayl, yengil } from './fayl.js';
import { rasm } from './siq.js';
export const YOL = ['shovot', 'qumri', 'karvon', 'amu', 'sarbon', 'jayhun', 'malika', 'laylak']; // yo'lda yuradigan mashinalar
export const A = { tex: {}, people: null, mod: {} };
const RASM = 'bark osmon shom barg tol terak ot'.split(' '), SAFAR = 'yolak dasht suvoq gisht f_glass f_glass_e f_glass_n f_glass_r'.split(' '), tl = new T.TextureLoader; // SAFAR faqat uzoq shaharlarga kerak
const teks = async k => { const sky = k === 'osmon' || k === 'shom', t = sky ? await rasm(`assets/tex/${k}.webp`, { srgb: true, ag: 1, mip: false }) : yengil(await tl.loadAsync(fayl(`assets/tex/${k}.webp`))); if (!/_[nr]$/.test(k)) t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.wrapT = sky ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.anisotropy = 8; if (sky) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } A.tex[k] = t; };
let sf = null;
/** Toshkent, Istanbul, Dubay, Parij sahnasi rasmlari: birinchi marta kerak bo'lganda yuklanadi */
export const safarYuk = () => sf ||= Promise.all(SAFAR.map(teks)).then(() => { A.safar = true; }).catch(e => { sf = null; throw e; });
const MOD = 'cardboard_box_01 sofa_02 dining_table electric_stove vintage_day_bed dining_chair_02 modern_wooden_cabinet'.split(' ');
export async function loadAll(on) {
  let n = 0; const all = RASM.length + MOD.length + 14 + YOL.length, step = () => on(++n / all), gl = new GLTFLoader().register(p => { p.textureLoader = new T.TextureLoader(p.options.manager); return { name: 'rasm' }; }); // blob'ni fetch qilmaydi: qat'iy CSP'da ham ishlaydi
  await Promise.all(RASM.map(k => teks(k).then(step)).concat(
    MOD.map(async k => { const g = await gl.loadAsync(fayl(`assets/mod/${k}.glb`)); g.scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); A.mod[k] = g.scene; step(); }), loadAvto(YOL, step), loadPeople('assets/', step).then(p => A.people = p)));
}
export const prop = (k, x = 0, y = 0, z = 0, r = 0, s = 1) => { const o = A.mod[k].clone(); o.position.set(x, y, z); o.rotation.y = r; o.scale.setScalar(s); return o; };
export function props(k, list) { // bir xil jihozdan ko'p nusxa: [x, y, z, burilish]
  const g = new T.Group, O = new T.Object3D; A.mod[k].updateMatrixWorld(true); A.mod[k].traverse(o => { if (!o.isMesh) return; const m = new T.InstancedMesh(o.geometry, o.material, list.length); list.forEach(([x, y, z, r = 0, s = 1], i) => { O.position.set(x, y, z); O.rotation.y = r; O.scale.setScalar(s); O.updateMatrix(); m.setMatrixAt(i, O.matrix.clone().multiply(o.matrixWorld)); }); m.castShadow = m.receiveShadow = true; g.add(m); }); return g;
}
// Teksturani dunyo koordinatasi bo'yicha qoplaydi: uv kerak emas, har qanday quti haqiqiy suvoq/g'isht/tunukaga aylanadi
export function world(name, scale, o = {}, mean = .72, mix = 1) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, ...o }), t = { value: A.tex[name] };
  m.onBeforeCompile = s => { s.uniforms.dMap = t; s.vertexShader = 'varying vec3 vWp,vWn;\n' + s.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>
    vec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;
    #ifdef USE_INSTANCING
    wq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;
    #endif
    vWp=(modelMatrix*wq).xyz;vWn=mat3(modelMatrix)*wn;`);
    s.fragmentShader = 'varying vec3 vWp,vWn;uniform sampler2D dMap;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    {vec3 an=abs(vWn);vec2 du=an.y>max(an.x,an.z)*1.02?vWp.xz:an.x>an.z?vWp.zy:vWp.xy;vec3 dc=texture2D(dMap,du*${scale.toFixed(3)}).rgb/${Array.isArray(mean) ? `vec3(${mean})` : mean.toFixed(3)};diffuseColor.rgb*=mix(vec3(1.),dc,${mix.toFixed(2)});float ao=smoothstep(-.2,1.4,vWp.y);if(an.y<.5)diffuseColor.rgb*=mix(.78,1.,ao);}`); };
  m.customProgramCacheKey = () => 'w' + name + scale + mix; return m;
}
