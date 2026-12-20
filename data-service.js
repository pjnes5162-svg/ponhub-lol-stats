
/* ===== data-service: 데이터 불러오기 전용 모듈 =====
   라이엇 Production API 승인 후에는 BACKEND_PROXY_BASE 한 곳만 백엔드 프록시
   주소로 바꾸면 전환됩니다. API 키는 프론트 코드에 넣지 않고 프록시 서버에만 둬요.
   프록시는 아래 경로를 그대로 받아 주면 됩니다.
     {프록시}/deeplol/...  {프록시}/opgg/...  {프록시}/arampick/...
   비워 두면 지금처럼 딥롤·OP.GG·아수라픽 공개 데이터에 직접 연결해요. */
window.DataService = (function () {
  "use strict";
  var BACKEND_PROXY_BASE = ""; /* ← 라이엇 API 전환 시 여기만 교체 (예: "https://api.naejeongg.com") */
  var ORIGINS = [
    ["https://b2c-api-cdn.deeplol.gg", "/deeplol"],
    ["https://lol-api-champion.op.gg", "/opgg"],
    ["https://arampick.com", "/arampick"]
  ];
  function resolve(url) {
    if (!BACKEND_PROXY_BASE) return url;
    for (var i = 0; i < ORIGINS.length; i++) {
      if (url.indexOf(ORIGINS[i][0]) === 0) {
        return BACKEND_PROXY_BASE.replace(/\/$/, "") + ORIGINS[i][1] + url.slice(ORIGINS[i][0].length);
      }
    }
    return url;
  }
  function request(url, timeoutMs, asJson) {
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, Math.min(timeoutMs || 20000, 20000)) : null;
    var opts = { credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer" };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(resolve(url), opts).then(function (res) {
      if (timer) clearTimeout(timer);
      return res.text().then(function (text) {
        if (!asJson) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return text;
        }
        var data = null;
        try { data = JSON.parse(text); } catch (e) { /* 아래에서 처리해요 */ }
        if (!res.ok) {
          var err = new Error((data && (data.msg || data.message)) || ("HTTP " + res.status));
          err.status = res.status;
          throw err;
        }
        if (data == null) throw new Error("응답을 읽지 못했어요");
        return data;
      });
    }, function (e) {
      if (timer) clearTimeout(timer);
      throw e;
    });
  }
  return {
    backendProxyBase: BACKEND_PROXY_BASE,
    endpoints: {
      deeplol: "https://b2c-api-cdn.deeplol.gg",
      opggChampion: "https://lol-api-champion.op.gg/api/kr/champions/ranked",
      opggAram: "https://lol-api-champion.op.gg/api/kr/champions/aram",
      arampick: "https://arampick.com"
    },
    resolve: resolve,
    fetchJson: function (url, timeoutMs) { return request(url, timeoutMs, true); },
    fetchText: function (url, timeoutMs) { return request(url, timeoutMs, false); }
  };
})();
