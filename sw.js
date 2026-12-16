// Otomatik üretildi (vite.config.ts → offlineServiceWorker). Elle düzenlemeyin.
const CACHE = 'mythos-ed4351205b7e';
const FILES = ["./","./assets/index-B79e7OpD.css","./assets/index-DUWJwKV4.js","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./manifest.webmanifest"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mythos-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Sayfa açılışı: önce ağ (yeni sürüm varsa gelsin), ağ yoksa önbellekteki oyun.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('./', { cacheName: CACHE, ignoreVary: true })),
    );
    return;
  }
  // Dosyalar: önce önbellek (adları içerik özetiyle değişir), yoksa ağ. ignoreVary: sunucunun "Vary: Origin"
  // başlığı, önbelleğe alınan isteği modül betiği isteğiyle eşleşmez kılmasın.
  event.respondWith(caches.match(req, { cacheName: CACHE, ignoreVary: true }).then((hit) => hit || fetch(req)));
});
