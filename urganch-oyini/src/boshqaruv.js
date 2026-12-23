// Boshqaruv: joystik, dumaloq rul yoki strelkalar, gaz, tormoz, qo'l tormozi, vites, kamera, klaviatura
import { cv } from './sahna.js';
import { $, S, G, P, car, mode, clamp, hypot, abs, min, sign, wrap, atan2, PI } from './umumiy.js';
import { ochiq, close, saqla } from './ekran.js';
import { vites } from './mashina.js';
import { ishqala } from './ishlar.js';
export const keys = {}, touch = { x: 0, y: 0 }, inp = { x: 0, y: 0, gas: 0, brk: 0, qol: 0, rul: 0 };
const code = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'b' };
export const qoyvor = () => { for (const k in keys) keys[k] = 0; inp.gas = inp.brk = inp.qol = 0; touch.x = touch.y = 0; };
addEventListener('keydown', e => {
  if (!G.playing) return; if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range') { if (e.code === 'Escape') { e.target.blur(); close(); } return; }
  if (code[e.code]) { if (!ochiq()) e.preventDefault(); keys[code[e.code]] = 1; } if (e.repeat) return; if (e.code === 'Escape') return ochiq() ? close() : G.telefon(); if (ochiq()) return;
  const f = { KeyE: () => $('act').click(), KeyF: () => $('carbtn').click(), KeyM: () => $('mapbox').click(), KeyC: () => kameraTur(), KeyT: () => { e.preventDefault(); $('chatb').click(); }, KeyV: () => G.ovoz?.bos(1), KeyR: () => vites('R'), KeyP: () => vites('P'), KeyN: () => vites('N') }[e.code]; f?.();
});
addEventListener('keyup', e => { if (code[e.code]) keys[code[e.code]] = 0; if (e.code === 'KeyV') G.ovoz?.bos(0); }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; }); addEventListener('contextmenu', e => { if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); });

// ---------- joystik ----------
{ const st = $('stick'), kn = st.firstElementChild; let id = null; const mv = e => { const r = st.getBoundingClientRect(), R = r.width * .39; let x = (e.clientX - r.left - r.width / 2) / R, y = (e.clientY - r.top - r.height / 2) / R; const l = hypot(x, y); if (l > 1) { x /= l; y /= l; } touch.x = x; touch.y = -y; kn.style.transform = `translate(${x * r.width * .33}px,${y * r.width * .33}px)`; }, up = e => { if (e && e.pointerId !== id) return; id = null; touch.x = touch.y = 0; kn.style.transform = ''; };
  st.onpointerdown = e => { id = e.pointerId; st.setPointerCapture(id); mv(e); }; st.onpointermove = e => e.pointerId === id && mv(e); st.onpointerup = st.onpointercancel = st.onlostpointercapture = up; }
// ---------- pedallar: bosib turiladi ----------
for (const k of ['gas', 'brk', 'qol']) { const el = $(k), off = () => { inp[k] = 0; el.classList.remove('bos'); }; el.onpointerdown = e => { el.setPointerCapture(e.pointerId); if (k === 'qol' && abs(car.v) < .6) { car.qol = car.qol ? 0 : 1; return; } inp[k] = 1; el.classList.add('bos'); }; el.onpointerup = el.onpointercancel = el.onlostpointercapture = off; }
$('kpp').onclick = e => { const g = e.target.dataset.g; if (g) vites(g); };

// ---------- rul ----------
const RM = 2.5, SAFAR = Array.from({ length: 16 }, (_, i) => i * 22.5); let ra = 0, rid = null, eski = 0, sa = 0; const sb = { l: 0, r: 0 };
/** Rul ko'rinishlari. Naqshlilari Xorazm koshini va o'yma yog'ochidan */
export const RULLAR = [
  ['Klassik', '<circle cx="100" cy="100" r="84" fill="none" stroke="#14181b" stroke-width="22"/><circle cx="100" cy="100" r="92" fill="none" stroke="#39434a" stroke-width="2"/><path d="M22 92h52v18H24zM126 92h52l-2 18h-50zM90 124h20v58H90z" fill="#242b30"/><circle cx="100" cy="102" r="31" fill="#1b2125" stroke="#4a555c" stroke-width="3"/><path d="M96 10h8v16h-8z" fill="#ffc93c"/>'],
  ['Sport', '<path d="M34 158A84 84 0 1 1 166 158Q160 170 146 170H54Q40 170 34 158Z" fill="none" stroke="#101315" stroke-width="22" stroke-linejoin="round"/><path d="M42 26A92 92 0 0 1 158 26" fill="none" stroke="#c8402f" stroke-width="5"/><path d="M20 88h56v16H22zM124 88h56l-2 16h-54zM80 128l12-8h16l12 8-6 40H86z" fill="#2a3136"/><circle cx="100" cy="100" r="27" fill="#101315" stroke="#c8402f" stroke-width="3"/><path d="M95 8h10v20H95z" fill="#c8402f"/>'],
  ['O‘yma yog‘och', `<circle cx="100" cy="100" r="84" fill="none" stroke="#8a4a1c" stroke-width="24"/><circle cx="100" cy="100" r="95" fill="none" stroke="#5a2c0e" stroke-width="3"/><circle cx="100" cy="100" r="73" fill="none" stroke="#5a2c0e" stroke-width="3"/>${SAFAR.map(a => `<path transform="rotate(${a} 100 100)" d="M100 9q9 7 0 14q-9-7 0-14z" fill="#e2ae6c"/><circle transform="rotate(${a + 11.25} 100 100)" cx="100" cy="16" r="3" fill="#e2ae6c"/>`).join('')}<path d="M26 91h48v18H26zM126 91h48v18h-48zM91 126h18v50H91z" fill="#733a14"/><circle cx="100" cy="100" r="31" fill="#8a4a1c" stroke="#e2ae6c" stroke-width="3"/><path d="M100 76l7 17 17 7-17 7-7 17-7-17-17-7 17-7z" fill="#e2ae6c"/>`],
  ['Koshin', `<circle cx="100" cy="100" r="84" fill="none" stroke="#0d6f86" stroke-width="24"/><circle cx="100" cy="100" r="95" fill="none" stroke="#f4ead6" stroke-width="3"/><circle cx="100" cy="100" r="73" fill="none" stroke="#f4ead6" stroke-width="3"/>${SAFAR.map((a, i) => `<path transform="rotate(${a} 100 100)" d="M100 7l7 9-7 9-7-9z" fill="${i % 2 ? '#f4ead6' : '#1c3f7a'}"/><path transform="rotate(${a + 11.25} 100 100)" d="M100 11l3 5-3 5-3-5z" fill="#38b3c4"/>`).join('')}<path d="M26 91h48v18H26zM126 91h48v18h-48zM91 126h18v50H91z" fill="#1c3f7a"/><circle cx="100" cy="100" r="33" fill="#0d6f86" stroke="#f4ead6" stroke-width="3"/><path d="M100 72l8 12 14-3-3 14 12 8-12 8 3 14-14-3-8 12-8-12-14 3 3-14-12-8 12-8-3-14 14 3z" fill="#f4ead6"/><circle cx="100" cy="103" r="9" fill="#1c3f7a"/>`],
];
export function rulTur() { const s = S.soz.rul ? 1 : 0; $('hud').classList.toggle('strel', !!s); $('rul').innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true">${RULLAR[S.soz.ruld | 0]?.[1] || RULLAR[0][1]}</svg>`; }
{ const el = $('rul'), bur = e => { const r = el.getBoundingClientRect(); return atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); }, off = e => { if (e.pointerId === rid) rid = null; };
  el.onpointerdown = e => { rid = e.pointerId; el.setPointerCapture(rid); eski = bur(e); }; el.onpointermove = e => { if (e.pointerId !== rid) return; const b = bur(e); ra = clamp(ra + wrap(b - eski), -RM, RM); eski = b; }; el.onpointerup = el.onpointercancel = el.onlostpointercapture = off;
  for (const [id, k] of [['chap', 'l'], ['ong', 'r']]) { const b = $(id), o = () => { sb[k] = 0; b.classList.remove('bos'); }; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); sb[k] = 1; b.classList.add('bos'); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = o; } }

// ---------- kamera: ekranni surish ----------
{ let dr = null; cv.onpointerdown = e => { if (document.activeElement?.blur && document.activeElement !== document.body) document.activeElement.blur(); if (G.W) { G.W.id = e.pointerId; ishqala(e); cv.setPointerCapture(e.pointerId); return; } if (dr) return; dr = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (G.W) { if (G.W.id === e.pointerId) ishqala(e); return; } if (!dr || dr.id !== e.pointerId) return; G.camY = wrap(G.camY - (e.clientX - dr.x) * .0062); G.camP = clamp(G.camP + (e.clientY - dr.y) * .0042, mode.in ? -.05 : -.95, 1.15); dr.x = e.clientX; dr.y = e.clientY; G.camFree = 2.5; }; cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = () => { dr = null; if (G.W) G.W.id = null; }; }
export function kameraTur() { if (!mode.in) return; S.soz.kam = ((S.soz.kam | 0) + 1) % 3; G.birinchi = true; saqla(); }
$('kam').onclick = kameraTur;

/** Har kadrda: kiritishni bitta joyga yig'adi */
export function boshqar(dt) {
  inp.x = clamp((keys.r ? 1 : 0) - (keys.l ? 1 : 0) + touch.x, -1, 1); inp.y = clamp((keys.u ? 1 : 0) - (keys.d ? 1 : 0) + touch.y, -1, 1); if (!mode.in) { ra = sa = 0; inp.rul = 0; return; }
  const kl = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); if (S.soz.rul) { const t = clamp(sb.r - sb.l + kl, -1, 1), k = dt * (t ? 3.4 : 7); sa += clamp(t - sa, -k, k); inp.rul = sa; ra = sa * 1.2; }
  else { if (rid === null) { if (kl) ra = clamp(ra + kl * dt * 6, -RM * .92, RM * .92); else ra -= ra * min(1, dt * (3.5 + min(7, abs(car.v) * .6))); } inp.rul = sign(ra) * (abs(ra) / RM) ** 1.25; $('rul').firstElementChild.style.transform = `rotate(${(ra * 180 / PI).toFixed(1)}deg)`; }
}
void P;
