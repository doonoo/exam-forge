// Service worker: makes the whole site work offline after the first visit.
// Bump VERSION whenever you change any file, so installed copies pick up the update.
const VERSION = "exam-forge-v1.24.1";
const PRECACHE = [
  "./",
  "./index.html",
  "./exams.js",
  "./manifest.webmanifest",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/apple-touch-icon.png",
  "./assets/fonts/space-grotesk-latin-400-normal.woff2",
  "./assets/fonts/space-grotesk-latin-500-normal.woff2",
  "./assets/fonts/space-grotesk-latin-600-normal.woff2",
  "./assets/fonts/space-grotesk-latin-700-normal.woff2",
  "./assets/fonts/jetbrains-mono-latin-400-normal.woff2",
  "./assets/fonts/jetbrains-mono-latin-600-normal.woff2",
  "./assets/fonts/jetbrains-mono-latin-700-normal.woff2",
  // exams: add each new exam's page here
  "./exams/network-plus-n10-009/index.html",
  "./exams/a-plus-core1-220-1201/index.html",
  "./exams/a-plus-core2-220-1202/index.html",
  "./exams/security-plus-sy0-801/index.html"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("exam-forge-") && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Everything else: cache first (instant + offline), then refresh the cached copy in the background.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Pages: network first, so an update shows up on the next visit; the cached copy is the offline fallback.
  if (req.mode === "navigate") {
    e.respondWith(caches.open(VERSION).then(async cache => {
      try { const res = await fetch(req, { cache: "no-cache" }); if (res && res.ok) { cache.put(req, res.clone()); return res; } throw 0; }
      catch (_) { return (await cache.match(req, { ignoreSearch: true })) || (await cache.match("./index.html")) || Response.error(); }
    }));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    if (res) return res;
    if (req.mode === "navigate") return (await cache.match("./index.html")) || Response.error();
    return Response.error();
  }));
});
