const CACHE_NAME = "ypg-ministry-v32";
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/style.css",
  "/site.js",
  "/manifest.webmanifest",
  "/image-14.jpg",
  "/offline.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Always fetch HTML navigation directly from the network. Do not store pages:
  // this prevents outdated page content from being replayed after navigation.
  if (request.mode === "navigate") {
    event.respondWith(fetch(new Request(request, { cache: "no-store" })).catch(async () =>
      (await caches.match("/offline.html")) || Response.error()
    ));
    return;
  }

  const isCodeAsset = request.destination === "script" || request.destination === "style" ||
    /\.(?:js|css)(?:\?|$)/i.test(url.pathname + url.search);
  if (isCodeAsset) {
    event.respondWith(fetch(new Request(request, { cache: "no-store" })).catch(async () =>
      (await caches.match(request)) || Response.error()
    ));
    return;
  }

  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
    }
    return response;
  })));
});

// Push delivery requires a push subscription and a trusted server-side sender.
self.addEventListener("push", (event) => {
  let data = { title: "Ministry of Communication, Digital Technology and Innovation", body: "There is a new official Ministry update.", url: "/newsroom.html" };
  try { if (event.data) data = { ...data, ...event.data.json() }; } catch (_) {}
  event.waitUntil(self.registration.showNotification(data.title || "Ministry of Communications YPG", {
    body: data.body || "There is a new ministry update.",
    icon: "/image-14.jpg",
    badge: "/image-14.jpg",
    data: { url: data.url || "/newsroom.html" }
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "/newsroom.html", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
    const existing = clients.find((client) => client.url === target);
    if (existing && "focus" in existing) return existing.focus();
    if (self.clients.openWindow) return self.clients.openWindow(target);
  }));
});
