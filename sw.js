const CACHE = "toward-christmas-959e4116f024"
const URLS = ["./apple-touch-icon.png","./assets/fraunces-latin-400-italic-B7iDoVhm.woff","./assets/fraunces-latin-400-italic-ChpO6tcr.woff2","./assets/fraunces-latin-400-normal-6IfK1voy.woff2","./assets/fraunces-latin-400-normal-NUPT2cO8.woff","./assets/fraunces-latin-500-normal-BTR4KCeb.woff","./assets/fraunces-latin-500-normal-DnGCNyPD.woff2","./assets/index-C7smXwRp.js","./assets/index-DKthZ3Sx.css","./assets/source-sans-3-latin-400-normal-DQi5PRDE.woff2","./assets/source-sans-3-latin-400-normal-RR2C27NP.woff","./assets/source-sans-3-latin-600-normal-Ck0n4g8U.woff","./assets/source-sans-3-latin-600-normal-DeckBYAU.woff2","./favicon.svg","./icons/icon-192.png","./icons/icon-512-maskable.png","./icons/icon-512.png","./index.html","./manifest.webmanifest","./og.png"]

function shellRequest() {
  return new Request(new URL("./index.html", self.registration.scope))
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

async function networkFirst(request) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response && response.ok && response.type === "basic") {
      await cache.put(shellRequest(), response.clone())
    }
    return response
  } catch (error) {
    const cached = (await cache.match(shellRequest())) || (await cache.match(request, { ignoreSearch: true }))
    if (cached) return cached
    throw error
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response && response.ok && response.type === "basic") {
    await cache.put(request, response.clone())
  }
  return response
}

self.addEventListener("fetch", (event) => {
  const request = event.request
  if (request.method !== "GET") return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  const documentRequest = request.mode === "navigate" || request.destination === "document"
  event.respondWith(documentRequest ? networkFirst(request) : cacheFirst(request))
})
