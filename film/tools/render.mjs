// Frame-accurate renderer: drives the Three.js player page in headless Chromium,
// captures every frame and pipes it to ffmpeg.
// Usage:
//   node tools/render.mjs <scenePath> --out file.mp4 [--start s] [--end s] [--fps 24] [--w 1920 --h 1080]
//   node tools/render.mjs <scenePath> --stills 1.5,3,7 --outdir dir      (PNG stills)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.NODE_GLOBAL || '/opt/node22/lib/node_modules', 'playwright'))); }

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const scene = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const W = +opt('w', 1920), H = +opt('h', 1080);

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, r));
const port = server.address().port;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${port}/src/player/player.html?scene=${scene}&w=${W}&h=${H}`);
await page.waitForFunction('window.READY === true', null, { timeout: 120000 });
const info = await page.evaluate(() => window.FILM);
const fps = +opt('fps', info.fps);

async function frame(t) {
  await page.evaluate(t => window.renderAt(t), t);
  return page.screenshot({ type: 'png' });
}

const stills = opt('stills');
if (stills) {
  const outdir = opt('outdir', path.join(ROOT, 'out', 'stills'));
  fs.mkdirSync(outdir, { recursive: true });
  for (const s of stills.split(',')) {
    const buf = await frame(+s);
    const f = path.join(outdir, `${scene.replace(/\//g, '_')}_${(+s).toFixed(2)}.png`);
    fs.writeFileSync(f, buf); console.log('still', f);
  }
} else {
  const start = +opt('start', 0), end = +opt('end', info.duration);
  const out = opt('out', path.join(ROOT, 'out', scene.replace(/\//g, '_') + '.mp4'));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round((end - start) * fps);
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const buf = await frame(start + i / fps);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 24 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000 / (i + 1)).toFixed(2)}s/frame`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('wrote', out);
}
await browser.close();
server.close();
