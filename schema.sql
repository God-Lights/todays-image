-- 사용자: 패스키(WebAuthn)만으로 로그인, 비밀번호 없음
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,            -- 무작위 16바이트 base64url (패스키의 user.id)
  nick TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS credentials (
  id TEXT PRIMARY KEY,            -- credential id (base64url)
  user_id TEXT NOT NULL REFERENCES users(id),
  public_key TEXT NOT NULL,       -- SPKI DER (base64url)
  alg INTEGER NOT NULL,           -- -7 ES256, -257 RS256, -8 EdDSA
  sign_count INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS credentials_user ON credentials(user_id);
CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  challenge TEXT NOT NULL,
  kind TEXT NOT NULL,             -- register | login
  user_id TEXT,
  nick TEXT,
  expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires INTEGER NOT NULL
);
-- 직접 만든 카드: day = KST 날짜의 일수(Date.UTC/86400000), 하루에 딱 한 장
CREATE TABLE IF NOT EXISTS cards (
  day INTEGER PRIMARY KEY,
  data TEXT NOT NULL,             -- {"card": {...}, "bg": "club|king|game|photo"}
  photo TEXT,                     -- R2 키 (bg = photo일 때)
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS cards_user ON cards(user_id);
-- 하루 등록 수 제한 (사용자 기준)
CREATE TABLE IF NOT EXISTS rate (
  user_id TEXT NOT NULL,
  day INTEGER NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
-- 인스타그램: 갱신된 토큰 등 설정값, 게시 기록(같은 날 두 번 안 올리게)
CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS ig_posts (day INTEGER NOT NULL, kind TEXT NOT NULL, media_id TEXT NOT NULL, posted_at INTEGER NOT NULL, PRIMARY KEY (day, kind));
