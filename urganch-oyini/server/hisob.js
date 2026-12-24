// Hisob: kim kim, saqlangan o'yin va uning kunlik zaxiralari, hovli va do'kon egalari, Google ulanishi, do'stlar, shaxsiy xabarlar, promokodlar, jazolar.
import { DurableObject } from 'cloudflare:workers';
import { nameError } from './filtr.js';
import { rid } from './kalit.js';
import { SHOPS } from '../src/data.js';
import { HOVLILAR } from '../src/dunyo.js';
import { yangi, kochir, boylik, daraja, uyKor, dokKor, yoqligida, boshJoy } from '../src/qoida.js';
const MIN = 6e4, DAY = 864e5, SUHBAT = 50, ZAXIRA = 6;
/** Yangi hovlilar tartibi: boshlang'ich mahalladan uzoqlashib boradi, yangi kelganlar bir-biriga qo'shni bo'ladi */
const TARTIB = HOVLILAR.map((h, i) => [Math.hypot(h.x + 176, h.z + 8), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
export const kodi = c => String(c ?? '').toUpperCase().replace(/[^\p{L}\p{N}]/gu, '').slice(0, 20);
/** Hammaga ko'rinadigan qism: hovli (jihozsiz) va do'kon */
export const uyQisqa = s => { const { no, jih, ...k } = uyKor(s); void no; void jih; return k; }, dokQisqa = s => { const d = dokKor(s); if (!d) return null; const { no, ...k } = d; void no; return k; };
/** Saqlangan matndan o'yin holati (eski ko'rinishdagisi ham). Matn buzilgan bo'lsa null */
const oqi = (t, no = 30) => { try { const o = JSON.parse(t); return o && Number.isFinite(o.money) && Array.isArray(o.cars) ? kochir(o, no) : null; } catch { return null; } };
const OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], sana = t => { const d = new Date(t + 18e6); return `${d.getUTCDate()}-${OY[d.getUTCMonth()]}`; }; // Toshkent vaqti
const boshlang = s => !s.stats.jobs && !s.stats.earned && !s.shop.lvl && s.cars.length < 2 && s.money <= 1e5; // hali hech narsa qilmagan hisob

const SINOV = ['3fn7CzvO', 'DtwtgWwT', 'CeQsUDw1', 'EjbUuTHk', 'UpIFgkzr', '7k6dBXBO', 'eIMUwtKC', 'GVuVxxcp', 'Fmbn7kre', 'gWOy78SM', '7nAI4FG7', '2uihGUX4'];
const JADVAL = ['CREATE TABLE IF NOT EXISTS acc(uid TEXT PRIMARY KEY,pid TEXT UNIQUE,name TEXT,nkey TEXT UNIQUE,state TEXT,rev INTEGER DEFAULT 0,quota REAL DEFAULT 500000,saved INTEGER,strikes INTEGER DEFAULT 0,struck INTEGER DEFAULT 0,mute INTEGER DEFAULT 0,ban INTEGER DEFAULT 0,sid TEXT,zone TEXT,made INTEGER,seen INTEGER)', 'CREATE TABLE IF NOT EXISTS photo(uid TEXT,k TEXT,d TEXT,PRIMARY KEY(uid,k))', 'CREATE TABLE IF NOT EXISTS rep(id INTEGER PRIMARY KEY AUTOINCREMENT,at INTEGER,by TEXT,pid TEXT,name TEXT,text TEXT,why TEXT,UNIQUE(by,pid,text))', 'CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT)', 'CREATE TABLE IF NOT EXISTS dok(no INTEGER PRIMARY KEY,uid TEXT UNIQUE,at INTEGER)', 'CREATE TABLE IF NOT EXISTS promo(code TEXT PRIMARY KEY,sum INTEGER,max INTEGER,used INTEGER DEFAULT 0,at INTEGER)', 'CREATE TABLE IF NOT EXISTS promou(code TEXT,uid TEXT,at INTEGER,PRIMARY KEY(code,uid))',
  // 1.4
  'CREATE TABLE IF NOT EXISTS hov(no INTEGER PRIMARY KEY,uid TEXT UNIQUE,at INTEGER)', 'CREATE TABLE IF NOT EXISTS ulan(uid TEXT PRIMARY KEY,gid TEXT,at INTEGER)', 'CREATE INDEX IF NOT EXISTS ulang ON ulan(gid)', 'CREATE TABLE IF NOT EXISTS dost(a TEXT,b TEXT,ok INTEGER DEFAULT 0,at INTEGER,PRIMARY KEY(a,b))', 'CREATE INDEX IF NOT EXISTS dostb ON dost(b)', 'CREATE TABLE IF NOT EXISTS xab(id INTEGER PRIMARY KEY AUTOINCREMENT,a TEXT,b TEXT,x TEXT,at INTEGER,oq INTEGER DEFAULT 0)', 'CREATE INDEX IF NOT EXISTS xaba ON xab(a)', 'CREATE INDEX IF NOT EXISTS xabb ON xab(b)', 'CREATE TABLE IF NOT EXISTS zax(uid TEXT,at INTEGER,state TEXT,PRIMARY KEY(uid,at))'];

export class Hisob extends DurableObject {
  constructor(c, e) {
    super(c, e); this.q = c.storage.sql; for (const t of JADVAL) this.q.exec(t);
    const U = new Set(this.q.exec('PRAGMA table_info(acc)').toArray().map(r => r.name)); for (const [k, t] of [['meta', 'TEXT'], ['uyk', 'TEXT'], ['dokk', 'TEXT'], ['zat', 'INTEGER'], ['eslat', 'TEXT']]) if (!U.has(k)) this.q.exec(`ALTER TABLE acc ADD COLUMN ${k} ${t}`);
    if (!this.one("SELECT v FROM kv WHERE k='v2'")) this.katta(); if (!this.one("SELECT v FROM kv WHERE k='toz1'")) this.sinovToz();
  }
  one(s, ...a) { return this.q.exec(s, ...a).toArray()[0]; }
  owner() { return this.one("SELECT v FROM kv WHERE k='owner'")?.v; }
  hudud(z) { return this.env.HUDUD.get(this.env.HUDUD.idFromName('hudud-s' + z)); }
  /** 1.4 ga o'tish: har bir eski hisob avval zaxiraga (zax) nusxalanadi, keyin katta dunyo ko'rinishiga o'tadi va o'z hovlisini oladi */
  katta() {
    const now = Date.now(); for (const a of this.q.exec('SELECT uid,state FROM acc ORDER BY made').toArray()) {
      if (!a.state) continue; this.q.exec('INSERT OR IGNORE INTO zax VALUES(?,?,?)', a.uid, now, a.state);
      try { const no = this.hovBer(a.uid), s = kochir(JSON.parse(a.state), no), d = this.dokNo(a.uid); s.uy.no = no; if (s.shop.lvl) s.shop.no = d ?? this.dokBer(a.uid) ?? 0; this.yoz(a.uid, s, '{}'); } catch (er) { console.error('kochir', er?.message); }
    } this.q.exec("INSERT OR REPLACE INTO kv VALUES('v2','1')");
  }
  /** Jonli serverni tekshirish uchun ochilgan, hech narsa qilmagan sinov hisoblari (aniq ro'yxat): hovlilari bo'shaydi */
  sinovToz() {
    for (const p of SINOV) { const a = this.one('SELECT uid,state FROM acc WHERE pid=?', p); if (a && boshlang(JSON.parse(a.state))) for (const t of ['hov', 'dok', 'acc']) this.q.exec(`DELETE FROM ${t} WHERE uid=?`, a.uid); }
    this.q.exec("INSERT OR REPLACE INTO kv VALUES('toz1','1')");
  }
  yoz(uid, s, meta) { this.q.exec('UPDATE acc SET state=?,meta=?,uyk=?,dokk=?,rev=rev+1 WHERE uid=?', JSON.stringify(s), meta, JSON.stringify(uyQisqa(s)), JSON.stringify(dokQisqa(s)), uid); }

  // ---------- hovli va do'konlar: har birining bitta egasi bor ----------
  hovNo(uid) { return this.one('SELECT no FROM hov WHERE uid=?', uid)?.no ?? null; }
  /** Bo'sh hovli beradi. Joy qolmasa, 60 kundan beri kirmagan va hech narsa qilmagan mehmonning hovlisi bo'shaydi (hisobi o'chmaydi, qaytsa boshqa hovli oladi) */
  hovBer(uid) {
    const b = new Set(this.q.exec('SELECT no FROM hov').toArray().map(r => r.no)); let no = TARTIB.find(i => !b.has(i));
    if (no === undefined) { const e = this.one("SELECT h.no no FROM hov h JOIN acc a ON a.uid=h.uid WHERE a.sid IS NULL AND a.seen<? AND a.uid LIKE 'm%' AND NOT EXISTS(SELECT 1 FROM ulan u WHERE u.uid=a.uid) AND a.dokk='null' ORDER BY a.seen LIMIT 1", Date.now() - 60 * DAY); if (!e) return 30; no = e.no; this.q.exec('DELETE FROM hov WHERE no=?', no); }
    this.q.exec('INSERT INTO hov VALUES(?,?,?)', no, uid, Date.now()); return no;
  }
  dokNo(uid) { return this.one('SELECT no FROM dok WHERE uid=?', uid)?.no ?? null; }
  dokBer(uid) { const b = new Set(this.q.exec('SELECT no FROM dok').toArray().map(r => r.no)), no = SHOPS.findIndex((_, i) => !b.has(i)); if (no < 0) return null; this.q.exec('INSERT INTO dok VALUES(?,?,?)', no, uid, Date.now()); return no; }
  /** Do'kon joyini band qiladi. Pulni Hudud yechadi; yecholmasa dokQayt chaqiriladi */
  dokBand(uid, sid, no) { if (this.one('SELECT sid FROM acc WHERE uid=?', uid)?.sid !== sid) return 'Qayta urinib ko‘ring'; if (!Number.isInteger(no) || !SHOPS[no]) return 'Bunday do‘kon yo‘q'; if (this.dokNo(uid) !== null) return 'Sizda do‘kon bor'; if (this.one('SELECT no FROM dok WHERE no=?', no)) return 'Bu do‘konni boshqa odam olib bo‘ldi'; this.q.exec('INSERT INTO dok VALUES(?,?,?)', no, uid, Date.now()); return null; }
  dokQayt(uid, no) { this.q.exec('DELETE FROM dok WHERE uid=? AND no=?', uid, no); }
  /** Butun shaharning egalari: [raqam, ism, pid, ko'rinish] */
  hammasi() { const o = r => [r.no, r.n, r.p, JSON.parse(r.k || 'null')]; return { dok: this.q.exec('SELECT d.no no,a.pid p,a.name n,a.dokk k FROM dok d JOIN acc a ON a.uid=d.uid').toArray().map(o), hov: this.q.exec('SELECT h.no no,a.pid p,a.name n,a.uyk k FROM hov h JOIN acc a ON a.uid=h.uid WHERE a.name IS NOT NULL').toArray().map(o) }; }
  /** Hovli jihozlari (egasi hozir o'yinda bo'lmasa) */
  jihoz(no) { const a = this.one('SELECT a.state s FROM hov h JOIN acc a ON a.uid=h.uid WHERE h.no=?', no); const s = a && oqi(a.s); return s ? uyKor(s).jih : []; }
  dokJih(no) { const a = this.one('SELECT a.state s FROM dok d JOIN acc a ON a.uid=d.uid WHERE d.no=?', no); return a && oqi(a.s)?.shop.jih || []; }
  /** Hovli va do'kon raqami jadvaldagisi bilan bir xil bo'lsin; joyi bo'lmasa beriladi */
  joyla(uid, s) { const eski = s.uy.no, no = this.hovNo(uid) ?? this.hovBer(uid); s.uy.no = no; if (eski !== no) s.pos = boshJoy(no); const d = this.dokNo(uid); if (s.shop.lvl) s.shop.no = d ?? this.dokBer(uid) ?? 0; else if (d !== null) this.dokQayt(uid, d); return s; }

  // ---------- zaxira: har hisobning birinchi nusxasi va oxirgi kunlardagi 6 tasi turadi ----------
  /** Hozir saqlanib turgan holatdan nusxa oladi: kuniga bir marta (hozir = true bo'lsa darrov) */
  zaxira(uid, now, hozir) { const a = this.one('SELECT state,zat FROM acc WHERE uid=?', uid); if (!a?.state || !hozir && now - (a.zat || 0) < DAY) return; this.q.exec('INSERT OR REPLACE INTO zax VALUES(?,?,?)', uid, now, a.state); this.q.exec('UPDATE acc SET zat=? WHERE uid=?', now, uid); this.q.exec('DELETE FROM zax WHERE uid=? AND at NOT IN(SELECT at FROM zax WHERE uid=? ORDER BY at DESC LIMIT ?) AND at<>(SELECT MIN(at) FROM zax WHERE uid=?)', uid, uid, ZAXIRA, uid); }
  zaxQator(at, t) { const s = oqi(t); return { at, ...(s ? { pul: s.money, d: daraja(s), m: s.cars.length, uy: s.uy.tur, dok: s.shop.lvl } : { buz: 1 }) }; }
  /** Asoschi uchun: ism bo'yicha o'yinchilar, bittasi tanlansa uning zaxiralari */
  zaxlar({ x, pid }) {
    let K = []; if (pid) K = this.q.exec('SELECT uid,pid,name,state FROM acc WHERE pid=?', String(pid)).toArray(); else { const k = String(x || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').slice(0, 30); if (k) K = this.q.exec("SELECT uid,pid,name,state FROM acc WHERE nkey LIKE '%'||?||'%' ORDER BY nkey=? DESC,LENGTH(nkey) LIMIT 8", k, k).toArray(); }
    const a = K.length === 1 || !pid && K[0]?.name.toLowerCase() === String(x).trim().toLowerCase() ? K[0] : null; return { K: a ? [] : K.map(a => ({ p: a.pid, n: a.name })), ...(a && { p: a.pid, n: a.name, hoz: this.zaxQator(0, a.state), L: this.q.exec('SELECT at,state FROM zax WHERE uid=? ORDER BY at DESC', a.uid).toArray().map(z => this.zaxQator(z.at, z.state)) }) };
  }
  /** Hisobni shu nusxaga qaytaradi. Hozirgi holati ham zaxiraga tushadi. Bloklangan odamlar ro'yxati va sozlamalar hozirgisicha qoladi. Natija: boshqalarga ko'rinadigan qism */
  tikla(uid, at) {
    const a = this.one('SELECT pid,name,state,meta FROM acc WHERE uid=?', uid), z = this.one('SELECT state FROM zax WHERE uid=? AND at=?', uid, Number(at) || 0), s = z && oqi(z.state, this.hovNo(uid) ?? 30); if (!s) return null; const h = oqi(a.state), d = this.dokNo(uid); if (h) Object.assign(s, { hid: h.hid, jim: h.jim, soz: h.soz });
    this.zaxira(uid, Date.now(), true); this.joyla(uid, s); this.yoz(uid, s, a.meta || '{}'); this.q.exec('UPDATE acc SET sid=NULL,zone=NULL,eslat=? WHERE uid=?', `Shahar asoschisi hisobingizni ${sana(at)} kunidagi holatga qaytardi.`, uid); return { hov: [s.uy.no, a.name, a.pid, uyQisqa(s)], dok: s.shop.lvl ? [s.shop.no, a.name, a.pid, dokQisqa(s)] : null, dokx: d !== null && !s.shop.lvl ? d : null };
  }
  /** Kirishda: holat buzilgan bo'lsa eng yangi butun zaxiradan tiklanadi. Buzilgan matn ham zaxirada qoladi */
  holati(uid, a, now) {
    const no = this.hovNo(uid) ?? 30; let s = oqi(a.state, no), eslat = a.eslat; if (s) { this.zaxira(uid, now); return { s, eslat }; } this.zaxira(uid, now, true); eslat = 'Saqlangan o‘yiningizni o‘qib bo‘lmadi. Shahar asoschisiga yozing.';
    for (const z of this.q.exec('SELECT at,state FROM zax WHERE uid=? ORDER BY at DESC', uid).toArray()) if (s = oqi(z.state, no)) { eslat = `Saqlangan o‘yiningizda xato chiqdi. ${sana(z.at)} kunidagi zaxiradan tikladik.`; break; } console.error('holat buzildi', a.pid, eslat); this.report('tizim', a.pid, a.name || 'Ismsiz', eslat, 'Saqlangan o‘yini buzildi'); return { s: s || yangi(no), eslat };
  }

  // ---------- kirish, saqlash ----------
  /** Kirish. Bitta hisob bir vaqtda bitta qurilmada: oldingi seans yopiladi. */
  async kirish(uid, zone, sid) {
    const now = Date.now(); let a = this.one('SELECT * FROM acc WHERE uid=?', uid);
    if (!a) { const no = this.hovBer(uid), s = yangi(no); this.q.exec('INSERT INTO acc(uid,pid,state,saved,made,meta,zat) VALUES(?,?,?,?,?,?,?)', uid, rid(6), JSON.stringify(s), now, now, '{}', now); this.yoz(uid, s, '{}'); a = this.one('SELECT * FROM acc WHERE uid=?', uid); }
    if (a.ban) return { ban: true }; if (a.sid && a.zone && a.zone !== zone) await this.hudud(a.zone).kick(uid, a.sid, 4001).catch(() => { });
    const { s, eslat } = this.holati(uid, a, now); this.joyla(uid, s); const yoq = a.seen ? yoqligida(s, (now - a.seen) / 1000) : null; this.yoz(uid, s, a.meta || '{}'); this.q.exec('UPDATE acc SET sid=?,zone=?,seen=?,eslat=NULL WHERE uid=?', sid, zone, now, uid);
    return { pid: a.pid, name: a.name, state: JSON.stringify(s), meta: a.meta || '{}', mute: a.mute, own: this.owner() === uid, google: !!this.one('SELECT gid FROM ulan WHERE uid=?', uid), yoq, eslat, photos: Object.fromEntries(this.q.exec('SELECT k,d FROM photo WHERE uid=?', uid).toArray().map(r => [r.k, r.d])) };
  }
  chiqish(uid, sid) { this.q.exec('UPDATE acc SET sid=NULL,zone=NULL,seen=? WHERE uid=? AND sid=?', Date.now(), uid, sid); }
  /** Holatni Hudud hisoblab yuboradi (o'yinchining o'zi emas), shuning uchun bu yerda faqat seans tekshiriladi */
  saqla(uid, sid, state, meta, uyk, dokk) { const now = Date.now(); if (this.one('SELECT sid FROM acc WHERE uid=?', uid)?.sid !== sid) return false; this.zaxira(uid, now); this.q.exec('UPDATE acc SET state=?,meta=?,uyk=?,dokk=?,rev=rev+1,saved=?,seen=? WHERE uid=?', state, meta, uyk, dokk, now, now, uid); return true; }
  setName(uid, name) { const er = nameError(name); if (er) return er; const k = name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), o = this.one('SELECT uid FROM acc WHERE nkey=?', k); if (o && o.uid !== uid) return 'Bu ism band'; const a = this.one('SELECT name FROM acc WHERE uid=?', uid); if (a?.name) return 'Ism tanlangan'; this.q.exec('UPDATE acc SET name=?,nkey=? WHERE uid=?', name, k, uid); return null; }
  photo(uid, k, d) { this.q.exec('INSERT OR REPLACE INTO photo VALUES(?,?,?)', uid, k, d); }

  // ---------- Google: bitta Google hisobiga bir nechta o'yin hisobi ulanishi mumkin, hech biri o'chmaydi ----------
  qisqa(uid) { const a = this.one('SELECT uid,name,state,seen FROM acc WHERE uid=?', uid); if (!a) return null; const s = oqi(a.state) || yangi(); return { uid, n: a.name, pul: s.money, boy: boylik(s), d: daraja(s), kun: a.seen, m: s.cars.length, dok: s.shop.lvl, uy: s.uy.tur, bosh: boshlang(s), mehmon: !this.one('SELECT gid FROM ulan WHERE uid=?', uid) }; }
  ulangan(gid) { return this.q.exec('SELECT uid FROM ulan WHERE gid=? ORDER BY at DESC', gid).toArray().map(r => this.qisqa(r.uid)).filter(Boolean); }
  /** Google bilan kirish. men: shu telefondagi hozirgi hisob (mehmon). Natija: { uid } yoki ikkala tomonda ham yutuq bo'lsa { L } - o'yinchi tanlaydi */
  google(gid, men) {
    const now = Date.now(), L = this.ulangan(gid), m = men ? this.qisqa(men) : null, ul = m && this.one('SELECT gid FROM ulan WHERE uid=?', men)?.gid;
    if (m && ul === gid) { this.q.exec('UPDATE ulan SET at=? WHERE uid=?', now, men); return { uid: men }; }
    if (m && !ul) { if (!L.length) { this.q.exec('INSERT INTO ulan VALUES(?,?,?)', men, gid, now); return { uid: men, ulandi: true }; } if (!m.bosh) return { L: [m, ...L].slice(0, 8) }; }
    if (L.length) return { uid: L[0].uid }; const uid = 'g' + gid; this.q.exec('INSERT OR REPLACE INTO ulan VALUES(?,?,?)', uid, gid, now); return { uid };
  }
  /** Tanlangani asosiy bo'ladi. Tanlanmagani ham Google'ga ulanadi: istalgan payt qaytish mumkin */
  googleTanla(gid, L, uid) { const now = Date.now(); if (!L.includes(uid)) return null; for (const u of L) if (!this.one('SELECT gid FROM ulan WHERE uid=?', u)) this.q.exec('INSERT INTO ulan VALUES(?,?,?)', u, gid, now - 1); this.q.exec('UPDATE ulan SET at=? WHERE uid=? AND gid=?', now, uid, gid); return this.one('SELECT gid FROM ulan WHERE uid=?', uid)?.gid === gid ? uid : null; }
  /** Hisobni almashtirish uchun ro'yxat */
  hisoblarim(uid) { const g = this.one('SELECT gid FROM ulan WHERE uid=?', uid)?.gid; return g ? { gid: g, L: this.ulangan(g) } : null; }

  // ---------- do'stlar ----------
  kim(pid) { return this.one('SELECT uid,pid,name,state FROM acc WHERE pid=? AND name IS NOT NULL', String(pid)); }
  yashirgan(a, pid) { try { return JSON.parse(a.state).hid.includes(pid); } catch { return false; } }
  /** [{p, n, ok: do'st, men: so'rovni men yuborganman}] */
  dostlar(uid) { return this.q.exec('SELECT a.pid p,a.name n,d.ok ok,d.a=? men FROM dost d JOIN acc a ON a.uid=CASE WHEN d.a=? THEN d.b ELSE d.a END WHERE d.a=? OR d.b=? ORDER BY a.name', uid, uid, uid, uid).toArray(); }
  dost(uid, pid, t, v) {
    const k = this.kim(t); if (!k || k.uid === uid) return { er: 'Bunday o‘yinchi topilmadi' }; const d = this.one('SELECT a,b,ok FROM dost WHERE (a=? AND b=?) OR (a=? AND b=?)', uid, k.uid, k.uid, uid);
    if (v === 'ochir') { if (d) this.q.exec('DELETE FROM dost WHERE a=? AND b=?', d.a, d.b); return { uid: k.uid }; }
    if (d?.ok) return { er: 'Siz allaqachon do‘stsiz' }; if (d && d.b === uid) { this.q.exec('UPDATE dost SET ok=1,at=? WHERE a=? AND b=?', Date.now(), d.a, d.b); return { uid: k.uid, dost: true }; }
    if (v !== 'sorov') return { er: 'So‘rov topilmadi' }; if (d) return { er: 'So‘rov yuborilgan, javobini kuting' }; if (this.yashirgan(k, pid)) return { er: 'Bu o‘yinchi so‘rov qabul qilmaydi' }; if (this.one('SELECT COUNT(*) n FROM dost WHERE a=? OR b=?', uid, uid).n >= 200) return { er: 'Do‘stlar ro‘yxati to‘ldi' };
    this.q.exec('INSERT INTO dost(a,b,ok,at) VALUES(?,?,0,?)', uid, k.uid, Date.now()); return { uid: k.uid, sorov: true };
  }

  // ---------- shaxsiy xabarlar ----------
  xabar(uid, pid, t, x) {
    const k = this.kim(t); if (!k || k.uid === uid) return { er: 'Bunday o‘yinchi topilmadi' }; if (this.yashirgan(k, pid)) return { er: 'Bu o‘yinchi sizdan xabar qabul qilmaydi' }; const at = Date.now(), W = [uid, k.uid, k.uid, uid];
    this.q.exec('INSERT INTO xab(a,b,x,at) VALUES(?,?,?,?)', uid, k.uid, x, at); this.q.exec('DELETE FROM xab WHERE id IN(SELECT id FROM xab WHERE (a=? AND b=?) OR (a=? AND b=?) ORDER BY id DESC LIMIT 200 OFFSET ?)', ...W, SUHBAT); return { uid: k.uid, p: k.pid, n: k.name, at };
  }
  /** Suhbatlar ro'yxati: oxirgi xabar va o'qilmaganlar soni */
  suhbatlar(uid) { return this.q.exec('SELECT k,i,y FROM(SELECT CASE WHEN a=? THEN b ELSE a END k,MAX(id) i,SUM(CASE WHEN b=? AND oq=0 THEN 1 ELSE 0 END) y FROM xab WHERE a=? OR b=? GROUP BY k) ORDER BY i DESC LIMIT 40', uid, uid, uid, uid).toArray().map(r => { const a = this.one('SELECT pid,name FROM acc WHERE uid=?', r.k), x = this.one('SELECT a,x,at FROM xab WHERE id=?', r.i); return a && x && { p: a.pid, n: a.name, y: r.y, x: x.x, at: x.at, men: x.a === uid }; }).filter(Boolean); }
  suhbat(uid, t) { const k = this.kim(t); if (!k) return null; const L = this.q.exec('SELECT a,x,at FROM xab WHERE (a=? AND b=?) OR (a=? AND b=?) ORDER BY id DESC LIMIT ?', uid, k.uid, k.uid, uid, SUHBAT).toArray().reverse().map(r => ({ men: r.a === uid, x: r.x, at: r.at })); this.q.exec('UPDATE xab SET oq=1 WHERE b=? AND a=? AND oq=0', uid, k.uid); return { p: k.pid, n: k.name, L }; }
  oqilmagan(uid) { return this.one('SELECT COUNT(*) n FROM xab WHERE b=? AND oq=0', uid).n; }

  // ---------- promokodlar: max - necha kishi ishlata oladi (1 - bir martalik), har hisob bir kodni bir marta ----------
  promoAdd(uid, m) {
    if (this.owner() !== uid) return null; const sum = m.sum, max = m.max; if (!Number.isInteger(sum) || sum < 1000 || sum > 1e8) return { er: 'Summa 1 000 dan 100 000 000 gacha bo‘lsin' }; if (!Number.isInteger(max) || max < 1 || max > 1000) return { er: 'Odam soni 1 dan 1 000 gacha bo‘lsin' }; if (this.one('SELECT COUNT(*) n FROM promo').n >= 300) return { er: 'Kodlar ko‘payib ketdi, eskilarini o‘chiring' };
    let code = kodi(m.code); if (code && !/^[A-Z0-9]{4,16}$/.test(code)) return { er: 'Kod 4–16 ta lotin harfi yoki raqam bo‘lsin' }; if (!code) code = [...crypto.getRandomValues(new Uint8Array(8))].map(v => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v & 31]).join(''); if (this.one('SELECT code FROM promo WHERE code=?', code)) return { er: 'Bunday kod bor' };
    this.q.exec('INSERT INTO promo(code,sum,max,at) VALUES(?,?,?,?)', code, sum, max, Date.now()); return { code };
  }
  promoUse(uid, sid, c) {
    const code = kodi(c), p = code && this.one('SELECT * FROM promo WHERE code=?', code); if (this.one('SELECT sid FROM acc WHERE uid=?', uid)?.sid !== sid) return { er: 'Qayta urinib ko‘ring' }; if (!p) return { er: 'Bunday promokod yo‘q' }; if (this.one('SELECT uid FROM promou WHERE code=? AND uid=?', code, uid)) return { er: 'Bu kodni ishlatgansiz' }; if (p.used >= p.max) return { er: 'Bu kod ishlatib bo‘lingan' };
    this.q.exec('INSERT INTO promou VALUES(?,?,?)', code, uid, Date.now()); this.q.exec('UPDATE promo SET used=used+1 WHERE code=?', code); return { sum: p.sum };
  }

  // ---------- tartib ----------
  /** Jazo pog'onasi: ogohlantirish, 10 daqiqa, 1 kun, 7 kun; keyingisi egasining qaroriga. 30 kun toza yursa, noldan. Matnli va ovozli chatga birga ta'sir qiladi */
  strike(uid, text, danger) {
    const a = this.one('SELECT pid,name,strikes,struck,mute FROM acc WHERE uid=?', uid), now = Date.now(); let n = now - a.struck > 30 * DAY ? 0 : a.strikes, ms = 0; if (danger) { ms = DAY; n = Math.max(n, 2); } else ms = [0, 10 * MIN, DAY, 7 * DAY][Math.min(n, 3)]; n++; const mute = Math.max(a.mute, ms ? now + ms : 0);
    this.q.exec('UPDATE acc SET strikes=?,struck=?,mute=? WHERE uid=?', n, now, mute, uid); if (danger || n >= 5) this.report('tizim', a.pid, a.name, text, danger ? 'Tahdid yoki firibgarlik' : `${n}-marta qoida buzdi`); return { n, mute };
  }
  report(by, pid, name, text, why) { this.q.exec('INSERT OR IGNORE INTO rep(at,by,pid,name,text,why) VALUES(?,?,?,?,?,?)', Date.now(), by, pid, name, text, why); this.q.exec('DELETE FROM rep WHERE id<=(SELECT MAX(id) FROM rep)-500'); }
  shikoyat(by, pid, why) { const k = this.kim(pid); if (!k) return false; this.report(by, k.pid, k.name, `${why} (${new Date().toISOString().slice(0, 10)})`, why); return true; }
  claim(uid, code) { if (!this.env.OWNER_CODE || this.owner() || code !== this.env.OWNER_CODE) return false; this.q.exec("INSERT INTO kv VALUES('owner',?)", uid); return true; }
  async admin(uid, m) {
    if (this.owner() !== uid) return null; const t = m.pid ? this.one('SELECT uid,zone,sid,strikes FROM acc WHERE pid=?', String(m.pid)) : null; let kick = null; const kor = m.a === 'tikla' ? t && this.tikla(t.uid, m.at) : undefined, zax = m.a === 'zax' || kor ? this.zaxlar(m) : undefined;
    if (m.a === 'mute' && t) { this.q.exec('UPDATE acc SET mute=? WHERE uid=?', Date.now() + DAY, t.uid); kick = { uid: t.uid, mute: Date.now() + DAY, zone: t.zone }; } if (m.a === 'ban' && t && t.uid !== uid) { this.q.exec('UPDATE acc SET ban=1 WHERE uid=?', t.uid); if (t.zone) await this.hudud(t.zone).kick(t.uid, t.sid, 4003).catch(() => { }); }
    if (m.a === 'promox') { const c = kodi(m.pid); this.q.exec('DELETE FROM promo WHERE code=?', c); this.q.exec('DELETE FROM promou WHERE code=?', c); }
    if (m.a === 'ok' && t) this.q.exec('UPDATE acc SET ban=0,mute=0,strikes=0 WHERE uid=?', t.uid), kick = { uid: t.uid, mute: 0, zone: t.zone }; if (['mute', 'ban', 'yop'].includes(m.a) && m.pid) this.q.exec('DELETE FROM rep WHERE pid=?', String(m.pid)); if (kick?.zone) await this.hudud(kick.zone).setMute(kick.uid, kick.mute).catch(() => { });
    return { zax, kor, reps: this.q.exec('SELECT pid,name,why,MAX(at) at,COUNT(*) n,GROUP_CONCAT(text,\' | \') text FROM rep GROUP BY pid ORDER BY at DESC LIMIT 30').toArray().map(r => ({ ...r, text: r.text.slice(0, 400) })), promo: this.q.exec('SELECT code,sum,max,used FROM promo ORDER BY at DESC LIMIT 100').toArray(), bans: this.q.exec('SELECT pid,name FROM acc WHERE ban=1 LIMIT 50').toArray(), jami: this.one('SELECT COUNT(*) n FROM acc').n, bugun: this.one('SELECT COUNT(*) n FROM acc WHERE seen>?', Date.now() - DAY).n };
  }
}
