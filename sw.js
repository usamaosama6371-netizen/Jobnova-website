/* RobloxBuddy: self-destructing service worker.
   Replaces the old Jobnova PWA service worker: clears every cache,
   unregisters itself and reloads open pages so visitors get the
   fresh RobloxBuddy site (with the Golden Egg Runner game). */
self.addEventListener('install', function (event) {
  self.skipWaiting();
});
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try {
      var keys = await caches.keys();
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    } catch (e) {}
    try { await self.registration.unregister(); } catch (e) {}
    try {
      var clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach(function (client) {
        if ('navigate' in client) client.navigate(client.url);
      });
    } catch (e) {}
  })());
});
self.addEventListener('fetch', function (event) {
  /* Always go to network; never serve stale cached pages. */
  event.respondWith(fetch(event.request));
});
