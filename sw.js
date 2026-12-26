// Site dosyaları: telefondaki kopya hemen açılır, yenisi arkada indirilip bir sonraki açılışta görünür. Harita ve cami istekleri önbelleğe alınmaz.
const AD = 'yakin-cami-17';
const DOSYALAR = ['./', 'manifest.json', 'gizlilik.html', 'harita.js', 'camiler.json', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(DOSYALAR.map(d => new Request(d, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('yakin-cami-') && x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // no-cache: tarayıcı önbelleğini beklemeden sunucuda yeni sürüm var mı diye sorar (değişmediyse yeniden indirmez)
  const ag = caches.open(AD).then(c => fetch(e.request, { cache: 'no-cache' }).then(async y => {
    if (y.ok) await c.put(e.request, y.clone()).catch(() => {}); // depolama doluysa sayfa yine açılsın
    return y;
  }));
  e.waitUntil(ag.catch(() => {}));
  e.respondWith(caches.open(AD).then(c => c.match(e.request, { ignoreSearch: true })).then(k => k || ag)
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
