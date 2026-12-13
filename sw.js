const hashes = {
  "specials.js": "97d178528d9880640718c8a9c24ced0ddf14a1ca41453527fdde300f66d0768d",
  "apple-touch-icon.png": "3662f39d730e19791235664aa4ee71e7d7a22519f0437aa3c72ce7ac49126114",
  "index.html": "e252212296d6bdda772a32e3b7b11a2a4101d779add2f8cdd457ac8044779c50",
  "manifest.json": "f76eb7e9575268ea36a600f6234009f0f41ce0993cc56f1dd3bb0aa4e533f08f",
  "PRAYERS.md": "4f9559a709d36a093fd990079dbe5887b4b5064b936c045df00d2e0049a91121",
  "SOURCES.md": "c29cb9b6f44db058864d703d2def4eb34de7366b76a404ac40c32aaf9b0a11e7",
  "zad.css": "f0063540b0ae3d672c1369177b02ef928d9621d8b9c7c183b70af4bc15efd7dd",
  "time.js": "67a105b1ae59c54416a72cbd8ce265e7ddb4a949b8362420e2a75a2e8640654a",
  "welcome.js": "e99c92e31c8517f28901b4fe4c6e0d63e729d13d868be93aa9d010ad7af2d3fc",
  "hijri.js": "bd6331685959344a80f0da0d1c81106729069cf729bc3b1371f18a8dd4fc21b8",
  "zad.js": "192232d7804a648b0e395f603b2d2f78ded07c65135c0221b01358101f36c3ed",
  "assets/192.png": "fb7f0fc3aa216dcf843d8f2b95b52bc1bb31ab92e9ecdf3ddfe610fc1905bd3f",
  "assets/512.png": "7015d45b5da6fe45a6ff955ad5ad2d7b61ae1a31077ef07bfc1a1be141cd0c78",
  "assets/logo.webp": "8273248b0aec23afdd87c3af6bbe970cb7959ea60272925cba6a448c2175cf44",
  "assets/dawn.svg": "1219ec04e90231a08b9fa60d7250dd660c516f39177ef0ba05ec814a0db212d7",
  "assets/icons.svg": "17f77aa6b08e75985832098f1afe4bf32226cece564c850cec5c947d3739abaa",
  "assets/adhan.js": "dbfd096b64c96f67e6276b97eeda3d970bd27e60621b1fd4efb7ffb6f71006e4",
  "assets/adhan.txt": "60ff1bbadcc093e0d224364b6ed1a439e9b8f8f05a4dd59c45c91d340b728136",
  "assets/amiri.txt": "1833b55414d413b07e5b4ea64710c2832ad4cb2a24484d30febdf992819b09ed",
  "assets/tajawal.txt": "18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3",
  "assets/lucide.txt": "b495047bd93a9b06913511076f504daba17d5bbeb3e0650f3bb53a4220329c57",
  "assets/amiri-arabic-400-normal.woff2": "9abf8a10b4a2f27b698740522c9beec9ded7728aeef0738ac0d6e175bf6249d7",
  "assets/tajawal-arabic-400-normal.woff2": "6c9081fd00db08800850fa7d214593aa94992be5159e97557aa60197252cb95a",
  "assets/tajawal-arabic-700-normal.woff2": "fa5e72326681abee3a4952be582e1c2c2abb27932ef262610c078ce89541f919",
  "assets/calls/direct.mp3": "6a948631e14e1a3f83ef2157956e0d6419efd43e7ba887f5ed3012848d824371"
};
// End offline manifest
const prefix = "zad:" + self.registration.scope + ":";
const files = Object.keys(hashes);
async function digest(bytes) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2,"0")).join("");
}
const version = digest(new TextEncoder().encode(JSON.stringify(hashes)))
  .then(hash => prefix + "13:" + hash);

async function send(data) {
  const windows = await self.clients.matchAll({type:"window",includeUncontrolled:true});
  for (const client of windows)
    if (client.url.startsWith(self.registration.scope))
      client.postMessage({offline13:data});
}
async function ensure(cache,path,repair,report) {
  const url = new URL(path,self.registration.scope).href;
  const cached = await cache.match(url,{ignoreVary:true});
  if (cached && await digest(await cached.arrayBuffer()) === hashes[path]) return;
  if (!repair) throw Error("ملف مفقود أو غير مطابق");
  // Some static hosts redirect index.html to the directory. Request it directly.
  const source = path === "index.html" ? self.registration.scope : url;
  for (let n=0; n<3; n++) {
    const abort = new AbortController();
    const timeout = setTimeout(()=>abort.abort(),20000);
    try {
      const response = await fetch(source,{credentials:"same-origin",cache:"no-store",
        redirect:"manual",signal:abort.signal});
      if (response.type === "opaqueredirect") throw Error("تحويل إلى صفحة أخرى • تحقّق من تسجيل الدخول");
      if (response.status !== 200) throw Error("HTTP "+response.status);
      // Consume one stream only. Avoid leaving a cloned response queued in WebKit.
      const bytes = await response.arrayBuffer();
      if (await digest(bytes) !== hashes[path]) throw Error("عدم تطابق SHA-256");
      const headers = new Headers();
      for (const h of ["content-type","content-security-policy","x-content-type-options"])
        if (response.headers.has(h)) headers.set(h,response.headers.get(h));
      await cache.put(url,new Response(bytes,{headers}));
      const stored = await cache.match(url);
      if (!stored || await digest(await stored.arrayBuffer()) !== hashes[path])
        throw Error("تعذّرت قراءة الملف بعد الحفظ");
      return;
    } catch(err) {
      if (n===2 || ["QuotaExceededError","SecurityError"].includes(err.name) ||
          /HTTP 40|تحويل/.test(err.message)) throw err;
      await report({retry:n+1,path});
      await new Promise(resolve=>setTimeout(resolve,700*(n+1)));
    } finally {clearTimeout(timeout);}
  }
}
async function verify(repair,report) {
  let done=0, current="Cache Storage";
  const update = extra=>report({done,total:files.length,path:current,...extra});
  try {
    const cache=await caches.open(await version);
    for (const path of files) {
      current=path;
      await update({});
      await ensure(cache,path,repair,update);
      done++;
    }
    await update({});
  } catch(err) {
    await update({failure:err.name+" • "+err.message});
    throw err;
  }
}
self.oninstall = e => e.waitUntil((async()=>{
  await verify(true,data=>send(data).catch(()=>{}));
  await self.skipWaiting();
})());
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
      if (response && file.endsWith(".mp3")) {
        // Safari probes bytes 0-1 and follows up with a seek or an open range.
        const bytes=await response.arrayBuffer(), size=bytes.byteLength;
        const headers={"Content-Type":"audio/mpeg","Accept-Ranges":"bytes","Content-Length":String(size)};
        const range=/^bytes=(\d*)-(\d*)$/i.exec(r.headers.get("Range")||"");
        if (!range || (!range[1]&&!range[2])) return new Response(bytes,{headers});
        const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
        const end=range[1]&&range[2]?Math.min(size-1,Number(range[2])):size-1;
        if (start>end) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
        headers["Content-Length"]=String(end-start+1);
        headers["Content-Range"]="bytes "+start+"-"+end+"/"+size;
        return new Response(bytes.slice(start,end+1),{status:206,headers});
      }
      if (response) return response;
    } catch { /* Storage disabled. Allow online use. */ }
    return fetch(r);
  })());
};
self.onmessage = e => {
  const port=e.ports[0];
  if (!["offline-check","offline-repair"].includes(e.data) || !port) return;
  e.waitUntil(verify(e.data==="offline-repair",data=>port.postMessage(data)).then(
    ()=>port.postMessage(true),()=>port.postMessage(false)));
};
