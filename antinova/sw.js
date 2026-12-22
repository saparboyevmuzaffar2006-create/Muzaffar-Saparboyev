/* Avval tarmoq, internet yo'q bo'lsa keshdagi nusxa. Video (Range so'rovlar) keshlanmaydi. */
const C = 'antinova-2', CORE = ['./', 'index.html', 'kirish.html', 'site/site.css', 'site/site.js', 'site/home.webp', 'site/phone.webp', 'site/admin.webp', 'login.js', 'manifest.webmanifest', 'icons/192.png', 'shared/data.js', 'shared/calc.js', 'shared/font.css', 'vendor/hash.js', 'vendor/manrope-latin-wght-normal.woff2', 'vendor/manrope-latin-ext-wght-normal.woff2', 'admin/index.html', 'admin/app.js', 'admin/style.css', 'student/index.html', 'student/app.js', 'student/style.css'];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('antinova-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range') || u.pathname.endsWith('.mp4')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
