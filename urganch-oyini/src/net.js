// Onlayn qism: server bilan aloqa, boshqa o'yinchilar, chat va kabinet. Serverning o'zi: server/index.js
import * as T from 'three';
import { carMesh } from './cars.js';
import { CARS, CLOTHES } from './data.js';
const APP = location.host === 'oyin.local', own = /\.workers\.dev$/.test(location.hostname) || location.hash.startsWith('#sinov-net');
export const SERVER = APP ? __SERVER__ : own ? location.origin : '';
const once = f => { try { return f(); } catch { return null; } }, ls = { get: k => once(() => localStorage.getItem(k)), set: (k, v) => once(() => localStorage.setItem(k, v)), del: k => once(() => localStorage.removeItem(k)) };
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), rnd = n => b64(crypto.getRandomValues(new Uint8Array(n)));
const TOK = 'urganch-token', VER = 'urganch-verifier', MEH = 'urganch-mehmon', BASE = 100, SEE = 24;
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
/** g: o'yindan kerakli narsalar (main.js dan) */
export function makeNet(g) {
  const $ = g.$, N = { on: false, ok: false, me: null, count: 0, others: new Map(), chat: [], reps: null }; let ws = null, rev = 0, tries = 0, skew = 0, stop = false, dirty = false, saving = 0, savedAt = 0, lastS = '', lastP = '', posT = 0, lookK = '', beat = 0, started = false, kod = null, retry = null;
  const send = m => { if (ws?.readyState === 1) { ws.send(JSON.stringify(m)); return true; } return false; }, info = t => { const e = $('nmsg'); if (e) e.textContent = t; }, wait = v => { const b = $('onl'); if (b) b.disabled = v; }; // bosh sahifa o'yin boshlangach o'chiriladi
  // ---------- ulanish ----------
  N.start = async () => { if (!SERVER) return info('Onlayn shahar tez orada ochiladi. Hozircha oflayn o‘ynang.'); stop = false; info('Shaharga ulanyapmiz…'); wait(true); open(); };
  function open() {
    clearTimeout(retry); const s = ws = new WebSocket(SERVER.replace(/^http/, 'ws') + '/ws?z=1'); const slow = setTimeout(() => s.readyState === 0 && s.close(), 9000);
    s.onopen = () => { clearTimeout(slow); const t = ls.get(TOK); if (kod) { send({ t: 'kod', k: kod, v: ls.get(VER) }); kod = null; } else send({ t: 'hi', token: t }); };
    s.onmessage = e => { if (s === ws) on(JSON.parse(e.data)); };
    s.onclose = e => { clearTimeout(slow); if (s !== ws) return; ws = null; N.ok = false; saving = 0; if (stop) return; wait(false); clearOthers(); net();
      const w = { 4001: 'Hisobingiz boshqa qurilmada ochildi.', 4003: 'Bu hisob bloklangan.' }[e.code]; if (w) { stop = true; info(w); if (started) g.open('Onlayn uzildi', `<p>${w}</p><button data-a="reload">Bosh sahifaga</button>`); return; }
      if (!started && ++tries > 2) { info('Serverga ulanib bo‘lmadi. Internetni tekshiring yoki oflayn o‘ynang.'); tries = 0; return; } if (started) tries++; retry = setTimeout(open, Math.min(20000, 800 * 2 ** Math.min(tries, 5)) * (.7 + Math.random() * .6)); wait(!started); };
  }
  async function login(google) {
    if (!google) { let id = ls.get(MEH); if (!id) ls.set(MEH, id = rnd(32)); return send({ t: 'mehmon', id }); }
    wait(false); info('Google hisobingizni tanlang.'); const v = rnd(32); ls.set(VER, v); const ch = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))); stop = true; ws?.close(); location.href = `${SERVER}/auth/start?ch=${ch}&to=${APP ? 'app' : 'web'}`;
  }
  /** Google'dan qaytish: bir martalik kod bilan */
  N.back = k => { if (!/^[\w.-]{20,900}$/.test(k) || started) return; kod = k; stop = false; if (ws) { stop = true; ws.onclose = null; ws.close(); ws = null; stop = false; } info('Kiryapmiz…'); wait(true); open(); };
  function on(m) {
    if (m.t === 'w') { m.b?.forEach(gone); m.i?.forEach(seen); m.w?.forEach(move); return; }
    if (m.t === 'pong') { skew = m.now - Date.now(); return; } if (m.t === 'n') { N.count = m.n; return net(); }
    if (m.t === 'kir') { ls.del(TOK); if (started) { stop = true; ws.close(); return g.open('Qayta kiring', '<p>Kirish muddati tugadi. Bosh sahifadan qayta kiring.</p><button data-a="reload">Bosh sahifaga</button>'); } return login(m.google); }
    if (m.t === 'ok') {
      tries = 0; if (m.token) ls.set(TOK, m.token); ls.del(VER); skew = m.now - Date.now(); N.me = m.you; const same = started && m.rev === rev; rev = m.rev; saving = 0; if (!same) { N.on = true; g.apply({ ...m.state, photos: m.photos || {} }, started); lastS = ''; } else dirty = true; if (!N.me.name) return askName(); return;
    }
    if (m.t === 'ismx') { $('ne').textContent = m.x; $('nb').disabled = false; return; } if (m.t === 'ismok') { N.me.name = m.n; return; }
    if (m.t === 'kirdi') { N.ok = true; lastP = lookK = ''; N.chat = m.log; feed(); if (!started) { started = true; g.begin(); } net(); return; }
    if (m.t === 'sv') { rev = m.rev; saving = 0; return; }
    if (m.t === 'st') { rev = m.rev; saving = 0; dirty = false; g.apply({ ...m.state, photos: g.S().photos || {} }, true); g.toast(m.why === 'pul' ? 'Hisobingizga pul qo‘shildi' : m.why === 'tez' ? 'Server hisobingizni oxirgi saqlangan holatga qaytardi' : 'Hisobingiz serverdan yangilandi'); return; }
    if (m.t === 'c') { N.chat.push(m); if (N.chat.length > 100) N.chat.shift(); if (!hid(m.p)) { say(m); feed(); line(m); } return; }
    if (m.t === 'elon') { g.open('Shahar e’loni', `<p>${esc(m.x)}</p>`); return; } if (m.t === 'er') return g.toast(m.x);
    if (m.t === 'jazo') { const d = Math.round((m.mute - Date.now() - skew) / 6e4), v = d > 1440 ? Math.round(d / 1440) + ' kunga' : d >= 60 ? Math.round(d / 60) + ' soatga' : d + ' daqiqaga'; return g.open(d > 0 ? 'Chat yopildi' : 'Ogohlantirish', `<p>${m.danger ? 'Xabaringizda tahdid yoki firibgarlik belgisi bor. U yuborilmadi va shahar egasiga jo‘natildi.' : 'Chatda haqoratli so‘z yozmang.'}</p><p>${d > 0 ? `Chat siz uchun ${v} yopildi.` : 'Keyingi safar chat 10 daqiqaga yopiladi.'}</p>`); }
    if (m.t === 'egasi') { N.me.own = true; g.toast('Siz shahar asoschisisiz!'); N.cabinet(); return; } if (m.t === 'adm') { N.reps = m; adminPanel(); }
  }
  const askName = () => { $('nform').hidden = false; $('onl').hidden = $('play').hidden = $('fresh').hidden = true; info('Shaharda sizni qanday atashsin? Ism keyin o‘zgarmaydi.'); $('nb').disabled = false; $('nm').focus(); };
  $('nform').onsubmit = e => { e.preventDefault(); const n = $('nm').value.trim(); if (n.length < 3) { $('ne').textContent = 'Kamida 3 ta belgi yozing'; return; } $('ne').textContent = ''; $('nb').disabled = true; if (!send({ t: 'ism', n })) { $('ne').textContent = 'Aloqa uzildi, qayta ulanyapmiz'; $('nb').disabled = false; } };
  const net = () => { const c = $('net'); c.hidden = !started; c.textContent = N.ok ? `Onlayn: ${N.count}` : 'Ulanmoqda…'; c.classList.toggle('off', !N.ok); };
  // ---------- saqlash va o'z holatimiz ----------
  N.save = now => { dirty = true; if (now) flush(true); };
  function flush(force) { if (!N.ok || saving && !force || !dirty) return; const { photos, ...s } = g.S(), j = JSON.stringify(s); dirty = false; if (j === lastS) return; if (send({ t: 's', rev, s })) { lastS = j; saving = savedAt = performance.now(); } }
  N.photo = (k, d) => send({ t: 'rasm', k, d });
  /** Shahar vaqti hammada bir xil: server soatidan */
  N.hours = () => Math.max(0, (Date.now() + skew - 1798000000000 + 864e5 * 30) / 1000 * .035);
  N.tick = dt => {
    if (!N.on) return; const now = performance.now(); if (saving && now - saving > 12000) saving = 0; if (now - savedAt > 5000) flush(); beat -= dt; if (beat < 0) { beat = 25; send({ t: 'ping' }); }
    if (N.ok) { posT -= dt; if (posT < 0) { posT = .2; const p = g.pos(), k = `${p.m}|${p.x.toFixed(2)}|${p.z.toFixed(2)}|${p.r.toFixed(2)}|${p.v.toFixed(1)}`; if (k !== lastP) { lastP = k; send({ t: 'p', x: +p.x.toFixed(2), z: +p.z.toFixed(2), r: +p.r.toFixed(2), v: +p.v.toFixed(2), m: p.m }); } const S = g.S(), l = `${S.car}|${S.colors[S.car]}|${S.outfit}`; if (l !== lookK) { lookK = l; send({ t: 'l', car: S.car, col: S.colors[S.car] ?? null, out: S.outfit }); } } }
    for (const o of N.others.values()) draw(o, dt);
  };
  // ---------- boshqa o'yinchilar ----------
  const hid = p => g.S().hid?.includes(p), free = () => { for (let i = 0; i < SEE + 4; i++) if (![...N.others.values()].some(o => o.slot === BASE + i)) return BASE + i; return -1; };
  function label(t, bg, max = 460) { const c = document.createElement('canvas'), x = c.getContext('2d'), F = '600 34px Rubik,Arial'; x.font = F; const L = ['']; for (const w of t.split(' ')) { if (x.measureText(L.at(-1) + ' ' + w).width > max && L.at(-1)) L.push(''); L[L.length - 1] += (L.at(-1) ? ' ' : '') + w; } if (L.length > 4) { L.length = 4; L[3] += '…'; } const W = Math.min(max + 60, Math.max(...L.map(l => x.measureText(l).width))) + 36, H = L.length * 42 + 20; c.width = W; c.height = H; x.font = F; x.fillStyle = bg; x.beginPath(); x.roundRect ? x.roundRect(0, 0, W, H, 18) : x.rect(0, 0, W, H); x.fill(); x.fillStyle = bg === '#ffffff' ? '#12283a' : bg === '#ffc93c' ? '#2b2100' : '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center'; L.forEach((l, i) => x.fillText(l, W / 2, 32 + i * 42, max + 40)); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: m, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.center.set(.5, 0); s.scale.set(W / 170, H / 170, 1); s.renderOrder = 5; return s; }
  const unlabel = s => { if (s) { g.scene.remove(s); s.material.map.dispose(); s.material.dispose(); } };
  function seen(i) { let o = N.others.get(i.p); if (!o) N.others.set(i.p, o = { p: i.p, slot: free(), x: null, ph: 0, sp: 0 }); if (o.n !== i.n || o.l !== i.l) { unlabel(o.tag); o.tag = label(`${i.own ? 'Asoschi ' : ''}${i.n} · ${i.l}`, i.own ? '#ffc93c' : '#0b3a5e'); g.scene.add(o.tag); } const c = CARS[i.car] ? i.car : 'shovot', col = i.col ?? CARS[c].color; if (o.car !== c || o.col !== col) { dropCar(o); o.car = c; o.col = col; } Object.assign(o, { n: i.n, l: i.l, out: CLOTHES[i.out] ? i.out : 'p_oddiy' }); if (o.slot >= 0) g.people.look(o.slot, o.out); }
  const dropCar = o => { if (o.cm) { g.scene.remove(o.cm); o.cm.children[0].material.dispose(); o.cm = null; } };
  function move([p, x, z, r, v, m]) { const o = N.others.get(p); if (!o) return; if (o.x === null || Math.hypot(x - o.x, z - o.z) > 25) { o.x = x; o.z = z; o.r = r; } o.fx = o.x; o.fz = o.z; o.fr = o.r; o.tx = x; o.tz = z; o.tr = r; o.v = v; o.m = m; o.t = 0; }
  function gone(p) { const o = N.others.get(p); if (!o) return; unlabel(o.tag); unlabel(o.bub); dropCar(o); if (o.slot >= 0) g.people.hide(o.slot); N.others.delete(p); }
  const clearOthers = () => { for (const p of [...N.others.keys()]) gone(p); }; N.hide = clearOthers;
  function draw(o, dt) { // serverdan 0,2 soniyada bir keladi, orasini silliqlaymiz
    if (o.x === null || o.tx === undefined) return; o.t += dt; const k = Math.min(1, o.t / .24), ex = Math.min(.35, Math.max(0, o.t - .24)); const ox = o.x, oz = o.z; o.x = o.fx + (o.tx - o.fx) * k; o.z = o.fz + (o.tz - o.fz) * k; if (ex && Math.abs(o.v) > .3) { o.x += Math.sin(o.tr) * o.v * ex; o.z += Math.cos(o.tr) * o.v * ex; } o.r = o.fr + Math.atan2(Math.sin(o.tr - o.fr), Math.cos(o.tr - o.fr)) * k;
    const show = !hid(o.p) && !g.trip(), y = g.gy(o.x, o.z), inCar = o.m === 1; o.sp += (Math.hypot(o.x - ox, o.z - oz) / Math.max(dt, .001) - o.sp) * Math.min(1, dt * 8); const s = o.sp;
    if (inCar && show) { if (!o.cm) { o.cm = carMesh(o.car, o.col); g.scene.add(o.cm); } o.cm.position.set(o.x, y, o.z); o.cm.rotation.y = o.r; } if (o.cm) o.cm.visible = inCar && show;
    if (o.slot >= 0) { if (show && !inCar) { o.ph += s * dt * (s > 3.6 ? 1.75 : 2.3); g.people.set(o.slot, o.x, y, o.z, o.r, o.ph, s < 3.4 ? s / 5 : Math.min(1.3, Math.max(.7, s / 4.4)), o.m === 3 ? 1 : 0); } else g.people.hide(o.slot); }
    const h = y + (inCar ? CARS[o.car].H + .35 : 1.95); if (o.tag) { o.tag.visible = show; o.tag.position.set(o.x, h, o.z); } if (o.bub) { o.bt -= dt; if (o.bt < 0) { unlabel(o.bub); o.bub = null; } else { o.bub.visible = show; o.bub.position.set(o.x, h + .4, o.z); } }
  }
  function say(m) { const o = N.others.get(m.p); if (!o) return; unlabel(o.bub); o.bub = label(m.x, '#ffffff'); o.bt = 7; g.scene.add(o.bub); }
  N.dots = () => [...N.others.values()].filter(o => o.x !== null && !hid(o.p));
  // ---------- chat ----------
  let feedT = 0; const feed = () => { const f = $('feed'); f.replaceChildren(...N.chat.filter(c => !hid(c.p)).slice(-3).map(c => { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = c.n + ': '; d.append(b, c.x); return d; })); f.hidden = false; clearTimeout(feedT); feedT = setTimeout(() => f.hidden = true, 9000); };
  const li = c => `<div class="msg${c.p === N.me.pid ? ' me' : ''}"><p><b>${esc(c.n)}${c.own ? ' (asoschi)' : ''}</b>${esc(c.x)}</p>${c.p === N.me.pid ? '' : `<button class="alt" data-a="kim" data-k="${c.i}">Chora</button>`}</div>`, line = c => { const b = $('chl'); if (b && !$('panel').hidden) { b.insertAdjacentHTML('beforeend', li(c)); b.scrollTop = 1e6; } };
  N.chatPanel = () => { g.open('Shahar chati', `<form id="chf"><input id="chi" maxlength="140" autocomplete="off" enterkeyhint="send" placeholder="Xabar yozing"><button>Yuborish</button></form><div id="chl">${N.chat.filter(c => !hid(c.p)).slice(-40).map(li).join('') || ''}</div>`); $('chl').scrollTop = 1e6; $('chf').onsubmit = e => { e.preventDefault(); const x = $('chi').value.trim(); if (!x) return; if (N.ok && send({ t: 'c', x })) $('chi').value = ''; else g.toast('Aloqa yo‘q, qayta ulanyapmiz'); }; };
  // ---------- kabinet ----------
  N.cabinet = () => { const S = g.S(), f = g.fmt, r = (a, b) => `<div class="row"><span>${a}</span><b>${b}</b></div>`, m = N.me; g.open(`${esc(m.name)}${m.own ? ', asoschi' : ''}`, `<div class="btns"><button data-a="wardrobe">Kiyinish</button><button data-a="garage">Garaj</button><button class="alt" data-a="album">Albom</button>${m.own ? '<button data-a="boshq">Shahar boshqaruvi</button>' : ''}</div><h3>Pul</h3>${r('Hisobda', f(S.money) + ' so‘m')}${r('Jami daromad', f(S.stats.earned) + ' so‘m')}${r('Do‘kon kassasi', f(S.shop.till) + ' so‘m')}<h3>Mulk</h3>${r('Mashinalar', S.cars.map(k => CARS[k].name).join(', '))}${r('Uy', !S.land.own ? 'Hali yo‘q' : S.land.stage >= 5 ? 'Qurilgan' : `Qurilyapti: ${S.land.stage} / 5`)}${r('Do‘kon', S.shop.lvl ? S.shop.lvl + '-daraja' : 'Hali yo‘q')}<h3>Hayot</h3>${r('Daraja', g.level())}${r('Bajarilgan ishlar', S.stats.jobs)}${r('Sayohatlar', Object.keys(S.trips).length + ' / 7')}${S.hid?.length ? `<h3>Yashirilganlar</h3>${r(S.hid.length + ' kishi', '<button class="alt" data-a="och">Hammasini ko‘rsatish</button>')}` : ''}<h3>Hisob</h3><div class="btns"><button class="alt" data-a="chiq">Hisobdan chiqish</button>${m.own ? '' : '<button class="alt" data-a="egakod">Asoschi kodi</button>'}</div>`); };
  function adminPanel() { const a = N.reps, w = r => `<div class="btns"><button data-a="adm" data-k="${esc(r.pid)}" data-c="mute">1 kun chatsiz</button><button data-a="adm" data-k="${esc(r.pid)}" data-c="ban">Bloklash</button><button class="alt" data-a="adm" data-k="${esc(r.pid)}" data-c="yop">Asossiz</button></div>`; g.open('Shahar boshqaruvi', `<p>Shaharda ${N.count} kishi, jami ${a.jami} hisob.</p><form id="elf"><input id="eli" maxlength="140" autocomplete="off" placeholder="Hammaga e’lon"><button>E’lon berish</button></form><h3>Mening hisobimga pul qo‘shish</h3><div class="btns">${[1e6, 1e7, 5e7].map(n => `<button data-a="pulq" data-n="${n}">+${n / 1e6} mln</button>`).join('')}</div><h3>Shikoyatlar</h3>${a.reps.map(r => `<div class="rep"><b>${esc(r.name)}</b> <small>${esc(r.why)}, ${r.n} ta</small><p>${esc(r.text)}</p>${w(r)}</div>`).join('') || '<p>Shikoyat yo‘q.</p>'}${a.bans.length ? '<h3>Bloklanganlar</h3>' + a.bans.map(b => `<div class="row"><span>${esc(b.name)}</span><button class="alt" data-a="adm" data-k="${esc(b.pid)}" data-c="ok">Ochish</button></div>`).join('') : ''}`); $('elf').onsubmit = e => { e.preventDefault(); const x = $('eli').value.trim(); if (x) { send({ t: 'adm', a: 'elon', x }); $('eli').value = ''; } }; }
  N.act = { chat: N.chatPanel, kabinet: N.cabinet, boshq: () => send({ t: 'adm', a: 'royxat' }), adm: (k, n, c) => send({ t: 'adm', a: c, pid: k }), reload: () => location.reload(), pulq(k, n) { dirty = true; lastS = ''; flush(true); send({ t: 'adm', a: 'pul', n }); }, och() { g.S().hid = []; N.save(); N.cabinet(); },
    kim(i) { const c = N.chat.find(c => c.i === +i); if (c) g.open(esc(c.n), `<p>${esc(c.x)}</p><div class="btns"><button data-a="shik" data-k="${c.i}">Shikoyat qilish</button><button class="alt" data-a="yash" data-k="${esc(c.p)}">Bu odamni yashirish</button><button class="alt" data-a="chat">Orqaga</button></div>`); },
    shik(i) { send({ t: 'shik', i: +i }); N.chatPanel(); }, yash(p) { const S = g.S(); (S.hid ||= []).includes(p) || S.hid.push(p); N.save(); N.chatPanel(); g.toast('Endi uning xabarlari va o‘zi ko‘rinmaydi'); },
    chiq() { flush(true); setTimeout(() => { stop = true; ls.del(TOK); location.reload(); }, 500); }, egakod() { g.open('Asoschi kodi', '<form id="egf"><input id="egi" autocomplete="off" placeholder="Maxsus kod"><button>Tasdiqlash</button></form>'); $('egf').onsubmit = e => { e.preventDefault(); send({ t: 'egasi', k: $('egi').value.trim() }); }; } };
  $('net').onclick = () => N.on && N.chatPanel(); return N;
}
