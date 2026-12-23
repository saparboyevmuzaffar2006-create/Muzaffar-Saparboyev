# Urganch: Hayot (v1.2)

Kichik Urganch shahrida real hayot o'yini (3D, o'zbekcha). Ishlab pul topasiz, ovqatlanasiz, kiyim va mashina olasiz, yer olib uy qurasiz, do'kon ochib savdo qilasiz, sayohatga chiqasiz.

## 1.2: onlayn shahar
- Google orqali kirish, hamma bitta shaharda, boshqa telefonda kelgan joyidan davom etadi. Oflayn o'yin alohida saqlanadi.
- Umumiy chat: so'kinish filtri, jazo pog'onasi, shikoyat, yashirish. Kabinet va asoschi uchun shahar boshqaruvi.
- Server `server/` da (Cloudflare Workers + Durable Objects). `Hisob` hisob va saqlash, `Hudud` shaharning real vaqtdagi bo'lagi. O'yinchi emaili so'ralmaydi va saqlanmaydi.
- Umumiy emas (hozircha): ko'cha mashinalari va qurilgan uylarni har kim o'zida ko'radi. Pul serverda faqat "juda tez o'sish"dan himoyalangan.

Joylash: `npm run build:web && npm run fayllar && npx wrangler deploy -c server/wrangler.jsonc`. Maxfiy qiymatlar `wrangler secret put` bilan: `SESSION_SECRET`, `OWNER_CODE`, `GOOGLE_ID`, `GOOGLE_SECRET` (`GOOGLE_ID` bo'lmasa, sinov uchun mehmon bo'lib kiriladi). Google'da qaytish manzili: `<server>/auth/callback`. Server manzilini `server/manzil.txt` ga yozib, keyin APK yig'iladi.

## 1.1 da nima yangi
- Haqiqiy odamlar (skeletli 3D modellar, 13 xil ko'rinish), foto-teksturalar, haqiqiy osmon, barglari ko'rinadigan daraxtlar, tun va shom.
- 10 ta yangi mashina: xalq mashinalaridan chet el elektromobili va yo'ltanlamasigacha (nomlari o'ylab topilgan).
- Uy qurish: yer, material tashish, ustalar, 5 bosqich, ichiga kirish, jihozlash. Qo'shni ham uy quradi.
- To'qlik va kuch, milliy taomlar, uyda pishirish, 5 xil kiyim, 3D moyka, shaharda ishlayotgan odamlar.

## Ishga tushirish
```
npm install
npm run build
npx serve .        # index.html'ni server orqali oching (file:// ishlamaydi)
```
Android: `ANDROID_SDK=... KEYSTORE=... KEYPASS=... android/build.sh Urganch-1.2.apk` (Android 7+). Imzo kaliti va parolini omborga yuklamang.

## Tuzilishi
`src/main.js` o'yin mantiqi, `world.js` shahar, `house.js` quriladigan uy, `cars.js` mashinalar, `avto.js` rasmdan yasalgan haqiqiy ko'rinishli mashinalar (`tools/mashina/yasa.py` chizmadan yig'adi), `people.js` odamlar, `nature.js` o'simliklar, `trips.js` sayohatlar, `data.js` narxlar, `net.js` onlayn qism. `tools/` tayyor fayllarni (`assets/`) qayta yig'ish uchun.

## Manbalar
Odamlar: MakeHuman (CC0). Teksturalar, osmon, jihozlar: Poly Haven (CC0). three.js (MIT). Shrift: Rubik (SIL OFL 1.1).

## 1.3.1
- Avtosalonda 23 ta mashina, 20 tasi rasm asosida qurilgan (`src/avto.js`). O'yindagi nomlari o'ylab topilgan, belgilar yo'q.
- Modellarni qayta yasash: `python3 tools/mashina/kop.py <rasmlar papkasi> [id...]`, o'lchovlar `tools/mashina/mashinalar.json` da. Asl rasmlar omborga qo'yilmagan.
- Ro'yxat suratlari: `tools/mashina/surat.cjs`.
- Hamma mashinaga kichik rasm, faqat o'yinchining o'z mashinasiga katta rasm yuklanadi.

## 1.3.0

- Amu mashinasi butunlay yangi: chizmadan yasalgan kuzov, shaffof oyna, salon, aylanadigan va buriladigan g'ildirak, tormoz va tungi chiroqlar. Boshqa mashinalar shu usulda birma-bir yangilanadi.

## 1.2.2

- Do‘konlar (29 ta, `SHOPS` ro‘yxati `src/data.js` da): har birining bitta egasi bor, egasini server belgilaydi (`dok` jadvali). Ro‘yxatdagi tartibni o‘zgartirmang.
- Promokodlar: asoschi yaratadi (Kabinet, Shahar boshqaruvi, Promokodlar), 1 martalik yoki ko‘p martalik; har hisob bir kodni bir marta ishlatadi.
- Katta xarita `src/xarita.js` da: surish, ikki barmoq bilan kattalashtirish, joyni bosib tanlash.
