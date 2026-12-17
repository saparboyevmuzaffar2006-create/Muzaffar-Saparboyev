// SCENE 01 — TONG (Morning), 00:00–00:35
// Muzaffar sleeps; the alarm rings; he snoozes ("Yana besh daqiqa uxlasam…"); 45 minutes pass;
// the alarm rings again, he realises he is late ("Voy! Bugun dars bor-ku!") and runs out of the room.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Muzaffar } from '../../characters/Muzaffar/Muzaffar.js';
import { Bedroom } from '../../environments/Bedroom.js';
import { track, ramp, smooth, easeOut, easeOutBack, easeIn, easeInOut, wobble, blink, lipAt, clamp, lerp } from '../../animations/anim.js';
import { drawSubtitle, drawTitle, drawFade } from '../../subtitles/overlay.js';

const STEP = 0.32;          // run cadence; must match tools/sfx_music.py footsteps
const RUN_START = 29.5, RUN_END = 31.75;

export async function create(renderer, { W, H }) {
  const cues = await (await fetch('/src/scenes/Scene01/cues.json')).json();
  const lips = {};
  for (const d of cues.dialogue) lips[d.lipsync] = await (await fetch(`/src/audio/lipsync/${d.lipsync}.json`)).json();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101014);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.28;
  scene.fog = new THREE.Fog(0x2a2520, 9, 20);

  const room = new Bedroom(); scene.add(room.group);
  const muz = new Muzaffar(); muz.setOutfit('home'); muz.setBackpack(false); scene.add(muz.root);
  const camera = new THREE.PerspectiveCamera(35, W / H, 0.02, 50);

  // ---------------- camera shots ----------------
  const shots = [
    { t0: 0, t1: 5.5, fov: 38, pos: [[0, [2.15, 1.8, 2.95]], [5.5, [1.55, 1.45, 2.15]]], tgt: [[0, [-0.35, 0.8, -0.45]], [5.5, [-0.3, 0.7, -0.55]]] },
    { t0: 5.5, t1: 8.5, fov: 30, pos: [[5.5, [-0.62, 0.72, -0.2]], [8.5, [-0.7, 0.69, -0.42]]], tgt: [[5.5, [-0.88, 0.66, -0.86]], [8.5, [-0.88, 0.66, -0.86]]], shake: 0.004 },
    { t0: 8.5, t1: 12.0, fov: 34, pos: [[8.5, [-0.25, 1.32, 0.35]], [12, [-0.35, 1.2, 0.05]]], tgt: [[8.5, [-0.45, 0.66, -0.78]], [12, [-0.4, 0.66, -0.8]]] },
    { t0: 12.0, t1: 15.5, fov: 30, pos: [[12, [0.32, 1.12, -0.22]], [15.5, [0.26, 1.02, -0.35]]], tgt: [[12, [0, 0.66, -0.72]], [15.5, [0, 0.66, -0.72]]] },
    { t0: 15.5, t1: 21.1, fov: 40, pos: [[15.5, [1.45, 2.35, 1.5]], [21.1, [1.1, 2.15, 1.05]]], tgt: [[15.5, [-0.45, 0.55, -0.6]], [21.1, [-0.45, 0.55, -0.6]]] },
    { t0: 21.1, t1: 24.95, fov: 26, pos: [[21.1, [-0.45, 0.6, -0.3]], [24.95, [-0.55, 0.62, -0.45]]], tgt: [[21.1, [-0.86, 0.66, -0.84]], [24.95, [-0.86, 0.66, -0.82]]], shake: 0.012 },
    { t0: 24.95, t1: 28.6, fov: 32, pos: [[24.95, [0.18, 1.05, -0.4]], [25.45, [0.18, 1.05, -0.4]], [25.95, [0.3, 1.38, 1.3]], [28.6, [0.2, 1.36, 1.5]]],
      tgt: [[24.95, [0, 0.66, -0.72]], [25.45, [0, 0.66, -0.72]], [25.95, [0, 1.25, -0.05]], [28.6, [0, 1.25, -0.05]]], shake: 0.006 },
    { t0: 28.6, t1: 32.6, fov: 42, pos: [[28.6, [0.0, 1.5, 3.3]], [30.2, [0.5, 1.5, 3.2]], [32.6, [1.0, 1.45, 3.15]]], tgt: [[28.6, [0.8, 1.0, 0.4]], [30.2, [1.5, 1.0, 0.9]], [32.6, [2.35, 1.0, 1.4]]] },
    { t0: 32.6, t1: 35.01, fov: 40, pos: [[32.6, [-0.62, 0.62, 0.55]], [35, [-0.66, 0.5, 0.4]]], tgt: [[32.6, [-0.86, 0.3, -0.72]], [35, [-0.86, 0.12, -0.62]]] },
  ];
  function updateCamera(t) {
    const s = shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1];
    const p = track(t, s.pos), g = track(t, s.tgt);
    const sh = s.shake || 0.002;
    camera.position.set(p[0] + wobble(t, 1, 0.6) * sh, p[1] + wobble(t, 2, 0.6) * sh, p[2] + wobble(t, 3, 0.6) * sh);
    camera.lookAt(g[0] + wobble(t, 4, 0.5) * sh * 0.5, g[1] + wobble(t, 5, 0.5) * sh * 0.5, g[2]);
    camera.fov = s.fov; camera.updateProjectionMatrix();
  }

  // ---------------- clock ----------------
  function updateClock(t) {
    let minutes;
    if (t < 6) minutes = 59 + t / 6 * 0.9;         // 6:59 → 7:00
    else if (t < 15.5) minutes = 60 + (t - 6) / 60;
    else if (t < 21.1) minutes = 60.2 + ramp(t, 15.5, 21.0, easeInOut) * 44.8; // time-lapse to 7:45
    else minutes = 105 + (t - 21.1) / 60;
    room.drawClock(6 + Math.floor(minutes / 60), minutes % 60);
    const ringing = (t >= 6.0 && t < 10.8) ? 1 : (t >= 21.1 && t < 24.9) ? 1.8 : 0;
    const k = ringing ? 1 : 0;
    room.hammer.rotation.z = k * Math.sin(t * Math.PI * 2 * (ringing > 1 ? 22 : 16) / 2) * 0.55;
    room.clockBody.rotation.z = k * Math.sin(t * 83) * 0.035 * ringing;
    room.clockBody.position.y = k * Math.abs(Math.sin(t * 41)) * 0.004 * ringing;
    // the second ring makes it hop to the front edge of the nightstand, then it falls
    const hop = ramp(t, 21.2, 24.8, smooth);
    room.clock.position.set(-0.88 + 0.02 * hop, 0.55, -0.86 + 0.07 * hop);
    room.clock.rotation.set(0, 0.35 - 0.25 * hop, 0);
    if (t > 24.85 && t < 25.0) room.clockBody.rotation.z = Math.sin((t - 24.85) * 60) * 0.12 * (1 - (t - 24.85) / 0.15);
    if (t >= 33.2) {
      const f = clamp((t - 33.2) / 0.35);
      room.clock.position.set(-0.86, 0.55 - 0.55 * easeIn(f) + (t > 33.55 ? Math.max(0, Math.sin((t - 33.55) * 17)) * 0.03 * Math.exp(-(t - 33.55) * 8) : 0), -0.79 + 0.2 * f);
      room.clock.rotation.set(Math.min(1, f * 1.4) * (Math.PI / 2 + 0.05), 0.1, 0);
    } else if (t >= 32.6) {
      room.clock.rotation.x = ramp(t, 32.9, 33.2, easeIn) * 0.35; // teeters on the edge
    }
  }

  // ---------------- character ----------------
  const LIE = { root: [0, 0.66, 0.88], rx: -Math.PI / 2 };
  function lyingPose(t, extra = {}) {
    muz.root.position.set(...LIE.root);
    muz.root.rotation.set(LIE.rx, 0, 0);
    const breathe = Math.sin(t * 1.6);
    return { spineX: breathe * 0.008, armL: [0.08, 0], armR: [0.08, 0], elbowL: 0.1, elbowR: 0.1, neckX: 0.12, ...extra };
  }

  function updateCharacter(t) {
    let pose = {}, face = {};
    const sleepMouth = (t0) => { const s = ((t - t0) % 2.4 + 2.4) % 2.4; return s < 1.3 ? Math.sin(s / 1.3 * Math.PI) * 0.14 : 0.03; };

    if (t < 24.95) {
      // ---- in bed ----
      let neckY = 0, armR = [0.08, 0], elbowR = 0.1, wristR = 0;
      face = { lid: 1, open: sleepMouth(1.2) * (t < 6 ? 1 : 0) + 0.02, smile: 0.1 };
      if (t >= 6.0 && t < 12.0) {
        const annoyed = ramp(t, 6.2, 6.8);
        face = { lid: 1, browFurrow: 0.9 * annoyed, open: 0.08 * annoyed, wide: 0.7 * annoyed, smile: -0.2 };
        neckY = -0.25 * ramp(t, 6.5, 7.5) + 0.1 * Math.sin(t * 3) * annoyed * (t < 8.5 ? 1 : 0);
        // reach for the clock
        const reach = track(t, [[8.7, 0], [10.6, 1], [10.85, 1.03], [11.0, 1], [11.9, 0]]);
        armR = [lerp(0.08, 1.95, reach), lerp(0, -0.18, reach)];
        elbowR = lerp(0.1, 0.25, reach) + (t > 9.4 && t < 10.5 ? Math.sin(t * 7) * 0.1 : 0);
        wristR = 0.3 * reach;
        if (t > 10.8) face = { lid: 1, browFurrow: 0.9 * (1 - ramp(t, 10.9, 11.6)), smile: 0.4 * ramp(t, 11.1, 11.9) };
      }
      if (t >= 12.0 && t < 15.5) {
        // half awake, snoozes
        const lip = lipAt(lips.scene01_muzaffar_01, t, 12.4);
        const eye = track(t, [[12, 1], [12.3, 0.55], [14.4, 0.6], [14.8, 1]]);
        face = { lidL: Math.min(1, eye + 0.12), lidR: eye, browUp: -0.15, browL: 0.15, open: lip.open * 0.75, wide: lip.wide, round: lip.round, smile: 0.25 + 0.35 * ramp(t, 14.6, 15.2), gazeX: -0.2 };
        neckY = track(t, [[12, -0.15], [14.5, -0.1], [15.3, 0.4]]);
      }
      if (t >= 15.5 && t < 21.1) {
        face = { lid: 1, open: sleepMouth(16.2) * (t > 16.2 && t < 18.6 ? 1 : 0.2) + 0.02, smile: 0.35 };
        neckY = 0.4;
      }
      if (t >= 21.1) {
        face = { lid: 1, browFurrow: 1, wide: 0.8, open: 0.1, smile: -0.3 };
        neckY = 0.4 - 0.5 * ramp(t, 21.3, 22.0) + Math.sin(t * 9) * 0.05;
      }
      pose = lyingPose(t, { neckY, armR, elbowR, wristR });
      // blanket gently breathes
      room.blanket.position.set(0, Math.sin(t * 1.6) * 0.003, 0); room.blanket.rotation.set(0, 0, 0);
    } else if (t < 28.6) {
      // ---- wakes up in panic and sits up ----
      const lip = lipAt(lips.scene01_muzaffar_02, t, 25.45);
      const snap = ramp(t, 25.1, 25.22, easeOut);
      const sit = ramp(t, 25.5, 25.95, easeOutBack);
      const look = track(t, [[25.9, 0], [26.2, -0.55], [26.9, -0.55], [27.2, 0.05]]); // glance at the clock, then at us
      face = { lid: 1 - snap, wideEyes: snap * (1 - 0.3 * ramp(t, 27.5, 28.4)), browUp: 0.3 * snap, open: Math.max(lip.open * 0.95, (t > 25.2 && t < 25.45) ? 0.25 : 0), wide: lip.wide, round: lip.round, gazeX: look * 0.6 };
      pose = lyingPose(t, { spineX: sit * Math.PI / 2, neckX: 0.12 * (1 - sit) - 0.1 * sit, neckY: look * 0.6,
        armL: [lerp(0.08, 0.55, sit), lerp(0, -0.9, sit)], armR: [lerp(0.08, 0.55, sit), lerp(0, -0.9, sit)],
        elbowL: lerp(0.1, 1.3, sit) + Math.sin(t * 14) * 0.15 * sit, elbowR: lerp(0.1, 1.3, sit) + Math.sin(t * 14 + 1) * 0.15 * sit,
        fingersL: 0, fingersR: 0, hipL: -0.05 * sit, hipR: -0.05 * sit });
      // the blanket flies off
      const fly = ramp(t, 25.6, 26.4, easeOut);
      room.blanket.position.set(-0.3 * fly, 0.7 * Math.sin(fly * Math.PI) - 0.5 * fly, 1.5 * fly);
      room.blanket.rotation.set(0.25 * Math.sin(fly * Math.PI), 0.3 * fly, -0.3 * Math.sin(fly * Math.PI));
    } else {
      // ---- standing beside the bed, then runs out ----
      room.blanket.position.set(-0.3, -0.5, 1.5); room.blanket.rotation.set(0, 0.3, 0);
      const path = [[28.6, [0.85, 0.3]], [RUN_START, [0.95, 0.45]], [30.6, [1.85, 1.3]], [RUN_END, [2.95, 1.45]]];
      let x, z, heading, run = 0;
      if (t < RUN_START) {
        [x, z] = path[0][1]; heading = track(t, [[28.6, -0.3], [29.25, -0.3], [RUN_START, 1.0]]);
      } else {
        const k = clamp((t - RUN_START) / (RUN_END - RUN_START));
        const pts = path.slice(1).map(p => p[1]);
        const seg = k < 0.45 ? 0 : 1, kk = seg === 0 ? k / 0.45 : (k - 0.45) / 0.55;
        x = lerp(pts[seg][0], pts[seg + 1][0], kk); z = lerp(pts[seg][1], pts[seg + 1][1], kk);
        heading = Math.atan2(pts[seg + 1][0] - pts[seg][0], pts[seg + 1][1] - pts[seg][1]);
        run = ramp(t, RUN_START, RUN_START + 0.2);
      }
      const ph = (t - RUN_START) / (STEP * 2) * Math.PI * 2;
      const s = Math.sin(ph), c = Math.cos(ph);
      muz.root.position.set(x, run * Math.abs(Math.sin(ph)) * 0.05, z);
      muz.root.rotation.set(0, heading, 0);
      const panic = t < RUN_START ? 1 : 0;
      const lookAround = panic * Math.sin((t - 28.6) * 7) * 0.5;
      pose = {
        spineX: run * 0.22, neckX: -run * 0.12, neckY: lookAround,
        hipL: run * -0.75 * s, hipR: run * 0.75 * s, kneeL: run * (0.25 + 0.9 * Math.max(0, -c)), kneeR: run * (0.25 + 0.9 * Math.max(0, c)),
        armL: [0.15 + panic * 0.4, run * 0.8 * s - panic * 0.6], armR: [0.15 + panic * 0.4, -run * 0.8 * s - panic * 0.6],
        elbowL: 0.4 + run * 0.9 + panic * 1.2, elbowR: 0.4 + run * 0.9 + panic * 1.2, fingersL: 0, fingersR: 0,
      };
      face = { wideEyes: 0.7, browUp: 0.4, open: 0.35 + 0.1 * Math.sin(t * 9), round: 0.6, gazeX: lookAround * 0.8 };
    }
    // under the blanket: legs hidden; arms hidden unless reaching out / sitting up
    const underBlanket = t < 25.6;
    for (const l of Object.values(muz.legs)) l.hip.visible = !underBlanket;
    const armsOut = (t >= 8.6 && t < 11.95) || t >= 25.5;
    muz.arms.R.shoulder.visible = armsOut;
    muz.arms.L.shoulder.visible = t >= 25.5;
    face.blink = (face.lid ?? 0) < 0.5 && !(face.lidL || face.lidR) ? blink(t, 1) : 0;
    muz.setPose(pose);
    muz.setFace(face);
  }

  return {
    scene, camera, duration: cues.duration, fps: 24,
    update(t) {
      updateCamera(t);
      updateClock(t);
      updateCharacter(t);
      // door swings open as he arrives
      room.door.rotation.y = ramp(t, 31.2, 31.55, easeOut) * 1.75 - (t > 31.55 ? Math.sin((t - 31.55) * 9) * 0.12 * Math.exp(-(t - 31.55) * 3) : 0);
      // time-lapse: sun climbs and brightens
      const sunK = ramp(t, 15.5, 21.1);
      room.sun.intensity = 4.2 + 1.4 * sunK;
      room.shaft.material.opacity = 0.06 + 0.03 * sunK;
      room.updateDust(t);
    },
    overlay(ctx, t, W, H) {
      drawTitle(ctx, W, H, t, 0.8, 4.9, 'MUZAFFAR', 'ORZULAR VA STETOSKOP');
      for (const d of cues.dialogue) {
        const dur = lips[d.lipsync].duration;
        drawSubtitle(ctx, W, H, t, d.start - 0.1, d.start + dur + 0.4, d.text);
      }
      drawFade(ctx, W, H, t, 0, 0.6, 34.3, 35);
    },
  };
}
