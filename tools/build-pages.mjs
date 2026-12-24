// index.html을 바탕으로 탭별 페이지를 만들고, 안내·가이드 페이지와 sitemap.xml을 만들어요.
// index.html이나 이 파일을 고친 뒤에는 `node tools/build-pages.mjs`를 실행해 주세요.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE = 'https://naejeongg.com';
const TODAY = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const VERSION = index.match(/app\.css\?v=(\w+)/)[1];
const urls = ['/'];

function write(url, html) {
  const dir = path.join(ROOT, url);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  urls.push(url);
}
function swap(html, pattern, value) {
  if (!pattern.test(html)) throw new Error('index.html에서 찾지 못했어요: ' + pattern);
  return html.replace(pattern, () => value);
}

/* ---------- 1. 탭별 페이지 ---------- */
const TABS = [
  { tab: 'guide', url: '/champions/', image: 'og-home.png', title: '롤 챔피언 공략: 룬·아이템·스킬 순서 | 내전지지',
    desc: '롤 챔피언별 추천 룬, 핵심 아이템, 스킬 순서, 소환사 주문, 상대하기 쉬운·어려운 챔피언을 한 화면에서 확인하세요. 프로 선수의 최근 빌드도 볼 수 있어요.' },
  { tab: 'tier', url: '/tier/', image: 'og-home.png', title: '롤 챔피언 티어표: 탑·정글·미드·원딜·서폿 | 내전지지',
    desc: '롤 최신 패치 챔피언 티어표를 탑, 정글, 미드, 원딜, 서폿 포지션별로 확인하세요. 챔피언 상대법과 승률도 바로 검색할 수 있어요.' },
  { tab: 'aram', url: '/mayhem/', image: 'og-home.png', title: '증바람 증강 추천·증강 티어표 | 내전지지',
    desc: '증바람(아수라장) 증강 티어표와 챔피언별 추천 증강을 프리즘·골드·실버 등급으로 정리했어요. 챔피언 순위, 룬, 아이템도 함께 확인하세요.' },
  { tab: 'multi', url: '/multi/', image: 'og-home.png', title: '롤 멀티서치: 10명 전적 한 번에 검색 | 내전지지',
    desc: '로비 참가 문구나 닉네임 목록을 붙여넣으면 최대 10명의 티어, 승률, 모스트 챔피언을 한 번에 보여 드려요.' },
  { tab: 'team', url: '/team/', image: 'og-team.png', title: '롤 내전 팀짜기: 5:5 자동 밸런스 | 내전지지',
    desc: '로그인 없이 닉네임만 넣으면 티어와 포지션을 전적에서 확인해 5:5 내전 팀을 나눠 드려요. 명단은 링크로, 결과는 이미지로 공유하세요.' },
];
for (const t of TABS) {
  let h = index;
  h = swap(h, /<title>[^<]*<\/title>/, `<title>${t.title}</title>`);
  h = swap(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${t.desc}" />`);
  h = swap(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${t.title}" />`);
  h = swap(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${t.desc}" />`);
  h = swap(h, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${SITE}${t.url}" />`);
  h = swap(h, /<meta property="og:image" [^>]*>/, `<meta property="og:image" content="${SITE}/assets/img/${t.image}" />`);
  h = swap(h, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${SITE}${t.url}" />`);
  h = swap(h, /<script type="application\/ld\+json">[\s\S]*?<\/script>\n/, '');
  h = swap(h, /<body data-tab="search">/, `<body data-tab="${t.tab}">`);
  h = swap(h, / aria-current="page"/, '');
  h = swap(h, new RegExp(`(href="${t.url}" data-goto="${t.tab}")>`), `href="${t.url}" data-goto="${t.tab}" aria-current="page">`);
  h = swap(h, /<section class="home-top" id="home-top"/, '<section class="home-top hidden" id="home-top"');
  h = swap(h, /<div id="tab-search">/, '<div id="tab-search" class="hidden">');
  h = swap(h, new RegExp(`<div id="tab-${t.tab}" class="hidden">`), `<div id="tab-${t.tab}">`);
  write(t.url, h);
}

/* ---------- 2. 안내·가이드 페이지 ---------- */
const NAV = [['/', '전적 검색'], ['/champions/', '챔피언 공략'], ['/tier/', '티어표'], ['/mayhem/', '증바람'], ['/multi/', '멀티서치'], ['/team/', '내전 팀짜기']];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function shell({ url, title, desc, body, image = 'og-home.png', robots = '' }) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="dark" />
<meta name="theme-color" content="#0E1A1C" />
<title>${esc(title)} | 내전지지</title>
<meta name="description" content="${esc(desc)}" />${robots}
<meta property="og:type" content="website" />
<meta property="og:site_name" content="내전지지" />
<meta property="og:locale" content="ko_KR" />
<meta property="og:title" content="${esc(title)} | 내전지지" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${SITE}${url}" />
<meta property="og:image" content="${SITE}/assets/img/${image}" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="canonical" href="${SITE}${url}" />
<link rel="icon" type="image/svg+xml" href="/assets/img/mark.svg" />
<link rel="icon" type="image/png" sizes="192x192" href="/assets/img/icon-192.png" />
<link rel="apple-touch-icon" href="/assets/img/icon-192.png" />
<link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" rel="stylesheet" />
<link rel="stylesheet" href="/assets/app.css?v=${VERSION}">
<script src="/assets/analytics.js?v=${VERSION}"></script>
<script src="/assets/feedback.js?v=${VERSION}" defer></script>
</head>
<body data-tab="page">
<header class="top">
  <div class="wrap top-inner">
    <a class="brand" href="/" aria-label="내전지지 홈"><span class="brand-logo"><img src="/assets/img/mark.svg" alt="" width="30" height="30" /></span><span class="brand-name">내전지지<small>NJ.GG</small></span></a>
    <nav class="tabs" aria-label="주요 메뉴">
${NAV.map(([href, label]) => `      <a href="${href}">${label}</a>`).join('\n')}
    </nav>
  </div>
</header>
<main class="wrap">
<article class="doc">
${body.trim()}
</article>
<footer>
  <nav class="doc-foot" aria-label="사이트 안내">
    <a href="/about/">사이트 소개</a><a href="/guide/">내전 가이드</a><a href="/advertise/">광고 문의</a><a href="/privacy/">개인정보처리방침</a><a href="/terms/">이용약관</a>
  </nav>
  <div class="riot-notice" lang="en">naejeongg.com (내전지지) isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</div>
</footer>
</main>
</body>
</html>
`;
}
const CTA = '<p class="doc-cta"><a class="btn-primary" href="/team/">내전 팀 짜기</a></p>';

const PAGES = [
  { url: '/about/', title: '사이트 소개', desc: '내전지지는 롤 전적 검색과 5:5 내전 팀짜기를 로그인 없이 쓸 수 있는 팬 사이트예요.', body: `
<h1>내전지지 소개</h1>
<p class="lead">롤 내전을 하려고 모인 10명이 팀 나누느라 시간을 쓰지 않도록 만든 팬 사이트예요.</p>
<h2>할 수 있는 것</h2>
<ul>
<li><a href="/team/">내전 팀짜기</a>: 닉네임을 넣으면 티어와 포지션을 전적에서 확인해 블루팀과 레드팀으로 나눠요.</li>
<li><a href="/">전적 검색</a>과 <a href="/multi/">멀티서치</a>: 한 명씩, 또는 10명을 한 번에 검색해요.</li>
<li><a href="/champions/">챔피언 공략</a>과 <a href="/tier/">티어표</a>: 룬, 아이템, 스킬 순서와 포지션별 순위를 봐요.</li>
<li><a href="/mayhem/">증바람</a>: 챔피언별 추천 증강과 증강 티어표를 봐요.</li>
</ul>
<h2>로그인이 없어요</h2>
<p>회원가입 없이 모든 기능을 쓸 수 있어요. 내전 명단과 승패 기록은 서버에 저장하지 않고, 사용 중인 브라우저와 공유 링크에만 담아요.</p>
<h2>운영 원칙</h2>
<p>전적과 통계는 공개 데이터를 바탕으로 보여 드리며, 실제 기록과 다를 수 있어요. 광고를 싣게 되면 광고라고 표시해요.</p>
<h2>문의</h2>
<p><a href="mailto:pjnes8@naver.com">pjnes8@naver.com</a>으로 보내 주세요.</p>` },

  { url: '/advertise/', title: '광고 문의', desc: '롤 전적 검색과 내전 팀짜기를 이용하는 게이머에게 보이는 배너 광고 안내예요.', body: `
<h1>광고 문의</h1>
<p class="lead">롤을 함께 할 사람을 모으고, 다음 판 챔피언을 고르는 순간에 보이는 광고 자리예요.</p>
<p class="doc-note">라이엇 게임즈의 제품 심사가 진행 중이라 외부 광고는 아직 싣지 않아요. 지금은 사전 문의를 받고 있고, 승인된 뒤에 게재를 시작해요.</p>
<h2>누가 보나요</h2>
<ul>
<li>친구, 디스코드 서버, 동호회에서 5:5 내전을 여는 사람과 참가자</li>
<li>내 전적과 상대 전적을 찾아보는 롤 이용자</li>
<li>룬, 아이템, 증바람 증강을 확인하는 이용자</li>
</ul>
<p>게이밍 기기, PC방, 게임·e스포츠 서비스, 배달 음식처럼 게임하는 시간과 가까운 상품에 어울려요.</p>
<h2>광고 자리</h2>
<div class="doc-table"><table>
<thead><tr><th>위치</th><th>형태</th><th>보이는 화면</th></tr></thead>
<tbody>
<tr><td>홈 상단</td><td>가로 배너</td><td>챔피언 티어표 바로 아래</td></tr>
<tr><td>홈 중간</td><td>가로 배너</td><td>오늘의 메타 아래</td></tr>
<tr><td>챔피언 공략</td><td>가로 배너</td><td>공략 목록과 상세</td></tr>
<tr><td>티어표 하단</td><td>가로 배너</td><td>포지션별 티어표 아래</td></tr>
<tr><td>멀티서치 하단</td><td>가로 배너</td><td>10명 검색 결과 아래</td></tr>
<tr><td>오른쪽 칸</td><td>300×250</td><td>PC 모든 화면, 폰에서는 본문 아래</td></tr>
</tbody></table></div>
<h2>방문 수치</h2>
<p>방문 측정을 막 시작해서 아직 드릴 수 있는 수치가 없어요. 수치가 쌓이면 방문자 수와 자리별 클릭 수를 실제 값으로 알려 드릴게요.</p>
<h2>싣지 않는 광고</h2>
<p>도박, 계정 거래, 대리 게임, 게임 핵과 불법 프로그램, 성인 광고는 받지 않아요.</p>
<h2>문의 방법</h2>
<p>아래 내용을 적어 <a href="mailto:pjnes8@naver.com?subject=%5B%EB%82%B4%EC%A0%84%EC%A7%80%EC%A7%80%5D%20%EA%B4%91%EA%B3%A0%20%EB%AC%B8%EC%9D%98">pjnes8@naver.com</a>으로 보내 주세요.</p>
<ul><li>회사 또는 브랜드 이름</li><li>광고할 상품과 연결할 주소</li><li>원하는 자리와 기간</li><li>예산 범위</li></ul>` },

  { url: '/privacy/', title: '개인정보처리방침', desc: '내전지지가 닉네임, 내전 명단, 방문 통계를 다루는 방법이에요.', body: `
<h1>개인정보처리방침</h1>
<p class="lead">내전지지는 회원가입 없이 이용할 수 있어요. 이름, 연락처 같은 개인정보를 직접 수집하지 않아요.</p>
<h2>전적 검색</h2>
<p>입력하신 소환사 닉네임은 전적을 불러오기 위해 공개 전적 데이터 서비스로 전송돼요. 내전 명단은 서버에 저장되지 않고 공유 링크 주소 안에만 담기므로, 링크를 받은 사람은 명단을 볼 수 있어요.</p>
<h2>의견 보내기</h2>
<p>의견 버튼으로 보낸 만족도와 의견은 운영자 메일로 전달되며 사이트를 고치는 데만 써요.</p>
<p>최근 검색한 소환사(최대 8명)와 즐겨찾기(최대 10명)는 사용 중인 브라우저에만 저장돼요. 최근 기록은 검색창 아래의 '최근 기록 지우기'로, 즐겨찾기는 프로필의 별 버튼으로 지울 수 있어요. 공용 PC에서는 사용 뒤 지워 주세요.</p>
<p>내전 명단, 뽑기 기록, 승패 기록도 사용 중인 브라우저에 저장돼요. 팀짜기 화면의 '명단 비우기'와 '기록 전부 지우기'로 지울 수 있어요. 또 연결이 끊겨도 화면이 열리도록 사이트 파일을 브라우저에 보관해요.</p>
<h2>쿠키와 방문 측정</h2>
<p>방문 통계를 위해 Google Analytics(GA4)를 사용해요. GA4는 쿠키를 이용해 방문 페이지, 체류 시간, 기기 종류 같은 통계를 수집해요. 페이지 주소와 제목을 보낼 때 검색한 닉네임과 내전 명단은 빼고 보내요. 브라우저 설정에서 쿠키를 차단하실 수 있어요. 광고가 게재될 경우 광고 사업자의 쿠키가 사용될 수 있으며, 그때 이 방침을 업데이트해요.</p>
<h2>문의</h2>
<p>개인정보 관련 문의는 <a href="mailto:pjnes8@naver.com">pjnes8@naver.com</a>으로 보내 주세요.</p>` },

  { url: '/terms/', title: '이용약관', desc: '내전지지 이용 전에 확인할 내용이에요.', body: `
<h1>이용약관</h1>
<p class="lead">내전지지는 리그 오브 레전드 5:5 내전을 위한 비공식 팬 사이트예요. 라이엇 게임즈(Riot Games)와 제휴하거나 후원받지 않았어요.</p>
<h2>통계와 전적</h2>
<p>표시되는 전적·승률·티어는 공개 데이터를 바탕으로 하며 실제 기록과 다를 수 있어요. 데이터 제공처의 정책에 따라 일부 기능이 중단될 수 있어요.</p>
<h2>이용자 책임</h2>
<p>공유 링크에 담긴 명단은 링크를 아는 누구나 볼 수 있어요. 다른 사람의 닉네임을 입력할 때는 본인의 동의를 확인해 주세요.</p>` },

  { url: '/guide/', title: '롤 내전 가이드', image: 'og-team.png', desc: '롤 내전 준비부터 규칙 정하기, 팀 밸런스 맞추기까지 순서대로 정리했어요.', body: `
<h1>롤 내전 가이드</h1>
<p class="lead">처음 내전을 여는 분도 따라 할 수 있게 준비, 규칙, 팀 나누기를 정리했어요.</p>
<ul class="doc-list">
<li><a href="/guide/naejeon-start/"><b>롤 내전 하는 법</b><span>인원 모으기부터 사용자 설정 방 만들기, 공지 문구까지</span></a></li>
<li><a href="/guide/naejeon-rules/"><b>내전 규칙 정하기</b><span>포지션, 밴픽, 피어리스, 지각과 중도 이탈 규칙</span></a></li>
<li><a href="/guide/naejeon-balance/"><b>5:5 팀 밸런스 맞추기</b><span>티어와 포지션을 어떻게 계산해 팀을 나누는지</span></a></li>
</ul>` },

  { url: '/guide/naejeon-start/', title: '롤 내전 하는 법: 인원 모으기부터 방 만들기까지', image: 'og-team.png', desc: '롤 5:5 내전을 여는 순서예요. 인원 모집, 팀 나누기, 사용자 설정 방 만들기와 바로 쓰는 공지 문구를 담았어요.', body: `
<h1>롤 내전 하는 법</h1>
<p class="lead">10명을 모으고, 팀을 나누고, 사용자 설정 방에서 만나면 돼요.</p>
<h2>1. 10명과 대기 인원을 모아요</h2>
<p>5:5 내전에는 10명이 필요해요. 갑자기 빠지는 사람이 생길 수 있으니 대기 인원을 한두 명 받아 두면 편해요. 모집할 때 <b>닉네임#태그</b>, 갈 수 있는 포지션, 참가할 수 있는 시간을 함께 받아 주세요.</p>
<h2>2. 공지를 올려요</h2>
<p>아래 문구를 복사해 디스코드나 단톡방에 맞게 고쳐 쓰세요.</p>
<pre>[롤 내전 모집]
일시: 토요일 밤 9시 (8시 50분까지 음성 채널 입장)
방식: 소환사의 협곡 5:5, 3판 2선승
모집: 10명 + 대기 2명
신청: 닉네임#태그 / 1지망 포지션 / 2지망 포지션
못 오게 되면 시작 1시간 전까지 알려 주세요.</pre>
<h2>3. 팀을 나눠요</h2>
<p><a href="/team/">내전 팀짜기</a>에 10명의 닉네임을 붙여넣으면 티어와 포지션을 확인해 두 팀으로 나눠요. 결과를 이미지로 저장해 공지방에 올리면 모두 같은 편성을 볼 수 있어요.</p>
<h2>4. 사용자 설정 방을 만들어요</h2>
<ol>
<li>롤 클라이언트에서 게임 플레이를 누르고 사용자 설정 게임을 만들어요.</li>
<li>맵은 소환사의 협곡, 팀 규모는 5명으로 맞춰요.</li>
<li>밴픽을 하려면 게임 유형에서 토너먼트 드래프트를 골라요.</li>
<li>모르는 사람이 들어오지 않게 비밀번호를 걸고, 방 이름과 비밀번호를 참가자에게만 알려요.</li>
<li>편성표대로 블루팀과 레드팀 자리에 앉았는지 확인하고 시작해요.</li>
</ol>
<h2>5. 다음 판을 준비해요</h2>
<p>한쪽이 크게 이겼다면 같은 명단으로 팀을 다시 뽑아 보세요. 명단 링크를 저장해 두면 다음 모임에서도 닉네임을 다시 적지 않아도 돼요.</p>
${CTA}
<p>규칙이 아직 없다면 <a href="/guide/naejeon-rules/">내전 규칙 정하기</a>를 먼저 읽어 보세요.</p>` },

  { url: '/guide/naejeon-rules/', title: '롤 내전 규칙 정하기: 밴픽·포지션·피어리스', image: 'og-team.png', desc: '내전 전에 정해 두면 다툼이 줄어드는 규칙이에요. 포지션 배정, 밴픽 방식, 피어리스, 지각과 중도 이탈까지 정리했어요.', body: `
<h1>롤 내전 규칙 정하기</h1>
<p class="lead">시작하기 전에 네 가지만 정해 두면 게임 중에 멈춰서 의논할 일이 크게 줄어요.</p>
<h2>1. 포지션은 어떻게 정하나요</h2>
<ul>
<li><b>지망 순서</b>: 1지망과 2지망을 받아 배정해요. 실력 차이가 적게 나서 처음 여는 내전에 알맞아요.</li>
<li><b>무작위</b>: 포지션까지 뽑기로 정해요. 가볍게 즐길 때 좋지만 한쪽으로 기울기 쉬워요.</li>
<li><b>팀장 지명</b>: 팀장 두 명이 번갈아 한 명씩 뽑아요. 서로 실력을 아는 모임에 어울려요.</li>
</ul>
<h2>2. 밴픽은 어떤 방식으로 하나요</h2>
<ul>
<li><b>토너먼트 드래프트</b>: 양 팀이 번갈아 금지하고 골라요. 대회처럼 하고 싶을 때 써요.</li>
<li><b>피어리스</b>: 앞 판에서 고른 챔피언을 다음 판에는 못 써요. 여러 판을 할 때 같은 챔피언만 나오는 일을 막아요. 우리 팀이 쓴 챔피언만 막을지, 양 팀이 쓴 챔피언을 모두 막을지 먼저 정하세요.</li>
</ul>
<p>피어리스는 참가자마다 다룰 수 있는 챔피언이 충분해야 재미있어요. 처음이라면 두 번째 판부터 적용하는 3판 2선승이 부담이 적어요.</p>
<h2>3. 진영은 누가 고르나요</h2>
<p>첫 판은 동전 던지기나 주사위로 정하고, 다음 판부터는 진 팀이 고르게 하면 공평해요.</p>
<h2>4. 늦거나 나가면 어떻게 하나요</h2>
<ul>
<li>몇 분까지 기다릴지 정하고, 넘으면 대기 인원이 들어가요.</li>
<li>게임 초반에 접속이 끊기면 다시 시작할지, 몇 분까지 인정할지 정해요.</li>
<li>항복 투표를 허용할지 미리 말해 둬요.</li>
</ul>
<h2>복사해서 쓰는 규칙</h2>
<pre>[내전 규칙]
1. 3판 2선승, 토너먼트 드래프트
2. 포지션은 1지망 우선, 겹치면 2지망
3. 두 번째 판부터 피어리스 (양 팀이 쓴 챔피언 모두 제외)
4. 첫 판 진영은 주사위, 다음 판은 진 팀이 선택
5. 10분 넘게 늦으면 대기 인원으로 교체
6. 3분 안에 접속이 끊기면 다시 시작
7. 남 탓과 욕설 금지</pre>
${CTA}` },

  { url: '/guide/naejeon-balance/', title: '5:5 내전 팀 밸런스 맞추는 법', image: 'og-team.png', desc: '내전 팀짜기가 티어와 본포지션·부포지션을 계산해 두 팀을 나누는 방법이에요.', body: `
<h1>5:5 내전 팀 밸런스, 어떻게 맞추나요?</h1>
<p class="lead">10명의 티어를 점수로 바꿔 두 팀의 차이가 작은 조합을 찾아요. 같은 라인에서 만나는 상대와의 티어 차이도 함께 봐요.</p>
<h2>본포지션을 먼저 배치해요</h2>
<p>최근 전적에서 가장 자주 간 라인을 본포지션, 그다음을 부포지션으로 정해요. 팀을 나눌 때는 본포지션에 서는 조합을 우선해요.</p>
<h2>다른 포지션은 낮춰서 계산해요</h2>
<p>부포지션에 서면 유효 티어를 2단계 낮춰요. 예를 들어 다이아몬드 2는 다이아몬드 4로 계산해요. 본포지션도 부포지션도 아닌 자리는 4단계를 낮추고, 되도록 배치하지 않아요.</p>
<h2>결과가 매번 조금씩 다른 이유</h2>
<p>차이가 비슷한 조합이 여러 개면 그중에서 무작위로 골라요. 다시 뽑으면 다른 조합을 볼 수 있어요.</p>
<h2>이 점수는 참고값이에요</h2>
<p>팀을 나누려고 쓰는 값이라 공식 랭크나 실력 순위를 뜻하지 않아요. 랭크를 하지 않는 참가자가 있다면 편성 결과를 보고 직접 한두 명을 바꿔 보세요.</p>
${CTA}` },
];
for (const p of PAGES) write(p.url, shell(p));

fs.writeFileSync(path.join(ROOT, '404.html'), shell({
  url: '/404.html', title: '페이지를 찾을 수 없어요', desc: '주소가 바뀌었거나 없는 페이지예요.',
  robots: '\n<meta name="robots" content="noindex" />',
  body: `<h1>페이지를 찾을 수 없어요</h1>
<p class="lead">주소가 바뀌었거나 없는 페이지예요.</p>
<p class="doc-cta"><a class="btn-primary" href="/">전적 검색으로 가기</a> <a class="btn-ghost" href="/team/">내전 팀 짜기</a></p>` }));

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log(`${urls.length}개 주소를 만들었어요.`);
