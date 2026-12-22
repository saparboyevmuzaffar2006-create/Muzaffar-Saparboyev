'use strict';
/* Talaba tomoni. Ma'lumot admin panel bilan bitta bazadan olinadi.
   DIQQAT: 90% tekshiruvi hozircha qurilmada ishlaydi. Server ulangach ko'rilgan oraliqlar
   serverga yuboriladi va darsni faqat server tugallangan deb belgilaydi. */
const NEED = 90;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mmss = s => `${p2(s / 60 | 0)}:${p2(Math.floor(s % 60))}`;
const ago = t => { const m = (Date.now() - t) / 6e4; return m < 1 ? 'Hozir' : m < 60 ? `${m | 0} daqiqa oldin` : m < 1440 ? `${m / 60 | 0} soat oldin` : `${m / 1440 | 0} kun oldin`; };
let db = loadDb(); const SID = session()?.id; let me = db && by(db.students, SID);
const allowed = () => me && !me.blocked && me.course && !me.fresh && me.expires > Date.now();
const leave = () => { setSession(null); location.replace('../kirish.html'); };
let W; try { W = JSON.parse(localStorage.getItem(WATCH + SID)); } catch { } W ||= { v: {}, p: {} };
const keepW = () => { try { localStorage.setItem(WATCH + SID, JSON.stringify(W)); } catch { } };
let M = []; const idx = id => M.findIndex(l => l.id === id);
const opened = id => { const i = idx(id); return i === 0 || !M[i].locked || !!me.comps[id] || !!me.comps[M[i - 1].id]; };
const next = () => M.find(l => !me.comps[l.id]) || null;
const bits = id => W.v[id]?.s || '';
const cnt = id => { const b = bits(id); if (!b) return me.cur && next()?.id === id ? me.cur : 0; return b.includes('1') ? Math.min(100, (b.split('1').length - 1) / b.length * 100) : 0; };
const shown = id => Math.floor(me.comps[id] ? Math.max(NEED, cnt(id)) : cnt(id));
const mine = id => db.attempts.filter(a => a.student === SID && a.lesson === id).sort((x, y) => x.no - y.no);
const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 6 35h7l7-17 7 17h7z" fill="#fff"/><circle cx="20" cy="30" r="4" fill="#D5B66A"/></svg>';
let tt; const toast = t => { $('#toast').innerHTML = `<div>${h(t)}</div>`; clearTimeout(tt); tt = setTimeout(() => $('#toast').innerHTML = '', 4000); };
const chapters = () => db.chapters.filter(c => M.some(l => l.chapter === c.id));

const frame = (cur, body) => `<header class="top"><div><a class="logo" href="#bosh" aria-label="ANTINOVA bosh sahifa">${MARK}<span>ANTINOVA</span></a><nav aria-label="Asosiy menyu"><a href="#bosh"${cur === 'bosh' ? ' aria-current="page"' : ''}>Bosh sahifa</a>${M.length ? `<a href="#dars-${idx((next() || M.at(-1)).id) + 1}"${cur === 'dars' ? ' aria-current="page"' : ''}>Darslar</a>` : ''}</nav><button type="button" class="me" data-a="me"><span class="av">${h(ini(me))}</span><span>${h(me.first)}</span></button></div></header><main class="page">${body}</main><footer>Ma’lumotlar faqat shu qurilmada saqlanadi, serverga ulanmagan.</footer>`;

/* ---------- Bosh sahifa ---------- */
function vHome() {
  const d = doneN(me), n = next(), tot = M.length, pr = Math.round(prog(me)), T = M.map((l, i) => [i + 1, mine(l.id)[0]]).filter(x => x[1]).map(x => [x[0], Math.round(score(x[1]))]).reverse(), av = tavg(me), cert = db.certs.find(c => c.student === SID);
  const acts = [...M.filter(l => me.comps[l.id]).map(l => [me.comps[l.id], `${l.name} videosi tugatildi`]), ...db.attempts.filter(a => a.student === SID).map(a => [a.at, `${lname(a.lesson)} testi, ${a.no}-urinish: ${Math.round(score(a))}%`])].sort((a, b) => b[0] - a[0]).slice(0, 5);
  const news = db.news.filter(x => x.status === 'elon' && (!x.to || x.to === me.group)).sort((a, b) => b.pin - a.pin || b.at - a.at).slice(0, 5);
  const board = (t, sub, list, f) => { const k = list.findIndex(x => x.s.id === SID); return `<section class="panel c4"><div class="hd"><h2>${t}</h2><span class="mut sm">Oxirgi 30 kun</span></div><p class="place">${k < 0 ? 'Hali o‘rin yo‘q' : k + 1 + '-o‘rin'}</p><p class="mut sm" style="margin-bottom:8px">${sub}</p><div class="list">${list.slice(0, 3).map((x, i) => `<div${i === k ? ' class="self"' : ''}><span class="rk t">${i + 1}</span>${i === k ? 'Siz' : h(x.s.first + ' ' + x.s.last[0] + '.')}<b class="end num">${f(x.v)}</b></div>`).join('') || '<p class="mut">Bu oyda natija yo‘q.</p>'}${k > 2 ? `<div class="self"><span class="rk">${k + 1}</span>Siz<b class="end num">${f(list[k].v)}</b></div>` : ''}</div></section>`; };
  $('#app').innerHTML = frame('bosh', `<h1 tabindex="-1">Assalomu alaykum, ${h(me.first)}!</h1><p class="mut" style="margin-top:6px">${h(db.courses[0]?.name)} kursi, ${h(by(db.groups, me.group)?.name || 'guruh biriktirilmagan')}</p>
  ${cert ? `<p class="note" style="margin-top:16px"><b>Tabriklaymiz!</b> Sertifikatingiz berildi: ${h(cert.no)}, ${date(cert.at)}.</p>` : ''}
  <section class="next"><div>${n ? `<p>Keyingi dars, ${h(chName(n.chapter))}</p><h2>${h(n.name)}</h2><div class="pb" style="--p:${cnt(n.id)}%"></div><p>${!n.video ? 'Bu darsning videosi hali yuklanmagan.' : cnt(n.id) ? `Videoning ${Math.floor(cnt(n.id))}% qismi ko‘rilgan. Qolgan joyidan davom etadi.` : 'Video hali boshlanmagan.'}</p><a class="btn gold" style="text-decoration:none" href="#dars-${idx(n.id) + 1}">${ic('play')}${cnt(n.id) ? 'Davom ettirish' : 'Darsni ochish'}</a>` : tot ? '<h2>Barcha darslar tugadi</h2><p>Test natijalaringiz shartga mos bo‘lsa, sertifikat beriladi.</p>' : '<h2>Darslar tayyorlanmoqda</h2><p>Darslar qo‘shilgach shu yerda ko‘rinadi.</p>'}</div><div class="all"><p>Kurs bo‘yicha umumiy progress</p><span class="big">${pr}%</span><div class="pb" style="--p:${pr}%"></div><dl><div><dt>Tugatilgan</dt><dd>${d} dars</dd></div><div><dt>Qolgan</dt><dd>${tot - d} dars</dd></div><div><dt>Video</dt><dd>${Math.round(vprog(me))}%</dd></div></dl></div></section>
  <div class="grid"><section class="panel c12"><div class="hd"><h2>Kurs yo‘li</h2><span class="mut sm">Darsni ochish uchun raqamini bosing</span></div><div class="path">${chapters().map(c => { const ls = M.filter(l => l.chapter === c.id); return `<section><h3>${h(c.name)}</h3><div class="st">${ls.map(l => `<button type="button" class="${me.comps[l.id] ? 'd' : l === n ? 'n' : ''}" data-a="go" data-id="${h(l.id)}" aria-label="${h(l.name)}, ${me.comps[l.id] ? 'tugatilgan' : opened(l.id) ? 'ochiq' : 'yopiq'}">${idx(l.id) + 1}</button>`).join('')}</div><p class="mut sm">${ls.filter(l => me.comps[l.id]).length} / ${ls.length} dars tugatilgan</p></section>`; }).join('')}</div></section>
  ${board('Test reytingi', 'Birinchi urinishlar bo‘yicha', testRank('oy'), v => v.toFixed(1))}${board('Faollik reytingi', 'Tugatilgan ish bo‘yicha', actRank('oy'), v => v)}
  <section class="panel c4 w"><div class="hd"><h2>Test natijalari</h2><span class="mut sm">o‘rtacha <b>${av == null ? '–' : Math.round(av) + '%'}</b></span></div>${T.slice(0, 7).map(x => `<div class="tst"><span>${x[0]}-dars</span><i style="--p:${x[1]}%"></i><b class="num">${x[1]}%</b></div>`).join('') || '<p class="mut">Hali test topshirilmagan.</p>'}</section>
  <section class="panel c6"><div class="hd"><h2>So‘nggi faoliyat</h2></div><div class="list">${acts.map(a => `<div><span>${h(a[1])}</span><span class="end mut sm">${ago(a[0])}</span></div>`).join('') || '<p class="mut">Birinchi darsni boshlaganingizda shu yerda ko‘rinadi.</p>'}</div></section>
  <section class="panel c6"><div class="hd"><h2>E’lonlar</h2></div><div class="list">${news.map(x => `<div><span><b>${h(x.title)}</b><br><span class="mut sm">${h(x.text)}</span></span><span class="end mut sm">${ago(x.at)}</span></div>`).join('') || '<p class="mut">Hozircha e’lon yo‘q.</p>'}</div></section></div>`);
}

/* ---------- Dars sahifasi ---------- */
let stopVid = null, quiz = null;
const matSub = m => W.p[m.id] ? `${W.p[m.id]}-sahifada to‘xtagansiz` : m.kind + ', ' + m.mb + ' MB';
async function vLesson(l) {
  const id = l.id, c = by(db.chapters, l.chapter), mats = db.materials.filter(m => m.lesson === id);
  $('#app').innerHTML = frame('dars', `<div class="les"><div class="stack"><div><p class="mut sm">${h(db.courses[0].name)}, ${h(c.name)}</p><h1 tabindex="-1">${h(l.name)}</h1></div>
  ${l.video ? `<div id="player"><video id="v" preload="metadata" playsinline disablepictureinpicture controlslist="nodownload"></video><button type="button" id="bigplay" data-a="play" aria-label="Videoni boshlash">${ic('play')}</button>
  <div class="track"><canvas height="8" aria-hidden="true"></canvas><span class="m"></span><span class="hd"></span><input id="seek" type="range" min="0" max="1" step="1" value="0" aria-label="Video vaqti"></div>
  <div class="ctl"><button type="button" class="icon" id="pp" data-a="play" aria-label="Ijro">${ic('play')}</button><button type="button" class="icon" data-a="back" aria-label="10 soniya orqaga">${ic('back')}</button><span class="t num" id="tm">00:00</span><span class="sp"></span><button type="button" class="icon" id="mu" data-a="mute" aria-label="Ovozni o‘chirish">${ic('vol')}</button><input id="vol" type="range" min="0" max="1" step=".05" value="1" aria-label="Ovoz balandligi"><button type="button" class="icon" data-a="full" aria-label="To‘liq ekran">${ic('full')}</button></div></div>` : ''}
  <section class="panel gate" id="gate"></section>
  <section class="panel"><div class="hd"><h2>O‘quv materiallari</h2><span class="tag">Ixtiyoriy</span></div>${mats.length ? `<div class="mat">${mats.map(m => `<button type="button" data-a="read" data-id="${h(m.id)}">${ic(m.kind === 'PDF' ? 'file' : 'slide')}<span><b style="overflow-wrap:anywhere">${h(m.name)}</b><span class="mut sm">${h(matSub(m))}</span></span></button>`).join('')}</div>` : '<p class="mut">Bu darsga material biriktirilmagan.</p>'}</section>
  <section class="panel" id="test"></section></div>
  <nav class="panel side" aria-label="Kurs darslari">${chapters().map(k => { const ls = M.filter(x => x.chapter === k.id); return `<details${k === c ? ' open' : ''}><summary><span>${h(k.name)}</span><span class="mut sm num">${ls.filter(x => me.comps[x.id]).length} / ${ls.length}</span></summary>${ls.map(x => sideA(x, id)).join('')}</details>`; }).join('')}</nav></div>`);
  gate(l); drawTest(l); if (l.video) await player(l);
}
const sideA = (x, cur) => { const d = me.comps[x.id], o = opened(x.id); return `<a href="#dars-${idx(x.id) + 1}" data-side="${h(x.id)}" class="${d ? 'dn' : o ? '' : 'lk'}"${x.id === cur ? ' aria-current="page"' : ''}>${ic(d ? 'ok' : o ? 'play' : 'lock')}${h(x.name)}<small>${d ? '' : o ? Math.floor(cnt(x.id)) + '%' : 'Yopiq'}</small></a>`; };
const sideEl = id => $$('[data-side]').find(e => e.dataset.side === id);
function gate(l) {
  const g = $('#gate'); if (!g) return; const id = l.id, p = shown(id), d = me.comps[id], nx = M[idx(id) + 1], b = bits(id), left = Math.max(1, Math.ceil(NEED / 100 * b.length) - (b.split('1').length - 1)), free = nx && opened(nx.id);
  g.innerHTML = `<div><span class="pc num">${p}%</span></div><div><b>${d ? 'Video tugatildi' : l.video ? 'Video ko‘rilmoqda' : 'Video hali yuklanmagan'}</b><p class="mut sm">${d ? (nx ? `${h(nx.name)} ochiq.` : 'Bu kursning oxirgi darsi.') : !l.video ? 'Administrator videoni yuklagach, darsni boshlaysiz.' : b ? `Dars tugashi uchun yana ${left > 90 ? Math.ceil(left / 60) + ' daqiqa' : left + ' soniya'} ko‘ring.` : 'Darsni tugatish uchun videoning 90% qismini ko‘ring.'}</p><div class="bar"><div class="pb" style="--p:${p}%"></div></div></div>${nx ? `<button type="button" class="btn pri" data-a="go" data-id="${h(nx.id)}"${free ? '' : ' disabled'}>${free ? '' : ic('lock')}Keyingi dars</button>` : ''}`;
}
async function player(l) {
  const id = l.id, v = $('#v'), sk = $('#seek'), cv = $('.track canvas'); let url = '', gone = false, s = [], N = 0, last = null, far = 0;
  const draw = () => { if (!N) return; const w = cv.width = cv.clientWidth, x = cv.getContext('2d'), u = w / N, t = v.currentTime || 0; x.fillStyle = '#3B5F6D'; x.fillRect(0, 0, w, 8); x.fillStyle = '#269C8A'; s.forEach((y, i) => y && x.fillRect(i * u, 0, u + .6, 8)); $('.track .hd').style.left = Math.min(100, t / N * 100) + '%'; sk.value = t; sk.setAttribute('aria-valuetext', mmss(t)); $('#tm').textContent = `${mmss(t)} / ${mmss(N)}`; };
  const keep = () => { if (!N) return; W.v[id] = { s: s.map(y => y ? '1' : '0').join(''), p: v.currentTime }; keepW(); };
  const ui = () => { const on = !v.paused; $('#bigplay').hidden = on; $('#pp').innerHTML = ic(on ? 'pause' : 'play'); $('#pp').setAttribute('aria-label', on ? 'Pauza' : 'Ijro'); };
  v.onloadedmetadata = () => { if (!isFinite(v.duration) || v.duration < 1) return toast('Video davomiyligi aniqlanmadi'); N = Math.max(1, Math.round(v.duration)); sk.max = N;
    let b = bits(id); if (!b && !me.comps[id] && me.cur && next()?.id === id) b = '1'.repeat(Math.floor(N * me.cur / 100)); // boshqa joydan ko'chgan progress
    s = Array.from({ length: N }, (_, i) => b[i] === '1'); far = me.comps[id] ? N : Math.max(0, s.lastIndexOf(true) + 1); const p = W.v[id]?.p ?? far; v.currentTime = p >= N - 1 ? 0 : p; W.v[id] = { s: s.map(y => y ? '1' : '0').join(''), p }; draw(); gate(l); };
  /* Faqat uzluksiz ijro hisoblanadi: ikki o'lchov orasi 1 soniyadan kichik va surish bo'lmagan bo'lsa.
     Bir soniya bir marta belgilanadi, takror ko'rish foizni oshirmaydi. */
  v.ontimeupdate = () => { const t = v.currentTime;
    if (N && !v.paused && !v.seeking && last != null && t > last && t - last < 1) { const k = Math.floor(last); if (Math.floor(t) > k || t >= v.duration - .15) { if (k < N) s[k] = true; far = Math.max(far, t); keep(); if (!me.comps[id] && cnt(id) >= NEED) finish(l); gate(l); const a = sideEl(id)?.querySelector('small'); if (a && !me.comps[id]) a.textContent = Math.floor(cnt(id)) + '%'; } }
    last = v.seeking ? null : t; draw(); };
  v.onseeking = () => { last = null; if (N && v.currentTime > far + .5) { v.currentTime = far; toast('Ko‘rilmagan qismga o‘tkazib bo‘lmaydi'); } };
  v.onseeked = draw; v.onratechange = () => { if (v.playbackRate !== 1) v.playbackRate = 1; }; v.onplay = v.onpause = () => { ui(); if (v.paused) flush(); }; v.onended = () => { last = null; ui(); };
  v.onerror = () => { if (!gone && v.src) toast('Video ochilmadi. Fayl MP4 (H.264) ekanini tekshirish kerak'); }; v.onclick = () => A.play(); sk.oninput = () => { v.currentTime = +sk.value; };
  $('#vol').oninput = e => { v.volume = +e.target.value; v.muted = !v.volume; mute(); };
  const flush = () => { keep(); const n = next(); if (n?.id === id) { me.cur = Math.floor(cnt(id)); saveDb(); } };
  const vis = () => { if (document.hidden && !v.paused) { v.pause(); toast('Ilovadan chiqqaningizda video to‘xtadi'); } };
  document.addEventListener('visibilitychange', vis); const ro = new ResizeObserver(draw); ro.observe(cv.parentElement);
  stopVid = () => { gone = true; v.pause(); flush(); document.removeEventListener('visibilitychange', vis); ro.disconnect(); v.ontimeupdate = v.onpause = v.onseeking = null; if (url) URL.revokeObjectURL(url); stopVid = null; };
  if (l.video.own) { const f = await files.get(id).catch(() => null); if (gone) return; if (!f) { $('#bigplay').hidden = true; return toast('Video fayli bu qurilmada topilmadi. Administratorga ayting'); } v.src = url = URL.createObjectURL(f); } else v.src = 'namuna.mp4';
}
function mute() { const v = $('#v'); $('#mu').innerHTML = ic(v.muted ? 'muted' : 'vol'); $('#mu').setAttribute('aria-label', v.muted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'); }
function finish(l) {
  const id = l.id, nx = M[idx(id) + 1]; me.comps[id] = Date.now(); me.cur = 0; me.seen = Date.now(); if (db.set.certAuto && eligible().includes(me)) issue(me); saveDb(); toast(nx ? `Video tugatildi. ${nx.name} ochildi` : 'Video tugatildi');
  for (const x of [l, nx]) { const a = x && sideEl(x.id); if (a) a.outerHTML = sideA(x, id); }
  const ls = M.filter(x => x.chapter === l.chapter), c = sideEl(id)?.closest('details').querySelector('summary .num'); if (c) c.textContent = `${ls.filter(x => me.comps[x.id]).length} / ${ls.length}`;
  if (!quiz) drawTest(l);
}

/* ---------- Test ---------- */
function drawTest(l, res) {
  const id = l.id, S = db.set, a = mine(id), left = S.tries - a.length, pool = db.questions.filter(q => q.lesson === id).length, best = Math.max(0, ...a.map(score)), d = me.comps[id]; clearInterval(quiz?.t); quiz = null;
  const show = res && (S.show === 'topshirgach' || (S.show === 'otgach' && score(res) >= S.pass)), num = Math.min(S.count, pool);
  $('#test').innerHTML = `<div class="hd"><h2>Mavzu testi</h2>${a.length ? `<span class="tag ${best >= S.pass ? 'ok' : 'bad'}">${best >= S.pass ? 'O‘tgan' : 'O‘tmagan'}</span>` : ''}</div>` + (res ? `<p class="place">${Math.round(score(res))}%</p><p class="mut" style="margin:4px 0 18px">To‘g‘ri ${res.ok} ta, noto‘g‘ri ${res.total - res.ok} ta, sarflangan vaqt ${mmss(res.sec)}. ${res.no === 1 ? 'Reytingga shu natija kiradi.' : 'Reytingga birinchi urinish kirgan, bu natija faqat mashq uchun.'}</p>${show ? res.qs.map((q, i) => `<fieldset disabled><legend>${i + 1}. ${h(q.text)}</legend>${q.opts.map((o, k) => q.right.includes(k) || res.ans[i].includes(k) ? `<label class="${q.right.includes(k) ? 'yes' : 'no'}">${h(o)}<em>${q.right.includes(k) ? (res.ans[i].includes(k) ? 'Siz tanladingiz, to‘g‘ri' : 'To‘g‘ri javob') : 'Siz tanladingiz'}</em></label>` : '').join('')}<p class="mut sm">${res.ans[i].length ? '' : 'Javob berilmagan. '}${h(q.why)}</p></fieldset>`).join('') : '<p class="mut">To‘g‘ri javoblar ko‘rsatilmaydi.</p>'}` : `<p class="mut">${!pool ? 'Bu darsga hali savol qo‘shilmagan.' : d ? `${num} ta savol, ${S.minutes} daqiqa. O‘tish balli ${S.pass}%. ${left > 0 ? left + ' ta urinish qoldi.' : 'Urinishlar tugagan.'}` : 'Test video tugatilgach ochiladi.'}</p>${a.length ? `<p style="margin-top:8px">${a.map(x => `${x.no}-urinish: <b>${Math.round(score(x))}%</b>`).join(', ')}</p>` : ''}`) + (left > 0 && pool ? `<div style="margin-top:16px"><button type="button" class="btn ${d ? 'pri' : ''}" data-a="quiz" data-id="${h(id)}"${d ? '' : ' disabled'}>${d ? '' : ic('lock')}${a.length ? 'Qayta urinish' : 'Testni boshlash'}</button></div>` : '');
}
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
function startQuiz(l) {
  $('#v')?.pause(); const S = db.set, LIM = S.minutes * 60; let qs = db.questions.filter(q => q.lesson === l.id); if (S.shuffle) qs = mix([...qs]); qs = qs.slice(0, S.count); quiz = { at: Date.now() };
  $('#test').innerHTML = `<form id="qf"><div class="hd timer"><h2>Mavzu testi</h2><b class="num" id="left"></b></div>${qs.map((q, i) => `<fieldset><legend>${i + 1}. ${h(q.text)}</legend>${q.img ? `<img src="${h(q.img)}" alt="Savol rasmi" style="max-width:100%;border-radius:10px;margin-bottom:8px">` : ''}${q.type === 'kop' ? '<p class="mut sm" style="margin-bottom:8px">Bir nechta javobni belgilang</p>' : ''}${q.opts.map((o, k) => `<label><input type="${q.type === 'kop' ? 'checkbox' : 'radio'}" name="q${i}" value="${k}">${h(o)}</label>`).join('')}</fieldset>`).join('')}<p class="err" role="alert" hidden style="margin-bottom:14px"></p><button class="btn pri">Testni topshirish</button></form>`;
  const end = () => { const d = new FormData($('#qf')), ans = qs.map((_, i) => d.getAll('q' + i).map(Number)), ok = ans.filter((x, i) => x.length === qs[i].right.length && x.every(k => qs[i].right.includes(k))).length, r = { id: uid('n'), student: SID, lesson: l.id, no: mine(l.id).length + 1, ok, total: qs.length, at: Date.now(), sec: Math.min(LIM, Math.round((Date.now() - quiz.at) / 1000)) }; db.attempts.push(r); me.seen = Date.now(); if (S.certAuto && eligible().includes(me)) issue(me); if (!saveDb()) toast('Xotira to‘lgan, natija saqlanmadi'); drawTest(l, { ...r, qs, ans }); $('#test').scrollIntoView({ block: 'start' }); };
  let warned = false; $('#qf').onsubmit = e => { e.preventDefault(); const d = new FormData(e.target), miss = qs.filter((_, i) => !d.has('q' + i)).length; if (miss && !warned) { warned = true; const x = $('#qf .err'); x.textContent = `${miss} ta savolga javob berilmagan. Shunday topshirish uchun tugmani yana bosing.`; x.hidden = false; return; } end(); };
  const tick = () => { const s = LIM - (Date.now() - quiz.at) / 1000; if (s <= 0) { toast('Vaqt tugadi, test topshirildi'); return end(); } $('#left').textContent = mmss(s) + ' qoldi'; };
  quiz.t = setInterval(tick, 500); tick(); $('#test').scrollIntoView({ block: 'start' });
}

/* ---------- Oynalar ---------- */
const dlg = $('#dlg'), box = (t, b) => { dlg.innerHTML = `<div class="dh"><h2 id="dt">${h(t)}</h2><button type="button" class="icon" data-a="close" aria-label="Yopish">${ic('x')}</button></div><div class="db">${b}</div>`; if (!dlg.open) dlg.showModal(); };
let rd = null;
async function read(m) {
  const f = m.own ? await files.get('m:' + m.id).catch(() => null) : null;
  if (!f) return box(m.name, `<p>${m.own ? 'Fayl bu qurilmada topilmadi.' : 'Bu namunaviy yozuv, fayl biriktirilmagan.'}</p>`);
  if (m.kind === 'Rasm') { const u = URL.createObjectURL(f); box(m.name, `<img src="${u}" alt="${h(m.name)}" style="max-width:100%;display:block;margin:auto">`); dlg.addEventListener('close', () => URL.revokeObjectURL(u), { once: true }); return; }
  if (m.kind !== 'PDF') return box(m.name, '<p>PPT va PPTX fayllar telefonda ko‘rsatilmaydi. Administratordan slaydni PDF qilib yuklashni so‘rang.</p>');
  box(m.name, '<p class="mut">Ochilmoqda…</p>');
  try { const lib = await import('../vendor/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdf.worker.min.mjs', location.href).href; const task = lib.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false }), doc = await task.promise; if (!dlg.open) return task.destroy(); rd = { m, doc, task, z: 1 }; reader(); } catch (e) { console.warn(e); box(m.name, '<p>PDF ochilmadi. Fayl buzilgan yoki parol bilan himoyalangan bo‘lishi mumkin.</p>'); }
}
async function reader() {
  const r = rd, tot = r.doc.numPages, p = W.p[r.m.id] = Math.min(tot, Math.max(1, W.p[r.m.id] || 1)); keepW();
  box(r.m.name, `<div class="sheet"><canvas style="display:block;margin:auto"></canvas></div><div class="row" style="justify-content:space-between;margin-top:14px"><span class="row"><button type="button" class="btn" data-a="pg" data-n="-1"${p < 2 ? ' disabled' : ''}>Oldingi</button><b class="num">${p} / ${tot}</b><button type="button" class="btn" data-a="pg" data-n="1"${p >= tot ? ' disabled' : ''}>Keyingi</button></span><span class="row"><button type="button" class="btn" data-a="zm" data-n="-.5" aria-label="Kichraytirish"${r.z <= 1 ? ' disabled' : ''}>−</button><b class="num">${r.z * 100}%</b><button type="button" class="btn" data-a="zm" data-n=".5" aria-label="Kattalashtirish"${r.z >= 3 ? ' disabled' : ''}>+</button></span></div>`);
  const page = await r.doc.getPage(p), c = $('.sheet canvas'); if (!c || rd !== r) return; const w = ($('.sheet').clientWidth - 32) * r.z, k = w / page.getViewport({ scale: 1 }).width, dpr = Math.min(2, devicePixelRatio || 1), vp = page.getViewport({ scale: k * dpr }); c.width = vp.width; c.height = vp.height; c.style.width = w + 'px'; page.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: vp });
}
dlg.addEventListener('close', () => { if (dlg.open || !rd) return; const { m, task } = rd, b = $$('[data-a=read]').find(e => e.dataset.id === m.id); if (b) b.querySelector('.mut').textContent = matSub(m); task.destroy(); rd = null; });
const A = {
  close: () => dlg.close(), go: b => { const id = b.dataset.id, i = idx(id); opened(id) ? location.hash = 'dars-' + (i + 1) : toast(`Avval “${M[i - 1].name}” darsini tugating`); },
  me: () => box('Mening hisobim', `<div class="list"><div>Ism<b class="end">${h(name(me))}</b></div><div>Login<b class="end">${h(me.login)}</b></div><div>Guruh<b class="end">${h(gname(me.group))}</b></div><div>Kursga kirish muddati<b class="end">${date(me.expires)}</b></div></div><button type="button" class="btn" style="margin-top:16px" data-a="out">Hisobdan chiqish</button>`),
  out: () => { stopVid?.(); leave(); }, play: () => { const v = $('#v'); if (v.src) v.paused ? v.play().catch(() => toast('Video ishga tushmadi')) : v.pause(); }, back: () => { const v = $('#v'); v.currentTime = Math.max(0, v.currentTime - 10); }, mute: () => { const v = $('#v'); v.muted = !v.muted; mute(); },
  full: async () => { const p = $('#player'), v = $('#v'); try { if (document.fullscreenElement) await document.exitFullscreen(); else if (p.requestFullscreen) await p.requestFullscreen(); else v.webkitEnterFullscreen(); } catch { toast('Bu qurilmada to‘liq ekran ochilmadi'); } },
  quiz: b => startQuiz(by(M, b.dataset.id)), read: b => { $('#v')?.pause(); read(by(db.materials, b.dataset.id)); }, pg: b => { W.p[rd.m.id] += +b.dataset.n; reader(); }, zm: b => { rd.z += +b.dataset.n; reader(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b); });

const ICON = { play: 'M7 4v16l13-8z', pause: 'M8 5v14M16 5v14', back: 'M4 5v5h5M4.500 10A8 8 0 1 1 4 14', vol: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6a8 8 0 0 1 0 12', muted: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', ok: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12l3 3 5-6', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', x: 'M6 6l12 12M18 6 6 18', slide: 'M3 4h18v12H3zM12 16v5M8 21h8', file: 'M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7' };
document.body.insertAdjacentHTML('afterbegin', `<svg hidden>${Object.entries(ICON).map(([k, d]) => `<symbol id="i-${k}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('')}</svg>`);
function route(first) {
  stopVid?.(); clearInterval(quiz?.t); quiz = null; if (dlg.open) dlg.close();
  db = loadDb(); me = db && by(db.students, SID); if (!allowed()) return leave(); M = main();
  const m = location.hash.match(/^#dars-(\d+)$/), l = m && M[m[1] - 1];
  if (l && opened(l.id)) vLesson(l); else { if (l) { toast(`Avval “${M[idx(l.id) - 1].name}” darsini tugating`); history.replaceState(null, '', '#bosh'); } vHome(); }
  scrollTo(0, 0); if (first !== true) $('h1')?.focus({ preventScroll: true });
}
addEventListener('hashchange', () => route()); addEventListener('pagehide', () => stopVid?.());
route(true);
