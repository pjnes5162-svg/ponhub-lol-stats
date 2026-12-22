/* 방문 측정(GA4). 모든 페이지가 이 파일 하나를 써요. 측정 ID를 바꿀 때는 아래 한 곳만 고치면 돼요.
   검색한 닉네임과 내전 명단은 주소의 # 뒤에만 있어요. 구글로 보내지 않도록 주소는 # 앞까지만 보내고,
   페이지 제목(app.js의 updateTitle)에도 닉네임을 넣지 않아요. */
window.GA_MEASUREMENT_ID = "G-XYN7MW44X1";
window.dataLayer = window.dataLayer || [];
window.gtag = function () { window.dataLayer.push(arguments); };
window.trackEvent = function (name, params) {
  try { window.gtag("event", name, params || {}); } catch (e) { /* 측정 실패가 기능을 막지 않게 */ }
};
/* 로컬 미리보기의 방문은 세지 않아요 */
if (/(^|\.)naejeongg\.com$/.test(location.hostname)) {
  document.addEventListener("DOMContentLoaded", function () {
    window.gtag("js", new Date());
    window.gtag("config", window.GA_MEASUREMENT_ID, {
      page_location: location.origin + location.pathname + location.search,
      page_title: document.title
    });
    var gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = "https://www.googletagmanager.com/gtag/js?id=" + window.GA_MEASUREMENT_ID;
    document.head.appendChild(gaScript);
  });
}
document.addEventListener("click", function (e) {
  var a = e.target && e.target.closest ? e.target.closest("[data-ad-slot]") : null;
  if (a) window.trackEvent("ad_click", { ad_slot: a.getAttribute("data-ad-slot") });
});
