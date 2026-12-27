// Vazifalar: har kuni 3 ta, ustiga yutuqlar va unvonlar. Hisob qoida15.js da yuradi, bu yerda ko'rinishi va xabarlari
import { S, G, floor, min, round, tugma } from './umumiy.js';
import { open, ochiq, bt, row, bajar, kirim, toast, fmt, short } from './ekran.js';
import { VAZIFA, YUTUQ, UNVON, unvon } from './data15.js';
import { vazQism, yutuqSon, kunRaqam } from './qoida15.js';
import { daraja, ustama } from './qoida.js';
import { sound } from './tovush.js';
import { belgi } from './chat.js';
let bolim = 'kun'; const NOMI = { kun: 'Bugun', yut: 'Yutuqlar', unv: 'Unvonlar' }, tayyorV = i => vazQism(S, i) >= VAZIFA[S.vz.i[i]][1], tayyorY = y => yutuqSon(S, y[1]) >= y[2];
const olcham = (n, k) => k === 'bfoyda' ? n ? short(n) : '0' : k === 'piy' ? n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')} km` : `${floor(n)} m` : k === 'km' ? `${floor(n)} km` : `${floor(n)}`;
const chiziq = (a, b, k) => `<span class="yo"><i style="width:${min(100, round(a / b * 100))}%"></i></span>${olcham(a, k)} / ${olcham(b, k)}`;
/** Ertangi kungacha qancha qoldi */
const qoldi = () => { const m = Math.ceil((864e5 - (Date.now() + 18e6) % 864e5) / 6e4); return m >= 60 ? `${floor(m / 60)} soat ${m % 60} daqiqa` : `${m} daqiqa`; };
export function vazifalar(b) {
  if (typeof b === 'string' && b) bolim = b; yangila(); const v = S.vz, d = daraja(S), yn = YUTUQ.filter(y => tayyorY(y) && !S.yut.includes(y[0])).length, vn = v.i.filter((_, i) => tayyorV(i) && !v.o[i]).length; let h = `<div class="btns tab">${Object.entries(NOMI).map(([k, n]) => `<button data-a="vaz" data-k="${k}" class="${bolim === k ? '' : 'alt'}">${n}${k === 'kun' && vn || k === 'yut' && yn ? ` (${k === 'kun' ? vn : yn})` : ''}</button>`).join('')}</div>`;
  if (bolim === 'kun') {
    h += v.i.map((q, i) => { const [k, n, t, m] = VAZIFA[q], a = vazQism(S, i), H = fmt(round(m * ustama(S) / 1000) * 1000); return row(t, chiziq(v.o[i] ? n : a, n, k), v.o[i] ? '<b>Olindi</b>' : tayyorV(i) ? bt('vazOl', `${H} olish`, i) : `<b>${H}</b>`); }).join('');
    const o = v.o.every(q => q), k = min(30, v.q + (o ? 0 : 1)); h += `<p>${o ? `Bugungi uchta vazifa tugadi. Yangisi ${qoldi()}dan keyin.` : `Uchalasini tugatsangiz, ustiga ${fmt(5e4 * min(7, k))} so‘m qo‘shiladi. Vaqt: ${qoldi()}.`}${v.q > 1 ? ` Ketma-ket ${v.q} kun bajardingiz.` : ''} Har kuni bajarsangiz, qo‘shimcha mukofot o‘sadi.</p>`;
  } else if (bolim === 'yut') h += [...YUTUQ].sort((a, b) => (S.yut.includes(a[0]) - S.yut.includes(b[0])) || (tayyorY(b) - tayyorY(a))).map(y => { const o = S.yut.includes(y[0]), a = min(y[2], yutuqSon(S, y[1])); return row(y[3], o ? '' : chiziq(a, y[2], y[1]), o ? '<b>Olindi</b>' : tayyorY(y) ? bt('yutOl', `${short(y[4])} olish`, y[0]) : `<b>${short(y[4])}</b>`); }).join('');
  else h += `<p>Sizning unvoningiz: <b>${unvon(d)[1]}</b>, ${d}-daraja. Daraja ish va savdodan o‘sadi.</p>` + UNVON.map(u => row(u[1], u[2], `<b>${d >= u[0] ? 'Ochildi' : `${u[0]}-daraja`}</b>`)).join('');
  open('Vazifalar', h);
}
/** Kun almashganda yangi vazifalar beriladi */
const yangila = () => { if (S.vz.k !== kunRaqam(Date.now())) bajar({ t: 'vkun' }, true); };
let tt = 2, eski = null; const kalitlar = () => new Set([...S.vz.i.flatMap((q, i) => VAZIFA[q] && !S.vz.o[i] && tayyorV(i) ? [`${S.vz.k}:${q}`] : []), ...YUTUQ.filter(y => !S.yut.includes(y[0]) && tayyorY(y)).map(y => y[0])]);
/** Sekundiga bir marta: yangi tugagan vazifa yoki yutuq bo'lsa aytadi */
export function vazifaQadam(dt) {
  if ((tt -= dt) > 0 || !G.playing || G.sc) return; tt = 1; yangila(); const q = kalitlar(); if (eski) for (const k of q) if (!eski.has(k)) { if (ochiq() || G.gap) { q.delete(k); break; } const y = YUTUQ.find(y => y[0] === k); toast(y ? `Yutuq: ${y[3]}. Mukofoti telefonda` : 'Kunlik vazifa bajarildi! Mukofoti telefonda'); sound(660, .16, 'triangle', .13); setTimeout(() => sound(880, .3, 'triangle', .13), 140); break; } eski = q; belgi();
}
const oldi = r => { if (r.er) return; kirim(r.n + (r.b || 0)); if (r.b) toast(`Uchala vazifa bajarildi! Qo‘shimcha ${fmt(r.b)} so‘m`); eski = kalitlar(); vazifalar(); };
Object.assign(tugma, { vaz: k => vazifalar(k), vazOl: i => oldi(bajar({ t: 'vol', i: +i })), yutOl: k => oldi(bajar({ t: 'yutuq', k })) });
