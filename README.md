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
| `.github/workflows/render.yml` | 23:00 KST에 오늘+내일, 00:07 KST에 한 번 더, 07:30 KST에 다시 그리고 인스타 게시. 수동 실행도 됨 |
| `functions/api/ig/post.js`, `lib/ig.js` | 렌더러 전용: 오늘 카드 JPEG + 카드 글로 만든 캡션을 인스타에 게시(피드, `IG_STORY=1`이면 스토리도). AI 라벨 붙임, 같은 날 두 번 안 올림, 토큰은 일주일마다 자동 갱신해 D1에 저장 |
| `lib/cards.js` | 기본 카드 100장(2026-11-27 ~ 2027-03-06, 공부력 연구 카드 + 풍자 카드), 공용 함수. 직접 만든 카드는 2027-03-07부터 줄을 선다 |
| `schema.sql` | D1 스키마 |

## Cloudflare

- Pages 프로젝트: 이 레포 연결, 빌드 명령 없음, 출력 디렉터리 `public` (`wrangler.toml`에 있음)
- D1 `todays-image-db` → 바인딩 `DB` (스키마 적용됨)
- R2 `todays-image-photos` → 바인딩 `PHOTOS`
- 환경 변수: `RENDER_TOKEN` (렌더러와 같은 값, 긴 무작위 문자열), `GH_DISPATCH_TOKEN` (선택: GitHub fine-grained 토큰, 이 레포 Actions 쓰기 권한 — 있으면 카드가 바뀔 때 바로 다시 그림), `ADMIN_USER_IDS` (쉼표로 구분한 관리자 사용자 id — 아무 카드나 내릴 수 있음. id는 로그인 후 `/api/auth/me`에서 확인)
- 커스텀 도메인: `today-image.officialgl.com`

패스키는 도메인에 묶인다: `today-image.officialgl.com`에서 만든 패스키는 `*.pages.dev` 주소에선 안 되니 커스텀 도메인으로 쓰기.

## 인스타그램 자동 게시

1. 인스타 계정을 프로페셔널 계정(비즈니스 또는 크리에이터, 스토리까지 하려면 비즈니스)으로 전환
2. developers.facebook.com → 앱 만들기 → Instagram 제품 추가 → "Instagram 로그인으로 API 설정" → 계정 연결 후 **액세스 토큰 생성** (권한: `instagram_business_basic`, `instagram_business_content_publish`)
3. Cloudflare Pages 환경 변수: `IG_TOKEN`(위 토큰), 선택 `IG_STORY=1` → 다시 배포
4. GitHub Actions → 「오늘 카드 PNG」 → Run workflow에서 "그린 뒤 인스타에 올리기" 체크로 시험 게시

## GitHub

- Secret `RENDER_TOKEN`: Cloudflare 쪽과 같은 값
- (선택) Variable `SITE_URL`: 기본값 `https://today-image.officialgl.com`

## 로컬 실행

```sh
npx wrangler d1 execute todays-image-db --local --file schema.sql
npx wrangler pages dev
```

Idea by GodLights™
