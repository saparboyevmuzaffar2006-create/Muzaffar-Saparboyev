// MUZAFFAR — the single reusable character asset used in every scene.
// Built procedurally in Three.js from the reference sheet (film/reference/muzaffar_reference.png).
// Identity rules (see film/CLAUDE.md): dense short curly black hair on top with faded sides,
// thick dark brows, dark-brown eyes, oval face with defined jaw, straight nose,
// light-medium skin, slim 175 cm body, age 20.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PALETTE = {
  skin: 0xd9a27f,
  skinShadow: 0xb97f60,
  lip: 0xb5705f,
  hair: 0x110d0b,
  hairFade: 0x2a211c,
  brow: 0x14100d,
  iris: 0x3a2213,
  coat: 0xf3f4f7,
  black: 0x17171a,
  trousers: 0x1c1c20,
  sneaker: 0xf6f6f6,
  sole: 0xdcdcdc,
  backpack: 0x1a1a1d,
  metal: 0xb8bcc4,
};

// Head-space proportions (metres)
const HS = { x: 0.098, y: 0.125, z: 0.11 };

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Deform a unit-sphere point into the head shape: oval cranium, tapered defined jaw.
function headShape(v) {
  let { x, y, z } = v;
  if (y < 0) {
    const k = Math.pow(-y, 1.6);
    x *= 1 - 0.30 * k;            // jaw taper
    z *= 1 - 0.08 * k;
    y *= 1.05;                     // slightly longer chin
  }
  if (z > 0) z *= 0.96;            // flatter face plane
  if (z < 0 && y > -0.2) z *= 1.06; // fuller back of skull
  v.set(x * HS.x, y * HS.y, z * HS.z);
  return v;
}

function deformedSphere(widthSeg, heightSeg, opts = {}) {
  const g = new THREE.SphereGeometry(1, widthSeg, heightSeg,
    opts.phiStart ?? 0, opts.phiLength ?? Math.PI * 2, opts.thetaStart ?? 0, opts.thetaLength ?? Math.PI);
  const p = g.attributes.position, v = new THREE.Vector3();
  const grow = opts.grow ?? 1;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    headShape(v).multiplyScalar(grow);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// Paint the faded short hair (undercut) directly into the skull's vertex colours: soft gradient, no hard edges.
function paintScalp(g) {
  const p = g.attributes.position, cols = [];
  const skin = new THREE.Color(PALETTE.skin), fade = new THREE.Color(PALETTE.hairFade), top = new THREE.Color(PALETTE.hair);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / HS.x, y = p.getY(i) / HS.y, z = p.getZ(i) / HS.z;
    // hairline: above the ears on the sides, high on the forehead, low at the nape
    const front = Math.max(0, z);
    const line = -0.05 + 0.62 * Math.pow(front, 1.6) - 0.25 * Math.max(0, -z);
    const k = THREE.MathUtils.smoothstep(y, line - 0.06, line + 0.1);
    // sideburn strip in front of the ear
    const sb = (Math.abs(x) > 0.86 && z > 0 && z < 0.42 && y > -0.32 && y < 0.2) ? THREE.MathUtils.smoothstep(Math.abs(x), 0.86, 0.95) * 0.85 : 0;
    const amount = Math.min(1, Math.max(k, sb));
    c.copy(skin).lerp(fade, amount * 0.92);
    if (y > line + 0.2) c.lerp(top, THREE.MathUtils.smoothstep(y, line + 0.2, line + 0.4));
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
}

function mat(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: o.roughness ?? 0.7, metalness: o.metalness ?? 0, ...o });
}

function capsule(r, len, m) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), m);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

// A limb segment hanging down (-y) from its pivot
function limb(r0, r1, len, m) {
  const g = new THREE.CylinderGeometry(r0, r1, len, 20, 1);
  g.translate(0, -len / 2, 0);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true; mesh.receiveShadow = true;
  const capTop = new THREE.Mesh(new THREE.SphereGeometry(r0, 20, 12), m);
  capTop.castShadow = true;
  mesh.add(capTop);
  return mesh;
}

export class Muzaffar {
  constructor() {
    this.root = new THREE.Group();
    this.root.name = 'Muzaffar';
    this.m = {
      skinPainted: new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.6, sheen: 0.35, sheenColor: new THREE.Color(0xffc9a8), sheenRoughness: 0.6 }),
      skin: new THREE.MeshPhysicalMaterial({ color: PALETTE.skin, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color(0xffc9a8), sheenRoughness: 0.6 }),
      lip: mat(PALETTE.lip, { roughness: 0.45 }),
      hair: mat(PALETTE.hair, { roughness: 0.55 }),
      hairFade: mat(PALETTE.hairFade, { roughness: 0.95 }),
      brow: mat(PALETTE.brow, { roughness: 0.9 }),
      eyeWhite: new THREE.MeshPhysicalMaterial({ color: 0xf3efe9, roughness: 0.15, clearcoat: 1 }),
      iris: new THREE.MeshPhysicalMaterial({ color: PALETTE.iris, roughness: 0.3, clearcoat: 1 }),
      pupil: mat(0x050404, { roughness: 0.2 }),
      highlight: new THREE.MeshBasicMaterial({ color: 0xffffff }),
      mouth: mat(0x3d1010, { roughness: 0.9, side: THREE.DoubleSide }),
      teeth: mat(0xf4f1ea, { roughness: 0.35 }),
      tongue: mat(0xa8474a, { roughness: 0.6 }),
      coat: new THREE.MeshPhysicalMaterial({ color: PALETTE.coat, roughness: 0.78, sheen: 0.5, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide }),
      black: mat(PALETTE.black, { roughness: 0.92 }),
      trousers: mat(PALETTE.trousers, { roughness: 0.85 }),
      sneaker: mat(PALETTE.sneaker, { roughness: 0.5 }),
      sole: mat(PALETTE.sole, { roughness: 0.8 }),
      sock: mat(0x2b2b30, { roughness: 1 }),
      backpack: mat(PALETTE.backpack, { roughness: 0.65 }),
      metal: mat(PALETTE.metal, { roughness: 0.25, metalness: 0.9 }),
      tube: mat(0x202024, { roughness: 0.4 }),
      watchFace: mat(0x1b2a44, { roughness: 0.2, metalness: 0.3 }),
    };
    this.build();
    this.setOutfit('uni');
  }

  build() {
    const m = this.m;
    // ---------- skeleton ----------
    this.hips = new THREE.Group(); this.hips.position.y = 0.9; this.root.add(this.hips);
    this.spine = new THREE.Group(); this.hips.add(this.spine);
    this.chest = new THREE.Group(); this.chest.position.y = 0.3; this.spine.add(this.chest);
    this.neck = new THREE.Group(); this.neck.position.y = 0.235; this.chest.add(this.neck);
    this.headPivot = new THREE.Group(); this.headPivot.position.y = 0.05; this.neck.add(this.headPivot);
    this.head = new THREE.Group(); this.head.position.set(0, 0.115, 0.012); this.headPivot.add(this.head);

    // ---------- torso ----------
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m.trousers);
    pelvis.scale.set(0.155, 0.11, 0.1); pelvis.position.y = 0.02; pelvis.castShadow = true;
    this.spine.add(pelvis);
    const torsoG = new THREE.CapsuleGeometry(0.14, 0.32, 8, 24);
    const torso = new THREE.Mesh(torsoG, m.black);
    torso.scale.set(1.2, 1, 0.7); torso.position.y = 0.2; torso.castShadow = true; torso.receiveShadow = true;
    this.spine.add(torso); this.torso = torso;
    const neckMesh = capsule(0.045, 0.08, m.skin); neckMesh.position.y = 0.05; this.neck.add(neckMesh);
    // T-shirt collar
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 24), m.black);
    collar.rotation.x = Math.PI / 2 - 0.2; collar.position.set(0, 0.19, 0.012); this.chest.add(collar);

    // ---------- lab coat ----------
    this.coat = new THREE.Group(); this.spine.add(this.coat);
    const gap = 0.42;
    const coatBody = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.205, 0.95, 40, 6, true, gap, Math.PI * 2 - gap * 2), m.coat);
    coatBody.scale.set(1.08, 1, 0.74); coatBody.position.y = 0.06; coatBody.castShadow = true; coatBody.receiveShadow = true;
    this.coat.add(coatBody); this.coatBody = coatBody;
    // shoulders yoke
    const yoke = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, gap, Math.PI * 2 - gap * 2, 0, Math.PI / 2), m.coat);
    yoke.scale.set(0.182, 0.045, 0.125); yoke.position.y = 0.53; yoke.castShadow = true;
    this.coat.add(yoke);
    const coatCollar = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 32, Math.PI * 1.5), m.coat);
    coatCollar.rotation.set(Math.PI / 2 - 0.15, 0, Math.PI * 0.75 + Math.PI / 2); coatCollar.position.set(0, 0.555, -0.005); coatCollar.castShadow = true;
    this.coat.add(coatCollar);
    // lapels (V shape)
    for (const s of [-1, 1]) {
      const lap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.008), m.coat);
      lap.position.set(0.05 * s, 0.42, 0.105); lap.rotation.z = -0.32 * s; lap.rotation.x = -0.12; lap.castShadow = true;
      this.coat.add(lap);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.11, 0.006), m.coat);
      pocket.position.set(0.125 * s, -0.17, 0.142); pocket.rotation.y = 0.5 * s; pocket.castShadow = true;
      this.coat.add(pocket);
    }
    // coat front edges (button line)
    for (const s of [-1, 1]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.62, 0.008), m.coat);
      edge.position.set(0.075 * s, -0.08, 0.14); edge.rotation.y = 0.35 * s; edge.castShadow = true;
      this.coat.add(edge);
    }

    // ---------- stethoscope (around neck, hangs on chest) ----------
    this.stetho = new THREE.Group(); this.chest.add(this.stetho);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.07, -0.02, 0.11), new THREE.Vector3(-0.075, 0.12, 0.085), new THREE.Vector3(-0.06, 0.25, 0.01),
      new THREE.Vector3(0, 0.28, -0.06), new THREE.Vector3(0.06, 0.25, 0.01), new THREE.Vector3(0.075, 0.12, 0.085),
      new THREE.Vector3(0.07, -0.05, 0.115)]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.0055, 8), m.tube); tube.castShadow = true;
    this.stetho.add(tube);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 24), m.metal);
    bell.rotation.x = Math.PI / 2; bell.position.set(0.07, -0.065, 0.12); this.stetho.add(bell);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), m.metal);
    tip.position.set(-0.07, -0.03, 0.115); this.stetho.add(tip);

    // ---------- arms ----------
    this.arms = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const shoulder = new THREE.Group(); shoulder.position.set(0.178 * s, 0.2, 0); this.chest.add(shoulder);
      shoulder.rotation.order = 'ZXY';
      const upper = limb(0.047, 0.04, 0.29, m.coat); shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -0.29; shoulder.add(elbow);
      const fore = limb(0.04, 0.034, 0.25, m.coat); elbow.add(fore);
      const wrist = new THREE.Group(); wrist.position.y = -0.255; elbow.add(wrist);
      const cuffSkin = limb(0.028, 0.026, 0.04, m.skin); cuffSkin.position.y = 0.035; wrist.add(cuffSkin);
      // hand
      const palm = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.085, 0.03, 3, 0.012), m.skin);
      palm.position.set(0, -0.045, 0); palm.castShadow = true; wrist.add(palm);
      const fingers = new THREE.Group(); fingers.position.set(0, -0.085, 0); wrist.add(fingers);
      for (let i = 0; i < 4; i++) {
        const f = capsule(0.0085, 0.045 - Math.abs(i - 1.5) * 0.006, m.skin);
        f.position.set((i - 1.5) * 0.017, -0.028, 0); fingers.add(f);
      }
      const thumb = capsule(0.01, 0.035, m.skin); thumb.position.set(0.04 * s, -0.035, 0.012); thumb.rotation.z = 0.6 * s; wrist.add(thumb);
      let watch = null;
      if (side === 'L') {
        watch = new THREE.Group();
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 24), m.metal); band.rotation.x = Math.PI / 2; watch.add(band);
        const face = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.008, 24), m.watchFace); face.rotation.z = Math.PI / 2; face.position.x = 0.031; watch.add(face);
        watch.position.y = 0.02; wrist.add(watch);
      }
      this.arms[side] = { shoulder, upper, elbow, fore, wrist, fingers, cuffSkin, watch };
    }

    // ---------- legs ----------
    this.legs = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const hip = new THREE.Group(); hip.position.set(0.085 * s, 0, 0); this.hips.add(hip);
      const thigh = limb(0.065, 0.05, 0.42, m.trousers); hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -0.42; hip.add(knee);
      const shin = limb(0.05, 0.042, 0.4, m.trousers); knee.add(shin);
      const ankle = new THREE.Group(); ankle.position.y = -0.41; knee.add(ankle);
      const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.075, 0.27, 4, 0.035), m.sneaker);
      shoe.position.set(0, -0.045, 0.05); shoe.castShadow = true; ankle.add(shoe);
      const sole = new THREE.Mesh(new RoundedBoxGeometry(0.105, 0.025, 0.275, 3, 0.01), m.sole);
      sole.position.set(0, -0.08, 0.05); ankle.add(sole);
      this.legs[side] = { hip, thigh, knee, shin, ankle, shoe, sole };
    }

    // ---------- backpack ----------
    this.backpack = new THREE.Group();
    const bag = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.4, 0.15, 4, 0.05), m.backpack);
    bag.castShadow = true; this.backpack.add(bag);
    const pocketB = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.16, 0.06, 3, 0.025), m.backpack);
    pocketB.position.set(0, -0.08, -0.09); this.backpack.add(pocketB);
    for (const s of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 20, Math.PI), m.backpack);
      strap.position.set(0.09 * s, 0.06, 0.08); strap.rotation.y = Math.PI / 2; strap.rotation.z = Math.PI / 2;
      this.backpack.add(strap);
    }
    this.backpack.position.set(0, 0.28, -0.2); this.spine.add(this.backpack);

    this.buildHead();
  }

  buildHead() {
    const m = this.m, H = this.head;
    const skullG = deformedSphere(96, 72);
    paintScalp(skullG);
    const skull = new THREE.Mesh(skullG, this.m.skinPainted);
    skull.castShadow = true; skull.receiveShadow = true; H.add(skull);

    // ears
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m.skin);
      ear.scale.set(0.012, 0.03, 0.021); ear.position.set(0.094 * s, -0.004, -0.008); ear.rotation.y = -0.3 * s;
      ear.castShadow = true; H.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({ color: PALETTE.skinShadow, roughness: 0.8 }));
      inner.scale.set(0.006, 0.019, 0.012); inner.position.set(0.102 * s, -0.004, -0.004); H.add(inner);
    }

    // nose — straight bridge + rounded tip
    const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.0068, 0.03, 6, 12), m.skin);
    bridge.position.set(0, -0.008, 0.103); bridge.rotation.x = -0.36; bridge.scale.set(1, 1, 0.9); H.add(bridge);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0098, 18, 12), m.skin);
    tip.position.set(0, -0.031, 0.112); tip.scale.set(1.1, 0.85, 0.95); H.add(tip);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 12, 8), m.skin);
      wing.position.set(0.0105 * s, -0.034, 0.104); H.add(wing);
    }

    // eyes
    this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const socket = new THREE.Group(); socket.position.set(0.0365 * s, 0.008, 0.081); H.add(socket);
      const ball = new THREE.Group(); socket.add(ball);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.0205, 24, 18), m.eyeWhite); ball.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0118, 20, 14), m.iris); iris.scale.set(1, 1, 0.45); iris.position.z = 0.016; ball.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 16, 10), m.pupil); pupil.scale.set(1, 1, 0.4); pupil.position.z = 0.0204; ball.add(pupil);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 8, 6), m.highlight); hl.position.set(0.0045, 0.0045, 0.0214); ball.add(hl);
      // eyelids: hemispherical skin caps rotating over the ball
      const lidG = new THREE.SphereGeometry(0.0234, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      const upper = new THREE.Mesh(lidG, m.skin); socket.add(upper);
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.0234, 0.0018, 6, 24, Math.PI), m.brow);
      lash.rotation.x = Math.PI / 2; upper.add(lash);
      const lower = new THREE.Mesh(lidG, m.skin); lower.rotation.x = Math.PI; socket.add(lower);
      // brows: thick, dark
      const brow = new THREE.Group(); brow.position.set(0.039 * s, 0.043, 0.1); H.add(brow);
      const browMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.0065, 0.03, 6, 12), m.brow);
      browMesh.rotation.z = Math.PI / 2 + 0.12 * s; browMesh.scale.set(1, 1, 0.7); brow.add(browMesh);
      const browTail = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.012, 6, 8), m.brow);
      browTail.position.set(0.02 * s, -0.004, -0.004); browTail.rotation.z = Math.PI / 2 - 0.5 * s; brow.add(browTail);
      this.eyes[side] = { socket, ball, upper, lower, brow, s };
    }

    // mouth (rebuilt per frame from parameters)
    this.mouth = new THREE.Group(); this.mouth.position.set(0, -0.06, 0.094); H.add(this.mouth);
    this.mouthCavity = new THREE.Mesh(new THREE.BufferGeometry(), m.mouth); this.mouth.add(this.mouthCavity);
    this.upperLip = new THREE.Mesh(new THREE.BufferGeometry(), m.lip); this.mouth.add(this.upperLip);
    this.lowerLip = new THREE.Mesh(new THREE.BufferGeometry(), m.lip); this.mouth.add(this.lowerLip);
    this.teeth = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.008, 0.008, 2, 0.003), m.teeth); this.teeth.position.set(0, 0.0, -0.004); this.mouth.add(this.teeth);
    this.tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), m.tongue); this.tongue.scale.set(0.014, 0.004, 0.008); this.tongue.position.z = -0.006; this.mouth.add(this.tongue);
    // chin / jaw piece that drops when mouth opens


    // ---------- hair ----------
    // faded sides & back (short)
    const capTop = new THREE.Mesh(deformedSphere(48, 24, { thetaLength: 0.95, grow: 1.03 }), m.hair);
    capTop.castShadow = true; H.add(capTop);
    // dense curls on top (instanced)
    const rnd = seeded(2006);
    const curlGeo = new THREE.IcosahedronGeometry(1, 2);
    const N = 2200;
    const curls = new THREE.InstancedMesh(curlGeo, m.hair, N);
    curls.castShadow = true;
    const dummy = new THREE.Object3D(), v = new THREE.Vector3(), color = new THREE.Color();
    let n = 0;
    while (n < N) {
      v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1);
      if (v.lengthSq() > 1 || v.lengthSq() < 0.01) continue;
      v.normalize();
      const front = v.z, side = Math.abs(v.x);
      let minY = 0.42 + 0.25 * side * side;      // curls stay on top; sides faded
      if (front > 0.55) minY = 0.5;                // forehead hairline
      if (front < -0.4) minY = 0.25;               // back of crown
      if (v.y < minY) continue;
      const dir = v.clone();
      const base = headShape(v.clone());
      const height = 0.45 + 0.55 * Math.min(1, (v.y - minY) / 0.4); // more volume on top
      const out = 0.004 + 0.03 * height * Math.pow(rnd(), 0.6);
      base.addScaledVector(dir, out);
      if (front > 0.55) base.y -= 0.004 + 0.008 * rnd(); // fringe falls slightly forward
      dummy.position.copy(base);
      const r = 0.0075 + 0.0055 * rnd();
      dummy.scale.set(r * (0.9 + 0.3 * rnd()), r * (0.8 + 0.3 * rnd()), r * (0.9 + 0.3 * rnd()));
      dummy.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
      dummy.updateMatrix();
      curls.setMatrixAt(n, dummy.matrix);
      color.setHSL(0.06, 0.25, 0.03 + 0.06 * rnd());
      curls.setColorAt(n, color);
      n++;
    }
    H.add(curls);
    this.curls = curls;
  }

  setOutfit(kind) {
    this.outfit = kind;
    const uni = kind === 'uni';
    this.coat.visible = uni;
    this.stetho.visible = uni;
    this.backpack.visible = uni && this.showBackpack !== false;
    for (const a of Object.values(this.arms)) {
      a.upper.material = uni ? this.m.coat : this.m.black;
      a.upper.children[0].material = a.upper.material;
      a.fore.material = uni ? this.m.coat : this.m.skin;
      a.fore.children[0].material = a.fore.material;
      if (a.watch) a.watch.visible = uni;
    }
    // home: short sleeves → shorten the sleeve visually
    for (const a of Object.values(this.arms)) a.upper.scale.set(uni ? 1 : 1.08, uni ? 1 : 0.55, uni ? 1 : 1.08);
    // upper arm skin under short sleeve
    for (const a of Object.values(this.arms)) {
      if (!a.skinUpper) {
        a.skinUpper = limb(0.038, 0.036, 0.29, this.m.skin); a.shoulder.add(a.skinUpper);
      }
      a.skinUpper.visible = !uni;
    }
    for (const l of Object.values(this.legs)) {
      l.shoe.material = uni ? this.m.sneaker : this.m.sock;
      l.sole.visible = uni;
    }
  }

  setBackpack(on) { this.showBackpack = on; this.backpack.visible = on && this.outfit === 'uni'; }

  // ---------- facial rig ----------
  // f: { blink, lidL, lidR (0 open .. 1 closed), wideEyes, browUp, browFurrow, browL, browR,
  //      open, wide, round, smile, gazeX, gazeY, jaw }
  setFace(f = {}) {
    const blink = f.blink ?? 0;
    const wideEyes = f.wideEyes ?? 0;
    for (const [side, e] of Object.entries(this.eyes)) {
      const lidClose = Math.min(1, Math.max(0, (side === 'L' ? f.lidL : f.lidR) ?? f.lid ?? 0) + blink);
      // upper lid angle: open (-0.55, raised more when wideEyes) → closed (+1.45)
      e.upper.rotation.x = -0.55 - wideEyes * 0.35 + lidClose * 2.0;
      e.lower.rotation.x = Math.PI + 0.6 + wideEyes * 0.2 - lidClose * 0.25 - (f.smile ?? 0) * 0.12;
      e.ball.rotation.y = (f.gazeX ?? 0) * 0.45;
      e.ball.rotation.x = -(f.gazeY ?? 0) * 0.35;
      const up = (f.browUp ?? 0) + (side === 'L' ? f.browL ?? 0 : f.browR ?? 0) + wideEyes * 0.6;
      const furrow = f.browFurrow ?? 0;
      e.brow.position.y = 0.043 + up * 0.009 - furrow * 0.004;
      e.brow.position.x = e.s * (0.039 - furrow * 0.004);
      e.brow.rotation.z = e.s * (furrow * 0.35 - up * 0.12);
      const pupilScale = 1 - wideEyes * 0.3;
      e.ball.children[2].scale.set(pupilScale, pupilScale, 0.4);
    }
    this.buildMouth(f.open ?? 0, f.wide ?? 0, f.round ?? 0, f.smile ?? 0);
  }

  buildMouth(open, wide, round, smile) {
    open = Math.max(0, Math.min(1, open));
    const hw = 0.021 * (1 + 0.25 * wide - 0.35 * round + 0.12 * smile);
    const cornerY = 0.004 * smile - 0.002 * (1 - smile) * 0.5;
    const upperY = 0.002 + open * 0.004;
    const lowerY = -0.002 - open * 0.019;
    const seg = 20;
    const upperPts = [], lowerPts = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg * 2 - 1; // -1..1
      const x = u * hw;
      const bend = 1 - u * u;
      const z = -0.012 * u * u;
      upperPts.push(new THREE.Vector3(x, cornerY * (u * u) + upperY * bend + 0.0015 * Math.cos(u * Math.PI * 1.5) * bend, z));
      lowerPts.push(new THREE.Vector3(x, cornerY * (u * u) + lowerY * bend + 0.002 * smile * bend, z));
    }
    const mk = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 8);
    this.upperLip.geometry.dispose(); this.upperLip.geometry = mk(upperPts, 0.0042);
    this.lowerLip.geometry.dispose(); this.lowerLip.geometry = mk(lowerPts, 0.0052 + 0.001 * round);
    // cavity between lips
    const pos = [];
    for (let i = 0; i < seg; i++) {
      const a = upperPts[i], b = upperPts[i + 1], c = lowerPts[i], d = lowerPts[i + 1];
      pos.push(a.x, a.y, a.z - 0.002, c.x, c.y, c.z - 0.002, b.x, b.y, b.z - 0.002);
      pos.push(b.x, b.y, b.z - 0.002, c.x, c.y, c.z - 0.002, d.x, d.y, d.z - 0.002);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    this.mouthCavity.geometry.dispose(); this.mouthCavity.geometry = g;
    this.teeth.visible = open > 0.08;
    this.teeth.position.y = upperY - 0.004;
    this.teeth.scale.x = hw / 0.021 * 0.9;
    this.tongue.visible = open > 0.25;
    this.tongue.position.y = lowerY + 0.006;
  }

  // ---------- body posing ----------
  // p: { spineX, spineZ, spineY, neckX, neckY, neckZ, headX, headY, headZ,
  //      armL:[z,x,y], armR, elbowL, elbowR, wristL, wristR,
  //      hipL, hipR (x), kneeL, kneeR, ankleL, ankleR, hipSpread }
  setPose(p = {}) {
    this.spine.rotation.set(p.spineX ?? 0, p.spineY ?? 0, p.spineZ ?? 0);
    this.neck.rotation.set(p.neckX ?? 0, p.neckY ?? 0, p.neckZ ?? 0);
    this.headPivot.rotation.set(p.headX ?? 0, p.headY ?? 0, p.headZ ?? 0);
    for (const side of ['L', 'R']) {
      const a = this.arms[side], s = side === 'L' ? 1 : -1;
      const arm = p['arm' + side] ?? [0.12, 0, 0];
      a.shoulder.rotation.set(arm[1], arm[2] ?? 0, arm[0] * s);
      a.elbow.rotation.set(-(p['elbow' + side] ?? 0.15), 0, 0);
      a.wrist.rotation.set(p['wrist' + side] ?? 0, 0, 0);
      const fingerCurl = p['fingers' + side] ?? 0.2;
      a.fingers.rotation.x = -fingerCurl;
      const l = this.legs[side];
      l.hip.rotation.set(p['hip' + side] ?? 0, 0, (p.hipSpread ?? 0) * s);
      l.knee.rotation.set(p['knee' + side] ?? 0, 0, 0);
      l.ankle.rotation.set(p['ankle' + side] ?? 0, 0, 0);
    }
    // fake cloth: coat flares with leg motion / velocity
    const flare = p.coatFlare ?? 0;
    this.coatBody.rotation.x = -flare * 0.25;
    this.coatBody.scale.set(1.08 + flare * 0.05, 1, 0.74 + flare * 0.06);
  }
}
