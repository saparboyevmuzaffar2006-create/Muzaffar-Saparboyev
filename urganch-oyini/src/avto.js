// Rasmdan yasalgan mashinalar (tools/mashina/yasa.py). Kuzov bitta mesh: yon, old, orqa va tepa rasmlar unga to'rt tomondan tushiriladi,
// bo'yoq joylari esa tanlangan rangga ko'paytiriladi. Shuning uchun mashinani istalgan rangga bo'yash mumkin.
import * as T from 'three';
import { fayl, yengil } from './fayl.js';
import { rasm as siqRasm } from './siq.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const { PI } = Math, ID = { amu: 'kob', shovot: 'neksiya', qumri: 'matiz', karvon: 'damas', sarbon: 'laseti', jayhun: 'treker', malika: 'malibu', laylak: 'tiko', karvonyuk: 'labo', ipak: 'monza', humo: 'oniks', bahor: 'k5', arslon: 'e34', bars: 'g20', qoplon: 'm5', burgut: 'm4', jayron: 'x5', sulton: 'g70', oqqush: 'cls', shohona: 's' }, lib = {}, cache = {}, kut = {};
export const tun = { value: 0 }; // tunda chiroqlar yonadi
export const ozTun = { value: 0 }; // o'yinchining o'z mashinasi: farani o'zi yoqadi
export const avtoBor = id => !!ID[id];
const BASE = 'assets/car/', tl = new T.TextureLoader, rasm = (n, s) => (s ? siqRasm(BASE + n + '.webp', { srgb: true }) : tl.loadAsync(fayl(BASE + n + '.webp')).then(t => { yengil(t); t.flipY = false; return t; })).then(t => { t.anisotropy = 8; return t; });
// Telefon xotirasi uchun: hamma mashinaga kichik rasm (1024), faqat o'yinchining o'z mashinasiga katta rasm (2048) yuklanadi. Fayllar kerak bo'lganda olinadi.
const ol = k => kut[k] ??= Promise.all([fetch(fayl(BASE + k + '.json')).then(r => r.json()), fetch(fayl(BASE + k + '.bin')).then(r => r.arrayBuffer()), rasm(k + '_k', 1), rasm(k + '_km')]).then(([j, b, map, mask]) => { let o = 0; j.g = j.lod.map(([n, f]) => { const g = new T.BufferGeometry, p = new Int16Array(b, o, n * 3), a = new Float32Array(n * 3); for (let i = 0; i < a.length; i++) a[i] = p[i] / 32767 * 4; o += n * 6; g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(b, o, n * 3), v => v / 127), 3)); o += n * 3; o += (4 - o % 4) % 4; g.setIndex(new T.BufferAttribute(Uint32Array.from(new Uint16Array(b, o, f * 3)), 1)); o += f * 6; o += (4 - o % 4) % 4; return g; }); return lib[k] = { ...j, map, mask }; }).catch(e => { delete kut[k]; throw e; });
export const loadAvto = (ids, step = () => {}) => Promise.all(ids.map(id => ol(ID[id]).then(step)));
let katta = null; // { k, map, mask }: bir vaqtda faqat bitta
const tozala = () => { if (katta) { katta.map.dispose(); katta.mask.dispose(); katta = null; } };
// q: x - turi (0 kuzov, 1 rasm bo'lagi, 2 sof bo'yoq, 3 kulrang detal), y/z - uv yoki (yorug'lik, metall)
const fin = (g, t, a = 0, b = 0) => { g = g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()]); g.deleteAttribute('uv'); const n = g.attributes.position.count, q = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.set([t, a, b], i * 3); g.setAttribute('q', new T.BufferAttribute(q, 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return g; };
function gildirak(A, lod) { // o'qi X bo'yicha, tashqi tomoni +X
  const R = A.wr, w = R * .6, L = [], V = (...a) => a.map(v => new T.Vector2(v[0] * R, v[1] * w)), seg = lod < 1 ? 16 : 40, lathe = (p, s, m) => L.push(fin(new T.LatheGeometry(p, seg).rotateZ(-PI / 2), 3, s, m));
  lathe(V([.6, -.5], [.93, -.5], [.985, -.4], [1, -.25], [1, .25], [.985, .4], [.93, .49], [.8, .52], [A.hub ? A.rim * .985 : .7, .47]), .022, 0);
  if (A.hub) { // disk rasmdan: chetidagi halqa bo'rtgan, o'rtasi ichkariga kirgan
    const rr = A.rim * R, n = lod < 1 ? 18 : 48, P = lod < 1 ? [[0, .42], [1, .46]] : [[0, .47], [.17, .46], [.24, .39], [.55, .37], [.84, .41], [.92, .47], [1, .485]], g = new T.LatheGeometry(P.map(v => new T.Vector2(Math.max(v[0] * rr, 1e-4), v[1] * w)), n).rotateZ(-PI / 2), p = g.attributes.position, f = fin(g, 1), q = f.attributes.q; for (let i = 0; i < p.count; i++) q.setXYZ(i, 1, A.hub[0] - p.getZ(i) / rr * A.hub[2], (A.hub[1] - p.getY(i) / rr * A.hub[3]) * 680 / 2048); L.push(f); if (lod >= 1) lathe(V([A.rim * .985, .47], [A.rim, .5], [A.rim * 1.015, .47]), .3, .5); return mergeGeometries(L);
  }
  if (lod < 1) { const g = new T.CircleGeometry(R * .7, 16).rotateY(PI / 2).translate(w * .47, 0, 0), p = g.attributes.position, f = fin(g, 1), q = f.attributes.q; for (let i = 0; i < p.count; i++) q.setXYZ(i, 1, A.uw[0] - p.getZ(i) / R * A.uw[2], A.uw[1] - p.getY(i) / R * A.uw[3]); L.push(f); }
  else {
    lathe(V([.7, .47], [.69, .5], [.655, .49], [.645, .42]), .42, .45); lathe(V([.645, .42], [.62, .05]), .05, 0); L.push(fin(new T.CircleGeometry(R * .63, 32).rotateY(PI / 2).translate(w * .06, 0, 0), 3, .015, 0)); L.push(fin(new T.CylinderGeometry(R * .42, R * .42, .02, 32).rotateZ(PI / 2).translate(w * .1, 0, 0), 3, .04, .1));
    for (let k = 0; k < 12; k++) { const g = new T.CylinderGeometry(R * .034, R * .044, R * .52, 4, 1).rotateY(PI / 4).scale(.75, 1, 1.15).translate(w * .4, R * .39, 0).rotateX((k + .5) * PI / 6); L.push(fin(g.toNonIndexed(), 3, .4, .45)); L.at(-1).computeVertexNormals(); }
    L.push(fin(new T.CylinderGeometry(R * .2, R * .23, w * .2, 24).rotateZ(-PI / 2).translate(w * .36, 0, 0), 3, .38, .45)); L.push(fin(new T.CylinderGeometry(R * .085, R * .095, w * .06, 20).rotateZ(-PI / 2).translate(w * .48, 0, 0), 3, .33, .45)); for (let k = 0; k < 4; k++) L.push(fin(new T.CylinderGeometry(R * .034, R * .034, w * .05, 8).rotateZ(PI / 2).translate(w * .47, R * .155, 0).rotateX(k * PI / 2), 3, .06, .5));
  } return mergeGeometries(L);
}
const joy = A => [1, -1].flatMap(s => A.wz.map((z, i) => ({ s, z, f: i === 0, x: s * (A.W / 2 - A.wr * .3 - .028) })));
function kopGeo(A, lod) { // yangi mashinalar: ko'zgu joyi, kattaligi va rangi ham rasmdan o'lchangan
  const L = [fin(A.g[lod < 1 ? 1 : 0].clone(), 0)], [mx, my, mz, rx, ry, col] = A.mir, e = A.kz > .9 ? .4 : .62, rz = Math.min(.085, ry * .9);
  for (const s of [1, -1]) {
    const g = quti([rx, ry, rz], [0, 0, 0], e, lod < 1 ? 5 : 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / rx, b = p.getY(i); p.setXYZ(i, s * p.getX(i), b * (1 - .2 * a * a * (e > .5)) , Math.max(p.getZ(i), -rz * .6) * (1 - .25 * Math.max(a, 0)) - .02 * a); } if (s < 0) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; }
    g.computeVertexNormals(); g.translate(s * mx, my, mz); const f = fin(g, col ? 2 : 3, col ? 0 : .03, 0), q = f.attributes.q, yy = f.attributes.position; if (col === 1) for (let i = 0; i < q.count; i++) if (yy.getY(i) < my - ry * .25) q.setXYZ(i, 3, .025, 0); L.push(f);
    const ix = Math.max(mx - rx - .06, .3); L.push(fin(quti([Math.max((mx - ix) / 2, .03) + .02, Math.min(.024, ry * .4), .035], [s * (mx + ix) / 2, my - ry * .72, mz], .6, 6), 3, .02, 0)); if (lod === 1) L.push(fin(new T.CircleGeometry(1, 28).scale(rx * .84, ry * .8, 1).rotateY(PI).translate(s * mx, my, mz - rz * .6 - .012), 3, .2, .35)); }
  if (lod === 1 && A.rails) for (const s of [1, -1]) L.push(fin(quti([.018, .014, A.L * .15], [s * A.W * .315, A.H - .022, -A.L * .16], .5, 6), 3, .22, .5), fin(quti([.022, .03, .1], [s * A.W * .315, A.H - .045, -A.L * .03], .6, 6), 3, .03, 0), fin(quti([.022, .03, .1], [s * A.W * .315, A.H - .05, -A.L * .29], .6, 6), 3, .03, 0));
  if (A.bed) { const [z, , fl] = A.bed, c = .035, q = (w, h, d, x, y, zz) => L.push(fin(new T.BoxGeometry(w, h, d).translate(x, y, zz), 2)); for (const s of [1, -1]) { q(c, A.H - fl + .03, c, s * .36, (A.H + fl) / 2, z - .06); q(c, A.H - fl + .03, c, s * .6, (A.H + fl) / 2, z - .06); } q(1.24, c, c, 0, A.H + .03, z - .06); q(1.24, c, c, 0, A.H * .73, z - .06); }
  const w = gildirak(A, lod); if (lod < 1) for (const j of joy(A)) L.push(w.clone().rotateY(j.s < 0 ? PI : 0).translate(j.x, A.wr, j.z));
  const g = mergeGeometries(L); g.computeBoundingSphere(); return { paint: g, wheel: w, ich: lod === 1 ? salon(A) : null, rest: null, lamp: null };
}
export function avtoGeo(id, lod = 1) {
  const key = id + lod; if (cache[key]) return cache[key]; const A = lib[ID[id]]; if (A.mir) return cache[key] = kopGeo(A, lod); A.uw = [(A.L / 2 - A.wz[0]) / A.L, 0, A.wr / A.L, A.wr / A.H * 340 / 1024]; A.uw[1] = (1 - A.wr / A.H) * 340 / 1024;
  const L = [fin(A.g[lod < 1 ? 1 : 0].clone(), 0)], y = A.H * .715, z = A.wz[0] - .66;
  for (const s of [1, -1]) { // ko'zgu: ustki yarmi bo'yoq rangida, pasti qora, orqasi tekis oyna
    const g = quti([.108, .078, .085], [0, 0, 0], .66, lod < 1 ? 5 : 16), p = g.attributes.position, X = s * (A.W / 2 + .035); for (let i = 0; i < p.count; i++) { const a = p.getX(i) / .108, b = p.getY(i); p.setXYZ(i, s * p.getX(i), b * (1 - .22 * a * a) + (b < 0 ? .02 * a : -.012 * a), Math.max(p.getZ(i), -.05) * (1 - .25 * Math.max(a, 0)) - .02 * a); } if (s < 0) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; } g.computeVertexNormals(); g.translate(X, y - .005, z); const f = fin(g, 2), q = f.attributes.q, yy = f.attributes.position; for (let i = 0; i < q.count; i++) if (yy.getY(i) < y - .02) q.setXYZ(i, 3, .025, 0); L.push(f);
    L.push(fin(quti([.07, .028, .05], [s * (A.W / 2 - .075), y - .058, z + .005], .6, 6), 3, .02, 0)); if (lod === 1) L.push(fin(new T.CircleGeometry(1, 28).scale(.088, .058, 1).rotateY(PI).translate(X, y - .004, z - .074), 3, .2, .35)); }
  if (lod === 1) { const a = A.L * .032, h = A.H * .978; L.push(fin(new T.CylinderGeometry(.0025, .004, .24, 5).translate(0, .12, 0).rotateX(-.86).translate(0, h + .02, a), 3, .03, 0), fin(new T.SphereGeometry(1, 10, 6).scale(.02, .024, .04).translate(0, h, a), 3, .03, 0)); }
  if (lod === 1) { const e = (r, c, d) => fin(new T.CylinderGeometry(r, r, .13, 18).rotateX(PI / 2).translate(.5, .245, -A.L / 2 + .19 - d), 3, c, c > .1 ? .6 : 0); L.push(e(.034, .07, 0), e(.027, .004, .002)); } // tutun trubasi
  const w = gildirak(A, lod); if (lod < 1) for (const j of joy(A)) L.push(w.clone().rotateY(j.s < 0 ? PI : 0).translate(j.x, A.wr, j.z));
  const g = mergeGeometries(L); g.computeBoundingSphere(); return cache[key] = { paint: g, wheel: w, ich: lod === 1 ? salon(A) : null, rest: null, lamp: null };
}
const UN = A => ({ uS: { value: new T.Vector3(A.L, A.H, A.W) }, uZ: { value: new T.Vector4(A.wz[0], A.wz[1], A.wr, A.kz ?? .55) }, uB: { value: A.bed ? A.bed[2] - .04 : 9 }, uR: { value: A.rz ?? .92 } }), UD = 'uniform vec3 uS;uniform vec4 uZ;uniform float uB,uR;', PR = `vec3 o=normalize(vO),a=abs(o); a.y*=step(0.,o.y); a.y*=1.-.45*smoothstep((uS.x*.5-.95),(uS.x*.5-.7),abs(vP.z)); a.z*=vP.y>uS.y*.7?uZ.w:(vP.z<0.?uR:1.12); vec3 w=pow(a,vec3(9.));w/=w.x+w.y+w.z+1e-5;
        float u=(uS.x*.5-vP.z)/uS.x,t=1.-vP.y/uS.y,x=vP.x/uS.z;
        vec2 us=ic(vec2(u,t),vec4(0.,0.,1.,.33203)),uy=ic(vec2(u,.5+x),vec4(0.,.33203,1.,.29297)),uz=ic(vec2(o.z>0.?.5+x:.5-x,t),vec4(o.z>0.?0.:.5,.625,.5,.375));
        vec3 c=texture2D(rasm,us).rgb*w.x+texture2D(rasm,uy).rgb*w.y+texture2D(rasm,uz).rgb*w.z; nq=texture2D(niqob,us).rgb*w.x+texture2D(niqob,uy).rgb*w.y+texture2D(niqob,uz).rgb*w.z;`;
export function avtoMat(id, color, ochiq = false) { // ochiq: oynasi teshik, ichi ko'rinadi
  const A = lib[ID[id]], m = new T.MeshStandardMaterial({ color, vertexColors: true, roughness: .2, metalness: .1, envMapIntensity: 1, side: ochiq ? T.DoubleSide : T.FrontSide }) ; m.userData.u = { tormoz: { value: 0 }, kir: { value: 0 }, zar: { value: 0 }, tun, ...UN(A), rasm: { value: A.map }, niqob: { value: A.mask } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = 'attribute vec3 q;varying vec3 vQ,vP,vO;uniform float zar;uniform vec3 uS;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=q;vP=position;vO=normal;if(zar>.01&&q.x<.5){float e=smoothstep(uS.x*.27,uS.x*.5,abs(position.z));transformed-=normal*zar*.12*e*(.45+.55*sin(position.x*7.3+position.y*11.)*sin(position.z*9.1+position.x*3.7));}');
    s.fragmentShader = `varying vec3 vQ,vP,vO;uniform sampler2D rasm,niqob;uniform float tormoz,tun,kir,zar;${UD}vec3 nq,ch;float ds,dq;
vec2 ic(vec2 t,vec4 r){return r.xy+clamp(t,.004,.996)*r.zw;}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
` + s.fragmentShader.replace('#include <color_fragment>', `
      ch=vec3(0.);ds=0.;dq=0.;nq=vec3(1.,0.,0.);
      if(vQ.x<.5){ ${PR}
        vec3 body=diffuse*vColor*min(c/.62,vec3(1.16)); nq.r=smoothstep(.08,.45,nq.r); vec3 k=mix(c,body,nq.r); k=mix(pow(k,vec3(1.18))*.78,k,nq.r); float g=smoothstep(.35,.65,nq.g); ${ochiq ? 'if(g>.5)discard;g=0.;' : 'k=mix(k,vec3(.03,.038,.038)+c*.16,g);'} nq.g=g;
        float d=min(length(vP.zy-vec2(uZ.x,uZ.z)),length(vP.zy-vec2(uZ.y,uZ.z))); d-=.045*(1.-smoothstep(.5,.75,a.x)); float ich=max((1.-smoothstep(uZ.z*1.17-.02,uZ.z*1.17,d))*(1.-step(uB,vP.y)),max(vP.z<uZ.y-.21?smoothstep(-.93,-.99,o.y):smoothstep(-.75,-.92,o.y),(1.-smoothstep(.215,.24,vP.y))*step(abs(vP.z),1.))); k=mix(k,vec3(.008),ich); nq.r*=1.-ich;
        float ol=step(0.,vP.z); ch=c*nq.b*(ol>.5?vec3(.04+tun*2.2):vec3(1.,.4,.35)*(.24+tun*.6+tormoz*2.6)); ch*=1.-ich; ds=ich; ${ochiq ? 'if(!gl_FrontFacing){k=vP.y>uS.y*.86?vec3(.42):vec3(.035,.037,.04);ch=vec3(0.);ds=1.;}' : ''} diffuseColor.rgb=k; }
      else if(vQ.x<1.5){ diffuseColor.rgb=texture2D(rasm,vQ.yz).rgb; nq.r=0.; }
      else if(vQ.x<2.5) diffuseColor.rgb=diffuse*vColor;
      else { diffuseColor.rgb=vec3(vQ.y); nq=vec3(0.,0.,0.); }
      if(zar>.01&&vQ.x<.5){ float e=smoothstep(uS.x*.16,uS.x*.48,abs(vP.z)),a1=vn(vec2(vP.z*2.3+vP.x*3.1,vP.y*44.)),a2=vn(vec2(vP.z*3.4+vP.x*2.7,vP.y*5.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.125,.12),max(smoothstep(.93-zar*.32,1.-zar*.18,a1)*.7,smoothstep(.96-zar*.36,1.02-zar*.24,a2)*.55)*e); }
      if(kir>.01&&vP.y<3.){ float n=(vn(vP.zy*vec2(2.7,3.9)+vP.x*2.1)*.6+vn(vP.zy*vec2(9.,13.)+vP.x*8.3)*.4-.5)*1.5; dq=clamp(kir*(1.2-vP.y/uS.y*.75)+n*kir*.5,0.,1.)*(vQ.x>2.5?.45:.86); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.225,.155)*(.9+n*.25),dq); ch*=1.-dq*.6; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.42,.27,nq.r),.06,nq.g);roughnessFactor=mix(roughnessFactor,1.,ds);if(vQ.x>2.5)roughnessFactor=mix(.75,.12,vQ.z);roughnessFactor=mix(roughnessFactor,.92,dq);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vQ.x>2.5?vQ.z:mix(.05,.22,nq.r)*(1.-nq.g)*(1.-ds)*(1.-dq);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=ch;');
  }; m.customProgramCacheKey = () => 'avto' + ochiq; return m;
}
function oynaMat(id) { // faqat oyna joylari qoladi: shaffof, qiya qaralganda osmonni ko'proq qaytaradi
  const A = lib[ID[id]]; if (A.om) return A.om; const m = A.om = new T.MeshStandardMaterial({ color: 0x1c2a28, roughness: .05, metalness: 0, envMapIntensity: .9, transparent: true, depthWrite: false });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, UN(A), { rasm: { value: A.map }, niqob: { value: A.mask } }); s.vertexShader = 'varying vec3 vP,vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vO=normal;');
    s.fragmentShader = `varying vec3 vP,vO;uniform sampler2D rasm,niqob;${UD}vec2 ic(vec2 t,vec4 r){return r.xy+clamp(t,.004,.996)*r.zw;}\n` + s.fragmentShader.replace('#include <color_fragment>', `vec3 nq;{ ${PR} } if(smoothstep(.35,.65,nq.g)<.5)discard; float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.); diffuseColor.a=mix(${A.mir ? '.4' : '.24'},.82,fr);`); };
  m.customProgramCacheKey = () => 'oyna' + !!A.mir; return m;
}
const quti = (r, a, e = .45, k = 14) => { const g = new T.SphereGeometry(1, k + 6, k), p = g.attributes.position, f = v => Math.sign(v) * Math.pow(Math.abs(v), e); for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)), f(p.getY(i)), f(p.getZ(i))); g.scale(...r); g.computeVertexNormals(); return g.translate(...a); };
/** O'rindiqlar (mashina o'lchovida): haydovchi, oldingi o'ng, orqa o'ng, orqa chap. [x, o'tirish balandligi, z, odam o'lchovi] */
function orinlar(A) { const sx = A.mir ? (A.W - .12) / 1.615 : 1, sy = A.mir ? A.H / 1.514 : 1, M = A.mir ? A.mir[2] + .66 : A.wz[0], bir = A.one, sz = !A.mir || bir ? 1 : Math.min(1, (M + A.L / 2 - .5) / 3.05), z0 = M - (bir ? 1.12 : 1.42), q = (x, z) => [x * sx, .5 * sy, A.mir ? M + (z - M) * sz : z, 1]; return [q(.37, z0 - .06), q(-.37, z0 - .06), ...(bir ? [] : [q(-.36, z0 - .98), q(.36, z0 - .98)])]; }
const nurY = new T.Raycaster, nV = new T.Vector3, PAST = new T.Vector3(0, -1, 0);
/** Kuzov ustining balandligi, mashina o'lchovida (tepadan pastga nur). Kuzov hali kelmagan bo'lsa null */
export function kuzovUsti(m, x, z) { const b = m.children[0]; if (!b?.geometry) return null; m.updateMatrixWorld(true); nurY.set(nV.set(x, 3, z).applyMatrix4(m.matrixWorld), PAST); const h = nurY.intersectObject(b, false)[0]; return h ? m.worldToLocal(h.point.clone()).y : null; }
/** O'rindiqda o'tirgan odamning joyi [x, y, z, o'lchov]: boshi tomga tegmaydi. 0 haydovchi, 1 oldingi o'ng, 2 orqa o'ng, 3 orqa chap */
export function orin(m, i) {
  const u = m?.userData; if (!u?.orin) return null; u.orinT ||= u.orin.map(([x, y, z]) => { const R = [.06, -.04, -.14].map(d => kuzovUsti(m, x * .82, z + d)).filter(v => v > 1.05), r = R.length ? Math.min(...R) : u.orinH; if (R.length) u.orinH = r; const t = (r || 1.35) - .05, q = Math.max(.4, Math.min(y, t - .9)); return [x, q, z, Math.max(.78, Math.min(1, (t - q) / .9))]; }); return u.orinT[i] || null;
}
function salon(A) { // o'rindiqlar, panel, rul. Rul chapda (+X)
  const L = [], sx = A.mir ? (A.W - .12) / 1.615 : 1, sy = A.mir ? A.H / 1.514 : 1, M = A.mir ? A.mir[2] + .66 : A.wz[0], bir = A.one, sz = !A.mir || bir ? 1 : Math.min(1, (M + A.L / 2 - .5) / 3.05), ad = (g, c, m = 0) => L.push(fin(A.mir ? g.translate(0, 0, -M).scale(sx, sy, sz).translate(0, 0, M) : g, 3, c, m)), z0 = M - (bir ? 1.12 : 1.42);
  const orin = (x, z, w) => { ad(quti([w, .09, .27], [x, .44, z + .05]), .075); ad(quti([w, .33, .075], [0, 0, 0]).rotateX(-.24).translate(x, .77, z - .27), .075); };
  for (const x of [.37, -.37]) { orin(x, z0, .25); ad(quti([.135, .095, .05], [x, 1.19, z0 - .37], .6), .065); ad(new T.CylinderGeometry(.007, .007, .14, 6).translate(x + .05, 1.08, z0 - .35), .3, .7); ad(new T.CylinderGeometry(.007, .007, .14, 6).translate(x - .05, 1.08, z0 - .35), .3, .7); }
  if (!bir) orin(0, z0 - .92, .66); if (!bir) for (const x of [.4, -.4]) ad(quti([.13, .075, .05], [x, 1.12, z0 - 1.28], .6), .06);
  ad(quti([.7, .13, .24], [0, .86, M - .62], .4), .05); ad(quti([.13, .22, .12], [0, .7, M - .82], .4), .07); ad(quti([.17, .06, .1], [.37, .98, M - .76], .6), .04); ad(quti([.1, .1, .45], [0, .42, z0 + .1], .4), .05);
  const R = new T.TorusGeometry(.185, .016, 10, 36), rul = g => g.rotateX(.42).translate(.37, .93, M - .98); ad(rul(R), .025); ad(rul(quti([.06, .05, .025], [0, 0, 0], .6)), .035); for (const a of [0, PI, -PI / 2]) ad(rul(new T.BoxGeometry(.15, .03, .014).translate(.1, 0, 0).rotateZ(a)), .035);
  ad(quti([.12, .035, .015], [0, 1.27, M - 1.02], .6), .03); ad(new T.BoxGeometry(1.49, .03, bir ? 1.1 : 2.5).translate(0, .3, z0 - (bir ? -.1 : .35)), .03); if (!bir) { ad(quti([.2, .03, .05], [0, 1.02, z0 - 1.5], .5, 8), .02); ad(new T.BoxGeometry(1.25, .03, .3).translate(0, .98, z0 - 1.42), .06); } return mergeGeometries(L);
}

// Guruh darrov qaytadi; fayllari hali kelmagan bo'lsa, mashina kelishi bilan ko'rinadi. children[0] - kuzov.
/** Yomg'irda oynadagi tomchilar va artgich: k kuchi, q qor, y yorug'lik, t vaqt, f yurgan yo'l */
export const TOM = { k: { value: 0 }, q: { value: 0 }, y: { value: 1 }, t: { value: 0 }, f: { value: 0 } };
const nurT = new T.Raycaster, nD = new T.Vector3(0, 0, -1);
/** Old oynaning qiyaligi: pastki cheti va yuqoriga yo'nalishi [y, z, dy, dz] (oldindan orqaga ikkita nur) */
function oldOyna(A) { const o = new T.Mesh(A.g[0]), q = k => { nurT.set(nV.set(.12, A.H * k, A.L), nD); return nurT.intersectObject(o, false)[0]?.point.z; }, a = q(.7), b = q(.86); if (a === undefined || b === undefined) return new T.Vector4(A.H * .625, A.wz[0] - .4, .5, -.866); const dy = A.H * .16, dz = Math.min(-.02, b - a), l = Math.hypot(dy, dz), y0 = A.H * .635; return new T.Vector4(y0, a - dz / dy * (A.H * .7 - y0), dy / l, dz / l); }
function tomchi(A) {
  const m = new T.ShaderMaterial({ uniforms: { ...UN(A), rasm: { value: A.map }, niqob: { value: A.mask }, uK: { value: oldOyna(A) }, ...TOM }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 vP,vO;void main(){vP=position;vO=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.004,1.);}', fragmentShader: `varying vec3 vP,vO;uniform sampler2D rasm,niqob;uniform float t,k,q,y,f;uniform vec4 uK;${UD}vec2 ic(vec2 t,vec4 r){return r.xy+clamp(t,.004,.996)*r.zw;}
float h(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.);}
void main(){vec3 nq;{ ${PR} } vec3 O=normalize(vO);if(smoothstep(.35,.65,nq.g)<.5||O.y<-.3)discard;float D=1.5,R=1.62,old=step(.2,O.z)*step(abs(O.x),.75)*step(0.,vP.z+.4);vec2 u=old>.5?vec2(vP.x,dot(vP.yz-uK.xy,uK.zw)):abs(O.x)>.6?vec2(vP.z,vP.y):vec2(vP.x,vP.y*.5+vP.z*.866);
 float z=mod(t,D)/D,w=z<.5?R*z*2.:R*(2.-z*2.),g=0.,e=1.,bl=0.;w=.02+w;
 if(old>.5)for(int i=0;i<2;i++){vec2 v=u-vec2(uS.z*(i==0?.27:-.09),-.02);float L=length(v),A=atan(v.y,-v.x),l=i==0?.6:.54,s=smoothstep(.1,.14,L)*(1.-smoothstep(l-.02,l,L))*step(0.,A)*step(A,R+.03);if(s>g){g=s;float a1=A/(2.*R),a2=1.-a1;e=min(fract(z-a1),fract(z-a2));}bl=max(bl,(1.-smoothstep(.007,.011,abs(sin(A-w))*L))*step(0.,cos(A-w))*step(L,l));}
 e=mix(1.,e*1.5,g);vec4 c=vec4(0.);vec2 pq=u*(old>.5?1.:.85),fw=fwidth(pq);float pk=max(fw.x,fw.y);
 for(int i=0;i<3;i++){float s=26.+float(i)*24.,uz=smoothstep(.14,.4,pk*s);if(uz>.99){c+=vec4(vec3(q>.5?.9:.62)*y,1.)*k*clamp(e*1.2,0.,1.)*.05*(1.-c.a);continue;}vec2 p=pq*s+float(i)*3.7;p.y-=f*float(i)*.03;vec2 id=floor(p),r=vec2(h(id),h(id+7.3)),m=fract(p)-.5-(r-.5)*.5;float o=.12+.26*h(id+3.1)*(1.-float(i)*.12),d=length(m*vec2(1.,.82))/o,on=step(h(id+floor(t*.11+r.x)*1.7),k*clamp(e*1.2,0.,1.)*.5);float b=on*smoothstep(1.,.72,d)*(1.-uz);if(q>.5)c+=vec4(vec3(.92,.95,1.)*y,1.)*b*.5*(1.-c.a);else{vec3 S=mix(vec3(.05,.06,.07),vec3(.85,.9,.95),smoothstep(-.7,.8,-m.y/o*.9+.25*m.x/o))*y;S+=smoothstep(.28,.1,length(m/o-vec2(-.3,.38)))*.7*y;c+=vec4(S,1.)*b*.6*(1.-c.a);}}
 c=mix(c,vec4(.012,.012,.014,1.),bl);if(c.a<.01)discard;gl_FragColor=vec4(c.rgb/max(c.a,.001),c.a);
#include <colorspace_fragment>
}` }); return m;
}
export function avtoMesh(id, color, oz = false) {
  const o = new T.Group, k = ID[id]; o.userData.yur = () => {}; o.userData.holat = (k, z) => { o.userData.hol0 = [k, z]; }; o.userData.tayyor = lib[k] ? Promise.resolve(toldir(o, id, color, oz)) : ol(k).then(() => { if (!o.userData.yoq) toldir(o, id, color, oz); }).catch(() => {}); return o;
}
function toldir(o, id, color, oz) { // g'ildiraklar alohida aylanadi va buriladi
  const g = avtoGeo(id), k = ID[id], A = lib[k], m = avtoMat(id, color, true), om = oynaMat(id), b = new T.Mesh(g.paint, m); b.castShadow = b.receiveShadow = true; o.add(b); o.userData.w = joy(A).map(j => { const h = new T.Group, w = new T.Mesh(g.wheel, m), r = new T.Group; w.rotation.y = j.s < 0 ? PI : 0; r.add(w); h.add(r); h.position.set(j.x, A.wr, j.z); h.userData = { f: j.f }; w.castShadow = true; o.add(h); return h; });
  const ich = new T.Mesh(g.ich, m), oy = new T.Mesh(A.g[0], om); oy.renderOrder = 2; o.add(ich, oy); o.userData.orin = orinlar(A); o.userData.tepa = A.H || A.g[0].boundingBox?.max.y;
  if (oz) { m.userData.u.tun = ozTun; const t = new T.Mesh(A.g[0], tomchi(A)); t.renderOrder = 8; o.userData.tomchi = t; t.visible = false; o.add(t); }
  if (oz) { const qoy = () => { m.userData.u.rasm.value = katta.map; m.userData.u.niqob.value = katta.mask; }; if (katta?.k === k) qoy(); else Promise.all([rasm(k, 1), rasm(k + '_m')]).then(([map, mask]) => { if (o.userData.yoq || katta?.k === k) { map.dispose(); mask.dispose(); if (!o.userData.yoq) qoy(); return; } tozala(); katta = { k, map, mask }; qoy(); }).catch(() => {}); }
  o.userData.yur = (d, st = 0, t = 0) => { for (const h of o.userData.w) { h.children[0].rotation.x = (h.children[0].rotation.x + d / A.wr) % (2 * PI); if (h.userData.f) h.rotation.y = st; } m.userData.u.tormoz.value += (t - m.userData.u.tormoz.value) * .3; }; o.userData.holat = (k, z) => { m.userData.u.kir.value = k; m.userData.u.zar.value = z; }; if (o.userData.hol0) o.userData.holat(...o.userData.hol0); return o;
}
