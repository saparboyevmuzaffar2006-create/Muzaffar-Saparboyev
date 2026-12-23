// O'yin balansi: narxlar, mashinalar, mollar, sayohatlar. Raqamlarni shu yerda o'zgartiring.
export const CARS = {
  shovot: { name: 'Shovot', note: 'Bobodan qolgan eski sedan', price: 0, max: 27, acc: 5.5, cargo: 7, tank: 40, L: 4.48, W: 1.66, H: 1.39, kind: 'nex', color: 0xe9e7dd },
  laylak: { name: 'Laylak', note: 'Eng arzon va tejamkor kichkintoy', price: 1.5e6, max: 25, acc: 5.4, cargo: 4, tank: 30, L: 3.34, W: 1.4, H: 1.4, color: 0xc8202f },
  qumri: { name: 'Qumri', note: 'Shahar uchun kichkina mashina', price: 2.5e6, max: 26, acc: 6, cargo: 5, tank: 32, L: 3.5, W: 1.5, H: 1.49, kind: 'mini', color: 0xd8c43a },
  karvon: { name: 'Karvoncha', note: "Mikroavtobus: do'kon uchun ko'p yuk", price: 5e6, max: 25, acc: 5.5, cargo: 30, tank: 40, L: 3.49, W: 1.4, H: 1.92, kind: 'micro', color: 0xf2f2ee },
  karvonyuk: { name: 'Karvoncha Yuk', note: 'Kichik yuk mashinasi: eng ko‘p yuk', price: 6.5e6, max: 24, acc: 5.2, cargo: 45, tank: 40, L: 3.4, W: 1.4, H: 1.79, color: 0xf2f2ee },
  amu: { name: 'Amu', note: 'Xalqning sevimli sedani', price: 8e6, max: 33, acc: 7.5, cargo: 11, tank: 48, L: 4.48, W: 1.74, H: 1.51, kind: 'kob', color: 0xffffff },
  arslon: { name: 'Arslon', note: '90-yillar afsonasi', price: 11e6, max: 42, acc: 9.5, cargo: 10, tank: 70, L: 4.72, W: 1.75, H: 1.41, color: 0x1b1d21 },
  sarbon: { name: 'Sarbon', note: 'Qulay oilaviy sedan', price: 12e6, max: 36, acc: 8.2, cargo: 10, tank: 55, L: 4.52, W: 1.73, H: 1.45, kind: 'sedan', color: 0x2a2d31 },
  ipak: { name: 'Ipak', note: "Yangi avlod shahar sedani", price: 14e6, max: 37, acc: 8.4, cargo: 11, tank: 48, L: 4.61, W: 1.8, H: 1.49, color: 0x9aa3ab },
  humo: { name: 'Humo', note: 'Turbo motorli tejamkor sedan', price: 16e6, max: 38, acc: 8.8, cargo: 11, tank: 44, L: 4.47, W: 1.73, H: 1.47, color: 0x1f4e79 },
  jayhun: { name: 'Jayhun', note: 'Zamonaviy krossover', price: 20e6, max: 38, acc: 9, cargo: 16, tank: 58, L: 4.27, W: 1.79, H: 1.62, kind: 'suv', color: 0x1f4e79 },
  oqqush: { name: 'Oqqush', note: 'Chet elning nafis kupe-sedani', price: 25e6, max: 48, acc: 11.5, cargo: 9, tank: 80, L: 4.91, W: 1.87, H: 1.41, color: 0x9aa3ab },
  malika: { name: 'Malika', note: 'Biznes sedan', price: 28e6, max: 44, acc: 11, cargo: 11, tank: 62, L: 4.93, W: 1.85, H: 1.47, kind: 'big', color: 0x15171a },
  bahor: { name: 'Bahor', note: 'Sport ko‘rinishli katta sedan', price: 32e6, max: 45, acc: 11.2, cargo: 12, tank: 60, L: 4.91, W: 1.86, H: 1.45, color: 0xffffff },
  shabada: { name: 'Shabada EV', note: 'Chet el elektromobili: quvvati arzon', price: 35e6, max: 48, acc: 14, cargo: 10, tank: 70, L: 4.95, W: 1.9, H: 1.48, kind: 'ev', color: 0x5d7f8f },
  bars: { name: 'Bars', note: 'Chet elning chaqqon sedani', price: 40e6, max: 50, acc: 13, cargo: 10, tank: 59, L: 4.71, W: 1.83, H: 1.44, color: 0x1f4e79 },
  tog: { name: 'Tog‘ 500', note: "Chet elning kvadrat yo'ltanlamasi", price: 60e6, max: 46, acc: 11, cargo: 20, tank: 90, L: 4.75, W: 1.92, H: 1.96, kind: 'box', color: 0x1b1d1f },
  jayron: { name: 'Jayron', note: 'Hashamatli katta krossover', price: 65e6, max: 50, acc: 12.5, cargo: 20, tank: 83, L: 4.92, W: 2, H: 1.75, color: 0x1b1d21 },
  burgut: { name: 'Burgut', note: 'Ikki eshikli sport kupe', price: 75e6, max: 58, acc: 16, cargo: 6, tank: 59, L: 4.79, W: 1.89, H: 1.39, color: 0xe8a31c },
  qoplon: { name: 'Qoplon', note: 'Sedan ko‘rinishidagi sport mashina', price: 80e6, max: 60, acc: 16.5, cargo: 9, tank: 68, L: 4.97, W: 1.9, H: 1.47, color: 0x1f4e79 },
  gt: { name: 'Lochin GT', note: 'Shahardagi eng tez mashina', price: 90e6, max: 62, acc: 17, cargo: 3, tank: 65, L: 4.5, W: 1.94, H: 1.24, kind: 'sport', color: 0xb5161f },
  shohona: { name: 'Shohona', note: 'Rahbarlar uchun shinam sedan', price: 100e6, max: 54, acc: 13.5, cargo: 12, tank: 76, L: 5.18, W: 1.95, H: 1.5, color: 0x15171a },
  sulton: { name: 'Sulton', note: 'Eng hashamatli limuzin', price: 120e6, max: 55, acc: 14, cargo: 12, tank: 74, L: 5.39, W: 1.95, H: 1.54, color: 0x15171a },
};
export const COLORS = [0xffffff, 0x1b1d21, 0x9aa3ab, 0xc8202f, 0x1f4e79, 0x0f9aa8, 0xe8a31c, 0x2f6b3c];
export const PAINT_PRICE = 150000;
export const FUEL_PRICE = 4000;

export const GOODS = {
  non: { name: 'Non', cost: 3000, sell: 5500, box: 20 },
  suv: { name: 'Ichimlik', cost: 6000, sell: 10500, box: 20 },
  qovun: { name: 'Qovun', cost: 12000, sell: 21000, box: 10 },
  kiyim: { name: 'Kiyim', cost: 60000, sell: 98000, box: 5 },
  esdalik: { name: 'Sayohat esdaligi', cost: 0, sell: 150000, box: 5 },
};
export const SHOP = [
  { price: 1.5e6, cap: 12, rate: 5.5 },
  { price: 3e6, cap: 30, rate: 3.8 },
  { price: 8e6, cap: 60, rate: 2.6 },
];
export const SELLER_PRICE = 600000;
/** Sotiladigan do'konlar: eshik oldi (x, z) va qaragan tomoni (f: 1 janub, -1 shimol). Tartib raqami serverda saqlanadi, o'rnini almashtirmang */
export const SHOPS = [{ x: 60, z: -11, f: 1 }, ...[60, -60, 180, -180].flatMap(c => [-3, -2, -1, 0, 1, 2, 3].map(k => ({ x: c + k * 13.6, z: 9.8, f: -1 })))];

export const TRIPS = {
  xiva: { name: 'Xiva', from: 'vokzal', price: 4e5, place: "Ichan Qal'a", souv: 40000, sky: 1 },
  buxoro: { name: 'Buxoro', from: 'vokzal', price: 8e5, place: 'Minorai Kalon', souv: 45000 },
  samarqand: { name: 'Samarqand', from: 'vokzal', price: 1.2e6, place: 'Registon', souv: 50000 },
  toshkent: { name: 'Toshkent', from: 'vokzal', price: 1.5e6, place: 'Teleminora', souv: 50000 },
  istanbul: { name: 'Istanbul', from: 'aeroport', price: 5e6, place: 'Moviy masjid', souv: 65000 },
  dubay: { name: 'Dubay', from: 'aeroport', price: 8e6, place: 'Osmono‘par minora', souv: 75000 },
  parij: { name: 'Parij', from: 'aeroport', price: 12e6, place: 'Eyfel minorasi', souv: 80000 },
};

// Uy qurish: material birligi = yukxonadagi 1 quti
export const MATS = {
  sement: { name: 'Sement', cost: 60000 }, gisht: { name: 'G‘isht', cost: 50000 }, yogoch: { name: 'Yog‘och', cost: 90000 },
  tunuka: { name: 'Tom tunukasi', cost: 140000 }, oyna: { name: 'Eshik va oyna', cost: 250000 }, boyoq: { name: 'Bo‘yoq va kafel', cost: 120000 },
};
export const LAND_PRICE = 2e6;
export const STAGES = [
  { name: 'Poydevor', need: { sement: 6 }, pay: 4e5, h: 5 }, { name: 'Devorlar', need: { gisht: 12, sement: 4 }, pay: 8e5, h: 8 }, { name: 'Tom', need: { yogoch: 5, tunuka: 6 }, pay: 7e5, h: 6 },
  { name: 'Eshik va derazalar', need: { oyna: 4 }, pay: 4e5, h: 4 }, { name: 'Pardoz va hovli', need: { boyoq: 6, sement: 2 }, pay: 6e5, h: 6 },
];
export const FOOD = {
  osh: { name: 'Xorazmcha palov', price: 35000, food: 75, en: 8 }, lagmon: { name: 'Lag‘mon', price: 28000, food: 55, en: 6 }, shashlik: { name: 'Shashlik', price: 45000, food: 60, en: 10 }, somsa: { name: 'Tandir somsa', price: 9000, food: 22, en: 2 }, choy: { name: 'Ko‘k choy', price: 5000, food: 4, en: 14 },
};
export const CLOTHES = {
  p_oddiy: { name: 'Oq futbolka va jinsi', price: 0, note: 'Bor kiyimingiz' }, p_ish: { name: 'Ko‘k futbolka va krossovka', price: 250000, note: 'Yengil: tezroq yurasiz' }, p_usta: { name: 'Ish kiyimi', price: 450000, note: 'Hammollik va dalada haq 15% ko‘p' }, p_sport: { name: 'Uzun yengli kiyim', price: 350000, note: 'Kuryerlikda haq 10% ko‘p' }, p_kastyum: { name: 'Kostyum', price: 2.5e6, note: 'Do‘koningizga xaridor ko‘proq keladi' },
};
export const PLACES = {
  yer: { name: 'Qurilish yeri', x: -167.8, z: -10 },
  oshxona: { name: 'Milliy taomlar', x: 41.6, z: -11 },
  kiyim: { name: 'Kiyim do‘koni', x: 78.4, z: -11 },
  oziq: { name: 'Oziq-ovqat', x: 23.2, z: -11 },
  qurilish: { name: 'Qurilish mollari', x: 206, z: 133 },
  uy: { name: 'Uyim', x: 60, z: -130 },
  bozor: { name: 'Dehqon bozori', x: -60, z: 133 },
  ulgurji: { name: 'Ulgurji ombor', x: -24, z: 131 },
  dala: { name: 'Qovun dalasi', x: 150, z: -133 },
  kuryer: { name: 'Tezkor kuryer', x: 32, z: 132 },
  moyka: { name: 'Avtomoyka', x: 90, z: 132 },
  dokon: { name: "Do'kon", x: 60, z: -11 },
  salon: { name: 'Avtosalon', x: 180, z: -11 },
  ayoqsh: { name: "Yoqilg'i shoxobchasi", x: 165, z: 134 },
  vokzal: { name: 'Temir yo‘l vokzali', x: -180, z: 133 },
  aeroport: { name: 'Urganch aeroporti', x: -180, z: -131 },
};
export const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const short = n => n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0).replace('.', ',') + ' mln' : fmt(n / 1e3) + ' ming';
