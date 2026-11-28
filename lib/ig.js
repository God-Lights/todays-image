// 인스타그램 자동 게시 — 공식 Instagram API (Instagram 로그인 방식, 페이스북 페이지 필요 없음)
// 필요한 환경 변수: IG_TOKEN(장기 토큰), 선택: IG_USER_ID, IG_STORY=1(스토리도), IG_API_VERSION
const GRAPH = env => `https://graph.instagram.com/${env.IG_API_VERSION || "v23.0"}`;
const DAY = 864e5;

async function getSetting(env, k) {
  const r = await env.DB.prepare("SELECT v, updated FROM settings WHERE k = ?").bind(k).first();
  return r || null;
}
async function setSetting(env, k, v) {
  await env.DB.prepare("INSERT INTO settings (k, v, updated) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET v = ?2, updated = ?3").bind(k, v, Date.now()).run();
}

// 장기 토큰은 60일짜리 → 일주일마다 새로 받아 D1에 저장 (환경 변수 값은 처음 한 번만 씀)
export async function igToken(env) {
  const saved = await getSetting(env, "ig_token");
  let token = saved ? saved.v : String(env.IG_TOKEN || "").trim();
  if (!token) throw new Error("IG_TOKEN이 없어요. Cloudflare 환경 변수에 넣고 다시 배포해 주세요.");
  const age = saved ? Date.now() - saved.updated : Infinity;
  if (age > 7 * DAY) {
    const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`);
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.access_token) { token = j.access_token; await setSetting(env, "ig_token", token); }
    else if (!saved) await setSetting(env, "ig_token", token);   // 막 만든 토큰은 24시간 전엔 갱신이 안 될 수 있다
  }
  return token;
}

async function api(env, token, method, path, params = {}) {
  const u = new URL(`${GRAPH(env)}/${path}`);
  const body = new URLSearchParams({ ...params, access_token: token });
  const r = method === "GET" ? await fetch(`${u}?${body}`) : await fetch(u, { method, body });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) { const e = new Error(j.error ? `${j.error.message} (code ${j.error.code})` : `HTTP ${r.status}`); e.ig = j.error; throw e; }
  return j;
}

export async function igUserId(env, token) {
  if (env.IG_USER_ID) return String(env.IG_USER_ID).trim();
  const me = await api(env, token, "GET", "me", { fields: "user_id,username" });
  return me.user_id || me.id;
}

// 컨테이너 만들기 → 준비될 때까지 기다리기 → 게시
export async function igPublish(env, token, userId, params) {
  let c;
  try { c = await api(env, token, "POST", `${userId}/media`, { ...params, is_ai_generated: "true" }); }
  catch (e) {
    // AI 라벨 항목을 아직 안 받는 API 버전이면 라벨 없이 다시
    if (!/is_ai_generated/i.test(e.message)) throw e;
    c = await api(env, token, "POST", `${userId}/media`, params);
  }
  for (let i = 0; i < 15; i++) {
    const s = await api(env, token, "GET", c.id, { fields: "status_code" });
    if (s.status_code === "FINISHED") break;
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new Error(`컨테이너 ${s.status_code}`);
    await new Promise(r => setTimeout(r, 2000));
  }
  const p = await api(env, token, "POST", `${userId}/media_publish`, { creation_id: c.id });
  return p.id;
}

export function captionOf(card, link) {
  const items = (card.items || []).filter(Boolean).map((t, i) => `${i + 1}. ${t}`).join("\n");
  const lab = card.lab || (card.series === "풍자" ? "오늘의 양심법" : "오늘의 공부법");
  return [
    [card.h?.[0], card.h?.[1]].filter(Boolean).join("\n"),
    card.chip ? `${card.chip}${card.chipDesc ? " — " + card.chipDesc : ""}` : "",
    card.body || "",
    card.punch ? `“${card.punch}”` : "",
    card.tryTitle ? `✔ ${lab} · ${card.tryTitle}\n${items}` : items,
    [card.nick ? `만든 사람 ${card.nick}` : "", card.source ? `출처 · ${card.source}` : ""].filter(Boolean).join("\n"),
    `매일 0시 새 카드 → ${link}`,
    "#오늘의한장 #수능 #예비고3 #공부법 #공부자극",
  ].filter(Boolean).join("\n\n").slice(0, 2200);
}

export async function alreadyPosted(env, day, kind) {
  return !!(await env.DB.prepare("SELECT 1 FROM ig_posts WHERE day = ? AND kind = ?").bind(day, kind).first());
}
export async function markPosted(env, day, kind, mediaId) {
  await env.DB.prepare("INSERT OR REPLACE INTO ig_posts (day, kind, media_id, posted_at) VALUES (?, ?, ?, ?)").bind(day, kind, mediaId, Date.now()).run();
}
