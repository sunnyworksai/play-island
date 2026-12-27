// Keeps Play Island on the device so it opens without internet.
const CACHE = 'play-island-bad72164ff05';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(file => new Request(file, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(async names => {
      await Promise.all(names.filter(name => name.startsWith('play-island-') && name !== CACHE).map(name => caches.delete(name)));
      await self.clients.claim();
      // The first version cannot refresh itself, so move its open pages to this one.
      if (names.includes('play-island-c59dba271ca5'))
        for (const page of await self.clients.matchAll({type: 'window'})) page.navigate(page.url).catch(() => {});
    }));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  const wanted = event.request.mode === 'navigate' ? './' : event.request;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(wanted)).then(saved => saved || fetch(event.request)));
});
