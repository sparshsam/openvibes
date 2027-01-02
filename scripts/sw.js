self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(version).then((cache) => cache.addAll(files))),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      await self.clients.claim();
      for (const k of await caches.keys())
        if (k.startsWith("openvibes-") && k !== version) await caches.delete(k);
    })(),
  ),
);
async function serve(path) {
  const cache = await caches.open(version);
  const hit = await cache.match(path);
  if (hit) return hit;
  const res = await fetch(path);
  const type = res.headers.get("content-type") ?? "";
  if (
    optional.includes(path) &&
    res.ok &&
    !res.redirected &&
    (res.type === "basic" || res.type === "default") &&
    /^\s*(?:text\/plain|(?:text|application)\/(?:x-)?javascript)\b/i.test(type)
  ) {
    try {
      await cache.put(path, res.clone());
    } catch {
      /* Storage pressure must not interrupt an online session. */
    }
  }
  return res;
}
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== "GET")
    return;
  const aliases = { "/privacy": "/privacy.html", "/terms": "/terms.html" };
  const path =
    url.pathname === "/"
      ? "/index.html"
      : (aliases[url.pathname] ?? url.pathname);
  if (files.includes(path) || optional.includes(path))
    event.respondWith(serve(path));
});
self.addEventListener("message", (e) => {
  if (e.data === "skip-waiting") void self.skipWaiting();
  if (e.data === "keep-scenes")
    e.waitUntil(
      Promise.allSettled(
        optional.filter((p) => p.startsWith("/assets/scenes-")).map(serve),
      ),
    );
});
