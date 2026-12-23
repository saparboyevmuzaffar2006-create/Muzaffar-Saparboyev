// Avtosalon ro'yxatidagi kichik suratlar: node surat.cjs <sinov lib.cjs> <chiqish papkasi> id,id
const { run } = require(process.argv[2]), fs = require('fs'), out = process.argv[3], ids = process.argv[4].split(',');
run('surat', { width: 200, height: 120 }, async p => {
  await p.evaluate(() => { const G = window.G, T = G.T; window.requestAnimationFrame = () => 0; const s = window.s_ = new T.Scene, es = new T.Scene; es.background = new T.Color(0x9aa0a4); const pl = (w, h, c, x, y, z) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: 2 })); q.position.set(x, y, z); q.lookAt(0, 0, 0); es.add(q); }; pl(9, 5, 0xffffff, 0, 7, 0); pl(12, 3, 0xffffff, 8, 4, 5); pl(30, 8, 0x3a3c3f, 0, -6, 0); s.environment = new T.PMREMGenerator(G.R).fromScene(es, .04).texture; const l = new T.DirectionalLight(0xffffff, 1.9); l.position.set(5, 8, 5); s.add(l, new T.HemisphereLight(0xffffff, 0x777777, .8)); });
  for (const id of ids) {
    const u = await p.evaluate(async id => {
      const G = window.G, T = G.T, s = window.s_, m = G.carMesh(id, undefined, true); await m.userData.tayyor; await new Promise(r => setTimeout(r, 700)); s.add(m); const rt = new T.WebGLRenderTarget(1056, 576, { samples: 4, type: T.FloatType }); const c = new T.PerspectiveCamera(16, 11 / 6, .1, 60); c.position.set(8.6, 2.7, 10.6); c.lookAt(0, .72, 0);
      const R = G.R; R.setClearColor(0xffffff, 0); s.background = null; R.setRenderTarget(rt); R.clear(); R.render(s, c); const b = new Float32Array(1056 * 576 * 4); R.readRenderTargetPixels(rt, 0, 0, 1056, 576, b); R.setRenderTarget(null); s.remove(m); m.userData.yoq = true;
      const k = document.createElement('canvas'); k.width = 1056; k.height = 576; const x = k.getContext('2d'), d = x.createImageData(1056, 576), g = v => 255 * Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2); for (let j = 0; j < 576; j++) for (let i = 0; i < 1056; i++) { const a = ((575 - j) * 1056 + i) * 4, e = (j * 1056 + i) * 4; for (let q = 0; q < 3; q++) d.data[e + q] = g(b[a + q]); d.data[e + 3] = b[a + 3] * 255; } x.putImageData(d, 0, 0); return k.toDataURL('image/png');
    }, id); fs.writeFileSync(`${out}/r_${id}.png`, Buffer.from(u.split(',')[1], 'base64'));
  }
});
