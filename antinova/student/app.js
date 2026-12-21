'use strict';
/* ANTINOVA talaba tomoni, prototip. Ma'lumotlar namunaviy va shu brauzerda saqlanadi.
   DIQQAT: 90% tekshiruvi bu yerda brauzerda ishlaydi. Haqiqiy tizimda ko'rilgan
   oraliqlar serverga yuboriladi va darsni faqat server tugallangan deb belgilaydi. */
const DAY = 864e5, KEY = 'antinova-talaba-v1', NEED = 90, PASS = 70, TRIES = 3, LIMIT = 300;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const p2 = n => String(n).padStart(2, '0'), mmss = s => `${p2(s / 60 | 0)}:${p2(Math.floor(s % 60))}`;
const ago = t => { const m = (Date.now() - t) / 6e4; return m < 1 ? 'Hozir' : m < 60 ? `${m | 0} daqiqa oldin` : m < 1440 ? `${m / 60 | 0} soat oldin` : `${m / 1440 | 0} kun oldin`; };
const date = t => { const d = new Date(t); return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`; };
const CH = [['I bob', 9], ['II bob', 6], ['III bob', 4], ['IV bob', 3], ['V bob', 3]].map(([name, n]) => ({ name, n }));
{ let k = 1; for (const c of CH) { c.ids = Array.from({ length: c.n }, () => k++); } }
const ALL = CH.flatMap(c => c.ids), ME = { first: 'Malika', last: 'Karimova', login: 'malika.karimova', group: 'AP-01', course: 'Antenatal parvarish' };
const TEMP = 'Namuna2026'; let pass = TEMP;
const lname = n => `${n}-dars mavzusi`, chOf = n => CH.find(c => c.ids.includes(n));
/* Savollar tibbiy emas: mazmun to'qilmasligi uchun platforma qoidalari haqida. */
const QS = [
  ['Keyingi dars ochilishi uchun videoning kamida necha foizi ko‘rilishi kerak?', ['50%', '75%', '90%', '100%'], 2, 'Video kamida 90% ko‘rilishi shart.'],
  ['PDF kitobni o‘qimasangiz nima bo‘ladi?', ['Keyingi dars yopiq qoladi', 'Hech narsa bloklanmaydi', 'Test ochilmaydi', 'Ball kamayadi'], 1, 'Kitob va slaydlar ixtiyoriy.'],
  ['Videoning bir joyini ikki marta ko‘rsangiz, foiz qanday hisoblanadi?', ['Ikki marta qo‘shiladi', 'Bir marta hisoblanadi', 'Foiz kamayadi', 'Dars qayta boshlanadi'], 1, 'Takror ko‘rilgan oraliq qayta qo‘shilmaydi.'],
  ['Test reytingiga qaysi urinish kiradi?', ['Birinchi', 'Eng yaxshi', 'Oxirgi', 'Hammasining yig‘indisi'], 0, 'Faqat birinchi urinish hisobga olinadi.'],
  ['Parolni unutsangiz, kim tiklab beradi?', ['Guruhdosh', 'Administrator', 'Istalgan talaba', 'Hech kim'], 1, 'Yangi vaqtinchalik parolni administrator beradi.']];
const BOARD = { test: { me: 6, v: '78.4', top: [['Sevara I.', '87.8'], ['Mohira K.', '85.3'], ['Mohira Y.', '79.9']] }, act: { me: 4, v: '300', top: [['Mohira Y.', '415'], ['Kamola A.', '345'], ['Nigora H.', '340']] } };
const NEWS = [['II bob darslari ochildi', 'II bobning barcha videolari yuklandi. Oldingi darslarni tugatganlar davom ettirishi mumkin.', 2], ['Shanba kuni savol-javob', 'AP-01 guruhi uchun onlayn savol-javob soat 15:00 da boshlanadi.', 5]];

function seed() {
  const s = { in: false, changed: false, done: {}, seen: { 9: '1'.repeat(14) }, pos: { 9: 14 }, tests: {}, page: {}, log: [] }, now = Date.now();
  [80, 100, 80, 60, 100, 80, 60, 80].forEach((v, i) => { const n = i + 1, at = now - (9 - n) * 2.3 * DAY; s.done[n] = at; s.tests[n] = [{ v, at: at + 9e5 }]; if (v < PASS) s.tests[n].push({ v: 100, at: at + 18e5 }); });
  return s;
}
let st; try { st = JSON.parse(localStorage.getItem(KEY)); } catch { } if (!st) st = seed();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { } };
const open = n => n === 1 || !!st.done[n - 1] || !!st.done[n];
const next = () => ALL.find(n => !st.done[n]) || null;
const DUR = 40; // namunaviy video uzunligi, soniya
const seenPct = n => st.done[n] ? Math.max(NEED, cnt(n)) : cnt(n);
const cnt = n => Math.min(100, Math.floor((st.seen[n] || '').split('1').length - 1) / DUR * 100);
const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 6 35h7l7-17 7 17h7z" fill="#fff"/><circle cx="20" cy="30" r="4" fill="#D5B66A"/></svg>';
let tt; const toast = t => { $('#toast').innerHTML = `<div>${h(t)}</div>`; clearTimeout(tt); tt = setTimeout(() => $('#toast').innerHTML = '', 4000); };

/* ---------- Kirish ---------- */
let bad = 0, until = 0, lockT;
const pw = (id, name, ac) => `<span class="pw"><input id="${id}" name="${name}" type="password" autocomplete="${ac}"><button type="button" class="icon" data-a="eye" aria-label="Parolni ko‘rsatish" aria-pressed="false">${ic('eye')}</button></span>`;
const shell = form => `<div class="login"><aside><svg class="art" viewBox="0 0 400 400" aria-hidden="true"><path d="M200 20 40 380h84l76-184 76 184h84z" fill="#1A3D4A"/><circle cx="200" cy="330" r="42" fill="#D5B66A"/></svg><div class="logo">${MARK}<span>ANTINOVA</span></div><div><h2>A new era of medical education</h2><p style="margin-top:14px">Antenatal parvarish kursi. 5 bob, 25 dars.</p></div></aside><main>${form}</main></div>`;
function vLogin() {
  $('#app').innerHTML = shell(`<form id="lf" novalidate><div><h1 tabindex="-1">Tizimga kirish</h1><p class="mut" style="margin-top:6px">Login va parolni administrator beradi.</p></div><label class="f" for="lg">Login<input id="lg" name="login" autocomplete="username" autocapitalize="none" spellcheck="false"></label><div class="f"><label for="lp">Parol</label>${pw('lp', 'pass', 'current-password')}</div><p class="err" role="alert" hidden></p><button class="btn pri" id="go">Kirish</button><button type="button" class="link" data-a="forgot">Parolni unutdim</button><p class="note">Prototip hisobi: <b>${ME.login}</b>, parol <b>${pass === TEMP ? TEMP : 'siz o‘rnatgan parol'}</b>. <button type="button" class="link" data-a="fill">To‘ldirish</button></p></form>`);
  $('#lf').onsubmit = e => { e.preventDefault(); if (Date.now() < until) return; const l = $('#lg').value.trim().toLowerCase(), p = $('#lp').value;
    if (!l || !p) return err('Login va parolni kiriting.');
    if (l !== ME.login || p !== pass) { bad++; if (bad >= 5) return lock(); return err(`Login yoki parol noto‘g‘ri. Yana ${5 - bad} ta urinish qoldi.`); }
    bad = 0; if (!st.changed) return vChange(); st.in = true; save(); location.hash = 'bosh'; route(); };
}
const err = t => { const e = $('.err'); e.textContent = t; e.hidden = false; };
function lock() { until = Date.now() + 30e3; const tick = () => { const b = $('#go'), s = Math.ceil((until - Date.now()) / 1000); if (!b) return clearInterval(lockT); if (s <= 0) { clearInterval(lockT); bad = 0; b.disabled = false; $('.err').hidden = true; } else { b.disabled = true; err(`Juda ko‘p urinish. ${s} soniyadan keyin qayta kiriting.`); } }; clearInterval(lockT); lockT = setInterval(tick, 500); tick(); }
function vChange() {
  $('#app').innerHTML = shell(`<form id="cf" novalidate><div><h1 tabindex="-1">Yangi parol o‘rnating</h1><p class="mut" style="margin-top:6px">Birinchi kirish. Vaqtinchalik parolni almashtirmasdan davom etib bo‘lmaydi.</p></div><input type="hidden" autocomplete="username" value="${ME.login}"><div class="f"><label for="n1">Yangi parol</label>${pw('n1', 'a', 'new-password')}</div><ul class="rules"><li>Kamida 8 belgi</li><li>Harf va raqam bor</li><li>Vaqtinchalik paroldan farq qiladi</li></ul><div class="f"><label for="n2">Yangi parolni takrorlang</label>${pw('n2', 'b', 'new-password')}</div><p class="err" role="alert" hidden></p><button class="btn pri">Saqlash va davom etish</button></form>`);
  const ok = v => [v.length >= 8, /\p{L}/u.test(v) && /\d/.test(v), !!v && v !== TEMP]; $('h1').focus();
  $('#n1').oninput = e => ok(e.target.value).forEach((y, i) => $$('.rules li')[i].className = y ? 'y' : '');
  $('#cf').onsubmit = e => { e.preventDefault(); const v = $('#n1').value; if (ok(v).includes(false)) return err('Parol yuqoridagi shartlarga mos emas.'); if (v !== $('#n2').value) return err('Parollar bir xil emas.'); pass = v; st.changed = st.in = true; save(); location.hash = 'bosh'; route(); toast('Parol o‘zgartirildi'); };
}

/* ---------- Umumiy qobiq ---------- */
const frame = (cur, body) => `<header class="top"><div><a class="logo" href="#bosh" aria-label="ANTINOVA bosh sahifa">${MARK}<span>ANTINOVA</span></a><nav aria-label="Asosiy menyu"><a href="#bosh"${cur === 'bosh' ? ' aria-current="page"' : ''}>Bosh sahifa</a><a href="#dars-${next() || 25}"${cur === 'dars' ? ' aria-current="page"' : ''}>Darslar</a></nav><button type="button" class="me" data-a="me"><span class="av">${ME.first[0] + ME.last[0]}</span><span>${ME.first}</span></button></div></header><main class="page">${body}</main><footer>Prototip. Natija va reytinglar namunaviy, serverga ulanmagan. <button type="button" class="link sm" data-a="reset">Namunani boshidan boshlash</button></footer>`;
const lastT = () => Object.entries(st.tests).map(([n, a]) => [+n, a[0].v]).sort((a, b) => b[0] - a[0]);

/* ---------- Bosh sahifa ---------- */
function vHome() {
  const d = ALL.filter(n => st.done[n]).length, n = next(), pr = Math.round(d / 25 * 100), v = Math.round(ALL.reduce((s, x) => s + (st.done[x] ? 100 : cnt(x)), 0) / 25), T = lastT(), av = T.length ? Math.round(T.reduce((s, x) => s + x[1], 0) / T.length) : null;
  const acts = [...Object.entries(st.done).map(([k, at]) => [at, `${lname(k)} videosi tugatildi`]), ...Object.entries(st.tests).flatMap(([k, a]) => a.map((x, i) => [x.at, `${lname(k)} testi, ${i + 1}-urinish: ${x.v}%`]))].sort((a, b) => b[0] - a[0]).slice(0, 5);
  const board = (k, t, sub) => { const b = BOARD[k]; return `<section class="panel c4"><div class="hd"><h2>${t}</h2><span class="mut sm">Oxirgi 30 kun</span></div><p class="place">${b.me}-o‘rin</p><p class="mut sm" style="margin-bottom:8px">${sub}</p><div class="list">${b.top.map((x, i) => `<div><span class="rk t">${i + 1}</span>${x[0]}<b class="end num">${x[1]}</b></div>`).join('')}<div class="self"><span class="rk">${b.me}</span>Siz<b class="end num">${b.v}</b></div></div></section>`; };
  $('#app').innerHTML = frame('bosh', `<h1 tabindex="-1">Assalomu alaykum, ${ME.first}!</h1><p class="mut" style="margin-top:6px">${ME.course} kursi, ${ME.group} guruhi</p>
  <section class="next"><div>${n ? `<p>Keyingi dars, ${chOf(n).name}</p><h2>${lname(n)}</h2><div class="pb" style="--p:${cnt(n)}%"></div><p>${cnt(n) ? `Videoning ${Math.round(cnt(n))}% qismi ko‘rilgan. Qolgan joyidan davom etadi.` : 'Video hali boshlanmagan.'}</p><a class="btn gold" style="text-decoration:none" href="#dars-${n}">${ic('play')}${cnt(n) ? 'Davom ettirish' : 'Darsni boshlash'}</a>` : `<h2>Barcha darslar tugadi</h2><p>Sertifikat shartlari bajarilgach, uni administrator tasdiqlaydi.</p>`}</div><div class="all"><p>Kurs bo‘yicha umumiy progress</p><span class="big">${pr}%</span><div class="pb" style="--p:${pr}%"></div><dl><div><dt>Tugatilgan</dt><dd>${d} dars</dd></div><div><dt>Qolgan</dt><dd>${25 - d} dars</dd></div><div><dt>Video</dt><dd>${v}%</dd></div></dl></div></section>
  <div class="grid"><section class="panel c12"><div class="hd"><h2>Kurs yo‘li</h2><span class="mut sm">Darsni ochish uchun raqamini bosing</span></div><div class="path">${CH.map((c, i) => { const k = c.ids.filter(x => st.done[x]).length; return `<section style="--w:${[9, 6, 3, 5, 4][i]}"><h3>${c.name}</h3><div class="st">${c.ids.map(x => `<button type="button" class="${st.done[x] ? 'd' : x === n ? 'n' : ''}" data-a="go" data-n="${x}" aria-label="${lname(x)}, ${st.done[x] ? 'tugatilgan' : open(x) ? 'ochiq' : 'yopiq'}">${x}</button>`).join('')}</div><p class="mut sm">${k} / ${c.n} dars tugatilgan</p></section>`; }).join('')}</div></section>
  ${board('test', 'Test reytingi', 'Birinchi urinishlar bo‘yicha')}${board('act', 'Faollik reytingi', 'Tugatilgan ish bo‘yicha')}
  <section class="panel c4 w"><div class="hd"><h2>Test natijalari</h2><span class="mut sm">o‘rtacha <b>${av == null ? '–' : av + '%'}</b></span></div>${T.slice(0, 7).map(x => `<div class="tst"><span>${x[0]}-dars</span><i style="--p:${x[1]}%"></i><b class="num">${x[1]}%</b></div>`).join('') || '<p class="mut">Hali test topshirilmagan.</p>'}</section>
  <section class="panel c6"><div class="hd"><h2>So‘nggi faoliyat</h2></div><div class="list">${acts.map(a => `<div><span>${h(a[1])}</span><span class="end mut sm">${ago(a[0])}</span></div>`).join('')}</div></section>
  <section class="panel c6"><div class="hd"><h2>E’lonlar</h2></div><div class="list">${NEWS.map(x => `<div><span><b>${x[0]}</b><br><span class="mut sm">${x[1]}</span></span><span class="end mut sm">${x[2]} kun oldin</span></div>`).join('')}</div></section></div>`);
}

/* ---------- Dars sahifasi ---------- */
let stopVid = null, quiz = null;
function vLesson(n) {
  const c = chOf(n), i = c.ids.indexOf(n) + 1;
  $('#app').innerHTML = frame('dars', `<div class="les"><div class="stack"><div><p class="mut sm">${ME.course}, ${c.name}, ${i}-dars</p><h1 tabindex="-1">${lname(n)}</h1></div>
  <div id="player"><video id="v" src="namuna.mp4" preload="metadata" playsinline disablepictureinpicture controlslist="nodownload"></video><button type="button" id="bigplay" data-a="play" aria-label="Videoni boshlash">${ic('play')}</button>
  <div class="track"><canvas height="8" aria-hidden="true"></canvas><span class="m"></span><span class="hd"></span><input id="seek" type="range" min="0" max="${DUR}" step="1" value="0" aria-label="Video vaqti"></div>
  <div class="ctl"><button type="button" class="icon" id="pp" data-a="play" aria-label="Ijro">${ic('play')}</button><button type="button" class="icon" data-a="back" aria-label="10 soniya orqaga">${ic('back')}</button><span class="t num" id="tm">00:00 / ${mmss(DUR)}</span><span class="sp"></span><button type="button" class="icon" id="mu" data-a="mute" aria-label="Ovozni o‘chirish">${ic('vol')}</button><input id="vol" type="range" min="0" max="1" step=".05" value="1" aria-label="Ovoz balandligi"><button type="button" class="icon" data-a="full" aria-label="To‘liq ekran">${ic('full')}</button></div></div>
  <section class="panel gate" id="gate" aria-live="off"></section>
  <section class="panel"><div class="hd"><h2>O‘quv materiallari</h2><span class="tag">Ixtiyoriy</span></div><div class="mat">${[['s', 'Slayd', 'slide'], ['k', 'PDF kitob', 'file']].map(m => `<button type="button" data-a="read" data-n="${n}" data-k="${m[0]}">${ic(m[2])}<span><b>${m[1]}</b><span class="mut sm">${st.page[m[0] + n] ? st.page[m[0] + n] + '-sahifada to‘xtagansiz' : 'Hali ochilmagan'}</span></span></button>`).join('')}</div></section>
  <section class="panel" id="test"></section></div>
  <nav class="panel side" aria-label="Kurs darslari">${CH.map(k => `<details${k === c ? ' open' : ''}><summary><span>${k.name}</span><span class="mut sm num">${k.ids.filter(x => st.done[x]).length} / ${k.n}</span></summary>${k.ids.map(x => sideA(x, n)).join('')}</details>`).join('')}</nav></div>`);
  gate(n); drawTest(n); player(n);
}
const sideA = (x, n) => `<a href="#dars-${x}" id="sa-${x}" class="${st.done[x] ? 'dn' : open(x) ? '' : 'lk'}"${x === n ? ' aria-current="page"' : ''}>${ic(st.done[x] ? 'ok' : open(x) ? 'play' : 'lock')}${lname(x)}<small>${st.done[x] ? '' : open(x) ? Math.round(cnt(x)) + '%' : 'Yopiq'}</small></a>`;
function gate(n) {
  const p = Math.floor(seenPct(n)), d = st.done[n], g = $('#gate'); if (!g) return;
  g.innerHTML = `<div><span class="pc num">${p}%</span></div><div><b>${d ? 'Video tugatildi' : 'Video ko‘rilmoqda'}</b><p class="mut sm">${d ? (n < 25 ? `${n + 1}-dars ochildi.` : 'Bu kursning oxirgi darsi.') : `Keyingi dars ochilishi uchun yana ${Math.max(1, Math.ceil((NEED - p) / 100 * DUR))} soniya ko‘ring.`}</p><div class="bar"><div class="pb" style="--p:${p}%"></div></div></div>${n < 25 ? `<button type="button" class="btn pri" data-a="go" data-n="${n + 1}"${d ? '' : ' disabled'}>${d ? '' : ic('lock')}Keyingi dars</button>` : ''}`;
}
function player(n) {
  const v = $('#v'), sk = $('#seek'), cv = $('.track canvas'), s = Array.from({ length: DUR }, (_, i) => (st.seen[n] || '')[i] === '1'); let last = null, far = st.done[n] ? DUR : Math.max(0, s.lastIndexOf(true) + 1);
  const draw = () => { const w = cv.width = cv.clientWidth, x = cv.getContext('2d'), u = w / DUR; x.fillStyle = '#3B5F6D'; x.fillRect(0, 0, w, 8); x.fillStyle = '#269C8A'; s.forEach((y, i) => y && x.fillRect(i * u, 0, u + .6, 8)); const t = v.currentTime || 0; $('.track .hd').style.left = Math.min(100, t / DUR * 100) + '%'; sk.value = t; sk.setAttribute('aria-valuetext', mmss(t)); $('#tm').textContent = `${mmss(t)} / ${mmss(DUR)}`; };
  const keep = () => { st.seen[n] = s.map(y => y ? '1' : '0').join(''); st.pos[n] = v.currentTime; save(); };
  const ui = () => { const on = !v.paused; $('#bigplay').hidden = on; $('#pp').innerHTML = ic(on ? 'pause' : 'play'); $('#pp').setAttribute('aria-label', on ? 'Pauza' : 'Ijro'); };
  v.onloadedmetadata = () => { const p = st.pos[n] || 0; v.currentTime = p >= DUR - 1 ? 0 : p; draw(); };
  /* Faqat uzluksiz ijro hisoblanadi: ikki o'lchov orasi 1 soniyadan kichik bo'lsa va surish bo'lmasa.
     Bir soniya bir marta belgilanadi, takror ko'rish foizni oshirmaydi. */
  v.ontimeupdate = () => { const t = v.currentTime;
    if (!v.paused && !v.seeking && last != null && t > last && t - last < 1) { const k = Math.floor(last); if (Math.floor(t) > k || t >= DUR - .15) { if (k < DUR) s[k] = true; far = Math.max(far, t); keep(); if (!st.done[n] && cnt(n) >= NEED) finish(n); gate(n); const a = $('#sa-' + n + ' small'); if (a && !st.done[n]) a.textContent = Math.round(cnt(n)) + '%'; } }
    last = v.seeking ? null : t; draw(); };
  v.onseeking = () => { last = null; if (v.currentTime > far + .5) { v.currentTime = far; toast('Ko‘rilmagan qismga o‘tkazib bo‘lmaydi'); } };
  v.onseeked = draw; v.onratechange = () => { if (v.playbackRate !== 1) v.playbackRate = 1; };
  v.onplay = v.onpause = () => { ui(); if (v.paused) keep(); }; v.onended = () => { last = null; ui(); };
  v.onerror = () => toast('Video yuklanmadi. Sahifani yangilang.'); v.onclick = () => A.play();
  sk.oninput = () => { v.currentTime = +sk.value; };
  $('#vol').oninput = e => { v.volume = +e.target.value; v.muted = !v.volume; mute(); };
  const vis = () => { if (document.hidden && !v.paused) { v.pause(); toast('Sahifadan chiqqaningizda video to‘xtadi'); } };
  document.addEventListener('visibilitychange', vis); const ro = new ResizeObserver(draw); ro.observe(cv.parentElement);
  if (v.readyState >= 1) v.onloadedmetadata(); draw();
  stopVid = () => { v.pause(); keep(); document.removeEventListener('visibilitychange', vis); ro.disconnect(); v.ontimeupdate = v.onpause = v.onseeking = null; stopVid = null; };
}
function mute() { const v = $('#v'); $('#mu').innerHTML = ic(v.muted ? 'muted' : 'vol'); $('#mu').setAttribute('aria-label', v.muted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'); }
function finish(n) {
  st.done[n] = Date.now(); save(); toast(n < 25 ? `Video tugatildi. ${n + 1}-dars ochildi` : 'Video tugatildi');
  for (const x of [n, n + 1]) { const a = $('#sa-' + x); if (a) a.outerHTML = sideA(x, n); } const c = chOf(n), m = $('details[open] summary .num'); if (m && $('#sa-' + n).closest('details').contains(m)) m.textContent = `${c.ids.filter(x => st.done[x]).length} / ${c.n}`;
  if (!quiz) drawTest(n);
}

/* ---------- Test ---------- */
function drawTest(n, res) {
  const el = $('#test'), a = st.tests[n] || [], left = TRIES - a.length; clearInterval(quiz?.t); quiz = null;
  const start = left > 0 ? `<button type="button" class="btn ${st.done[n] ? 'pri' : ''}" data-a="quiz" data-n="${n}"${st.done[n] ? '' : ' disabled'}>${st.done[n] ? '' : ic('lock')}${a.length ? 'Qayta urinish' : 'Testni boshlash'}</button>` : '';
  el.innerHTML = `<div class="hd"><h2>Mavzu testi</h2>${a.length ? `<span class="tag ${Math.max(...a.map(x => x.v)) >= PASS ? 'ok' : 'bad'}">${Math.max(...a.map(x => x.v)) >= PASS ? 'O‘tgan' : 'O‘tmagan'}</span>` : ''}</div>` + (res ? `<p class="place">${res.v}%</p><p class="mut" style="margin:4px 0 18px">To‘g‘ri ${res.ok} ta, noto‘g‘ri ${QS.length - res.ok} ta, sarflangan vaqt ${mmss(res.sec)}. ${a.length === 1 ? 'Reytingga shu natija kiradi.' : 'Reytingga birinchi urinish kirgan, bu natija faqat mashq uchun.'}</p>${QS.map((q, i) => `<fieldset disabled><legend>${i + 1}. ${q[0]}</legend>${q[1].map((o, k) => k === q[2] || k === res.ans[i] ? `<label class="${k === q[2] ? 'yes' : 'no'}">${o}<em>${k === q[2] ? (k === res.ans[i] ? 'Sizning javobingiz, to‘g‘ri' : 'To‘g‘ri javob') : 'Sizning javobingiz'}</em></label>` : '').join('')}<p class="mut sm">${res.ans[i] == null ? 'Javob berilmagan. ' : ''}${q[3]}</p></fieldset>`).join('')}` : `<p class="mut">${st.done[n] ? `${QS.length} ta savol, ${LIMIT / 60} daqiqa. O‘tish balli ${PASS}%. ${left > 0 ? `${left} ta urinish qoldi.` : 'Urinishlar tugagan.'}` : 'Test video tugatilgach ochiladi.'}</p>${a.length ? `<p style="margin-top:8px">${a.map((x, i) => `${i + 1}-urinish: <b>${x.v}%</b>`).join(', ')}</p>` : ''}`) + `<div style="margin-top:16px">${start}</div>`;
}
function startQuiz(n) {
  $('#v').pause(); quiz = { n, at: Date.now() };
  $('#test').innerHTML = `<form id="qf"><div class="hd timer"><h2>Mavzu testi</h2><b class="num" id="left"></b></div>${QS.map((q, i) => `<fieldset><legend>${i + 1}. ${q[0]}</legend>${q[1].map((o, k) => `<label><input type="radio" name="q${i}" value="${k}">${o}</label>`).join('')}</fieldset>`).join('')}<p class="err" role="alert" hidden style="margin-bottom:14px"></p><button class="btn pri">Testni topshirish</button></form>`;
  const end = () => { const d = new FormData($('#qf')), ans = QS.map((_, i) => d.has('q' + i) ? +d.get('q' + i) : null), ok = ans.filter((x, i) => x === QS[i][2]).length, r = { ok, ans, v: Math.round(ok / QS.length * 100), sec: Math.min(LIMIT, (Date.now() - quiz.at) / 1000) }; (st.tests[n] ??= []).push({ v: r.v, at: Date.now() }); save(); drawTest(n, r); $('#test').scrollIntoView({ block: 'start' }); };
  let warned = false; $('#qf').onsubmit = e => { e.preventDefault(); const d = new FormData(e.target), miss = QS.filter((_, i) => !d.has('q' + i)).length; if (miss && !warned) { warned = true; return err(`${miss} ta savolga javob berilmagan. Shunday topshirish uchun tugmani yana bosing.`); } end(); };
  const tick = () => { const s = LIMIT - (Date.now() - quiz.at) / 1000; if (s <= 0) { toast('Vaqt tugadi, test topshirildi'); return end(); } $('#left').textContent = mmss(s) + ' qoldi'; };
  quiz.t = setInterval(tick, 500); tick(); $('#test').scrollIntoView({ block: 'start' });
}

/* ---------- Oynalar ---------- */
const dlg = $('#dlg'), box = (t, b) => { dlg.innerHTML = `<div class="dh"><h2 id="dt">${t}</h2><button type="button" class="icon" data-a="close" aria-label="Yopish">${ic('x')}</button></div><div class="db">${b}</div>`; if (!dlg.open) dlg.showModal(); };
let rd; function reader() { const { n, k, z } = rd, key = k + n, p = st.page[key] ||= 1, tot = 6, w = Math.min(k === 's' ? 560 : 340, innerWidth - 104), ht = w * (k === 's' ? 9 / 16 : 1.41); save();
  box(`${k === 's' ? 'Slayd' : 'PDF kitob'}: ${lname(n)}`, `<div class="sheet"><div style="width:${w * z}px;height:${ht * z}px;font-size:${16 * z}px"><b>${p}-sahifa</b><span class="mut">Namunaviy sahifa. Material shu yerda ko‘rinadi.</span></div></div><div class="row" style="justify-content:space-between;margin-top:14px"><span class="row"><button type="button" class="btn" data-a="pg" data-n="-1"${p < 2 ? ' disabled' : ''}>Oldingi</button><b class="num">${p} / ${tot}</b><button type="button" class="btn" data-a="pg" data-n="1"${p >= tot ? ' disabled' : ''}>Keyingi</button></span><span class="row"><button type="button" class="btn" data-a="zm" data-n="-.25" aria-label="Kichraytirish"${z <= .5 ? ' disabled' : ''}>−</button><b class="num">${z * 100}%</b><button type="button" class="btn" data-a="zm" data-n=".25" aria-label="Kattalashtirish"${z >= 2 ? ' disabled' : ''}>+</button></span></div>`); }
dlg.addEventListener('close', () => { if (dlg.open || !rd) return; const b = $(`[data-a=read][data-k=${rd.k}] .mut`); if (b) b.textContent = st.page[rd.k + rd.n] + '-sahifada to‘xtagansiz'; rd = null; });
const A = {
  eye: b => { const i = b.previousElementSibling, on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Parolni yashirish' : 'Parolni ko‘rsatish'); },
  fill: () => { $('#lg').value = ME.login; $('#lp').value = pass; $('#go').focus(); }, forgot: () => box('Parolni tiklash', '<p>Parolni faqat administrator tiklaydi. Unga murojaat qiling, u sizga yangi vaqtinchalik parol beradi.</p>'),
  close: () => dlg.close(), go: b => { const n = +b.dataset.n; open(n) ? location.hash = 'dars-' + n : toast(`Avval ${n - 1}-darsni tugating`); },
  me: () => box('Mening hisobim', `<div class="list"><div>Ism<b class="end">${ME.last} ${ME.first}</b></div><div>Login<b class="end">${ME.login}</b></div><div>Guruh<b class="end">${ME.group}</b></div><div>Kursga kirish muddati<b class="end">${date(Date.now() + 150 * DAY)}</b></div></div><button type="button" class="btn" style="margin-top:16px" data-a="out">Hisobdan chiqish</button>`),
  out: () => { dlg.close(); st.in = false; save(); location.hash = ''; route(); }, reset: () => box('Boshidan boshlash', '<p>Ko‘rilgan video, test natijalari va o‘rnatilgan parol namunadagi holatga qaytadi.</p><button type="button" class="btn pri" style="margin-top:16px" data-a="reset2">Ha, boshidan boshlash</button>'),
  reset2: () => { dlg.close(); stopVid?.(); st = seed(); pass = TEMP; save(); location.hash = ''; route(); },
  play: () => { const v = $('#v'); v.paused ? v.play().catch(() => toast('Video ishga tushmadi')) : v.pause(); }, back: () => { const v = $('#v'); v.currentTime = Math.max(0, v.currentTime - 10); }, mute: () => { const v = $('#v'); v.muted = !v.muted; mute(); },
  full: async () => { const p = $('#player'), v = $('#v'); try { if (document.fullscreenElement) await document.exitFullscreen(); else if (p.requestFullscreen) await p.requestFullscreen(); else v.webkitEnterFullscreen(); } catch { toast('Bu brauzerda to‘liq ekran ochilmadi'); } },
  quiz: b => startQuiz(+b.dataset.n), read: b => { $('#v').pause(); rd = { n: +b.dataset.n, k: b.dataset.k, z: 1 }; reader(); }, pg: b => { st.page[rd.k + rd.n] += +b.dataset.n; reader(); }, zm: b => { rd.z += +b.dataset.n; reader(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b); });

const ICON = { play: 'M7 4v16l13-8z', pause: 'M8 5v14M16 5v14', back: 'M4 5v5h5M4.500 10A8 8 0 1 1 4 14', vol: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6a8 8 0 0 1 0 12', muted: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', ok: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12l3 3 5-6', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', x: 'M6 6l12 12M18 6 6 18', slide: 'M3 4h18v12H3zM12 16v5M8 21h8', file: 'M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7' };
document.body.insertAdjacentHTML('afterbegin', `<svg hidden>${Object.entries(ICON).map(([k, d]) => `<symbol id="i-${k}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('')}</svg>`);
function route(first) {
  stopVid?.(); clearInterval(quiz?.t); quiz = null; if (dlg.open) dlg.close();
  if (!st.in) return vLogin();
  const m = location.hash.match(/^#dars-(\d+)$/), n = m && +m[1];
  if (n && ALL.includes(n) && open(n)) vLesson(n); else { if (n && ALL.includes(n)) { toast(`Avval ${n - 1}-darsni tugating`); if (first !== true) { history.replaceState(null, '', '#dars-' + next()); return vLesson(next()); } } vHome(); }
  scrollTo(0, 0); if (first !== true) $('h1')?.focus({ preventScroll: true });
}
addEventListener('hashchange', () => route()); addEventListener('pagehide', () => stopVid?.());
route(true);
