// Uzoq safar sahnalari (Toshkent, Istanbul, Dubay, Parij) uchun: 2D to'siqlar va materiallar
import * as T from 'three';
import { tileTex } from './build3d.js';
import { A, world } from './assets.js';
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
const facade = kind => new T.MeshStandardMaterial({ map: A.tex['f_' + kind], normalMap: A.tex[`f_${kind}_n`], roughnessMap: A.tex[`f_${kind}_r`], emissiveMap: A.tex[`f_${kind}_e`], emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, roughness: 1, metalness: kind === 'glass' ? .35 : 0, envMapIntensity: kind === 'glass' ? 1.5 : 1 });
let M = null;
export const sahnaMat = () => M ||= { plain: world('suvoq', .22, {}, .72, .6), gisht: world('gisht', .42, {}, [.6, .4, .21]), tiles: new T.MeshStandardMaterial({ map: tileTex(), vertexColors: true, roughness: .35 }), glass: facade('glass') };
