const CACHE_NAME = "bhajiwala-customer-static-v3";
const OFFLINE_URL = "/offline.html";
const STATIC_PATH = /^\/_next\/static\//;
const PUBLIC_ASSET = /\.(?:css|js|png|jpe?g|webp|svg|ico|woff2?|json)$/i;
const RIDER_ANIMATION = "/animations/delivery-rider.json";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll([
      OFFLINE_URL,
      "/manifest.webmanifest",
      RIDER_ANIMATION,
      "/icons/bhajiwala-192.png",
      "/icons/bhajiwala-512.png",
      "/icons/apple-touch-icon.png",
      "/favicon.png",
    ])).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("bhajiwala-customer-") && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => caches.open(CACHE_NAME))
      .then(async (cache) => {
        const required = new Set([
          OFFLINE_URL,
          "/manifest.webmanifest",
          RIDER_ANIMATION,
          "/icons/bhajiwala-192.png",
          "/icons/bhajiwala-512.png",
          "/icons/apple-touch-icon.png",
          "/favicon.png",
        ]);
        const entries = await cache.keys();
        await Promise.all(entries.filter((request) => !required.has(new URL(request.url).pathname)).map((request) => cache.delete(request)));
        await cache.addAll([...required]);
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/socket.io/") || url.pathname.includes("/tracking")) return;

  if (STATIC_PATH.test(url.pathname)) {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() =>
        caches.open(CACHE_NAME).then((cache) => cache.match(request)).then((cached) =>
          cached || Response.error()
        )
      )
    );
    return;
  }

  if (PUBLIC_ASSET.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((response) => {
        if (response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      }))
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
  }
});
