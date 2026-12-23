// Urganch shahri: 4x4 kvartal, Shovot kanali, bozor, vokzal, aeroport, dala
import { SHOPS } from './data.js';
import * as T from 'three';
import { Bag, canvasTex, rnd, pick, sign, tileTex, uvm, portal, minaret } from './build3d.js';
import { carMesh } from './cars.js';
import { A, world, prop, props } from './assets.js';
import { plant, tufts } from './nature.js';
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

const facade = kind => new T.MeshStandardMaterial({ map: A.tex['f_' + kind], normalMap: A.tex[`f_${kind}_n`], roughnessMap: A.tex[`f_${kind}_r`], emissiveMap: A.tex[`f_${kind}_e`], emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, roughness: 1, metalness: kind === 'glass' ? .35 : 0, envMapIntensity: kind === 'glass' ? 1.5 : 1 });
const ground = (k, o = {}) => new T.MeshStandardMaterial({ map: A.tex[k], normalMap: A.tex[k + '_n'], roughness: .95, ...o });

// Do'kon vitrinasi: ichidagi javonlar va mollar
const vitrina = (k, empty) => canvasTex(1024, 200, c => { const g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, '#6d5a40'); g.addColorStop(1, '#2a241c'); c.fillStyle = g; c.fillRect(0, 0, 1024, 200); for (let i = 0; i < 9; i++) { c.fillStyle = '#ffe9bd'; c.fillRect(40 + i * 112, 6, 60, 5); }
  if (k === 3) for (let i = 0; i < 26; i++) { const x = 24 + i * 38; c.fillStyle = pick(['#a33a3a', '#2d5d8c', '#e9e2d2', '#23282d', '#d29a3c', '#4d7a5a', '#8c6aa0']); c.beginPath(); c.moveTo(x, 62); c.lineTo(x + 26, 62); c.lineTo(x + 36, 92); c.lineTo(x + 28, 96); c.lineTo(x + 28, 158); c.lineTo(x - 2, 158); c.lineTo(x - 2, 96); c.lineTo(x - 10, 92); c.fill(); c.fillStyle = '#b9b2a4'; c.fillRect(x + 11, 50, 3, 12); }
  else if (k === 1 || k === 4) for (let i = 0; i < 7; i++) { const x = 40 + i * 145; c.fillStyle = '#7a4a28'; c.fillRect(x, 130, 100, 9); c.fillRect(x + 44, 138, 12, 62); c.fillStyle = '#5a3218'; for (const q of [-14, 98]) { c.fillRect(x + q, 105, 16, 95); } c.fillStyle = k === 1 ? '#f3efe0' : '#9fc3cf'; for (const q of [14, 42, 70]) { c.beginPath(); c.ellipse(x + q + 8, 126, 13, 5, 0, 0, 7); c.fill(); } }
  else for (let y = 34; y < 190; y += 40) { for (let x = 14; x < 1010; x += 13) { if (empty) continue; c.fillStyle = pick(['#d8432f', '#f0b429', '#3f8f4f', '#2d6fa3', '#f1ead8', '#e87b2e', '#8c3a5a']); const h = rnd(14, 27); c.fillRect(x, y + 28 - h, 10, h); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 2, y + 30 - h, 2, h - 4); } c.fillStyle = '#caa978'; c.fillRect(0, y + 28, 1024, 5); }
}, false);
export function buildCity() {
  const vit = [];
  const g = new T.Group, solids = new Solids, night = [], signs = [], trees = [], lamps = [], rects = [];
  const mats = { plain: world('suvoq', .22, {}, .72, .6), gisht: world('gisht', .42, {}, [.6, .4, .21]), qizil: world('qizilgisht' in A.tex ? 'qizilgisht' : 'gisht', .5, {}, 1), tom: world('tom', .55, { roughness: .45, metalness: .35 }, .75), pol: world('pol', .45, { roughness: .35 }, .66), yol: world('yolak', .25, {}, .62), tuproq: world('tuproq', .2, {}, .5), tiles: new T.MeshStandardMaterial({ map: tileTex(), vertexColors: true, roughness: .35 }), panel: facade('panel'), brick: facade('brick'), glass: facade('glass'), glow: new T.MeshBasicMaterial({ vertexColors: true }) };
  night.push(mats.panel, mats.brick, mats.glass);
  // --- yer ---
  const plane = (x0, x1, z0, z1, y, mat, k) => { const w = x1 - x0, d = z1 - z0, q = new T.PlaneGeometry(w, d); uvm(q, w / k, d / k); q.rotateX(-Math.PI / 2); const m = new T.Mesh(q, mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; g.add(m); return m; };
  const land = ground('dasht'), asphalt = ground('asfalt', { roughness: .86 }), pave = ground('yolak', { roughness: .85 }), grass = ground('maysa', { color: 0xf2f6d8 });
  plane(-900, 900, -900, CAN0, -.1, land, 14); plane(-900, 900, CAN1, 900, -.1, land, 14);
  const water = plane(-900, 900, CAN0 - 1, CAN1 + 1, -1.3, new T.MeshStandardMaterial({ color: 0x2c6166, roughness: .07, metalness: .1, normalMap: A.tex.dasht_n, normalScale: new T.Vector2(.5, .5), envMapIntensity: 1.4 }), 18);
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
    const r = new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1); r.rotateY(Math.PI / 4); r.scale(19, 3, 14); bag('tom', false, id).add(r, roof, x, 5.2, hz); b.box(8, .15, 3, 0x9a7650, x, 3, hz + f * 7.4); for (const q of [-3.8, -1.3, 1.3, 3.8]) b.box(.18, 2.9, .18, 0x7a4f2c, x + q, .15, hz + f * 8.7); // ayvon
    if (rnd() < .8) tree(x + rnd(-8, 8), z + f * 9, 0, .7);
  };
  const flats = (id, x, z, w, d, fl) => { const nc = Math.max(1, Math.round(w / 3.2)), cw = w / nc, bb = bag('plain', false, id), bc = pick([0x3f8f98, 0xd8b27a, 0xe8e4da, 0x7d9bb0]); for (let f = 1; f < fl; f++) for (let c = 1; c < nc; c += 2) for (const s of [-1, 1]) { const px = x - w / 2 + (c + .5) * cw, pz = z + s * (d / 2 + .5), y = .15 + f * 3.2; bb.box(2.7, .14, 1, 0xc9c5bb, px, y - .02, pz); bb.box(2.7, .95, .07, bc, px, y + .1, pz + s * .47); for (const q of [-1, 1]) bb.box(.07, .95, .95, bc, px + q * 1.32, y + .1, pz); bb.box(2.76, .06, .12, 0xf0eee8, px, y + 1.05, pz + s * .47); }  bld(id, x, z, w, d, fl, 'panel', pick([0xf0e4cc, 0xe6d2ae, 0xdfe3dc, 0xf2ddc4])); const b = bag('plain', false, id); b.box(w * .3, 1.6, d * .4, 0xa39b8b, x, fl * 3.2 + .5, z); for (let q = -w / 2 + 6; q < w / 2; q += 13) { b.box(3.4, .2, 1.8, 0x1f93a0, x + q, 2.9, z + d / 2 + .9); b.box(1.8, 2.3, .12, 0x5d4130, x + q, .15, z + d / 2 + .1); } };
  // --- kvartallar ---
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const cx = -180 + i * 120, cz = -180 + j * 120, id = `${i}${j}`, b = bag('plain', false, id), tl = bag('tiles', true, id), gb = bag('gisht', false, id);
    const zs = j === 2 ? [[7, CAN0], [CAN1, 113]] : [[cz - 53, cz + 53]];
    for (const [z0, z1] of zs) {
      const d = z1 - z0; plane(cx - 53, cx + 53, z0, z1, .15, pave, 4); b.box(106.5, .24, d + .5, 0xcfc8b8, cx, -.1, (z0 + z1) / 2);
      const green = !(id === '13' || id === '21' || id === '31' || id === '33' || id === '23'); const savdo = j === 2 && z0 === 7; if (green) savdo ? slab(cx, 35, 98, 26, grass) : slab(cx, (z0 + z1) / 2, 98, d - 8, grass); // kanal bo'yidagi savdo qatori oldi ochiq
      for (let x = cx - 45; x <= cx + 46; x += 15) for (const z of [z0 + 5.6, z1 - 5.6]) { const f = (z < cz) ? -1 : 1; if (['03', '13', '23', '33'].includes(id) && z < cz || ['00', '30', '21', '31'].includes(id) && z > cz) { if (Math.abs(x - cx) < 40) continue; } if (id === '01' && z > cz && Math.abs(x - cx) < 28) continue; if (rnd() < .82 && !(savdo && z < 20)) tree(x + rnd(-1.5, 1.5), z, rnd() < .25 ? 1 : 0); }
      if (d > 60) for (let z = z0 + 18; z < z1 - 12; z += 16) for (const x of [cx - 47.5, cx + 47.5]) if (rnd() < .8) tree(x, z, rnd() < .3 ? 1 : 0);
    }
    const houses = own => { for (const f of [-1, 1]) for (let k = 0; k < 4; k++) (own || f < 0 || k % 3 === 0) && house(id, cx - 37 + k * 24.6, cz + f * 29, f, own && f === 1 && k === 2); };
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
      
    } else if (id === '21') { // savdo ko'chasi
      const names = ['OZIQ-OVQAT', 'MILLIY TAOMLAR', null, 'KIYIMLAR', 'SARTAROSH'], cols = [0xe9efe9, 0xecd9b2, 0xf5ecd8, 0xd7e3ea, 0xeadbd3], aw = [0x2f8a57, 0xc77f2a, 0x12818f, 0x2d5d8c, 0xa33a3a];
      names.forEach((n, k) => { const x = 60 + (k - 2) * 18.4; bld(id, x, -23, 17.6, 14, 2, 'brick', cols[k]); { const q = new T.PlaneGeometry(14, 2.7), t = vitrina(k, k === 2), m = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .2, roughness: .06, metalness: .1 }); vit.push(m); const p = put(new T.Mesh(q, m), x, 1.5, -15.62); if (k === 2) p.visible = false; } for (let q = -6; q <= 6; q += 3) b.box(.14, 2.7, .4, 0xe9e6de, x + q, .15, -15.8); const a = new T.BoxGeometry(15, .1, 2.2); b.add(a, aw[k], x, 3.15, -14.9, 0, .28); if (n) addSign(n, 8, 1.1, x, 4.1, -15.75, 0, '#' + aw[k].toString(16).padStart(6, '0')); });
      flats(id, 34, -84, 38, 12, 5); flats(id, 84, -84, 40, 12, 7); bld(id, 60, -56, 30, 10, 3, 'glass', 0xffffff); for (let k = 0; k < 10; k++) tree(rnd(18, 102), -70 + rnd(-3, 3)); for (let k = 0; k < 6; k++) tree(16 + k * 5, -40);
    } else if (id === '31') { // avtosalon
      bld(id, 180, -30, 50, 24, 2, 'glass', 0xffffff, 0x23343c); b.box(52, 1.2, 1, 0x12818f, 180, 6.4, -17.6); addSign('URGANCH AVTOSALON', 18, 1.5, 180, 7.2, -17, 0, '#0b2f3d'); let k = 0; for (const c of ['shohona', 'jayron', 'burgut', 'malika']) { const x = 154 + k++ * 17.4; b.cyl(3.3, 3.5, .3, 0xe3ddd0, x, .15, -14 + 3.4 - 1.4, 28); put(carMesh(c), x, .45, -12, .6); solids.box(x, -12, 3.6, 4.2); }
      flats(id, 156, -84, 40, 12, 9); flats(id, 206, -82, 36, 12, 5); for (let q = 0; q < 12; q++) tree(rnd(134, 226), -62 + rnd(-6, 6));
    } else if (j === 2) {
      SHOPS.forEach((s, k) => { if (s.f > 0 || Math.abs(s.x - cx) > 53) return; const c = [0xefe6d2, 0xe2e8e6, 0xecd9b8, 0xe9ddd2][k % 4], a = [0x2f8a57, 0xc77f2a, 0x12818f, 0x2d5d8c, 0xa33a3a][k % 5]; bld(id, s.x, 17.6, 12.6, 8, 1, 'brick', c); for (let q = -5.4; q <= 5.5; q += 2.7) b.box(.14, 2.6, .3, 0xe9e6de, s.x + q, .3, 13.45); b.add(new T.BoxGeometry(12, .1, 1.8), a, s.x, 3.05, 12.7, 0, -.25); b.box(12.8, 1.5, .3, a, s.x, 3.3, 13.5); });
      flats(id, cx - 24, 30, 40, 12, pick([4, 5, 7])); flats(id, cx + 25, 30, 38, 12, pick([4, 5, 9])); if (i === 1) { bld(id, cx, 90, 44, 16, 3, 'glass', 0xffffff); portal(gb, tl, 12, 13, 3, cx, .15, 99.5); addSign('XORAZM TEATRI', 12, 1.3, cx, 14.2, 99.6, 0, '#0b2f3d', '#f3dfae'); solids.box(cx, 99.5, 12, 3); } else { flats(id, cx - 24, 91, 38, 12, pick([4, 5])); flats(id, cx + 24, 91, 40, 12, pick([5, 7, 9])); }
      for (let x = cx - 44; x < cx + 46; x += 8) { tree(x, 47.5, 2, rnd(.8, 1.1)); tree(x + 4, 72.5, 2, rnd(.8, 1.1)); }
    } else if (id === '00') { // aeroport
      bld(id, cx, -156, 76, 18, 3, 'glass', 0xffffff, 0xdfe6e6); for (const q of [-28, -14, 0, 14, 28]) portal(gb, tl, 11, 11.5, 2, cx + q, .15, -146.4); solids.box(cx, -146.4, 68, 2.4); addSign('URGANCH XALQARO AEROPORTI', 34, 2.2, cx, 13, -145.2, 0, '#0b2f3d'); b.cyl(1.6, 2.2, 18, 0xe6e2d6, cx + 44, .15, -164, 14); b.cyl(3.6, 2.4, 3.4, 0x2f5a68, cx + 44, 18, -164, 10); b.cyl(3.9, 3.9, .5, 0xe6e2d6, cx + 44, 21.4, -164, 10);
      slab(cx, -205, 98, 40, asphalt); for (let q = -44; q < 45; q += 9) b.box(5, .03, .5, 0xf5f5f0, cx + q, .2, -218); // samolyot
      const P = [cx - 4, 3.4, -196], fu = new T.CapsuleGeometry(1.9, 24, 8, 20); fu.rotateZ(Math.PI / 2); b.add(fu, 0xf7f7f3, ...P); const wg = new T.Shape(); wg.moveTo(3, 0); wg.lineTo(-1, 0); wg.lineTo(-5.5, 14); wg.lineTo(-3.6, 14); wg.closePath(); for (const s of [1, -1]) { const q = new T.ExtrudeGeometry(wg, { depth: .3, bevelEnabled: false }); q.rotateX(Math.PI / 2 * s); b.add(q, 0xdfe5e6, P[0] + 1, 2.9, P[2]); b.add(new T.CylinderGeometry(.9, .8, 3, 14), 0x12818f, P[0] + .6, 2, P[2] + s * 5, 0, 0, Math.PI / 2); b.box(3, .15, 5, 0xdfe5e6, P[0] - 12.4, 4.4, P[2] + s * 2.6); }
      const tf = new T.Shape(); tf.moveTo(0, 0); tf.lineTo(-4, 0); tf.lineTo(-5, 5.4); tf.lineTo(-3, 5.4); tf.closePath(); const tg = new T.ExtrudeGeometry(tf, { depth: .3, bevelEnabled: false }); b.add(tg, 0x12818f, P[0] - 9, 4.6, P[2] - .15); b.box(24, .3, 3.86, 0x12818f, P[0], 3.1, P[2]); for (let q = -9; q < 11; q += 1.2) b.box(.5, .5, 3.84, 0x20323c, P[0] + q, 3.8, P[2]); for (const [q, s] of [[9, 0], [-1, 2], [-1, -2]]) b.box(.7, 1.6, .5, 0x222629, P[0] + q, .2, P[2] + s); solids.box(P[0], P[2], 28, 4);
    } else if (id === '03') { // vokzal
      bld(id, cx, 152, 64, 16, 2, 'brick', 0xf1e2c0, 0x9c7a50); portal(gb, tl, 16, 16, 5, cx, .15, 143, Math.PI * 0 + Math.PI); solids.box(cx, 143, 16, 5); for (const s of [-1, 1]) { minaret(gb, tl, 1.5, 15, cx + s * 11, .15, 142); solids.box(cx + s * 11, 142, 3, 3); } addSign('URGANCH VOKZALI', 13, 1.4, cx, 14.6, 140.2, Math.PI, '#0b2f3d', '#f3dfae');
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
      for (const q of [-8, 0, 8]) b.box(.5, 4, 9, 0xe9edec, 90 + q, .15, 145); for (const q of [-8, 0, 8]) solids.box(90 + q, 145, .5, 9); b.box(17.5, .6, 10, 0x1c8fd0, 90, 4.1, 145); addSign('AVTOMOYKA', 9, 1.2, 90, 5.3, 139.9, Math.PI, '#1c6fb0'); 
      flats(id, 38, 200, 40, 12, 5); flats(id, 86, 200, 36, 12, 7); for (let q = 0; q < 10; q++) tree(rnd(18, 104), 180 + rnd(-5, 5));
    } else if (id === '33') { // AYOQSH
      b.box(20, .7, 11, 0xf4f4f0, 160, 5, 141); b.box(20.2, .35, 11.2, 0x2f8a57, 160, 5.2, 141); for (const [x, z] of [[153, 141], [167, 141]]) { b.box(.6, 5, .6, 0xd8dcda, x, .15, z); b.box(1.1, 1.8, .7, 0x2f8a57, x, .3, z - 1); b.box(.8, .5, .75, 0x1b2b33, x, 1.4, z - 1); solids.box(x, z - .5, 1.2, 1.8); } bld(id, 160, 158, 18, 8, 1, 'glass', 0xffffff); addSign('BENZIN', 7, 1.1, 160, 5.35, 135.3, Math.PI, '#2f8a57');
      bld(id, 206, 156, 36, 10, 1, 'brick', 0xdfe3dc, 0x8a4a3a); addSign('QURILISH MOLLARI', 16, 1.6, 206, 4.4, 150.6, Math.PI, '#8a4a1c'); { const q = bag('qizil', false, id); for (const x of [193, 196, 199]) { q.box(2.2, 1.3, 1.4, 0xffffff, x, .15, 146); solids.box(x, 146, 2.2, 1.4); } for (let k = 0; k < 14; k++) b.box(5, .12, .2, 0xc09259, 216, .15 + Math.floor(k / 5) * .13, 145 + (k % 5) * .24); solids.box(216, 145.5, 5, 1.3); const c = []; for (let k = 0; k < 24; k++) c.push([205 + (k % 4) * .66, .16 + Math.floor(k / 8) * .17, 145.4 + Math.floor(k % 8 / 4) * .95, 0]); g.add(props('cement_bag', c)); solids.box(206, 146, 3, 2); const t = bag('tom', false, id); for (let k = 0; k < 5; k++) t.box(3, .05, 1.8, [0x9a4636, 0x3f6f7a, 0x9aa3ab][k % 3], 211.5, .15 + k * .06, 146); } flats(id, 156, 200, 40, 12, 5); flats(id, 206, 200, 36, 12, 7); for (let q = 0; q < 10; q++) tree(rnd(136, 226), 178 + rnd(-5, 5));
    } else if (id === '30') { // qovun dalasi
      const soil = ground('tuproq'); plane(136, 224, -224, -142, .22, soil, 8); for (let z = -220; z < -144; z += 4) { b.box(86, .16, 1.3, 0x7a5c3c, 180, .2, z); for (let x = 139; x < 222; x += 1.7) trees.push([x + rnd(-.4, .4), z + rnd(-.3, .3), 3, rnd(.8, 1.35)]); }
      b.box(3, .15, 1.8, 0x8a5a32, 150, .8, -139.5); for (const s of [-1, 1]) { b.box(3, .5, .1, 0x8a5a32, 150, .9, -139.5 + s * .9); b.add(new T.TorusGeometry(.5, .08, 6, 18), 0x4a3220, 150, .65, -139.5 + s); } solids.box(150, -139.5, 3, 2); b.box(5, .5, 4, 0x8a5a32, 205, .15, -137); for (const [x, z] of [[-2.4, -1.9], [2.4, -1.9], [-2.4, 1.9], [2.4, 1.9]]) b.box(.16, 3, .16, 0x7a4f2c, 205 + x, .15, -137 + z); const r = new T.ConeGeometry(4.2, 1.4, 4); r.rotateY(Math.PI / 4); b.add(r, 0xc9a25a, 205, 3.8, -137); solids.box(205, -137, 5, 4);
    }
  }
  // atrof: uzoq daraxtzor va uylar
  for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283 + rnd(-.05, .05), r = rnd(340, 440) * 1.1, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z - 60) > 24) bld('u' + (k >> 3), x, z, rnd(26, 44), 13, pick([4, 5, 5, 9]), pick(['panel', 'brick']), pick([0xf0e4cc, 0xe6d2ae, 0xdfe3dc])); }
  for (let k = 0; k < 260; k++) { const a = k / 260 * 6.283, r = rnd(272, 400), x = Math.cos(a) * r * 1.05, z = Math.sin(a) * r * 1.05; if (Math.max(Math.abs(x), Math.abs(z)) > 262 && Math.abs(z - 60) > 15) trees.push([x, z, rnd() < .6 ? 1 : 0, rnd(1, 1.7)]); }
  for (const k in bags) { const b = bags[k], m = b.mesh(mats[b.k], b !== mark); g.add(m); }
  // --- daraxtlar ---
  g.add(plant(trees)); const O = new T.Object3D;
  const gr = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const id = `${i}${j}`; if (['13', '21', '31', '33', '23', '30', '00', '03'].includes(id)) continue; const cx = -180 + i * 120, cz = -180 + j * 120, l = []; for (let k = 0; k < 800; k++) { const x = cx + rnd(-47, 47), z = cz + rnd(-47, 47), p = { x, z }; if (j === 2 && z > 46 && z < 74 || id === '11' && (Math.abs(x - cx) < 7 || Math.abs(z - cz) < 7 || Math.hypot(x - cx, z - cz) < 18) || id === '01' && z > cz + 13 && Math.abs(x - cx) < 25) continue; if (!solids.push(p, .5)) l.push([x, z]); } const m = tufts(l); m.cx = cx; m.cz = cz; g.add(m); gr.push(m); }
  const bench = [], bins = []; for (let q = -40; q <= 40; q += 10) if (Math.abs(q) > 12) for (const s of [-1, 1]) bench.push([-60 + q, .2, -60 + s * 5, s > 0 ? Math.PI : 0, 1.1]); for (const l of LINES) for (let i = 0; i < 4; i++) for (const t of [27, 95]) { const p = LINES[i] + t; if (l < 240) bins.push([p, .15, l + 8.3, 0, .8]); } g.add(props('painted_wooden_bench', bench), props('metal_trash_can', bins));
  const bx = []; for (let k = 0; k < 26; k++) bx.push([-98 + rnd(0, 16) + (k % 2) * 58, .15 + (k % 5 ? 0 : .45), 144.2 + rnd(-.5, .5), rnd(0, 6), 1]); g.add(props('cardboard_box_01', bx));
  O.rotation.set(0, 0, 0); O.scale.setScalar(1);
  // --- chiroqlar ---
  for (const l of LINES) for (let i = 0; i < 4; i++) for (const t of [18, 52, 76, 106]) { const p = LINES[i] + t; if (!(p > 45 && p < 76)) lamps.push([l + 7.6, p, -Math.PI / 2]); lamps.push([p, l + 7.6, Math.PI]); }
  const lb = new Bag; lb.cyl(.07, .11, 6.4, 0x39484f, 0, 0, 0, 7); lb.box(.09, .09, 2.2, 0x39484f, 0, 6.3, 1); lb.box(.3, .1, .7, 0x39484f, 0, 6.28, 2);
  const inst = (geo, mat, list, f) => { const im = new T.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { O.rotation.set(0, 0, 0); O.scale.setScalar(1); f(q); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); g.add(im); return im; };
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
  const goodsM = goods.mesh(mats.plain); goodsM.visible = false; g.add(goodsM)
  // Do'konlar: bo'shlari va band bo'lganlari ikkita umumiy oyna, egalarining peshtoqi alohida
  const dinst = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, SHOPS.length); m.frustumCulled = false; m.count = 0; g.add(m); return m; }, glassM = e => { const t = vitrina(2, e), m = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .2, roughness: .06, metalness: .1 }); vit.push(m); return m; };
  const vG = new T.PlaneGeometry(11, 2.6), vBosh = dinst(vG, glassM(true)), vBand = dinst(vG, glassM(false)), sM = sign('SOTILADI', 7, 1.1, '#8a4a1c'), sBosh = dinst(sM.geometry, sM.material), pesh = new Map, QO = new T.Object3D; signs.push(sM.material);
  /** L: har bir do'kon uchun peshtoq yozuvi yoki null (sotiladi); men: o'z do'konimning raqami */
  const setShops = (L, men) => {
    const n = [0, 0, 0], add = (m, i, x, y, z, f) => { QO.position.set(x, y, z); QO.rotation.y = f > 0 ? 0 : Math.PI; QO.updateMatrix(); m.setMatrixAt(n[i]++, QO.matrix); };
    SHOPS.forEach((s, i) => { const o = L[i], z = s.z - s.f * 4.6 + (s.f > 0 ? .02 : -1.06), y = s.f > 0 ? 4.2 : 4.05; add(o ? vBand : vBosh, o ? 0 : 1, s.x, 1.55, z, s.f); if (!o) add(sBosh, 2, s.x, y, z + s.f * .22, s.f); const k = o ? o + (i === men) : '', e = pesh.get(i); if ((e?.k || '') === k) return; if (e) { g.remove(e.m); e.m.material.map.dispose(); e.m.material.dispose(); e.m.geometry.dispose(); signs.splice(signs.indexOf(e.m.material), 1); pesh.delete(i); } if (o) pesh.set(i, { k, m: addSign(o, 10, 1.25, s.x, y, z + s.f * .22, s.f > 0 ? 0 : Math.PI, i === men ? '#0b7285' : '#5b3a86') }); });
    vBand.count = n[0]; vBosh.count = n[1]; sBosh.count = n[2]; for (const m of [vBand, vBosh, sBosh]) m.instanceMatrix.needsUpdate = true; goodsM.visible = !!L[0];
  };
  const setNight = k => { vit.forEach(m => m.emissiveIntensity = .18 + k * .75); night.forEach(m => m.emissiveIntensity = k * .9); mats.glass.emissiveIntensity = k * .55; signs.forEach(m => m.emissiveIntensity = .12 + k * .75); pool.opacity = k * .55; bulb.color.setRGB(.8 + k * .5, .8 + k * .3, .76); };
  const tick = (p, t) => { for (const { m } of pesh.values()) m.visible = Math.abs(p.x - m.position.x) < 110 && Math.abs(p.z - m.position.z) < 110; water.material.normalMap.offset.set(t * .012, t * .02); for (const m of gr) m.visible = Math.abs(p.x - m.cx) < 95 && Math.abs(p.z - m.cz) < 95; };
  return { tick, group: g, solids, rects, setNight, signal, setShops, water, mats };
}
