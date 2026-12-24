// Odam modellariga yengil nusxa: o'sha nuqtalar, kamroq uchburchak. Kerak: npm i meshoptimizer (MIT). node odam-lod.mjs KIRISH_PAPKA CHIQISH_PAPKA
import { MeshoptSimplifier as M } from 'meshoptimizer'; import fs from 'fs'; await M.ready;
const [,, I, O] = process.argv, j = JSON.parse(fs.readFileSync(I + '/people.json', 'utf8')), b0 = fs.readFileSync(I + '/people.bin'); let uz = Math.min(...j.chars.flatMap(c => c.lod ? c.lod.map(l => l[0]) : []), b0.length); const b = b0.subarray(0, uz), qism = [b]; let len = b.length;
const pad = () => { const k = (4 - len % 4) % 4; if (k) { qism.push(Buffer.alloc(k)); len += k; } }; const ab = new Uint8Array(b).buffer;
for (const c of j.chars) {
  const [p, nr, uv, si, sw, ix] = c.o, P = new Float32Array(ab, p, c.nv * 3), N8 = new Int8Array(ab, nr, c.nv * 3), U = new Uint16Array(ab, uv, c.nv * 2), X = Uint32Array.from(new Uint16Array(ab, ix, c.ni)); const A = new Float32Array(c.nv * 5); for (let i = 0; i < c.nv; i++) { A[i * 5] = N8[i * 3] / 127; A[i * 5 + 1] = N8[i * 3 + 1] / 127; A[i * 5 + 2] = N8[i * 3 + 2] / 127; A[i * 5 + 3] = U[i * 2] / 65535; A[i * 5 + 4] = U[i * 2 + 1] / 65535; }
  c.lod = []; let s = `${c.name} ${c.ni / 3}`; for (const [k, soni] of [[1, c.name[0] === 'p' ? 3600 : 2000], [2, 700]]) {
    let [r, e] = M.simplifyWithAttributes(X, P, 3, A, 5, [.35, .35, .35, .8, .8], null, soni * 3, k === 1 ? .03 : .12, []); if (r.length > soni * 3 * 1.35) { const q = M.simplifySloppy(X, P, 3, null, soni * 3, .15); if (q[0].length) { r = q[0]; e = q[1]; s += ' (qo‘pol)'; } }
    pad(); c.lod.push([len, r.length]); const B = Buffer.from(Uint16Array.from(r).buffer); qism.push(B); len += B.length; s += ` -> ${r.length / 3} (xato ${(e * 100).toFixed(1)}%)`; } console.log(s);
}
fs.mkdirSync(O, { recursive: true }); fs.writeFileSync(O + '/people.bin', Buffer.concat(qism)); fs.writeFileSync(O + '/people.json', JSON.stringify(j)); console.log('hajm', b0.length, '->', len);
