// Site dosyaları: önce ağ, ağ yoksa önbellek. Harita ve cami istekleri önbelleğe alınmaz.
const AD = 'yakin-cami-14';
const DOSYALAR = ['./', 'manifest.json', 'gizlilik.html', 'harita.js', 'camiler.json', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('yakin-cami-') && x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // no-cache: tarayıcı önbelleğini beklemeden sunucuda yeni sürüm var mı diye sorar (değişmediyse yeniden indirmez)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(y => {
    if (y.ok) { const kopya = y.clone(); e.waitUntil(caches.open(AD).then(c => c.put(e.request, kopya))); }
    return y;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
