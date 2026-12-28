# Antenatal parvarish — multfilm darslar

`./yig.sh 1.4` darsni boshidan yig‘adi → `tayyor/dars_1_4.mp4` va `_muqova.jpg`. `./hammasi.sh 1.2 1.3` bir nechtasini navbat bilan.

- `dars/tartib.json` gaplar tartibi, yangi matn (`text`) va gapiruvchi (`who`); `dars/<id>.js` sarlavha va sahnalar; `dars/<id>.json` ni `ovoz.py` yasaydi.
- `ovoz/<id>-NN.wav` bo‘lsa, eski ovozdagi shu gap o‘rniga ishlatiladi. `kes.py` dialog yozuvini gaplarga kesadi.
- `sahna.js` tayyor sahnalar, `rasm.js` buyumlar (`?m=buyum` hammasini ko‘rsatadi), `rig.js` odamlar, `bg.js` fonlar, `film.js` dvigatel.
- Tekshirish: `node varaq.mjs 1.4 varaq.jpg` (sahnalar), `./tekshir.sh 1.4 varaq.jpg` (tayyor fayl), `node muq.mjs old 1.4` (muqova).
- `kanal/post_1_N.txt` Telegram post matnlari.
