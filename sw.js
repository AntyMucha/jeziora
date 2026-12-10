// Mapa działa bez internetu: pliki są w pamięci telefonu, a przy połączeniu pobiera się nowsza wersja.
const CACHE = 'jeziora-v4';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'sat/duze_o01.jpg',
  'sat/duze_o04.jpg',
  'sat/duze_o05.jpg',
  'sat/duze_o06.jpg',
  'sat/duze_o07.jpg',
  'sat/duze_o08.jpg',
  'sat/duze_o09.jpg',
  'sat/duze_o10.jpg',
  'sat/duze_o11.jpg',
  'sat/duze_o12.jpg',
  'sat/duze_o13.jpg',
  'sat/duze_o14.jpg',
  'sat/duze_o15.jpg',
  'sat/duze_o16.jpg',
  'sat/duze_o17.jpg',
  'sat/duze_o18.jpg',
  'sat/duze_o19.jpg',
  'sat/duze_o20.jpg',
  'sat/duze_o21.jpg',
  'sat/duze_o22.jpg',
  'sat/male_o02.jpg',
  'sat/male_o03.jpg',
  'sat/male_o23.jpg',
  'sat/male_o24.jpg',
  'sat/male_o25.jpg',
  'sat/male_o26.jpg',
  'sat/male_o27.jpg',
  'sat/male_o28.jpg',
  'sat/male_o29.jpg',
  'sat/male_o30.jpg',
  'sat/male_o31.jpg',
  'sat/male_o32.jpg',
  'sat/male_o33.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(key, { ignoreSearch: true });
    // Zdjęcia się nie zmieniają: z pamięci, bez ponownego pobierania przy każdym otwarciu.
    if (hit && url.pathname.includes('/sat/')) return hit;
    const fresh = fetch(e.request).then(r => { if (r.ok) cache.put(key, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(fresh); return hit; }
    return (await fresh) || new Response('Brak połączenia', { status: 503 });
  }));
});
