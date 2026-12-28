"""III BOB. Antenatal xizmatni tashkil etish.

Kitobda III bob matni hali yo'q edi, shuning uchun mazmun JSST tavsiyalari va umumiy
xalqaro amaliyot asosida tayyorlandi. Muassasa darajalari, hujjat shakllari, patronaj
tartibi va ro'yxatlar O'zbekiston Respublikasi SSV buyruqlari bilan solishtirilishi shart.
"""
from engine import (Intro, Talk, Definition, ListScene, Danger, Outro, Values,
                    Route, Visit, Stock)

CH = "III BOB · XIZMATNI TASHKIL ETISH"


def t31():
    n, ti = "3.1", "Tibbiyot muassasasida antenatal xizmatni tashkil etish"
    return [
        Intro(CH, n, ti),
        Definition(n, ti, "Yaxshi tashkil etilgan xizmat",
                   "Ayol o‘z vaqtida, bitta joyda, hurmat bilan va uzoq kutmasdan kerakli ko‘rik, "
                   "tekshiruv va maslahatni oladi.", "hospital", "cyan"),
        Route(n, ti, "Ayolning qabuldagi yo‘li", [
            ("clipboard", "Ro‘yxatxona", "karta va navbat"),
            ("warning", "Tezkor saralash", "xavf belgisi bo‘lsa — navbatsiz"),
            ("tape", "O‘lchovlar", "AB, vazn, siydik tahlili"),
            ("steth", "Ko‘rik", "shifokor yoki akusherka"),
            ("tube", "Laboratoriya", "natija shu kuni"),
            ("calendar", "Maslahat", "keyingi tashrif sanasi"),
        ]),
        ListScene(n, ti, "Xona va sharoit", [
            ("lock", "Maxfiylik", "alohida xona, parda, yopiq eshik"),
            ("drop", "Gigiena", "qo‘l yuvish joyi, toza suv, hojatxona"),
            ("clock", "Kutish joyi", "o‘rindiq, ichimlik suvi, xavf belgilari plakati"),
            ("bag", "Shoshilinch to‘plam", "ko‘rinadigan joyda, doim tayyor"),
        ], "house"),
        ListScene(n, ti, "Ish tartibi", [
            ("calendar", "", "Qabulga oldindan vaqt belgilash"),
            ("handshake", "", "Ayolni imkon qadar bir xil xodim kuzatishi"),
            ("phone", "", "Kelmagan ayollarni har hafta aniqlab, bog‘lanish"),
            ("people", "", "Homiladorlar uchun guruh mashg‘ulotlari"),
        ], "list"),
        Outro(n, ti, "Xavf belgisi bor ayol navbat kutmaydi. Har bir ayol qabuldan keyingi sana va "
                     "aniq reja bilan chiqadi.",
              "3.2. Patronaj va homilador ayollarning uyiga tashriflar"),
    ]


def t32():
    n, ti = "3.2", "Patronaj va homilador ayollarning uyiga tashriflar"
    return [
        Intro(CH, n, ti),
        Definition(n, ti, "Patronaj",
                   "Tibbiyot xodimining ayol uyiga rejali tashrifi: holatini ko‘rish, maslahat berish va "
                   "qabulga kelishiga yordam. Patronaj qabulni almashtirmaydi, uni to‘ldiradi.", "house", "yellow"),
        Visit(n, ti, "Tashrif qadamlari", [
            "Oldindan kelishish, kartani o‘rganish",
            "O‘zini tanishtirish, ruxsat so‘rash",
            "Ayolni alohida, bemalol tinglash",
            "AB o‘lchash, xavf belgilarini so‘rash",
            "Maslahat berib, tushunganini tekshirish",
            "Natijani yozish, keyingi sanani belgilash",
        ]),
        ListScene(n, ti, "Kimga birinchi navbatda?", [
            ("warning", "", "Yuqori xavfli homiladorlar"),
            ("calendar", "", "Qabulga kelmagan ayollar"),
            ("hospital", "", "Statsionardan chiqqanlar"),
            ("people", "", "18 yoshgacha, yolg‘iz yoki qo‘llab-quvvatlovsiz ayollar"),
        ], "target"),
        Talk(n, ti, [
            ("n", "Madina, temir preparatini har kuni ichyapsizmi?"),
            ("o", "Ko‘nglim ayniyapti, shuning uchun tashlab qo‘ydim..."),
            ("n", "Aytganingiz yaxshi bo‘ldi. Shifokor bilan kelishib, ichish vaqtini yoki dorini o‘zgartiramiz."),
        ], belly=0.75),
        Danger(n, ti, [
            ("drop", "Qon ketish"),
            ("bolt", "Tutqanoq, hushdan ketish"),
            ("heart", "AB 160/110 va undan yuqori"),
            ("baby", "Homila harakati yo‘qolishi"),
        ], heading="Uyda aniqlansa — 103!",
            say="Uyda quyidagilar aniqlansa, darhol bir yuz uchga qo‘ng‘iroq qiling va ayolni yolg‘iz qoldirmang!"),
        Outro(n, ti, "Patronaj — tekshiruv emas, yordam. Hurmat, maxfiylik va aniq keyingi qadam "
                     "har bir tashrifda bo‘lsin.",
              "3.3. Tibbiyot xodimlari o‘rtasidagi hamkorlik va yo‘naltirish"),
    ]


def t33():
    n, ti = "3.3", "Tibbiyot xodimlari o‘rtasidagi hamkorlik va yo‘naltirish"
    v = Values(n, ti, "Qanchalik shoshilinch?", [
        ("bolt", "Talvasa, kuchli qon ketish, AB 160/110 va undan yuqori", "DARHOL", "brightred"),
        ("clock", "Homila harakati kamayishi, preeklampsiyaga shubha", "SHU KUNI", "orange"),
        ("calendar", "Holati barqaror, ammo xavf omili bor ayol", "REJALI", "lgreen"),
    ], ico="ambulance")
    v.val_first = True
    return [
        Intro(CH, n, ti),
        ListScene(n, ti, "Bitta jamoa", [
            ("steth", "Oila shifokori", "umumiy kuzatuv va surunkali kasalliklar"),
            ("baby", "Akusher-ginekolog", "homiladorlik rejasi, yuqori xavf"),
            ("clipboard", "Hamshira, akusherka", "o‘lchovlar, maslahat, patronaj"),
            ("tube", "Laborant", "tahlil va xavfli natijani darhol aytish"),
            ("mind", "Boshqa mutaxassislar", "terapevt, endokrinolog, psixolog"),
        ], "people"),
        v,
        Route(n, ti, "Yo‘naltirish zanjiri", [
            ("house", "Birlamchi bo‘g‘in", "aniqlash va birinchi yordam"),
            ("phone", "Qo‘ng‘iroq", "qabul qiluvchini ogohlantirish"),
            ("ambulance", "Transport", "xodim hamrohligida"),
            ("hospital", "Tug‘ruq muassasasi", "xavf darajasiga mos"),
        ], back="Qaytarma aloqa: xulosa va tavsiyalar birlamchi bo‘g‘inga qaytadi", ico="ambulance"),
        ListScene(n, ti, "Telefonda 4 qadamda ayting", [
            ("n1", "Vaziyat", "kim, qayerdan, nima bo‘ldi"),
            ("n2", "Tarix", "homiladorlik muddati, kasalliklari"),
            ("n3", "Baho", "AB, puls, homila yurak urishi, taxminiy tashxis"),
            ("n4", "Taklif", "nima qilindi, qanday yordam kerak"),
        ], "phone"),
        Outro(n, ti, "Yo‘naltirish ayolni jo‘natish bilan tugamaydi. U yetib bordimi, yordam oldimi va "
                     "kuzatuvga qaytdimi — oxirigacha tekshiring.",
              "3.4. Laboratoriya, dori vositalari va tibbiy jihozlar bilan ta’minlash"),
    ]


def t34():
    n, ti = "3.4", "Laboratoriya, dori vositalari va tibbiy jihozlar bilan ta’minlash"
    return [
        Intro(CH, n, ti),
        ListScene(n, ti, "Asosiy jihozlar", [
            ("heart", "Tonometr", "turli o‘lchamdagi manjetlar bilan, muntazam tekshirilgan"),
            ("scale", "Tarozi va bo‘y o‘lchagich", "vazn va TMI uchun"),
            ("tape", "Santimetr lenta", "SFB uchun"),
            ("baby", "Doppler yoki akusherlik stetoskopi", "homila yurak urishi uchun"),
            ("thermo", "Termometr", "isitmani aniqlash uchun"),
        ], "steth"),
        ListScene(n, ti, "Laboratoriya", [
            ("drop", "", "Gemoglobin, qon guruhi va rezus-omil"),
            ("flask", "", "Siydikda oqsil va bakteriuriya"),
            ("tube", "", "Qondagi glyukoza"),
            ("shield", "", "OIV, sifilis va gepatit B testlari"),
        ], "tube"),
        ListScene(n, ti, "Dori vositalari", [
            ("pill", "Profilaktika", "temir va foliy kislotasi, kalsiy, aspirin"),
            ("syringe", "Shoshilinch", "magniy sulfat, bosimni tushiruvchi dori, oksitotsin, traneksam kislota"),
            ("thermo", "Sovuq zanjir", "vaksina va oksitotsin 2–8 °C haroratda saqlanadi"),
        ], "pill"),
        Stock(n, ti, "Zaxira qoidalari", ["Temir", "Magniy sulfat", "Testlar"], [
            "Har dori uchun minimal zaxirani belgilang",
            "Minimumga yetganda darhol buyurtma bering",
            "Muddati birinchi tugaydigani birinchi ishlatiladi",
            "Har oy sanab, muddatini tekshiring",
            "Shoshilinch to‘plamni ishlatgach, darhol to‘ldiring",
        ]),
        Outro(n, ti, "Tonometr ishlamasa yoki magniy sulfat tugab qolsa, eng yaxshi protokol ham yordam "
                     "bermaydi. Mas’ul xodim va oylik tekshiruv shart.\n\nIII bob yakunlandi!",
              "IV bob. Tug‘ruqdan keyingi kuzatuv"),
    ]


TOPICS3 = {"3.1": t31, "3.2": t32, "3.3": t33, "3.4": t34}
