// Shahar asoschisi kabineti (boshqaruv, promokod yaratish) va hamma uchun promokod kiritish
import { $, esc, tugma } from './umumiy.js';
import { N, yubor } from './aloqa.js';
import { open, toast, bt, row, fmt } from './ekran.js';
let R = null, bolim = '', kop = false;
const son = v => +String(v).replace(/\D/g, '');
export function kabinetKeldi(m) { R = m; bolim === 'promo' ? promolar() : bosh(); }
const jazo = r => `<div class="btns">${[['mute', '1 kun chatsiz', ''], ['ban', 'Bloklash', ''], ['yop', 'Asossiz', 'alt']].map(([c, n, s]) => `<button data-a="kAdm" data-k="${esc(r.pid)}" data-c="${c}" class="${s}">${n}</button>`).join('')}</div>`;
function bosh() {
  open('Kabinet', `<p>Shaharda hozir ${N.son} kishi. Bugun ${R.bugun}, jami ${R.jami} hisob. Bepul server kunlik chegarasining ${R.sarf}% i ishlatildi.</p><form id="elf"><input id="eli" maxlength="140" autocomplete="off" placeholder="Hammaga e’lon"><button>E’lon berish</button></form><div class="btns">${bt('kPromo', 'Promokodlar')}</div><h3>Hisobimga pul qo‘shish</h3><div class="btns">${[1e6, 1e7, 5e7].map(n => `<button data-a="kPul" data-n="${n}">+${n / 1e6} mln</button>`).join('')}</div><h3>Shikoyatlar</h3>${R.reps.map(r => `<div class="rep"><b>${esc(r.name)}</b> <small>${esc(r.why)}, ${r.n} ta</small><p>${esc(r.text)}</p>${jazo(r)}</div>`).join('') || '<p>Shikoyat yo‘q.</p>'}${R.bans.length ? '<h3>Bloklanganlar</h3>' + R.bans.map(b => row(esc(b.name), 'kira olmaydi', `<button class="alt" data-a="kAdm" data-k="${esc(b.pid)}" data-c="ok">Ochish</button>`)).join('') : ''}`);
  $('elf').onsubmit = e => { e.preventDefault(); const x = $('eli').value.trim(); if (x && yubor({ t: 'adm', a: 'elon', x })) $('eli').value = ''; };
}
function promolar() {
  open('Promokodlar', `${R.kod ? `<div class="kod"><b>${esc(R.kod)}</b>${bt('kNusxa', 'Nusxalash', esc(R.kod))}</div>` : ''}<form id="prf"><input id="prs" inputmode="numeric" autocomplete="off" placeholder="Summa, so‘m"><input id="prk" autocomplete="off" autocapitalize="characters" maxlength="16" placeholder="Kod (bo‘sh qolsa, o‘zi tuziladi)"><div class="btns tur"><button type="button" id="pr1">1 martalik</button><button type="button" id="prn">Ko‘p martalik</button></div><input id="prm" inputmode="numeric" autocomplete="off" placeholder="Necha kishi ishlata oladi" value="10"><button>Kod yaratish</button></form>${R.promo.map(p => row(esc(p.code), `${fmt(p.sum)} so‘m, ${p.max === 1 ? '1 martalik' : 'ko‘p martalik'}: ${p.used} / ${p.max} ishlatilgan`, `<div class="btns">${bt('kNusxa', 'Nusxalash', esc(p.code))}${bt('kPromoX', 'O‘chirish', esc(p.code), 0, 1, 'alt')}</div>`)).join('') || '<p>Hali kod yo‘q.</p>'}<p style="margin-top:12px">${bt('kabinet', 'Orqaga', '', 0, 1, 'alt')}</p>`);
  const tur = k => { kop = k; $('pr1').className = k ? 'alt' : ''; $('prn').className = k ? '' : 'alt'; $('prm').hidden = !k; }; tur(kop); $('pr1').onclick = () => tur(false); $('prn').onclick = () => tur(true); $('prs').oninput = e => { const n = son(e.target.value); e.target.value = n ? fmt(n) : ''; };
  $('prf').onsubmit = e => { e.preventDefault(); const sum = son($('prs').value); if (!sum) return toast('Summani yozing'); yubor({ t: 'adm', a: 'promo', sum, max: kop ? son($('prm').value) : 1, code: $('prk').value.trim() }); };
}
const sora = b => { bolim = b; if (!yubor({ t: 'adm', a: 'royxat' })) toast('Aloqa yo‘q'); };
export async function nusxa(t) { try { await navigator.clipboard.writeText(t); } catch { const i = document.createElement('input'); i.value = t; document.body.append(i); i.select(); document.execCommand('copy'); i.remove(); } toast('Nusxalandi'); }
Object.assign(tugma, {
  kabinet: () => sora(''), kPromo: () => sora('promo'), kNusxa: k => nusxa(k), kPromoX: k => yubor({ t: 'adm', a: 'promox', pid: k }), kPul: (_, n) => yubor({ t: 'adm', a: 'pul', n }), kAdm: (k, _, d) => yubor({ t: 'adm', a: d.c, pid: k }),
  promokod() { open('Promokod', '<form id="pkf"><input id="pki" autocomplete="off" autocapitalize="characters" maxlength="24" placeholder="Kodni yozing"><button>Ishlatish</button></form><p id="pre" role="alert"></p>'); $('pkf').onsubmit = e => { e.preventDefault(); const k = $('pki').value.trim(); if (k) $('pre').textContent = yubor({ t: 'promo', k }) ? 'Tekshirilmoqda…' : 'Aloqa yo‘q, birozdan keyin urinib ko‘ring'; }; },
  egakod() { open('Asoschi kodi', '<form id="egf"><input id="egi" autocomplete="off" placeholder="Maxsus kod"><button>Tasdiqlash</button></form>'); $('egf').onsubmit = e => { e.preventDefault(); yubor({ t: 'egasi', k: $('egi').value.trim() }) || toast('Aloqa yo‘q'); }; },
});
