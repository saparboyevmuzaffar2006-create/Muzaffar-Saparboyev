// Tashqi fayl manzili: mazmuni o'zgarsa manzili ham o'zgaradi (?v=...), shuning uchun brauzer eskisini emas, yangisini oladi
const V = __FAYL__; export const fayl = p => V[p] ? `${p}?v=${V[p]}` : p;
/** Xotirasi kam telefon (3 GB va undan past): teksturalar yarim o'lchamda */
export const KAM = (navigator.deviceMemory || 4) < 4;
export function yengil(t) { const i = t.image; if (!KAM || !i || i.width < 1024) return t; const c = document.createElement('canvas'); c.width = i.width >> 1; c.height = i.height >> 1; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); t.image = c; return t; }
