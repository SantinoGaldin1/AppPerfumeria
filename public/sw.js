// Service worker de la app instalada: abre más rápido y muestra algo sin internet.
// Solo toca archivos propios: los pedidos a Supabase, el clima y las fuentes pasan de largo.
const CACHE = 'fragapp-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add('/')))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE && key !== 'fragapp-model')
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

async function save(key, response) {
  const cache = await caches.open(CACHE)
  await cache.put(key, response)
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return

  // La página: primero la red (para ver la última versión); sin internet, la guardada
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) event.waitUntil(save('/', response.clone()))
          return response
        })
        .catch(() => caches.match('/')),
    )
    return
  }

  // Archivos con hash en el nombre: no cambian nunca, se usan los guardados
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (saved) =>
          saved ??
          fetch(request).then((response) => {
            // Un archivo que ya no existe devuelve la página: eso no se guarda
            const html = response.headers.get('content-type')?.includes('text/html')
            if (response.ok && !html) event.waitUntil(save(request, response.clone()))
            return response
          }),
      ),
    )
  }
})

// ---------- Notificaciones ----------
self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {}
  event.waitUntil(
    self.registration.showNotification(data.title ?? 'FragApp', {
      body: data.body,
      // Sin imagen propia Chrome pone la inicial del sitio: una transparente la evita
      icon: '/icons/blank.png',
      badge: '/icons/badge.png',
      vibrate: [80, 40, 80],
      data: { url: data.url ?? '/', useUrl: data.useUrl },
      // Botón para anotar el perfume sin buscarlo en la app
      actions: data.useUrl ? [{ action: 'use', title: '✅ Lo usé' }] : [],
    }),
  )
})

// Al tocarla se abre la app en la pantalla que corresponde
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const { url: page, useUrl } = event.notification.data
  const target = event.action === 'use' && useUrl ? useUrl : page
  const url = new URL(target, location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(async (windows) => {
      const open = windows[0]
      if (!open) return self.clients.openWindow(url)
      await open.focus()
      return open.navigate(url)
    }),
  )
})
