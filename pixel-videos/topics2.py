"""II BOB. Yuqori xavfli homiladorlikda aralashuvlar.

Kitobda II bob matni hali yo'q edi, shuning uchun mazmun JSST tavsiyalari va umumiy
xalqaro amaliyot asosida tayyorlandi. Dozalar va mezonlar O'zbekiston Respublikasi SSV
klinik protokollari bilan solishtirilishi shart.
"""
from engine import (Intro, Talk, Definition, ListScene, Gauge, Danger, Ambulance,
                    Outro, Values, Growth)

CH = "II BOB · YUQORI XAVFLI HOMILADORLIK"


def t21():
    n, ti = "2.1", "Preeklampsiya va homiladorlik bilan bog‘liq arterial gipertenziya"
    return [
        Intro(CH, n, ti),
        Values(n, ti, "Tashxis mezonlari", [
            ("heart", "Gestatsion gipertenziya: 20 haftadan keyin, oqsilsiz", "≥140/90", "orange"),
            ("flask", "Preeklampsiya: 20 haftadan keyin AB oshishi + siydikda oqsil", "≥140/90", "orange"),
            ("warning", "Og‘ir preeklampsiya yoki og‘ir belgilar", "≥160/110", "brightred"),
            ("bolt", "Eklampsiya: preeklampsiya fonida tutqanoq", "TALVASA", "brightred"),
        ], ico="heart"),
        ListScene(n, ti, "Og‘ir preeklampsiya belgilari", [
            ("eye", "", "Kuchli bosh og‘rig‘i, ko‘z oldi xiralashishi yoki miltillashi"),
            ("pain", "", "To‘sh osti yoki o‘ng qovurg‘a ostida og‘riq"),
            ("drop", "", "Siydik kamayishi"),
            ("lungs", "", "Nafas qisishi (o‘pka shishi)"),
            ("tube", "", "Trombotsitlar kamayishi, jigar fermentlari oshishi"),
        ], "warning"),
        ListScene(n, ti, "Profilaktika", [
            ("pill", "Aspirin", "yuqori xavfli ayollarga past dozada, 12 haftadan (yaxshisi 16 haftagacha) boshlab"),
            ("pill", "Kalsiy", "iste’moli past hududlarda kuniga 1,5–2 g"),
            ("heart", "AB nazorati", "har kontaktda; xavfli ayolga ko‘proq kontakt"),
        ], "shield"),
        Ambulance(n, ti, [
            "AB ≥160/110: 15 daqiqa ichida bosimni tushiruvchi dori (protokol bo‘yicha)",
            "Og‘ir preeklampsiya yoki eklampsiyada — magniy sulfat",
            "Magniy sulfatda: tizza refleksi, nafas soni va siydik miqdorini kuzatish",
            "Ayolni chap yonboshiga yotqizish, havo yo‘lini ta’minlash",
            "Statsionarga shoshilinch yo‘naltirish, oldindan xabar berish",
            "Tug‘ruq muddati va usuli statsionarda hal qilinadi",
        ]),
        Outro(n, ti, "20 haftadan keyin AB 140/90 va undan yuqori — doim siydikda oqsilni tekshiring. "
                     "160/110 — shoshilinch holat: dori, magniy sulfat va yo‘naltirish.",
              "2.2. Gestatsion qandli diabet"),
    ]


def t22():
    n, ti = "2.2", "Gestatsion qandli diabet"
    return [
        Intro(CH, n, ti),
        Definition(n, ti, "Gestatsion qandli diabet",
                   "Homiladorlik davrida birinchi marta aniqlangan qon shakarining oshishi. "
                   "Ko‘pincha belgisiz kechadi, shuning uchun skrining muhim.", "drop", "cyan"),
        Talk(n, ti, [
            ("n", "Madina, 24–28 haftada qand yuklamasi testini topshirasiz: avval och qoringa, so‘ng glyukoza ichib, 1 va 2 soatdan keyin."),
            ("o", "Test oldidan nima qilishim kerak?"),
            ("n", "Kechasi 8–14 soat och qoling, odatdagidek ovqatlaning va test paytida yurmasdan o‘tiring."),
        ], belly=0.6),
        Values(n, ti, "75 g glyukoza testi (JSST)", [
            ("clock", "Och qoringa", "≥5,1", "orange"),
            ("clock", "1 soatdan keyin", "≥10,0", "orange"),
            ("clock", "2 soatdan keyin", "≥8,5", "orange"),
        ], note="mmol/l. Bitta ko‘rsatkich oshsa ham — gestatsion qandli diabet tashxisi qo‘yiladi.", ico="tube"),
        ListScene(n, ti, "Boshqaruv", [
            ("apple", "Ovqatlanish", "shirinlik va oq unni kamaytirish, oz-ozdan tez-tez ovqatlanish"),
            ("walk", "Faollik", "ovqatdan keyin 20–30 daqiqa yurish"),
            ("tube", "Nazorat", "qon shakarini kuniga bir necha marta o‘lchab, yozib borish"),
            ("syringe", "Dori", "me’yorga yetmasa — insulin, shifokor tayinlaydi"),
            ("baby", "Homila", "o‘sishini UTT bilan kuzatish (katta homila xavfi)"),
        ], "list"),
        Outro(n, ti, "Tug‘ruqdan keyin chaqaloqning qon shakari tekshiriladi. Onaga 6–12 haftadan keyin "
                     "glyukoza testi qayta o‘tkaziladi: unda kelajakda 2-tip diabet xavfi yuqori.",
              "2.3. Homila o‘sishining cheklanishi"),
    ]


def t23():
    n, ti = "2.3", "Homila o‘sishining cheklanishi"
    return [
        Intro(CH, n, ti),
        Definition(n, ti, "Homila o‘sishining cheklanishi",
                   "Homilaning taxminiy vazni yoki qorin aylanasi muddatga nisbatan 10-persentildan past bo‘lishi. "
                   "3-persentildan past bo‘lsa — og‘ir daraja.", "baby", "orange"),
        Growth(n, ti, "Ko‘k nuqta — homila. 28 haftadan keyin o‘sish sekinlashib, 10-persentil chizig‘idan pastga tushdi. "
                      "SFB muddatdan 3 sm dan ko‘p past bo‘lsa — UTT o‘tkaziladi."),
        ListScene(n, ti, "Xavf omillari", [
            ("noentry", "", "Chekish, alkogol"),
            ("heart", "", "Preeklampsiya, gipertoniya, buyrak kasalligi"),
            ("doc", "", "Oldingi kam vaznli chaqaloq yoki o‘lik tug‘ilish"),
            ("apple", "", "Kam ovqatlanish, kam vazn"),
            ("people", "", "Ko‘p homilalik, 40 yoshdan katta"),
            ("thermo", "", "Infeksiyalar"),
        ], "warning"),
        ListScene(n, ti, "Kuzatuv va boshqaruv", [
            ("tape", "SFB", "har kontaktda o‘lchash"),
            ("baby", "UTT", "fetometriya va kindik arteriyasi dopplerometriyasi"),
            ("walk", "Harakat", "ayolga homila harakatini kuzatishni o‘rgatish"),
            ("hospital", "Yo‘naltirish", "tug‘ruq vaqti va joyi statsionarda, doppler natijasiga ko‘ra"),
        ], "steth"),
        Outro(n, ti, "SFB har kontaktda o‘lchanadi. Muddatdan past bo‘lsa — UTT va dopplerometriya, "
                     "chekishni tashlash, AB nazorati va kuzatuvni kuchaytirish.",
              "2.4. Venoz tromboembolik asoratlar"),
    ]


def t24():
    n, ti = "2.4", "Venoz tromboembolik asoratlar"
    return [
        Intro(CH, n, ti),
        Definition(n, ti, "Nega xavfli?",
                   "Homiladorlikda qon ivishi kuchayadi: tromboz xavfi 4–5 barobar oshadi. Xavf tug‘ruqdan keyin, "
                   "ayniqsa kesar kesishdan so‘ng eng yuqori bo‘ladi.", "drop", "brightred"),
        ListScene(n, ti, "Xavf omillari", [
            ("doc", "", "Oldingi tromboz yoki trombofiliya"),
            ("scale", "", "Semizlik (TMI ≥ 30), 35 yoshdan katta"),
            ("hospital", "", "Kesar kesish, uzoq yotish, harakatsizlik"),
            ("leg", "", "Oyoq venalarining varikozi"),
            ("noentry", "", "Chekish, suvsizlanish (ko‘p qusish)"),
            ("heart", "", "Preeklampsiya, ko‘p homilalik"),
        ], "warning"),
        Danger(n, ti, [
            ("leg", "Bir oyoqning og‘riqli shishishi"),
            ("fire", "Oyoq terisining qizarishi, issiqligi"),
            ("lungs", "To‘satdan nafas qisishi"),
            ("heart", "Ko‘krak og‘rig‘i, tez yurak urishi"),
            ("drop", "Yo‘tal, qon tupurish"),
            ("bolt", "Hushdan ketish"),
        ], heading="Tromboz belgilari — shoshilinch!",
            say="Quyidagi tromboz belgilari bo‘lsa — shoshilinch yordam kerak!"),
        ListScene(n, ti, "Profilaktika", [
            ("clipboard", "Baholash", "birinchi qabulda, statsionarga yotqizishda va tug‘ruqdan keyin"),
            ("walk", "Harakat", "erta turish, ko‘p suyuqlik ichish"),
            ("leg", "Kompression paypoq", "ko‘rsatma bo‘lsa"),
            ("syringe", "Geparin", "yuqori xavfda past molekulyar geparin, shifokor tayinlaydi"),
        ], "shield"),
        Outro(n, ti, "Tromboz xavfi har bosqichda baholanadi. Oyoqning bir tomonlama og‘riqli shishi yoki "
                     "to‘satdan nafas qisishi — davolashni kechiktirmasdan shoshilinch yo‘naltirish.",
              "2.5. Akusherlik qon ketishlari"),
    ]


def t25():
    n, ti = "2.5", "Akusherlik qon ketishlari"
    return [
        Intro(CH, n, ti),
        ListScene(n, ti, "Homiladorlikda qon ketish sabablari", [
            ("calendar", "Erta muddat", "tushish xavfi, bachadondan tashqari homiladorlik"),
            ("drop", "Yo‘ldosh oldinda kelishi", "og‘riqsiz, qizil qon; qin orqali ko‘rik qilinmaydi!"),
            ("pain", "Yo‘ldosh ko‘chishi", "og‘riqli, bachadon taranglashgan, homila holati yomonlashadi"),
        ], "drop"),
        Values(n, ti, "Tug‘ruqdan keyingi qon ketish", [
            ("drop", "Tabiiy tug‘ruqdan keyin", "≥500 ml", "orange"),
            ("hospital", "Kesar kesishdan keyin", "≥1000 ml", "orange"),
            ("heart", "Shok indeksi (puls / sistolik AB)", "≥0,9", "brightred"),
        ], note="Qon yo‘qotish ko‘pincha kam baholanadi: ayolning ahvoli va ko‘rsatkichlariga qarang.", ico="drop"),
        ListScene(n, ti, "Sabablar: 4 T", [
            ("n1", "Tonus", "bachadon qisqarmasligi — eng ko‘p uchraydigan sabab"),
            ("n2", "To‘qima", "yo‘ldosh yoki parda qoldiqlari"),
            ("n3", "Travma", "yorilishlar, bachadon yorilishi"),
            ("n4", "Trombin", "qon ivishining buzilishi"),
        ], "list"),
        Ambulance(n, ti, [
            "Yordam chaqirish, vaqtni yozib borish",
            "Ikkita katta venoz kateter, infuziya, qon guruhi va moslik",
            "Bachadon massaji, oksitotsin, siydik pufagini bo‘shatish",
            "Traneksam kislota 1 g vena ichiga — birinchi 3 soat ichida",
            "Hayotiy ko‘rsatkichlar va qon yo‘qotishni kuzatish",
            "Statsionarga shoshilinch yo‘naltirish, oldindan xabar berish",
        ]),
        Outro(n, ti, "Profilaktika: tug‘ruqning uchinchi davrini faol olib borish — chaqaloq tug‘ilgandan keyin "
                     "darhol oksitotsin. Anemiyani homiladorlik davrida davolang.",
              "2.6. Muddatidan oldin tug‘ruq xavfi"),
    ]


def t26():
    n, ti = "2.6", "Muddatidan oldin tug‘ruq xavfi"
    return [
        Intro(CH, n, ti),
        Values(n, ti, "Muddatidan oldin: 37 haftagacha", [
            ("baby", "O‘ta erta", "<28 hft", "brightred"),
            ("baby", "Juda erta", "28–32 hft", "orange"),
            ("baby", "O‘rtacha va kech", "32–37 hft", "yellow"),
        ], note="Qancha erta tug‘ilsa, chaqaloq uchun xavf shuncha yuqori.", ico="calendar"),
        ListScene(n, ti, "Xavf omillari", [
            ("doc", "", "Oldingi muddatidan oldin tug‘ruq"),
            ("tape", "", "Qisqa bachadon bo‘yni"),
            ("people", "", "Ko‘p homilalik"),
            ("flask", "", "Siydik yo‘llari va qin infeksiyalari"),
            ("drop", "", "Qon ketish, homiladorliklar orasi qisqa"),
            ("noentry", "", "Chekish, kam vazn, 18 yoshdan kichik"),
        ], "warning"),
        Talk(n, ti, [
            ("o", "Belim va qornimning pasti tez-tez qotib og‘riyapti, hali 32 hafta..."),
            ("n", "Bu muddatidan oldin tug‘ruq belgisi bo‘lishi mumkin. Hozir sizni ko‘rib, darhol tug‘ruq bo‘limiga yo‘naltiramiz."),
        ], belly=0.85),
        ListScene(n, ti, "Statsionarda (protokol bo‘yicha)", [
            ("syringe", "Kortikosteroid", "24–34 haftada — chaqaloq o‘pkasi yetilishi uchun"),
            ("pill", "Tokoliz", "qisqa muddatga, steroid va yo‘naltirish uchun vaqt yutish"),
            ("syringe", "Magniy sulfat", "32 haftadan oldin — chaqaloq miyasini himoya qilish"),
            ("pill", "Antibiotik", "pardalar erta yorilganda"),
            ("heart", "Kenguru usuli", "tug‘ilgach: teri-teriga, iliqlik, erta emizish"),
        ], "hospital"),
        Outro(n, ti, "Muntazam qisqarishlar, bel og‘rig‘i, qindan suyuqlik yoki qon — 37 haftadan oldin bo‘lsa, "
                     "kutmasdan murojaat qilish kerak.\n\nII bob yakunlandi!",
              "III bob. Antenatal xizmatni tashkil etish"),
    ]


TOPICS2 = {"2.1": t21, "2.2": t22, "2.3": t23, "2.4": t24, "2.5": t25, "2.6": t26}
