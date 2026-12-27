// Matnli chat (yaqin, do'stlar, shaxsiy, shahar), o'yinchi kartasi, do'stlar, bloklanganlar va shikoyat
import { sovgalar } from './qoida15.js';
import { $, S, G, P, esc, round, hypot, tugma } from './umumiy.js';
import { N, yubor, nomi, dostmi, soat } from './aloqa.js';
import { open, close, ochiq, toast, bt, row, bajar } from './ekran.js';
import { SHOPT } from './data.js';
import { pidli, ketdi } from './odamlar.js';
import { sound } from './tovush.js';
const MAX = 80, T = { y: [], d: [], s: [] }, X = new Map, C = $('chat'), F = $('feed'); let tur = 'y', kim = null, suh = null, yangi = 0, oqT = 0;
const yash = p => S.hid.includes(p), ok = () => !C.hidden, vaqt = t => { const d = new Date(t), h = new Date(soat()); return (d.toDateString() === h.toDateString() ? '' : `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')} `) + `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
/** O'qilmaganlar soni: chat tugmasida va telefonda */
export function belgi() { const t = N.dost.filter(d => !d.ok && !d.men).length + [...N.taklif.values()].filter(v => v.t > Date.now()).length, a = yangi + N.xab, b = t + N.xab + sovgalar(S), q = (e, n) => { e.hidden = !n; e.textContent = n > 99 ? '99+' : n; }; q($('chatn'), a); q($('telb'), b); }

// ---------- ekrandagi qisqa xabarlar: 2-3 ta, bir necha soniya ----------
function lenta(m) {
  if (S.soz.ch) return; const e = document.createElement('div'), b = document.createElement('b'); b.textContent = m.n + ': '; e.className = m.k; e.append(b, m.x); F.append(e); while (F.children.length > 3) F.firstChild.remove(); setTimeout(() => { e.style.opacity = 0; setTimeout(() => e.remove(), 500); }, 4200 + Math.min(3000, m.x.length * 45));
}

// ---------- chat oynasi ----------
const NOM = { y: 'Yaqin', d: 'Do‘stlar', x: 'Shaxsiy', s: 'Shahar' }, BOSH = { y: 'Yoningizdagi odamlar bilan gaplashing: 45 metrgacha ko‘rinadi.', d: 'Do‘stlaringiz qayerda bo‘lsa ham ko‘radi.', s: 'Butun shahar ko‘radi.' };
const varaq = () => `${Object.entries(NOM).map(([q, n]) => `<button data-c="${q}" class="${q === tur ? 'on' : ''}">${n}${q === 'x' && N.xab ? `<i>${N.xab}</i>` : ''}</button>`).join('')}<button class="x" aria-label="Chatni yopish">×</button>`;
const qator = m => m.tizim ? `<p class="bosh">${esc(m.x)}</p>` : `<p class="${m.p === N.me.pid ? 'm' : ''}"><b data-p="${esc(m.p)}">${esc(m.n)}${m.own ? ' (asoschi)' : ''}:</b> ${esc(m.x)}</p>`;
function chiz() {
  if (!ok()) return; const bor = C.querySelector('form'), qolsin = bor && C.dataset.k === tur + (kim?.p || ''), matn = C.querySelector('input')?.value || ''; let k = '', l = '', yoz = true;
  if (tur !== 'x') l = T[tur].filter(m => !yash(m.p)).map(qator).join('') || `<p class="bosh">${BOSH[tur]}</p>`;
  else if (kim) { k = `<div class="k"><b>${esc(kim.n)}</b><button data-c="x">Suhbatlar</button></div>`; const L = X.get(kim.p); l = L ? L.map(m => `<p class="${m.men ? 'm' : ''}"><b>${m.men ? 'Siz' : esc(kim.n)}:</b> ${esc(m.x)} <small>${vaqt(m.at)}</small></p>`).join('') || '<p class="bosh">Hali yozishmagansiz.</p>' : '<p class="bosh">Yuklanmoqda…</p>'; }
  else { yoz = false; l = !suh ? '<p class="bosh">Yuklanmoqda…</p>' : suh.map(s => `<button class="suh" data-x="${esc(s.p)}"><b>${esc(s.n)}</b><small>${s.men ? 'Siz: ' : ''}${esc(s.x)}</small>${s.y ? `<i>${s.y}</i>` : ''}</button>`).join('') || '<p class="bosh">Hali shaxsiy xabar yo‘q. O‘yinchi ismini bosib yozing.</p>'; }
  if (qolsin) { C.querySelector('.t').innerHTML = varaq(); C.querySelector('.l').innerHTML = l; } else {
    C.dataset.k = tur + (kim?.p || ''); C.innerHTML = `<div class="t">${varaq()}</div>${k}<div class="l">${l}</div>${yoz ? '<form><input maxlength="140" autocomplete="off" enterkeyhint="send" placeholder="Xabar yozing" aria-label="Xabar"><button>Yuborish</button></form>' : ''}`;
    const f = C.querySelector('form'), i = C.querySelector('input'); if (f) { i.value = matn; f.onsubmit = e => { e.preventDefault(); const x = i.value.trim(); if (!x) return; if (tur === 'y') N.joyHozir(); if (yubor({ t: 'c', k: tur, x, p: kim?.p })) i.value = ''; else toast('Aloqa yo‘q, qayta ulanyapmiz'); }; i.onfocus = () => C.classList.add('yoz'); i.onblur = () => setTimeout(() => C.classList.remove('yoz'), 150); i.onkeydown = e => { if (e.code === 'Escape') { i.blur(); chatYop(); } }; }
  } const L = C.querySelector('.l'); L.scrollTop = 1e6;
}
C.onclick = e => { const b = e.target.closest('button,[data-p]'); if (!b) return; const d = b.dataset; if (b.classList.contains('x')) chatYop(); else if (d.c) chatOch(d.c); else if (d.x) chatOch('x', d.x); else if (d.p && d.p !== N.me.pid) odam(d.p); };
/** Chatni ochadi. p: shaxsiy suhbatdosh */
export function chatOch(k = tur, p) {
  if (!N.on) return toast('Chat onlayn shaharda ishlaydi'); if (ochiq()) close(); tur = k; kim = p ? { p, n: nomi(p) } : null; if (k !== 'x') yangi = 0; C.hidden = false; document.body.classList.add('chatli'); F.replaceChildren(); if (k === 'x') { if (p) yubor({ t: 'xab', p }); else { suh = null; yubor({ t: 'xabl' }); } } C.dataset.k = ''; chiz(); belgi();
}
export const chatYop = () => { if (C.hidden) return false; C.hidden = true; document.body.classList.remove('chatli'); C.classList.remove('yoz'); C.innerHTML = ''; document.activeElement?.blur?.(); return true; };
$('chatb').onclick = () => ok() ? chatYop() : chatOch(tur === 'x' && !N.xab ? 'y' : N.xab && !yangi ? 'x' : tur === 'x' ? 'y' : tur);
export const jurnal = L => { T.s = L.map(m => ({ ...m, k: 's' })); chiz(); };
const qosh = (L, m) => { L.push(m); if (L.length > MAX) L.shift(); };
/** Serverdan xabar keldi */
export function chatKeldi(m) {
  const men = m.p === N.me.pid; if (!men && yash(m.p)) return;
  if (m.k === 'x') { const p = men ? m.b : m.p, oyna = ok() && tur === 'x' && kim?.p === p; X.get(p) && qosh(X.get(p), { men, x: m.x, at: m.at }); if (!men) { if (oyna) { clearTimeout(oqT); oqT = setTimeout(() => yubor({ t: 'xab', p }), 1200); } else { N.xab++; lenta({ ...m, n: `${m.n} (shaxsiy)` }); sound(780, .09, 'sine', .07, 980); if (ok() && tur === 'x' && !kim) yubor({ t: 'xabl' }); } } chiz(); return belgi(); }
  qosh(T[m.k], m); if (men && m.k === 'y' && !m.son) qosh(T.y, { tizim: 1, x: 'Yaqiningizda hozir hech kim yo‘q.' }); if (men && m.k === 'd' && !m.son) qosh(T.d, { tizim: 1, x: 'Do‘stlaringiz hozir shaharda emas.' });
  if (ok() && tur === m.k) chiz(); else if (!men) { if (m.k !== 's') yangi++; lenta(m); if (m.k !== 's') sound(660, .07, 'sine', .05); belgi(); }
}
export const suhbatlarKeldi = L => { suh = L; N.xab = L.reduce((a, s) => a + s.y, 0); chiz(); belgi(); };
export const suhbatKeldi = m => { X.set(m.p, m.L); N.xab = m.xab; if (kim?.p === m.p) kim.n = m.n; chiz(); belgi(); };
// telefon klaviaturasi ochilganda chat ekranning ko'rinib turgan qismida qoladi
{ const v = window.visualViewport, q = () => { const s = document.documentElement.style; s.setProperty('--vh', round(v.height) + 'px'); s.setProperty('--vt', round(v.offsetTop) + 'px'); }; window.klav = h => { const s = document.documentElement.style; s.setProperty('--kb', h + 'px'); s.setProperty('--vh', innerHeight - h + 'px'); document.body.classList.toggle('klav', h > 0); if (h) document.activeElement?.scrollIntoView?.({ block: 'center' }); }; /* Android ilova chaqiradi */ if (v) { v.addEventListener('resize', q); v.addEventListener('scroll', q); q(); } }

// ---------- o'yinchi kartasi ----------
/** Yaqindagi, ro'yxatdagi yoki chatdagi o'yinchi bilan nima qilish mumkin */
export function odam(p) {
  if (!N.on || p === N.me.pid) return; const o = pidli(p), d = N.dost.find(q => q.p === p), n = o?.n || nomi(p), h = [...N.hovlilar].find(([, e]) => e.pid === p), k = [...N.dokonlar].find(([, e]) => e.pid === p), bl = yash(p), jm = S.jim.includes(p);
  open(n, `<p>${o ? `Daraja ${o.l}. ` : ''}${h ? `${h[0] + 1}-hovlida yashaydi. ` : ''}${k ? `${SHOPT[k[1].t]} do‘koni bor, ${k[1].d}-daraja.` : ''}</p>` + (bl ? `<p>Bu o‘yinchini bloklagansiz: xabari, ovozi va o‘zi sizga ko‘rinmaydi.</p><div class="btns">${bt('oBlok', 'Blokdan chiqarish', p, 0, 0)}</div>`
    : `<div class="btns">${bt('oYoz', 'Xabar yozish', p)}${d?.ok ? bt('oYol', 'Unga yo‘l', p) : d?.men ? bt('oDost', 'So‘rov yuborilgan', p, 1) : d ? bt('oDost', 'Do‘stlikni qabul qilish', p, 0, 2) : bt('oDost', 'Do‘st bo‘lish', p, 0, 1)}${bt('oTaklif', 'Uyimga taklif qilish', p)}</div><h3>Xavfsizlik</h3><div class="btns">${bt('oJim', jm ? 'Ovozini yoqish' : 'Ovozini o‘chirish', p, 0, jm ? 0 : 1, 'alt')}${bt('oBlok', 'Bloklash', p, 0, 1, 'alt')}${bt('oShik', 'Shikoyat qilish', p, 0, 1, 'alt')}${d?.ok ? bt('oDost', 'Do‘stlikni bekor qilish', p, 0, 3, 'alt') : ''}</div>`));
}
const SABAB = ['Ovozli chatda haqorat', 'Matnda haqorat', 'Firibgarlik', 'O‘yinga xalaqit'], AM = ['', 'sorov', 'qabul', 'ochir'];
const dostlar = () => {
  const S0 = N.dost.filter(d => !d.ok && !d.men), D = N.dost.filter(d => d.ok).sort((a, b) => (b.on || 0) - (a.on || 0)), K = N.dost.filter(d => !d.ok && d.men), Q = [...N.taklif].filter(([, v]) => v.t > Date.now());
  open('Do‘stlar', (Q.length ? '<h3 style="margin-top:0">Uyiga taklif qildi</h3>' + Q.map(([no, v]) => row(esc(v.n), `${no + 1}-hovli, eshigi siz uchun ochiq`, bt('oHovli', 'Yo‘l', no))).join('') : '') + (S0.length ? '<h3>So‘rovlar</h3>' + S0.map(d => row(esc(d.n), 'do‘st bo‘lmoqchi', `<div class="btns">${bt('oDost', 'Qabul', d.p, 0, 2)}${bt('oDost', 'Rad', d.p, 0, 3, 'alt')}</div>`)).join('') : '')
    + (D.length ? '<h3>Do‘stlarim</h3>' + D.map(d => row(esc(d.n), d.on ? 'Hozir shaharda' : 'Hozir yo‘q', `<div class="btns">${bt('oYoz', 'Yozish', d.p)}${bt('oKim', 'Batafsil', d.p, 0, 1, 'alt')}</div>`)).join('') : '<p>Hali do‘stingiz yo‘q. O‘yinchi yoniga borib yoki ro‘yxatdan tanlab, do‘stlik so‘rang.</p>') + (K.length ? '<h3>Javob kutilyapti</h3>' + K.map(d => row(esc(d.n), 'so‘rov yuborilgan', bt('oDost', 'Bekor', d.p, 0, 3, 'alt'))).join('') : '') + `<p style="margin-top:14px">${bt('odamlar', 'O‘yinchilar ro‘yxati')}</p>`);
};
/** Ochiq turgan do'stlar oynasini yangilaydi */
export const dostYangi = () => { belgi(); if (ochiq() && $('ph').textContent === 'Do‘stlar') dostlar(); };
export const royxatKeldi = L => { const m = o => o.m === null ? 'uzoq safarda' : o.m < 60 ? 'yoningizda' : `${o.m < 1000 ? round(o.m / 10) * 10 + ' m' : (o.m / 1000).toFixed(1) + ' km'} narida`; open('O‘yinchilar', L.length ? L.sort((a, b) => (a.m ?? 1e9) - (b.m ?? 1e9)).map(o => row(esc(o.n), `${o.l}-daraja, ${m(o)}${dostmi(o.p) ? ', do‘stingiz' : ''}`, bt('oKim', 'Tanlash', o.p))).join('') : '<p>Hozir shaharda sizdan boshqa hech kim yo‘q. Do‘stlaringizni chaqiring.</p>'); };
const bloklar = () => open('Bloklanganlar', S.hid.map(p => row(esc(nomi(p)), 'xabari, ovozi va o‘zi ko‘rinmaydi', bt('oBlok', 'Chiqarish', p, 0, 2, 'alt'))).join('') || '<p>Bloklangan o‘yinchi yo‘q.</p>');
Object.assign(tugma, {
  dostlar, bloklar, xabarlar: () => chatOch('x'), odamlar() { if (!yubor({ t: 'royxat' })) toast('Aloqa yo‘q'); }, oKim: p => odam(p), oYoz: p => chatOch('x', p),
  oDost(p, n) { if (!yubor({ t: 'dost', p, a: AM[n] })) return toast('Aloqa yo‘q'); if ($('ph').textContent !== 'Do‘stlar') close(); }, oTaklif(p) { yubor({ t: 'taklif', p }) || toast('Aloqa yo‘q'); }, oYol(p) { yubor({ t: 'qayer', p }) || toast('Aloqa yo‘q'); },
  oJim(p, _, d) { const v = +d.n; if (!bajar({ t: 'jim', p, v }).er) { toast(v ? 'Endi uning ovozi eshitilmaydi' : 'Ovozi yoqildi'); odam(p); } },
  oBlok(p, _, d) { const v = +d.n; if (bajar({ t: 'blok', p, v: v === 1 ? 1 : 0 }).er) return; if (v === 1) { const o = pidli(p); if (o) ketdi(o.no); toast('Bloklandi: xabari, ovozi va o‘zi ko‘rinmaydi'); close(); } else { toast('Blokdan chiqarildi'); v === 2 ? S.hid.length ? bloklar() : close() : odam(p); } chiz(); },
  oShik(p) { open('Shikoyat', `<p>${esc(nomi(p))} nima qildi? Shikoyatni shahar egasi ko‘radi.</p><div class="btns">${SABAB.map((s, i) => `<button data-a="oShikS" data-k="${esc(p)}" data-n="${i}" data-s="${i}">${s}</button>`).join('')}</div>`); }, oShikS(p, _, d) { yubor({ t: 'shik', p, s: +d.s }) || toast('Aloqa yo‘q'); close(); },
});
/** Yonida turgan o'yinchilar: bosilsa kartasi ochiladi. ust: boshqa tugmalar (kassa, eshik) undan ustun */
export const yonidagilar = L => L.filter(o => o.m !== 1 && hypot(o.x - P.x, o.z - P.z) < 2.6 && Math.abs(o.y - P.y) < 1.5).map(o => ({ x: o.x, z: o.z, r: 2.4, ust: -1.7, yon: 1, label: o.n, fn: () => odam(o.p) }));
void G;
