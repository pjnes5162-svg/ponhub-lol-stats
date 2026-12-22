
"use strict";
/* 챔피언·아이템·룬·주문 이름/아이콘 좌표 (Data Dragon ko_KR 스냅샷) */
/* 챔피언·아이템·룬·주문 이름/아이콘 좌표 (Data Dragon ko_KR 스냅샷)는
   아래 application/json 블록(data-meta)에 두고, 처음 필요할 때만 파싱해요. */
var META = null;
function metaData() {
  if (!META) META = JSON.parse(document.getElementById("data-meta").textContent);
  return META;
}
var PATCH = "16.24.1"; /* data-meta의 version과 동일 — 첫 화면에서 큰 JSON을 파싱하지 않으려고 따로 둬요 */
/* 챔피언·아이템·주문 스프라이트와 룬 아이콘은 Data Dragon 공개 CDN에서 불러와.
   로컬 파일이 없어서 export한 단일 HTML 파일만으로 GitHub Pages 등 어디서든 동작해. */
var DDRAGON = "https://ddragon.leagueoflegends.com/cdn/";

var POSITION_LABEL = { TOP: "탑", JUNGLE: "정글", MID: "미드", ADC: "원딜", SUPPORT: "서폿" };
var POSITION_ORDER = ["TOP", "JUNGLE", "MID", "ADC", "SUPPORT"];
var KOREAN_POSITIONS = ["탑", "정글", "미드", "원딜", "서폿"];
var TIER_LABEL = {
  unranked: "언랭", iron: "아이언", bronze: "브론즈", silver: "실버", gold: "골드",
  platinum: "플래티넘", emerald: "에메랄드", diamond: "다이아몬드",
  master: "마스터", grandmaster: "그랜드마스터", challenger: "챌린저"
};
var TIER_COLOR = {
  unranked: "#6B6252", iron: "#6E6255", bronze: "#A85F28", silver: "#5B7A94",
  gold: "#9A6B00", platinum: "#12808C", emerald: "#12805C", diamond: "#3A6FD8",
  master: "#8B4FC0", grandmaster: "#C0392B", challenger: "#8A5F00"
};
var TIER_OPTIONS = ["unranked","iron","bronze","silver","gold","platinum","emerald","diamond","master","grandmaster","challenger"];
var DIVISION_TIERS = { iron:1, bronze:1, silver:1, gold:1, platinum:1, emerald:1, diamond:1 };
var STAT_MOD_LABEL = {
  5001: "체력", 5002: "방어력", 5003: "마법 저항력", 5005: "공격 속도",
  5007: "스킬 가속", 5008: "적응형 능력치", 5010: "이동 속도",
  5011: "체력 (성장)", 5013: "강인함·둔화 저항"
};
var DEFAULT_TAG = { KR:"KR1", JP:"JP1", NA:"NA1", EUW:"EUW1", EUN:"EUNE1", BR:"BR1", OCE:"OCE1", TR:"TR1", TW:"TW2", VN:"VN2" };

function $(id) { return document.getElementById(id); }
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c];
  });
}
function pct(v, digits) { return (v * 100).toFixed(digits == null ? 1 : digits) + "%"; }
function winRateOf(win, play) { return play > 0 ? (win / play * 100).toFixed(1) + "%" : "-"; }
function num(v) { return (typeof v === "number" && isFinite(v)) ? v : null; }
function tierKeyOf(tier) {
  if (!tier) return "unranked";
  var k = String(tier).toLowerCase().replace(/[\s_]/g, "");
  if (k === "grandmaster") return "grandmaster";
  return TIER_LABEL[k] ? k : "unranked";
}
function tierText(tier, division) {
  var key = tierKeyOf(tier);
  var label = TIER_LABEL[key];
  return (division && DIVISION_TIERS[key]) ? label + " " + division : label;
}
function fmtNow() {
  return new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}
/* 데이터 연결은 data-service 모듈(window.DataService)이 맡아요.
   라이엇 API 전환 시 그 모듈의 BACKEND_PROXY_BASE 한 곳만 바꾸면 됩니다. */
function fetchJson(url, timeoutMs) { return window.DataService.fetchJson(url, timeoutMs); }

/* 아이콘: Data Dragon CDN 스프라이트 시트(챔피언·아이템·주문) + 룬 아이콘 */
function spriteIcon(entry, alt, size, round, letter) {
  size = size || 38;
  if (!entry) {
    return '<span class="icon' + (round ? " round" : "") + '" aria-hidden="true" style="width:' + size + "px;height:" + size + 'px">' + esc((alt || "?").slice(0, 1)) + "</span>";
  }
  var sprite = entry[entry.length - 3], x = entry[entry.length - 2], y = entry[entry.length - 1];
  var scale = size / 48;
  /* 글자는 스프라이트 아래에 깔린다 — 사진이 로드되면 완전히 가려지고, 못 불러올 때만 보인다 */
  return '<span class="icon' + (round ? " round" : "") + '" role="img" aria-label="' + esc(alt) + '" title="' + esc(alt) +
    '" style="width:' + size + "px;height:" + size + 'px">' +
    (letter ? '<span class="icon-letter" aria-hidden="true" style="font-size:' + Math.round(size * 0.42) + 'px">' + esc(letter) + "</span>" : "") +
    '<span class="sprite-fill" style="background-image:url(' + DDRAGON + PATCH + "/img/sprite/" + sprite +
    ");background-size:" + (480 * scale) + "px auto;background-position:" + (-x * scale) + "px " + (-y * scale) + 'px"></span></span>';
}
function champKey(id) { var e = champEntry(id); return e ? e[0] : null; }
function champSplash(id) {
  var k = champKey(id);
  return k ? DDRAGON + "img/champion/splash/" + k + "_0.jpg" : "";
}
function champEntry(id) { return metaData().champions[String(id)] || null; }
function champName(id) { var e = champEntry(id); return e ? e[1] : ("챔피언 #" + id); }
function champIcon(id, size, round) { return spriteIcon(champEntry(id), champName(id), size, round, champName(id).slice(0, 1)); }
/* 챔피언 이름 검색: 띄어쓰기 무시(리신=리 신), 영문명, 초성(ㅈㅋㅅ=징크스)까지 찾아요 */
function champSearchKey(s) { return String(s == null ? "" : s).replace(/[\s.'’·\-]/g, "").toLowerCase(); }
var CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
function choseongOf(s) {
  var out = "";
  String(s || "").split("").forEach(function (c) {
    var code = c.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) out += CHOSEONG[Math.floor((code - 0xac00) / 588)];
  });
  return out;
}
function championSearchMatches(query, limit) {
  var q = champSearchKey(query);
  if (!q) return [];
  var isCho = /^[ㄱ-ㅎ]+$/.test(q);
  var champs = metaData().champions;
  return Object.keys(champs).map(function (id) {
    var e = champs[id];
    var name = champSearchKey(e[1]), key = champSearchKey(e[0]), title = champSearchKey(e[2]);
    var score = null;
    if (isCho) {
      var cho = choseongOf(e[1]);
      if (cho === q) score = 0;
      else if (cho.indexOf(q) === 0) score = 1;
      else if (cho.indexOf(q) >= 0) score = 2;
    } else if (name === q || key === q) score = 0;
    else if (name.indexOf(q) === 0 || key.indexOf(q) === 0) score = 1;
    else if (name.indexOf(q) >= 0 || key.indexOf(q) >= 0) score = 2;
    else if (title.indexOf(q) >= 0) score = 3;
    return score == null ? null : { id: Number(id), score: score, name: e[1] };
  }).filter(Boolean).sort(function (a, b) {
    return a.score - b.score || a.name.length - b.name.length || a.name.localeCompare(b.name, "ko");
  }).slice(0, limit || 5);
}
function exactChampionMatch(query) {
  var m = championSearchMatches(query, 1);
  return m.length && m[0].score === 0 ? m[0] : null;
}
/* 검색에서 고른 챔피언은 주 포지션 공략으로 바로 열어요 */
function openChampionGuideFromSearch(championId) {
  function openWith(rows) {
    var row = (rows || []).filter(function (r) { return r.id === championId; })[0];
    var pos = row ? mainPositionOf(row) : null;
    openGuide(championId, pos ? pos.name : "MID");
  }
  loadChampionList(false).then(function (cache) { openWith(cache.rows); }, function () {
    try { openWith(snapshotCache().rows); } catch (e) { openGuide(championId, "MID"); }
  });
}
function itemEntry(id) { return metaData().items[String(id)] || null; }
function itemName(id) { var e = itemEntry(id); return e ? e[0] : ("아이템 #" + id); }
function itemIcon(id, size) { return spriteIcon(itemEntry(id), itemName(id), size); }
function spellEntry(id) { return metaData().spells[String(id)] || null; }
function spellName(id) { var e = spellEntry(id); return e ? e[0] : ("주문 #" + id); }
function spellIcon(id, size) { return spriteIcon(spellEntry(id), spellName(id), size); }
function runeEntry(id) { return metaData().runes[String(id)] || null; }
function runeName(id) { var e = runeEntry(id); return e ? e[0] : ("룬 #" + id); }
function runeIconByPath(path, alt, size, noTitle) {
  size = size || 28;
  if (!path) return '<span class="icon round" aria-hidden="true" style="width:' + size + "px;height:" + size + 'px">' + esc((alt || "?").slice(0, 1)) + "</span>";
  return '<span class="icon round" role="img" aria-label="' + esc(alt) + (noTitle ? '' : '" title="' + esc(alt)) +
    '" style="width:' + size + "px;height:" + size + 'px"><img src="' + DDRAGON + "img/" + esc(path) + '" alt="" width="' + size + '" height="' + size + '" loading="lazy" decoding="async"></span>';
}
function runeIcon(id, size, noTitle) { var e = runeEntry(id); return runeIconByPath(e ? e[1] : null, runeName(id), size, noTitle); }
function runePageName(id) { var e = metaData().runePages[String(id)] || null; return e ? e[0] : "룬"; }
function runePageIcon(id, size) { var e = metaData().runePages[String(id)] || null; return runeIconByPath(e ? e[1] : null, runePageName(id), size); }
/* 인게임 룬 페이지 트리 배치 (Data Dragon runesReforged 슬롯 순서) */
var RUNE_TREE = {
  8000: [[8005, 8008, 8021, 8010], [9101, 9111, 8009], [9104, 9105, 9103], [8014, 8017, 8299]],
  8100: [[8112, 8128, 9923], [8126, 8139, 8143], [8137, 8140, 8141], [8135, 8105, 8106]],
  8200: [[8214, 8229, 8230, 8992], [8224, 8226, 8275], [8210, 8234, 8233], [8237, 8232, 8236]],
  8300: [[8351, 8360, 8369], [8306, 8304, 8321], [8313, 8352, 8345], [8347, 8410, 8316]],
  8400: [[8437, 8439, 8465], [8446, 8463, 8401], [8429, 8444, 8473], [8451, 8453, 8242]]
};
var RUNE_DESC = {
  8005: "적 챔피언에게 공격 3회 연속 적중 시 추가 피해를 입히고 챔피언과의 전투에서 벗어날 때까지 피해량 증폭",
  8008: "적 챔피언을 기본 공격하면 공격 속도가 최대 6까지 증가. 최대 중첩 시 기본 공격을 하면 추가 적응형 피해를 입힘",
  8009: "적 챔피언에게 피해를 입히면 마나 또는 기력 소량 회복. 처치 관여 시 마나 또는 기력 회복",
  8010: "적 챔피언 공격 시 적응형 능력치 중첩 획득. 12회 중첩 시 챔피언 대상 피해량의 일부만큼 체력 회복",
  8014: "체력이 낮은 적 챔피언에게 입히는 피해량 증가",
  8017: "체력이 높은 적 챔피언에게 입히는 피해량 증가",
  8021: "공격 및 이동 시 충전. 충전 중첩 100회 상태로 공격 시 체력 회복 및 이동 속도 증가",
  8105: "적 챔피언당 1회 한정 처치 관여 시 전투에서 벗어나 있을 때 이동 속도 영구 증가",
  8106: "적 챔피언당 1회 한정 처치 관여 시 궁극기 재사용 대기시간 영구 감소",
  8112: "3초 동안 같은 챔피언에게 기본 공격 또는 개별 스킬 3회를 적중시키면 추가 적응형 피해 적용",
  8126: "이동 또는 행동이 제약된 적 챔피언에게 추가 고정 피해",
  8128: "체력이 낮은 챔피언에게 피해를 입히면 적응형 피해를 입히고 해당 챔피언의 영혼을 수확",
  8135: "고유 처치 관여 시 처음으로 획득하는 골드량 증가",
  8137: "주변의 미추적 상태인 보이지 않는 와드를 자동으로 감지하여 추적합니다. 재사용 대기시간이 깁니다. 11레벨: 10초 동안 와드를 드러냅니다.",
  8139: "적 챔피언에게 피해를 입히면 체력을 회복합니다.",
  8140: "챔피언 처치 관여 시 기념품을 1개 획득합니다. (최대 18개)수집한 기념품 하나당 장신구 가속이 6 증가합니다.",
  8141: "적 정글에 설치한 와드가 깊은 상태가 되어 체력과 지속시간이 증가합니다.9레벨: 강에 설치한 와드 또한 깊은 상태가 됩니다.",
  8143: "돌진, 도약, 점멸, 순간이동을 사용하거나 은신에서 빠져나온 후 적 챔피언에게 기본 공격과 스킬로 피해를 입히면 추가 고정 피해",
  8210: "다음 레벨이 되면 추가 효과 획득:5레벨: 스킬 가속 +5 8레벨: 스킬 가속 +5 11레벨: 챔피언 처치 관여 시 기본 스킬의 남은 재사용 대기시간 20% 감소",
  8214: "공격 또는 스킬 사용 시 대상에 콩콩이를 보내 적에게 피해를 주거나 아군에게 보호막 생성",
  8224: "궁극기의 피해량, 체력 회복 및 보호막 효과가 증가했습니다. 적 챔피언 처치에 관여하면 궁극기의 현재 재사용 대기시간이 감소합니다.",
  8226: "적 챔피언에게 스킬을 적중하면 최대 마나가 영구적으로 25만큼 증가합니다. (최대 마나량: 250)최대 마나량 250에 도달하면 5초마다 잃은 마나의 1%를 회복합니다.",
  8229: "챔피언에게 스킬로 피해를 주면 해당 위치에 피해를 가하는 유성 소환",
  8230: "챔피언 최대 체력의 25%에 해당하는 피해를 입힐 시 이동 속도 및 둔화 저항 대폭 증가",
  8232: "강에 있을 때 이동 속도를 얻고 적응형으로 주문력 또는 공격력 증가",
  8233: "체력이 70% 이상일 경우 적응형 피해 추가 적용",
  8234: "모든 추가 이동 속도 효과가 7% 증가하고 이동 속도 1% 증가",
  8236: "게임이 진행됨에 따라 적응형 공격력 또는 주문력 획득량 증가",
  8237: "10초마다 공격 스킬 적중 시 챔피언을 불태움",
  8242: "군중 제어 스킬에 영향을 받을 때 방어력과 마법 저항력이 증가합니다.",
  8275: "소환사 주문 사용 후 잠시 동안 이동 속도 증가 및 유닛 통과 가능",
  8299: "체력이 낮을 때 적 챔피언 공격 시 추가 피해",
  8304: "게임 시작 후 12분에 장화 무료 획득. 그 전까지 신발류 아이템 구매 불가. 챔피언 처치 관여 시마다 장화 획득 시점이 45초 앞당겨짐",
  8306: "점멸이 재사용 대기 중일 때 마법공학 점멸로 대체됨마법공학 점멸: 정신 집중 후 다른 지점으로 순간적으로 이동",
  8313: "3레벨에 도달하면 탐욕의 영약을 획득합니다.6레벨에 도달하면 힘의 영약을 획득합니다.9레벨에 도달하면 숙련의 영약을 획득합니다.",
  8316: "아이템으로 얻은 서로 다른 능력치 하나당 잭 중첩 획득. 중첩 하나당 스킬 가속 1 증가5회 및 10회 중첩 시 추가 적응형 능력치 획득",
  8321: "전설급 아이템 구매 시 골드 일부를 돌려받음",
  8345: "게임 시작 후 6분까지 2분마다 비스킷 1개 획득. 비스킷 사용 또는 판매 시 체력 회복 및 최대 체력 영구 증가",
  8347: "소환사 주문 가속 +18아이템 가속 +10",
  8351: "적 챔피언을 이동 불가 상태로 만들면 3줄기의 빙결 광선이 뻗어 나와 근처 적들을 둔화하고 아군에게 입히는 피해를 감소시킵니다.",
  8352: "물약 사용 시 즉시 일정량의 체력 회복",
  8360: "전투에서 벗어났을 때 소환사 주문 교환 가능. 새로운 소환사 주문으로 교환할 때마다 교환 재사용 대기시간 감소.",
  8369: "적 챔피언과 전투 개시 시 3초 동안 7%의 추가 피해 및 입힌 피해에 따라 골드 획득",
  8401: "보호막을 얻으면 적 챔피언에게 다음 기본 공격 시 추가 적응형 피해",
  8410: "이동을 방해받은 근처 적 챔피언에게 이동할 때 이동 속도 증가. 자신이 이동 방해 스킬을 맞힌 적에게 이동할 때는 추가 증가",
  8429: "12분 후 방어력 +8 및 마법 저항력 +8 증가와 동시에 방어력 및 마법 저항력 3% 증가",
  8437: "4초마다 적 챔피언 기본 공격 시 추가 마법 피해, 체력 회복, 체력 영구 증가",
  8439: "적 챔피언을 이동 불가 상태로 만들면 방어력/마법 저항력 증가 및 잠시 후 주변에 큰 마법 피해",
  8444: "적 챔피언에게 피해를 입으면 일정 시간에 걸쳐 잃은 체력의 일부 회복",
  8446: "포탑을 대상으로 세 번째 기본 공격 시 추가 피해를 입힙니다.",
  8451: "근처에서 몬스터 또는 미니언이 죽을 때마다 최대 체력 영구 증가",
  8453: "보호막 및 체력 회복 5% 증가체력이 40% 이하인 대상에게는 자신이 사용하거나 받는 회복과 보호막 효과가 10% 강화",
  8463: "적 챔피언 이동 방해 시 주위 아군 챔피언의 체력 회복",
  8465: "스킬 대상으로 지정한 아군이나 근처에 있는 아군을 보호. 자신 또는 보호받는 아군이 레벨에 비례하여 피해를 입으면 둘 다 보호막 획득.",
  8473: "적 챔피언으로부터 피해를 입은 뒤 해당 적이 가하는 3회의 스킬 및 기본 공격으로부터 레벨에 비례하여 30~60만큼 피해를 덜 받습니다.지속시간: 1.5초재사용 대기시간: 55초",
  8992: "챔피언에게 스킬로 피해를 입히면 지속적으로 화상 적용",
  9101: "대상 처치 시 체력 회복",
  9103: "적 챔피언 처치 관여 시 영구적으로 생명력 흡수 효과 획득. (최대치 있음) 최대치 도달 시 최대 체력 증가. 다른 전설 룬에 비해 게임 초반에 약하고 후반에 강한 룬",
  9104: "적 챔피언 처치 관여 시 영구적으로 공격 속도 증가",
  9105: "적 챔피언 처치 관여 시 영구적으로 기본 스킬 가속 효과 획득",
  9111: "챔피언 처치 관여 시 잃은 체력의 5%를 회복하며 추가로 20골드 획득",
  9923: "적 챔피언에 대한 첫 기본 공격 3회 동안 공격 속도 대폭 증가 및 추가 고정 피해 입힘"
};
var STAT_MOD_TREE = [[5008, 5005, 5007], [5008, 5010, 5011], [5001, 5013, 5011]];
var STAT_MOD_ICON = {
  5001: "StatModsHealthPlusIcon.png", 5002: "StatModsArmorIcon.png", 5003: "StatModsMagicResIcon.png",
  5005: "StatModsAttackSpeedIcon.png", 5007: "StatModsCDRScalingIcon.png", 5008: "StatModsAdaptiveForceIcon.png",
  5010: "StatModsMovementSpeedIcon.png", 5011: "StatModsHealthScalingIcon.png", 5013: "StatModsTenacityIcon.png"
};
var STAT_MOD_DESC = {
  5001: "체력 +65", 5005: "공격 속도 +10%", 5007: "스킬 가속 +8", 5008: "적응형 능력치 +9",
  5010: "이동 속도 +2%", 5011: "체력 +10~180 (레벨 비례)", 5013: "강인함 및 둔화 저항 +10%"
};
function runeTreeNode(id, selected, kind) {
  var name = runeName(id), desc = RUNE_DESC[id] || "";
  var size = kind === "rt-key" ? 44 : 34;
  return '<button type="button" class="rt-rune ' + kind + (selected ? " on" : " off") + '"' +
    ' aria-label="' + esc(name + (desc ? ": " + desc : "") + (selected ? " (선택된 룬)" : "")) + '">' +
    runeIcon(id, size, true) +
    '<span class="rt-tip" aria-hidden="true"><b>' + esc(name) + "</b>" + esc(desc) + "</span></button>";
}
function runeTreeRows(pageId, selectedIds, isPrimary) {
  var slots = RUNE_TREE[pageId];
  if (!slots) slots = [selectedIds];
  else if (!isPrimary) slots = slots.slice(1);
  return slots.map(function (row, i) {
    return '<div class="rt-row">' + row.map(function (id) {
      return runeTreeNode(id, selectedIds.indexOf(id) !== -1, isPrimary && i === 0 ? "rt-key" : "rt-minor");
    }).join("") + "</div>";
  }).join("");
}
function statShardRows(statModIds) {
  return STAT_MOD_TREE.map(function (row, i) {
    return '<div class="rt-row">' + row.map(function (id) {
      var name = STAT_MOD_LABEL[id] || ("능력치 파편 #" + id);
      var desc = STAT_MOD_DESC[id] || "";
      var selected = statModIds[i] === id;
      return '<button type="button" class="rt-rune rt-shard ' + (selected ? "on" : "off") + '"' +
        ' aria-label="' + esc(name + (desc ? ": " + desc : "") + (selected ? " (선택된 파편)" : "")) + '">' +
        runeIconByPath("perk-images/StatMods/" + STAT_MOD_ICON[id], name, 24, true) +
        '<span class="rt-tip" aria-hidden="true"><b>' + esc(name) + "</b>" + esc(desc) + "</span></button>";
    }).join("") + "</div>";
  }).join("");
}
function runeTreeCard(runeSet, i) {
  return '<div class="rt-card' + (i === 0 ? " first" : "") + '">' +
    '<div class="rt-head"><span class="rt-rank">' + (i === 0 ? "가장 많이 쓰는 룬" : (i + 1) + "순위") + "</span>" +
    "<span>픽률 " + pct(runeSet.pickRate) + '</span><span>승률 <b class="green">' + winRateOf(runeSet.win, runeSet.play) + "</b></span></div>" +
    '<div class="rt-cols"><div class="rt-col primary">' +
    '<div class="rt-path">' + runePageIcon(runeSet.primaryPageId, 24) + esc(runePageName(runeSet.primaryPageId)) +
    '<span class="rt-path-kind">메인 룬</span></div>' +
    runeTreeRows(runeSet.primaryPageId, runeSet.primaryRuneIds, true) +
    '<p class="rt-names">' + esc(runeSet.primaryRuneIds.map(runeName).join(" · ")) + "</p></div>" +
    '<div class="rt-col secondary">' +
    '<div class="rt-path">' + runePageIcon(runeSet.secondaryPageId, 24) + esc(runePageName(runeSet.secondaryPageId)) +
    '<span class="rt-path-kind">보조 룬</span></div>' +
    runeTreeRows(runeSet.secondaryPageId, runeSet.secondaryRuneIds, false) +
    '<p class="rt-names">' + esc(runeSet.secondaryRuneIds.map(runeName).join(" · ")) + "</p>" +
    '<div class="rt-shards"><div class="rt-shards-label">능력치 파편</div>' +
    statShardRows(runeSet.statModIds) +
    '<p class="rt-names">' + esc(runeSet.statModIds.map(function (id) { return STAT_MOD_LABEL[id] || ("#" + id); }).join(" · ")) + "</p></div>" +
    "</div></div></div>";
}
/* 모바일 탭 툴팁: 누른 룬만 열고, 다른 곳을 누르면 닫아요 */
document.addEventListener("click", function (e) {
  var node = e.target && e.target.closest ? e.target.closest(".rt-rune") : null;
  document.querySelectorAll('.rt-rune[data-tip="true"]').forEach(function (b) {
    if (b !== node) b.removeAttribute("data-tip");
  });
  if (node) {
    if (node.getAttribute("data-tip") === "true") node.removeAttribute("data-tip");
    else node.setAttribute("data-tip", "true");
  }
});


/* 탭 */
var currentTab = "search";
function setHash(h) {
  try { history.replaceState(null, "", "#" + h); } catch (e) { /* 무시 */ }
}
var SIDEBAR_PROMO = {
  multi: {
    goto: "multi", label: "내전지지 멀티서치 열기",
    html: '<span class="ad-copy"><span class="ad-brand">내전지지 · 멀티서치</span>' +
      '<span class="ad-headline">로비 문구 붙여넣고<br/>10명 한 번에 검색</span></span>' +
      '<img class="promo-logo" src="data:image/png;base64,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" alt="" width="573" height="243" loading="lazy" decoding="async" />' +
      '<span class="ad-chips"><span>티어</span><span>모스트 챔피언</span><span>최대 10명</span></span>' +
      '<span class="ad-cta">멀티서치 열기 →</span>'
  },
  aram: {
    goto: "aram", label: "내전지지 증바람 증강 추천 보기",
    html: '<span class="ad-copy"><span class="ad-brand">내전지지 · 증바람</span>' +
      '<span class="ad-headline">증바람 증강,<br/>뭘 골라야 할까요?</span></span>' +
      '<img class="promo-logo" src="data:image/png;base64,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" alt="" width="573" height="243" loading="lazy" decoding="async" />' +
      '<span class="ad-chips"><span>프리즘</span><span>골드</span><span>실버</span></span>' +
      '<span class="ad-cta">증강 추천 보기 →</span>'
  }
};
function updateSidebarPromo(tab) {
  var el = $("sidebar-promo");
  if (!el) return;
  /* 멀티서치 탭에서는 자기 자신을 광고하지 않고 증바람 안내로 바꿔요 */
  var promo = tab === "multi" ? SIDEBAR_PROMO.aram : SIDEBAR_PROMO.multi;
  if (el.getAttribute("data-goto") === promo.goto) return;
  el.setAttribute("data-goto", promo.goto);
  el.setAttribute("aria-label", promo.label);
  el.innerHTML = promo.html;
}
function switchTab(tab, keepHash) {
  currentTab = tab;
  document.body.setAttribute("data-tab", tab);
  updateSidebarPromo(tab);
  ["search", "guide", "tier", "aram", "multi", "team"].forEach(function (t) {
    $("tab-" + t).classList.toggle("hidden", t !== tab);
  });
  $("home-top").classList.toggle("hidden", tab !== "search");
  if (tab === "search" && !$("search-result").innerHTML.trim()) {
    $("home-ranking").classList.remove("hidden");
    $("home-dashboard").classList.remove("hidden");
  }
  document.querySelectorAll("nav.tabs button").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-tab") === tab ? "true" : "false");
  });
  if (!keepHash) {
    /* 팀짜기는 명단이 담긴 주소로 되돌려서 링크 공유가 끊기지 않게 해 */
    if (tab === "team" && typeof teamHashString === "function") setHash(teamHashString());
    else setHash(tab === "search" ? "" : tab);
  }
  if (tab === "guide") renderGuideList();
  if (tab === "tier") {
    renderTierBoard();
    if (!$("vs-me").options.length) { fillChampionSelect($("vs-me"), 103); fillChampionSelect($("vs-enemy"), 238); }
  }
  if (tab === "aram") renderAramList();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.addEventListener("click", function (e) {
  var b = e.target && e.target.closest ? e.target.closest("[data-goto]") : null;
  if (b) switchTab(b.getAttribute("data-goto"));
});
document.addEventListener("keydown", function (e) {
  if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
    e.preventDefault();
    switchTab("search");
    $("summoner-name").focus();
    $("summoner-name").select();
  }
});
document.querySelectorAll("nav.tabs button").forEach(function (b) {
  b.addEventListener("click", function () { switchTab(b.getAttribute("data-tab")); });
});

;

"use strict";
/* ---------------- 챔피언 통계 (OP.GG KR 에메랄드+) ---------------- */
var OPGG_CHAMPION = window.DataService.endpoints.opggChampion;
var OPGG_ARAM = window.DataService.endpoints.opggAram;
var aramListCache = null;       /* { rows, asOf } */
var aramListPromise = null;
/* 증바람 증강 메타 스냅샷은 application/json 블록(data-mayhem)에 두고 증바람을 열 때 파싱해요 */
var MAYHEM = null;
function mayhemData() {
  if (!MAYHEM) MAYHEM = JSON.parse(document.getElementById("data-mayhem").textContent);
  return MAYHEM;
}
/* ---------------- 증바람(아수라장) 증강 메타 ----------------
   내장 스냅샷: arammayhem.com 챔피언 빌드·증강 티어(2026-12-17, 패치 16.24)
   + 아수라픽 증강 효과(2026-12-14). augs: [이름, 등급(0프리즘/1골드/2실버), 티어, 전체순위, 선택률x100, 효과]
   champs: 챔피언 id -> 프리즘4+골드4+실버4 순서의 [증강 index, 이 챔피언 선택률x100]
   페이지를 열면 아수라픽 공개 페이지에서 최신본을 가져오려고 시도하고,
   그게 스냅샷보다 최신일 때만 교체한다. 실패하면 스냅샷을 그대로 보여준다. */
var RARITY_LABEL = ["프리즘", "골드", "실버"];
/* 티어표 그룹: 얇은 가로 헤더(배지 + 구분선 + 챔피언 수) + 아이콘 그리드 */
function tierGroupHtml(label, t, count, champsHtml) {
  return '<div class="tier-group"><div class="tier-head">' +
    '<span class="tier-head-badge tb-' + t + '">' + label + "</span>" +
    '<span class="tier-head-line"></span>' +
    '<span class="tier-head-count">' + count + "명</span></div>" +
    '<div class="tier-champs">' + champsHtml + "</div></div>";
}
var augTierFilter = "ALL";
var mayhemLiveTier = null;        /* { date, patch, cols: {프리즘:[{name,why,builds}],...} } */
var mayhemLiveTierPromise = null;
var mayhemLiveChamp = {};         /* id -> live 또는 null(실패) */
var mayhemLiveChampPromise = {};

function mayhemSnapshotCaption() {
  return "패치 " + mayhemData().patch + " 기준";
}
function fetchText(url, timeoutMs) { return window.DataService.fetchText(url, timeoutMs); }
function parseMayhemMeta(text) {
  var m = /마지막 수정\s*(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(text || "");
  var p = /([\d]+\.[\d]+)\s*패치/.exec(text || "");
  /* 아수라픽은 26.xx, 사이트 패치 배지·통계는 16.xx 표기라 같은 패치를 16.xx로 맞춰 보여드려요 */
  if (!m) return null;
  function pad(n) { return (n.length < 2 ? "0" : "") + n; }
  return { date: m[1] + "-" + pad(m[2]) + "-" + pad(m[3]), patch: p ? p[1].replace(/^26\./, "16.") : "" };
}
/* 증강 아이콘: CommunityDragon(아레나 공용 증강) 우선, 증바람 전용 증강은
   CommunityDragon에 없어 arammayhem.com 아이콘 사용. 없는 이름은 등급색 심볼. */
var AUG_ICONS = {"운명의 무기": "https://arammayhem.com/augments/weapon-of-destiny.webp", "벌이다!!!": "https://arammayhem.com/augments/bees.webp", "전환: 프리즘": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/transmuteprismatic_large.png", "붐 앤 베이스": "https://arammayhem.com/augments/the-boom-and-the-bass.webp", "검을 뽑아라": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/drawyoursword_large.png", "무한 반복": "https://arammayhem.com/augments/Infinite_Recursion_mayhem_augment.webp", "탱크 엔진": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/tank_engine_large.png", "육중한 힘": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/bluntforce_large.png", "축소 엔진": "https://arammayhem.com/augments/Shrink_Engine_mayhem_augment.webp", "죽지 않아": "https://arammayhem.com/augments/still-here.webp", "기본으로 돌아가기": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/backtobasics_large.png", "보석 건틀릿": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/jeweledgauntlet_large.png", "바람전달자의 축복": "https://arammayhem.com/augments/Windspeaker's_Blessing_mayhem_augment.webp", "유레카": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/eureka_large.png", "이빨 요정": "https://arammayhem.com/augments/Tooth_Fairy_mayhem_augment.webp", "되풀이": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/recursion_large.png", "전부 다 무너뜨려": "https://arammayhem.com/augments/take-em-down-down-down.webp", "거인": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/goliath_large.png", "퀘스트: 강철 같은 심장": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/quest_steelyourheart_large.png", "미친 과학자": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/madscientist_large.png", "환영 무기": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/etherealweapon_large.png", "마도사의 주스 상자": "https://arammayhem.com/augments/Warlock_Juicebox_mayhem_augment.webp", "튕기는 꿀벌": "https://arammayhem.com/augments/bouncing-bees.webp", "이케시아의 몰락": "https://arammayhem.com/augments/Void_Immolation_mayhem_augment.webp", "도주 계획": "https://arammayhem.com/augments/Escape_Plan_mayhem_augment.webp", "강타자": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/heavyhitter_large.png", "장갑 충격": "https://arammayhem.com/augments/armored-impact.webp", "신비한 주먹": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/mysticpunch_large.png", "전환: 골드": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/transmutegold_large.png", "황홀한 나비": "https://arammayhem.com/augments/enchanting-butterflies.webp", "푸른 방어막": "https://arammayhem.com/augments/blue-barrier.webp", "그림자 질주": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/shadowrunner_large.png", "영혼 흡수": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/soulsiphon_large.png", "거인 학살자": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/giantslayer_large.png", "양손잡이": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/dualwield_large.png", "시작부터 끝까지": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/frombeginningtoend_large.png", "선혈포식": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/goredrink_large.png", "다단 중첩": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/stackosaurusrex_large.png", "퀘스트: 우글렛의 마녀 모자": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/quest_woogletswitchcap_large.png", "보석 팔찌": "https://arammayhem.com/augments/jeweled-bracelet.webp", "민병대": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/homeguard_large.png", "광대 대학": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/clowncollege_large.png", "불사르기 업그레이드": "https://arammayhem.com/augments/Upgrade_Immolate_mayhem_augment.webp", "광신자": "https://arammayhem.com/augments/Zealot_mayhem_augment.webp", "극악무도": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/phenomenalevil_large.png", "삐뽀삐뽀": "https://arammayhem.com/augments/Wee_Woo_Wee_Woo_mayhem_augment.webp", "지옥의 전도체": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/infernalconduit_large.png", "궁극의 히드라": "https://arammayhem.com/augments/Ultra_Hydra_mayhem_augment.webp", "순수주의자 - 마법사": "https://arammayhem.com/augments/Purist_-_Caster_mayhem_augment.webp", "점액 천지": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/slimetime_large.png", "소나타": "https://arammayhem.com/augments/Sonata_mayhem_augment.webp", "적응형 능력치": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/adapt_large.png", "장인의 솜씨": "https://arammayhem.com/augments/Forged_By_The_Master_mayhem_augment.webp", "능수능란": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/deft_large.png", "무한의 대검 업그레이드": "https://arammayhem.com/augments/Upgrade_Infinity_Edge_mayhem_augment.webp", "확률적 방어": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/tankitorleaveit_large.png", "영혼 폭탄": "https://arammayhem.com/augments/Spirit_Bomb_mayhem_augment.webp", "폭풍 쇄도 업그레이드": "https://arammayhem.com/augments/upgrade-stormsurge.webp", "마법사 (물리)": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/escapade_large.png", "후원": "https://arammayhem.com/augments/Donation_mayhem_augment.webp", "죽음의 무도 업그레이드": "https://arammayhem.com/augments/Upgrade_Death's_Dance_mayhem_augment.webp", "구원": "https://arammayhem.com/augments/salvation.webp", "전환: 혼돈": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/transmutechaos_large.png", "정신 변환": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/mindtomatter_large.png", "빠르고 안전하게": "https://arammayhem.com/augments/Swift_and_Safe_mayhem_augment.webp", "남작의 도움": "https://arammayhem.com/augments/Hand_of_Baron_mayhem_augment.webp", "마법 흡수": "https://arammayhem.com/augments/sap-magic.webp", "리치 두뇌": "https://arammayhem.com/augments/lich-brain.webp", "취약": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/vulnerability_large.png", "죽음의 순환": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/circleofdeath_large.png", "영혼의 포식자": "https://arammayhem.com/augments/Soul_Eater_mayhem_augment.webp", "영혼의 흐름": "https://arammayhem.com/augments/flow-of-spirit.webp", "상급 조준경 부착": "https://arammayhem.com/augments/Scopier_Weapons_mayhem_augment.webp", "승리를 위한 회전": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/spintowin_large.png", "천상의 신체": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/celestialbody_large.png", "쌍둥이 불꽃": "https://arammayhem.com/augments/Twin_Fire_mayhem_augment.webp", "징수의 총 업그레이드": "https://arammayhem.com/augments/Upgrade_Collector_mayhem_augment.webp", "대마법사": "https://arammayhem.com/augments/Archmage_mayhem_augment.webp", "응급처치 키트": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/firstaidkit_large.png", "하체 운동의 날": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/legday_large.png", "무법자의 투지": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/outlawsgrit_large.png", "묵직한 한 방": "https://arammayhem.com/augments/big-shot.webp", "사악한 정신": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/witchfulthinking_large.png", "부식": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/erosion_large.png", "원 히트 원더": "https://arammayhem.com/augments/one-hit-wonder.webp", "단체 포옹": "https://arammayhem.com/augments/group-hug.webp", "궁극의 반복": "https://arammayhem.com/augments/ultimate-recursion.webp", "확고한 의지로": "https://arammayhem.com/augments/Stay_Resolute_mayhem_augment.webp", "바다의 영혼": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/oceansoul_large.png", "음속 장벽": "https://arammayhem.com/augments/sound-barrier.webp", "최종 형태": "https://arammayhem.com/augments/Final_Form_mayhem_augment.webp", "마법 미사일": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/magicmissile_large.png", "데굴데굴 눈덩이!": "https://arammayhem.com/augments/Biggest_Snowball_Ever_mayhem_augment.webp", "전능의 영혼": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/omnisoul_large.png", "굶주린 속박": "https://arammayhem.com/augments/Ravenous_Bind_mayhem_augment.webp", "퀘스트: 우르프의 챔피언": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/quest_urfschampion_large.png", "프로틴 음료": "https://arammayhem.com/augments/Protein_Shake_mayhem_augment.webp", "과일화": "https://arammayhem.com/augments/fruitify.webp", "로켓 배송": "https://arammayhem.com/augments/From_Downtown_mayhem_augment.webp", "빛의 인도자 결의": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/dawnbringersresolve_large.png", "더욱 굳건한 태세": "https://arammayhem.com/augments/steadfaster-presence.webp", "존야 업그레이드": "https://arammayhem.com/augments/Upgrade_Zhonyas_mayhem_augment.webp", "속행": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/withhaste_large.png", "노련한 저격수": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/skilledsniper_large.png", "우당탕탕": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/slaparound_large.png", "급속 성장": "https://arammayhem.com/augments/Growth_Spurt_mayhem_augment.webp", "최상급 조준경 부착": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/scopiestweapons_large.png", "마법 명사수": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/marksmage_large.png", "능력치 더하기 능력치!": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/statsonstats_large.png", "범람": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/overflow_large.png", "음속 폭발": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/sonicboom_large.png", "속전속결": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/dontblink_large.png", "빵과 버터": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/breadandbutter_large.png", "요새화": "https://arammayhem.com/augments/fortified.webp", "꽁!": "https://arammayhem.com/augments/BONK_mayhem_augment.webp", "전술적 대비": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/bigbrain_large.png", "고독한 전사": "https://arammayhem.com/augments/lonely-warrior.webp", "왕관의 무게": "https://arammayhem.com/augments/heavy-is-the-crown.webp", "창공의 서약": "https://arammayhem.com/augments/Empyrean_Promise_mayhem_augment.webp", "치명적 리듬": "https://arammayhem.com/augments/Critical_Rhythm_mayhem_augment.webp", "메아리 시전": "https://arammayhem.com/augments/Echo_Cast_mayhem_augment.webp", "마나 없음, 상관없음": "https://arammayhem.com/augments/no-mana-no-problem.webp", "차가운 냉기": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/icecold_large.png", "흡수": "https://arammayhem.com/augments/Siphon_mayhem_augment.webp", "전장의 교향곡": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/symphonyofwar_large.png", "지형 생성됨": "https://arammayhem.com/augments/Terrain_d_mayhem_augment.webp", "채널 고정": "https://arammayhem.com/augments/Dont_Change_the_Channel_mayhem_augment.webp", "너만을 위해": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/allforyou_large.png", "자비의 일격": "https://arammayhem.com/augments/Mercy_s_Strike_mayhem_augment.webp", "골드 강탈": "https://arammayhem.com/augments/Goldrend_mayhem_augment.webp", "핏빛 코발트": "https://arammayhem.com/augments/crimson-cobalt.webp", "고반동": "https://arammayhem.com/augments/recoil.webp", "무리한 진입": "https://arammayhem.com/augments/Overextender_mayhem_augment.webp", "가속 추구": "https://arammayhem.com/augments/Pursuit_of_Haste_mayhem_augment.webp", "끝없는 학살": "https://arammayhem.com/augments/Endless_Decimation_mayhem_augment.webp", "폭격기": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/divebomber_large.png", "결투의 대가": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/masterofduality_large.png", "비전 원칙": "https://arammayhem.com/augments/arcane-axiom.webp", "신난다!": "https://arammayhem.com/augments/Get_Excited!_mayhem_augment.webp", "치명적 치유": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/criticalhealing_large.png", "탭 댄서": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/tapdancer_large.png", "거석상의 용기": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/courageofthecolossus_large.png", "떴다, 징크스": "https://arammayhem.com/augments/get-jinxed.webp", "조준경 부착": "https://arammayhem.com/augments/Scoped_Weapons_mayhem_augment.webp", "압력솥": "https://arammayhem.com/augments/Pressure_Cooker_mayhem_augment.webp", "궁극의 각성": "https://arammayhem.com/augments/Ultimate_Awakening_mayhem_augment.webp", "빵과 치즈": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/breadandcheese_large.png", "앙파상": "https://arammayhem.com/augments/En_Passant_mayhem_augment.webp", "돌진": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/dashing_large.png", "작은 도움": "https://arammayhem.com/augments/Lil_Extra_Help_mayhem_augment.webp", "점멸 난사": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/flashy_large.png", "더블 타임": "https://arammayhem.com/augments/double-time.webp", "마법공학의 영혼": "https://arammayhem.com/augments/Hextech_Soul_mayhem_augment.webp", "태풍": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/typhoon_large.png", "잔혹 행위": "https://arammayhem.com/augments/Cruelty_mayhem_augment.webp", "감시의 장막": "https://arammayhem.com/augments/Poltergeist_mayhem_augment.webp", "바늘에 실 끼우기": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/threadtheneedle_large.png", "능력치 더하기 능력치 더하기 능력치!": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/statsonstatsonstats_large.png", "광휘의 검 업그레이드": "https://arammayhem.com/augments/Upgrade_Sheen_mayhem_augment.webp", "검무": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/bladewaltz_large.png", "주문 분산": "https://arammayhem.com/augments/Spellsplit_mayhem_augment.webp", "불여우": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/firfox_large.png", "3연발": "https://arammayhem.com/augments/Tripleshot_mayhem_augment.webp", "신비한 방호": "https://arammayhem.com/augments/mystic-guard.webp", "치명적인 공격": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/itscritical_large.png", "소환술사": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/minionmancer_large.png", "신념을 통한 강화": "https://arammayhem.com/augments/Empowered_By_The_Faithful_mayhem_augment.webp", "확보된 킬": "https://arammayhem.com/augments/Kill_Secured_mayhem_augment.webp", "거인의 결의": "https://arammayhem.com/augments/Titan_s_Resolve_mayhem_augment.webp", "강력한 방패": "https://arammayhem.com/augments/Mighty_Shield_mayhem_augment.webp", "부메랑 투척": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/okboomerang_large.png", "위력 추구": "https://arammayhem.com/augments/Pursuit_of_Power_mayhem_augment.webp", "꽃피는 새벽의 검 업그레이드": "https://arammayhem.com/augments/Upgrade_Mikael's_Blessing_mayhem_augment.webp", "불길한 서약": "https://arammayhem.com/augments/Ominous_Pact_mayhem_augment.webp", "열의": "https://arammayhem.com/augments/Hellbent_mayhem_augment.webp", "지옥불 영혼": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/infernalsoul_large.png", "굶주린 히드라 업그레이드": "https://arammayhem.com/augments/Upgrade_Sheen_mayhem_augment.webp", "과충전": "https://arammayhem.com/augments/Overloaded_mayhem_augment.webp", "해악의 숫자 3": "https://arammayhem.com/augments/third-times-the-harm.webp", "대지의 각성": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/earthwake_large.png", "2연속 방어": "https://arammayhem.com/augments/Double_Defense_mayhem_augment.webp", "능력치!": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/stats_large.png", "도취": "https://arammayhem.com/augments/Juiced_mayhem_augment.webp", "출발할 시간": "https://arammayhem.com/augments/It_s_Go_Time_mayhem_augment.webp", "지옥불 난사 발동": "https://arammayhem.com/augments/Triggered_Inferno_mayhem_augment.webp", "한 발에 두 놈": "https://arammayhem.com/augments/Double_Tap_mayhem_augment.webp", "빵과 잼": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/breadandjam_large.png", "원기 회복": "https://arammayhem.com/augments/Rejuvenation_mayhem_augment.webp", "불을 밝혀": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/lightemup_large.png", "화염 낙인": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/firebrand_large.png", "타오르는 새벽": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/searingdawn_large.png", "최첨단 발명가": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/apexinventor_large.png", "난공불락": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/canttouchthis_large.png", "처형 시간": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/itskillingtime_large.png", "판도라의 상자": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/pandoras_box_large.png", "믿음직한 무기": "https://arammayhem.com/augments/Trusty_Weapon_mayhem_augment.webp", "궁극기 대변혁": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/ultimaterevolution_large.png", "궁극의 저지 불가": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/ultimateunstoppable_large.png", "말랑 찰싹 손": "https://arammayhem.com/augments/Squishy_Slappy_Grab_mayhem_augment.webp", "넘을 수 없는 벽": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/impassable_large.png", "모시핏 괴물": "https://arammayhem.com/augments/mosh-monster.webp", "신성한 중재": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/slowactingpainkillers_large.png", "고슴도치": "https://arammayhem.com/augments/Porcupine_mayhem_augment.webp", "죽음의 춤": "https://arammayhem.com/augments/totentanz.webp", "대지의 영혼": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/mountainsoul_large.png", "밤의 추적": "https://arammayhem.com/augments/Nightstalking_mayhem_augment.webp", "요정 마법": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/feymagic_large.png", "도망갈 수 없어요": "https://arammayhem.com/augments/Stuck_In_Here_With_Me_mayhem_augment.webp", "적응형 와드": "https://arammayhem.com/augments/Adaptive_Ward_mayhem_augment.webp", "가라앉은 자의 축복": "https://arammayhem.com/augments/gift-of-the-drowned.webp", "눈 오는 날": "https://arammayhem.com/augments/Snowday_mayhem_augment.webp", "자연의 회복": "https://arammayhem.com/augments/Nature_is_Healing_mayhem_augment.webp", "점멸탄": "https://arammayhem.com/augments/Flashbang_mayhem_augment.webp", "퀸카": "https://arammayhem.com/augments/Prom_Queen_mayhem_augment.webp", "초월 의식": "https://arammayhem.com/augments/Rite_of_Ascension_mayhem_augment.webp", "핀볼": "https://arammayhem.com/augments/Pinball_mayhem_augment.webp", "폴터가이스트": "https://arammayhem.com/augments/Poltergeist_mayhem_augment.webp", "간지럼 괴물": "https://arammayhem.com/augments/tickle-monster.webp", "상어 미끼": "https://arammayhem.com/augments/Shark_Bait_mayhem_augment.webp", "날쌘걸음": "https://arammayhem.com/augments/Quickstep_mayhem_augment.webp", "신성한 눈덩이": "https://arammayhem.com/augments/Holy_Snowball_mayhem_augment.webp", "트럼펫 폭발": "https://arammayhem.com/augments/brass-blast.webp", "감쇠 광선": "https://raw.communitydragon.org/latest/game/assets/ux/cherry/augments/icons/shrinkray_large.png", "점멸 2": "https://arammayhem.com/augments/Flash_2_mayhem_augment.webp", "공포": "https://arammayhem.com/augments/Terror_mayhem_augment.webp", "갈라진 하늘 업그레이드": "https://arammayhem.com/augments/Upgrade_Infinity_Edge_mayhem_augment.webp", "연쇄 반응": "https://arammayhem.com/augments/Chain_Reaction_mayhem_augment.webp", "아티스트 보호": "https://arammayhem.com/augments/hands-off-the-talent.webp", "바늘꽂이": "https://arammayhem.com/augments/Pin_Cushion_mayhem_augment.webp", "다중 공격": "https://arammayhem.com/augments/Multishot_mayhem_augment.webp", "빙글빙글": "https://arammayhem.com/augments/Spin_Me_Right_Round_mayhem_augment.webp", "RISE": "https://arammayhem.com/augments/rise.webp", "유리 대포": "https://arammayhem.com/augments/Glass_Cannon_mayhem_augment.webp", "나는 왕이다": "https://arammayhem.com/augments/King_Me_mayhem_augment.webp", "도망갈 수 없어": "https://arammayhem.com/augments/Stuck_In_Here_With_Me_mayhem_augment.webp"};
var AUG_SYMBOL = ["✦", "◆", "●"];
function augIconHtml(name, rarity) {
  var r = (rarity >= 0 && rarity <= 2) ? rarity : 2;
  var url = AUG_ICONS[name];
  if (!url) return '<span class="aug-ico rar-ico-' + r + '" aria-hidden="true"><span class="aug-sym">' + AUG_SYMBOL[r] + "</span></span>";
  return '<span class="aug-ico rar-ico-' + r + '"><img class="aug-ico-img" src="' + esc(url) +
    '" alt="" width="36" height="36" loading="lazy" decoding="async" data-rarity="' + r + '"></span>';
}
document.addEventListener("error", function (e) {
  var img = e.target;
  if (!img || !img.classList || !img.classList.contains("aug-ico-img")) return;
  var r = Number(img.getAttribute("data-rarity")) || 0;
  if (img.parentNode) img.parentNode.innerHTML = '<span class="aug-sym" aria-hidden="true">' + AUG_SYMBOL[r] + "</span>";
}, true);
document.addEventListener("click", function (e) {
  var card = e.target && e.target.closest ? e.target.closest(".aug-card") : null;
  if (!card) return;
  var open = card.classList.toggle("open");
  card.setAttribute("aria-expanded", open ? "true" : "false");
});
function augCardHtml(o) {
  var grade = o.grade ? '<span class="aug-grade' + (/^S/.test(o.grade) ? " g-s" : "") + '">' + esc(o.grade) + "</span>" : "";
  var rar = o.showRarity ? '<span class="rar-badge rar-' + o.rarity + '">' + RARITY_LABEL[o.rarity] + "</span>" : "";
  return '<button type="button" class="aug-card" aria-expanded="false" aria-label="' + esc(o.name) + ' 설명 펼치기">' +
    augIconHtml(o.name, o.rarity) +
    '<span class="aug-body"><span class="aug-top">' +
    (o.rankLabel ? '<span class="aug-rank' + (o.rankTop ? " top" : "") + '">' + esc(o.rankLabel) + "</span>" : "") +
    '<span class="aug-name">' + esc(o.name) + "</span>" + grade + rar + "</span>" +
    (o.desc ? '<span class="aug-desc">' + esc(o.desc) + "</span>" : "") +
    (o.meta ? '<span class="aug-meta">' + esc(o.meta) + "</span>" : "") +
    "</span></button>";
}
function augItemHtml(rank, name, rarity, grade, desc, meta) {
  return "<li>" + augCardHtml({ rankLabel: rank + ".", name: name, rarity: rarity,
    grade: grade, desc: desc, meta: meta }) + "</li>";
}
function augMetaByName(name) {
  var augs = mayhemData().augs;
  for (var i = 0; i < augs.length; i++) if (augs[i][0] === name) return augs[i];
  return null;
}
function augColsHtml(cols) {
  return '<div class="aug-grid">' + RARITY_LABEL.map(function (label, r) {
    var items = cols[r] || [];
    return '<div class="aug-col"><h3><span class="rar-badge rar-' + r + '">' + label + "</span> 추천</h3>" +
      (items.length ? '<ul class="aug-list">' + items.join("") + "</ul>"
                    : '<p class="sub small">추천 데이터가 없어요.</p>') + "</div>";
  }).join("") + "</div>";
}
function augmentSectionHtml(colsHtml, captionHtml) {
  return '<section class="panel pad"><h2 class="sec">추천 증강 <span class="small dim" style="font-weight:700">보이면 먼저 고르세요 · 위에 있을수록 우선</span></h2>' +
    '<p class="sub small">' + captionHtml + "</p>" + colsHtml + "</section>";
}
function augmentRecSnapshotHtml(championId) {
  var entries = mayhemData().champs[String(championId)];
  if (!entries || !entries.length) return "";
  var cols = [[], [], []];
  entries.forEach(function (e) {
    var aug = mayhemData().augs[e[0]];
    if (!aug) return;
    var r = (aug[1] >= 0 && aug[1] <= 2) ? aug[1] : 2;
    var meta = "전체 " + aug[3] + "위" + (e[1] ? " · 이 챔피언 선택률 " + (e[1] / 100).toFixed(1) + "%" : "");
    cols[r].push(augItemHtml(cols[r].length + 1, aug[0], r, aug[2], aug[5], meta));
  });
  return augmentSectionHtml(augColsHtml(cols), esc(mayhemSnapshotCaption()));
}
function augmentRecLiveHtml(live) {
  var cols = [[], [], []];
  RARITY_LABEL.forEach(function (label, r) {
    (live.cols[label] || []).forEach(function (it, i) {
      var snap = augMetaByName(it.name);
      cols[r].push(augItemHtml(i + 1, it.name, r,
        snap ? snap[2] : "", it.why || (snap ? snap[5] : ""),
        snap ? "전체 " + snap[3] + "위" : ""));
    });
  });
  return augmentSectionHtml(augColsHtml(cols),
    "패치 " + esc(live.patch || mayhemData().patch) + " 기준");
}
function loadMayhemLiveChamp(championId) {
  if (Object.prototype.hasOwnProperty.call(mayhemLiveChamp, championId)) {
    return Promise.resolve(mayhemLiveChamp[championId]);
  }
  if (mayhemLiveChampPromise[championId]) return mayhemLiveChampPromise[championId];
  var key = champKey(championId);
  if (!key || !("DOMParser" in window)) { mayhemLiveChamp[championId] = null; return Promise.resolve(null); }
  mayhemLiveChampPromise[championId] = fetchText(
    window.DataService.endpoints.arampick + "/champions/" + key.toLowerCase() + "/", 15000).then(function (text) {
    var doc = new DOMParser().parseFromString(text, "text/html");
    var meta = parseMayhemMeta(doc.body ? doc.body.textContent : "");
    var cols = { "프리즘": [], "골드": [], "실버": [] };
    var seen = {};
    doc.querySelectorAll(".aug-col").forEach(function (col) {
      var rarEl = col.querySelector(".rar");
      var label = rarEl ? rarEl.textContent.trim() : "";
      if (!cols[label]) return;
      col.querySelectorAll("li").forEach(function (li) {
        var b = li.querySelector("b");
        var sum = li.querySelector(".a-sum");
        if (!b) return;
        var name = b.textContent.trim();
        if (!name || seen[label + ":" + name] || cols[label].length >= 4) return;
        seen[label + ":" + name] = true;
        cols[label].push({ name: name, why: sum ? sum.textContent.trim() : "" });
      });
    });
    var total = cols["프리즘"].length + cols["골드"].length + cols["실버"].length;
    var live = (meta && total >= 3) ? { date: meta.date, patch: meta.patch, cols: cols } : null;
    mayhemLiveChamp[championId] = live;
    return live;
  }, function () { mayhemLiveChamp[championId] = null; return null; });
  return mayhemLiveChampPromise[championId];
}
function renderAugmentRec(championId) {
  var box = $("aram-aug");
  if (!box) return;
  var html = augmentRecSnapshotHtml(championId);
  box.innerHTML = html || '<section class="panel pad"><h2 class="sec">추천 증강</h2>' +
    '<p class="sub small">이 챔피언의 증강 추천 데이터가 아직 없어요.</p>' +
    '<p class="sub small">' + esc(mayhemSnapshotCaption()) + "</p></section>";
  loadMayhemLiveChamp(championId).then(function (live) {
    if (!guideSelection || guideSelection.mode !== "aram" || guideSelection.championId !== championId) return;
    var boxNow = $("aram-aug");
    if (!boxNow) return;
    if (live && live.date >= mayhemData().date) boxNow.innerHTML = augmentRecLiveHtml(live);
  });
}

/* 증강 티어표 */
function augTierSnapshotRows() {
  return mayhemData().augs.map(function (a) {
    return { rank: a[3], name: a[0], rarity: a[1], tier: a[2], pick: a[4] / 100, why: a[5] };
  }).filter(function (row) {
    return augTierFilter === "ALL" || row.rarity === Number(augTierFilter);
  }).slice(0, 24);
}
function augTierLiveRows() {
  var rows = [];
  RARITY_LABEL.forEach(function (label, r) {
    (mayhemLiveTier.cols[label] || []).forEach(function (it, i) {
      rows.push({ rank: i + 1, name: it.name, rarity: r, builds: it.builds, why: it.why });
    });
  });
  if (augTierFilter !== "ALL") rows = rows.filter(function (row) { return row.rarity === Number(augTierFilter); });
  else rows.sort(function (a, b) { return b.builds - a.builds; });
  return rows.slice(0, 24).map(function (row, i) {
    if (augTierFilter === "ALL") row.rank = i + 1;
    return row;
  });
}
function augTierSectionHtml() {
  var live = mayhemLiveTier && mayhemLiveTier.date >= mayhemData().date;
  var chips = [["ALL", "전체"], ["0", "프리즘"], ["1", "골드"], ["2", "실버"]].map(function (o) {
    return '<button type="button" class="chip" data-augrar="' + o[0] + '" data-on="' + (augTierFilter === o[0]) +
      '" aria-pressed="' + (augTierFilter === o[0]) + '">' + o[1] + "</button>";
  }).join("");
  var rows = live ? augTierLiveRows() : augTierSnapshotRows();
  var caption = "패치 " + esc((live && mayhemLiveTier.patch) || mayhemData().patch) + " 기준";
  return '<section class="panel pad"><h2 class="sec">증강 티어표</h2>' +
    '<p class="sub small">' + caption + "</p>" +
    '<div class="toolbar" role="group" aria-label="증강 등급 선택">' + chips + "</div>" +
    '<div style="margin-top:8px">' + rows.map(function (row) {
      var snap = live ? augMetaByName(row.name) : null;
      var grade = row.tier || (snap ? snap[2] : "");
      var desc = row.why || (snap ? snap[5] : "");
      var meta = live
        ? (snap ? "전체 " + snap[3] + "위 · " : "") + (row.builds ? "빌드 " + row.builds.toLocaleString() + "개" : "")
        : "선택률 " + row.pick.toFixed(1) + "%";
      return '<div class="aug-tier-row">' + augCardHtml({
        rankLabel: row.rank + "위", rankTop: row.rank <= 3, name: row.name,
        rarity: row.rarity, grade: grade, showRarity: true, desc: desc, meta: meta
      }) + "</div>";
    }).join("") + "</div></section>";
}
function bindAugTier(scope) {
  scope.querySelectorAll("[data-augrar]").forEach(function (b) {
    b.addEventListener("click", function () {
      augTierFilter = b.getAttribute("data-augrar");
      var box = $("aug-tier");
      if (box) { box.innerHTML = augTierSectionHtml(); bindAugTier(box); }
    });
  });
}
function ensureMayhemLiveTier() {
  if (mayhemLiveTierPromise) return mayhemLiveTierPromise;
  if (!("DOMParser" in window)) return Promise.resolve(null);
  mayhemLiveTierPromise = fetchText(window.DataService.endpoints.arampick + "/augments/ranking/", 15000).then(function (text) {
    var doc = new DOMParser().parseFromString(text, "text/html");
    var meta = parseMayhemMeta(doc.body ? doc.body.textContent : "");
    var cols = { "프리즘": [], "골드": [], "실버": [] };
    doc.querySelectorAll("ol.rank").forEach(function (ol) {
      var sec = ol.closest ? ol.closest("section") : null;
      var rarEl = sec ? sec.querySelector(".rar") : null;
      var label = rarEl ? rarEl.textContent.trim() : "";
      if (!cols[label]) return;
      ol.querySelectorAll("li").forEach(function (li) {
        var b = li.querySelector("b"), sum = li.querySelector(".s"), n = li.querySelector(".n");
        if (!b) return;
        cols[label].push({ name: b.textContent.trim(), why: sum ? sum.textContent.trim() : "",
          builds: n ? (parseInt(n.textContent.replace(/[^0-9]/g, ""), 10) || 0) : 0 });
      });
    });
    var total = cols["프리즘"].length + cols["골드"].length + cols["실버"].length;
    mayhemLiveTier = (meta && total >= 30) ? { date: meta.date, patch: meta.patch, cols: cols } : null;
    return mayhemLiveTier;
  }, function () {
    mayhemLiveTier = null;
    return null;
  }).then(function (live) {
    var box = $("aug-tier");
    if (box && currentTab === "aram") { box.innerHTML = augTierSectionHtml(); bindAugTier(box); }
    return live;
  });
  return mayhemLiveTierPromise;
}

var ROLE_LABEL = { TANK: "탱커", FIGHTER: "전사", SLAYER: "암살자", ASSASSIN: "암살자",
  MAGE: "마법사", MARKSMAN: "원딜", CONTROLLER: "서포터", SUPPORT: "서포터" };
function roleLabel(name) {
  return String(name || "").split("|").map(function (k) { return ROLE_LABEL[k] || k; })
    .filter(function (v, i, a) { return a.indexOf(v) === i; }).join("·");
}
function normalizeRoleStat(v) {
  if (!v || typeof v !== "object" || !v.name || !v.stats) return null;
  var st = v.stats;
  return { name: v.name, play: num(st.play) || 0, win: num(st.win) || 0,
    winRate: num(st.win_rate) || 0, roleRate: num(st.role_rate) || 0 };
}
var champListCache = null;      /* { rows, asOf, tier, matchCount, isFallback } */
var champListPromise = null;
var champTier = "emerald_plus";
var CHAMP_TIER_LABEL = {
  all: "전체 티어", iron: "아이언", bronze: "브론즈", silver: "실버", gold: "골드",
  platinum: "플래티넘", emerald: "에메랄드", diamond: "다이아몬드",
  emerald_plus: "에메랄드+", master_plus: "마스터+"
};
/* 통계 서버에 연결이 안 될 때 보여주는 저장본 (2026-12-20 OP.GG KR 에메랄드+) */
var SNAPSHOT_MATCHES = 1971556;
var snapshotRows = null; /* 저장본은 통계 서버 연결이 안 될 때만 파싱해요 (data-snapshot) */
function snapshotCache() {
  if (!snapshotRows) snapshotRows = JSON.parse(document.getElementById("data-snapshot").textContent);
  var rows = snapshotRows.map(function (r) {
    return {
      id: r[0], play: r[1], winRate: r[2] / 10000, pickRate: r[3] / 10000,
      banRate: r[4] / 10000, kda: r[5] / 100, tier: r[6], rank: r[7], rankPrevPatch: r[8],
      positions: r[9].map(function (p) {
        return { name: POSITION_ORDER[p[0]], play: p[1], winRate: p[2] / 10000,
          pickRate: p[3] / 10000, roleRate: p[4] / 10000, banRate: p[5] / 10000,
          kda: p[6] / 100, tier: p[7], rank: p[8], rankPrevPatch: p[9] };
      })
    };
  });
  return { rows: rows, asOf: "12월 20일 저장본", tier: "emerald_plus",
           matchCount: SNAPSHOT_MATCHES, isFallback: true };
}
var champDetailCache = {};      /* "id:POS" -> { detail, asOf } */

function normalizePositionStat(v) {
  if (!v || typeof v !== "object" || !v.name || !v.stats) return null;
  var s = v.stats, td = s.tier_data || {};
  return {
    name: v.name, play: num(s.play) || 0, winRate: num(s.win_rate) || 0,
    pickRate: num(s.pick_rate) || 0, roleRate: num(s.role_rate) || 0,
    banRate: num(s.ban_rate) || 0, kda: num(s.kda) || 0,
    tier: num(td.tier), rank: num(td.rank), rankPrevPatch: num(td.rank_prev_patch)
  };
}
function normalizeChampionRow(v) {
  if (!v || typeof v !== "object" || num(v.id) == null || !v.average_stats) return null;
  var a = v.average_stats;
  return {
    id: v.id, play: num(a.play) || 0, winRate: num(a.win_rate) || 0,
    pickRate: num(a.pick_rate) || 0, banRate: num(a.ban_rate) || 0,
    kda: num(a.kda) || 0, tier: num(a.tier), rank: num(a.rank),
    rankPrevPatch: num((a.tier_data || {}).rank_prev_patch),
    positions: (Array.isArray(v.positions) ? v.positions : []).map(normalizePositionStat).filter(Boolean),
    roles: (Array.isArray(v.roles) ? v.roles : []).map(normalizeRoleStat).filter(Boolean)
  };
}
function loadChampionList(force) {
  if (champListCache && champListCache.tier === champTier && !force) return Promise.resolve(champListCache);
  if (champListPromise && !force) return champListPromise;
  var tier = champTier;
  champListPromise = fetchJson(OPGG_CHAMPION + "?tier=" + tier, 25000).then(function (raw) {
    var rows = (raw && Array.isArray(raw.data) ? raw.data : []).map(normalizeChampionRow).filter(Boolean);
    if (!rows.length) throw new Error("챔피언 통계가 비어 있어요");
    champListCache = { rows: rows, asOf: fmtNow(), tier: tier,
      matchCount: raw && raw.meta ? num(raw.meta.match_count) : null, isFallback: false };
    champListPromise = null;
    return champListCache;
  }, function (e) {
    champListPromise = null;
    /* 연결이 안 되면 빈 화면 대신 저장본이라도 보여줘 */
    if (tier === "emerald_plus") { champListCache = snapshotCache(); return champListCache; }
    throw e;
  });
  return champListPromise;
}
function loadAramList(force) {
  if (aramListCache && !force) return Promise.resolve(aramListCache);
  if (aramListPromise && !force) return aramListPromise;
  aramListPromise = fetchJson(OPGG_ARAM, 25000).then(function (raw) {
    var rows = (raw && Array.isArray(raw.data) ? raw.data : []).map(normalizeChampionRow).filter(Boolean);
    if (!rows.length) throw new Error("증바람 통계가 비어 있어요");
    aramListCache = { rows: rows, asOf: fmtNow() };
    aramListPromise = null;
    return aramListCache;
  }, function (e) { aramListPromise = null; throw e; });
  return aramListPromise;
}
function aramCaption(asOf) {
  return "챔피언 승률·티어는 OP.GG KR 칼바람 나락 기준" + (asOf ? " · " + asOf + " 조회" : "") +
    (PATCH ? " · 패치 " + PATCH : "") + " · 증강 추천은 아수라장 메타 기준";
}
function mainRoleOf(row) {
  return (row.roles || []).slice().sort(function (a, b) { return b.roleRate - a.roleRate; })[0] || null;
}
function trendHtml(rank, prev) {
  if (rank == null || prev == null || rank === prev) return "";
  var diff = prev - rank;
  return diff > 0
    ? ' <span class="trend-up" title="지난 패치보다 ' + diff + '계단 상승">▲' + diff + "</span>"
    : ' <span class="trend-down" title="지난 패치보다 ' + (-diff) + '계단 하락">▼' + (-diff) + "</span>";
}
function normalizeBuildOptions(v, limit) {
  return (Array.isArray(v) ? v : []).map(function (o) {
    if (!o || !Array.isArray(o.ids) || !o.ids.length) return null;
    return { ids: o.ids.filter(function (i) { return typeof i === "number"; }),
             play: num(o.play) || 0, win: num(o.win) || 0, pickRate: num(o.pick_rate) || 0 };
  }).filter(Boolean).slice(0, limit);
}
function loadChampionDetail(championId, position, mode) {
  var isAram = mode === "aram";
  var key = (isAram ? "aram" : champTier) + ":" + championId + ":" + position;
  if (champDetailCache[key]) return Promise.resolve(champDetailCache[key]);
  var url = isAram ? OPGG_ARAM + "/" + championId + "/none"
    : OPGG_CHAMPION + "/" + championId + "/" + position.toLowerCase() + "?tier=" + champTier;
  return fetchJson(url, 25000).then(function (raw) {
    var data = raw && raw.data;
    if (!data) throw new Error("공략 데이터를 못 가져왔어요");
    var summary = data.summary || {};
    var mastery = (Array.isArray(data.skill_masteries) ? data.skill_masteries : [])[0];
    var firstSkill = (Array.isArray(data.skills) ? data.skills : [])[0];
    var avg = summary.average_stats || {};
    var detail = {
      championId: championId, position: position, mode: isAram ? "aram" : "ranked",
      average: { play: num(avg.play) || 0, winRate: num(avg.win_rate) || 0,
        pickRate: num(avg.pick_rate) || 0, kda: num(avg.kda) || 0,
        tier: num(avg.tier), rank: num(avg.rank),
        rankPrevPatch: num((avg.tier_data || {}).rank_prev_patch) },
      roles: (Array.isArray(summary.roles) ? summary.roles : []).map(normalizeRoleStat).filter(Boolean),
      positions: (Array.isArray(summary.positions) ? summary.positions : []).map(normalizePositionStat).filter(Boolean),
      spells: normalizeBuildOptions(data.summoner_spells, 3),
      runes: (Array.isArray(data.runes) ? data.runes : []).map(function (r) {
        if (!r || num(r.primary_page_id) == null || num(r.secondary_page_id) == null) return null;
        var ids = function (v) { return (Array.isArray(v) ? v : []).filter(function (i) { return typeof i === "number"; }); };
        return {
          primaryPageId: r.primary_page_id, primaryRuneIds: ids(r.primary_rune_ids),
          secondaryPageId: r.secondary_page_id, secondaryRuneIds: ids(r.secondary_rune_ids),
          statModIds: ids(r.stat_mod_ids),
          play: num(r.play) || 0, win: num(r.win) || 0, pickRate: num(r.pick_rate) || 0
        };
      }).filter(Boolean).slice(0, 3),
      coreItems: normalizeBuildOptions(data.core_items, 15),
      starterItems: normalizeBuildOptions(data.starter_items, 3),
      boots: normalizeBuildOptions(data.boots, 3),
      lastItems: normalizeBuildOptions(data.last_items, 20),
      skillMastery: (mastery && Array.isArray(mastery.ids)) ? mastery.ids.filter(function (i) { return typeof i === "string"; }) : [],
      skillOrder: (firstSkill && Array.isArray(firstSkill.order)) ? firstSkill.order.filter(function (i) { return typeof i === "string"; }) : [],
      skillPickRate: firstSkill ? num(firstSkill.pick_rate) : null,
      trends: ((data.trends && Array.isArray(data.trends.win)) ? data.trends.win : [])
        .filter(function (t) { return t && t.version && num(t.rate) != null; })
        .slice(0, 6).reverse()
        .map(function (t) { return { version: String(t.version), rate: t.rate }; }),
      gameLengths: (Array.isArray(data.game_lengths) ? data.game_lengths : [])
        .filter(function (g) { return g && num(g.rate) != null; })
        .map(function (g) { return { length: num(g.game_length) || 0, rate: g.rate }; }),
      counters: (Array.isArray(data.counters) ? data.counters : []).map(function (c) {
        if (!c || num(c.champion_id) == null) return null;
        return { championId: c.champion_id, play: num(c.play) || 0, win: num(c.win) || 0 };
      }).filter(Boolean).slice(0, 80)
    };
    champDetailCache[key] = { detail: detail, asOf: fmtNow() };
    return champDetailCache[key];
  });
}
function mainPositionOf(row) {
  return row.positions.slice().sort(function (a, b) { return b.roleRate - a.roleRate; })[0] || null;
}
function tierBadge(tier) {
  if (tier == null) return '<span class="dim">-</span>';
  var t = Math.min(Math.max(tier, 0), 5);
  return '<span class="tier-badge t' + t + '" title="' + (tier === 0 ? "OP" : tier + "티어") + '">' +
    (tier === 0 ? "OP" : tier) + "</span>";
}
function statsCaption(asOf) {
  var label = CHAMP_TIER_LABEL[champTier] || "에메랄드+";
  var fb = champListCache && champListCache.isFallback && champTier === "emerald_plus";
  return "KR 솔로랭크 " + label + " · OP.GG" + (asOf ? " · " + asOf + (fb ? "" : " 조회") : "") +
    (PATCH ? " · 패치 " + PATCH : "");
}

function bindGuideButtons(scope) {
  scope.querySelectorAll("[data-guide]").forEach(function (b) {
    b.addEventListener("click", function () {
      var parts = b.getAttribute("data-guide").split(":");
      openGuide(Number(parts[0]), parts[1]);
    });
  });
}
function dashArt(cap, row, metaLine) {
  var splash = champSplash(row.id);
  return '<span class="dash-art"><span class="art-letter" aria-hidden="true">' + esc(champName(row.id).slice(0, 1)) + "</span>" +
    (splash ? '<img src="' + splash + '" alt="" width="1215" height="717" loading="lazy" decoding="async" onerror="this.remove()" />' : "") +
    '<span class="cap">' + cap + '</span><span class="art-name"><b>' + esc(champName(row.id)) +
    "</b><span>" + esc(metaLine) + "</span></span></span>";
}
function dashCard(cap, row, big, sub, stack) {
  var pos = mainPositionOf(row);
  return '<button type="button" class="dash-card" data-guide="' + row.id + ":" + (pos ? pos.name : "MID") +
    '" aria-label="' + esc(champName(row.id)) + ' 공략 보기">' +
    dashArt(cap, row, (pos ? POSITION_LABEL[pos.name] : "") + " · 전체 " + (row.rank == null ? "-" : row.rank) + "위") +
    '<span class="dash-body' + (stack ? " stack" : "") + '"><span class="big">' + big + '</span><span class="dash-sub">' + sub + "</span></span></button>";
}
function renderDashboard(cache) {
  var rows = cache.rows;
  var enough = rows.filter(function (r) { return r.play >= 3000; });
  var byWin = enough.slice().sort(function (a, b) { return b.winRate - a.winRate; })[0];
  var byPick = rows.slice().sort(function (a, b) { return b.pickRate - a.pickRate; })[0];
  var byBan = rows.slice().sort(function (a, b) { return b.banRate - a.banRate; })[0];
  var riser = rows.filter(function (r) { return r.rank != null && r.rankPrevPatch != null && r.rank <= 60; })
    .sort(function (a, b) { return (b.rankPrevPatch - b.rank) - (a.rankPrevPatch - a.rank); })[0];
  var html = '<section><div class="sec-head">' +
    '<h2 class="sec">오늘의 메타</h2><p class="sec-caption">' +
    esc(statsCaption(cache.asOf)) + (cache.matchCount ? " · " + cache.matchCount.toLocaleString() + "판 분석" : "") + "</p></div>";
  html += '<div class="dash-grid">' +
    (byWin ? dashCard("승률왕", byWin, pct(byWin.winRate), byWin.play.toLocaleString() + "판 기준") : "") +
    (byPick ? dashCard("픽률왕 · 가장 많이 나와요", byPick, pct(byPick.pickRate), "승률 " + pct(byPick.winRate)) : "") +
    (byBan ? dashCard("밴률왕 · 밴 추천", byBan, pct(byBan.banRate), "승률 " + pct(byBan.winRate) + " · 픽률 " + pct(byPick ? byBan.pickRate : 0)) : "") +
    (riser ? dashCard("급상승 · 지난 패치 대비", riser, "▲" + (riser.rankPrevPatch - riser.rank) + "계단",
      "지난 패치 " + riser.rankPrevPatch + "위 → " + riser.rank + "위", true) : "") +
    "</div>";
  html += '<div class="pos-meta">' + POSITION_ORDER.map(function (pos) {
    var top = rows.map(function (r) {
      var p = r.positions.filter(function (x) { return x.name === pos; })[0];
      return p && p.rank != null ? { row: r, p: p } : null;
    }).filter(Boolean).sort(function (a, b) { return a.p.rank - b.p.rank; }).slice(0, 3);
    return '<div class="col"><h3>' + POSITION_LABEL[pos] + ' 메타</h3>' + top.map(function (t) {
      return '<button type="button" data-guide="' + t.row.id + ":" + pos + '">' +
        '<b class="dim" style="width:14px;text-align:center">' + t.p.rank + "</b>" + champIcon(t.row.id, 34) +
        '<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>' +
        esc(champName(t.row.id)) + '</b></span><span class="wr-pill">' + pct(t.p.winRate) + "</span></button>";
    }).join("") + "</div>";
  }).join("") + "</div></section>";
  var el = $("home-dashboard");
  el.innerHTML = html;
  bindGuideButtons(el);
  var rail = $("rail-op");
  if (rail) {
    var top5 = rows.filter(function (r) { return r.rank != null; })
      .sort(function (a, b) { return a.rank - b.rank; }).slice(0, 5);
    rail.innerHTML = top5.map(function (r) {
      var pos = mainPositionOf(r);
      return '<button type="button" data-guide="' + r.id + ":" + (pos ? pos.name : "MID") + '">' +
        '<b style="width:16px;text-align:center;color:#5383E8">' + r.rank + "</b>" + champIcon(r.id, 36) +
        '<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>' + esc(champName(r.id)) + '</b> <span class="small" style="color:#8B93A7">' +
        esc(pos ? POSITION_LABEL[pos.name] : "") + '</span></span><span class="wr-pill">' + pct(r.winRate) + "</span></button>";
    }).join("");
    bindGuideButtons(rail);
  }
  var hs = $("hero-stats");
  if (hs) {
    hs.innerHTML = '<span class="hstat"><small>챔피언</small><b>' + Object.keys(metaData().champions).length + '<span class="unit">명</span></b></span>' +
      '<span class="hstat"><small>분석한 게임</small><b>' + (cache.matchCount ? cache.matchCount.toLocaleString() + '<span class="unit">판</span>' : "—") + "</b></span>" +
      '<span class="hstat"><small>KR 솔로랭크 통계</small><b>' + esc(CHAMP_TIER_LABEL[cache.tier] || "에메랄드+") + "</b></span>" +
      '<span class="hstat"><small>패치</small><b>' + (PATCH ? esc(PATCH.replace(/\.1$/, "")) : "—") + "</b></span>";
  }
}

/* 홈 챔피언 티어표 (포지션 필터) */
var homeTierPos = "ALL";
function renderHomeRanking() {
  var el = $("home-ranking");
  if (!champListCache) el.innerHTML = '<p class="sub" style="text-align:center;padding:24px 0">챔피언 통계를 불러오는 중…</p>';
  loadChampionList(false).then(function (cache) {
    renderDashboard(cache);
    var entries = cache.rows.map(function (row) {
      var pos = homeTierPos === "ALL" ? mainPositionOf(row)
        : row.positions.filter(function (x) { return x.name === homeTierPos; })[0];
      if (!pos) return null;
      var rank = homeTierPos === "ALL" ? row.rank : pos.rank;
      if (rank == null) return null;
      return {
        row: row, pos: pos, rank: rank,
        tier: homeTierPos === "ALL" ? row.tier : pos.tier,
        winRate: homeTierPos === "ALL" ? row.winRate : pos.winRate,
        pickRate: homeTierPos === "ALL" ? row.pickRate : pos.pickRate,
        banRate: homeTierPos === "ALL" ? row.banRate : pos.banRate,
        kda: homeTierPos === "ALL" ? row.kda : pos.kda
      };
    }).filter(Boolean).sort(function (a, b) { return a.rank - b.rank; }).slice(0, 10);
    var filters = POSITION_ORDER.concat(["ALL"]).map(function (pos) {
      return '<button type="button" class="ht-filter" data-ht-pos="' + pos + '" data-on="' + (homeTierPos === pos) +
        '" aria-pressed="' + (homeTierPos === pos) + '">' + (pos === "ALL" ? "전체" : POSITION_LABEL[pos]) + "</button>";
    }).join('<span class="ht-dot" aria-hidden="true">·</span>');
    var html = '<section class="panel home-tier-panel">' +
      '<div class="ht-head"><h2 class="sec">챔피언 티어표</h2>' +
      '<div class="ht-filters" role="group" aria-label="포지션 선택">' + filters + "</div></div>" +
      '<p class="ht-caption">' + esc(statsCaption(cache.asOf)) + "</p>" +
      '<div class="ht-cols"><span class="ht-c-rank">순위</span><span>챔피언</span>' +
      '<span class="ht-c-pos">포지션</span><span class="ht-c-tier">티어</span>' +
      '<span class="ht-c-num">승률</span><span class="ht-c-num ht-c-pick">픽률</span>' +
      '<span class="ht-c-num ht-c-ban">밴률</span><span class="ht-c-num">KDA</span></div>';
    entries.forEach(function (e) {
      html += '<button type="button" class="ht-row" data-guide="' + e.row.id + ":" + e.pos.name +
        '" aria-label="' + esc(champName(e.row.id)) + ' 공략 보기">' +
        '<span class="ht-rank">' + e.rank + "</span>" +
        '<span class="champ-cell">' + champIcon(e.row.id, 34) +
        '<span class="nm">' + esc(champName(e.row.id)) + "</span></span>" +
        '<span class="ht-pos">' + esc(POSITION_LABEL[e.pos.name] || e.pos.name) + "</span>" +
        '<span class="ht-tier">' + tierBadge(e.tier) + "</span>" +
        '<span class="ht-num bold">' + pct(e.winRate) + "</span>" +
        '<span class="ht-num dim ht-c-pick">' + pct(e.pickRate) + "</span>" +
        '<span class="ht-num dim ht-c-ban">' + pct(e.banRate) + "</span>" +
        '<span class="ht-num dim">' + e.kda.toFixed(2) + ":1</span></button>";
    });
    html += '<button type="button" id="home-ranking-more" class="ranking-more">티어표 전체 보기</button></section>';
    el.innerHTML = html;
    el.querySelectorAll("[data-ht-pos]").forEach(function (b) {
      b.addEventListener("click", function () { homeTierPos = b.getAttribute("data-ht-pos"); renderHomeRanking(); });
    });
    bindGuideButtons(el);
    $("home-ranking-more").addEventListener("click", function () { switchTab("tier"); });
  }, function (e) {
    el.innerHTML = '<section class="panel pad" style="text-align:center"><p class="sub">챔피언 통계를 지금 못 가져왔어요. (' +
      esc(e.message || "네트워크 오류") + ')</p><button type="button" class="btn-ghost" id="home-ranking-retry" style="margin-top:12px">다시 불러오기</button></section>';
    $("home-ranking-retry").addEventListener("click", function () { champListCache = null; renderHomeRanking(); });
  });
}

;

"use strict";
/* ---------------- 챔피언 공략 탭 ---------------- */
var guidePosition = "ALL";
var guideSearch = "";
var guideSort = "rank";
var guideSelection = null; /* { championId, position, mode } */
var aramRole = "ALL";
var aramSearch = "";
var aramSort = "rank";

function openGuide(championId, position) {
  guideSelection = { championId: championId, position: position || "MID", mode: "ranked" };
  if (currentTab !== "guide") switchTab("guide", true);
  setHash("guide/" + championId + "/" + guideSelection.position);
  renderGuideDetail();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function openAramGuide(championId) {
  guideSelection = { championId: championId, position: "NONE", mode: "aram" };
  if (currentTab !== "aram") switchTab("aram", true);
  setHash("aram/" + championId);
  renderGuideDetail();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
/* ---------------- 프로 빌드 (딥롤 프로 선수 전적) ----------------
   선수 이름만 고정해 두고 소속·포지션·KR 계정은 딥롤 프로 정보에서 실시간으로
   받아요. 계정이 확인되지 않은 선수는 화면에 내보내지 않고, 최근 판이 없으면
   없다고 그대로 표시해요. */
var PRO_ROSTER = {
  TOP: ["Zeus", "Kiin", "Kingen", "Siwoo", "Morgan", "DnDn"],
  JUNGLE: ["Oner", "Canyon", "Cuzz", "Pyosik", "Kanavi", "Peanut"],
  MID: ["Faker", "Chovy", "ShowMaker", "Bdd", "Scout", "Clozer"],
  ADC: ["Gumayusi", "Peyz", "Ruler", "Deft", "Teddy", "Aiming"],
  SUPPORT: ["Keria", "Delight", "Kellin", "Andil", "Lehends", "Effort"]
};
var PRO_POS_FROM_API = { Top: "TOP", Jungle: "JUNGLE", Mid: "MID", Bot: "ADC", Support: "SUPPORT" };
var PRO_POS_FROM_MATCH = { Top: "TOP", Jungle: "JUNGLE", Middle: "MID", Bot: "ADC", Supporter: "SUPPORT" };
var proInfoCache = {};
var proRecentCache = {};
var proChampCache = {};
var proView = { position: "MID", name: null, token: 0 };

function proApi(path, params) {
  return fetchJson(window.DataService.endpoints.deeplol + path + "?" +
    new URLSearchParams(params).toString(), 20000);
}
function loadProInfo(name) {
  if (proInfoCache[name]) return proInfoCache[name];
  proInfoCache[name] = proApi("/summoner/strm_pro_info", { name: name, status: "pro" }).then(function (d) {
    if (!d || d.status !== "pro" || !Array.isArray(d.account_list)) return null;
    var kr = d.account_list.filter(function (a) { return a && a.platform_id === "KR" && a.puu_id; });
    if (!kr.length) return null;
    kr.sort(function (a, b) { return (b.last_game_date || 0) - (a.last_game_date || 0); });
    var acc = kr[0];
    return {
      name: d.name || name,
      team: (d.team_al && d.team_al !== "-") ? d.team_al : "",
      position: PRO_POS_FROM_API[d.position] || "",
      account: acc.riot_id || "", tag: acc.riot_tag || "", puuId: acc.puu_id,
      tier: acc.tier || "", lp: acc.lp, lastGame: acc.last_game_date || 0
    };
  }, function () { delete proInfoCache[name]; return null; });
  return proInfoCache[name];
}
function loadProGame(info, matchId) {
  return proApi("/match/match-cached", { match_id: matchId, platform_id: "KR" }).then(function (m) {
    if (!m || !m.match_basic_dict || !Array.isArray(m.participants_list)) return null;
    var me = m.participants_list.filter(function (x) { return x.puu_id === info.puuId; })[0];
    if (!me) return null;
    var opp = m.participants_list.filter(function (x) {
      return x.side !== me.side && x.position === me.position;
    })[0] || null;
    return { info: info, basic: m.match_basic_dict, me: me, opp: opp };
  }, function () { return null; });
}
/* 실패하면 null, 기록이 없으면 빈 배열로 구분해요 */
function loadProGames(info, championId, count) {
  return proApi("/match/matches", {
    puu_id: info.puuId, platform_id: "KR", offset: "0", count: String(count),
    queue_type: "ALL", champion_id: String(championId || 0),
    only_list: "1", last_updated_at: "1"
  }).then(function (d) {
    var list = (d && Array.isArray(d.match_id_list)) ? d.match_id_list : [];
    return Promise.all(list.slice(0, count).map(function (it) { return loadProGame(info, it.match_id); }));
  }).then(function (games) { return games.filter(Boolean); }, function () { return null; });
}
function proRuneIds(me) {
  var r = me.rune_detail_dict || {};
  return [r.perk_0, r.perk_1, r.perk_2, r.perk_3, r.perk_4, r.perk_5]
    .filter(function (id) { return id > 0; });
}
function proGameCardHtml(g, opts) {
  opts = opts || {};
  var me = g.me, basic = g.basic, stat = me.final_stat_dict || {}, info = g.info;
  var remake = !!basic.is_remake;
  var result = remake ? "다시하기" : (me.is_win ? "승리" : "패배");
  var kda = stat.deaths > 0 ? ((stat.kills + stat.assists) / stat.deaths).toFixed(2) : "Perfect";
  var r = me.rune_detail_dict || {};
  var runeIds = proRuneIds(me);
  var dict = me.final_item_dict || {};
  var items = "";
  for (var i = 0; i <= 6; i++) {
    var itemId = dict["item_" + i];
    items += itemId ? itemIcon(itemId, 30) : '<span class="pro-empty-item" aria-hidden="true"></span>';
  }
  var meta = [queueLabel(basic.queue_id), relTime(Math.floor(basic.creation_timestamp)) || "",
    basic.game_version ? "패치 " + basic.game_version : "", POS_LABEL[me.position] || ""]
    .filter(Boolean).join(" · ");
  var player = (info.team ? info.team + " " : "") + info.name;
  var tree = "";
  if (r.perk_primary_style && r.perk_sub_style) {
    tree = '<details class="pro-rune-tree"><summary>룬 페이지 전체 보기</summary>' +
      '<div class="rt-cols pro-rt-cols">' +
      '<div class="rt-col primary"><div class="rt-path">' + runePageIcon(r.perk_primary_style, 22) +
      esc(runePageName(r.perk_primary_style)) + '<span class="rt-path-kind">메인 룬</span></div>' +
      runeTreeRows(r.perk_primary_style, runeIds.slice(0, 4), true) + "</div>" +
      '<div class="rt-col secondary"><div class="rt-path">' + runePageIcon(r.perk_sub_style, 22) +
      esc(runePageName(r.perk_sub_style)) + '<span class="rt-path-kind">보조 룬</span></div>' +
      runeTreeRows(r.perk_sub_style, runeIds.slice(4, 6), false) +
      '<div class="rt-shards"><div class="rt-shards-label">능력치 파편</div>' +
      statShardRows([r.stat_perk_0, r.stat_perk_1, r.stat_perk_2]) + "</div></div></div></details>";
  }
  return '<article class="pro-game"><div class="pro-game-head">' +
    (opts.linkChampion
      ? '<button type="button" class="pro-champ-btn" data-pro-champ="' + me.champion_id +
        '" data-pro-pos="' + esc(me.position || "") + '" aria-label="' +
        esc(champName(me.champion_id)) + ' 공략 보기">' + champIcon(me.champion_id, 44) + "</button>"
      : champIcon(me.champion_id, 44)) +
    '<div class="pro-game-who"><p class="pro-game-title">' +
    (opts.linkPro
      ? '<button type="button" class="pro-name-btn" data-pro-name="' + esc(info.name) + '">' +
        esc(player) + "</button>"
      : "<b>" + esc(player) + "</b>") +
    '<span class="dim"> · ' + esc(champName(me.champion_id)) +
    (g.opp ? " vs " + esc(champName(g.opp.champion_id)) : "") + "</span></p>" +
    '<p class="pro-game-meta"><span class="' + (remake ? "dim" : me.is_win ? "pro-win" : "pro-lose") + '">' +
    result + "</span> " + stat.kills + " / " + stat.deaths + " / " + stat.assists +
    ' <span class="dim">KDA ' + kda + " · " + esc(meta) + "</span></p></div></div>" +
    '<div class="pro-build-row"><div class="pro-items">' + items + "</div>" +
    '<div class="pro-spells-runes">' +
    spellIcon(me.spell_id_dict && me.spell_id_dict.spell_1, 24) +
    spellIcon(me.spell_id_dict && me.spell_id_dict.spell_2, 24) +
    runeIcon(r.perk_0, 24) + runePageIcon(r.perk_sub_style, 24) + "</div></div>" +
    (runeIds.length
      ? '<p class="pro-rune-names">' + esc(runeIds.map(runeName).join(" · ")) + "</p>" : "") +
    tree + "</article>";
}
function bindProButtons(scope) {
  scope.querySelectorAll("[data-pro-open]").forEach(function (b) {
    b.addEventListener("click", function () { openProBuild(b.getAttribute("data-pro-open")); });
  });
  scope.querySelectorAll("[data-pro-name]").forEach(function (b) {
    b.addEventListener("click", function () {
      var name = b.getAttribute("data-pro-name");
      var pos = proView.position;
      POSITION_ORDER.forEach(function (p) {
        if (PRO_ROSTER[p].indexOf(name) >= 0) pos = p;
      });
      openProBuild(pos, name);
    });
  });
  scope.querySelectorAll("[data-pro-champ]").forEach(function (b) {
    b.addEventListener("click", function () {
      openGuide(Number(b.getAttribute("data-pro-champ")),
        PRO_POS_FROM_MATCH[b.getAttribute("data-pro-pos")] || proView.position);
    });
  });
}
/* 챔피언 공략 상세 안 프로 빌드: 같은 포지션 프로의 최근 솔로랭크 같은 챔피언 판 */
function renderGuideProBuild(sel) {
  var box = $("guide-pro-build");
  if (!box) return;
  var names = PRO_ROSTER[sel.position] || [];
  function headHtml(caption) {
    return '<div class="guide-panel-head"><h2 class="sec">프로 빌드</h2>' +
      '<button type="button" class="btn-ghost btn-sm" data-pro-open="' + sel.position +
      '">선수별 최근 판 보기</button></div>' +
      '<p class="sub small">' + esc(POSITION_LABEL[sel.position] || "") +
      " 프로 선수가 최근 솔로랭크에서 " + esc(champName(sel.championId)) +
      " 플레이한 판의 아이템·룬이에요. " + caption + "</p>";
  }
  box.innerHTML = '<section class="panel pad">' + headHtml("딥롤 전적에서 불러오는 중…") + "</section>";
  bindProButtons(box);
  var key = sel.championId + "/" + sel.position;
  if (!proChampCache[key]) {
    proChampCache[key] = Promise.all(names.map(loadProInfo)).then(function (infos) {
      var ok = infos.filter(Boolean);
      return Promise.all(ok.map(function (info) {
        return loadProGames(info, sel.championId, 2).then(function (games) {
          if (!games) return { info: info, games: null };
          return {
            info: info,
            games: games.filter(function (g) {
              return g.basic.queue_id === 420 && !g.basic.is_remake &&
                g.me.champion_id === sel.championId;
            }).slice(0, 2)
          };
        });
      })).then(function (rows) {
        var games = [], failed = infos.length - ok.length;
        rows.forEach(function (row) {
          if (row.games === null) failed++;
          else games = games.concat(row.games);
        });
        games.sort(function (a, b) {
          return b.basic.creation_timestamp - a.basic.creation_timestamp;
        });
        return { games: games.slice(0, 6), failed: failed, checked: ok.length, at: fmtNow() };
      });
    });
  }
  proChampCache[key].then(function (res) {
    if (!guideSelection || guideSelection.championId !== sel.championId ||
        guideSelection.position !== sel.position || guideSelection.mode !== "ranked") return;
    var box2 = $("guide-pro-build");
    if (!box2) return;
    var body;
    if (res.games.length) {
      body = '<div class="pro-game-list">' + res.games.map(function (g) {
        return proGameCardHtml(g, { linkPro: true });
      }).join("") + "</div>" +
      (res.failed ? '<p class="sub small">일부 선수 정보는 불러오지 못했어요.</p>' : "");
    } else if (res.failed >= names.length) {
      body = '<p class="sub">프로 전적을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.</p>' +
        '<button type="button" class="btn-ghost" id="guide-pro-retry" style="margin-top:12px">다시 불러오기</button>';
    } else {
      body = '<p class="sub">최근 솔로랭크에서 이 챔피언을 플레이한 ' +
        esc(POSITION_LABEL[sel.position] || "") + " 프로 선수를 찾지 못했어요." +
        (res.failed ? " 일부 선수 정보는 불러오지 못했어요." : "") + "</p>";
    }
    box2.innerHTML = '<section class="panel pad">' +
      headHtml("딥롤 전적 기준 · " + res.at + " 조회") + body + "</section>";
    bindProButtons(box2);
    var retry = $("guide-pro-retry");
    if (retry) retry.addEventListener("click", function () {
      delete proChampCache[key];
      renderGuideProBuild(sel);
    });
  });
}
function openProBuild(position, name) {
  if (POSITION_ORDER.indexOf(position) < 0) {
    position = (guideSelection && guideSelection.mode === "ranked" && guideSelection.position) || "MID";
  }
  proView.position = position;
  if (name) proView.name = name;
  if (currentTab !== "guide") switchTab("guide", true);
  setHash("pro/" + position + (proView.name ? "/" + encodeURIComponent(proView.name) : ""));
  renderProBuild();
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (window.trackEvent) window.trackEvent("pro_build_open", { position: position });
}
function renderProBuild() {
  var token = ++proView.token;
  $("guide-list").classList.add("hidden");
  $("guide-detail").classList.add("hidden");
  var el = $("guide-pro");
  el.classList.remove("hidden");
  var posChips = POSITION_ORDER.map(function (pos) {
    return '<button type="button" class="chip" data-pro-pos-chip="' + pos + '" data-on="' +
      (proView.position === pos) + '" aria-pressed="' + (proView.position === pos) + '">' +
      POSITION_LABEL[pos] + "</button>";
  }).join("");
  var backLabel = (guideSelection && guideSelection.mode === "ranked")
    ? "← " + champName(guideSelection.championId) + " 공략" : "← 챔피언 목록";
  el.innerHTML =
    '<button type="button" class="btn-ghost btn-sm" id="pro-back">' + esc(backLabel) + "</button>" +
    '<section class="block"><h1 class="page accent">프로 빌드</h1>' +
    '<p class="sub">LCK 프로 선수의 최근 솔로랭크 판에서 챔피언·아이템·룬을 그대로 가져와요. ' +
    "소속·계정은 딥롤 프로 정보 기준이고, 챔피언을 누르면 공략으로 이동해요.</p>" +
    '<div class="toolbar" role="group" aria-label="포지션 선택">' + posChips + "</div>" +
    '<div class="toolbar" id="pro-player-chips" role="group" aria-label="선수 선택">' +
    '<span class="sub small" style="margin:0">선수 정보를 불러오는 중…</span></div></section>' +
    '<div id="pro-games" class="block"></div>';
  $("pro-back").addEventListener("click", function () {
    if (guideSelection && guideSelection.mode === "ranked") {
      setHash("guide/" + guideSelection.championId + "/" + guideSelection.position);
      renderGuideDetail();
    } else {
      guideSelection = null;
      setHash("guide");
      renderGuideList();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  el.querySelectorAll("[data-pro-pos-chip]").forEach(function (b) {
    b.addEventListener("click", function () {
      proView.name = null;
      openProBuild(b.getAttribute("data-pro-pos-chip"));
    });
  });
  var names = PRO_ROSTER[proView.position] || [];
  Promise.all(names.map(loadProInfo)).then(function (infos) {
    if (token !== proView.token) return;
    var ok = infos.filter(Boolean);
    var chipsBox = $("pro-player-chips");
    if (!chipsBox) return;
    if (!ok.length) {
      chipsBox.innerHTML = '<span class="sub small" style="margin:0">선수 정보를 불러오지 못했어요.</span>';
      $("pro-games").innerHTML = '<section class="panel pad"><p class="sub" style="margin:0">' +
        '딥롤 프로 정보에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.</p>' +
        '<button type="button" class="btn-ghost" id="pro-retry" style="margin-top:12px">다시 불러오기</button></section>';
      $("pro-retry").addEventListener("click", function () { renderProBuild(); });
      return;
    }
    if (!proView.name || !ok.some(function (info) { return info.name === proView.name; })) {
      proView.name = ok.slice().sort(function (a, b) { return b.lastGame - a.lastGame; })[0].name;
      setHash("pro/" + proView.position + "/" + encodeURIComponent(proView.name));
    }
    chipsBox.innerHTML = ok.map(function (info) {
      return '<button type="button" class="chip" data-pro-pick="' + esc(info.name) + '" data-on="' +
        (proView.name === info.name) + '" aria-pressed="' + (proView.name === info.name) + '">' +
        esc((info.team ? info.team + " " : "") + info.name) + "</button>";
    }).join("");
    chipsBox.querySelectorAll("[data-pro-pick]").forEach(function (b) {
      b.addEventListener("click", function () {
        openProBuild(proView.position, b.getAttribute("data-pro-pick"));
      });
    });
    var selected = ok.filter(function (info) { return info.name === proView.name; })[0];
    renderProGames(selected, token, infos.length - ok.length);
  });
}
function renderProGames(info, token, failedCount) {
  var box = $("pro-games");
  if (!box || !info) return;
  var tierText2 = (info.tier && info.tier.toLowerCase() !== "unranked")
    ? info.tier + (info.lp != null ? " " + info.lp + " LP" : "") : "";
  var head = '<section class="panel pad"><div class="pro-head-card">' +
    '<span class="pro-player">' + esc((info.team ? info.team + " " : "") + info.name) + "</span>" +
    '<span class="dim">' + esc([POSITION_LABEL[info.position] || "", tierText2,
      info.account ? info.account + "#" + info.tag : "",
      info.lastGame ? "최근 경기 " + (relTime(info.lastGame) || "") : ""]
      .filter(Boolean).join(" · ")) + "</span>" +
    '<a class="small bold" href="https://www.deeplol.gg/pro/' + encodeURIComponent(info.name) +
    '" target="_blank" rel="noopener noreferrer">딥롤에서 보기 ↗</a></div>' +
    '<p class="sub small">최근 솔로랭크 판 기준 · ' + fmtNow() + " 조회" +
    (failedCount ? " · 일부 선수 정보는 불러오지 못했어요" : "") + "</p>";
  box.innerHTML = head + '<p class="sub">최근 판을 불러오는 중…</p></section>';
  if (!proRecentCache[info.name]) {
    proRecentCache[info.name] = loadProGames(info, 0, 12).then(function (games) {
      if (!games) return null;
      return games.filter(function (g) {
        return g.basic.queue_id === 420 && !g.basic.is_remake;
      }).slice(0, 8);
    });
  }
  proRecentCache[info.name].then(function (games) {
    if (token !== proView.token || proView.name !== info.name) return;
    var box2 = $("pro-games");
    if (!box2) return;
    if (games === null) {
      box2.innerHTML = head + '<p class="sub">최근 판을 불러오지 못했어요.</p>' +
        '<button type="button" class="btn-ghost" id="pro-games-retry" style="margin-top:12px">다시 불러오기</button></section>';
      $("pro-games-retry").addEventListener("click", function () {
        delete proRecentCache[info.name];
        renderProGames(info, token, failedCount);
      });
      return;
    }
    if (!games.length) {
      box2.innerHTML = head + '<p class="sub">최근 솔로랭크 기록을 찾지 못했어요. ' +
        "다른 선수를 선택해 보세요.</p></section>";
      return;
    }
    box2.innerHTML = head + '<div class="pro-game-list">' + games.map(function (g) {
      return proGameCardHtml(g, { linkChampion: true });
    }).join("") + "</div></section>";
    bindProButtons(box2);
  });
}
function renderGuideList() {
  if (guideSelection && guideSelection.mode !== "aram") { renderGuideDetail(); return; }
  $("guide-detail").classList.add("hidden");
  $("guide-pro").classList.add("hidden");
  var el = $("guide-list");
  el.classList.remove("hidden");
  var chips = ["ALL"].concat(POSITION_ORDER).map(function (pos) {
    return '<button type="button" class="chip" data-pos="' + pos + '" data-on="' + (guidePosition === pos) +
      '" aria-pressed="' + (guidePosition === pos) + '">' + (pos === "ALL" ? "전체" : POSITION_LABEL[pos]) + "</button>";
  }).join("");
  el.innerHTML =
    '<section><h1 class="page accent">챔피언 공략</h1>' +
    '<p class="sub" id="guide-caption">챔피언 통계를 불러오는 중…</p>' +
    '<button type="button" class="pro-entry" id="guide-pro-entry"><span><b>프로 빌드</b>' +
    '<span class="pro-entry-sub">LCK 프로 선수 최근 솔로랭크 아이템·룬 보기</span></span>' +
    '<span aria-hidden="true">→</span></button>' +
    '<div class="toolbar">' + chips +
    '<span class="grow"><label class="sr-only" for="champion-search">챔피언 이름 검색</label>' +
    '<input class="field" id="champion-search" placeholder="챔피언 검색" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="' + esc(guideSearch) + '"></span></div>' +
    '<div class="toolbar">' +
    '<label class="small bold dim">티어 구간 <select class="field" id="guide-tier" style="width:auto;display:inline-block;margin-left:6px;min-height:40px">' +
    Object.keys(CHAMP_TIER_LABEL).map(function (t) {
      return '<option value="' + t + '"' + (champTier === t ? " selected" : "") + ">" + CHAMP_TIER_LABEL[t] + "</option>";
    }).join("") + "</select></label>" +
    '<label class="small bold dim">정렬 <select class="field" id="guide-sort" style="width:auto;display:inline-block;margin-left:6px;min-height:40px">' +
    [["rank","순위"],["win","승률"],["pick","픽률"],["ban","밴률"],["kda","KDA"],["play","판수"]].map(function (o) {
      return '<option value="' + o[0] + '"' + (guideSort === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
    }).join("") + "</select></label>" +
    '<button type="button" class="btn-ghost" id="guide-refresh">통계 갱신</button></div></section>' +
    '<div id="guide-rows" class="block"></div>';
  el.querySelectorAll("[data-pos]").forEach(function (b) {
    b.addEventListener("click", function () { guidePosition = b.getAttribute("data-pos"); renderGuideList(); });
  });
  $("guide-pro-entry").addEventListener("click", function () {
    openProBuild(guidePosition !== "ALL" ? guidePosition : "MID");
  });
  $("guide-tier").addEventListener("change", function (e) {
    champTier = e.target.value;
    champListCache = null;
    renderGuideList();
    renderHomeRanking();
  });
  $("guide-sort").addEventListener("change", function (e) {
    guideSort = e.target.value;
    renderGuideRows();
  });
  $("champion-search").addEventListener("input", function (e) {
    guideSearch = e.target.value;
    renderGuideRows();
  });
  $("champion-search").addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    var first = document.querySelector("#guide-rows [data-guide]");
    if (first) first.click();
  });
  $("guide-refresh").addEventListener("click", function () {
    var btn = $("guide-refresh");
    btn.disabled = true; btn.textContent = "갱신 중…";
    champListCache = null;
    loadChampionList(true).then(function () { renderGuideList(); renderHomeRanking(); },
      function () { renderGuideList(); });
  });
  renderGuideRows();
}
function renderGuideRows() {
  var area = $("guide-rows");
  if (!area) return;
  if (!champListCache) {
    area.innerHTML = '<p class="sub" style="text-align:center;padding:32px 0">챔피언 통계를 불러오는 중…</p>';
    loadChampionList(false).then(function () { if (!guideSelection) renderGuideRows(); },
      function (e) {
        if (guideSelection) return;
        var cap = $("guide-caption");
        if (cap) cap.textContent = "통계를 못 가져왔어요. (" + (e.message || "네트워크 오류") + ")";
        area.innerHTML = '<div class="panel pad" style="text-align:center"><p class="sub">잠시 뒤 다시 시도해 주세요.</p>' +
          '<button type="button" class="btn-ghost" id="guide-retry" style="margin-top:12px">다시 불러오기</button></div>';
        $("guide-retry").addEventListener("click", function () { renderGuideList(); });
      });
    return;
  }
  var cap = $("guide-caption");
  if (cap) cap.textContent = statsCaption(champListCache.asOf) + " · 챔피언을 누르시면 룬과 아이템이 나와요";
  var q = guideSearch.trim();
  var matchScore = {};
  if (q) championSearchMatches(q, 999).forEach(function (m) { matchScore[m.id] = m.score; });
  var rows = champListCache.rows.filter(function (row) {
    if (q && matchScore[row.id] == null) return false;
    if (!q && guidePosition !== "ALL") {
      var pos = row.positions.filter(function (p) { return p.name === guidePosition; })[0];
      if (!pos || pos.play < 100) return false;
    }
    return true;
  }).sort(function (a, b) {
    if (q && matchScore[a.id] !== matchScore[b.id]) return matchScore[a.id] - matchScore[b.id];
    function stat(row) {
      if (q || guidePosition === "ALL") return row;
      return row.positions.filter(function (p) { return p.name === guidePosition; })[0] || row;
    }
    var sa = stat(a), sb = stat(b);
    if (guideSort === "win") return sb.winRate - sa.winRate;
    if (guideSort === "pick") return sb.pickRate - sa.pickRate;
    if (guideSort === "ban") return b.banRate - a.banRate;
    if (guideSort === "kda") return sb.kda - sa.kda;
    if (guideSort === "play") return sb.play - sa.play;
    return (sa.rank == null ? 999 : sa.rank) - (sb.rank == null ? 999 : sb.rank);
  });
  if (!rows.length) {
    area.innerHTML = '<div class="panel pad" style="text-align:center"><p class="sub">' +
      (q ? '"' + esc(q) + '" 챔피언이 없어요. 이름을 확인해 주세요.' : "조건에 맞는 챔피언이 없어요.") + "</p></div>";
    return;
  }
  var html = '<div class="panel" style="overflow:hidden">' +
    '<div class="rank-head" style="margin-top:0;border-top:none"><span style="text-align:center">순위</span><span>챔피언</span>' +
    '<span class="cell-r">승률</span><span class="cell-r hide-sm">픽률</span><span class="cell-r hide-sm">밴률</span><span class="cell-r hide-sm">KDA</span><span class="cell-r">티어</span></div>';
  rows.forEach(function (row) {
    var useOverall = !!q || guidePosition === "ALL";
    var posStat = useOverall ? mainPositionOf(row)
      : row.positions.filter(function (p) { return p.name === guidePosition; })[0];
    var rank = useOverall ? row.rank : (posStat ? posStat.rank : null);
    var tier = useOverall ? row.tier : (posStat ? posStat.tier : null);
    var winRate = useOverall ? row.winRate : (posStat ? posStat.winRate : row.winRate);
    var pickRate = useOverall ? row.pickRate : (posStat ? posStat.pickRate : row.pickRate);
    var posNames = row.positions.slice(0, 3).map(function (p) { return POSITION_LABEL[p.name] || p.name; }).join(" · ");
    html += '<button type="button" class="rank-row" data-guide="' + row.id + ":" + (posStat ? posStat.name : "MID") +
      '" aria-label="' + esc(champName(row.id)) + ' 공략 보기">' +
      '<span class="rank-num">' + (rank == null ? "-" : rank) +
      trendHtml(rank, posStat ? posStat.rankPrevPatch : row.rankPrevPatch) + "</span>" +
      '<span class="champ-cell">' + champIcon(row.id, 38) +
      '<span style="min-width:0"><span class="nm">' + esc(champName(row.id)) + '</span><br><span class="ps">' + esc(posNames) + "</span></span></span>" +
      '<span class="cell-r bold green">' + pct(winRate) + "</span>" +
      '<span class="cell-r dim hide-sm">' + pct(pickRate) + "</span>" +
      '<span class="cell-r dim hide-sm">' + pct(row.banRate) + "</span>" +
      '<span class="cell-r dim hide-sm">' + (!useOverall && posStat ? posStat.kda : row.kda).toFixed(2) + "</span>" +
      '<span class="cell-r">' + tierBadge(tier) + "</span></button>";
  });
  html += "</div>";
  area.innerHTML = html;
  area.querySelectorAll("[data-guide]").forEach(function (b) {
    b.addEventListener("click", function () {
      var parts = b.getAttribute("data-guide").split(":");
      openGuide(Number(parts[0]), parts[1]);
    });
  });
}


/* 공략 1페이지: 룬 탭 / 스킬표 / 아이템 흐름 */
function runePanelHtml(detail) {
  if (!detail.runes.length) return "";
  var tabs = detail.runes.length > 1
    ? '<div class="rune-tabs" role="tablist" aria-label="추천 룬 세트">' + detail.runes.map(function (r, i) {
        return '<button type="button" class="rune-tab" role="tab" data-rune-tab="' + i +
          '" aria-selected="' + (i === 0) + '">추천 ' + (i + 1) + "</button>";
      }).join("") + "</div>"
    : "";
  return '<section class="panel pad guide-runes"><div class="guide-panel-head"><h2 class="sec">추천 룬</h2>' + tabs + "</div>" +
    '<div class="rt-list">' + detail.runes.map(function (r, i) {
      return '<div data-rune-panel="' + i + '"' + (i === 0 ? "" : ' class="hidden"') + ">" + runeTreeCard(r, i) + "</div>";
    }).join("") + "</div></section>";
}
function skillPanelHtml(detail) {
  var html = '<section class="panel pad"><h2 class="sec">스킬 빌드</h2>';
  if (detail.skillMastery.length) {
    html += '<div class="skill-mastery"><span class="order">' + esc(detail.skillMastery.join(" → ")) + "</span>" +
      '<span class="small dim">마스터 순서</span>' +
      (detail.skillPickRate != null ? '<span class="small dim">이 순서 픽률 ' + pct(detail.skillPickRate) + "</span>" : "") + "</div>";
  }
  if (detail.skillOrder.length) {
    var order = fillSkillOrder(detail.skillOrder, detail.skillMastery);
    html += '<div class="skill-grid" role="img" aria-label="레벨별 스킬 순서: ' +
      esc(order.map(function (sk, i) { return (i + 1) + "레벨 " + sk; }).join(", ")) + '">' +
      "<span></span>" + order.map(function (sk, i) { return '<span class="sk-lv">' + (i + 1) + "</span>"; }).join("") +
      ["Q", "W", "E", "R"].map(function (key) {
        return '<span class="sk-key">' + key + "</span>" + order.map(function (sk) {
          var on = sk === key;
          return '<span class="sk-cell' + (on ? " on" : "") + (key === "R" ? " ult" : "") + '">' + (on ? key : "·") + "</span>";
        }).join("");
      }).join("") + "</div>";
  }
  return html + "</section>";
}
/* 통계 순서가 15레벨까지만 오면 16레벨 R 등 남은 포인트를 마스터 순서대로 채워 18레벨까지 완성해요 */
function fillSkillOrder(rawOrder, mastery) {
  var maxRank = { Q: 5, W: 5, E: 5, R: 3 };
  var counts = { Q: 0, W: 0, E: 0, R: 0 };
  var pref = [];
  (mastery || []).concat(["Q", "W", "E"]).forEach(function (k) {
    if ((k === "Q" || k === "W" || k === "E") && pref.indexOf(k) < 0) pref.push(k);
  });
  var order = [];
  for (var lv = 1; lv <= 18; lv++) {
    var given = rawOrder[lv - 1];
    var pick = null;
    if (maxRank[given] && counts[given] < maxRank[given]) {
      pick = given;
    } else if ((lv === 6 || lv === 11 || lv === 16) && counts.R < maxRank.R) {
      pick = "R";
    } else {
      var cap = Math.ceil(lv / 2);
      pick = pref.filter(function (k) { return counts[k] < Math.min(maxRank[k], cap); })[0] ||
        pref.filter(function (k) { return counts[k] < maxRank[k]; })[0] ||
        (counts.R < maxRank.R ? "R" : "Q");
    }
    counts[pick]++;
    order.push(pick);
  }
  return order;
}
function itemGroupHtml(label, opt, size) {
  if (!opt || !opt.ids.length) return "";
  return '<div class="item-group"><p class="ig-label" style="margin-top:0">' + esc(label) + '</p><span class="ig-icons">' +
    opt.ids.map(function (id, j) {
      return (j > 0 ? '<span class="dim" aria-hidden="true">→</span>' : "") + itemIcon(id, size);
    }).join("") + '</span><p class="ig-names">' + esc(opt.ids.map(itemName).join(" · ")) + "</p>" +
    '<p class="ig-meta">픽률 ' + pct(opt.pickRate) + ' · 승률 <b class="green">' + winRateOf(opt.win, opt.play) + "</b></p></div>";
}
/* 소환사 주문은 왼쪽 룬 카드 아래에 둬서 데스크톱 좌우 높이를 맞춰요 */
function spellPanelHtml(detail) {
  if (!detail.spells.length) return "";
  var sp = detail.spells[0];
  var html = '<section class="panel pad"><h2 class="sec">소환사 주문</h2>' +
    '<div class="spell-row" style="border-top:none;padding-top:0;margin-top:12px"><span class="build-icons">' +
    sp.ids.map(function (id) { return spellIcon(id, 34); }).join("") + '</span><span class="bold" style="font-size:13.5px">' +
    esc(sp.ids.map(spellName).join(" + ")) + '</span><span class="small dim">픽률 ' + pct(sp.pickRate) +
    " · 승률 " + winRateOf(sp.win, sp.play) + "</span></div>";
  if (detail.spells.length > 1) {
    html += '<h3 class="sec small dim" style="margin-top:14px">다른 선택</h3><ul class="build-list" style="margin-top:8px">' +
      detail.spells.slice(1).map(function (opt) {
        return '<li><span class="build-icons">' + opt.ids.map(function (id) { return spellIcon(id, 36); }).join("") +
          '</span><span class="build-names bold">' + esc(opt.ids.map(spellName).join(" + ")) +
          '</span><span class="small dim">픽률 ' + pct(opt.pickRate) + " · 승률 " + winRateOf(opt.win, opt.play) + "</span></li>";
      }).join("") + "</ul>";
  }
  return html + "</section>";
}
/* 완성(전설급) 아이템 id — Data Dragon 16.24.1 기준(하위 재료·신발·소모품 제외, 증바람 변형 id 포함) */
var LEGENDARY_ITEM_IDS = {};
"2065,2501,2502,2503,2504,2510,2512,2517,2520,2522,2523,2524,2525,3003,3004,3026,3031,3032,3033,3036,3039,3046,3050,3053,3065,3068,3071,3072,3073,3074,3075,3078,3083,3084,3085,3087,3089,3091,3094,3095,3100,3102,3107,3109,3110,3115,3116,3118,3119,3124,3128,3131,3135,3137,3139,3142,3143,3146,3152,3153,3156,3157,3161,3165,3179,3181,3190,3222,3302,3430,3504,3508,3742,3748,3814,4004,4005,4010,4011,4012,4013,4015,4016,4017,4401,4402,4403,4628,4629,4633,4643,4645,4646,6333,6609,6610,6616,6617,6620,6621,6631,6653,6655,6657,6662,6664,6665,6672,6673,6675,6676,6692,6694,6695,6696,6697,6698,6699,8010,8020,123430,124011,126697,220001,220002,220003,220004,220005,220006,222065,222502,222503,222504,222510,222512,222517,222522,222523,222524,222525,222526,223002,223003,223004,223026,223031,223032,223033,223036,223039,223046,223050,223053,223065,223068,223069,223071,223072,223073,223074,223075,223078,223084,223085,223087,223089,223091,223094,223095,223100,223102,223107,223109,223110,223115,223116,223118,223119,223124,223135,223137,223139,223142,223143,223146,223152,223153,223156,223157,223161,223165,223172,223181,223190,223222,223302,223504,223508,223742,223748,223814,224004,224005,224401,224403,224628,224629,224633,224645,224646,226333,226609,226610,226616,226617,226620,226621,226630,226631,226653,226655,226657,226662,226664,226665,226668,226672,226673,226675,226676,226692,226693,226694,226695,226696,226697,226698,226699,226701,228001,228002,228009,228020,322065,323003,323004,323050,323075,323107,323109,323110,323119,323190,323222,323504,324005,326616,326617,326620,326621,326657,328020,443054,443055,443056,443058,443059,443060,443061,443062,443063,443064,443069,443079,443081,443083,443090,443193,444636,444637,444644,446632,446656,446667,446671,446691,447100,447101,447102,447103,447104,447105,447106,447107,447108,447109,447110,447111,447112,447113,447114,447115,447116,447118,447119,447120,447121,447122,447123,663039,663056,663058,663059,663060,663146,663172,663193,664011,664644,667101,667109,667112,667666,773001,773004,773005,773022,773025,773026,773027,773031,773035,773046,773050,773056,773060,773063,773064,773065,773068,773069,773071,773072,773073,773074,773075,773078,773083,773084,773085,773087,773089,773091,773100,773102,773107,773109,773110,773114,773115,773116,773124,773128,773131,773135,773139,773142,773143,773146,773151,773152,773153,773154,773156,773157,773161,773165,773172,773174,773190,773206,773207,773209,773222,773504,773512,773516,994403".split(",").forEach(function (id) { LEGENDARY_ITEM_IDS[id] = true; });
function lateItemOptions(detail) {
  var core = detail.coreItems[0];
  var coreIds = core ? core.ids.slice(0, 3) : [];
  var coreBase = {}, coreNames = {};
  coreIds.forEach(function (id) { coreBase[id % 10000] = true; coreNames[itemName(id)] = true; });
  var seen = {};
  return detail.lastItems.filter(function (opt) {
    var id = opt.ids[0];
    if (!LEGENDARY_ITEM_IDS[id]) return false;
    if (coreBase[id % 10000] || coreNames[itemName(id)]) return false;
    if (seen[id % 10000]) return false;
    seen[id % 10000] = true;
    return true;
  });
}
function itemPanelHtml(detail) {
  var core = detail.coreItems[0];
  var lateAll = lateItemOptions(detail);
  var late = lateAll.slice(0, 6);
  var groups = [
    itemGroupHtml("시작 아이템", detail.starterItems[0], 34),
    itemGroupHtml("신발", detail.boots[0], 34),
    itemGroupHtml("핵심 3코어", core ? { ids: core.ids.slice(0, 3), pickRate: core.pickRate, win: core.win, play: core.play } : null, 38)
  ].filter(Boolean);
  var html = '<section class="panel pad"><h2 class="sec">추천 아이템</h2><div class="item-flow">' +
    groups.join('<span class="item-arrow" aria-hidden="true">→</span>');
  if (late.length) {
    html += (groups.length ? '<span class="item-arrow" aria-hidden="true">→</span>' : "") +
      '<div class="item-group"><p class="ig-label" style="margin-top:0">후반 선택</p><div class="item-late">' +
      late.map(function (opt) {
        var id = opt.ids[0];
        return '<div class="late-one">' + itemIcon(id, 34) + '<p class="ig-names">' + esc(itemName(id)) + "</p>" +
          '<p class="ig-meta">승률 ' + winRateOf(opt.win, opt.play) + "</p></div>";
      }).join("") + "</div></div>";
  }
  html += "</div>";
  var alt = buildRowHtml("핵심 아이템 다른 조합", detail.coreItems.slice(1, 5)) +
    buildRowHtml("시작 아이템 다른 선택", detail.starterItems.slice(1)) +
    buildRowHtml("신발 다른 선택", detail.boots.slice(1)) +
    buildRowHtml("후반 아이템 다른 선택", lateAll.slice(6, 12));
  if (alt) html += '<details class="alt-builds"><summary>다른 빌드·선택지 보기</summary><div style="display:grid;gap:16px;padding-top:8px">' + alt + "</div></details>";
  return html + "</section>";
}
function buildRowHtml(title, options) {
  if (!options.length) return "";
  var html = '<div><h3 class="sec small dim">' + esc(title) + '</h3><ul class="build-list">';
  options.forEach(function (opt) {
    html += "<li><span class=\"build-icons\">" + opt.ids.map(function (id, j) {
      return (j > 0 ? '<span class="dim" aria-hidden="true">→</span>' : "") + itemIcon(id, 36);
    }).join("") + '</span><span class="build-names">' +
      esc(opt.ids.map(itemName).join(" · ")) + '</span><span class="small dim">픽률 ' + pct(opt.pickRate) +
      ' · 승률 <b class="green">' + winRateOf(opt.win, opt.play) + "</b></span></li>";
  });
  return html + "</ul></div>";
}
/* 핵심 아이템 조합(상위 15개)을 1코어→2코어→3코어 접두사로 묶어 단계별 승률을 계산해.
   비중은 핵심 조합 표본 안에서의 비율이에요. */
function buildStagesHtml(detail) {
  var combos = (detail.coreItems || []).filter(function (o) { return o.ids.length >= 3; });
  if (!combos.length) return "";
  var stageNames = ["1코어", "2코어", "3코어"];
  var cols = stageNames.map(function (label, stage) {
    var byKey = {};
    combos.forEach(function (o) {
      var ids = o.ids.slice(0, stage + 1);
      var key = ids.join("-");
      if (!byKey[key]) byKey[key] = { ids: ids, play: 0, win: 0, pickRate: 0 };
      byKey[key].play += o.play; byKey[key].win += o.win; byKey[key].pickRate += o.pickRate;
    });
    var top = Object.keys(byKey).map(function (k) { return byKey[k]; })
      .sort(function (a, b) { return b.play - a.play; }).slice(0, 3);
    return '<div class="stage-col"><h3><span class="stage-no">' + (stage + 1) + '단계</span> ' + label + "</h3>" +
      top.map(function (opt) {
        var wr = opt.play > 0 ? opt.win / opt.play : 0;
        return '<div class="stage-opt"><span class="build-icons">' + opt.ids.map(function (id, j) {
          return (j > 0 ? '<span class="dim" aria-hidden="true">→</span>' : "") + itemIcon(id, 34);
        }).join("") + '</span><p class="stage-names">' + esc(opt.ids.map(itemName).join(" · ")) + "</p>" +
          '<div class="wr-bar" aria-hidden="true"><div style="width:' + (wr * 100).toFixed(1) + '%"></div></div>' +
          '<p class="stage-meta"><span>승률 <b class="green">' + winRateOf(opt.win, opt.play) + "</b></span>" +
          "<span>비중 " + pct(opt.pickRate) + "</span><span>" + opt.play.toLocaleString() + "판</span></p></div>";
      }).join("") + "</div>";
  }).join("");
  return '<section class="panel pad block"><h2 class="sec">빌드 단계별 승률</h2>' +
    '<p class="sub small">핵심 아이템 조합을 1코어부터 순서대로 묶어서 계산했어요. 비중은 핵심 빌드가 기록된 경기 안에서의 비율이고, 3코어까지 완성한 경기 기준이라 승률은 전체 승률보다 높게 나올 수 있어요.</p>' +
    '<div class="stage-grid">' + cols + "</div></section>";
}
function roleStatsHtml(detail) {
  var roles = (detail.roles || []).filter(function (r) { return r.play >= 100; })
    .sort(function (a, b) { return b.roleRate - a.roleRate; }).slice(0, 3);
  if (!roles.length) return "";
  return '<section class="panel pad"><h2 class="sec">역할군별 승률</h2>' +
    '<p class="sub small">증바람에서 이 챔피언을 어떤 역할로 굴렸을 때 잘 먹히는지 보여드려요.</p>' +
    '<div class="role-grid">' + roles.map(function (r) {
      return '<div class="role-cell"><p class="cap" style="margin:0">' + esc(roleLabel(r.name)) +
        " · 비중 " + pct(r.roleRate) + '</p><p class="big">승률 <span class="green">' + pct(r.winRate) +
        '</span></p><p class="small dim" style="margin:4px 0 0">' + r.play.toLocaleString() + "판 기준</p></div>";
    }).join("") + "</div></section>";
}
function renderGuideDetail() {
  var sel = guideSelection;
  if (!sel) { renderGuideList(); return; }
  var isAram = sel.mode === "aram";
  var prefix = isAram ? "aram" : "guide";
  $(prefix + "-list").classList.add("hidden");
  if (!isAram) $("guide-pro").classList.add("hidden");
  var el = $(prefix + "-detail");
  el.classList.remove("hidden");
  var entry = champEntry(sel.championId);
  el.innerHTML =
    '<button type="button" class="btn-ghost btn-sm" id="' + prefix + '-back">' + (isAram ? "← 증바람 목록" : "← 챔피언 목록") + '</button>' +
    '<section class="panel guide-head block">' +
    '<div class="guide-head-main">' + champIcon(sel.championId, 56) +
    '<div style="flex:1;min-width:200px"><h1 class="page">' + esc(champName(sel.championId)) +
    '<span class="guide-title-sub">' + esc((isAram ? "증바람 공략" : (POSITION_LABEL[sel.position] || "") + " 공략") + (entry && entry[2] ? " · " + entry[2] : "")) + "</span></h1>" +
    '<div id="' + prefix + '-head-stat"></div></div></div>' +
    '<div class="guide-head-meta"><div id="' + prefix + '-pos-chips" class="toolbar"></div>' +
    '<p class="sub small" id="' + prefix + '-detail-caption"></p></div></section>' +
    (isAram ? '<div id="aram-aug" class="block"></div>' : "") +
    '<div id="' + prefix + '-body" class="block"><p class="sub" style="text-align:center;padding:32px 0">공략을 불러오는 중…</p></div>' +
    (isAram ? "" : '<div id="guide-pro-build" class="block"></div>');
  $(prefix + "-back").addEventListener("click", function () {
    guideSelection = null;
    setHash(isAram ? "aram" : "guide");
    if (isAram) renderAramList(); else renderGuideList();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  if (isAram) renderAugmentRec(sel.championId);
  else renderGuideProBuild(sel);
  loadChampionDetail(sel.championId, sel.position, sel.mode).then(function (cache) {
    if (!guideSelection || guideSelection.championId !== sel.championId || guideSelection.position !== sel.position || guideSelection.mode !== sel.mode) return;
    var detail = cache.detail;
    var posStat = detail.positions.filter(function (p) { return p.name === sel.position; })[0];
    if (isAram && detail.average && detail.average.play > 0) {
      var avg = detail.average;
      $(prefix + "-head-stat").innerHTML =
        '<p style="margin:5px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;font-size:14px">' +
        tierBadge(avg.tier) +
        "<span>증바람 " + (avg.rank == null ? "-" : avg.rank) + "위" + trendHtml(avg.rank, avg.rankPrevPatch) + "</span>" +
        '<span>승률 <b class="green">' + pct(avg.winRate) + "</b></span>" +
        '<span class="dim">픽률 ' + pct(avg.pickRate) + " · KDA " + avg.kda.toFixed(2) +
        " · " + avg.play.toLocaleString() + "판</span></p>";
    } else if (posStat) {
      $(prefix + "-head-stat").innerHTML =
        '<p style="margin:5px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;font-size:14px">' +
        tierBadge(posStat.tier) +
        "<span>" + esc(POSITION_LABEL[sel.position]) + " " + (posStat.rank == null ? "-" : posStat.rank) + "위</span>" +
        '<span>승률 <b class="green">' + pct(posStat.winRate) + "</b></span>" +
        '<span class="dim">픽률 ' + pct(posStat.pickRate) + " · 밴률 " + pct(posStat.banRate) +
        " · KDA " + posStat.kda.toFixed(2) + " · " + posStat.play.toLocaleString() + "판</span></p>";
    }
    if (!isAram && detail.positions.length > 1) {
      $(prefix + "-pos-chips").innerHTML = POSITION_ORDER.filter(function (pos) {
        return detail.positions.some(function (p) { return p.name === pos; });
      }).map(function (pos) {
        return '<button type="button" class="chip" data-gpos="' + pos + '" data-on="' + (sel.position === pos) +
          '" aria-pressed="' + (sel.position === pos) + '">' + POSITION_LABEL[pos] + "</button>";
      }).join("");
      el.querySelectorAll("[data-gpos]").forEach(function (b) {
        b.addEventListener("click", function () { openGuide(sel.championId, b.getAttribute("data-gpos")); });
      });
    }
    $(prefix + "-detail-caption").textContent = isAram ? aramCaption(cache.asOf) : statsCaption(cache.asOf);

    var countersHtml = "";
    var counters = detail.counters.filter(function (c) { return c.play >= 30; });
    var hardest = counters.slice().sort(function (a, b) { return a.win / a.play - b.win / b.play; }).slice(0, 5);
    var easiest = counters.slice().sort(function (a, b) { return b.win / b.play - a.win / a.play; }).slice(0, 5);
    function counterList(title, list, color) {
      if (!list.length) return "";
      return '<div class="counter-col"><h3 class="sec small" style="color:' + color + '">' + title + "</h3><ul>" +
        list.map(function (c) {
          return '<li><button type="button" data-counter="' + c.championId + '" aria-label="' + esc(champName(c.championId)) + ' 공략 보기">' +
            champIcon(c.championId, 30) +
            '<span class="bold" style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px">' + esc(champName(c.championId)) + "</span>" +
            '<span class="small dim">승률 ' + winRateOf(c.win, c.play) + " · " + c.play + "판</span></button></li>";
        }).join("") + "</ul></div>";
    }
    if (hardest.length || easiest.length) {
      countersHtml = '<section class="panel pad block"><h2 class="sec">상대 챔피언</h2>' +
        '<p class="sub small">' + (isAram ? "증바람에서 만났을 때 내 승률 기준 (30판 이상)" : "같은 포지션에서 만났을 때 내 승률 기준 (30판 이상)") + '</p>' +
        '<div class="counter-cols">' +
        counterList("상대하기 힘든 챔피언", hardest, "var(--red)") +
        counterList("상대하기 쉬운 챔피언", easiest, "var(--green)") +
        "</div></section>";
    }
    var trendsHtml = "";
    function lineChart(points, labels) {
      if (points.length < 2) return "";
      var min = Math.min.apply(null, points.concat([0.47]));
      var max = Math.max.apply(null, points.concat([0.53]));
      var W = 320, H = 110, pad = 14;
      var coords = points.map(function (v, i) {
        var x = pad + (W - pad * 2) * i / (points.length - 1);
        var y = H - 26 - (H - 44) * (v - min) / (max - min || 1);
        return [x, y];
      });
      var midY = H - 26 - (H - 44) * (0.5 - min) / (max - min || 1);
      return '<svg viewBox="0 0 ' + W + " " + H + '" style="width:100%;height:auto;display:block" role="img">' +
        '<line x1="' + pad + '" x2="' + (W - pad) + '" y1="' + midY + '" y2="' + midY + '" stroke="rgba(157,176,212,.4)" stroke-dasharray="4 4"/>' +
        '<polyline fill="none" stroke="#5383E8" stroke-width="2.5" points="' +
        coords.map(function (c) { return c[0].toFixed(1) + "," + c[1].toFixed(1); }).join(" ") + '"/>' +
        coords.map(function (c, i) {
          return '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="3.5" fill="#5383E8"/>' +
            '<text x="' + c[0].toFixed(1) + '" y="' + (c[1] - 8) + '" text-anchor="middle" font-size="10" fill="#EAECEF" font-weight="700">' +
            (points[i] * 100).toFixed(1) + '%</text>' +
            '<text x="' + c[0].toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" fill="#8B93A7">' +
            esc(labels[i]) + "</text>";
        }).join("") + "</svg>";
    }
    if (detail.trends.length >= 2 || detail.gameLengths.length >= 2) {
      trendsHtml += '<div class="grid2 block">';
      if (detail.trends.length >= 2) {
        trendsHtml += '<section class="panel pad"><h2 class="sec">패치별 승률 추이</h2><div class="chart-box" style="margin-top:12px">' +
          lineChart(detail.trends.map(function (t) { return t.rate; }),
                    detail.trends.map(function (t) { return t.version; })) + "</div></section>";
      }
      if (detail.gameLengths.length >= 2) {
        trendsHtml += '<section class="panel pad"><h2 class="sec">게임 시간대별 승률</h2><p class="sub small">후반으로 갈수록 강해지는지 약해지는지 봐 주세요</p><div class="chart-box" style="margin-top:12px">' +
          lineChart(detail.gameLengths.map(function (g) { return g.rate; }),
                    detail.gameLengths.map(function (g) { return g.length === 0 ? "0~25분" : g.length + "분+"; })) + "</div></section>";
      }
      trendsHtml += "</div>";
    }
    var adHtml = '<button type="button" class="ad-slot ad-leaderboard ad-creative promo-banner" data-ad-slot="guide-infeed" data-goto="team" aria-label="내전지지 무로그인 5:5 내전 팀짜기 열기">' +
      '<span class="ad-copy"><span class="ad-brand">내전지지 · 내전 팀짜기</span>' +
      '<span class="ad-headline">룬 맞췄으면, 내전 팀도 맞춰 보세요</span>' +
      '<span class="ad-sub">무로그인으로 닉네임만 넣으면 5:5 밸런스 팀을 뽑아 드려요</span></span>' +
      '<span class="ad-visual"><img class="promo-logo" src="data:image/png;base64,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" alt="" width="573" height="243" loading="lazy" decoding="async" /><span class="ad-cta">팀짜기 열기 →</span></span></button>';
    var leftCol = runePanelHtml(detail) + spellPanelHtml(detail);
    var html = '<div class="guide-main block' + (leftCol ? "" : " solo") + '">' +
      (leftCol ? '<div class="guide-side">' + leftCol + "</div>" : "") +
      '<div class="guide-side">' + skillPanelHtml(detail) + itemPanelHtml(detail) + "</div></div>" +
      countersHtml + adHtml + buildStagesHtml(detail) + trendsHtml +
      (isAram ? '<div class="block">' + roleStatsHtml(detail) + "</div>" : "");
    $(prefix + "-body").innerHTML = html;
    /* 프로 빌드 칸은 공략 본문(룬·스킬·아이템) 바로 아래로 옮겨요 */
    if (!isAram) {
      var proBox = $("guide-pro-build");
      var mainEl = el.querySelector(".guide-main");
      if (proBox && mainEl && mainEl.parentNode) {
        mainEl.parentNode.insertBefore(proBox, mainEl.nextSibling);
      }
    }
    el.querySelectorAll("[data-rune-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        var idx = b.getAttribute("data-rune-tab");
        el.querySelectorAll("[data-rune-tab]").forEach(function (t) {
          t.setAttribute("aria-selected", t === b ? "true" : "false");
        });
        el.querySelectorAll("[data-rune-panel]").forEach(function (p) {
          p.classList.toggle("hidden", p.getAttribute("data-rune-panel") !== idx);
        });
      });
    });
    el.querySelectorAll("[data-counter]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (isAram) openAramGuide(Number(b.getAttribute("data-counter")));
        else openGuide(Number(b.getAttribute("data-counter")), sel.position);
      });
    });
  }, function (e) {
    if (!guideSelection || guideSelection.championId !== sel.championId) return;
    $(prefix + "-body").innerHTML = '<div class="panel pad" style="text-align:center"><p class="sub">공략 데이터를 못 가져왔어요. (' +
      esc(e.message || "네트워크 오류") + ')</p><button type="button" class="btn-ghost" id="' + prefix + '-detail-retry" style="margin-top:12px">다시 불러오기</button></div>';
    $(prefix + "-detail-retry").addEventListener("click", function () { renderGuideDetail(); });
  });
}
/* ---------------- 증바람(아수라장) 통계·증강 탭 ---------------- */
function bindAramButtons(scope) {
  scope.querySelectorAll("[data-aram]").forEach(function (b) {
    b.addEventListener("click", function () { openAramGuide(Number(b.getAttribute("data-aram"))); });
  });
}
function aramDashCard(cap, row, big, sub, stack) {
  var role = mainRoleOf(row);
  return '<button type="button" class="aram-meta-card" data-aram="' + row.id +
    '" aria-label="' + esc(champName(row.id)) + ' 증바람 공략 보기">' +
    '<span class="aram-meta-cap">' + cap + "</span>" +
    '<span class="aram-meta-who">' + champIcon(row.id, 44) +
    '<span style="min-width:0"><b>' + esc(champName(row.id)) + "</b><span>" +
    esc((role ? roleLabel(role.name) : "") + " · 증바람 " + (row.rank == null ? "-" : row.rank) + "위") + "</span></span></span>" +
    '<span class="aram-meta-stat"><span class="big">' + big + '</span><span class="dash-sub">' + sub + "</span></span></button>";
}
function renderAramList() {
  if (guideSelection && guideSelection.mode === "aram") { renderGuideDetail(); return; }
  $("aram-detail").classList.add("hidden");
  var el = $("aram-list");
  el.classList.remove("hidden");
  var roleChips = [["ALL", "전체"], ["TANK", "탱커"], ["FIGHTER", "전사"], ["SLAYER", "암살자"],
    ["MAGE", "마법사"], ["MARKSMAN", "원딜"], ["CONTROLLER", "서포터"]].map(function (o) {
    return '<button type="button" class="chip" data-arole="' + o[0] + '" data-on="' + (aramRole === o[0]) +
      '" aria-pressed="' + (aramRole === o[0]) + '">' + o[1] + "</button>";
  }).join("");
  el.innerHTML =
    '<section><h1 class="page accent">증바람 챔피언·증강</h1>' +
    '<p class="sub" id="aram-caption">증바람(아수라장) 통계를 불러오는 중…</p>' +
    '<div class="toolbar" role="group" aria-label="역할군 선택">' + roleChips +
    '<span class="grow"><label class="sr-only" for="aram-search">챔피언 이름 검색</label>' +
    '<input class="field" id="aram-search" placeholder="챔피언 검색" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="' + esc(aramSearch) + '"></span></div>' +
    '<div class="toolbar">' +
    '<label class="small bold dim">정렬 <select class="field" id="aram-sort" style="width:auto;display:inline-block;margin-left:6px;min-height:40px">' +
    [["rank", "순위"], ["win", "승률"], ["pick", "픽률"], ["kda", "KDA"], ["play", "판수"]].map(function (o) {
      return '<option value="' + o[0] + '"' + (aramSort === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
    }).join("") + "</select></label>" +
    '<button type="button" class="btn-ghost" id="aram-refresh">통계 갱신</button></div></section>' +
    '<div id="aram-rows" class="block"></div>';
  el.querySelectorAll("[data-arole]").forEach(function (b) {
    b.addEventListener("click", function () { aramRole = b.getAttribute("data-arole"); renderAramList(); });
  });
  $("aram-sort").addEventListener("change", function (e) { aramSort = e.target.value; renderAramRows(); });
  $("aram-search").addEventListener("input", function (e) { aramSearch = e.target.value; renderAramRows(); });
  $("aram-search").addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    var first = document.querySelector("#aram-rows .rank-row[data-aram]");
    if (first) first.click();
  });
  $("aram-refresh").addEventListener("click", function () {
    var btn = $("aram-refresh");
    btn.disabled = true; btn.textContent = "갱신 중…";
    aramListCache = null;
    mayhemLiveTier = null; mayhemLiveTierPromise = null;
    mayhemLiveChamp = {}; mayhemLiveChampPromise = {};
    loadAramList(true).then(function () { renderAramList(); }, function () { renderAramList(); });
  });
  renderAramRows();
}
function renderAramRows() {
  var area = $("aram-rows");
  if (!area) return;
  if (!aramListCache) {
    area.innerHTML = '<p class="sub" style="text-align:center;padding:32px 0">증바람 통계를 불러오는 중…</p>';
    loadAramList(false).then(function () {
      if (currentTab === "aram" && !(guideSelection && guideSelection.mode === "aram")) renderAramRows();
    }, function (e) {
      if (currentTab !== "aram") return;
      var cap = $("aram-caption");
      if (cap) cap.textContent = "증바람 챔피언 통계를 못 가져왔어요. (" + (e.message || "네트워크 오류") + ") 증강 티어표는 아래에서 볼 수 있어요.";
      area.innerHTML = '<div id="aug-tier">' + augTierSectionHtml() + "</div>" +
        '<div class="panel pad block" style="text-align:center"><p class="sub">챔피언 통계는 잠시 뒤 다시 시도해 주세요.</p>' +
        '<button type="button" class="btn-ghost" id="aram-retry" style="margin-top:12px">다시 불러오기</button></div>';
      bindAugTier(area);
      ensureMayhemLiveTier();
      $("aram-retry").addEventListener("click", function () { renderAramList(); });
    });
    return;
  }
  var cap = $("aram-caption");
  if (cap) cap.textContent = aramCaption(aramListCache.asOf) +
    " · 챔피언을 누르시면 등급별 추천 증강과 전용 룬, 빌드 단계별 승률이 나와요";
  var all = aramListCache.rows;
  function matchesAramRole(row) {
    if (aramRole === "ALL") return true;
    return (row.roles || []).some(function (r) {
      return r.roleRate >= 0.1 && r.name.split("|").some(function (k) {
        return k === aramRole || (aramRole === "SLAYER" && k === "ASSASSIN");
      });
    });
  }
  /* 메타 4장도 선택한 역할군 기준으로 다시 계산해요 */
  var metaRows = all.filter(matchesAramRole);
  var enough = metaRows.filter(function (r) { return r.play >= 3000; });
  var metaPool = enough.length ? enough : metaRows;
  var byWin = metaPool.slice().sort(function (a, b) { return b.winRate - a.winRate; })[0];
  var byPick = metaRows.slice().sort(function (a, b) { return b.pickRate - a.pickRate; })[0];
  var byKda = metaPool.slice().sort(function (a, b) { return b.kda - a.kda; })[0];
  var riserCands = metaRows.filter(function (r) { return r.rank != null && r.rankPrevPatch != null; });
  var riserTop = riserCands.filter(function (r) { return r.rank <= 60; });
  var riser = (riserTop.length ? riserTop : riserCands)
    .sort(function (a, b) { return (b.rankPrevPatch - b.rank) - (a.rankPrevPatch - a.rank); })[0];
  if (riser && riser.rankPrevPatch - riser.rank <= 0) riser = null;
  var metaTitle = aramRole === "ALL" ? "증바람 메타" : (ROLE_LABEL[aramRole] || aramRole) + " 메타";
  var html = '<section><h2 class="sec" style="font-size:19px">' + esc(metaTitle) + '</h2><div class="dash-grid">' +
    (byWin ? aramDashCard("승률왕", byWin, pct(byWin.winRate), byWin.play.toLocaleString() + "판 기준") : "") +
    (byPick ? aramDashCard("픽률왕 · 가장 많이 나와요", byPick, pct(byPick.pickRate), "승률 " + pct(byPick.winRate)) : "") +
    (byKda ? aramDashCard("KDA왕", byKda, byKda.kda.toFixed(2), "승률 " + pct(byKda.winRate)) : "") +
    (riser ? aramDashCard("급상승 · 지난 패치 대비", riser, "▲" + (riser.rankPrevPatch - riser.rank) + "계단",
      "지난 패치 " + riser.rankPrevPatch + "위 → " + riser.rank + "위", true) : "") +
    "</div></section>";
  /* 등급(티어)별 챔피언을 크게 나눠서 메타 바로 아래 보여줘요 (역할군·검색 반영) */
  var q = aramSearch.trim();
  var matchScore = {};
  if (q) championSearchMatches(q, 999).forEach(function (m) { matchScore[m.id] = m.score; });
  var boardRows = all.filter(function (row) {
    if (!matchesAramRole(row)) return false;
    if (q && matchScore[row.id] == null) return false;
    return true;
  });
  var groups = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };
  boardRows.forEach(function (row) {
    if (row.tier == null) return;
    groups[Math.min(5, Math.max(0, row.tier))].push(row);
  });
  var labels = ["OP", "1티어", "2티어", "3티어", "4티어", "5티어"];
  html += '<section class="panel aram-tier-board block"><h2 class="sec">증바람 챔피언 등급표</h2>' +
    (boardRows.length ? labels.map(function (label, t) {
      var list = groups[t].sort(function (a, b) { return (a.rank || 999) - (b.rank || 999); });
      if (!list.length) return "";
      return '<div class="aram-tier-group' + (t === 0 ? " op" : "") + '">' +
        '<div class="aram-tier-head"><span class="aram-tier-badge tb-' + t + '">' + label + "</span>" +
        '<span class="aram-tier-line"></span><span class="aram-tier-count">' + list.length + "명</span></div>" +
        '<div class="aram-tier-champs">' + list.map(function (row) {
          return '<button type="button" class="aram-tier-champ" data-aram="' + row.id +
            '" aria-label="' + esc(champName(row.id)) + ' 증바람 공략 보기" title="' +
            esc(champName(row.id)) + " 승률 " + pct(row.winRate) + " 픽률 " + pct(row.pickRate) + '">' +
            champIcon(row.id, 60) + '<span class="nm">' + esc(champName(row.id)) + "</span>" +
            '<span class="wr">승률 ' + pct(row.winRate) + "</span></button>";
        }).join("") + "</div></div>";
    }).join("") : '<p class="sub" style="text-align:center;padding:20px 0 8px">' +
      (q ? '"' + esc(q) + '" 챔피언이 없어요. 이름을 확인해 주세요.' : "조건에 맞는 챔피언이 없어요.") + "</p>") +
    "</section>";
  html += '<div id="aug-tier" class="block">' + augTierSectionHtml() + "</div>";
  /* 순위표 */
  var rows = boardRows.slice().sort(function (a, b) {
    if (q && matchScore[a.id] !== matchScore[b.id]) return matchScore[a.id] - matchScore[b.id];
    if (aramSort === "win") return b.winRate - a.winRate;
    if (aramSort === "pick") return b.pickRate - a.pickRate;
    if (aramSort === "kda") return b.kda - a.kda;
    if (aramSort === "play") return b.play - a.play;
    return (a.rank == null ? 999 : a.rank) - (b.rank == null ? 999 : b.rank);
  });
  html += '<section class="block"><h2 class="sec">증바람 챔피언 순위</h2>';
  if (!rows.length) {
    html += '<div class="panel pad" style="text-align:center;margin-top:12px"><p class="sub">조건에 맞는 챔피언이 없어요.</p></div></section>';
  } else {
    html += '<div class="panel" style="overflow:hidden;margin-top:12px">' +
      '<div class="rank-head" style="margin-top:0;border-top:none"><span style="text-align:center">순위</span><span>챔피언</span>' +
      '<span class="cell-r">승률</span><span class="cell-r hide-sm">픽률</span><span class="cell-r hide-sm">판수</span><span class="cell-r hide-sm">KDA</span><span class="cell-r">티어</span></div>';
    rows.forEach(function (row) {
      var role = mainRoleOf(row);
      html += '<button type="button" class="rank-row" data-aram="' + row.id +
        '" aria-label="' + esc(champName(row.id)) + ' 증바람 공략 보기">' +
        '<span class="rank-num' + (row.rank != null && row.rank <= 3 ? " top" : "") + '">' +
        (row.rank == null ? "-" : row.rank) + trendHtml(row.rank, row.rankPrevPatch) + "</span>" +
        '<span class="champ-cell">' + champIcon(row.id, 38) +
        '<span style="min-width:0"><span class="nm">' + esc(champName(row.id)) + '</span><br><span class="ps">' +
        esc(role ? roleLabel(role.name) + " " + pct(role.roleRate, 0) : "") + "</span></span></span>" +
        '<span class="cell-r bold green">' + pct(row.winRate) + "</span>" +
        '<span class="cell-r dim hide-sm">' + pct(row.pickRate) + "</span>" +
        '<span class="cell-r dim hide-sm">' + row.play.toLocaleString() + "</span>" +
        '<span class="cell-r dim hide-sm">' + row.kda.toFixed(2) + "</span>" +
        '<span class="cell-r">' + tierBadge(row.tier) + "</span></button>";
    });
    html += "</div></section>";
  }
  area.innerHTML = html;
  bindAramButtons(area);
  bindAugTier(area);
  ensureMayhemLiveTier();
}


;

"use strict";
/* ---------------- 전적 검색 (딥롤 공개 데이터) ---------------- */
var DEEPLOL = window.DataService.endpoints.deeplol;
var recentSearches = []; /* 이 화면에서만 유지 */
var seasonCache = null;
var lastProfile = null;

function loadSeason() {
  if (seasonCache) return Promise.resolve(seasonCache);
  return fetchJson(DEEPLOL + "/common/season-list", 15000).then(function (d) {
    var list = (d && Array.isArray(d.season_list)) ? d.season_list : [];
    seasonCache = list.length ? list[list.length - 1] : null;
    return seasonCache;
  }, function () { return null; });
}
function normalizeMost(c) {
  return {
    id: c.champion_id, play: num(c.games) || 0, win: num(c.wins) || 0,
    lose: num(c.losses) || 0, winRate: num(c.win_rate),
    kda: num(c.kda), kills: num(c.kills), deaths: num(c.deaths), assists: num(c.assists),
    dmgPerMin: num(c.damage_dealt_per_min), takenPerMin: num(c.damage_taken_per_min),
    csPerMin: num(c.cs_per_min), goldDiff15: num(c.gold_diff_15), cs15: num(c.cs_15),
    aiScore: num(c.ai_score), dmgShare: num(c.damage_per_team), goldShare: num(c.gold_per_team),
    versus: (Array.isArray(c.stats_by_enemy) ? c.stats_by_enemy : [])
      .filter(function (v) { return v && v.champion_id > 0 && (num(v.games) || 0) > 0; })
      .map(function (v) {
        return { id: v.champion_id, play: num(v.games) || 0, win: num(v.wins) || 0,
          lose: num(v.losses) || 0, winRate: num(v.win_rate), kda: num(v.kda) };
      })
      .sort(function (a, b) { return b.play - a.play; }).slice(0, 6)
  };
}
function mostByQueue(champStat, key) {
  var stats = champStat && champStat.counter_champion_stats && champStat.counter_champion_stats[key];
  if (!stats) return { most: [], positionRate: null, total: 0 };
  var byPos = stats.enemy_champion_stats || {};
  var all = byPos.All || [];
  var totalRow = all.filter(function (c) { return c && c.champion_id === 0; })[0];
  var posNames = { Top: "탑", Jungle: "정글", Middle: "미드", Bot: "원딜", Supporter: "서폿" };
  var most = all.filter(function (c) { return c && c.champion_id > 0; }).slice(0, 10).map(function (c) {
    var m = normalizeMost(c);
    m.positions = Object.keys(posNames).map(function (pos) {
      var row = (byPos[pos] || []).filter(function (x) { return x && x.champion_id === c.champion_id; })[0];
      return row ? { label: posNames[pos], play: num(row.games) || 0, win: num(row.wins) || 0,
        winRate: num(row.win_rate) } : null;
    }).filter(function (x) { return x && x.play > 0; })
      .sort(function (a, b) { return b.play - a.play; });
    return m;
  });
  return { most: most, positionRate: stats.position_rate || null,
    total: totalRow ? (num(totalRow.games) || 0) : 0 };
}
function searchSummoner(name, tag, region, opts) {
  opts = opts || {};
  var basicUrl = DEEPLOL + "/summoner/summoner?" + new URLSearchParams({
    riot_id_name: name, riot_id_tag_line: tag, platform_id: region
  }).toString();
  return fetchJson(basicUrl, 25000).then(function (basic) {
    var info = basic && basic.summoner_basic_info_dict;
    if (!info || !info.puu_id) throw new Error("소환사를 찾지 못했어요. 닉네임#태그를 확인해 주세요");
    var realtimeUrl = DEEPLOL + "/summoner/summoner-realtime?" + new URLSearchParams({
      platform_id: region, summoner_id: info.summoner_id || "", puu_id: info.puu_id
    }).toString();
    var realtimeP = fetchJson(realtimeUrl, 25000).catch(function () { return null; });
    var champStatP = loadSeason().then(function (season) {
      if (!season) return null;
      var url = DEEPLOL + "/summoner/champion-stat?" + new URLSearchParams({
        puu_id: info.puu_id, season: String(season), platform_id: region
      }).toString();
      return fetchJson(url, 25000).catch(function () { return null; });
    });
    /* 전적 갱신 시간 + LP 그래프(티어 차트)도 같이 받아온다 */
    var updatedP = opts.light ? Promise.resolve(null)
      : fetchJson(DEEPLOL + "/summoner/updated-time?" + new URLSearchParams({
          puu_id: info.puu_id, platform_id: region
        }).toString(), 15000).catch(function () { return null; });
    var tierChartP = opts.light ? Promise.resolve(null)
      : fetchJson(DEEPLOL + "/summoner/tier-chart?" + new URLSearchParams({
          puu_id: info.puu_id, platform_id: region, last_match_id: ""
        }).toString(), 15000).catch(function () { return null; });
    return Promise.all([realtimeP, champStatP, updatedP, tierChartP]).then(function (results) {
      var realtime = results[0], champStat = results[1], updated = results[2], tierChart = results[3];
      var tierInfo = (realtime && realtime.season_tier_info_dict) || {};
      function league(key) {
        var v = tierInfo[key];
        if (!v || !v.tier) return null;
        return {
          tier: tierKeyOf(v.tier), division: num(v.division),
          lp: num(v.league_points), win: num(v.wins) || 0, lose: num(v.losses) || 0,
          ranking: num(v.ranking), highTier: v.high_tier ? tierKeyOf(v.high_tier) : null,
          highLp: num(v.high_lp)
        };
      }
      var queues = {
        total: mostByQueue(champStat, "total"),
        solo: mostByQueue(champStat, "ranked_solo_5x5"),
        flex: mostByQueue(champStat, "ranked_flex_sr")
      };
      function chartRows(key) {
        var rows = (tierChart && Array.isArray(tierChart[key])) ? tierChart[key] : [];
        return rows.filter(function (r) { return r && num(r.timestamp) != null && r.tier; })
          .map(function (r) {
            return { ts: r.timestamp, tier: tierKeyOf(r.tier), division: num(r.division),
              lp: num(r.league_points) || 0 };
          }).sort(function (a, b) { return a.ts - b.ts; });
      }
      return {
        gameName: info.riot_id_name || name, tagLine: info.riot_id_tag_line || tag,
        region: region, level: num(info.level), profileIcon: num(info.profile_id),
        puuId: info.puu_id, summonerId: info.summoner_id || "",
        proName: (info.pro_streamer_info_dict && info.pro_streamer_info_dict.name) || null,
        proTeam: (info.pro_streamer_info_dict && info.pro_streamer_info_dict.pro_team_al) || null,
        solo: league("ranked_solo_5x5"), flex: league("ranked_flex_sr"),
        most: queues.solo.most, positionRate: queues.solo.positionRate, queues: queues,
        updatedAt: updated ? num(updated.updated_timestamp) : null,
        lpChart: { solo: chartRows("ranked_solo_5x5"), flex: chartRows("ranked_flex_sr") },
        previousSeasons: (Array.isArray(info.previous_season_tier_list) ? info.previous_season_tier_list : [])
          .map(function (s) {
            return { season: num(s.season), tier: tierKeyOf(s.tier), division: num(s.division),
                     lp: (num(s.lp) != null && s.lp >= 0) ? s.lp : null };
          }).filter(function (s) { return s.season != null; }),
        fetchedAt: fmtNow(), fetchedAtTs: Date.now()
      };
    });
  });
}
function externalLinks(p) {
  var slug = encodeURIComponent(p.gameName) + "-" + encodeURIComponent(p.tagLine);
  var links = [
    { label: "OP.GG 전체 전적", url: "https://op.gg/lol/summoners/" + p.region.toLowerCase() + "/" + slug },
    { label: "딥롤 전체 전적", url: "https://www.deeplol.gg/summoner/" + p.region.toLowerCase() + "/" + slug }
  ];
  if (p.region === "KR") links.splice(1, 0, { label: "롤PS 전체 전적", url: "https://lol.ps/summoner/" + slug });
  return links;
}
function leagueCardHtml(title, stat) {
  var html = '<div class="panel pad"><p class="small bold dim" style="margin:0">' + title + "</p>";
  if (!stat) {
    return html + '<p class="bold" style="font-size:24px;margin:6px 0 0;color:' + TIER_COLOR.unranked + '">언랭</p>' +
      '<p class="sub small">기록 없음</p></div>';
  }
  var play = stat.win + stat.lose;
  html += '<p class="bold" style="font-size:24px;margin:6px 0 0;color:' + (TIER_COLOR[stat.tier] || "var(--text)") + '">' +
    esc(tierText(stat.tier, stat.division)) +
    (stat.lp != null ? '<span style="font-size:16px;color:var(--text);margin-left:8px">' + stat.lp + " LP</span>" : "") + "</p>";
  if (play > 0) {
    html += '<p class="sub">' + stat.win + "승 " + stat.lose + '패 · 승률 <b class="green">' + winRateOf(stat.win, play) + "</b>" +
      (stat.ranking && stat.ranking > 0 ? " · 래더 " + stat.ranking.toLocaleString() + "위" : "") + "</p>" +
      '<div class="wr-bar"><div style="width:' + (stat.win / play * 100) + '%"></div></div>';
  } else {
    html += '<p class="sub small">기록 없음</p>';
  }
  if (stat.highTier && stat.highLp != null && stat.highLp > 0) {
    html += '<p class="sub small">시즌 최고 ' + esc(tierText(stat.highTier, null)) + " " + stat.highLp.toLocaleString() + " LP</p>";
  }
  return html + "</div>";
}
/* 실제 롤 프로필 아이콘: 딥롤이 주는 profile_id로 이미지를 불러온다.
   한 CDN이 막히거나 새 아이콘이 패치 버전 폴더에 아직 없으면 다음 주소로
   자동 전환하고, 전부 실패할 때만 첫 글자가 보이게 둔다. */
function profileIconUrls(id) {
  return [
    DDRAGON + PATCH + "/img/profileicon/" + id + ".png",
    "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/profile-icons/" + id + ".jpg",
    "https://opgg-static.akamaized.net/meta/images/profile_icons/profileIcon" + id + ".jpg"
  ];
}
function profileIconError(img) {
  var rest = (img.getAttribute("data-fallbacks") || "").split("|").filter(Boolean);
  if (rest.length) {
    img.setAttribute("data-fallbacks", rest.slice(1).join("|"));
    img.src = rest[0];
  } else {
    if (img.parentNode) img.parentNode.classList.remove("has-icon");
    img.remove();
  }
}
function avatarHtml(p, ringColor, extraStyle) {
  var raw = (p.profileIcon != null) ? p.profileIcon
    : (p.profile_id != null ? p.profile_id : p.profileIconId);
  var id = (typeof raw === "string" && /^\d+$/.test(raw.trim())) ? Number(raw) : num(raw);
  var img = "";
  if (id != null && id >= 0) {
    var urls = profileIconUrls(id);
    img = '<img src="' + urls[0] + '" data-fallbacks="' + urls.slice(1).join("|") +
      '" alt="" width="96" height="96" loading="lazy" decoding="async" referrerpolicy="no-referrer"' +
      ' onload="this.parentNode.classList.add(\'has-icon\')" onerror="profileIconError(this)" />';
  }
  var style = (ringColor ? "border-color:" + ringColor + ";" : "") + (extraStyle || "");
  return '<span class="avatar" aria-hidden="true"' +
    (style ? ' style="' + style + '"' : "") + ">" +
    '<span class="avatar-letter">' + esc(String(p.gameName || "?").slice(0, 1)) + "</span>" + img + "</span>";
}
/* ===== 1순위: 갱신 시간 · LP 그래프 · 모스트 상세 · 최근 경기 ===== */
function relTime(tsSec) {
  if (!tsSec) return null;
  var diff = Math.floor(Date.now() / 1000) - tsSec;
  if (diff < 60) return "방금 전";
  if (diff < 3600) return Math.floor(diff / 60) + "분 전";
  if (diff < 86400) return Math.floor(diff / 3600) + "시간 전";
  if (diff < 86400 * 30) return Math.floor(diff / 86400) + "일 전";
  return new Date(tsSec * 1000).toLocaleDateString("ko-KR",
    { timeZone: "Asia/Seoul", year: "numeric", month: "numeric", day: "numeric" });
}
function fmtTs(tsSec) {
  return new Date(tsSec * 1000).toLocaleString("ko-KR",
    { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}
function fmtClock(tsMs) {
  return new Date(tsMs).toLocaleTimeString("ko-KR",
    { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}
function updatedHtml(p) {
  var fetched = p.fetchedAtTs ? fmtClock(p.fetchedAtTs) : p.fetchedAt;
  if (!p.updatedAt) return "최근 조회 · " + esc(fetched);
  return '<span class="updated-line"><span>전적 갱신 <b style="color:var(--text)">' +
    esc(relTime(p.updatedAt)) + '</b> <span class="dim">(' + esc(fmtTs(p.updatedAt)) + ")</span></span>" +
    "<span>조회 · " + esc(fetched) + "</span></span>";
}
/* 티어+단계+LP를 하나의 점수로 바꿔서 그래프를 그린다 (단계당 100점) */
var LP_TIER_BASE = { iron: 0, bronze: 400, silver: 800, gold: 1200, platinum: 1600,
  emerald: 2000, diamond: 2400, master: 2800, grandmaster: 2800, challenger: 2800 };
function lpScore(tier, division, lp) {
  var base = LP_TIER_BASE[tier];
  if (base == null) return null;
  if (DIVISION_TIERS[tier]) return base + (4 - (division || 4)) * 100 + (lp || 0);
  return base + (lp || 0);
}
function lpChartHtml(p) {
  var rows = (p.lpChart && p.lpChart.solo) || [];
  var pts = rows.map(function (r) {
    return { ts: r.ts, tier: r.tier, division: r.division, lp: r.lp,
      score: lpScore(r.tier, r.division, r.lp) };
  }).filter(function (r) { return r.score != null; });
  if (pts.length < 2) return "";
  var W = 720, H = 190, padL = 8, padR = 8, padT = 18, padB = 26;
  var min = Math.min.apply(null, pts.map(function (r) { return r.score; }));
  var max = Math.max.apply(null, pts.map(function (r) { return r.score; }));
  if (max - min < 40) { max += 20; min -= 20; }
  var span = max - min;
  min -= span * 0.12; max += span * 0.12;
  function x(i) { return padL + (W - padL - padR) * (pts.length === 1 ? 0.5 : i / (pts.length - 1)); }
  function y(v) { return padT + (H - padT - padB) * (1 - (v - min) / (max - min)); }
  var line = pts.map(function (r, i) { return x(i).toFixed(1) + "," + y(r.score).toFixed(1); }).join(" ");
  var area = "M" + x(0).toFixed(1) + "," + (H - padB) + " L" +
    pts.map(function (r, i) { return x(i).toFixed(1) + "," + y(r.score).toFixed(1); }).join(" L") +
    " L" + x(pts.length - 1).toFixed(1) + "," + (H - padB) + " Z";
  var first = pts[0], last = pts[pts.length - 1];
  var best = pts.slice().sort(function (a, b) { return b.score - a.score; })[0];
  var diff = last.score - first.score;
  var dots = pts.map(function (r, i) {
    var show = i === 0 || i === pts.length - 1 || r === best;
    return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(r.score).toFixed(1) + '" r="' +
      (show ? 4.5 : 2.4) + '" fill="' + (TIER_COLOR[r.tier] || "#5D6B84") +
      '" stroke="#FFFFFF" stroke-width="1.4"><title>' + esc(fmtTs(r.ts)) + " · " +
      esc(tierText(r.tier, r.division)) + " " + r.lp + " LP</title></circle>";
  }).join("");
  function dateLabel(ts) {
    return new Date(ts * 1000).toLocaleDateString("ko-KR",
      { timeZone: "Asia/Seoul", month: "numeric", day: "numeric" });
  }
  return '<div class="panel pad"><h3 class="sec">LP 그래프 <span class="small dim" style="font-weight:500">솔로랭크 최근 ' +
    pts.length + '일</span></h3>' +
    '<svg class="lp-chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="솔로랭크 LP 변화 그래프. 시작 ' +
    esc(tierText(first.tier, first.division)) + " " + first.lp + " LP, 현재 " +
    esc(tierText(last.tier, last.division)) + " " + last.lp + ' LP">' +
    '<path d="' + area + '" fill="rgba(107,144,113,.30)"/>' +
    '<polyline points="' + line + '" fill="none" stroke="#5383E8" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>' +
    dots +
    '<text x="' + padL + '" y="' + (H - 6) + '" fill="#8B93A7" font-size="12">' + esc(dateLabel(first.ts)) + "</text>" +
    '<text x="' + (W - padR) + '" y="' + (H - 6) + '" fill="#8B93A7" font-size="12" text-anchor="end">' + esc(dateLabel(last.ts)) + "</text>" +
    '<text x="' + x(pts.length - 1).toFixed(1) + '" y="' + Math.max(12, y(last.score) - 10).toFixed(1) +
    '" fill="#EAECEF" font-size="13" font-weight="800" text-anchor="end">' +
    esc(tierText(last.tier, last.division)) + " " + last.lp + " LP</text></svg>" +
    '<div class="lp-legend"><span>현재 <b>' + esc(tierText(last.tier, last.division)) + " " + last.lp + " LP</b></span>" +
    "<span>기간 최고 <b>" + esc(tierText(best.tier, best.division)) + " " + best.lp + " LP</b></span>" +
    "<span>" + pts.length + "일 변화 <b class=\"" + (diff >= 0 ? "green" : "red") + "\">" +
    (diff >= 0 ? "+" : "") + diff + " LP</b></span></div></div>";
}

/* 모스트 챔피언 상세 (전체/솔랭/자랭 탭 + 행을 누르면 상세 펼침) */
var MOST_QUEUE_LABEL = { total: "전체", solo: "솔로랭크", flex: "자유랭크" };
function mostDetailHtml(s) {
  function cell(cap, val) {
    return '<div class="stat-cell"><p class="cap" style="margin:0">' + cap +
      '</p><p class="val" style="margin:3px 0 0">' + val + "</p></div>";
  }
  var cells = "";
  cells += cell("승률", (s.winRate != null ? s.winRate.toFixed(1) + "%" : winRateOf(s.win, s.play)) +
    ' <span class="small dim">' + s.play + "판</span>");
  cells += cell("KDA", (s.kda != null ? s.kda.toFixed(2) : "-") +
    (s.kills != null ? ' <span class="small dim">' + s.kills.toFixed(1) + "/" +
      (s.deaths || 0).toFixed(1) + "/" + (s.assists || 0).toFixed(1) + "</span>" : ""));
  if (s.dmgPerMin != null) cells += cell("분당 딜량", Math.round(s.dmgPerMin).toLocaleString());
  if (s.csPerMin != null) cells += cell("분당 CS", s.csPerMin.toFixed(1));
  if (s.goldDiff15 != null) cells += cell("15분 골드차",
    '<span class="' + (s.goldDiff15 >= 0 ? "green" : "red") + '">' +
    (s.goldDiff15 >= 0 ? "+" : "") + Math.round(s.goldDiff15).toLocaleString() + "</span>");
  if (s.dmgShare != null) cells += cell("팀 딜 비중", s.dmgShare.toFixed(1) + "%");
  if (s.aiScore != null) cells += cell("딥롤 점수", s.aiScore.toFixed(1));
  if (s.cs15 != null) cells += cell("15분 CS", Math.round(s.cs15));
  var pos = (s.positions && s.positions.length)
    ? '<p class="small" style="margin:12px 0 0"><b>포지션</b> <span class="dim">' +
      s.positions.map(function (x) {
        return x.label + " " + x.play + "판" +
          (x.winRate != null ? " (" + x.winRate.toFixed(0) + "%)" : "");
      }).join(" · ") + "</span></p>" : "";
  var versus = (s.versus && s.versus.length)
    ? '<p class="small bold" style="margin:14px 0 0">자주 만난 상대 챔피언</p><ul class="versus-list">' +
      s.versus.map(function (v) {
        var wr = v.winRate != null ? v.winRate : (v.play ? v.win / v.play * 100 : 0);
        return "<li>" + champIcon(v.id, 28) + '<span class="grow">' + esc(champName(v.id)) + "</span>" +
          '<span class="dim">' + v.play + "판</span>" +
          '<b class="' + (wr >= 50 ? "green" : "red") + '">' + wr.toFixed(0) + "%</b>" +
          '<span class="dim">' + v.win + "승 " + v.lose + "패</span></li>";
      }).join("") + "</ul>" : "";
  return '<div class="most-detail"><div class="stat-grid">' + cells + "</div>" + pos + versus +
    '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">' +
    '<button type="button" class="btn-ghost btn-sm" data-most-guide="' + s.id + '">' +
    esc(champName(s.id)) + " 룬·아이템 공략</button>" +
    '<button type="button" class="btn-ghost btn-sm" data-most-matches="' + s.id + '">' +
    "이 챔피언 최근 경기만 보기</button></div></div>";
}
function mostSectionHtml(p) {
  var queues = p.queues || { solo: { most: p.most, total: 0 } };
  var hasAny = ["total", "solo", "flex"].some(function (k) {
    return queues[k] && queues[k].most && queues[k].most.length;
  });
  if (!hasAny) return "";
  return '<div class="panel pad" id="most-section"><h3 class="sec">모스트 챔피언</h3>' +
    '<p class="sub small">챔피언을 누르시면 상세 기록이 펼쳐져요. 큐를 바꿔서 솔랭·자랭 따로 보실 수도 있어요</p>' +
    '<div class="most-tabs" role="group" aria-label="모스트 큐 선택">' +
    ["total", "solo", "flex"].map(function (k) {
      var on = k === "solo" || (!queues.solo.most.length && k === "total");
      return '<button type="button" class="chip" data-most-queue="' + k + '" data-on="' + on +
        '" aria-pressed="' + on + '">' + MOST_QUEUE_LABEL[k] +
        (queues[k] && queues[k].total ? " " + queues[k].total + "판" : "") + "</button>";
    }).join("") + '</div><div id="most-list"></div></div>';
}
function renderMostList(p, queueKey) {
  var box = $("most-list");
  if (!box) return;
  var data = (p.queues && p.queues[queueKey]) || { most: [], total: 0 };
  if (!data.most.length) {
    box.innerHTML = '<p class="sub" style="margin-top:14px">' + MOST_QUEUE_LABEL[queueKey] +
      " 챔피언 기록이 없어요</p>";
    return;
  }
  box.innerHTML = '<ul class="list-rows">' + data.most.map(function (s, i) {
    return '<li style="display:block;padding:0;border-bottom:1px solid rgba(36,54,95,.55)">' +
      '<button type="button" class="most-row-btn" data-most-row="' + i + '" aria-expanded="false" ' +
      'style="padding:10px 0">' + champIcon(s.id, 44) +
      '<span style="flex:1;min-width:0"><span class="bold" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
      esc(champName(s.id)) + '</span><span class="small dim" style="display:block;margin-top:2px">' +
      s.play + "판" + (s.kda != null ? " · KDA " + s.kda.toFixed(2) : "") +
      (s.kills != null ? " (" + s.kills.toFixed(1) + "/" + (s.deaths || 0).toFixed(1) + "/" +
        (s.assists || 0).toFixed(1) + ")" : "") + "</span></span>" +
      '<span style="text-align:right"><span class="bold green" style="display:block">' +
      (s.winRate != null ? s.winRate.toFixed(1) + "%" : winRateOf(s.win, s.play)) +
      '</span><span class="small dim" style="display:block;margin-top:2px">' + s.win + "승 " + s.lose +
      '패</span></span><span class="dim" aria-hidden="true">▾</span></button>' +
      '<div class="hidden" data-most-detail="' + i + '">' + mostDetailHtml(s) + "</div></li>";
  }).join("") + "</ul>";
  box.querySelectorAll("[data-most-row]").forEach(function (b) {
    b.addEventListener("click", function () {
      var detail = box.querySelector('[data-most-detail="' + b.getAttribute("data-most-row") + '"]');
      var open = detail.classList.toggle("hidden") === false;
      b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  box.querySelectorAll("[data-most-guide]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = Number(b.getAttribute("data-most-guide"));
      var pos = "MID";
      if (champListCache) {
        var row = champListCache.rows.filter(function (r) { return r.id === id; })[0];
        var mp = row ? mainPositionOf(row) : null;
        if (mp) pos = mp.name;
      }
      openGuide(id, pos);
    });
  });
  box.querySelectorAll("[data-most-matches]").forEach(function (b) {
    b.addEventListener("click", function () {
      setMatchChampionFilter(Number(b.getAttribute("data-most-matches")));
    });
  });
}
function bindMostSection(p) {
  if (!$("most-section")) return;
  var start = (p.queues && p.queues.solo.most.length) ? "solo" : "total";
  renderMostList(p, start);
  $("most-section").querySelectorAll("[data-most-queue]").forEach(function (b) {
    b.addEventListener("click", function () {
      $("most-section").querySelectorAll("[data-most-queue]").forEach(function (x) {
        var on = x === b;
        x.setAttribute("data-on", on ? "true" : "false");
        x.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderMostList(p, b.getAttribute("data-most-queue"));
    });
  });
}

/* 최근 경기 목록 + 경기 상세 + 큐 타입 필터 */
var QUEUE_LABEL = { 0: "사용자 설정", 100: "전체", 400: "일반", 420: "솔로랭크", 430: "일반",
  440: "자유랭크", 450: "증바람", 480: "신속 대전", 490: "빠른 대전", 700: "격전",
  720: "증바람 격전", 900: "U.R.F", 1020: "단일 챔피언", 1300: "돌격 넥서스",
  1400: "궁극기 주문서", 1700: "아레나", 1710: "아레나", 1900: "U.R.F", 2400: "증바람" };
var MATCH_QUEUES = [
  { key: "all", label: "전체", ids: null },
  { key: "solo", label: "솔로랭크", ids: [420] },
  { key: "flex", label: "자유랭크", ids: [440] },
  { key: "aram", label: "증바람", ids: [2400, 450, 720] },
  { key: "normal", label: "일반", ids: [400, 430, 480, 490] }
];
var POS_ORDER = { Top: 0, Jungle: 1, Middle: 2, Bot: 3, Supporter: 4 };
var POS_LABEL = { Top: "탑", Jungle: "정글", Middle: "미드", Bot: "원딜", Supporter: "서폿" };
var matchState = null; /* { profile, matches, offset, queue, champId, loading, done, token } */
var matchToken = 0;

function queueLabel(id) { return QUEUE_LABEL[id] || "게임"; }
function fmtDuration(sec) {
  sec = Math.round(sec || 0);
  return Math.floor(sec / 60) + "분 " + (sec % 60) + "초";
}
function selfOf(match, puuId) {
  var list = match.participants_list || [];
  return list.filter(function (x) { return x.puu_id === puuId; })[0] || null;
}
function matchMatchesFilter(match) {
  var q = MATCH_QUEUES.filter(function (x) { return x.key === matchState.queue; })[0];
  if (q && q.ids && q.ids.indexOf(match.match_basic_dict.queue_id) < 0) return false;
  if (matchState.champId) {
    var me = selfOf(match, matchState.profile.puuId);
    if (!me || me.champion_id !== matchState.champId) return false;
  }
  return true;
}
function itemsHtml(participant, size) {
  var dict = participant.final_item_dict || {};
  var html = "";
  for (var i = 0; i <= 6; i++) {
    var id = dict["item_" + i];
    html += id ? itemIcon(id, size) : '<span class="empty-item" aria-hidden="true"></span>';
  }
  return html;
}
function matchCardHtml(match, idx) {
  var basic = match.match_basic_dict;
  var me = selfOf(match, matchState.profile.puuId);
  if (!me) return "";
  var stat = me.final_stat_dict || {};
  var remake = !!basic.is_remake;
  var result = remake ? "다시하기" : (me.is_win ? "승리" : "패배");
  var cls = remake ? "remake" : (me.is_win ? "win" : "lose");
  var kda = stat.deaths > 0 ? ((stat.kills + stat.assists) / stat.deaths).toFixed(2) : "Perfect";
  var teams = ["BLUE", "RED"].map(function (side) {
    var rows = (match.participants_list || []).filter(function (x) { return x.side === side; })
      .sort(function (a, b) { return (POS_ORDER[a.position] || 9) - (POS_ORDER[b.position] || 9); });
    return "<ul>" + rows.map(function (x) {
      return '<li class="' + (x.puu_id === matchState.profile.puuId ? "me" : "") + '">' +
        champIcon(x.champion_id, 20) + "<span>" + esc(x.riot_id_name || champName(x.champion_id)) +
        "</span></li>";
    }).join("") + "</ul>";
  }).join("");
  return '<article class="match-card ' + cls + '"><div class="match-main">' +
    '<div><p class="match-result ' + cls + '" style="margin:0">' + result +
    (me.mvp ? '<span class="badge-mvp">MVP</span>' : "") +
    (me.ace ? '<span class="badge-mvp badge-ace">ACE</span>' : "") + "</p>" +
    '<p class="match-meta">' + esc(queueLabel(basic.queue_id)) + "<br>" +
    esc(relTime(Math.floor(basic.creation_timestamp)) || "") + "<br>" +
    fmtDuration(basic.game_duration) + "</p></div>" +
    '<div class="match-self"><span class="match-champ">' + champIcon(me.champion_id, 54) +
    '<span class="lv">Lv.' + (stat.champion_level || "-") + "</span></span>" +
    '<span class="match-spells">' +
    spellIcon(me.spell_id_dict && me.spell_id_dict.spell_1, 25) +
    spellIcon(me.spell_id_dict && me.spell_id_dict.spell_2, 25) + "</span>" +
    '<span class="match-spells">' +
    runeIcon(me.rune_detail_dict && me.rune_detail_dict.perk_0, 25) +
    runePageIcon(me.rune_detail_dict && me.rune_detail_dict.perk_sub_style, 25) + "</span>" +
    '<div class="match-kda"><p class="score" style="margin:0">' + stat.kills + " / " +
    '<span class="red">' + stat.deaths + "</span> / " + stat.assists +
    ' <span class="small dim">KDA ' + kda + "</span></p>" +
    '<p class="sub2" style="margin:3px 0 0">' + esc(champName(me.champion_id)) +
    (POS_LABEL[me.position] ? " · " + POS_LABEL[me.position] : "") +
    " · 킬관여 " + Math.round(stat.kill_point || 0) + "%<br>CS " + (stat.cs || 0) +
    " (" + (stat.cspm || 0).toFixed(1) + "/분) · 딜량 " +
    Math.round(me.total_damage_dealt || 0).toLocaleString() + "</p></div></div>" +
    '<div class="match-teams">' + teams + "</div>" +
    '<div class="match-items">' + itemsHtml(me, 30) + "</div></div>" +
    '<button type="button" class="match-detail-btn" data-match-detail="' + idx +
    '" aria-expanded="false">경기 상세 보기 ▾</button>' +
    '<div class="match-detail hidden" data-match-detail-box="' + idx + '"></div></article>';
}
function teamDetailHtml(match, side) {
  var basic = match.match_basic_dict;
  var rows = (match.participants_list || []).filter(function (x) { return x.side === side; })
    .sort(function (a, b) { return (POS_ORDER[a.position] || 9) - (POS_ORDER[b.position] || 9); });
  if (!rows.length) return "";
  var win = side === "BLUE" ? basic.blue_win : !basic.blue_win;
  var maxDmg = Math.max.apply(null, (match.participants_list || []).map(function (x) {
    return x.total_damage_dealt || 0;
  }).concat([1]));
  var totals = rows.reduce(function (acc, x) {
    var s = x.final_stat_dict || {};
    acc.kills += s.kills || 0; acc.deaths += s.deaths || 0; acc.assists += s.assists || 0;
    acc.gold += x.total_gold || 0; acc.dmg += x.total_damage_dealt || 0;
    return acc;
  }, { kills: 0, deaths: 0, assists: 0, gold: 0, dmg: 0 });
  var title = side === "BLUE" ? "블루팀" : "레드팀";
  var color = side === "BLUE" ? "var(--blue)" : "var(--red)";
  return '<div class="team-detail"><div class="team-detail-head"><h4 style="color:' + color + '">' +
    title + " " + (basic.is_remake ? "다시하기" : (win ? "승리" : "패배")) + "</h4>" +
    '<span class="small dim">' + totals.kills + " / " + totals.deaths + " / " + totals.assists +
    " · 골드 " + Math.round(totals.gold).toLocaleString() +
    " · 딜량 " + Math.round(totals.dmg).toLocaleString() + "</span></div>" +
    rows.map(function (x) {
      var s = x.final_stat_dict || {};
      var kda = s.deaths > 0 ? ((s.kills + s.assists) / s.deaths).toFixed(2) : "Perfect";
      var tier = x.tier && tierKeyOf(x.tier) !== "unranked"
        ? tierText(tierKeyOf(x.tier), x.division) : "언랭";
      var nameBtn = x.riot_id_name
        ? '<button type="button" data-summoner-link="' + esc(x.riot_id_name) + "|" +
          esc(x.riot_id_tag_line || "") + '" title="이 소환사 전적 보기"><span class="nm">' +
          esc(x.riot_id_name) + (x.mvp ? '<span class="badge-mvp">MVP</span>' : "") +
          (x.ace ? '<span class="badge-mvp badge-ace">ACE</span>' : "") + '</span><span class="tm">' +
          esc(champName(x.champion_id)) + " · " + esc(tier) +
          (POS_LABEL[x.position] ? " · " + POS_LABEL[x.position] : "") + "</span></button>"
        : '<span><span class="nm">' + esc(champName(x.champion_id)) + '</span><span class="tm">' +
          esc(tier) + "</span></span>";
      return '<div class="detail-row' +
        (x.puu_id === matchState.profile.puuId ? " me" : "") + '">' +
        '<div class="detail-who">' + champIcon(x.champion_id, 38) + nameBtn + "</div>" +
        '<div class="detail-kda">' + s.kills + "/" + s.deaths + "/" + s.assists +
        "<small>KDA " + kda + " · 킬관여 " + Math.round(s.kill_point || 0) + "%</small></div>" +
        '<div class="detail-num">딜량 <b>' + Math.round(x.total_damage_dealt || 0).toLocaleString() +
        '</b><div class="dmg-bar"><div style="width:' +
        Math.round((x.total_damage_dealt || 0) / maxDmg * 100) + '%"></div></div>' +
        '<span class="dim">받은 피해 ' + Math.round(x.total_damage_taken || 0).toLocaleString() +
        " · CS " + (s.cs || 0) + " · 골드 " + Math.round(x.total_gold || 0).toLocaleString() +
        " · 와드 " + (s.wards_placed || 0) + "/" + (s.vision_wards_bought || 0) + "</span></div>" +
        '<div class="detail-items">' + itemsHtml(x, 26) + "</div></div>";
    }).join("") + "</div>";
}
function matchDetailHtml(match) {
  var basic = match.match_basic_dict;
  return '<p class="small dim" style="margin:0 0 4px">' + esc(queueLabel(basic.queue_id)) +
    " · " + esc(fmtTs(Math.floor(basic.creation_timestamp))) + " · " + fmtDuration(basic.game_duration) +
    (basic.avg_tier ? " · 평균 티어 " + esc(basic.avg_tier) : "") +
    (basic.game_version ? " · 패치 " + esc(basic.game_version) : "") +
    ' · <span class="dim">이름을 누르면 그 소환사 전적으로 가</span></p>' +
    teamDetailHtml(match, "BLUE") + teamDetailHtml(match, "RED");
}
function renderMatchSection() {
  var box = $("match-section");
  if (!box || !matchState) return;
  var shown = matchState.matches.filter(matchMatchesFilter);
  var wins = 0, losses = 0, kills = 0, deaths = 0, assists = 0;
  shown.forEach(function (m) {
    var me = selfOf(m, matchState.profile.puuId);
    if (!me || m.match_basic_dict.is_remake) return;
    if (me.is_win) wins++; else losses++;
    var s = me.final_stat_dict || {};
    kills += s.kills || 0; deaths += s.deaths || 0; assists += s.assists || 0;
  });
  var summary = shown.length
    ? '<div class="match-summary"><span>최근 <b>' + shown.length + "판</b></span>" +
      '<span><b class="accent">' + wins + "승</b> <b class=\"red\">" + losses + "패</b></span>" +
      "<span>승률 <b>" + winRateOf(wins, wins + losses) + "</b></span>" +
      "<span>평균 KDA <b>" + (deaths > 0 ? ((kills + assists) / deaths).toFixed(2) : "Perfect") +
      '</b> <span class="dim">(' + (kills / shown.length).toFixed(1) + "/" +
      (deaths / shown.length).toFixed(1) + "/" + (assists / shown.length).toFixed(1) + ")</span></span>" +
      '<span class="dim">불러온 경기 ' + matchState.matches.length + "판 중</span></div>"
    : "";
  var body;
  if (matchState.loading && !matchState.matches.length) {
    body = '<p class="sub" role="status" style="margin-top:16px"><span class="pulse accent">●</span> 최근 경기 불러오는 중…</p>';
  } else if (matchState.error && !matchState.matches.length) {
    body = '<div class="error-box" style="margin-top:14px"><p class="bold" style="margin:0">최근 경기를 못 불러왔어요</p>' +
      '<p class="sub small">잠시 뒤 다시 시도해 주세요</p>' +
      '<button type="button" class="btn-ghost" id="match-retry" style="margin-top:10px">다시 불러오기</button></div>';
  } else if (!shown.length) {
    body = '<p class="sub" style="margin-top:16px">불러온 최근 ' + matchState.matches.length +
      "판 안에 조건에 맞는 경기가 없어요." +
      (matchState.done ? "" : " 더 불러오면 찾을 수 있을지도 몰라요") + "</p>";
  } else {
    body = '<div class="match-list">' + shown.map(function (m) {
      return matchCardHtml(m, matchState.matches.indexOf(m));
    }).join("") + "</div>";
  }
  box.innerHTML = '<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 14px">' +
    '<h3 class="sec">최근 경기</h3>' +
    (matchState.profile.updatedAt
      ? '<span class="small dim">전적 갱신 ' + esc(relTime(matchState.profile.updatedAt)) +
        " (" + esc(fmtTs(matchState.profile.updatedAt)) + ")</span>" : "") +
    (matchState.profile.fetchedAtTs
      ? '<span class="small dim">조회 ' + esc(fmtClock(matchState.profile.fetchedAtTs)) + "</span>" : "") +
    (matchState.loading && matchState.matches.length
      ? '<span class="small accent" role="status"><span class="pulse">●</span> 갱신 중…</span>' : "") + "</div>" +
    '<div class="queue-chips" role="group" aria-label="큐 타입 필터" style="margin-top:12px">' +
    MATCH_QUEUES.map(function (q) {
      var on = matchState.queue === q.key;
      return '<button type="button" class="chip" data-match-queue="' + q.key + '" data-on="' + on +
        '" aria-pressed="' + on + '">' + q.label + "</button>";
    }).join("") +
    (matchState.champId
      ? '<button type="button" class="chip" id="match-champ-clear" data-on="true">' +
        esc(champName(matchState.champId)) + " 경기만 ✕</button>" : "") +
    "</div>" + summary + body +
    (!matchState.done && matchState.matches.length
      ? '<button type="button" class="btn-ghost" id="match-more" style="width:100%;margin-top:12px" ' +
        (matchState.loading ? "disabled" : "") + ">" +
        (matchState.loading ? "불러오는 중…" : "경기 더 보기") + "</button>" : "") +
    (matchState.done && matchState.matches.length
      ? '<p class="sub small" style="text-align:center;margin-top:12px">여기까지가 불러올 수 있는 최근 경기예요</p>' : "");

  box.querySelectorAll("[data-match-queue]").forEach(function (b) {
    b.addEventListener("click", function () {
      matchState.queue = b.getAttribute("data-match-queue");
      renderMatchSection();
      ensureFilteredMatches();
    });
  });
  var clear = $("match-champ-clear");
  if (clear) clear.addEventListener("click", function () {
    matchState.champId = 0;
    renderMatchSection();
  });
  var more = $("match-more");
  if (more) more.addEventListener("click", function () { loadMoreMatches(); });
  var retry = $("match-retry");
  if (retry) retry.addEventListener("click", function () {
    matchState.error = false;
    loadMoreMatches();
  });
  box.querySelectorAll("[data-match-detail]").forEach(function (b) {
    b.addEventListener("click", function () {
      var idx = Number(b.getAttribute("data-match-detail"));
      var detail = box.querySelector('[data-match-detail-box="' + idx + '"]');
      if (!detail.innerHTML) detail.innerHTML = matchDetailHtml(matchState.matches[idx]);
      var open = detail.classList.toggle("hidden") === false;
      b.setAttribute("aria-expanded", open ? "true" : "false");
      b.textContent = open ? "경기 상세 접기 ▴" : "경기 상세 보기 ▾";
      detail.querySelectorAll("[data-summoner-link]").forEach(function (link) {
        link.addEventListener("click", function () {
          var parts = link.getAttribute("data-summoner-link").split("|");
          if (!parts[0] || !parts[1]) return;
          $("summoner-name").value = parts[0];
          $("summoner-tag").value = parts[1];
          $("region").value = matchState.profile.region;
          runSearch(parts[0], parts[1], matchState.profile.region, { tagTried: true });
        });
      });
    });
  });
}
function loadMoreMatches() {
  if (!matchState || matchState.loading || matchState.done) return Promise.resolve();
  var state = matchState, token = state.token;
  state.loading = true;
  renderMatchSection();
  /* 첫 화면은 10판만 먼저 받아 전판이 빨리 보이게 하고, 더 보기는 20판씩 */
  var count = state.offset === 0 ? 10 : 20;
  var url = DEEPLOL + "/match/matches?" + new URLSearchParams({
    puu_id: state.profile.puuId, platform_id: state.profile.region,
    offset: String(state.offset), count: String(count), queue_type: "ALL",
    champion_id: "0", only_list: "1", last_updated_at: "1"
  }).toString();
  return fetchJson(url, 20000).then(function (data) {
    var list = (data && Array.isArray(data.match_id_list)) ? data.match_id_list : [];
    if (!list.length) { state.done = true; return []; }
    state.offset += list.length;
    if (list.length < count && state.offset >= (state.seededCount || 0)) state.done = true;
    return Promise.all(list.map(function (item) {
      return fetchJson(DEEPLOL + "/match/match-cached?" + new URLSearchParams({
        match_id: item.match_id, platform_id: state.profile.region
      }).toString(), 20000).catch(function () { return null; });
    }));
  }).then(function (details) {
    if (token !== matchToken || matchState !== state) return;
    var seen = {};
    state.matches.forEach(function (m) { seen[m.match_basic_dict.match_id] = 1; });
    (details || []).forEach(function (m) {
      if (m && m.match_basic_dict && m.participants_list && !seen[m.match_basic_dict.match_id]) {
        state.matches.push(m);
        seen[m.match_basic_dict.match_id] = 1;
      }
    });
    state.matches.sort(function (a, b) {
      return b.match_basic_dict.creation_timestamp - a.match_basic_dict.creation_timestamp;
    });
    state.loading = false;
    state.error = false;
    renderMatchSection();
  }, function () {
    if (token !== matchToken || matchState !== state) return;
    state.loading = false;
    state.error = true;
    renderMatchSection();
  });
}
/* 큐/챔피언 필터 결과가 적으면 옛 경기까지 자동으로 더 찾아본다 (최대 100판) */
function ensureFilteredMatches() {
  if (!matchState || matchState.loading || matchState.done) return;
  var shown = matchState.matches.filter(matchMatchesFilter).length;
  if (shown >= 10 || matchState.matches.length >= 100) return;
  loadMoreMatches().then(function () { ensureFilteredMatches(); });
}
function setMatchChampionFilter(champId) {
  if (!matchState) return;
  matchState.champId = champId;
  renderMatchSection();
  ensureFilteredMatches();
  var box = $("match-section");
  if (box) box.scrollIntoView({ behavior: "smooth", block: "start" });
}
function startMatchSection(p, prev) {
  matchToken++;
  var seed = (prev && prev.profile.puuId === p.puuId && prev.matches.length) ? prev : null;
  matchState = { profile: p, matches: seed ? seed.matches.slice() : [], offset: 0,
    queue: seed ? seed.queue : "all", champId: seed ? seed.champId : 0,
    loading: false, done: false, error: false,
    seededCount: seed ? seed.matches.length : 0, token: matchToken };
  renderMatchSection();
  loadMoreMatches();
}
function renderProfile(p, opts) {
  opts = opts || {};
  lastProfile = p;
  setHash("summoner/" + p.region + "/" + encodeURIComponent(p.gameName) + "/" + encodeURIComponent(p.tagLine));
  var posMap = { Top: "탑", Jungle: "정글", Middle: "미드", Bot: "원딜", Supporter: "서폿" };
  var soloColor = TIER_COLOR[p.solo ? p.solo.tier : "unranked"] || "var(--accent)";
  /* 전시즌 티어 칩: 최근 시즌부터 프로필 맨 위에 */
  var seasonChips = p.previousSeasons.slice().sort(function (a, b) { return b.season - a.season; })
    .slice(0, 8).map(function (s) {
      return '<span class="season-chip"><span class="dim">S' + s.season + '</span> ' +
        '<b style="color:' + (TIER_COLOR[s.tier] || "var(--text)") + '">' + esc(tierText(s.tier, s.division)) + "</b>" +
        (s.lp != null && s.lp > 0 ? '<span class="dim"> ' + s.lp + "LP</span>" : "") + "</span>";
    }).join("");
  var tierLine = '<p class="profile-tierline"><span class="region-chip">' + esc(p.region) + "</span>" +
    '<span style="color:' + soloColor + '">' + esc(p.solo ? tierText(p.solo.tier, p.solo.division) : "언랭") + "</span>" +
    (p.solo && p.solo.lp != null ? '<span class="sep">|</span><span>' + p.solo.lp + " LP</span>" : "") +
    (p.solo && p.solo.win + p.solo.lose > 0
      ? '<span class="sep">|</span><span class="dim" style="font-size:14px">' + p.solo.win + "승 " + p.solo.lose +
        "패 · 승률 " + winRateOf(p.solo.win, p.solo.win + p.solo.lose) + "</span>" : "") + "</p>";
  var html = '<section style="display:grid;gap:14px">' +
    '<div class="profile-head">' +
    (seasonChips ? '<div class="profile-seasons" aria-label="전시즌 티어">' + seasonChips + "</div>" : "") +
    '<div class="profile-main">' +
    '<div class="profile-id">' +
    '<span class="avatar-wrap">' + avatarHtml(p, soloColor) +
    (p.level != null ? '<span class="level-badge">Lv.' + p.level + "</span>" : "") + "</span>" +
    '<div class="profile-text">' + tierLine +
    '<h2 class="profile-name" title="' + esc(p.gameName) + "#" + esc(p.tagLine) + '">' +
    esc(p.gameName) + '<span class="tag">#' + esc(p.tagLine) + "</span></h2>" +
    '<div class="profile-meta">' +
    (p.level != null ? '<span class="meta-chip">레벨 <b>' + p.level + "</b></span>" : "") +
    (p.proName ? '<span class="meta-chip gold">' + esc((p.proTeam ? p.proTeam + " " : "") + p.proName) + "</span>" : "") +
    "</div></div></div>" +
    '<div class="profile-update"><span class="updated">' + updatedHtml(p) + "</span>" +
    '<button type="button" class="btn-refresh" id="profile-refresh">새로고침</button></div>' +
    "</div>" +
    (opts.note ? '<p class="refresh-note" id="refresh-note" role="status">' + opts.note + "</p>" : "") +
    '<div class="profile-actions">' +
    '<button type="button" class="btn-primary" id="add-to-team">내전 명단에 추가</button>' +
    '<button type="button" class="btn-ghost" id="profile-copy">전적 요약 복사</button>' +
    externalLinks(p).map(function (l) {
      return '<a class="btn-ghost" href="' + esc(l.url) + '" target="_blank" rel="noreferrer">' + esc(l.label) + "</a>";
    }).join("") + "</div></div>";

  html += '<div class="grid2">' + leagueCardHtml("솔로랭크", p.solo) + leagueCardHtml("자유랭크", p.flex) + "</div>";
  html += lpChartHtml(p);

  if (p.positionRate) {
    var entries = Object.keys(posMap).map(function (k) {
      return { label: posMap[k], v: p.positionRate[k] };
    }).filter(function (e) { return e.v && e.v.games > 0; });
    if (entries.length) {
      html += '<div class="panel pad"><h3 class="sec">포지션 분포 <span class="small dim" style="font-weight:500">솔로랭크</span></h3><div class="pos-bars">' +
        entries.map(function (e) {
          return '<div class="pos-bar"><p style="margin:0" class="bold">' + e.label +
            ' <span class="accent">' + (num(e.v.rate) || 0).toFixed(1) + '%</span></p>' +
            '<div class="track"><div style="width:' + Math.min(100, num(e.v.rate) || 0) + '%"></div></div>' +
            '<p class="small dim" style="margin:6px 0 0">' + e.v.games + "판 · 승률 " + (num(e.v.win_rate) || 0).toFixed(1) + "%</p></div>";
        }).join("") + "</div></div>";
    }
  }

  html += mostSectionHtml(p);
  html += '<div class="panel pad" id="match-section" style="scroll-margin-top:76px"></div>';
  html += "</section>";
  $("search-result").innerHTML = html;
  $("home-ranking").classList.add("hidden");
  $("home-dashboard").classList.add("hidden");
  $("add-to-team").addEventListener("click", function () { addProfileToTeam(p); });
  $("profile-refresh").addEventListener("click", function () { refreshProfile(p); });
  $("profile-copy").addEventListener("click", function () {
    var lines = [p.gameName + "#" + p.tagLine + " (" + p.region + ")"];
    if (p.solo) lines.push("솔로랭크 " + tierText(p.solo.tier, p.solo.division) +
      (p.solo.lp != null ? " " + p.solo.lp + "LP" : "") + " · " + p.solo.win + "승 " + p.solo.lose + "패");
    if (p.most.length) lines.push("모스트: " + p.most.slice(0, 3).map(function (m) {
      return champName(m.id) + " " + m.play + "판"; }).join(", "));
    if (p.updatedAt) lines.push("전적 갱신: " + fmtTs(p.updatedAt) + " (" + relTime(p.updatedAt) + ")");
    var text = lines.join("\n");
    function done() { $("profile-copy").textContent = "복사됐어요!"; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else fallbackCopy(text, done);
  });
  bindMostSection(p);
  startMatchSection(p, opts.prevMatches);
  if (!opts.keepScroll) $("search-result").scrollIntoView({ behavior: "smooth", block: "start" });
}
/* 새로고침: 캐시를 우회해 최신 전적을 다시 가져오고, 화면 위치는 그대로 둬요.
   딥롤 쪽 갱신(renew)은 딥롤 사이트에서만 누를 수 있게 막혀 있어서, 방금 끝난
   판이 딥롤에 아직 반영 안 됐으면 그 한계를 솔직히 알리고, 반영되는 대로
   자동으로 보여주려고 잠시 새 판이 올라오는지 지켜봐요. */
var refreshing = false;
var watchToken = 0;
function deeplolProfileUrl(p) {
  return "https://www.deeplol.gg/summoner/" + p.region.toLowerCase() + "/" +
    encodeURIComponent(p.gameName) + "-" + encodeURIComponent(p.tagLine);
}
function staleNoteHtml(p, watching) {
  return "방금 끝난 판은 딥롤 반영까지 몇 분 걸릴 수 있어요." +
    (watching ? " 새 판이 반영되면 자동으로 보여드릴게요." : "") +
    ' 안 보이면 <a href="' + esc(deeplolProfileUrl(p)) +
    '" target="_blank" rel="noreferrer">딥롤 전적에서 갱신</a>을 한 번 눌러 주세요.';
}
function isStaleProfile(p) {
  return !p.updatedAt || (Date.now() / 1000 - p.updatedAt) > 600;
}
function refreshProfile(p) {
  if (refreshing || searching) return;
  refreshing = true;
  watchToken++;
  var btn = $("profile-refresh");
  var updatedEl = document.querySelector(".profile-update .updated");
  var prevUpdated = updatedEl ? updatedEl.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = "갱신 중…"; btn.setAttribute("aria-busy", "true"); }
  if (updatedEl) updatedEl.innerHTML =
    '<span role="status"><span class="pulse accent">●</span> 최신 전적 가져오는 중…</span>';
  var prev = (matchState && matchState.profile.puuId === p.puuId) ? matchState : null;
  searchSummoner(p.gameName, p.tagLine, p.region).then(function (fresh) {
    refreshing = false;
    var stale = isStaleProfile(fresh);
    renderProfile(fresh, {
      keepScroll: true, prevMatches: prev,
      note: stale ? staleNoteHtml(fresh, true) : ""
    });
    if (stale) watchNewMatch(fresh);
  }, function () {
    refreshing = false;
    if (btn) { btn.disabled = false; btn.textContent = "새로고침"; btn.removeAttribute("aria-busy"); }
    if (updatedEl) updatedEl.innerHTML =
      '<span role="status">갱신에 실패했어요. 잠시 뒤 다시 눌러 주세요</span>';
    setTimeout(function () {
      if (updatedEl && document.body.contains(updatedEl)) updatedEl.innerHTML = prevUpdated;
    }, 4000);
  });
}
/* 갱신 직후 딥롤 반영이 늦으면 25초 간격으로 최대 3분까지 새 판을 확인해요 */
function watchNewMatch(p) {
  var token = ++watchToken;
  var tries = 0;
  function tick() {
    if (token !== watchToken || !matchState || matchState.profile.puuId !== p.puuId) return;
    var knownId = matchState.matches.length
      ? matchState.matches[0].match_basic_dict.match_id : null;
    var url = DEEPLOL + "/match/matches?" + new URLSearchParams({
      puu_id: p.puuId, platform_id: p.region, offset: "0", count: "1",
      queue_type: "ALL", champion_id: "0", only_list: "1", last_updated_at: "1"
    }).toString();
    fetchJson(url, 15000).then(function (data) {
      if (token !== watchToken || !matchState || matchState.profile.puuId !== p.puuId) return;
      var list = (data && Array.isArray(data.match_id_list)) ? data.match_id_list : [];
      var firstId = list.length ? list[0].match_id : null;
      if (firstId && knownId && firstId !== knownId) {
        var note = $("refresh-note");
        if (note) note.innerHTML = "새 경기가 반영됐어요 · " + esc(fmtClock(Date.now()));
        startMatchSection(matchState.profile, matchState);
        return;
      }
      if (++tries < 7) setTimeout(tick, 25000);
      else {
        var note2 = $("refresh-note");
        if (note2) note2.innerHTML = staleNoteHtml(p, false);
      }
    }, function () {
      if (token === watchToken && ++tries < 7) setTimeout(tick, 25000);
    });
  }
  setTimeout(tick, 25000);
}
function renderRecent() {
  var wrap = $("recent-wrap");
  if (!recentSearches.length) { wrap.classList.add("hidden"); return; }
  wrap.classList.remove("hidden");
  $("recent-list").innerHTML = recentSearches.map(function (r, i) {
    return '<button type="button" class="chip" data-recent="' + i + '">' + esc(r.gameName) +
      '<span class="dim">#' + esc(r.tagLine) + "</span>" +
      (r.tier ? '<b style="margin-left:7px;color:' + (TIER_COLOR[r.tier] || "var(--dim)") + '">' + esc(tierText(r.tier, r.division)) + "</b>" : "") +
      "</button>";
  }).join("");
  $("recent-list").querySelectorAll("[data-recent]").forEach(function (b) {
    b.addEventListener("click", function () {
      var r = recentSearches[Number(b.getAttribute("data-recent"))];
      $("summoner-name").value = r.gameName;
      $("summoner-tag").value = r.tagLine;
      $("region").value = r.region;
      runSearch(r.gameName, r.tagLine, r.region);
    });
  });
}
var searching = false;
function normName(s) { return String(s == null ? "" : s).replace(/\s+/g, "").toLowerCase(); }
function fetchCandidates(name, region) {
  var url = DEEPLOL + "/summoner/summoner-search-auto-complete?" + new URLSearchParams({
    riot_id_name: name, riot_id_tag_line: "", platform_id: region
  }).toString();
  return fetchJson(url, 12000).then(function (d) {
    return (d && Array.isArray(d.summoners)) ? d.summoners : [];
  });
}
function candidateLabelHtml(s) {
  var tier = tierKeyOf(s.tier);
  return avatarHtml({ gameName: s.riot_id_name, profileIcon: s.profile_id },
      TIER_COLOR[tier] || "var(--border)",
      "width:34px;height:34px;font-size:15px;border-radius:9px;border-width:1px;box-shadow:none") +
    '<span class="ac-who"><span class="bold">' + esc(s.riot_id_name) +
    '</span><span class="dim">#' + esc(s.riot_id_tag_line) + "</span></span>" +
    '<b class="ac-tier" style="color:' + (TIER_COLOR[tier] || "var(--dim)") + '">' +
    esc(tierText(tier, num(s.division))) + "</b>";
}
/* 이름만 검색: 같은 이름 소환사 목록 (아이콘·티어/LP·승률·게임 수) */
function fetchCandidateDetail(s, region) {
  var base = {
    gameName: s.riot_id_name, tagLine: s.riot_id_tag_line, region: region,
    profileIcon: num(s.profile_id), level: null, solo: null, prev: null
  };
  var basicUrl = DEEPLOL + "/summoner/summoner?" + new URLSearchParams({
    riot_id_name: s.riot_id_name, riot_id_tag_line: s.riot_id_tag_line, platform_id: region
  }).toString();
  return fetchJson(basicUrl, 15000).then(function (basic) {
    var info = basic && basic.summoner_basic_info_dict;
    if (!info || !info.puu_id) return base;
    base.level = num(info.level);
    if (num(info.profile_id) != null) base.profileIcon = num(info.profile_id);
    var prevList = (Array.isArray(info.previous_season_tier_list) ? info.previous_season_tier_list : [])
      .filter(function (x) { return num(x.season) != null && x.tier; })
      .sort(function (a, b) { return b.season - a.season; });
    if (prevList.length) {
      base.prev = {
        season: num(prevList[0].season), tier: tierKeyOf(prevList[0].tier),
        division: num(prevList[0].division),
        lp: (num(prevList[0].lp) != null && prevList[0].lp > 0) ? prevList[0].lp : null
      };
    }
    var realtimeUrl = DEEPLOL + "/summoner/summoner-realtime?" + new URLSearchParams({
      platform_id: region, summoner_id: info.summoner_id || "", puu_id: info.puu_id
    }).toString();
    return fetchJson(realtimeUrl, 15000).then(function (realtime) {
      var v = realtime && realtime.season_tier_info_dict && realtime.season_tier_info_dict.ranked_solo_5x5;
      if (v && v.tier) {
        base.solo = {
          tier: tierKeyOf(v.tier), division: num(v.division), lp: num(v.league_points),
          win: num(v.wins) || 0, lose: num(v.losses) || 0
        };
      }
      return base;
    }, function () { return base; });
  }, function () { return base; });
}
function renderSummonerList(name, region, rows) {
  var html = '<section class="summoner-list" aria-label="같은 이름 소환사 목록">' +
    '<div class="summoner-list-head"><h2>소환사 목록</h2>' +
    '<p class="sub">총 ' + rows.length + "명의 소환사가 검색됐어요. 이번 시즌 판 수가 많은 순이에요. 눌러서 프로필로 들어가 주세요.</p></div>" +
    '<div class="summoner-cols" aria-hidden="true"><span></span><span class="col-who">소환사</span><span>티어</span><span style="text-align:right">승률</span></div>' +
    rows.map(function (r, i) {
      var shown = r.solo || r.prev;
      var color = TIER_COLOR[shown ? shown.tier : "unranked"] || "var(--dim)";
      var games = r.solo ? r.solo.win + r.solo.lose : 0;
      return '<button type="button" class="summoner-row" data-summoner="' + i + '" aria-label="' +
        esc(r.gameName) + "#" + esc(r.tagLine) + ' 프로필 보기">' +
        '<span class="summoner-rank">' + (i + 1) + "</span>" +
        '<span class="summoner-who">' + avatarHtml(r, color) +
        '<span style="min-width:0"><p class="summoner-name">' + esc(r.gameName) +
        '<span class="tag">#' + esc(r.tagLine) + "</span></p>" +
        '<p class="summoner-prev">' + (r.prev
          ? "전시즌 S" + r.prev.season + " " + esc(tierText(r.prev.tier, r.prev.division)) +
            (r.prev.lp != null ? " " + r.prev.lp + "LP" : "")
          : (r.level != null ? "레벨 " + r.level : "전시즌 기록 없음")) + "</p></span></span>" +
        '<span class="summoner-tier"><span class="tier-gem" style="background:' + color + '"></span>' +
        '<span><span class="t-name" style="color:' + color + '">' +
        esc(shown ? tierText(shown.tier, shown.division) : "언랭") + "</span>" +
        '<span class="t-sub" style="display:block">' + (shown && shown.lp != null
          ? shown.lp + " LP" + (r.solo ? "" : " · 지난 시즌") : (r.solo ? "" : "기록 없음")) +
        "</span></span></span>" +
        '<span class="summoner-wr"><p class="wr">' +
        (games > 0 ? (r.solo.win / games * 100).toFixed(2) + "%" : "-") + "</p>" +
        '<p class="games">' + (games > 0 ? games + " 게임" : "기록 없음") + "</p></span>" +
        "</button>";
    }).join("") + "</section>";
  $("search-result").innerHTML = html;
  $("home-ranking").classList.add("hidden");
  $("home-dashboard").classList.add("hidden");
  $("search-result").querySelectorAll("[data-summoner]").forEach(function (b) {
    b.addEventListener("click", function () {
      var r = rows[Number(b.getAttribute("data-summoner"))];
      $("summoner-name").value = r.gameName;
      $("summoner-tag").value = r.tagLine;
      $("region").value = region;
      runSearch(r.gameName, r.tagLine, region, { tagTried: true });
    });
  });
  $("search-result").scrollIntoView({ behavior: "smooth", block: "start" });
}
function runNameSearch(name, region) {
  if (searching) return;
  searching = true;
  hideAutocomplete();
  var btn = $("search-btn");
  btn.disabled = true;
  $("search-status").innerHTML =
    '<div class="panel pad" role="status" style="text-align:center;max-width:680px;margin:0 auto">' +
    '<p class="bold" style="margin:0"><span class="pulse accent">●</span> ' + esc(name) + " 소환사 목록 찾는 중…</p>" +
    '<p class="sub small">같은 이름이 몇 명인지 확인하고 있어</p></div>';
  fetchCandidates(name, region).then(function (list) {
    var exact = list.filter(function (s) { return normName(s.riot_id_name) === normName(name); });
    if (!exact.length) {
      searching = false; btn.disabled = false;
      showSearchError(name, "", region,
        "같은 이름 소환사를 찾지 못했어요. 닉네임을 확인해 주세요",
        "띄어쓰기까지 똑같이 입력해 주세요. 태그를 알면 이름#태그로 바로 검색할 수도 있어요",
        list.slice(0, 5), false);
      return;
    }
    return Promise.all(exact.slice(0, 10).map(function (s) { return fetchCandidateDetail(s, region); }))
      .then(function (rows) {
        searching = false; btn.disabled = false;
        $("search-status").innerHTML = "";
        rows.sort(function (a, b) {
          var ga = a.solo ? a.solo.win + a.solo.lose : 0;
          var gb = b.solo ? b.solo.win + b.solo.lose : 0;
          if (gb !== ga) return gb - ga;
          return (b.level || 0) - (a.level || 0);
        });
        renderSummonerList(name, region, rows);
      });
  }, function () {
    searching = false; btn.disabled = false;
    showSearchError(name, "", region,
      "전적 서버 응답이 없어요",
      "잠시 뒤 다시 검색해 주세요",
      null, false);
  });
}
function showSearchError(name, tag, region, msg, sub, candidates, showLinks) {
  var html = '<div class="error-box" role="alert" style="max-width:680px;margin:0 auto;text-align:left">' +
    '<p class="bold red" style="margin:0;text-align:center">' + esc(msg) + "</p>" +
    (sub ? '<p class="sub small" style="text-align:center">' + esc(sub) + "</p>" : "");
  var champMatches = tag ? [] : championSearchMatches(name, 3);
  if (champMatches.length) {
    html += '<p class="small bold dim" style="margin:14px 0 6px">챔피언 공략을 찾으셨나요?</p>' +
      '<div class="autocomplete" style="position:static;box-shadow:none">' +
      champMatches.map(function (m) {
        return '<button type="button" data-champ-guide="' + m.id + '">' + champIcon(m.id, 34) +
          '<span class="ac-champ-name">' + esc(champName(m.id)) + '</span>' +
          '<span class="ac-guide">공략 보기</span></button>';
      }).join("") + "</div>";
  }
  if (candidates && candidates.length) {
    html += '<p class="small bold dim" style="margin:14px 0 6px">혹시 이 분이신가요? 눌러서 바로 검색해 주세요</p>' +
      '<div class="autocomplete" style="position:static;box-shadow:none">' +
      candidates.map(function (s, i) {
        return '<button type="button" data-cand="' + i + '">' + candidateLabelHtml(s) + "</button>";
      }).join("") + "</div>";
  }
  if (showLinks) {
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:14px">' +
      externalLinks({ gameName: name, tagLine: tag, region: region }).map(function (l) {
        return '<a class="btn-ghost" href="' + esc(l.url) + '" target="_blank" rel="noreferrer">' + esc(l.label) + "</a>";
      }).join("") + "</div>";
  }
  html += '<div style="text-align:center"><button type="button" class="btn-ghost" id="search-retry" style="margin-top:12px">다시 검색</button></div></div>';
  $("search-status").innerHTML = html;
  $("search-retry").addEventListener("click", function () {
    if (tag) runSearch(name, tag, region); else runNameSearch(name, region);
  });
  $("search-status").querySelectorAll("[data-champ-guide]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = Number(b.getAttribute("data-champ-guide"));
      $("summoner-name").value = champName(id);
      $("summoner-tag").value = "";
      openChampionGuideFromSearch(id);
    });
  });
  if (candidates && candidates.length) {
    $("search-status").querySelectorAll("[data-cand]").forEach(function (b) {
      b.addEventListener("click", function () {
        var s = candidates[Number(b.getAttribute("data-cand"))];
        $("summoner-name").value = s.riot_id_name;
        $("summoner-tag").value = s.riot_id_tag_line;
        $("region").value = region;
        runSearch(s.riot_id_name, s.riot_id_tag_line, region, { tagTried: true });
      });
    });
  }
}
function runSearch(name, tag, region, opts) {
  opts = opts || {};
  if (searching) return;
  searching = true;
  hideAutocomplete();
  var btn = $("search-btn");
  btn.disabled = true;
  $("search-status").innerHTML =
    '<div class="panel pad" role="status" style="text-align:center;max-width:680px;margin:0 auto">' +
    '<p class="bold" style="margin:0"><span class="pulse accent">●</span> ' + esc(name) + "#" + esc(tag) + " 전적 찾는 중…</p>" +
    '<p class="sub small">몇 초 걸릴 수 있어요</p></div>';
  searchSummoner(name, tag, region).then(function (p) {
    searching = false; btn.disabled = false;
    $("search-status").innerHTML = "";
    recentSearches = recentSearches.filter(function (r) {
      return !(r.gameName === p.gameName && r.tagLine === p.tagLine && r.region === p.region);
    });
    recentSearches.unshift({
      gameName: p.gameName, tagLine: p.tagLine, region: p.region,
      tier: p.solo ? p.solo.tier : null, division: p.solo ? p.solo.division : null
    });
    recentSearches = recentSearches.slice(0, 8);
    renderRecent();
    watchToken++;
    renderProfile(p);
  }, function (e) {
    /* 닉네임은 맞는데 태그가 달라서 못 찾은 경우: 태그를 자동으로 찾아서 다시 검색 */
    if (e.status === 404 && !opts.tagTried) {
      $("search-status").innerHTML =
        '<div class="panel pad" role="status" style="text-align:center;max-width:680px;margin:0 auto">' +
        '<p class="bold" style="margin:0"><span class="pulse accent">●</span> ' + esc(name) + " 태그 찾는 중…</p>" +
        '<p class="sub small">#' + esc(tag) + "로는 없어서 다른 태그로 찾아볼게요</p></div>";
      fetchCandidates(name, region).then(function (list) {
        var exact = list.filter(function (s) {
          return normName(s.riot_id_name) === normName(name) &&
            normName(s.riot_id_tag_line) !== normName(tag);
        });
        searching = false; btn.disabled = false;
        if (exact.length === 1) {
          $("summoner-name").value = exact[0].riot_id_name;
          $("summoner-tag").value = exact[0].riot_id_tag_line;
          runSearch(exact[0].riot_id_name, exact[0].riot_id_tag_line, region, { tagTried: true });
          return;
        }
        if (exact.length > 1) {
          $("summoner-tag").value = "";
          Promise.all(exact.slice(0, 10).map(function (s) { return fetchCandidateDetail(s, region); }))
            .then(function (rows) {
              $("search-status").innerHTML = "";
              rows.sort(function (a, b) {
                var ga = a.solo ? a.solo.win + a.solo.lose : 0;
                var gb = b.solo ? b.solo.win + b.solo.lose : 0;
                return gb !== ga ? gb - ga : (b.level || 0) - (a.level || 0);
              });
              renderSummonerList(name, region, rows);
            });
          return;
        }
        showSearchError(name, tag, region,
          "소환사를 찾지 못했어요. 닉네임이랑 #뒤 태그가 맞는지 확인해 주세요",
          "게임 안 프로필에서 닉네임#태그를 그대로 확인해 주세요. 띄어쓰기까지 똑같아야 해요",
          exact.length ? exact : list.slice(0, 5), false);
      }, function () {
        searching = false; btn.disabled = false;
        showSearchError(name, tag, region,
          "소환사를 찾지 못했어요. 닉네임이랑 #뒤 태그가 맞는지 확인해 주세요",
          "게임 안 프로필에서 닉네임#태그를 그대로 확인해 주세요. 띄어쓰기까지 똑같아야 해요",
          null, false);
      });
      return;
    }
    searching = false; btn.disabled = false;
    if (!e.status || e.status >= 500) {
      /* 직접 연결이 실패한 경우 */
      showSearchError(name, tag, region,
        "전적 서버 응답이 없어요",
        "잠시 뒤 다시 검색하거나, 아래에서 바로 열어 주세요",
        null, true);
    } else {
      showSearchError(name, tag, region,
        "전적을 못 가져왔어요. " + (e.message || "잠시 뒤 다시 검색해 주세요"),
        "게임 안 프로필에서 닉네임#태그를 그대로 확인해 주세요. 띄어쓰기까지 똑같아야 해요",
        null, false);
    }
  });
}
function submitSearch() {
  var raw = $("summoner-name").value.trim();
  var err = $("input-error");
  if (!raw) {
    err.textContent = "닉네임을 입력해 주세요";
    err.classList.remove("hidden");
    $("summoner-name").focus();
    return;
  }
  err.classList.add("hidden");
  var name = raw, tag = $("summoner-tag").value.trim().replace(/^#+/, "");
  if (raw.indexOf("#") >= 0) {
    var parts = raw.split("#");
    name = parts[0].trim();
    tag = (parts.slice(1).join("#") || tag).trim();
  }
  if (!name) {
    err.textContent = "닉네임을 입력해 주세요";
    err.classList.remove("hidden");
    return;
  }
  $("summoner-name").value = name;
  $("summoner-tag").value = tag;
  if (!tag) {
    var champ = exactChampionMatch(name);
    if (champ) {
      hideAutocomplete();
      $("summoner-name").value = champName(champ.id);
      openChampionGuideFromSearch(champ.id);
      return;
    }
    runNameSearch(name, $("region").value);
    return;
  }
  runSearch(name, tag, $("region").value);
}
$("search-form").addEventListener("submit", function (e) {
  e.preventDefault();
  submitSearch();
});
$("region").addEventListener("change", function () {
  $("summoner-tag").value = "";
  hideAutocomplete();
});

/* 자동완성 (PC 키보드: ↑↓로 고르고 엔터) */
var acTimer = null, acSeq = 0, acList = [], acIndex = -1;
function hideAutocomplete() {
  acList = []; acIndex = -1;
  $("autocomplete").classList.add("hidden");
}
function pickCandidate(s) {
  $("summoner-name").value = s.riot_id_name;
  $("summoner-tag").value = s.riot_id_tag_line;
  hideAutocomplete();
  runSearch(s.riot_id_name, s.riot_id_tag_line, $("region").value, { tagTried: true });
}
function pickAutocomplete(item) {
  if (!item) return;
  if (item.type === "champion") {
    $("summoner-name").value = champName(item.id);
    $("summoner-tag").value = "";
    hideAutocomplete();
    openChampionGuideFromSearch(item.id);
    return;
  }
  pickCandidate(item.s);
}
function renderAutocomplete(champs, summoners) {
  acList = champs.map(function (m) { return { type: "champion", id: m.id }; })
    .concat(summoners.map(function (s) { return { type: "summoner", s: s }; }));
  acIndex = -1;
  var box = $("autocomplete");
  if (!acList.length) { box.classList.add("hidden"); box.innerHTML = ""; return; }
  box.innerHTML = acList.map(function (item, i) {
    if (item.type === "champion") {
      return '<button type="button" role="option" data-ac="' + i + '" aria-label="' +
        esc(champName(item.id)) + ' 챔피언 공략 보기">' + champIcon(item.id, 34) +
        '<span class="ac-champ-name">' + esc(champName(item.id)) + '</span>' +
        '<span class="ac-guide">공략 보기</span></button>';
    }
    return '<button type="button" role="option" data-ac="' + i + '">' + candidateLabelHtml(item.s) + "</button>";
  }).join("");
  box.classList.remove("hidden");
  box.querySelectorAll("[data-ac]").forEach(function (b) {
    b.addEventListener("click", function () {
      pickAutocomplete(acList[Number(b.getAttribute("data-ac"))]);
    });
  });
}
function moveAutocomplete(dir) {
  if (!acList.length) return;
  acIndex = (acIndex + dir + acList.length) % acList.length;
  $("autocomplete").querySelectorAll("[data-ac]").forEach(function (b, i) {
    b.setAttribute("data-active", i === acIndex ? "true" : "false");
  });
}
$("summoner-name").addEventListener("input", function (e) {
  var hasTag = e.target.value.indexOf("#") >= 0;
  if (!hasTag) $("summoner-tag").value = "";
  var q = e.target.value.trim().split("#")[0].trim();
  clearTimeout(acTimer);
  var seq = ++acSeq;
  if (!q) { hideAutocomplete(); return; }
  /* 챔피언은 내장 데이터라 바로 보여주고, 소환사는 서버 응답이 오면 아래에 붙여요 */
  var champs = hasTag ? [] : championSearchMatches(q, 4);
  renderAutocomplete(champs, []);
  if (q.length < 2) return;
  acTimer = setTimeout(function () {
    fetchCandidates(q, $("region").value).then(function (list) {
      if (seq !== acSeq) return;
      renderAutocomplete(champs, list.slice(0, champs.length ? 5 : 7));
    }, function () { /* 소환사 후보를 못 받아도 챔피언 후보는 그대로 둬요 */ });
  }, 350);
});
document.addEventListener("click", function (e) {
  if (!e.target.closest(".search-wrap")) hideAutocomplete();
});

/* PC 한글 입력: 조합 중 엔터는 폼 제출이 안 돼서 직접 검색을 실행해 주세요 */
var composing = false, enterAfterCompose = false;
[$("summoner-name"), $("summoner-tag")].forEach(function (input) {
  input.addEventListener("compositionstart", function () { composing = true; });
  input.addEventListener("compositionend", function () {
    composing = false;
    if (enterAfterCompose) { enterAfterCompose = false; submitSearch(); }
  });
  input.addEventListener("keydown", function (e) {
    if (input === $("summoner-name") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      if (acList.length) { e.preventDefault(); moveAutocomplete(e.key === "ArrowDown" ? 1 : -1); }
      return;
    }
    if (e.key === "Escape") { hideAutocomplete(); return; }
    if (e.key !== "Enter" && e.keyCode !== 13) return;
    e.preventDefault();
    if (input === $("summoner-name") && acIndex >= 0 && acList[acIndex]) {
      pickAutocomplete(acList[acIndex]);
      return;
    }
    if (e.isComposing || composing) {
      enterAfterCompose = true;
      setTimeout(function () {
        if (enterAfterCompose) { enterAfterCompose = false; submitSearch(); }
      }, 350);
      return;
    }
    submitSearch();
  });
});

;

"use strict";
/* ---------------- 내전 팀짜기 (이 화면에서만 유지) ---------------- */
var TIER_SCORE = {
  unranked: 460, iron: 100, bronze: 210, silver: 330, gold: 460, platinum: 610,
  emerald: 780, diamond: 980, master: 1220, grandmaster: 1500, challenger: 1800
};
var RANK_LADDER = (function () {
  var ladder = [];
  ["iron","bronze","silver","gold","platinum","emerald","diamond"].forEach(function (tierId) {
    [4,3,2,1].forEach(function (division) { ladder.push({ tierId: tierId, division: division }); });
  });
  ladder.push({ tierId: "master", division: 0 });
  ladder.push({ tierId: "grandmaster", division: 0 });
  ladder.push({ tierId: "challenger", division: 0 });
  return ladder;
})();
function rankScore(tierId, division) {
  var base = TIER_SCORE[tierId];
  if (base == null) base = 460;
  return base + (DIVISION_TIERS[tierId] ? (4 - (division || 4)) * 18 : 0);
}
function loweredRank(tierId, division, steps) {
  var baseTier = tierId === "unranked" ? "gold" : tierId;
  var baseDiv = tierId === "unranked" ? 4 : (division || 0);
  var idx = -1;
  RANK_LADDER.forEach(function (r, i) { if (r.tierId === baseTier && r.division === baseDiv) idx = i; });
  if (idx < 0) idx = 0;
  var lowered = RANK_LADDER[Math.max(0, idx - steps)];
  return { tierId: lowered.tierId, division: lowered.division, score: rankScore(lowered.tierId, lowered.division) };
}
function toMember(p, laneIdx) {
  if (laneIdx == null) {
    return { name: p.name, tag: p.tag || null, tier: p.tier, division: p.division, assignedPos: null,
             posKind: "none", effTier: p.tier, effDivision: p.division, score: rankScore(p.tier, p.division) };
  }
  var laneName = KOREAN_POSITIONS[laneIdx];
  var kind, steps;
  if (p.mainPos && laneName === p.mainPos) { kind = "main"; steps = 0; }
  else if (p.subPos && laneName === p.subPos) { kind = "sub"; steps = 2; }
  else if (p.mainPos) { kind = "off"; steps = 4; }
  else { kind = "none"; steps = 0; }
  var eff = steps > 0 ? loweredRank(p.tier, p.division, steps)
    : { tierId: p.tier, division: p.division || 0, score: rankScore(p.tier, p.division) };
  return { name: p.name, tag: p.tag || null, tier: p.tier, division: p.division, assignedPos: laneName, posKind: kind,
           effTier: eff.tierId, effDivision: DIVISION_TIERS[eff.tierId] ? eff.division : null, score: eff.score };
}
function posPenalty(m) { return m.posKind === "sub" ? 200 : (m.posKind === "off" ? 10000 : 0); }
function laneAssignments(members) {
  var results = [], used = [false,false,false,false,false], current = [];
  (function permute() {
    if (current.length === 5) {
      var assigned = current.map(function (p, lane) { return toMember(p, lane); });
      results.push({
        members: assigned,
        penalty: assigned.reduce(function (s, m) { return s + posPenalty(m); }, 0),
        total: assigned.reduce(function (s, m) { return s + m.score; }, 0)
      });
      return;
    }
    for (var j = 0; j < 5; j++) {
      if (used[j]) continue;
      used[j] = true; current.push(members[j]);
      permute();
      current.pop(); used[j] = false;
    }
  })();
  results.sort(function (a, b) { return a.penalty - b.penalty; });
  return results.slice(0, 40);
}
function poolFrom(candidates) {
  var sorted = candidates.slice().sort(function (a, b) { return a.cost - b.cost; });
  if (!sorted.length) return [];
  var within = sorted.filter(function (c) { return c.cost <= sorted[0].cost + 900; }).slice(0, 60);
  return within.length >= 24 ? within : sorted.slice(0, 24);
}
function pickRandom(list) { return list[Math.floor(Math.random() * list.length)]; }
function combinations4(rest, cb) {
  (function choose(start, chosen) {
    if (chosen.length === 4) { cb(chosen.slice()); return; }
    for (var i = start; i < rest.length; i++) { chosen.push(rest[i]); choose(i + 1, chosen); chosen.pop(); }
  })(0, []);
}
function balancedSplit(players) {
  var candidates = [];
  var rest = [1,2,3,4,5,6,7,8,9];
  combinations4(rest, function (chosen) {
    var blueIdx = [0].concat(chosen);
    var redIdx = rest.filter(function (i) { return chosen.indexOf(i) < 0; });
    var blueOptions = laneAssignments(blueIdx.map(function (i) { return players[i]; }));
    var redOptions = laneAssignments(redIdx.map(function (i) { return players[i]; }));
    blueOptions.forEach(function (blue) {
      redOptions.forEach(function (red) {
        var laneDiff = 0;
        for (var lane = 0; lane < 5; lane++) laneDiff += Math.abs(blue.members[lane].score - red.members[lane].score);
        candidates.push({ blue: blue, red: red,
          cost: Math.abs(blue.total - red.total) * 3 + laneDiff + blue.penalty + red.penalty });
      });
    });
  });
  var chosenSplit = pickRandom(poolFrom(candidates));
  var blue = chosenSplit.blue, red = chosenSplit.red;
  if (Math.random() < 0.5) { var t = blue; blue = red; red = t; }
  return { blue: blue.members, red: red.members, blueScore: blue.total, redScore: red.total };
}
function aramSplit(players) {
  var candidates = [];
  var rest = [1,2,3,4,5,6,7,8,9];
  function scoreOf(list) { return list.reduce(function (s, p) { return s + rankScore(p.tier, p.division); }, 0); }
  combinations4(rest, function (chosen) {
    var blueIdx = [0].concat(chosen);
    var redIdx = rest.filter(function (i) { return chosen.indexOf(i) < 0; });
    var blue = blueIdx.map(function (i) { return players[i]; });
    var red = redIdx.map(function (i) { return players[i]; });
    candidates.push({ blue: blue, red: red, cost: Math.abs(scoreOf(blue) - scoreOf(red)) });
  });
  var chosenSplit = pickRandom(poolFrom(candidates));
  function byScore(a, b) { return rankScore(b.tier, b.division) - rankScore(a.tier, a.division); }
  var blue = chosenSplit.blue.slice().sort(byScore).map(function (p) { return toMember(p, null); });
  var red = chosenSplit.red.slice().sort(byScore).map(function (p) { return toMember(p, null); });
  if (Math.random() < 0.5) { var t = blue; blue = red; red = t; }
  return { blue: blue, red: red,
           blueScore: blue.reduce(function (s, m) { return s + m.score; }, 0),
           redScore: red.reduce(function (s, m) { return s + m.score; }, 0) };
}

/* 상태 */
var teamMode = "rift";
var rosters = { rift: [], aram: [] };
var drawHistories = { rift: [], aram: [] };
var latestDraw = null;
var editingId = null;
var nextId = 1;
var confirmClear = false;
var teamBusy = false;      /* 전적 확인 중에는 등록·뽑기를 잠가 */
var teamVerifySeq = 0;

function roster() { return rosters[teamMode]; }

/* ---- 닉네임만으로 등록: 전적검색에 실제로 나오는 계정만 허용하고,
        티어·본포지션·부포지션은 전적에서 자동으로 분석해 ---- */
function participantKey(name, tag) { return normName(name) + "#" + normName(tag || ""); }
function teamRegion() { var el = $("region"); return (el && el.value) || "KR"; }
function analyzeProfilePositions(profile) {
  var queues = profile.queues || {};
  var sources = [
    { label: "솔랭", rate: profile.positionRate },
    { label: "전체", rate: queues.total && queues.total.positionRate },
    { label: "자랭", rate: queues.flex && queues.flex.positionRate }
  ].map(function (src) {
    var posMap = { Top: "탑", Jungle: "정글", Middle: "미드", Bot: "원딜", Supporter: "서폿" };
    var rows = Object.keys(posMap).map(function (k) {
      var v = src.rate && src.rate[k];
      return { label: posMap[k], games: (v && num(v.games)) || 0 };
    }).filter(function (r) { return r.games > 0; })
      .sort(function (a, b) { return b.games - a.games; });
    return { label: src.label, rows: rows,
             total: rows.reduce(function (sum, r) { return sum + r.games; }, 0) };
  });
  /* 솔랭 표본이 충분하면 솔랭 기준, 아니면 가장 많이 쌓인 기록 기준 */
  var chosen = sources[0].total >= 20 ? sources[0]
    : sources.slice().sort(function (a, b) { return b.total - a.total; })[0];
  if (!chosen || !chosen.total || !chosen.rows.length) {
    return { mainPos: null, subPos: null, mainRate: null, subRate: null, posGames: 0, posSource: null };
  }
  var main = chosen.rows[0], second = chosen.rows[1] || null;
  var mainRate = Math.round(main.games / chosen.total * 100);
  var subRate = second ? Math.round(second.games / chosen.total * 100) : null;
  /* 가끔 오토필로 간 라인까지 부포로 치지 않게 최소 표본을 둬 */
  var hasSub = !!second && second.games >= 2 && (second.games / chosen.total * 100) >= 5;
  return {
    mainPos: main.label, subPos: hasSub ? second.label : null,
    mainRate: mainRate, subRate: hasSub ? subRate : null,
    posGames: chosen.total, posSource: chosen.label
  };
}
function participantFromProfile(profile) {
  var pos = analyzeProfilePositions(profile);
  var tier = "unranked", division = null, tierSource = null;
  if (profile.solo) {
    tier = profile.solo.tier; division = profile.solo.division; tierSource = "솔랭";
  } else if (profile.flex) {
    tier = profile.flex.tier; division = profile.flex.division; tierSource = "자랭";
  } else {
    var prev = (profile.previousSeasons || []).filter(function (x) {
      return x.tier && x.tier !== "unranked";
    }).sort(function (a, b) { return (b.season || 0) - (a.season || 0); })[0];
    if (prev) { tier = prev.tier; division = prev.division; tierSource = "전시즌"; }
  }
  return {
    name: profile.gameName, tag: profile.tagLine, region: profile.region,
    tier: tier, division: division, tierSource: tierSource,
    mainPos: pos.mainPos, subPos: pos.subPos,
    mainRate: pos.mainRate, subRate: pos.subRate,
    posGames: pos.posGames, posSource: pos.posSource,
    verified: true
  };
}
function participantSummary(p) {
  var parts = [(p.tierSource ? p.tierSource + " " : "") + tierText(p.tier, p.division)];
  if (p.mainPos) parts.push("본 " + p.mainPos + (p.mainRate != null ? " " + p.mainRate + "%" : ""));
  if (p.subPos) parts.push("부 " + p.subPos + (p.subRate != null ? " " + p.subRate + "%" : ""));
  else if (p.mainPos) parts.push("부포 없음");
  else parts.push("포지션 기록 없음");
  if (p.posGames) parts.push((p.posSource || "") + " " + p.posGames + "판 분석");
  return parts.join(" · ");
}
function notFoundError(name) {
  var err = new Error("전적검색에서 ‘" + name + "’ 프로필을 못 찾아서 등록할 수 없어요. 닉네임 철자를 확인하거나, 이름만 입력해서 뜨는 프로필 후보에서 본인 프로필을 골라 주세요");
  err.notFound = true;
  return err;
}
/* 닉네임(태그 선택) -> 실제 전적 프로필. 못 찾으면 거부 오류를 던져.
   동명이인이 여럿이면 err.candidates에 후보를 담아 본인이 고르게 해. */
function resolveTeamProfile(raw, region) {
  region = region || teamRegion();
  var text = String(raw || "").trim();
  var hash = text.indexOf("#");
  var name = (hash >= 0 ? text.slice(0, hash) : text).trim();
  var tag = hash >= 0 ? text.slice(hash + 1).trim().replace(/^#+/, "") : "";
  if (!name) return Promise.reject(notFoundError(text));
  if (tag) {
    return searchSummoner(name, tag, region, { light: true }).catch(function (e) {
      if (e && e.status === 404) throw notFoundError(name + "#" + tag);
      throw e;
    });
  }
  return fetchCandidates(name, region).then(function (list) {
    var exact = list.filter(function (x) { return normName(x.riot_id_name) === normName(name); });
    if (exact.length === 1) {
      return searchSummoner(exact[0].riot_id_name, exact[0].riot_id_tag_line, region, { light: true })
        .catch(function (e) {
          if (e && e.status === 404) throw notFoundError(name);
          throw e;
        });
    }
    if (exact.length > 1) {
      var amb = new Error("같은 닉네임 프로필이 " + exact.length + "개 있어요. 아래에서 본인 프로필을 눌러 추가해 주세요");
      amb.ambiguous = true; amb.candidates = exact;
      throw amb;
    }
    var nf = notFoundError(name);
    nf.candidates = list.slice(0, 8);
    throw nf;
  }, function () {
    /* 후보 조회가 막히면 기본 태그로 한 번만 확인해봐 */
    return searchSummoner(name, DEFAULT_TAG[region] || "KR1", region, { light: true })
      .catch(function (e) {
        if (e && e.status === 404) throw notFoundError(name);
        throw e;
      });
  });
}
function syncTeamBusyUI() {
  var submit = $("p-submit"), bulk = $("bulk-add"), refresh = $("refresh-team");
  if (submit) {
    submit.disabled = teamBusy;
    submit.textContent = teamBusy ? "전적 확인 중…"
      : (editingId != null ? "다시 확인해서 저장" : "프로필 찾아 추가");
  }
  if (bulk) {
    bulk.disabled = teamBusy;
    bulk.textContent = teamBusy ? "전적 확인 중…" : "전적 확인하고 명단 추가";
  }
  if (refresh) {
    refresh.disabled = teamBusy;
    refresh.textContent = teamBusy ? "전적 확인 중…" : "전원 전적 다시 확인";
  }
}
/* 명단 전원을 전적검색으로 다시 확인해: 가짜 이름은 빼고,
   티어·본포·부포는 실제 전적 값으로 덮어써서 속이는 걸 막아 */
function verifyTeamRoster(mode, opts) {
  opts = opts || {};
  var snapshot = rosters[mode].map(function (p) {
    return { id: p.id, key: participantKey(p.name, p.tag),
             raw: p.name + (p.tag ? "#" + p.tag : ""), region: p.region || teamRegion() };
  });
  if (!snapshot.length) return Promise.resolve();
  var seq = ++teamVerifySeq;
  teamBusy = true;
  syncTeamBusyUI();
  renderTeam();
  return Promise.all(snapshot.map(function (item) {
    return resolveTeamProfile(item.raw, item.region).then(
      function (profile) { return { item: item, data: participantFromProfile(profile) }; },
      function (err) { return { item: item, err: err }; });
  })).then(function (results) {
    var rejected = [], failed = [], confirmed = 0;
    results.forEach(function (r) {
      var entry = rosters[mode].filter(function (p) { return p.id === r.item.id; })[0];
      if (!entry || participantKey(entry.name, entry.tag) !== r.item.key) return;
      if (r.data) {
        Object.assign(entry, r.data);
        confirmed++;
      } else if (r.err && (r.err.notFound || r.err.ambiguous)) {
        rosters[mode] = rosters[mode].filter(function (p) { return p.id !== r.item.id; });
        rejected.push(r.item.raw + (r.err.ambiguous ? " (같은 이름이 여럿이라 프로필 후보에서 골라야 해요)" : ""));
        if (editingId === r.item.id) resetParticipantForm();
      } else {
        entry.verified = false;
        failed.push(r.item.raw);
      }
    });
    if (seq === teamVerifySeq) {
      teamBusy = false;
      syncTeamBusyUI();
    }
    renderTeam();
    var msg = confirmed + "명을 전적검색으로 확인했어요. 티어·본포·부포는 실제 전적 기준으로 맞췄어요";
    if (rejected.length) msg += ". 전적검색에 안 나와서 뺀 이름: " + rejected.join(", ");
    if (failed.length) msg += ". 서버 응답이 없어 확인 못 한 이름: " + failed.join(", ") +
      " — 확인이 끝나야 팀을 뽑을 수 있어요";
    teamNotice(msg);
  });
}

/* 명단을 주소(URL)에 저장·공유: #team/rift/닉네임#태그.코드;…
   코드 = 티어(36진수 한 글자)·단계·본포지션·부포지션·출전 여부 + 본포%·부포%(각 2자리, 선택)
   링크로 들어온 명단은 전적검색으로 다시 확인해서 실제 값으로 덮어써 */
var teamHashReady = false;   /* 초기화 때 공유 링크를 읽기 전에는 주소를 덮지 않아 */
function pad2(n) { n = Math.max(0, Math.min(99, Math.round(n || 0))); return (n < 10 ? "0" : "") + n; }
function encodeRoster(list) {
  return list.map(function (p) {
    var tierIdx = Math.max(0, TIER_OPTIONS.indexOf(tierKeyOf(p.tier)));
    var mainIdx = p.mainPos ? KOREAN_POSITIONS.indexOf(p.mainPos) + 1 : 0;
    var subIdx = p.subPos ? KOREAN_POSITIONS.indexOf(p.subPos) + 1 : 0;
    var rates = p.mainRate != null ? pad2(p.mainRate) + pad2(p.subRate || 0) : "";
    return encodeURIComponent(p.name + (p.tag ? "#" + p.tag : "")) + "." + tierIdx.toString(36) +
      (p.division || 0) + mainIdx + subIdx + (p.active ? 1 : 0) + rates;
  }).join(";");
}
function decodeRoster(data, mode) {
  var out = [], seen = {};
  String(data || "").split(";").slice(0, 40).forEach(function (entry) {
    var dot = entry.lastIndexOf(".");
    if (dot < 1) return;
    var m = entry.slice(dot + 1).match(/^([0-9a-z])([0-4])([0-5])([0-5])([01])(?:(\d{2})(\d{2}))?$/);
    if (!m) return;
    var full;
    try { full = decodeURIComponent(entry.slice(0, dot)).trim(); }
    catch (e) { return; }
    var hash = full.indexOf("#");
    var name = (hash >= 0 ? full.slice(0, hash) : full).trim().slice(0, 30);
    var tag = hash >= 0 ? full.slice(hash + 1).trim().slice(0, 10) : null;
    if (!name || seen[participantKey(name, tag)]) return;
    seen[participantKey(name, tag)] = true;
    var tier = TIER_OPTIONS[parseInt(m[1], 36)] || "unranked";
    var division = DIVISION_TIERS[tier] ? (Number(m[2]) || 4) : null;
    var mainPos = m[3] !== "0" ? KOREAN_POSITIONS[Number(m[3]) - 1] : null;
    var subPos = m[4] !== "0" ? KOREAN_POSITIONS[Number(m[4]) - 1] : null;
    if (mainPos && mainPos === subPos) subPos = null;
    out.push({ id: nextId++, name: name, tag: tag, region: null, tier: tier, division: division,
               tierSource: null, mainPos: mainPos, subPos: subPos,
               mainRate: m[6] != null ? Number(m[6]) : null,
               subRate: (m[7] != null && subPos) ? Number(m[7]) : null,
               posGames: null, posSource: null, verified: false, active: m[5] === "1" });
  });
  return out.length ? out : null;
}
function teamHashString() {
  var list = rosters[teamMode];
  return list.length ? "team/" + teamMode + "/" + encodeRoster(list) : "team";
}
/* 공유 링크는 공개 주소 기준으로 만들어. 미리보기 화면 안 주소는 상대가 열 수 없거든 */
var SHARE_BASE_URL = "https://naejeongg.com/";
function shareUrl() { return SHARE_BASE_URL + "#" + teamHashString(); }
function syncShareBox() {
  var input = $("share-link"), copyBtn = $("share-copy"), nativeBtn = $("share-native");
  if (!input) return;
  var list = roster();
  var modeLabel = teamMode === "rift" ? "소환사의 협곡" : "증바람 나락";
  input.value = list.length ? shareUrl() : "";
  copyBtn.disabled = !list.length;
  nativeBtn.classList.toggle("hidden", !(list.length && navigator.share));
  $("share-desc").textContent = list.length
    ? modeLabel + " 명단 " + list.length + "명이 주소에 자동으로 담겨 있어요. 이 링크를 복사해서 디스코드에 붙여넣으면, 여는 사람 화면에 같은 명단이 그대로 떠요."
    : "명단을 추가하시면 " + modeLabel + " 명단이 주소에 자동으로 담긴 링크가 만들어져요. 링크를 공유하시면 상대도 같은 명단으로 열려요.";
  $("share-msg").textContent = "";
}
function syncTeamHash() {
  if (!teamHashReady) return;
  if (currentTab === "team") setHash(teamHashString());
  syncShareBox();
}
function copyText(text, done, fail) {
  function fallback() {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); }
    catch (e) { fail(); }
    document.body.removeChild(ta);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, fallback);
  } else fallback();
}
$("hero-share-btn").addEventListener("click", function () {
  switchTab("team");
  setTimeout(function () { $("share-panel").scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
});
$("hero-save-btn").addEventListener("click", function () {
  switchTab("team");
  setTimeout(function () {
    var target = latestDraw ? $("draw-result") : $("draw-btn");
    target.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 60);
});
$("share-copy").addEventListener("click", function () {
  if (!roster().length) return;
  var btn = $("share-copy");
  copyText(shareUrl(), function () {
    btn.textContent = "복사됐어요!";
    $("share-msg").textContent = "링크를 복사했어요. 디스코드에 붙여넣으면 명단이 그대로 열려요.";
    setTimeout(function () { btn.textContent = "링크 복사"; }, 2500);
  }, function () {
    $("share-link").select();
    $("share-msg").textContent = "자동 복사가 막혀 있어요. 위 링크를 길게 눌러 복사해 주세요.";
  });
});
$("share-native").addEventListener("click", function () {
  if (!navigator.share || !roster().length) return;
  navigator.share({
    title: "내전지지 내전 명단",
    text: (teamMode === "rift" ? "소환사의 협곡" : "증바람 나락") + " 내전 명단 " + roster().length + "명",
    url: shareUrl()
  }).catch(function () { /* 공유 취소는 무시 */ });
});
$("share-link").addEventListener("click", function () { this.select(); });
/* 공유 링크(#team/rift/…)로 들어오거나 주소가 바뀌면 명단을 불러와 */
function loadRosterFromHash(parts) {
  var mode = parts[1] === "aram" ? "aram" : "rift";
  var list = decodeRoster(parts.slice(2).join("/"), mode);
  if (!list) return false;
  teamMode = mode;
  rosters[mode] = list;
  latestDraw = null; confirmClear = false;
  syncModeChips();
  resetParticipantForm();
  renderTeam();
  teamNotice((mode === "rift" ? "소환사의 협곡" : "증바람 나락") + " 명단 " + list.length +
    "명을 링크에서 불러왔어요. 전적검색에 실제로 나오는 닉네임인지 확인 중이에요…");
  verifyTeamRoster(mode, { fromHash: true });
  return true;
}
window.addEventListener("hashchange", function () {
  var hash = (location.hash || "").replace(/^#/, "");
  var parts = hash.split("/");
  if (parts[0] === "team" && parts[2] && hash !== teamHashString()) {
    if (loadRosterFromHash(parts)) switchTab("team", true);
  }
});
function teamNotice(msg) {
  var el = $("team-notice");
  if (!msg) { el.classList.add("hidden"); el.innerHTML = ""; return; }
  el.classList.remove("hidden");
  el.innerHTML = '<p class="notice-box" role="status">' + esc(msg) + "</p>";
}
function addProfileToTeam(p) {
  var list = rosters.rift;
  var data = participantFromProfile(p);
  var existing = list.filter(function (x) {
    return participantKey(x.name, x.tag) === participantKey(data.name, data.tag);
  })[0];
  teamMode = "rift";
  syncModeChips();
  switchTab("team");
  if (existing) {
    Object.assign(existing, data);
    teamNotice(data.name + "#" + data.tag + "님은 이미 명단에 있어서 전적 기준으로 다시 맞췄어요 · " +
      participantSummary(data));
  } else {
    list.push(Object.assign({ id: nextId++, active: true }, data));
    teamNotice(data.name + "#" + data.tag + "님을 명단에 넣었어요 · " + participantSummary(data));
  }
  renderTeam();
}
function syncModeChips() {
  document.querySelectorAll("[data-mode]").forEach(function (b) {
    var on = b.getAttribute("data-mode") === teamMode;
    b.setAttribute("data-on", on ? "true" : "false");
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
}
document.querySelectorAll("[data-mode]").forEach(function (b) {
  b.addEventListener("click", function () {
    teamMode = b.getAttribute("data-mode");
    latestDraw = null; confirmClear = false;
    resetParticipantForm();
    syncModeChips();
    renderTeam();
  });
});
/* 닉네임만 입력해도 프로필 후보(아이콘·티어·#태그)가 뜨고, 누르면 바로 추가돼요 */
var teamAcTimer = null, teamAcSeq = 0, teamAcList = [], teamAcIndex = -1;
function hideTeamAutocomplete() {
  teamAcSeq++;
  teamAcList = []; teamAcIndex = -1;
  clearTimeout(teamAcTimer);
  var box = $("p-autocomplete");
  if (box) { box.classList.add("hidden"); box.innerHTML = ""; }
  var input = $("p-name");
  if (input) input.setAttribute("aria-expanded", "false");
}
function showTeamAcState(msg, dismissible) {
  teamAcList = []; teamAcIndex = -1;
  var box = $("p-autocomplete");
  box.innerHTML = '<div class="ac-state" role="status"' +
    (dismissible ? ' data-dismiss="true" title="눌러서 닫기"' : "") + ">" +
    esc(msg) + (dismissible ? " 눌러서 닫을 수 있어요." : "") + "</div>";
  box.classList.remove("hidden");
  $("p-name").setAttribute("aria-expanded", "true");
  if (dismissible) {
    box.querySelector("[data-dismiss]").addEventListener("click", hideTeamAutocomplete);
  }
}
function pickTeamCandidate(s) {
  if (!s || teamBusy) return;
  $("p-name").value = s.riot_id_name + "#" + s.riot_id_tag_line;
  hideTeamAutocomplete();
  submitParticipant();
}
function renderTeamAutocomplete(list, q) {
  /* 입력한 닉네임과 똑같은 프로필을 먼저 보여줘요 */
  var exact = list.filter(function (s) { return normName(s.riot_id_name) === normName(q); });
  var rest = list.filter(function (s) { return normName(s.riot_id_name) !== normName(q); });
  teamAcList = exact.concat(rest).slice(0, 8);
  teamAcIndex = -1;
  if (!teamAcList.length) {
    showTeamAcState("‘" + q + "’ 프로필 후보가 없어요. 닉네임 철자를 확인해 주세요. 전적검색에 안 나오는 이름은 등록할 수 없어요.", true);
    return;
  }
  var box = $("p-autocomplete");
  box.innerHTML = '<div class="ac-state" style="padding-bottom:2px">본인 프로필을 눌러 추가해 주세요 · #태그는 안 쳐도 돼요</div>' +
    teamAcList.map(function (s, i) {
      return '<button type="button" role="option" aria-selected="false" data-team-ac="' + i +
        '" aria-label="' + esc(s.riot_id_name) + "#" + esc(s.riot_id_tag_line) + ' 프로필 추가">' +
        candidateLabelHtml(s) +
        '<span class="ac-add">' + (editingId != null ? "이걸로 수정" : "추가") + "</span></button>";
    }).join("");
  box.classList.remove("hidden");
  $("p-name").setAttribute("aria-expanded", "true");
  box.querySelectorAll("[data-team-ac]").forEach(function (b) {
    b.addEventListener("click", function () {
      pickTeamCandidate(teamAcList[Number(b.getAttribute("data-team-ac"))]);
    });
  });
}
function queueTeamAutocomplete() {
  var input = $("p-name");
  var raw = input.value;
  var q = raw.trim().split("#")[0].trim();
  clearTimeout(teamAcTimer);
  if (!q || raw.indexOf("#") >= 0) { hideTeamAutocomplete(); return; }
  if (q.length < 2) {
    teamAcSeq++;
    showTeamAcState("두 글자 이상 입력하시면 프로필 후보가 떠요. #태그는 안 쳐도 돼요.");
    return;
  }
  var seq = ++teamAcSeq;
  showTeamAcState("‘" + q + "’ 프로필 후보 찾는 중…");
  teamAcTimer = setTimeout(function () {
    fetchCandidates(q, teamRegion()).then(function (list) {
      if (seq !== teamAcSeq) return;
      if ($("p-name").value.trim().split("#")[0].trim() !== q) return;
      renderTeamAutocomplete(list, q);
    }, function () {
      if (seq !== teamAcSeq) return;
      showTeamAcState("프로필 후보를 못 불러왔어요. 이름만 입력하고 ‘프로필 찾아 추가’를 눌러도 확인할 수 있어요.", true);
    });
  }, 250);
}
function resetParticipantForm() {
  editingId = null;
  $("p-name").value = "";
  $("p-error").classList.add("hidden");
  $("p-candidates").innerHTML = "";
  hideTeamAutocomplete();
  $("participant-form-title").textContent = "롤 닉네임으로 참가자 추가";
  $("p-cancel").classList.add("hidden");
  syncTeamBusyUI();
}
$("p-cancel").addEventListener("click", resetParticipantForm);

/* 닉네임 입력 자동완성: 실제 계정 프로필 후보만 보여주고, 누르면 바로 추가해요 */
$("p-name").addEventListener("input", queueTeamAutocomplete);
$("p-name").addEventListener("focus", function () {
  if (this.value.trim() && this.value.indexOf("#") < 0) queueTeamAutocomplete();
});
$("p-name").addEventListener("keydown", function (e) {
  if (e.key === "Escape") { hideTeamAutocomplete(); return; }
  if ((e.key === "ArrowDown" || e.key === "ArrowUp") && teamAcList.length) {
    e.preventDefault();
    var dir = e.key === "ArrowDown" ? 1 : -1;
    teamAcIndex = (teamAcIndex + dir + teamAcList.length) % teamAcList.length;
    $("p-autocomplete").querySelectorAll("[data-team-ac]").forEach(function (b, i) {
      b.setAttribute("data-active", i === teamAcIndex ? "true" : "false");
      b.setAttribute("aria-selected", i === teamAcIndex ? "true" : "false");
    });
    return;
  }
  if (e.key === "Enter" && teamAcIndex >= 0 && teamAcList[teamAcIndex]) {
    e.preventDefault();
    pickTeamCandidate(teamAcList[teamAcIndex]);
  }
});
document.addEventListener("click", function (e) {
  if (!e.target.closest(".nick-wrap")) hideTeamAutocomplete();
});

/* 동명이인·비슷한 이름 후보를 눌러서 본인 계정으로 다시 확인 */
function renderTeamCandidates(candidates, heading) {
  var wrap = $("p-candidates");
  if (!candidates || !candidates.length) { wrap.innerHTML = ""; return; }
  wrap.innerHTML = '<p class="small bold dim" style="margin:12px 0 0">' + esc(heading) + "</p>" +
    '<div class="cand-list">' + candidates.map(function (s, i) {
      return '<button type="button" data-team-cand="' + i + '" aria-label="' +
        esc(s.riot_id_name) + "#" + esc(s.riot_id_tag_line) + ' 프로필 추가">' +
        candidateLabelHtml(s) +
        '<span class="ac-add">' + (editingId != null ? "이걸로 수정" : "추가") + "</span></button>";
    }).join("") + "</div>";
  wrap.querySelectorAll("[data-team-cand]").forEach(function (b) {
    b.addEventListener("click", function () {
      var s = candidates[Number(b.getAttribute("data-team-cand"))];
      $("p-name").value = s.riot_id_name + "#" + s.riot_id_tag_line;
      submitParticipant();
    });
  });
}

function submitParticipant() {
  if (teamBusy) return;
  var raw = $("p-name").value.trim();
  var err = $("p-error");
  function fail(msg) { err.textContent = msg; err.classList.remove("hidden"); }
  if (!raw) { fail("본인 롤 닉네임을 입력해 주세요"); $("p-name").focus(); return; }
  err.classList.add("hidden");
  $("p-candidates").innerHTML = "";
  hideTeamAutocomplete();
  var editId = editingId, mode = teamMode;
  teamBusy = true;
  syncTeamBusyUI();
  resolveTeamProfile(raw, teamRegion()).then(function (profile) {
    var data = participantFromProfile(profile);
    var dup = rosters[mode].some(function (p) {
      return p.id !== editId &&
        participantKey(p.name, p.tag) === participantKey(data.name, data.tag);
    });
    teamBusy = false;
    if (dup) {
      syncTeamBusyUI();
      fail(data.name + "#" + data.tag + "님은 이미 명단에 있어요");
      return;
    }
    if (editId != null) {
      var entry = rosters[mode].filter(function (p) { return p.id === editId; })[0];
      if (!entry) {
        syncTeamBusyUI();
        fail("수정하던 사람이 명단에서 사라졌어요. 다시 추가해 주세요");
        resetParticipantForm();
        return;
      }
      Object.assign(entry, data);
    } else {
      rosters[mode].push(Object.assign({ id: nextId++, active: true }, data));
    }
    resetParticipantForm();
    renderTeam();
    teamNotice(data.name + "#" + data.tag + "님 등록됐어요 · " + participantSummary(data));
  }, function (e) {
    teamBusy = false;
    syncTeamBusyUI();
    if (e && e.ambiguous) {
      fail(e.message);
      renderTeamCandidates(e.candidates, "본인 프로필을 눌러 추가해 주세요. 고른 프로필만 전적 확인해서 등록돼요");
    } else if (e && e.notFound) {
      fail(e.message);
      if (e.candidates && e.candidates.length) {
        renderTeamCandidates(e.candidates, "혹시 이 프로필이에요? 본인이면 눌러서 추가해 주세요");
      }
    } else {
      fail("전적 서버 응답이 없어서 확인을 못 했어요. 확인 안 된 이름은 등록할 수 없으니까 잠시 뒤 다시 넣어 주세요");
    }
  });
}
$("participant-form").addEventListener("submit", function (e) {
  e.preventDefault();
  submitParticipant();
});

/* 닉네임 명단 붙여넣기: 한 줄에 한 명, 전부 전적검색으로 확인된 계정만 등록 */
function runBulkAdd() {
  if (teamBusy) return Promise.resolve(false);
  var lines = $("bulk-text").value.split("\n")
    .map(function (l) { return l.trim(); }).filter(Boolean);
  var msg = $("bulk-msg");
  if (!lines.length) { msg.textContent = "롤 닉네임을 한 줄에 한 명씩 적어 주세요"; return Promise.resolve(false); }
  if (lines.length > 20) { msg.textContent = "한 번에 20명까지만 확인할 수 있어요"; return Promise.resolve(false); }
  var mode = teamMode;
  teamBusy = true;
  syncTeamBusyUI();
  msg.textContent = lines.length + "명 전적 확인 중…";
  return Promise.all(lines.map(function (line) {
    return resolveTeamProfile(line, teamRegion()).then(
      function (profile) { return { line: line, data: participantFromProfile(profile) }; },
      function (err) { return { line: line, err: err }; });
  })).then(function (results) {
    var added = [], rejected = [], ambiguous = [], failed = [], skipped = [], retryLines = [];
    results.forEach(function (r) {
      if (r.data) {
        var dup = rosters[mode].some(function (p) {
          return participantKey(p.name, p.tag) === participantKey(r.data.name, r.data.tag);
        });
        if (dup) { skipped.push(r.data.name + "#" + r.data.tag); return; }
        rosters[mode].push(Object.assign({ id: nextId++, active: true }, r.data));
        added.push(r.data.name + "#" + r.data.tag);
      } else if (r.err && r.err.ambiguous) {
        ambiguous.push(r.line); retryLines.push(r.line);
      } else if (r.err && r.err.notFound) {
        rejected.push(r.line); retryLines.push(r.line);
      } else {
        failed.push(r.line); retryLines.push(r.line);
      }
    });
    teamBusy = false;
    syncTeamBusyUI();
    $("bulk-text").value = retryLines.join("\n");
    var parts = [];
    if (added.length) parts.push(added.length + "명 등록됐어요 (" + added.join(", ") + ")");
    if (rejected.length) parts.push("전적검색에 없어 거부했어요: " + rejected.join(", "));
    if (ambiguous.length) parts.push("같은 이름이 여럿이라 위 입력칸에서 프로필 후보를 골라 추가해 주세요: " + ambiguous.join(", "));
    if (failed.length) parts.push("서버 응답이 없어 확인하지 못했어요: " + failed.join(", "));
    if (skipped.length) parts.push("이미 명단에 있어 건너뛰었어요: " + skipped.join(", "));
    msg.textContent = parts.join(" · ");
    renderTeam();
    return !retryLines.length;
  });
}
$("bulk-add").addEventListener("click", runBulkAdd);

/* 첫 화면 팀짜기: 적은 사람 수를 바로 보여주고, 제출하면 팀짜기 탭의 명단 추가로 이어져요 */
function homeTeamNames() {
  return parseMultiInput($("home-team-text").value, 99);
}
function renderHomeTeam() {
  var names = homeTeamNames(), html = "";
  for (var i = 0; i < 10; i++) {
    html += names[i] ? '<li class="on">' + esc(names[i].name) + "</li>" : "<li></li>";
  }
  $("home-team-slots").innerHTML = html;
  $("home-team-count").textContent = names.length;
  $("home-team-btn").textContent = !names.length ? "닉네임 넣고 팀 짜기"
    : names.length === 10 ? "10명으로 팀 짜기" : names.length + "명 명단에 넣기";
  $("home-team-msg").textContent = names.length > 20 ? "한 번에 20명까지만 넣을 수 있어요."
    : names.length > 10 ? "10명이 넘으면 다음 화면에서 출전할 사람을 골라 주세요." : "";
}
$("home-team-text").addEventListener("input", renderHomeTeam);
$("home-team").addEventListener("submit", function (e) {
  e.preventDefault();
  var names = homeTeamNames();
  if (!names.length) {
    $("home-team-msg").textContent = "닉네임을 한 명 이상 적어 주세요.";
    $("home-team-text").focus();
    return;
  }
  if (names.length > 20) return;
  if (teamBusy) { $("home-team-msg").textContent = "앞서 넣은 명단을 확인하고 있어요. 잠시만 기다려 주세요."; return; }
  teamMode = "rift";
  syncModeChips();
  switchTab("team");
  $("bulk-text").value = names.map(function (n) { return n.name + (n.tag ? "#" + n.tag : ""); }).join("\n");
  teamNotice(names.length + "명의 전적을 확인하고 있어요…");
  runBulkAdd().then(function (allAdded) {
    teamNotice($("bulk-msg").textContent);
    $("home-team-text").value = "";
    renderHomeTeam();
    if (!allAdded) { document.querySelector("details.bulk").open = true; return; }
    /* 전원 확인됐고 정확히 10명이면 기다리지 않게 바로 뽑아요 */
    if (currentTab === "team" && teamMode === "rift" && !$("draw-btn").disabled) $("draw-btn").click();
  });
});
renderHomeTeam();
$("refresh-team").addEventListener("click", function () {
  if (!teamBusy && roster().length) verifyTeamRoster(teamMode);
});

function renderTeam() {
  var list = roster();
  var activeCount = list.filter(function (p) { return p.active; }).length;
  $("roster-count").textContent = "출전 " + activeCount + "/10명 · 전체 " + list.length + "명";
  $("refresh-team").classList.toggle("hidden", !list.length);
  syncTeamBusyUI();
  var clearWrap = $("clear-wrap");
  if (!list.length) {
    clearWrap.innerHTML = "";
  } else if (confirmClear) {
    clearWrap.innerHTML = '<span style="display:flex;align-items:center;gap:8px" class="small">' +
      '<span class="red bold">전부 비울까?</span>' +
      '<button type="button" class="btn-ghost btn-sm" id="clear-yes">비우기</button>' +
      '<button type="button" class="btn-ghost btn-sm" id="clear-no">취소</button></span>';
    $("clear-yes").addEventListener("click", function () {
      rosters[teamMode] = []; latestDraw = null; confirmClear = false;
      resetParticipantForm(); renderTeam();
    });
    $("clear-no").addEventListener("click", function () { confirmClear = false; renderTeam(); });
  } else {
    clearWrap.innerHTML = '<button type="button" class="btn-ghost btn-sm" id="clear-start">명단 비우기</button>';
    $("clear-start").addEventListener("click", function () { confirmClear = true; renderTeam(); });
  }

  var area = $("roster-area");
  if (!list.length) {
    area.innerHTML = '<p class="sub" style="text-align:center;padding:22px 0">아직 명단이 비어 있어요. 위에서 본인 롤 닉네임만 넣어 주세요. 전적검색으로 확인된 계정만 등록되고, 티어·본포·부포는 자동으로 분석돼요.</p>';
  } else {
    area.innerHTML = '<ul class="roster">' + list.map(function (p) {
      var posText = p.mainPos
        ? " · 본 " + esc(p.mainPos) + (p.mainRate != null ? " " + p.mainRate + "%" : "") +
          (p.subPos ? " · 부 " + esc(p.subPos) + (p.subRate != null ? " " + p.subRate + "%" : "")
                    : " · 부포 없음")
        : " · 포지션 기록 없음";
      var metaText = p.posGames
        ? (p.posSource || "") + " " + p.posGames + "판 분석해서 자동 배정"
        : "";
      if (!p.verified) {
        metaText = (metaText ? metaText + " · " : "") +
          (teamBusy ? "전적 확인 중…" : "전적 확인 필요 — 위 버튼으로 다시 확인해 주세요");
      }
      return "<li>" +
        '<button type="button" class="toggle-btn" data-toggle="' + p.id + '" data-on="' + p.active +
        '" aria-pressed="' + p.active + '" aria-label="' + esc(p.name) + ' 출전 여부">' + (p.active ? "출전" : "대기") + "</button>" +
        '<div class="who' + (p.active ? "" : " off") + '"><p class="bold" style="margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
        esc(p.name) + (p.tag ? '<span class="dim" style="font-weight:600">#' + esc(p.tag) + "</span>" : "") + "</p>" +
        '<p class="small dim" style="margin:2px 0 0"><b style="color:' + (TIER_COLOR[p.tier] || "var(--dim)") + '">' +
        esc((p.tierSource ? p.tierSource + " " : "") + tierText(p.tier, p.division)) + "</b>" + posText + "</p>" +
        (metaText ? '<p class="small" style="margin:1px 0 0;color:' + (p.verified ? "var(--dim)" : "var(--gold)") + '">' +
          esc(metaText) + "</p>" : "") + "</div>" +
        '<button type="button" class="btn-ghost btn-sm" data-edit="' + p.id + '" aria-label="' + esc(p.name) + ' 닉네임 수정">수정</button>' +
        '<button type="button" class="btn-ghost btn-sm" data-del="' + p.id + '" aria-label="' + esc(p.name) + ' 삭제">삭제</button></li>';
    }).join("") + "</ul>";
    area.querySelectorAll("[data-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = Number(b.getAttribute("data-toggle"));
        roster().forEach(function (p) { if (p.id === id) p.active = !p.active; });
        renderTeam();
      });
    });
    area.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = Number(b.getAttribute("data-edit"));
        var p = roster().filter(function (x) { return x.id === id; })[0];
        if (!p) return;
        editingId = id;
        $("p-name").value = p.name + (p.tag ? "#" + p.tag : "");
        $("p-error").classList.add("hidden");
        $("p-candidates").innerHTML = "";
        hideTeamAutocomplete();
        $("participant-form-title").textContent = "닉네임 수정 · 전적 다시 확인";
        $("p-cancel").classList.remove("hidden");
        syncTeamBusyUI();
        $("participant-form").scrollIntoView({ behavior: "smooth", block: "center" });
        $("p-name").focus(); $("p-name").select();
      });
    });
    area.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = Number(b.getAttribute("data-del"));
        rosters[teamMode] = roster().filter(function (p) { return p.id !== id; });
        if (editingId === id) resetParticipantForm();
        renderTeam();
      });
    });
  }
  var unverifiedCount = list.filter(function (p) { return p.active && !p.verified; }).length;
  var drawBtn = $("draw-btn");
  drawBtn.disabled = teamBusy || activeCount !== 10 || unverifiedCount > 0;
  drawBtn.textContent = teamBusy ? "전적 확인 중…"
    : unverifiedCount > 0 ? "전적 확인이 안 된 출전자가 " + unverifiedCount + "명 있어요"
    : activeCount === 10 ? "밸런스 맞춰 팀 뽑기"
    : (activeCount > 10 ? "출전을 10명만 골라 주세요 (지금 " + activeCount + "명)"
       : "10명을 출전으로 고르면 뽑을 수 있어요 (지금 " + activeCount + "명)");
  syncTeamHash();   /* 명단이 바뀔 때마다 주소와 공유 링크를 같이 갱신해 */
  renderDraw();
  renderDrawHistory();
}
$("draw-btn").addEventListener("click", function () {
  var players = roster().filter(function (p) { return p.active; });
  var err = $("draw-error");
  if (teamBusy || players.length !== 10 || players.some(function (p) { return !p.verified; })) return;
  try {
    latestDraw = teamMode === "rift" ? balancedSplit(players) : aramSplit(players);
    window.trackEvent("team_draw", { mode: teamMode });
    drawHistories[teamMode].unshift({ at: fmtNow(), result: latestDraw });
    drawHistories[teamMode] = drawHistories[teamMode].slice(0, 10);
    err.classList.add("hidden");
  } catch (e) {
    err.textContent = "팀 뽑기에 실패했어요. 다시 눌러 주세요";
    err.classList.remove("hidden");
  }
  renderDraw();
  renderDrawHistory();
  $("draw-result").scrollIntoView({ behavior: "smooth", block: "start" });
});
function memberLine(m) {
  var kind = m.posKind === "sub" ? " · 부포지션 (유효 " + tierText(m.effTier, m.effDivision) + ")"
    : m.posKind === "off" ? " · 타포지션 (유효 " + tierText(m.effTier, m.effDivision) + ")" : "";
  return (m.assignedPos ? m.assignedPos + " - " : "") + m.name + (m.tag ? "#" + m.tag : "") +
    " (" + tierText(m.tier, m.division) + kind + ")";
}
function renderDraw() {
  var el = $("draw-result");
  var draw = latestDraw;
  if (!draw) { el.innerHTML = ""; return; }
  function teamCard(title, members, score, cls, color) {
    return '<div class="team-card ' + cls + '"><h3 style="margin:0;display:flex;justify-content:space-between;align-items:baseline;color:' + color + '">' +
      title + '<span class="small" style="color:var(--text)">전투력 ' + score.toLocaleString() + "</span></h3><ul>" +
      members.map(function (m) {
        return "<li>" + (m.assignedPos ? '<span class="lane-badge">' + esc(m.assignedPos) + "</span>" : "") +
          '<span style="flex:1;min-width:0"><span class="bold" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
          esc(m.name) + (m.tag ? '<span class="dim" style="font-weight:600">#' + esc(m.tag) + "</span>" : "") + "</span>" +
          '<span class="small dim"><b style="color:' + (TIER_COLOR[m.tier] || "var(--dim)") + '">' + esc(tierText(m.tier, m.division)) + "</b>" +
          (m.posKind === "main" ? " · 본포지션" : "") +
          (m.posKind === "sub" ? " · 부포지션 (유효 " + esc(tierText(m.effTier, m.effDivision)) + ")" : "") +
          (m.posKind === "off" ? " · 타포지션 (유효 " + esc(tierText(m.effTier, m.effDivision)) + ")" : "") +
          "</span></span></li>";
      }).join("") + "</ul></div>";
  }
  var total = draw.blueScore + draw.redScore;
  var diffPct = total > 0 ? Math.abs(draw.blueScore - draw.redScore) / (total / 2) * 100 : 0;
  el.innerHTML = '<section style="display:grid;gap:12px">' +
    '<div class="result-head"><img class="result-logo" src="data:image/jpeg;base64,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" alt="내전지지 로고" width="72" height="72" loading="lazy" decoding="async" />' +
    '<div><h2 class="sec">팀 편성 결과</h2><p class="sub small" style="margin-top:2px">내전지지 · ' +
    (teamMode === "rift" ? "소환사의 협곡 5:5" : "증바람 나락 5:5") + "</p></div></div>" +
    '<div class="team-cols">' +
    teamCard("블루팀", draw.blue, draw.blueScore, "blue", "var(--blue)") +
    teamCard("레드팀", draw.red, draw.redScore, "red", "var(--red)") + "</div>" +
    '<div class="panel pad"><div class="power-bar"><div style="width:' + (total > 0 ? draw.blueScore / total * 100 : 50) + '%"></div></div>' +
    '<p class="sub" style="text-align:center">전력 차 ' + diffPct.toFixed(1) + "%" +
    (diffPct < 2 ? " · 거의 완벽한 밸런스예요" : diffPct < 5 ? " · 꽤 팽팽한 매치업이에요" : " · 포지션 사정상 조금 기울었어요") + "</p>" +
    '<div class="result-actions">' +
    '<button type="button" class="btn-primary" id="save-draw-image">로고 들어간 이미지로 저장</button>' +
    '<button type="button" class="btn-ghost" id="copy-draw">결과 복사하기 (디스코드용)</button>' +
    '<button type="button" class="btn-ghost" id="redraw">다시 뽑기</button></div>' +
    '<p class="small dim" id="save-image-msg" role="status" style="margin:8px 0 0;text-align:center"></p></div></section>';
  var logoEl = el.querySelector(".result-logo");
  if (logoEl) {
    var hideLogo = function () { logoEl.style.display = "none"; };
    logoEl.addEventListener("error", hideLogo);
    if (logoEl.complete && !logoEl.naturalWidth) hideLogo();
  }
  $("save-draw-image").addEventListener("click", function () { saveDrawImage(draw, this); });
  $("copy-draw").addEventListener("click", function () {
    var text = ["🔵 블루팀 (전투력 " + draw.blueScore + ")"]
      .concat(draw.blue.map(memberLine)).concat(["", "🔴 레드팀 (전투력 " + draw.redScore + ")"])
      .concat(draw.red.map(memberLine)).join("\n");
    function done() { $("copy-draw").textContent = "복사됐어요! 디스코드에 붙여넣어 주세요"; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else fallbackCopy(text, done);
  });
  $("redraw").addEventListener("click", function () { $("draw-btn").click(); });
}
function fallbackCopy(text, done) {
  var ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); done(); }
  catch (e) { $("copy-draw").textContent = "복사가 막혀 있어요. 화면을 캡처해서 공유해 주세요"; }
  document.body.removeChild(ta);
}
/* 팀 편성 결과를 내전지지 로고가 들어간 이미지(PNG)로 저장 */
var naejeonLogo = new Image();
var naejeonLogoState = "loading";
naejeonLogo.onload = function () { naejeonLogoState = "ok"; };
naejeonLogo.onerror = function () { naejeonLogoState = "error"; };
naejeonLogo.src = "data:image/jpeg;base64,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";
function waitLogo(cb) {
  if (naejeonLogoState !== "loading") { cb(naejeonLogoState === "ok"); return; }
  var done = false;
  var timer = setTimeout(finish, 1800);
  function finish() {
    if (done) return;
    done = true; clearTimeout(timer);
    cb(naejeonLogoState === "ok");
  }
  naejeonLogo.addEventListener("load", finish);
  naejeonLogo.addEventListener("error", finish);
}
function rrPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fitText(ctx, text, maxW) {
  text = String(text);
  if (ctx.measureText(text).width <= maxW) return text;
  while (text.length > 1 && ctx.measureText(text + "…").width > maxW) text = text.slice(0, -1);
  return text + "…";
}
function buildDrawCanvas(draw, logoOk) {
  var W = 1200, H = 700;
  var canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  var ctx = canvas.getContext("2d");
  var FONT = "'Noto Sans KR', 'Malgun Gothic', sans-serif";
  var total = draw.blueScore + draw.redScore;
  var diffPct = total > 0 ? Math.abs(draw.blueScore - draw.redScore) / (total / 2) * 100 : 0;

  var bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#FFFFFF"); bg.addColorStop(1, "#EEF0F4");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  [[140, 40, "rgba(47,111,237,.18)"], [1080, 660, "rgba(242,140,19,.22)"]].forEach(function (g) {
    var glow = ctx.createRadialGradient(g[0], g[1], 0, g[0], g[1], 520);
    glow.addColorStop(0, g[2]); glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  });
  rrPath(ctx, 14, 14, W - 28, H - 28, 26);
  ctx.strokeStyle = "rgba(20,33,61,.18)"; ctx.lineWidth = 2; ctx.stroke();

  /* 로고 배지 */
  ctx.save();
  rrPath(ctx, 44, 40, 150, 126, 18);
  ctx.fillStyle = "#14213D"; ctx.fill(); ctx.clip();
  if (logoOk) {
    ctx.drawImage(naejeonLogo, 272, 305, 482, 405, 44, 40, 150, 126);
  } else {
    /* 로고 파일을 못 불러오면 nj. 마크를 그려서 대신 넣어 */
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 76px Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("nj", 112, 100);
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.arc(168, 128, 11, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  rrPath(ctx, 44, 40, 150, 126, 18);
  ctx.strokeStyle = "rgba(20,33,61,.18)"; ctx.lineWidth = 2; ctx.stroke();

  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.font = "900 43px " + FONT;
  ctx.fillStyle = "#5D6B84";
  ctx.fillText("내전지지", 222, 92);
  var titleW = ctx.measureText("내전지지").width;
  ctx.fillStyle = "#14213D";
  ctx.fillText(" 팀 편성 결과", 222 + titleW, 92);
  ctx.fillStyle = "#5D6B84";
  rrPath(ctx, 224, 108, 64, 5, 3); ctx.fill();
  var dateStr = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul",
    year: "numeric", month: "long", day: "numeric", weekday: "short",
    hour: "numeric", minute: "2-digit" });
  ctx.font = "500 24px " + FONT;
  ctx.fillStyle = "#5D6B84";
  ctx.fillText((teamMode === "rift" ? "소환사의 협곡 5:5" : "증바람 나락 5:5") + " · " + dateStr, 222, 148);

  rrPath(ctx, 944, 54, 212, 54, 27);
  ctx.fillStyle = "rgba(107,144,113,.22)"; ctx.fill();
  ctx.strokeStyle = "rgba(20,33,61,.18)"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = "800 24px " + FONT;
  ctx.fillStyle = "#5D6B84"; ctx.textAlign = "center";
  ctx.fillText("전력 차 " + diffPct.toFixed(1) + "%", 1050, 90);

  function teamPanel(x, title, members, score, color, tint) {
    rrPath(ctx, x, 196, 544, 368, 20);
    ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.fillStyle = tint; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = "left";
    ctx.font = "900 32px " + FONT;
    ctx.fillStyle = color;
    ctx.fillText(title, x + 28, 250);
    ctx.textAlign = "right";
    ctx.font = "700 24px " + FONT;
    ctx.fillStyle = "#14213D";
    ctx.fillText("전투력 " + score.toLocaleString(), x + 516, 250);
    ctx.strokeStyle = "rgba(55,85,52,.25)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 28, 270); ctx.lineTo(x + 516, 270); ctx.stroke();
    members.forEach(function (m, i) {
      var cy = 306 + i * 54;
      rrPath(ctx, x + 28, cy - 20, 60, 38, 10);
      ctx.fillStyle = "#14213D"; ctx.fill();
      ctx.textAlign = "center";
      ctx.font = "900 21px " + FONT;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(m.assignedPos || String(i + 1), x + 58, cy + 7);
      ctx.textAlign = "left";
      ctx.font = "800 27px " + FONT;
      ctx.fillStyle = "#14213D";
      ctx.fillText(fitText(ctx, m.name + (m.tag ? "#" + m.tag : ""), 300), x + 106, cy);
      var tierLabel = tierText(m.tier, m.division);
      var kindLabel = m.posKind === "main" ? " · 본포지션"
        : m.posKind === "sub" ? " · 부포지션 (유효 " + tierText(m.effTier, m.effDivision) + ")"
        : m.posKind === "off" ? " · 타포지션 (유효 " + tierText(m.effTier, m.effDivision) + ")" : "";
      ctx.font = "700 19px " + FONT;
      ctx.fillStyle = TIER_COLOR[m.tier] || "#5D6B84";
      ctx.fillText(tierLabel, x + 106, cy + 26);
      if (kindLabel) {
        var tw = ctx.measureText(tierLabel).width;
        ctx.font = "500 19px " + FONT;
        ctx.fillStyle = "#5D6B84";
        ctx.fillText(fitText(ctx, kindLabel, 330 - tw), x + 106 + tw, cy + 26);
      }
      ctx.textAlign = "right";
      ctx.font = "700 20px " + FONT;
      ctx.fillStyle = "rgba(93,107,132,.9)";
      ctx.fillText(m.score.toLocaleString(), x + 516, cy);
    });
  }
  teamPanel(44, "블루팀", draw.blue, draw.blueScore, "#2F6FED", "rgba(47,111,237,.12)");
  teamPanel(612, "레드팀", draw.red, draw.redScore, "#C0392B", "rgba(192,57,43,.14)");

  /* 전력 바와 마무리 문구 */
  rrPath(ctx, 250, 596, 700, 14, 7);
  ctx.fillStyle = "#C0392B"; ctx.fill();
  ctx.save();
  rrPath(ctx, 250, 596, 700, 14, 7); ctx.clip();
  ctx.fillStyle = "#2F6FED";
  ctx.fillRect(250, 596, 700 * (total > 0 ? draw.blueScore / total : 0.5), 14);
  ctx.restore();
  ctx.textAlign = "center";
  ctx.font = "600 23px " + FONT;
  ctx.fillStyle = "#14213D";
  ctx.fillText(diffPct < 2 ? "거의 완벽한 밸런스예요" : diffPct < 5 ? "꽤 팽팽한 매치업이에요" : "포지션 사정상 조금 기울었어요", 600, 646);
  ctx.textAlign = "left";
  ctx.font = "500 20px " + FONT;
  ctx.fillStyle = "rgba(93,107,132,.9)";
  ctx.fillText("naejeongg.com", 44, 646);
  ctx.textAlign = "right";
  ctx.font = "900 22px " + FONT;
  ctx.fillStyle = "#5D6B84";
  ctx.fillText("내전지지", 1156, 646);
  return canvas;
}
function saveDrawImage(draw, btn) {
  var msg = $("save-image-msg");
  var original = btn.textContent;
  btn.disabled = true;
  btn.textContent = "이미지 만드는 중…";
  if (msg) msg.textContent = "";
  function restore() { btn.disabled = false; btn.textContent = original; }
  function fail() {
    restore();
    if (msg) msg.textContent = "이미지 저장이 막혀 있어요. 결과 복사나 화면 캡처로 공유해 주세요.";
  }
  var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  fontsReady.then(function () {
    waitLogo(function (logoOk) {
      var canvas;
      try { canvas = buildDrawCanvas(draw, logoOk); }
      catch (e) { fail(); return; }
      var d = new Date();
      function pad(n) { return (n < 10 ? "0" : "") + n; }
      var filename = "내전지지-팀편성-" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
        "-" + pad(d.getHours()) + pad(d.getMinutes()) + ".png";
      function triggerDownload(href, revoke) {
        var a = document.createElement("a");
        a.href = href; a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.trackEvent("team_result_save", { mode: teamMode });
        if (revoke) setTimeout(function () { URL.revokeObjectURL(href); }, 4000);
        restore();
        btn.textContent = "이미지 저장했어요!";
        setTimeout(function () { btn.textContent = original; }, 2500);
        if (msg) msg.textContent = "폰에서 바로 저장이 안 되면, 열린 이미지를 길게 눌러 저장해 주세요.";
      }
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (blob) triggerDownload(URL.createObjectURL(blob), true);
          else {
            try { triggerDownload(canvas.toDataURL("image/png"), false); }
            catch (e) { fail(); }
          }
        }, "image/png");
      } else {
        try { triggerDownload(canvas.toDataURL("image/png"), false); }
        catch (e) { fail(); }
      }
    });
  }, fail);
}
function renderDrawHistory() {
  var el = $("draw-history");
  var list = drawHistories[teamMode];
  if (!list.length) { el.innerHTML = ""; return; }
  el.innerHTML = '<section class="panel pad"><h2 class="sec">뽑기 기록 <span class="small dim" style="font-weight:500">이 화면에서만</span></h2>' +
    '<ul class="build-list" style="margin-top:12px">' + list.map(function (d, i) {
      return '<li><span class="small dim">' + esc(d.at) + "</span>" +
        '<span style="flex:1;min-width:160px" class="small"><b style="color:var(--blue)">' +
        esc(d.result.blue.map(function (m) { return m.name; }).join(", ")) + '</b> <span class="dim">vs</span> <b style="color:var(--red)">' +
        esc(d.result.red.map(function (m) { return m.name; }).join(", ")) + "</b></span>" +
        '<span class="small dim">' + d.result.blueScore + " : " + d.result.redScore + "</span>" +
        '<button type="button" class="btn-ghost btn-sm" data-history="' + i + '">보기</button></li>';
    }).join("") + "</ul></section>";
  el.querySelectorAll("[data-history]").forEach(function (b) {
    b.addEventListener("click", function () {
      latestDraw = list[Number(b.getAttribute("data-history"))].result;
      renderDraw();
      $("draw-result").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

/* ---------------- 티어표 · 상대법 ---------------- */
var tierPosition = "TOP";
function renderTierBoard() {
  var chips = $("tier-pos-chips");
  chips.innerHTML = POSITION_ORDER.map(function (pos) {
    return '<button type="button" class="chip" data-tpos="' + pos + '" data-on="' + (tierPosition === pos) +
      '" aria-pressed="' + (tierPosition === pos) + '">' + POSITION_LABEL[pos] + "</button>";
  }).join("");
  chips.querySelectorAll("[data-tpos]").forEach(function (b) {
    b.addEventListener("click", function () { tierPosition = b.getAttribute("data-tpos"); renderTierBoard(); });
  });
  var board = $("tier-board");
  board.innerHTML = '<p class="sub" style="text-align:center;padding:28px 0">티어표를 불러오는 중…</p>';
  loadChampionList(false).then(function (cache) {
    if (currentTab !== "tier") return;
    $("tier-caption").textContent = POSITION_LABEL[tierPosition] + " 티어표 · " + statsCaption(cache.asOf) +
      " · 챔피언을 누르시면 공략으로 바로 이동해요";
    var groups = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };
    cache.rows.forEach(function (row) {
      var p = row.positions.filter(function (x) { return x.name === tierPosition; })[0];
      if (!p || p.tier == null || p.play < 100) return;
      groups[Math.min(5, Math.max(0, p.tier))].push({ row: row, p: p });
    });
    var labels = ["OP", "1티어", "2티어", "3티어", "4티어", "5티어"];
    board.innerHTML = '<section class="panel pad">' + labels.map(function (label, t) {
      var list = groups[t].sort(function (a, b) { return (a.p.rank || 999) - (b.p.rank || 999); });
      if (!list.length) return "";
      return tierGroupHtml(label, t, list.length, list.map(function (x) {
          return '<button type="button" class="tier-champ" data-guide="' + x.row.id + ":" + tierPosition +
            '" title="' + esc(champName(x.row.id)) + " 승률 " + pct(x.p.winRate) + " 픽률 " + pct(x.p.pickRate) + '">' +
            champIcon(x.row.id, 48) + "<span>" + esc(champName(x.row.id)) + "</span>" +
            '<span class="green">' + pct(x.p.winRate) + "</span></button>";
        }).join(""));
    }).join("") + "</section>";
    bindGuideButtons(board);
  }, function (e) {
    board.innerHTML = '<div class="panel pad" style="text-align:center"><p class="sub">티어표를 못 가져왔어요. (' +
      esc(e.message || "네트워크 오류") + ')</p><button type="button" class="btn-ghost" id="tier-retry" style="margin-top:12px">다시 불러오기</button></div>';
    $("tier-retry").addEventListener("click", renderTierBoard);
  });
}
function fillChampionSelect(el, selectedId) {
  var champions = metaData().champions;
  var list = Object.keys(champions).map(function (id) {
    return { id: Number(id), name: champions[id][1] };
  }).sort(function (a, b) { return a.name.localeCompare(b.name, "ko"); });
  el.innerHTML = list.map(function (c) {
    return '<option value="' + c.id + '"' + (c.id === selectedId ? " selected" : "") + ">" + esc(c.name) + "</option>";
  }).join("");
}
$("vs-btn").addEventListener("click", function () {
  var me = Number($("vs-me").value), enemy = Number($("vs-enemy").value);
  var out = $("vs-result");
  if (me === enemy) { out.innerHTML = '<p class="sub">서로 다른 챔피언을 골라 주세요.</p>'; return; }
  out.innerHTML = '<p class="sub"><span class="pulse accent">●</span> 상대법 데이터를 찾는 중…</p>';
  loadChampionList(false).then(function (cache) {
    var row = cache.rows.filter(function (r) { return r.id === me; })[0];
    var enemyRow = cache.rows.filter(function (r) { return r.id === enemy; })[0];
    var shared = POSITION_ORDER.filter(function (pos) {
      return row && enemyRow &&
        row.positions.some(function (p) { return p.name === pos && p.play >= 100; }) &&
        enemyRow.positions.some(function (p) { return p.name === pos && p.play >= 100; });
    });
    var pos = shared[0] || (row && mainPositionOf(row) ? mainPositionOf(row).name : "MID");
    return loadChampionDetail(me, pos).then(function (dc) {
      var c = dc.detail.counters.filter(function (x) { return x.championId === enemy; })[0];
      var head = '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">' + champIcon(me, 52) +
        '<div><p class="bold" style="margin:0;font-size:17px">' + esc(champName(me)) +
        ' <span class="dim">vs</span> ' + esc(champName(enemy)) + '</p><p class="small dim" style="margin:2px 0 0">' +
        esc(POSITION_LABEL[pos]) + " 기준 · " + esc(statsCaption(dc.asOf)) + "</p></div>" +
        '<span style="margin-left:auto">' + champIcon(enemy, 52) + "</span></div>";
      if (!c || c.play < 10) {
        out.innerHTML = head + '<p class="sub" style="margin-top:12px">이 매치업은 표본이 적어서 승률을 단정하기 어려워요. ' +
          esc(champName(me)) + ' 공략에서 상대 챔피언 목록을 확인해 보세요.</p>' +
          '<button type="button" class="btn-ghost" id="vs-guide" style="margin-top:10px">' + esc(champName(me)) + " 공략 보기</button>";
      } else {
        var wr = c.win / c.play;
        var verdict = wr >= 0.52 ? champName(me) + " 쪽이 유리한 매치업이에요"
          : wr <= 0.48 ? champName(enemy) + " 쪽이 유리하니 조심해서 라인전 해 주세요"
          : "거의 반반인 매치업이에요. 실력 싸움이에요";
        out.innerHTML = head +
          '<div class="wr-bar" style="height:14px;margin-top:16px"><div style="width:' + (wr * 100) + '%"></div></div>' +
          '<p style="display:flex;justify-content:space-between;margin:8px 0 0" class="bold"><span class="accent">' +
          esc(champName(me)) + " " + pct(wr) + '</span><span class="dim small">' + c.play.toLocaleString() + '판</span><span class="red">' +
          pct(1 - wr) + " " + esc(champName(enemy)) + "</span></p>" +
          '<p class="sub">' + esc(verdict) + "</p>" +
          '<button type="button" class="btn-ghost" id="vs-guide" style="margin-top:6px">' + esc(champName(me)) + " 룬·아이템 공략 보기</button>";
      }
      $("vs-guide").addEventListener("click", function () { openGuide(me, pos); });
    });
  }).catch(function (e) {
    out.innerHTML = '<p class="sub">상대법 데이터를 못 가져왔어요. (' + esc(e.message || "네트워크 오류") + ") 잠시 뒤 다시 눌러 주세요.</p>";
  });
});

/* ---------------- 멀티서치 ---------------- */
var multiProfiles = [];
function parseMultiInput(text, max) {
  var names = [];
  text.split(/\n/).forEach(function (line) {
    line.split(",").forEach(function (part) {
      var t = part.trim()
        .replace(/님이\s*로비에\s*참가하셨습니다\.?$/, "")
        .replace(/님이\s*방에\s*참가했습니다\.?$/, "")
        .replace(/님이\s*참가하셨습니다\.?$/, "")
        .trim();
      if (!t) return;
      var hash = t.indexOf("#");
      if (hash >= 0) names.push({ name: t.slice(0, hash).trim(), tag: t.slice(hash + 1).trim() });
      else names.push({ name: t, tag: "" });
    });
  });
  var seen = {};
  return names.filter(function (n) {
    if (!n.name || seen[n.name + "#" + n.tag]) return false;
    seen[n.name + "#" + n.tag] = 1;
    return true;
  }).slice(0, max || 10);
}
function searchWithTagFallback(name, tag, region) {
  return searchSummoner(name, tag || DEFAULT_TAG[region] || "KR1", region, { light: true }).catch(function (e) {
    if (e.status !== 404) throw e;
    return fetchCandidates(name, region).then(function (list) {
      var exact = list.filter(function (x) { return normName(x.riot_id_name) === normName(name); });
      if (exact.length !== 1) throw e;
      return searchSummoner(exact[0].riot_id_name, exact[0].riot_id_tag_line, region, { light: true });
    });
  });
}
$("multi-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var list = parseMultiInput($("multi-text").value);
  var err = $("multi-error");
  if (!list.length) {
    err.textContent = "검색할 닉네임을 입력해 주세요";
    err.classList.remove("hidden");
    return;
  }
  err.classList.add("hidden");
  window.trackEvent("multi_search", { count: list.length });
  var region = $("region").value;
  var btn = $("multi-btn");
  btn.disabled = true;
  btn.textContent = list.length + "명 검색 중…";
  $("multi-add-all").classList.add("hidden");
  $("multi-result").innerHTML = '<p class="sub" style="text-align:center;padding:24px 0"><span class="pulse accent">●</span> 전적을 한 번에 찾는 중…</p>';
  Promise.all(list.map(function (n) {
    return searchWithTagFallback(n.name, n.tag, region).then(
      function (p) { return { ok: true, p: p }; },
      function (er) { return { ok: false, name: n.name, msg: er.message || "검색 실패" }; });
  })).then(function (results) {
    btn.disabled = false;
    btn.textContent = "한 번에 검색하기";
    multiProfiles = results.filter(function (r) { return r.ok; }).map(function (r) { return r.p; });
    if (multiProfiles.length) $("multi-add-all").classList.remove("hidden");
    $("multi-result").innerHTML = '<div class="multi-grid">' + results.map(function (r, i) {
      if (!r.ok) {
        return '<div class="multi-card"><p class="bold" style="margin:0">' + esc(r.name) + '</p>' +
          '<p class="sub small red">찾지 못했어요. 닉네임#태그를 확인해 주세요.</p></div>';
      }
      var p = r.p;
      var solo = p.solo;
      var posTop = null;
      if (p.positionRate) {
        var posMap = { Top: "탑", Jungle: "정글", Middle: "미드", Bot: "원딜", Supporter: "서폿" };
        Object.keys(posMap).forEach(function (k) {
          var v = p.positionRate[k];
          if (v && v.games > 0 && (!posTop || v.rate > posTop.rate)) posTop = { label: posMap[k], rate: v.rate };
        });
      }
      return '<div class="multi-card"><div style="display:flex;align-items:center;gap:12px">' +
        avatarHtml(p, TIER_COLOR[solo ? solo.tier : "unranked"],
          "width:52px;height:52px;font-size:21px;border-radius:13px") +
        '<div style="flex:1;min-width:0"><p class="bold" style="margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
        esc(p.gameName) + '<span class="dim">#' + esc(p.tagLine) + "</span></p>" +
        '<p class="small" style="margin:3px 0 0"><b style="color:' + (TIER_COLOR[solo ? solo.tier : "unranked"]) + '">' +
        esc(solo ? tierText(solo.tier, solo.division) + (solo.lp != null ? " " + solo.lp + "LP" : "") : "언랭") + "</b>" +
        (solo ? '<span class="dim"> · ' + solo.win + "승 " + solo.lose + "패 · 승률 " +
          winRateOf(solo.win, solo.win + solo.lose) + "</span>" : "") +
        (posTop ? '<span class="dim"> · 주 ' + posTop.label + "</span>" : "") + "</p></div></div>" +
        (p.most.length ? '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">' +
          p.most.slice(0, 4).map(function (m) {
            return '<span style="display:inline-flex;align-items:center;gap:6px" title="' + esc(champName(m.id)) + '">' +
              champIcon(m.id, 30) + '<span class="small dim">' + m.play + "판</span></span>";
          }).join("") + "</div>" : "") +
        '<div style="display:flex;gap:8px;margin-top:14px">' +
        '<button type="button" class="btn-ghost btn-sm" data-multi-view="' + i + '" style="flex:1">전적 보기</button>' +
        '<button type="button" class="btn-ghost btn-sm" data-multi-add="' + i + '" style="flex:1">명단에 추가</button></div></div>';
    }).join("") + "</div>";
    $("multi-result").querySelectorAll("[data-multi-view]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = results[Number(b.getAttribute("data-multi-view"))];
        if (!r.ok) return;
        $("summoner-name").value = r.p.gameName;
        $("summoner-tag").value = r.p.tagLine;
        $("region").value = r.p.region;
        switchTab("search");
        runSearch(r.p.gameName, r.p.tagLine, r.p.region, { tagTried: true });
      });
    });
    $("multi-result").querySelectorAll("[data-multi-add]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = results[Number(b.getAttribute("data-multi-add"))];
        if (r.ok) addProfileToTeam(r.p);
      });
    });
  });
});
$("multi-add-all").addEventListener("click", function () {
  if (!multiProfiles.length) return;
  var added = 0, updated = 0;
  multiProfiles.forEach(function (p) {
    var data = participantFromProfile(p);
    var existing = rosters.rift.filter(function (x) {
      return participantKey(x.name, x.tag) === participantKey(data.name, data.tag);
    })[0];
    if (existing) { Object.assign(existing, data); updated++; }
    else {
      rosters.rift.push(Object.assign({ id: nextId++, active: true }, data));
      added++;
    }
  });
  teamMode = "rift";
  syncModeChips();
  switchTab("team");
  teamNotice(added + "명을 명단에 넣었어요" + (updated ? " · 이미 있던 " + updated + "명은 전적 기준으로 다시 맞췄어요" : "") +
    ". 티어·본포·부포는 전적에서 자동으로 분석했어요");
  renderTeam();
});

/* 초기화 */
(function init() {
  if (PATCH) {
    $("source-line").textContent = "전적·프로 빌드 데이터는 딥롤, 챔피언 통계는 OP.GG KR 솔로랭크 에메랄드+, 증바람 챔피언 통계는 OP.GG KR 칼바람 나락, 증강 추천·티어는 arammayhem.com·아수라픽 공개 메타 기준이며, 챔피언·아이템 이름은 패치 " + PATCH + " 기준입니다.";
  }
  syncModeChips();
  renderTeam();
  if (PATCH) $("patch-badge").textContent = PATCH.replace(/\.1$/, "");
  /* 홈 랭킹과 상대법 챔피언 목록은 첫 화면을 그린 뒤 한가할 때 채워요 */
  var idle = window.requestIdleCallback
    ? function (fn) { requestIdleCallback(fn, { timeout: 1500 }); }
    : function (fn) { setTimeout(fn, 200); };
  idle(function () {
    renderHomeRanking();
    if (!$("vs-me").options.length) {
      fillChampionSelect($("vs-me"), 103);
      fillChampionSelect($("vs-enemy"), 238);
    }
  });
  teamHashReady = true;   /* 여기서부터 명단 변경이 주소에 반영돼 */
  syncShareBox();
  /* 공유 링크로 들어온 경우: #guide/103/MID, #aram/103, #summoner/KR/닉네임/KR1, #team/rift/명단, #tier 등 */
  var hash = (location.hash || "").replace(/^#/, "");
  var parts = hash.split("/");
  if ((parts[0] === "aram" || parts[0] === "mayhem") && parts[1]) {
    openAramGuide(Number(parts[1]));
  } else if (parts[0] === "guide" && parts[1]) {
    openGuide(Number(parts[1]), POSITION_ORDER.indexOf(parts[2]) >= 0 ? parts[2] : "MID");
  } else if (parts[0] === "summoner" && parts[2]) {
    var region = DEFAULT_TAG[parts[1]] ? parts[1] : "KR";
    var name = decodeURIComponent(parts[2]);
    var tag = parts[3] ? decodeURIComponent(parts[3]) : (DEFAULT_TAG[region] || "KR1");
    $("region").value = region;
    $("summoner-name").value = name;
    $("summoner-tag").value = tag;
    runSearch(name, tag, region);
  } else if (parts[0] === "team" && parts[2]) {
    loadRosterFromHash(parts);   /* 명단이 담긴 공유 링크 */
    switchTab("team", true);
  } else if (parts[0] === "mayhem") {
    switchTab("aram", true);
  } else if (parts[0] === "pro") {
    openProBuild(parts[1], parts[2] ? decodeURIComponent(parts[2]) : null);
  } else if (["guide", "tier", "aram", "multi", "team"].indexOf(parts[0]) >= 0) {
    switchTab(parts[0], true);
  }
})();
