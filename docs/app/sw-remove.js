// Self-removing GSWAU service worker. Copy this over public/sw.js to take the worker off every
// phone: each device picks it up on its next visit, deletes what was stored and unregisters.
// Keep it at /sw.js for a few months, because people come back at different times.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith("gswau-")).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.registration.unregister()),
  );
});
