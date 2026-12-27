// Ishlar: hammollik, qovun terish, kuryerlik, mashina yuvish
import * as T from 'three';
import { scene, cam, cv } from './sahna.js';
import { prop } from './assets.js';
import { carMesh } from './cars.js';
import { COLORS, PLACES, fmt } from './data.js';
import { HOVLILAR } from './dunyo.js';
import { RASTALAR } from './shahar.js';
import { HAQ } from './qoida.js';
import { S, G, P, car, mode, sin, cos, min, max, PI, hypot, random, floor, round, clamp, lerp, dist, abs, tugma } from './umumiy.js';
import { toast, bajar, kirim, open, close, bt, row } from './ekran.js';
import { hud } from './hud.js';
import { sound } from './tovush.js';
import { inp } from './boshqaruv.js';
import { minTush } from './mashina.js';
import { avtobus } from './savdo.js';
import { taksiTugat, taksiTugma, taksiYozuvi, taksiHaq } from './buyurtma.js';
export const charchagan = () => { if (S.food < 6) return toast('Och qoldingiz. Avval ovqatlaning'), true; if (S.en < 6) return toast('Charchadingiz. Uxlang yoki dam oling'), true; return false; };
export const sarf = n => { S.en = max(0, S.en - n); S.food = max(0, S.food - n * .5); };
const boshla = J => { if (G.J?.t === 'taksi') { if (G.J.o) { toast('Avval taksi buyurtmasini tugating'); return false; } taksiTugat(); } if (charchagan()) return false; if (mode.in) { minTush(); if (mode.in) return false; } close(); G.nav = null; G.J = J; hud(); return true; };
export const tugat = t => { if (G.W) yuvTugat(); G.J = null; P.pose = 0; G.nav = null; if (t) toast(t); hud(); };

// ---------- hammollik: yuk mashinasidan rastalarga ----------
const YUK = { x: -90, z: 128.4 }, RAST = RASTALAR.filter(r => r.z < 170 && r.x < -68).map(r => ({ x: r.x, z: r.z + (r.r === 2 ? -2 : 2) })), quti = prop('cardboard_box_01'); quti.visible = false; scene.add(quti);
const hammol = () => boshla({ t: 'hammol', left: 6, on: false }) && toast('Yuk mashinasidan qutilarni rastalarga tashing');
// ---------- qovun dalasi ----------
const QN = 30, qov = [], D = new T.Object3D, qg = new T.SphereGeometry(.3, 14, 10); qg.scale(1.35, 1, 1); const qM = new T.InstancedMesh(qg, new T.MeshStandardMaterial({ color: 0xf2c230, roughness: .6 }), QN); qM.castShadow = true; qM.frustumCulled = false; scene.add(qM);
const qovQoy = i => { const m = qov[i]; D.position.set(m.x, .52, m.z); D.rotation.y = m.x; D.scale.setScalar(m.t > 0 ? .001 : 1); D.updateMatrix(); qM.setMatrixAt(i, D.matrix); qM.instanceMatrix.needsUpdate = true; };
for (let i = 0; i < QN; i++) { qov.push({ x: 141 + random() * 38, z: -152 - floor(random() * 7) * 4, t: 0 }); qovQoy(i); }
const ARAVA = { x: 150, z: -142.2 }, dala = () => boshla({ t: 'dala', have: 0 }) && toast('Sariq qovunlarni tering va aravaga olib boring');
// ---------- kuryer ----------
const kuryer = () => { if (G.J?.t === 'taksi') { if (G.J.o) return toast('Avval taksi buyurtmasini tugating'); taksiTugat(); } const L = HOVLILAR.map((h, n) => ({ n, x: h.gx, z: h.gz, d: abs(h.gx - P.x) + abs(h.gz - P.z) })).filter(h => h.d > 170 && h.d < 620 && h.n !== S.uy.no), h = L[floor(random() * L.length)], k = charchagan() || !h; if (k) return; close(); G.nav = null; G.J = { t: 'kuryer', x: h.x, z: h.z, m: round(h.d), time: h.d / 9 + 28, uy: h.n + 1, item: ['Issiq lavash', 'Kiyim', 'Dori', 'Gul', 'Telefon'][floor(random() * 5)] }; toast(`${G.J.item}: ${h.n + 1}-hovliga yetkazing`); hud(); };

// ---------- moyka: haqiqiy 3D mashinani barmoq bilan yuvish ----------
const MX = 90.5, MZ = 134.4, nur = new T.Raycaster, spr = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(180), 3)), new T.PointsMaterial({ color: 0xffffff, size: .07, transparent: true, opacity: .85 })); spr.visible = spr.frustumCulled = false; scene.add(spr);
function yuv() {
  if (G.W) yuvTugat(); if (!boshla({ t: 'yuv' })) return; const k = ['amu', 'sarbon', 'jayhun', 'qumri', 'malika'][floor(random() * 5)], m = carMesh(k, 0xffffff), pm = m.children[0]; if (!pm) return tugat('Birozdan keyin urinib ko‘ring'); const g = pm.geometry = pm.geometry.clone(), p = g.attributes.position, c = g.attributes.color, cl = new T.Color(COLORS[floor(random() * 8)]), loy = new Uint8Array(p.count); let all = 0;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = sin(x * 5 + z * 3.1) * sin(z * 4.3 + y * 6) + sin(z * 9 + x * 7) * .4, d = clamp(.62 + n * .5 + (1 - y) * .3, .3, 1); c.setXYZ(i, lerp(cl.r, .19, d), lerp(cl.g, .125, d), lerp(cl.b, .062, d)); if (y > .4) { loy[i] = 1; all++; } }
  m.position.set(MX, .15, MZ); m.rotation.y = PI / 2; m.updateMatrixWorld(true); scene.add(m); G.W = { m, pm, p, c, cl, loy, all, left: all, a: 3.4, t: 0, id: null }; P.x = MX; P.z = MZ - 5; P.y = .15; G.people.hide(0); hud(); toast('Barmog‘ingiz bilan loyni yuving. Joystik mashinani aylantiradi');
}
export function ishqala(e) {
  const W = G.W, r = cv.getBoundingClientRect(); nur.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const h = nur.intersectObject(W.pm, false)[0]; if (!h || W.end) return; const q = W.pm.worldToLocal(h.point.clone()), { p, c, cl, loy } = W; W.hit = h.point; W.t = .25;
  for (let i = 0; i < p.count; i++) { if (loy[i] === 2) continue; const dx = p.getX(i) - q.x, dy = p.getY(i) - q.y, dz = p.getZ(i) - q.z; if (dx * dx + dy * dy + dz * dz < .19) { if (loy[i] === 1) W.left--; loy[i] = 2; c.setXYZ(i, cl.r, cl.g, cl.b); } } c.needsUpdate = true; if (random() < .15) sound(900 + random() * 900, .06, 'triangle', .02);
  if (W.left / W.all < .07) { W.end = true; for (let i = 0; i < p.count; i++) c.setXYZ(i, cl.r, cl.g, cl.b); sarf(8); const a = bajar({ t: 'yuv' }); if (!a.er) { kirim(a.n); toast('Yarqiradi! Yana bittasi kutib turibdi'); } } hud();
}
export function yuvQadam(dt) { const W = G.W; W.a += (inp.x * 1.6 + (W.id == null ? .22 : 0)) * dt; const R = cam.aspect < 1 ? 7.6 : 5.3; cam.position.set(MX + sin(W.a) * R, 2.5, MZ + cos(W.a) * R * .92); cam.lookAt(MX, .75, MZ); W.t -= dt; spr.visible = W.t > 0; if (spr.visible) { const a = spr.geometry.attributes.position; for (let i = 0; i < 60; i++) a.setXYZ(i, W.hit.x + (random() - .5) * .7, W.hit.y + (random() - .5) * .6, W.hit.z + (random() - .5) * .7); a.needsUpdate = true; } }
function yuvTugat() { const W = G.W; if (!W) return; scene.remove(W.m); W.m.userData.yoq = true; W.pm.geometry.dispose(); G.W = null; spr.visible = false; G.birinchi = true; }
/** Ish tugmasi ("Bekor qilish" / "Keyingi mashina") */
export const ishTugma = () => { if (G.J?.t === 'taksi') return taksiTugma(); if (G.W?.end) return yuv(); tugat('Ish to‘xtatildi'); };

// ---------- ko'rsatkich, nuqtalar va qadam ----------
export function ishYozuvi() {
  if (G.J.t === 'taksi') return taksiYozuvi();
  const J = G.J, W = G.W, vaqt = `${floor(J.time / 60)}:${String(floor(J.time % 60)).padStart(2, '0')}`;
  return { hammol: () => ['Hammollik', (J.on ? 'Qutini rastaga qo‘ying' : 'Yuk mashinasidan quti oling') + `. Qoldi: ${J.left}`, 'Bekor qilish'], dala: () => ['Qovun dalasi', `Qo‘lingizda ${J.have} / 6 qovun. Aravaga olib boring`, 'Ishni tugatish'], yuv: () => ['Avtomoyka', W?.end ? 'Mashina toza. Keyingisini yuvasizmi?' : `Tozalik: ${W ? round((1 - W.left / W.all) * 100) : 0}%`, W?.end ? 'Keyingi mashina' : 'Tugatish'], kuryer: () => ['Kuryerlik', J.time > 0 ? `${J.item}, ${J.uy}-hovli: ${vaqt} qoldi, haqi ${fmt(HAQ.kuryer(S, J.m))}` : `${J.item}: kechikdingiz, yarim haq`, 'Bekor qilish'] }[J.t]();
}
export function ishNuqtalari() {
  const J = G.J; if (J.t === 'yuv') return [];
  if (J.t === 'hammol') return J.on ? [{ x: J.s.x, z: J.s.z, r: 1.9, label: 'Qutini qo‘yish', fn() { J.on = false; P.pose = 0; J.left--; sarf(2.2); const a = bajar({ t: 'quti' }); if (!a.er) { kirim(a.n); if (a.m) setTimeout(() => kirim(a.m), 500); } if (!J.left) tugat('Ish bitdi. Barakalla!'); } }] : [{ ...YUK, r: 2.4, label: 'Qutini olish', fn() { J.on = true; P.pose = 1; J.s = RAST[floor(random() * RAST.length)]; sound(220, .1); } }];
  if (J.t === 'dala') { const l = []; if (J.have) l.push({ ...ARAVA, r: 3, label: `${J.have} ta qovunni aravaga qo‘yish`, fn() { const n = J.have; J.have = 0; P.pose = 0; sarf(n * 1.6); const a = bajar({ t: 'qovun', n }); if (!a.er) kirim(a.n); } }); if (J.have < 6) qov.forEach((m, i) => { if (m.t <= 0) l.push({ x: m.x, z: m.z, r: 1.5, label: 'Qovunni uzish', fn() { m.t = 45; qovQoy(i); J.have++; P.pose = 1; sound(320, .09, 'triangle', .12, 200); } }); }); return l; }
  return [{ x: J.x, z: J.z, r: 6, label: 'Topshirish', fn() { const kech = J.time < 0; sarf(5); const a = bajar({ t: 'kuryer', m: J.m, kech }); if (!a.er) kirim(a.n); tugat(kech ? 'Kechikdingiz: yarim haq' : 'Vaqtida yetkazdingiz!'); } }];
}
export function ishQadam(dt) {
  const J = G.J; if (J?.t === 'kuryer') J.time -= dt; for (let i = 0; i < QN; i++) if (qov[i].t > 0 && (qov[i].t -= dt) <= 0) qovQoy(i); qM.visible = !mode.sahna && hypot(P.x - 160, P.z + 165) < 190;
  quti.visible = P.pose === 1 && !mode.in && G.J?.t === 'hammol'; if (quti.visible) { quti.position.set(P.x + sin(P.r) * .42, P.y + .92, P.z + cos(P.r) * .42); quti.rotation.y = P.r; }
}
// ---------- ish topish ----------
const taklif = (t, p, k) => open(t, `<p>${p}</p>${bt(k, 'Ishni boshlash')}`);
export const ISHLAR = { bozor: () => taklif('Bozorda hammollik', `6 ta qutini rastalarga tashing. Har biriga ${fmt(HAQ.quti(S))}, oxirida yana ${fmt(HAQ.qutiOxir(S))} so‘m.`, 'hammol'), dala: () => taklif('Qovun dalasi', `Sariq qovunlarni terib aravaga olib boring. Bir martada 6 ta ko‘tarasiz, har biriga ${fmt(HAQ.qovun(S))} so‘m.`, 'dala'), kuryer: () => taklif('Tezkor kuryer', 'Buyurtmani manzilga yetkazing. Vaqtida borsangiz to‘liq haq, kechiksangiz yarmi beriladi.', 'kuryer'), moyka: yuv };
export const ishTop = () => open('Ish topish', `<p>Avtobus darrov olib boradi, mashinangiz joyida qoladi (telefondan chaqirasiz).</p>` + row('Taksi', taksiHaq(), `<div class="btns">${bt('taksi', 'Ochish')}</div>`) + [['bozor', 'Hammollik', `Har safar ${fmt(HAQ.quti(S) * 6 + HAQ.qutiOxir(S))} so‘m`], ['kuryer', 'Kuryerlik', 'Buyurtmaga 120–270 ming so‘m, mashina kerak'], ['moyka', 'Mashina yuvish', `Bitta mashina ${fmt(HAQ.yuvish(S))} so‘m`], ['dala', 'Qovun terish', `Bitta qovun ${fmt(HAQ.qovun(S))} so‘m`]].map(([k, n, t]) => row(n, t, `<div class="btns">${bt('bus', 'Avtobus', k)}${bt('go', 'Yo‘l', k, 0, 1, 'alt')}</div>`)).join(''));
Object.assign(tugma, { hammol, dala, kuryer, yuv, ishlar: ishTop, bus: k => avtobus(k) });
void PLACES; void dist; void min; void car; void cos;
