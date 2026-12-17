// Muzaffar's bedroom — morning. Bed along z (headboard at the back wall), nightstand with the alarm clock
// on his right (-x), window on the back wall (morning sun), desk with medical books, door in the right wall.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, woodFloorTexture, bookSpineTexture } from '../components/textures.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
function box(w, h, d, m, x, y, z, { r = 0, cast = true, receive = true } = {}) {
  const g = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z);
  mesh.castShadow = cast; mesh.receiveShadow = receive; return mesh;
}

const lerpZ = (z) => z < -0.1 ? 0.2 : z < 0.3 ? 0.2 - (z + 0.1) / 0.4 * 0.06 : 0.14;

export class Bedroom {
  constructor() {
    this.group = new THREE.Group();
    const G = this.group;
    const wallM = std(0xe9dcc8, { roughness: 0.95 });
    const wallM2 = std(0xd9cbb6, { roughness: 0.95 });
    const trimM = std(0xf5efe6, { roughness: 0.6 });

    // floor
    const floorTex = woodFloorTexture(); floorTex.repeat.set(2, 2);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.4), std(0xffffff, { map: floorTex, roughness: 0.55 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.85); floor.receiveShadow = true; G.add(floor);
    // ceiling (casts the shadow that makes the window the only sun source)
    const ceil = box(4.8, 0.1, 4.4, wallM, 0, 2.85, 0.85); G.add(ceil);

    // back wall with window opening x[-1.95,-0.95] y[1.0,2.2]
    const BZ = -1.35;
    G.add(box(0.45, 2.8, 0.12, wallM, -2.175, 1.4, BZ));
    G.add(box(3.35, 2.8, 0.12, wallM, 0.725, 1.4, BZ));
    G.add(box(1.0, 1.0, 0.12, wallM, -1.45, 0.5, BZ));
    G.add(box(1.0, 0.6, 0.12, wallM, -1.45, 2.5, BZ));
    // window frame + mullions
    const frameM = std(0xffffff, { roughness: 0.4 });
    for (const [w, h, x, y] of [[1.06, 0.06, -1.45, 2.2], [1.06, 0.08, -1.45, 1.0], [0.06, 1.2, -1.95, 1.6], [0.06, 1.2, -0.95, 1.6], [0.04, 1.2, -1.45, 1.6], [1.0, 0.035, -1.45, 1.62]])
      G.add(box(w, h, 0.07, frameM, x, y, BZ + 0.02));
    G.add(box(1.16, 0.04, 0.2, frameM, -1.45, 0.98, BZ + 0.08)); // sill
    // sky outside
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map: canvasTexture(512, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#7fb2e6'); g.addColorStop(0.55, '#cfe3f2'); g.addColorStop(0.8, '#ffe2b8'); g.addColorStop(1, '#ffd29a');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const s = c.createRadialGradient(w * 0.3, h * 0.72, 5, w * 0.3, h * 0.72, w * 0.35);
      s.addColorStop(0, 'rgba(255,250,230,1)'); s.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = s; c.fillRect(0, 0, w, h);
      c.fillStyle = '#8aa1b8';  // distant city / university silhouettes
      for (let i = 0; i < 14; i++) { const bw = 20 + (i * 37) % 40, bh = 40 + (i * 53) % 90; c.fillRect(i * 38, h * 0.86 - bh, bw, bh + 80); }
      c.fillStyle = '#6f9a6a'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(i * 18, h * 0.88, 14 + (i * 7) % 10, 0, 7); c.fill(); }
    }) }));
    sky.position.set(-1.45, 1.4, -3.2); G.add(sky);
    // curtains
    const curtainM = new THREE.MeshStandardMaterial({ color: 0xf0e6d2, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.94 });
    for (const s of [-1, 1]) {
      const g = new THREE.PlaneGeometry(0.42, 1.75, 24, 1);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 38) * 0.03);
      g.computeVertexNormals();
      const cur = new THREE.Mesh(g, curtainM); cur.position.set(-1.45 + s * 0.68, 1.5, BZ + 0.16); cur.castShadow = true; G.add(cur);
    }
    G.add(box(1.7, 0.03, 0.03, std(0x8a7a66, { metalness: 0.5, roughness: 0.4 }), -1.45, 2.38, BZ + 0.16));

    // left wall, right wall with door opening z[1.0,1.9]
    G.add(box(0.12, 2.8, 4.4, wallM2, -2.4, 1.4, 0.85));
    const RX = 2.4;
    G.add(box(0.12, 2.8, 2.35, wallM2, RX, 1.4, -0.175));
    G.add(box(0.12, 2.8, 1.15, wallM2, RX, 1.4, 2.475));
    G.add(box(0.12, 0.7, 0.9, wallM2, RX, 2.45, 1.45));
    // skirting boards
    G.add(box(4.8, 0.1, 0.02, trimM, 0, 0.05, BZ + 0.07));
    // hallway light behind the door
    const hall = new THREE.Mesh(new THREE.PlaneGeometry(2, 3), new THREE.MeshBasicMaterial({ color: 0xfff4e2 }));
    hall.rotation.y = -Math.PI / 2; hall.position.set(RX + 0.8, 1.2, 1.45); G.add(hall);
    // door (hinged at z=1.9, opens into room toward -z/-x)
    this.door = new THREE.Group(); this.door.position.set(RX - 0.03, 0, 1.9); G.add(this.door);
    const doorM = std(0xb88a5a, { roughness: 0.6 });
    const panel = box(0.05, 2.08, 0.88, doorM, 0, 1.04, -0.44); this.door.add(panel);
    for (const y of [0.55, 1.5]) this.door.add(box(0.06, 0.6, 0.66, std(0xa77a4c, { roughness: 0.6 }), 0, y, -0.44));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), std(0xd8c27a, { metalness: 0.9, roughness: 0.25 }));
    knob.position.set(-0.05, 1.0, -0.8); this.door.add(knob);
    for (const [w, h, z, y] of [[0.08, 2.15, 1.0, 1.07], [0.08, 2.15, 1.9, 1.07], [0.08, 0.08, 1.45, 2.12]])
      G.add(box(0.06, h, w === 0.08 && h === 0.08 ? 0.98 : w, trimM, RX - 0.07, y, z));

    // ----- bed -----
    const bedM = std(0x7a5536, { roughness: 0.55 });
    G.add(box(1.2, 1.05, 0.08, bedM, 0, 0.525, -1.25, { r: 0.02 }));           // headboard
    G.add(box(1.2, 0.3, 2.2, bedM, 0, 0.22, -0.15, { r: 0.02 }));             // frame
    G.add(box(1.12, 0.2, 2.12, std(0xf4f1ea, { roughness: 0.9 }), 0, 0.45, -0.15, { r: 0.06 })); // mattress (top 0.55)
    const pillow = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.1, 0.38, 5, 0.05), std(0xffffff, { roughness: 0.95 }));
    pillow.position.set(0, 0.6, -0.95); pillow.castShadow = true; pillow.receiveShadow = true; G.add(pillow);
    // blanket draped over the sleeping body
    this.blanket = new THREE.Group(); G.add(this.blanket);
    const bt = canvasTexture(256, 256, (c, w, h) => {
      c.fillStyle = '#4f6f99'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(255,255,255,0.13)'; c.lineWidth = 6;
      for (let i = -h; i < w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); }
      c.strokeStyle = 'rgba(20,30,60,0.15)';
      for (let i = 0; i < w * 2; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i - h, h); c.stroke(); }
    });
    bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(3, 4);
    const bg = new THREE.PlaneGeometry(1.46, 1.62, 72, 80);
    bg.rotateX(-Math.PI / 2);
    const p = bg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i) + 0.27; // world z from -0.54 .. 1.08
      p.setZ(i, z);
      let y = 0.575;
      // body under the blanket: flat-topped (super-gaussian) ridge, higher at the chest and the feet
      const ridge = Math.exp(-Math.pow(Math.abs(x) / 0.27, 4));
      const torso = ridge * lerpZ(z) * THREE.MathUtils.smoothstep(z, -0.8, -0.56);
      const feet = Math.exp(-Math.pow(Math.abs(x) / 0.2, 4) - ((z - 0.86) ** 2) / (2 * 0.09 * 0.09)) * 0.2;
      y += Math.max(torso, feet);
      y += Math.sin(x * 14 + z * 3) * 0.006 + Math.sin(z * 11 - x * 5) * 0.005;
      const ax = Math.abs(x);
      if (ax > 0.58) y = 0.575 - (ax - 0.58) * 2.4 + Math.sin(z * 25) * 0.01;
      if (z > 0.98) y = Math.min(y, 0.575 - (z - 0.98) * 2.4);
      if (ax > 0.58) p.setX(i, Math.sign(x) * (0.58 + (ax - 0.58) * 0.25));
      if (z > 0.98) p.setZ(i, 0.98 + (z - 0.98) * 0.25);
      p.setY(i, y);
    }
    bg.computeVertexNormals();
    const blanketMesh = new THREE.Mesh(bg, std(0xffffff, { map: bt, roughness: 0.92, side: THREE.DoubleSide }));
    blanketMesh.castShadow = true; blanketMesh.receiveShadow = true;
    this.blanketMesh = blanketMesh; this.blanket.add(blanketMesh);
    // fold at the top edge
    const fold = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 1.12, 6, 16), std(0xf4f1ea, { roughness: 0.9 }));
    fold.rotation.z = Math.PI / 2; fold.scale.set(1, 1, 0.8); fold.position.set(0, 0.76, -0.54); fold.castShadow = true; this.blanket.add(fold);

    // rug
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.015, 48), std(0xb5654a, { roughness: 1 }));
    rug.scale.z = 0.6; rug.position.set(1.05, 0.008, 0.6); rug.receiveShadow = true; G.add(rug);

    // ----- nightstand + alarm clock -----
    const nsM = std(0x8c6440, { roughness: 0.55 });
    G.add(box(0.48, 0.55, 0.42, nsM, -0.95, 0.275, -0.98, { r: 0.015 }));
    G.add(box(0.4, 0.15, 0.02, std(0x7a5536), -0.95, 0.38, -0.765));
    // lamp
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.03, 24), std(0x333333, { metalness: 0.6, roughness: 0.3 }));
    lampBase.position.set(-1.08, 0.565, -1.08); G.add(lampBase);
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 8), std(0x333333, { metalness: 0.6 })); lampPole.position.set(-1.08, 0.72, -1.08); G.add(lampPole);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.14, 24, 1, true), std(0xf2e4c8, { side: THREE.DoubleSide, roughness: 0.9 }));
    shade.position.set(-1.08, 0.88, -1.08); shade.castShadow = true; G.add(shade);
    // phone + glass of water
    G.add(box(0.075, 0.008, 0.15, std(0x111111, { roughness: 0.3 }), -0.82, 0.555, -1.06));

    this.clock = new THREE.Group(); this.clock.position.set(-0.88, 0.55, -0.86); this.clock.rotation.y = 0.35; G.add(this.clock);
    this.clockBody = new THREE.Group(); this.clock.add(this.clockBody);
    const red = new THREE.MeshPhysicalMaterial({ color: 0xc62f2f, roughness: 0.25, metalness: 0.2, clearcoat: 1 });
    const chrome = std(0xd8d8de, { metalness: 1, roughness: 0.15 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 40), red); body.rotation.x = Math.PI / 2; body.position.y = 0.105; body.castShadow = true;
    this.clockBody.add(body);
    this.clockFaceCanvas = document.createElement('canvas'); this.clockFaceCanvas.width = this.clockFaceCanvas.height = 256;
    this.clockFaceTex = new THREE.CanvasTexture(this.clockFaceCanvas); this.clockFaceTex.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.064, 40), new THREE.MeshStandardMaterial({ map: this.clockFaceTex, roughness: 0.3 }));
    face.position.set(0, 0.105, 0.0256); this.clockBody.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.006, 8, 40), chrome); rim.position.set(0, 0.105, 0.026); this.clockBody.add(rim);
    this.bells = [];
    for (const s of [-1, 1]) {
      const bellG = new THREE.Group(); bellG.position.set(0.045 * s, 0.17, -0.005); bellG.rotation.z = -0.55 * s; this.clockBody.add(bellG);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.04, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), chrome); bell.castShadow = true; bellG.add(bell);
      this.bells.push(bellG);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.06, 10), chrome); leg.position.set(0.05 * s, 0.035, 0); leg.rotation.z = 0.4 * s; this.clockBody.add(leg);
    }
    this.hammer = new THREE.Group(); this.hammer.position.set(0, 0.17, -0.005); this.clockBody.add(this.hammer);
    const hammerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.05, 6), chrome); hammerRod.position.y = 0.025; this.hammer.add(hammerRod);
    const hammerHead = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), chrome); hammerHead.position.y = 0.05; this.hammer.add(hammerHead);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.004, 6, 20, Math.PI), chrome); handle.position.set(0, 0.215, -0.01); this.clockBody.add(handle);

    // ----- desk with medical books, laptop -----
    const deskM = std(0xa47a50, { roughness: 0.5 });
    G.add(box(1.3, 0.04, 0.6, deskM, 1.55, 0.75, -1.0));
    for (const [x, z] of [[0.95, -1.25], [2.15, -1.25], [0.95, -0.75], [2.15, -0.75]]) G.add(box(0.04, 0.75, 0.04, deskM, x, 0.375, z));
    const titles = [['ANATOMIYA', '#7a1f2b'], ['MIKROBIOLOGIYA', '#1f4e7a'], ['PATOFIZIOLOGIYA', '#2d6a3e'], ['FARMAKOLOGIYA', '#6a4a1f'], ['GISTOLOGIYA', '#4a2d6a']];
    let y = 0.77;
    titles.forEach(([t, col], i) => {
      const h = 0.045 + (i % 2) * 0.01;
      const tex = bookSpineTexture(t, col);
      const mats = [std(0xf3ecd8), std(0xf3ecd8), std(col), std(col), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), std(0xf3ecd8)];
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, 0.32), mats);
      b.position.set(2.0 + (i % 2) * 0.015, y + h / 2, -0.95); b.rotation.y = (i % 3 - 1) * 0.06; b.castShadow = true; b.receiveShadow = true;
      G.add(b); y += h;
    });
    // laptop
    G.add(box(0.36, 0.015, 0.25, std(0x9aa0a8, { metalness: 0.7, roughness: 0.3 }), 1.4, 0.78, -0.95));
    const screen = new THREE.Group(); screen.position.set(1.4, 0.787, -1.07); screen.rotation.x = -0.25; G.add(screen);
    screen.add(box(0.36, 0.24, 0.012, std(0x9aa0a8, { metalness: 0.7, roughness: 0.3 }), 0, 0.12, 0));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.21), new THREE.MeshBasicMaterial({ color: 0x1d2836 })); scr.position.set(0, 0.12, 0.007); screen.add(scr);
    // mug
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 20), std(0xffffff, { roughness: 0.3 })); mug.position.set(1.08, 0.82, -0.85); mug.castShadow = true; G.add(mug);
    // chair
    const chairM = std(0x2b2b30, { roughness: 0.6 });
    G.add(box(0.45, 0.05, 0.45, chairM, 1.5, 0.47, -0.45, { r: 0.02 }));
    G.add(box(0.45, 0.5, 0.05, chairM, 1.5, 0.75, -0.24, { r: 0.02 }));
    for (const [x, z] of [[1.3, -0.65], [1.7, -0.65], [1.3, -0.25], [1.7, -0.25]]) G.add(box(0.03, 0.45, 0.03, chairM, x, 0.225, z));

    // ----- posters -----
    const heart = canvasTexture(400, 560, (c, w, h) => {
      c.fillStyle = '#f7f1e6'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#1d2b4a'; c.font = 'bold 44px serif'; c.textAlign = 'center'; c.fillText('ANATOMIYA', w / 2, 70);
      c.font = '22px serif'; c.fillText('COR — YURAK', w / 2, 105);
      c.save(); c.translate(w / 2, h / 2 + 30); c.scale(1.4, 1.4);
      c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(0, 90); c.bezierCurveTo(-120, 10, -90, -80, -20, -60); c.bezierCurveTo(0, -55, 10, -40, 15, -30);
      c.bezierCurveTo(40, -90, 120, -60, 95, 10); c.bezierCurveTo(80, 50, 30, 70, 0, 90); c.fill();
      c.fillStyle = '#2e6fb5'; c.fillRect(-35, -110, 22, 60); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(10, -80, 22, Math.PI, 0); c.lineTo(32, -50); c.lineTo(-12, -50); c.fill();
      c.strokeStyle = '#7b1f17'; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, -20); c.quadraticCurveTo(10, 20, 40, 40); c.stroke();
      c.restore();
      c.fillStyle = '#555'; c.font = '16px sans-serif'; ['Atrium dextrum', 'Ventriculus sinister', 'Aorta'].forEach((s, i) => c.fillText(s, w / 2, h - 70 + i * 22));
    });
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), std(0xffffff, { map: heart, roughness: 0.7 }));
    poster.position.set(1.15, 1.65, BZ + 0.065); poster.receiveShadow = true; G.add(poster);
    const skel = canvasTexture(300, 420, (c, w, h) => {
      c.fillStyle = '#20304d'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#e8eef7'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.arc(w / 2, 70, 30, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(w / 2, 100); c.lineTo(w / 2, 260); c.stroke();
      for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(w / 2, 130 + i * 18, 45 - i * 3, 8, 0, 0, Math.PI); c.stroke(); }
      c.beginPath(); c.moveTo(w / 2 - 60, 120); c.lineTo(w / 2 - 80, 230); c.moveTo(w / 2 + 60, 120); c.lineTo(w / 2 + 80, 230); c.stroke();
      c.beginPath(); c.moveTo(w / 2, 260); c.lineTo(w / 2 - 40, 390); c.moveTo(w / 2, 260); c.lineTo(w / 2 + 40, 390); c.stroke();
      c.fillStyle = '#e8eef7'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillText('SKELETON', w / 2, h - 10);
    });
    const poster2 = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.5), std(0xffffff, { map: skel, roughness: 0.7 }));
    poster2.position.set(1.85, 1.6, BZ + 0.065); G.add(poster2);

    // ----- white coat hanging on a hook by the door (he grabs it in Scene 02) -----
    const hookCoat = new THREE.Group(); hookCoat.position.set(RX - 0.12, 1.15, 0.55); hookCoat.rotation.y = -Math.PI / 2; G.add(hookCoat);
    const coatM = new THREE.MeshPhysicalMaterial({ color: 0xf3f4f7, roughness: 0.8, sheen: 0.5, side: THREE.DoubleSide });
    const hc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.21, 0.95, 32, 1, true, 0.3, Math.PI * 2 - 0.6), coatM); hc.scale.z = 0.35; hc.castShadow = true; hookCoat.add(hc);
    const hs = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), coatM); hs.scale.set(1, 0.4, 0.35); hs.position.y = 0.47; hookCoat.add(hs);
    G.add(box(0.08, 0.03, 0.03, std(0xc0a060, { metalness: 0.8, roughness: 0.3 }), RX - 0.08, 1.66, 0.55));

    // shelf with books on the left wall
    G.add(box(0.25, 0.03, 0.9, deskM, -2.2, 1.55, 0.4));
    for (let i = 0; i < 9; i++) {
      const col = ['#7a1f2b', '#1f4e7a', '#2d6a3e', '#c4a35a', '#5b3a6e', '#a33', '#246'][i % 7];
      const h = 0.2 + (i * 37 % 7) * 0.012;
      G.add(box(0.17, h, 0.04 + (i % 3) * 0.01, std(new THREE.Color(col), { roughness: 0.7 }), -2.2, 1.565 + h / 2, 0.05 + i * 0.075));
    }
    // dust in the sun beam
    const dustN = 220;
    this.dust = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff1d0, transparent: true, opacity: 0.55 }), dustN);
    this.dustSeeds = Array.from({ length: dustN }, (_, i) => [Math.sin(i * 12.9) * 0.5 + 0.5, Math.sin(i * 78.2) * 0.5 + 0.5, Math.sin(i * 37.7) * 0.5 + 0.5]);
    G.add(this.dust);
    // light shaft
    const shaftM = new THREE.MeshBasicMaterial({ color: 0xffe7b8, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const shaftG = new THREE.BufferGeometry();
    const wpts = [[-1.95, 2.2, BZ], [-0.95, 2.2, BZ], [-0.95, 1.0, BZ], [-1.95, 1.0, BZ]];
    const dir = [1.0, -1.05, 1.25];
    const L = 1.25;
    const verts = [];
    const far = wpts.map(p => [p[0] + dir[0] * L, p[1] + dir[1] * L, p[2] + dir[2] * L]);
    for (let i = 0; i < 4; i++) {
      const a = wpts[i], b = wpts[(i + 1) % 4], c = far[(i + 1) % 4], d = far[i];
      verts.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
    shaftG.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    this.shaft = new THREE.Mesh(shaftG, shaftM); G.add(this.shaft);

    // ----- lights -----
    this.sun = new THREE.DirectionalLight(0xffd9a8, 4.2);
    this.sun.position.set(-1.45 - 3.0, 1.6 + 3.15, BZ - 3.75);
    this.sun.target.position.set(-0.2, 0.5, 0.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 0.5, far: 14 });
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.02; this.sun.shadow.radius = 4;
    G.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xc9dcff, 0x6e5644, 0.75); G.add(this.hemi);
    this.bounce = new THREE.PointLight(0xffd7a0, 1.4, 6, 1.6); this.bounce.position.set(-0.6, 1.4, 0.2); G.add(this.bounce);
    this.fill = new THREE.PointLight(0xbcd2ff, 0.8, 8, 1.5); this.fill.position.set(1.5, 2.2, 2.4); G.add(this.fill);
  }

  drawClock(hours, minutes) {
    const c = this.clockFaceCanvas.getContext('2d'), w = 256;
    c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, w, w);
    c.fillStyle = '#222'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 30px serif';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i), w / 2 + Math.sin(a) * 96, w / 2 - Math.cos(a) * 96); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 116 : 110; c.lineWidth = i % 5 ? 2 : 4; c.beginPath(); c.moveTo(w / 2 + Math.sin(a) * r0, w / 2 - Math.cos(a) * r0); c.lineTo(w / 2 + Math.sin(a) * 122, w / 2 - Math.cos(a) * 122); c.stroke(); }
    const hand = (a, len, wid, col) => { c.strokeStyle = col; c.lineWidth = wid; c.lineCap = 'round'; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2 + Math.sin(a) * len, w / 2 - Math.cos(a) * len); c.stroke(); };
    hand((hours % 12 + minutes / 60) / 12 * Math.PI * 2, 58, 9, '#222');
    hand(minutes / 60 * Math.PI * 2, 88, 6, '#222');
    hand(7 / 12 * Math.PI * 2, 70, 3, '#d33'); // alarm hand set to 7:00
    c.fillStyle = '#d33'; c.beginPath(); c.arc(w / 2, w / 2, 8, 0, 7); c.fill();
    c.fillStyle = '#c62f2f'; c.font = 'bold 16px sans-serif'; c.fillText('TONG', w / 2, w / 2 + 45);
    this.clockFaceTex.needsUpdate = true;
  }

  updateDust(t) {
    const d = new THREE.Object3D();
    this.dustSeeds.forEach(([a, b, c], i) => {
      // inside the sun shaft volume
      const u = (a + t * 0.012 * (0.5 + c)) % 1, v = b, w = (c + Math.sin(t * 0.3 + i) * 0.02) % 1;
      const p0 = [-1.95 + v * 1.0, 1.0 + w * 1.2, -1.35];
      d.position.set(p0[0] + u * 1.25 * 1.0, p0[1] - u * 1.25 * 1.05 + Math.sin(t * 0.5 + i) * 0.02, p0[2] + u * 1.25 * 1.25);
      d.scale.setScalar(0.0022 + 0.002 * c);
      d.updateMatrix(); this.dust.setMatrixAt(i, d.matrix);
    });
    this.dust.instanceMatrix.needsUpdate = true;
  }
}
