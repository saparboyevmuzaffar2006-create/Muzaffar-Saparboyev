// Odamlar beradigan savdo maslahati: bugungi haqiqiy narxlardan olinadi
import { GOODS } from './data.js';
import { S, hNow, floor, round } from './umumiy.js';
import { olNarx, sotNarx } from './qoida15.js';
/** Bugun qaysi molni olib, qaysi bozorda sotsa foydali: [mol, foyda foizi, bozor] */
export function bugungi() { const kun = floor(hNow() / 24), L = []; for (const k in GOODS) { const g = GOODS[k]; if (!g.cost) continue; const o = olNarx(S, k, kun); for (const j of ['bozor', 'xiva']) L.push([k, round((sotNarx(k, kun, j, 0) / o - 1) * 100), j]); } return L.sort((a, b) => b[1] - a[1]); }
export const ulgurjiMaslahat = () => { const [k, f, j] = bugungi()[floor(Math.random() * 3)]; return f > 3 ? `Bugun ${j === 'xiva' ? 'Xiva' : 'Urganch'} bozorida ${GOODS[k].name.toLowerCase()} yaxshi ketyapti: ulgurjidan olib sotsangiz, ${f}% foyda qolar ekan.` : 'Bugun bozorda narxlar past. Molni ertaga sotgan ma’qul.'; };
