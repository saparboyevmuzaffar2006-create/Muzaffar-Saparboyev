// Muhit: olam (binolar) + daraxtlar + yozuvlar + dasht + svetofor va tungi chiroqlar. O'yin faqat shu modul bilan gaplashadi
import * as T from 'three';
import { Olam } from './olam.js';
import { Tabiat } from './nature.js';
import { Yozuvlar } from './yozuv.js';
import { teksturalar, devorMat, U } from './tekstura.js';
import { M, QSON } from './qatlam.js';
import { HOVLILAR, SHOPS } from './dunyo.js';
import { shahar, xiva, safar, hovli, tayyorHovli, dokon, maysami, DASHT } from './shahar.js';
const { hypot, abs, min, max, floor, sqrt, round, PI } = Math, lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
/** Uzoqqa cho'zilgan dasht: bitta to'r */
function dasht() { const n = DASHT.length, p = new Float32Array(n * 12), N = new Int8Array(n * 16), u = new Float32Array(n * 8), c = new Uint8Array(n * 16), a = new Uint8Array(n * 16), I = new Uint16Array(n * 6); DASHT.forEach(([x0, x1, z0, z1, y, m, h = 0xffffff], i) => { const s = M[m].s, L = M[m].i, r = [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => round(sqrt(lin(v)) * 255)); [[x0, z1], [x1, z1], [x1, z0], [x0, z0]].forEach(([x, z], k) => { const q = i * 4 + k; p.set([x, y, z], q * 3); N.set([0, 127, 0, 0], q * 4); u.set([x / s, -z / s], q * 2); c.set([...r, 0], q * 4); a.set([L, 255, 0, 0], q * 4); }); I.set([0, 1, 2, 0, 2, 3].map(v => v + i * 4), i * 6); }); const g = new T.BufferGeometry, f = (k, w, s, z) => g.setAttribute(k, new T.BufferAttribute(w, s, z)); f('position', p, 3); f('normal', N, 4, true); f('uv', u, 2); f('color', c, 4, true); f('aux', a, 4, false); g.setIndex(new T.BufferAttribute(I, 1)); return g; }

export class Muhit {
  /** o: { qulf(p, e), odamlar(), lift(L), hovliUyi(n): egasi bor hovli ma'lumoti yoki null, dokonHoli(n) } */
  constructor(scene, R, o = {}) { this.scene = scene; this.R = R; this.o = o; }
  static YUK = QSON + 130;
  async yukla(on = () => { }) {
    await teksturalar(on); const o = this.o, olam = this.olam = new Olam(this.scene, o); o.oldin?.(olam); const a = shahar(), b = xiva(), c = safar(), G = [...a.G, ...b.G, ...c.G], keys = new Set(G.flatMap(g => g.L.map(p => p.k))); for (const k of ['dokon:1', 'dokon:2', 'dokon:3', 'dokon:4', 'uy:0', 'uy:1', 'uy:2', 'hovyer:0', 'hovyer:1', 'hovyer:2', 'dar:0', 'dar:1', 'dar:2', 'dar:3', 'hov:tapchan', 'hov:ishkom', 'hov:hovuz', 'hov:garaj', 'hov:tandir', 'hov:orindiq']) keys.add(k);
    await olam.yukla(keys, on); for (const g of G) olam.qoy(g.id, g.L); HOVLILAR.forEach((_, n) => this.hovliQoy(n)); SHOPS.forEach((_, n) => this.dokonQoy(n));
    const d = this.yer = new T.Mesh(dasht(), devorMat()); d.receiveShadow = true; d.frustumCulled = false; d.yq = 900; this.scene.add(d);
    this.tabiat = new Tabiat(this.scene, this.R, [...a.T, ...b.T, ...c.T]); this.yoz = new Yozuvlar(this.scene); this.fon = []; this.sv = []; for (const g of G) for (const p of g.L) { if (p.k === 'kch:fonar') this.fon.push(p); else if (p.k === 'kch:svet') this.sv.push(p); } this.#chiroqlar(); this.vaqt = 9;
  }
  /** Hovlini qayta quradi. u berilmasa: egasi yo'q, tayyor uy */
  hovliQoy(n, u = this.o.hovliUyi?.(n), men) { this.#almash('h' + n, hovli(n, u || tayyorHovli(n), men)); }
  dokonQoy(n, o = this.o.dokonHoli?.(n)) { this.#almash('d' + n, dokon(n, o)); }
  /** Yaqindagi bino o'zgarsa, avval yangisi tayyorlanadi, keyin eskisi olinadi: ichida turgan odam bir lahza ham bo'sh joyda qolmaydi */
  #almash(id, L) { const o = this.olam, J = this.nav ||= new Map, k = (J.get(id) || 0) + 1; J.set(id, k); if (!o.guruh.get(id)?.some(p => p.d < 45)) return o.qoy(id, L); Promise.all(L.flatMap(p => [o.kut(p.k, 2, 0), o.kut(p.k0 || p.k, 0, 0)])).then(() => { if (J.get(id) === k) o.qoy(id, L); }); }
  #chiroqlar() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#ffcf87'); g.addColorStop(.45, '#5c4120'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const inst = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; this.scene.add(m); return m; };
    this.pool = inst(new T.PlaneGeometry(13, 13).rotateX(-PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: new T.CanvasTexture(c), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), 160);
    this.sig = inst(new T.CircleGeometry(.095, 12), new T.MeshBasicMaterial({ toneMapped: false }), 240); this.O = new T.Object3D; this.ax = 0;
  }
  /** Svetofor: ax yo'nalishiga yashil */
  signal(ax, sariq = 0) { this.ax = ax; this.sariq = sariq; this.vaqt = 9; }
  tun(k) { U.tun.value = k; this.pool.material.opacity = k * .75; this.pool.visible = k > .05 && !this.yoq; }
  #yaqin(P) { // har .35 soniyada: yozuvlar, chiroq doiralari, svetoforlar
    const L = this.olam.nuqtalar(P, 75, ['yozuv']); for (const n of L) { n.m = n.d?.t || n.p.yoz; n.d ||= {}; } this.yoz.qoy(L.filter(n => n.m && n.d.w)); const O = this.O; let k = 0; O.rotation.set(0, 0, 0); O.scale.setScalar(1);
    if (this.pool.visible) for (const p of this.fon) { if (k >= 160 || abs(p.x - P.x) > 100 || abs(p.z - P.z) > 100) continue; O.position.set(p.x, (p.y ?? .15) + .03, p.z); O.updateMatrix(); this.pool.setMatrixAt(k++, O.matrix); } this.pool.count = k; this.pool.instanceMatrix.needsUpdate = true;
    k = 0; const C = this.C ||= [new T.Color(0xff2a1a), new T.Color(0x2bff6a), new T.Color(0x1a1c1c), new T.Color(0xffb020)]; for (const p of this.sv) { if (k > 234 || abs(p.x - P.x) > 85 || abs(p.z - P.z) > 85) continue; const c = [1, 0, -1, 0][p.r], s = [0, 1, 0, -1][p.r], yash = p.sv === this.ax; for (const [x, y, z] of [[0, 3.2, .285], [-3.3, 3.9, .145]]) for (let i = 0; i < 3; i++) { O.position.set(p.x + x * c + z * s, .15 + y + .16 + i * .29, p.z - x * s + z * c); O.rotation.y = p.r * PI / 2; O.updateMatrix(); this.sig.setMatrixAt(k, O.matrix); this.sig.setColorAt(k++, i === 2 && !yash ? C[0] : yash && (this.sariq ? i === 1 : i === 0) ? C[this.sariq ? 3 : 1] : C[2]); } } this.sig.count = k; this.sig.instanceMatrix.needsUpdate = true; if (this.sig.instanceColor) this.sig.instanceColor.needsUpdate = true;
    this.tabiat.butalar = this.olam.nuqtalar(P, 42, ['barg']).slice(0, 380); this.#daraxtTosiq(P);
  }
  /** Yaqindagi daraxt tanalari to'siq bo'ladi */
  #daraxtTosiq(P) { const T0 = this.olam.tos, F = this.dt ||= new Map; for (const [k, o] of this.tabiat.k) { const d = max(abs(o.x - P.x), abs(o.z - P.z)); if (d < 60 && !F.has(k)) { F.set(k, o); T0.qosh(o, o.l.filter(t => t.t < 3).map(t => { const r = .16 + t.s * .07; return [t.x - r, t.x + r, t.z - r, t.z + r, t.y - .5, t.y + 3]; })); } else if (d > 85 && F.has(k)) { F.delete(k); T0.ol(o); } } }
  yur(dt, P, cam) { if (this.yoq) return; this.vaqt += dt; this.olam.yur(dt, P, cam); if (this.vaqt > .35) { this.vaqt = 0; this.#yaqin(P); } this.tabiat.yur(P, cam, maysami, this.olam); }
  /** Butun dunyoni yashiradi (kichik safar sahnasi vaqtida) */
  kor(k) { for (const o of [this.olam.g, this.yer, this.tabiat.g, this.yoz.m, this.pool, this.sig]) o.visible = k; this.yoq = !k; if (!k) this.olam.ufq.bor = false; else this.olam.ue = 1; }
  /** Odam yoki mashina (x, z; yarim eni r, balandligi h) yaqin devorlar ortida ko'rinmay qolganmi */
  yashirin(x, z, r, h) { return !this.yoq && this.olam.yashirin(x - r, x + r, z - r, z + r, h); }
  sifat(k) { this.olam.sif = k; this.tabiat.sif = k; U.rel.value = k > .75 ? 1 : 0; }
}
