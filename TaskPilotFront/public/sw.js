const CACHE_NAME = 'taskpilot-shell-v3'
const APP_BASE = new URL('./', self.location).pathname.replace(/\/$/, '')
const SHELL_URLS = [
  `${APP_BASE}/`,
  `${APP_BASE}/manifest.webmanifest`,
  `${APP_BASE}/taskpilot-icon.svg`,
  `${APP_BASE}/icons/icon-192.png`,
  `${APP_BASE}/icons/icon-512.png`,
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return

  const url = new URL(event.request.url)
  if (url.origin !== self.location.origin) return

  // Never cache authenticated API responses: Cache API entries are not
  // partitioned by Authorization, so one user's /auth/me could leak to another.
  const apiBase = `${APP_BASE}/api`
  if (url.pathname === apiBase || url.pathname.startsWith(`${apiBase}/`)) return

  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match(`${APP_BASE}/`)))
    return
  }

  const isShellResource = SHELL_URLS.includes(url.pathname)
  const isBuiltAsset = url.pathname.startsWith(`${APP_BASE}/assets/`)
  if (!isShellResource && !isBuiltAsset) return

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached
      return fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy))
        }
        return response
      })
    }),
  )
})
