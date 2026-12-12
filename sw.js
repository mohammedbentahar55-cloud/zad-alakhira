const hashes = {
  "index.html": "c6b269e6249ad434e531bd75196e9c9e133d183dc5e38b79757f526b44f41861",
  "manifest.json": "f76eb7e9575268ea36a600f6234009f0f41ce0993cc56f1dd3bb0aa4e533f08f",
  "review.json": "9c9254a98e13dcc9e5333e1cccba1ea14d0b55570dba991ad6dca3cb7aa54c3c",
  "PRAYERS.md": "4f9559a709d36a093fd990079dbe5887b4b5064b936c045df00d2e0049a91121",
  "SOURCES.md": "420258117840b813b9fdade36433ec2f8f5254932d2248274f13406b3d69fef1",
  "zad.css": "df892b5815fc3412a157cd7813eb4c68a956cf491a5017f0f314b43380acbc2b",
  "time.js": "1d774051fe766affeb46b82bc992e48d708b345797e476066de47c2ad1e18885",
  "welcome.js": "89cae7c3e082bdbd45820d0ca50e910b2925b57ee3a4505df8b354b6e3687cbb",
  "hijri.js": "50d29ac5b62ed94f71714d4ec3512b894805fb3ec95a5386f4b50e738e2a3169",
  "reader.js": "b2931bb304a9d8dcab399c78acb65a65cf8f4d02aedb377852c26a313d02ce44",
  "khatmah.js": "a83d9635a87403fd94dc5fcde806d346dd01b6296f58cdc2a4268af29fdceb8a",
  "zad.js": "d860e7823bd2745fc6933f3dff3ab45a7279d2ec5dceb8d2b7483818fb5752ad",
  "assets/192.png": "fb7f0fc3aa216dcf843d8f2b95b52bc1bb31ab92e9ecdf3ddfe610fc1905bd3f",
  "assets/512.png": "7015d45b5da6fe45a6ff955ad5ad2d7b61ae1a31077ef07bfc1a1be141cd0c78",
  "assets/logo.webp": "8273248b0aec23afdd87c3af6bbe970cb7959ea60272925cba6a448c2175cf44",
  "assets/dawn.svg": "1219ec04e90231a08b9fa60d7250dd660c516f39177ef0ba05ec814a0db212d7",
  "assets/icons.svg": "17f77aa6b08e75985832098f1afe4bf32226cece564c850cec5c947d3739abaa",
  "assets/adhan.js": "dbfd096b64c96f67e6276b97eeda3d970bd27e60621b1fd4efb7ffb6f71006e4",
  "assets/adhan.txt": "60ff1bbadcc093e0d224364b6ed1a439e9b8f8f05a4dd59c45c91d340b728136",
  "assets/amiri.txt": "1833b55414d413b07e5b4ea64710c2832ad4cb2a24484d30febdf992819b09ed",
  "assets/tajawal.txt": "18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3",
  "assets/quran-meta.txt": "be86fd2adaf7924b2670cb20ef8984f72fc83ae1eae8bd1abc91b33bbab54381",
  "assets/lucide.txt": "b495047bd93a9b06913511076f504daba17d5bbeb3e0650f3bb53a4220329c57",
  "assets/cc-by-sa.txt": "7abe19ec9bb73b36141b999b861d24ad855e808bafe0f81e84cce28556f6c297",
  "assets/amiri-arabic-400-normal.woff2": "9abf8a10b4a2f27b698740522c9beec9ded7728aeef0738ac0d6e175bf6249d7",
  "assets/tajawal-arabic-400-normal.woff2": "6c9081fd00db08800850fa7d214593aa94992be5159e97557aa60197252cb95a",
  "assets/tajawal-arabic-700-normal.woff2": "fa5e72326681abee3a4952be582e1c2c2abb27932ef262610c078ce89541f919",
  "data/quran.json": "0bc0d21fb34ce59c471482bbdf13a5715679b54f907df2182c46c5687bc91745",
  "data/warsh.json": "f587d8d7a239a60e13b9e9241f978d4f1acc4fa657569ab93e80579855eff73a",
  "data/index.json": "168ba6303c5ba9f6ab2729b790738515a8eda5eaeacf307efc5f60f57b41650b",
  "data/divisions.json": "4ad1f375e3c4217eecc56fd8186c1889ac57188276c9cd2ebba1915d5f22991d",
  "data/hisn.json": "966032f06dba8275b82d74369e858d09f8683e20c15988e7da74b81fe84bf7e8"
};
// End offline manifest
const prefix = "zad:" + self.registration.scope + ":";
const files = Object.keys(hashes);
async function digest(bytes) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2,"0")).join("");
}
const version = digest(new TextEncoder().encode(JSON.stringify(hashes)))
  .then(hash => prefix + "12:" + hash);

async function verify(repair) {
  const cache = await caches.open(await version);
  // Bound simultaneous requests on mobile. Never cache a gateway sign-in page.
  for (let i = 0; i < files.length; i += 4) {
    await Promise.all(files.slice(i,i+4).map(async path => {
      const request = new Request(new URL(path,self.registration.scope), {
        cache: "no-store", credentials: "same-origin", redirect: "error"
      });
      const cached = await cache.match(request, {ignoreVary:true});
      if (cached && await digest(await cached.arrayBuffer()) === hashes[path]) return;
      if (!repair) throw Error(path);
      const response = await fetch(request);
      if (response.status !== 200 ||
          await digest(await response.clone().arrayBuffer()) !== hashes[path])
        throw Error("Offline asset failed verification: " + path);
      await cache.put(request,response);
    }));
  }
}
self.oninstall = e => e.waitUntil(verify(true));
self.onactivate = e => e.waitUntil((async () => {
  const current = await version;
  for (const key of await caches.keys())
    if (key.startsWith(prefix) && key !== current) await caches.delete(key);
  await self.clients.claim();
})());
self.onfetch = e => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  const path = new URL(r.url).pathname.slice(new URL(self.registration.scope).pathname.length);
  const file = !path && r.mode === "navigate" ? "index.html" : path;
  if (!Object.prototype.hasOwnProperty.call(hashes,file)) return;
  e.respondWith((async () => {
    try {
      const cache = await caches.open(await version);
      const response = await cache.match(file,{ignoreVary:true});
      if (response) return response;
    } catch { /* Storage disabled. Allow online use. */ }
    return fetch(r);
  })());
};
self.onmessage = e => {
  if (!["offline-check","offline-repair"].includes(e.data) || !e.ports[0]) return;
  e.waitUntil(verify(e.data === "offline-repair").then(
    () => e.ports[0].postMessage(true),
    err => { console.warn("Offline check",err); e.ports[0].postMessage(false); }
  ));
};
