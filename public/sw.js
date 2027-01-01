const CACHE_NAME = "sagara-wisman-v3";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET"
    || url.origin !== self.location.origin
    || url.pathname.startsWith("/api/")
    || !/\.(?:css|js|png|jpe?g|webp|svg|woff2?)$/i.test(url.pathname)
  ) return;
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    })),
  );
});

self.addEventListener("push", (event) => {
  if (!event.data) return;
  let notification;
  try {
    notification = event.data.json();
  } catch {
    notification = { title: "Informasi perjalanan", body: event.data.text() };
  }
  event.waitUntil(self.registration.showNotification(notification.title || "SAGARA", {
    body: notification.body || "Ada informasi wisata terbaru.",
    icon: "/favicon.ico",
    data: { url: notification.url || "/visitor" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/visitor", self.location.origin);
  if (target.origin !== self.location.origin || !target.pathname.startsWith("/visitor")) return;
  event.waitUntil(self.clients.openWindow(target.href));
});
