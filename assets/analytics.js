/* 방문 측정(GA4). 모든 페이지가 이 파일 하나를 써요.
   실제 측정 ID(G-로 시작)를 아래 한 곳에만 넣으면 바로 켜져요.
   주소의 # 뒤에는 닉네임과 내전 명단이 들어가므로 측정 주소에서 빼고 보내요. */
window.GA_MEASUREMENT_ID = "G-XXXXXXXXXX";
window.dataLayer = window.dataLayer || [];
window.gtag = function () { window.dataLayer.push(arguments); };
window.trackEvent = function (name, params) {
  try { window.gtag("event", name, params || {}); } catch (e) { /* 측정 실패가 기능을 막지 않게 */ }
};
if (window.GA_MEASUREMENT_ID.indexOf("XXXX") === -1) {
  window.gtag("js", new Date());
  window.gtag("config", window.GA_MEASUREMENT_ID, { page_location: location.origin + location.pathname + location.search });
  var gaScript = document.createElement("script");
  gaScript.async = true;
  gaScript.src = "https://www.googletagmanager.com/gtag/js?id=" + window.GA_MEASUREMENT_ID;
  document.head.appendChild(gaScript);
}
document.addEventListener("click", function (e) {
  var a = e.target && e.target.closest ? e.target.closest("[data-ad-slot]") : null;
  if (a) window.trackEvent("ad_click", { ad_slot: a.getAttribute("data-ad-slot") });
});
