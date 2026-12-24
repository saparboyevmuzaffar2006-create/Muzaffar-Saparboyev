// Peshtaxta va lavhalardagi yozuvlar: bitta katta tasvir (atlas), bitta chizish
import * as T from 'three';
import { U } from './tekstura.js';
const W = 512, H = 80, UST = 2, QAT = 25, N = 100; // ko'pi bilan 50 xil yozuv, 100 ta lavha
export class Yozuvlar {
  constructor(scene) {
    this.c = document.createElement('canvas'); this.c.width = W * UST; this.c.height = 2048; this.x = this.c.getContext('2d'); this.t = new T.CanvasTexture(this.c); this.t.colorSpace = T.SRGBColorSpace; this.t.anisotropy = 4; this.joy = new Map; this.navbat = Array.from({ length: UST * QAT }, (_, i) => i);
    const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)); this.uv = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.uv.setUsage(T.DynamicDrawUsage); g.setAttribute('joy', this.uv); const m = new T.MeshStandardMaterial({ map: this.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: .8, emissive: 0xffffff, emissiveMap: this.t });
    m.onBeforeCompile = s => { s.uniforms.tun = U.tun; s.vertexShader = 'attribute vec4 joy;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=joy.xy+uv*joy.zw;vEmissiveMapUv=vMapUv;'); s.fragmentShader = 'uniform float tun;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.06+tun*.5;'); };
    this.m = new T.InstancedMesh(g, m, N); this.m.frustumCulled = false; this.m.count = 0; this.m.renderOrder = 2; scene.add(this.m); this.O = new T.Object3D;
  }
  #yoz(i, m, d) { const x = (i % UST) * W, y = Math.floor(i / UST) * (H + 1), c = this.x, nis = d.w / d.h, bh = Math.min(H, W / nis), bw = bh * nis; c.clearRect(x, y, W, H + 1); if (d.bg) { c.fillStyle = d.bg; c.fillRect(x, y, bw, bh); } c.fillStyle = d.fg || '#5a3a1c'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = bh * .74; c.font = `600 ${s}px Rubik,sans-serif`; const w = c.measureText(m).width; if (w > bw * .94) s *= bw * .94 / w; c.font = `600 ${s}px Rubik,sans-serif`; c.fillText(m, x + bw / 2, y + bh * .53); return [x / this.c.width, 1 - (y + bh) / 2048, bw / this.c.width, bh / 2048]; }
  /** L: [{ x, y, z, ry, d: { w, h, fg, bg }, m: matn }] - yaqindan uzoqqa saralangan */
  qoy(L) {
    let n = 0, yangi = false; const bor = new Set; for (const q of L) { if (n >= N) break; if (!q.m) continue; const k = `${q.m}|${q.d.fg}|${q.d.bg}|${(q.d.w / q.d.h).toFixed(1)}`; bor.add(k); q.k = k; n++; } n = 0;
    for (const q of L) { if (!q.k || n >= N) continue; let e = this.joy.get(q.k); if (!e) { let i = this.navbat.pop(); if (i === undefined) { for (const [k, v] of this.joy) if (!bor.has(k)) { this.joy.delete(k); i = v.i; break; } if (i === undefined) continue; } e = { i, uv: this.#yoz(i, q.m, q.d) }; this.joy.set(q.k, e); yangi = true; } this.O.position.set(q.x, q.y, q.z); this.O.rotation.y = q.ry; this.O.scale.set(q.d.w, q.d.h, 1); this.O.updateMatrix(); this.m.setMatrixAt(n, this.O.matrix); this.uv.array.set(e.uv, n * 4); n++; }
    this.m.count = n; this.m.visible = n > 0; this.m.instanceMatrix.needsUpdate = this.uv.needsUpdate = true; if (yangi) this.t.needsUpdate = true;
  }
}
