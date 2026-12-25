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

## Tayyor videolar (II bob: yuqori xavfli homiladorlik)
| Mavzu | Fayl |
|---|---|
| 2.1 Preeklampsiya va gipertenziya | `out/mavzu_2_1.mp4` |
| 2.2 Gestatsion qandli diabet | `out/mavzu_2_2.mp4` |
| 2.3 Homila o‘sishining cheklanishi | `out/mavzu_2_3.mp4` |
| 2.4 Venoz tromboembolik asoratlar | `out/mavzu_2_4.mp4` |
| 2.5 Akusherlik qon ketishlari | `out/mavzu_2_5.mp4` |
| 2.6 Muddatidan oldin tug‘ruq xavfi | `out/mavzu_2_6.mp4` |

> Kitobda II bob matni hali yo‘q edi. Shuning uchun ssenariylar (`topics2.py`) JSST tavsiyalari va umumiy xalqaro amaliyot asosida yozildi. Bu matnlarni mutaxassis va SSV protokollari bilan albatta tekshiring.
> Yangi sahna turlari: `Values` (ko‘rsatkichlar paneli: AB chegaralari, glyukoza testi, qon yo‘qotish) va `Growth` (homila o‘sish grafigi, persentil chiziqlari bilan).

## Tayyor videolar (III bob: xizmatni tashkil etish)
| Mavzu | Fayl |
|---|---|
| 3.1 Muassasada xizmatni tashkil etish | `out/mavzu_3_1.mp4` |
| 3.2 Patronaj va uyga tashriflar | `out/mavzu_3_2.mp4` |
| 3.3 Hamkorlik va yo‘naltirish | `out/mavzu_3_3.mp4` |
| 3.4 Laboratoriya, dori va jihozlar | `out/mavzu_3_4.mp4` |

> III bob matni ham kitobda yo‘q edi, ssenariylar `topics3.py` da. Muassasa darajalari, patronaj tartibi va dori ro‘yxati SSV buyruqlari bilan tekshirilishi kerak.
> Yangi sahna turlari: `Route` (yo‘l xaritasi), `Visit` (uyga tashrif), `Stock` (dori ombori).

IV–V boblar hali tayyorlanmagan.

## Qayta render qilish
```bash
cd pixel-videos
python3 make.py all            # hammasi
python3 make.py 1.3            # bitta mavzu
python3 make.py --stills 1.3   # tekshirish uchun PNG kadrlar
```
Kerak bo‘ladi: Python 3, Pillow, NumPy, ffmpeg.

- `engine.py`: dvigatel (personajlar, ikonalar, sahna turlari, render).
- `topics.py`: I bob ssenariylari (matnlar kitobdan olingan); `topics2.py`: II bob; `topics3.py`: III bob.

> Dozalar, muddatlar va hujjat shakllari O‘zbekiston Respublikasi SSV ning amaldagi klinik protokollari bilan solishtirilishi kerak (kitobdagi eslatmaga ko‘ra).

## Ovozlashtirish (NeuronAI)
Ovozli versiyalar: `out/mavzu_1_X_ovozli.mp4`, `out/mavzu_2_X_ovozli.mp4`, `out/mavzu_3_X_ovozli.mp4`.

- Ovozlar NeuronAI stock ovozlari: diktor **Akmal**, hamshira Nodira **Nigora**, Madina **Madina**.
- `voice.py --script`: har bir sahnadan diktor matnini yig‘adi (qisqartmalar ochiladi: AB → arterial bosim, UTT → ultratovush tekshiruvi va h.k.) va `voice/script_X.json` ga yozadi.
- Har bir mavzu bitta `text_to_dialogue` so‘rovi bilan ovozlashtirilgan (`voice/d_X.opus`).
- `align.py`: yozuvni qatorlarga ajratadi (qatorlar orasidagi ~0,21 s jimlik + belgilar soniga ko‘ra DP; WAV fayl kerak) → `voice/lines_X.json`.
- `voice.py X audio lines`: sahna vaqtlarini ovozga moslaydi (ro‘yxat bandlari, Negele kalendarlari, tez yordam qadamlari aynan aytilayotgan paytda chiqadi), musiqani pasaytirib ovoz bilan aralashtiradi.

```bash
python3 voice.py 1.3 voice/d_1.3.opus voice/lines_1.3.json
```
