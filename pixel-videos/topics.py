"""I BOB mavzulari bo'yicha ssenariylar (manba: "Antenatal parvarish. O'quv-amaliy qo'llanma")."""
from engine import (Intro, Talk, Definition, ListScene, Timeline, Negele, Gauge,
                    Danger, Ambulance, Outro)

CH = "I BOB · ANTENATAL PARVARISH"


def t11():
    n, ti = "1.1", "Homilador ayol bilan hurmatga asoslangan muloqot"
    return [
        Intro(CH, n, ti),
        Talk(n, ti, [
            ("n", "Assalomu alaykum, Madina! Men hamshira Nodiraman. O‘zingizni qanday his qilyapsiz?"),
            ("o", "Biroz xavotirdaman... Bu mening birinchi homiladorligim."),
            ("n", "Xavotir tabiiy. Sizni nima tashvishlantiryapti? Shoshilmasdan aytib bering."),
        ]),
        Definition(n, ti, "Ishonch — sifat asosi",
                   "Ayol o‘zini hurmat qilingan va xavfsiz his qilsa, kuzatuvga o‘z vaqtida keladi, "
                   "shikoyatlarini yashirmaydi va tavsiyalarga amal qiladi.", "heart"),
        ListScene(n, ti, "Hurmatli muloqot tamoyillari", [
            ("lock", "Maxfiylik", "alohida xona, eshik yopiq; ma’lumot ayolning roziligisiz berilmaydi"),
            ("check", "Axborotlangan rozilik", "nima, nima uchun va qanday natija kutilishi tushuntiriladi; ayol rad etishi mumkin"),
            ("chat", "Tushunarli til", "murakkab atamalar o‘rniga oddiy so‘zlar"),
            ("shield", "Hukm qilmaslik", "yosh, oilaviy va ijtimoiy holat yoki oldingi homiladorliklar uchun ayblanmaydi"),
            ("people", "Oila ishtiroki", "ayol xohlasa, yaqini qo‘shiladi; zo‘ravonlikdan gumon bo‘lsa — yakka suhbat"),
        ], "heart"),
        ListScene(n, ti, "Muloqot texnikasi: 6 qadam", [
            ("n1", "", "Salomlashing, o‘zingizni tanishtiring, ayolni ismi bilan chaqiring."),
            ("n2", "", "Ochiq savollar bering: “Sizni nima tashvishlantiryapti?”"),
            ("n3", "", "Faol tinglang: ko‘z bilan aloqa, bosh irg‘ash, gapni bo‘lmaslik."),
            ("n4", "", "Aytganini qisqacha takrorlab, to‘g‘ri tushunganingizni tekshiring."),
            ("n5", "", "Muhim tavsiyani “qaytarib aytib bering” usuli bilan mustahkamlang."),
            ("n6", "", "Savollar uchun vaqt qoldiring: “Yana nimani bilmoqchisiz?”"),
        ], "chat"),
        Talk(n, ti, [
            ("n", "Uyda qanday belgilar bo‘lsa darhol kelishingizni o‘zingiz aytib bera olasizmi?"),
            ("o", "Qon ketsa, qattiq bosh og‘risa yoki bola qimirlamay qolsa — darhol kelaman."),
            ("n", "Juda to‘g‘ri! Yana nimani bilmoqchisiz?"),
        ]),
        Outro(n, ti, "Hurmat + maxfiylik + tushunarli til = ishonch.\n\n"
                     "Amaliy topshiriq: juftlikda rol o‘ynang — biri xavotirli ilk bor homilador ayol, "
                     "ikkinchisi xodim. So‘ng 6 qadam bo‘yicha o‘zaro baho bering.",
              "1.2. Antenatal parvarish tushunchasi, maqsadi va vazifalari"),
    ]


def t12():
    n, ti = "1.2", "Antenatal parvarish tushunchasi, maqsadi va vazifalari"
    return [
        Intro(CH, n, ti),
        Definition(n, ti, "Antenatal parvarish",
                   "Homiladorlik davrida malakali tibbiyot xodimi tomonidan ona va homila salomatligini "
                   "muntazam kuzatish, asoratlarni erta aniqlash, profilaktika, maslahat berish va "
                   "tug‘ruqqa tayyorlash bo‘yicha rejalashtirilgan xizmatlar majmuasi.", "steth"),
        Definition(n, ti, "Maqsadi",
                   "Homiladorlik, tug‘ruq va tug‘ruqdan keyingi davr xavfsiz o‘tishini ta’minlash, ona va "
                   "chaqaloq kasallanishi va o‘limini kamaytirish, ayolga ijobiy homiladorlik tajribasini berish.",
                   "target", "lgreen"),
        ListScene(n, ti, "Asosiy vazifalar", [
            ("calendar", "", "Homiladorlikni erta aniqlash va kuzatuvga olish"),
            ("steth", "", "Ona va homila holatini muntazam baholash"),
            ("warning", "", "Xavf omillari va asoratlarni erta aniqlash"),
            ("syringe", "", "Profilaktika: mikronutriyentlar, emlash, infeksiyalar skriningi"),
            ("apple", "", "Sog‘lom turmush tarzi va xavf belgilari bo‘yicha maslahat"),
            ("bag", "", "Tug‘ruqqa, tug‘ruqdan keyingi davrga va emizishga tayyorlash"),
            ("hospital", "", "Zarur hollarda yuqori darajadagi muassasaga o‘z vaqtida yo‘naltirish"),
        ], "list"),
        Outro(n, ti, "Antenatal parvarish — bir martalik ko‘rik emas, balki ona va homila xavfsizligi "
                     "uchun rejali, muntazam xizmatlar majmuasi.",
              "1.3. Antenatal kuzatuv tamoyillari va kontaktlar modeli"),
    ]


def t13():
    n, ti = "1.3", "Antenatal kuzatuv tamoyillari va kontaktlar modeli"
    stops = [(12, "≤12 hft"), (20, "20 hft"), (26, "26 hft"), (30, "30 hft"),
             (34, "34 hft"), (36, "36 hft"), (38, "38 hft"), (40, "40 hft")]
    return [
        Intro(CH, n, ti),
        ListScene(n, ti, "Asosiy tamoyillar", [
            ("clock", "Erta qamrov", "kuzatuvga imkon qadar 12 haftagacha olish"),
            ("calendar", "Muntazamlik", "tavsiya etilgan kontaktlarni o‘tkazib yubormaslik"),
            ("warning", "Xavfga asoslanish", "xavf omili bor ayolga ko‘proq e’tibor va qo‘shimcha kontakt"),
            ("flask", "Dalillarga asoslanish", "faqat samaradorligi isbotlangan tekshiruv va muolajalar"),
            ("heart", "Ayolga yo‘naltirilganlik", "ehtiyoj, qadriyat va tanlovi inobatga olinadi"),
            ("people", "Uzluksizlik", "homiladorlik, tug‘ruq va tug‘ruqdan keyingi parvarish bog‘langan"),
        ], "star"),
        Timeline(n, ti, stops,
                 "41 haftada — qo‘shimcha kontakt. Murakkab holatlarda kontaktlar soni shifokor qaroriga ko‘ra ko‘payadi."),
        Outro(n, ti, "JSST modeli (2016): kamida 8 ta kontakt — 12 haftagacha, so‘ng 20, 26, 30, 34, 36, 38 va 40 hafta.\n\n"
                     "Har kontaktda: tekshiruvlar, maslahat va navbatdagi tashrif sanasi aniq belgilanadi.",
              "1.4. Birinchi qabul va homiladorlikni kuzatuvga olish"),
    ]


def t14():
    n, ti = "1.4", "Birinchi qabul va homiladorlikni kuzatuvga olish"
    return [
        Intro(CH, n, ti, "Eng keng qamrovli kontakt"),
        ListScene(n, ti, "Birinchi qabul qadamlari", [
            ("n1", "Tasdiqlash", "shikoyat, ko‘rik, zarur bo‘lsa test yoki UTT"),
            ("n2", "Muddatni aniqlash", "OHK bo‘yicha, Negele qoidasi"),
            ("n3", "Ro‘yxatga olish", "shaxsiy ma’lumot, telefon, manzil, yaqin kishi aloqasi"),
            ("n4", "Anamnez", "va xavf omillarini baholash"),
            ("n5", "Umumiy ko‘rik", "bo‘y, vazn, TMI, AB, puls, harorat, yurak-o‘pka, qalqonsimon bez, shishlar"),
            ("n6", "Laboratoriya", "amaldagi protokolga muvofiq"),
            ("n7", "Reja", "keyingi kontakt, tekshiruvlar, profilaktika, maslahat"),
        ], "clipboard"),
        Negele(n, ti),
        ListScene(n, ti, "Laboratoriya tekshiruvlari", [
            ("drop", "", "Qon guruhi va rezus-omil"),
            ("tube", "", "Gemoglobin"),
            ("flask", "", "Umumiy siydik tahlili (oqsil) va bakteriuriya skriningi"),
            ("tube", "", "Qondagi shakar"),
            ("shield", "", "OIV, sifilis, gepatit B (va C) skriningi"),
        ], "flask"),
        Outro(n, ti, "Ayolga natijalar aytiladi va tushuntiriladi. Ijobiy skrining natijasi maxfiylik saqlangan "
                     "holda, tegishli maslahat va yo‘naltirish bilan beriladi.",
              "1.5. Anamnez yig‘ish va xavf omillarini aniqlash"),
    ]


def t15():
    n, ti = "1.5", "Anamnez yig‘ish va xavf omillarini aniqlash"
    return [
        Intro(CH, n, ti),
        ListScene(n, ti, "Anamnez tarkibi", [
            ("people", "Umumiy", "yosh, kasb, sharoit, odatlar, allergiya, dorilar"),
            ("steth", "O‘tgan kasalliklar", "gipertoniya, diabet, buyrak, yurak, jigar, qalqonsimon bez, astma, tutqanoq, operatsiyalar"),
            ("calendar", "Akusherlik", "homiladorliklar soni, kesar kesish, tushishlar, o‘lik tug‘ilish, oldingi asoratlar"),
            ("baby", "Joriy homiladorlik", "shikoyatlar, qon ketish, og‘riq, qusish, homila harakati"),
            ("house", "Oilaviy", "gipertoniya, diabet, qon ivishi, ko‘p homilalik, irsiy kasalliklar"),
            ("mind", "Ijtimoiy", "ovqatlanish, qo‘llab-quvvatlash, ruhiy holat, zo‘ravonlik xavfi"),
        ], "clipboard"),
        ListScene(n, ti, "Asosiy xavf omillari", [
            ("warning", "Yosh", "18 dan kichik yoki 35 va undan katta"),
            ("scale", "Vazn", "semizlik (TMI ≥ 30) yoki jiddiy kam vazn"),
            ("doc", "Oldingi", "preeklampsiya, o‘lik tug‘ilish, muddatidan oldin tug‘ruq, kesar kesish"),
            ("heart", "Surunkali", "gipertoniya, diabet, buyrak, yurak, anemiya, trombofiliya"),
            ("people", "Ko‘p homilalik", "yoki tug‘ruqlar oralig‘i 18 oydan kam"),
            ("noentry", "Odatlar", "chekish, alkogol, giyohvandlik, oilaviy zo‘ravonlik"),
            ("house", "Ijtimoiy", "kam ta’minlanganlik, tibbiy xizmatdan uzoqlik"),
        ], "warning"),
        Definition(n, ti, "Har kontaktda qayta baholang!",
                   "Xavf omillari bir marta emas, har kontaktda qayta baholanadi — yangi xavflar paydo bo‘lishi mumkin. "
                   "Xavf aniqlansa, ayol yuqori xavfli guruhga kiritiladi va kuzatuv rejasi o‘zgartiriladi.",
                   "clock", "orange"),
        Outro(n, ti, "To‘liq anamnez — xavfni erta aniqlashning kaliti. Xavf omillari har kontaktda qayta ko‘riladi.",
              "1.6. Ona va homila holatini baholash"),
    ]


def t16():
    n, ti = "1.6", "Ona va homila holatini baholash"
    return [
        Intro(CH, n, ti),
        Gauge(n, ti, "bp",
              "Arterial bosim o‘tirgan holda, tinch vaziyatda, mos manjetda o‘lchanadi. "
              "AB ≥ 140/90 mm sim. ust. — yuqori: takroran o‘lchash va keyingi baholash talab etiladi."),
        ListScene(n, ti, "Ona holati — har kontaktda", [
            ("scale", "Vazn", "va uning o‘sishi (TMI ga qarab me’yor farqlanadi)"),
            ("drop", "Anemiya", "rangparlik, holsizlik; gemoglobin tekshiruvi"),
            ("leg", "Shishlar", "yuz, qo‘l va oyoqlarda keskin yoki tez shishish"),
            ("flask", "Siydikda oqsil", "AB oshgan yoki belgilar bo‘lsa albatta"),
            ("eye", "Shikoyatlar", "bosh og‘rig‘i, ko‘z oldi xiralashishi, qorin og‘rig‘i, ruhiy holat"),
        ], "steth"),
        Gauge(n, ti, "ecg",
              "Homila yurak urishi: me’yor taxminan 110–160 marta/daqiqa. "
              "Homila harakatini ayol odatda 18–20 haftalarda sezadi; harakat kamaysa — darhol xabar beradi."),
        ListScene(n, ti, "Homila holatini baholash", [
            ("walk", "Harakat", "kamaysa darhol xabar berish kerak"),
            ("heart", "Yurak urishi", "110–160 marta/daqiqa"),
            ("tape", "SFB", "~20 haftadan; hafta soniga mos bo‘lishi kerak. Past bo‘lsa — o‘sish cheklanishiga shubha"),
            ("baby", "UTT", "18–22 haftada tafsiliy tekshiruv; indikatsiya bo‘lsa — qo‘shimcha"),
        ], "baby"),
        Outro(n, ti, "Har kontaktda: AB, vazn, shishlar, shikoyatlar — onada; harakat, yurak urishi, SFB — homilada.",
              "1.7. Antenatal maslahat va profilaktika"),
    ]


def t17():
    n, ti = "1.7", "Antenatal maslahat va profilaktika"
    return [
        Intro(CH, n, ti),
        ListScene(n, ti, "Profilaktika (protokolga muvofiq)", [
            ("pill", "Temir + foliy", "kuniga 30–60 mg elementar temir va 400 mkg foliy kislotasi (JSST)"),
            ("pill", "Kalsiy", "iste’moli past hududlarda, shifokor tavsiyasi bilan"),
            ("syringe", "Emlash", "difteriya-qoqshol holati tekshiriladi; mavsumiy gripp emlash"),
            ("shield", "Skrining", "sifilis, OIV, gepatit B, bakteriuriya — va davolash"),
            ("salt", "Yod", "yetishmovchilik hududlarida yodlangan tuz"),
        ], "shield"),
        ListScene(n, ti, "Maslahat mavzulari", [
            ("apple", "Ovqatlanish", "xilma-xil, oqsil, sabzavot va mevaga boy; xom go‘sht va xom sutdan saqlanish"),
            ("noentry", "Zararli odatlar", "chekish, alkogol, giyohvand moddalardan voz kechish"),
            ("pill", "Dorilar", "shifokor bilan kelishmasdan dori ichmaslik"),
            ("walk", "Faollik", "mo‘tadil yurish, yengil mashq, yetarli uyqu"),
            ("mind", "Ruhiy salomatlik", "xavotir va tushkunlikka e’tibor"),
            ("bag", "Tug‘ruqqa tayyorgarlik", "joy, transport, hujjatlar, yaqin kishi"),
            ("breast", "Emizish", "6 oy faqat ko‘krak suti; kontratseptsiya haqida axborot"),
        ], "chat"),
        Outro(n, ti, "Profilaktika + to‘g‘ri maslahat = asoratlarning oldini olish. "
                     "Har bir tavsiyani ayolga “qaytarib aytib bering” usulida mustahkamlang.",
              "1.8. Xavf belgilarini aniqlash va yo‘naltirish"),
    ]


def t18():
    n, ti = "1.8", "Xavf belgilarini aniqlash va yo‘naltirish"
    return [
        Intro(CH, n, ti),
        Danger(n, ti, [
            ("drop", "Qin orqali qon ketish"),
            ("drop", "Suyuqlik oqishi (pardalar yorilishi)"),
            ("eye", "Kuchli bosh og‘rig‘i, ko‘z oldi xiralashishi"),
            ("bolt", "Tutqanoq yoki hushdan ketish"),
            ("people", "Yuz va qo‘llarning keskin shishishi"),
            ("pain", "Kuchli qorin og‘rig‘i, qisqarishlar"),
            ("baby", "Homila harakati kamayishi"),
            ("thermo", "Yuqori harorat, titroq"),
            ("lungs", "Nafas qisishi, ko‘krak og‘rig‘i"),
            ("vomit", "To‘xtovsiz qusish, siydik muammosi"),
            ("leg", "Bir oyoqning og‘riqli shishishi"),
        ]),
        Ambulance(n, ti, [
            "Baholash: AB, puls, nafas, harorat, ong, homila yurak urishi",
            "Birinchi yordam va barqarorlashtirish (protokol bo‘yicha)",
            "Qabul qiluvchi muassasani oldindan telefon orqali xabardor qilish",
            "Xavfsiz transport va tibbiyot xodimi hamrohligi",
            "Yo‘naltirish hujjati: ahvol, tekshiruv, dorilar, vaqt",
            "Qaytarma aloqa: ayol patronaj va kuzatuvga qaytariladi",
        ]),
        Definition(n, ti, "Vaqt yo‘qotilmaydi!",
                   "Hayot uchun xavfli holatlarda (kuchli qon ketish, eklampsiya) yordam ko‘rsatish va "
                   "yo‘naltirish bir vaqtda olib boriladi.", "clock", "brightred"),
        Outro(n, ti, "Har bir homilador ayol xavf belgilarini bilishi va ular paydo bo‘lsa kutmasdan murojaat qilishi shart.",
              "1.9. Kuratorlik, muvofiqlashtirish va hujjatlashtirish"),
    ]


def t19():
    n, ti = "1.9", "Kuratorlik, muvofiqlashtirish va hujjatlashtirish"
    return [
        Intro(CH, n, ti),
        Definition(n, ti, "Kuratorlik",
                   "Kuzatuvdagi har bir homilador ayol uchun mas’ul xodim tayinlanadi. U kontaktlarni, "
                   "tekshiruvlarni, yo‘naltirishni va qaytarma aloqani nazorat qiladi.", "people", "cyan"),
        ListScene(n, ti, "Mas’ul xodim vazifalari", [
            ("list", "", "Ayollar ro‘yxatini yuritish, keyingi kontakt sanasini kuzatish"),
            ("phone", "", "Kelmagan ayolni telefon yoki patronaj orqali topish"),
            ("warning", "", "Yuqori xavfli ayollarni alohida ro‘yxatda ushlash"),
            ("people", "", "Oila shifokori, akusher-ginekolog, hamshira, laborant bilan axborot almashish"),
        ], "clipboard"),
        ListScene(n, ti, "Har kontaktda yoziladi", [
            ("calendar", "", "Sana va homiladorlik muddati, shikoyatlar"),
            ("steth", "", "AB, vazn, SFB, homila yurak urishi"),
            ("tube", "", "Laboratoriya natijalari, xavf omillari"),
            ("pill", "", "Berilgan maslahat va dorilar"),
            ("hospital", "", "Yo‘naltirish va keyingi kontakt sanasi"),
            ("doc", "", "Ayol qo‘lidagi almashinuv / individual karta ham to‘ldiriladi"),
        ], "pen"),
        Gauge(n, ti, "case",
              "VAZIYATLI MASALA. 28 yoshli ayol, 30 hafta: bosh og‘rig‘i, ko‘z oldi miltillashi, AB 150/100. "
              "Siz nima qilasiz? Baholash, takroriy AB, siydikda oqsil, xavf belgisi sifatida shoshilinch yo‘naltirish (2.1 bo‘lim)."),
        Outro(n, ti, "Yozuvlar aniq, o‘qiladigan, o‘z vaqtida va maxfiylikka rioya qilib yuritiladi — "
                     "shunda ayol qaysi muassasaga bormasin, ma’lumot yo‘qolmaydi.\n\nI bob yakunlandi!",
              "II bob. Yuqori xavfli homiladorlikda aralashuvlar"),
    ]


TOPICS = {"1.1": t11, "1.2": t12, "1.3": t13, "1.4": t14, "1.5": t15,
          "1.6": t16, "1.7": t17, "1.8": t18, "1.9": t19}


from topics2 import TOPICS2  # noqa: E402
TOPICS.update(TOPICS2)

from topics3 import TOPICS3  # noqa: E402
TOPICS.update(TOPICS3)
