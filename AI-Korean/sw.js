const CACHE_NAME = 'ai-korean-master-v1-8-search';
const CORE_ASSETS = [
  './', './index.html', './css/style.css?v=8', './js/config.js',
  './js/search.js?v=1', './js/app.js?v=8', './js/install.js?v=2',
  './manifest.json?v=6', './images/bg-korean.jpg',
  './icons/icon-192.png', './icons/icon-512.png',
  './js/book.js?v=1', './data/book1.json', './data/curriculum.json', './data/daily.json', './data/business.json',
  './data/kdrama.json', './data/pronunciation.json', './data/words.json',
  './game/index.html', './game/game-data.js', './game/game-i18n.js',
  './game/game.css?v=10', './game/game.js?v=10'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(CORE_ASSETS.map(path => new Request(path, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('ai-korean-master-') && key !== CACHE_NAME)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const cache = caches.open(CACHE_NAME);
  const network = fetch(request);
  event.waitUntil(network.then(async response => {
    if (response.ok) {
      const copy = response.clone();
      await (await cache).put(request, copy);
    }
  }).catch(() => {}));
  event.respondWith(network.catch(async () => {
    const store = await cache;
    const saved = await store.match(request, { ignoreSearch: request.mode === 'navigate' });
    return saved || Response.error();
  }));
});
