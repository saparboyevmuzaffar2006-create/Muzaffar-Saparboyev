'use strict';
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  // Dastur: boblar va darslar soni
  let k = 0;
  $('#prog').innerHTML = [['I bob', 9], ['II bob', 6], ['III bob', 4], ['IV bob', 3], ['V bob', 3]].map(([t, n]) => `<div class="ch"><b>${t}</b><div aria-hidden="true">${Array.from({ length: n }, () => `<i>${++k}</i>`).join('')}</div><span>${n} dars</span></div>`).join('');
  // Menyu
  const nav = $('#nav'), menu = on => { nav.classList.toggle('open', on); $('#mb').setAttribute('aria-expanded', on); };
  $('#mb').onclick = () => menu(!nav.classList.contains('open'));
  $('#ml').onclick = e => e.target.closest('a') && menu(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); $('#mb').focus(); } });
  // 90% qoidasi
  const rg = $('#rg'), rule = () => {
    const v = +rg.value, on = v >= 90, w = `calc(14px + (100% - 28px) * ${v / 100})`;
    rg.style.setProperty('--v', w); $('#pc').textContent = v + '%'; $('#st').textContent = on ? 'Dars tugadi' : `Yana ${90 - v}% ko‘rish kerak`;
    $('#nx').classList.toggle('on', on); $('#nt').textContent = on ? 'Ochildi' : 'Yopiq'; $('#lk').setAttribute('d', on ? 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 7.5-2' : 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4');
  };
  rg.oninput = rule; rule();
  // O'rnatish yo'riqnomasi
  const STEPS = [['Saytni Safari’da oching', '“Ulashish” tugmasini bosing', '“Bosh ekranga qo‘shish”ni tanlang'], ['Saytni Chrome’da oching', 'Yuqoridagi uch nuqtali menyuni bosing', '“Ilovani o‘rnatish” yoki “Bosh ekranga qo‘shish”ni tanlang'], ['Saytni Chrome yoki Edge’da oching', 'Manzil qatoridagi o‘rnatish belgisini bosing', 'Ilova dasturlar ro‘yxatida paydo bo‘ladi']];
  const tabs = $$('[role=tab]'), tab = (i, f) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; }); $('#tp').setAttribute('aria-labelledby', 't' + i); $('#tp').innerHTML = STEPS[i].map(s => `<li>${s}</li>`).join(''); if (f) tabs[i].focus(); };
  tabs.forEach((t, i) => { t.onclick = () => tab(i); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tab((i + d + 3) % 3, true); } }; });
  tab(/iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 0 : /Android/.test(navigator.userAgent) ? 1 : 2);
  let ask; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('#pwa').hidden = false; });
  $('#pwa').onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; $('#pwa').hidden = true; };
  // Oldin kirgan bo'lsa
  try { if (localStorage.getItem('antinova-sessiya')) $$('[data-in]').forEach(a => a.textContent = 'Davom etish'); } catch { }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
