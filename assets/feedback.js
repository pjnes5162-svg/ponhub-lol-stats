/* 의견 보내기: 어느 화면에서나 끌어 옮길 수 있는 작은 버튼.
   ENDPOINT를 채우면 바로 운영자 메일로 가고(tools/feedback-mail.gs), 비어 있으면 메일 앱으로 넘겨요. */
(function () {
  var ENDPOINT = ""; // Apps Script 웹 앱의 /exec 주소
  var MAIL = "pjnes8@naver.com";
  var KEY = "nj-fb-pos";

  var root = document.createElement("div");
  root.className = "fbw";
  root.innerHTML =
    '<button type="button" class="fbw-fab" aria-expanded="false" aria-controls="fbw-panel" title="끌어서 옮길 수 있어요">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 012 2v10a2 2 0 01-2 2H9l-5 4v-4a2 2 0 01-2-2V6a2 2 0 012-2z"/></svg>의견</button>' +
    '<form id="fbw-panel" class="fbw-panel" role="dialog" aria-label="의견 보내기" novalidate hidden>' +
    '<div class="fbw-head"><b>써 보니 어땠나요?</b><button type="button" class="fbw-close" aria-label="닫기">×</button></div>' +
    '<div class="fbw-rate" role="radiogroup" aria-label="만족도 1점부터 5점">' +
    [1, 2, 3, 4, 5].map(function (n) {
      return '<label><input type="radio" name="rating" value="' + n + '" aria-label="' + n + '점" /><span>' + n + "</span></label>";
    }).join("") + "</div>" +
    '<div class="fbw-ends"><span>별로</span><span>아주 좋아요</span></div>' +
    '<textarea name="text" rows="3" maxlength="1000" aria-label="개선 의견 (선택)" placeholder="고쳤으면 하는 점 (선택)"></textarea>' +
    '<button type="submit" class="fbw-send">' + (ENDPOINT ? "보내기" : "메일로 보내기") + "</button>" +
    '<p class="fbw-note" role="status">이름·연락처는 적지 마세요.</p></form>';
  document.body.appendChild(root);

  var fab = root.querySelector(".fbw-fab");
  var panel = root.querySelector(".fbw-panel");
  var note = root.querySelector(".fbw-note");
  var send = root.querySelector(".fbw-send");

  function say(text, bad) {
    note.textContent = text;
    note.classList.toggle("bad", !!bad);
  }
  function clamp(v, max) { return Math.max(8, Math.min(v, Math.max(8, max - 8))); }
  function vw() { return document.documentElement.clientWidth; }
  var pos = null; // 끌어 옮긴 자리. null이면 처음 자리
  // 처음 자리: 검색창 오른쪽. 검색창이 없거나 옆이 좁으면 상단바의 패치 표시 왼쪽
  function home() {
    var w = fab.offsetWidth, h = fab.offsetHeight;
    var bar = document.querySelector(".search-bar");
    var r = bar && bar.getBoundingClientRect();
    if (scrollY < 8 && r && r.width && r.right + 8 + w <= vw() - 8) return { x: r.right + 8, y: r.top + scrollY + (r.height - h) / 2 };
    var badge = document.querySelector(".patch-badge");
    var b = badge && badge.getBoundingClientRect();
    if (b && b.width) return { x: b.left - 8 - w, y: b.top + (b.height - h) / 2 };
    return { x: vw() - w - 14, y: 13 };
  }
  function place() {
    if (pos) {
      pos.x = clamp(pos.x, vw() - fab.offsetWidth);
      pos.y = clamp(pos.y, innerHeight - fab.offsetHeight);
    }
    var at = pos || home();
    fab.style.left = at.x + "px";
    fab.style.top = at.y + "px";
    fab.style.right = fab.style.bottom = "auto";
    if (panel.hidden) return;
    var b = fab.getBoundingClientRect();
    var top = b.top - panel.offsetHeight - 8;
    if (top < 8) top = b.bottom + 8;
    panel.style.left = clamp(b.right - panel.offsetWidth, vw() - panel.offsetWidth) + "px";
    panel.style.top = clamp(top, innerHeight - panel.offsetHeight) + "px";
  }
  function open(on) {
    panel.hidden = !on;
    fab.setAttribute("aria-expanded", String(on));
    place();
    if (on) panel.querySelector("input").focus();
  }

  var drag = null, moved = false;
  fab.addEventListener("pointerdown", function (e) {
    if (e.button) return;
    var b = fab.getBoundingClientRect();
    drag = { dx: e.clientX - b.left, dy: e.clientY - b.top, sx: e.clientX, sy: e.clientY };
    moved = false;
    fab.setPointerCapture(e.pointerId);
  });
  fab.addEventListener("pointermove", function (e) {
    if (!drag) return;
    if (!moved && Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) < 6) return;
    moved = true;
    pos = { x: e.clientX - drag.dx, y: e.clientY - drag.dy };
    place();
  });
  function drop() {
    if (drag && moved) try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (e) {}
    drag = null;
  }
  fab.addEventListener("pointerup", drop);
  fab.addEventListener("pointercancel", drop);
  fab.addEventListener("click", function (e) {
    // 끌고 난 뒤의 클릭은 무시해요. 키보드 클릭(detail 0)은 항상 열어요.
    if (moved && e.detail) { moved = false; return; }
    open(panel.hidden);
  });
  root.querySelector(".fbw-close").addEventListener("click", function () { open(false); fab.focus(); });
  root.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { open(false); fab.focus(); }
  });
  addEventListener("resize", place);
  addEventListener("load", place);
  addEventListener("scroll", place, { passive: true });
  // 탭이 바뀌면 검색창이 사라지거나 나타나요
  new MutationObserver(place).observe(document.body, { attributes: true, attributeFilter: ["data-tab"] });
  panel.addEventListener("input", function () { say("이름·연락처는 적지 마세요."); });
  panel.addEventListener("submit", function (e) {
    e.preventDefault();
    var rating = (panel.querySelector("input[name=rating]:checked") || {}).value;
    var text = panel.elements.text.value.trim();
    if (!rating) return say("점수를 먼저 골라 주세요.", true);
    if (!ENDPOINT) {
      location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent("[내전지지 의견] " + rating + "점") +
        "&body=" + encodeURIComponent("만족도: " + rating + "/5\n\n" + text);
      return say("메일 앱에서 보내기를 눌러야 전달돼요.");
    }
    var body = new URLSearchParams();
    body.set("rating", rating);
    body.set("text", text);
    send.disabled = true;
    say("보내는 중이에요…");
    fetch(ENDPOINT, { method: "POST", mode: "no-cors", body: body })
      .then(function () { panel.reset(); say("보냈어요. 고마워요!"); },
        function () { say("보내지 못했어요. 다시 눌러 주세요.", true); })
      .then(function () { send.disabled = false; });
  });
  try { pos = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (pos && !(isFinite(pos.x) && isFinite(pos.y))) pos = null;
  place();
})();
