# Chorraha

Xayoliy Navroʻzobod shahrida kechadigan original 3D taksi oʻyini. Internetsiz ishlaydi.
Shahar, mashinalar, nomlar, naqshlar va tovushlar shu loyiha uchun kod bilan yaratilgan.

- 34 ta joy, svetoforlar, 40 ta mashina, piyodalar, kun va tun
- 5 turdagi yoʻlovchi: har biri vaqt va yumshoq haydashga turlicha talabchan
- 5 ta mashina, rang, yaxshilash, taʼmirlash, yoqilgʻi, jarima va unvonlar
- Boshqaruv: tugmalar, rul yoki klaviatura

## Kompyuterda sinash

    npm install
    npm start        # http://localhost:8080
    npm test         # avtopilot 4 ta safarni bajaradi (Playwright kerak)

## iPhone'ga oʻrnatish (Mac va Xcode kerak)

    npm install
    npm run ios:sync
    npm run ios:open

Xcode'da: App → Signing & Capabilities → Team'ni tanlang, iPhone'ni ulang, ▶ bosing.
Bepul Apple ID bilan ilova 7 kun ishlaydi. App Store va TestFlight uchun Apple Developer
aʼzoligi kerak: Product → Archive → Distribute App.

## Tuzilishi

| Fayl | Vazifasi |
|---|---|
| `www/js/data.js` | joylar, mashinalar, narxlar, yoʻlovchilar |
| `www/js/world.js` | shahar, yoʻl grafi, svetofor, yorugʻlik |
| `www/js/cars.js`, `traffic.js` | mashina modellari, transport va piyodalar |
| `www/js/main.js` | haydash fizikasi, buyurtmalar, interfeys |
| `www/js/audio.js` | sintez qilingan tovush va radio |
| `ios/` | Xcode loyihasi (Capacitor) |
