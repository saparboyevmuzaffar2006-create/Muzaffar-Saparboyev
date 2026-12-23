// Uy jihozlari: nomi, narxi, foydasi. o - egallagan joyi [yarim eni, yarim bo'yi, balandligi], shift - shiftga osiladi
export const JIHOZ = {
  karavot: { name: 'Karavot', price: 9e5, note: 'Uxlasangiz kuch to‘liq tiklanadi', o: [1, .5, 1.1] },
  plita: { name: 'Gaz plita', price: 1.2e6, note: 'Uyda ovqat to‘yimliroq pishadi', o: [.27, .32, .9] },
  stol: { name: 'Stol va stullar', price: 8e5, note: 'Uydagi ovqat ko‘proq to‘ydiradi', o: [1.15, .9, 1] },
  divan: { name: 'Divan', price: 1.3e6, note: 'Kunduzi dam olish mumkin', o: [.92, .45, .75] },
  tv: { name: 'Televizor', price: 1.1e6, note: 'Tumbasi bilan', o: [.86, .22, 1.25] },
  shkaf: { name: 'Javon', price: 9e5, note: 'Naqshli yog‘och javon', o: [1.22, .27, .7] },
  gilam: { name: 'Gilam', price: 6e5, note: 'Qizil naqshli xorazm gilami', o: [1.2, 1.6, .02], yer: 1 },
  xontaxta: { name: 'Xontaxta', price: 7e5, note: 'Gilam, ko‘rpacha va choy bilan', o: [1.3, 1.7, .4], yer: 1 },
  korpacha: { name: 'Ko‘rpacha va bolish', price: 2.5e5, note: 'Yerda o‘tirish va dam olish uchun', o: [1, .4, .2], yer: 1 },
  parda: { name: 'Atlas parda', price: 3.5e5, note: 'Deraza yoniga qo‘yiladi', o: [1.4, .12, 2.6] },
  chiroq: { name: 'Yulduz chiroq', price: 5.5e5, note: 'Shiftga osiladigan naqshli chiroq', o: [.4, .4, 3.1], shift: 1 },
};
const { PI } = Math;
/** Har bir uy turi: f - qavat pollari balandligi, ich - ichki to'rtburchaklar, j - jihozning odatiy joyi [x, z, burilish, qavat] (uy markazidan) */
export const UYT = [
  { f: [.32], ich: [[-7.6, 7.6, -6.6, -2.6], [-7.6, -2.8, -2.6, 6.6]], j: { karavot: [5.6, -5.6, PI / 2, 0], plita: [-7.1, 5.6, PI / 2, 0], stol: [-5.4, 1.2, 0, 0], divan: [.2, -6, 0, 0], tv: [.2, -3, PI, 0], shkaf: [-5.2, -6.3, 0, 0], gilam: [.2, -4.5, 0, 0], xontaxta: [.2, -4.5, 0, 0], korpacha: [5.4, -3.4, 0, 0], parda: [-5.2, 6.5, PI, 0], chiroq: [.2, -4.6, 0, 0] } },
  { f: [.5], ich: [[-6.7, 6.7, -4.7, 4.7]], j: { karavot: [-5.4, -3.4, PI / 2, 0], plita: [6.3, 3.9, -PI / 2, 0], stol: [4, 1.6, 0, 0], divan: [-4.4, .7, 0, 0], tv: [-4.4, 4.2, PI, 0], shkaf: [-3, -.4, PI, 0], gilam: [-4.4, 2.4, 0, 0], xontaxta: [-4.4, 2.3, 0, 0], korpacha: [4.4, -3.9, 0, 0], parda: [-4.6, 4.6, PI, 0], chiroq: [-4.4, 2.3, 0, 0] } },
  { f: [.5, 4.05], ich: [[-6.7, 6.7, -5.2, 5.2]], j: { karavot: [-5.4, 3.6, PI / 2, 1], plita: [6.3, 4.2, -PI / 2, 0], stol: [4, 1.8, 0, 0], divan: [-4.4, .7, 0, 0], tv: [-4.4, 4.7, PI, 0], shkaf: [-4.4, .4, 0, 1], gilam: [-4.4, 2.6, 0, 0], xontaxta: [-4.4, 2.5, 0, 0], korpacha: [4.4, 1.2, 0, 1], parda: [-4.9, 5.1, PI, 0], chiroq: [-4.4, 2.6, 0, 0] } },
];
