// Ishchi oqim: bino geometriyasini asosiy oqimdan tashqarida yasaydi. Bu fayl assets/ishchi.js ga yig'iladi (build.mjs)
import { yasa } from './binolar.js';
import './uy.js'; import './bino.js'; import './jamoat.js'; import './kocha.js'; import './obida.js'; import './yer.js'; import './katta.js';
self.onmessage = e => {
  const { k, l } = e.data; try {
    const q = yasa(k, l), b = {}, tr = []; for (const n in q.b) { if (l && (n === 'sha' || n.startsWith('ich'))) continue; const g = q.b[n].geo(); if (!g) continue; b[n] = g; for (const m of ['p', 'n', 'u', 'c', 'a', 'i']) tr.push(g[m].buffer); }
    self.postMessage({ k, l, b, sol: q.sol_, pol: q.pol_, nuq: q.nuq, esh: l ? [] : q.esh, lif: l ? [] : q.lif }, tr);
  } catch (x) { self.postMessage({ k, l, x: String(x?.stack || x) }); }
};
