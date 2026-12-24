// 앱 설치용 서비스 워커 (캐시하지 않고 그대로 통과)
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',()=>{})
