// Server bilan aloqaning umumiy holati: onlayn modullarning hammasi shu obyektni ko'radi
import { once } from './umumiy.js';
const APP = location.host === 'oyin.local', OZI = /\.workers\.dev$/.test(location.hostname) || location.hash.startsWith('#sinov-net') || location.hostname === 'localhost';
/** Ilovada - joylangan server, brauzerda - sahifaning o'zi. Boshqa joyda ochilgan nusxada onlayn yo'q */
export const SERVER = APP ? __SERVER__ : OZI ? location.origin : '', ILOVA = APP;
export const ls = { get: k => once(() => localStorage.getItem(k)), set: (k, v) => once(() => localStorage.setItem(k, v)), del: k => once(() => localStorage.removeItem(k)) };
/** on: onlayn o'ynayapti, ok: hozir ulangan, me: { pid, name, egasi, google, mute }, dost: do'stlar, xab: o'qilmagan shaxsiy xabarlar, taklif: hovli raqami -> { p, n, t } */
export const N = { on: false, ok: false, ws: null, me: null, son: 0, dost: [], xab: 0, taklif: new Map, gbor: false, skew: 0, rtt: 150, dokonlar: new Map, hovlilar: new Map };
export const yubor = m => { if (N.ws?.readyState !== 1) return false; N.ws.send(JSON.stringify(m)); return true; };
export const yuborB = b => { if (N.ws?.readyState !== 1) return false; N.ws.send(b); return true; };
/** Server vaqti (ms) */
export const soat = () => Date.now() + N.skew;
/** O'yinchi ismi: hamma ro'yxatdan o'tgan o'yinchining hovlisi bor, ismi o'sha yerdan topiladi */
export const nomi = p => { for (const e of N.hovlilar.values()) if (e.pid === p) return e.n; return N.dost.find(d => d.p === p)?.n || 'O‘yinchi'; };
export const dostmi = p => N.dost.some(d => d.ok && d.p === p);
