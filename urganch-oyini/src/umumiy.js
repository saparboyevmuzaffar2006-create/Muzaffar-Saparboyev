// Umumiy holat va yordamchilar: hamma modul shu yerdan oladi
import { kochir } from './qoida.js';
export const $ = i => document.getElementById(i);
export const { sin, cos, abs, min, max, PI, hypot, random, floor, round, sqrt, atan2, exp, ceil, sign } = Math;
export const clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, k) => a + (b - a) * k, wrap = a => atan2(sin(a), cos(a)), dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
export const once = f => { try { return f(); } catch (e) { return null; } };
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// ---------- saqlash ----------
// Yangi hisob alohida kalitda: 1.3 dagi eski yozuv (urganch-v1) o'chirilmaydi, zaxira bo'lib qoladi
const KEY = 'urganch-v2', oqi = k => once(() => JSON.parse(localStorage.getItem(k))), yan = oqi(KEY), esk = yan ? null : oqi('urganch-v1');
export const saqlangan = !!(yan || esk);
// Eski yozuvdagi safar suratlari alohida kalitga ko'chadi (hisobga qo'shilib yuklanmasligi uchun)
if (esk?.photos && !oqi('urganch-rasm')) once(() => localStorage.setItem('urganch-rasm', JSON.stringify(esk.photos)));
/** O'yinchi hisobi. Obyekt almashmaydi, ichi almashadi: hamma modul bitta S ni ko'radi */
export const S = kochir(yan || esk, 30); if (esk?.mute) S.soz.mute = 1;
export const almashtir = n => { for (const k in S) delete S[k]; Object.assign(S, n); };
export const qurilmaga = () => once(() => localStorage.setItem(KEY, JSON.stringify(S)));
export const ochir = () => once(() => { localStorage.removeItem(KEY); localStorage.removeItem('urganch-v1'); });
/** Oflayn hisob (onlaynda S server hisobi bo'ladi, bu esa telefonda qoladi) */
export const oflayn = () => kochir(oqi(KEY) || oqi('urganch-v1'), 30);

// ---------- o'yin holati ----------
/** in: mashina haydayapti, yol: birovning mashinasida (uning pid si), trip: safar, sahna: safarning alohida kichik sahnasi */
export const mode = { in: false, yol: null, trip: null, sahna: null, fall: false };
export const P = { x: S.pos[0], z: S.pos[1], y: S.pos[5] ?? .15, r: 0, v: 0, vy: 0, ph: 0, pose: 0, otir: null };
export const car = { x: S.pos[2], z: S.pos[3], h: S.pos[4], y: 0, v: 0, vl: 0, w: 0, st: 0, gas: 0, brk: 0, g: 'P', qol: 0, pt: 0, rl: 0 };
/** playing: o'yin boshlangan; J: ish; W: moyka; nav: tanlangan manzil; joy: jihoz qo'yish; night: tun ulushi */
export const G = { yurdi: [0, 0], sc: null, havo: null, playing: false, J: null, W: null, snap: null, joy: null, nav: null, night: 0, birinchi: true, silkin: 0, camY: 0, camP: .3, camFree: 0, camD: 4, muhit: null, net: null, people: null, cur: null };
/** Hozir boshqa ish bilan band: taksida yo'lovchi kutib turgan paytda servis, savdo va hokazo mumkin */
export const ishda = () => !!G.J && !(G.J.t === 'taksi' && !G.J.o);
export const hNow = () => S.day * 24 + S.hour;
export const joylashuv = () => { if (!mode.trip) S.pos = [round(P.x * 100) / 100, round(P.z * 100) / 100, round(car.x * 100) / 100, round(car.z * 100) / 100, round(wrap(car.h) * 100) / 100, round(P.y * 100) / 100]; return S.pos; };
/** Panel tugmalari: har modul o'z amallarini shu lug'atga qo'shadi. tugma(k, n, ds) */
export const tugma = {};
