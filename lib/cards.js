// 기본 카드 8장 — 서버에만 있다 (클라이언트는 오늘 카드 한 장만 받는다)
export const CARDS = [
  {series:"풍자", tag:"예비 고3 · 양심력", dsub:"2028 수능까지 · 안경 검사 포함", badge:"AI",
   h:["머리로 백 번 풀지 마라.","찍어 보내야 풀린다."], chip:"AI 안경", chipDesc:"기억과 학습을 대신해 준다는 50g짜리 안경",
   body:"2026년, 한 고교 교사가 수행평가 답안 240여 장을 AI 판별기에 넣었다. 170여 장에서 AI가 나왔다. 같은 해 세무사 시험에선 초소형 카메라가 문제를 찍어 AI에게 보냈고, 수석 합격자는 부정행위를 시인했다. 그해 수석은, 사실상 사람이 아니었다.",
   punch:"AI가 푼 시험에서, 당신은 거치대였다.",
   tryTitle:"온디바이스 AI(=뇌) 사용법", items:["안경을 벗는다. 도수 없는 안경이면 특히","문제를 찍지 말고 읽는다. 와이파이 없이도 작동한다","막히면 다시 생각한다. 구독료 0원, 응답은 좀 느림"],
   source:"뉴시스 2026.11.18 · 중앙일보 2026.11.15 보도"},
  {series:"풍자", tag:"예비 고3 · 양심력", dsub:"2028 수능까지 · 필통 검사 포함", badge:"4건",
   h:["책상엔 연필 한 자루만,","얼굴엔 AI 하나쯤은?"], chip:"스마트 안경 감독 매뉴얼", chipDesc:"의심돼도 시험이 끝날 때까지 기다리라는 지침",
   body:"교육부가 전국 중·고교 5,679곳의 내신 부정행위를 전수조사하자 AI 안경 4건이 나왔다. 단서는 안경테를 만지작거리는 손, 렌즈에 비친 초록 불빛, 그리고 친구의 제보. 의심이 가도 멀쩡한 안경이면 민원이 들어올까 봐, 매뉴얼대로 시험이 끝난 뒤에야 안경을 걷었다.",
   punch:"연필만 들고 오라더니, 안경은 쓰고 와도 됐다.",
   tryTitle:"연필 한 자루 생존법", items:["안 쓰던 안경은 시험 날 집에 두고 온다","의심받기 싫으면 안경테를 만지작거리지 않는다","연필 한 자루로 푼 점수만 내 점수로 친다"],
   source:"교육부 내신 부정행위 전수조사 · 파이낸셜뉴스 2026.11.09 보도"},
  {series:"공부력", tag:"예비 고3 · 공부력", dsub:"2028 수능까지", badge:"61%",
   h:["눈으로 백 번 보지 마라.","꺼내 봐야 외워진다."], chip:"헨리 뢰디거", chipDesc:"기억과 학습을 연구한 미국 심리학자",
   body:"2006년, 그는 학생들을 두 그룹으로 나눴다. 한쪽은 같은 글을 네 번 읽었고, 다른 쪽은 한 번 읽은 뒤 세 번 떠올려 적었다. 5분 뒤엔 읽은 쪽이 앞섰지만, 일주일 뒤엔 떠올린 쪽이 61%, 읽기만 한 쪽은 40%를 기억했다.",
   punch:"다시 읽는 건 공부한 기분, 꺼내는 건 진짜 공부.",
   tryTitle:"덮고 꺼내는 암기법", items:["외울 내용을 5분 보고 책을 덮는다","기억나는 걸 전부 입으로 말하거나 적어 본다","빈 곳만 다시 보고, 또 덮고 꺼낸다"],
   source:"Roediger & Karpicke (2006), Psychological Science"},
  {series:"풍자", tag:"예비 고3 · 양심력", dsub:"2028 수능까지", badge:"AI",
   h:["생각하지 마라.","제시문을 반복해라."], chip:"AI 채점기", chipDesc:"서·논술형 채점에 도입이 검토되는 AI",
   body:"교육당국은 서·논술형 평가에 AI 채점을 넓히는 방안을 검토 중이다. 그런데 평가원의 검증 연구에선 제시문 어휘를 되풀이한 답안에 AI가 높은 점수를 주는 문제가 지적됐다. 학생은 AI로 쓰고, AI는 그걸 채점한다.",
   punch:"AI가 쓰고 AI가 채점하면, 학생은 구경꾼.",
   tryTitle:"사람이 읽어도 통하는 답안", items:["제시문을 베끼지 말고 내 말로 바꾼다","같은 단어가 세 번 나오면 하나는 지운다","채점자가 사람이라고 가정하고 쓴다"],
   source:"중앙일보 2026.08 보도"},
  {series:"공부력", tag:"예비 고3 · 공부력", dsub:"2028 수능까지", badge:"1885",
   h:["한 번에 몰아 보지 마라.","나눠 봐야 남는다."], chip:"헤르만 에빙하우스", chipDesc:"망각을 처음 숫자로 잰 독일 심리학자",
   body:"1885년, 그는 무의미한 철자 목록을 외운 뒤 시간이 지날수록 얼마나 잊는지 직접 쟀다. 하루만 지나도 다시 외우는 데 드는 노력이 대부분 처음으로 돌아갔다. 대신 간격을 두고 복습할수록 망각 곡선은 점점 완만해졌다.",
   punch:"몰아 본 건 시험 날까지, 나눠 본 건 수능 날까지.",
   tryTitle:"간격 복습법", items:["오늘 배운 걸 자기 전에 한 번 떠올린다","다음 날, 사흘 뒤, 일주일 뒤에 다시 꺼낸다","까먹은 것만 표시해 다음 간격을 줄인다"],
   source:"Ebbinghaus (1885), Über das Gedächtnis"},
  {series:"풍자", tag:"예비 고3 · 양심력", dsub:"2028 수능까지 · 혼자 보는 시험", badge:"190",
   h:["혼자 쓰면 커닝,","다 같이 쓰면 문화?"], chip:"집단 AI 커닝", chipDesc:"대학 강의실에서 유행한 신종 조별과제",
   body:"2025년 말, 연세대의 600명 대형 강의에서 190여 명이 AI 커닝 의혹을 받았다. 서울대에서도 집단 부정 정황이 잇따랐고, 한 강좌는 시험 결과를 전면 무효 처리했다. 학생들 사이에선 '안 쓴 사람만 바보'라는 말까지 돌았다.",
   punch:"다 같이 쓰면, 다 같이 무효.",
   tryTitle:"혼자 푸는 용기", items:["시험 시작 전에 AI 창을 전부 닫는다","옆 화면 대신 내 답안지만 본다","모르는 건 모른다고 쓴다"],
   source:"연합뉴스 · 매일경제 등 2025 보도"},
  {series:"공부력", tag:"예비 고3 · 공부력", dsub:"2028 수능까지", badge:"63%",
   h:["한 유형만 몰아 풀지 마라.","섞어 풀어야 실전이다."], chip:"더그 로러", chipDesc:"수학 문제 푸는 순서를 연구한 미국 심리학자",
   body:"2007년, 그는 대학생들에게 입체 부피 문제를 풀게 했다. 한쪽은 같은 유형끼리 몰아서, 다른 쪽은 유형을 섞어서 연습했다. 연습 땐 몰아 푼 쪽이 더 잘 풀었지만, 일주일 뒤 시험에선 섞어 푼 쪽이 63%, 몰아 푼 쪽은 20%를 맞혔다.",
   punch:"몰아 풀면 푸는 법을, 섞어 풀면 고르는 법을 배운다.",
   tryTitle:"섞어 푸는 문제집 사용법", items:["세 단원 문제를 섞어서 한 세트로 푼다","풀기 전에 무슨 유형인지부터 적는다","틀린 문제는 유형 판단부터 다시 본다"],
   source:"Rohrer & Taylor (2007), Instructional Science"},
  {series:"공부력", tag:"예비 고3 · 공부력", dsub:"2028 수능까지", badge:"2/10",
   h:["형광펜을 내려놔라.","그건 공부한 흔적일 뿐이다."], chip:"존 던로스키", chipDesc:"학습법 10가지를 채점한 미국 심리학자",
   body:"2013년, 그의 연구팀은 학생들이 흔히 쓰는 학습법 10가지를 수백 편의 연구로 평가했다. 효과 '높음'을 받은 건 연습 시험과 분산 학습 둘뿐이었다. 형광펜 긋기와 다시 읽기는 '낮음'을 받았다.",
   punch:"색칠한 페이지는 예쁘고, 꺼낸 기억은 남는다.",
   tryTitle:"형광펜 대신 할 것", items:["색칠하는 대신 페이지 끝에 질문을 적는다","다음 날 그 질문에 책 없이 답한다","막힌 질문만 다시 펼쳐 본다"],
   source:"Dunlosky et al. (2013), Psychological Science in the Public Interest"}
];

export const DAY = 864e5, KST = 9 * 3600e3;
export const ANCHOR = Date.UTC(2026, 10, 27) / DAY;      // 2026-11-27 = 기본 카드 0번
export const FIRST_FREE = ANCHOR + CARDS.length;          // 직접 만든 카드는 이날부터
export const BGK = ["club", "king", "game"];
export const todayDn = () => Math.floor((Date.now() + KST) / DAY);
export const mod = (a, n) => ((a % n) + n) % n;

export const LIM = {series:6,lab:10,tag:16,dsub:20,badge:5,h0:24,h1:20,chip:16,chipDesc:40,body:220,punch:34,source:60,tryTitle:18,i0:30,i1:30,i2:30,cta:18,nick:12};
const str = (v, n) => (typeof v === "string" ? v.slice(0, n).trim() : "");

// 들어온 글을 길이 제한에 맞춰 자르고, 클라이언트가 그리는 모양으로 바꾼다
export function cleanCard(d) {
  const f = {};
  for (const k in LIM) f[k] = str(d[k], LIM[k]);
  return {
    series: f.series === "풍자" ? "풍자" : "공부력", lab: f.lab, tag: f.tag, dsub: f.dsub, badge: f.badge, h: [f.h0, f.h1],
    chip: f.chip, chipDesc: f.chipDesc, body: f.body, punch: f.punch, source: f.source, tryTitle: f.tryTitle,
    items: [f.i0, f.i1, f.i2], cta: f.cta, nick: f.nick,
  };
}

export const json = (o, status = 200, extra = {}) =>
  new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });

export async function sha256(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
