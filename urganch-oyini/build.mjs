// src/ dagi kodni bitta index.html fayliga yig'adi: node build.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'fs';
const r = await build({ entryPoints: ['src/boot.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('src/style.css', 'utf8');
writeFileSync('index.html', readFileSync('src/page.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js));
console.log('index.html', Math.round(js.length / 1024) + ' KB');
