// Cache names are origin-wide. Limit cleanup to this installation.
const prefix = 'shengbei:' + self.registration.scope + ':'
const version = prefix + '__VERSION__'
const files = __FILES__

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(files.map(file => new Request(new URL(file, self.registration.scope), { cache: 'reload' })))
  ))
})

// Wait for old tabs to close before switching bundles.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  const scope = self.registration.scope
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  const url = new URL(request.url)
  if (request.mode === 'navigate' && url.pathname === new URL(scope).pathname) {
    url.pathname += 'index.html'
    url.search = ''
  }
  event.respondWith((async () => {
    const cached = await caches.match(url.href, { cacheName: version })
    if (!cached) return fetch(request)
    // Mobile media players request byte ranges even for short sound effects.
    const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range'))
    if (!range) return cached
    const blob = await cached.blob()
    const start = Number(range[1])
    const end = Math.min(Number(range[2] || blob.size - 1), blob.size - 1)
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + blob.size } })
    return new Response(blob.slice(start, end + 1, blob.type), {
      status: 206,
      headers: { 'Content-Range': `bytes ${start}-${end}/${blob.size}`, 'Accept-Ranges': 'bytes' }
    })
  })())
})
