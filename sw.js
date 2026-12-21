// Offline support: keeps the app and its files on the phone after the first visit.
// It only runs when the app is served from its own website (for example the Google Play version).
const CACHE = 'duas-v17';
const CORE = ["./", "index.html", "fonts.css", "RoyaltyFree.ttf", "manifest.json", "icon-192.png", "icon-512.png", "fonts/amiri-arabic-400-normal.woff2", "fonts/uthmanic-hafs.woff2", "fonts/amiri-latin-400-normal.woff2", "fonts/aref-ruqaa-arabic-700-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2", "fonts/outfit-latin-400-normal.woff2", "fonts/outfit-latin-500-normal.woff2", "fonts/outfit-latin-700-normal.woff2", "fonts/outfit-latin-ext-400-normal.woff2", "fonts/outfit-latin-ext-500-normal.woff2", "fonts/outfit-latin-ext-700-normal.woff2", "bg/tulips-t.jpg", "bg/leaves-t.jpg", "bg/lake-t.jpg", "bg/beach-t.jpg", "bg/mountains-t.jpg", "bg/candle-t.jpg", "bg/kaaba-t.jpg", "bg/minaret-t.jpg", "bg/arches-t.jpg", "bg/roses-t.jpg", "bg/bouquet-t.jpg", "bg/blossom-t.jpg", "bg/forest-t.jpg", "bg/oak-t.jpg", "bg/seaclouds-t.jpg", "bg/sky-t.jpg", "bg/dusk-t.jpg", "bg/storm-t.jpg", "bg/stars-t.jpg", "bg/moon-t.jpg"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // The page itself: try the network first so updates arrive, fall back to the saved copy offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return r; }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  // Everything else (fonts, photos): use the saved copy, and save new files the first time they load.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })));
});
