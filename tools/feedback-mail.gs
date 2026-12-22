// 의견 버튼이 보낸 내용을 메일로 전달하는 Google Apps Script.
// script.google.com에 붙여넣고 "배포 > 새 배포 > 웹 앱"(실행: 나, 액세스: 모든 사용자)으로 배포한 뒤
// 나온 /exec 주소를 assets/feedback.js의 ENDPOINT에 넣어요.
var TO = 'pjnes8@naver.com';

function doPost(e) {
  var rating = Number(e.parameter.rating);
  if (!(rating >= 1 && rating <= 5) || Math.floor(rating) !== rating) return reply('bad');
  var text = String(e.parameter.text || '').slice(0, 1000);
  // 도배 방지: 1시간에 20통까지만 보내요.
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  var cache = CacheService.getScriptCache();
  var count = Number(cache.get('count') || 0);
  if (count >= 20) return reply('busy');
  cache.put('count', String(count + 1), 3600);
  lock.releaseLock();
  MailApp.sendEmail(TO, '[내전지지 의견] ' + rating + '점', '만족도: ' + rating + '/5\n\n' + (text || '(내용 없음)'));
  return reply('ok');
}

function reply(s) {
  return ContentService.createTextOutput(s);
}
