'use strict';
/* Yagona kirish: birinchi ishga tushirish, login, vaqtinchalik parolni almashtirish. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const EYE = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/></svg>';
const MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 6 35h7l7-17 7 17h7z" fill="#fff"/><circle cx="20" cy="30" r="4" fill="#D5B66A"/></svg>';
const TRY = 'antinova-urinish', DEMO = { login: 'malika.karimova', pass: 'Namuna2026' };
let db = loadDb();
const pw = (id, ac) => `<span class="pw"><input id="${id}" type="password" autocomplete="${ac}"><button type="button" class="icon" data-eye aria-label="Parolni ko‘rsatish" aria-pressed="false">${EYE}</button></span>`;
const shell = form => { $('#app').innerHTML = `<div class="login"><aside><svg class="art" viewBox="0 0 400 400" aria-hidden="true"><path d="M200 20 40 380h84l76-184 76 184h84z" fill="#1A3D4A"/><circle cx="200" cy="330" r="42" fill="#D5B66A"/></svg>${window.Capacitor || matchMedia('(display-mode: standalone)').matches ? '<div class="logo">' + MARK + '<span>ANTINOVA</span></div>' : '<a class="logo" href="index.html" aria-label="ANTINOVA saytiga qaytish">' + MARK + '<span>ANTINOVA</span></a>'}<div><h2>A new era of medical education</h2><p style="margin-top:14px">Antenatal parvarish kursi. 5 bob, 25 dars.</p></div></aside><main>${form}</main></div>`; };
const err = t => { const e = $('.err'); e.textContent = t; e.hidden = false; e.scrollIntoView({ block: 'nearest' }); };
const RULES = '<ul class="rules"><li>Kamida 8 belgi</li><li>Harf va raqam bor</li></ul>';
const rules = () => $('#n1').oninput = e => { const v = e.target.value; [v.length >= 8, /\p{L}/u.test(v) && /\d/.test(v)].forEach((y, i) => $$('.rules li')[i].className = y ? 'y' : ''); };
const go = role => location.replace(role === 'admin' ? 'admin/index.html' : 'student/index.html');

function vSetup() {
  shell(`<form novalidate><div><h1>Ilovani sozlash</h1><p class="mut" style="margin-top:6px">Birinchi ishga tushirish. Administrator hisobini yarating.</p></div><label class="f" for="al">Administrator logini<input id="al" value="admin" autocomplete="username" autocapitalize="none" spellcheck="false"></label><div class="f"><label for="n1">Parol</label>${pw('n1', 'new-password')}</div>${RULES}<div class="f"><label for="n2">Parolni takrorlang</label>${pw('n2', 'new-password')}</div>
  <fieldset style="margin:0"><legend class="sm">Boshlang‘ich ma’lumot</legend><label><input type="radio" name="base" value="toza" checked><span>Toza baza<br><span class="mut sm">Kurs tuzilmasi tayyor, talabalar yo‘q</span></span></label><label><input type="radio" name="base" value="namuna"><span>Namuna bilan<br><span class="mut sm">Sinab ko‘rish uchun 48 ta uydirma talaba</span></span></label></fieldset><p class="err" role="alert" hidden></p><button class="btn pri">Boshlash</button></form>`);
  rules();
  $('form').onsubmit = e => { e.preventDefault(); const l = $('#al').value.trim().toLowerCase(), p = $('#n1').value;
    if (!/^[a-z0-9._-]{3,40}$/.test(l)) return err('Login kamida 3 belgi: lotin harfi, raqam, nuqta yoki chiziqcha.'); if (!goodPass(p)) return err('Parol yuqoridagi shartlarga mos emas.'); if (p !== $('#n2').value) return err('Parollar bir xil emas.');
    const demo = $('[name=base]:checked').value === 'namuna'; db = demo ? seed() : blank(); db.admin = { login: l }; setPass('admin', p);
    if (demo) { const s = db.students.find(x => x.login === DEMO.login); if (s.login === l) return err('Bu login namunada band.'); Object.assign(s, { fresh: true, blocked: false, expires: Date.now() + 150 * DAY }); setPass(s.id, DEMO.pass); }
    if (!saveDb()) return err('Qurilma xotirasiga yozib bo‘lmadi. Joy bo‘shatib, qayta urining.'); setSession({ role: 'admin' }); go('admin'); };
}
let clock;
function vLogin() {
  const demo = db.demo && db.students.some(s => s.login === DEMO.login && s.fresh);
  shell(`<form novalidate><div><h1>Tizimga kirish</h1><p class="mut" style="margin-top:6px">Login va parolni administrator beradi.</p></div><label class="f" for="lg">Login<input id="lg" autocomplete="username" autocapitalize="none" spellcheck="false"></label><div class="f"><label for="lp">Parol</label>${pw('lp', 'current-password')}</div><p class="err" role="alert" hidden></p><button class="btn pri" id="go">Kirish</button><button type="button" class="link" id="fg">Parolni unutdim</button>${demo ? `<p class="note">Namunaviy talaba: <b>${DEMO.login}</b>, parol <b>${DEMO.pass}</b></p>` : ''}</form>`);
  let t; try { t = JSON.parse(localStorage.getItem(TRY)); } catch { } t ||= { n: 0, until: 0 };
  const keep = () => localStorage.setItem(TRY, JSON.stringify(t));
  const wait = () => { clearInterval(clock); const tick = () => { const b = $('#go'), s = Math.ceil((t.until - Date.now()) / 1000); if (!b) return clearInterval(clock); if (s <= 0) { clearInterval(clock); b.disabled = false; $('.err').hidden = true; } else { b.disabled = true; err(`Juda ko‘p urinish. ${s} soniyadan keyin qayta kiriting.`); } }; clock = setInterval(tick, 500); tick(); };
  if (t.until > Date.now()) wait();
  $('#fg').onclick = () => { $('#dlg').innerHTML = `<div class="dh"><h2 id="dt">Parolni tiklash</h2></div><div class="db"><p>Talaba parolini administrator tiklaydi va yangi vaqtinchalik parol beradi. Administrator parolini hozircha tiklab bo‘lmaydi, uni ishonchli joyda saqlang.</p><form method="dialog" style="margin-top:16px"><button class="btn pri">Tushunarli</button></form></div>`; $('#dlg').showModal(); };
  $('main form').onsubmit = e => { e.preventDefault(); if (t.until > Date.now()) return; db = loadDb(); const l = $('#lg').value.trim().toLowerCase(), p = $('#lp').value; if (!l || !p) return err('Login va parolni kiriting.');
    const adm = l === db.admin.login, s = db.students.find(x => x.login === l), id = adm ? 'admin' : s?.id;
    if (!id || !checkPass(id, p)) { t.n++; if (t.n >= 5) { t = { n: 0, until: Date.now() + 30e3 }; keep(); return wait(); } keep(); return err(`Login yoki parol noto‘g‘ri. Yana ${5 - t.n} ta urinish qoldi.`); }
    localStorage.removeItem(TRY); if (adm) { setSession({ role: 'admin' }); return go('admin'); }
    if (s.blocked) return err('Hisobingiz bloklangan. Administratorga murojaat qiling.'); if (s.expires < Date.now()) return err('Kursga kirish muddati tugagan. Administratorga murojaat qiling.'); if (!s.course) return err('Sizga hali kurs ochilmagan. Administratorga murojaat qiling.');
    s.fresh ? vChange(s.id) : enter(s.id); };
}
function enter(id) { db.students.find(s => s.id === id).seen = Date.now(); saveDb(); setSession({ role: 'student', id }); go('student'); }
function vChange(id) {
  shell(`<form novalidate><div><h1>Yangi parol o‘rnating</h1><p class="mut" style="margin-top:6px">Birinchi kirish. Vaqtinchalik parolni almashtirmasdan davom etib bo‘lmaydi.</p></div><div class="f"><label for="n1">Yangi parol</label>${pw('n1', 'new-password')}</div>${RULES}<div class="f"><label for="n2">Yangi parolni takrorlang</label>${pw('n2', 'new-password')}</div><p class="err" role="alert" hidden></p><button class="btn pri">Saqlash va davom etish</button></form>`);
  rules(); $('#n1').focus();
  $('form').onsubmit = e => { e.preventDefault(); const p = $('#n1').value; if (!goodPass(p)) return err('Parol yuqoridagi shartlarga mos emas.'); if (checkPass(id, p)) return err('Yangi parol vaqtinchalik paroldan farq qilsin.'); if (p !== $('#n2').value) return err('Parollar bir xil emas.'); setPass(id, p); db.students.find(s => s.id === id).fresh = false; enter(id); };
}
document.addEventListener('click', e => { const b = e.target.closest('[data-eye]'); if (!b) return; const i = b.previousElementSibling, on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Parolni yashirish' : 'Parolni ko‘rsatish'); });
if (!window.Capacitor && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
const ses = session();
if (!db) vSetup(); else if (ses) go(ses.role); else vLogin();
