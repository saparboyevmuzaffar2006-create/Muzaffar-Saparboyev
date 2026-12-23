// src/ dagi kodni bitta index.html fayliga yig'adi: node build.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync, cpSync, rmSync, mkdirSync } from 'fs';
// Onlayn server manzili: server/manzil.txt (bo'sh bo'lsa, ilovada faqat oflayn ishlaydi)
const SERVER = readFileSync('server/manzil.txt', 'utf8').trim(); if (SERVER && !/^https:\/\/[a-z0-9.-]+$/.test(SERVER)) throw new Error('server/manzil.txt xato');
const r = await build({ entryPoints: ['src/boot.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none', define: { __SERVER__: JSON.stringify(SERVER) } });
// Bino geometriyasini yasaydigan ishchi oqim: assets/ishchi.js
const w = await build({ entryPoints: ['src/ishchi.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none' }); writeFileSync('assets/ishchi.js', w.outputFiles[0].text);
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('src/style.css', 'utf8');
writeFileSync('index.html', readFileSync('src/page.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js));
console.log('index.html', Math.round(js.length / 1024) + ' KB');
if (process.argv[2] === 'web') { rmSync('dist', { recursive: true, force: true }); mkdirSync('dist'); cpSync('index.html', 'dist/index.html'); cpSync('assets', 'dist/assets', { recursive: true }); console.log('dist/ tayyor'); }
