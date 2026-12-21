// Chorraha: o'yin sikli, haydash, buyurtmalar, interfeys
import * as T from '../vendor/three.module.min.js';
import { CARS, PAINTS, UPGRADES, RIDERS, RANKS, XS, ZS } from './data.js';
import { Batch } from './geo.js';
import { buildWorld, baseMap, near, places, nodes, project, route, signal } from './world.js';
import { playerCar } from './cars.js';
import { Traffic } from './traffic.js';
import * as A from './audio.js';

const $ = id => document.getElementById(id), rnd = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), som = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' soʻm';
const KEY = 'chorraha.save.v1', touch = matchMedia('(pointer:coarse)').matches;
const S = { money: 30000, trips: 0, stars: 0, rated: 0, car: 'zirak', own: { zirak: { paint: 0, up: {} } }, fuel: 1, hp: 100, hour: 8.5, seen: false, set: { sound: true, radio: true, wheel: false, high: true } };
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { Object.assign(S, d, { set: { ...S.set, ...d.set } }); } } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };

/* ---------- sahna ---------- */
const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, .3, 1600);
function quality() { renderer.setPixelRatio(Math.min(devicePixelRatio, S.set.high ? 2 : 1.2)); W.sun.castShadow = S.set.high; resize(); }
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 72 : 58; cam.updateProjectionMatrix(); }
addEventListener('resize', resize);
await Promise.race([document.fonts.load('700 40px Onest', 'Aʻ'), new Promise(r => setTimeout(r, 1500))]).catch(() => { });
const W = buildWorld(scene), traffic = new Traffic(scene), map = baseMap();

const P = { x: 0, z: 0, h: 0, vx: 0, vz: 0, v: 0, st: 0, roll: 0, pitch: 0 }; let car, def, st;
function stats(id = S.car) { const d = CARS.find(c => c.id === id), u = S.own[id]?.up || {}; return { top: d.top * (1 + .03 * (u.engine || 0)), acc: d.acc * (1 + .08 * (u.engine || 0)), brake: 15 * (1 + .12 * (u.brakes || 0)), grip: d.grip * (1 + .08 * (u.brakes || 0)), tank: d.tank * (1 + .15 * (u.tank || 0)) }; }
const head = new T.SpotLight(0xfff0cf, 0, 62, .52, .6, 1.1); head.castShadow = false; scene.add(head, head.target);
function setCar(id = S.car, paint = S.own[S.car].paint) { if (car) { scene.remove(car.root); car.dispose(); } def = CARS.find(c => c.id === id); car = playerCar(def, PAINTS[paint]); scene.add(car.root); st = stats(id); }
function park() { const p = places.find(q => q.type === 'theatre'); P.x = p.x; P.z = p.z; P.h = -Math.PI / 2 * Math.sign(-p.oz || 1); P.h = p.oz < 0 ? Math.PI / 2 : -Math.PI / 2; P.vx = P.vz = P.v = 0; }

/* halqa, strelkalar, yo'lovchi */
const ring = new T.Group(), rm = new T.MeshBasicMaterial({ color: 0xf7a62b, transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false });
ring.add(new T.Mesh(new T.RingGeometry(3.7, 4.5, 40).rotateX(-Math.PI / 2).translate(0, .07, 0), rm));
const beam = new T.Mesh(new T.CylinderGeometry(4.1, 4.1, 5, 32, 1, true).translate(0, 2.5, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: rm.color } }, vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;uniform vec3 c;void main(){gl_FragColor=vec4(c,(1.-y)*.45);}' })); ring.add(beam); ring.visible = false; scene.add(ring);
const pin = new T.Mesh(new T.OctahedronGeometry(1).scale(.8, 1.3, .8).translate(0, 8, 0), rm); ring.add(pin);
const chev = new T.InstancedMesh((() => { const s = new T.Shape(); s.moveTo(0, .9); s.lineTo(.95, -.25); s.lineTo(.95, -.9); s.lineTo(0, .2); s.lineTo(-.95, -.9); s.lineTo(-.95, -.25); s.closePath(); return new T.ShapeGeometry(s).rotateX(Math.PI / 2); })(), new T.MeshBasicMaterial({ color: 0x35d6c0, transparent: true, opacity: .85, side: T.DoubleSide, depthWrite: false }), 26); chev.frustumCulled = false; scene.add(chev); const O = new T.Object3D();
const rider = new T.Group(), rMat = new T.MeshLambertMaterial({ color: 0x888888 }), vMat = new T.MeshLambertMaterial({ vertexColors: true });
{ const b = new T.Mesh(new T.CapsuleGeometry(.27, .62, 4, 10).translate(0, 1.15, 0), rMat), d = new T.Mesh(new Batch().add(new T.SphereGeometry(.19, 12, 10), 0xd8a27c, 0, 1.86, 0).add(new T.SphereGeometry(.2, 12, 6, 0, 6.3, 0, 1.5), 0x2a1f1a, 0, 1.9, -.03).box(.17, .8, .2, 0x2e3440, -.13, .4, 0).box(.17, .8, .2, 0x2e3440, .13, .4, 0).box(.45, .4, .2, 0x7b4a2b, .55, .2, 0).build(), vMat), arm = new T.Mesh(new T.CapsuleGeometry(.08, .55, 3, 6).translate(0, .3, 0), rMat); arm.position.set(-.28, 1.45, 0); rider.add(b, d, arm); rider.userData.arm = arm; rider.traverse(o => o.castShadow = true); rider.visible = false; scene.add(rider); }

/* ---------- boshqaruv ---------- */
const K = {}, inp = { l: 0, r: 0, g: 0, b: 0, w: 0 };
const hold = (id, k) => { const e = $(id), up = () => { inp[k] = 0; e.classList.remove('on'); }; e.addEventListener('pointerdown', v => { v.preventDefault(); try { e.setPointerCapture(v.pointerId); } catch { } inp[k] = 1; e.classList.add('on'); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, up); };
hold('bL', 'l'); hold('bR', 'r'); hold('bG', 'g'); hold('bB', 'b');
{ const w = $('wheel'); let x0 = null; w.addEventListener('pointerdown', e => { x0 = e.clientX; try { w.setPointerCapture(e.pointerId); } catch { } }); w.addEventListener('pointermove', e => { if (x0 !== null) inp.w = clamp((e.clientX - x0) / 80, -1, 1); }); for (const n of ['pointerup', 'pointercancel']) w.addEventListener(n, () => { x0 = null; inp.w = 0; }); }
addEventListener('keydown', e => { if (e.repeat) return; K[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (mode === 'drive') { if (e.code === 'KeyH') horn(); if (e.code === 'KeyC') view = (view + 1) % 3; if (e.code === 'KeyE' && !$('act').hidden) $('act').click(); if (e.code === 'Escape') pause(); } else if (e.code === 'Escape' && mode === 'pause') closeSet(); });
addEventListener('keyup', e => K[e.code] = 0); addEventListener('blur', () => { for (const k in K) K[k] = 0; });
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());
addEventListener('pointerdown', () => { A.start(); A.apply(mode === 'drive'); }); addEventListener('click', e => { if (e.target.closest?.('button') && !e.target.closest('#hud')) A.sfx.tap(); });
document.addEventListener('visibilitychange', () => { A.suspend(document.hidden); if (document.hidden) { save(); if (mode === 'drive') pause(); } });
const horn = () => { A.sfx.horn(); for (const q of traffic.cars) if (Math.hypot(q.x - P.x, q.z - P.z) < 22) q.wait += 4; };
$('bHorn').onpointerdown = horn; $('bCam').onclick = () => view = (view + 1) % 3; $('bPause').onclick = () => pause();

/* ---------- holat ---------- */
let mode = 'menu', view = 0, time = 0, job = null, path = null, pathT = 0, idle = 0, orbit = .6, cur = null, shake = 0, redCd = 0, inBox = null, actFn = null, toastT, sayT, saveT = 0;
const show = (id, on) => $(id).hidden = !on;
function toast(t, good) { const e = $('toast'); e.textContent = t; e.className = 'on' + (good ? ' good' : ''); clearTimeout(toastT); toastT = setTimeout(() => e.className = good ? 'good' : '', 2100); }
function say(t) { $('say').textContent = t; show('say', true); clearTimeout(sayT); sayT = setTimeout(() => show('say', false), 5200); }
const fade = fn => { $('fade').classList.add('on'); setTimeout(() => { fn(); $('fade').classList.remove('on'); }, 380); };
const rank = () => RANKS.filter(r => S.trips >= r[0]).at(-1)[1], rating = () => S.rated ? S.stars / S.rated : 5;
function hudMoney() { $('money').textContent = som(S.money); $('rate').textContent = '★ ' + rating().toFixed(1); }
function career() { $('career').textContent = `${rank()} · ${S.trips} ta safar · ${som(S.money)}`; }
function toMenu() { mode = 'menu'; job = null; path = null; ring.visible = rider.visible = false; chev.count = 0; for (const i of ['hud', 'settings', 'garage', 'done', 'offers']) show(i, false); show('menu', true); career(); A.apply(false); A.engine(0, 0, false); park(); save(); }
function drive() { mode = 'drive'; show('menu', false); show('hud', true); hudMoney(); layout(); A.apply(true); if (!S.seen) { mode = 'pause'; show('help', true); } }
$('play').onclick = () => fade(() => { park(); S.fuel = Math.max(S.fuel, .15); idle = 0; snap = true; drive(); }); $('hOk').onclick = () => { S.seen = true; save(); show('help', false); mode = 'drive'; };
function layout() { show('steer', !S.set.wheel); show('wheel', S.set.wheel); }

/* sozlamalar va pauza */
let fromPause = false;
function pause() { if (mode !== 'drive') return; mode = 'pause'; fromPause = true; A.engine(0, 0, false); A.apply(false); openSet(); }
function openSet() {
  $('sT').textContent = fromPause ? 'Pauza' : 'Sozlamalar'; $('sX').textContent = fromPause ? 'Davom etish' : 'Yopish';
  const o = [['sound', 'Tovush', ['Yoqilgan', 'Oʻchiq']], ['radio', 'Radio', ['Yoqilgan', 'Oʻchiq']], ['wheel', 'Boshqaruv', ['Rul', 'Tugmalar']], ['high', 'Grafika', ['Yuqori', 'Tejamkor']]];
  $('sBody').innerHTML = o.map(([k, n, v]) => `<div class="opt"><span>${n}</span><button data-k="${k}">${v[S.set[k] ? 0 : 1]}</button></div>`).join('') + (fromPause ? '<button class="big" id="sMenu">Smenani yakunlash</button>' : '');
  for (const b of $('sBody').querySelectorAll('[data-k]')) b.onclick = () => { S.set[b.dataset.k] = !S.set[b.dataset.k]; Object.assign(A.opts, { sound: S.set.sound, radio: S.set.radio }); A.apply(false); if (b.dataset.k === 'high') quality(); layout(); save(); openSet(); };
  if (fromPause) $('sMenu').onclick = () => fade(toMenu); show('settings', true);
}
function closeSet() { if ($('settings').hidden) return; show('settings', false); if (fromPause) { fromPause = false; mode = 'drive'; A.apply(true); } }
$('toSet').onclick = () => { fromPause = false; openSet(); }; $('sX').onclick = closeSet;

/* garaj */
let gBack = 'menu', shown;
function openGarage(back) { gBack = back; mode = 'garage'; shown = S.car; show('menu', false); show('hud', false); show('garage', true); A.engine(0, 0, false); drawGarage(); }
$('toGarage').onclick = () => openGarage('menu');
$('gX').onclick = () => { setCar(); show('garage', false); save(); if (gBack === 'menu') toMenu(); else { snap = true; drive(); } };
function drawGarage() {
  $('gMoney').textContent = 'Hisobda ' + som(S.money); const bar = (v, m) => `<i><u style="width:${Math.min(100, v / m * 100)}%"></u></i>`, own = S.own[S.car], fix = Math.round((100 - S.hp) * 450);
  $('gBody').innerHTML = CARS.map(c => { const o = S.own[c.id], s = stats(c.id), t = S.car === c.id ? 'Tanlangan' : o ? 'Tanlash' : som(c.price); return `<div class="car ${shown === c.id ? 'sel' : ''}" data-c="${c.id}"><b>${c.name}</b><small>${c.note}</small><button data-b="${c.id}" ${S.car === c.id || (!o && S.money < c.price) ? 'disabled' : ''}>${t}</button><div class="bars">Tezlik ${bar(s.top, 48)} Tezlanish ${bar(s.acc, 16)} Bak ${bar(s.tank, 110)} Tarif ${bar(c.fare, 2.2)}</div></div>`; }).join('')
    + `<h3>Rang</h3><div class="paints">${PAINTS.map((p, i) => `<button data-p="${i}" aria-label="Rang ${i + 1}" class="${own.paint === i ? 'on' : ''}" style="background:#${p.toString(16).padStart(6, '0')}"></button>`).join('')}</div><h3>Yaxshilash</h3>`
    + UPGRADES.map(u => { const l = own.up[u.id] || 0, p = u.base * (l + 1); return `<div class="car"><b>${u.name} — ${l}/3</b><small>${u.note}</small><button data-u="${u.id}" ${l > 2 || S.money < p ? 'disabled' : ''}>${l > 2 ? 'Toʻliq' : som(p)}</button></div>`; }).join('')
    + `<div class="car"><b>Taʼmirlash</b><small>Holati ${Math.round(S.hp)}%</small><button id="fix" ${fix < 1 || S.money < fix ? 'disabled' : ''}>${fix < 1 ? 'Soz' : som(fix)}</button></div>`;
  const q = s => $('gBody').querySelectorAll(s), again = () => { hudMoney(); save(); drawGarage(); };
  for (const e of q('[data-c]')) e.onclick = v => { if (v.target.closest('button')) return; shown = e.dataset.c; setCar(shown, S.own[shown]?.paint ?? 0); drawGarage(); };
  for (const b of q('[data-b]')) b.onclick = () => { const c = CARS.find(k => k.id === b.dataset.b); if (!S.own[c.id]) { S.money -= c.price; S.own[c.id] = { paint: 0, up: {} }; S.hp = 100; S.fuel = 1; A.sfx.cash(); } S.car = shown = c.id; setCar(); again(); };
  for (const b of q('[data-p]')) b.onclick = () => { own.paint = +b.dataset.p; shown = S.car; setCar(); again(); };
  for (const b of q('[data-u]')) b.onclick = () => { const u = UPGRADES.find(k => k.id === b.dataset.u), l = own.up[u.id] || 0; S.money -= u.base * (l + 1); own.up[u.id] = l + 1; shown = S.car; setCar(); A.sfx.cash(); again(); };
  $('fix').onclick = () => { S.money -= fix; S.hp = 100; A.sfx.cash(); again(); };
}

/* ---------- buyurtmalar ---------- */
let list = [];
function openOffers() {
  if (mode !== 'drive' || job) return; mode = 'pause'; A.engine(0, 0, false); const pk = places.filter(p => p.ride).map(p => ({ p, d: route(P.x, P.z, p.x, p.z).len })).sort((a, b) => a.d - b.d).filter(q => q.d > 25), used = new Set();
  list = [0, 1, 2].map(i => {
    let a; do a = pk[Math.random() * 9 | 0]; while (used.has(a.p)); used.add(a.p); const r = RIDERS[(Math.random() * RIDERS.length | 0)]; let b, len; do { b = rnd(places); len = route(a.p.x, a.p.z, b.x, b.z).len; } while (!b.ride || b === a.p || len < 220);
    return { a: a.p, d: a.d, b, len, r, name: rnd(r.names), fare: Math.round((9000 + len * 26) * r.pay * def.fare / 500) * 500, limit: Math.round((len / 9.5 + 26) * r.time) };
  });
  $('oList').innerHTML = list.map((o, i) => `<div class="offer"><b>${o.name}</b><small>${o.r.kind}</small><span>${o.a.name} → ${o.b.name}</span><small>Mijozgacha ${Math.round(o.d / 10) * 10} m, yoʻl ${(o.len / 1000).toFixed(1)} km</small><span class="fare">${som(o.fare)}</span><button data-i="${i}">Qabul qilish</button></div>`).join('');
  for (const b of $('oList').querySelectorAll('button')) b.onclick = () => { job = { ...list[b.dataset.i], stage: 0, mood: 100, t: 0, hits: 0, reds: 0 }; closeOffers(); setGoal(job.a, 0xf7a62b); rider.position.set(job.a.px, .16, job.a.pz); rider.rotation.y = Math.atan2(job.a.ox, job.a.oz); rMat.color.set(job.r.color); rider.visible = true; $('face').style.setProperty('--c', '#' + job.r.color.toString(16).padStart(6, '0')); };
  show('offers', true); A.sfx.order();
}
function closeOffers() { show('offers', false); mode = 'drive'; idle = -14; } $('oX').onclick = closeOffers;
function setGoal(p, c) { ring.position.set(p.x, 0, p.z); rm.color.set(c); ring.visible = true; pathT = 0; }
function finish() {
  const late = Math.max(0, job.t - job.limit), m = clamp(job.mood - late * .9, 0, 100), stars = clamp(Math.round(1 + m / 23), 1, 5), tip = stars === 5 ? Math.round(job.fare * .2 / 500) * 500 : stars === 4 ? Math.round(job.fare * .08 / 500) * 500 : 0, cut = stars < 3 ? Math.round(job.fare * .25 / 500) * 500 : 0, sum = job.fare + tip - cut, before = rank();
  S.money += sum; S.trips++; S.rated++; S.stars += stars; save(); hudMoney(); A.sfx.door(); A.sfx.cash(); mode = 'pause'; A.engine(0, 0, false);
  $('dT').textContent = 'Yetib keldingiz'; $('dS').innerHTML = `${job.name}, ${job.b.name}<br><span class="stars" aria-label="${stars} yulduz">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span>${rank() !== before ? '<br><b>Yangi unvon: ' + rank() + '</b>' : ''}`;
  $('dTab').innerHTML = [['Yoʻl haqi', som(job.fare)], ['Choychaqa', som(tip)], cut && ['Norozilik chegirmasi', '−' + som(cut)], ['Vaqt', `${Math.round(job.t)} s / ${job.limit} s`], job.hits && ['Toʻqnashuvlar', job.hits], job.reds && ['Qizilda oʻtish', job.reds]].filter(Boolean).map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  $('dSum').textContent = '+' + som(sum); job = null; path = null; ring.visible = false; show('done', true);
}
$('dOk').onclick = () => { show('done', false); mode = 'drive'; idle = 0; };

/* ---------- fizika ---------- */
const cL = () => car.s.L / 2 - .85;
function step(dt) {
  const steerIn = clamp(inp.r - inp.l + (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0) + inp.w, -1, 1); let gas = inp.g || K.ArrowUp || K.KeyW ? 1 : 0; const brk = inp.b || K.ArrowDown || K.KeyS || K.Space ? 1 : 0;
  if (S.fuel <= 0) gas = 0;
  const fx = Math.sin(P.h), fz = Math.cos(P.h), rx = -fz, rz = fx; let vf = P.vx * fx + P.vz * fz, vr = P.vx * rx + P.vz * rz;
  const off = !onRoad(P.x, P.z), top = st.top * (S.hp < 30 ? .65 : 1) * (off ? .55 : 1);
  if (gas) vf += st.acc * Math.max(0, 1 - vf / top) * (vf < 0 ? 2.4 : 1) * dt; if (brk) vf = vf > .4 ? Math.max(0, vf - st.brake * dt) : Math.max(-6, vf - 5 * dt);
  vf -= vf * (gas ? .02 : .28) * dt + Math.sign(vf) * Math.min(Math.abs(vf), (off ? 2.5 : .5) * dt); if (vf > top) vf -= (vf - top) * 1.5 * dt; vr *= Math.exp(-st.grip * dt);
  const max = .6 / (1 + Math.abs(vf) * .062); P.st += clamp(steerIn * max - P.st, -(steerIn ? 1.9 : 3) * dt, (steerIn ? 1.9 : 3) * dt); const yaw = vf / 2.7 * Math.tan(P.st); P.h -= yaw * dt;
  P.vx = fx * vf + rx * vr; P.vz = fz * vf + rz * vr; P.x += P.vx * dt; P.z += P.vz * dt; const dv = (vf - P.v) / dt; P.v = vf; P.gas = gas; P.brk = brk;
  P.roll += (clamp(yaw * vf * .006, -.07, .07) - P.roll) * Math.min(1, dt * 7); P.pitch += (clamp(-dv * .0045, -.045, .06) - P.pitch) * Math.min(1, dt * 7);
  S.fuel = Math.max(0, S.fuel - (Math.abs(vf) * dt * .0085 + dt * .012) * def.eat / st.tank); if (job?.stage === 1) { const g = Math.abs(yaw * vf); if (g > 9) job.mood -= (g - 9) * .5 * job.r.care * dt; if (dv < -13) job.mood -= 5 * job.r.care * dt; if (off && vf > 4) job.mood -= 3 * job.r.care * dt; }
  // devorlar
  for (const s of [1, -1]) {
    const c = cL() * s; let x = P.x + Math.sin(P.h) * c, z = P.z + Math.cos(P.h) * c; const r = .98;
    for (const o of near(x, z)) { const qx = clamp(x, o.x0, o.x1), qz = clamp(z, o.z0, o.z1); let dx = x - qx, dz = z - qz, d = Math.hypot(dx, dz); if (d >= r) continue; if (d < .001) { const a = [x - o.x0, o.x1 - x, z - o.z0, o.z1 - z], i = a.indexOf(Math.min(...a)); dx = [-1, 1, 0, 0][i]; dz = [0, 0, -1, 1][i]; push(dx, dz, a[i] + r, c, .25); } else push(dx / d, dz / d, r - d, c, .25); x = P.x + Math.sin(P.h) * c; z = P.z + Math.cos(P.h) * c; }
    const [a0, a1, b0, b1] = W.bounds; if (x < a0) push(1, 0, a0 - x, c, .3); if (x > a1) push(-1, 0, x - a1, c, .3); if (z < b0) push(0, 1, b0 - z, c, .3); if (z > b1) push(0, -1, z - b1, c, .3);
    for (const q of traffic.cars) { if (Math.abs(q.x - P.x) > 8 || Math.abs(q.z - P.z) > 8) continue; for (const k of [1, 0, -1]) { const m = (q.L / 2 - .9) * k, dx = x - q.x - Math.sin(q.h) * m, dz = z - q.z - Math.cos(q.h) * m, d = Math.hypot(dx, dz) || .01; if (d < 1.85) { const h = push(dx / d, dz / d, 1.85 - d, c, .2, Math.sin(q.h) * q.v, Math.cos(q.h) * q.v); if (h > 1.5) q.stun = 2.2; q.v = 0; break; } } }
  }
  redCd -= dt; const n = nodes.find(n => Math.abs(P.x - n.x) < 9 && Math.abs(P.z - n.z) < 9);
  if (n && n !== inBox && n.light && P.v > 3 && redCd <= 0) { const ax = Math.abs(P.vx) > Math.abs(P.vz) ? 'x' : 'z'; if (signal(n, ax, time) === 2) { redCd = 5; S.money = Math.max(0, S.money - 5000); hudMoney(); toast('Qizil chiroq! Jarima 5 000 soʻm'); A.sfx.bad(); if (job) { job.reds++; job.mood -= 9; } } } inBox = n || null;
}
let hitCd = 0;
function push(nx, nz, d, c, bounce, ox = 0, oz = 0) {
  P.x += nx * d; P.z += nz * d; const vn = (P.vx - ox) * nx + (P.vz - oz) * nz; if (vn >= 0) return 0; P.vx -= nx * vn * (1 + bounce); P.vz -= nz * vn * (1 + bounce); P.h += (Math.cos(P.h) * nx - Math.sin(P.h) * nz) * Math.sign(c) * Math.min(.05, -vn * .006);
  const k = -vn; if (k > 2.5 && hitCd <= 0) { hitCd = .5; S.hp = Math.max(0, S.hp - k * .9); A.sfx.crash(k); shake = Math.min(1, k * .07); if (job?.stage === 1) { job.hits++; job.mood -= (6 + k * 1.6) * job.r.care; if (k > 5) say(rnd(['Voy! Ehtiyot boʻling!', 'Sekinroq, iltimos!', 'Bu nima boʻldi?!'])); } if (S.hp <= 0) wreck('Mashina ishdan chiqdi', 40000); } return k;
}
const onRoad = (x, z) => XS.some(a => Math.abs(x - a) < 8.4) && project(x, z).d < 8.6 || ZS.some(a => Math.abs(z - a) < 8.4) && project(x, z).d < 8.6;
function wreck(why, cost) { if (mode !== 'drive') return; mode = 'pause'; A.engine(0, 0, false); fade(() => { const g = places.find(p => p.type === 'garage'); P.x = g.x; P.z = g.z; P.h = g.oz ? Math.PI / 2 : (g.ox > 0 ? Math.PI : 0); P.vx = P.vz = P.v = 0; const c = Math.min(S.money, cost); S.money -= c; S.hp = Math.max(S.hp, 60); S.fuel = Math.max(S.fuel, .4); job = null; path = null; ring.visible = rider.visible = false; snap = true; mode = 'drive'; idle = -3; hudMoney(); save(); toast(`${why}. Evakuator: ${som(c)}`); }); }

/* ---------- har kadr ---------- */
let snap = true; const cp = new T.Vector3(), look = new T.Vector3(), tmp = new T.Vector3();
function game(dt) {
  hitCd -= dt; step(dt / 2); if (mode !== 'drive') return; step(dt / 2); if (mode !== 'drive') return; const sp = Math.hypot(P.vx, P.vz);
  S.hour = (S.hour + dt / 34) % 24; A.engine(sp, P.gas || 0, S.fuel > 0, def.id === 'humo'); if (S.fuel <= 0 && sp < .3) return wreck('Yoqilgʻi tugadi', 30000);
  let act = null; for (const p of places) if (!p.ride && sp < 2 && Math.hypot(P.x - p.x + p.ox * 9, P.z - p.z + p.oz * 9) < 19) { if (p.type === 'gas' && S.fuel < .97) { const need = (1 - S.fuel) * st.tank, c = Math.min(S.money, need * 700); act = [`Bakni toʻldirish — ${som(c)}`, () => { S.money -= c; S.fuel = Math.min(1, S.fuel + c / 700 / st.tank); hudMoney(); A.sfx.cash(); toast('Bak toʻldirildi', true); save(); }]; } if (p.type === 'garage') act = ['Ustaxonaga kirish', () => job?.stage ? toast('Avval yoʻlovchini yetkazing') : openGarage('drive')]; }
  if (!job) { idle += dt; if (!act) act = ['Buyurtmalarni ochish', openOffers]; if (idle > 2.2 && sp < 1) openOffers(); }
  else {
    const g = job.stage ? job.b : job.a, d = Math.hypot(P.x - g.x, P.z - g.z); if (job.stage) { job.t += dt; if (job.mood <= 0) { toast(`${job.name} mashinadan tushib ketdi`); A.sfx.bad(); S.rated++; S.stars++; job = null; path = null; ring.visible = false; idle = -2; hudMoney(); save(); return; } }
    if (d < 5.5 && sp < .8) { if (job.stage) return finish(); rider.visible = false; job.stage = 1; job.d0 = 1; A.sfx.door(); setGoal(job.b, 0x23c4ae); say(rnd(job.r.say)); }
  }
  actFn = act?.[1]; show('act', !!act); if (act && $('act').textContent !== act[0]) $('act').textContent = act[0];
  if ((pathT -= dt) <= 0) { pathT = .4; path = job ? route(P.x, P.z, ring.position.x, ring.position.z) : null; hudSlow(); } if ((saveT += dt) > 15) { saveT = 0; save(); }
  $('spd').firstChild.textContent = Math.round(sp * 3.6); drawMap();
}
$('act').onclick = () => actFn?.();
function hudSlow() {
  const h = S.hour | 0, m = (S.hour % 1 * 60) | 0; $('clock').textContent = `${String(h).padStart(2, '0')}:${String(m - m % 5).padStart(2, '0')}`; for (const [i, v] of [['fuel', S.fuel * 100], ['hp', S.hp]]) { $(i).firstChild.style.width = v + '%'; $(i).classList.toggle('low', v < 22); }
  show('card', !!job); if (!job) return; $('cWho').textContent = job.stage ? job.b.name : `${job.name} kutmoqda`; $('cGoal').textContent = job.stage ? `${job.name}, ${job.r.kind.toLowerCase()}` : job.a.name; const l = Math.ceil(job.limit - job.t); $('cTime').textContent = job.stage ? (l >= 0 ? `${l / 60 | 0}:${String(l % 60).padStart(2, '0')}` : `+${-l} s`) : som(job.fare); $('cTime').className = l < 0 ? 'late' : ''; $('cDist').textContent = `${Math.round(path.len / 10) * 10} m`; $('mood').firstChild.style.width = clamp(job.mood, 0, 100) + '%';
}
const mc = $('map').getContext('2d');
function drawMap() {
  const z = 1.25; mc.setTransform(1, 0, 0, 1, 0, 0); mc.fillStyle = '#c9cfa2'; mc.fillRect(0, 0, 300, 300); mc.translate(150, 185); mc.rotate(P.h + Math.PI); mc.scale(z, z); mc.translate(-P.x, -P.z); mc.drawImage(map.c, -map.ox, -map.oz);
  if (path) { mc.strokeStyle = '#0f9a8c'; mc.lineWidth = 7; mc.lineJoin = mc.lineCap = 'round'; mc.beginPath(); mc.moveTo(P.x, P.z); for (const p of path.pts) mc.lineTo(p.x, p.z); mc.stroke(); }
  const dot = (x, y, c, r, t) => { const dx = x - P.x, dz = y - P.z, d = Math.hypot(dx, dz), k = t && d > 92 ? 92 / d : 1; mc.fillStyle = c; mc.beginPath(); mc.arc(P.x + dx * k, P.z + dz * k, r, 0, 7); mc.fill(); mc.lineWidth = 2; mc.strokeStyle = '#fff'; mc.stroke(); };
  for (const p of places) if (!p.ride) dot(p.x, p.z, p.type === 'gas' ? '#d2402f' : '#23324a', 6, p.type === 'gas' && S.fuel < .25); if (job) dot(ring.position.x, ring.position.z, '#f7a62b', 9, true);
  mc.setTransform(1, 0, 0, 1, 150, 185); mc.fillStyle = '#0a3640'; mc.strokeStyle = '#fff'; mc.lineWidth = 4; mc.beginPath(); mc.moveTo(0, -18); mc.lineTo(13, 14); mc.lineTo(0, 7); mc.lineTo(-13, 14); mc.closePath(); mc.stroke(); mc.fill();
}
function arrows() {
  let i = 0; if (path && mode !== 'menu') { const pts = path.pts; let left = (time * 5) % 6 + 5; for (let k = 0; k + 1 < pts.length && i < 26; k++) { const a = k ? pts[k] : pts[0], b = pts[k + 1], L = Math.hypot(b.x - a.x, b.z - a.z); if (L < .5) continue; const dx = (b.x - a.x) / L, dz = (b.z - a.z) / L; while (left < L - (k + 2 < pts.length ? 8 : 5) && i < 26) { O.position.set(a.x + dx * left - dz * 3.7, .06, a.z + dz * left + dx * 3.7); O.rotation.set(0, Math.atan2(dx, dz), 0); O.updateMatrix(); chev.setMatrixAt(i++, O.matrix); left += 6; } left = Math.max(8, left - L); } }
  chev.count = i; chev.instanceMatrix.needsUpdate = true;
}
function camera(dt) {
  const s = car.s; if (mode === 'menu' || mode === 'garage') { orbit += dt * .12; const g = mode === 'garage', r = g ? 7.2 : 8.6; cp.set(P.x + Math.sin(orbit) * r, 2 + Math.sin(orbit * .7) * .5, P.z + Math.cos(orbit) * r); cam.position.copy(cp); look.set(P.x, .9, P.z); cam.lookAt(look); const v = innerWidth > innerHeight; cam.setViewOffset(innerWidth, innerHeight, v ? (g ? .2 : -.2) * innerWidth : 0, v ? 0 : (g ? .22 : 0) * innerHeight, innerWidth, innerHeight); return; }
  if (cam.view) cam.clearViewOffset(); const fx = Math.sin(P.h), fz = Math.cos(P.h); if (view === 2) { cam.position.set(P.x + fx * .35, s.roof - .02, P.z + fz * .35); cam.position.addScaledVector(tmp.set(fx, 0, fz), s.g[1] * .4 + .5); look.set(P.x + fx * 20, .6, P.z + fz * 20); cam.lookAt(look); return; }
  const back = view ? 12 : 8, up = view ? 6 : 3.5; tmp.set(P.x - fx * back, up, P.z - fz * back); if (snap) { cp.copy(tmp); snap = false; } const k = 1 - Math.exp(-6.5 * dt); cp.lerp(tmp, k); const dx = cp.x - P.x, dz = cp.z - P.z, d = Math.hypot(dx, dz) || 1, lim = clamp(d, back * .8, back * 1.35); cam.position.set(P.x + dx / d * lim, cp.y, P.z + dz / d * lim);
  if (shake > .01) { cam.position.y += (Math.random() - .5) * shake * .4; cam.position.x += (Math.random() - .5) * shake * .4; shake *= Math.exp(-6 * dt); } look.set(P.x + fx * 4, view ? 0 : .35, P.z + fz * 4); cam.lookAt(look);
}
let lastT = performance.now(), slow = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - lastT) / 1000, dt = Math.min(.05, Math.max(.001, raw)); lastT = now; const live = mode !== 'pause';
  if (live) { time += dt; if (mode === 'drive') game(dt); traffic.update(dt, time, P, d => d < 30 && A.sfx.far()); for (const f of W.anim) f(dt); }
  car.root.position.set(P.x, .02 + (onRoadY(P.x, P.z) ? 0 : .15), P.z); car.root.rotation.y = P.h; car.body.rotation.set(P.pitch, 0, P.roll); for (const w of car.wheels) { w.m.rotation.x += P.v * dt / car.s.r * (live ? 1 : 0); if (w.front) w.piv.rotation.y = -P.st; } car.tail.color.set(P.brk && mode === 'drive' ? 0xff2a22 : W.night > .3 ? 0xa8181c : 0x7a1016); car.sign.material.color.set(job?.stage ? 0x8a7a60 : 0xffffff);
  const fx = Math.sin(P.h), fz = Math.cos(P.h); head.position.set(P.x + fx * 1.6, 1.15, P.z + fz * 1.6); head.target.position.set(P.x + fx * 20, .1, P.z + fz * 20); head.intensity = W.night * 120;
  pin.rotation.y = time * 2; pin.position.y = Math.sin(time * 3) * .5; if (rider.visible) rider.userData.arm.rotation.z = Math.PI * .12 + Math.sin(time * 7) * .35; if (live) arrows(); W.lights(time); W.time(mode === 'menu' || mode === 'garage' ? 17.4 : S.hour, P); camera(dt); renderer.render(scene, cam);
  if (S.set.high && mode === 'drive' && !document.hidden) { slow = raw > .036 ? slow + raw : Math.max(0, slow - raw * .5); if (slow > 7 && !W.eco) { W.eco = 1; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.3)); resize(); } }
}
const onRoadY = (x, z) => project(x, z).d < 8;
A.opts.sound = S.set.sound; A.opts.radio = S.set.radio; setCar(); park(); quality(); career(); requestAnimationFrame(frame); $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 550);
// sinov uchun ichki tutqich
window.chorraha = { S, P, renderer, places, traffic, W, route, get mode() { return mode; }, get time() { return time; }, get job() { return job; }, tick(n, dt = .033) { for (let i = 0; i < n && mode === 'drive'; i++) { time += dt; game(dt); if (mode === 'drive') traffic.update(dt, time, P, () => { }); } }, inp, get path() { return path; } };
