# Antenatal parvarish: piksel-art videolar

"Antenatal parvarish. O‘quv-amaliy qo‘llanma" kitobining har bir mavzusi uchun piksel-art o‘quv videolari.

## Texnik ko‘rsatkichlar
- Ichki tuval **360×640 piksel**. ffmpeg uni nearest-neighbor usulida **1080×1920** ga (×3) kattalashtiradi. Har bir piksel ekranda 3×3 bo‘ladi: juda mayda, tiniq va xiralashmaydi.
- Format: 9:16 (Reels / Shorts / TikTok), 24 fps, H.264 + AAC.
- Grafikaning hammasi kod bilan chiziladi (anti-aliasingsiz). Palitra cheklangan, gradientlar Bayer-dither bilan qilingan.
- Fon musiqasi: kod bilan sintez qilingan yumshoq 8-bit arpedjio.

## Tayyor videolar (I bob)
| Mavzu | Fayl |
|---|---|
| 1.1 Hurmatga asoslangan muloqot | `out/mavzu_1_1.mp4` |
| 1.2 Tushuncha, maqsad, vazifalar | `out/mavzu_1_2.mp4` |
| 1.3 Tamoyillar va kontaktlar modeli | `out/mavzu_1_3.mp4` |
| 1.4 Birinchi qabul | `out/mavzu_1_4.mp4` |
| 1.5 Anamnez va xavf omillari | `out/mavzu_1_5.mp4` |
| 1.6 Ona va homila holatini baholash | `out/mavzu_1_6.mp4` |
| 1.7 Maslahat va profilaktika | `out/mavzu_1_7.mp4` |
| 1.8 Xavf belgilari va yo‘naltirish | `out/mavzu_1_8.mp4` |
| 1.9 Kuratorlik va hujjatlashtirish | `out/mavzu_1_9.mp4` |

II–V boblar kitobga matni qo‘shilgach tayyorlanadi.

## Qayta render qilish
```bash
cd pixel-videos
python3 make.py all            # hammasi
python3 make.py 1.3            # bitta mavzu
python3 make.py --stills 1.3   # tekshirish uchun PNG kadrlar
```
Kerak bo‘ladi: Python 3, Pillow, NumPy, ffmpeg.

- `engine.py`: dvigatel (personajlar, ikonalar, sahna turlari, render).
- `topics.py`: har bir mavzu ssenariysi (matnlar kitobdan olingan).

> Dozalar, muddatlar va hujjat shakllari O‘zbekiston Respublikasi SSV ning amaldagi klinik protokollari bilan solishtirilishi kerak (kitobdagi eslatmaga ko‘ra).

## Ovozlashtirish (NeuronAI)
Ovozli versiyalar: `out/mavzu_1_X_ovozli.mp4`.

- Ovozlar NeuronAI stock ovozlari: diktor **Akmal**, hamshira Nodira **Nigora**, Madina **Madina**.
- `voice.py --script`: har bir sahnadan diktor matnini yig‘adi (qisqartmalar ochiladi: AB → arterial bosim, UTT → ultratovush tekshiruvi va h.k.) va `voice/script_X.json` ga yozadi.
- Har bir mavzu bitta `text_to_dialogue` so‘rovi bilan ovozlashtirilgan (`voice/d_X.opus`).
- `align.py`: yozuvni qatorlarga ajratadi (raqamli jimliklar + belgilar soniga ko‘ra DP) → `voice/lines_X.json`.
- `voice.py X audio lines`: sahna vaqtlarini ovozga moslaydi (ro‘yxat bandlari, Negele kalendarlari, tez yordam qadamlari aynan aytilayotgan paytda chiqadi), musiqani pasaytirib ovoz bilan aralashtiradi.

```bash
python3 voice.py 1.3 voice/d_1.3.opus voice/lines_1.3.json
```
