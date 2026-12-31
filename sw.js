const CACHE_NAME = 'muezzin-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.url.includes('api.aladhan.com') || event.request.url.includes('.mp3')) {
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'UPDATE_LIVE_WIDGET') {
    const { prayerName, prayerTime, remainingText } = event.data;
    self.registration.showNotification(`🕌 الصلاة القادمة: ${prayerName} (${prayerTime})`, {
      body: `المتبقي على الأذان: ${remainingText}`,
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: 'muezzin-live-widget',
      renotify: false,
      silent: true,
      ongoing: true
    });
  }
  if (event.data && event.data.type === 'CLOSE_LIVE_WIDGET') {
    self.registration.getNotifications({ tag: 'muezzin-live-widget' }).then(list => {
      list.forEach(n => n.close());
    });
  }
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      if (clientList.length > 0) return clientList[0].focus();
      return clients.openWindow('./index.html');
    })
  );
});
