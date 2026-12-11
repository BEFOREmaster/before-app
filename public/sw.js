const CACHE_NAME = 'alin-v50-shell';
const OFFLINE_HTML = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>알린 오프라인</title><style>body{font-family:-apple-system,sans-serif;background:#fafafa;color:#18181b;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center}button{margin-top:16px;background:#18181b;color:#fff;border:0;border-radius:12px;padding:12px 20px;font-weight:700}</style></head><body><div><h2>인터넷 연결이 잠시 끊겼어요</h2><p>네트워크를 확인한 뒤 다시 눌러주세요.</p><button onclick="location.reload()">다시 시도</button></div></body></html>`;

self.addEventListener('install', (event) => {
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(event.request);
      if (cached) return cached;
      if (event.request.mode === 'navigate') {
        return new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
      return new Response('', { status: 503 });
    })
  );
});
