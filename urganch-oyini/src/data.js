// O'yin balansi: narxlar, mashinalar, mollar, sayohatlar. Raqamlarni shu yerda o'zgartiring.
export const CARS = {
  shovot: { name: 'Shovot', note: 'Bobodan qolgan kichik mashina', price: 0, max: 24, acc: 6, cargo: 6, tank: 30, L: 3.5, W: 1.56, H: 1.48, kind: 'hatch', color: 0xf2f0e6 },
  amu: { name: 'Amu', note: 'Qulay oilaviy sedan', price: 4e6, max: 33, acc: 8, cargo: 10, tank: 45, L: 4.6, W: 1.82, H: 1.45, kind: 'sedan', color: 0xffffff },
  karvon: { name: 'Karvon', note: "Furgon: do'kon uchun eng ko'p yuk", price: 6e6, max: 27, acc: 6, cargo: 30, tank: 55, L: 4.7, W: 1.85, H: 1.98, kind: 'van', color: 0xe9e4d4 },
  jayhun: { name: 'Jayhun', note: "Baland yo'ltanlamas", price: 15e6, max: 38, acc: 9.5, cargo: 16, tank: 65, L: 4.75, W: 1.94, H: 1.78, kind: 'suv', color: 0x1f4e79 },
  gt: { name: 'Xorazm GT', note: 'Shahardagi eng tez mashina', price: 35e6, max: 56, acc: 15, cargo: 4, tank: 60, L: 4.55, W: 1.96, H: 1.24, kind: 'sport', color: 0xc8202f },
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

export const TRIPS = {
  xiva: { name: 'Xiva', from: 'vokzal', price: 4e5, place: "Ichan Qal'a", souv: 40000, sky: 1 },
  buxoro: { name: 'Buxoro', from: 'vokzal', price: 8e5, place: 'Minorai Kalon', souv: 45000 },
  samarqand: { name: 'Samarqand', from: 'vokzal', price: 1.2e6, place: 'Registon', souv: 50000 },
  toshkent: { name: 'Toshkent', from: 'vokzal', price: 1.5e6, place: 'Teleminora', souv: 50000 },
  istanbul: { name: 'Istanbul', from: 'aeroport', price: 5e6, place: 'Moviy masjid', souv: 65000 },
  dubay: { name: 'Dubay', from: 'aeroport', price: 8e6, place: 'Osmono‘par minora', souv: 75000 },
  parij: { name: 'Parij', from: 'aeroport', price: 12e6, place: 'Eyfel minorasi', souv: 80000 },
};

export const PLACES = {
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
