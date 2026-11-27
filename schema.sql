-- 직접 만든 카드: day = KST 날짜의 일수(Date.UTC/86400000), 하루에 딱 한 장
CREATE TABLE IF NOT EXISTS cards (
  day INTEGER PRIMARY KEY,
  data TEXT NOT NULL,          -- {"card": {...}, "bg": "club|king|game|photo"}
  photo TEXT,                  -- R2 키 (bg = photo일 때)
  token_hash TEXT NOT NULL,    -- 지우기 토큰의 SHA-256
  ip_hash TEXT,
  created_at INTEGER NOT NULL
);
-- 하루 등록 수 제한
CREATE TABLE IF NOT EXISTS rate (
  ip_hash TEXT NOT NULL,
  day INTEGER NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_hash, day)
);
