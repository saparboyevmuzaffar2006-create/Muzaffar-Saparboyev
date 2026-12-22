# Urganch: Hayot (v1.1)

Kichik Urganch shahrida real hayot o'yini (3D, o'zbekcha). Ishlab pul topasiz, ovqatlanasiz, kiyim va mashina olasiz, yer olib uy qurasiz, do'kon ochib savdo qilasiz, sayohatga chiqasiz.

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
Android: `ANDROID_SDK=... KEYSTORE=... KEYPASS=... android/build.sh Urganch-1.1.apk` (Android 7+). Imzo kaliti va parolini omborga yuklamang.

## Tuzilishi
`src/main.js` o'yin mantiqi, `world.js` shahar, `house.js` quriladigan uy, `cars.js` mashinalar, `people.js` odamlar, `nature.js` o'simliklar, `trips.js` sayohatlar, `data.js` narxlar. `tools/` tayyor fayllarni (`assets/`) qayta yig'ish uchun.

## Manbalar
Odamlar: MakeHuman (CC0). Teksturalar, osmon, jihozlar: Poly Haven (CC0). three.js (MIT). Shrift: Rubik (SIL OFL 1.1).
