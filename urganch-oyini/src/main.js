// O'yin: barcha qismlarni ulaydi. Asosiy sikl, boshlanish, sifat
import * as T from 'three';
import { A } from './assets.js';
import { tamirlar } from './tamir.js';
import { havoQadam, havoSinov } from './havo.js';
import { cv, scene, cam, R, HV, daylight, sunAt, ekran, size, sun } from './sahna.js';
import { $, S, G, P, car, mode, saqlangan, qurilmaga, almashtir, joylashuv, hNow, min, max, abs, floor, ceil, round, sin, cos, PI, hypot, clamp, random, dist, once, ochir, tugma, ishda } from './umumiy.js';
import { People, ypxKiyim, kelinKiyim } from './people.js';
import { Muhit } from './muhit.js';
import { hudud } from './dunyo.js';
import { PLACES, CARS, SHOPS } from './data.js';
import { xaridor, yoqligida } from './qoida.js';
import { toast, fade, open, close, ochiq, bajar, saqla } from './ekran.js';
import { hud, hudTez, maqsad, maqsadOch } from './hud.js';
import { tovushOch, dvigatel, momaqaldiroq } from './tovush.js';
import { boshqar, qoyvor, rulTur, inp, touch, keys } from './boshqaruv.js';
import { yur, kamera, kochir, tos, tayyor, turish, yerga } from './yurish.js';
import { setCar, mashinaQadam, minTush, mashinaKor, vites, haydovchi, carM } from './mashina.js';
import { avtobus, vitrinaQadam } from './savdo.js';
import { sahnaQadam } from './ustaxona.js';
import { zarraQadam } from './zarra.js';
import { ypxQadam, ypxBekor, buz } from './ypx.js';
import { vazifaQadam } from './vazifa.js';
import { taksiQadam, taksiTugat, taksiSinov } from './buyurtma.js';
import { gap, gapKamera, gapYop, suhbatlash } from './suhbat.js';
import { musiqaQadam, gapir, sirena } from './musiqa.js';
import { yolQadam, piyodaQadam, xodimQadam, traffic, svetofor } from './harakat.js';
import { ishQadam, yuvQadam, ishTugma, ishTop } from './ishlar.js';
import { dokonim, dokonlari, dokBilan } from './qoida15.js';
import { dokonYangila, dokonHoli, dokonQadam } from './dokonlar.js';
import { modellar, hovliUyi, qulf, uyYangila, uyQadam, joyQadam, kiyimKor } from './uylar.js';
import { safarga, safarTugat, suratQadam, sayrQadam } from './safar.js';
import { yaqini, bos, nishon, nuqtalar } from './nuqta.js';
import { kichik, yol } from './xarita.js';
import { telefon, sozQolla } from './telefon.js';
import { net } from './net.js';
import { ovoz } from './ovoz.js';
import { ls } from './aloqa.js';
import { KAM } from './fayl.js';
import { giroOch, titra, giro } from './sezgi.js';
G.net = net; G.ovoz = ovoz; G.car = car; const people = G.people = new People(scene, A.people); people.cam = cam; people.lib.ypx = ypxKiyim(people.lib.p_kastyum); people.lib.kelin = kelinKiyim(people.lib.w1);
const beam = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 26, 20, 1, true).translate(0, 13, 0), new T.MeshBasicMaterial({ color: 0xffc93c, transparent: true, opacity: .38, side: T.DoubleSide, depthWrite: false })); beam.visible = false; scene.add(beam);
/** Do'kon qaysi savdogarniki: sotuvchi kerakmi (o'yinchi do'konida yollangan bo'lsa turadi) */
G.sotuvchiBor = n => n.p.dok === undefined || !!dokonHoli(n.p.dok) && (dokonim(S, n.p.dok) ? dokonim(S, n.p.dok).seller : net.dokonlar.get(n.p.dok)?.s);
G.tunSavdo = () => { for (const h of dokonlari(S)) if (h.seller) for (let i = 0; i < 30; i++) { const a = xaridor(dokBilan(S, h)); if (a) bajar({ ...a, b: h.no }, true); } };
const muhit = G.muhit = new Muhit(scene, R, { oldin: modellar, qulf, hovliUyi, dokonHoli, lift: () => { }, odamlar: () => { const L = [[P.x, P.y, P.z]]; if (mode.in) { L[0] = [car.x, car.y, car.z, 1]; if (abs(car.v) < 9) { const s = car.v < -.2 ? -3.2 : 3.2; L.push([car.x + sin(car.h) * s, car.y, car.z + cos(car.h) * s, 1]); } else L[0][3] = 0; } net.odamlar(L); return L; } });

// ---------- ehtiyojlar ----------
let ogoh = 0;
function ehtiyoj(dt) {
  S.food = max(0, S.food - dt * .16); S.en = max(0, S.en - dt * (P.otir ? .02 : .11)); ogoh -= dt; if (ogoh < 0 && (S.food < 20 || S.en < 15)) { ogoh = 90; toast(S.food < 20 ? 'Qorningiz och' : 'Kuchingiz kam'); }
  if (S.food <= 0 && S.en <= 0 && !mode.fall) { mode.fall = true; G.J = null; G.yolovchi = false; P.pose = 0; fade('Holdan toydingiz. Qo‘shnilar uyga olib kelishdi', () => { const r = bajar({ t: 'yiqil' }, true); mode.in = false; car.v = 0; car.g = 'P'; kochir(PLACES.uy.x, PLACES.uy.z); mode.fall = false; toast(r.n ? `Dori va ovqatga ${r.n} so‘m ketdi` : 'Dam oldingiz'); hud(); }); }
}

/** Kanalga tushib ketgan odam yoki mashina bir ozdan keyin oxirgi quruq joyga qaytadi */
let quruqJ = null, suvT = 0;
function suv(dt) {
  if (mode.sahna || mode.yol || mode.fall) return; const q = mode.in ? car : P; if (q.y > -.6) { suvT = 0; if (q.y > -.05 && abs(q.z - 60) > 11 && (!quruqJ || dist(q, quruqJ) > 3)) quruqJ = { x: q.x, z: q.z }; return; }
  if ((suvT += dt) < 1.3) return; suvT = -9; const o = quruqJ || PLACES.uy; fade('Kanaldan chiqib oldingiz', () => { if (mode.in) { car.x = o.x; car.z = o.z; car.v = car.vl = car.w = 0; car.y = .15; G.birinchi = true; } else kochir(o.x, o.z); suvT = 0; });
}

// ---------- asosiy sikl ----------
let oxir = 0, acc = 0, hT = 0, uT = 0, mT = 0; const KO = new T.Vector3;
G.panelda = qoyvor;
function kadr(now) {
  requestAnimationFrame(kadr); const s = (now - oxir) / 1000 || .016; oxir = now; if (document.hidden || !G.tayyor || G.toxta) return;
  const n = G.playing ? min(3, ceil(s / .05)) : 1, dt = min(.05, s / n); for (let i = 1; i <= n; i++) qadam(dt, now, i === n); olchov(s, now); // sekin telefonda ham vaqt sekinlashmaydi
}
/** Bitta qadam: mantiq, so'ng (rasm bo'lsa) chizish */
function qadam(dt, now, rasm) {
  R.info.reset(); people.vaqtOt(dt); if (!G.playing) { const a = now * .00004 + 2.6; KO.set(-60 + sin(a) * 82, 30, 128 + cos(a) * 82); cam.position.copy(KO); cam.lookAt(-60, 8, 162); const Q = { x: -60, y: .15, z: 128 }; muhit.yur(dt, Q, cam); yolQadam(dt, { x: -60, z: 128, v: 0 }); piyodaQadam(dt, { x: -60, z: 128, v: 0 }); net.tick(dt); people.hide(0); sunAt(-60, 140); musiqaQadam(dt); R.render(scene, cam); return; }
  if (net.on) { const h = net.hours(); S.day = floor(h / 24); S.hour = h % 24; } net.tick(dt); const pause = ochiq() && !net.on; if (G.sc) { yolQadam(dt); piyodaQadam(dt); xodimQadam(dt); sahnaQadam(dt); if (!mode.in) people.hide(0); } else if (!pause) {
    boshqar(dt); if (!mode.trip) { if (!net.on) { S.hour += dt * .035; if (S.hour >= 24) { S.hour -= 24; S.day++; } } ehtiyoj(dt); mashinaQadam(dt); } if (!mode.sahna) { yolQadam(dt); piyodaQadam(dt); xodimQadam(dt); } else sayrQadam(dt);
    if (mode.yol) net.yolovchi(dt); else if (!mode.in && !G.snap && !G.W && !G.gap) yur(dt); ypxQadam(dt); taksiQadam(dt); haydovchi(); vazifaQadam(dt); havoQadam(dt); ishQadam(dt); dokonQadam(dt); joyQadam(); suv(dt); vitrinaQadam(dt);
  }
  if (G.sc) ; else if (G.snap) { suratQadam(dt); if (!G.snap) kamera(dt); } else if (G.W) yuvQadam(dt); else kamera(dt); if (G.gap) gapKamera(dt); musiqaQadam(dt); muhit.yur(pause ? 0 : dt, P, cam); net.chiz(dt); if (!pause) zarraQadam(dt, cv.height / (2 * Math.tan(cam.fov * PI / 360)), G.night);
  uT -= dt; if (uT < 0) { uT = .5; if (!mode.trip) { uyQadam(); dokonYangila(); } G.ich = !mode.sahna && !!muhit.olam.ichida(P); } hT -= dt; if (hT < 0) { hT = .12; korsat(); } mT -= dt; if (mT < 0) { mT = .18; kichik(); }
  sunAt(P.x + sin(G.camY) * 16, P.z + cos(G.camY) * 16, P.y > 3 ? P.y : 0); if (rasm) R.render(scene, cam);
  acc += dt; if (acc > 12) { acc = 0; saqla(); }
}
/** Telefon qiynalsa sifat o'zi kamayadi (piksel, ko'rish masofasi, soya), bemalol chizsa bir pog'ona qaytadi. Daraja shu qurilmada eslab qolinadi */
let bosqich = clamp(+(ls.get('urganch-sifat') ?? (KAM ? 2 : 0)) || 0, 0, 5), chek = 0; const olch = { n: 0, t: 0, past: 0, yax: 0, kut: 0 };
function qolla() { const s = S.soz.sif | 0, b = s === 1 ? 4 : s === 2 ? 0 : bosqich, d = devicePixelRatio || 1; ekran.dpr = min(d, [1.6, 1.25, 1, .9, .85, .75][b]) * (s === 2 && d > 1.6 ? 1.2 : 1); ekran.hiQ = b < 3 ? 2 : b < 5 ? 1 : 0; size(); people.q = [1, .85, .7, .6, .5, .4][b]; muhit.sifat([1, .85, .72, .62, .55, .48][b]); const q = b < 2 ? 2048 : 1024; if (sun.shadow.mapSize.x !== q) { sun.shadow.mapSize.set(q, q); sun.shadow.map?.dispose(); sun.shadow.map = null; } sun.castShadow = b < 5; HV.far = [600, 520, 450, 400, 360, 320][b]; HV.near = [110, 100, 85, 70, 60, 50][b]; }
G.sifatQoy = qolla;
function olchov(s, now) {
  const o = olch; if (!G.playing || ochiq() && !net.on || s > .7) { if (!G.playing) o.kut = now + 6000; o.n = o.t = 0; return; } if (now < o.kut) return; o.n++; o.t += s; if (o.t < 2.5) return;
  const f = G.fps = o.n / o.t; o.n = o.t = 0; if (S.soz.sif | 0) return; const kochma = b => { bosqich = clamp(b, 0, 5); ls.set('urganch-sifat', bosqich); qolla(); o.past = o.yax = 0; };
  if (f < 27) { o.yax = 0; if ((++o.past > 1 || f < 17) && bosqich < 5) { chek = bosqich + 1; kochma(bosqich + (f < 11 ? 3 : f < 17 ? 2 : 1)); } } else { o.past = 0; if (f > 50 && ++o.yax > 9 && bosqich > chek) kochma(bosqich - 1); }
}

let oldingi = '';
/** Har .12 soniyada: yaqin nuqta tugmasi, mashina tugmasi, ko'rsatkichlar */
function korsat() {
  G.night = daylight(mode.sahna && net.on ? clamp(S.hour, 10, 16) : S.hour); muhit.tun(G.night); hudTez(); if (G.J) hud(); const l = !mode.sahna && !mode.in && !ishda() && muhit.olam.liftim(), b = l && l.men && l.ga < 0 ? liftNuqta(l) : yaqini(); G.cur = b; const a = $('act'); a.hidden = !b || !!G.sc || !!G.gap || !!G.snap || !!G.W || !!P.otir || !!G.joy; if (b && oldingi !== b.label) a.textContent = oldingi = b.label;
  if (P.otir) { a.hidden = false; if (oldingi !== 'Turish') a.textContent = oldingi = 'Turish'; G.cur = { fn: turish }; }
  const cb = $('carbtn'), T0 = mode.trip || G.W || G.joy || P.otir, yk = !T0 && !mode.in && !mode.yol && dist(P, car) < 4.6 && abs(P.y - car.y) < 1.5, qosh = !T0 && !mode.in && !yk && !mode.yol && net.yaqinMashina(); cb.hidden = !(mode.in || mode.yol || yk || qosh); $('hud').classList.toggle('sekin', abs(car.v) < 4 || !!mode.yol); const t = mode.in || mode.yol ? 'Tushish' : yk ? 'Mashinaga' : 'Birga yurish'; if (cb.textContent !== t) cb.textContent = t;
  const hol = $('holat'), yoqH = mode.in || !!mode.yol || !!G.snap || !!G.W || !!G.joy || P.pose === 1 || mode.fall; if (hol.hidden !== yoqH) hol.hidden = yoqH; const ho = P.otir ? P.otir.yot ? 2 : 1 : 0; if (hol.ho !== ho) { hol.ho = ho; $('otir').classList.toggle('on', ho === 1); $('yot').classList.toggle('on', ho === 2); }
  if (G.nav && !(G.J && G.J.t !== 'taksi') && dist(G.nav, P) < 8) { G.nav = null; hud(); } const n = nishon(); beam.visible = !!n && !G.snap && !G.joy; if (n) beam.position.set(n.x, 0, n.z);
}
/** Lift ichida: qavat tanlash */
const liftNuqta = l => ({ label: `Lift: ${l.q + 1}-qavat`, fn: () => open('Lift', `<p>Hozir ${l.q + 1}-qavatdasiz. Qaysi qavatga chiqasiz?</p><div class="btns">${l.Y.map((_, i) => `<button data-a="lift" data-k="${i}" ${i === l.q ? 'disabled' : ''}>${i + 1}</button>`).join('')}</div>`) });
tugma.lift = k => { const l = muhit.olam.liftim(); close(); if (l) muhit.olam.liftga(l, +k); };

// ---------- tugmalar ----------
$('act').onclick = () => { bos(); hud(); }; for (const [id, y] of [['otir', 0], ['yot', 1]]) $(id).onclick = () => { if (P.otir && (y ? P.otir.yot : !P.otir.yot)) turish(); else if (!yerga(y)) toast(y ? 'Bu yerga yotishga joy yo‘q' : 'Bu yerga o‘tirib bo‘lmaydi'); korsat(); };
$('carbtn').onclick = () => { if (S.soz.bur === 2) giroOch(); if (!mode.in && !mode.yol && dist(P, car) >= 4.6) return net.birga(); minTush(); hud(); };
$('task').onclick = e => { if (e.target.id !== 'tbtn') maqsadOch(true); }; $('tbtn').onclick = () => { maqsadOch(true); if (mode.trip) safarTugat(); else if (G.J) ishTugma(); else { const g = maqsad(); if (g[1]) { G.nav = PLACES[g[1]]; } else ishTop(); } hud(); };

// ---------- boshlanish ----------
/** Hisob almashganda (kirish, server holati) dunyoni yangilaydi */
G.hisobKeldi = joy => { if (joy) { [P.x, P.z] = S.pos; car.x = S.pos[2]; car.z = S.pos[3]; car.h = S.pos[4]; car.v = car.vl = car.w = 0; car.g = 'P'; mode.in = false; } kiyimKor(); setCar(); uyYangila(); dokonYangila(); sozQolla(); if (joy) kochir(P.x, P.z, 0, S.pos[5]); hud(); };
export function boshla(yangi) {
  tovushOch(); $('start').remove(); $('hud').hidden = false; G.playing = true; G.hisobKeldi(true); G.birinchi = true; G.camY = P.r; if (!S.stats.jobs) G.nav = PLACES.bozor; hud(); if (S.safar) { if (S.safar.r) bajar({ t: 'qayt' }, true); else safarga(S.safar.k, true); }
  if (yangi) { open('Urganchga xush kelibsiz', `<p>Bobongizdan eski hovli, <b>Shovot</b> mashinasi va 100 000 so‘m qoldi. Qolgani o‘zingizga bog‘liq.</p><p>Bozor, dala, kuryerlik yoki moykada ishlang. Do‘kon oching, uy quring va jihozlang, mashina almashtiring. Ko‘p qavatli uylar, muzey va Xiva obidalari ichiga kirib yuring.</p><p>Sariq ustun yo‘l ko‘rsatadi. Mashinangiz darvoza oldida.</p>${net.on ? '<p>Atrofingizda haqiqiy odamlar ham bor: yozing yoki mikrofonni yoqib gaplashing.</p>' : ''}<button id="ok">Boshladik</button>`); $('ok').onclick = close; }
}
G.boshla = boshla;
const yuk = $('play'); let yN = 0; people.look(0, S.outfit); people.hide(0);
async function och() {
  await muhit.yukla(() => { yuk.textContent = `Shahar qurilmoqda ${min(99, round(++yN / Muhit.YUK * 100))}%`; }); { const h = S.hour; S.hour = 17.2; G.night = daylight(17.2); muhit.tun(G.night); S.hour = h; } setCar(); qolla(); rulTur(); uyYangila(); dokonYangila(); G.tayyor = true;
  yuk.disabled = false; yuk.textContent = saqlangan ? 'Oflayn: davom etish' : 'Oflayn o‘ynash'; $('fresh').hidden = !saqlangan; yuk.onclick = () => boshla(!saqlangan); $('fresh').onclick = e => { if (e.target.dataset.s) { ochir(); location.reload(); } else { e.target.dataset.s = 1; e.target.textContent = 'Hammasi o‘chadi. Aniqmi?'; } }; net.boshSahifa();
  window.kirish = k => net.back(k); window.orqaga = () => { if (!G.playing) return 'chiq'; if (ochiq()) { if ($('ph').textContent === 'Telefon') return 'chiq'; close(); } else if (G.gap) return 'ok'; else if (net.chatYop?.()) return 'ok'; else telefon(); return 'ok'; }; // Android orqaga tugmasi
  // Telefon videoxotirani tortib olsa (ilova uzoq fonda tursa bo'ladi) ekran bo'sh qoladi: saqlab, sahifani yangilaymiz. Onlayn bo'lsa o'yin o'zi davom etadi
  cv.addEventListener('webglcontextlost', () => { if (G.playing) { saqla(); net.save(true); if (net.on) once(() => sessionStorage.setItem('davom', 1)); } const q = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', q); setTimeout(() => location.reload(), 500); }; document.addEventListener('visibilitychange', q); q(); });
  addEventListener('pagehide', () => { if (G.playing) { saqla(); net.save(true); } }); document.addEventListener('visibilitychange', () => { if (document.hidden && G.playing) { saqla(); net.save(true); dvigatel(false); } });
}
if (location.hash.startsWith('#sinov')) Object.assign(window, { G, S, P, car, mode, T, cam, scene, R, traffic, tugma, bajar, kochir, tos, tayyor, nuqtalar, nishon, yaqini, net, muhit, hud, setCar, hNow, almashtir, qurilmaga, joylashuv, hudud, CARS, PLACES, sinov: { gapir, sirena, momaqaldiroq, SHOPS, taksi: taksiSinov, taksiTugat, havo: havoSinov, tamir: tamirlar, mash: () => carM, svet: svetofor, gap, gapYop, suhbatlash, buz, ypxBekor, giro, titra, yerga, turish, yol, qadam, inp, touch, keys, vites, avtobus, yur, mashinaQadam, kamera, uyQadam, korsat, boshqar, safarga, safarTugat, mashinaKor, joyQadam } });
export const tayyorla = och(); requestAnimationFrame(kadr); void hypot; void clamp; void random; void PI; void once; void hudud;
