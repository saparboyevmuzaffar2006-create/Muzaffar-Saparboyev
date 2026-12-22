// Chat filtri: so'kinish, havola/telefon, tahdid va firibgarlik. Ro'yxatni shu yerda to'ldiring.
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' };
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 6: 'b', 7: 't', '@': 'a', $: 's', '!': 'i' };
/** Har xil yozilgan so'zni bitta ko'rinishga keltiradi: "S0'Z", "сўз", "s.o.z" => "soz" */
export const norm = w => [...w.toLowerCase().normalize('NFKC')].map(c => CYR[c] ?? LEET[c] ?? c).join('').replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
// Boshlanishi shunday bo'lsa: istalgan qo'shimcha bilan ushlanadi
const ROOT = ['qotoq', 'qotog', 'kotoq', 'kotog', 'jalab', 'jalap', 'dalbayob', 'dolbayob', 'dalbayeb', 'dolboyob', 'haromi', 'xaromi', 'sikaman', 'sikay', 'sikib', 'siktir', 'skaman', 'garchok', 'pidar', 'pidor', 'pidaras', 'gandon', 'blya', 'blyad', 'blat', 'suka', 'xuy', 'xuyov', 'xuyna', 'naxuy', 'pizd', 'pizdes', 'yeban', 'yebat', 'eban', 'ebat', 'ebal', 'yebal', 'mudak', 'mraz', 'shlyux', 'fuck', 'bitch', 'motherf', 'cunt', 'whore'];
// Faqat to'liq so'z bo'lsa: qisqa va oddiy so'zlarga o'xshashlari
const WORD = new Set(['kot', 'kotga', 'kotingga', 'kotingni', 'sik', 'siki', 'itvachcha', 'itvacha', 'blad', 'blyat', 'dick', 'pussy', 'porn', 'porno', 'seks', 'sex', 'eb', 'yob', 'chmo', 'tvar', 'suki', 'nax', 'nah', 'niga', 'amingni', 'amingga']);
const SAFE = ['sukat', 'sukunat'];
export const bad = w => { const n = norm(w); return n.length > 1 && !SAFE.some(s => n.startsWith(s)) && (WORD.has(n) || ROOT.some(r => n.startsWith(r))); };
const LINK = /(https?:|www\.|t\.me|@[a-z0-9_]{4,}|[a-z0-9-]{2,}\.(com|uz|ru|net|org|me|io|link|site|xyz|online)\b)/i, PHONE = /(?:\d[\s().+-]*){9,}/;
const DANGER = [/\bol?dirib qoyaman\b/, /\bseni oldiraman\b/, /\bsoyib tashlayman\b/, /\bportlat(aman|ib)\b/, /\buyingni topib\b/, /\b(karta|plastik)(ng|ngni|ngiz|ngizni)? (raqam|kod)/, /\bsms kod/, /\bparol(ing|ingni|ingiz|ingizni) (ayt|yoz|ber|yubor)/, /\bclick(dan)? (pul )?(tashla|otkaz)/];
const plain = t => [...t.toLowerCase().normalize('NFKC')].map(c => CYR[c] ?? c).join('').replace(/['‘’ʻʼ`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/** @returns {{text:string,bad:boolean,danger:boolean,block:string|null}} */
export function check(raw) {
  const t = raw.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
  if (LINK.test(t)) return { text: t, bad: false, danger: false, block: 'Havola va manzil yozib bo‘lmaydi' }; if (PHONE.test(t)) return { text: t, bad: false, danger: false, block: 'Telefon va karta raqamini yozmang: bu xavfli' };
  let hit = false; const star = s => '*'.repeat(Math.min(6, s.length)); let out = t.split(' ').map(w => bad(w) ? (hit = true, star(w)) : w);
  // "s o ' z" kabi harflab yozish: ketma-ket 1 harfli bo'laklarni qo'shib ko'ramiz
  for (let i = 0; i < out.length; i++) { let j = i, s = ''; while (j < out.length && [...out[j]].length <= 2) s += out[j++]; if (j - i > 2 && bad(s)) { hit = true; out.splice(i, j - i, star(s)); } else if (j > i) i = j; }
  return { text: out.join(' '), bad: hit, danger: DANGER.some(r => r.test(plain(t))), block: null };
}
const RES = ['admin', 'moderator', 'boshshifokor', 'asoschi', 'shaharboshligi', 'server', 'claude'];
export function nameError(n) {
  if (typeof n !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} _'‘’ʻ-]{1,14}[\p{L}\p{N}]$/u.test(n)) return 'Ism 3–16 belgi: harf, raqam va bo‘sh joy'; if (/\d{7,}/.test(n)) return 'Ismga telefon raqamini yozmang';
  if (n.split(/[\s_-]+/).some(bad) || bad(n)) return 'Bu ismni tanlab bo‘lmaydi'; if (RES.some(r => norm(n).startsWith(norm(r)))) return 'Bu ism band'; return null;
}
