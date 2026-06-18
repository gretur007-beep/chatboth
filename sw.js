// AGENT-X Service Worker v1.0
const CACHE = 'agentx-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json'
];

// Install: cache shell assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

// Activate: clean old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch: cache-first untuk assets lokal, network-first untuk API
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // API calls → selalu network (tidak di-cache)
  if (url.hostname.includes('openrouter.ai') ||
      url.hostname.includes('duckduckgo.com') ||
      url.hostname.includes('fonts.googleapis.com') ||
      url.hostname.includes('cdn.jsdelivr.net') ||
      url.hostname.includes('cdn.tailwindcss.com')) {
    e.respondWith(fetch(e.request).catch(() => new Response('Offline', { status: 503 })));
    return;
  }

  // Assets lokal → cache-first
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      });
    })
  );
});
