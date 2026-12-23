import { loadAll } from './assets.js';
const b = document.getElementById('play');
loadAll(k => b.textContent = `Yuklanmoqda ${Math.round(k * 100)}%`).then(() => import('./main.js')).then(m => m.tayyorla).catch(e => { console.error(e); b.textContent = location.protocol === 'file:' ? 'Faylni server orqali oching' : 'Yuklab bo‘lmadi. Qayta oching'; });
