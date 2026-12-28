// Onlayn qism: kirish (mehmon yoki Google), server bilan aloqa, amallar navbati, shahar egalari, birga yurish.
// Pul va mulkni server hisoblaydi: telefon amalni darrov ko'rsatadi, navbatga yozadi va serverga yuboradi. Aloqa uzilsa navbat saqlanib qoladi
import { $, S, G, P, car, mode, once, esc, abs, hypot, min, max, floor, round, random, wrap, PI, hNow, almashtir, joylashuv, tugma } from './umumiy.js';
import { N, SERVER, ILOVA, ls, yubor, yuborB, soat, dostmi } from './aloqa.js';
import { amal, shaharSoati, daraja, tozala } from './qoida.js';
import { dokonim } from './qoida15.js';
import { open, close, ochiq, toast, bt, row, fmt, short } from './ekran.js';
import { hud } from './hud.js';
import { CARS, UYLAR } from './data.js';
import { HOVLILAR } from './dunyo.js';
import { odamlar, keldi, ketdi, joylar, odamYur, odamChiz, hammasiKetdi, mashinalar, koringanlar, sahnam } from './odamlar.js';
import { chatKeldi, chatYop, jurnal, suhbatlarKeldi, suhbatKeldi, dostYangi, royxatKeldi, belgi, yonidagilar, odam } from './chat.js';
import { kabinetKeldi } from './kabinet.js';
import { ovoz, ovozKeldi, ovozQadam } from './ovoz.js';
import { dokonYangila, dokonPanel, dokonHoli } from './dokonlar.js';
import { hovliYangila, jihYangila, dokJihYangila } from './uylar.js';
import { suratlar } from './savdo.js';
import { chiqish } from './mashina.js';
import { kochir } from './yurish.js';
import { tovushOch, sound, gudokQisqa } from './tovush.js';
import { reytingKeldi } from './reyting.js';
import { RULLAR } from './boshqaruv.js';
const TOK = 'urganch-token', VER = 'urganch-verifier', MEH = 'urganch-mehmon', NAV = 'urganch-navbat', QUR = 'urganch-qurilma', K_RE = /^[\w.-]{20,900}$/;
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), rnd = n => b64(crypto.getRandomValues(new Uint8Array(n)));
const cid = (() => { let c = ls.get(QUR); if (!/^[\w-]{8,16}$/.test(c || '')) ls.set(QUR, c = rnd(9)); return c; })();
const xat = t => { const e = $('nmsg'); if (e) e.textContent = t; }, holatT = v => { const b = $('onl'); if (b) b.disabled = v; };

// ---------- amallar navbati ----------
let nav = { n: 1, l: [] }, yub = 0, lim = {}, navT = 0, holT = 15, soT = 0; // nav.n: navbatdagi birinchi amalning tartib raqami, yub: yuborilgan oxirgi raqam
const oxirgi = () => nav.n + nav.l.length - 1, ctx = () => ({ soat: hNow(), online: true });
const navYoz = () => { const a = once(() => JSON.parse(ls.get(NAV))) || {}; delete a[N.me.pid]; if (nav.l.length) a[N.me.pid] = nav; const k = Object.keys(a); for (const p of k.slice(0, -4)) delete a[p]; ls.set(NAV, JSON.stringify(a)); };
/** d raqamigacha bo'lganlari serverda saqlandi: navbatdan o'chadi */
const kes = d => { const k = d - nav.n + 1; if (k > 0) { nav.l.splice(0, k); nav.n = d + 1; navYoz(); } };
function jonat() { if (!N.ok) return; while (yub < oxirgi()) { const a = max(yub + 1, nav.n), l = nav.l.slice(a - nav.n, a - nav.n + 200); if (!yubor({ t: 'a', n: a, l })) return; yub = a + l.length - 1; } }
const qosh = a => { nav.l.push(a); navYoz(); if (navT <= 0) navT = .1; };
const YEM = new Set(['ye', 'tamaddi', 'vitamin', 'pishir', 'dam', 'uxla', 'yiqil', 'yoq', 'tanla', 'mashina', 'yoqtur', 'ornat', 'yech', 'tuzat', 'yuvdir', 'zakaz', 'hikoya']);
/** To'qlik, kuch, yoqilg'i, joylashuv (bular telefonda kamayib boradi) */
function holat(z) { const q = v => floor(v * 1000) / 1000, a = { t: 'holat', p: [...joylashuv()], f: q(S.food), e: q(S.en), y: q(S.fuel[S.car] ?? 0) }, m = S.mas[S.car], [km, pi] = G.yurdi; if (m) a.m = [q(m.gl), q(m.h), q(m.k)]; if (km > 1 || pi > 1) { a.d = [round(km), round(pi)]; G.yurdi = [0, 0]; } if (z) a.z = { ...S.soz }; amal(S, a, { ...ctx(), lim }); const o = nav.l.at(-1); if (o?.t === 'holat' && oxirgi() > yub && (!o.z || z)) { if (o.d) a.d = [(a.d?.[0] || 0) + o.d[0], (a.d?.[1] || 0) + o.d[1]]; nav.l[nav.l.length - 1] = a; navYoz(); } else qosh(a); holT = 15; }
/** Serverdan kelgan holat: hali bajarilmagan amallar ustidan qayta qo'llanadi */
function qolla(m, kirish) {
  const f = S.food, e = S.en, y = S.fuel?.[S.car], c = S.car, m0 = S.mas?.[c] && { ...S.mas[c] }; kes(m.d ?? m.q); if (nav.n > m.q + 1 || nav.n + nav.l.length < m.q + 1) nav = { n: m.q + 1, l: [] }; if (kirish || m.x === 'tartib') yub = m.q; yub = max(yub, m.q);
  almashtir(m.state.biz ? m.state : tozala(m.state, m.state.uy?.no)); nav.l.slice(m.q + 1 - nav.n).forEach(a => amal(S, a, ctx())); if (!kirish) { S.food = min(S.food, f); S.en = min(S.en, e); if (S.car === c && y !== undefined) S.fuel[c] = min(S.fuel[c], y); const o = S.mas[c]; if (S.car === c && m0 && o && o.g === m0.g) { o.gl = min(o.gl, m0.gl); o.h = min(o.h, m0.h); o.k = max(o.k, m0.k); } else if (S.car === c && m0 && !o) S.mas[c] = m0; } navYoz();
}

// ---------- ulanish ----------
let urin = 0, retry = 0, toxta = false, birinchi = null, pingT = 0, pingV = 0, yoqP = null, kirgan = false;
function ulan(m) {
  clearTimeout(retry); if (m) birinchi = m; toxta = false; const e = N.ws; N.ws = null; if (e) e.close(); const s = N.ws = new WebSocket(SERVER.replace(/^http/, 'ws') + '/ws?z=1&v=2&r=15'); s.binaryType = 'arraybuffer'; const sek = setTimeout(() => s.readyState === 0 && s.close(), 9000);
  s.onopen = () => { clearTimeout(sek); if (s === N.ws) yubor({ ...(birinchi || { t: 'hi', token: ls.get(TOK) }), cid }); }; s.onmessage = e => { if (s !== N.ws) return; if (typeof e.data === 'string') on(JSON.parse(e.data)); else { const t = new Uint8Array(e.data)[0]; if (t === 2) joylar(e.data); else if (t === 1) ovozKeldi(e.data); } }; s.onclose = e => { clearTimeout(sek); if (s === N.ws) uzildi(e.code); };
}
function uzildi(code) {
  const bor = N.ok; N.ws = null; N.ok = false; hammasiKetdi(); if (mode.yol) tushdim(); $('chatb').classList.add('uz'); if (toxta) return;
  const w = { 4001: 'Hisobingiz boshqa qurilmada ochildi.', 4003: 'Bu hisob bloklangan.', 4010: 'Shahar hozir to‘la. Birozdan keyin kiring.' }[code]; if (w) { toxta = true; holatT(false); if (kirgan) open('Onlayn uzildi', `<p>${w}</p><div class="btns">${bt('qayta', 'Qayta ulanish')}${bt('bosh', 'Bosh sahifaga', '', 0, 1, 'alt')}</div>`); else xat(w); return; }
  if (!kirgan && ++urin > 2) { urin = 0; holatT(false); return xat('Serverga ulanib bo‘lmadi. Internetni tekshiring yoki oflayn o‘ynang.'); } if (kirgan) { if (bor && !document.hidden) toast('Aloqa uzildi, qayta ulanyapmiz. O‘ynayvering'); urin++; } retry = setTimeout(ulan, min(20000, 700 * 2 ** min(urin, 5)) * (.7 + random() * .6));
}
const qaytaUlan = () => { if (N.on && !toxta && !N.ws && !document.hidden) { urin = 0; ulan(); } }; document.addEventListener('visibilitychange', qaytaUlan); addEventListener('online', qaytaUlan);
/** Google sahifasiga: kirishni shu telefon boshlaganini maxfiy raqam (verifier) isbotlaydi */
async function googlega() { const v = rnd(32); ls.set(VER, v); const ch = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))); if (N.on) await net.save(true); if (!ILOVA) toxta = true; location.href = `${SERVER}/auth/start?ch=${ch}&to=${ILOVA ? 'app' : 'web'}`; }
const mehmon = () => { let id = ls.get(MEH); if (!id) ls.set(MEH, id = rnd(32)); xat('Shaharga kiryapmiz…'); const m = { t: 'mehmon', id, cid }; if (!yubor(m)) ulan(m); };
const yashir = () => { for (const i of ['onl', 'play', 'fresh']) $(i)?.setAttribute('hidden', ''); };
/** Kirish turini tanlash: bosh sahifada (o'yin ichida bo'lsa oynada) */
function tanla(html) { const k = $('kirish'); if (k) { yashir(); k.hidden = false; k.innerHTML = html; k.onclick = e => { const b = e.target.closest('[data-a]'); if (b) { k.hidden = true; tugma[b.dataset.a]?.(b.dataset.k); } }; } else open('Hisobingiz', html); }
G.signalBerdi = () => { if (N.on) yubor({ t: 'sig' }); };
const kunlar = t => { if (!t) return ''; const d = floor((soat() - t) / 864e5); return d < 1 ? 'bugun kirgan' : `${d} kun oldin kirgan`; };
let tanlovK = null;

function on(m) {
  const f = QABUL[m.t]; if (f) f(m);
}
const QABUL = {
  pong(m) { const r = performance.now() - pingV; N.rtt = N.rtt * .6 + r * .4; N.skew = m.now + r / 2 - Date.now(); },
  n(m) { N.son = m.n; },
  kir(m) {
    ls.del(TOK); birinchi = null; if (kirgan) { toxta = true; N.ws.close(); return open('Qayta kiring', `<p>${esc(m.xato || 'Kirish muddati tugadi. Bosh sahifadan qayta kiring. Hech narsa yo‘qolmaydi.')}</p>${bt('bosh', 'Bosh sahifaga')}`); }
    if (m.xato) xat(m.xato); if (!m.google) return mehmon(); if (!m.xato) xat(''); tanla(`<button data-a="kGoogle">Google bilan kirish</button><button class="alt" data-a="kMehmon">Mehmon bo‘lib kirish</button><p>Google bilan kirsangiz, yutuqlaringiz boshqa telefonda ham ochiladi. Mehmon hisobini keyin ham Google’ga ulash mumkin.</p>`);
  },
  tanlov(m) { birinchi = null; tanlovK = m.k; xat(''); tanla(`<p>Qaysi hisob bilan o‘ynaysiz? Boshqasi o‘chmaydi: keyin «Hisobim» bo‘limidan unga o‘tishingiz mumkin.</p><div class="hisoblar">${m.L.map((a, i) => `<button class="alt" data-a="kTanla" data-k="${i}"><b>${esc(a.n || 'Ismsiz')}</b><small>${short(a.pul)} so‘m, ${a.d}-daraja, ${a.m} ta mashina${a.dok ? `, ${a.dok}-darajali do‘kon` : ''}, ${UYLAR[a.uy]?.name.toLowerCase() || 'eski uy'}. ${a.mehmon ? 'Shu telefondagi hisob' : 'Google’dagi hisob'}, ${kunlar(a.kun)}</small></button>`).join('')}</div>`); },
  ok(m) {
    urin = 0; birinchi = null; if (m.token) ls.set(TOK, m.token); ls.del(VER); N.skew = m.now - Date.now(); const eski = N.me?.pid; if (kirgan && eski !== m.you.pid) { toxta = true; N.ws.close(); once(() => sessionStorage.setItem('davom', 1)); return location.reload(); }
    N.me = { ...m.you, egasi: m.you.own }; N.gbor = m.gbor; if (!kirgan) { const a = once(() => JSON.parse(ls.get(NAV)))?.[m.you.pid]; nav = a && Array.isArray(a.l) && Number.isInteger(a.n) ? a : { n: m.q + 1, l: [] }; } N.on = true; yashir(); qolla(m, true); for (const k in suratlar) delete suratlar[k]; Object.assign(suratlar, m.photos); if (m.yoq) yoqP = m.yoq; if (m.ulandi) toast('Hisobingiz Google’ga ulandi'); if (!m.you.name) { $('nform').hidden = false; $('kirish').hidden = true; $('nb').disabled = false; xat('Shaharda sizni qanday atashsin? Ism keyin o‘zgarmaydi.'); $('nm').focus(); }
  },
  ismx(m) { $('ne').textContent = m.x; $('nb').disabled = false; }, ismok(m) { N.me.name = m.n; },
  kirdi(m) {
    N.ok = true; egalar(m.dok, m.hov, true); N.dost = m.dost; N.xab = m.xab; oxJoy = oxCp = ''; jih.clear(); dj.forEach((o, no) => { if (o.kut) { o.q = ''; dokJihYangila(no); } }); $('chatb').classList.remove('uz'); jurnal(m.log); belgi(); if (kirgan) { G.hisobKeldi(false); ovoz.yangila(true); return jonat(); }
    kirgan = true; const yangi = !S.stats.jobs && !S.stats.earned && S.money === 1e5; G.boshla(yangi); ovoz.yangila(true); jonat(); if (yoqP && !yangi) { const y = yoqP; setTimeout(() => toast(`Siz yo‘g‘ingizda do‘koningiz ${fmt(y.n)} so‘mlik savdo qildi`), 2600); } yoqP = null;
  },
  a(m) { if (m.d !== undefined) kes(m.d); if (m.p !== undefined && m.n === oxirgi() && yub === m.n && m.p !== S.money && soT <= 0) { soT = 8; yubor({ t: 'so' }); } },
  st(m) {
    const p = S.money; qolla(m, false); G.hisobKeldi(false); if (m.x === 'tartib') jonat(); else if (m.x) { toast(m.x); if (ochiq() && !/^(Chat|Do‘stlar)/.test($('ph').textContent)) close(); }
    if (m.why === 'dokon') { toast('Do‘kon sizniki! Ichida biroz mol bor'); sound(500, .1); dokonYangila(); dokonPanel(m.no); } else if (m.why === 'promo') open('Promokod', `<p>Hisobingizga <b>${fmt(m.sum)} so‘m</b> qo‘shildi.</p>`); else if (m.why === 'pul') toast(`Hisobingizga ${short(S.money - p)} so‘m qo‘shildi`); hud();
  },
  w(m) { m.b?.forEach(no => { ovoz.uz(no); ketdi(no); }); m.i?.forEach(keldi); },
  hv(m) { egalar([], m.d); }, dk(m) { egalar(m.d, []); }, dkx(m) { if (N.dokonlar.delete(m.no)) { dK.delete(m.no); if (!dokonim(S, m.no)) G.muhit.dokonQoy(m.no, dokonHoli(m.no)); } },
  jih(m) { jih.set(m.no, { j: m.j, yoq: m.yoq }); jihYangila(m.no); }, jihx(m) { if (jih.delete(m.no)) jihYangila(m.no); }, dj(m) { dj.set(m.no, { q: N.dokonlar.get(m.no)?.q, j: m.j }); dokJihYangila(m.no); },
  c: chatKeldi, xabl: m => suhbatlarKeldi(m.L), xab: suhbatKeldi, dost(m) { const e = new Set(N.dost.filter(d => d.ok).map(d => d.p)); N.dost = m.L; dostYangi(); for (const d of N.dost) if (d.ok !== e.has(d.p)) yangila(d.p); }, sorov(m) { toast(`${m.n} do‘st bo‘lmoqchi. Telefon, Do‘stlar bo‘limida javob bering`); sound(620, .12, 'sine', .08, 880); },
  taklif(m) { N.taklif.set(m.no, { p: m.p, n: m.n, t: Date.now() + 72e5 }); jih.delete(m.no); jihYangila(m.no); toast(`${m.n} sizni uyiga taklif qildi`); sound(620, .12, 'sine', .08, 880); dostYangi(); }, royxat: m => royxatKeldi(m.L), top: reytingKeldi,
  sig(m) { const o = odamlar.get(m.no); if (o) gudokQisqa(.3, max(.05, .42 * (1 - min(1, hypot(o.x - P.x, o.z - P.z) / 95)) ** 1.4)); },
  qayer(m) { G.nav = { x: m.x, z: m.z, name: m.n }; close(); hud(); toast(`${m.n} tomon yo‘l ko‘rsatildi`); },
  bir(m) { const o = odamlar.get(m.no); if (!o) return yubor({ t: 'tush' }); mode.yol = o.p; yolNo = m.no; P.otir = null; P.v = 0; G.people.hide(0); G.camP = .24; G.camY = o.h; G.camFree = 0; G.birinchi = true; sound(110, .3, 'sawtooth', .06, 180); hud(); }, tushdi() { if (mode.yol) tushdim(); },
  er(m) { toast(m.x); }, yoq(m) { const e = $('pre'); if (e && ochiq()) e.textContent = m.x; else toast(m.x); }, elon(m) { open('Shahar e’loni', `<p>${esc(m.x)}</p>`); }, mute(m) { N.me.mute = m.mute; },
  jazo(m) { N.me.mute = m.mute; const d = Math.round((m.mute - soat()) / 6e4), v = d > 1440 ? Math.round(d / 1440) + ' kunga' : d >= 60 ? Math.round(d / 60) + ' soatga' : d + ' daqiqaga'; open(d > 0 ? 'Chat yopildi' : 'Ogohlantirish', `<p>${m.danger ? 'Xabaringizda tahdid yoki firibgarlik belgisi bor. U yuborilmadi va shahar egasiga jo‘natildi.' : 'Chatda haqoratli so‘z yozmang.'}</p><p>${d > 0 ? `Matnli va ovozli chat siz uchun ${v} yopildi.` : 'Keyingi safar chat 10 daqiqaga yopiladi.'}</p>`); },
  egasi() { N.me.egasi = N.me.own = true; toast('Siz shahar asoschisisiz!'); tugma.kabinet(); }, adm: kabinetKeldi,
};
/** Hovli yoki do'kon egasi o'zgardi: xaritadagi va ko'chadagi ko'rinishi yangilanadi */
function egalar(dok, hov, hammasi) {
  const D = N.dokonlar, H = N.hovlilar, d = new Set, h = new Set; if (hammasi) { const a = new Set(dok.map(r => r[0])), b = new Set(hov.map(r => r[0])); for (const no of D.keys()) if (!a.has(no)) { D.delete(no); d.add(no); } for (const no of H.keys()) if (!b.has(no)) { H.delete(no); h.add(no); } }
  const teng = (a, b) => a && JSON.stringify(a) === JSON.stringify(b), bitta = (M, T, no, p) => { for (const [k, e] of M) if (e.pid === p && k !== no) { M.delete(k); T.add(k); } };
  for (const [no, n, pid, k] of dok) { const e = { n, pid, ...k }; if (!teng(D.get(no), e)) { D.set(no, e); d.add(no); } } for (const [no, n, pid, k] of hov) { const e = { n, pid, ...k }; if (!teng(H.get(no), e)) { if (H.get(no)?.kir !== e.kir) jih.delete(no); H.set(no, e); h.add(no); } bitta(H, h, no, pid); }
  for (const no of d) if (!dokonim(S, no)) { const h = dokonHoli(no), k = JSON.stringify(h); if (dK.get(no) !== k) { dK.set(no, k); G.muhit.dokonQoy(no, h); } dokJihYangila(no); } for (const no of h) if (no !== S.uy.no) hovliYangila(no);
}
/** Do'stlik o'zgarsa, uning hovlisiga ruxsat ham o'zgarishi mumkin */
const yangila = p => { for (const [no, e] of N.hovlilar) if (e.pid === p) { jih.delete(no); jihYangila(no); } };
$('nform').onsubmit = e => { e.preventDefault(); const n = $('nm').value.trim(); if (n.length < 3) { $('ne').textContent = 'Kamida 3 ta belgi yozing'; return; } $('ne').textContent = ''; $('nb').disabled = true; if (!yubor({ t: 'ism', n })) { $('ne').textContent = 'Aloqa uzildi, qayta ulanyapmiz'; $('nb').disabled = false; } };

// ---------- joylashuvni yuborish ----------
let oxJoy = '', oxCp = '', joyT = 0, oxV = 0, oxM = -1; const J = new DataView(new ArrayBuffer(16)), CP = new DataView(new ArrayBuffer(11)), bur = r => Math.round(((r % (2 * PI)) + 2 * PI) % (2 * PI) / (2 * PI) * 65535);
const oxQ = [0, 0]; // oxirgi yuborilgan joy: avtobus yoki safardan keyin darrov xabar beriladi
function joyYubor(dt) {
  joyT -= dt; if (mode.yol || !N.ok) return; const c = mode.in, q = c ? car : P, o = P.otir, m = c ? 1 : o ? o.yot ? 7 : o.yer ? 5 : 4 : P.pose === 1 ? 3 : 0, r = c ? car.h : P.r, v = c ? car.v : P.v, y = c ? car.y : o ? o.y : P.y, k = `${m}|${q.x.toFixed(2)}|${q.z.toFixed(2)}|${y.toFixed(1)}|${wrap(r).toFixed(2)}|${v.toFixed(1)}|${sahnam()}`;
  if (k !== oxJoy) { const yaqin = odamlar.size, or = yaqin ? c ? .2 : .25 : 1.2, uz = hypot(q.x - oxQ[0], q.z - oxQ[1]) > 40, tez = uz || m !== oxM || abs(v) > .2 !== abs(oxV) > .2; if (joyT <= 0 || tez && joyT < or - .09) { J.setUint8(0, 2); J.setUint8(1, m | sahnam() << 4); J.setInt32(2, Math.round(q.x * 100)); J.setInt32(6, Math.round(q.z * 100)); J.setInt16(10, Math.round(y * 50)); J.setUint16(12, bur(r)); J.setInt16(14, Math.round(v * 100)); if (yuborB(J.buffer)) { oxJoy = k; joyT = or; oxV = v; oxM = m; oxQ[0] = q.x; oxQ[1] = q.z; } } }
  if (!c && abs(car.v) < .1) { const k2 = `${car.x.toFixed(1)}|${car.z.toFixed(1)}|${wrap(car.h).toFixed(1)}`; if (k2 !== oxCp) { CP.setUint8(0, 3); CP.setInt32(1, Math.round(car.x * 100)); CP.setInt32(5, Math.round(car.z * 100)); CP.setUint16(9, bur(car.h)); if (yuborB(CP.buffer)) oxCp = k2; } } else if (c) oxCp = '';
}

// ---------- birovning mashinasida ----------
let yolNo = 0; const hayd = () => mode.yol ? odamlar.get(yolNo) || null : null;
function tushdim() { const o = hayd(); mode.yol = null; G.birinchi = true; G.camP = .3; if (o) { const c = CARS[o.car], p = chiqish(o.x, o.z, o.h, c.W, c.L); kochir(p.x, p.z, o.h, o.y + .3); } hud(); }

const jih = new Map, dj = new Map, dK = new Map; // jih: hovli raqami -> { j, yoq } | { kut }; dj: do'kon raqami -> { q: qaysi holati, j, kut }; dK: do'konning oxirgi chizilgan ko'rinishi
export const net = Object.assign(N, {
  amal(a) { if (a.t !== 'holat' && YEM.has(a.t)) holat(); const r = amal(S, a, { ...ctx(), lim, hozir: soat() }); if (!r.er) qosh(a); return r; },
  hours: () => shaharSoati(soat()), mashinalar, haydovchi: hayd, odam, chatYop, yashir() { },
  tush() { const o = hayd(); if (!o) { mode.yol = null; return; } if (abs(o.v) > 4) return toast('Mashina to‘xtasin'); yubor({ t: 'tush' }); tushdim(); },
  yaqinMashina() { if (!N.ok || mode.sahna) return null; let b = null, bd = 5.5; for (const o of odamlar.values()) { if (!o.kor || o.m !== 1 || abs(o.v) > 4 || abs(o.y - P.y) > 1.5) continue; const d = hypot(o.x - P.x, o.z - P.z); if (d < bd) { bd = d; b = o; } } return b; },
  /** Joylashuvni navbat kutmay yuboradi: server masofani tekshiradigan so'rovdan oldin */
  joyHozir() { joyT = 0; joyYubor(0); }, birga() { const o = net.yaqinMashina(); if (!o) return; net.joyHozir(); yubor({ t: 'bir', p: o.p }); }, yolovchi() { const o = hayd(); if (!o) return tushdim(); P.x = o.x; P.z = o.z; P.y = o.y; P.r = o.h; P.v = 0; G.people.hide(0); },
  /** Boshqa o'yinchi hovlisi eshigi menga ochiqmi */
  kirsaBoladi: (no, e) => !e.kir || e.kir === 1 && dostmi(e.pid) || (N.taklif.get(no)?.t || 0) > Date.now(),
  jihozlar(no) { const j = jih.get(no); if (j) return j.kut && performance.now() - j.kut > 6000 ? (jih.delete(no), null) : j.j || null; if (N.ok && yubor({ t: 'jih', no })) jih.set(no, { kut: performance.now() }); return null; },
  /** Boshqa o'yinchi do'koni menga ochiqmi */
  dokKirsa: e => !e.r || e.r === 1 && dostmi(e.pid),
  /** Boshqa o'yinchi do'konidagi jihozlar. q o'zgarsa qayta so'raladi, kelguncha eskisi turadi */
  dokJih(no) { const q = N.dokonlar.get(no)?.q; if (!q) return []; const o = dj.get(no); if (o?.q === q && (!o.kut || performance.now() - o.kut < 6000)) return o.j; if (N.ok && yubor({ t: 'jih', no, d: 1 })) dj.set(no, { q, kut: performance.now(), j: o?.j }); return o?.j; },
  nuqtalar: () => yonidagilar(koringanlar()), dots: () => koringanlar(), odamlar(L) { if (mode.sahna) return; for (const o of odamlar.values()) if (o.kor && o.m !== 6) L.push([o.x, o.y, o.z, o.m === 1 && abs(o.v) < 9 ? 1 : 0]); },
  dokonOl(no, tur) { jonat(); if (!yubor({ t: 'dok', no, tur })) toast('Aloqa yo‘q, birozdan keyin urinib ko‘ring'); }, photo(k, d) { yubor({ t: 'rasm', k, d }); },
  tick(dt) { if (!N.on || !kirgan) return; soT -= dt; if ((navT -= dt) <= 0 && yub < oxirgi()) { navT = .1; jonat(); } if ((holT -= dt) < 0) holat(); if ((pingT -= dt) < 0) { pingT = 25; pingV = performance.now(); yubor({ t: 'ping' }); } joyYubor(dt); odamYur(dt); },
  chiz(dt) { if (!kirgan) return; odamChiz(dt); ovozQadam(dt); }, holat(z) { holat(z); }, async save() { if (!kirgan) return; holat(); jonat(); await new Promise(r => setTimeout(r, 60)); },
  /** Google'dan qaytish: bir martalik kod bilan (Android ilova window.kirish orqali chaqiradi) */
  back(k) { if (!K_RE.test(k)) return; const v = ls.get(VER); if (!v) return xat('Qayta urinib ko‘ring.'); xat('Kiryapmiz…'); holatT(true); if (kirgan) { holat(); jonat(); } ulan({ t: 'kod', k, v, token: ls.get(TOK) || undefined }); },
  boshSahifa() { const b = $('onl'), k = /^#k=([\w.-]{20,900})$/.exec(location.hash)?.[1]; if (!SERVER) { b.hidden = true; return; } b.disabled = false; b.onclick = () => { tovushOch(); xat('Shaharga ulanyapmiz…'); holatT(true); urin = 0; ulan(); }; if (k) { history.replaceState(null, '', location.pathname); net.back(k); } else if (once(() => sessionStorage.getItem('davom'))) { sessionStorage.removeItem('davom'); b.click(); } },
  chiq() { toxta = true; holat(); jonat(); }, sanoq: () => ({ sorov: N.dost.filter(d => !d.ok && !d.men).length + [...N.taklif.values()].filter(v => v.t > Date.now()).length, xabar: N.xab }),
  hisobYozuv: () => `<p><b>${esc(N.me.name)}</b>${N.me.egasi ? ', shahar asoschisi' : ''}. ${N.me.google ? 'Hisobingiz Google’ga ulangan: boshqa telefonda ham shu joydan davom etasiz.' : N.gbor ? 'Mehmon hisobi. Google’ga ulasangiz, boshqa telefonda ham shu joydan davom etasiz.' : 'Mehmon hisobi: shu telefonda ochiladi, yutuqlaringiz serverda saqlanadi.'}</p>` + (N.me.google ? `<p>${bt('kAlmash', 'Boshqa hisobga o‘tish', '', 0, 1, 'alt')}</p>` : N.gbor ? `<p>${bt('kGoogle', 'Google’ga ulash')}</p>` : ''),
  hisobSoz: tanlov => tanlov('yo', 'Mashinamga kim o‘tiradi', 0, ['Hamma', 'Do‘stlar', 'Hech kim']) + `<h3>Hisob</h3><div class="btns">${bt('kChiq', 'Hisobdan chiqish', '', 0, 1, 'alt')}${N.me.egasi ? '' : bt('egakod', 'Asoschi kodi', '', 0, 1, 'alt')}</div>`,
});
Object.assign(tugma, {
  kGoogle: googlega, kMehmon: mehmon, kTanla: i => { xat('Kiryapmiz…'); if ($('panel').hidden === false) close(); ulan({ t: 'tanla', k: tanlovK, i: +i }); }, kAlmash() { holat(); jonat(); yubor({ t: 'almash' }) || toast('Aloqa yo‘q'); }, qayta() { close(); urin = 0; ulan(); },
  kChiq() { if (N.me.google) return tugma.kChiqHa(); open('Hisobdan chiqish', `<p>Bu mehmon hisobi. Shu telefonda keyin ham «Mehmon bo‘lib kirish» orqali qaytasiz. Ilova o‘chirilsa, mehmon hisobi topilmaydi: avval Google’ga ulab qo‘ygan ma’qul.</p><div class="btns">${bt('kChiqHa', 'Chiqish')}${bt('sozlama', 'Orqaga', '', 0, 1, 'alt')}</div>`); },
  async kChiqHa() { await net.save(); toxta = true; setTimeout(() => { ls.del(TOK); location.reload(); }, 300); },
});
// taklif qilingan hovliga yo'l
tugma.oHovli = no => { const h = HOVLILAR[+no], t = N.taklif.get(+no); if (!h) return; if (mode.trip) return toast('Avval shaharga qayting'); G.nav = { x: h.gx, z: h.gz, name: `${t?.n ? t.n + ' hovlisi' : +no + 1 + '-hovli'}` }; close(); hud(); toast(`Yo‘l ko‘rsatildi: ${G.nav.name}`); };
void row; void daraja; void RULLAR; void wrap;
