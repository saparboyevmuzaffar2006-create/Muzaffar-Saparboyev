// dist/ ni KV ga yuklash uchun bitta JSON qiladi: .wrangler/fayllar.json
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'fs'; import { createHash } from 'crypto';
const l = readdirSync('dist', { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => (f.parentPath + '/' + f.name).slice(5)); mkdirSync('.wrangler', { recursive: true });
writeFileSync('.wrangler/fayllar.json', JSON.stringify(l.map(k => { const b = readFileSync('dist/' + k); return { key: k, value: b.toString('base64'), base64: true, metadata: { h: createHash('sha256').update(b).digest('hex').slice(0, 16) } }; }))); console.log(l.length + ' fayl');
