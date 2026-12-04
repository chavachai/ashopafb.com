const CACHE_NAME = "fitfolio-rich-romance-v62";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./app.js",
  "./client-picker.js",
  "./i18n-phrases.js",
  "./placard.js",
  "./client-fields.js",
  "./remote-intake.js",
  "./backup.js",
  "./notifications.js",
  "./theme.css",
  "./manifest.json",
  "./assets/logo-login.png",
  "./assets/favicon-32.png",
  "./assets/icon-192.png",
  "https://unpkg.com/dexie@4.4.7/dist/dexie.min.js",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.min.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);

  // Never cache database/API traffic: sync must always talk to the live database.
  if (url.hostname.endsWith(".supabase.co")) return;

  // All of the app's own code and pages: network first, so updates arrive immediately,
  // falling back to the cached copy when offline. (Before, remote-intake.js was
  // served from an old cache and could run outdated code.)
  const isOwnCode =
    url.origin === self.location.origin &&
    (url.pathname.endsWith("/") || /\.(html|js|json|css)$/.test(url.pathname));

  if (isOwnCode) {
    e.respondWith(
      // cache: "no-cache" — always check with the server, so a short-lived browser HTTP cache
      // can't hand back yesterday's app.js after an update
      fetch(e.request, { cache: "no-cache" })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        if (res && res.ok && (e.request.url.startsWith("https://fonts.") || url.origin === self.location.origin)) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
        }
        return res;
      });
    })
  );
});
