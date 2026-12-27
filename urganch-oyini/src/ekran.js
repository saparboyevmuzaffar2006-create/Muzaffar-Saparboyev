// Ekrandagi xabarlar, oynalar va amalni bajarish (telefonda ham, serverda ham bir xil qoida bilan)
import { unvon } from './data15.js';
import * as T from 'three';
import { cam } from './sahna.js';
import { $, S, G, P, abs, hNow, qurilmaga, joylashuv, round, tugma } from './umumiy.js';
import { amal, daraja, ustama } from './qoida.js';
import { sanoq } from './qoida15.js';
import { fmt, short } from './data.js';
import { fayl } from './fayl.js';
import { sound, coin, xato } from './tovush.js';
import { hud } from './hud.js';
let tT; export const toast = t => { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => e.classList.remove('on'), 1600 + Math.min(1800, t.length * 28)); };
const V = new T.Vector3;
export const float = (t, x, y, z) => { V.set(x, y, z).project(cam); if (V.z > 1 || abs(V.x) > 1) return; const s = document.createElement('span'); s.textContent = t; s.style.left = (V.x + 1) * 50 + '%'; s.style.top = (1 - V.y) * 50 + '%'; $('floats').append(s); setTimeout(() => s.remove(), 1500); };
export const fade = (t, f) => { const e = $('fade'); e.firstElementChild.textContent = t; e.classList.add('on'); setTimeout(async () => { try { await f(); } finally { setTimeout(() => e.classList.remove('on'), 500); } }, 700); };

// ---------- oyna (panel) ----------
export const ochiq = () => !$('panel').hidden;
export const open = (t, h, sinf = '') => { const p = $('panel'), b = $('pb'), same = !p.hidden && $('ph').textContent === t, y = same ? b.scrollTop : 0; $('ph').textContent = t; b.innerHTML = h; p.hidden = false; document.body.classList.add('oyna'); p.className = sinf; b.scrollTop = y; b.oninput = b.onchange = null; G.panelda?.(); };
export const close = () => { const p = $('panel'); if (p.hidden) return; p.hidden = true; document.body.classList.remove('oyna'); p.className = ''; $('pb').innerHTML = ''; G.yopildi?.(); hud(); };
export const row = (b, s, btn = '') => `<div class="row"><div><b>${b}</b><small>${s}</small></div>${btn}</div>`;
export const bt = (a, t, k = '', off, n = 1, sinf = '') => `<button data-a="${a}" data-k="${k}" data-n="${n}" ${sinf && `class="${sinf}"`} ${off ? 'disabled' : ''}>${t}</button>`;
/** Pol va devor bezaklari namunalari (narx.js: POLX, DEVX). a - amal, hozir - turgani (har xonada har xil bo'lsa -1), son(i) - nechta xona o'zgaradi: narx shunga ko'payadi */
export const namuna = (a, L, hozir, son = () => 1) => `<div class="nam">${L.map((b, i) => { const m = b.p || b.m, n = son(i), c = b.p ? undefined : b.c; return `<button data-a="${a}" data-k="${i}" class="${i === hozir ? 'on' : ''}" ${n && i !== hozir ? '' : 'disabled'}><i style="${m ? `background-image:url(${fayl(`assets/q/${m}.webp`)});` : ''}${c !== undefined ? `background-color:#${c.toString(16).padStart(6, '0')};background-blend-mode:multiply` : ''}"></i><b>${b.name}</b><small>${i === hozir || !n ? 'Shu turibdi' : b.price ? short(b.price * n) : 'Bepul'}</small></button>`; }).join('')}</div>`;
$('px').onclick = close; $('panel').onclick = e => { if (e.target === $('panel')) close(); };
$('pb').onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const d = b.dataset; tugma[d.a]?.(d.k, +d.n || 1, d); hud(); };

// ---------- amal ----------
export const saqla = () => { if (G.net.on) return; const [a, b] = G.yurdi; if (a) sanoq(S, 'km', a / 1000); if (b) sanoq(S, 'piy', b); G.yurdi = [0, 0]; joylashuv(); qurilmaga(); };
/** Bitta amal: qoida tekshiradi, bajaradi, saqlaydi. Xato bo'lsa yozuvi ko'rsatiladi */
export function bajar(a, jim) {
  const l = daraja(S), r = G.net.on ? G.net.amal(a) : amal(S, a, { soat: hNow(), online: false });
  if (r.er) { if (!jim) { toast(r.er); xato(); } return r; }
  if (daraja(S) > l) { { const d = daraja(S), u = unvon(d); toast(u[0] > l ? `${d}-daraja! Unvoningiz: ${u[1]}. Ochildi: ${u[2]}` : `${d}-daraja! Endi ish haqi ${round((ustama(S) - 1) * 100)}% ko‘p`); } sound(523, .4, 'triangle', .15, 1046); } hud(); saqla(); return r;
}
/** Xarid: muvaffaqiyatli bo'lsa true */
export const xarid = a => { const r = bajar(a); if (!r.er) sound(500, .1); return !r.er; };
export const kirim = n => { if (!n) return; coin(); float('+' + fmt(n), P.x, P.y + 2.3, P.z); };
export { fmt, short, tugma };
