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
    lathe(V([.7, .47], [.69, .5], [.655, .49], [.645, .42]), .42, .45); lathe(V([.645, .42], [.62, .05]), .05, 0); L.push(fin(new T.CircleGeometry(R * .63, 32).rotateY(PI / 2).translate(w * .06, 0, 0), 3, .015, 0)); L.push(fin(new T.CylinderGeometry(R * .42, R * .42, .02, 32).rotateZ(PI / 2).translate(w * .1, 0, 0), 3, .04, .1));
    for (let k = 0; k < 12; k++) { const g = new T.CylinderGeometry(R * .034, R * .044, R * .52, 4, 1).rotateY(PI / 4).scale(.75, 1, 1.15).translate(w * .4, R * .39, 0).rotateX((k + .5) * PI / 6); L.push(fin(g.toNonIndexed(), 3, .4, .45)); L.at(-1).computeVertexNormals(); }
    L.push(fin(new T.CylinderGeometry(R * .2, R * .23, w * .2, 24).rotateZ(-PI / 2).translate(w * .36, 0, 0), 3, .38, .45)); L.push(fin(new T.CylinderGeometry(R * .085, R * .095, w * .06, 20).rotateZ(-PI / 2).translate(w * .48, 0, 0), 3, .33, .45)); for (let k = 0; k < 4; k++) L.push(fin(new T.CylinderGeometry(R * .034, R * .034, w * .05, 8).rotateZ(PI / 2).translate(w * .47, R * .155, 0).rotateX(k * PI / 2), 3, .06, .5));
  } return mergeGeometries(L);
}
const joy = A => [1, -1].flatMap(s => A.wz.map((z, i) => ({ s, z, f: i === 0, x: s * (A.W / 2 - A.wr * .3 - .028) })));
export function avtoGeo(id, lod = 1) {
  const key = id + lod; if (cache[key]) return cache[key]; const A = lib[ID[id]]; A.uw = [(A.L / 2 - A.wz[0]) / A.L, 0, A.wr / A.L, A.wr / A.H * 340 / 1024]; A.uw[1] = (1 - A.wr / A.H) * 340 / 1024;
  const L = [fin(A.g[lod < 1 ? 1 : 0].clone(), 0)], y = A.H * .715, z = A.wz[0] - .66;
  for (const s of [1, -1]) { // ko'zgu: ustki yarmi bo'yoq rangida, pasti qora, orqasi tekis oyna
    const g = quti([.108, .078, .085], [0, 0, 0], .66, lod < 1 ? 5 : 16), p = g.attributes.position, X = s * (A.W / 2 + .035); for (let i = 0; i < p.count; i++) { const a = p.getX(i) / .108, b = p.getY(i); p.setXYZ(i, s * p.getX(i), b * (1 - .22 * a * a) + (b < 0 ? .02 * a : -.012 * a), Math.max(p.getZ(i), -.05) * (1 - .25 * Math.max(a, 0)) - .02 * a); } if (s < 0) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; } g.computeVertexNormals(); g.translate(X, y - .005, z); const f = fin(g, 2), q = f.attributes.q, yy = f.attributes.position; for (let i = 0; i < q.count; i++) if (yy.getY(i) < y - .02) q.setXYZ(i, 3, .025, 0); L.push(f);
    L.push(fin(quti([.07, .028, .05], [s * (A.W / 2 - .075), y - .058, z + .005], .6, 6), 3, .02, 0)); if (lod === 1) L.push(fin(new T.CircleGeometry(1, 28).scale(.088, .058, 1).rotateY(PI).translate(X, y - .004, z - .074), 3, .2, .35)); }
  if (lod === 1) { const a = A.L * .032, h = A.H * .978; L.push(fin(new T.CylinderGeometry(.0025, .004, .24, 5).translate(0, .12, 0).rotateX(-.86).translate(0, h + .02, a), 3, .03, 0), fin(new T.SphereGeometry(1, 10, 6).scale(.02, .024, .04).translate(0, h, a), 3, .03, 0)); }
  if (lod === 1) { const e = (r, c, d) => fin(new T.CylinderGeometry(r, r, .13, 18).rotateX(PI / 2).translate(.5, .245, -A.L / 2 + .19 - d), 3, c, c > .1 ? .6 : 0); L.push(e(.034, .07, 0), e(.027, .004, .002)); } // tutun trubasi
  const w = gildirak(A, lod); if (lod < 1) for (const j of joy(A)) L.push(w.clone().rotateY(j.s < 0 ? PI : 0).translate(j.x, A.wr, j.z));
  const g = mergeGeometries(L); g.computeBoundingSphere(); return cache[key] = { paint: g, wheel: w, ich: lod === 1 ? salon(A) : null, rest: null, lamp: null };
}
const n = v => v.toFixed(4), proj = A => `vec3 o=normalize(vO),a=abs(o); a.y*=step(0.,o.y); a.y*=1.-.45*smoothstep(${n(A.L / 2 - .95)},${n(A.L / 2 - .7)},abs(vP.z)); a.z*=vP.y>${n(A.H * .7)}?.55:(vP.z<0.?.92:1.12); vec3 w=pow(a,vec3(9.));w/=w.x+w.y+w.z+1e-5;
        float u=(${n(A.L / 2)}-vP.z)/${n(A.L)},t=1.-vP.y/${n(A.H)},x=vP.x/${n(A.W)};
        vec2 us=ic(vec2(u,t),vec4(0.,0.,1.,.33203)),uy=ic(vec2(u,.5+x),vec4(0.,.33203,1.,.29297)),uz=ic(vec2(o.z>0.?.5+x:.5-x,t),vec4(o.z>0.?0.:.5,.625,.5,.375));
        vec3 c=texture2D(rasm,us).rgb*w.x+texture2D(rasm,uy).rgb*w.y+texture2D(rasm,uz).rgb*w.z; nq=texture2D(niqob,us).rgb*w.x+texture2D(niqob,uy).rgb*w.y+texture2D(niqob,uz).rgb*w.z;`;
export function avtoMat(id, color, ochiq = false) { // ochiq: oynasi teshik, ichi ko'rinadi
  const A = lib[ID[id]], m = new T.MeshStandardMaterial({ color, vertexColors: true, roughness: .2, metalness: .1, envMapIntensity: 1, side: ochiq ? T.DoubleSide : T.FrontSide }) ; m.userData.u = { tormoz: { value: 0 }, tun };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u, { rasm: { value: A.map }, niqob: { value: A.mask } });
    s.vertexShader = 'attribute vec3 q;varying vec3 vQ,vP,vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=q;vP=position;vO=normal;');
    s.fragmentShader = `varying vec3 vQ,vP,vO;uniform sampler2D rasm,niqob;uniform float tormoz,tun;vec3 nq,ch;float ds;
vec2 ic(vec2 t,vec4 r){return r.xy+clamp(t,.004,.996)*r.zw;}
` + s.fragmentShader.replace('#include <color_fragment>', `
      ch=vec3(0.);ds=0.;nq=vec3(1.,0.,0.);
      if(vQ.x<.5){ ${proj(A)}
        vec3 body=diffuse*vColor*min(c/.62,vec3(1.16)); nq.r=smoothstep(.08,.45,nq.r); vec3 k=mix(c,body,nq.r); k=mix(pow(k,vec3(1.18))*.78,k,nq.r); float g=smoothstep(.35,.65,nq.g); ${ochiq ? 'if(g>.5)discard;g=0.;' : 'k=mix(k,vec3(.03,.038,.038)+c*.16,g);'} nq.g=g;
        float d=min(length(vP.zy-vec2(${n(A.wz[0])},${n(A.wr)})),length(vP.zy-vec2(${n(A.wz[1])},${n(A.wr)}))); d-=.045*(1.-smoothstep(.5,.75,a.x)); float ich=max(1.-smoothstep(${n(A.wr * 1.17 - .02)},${n(A.wr * 1.17)},d),max(vP.z<-1.5?smoothstep(-.93,-.99,o.y):smoothstep(-.75,-.92,o.y),(1.-smoothstep(.215,.24,vP.y))*step(abs(vP.z),1.))); k=mix(k,vec3(.008),ich); nq.r*=1.-ich;
        float ol=step(0.,vP.z); ch=c*nq.b*(ol>.5?vec3(.04+tun*2.2):vec3(1.,.4,.35)*(.24+tun*.6+tormoz*2.6)); ch*=1.-ich; ds=ich; ${ochiq ? 'if(!gl_FrontFacing){k=vP.y>1.3?vec3(.42):vec3(.035,.037,.04);ch=vec3(0.);ds=1.;}' : ''} diffuseColor.rgb=k; }
      else if(vQ.x<1.5){ diffuseColor.rgb=texture2D(rasm,vQ.yz).rgb; nq.r=0.; }
      else if(vQ.x<2.5) diffuseColor.rgb=diffuse*vColor;
      else { diffuseColor.rgb=vec3(vQ.y); nq=vec3(0.,0.,0.); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.42,.27,nq.r),.06,nq.g);roughnessFactor=mix(roughnessFactor,1.,ds);if(vQ.x>2.5)roughnessFactor=mix(.75,.12,vQ.z);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vQ.x>2.5?vQ.z:mix(.05,.22,nq.r)*(1.-nq.g)*(1.-ds);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=ch;');
  }; m.customProgramCacheKey = () => 'avto' + ID[id] + ochiq; return m;
}
function oynaMat(id) { // faqat oyna joylari qoladi: shaffof, qiya qaralganda osmonni ko'proq qaytaradi
  const A = lib[ID[id]]; if (A.om) return A.om; const m = A.om = new T.MeshStandardMaterial({ color: 0x1c2a28, roughness: .05, metalness: 0, envMapIntensity: .9, transparent: true, depthWrite: false });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { rasm: { value: A.map }, niqob: { value: A.mask } }); s.vertexShader = 'varying vec3 vP,vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vO=normal;');
    s.fragmentShader = `varying vec3 vP,vO;uniform sampler2D rasm,niqob;vec2 ic(vec2 t,vec4 r){return r.xy+clamp(t,.004,.996)*r.zw;}\n` + s.fragmentShader.replace('#include <color_fragment>', `vec3 nq;{ ${proj(A)} } if(smoothstep(.35,.65,nq.g)<.5)discard; float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.); diffuseColor.a=mix(.24,.8,fr);`); };
  m.customProgramCacheKey = () => 'oyna' + ID[id]; return m;
}
const quti = (r, a, e = .45, k = 14) => { const g = new T.SphereGeometry(1, k + 6, k), p = g.attributes.position, f = v => Math.sign(v) * Math.pow(Math.abs(v), e); for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)), f(p.getY(i)), f(p.getZ(i))); g.scale(...r); g.computeVertexNormals(); return g.translate(...a); };
function salon(A) { // o'rindiqlar, panel, rul. Rul chapda (+X)
  const L = [], ad = (g, c, m = 0) => L.push(fin(g, 3, c, m)), M = A.wz[0], z0 = M - 1.42;
  const orin = (x, z, w) => { ad(quti([w, .09, .27], [x, .44, z + .05]), .075); ad(quti([w, .33, .075], [0, 0, 0]).rotateX(-.24).translate(x, .77, z - .27), .075); };
  for (const x of [.37, -.37]) { orin(x, z0, .25); ad(quti([.135, .095, .05], [x, 1.19, z0 - .37], .6), .065); ad(new T.CylinderGeometry(.007, .007, .14, 6).translate(x + .05, 1.08, z0 - .35), .3, .7); ad(new T.CylinderGeometry(.007, .007, .14, 6).translate(x - .05, 1.08, z0 - .35), .3, .7); }
  orin(0, z0 - .92, .66); for (const x of [.4, -.4]) ad(quti([.13, .075, .05], [x, 1.12, z0 - 1.28], .6), .06);
  ad(quti([.7, .13, .24], [0, .86, M - .62], .4), .05); ad(quti([.13, .22, .12], [0, .7, M - .82], .4), .07); ad(quti([.17, .06, .1], [.37, .98, M - .76], .6), .04); ad(quti([.1, .1, .45], [0, .42, z0 + .1], .4), .05);
  const R = new T.TorusGeometry(.185, .016, 10, 36), rul = g => g.rotateX(.42).translate(.37, .93, M - .98); ad(rul(R), .025); ad(rul(quti([.06, .05, .025], [0, 0, 0], .6)), .035); for (const a of [0, PI, -PI / 2]) ad(rul(new T.BoxGeometry(.15, .03, .014).translate(.1, 0, 0).rotateZ(a)), .035);
  ad(quti([.12, .035, .015], [0, 1.27, M - 1.02], .6), .03); ad(new T.BoxGeometry(A.W * .86, .03, 2.5).translate(0, .3, z0 - .35), .03); ad(quti([.2, .03, .05], [0, 1.02, z0 - 1.5], .5, 8), .02); ad(new T.BoxGeometry(A.W * .72, .03, .3).translate(0, .98, z0 - 1.42), .06); return mergeGeometries(L);
}

export function avtoMesh(id, color) { // children[0] - kuzov; g'ildiraklar alohida aylanadi va buriladi
  const g = avtoGeo(id), A = lib[ID[id]], m = avtoMat(id, color, true), o = new T.Group, b = new T.Mesh(g.paint, m); b.castShadow = b.receiveShadow = true; o.add(b); o.userData.w = joy(A).map(j => { const h = new T.Group, w = new T.Mesh(g.wheel, m), r = new T.Group; w.rotation.y = j.s < 0 ? PI : 0; r.add(w); h.add(r); h.position.set(j.x, A.wr, j.z); h.userData = { f: j.f }; w.castShadow = true; o.add(h); return h; });
  const ich = new T.Mesh(g.ich, m), oy = new T.Mesh(A.g[0], oynaMat(id)); oy.renderOrder = 2; o.add(ich, oy);
  o.userData.yur = (d, st = 0, t = 0) => { for (const h of o.userData.w) { h.children[0].rotation.x = (h.children[0].rotation.x + d / A.wr) % (2 * PI); if (h.userData.f) h.rotation.y = st; } m.userData.u.tormoz.value += (t - m.userData.u.tormoz.value) * .3; }; return o;
}
