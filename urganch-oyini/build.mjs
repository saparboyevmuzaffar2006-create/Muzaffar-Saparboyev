// src/ dagi kodni bitta index.html fayliga yig'adi: node build.mjs
import { build } from 'esbuild';
import { createHash } from 'crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, cpSync, rmSync, mkdirSync } from 'fs';
// Onlayn server manzili: server/manzil.txt (bo'sh bo'lsa, ilovada faqat oflayn ishlaydi)
const SERVER = readFileSync('server/manzil.txt', 'utf8').trim(); if (SERVER && !/^https:\/\/[a-z0-9.-]+$/.test(SERVER)) throw new Error('server/manzil.txt xato');
const yig = async (kirish, o = {}) => (await build({ entryPoints: [kirish], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none', ...o })).outputFiles[0].text;
// Bino geometriyasini yasaydigan ishchi oqim: assets/ishchi.js
writeFileSync('assets/ishchi.js', await yig('src/ishchi.js'));
// Teksturani siquvchi ishchi oqim: assets/siqish.js (ichida src/astc.wasm)
writeFileSync('assets/siqish.js', await yig('src/siqish.js', { loader: { '.wasm': 'binary' } }));
// Ovozli chat kodeki: faqat ovozli chat ishlatilganda yuklanadi. node: qismi brauzerda bajarilmaydi
writeFileSync('assets/kodek.js', await yig('src/kodek.js', { globalName: 'OpusKodek', charset: 'utf8', external: ['node:*'], logOverride: { 'empty-import-meta': 'silent' } }));
// Har bir faylning mazmun izi: fayl o'zgarsa manzili ham o'zgaradi va eskisi keshdan olinmaydi (src/fayl.js)
const V = {}; (function kir(d) { for (const f of readdirSync(d).sort()) { const p = `${d}/${f}`; if (statSync(p).isDirectory()) kir(p); else if (!f.endsWith('.txt')) V[p] = createHash('sha256').update(readFileSync(p)).digest('base64url').slice(0, 8); } })('assets');
const js = (await yig('src/boot.js', { define: { __SERVER__: JSON.stringify(SERVER), __FAYL__: JSON.stringify(V) } })).replace(/<\/script/gi, '<\\/script');
const css = readFileSync('src/style.css', 'utf8').replace(/url\((assets\/[^)]+)\)/g, (a, p) => V[p] ? `url(${p}?v=${V[p]})` : a);
writeFileSync('index.html', readFileSync('src/page.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js));
console.log('index.html', Math.round(js.length / 1024) + ' KB, kodek', Math.round(statSync('assets/kodek.js').size / 1024) + ' KB');
if (process.argv[2] === 'web') { rmSync('dist', { recursive: true, force: true }); mkdirSync('dist'); cpSync('index.html', 'dist/index.html'); cpSync('assets', 'dist/assets', { recursive: true }); console.log('dist/ tayyor'); }
