// Hudud: shaharning real vaqtdagi bir bo'lagi. Pul, uy va do'kon hisobi shu yerda yuritiladi: telefon faqat "shuni qildim" deb amal yuboradi,
// server uni o'sha qoidalar (src/qoida.js) bilan o'zi qayta bajaradi. Harakat, chat va ovoz ham shu yerdan o'tadi.
import { DurableObject } from 'cloudflare:workers';
import { check } from './filtr.js';
import { sign, verify, sha, mac, rid } from './kalit.js';
import { uyQisqa, dokQisqa } from './hisob.js';
import { orindiq, SHOPT, GOODS } from '../src/data.js';
import { cheklov } from '../src/dunyo.js';
import { amal, dokOl, daraja, boylik, uyKor, shaharSoati } from '../src/qoida.js';
import { dokonim, dokNarx, turBor } from '../src/qoida15.js';
const TICK = 200, NEAR = 170, SEE = 24, MAX = 100, MIN = 6e4, DAY = 864e5, SESS = 90 * 86400, CH = /^[A-Za-z0-9_-]{43}$/;
/** Ovoz va yaqin chat eshitiladigan masofa, bir vaqtda eshitiladigan odam soni */
const ESHIT = 32, YAQIN = 45, GAP = 5;
/** Bepul tarifda kuniga taxminan 2 mln kiruvchi xabar: ovoz shundan oldin to'xtaydi, o'yin esa davom etadi */
const OVOZ_KUN = 1.4e6;
const MUHIM = new Set(['mashina', 'ruxsat', 'qur', 'qurildi', 'dkatta', 'sotuvchi', 'dtur', 'jihoz', 'chipta', 'kiyim', 'darvoza', 'hovli', 'kassa', 'boya', 'dbez', 'ubez', 'dkirish', 'kirish', 'qism', 'ornat', 'yech', 'tuzat', 'yuvdir', 'jarima', 'jartol', 'zakaz', 'hikoya', 'vol', 'yutuq', 'bsot', 'yetkaz', 'inkas']);
// 1.4 telefonlari yangi do'kon turlari va yangi mollarni bilmaydi: ularga tushunarli ko'rinishda yuboriladi, haqiqiy hisob o'zgarmaydi
const ESKI_TUR = new Set(['oziq', 'kiyim', 'telefon', 'dori', 'qurilish', 'choyxona']), ESKI_MOL = new Set(Object.keys(GOODS).slice(0, Object.keys(GOODS).indexOf('esdalik') + 1)), HARF = String.fromCharCode(96 + ESKI_MOL.size);
const eskiL = o => Object.fromEntries(Object.entries(o).filter(([k]) => !GOODS[k] || ESKI_MOL.has(k))), eskiState = s => ({ ...s, trunk: eskiL(s.trunk), shop: { ...s.shop, tur: ESKI_TUR.has(s.shop.tur) ? s.shop.tur : 'oziq', stock: eskiL(s.shop.stock), price: eskiL(s.shop.price), jav: ESKI_TUR.has(s.shop.tur) ? s.shop.jav.map(k => ESKI_MOL.has(k) ? k : '') : [] } });
const eskiDok = (r, i) => { const [no, n, p, k] = r, y = !ESKI_TUR.has(k?.t); return [no, n, i ? `${p}~${no}` : p, k && { ...k, t: y ? 'oziq' : k.t, j: y || k.j && [...k.j].some(c => c > HARF) ? undefined : k.j }]; };
/** Ikki o'yinchi bir joydami: ikkalasi ham joylashgan va bitta sahnada (0 - shahar, 1.. - uzoq safar shaharlari) */
const birga = (a, b) => a.m !== 2 && b.m !== 2 && a.sah === b.sah;
const mas = (a, b) => Math.hypot(a.x - b.x, a.z - b.z, (a.y - b.y) * 2.5), kun = now => new Date(now).toISOString().slice(0, 10);

export class Hudud extends DurableObject {
  constructor(c, e) { super(c, e); this.p = new Map; this.log = []; this.cid = 1; this.raqam = 0; this.timer = null; this.reja = null; this.kalit = new Map; this.sarf = { kun: '', n: 0, ov: 0, y: 0 }; c.blockConcurrencyWhile(async () => { this.sarf = { ...this.sarf, ...await c.storage.get('sarf') }; }); }
  get H() { return this.env.HISOB.get(this.env.HISOB.idFromName('hisob')); }
  async fetch(q) {
    const [c, s] = Object.values(new WebSocketPair), u = new URL(q.url); try { s.binaryType = 'arraybuffer'; } catch { } s.accept(); this.z = u.searchParams.get('z') || '1';
    if (u.searchParams.get('v') !== '2') { s.send(JSON.stringify({ t: 'elon', x: 'O‘yinning yangi versiyasi chiqdi: katta shahar, har kimga alohida uy va do‘kon, ovozli chat. Yangi APK faylni eskisining ustiga o‘rnating. Hisobingiz va pulingiz joyida turibdi.' })); s.addEventListener('message', () => { }); setTimeout(() => { try { s.close(4009, ''); } catch { } }, 15000); return new Response(null, { status: 101, webSocket: c }); }
    const now = Date.now(), o = { ws: s, r15: +u.searchParams.get('r') >= 15, ok: false, x: 0, y: 0, z: 0, r: 0, v: 0, m: 2, sah: 0, cp: null, ver: 0, seen: new Map(), last: now, tok: 40, tt: now, bt: 40, bl: now, ct: 0, dq: 0, dost: [], hid: new Set, jim: new Set, gap: new Map, eshit: false, mic: false, hay: null, q: Promise.resolve() }; this.p.set(s, o); this.run();
    s.addEventListener('message', ev => {
      const now = Date.now(), d = ev.data; o.last = now; this.hisobla(now); if (typeof d !== 'string') { o.bt = Math.min(60, o.bt + (now - o.bl) / 1000 * 30); o.bl = now; if (--o.bt >= 0 && d instanceof ArrayBuffer) this.ikkilik(o, d, now); return; }
      o.tok = Math.min(60, o.tok + (now - o.tt) / 1000 * 10); o.tt = now; if (--o.tok < 0) return this.drop(o, 4008); if (d.length > 9e4) return this.drop(o, 4009); let m; try { m = JSON.parse(d); } catch { return this.drop(o, 4009); } if (!m || typeof m !== 'object') return;
      o.q = o.q.then(() => this.msg(o, m, Date.now())).catch(er => { console.error('msg', m.t, er?.stack || er?.message); });
    });
    const end = () => this.gone(o); s.addEventListener('close', end); s.addEventListener('error', end); return new Response(null, { status: 101, webSocket: c });
  }
  send(o, m) { try { o.ws.send(JSON.stringify(m)); } catch { } }
  er(o, x) { this.send(o, { t: 'er', x }); }
  all(m, f) { const s = JSON.stringify(m); for (const o of this.p.values()) if (o.ok && (!f || f(o))) try { o.ws.send(s); } catch { } }
  drop(o, code) { try { o.ws.close(code, ''); } catch { } this.gone(o); }
  odam(pid) { for (const o of this.p.values()) if (o.ok && o.pid === pid) return o; return null; }
  uidli(uid) { for (const o of this.p.values()) if (o.ok && o.uid === uid) return o; return null; }
  gone(o) { if (!this.p.delete(o.ws)) return; if (!o.uid) return; const bor = o.ok; o.ok = false; for (const v of this.p.values()) if (v.seen.delete(o.no)) this.send(v, { t: 'w', b: [o.no] }); o.q = o.q.then(() => this.saqla(o)).then(() => this.H.chiqish(o.uid, o.sid)).catch(() => { }); this.ctx.waitUntil(o.q); if (bor) { this.count(); this.dostga(o); } }
  count() { this.all({ t: 'n', n: [...this.p.values()].filter(o => o.ok).length }); }
  kick(uid, sid, code) { for (const o of [...this.p.values()]) if (o.uid === uid && (!sid || o.sid === sid)) this.drop(o, code); }
  setMute(uid, t) { for (const o of this.p.values()) if (o.uid === uid) { o.mute = t; this.send(o, { t: 'mute', mute: t }); this.er(o, t > Date.now() ? 'Shahar egasi chat va ovozingizni 1 kunga yopdi' : 'Chat va ovozingiz ochildi'); } }

  // ---------- kunlik sarf (bepul tarif chegarasidan chiqib ketmaslik uchun) ----------
  hisobla(now) { const k = kun(now), s = this.sarf; if (s.kun !== k) { s.kun = k; s.n = s.ov = 0; } s.n++; if (now - s.y > 60000) { s.y = now; this.ctx.storage.put('sarf', { kun: s.kun, n: s.n, ov: s.ov }); } }

  // ---------- kirish ----------
  async tanish(o, m) {
    const H = this.H, e = this.env, google = !!e.GOOGLE_ID, kir = xato => this.send(o, { t: 'kir', google, xato }); let uid = null, token = true, ulandi; o.cid = typeof m.cid === 'string' && /^[\w-]{6,16}$/.test(m.cid) ? m.cid : 'telefon';
    if (m.t === 'hi') { const s = await verify(e, 'ses', m.token); uid = s?.uid; token = s && s.exp - Date.now() < 60 * DAY; }
    else if (m.t === 'mehmon' && CH.test(m.id || '')) uid = 'm' + (await mac(e, 'mehmon:' + m.id)).slice(0, 24);
    else if (m.t === 'kod') {
      const k = await verify(e, 'kod', m.k); if (!k || typeof m.v !== 'string' || await sha(m.v) !== k.ch) return kir('Google orqali kirish muddati o‘tib ketdi. Qayta urinib ko‘ring.'); const men = m.token ? (await verify(e, 'ses', m.token))?.uid || null : null;
      if (men) await this.yop(men); const r = await H.google(k.gid, men); if (r.L) return this.tanlov(o, k.gid, r.L); uid = r.uid; ulandi = r.ulandi;
    } else if (m.t === 'tanla') { const k = await verify(e, 'tan', m.k); uid = k && Number.isInteger(m.i) ? await H.googleTanla(k.gid, k.L, k.L[m.i]) : null; if (!uid) return kir('Qayta urinib ko‘ring.'); }
    if (!uid) return kir(); if ([...this.p.values()].filter(x => x.ok).length >= MAX) { this.er(o, 'Shahar to‘la. Birozdan keyin kiring'); return this.drop(o, 4010); }
    await this.yop(uid, o); const sid = rid(9), j = await H.kirish(uid, this.z, sid); if (j.ban) return this.drop(o, 4003); if (!this.p.has(o.ws)) return H.chiqish(uid, sid);
    const s = JSON.parse(j.state), meta = JSON.parse(j.meta), t = shaharSoati(Date.now()); meta.lim ||= {}; meta.q ||= {}; s.day = Math.floor(t / 24); s.hour = t % 24;
    Object.assign(o, { uid, sid, pid: j.pid, name: j.name, mute: j.mute, own: j.own, google: j.google, s, meta, hid: new Set(s.hid), jim: new Set(s.jim), eslat: j.eslat, sv: Date.now(), kir: false, dq: meta.q[o.cid] || 0, x: s.pos[0], z: s.pos[1], y: s.pos[5] });
    this.send(o, { t: 'ok', you: { pid: j.pid, name: j.name, own: j.own, mute: j.mute, google: j.google }, state: o.r15 ? s : eskiState(s), q: o.dq, photos: j.photos, token: token ? await sign(e, 'ses', { uid }, SESS) : undefined, now: Date.now(), yoq: j.yoq || undefined, ulandi, gbor: google }); if (o.name) await this.kirdi(o);
  }
  /** Shu hisobning boshqa ulanishini yopadi: avval o'sha yerdagi oxirgi holat saqlanadi */
  async yop(uid, men) { for (const x of [...this.p.values()]) if (x.uid === uid && x !== men) { await x.q.catch(() => { }); await this.saqla(x); this.drop(x, 4001); await x.q.catch(() => { }); } }
  async tanlov(o, gid, L) { this.send(o, { t: 'tanlov', k: await sign(this.env, 'tan', { gid, L: L.map(a => a.uid) }, 900), L: L.map(({ uid, ...a }) => a) }); }
  async kirdi(o) {
    if (!this.reja) { const r = await this.H.hammasi(); this.reja ||= { dok: new Map(r.dok.map(d => [d[0], d])), hov: new Map(r.hov.map(d => [d[0], d])) }; } const [D, xab] = await Promise.all([this.H.dostlar(o.uid), this.H.oqilmagan(o.uid)]); if (!this.p.has(o.ws)) return;
    do this.raqam = this.raqam % 65000 + 1; while ([...this.p.values()].some(x => x.no === this.raqam)); o.dost = D; o.no = this.raqam; o.ok = true; o.lv = 1; this.kor(o);
    this.send(o, { t: 'kirdi', dok: o.r15 ? [...this.reja.dok.values()] : this.eskiDoklar(), hov: [...this.reja.hov.values()], log: this.log.filter(c => c.k === 's' && !o.hid.has(c.p)).slice(-20).map(({ raw, ...c }) => c), dost: this.dostKor(o), xab }); const es = [o.eslat, o.r15 ? null : 'O‘yinning 1.5 versiyasi chiqdi: taksi, YPX, ko‘p biznes, ob-havo va boshqalar. Yangi APK ni eskisining ustiga o‘rnating: hisobingiz joyida qoladi.'].filter(Boolean).join(' '); if (es) { this.send(o, { t: 'elon', x: es }); o.eslat = null; } this.count(); this.dostga(o);
  }

  /** 1.4 telefoni bitta odamda bitta do'kon deb biladi: qo'shimchalari boshqa belgi bilan yuboriladi */
  eskiDoklar() { const n = new Set; return [...this.reja.dok.values()].map(r => { const q = n.has(r[2]); n.add(r[2]); return eskiDok(r, q); }); }
  /** Do'konlar o'zgarishini hammaga aytadi */
  dokAyt(L, f) { if (!L.length) return; this.all({ t: 'dk', d: L }, x => x.r15 && f(x)); this.all({ t: 'dk', d: L.map(r => eskiDok(r, [...this.reja.dok.values()].find(q => q[2] === r[2])?.[0] !== r[0])) }, x => !x.r15 && f(x)); }

  // ---------- amallar ----------
  /** Telefon navbatdagi amallarni tartib raqami bilan yuboradi: aloqa uzilib qayta yuborilsa ham ikki marta bajarilmaydi */
  amallar(o, m, now) {
    if (!o.ok || !Array.isArray(m.l) || !Number.isInteger(m.n) || m.l.length > 400) return; const soat = shaharSoati(now), q = o.meta.q, s = o.s, c = { soat, online: true, lim: o.meta.lim, hozir: now }; s.day = Math.floor(soat / 24); s.hour = soat % 24; let k = q[o.cid] || 0, er = null;
    for (let i = 0; i < m.l.length; i++) { const n = m.n + i, a = m.l[i]; if (n <= k) continue; if (n !== k + 1) { er = 'tartib'; break; } k = n; const r = amal(s, a, c); if (r.er) er = r.er; if (MUHIM.has(a?.t)) o.sv = Math.min(o.sv, now - 27000); o.kir = true; }
    delete q[o.cid]; q[o.cid] = k; for (const x of Object.keys(q).slice(0, -4)) delete q[x]; if (o.hidK !== s.hid) { o.hidK = s.hid; o.hid = new Set(s.hid); } if (o.jimK !== s.jim) { o.jimK = s.jim; o.jim = new Set(s.jim); }
    this.kor(o); if (er) this.holat(o, 'tuzatish', { x: er }); else this.send(o, { t: 'a', n: k, d: o.dq, p: s.money });
  }
  holat(o, why, b) { this.send(o, { t: 'st', state: o.r15 ? o.s : eskiState(o.s), q: o.meta.q[o.cid] || 0, d: o.dq, why, ...b }); }
  /** Boshqalarga ko'rinadigan qism o'zgargan bo'lsa, hammaga aytadi */
  kor(o) {
    const s = o.s, l = JSON.stringify([s.car, s.colors[s.car] ?? null, s.outfit, daraja(s)]), u = JSON.stringify(uyQisqa(s)), d = JSON.stringify(dokQisqa(s)), j = JSON.stringify(s.uy.jih); if (l !== o.lk) { o.lk = l; o.lv = (o.lv || 0) + 1; }
    if (u !== o.uk || o.unk !== s.uy.no) { const bir = o.uk === undefined; o.uk = u; o.unk = s.uy.no; const r = [s.uy.no, o.name, o.pid, JSON.parse(u)], e = this.reja.hov.get(s.uy.no); this.reja.hov.set(s.uy.no, r); if (!bir || JSON.stringify(e) !== JSON.stringify(r)) this.all({ t: 'hv', d: [r] }, x => x !== o); }
    if (d !== o.dk) { o.dk = d; const Y = []; for (const [no, k] of JSON.parse(d) || []) { const r = [no, o.name, o.pid, k], e = this.reja.dok.get(no); if (JSON.stringify(e) === JSON.stringify(r)) continue; this.reja.dok.set(no, r); Y.push(r); } this.dokAyt(Y, x => x !== o); }
    if (j !== o.jk) { const bir = o.jk === undefined; o.jk = j; if (!bir) this.all({ t: 'jihx', no: s.uy.no }, x => x !== o); }
  }
  async saqla(o) {
    if (!o.uid || !o.kir || o.tik) return; o.kir = false; o.sv = Date.now(); const k = o.meta.q[o.cid] || 0, s = o.s, ok = await this.H.saqla(o.uid, o.sid, JSON.stringify(s), JSON.stringify(o.meta), JSON.stringify(uyQisqa(s)), JSON.stringify(dokQisqa(s)), [s.xp, boylik(s), s.stats.earned]).catch(() => null);
    if (ok === null) { o.kir = true; return; } if (!ok) return !o.tik && this.p.has(o.ws) && this.drop(o, 4001); if (k > o.dq) { o.dq = k; this.send(o, { t: 'a', d: k }); }
  }
  /** Hovliga kira oladimi: egasi, hamma (0), do'stlar (1) yoki taklif qilinganlar */
  ruxsat(r, e) { return !e || e[2] === r.pid || !e[3]?.kir || e[3].kir === 1 && r.dost.some(d => d.ok && d.p === e[2]) || (this.kalit.get(e[2] + '>' + r.pid) || 0) > Date.now(); }

  // ---------- xabarlar ----------
  async msg(o, m, now) {
    const H = this.H, t = m.t; if (t === 'ping') return this.send(o, { t: 'pong', now }); if (!o.uid) return this.tanish(o, m);
    if (t === 'ism') { if (o.ok) return; const n = String(m.n || '').trim().replace(/\s+/g, ' '), er = await H.setName(o.uid, n); if (er) return this.send(o, { t: 'ismx', x: er }); o.name = n; this.send(o, { t: 'ismok', n }); return this.kirdi(o); }
    if (!o.ok) return; if (t === 'a') return this.amallar(o, m, now); if (t === 'c') return this.chat(o, m, now); if (t === 'v') { o.eshit = !!m.e; o.mic = !!m.m; return; } if (t === 'so') { if (now - (o.st || 0) > 4000) { o.st = now; this.holat(o, 'sorov'); } return; }
    if (t === 'jih' && m.d) { const no = m.no, e = Number.isInteger(no) && this.reja.dok.get(no); if (!e) return; const x = this.odam(e[2]); return this.send(o, { t: 'dj', no, j: x ? dokonim(x.s, no)?.jih || [] : await H.dokJih(no) }); } // do'kon jihozlari: derazadan ham ko'rinadi, ruxsat shart emas
    if (t === 'jih') { const no = m.no, e = this.reja.hov.get(no); if (!Number.isInteger(no) || !e) return; if (!this.ruxsat(o, e)) return this.send(o, { t: 'jih', no, j: [], yoq: 1 }); const x = this.odam(e[2]); return this.send(o, { t: 'jih', no, j: x ? uyKor(x.s).jih : await H.jihoz(no) }); }
    if (t === 'dok') { const yoq = x => this.send(o, { t: 'yoq', x }), s = o.s, tur = Object.prototype.hasOwnProperty.call(SHOPT, m.tur) ? m.tur : 'oziq'; if (turBor(s, tur)) return yoq('Bu turdagi do‘koningiz bor. Har turdan bittadan ochiladi'); if (s.money < dokNarx(s, tur)) return yoq('Pul yetmaydi'); const er = await H.dokBand(o.uid, o.sid, m.no); if (er) return yoq(er); const r = dokOl(s, m.no, tur); if (typeof r === 'string') { await H.dokQayt(o.uid, m.no); return yoq(r); } o.kir = true; this.kor(o); await this.saqla(o); return this.holat(o, 'dokon', { no: m.no }); }
    if (t === 'promo') { if (now - (o.pt || 0) < 2500) return this.send(o, { t: 'yoq', x: 'Biroz kuting' }); o.pt = now; const r = await H.promoUse(o.uid, o.sid, m.k); if (r.er) return this.send(o, { t: 'yoq', x: r.er }); o.s.money = Math.min(1e12, o.s.money + r.sum); o.kir = true; await this.saqla(o); return this.holat(o, 'promo', { sum: r.sum }); }
    if (t === 'rasm') { if (/^[a-z]{3,10}$/.test(m.k) && typeof m.d === 'string' && m.d.length < 8e4 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.d)) await H.photo(o.uid, m.k, m.d); return; }
    // mashinada birga
    if (t === 'bir') { const d = this.odam(m.p), y = d && [...this.p.values()].filter(x => x.hay === d), er = !d || d === o || d.m !== 1 || !birga(d, o) || Math.hypot(d.x - o.x, d.z - o.z) > 9 ? 'Mashina uzoqlashib ketdi' : Math.abs(d.v) > 4 ? 'Mashina to‘xtasin' : d.hid.has(o.pid) || o.hid.has(d.pid) || d.s.soz.yo === 2 || d.s.soz.yo === 1 && !d.dost.some(x => x.ok && x.p === o.pid) ? `${d.name} hozir yo‘lovchi olmayapti` : y.length + 1 >= orindiq(d.s.car) ? 'Mashinada bo‘sh joy yo‘q' : null; if (er) return this.er(o, er); o.hay = d; o.m = 6; o.ver++; this.send(o, { t: 'bir', no: d.no, j: y.length }); return this.er(d, `${o.name} mashinangizga o‘tirdi`); }
    if (t === 'tush') { o.hay = null; return; }
    // signal: yaqindagilar eshitadi
    if (t === 'sig') { if (now - (o.sgt || 0) < 500 || o.m !== 1) return; o.sgt = now; for (const x of this.p.values()) if (x !== o && x.ok && x.r15 && birga(x, o) && mas(x, o) < 90 && !x.hid.has(o.pid)) this.send(x, { t: 'sig', no: o.no }); return; }
    // reyting: eng yaxshi 50 kishi, f - do'stlar orasida
    if (t === 'top') { const k = ['d', 'b', 'h'].includes(m.k) ? m.k : 'h'; if (now - (o.tpt || 0) < 400) return; o.tpt = now; if (!o.tpb) o.kir = o.tpb = true; if (o.kir) await this.saqla(o); return this.send(o, { t: 'top', k, f: m.f ? 1 : 0, ...await H.reyting(o.uid, k, !!m.f) }); }
    // odamlar
    if (t === 'royxat') return this.send(o, { t: 'royxat', L: [...this.p.values()].filter(x => x.ok && x !== o && !x.hid.has(o.pid)).slice(0, 100).map(x => ({ p: x.pid, n: x.name, l: daraja(x.s), m: birga(x, o) ? Math.round(mas(x, o)) : null })) });
    if (t === 'qayer') { const d = this.odam(m.p); if (!d || !o.dost.some(x => x.ok && x.p === m.p)) return this.er(o, 'Do‘stingiz hozir shaharda emas'); if (d.m === 2 || d.sah) return this.er(o, `${d.name} hozir uzoq safarda`); return this.send(o, { t: 'qayer', n: d.name, x: d.x, z: d.z }); }
    if (t === 'dost') { if (now - (o.dt || 0) < 700) return this.er(o, 'Biroz sekinroq'); o.dt = now; if (m.a === 'sorov' && this.odam(m.p)?.hid.has(o.pid)) return this.er(o, 'Bu o‘yinchi so‘rov qabul qilmaydi'); const r = await H.dost(o.uid, o.pid, String(m.p), m.a); if (r.er) return this.er(o, r.er); const d = this.uidli(r.uid); for (const x of [o, d]) if (x) { x.dost = await H.dostlar(x.uid); this.send(x, { t: 'dost', L: this.dostKor(x) }); } if (r.sorov) { this.er(o, 'Do‘stlik so‘rovi yuborildi'); if (d) this.send(d, { t: 'sorov', n: o.name, p: o.pid }); } if (r.dost) { this.er(o, 'Endi do‘stsiz'); if (d) this.er(d, `${o.name} bilan do‘st bo‘ldingiz`); } return; }
    if (t === 'taklif') { const d = this.odam(m.p); if (!d || d.hid.has(o.pid)) return this.er(o, 'Bu o‘yinchi hozir shaharda emas'); if (now - (o.kt || 0) < 4000) return this.er(o, 'Biroz kuting'); o.kt = now; for (const [k, v] of this.kalit) if (v < now) this.kalit.delete(k); this.kalit.set(o.pid + '>' + d.pid, now + 72e5); this.send(d, { t: 'taklif', p: o.pid, n: o.name, no: o.s.uy.no }); return this.er(o, `${d.name} uyingizga taklif qilindi`); }
    if (t === 'xabl') return this.send(o, { t: 'xabl', L: await H.suhbatlar(o.uid) }); if (t === 'xab') { const r = await H.suhbat(o.uid, m.p); return r && this.send(o, { t: 'xab', ...r, xab: await H.oqilmagan(o.uid) }); }
    if (t === 'shik') { if (now - (o.rt || 0) < 3000) return this.er(o, 'Biroz kuting'); o.rt = now; const c = m.i && this.log.find(c => c.i === m.i); if (c) { if (c.p !== o.pid) await H.report(o.pid, c.p, c.n, c.raw, 'Yozgan xabari'); } else if (m.p !== o.pid && !await H.shikoyat(o.pid, String(m.p), ['Ovozli chatda haqorat', 'Matnda haqorat', 'Firibgarlik', 'O‘yinga xalaqit'][m.s] || 'Boshqa sabab')) return; return this.er(o, 'Shikoyatingiz shahar egasiga yuborildi'); }
    // hisob va boshqaruv
    if (t === 'almash') { const r = await H.hisoblarim(o.uid); if (!r) return this.er(o, 'Avval Google hisobingizni ulang'); return this.tanlov(o, r.gid, r.L); }
    if (t === 'egasi') { if (now - (o.et || 0) < 3000) return; o.et = now; if (await H.claim(o.uid, String(m.k || ''))) { o.own = true; o.lv++; return this.send(o, { t: 'egasi' }); } return this.er(o, 'Kod noto‘g‘ri'); }
    if (t === 'adm' && o.own) {
      if (m.a === 'elon') { const x = check(String(m.x || '')).text; if (x) this.all({ t: 'elon', x }); return; } if (m.a === 'pul') { if (![1e6, 1e7, 5e7].includes(m.n)) return; o.s.money = Math.min(1e12, o.s.money + m.n); o.kir = true; await this.saqla(o); return this.holat(o, 'pul'); }
      let kod; if (m.a === 'promo') { const r = await H.promoAdd(o.uid, m); if (!r) return; if (r.er) return this.er(o, r.er); kod = r.code; }
      // zaxiradan tiklash: o'yinchi hozir o'ynayotgan bo'lsa, oxirgi holati saqlanadi, keyin qayta kiritiladi (4012: telefon o'zi qayta ulanadi)
      const d = m.a === 'tikla' ? this.odam(m.pid) : null; if (d) { await this.saqla(d); d.tik = true; } const { kor, ...r } = await H.admin(o.uid, m) || {}; if (d) { d.tik = !!kor; if (kor) this.drop(d, 4012); } if (kor) { const { hov, dok, dokx } = kor; this.reja.hov.set(hov[0], hov); for (const no of dokx) { this.reja.dok.delete(no); this.all({ t: 'dkx', no }); } for (const r of dok) this.reja.dok.set(r[0], r); this.dokAyt(dok, () => true); this.all({ t: 'hv', d: [hov] }); this.all({ t: 'jihx', no: hov[0] }); this.er(o, `${hov[1]} hisobi qaytarildi`); } else if (m.a === 'tikla') this.er(o, 'Bu zaxira topilmadi'); if (r.reps) this.send(o, { t: 'adm', ...r, kod, sarf: Math.round(this.sarf.n / 2e4) / 100 });
    }
  }
  dostKor(o) { return o.dost.map(d => ({ ...d, on: d.ok && this.odam(d.p) ? 1 : 0 })); }
  /** Do'stlariga: kirdi yoki chiqdi */
  dostga(o) { for (const x of this.p.values()) if (x.ok && x !== o && x.dost.some(d => d.ok && d.p === o.pid)) this.send(x, { t: 'dost', L: this.dostKor(x) }); }

  // ---------- matnli chat: y yaqin, d do'stlar, s shahar, x shaxsiy ----------
  async chat(o, m, now) {
    if (o.mute > now) { const q = Math.ceil((o.mute - now) / MIN); return this.er(o, `Chat siz uchun yopiq: yana ${q > 1440 ? Math.ceil(q / 1440) + ' kun' : q > 60 ? Math.ceil(q / 60) + ' soat' : q + ' daqiqa'}`); }
    const k = ['y', 'd', 's', 'x'].includes(m.k) ? m.k : 'y', raw = String(m.x || '').slice(0, 300), c = check(raw); if (!c.text) return; if (now - o.ct < 1200 || c.text === o.lt && now - o.ct < 20000) return this.er(o, 'Sekinroq yozing'); o.ct = now; o.lt = c.text; if (c.block) return this.er(o, c.block);
    if (c.bad || c.danger) { const r = await this.H.strike(o.uid, raw.slice(0, 140), c.danger); o.mute = r.mute; this.send(o, { t: 'jazo', n: r.n, mute: r.mute, danger: c.danger }); if (c.danger) return; }
    const e = { i: this.cid++, k, p: o.pid, n: o.name, x: c.text, at: now, own: o.own || undefined }, kor = x => !x.hid.has(o.pid) && !o.hid.has(x.pid); this.log.push({ ...e, raw: raw.slice(0, 140) }); if (this.log.length > 300) this.log.shift();
    if (k === 's') return this.all({ t: 'c', ...e }, kor); if (k === 'x') { if (this.odam(m.p)?.hid.has(o.pid)) return this.er(o, 'Bu o‘yinchi sizdan xabar qabul qilmaydi'); const r = await this.H.xabar(o.uid, o.pid, m.p, c.text); if (r.er) return this.er(o, r.er); this.send(o, { t: 'c', ...e, b: r.p, bn: r.n }); const d = this.uidli(r.uid); if (d) this.send(d, { t: 'c', ...e, b: d.pid, bn: d.name }); return; }
    const L = [...this.p.values()].filter(x => x.ok && x !== o && kor(x) && (k === 'd' ? o.dost.some(d => d.ok && d.p === x.pid) : birga(x, o) && mas(x, o) < YAQIN)); for (const x of L) this.send(x, { t: 'c', ...e }); this.send(o, { t: 'c', ...e, son: L.length });
  }

  // ---------- ikkilik xabarlar: 1 ovoz, 2 joylashuv, 3 qoldirilgan mashina ----------
  ikkilik(o, b, now) {
    if (!o.ok || b.byteLength < 4) return; const v = new DataView(b), t = v.getUint8(0);
    if (t === 2 && b.byteLength === 16) { if (o.hay) return; const p = { x: v.getInt32(2) / 100, z: v.getInt32(6) / 100 }, m = v.getUint8(1) & 15; o.sah = v.getUint8(1) >> 4; cheklov(p); o.x = p.x; o.z = p.z; o.y = Math.max(-3, Math.min(130, v.getInt16(10) / 50)); o.r = v.getUint16(12); o.v = Math.max(-70, Math.min(70, v.getInt16(14) / 100)); o.m = m < 8 && m !== 2 && m !== 6 ? m : 0; o.ver++; return; }
    if (t === 3 && b.byteLength === 11) { const p = { x: v.getInt32(1) / 100, z: v.getInt32(5) / 100 }; cheklov(p); const h = v.getUint16(9), c = o.cp; if (!c || Math.hypot(c[0] - p.x, c[1] - p.z) > .3 || c[2] !== h) { o.cp = [p.x, p.z, h]; o.lv++; } return; } // qoldirilgan mashina
    if (t !== 1 || b.byteLength > 480 || !o.mic || o.mute > now) return; if (this.sarf.ov > OVOZ_KUN || this.sarf.n > 1.7e6) { if (!o.ovt) { o.ovt = 1; this.er(o, 'Bugungi ovozli chat chegarasi tugadi. Ertaga yana ishlaydi, matnli chat ochiq'); } return; } this.sarf.ov++;
    const u = new Uint8Array(b), d = new Uint8Array(b.byteLength + 2); d[0] = 1; d[1] = o.no >> 8; d[2] = o.no & 255; d.set(u.subarray(1), 3);
    for (const x of this.p.values()) { if (x === o || !x.ok || !x.eshit || !birga(x, o) || x.hid.has(o.pid) || x.jim.has(o.pid) || o.hid.has(x.pid)) continue; const l = mas(x, o); if (l > ESHIT) continue; for (const [n, g] of x.gap) if (now - g[0] > 700) x.gap.delete(n); if (!x.gap.has(o.no) && x.gap.size >= GAP) { let uz = null; for (const [n, g] of x.gap) if (g[1] > l && (!uz || g[1] > uz[1])) uz = [n, g[1]]; if (!uz) continue; x.gap.delete(uz[0]); } x.gap.set(o.no, [now, l]); try { x.ws.send(d); } catch { } }
  }

  // ---------- har 0,2 soniyada: har kimga faqat yaqinidagi eng yaqin 24 kishi, va faqat o'zgarganlari yuboriladi ----------
  run() { this.timer ??= setInterval(() => { try { this.tick(); } catch (e) { console.error('tick', e?.stack || e?.message); } }, TICK); }
  tick() {
    const now = Date.now(), P = [...this.p.values()]; if (!P.length) { clearInterval(this.timer); this.timer = null; return; }
    for (const o of P) { if (now - o.last > (o.uid ? 75000 : 240000)) { this.drop(o, 4008); continue; } if (o.kir && now - o.sv > 30000) { o.sv = now; o.q = o.q.then(() => this.saqla(o)); } const d = o.hay; if (d) { if (!d.ok || d.m !== 1) { o.hay = null; o.m = 0; o.ver++; this.send(o, { t: 'tushdi' }); } else if (o.x !== d.x || o.z !== d.z) { o.x = d.x; o.z = d.z; o.y = d.y; o.v = d.v; o.r = d.r; o.ver++; } } } const L = P.filter(o => o.ok);
    for (const o of L) {
      const near = o.m === 2 ? [] : L.filter(a => a !== o && a.ver && birga(a, o) && !a.hid.has(o.pid) && !o.hid.has(a.pid)).map(a => [Math.hypot(a.x - o.x, a.z - o.z), a]).filter(([d]) => d < NEAR).sort((a, b) => a[0] - b[0]).slice(0, SEE).map(a => a[1]), ids = new Set(near.map(a => a.no)), w = [], inf = [], by = [];
      for (const a of near) { const s = o.seen.get(a.no) || { v: -1, l: -1 }; if (s.l !== a.lv) { const k = a.s; inf.push({ k: a.no, p: a.pid, n: a.name, l: daraja(k), own: a.own || undefined, car: k.car, col: k.colors[k.car] ?? null, out: k.outfit, cp: a.cp || undefined }); s.l = a.lv; } if (s.v !== a.ver) { w.push(a); s.v = a.ver; } o.seen.set(a.no, s); }
      for (const id of o.seen.keys()) if (!ids.has(id)) { o.seen.delete(id); by.push(id); } if (inf.length || by.length) this.send(o, { t: 'w', ...(inf.length && { i: inf }), ...(by.length && { b: by }) });
      if (w.length) { const v = new DataView(new ArrayBuffer(1 + w.length * 17)); v.setUint8(0, 2); w.forEach((a, i) => { const q = 1 + i * 17; v.setUint16(q, a.no); v.setUint8(q + 2, a.m | a.sah << 4); v.setInt32(q + 3, Math.round(a.x * 100)); v.setInt32(q + 7, Math.round(a.z * 100)); v.setInt16(q + 11, Math.round(a.y * 50)); v.setUint16(q + 13, a.r); v.setInt16(q + 15, Math.round(a.v * 100)); }); try { o.ws.send(v.buffer); } catch { } }
    }
  }
}
