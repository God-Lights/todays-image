# 오늘의 한 장 클럽판 (todays-image)

하루에 딱 한 장 — 매일 0시(KST)에 바뀌는 수험 풍자 카드. **패스키**로 로그인하면 직접 만들어 올릴 수 있고, 올린 카드는 **선착순으로 맨 마지막 날 다음 날**에 들어간다. 남의 카드는 그날만, 내 카드는 지난 것·공개 전 것까지 볼 수 있다.

- 사이트: https://today-image.officialgl.com
- 오늘 카드 고정 링크: https://today-image.officialgl.com/today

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
| `lib/cards.js` | 기본 카드 100장(2026-11-27 ~ 2027-03-06, 공부력 연구 카드 + 풍자 카드), 공용 함수. 직접 만든 카드는 2027-03-07부터 줄을 선다 |
| `schema.sql` | D1 스키마 |

## Cloudflare

- Pages 프로젝트: 이 레포 연결, 빌드 명령 없음, 출력 디렉터리 `public` (`wrangler.toml`에 있음)
- D1 `todays-image-db` → 바인딩 `DB` (스키마 적용됨)
- R2 `todays-image-photos` → 바인딩 `PHOTOS`
- 환경 변수: `ADMIN_USER_IDS` (쉼표로 구분한 관리자 사용자 id — 아무 카드나 내릴 수 있음. id는 로그인 후 `/api/auth/me`에서 확인)
- 커스텀 도메인: `today-image.officialgl.com`

패스키는 도메인에 묶인다: `today-image.officialgl.com`에서 만든 패스키는 `*.pages.dev` 주소에선 안 되니 커스텀 도메인으로 쓰기.

## 로컬 실행

```sh
npx wrangler d1 execute todays-image-db --local --file schema.sql
npx wrangler pages dev
```

Idea by GodLights™
