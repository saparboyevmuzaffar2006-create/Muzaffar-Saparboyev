// Urganch shahri: 4x4 kvartal, Shovot kanali, bozor, vokzal, aeroport, dala
import * as T from 'three';
import { Bag, canvasTex, rnd, pick, sign, tileTex, uvm, portal, minaret } from './build3d.js';
import { carMesh } from './cars.js';
import { CARS } from './data.js';
export const LINES = [-240, -120, 0, 120, 240], RW = 7, CAN0 = 52, CAN1 = 68, EDGE = 258;
const cell = 20;
export class Solids {
  constructor() { this.map = new Map; }
  box(x, z, w, d) { const b = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }; for (let i = Math.floor(b.x0 / cell); i <= Math.floor(b.x1 / cell); i++) for (let j = Math.floor(b.z0 / cell); j <= Math.floor(b.z1 / cell); j++) { const k = i * 1000 + j; if (!this.map.has(k)) this.map.set(k, []); this.map.get(k).push(b); } return b; }
  push(p, r) { // doirani devordan chiqaradi, tegsa normalni qaytaradi
    let hit = null; const i0 = Math.floor((p.x - r) / cell), i1 = Math.floor((p.x + r) / cell), j0 = Math.floor((p.z - r) / cell), j1 = Math.floor((p.z + r) / cell);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const b of this.map.get(i * 1000 + j) || []) {
      const cx = Math.max(b.x0, Math.min(p.x, b.x1)), cz = Math.max(b.z0, Math.min(p.z, b.z1)); let dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      if (d < 1e-4) { const e = [p.x - b.x0, b.x1 - p.x, p.z - b.z0, b.z1 - p.z], m = e.indexOf(Math.min(...e)); dx = [-1, 1, 0, 0][m]; dz = [0, 0, -1, 1][m]; p.x += dx * (e[m] + r); p.z += dz * (e[m] + r); }
      else { dx /= d; dz /= d; p.x += dx * (r - d); p.z += dz * (r - d); }
      hit = { x: dx, z: dz };
    }
    return hit;
  }
}
export const groundY = (x, z) => { for (const l of LINES) if (Math.abs(x - l) < RW || Math.abs(z - l) < RW) return 0; return Math.abs(x) < 240 && Math.abs(z) < 240 ? .15 : -.08; };

function facade(kind) {
  const lit = [], S = 256, u = 64;
  const map = canvasTex(S, S, c => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * u, y = j * u;
      if (kind === 'glass') { c.fillStyle = pick(['#4d7f92', '#5a91a3', '#416f84', '#6aa0ae']); c.fillRect(x, y, u, u); c.fillStyle = '#d9e2e3'; c.fillRect(x, y, 4, u); c.fillRect(x, y, u, 5); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(x + 10, y + u); c.lineTo(x + 40, y + 5); c.lineTo(x + 54, y + 5); c.lineTo(x + 24, y + u); c.fill(); lit.push([x + 6, y + 7, u - 8, u - 9]); }
      else {
        c.fillStyle = 'rgba(90,70,50,.16)'; c.fillRect(x, y, u, 3); c.fillRect(x, y, 2, u);
        const bal = kind === 'panel' && i % 2; c.fillStyle = '#e9e6de'; c.fillRect(x + 12, y + 11, 40, bal ? 46 : 38); c.fillStyle = pick(['#35505e', '#2c4350', '#47626d']); c.fillRect(x + 15, y + 14, 34, 32); c.fillStyle = '#e9e6de'; c.fillRect(x + 31, y + 14, 3, 32); lit.push([x + 15, y + 14, 34, 32]);
        if (rnd() < .4) { c.fillStyle = 'rgba(240,225,190,.55)'; c.fillRect(x + 15, y + 14, 9, 32); }
        if (bal) { c.fillStyle = pick(['#1f93a0', '#2a7fa3', '#d8b27a']); c.fillRect(x + 6, y + 44, 52, 16); c.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 5; k++) c.fillRect(x + 11 + k * 10, y + 47, 4, 10); }
        else if (rnd() < .3) { c.fillStyle = '#cfd4d4'; c.fillRect(x + 36, y + 49, 14, 9); }
      }
    }
  });
  const em = canvasTex(S, S, c => { c.fillStyle = '#000'; c.fillRect(0, 0, S, S); for (const r of lit) if (rnd() < .5) { c.fillStyle = pick(['#ffd58a', '#ffe7b8', '#ffc46b', '#cfe4ff']); c.fillRect(...r); } });
  return new T.MeshStandardMaterial({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, roughness: kind === 'glass' ? .25 : .85, metalness: kind === 'glass' ? .3 : 0 });
}
const noise = (base, spread, S = 256, n = 9000) => canvasTex(S, S, c => { c.fillStyle = base; c.fillRect(0, 0, S, S); for (let i = 0; i < n; i++) { const v = rnd() < .5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${rnd() * spread})`; c.fillRect(rnd() * S, rnd() * S, rnd(1, 3), rnd(1, 3)); } });

export function buildCity() {
  const g = new T.Group, solids = new Solids, night = [], signs = [], trees = [], lamps = [], rects = [];
  const mats = { plain: new T.MeshStandardMaterial({ vertexColors: true, roughness: .88 }), tiles: new T.MeshStandardMaterial({ map: tileTex(), vertexColors: true, roughness: .35 }), panel: facade('panel'), brick: facade('brick'), glass: facade('glass'), glow: new T.MeshBasicMaterial({ vertexColors: true }) };
  night.push(mats.panel, mats.brick, mats.glass);
  // --- yer ---
  const plane = (x0, x1, z0, z1, y, mat, k) => { const w = x1 - x0, d = z1 - z0, q = new T.PlaneGeometry(w, d); uvm(q, w / k, d / k); q.rotateX(-Math.PI / 2); const m = new T.Mesh(q, mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; g.add(m); return m; };
  const land = new T.MeshStandardMaterial({ map: noise('#a99a6b', .07), roughness: 1 }), asphalt = new T.MeshStandardMaterial({ map: noise('#4b4d50', .09), roughness: .93 }), pave = new T.MeshStandardMaterial({ map: canvasTex(128, 128, c => { c.fillStyle = '#b9b2a4'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = rnd(-9, 9); c.fillStyle = `rgb(${190 + v},${183 + v},${168 + v})`; c.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } }), roughness: .95 });
  const grass = new T.MeshStandardMaterial({ map: noise('#6f8a45', .1), roughness: 1 });
  plane(-900, 900, -900, CAN0, -.1, land, 14); plane(-900, 900, CAN1, 900, -.1, land, 14);
  const water = plane(-900, 900, CAN0 - 1, CAN1 + 1, -1.3, new T.MeshStandardMaterial({ color: 0x3f8f95, roughness: .08, metalness: .35, map: noise('#d5ecec', .12) }), 18);
  for (const l of LINES) { plane(l - RW, l + RW, -247, 247, 0, asphalt, 9); for (let i = 0; i < 4; i++) plane(LINES[i] + RW, LINES[i + 1] - RW, l - RW, l + RW, 0, asphalt, 9); }
  const bags = {}; const bag = (k, uv, id) => bags[id + k] ||= Object.assign(new Bag(uv), { k });
  const mark = bag('plain', false, 'm');
  for (const l of LINES) for (let i = 0; i < 4; i++) {
    const a = LINES[i], b = LINES[i + 1];
    for (let t = a + 13; t < b - 12; t += 6) { mark.box(.16, .02, 2.8, 0xf2f2ea, l, .005, t + 1.4); mark.box(2.8, .02, .16, 0xf2f2ea, t + 1.4, .005, l); }
    for (const e of [a + 9.5, b - 9.5]) for (let q = -5.4; q <= 5.5; q += 1.8) { mark.box(.8, .02, 2.8, 0xf2f2ea, l + q, .005, e); mark.box(2.8, .02, .8, 0xf2f2ea, e, .005, l + q); }
  }
  // kanal qirg'oqlari va ko'prik panjaralari
  const cb = bag('plain', false, 'c');
  for (const z of [CAN0, CAN1]) { cb.box(1800, 1.6, .7, 0xbcb3a0, 0, -1.4, z); for (let i = 0; i < 4; i++) { const x0 = LINES[i] + RW, x1 = LINES[i + 1] - RW, m = (x0 + x1) / 2, w = x1 - x0; solids.box(m, z, w, .8); cb.box(w, .07, .07, 0x1f7f8a, m, 1.02, z); cb.box(w, .05, .05, 0x1f7f8a, m, .6, z); for (let x = x0; x <= x1; x += 4) cb.box(.12, 1, .12, 0x1f7f8a, x, .1, z); } }
  for (const l of LINES) for (const s of [-1, 1]) { cb.box(.35, .9, 17.5, 0xd8d0bc, l + s * (RW - .1), 0, 60); solids.box(l + s * (RW + .05), 60, .5, 17); cb.box(.5, 1.5, .5, 0x1f93a0, l + s * (RW - .1), 0, 51.5); cb.box(.5, 1.5, .5, 0x1f93a0, l + s * (RW - .1), 0, 68.5); }
  // --- umumiy qurilish funksiyalari ---
  const tree = (x, z, t = 0, s = rnd(.8, 1.25)) => { trees.push([x, z, t, s]); solids.box(x, z, .5, .5); };
  const slab = (x, z, w, d, mat) => { plane(x - w / 2, x + w / 2, z - d / 2, z + d / 2, .19, mat, 6); };
  const bld = (id, x, z, w, d, floors, kind, color, roof = 0x8d8577, base = 0) => {
    const h = floors * 3.2, fb = bag(kind, true, id);
    for (const [pw, px, pz, r] of [[w, 0, d / 2, 0], [w, 0, -d / 2, Math.PI], [d, w / 2, 0, Math.PI / 2], [d, -w / 2, 0, -Math.PI / 2]]) { const q = new T.PlaneGeometry(pw, h); uvm(q, Math.max(1, Math.round(pw / 3.2)) / 4, floors / 4); fb.add(q, color, x + px, .15 + base + h / 2, z + pz, r); }
    const b = bag('plain', false, id); b.box(w + .5, .5, d + .5, roof, x, base + h, z); if (!base) { b.box(w + .3, .5, d + .3, 0x9b9384, x, .15, z); solids.box(x, z, w + .3, d + .3); rects.push([x, z, w, d]); } return h + base;
  };
  const put = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const addSign = (t, w, h, x, y, z, ry = 0, bg, fg, sub) => { const s = put(sign(t, w, h, bg, fg, sub), x, y, z, ry); signs.push(s.material); return s; };
  const house = (id, x, z, f, own) => { // f: 1 janubga, -1 shimolga qaragan
    const b = bag('plain', false, id), w = 23, d = 30, wall = own ? 0xf1e6cf : pick([0xe8dcc2, 0xdccbab, 0xefe7d6, 0xd9c4a0]), roof = pick([0x9a4636, 0x3f6f7a, 0x7d5a45, 0x8f8f8a]), gate = own ? 0x12818f : pick([0x1d6f7d, 0x5a3922, 0x2f5d43, 0x3a4652]);
    const zf = z + f * d / 2, bar = (px, pz, w1, d1) => { b.box(w1, 2.3, d1, wall, px, .15, pz); b.box(w1 + .15, .14, d1 + .15, 0xa8937a, px, 2.45, pz); solids.box(px, pz, w1, d1); };
    bar(x - w / 2, z, .3, d); bar(x + w / 2, z, .3, d); bar(x, z - f * d / 2, w, .3); bar(x - 7.3, zf, 8.4, .3); bar(x + 7.3, zf, 8.4, .3);
    b.box(6, 2.7, .16, gate, x, .15, zf); b.box(.08, 2.5, .2, 0xe5c26a, x, .2, zf); for (const q of [-1.6, 1.6]) b.add(new T.CylinderGeometry(.6, .6, .2, 4), 0xe5c26a, x + q, 1.5, zf, 0, Math.PI / 2, 0); solids.box(x, zf, 6.2, .3);
    const hz = z - f * 6; bld(id, x, hz, 17, 12, 1, 'brick', wall, wall); solids.box(x, hz, 17, 12);
    const r = new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1); r.rotateY(Math.PI / 4); r.scale(19, 3, 14); b.add(r, roof, x, 5.2, hz); b.box(8, .15, 3, 0x9a7650, x, 3, hz + f * 7.4); for (const q of [-3.8, -1.3, 1.3, 3.8]) b.box(.18, 2.9, .18, 0x7a4f2c, x + q, .15, hz + f * 8.7); // ayvon
    if (rnd() < .8) tree(x + rnd(-8, 8), z + f * 9, 0, .7);
  };
  const flats = (id, x, z, w, d, fl) => { bld(id, x, z, w, d, fl, 'panel', pick([0xf0e4cc, 0xe6d2ae, 0xdfe3dc, 0xf2ddc4])); const b = bag('plain', false, id); b.box(w * .3, 1.6, d * .4, 0xa39b8b, x, fl * 3.2 + .5, z); for (let q = -w / 2 + 6; q < w / 2; q += 13) { b.box(3.4, .2, 1.8, 0x1f93a0, x + q, 2.9, z + d / 2 + .9); b.box(1.8, 2.3, .12, 0x5d4130, x + q, .15, z + d / 2 + .1); } };
  // --- kvartallar ---
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const cx = -180 + i * 120, cz = -180 + j * 120, id = `${i}${j}`, b = bag('plain', false, id), tl = bag('tiles', true, id);
    const zs = j === 2 ? [[7, CAN0], [CAN1, 113]] : [[cz - 53, cz + 53]];
    for (const [z0, z1] of zs) {
      const d = z1 - z0; plane(cx - 53, cx + 53, z0, z1, .15, pave, 4); b.box(106.5, .24, d + .5, 0xcfc8b8, cx, -.1, (z0 + z1) / 2);
      const green = !(id === '13' || id === '21' || id === '31' || id === '33' || id === '23'); if (green) slab(cx, (z0 + z1) / 2, 98, d - 8, grass);
      for (let x = cx - 45; x <= cx + 46; x += 15) for (const z of [z0 + 5.6, z1 - 5.6]) { const f = (z < cz) ? -1 : 1; if (['03', '13', '23', '33'].includes(id) && z < cz || ['00', '30', '21', '31'].includes(id) && z > cz) { if (Math.abs(x - cx) < 40) continue; } if (rnd() < .82) tree(x + rnd(-1.5, 1.5), z, rnd() < .25 ? 1 : 0); }
      if (d > 60) for (let z = z0 + 18; z < z1 - 12; z += 16) for (const x of [cx - 47.5, cx + 47.5]) if (rnd() < .8) tree(x, z, rnd() < .3 ? 1 : 0);
    }
    const houses = own => { for (const f of [-1, 1]) for (let k = 0; k < 4; k++) house(id, cx - 37 + k * 24.6, cz + f * 29, f, own && f === 1 && k === 2); };
    if (id === '20') { houses(true); addSign('UYIM', 3.4, .9, 61, 3.4, -135.6); }
    else if (id === '01') houses();
    else if (id === '10') { flats(id, cx - 22, cz - 28, 46, 12, 5); flats(id, cx + 26, cz - 26, 34, 12, 9); flats(id, cx - 26, cz + 24, 34, 12, 9); flats(id, cx + 22, cz + 26, 46, 12, 4); for (let k = 0; k < 9; k++) tree(cx + rnd(-40, 40), cz + rnd(-10, 8)); b.box(5, .1, 5, 0xd9b36c, cx, .16, cz); b.box(.15, 2.4, .15, 0xc8202f, cx - 2, .2, cz); b.box(.15, 2.4, .15, 0xc8202f, cx + 2, .2, cz); b.box(4.2, .15, .15, 0xe8a31c, cx, 2.6, cz); }
    else if (id === '11') { // Jaloliddin Manguberdi xiyoboni
      slab(cx, cz, 98, 12, pave); slab(cx, cz, 12, 98, pave); b.cyl(17, 17, .25, 0xd9cfb8, cx, .15, cz, 40); b.cyl(6, 7, 1.2, 0x9b8d78, cx, .3, cz, 8); b.box(5, 5, 3.4, 0xb7a68a, cx, 1.5, cz); solids.box(cx, cz, 12, 12);
      const br = 0x5b4a33, y = 6.5; const bod = new T.CapsuleGeometry(.75, 2.2, 6, 14); bod.rotateZ(Math.PI / 2); b.add(bod, br, cx, y + 2.3, cz); for (const [px, r] of [[-1.3, .15], [-1, -.2], [1, .5], [1.35, -.5]]) for (const q of [-.4, .4]) b.add(new T.CylinderGeometry(.2, .13, 2, 8), br, cx + px + r * .6, y + 1, cz + q, 0, 0, r);
      b.add(new T.CylinderGeometry(.32, .6, 1.7, 10), br, cx + 1.9, y + 3.2, cz, 0, 0, -.6); const hd = new T.CapsuleGeometry(.28, .7, 4, 10); b.add(hd, br, cx + 2.7, y + 3.7, cz, 0, 0, 1.1); b.add(new T.CylinderGeometry(.12, .3, 1.8, 8), br, cx - 2.2, y + 2, cz, 0, 0, -.5);
      b.add(new T.CapsuleGeometry(.42, .9, 4, 12), br, cx, y + 3.9, cz); b.add(new T.SphereGeometry(.3, 12, 10), br, cx, y + 5, cz); b.add(new T.ConeGeometry(.33, .6, 12), br, cx, y + 5.35, cz); b.add(new T.CylinderGeometry(.09, .09, 1.6, 8), br, cx + .6, y + 4.9, cz + .5, 0, 0, -.6); b.add(new T.BoxGeometry(.06, 1.6, .14), br, cx + 1.3, y + 6, cz + .5, 0, 0, -.5);
      addSign('JALOLIDDIN MANGUBERDI', 4.6, .8, cx, 4, cz + 1.75, 0, '#5b4a33', '#f3dfae');
      for (const [px, pz] of [[-28, -28], [28, -28], [-28, 28], [28, 28]]) { b.cyl(6, 6.2, .7, 0xcfc4ab, cx + px, .15, cz + pz, 28); b.cyl(5.4, 5.4, .1, 0x5cc0c4, cx + px, .8, cz + pz, 28); b.cyl(.2, .5, 1.6, 0xcfc4ab, cx + px, .8, cz + pz, 10); solids.box(cx + px, cz + pz, 10.5, 10.5); for (let a = 0; a < 6.2; a += .78) tree(cx + px + Math.cos(a) * 13, cz + pz + Math.sin(a) * 13, a % 1.56 < .1 ? 1 : 0); }
      for (let q = -40; q <= 40; q += 10) if (Math.abs(q) > 12) for (const s of [-1, 1]) { b.box(2, .12, .6, 0x8a5a32, cx + q, .62, cz + s * 5); b.box(.15, .5, .5, 0x30363a, cx + q - .8, .15, cz + s * 5); b.box(.15, .5, .5, 0x30363a, cx + q + .8, .15, cz + s * 5); }
    } else if (id === '21') { // savdo ko'chasi
      const names = ['DORIXONA', 'NONVOYXONA', null, 'KITOBLAR', 'SARTAROSH'], cols = [0xe9efe9, 0xecd9b2, 0xf5ecd8, 0xd7e3ea, 0xeadbd3], aw = [0x2f8a57, 0xc77f2a, 0x12818f, 0x2d5d8c, 0xa33a3a];
      names.forEach((n, k) => { const x = 60 + (k - 2) * 18.4; bld(id, x, -23, 17.6, 14, 2, 'brick', cols[k]); b.box(14, 2.7, .3, 0x26343b, x, .15, -15.8); for (let q = -6; q <= 6; q += 3) b.box(.14, 2.7, .4, 0xe9e6de, x + q, .15, -15.8); const a = new T.BoxGeometry(15, .1, 2.2); b.add(a, aw[k], x, 3.15, -14.9, 0, .28); if (n) addSign(n, 8, 1.1, x, 4.1, -15.75, 0, '#' + aw[k].toString(16).padStart(6, '0')); });
      flats(id, 34, -84, 38, 12, 5); flats(id, 84, -84, 40, 12, 7); bld(id, 60, -56, 30, 10, 3, 'glass', 0xffffff); for (let k = 0; k < 10; k++) tree(rnd(18, 102), -70 + rnd(-3, 3)); for (let k = 0; k < 6; k++) tree(16 + k * 5, -40);
    } else if (id === '31') { // avtosalon
      bld(id, 180, -30, 50, 24, 2, 'glass', 0xffffff, 0x23343c); b.box(52, 1.2, 1, 0x12818f, 180, 6.4, -17.6); addSign('URGANCH AVTOSALON', 18, 1.5, 180, 7.2, -17, 0, '#0b2f3d'); let k = 0; for (const c of ['amu', 'karvon', 'jayhun', 'gt']) { const x = 154 + k++ * 17.4; b.cyl(3.3, 3.5, .3, 0xe3ddd0, x, .15, -14 + 3.4 - 1.4, 28); put(carMesh(c), x, .45, -12, .6); solids.box(x, -12, 3.6, 4.2); }
      flats(id, 156, -84, 40, 12, 9); flats(id, 206, -82, 36, 12, 5); for (let q = 0; q < 12; q++) tree(rnd(134, 226), -62 + rnd(-6, 6));
    } else if (j === 2) {
      flats(id, cx - 24, 30, 40, 12, pick([4, 5, 7])); flats(id, cx + 25, 30, 38, 12, pick([4, 5, 9])); if (i === 1) { bld(id, cx, 90, 44, 16, 3, 'glass', 0xffffff); portal(b, tl, 12, 13, 3, cx, .15, 99.5); addSign('XORAZM TEATRI', 12, 1.3, cx, 14.2, 99.6, 0, '#0b2f3d', '#f3dfae'); solids.box(cx, 99.5, 12, 3); } else { flats(id, cx - 24, 91, 38, 12, pick([4, 5])); flats(id, cx + 24, 91, 40, 12, pick([5, 7, 9])); }
      for (let x = cx - 44; x < cx + 46; x += 8) { tree(x, 47.5, 2, rnd(.8, 1.1)); tree(x + 4, 72.5, 2, rnd(.8, 1.1)); }
    } else if (id === '00') { // aeroport
      bld(id, cx, -156, 76, 18, 3, 'glass', 0xffffff, 0xdfe6e6); for (const q of [-28, -14, 0, 14, 28]) portal(b, tl, 11, 11.5, 2, cx + q, .15, -146.4); solids.box(cx, -146.4, 68, 2.4); addSign('URGANCH XALQARO AEROPORTI', 34, 2.2, cx, 13, -145.2, 0, '#0b2f3d'); b.cyl(1.6, 2.2, 18, 0xe6e2d6, cx + 44, .15, -164, 14); b.cyl(3.6, 2.4, 3.4, 0x2f5a68, cx + 44, 18, -164, 10); b.cyl(3.9, 3.9, .5, 0xe6e2d6, cx + 44, 21.4, -164, 10);
      slab(cx, -205, 98, 40, asphalt); for (let q = -44; q < 45; q += 9) b.box(5, .03, .5, 0xf5f5f0, cx + q, .2, -218); // samolyot
      const P = [cx - 4, 3.4, -196], fu = new T.CapsuleGeometry(1.9, 24, 8, 20); fu.rotateZ(Math.PI / 2); b.add(fu, 0xf7f7f3, ...P); const wg = new T.Shape(); wg.moveTo(3, 0); wg.lineTo(-1, 0); wg.lineTo(-5.5, 14); wg.lineTo(-3.6, 14); wg.closePath(); for (const s of [1, -1]) { const q = new T.ExtrudeGeometry(wg, { depth: .3, bevelEnabled: false }); q.rotateX(Math.PI / 2 * s); b.add(q, 0xdfe5e6, P[0] + 1, 2.9, P[2]); b.add(new T.CylinderGeometry(.9, .8, 3, 14), 0x12818f, P[0] + .6, 2, P[2] + s * 5, 0, 0, Math.PI / 2); b.box(3, .15, 5, 0xdfe5e6, P[0] - 12.4, 4.4, P[2] + s * 2.6); }
      const tf = new T.Shape(); tf.moveTo(0, 0); tf.lineTo(-4, 0); tf.lineTo(-5, 5.4); tf.lineTo(-3, 5.4); tf.closePath(); const tg = new T.ExtrudeGeometry(tf, { depth: .3, bevelEnabled: false }); b.add(tg, 0x12818f, P[0] - 9, 4.6, P[2] - .15); b.box(24, .3, 3.86, 0x12818f, P[0], 3.1, P[2]); for (let q = -9; q < 11; q += 1.2) b.box(.5, .5, 3.84, 0x20323c, P[0] + q, 3.8, P[2]); for (const [q, s] of [[9, 0], [-1, 2], [-1, -2]]) b.box(.7, 1.6, .5, 0x222629, P[0] + q, .2, P[2] + s); solids.box(P[0], P[2], 28, 4);
    } else if (id === '03') { // vokzal
      bld(id, cx, 152, 64, 16, 2, 'brick', 0xf1e2c0, 0x9c7a50); portal(b, tl, 16, 16, 5, cx, .15, 143, Math.PI * 0 + Math.PI); solids.box(cx, 143, 16, 5); for (const s of [-1, 1]) { minaret(b, tl, 1.5, 15, cx + s * 11, .15, 142); solids.box(cx + s * 11, 142, 3, 3); } addSign('URGANCH VOKZALI', 13, 1.4, cx, 14.6, 140.2, Math.PI, '#0b2f3d', '#f3dfae');
      slab(cx, 185, 100, 40, asphalt); for (const z of [176, 184, 196]) { for (const q of [-.75, .75]) b.box(106, .16, .1, 0x8e9499, cx, .3, z + q); for (let x = cx - 52; x < cx + 53; x += 1.6) b.box(.35, .12, 2.6, 0x5d4a38, x, .19, z); } b.box(90, .9, 4, 0xc9bfa8, cx, .15, 180);
      for (let k = 0; k < 4; k++) { const x = cx - 33 + k * 22; b.box(20.6, 2.9, 3, k ? 0xf3f4f1 : 0x12818f, x, .9, 184); b.box(20.7, .9, 3.05, 0x1f3947, x, 2.2, 184); b.box(20.7, .3, 3.06, 0x0f9aa8, x, 1.2, 184); b.box(20, .5, 2.4, 0xb9c0c2, x, 3.8, 184); for (const q of [-7, 7]) b.box(3, .7, 2.4, 0x25282b, x + q, .3, 184); } solids.box(cx, 184, 88, 3.4); solids.box(cx, 180, 90, 4);
    } else if (id === '13') { // bozor
      b.cyl(17, 17, 5, 0xdcc08c, cx, .15, 186, 36); for (let a = 0; a < 12; a++) { const q = new T.PlaneGeometry(4.6, 4.4); uvm(q, 1.5, 1.5); const r = a * Math.PI / 6; tl.add(q, 0xffffff, cx + Math.sin(r) * 17.25, 2.6, 186 + Math.cos(r) * 17.25, r); } b.cyl(18.5, 18.5, .6, 0xb9935a, cx, 5.1, 186, 36); b.dome(17, 0x159aa3, cx, 5.7, 186, .72); for (let a = 0; a < 12; a++) { const r = a * Math.PI / 6; const t = new T.TorusGeometry(17.05, .22, 6, 20, Math.PI / 2); t.scale(1, .72, 1); b.add(t, 0xf0dfb4, cx, 5.7, 186, r); } b.cyl(1.4, 1.6, 2, 0xdcc08c, cx, 17.6, 186); b.dome(1.7, 0x12818f, cx, 19.6, 186, 1.3); solids.box(cx, 186, 30, 30);
      addSign('DEHQON BOZORI', 16, 2, cx, 7.4, 141.7, Math.PI, '#0d4f8b'); for (const s of [-8.6, 8.6]) { b.box(1, 8.4, 1, 0xdcc08c, cx + s, .15, 142); solids.box(cx + s, 142, 1, 1); } b.box(18.4, .5, 1, 0xdcc08c, cx, 8.4, 142);
      const fr = [0xe0452b, 0xf0a52a, 0x7fae3a, 0xf4d13d, 0x8b2f4b, 0xe87b2e]; for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { const x = cx - 44 + k * 13 + (k > 3 ? 8 : 0), z = 149 + r * 7.5; if (Math.abs(x - cx) < 20 && z > 163) continue; b.box(4.4, .9, 1.7, 0x8d6236, x, .15, z); const a = new T.BoxGeometry(5, .08, 3.4); b.add(a, pick([0xc8402f, 0x12818f, 0xe8a31c, 0x2d5d8c, 0xf1ead8]), x, 2.9, z, 0, .16); for (const q of [-2.3, 2.3]) b.box(.1, 2.6, .1, 0x5b6468, x + q, .15, z + 1); for (let q = 0; q < 4; q++) { const c = pick(fr); for (let m = 0; m < 5; m++) b.add(new T.IcosahedronGeometry(.17, 1), c, x - 1.6 + q * 1.05 + rnd(-.3, .3), 1.18 + (m > 3 ? .22 : 0), z + rnd(-.5, .5)); } solids.box(x, z, 4.6, 1.8); }
      bld(id, -24, 142, 16, 10, 2, 'brick', 0xe6d7b4); addSign('ULGURJI', 8, 1.2, -24, 4.6, 136.7, Math.PI, '#8a4a1c'); // yuk mashinasi (hammollik ishi)
      b.box(2.5, 2.6, 5.4, 0xe7e3d8, -90, .9, 131); b.box(2.3, 1.9, 2, 0x2d5d8c, -90, .7, 135); b.box(2.2, .8, 1.7, 0x1b2b33, -90, 1.8, 135.4); for (const z of [129.4, 132, 135]) for (const s of [-1, 1]) b.add(new T.CylinderGeometry(.48, .48, .35, 14), 0x15181b, -90 + s * 1.1, .6, z, 0, 0, Math.PI / 2); solids.box(-90, 132, 2.7, 8.4);
    } else if (id === '23') { // kuryer va moyka
      bld(id, 34, 150, 44, 20, 2, 'brick', 0xdbe3e4, 0x54636a); addSign('TEZKOR KURYER', 14, 1.7, 34, 5, 139.8, Math.PI, '#d9541e'); for (const q of [-13, 0, 13]) { b.box(6, 3.4, .2, 0xd9541e, 34 + q, .15, 139.9); for (let y = .5; y < 3.4; y += .5) b.box(6, .05, .24, 0xa53c10, 34 + q, y, 139.9); }
      for (const q of [-8, 0, 8]) b.box(.5, 4, 9, 0xe9edec, 90 + q, .15, 145); for (const q of [-8, 0, 8]) solids.box(90 + q, 145, .5, 9); b.box(17.5, .6, 10, 0x1c8fd0, 90, 4.1, 145); addSign('AVTOMOYKA', 9, 1.2, 90, 5.3, 139.9, Math.PI, '#1c6fb0'); put(carMesh('amu', 0x8c7a5c), 86, .15, 146, 0); solids.box(86, 146, 2, 4.6);
      flats(id, 38, 200, 40, 12, 5); flats(id, 86, 200, 36, 12, 7); for (let q = 0; q < 10; q++) tree(rnd(18, 104), 180 + rnd(-5, 5));
    } else if (id === '33') { // AYOQSH
      b.box(20, .7, 11, 0xf4f4f0, 160, 5, 141); b.box(20.2, .35, 11.2, 0x2f8a57, 160, 5.2, 141); for (const [x, z] of [[153, 141], [167, 141]]) { b.box(.6, 5, .6, 0xd8dcda, x, .15, z); b.box(1.1, 1.8, .7, 0x2f8a57, x, .3, z - 1); b.box(.8, .5, .75, 0x1b2b33, x, 1.4, z - 1); solids.box(x, z - .5, 1.2, 1.8); } bld(id, 160, 158, 18, 8, 1, 'glass', 0xffffff); addSign('BENZIN', 7, 1.1, 160, 5.35, 135.3, Math.PI, '#2f8a57');
      flats(id, 206, 150, 34, 12, 9); flats(id, 156, 200, 40, 12, 5); flats(id, 206, 200, 36, 12, 7); for (let q = 0; q < 10; q++) tree(rnd(136, 226), 178 + rnd(-5, 5));
    } else if (id === '30') { // qovun dalasi
      const soil = new T.MeshStandardMaterial({ map: noise('#80623f', .12), roughness: 1 }); plane(136, 224, -224, -142, .22, soil, 8); for (let z = -220; z < -144; z += 4) { b.box(86, .16, 1.3, 0x5f7d34, 180, .2, z); for (let x = 139; x < 222; x += 2.4) { const q = new T.IcosahedronGeometry(rnd(.35, .65), 0); q.scale(1, .5, 1); b.add(q, pick([0x5c8a34, 0x6d9a3d, 0x4c7a2f]), x + rnd(-.6, .6), .4, z + rnd(-.5, .5)); } }
      b.box(3, .15, 1.8, 0x8a5a32, 150, .8, -139.5); for (const s of [-1, 1]) { b.box(3, .5, .1, 0x8a5a32, 150, .9, -139.5 + s * .9); b.add(new T.TorusGeometry(.5, .08, 6, 18), 0x4a3220, 150, .65, -139.5 + s); } solids.box(150, -139.5, 3, 2); b.box(5, .5, 4, 0x8a5a32, 205, .15, -137); for (const [x, z] of [[-2.4, -1.9], [2.4, -1.9], [-2.4, 1.9], [2.4, 1.9]]) b.box(.16, 3, .16, 0x7a4f2c, 205 + x, .15, -137 + z); const r = new T.ConeGeometry(4.2, 1.4, 4); r.rotateY(Math.PI / 4); b.add(r, 0xc9a25a, 205, 3.8, -137); solids.box(205, -137, 5, 4);
    }
  }
  // atrof: uzoq daraxtzor va uylar
  for (let k = 0; k < 90; k++) { const a = k / 90 * 6.283, r = rnd(275, 420), x = Math.cos(a) * r * 1.05, z = Math.sin(a) * r * 1.05; if (Math.max(Math.abs(x), Math.abs(z)) > 262 && Math.abs(z - 60) > 15) trees.push([x, z, rnd() < .6 ? 1 : 0, rnd(1, 1.7)]); }
  for (const k in bags) { const b = bags[k], m = b.mesh(mats[b.k], b !== mark); g.add(m); }
  // --- daraxtlar ---
  const tb = [new Bag, new Bag, new Bag], leaf = (b, r, c, x, y, z, sy = 1) => { const q = new T.IcosahedronGeometry(r, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const n = 1 + Math.sin(a.getX(i) * 9 + a.getY(i) * 7 + a.getZ(i) * 5) * .1; a.setXYZ(i, a.getX(i) * n, a.getY(i) * n * sy, a.getZ(i) * n); } q.computeVertexNormals(); b.add(q, c, x, y, z); };
  tb[0].cyl(.13, .22, 2.4, 0x6b4c31, 0, 0, 0, 7); leaf(tb[0], 1.5, 0x55792f, 0, 3.6, 0); leaf(tb[0], 1.1, 0x648b38, .9, 3.2, .4); leaf(tb[0], 1.1, 0x4b6d2a, -.8, 3.4, -.5); leaf(tb[0], .9, 0x6f963f, .1, 4.6, .1);
  tb[1].cyl(.12, .2, 2, 0x8b7a62, 0, 0, 0, 7); leaf(tb[1], 1, 0x4f7a35, 0, 4.4, 0, 3); leaf(tb[1], .7, 0x5f8a3e, .2, 6.6, 0, 2.4);
  tb[2].cyl(.14, .24, 2.6, 0x6b5a3f, 0, 0, 0, 7); leaf(tb[2], 1.7, 0x7c9a45, 0, 3.5, 0, .85); for (let a = 0; a < 6; a++) leaf(tb[2], .62, 0x8aa950, Math.cos(a) * 1.4, 2.5, Math.sin(a) * 1.4, 1.9);
  const O = new T.Object3D, treeMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: false });
  tb.forEach((b, t) => { const l = trees.filter(q => q[2] === t), im = new T.InstancedMesh(b.geo(), treeMat, l.length); l.forEach(([x, z, , s], i) => { O.position.set(x, .1, z); O.rotation.y = x * 7; O.scale.setScalar(s); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; g.add(im); });
  O.rotation.set(0, 0, 0); O.scale.setScalar(1);
  // --- chiroqlar ---
  for (const l of LINES) for (let i = 0; i < 4; i++) for (const t of [18, 52, 76, 106]) { const p = LINES[i] + t; if (!(p > 45 && p < 76)) lamps.push([l + 7.6, p, -Math.PI / 2]); lamps.push([p, l + 7.6, Math.PI]); }
  const lb = new Bag; lb.cyl(.07, .11, 6.4, 0x39484f, 0, 0, 0, 7); lb.box(.09, .09, 2.2, 0x39484f, 0, 6.3, 1); lb.box(.3, .1, .7, 0x39484f, 0, 6.28, 2);
  const inst = (geo, mat, list, f) => { const im = new T.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { O.rotation.set(0, 0, 0); O.scale.setScalar(1); f(q); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.frustumCulled = false; g.add(im); return im; };
  inst(lb.geo(), mats.plain, lamps, ([x, z, r]) => { O.position.set(x, .1, z); O.rotation.y = r; });
  const bulb = new T.MeshBasicMaterial({ color: 0xcfcfc4 }), at = ([x, z, r], y) => O.position.set(x + Math.sin(r) * 2, y, z + Math.cos(r) * 2);
  inst(new T.BoxGeometry(.24, .05, .6), bulb, lamps, q => { at(q, 6.34); O.rotation.y = q[2]; });
  const pool = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: canvasTex(64, 64, c => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#ffcf87'); q.addColorStop(.5, '#6b4c22'); q.addColorStop(1, '#000'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }, false) });
  const pg = new T.PlaneGeometry(17, 17); pg.rotateX(-Math.PI / 2); inst(pg, pool, lamps, q => at(q, .24));
  // --- svetoforlar ---
  const jn = []; for (const x of LINES) for (const z of LINES) for (const [sx, sz, ax] of [[1, -1, 1], [-1, 1, 1], [1, 1, 0], [-1, -1, 0]]) jn.push([x + sx * 7.7, z + sz * 7.7, ax]);
  const pb = new Bag; pb.cyl(.06, .08, 3, 0x39484f, 0, 0, 0, 6); pb.box(.3, .8, .3, 0x15181b, 0, 3, 0); inst(pb.geo(), mats.plain, jn, q => O.position.set(q[0], .1, q[1]));
  const lights = inst(new T.SphereGeometry(.16, 8, 6), new T.MeshBasicMaterial(), jn, q => { O.position.set(q[0], 3.5, q[1]); O.scale.setScalar(1.15); });
  const CR = new T.Color(0xff2a1a), CG = new T.Color(0x2bff6a); const signal = ax => { jn.forEach((q, i) => lights.setColorAt(i, q[2] === ax ? CG : CR)); lights.instanceColor.needsUpdate = true; }; signal(0);
  // --- chegaradagi to'siq ---
  for (const s of [-1, 1]) { solids.box(s * (EDGE + 2), 0, 4, 540); solids.box(0, s * (EDGE + 2), 540, 4); for (const e of [-1, 1]) solids.box(s * 252, e * 0 + CAN0, 10, .8), solids.box(s * 252, CAN1, 10, .8); }
  // do'kon ichidagi mollar (sotib olingach ko'rinadi)
  const goods = new Bag; for (let k = 0; k < 6; k++) { const x = 55 + k * 2; goods.box(1.6, .6, .9, 0x9a6a3a, x, .15, -13.4); for (let m = 0; m < 9; m++) goods.add(new T.IcosahedronGeometry(.19, 1), [0xe8c33a, 0xd9812e, 0xc94b2e, 0x8fae3e, 0xe6b55a, 0x7a9ec2][k], x + rnd(-.6, .6), .88 + (m > 6 ? .2 : 0), -13.4 + rnd(-.25, .25)); }
  const goodsM = goods.mesh(mats.plain); goodsM.visible = false; g.add(goodsM); const shopSign = addSign('SOTILADI', 9, 1.3, 60, 4.2, -15.7, 0, '#8a4a1c');
  const setShop = own => { if (!own || goodsM.visible) return; goodsM.visible = true; shopSign.visible = false; addSign("MENING DO'KONIM", 11, 1.4, 60, 4.2, -15.6, 0, '#0b7285'); };
  const setNight = k => { night.forEach(m => m.emissiveIntensity = k * .9); mats.glass.emissiveIntensity = k * .55; signs.forEach(m => m.emissiveIntensity = .12 + k * .75); pool.opacity = k * .55; bulb.color.setRGB(.8 + k * .5, .8 + k * .3, .76); };
  return { group: g, solids, rects, setNight, signal, setShop, water, mats };
}
