import http from 'node:http'; import { createReadStream, existsSync } from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../www'), T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2' };
export const serve = port => new Promise(ok => { const s = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(root, path.normalize(u === '/' ? '/index.html' : u)); if (!f.startsWith(root) || !existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); createReadStream(f).pipe(r); }).listen(port, () => ok(s)); });
if (process.argv[1] === import.meta.filename) { await serve(8080); console.log('http://localhost:8080'); }
