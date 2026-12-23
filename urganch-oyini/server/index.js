// Urganch onlayn serveri (Cloudflare Workers + Durable Objects).
// Hisob: kim kim, saqlangan o'yin, jazolar va shikoyatlar. Hudud: shaharning real vaqtdagi bir bo'lagi (hozir bitta: "1").
// Shahar kattalashganda hududlar soni oshadi, hisoblar o'zgarmaydi.
import { DurableObject } from 'cloudflare:workers';
import { check, nameError } from './filtr.js';
import { yangi, tozala, boylik, daraja, tezlik, ZAXIRA } from './holat.js';
const enc = new TextEncoder, b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const key = (e, u) => crypto.subtle.importKey('raw', enc.encode(e.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, u);
const mac = async (e, t) => b64(await crypto.subtle.sign('HMAC', await key(e, ['sign']), enc.encode(t))), sha = async t => b64(await crypto.subtle.digest('SHA-256', enc.encode(t)));
/** Imzolangan chipta: turi (k) boshqa bo'lsa yoki muddati o'tsa qabul qilinmaydi */
const sign = async (e, k, d, sec) => { const p = b64(enc.encode(JSON.stringify({ ...d, k, exp: Date.now() + sec * 1000 }))); return p + '.' + await mac(e, p); };
const verify = async (e, k, t) => { try { const [p, s] = String(t).split('.'); if (!await crypto.subtle.verify('HMAC', await key(e, ['verify']), un64(s), enc.encode(p))) return null; const d = JSON.parse(new TextDecoder().decode(un64(p))); return d.k === k && d.exp > Date.now() ? d : null; } catch { return null; } };
const rid = n => b64(crypto.getRandomValues(new Uint8Array(n))).replace(/[-_]/g, 'x'), CH = /^[A-Za-z0-9_-]{43}$/, MIN = 6e4, DAY = 864e5, SESS = 90 * 86400;
const hisob = e => e.HISOB.get(e.HISOB.idFromName('hisob')), hudud = (e, z) => e.HUDUD.get(e.HUDUD.idFromName('hudud-' + z)), ZONES = ['1'];
const page = (t, b, st = 200) => new Response(`<!DOCTYPE html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b3a5e;color:#fff;font:18px/1.5 system-ui;text-align:center;padding:24px;box-sizing:border-box}a{display:inline-block;background:#ffc93c;color:#2b2100;font-weight:700;padding:16px 32px;border-radius:14px;text-decoration:none}</style><main><h1>${t}</h1>${b}</main></html>`, { status: st, headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'none';style-src 'unsafe-inline'" } });

const TUR = { html: 'text/html;charset=utf-8', webp: 'image/webp', json: 'application/json', woff2: 'font/woff2', glb: 'model/gltf-binary' };
/** O'yinning brauzer versiyasi: fayllar KV omborida, metadata.h - mazmun xeshi */
async function fayl(q, e, k) {
  if (q.method !== 'GET' && q.method !== 'HEAD' || k.length > 200) return new Response(null, { status: 405 });
  const { value, metadata } = await e.FAYL.getWithMetadata(k, { type: 'stream', cacheTtl: k === 'index.html' ? 60 : 3600 }); if (!value) return new Response('Topilmadi', { status: 404 });
  const tag = `"${metadata?.h}"`, h = { 'content-type': TUR[k.split('.').pop()] || 'application/octet-stream', etag: tag, 'cache-control': k === 'index.html' ? 'no-cache' : 'public, max-age=86400', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY' };
  if (q.headers.get('if-none-match')?.replace('W/', '') === tag) { value.cancel(); return new Response(null, { status: 304, headers: h }); } return new Response(q.method === 'HEAD' ? null : value, { headers: h });
}

export default {
  async fetch(q, e) {
    const u = new URL(q.url);
    if (u.pathname === '/ws') {
      const o = q.headers.get('origin') || '', z = u.searchParams.get('z') || '1'; if (q.headers.get('upgrade') !== 'websocket' || !ZONES.includes(z)) return new Response('ws', { status: 426 });
      if (o !== u.origin && o !== 'https://oyin.local') return new Response('origin', { status: 403 }); return hudud(e, z).fetch(q);
    }
    if (u.pathname === '/auth/start') {
      if (!e.GOOGLE_ID) return page('Hali tayyor emas', '<p>Google orqali kirish hali ulanmagan.</p>', 503); const ch = u.searchParams.get('ch') || ''; if (!CH.test(ch)) return page('Xato havola', '<p>O‘yindan qayta urinib ko‘ring.</p>', 400);
      const g = new URL(e.GOOGLE_AUTH || 'https://accounts.google.com/o/oauth2/v2/auth'); g.search = new URLSearchParams({ client_id: e.GOOGLE_ID, redirect_uri: u.origin + '/auth/callback', response_type: 'code', scope: 'openid', prompt: 'select_account', state: await sign(e, 'st', { ch, app: u.searchParams.get('to') === 'app' }, 900) }); return Response.redirect(g.href, 302);
    }
    if (u.pathname === '/auth/callback') {
      const s = await verify(e, 'st', u.searchParams.get('state')), code = u.searchParams.get('code'); if (!s || !code) return page('Kirilmadi', '<p>O‘yinga qaytib, qayta urinib ko‘ring.</p>', 400);
      const r = await fetch(e.GOOGLE_TOKEN || 'https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code, client_id: e.GOOGLE_ID, client_secret: e.GOOGLE_SECRET, redirect_uri: u.origin + '/auth/callback', grant_type: 'authorization_code' }) });
      let c = null; try { c = JSON.parse(new TextDecoder().decode(un64((await r.json()).id_token.split('.')[1]))); } catch { } // token to'g'ridan-to'g'ri Google'dan TLS orqali keladi
      if (!c?.sub || c.aud !== e.GOOGLE_ID || !['https://accounts.google.com', 'accounts.google.com'].includes(c.iss) || c.exp * 1000 < Date.now()) return page('Kirilmadi', '<p>Google javobi tasdiqlanmadi. Qayta urinib ko‘ring.</p>', 400);
      const k = await sign(e, 'kod', { uid: 'g' + (await mac(e, 'google:' + c.sub)).slice(0, 24), ch: s.ch }, 180); // Google raqami ham, email ham saqlanmaydi
      return s.app ? page('Tayyor', `<p>Hisobingiz tasdiqlandi.</p><p><a href="uz.urganch.hayot://kirish?k=${k}">O‘yinga qaytish</a></p>`) : new Response(null, { status: 302, headers: { location: '/#k=' + k, 'cache-control': 'no-store' } });
    }
    if (u.pathname === '/holat') return Response.json({ google: !!e.GOOGLE_ID, versiya: '1.2' });
    return fayl(q, e, u.pathname === '/' ? 'index.html' : u.pathname.slice(1));
  },
};

export class Hisob extends DurableObject {
  constructor(c, e) {
    super(c, e); this.q = c.storage.sql; for (const t of ['CREATE TABLE IF NOT EXISTS acc(uid TEXT PRIMARY KEY,pid TEXT UNIQUE,name TEXT,nkey TEXT UNIQUE,state TEXT,rev INTEGER DEFAULT 0,quota REAL DEFAULT 500000,saved INTEGER,strikes INTEGER DEFAULT 0,struck INTEGER DEFAULT 0,mute INTEGER DEFAULT 0,ban INTEGER DEFAULT 0,sid TEXT,zone TEXT,made INTEGER,seen INTEGER)', 'CREATE TABLE IF NOT EXISTS photo(uid TEXT,k TEXT,d TEXT,PRIMARY KEY(uid,k))', 'CREATE TABLE IF NOT EXISTS rep(id INTEGER PRIMARY KEY AUTOINCREMENT,at INTEGER,by TEXT,pid TEXT,name TEXT,text TEXT,why TEXT,UNIQUE(by,pid,text))', 'CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT)']) this.q.exec(t);
  }
  one(s, ...a) { return this.q.exec(s, ...a).toArray()[0]; }
  owner() { return this.one("SELECT v FROM kv WHERE k='owner'")?.v; }
  /** Kirish. Bitta hisob bir vaqtda bitta qurilmada: oldingi seans yopiladi. */
  async join(uid, zone, sid) {
    const now = Date.now(); let a = this.one('SELECT * FROM acc WHERE uid=?', uid); if (!a) { const n = this.one('SELECT COUNT(*) n FROM acc').n; this.q.exec('INSERT INTO acc(uid,pid,state,saved,made) VALUES(?,?,?,?,?)', uid, rid(6), JSON.stringify(yangi(n)), now, now); a = this.one('SELECT * FROM acc WHERE uid=?', uid); }
    if (a.ban) return { ban: true }; if (a.sid && a.zone && a.zone !== zone) await hudud(this.env, a.zone).kick(uid, a.sid, 4001).catch(() => { });
    this.q.exec('UPDATE acc SET sid=?,zone=?,seen=? WHERE uid=?', sid, zone, now, uid); return { pid: a.pid, name: a.name, state: JSON.parse(a.state), rev: a.rev, mute: a.mute, own: this.owner() === uid, photos: Object.fromEntries(this.q.exec('SELECT k,d FROM photo WHERE uid=?', uid).toArray().map(r => [r.k, r.d])) };
  }
  leave(uid, sid) { this.q.exec('UPDATE acc SET sid=NULL,zone=NULL WHERE uid=? AND sid=?', uid, sid); }
  setName(uid, name) { const er = nameError(name); if (er) return er; const k = name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), o = this.one('SELECT uid FROM acc WHERE nkey=?', k); if (o && o.uid !== uid) return 'Bu ism band'; const a = this.one('SELECT name FROM acc WHERE uid=?', uid); if (a?.name) return 'Ism tanlangan'; this.q.exec('UPDATE acc SET name=?,nkey=? WHERE uid=?', name, k, uid); return null; }
  save(uid, sid, rev, raw) {
    const a = this.one('SELECT state,rev,quota,saved,sid FROM acc WHERE uid=?', uid), now = Date.now(); if (!a || a.sid !== sid) return { kick: true }; const old = JSON.parse(a.state); if (rev !== a.rev) return { state: old, rev: a.rev, why: 'rev' };
    const s = tozala(raw); if (!s) return { state: old, rev: a.rev, why: 'xato' }; const up = boylik(s) - boylik(old), quota = Math.min(ZAXIRA, a.quota + (now - a.saved) / MIN * tezlik(old)); if (up > quota) return { state: old, rev: a.rev, why: 'tez' };
    this.q.exec('UPDATE acc SET state=?,rev=rev+1,quota=?,saved=? WHERE uid=?', JSON.stringify(s), quota - Math.max(0, up), now, uid); return { rev: a.rev + 1, lvl: daraja(s) };
  }
  photo(uid, k, d) { this.q.exec('INSERT OR REPLACE INTO photo VALUES(?,?,?)', uid, k, d); }
  /** Jazo pog'onasi: ogohlantirish, 10 daqiqa, 1 kun, 7 kun; keyingisi egasining qaroriga. 30 kun toza yursa, noldan. */
  strike(uid, text, danger) {
    const a = this.one('SELECT pid,name,strikes,struck,mute FROM acc WHERE uid=?', uid), now = Date.now(); let n = now - a.struck > 30 * DAY ? 0 : a.strikes, ms = 0; if (danger) { ms = DAY; n = Math.max(n, 2); } else ms = [0, 10 * MIN, DAY, 7 * DAY][Math.min(n, 3)]; n++; const mute = Math.max(a.mute, ms ? now + ms : 0);
    this.q.exec('UPDATE acc SET strikes=?,struck=?,mute=? WHERE uid=?', n, now, mute, uid); if (danger || n >= 5) this.report('tizim', a.pid, a.name, text, danger ? 'Tahdid yoki firibgarlik' : `${n}-marta qoida buzdi`); return { n, mute };
  }
  report(by, pid, name, text, why) { this.q.exec('INSERT OR IGNORE INTO rep(at,by,pid,name,text,why) VALUES(?,?,?,?,?,?)', Date.now(), by, pid, name, text, why); this.q.exec('DELETE FROM rep WHERE id<=(SELECT MAX(id) FROM rep)-500'); }
  claim(uid, code) { if (!this.env.OWNER_CODE || this.owner() || code !== this.env.OWNER_CODE) return false; this.q.exec("INSERT INTO kv VALUES('owner',?)", uid); return true; }
  /** Asoschi imtiyozi: faqat o'z hisobiga pul qo'shadi */
  grant(uid, sid, n) { if (this.owner() !== uid || ![1e6, 1e7, 5e7].includes(n)) return null; const a = this.one('SELECT state,rev,sid FROM acc WHERE uid=?', uid); if (a.sid !== sid) return null; const s = JSON.parse(a.state); s.money = Math.min(1e12, s.money + n); this.q.exec('UPDATE acc SET state=?,rev=rev+1 WHERE uid=?', JSON.stringify(s), uid); return { state: s, rev: a.rev + 1 }; }
  async admin(uid, m) {
    if (this.owner() !== uid) return null; const t = m.pid ? this.one('SELECT uid,zone,sid,strikes FROM acc WHERE pid=?', String(m.pid)) : null; let kick = null;
    if (m.a === 'mute' && t) { this.q.exec('UPDATE acc SET mute=? WHERE uid=?', Date.now() + DAY, t.uid); kick = { uid: t.uid, mute: Date.now() + DAY, zone: t.zone }; } if (m.a === 'ban' && t && t.uid !== uid) { this.q.exec('UPDATE acc SET ban=1 WHERE uid=?', t.uid); if (t.zone) await hudud(this.env, t.zone).kick(t.uid, t.sid, 4003).catch(() => { }); }
    if (m.a === 'ok' && t) this.q.exec('UPDATE acc SET ban=0,mute=0,strikes=0 WHERE uid=?', t.uid), kick = { uid: t.uid, mute: 0, zone: t.zone }; if (['mute', 'ban', 'yop'].includes(m.a) && m.pid) this.q.exec('DELETE FROM rep WHERE pid=?', String(m.pid)); if (kick?.zone) await hudud(this.env, kick.zone).setMute(kick.uid, kick.mute).catch(() => { });
    return { reps: this.q.exec('SELECT pid,name,why,MAX(at) at,COUNT(*) n,GROUP_CONCAT(text,\' | \') text FROM rep GROUP BY pid ORDER BY at DESC LIMIT 30').toArray().map(r => ({ ...r, text: r.text.slice(0, 400) })), bans: this.q.exec('SELECT pid,name FROM acc WHERE ban=1 LIMIT 50').toArray(), jami: this.one('SELECT COUNT(*) n FROM acc').n };
  }
}

const TICK = 200, NEAR = 170, SEE = 24, MAX = 100, f1 = v => Math.round(v * 100) / 100, OUT = /^[a-z_0-9]{1,12}$/;
export class Hudud extends DurableObject {
  constructor(c, e) { super(c, e); this.p = new Map(); this.log = []; this.cid = 1; this.timer = null; } // p: ws -> o'yinchi
  async fetch(q) {
    const [c, s] = Object.values(new WebSocketPair); s.accept(); this.z = new URL(q.url).searchParams.get('z') || '1'; const o = { ws: s, ok: false, x: 0, z: 0, r: 0, v: 0, m: 2, look: {}, seen: new Map(), last: Date.now(), tok: 40, tt: Date.now(), ct: 0, q: Promise.resolve() }; this.p.set(s, o); this.run();
    s.addEventListener('message', ev => { o.last = Date.now(); o.tok = Math.min(60, o.tok + (o.last - o.tt) / 1000 * 12); o.tt = o.last; if (--o.tok < 0) return this.drop(o, 4008); if (typeof ev.data !== 'string' || ev.data.length > 9e4) return this.drop(o, 4009); let m; try { m = JSON.parse(ev.data); } catch { return this.drop(o, 4009); } if (!m || typeof m !== 'object') return; if (m.t === 'p') return this.pos(o, m); o.q = o.q.then(() => this.msg(o, m)).catch(er => { console.error('msg', m.t, er?.message); }); });
    const end = () => this.gone(o); s.addEventListener('close', end); s.addEventListener('error', end); return new Response(null, { status: 101, webSocket: c });
  }
  send(o, m) { try { o.ws.send(JSON.stringify(m)); } catch { } }
  all(m) { const s = JSON.stringify(m); for (const o of this.p.values()) if (o.ok) try { o.ws.send(s); } catch { } }
  drop(o, code) { try { o.ws.close(code, ''); } catch { } this.gone(o); }
  gone(o) { if (!this.p.delete(o.ws)) return; if (!o.uid) return; for (const v of this.p.values()) if (v.seen.delete(o.pid)) this.send(v, { t: 'by', p: o.pid }); o.q = o.q.then(() => hisob(this.env).leave(o.uid, o.sid)).catch(() => { }); this.ctx.waitUntil(o.q); this.count(); }
  count() { this.all({ t: 'n', n: [...this.p.values()].filter(o => o.ok).length }); }
  kick(uid, sid, code) { for (const o of [...this.p.values()]) if (o.uid === uid && (!sid || o.sid === sid)) this.drop(o, code); }
  setMute(uid, t) { for (const o of this.p.values()) if (o.uid === uid) { o.mute = t; this.send(o, { t: 'er', x: t > Date.now() ? 'Shahar egasi chatingizni 1 kunga yopdi' : 'Chatingiz ochildi' }); } }
  pos(o, m) { if (!o.ok) return; for (const k of ['x', 'z', 'r', 'v']) if (!Number.isFinite(m[k])) return; const c = (v, l) => Math.max(-l, Math.min(l, v)); o.x = f1(c(m.x, 260)); o.z = f1(c(m.z, 260)); o.r = f1(c(m.r, 1e4) % 6.2831853); o.v = f1(c(m.v, 70)); o.m = [0, 1, 2, 3].includes(m.m) ? m.m : 0; o.ver = (o.ver || 0) + 1; }
  async msg(o, m) {
    const H = hisob(this.env), now = Date.now(); if (m.t === 'ping') return this.send(o, { t: 'pong', now });
    if (!o.uid) {
      let uid = null, token = null; if (m.t === 'kod') { const k = await verify(this.env, 'kod', m.k); if (k && typeof m.v === 'string' && await sha(m.v) === k.ch) uid = k.uid; } else if (m.t === 'hi') { uid = (await verify(this.env, 'ses', m.token))?.uid; if (uid?.[0] === 'm' && this.env.GOOGLE_ID) uid = null; } else if (m.t === 'mehmon' && !this.env.GOOGLE_ID && CH.test(m.id || '')) uid = 'm' + (await mac(this.env, 'mehmon:' + m.id)).slice(0, 24);
      if (!uid) { this.send(o, { t: 'kir', google: !!this.env.GOOGLE_ID }); return; } if ([...this.p.values()].filter(x => x.ok).length >= MAX) { this.send(o, { t: 'er', x: 'Shahar to‘la. Birozdan keyin kiring' }); return this.drop(o, 4010); }
      if (m.t !== 'hi') token = await sign(this.env, 'ses', { uid }, SESS); const sid = rid(9); this.kick(uid, null, 4001); const j = await H.join(uid, this.z, sid); if (j.ban) return this.drop(o, 4003); if (!this.p.has(o.ws)) return H.leave(uid, sid);
      Object.assign(o, { uid, sid, pid: j.pid, name: j.name, mute: j.mute, own: j.own, lvl: daraja(j.state) }); this.send(o, { t: 'ok', you: { pid: j.pid, name: j.name, own: j.own, mute: j.mute }, state: j.state, photos: j.photos, rev: j.rev, token, now }); if (o.name) this.enter(o); return;
    }
    if (m.t === 'ism') { const er = await H.setName(o.uid, String(m.n || '').trim().replace(/\s+/g, ' ')); if (er) return this.send(o, { t: 'ismx', x: er }); o.name = String(m.n).trim().replace(/\s+/g, ' '); this.send(o, { t: 'ismok', n: o.name }); return this.enter(o); }
    if (!o.ok) return;
    if (m.t === 'l') { const car = OUT.test(m.car) ? m.car : 'shovot', out = OUT.test(m.out) ? m.out : 'p_oddiy', col = Number.isInteger(m.col) && m.col >= 0 && m.col <= 0xffffff ? m.col : null; o.look = { car, out, col }; o.lv = (o.lv || 0) + 1; return; }
    if (m.t === 's') { const r = await H.save(o.uid, o.sid, m.rev, m.s); if (r.kick) return this.drop(o, 4001); if (r.lvl && r.lvl !== o.lvl) { o.lvl = r.lvl; o.lv = (o.lv || 0) + 1; } return this.send(o, r.state ? { t: 'st', state: r.state, rev: r.rev, why: r.why } : { t: 'sv', rev: r.rev }); }
    if (m.t === 'rasm') { if (/^[a-z]{3,10}$/.test(m.k) && typeof m.d === 'string' && m.d.length < 8e4 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.d)) await H.photo(o.uid, m.k, m.d); return; }
    if (m.t === 'c') return this.chat(o, String(m.x || ''), now);
    if (m.t === 'shik') { const c = this.log.find(c => c.i === m.i); if (c && c.p !== o.pid && now - (o.rt || 0) > 3000) { o.rt = now; await H.report(o.pid, c.p, c.n, c.raw, 'Shikoyat'); } return this.send(o, { t: 'er', x: 'Shikoyatingiz yuborildi' }); }
    if (m.t === 'egasi') { if (now - (o.et || 0) < 3000) return; o.et = now; if (await H.claim(o.uid, String(m.k || ''))) { o.own = true; this.send(o, { t: 'egasi' }); } else this.send(o, { t: 'er', x: 'Kod noto‘g‘ri' }); return; }
    if (m.t === 'adm' && o.own) { if (m.a === 'elon') { const x = check(String(m.x || '')).text; if (x) this.all({ t: 'elon', x }); return; } if (m.a === 'pul') { const r = await H.grant(o.uid, o.sid, m.n); if (r) this.send(o, { t: 'st', ...r, why: 'pul' }); return; } const r = await H.admin(o.uid, m); if (r) this.send(o, { t: 'adm', ...r }); }
  }
  enter(o) { o.ok = true; o.lv = 1; this.send(o, { t: 'kirdi', log: this.log.slice(-20).map(({ raw, ...c }) => c) }); this.count(); }
  async chat(o, raw, now) {
    if (o.mute > now) { const m = Math.ceil((o.mute - now) / MIN); return this.send(o, { t: 'er', x: `Chat siz uchun yopiq: yana ${m > 1440 ? Math.ceil(m / 1440) + ' kun' : m > 60 ? Math.ceil(m / 60) + ' soat' : m + ' daqiqa'}` }); }
    const c = check(raw); if (!c.text) return; if (now - o.ct < 1200 || c.text === o.lt && now - o.ct < 20000) return this.send(o, { t: 'er', x: 'Sekinroq yozing' }); o.ct = now; o.lt = c.text; if (c.block) return this.send(o, { t: 'er', x: c.block });
    if (c.bad || c.danger) { const r = await hisob(this.env).strike(o.uid, raw.slice(0, 140), c.danger); o.mute = r.mute; this.send(o, { t: 'jazo', n: r.n, mute: r.mute, danger: c.danger }); if (c.danger) return; }
    const e = { i: this.cid++, p: o.pid, n: o.name, x: c.text, at: now, own: o.own || undefined }; this.log.push({ ...e, raw: raw.slice(0, 140) }); if (this.log.length > 200) this.log.shift(); this.all({ t: 'c', ...e });
  }
  /** Har 0,2 soniyada: har kimga faqat yaqinidagi eng yaqin 24 kishi, va faqat o'zgarganlari yuboriladi */
  run() { this.timer ??= setInterval(() => { try { this.tick(); } catch (e) { console.error('tick', e?.message); } }, TICK); }
  tick() {
    const now = Date.now(), P = [...this.p.values()]; if (!P.length) { clearInterval(this.timer); this.timer = null; return; } for (const o of P) if (now - o.last > 70000 || !o.uid && now - o.last > 20000) this.drop(o, 4008); const L = P.filter(o => o.ok);
    for (const o of L) {
      const near = o.m === 2 ? [] : L.filter(a => a !== o && a.ver && a.m !== 2).map(a => [Math.hypot(a.x - o.x, a.z - o.z), a]).filter(([d]) => d < NEAR).sort((a, b) => a[0] - b[0]).slice(0, SEE).map(a => a[1]), ids = new Set(near.map(a => a.pid)), w = [], inf = [], by = [];
      for (const a of near) { const s = o.seen.get(a.pid) || { v: -1, l: -1 }; if (s.l !== a.lv) { inf.push({ p: a.pid, n: a.name, l: a.lvl, own: a.own || undefined, ...a.look }); s.l = a.lv; } if (s.v !== a.ver) { w.push([a.pid, a.x, a.z, a.r, a.v, a.m]); s.v = a.ver; } o.seen.set(a.pid, s); }
      for (const id of o.seen.keys()) if (!ids.has(id)) { o.seen.delete(id); by.push(id); } if (w.length || inf.length || by.length) this.send(o, { t: 'w', ...(inf.length && { i: inf }), ...(w.length && { w }), ...(by.length && { b: by }) });
    }
  }
}
