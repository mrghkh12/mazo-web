const version = "90810f714663ef7d4aec", files = ["assets/index-D3ZCQcCL.css","assets/index-cbS0Vz9o.js","assets/portal-b-80ApDiik.wav","icon-180.png","icon-192.png","icon-512.png","icon.svg","index.html","logo.svg","manifest.webmanifest","stillwater.mp3"]
// The build prepends version and files. Only intercept this game's own shell.
const scope = self.registration.scope
const prefix = 'maze-x-shell:' + scope + ':'
const name = prefix + version
const urls = new Set(files.map(file => new URL(file, scope).href))
const index = new URL('index.html', scope).href

self.addEventListener('install', event => {
  // Default waiting lifecycle keeps the previous build alive while a board is open.
  event.waitUntil(caches.open(name).then(cache =>
    cache.addAll(Array.from(urls, url => new Request(url, { cache: 'reload' })))))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== name)
    .map(key => caches.delete(key)))))
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  const key = url.href === scope ? index : url.href
  if (!urls.has(key)) return
  event.respondWith(caches.match(key, { cacheName: name }).then(hit => hit || fetch(event.request)))
})
