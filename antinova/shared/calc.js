'use strict';
/* Admin va talaba tomoni uchun umumiy hisob-kitob. `db` har ikki sahifada shu nom bilan yuklanadi. */
const norm = s => String(s ?? '').toLowerCase().replace(/[‘’ʻʼ`´]/g, "'").trim();
const by = (list, id) => list.find(o => o.id === id);
const avg = a => a.length ? a.reduce((p, c) => p + c, 0) / a.length : null;
const p2 = n => String(n).padStart(2, '0');
const date = t => { if (!t) return '–'; const d = new Date(t); return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`; };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
/* ---------- Hisob-kitob ---------- */
const name = s => s ? `${s.last} ${s.first}` : 'O‘chirilgan talaba';
const ini = s => (s.first[0] || '') + (s.last[0] || '');
const L = () => db.chapters.flatMap(c => db.lessons.filter(l => l.chapter === c.id));
const lname = id => by(db.lessons, id)?.name || 'O‘chirilgan dars';
const chName = id => by(db.chapters, id)?.name || '–';
const gname = id => by(db.groups, id)?.name || 'Guruhsiz';
/* Talabalar biriktirilgan asosiy kurs darslari */
const main = () => { const k = db.courses[0]?.id; return L().filter(l => by(db.chapters, l.chapter).course === k); };
const doneN = s => main().filter(l => s.comps[l.id]).length;
const prog = s => { const n = main().length; return n ? doneN(s) / n * 100 : 0; };
const vprog = s => { const n = main().length; return n ? Math.min(100, (doneN(s) * 100 + s.cur) / n) : 0; };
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
const lessonStat = (list = db.students) => main().map(l => {
  const on = list.filter(s => s.course), ids = new Set(on.map(s => s.id));
  return { l, done: on.filter(s => s.comps[l.id]).length, of: on.length, a: avg(db.attempts.filter(a => a.lesson === l.id && a.no === 1 && ids.has(a.student)).map(score)) };
});

const eligible = () => db.students.filter(s => main().length && doneN(s) === main().length && (tavg(s) || 0) >= db.set.pass && !db.certs.some(c => c.student === s.id));
const issue = s => { const n = Math.max(0, ...db.certs.map(c => +c.no.slice(-4))) + 1; db.certs.push({ id: uid('c'), no: 'ANT-AP-' + String(n).padStart(4, '0'), student: s.id, at: Date.now() }); };
