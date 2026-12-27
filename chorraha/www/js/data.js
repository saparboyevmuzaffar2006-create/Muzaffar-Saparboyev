// O'yin ma'lumotlari: shahar rejasi, joylar, mashinalar, yo'lovchilar
export const XS = [-390, -265, -145, -20, 110, 235, 370];
export const ZS = [-380, -260, -130, 0, 125, 250, 380, 510];
export const HALF = 8;      // yo'l yarim kengligi
export const LANE = 3.7;    // qator markazi

// [tur, nom, bekat tomoni: n/s/e/w]
export const BLOCKS = [
  [['mahalla', 'Gilos mahallasi', 's'], ['stadium', 'Yoshlar stadioni', 's'], ['gas', 'Metan — Shimol', 'e', 1, 1, ['m']], ['panel', 'Quyosh mavzesi', 's'], ['univ', 'Universitet', 's'], ['mahalla', 'Tutzor mahallasi', 'w']],
  [['panel', 'Zarafshon uylari', 'e'], ['mahalla', 'Hunarmandlar koʻchasi', 'n'], ['school', '27-maktab', 'n'], ['center', 'Savdo minorasi', 's'], ['wash', 'Avto moyka — Buloq', 'w'], ['gas', 'Yoqilgʻi — Sharq', 'w', 1, 1, ['b', 'p', 'e']]],
  [['hospital', 'Shahar shifoxonasi', 'e'], ['center', 'Bank koʻchasi', 'e'], ['park', 'Koʻl bogʻi', 's', 2], null, ['center', 'Bosh pochta', 'w'], ['panel', 'Nihol mavzesi', 'n']],
  [['garage', 'Ustaxona', 'e'], ['panel', 'Lola mavzesi', 's'], ['center', 'Navroʻz maydoni', 'n'], ['theatre', 'Nilufar teatri', 'n'], ['techno', 'Texnopark', 's'], ['mahalla', 'Oq terak mahallasi', 'w']],
  [['bazaar', 'Firuza bozori', 'e', 1, 2], ['mahalla', 'Kulollar mahallasi', 'n'], ['center', 'Biznes markaz', 'w'], ['metro', 'Metro — Anhor', 'n'], ['panel', 'Yulduz mavzesi', 's'], ['station', 'Temiryoʻl vokzali', 'w']],
  [null, ['tea', 'Tandir choyxonasi', 'n'], ['gas', 'Yoqilgʻi — Janub', 'n', 1, 1, ['b', 'e']], ['panel', 'Bogʻishamol uylari', 'n'], ['mahalla', 'Yongʻoqzor mahallasi', 'e'], ['gas', 'Propan — Vodiy', 'n', 1, 1, ['p', 'b']]],
  [['oldtown', 'Eski shahar', 'n', 2], null, ['gear', 'Gaz jihozlari doʻkoni', 'n'], ['wash', 'Avto moyka — Tomchi', 'n'], ['police', 'YPX boʻlimi', 'n'], ['gas', 'Metan — Qoʻrgʻon', 'n', 1, 1, ['m', 'b', 'e']]],
];

export const CARS = [
  { id: 'zirak', name: 'Zirak', note: 'Ixcham va tejamkor', price: 0, style: 'hatch', top: 25, acc: 6.5, grip: 7, tank: 45, eat: 1, fare: 1 },
  { id: 'sarbon', name: 'Sarbon', note: 'Qulay sedan, mijozlar yoqtiradi', price: 220000, style: 'sedan', top: 30, acc: 7.5, grip: 7.5, tank: 55, eat: 1.1, fare: 1.2 },
  { id: 'karvon', name: 'Karvon', note: 'Yetti oʻrinli, haqi baland', price: 600000, style: 'van', top: 28, acc: 6.8, grip: 6.5, tank: 75, eat: 1.3, fare: 1.5 },
  { id: 'lochin', name: 'Lochin', note: 'Tez va chaqqon', price: 1300000, style: 'sport', top: 41, acc: 11.5, grip: 9, tank: 60, eat: 1.5, fare: 1.7 },
  { id: 'humo', name: 'Humo E', note: 'Elektr biznes-klass', price: 2800000, style: 'lux', top: 38, acc: 12.5, grip: 9, tank: 90, eat: .7, fare: 2.2 },
];
export const PAINTS = [0xf59a23, 0xf4f1e8, 0x12857f, 0xb3263a, 0x23324a, 0x7fa650, 0x2fb9b3];
export const UPGRADES = [
  { id: 'engine', name: 'Dvigatel', note: 'Tezlanish +8%', base: 60000 },
  { id: 'brakes', name: 'Tormoz va shina', note: 'Tormozlash +12%', base: 45000 },
  { id: 'tank', name: 'Bak', note: 'Sigʻim +15%', base: 35000 },
];

export const NEED = { sarbon: 0, karvon: 1, lochin: 2, humo: 3 };   // mashina ochiladigan unvon

/* ---------- yoqilg'i va jihozlar ---------- */
export const FUELS = {   // narx: 1 shartli litr; pow - quvvat; cap - bak ulushi
  b: { name: 'Benzin', price: 1000, pow: 1, cap: 1, color: '#f7a62b' }, p: { name: 'Propan', price: 580, pow: .96, cap: .8, color: '#5bb8ff' },
  m: { name: 'Metan', price: 330, pow: .91, cap: .6, color: '#7fd66b' }, e: { name: 'Zaryad', price: 420, pow: 1, cap: 1, color: '#46e0d0' },
};
export const PARTS = [
  { id: 'm', name: 'Metan jihozi', note: 'Eng arzon yoqilgʻi, lekin quvvat 9% kamayadi, bir balonda yoʻl qisqaroq', price: 190000, work: 45000, gas: true },
  { id: 'p', name: 'Propan jihozi', note: 'Benzindan 40% arzon, quvvat deyarli oʻzgarmaydi', price: 120000, work: 35000, gas: true },
  { id: 'winter', name: 'Qishki shinalar', note: 'Yomgʻir, qor va muzda yoʻlni mahkam ushlaydi', price: 80000, work: 12000 },
  { id: 'seat', name: 'Qulay oʻrindiqlar', note: 'Yoʻlovchi kayfiyati sekinroq tushadi', price: 95000, work: 15000 },
  { id: 'cam', name: 'Videoregistrator', note: 'YPX bilan suhbatda haqligingizni isbotlashga yordam beradi', price: 60000, work: 5000 },
];

/* ---------- yo'lovchilar (v - ovoz to'plami) ---------- */
export const RIDERS = [
  { kind: 'Shoshilinch mijoz', v: 'rush', g: 'M', names: ['Sardor', 'Jasur', 'Otabek'], pay: 1.45, time: .85, care: .7, color: 0x2b4c7e,
    say: ['Iltimos, tezroq! Yigʻilishga kechikyapman.', 'Vaqtim juda ziq, eng qisqa yoʻldan yuring.'] },
  { kind: 'Buvijon', v: 'buvi', g: 'B', names: ['Hojar aya', 'Saodat aya', 'Zulfiya aya'], pay: 1.1, time: 1.6, care: 2, color: 0x8b3a62,
    say: ['Shoshilma, bolam. Sekin yursang ham yetamiz.', 'Nabiralarimga somsa olib ketyapman, silkitma-a!'] },
  { kind: 'Talaba', v: 'tal', g: 'F', names: ['Dilnoza', 'Shahnoza', 'Kamola'], pay: .85, time: 1.2, care: .6, color: 0x3f7d58,
    say: ['Imtihonga ulgursam boʻldi, aka!', 'Stipendiya tushdi, bugun taksida yuraman.'] },
  { kind: 'Sayyoh', v: 'say', g: 'M', names: ['Kenji', 'Lukas', 'Marko'], pay: 1.3, time: 1.4, care: 1.1, color: 0xd9803a,
    say: ['Qanday chiroyli shahar! Togʻlar shundoq koʻrinib turibdi.', 'Bu yerda eng mazali palov qayerda?'] },
  { kind: 'Bozorchi', v: 'boz', g: 'M', names: ['Olim aka', 'Rustam aka', 'Ergash aka'], pay: 1.15, time: 1.3, care: 1.3, color: 0x6b5b3e,
    say: ['Yukxonada pomidor bor, chuqurdan ehtiyot boʻling.', 'Bugun savdo zoʻr boʻldi, barakalla!'] },
];
export const OUCH = { B: 'Voy! Ehtiyot boʻl, bolam!', F: 'Voy! Sekinroq, iltimos!', M: 'Hoy! Ehtiyot boʻling, aka!' };
export const THX = { B: 'Rahmat, omon boʻl, bolam!', F: 'Rahmat, yaxshi haydadingiz!', M: 'Rahmat, yaxshi haydadingiz!' };
export const RANKS = [[0, 'Yangi haydovchi'], [5, 'Mahalla taksichisi'], [15, 'Shahar bilimdoni'], [35, 'Usta haydovchi'], [70, 'Chorraha afsonasi']];
// Maxsus buyurtmalar
export const SPECIAL = [
  { id: 'toy', name: 'Toʻy karvoni', note: 'Mashina bezatiladi, kelin-kuyov silkinishni yoqtirmaydi', pay: 2.4, time: 1.5, care: 2.2, rank: 1, to: ['theatre', 'tea', 'park'] },
  { id: 'poyezd', name: 'Poyezdga ulgurish', note: 'Kechiksangiz, haq toʻlanmaydi', pay: 2.1, time: .82, care: .5, rank: 0, to: ['station'], strict: true },
  { id: 'tun', name: 'Tungi smena', note: 'Kechasi qoʻshimcha haq', pay: 1.8, time: 1.3, care: 1, rank: 0, night: true },
  { id: 'yuk', name: 'Moʻrt yuk', note: 'Kulolchilik buyumlari: har bir zarba haqdan ayiradi', pay: 1.9, time: 1.7, care: 3, rank: 1, from: ['oldtown', 'bazaar'], fragile: true },
];

/* ---------- doimiy mijozlar hikoyasi ---------- */
export const STORY = [
  { id: 'hojar', name: 'Hojar aya', r: 1, color: 0x8b3a62, gift: 'Choyxona biznesi 40% arzon', parts: [
    { from: 'mahalla', to: 'bazaar', text: 'Bolam, qirq yil tandir yopdim. Endi qoʻlim charchayapti. Sirimni kimga qoldirsam ekan?', a: ['Nevaralaringizga oʻrgating, aya.', 'Balki kichik choyxona ocharsiz?'], re: ['Toʻgʻri aytasan, kenjasi juda ishtiyoqmand.', 'Voy, bu yoshda-ya? Lekin fikring yoqdi...'] },
    { from: 'bazaar', to: 'tea', text: 'Bugun choyxona egasi bilan gaplashaman. Hayajondaman, qoʻllarim titrayapti.', a: ['Sizning noningizga hech kim yoʻq demaydi.', 'Nafas rostlang, sekin boramiz.'], re: ['Ogʻzingga shakar, bolam!', 'Rahmat, sen bilan yoʻl ham yengil.'] },
    { from: 'mahalla', to: 'tea', text: 'Nevaram bilan birinchi non yopildi! Bu ishda sening ham hissang bor. Oʻzing choyxona ochsang, tanishlarim yordam beradi.', a: ['Baraka toping, ayajon!', 'Noningizni oʻzim tarqataman!'], re: ['Omon boʻl, bolam!', 'Ha-ha, kelishdik!'] }] },
  { id: 'dilnoza', name: 'Dilnoza', r: 2, color: 0x3f7d58, gift: 'Dvigatel bepul 1 pogʻona yaxshilandi', parts: [
    { from: 'panel', to: 'univ', text: 'Men muhandis boʻlmoqchiman. Uydagilar esa «qizlarga mos emas» deyishadi.', a: ['Kasb jinsga qaramaydi, davom eting.', 'Avval oʻzingizni sinab koʻring.'], re: ['Rahmat, shuni eshitish kerak edi.', 'Aynan, tanlovga yozildim!'] },
    { from: 'univ', to: 'techno', text: 'Bugun Texnoparkda dvigatel loyihamni himoya qilaman. Hisobimda xato boʻlsa-chi?', a: ['Xato boʻlsa, tuzatasiz. Muhimi — gʻoya.', 'Menga tushuntirib bering, mashq boʻladi.'], re: ['Toʻgʻri, qoʻrqmayman!', 'Demak, yonish kamerasida bosim...'] },
    { from: 'univ', to: 'techno', text: 'Meni ishga olishdi! Mashinangizni koʻrib beray: dvigatelni yaxshilash menda.', a: ['Mana buni sovgʻa desa boʻladi!', 'Siz bilan faxrlanaman, singlim.'], re: ['Bir soatda tayyor boʻladi!', 'Rahmat, aka!'] }] },
  { id: 'kenji', name: 'Kenji', r: 3, color: 0xd9803a, gift: 'Yangi rang: firuza sadaf', parts: [
    { from: 'station', to: 'park', text: 'Men suratkashman. Bu shaharning eng chiroyli tongini qidiryapman.', a: ['Koʻl bogʻidan togʻlar ajoyib koʻrinadi.', 'Eski shaharga ham boring.'], re: ['Oʻsha yerdan boshlaymiz!', 'Ertaga albatta.'] },
    { from: 'park', to: 'oldtown', text: 'Kecha olgan suratimda sizning mashinangiz ham tushib qolibdi. Juda jonli!', a: ['Demak, mashhur boʻlar ekanman!', 'Bir nusxasini menga bering.'], re: ['Koʻrgazmaga qoʻyaman!', 'Albatta, imzo bilan.'] },
    { from: 'oldtown', to: 'theatre', text: 'Koʻrgazmam ochilyapti, bosh surat — sizning taksingiz. Unga maxsus rang tayyorladim.', a: ['Buni kutmagan edim, rahmat!', 'Shahar nomidan rahmat sizga.'], re: ['Haydovchisiz surat boʻlmasdi.', 'Yana qaytib kelaman!'] }] },
  { id: 'olim', name: 'Olim aka', r: 4, color: 0x6b5b3e, gift: 'Bizneslar uchun mol 12% arzon', parts: [
    { from: 'bazaar', to: 'center', text: 'Doʻkonim yongʻindan keyin yopildi. Bugun bankdan qarz soʻrayman.', a: ['Hisob-kitobni aniq koʻrsating.', 'Kichikdan qayta boshlasa ham boʻladi.'], re: ['Daftarim tayyor, hammasi yozilgan.', 'Shuni oʻylab yuribman oʻzim ham.'] },
    { from: 'center', to: 'bazaar', text: 'Qarzni berishdi! Endi mol topish kerak, ishonchli odam yoʻq.', a: ['Eski shahar ustalari bilan gaplashing.', 'Yuk tashishda yordam beraman.'], re: ['Toʻppa-toʻgʻri, ular halol.', 'Sizday odam kam, uka.'] },
    { from: 'oldtown', to: 'bazaar', text: 'Doʻkon yana ishlayapti! Endi ulgurji narxda sizga ham mol beraman.', a: ['Sherik boʻlamiz, aka!', 'Savdongizga baraka!'], re: ['Qoʻl tashlang!', 'Omin!'] }] },
];

/* ---------- biznes: har turdan bittadan do'kon, daraja cheksiz ---------- */
// g - tannarx, p - narx, n - soatiga xaridor, b - [qator, ustun, tomon]
export const BIZ = [
  { id: 'gul', name: 'Gul doʻkoni', item: 'guldasta', cost: 120000, g: 3000, p: 6000, n: 2, b: [3, 3, 's'], c: 0xc2457a },
  { id: 'non', name: 'Nonvoyxona', item: 'non', cost: 180000, g: 1000, p: 2200, n: 7.5, b: [5, 3, 's'], c: 0xc98a3e },
  { id: 'kitob', name: 'Kitob doʻkoni', item: 'kitob', cost: 260000, g: 8000, p: 16000, n: 1.6, b: [0, 4, 'e'], c: 0x3a5f86 },
  { id: 'choy', name: 'Choyxona', item: 'porsiya', cost: 400000, g: 6000, p: 12000, n: 3.3, b: [2, 5, 'w'], c: 0x9c4a35 },
  { id: 'yuvish', name: 'Shaxsiy moyka', item: 'shampun', cost: 550000, g: 2000, p: 10000, n: 3.4, b: [1, 0, 's'], c: 0x2a8fc4 },
  { id: 'telefon', name: 'Telefon doʻkoni', item: 'telefon', cost: 700000, g: 60000, p: 85000, n: 1.4, b: [1, 3, 'e'], c: 0x23324a },
  { id: 'kiyim', name: 'Kiyim doʻkoni', item: 'libos', cost: 900000, g: 40000, p: 70000, n: 1.5, b: [2, 4, 's'], c: 0x7b3f8c },
  { id: 'dori', name: 'Dorixona', item: 'dori', cost: 1200000, g: 12000, p: 22000, n: 6, b: [2, 0, 's'], c: 0x2f8f5b },
  { id: 'jihoz', name: 'Avto jihozlar', item: 'jihoz', cost: 1600000, g: 90000, p: 140000, n: 1.6, b: [3, 1, 'e'], c: 0x4b5560 },
  { id: 'qurilish', name: 'Qurilish mollari', item: 'qop', cost: 2100000, g: 50000, p: 80000, n: 3.5, b: [4, 4, 'e'], c: 0xb5653a },
  { id: 'mebel', name: 'Mebel saloni', item: 'mebel', cost: 2800000, g: 300000, p: 470000, n: .82, b: [3, 4, 'e'], c: 0x7a5a44 },
  { id: 'park', name: 'Taksopark', item: 'smena', cost: 3600000, g: 20000, p: 70000, n: 3.6, b: [4, 3, 's'], c: 0xf5a623 },
  { id: 'zapravka', name: 'Shaxsiy zapravka', item: 'litr', cost: 4800000, g: 8000, p: 20000, n: 20, b: [1, 2, 's'], c: 0xd9762b },
  { id: 'hotel', name: 'Mehmonxona', item: 'xona xizmati', cost: 6500000, g: 40000, p: 200000, n: 2, b: [4, 2, 's'], c: 0x0f6a73 },
];
/* ---------- savdo mollari: joylarga qarab narx farqi ---------- */
export const GOODS = [
  { id: 'meva', name: 'Meva', base: 4000 }, { id: 'choy', name: 'Choy', base: 6000 }, { id: 'sopol', name: 'Sopol idish', base: 9000 },
  { id: 'atlas', name: 'Atlas mato', base: 15000 }, { id: 'hunar', name: 'Yogʻoch oʻymakorligi', base: 25000 },
];
export const MARKETS = { 'Firuza bozori': [.7, .78, 1.1, 1.02, 1.2], 'Eski shahar': [1.18, 1.1, .7, .8, .74], 'Temiryoʻl vokzali': [1.4, 1.28, 1.22, 1.15, 1.3], 'Savdo minorasi': [1.22, 1.15, 1.38, 1.36, 1.34] };
export const TRUNK = { zirak: 8, sarbon: 12, karvon: 24, lochin: 8, humo: 14 };

/* ---------- jarimalar ---------- */
export const LAW = {
  red: ['Qizil chiroqda oʻtish', 15000], speed: ['Tezlikni oshirish (60 dan yuqori)', 10000], speed2: ['Tezlikni 90 dan oshirish', 25000], wrong: ['Qarama-qarshi qatorda yurish', 20000],
  walk: ['Yoʻlakda haydash', 15000], light: ['Kechasi chiroqsiz yurish', 6000], hit: ['Yoʻl-transport hodisasi', 25000], ped: ['Piyodaga xavf tugʻdirish', 30000], flee: ['YPX talabiga boʻysunmaslik', 60000],
};
export const TASKS = [
  ['trip', 3, '3 ta safarni yakunlang', 25000], ['star5', 2, '2 ta safarni 5 yulduzda tugating', 30000], ['bazaar', 2, 'Bozorga 2 ta mijoz olib boring', 28000], ['clean', 3, 'Jarimasiz 3 ta safar qiling', 35000],
  ['special', 1, '1 ta maxsus buyurtma bajaring', 35000], ['wash', 1, 'Mashinani yuvdiring', 12000], ['trade', 30000, 'Savdodan 30 000 soʻm foyda qiling', 25000], ['talk', 4, '4 ta odam bilan suhbatlashing', 15000], ['walk', 400, 'Piyoda 400 metr yuring', 15000], ['collect', 1, 'Biznes kassasini yigʻing', 20000], ['km', 5, '5 km masofa bosing', 25000],
];
export const AWARDS = [
  ['trip', 1, 'Birinchi mijoz', 10000], ['trip', 25, '25 ta safar', 80000], ['trip', 100, '100 ta safar', 400000], ['star5', 10, 'Oʻn marta 5 yulduz', 60000], ['km', 50, '50 km yoʻl', 90000], ['special', 5, 'Besh maxsus buyurtma', 100000], ['talk', 20, 'Koʻngilga yaqin suhbatdosh', 50000],
  ['bizopen', 1, 'Birinchi doʻkon', 60000], ['bizopen', 5, 'Tadbirkor: 5 xil biznes', 400000], ['bizopen', 14, 'Shahar egasi: barcha bizneslar', 3000000], ['trade', 300000, 'Usta savdogar', 150000], ['story', 12, 'Hamma hikoya tugadi', 500000], ['walk', 5000, 'Piyoda sayohatchi', 80000], ['finepaid', 5, 'Qonunga itoatkor', 40000],
];
