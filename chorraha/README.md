# Chorraha

Xayoliy Navroʻzobod shahrida kechadigan original 3D taksi oʻyini. Internetsiz ishlaydi.
Shahar, mashinalar, nomlar, naqshlar va tovushlar shu loyiha uchun kod bilan yaratilgan.

- Haydash va piyoda yurish: eshikni ochib tushish/oʻtirish, odamlar bilan suhbat, salon koʻrinishi
- Boshqaruv: `< >` tugmalar, rul, giroskop yoki klaviatura; fara, burilish chirogʻi, signal, tebranish
- Yomgʻir, qor, tuman, kun va tun; sirpanchiq yoʻl, avtobuslar, yoʻl taʼmiri, tirbandlik, Eski shahar
- YPX: kamera va patrul, inspektor bilan suhbat, jarimani muddatida toʻlash chegirmasi
- Benzin, propan, metan, zaryad; jihoz doʻkoni, ustaxona, moyka
- 14 turdagi biznes (har turdan bitta doʻkon, daraja cheklanmagan), 5 xil mol bilan savdo
- Kunlik vazifalar, maxsus buyurtmalar, 4 doimiy mijoz hikoyasi, yutuqlar, unvonlar, doʻst kodi bilan bellashuv

## Kompyuterda sinash

    npm install
    npm start        # http://localhost:8080
    npm test         # avtopilot, tizimlar va tasodifiy bosish sinovi (Playwright kerak)

## iPhone'ga oʻrnatish (Mac va Xcode kerak)

    npm install
    npm run ios:sync
    npm run ios:open

Xcode'da: App → Signing & Capabilities → Team'ni tanlang, iPhone'ni ulang, ▶ bosing.
Bepul Apple ID bilan ilova 7 kun ishlaydi. App Store va TestFlight uchun Apple Developer
aʼzoligi kerak: Product → Archive → Distribute App.

### TestFlight (GitHub orqali, Mac'siz)

App Store Connect'da `uz.chorraha.game` ilovasini oching, API kalit yarating (App Manager roli) va
repozitoriy sirlariga qoʻshing: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (fayl matni), `APPLE_TEAM_ID`.
Keyin Actions → «Chorraha TestFlight» → Run workflow (ish jarayoni asosiy branchda boʻlishi kerak).

## Tuzilishi

| Fayl | Vazifasi |
|---|---|
| `www/js/data.js` | joylar, mashinalar, narxlar, yoʻlovchilar |
| `www/js/world.js` | shahar, yoʻl grafi, svetofor, yorugʻlik |
| `www/js/human.js` | odamlar va yurish animatsiyasi |
| `www/js/cars.js`, `traffic.js`, `police.js` | mashinalar, transport oqimi, YPX |
| `www/js/state.js`, `panels.js` | saqlov, iqtisod, vazifalar; oynalar va suhbat |
| `www/js/main.js` | haydash, piyoda yurish, buyurtmalar, kamera |
| `www/js/fx.js`, `audio.js` | ob-havo, zarrachalar; tovush va musiqa |
| `scripts/music.py` | musiqani yaratuvchi kod |
| `ios/` | Xcode loyihasi (Capacitor) |
