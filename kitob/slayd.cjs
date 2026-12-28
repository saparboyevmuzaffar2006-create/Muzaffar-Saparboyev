// node slayd.cjs 1.1 → tayyor/1.1-slayd.pptx
const D = __dirname + '/', NM = process.env.NM || '/tmp/claude-0/s/554111997553/scratchpad/pp/node_modules/', SK = process.env.SK || '/root/.claude/skills/synced/e2ed3162-b79f-45f2-94d5-99460fb31ec7_35d60ddc-9575-4a88-9efc-7283845c9b5b/pptx/';
const P = require(NM + 'pptxgenjs'), React = require(NM + 'react'), { renderToStaticMarkup: R } = require(NM + 'react-dom/server'), sharp = require(NM + 'sharp'), FA = require(NM + 'react-icons/fa'), { applyTheme } = require(SK + 'scripts/apply_theme.js');
const RM = JSON.parse(require('fs').readFileSync(D + 'rasm/manba.json'));
const THEME = { name: 'Antenatal', headFontFace: 'Cambria', bodyFontFace: 'Calibri', colors: { dk1: '2A1B20', lt1: 'FFFFFF', dk2: '6D1230', lt2: 'EAF4F2', accent1: '1C7A70', accent2: 'E0A526', accent3: 'B4483F', accent4: '7A6A6F', accent5: '9A3B58', accent6: 'F4E9EC', hlink: '1C7A70', folHlink: '6D1230' } };
(async () => {
  const id = process.argv[2], m = (await import(`file://${D}mavzu/${id}.mjs`)).default, mk = (await import(`file://${D}mavzu/${id}-slayd.mjs`)).default;
  const pres = new P(), C = pres.SchemeColor; pres.layout = 'LAYOUT_WIDE'; pres.title = `${m.id}. ${m.nom}`; pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const sn = { slideNumber: { x: 12.1, y: 6.95, w: .7, h: .3, fontSize: 11, align: 'right', color: C.accent4 } }, oyoq = { text: { text: `Antenatal parvarish · ${m.id}. ${m.qisqa}`, options: { x: .6, y: 6.95, w: 8, h: .3, fontSize: 11, color: C.accent4, margin: 0, isTextBox: true } } };
  const ti = (o = {}) => ({ placeholder: { options: { name: 'title', type: 'title', x: .6, y: .45, w: 12.1, h: .95, fontSize: 36, bold: true, color: C.text2, align: 'left', valign: 'middle', margin: 0, ...o }, text: '' } });
  pres.defineSlideMaster({ title: 'MUQOVA', background: { color: C.text2 }, objects: [ti({ x: .7, y: 2.1, w: 5.9, h: 2.4, fontSize: 40, color: C.background1, valign: 'top' }), { placeholder: { options: { name: 'sub', type: 'body', x: .7, y: 4.75, w: 5.6, h: 1.1, fontSize: 20, color: C.accent2, margin: 0, valign: 'top' }, text: '' } }] });
  pres.defineSlideMaster({ title: 'SARLAVHA', background: { color: C.background1 }, objects: [oyoq, ti()], ...sn });
  pres.defineSlideMaster({ title: 'YAKUN', background: { color: C.text2 }, objects: [ti({ color: C.background1, fontSize: 40 })] });
  const icon = async (n, c = 'FFFFFF') => 'image/png;base64,' + (await sharp(Buffer.from(R(React.createElement(FA[n], { color: '#' + c, size: '256' })))).png().toBuffer()).toString('base64');
  const h = { pres, C, m,
    yangi: (lay, bolim, sar, izoh) => { const s = pres.addSlide({ masterName: lay, sectionTitle: bolim }); s.addText(sar, { placeholder: 'title' }); if (izoh) s.addNotes(izoh); return s; },
    matn: (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, fontSize: 18, color: C.text1, valign: 'top', align: 'left', ...o }),
    quti: (s, x, y, w, hh, fill = C.background2, n = 'Quti') => s.addShape(pres.ShapeType.roundRect, { x, y, w, h: hh, rectRadius: .1, fill: { color: fill }, line: { type: 'none' }, objectName: n }),
    belgi: async (s, n, x, y, d = .8, fill = C.accent1) => { s.addShape(pres.ShapeType.ellipse, { x, y, w: d, h: d, fill: { color: fill }, line: { type: 'none' }, objectName: 'Belgi foni' }); s.addImage({ data: await icon(n), x: x + d * .26, y: y + d * .26, w: d * .48, h: d * .48, altText: n.slice(2), objectName: 'Belgi' }); },
    son: (s, n, x, y, d = .7, fill = C.accent1) => s.addText(String(n), { shape: pres.ShapeType.ellipse, x, y, w: d, h: d, fill: { color: fill }, color: C.background1, bold: true, fontSize: 20, align: 'center', valign: 'middle', margin: 0, objectName: 'Raqam' }),
    foto: async (s, n, x, y, w, hh, alt, pos = 'centre') => { const R = RM[n], b = await sharp(`${D}rasm/${R.fayl}`).resize(Math.round(w * 200), Math.round(hh * 200), { fit: 'cover', position: pos }).jpeg({ quality: 88 }).toBuffer(); s.addImage({ data: 'image/jpeg;base64,' + b.toString('base64'), x, y, w, h: hh, altText: `${alt}. Surat: ${R.muallif}, Pexels`, objectName: 'Rasm' }); },
    manba: (s, b) => s.addText(b, { isTextBox: true, x: 8.2, y: 6.95, w: 3.8, h: .3, fontSize: 11, color: C.accent1, align: 'right', margin: 0, objectName: 'Manba' }) };
  for (const b of mk.bolimlar) pres.addSection({ title: b }); await mk.yasa(h);
  const f = `${D}tayyor/${id}-slayd.pptx`; await pres.writeFile({ fileName: f }); await applyTheme(f, THEME); console.log(f);
})();
