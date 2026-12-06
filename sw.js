const CACHE_NAME = "fitfolio-rich-romance-v115";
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
  // Cache each file on its own: with addAll, one file that failed to download (e.g. a CDN being
  // unreachable) failed the whole install, so the app had no service worker at all.
  e.waitUntil(caches.open(CACHE_NAME).then((cache) =>
    Promise.all(STATIC_ASSETS.map((url) => cache.add(url).catch((err) => console.warn("not cached:", url, err))))));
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

// Phone notifications (sent by the send-push Edge Function): show them, and open the app on tap
self.addEventListener("push", (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (_) { data = { body: e.data ? e.data.text() : "" }; }
  const title = data.title || "FitFolio";
  e.waitUntil(self.registration.showNotification(title, {
    body: data.body || "",
    tag: data.tag || "fitfolio",
    renotify: true,
    icon: "./assets/icon-192.png",
    badge: "./assets/favicon-32.png",
    data: { url: data.url || "./" }
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = (await self.clients.matchAll({ type: "window", includeUncontrolled: true }))
      .filter((w) => w.url.startsWith(self.registration.scope))
      // the tab the person was last looking at first
      .sort((a, b) => (b.focused - a.focused) || ((b.visibilityState === "visible") - (a.visibilityState === "visible")));
    for (const w of wins) {
      // focus() can be refused (it threw before, so the tap did nothing at all): try the next tab
      try {
        const focused = await w.focus();
        // On Windows, Chrome can "focus" a tab in a minimized/background window without bringing
        // it to the front, so nothing appears. Only count it if the tab really has focus now.
        if (focused && focused.focused) {
          focused.postMessage({ type: "fitfolio-notification-open" });
          return;
        }
      } catch (_) { /* not allowed to focus this one */ }
    }
    // No tab of the app open (or none could be focused): open one; it shows the bell's list
    try { await self.clients.openWindow(target + (target.includes("#") ? "" : "#notifications")); } catch (_) { /* nothing more to do */ }
  })());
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
