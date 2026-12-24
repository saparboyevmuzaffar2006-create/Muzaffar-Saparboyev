// Teksturani videoxotirada siqilgan holda saqlash (ASTC 4x4: 4 baravar kam joy, chizish ham tezroq).
// Rasm yuklanadi, ishchi oqimda siqiladi (src/siqish.js). Telefon buni qo'llamasa yoki biror joyi ishlamasa, har bir rasm avvalgidek oddiy yuklanadi.
import * as T from 'three';
import { fayl, KAM, yengil } from './fayl.js';
const tl = new T.TextureLoader, NAMUNA = new Uint8Array([83,0,81,80,64,65,141,140,0,0,0,0,0,0,0,0,83,0,61,184,181,120,144,81,0,0,192,15,252,192,15,252]);
/** Videokarta siqilgan ko'p qatlamli teksturani haqiqatan to'g'ri o'qiydimi: kichik namunani chizib, rangini tekshiradi */
function gpu() {
  const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('webgl2', { antialias: false, depth: false, alpha: false }); if (!g) return false;
  try {
    const e = g.getExtension('WEBGL_compressed_texture_astc'); if (!e || e.getSupportedProfiles && !e.getSupportedProfiles().includes('ldr')) return false; const A = g.TEXTURE_2D_ARRAY, F = e.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR;
    g.bindTexture(A, g.createTexture()); g.texStorage3D(A, 1, F, 4, 4, 2); g.compressedTexSubImage3D(A, 0, 0, 0, 0, 4, 4, 2, F, NAMUNA); g.texParameteri(A, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(A, g.TEXTURE_MAG_FILTER, g.NEAREST);
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, 'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}'], [g.FRAGMENT_SHADER, 'precision highp float;uniform highp sampler2DArray s;out vec4 o;void main(){o=vec4(sqrt(texelFetch(s,ivec3(ivec2(gl_FragCoord.xy),gl_FragCoord.y<2.?0:1),0).rgb),1.);}']]) { const h = g.createShader(t); g.shaderSource(h, '#version 300 es\n' + s); g.compileShader(h); g.attachShader(p, h); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return false; g.useProgram(p); g.viewport(0, 0, 4, 4); g.drawArrays(g.TRIANGLES, 0, 3); const o = new Uint8Array(64); g.readPixels(0, 0, 4, 4, g.RGBA, g.UNSIGNED_BYTE, o); if (g.getError()) return false;
    const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, teng = (x, y, r) => r.every((v, i) => Math.abs(o[(y * 4 + x) * 4 + i] - Math.sqrt(lin(v)) * 255) < 9); return teng(1, 0, [40, 160, 70]) && teng(0, 2, [220, 60, 40]) && teng(3, 3, [30, 90, 200]);
  } catch { return false; } finally { g.getExtension('WEBGL_lose_context')?.loseContext(); }
}
// ---------- ishchi oqimlar ----------
const H = { w: null, nav: [], kut: new Map, n: 0, yoq: false, t: 0 };
const soni = () => Math.min(KAM ? 2 : 3, Math.max(1, (navigator.hardwareConcurrency || 4) - 1));
let kod = null;
async function och() {
  if (H.yoq) return false; if (H.w) return H.w; return H.w = (async () => {
    kod ||= await fetch(fayl('assets/siqish.js')).then(r => { if (!r.ok) throw new Error('siqish.js'); return r.text(); }); const u = URL.createObjectURL(new Blob([kod], { type: 'text/javascript' }));
    const W = await Promise.all(Array.from({ length: soni() }, () => new Promise((ok, xato) => { const w = new Worker(u), v = setTimeout(() => xato(new Error('javob yo‘q')), 8000); w.onerror = e => { clearTimeout(v); xato(e); }; w.onmessage = e => { clearTimeout(v); if (e.data.x) return xato(new Error(e.data.x)); w.onmessage = e => tugadi(w, e.data); w.onerror = () => tugadi(w, { n: w.ish }); ok(w); }; }))); URL.revokeObjectURL(u); return W;
  })().catch(e => { console.warn('Tekstura siqilmaydi:', e?.message || e); H.yoq = true; H.w = null; return false; });
}
function tugadi(w, m) { const q = H.kut.get(m.n); H.kut.delete(m.n); clearTimeout(w.v); w.ish = 0; q?.ok(m.o ? m : null); yur(); }
async function yur() {
  const W = await och(); if (!W) { for (const q of H.nav.splice(0)) q.ok(null); return; } clearTimeout(H.t);
  for (const w of W) { if (w.ish || w.yoq || !H.nav.length) continue; const q = H.nav.shift(); w.ish = q.m.n; H.kut.set(q.m.n, q); w.v = setTimeout(() => { w.yoq = true; w.terminate(); tugadi(w, { n: w.ish }); }, 25000); w.postMessage(q.m, [q.m.b]); }
  if (W.every(w => w.yoq)) { H.yoq = true; for (const q of H.nav.splice(0)) q.ok(null); } else if (!H.nav.length && !H.kut.size) H.t = setTimeout(() => { if (H.nav.length || H.kut.size) return; for (const w of W) w.terminate(); H.w = null; }, 12000); // bo'sh turgan oqimlar xotirani egallamasin
}
let bor = null;
/** Bu qurilmada siqilgan tekstura ishlaydimi */
export const siqBor = () => bor ||= (async () => { try { return typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap !== 'undefined' && typeof WebAssembly !== 'undefined' && typeof Worker !== 'undefined' && !/siqma/.test(location.hash) && gpu() && !!await och(); } catch { return false; } })();
/** Rasmni yuklab siqadi. o: { w, h: o'lchami, ag: ag'darish (flipY), srgb, mip }. Natija: { o: baytlar, L: [[eni, bo'yi, joyi, hajmi]], w, h } yoki null */
export async function siqil(p, o = {}) {
  if (!await siqBor()) return null; try { const r = await fetch(fayl(p)); if (!r.ok) return null; const b = await r.arrayBuffer(); return await new Promise(ok => { H.nav.push({ ok, m: { n: ++H.n, b, mip: true, ...o } }); yur(); }); } catch { return null; }
}
/** Videokartaga o'tgach, asosiy xotiradagi nusxasi kerak emas */
export const bosh = t => { t.onUpdate = () => { t.onUpdate = null; setTimeout(() => { t.mipmaps = []; }); }; return t; };
/** Tayyor tekstura. o: { srgb, ag, mip } */
export async function rasm(p, o = {}) {
  const s = await siqil(p, o); let t;
  if (s) { t = bosh(new T.CompressedTexture(s.L.map(([width, height, j, z]) => ({ data: s.o.subarray(j, j + z), width, height })), s.w, s.h, T.RGBA_ASTC_4x4_Format)); t.minFilter = s.L.length > 1 ? T.LinearMipmapLinearFilter : T.LinearFilter; t.magFilter = T.LinearFilter; t.needsUpdate = true; }
  else { t = yengil(await tl.loadAsync(fayl(p))); t.flipY = !!o.ag; if (o.mip === false) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } }
  if (o.srgb) t.colorSpace = T.SRGBColorSpace; return t;
}
