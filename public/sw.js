const CACHE_NAME = 'songbit-v1'
const STATIC_CACHE = 'songbit-static-v1'

// 캐시할 핵심 파일들
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/favicon.svg',
  '/icon-192.svg',
  '/icon-512.svg'
]

// 설치 이벤트 - 핵심 파일들 캐시
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  )
})

// 활성화 이벤트 - 오래된 캐시 정리
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== STATIC_CACHE && cacheName !== CACHE_NAME) {
            return caches.delete(cacheName)
          }
        })
      )
    }).then(() => self.clients.claim())
  )
})

// 네트워크 요청 처리
self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)

  // 같은 도메인의 네비게이션 요청
  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .catch(() => caches.match('/'))
    )
    return
  }

  // 정적 자산들
  if (STATIC_ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches.match(request)
        .then(response => response || fetch(request))
    )
    return
  }

  // API 요청은 네트워크 우선, 실패 시 오프라인 메시지
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(JSON.stringify({
          error: '인터넷 연결을 확인해주세요. 오프라인 상태입니다.',
          offline: true
        }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        })
      })
    )
    return
  }

  // 기본적으로 네트워크 우선
  event.respondWith(
    fetch(request).catch(() => caches.match(request))
  )
})

// 백그라운드 동기화 (미래 확장용)
self.addEventListener('sync', event => {
  if (event.tag === 'background-sync') {
    console.log('Background sync triggered')
  }
})

// 푸시 알림 (미래 확장용)
self.addEventListener('push', event => {
  const options = {
    body: event.data ? event.data.text() : 'Songbit 알림',
    icon: '/icon-192.svg',
    badge: '/favicon.svg',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    }
  }

  event.waitUntil(
    self.registration.showNotification('Songbit', options)
  )
})