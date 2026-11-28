# 오늘의 한 장 클럽판 (todays-image)

하루에 딱 한 장 — 매일 0시(KST)에 바뀌는 수험 풍자 카드. **패스키**로 로그인하면 직접 만들어 올릴 수 있고, 올린 카드는 **선착순으로 맨 마지막 날 다음 날**에 들어간다. 남의 카드는 그날만, 내 카드는 지난 것·공개 전 것까지 볼 수 있다.

- 사이트: https://today-image.officialgl.com
- 오늘 카드 고정 링크: https://today-image.officialgl.com/today
- 오늘 카드 이미지: https://today-image.officialgl.com/today.png (PNG) · https://today-image.officialgl.com/today.jpg (JPEG, 가벼움 · 인스타용)

## 구조

| 경로 | 역할 |
|---|---|
| `public/` | 정적 페이지 (캔버스로 카드 그리기, 직접 만들기, PNG 저장) |
| `functions/api/today.js` | `GET` 오늘 카드 한 장만. 날짜는 서버(KST)가 정한다 → 지난·내일 카드는 꺼낼 방법이 없음 |
| `functions/api/next.js` | `GET` 지금 등록하면 들어갈 날 (내용 없음) |
| `functions/api/auth/*` | 패스키 가입·로그인(WebAuthn, 외부 라이브러리 없이 WebCrypto로 서명 검증), `me`, `logout`. 세션은 HttpOnly 쿠키 30일 |
| `functions/api/cards.js` | `POST` 등록(로그인 필요). 한 SQL 문으로 `max(기본 카드 다음 날, 오늘, 마지막 날+1)`을 잡아 동시 등록에도 안 겹침. 한 사람당 하루 3장 |
| `functions/api/cards/[day].js` | `DELETE` 내 카드 또는 관리자(`ADMIN_USER_IDS`)만 |
| `functions/api/mine.js` | `GET` 내 카드 전부 (지난 것·공개 전 것 포함) |
| `functions/photo/[key].js` | R2 사진. 오늘 카드 사진, 또는 내 카드 사진만 |
| `lib/auth.js` | 패스키·세션 공용 함수 |
| `functions/today.png.js` / `today.jpg.js` | 고정 주소 → `/png/YYYY-MM-DD.png|jpg`로 302 (카톡·인스타가 날짜별로 캐시) |
| `functions/png/[file].js` | R2의 카드 이미지. 오늘 날짜만 내보냄, 아직 없으면 503 |
| `functions/api/card.js`, `functions/api/png/[day].js` | 렌더러 전용(`RENDER_TOKEN`): 아무 날 카드 조회, 오늘·내일 이미지 업로드 |
| `scripts/render/render.mjs` | Playwright로 사이트를 열어 사이트와 똑같은 캔버스로 그린 뒤 PNG·JPEG 업로드. 시계를 그날 아침 7시로 고정 |
| `.github/workflows/render.yml` | 23:00 KST에 오늘+내일, 00:07 KST에 한 번 더, 07:30 KST에 다시 그리고 카톡 보내기. 수동 실행도 됨 |
| `functions/api/kakao/*`, `lib/kakao.js` | 카톡 "나에게 보내기": 관리자가 `/api/kakao/login`으로 한 번 연결 → 매일 07:30 오늘 카드(이미지+버튼)를 나와의 채팅으로. refresh token 자동 갱신(D1 settings), 하루 한 번만(D1 sends) |
| `lib/cards.js` | 기본 카드 100장(2026-11-27 ~ 2027-03-06, 공부력 연구 카드 + 풍자 카드), 공용 함수. 직접 만든 카드는 2027-03-07부터 줄을 선다 |
| `schema.sql` | D1 스키마 |

## Cloudflare

- Pages 프로젝트: 이 레포 연결, 빌드 명령 없음, 출력 디렉터리 `public` (`wrangler.toml`에 있음)
- D1 `todays-image-db` → 바인딩 `DB` (스키마 적용됨)
- R2 `todays-image-photos` → 바인딩 `PHOTOS`
- 환경 변수: `RENDER_TOKEN` (렌더러와 같은 값, 긴 무작위 문자열), `GH_DISPATCH_TOKEN` (선택: GitHub fine-grained 토큰, 이 레포 Actions 쓰기 권한 — 있으면 카드가 바뀔 때 바로 다시 그림), `ADMIN_USER_IDS` (쉼표로 구분한 관리자 사용자 id — 아무 카드나 내릴 수 있음. id는 로그인 후 `/api/auth/me`에서 확인)
- 커스텀 도메인: `today-image.officialgl.com`

패스키는 도메인에 묶인다: `today-image.officialgl.com`에서 만든 패스키는 `*.pages.dev` 주소에선 안 되니 커스텀 도메인으로 쓰기.

## 카카오톡 자동 보내기 (나에게 보내기)

1. developers.kakao.com → 앱 만들기 → **REST API 키** 복사
2. 플랫폼 → Web 사이트 도메인에 `https://today-image.officialgl.com` 등록 (메시지 버튼 링크용)
3. 카카오 로그인 켜기 → Redirect URI에 `https://today-image.officialgl.com/api/kakao/callback` 등록
4. 동의항목 → **카카오톡 메시지 전송(talk_message)** 켜기
5. Cloudflare 환경 변수: `KAKAO_REST_KEY`(필수), `KAKAO_CLIENT_SECRET`(시크릿을 켰다면), `ADMIN_USER_IDS`(내 사용자 id) → 다시 배포
6. 사이트에 패스키로 로그인 → `https://today-image.officialgl.com/api/kakao/login` 열기 → 카카오 동의
7. GitHub Actions → Run workflow에서 "그린 뒤 카톡으로 보내기" 체크로 시험

## GitHub

- Secret `RENDER_TOKEN`: Cloudflare 쪽과 같은 값
- (선택) Variable `SITE_URL`: 기본값 `https://today-image.officialgl.com`

## 로컬 실행

```sh
npx wrangler d1 execute todays-image-db --local --file schema.sql
npx wrangler pages dev
```

Idea by GodLights™
