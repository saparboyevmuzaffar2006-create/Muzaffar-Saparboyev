// Navro'zobod - xayoliy shahar: yo'llar, binolar, daraxtlar, kun va tun
import * as T from '../vendor/three.module.min.js';
import { Batch, rng, canvasTex } from './geo.js';
import { XS, ZS, HALF, LANE, BLOCKS, BIZ } from './data.js';

const R = rng(20411), pick = a => a[R() * a.length | 0], rr = (a, b) => a + R() * (b - a);
const PASTEL = [0xf0dcc0, 0xe9c9a4, 0xdfe3dc, 0xf3ead8, 0xd9b99a, 0xcfdcd9], ROOF = [0x2f7f8c, 0x9c4a35, 0x3f6f4f, 0x7a5a44, 0x3a5f86], TEAL = 0x159a97;
export const colliders = new Map(), places = [], nodes = [], edges = [], blocks = [];
const CELL = 20, key = (x, z) => (x / CELL | 0) * 1000 + (z / CELL | 0), OFF = 500;
function solid(x, z, w, d, h = 9) {
  const o = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h };
  for (let i = (o.x0 + OFF) / CELL | 0; i <= ((o.x1 + OFF) / CELL | 0); i++) for (let j = (o.z0 + OFF) / CELL | 0; j <= ((o.z1 + OFF) / CELL | 0); j++) { const k = i * 1000 + j; colliders.has(k) ? colliders.get(k).push(o) : colliders.set(k, [o]); }
}
export const near = (x, z) => colliders.get(key(x + OFF, z + OFF)) || [];

/* ---------- yo'l grafi ---------- */
const removed = new Set();
BLOCKS.forEach((row, j) => row.forEach((b, i) => { if (!b) return; if (b[3] === 2) removed.add(`v${i + 1},${j}`); if (b[4] === 2) removed.add(`h${i},${j + 1}`); }));
XS.forEach((x, i) => ZS.forEach((z, j) => nodes.push({ x, z, i, j, id: i * ZS.length + j, out: [], off: R() * 20 })));
const N = (i, j) => nodes[i * ZS.length + j];
XS.forEach((_, i) => ZS.forEach((_, j) => {
  if (i < XS.length - 1 && !removed.has(`h${i},${j}`)) link(N(i, j), N(i + 1, j));
  if (j < ZS.length - 1 && !removed.has(`v${i},${j}`)) link(N(i, j), N(i, j + 1));
}));
function link(a, b) { const len = Math.hypot(b.x - a.x, b.z - a.z), e = { a, b, len, dx: (b.x - a.x) / len, dz: (b.z - a.z) / len }; edges.push(e); a.out.push({ to: b, e }); b.out.push({ to: a, e }); }
for (const n of nodes) n.light = n.out.length > 2;

// Chiroq holati: 0 yashil, 1 sariq, 2 qizil. axis: 'z' yoki 'x'
export function signal(n, axis, t) { let s = (t + n.off) % 22; if (axis === 'x') s = (s + 11) % 22; return s < 8 ? 0 : s < 10 ? 1 : 2; }
export function project(x, z) {
  let best = null, bd = 1e9;
  for (const e of edges) { const t = Math.max(0, Math.min(e.len, (x - e.a.x) * e.dx + (z - e.a.z) * e.dz)), px = e.a.x + e.dx * t, pz = e.a.z + e.dz * t, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; best = { e, t, x: px, z: pz, d }; } }
  return best;
}
export function route(x, z, tx, tz) {
  const s = project(x, z), g = project(tx, tz);
  if (s.e === g.e) return { pts: [s, g], len: Math.abs(s.t - g.t) };
  const D = nodes.map(() => 1e9), P = [], done = [];
  D[s.e.a.id] = s.t; D[s.e.b.id] = s.e.len - s.t;
  for (;;) { let u = -1; for (let i = 0; i < D.length; i++) if (!done[i] && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i; if (u < 0) break; done[u] = 1; for (const { to, e } of nodes[u].out) if (D[u] + e.len < D[to.id]) { D[to.id] = D[u] + e.len; P[to.id] = nodes[u]; } }
  const la = D[g.e.a.id] + g.t, lb = D[g.e.b.id] + g.e.len - g.t; let n = la < lb ? g.e.a : g.e.b; const pts = [g]; while (n) { pts.unshift(n); n = P[n.id]; } pts.unshift(s);
  return { pts, len: Math.min(la, lb) };
}

/* ---------- teksturalar ---------- */
function windows(glow) {
  return canvasTex(512, 512, (c, w) => {
    const q = rng(7); c.fillStyle = glow ? '#000' : '#fff'; c.fillRect(0, 0, w, w);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = i * 128, y = j * 128, lit = q(), a = q();
      if (glow) { if (lit < .5) { c.fillStyle = ['#ffd58a', '#ffe9bd', '#ffbf6b', '#cfe6ff'][a * 4 | 0]; c.fillRect(x + 28, y + 26, 72, 66); } continue; }
      c.fillStyle = 'rgba(0,0,0,.10)'; c.fillRect(x, y + 122, 128, 6); c.fillRect(x, y, 2, 128);
      c.fillStyle = '#f8f6f0'; c.fillRect(x + 22, y + 20, 84, 78);
      const g = c.createLinearGradient(0, y + 26, 0, y + 92); g.addColorStop(0, '#6f97a5'); g.addColorStop(1, '#2d4754'); c.fillStyle = g; c.fillRect(x + 28, y + 26, 72, 66);
      if (a < .5) { c.fillStyle = 'rgba(245,232,205,.75)'; c.fillRect(x + 28, y + 26, 18, 66); c.fillRect(x + 84, y + 26, 16, 66); }
      c.fillStyle = '#f8f6f0'; c.fillRect(x + 62, y + 26, 4, 66); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 20, y + 98, 88, 5);
      if (i % 2) { c.fillStyle = 'rgba(40,60,66,.35)'; c.fillRect(x + 12, y + 78, 104, 34); c.fillStyle = 'rgba(255,255,255,.4)'; for (let k = 0; k < 9; k++) c.fillRect(x + 16 + k * 11, y + 80, 4, 30); }
    }
  });
}
const glass = glow => canvasTex(256, 256, (c, w) => {
  const q = rng(11); c.fillStyle = glow ? '#000' : '#dfe9ea'; c.fillRect(0, 0, w, w);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = q(); if (glow) { if (v > .55) continue; c.fillStyle = v < .3 ? '#ffe2a8' : '#d3ecff'; } else c.fillStyle = `hsl(${188 + v * 14},${28 + v * 14}%,${38 + v * 20}%)`; c.fillRect(i * 64 + 3, j * 64 + 6, 58, 54); }
});
// Naqsh: o'zimiz chizgan sakkiz qirrali yulduz bezagi
const mosaic = () => canvasTex(256, 256, (c, w) => {
  c.fillStyle = '#f2e3c4'; c.fillRect(0, 0, w, w);
  const star = (x, y, r, col) => { c.fillStyle = col; for (const a of [0, Math.PI / 4]) { c.save(); c.translate(x, y); c.rotate(a); c.fillRect(-r, -r, r * 2, r * 2); c.restore(); } };
  for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) { star(x, y, 66, '#157f86'); star(x, y, 48, '#f2e3c4'); star(x, y, 38, '#d9762b'); star(x, y, 18, '#0f4f5c'); }
  for (const [x, y] of [[128, 0], [128, 256], [0, 128], [256, 128]]) { star(x, y, 26, '#1fa3a0'); star(x, y, 13, '#f7f1df'); }
});
const signTex = (txt, w = 512) => canvasTex(w, 96, (c, W, H) => { c.fillStyle = '#0f4f5c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f5b64b'; c.lineWidth = 5; c.strokeRect(7, 7, W - 14, H - 14); c.fillStyle = '#fff6e2'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 46; do c.font = `700 ${s--}px Onest, system-ui, sans-serif`; while (c.measureText(txt).width > W - 44); c.fillText(txt, W / 2, H / 2 + 2); }, false);

export function buildWorld(scene) {
  const W = { anim: [], night: 0, shops: {}, works: [], wx: { rain: 0, snow: 0, cloud: 0, fog: 0, white: 0, wet: 0 } };
  const uSnow = { value: 0 }, snowy = (m, k) => { m.onBeforeCompile = s => { s.uniforms.uSnow = uSnow; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nmat4 mm=modelMatrix;\n#ifdef USE_INSTANCING\nmm=mm*instanceMatrix;\n#endif\nvUp=normalize((mm*vec4(objectNormal,0.)).xyz).y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp;uniform float uSnow;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.93,.97),uSnow*${k.toFixed(2)}*smoothstep(.45,.9,vUp));`); }; m.customProgramCacheKey = () => 'snow' + k; return m; };
  const mPlain = snowy(new T.MeshLambertMaterial({ vertexColors: true }), .95);
  const mWin = new T.MeshLambertMaterial({ vertexColors: true, map: windows(false), emissive: 0xffffff, emissiveMap: windows(true), emissiveIntensity: 0 });
  const mGlass = new T.MeshPhongMaterial({ vertexColors: true, map: glass(false), emissive: 0xffffff, emissiveMap: glass(true), emissiveIntensity: 0, shininess: 100, specular: 0x8899a0 });
  const mMos = new T.MeshLambertMaterial({ vertexColors: true, map: mosaic() });
  const mGlow = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0xffc877, emissiveIntensity: 0 });
  const trees = [], lamps = [], poplars = [];
  const x0 = XS[0], x1 = XS.at(-1), z0 = ZS[0], z1 = ZS.at(-1), LX = x1 - x0, LZ = z1 - z0, CX = (x0 + x1) / 2, CZ = (z0 + z1) / 2;

  /* yer va yo'llar */
  const g = new T.Mesh(new T.CircleGeometry(1500, 40).rotateX(-Math.PI / 2), snowy(new T.MeshLambertMaterial({ color: 0xa9a865 }), .95)); g.position.y = -.12; g.receiveShadow = true; scene.add(g);
  const mRoad = snowy(new T.MeshPhongMaterial({ color: 0x4b4e55, specular: 0x000000, shininess: 60 }), .38);
  const asphalt = new T.Mesh(new T.PlaneGeometry(LX + HALF * 2, LZ + HALF * 2).rotateX(-Math.PI / 2), mRoad); asphalt.position.set(CX, 0, CZ); asphalt.receiveShadow = true; scene.add(asphalt);
  const mk = new Batch(), flat = (w, d, x, z, col = 0xf2efe6) => mk.add(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), col, x, .025, z);
  for (const e of edges) {
    const v = Math.abs(e.dz) > .5;
    for (let s = 14; s < e.len - 14; s += 9) { const x = e.a.x + e.dx * (s + 2), z = e.a.z + e.dz * (s + 2); v ? flat(.18, 4, x, z) : flat(4, .18, x, z); }
    for (const [n, k] of [[e.a, 1], [e.b, -1]]) if (n.light) {
      for (let q = -6.6; q <= 6.7; q += 1.65) { const x = n.x + e.dx * k * 10.6, z = n.z + e.dz * k * 10.6; v ? flat(.8, 2.6, x + q, z) : flat(2.6, .8, x, z + q); }
      const rx = e.dz * k, rz = -e.dx * k, sx = n.x + e.dx * k * 12.8 + rx * -LANE * -1, sz = n.z + e.dz * k * 12.8 + rz * LANE; v ? flat(6.6, .4, sx, sz) : flat(.4, 6.6, sx, sz);
    }
  }
  const mkm = new T.Mesh(mk.build(), mPlain); mkm.receiveShadow = true; scene.add(mkm);

  /* kvartallar */
  BLOCKS.forEach((row, j) => row.forEach((b, i) => {
    if (!b) return; const [type, name, side, sx = 1, sz = 1, fuels] = b;
    const bx0 = XS[i] + HALF, bx1 = XS[i + sx] - HALF, bz0 = ZS[j] + HALF, bz1 = ZS[j + sz] - HALF, w = bx1 - bx0, d = bz1 - bz0, cx = (bx0 + bx1) / 2, cz = (bz0 + bz1) / 2;
    const P = new Batch(), Wn = new Batch(), G = new Batch(), Mo = new Batch(), L = new Batch();
    const soft = ['mahalla', 'park', 'panel', 'school', 'tea', 'univ', 'hospital', 'theatre'].includes(type);
    P.box(w, .3, d, 0xc9c1b1, cx, 0, cz); P.box(w - 9, .06, d - 9, type === 'mahalla' ? 0xc4a877 : soft ? 0x86a852 : 0xb8b2a6, cx, .17, cz);
    const [ox, oz] = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[side], mainN = Math.min(1, sx + sz - 2);
    // birlashgan kvartalda bekat birinchi yarmida
    const pcx = cx, pcz = cz, ex = pcx + ox * w / 2, ez = pcz + oz * d / 2;
    const place = { type, name, x: ex + ox * (HALF - 5.2) , z: ez + oz * (HALF - 5.2), px: ex - ox * 1.6, pz: ez - oz * 1.6, ox, oz, cx, cz, ride: !['gas', 'garage', 'wash', 'gear', 'police'].includes(type), fuels }; places.push(place);
    blocks.push({ x0: bx0, x1: bx1, z0: bz0, z1: bz1 });
    // devorlarni yo'lga bitta tomondan kirish mumkin bo'lgan joyda ochiq qoldiramiz
    const shop = BIZ.find(q => q.b[0] === j && q.b[1] === i), kd = shop && { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[shop.b[2]];
    const kx = kd && cx + kd[0] * (w / 2 - 5.9) + (kd[1] ? 22 : 0), kz = kd && cz + kd[1] * (d / 2 - 5.9) + (kd[0] ? 20 : 0);
    const gap = (x, z) => Math.hypot(x - ex, z - ez) < 11 || !!shop && Math.hypot(x - kx, z - kz) < 9;
    for (let s = 9; s < w - 8; s += 11.5) for (const z of [bz0 + 2.4, bz1 - 2.4]) { const x = bx0 + s; if (gap(x, z)) continue; (Math.round(s / 11.5) % 3 === 1) ? lamps.push([x, z - Math.sign(z - cz) * -1.2, 0, Math.sign(z - cz)]) : trees.push([x, z, rr(.8, 1.15)]); }
    for (let s = 14; s < d - 12; s += 11.5) for (const x of [bx0 + 2.4, bx1 - 2.4]) { const z = bz0 + s; if (gap(x, z)) continue; (Math.round(s / 11.5) % 3 === 1) ? lamps.push([x - Math.sign(x - cx) * -1.2, z, Math.sign(x - cx), 0]) : trees.push([x, z, rr(.8, 1.15)]); }
    const tower = (B, tw, h, td, col, x, z, bay, fl) => { B.tower(tw, h, td, col, x, .2, z, bay, fl); solid(x, z, tw, td, h); };
    const block = (tw, h, td, col, x, z, y = .2) => { P.box(tw, h, td, col, x, y + h / 2, z); if (y < 2) solid(x, z, tw, td, h); };
    const panel = (x, z, long, alongX, fl) => {
      const h = fl * 3, tw = alongX ? long : 12, td = alongX ? 12 : long, col = pick(PASTEL); tower(Wn, tw, h, td, col, x, z);
      P.box(tw + .8, .7, td + .8, 0x8d857a, x, h + .5, z).box(3, 2.4, 3, 0xb5ada0, x + (alongX ? long / 4 : 0), h + 1.9, z + (alongX ? 0 : long / 4));
      for (const s of [-1, 1]) { const m = new T.PlaneGeometry(9, h - 5), u = m.attributes.uv; for (let q = 0; q < 4; q++) u.setY(q, u.getY(q) * Math.round((h - 5) / 9)); alongX ? Mo.add(m, 0xffffff, x + s * (tw / 2 + .06), h / 2 + 1, z, s * Math.PI / 2) : Mo.add(m, 0xffffff, x, h / 2 + 1, z + s * (td / 2 + .06), s > 0 ? 0 : Math.PI); }
      for (let q = -long / 2 + 8; q < long / 2 - 4; q += 14) for (const s of [-1, 1]) alongX ? P.box(3.4, .3, 2, TEAL, x + q, 3, z + s * 6.9) : P.box(2, .3, 3.4, TEAL, x + s * 6.9, 3, z + q);
    };
    const house = (x, z, hw, hd) => {
      const col = pick(PASTEL), rc = pick(ROOF), h = rr(3.2, 4.2); tower(Wn, hw, h, hd, col, x, z, 14, 13.5);
      P.frustum(rc, hw + 1.4, -hd / 2 - .7, hd / 2 + .7, h + .15, hw * .55, -.15, .15, h + 2.6, x, 0, z);
    };
    const fence = (ax, az, bx, bz, col) => { const L2 = Math.hypot(bx - ax, bz - az), hx = Math.abs(bx - ax) > .1; block(hx ? L2 : .4, 2.3, hx ? .4 : L2, col, (ax + bx) / 2, (az + bz) / 2); };
    const cypress = (x, z, s = 1) => poplars.push([x, z, s]);
    const dome = (r, col, x, y, z, k = 1.1) => { const s = new T.SphereGeometry(r, 24, 10, 0, 6.2832, 0, Math.PI / 2); s.scale(1, k, 1); P.add(s, col, x, y, z); P.add(new T.ConeGeometry(.3, 2.4, 6), 0xf0b545, x, y + r * k + 1, z); };
    const cyl = (r0, r1, h, col, x, y, z, seg = 12) => P.add(new T.CylinderGeometry(r0, r1, h, seg), col, x, y + h / 2, z);

    if (type === 'mahalla') {
      const nx = Math.max(3, w / 27 | 0), nz = Math.max(3, d / 30 | 0), pw = (w - 12) / nx, pd = (d - 12) / nz, gx = a => bx0 + 6 + pw * a, gz = c => bz0 + 6 + pd * c, wall = pick([0xe7d3ae, 0xd8bd93, 0xefe3cb]), rc = pick(ROOF);
      const inner = (a, c) => a > 0 && a < nx - 1 && c > 0 && c < nz - 1, H = 2.35, TH = .36;
      // Har bir devor bo'lagi hovlilar orasida BITTA: ustundan ustungacha, uchi ustun ichiga kiradi - tirqish ham, ustma-ust yuza ham yo'q
      const seg = (x, z, L2, hx, gate) => {
        const wallBit = (m, l) => { P.box(hx ? l : TH, H, hx ? TH : l, wall, x + (hx ? m : 0), .2 + H / 2, z + (hx ? 0 : m)); P.box(hx ? l : TH + .14, .12, hx ? TH + .14 : l, rc, x + (hx ? m : 0), .2 + H + .06, z + (hx ? 0 : m)); };
        if (!gate) wallBit(0, L2); else { const q = (L2 - 4) / 2; wallBit(-(2 + q / 2), q); wallBit(2 + q / 2, q); for (const s of [-2, 2]) P.box(.5, 3, .5, wall, x + (hx ? s : 0), 1.7, z + (hx ? 0 : s)); P.box(hx ? 3.6 : .16, 2.5, hx ? .16 : 3.6, rc, x, 1.45, z); P.box(hx ? 4.9 : 1.1, .3, hx ? 1.1 : 4.9, 0x8a5a3a, x, 3.32, z); for (const s of [-.9, .9]) P.box(hx ? .1 : .24, .5, hx ? .24 : .1, 0xf0c060, x + (hx ? s * .2 : 0), 1.5, z + (hx ? 0 : s * .2)); }
        solid(x, z, hx ? L2 : .4, hx ? .4 : L2, 3);
      };
      for (let a = 0; a < nx; a++) for (let c = 0; c <= nz; c++) { if (c && c < nz && inner(a, c - 1) && inner(a, c)) continue; seg((gx(a) + gx(a + 1)) / 2, gz(c), pw - .5, true, c === 0 || c === nz); }
      for (let a = 0; a <= nx; a++) for (let c = 0; c < nz; c++) { if (a && a < nx && inner(a - 1, c) && inner(a, c)) continue; seg(gx(a), (gz(c) + gz(c + 1)) / 2, pd - .5, false, (a === 0 || a === nx) && c > 0 && c < nz - 1); }
      for (let a = 0; a <= nx; a++) for (let c = 0; c <= nz; c++) { P.box(.62, H + .4, .62, wall, gx(a), .2 + (H + .4) / 2, gz(c)).box(.8, .14, .8, rc, gx(a), H + .67, gz(c)); solid(gx(a), gz(c), .62, .62, 3); }
      for (let a = 0; a < nx; a++) for (let c = 0; c < nz; c++) {
        const x = (gx(a) + gx(a + 1)) / 2, z = (gz(c) + gz(c + 1)) / 2; if (inner(a, c)) { trees.push([x, z, 1.7]); trees.push([x + 6, z + 4, 1.2]); continue; }
        const fz = c === 0 ? -1 : c === nz - 1 ? 1 : 0, fx = fz ? 0 : a ? 1 : -1; // darvoza ko'chaga qaraydi, uy hovli to'rida
        house(x - fx * 3.4, z - fz * (pd * .22), fz ? pw - 5 : pw - 12, fz ? pd * .42 : pd - 8); trees.push([x + (fz ? -pw * .25 : fx * 5.4), z + (fz ? fz * pd * .24 : 5), .75]);
        if (fz) P.box(4.4, .12, 3.2, 0x9a6238, x + pw * .22, .62, z + fz * pd * .26).box(4.2, .5, .15, 0xb3263a, x + pw * .22, .9, z + fz * pd * .26 - fz * 1.5);
      }
    } else if (type === 'panel') {
      const f = pick([5, 7, 9, 9]); panel(cx, bz0 + 14, w - 34, true, f); panel(cx - 4, bz1 - 14, w - 42, true, pick([5, 9, 12])); panel(bx0 + 14, cz, Math.min(40, d - 62), false, pick([4, 7]));
      P.box(14, .1, 12, 0xd9b26a, cx + 12, .22, cz); P.box(5, .4, .7, 0xc2452f, cx + 10, .8, cz).box(.3, 3, .3, TEAL, cx + 15, 1.6, cz - 2).box(.3, 3, .3, TEAL, cx + 15, 1.6, cz + 2).box(.3, .3, 4.3, TEAL, cx + 15, 3.1, cz);
      for (let q = 0; q < 6; q++) trees.push([cx + rr(-20, 32), cz + pick([-1, 1]) * rr(9, 15), rr(1, 1.5)]);
    } else if (type === 'center') {
      const h = rr(48, 78), h2 = rr(24, 40); tower(G, 26, h, 26, 0xffffff, cx - w * .17, cz - d * .14, 14, 14); P.box(20, 5, 20, 0xe9e2d2, cx - w * .17, h + 2.5, cz - d * .14); P.box(27, 1, 27, 0xf0b545, cx - w * .17, h * .66, cz - d * .14);
      tower(G, 22, h2, 34, 0xf7e6cd, cx + w * .24, cz + d * .08, 14, 14); P.box(23, 1.1, 35, TEAL, cx + w * .24, h2 + .6, cz + d * .08); tower(Wn, 34, 12, 16, 0xf3ead8, cx - w * .16, cz + d * .27, 14, 13);
      Mo.box(34.2, 2.2, 16.2, 0xffffff, cx - w * .16, 13, cz + d * .27);
    } else if (type === 'park') {
      const lake = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2).scale(62, 1, 26), new T.MeshPhongMaterial({ color: 0x2c8f9f, shininess: 140, specular: 0xffffff })); lake.position.set(cx - 20, .27, cz + 4); scene.add(lake);
      P.add(new T.CylinderGeometry(1, 1, .18, 48).scale(65, 1, 29), 0xd9c69c, cx - 20, .16, cz + 4); for (let q = 0; q < 14; q++) { const a = q / 14 * 6.283; solid(cx - 20 + Math.cos(a) * 52, cz + 4 + Math.sin(a) * 19, 16, 10, 1); }
      cyl(9, 10, 1.2, 0xe9dfca, cx - 20, .1, cz + 4, 8); for (let q = 0; q < 8; q++) cyl(.35, .35, 5, 0x9a6238, cx - 20 + Math.cos(q * .785) * 7, 1.2, cz + 4 + Math.sin(q * .785) * 7, 6); P.add(new T.ConeGeometry(10.5, 4.6, 8), TEAL, cx - 20, 8.5, cz + 4);
      const wheel = new T.Group(), B = new Batch(); B.add(new T.TorusGeometry(19, .35, 6, 48), 0xf4efe2).add(new T.TorusGeometry(16.5, .2, 6, 48), 0xd9762b); const cab = [];
      for (let q = 0; q < 12; q++) { const a = q / 12 * 6.283; B.box(.25, 38, .25, 0xf4efe2, 0, 0, 0, 0, 0, a / 2); const c = new T.Mesh(new Batch().box(2.6, 2.4, 2.2, [0xd9762b, TEAL, 0xf0b545, 0xb3263a][q % 4], 0, -1.6, 0).build(), mPlain); c.userData.a = a; cab.push(c); scene.add(c); }
      wheel.add(new T.Mesh(B.build(), mPlain)); const wx = cx + w * .36, wz = cz + 6; wheel.position.set(wx, 22, wz); scene.add(wheel); for (const s of [-1, 1]) for (const q of [-1, 1]) P.strut(0x3a5f66, [wx + q * 9, 0, wz + s * 4], [wx, 22, wz + s * 1.6], .7); solid(wx, wz, 22, 10, 40);
      W.anim.push(dt => { wheel.rotation.z += dt * .08; for (const c of cab) { const a = c.userData.a + wheel.rotation.z; c.position.set(wx + Math.cos(a) * 19, 22 + Math.sin(a) * 19, wz); } });
      for (let q = 0; q < 70; q++) { const x = rr(bx0 + 8, bx1 - 8), z = rr(bz0 + 7, bz1 - 7); if (((x - cx + 20) / 68) ** 2 + ((z - cz - 4) / 33) ** 2 < 1 || Math.hypot(x - wx, z - wz) < 19 || gap(x, z)) continue; R() < .25 ? cypress(x, z) : trees.push([x, z, rr(.9, 1.7)]); }
    } else if (type === 'bazaar') {
      for (const [dx, dz, r] of [[-4, -52, 17], [6, -8, 23], [-6, 42, 18]]) {
        const x = cx + dx, z = cz + dz; cyl(r, r + .8, 5.5, 0xead9b8, x, .2, z, 12); solid(x, z, r * 1.8, r * 1.8, 20); const m = new T.CylinderGeometry(r + .1, r + .1, 2.6, 12, 1, true); const u = m.attributes.uv; for (let q = 0; q < u.count; q++) u.setX(q, u.getX(q) * 36); Mo.add(m, 0xffffff, x, 6.8, z);
        P.add(new T.ConeGeometry(r + 2, r * .42, 12), 0x1a9d9f, x, 8.1 + r * .21, z); cyl(r * .3, r * .3, 2.6, 0xf3e7cb, x, 7 + r * .3, z, 12); P.add(new T.ConeGeometry(r * .42, r * .26, 12), 0xd9762b, x, 9.6 + r * .43, z); P.add(new T.ConeGeometry(.3, 3, 6), 0xf0b545, x, 10.6 + r * .6, z);
        for (let q = 0; q < 12; q += 1) { const a = q * .5236 + .26; L.box(2.2, 2.6, .3, 0x6a4a2e, x + Math.cos(a) * (r * .97 + .1), 1.7, z + Math.sin(a) * (r * .97 + .1), Math.PI / 2 - a); }
      }
      for (let q = 0; q < 26; q++) { const x = q % 2 ? bx1 - 12 : bx0 + 11, z = bz0 + 12 + (q >> 1) * (d - 24) / 12, c = pick([0xb3263a, TEAL, 0xf0b545, 0xd9762b]); if (Math.abs(z - cz) < 9 && x > cx) continue; block(4.4, 1.1, 3, 0x9a6b3f, x, z); P.box(5.4, .2, 4.6, c, x, 3.2, z, 0, 0, .1); for (const s of [-2, 2]) P.box(.12, 3, .12, 0x6a4a2e, x + s, 1.6, z + 1.7); for (let k = 0; k < 5; k++) P.add(new T.IcosahedronGeometry(.42, 0), pick([0xd8402f, 0xf0a72f, 0x74a13b, 0x7b2f56]), x - 1.6 + k * .8, 1.5, z + rr(-.7, .7)); }
    } else if (type === 'stadium') {
      P.add(new T.CylinderGeometry(1, 1.08, 13, 40, 1, true).scale(w * .4, 1, d * .37), 0xf0e6d2, cx, 6.6, cz); P.add(new T.TorusGeometry(1, .07, 6, 40).rotateX(Math.PI / 2).scale(w * .41, 14, d * .38), TEAL, cx, 13.4, cz);
      for (let q = 0; q < 24; q++) { const a = q * .2618; P.box(.8, 15, 1.6, 0xd9762b, cx + Math.cos(a) * w * .43, 7.4, cz + Math.sin(a) * d * .4, -a); }
      for (const [a, b2] of [[1, .5], [.8, .72], [.52, .82]]) solid(cx, cz, w * .82 * a, d * .78 * b2, 14); for (const a of [-1, 1]) for (const c of [-1, 1]) { P.box(1, 30, 1, 0x8c9599, cx + a * w * .36, 15, cz + c * d * .36); L.box(6, 3, 1, 0xf5f2e6, cx + a * w * .36, 30, cz + c * d * .36, a * c * .78); solid(cx + a * w * .36, cz + c * d * .36, 1.4, 1.4); }
    } else if (type === 'station') {
      tower(Wn, 20, 13, d - 40, 0xf0dcc0, cx - 8, cz, 14, 14); P.box(22, 1.2, d - 38, 0x9c4a35, cx - 8, 13.6, cz); block(11, 30, 11, 0xf3ead8, cx - 9, cz - 6); P.frustum(0x1a9d9f, 12.5, -6.2, 6.2, 30, .5, -.2, .2, 42, cx - 9, 0, cz - 6);
      for (const [dx, dz, ry] of [[-5.6, 0, 0], [0, 5.6, 1], [0, -5.6, 1]]) L.add(new T.CylinderGeometry(3.4, 3.4, .3, 20), 0xfff3d2, cx - 9 + dx, 25, cz - 6 + dz, ry * Math.PI / 2, 0, Math.PI / 2);
      for (let q = 0; q < 5; q++) { const x = cx + 26 + (q % 2) * 9, z = cz - 36 + q * 18; P.box(3.4, 3.4, 16.5, q % 2 ? TEAL : 0xf4f1e8, x, 2.6, z); P.box(3.45, .8, 16.6, q % 2 ? 0xf4f1e8 : 0xd9762b, x, 2.1, z); } solid(cx + 30, cz, 14, d - 24); for (const x of [cx + 24.6, cx + 27.4, cx + 33.6, cx + 36.4]) P.box(.15, .15, d - 14, 0x777, x, .28, cz);
    } else if (type === 'theatre') {
      tower(Wn, 48, 15, 40, 0xf6ecd8, cx, cz + 6, 16, 16); for (let q = 0; q < 8; q++) { cyl(.9, 1, 13.5, 0xffffff, cx - 22.4 + q * 6.4, .2, cz - 20, 10); } P.box(52, 2, 12, 0xf3e3c2, cx, 14.8, cz - 17); P.box(52, .8, 11, 0xddd0b4, cx, .6, cz - 18); solid(cx, cz - 18, 52, 11); Mo.box(50, 3, .4, 0xffffff, cx, 17.4, cz - 14.2); cyl(13, 14, 5, 0xf6ecd8, cx, 15, cz + 8, 20); dome(13, TEAL, cx, 20, cz + 8, .8);
      for (const s of [-1, 1]) { cyl(6, 6.4, .9, 0xe0d5bd, cx + s * 30, .1, cz - 32, 20); cyl(5.4, 5.4, .1, 0x3aa6b4, cx + s * 30, 1, cz - 32, 20); solid(cx + s * 30, cz - 32, 10, 10); cypress(cx + s * 34, cz - 8); cypress(cx + s * 34, cz + 6); cypress(cx + s * 34, cz + 20); }
    } else if (type === 'metro') {
      block(24, 7, 14, 0xf0e6d2, cx, bz0 + 22); P.frustum(TEAL, 27, -9, 9, 7.2, 18, -4, 4, 11, cx, 0, bz0 + 22); L.box(10, 4, .3, 0xffe2a6, cx, 2.4, bz0 + 14.8); L.add(new T.TorusGeometry(2, .45, 8, 20), 0xf5b64b, cx, 13.5, bz0 + 17); panel(cx, bz1 - 16, w - 34, true, 9); panel(bx0 + 15, cz + 6, 34, false, 5);
    } else if (type === 'gas' || type === 'garage') {
      const gas = type === 'gas', X = ex - ox * 18, Z = ez - oz * 18; if (gas) { P.box(ox ? 12 : 26, .9, ox ? 26 : 12, 0xf4f1e8, X, 6.2, Z).box(ox ? 12.2 : 26.2, .35, ox ? 26.2 : 12.2, 0xd9762b, X, 6.1, Z); for (const s of [-8, 0, 8]) { const x = X + (ox ? 0 : s), z = Z + (ox ? s : 0); block(ox ? 1 : 1.5, 2.1, ox ? 1.5 : 1, TEAL, x, z); P.box(.5, 6, .5, 0xe5e0d4, x + (ox ? 1 : 0), 3, z + (ox ? 0 : 1)); } }
      const sx2 = ex - ox * (gas ? 46 : 26), sz2 = ez - oz * (gas ? 46 : 26); tower(gas ? G : Wn, ox ? 14 : 32, 6, ox ? 32 : 14, 0xf4e4c6, sx2, sz2, 16, 14); P.box(ox ? 15 : 33, .8, ox ? 33 : 15, gas ? TEAL : 0xb3263a, sx2, 6.6, sz2);
      if (!gas) for (const s of [-10, 0, 10]) P.box(ox ? .3 : 7, 4.4, ox ? 7 : .3, 0x3f474d, sx2 + ox * 7.1 + (ox ? 0 : s), 2.4, sz2 + oz * 7.1 + (ox ? s : 0)); panel(cx, (oz ? cz - oz * 32 : bz1 - 16), w - 44, true, 5);
    } else if (type === 'wash') {
      const X = ex - ox * 20, Z = ez - oz * 20; for (const s of [-9, 0, 9]) block(ox ? 13 : .5, 4.2, ox ? .5 : 13, 0xe9f1f2, X + (ox ? 0 : s), Z + (ox ? s : 0)); P.box(ox ? 14 : 20, .7, ox ? 20 : 14, 0x2a8fc4, X, 4.75, Z).box(ox ? 14.2 : 20.2, .25, ox ? 20.2 : 14.2, 0xffffff, X, 4.5, Z);
      for (const s of [-4.5, 4.5]) for (const q of [-2.8, 2.8]) for (const r2 of [-3, 3]) { const bx = X + (ox ? r2 : s + q), bz = Z + (ox ? s + q : r2); cyl(.55, .55, 3.4, q > 0 ? 0xd9762b : 0x2a8fc4, bx, .4, bz, 10); solid(bx, bz, 1, 1, 4); } L.box(ox ? .2 : 12, 1, ox ? 12 : .2, 0xd8f4ff, X + ox * 7.1, 5, Z + oz * 7.1); panel(cx, oz ? cz - oz * 34 : bz1 - 14, w - 44, true, 5);
    } else if (type === 'gear') {
      const X = ex - ox * 22, Z = ez - oz * 22; tower(G, 46, 9, 20, 0xf4e4c6, X, Z, 16, 16); P.box(47, 1.4, 21, 0x3b6b3f, X, 9.7, Z); Mo.box(46.2, 1.4, .2, 0xffffff, X, 8, Z + oz * 10.2); for (let q = 0; q < 6; q++) { cyl(.45, .45, 1.8, [0xd2352f, 0x3b6b3f, 0xf0b545][q % 3], X - 16 + q * 1.2, .2, Z + oz * 12, 12); P.add(new T.SphereGeometry(.45, 12, 6), 0xd8d8d4, X - 16 + q * 1.2, 2, Z + oz * 12); }
      for (let q = 0; q < 4; q++) for (let k = 0; k < 3; k++) P.add(new T.TorusGeometry(.42, .17, 8, 16), 0x1c1e20, X + 12 + q * 1.3, .4 + k * .34, Z + oz * 12, 0, Math.PI / 2); solid(X - 13, Z + oz * 12, 8, 1.4, 2); solid(X + 14, Z + oz * 12, 6, 1.4, 2); panel(cx, cz - oz * 34, w - 44, true, 7);
    } else if (type === 'police') {
      const X = ex - ox * 24, Z = ez - oz * 24; tower(Wn, 44, 13, 18, 0xf1f3ee, X, Z, 14, 13.5); P.box(45, 1, 19, 0x24508a, X, 13.7, Z).box(44.3, .7, 18.3, 0x24508a, X, 6.8, Z); block(9, 4, 5, 0x24508a, X, Z + oz * 11); L.box(5, 2.6, .3, 0xe8f2ff, X, 1.8, Z + oz * 13.6); cyl(.12, .16, 12, 0xd8d8d4, X + 15, .2, Z + oz * 14, 8); P.box(3, 1.6, .06, TEAL, X + 16.6, 11, Z + oz * 14); panel(cx, cz - oz * 34, w - 44, true, 5);
    } else if (type === 'oldtown') {
      // paxsa qal'a devori: minoralar orasida, darvoza bekat tomonda
      const ax = bx0 + 9, bx = bx1 - 9, az = bz0 + 9, bz = bz1 - 9, MUD = 0xd3b07c, n1 = 7, n2 = 4, tow = (x, z, r2 = 2.6) => { cyl(r2 * .82, r2, 8.4, MUD, x, .1, z, 14); for (let q = 0; q < 8; q++) P.box(.8, .9, .6, MUD, x + Math.cos(q * .785) * r2 * .78, 8.9, z + Math.sin(q * .785) * r2 * .78, -q * .785 + Math.PI / 2); solid(x, z, r2 * 1.8, r2 * 1.8, 9); };
      const run = (x, z, L2, hx) => { P.frustum(MUD, hx ? L2 : 2, hx ? -1 : -L2 / 2, hx ? 1 : L2 / 2, .1, hx ? L2 : 1.1, hx ? -.55 : -L2 / 2, hx ? .55 : L2 / 2, 6.6, x, 0, z); for (let q = -L2 / 2 + 1; q < L2 / 2 - .5; q += 1.9) P.box(hx ? 1.05 : .5, .8, hx ? .5 : 1.05, MUD, x + (hx ? q : 0), 6.95, z + (hx ? 0 : q)); solid(x, z, hx ? L2 : 1.8, hx ? 1.8 : L2, 7); };
      for (let q = 0; q <= n1; q++) { const x = ax + (bx - ax) * q / n1; tow(x, az); tow(x, bz); if (q < n1) { const m = x + (bx - ax) / n1 / 2, l = (bx - ax) / n1 - 3.4; run(m, bz, l, true); if (Math.abs(m - ex) > 8) run(m, az, l, true); } }
      for (let q = 0; q < n2; q++) { const z = az + (bz - az) * (q + .5) / n2, l = (bz - az) / n2 - (q % (n2 - 1) ? .02 : 1.6) - .3; for (const x of [ax, bx]) { run(x, z, l, false); if (q) tow(x, az + (bz - az) * q / n2, 2.2); } }
      for (const s of [-1, 1]) { block(5, 13, 6, 0xdfc08c, ex + s * 6.6, az); Mo.box(3.6, 9, .2, 0xffffff, ex + s * 6.6, 7, az - 3.12); cyl(1.1, 1.3, 14.5, 0xdfc08c, ex + s * 9.8, .1, az, 12); dome(1.4, TEAL, ex + s * 9.8, 14.6, az, 1.2); } P.box(8.4, 5, 6, 0xdfc08c, ex, 10.5, az); Mo.box(8, 3.6, .2, 0xffffff, ex, 10.6, az - 3.12);
      const hall = (x, z, r2, h) => { block(r2 * 2.3, h, r2 * 2.3, 0xe2c491, x, z); Mo.box(r2 * 2.34, 1.6, r2 * 2.34, 0xffffff, x, h - .8, z); cyl(r2 * .92, r2 * .92, 2.6, 0xe9d3a6, x, h + .1, z, 20); dome(r2, 0x1a9d9f, x, h + 2.6, z, 1.15); L.box(3, 4, .2, 0x7a4a26, x, 2.2, z - r2 * 1.16); }; hall(cx - 44, cz + 12, 8.5, 9); hall(cx + 44, cz + 14, 7.5, 8); hall(cx, cz + 24, 9.5, 10);
      for (let q = 0; q < 9; q++) cyl(3.4 - q * .2 - .2, 3.4 - q * .2, 3.2, q % 2 ? 0x1f8f95 : 0xdfc08c, cx + 24, .1 + q * 3.2, cz + 2, 18); cyl(2.4, 2, 1.6, 0xdfc08c, cx + 24, 28.9, cz + 2, 18); dome(1.9, TEAL, cx + 24, 30.5, cz + 2, 1.2); solid(cx + 24, cz + 2, 6, 6, 30);
      for (const [dx, dz] of [[-78, -18], [-62, -20], [-86, 22], [-66, 28], [-20, -20], [-24, 26], [70, -20], [84, -4], [82, 24], [66, 30]]) { const hh = rr(3, 5.4), hw = rr(10, 13), hd = rr(9, 12); block(hw, hh, hd, pick([0xdcbb88, 0xd3b07c, 0xe4c99b]), cx + dx, cz + dz); P.box(hw + .5, .35, hd + .5, 0xb98f58, cx + dx, hh + .3, cz + dz); L.box(1.3, 2.2, .14, 0x7a4a26, cx + dx, 1.3, cz + dz - hd / 2 - .04).box(1, 1, .12, 0x5a3a22, cx + dx + 3, 2, cz + dz - hd / 2 - .04); for (let q = -hw / 2 + 1; q < hw / 2; q += 1.6) cyl(.09, .09, .9, 0x7a4a26, cx + dx + q, hh - .7, cz + dz - hd / 2 - .2, 5); }
      for (const [dx, dz] of [[-40, -22], [-8, -8], [10, -22], [44, -20], [56, 6], [-54, 4]]) trees.push([cx + dx, cz + dz, 1.3]); for (let q = 0; q < 7; q++) { const x = cx - 14 + q * 4.6, z = cz - 32; if (Math.abs(x - ex) < 7) continue; block(3, 1, 1.8, 0x9a6b3f, x, z); P.box(3.8, .15, 3, pick([0xb3263a, TEAL, 0xf0b545]), x, 3, z, 0, .12); for (const s of [-1.6, 1.6]) P.box(.1, 2.9, .1, 0x6a4a2e, x + s, 1.5, z + 1.2); for (let k = 0; k < 3; k++) P.add(new T.SphereGeometry(.28, 8, 6), pick([0x1f8f95, 0xe9e0cb, 0xb5653a]), x - .9 + k * .9, 1.45, z); }
    } else if (type === 'tea') {
      for (const [dx, dz] of [[-18, -10], [14, -16], [18, 14], [-14, 18]]) { const x = cx + dx, z = cz + dz; for (const a of [-5, 5]) for (const c of [-4, 4]) { cyl(.3, .22, 4.4, 0x9a6238, x + a, .2, z + c, 6); solid(x + a, z + c, .7, .7); } P.box(12.5, .5, 10.5, 0x8a5430, x, 4.7, z); P.frustum(0xb5653a, 13.5, -5.8, 5.8, 5, 4, -.4, .4, 7.4, x, 0, z); block(6, .8, 4.6, 0xb3263a, x, z); P.box(2.6, .4, 1.8, 0xe9cfa0, x, 1.3, z); }
      house(cx - 2, bz1 - 16, w - 50, 14); L.add(new T.SphereGeometry(2.4, 14, 8, 0, 6.3, 0, 1.6), 0xc98a4e, cx, .3, bz0 + 14); for (let q = 0; q < 14; q++) { const x = rr(bx0 + 9, bx1 - 9), z = rr(bz0 + 9, bz1 - 26); if (!gap(x, z)) trees.push([x, z, rr(1, 1.6)]); }
    } else { // maktab, universitet, shifoxona, texnopark
      const c = { school: [0xf3d9a4, 10, 0x9c4a35], univ: [0xead7b9, 16, TEAL], hospital: [0xf1f3ee, 19, 0x3a8f8a], techno: [0xffffff, 17, 0xd9762b] }[type], B = type === 'techno' ? G : Wn, W2 = w - 40;
      tower(B, W2, c[1], 14, c[0], cx, cz - 8); P.box(W2 + 1, 1, 15, c[2], cx, c[1] + .6, cz - 8); for (const s of [-1, 1]) { tower(B, 13.4, c[1] * .75, 32, c[0], cx + s * (W2 / 2 - 7), cz + 14.9); P.box(14.2, .8, 32.6, c[2], cx + s * (W2 / 2 - 7), c[1] * .75 + .55, cz + 15.4); }
      block(16, c[1] + 5, 4, c[2], cx, cz + .8); L.box(8, 4, .3, 0xffe6b5, cx, 2.3, cz + 3); if (type === 'hospital') { L.box(7, 2, .5, 0xd2352f, cx, 18, cz + 3.1).box(2, 7, .5, 0xd2352f, cx, 18, cz + 3.1); } if (type === 'univ') dome(8, TEAL, cx, c[1] + 1, cz - 8);
      for (let q = 0; q < 10; q++) { const x = rr(cx - W2 / 2 + 18, cx + W2 / 2 - 18), z = rr(cz + 14, bz1 - 9); if (!gap(x, z)) (q % 3 ? trees.push([x, z, rr(1, 1.4)]) : cypress(x, z)); }
      if (type === 'school') { P.box(34, .08, 18, 0x4f8f72, cx, .22, bz0 + 18); for (const s of [-1, 1]) P.box(.2, 3, 5, 0xffffff, cx + s * 16, 1.7, bz0 + 18); }
    }
    if (shop) {
      const [dx, dz] = kd, ry = Math.atan2(dx, dz), wdt = 8.4, dep = 4; block(dz ? wdt : dep, 3.5, dz ? dep : wdt, 0xe9e2d2, kx, kz); P.box(dz ? wdt + .5 : dep + .5, .35, dz ? dep + .5 : wdt + .5, 0x59656b, kx, 3.85, kz);
      const at = (B, ww, hh, tt, col, lx, y, off = 0) => B.box(ww, hh, tt, col, kx + dx * (dep / 2 + off) + (dz ? lx : 0), y, kz + dz * (dep / 2 + off) + (dx ? lx : 0), ry), un = new Batch(), op = new Batch(), gl = new Batch();
      at(un, 7.4, 2.5, .12, 0x9aa3a6, 0, 1.6, .02); for (let q = 0; q < 8; q++) at(un, 7.4, .03, .16, 0x6d777b, 0, .5 + q * .31, .02);
      at(gl, 4.6, 2.1, .1, 0xffe9bd, -1.2, 1.55, .02); at(op, 1.4, 2.5, .12, shop.c, 2.7, 1.45, .03); at(op, .08, 2.1, .16, 0xf4f1e8, -1.2, 1.55, .04); at(op, 4.8, .12, .2, 0xf4f1e8, -1.2, .5, .04); for (let q = 0; q < 8; q++) op.box(1.05, .1, 1.5, q % 2 ? 0xf7f1e2 : shop.c, kx + dx * (dep / 2 + .7) + (dz ? (q - 3.5) * 1.05 : 0), 2.95, kz + dz * (dep / 2 + .7) + (dx ? (q - 3.5) * 1.05 : 0), ry, .28);
      const grp = (B, m) => { const k = new T.Mesh(B.build(), m); k.castShadow = true; scene.add(k); return k; }, sg = t => { const x = signTex(t), k = new T.Mesh(new T.PlaneGeometry(7.4, 1.1), new T.MeshLambertMaterial({ map: x, emissive: 0xffffff, emissiveMap: x, emissiveIntensity: .3 })); k.position.set(kx + dx * (dep / 2 + .3), 4.4, kz + dz * (dep / 2 + .3)); k.rotation.y = ry; scene.add(k); return k; };
      const A = [grp(un, mPlain), sg('Sotiladi: ' + shop.name)], O2 = [grp(op, mPlain), grp(gl, mGlow), sg(shop.name)];
      W.shops[shop.id] = { id: shop.id, name: shop.name, type: 'biz', x: kx + dx * (dep / 2 + 7.6), z: kz + dz * (dep / 2 + 7.6), px: kx + dx * (dep / 2 + 1.2), pz: kz + dz * (dep / 2 + 1.2), ox: dx, oz: dz, set(on) { A.forEach(q => q.visible = !on); O2.forEach(q => q.visible = on); } }; W.shops[shop.id].set(false);
    }
    // joy nomi yozilgan peshtaxta
    const st = signTex(name), sm = new T.Mesh(new T.PlaneGeometry(8, 1.5), new T.MeshLambertMaterial({ map: st, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: .25, side: T.DoubleSide })), qx = oz ? 9.5 : 0, qz = ox ? 9.5 : 0;
    sm.position.set(ex - ox * 5 + qx, 4.2, ez - oz * 5 + qz); sm.rotation.y = Math.atan2(ox, oz); scene.add(sm); for (const s of [-3.4, 3.4]) P.box(.18, 3.6, .18, 0x3a4a50, sm.position.x + (oz ? s : 0), 1.8, sm.position.z + (ox ? s : 0));
    // bekat ayvoni
    if (place.ride) { const x = ex - ox * 4.6 - (oz ? 6 : 0), z = ez - oz * 4.6 - (ox ? 6 : 0); P.box(ox ? 2 : 5, .2, ox ? 5 : 2, TEAL, x, 2.8, z).box(ox ? .15 : 5, 2.4, ox ? 5 : .15, 0xbfd8d6, x - ox * .9, 1.6, z - oz * .9).box(ox ? .8 : 4, .15, ox ? 4 : .8, 0x9a6238, x, .8, z); solid(x, z, ox ? 2 : 5, ox ? 5 : 2, 3); }
    for (const [B, m] of [[P, mPlain], [Wn, mWin], [G, mGlass], [Mo, mMos], [L, mGlow]]) if (B.p.length) { const k = new T.Mesh(B.build(), m); k.castShadow = k.receiveShadow = true; scene.add(k); }
  }));

  /* tashqi halqa: daraxtlar va tepaliklar */
  for (let q = 0; q < 420; q++) { const a = R() * 6.283, r = rr(1.1, 1.65), x = CX + Math.max(-1, Math.min(1, Math.cos(a) * 1.3)) * (LX / 2 + 16) * r, z = CZ + Math.max(-1, Math.min(1, Math.sin(a) * 1.3)) * (LZ / 2 + 16) * r; R() < .5 ? trees.push([x, z, rr(1, 1.9), 1]) : poplars.push([x, z, rr(1, 1.6), 1]); }
  // daraxtlar: hududlarga bo'linadi, kadrga tushmagan hudud chizilmaydi
  const field = (geo, mat, list, fn, shadow) => { const o = new T.Object3D(), cell = new Map(); list.forEach((e, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); let c = null; fn(o, e, i, { setColorAt: (_, k) => c = k.clone() }); o.updateMatrix(); const k = Math.floor(e[0] / 130) + ',' + Math.floor(e[1] / 130); (cell.get(k) || cell.set(k, []).get(k)).push([o.matrix.clone(), c]); }); for (const L of cell.values()) { const m = new T.InstancedMesh(geo, mat, L.length); L.forEach(([x, c], i) => { m.setMatrixAt(i, x); if (c) m.setColorAt(i, c); }); m.castShadow = !!shadow; m.computeBoundingSphere(); scene.add(m); } };
  const inst = (geo, mat, list, fn, shadow) => { const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(); list.forEach((e, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); fn(o, e, i, m); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = !!shadow; m.frustumCulled = false; scene.add(m); return m; };
  const crown = new Batch(); for (const [x, y, z, r] of [[0, 4.3, 0, 1.8], [1, 3.7, .5, 1.3], [-.9, 3.8, -.5, 1.35]]) crown.add(new T.IcosahedronGeometry(r, 1), 0xffffff, x, y, z);
  const tr = new Batch(); tr.add(new T.CylinderGeometry(.16, .26, 3.4, 6), 0x7a5a3e, 0, 1.6, 0); const wh = tr.add(new T.CylinderGeometry(.262, .275, .9, 6), 0xf2eee2, 0, .55, 0);
  field(tr.build(), mPlain, trees, (o, [x, z, s]) => { o.position.set(x, 0, z); o.scale.setScalar(s); });
  const col = new T.Color(), leaf = snowy(new T.MeshLambertMaterial({ vertexColors: true }), .8);
  const low = new Batch().add(new T.IcosahedronGeometry(2.1, 0), 0xffffff, 0, 4, 0);
  for (const f of [0, 1]) field((f ? low : crown).build(), leaf, trees.filter(t => !!t[3] === !!f), (o, [x, z, s, far], i, m) => { o.position.set(x, 0, z); o.scale.setScalar(s); o.rotation.y = R() * 6; m.setColorAt(i, col.setHSL(.2 + R() * .09, .42 + R() * .12, .29 + R() * .1)); if (!far) solid(x, z, .6 * s, .6 * s, 5); }, !f);
  const pop = new Batch().add(new T.ConeGeometry(1.35, 10, 7), 0xffffff, 0, 6, 0).add(new T.CylinderGeometry(.2, .25, 1.4, 5), 0x8a6a48, 0, .6, 0);
  field(pop.build(), leaf, poplars, (o, [x, z, s, far], i, m) => { o.position.set(x, 0, z); o.scale.setScalar(s); m.setColorAt(i, col.setHSL(.27 + R() * .06, .4, .24 + R() * .07)); if (!far) solid(x, z, .7, .7, 5); }, true);
  const lp = new Batch().add(new T.CylinderGeometry(.09, .14, 7, 6), 0x44575c, 0, 3.5, 0).box(.12, .12, 2.2, 0x44575c, 0, 6.95, 1);
  const rot = (o, [x, z, dx, dz]) => { o.position.set(x, 0, z); o.rotation.y = Math.atan2(dx, dz); };
  inst(lp.build(), mPlain, lamps, (o, e) => { rot(o, e); solid(e[0], e[1], .4, .4, 5); });
  const mLamp = new T.MeshBasicMaterial({ color: 0xffffff }); inst(new Batch().box(.45, .14, .9, 0xffffff, 0, 6.85, 2).build(), mLamp, lamps, rot);
  const mPool = new T.MeshBasicMaterial({ color: 0xffb964, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }, false) });
  const pool = inst(new T.PlaneGeometry(17, 17).rotateX(-Math.PI / 2).translate(0, .32, 3), mPool, lamps, rot); pool.renderOrder = 1;

  /* yo'l ta'miri: yo'l chetida, o'ng qator torayadi */
  { const wk = new Batch(), used = []; for (const e of [...edges].sort((a, b) => (a.a.id * 7 + a.b.id * 13) % 31 - (b.a.id * 7 + b.b.id * 13) % 31)) for (const s of [1, -1]) {
      if (used.length > 3) break; const rx = -e.dz * s, rz = e.dx * s, mx = (e.a.x + e.b.x) / 2 + e.dx * 24, mz = (e.a.z + e.b.z) / 2 + e.dz * 24, x = mx + rx * 6.7, z = mz + rz * 6.7; if (mx < x0 + 20 || mx > x1 - 20 || mz < z0 + 20 || mz > z1 - 20 || used.some(q => Math.hypot(q.x - x, q.z - z) < 200) || [...places, ...Object.values(W.shops)].some(p => Math.hypot(p.x - x, p.z - z) < 26)) continue;
      used.push({ x, z }); const ry = Math.atan2(e.dx, e.dz); wk.box(1.8, .05, 9, 0x6b5a45, x, .03, z, ry); for (let q = -6; q <= 6; q += 2) { const cx2 = x - rx * 1.05 + e.dx * q, cz2 = z - rz * 1.05 + e.dz * q; wk.add(new T.ConeGeometry(.2, .62, 10), 0xf06a1f, cx2, .36, cz2).add(new T.CylinderGeometry(.115, .15, .12, 10), 0xffffff, cx2, .38, cz2).box(.46, .05, .46, 0xf06a1f, cx2, .04, cz2); solid(cx2, cz2, .3, .3, 1); }
      for (const q of [-7, 7]) { const bx = x + e.dx * q, bz = z + e.dz * q; for (let k = 0; k < 6; k++) wk.box(.34, .34, .08, k % 2 ? 0xffffff : 0xd2352f, bx + rx * (k - 2.5) * .34, .95, bz + rz * (k - 2.5) * .34, ry); wk.box(.08, 1, .08, 0x555, bx - rx * .8, .5, bz - rz * .8).box(.08, 1, .08, 0x555, bx + rx * .8, .5, bz + rz * .8); solid(bx, bz, Math.abs(rx) * 2 + .2, Math.abs(rz) * 2 + .2, 1); } W.works.push({ x: x + rx * .1, z: z + rz * .1, h: ry }); }
    const k = new T.Mesh(wk.build(), mPlain); k.castShadow = true; scene.add(k); }

  /* svetoforlar */
  const poles = []; for (const n of nodes) if (n.light) for (const { to } of n.out) { const L = Math.hypot(to.x - n.x, to.z - n.z), dx = (n.x - to.x) / L, dz = (n.z - to.z) / L; poles.push({ n, dx, dz, axis: Math.abs(dz) > .5 ? 'z' : 'x', x: n.x - dx * 9.6 - dz * 9.2, z: n.z - dz * 9.6 + dx * 9.2 }); }
  const pg = new Batch().add(new T.CylinderGeometry(.1, .13, 5.2, 6), 0x3a4a50, 0, 2.6, 0).box(3.2, .12, .12, 0x3a4a50, -1.5, 5.1, 0).box(.75, 2.1, .4, 0x15191b, -2.8, 4.6, 0).box(.75, 2.1, .4, 0x15191b, 0, 3.7, 0);
  // mahalliy +z haydovchiga qaraydi
  const face = (o, p) => { o.position.set(p.x, 0, p.z); o.rotation.y = Math.atan2(-p.dx, -p.dz); };
  inst(pg.build(), mPlain, poles, (o, p) => { face(o, p); solid(p.x, p.z, .4, .4, 5); }, true);
  const bulbs = [0, 1, 2].map(k => { const b = new Batch(); for (const [x, y] of [[-2.8, 4.6], [0, 3.7]]) b.add(new T.CylinderGeometry(.25, .25, .1, 12), 0xffffff, x, y + (k - 1) * .64, .22, 0, Math.PI / 2); return inst(b.build(), new T.MeshBasicMaterial({ vertexColors: true }), poles, face); });
  const ON = [0x35e08a, 0xffc431, 0xff3b30].map(c => new T.Color(c)), DIM = [0x0d3a25, 0x40320e, 0x40120f].map(c => new T.Color(c)); let last = -1;
  W.lights = t => { const s = t * 4 | 0; if (s === last) return; last = s; poles.forEach((p, i) => { const st = signal(p.n, p.axis, t); for (let k = 0; k < 3; k++) bulbs[k].setColorAt(i, st === k ? ON[k] : DIM[k]); }); for (const b of bulbs) b.instanceColor.needsUpdate = true; };

  /* tog'lar */
  const mt = new T.PlaneGeometry(1, 1, 150, 9), mp = mt.attributes.position, mc = [], q = rng(5), ph = Array.from({ length: 6 }, () => q() * 6.283);
  for (let i = 0; i < mp.count; i++) { const a = (mp.getX(i) + .5) * 6.2832, v = 1 - (mp.getY(i) + .5), north = .35 + .65 * Math.max(0, Math.cos(a)) ** .8, ridge = (.55 + .22 * Math.sin(a * 7 + ph[0]) + .14 * Math.sin(a * 17 + ph[1]) + .09 * Math.sin(a * 41 + ph[2])) * north, y = 330 * ridge * (1 - v) ** 1.1 + (v < .95 ? (q() - .5) * 26 * (1 - v) : 0) - 8, r = 1290 - v * 330 + (q() - .5) * 30 * v; mp.setXYZ(i, Math.sin(a) * r, y, -Math.cos(a) * r); const sn = y > 150 + 25 * Math.sin(a * 23); col.set(sn ? 0xf3f2ee : y > 85 ? 0x8d8ba0 : 0x8f9a78); mc.push(col.r, col.g, col.b); }
  for (let j = 0; j <= 9; j++) { const a = j * 151, b = a + 150; mp.setXYZ(b, mp.getX(a), mp.getY(a), mp.getZ(a)); }
  mt.setAttribute('color', new T.Float32BufferAttribute(mc, 3)); const mtg = mt.toNonIndexed(); mtg.computeVertexNormals(); const mMt = new T.MeshLambertMaterial({ vertexColors: true, fog: false, side: T.DoubleSide, transparent: true, opacity: .8 }); scene.add(new T.Mesh(mtg, mMt));

  /* osmon va yorug'lik */
  const sky = new T.Mesh(new T.SphereGeometry(1450, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color() }, hor: { value: new T.Color() }, sun: { value: new T.Vector3() }, sc: { value: new T.Color() }, st: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,sc;uniform float st;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,45.1)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,top,pow(min(y*1.7,1.),.62));float s=max(dot(n,sun),0.);c+=sc*(pow(s,900.)*3.+pow(s,14.)*.32);vec3 g=floor(n*170.);c+=st*step(.9965,h(g))*smoothstep(.05,.35,n.y);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); sky.renderOrder = -1; scene.add(sky);
  const sun = new T.DirectionalLight(0xffffff, 3), hemi = new T.HemisphereLight(0xffffff, 0x9a8a66, 1); sun.castShadow = true; const sc = sun.shadow; Object.assign(sc.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 10, far: 330 }); sc.mapSize.set(1536, 1536); sc.bias = -.0006; sc.normalBias = .06; scene.add(sun, sun.target, hemi); scene.fog = new T.Fog(0xffffff, 130, 1150);
  const K = [[0, 0x070d22, 0x1c2a48, 0x8fa8ff, .35, .5], [5, 0x101a38, 0x40415f, 0x8fa8ff, .35, .55], [6.5, 0x4a7fae, 0xf6b27c, 0xffb27a, 1.7, 1.1], [9, 0x3b8fc4, 0xcfe4e4, 0xfff0d6, 3, 1.7], [15, 0x3b8ac2, 0xdbe6dc, 0xffeccb, 3.1, 1.7], [18, 0x3c78a8, 0xffc487, 0xffbf80, 2.7, 1.35], [19.6, 0x2b3f6e, 0xee8a5c, 0xff8a55, 1.1, .85], [21, 0x0a1230, 0x27345a, 0x8fa8ff, .35, .55], [24, 0x070d22, 0x1c2a48, 0x8fa8ff, .35, .5]], a = new T.Color(), b = new T.Color(), D = new T.Vector3(), mix = (u, v, f, out) => out.copy(a.set(u)).lerp(b.set(v), f);
  W.time = (h, focus) => {
    let i = 0; while (K[i + 1][0] <= h) i++; const p = K[i], n = K[i + 1], f = (h - p[0]) / (n[0] - p[0]), U = sky.material.uniforms; mix(p[1], n[1], f, U.top.value); mix(p[2], n[2], f, U.hor.value); mix(p[3], n[3], f, sun.color);
    sun.intensity = p[4] + (n[4] - p[4]) * f; hemi.intensity = p[5] + (n[5] - p[5]) * f; scene.fog.color.copy(U.hor.value); hemi.color.copy(U.hor.value).lerp(a.set(0xffffff), .45);
    const day = h > 5.6 && h < 20.2, ang = day ? (h - 5.6) / 14.6 * Math.PI : Math.PI * .35; D.set(Math.cos(ang) * .9, Math.max(.2, Math.sin(ang)) * .95, .45).normalize(); U.sun.value.copy(D); U.sc.value.copy(sun.color).multiplyScalar(day ? 1 : .35);
    const wx = W.wx, gl = Math.min(1, wx.cloud * .75 + wx.fog * .5); uSnow.value = wx.white; mRoad.color.set(0x4b4e55).multiplyScalar(1 - wx.wet * .42); mRoad.specular.setScalar(wx.wet * .34); W.night = h < 5.4 || h > 20.6 ? 1 : h < 6.6 ? (6.6 - h) / 1.2 : h > 19 ? (h - 19) / 1.6 : 0; U.st.value = W.night; mWin.emissiveIntensity = mGlass.emissiveIntensity = W.night * .85; mGlow.emissiveIntensity = W.night * .8; mPool.opacity = W.night * .34; mLamp.color.set(0x9aa3a5).lerp(b.set(0xffe2ae), W.night); mMt.color.copy(U.hor.value).lerp(a.set(0xffffff), (1 - W.night) * .6);
    const lum = 1 - W.night * .86; a.setRGB(.56 * lum, .61 * lum, .66 * lum); U.top.value.lerp(b.copy(a).multiplyScalar(.82), gl); U.hor.value.lerp(a, gl * .9); U.sc.value.multiplyScalar(1 - gl); U.st.value *= 1 - gl; sun.intensity *= 1 - gl * .78; hemi.intensity *= 1 + gl * .12; scene.fog.color.copy(U.hor.value); scene.fog.near = 130 - 118 * Math.max(wx.fog, wx.rain * .5, wx.snow * .75); scene.fog.far = 1150 - 1000 * wx.fog - 640 * wx.rain * (1 - wx.fog) - 760 * wx.snow * (1 - wx.fog); mMt.opacity = .8 * (1 - Math.max(wx.fog, wx.rain * .7, wx.snow * .85));
    const sx = Math.round(focus.x / 2) * 2, sz = Math.round(focus.z / 2) * 2; sun.target.position.set(sx, 0, sz); sun.position.set(sx, 0, sz).addScaledVector(D, 170); sky.position.set(focus.x, 0, focus.z);
  };
  W.sun = sun; W.bounds = [x0 - 7, x1 + 7, z0 - 7, z1 + 7]; W.center = [CX, CZ];
  // shahar chetidagi panjara
  const rail = new Batch(); for (const z of [z0 - 9, z1 + 9]) rail.box(LX + 18, .35, .2, 0xd8d3c4, CX, .75, z); for (const x of [x0 - 9, x1 + 9]) rail.box(.2, .35, LZ + 18, 0xd8d3c4, x, .75, CZ);
  for (let x = x0 - 9; x <= x1 + 9; x += 6) rail.box(.2, .8, .2, 0x8c9599, x, .4, z0 - 9).box(.2, .8, .2, 0x8c9599, x, .4, z1 + 9); for (let z = z0 - 9; z <= z1 + 9; z += 6) rail.box(.2, .8, .2, 0x8c9599, x0 - 9, .4, z).box(.2, .8, .2, 0x8c9599, x1 + 9, .4, z); scene.add(new T.Mesh(rail.build(), mPlain));
  return W;
}
export function baseMap() {
  const s = 1, c = document.createElement('canvas'), M = 40, w = XS.at(-1) - XS[0] + M * 2, h = ZS.at(-1) - ZS[0] + M * 2; c.width = w * s; c.height = h * s; const g = c.getContext('2d'); g.translate(M - XS[0], M - ZS[0]);
  g.fillStyle = '#e9e0cb'; g.fillRect(XS[0] - M, ZS[0] - M, w, h); g.fillStyle = '#fff'; g.fillRect(XS[0] - 8, ZS[0] - 8, w - M * 2 + 16, h - M * 2 + 16);
  blocks.forEach((b, i) => { const t = places[i].type; g.fillStyle = t === 'park' ? '#a9cc8c' : t === 'mahalla' || t === 'tea' ? '#e3d2ac' : t === 'bazaar' ? '#9fd4d0' : '#dcd3bf'; g.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); if (t === 'park') { g.fillStyle = '#7cc3d0'; g.beginPath(); g.ellipse(places[i].cx - 20, places[i].cz + 4, 62, 26, 0, 0, 7); g.fill(); } if (t === 'oldtown') { g.fillStyle = '#d9b67f'; g.fillRect(b.x0 + 8, b.z0 + 8, b.x1 - b.x0 - 16, b.z1 - b.z0 - 16); } });
  return { c, ox: M - XS[0], oz: M - ZS[0] };
}
