/* 항상 네트워크를 먼저 쓰고, 연결이 끊겼을 때만 저장해 둔 사이트 파일을 보여줘요.
   전적·통계 같은 외부 데이터는 저장하지 않아요. */
var CACHE = "nj-v1";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok) {
      var copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(function (c) {
        /* 버전이 바뀐 옛 파일은 지우고 저장 */
        return c.delete(req, { ignoreSearch: true }).then(function () { return c.put(req, copy); });
      }));
    }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || (req.mode === "navigate" ? caches.match("/") : null) || Response.error();
    });
  }));
});
