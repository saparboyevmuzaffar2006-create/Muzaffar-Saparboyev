// Rasmdan yasalgan mashinalar (tools/mashina/yasa.py). Kuzov bitta mesh: yon, old, orqa va tepa rasmlar unga to'rt tomondan tushiriladi,
// bo'yoq joylari esa tanlangan rangga ko'paytiriladi. Shuning uchun mashinani istalgan rangga bo'yash mumkin.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const { PI } = Math, ID = { amu: 'kob' }, lib = {}, cache = {};
export const tun = { value: 0 }; // tunda chiroqlar yonadi
export const avtoBor = id => !!lib[ID[id]];
export async function loadAvto(base = 'assets/car/', step = () => {}) {
  const tl = new T.TextureLoader; await Promise.all(Object.values(ID).map(async k => {
    const [j, b, map, mask] = await Promise.all([fetch(base + k + '.json').then(r => r.json()), fetch(base + k + '.bin').then(r => r.arrayBuffer()), tl.loadAsync(base + k + '.webp'), tl.loadAsync(base + k + '_m.webp')]); map.colorSpace = T.SRGBColorSpace; for (const t of [map, mask]) { t.flipY = false; t.anisotropy = 8; }
    let o = 0; j.g = j.lod.map(([n, f]) => { const g = new T.BufferGeometry, p = new Int16Array(b, o, n * 3), a = new Float32Array(n * 3); for (let i = 0; i < a.length; i++) a[i] = p[i] / 32767 * 4; o += n * 6; g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(b, o, n * 3), v => v / 127), 3)); o += n * 3; o += (4 - o % 4) % 4; g.setIndex(new T.BufferAttribute(Uint32Array.from(new Uint16Array(b, o, f * 3)), 1)); o += f * 6; o += (4 - o % 4) % 4; return g; }); lib[k] = { ...j, map, mask }; step(); }));
}
// q: x - turi (0 kuzov, 1 rasm bo'lagi, 2 sof bo'yoq, 3 kulrang detal), y/z - uv yoki (yorug'lik, metall)
const fin = (g, t, a = 0, b = 0) => { g = g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()]); g.deleteAttribute('uv'); const n = g.attributes.position.count, q = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.set([t, a, b], i * 3); g.setAttribute('q', new T.BufferAttribute(q, 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return g; };
function gildirak(A, lod) { // o'qi X bo'yicha, tashqi tomoni +X
  const R = A.wr, w = R * .6, L = [], V = (...a) => a.map(v => new T.Vector2(v[0] * R, v[1] * w)), seg = lod < 1 ? 16 : 40, lathe = (p, s, m) => L.push(fin(new T.LatheGeometry(p, seg).rotateZ(-PI / 2), 3, s, m));
  lathe(V([.6, -.5], [.93, -.5], [.985, -.4], [1, -.25], [1, .25], [.985, .4], [.93, .49], [.8, .52], [.7, .47]), .022, 0);
  if (lod < 1) { const g = new T.CircleGeometry(R * .7, 16).rotateY(PI / 2).translate(w * .47, 0, 0), p = g.attributes.position, f = fin(g, 1), q = f.attributes.q; for (let i = 0; i < p.count; i++) q.setXYZ(i, 1, A.uw[0] - p.getZ(i) / R * A.uw[2], A.uw[1] - p.getY(i) / R * A.uw[3]); L.push(f); }
  else {
    lathe(V([.7, .47], [.69, .5], [.655, .49], [.64, .4], [.62, .05]), .62, .75); L.push(fin(new T.CircleGeometry(R * .63, 32).rotateY(PI / 2).translate(w * .06, 0, 0), 3, .03, .3)); L.push(fin(new T.CylinderGeometry(R * .42, R * .42, .02, 32).rotateZ(PI / 2).translate(w * .1, 0, 0), 3, .12, .6));
    for (let k = 0; k < 12; k++) { const g = new T.CylinderGeometry(R * .042, R * .05, R * .52, 4, 1).rotateY(PI / 4).scale(.75, 1, 1.15).rotateZ(-.13).translate(w * .4, R * .39, 0).rotateX((k + .5) * PI / 6); L.push(fin(g.toNonIndexed(), 3, .62, .75)); L.at(-1).computeVertexNormals(); }
    L.push(fin(new T.CylinderGeometry(R * .2, R * .23, w * .2, 24).rotateZ(-PI / 2).translate(w * .36, 0, 0), 3, .58, .7)); L.push(fin(new T.CylinderGeometry(R * .085, R * .095, w * .06, 20).rotateZ(-PI / 2).translate(w * .48, 0, 0), 3, .5, .7)); for (let k = 0; k < 4; k++) L.push(fin(new T.CylinderGeometry(R * .034, R * .034, w * .05, 8).rotateZ(PI / 2).translate(w * .47, R * .155, 0).rotateX(k * PI / 2), 3, .06, .5));
  } return mergeGeometries(L);
}
const joy = A => [1, -1].flatMap(s => A.wz.map((z, i) => ({ s, z, f: i === 0, x: s * (A.W / 2 - A.wr * .3 - .028) })));
export function avtoGeo(id, lod = 1) {
  const key = id + lod; if (cache[key]) return cache[key]; const A = lib[ID[id]]; A.uw = [(A.L / 2 - A.wz[0]) / A.L, 0, A.wr / A.L, A.wr / A.H * 340 / 1024]; A.uw[1] = (1 - A.wr / A.H) * 340 / 1024;
  const L = [fin(A.g[lod < 1 ? 1 : 0].clone(), 0)], y = A.H * .715, z = A.wz[0] - .66, ko = (r, a) => { const g = new T.SphereGeometry(1, lod < 1 ? 8 : 20, lod < 1 ? 5 : 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = v => Math.sign(v) * Math.pow(Math.abs(v), .78); p.setXYZ(i, f(p.getX(i)), f(p.getY(i)), f(p.getZ(i))); } g.scale(...r).translate(...a); g.computeVertexNormals(); return g; };
  for (const s of [1, -1]) { const X = s * (A.W / 2 + .02); L.push(fin(ko([.1, .072, .075], [X, y + .018, z]), 2), fin(ko([.103, .045, .078], [X, y - .032, z]), 3, .03, 0), fin(new T.BoxGeometry(.16, .042, .085).rotateZ(s * .12).translate(s * (A.W / 2 - .1), y - .052, z + .02), 3, .03, 0)); if (lod === 1) L.push(fin(new T.CircleGeometry(1, 24).scale(.086, .058, 1).rotateY(PI).translate(X, y + .006, z - .078), 3, .45, 1)); }
  if (lod === 1) { const a = A.L * .032, h = A.H * .978; L.push(fin(new T.CylinderGeometry(.0025, .004, .24, 5).translate(0, .12, 0).rotateX(-.86).translate(0, h + .02, a), 3, .03, 0), fin(new T.SphereGeometry(1, 10, 6).scale(.02, .024, .04).translate(0, h, a), 3, .03, 0)); }
  const w = gildirak(A, lod); if (lod < 1) for (const j of joy(A)) L.push(w.clone().rotateY(j.s < 0 ? PI : 0).translate(j.x, A.wr, j.z));
  const g = mergeGeometries(L); g.computeBoundingSphere(); return cache[key] = { paint: g, wheel: w, rest: null, lamp: null };
}
export function avtoMat(id, color) {
  const A = lib[ID[id]], m = new T.MeshStandardMaterial({ color, vertexColors: true, roughness: .3, metalness: .1, envMapIntensity: 1.15 }), n = v => v.toFixed(4); m.userData.u = { tormoz: { value: 0 }, tun };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u, { rasm: { value: A.map }, niqob: { value: A.mask } });
    s.vertexShader = 'attribute vec3 q;varying vec3 vQ,vP,vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=q;vP=position;vO=normal;');
    s.fragmentShader = `varying vec3 vQ,vP,vO;uniform sampler2D rasm,niqob;uniform float tormoz,tun;vec3 nq,ch;float ds;
vec2 ic(vec2 t,vec4 r){return r.xy+clamp(t,.004,.996)*r.zw;}
` + s.fragmentShader.replace('#include <color_fragment>', `
      ch=vec3(0.);ds=0.;nq=vec3(1.,0.,0.);
      if(vQ.x<.5){ vec3 o=normalize(vO),a=abs(o); a.y*=step(0.,o.y); a.y*=1.-.45*smoothstep(${n(A.L / 2 - .95)},${n(A.L / 2 - .7)},abs(vP.z)); a.z*=vP.y>${n(A.H * .7)}?.55:1.12; vec3 w=pow(a,vec3(9.));w/=w.x+w.y+w.z+1e-5;
        float u=(${n(A.L / 2)}-vP.z)/${n(A.L)},t=1.-vP.y/${n(A.H)},x=vP.x/${n(A.W)};
        vec2 us=ic(vec2(u,t),vec4(0.,0.,1.,.33203)),uy=ic(vec2(u,.5+x),vec4(0.,.33203,1.,.29297)),uz=ic(vec2(o.z>0.?.5+x:.5-x,t),vec4(o.z>0.?0.:.5,.625,.5,.375));
        vec3 c=texture2D(rasm,us).rgb*w.x+texture2D(rasm,uy).rgb*w.y+texture2D(rasm,uz).rgb*w.z; nq=texture2D(niqob,us).rgb*w.x+texture2D(niqob,uy).rgb*w.y+texture2D(niqob,uz).rgb*w.z;
        vec3 body=diffuse*vColor*min(c/.62,vec3(1.35)); vec3 k=mix(c,body,nq.r); float g=smoothstep(.35,.65,nq.g); k=mix(k,vec3(.012,.018,.019)+c*.07,g); nq.g=g;
        float d=min(length(vP.zy-vec2(${n(A.wz[0])},${n(A.wr)})),length(vP.zy-vec2(${n(A.wz[1])},${n(A.wr)}))); d-=.045*(1.-smoothstep(.5,.75,a.x)); float ich=max(1.-smoothstep(${n(A.wr * 1.17 - .02)},${n(A.wr * 1.17)},d),smoothstep(-.55,-.8,o.y)); k=mix(k,vec3(.008),ich); nq.r*=1.-ich;
        float ol=step(0.,vP.z); ch=c*nq.b*(ol>.5?vec3(.25+tun*2.2):vec3(1.,.25,.2)*(.12+tun*.6+tormoz*2.6)); ch*=1.-ich; ds=ich; diffuseColor.rgb=k; }
      else if(vQ.x<1.5){ diffuseColor.rgb=texture2D(rasm,vQ.yz).rgb; nq.r=0.; }
      else if(vQ.x<2.5) diffuseColor.rgb=diffuse*vColor;
      else { diffuseColor.rgb=vec3(vQ.y); nq=vec3(0.,vQ.z>.9?1.:0.,0.); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.42,.27,nq.r),.06,nq.g);roughnessFactor=mix(roughnessFactor,1.,ds);if(vQ.x>2.5)roughnessFactor=vQ.z>.9?.04:mix(.75,.3,vQ.z);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vQ.x>2.5?vQ.z:mix(.05,.22,nq.r)*(1.-nq.g)*(1.-ds);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=ch;');
  }; m.customProgramCacheKey = () => 'avto' + ID[id]; return m;
}
export function avtoMesh(id, color) { // children[0] - kuzov; g'ildiraklar alohida aylanadi va buriladi
  const g = avtoGeo(id), A = lib[ID[id]], m = avtoMat(id, color), o = new T.Group, b = new T.Mesh(g.paint, m); b.castShadow = b.receiveShadow = true; o.add(b); o.userData.w = joy(A).map(j => { const h = new T.Group, w = new T.Mesh(g.wheel, m), r = new T.Group; w.rotation.y = j.s < 0 ? PI : 0; r.add(w); h.add(r); h.position.set(j.x, A.wr, j.z); h.userData = { f: j.f }; w.castShadow = true; o.add(h); return h; });
  o.userData.yur = (d, st = 0, t = 0) => { for (const h of o.userData.w) { h.children[0].rotation.x = (h.children[0].rotation.x + d / A.wr) % (2 * PI); if (h.userData.f) h.rotation.y = st; } m.userData.u.tormoz.value += (t - m.userData.u.tormoz.value) * .3; }; return o;
}
