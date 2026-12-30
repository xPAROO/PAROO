// Caching: obrazki od razu z pamięci (i odświeżane w tle), reszta najpierw z sieci
const CACHE = "paroo-v1";

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request);
    const network = fetch(request).then(response => {
      if (response.ok) event.waitUntil(cache.put(request, response.clone()));
      return response;
    });
    if (request.destination === "image" && saved) {
      event.waitUntil(network.catch(() => {}));
      return saved;
    }
    return network.catch(() => saved || Response.error());
  })());
});
