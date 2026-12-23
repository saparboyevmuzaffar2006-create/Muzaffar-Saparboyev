// Dunyo rejasi: setka, kvartal turlari, hovlilar va do'kon joylari. three.js'siz - buni server ham o'qiydi.
// Yangi hudud qo'shish: REJA ga qator yoki alohida HUDUD qo'shiladi. HOVLILAR va SHOPS tartib raqami serverda saqlanadi: faqat OXIRIGA qo'shing.
const { abs, max, min, hypot } = Math;
export const QADAM = 120, SON = 12, CHET = 720, LINES = Array.from({ length: SON + 1 }, (_, i) => -CHET + i * QADAM);
/** Yo'l: asfalt yarim eni; YO - piyodalar yo'lkasi eni */
export const RW = 6, YO = 4, CAN0 = 52, CAN1 = 68;
/** m mahalla, f ko'p qavatli uylar, c jamoat binolari, s savdo ko'chalari, p bog', k kanal bo'yi; bosh harflar - alohida joylar */
export const REJA = ['mmmsmmmmsmmm', 'mmmmsmmsmmmm', 'smmfmcsmfmms', 'mmsmcmmcmsmm', 'mmfmAFmDmfmm', 'smmcmPTOcmms', 'kkkkkkkkkkkk', 'mmfcVBKYcfmm', 'mmsmmcmmmsmm', 'smmfmmsmfpms', 'mmmmsmmsmmmm', 'mmmsmmmmsmmm'];
export const markaz = i => -CHET + QADAM / 2 + i * QADAM, tur = (i, j) => REJA[j]?.[i];
export const KVARTAL = REJA.flatMap((r, j) => [...r].map((t, i) => ({ t, i, j, x: markaz(i), z: markaz(j) })));

// ---------- hovlilar: har bir mahallada 16 ta (4 qator x 4) ----------
export const HOV = { w: 24.6, d: 23, dw: 4.2, dx: -8.6 }; // eni, bo'yi, darvoza eni va o'rni (hovli markazidan)
const QATOR = [[-38.5, -1], [-15.5, 1], [15.5, -1], [38.5, 1]];
/** no -> { x, z (hovli markazi), f: 1 janubga, -1 shimolga qaraydi, gx, gz: darvoza oldi } */
export const HOVLILAR = KVARTAL.filter(k => k.t === 'm').sort((a, b) => hypot(a.x, a.z) - hypot(b.x, b.z) || a.j - b.j || a.i - b.i).flatMap(k => QATOR.flatMap(([dz, f]) => [0, 1, 2, 3].map(n => { const x = +(k.x + (n - 1.5) * HOV.w).toFixed(2), z = k.z + dz; return { x, z, f, gx: +(x + f * HOV.dx).toFixed(2), gz: z + f * (HOV.d / 2 + 1.6), i: k.i, j: k.j }; })));
/** Hovli ichidagi nuqtani dunyo koordinatasiga (va teskarisiga) o'tkazadi */
export const hovDan = (h, x, z) => [h.x + h.f * x, h.z + h.f * z], hovGa = (h, x, z) => [(x - h.x) * h.f, (z - h.z) * h.f];
/** Uy turining hovlidagi o'rni: 0 paxsa, 1 g'isht, 2 ikki qavatli */
export const UYJOY = [[3.6, -3.6], [4.4, -5.6], [4.6, -5.4]];
export const hovIchida = (h, x, z, r = 0) => abs(x - h.x) < HOV.w / 2 + r && abs(z - h.z) < HOV.d / 2 + r;

// ---------- do'kon joylari: x, z - eshik oldi, f: 1 janubga, -1 shimolga qaragan. Bino markazi DM m orqada ----------
export const DM = 8.2; const K7 = [-3, -2, -1, 0, 1, 2, 3], P13 = 13.6;
export const SHOPS = [{ x: 60, z: -11, f: 1 }, ...[60, -60, 180, -180, 300, -300, 420, -420, 540, -540, 660, -660].flatMap(c => K7.map(k => ({ x: c + k * P13, z: 9.8, f: -1 }))),
  ...[60, 180, -180, 300, -300, 420, -420, 540, -540, 660, -660].flatMap(c => K7.map(k => ({ x: c + k * P13, z: 110.2, f: 1 }))),
  ...KVARTAL.filter(k => k.t === 's').sort((a, b) => hypot(a.x, a.z) - hypot(b.x, b.z) || a.j - b.j || a.i - b.i).flatMap(q => [[-50.2, -1], [-22.6, 1], [-13.8, -1], [13.8, 1], [22.6, -1], [50.2, 1]].flatMap(([dz, f]) => K7.map(k => ({ x: q.x + k * P13, z: q.z + dz, f })))),
].map(s => ({ ...s, x: +s.x.toFixed(2), z: +s.z.toFixed(2) }));
export const dokMarkaz = s => [s.x, s.z - s.f * DM];

// ---------- shahardan tashqari hududlar ----------
export const XIVA = { x: -1800, z: 0, r: 210, yol: -1560 }, REGISTON = { x: 0, z: -3000, r: 150 }, KALON = { x: 0, z: 3000, r: 150 };
/** Yurish mumkin bo'lgan to'rtburchaklar: [x0, x1, z0, z1] */
export const CHEGARA = [[-760, 760, -760, 760], [-2095, -720, -285, 285], [-150, 150, -3150, -2850], [-150, 150, 2850, 3150]];
/** Nuqta chegaradan chiqsa, eng yaqin ruxsat etilgan joyga suradi */
export function cheklov(p) { let b = null, bd = 1e18; for (const [a, c, d, e] of CHEGARA) { const x = max(a, min(c, p.x)), z = max(d, min(e, p.z)), q = (x - p.x) ** 2 + (z - p.z) ** 2; if (q < 1e-9) return false; if (q < bd) { bd = q; b = [x, z]; } } [p.x, p.z] = b; return true; }
export const hudud = (x, z) => z < -2000 ? 'registon' : z > 2000 ? 'kalon' : x < -770 ? 'xiva' : 'shahar';
const yolda = v => { const k = ((v + CHET) % QADAM + QADAM) % QADAM; return k < RW || k > QADAM - RW; };
/** Yer balandligi (binolarsiz): yo'l 0, yo'lka va kvartal 0.15, dasht -0.06 */
export function groundY(x, z) {
  if (abs(z) > 2000) return .15; const ax = abs(x), az = abs(z);
  if (ax < CHET + RW && az < CHET + RW) return yolda(x) || yolda(z) ? 0 : z > CAN0 && z < CAN1 ? -1.2 : .15;
  if (x < -CHET) { if (abs(x - XIVA.x) < XIVA.r + 4 && az < XIVA.r + 4) return .15; if (az < RW && x > XIVA.x + XIVA.r) return 0; }
  return -.06;
}
