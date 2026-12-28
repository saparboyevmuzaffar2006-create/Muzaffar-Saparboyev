# Antenatal parvarish: multik darslar

"Ajdodlar izidan" uslubidagi yangi darslar. Eski piksel videolar (`pixel-videos/`) o‘rniga.
Vertikal 1080×1920, 24 kadr/s. Hamma rasm, harakat va musiqa kod bilan yaratiladi.

- **Personajlar:** doktor (`akmal`), hamshira Nodira (`nigora`), bemor Madina (`madina`).
- **Atama:** har doim «tashrif», «kontakt» ishlatilmaydi.
- **Ovoz:** `pixel-videos/voice/` dagi eski yozuvlar. `ovoz/<dars>-<gap raqami>.wav` bo‘lsa, eski gap o‘rniga o‘sha olinadi.

| Fayl | Vazifasi |
|---|---|
| `rig.js` | personajlar (yuz, qo‘l, kiyim, lab harakati) |
| `bg.js` | fonlar: xona, eshik, tashqi, nur |
| `props.js` | buyumlar: stol, eshik, qulf, qog‘oz, soat, belgilar |
| `film.js` | kamera, yorug‘lik, sarlavha, subtitr, muqova |
| `dars/<id>.js` | dars ssenariysi: sahnalar, subtitr, sarlavhalar |
| `dars/tartib.json` | gaplar tartibi va oralig‘i |
| `ovoz.py` | ovozni kesadi, lab jadvali va musiqani yasaydi |
| `varaq.sh`, `yig.sh` | nazorat kadrlari, yakuniy yig‘ish |

Tayyor videolar: `tayyor/`.
