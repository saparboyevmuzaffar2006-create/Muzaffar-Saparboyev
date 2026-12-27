// O'yinchining uyi: hovli, qurilish, darvoza, xona bezagi, jihoz sotib olish va joylashtirish (do'konda ham), kirish ruxsati.
// Egasi yo'q hovlilarda ham uylar jihozlangan turadi: kirib ko'rsa bo'ladi
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { scene } from './sahna.js';
import { A } from './assets.js';
import { HOVLILAR, HOV, UYJOY, hovDan, hovGa, hovIchida } from './dunyo.js';
import { tayyorHovli, BOGJOY } from './shahar.js';
import { JIHOZ, UYT, POLX, DEVX, DICH, xonasi } from './narx.js';
import { UYLAR, DARVOZA, BOG, MATS, PLACES, CARS, CLOTHES, SHOPS } from './data.js';
import { uyKor, uyOldi, odatiy, uyda, hovlida } from './qoida.js';
import { $, S, G, P, car, mode, sin, cos, abs, max, PI, hypot, round, ceil, dist, esc, hNow, wrap, tugma, ishda } from './umumiy.js';
import { open, close, bt, row, namuna, bajar, xarid, toast, fade, fmt, short } from './ekran.js';
import { sound, coin, xato } from './tovush.js';
import { hud } from './hud.js';
import { tos, yerda, otirish, kochir } from './yurish.js';
import { garaj } from './savdo.js';
import { egasi, dokH, dokIch, dokdaman, xaridYoli, mening, faol } from './dokonlar.js';
import { dokonim } from './qoida15.js';

// ---------- jihoz modellari ----------
const oddiy = g => { const r = new T.BufferGeometry; for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = g.attributes[k], o = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let j = 0; j < n; j++) o[i * n + j] = a.getComponent(i, j); r.setAttribute(k, new T.BufferAttribute(o, n)); } if (g.index) r.setIndex(new T.BufferAttribute(new Uint32Array(g.index.array), 1)); return r; };
const glb = (...L) => { const M = new Map; for (const [k, x = 0, y = 0, z = 0, r = 0] of L) { const o = A.mod[k]; o.updateMatrixWorld(true); const m = new T.Matrix4().makeRotationY(r).setPosition(x, y, z); o.traverse(n => { if (!n.isMesh) return; const g = oddiy(n.geometry).applyMatrix4(new T.Matrix4().multiplyMatrices(m, n.matrixWorld)); M.has(n.material) || M.set(n.material, []); M.get(n.material).push(g); }); } return [...M].map(([mat, g]) => ({ geo: g.length > 1 ? mergeGeometries(g) : g[0], mat })); };
/** Realistik (GLB) jihozlarni qolip sifatida ro'yxatga oladi. Muhit yuklanishidan oldin chaqiriladi */
export function modellar(olam) {
  const q = (k, g, sol) => { const [w, d, h] = JIHOZ[k].o; olam.model('uyj:' + k, g, [-w, w, -d, d, 0, h], sol || [[-w, w, -d, d, 0, h]]); };
  q('karavot', glb(['vintage_day_bed'])); q('plita', glb(['electric_stove'])); q('divan', glb(['sofa_02'])); q('shkaf', glb(['modern_wooden_cabinet']));
  q('stol', glb(['dining_table'], ['dining_chair_02', -.5, 0, .78, PI], ['dining_chair_02', .5, 0, .78, PI], ['dining_chair_02', -.5, 0, -.78, 0], ['dining_chair_02', .5, 0, -.78, 0]), [[-1.13, 1.13, -.7, .7, 0, .87]]);
}

// ---------- hovli va jihozlarni ko'rsatish ----------
/** Hovli egasi: o'zimiz, boshqa o'yinchi yoki yo'q (null) */
export const hovEga = n => n === S.uy.no ? { n: 'Mening', men: 1, ...uyKor(S) } : G.net.on ? G.net.hovlilar.get(n) || null : null;
export const hovliUyi = n => { const e = hovEga(n); return e && { uy: e.u, dar: e.dar, bog: e.bog, b: e.b }; };
/** Boshqaning do'koni yoki hovlisi menga yopiqmi */
const dokYopiq = no => { const e = egasi(no); return !!e && !e.men && !G.net.dokKirsa(e); }, hovYopiq = no => { const e = hovEga(no); return !!e && !e.men && !G.net.kirsaBoladi(no, e); };
/** Eshik qulfmi: ruxsatsiz kirib bo'lmaydi. Hovli ichidagi mashinaga darvoza ochiladi: chiqib ketsin */
export const qulf = p => p.dok !== undefined ? dokYopiq(p.dok) : p.hov !== undefined && !(mode.in && G.hov === p.hov) && hovYopiq(p.hov);
/** Ichkarida turganida ruxsat olib qo'yilsa, odam eshik oldiga chiqariladi: qamalib qolmaydi */
function ruxsatsiz() {
  if (mode.in || mode.yol || !G.net.on) return; let j = null; if (G.hov >= 0 && hovYopiq(G.hov)) { const h = HOVLILAR[G.hov]; if (hovIchida(h, P.x, P.z, -.35)) j = [h.gx, h.gz, h.f, `${hovEga(G.hov).n} hovlisini yopib qo‘ydi`]; } else { const b = G.muhit.olam.ichida(P), no = b?.dok; if (no !== undefined && dokYopiq(no) && dokIch(no, egasi(no).d, P.x, P.z)) { const s = SHOPS[no]; j = [s.x, s.z + s.f * .9, s.f, `${egasi(no).n} do‘konini yopib qo‘ydi`]; } }
  if (!j) return; if (G.joy) joyTugat(); kochir(j[0], j[1], j[2] > 0 ? 0 : PI); toast(j[3]);
}
const NPCJ = [['karavot', 'xontaxta', 'shkaf', 'korpacha', 'parda', 'plita'], ['karavot', 'plita', 'stol', 'divan', 'tv', 'gilam', 'parda', 'chiroq', 'shkaf'], ['karavot', 'plita', 'stol', 'divan', 'tv', 'gilam', 'parda', 'chiroq', 'shkaf', 'korpacha']].map((l, t) => l.map(k => odatiy(t, k)));
/** Hovlidagi jihozlar: [k, x, z, r, f] (hovli markazidan) */
const jihL = n => { const e = hovEga(n); if (!e) return NPCJ[tayyorHovli(n).uy]; if (typeof e.u !== 'number') return []; return e.men ? S.uy.jih : G.net.jihozlar(n) || []; };
const uyTuri = n => { const e = hovEga(n), u = e ? e.u : tayyorHovli(n).uy; return typeof u === 'number' ? u : -1; }, pol = (t, f) => .15 + (f < 0 || t < 0 ? .03 : UYT[t].f[f] ?? UYT[t].f[0]);
const dunyoda = (n, [k, x, z, r, f]) => { const h = HOVLILAR[n], [X, Z] = hovDan(h, x, z); return { k, x: X, z: Z, y: pol(uyTuri(n), f), a: wrap(r + (h.f < 0 ? PI : 0)), f }; };
const jG = new Set; let jyash = -1; // jyash: ko'chirilayotgan jihoz vaqtincha ko'rinmaydi
/** Do'kon poli balandligi va jihozlari: [k, x, z, r] (bino markazidan) */
const DPOL = .314, dokL = no => { const e = egasi(no); return !e ? [] : e.men ? dokonim(S, no).jih : G.net.dokJih(no) || []; }, dokda = (no, [k, x, z, r]) => { const h = dokH(no), [X, Z] = hovDan(h, x, z); return { k, x: X, z: Z, y: DPOL, a: wrap(r + (h.f < 0 ? PI : 0)) }; };
/** Do'kon shifti baland: chiroq uzunroq tayoqchada osiladi */
const dokK = (k, d) => { const H = DICH[d].h - .164; return 'uyj:' + k + (k === 'chiroq' ? `:${H.toFixed(2)}:${(H - 2.75).toFixed(2)}` : ''); }, dG = new Set;
export function dokChiz(no) { const e = egasi(no); if (!e) return; const L = dokL(no).map((j, i) => ({ ...dokda(no, j), i })).filter(j => !e.men || G.joy?.dno !== no || j.i !== G.joy.i).map(j => ({ k: dokK(j.k, e.d), x: j.x, z: j.z, y: j.y, a: j.a, faqat: 22, dok: no })); G.muhit.olam.qoy('dj' + no, L); dG.add(no); }
/** Yaqindagi do'konlarning jihozi qo'yiladi, uzoqdagisi olinadi */
function dokJihozlar() { const L = mening().filter(h => h.jih.length).map(h => h.no); if (G.net.on) for (const [no, e] of G.net.dokonlar) if (e.q) L.push(no); const yaq = (no, r) => max(abs(SHOPS[no].x - P.x), abs(SHOPS[no].z - P.z)) < r; for (const no of L) if (!dG.has(no) && yaq(no, 45)) dokChiz(no); for (const no of dG) if (!yaq(no, 75) || !L.includes(no)) { G.muhit.olam.olib('dj' + no); dG.delete(no); } }
/** Do'kon jihozi o'zgardi: yaqinda bo'lsa qayta qo'yiladi */
export const dokJihYangila = no => { if (dG.has(no)) dokChiz(no); }; G.dokJihoz = dokJihYangila;
export function jihozChiz(n) { const L = jihL(n).map((j, i) => ({ ...dunyoda(n, j), i })).filter(j => n !== S.uy.no || j.i !== jyash).map(j => ({ k: 'uyj:' + j.k, x: j.x, z: j.z, y: j.y, a: j.a, faqat: j.f < 0 ? 60 : 15, hov: n })); G.muhit.olam.qoy('j' + n, L); jG.add(n); }
let kalit = '';
/** O'z uyi o'zgarganda (qurilish, darvoza, hovli) binoni yangilaydi */
export function uyYangila() { const u = uyKor(S), k = JSON.stringify([u.no, u.u, u.dar, u.bog, u.b]), h = uyOldi(u.no); Object.assign(PLACES.uy, { x: h.x, z: h.z }); if (k !== kalit) { const o = kalit ? JSON.parse(kalit)[0] : -1; kalit = k; if (o >= 0 && o !== u.no) { G.muhit.hovliQoy(o); jihozChiz(o); } G.muhit.hovliQoy(u.no, hovliUyi(u.no), true); } if (jG.has(u.no)) jihozChiz(u.no); }
/** Boshqa o'yinchining jihozlari keldi: hovlisi yaqinda bo'lsa qayta qo'yiladi */
export const jihYangila = n => { if (jG.has(n)) jihozChiz(n); };
const hK = new Map; // hovli raqami -> oxirgi chizilgan ko'rinishi: faqat ruxsati o'zgarsa, bino qayta qurilmaydi
export const hovliYangila = n => { const u = hovliUyi(n) || undefined, k = JSON.stringify(u); if (hK.get(n) !== k) { hK.set(n, k); G.muhit.hovliQoy(n, u); } if (jG.has(n)) jihozChiz(n); };
/** Har .5 soniyada: yaqin hovlilar jihozini qo'yadi, uzoqdagisini oladi; o'yinchi qaysi hovlida ekanini aniqlaydi */
export function uyQadam() {
  G.hov = -1; if (mode.sahna) return; HOVLILAR.forEach((h, n) => { const d = max(abs(h.x - P.x), abs(h.z - P.z)); if (d < 45 && !jG.has(n)) jihozChiz(n); else if (d > 75 && jG.has(n)) { G.muhit.olam.olib('j' + n); jG.delete(n); } if (d < 14 && hovIchida(h, P.x, P.z, .4)) G.hov = n; });
  ruxsatsiz(); dokJihozlar(); const q = S.uy.quril; if (q?.until && hNow() >= q.until) { const t = UYLAR[q.t], b = q.b, r = bajar({ t: 'qurildi' }, true); if (r.er) return; coin(); const ich = hovIchida(HOVLILAR[S.uy.no], P.x, P.z) && !mode.in; uyYangila(); if (ich) { const o = uyOldi(S.uy.no); kochir(o.x, o.z, o.r); } toast(r.tayyor ? `${t.name} bitdi! Kirib ko‘ring va jihozlang` : `${t.bosq[b].name} tayyor. Keyingisi: ${t.bosq[b + 1].name}`); hud(); }
}
/** O'z hovlisida yoki darvozasi oldidami */
export const uydaman = (r = 12) => !mode.trip && (G.hov === S.uy.no || dist(P, PLACES.uy) < r);

// ---------- jihozdan foydalanish ----------
const BOGN = { tapchan: ['otir', .5], orindiq: ['otir', .46], tandir: ['pishir'], garaj: ['garaj'] };
/** O'tiriladigan jihozlar: [x, balandligi, z, polda, burilish] (jihoz markazidan) */
const ORIN = { divan: [[0, .42, .12, 0, 0]], korpacha: [[0, .1, 0, 1, 0]], xontaxta: [[1.2, .09, 0, 1, -PI / 2]], oturgich: [-.87, -.29, .29, .87].map(x => [x, .46, .06, 0, 0]) };
export function uyNuqtalari() {
  const n = G.hov, L = []; if (mode.in || G.joy) return L; const q = (j, r, label, fn) => L.push({ x: j.x, z: j.z, y: j.y, r, label, fn }), yaqin = j => hypot(j.x - P.x, j.z - P.z) < 3 && abs(j.y - P.y) < 1.2;
  const dam = (j, [u, H, v, yer, t], men, uy) => { const s = sin(j.a), c = cos(j.a), p = { x: j.x + c * u + s * v, z: j.z - s * u + c * v, y: j.y }; q(p, u && !yer ? 1.1 : 1.6, uy ? 'Dam olish' : 'O‘tirish', () => { otirish({ ...p, y: j.y + H, r: j.a + t, yer }); if (men && S.en < 80) { const r = bajar({ t: 'dam' }, true); if (!r.er) toast('Biroz dam oldingiz'); } }); };
  if (n < 0) { const no = G.muhit.olam.ichida(P)?.dok; if (no !== undefined) for (const J of dokL(no)) { const j = dokda(no, J); if (yaqin(j)) for (const o of ORIN[j.k] || []) dam(j, o, egasi(no)?.men); } return L; }
  const e = hovEga(n), men = e?.men, h = HOVLILAR[n];
  for (const J of jihL(n)) { const j = dunyoda(n, J); if (!yaqin(j)) continue; if (ORIN[j.k]) for (const o of ORIN[j.k]) dam(j, o, men, men); else if (men && j.k === 'karavot') q(j, 1.7, 'Uxlash', uxla); else if (men && j.k === 'plita') q(j, 1.4, 'Ovqat pishirish', () => pishir()); else if (men && j.k === 'shkaf') q(j, 1.6, 'Kiyinish', kiyinish); }
  for (const k of e ? e.bog : tayyorHovli(n).bog) { const b = BOGN[k]; if (!b || typeof (e ? e.u : 0) !== 'number' && k !== 'tapchan') continue; const [x, z, a] = BOGJOY[k], [X, Z] = hovDan(h, x, z), j = { x: X, z: Z, y: .15, a: a + (h.f < 0 ? PI : 0) }; if (b[0] === 'otir') dam(j, [0, b[1], 0, k === 'tapchan', 0], men, men); else if (men && b[0] === 'pishir') q(j, 1.8, 'Tandirda pishirish', () => pishir()); else if (men) q({ ...j, z: Z + h.f * 3.6 }, 2, 'Garaj', garaj); }
  return L;
}
function uxla() { if (G.net.on && S.en > 75) return toast('Uyqungiz kelmayapti. Kuch kamayganda uxlang'); close(); fade(G.net.on ? 'Yaxshi dam oldingiz' : 'Xayrli tong', () => { P.otir = null; bajar({ t: 'uxla' }); if (!G.net.on) G.tunSavdo?.(); }); }
const pishir = p => { if (!S.fridge) return toast('Mahsulot yo‘q. Oziq-ovqatdan bozorlik qiling'); const r = bajar({ t: 'pishir' }); if (!r.er) { toast(`Ovqat tayyor: to‘qlik +${r.n}`); if (p) uyPanel(); } };
export const kiyinish = () => open('Kiyinish', S.clothes.map(k => row(CLOTHES[k].name, CLOTHES[k].note, S.outfit === k ? '<button disabled>Kiygansiz</button>' : bt('kiy', 'Kiyish', k))).join(''));
export const kiyimKor = () => G.people.look(0, S.outfit);

// ---------- panel ----------
let bolim = 'uy'; const xonada = f => f < 0 ? 'hovlida' : f ? '2-qavatda' : 'uy ichida', yukMat = () => Object.keys(S.trunk).some(k => MATS[k]);
const material = () => { if (yukMat() && dist(car, PLACES.uy) < 26) { const r = bajar({ t: 'matber' }, true); if (!r.er) toast(`${r.n} ta material tushirildi`); } };
export function uyPanel(b) {
  if (typeof b === 'string' && b) bolim = b; material(); const u = S.uy, q = u.quril, bu = uydaman(), T0 = [['uy', 'Uy'], ['jihoz', 'Jihozlar'], ['xona', 'Xonalar'], ['hovli', 'Hovli'], ['qur', 'Qurilish'], ['kir', 'Kirish']]; let h = `<div class="btns tab">${T0.map(([k, n]) => `<button data-a="uBol" data-k="${k}" class="${bolim === k ? '' : 'alt'}">${n}</button>`).join('')}</div>`;
  if (bolim === 'uy') { h += `<p>${u.no + 1}-hovli, ${q ? 'uy qurilyapti' : UYLAR[u.tur].name.toLowerCase()}. Uyda ${S.fridge} marta ovqatga yetadigan mahsulot bor.</p>`; h += bu ? `<div class="btns">${bt('uUxla', 'Ertalabgacha uxlash')}${bt('uPishir', 'Ovqat pishirish', '', !S.fridge)}${bt('garaj', 'Garaj', '', 0, 1, 'alt')}${bt('kiyinish', 'Kiyinish', '', 0, 1, 'alt')}</div>${q ? '<p style="margin-top:12px">Qurilish tugaguncha qo‘shnida tunaysiz.</p>' : ''}` : `<div class="btns">${bt('go', 'Uyga yo‘l', 'uy')}${bt('bus', 'Avtobusda borish', 'uy', 0, 1, 'alt')}</div>`; }
  else if (bolim === 'jihoz') { const om = Object.entries(u.ombor); if (q) h += '<p>Uy qurilyapti. Jihozlaringiz omborda turibdi, uy bitgach joylashtirasiz.</p>'; if (om.length) h += '<h3>Omborda</h3>' + om.map(([k, n]) => row(JIHOZ[k].name, `${n} ta`, bt('jQoy', 'Joylashtirish', k, q || !bu))).join('') + (q || !bu ? '' : `<p>${bt('jHamma', 'Hammasini tayyor joyiga qo‘yish', '', 0, 1, 'alt')}</p>`); if (u.jih.length && !q) h += '<h3>Uyingizda</h3>' + u.jih.map((j, i) => row(JIHOZ[j[0]].name, xonada(j[4]), `<div class="btns">${bt('jSur', 'Surish', i, !bu)}${bt('jYig', 'Yig‘ish', i, !bu, 1, 'alt')}</div>`)).join(''); h += '<h3>Sotib olish</h3>' + Object.entries(JIHOZ).map(([k, f]) => row(f.name, f.note, bt('jOl', short(f.price), k))).join(''); }
  else if (bolim === 'xona') { if (q) h += '<p>Uy qurilyapti. Bitgach xonalarini bezatasiz.</p>'; else { const X = UYT[u.tur].x, x = xonaT(), L = x < 0 ? X.map((_, i) => i) : [x], hz = (i, k) => u.bez[i]?.[k] || 0, son = k => v => L.filter(i => hz(i, k) !== v).length, bir = k => L.every(i => hz(i, k) === hz(L[0], k)) ? hz(L[0], k) : -1; h += `<div class="row" style="border:0;padding-top:0"><div><b>Qaysi xona</b><small>Pol va devori almashadi</small></div><select id="xon" aria-label="Xona"><option value="-1">Butun uy</option>${X.map((r, i) => `<option value="${i}" ${i === x ? 'selected' : ''}>${r[0]}</option>`).join('')}</select></div><h3 style="margin-top:0">Pol</h3>${namuna('xPol', POLX, bir(0), son(0))}<h3>Devor</h3>${namuna('xDev', DEVX, bir(1), son(1))}`; } }
  else if (bolim === 'hovli') h += '<h3>Hovli</h3>' + Object.entries(BOG).map(([k, f]) => row(f.name, f.note, hovlida(S, k) ? '<b>Bor</b>' : bt('hOl', short(f.price), k))).join('') + '<h3>Darvoza va panjara</h3>' + DARVOZA.map((d, n) => row(d.name, n === u.dar ? 'Hozir shu turibdi' : 'Eskisi o‘rniga qo‘yiladi', n === u.dar ? '<b>Bor</b>' : bt('hDar', short(d.price), n))).join('');
  else if (bolim === 'kir') h += '<p>Hovlingiz va uyingizga kim kira oladi?</p>' + [['Hamma', 'Eshik ochiq, mehmon kelaveradi'], ['Do‘stlarim', 'Faqat do‘stlar ro‘yxatidagilar'], ['Faqat men', 'Darvoza va eshik qulf']].map(([n, t], v) => row(n, t, u.kir === v ? '<b>Tanlangan</b>' : bt('hKir', 'Tanlash', v))).join('') + (G.net.on ? '' : '<p style="margin-top:12px">Bu onlayn shaharda ishlaydi: oflaynda boshqa o‘yinchi yo‘q.</p>');
  else if (!q) h += u.tur >= 2 ? '<p>Eng katta uy sizniki. Endi uni jihozlang.</p>' : '<p>Eski uy o‘rniga yangisini qurasiz: material tashiysiz, usta yollaysiz, 5 bosqichda bitadi. Pul, hovli va jihozlaringiz saqlanadi.</p>' + UYLAR.map((y, n) => n > u.tur ? row(y.name, `${y.note}. Ustalar haqi ${short(y.bosq.reduce((a, b) => a + b.pay, 0))}, material alohida`, bt('uRux', `Ruxsat: ${short(y.ruxsat)}`, n)) : '').join('');
  else { const st = UYLAR[q.t].bosq[q.b], ok = Object.entries(st.need).every(([k, n]) => (u.mats[k] || 0) >= n); h += `<p><b>${UYLAR[q.t].name}: ${q.b + 1} / 5, ${st.name.toLowerCase()}</b></p>` + (q.until ? `<p>Ustalar ishlayapti. Taxminan ${max(1, ceil(q.until - hNow()))} soat qoldi (o‘yin vaqti). Bu orada ishlab turing yoki uxlang.</p>` : Object.entries(st.need).map(([k, n]) => row(MATS[k].name, `${Math.min(u.mats[k] || 0, n)} / ${n}`, `<b>${(u.mats[k] || 0) >= n ? 'Bor' : 'Yetmaydi'}</b>`)).join('') + `<p style="margin-top:12px">${ok ? `Usta haqi ${fmt(st.pay)} so‘m, ish ${st.h} soat davom etadi.` : 'Materialni «Qurilish mollari»dan mashinada olib keling.'}</p><div class="btns">${ok ? bt('uQur', 'Ustalarni boshlash') : bt('go', 'Do‘konga yo‘l', 'qurilish')}</div>`); }
  open('Uyim', h); if ($('xon')) $('xon').onchange = e => { xona = +e.target.value; uyPanel(); };
}
/** Bezatiladigan xona: tanlangani yoki o'yinchi turgan xona (uydan tashqarida - butun uy) */
let xona = null; const uyIchida = () => { const b = G.muhit.olam.ichida(P); return !!b && b.hov === S.uy.no && b.k.startsWith('uy:'); };
function xonaT() { const t = S.uy.tur; if (xona !== null && xona < UYT[t].x.length) return xona; if (!uyIchida()) return -1; const [x, z] = hovGa(HOVLILAR[S.uy.no], P.x, P.z), [ux, uz] = UYJOY[t]; return xonasi(t, x - ux, z - uz, P.y > 3 ? 1 : 0); }
const bez = a => { const x = xonaT(), r = bajar({ t: 'ubez', x, ...a }); if (r.er) return; sound(500, .1); xona = x; yangi(true, r.n > 1 ? `${r.n} ta xona yangilandi` : 'Xona yangilandi'); };
const yangi = (r, t) => { if (r) { if (t) toast(t); uyYangila(); uyPanel(); } };
Object.assign(tugma, { uyim() { xona = null; uyPanel(); }, uBol(k) { xona = null; uyPanel(k); }, xPol: p => bez({ p: +p }), xDev: d => bez({ d: +d }), uUxla: uxla, uPishir: () => pishir(1), kiyinish, kiy(k) { if (!bajar({ t: 'kiy', k }).er) { kiyimKor(); close(); toast(`${CLOTHES[k].name} kiydingiz`); } },
  jOl(k) { if (xarid({ t: 'jihoz', k })) { if (uydaman() && !S.uy.quril) joylash(k); else { toast('Omborga tushdi. Uyda joylashtirasiz'); uyPanel(); } } }, jQoy: k => joylash(k), jSur: i => joylash(S.uy.jih[+i][0], +i), jYig(i) { yangi(!bajar({ t: 'yig', i: +i }).er); }, jHamma() { let n = 0; for (const [k, s] of Object.entries(S.uy.ombor)) for (let i = 0; i < s; i++) { const [, x, z, r, f] = odatiy(S.uy.tur, k); if (S.uy.jih.some(j => abs(j[1] - x) + abs(j[2] - z) < .3 && j[4] === f && !JIHOZ[j[0]].yer === !JIHOZ[k].yer)) break; if (!bajar({ t: 'qoy', k, x, z, r, f }, true).er) n++; } yangi(true, n ? `${n} ta jihoz joylashdi` : 'Tayyor joylar band. Birma-bir joylashtiring'); },
  hOl(k) { yangi(xarid({ t: 'hovli', k }), `${BOG[k].name} hovlingizda`); }, hDar(n) { yangi(xarid({ t: 'darvoza', n: +n }), 'Darvoza almashtirildi'); }, hKir(v) { yangi(!bajar({ t: 'kirish', v: +v }).er); },
  uRux(n) { yangi(xarid({ t: 'ruxsat', uy: +n }), 'Qurilish boshlandi. Poydevor uchun sement keltiring'); }, uQur() { const st = UYLAR[S.uy.quril.t].bosq[S.uy.quril.b]; if (xarid({ t: 'qur' })) { close(); toast(`${st.name}: ustalar ish boshladi`); } } });

// ---------- jihozni joylashtirish: uyda va do'konda ----------
const MY = new T.MeshBasicMaterial({ color: 0x2fbf71, transparent: true, opacity: .55, depthWrite: false }), MQ = new T.MeshBasicMaterial({ color: 0xd8402f, transparent: true, opacity: .55, depthWrite: false });
/** Joylashtirish maydoni: ro'yxat, o'lchash markazi, o'yinchi shu yerdami, amallari */
const UYDA = { L: () => S.uy.jih, h: () => HOVLILAR[S.uy.no], shu: r => uydaman(r), chiz: () => jihozChiz(S.uy.no), qoy: 'qoy', sur: 'sur', yig: 'yig', yoq: 'Uyingizga kelganda joylashtirasiz' };
const JD = () => dokonim(S, G.joy?.dno) || faol(), DOKDA = { L: () => JD().jih, h: () => dokH(JD().no), shu: r => dokdaman(r > 12 ? 1 : 0), chiz: () => dokChiz(JD().no), b: () => ({ b: JD().no }), qoy: 'dqoy', sur: 'dsur', yig: 'dyig', yoq: 'Do‘koningiz ichida joylashtirasiz' };
/** k - jihoz, i - ko'chirilayotgan jihoz raqami (-1 yangisi), dok - do'kon ichida */
export async function joylash(k, i = -1, dok = false) {
  const M = dok ? DOKDA : UYDA; if (!M.shu(12)) return toast(M.yoq); close(); if (G.joy) joyTugat(); if (P.pose === 1 || ishda()) return toast('Avval ishni tugating'); if (mode.in) return toast('Mashinadan tushing'); P.otir = null;
  const h = M.h(), f = JIHOZ[k], dk = dok && faol(), o = G.joy = { k, i, dok, dno: dok ? dk.no : -1, dl: dok ? dk.lvl : 0, M, r: i >= 0 ? M.L()[i][3] : wrap(P.r + PI - (h.f < 0 ? PI : 0)), g: new T.Group, ok: false, x: 0, z: 0, f: -1, yol: dok ? yolak(h, dk) : null }; o.r = round(o.r / (PI / 12)) * PI / 12; if (i >= 0) { if (!dok) jyash = i; M.chiz(); } const q = await G.muhit.olam.kut(dok ? dokK(k, dk.lvl) : 'uyj:' + k, 0); if (G.joy !== o || !q) return; for (const m of Array.isArray(q.g) ? q.g.map(m => m.geo) : Object.values(q.g)) { const M = new T.Mesh(m, MY); M.frustumCulled = false; o.g.add(M); } scene.add(o.g); $('joybar').hidden = false; $('jomb').hidden = i < 0; $('jchap').hidden = $('jong').hidden = !!f.dev; toast(f.dev ? `${f.name}: devorga qarab turing, so‘ng «Qo‘yish»` : `${f.name}: kerakli joyga yuring, so‘ng «Qo‘yish»`); hud();
}
G.joylash = joylash;
function joyTugat() { const o = G.joy; if (!o) return; scene.remove(o.g); G.joy = null; jyash = -1; $('joybar').hidden = true; o.dok ? dokChiz(o.dno) : o.M.chiz(); hud(); }
/** Do'konda xaridor yuradigan yo'l (eshikdan kassagacha) va sotuvchi joyi: [x, z, x2, z2] bo'laklar, bino markazidan */
function yolak(h, dk) { const D = DICH[dk.lvl], y = xaridYoli(dk), q = hovGa(h, y.x, y.z), n = G.muhit.olam.nuqtalar({ x: h.x, y: 0, z: h.z }, 12, ['sotuvchi']).find(n => n.p.dok === dk.no), b = n && hovGa(h, n.x, n.z), L = [[D.ex, D.z + D.d / 2 + .3, ...q]]; if (y.k) L.push([...q, ...hovGa(h, y.k.x, y.k.z)]); if (b) L.push([...b, ...b]); return L; }
/** Burilgan jihoz yo'lakni to'sadimi */
function tosadi(o, w, d) { const s = sin(o.r), c = cos(o.r); return o.yol.some(([x0, z0, x1, z1]) => { const n = max(1, ceil(hypot(x1 - x0, z1 - z0) / .15)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n - o.x, z = z0 + (z1 - z0) * i / n - o.z; if (hypot(max(0, abs(x * c - z * s) - w), max(0, abs(x * s + z * c) - d)) < .36) return true; } return false; }); }
/** Shu joyga sig'adimi: hovli yoki do'kon ichida, bir tekis polda, devor va boshqa jihozga tegmagan */
function sigadi(o, h, y) {
  const f = JIHOZ[o.k], [w, d, H] = f.o, s = abs(sin(o.r)), c = abs(cos(o.r)), ex = w * c + d * s, ez = w * s + d * c, D = o.dok && DICH[o.dl]; if (D ? abs(o.x) + ex > D.w / 2 || abs(o.z - D.z) + ez > D.d / 2 : abs(o.x) + ex > HOV.w / 2 - .15 || abs(o.z) + ez > HOV.d / 2 - .25) return false; const [X, Z] = hovDan(h, o.x, o.z), a = o.r + (h.f < 0 ? PI : 0), S0 = sin(a), C0 = cos(a), nuq = (u, v) => [X + u * C0 + v * S0, Z - u * S0 + v * C0];
  if (f.dev) return o.dv && [-1, 1].every(e => tos().tegadi(...nuq(e * w * .85, -d - .08), .04, .04, a, y + 1.2, y + 2.2)) && !tos().tegadi(X, Z, w - .03, d - .02, a, y + 1, y + H);
  if (!f.shift) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [px, pz] = nuq(u * w * .92, v * d * .92); if (abs(yerda(px, pz, y + .2, .3) - y) > .13) return false; } if (o.yol && !f.yer && !f.shift && tosadi(o, w, d)) { o.yolda = 1; return false; } return !tos().tegadi(X, Z, w - .03, d - .03, a, y + (f.shift ? 2.2 : f.yer ? .95 : .12), y + (f.shift ? 2.9 : f.yer ? 1.7 : max(.4, H - .05)));
}
export function joyQadam() {
  const o = G.joy; if (!o) return; if (!o.M.shu(16) || mode.in) return joyTugat(); const h = o.M.h(), f = JIHOZ[o.k], ag = h.f < 0 ? PI : 0; o.f = o.dok ? 0 : uyIchida() ? P.y > 3 ? 1 : 0 : -1; const y = o.dok ? DPOL : pol(S.uy.tur, o.f); let X, Z; o.yolda = 0;
  if (f.dev) { // devorga osiladigani o'yinchi qaragan devorga yopishadi
    const a = round(P.r / (PI / 2)) * PI / 2, s = round(sin(a)), c = round(cos(a)), t = tos().nur(P.x, y + 1.6, P.z, P.x + s * 2.5, y + 1.6, P.z + c * 2.5, 0), l = 2.5 * t - f.o[1] - .015; o.dv = t < 1 && l > 0; o.r = wrap(a + PI - ag); [o.x, o.z] = hovGa(h, P.x + s * l, P.z + c * l).map(v => round(v * 100) / 100);
  } else { const d = f.yer ? f.o[1] * .5 + .5 : max(f.o[0], f.o[1]) + .55; [o.x, o.z] = hovGa(h, P.x + sin(P.r) * d, P.z + cos(P.r) * d).map(v => round(v * 20) / 20); }
  [X, Z] = hovDan(h, o.x, o.z); o.g.position.set(X, y + .01, Z); o.g.rotation.y = o.r + ag; o.ok = abs(P.y - y) < .5 && sigadi(o, h, y); for (const m of o.g.children) m.material = o.ok ? MY : MQ; $('jok').classList.toggle('yoq', !o.ok);
}
$('jchap').onclick = () => { if (G.joy) { G.joy.r = wrap(G.joy.r + PI / 12); sound(300, .04); } }; $('jong').onclick = () => { if (G.joy) { G.joy.r = wrap(G.joy.r - PI / 12); sound(300, .04); } }; $('jyoq').onclick = () => { joyTugat(); };
$('jok').onclick = () => { const o = G.joy; if (!o) return; if (!o.ok) { xato(); return toast(o.yolda ? 'Xaridorlar yo‘lini to‘sib qo‘yadi' : JIHOZ[o.k].dev ? 'Bo‘sh devorga yaqinroq turing' : 'Bu yerga sig‘maydi'); } const p = { x: o.x, z: o.z, r: round(o.r * 100) / 100, f: o.f }, r = bajar({ ...(o.i < 0 ? { t: o.M.qoy, k: o.k, ...p } : { t: o.M.sur, i: o.i, ...p }), ...o.M.b?.() }); if (!r.er) sound(180, .12, 'triangle', .15); joyTugat(); tos().push(P, .28, P.y, 1.7, .48); };
$('jomb').onclick = () => { const o = G.joy; if (!o || o.i < 0) return; bajar({ t: o.M.yig, i: o.i, ...o.M.b?.() }); joyTugat(); };
void car; void CARS; void uyda; void esc;
