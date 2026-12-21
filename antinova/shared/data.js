/* Namunaviy ma'lumotlar. Haqiqiy tizimda bularning hammasi serverdan keladi.
   Tibbiy mazmun ataylab to'qilmagan: dars nomlari va savollar o'rnida bo'sh namuna turadi. */
const DAY = 864e5, KEY = 'antinova-admin-v1';
function seed() {
  let x = 20250180;
  const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const now = Date.now(), roman = ['I', 'II', 'III', 'IV', 'V'], size = [9, 6, 4, 3, 3];
  const db = {
    groups: [
      { id: 'g1', name: 'AP-01', curator: 'Dilnoza Yusupova' }, { id: 'g2', name: 'AP-02', curator: 'Dilnoza Yusupova' },
      { id: 'g3', name: 'AP-03', curator: 'Sardor Aliyev' }, { id: 'g4', name: 'AP-04', curator: 'Sardor Aliyev' }],
    courses: [{ id: 'k1', name: 'Antenatal parvarish', about: 'SSV 2025-yil 180-son buyrug‘i asosida', status: 'faol' }],
    chapters: roman.map((r, i) => ({ id: 'b' + (i + 1), course: 'k1', name: r + ' bob', about: '' })),
    lessons: [], materials: [], questions: [], students: [], attempts: [], news: [], certs: [], log: [],
    set: { inactive: 7, minutes: 20, count: 10, pass: 70, tries: 3, shuffle: true, show: 'topshirgach', certAuto: false,
      wTest: { avg: 70, count: 15, exam: 15 }, wAct: { video: 10, lesson: 15, days: 5, time: 5 } }
  };
  let n = 0;
  size.forEach((c, i) => { for (let j = 0; j < c; j++) { n++;
    db.lessons.push({ id: 'd' + n, chapter: 'b' + (i + 1), name: n + '-dars mavzusi', locked: true,
      video: n <= 21 ? { file: `dars-${String(n).padStart(2, '0')}.mp4`, sec: int(780, 1740), mb: int(180, 420) } : null });
    if (n <= 14) db.materials.push({ id: 'm' + n, lesson: 'd' + n, name: `dars-${String(n).padStart(2, '0')}-slayd.pptx`, kind: 'Slayd', mb: int(3, 18) });
    if (n <= 9) db.materials.push({ id: 'p' + n, lesson: 'd' + n, name: `dars-${String(n).padStart(2, '0')}-kitob.pdf`, kind: 'PDF', mb: int(2, 12) });
  } });
  const types = ['bitta', 'bitta', 'kop', 'togri', 'klinik'], lev = ['oson', 'orta', 'qiyin'];
  for (let i = 1; i <= 36; i++) {
    const type = types[i % 5], tf = type === 'togri';
    db.questions.push({ id: 's' + i, lesson: 'd' + (1 + (i * 4) % 9), type, level: lev[i % 3], text: `Namunaviy savol №${i}. Bu yerda savol matni turadi.`,
      opts: tf ? ['To‘g‘ri', 'Noto‘g‘ri'] : ['Birinchi javob', 'Ikkinchi javob', 'Uchinchi javob', 'To‘rtinchi javob'],
      right: type === 'kop' ? [0, 2] : [i % (tf ? 2 : 4)], why: i % 2 ? 'To‘g‘ri javob izohi shu yerda ko‘rinadi.' : '', img: '' });
  }
  const F = 'Malika Jasur Nilufar Bekzod Sevara Otabek Zilola Shahzod Madina Diyor Gulnora Akmal Kamola Sherzod Feruza Javohir Mohira Ulug‘bek Shahnoza Doniyor Nigora Azizbek Lola Temur'.split(' ');
  const S = 'Karimov Rahimov Tursunov Ergashev Abdullayev Nazarov Qodirov Ismoilov Saidov Xolmatov Mirzayev Yo‘ldoshev Hakimov Normatov Usmonov Sobirov'.split(' ');
  for (let i = 0; i < 48; i++) {
    const f = F[i % 24], fem = i % 2 === 0, last = S[(i * 7 + (i > 23 ? 3 : 0)) % 16] + (fem ? 'a' : '');
    const g = i % 4, never = i % 16 === 11, all = i % 12 === 4;
    const seen = never ? null : now - (i % 6 === 5 ? int(9, 32) * DAY : int(0, 60) / 10 * DAY) - int(1, 200) * 6e4;
    const done = never ? 0 : all ? 25 : Math.max(0, Math.min(21, int(2, 17) + (2 - g) * 2));
    const s = { id: 't' + (i + 1), first: f, last, login: '', group: 'g' + (g + 1), course: true, blocked: i % 19 === 17,
      expires: now + int(-6, 200) * DAY, seen, fresh: never, created: now - int(60, 120) * DAY, comps: {}, cur: never || all ? 0 : int(5, 88), exam: null };
    s.login = mkLogin(f, last, db.students);
    const skill = all ? int(76, 94) : int(58, 92), from = s.created + 2 * DAY, span = (seen || now) - from;
    let ts = Array.from({ length: done }, () => from + rnd() * span).sort((a, b) => a - b);
    if (done && seen) ts[done - 1] = Math.max(from, seen - 3e6);
    ts.forEach((t, k) => {
      const l = db.lessons[k]; s.comps[l.id] = t;
      const hard = [0, 2, -4, 5, 0, -14, 3, -5, 0, 4, -8, 0, 2, -10, 3, 0, -3, 0, 4, 0, -5, 2, 0, 3, 0][k];
      let ok = Math.max(3, Math.min(10, Math.round((skill + hard + int(-9, 9)) / 10))), at = t + 12e5, no = 1;
      for (;;) { db.attempts.push({ id: 'n' + db.attempts.length, student: s.id, lesson: l.id, no, ok, total: 10, at, sec: int(290, 1080) });
        if (ok >= 7 || no === 3) break; no++; ok = Math.min(10, ok + int(1, 3)); at += 9e5; }
    });
    if (all) s.exam = Math.min(98, skill + int(0, 8));
    db.students.push(s);
  }
  db.attempts.forEach(a => a.at = Math.min(a.at, now - 6e4));
  db.news = [
    { id: 'e1', title: 'II bob darslari ochildi', text: 'II bobning barcha videolari yuklandi. Oldingi darslarni tugatganlar davom ettirishi mumkin.', to: '', status: 'elon', at: now - 2 * DAY, pin: true },
    { id: 'e2', title: 'Shanba kuni savol-javob', text: 'AP-01 guruhi uchun onlayn savol-javob soat 15:00 da boshlanadi.', to: 'g1', status: 'elon', at: now - 5 * DAY, pin: false },
    { id: 'e3', title: 'Yakuniy imtihon tartibi', text: 'Imtihon tartibi tasdiqlangach e’lon qilinadi.', to: '', status: 'qoralama', at: now - 6 * DAY, pin: false }];
  const fin = db.students.filter(s => s.exam);
  if (fin[0]) db.certs.push({ id: 'c1', no: 'ANT-AP-0001', student: fin[0].id, at: now - 9 * DAY });
  db.log = [{ at: now - 3 * 36e5, t: 'AP-03 guruhiga 2 talaba biriktirildi' }, { at: now - 26 * 36e5, t: '21-dars videosi yuklandi' }, { at: now - 50 * 36e5, t: '“II bob darslari ochildi” e’loni chiqarildi' }];
  db.demo = true; db.auth = {};
  return db;
}
function mkLogin(first, last, list) {
  const c = s => s.toLowerCase().replace(/[‘’ʻʼ'`]/g, '').replace(/[^a-z0-9]/g, '');
  const base = (c(first) + '.' + c(last)).replace(/^\.|\.$/g, '') || 'talaba'; list = [{ login: 'admin' }, ...list];
  let l = base, n = 2; while (list.some(s => s.login === l)) l = base + n++; return l;
}
function mkPass() { // o'qishda adashtiradigan belgilar (0/O, 1/l) olib tashlangan
  const a = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', o = [];
  while (o.length < 10) { const b = crypto.getRandomValues(new Uint8Array(1))[0]; if (b < 256 - 256 % a.length) o.push(a[b % a.length]); }
  return o.join('');
}

/* Haqiqiy ish uchun toza baza: kurs tuzilmasi bor, talaba, natija va savol yo'q. */
function blank() {
  const d = seed(); for (const k of ['groups', 'students', 'attempts', 'questions', 'materials', 'news', 'certs', 'log']) d[k] = [];
  d.lessons.forEach(l => l.video = null); d.demo = false; return d;
}
const loadDb = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const saveDb = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch { return false; } };
const SES = 'antinova-sessiya', WATCH = 'antinova-korish-';
const session = () => { try { return JSON.parse(localStorage.getItem(SES)); } catch { return null; } };
const setSession = s => s ? localStorage.setItem(SES, JSON.stringify(s)) : localStorage.removeItem(SES);
/* Parol ochiq saqlanmaydi. Lekin baza qurilmaning o'zida bo'lgani uchun bu server himoyasini almashtirmaydi. */
const setPass = (id, p) => { const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); db.auth[id] = { salt, hash: hashPass(p, salt) }; };
const checkPass = (id, p) => { const a = db.auth[id]; return !!a && hashPass(p, a.salt) === a.hash; };
const goodPass = p => p.length >= 8 && /\p{L}/u.test(p) && /\d/.test(p);
/* Video fayllar IndexedDB'da */
const files = {
  tx: (mode, fn) => new Promise((ok, no) => { const o = indexedDB.open('antinova-fayl', 1); o.onupgradeneeded = () => o.result.createObjectStore('f'); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('f', mode), r = fn(t.objectStore('f')); t.oncomplete = () => { o.result.close(); ok(r.result); }; t.onerror = t.onabort = () => { o.result.close(); no(t.error); }; }; }),
  put: (k, f) => files.tx('readwrite', s => s.put(f, k)), get: k => files.tx('readonly', s => s.get(k)), clear: () => files.tx('readwrite', s => s.clear())
};
async function wipe() { await files.clear().catch(() => { }); Object.keys(localStorage).filter(k => k.startsWith('antinova-')).forEach(k => localStorage.removeItem(k)); }
