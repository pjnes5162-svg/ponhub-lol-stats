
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
  /* 어두운 배경에서 글자로 읽히는 밝기 */
  unranked: "#A89F8E", iron: "#A99A8C", bronze: "#D08A50", silver: "#8FAFC9",
  gold: "#D9A320", platinum: "#27AEBB", emerald: "#27B585", diamond: "#6C9AF0",
  master: "#B787E0", grandmaster: "#F0705F", challenger: "#E0B030"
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
/* 탭마다 고유 주소를 써요(검색 노출·공유·뒤로가기). 상세 상태는 # 뒤에 남겨서
   예전 링크(/#tier, /#guide/103/MID, /#team/…)도 그대로 열려요.
   각 주소의 HTML은 tools/build-pages.mjs가 index.html에서 만들어요. */
var TAB_PATH = { search: "/", guide: "/champions/", tier: "/tier/", aram: "/mayhem/", multi: "/multi/", team: "/team/" };
var routing = false;
function tabOfHash(h) {
  var seg = h.split("/")[0];
  if (seg === "pro") return "guide";
  if (seg === "mayhem") return "aram";
  return TAB_PATH[seg] ? seg : "search";
}
function pageUrl(h) {
  var tab = tabOfHash(h);
  return TAB_PATH[tab] + (h && h !== tab ? "#" + h : "");
}
function setHash(h, replace) {
  var url = pageUrl(h);
  updateTitle(h);
  if (url === location.pathname + location.hash) return;
  try { history[replace || routing ? "replaceState" : "pushState"](null, "", url); } catch (e) { /* 무시 */ }
}
var TAB_TITLE = {
  search: "내전지지 | 롤 전적검색·챔피언 공략·증바람 증강 추천·내전 팀짜기",
  guide: "롤 챔피언 공략: 룬·아이템·스킬 순서 | 내전지지",
  tier: "롤 챔피언 티어표: 탑·정글·미드·원딜·서폿 | 내전지지",
  aram: "증바람 증강 추천·증강 티어표 | 내전지지",
  multi: "롤 멀티서치: 10명 전적 한 번에 검색 | 내전지지",
  team: "롤 내전 팀짜기: 5:5 자동 밸런스 | 내전지지"
};
function updateTitle(h) {
  var p = h.split("/"), t = TAB_TITLE[tabOfHash(h)];
  try {
    if (p[0] === "guide" && p[1]) t = champName(p[1]) + " " + (POSITION_LABEL[p[2]] || "") + " 룬·아이템 공략 | 내전지지";
    else if (p[0] === "aram" && p[1]) t = champName(p[1]) + " 증바람 증강 추천 | 내전지지";
    else if (p[0] === "summoner" && p[2]) t = "소환사 전적 | 내전지지"; /* 제목은 방문 측정에 전송돼서 닉네임을 넣지 않아요 */
  } catch (e) { /* 이름을 못 읽으면 탭 제목을 써요 */ }
  document.title = t;
}
var SIDEBAR_PROMO = {
  multi: {
    goto: "multi", label: "내전지지 멀티서치 열기",
    html: '<span class="ad-copy"><span class="ad-brand">내전지지 · 멀티서치</span>' +
      '<span class="ad-headline">로비 문구 붙여넣고<br/>10명 한 번에 검색</span></span>' +
      '<img class="promo-logo" src="/assets/img/logo.png" alt="" width="573" height="243" loading="lazy" decoding="async" />' +
      '<span class="ad-chips"><span>티어</span><span>모스트 챔피언</span><span>최대 10명</span></span>' +
      '<span class="ad-cta">멀티서치 열기 →</span>'
  },
  aram: {
    goto: "aram", label: "내전지지 증바람 증강 추천 보기",
    html: '<span class="ad-copy"><span class="ad-brand">내전지지 · 증바람</span>' +
      '<span class="ad-headline">증바람 증강,<br/>뭘 골라야 할까요?</span></span>' +
      '<img class="promo-logo" src="/assets/img/logo.png" alt="" width="573" height="243" loading="lazy" decoding="async" />' +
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
/* 검색 도중에 다른 화면으로 옮기면 늦게 온 결과가 화면·주소를 바꾸지 않게 해요 */
var searchSeq = 0;
function cancelSearch() {
  searchSeq++;
  searching = false;
  $("search-btn").disabled = false;
  $("search-status").innerHTML = "";
}
function dockProfileExtra() {
  $("rail").insertBefore($("profile-extra"), $("rail").firstChild);
}
function clearSearchResult() {
  cancelSearch();
  watchToken++;
  dockProfileExtra();
  $("search-result").innerHTML = "";
  $("profile-extra").innerHTML = "";
}
function switchTab(tab, keepHash) {
  if (!keepHash) {
    /* 메뉴로 들어오면 직전 상세가 아니라 그 메뉴의 첫 화면을 보여줘요 */
    if (tab === "guide" || tab === "aram") guideSelection = null;
    if (tab === "search") clearSearchResult();
    if (window.trackEvent) window.trackEvent("tab_view", { tab: tab });
  }
  if (currentTab === "search" && tab !== "search") cancelSearch();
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
  document.querySelectorAll("nav.tabs a").forEach(function (b) {
    if (b.getAttribute("data-goto") === tab) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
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
  if (!b) return;
  if (b.tagName === "A") {
    /* 새 탭으로 열기(Ctrl·Shift·휠 클릭)는 브라우저에 맡겨요 */
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
  }
  switchTab(b.getAttribute("data-goto"));
});
document.addEventListener("keydown", function (e) {
  if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
    e.preventDefault();
    if (currentTab !== "search") switchTab("search");
    $("summoner-name").focus();
    $("summoner-name").select();
  }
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
/* 순위 숫자도 티어 배지와 같은 색을 써요 */
function tierColorClass(tier) {
  return tier == null ? "" : " tc" + Math.min(Math.max(tier, 0), 5);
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

/* ---------------- 라인별 티어표 (홈·티어표 공용) ---------------- */
var LT_SORTS = [["winRate", "승률", ""], ["pickRate", "픽률", ""], ["banRate", "밴률", "lt-wide"], ["kda", "KDA", "lt-wide"], ["play", "표본수", "lt-wide"]];
var ltSort = { key: "rank", dir: 1 };
function ltEntries(rows, position) {
  return rows.map(function (row) {
    var main = mainPositionOf(row);
    var st = position === "ALL" ? row
      : row.positions.filter(function (x) { return x.name === position; })[0];
    if (!main || !st || st.rank == null || (position !== "ALL" && st.play < 100)) return null;
    return { row: row, st: st, pos: position === "ALL" ? main.name : position };
  }).filter(Boolean).sort(function (a, b) {
    if (ltSort.key === "rank") return (a.st.rank - b.st.rank) * ltSort.dir;
    return (b.st[ltSort.key] - a.st[ltSort.key]) * ltSort.dir || a.st.rank - b.st.rank;
  });
}
/* 순위 변동은 OP.GG의 지난 패치 순위와 비교해요 */
function ltChange(st) {
  if (st.rank == null || !st.rankPrevPatch) return '<span class="lt-diff">–</span>';
  var d = st.rankPrevPatch - st.rank;
  if (!d) return '<span class="lt-diff">– 0</span>';
  return '<span class="lt-diff ' + (d > 0 ? "up" : "down") + '" title="지난 패치 ' + st.rankPrevPatch + '위">' +
    (d > 0 ? "↑ " : "↓ ") + Math.abs(d) + "</span>";
}
function ltTabs(position) {
  return '<div class="lt-tabs" role="group" aria-label="라인 선택">' + POSITION_ORDER.concat(["ALL"]).map(function (pos) {
    return '<button type="button" class="lt-tab" data-lt-pos="' + pos + '" data-on="' + (position === pos) +
      '" aria-pressed="' + (position === pos) + '">' + (pos === "ALL" ? "전체" : POSITION_LABEL[pos]) + "</button>";
  }).join("") + '<button type="button" class="lt-tab lt-aram" data-lt-aram>증바람</button></div>';
}
function ltHead() {
  function th(key, label, cls) {
    var on = ltSort.key === key;
    return '<button type="button" class="lt-th ' + cls + '" data-lt-sort="' + key + '" data-on="' + on + '">' + label +
      (on ? '<i aria-hidden="true">' + (ltSort.dir === 1 ? "▾" : "▴") + "</i>" : "") + "</button>";
  }
  return '<div class="lt-head">' + th("rank", "순위", "lt-c") + "<span>챔피언</span>" +
    LT_SORTS.map(function (c) { return th(c[0], c[1], c[2]); }).join("") + "</div>";
}
function ltTier(st) {
  return st.tier == null ? null : Math.min(5, Math.max(0, st.tier));
}
function ltTierName(tier) {
  return tier === 0 ? "OP" : tier + "티어";
}
function ltRow(e, grouped) {
  var st = e.st, tier = ltTier(st);
  var sub = (grouped || tier == null ? "" : ltTierName(tier) + " · ") + (POSITION_LABEL[e.pos] || e.pos);
  return '<button type="button" class="lt-row' + tierColorClass(tier) + '" data-guide="' + e.row.id + ":" + e.pos +
    '" aria-label="' + esc(champName(e.row.id)) + ' 공략 보기">' +
    '<span class="lt-rank"><b>' + (st.rank == null ? "-" : st.rank) + "</b>" + ltChange(st) + "</span>" +
    '<span class="lt-champ"><span class="lt-icon">' + champIcon(e.row.id, 40) +
    (tier == null ? "" : '<em title="' + ltTierName(tier) + '">' + (tier === 0 ? "OP" : tier) + "</em>") + "</span>" +
    "<span><b>" + esc(champName(e.row.id)) + "</b><small>" + esc(sub) + "</small></span></span>" +
    '<span class="lt-num lt-win">' + pct(st.winRate) +
    '<i aria-hidden="true"><u style="width:' + Math.round(Math.min(1, Math.max(0, (st.winRate - .45) * 10)) * 100) + '%"></u></i></span>' +
    '<span class="lt-num">' + pct(st.pickRate) + "</span>" +
    '<span class="lt-num lt-wide">' + pct(st.banRate) + "</span>" +
    '<span class="lt-num lt-wide">' + st.kda.toFixed(2) + "</span>" +
    '<span class="lt-num lt-wide lt-play">' + st.play.toLocaleString() + "</span></button>";
}
/* 순위순일 때는 티어별 구간 제목으로 묶어요. limit은 홈에서 상위 몇 명만 보일 때 써요 */
function ltRows(entries, limit) {
  var grouped = ltSort.key === "rank", list = entries.slice();
  function order(e) { var t = ltTier(e.st); return t == null ? 9 : t; }
  if (grouped) list.sort(function (a, b) { return (order(a) - order(b)) * ltSort.dir || (a.st.rank - b.st.rank) * ltSort.dir; });
  var count = {};
  list.forEach(function (e) { count[order(e)] = (count[order(e)] || 0) + 1; });
  var last = null;
  return list.slice(0, limit || list.length).map(function (e) {
    var t = order(e), head = "";
    if (grouped && t !== last) {
      last = t;
      head = '<div class="lt-group tc' + (t === 9 ? 5 : t) + '"><b>' + (t === 9 ? "티어 없음" : ltTierName(t)) +
        "</b><span>" + count[t] + "명</span></div>";
    }
    return head + ltRow(e, grouped);
  }).join("");
}
function ltBind(scope, pickPosition, rerender) {
  scope.querySelectorAll("[data-lt-pos]").forEach(function (b) {
    b.addEventListener("click", function () { pickPosition(b.getAttribute("data-lt-pos")); rerender(); });
  });
  scope.querySelectorAll("[data-lt-sort]").forEach(function (b) {
    b.addEventListener("click", function () {
      var key = b.getAttribute("data-lt-sort");
      ltSort = { key: key, dir: ltSort.key === key ? -ltSort.dir : 1 };
      rerender();
    });
  });
  scope.querySelectorAll("[data-lt-aram]").forEach(function (b) {
    b.addEventListener("click", function () { switchTab("aram"); });
  });
  bindGuideButtons(scope);
}

/* 홈 챔피언 티어표 (포지션 필터) */
var homeTierPos = "ALL";
function renderHomeRanking() {
  var el = $("home-ranking");
  if (!champListCache) el.innerHTML = '<p class="sub" style="text-align:center;padding:24px 0">챔피언 통계를 불러오는 중…</p>';
  loadChampionList(false).then(function (cache) {
    renderDashboard(cache);
    el.innerHTML = '<section class="panel lt-panel"><div class="lt-top"><h2 class="sec">라인별 챔피언 티어</h2>' +
      '<p class="lt-caption">' + esc(statsCaption(cache.asOf)) + "</p></div>" + ltTabs(homeTierPos) + ltHead() +
      ltRows(ltEntries(cache.rows, homeTierPos), 10) +
      '<button type="button" id="home-ranking-more" class="ranking-more">티어표 전체 보기</button></section>';
    ltBind(el, function (pos) { homeTierPos = pos; }, renderHomeRanking);
    $("home-ranking-more").addEventListener("click", function () { tierPosition = homeTierPos; switchTab("tier"); });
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
      setHash("pro/" + proView.position + "/" + encodeURIComponent(proView.name), true);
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
  el.innerHTML =
    '<section><h1 class="page accent">챔피언 공략</h1>' +
    '<p class="sub" id="guide-caption">챔피언 통계를 불러오는 중…</p>' +
    '<button type="button" class="pro-entry" id="guide-pro-entry"><span><b>프로 빌드</b>' +
    '<span class="pro-entry-sub">LCK 프로 선수 최근 솔로랭크 아이템·룬 보기</span></span>' +
    '<span aria-hidden="true">→</span></button>' +
    '<div class="toolbar"><span class="grow"><label class="sr-only" for="champion-search">챔피언 이름 검색</label>' +
    '<input class="field" id="champion-search" placeholder="챔피언 검색" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="' + esc(guideSearch) + '"></span>' +
    '<button type="button" class="btn-ghost" id="guide-refresh">통계 갱신</button></div></section>' +
    '<section class="panel lt-panel block"><div class="lt-bar">' + ltTabs(guidePosition) +
    '<label class="lt-select"><span class="sr-only">티어 구간</span><select class="field" id="guide-tier">' +
    Object.keys(CHAMP_TIER_LABEL).map(function (t) {
      return '<option value="' + t + '"' + (champTier === t ? " selected" : "") + ">" + CHAMP_TIER_LABEL[t] + "</option>";
    }).join("") + "</select></label></div>" +
    '<div id="guide-rows"></div></section>';
  ltBind(el, function (pos) { guidePosition = pos; }, renderGuideList);
  $("guide-pro-entry").addEventListener("click", function () {
    openProBuild(guidePosition !== "ALL" ? guidePosition : "MID");
  });
  $("guide-tier").addEventListener("change", function (e) {
    champTier = e.target.value;
    champListCache = null;
    renderGuideList();
    renderHomeRanking();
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
  var useOverall = !!q || guidePosition === "ALL";
  var entries = champListCache.rows.map(function (row) {
    if (q && matchScore[row.id] == null) return null;
    var main = mainPositionOf(row);
    var st = useOverall ? row : row.positions.filter(function (p) { return p.name === guidePosition; })[0];
    if (!st || (!useOverall && st.play < 100)) return null;
    return { row: row, st: st, pos: useOverall ? (main ? main.name : "MID") : guidePosition };
  }).filter(Boolean);
  if (!entries.length) {
    area.innerHTML = '<p class="sub" style="text-align:center;padding:28px 12px">' +
      (q ? '"' + esc(q) + '" 챔피언이 없어요. 이름을 확인해 주세요.' : "조건에 맞는 챔피언이 없어요.") + "</p>";
    return;
  }
  function rankOf(e) { return e.st.rank == null ? 999 : e.st.rank; }
  entries.sort(function (a, b) {
    if (q) return matchScore[a.row.id] - matchScore[b.row.id] || rankOf(a) - rankOf(b);
    if (ltSort.key === "rank") return (rankOf(a) - rankOf(b)) * ltSort.dir;
    return (b.st[ltSort.key] - a.st[ltSort.key]) * ltSort.dir || rankOf(a) - rankOf(b);
  });
  /* 검색 중에는 이름이 가까운 순서를 지켜요 */
  area.innerHTML = ltHead() + (q ? entries.map(function (e) { return ltRow(e, false); }).join("") : ltRows(entries));
  ltBind(area, function () {}, renderGuideRows);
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
        return '<span class="sk-key">' + key + "</span>" + order.map(function (sk, i) {
          var on = sk === key;
          return '<span class="sk-cell' + (on ? " on" : "") + (key === "R" ? " ult" : "") + '">' + (on ? i + 1 : "") + "</span>";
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
/* ---- 상세 공략 요약판: 왼쪽 룬, 오른쪽 스킬·코어·시작 세팅 ---- */
function coreStepsHtml(detail) {
  var combos = (detail.coreItems || []).filter(function (o) { return o.ids.length >= 3; });
  if (!combos.length) return "";
  var cols = [0, 1, 2].map(function (stage) {
    var byId = {};
    combos.forEach(function (o) {
      var id = o.ids[stage];
      if (!byId[id]) byId[id] = { id: id, play: 0, win: 0 };
      byId[id].play += o.play; byId[id].win += o.win;
    });
    var top = Object.keys(byId).map(function (k) { return byId[k]; })
      .sort(function (a, b) { return b.play - a.play; }).slice(0, 3);
    return '<div class="gb-step"><h3>' + (stage + 1) + "코어</h3>" + top.map(function (o) {
      return '<span class="gb-item" title="' + esc(itemName(o.id)) + " · " + o.play.toLocaleString() + '판">' + itemIcon(o.id, 36) +
        "<small>" + winRateOf(o.win, o.play) + "</small></span>";
    }).join('<i aria-hidden="true">OR</i>') + "</div>";
  }).join("");
  return '<div class="gb-steps" aria-label="코어 아이템과 승률">' + cols + "</div>";
}
function quickSetHtml(detail) {
  function box(label, icons, opt) {
    return '<div class="gb-box"><h3>' + label + '</h3><div class="gb-icons">' + icons + "</div>" +
      (opt ? "<small>픽률 " + pct(opt.pickRate) + " · 승률 " + winRateOf(opt.win, opt.play) + "</small>" : "") + "</div>";
  }
  function items(ids, arrow) {
    return ids.map(function (id) { return '<span title="' + esc(itemName(id)) + '">' + itemIcon(id, 32) + "</span>"; })
      .join(arrow ? '<i aria-hidden="true">›</i>' : "");
  }
  var html = "", sp = detail.spells[0], start = detail.starterItems[0], boot = detail.boots[0], core = detail.coreItems[0];
  if (detail.skillMastery.length) html += box("스킬 마스터 순서", detail.skillMastery.map(function (k) { return '<b class="gb-key">' + esc(k) + "</b>"; }).join('<i aria-hidden="true">›</i>'), null);
  if (sp) html += box("추천 스펠", sp.ids.map(function (id) { return '<span title="' + esc(spellName(id)) + '">' + spellIcon(id, 32) + "</span>"; }).join(""), sp);
  if (start) html += box("시작 아이템", items(start.ids), start);
  if (boot) html += box("신발", items(boot.ids), boot);
  if (core) html += box("코어템", items(core.ids.slice(0, 3), true), core);
  return html ? '<section class="panel gb-quick">' + html + "</section>" : "";
}
function moreBuildsHtml(detail) {
  var late = lateItemOptions(detail).slice(0, 8);
  var rows = buildRowHtml("핵심 아이템 다른 조합", detail.coreItems.slice(1, 5)) +
    buildRowHtml("후반 아이템", late) +
    buildRowHtml("시작 아이템 다른 선택", detail.starterItems.slice(1)) +
    buildRowHtml("신발 다른 선택", detail.boots.slice(1));
  if (detail.spells.length > 1) {
    rows += '<div><h3 class="sec small dim">소환사 주문 다른 선택</h3><ul class="build-list">' + detail.spells.slice(1).map(function (opt) {
      return '<li><span class="build-icons">' + opt.ids.map(function (id) { return spellIcon(id, 36); }).join("") +
        '</span><span class="build-names">' + esc(opt.ids.map(spellName).join(" + ")) +
        '</span><span class="small dim">픽률 ' + pct(opt.pickRate) + " · 승률 " + winRateOf(opt.win, opt.play) + "</span></li>";
    }).join("") + "</ul></div>";
  }
  return rows ? '<details class="panel pad block alt-builds"><summary>다른 빌드·후반 아이템 보기</summary><div style="display:grid;gap:16px;padding-top:8px">' + rows + "</div></details>" : "";
}
function guideTopHtml(detail, position, st, hardest) {
  function cell(label, value, cls) { return '<div class="gx-cell ' + (cls || "") + '"><h2>' + label + "</h2>" + value + "</div>"; }
  var lines = POSITION_ORDER.map(function (pos) {
    return detail.positions.filter(function (p) { return p.name === pos; })[0];
  }).filter(Boolean).sort(function (a, b) { return b.roleRate - a.roleRate; });
  var html = '<div class="gx-lines" role="group" aria-label="라인 선택">' + lines.map(function (p) {
    return '<button type="button" data-gpos="' + p.name + '" data-on="' + (p.name === position) + '" aria-pressed="' + (p.name === position) +
      '"><span>' + POSITION_LABEL[p.name] + "</span><b>" + pct(p.roleRate) + "</b></button>";
  }).join("") + "</div>";
  if (st) {
    var rank = st.rank == null ? "-" : st.rank + "위";
    html += '<div class="gx-nums">' + cell("승률", "<b>" + pct(st.winRate) + "</b>") + cell("픽률", "<b>" + pct(st.pickRate) + "</b>") +
      cell("밴률", "<b>" + pct(st.banRate) + "</b>") + cell("게임 수", "<b>" + st.play.toLocaleString() + "</b>") + "</div>" +
      cell("KDA", "<b class=\"gx-big\">" + st.kda.toFixed(2) + "</b>", "gx-kda") +
      cell("챔피언 순위", (st.rankPrevPatch ? "<span>지난 " + st.rankPrevPatch + "위</span>" : "") + "<b>→ " + rank + "</b>", "gx-rank");
  }
  if (hardest.length) {
    html += cell("상대하기 어려운 챔피언", '<div class="gx-hard">' + hardest.map(function (c) {
      return '<button type="button" data-counter="' + c.championId + '" title="' + esc(champName(c.championId)) + " · " + c.play + '판" aria-label="' +
        esc(champName(c.championId)) + ' 공략 보기">' + champIcon(c.championId, 32) + "<small>" + winRateOf(c.win, c.play) + "</small></button>";
    }).join("") + "</div>", "gx-counter");
  }
  return '<div class="gb-top">' + html + "</div>";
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
    '<section class="guide-head block' + (isAram ? " panel" : " gx-head") + '">' +
    '<div class="guide-head-main">' + '<span class="lt-icon gb-face">' + champIcon(sel.championId, isAram ? 56 : 80) + "</span>" +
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
    if (!isAram && posStat) {
      $(prefix + "-head-stat").innerHTML = '<div class="gx-tabs"><button type="button" aria-current="true">랭크 빌드</button>' +
        '<button type="button" data-gx-aram>증바람</button></div>';
      el.querySelector("[data-gx-aram]").addEventListener("click", function () { openAramGuide(sel.championId); });
      var face = el.querySelector(".gb-face");
      if (face && posStat.tier != null) {
        var t = Math.min(5, Math.max(0, posStat.tier));
        face.classList.add("t" + t);
        face.insertAdjacentHTML("beforeend", '<em title="' + ltTierName(t) + '">' + (t === 0 ? "OP" : t) + "</em>");
      }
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
      return '<svg viewBox="0 0 ' + W + " " + H + '" style="width:100%;height:auto;display:block" role="img" aria-label="승률 추이 그래프">' +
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
      '<span class="ad-visual"><img class="promo-logo" src="/assets/img/logo.png" alt="" width="573" height="243" loading="lazy" decoding="async" /><span class="ad-cta">팀짜기 열기 →</span></span></button>';
    var leftCol = runePanelHtml(detail) + spellPanelHtml(detail);
    var html = '<div class="guide-main block' + (leftCol ? "" : " solo") + '">' +
      (leftCol ? '<div class="guide-side">' + leftCol + "</div>" : "") +
      '<div class="guide-side">' + skillPanelHtml(detail) + itemPanelHtml(detail) + "</div></div>" +
      countersHtml + adHtml + buildStagesHtml(detail) + trendsHtml +
      (isAram ? '<div class="block">' + roleStatsHtml(detail) + "</div>" : "");
    if (!isAram) {
      var runes = runePanelHtml(detail);
      /* 룬·코어·스킬·시작 세팅을 카드 하나에 담아요 */
      html = '<section class="panel gb block' + (runes ? "" : " solo") + '">' + guideTopHtml(detail, sel.position, posStat, hardest) +
        (runes ? '<div class="gb-runes">' + runes + "</div>" : "") +
        '<div class="gb-core">' + coreStepsHtml(detail) + "</div>" +
        '<div class="gb-skill">' + skillPanelHtml(detail) + "</div>" +
        '<div class="gb-set">' + quickSetHtml(detail) + "</div></section>" +
        moreBuildsHtml(detail) + countersHtml + adHtml + trendsHtml;
    }
    $(prefix + "-body").innerHTML = html;
    /* 프로 빌드 칸은 공략 본문(룬·스킬·아이템) 바로 아래로 옮겨요 */
    if (!isAram) {
      var proBox = $("guide-pro-build");
      var mainEl = el.querySelector(".gb");
      if (proBox && mainEl && mainEl.parentNode) {
        mainEl.parentNode.insertBefore(proBox, mainEl.nextSibling);
      }
    }
    el.querySelectorAll("[data-gpos]").forEach(function (b) {
      b.addEventListener("click", function () { openGuide(sel.championId, b.getAttribute("data-gpos")); });
    });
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
    '<span class="aram-meta-stat' + (stack ? " stack" : "") + '"><span class="big">' + big + '</span><span class="dash-sub">' + sub + "</span></span></button>";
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
        '<span class="rank-num' + (row.rank != null && row.rank <= 3 ? " top" : "") + tierColorClass(row.tier) + '">' +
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
/* 최근 검색·즐겨찾기는 이 브라우저에만 저장해요 (저장이 막힌 환경에서도 검색은 그대로 동작) */
function loadSaved(key) {
  try {
    var list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list.filter(function (r) {
      return r && typeof r.gameName === "string" && typeof r.tagLine === "string" && typeof r.region === "string";
    }) : [];
  } catch (e) { return []; }
}
function storeSaved(key, list) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) { /* 저장 실패는 무시 */ }
}
var recentSearches = loadSaved("nj-recent");
var favorites = loadSaved("nj-fav");
function sameSummoner(a, b) {
  return a.region === b.region && a.gameName === b.gameName && a.tagLine === b.tagLine;
}
function savedEntry(p) {
  return { gameName: p.gameName, tagLine: p.tagLine, region: p.region,
    tier: p.solo ? p.solo.tier : null, division: p.solo ? p.solo.division : null };
}
function isFavorite(p) { return favorites.some(function (f) { return sameSummoner(f, p); }); }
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
/* 외부 전적 주소에는 닉네임이 들어 있어요. 링크는 그대로 열되 방문 측정의 외부 클릭 기록에는 안 잡히게 해요 */
["search-status", "search-result"].forEach(function (id) {
  ["click", "auxclick"].forEach(function (type) {
    $(id).addEventListener(type, function (e) {
      if (e.target.closest && e.target.closest('a[target="_blank"]')) e.stopPropagation();
    });
  });
});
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
  var W = 340, H = 150, padL = 8, padR = 8, padT = 18, padB = 26;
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
      (show ? 4 : 1.8) + '" fill="' + (TIER_COLOR[r.tier] || "#5D6B84") +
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
    '<path d="' + area + '" fill="rgba(83,131,232,.16)"/>' +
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
  var color = side === "BLUE" ? "#4C8DF6" : "var(--red)";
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
    ' · <span class="dim">이름을 누르면 그 소환사 전적으로 가요</span></p>' +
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
  } else if (!matchState.matches.length && matchState.done) {
    body = '<p class="sub" style="margin-top:16px">전적 제공처(딥롤)에 이 계정의 최근 경기가 없어요. 다른 전적 사이트에서는 보일 수 있으니 위의 전체 전적 버튼으로 확인해 주세요.</p>';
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
/* 모스트·포지션·LP는 PC에서 오른쪽 칸, 폰에서는 최근 경기 아래에 둬요 */
var WIDE_LAYOUT = window.matchMedia("(min-width: 1024px)");
function placeProfileExtra() {
  var box = $("profile-extra"), slot = $("profile-extra-slot");
  if (slot && !WIDE_LAYOUT.matches) slot.appendChild(box);
  else dockProfileExtra();
}
if (WIDE_LAYOUT.addEventListener) WIDE_LAYOUT.addEventListener("change", placeProfileExtra);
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
    (seasonChips ? '<div class="profile-seasons" aria-label="전시즌 티어">' + seasonChips + "</div>" : "") +
    (opts.note ? '<p class="refresh-note" id="refresh-note" role="status">' + opts.note + "</p>" : "") +
    '<div class="profile-actions">' +
    '<button type="button" class="btn-primary" id="add-to-team">내전 명단에 추가</button>' +
    '<button type="button" class="btn-ghost" id="profile-fav" aria-pressed="' + isFavorite(p) + '">' +
    (isFavorite(p) ? "★ 즐겨찾기됨" : "☆ 즐겨찾기") + "</button>" +
    '<button type="button" class="btn-ghost" id="profile-copy">전적 요약 복사</button>' +
    externalLinks(p).map(function (l) {
      return '<a class="btn-ghost" href="' + esc(l.url) + '" target="_blank" rel="noreferrer">' + esc(l.label) + "</a>";
    }).join("") + "</div></div>";

  html += '<div class="grid2">' + leagueCardHtml("솔로랭크", p.solo) + leagueCardHtml("자유랭크", p.flex) + "</div>";
  var extra = mostSectionHtml(p);

  if (p.positionRate) {
    var entries = Object.keys(posMap).map(function (k) {
      return { label: posMap[k], v: p.positionRate[k] };
    }).filter(function (e) { return e.v && e.v.games > 0; });
    if (entries.length) {
      extra += '<div class="panel pad"><h3 class="sec">포지션 분포 <span class="small dim" style="font-weight:500">솔로랭크</span></h3><div class="pos-bars">' +
        entries.map(function (e) {
          return '<div class="pos-bar"><p style="margin:0" class="bold">' + e.label +
            ' <span class="accent">' + (num(e.v.rate) || 0).toFixed(1) + '%</span></p>' +
            '<div class="track"><div style="width:' + Math.min(100, num(e.v.rate) || 0) + '%"></div></div>' +
            '<p class="small dim" style="margin:6px 0 0">' + e.v.games + "판 · 승률 " + (num(e.v.win_rate) || 0).toFixed(1) + "%</p></div>";
        }).join("") + "</div></div>";
    }
  }

  extra += lpChartHtml(p);
  html += '<div class="panel pad" id="match-section" style="scroll-margin-top:76px"></div>';
  html += '</section><div id="profile-extra-slot"></div>';
  dockProfileExtra();
  $("search-result").innerHTML = html;
  $("profile-extra").innerHTML = extra;
  placeProfileExtra();
  $("home-ranking").classList.add("hidden");
  $("home-dashboard").classList.add("hidden");
  $("add-to-team").addEventListener("click", function () { addProfileToTeam(p); });
  $("profile-fav").addEventListener("click", function () {
    var on = !isFavorite(p);
    favorites = favorites.filter(function (f) { return !sameSummoner(f, p); });
    if (on) favorites = [savedEntry(p)].concat(favorites).slice(0, 10);
    storeSaved("nj-fav", favorites);
    this.setAttribute("aria-pressed", String(on));
    this.textContent = on ? "★ 즐겨찾기됨" : "☆ 즐겨찾기";
    renderRecent();
  });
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
  var items = favorites.concat(recentSearches.filter(function (r) { return !isFavorite(r); }));
  wrap.classList.toggle("hidden", !items.length);
  $("recent-list").innerHTML = items.map(function (r, i) {
    return '<button type="button" class="chip" data-recent="' + i + '">' +
      (isFavorite(r) ? '<span class="fav-mark" role="img" aria-label="즐겨찾기">★</span> ' : "") + esc(r.gameName) +
      '<span class="dim">#' + esc(r.tagLine) + "</span>" +
      (r.tier ? '<b style="margin-left:7px;color:' + (TIER_COLOR[r.tier] || "var(--dim)") + '">' + esc(tierText(r.tier, r.division)) + "</b>" : "") +
      "</button>";
  }).join("") + (recentSearches.length ? '<button type="button" class="recent-clear" id="recent-clear">최근 기록 지우기</button>' : "");
  $("recent-list").querySelectorAll("[data-recent]").forEach(function (b) {
    b.addEventListener("click", function () {
      var r = items[Number(b.getAttribute("data-recent"))];
      $("summoner-name").value = r.gameName;
      $("summoner-tag").value = r.tagLine;
      $("region").value = r.region;
      runSearch(r.gameName, r.tagLine, r.region);
    });
  });
  var clear = $("recent-clear");
  if (clear) clear.addEventListener("click", function () {
    recentSearches = [];
    storeSaved("nj-recent", recentSearches);
    renderRecent();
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
  clearSearchResult();
  searching = true;
  var seq = searchSeq;
  hideAutocomplete();
  var btn = $("search-btn");
  btn.disabled = true;
  $("search-status").innerHTML =
    '<div class="panel pad" role="status" style="text-align:center;max-width:680px;margin:0 auto">' +
    '<p class="bold" style="margin:0"><span class="pulse accent">●</span> ' + esc(name) + " 소환사 목록 찾는 중…</p>" +
    '<p class="sub small">같은 이름이 몇 명인지 확인하고 있어</p></div>';
  fetchCandidates(name, region).then(function (list) {
    if (seq !== searchSeq) return;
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
        if (seq !== searchSeq) return;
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
    if (seq !== searchSeq) return;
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
  clearSearchResult();
  searching = true;
  var seq = searchSeq;
  hideAutocomplete();
  var btn = $("search-btn");
  btn.disabled = true;
  $("search-status").innerHTML =
    '<div class="panel pad" role="status" style="text-align:center;max-width:680px;margin:0 auto">' +
    '<p class="bold" style="margin:0"><span class="pulse accent">●</span> ' + esc(name) + "#" + esc(tag) + " 전적 찾는 중…</p>" +
    '<p class="sub small">몇 초 걸릴 수 있어요</p></div>';
  searchSummoner(name, tag, region).then(function (p) {
    if (seq !== searchSeq) return;
    searching = false; btn.disabled = false;
    $("search-status").innerHTML = "";
    recentSearches = recentSearches.filter(function (r) { return !sameSummoner(r, p); });
    recentSearches.unshift(savedEntry(p));
    recentSearches = recentSearches.slice(0, 8);
    storeSaved("nj-recent", recentSearches);
    favorites = favorites.map(function (f) { return sameSummoner(f, p) ? savedEntry(p) : f; });
    storeSaved("nj-fav", favorites);
    renderRecent();
    watchToken++;
    renderProfile(p);
  }, function (e) {
    if (seq !== searchSeq) return;
    /* 닉네임은 맞는데 태그가 달라서 못 찾은 경우: 태그를 자동으로 찾아서 다시 검색 */
    if (e.status === 404 && !opts.tagTried) {
      $("search-status").innerHTML =
        '<div class="panel pad" role="status" style="text-align:center;max-width:680px;margin:0 auto">' +
        '<p class="bold" style="margin:0"><span class="pulse accent">●</span> ' + esc(name) + " 태그 찾는 중…</p>" +
        '<p class="sub small">#' + esc(tag) + "로는 없어서 다른 태그로 찾아볼게요</p></div>";
      fetchCandidates(name, region).then(function (list) {
        if (seq !== searchSeq) return;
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
              if (seq !== searchSeq) return;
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
        if (seq !== searchSeq) return;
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
  clearTimeout(acTimer); acSeq++; /* 늦게 도착한 응답이 목록을 다시 열지 않게 */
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
  /* 마스터 이상은 단계가 없는데 데이터에는 1로 들어와요. 0으로 맞춰야 사다리에서 찾을 수 있어요 */
  var baseDiv = !DIVISION_TIERS[baseTier] ? 0 : (tierId === "unranked" ? 4 : (division || 4));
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
/* 내전 명단과 뽑기·승패 기록은 이 브라우저에 저장해요 */
var TEAM_KEY = "nj-team", HISTORY_MAX = 50, teamStoreReady = false;
function saveTeamState() {
  if (!teamStoreReady) return;
  storeSaved(TEAM_KEY, { mode: teamMode, rosters: rosters, histories: drawHistories });
}
function restoreTeamState() {
  try {
    var saved = JSON.parse(localStorage.getItem(TEAM_KEY));
    var member = function (m) { return m && typeof m.name === "string" && typeof m.tier === "string"; };
    ["rift", "aram"].forEach(function (mode) {
      var list = saved.rosters[mode].filter(member);
      list.forEach(function (m) { m.id = nextId++; });
      rosters[mode] = list;
      drawHistories[mode] = saved.histories[mode].filter(function (d) {
        var r = d && d.result;
        return r && Array.isArray(r.blue) && Array.isArray(r.red) && r.blue.every(member) && r.red.every(member) &&
          typeof r.blueScore === "number" && typeof r.redScore === "number";
      }).slice(0, HISTORY_MAX);
    });
    teamMode = saved.mode === "aram" ? "aram" : "rift";
  } catch (e) { /* 저장된 게 없거나 읽을 수 없으면 빈 상태로 시작 */ }
}
/* 승패를 표시한 판으로 참가자별 전적을 계산해요 */
function playerRecords(history) {
  var map = {};
  history.forEach(function (d) {
    if (d.winner !== "blue" && d.winner !== "red") return;
    ["blue", "red"].forEach(function (side) {
      d.result[side].forEach(function (m) {
        var key = participantKey(m.name, m.tag);
        var row = map[key] || (map[key] = { name: m.name, tag: m.tag || "", win: 0, lose: 0 });
        if (d.winner === side) row.win++; else row.lose++;
      });
    });
  });
  return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
    return b.win / (b.win + b.lose) - a.win / (a.win + a.lose) || b.win - a.win || a.name.localeCompare(b.name, "ko");
  });
}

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
function shareUrl() { return SHARE_BASE_URL + "team/#" + teamHashString(); }
function syncShareBox() {
  var input = $("share-link"), copyBtn = $("share-copy"), nativeBtn = $("share-native");
  if (!input) return;
  var list = roster();
  var modeLabel = teamMode === "rift" ? "소환사의 협곡" : "증바람 나락";
  input.value = list.length ? shareUrl() : "";
  copyBtn.disabled = !list.length;
  nativeBtn.classList.toggle("hidden", !(list.length && navigator.share));
  $("share-desc").textContent = modeLabel + " 명단 " + list.length + "명. 링크를 보내면 같은 명단이 열려요.";
  $("share-msg").textContent = "";
}
function syncTeamHash() {
  if (!teamHashReady) return;
  if (currentTab === "team") setHash(teamHashString(), true);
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
  if (teamStoreReady) { renderDraw(); renderDrawHistory(); }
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
  saveTeamState();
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
    drawHistories[teamMode] = drawHistories[teamMode].slice(0, HISTORY_MAX);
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
      title + '<span class="small" style="color:var(--text)">밸런스 점수 ' + score.toLocaleString() + "</span></h3><ul>" +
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
    '<div class="result-head"><img class="result-logo" src="/assets/img/logo.png" alt="내전지지 로고" width="280" height="119" decoding="async" />' +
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
    var text = ["🔵 블루팀 (밸런스 점수 " + draw.blueScore + ")"]
      .concat(draw.blue.map(memberLine)).concat(["", "🔴 레드팀 (밸런스 점수 " + draw.redScore + ")"])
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
naejeonLogo.src = "/assets/img/logo.png";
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
  var FONT = "'Pretendard Variable', Pretendard, 'Malgun Gothic', sans-serif";
  var total = draw.blueScore + draw.redScore;
  var diffPct = total > 0 ? Math.abs(draw.blueScore - draw.redScore) / (total / 2) * 100 : 0;

  var bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0F1117"); bg.addColorStop(1, "#0F1117");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  /* 로고. 파일을 못 불러오면 글자로 대신해요 */
  if (logoOk) ctx.drawImage(naejeonLogo, 44, 66, 188, 80);
  else {
    ctx.fillStyle = "#EAECEF"; ctx.font = "italic 900 64px Arial, sans-serif";
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText("nj.gg", 44, 128);
  }

  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.font = "900 43px " + FONT;
  ctx.fillStyle = "#9AA3B8";
  ctx.fillText("내전지지", 262, 100);
  var titleW = ctx.measureText("내전지지").width;
  ctx.fillStyle = "#EAECEF";
  ctx.fillText(" 팀 편성 결과", 262 + titleW, 100);
  ctx.fillStyle = "#9AA3B8";
  var dateStr = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul",
    year: "numeric", month: "long", day: "numeric", weekday: "short",
    hour: "numeric", minute: "2-digit" });
  ctx.font = "500 24px " + FONT;
  ctx.fillStyle = "#9AA3B8";
  ctx.fillText((teamMode === "rift" ? "소환사의 협곡 5:5" : "증바람 나락 5:5") + " · " + dateStr, 262, 140);

  rrPath(ctx, 944, 54, 212, 54, 27);
  ctx.fillStyle = "#171A23"; ctx.fill();
  ctx.strokeStyle = "#2B3140"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = "800 24px " + FONT;
  ctx.fillStyle = "#9AA3B8"; ctx.textAlign = "center";
  ctx.fillText("전력 차 " + diffPct.toFixed(1) + "%", 1050, 90);

  function teamPanel(x, title, members, score, color) {
    rrPath(ctx, x, 196, 544, 368, 20);
    ctx.fillStyle = "#171A23"; ctx.fill();
    ctx.strokeStyle = "#2B3140"; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = "left";
    ctx.font = "900 32px " + FONT;
    ctx.fillStyle = color;
    ctx.fillText(title, x + 28, 250);
    ctx.textAlign = "right";
    ctx.font = "700 24px " + FONT;
    ctx.fillStyle = "#EAECEF";
    ctx.fillText("밸런스 점수 " + score.toLocaleString(), x + 516, 250);
    ctx.strokeStyle = "#2B3140"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 28, 270); ctx.lineTo(x + 516, 270); ctx.stroke();
    members.forEach(function (m, i) {
      var cy = 306 + i * 54;
      rrPath(ctx, x + 28, cy - 20, 60, 38, 10);
      ctx.fillStyle = "#252A36"; ctx.fill();
      ctx.textAlign = "center";
      ctx.font = "900 21px " + FONT;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(m.assignedPos || String(i + 1), x + 58, cy + 7);
      ctx.textAlign = "left";
      ctx.font = "800 27px " + FONT;
      ctx.fillStyle = "#EAECEF";
      ctx.fillText(fitText(ctx, m.name + (m.tag ? "#" + m.tag : ""), 300), x + 106, cy);
      var tierLabel = tierText(m.tier, m.division);
      var kindLabel = m.posKind === "main" ? " · 본포지션"
        : m.posKind === "sub" ? " · 부포지션 (유효 " + tierText(m.effTier, m.effDivision) + ")"
        : m.posKind === "off" ? " · 타포지션 (유효 " + tierText(m.effTier, m.effDivision) + ")" : "";
      ctx.font = "700 19px " + FONT;
      ctx.fillStyle = TIER_COLOR[m.tier] || "#9AA3B8";
      ctx.fillText(tierLabel, x + 106, cy + 26);
      if (kindLabel) {
        var tw = ctx.measureText(tierLabel).width;
        ctx.font = "500 19px " + FONT;
        ctx.fillStyle = "#9AA3B8";
        ctx.fillText(fitText(ctx, kindLabel, 330 - tw), x + 106 + tw, cy + 26);
      }
      ctx.textAlign = "right";
      ctx.font = "700 20px " + FONT;
      ctx.fillStyle = "#9AA3B8";
      ctx.fillText(m.score.toLocaleString(), x + 516, cy);
    });
  }
  teamPanel(44, "블루팀", draw.blue, draw.blueScore, "#5383E8");
  teamPanel(612, "레드팀", draw.red, draw.redScore, "#E5484D");

  /* 전력 바와 마무리 문구 */
  rrPath(ctx, 250, 596, 700, 14, 7);
  ctx.fillStyle = "#E5484D"; ctx.fill();
  ctx.save();
  rrPath(ctx, 250, 596, 700, 14, 7); ctx.clip();
  ctx.fillStyle = "#5383E8";
  ctx.fillRect(250, 596, 700 * (total > 0 ? draw.blueScore / total : 0.5), 14);
  ctx.restore();
  ctx.textAlign = "center";
  ctx.font = "600 23px " + FONT;
  ctx.fillStyle = "#EAECEF";
  ctx.fillText(diffPct < 2 ? "거의 완벽한 밸런스예요" : diffPct < 5 ? "꽤 팽팽한 매치업이에요" : "포지션 사정상 조금 기울었어요", 600, 646);
  ctx.textAlign = "left";
  ctx.font = "500 20px " + FONT;
  ctx.fillStyle = "#9AA3B8";
  ctx.fillText("naejeongg.com", 44, 646);
  ctx.textAlign = "right";
  ctx.font = "900 22px " + FONT;
  ctx.fillStyle = "#9AA3B8";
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
  saveTeamState();
  if (!list.length) { el.innerHTML = ""; return; }
  function names(members) { return esc(members.map(function (m) { return m.name; }).join(", ")); }
  function winButton(d, i, side, label) {
    return '<button type="button" class="btn-ghost btn-sm win-btn" data-win="' + i + ":" + side + '" aria-pressed="' +
      (d.winner === side) + '">' + label + "</button>";
  }
  var records = playerRecords(list);
  el.innerHTML = '<section class="panel pad"><h2 class="sec">뽑기 기록 <span class="small dim" style="font-weight:500">이 브라우저에 저장 · 최대 ' +
    HISTORY_MAX + '판</span></h2><p class="small dim" style="margin:4px 0 0">경기가 끝나면 이긴 팀을 눌러 주세요. 참가자별 내전 전적이 쌓여요.</p>' +
    '<ul class="build-list" style="margin-top:12px">' + list.map(function (d, i) {
      return '<li><span class="small dim">' + esc(d.at) + "</span>" +
        '<span style="flex:1;min-width:160px" class="small"><b style="color:var(--blue)">' + names(d.result.blue) +
        '</b> <span class="dim">vs</span> <b class="red">' + names(d.result.red) + "</b></span>" +
        '<span class="small dim">' + d.result.blueScore + " : " + d.result.redScore + "</span>" +
        winButton(d, i, "blue", "블루 승") + winButton(d, i, "red", "레드 승") +
        '<button type="button" class="btn-ghost btn-sm" data-history="' + i + '">보기</button></li>';
    }).join("") + "</ul>" +
    (records.length ? '<h3 class="sec" style="margin-top:18px">내전 전적</h3><table class="record-table"><thead><tr>' +
      '<th scope="col">참가자</th><th scope="col">승</th><th scope="col">패</th><th scope="col">승률</th></tr></thead><tbody>' +
      records.map(function (r) {
        return "<tr><td>" + esc(r.name) + (r.tag ? '<span class="dim">#' + esc(r.tag) + "</span>" : "") + "</td><td>" + r.win + "</td><td>" + r.lose + "</td><td>" +
          Math.round(r.win / (r.win + r.lose) * 100) + "%</td></tr>";
      }).join("") + "</tbody></table>" : "") +
    '<button type="button" class="recent-clear" id="history-clear" style="margin-top:10px">기록 전부 지우기</button></section>';
  el.querySelectorAll("[data-history]").forEach(function (b) {
    b.addEventListener("click", function () {
      latestDraw = list[Number(b.getAttribute("data-history"))].result;
      renderDraw();
      $("draw-result").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  el.querySelectorAll("[data-win]").forEach(function (b) {
    b.addEventListener("click", function () {
      var key = b.getAttribute("data-win"), parts = key.split(":"), d = list[Number(parts[0])];
      d.winner = d.winner === parts[1] ? undefined : parts[1];
      renderDrawHistory();
      el.querySelector('[data-win="' + key + '"]').focus();
    });
  });
  $("history-clear").addEventListener("click", function () {
    if (!window.confirm("뽑기 기록과 내전 전적을 모두 지울까요?")) return;
    drawHistories[teamMode] = [];
    renderDrawHistory();
  });
}

/* ---------------- 티어표 · 상대법 ---------------- */
var tierPosition = "TOP";
function renderTierBoard() {
  $("tier-pos-chips").innerHTML = "";
  var board = $("tier-board");
  if (!champListCache) board.innerHTML = '<p class="sub" style="text-align:center;padding:28px 0">티어표를 불러오는 중…</p>';
  loadChampionList(false).then(function (cache) {
    if (currentTab !== "tier") return;
    $("tier-caption").textContent = statsCaption(cache.asOf) + " · 챔피언을 누르시면 공략으로 이동해요";
    board.innerHTML = '<section class="panel lt-panel"><div class="lt-bar">' + ltTabs(tierPosition) +
      '<label class="lt-select"><span class="sr-only">티어 구간</span><select class="field" id="lt-tier">' +
      Object.keys(CHAMP_TIER_LABEL).map(function (t) {
        return '<option value="' + t + '"' + (champTier === t ? " selected" : "") + ">" + CHAMP_TIER_LABEL[t] + "</option>";
      }).join("") + "</select></label></div>" + ltHead() + ltRows(ltEntries(cache.rows, tierPosition)) + "</section>";
    ltBind(board, function (pos) { tierPosition = pos; }, renderTierBoard);
    $("lt-tier").addEventListener("change", function (e) {
      champTier = e.target.value;
      champListCache = null;
      renderTierBoard();
      renderHomeRanking();
    });
  }, function (e) {
    board.innerHTML = '<div class="panel pad" style="text-align:center"><p class="sub">티어표를 못 가져왔어요. (' +
      esc(e.message || "네트워크 오류") + ')</p><button type="button" class="btn-ghost" id="tier-retry" style="margin-top:12px">다시 불러오기</button></div>';
    $("tier-retry").addEventListener("click", function () { champTier = "emerald_plus"; champListCache = null; renderTierBoard(); });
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
  restoreTeamState();
  teamStoreReady = true;
  syncModeChips();
  renderTeam();
  renderDrawHistory();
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
  renderRecent();
  teamHashReady = true;   /* 여기서부터 명단 변경이 주소에 반영돼 */
  syncShareBox();
  route();
  window.addEventListener("popstate", route);
})();
/* 주소를 읽어 화면을 열어요. 첫 접속, 뒤로·앞으로 가기, 공유 링크가 모두 여기를 지나요.
   예: /tier/, /champions/#guide/103/MID, /mayhem/#aram/103, /#summoner/KR/닉네임/KR1, /team/#team/rift/명단 */
function route() {
  var hash = (location.hash || "").replace(/^#/, "");
  if (!hash) {
    var path = location.pathname.replace(/index\.html$/, "");
    hash = Object.keys(TAB_PATH).filter(function (t) { return t !== "search" && TAB_PATH[t] === path; })[0] || "";
  }
  var parts = hash.split("/");
  function text(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
  routing = true;
  try {
    if ((parts[0] === "aram" || parts[0] === "mayhem") && champEntry(parts[1])) {
      openAramGuide(Number(parts[1]));
    } else if (parts[0] === "guide" && champEntry(parts[1])) {
      openGuide(Number(parts[1]), POSITION_ORDER.indexOf(parts[2]) >= 0 ? parts[2] : "MID");
    } else if (parts[0] === "summoner" && parts[2]) {
      var region = DEFAULT_TAG[parts[1]] ? parts[1] : "KR";
      var name = text(parts[2]);
      var tag = parts[3] ? text(parts[3]) : (DEFAULT_TAG[region] || "KR1");
      $("region").value = region;
      $("summoner-name").value = name;
      $("summoner-tag").value = tag;
      if (currentTab !== "search") switchTab("search", true);
      updateTitle(hash);
      var same = lastProfile && $("search-result").innerHTML && lastProfile.region === region &&
        normName(lastProfile.gameName) === normName(name) && normName(lastProfile.tagLine) === normName(tag);
      if (!same) runSearch(name, tag, region);
    } else if (parts[0] === "team" && parts[2] && hash !== teamHashString()) {
      loadRosterFromHash(parts);   /* 명단이 담긴 공유 링크 */
      switchTab("team", true);
      updateTitle(hash);
    } else if (parts[0] === "pro") {
      openProBuild(parts[1], parts[2] ? text(parts[2]) : null);
    } else {
      var tab = tabOfHash(hash);
      if (tab === "guide" || tab === "aram") guideSelection = null;
      if (tab === "search") clearSearchResult();
      switchTab(tab, true);
      updateTitle(tab);
    }
  } finally { routing = false; }
}


/* 오프라인·앱 설치 지원 */
if ("serviceWorker" in navigator && window.isSecureContext) {
  navigator.serviceWorker.register("/sw.js").catch(function () { /* 등록 실패해도 사이트는 동작 */ });
}
