// Urganch onlayn serveri (Cloudflare Workers + Durable Objects).
// Hisob (hisob.js): kim kim, saqlangan o'yin, hovli va do'kon egalari, do'stlar, xabarlar, jazolar.
// Hudud (hudud.js): shaharning real vaqtdagi bir bo'lagi: harakat, amallar, chat, ovoz. Hozir bitta; shahar kattalashganda soni oshadi, hisoblar o'zgarmaydi.
import { mac, sign, verify, rid, googleKim } from './kalit.js';
export { Hisob } from './hisob.js';
export { Hudud } from './hudud.js';
const VERSIYA = '1.4.2';
const CH = /^[A-Za-z0-9_-]{43}$/, ZONES = ['1'];
// Hudud o'yinchilarga yaqin joyda ochiladi: O'zbekistondan eng qisqa yo'l Sharqiy Yevropa orqali. Hudud nomi o'zgarsa yangi joyda ochiladi (unda hisob saqlanmaydi)
const hudud = (e, z) => e.HUDUD.get(e.HUDUD.idFromName('hudud-s' + z), { locationHint: 'eeur' });
const page = (t, b, st = 200) => new Response(`<!DOCTYPE html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b3a5e;color:#fff;font:18px/1.5 system-ui;text-align:center;padding:24px;box-sizing:border-box}a{display:inline-block;background:#ffc93c;color:#2b2100;font-weight:700;padding:16px 32px;border-radius:14px;text-decoration:none}</style><main><h1>${t}</h1>${b}</main></html>`, { status: st, headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'none';style-src 'unsafe-inline'" } });

const TUR = { html: 'text/html;charset=utf-8', js: 'text/javascript;charset=utf-8', webp: 'image/webp', png: 'image/png', json: 'application/json', woff2: 'font/woff2', glb: 'model/gltf-binary', txt: 'text/plain;charset=utf-8', mp3: 'audio/mpeg' };
/** O'yinning brauzer versiyasi: fayllar KV omborida, metadata.h - mazmun xeshi */
async function fayl(q, e, k, v) {
  if (q.method !== 'GET' && q.method !== 'HEAD' || k.length > 200) return new Response(null, { status: 405 });
  const { value, metadata } = await e.FAYL.getWithMetadata(k, { type: 'stream', cacheTtl: k === 'index.html' ? 60 : 3600 }); if (!value) return new Response('Topilmadi', { status: 404 });
  const tag = `"${metadata?.h}"`, h = { 'content-type': TUR[k.split('.').pop()] || 'application/octet-stream', etag: tag, 'cache-control': k === 'index.html' ? 'no-cache' : v ? 'public, max-age=31536000, immutable' : 'public, max-age=3600', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', ...(k === 'index.html' && { 'permissions-policy': 'microphone=(self), camera=(), geolocation=()' }) };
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
      if (!e.GOOGLE_ID) return page('Hali tayyor emas', '<p>Google orqali kirish hali ulanmagan. Hozircha mehmon bo‘lib o‘ynang.</p>', 503); const ch = u.searchParams.get('ch') || ''; if (!CH.test(ch)) return page('Xato havola', '<p>O‘yindan qayta urinib ko‘ring.</p>', 400);
      const nonce = rid(18), g = new URL(e.GOOGLE_AUTH || 'https://accounts.google.com/o/oauth2/v2/auth'); g.search = new URLSearchParams({ client_id: e.GOOGLE_ID, redirect_uri: u.origin + '/auth/callback', response_type: 'id_token', response_mode: 'form_post', scope: 'openid', nonce, prompt: 'select_account', state: await sign(e, 'st', { ch, nonce, app: u.searchParams.get('to') === 'app' }, 900) }); return Response.redirect(g.href, 302);
    }
    if (u.pathname === '/auth/callback') {
      if (q.method !== 'POST') return page('Kirilmadi', '<p>O‘yinga qaytib, qayta urinib ko‘ring.</p>', 400);
      let f; try { f = await q.formData(); } catch { return page('Kirilmadi', '<p>O‘yinga qaytib, qayta urinib ko‘ring.</p>', 400); }
      const s = await verify(e, 'st', f.get('state')); if (!s || !e.GOOGLE_ID || typeof f.get('id_token') !== 'string') return page('Kirilmadi', '<p>O‘yinga qaytib, qayta urinib ko‘ring.</p>', 400);
      const sub = await googleKim(e, f.get('id_token'), s.nonce); if (!sub) return page('Kirilmadi', '<p>Google javobi tasdiqlanmadi. Qayta urinib ko‘ring.</p>', 400);
      const k = await sign(e, 'kod', { gid: (await mac(e, 'google:' + sub)).slice(0, 24), ch: s.ch }, 180); // Google raqami ham, email ham saqlanmaydi: faqat qaytarib bo'lmaydigan izi
      return s.app ? page('Tayyor', `<p>Hisobingiz tasdiqlandi.</p><p><a href="uz.urganch.hayot://kirish?k=${k}">O‘yinga qaytish</a></p>`) : new Response(null, { status: 303, headers: { location: '/#k=' + k, 'cache-control': 'no-store' } });
    }
    if (u.pathname === '/holat') return Response.json({ google: !!e.GOOGLE_ID, versiya: VERSIYA });
    return fayl(q, e, u.pathname === '/' ? 'index.html' : u.pathname.slice(1), u.searchParams.get('v')); // ?v= - mazmun izi: manzil o'zgarmasa fayl ham o'zgarmaydi
  },
};
