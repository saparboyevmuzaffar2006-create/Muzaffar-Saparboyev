// Character preview sheet: turnaround (front / three-quarter / side / back) and facial expressions.
// t = 0 : full-body turnaround, both outfits
// t = 1 : face turnaround close-up
// t = 2 : expression sheet
// t >= 10: animated 360° turn + talking test (for the preview clip)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Muzaffar } from './Muzaffar/Muzaffar.js';

export async function create(renderer, { W, H }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc9cde0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight(0xfff1e0, 2.4); key.position.set(2, 4, 4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -4; key.shadow.camera.right = 4; key.shadow.camera.top = 3; key.shadow.camera.bottom = -1;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01; scene.add(key);
  const rim = new THREE.DirectionalLight(0xc8d8ff, 1.4); rim.position.set(-3, 3, -3); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xeef0ff, 0x9a8f88, 0.6));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0xc4c7d8, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const views = [0, -Math.PI / 4, -Math.PI / 2, Math.PI];
  const chars = views.map((ry, i) => {
    const c = new Muzaffar(); c.root.position.x = (i - 1.5) * 0.85; c.root.rotation.y = ry; scene.add(c.root); return c;
  });
  const home = new Muzaffar(); home.setOutfit('home'); home.root.position.x = 2.3; scene.add(home.root);

  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 100);
  const expressions = [
    { name: 'Neytral', f: {} },
    { name: 'Tabassum', f: { smile: 1, open: 0.15, wide: 0.6 } },
    { name: 'Hayrat', f: { wideEyes: 1, open: 0.7, round: 0.8 } },
    { name: 'O‘ychan', f: { browFurrow: 0.6, browL: 0.4, gazeX: 0.4, gazeY: 0.3 } },
    { name: 'Uyquli', f: { lid: 0.65, browUp: -0.3, open: 0.05 } },
    { name: 'Gapiryapti', f: { open: 0.45, wide: 0.4, browUp: 0.2 } },
  ];
  let mode = 0, this_expr = '';

  function layout(t) {
    if (t < 1) {
      mode = 0;
      chars.forEach((c, i) => { c.root.visible = true; c.root.position.set((i - 1.5) * 0.85, 0, 0); c.root.rotation.y = views[i]; c.setPose({ armL: [0.12, 0], armR: [0.12, 0] }); c.setFace({}); c.setBackpack(true); });
      home.root.visible = true; home.root.position.set(2.3, 0, 0); home.setPose({}); home.setFace({});
      camera.fov = 30; camera.position.set(0.55, 1.05, 6.4); camera.lookAt(0.55, 0.88, 0);
    } else if (t < 2) {
      mode = 1;
      home.root.visible = false;
      chars.forEach((c, i) => { c.root.visible = true; c.root.position.set((i - 1.5) * 0.36, 0, 0); c.root.rotation.y = views[i]; c.setPose({}); c.setFace({}); c.setBackpack(false); });
      camera.fov = 30; camera.position.set(0, 1.62, 1.35); camera.lookAt(0, 1.6, 0);
    } else if (t < 10) {
      mode = 2;
      home.root.visible = false;
      chars.forEach(c => (c.root.visible = false));
      extra.root.visible = false;
      const c = chars[0], e = expressions[Math.min(5, Math.floor(t - 2))];
      c.root.visible = true; c.root.position.set(0, 0, 0); c.root.rotation.y = 0.25; c.setBackpack(false);
      c.setPose({ headZ: e.name === 'O‘ychan' ? 0.12 : 0 }); c.setFace(e.f); this_expr = e.name;
      camera.fov = 22; camera.position.set(0.08, 1.63, 0.95); camera.lookAt(0, 1.62, 0);
      camera.updateProjectionMatrix(); return;
    } else {
      mode = 3;
      home.root.visible = false; extra.root.visible = false;
      chars.forEach((c, i) => (c.root.visible = i === 0));
      const c = chars[0], tt = t - 10;
      c.root.position.set(0, 0, 0); c.setBackpack(true);
      c.root.rotation.y = Math.sin(tt * 0.7) * 0.9;
      const talk = Math.max(0, Math.sin(tt * 11) * Math.sin(tt * 3.1));
      c.setPose({ armL: [0.12, 0.1 * Math.sin(tt)], armR: [0.12, -0.1 * Math.sin(tt)], neckY: Math.sin(tt * 1.3) * 0.15, headX: Math.sin(tt * 2.1) * 0.05 });
      c.setFace({ open: talk * 0.6, wide: 0.3, smile: 0.4 + 0.4 * Math.sin(tt), blink: (tt % 2.7) < 0.15 ? Math.sin((tt % 2.7) / 0.15 * Math.PI) : 0, browUp: 0.3 * talk });
      camera.fov = 26; camera.position.set(0, 1.45, 2.6 - tt * 0.05); camera.lookAt(0, 1.35, 0);
    }
    camera.updateProjectionMatrix();
  }
  const extra = new Muzaffar(); extra.root.visible = false; scene.add(extra.root);

  return {
    scene, camera, duration: 18, fps: 24,
    update: layout,
    overlay(ctx, t, W, H) {
      ctx.font = 'bold 44px sans-serif'; ctx.fillStyle = '#1b2240';
      ctx.fillText('MUZAFFAR — character sheet', 50, 70);
      ctx.font = '28px sans-serif';
      if (mode === 0) ['Old', 'Uch chorak', 'Yon', 'Orqa', 'Uy kiyimi'].forEach((s, i) => {
        const x = i < 4 ? W / 2 + ((i - 1.5) * 0.85 - 0.55) * 300 : W / 2 + (2.3 - 0.55) * 300;
        ctx.fillText(s, x - 40, H - 40);
      });
      if (mode === 2) { ctx.font = 'bold 64px sans-serif'; ctx.fillText(this_expr, 60, H - 70); }
    },
  };
}
