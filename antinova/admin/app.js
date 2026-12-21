'use strict';
/* ---------- Yordamchilar ---------- */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const norm = s => String(s ?? '').toLowerCase().replace(/[‘’ʻʼ`´]/g, "'").trim();
const by = (list, id) => list.find(o => o.id === id);
const avg = a => a.length ? a.reduce((p, c) => p + c, 0) / a.length : null;
const pct = v => v == null ? '–' : Math.round(v) + '%';
const p2 = n => String(n).padStart(2, '0');
const date = t => { if (!t) return '–'; const d = new Date(t); return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`; };
const iso = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const endOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 23, 59).getTime(); };
const time = t => `${p2(new Date(t).getHours())}:${p2(new Date(t).getMinutes())}`;
const ago = t => { if (!t) return 'Hali kirmagan'; const m = (Date.now() - t) / 6e4; return m < 1 ? 'Hozir' : m < 60 ? `${m | 0} daqiqa oldin` : m < 1440 ? `${m / 60 | 0} soat oldin` : `${m / 1440 | 0} kun oldin`; };
const dur = s => `${s / 60 | 0}:${p2(Math.round(s) % 60)}`;
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const opt = (list, cur, first) => (first == null ? '' : `<option value="">${first}</option>`) + list.map(([v, t]) => `<option value="${h(v)}"${String(v) === String(cur) ? ' selected' : ''}>${h(t)}</option>`).join('');
const btn = (a, t, icon, cls = '', id = '') => `<button type="button" class="btn ${cls}" data-a="${a}" data-id="${h(id)}">${icon ? ic(icon) : ''}${t}</button>`;
const ico = (a, label, icon, id, dis) => `<button type="button" class="icon" data-a="${a}" data-id="${h(id)}" aria-label="${h(label)}" title="${h(label)}"${dis ? ' disabled' : ''}>${ic(icon)}</button>`;
const tag = (t, c = '') => `<span class="tag ${c}">${h(t)}</span>`;
const pbar = v => `<span class="pb"><i style="--p:${Math.round(v)}%"></i><b class="num">${Math.round(v)}%</b></span>`;

/* ---------- Holat ---------- */
let db; try { db = JSON.parse(localStorage.getItem(KEY)); } catch { }
if (!db) db = seed();
const V = {}, blobs = new Map(), picked = new Set(), TABLES = {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch { return false; } };
/* Har bir o'zgarish shu yerdan o'tadi: jurnalga yoziladi va bekor qilinishi mumkin. */
function mut(msg, fn) {
  const prev = JSON.stringify(db); fn();
  db.log.unshift({ at: Date.now(), t: msg }); db.log.length = Math.min(db.log.length, 200);
  const ok = save(); render();
  toast(ok ? msg : msg + ' (brauzer xotirasi to‘lgan, saqlanmadi)', () => { db = JSON.parse(prev); save(); render(); toast('Amal bekor qilindi'); });
}
let tt; function toast(t, undo) {
  const box = $('#toast'); box.innerHTML = `<div><span>${h(t)}</span>${undo ? '<button>Bekor qilish</button>' : ''}</div>`;
  if (undo) box.querySelector('button').onclick = undo; clearTimeout(tt); tt = setTimeout(() => box.innerHTML = '', undo ? 8000 : 3500);
}
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Nusxa olindi'); } catch { toast('Nusxa olinmadi. Matnni belgilab, qo‘lda nusxalang'); } }
const tsv = rows => rows.map(r => r.map(c => String(c ?? '').replace(/[\t\r\n]+/g, ' ').replace(/^([=+\-@])/, "'$1")).join('\t')).join('\n');

/* ---------- Hisob-kitob ---------- */
const name = s => s ? `${s.last} ${s.first}` : 'O‘chirilgan talaba';
const ini = s => (s.first[0] || '') + (s.last[0] || '');
const L = () => db.chapters.flatMap(c => db.lessons.filter(l => l.chapter === c.id));
const lname = id => by(db.lessons, id)?.name || 'O‘chirilgan dars';
const chName = id => by(db.chapters, id)?.name || '–';
const gname = id => by(db.groups, id)?.name || 'Guruhsiz';
const doneN = s => db.lessons.filter(l => s.comps[l.id]).length;
const prog = s => db.lessons.length ? doneN(s) / db.lessons.length * 100 : 0;
const vprog = s => db.lessons.length ? Math.min(100, (doneN(s) * 100 + s.cur) / db.lessons.length) : 0;
function stOf(s) { if (s.blocked) return 'blok'; if (s.expires < Date.now()) return 'tugagan'; if (!s.seen) return 'yangi'; return Date.now() - s.seen > db.set.inactive * DAY ? 'nofaol' : 'faol'; }
const ST = { faol: ['Faol', 'ok'], nofaol: ['Nofaol', 'warn'], yangi: ['Hali kirmagan', ''], tugagan: ['Muddati tugagan', 'warn'], blok: ['Bloklangan', 'bad'] };
const firsts = sid => db.attempts.filter(a => a.student === sid && a.no === 1);
const score = a => a.ok / a.total * 100;
const tavg = s => avg(firsts(s.id).map(score));
const since = p => p === 'hafta' ? Date.now() - 7 * DAY : p === 'oy' ? Date.now() - 30 * DAY : 0;
function testRank(p, g) {
  const from = since(p), goal = p === 'hafta' ? 2 : p === 'oy' ? 8 : db.lessons.length || 1, w = db.set.wTest, sum = w.avg + w.count + w.exam || 1;
  return db.students.filter(s => !s.blocked && (!g || s.group === g)).map(s => {
    const f = firsts(s.id).filter(a => a.at >= from), a = avg(f.map(score)) || 0;
    return { s, n: f.length, a, re: db.attempts.filter(x => x.student === s.id && x.no > 1 && x.at >= from).length, v: (a * w.avg + Math.min(1, f.length / goal) * 100 * w.count + (s.exam || 0) * w.exam) / sum };
  }).filter(r => r.n).sort((a, b) => b.v - a.v);
}
function actRank(p, g) {
  const from = since(p), w = db.set.wAct;
  return db.students.filter(s => !s.blocked && (!g || s.group === g)).map(s => {
    const c = db.lessons.map(l => [l.id, s.comps[l.id]]).filter(e => e[1]).sort((a, b) => a[1] - b[1]);
    const mine = db.attempts.filter(a => a.student === s.id), pass = new Set(mine.filter(a => score(a) >= db.set.pass).map(a => a.lesson));
    let vid = 0, les = 0, onT = 0; const days = new Set();
    c.forEach(([id, t], i) => { if (t < from) return; vid++; if (pass.has(id)) les++; if (t - (i ? c[i - 1][1] : s.created) <= 7 * DAY) onT++; days.add(date(t)); });
    mine.forEach(a => a.at >= from && days.add(date(a.at)));
    return { s, vid, les, onT, d: days.size, v: vid * w.video + les * w.lesson + days.size * w.days + onT * w.time };
  }).filter(r => r.v).sort((a, b) => b.v - a.v);
}
const lessonStat = (list = db.students) => L().map(l => {
  const on = list.filter(s => s.course), ids = new Set(on.map(s => s.id));
  return { l, done: on.filter(s => s.comps[l.id]).length, of: on.length, a: avg(db.attempts.filter(a => a.lesson === l.id && a.no === 1 && ids.has(a.student)).map(score)) };
});

/* ---------- Umumiy qismlar ---------- */
const head = (t, p, btns = '') => `<div class="head"><div><h1 tabindex="-1">${t}</h1>${p ? `<p>${p}</p>` : ''}</div><div class="row">${btns}</div></div>`;
const panel = (t, body, cls = '', side = '', sub = '') => `<section class="panel ${cls}"><div class="top"><div><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${side}</div>${body}</section>`;
const empty = (t, b = '') => `<div class="empty"><p>${t}</p>${b}</div>`;
const F = (r, k, d = '') => (V[r] ??= {})[k] ?? d;
const inp = (r, k, ph) => `<input id="f-${k}" type="search" data-f="${k}" value="${h(F(r, k))}" placeholder="${ph}" aria-label="${ph}">`;
const sel = (r, k, list, first) => `<select id="f-${k}" data-f="${k}" aria-label="${first}">${opt(list, F(r, k), first)}</select>`;
const seg = (r, k, list, d) => `<div class="seg" role="group">${list.map(([v, t]) => `<button type="button" data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${F(r, k, d) === v}">${t}</button>`).join('')}</div>`;
const groupsO = () => db.groups.map(g => [g.id, g.name]), chO = () => db.chapters.map(c => [c.id, c.name]);
const lesO = ch => L().filter(l => !ch || l.chapter === ch).map(l => [l.id, `${chName(l.chapter)} · ${l.name}`]);
/* cols: {t sarlavha, v matn qiymati, h HTML ko'rinishi, s saralash qiymati} */
function table(r, cols, rows, o = {}) {
  const so = F(r, 'sort', o.sort || ''), dir = F(r, 'dir', o.dir || 1), size = o.size || 12;
  if (so !== '') { const c = cols[so], f = c.s || c.v; rows = [...rows].sort((a, b) => { const x = f(a) ?? -1, y = f(b) ?? -1; return (typeof x === 'string' ? x.localeCompare(y, 'uz') : x - y) * dir; }); }
  TABLES[r] = { cols: cols.filter(c => c.t && c.v), rows };
  if (!rows.length) return `<div class="tbl">${empty(o.none || 'Filtrga mos yozuv topilmadi.', btn('clear', 'Filtrlarni tozalash'))}</div>`;
  const pages = Math.ceil(rows.length / size), pg = Math.min(F(r, 'page', 0), pages - 1);
  return `<div class="tbl"><table id="t-${r}"><thead><tr>${cols.map((c, i) => `<th scope="col"${c.lo ? ' class="lo"' : ''}${String(so) === String(i) ? ` aria-sort="${dir > 0 ? 'ascending' : 'descending'}"` : ''}>${c.v && !c.no ? `<button type="button" data-a="sort" data-k="${i}">${c.t}${String(so) === String(i) ? (dir > 0 ? ' ↑' : ' ↓') : ''}</button>` : c.th || `<span>${c.t}</span>`}</th>`).join('')}</tr></thead><tbody>${rows.slice(pg * size, pg * size + size).map(x => `<tr>${cols.map(c => `<td data-l="${h(c.t)}"${c.act ? ' class="act"' : c.lo ? ' class="lo"' : ''}>${c.h ? c.h(x) : `<span class="num">${h(c.v(x))}</span>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="pager"><span>${rows.length} tadan ${pg * size + 1}–${Math.min(rows.length, pg * size + size)}</span><span class="row">${ico('page', 'Oldingi sahifa', 'left', pg - 1, pg < 1)}<b class="num">${pg + 1} / ${pages}</b>${ico('page', 'Keyingi sahifa', 'right', pg + 1, pg >= pages - 1)}</span></div>`;
}
addEventListener('claude:export', e => { const t = TABLES[route()]; if (t && $('#t-' + route())) e.detail.setRows('#t-' + route(), t.rows.map(r => Object.fromEntries(t.cols.map(c => [c.t, String(c.v(r))])))); });
const who = s => s ? `<button type="button" class="link" data-a="student" data-id="${s.id}">${h(name(s))}</button>` : name(s);

/* ---------- Bo'limlar ---------- */
const P = {};
P.bosh = () => {
  const S = db.students, st = S.map(stOf), cnt = k => st.filter(x => x === k).length, idle = st.length - cnt('faol'), total = db.lessons.length;
  const fin = S.filter(s => total && doneN(s) === total).length, zero = S.filter(s => !doneN(s)).length, mid = S.length - fin - zero;
  const ls = lessonStat(), drops = ls.map((x, i) => i ? ls[i - 1].done - x.done : 0), md = Math.max(0, ...drops), hot = md ? drops.indexOf(md) : -1;
  const top = F('bosh', 'top', 'test') === 'test' ? testRank('oy').map(r => [r.s, r.v.toFixed(1)]) : actRank('oy').map(r => [r.s, r.v]);
  const days = Array.from({ length: 14 }, (_, i) => { const d = date(Date.now() - (13 - i) * DAY), set = new Set(); S.forEach(s => { if (s.seen && date(s.seen) === d) set.add(s.id); for (const t of Object.values(s.comps)) if (date(t) === d) set.add(s.id); }); db.attempts.forEach(a => date(a.at) === d && set.add(a.student)); return { d, n: set.size }; });
  const dm = Math.max(1, ...days.map(d => d.n));
  const lag = S.filter(s => ['nofaol', 'yangi'].includes(stOf(s))).sort((a, b) => (a.seen || 0) - (b.seen || 0));
  const pend = eligible().length;
  const acts = [...db.log.map(l => ({ at: l.at, t: l.t, who: 'Super Admin' })), ...db.attempts.map(a => ({ at: a.at, s: by(S, a.student), t: `${lname(a.lesson)} testi: ${pct(score(a))}` })), ...S.flatMap(s => Object.entries(s.comps).map(([id, at]) => ({ at, s, t: `${lname(id)} videosini tugatdi` })))].sort((a, b) => b.at - a.at).slice(0, 6);
  const part = [['Tugatgan', fin, '#102D38', 'tugatgan'], ['O‘qiyapti', mid, '#269C8A', 'oqiyapti'], ['Boshlamagan', zero, '#B9C6CB', 'boshlamagan']];
  return head('Bosh sahifa', `${date(Date.now())} holati. Raqamni bossangiz, tegishli ro‘yxat ochiladi.`) +
  `<section class="kpi" aria-label="Asosiy ko‘rsatkichlar">${[
    ['Jami talabalar', S.length, `${db.groups.length} ta guruhda`, 'talabalar', {}],
    ['Faol talabalar', cnt('faol'), `oxirgi ${db.set.inactive} kunda kirgan`, 'talabalar', { st: 'faol' }],
    ['Nofaol talabalar', idle, 'kirmagan, bloklangan, muddati tugagan', 'talabalar', { st: 'jim' }],
    ['O‘rtacha test natijasi', pct(avg(S.map(tavg).filter(v => v != null))), 'birinchi urinishlar bo‘yicha', 'natijalar', {}],
    ['O‘rtacha video progress', pct(avg(S.map(vprog))), 'barcha darslar hisobida', 'video', {}]
  ].map(k => `<button type="button" data-a="go" data-to="${k[3]}" data-v='${JSON.stringify(k[4])}'><span>${k[0]}</span><b>${k[1]}</b><small>${k[2]}</small></button>`).join('')}</section>
  <div class="grid">${panel('Videoni tugatganlar, foizda', `<div class="cols">${db.chapters.map(c => { const li = ls.filter(x => x.l.chapter === c.id); return li.length ? `<div class="g" style="--n:${li.length}">${li.map(x => { const i = ls.indexOf(x), v = x.of ? x.done / x.of * 100 : 0; return `<button type="button" class="${i === hot ? 'hot' : ''}" data-a="unwatched" data-id="${x.l.id}" data-tip="${h(`${c.name} · ${x.l.name}\n${x.done} / ${x.of} talaba tugatgan (${pct(v)})`)}" aria-label="${h(`${x.l.name}: ${pct(v)} tugatgan`)}">${i === hot || !i || i === ls.length - 1 ? Math.round(v) : ''}<i style="height:${v * .88}%"></i></button>`; }).join('')}</div>` : ''; }).join('')}</div><div class="xl">${db.chapters.map(c => { const n = ls.filter(x => x.l.chapter === c.id).length; return n ? `<span style="--n:${n}">${h(c.name)}</span>` : ''; }).join('')}</div>`, 'c8', '', hot > 0 ? `Eng katta uzilish ${h(ls[hot].l.name.replace(' mavzusi', ''))}da: oldingi darsga nisbatan ${md} talaba kam. Ustun bosilsa, tugatmaganlar chiqadi.` : 'Darsni tugatgan talabalar foizi.')}
  ${panel('Kursni tugatish', `<p><span class="big">${S.length ? Math.round(fin / S.length * 100) : 0}%</span></p><p class="mut sm" style="margin-top:6px">talaba kursni to‘liq tugatgan</p><div class="split" role="img" aria-label="${part.map(p => p[0] + ' ' + p[1]).join(', ')}">${part.map(p => p[1] ? `<i style="flex:${p[1]};background:${p[2]}" data-tip="${p[0]}: ${p[1]}"></i>` : '').join('')}</div>${part.map(p => `<button type="button" class="lg" data-a="go" data-to="talabalar" data-v='{"pr":"${p[3]}"}'><span><i style="background:${p[2]}"></i>${p[0]}</span><b class="num">${p[1]}</b></button>`).join('')}`, 'c4')}</div>
  <div class="grid">${panel('Eng yaxshi talabalar', `<div class="list">${top.slice(0, 5).map(([s, v], i) => `<div><span class="rk ${i < 3 ? 't' : ''}">${i + 1}</span><span>${who(s)}<br><span class="mut sm">${h(gname(s.group))}</span></span><b class="end num">${v}</b></div>`).join('') || empty('Bu oyda natija yo‘q.')}</div>`, 'c4', seg('bosh', 'top', [['test', 'Test'], ['faol', 'Faollik']], 'test'), 'Oxirgi 30 kun, ball')}
  ${panel('E’tibor kerak', `<div class="list">${lag.slice(0, 5).map(s => `<div><span class="av">${h(ini(s))}</span><span>${who(s)}<br><span class="mut sm">${h(gname(s.group))}, ${pct(prog(s))} o‘tgan</span></span><span class="end sm mut">${ago(s.seen)}</span></div>`).join('') || empty('Hamma muntazam kirib turibdi.')}</div>`, 'c4', lag.length > 5 ? `<button type="button" class="link" data-a="go" data-to="talabalar" data-v='{"st":"jim"}'>Hammasi</button>` : '', `${lag.length} talaba uzoq kirmagan yoki hali kirmagan`)}
  ${panel('So‘nggi harakatlar', `<div class="list">${acts.map(a => `<div><span>${a.s ? who(a.s) : `<b>${a.who || 'O‘chirilgan talaba'}</b>`}<br><span class="mut sm">${h(a.t)}</span></span><span class="end sm mut">${ago(a.at)}</span></div>`).join('')}</div>`, 'c4', '', 'Talabalar va administrator')}</div>
  <div class="grid">${panel('Kunlik faol talabalar', `<div class="days">${days.map((d, i) => `<button type="button" data-tip="${d.d}\n${d.n} faol talaba" aria-label="${d.d}: ${d.n} faol talaba">${d.n === dm || i === 13 ? d.n : ''}<i style="height:${d.n / dm * 82}%"></i></button>`).join('')}</div><div class="dl">${days.map(d => `<span>${d.d.slice(0, 5)}</span>`).join('')}</div>`, 'c8', '', 'Oxirgi 14 kun. Kirgan, video tugatgan yoki test topshirganlar.')}
  ${panel('Navbatdagi ishlar', `<div class="list">${[[pend, 'sertifikat tasdiq kutmoqda', 'sertifikatlar', {}], [db.lessons.filter(l => !l.video).length, 'darsga video yuklanmagan', 'video', { v: 'yoq' }], [db.lessons.filter(l => !db.questions.some(q => q.lesson === l.id)).length, 'darsda test savoli yo‘q', 'darslar', {}], [cnt('tugagan'), 'talabaning muddati tugagan', 'talabalar', { st: 'tugagan' }]].filter(x => x[0]).map(x => `<div><b class="num" style="font-size:22px;width:36px">${x[0]}</b><span>${x[1]}</span><button type="button" class="link end" data-a="go" data-to="${x[2]}" data-v='${JSON.stringify(x[3])}'>Ochish</button></div>`).join('') || empty('Hozircha bajariladigan ish yo‘q.')}</div>`, 'c4')}</div>`;
};
P.talabalar = () => {
  const r = 'talabalar', q = norm(F(r, 'q')), g = F(r, 'g'), st = F(r, 'st'), pr = F(r, 'pr'), n = db.lessons.length;
  const rows = db.students.filter(s => (!q || norm(name(s) + ' ' + s.first + ' ' + s.last + ' ' + s.login).includes(q)) && (!g || (g === '-' ? !by(db.groups, s.group) : s.group === g)) && (!st || (st === 'jim' ? stOf(s) !== 'faol' : stOf(s) === st)) && (!pr || (pr === 'tugatgan' ? doneN(s) === n : pr === 'boshlamagan' ? !doneN(s) : doneN(s) && doneN(s) < n)));
  [...picked].forEach(id => by(db.students, id) || picked.delete(id));
  return head('Talabalar', 'Ochiq ro‘yxatdan o‘tish yo‘q. Hisobni faqat administrator yaratadi.', btn('import-students', 'Exceldan import', 'up') + btn('copy-table', 'Jadvaldan nusxa', 'copy')) +
  `<div class="bar">${inp(r, 'q', 'Ism yoki login')}${sel(r, 'g', [...groupsO(), ['-', 'Guruhsiz']], 'Barcha guruhlar')}${sel(r, 'st', [['jim', 'Faol bo‘lmaganlar'], ...Object.entries(ST).map(([k, v]) => [k, v[0]])], 'Barcha holatlar')}${sel(r, 'pr', [['tugatgan', 'Kursni tugatgan'], ['oqiyapti', 'O‘qiyapti'], ['boshlamagan', 'Boshlamagan']], 'Kurs bosqichi')}</div>
  ${picked.size ? `<div class="bulk"><b>${picked.size} talaba tanlandi</b>${btn('bulk-group', 'Guruhga biriktirish')}${btn('bulk-date', 'Muddat belgilash')}${btn('bulk-block', 'Bloklash')}${btn('bulk-none', 'Bekor qilish')}</div>` : ''}` +
  table(r, [
    { t: '', h: s => `<input type="checkbox" data-pick="${s.id}" aria-label="${h(name(s))}ni tanlash"${picked.has(s.id) ? ' checked' : ''}>`, th: '<input type="checkbox" data-pickall aria-label="Sahifadagilarni tanlash">' },
    { t: 'Talaba', v: name, h: who }, { t: 'Login', lo: 1, v: s => s.login }, { t: 'Guruh', v: s => gname(s.group) },
    { t: 'Progress', v: s => pct(prog(s)), s: prog, h: s => pbar(prog(s)) }, { t: 'Test', lo: 1, v: s => pct(tavg(s)), s: tavg },
    { t: 'Kirish muddati', v: s => date(s.expires), s: s => s.expires }, { t: 'Oxirgi faollik', lo: 1, v: s => ago(s.seen), s: s => s.seen || 0 },
    { t: 'Holat', v: s => ST[stOf(s)][0], h: s => tag(...ST[stOf(s)]) },
    { t: '', act: 1, h: s => ico('student-edit', 'Tahrirlash', 'edit', s.id) + ico('student-block', s.blocked ? 'Blokdan chiqarish' : 'Bloklash', s.blocked ? 'unlock' : 'lock', s.id) }
  ], rows, { sort: 1 });
};
P.guruhlar = () => head('Guruhlar', 'Talabalar soniga bossangiz, guruh ro‘yxati ochiladi.', btn('group', 'Guruh yaratish', 'plus', 'pri')) + table('guruhlar', [
  { t: 'Guruh', v: g => g.name, h: g => `<b>${h(g.name)}</b>` }, { t: 'Kurator', v: g => g.curator || '–' },
  { t: 'Talabalar', v: g => gs(g).length, h: g => `<button type="button" class="link" data-a="go" data-to="talabalar" data-v='${JSON.stringify({ g: g.id })}'>${gs(g).length} talaba</button>` },
  { t: 'Faol', v: g => gs(g).filter(s => stOf(s) === 'faol').length }, { t: 'O‘rtacha progress', v: g => pct(avg(gs(g).map(prog))), s: g => avg(gs(g).map(prog)), h: g => pbar(avg(gs(g).map(prog)) || 0) },
  { t: 'O‘rtacha test', v: g => pct(gt(g)), s: gt }, { t: '', act: 1, h: g => ico('group', 'Tahrirlash', 'edit', g.id) + ico('group-del', 'O‘chirish', 'del', g.id) }], db.groups, { none: 'Hali guruh yo‘q.' });
const gs = g => db.students.filter(s => s.group === g.id), gt = g => avg(gs(g).map(tavg).filter(v => v != null));
const CST = { faol: ['Faol', 'ok'], qoralama: ['Qoralama', ''], arxiv: ['Arxivda', 'warn'] };
P.kurslar = () => head('Kurslar', 'Har bir kursning boblari, darslari va testlari alohida.', btn('course', 'Kurs yaratish', 'plus', 'pri')) + db.courses.map(c => {
  const ch = db.chapters.filter(b => b.course === c.id), ls = db.lessons.filter(l => ch.some(b => b.id === l.chapter)), main = c.id === 'k1';
  return `<section class="panel"><div class="top"><div><h2>${h(c.name)}</h2><p>${h(c.about) || 'Tavsif yo‘q'}</p></div><div class="row">${tag(...CST[c.status])}${ico('course', 'Tahrirlash', 'edit', c.id)}${ico('course-del', 'O‘chirish', 'del', c.id)}</div></div>
  <dl class="kv" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))"><div><dt>Boblar</dt><dd>${ch.length}</dd></div><div><dt>Darslar</dt><dd>${ls.length}</dd></div><div><dt>Videosi tayyor</dt><dd>${ls.filter(l => l.video).length} / ${ls.length}</dd></div><div><dt>Test savollari</dt><dd>${db.questions.filter(q => ls.some(l => l.id === q.lesson)).length}</dd></div><div><dt>Kirish huquqi bor</dt><dd>${main ? db.students.filter(s => s.course).length : 0} talaba</dd></div></dl>
  <div class="row" style="margin-top:16px"><button type="button" class="btn" data-a="go" data-to="boblar" data-v='${JSON.stringify({ c: c.id })}'>Boblarni ochish</button></div></section>`; }).join('');
P.boblar = () => {
  const cid = by(db.courses, F('boblar', 'c'))?.id || db.courses[0]?.id, list = db.chapters.filter(c => c.course === cid);
  return head('Boblar', 'Talabalar boblarni shu tartibda o‘tadi.', btn('chapter', 'Bob qo‘shish', 'plus', 'pri')) + (db.courses.length > 1 ? `<div class="bar"><select id="f-c" data-f="c" aria-label="Kurs">${opt(db.courses.map(c => [c.id, c.name]), cid)}</select></div>` : '') +
  `<section class="panel">${list.map((c, i) => { const ls = db.lessons.filter(l => l.chapter === c.id), v = ls.length ? avg(db.students.map(s => ls.filter(l => s.comps[l.id]).length / ls.length * 100)) : 0;
    return `<div class="les"><span class="no">${i + 1}</span><div><h3>${h(c.name)}</h3><p class="mut sm">${h(c.about) || 'Tavsif kiritilmagan'}</p></div><div class="has row"><button type="button" class="link" data-a="go" data-to="darslar" data-v='${JSON.stringify({ ch: c.id })}'>${ls.length} dars</button>${pbar(v || 0)}</div><div>${ico('ch-up', 'Yuqoriga', 'up1', c.id, !i)}${ico('ch-down', 'Pastga', 'down', c.id, i === list.length - 1)}${ico('chapter', 'Tahrirlash', 'edit', c.id)}${ico('chapter-del', 'O‘chirish', 'del', c.id)}</div></div>`; }).join('') || empty('Bu kursda hali bob yo‘q.')}</section>`;
};
P.darslar = () => {
  const f = F('darslar', 'ch'), q = norm(F('darslar', 'q'));
  return head('Darslar', 'Keyingi dars oldingi video 90% ko‘rilgach ochiladi. Qulfni bosib, darsni ketma-ketlikdan chiqarish mumkin.', btn('lesson', 'Dars qo‘shish', 'plus', 'pri')) + `<div class="bar">${inp('darslar', 'q', 'Dars nomi')}${sel('darslar', 'ch', chO(), 'Barcha boblar')}</div>` +
  (db.chapters.filter(c => !f || c.id === f).map(c => { const all = db.lessons.filter(l => l.chapter === c.id), ls = all.filter(l => !q || norm(l.name).includes(q)); return q && !ls.length ? '' : panel(h(c.name), ls.map(l => { const i = all.indexOf(l), m = db.materials.filter(x => x.lesson === l.id).length, n = db.questions.filter(x => x.lesson === l.id).length;
    return `<div class="les"><span class="no">${i + 1}</span><b>${h(l.name)}</b><div class="has">${tag(l.video ? 'Video ' + dur(l.video.sec) : 'Video yo‘q', l.video ? 'ok' : 'bad')}${tag(m + ' material', m ? 'ok' : '')}${tag(n + ' savol', n ? 'ok' : 'warn')}</div><div>${ico('lesson-lock', l.locked ? 'Ketma-ket ochiladi. Bosilsa, erkin ochiladi' : 'Erkin ochiq. Bosilsa, ketma-ket bo‘ladi', l.locked ? 'lock' : 'unlock', l.id)}${ico('l-up', 'Yuqoriga', 'up1', l.id, !i)}${ico('l-down', 'Pastga', 'down', l.id, i === all.length - 1)}${ico('lesson', 'Tahrirlash', 'edit', l.id)}${ico('lesson-del', 'O‘chirish', 'del', l.id)}</div></div>`; }).join('') || empty('Bu bobda dars yo‘q.'), '', `<span class="mut sm">${all.length} dars</span>`); }).join('') || `<div class="panel">${empty('Dars topilmadi.', btn('clear', 'Filtrlarni tozalash'))}</div>`);
};
P.video = () => {
  const r = 'video', f = F(r, 'v'), ch = F(r, 'ch'), rows = lessonStat().filter(x => (!ch || x.l.chapter === ch) && (!f || (f === 'yoq' ? !x.l.video : !!x.l.video)));
  return head('Video boshqaruvi', 'Dars kamida 90% ko‘rilganda tugagan hisoblanadi. Buni haqiqiy tizimda server tekshiradi.') + `<div class="bar">${sel(r, 'ch', chO(), 'Barcha boblar')}${sel(r, 'v', [['bor', 'Video yuklangan'], ['yoq', 'Video yo‘q']], 'Barcha videolar')}</div>` + table(r, [
    { t: 'Dars', v: x => x.l.name, s: x => L().indexOf(x.l), h: x => `<b>${h(x.l.name)}</b><br><span class="mut sm">${h(chName(x.l.chapter))}</span>` },
    { t: 'Fayl', v: x => x.l.video?.file || 'Yuklanmagan', h: x => x.l.video ? h(x.l.video.file) : tag('Yuklanmagan', 'bad') },
    { t: 'Davomiyligi', v: x => x.l.video ? dur(x.l.video.sec) : '–', s: x => x.l.video?.sec }, { t: 'Hajmi', v: x => x.l.video ? x.l.video.mb + ' MB' : '–', s: x => x.l.video?.mb },
    { t: 'Tugatganlar', v: x => `${x.done} / ${x.of}`, s: x => x.done, h: x => pbar(x.of ? x.done / x.of * 100 : 0) },
    { t: '', act: 1, h: x => (blobs.has(x.l.id) ? ico('video-play', 'Ko‘rish', 'play', x.l.id) : '') + ico('unwatched', 'Tugatmaganlar ro‘yxati', 'users', x.l.id) + ico('video-up', x.l.video ? 'Videoni almashtirish' : 'Video yuklash', 'up', x.l.id) + ico('video-del', 'Videoni o‘chirish', 'del', x.l.id, !x.l.video) }
  ], rows, { size: 25 });
};
P.materiallar = () => {
  const r = 'materiallar', q = norm(F(r, 'q')), k = F(r, 'k'), ch = F(r, 'ch'), rows = db.materials.filter(m => (!q || norm(m.name).includes(q)) && (!k || m.kind === k) && (!ch || by(db.lessons, m.lesson)?.chapter === ch));
  return head('PDF va slaydlar', 'Bu materiallar ixtiyoriy: o‘qilmasa ham keyingi dars ochilaveradi.', btn('mat', 'Fayl yuklash', 'up', 'pri')) + `<div class="bar">${inp(r, 'q', 'Fayl nomi')}${sel(r, 'k', ['PDF', 'Slayd', 'Rasm'].map(x => [x, x]), 'Barcha turlar')}${sel(r, 'ch', chO(), 'Barcha boblar')}</div>` + table(r, [
    { t: 'Fayl', v: m => m.name, h: m => `<b>${h(m.name)}</b>` }, { t: 'Turi', v: m => m.kind, h: m => tag(m.kind) }, { t: 'Dars', v: m => lname(m.lesson), s: m => L().findIndex(l => l.id === m.lesson) }, { t: 'Hajmi', v: m => m.mb + ' MB', s: m => m.mb },
    { t: '', act: 1, h: m => ico('mat-edit', 'Nomi va darsini o‘zgartirish', 'edit', m.id) + ico('mat-del', 'O‘chirish', 'del', m.id) }], rows, { sort: 2 });
};
const TY = { bitta: 'Bitta javob', kop: 'Bir necha javob', togri: 'To‘g‘ri / noto‘g‘ri', klinik: 'Klinik holat', rasm: 'Rasmli savol' }, LV = { oson: ['Oson', 'ok'], orta: ['O‘rta', 'warn'], qiyin: ['Qiyin', 'bad'] };
const qmark = (r, k, v) => F(r, k) === v ? 'true' : 'false';
P.savollar = () => {
  const r = 'savollar', q = norm(F(r, 'q')), ch = F(r, 'ch'), le = F(r, 'le'), n = F(r, 'more', 10);
  const inCh = c => db.questions.filter(x => by(db.lessons, x.lesson)?.chapter === c).length;
  const rows = db.questions.filter(x => (!q || norm(x.text + x.opts.join(' ')).includes(q)) && (!ch || by(db.lessons, x.lesson)?.chapter === ch) && (!le || x.lesson === le) && (!F(r, 'ty') || x.type === F(r, 'ty')) && (!F(r, 'lv') || x.level === F(r, 'lv')));
  return head('Test bazasi', 'Savollar bob va dars bo‘yicha saqlanadi.', btn('import-q', 'Exceldan import', 'up') + btn('question', 'Savol qo‘shish', 'plus', 'pri')) + `<div class="qb"><aside class="panel tree" aria-label="Bob va darslar"><button type="button" data-a="tree" aria-pressed="${!ch}"><span>Barcha savollar</span><b class="num">${db.questions.length}</b></button>${db.chapters.map(c => `<button type="button" data-a="tree" data-ch="${c.id}" aria-pressed="${ch === c.id && !le}"><span>${h(c.name)}</span><b class="num">${inCh(c.id)}</b></button>${ch === c.id ? db.lessons.filter(l => l.chapter === c.id).map(l => `<button type="button" class="ls" data-a="tree" data-ch="${c.id}" data-le="${l.id}" aria-pressed="${qmark(r, 'le', l.id)}"><span>${h(l.name)}</span><b class="num">${db.questions.filter(x => x.lesson === l.id).length}</b></button>`).join('') : ''}`).join('')}</aside>
  <div><div class="bar">${inp(r, 'q', 'Savol matni')}${sel(r, 'ty', Object.entries(TY), 'Barcha turlar')}${sel(r, 'lv', Object.entries(LV).map(([k, v]) => [k, v[0]]), 'Barcha darajalar')}</div>${rows.slice(0, n).map(x => `<article class="q"><h3>${h(x.text)}</h3>${x.img ? `<img src="${h(x.img)}" alt="Savol rasmi">` : ''}<ol>${x.opts.map((o, i) => `<li${x.right.includes(i) ? ' class="y"' : ''}>${h(o)}</li>`).join('')}</ol>${x.why ? `<p class="mut sm">Izoh: ${h(x.why)}</p>` : ''}<div class="foot"><div class="row">${tag(...LV[x.level])}<span class="mut sm">${TY[x.type]} · ${h(chName(by(db.lessons, x.lesson)?.chapter))} · ${h(lname(x.lesson))}</span></div><div>${ico('question', 'Tahrirlash', 'edit', x.id)}${ico('q-copy', 'Nusxasini yaratish', 'copy', x.id)}${ico('q-del', 'O‘chirish', 'del', x.id)}</div></div></article>`).join('') || `<div class="panel">${empty('Bu yerda savol yo‘q.', btn('question', 'Savol qo‘shish', 'plus'))}</div>`}${rows.length > n ? btn('more', `Yana ko‘rsatish (${rows.length - n} ta qoldi)`) : rows.length ? `<p class="mut sm">${rows.length} ta savol</p>` : ''}</div></div>`;
};
P.natijalar = () => {
  const r = 'natijalar', q = norm(F(r, 'q')), g = F(r, 'g'), le = F(r, 'le'), ok = F(r, 'ok'), rows = db.attempts.filter(a => { const s = by(db.students, a.student); return s && (!q || norm(name(s) + ' ' + s.first + ' ' + s.last).includes(q)) && (!g || s.group === g) && (!le || a.lesson === le) && (!ok || (score(a) >= db.set.pass) === (ok === 'ha')); });
  return head('Test natijalari', `O‘tish balli ${db.set.pass}%. Reytingga faqat birinchi urinish kiradi.`, btn('copy-table', 'Jadvaldan nusxa', 'copy')) + `<div class="bar">${inp(r, 'q', 'Talaba ismi')}${sel(r, 'g', groupsO(), 'Barcha guruhlar')}${sel(r, 'le', lesO(), 'Barcha testlar')}${sel(r, 'ok', [['ha', 'O‘tgan'], ['yoq', 'O‘tmagan']], 'Barcha natijalar')}</div>` + table(r, [
    { t: 'Talaba', v: a => name(by(db.students, a.student)), h: a => who(by(db.students, a.student)) }, { t: 'Guruh', v: a => gname(by(db.students, a.student)?.group) }, { t: 'Test', v: a => lname(a.lesson), s: a => L().findIndex(l => l.id === a.lesson) }, { t: 'Urinish', v: a => a.no + '-urinish', s: a => a.no },
    { t: 'To‘g‘ri', v: a => a.ok }, { t: 'Noto‘g‘ri', lo: 1, v: a => a.total - a.ok }, { t: 'Natija', v: a => pct(score(a)), s: score, h: a => tag(pct(score(a)), score(a) >= db.set.pass ? 'ok' : 'bad') }, { t: 'Vaqt', v: a => dur(a.sec), s: a => a.sec }, { t: 'Sana', v: a => `${date(a.at)} ${time(a.at)}`, s: a => a.at }], rows, { sort: 8, dir: -1 });
};
function rank(r, title, sub, rows, cols, f) {
  const p = F(r, 'p', 'oy'); rows.forEach((x, i) => x.i = i + 1);
  return head(title, sub, btn(f, 'Formulani sozlash', 'gear') + btn('copy-table', 'Jadvaldan nusxa', 'copy')) + `<div class="bar">${seg(r, 'p', [['hafta', 'Hafta'], ['oy', 'Oy'], ['jami', 'Umumiy']], 'oy')}${sel(r, 'g', groupsO(), 'Barcha guruhlar')}</div>` +
  (rows.length > 2 ? `<div class="pod">${rows.slice(0, 3).map((x, i) => `<button type="button" class="p${i + 1}" data-a="student" data-id="${x.s.id}"><span class="rk t">${i + 1}</span><span><strong>${h(name(x.s))}</strong><span class="mut sm">${h(gname(x.s.group))}</span></span><b class="v num">${fmtV(x.v)}</b></button>`).join('')}</div>` : '') +
  table(r, [{ t: 'O‘rin', v: x => x.i, h: x => `<span class="rk ${x.i < 4 ? 't' : ''}">${x.i}</span>` }, { t: 'Talaba', v: x => name(x.s), h: x => who(x.s) }, { t: 'Guruh', v: x => gname(x.s.group) }, ...cols, { t: 'Ball', v: x => fmtV(x.v), s: x => x.v, h: x => `<b class="num">${fmtV(x.v)}</b>` }], rows, { size: 20, none: 'Bu davrda natija yo‘q.' });
}
const fmtV = v => Number.isInteger(v) ? v : v.toFixed(1);
P['test-reyting'] = () => rank('test-reyting', 'Test reytingi', 'Faqat bilim natijalari. Qayta urinishlar ko‘rsatiladi, lekin ballga ta’sir qilmaydi.', testRank(F('test-reyting', 'p', 'oy'), F('test-reyting', 'g')), [{ t: 'Testlar', v: x => x.n }, { t: 'Birinchi urinish', v: x => pct(x.a), s: x => x.a }, { t: 'Qayta urinish', v: x => x.re }, { t: 'Yakuniy imtihon', v: x => x.s.exam ? pct(x.s.exam) : 'Topshirmagan', s: x => x.s.exam || 0 }], 'w-test');
P['faollik-reyting'] = () => rank('faollik-reyting', 'O‘quv faolligi reytingi', 'Tugatilgan ish hisoblanadi. Tizimda turish yoki kitob ochish ball bermaydi.', actRank(F('faollik-reyting', 'p', 'oy'), F('faollik-reyting', 'g')), [{ t: 'Videolar', v: x => x.vid }, { t: 'Tugatilgan darslar', v: x => x.les }, { t: 'Faol kunlar', v: x => x.d }, { t: 'O‘z vaqtida', v: x => x.onT }], 'w-act');
const hb = (t, v, gold, tip) => `<div class="hb" data-tip="${h(tip || t + ': ' + pct(v))}"><span>${t}</span><i class="${gold ? 'gold' : ''}" style="--p:${v || 0}%"></i><b class="num">${pct(v)}</b></div>`;
P.analitika = () => {
  const r = 'analitika', g = F(r, 'g'), ch = F(r, 'ch'), S = db.students.filter(s => !g || s.group === g), ls = lessonStat(S).filter(x => !ch || x.l.chapter === ch), tested = ls.filter(x => x.a != null), hard = [...tested].sort((a, b) => a.a - b.a).slice(0, 6);
  const bch = db.chapters.map(c => { const x = lessonStat(S).filter(y => y.l.chapter === c.id && y.a != null); return [c, avg(x.map(y => y.a))]; }).filter(x => x[1] != null), worst = [...bch].sort((a, b) => a[1] - b[1])[0];
  const low = S.filter(s => !s.blocked).sort((a, b) => prog(a) - prog(b)).slice(0, 6), away = S.filter(s => s.seen && Date.now() - s.seen > db.set.inactive * DAY).sort((a, b) => a.seen - b.seen).slice(0, 6), act = actRank('oy', g).slice(0, 6), am = act[0]?.v || 1;
  const li = (a, f) => `<div class="list">${a.map(s => `<div>${who(s)}<span class="end mut">${f(s)}</span></div>`).join('') || empty('Bunday talaba yo‘q.')}</div>`;
  return head('Analitika', 'Kimga yordam kerakligi va qaysi mavzu qiyin kelayotgani.', btn('copy-report', 'Hisobotdan nusxa', 'copy')) + `<div class="bar">${sel(r, 'g', groupsO(), 'Barcha guruhlar')}${sel(r, 'ch', chO(), 'Barcha boblar')}</div>
  <div class="grid">${panel('Eng qiyin testlar', hard.map((x, i) => hb(h(x.l.name), x.a, !i)).join('') || empty('Test natijasi yo‘q.'), 'c6', '', 'Birinchi urinishdagi o‘rtacha natija, eng pasti yuqorida')}${panel('Boblar bo‘yicha test natijasi', bch.map(([c, v]) => hb(h(c.name), v, c === worst?.[0])).join('') || empty('Test natijasi yo‘q.'), 'c6', '', worst ? `Xato eng ko‘p: ${h(worst[0].name)}` : '')}</div>
  <div class="grid">${panel('Guruhlar o‘zlashtirishi', db.groups.map(x => hb(h(x.name), avg(gs(x).map(prog)))).join(''), 'c6', '', 'Kurs progressining o‘rtachasi')}${panel('Eng ko‘p tugatilgan darslar', [...ls].sort((a, b) => b.done - a.done).slice(0, 6).map(x => hb(h(x.l.name), x.of ? x.done / x.of * 100 : 0, 0, `${x.done} / ${x.of} talaba`)).join(''), 'c6', '', 'Videoni tugatgan talabalar ulushi')}</div>
  <div class="grid">${panel('Eng faol talabalar', `<div class="list">${act.map(x => `<div>${who(x.s)}<b class="end num">${x.v} ball</b></div>`).join('') || empty('Bu oyda faollik yo‘q.')}</div>`, 'c4', '', 'Oxirgi 30 kun')}${panel('Kam o‘qiyotganlar', li(low, s => pct(prog(s))), 'c4', '', 'Kurs progressi eng past')}${panel('Uzoq kirmaganlar', li(away, s => ago(s.seen)), 'c4', '', `${db.set.inactive} kundan ortiq`)}</div>`;
};
P.elonlar = () => head('E’lonlar', 'Chiqarilgan e’lon talabaning bosh sahifasida ko‘rinadi.', btn('news', 'E’lon yaratish', 'plus', 'pri')) + ([...db.news].sort((a, b) => b.pin - a.pin || b.at - a.at).map(n => `<section class="panel"><div class="top"><div><h2>${h(n.title)}</h2><p>${date(n.at)} · ${n.to ? h(gname(n.to)) + ' guruhi' : 'Barcha talabalar'}</p></div><div class="row">${n.pin ? tag('Yuqoriga qadalgan', 'warn') : ''}${n.status === 'elon' ? tag('Chiqarilgan', 'ok') : tag('Qoralama')}</div></div><p style="max-width:70ch">${h(n.text)}</p><div class="row" style="margin-top:12px">${n.status === 'elon' ? btn('news-hide', 'Qoralamaga qaytarish', '', '', n.id) : btn('news-pub', 'Chiqarish', '', 'pri', n.id)}${ico('news-pin', n.pin ? 'Qadashni bekor qilish' : 'Yuqoriga qadash', 'pin', n.id)}${ico('news', 'Tahrirlash', 'edit', n.id)}${ico('news-del', 'O‘chirish', 'del', n.id)}</div></section>`).join('') || `<div class="panel">${empty('Hali e’lon yo‘q.')}</div>`);
const eligible = () => db.students.filter(s => db.lessons.length && doneN(s) === db.lessons.length && (tavg(s) || 0) >= db.set.pass && !db.certs.some(c => c.student === s.id));
P.sertifikatlar = () => { const e = eligible(); return head('Sertifikatlar', `Shart: barcha darslar tugagan va o‘rtacha test natijasi kamida ${db.set.pass}%. ${db.set.certAuto ? 'Avtomatik berish yoqilgan.' : 'Har birini administrator tasdiqlaydi.'}`) +
  panel('Tasdiq kutayotganlar', `<div class="list">${e.map(s => `<div><span class="av">${h(ini(s))}</span><span>${who(s)}<br><span class="mut sm">Test ${pct(tavg(s))}, imtihon ${s.exam ? pct(s.exam) : 'yo‘q'}</span></span><span class="end">${btn('cert-ok', 'Tasdiqlash', '', 'pri', s.id)}</span></div>`).join('') || empty('Hozir kutayotgan talaba yo‘q.')}</div>`, '', e.length > 1 ? btn('cert-all', 'Hammasini tasdiqlash') : '') +
  `<h2 style="margin:24px 0 12px">Berilgan sertifikatlar</h2>` + table('sertifikatlar', [{ t: 'Raqam', v: c => c.no }, { t: 'Talaba', v: c => name(by(db.students, c.student)), h: c => who(by(db.students, c.student)) }, { t: 'Berilgan sana', v: c => date(c.at), s: c => c.at }, { t: '', act: 1, h: c => ico('cert-view', 'Ko‘rish', 'eye', c.id) + ico('cert-del', 'Bekor qilish', 'del', c.id) }], db.certs, { none: 'Hali sertifikat berilmagan.' }); };
P.sozlamalar = () => { const s = db.set, num = (k, t, a, b, u) => `<label class="f">${t}<input id="s-${k}" name="${k}" type="number" min="${a}" max="${b}" value="${s[k]}" required><small>${u}</small></label>`; return head('Sozlamalar', '') + `<form id="setform" class="grid">
  ${panel('Test qoidalari', `<div class="two">${num('count', 'Savollar soni', 1, 100, 'bitta testda')}${num('minutes', 'Davomiyligi', 1, 180, 'daqiqa')}${num('pass', 'O‘tish balli', 1, 100, 'foiz')}${num('tries', 'Urinishlar soni', 1, 10, 'bitta talaba uchun')}</div><label class="f" style="margin-top:14px">To‘g‘ri javoblarni ko‘rsatish<select id="s-show" name="show">${opt([['topshirgach', 'Test topshirilgach'], ['otgach', 'Testdan o‘tgach'], ['hech', 'Ko‘rsatilmasin']], s.show)}</select></label><label class="ck"><input type="checkbox" id="s-shuffle" name="shuffle"${s.shuffle ? ' checked' : ''}>Savollar tartibini aralashtirish</label>`, 'c6')}
  ${panel('O‘qish va sertifikat', `<p class="note">Videoni majburiy ko‘rish chegarasi 90%. Bu qat’iy qoida, shu sabab o‘zgartirib bo‘lmaydi.</p><div style="margin-top:14px">${num('inactive', 'Nofaol hisoblash muddati', 1, 90, 'kun kirmasa, talaba nofaol bo‘ladi')}</div><label class="ck" style="margin-top:8px"><input type="checkbox" id="s-certAuto" name="certAuto"${s.certAuto ? ' checked' : ''}>Sertifikatni shart bajarilganda avtomatik berish</label><div class="row" style="margin-top:14px"><button class="btn pri">Sozlamalarni saqlash</button></div>`, 'c6')}</form>
  ${panel('O‘zgarishlar jurnali', `<div class="list">${db.log.slice(0, F('sozlamalar', 'more', 10)).map(l => `<div><span>${h(l.t)}</span><span class="end mut sm">${date(l.at)} ${time(l.at)}</span></div>`).join('')}</div>${db.log.length > F('sozlamalar', 'more', 10) ? btn('more', 'Yana ko‘rsatish') : ''}`, '', '', 'Administrator bajargan amallar')}
  ${panel('Namunaviy ma’lumotlar', `<p class="mut" style="margin-bottom:12px">Prototipdagi barcha o‘zgarishlarni o‘chirib, boshlang‘ich namunaga qaytaradi.</p>${btn('reset', 'Boshlang‘ich holatga qaytarish', '', 'red')}`)}`; };

/* ---------- Menyu va chizish ---------- */
const MENU = [['bosh', 'Bosh sahifa', 'home'], ['talabalar', 'Talabalar', 'users'], ['guruhlar', 'Guruhlar', 'group'], ['kurslar', 'Kurslar', 'book'], ['boblar', 'Boblar', 'layers'], ['darslar', 'Darslar', 'list'], ['video', 'Video boshqaruvi', 'play'], ['materiallar', 'PDF va slaydlar', 'file'], ['savollar', 'Test bazasi', 'help'], ['natijalar', 'Test natijalari', 'check'], ['test-reyting', 'Test reytingi', 'cup'], ['faollik-reyting', 'Faollik reytingi', 'pulse'], ['analitika', 'Analitika', 'chart'], ['elonlar', 'E’lonlar', 'horn'], ['sertifikatlar', 'Sertifikatlar', 'award'], ['sozlamalar', 'Sozlamalar', 'gear']];
const ICON = { home: 'M3 11 12 3l9 8M5 10v10h14V10M10 20v-6h4v6', users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 0 1 0 7M18 15.500c2.500.6 4 2.500 4 5.500', group: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', book: 'M4 5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 2h14v-4', layers: 'm12 3 9 5-9 5-9-5zM3 13l9 5 9-5', list: 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01', play: 'M3 5h18v14H3zM10 9l5 3-5 3z', file: 'M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7', help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M9.500 9a2.500 2.500 0 1 1 3.500 2.500c-.8.400-1 1-1 2M12 17h.01', check: 'M9 4H5v17h14V4h-4M9 2h6v4H9zM8 14l3 3 5-6', cup: 'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 21h8M9 21c0-2 1-3 3-3s3 1 3 3', pulse: 'M2 12h5l3-8 4 16 3-8h5', chart: 'M4 3v18h17M8 17v-5M13 17V7M18 17v-8', horn: 'M3 10v4h4l9 5V5l-9 5zM20 9v6M7 14l1 6h3l-1-5', award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12M8.500 14 7 22l5-3 5 3-1.500-8', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M8 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5', menu: 'M4 6h16M4 12h16M4 18h16', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l5 5', plus: 'M12 5v14M5 12h14', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', del: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', unlock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 7.500-2', up: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4', copy: 'M9 9h12v12H9zM5 15H3V3h12v2', left: 'm15 5-7 7 7 7', right: 'm9 5 7 7-7 7', up1: 'm5 15 7-7 7 7', down: 'm5 9 7 7 7-7', x: 'M6 6l12 12M18 6 6 18', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', pin: 'M9 3h6l-1 7 4 4H6l4-4zM12 14v7', key: 'M8 19a5 5 0 1 0 0-10 5 5 0 0 0 0 10M11.500 10.500 20 2M16 6l3 3' };
document.body.insertAdjacentHTML('afterbegin', `<svg hidden>${Object.entries(ICON).map(([k, d]) => `<symbol id="i-${k}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('')}</svg>`);
const route = () => { const r = location.hash.slice(1); return P[r] ? r : 'bosh'; };
function render() {
  const r = route(), a = document.activeElement, id = a?.id, pos = a?.selectionStart, n = eligible().length;
  $('#menu').innerHTML = MENU.map(([k, t, i]) => `<a href="#${k}"${k === r ? ' aria-current="page"' : ''}>${ic(i)}${t}${k === 'sertifikatlar' && n ? `<em aria-label="${n} ta kutmoqda">${n}</em>` : ''}</a>${['bosh', 'guruhlar', 'materiallar', 'analitika'].includes(k) ? '<hr>' : ''}`).join('');
  $('#main').innerHTML = P[r]();
  if (id && !document.contains(a)) { const e = document.getElementById(id); if (e) { e.focus(); try { e.setSelectionRange(pos, pos); } catch { } } }
}
function go(r, v = {}) { V[r] = v; if (route() === r) nav(); else location.hash = r; }
function nav() { document.body.classList.remove('nav'); $('#tip').hidden = true; picked.clear(); render(); scrollTo(0, 0); $('#main h1')?.focus({ preventScroll: true }); }
addEventListener('hashchange', nav);

/* ---------- Oynalar ---------- */
const dlg = $('#dlg'); let onOk;
function open(title, body, o = {}) {
  onOk = o.ok; dlg.className = o.cls || '';
  dlg.innerHTML = `<form novalidate><div class="dh"><h2 id="dt">${title}</h2><button type="button" class="icon" data-a="close" aria-label="Yopish">${ic('x')}</button></div><div class="db">${body}<p class="err" role="alert" hidden></p></div>${o.foot || (o.ok ? `<div class="df">${btn('close', 'Bekor qilish')}<button class="btn ${o.red ? 'solidred' : 'pri'}">${o.yes || 'Saqlash'}</button></div>` : '')}</form>`;
  dlg.setAttribute('aria-labelledby', 'dt'); if (!dlg.open) dlg.showModal(); dlg.querySelector('.db input:not([type=checkbox]),.db textarea')?.focus();
}
const fail = t => { const e = dlg.querySelector('.err'); e.textContent = t; e.hidden = false; e.scrollIntoView({ block: 'nearest' }); return false; };
const close = () => dlg.close();
// 'close' kechikib keladi: orada yangi oyna ochilgan bo'lsa, tegilmaydi
dlg.addEventListener('close', () => { if (dlg.open) return; dlg.querySelector('video')?.pause(); dlg.innerHTML = ''; });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'setform') { const bad = [...f.elements].find(x => !x.checkValidity()); if (bad) { bad.focus(); return toast('Qiymat ruxsat etilgan oraliqda bo‘lsin: ' + bad.min + '–' + bad.max); }
    return mut('Sozlamalar saqlandi', () => { for (const k of ['count', 'minutes', 'pass', 'tries', 'inactive']) db.set[k] = +f.elements[k].value; db.set.show = f.elements.show.value; db.set.shuffle = f.elements.shuffle.checked; db.set.certAuto = f.elements.certAuto.checked; if (db.set.certAuto) eligible().forEach(issue); }); }
  if (onOk) { const d = Object.fromEntries(new FormData(f)); await onOk(d, f); }
});
const ask = (t, body, yes, fn) => open(t, `<p>${body}</p>`, { yes, red: 1, ok: () => { close(); fn(); } });
const fld = (k, t, v = '', o = '', hint = '') => `<label class="f">${t}<input id="d-${k}" name="${k}" value="${h(v)}" ${o}>${hint ? `<small>${hint}</small>` : ''}</label>`;
const slc = (k, t, list, v, first) => `<label class="f">${t}<select id="d-${k}" name="${k}">${opt(list, v, first)}</select></label>`;
const cred = (list, t) => open(t, `<p class="note">Parol faqat hozir ko‘rinadi. Keyin uni ko‘rib bo‘lmaydi, faqat yangisini o‘rnatish mumkin. Talaba birinchi kirishda parolni almashtiradi.</p><div class="cred" id="cred">${list.map(x => h(`Talaba: ${x.n}\nLogin: ${x.l}\nParol: ${x.p}`)).join('\n\n')}</div>`, { foot: `<div class="df">${btn('copy-cred', 'Nusxa olish', 'copy')}${btn('close', 'Tayyor', '', 'pri')}</div>` });
const freeLogin = (l, id) => !db.students.some(s => s.login === l && s.id !== id);
function studentForm(id) {
  const s = by(db.students, id), e = s?.expires || Date.now() + 180 * DAY; let touched = !!s;
  open(s ? 'Talabani tahrirlash' : 'Yangi talaba', `<div class="two">${fld('first', 'Ism', s?.first, 'autocomplete="off"')}${fld('last', 'Familiya', s?.last, 'autocomplete="off"')}</div>
  <label class="f">Login<span class="withb"><input id="d-login" name="login" value="${h(s?.login)}" autocomplete="off" autocapitalize="none"><button type="button" class="btn" id="mk">Yaratish</button></span><small>Ism va familiyadan tuziladi, takrorlanmaydi</small></label>
  ${s ? '' : `<label class="f">Vaqtinchalik parol<span class="withb"><input id="d-pass" name="pass" value="${mkPass()}" autocomplete="off" readonly><button type="button" class="btn" id="mp">Yangilash</button></span><small>Birinchi kirishda almashtiriladi</small></label>`}
  ${slc('group', 'Guruh', groupsO(), s?.group, 'Guruhsiz')}<label class="ck"><input type="checkbox" id="d-course" name="course"${!s || s.course ? ' checked' : ''}>“${h(db.courses[0]?.name)}” kursiga kirish huquqi</label>
  <div class="f"><label class="f">Kirish muddati<input id="d-exp" name="exp" type="date" value="${iso(e)}"></label><span class="row">${[3, 6, 12].map(m => `<button type="button" class="btn" data-m="${m}">${m} oy</button>`).join('')}</span></div>`, { yes: s ? 'Saqlash' : 'Hisob yaratish', ok: d => {
    d.first = d.first.trim(); d.last = d.last.trim(); d.login = d.login.trim().toLowerCase();
    if (!d.first || !d.last) return fail('Ism va familiyani kiriting.'); if (!/^[a-z0-9._-]{3,40}$/.test(d.login)) return fail('Login kamida 3 belgi bo‘lsin: lotin harfi, raqam, nuqta yoki chiziqcha.');
    if (!freeLogin(d.login, id)) return fail('Bu login band. “Yaratish” tugmasi bo‘sh login topadi.'); if (!d.exp) return fail('Kirish muddatini tanlang.');
    const o = { first: d.first, last: d.last, login: d.login, group: d.group, course: !!d.course, expires: endOf(d.exp) }; close();
    if (s) mut(`${name(o)} ma’lumotlari yangilandi`, () => Object.assign(by(db.students, id), o));
    else { mut(`${name(o)} qo‘shildi`, () => db.students.push({ id: uid('t'), ...o, blocked: false, seen: null, fresh: true, created: Date.now(), comps: {}, cur: 0, exam: null })); cred([{ n: name(o), l: d.login, p: d.pass }], 'Hisob yaratildi'); }
  } });
  const mk = () => $('#d-login').value = mkLogin($('#d-first').value, $('#d-last').value, db.students.filter(x => x.id !== id));
  $('#mk').onclick = mk; $('#d-login').oninput = () => touched = true; for (const k of ['first', 'last']) $('#d-' + k).oninput = () => touched || mk();
  if (!s) $('#mp').onclick = () => $('#d-pass').value = mkPass();
  $$('#dlg [data-m]').forEach(b => b.onclick = () => { const t = new Date(); t.setMonth(t.getMonth() + +b.dataset.m); $('#d-exp').value = iso(t); });
}
function profile(id) {
  const s = by(db.students, id); if (!s) return; const pos = l => { const i = l.findIndex(x => x.s.id === id); return i < 0 ? '–' : `${i + 1}-o‘rin`; }, at = db.attempts.filter(a => a.student === id).sort((a, b) => b.at - a.at);
  open(h(name(s)), `<div class="row">${tag(...ST[stOf(s)])}${s.fresh ? tag('Parol hali almashtirilmagan', 'warn') : ''}</div>
  <dl class="kv">${[['Login', s.login], ['Guruh', gname(s.group)], ['Kursga kirish', s.course ? 'Ochiq' : 'Yopiq'], ['Kirish muddati', date(s.expires)], ['Oxirgi faollik', ago(s.seen)], ['Qo‘shilgan sana', date(s.created)], ['Test reytingi', pos(testRank('jami'))], ['Faollik reytingi', pos(actRank('jami'))]].map(([a, b]) => `<div><dt>${a}</dt><dd>${h(b)}</dd></div>`).join('')}</dl>
  <div class="row">${btn('student-edit', 'Tahrirlash', 'edit', '', id)}${btn('student-pass', 'Parolni tiklash', 'key', '', id)}${btn('student-block', s.blocked ? 'Blokdan chiqarish' : 'Bloklash', s.blocked ? 'unlock' : 'lock', '', id)}${btn('student-del', 'O‘chirish', 'del', 'red', id)}</div>
  <div><h3>Boblar bo‘yicha video progress</h3>${db.chapters.map(c => { const l = db.lessons.filter(x => x.chapter === c.id); return l.length ? hb(h(c.name), l.filter(x => s.comps[x.id]).length / l.length * 100) : ''; }).join('')}<p class="mut sm">Jami ${doneN(s)} / ${db.lessons.length} dars. O‘rtacha video progress ${pct(vprog(s))}.</p></div>
  <div><h3>So‘nggi testlar, o‘rtacha ${pct(tavg(s))}</h3><div class="list">${at.slice(0, 6).map(a => `<div><span>${h(lname(a.lesson))}<br><span class="mut sm">${a.no}-urinish, ${date(a.at)}</span></span><span class="end">${tag(pct(score(a)), score(a) >= db.set.pass ? 'ok' : 'bad')}</span></div>`).join('') || '<p class="mut">Hali test topshirmagan.</p>'}</div></div>`, { cls: 'side' });
}
function questionForm(id) {
  const q = by(db.questions, id), r = V.savollar || {}, st = q ? structuredClone(q) : { type: 'bitta', level: 'orta', text: '', opts: ['', '', '', ''], right: [], why: '', img: '', lesson: r.le || L().find(l => l.chapter === r.ch)?.id || L()[0]?.id };
  if (!L().length) return toast('Avval dars qo‘shing');
  open(q ? 'Savolni tahrirlash' : 'Yangi savol', `<div class="two">${slc('type', 'Savol turi', Object.entries(TY), st.type)}${slc('level', 'Qiyinlik darajasi', Object.entries(LV).map(([k, v]) => [k, v[0]]), st.level)}</div>${slc('lesson', 'Bob va dars', lesO(), st.lesson)}<label class="f">Savol matni<textarea id="d-text" name="text">${h(st.text)}</textarea></label>
  <div class="f"><span>Rasm (ixtiyoriy)</span><div id="im"></div></div><div class="f"><span>Javoblar. To‘g‘risini belgilang</span><div id="ops" class="f"></div></div><label class="f">Izoh<textarea id="d-why" name="why">${h(st.why)}</textarea><small>Talabaga test topshirgach ko‘rsatiladi</small></label>`, { cls: 'wide', yes: q ? 'Saqlash' : 'Savolni qo‘shish', ok: d => {
    const keep = st.opts.map((o, i) => [o.trim(), st.right.includes(i)]).filter(x => x[0]);
    if (st.opts.some((o, i) => !o.trim() && st.right.includes(i))) return fail('To‘g‘ri deb belgilangan javob bo‘sh.');
    if (!d.text.trim()) return fail('Savol matnini kiriting.'); if (keep.length < 2) return fail('Kamida ikkita javob kiriting.'); if (!keep.some(x => x[1])) return fail('To‘g‘ri javobni belgilang.'); if (d.type === 'rasm' && !st.img) return fail('Rasmli savol uchun rasm yuklang.');
    const o = { type: d.type, level: d.level, lesson: d.lesson, text: d.text.trim(), why: d.why.trim(), img: st.img, opts: keep.map(x => x[0]), right: keep.flatMap((x, i) => x[1] ? [i] : []) }; close();
    mut(q ? 'Savol yangilandi' : 'Savol qo‘shildi', () => q ? Object.assign(by(db.questions, id), o) : db.questions.unshift({ id: uid('s'), ...o }));
  } });
  const ops = () => { const many = st.type === 'kop', tf = st.type === 'togri';
    $('#ops').innerHTML = st.opts.map((o, i) => `<div class="op"><input type="${many ? 'checkbox' : 'radio'}" name="rt" data-i="${i}" aria-label="${'ABCDE'[i]} javob to‘g‘ri"${st.right.includes(i) ? ' checked' : ''}><span>${'ABCDE'[i]}</span><input value="${h(o)}" data-o="${i}" aria-label="${'ABCDE'[i]} javob"${tf ? ' readonly' : ''}>${!tf && st.opts.length > 2 ? `<button type="button" class="icon" data-x="${i}" aria-label="${'ABCDE'[i]} javobni olib tashlash">${ic('x')}</button>` : ''}</div>`).join('') + (!tf && st.opts.length < 5 ? `<button type="button" class="btn" id="ao">${ic('plus')}Javob qo‘shish</button>` : '');
    $$('#ops [data-o]').forEach(e => e.oninput = () => st.opts[e.dataset.o] = e.value);
    $$('#ops [data-i]').forEach(e => e.onchange = () => { const i = +e.dataset.i; st.right = many ? (e.checked ? [...st.right, i] : st.right.filter(x => x !== i)) : [i]; });
    $$('#ops [data-x]').forEach(e => e.onclick = () => { const i = +e.dataset.x; st.opts.splice(i, 1); st.right = st.right.filter(x => x !== i).map(x => x > i ? x - 1 : x); ops(); });
    if ($('#ao')) $('#ao').onclick = () => { st.opts.push(''); ops(); $$('#ops [data-o]').at(-1).focus(); }; };
  $('#d-type').onchange = e => { const was = st.type; st.type = e.target.value; if (st.type === 'togri') { st.opts = ['To‘g‘ri', 'Noto‘g‘ri']; st.right = []; } else if (was === 'togri') { st.opts = ['', '', '', '']; st.right = []; } else if (st.type !== 'kop') st.right = st.right.slice(0, 1); ops(); };
  const im = () => { $('#im').innerHTML = st.img ? `<div class="row"><img src="${h(st.img)}" alt="Tanlangan rasm" style="max-height:120px;max-width:200px;border-radius:8px"><button type="button" class="btn" id="ix">Rasmni olib tashlash</button></div>` : '<input type="file" id="if" accept="image/png,image/jpeg,image/webp" aria-label="Rasm tanlash">';
    if ($('#ix')) $('#ix').onclick = () => { st.img = ''; im(); }; else $('#if').onchange = async e => { try { st.img = await shrink(e.target.files[0]); im(); } catch { fail('Rasmni o‘qib bo‘lmadi. PNG yoki JPG tanlang.'); } }; };
  ops(); im();
}
async function shrink(file) { const b = await createImageBitmap(file), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82); }

/* ---------- Excel import ----------
   Fayl brauzerning o'zida o'qiladi. Ishlab chiqarishda import serverda ham qayta tekshirilishi shart. */
const loadXlsx = () => window.XLSX ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
function importer(title, colsT, sample, parse, commit) {
  let good = [];
  open(title, `<ol style="margin:0;padding-left:20px"><li>Ustun nomlarini nusxalab, Excelga qo‘ying.</li><li>Jadvalni to‘ldiring.</li><li>Faylni tanlang yoki kataklarni shu yerga qo‘ying.</li></ol><div class="cred" style="font-size:13px">${colsT.join(' | ')}</div><div><button type="button" class="btn" id="hc">${ic('copy')}Ustun nomlari va namuna qator</button></div>
  <label class="f">Excel fayl (.xlsx, .xls, .csv)<input type="file" id="xf" accept=".xlsx,.xls,.csv"></label><label class="f">Yoki Exceldan qo‘yish<textarea id="xp" placeholder="Kataklarni ustun nomlari bilan birga qo‘ying"></textarea></label><div id="xr" aria-live="polite"></div>`, { cls: 'wide', yes: 'Import qilish', ok: () => good.length ? commit(good) : fail('Import uchun to‘g‘ri qator yo‘q.') });
  $('#hc').onclick = () => copy(tsv([colsT, sample]));
  const show = rows => {
    rows = rows.filter(r => r.some(c => String(c ?? '').trim())); const hd = (rows.shift() || []).map(norm), at = colsT.map(c => hd.indexOf(norm(c))); good = []; const bad = [];
    if (at[0] < 0 || at[1] < 0) { $('#xr').innerHTML = `<p class="err">Birinchi qatorda “${colsT[0]}” va “${colsT[1]}” ustunlari topilmadi.</p>`; return; }
    rows.forEach((r, i) => { const o = parse(at.map(k => k < 0 ? '' : String(r[k] ?? '').trim()), good); typeof o === 'string' ? bad.push(`${i + 2}-qator: ${o}`) : good.push(o); });
    $('#xr').innerHTML = `<p><b>${good.length} ta qator tayyor</b>${bad.length ? `, ${bad.length} tasida xato bor` : ''}</p>${bad.length ? `<p class="err" style="white-space:pre-line;margin-top:8px">${h(bad.slice(0, 8).join('\n'))}${bad.length > 8 ? '\n…' : ''}</p>` : ''}`;
  };
  $('#xp').oninput = e => e.target.value.trim() ? show(e.target.value.split(/\r?\n/).map(l => l.split('\t'))) : ($('#xr').innerHTML = '', good = []);
  $('#xf').onchange = async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 5e6) return fail('Fayl 5 MB dan kichik bo‘lsin.'); try { await loadXlsx(); const b = XLSX.read(await f.arrayBuffer()); show(XLSX.utils.sheet_to_json(b.Sheets[b.SheetNames[0]], { header: 1, raw: false, defval: '' })); } catch { fail('Faylni o‘qib bo‘lmadi. Kataklarni nusxalab, pastdagi maydonga qo‘ying.'); } };
}
const order = (list, id, d, same) => { const peers = list.filter(same), i = peers.findIndex(x => x.id === id), b = peers[i + d]; if (!b) return; const x = list.findIndex(o => o.id === id), y = list.indexOf(b);[list[x], list[y]] = [list[y], list[x]]; };
const issue = s => { const n = Math.max(0, ...db.certs.map(c => +c.no.slice(-4))) + 1; db.certs.push({ id: uid('c'), no: 'ANT-AP-' + String(n).padStart(4, '0'), student: s.id, at: Date.now() }); };
const mb = f => Math.max(.1, Math.round(f.size / 1e5) / 10);
function weights(key, title, rows, sub) { open(title, `<p class="mut">${sub}</p><div class="two">${rows.map(([k, t]) => fld(k, t, db.set[key][k], 'type="number" min="0" max="100"')).join('')}</div>`, { ok: d => { const v = Object.fromEntries(rows.map(([k]) => [k, +d[k]])); if (Object.values(v).some(x => !(x >= 0 && x <= 100))) return fail('Qiymatlar 0 dan 100 gacha bo‘lsin.'); if (!Object.values(v).some(Boolean)) return fail('Kamida bitta ko‘rsatkich 0 dan katta bo‘lsin.'); close(); mut(title + ' yangilandi', () => db.set[key] = v); } }); }

/* ---------- Amallar ---------- */
const A = {
  nav: () => document.body.classList.toggle('nav'), close, go: (_, b) => go(b.dataset.to, JSON.parse(b.dataset.v || '{}')),
  set: (_, b) => { V[route()] = { ...V[route()], [b.dataset.k]: b.dataset.v, page: 0 }; render(); }, clear: () => { V[route()] = {}; render(); },
  sort: (_, b) => { const r = route(), v = V[r] ??= {}, k = +b.dataset.k, on = b.closest('th').getAttribute('aria-sort'); v.dir = on === 'ascending' ? -1 : 1; v.sort = k; v.page = 0; render(); },
  page: id => { V[route()].page = +id; render(); }, more: () => { const v = V[route()] ??= {}; v.more = (v.more || 10) + 10; render(); },
  'copy-table': () => { const t = TABLES[route()]; copy(tsv([t.cols.map(c => c.t), ...t.rows.map(r => t.cols.map(c => c.v(r)))])); }, 'copy-cred': () => copy($('#cred').textContent),
  'copy-report': () => { const g = F('analitika', 'g'), ch = F('analitika', 'ch'); copy(tsv([['Dars', 'Bob', 'Tugatgan', 'Jami talaba', 'O‘rtacha test'], ...lessonStat(db.students.filter(s => !g || s.group === g)).filter(x => !ch || x.l.chapter === ch).map(x => [x.l.name, chName(x.l.chapter), x.done, x.of, pct(x.a)])])); },
  student: profile, 'student-new': () => studentForm(), 'student-edit': studentForm,
  'student-block': id => { const s = by(db.students, id); if (dlg.open) close(); mut(`${name(s)} ${s.blocked ? 'blokdan chiqarildi' : 'bloklandi'}`, () => { const x = by(db.students, id); x.blocked = !x.blocked; }); },
  'student-pass': id => { const s = by(db.students, id); ask('Parolni tiklash', `${h(name(s))} uchun yangi vaqtinchalik parol yaratiladi. Eski parol ishlamay qoladi.`, 'Yangi parol yaratish', () => { mut(`${name(s)} paroli tiklandi`, () => by(db.students, id).fresh = true); $('#toast').innerHTML = ''; cred([{ n: name(s), l: s.login, p: mkPass() }], 'Yangi parol'); }); },
  'student-del': id => { const s = by(db.students, id); ask('Talabani o‘chirish', `<b>${h(name(s))}</b> va uning ${doneN(s)} ta dars natijasi ro‘yxatdan olinadi. Vaqtincha to‘xtatish kerak bo‘lsa, bloklash yetarli.`, 'O‘chirish', () => mut(`${name(s)} o‘chirildi`, () => { db.students = db.students.filter(x => x.id !== id); db.attempts = db.attempts.filter(a => a.student !== id); db.certs = db.certs.filter(c => c.student !== id); })); },
  'bulk-none': () => { picked.clear(); render(); }, 'bulk-block': () => { const n = picked.size, ids = [...picked]; ask('Talabalarni bloklash', `Tanlangan ${n} talaba tizimga kira olmaydi.`, 'Bloklash', () => { picked.clear(); mut(`${n} talaba bloklandi`, () => ids.forEach(i => by(db.students, i).blocked = true)); }); },
  'bulk-group': () => open('Guruhga biriktirish', slc('group', 'Guruh', groupsO(), '', 'Guruhsiz'), { ok: d => { const ids = [...picked]; picked.clear(); close(); mut(`${ids.length} talaba biriktirildi: ${gname(d.group)}`, () => ids.forEach(i => by(db.students, i).group = d.group)); } }),
  'bulk-date': () => open('Kirish muddati', fld('exp', 'Kirish shu sanagacha ochiq', iso(Date.now() + 180 * DAY), 'type="date"'), { ok: d => { if (!d.exp) return fail('Sanani tanlang.'); const ids = [...picked]; picked.clear(); close(); mut(`${ids.length} talabaning muddati ${date(endOf(d.exp))} qilindi`, () => ids.forEach(i => by(db.students, i).expires = endOf(d.exp))); } }),
  'import-students': () => importer('Talabalarni import qilish', ['Ism', 'Familiya', 'Login', 'Guruh', 'Muddat'], ['Malika', 'Karimova', '', db.groups[0]?.name || '', date(Date.now() + 180 * DAY)], ([first, last, login, g, m], good) => {
    if (!first || !last) return 'ism yoki familiya yo‘q'; const gr = db.groups.find(x => norm(x.name) === norm(g)); if (g && !gr) return `“${g}” guruhi topilmadi`; const all = [...db.students, ...good]; login = login.toLowerCase() || mkLogin(first, last, all);
    if (!/^[a-z0-9._-]{3,40}$/.test(login)) return 'login noto‘g‘ri'; if (all.some(s => s.login === login)) return `“${login}” logini band`; let e = Date.now() + 180 * DAY;
    if (m) { const p = m.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/), q = m.match(/^\d{4}-\d\d-\d\d$/); if (!p && !q) return 'muddat KK.OO.YYYY ko‘rinishida bo‘lsin'; e = endOf(q ? m : `${p[3]}-${p[2]}-${p[1]}`); if (p && new Date(e).getDate() !== +p[1]) return 'bunday sana yo‘q'; }
    return { id: uid('t'), first, last, login, group: gr?.id || '', course: true, expires: e, blocked: false, seen: null, fresh: true, created: Date.now(), comps: {}, cur: 0, exam: null };
  }, list => { close(); mut(`${list.length} talaba import qilindi`, () => db.students.push(...list)); cred(list.map(s => ({ n: name(s), l: s.login, p: mkPass() })), 'Yaratilgan hisoblar'); }),
  group: id => { const g = by(db.groups, id); open(g ? 'Guruhni tahrirlash' : 'Yangi guruh', fld('name', 'Guruh nomi', g?.name) + fld('curator', 'Kurator', g?.curator, '', 'Ixtiyoriy'), { ok: d => { const n = d.name.trim(); if (!n) return fail('Guruh nomini kiriting.'); if (db.groups.some(x => norm(x.name) === norm(n) && x.id !== id)) return fail('Bunday guruh bor.'); close(); mut(g ? `${n} guruhi yangilandi` : `${n} guruhi yaratildi`, () => g ? Object.assign(by(db.groups, id), { name: n, curator: d.curator.trim() }) : db.groups.push({ id: uid('g'), name: n, curator: d.curator.trim() })); } }); },
  'group-del': id => { const g = by(db.groups, id), n = gs(g).length; ask('Guruhni o‘chirish', n ? `${h(g.name)} guruhidagi ${n} talaba o‘chmaydi, “Guruhsiz” bo‘lib qoladi.` : `${h(g.name)} guruhi bo‘sh.`, 'O‘chirish', () => mut(`${g.name} guruhi o‘chirildi`, () => { db.groups = db.groups.filter(x => x.id !== id); db.students.forEach(s => s.group === id && (s.group = '')); })); },
  course: id => { const c = by(db.courses, id); open(c ? 'Kursni tahrirlash' : 'Yangi kurs', fld('name', 'Kurs nomi', c?.name) + `<label class="f">Tavsif<textarea id="d-about" name="about">${h(c?.about)}</textarea></label>` + slc('status', 'Holati', Object.entries(CST).map(([k, v]) => [k, v[0]]), c?.status || 'qoralama'), { ok: d => { if (!d.name.trim()) return fail('Kurs nomini kiriting.'); d.name = d.name.trim(); close(); mut(c ? 'Kurs yangilandi' : 'Kurs yaratildi', () => c ? Object.assign(by(db.courses, id), d) : db.courses.push({ id: uid('k'), ...d })); } }); },
  'course-del': id => db.chapters.some(c => c.course === id) ? toast('Kursda boblar bor. Avval boblarni o‘chiring yoki kursni arxivlang') : mut('Kurs o‘chirildi', () => db.courses = db.courses.filter(c => c.id !== id)),
  chapter: id => { const c = by(db.chapters, id), cid = by(db.courses, F('boblar', 'c'))?.id || db.courses[0]?.id; if (!cid) return toast('Avval kurs yarating'); open(c ? 'Bobni tahrirlash' : 'Yangi bob', fld('name', 'Bob nomi', c?.name) + `<label class="f">Tavsif<textarea id="d-about" name="about">${h(c?.about)}</textarea></label>`, { ok: d => { d.name = d.name.trim(); if (!d.name) return fail('Bob nomini kiriting.'); close(); mut(c ? 'Bob yangilandi' : 'Bob qo‘shildi', () => c ? Object.assign(by(db.chapters, id), d) : db.chapters.push({ id: uid('b'), course: cid, ...d })); } }); },
  'chapter-del': id => { const n = db.lessons.filter(l => l.chapter === id).length; n ? toast(`Bobda ${n} dars bor. Avval ularni ko‘chiring yoki o‘chiring`) : mut('Bob o‘chirildi', () => db.chapters = db.chapters.filter(c => c.id !== id)); },
  'ch-up': id => mut('Boblar tartibi o‘zgardi', () => order(db.chapters, id, -1, c => c.course === by(db.chapters, id).course)), 'ch-down': id => mut('Boblar tartibi o‘zgardi', () => order(db.chapters, id, 1, c => c.course === by(db.chapters, id).course)),
  lesson: id => { const l = by(db.lessons, id); if (!db.chapters.length) return toast('Avval bob qo‘shing'); open(l ? 'Darsni tahrirlash' : 'Yangi dars', fld('name', 'Dars nomi', l?.name) + slc('chapter', 'Bob', chO(), l?.chapter || F('darslar', 'ch')) + `<label class="ck"><input type="checkbox" id="d-locked" name="locked"${!l || l.locked ? ' checked' : ''}>Oldingi dars tugagach ochilsin</label>`, { ok: d => { const o = { name: d.name.trim(), chapter: d.chapter, locked: !!d.locked }; if (!o.name) return fail('Dars nomini kiriting.'); close(); mut(l ? 'Dars yangilandi' : 'Dars qo‘shildi', () => l ? Object.assign(by(db.lessons, id), o) : db.lessons.push({ id: uid('d'), video: null, ...o })); } }); },
  'lesson-del': id => { const l = by(db.lessons, id), n = db.questions.filter(q => q.lesson === id).length; ask('Darsni o‘chirish', `<b>${h(l.name)}</b>, uning materiallari, ${n} ta savoli va test natijalari o‘chadi.`, 'O‘chirish', () => mut(`${l.name} o‘chirildi`, () => { for (const k of ['materials', 'questions', 'attempts']) db[k] = db[k].filter(x => x.lesson !== id); db.lessons = db.lessons.filter(x => x.id !== id); })); },
  'lesson-lock': id => { const l = by(db.lessons, id); mut(l.locked ? `${l.name} erkin ochiq` : `${l.name} ketma-ket ochiladi`, () => { const x = by(db.lessons, id); x.locked = !x.locked; }); },
  'l-up': id => mut('Darslar tartibi o‘zgardi', () => order(db.lessons, id, -1, l => l.chapter === by(db.lessons, id).chapter)), 'l-down': id => mut('Darslar tartibi o‘zgardi', () => order(db.lessons, id, 1, l => l.chapter === by(db.lessons, id).chapter)),
  'video-up': id => { const l = by(db.lessons, id); open(l.video ? 'Videoni almashtirish' : 'Video yuklash', `<p><b>${h(l.name)}</b></p><label class="f">MP4 fayl<input type="file" id="vf" accept="video/mp4,video/webm"></label><p class="note">Prototipda fayl serverga yuborilmaydi. Davomiyligi o‘qiladi va sahifa yopilguncha ko‘rish mumkin.</p>`, { yes: 'Darsga biriktirish', ok: async () => { const f = $('#vf').files[0]; if (!f) return fail('Faylni tanlang.'); const u = URL.createObjectURL(f), v = document.createElement('video'); const sec = await new Promise(r => { v.onloadedmetadata = () => r(v.duration); v.onerror = () => r(0); v.src = u; }); if (!isFinite(sec) || !sec) return fail('Videoni o‘qib bo‘lmadi. MP4 (H.264) fayl tanlang.'); blobs.set(id, u); close(); mut(`${l.name} videosi biriktirildi`, () => by(db.lessons, id).video = { file: f.name, sec: Math.round(sec), mb: mb(f) }); } }); },
  'video-play': id => open(h(lname(id)), `<video src="${blobs.get(id)}" controls playsinline style="width:100%;border-radius:10px;background:#000"></video>`, { cls: 'wide' }),
  'video-del': id => { blobs.delete(id); mut(`${lname(id)} videosi o‘chirildi`, () => by(db.lessons, id).video = null); },
  unwatched: id => { $('#tip').hidden = true; const s = db.students.filter(x => x.course && !x.comps[id]).sort((a, b) => prog(b) - prog(a)); open(`${h(lname(id))}: tugatmaganlar`, `<p class="mut">${s.length} talaba bu videoni 90% ko‘rmagan.</p><div class="list">${s.map(x => `<div>${who(x)}<span class="mut sm">${h(gname(x.group))}</span><span class="end mut sm">${ago(x.seen)}</span></div>`).join('')}</div>`, { cls: 'side' }); },
  mat: () => open('Fayl yuklash', slc('lesson', 'Dars', lesO()) + `<label class="f">PDF, PPT, PPTX, JPG yoki PNG<input type="file" id="mf" multiple accept=".pdf,.ppt,.pptx,.jpg,.jpeg,.png"></label><p class="note">Prototipda faylning nomi va hajmi saqlanadi, o‘zi serverga yuborilmaydi.</p>`, { yes: 'Biriktirish', ok: d => { const f = [...$('#mf').files]; if (!f.length) return fail('Faylni tanlang.'); if (!d.lesson) return fail('Avval dars qo‘shing.'); const bad = f.find(x => !/\.(pdf|pptx?|jpe?g|png)$/i.test(x.name)); if (bad) return fail(`${bad.name}: bu tur qo‘llanmaydi.`); close(); mut(`${f.length} ta fayl biriktirildi`, () => f.forEach(x => db.materials.push({ id: uid('m'), lesson: d.lesson, name: x.name, kind: /pdf$/i.test(x.name) ? 'PDF' : /pptx?$/i.test(x.name) ? 'Slayd' : 'Rasm', mb: mb(x) }))); } }),
  'mat-edit': id => { const m = by(db.materials, id); open('Materialni tahrirlash', fld('name', 'Nomi', m.name) + slc('lesson', 'Dars', lesO(), m.lesson), { ok: d => { if (!d.name.trim()) return fail('Nomini kiriting.'); close(); mut('Material yangilandi', () => Object.assign(by(db.materials, id), { name: d.name.trim(), lesson: d.lesson })); } }); },
  'mat-del': id => mut(`${by(db.materials, id).name} o‘chirildi`, () => db.materials = db.materials.filter(m => m.id !== id)),
  tree: (_, b) => { V.savollar = { ...V.savollar, ch: b.dataset.ch || '', le: b.dataset.le || '', more: 10 }; render(); }, question: questionForm,
  'q-copy': id => mut('Savol nusxasi yaratildi', () => { const i = db.questions.findIndex(q => q.id === id); db.questions.splice(i + 1, 0, { ...structuredClone(db.questions[i]), id: uid('s') }); }), 'q-del': id => mut('Savol o‘chirildi', () => db.questions = db.questions.filter(q => q.id !== id)),
  'import-q': () => importer('Savollarni import qilish', ['Savol', 'A', 'B', 'C', 'D', 'E', 'To‘g‘ri javob', 'Izoh', 'Bob', 'Dars', 'Qiyinlik'], ['Savol matni', 'Birinchi', 'Ikkinchi', 'Uchinchi', 'To‘rtinchi', '', 'A', 'Izoh matni', 1, 1, 'O‘rta'], c => {
    const raw = c.slice(1, 6), letters = [...new Set(c[6].toUpperCase().replace(/[^A-E]/g, ''))].map(x => 'ABCDE'.indexOf(x)); if (!c[0]) return 'savol matni yo‘q'; if (raw.filter(Boolean).length < 2) return 'kamida ikkita javob kerak'; if (!letters.length) return 'to‘g‘ri javob A–E harfi bo‘lsin'; if (letters.some(i => !raw[i])) return 'to‘g‘ri deb ko‘rsatilgan javob bo‘sh';
    const ch = db.chapters[+c[8] - 1], le = ch && db.lessons.filter(l => l.chapter === ch.id)[+c[9] - 1]; if (!le) return 'bob yoki dars raqami topilmadi (darsning bob ichidagi raqami kerak)'; const lv = { '': 'orta', oson: 'oson', "o'rta": 'orta', orta: 'orta', qiyin: 'qiyin' }[norm(c[10])]; if (!lv) return 'qiyinlik: Oson, O‘rta yoki Qiyin';
    const idx = raw.flatMap((x, i) => x ? [i] : []); return { id: uid('s'), type: letters.length > 1 ? 'kop' : 'bitta', level: lv, lesson: le.id, text: c[0], opts: idx.map(i => raw[i]), right: letters.map(i => idx.indexOf(i)), why: c[7], img: '' };
  }, list => { close(); mut(`${list.length} ta savol import qilindi`, () => db.questions.unshift(...list)); }),
  'w-test': () => weights('wTest', 'Test reytingi formulasi', [['avg', 'Birinchi urinish o‘rtachasi'], ['count', 'Topshirilgan testlar soni'], ['exam', 'Yakuniy imtihon']], 'Har bir ko‘rsatkichning ulushi. 0 qo‘yilsa, hisobga olinmaydi. Imtihon topshirmagan talabaga bu qismdan 0 beriladi.'),
  'w-act': () => weights('wAct', 'Faollik reytingi formulasi', [['video', 'Tugatilgan video'], ['lesson', 'Tugatilgan dars (test bilan)'], ['days', 'Har bir faol kun'], ['time', 'O‘z vaqtida bajarilgan dars']], 'Har bir ish uchun beriladigan ball. Oldingi darsdan keyin 7 kun ichida tugatilgan dars o‘z vaqtida hisoblanadi.'),
  news: id => { const n = by(db.news, id); open(n ? 'E’lonni tahrirlash' : 'Yangi e’lon', fld('title', 'Sarlavha', n?.title) + `<label class="f">Matn<textarea id="d-ntext" name="text" style="min-height:140px">${h(n?.text)}</textarea></label>` + slc('to', 'Kimga', groupsO(), n?.to, 'Barcha talabalar') + slc('status', 'Holati', [['elon', 'Darhol chiqarish'], ['qoralama', 'Qoralama sifatida saqlash']], n?.status || 'elon'), { ok: d => { if (!d.title.trim() || !d.text.trim()) return fail('Sarlavha va matnni kiriting.'); close(); mut(n ? 'E’lon yangilandi' : d.status === 'elon' ? 'E’lon chiqarildi' : 'Qoralama saqlandi', () => n ? Object.assign(by(db.news, id), d) : db.news.push({ id: uid('e'), at: Date.now(), pin: false, ...d })); } }); },
  'news-pub': id => mut('E’lon chiqarildi', () => Object.assign(by(db.news, id), { status: 'elon', at: Date.now() })), 'news-hide': id => mut('E’lon qoralamaga qaytarildi', () => by(db.news, id).status = 'qoralama'), 'news-pin': id => mut('E’lon tartibi o‘zgardi', () => { const n = by(db.news, id); n.pin = !n.pin; }), 'news-del': id => mut('E’lon o‘chirildi', () => db.news = db.news.filter(n => n.id !== id)),
  'cert-ok': id => mut(`${name(by(db.students, id))} sertifikati tasdiqlandi`, () => issue(by(db.students, id))), 'cert-all': () => mut(`${eligible().length} ta sertifikat tasdiqlandi`, () => eligible().forEach(issue)),
  'cert-del': id => { const c = by(db.certs, id); ask('Sertifikatni bekor qilish', `${h(c.no)} raqamli sertifikat haqiqiy hisoblanmaydi.`, 'Bekor qilish', () => mut(`${c.no} bekor qilindi`, () => db.certs = db.certs.filter(x => x.id !== id))); },
  'cert-view': id => { const c = by(db.certs, id), s = by(db.students, c.student); open('Sertifikat', `<div class="cert"><b style="letter-spacing:.08em">ANTINOVA</b><p class="mut" style="margin-top:20px">Ushbu sertifikat</p><p class="nm">${h(name(s))}</p><p>“${h(db.courses[0]?.name)}” kursini muvaffaqiyatli tugatgani uchun berildi</p><p class="mut" style="margin-top:24px">${h(c.no)} · ${date(c.at)}</p></div><p class="mut sm">Namuna. PDF va QR tekshiruv server ulangach qo‘shiladi.</p>`, { cls: 'wide' }); },
  reset: () => ask('Boshlang‘ich holatga qaytarish', 'Siz kiritgan barcha o‘zgarishlar o‘chadi. Buni bekor qilib bo‘lmaydi.', 'Qaytarish', () => { try { localStorage.removeItem(KEY); } catch { } db = seed(); blobs.clear(); render(); toast('Boshlang‘ich namuna tiklandi'); }),
  hit: (id, b) => { $('#global').value = ''; $('#hits').hidden = true; b.dataset.k === 's' ? profile(id) : b.dataset.k === 'l' ? go('darslar', { q: lname(id) }) : go(id); }
};
document.addEventListener('click', e => {
  if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) if (!onOk && !$('#cred')) close(); return; }
  if (!e.target.closest('.find')) $('#hits').hidden = true;
  const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset.id || undefined, b);
});
document.addEventListener('input', e => {
  const t = e.target; if (t.dataset.f) { V[route()] = { ...V[route()], [t.dataset.f]: t.value, page: 0 }; render(); }
  if (t.id === 'global') { const q = norm(t.value), out = !q ? [] : [...db.students.filter(s => norm(name(s) + ' ' + s.first + ' ' + s.last + ' ' + s.login).includes(q)).slice(0, 6).map(s => ['s', s.id, name(s), gname(s.group)]), ...L().filter(l => norm(l.name).includes(q)).slice(0, 4).map(l => ['l', l.id, l.name, chName(l.chapter)]), ...MENU.filter(m => norm(m[1]).includes(q)).map(m => ['m', m[0], m[1], 'Bo‘lim'])]; $('#hits').hidden = !q; $('#hits').innerHTML = out.map(o => `<button type="button" data-a="hit" data-k="${o[0]}" data-id="${h(o[1])}"><b>${h(o[2])}</b><span class="mut sm">${h(o[3])}</span></button>`).join('') || '<p class="mut">Hech narsa topilmadi.</p>'; }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.pick) { t.checked ? picked.add(t.dataset.pick) : picked.delete(t.dataset.pick); render(); } if ('pickall' in t.dataset) { $$('[data-pick]').forEach(c => t.checked ? picked.add(c.dataset.pick) : picked.delete(c.dataset.pick)); render(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('nav'); $('#hits').hidden = true; $('#tip').hidden = true; } });
const tip = e => { const t = e.target.closest?.('[data-tip]'), b = $('#tip'); if (!t) { b.hidden = true; return; } b.textContent = t.dataset.tip; b.hidden = false; const r = t.getBoundingClientRect(); b.style.left = Math.max(8, Math.min(innerWidth - b.offsetWidth - 8, r.left + r.width / 2 - b.offsetWidth / 2)) + 'px'; b.style.top = Math.max(8, (e.clientY || r.top) - b.offsetHeight - 14) + 'px'; };
document.addEventListener('pointermove', tip); document.addEventListener('focusin', tip);
render();
