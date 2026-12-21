// Three.js va shriftlarni www/ ichiga yig'adi (o'yin internetsiz ishlashi uchun)
import { copyFileSync } from 'node:fs';
import { build } from 'esbuild';
await build({ entryPoints: ['node_modules/three/build/three.module.js'], bundle: true, minify: true, format: 'esm', target: 'safari15', legalComments: 'inline', outfile: 'www/vendor/three.module.min.js' });
const c = (a, b) => copyFileSync('node_modules/' + a, 'www/' + b);
c('three/LICENSE', 'vendor/THREE-LICENSE.txt');
for (const f of ['unbounded', 'onest']) {
  c(`@fontsource-variable/${f}/files/${f}-latin-wght-normal.woff2`, `fonts/${f}.woff2`);
  c(`@fontsource-variable/${f}/LICENSE`, `fonts/${f}-LICENSE.txt`);
}
