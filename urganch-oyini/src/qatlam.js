// Tekstura qatlamlari jadvali (three.js'siz: ishchi oqim va server ham o'qiy oladi)
// [nom, bir takrorning o'lchami (m), g'adirlik, metall, relyef kuchi, 1 - yer (katta dog'li), 2 - tom va beton: qor tutadi]
export const Q = [['gisht', 2.9, .92, 0, 1], ['qizil', 1.7, .92, 0, 1], ['suvoq', 3, .95, 0, .6], ['eski', 4.2, .95, 0, 1], ['paxsa', 2.6, .97, 0, 1], ['tosh', 1.9, .85, 0, .9, 2], ['beton', 2.6, .9, 0, .6, 2], ['oq', 2, .8, 0, .35],
  ['tunuka', 2.4, .5, .45, 1, 2], ['gofra', 2.6, .5, .5, 1.3, 2], ['zang', 2.4, .75, .3, 1.2, 2], ['taxtatom', 2.2, .9, 0, 1, 2], ['qamish', 2.2, 1, 0, 1.3, 2], ['laminat', 2.2, .45, 0, .5], ['taxta', 1.9, .5, 0, .7], ['plitka', 2, .35, 0, .8], ['kafel', 1.5, .2, 0, .8], ['marmar', 2.4, .3, 0, .4], ['gishtpol', 2, .9, 0, 1, 2],
  ['yolak', 4, .88, 0, .9, 1], ['asfalt', 5, .92, 0, .8, 1], ['maysa', 4, 1, 0, .8, 1], ['tuproq', 4.5, 1, 0, 1, 1], ['dasht', 7, 1, 0, 1, 1], ['yogoch', 1.3, .6, 0, .5], ['jalyuzi', 1.6, .5, .35, 1], ['qop', .5, 1, 0, 1],
  ['hoshiya1', 2, .25, 0, .5], ['hoshiya2', 2, .25, 0, .5], ['islimi', 2, .25, 0, .5], ['girih', 2, .25, 0, .5], ['feruza', 1.6, .16, 0, .9], ['oyma', 1, .5, 0, 1.2], ['panjara', .9, .6, 0, 1], ['gilam', 1, 1, 0, .5], ['atlas', 1, .8, 0, 0], ['shift', 1.3, .7, 0, .5], ['ganch', 1.4, .9, 0, 1], ['gnaqsh', 2.4, .9, 0, 1], ['mol1', 2, .6, 0, 0], ['mol2', 2, .6, 0, 0], ['mol3', 2, .7, 0, 0], ['vitrin', 1, .3, 0, 0], ['temir', 2, .5, .25, .6]];
export const TEKIS = new Set(['atlas', 'mol1', 'mol2', 'mol3', 'vitrin']);
/** Qatlamlar: M.gisht = { i: raqami, s: bir takrori necha metr } */
export const M = Object.fromEntries(Q.map(([k, s], i) => [k, { i, s }])); M.oyna = { i: 100, s: 1 };
export const QSON = Q.length * 2 - TEKIS.size;
