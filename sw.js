// 只在沒有網路時顯示離線頁，平常一律讀最新內容，不快取遊戲清單，所以更新不會卡舊版。
const C = 'sp-1', OFF = '/app/offline.html';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.add(OFF)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match(OFF))); });
