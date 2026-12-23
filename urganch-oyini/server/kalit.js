// Imzo, chipta va Google javobini tekshirish
const enc = new TextEncoder;
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const key = (e, u) => crypto.subtle.importKey('raw', enc.encode(e.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, u);
export const mac = async (e, t) => b64(await crypto.subtle.sign('HMAC', await key(e, ['sign']), enc.encode(t))), sha = async t => b64(await crypto.subtle.digest('SHA-256', enc.encode(t)));
/** Imzolangan chipta: turi (k) boshqa bo'lsa yoki muddati o'tsa qabul qilinmaydi */
export const sign = async (e, k, d, sek) => { const p = b64(enc.encode(JSON.stringify({ ...d, k, exp: Date.now() + sek * 1000 }))); return p + '.' + await mac(e, p); };
export const verify = async (e, k, t) => { try { const [p, s] = String(t).split('.'); if (!await crypto.subtle.verify('HMAC', await key(e, ['verify']), un64(s), enc.encode(p))) return null; const d = JSON.parse(new TextDecoder().decode(un64(p))); return d.k === k && d.exp > Date.now() ? d : null; } catch { return null; } };
export const rid = n => b64(crypto.getRandomValues(new Uint8Array(n))).replace(/[-_]/g, 'x');

// ---------- Google: id_token ni ochiq kalitlar bilan tekshiramiz, maxfiy kalit kerak emas ----------
let kalitlar = null, olindi = 0;
/** Google kimligi (sub) yoki null. Imzo, kim uchun berilgani (aud), kim bergani (iss), muddati va nonce tekshiriladi */
export async function googleKim(e, token, nonce) {
  try {
    const [h, p, s] = token.split('.'), H = JSON.parse(new TextDecoder().decode(un64(h))), P = JSON.parse(new TextDecoder().decode(un64(p))); if (H.alg !== 'RS256') return null;
    const ol = async () => { kalitlar = (await (await fetch(e.GOOGLE_CERTS || 'https://www.googleapis.com/oauth2/v3/certs')).json()).keys; olindi = Date.now(); }; if (!kalitlar || Date.now() - olindi > 36e5) await ol(); if (!kalitlar.some(k => k.kid === H.kid)) await ol();
    const j = kalitlar.find(k => k.kid === H.kid); if (!j) return null; const k = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: j.n, e: j.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, un64(s), enc.encode(h + '.' + p))) return null;
    return P.sub && P.aud === e.GOOGLE_ID && ['https://accounts.google.com', 'accounts.google.com'].includes(P.iss) && P.exp * 1000 > Date.now() && P.nonce === nonce ? String(P.sub) : null;
  } catch { return null; }
}
