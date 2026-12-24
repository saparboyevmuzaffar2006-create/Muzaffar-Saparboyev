// Tashqi fayl manzili: mazmuni o'zgarsa manzili ham o'zgaradi (?v=...), shuning uchun brauzer eskisini emas, yangisini oladi
const V = __FAYL__; export const fayl = p => V[p] ? `${p}?v=${V[p]}` : p;
