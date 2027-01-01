const version = "96bfc08d7b58251085a3", files = ["assets/index-BlrhSxaN.js","assets/index-fSzBwyh1.css","assets/portal-b-80ApDiik.wav","icon-180.png","icon-192.png","icon-512.png","icon.svg","index.html","logo.svg","manifest.webmanifest","stillwater.mp3"]
// The build prepends version and files. Only intercept this game's own shell.
const scope = self.registration.scope
const prefix = 'maze-x-shell:' + scope + ':'
const name = prefix + version
const urls = new Set(files.map(file => new URL(file, scope).href))
const index = new URL('index.html', scope).href

// Activate only after the entire offline shell is available. Existing games
// keep running their loaded code until the next navigation.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(name)
    await cache.addAll(Array.from(urls, url => new Request(url, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

async function previousShells() {
  return (await caches.keys()).filter(key => key.startsWith(prefix) && key !== name)
}

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // An older tab can still load its hashed sound or script while offline.
    const previous = await previousShells()
    const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    if (open.some(client => client.url.startsWith(scope))) previous.pop()
    await Promise.all(previous.map(key => caches.delete(key)))
  })())
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  const key = url.href === scope ? index : url.href
  if (urls.has(key)) {
    event.respondWith(caches.match(key, { cacheName: name }).then(hit => hit || fetch(event.request)))
  } else if (key.startsWith(scope + 'assets/')) {
    event.respondWith((async () => {
      for (const cacheName of await previousShells()) {
        const hit = await caches.match(key, { cacheName })
        if (hit) return hit
      }
      return fetch(event.request)
    })())
  }
})
