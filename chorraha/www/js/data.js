// O'yin ma'lumotlari: shahar rejasi, joylar, mashinalar, yo'lovchilar
export const XS = [-390, -265, -145, -20, 110, 235, 370];
export const ZS = [-380, -260, -130, 0, 125, 250, 380];
export const HALF = 8;      // yo'l yarim kengligi
export const LANE = 3.7;    // qator markazi

// [tur, nom, bekat tomoni: n/s/e/w]
export const BLOCKS = [
  [['mahalla', 'Gilos mahallasi', 's'], ['stadium', 'Yoshlar stadioni', 's'], ['panel', 'Bahor mavzesi', 'e'], ['panel', 'Quyosh mavzesi', 's'], ['univ', 'Universitet', 's'], ['mahalla', 'Tutzor mahallasi', 'w']],
  [['panel', 'Zarafshon uylari', 'e'], ['mahalla', 'Hunarmandlar koʻchasi', 'n'], ['school', '27-maktab', 'n'], ['center', 'Savdo minorasi', 's'], ['panel', 'Anjir mavzesi', 'w'], ['gas', 'Yoqilgʻi — Sharq', 'w']],
  [['hospital', 'Shahar shifoxonasi', 'e'], ['center', 'Bank koʻchasi', 'e'], ['park', 'Koʻl bogʻi', 's', 2], null, ['center', 'Bosh pochta', 'w'], ['panel', 'Nihol mavzesi', 'n']],
  [['garage', 'Ustaxona', 'e'], ['panel', 'Lola mavzesi', 's'], ['center', 'Navroʻz maydoni', 'n'], ['theatre', 'Nilufar teatri', 'n'], ['techno', 'Texnopark', 's'], ['mahalla', 'Oq terak mahallasi', 'w']],
  [['bazaar', 'Firuza bozori', 'e', 1, 2], ['mahalla', 'Kulollar mahallasi', 'n'], ['center', 'Biznes markaz', 'w'], ['metro', 'Metro — Anhor', 'n'], ['panel', 'Yulduz mavzesi', 's'], ['station', 'Temiryoʻl vokzali', 'w']],
  [null, ['tea', 'Tandir choyxonasi', 'n'], ['gas', 'Yoqilgʻi — Janub', 'n'], ['panel', 'Bogʻishamol uylari', 'n'], ['mahalla', 'Yongʻoqzor mahallasi', 'e'], ['panel', 'Temiryoʻlchilar', 'n']],
];

export const CARS = [
  { id: 'zirak', name: 'Zirak', note: 'Ixcham va tejamkor', price: 0, style: 'hatch', top: 25, acc: 6.5, grip: 7, tank: 45, eat: 1, fare: 1 },
  { id: 'sarbon', name: 'Sarbon', note: 'Qulay sedan, mijozlar yoqtiradi', price: 220000, style: 'sedan', top: 30, acc: 7.5, grip: 7.5, tank: 55, eat: 1.1, fare: 1.2 },
  { id: 'karvon', name: 'Karvon', note: 'Yetti oʻrinli, haqi baland', price: 600000, style: 'van', top: 28, acc: 6.8, grip: 6.5, tank: 75, eat: 1.3, fare: 1.5 },
  { id: 'lochin', name: 'Lochin', note: 'Tez va chaqqon', price: 1300000, style: 'sport', top: 41, acc: 11.5, grip: 9, tank: 60, eat: 1.5, fare: 1.7 },
  { id: 'humo', name: 'Humo E', note: 'Elektr biznes-klass', price: 2800000, style: 'lux', top: 38, acc: 12.5, grip: 9, tank: 90, eat: .7, fare: 2.2 },
];
export const PAINTS = [0xf59a23, 0xf4f1e8, 0x12857f, 0xb3263a, 0x23324a, 0x7fa650];
export const UPGRADES = [
  { id: 'engine', name: 'Dvigatel', note: 'Tezlanish +8%', base: 60000 },
  { id: 'brakes', name: 'Tormoz va shina', note: 'Tormozlash +12%', base: 45000 },
  { id: 'tank', name: 'Bak', note: 'Sigʻim +15%', base: 35000 },
];

export const RIDERS = [
  { kind: 'Shoshilinch mijoz', names: ['Sardor', 'Malika', 'Jasur'], pay: 1.45, time: .78, care: .7, color: 0x2b4c7e,
    say: ['Iltimos, tezroq! Yigʻilishga kechikyapman.', 'Vaqtim juda ziq, eng qisqa yoʻldan yuring.'] },
  { kind: 'Buvijon', names: ['Hojar aya', 'Saodat aya', 'Zulfiya aya'], pay: 1.1, time: 1.5, care: 2, color: 0x8b3a62,
    say: ['Shoshilma, bolam. Sekin yursang ham yetamiz.', 'Nabiralarimga somsa olib ketyapman, silkitma-a!'] },
  { kind: 'Talaba', names: ['Bekzod', 'Dilnoza', 'Azizbek'], pay: .85, time: 1.1, care: .6, color: 0x3f7d58,
    say: ['Imtihonga ulgursam boʻldi, aka!', 'Stipendiya tushdi, bugun taksida yuraman.'] },
  { kind: 'Sayyoh', names: ['Emma', 'Kenji', 'Lukas'], pay: 1.3, time: 1.35, care: 1.1, color: 0xd9803a,
    say: ['Qanday chiroyli shahar! Togʻlar shundoq koʻrinib turibdi.', 'Bu yerda eng mazali palov qayerda?'] },
  { kind: 'Bozorchi', names: ['Olim aka', 'Barno opa', 'Rustam aka'], pay: 1.15, time: 1.2, care: 1.3, color: 0x6b5b3e,
    say: ['Yukxonada pomidor bor, chuqurdan ehtiyot boʻling.', 'Bugun savdo zoʻr boʻldi, barakalla!'] },
];
export const RANKS = [[0, 'Yangi haydovchi'], [5, 'Mahalla taksichisi'], [15, 'Shahar bilimdoni'], [35, 'Usta haydovchi'], [70, 'Chorraha afsonasi']];
