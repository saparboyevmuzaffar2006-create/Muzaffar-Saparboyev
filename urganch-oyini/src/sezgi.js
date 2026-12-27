// Telefon sezgilari: to'qnashuvda tebranish va telefonni rul qilib burish (giroskop)
import { S, once, clamp, abs, sin, cos, atan2, PI } from './umumiy.js';
let kalit = null;
/** Qisqa tebranish. Android'da navigator.vibrate, iPhone'da esa almashtirgich (switch) bosilganda chiqadigan yengil zarbdan foydalaniladi: iOS bunga ruxsat bermasa hech narsa bo'lmaydi */
export function titra(ms = 60) {
  if (S.soz.tit) return; if (navigator.vibrate) { once(() => navigator.vibrate(ms)); return; } if (!/iP(hone|ad|od)/.test(navigator.userAgent)) return;
  once(() => { if (!kalit) { kalit = document.createElement('label'); kalit.setAttribute('aria-hidden', 'true'); kalit.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none'; const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; kalit.append(i); document.body.append(kalit); } kalit.click(); if (ms > 90) setTimeout(() => once(() => kalit.click()), 70); });
}

/** bor: sensor javob berdi; q: telefon rul kabi necha radian burilgan (o'ngga musbat) */
export const giro = { bor: false, q: 0 };
let tinglaydi = false, xom = 0, nol = 0;
function sezdi(e) {
  if (e.beta === null || e.gamma === null) return; const b = e.beta * PI / 180, g = e.gamma * PI / 180, x = cos(b) * sin(g), y = -sin(b), t = (screen.orientation?.angle ?? (window.orientation || 0)) * PI / 180, on = x * cos(t) - y * sin(t), past = -x * sin(t) - y * cos(t); // og'irlik kuchining ekran bo'yicha o'ngga va pastga ulushi
  xom = atan2(on, Math.max(.5, past)); giro.bor = true; giro.q = clamp(xom - nol, -1.4, 1.4); if (abs(giro.q) < .03) giro.q = 0;
}
/** Hozirgi holat to'g'ri yurish holati bo'ladi */
export const giroNol = () => { nol = clamp(xom, -.7, .7); giro.q = 0; };
/** iPhone ruxsatni faqat tugma bosilganda so'raydi, shuning uchun bosishdan chaqiriladi. Natija: ruxsat rad etilmagan bo'lsa true (sensor borligini giro.bor aytadi) */
export async function giroOch() {
  const D = window.DeviceOrientationEvent; if (!D) return false; if (!tinglaydi) { tinglaydi = true; addEventListener('deviceorientation', sezdi); } if (giro.bor || typeof D.requestPermission !== 'function') return true;
  try { return await D.requestPermission() === 'granted'; } catch { return false; }
}
