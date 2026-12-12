const prefix = "zad:" + self.registration.scope + ":";
const name = prefix + "2.0.1";
const files = [
  "./",
  "index.html",
  "editor.html",
  "zad.css",
  "zad.js",
  "channels.json",
  "catalog.json",
  "manifest.json",
  ...[
    "logo.webp",
    "192.png",
    "512.png",
    "icons.svg",
    "dawn.svg",
    "amiri-arabic-400-normal.woff2",
    "tajawal-arabic-400-normal.woff2",
    "tajawal-arabic-700-normal.woff2",
  ].map((f) => "assets/" + f),
];
self.oninstall = (e) =>
  e.waitUntil(caches.open(name).then((c) => c.addAll(files)));
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== name) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
self.onfetch = (e) => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(name);
      if (
        ["localhost", "127.0.0.1"].includes(self.location.hostname) &&
        r.url.endsWith("/_review/drafts.json")
      ) {
        try {
          const res = await fetch(r);
          if (res.ok) await cache.put(r, res.clone());
          return res;
        } catch {
          return (await cache.match(r)) || Response.error();
        }
      }
      return (
        (await cache.match(r, { ignoreSearch: r.mode === "navigate" })) ||
        fetch(r)
      );
    })(),
  );
};
