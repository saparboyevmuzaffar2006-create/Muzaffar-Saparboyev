// 1.1 slaydlari. h — slayd.cjs bergan yordamchilar
export default { bolimlar: ['Kirish', 'Tamoyillar', 'Texnika', 'Xavfsizlik', 'Mustahkamlash'], async yasa(h) {
  const { C, yangi, matn, quti, belgi, son, foto, manba, pres } = h; let s;
  s = yangi('MUQOVA', 'Kirish', 'Homilador ayol bilan hurmatga asoslangan muloqot', 'Salomlashing va savol bering: “Shifokorga borganingizda sizni tinglashmagan payt bo‘lganmi? O‘shanda o‘zingizni qanday his qilgansiz?” 2–3 kishini tinglang.');
  s.addText('I bob · 1.1-mavzu\nAntenatal parvarish', { placeholder: 'sub' }); await foto(s, 'suhbat', 7, 0, 6.33, 7.5, 'Shifokor va homilador ayol suhbatlashmoqda');

  s = yangi('SARLAVHA', 'Kirish', 'Ishonch bo‘lsa, ayol o‘z vaqtida keladi', 'Zanjirni chapdan o‘ngga tushuntiring. Birinchi halqa uzilsa, qolgani ham ishlamaydi. Protokol har tashrifda hurmatli, individual va izchil yordamni talab qiladi.');
  const Z = [['FaHandHoldingHeart', 'Hurmat', 'Ayol o‘zini xavfsiz his qiladi'], ['FaComments', 'Ochiqlik', 'Shikoyatini yashirmaydi'], ['FaCalendarCheck', 'Tashrif', 'Belgilangan kunda keladi'], ['FaShieldAlt', 'Natija', 'Xavf erta aniqlanadi']];
  for (let i = 0; i < 4; i++) { const x = .6 + i * 3.08; quti(s, x, 1.9, 2.85, 3.3); await belgi(s, Z[i][0], x + .93, 2.2, 1); matn(s, Z[i][1], { x: x + .15, y: 3.45, w: 2.55, h: .45, fontSize: 24, bold: true, color: C.text2, align: 'center' }); matn(s, Z[i][2], { x: x + .2, y: 4, w: 2.45, h: .9, fontSize: 18, align: 'center' }); }
  matn(s, 'Protokol talabi: har bir tashrifda hurmatli, individual va izchil yordam.', { x: .6, y: 5.65, w: 12.1, h: .5, fontSize: 20, bold: true, color: C.accent1 }); manba(s, '№180, 12-bet');

  s = yangi('SARLAVHA', 'Tamoyillar', 'Homilador ayolning 5 ta huquqi', 'Har bir huquqni o‘qib, tinglovchidan so‘rang: “Bizda bu bajariladimi?” Ayniqsa rad etish huquqiga to‘xtaling.');
  await foto(s, 'homila', 8.6, 1.7, 4.1, 4.75, 'Tashrifdagi homilador ayol');
  ['Antenatal parvarishdan foydalanish, muassasa va xodimni tanlash', 'O‘zi tushunadigan tilda to‘liq ma’lumot olish', 'Har qanday tekshiruvdan voz kechish yoki kechiktirish', 'O‘zi xohlasa, yaqinini tashrifga jalb qilish', 'Savol berish uchun yetarli vaqt olish'].forEach((t, i) => { const y = 1.7 + i * .97; son(s, i + 1, .6, y, .7); matn(s, t, { x: 1.55, y, w: 6.6, h: .7, fontSize: 20, valign: 'middle' }); }); manba(s, '№180, 12–13-bet');

  s = yangi('SARLAVHA', 'Tamoyillar', 'Hurmatli muloqot 5 tamoyilga tayanadi', 'Har bir tamoyilga o‘z ishxonangizdan bittadan misol keltirishni so‘rang.');
  const T = [['FaLock', 'Maxfiylik', 'Alohida xona, yopiq eshik. Roziliksiz ma’lumot berilmaydi.'], ['FaFileSignature', 'Rozilik', 'Avval tushuntiramiz, keyin tekshiramiz.'], ['FaCommentDots', 'Tushunarli til', 'Atama o‘rniga oddiy so‘z.'], ['FaBalanceScale', 'Hukm qilmaslik', 'Yoshi yoki holati uchun ayblamaymiz.'], ['FaUserFriends', 'Oila ishtiroki', 'Yaqini faqat ayol xohlasa qo‘shiladi.']];
  for (let i = 0; i < 5; i++) { const a = i < 3, x = a ? .6 + i * 4.1 : .6 + (i - 3) * 6.15, w = a ? 3.9 : 5.95, y = a ? 1.65 : 4.2; quti(s, x, y, w, 2.35); await belgi(s, T[i][0], x + .25, y + .25, .75); matn(s, T[i][1], { x: x + 1.2, y: y + .25, w: w - 1.4, h: .75, fontSize: 22, bold: true, color: C.text2, valign: 'middle' }); matn(s, T[i][2], { x: x + .25, y: y + 1.18, w: w - .5, h: 1, fontSize: 18 }); } manba(s, '№180, 10, 12–13-bet · Amaliyot');

  s = yangi('SARLAVHA', 'Tamoyillar', 'Rozilik: 4 savolga javob beramiz', 'Rol o‘yini: bir tinglovchi qon bosimini o‘lchashdan oldin shu to‘rt savolga javob beradi. Rad etgan ayolga bosim o‘tkazilmaydi, qarori hujjatga yoziladi.');
  await foto(s, 'rozilik', .6, 1.7, 4.4, 4.75, 'Bemor hujjatni imzolamoqda');
  ['Nima qilinadi?', 'Nima uchun kerak?', 'Qanday xavfi yoki noqulayligi bor?', 'Natija qanday bo‘ladi, keyin-chi?'].forEach((t, i) => { son(s, i + 1, 5.4, 1.7 + i * .8, .62); matn(s, t, { x: 6.25, y: 1.7 + i * .8, w: 6.4, h: .62, fontSize: 22, valign: 'middle' }); });
  quti(s, 5.4, 5.05, 7.3, 1.4, C.accent6); matn(s, [{ text: 'Ayol rad etsa: ', options: { bold: true, color: C.text2 } }, { text: 'qarorini hurmat qilamiz, sababini so‘raymiz, foydasini yana tushuntiramiz va hujjatga yozamiz.' }], { x: 5.65, y: 5.15, w: 6.8, h: 1.2, fontSize: 18, valign: 'middle' }); manba(s, '№180, 10, 12–13-bet');

  s = yangi('SARLAVHA', 'Texnika', 'Suhbatni 6 qadamda olib boramiz', 'Qadamlarni 1.1-videodagi Nodira va Madina suhbati bilan bog‘lang. Videoni shu yerda ko‘rsatish mumkin.');
  const Q = [['Salomlashing', '“Assalomu alaykum, Madina. Men hamshira Nodiraman.”'], ['Ochiq savol bering', '“Sizni nima tashvishlantiryapti?”'], ['Faol tinglang', 'Ko‘zga qarang, bosh irg‘ang, gapini bo‘lmang.'], ['Qisqa takrorlang', '“Demak, uch kundan beri ko‘nglingiz ayniyapti?”'], ['Qaytarib aytsin', '“O‘zingiz aytib bering-chi.”'], ['Savolga vaqt bering', '“Yana nimani bilmoqchisiz?”']];
  Q.forEach(([a, b], i) => { const x = .6 + i % 3 * 4.1, y = 1.65 + (i / 3 | 0) * 2.55; quti(s, x, y, 3.9, 2.35); son(s, i + 1, x + .25, y + .25, .65, C.text2); matn(s, a, { x: x + 1.05, y: y + .25, w: 2.75, h: .65, fontSize: 20, bold: true, color: C.text2, valign: 'middle' }); matn(s, b, { x: x + .25, y: y + 1.1, w: 3.4, h: 1.1, fontSize: 18 }); }); manba(s, 'Amaliyot');

  s = yangi('SARLAVHA', 'Texnika', 'Atama emas, oddiy so‘z ishlatamiz', 'Tinglovchilar chapdagi atamani ko‘rib, oddiy so‘zini o‘zlari topsin.');
  await foto(s, 'bosim', 8.6, 1.7, 4.1, 4.55, 'Ayolning qon bosimi o‘lchanmoqda', 'left');
  const td = (t, o = {}) => ({ text: t, options: { fontSize: 18, valign: 'middle', color: C.text1, border: [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: .75, color: 'D9CDD0' }, { type: 'none' }], ...o } }), th = t => td(t, { bold: true, color: C.background1, fill: { color: C.text2 } });
  s.addTable([[th('Bunday demang'), th('Bunday deng')], ...[['Gipertenziya', 'Qon bosimingiz baland'], ['Anemiya', 'Kamqonlik bor'], ['Proteinuriya', 'Siydigingizda oqsil bor'], ['Gravidogramma', 'Bola o‘sishi chizmasi'], ['Simptomsiz bakteriuriya', 'Siydikda mikrob bor, og‘riq yo‘q']].map(r => [td(r[0]), td(r[1], { bold: true, color: C.accent1 })])], { x: .6, y: 1.7, w: 7.6, colW: [3.3, 4.3], rowH: .758, objectName: 'Atamalar jadvali' }); manba(s, 'Amaliyot');

  s = yangi('SARLAVHA', 'Xavfsizlik', 'Zo‘ravonlik haqida faqat yakka holda so‘raymiz', 'Savollarni ovoz chiqarib o‘qing. Ayolni qistamang. Suhbat boshida maxfiylikning chegarasini ayting: hayotga xavf bo‘lsa, yordam uchun xabar beriladi.');
  await foto(s, 'qol', .6, 1.7, 4.4, 4.75, 'Tibbiyot xodimi ayolning qo‘lidan tutib dalda bermoqda');
  matn(s, [['Qachon?', 'Birinchi tashrifda yoki ayol yolg‘iz qolgan birinchi imkoniyatda.'], ['Jismoniy', '6 savoldan kamida 1 tasiga “ha” javobi.'], ['Psixologik', 'So‘nggi 12 oyda 1 ta “ha” javobi.'], ['Keyin nima?', 'Mahalla qo‘mitasi mutaxassislariga, kaltaklanish belgisi bo‘lsa, huquqni muhofaza qilish organlariga xabar beriladi.']].flatMap(([a, b], i) => [{ text: a, options: { bold: true, color: C.text2, fontSize: 20, breakLine: true } }, { text: b, options: { fontSize: 18, breakLine: i < 3, paraSpaceAfter: 12 } }]), { x: 5.4, y: 1.7, w: 7.3, h: 4.75 }); manba(s, '№180, 16, 71-bet');

  s = yangi('SARLAVHA', 'Xavfsizlik', 'Bu belgilarda ayol darhol kelishi kerak', 'Ro‘yxatni o‘qib bering, so‘ng bir tinglovchidan ekranga qaramasdan qaytarib aytib berishini so‘rang.');
  [['FaTint', 'Qonli ajralma'], ['FaWater', 'Ko‘p suyuqlik chiqishi, suv ketishi'], ['FaBolt', 'Doimiy bosh og‘rig‘i, ko‘rish buzilishi'], ['FaHandPaper', 'Qo‘l yoki yuzning tez shishishi'], ['FaThermometerFull', 'Harorat 38 °C va undan yuqori'], ['FaExclamationTriangle', 'Qorinda doimiy qattiq og‘riq'], ['FaStopwatch', 'Soatiga 4–5 tadan ortiq qisqarish'], ['FaBaby', '24 haftadan keyin o‘ta faol yoki zaif harakat'], ['FaToilet', '5 martadan ortiq qayt qilish'], ['FaFire', 'Siyishda yonish va og‘riq'], ['FaMedkit', 'Qinda qattiq qichishish, yonish'], ['FaCarCrash', 'Yiqilish yoki zarbada qorin lat yeyishi']].forEach((q, i) => h['b' + i] = q);
  for (let i = 0; i < 12; i++) { const [n, t] = h['b' + i], x = .6 + i % 3 * 4.1, y = 1.65 + (i / 3 | 0) * 1.24; quti(s, x, y, 3.9, 1.06, C.accent6); await belgi(s, n, x + .18, y + .18, .7, C.accent3); matn(s, t, { x: x + 1.05, y: y + .08, w: 2.75, h: .9, fontSize: 16, valign: 'middle' }); } manba(s, '№180, 39–40-bet');

  s = yangi('SARLAVHA', 'Xavfsizlik', '“Tushundingizmi?” deb so‘ramaymiz', 'Bu usul ayolni imtihon qilish emas, o‘zimiz qanday tushuntirganimizni tekshirish ekanini ayting.');
  await foto(s, 'tinglash', 8.2, 1.7, 4.5, 4.75, 'Shifokor va homilador ayol suhbati');
  [['Hamshira', '“Uyda qanday belgi bo‘lsa darhol kelasiz? O‘zingiz aytib bering-chi.”', C.background2], ['Madina', '“Qon ketsa, boshim qattiq og‘risa yoki bola kam qimirlasa.”', C.accent6], ['Hamshira', '“Juda to‘g‘ri. Yana nimani bilmoqchisiz?”', C.background2]].forEach(([a, b, f], i) => { const x = i === 1 ? 1.2 : .6, y = 1.7 + i * 1.65; quti(s, x, y, 6.6, 1.45, f); matn(s, a, { x: x + .3, y: y + .14, w: 6, h: .35, fontSize: 16, bold: true, color: C.text2 }); matn(s, b, { x: x + .3, y: y + .52, w: 6, h: .85, fontSize: 20 }); }); manba(s, 'Amaliyot');

  s = yangi('SARLAVHA', 'Mustahkamlash', 'Masala: eri ayol o‘rniga gapiryapti', 'Guruhga 2 daqiqa bering. Javobni keyingi slaydda oching.');
  await foto(s, 'juft', .6, 1.7, 4.4, 4.75, 'Er-xotin shifokor qabulida', 'left');
  matn(s, 'Madina 9 haftalik homilador, birinchi tashrif. U xavotirda, savollarga qisqa javob beradi. Eri yonida o‘tirib, uning o‘rniga gapiryapti.', { x: 5.4, y: 1.7, w: 7.3, h: 2.3, fontSize: 24 });
  quti(s, 5.4, 4.5, 7.3, 1.95, C.text2); matn(s, 'Hamshira nima qiladi? Birinchi gapini aynan aytib bering.', { x: 5.75, y: 4.6, w: 6.6, h: 1.75, fontSize: 24, bold: true, color: C.background1, valign: 'middle' });

  s = yangi('SARLAVHA', 'Mustahkamlash', 'Javob: avval ayolning o‘zi gapiradi', 'Boshqa to‘g‘ri variantlarni ham qabul qiling. Asosiysi, erini xafa qilmasdan ayolga yakka gaplashish imkonini berish.');
  [['Savolni Madinaga ismi bilan beradi', '“Madina, o‘zingizni qanday his qilyapsiz?”'], ['Erini muloyim yo‘lakka taklif qiladi', '“Ko‘rik vaqtida kutib tursangiz. Bu hamma uchun odatiy tartib.”'], ['Yakka qolganda nozik so‘raydi', 'Kayfiyati, xavotiri va uydagi xavfsizligi haqida.'], ['Madina xohlasa, erini qayta chaqiradi', 'Maslahat va keyingi tashrif sanasini birga eshitadi.']].forEach(([a, b], i) => { const y = 1.7 + i * 1.22; quti(s, .6, y, 12.1, 1.05); son(s, i + 1, .8, y + .18, .7); matn(s, a, { x: 1.75, y, w: 4.7, h: 1.05, fontSize: 20, bold: true, color: C.text2, valign: 'middle' }); matn(s, b, { x: 6.6, y, w: 5.9, h: 1.05, fontSize: 18, valign: 'middle' }); });

  s = yangi('YAKUN', 'Mustahkamlash', 'Eslab qoling', 'Uyga vazifa: ertaga bitta ayol bilan 6 qadamni to‘liq qo‘llash.');
  const E = [['FaHeart', 'Hurmat, maxfiylik va tushunarli til ishonch yaratadi'], ['FaFileSignature', 'Avval tushuntiramiz, keyin tekshiramiz'], ['FaUserShield', 'Zo‘ravonlik haqida faqat yakka holda so‘raymiz'], ['FaComments', '“O‘zingiz aytib bering-chi” deb tekshiramiz']];
  for (let i = 0; i < 4; i++) { const y = 1.75 + i * 1.12; await belgi(s, E[i][0], .6, y, .85, C.accent1); matn(s, E[i][1], { x: 1.8, y, w: 10.8, h: .85, fontSize: 24, color: C.background1, valign: 'middle' }); }
  matn(s, 'Keyingi mavzu: 1.2. Antenatal parvarish tushunchasi, maqsadi va vazifalari', { x: .6, y: 6.45, w: 12.1, h: .45, fontSize: 18, color: C.accent2 });
} };
