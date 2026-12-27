// Ishchi oqim: bino geometriyasini asosiy oqimdan tashqarida yasaydi. Bu fayl assets/ishchi.js ga yig'iladi (build.mjs)
import { yasa } from './binolar.js';
import './uy.js'; import './bino.js'; import './jamoat.js'; import './kocha.js'; import './kocha15.js'; import './obida.js'; import './yer.js'; import './katta.js';
self.onmessage = e => {
  const { k, l } = e.data; try {
    const q = yasa(k, l), b = {}, tr = [], o = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; for (const n in q.b) { const P = q.b[n].p; if (l === 2) for (let i = 0; i < P.length; i++) { const a = [0, 4, 2][i % 3]; if (P[i] < o[a]) o[a] = P[i]; if (P[i] > o[a + 1]) o[a + 1] = P[i]; } if (l && (n === 'sha' || n.startsWith('ich'))) continue; const g = q.b[n].geo(); if (!g) continue; b[n] = g; for (const m of ['p', 'n', 'u', 'c', 'a', 'i']) tr.push(g[m].buffer); }
    self.postMessage({ k, l, b, o, sol: q.sol_, pol: q.pol_, nuq: q.nuq, esh: l ? [] : q.esh, lif: l ? [] : q.lif, toq: q.toqlar() }, tr);
  } catch (x) { self.postMessage({ k, l, x: String(x?.stack || x) }); }
};
