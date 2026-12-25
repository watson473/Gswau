// GSWAU service worker. It keeps one file on the device: the "You are offline" page.
// Pages always come from the network. Nothing else is handled here, so sign-in, courses, audio,
// Supabase, Kit and Gumroad requests go straight to the internet and are never stored.
//
// Change VERSION whenever offline.html changes (a test checks this). The new version replaces the
// old one and deletes what it stored.
// To remove this worker from people's phones, see docs/app/HOW-TO-UNDO.md.
const VERSION = "2422f0540465";
const CACHE_PREFIX = "gswau-";
const CACHE = CACHE_PREFIX + VERSION;
const OFFLINE_PAGE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_PAGE, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.mode !== "navigate" || request.method !== "GET") return;
  event.respondWith(
    fetch(request).catch(async () => (await caches.match(OFFLINE_PAGE)) ?? Response.error()),
  );
});
