// Ishchi oqim: rasmni (webp) ochadi, kichraytirilgan nusxalarini yasaydi va ASTC 4x4 ga siqadi (src/astc.wasm, manbasi tools/siqish/astc.c).
// Videoxotirada 4 baravar kam joy oladi. assets/siqish.js ga yig'iladi (build.mjs)
import wasm from './astc.wasm';
const ochil = WebAssembly.instantiate(wasm, {}).then(r => r.instance.exports);
const QT = 256; // bir yo'la nechta qator: katta rasm (2048 x 2048) ham bo'laklab o'tadi, xotira kam ketadi
self.onmessage = async ({ data: { n, b, w, h, ag, srgb, mip } }) => {
  try {
    const x = await ochil, bm = await createImageBitmap(new Blob([b]), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), W = w || bm.width, H = h || bm.height, bq = Math.min(QT, H);
    const c = new OffscreenCanvas(W, bq), q = c.getContext('2d', { willReadFrequently: true }), S = W * 4, yar = Math.max(1, W >> 1) * Math.max(1, H >> 1) * 4;
    // WASM xotirasi: [oldingi bo'lakning oxirgi qatori][bo'lak][yarim nusxa][chorak nusxa][chiqish]
    const asos = x.boshi() + S, bir = asos + S * bq + 64 & ~63, ikki = bir + (mip ? yar : 0) + 64 & ~63, chiq = ikki + (mip ? yar >> 1 : 0) + 64 & ~63, kerak = chiq + Math.max(S * (bq + 4), mip ? yar : 0) + 1024 - x.memory.buffer.byteLength; if (kerak > 0) x.memory.grow(Math.ceil(kerak / 65536));
    const M = () => new Uint8Array(x.memory.buffer), blok = (a, b) => (a + 3 >> 2) * (b + 3 >> 2) * 16, L = [[W, H, 0, blok(W, H)]]; let j = L[0][3]; if (mip) for (let a = W, b = H; a > 1 || b > 1;) { a = Math.max(1, a >> 1); b = Math.max(1, b >> 1); L.push([a, b, j, blok(a, b)]); j += blok(a, b); }
    const o = new Uint8Array(j); j = 0;
    for (let y = 0; y < H; y += bq) { // asosiy o'lcham: bo'laklab chizish, siqish va yarim nusxasini yig'ish
      const k = Math.min(bq, H - y); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, bq); if (ag) q.setTransform(1, 0, 0, -1, 0, H - y); else q.setTransform(1, 0, 0, 1, 0, -y); q.drawImage(bm, 0, 0, W, H);
      M().set(q.getImageData(0, 0, W, k).data, asos); x.shaffof(asos, W, k, y ? 1 : 0); const z = x.kodla(asos, W, k, chiq); o.set(M().subarray(chiq, chiq + z), j); j += z; if (L[1]) x.kichik(asos, W, k, bir + (y >> 1) * L[1][0] * 4, srgb ? 1 : 0); M().copyWithin(asos - S, asos + S * (k - 1), asos + S * k);
    }
    bm.close(); for (let i = 1, a = bir, k = ikki; i < L.length; i++) { const [A, B, J] = L[i], z = x.kodla(a, A, B, chiq); o.set(M().subarray(chiq, chiq + z), J); if (L[i + 1]) x.kichik(a, A, B, k, srgb ? 1 : 0); [a, k] = [k, a]; }
    self.postMessage({ n, o, L, w: W, h: H }, [o.buffer]);
  } catch (e) { self.postMessage({ n, x: String(e) }); }
};
ochil.then(() => self.postMessage({ n: 0 }), e => self.postMessage({ n: 0, x: String(e) }));
