const CACHE_PREFIX = "odoback-static-";
const CACHE = `${CACHE_PREFIX}${new URL(self.location.href).searchParams.get("v") ?? "1"}`;
const STATIC_PREFIX = "/_app/immutable/";
const PAGE_PATH = "/";

async function openCache() {
  return caches.open(CACHE);
}

function isCacheablePage(response) {
  return (
    response.ok &&
    !response.redirected &&
    new URL(response.url).pathname === PAGE_PATH &&
    response.headers.get("content-type")?.includes("text/html")
  );
}

async function fetchPage(cache, request) {
  const response = await fetch(request, { cache: "no-store" });
  if (isCacheablePage(response)) {
    await cache.put(PAGE_PATH, response.clone());
  } else {
    await cache.delete(PAGE_PATH);
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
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
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.method !== "GET") {
    if (url.pathname === PAGE_PATH || url.pathname === "/login") {
      event.waitUntil(
        openCache()
          .then((cache) => cache.delete(PAGE_PATH))
          .catch(() => undefined),
      );
    }
    return;
  }

  // Serve the last authenticated page immediately, then refresh it in the background.
  if (request.mode === "navigate" && url.pathname === PAGE_PATH) {
    event.respondWith(
      (async () => {
        const cache = await openCache();
        const cached = await cache.match(PAGE_PATH);
        if (cached) {
          event.waitUntil(fetchPage(cache, request).catch(() => undefined));
          return cached;
        }
        return fetchPage(cache, request);
      })(),
    );
    return;
  }

  if (!url.pathname.startsWith(STATIC_PREFIX)) return;

  // Content-hashed chunks are immutable; cache-first avoids re-downloading them.
  event.respondWith(
    (async () => {
      const cache = await openCache();
      const cached = await cache.match(request);
      if (cached) return cached;

      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })(),
  );
});
