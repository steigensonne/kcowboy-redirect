// 개장 알림 전용 서비스 워커. 파일 캐시는 하지 않는다 (사이트는 늘 새로 받는다: fetch 처리 없음).
// 서버(push 함수)가 한국장·미국장 개장 1분 전에 보내는 알림을 띄우고, 홈 화면 아이콘에 숫자 배지를 붙인다.
// 앱을 열면 main.js 가 배지를 지운다.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch {}
  const jobs = [self.registration.showNotification(d.title || 'LION HEART', {
    body: d.body || '',
    icon: '/icon-sheriff-192.png',
    badge: '/icon-sheriff-192.png',
    tag: d.tag || 'market-open', // 같은 종류 알림은 하나로 바꿔 끼운다
    data: { url: d.url || '/' },
  })];
  if (self.navigator.setAppBadge) jobs.push(self.navigator.setAppBadge(d.badge || 1).catch(() => {}));
  e.waitUntil(Promise.all(jobs));
});

// 알림을 누르면 열린 살룬 창으로, 없으면 새로 연다
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data?.url || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
    const w = ws.find((c) => new URL(c.url).origin === self.location.origin);
    return w ? w.focus() : self.clients.openWindow(url);
  }));
});
