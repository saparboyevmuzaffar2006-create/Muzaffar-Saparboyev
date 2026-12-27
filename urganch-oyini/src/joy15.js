// 1.5 joylari: yoqilg'i shoxobchalari, avtoservis, jihozlar do'koni, moykalar, YPX postlari, yo'l ta'miri. Faqat ma'lumot: three.js'siz
import { LINES, CHET, RW, YO, XIVA } from './dunyo.js';
const { hypot, abs } = Math;
/** Shoxobchalar. x, z - kolonka oldidagi joy; t - sotadigan yoqilg'isi (b benzin, p propan, m metan, e zaryad). lot: [markaz x, z, burilish (chorak), yer balandligi] - eski shoxobchaning binosi shahar.js da */
export const SHOXOB = [
  { k: 'ayoqsh', name: 'Benzin shoxobchasi', t: 'be', x: 159.5, z: 140, r: 9 },
  { k: 'gaz', name: 'Gaz shoxobchasi: metan va propan', t: 'mp', x: -85, z: 103, r: 10, lot: [-90, 101.5, 0, .15] },
  { k: 'ayoqsh2', name: 'Xiva yo‘li shoxobchasi', t: 'bpme', x: -795, z: -24, r: 10, lot: [-800, -25.5, 0, 0] },
  { k: 'ayoqsh3', name: 'Sharqiy shoxobcha', t: 'bpe', x: 742, z: -175, r: 10, lot: [743.5, -180, 3, 0] },
  { k: 'ayoqsh4', name: 'Janubiy shoxobcha', t: 'bme', x: 295, z: 742, r: 10, lot: [300, 743.5, 2, 0] },
];
/** Avtoservis, jihozlar do'koni va moykalar: [qolip, x, z, burilish, y, yozuv] */
export const USTAXONA = { servis: { name: 'Avtoservis', x: -41, z: 104, r: 9, lot: [-41, 95, 0, .15] }, ehtiyot: { name: 'Avto jihozlar', x: -19, z: 100, r: 5, lot: [-19, 95, 0, .15] } };
export const MOYKALAR = [{ k: 'moyka', name: 'Avtomoyka', x: 92, z: 130.6, bay: [90, 146], h: 0 }, { k: 'moyka2', name: 'Moyka: Xiva yo‘li', x: -848, z: -16, bay: [-848.7, -26], h: Math.PI, lot: [-850, -26, 0, 0] }, { k: 'moyka3', name: 'Moyka: janubiy yo‘l', x: 345, z: 733, bay: [340.7, 743], h: 0, lot: [342, 743, 2, 0] }];
/** YPX: posti (bino, yonida patrul mashinasi) va chorrahada turadigan inspektorlar. r - qaragan tomoni */
export const YPX_POST = { x: -745, z: 15.5, lot: [-745, 15.5, 2, -.02], mashina: [-753.5, 10.2, Math.PI / 2] };
export const INSPEKTOR = [{ x: -741.2, z: 10.4, r: Math.PI, y: 0, post: 1 }, { x: 8.7, z: 128.7, r: -2.3 }, { x: 231.4, z: -128.6, r: .8 }, { x: -248.6, z: 351.4, r: 2.3 }, { x: 488.7, z: 248.7, r: -2.3 }];
/** Bo'sh joylar: bu yerlarga daraxt, ekin va o't o'smaydi [x0, x1, z0, z1] */
export const BOSH15 = [[-112, -10, 80, 116], [-872, -776, -52, -5], [720, 762, -204, -156], [276, 360, 720, 762], [-762, -731, 7, 24]];
export const bosh15 = (x, z, r = 0) => BOSH15.some(b => x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r);
/** Shu yoqilg'i bor eng yaqin shoxobcha */
export const yaqinShox = (x, z, t) => SHOXOB.filter(s => !t || s.t.includes(t)).sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z))[0];

const uzoq = v => LINES.reduce((b, l) => Math.min(b, abs(v - l)), 1e9);
/** Mashina ostidagi joy: 'yol' - asfalt, 'yolak' - piyodalar yo'lkasi, 'maydon' - shoxobcha va servis oldi, 'dala' - boshqa joy */
export function ustida(x, z) {
  if (bosh15(x, z)) return 'maydon'; if (x < -CHET - RW) return abs(z) < RW + .3 && x > XIVA.x + XIVA.r ? 'yol' : abs(z) < 11 && x < XIVA.x + XIVA.r ? 'yolak' : 'dala';
  if (abs(x) > CHET + RW + 1 || abs(z) > CHET + RW + 1) return 'dala'; const a = uzoq(x), b = uzoq(z); if (a < RW + .4 || b < RW + .4) return 'yol'; return a < RW + YO || b < RW + YO ? 'yolak' : 'maydon';
}
