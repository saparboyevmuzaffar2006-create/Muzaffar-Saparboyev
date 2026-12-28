// Reyting jadvali: haftalik daromad, boylik va daraja. Hamma yoki faqat do'stlar orasida. Hisobini server yuritadi
import { S, esc, floor, tugma, $ } from './umumiy.js';
import { N, yubor, soat } from './aloqa.js';
import { open, ochiq, short, toast } from './ekran.js';
import { unvon } from './data15.js';
import { daraja } from './qoida.js';
const TUR = { h: 'Hafta', b: 'Boylik', d: 'Daraja' }, IZ = { h: 'Shu haftada kim ko‘p ishlab topgani. Har dushanba yangidan boshlanadi.', b: 'Puli, uyi, mashinalari va bizneslarining jami qiymati.', d: 'Tajriba bo‘yicha: ish, savdo va safarlar darajani oshiradi.' };
let k = 'h', f = 0, oxir = null;
const qoldi = t => { const m = Math.max(0, Math.ceil((t - soat()) / 6e4)), kun = floor(m / 1440), s = floor(m % 1440 / 60); return kun ? `${kun} kun ${s} soat` : s ? `${s} soat ${m % 60} daqiqa` : `${m} daqiqa`; };
const qiymat = r => k === 'd' ? `${r.d}-daraja` : `${short(r.v)} so‘m`, qator = (r, o, men) => `<div class="rq${men ? ' men' : ''}" ${men ? '' : `data-a="oKim" data-k="${r.p}"`}><i class="${o < 4 ? 'u' + o : ''}">${o}</i><div><b>${esc(r.n)}${men ? ' (siz)' : ''}</b><small>${k === 'd' ? unvon(r.d)[1] : `${r.d}-daraja`}</small></div><b>${qiymat(r)}</b></div>`;
function chiz(m) {
  const tab = (a, t, v) => `<button data-a="rey" data-k="${a}" class="${v ? '' : 'alt'}">${t}</button>`; let h = `<div class="btns tab">${Object.entries(TUR).map(([a, t]) => tab(a, t, a === k)).join('')}</div><div class="btns tab ikki">${tab('f0', 'Butun shahar', !f)}${tab('f1', 'Do‘stlarim', !!f)}</div>`;
  if (!m) h += '<p>Yuklanyapti…</p>'; else {
    h += `<p>${IZ[k]}${k === 'h' ? ` Tugashiga ${qoldi(m.tugash)} qoldi.` : ''}</p>`; const men = N.me?.pid, L = m.L; h += L.map((r, i) => qator(r, i + 1, r.p === men)).join('') || '<p>Hali hech kim yo‘q. Birinchi bo‘ling!</p>';
    if (m.men && !L.some(r => r.p === men)) h += `<div class="rnuq">…</div>${qator({ p: men, n: N.me.name, d: daraja(S), v: m.men.v }, m.men.o, true)}`;
    if (f && L.length < 2) h += '<p>Do‘stlaringiz bilan bellashish uchun avval do‘st qo‘shing: Telefon, Do‘stlar bo‘limi.</p>'; else if (f && k === 'h') h += '<p>Hafta oxirida do‘stlari orasida birinchi bo‘lgan o‘yinchi keyingi kirishida sovrin oladi: 100 mingdan 500 ming so‘mgacha.</p>';
  }
  open('Reyting', h);
}
/** Serverdan jadval keldi */
export function reytingKeldi(m) { if (m.k !== k || m.f !== f) return; oxir = m; if (ochiq() && $('ph').textContent === 'Reyting') { const y = $('pb').scrollTop; chiz(m); $('pb').scrollTop = y; } }
let navbat = 0, vaqt = 0; const sora = () => { clearTimeout(navbat); const d = Math.max(0, 450 - (performance.now() - vaqt)); navbat = setTimeout(() => { vaqt = performance.now(); if (!yubor({ t: 'top', k, f })) toast('Aloqa yo‘q'); }, d); };
tugma.rey = a => { if (a === 'f0' || a === 'f1') f = +a[1]; else if (TUR[a]) k = a; chiz(oxir && oxir.k === k && oxir.f === f ? oxir : null); sora(); };
