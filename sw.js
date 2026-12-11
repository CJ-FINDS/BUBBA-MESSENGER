const V = "chat-v4";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  const own = u.origin === location.origin, lib = u.hostname === "www.gstatic.com";
  if (!own && !lib) return;                       // Firebase data calls go straight to the network
  if (lib) {                                      // Firebase scripts: cache so the app opens offline
    e.respondWith(caches.match(r).then(h => h || fetch(r).then(res => {
      const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res;
    })));
    return;
  }
  e.respondWith(fetch(r).then(res => {            // own files: network first, cache as fallback
    const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res;
  }).catch(() => caches.match(r).then(h => h || caches.match("./index.html"))));
});
