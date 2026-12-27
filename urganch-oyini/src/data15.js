// 1.5 raqamlari: yoqilg'i turlari, mashina jihozlari, jarimalar, buyurtmalar, vazifalar, yutuqlar, unvonlar, hikoyalar. Balansni shu yerda o'zgartiring
/** Yoqilg'i. narx - 1 litr (metan 1 kub, zaryad 1 kVt*soat), kuch - tortish ulushi, sarf - masofaga ketishi */
export const YQ = { b: { name: 'Benzin', birlik: 'litr', price: 4000, kuch: 1, sarf: 1 }, p: { name: 'Propan', birlik: 'litr', price: 2300, kuch: .96, sarf: 1.12 }, m: { name: 'Metan', birlik: 'kub', price: 1300, kuch: .9, sarf: 1 }, e: { name: 'Zaryad', birlik: 'kVt', price: 1500, kuch: 1, sarf: 1 } };
/** Elektromobillar: gaz o'rnatilmaydi, zaryad oladi */
export const ELEKTR = ['shabada'];
/** Mashina jihozlari: price - do'kondagi narxi, ish - servisda o'rnatish haqi. hajm - gaz balloni (benzin bakiga nisbatan), joy - yukxonadan oladigan joyi (quti) */
export const QISM = {
  p: { name: 'Propan uskunasi', note: 'Benzindan 40% arzon, quvvat deyarli o‘zgarmaydi. Balloni 1 quti joy oladi', price: 9e5, ish: 15e4, gaz: 1, hajm: .85, joy: 1 },
  m: { name: 'Metan uskunasi', note: 'Eng arzon yoqilg‘i. Quvvat 10% kamayadi, balloni 3 quti joy oladi', price: 1.6e6, ish: 25e4, gaz: 1, hajm: .5, joy: 3 },
  qish: { name: 'Qishki shinalar', note: 'Yomg‘ir, qor va muzda yo‘lni mahkam ushlaydi', price: 6e5, ish: 6e4 },
  tormoz: { name: 'Kuchli tormoz', note: 'Mashina 20% qisqa masofada to‘xtaydi', price: 5e5, ish: 8e4 },
  dv: { name: 'Dvigatel to‘plami', note: 'Tezlanish 12% oshadi', price: 1.4e6, ish: 2e5, yoqE: 1 },
  orin: { name: 'Qulay o‘rindiqlar', note: 'Yo‘lovchi kamroq charchaydi, bahosi yuqoriroq bo‘ladi', price: 7e5, ish: 9e4 },
  reg: { name: 'Videoregistrator', note: 'YPX bilan suhbatda haqligingizni isbotlashga yordam beradi', price: 3e5, ish: 2e4 },
};
export const YUVISH_NARX = 25000, EVAK_NARX = 60000;
/** Qoidabuzarlik: [nomi, jarimasi]. 24 soat (o'yin vaqti) ichida to'lansa yarmi, 72 soatdan oshsa bir yarim baravar */
export const QONUN = {
  qizil: ['Qizil chiroqda o‘tish', 12e4], tez: ['Tezlikni oshirish', 6e4], tez2: ['Tezlikni 30 km/soatdan ko‘p oshirish', 18e4], qarshi: ['Qarama-qarshi qatorda yurish', 15e4], yolak: ['Piyodalar yo‘lkasida haydash', 1e5],
  fara: ['Qorong‘ida farasiz yurish', 4e4], yth: ['Yo‘l-transport hodisasi', 1e5], odam: ['Piyodaga xavf tug‘dirish', 2e5], qoch: ['YPX talabiga bo‘ysunmaslik', 3e5],
};
export const TEZLIK = { shahar: 60, yol: 100 };

/** Buyurtmalar: pay - haq koeffitsiyenti, vaqt - berilgan vaqt, ehtiyot - zarbaga sezgirlik, d - qaysi darajadan ochiladi */
export const ZAKAZ = {
  yol: { name: 'Yo‘lovchi', note: 'Odamni manziliga olib boring. Qancha ravon haydasangiz, bahosi shuncha yuqori', pay: 1, vaqt: 1.3, ehtiyot: 1, d: 1 },
  tun: { name: 'Tungi smena', note: 'Kechasi 20:00 dan 6:00 gacha. Uchta manzil, haqi baland', pay: 2, vaqt: 1.5, ehtiyot: 1, d: 2, maxs: 1 },
  poyezd: { name: 'Poyezdga ulgurish', note: 'Yo‘lovchi poyezdga shoshyapti. Kechiksangiz, haq to‘lanmaydi', pay: 2.1, vaqt: .82, ehtiyot: .5, d: 2, maxs: 1 },
  mort: { name: 'Mo‘rt yuk', note: 'Sopol idishlar: har bir zarba va keskin tormoz haqdan ayiradi', pay: 2, vaqt: 1.8, ehtiyot: 2.6, d: 3, maxs: 1 },
  toy: { name: 'To‘y karvoni', note: 'Bezatilgan mashinada kelin-kuyovni to‘yxonaga olib boring. Mashina toza bo‘lsin, 50 dan oshmang: karvon ortda qolib ketadi', pay: 2.8, vaqt: 1.9, ehtiyot: 2, d: 4, maxs: 1 },
};
/** Yo'lovchi turlari: pay - haq, vaqt - sabri, ehtiyot - zarbaga sezgirligi, ovoz - gap yozuvlari, gu - "voy" va "rahmat" ovozi */
export const YOLOVCHI = {
  rush: { pay: 1.25, vaqt: .85, ehtiyot: .7, gu: 'M' }, buvi: { pay: 1, vaqt: 1.6, ehtiyot: 1.8, gu: 'B' }, tal: { pay: .9, vaqt: 1.2, ehtiyot: .6, gu: 'F' }, say: { pay: 1.2, vaqt: 1.4, ehtiyot: 1.1, gu: 'M' }, boz: { pay: 1.1, vaqt: 1.3, ehtiyot: 1.3, gu: 'M' },
};
/** Taksi toifasi: [mashina narxi shundan boshlab, nomi, haq koeffitsiyenti] */
export const TOIFA = [[0, 'Ekonom', 1], [12e6, 'Komfort', 1.12], [28e6, 'Biznes', 1.3]];
export const SAVDO = 1.12; // ko'chada savdolashib kelishilgan ustama
export const YULDUZ = [0, .4, .65, .85, 1, 1.15];

/** Kunlik vazifalar: [hisoblagich, nechta, matn, mukofot, do'kon kerakmi] */
export const VAZIFA = [
  ['yb', 3, '3 ta safarni 5 yulduzda tugating', 15e4], ['bozor', 2, 'Bozorga 2 kishini olib boring', 12e4], ['kur', 4, 'Kuryerlikda 4 ta buyurtma yetkazing', 12e4], ['maxs', 1, 'Bitta maxsus buyurtmani bajaring', 13e4], ['quti', 12, 'Bozorda 12 ta quti tashing', 1e5],
  ['qovun', 24, 'Daladan 24 ta qovun tering', 1e5], ['yuv', 3, 'Moykada 3 ta mashina yuving', 1e5], ['bfoyda', 3e5, 'Bozorda mol sotib 300 ming so‘m foyda qiling', 13e4], ['suh', 5, '5 kishi bilan suhbatlashing', 6e4], ['piy', 800, 'Piyoda 800 metr yuring', 6e4], ['km', 12, 'Mashinada 12 km yo‘l bosing', 9e4],
  ['yuvd', 1, 'Mashinangizni moykada yuvdiring', 5e4], ['sot', 40, 'Do‘koningizda 40 dona mol soting', 12e4, 1], ['kassa', 2, 'Do‘kon kassasini 2 marta yig‘ing', 8e4, 1],
];
/** Yutuqlar: [kalit, hisoblagich, nechta, nomi, mukofot] */
export const YUTUQ = [
  ['a1', 'yol', 1, 'Birinchi yo‘lovchi', 5e4], ['a2', 'yol', 30, '30 ta yo‘lovchi', 4e5], ['a3', 'yb', 20, 'Yigirma marta 5 yulduz', 4e5], ['a4', 'maxs', 5, 'Beshta maxsus buyurtma', 3e5], ['a5', 'maxs', 30, 'Maxsus buyurtmalar ustasi', 1.5e6], ['a6', 'km', 100, '100 km yo‘l', 3e5], ['a7', 'km', 1000, 'Ming kilometr', 2e6], ['a8', 'piy', 1e4, 'Piyoda sayohatchi: 10 km', 3e5],
  ['a9', 'kur', 25, '25 ta kuryerlik', 3e5], ['b1', 'biz', 1, 'Birinchi do‘kon', 2e5], ['b2', 'biz', 4, 'To‘rt xil biznes', 1.5e6], ['b3', 'biz', 8, 'Sakkiz xil biznes', 5e6], ['b4', 'biz', 12, 'Shahar tadbirkori: 12 xil biznes', 1.5e7], ['b5', 'sot', 1000, 'Mingta mol sotildi', 1e6], ['b6', 'bfoyda', 5e6, 'Usta savdogar: bozorda 5 mln foyda', 1e6],
  ['c1', 'hik', 12, 'Hamma hikoya tugadi', 1.5e6], ['c2', 'suh', 40, 'Ko‘ngilga yaqin suhbatdosh', 3e5], ['c3', 'jart', 5, 'Beshta jarimani to‘ladi: qonunga itoatkor', 1e5], ['c4', 'kunv', 21, '21 ta kunlik vazifa', 1e6],
];
/** Unvonlar: [daraja, nomi, nimani ochadi] */
export const UNVON = [[1, 'Yangi qo‘shni', 'Yo‘lovchi buyurtmalari'], [2, 'Mahalla odami', 'Tungi smena va «Poyezdga ulgurish»'], [3, 'Shahar bilimdoni', 'Mo‘rt yuk, molni do‘konga yetkazib berish xizmati'], [4, 'Usta haydovchi', 'To‘y karvoni'], [5, 'Ishbilarmon', 'Inkassator: hamma kassani uzoqdan yig‘adi'], [6, 'Savdogar', 'Mashina rangi: anor'], [9, 'Tadbirkor', 'Mashina rangi: Amudaryo'], [12, 'Yirik tadbirkor', 'Mashina rangi: oltin qum'], [16, 'Urganch faxri', 'Mashina rangi: tungi binafsha']];
export const unvon = d => UNVON.filter(u => u[0] <= d).at(-1);
/** Maxsus bo'yoqlar: rang -> [nomi, daraja] yoki [nomi, 0, hikoya] */
export const RANG15 = { 0x0fb5ae: ['Firuza sadaf', 0, 'kenji'], 0x7d1128: ['Anor', 6], 0x2f6f8f: ['Amudaryo', 9], 0xc9a24b: ['Oltin qum', 12], 0x3b1f5b: ['Tungi binafsha', 16] };
export const XIZMAT = { yetkaz: 3, inkas: 5 }; // xizmat ochiladigan daraja
export const YETKAZ_USTAMA = 1.12, INKAS_HAQ = .04;

/** Doimiy mijozlar hikoyasi. d - daraja, j: qayerdan -> qayerga (buyurtma.js dagi joylar), a - javoblar, r - ularga mijoz gapi */
export const HIKOYA = {
  hojar: { name: 'Hojar aya', kim: 'w3', ovoz: 'buvi', d: 1, sovga: 'Choyxona biznesi siz uchun 40% arzon', L: [
    { j: ['mahalla', 'bozor'], t: 'Bolam, qirq yil tandir yopdim. Endi qo‘lim charchayapti. Sirimni kimga qoldirsam ekan?', a: ['Nevaralaringizga o‘rgating, aya.', 'Balki kichik choyxona ocharsiz?'], r: ['To‘g‘ri aytasan, kenjasi juda ishtiyoqmand.', 'Voy, bu yoshda-ya? Lekin fikring yoqdi…'] },
    { j: ['bozor', 'choyxona'], t: 'Bugun choyxona egasi bilan gaplashaman. Hayajondaman, qo‘llarim titrayapti.', a: ['Sizning noningizga hech kim yo‘q demaydi.', 'Nafas rostlang, sekin boramiz.'], r: ['Og‘zingga shakar, bolam!', 'Rahmat, sen bilan yo‘l ham yengil.'] },
    { j: ['mahalla', 'choyxona'], t: 'Nevaram bilan birinchi non yopildi! Bu ishda sening ham hissang bor. O‘zing choyxona ochsang, tanishlarim yordam beradi.', a: ['Baraka toping, ayajon!', 'Noningizni o‘zim tarqataman!'], r: ['Omon bo‘l, bolam!', 'Ha-ha, kelishdik!'] }] },
  dilnoza: { name: 'Dilnoza', kim: 'w1', ovoz: 'tal', d: 2, sovga: 'Dvigatel to‘plami: servisda o‘rnatasiz', L: [
    { j: ['mahalla', 'kutubxona'], t: 'Men muhandis bo‘lmoqchiman. Uydagilar esa «qizlarga mos emas» deyishadi.', a: ['Kasb jinsga qaramaydi, davom eting.', 'Avval o‘zingizni sinab ko‘ring.'], r: ['Rahmat, shuni eshitish kerak edi.', 'Aynan, tanlovga yozildim!'] },
    { j: ['kutubxona', 'maktab'], t: 'Bugun maktabda dvigatel loyihamni himoya qilaman. Hisobimda xato bo‘lsa-chi?', a: ['Xato bo‘lsa, tuzatasiz. Muhimi — g‘oya.', 'Menga tushuntirib bering, mashq bo‘ladi.'], r: ['To‘g‘ri, qo‘rqmayman!', 'Demak, yonish kamerasida bosim…'] },
    { j: ['maktab', 'servis'], t: 'Meni avtoservisga ishga olishdi! Sizga bitta dvigatel to‘plami olib qo‘ydim, servisda o‘rnatib beramiz.', a: ['Mana buni sovg‘a desa bo‘ladi!', 'Siz bilan faxrlanaman.'], r: ['Bir soatda tayyor bo‘ladi!', 'Rahmat sizga!'] }] },
  kenji: { name: 'Kenji', kim: 'm1', ovoz: 'say', d: 3, sovga: 'Yangi mashina rangi: firuza sadaf', L: [
    { j: ['vokzal', 'xiyobon'], t: 'Men suratkashman. Bu shaharning eng chiroyli tongini qidiryapman.', a: ['Xiyobondagi favvoralardan boshlang.', 'Xivaga ham albatta boring.'], r: ['O‘sha yerdan boshlaymiz!', 'Ertaga albatta.'] },
    { j: ['xiyobon', 'muzey'], t: 'Kecha olgan suratimda sizning mashinangiz ham tushib qolibdi. Juda jonli!', a: ['Demak, mashhur bo‘lar ekanman!', 'Bir nusxasini menga bering.'], r: ['Ko‘rgazmaga qo‘yaman!', 'Albatta, imzo bilan.'] },
    { j: ['mehmonxona', 'teatr'], t: 'Ko‘rgazmam ochilyapti, bosh surat — sizning mashinangiz. Unga maxsus rang tayyorladim.', a: ['Buni kutmagan edim, rahmat!', 'Shahar nomidan rahmat sizga.'], r: ['Haydovchisiz surat bo‘lmasdi.', 'Yana qaytib kelaman!'] }] },
  olim: { name: 'Olim aka', kim: 'm2', ovoz: 'boz', d: 4, sovga: 'Ulgurji omborda hamma mol 8% arzon', L: [
    { j: ['bozor', 'savdo'], t: 'Do‘konim yong‘indan keyin yopildi. Bugun bankdan qarz so‘rayman.', a: ['Hisob-kitobni aniq ko‘rsating.', 'Kichikdan qayta boshlasa ham bo‘ladi.'], r: ['Daftarim tayyor, hammasi yozilgan.', 'O‘zim ham shuni o‘ylab yuribman.'] },
    { j: ['savdo', 'bozor'], t: 'Qarzni berishdi! Endi mol topish kerak, ishonchli odam yo‘q.', a: ['Xiva ustalari bilan gaplashing.', 'Yuk tashishda yordam beraman.'], r: ['To‘ppa-to‘g‘ri, ular halol.', 'Sizday odam kam, uka.'] },
    { j: ['mahalla', 'bozor'], t: 'Do‘kon yana ishlayapti! Endi ulgurji narxda sizga ham arzon beraman.', a: ['Sherik bo‘lamiz, aka!', 'Savdongizga baraka!'], r: ['Qo‘l tashlang!', 'Omin!'] }] },
};
