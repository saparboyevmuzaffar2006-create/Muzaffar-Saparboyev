// node rasmlar.mjs 1.1 nom=sahna[:ulush] ...  → kitob/rasm/<dars>-<nom>.jpg (sarlavha va subtitrsiz kadr); «hammasi» → varaq
import fs from 'fs'; const LIB = process.env.LIB || '/home/user/lemomo-ai/lemo-opuscar'; const { openDemo, closeServer } = await import(LIB + '/core/render/page.mjs');
const [id, ...q] = process.argv.slice(2), dir = new URL('../multik-darslar/', import.meta.url).pathname, out = new URL('./rasm/', import.meta.url).pathname;
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920, q: 'd=' + id, warnings: true });
await page.evaluate(async d => { const E = await import(`./dars/${d}.js`); for (const k in E.TITLES) delete E.TITLES[k]; CH.forEach(c => c.length = 0); }, id);
const kadr = (i, u = .75) => page.evaluate(([i, u]) => { if (i < 0) render(-1); else { const [a, b] = SHOTS[i]; render(a + (b - a) * u); } const c = document.createElement('canvas'), w = 1080, h = 900; c.width = w; c.height = h; c.getContext('2d').drawImage(document.getElementById('c'), 0, 330, w, h, 0, 0, w, h); return c.toDataURL('image/jpeg', .9); }, [i, u]);
for (const z of q) { const [n, s] = z.split('='), [i, u] = s.split(':'); fs.writeFileSync(`${out}${id}-${n}.jpg`, Buffer.from((await kadr(+i, u ? +u : .75)).split(',')[1], 'base64')); }
console.log(id, q.length); await browser.close(); closeServer();
