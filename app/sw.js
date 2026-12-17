// iPad 版（ホーム画面の Web アプリ）を、ネットなしでも起動できるようにする。
// 新しい版は裏で取り込んでおき、画面の「新しい版にする」を押した時だけ入れ替える（本番中に勝手に変わらない）。
var VERSION = '0.13.0';
var CACHE = 'pondashi-' + VERSION;
var FILES = [
  './',
  'index.html',
  'style.css',
  'cue-engine.js',
  'store.js',
  'audio-engine.js',
  'backup.js',
  'key-detect.js',
  'app.js',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('pondashi-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('message', function (e) {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(req);
    });
  }));
});
