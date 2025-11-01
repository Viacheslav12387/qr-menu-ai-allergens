const CACHE_NAME = 'ai-menu-v2'
const CORE = [
	'./',
	'./index.html',
	'./manifest.json',
	'./icons/icon-192.png',
	'./icons/icon-512.png',
	'./audio/ping.wav',
]

// Instalacja – cache „app shell”
self.addEventListener('install', e => {
	e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE)))
	self.skipWaiting()
})

// Aktywacja – sprzątanie starych cache’y
self.addEventListener('activate', e => {
	e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))))
	self.clients.claim()
})

// Fetch
self.addEventListener('fetch', e => {
	const req = e.request

	// Nie cachujemy filmów (duże)
	if (req.destination === 'video') return

	// Dokumenty: network-first z fallbackiem do cache
	if (req.mode === 'navigate' || req.destination === 'document') {
		e.respondWith(
			fetch(req)
				.then(res => {
					const clone = res.clone()
					caches.open(CACHE_NAME).then(c => c.put(req, clone))
					return res
				})
				.catch(() => caches.match('./index.html'))
		)
		return
	}

	// Reszta: cache-first
	e.respondWith(
		caches.match(req).then(
			cached =>
				cached ||
				fetch(req)
					.then(res => {
						const clone = res.clone()
						caches.open(CACHE_NAME).then(c => c.put(req, clone))
						return res
					})
					.catch(() => cached)
		)
	)
})
