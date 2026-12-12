const prefix = "zad:" + self.registration.scope + ":";
const name = prefix + "11.0.0";
const files = [
  "./",
  "index.html",
  "zad.css",
  "zad.js",
  "time.js",
  "hijri.js",
  "welcome.js",
  "reader.js",
  "khatmah.js",
  "data/divisions.json",
  "assets/quran-meta.txt",
  "assets/cc-by-sa.txt",
  "assets/adhan.txt",
  "assets/amiri.txt",
  "assets/tajawal.txt",
  "assets/lucide.txt",
  "data/warsh.json",
  "PRAYERS.md",
  "review.json",
  "SOURCES.md",
  "manifest.json",
  "data/quran.json",
  "data/hisn.json",
  "data/index.json",
  ...[
    "logo.webp",
    "192.png",
    "512.png",
    "icons.svg",
    "dawn.svg",
    "adhan.js",
    "amiri-arabic-400-normal.woff2",
    "tajawal-arabic-400-normal.woff2",
    "tajawal-arabic-700-normal.woff2",
  ].map((f) => "assets/" + f),
];
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) =>
        c.addAll(files.map((f) => new Request(f, { cache: "reload" }))),
      ),
  );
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
      return (
        (await cache.match(r, { ignoreSearch: r.mode === "navigate" })) ||
        fetch(r)
      );
    })(),
  );
};
self.onmessage = (e) => {
  if (e.data === "offline-check")
    e.waitUntil(
      (async () => {
        const cache = await caches.open(name);
        const list = new Set((await cache.keys()).map((r) => r.url));
        e.ports[0].postMessage(
          files.every((f) =>
            list.has(new URL(f, self.registration.scope).href),
          ),
        );
      })(),
    );
};
