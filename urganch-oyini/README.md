# Urganch: Hayot

Urganch va Xorazmdagi hayot haqida 3D o'yin (o'zbekcha). Ishlab pul topasiz, uy qurasiz, do'kon ochib savdo qilasiz, mashina olasiz, Xiva, Samarqand va Buxoroga borasiz. Onlayn shaharda hamma bir-birini ko'radi, yozishadi va gaplashadi. Internetsiz ham o'ynaladi: oflayn o'yin alohida saqlanadi.

## Ishga tushirish
```
npm install
npm run build        # index.html, assets/ishchi.js, assets/siqish.js, assets/kodek.js
npx serve .          # brauzerda server orqali oching (file:// ishlamaydi)
```

Android (7 va undan yangi): `ANDROID_SDK=... KEYSTORE=... KEYPASS=... bash android/build.sh Urganch.apk`. Har yangi versiyada `android/AndroidManifest.xml` dagi `versionCode` ni oshiring. Imzo kaliti va parolini hech qachon omborga yuklamang: yangilanishlar faqat o'sha kalit bilan o'rnatiladi, kalitning zaxirasini saqlang.

## Server
`server/` da, Cloudflare Workers va Durable Objects ustida.
- `index.js`: kirish, Google tasdig'i, brauzer versiyasi fayllari (KV).
- `hisob.js`: hisoblar, saqlangan o'yin, hovli va do'kon egalari, do'stlar, xabarlar, jazolar, kunlik zaxira.
- `hudud.js`: shaharning real vaqtdagi qismi: harakat, amallar, chat, ovoz.
- Pul va mulkka oid har bir amalni server `src/qoida.js` bo'yicha qayta tekshiradi. Shu qoidalar telefonda ham ishlaydi, shuning uchun tugma darrov javob beradi.
- Har hisobdan kuniga bir marta nusxa olinadi (eng eskisi va oxirgi 6 tasi qoladi). Saqlangan holat buzilsa, server o'zi oxirgi yaxshi nusxaga qaytadi. Asoschi kabinetidan qo'lda ham tiklasa bo'ladi.
- O'yinchining emaili so'ralmaydi va saqlanmaydi.

Joylash:
```
npm run build:web && npm run fayllar && npx wrangler deploy -c server/wrangler.jsonc
```
- Maxfiy qiymatlar (`npx wrangler secret put ... -c server/wrangler.jsonc`): `SESSION_SECRET`, `OWNER_CODE`.
- `GOOGLE_ID`: Google mijoz raqami, maxfiy emas. Qo'yilmaguncha faqat mehmon bo'lib kiriladi. Google'da qaytish manzili: `<server>/auth/callback`. Client secret kerak emas.
- Ilova ulanadigan server manzili: `server/manzil.txt`.

## Tartibi buzilmaydigan ro'yxatlar
Serverda ularning raqami saqlanadi. Yangisini faqat oxiriga qo'shing:
- `src/dunyo.js`: `HOVLILAR` (hovlilar) va `SHOPS` (do'konlar);
- `src/narx.js`: `POLX`, `DEVX` (pol va devor bezaklari), `JAVON` (javonlar), `UYT[].x` (xonalar);
- `src/data.js`: `UYLAR`, `DARVOZA`.

## Tuzilishi
- `main.js` asosiy sikl; `umumiy.js` umumiy holat; `ekran.js`, `hud.js`, `telefon.js`, `xarita.js` ekran; `boshqaruv.js` joystik, strelkalar yoki rul, gaz va tormoz.
- `dunyo.js` xarita rejasi, `shahar.js` nima qayerda turadi, `olam.js` va `muhit.js` binolarni yaqinlashganda yasab, uzoqlashganda oladi, `ishchi.js` bino shaklini alohida oqimda yasaydi, `tosiq.js` devor va qavatlar, `ufq.js` devor ortida qolgan binolarni topadi (ular chizilmaydi).
- `qur.js` bino quruvchi; `binolar.js` do'konlar, `uy.js` uylar, `bino.js` ko'p qavatli binolar, `jamoat.js` jamoat binolari, `obida.js` tarixiy obidalar, `jihoz.js` jihozlar va do'kon ichlari.
- `tekstura.js` va `qatlam.js` hamma bino uchun bitta tekstura to'plami. `siq.js` va `siqish.js` (alohida oqim) rasmlarni telefonning o'zida ASTC ga siqadi; qo'llanmasa oddiy yo'l ishlaydi. Siquvchi `src/astc.wasm`: `bash tools/siqish/yig.sh`.
- `qoida.js` o'yin qoidalari, `data.js` va `narx.js` narxlar.
- `uylar.js` uy va jihoz qo'yish, `dokonlar.js` do'kon, `ishlar.js` ishlar, `savdo.js` xarid joylari, `safar.js` sayohat.
- `net.js`, `aloqa.js`, `odamlar.js` onlayn qism; `chat.js` yozishma; `ovoz.js` ovozli chat; `kabinet.js` asoschi kabineti.
- `mashina.js`, `avto.js`, `cars.js` mashinalar; `yurish.js` yurish va kamera; `harakat.js` ko'cha hayoti, `avtobus.js` avtobuslar, `tamir.js` yo'l ta'miri, `havo.js` ob-havo va fasllar.
- `qoida15.js`, `data15.js` 1.5 qoidalari va narxlari; `buyurtma.js` taksi; `vazifa.js` vazifa va yutuqlar; `ypx.js` yo'l-patrul; `ustaxona.js` shoxobcha, servis, moyka; `suhbat.js` odamlar bilan suhbat; `musiqa.js` musiqa va fon tovushlari; `reyting.js` reyting jadvali.
- `tools/`: `assets/` dagi tayyor fayllarni qayta yig'ish. Mashinalar rasmdan yasaladi: `python3 tools/mashina/kop.py <rasmlar papkasi> [id...]`. Asl rasmlar omborga qo'yilmagan.

Yangi bino qo'shish: tegishli faylda `QOLIP` ga funksiya yozing, `shahar.js` da joyini ko'rsating. To'siq, qavat, eshik va lift shu funksiyaning o'zidan olinadi.

## Versiyalar
- **1.5.0**: taksi (oddiy yo'lovchi, tungi smena, poyezdga ulgurish, mo'rt yuk, to'y karvoni, doimiy mijozlar hikoyasi); kunlik vazifa, yutuq va unvonlar; har turdan bittadan, jami 12 tagacha do'kon; benzin, propan, metan va zaryad shoxobchalari, avto jihozlar do'koni, servis, moykalar; YPX va jarimalar; yomg'ir, qor, tuman va fasllar (yo'l sirpanchiq bo'ladi); avtobuslar, yo'l ta'miri, tirbandlik; odamlar bilan suhbat, o'zbekcha gaplar, musiqa; realistik yurish, o'tirish va yotish; giroskop rul, fara, signal; reyting va do'stlar bellashuvi.
- **1.4.2**: mashina `<` `>` tugmalari, gaz va tormoz bilan boshqariladi (tormoz orqaga ham yurgizadi, dumaloq rul sozlamalarda); siqilgan teksturalar: videoxotira ikki baravar kam; devor ortida qolgan binolar chizilmaydi.
- **1.4.1**: do'konni bezatish (pol, devor, jihoz), javonlarga mol tanlash, do'konga kirish ruxsati; uy xonalarining poli va devori; hisoblarning kunlik zaxirasi va tiklash; soxta so'rovlarga qarshi qoidalar mustahkamlandi.
- **1.4.0**: katta xarita (1360 hovli, 1002 do'kon), ichiga kiriladigan ko'p qavatli binolar va obidalar, ovozli chat, yangi yozishma, 4 xil rul, qo'l tormozi va avtomat korobka, o'yin telefoni, birga mashinada yurish, pul va mulk hisobi serverda.
- **1.3**: avtosalonda 23 ta mashina, 20 tasi rasmdan yasalgan. Nomlari o'ylab topilgan, belgilar yo'q.
- **1.2**: onlayn shahar, promokodlar, katta xarita oynasi.
- **1.1**: haqiqiy odamlar, foto-teksturalar, tun va shom, uy qurish.

## Manbalar
Odamlar: MakeHuman (CC0). Teksturalar, osmon, jihozlar: Poly Haven (CC0). three.js (MIT). Kuylar kod bilan yaratilgan. Yo'lovchi va inspektor gaplari sun'iy ovoz bilan yozilgan. Ovoz kodeki: libopus (litsenziyasi `assets/litsenziya.txt` da). Shrift: Rubik (SIL OFL 1.1).
