# ANTINOVA

Bitta ilova: administrator ham, talaba ham bitta oynadan kiradi.

- `index.html`, `site/`: ochiq tanishtiruv sahifasi. `kirish.html`, `login.js`: kirish, birinchi sozlash. `admin/`: boshqaruv paneli. `student/`: talaba tomoni.
- `shared/`: umumiy baza va hisob-kitob. `vendor/`: tashqi kutubxonalar (internetsiz ishlashi uchun).
- `native/`: Android va iOS loyihalari (Capacitor 8.4.3).

## Ishga tushirish
Veb: `cd antinova && python3 -m http.server 8000`, keyin `http://localhost:8000`.

Android (Android SDK 36 va Java 21 kerak): `cd antinova/native && npm ci && npm run android`.
APK: `android/app/build/outputs/apk/debug/app-debug.apk`.

iOS (Mac va Xcode kerak): `npm ci && npm run sync && npx cap open ios`. Telefonga o‘rnatish va App Store uchun Apple Developer hisobi kerak.

## Hozirgi cheklovlar
- Baza qurilmaning o‘zida (`localStorage`, fayllar `IndexedDB`da). **Qurilmalar orasida ma’lumot almashilmaydi**: buning uchun server kerak.
- Shu sababli login, rol va 90% tekshiruvi haqiqiy himoya emas. Ularni server bajarishi shart.
- `vendor/xlsx.mini.min.js` (SheetJS 0.18.5) da ma’lum zaifliklar bor. Ommaviy chiqarishdan oldin yangilansin.
