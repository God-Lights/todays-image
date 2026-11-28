import { FIRST_FREE, todayDn, cleanCard, json } from "../../lib/cards.js";
import { getUser } from "../../lib/auth.js";
import { invalidatePng } from "../../lib/today.js";

const PER_DAY = 3;            // 한 사람당 하루 등록 수
const MAX_PHOTO = 900_000;    // data URL 글자 수

export async function onRequestPost({ request, env, waitUntil }) {
  const user = await getUser(request, env);
  if (!user) return json({ error: "패스키로 로그인해야 올릴 수 있어요." }, 401);
  if (Number(request.headers.get("content-length") || 0) > 1_200_000) return json({ error: "사진이 너무 커요." }, 413);
  let d;
  try { d = await request.json(); } catch { return json({ error: "잘못된 요청이에요." }, 400); }
  if (!d || typeof d !== "object") return json({ error: "잘못된 요청이에요." }, 400);

  const card = cleanCard({ ...d, nick: user.nick });   // 만든 사람은 계정 닉네임으로
  if (!card.h[1] || !card.body) return json({ error: "헤드라인 둘째 줄과 본문은 꼭 채워 주세요." }, 400);
  const bg = ["club", "king", "game", "photo"].includes(d.bg) ? d.bg : "club";

  const today = todayDn();
  const used = await env.DB.prepare("SELECT n FROM rate WHERE user_id = ? AND day = ?").bind(user.id, today).first();
  if (used && used.n >= PER_DAY) return json({ error: "한 사람당 하루 3장까지만 올릴 수 있어요." }, 429);

  // 사진은 R2에
  let photoKey = null;
  if (bg === "photo") {
    const p = typeof d.photo === "string" ? d.photo : "";
    if (!p.startsWith("data:image/jpeg;base64,") || p.length > MAX_PHOTO) return json({ error: "사진을 다시 골라 주세요." }, 400);
    const bin = Uint8Array.from(atob(p.slice(23)), c => c.charCodeAt(0));
    if (bin[0] !== 0xff || bin[1] !== 0xd8) return json({ error: "JPEG 사진만 돼요." }, 400);
    photoKey = `${crypto.randomUUID()}.jpg`;
    await env.PHOTOS.put(photoKey, bin, { httpMetadata: { contentType: "image/jpeg" } });
  }

  // 선착순: '맨 마지막 날 + 1'(최소 오늘, 최소 기본 카드 다음 날)을 한 문장으로 잡는다 → 동시에 눌러도 겹치지 않음
  try {
    const row = await env.DB.prepare(
      `INSERT INTO cards (day, data, photo, user_id, created_at)
       SELECT MAX(?1, ?2, COALESCE((SELECT MAX(day) FROM cards), 0) + 1), ?3, ?4, ?5, ?6
       RETURNING day`
    ).bind(FIRST_FREE, today, JSON.stringify({ card, bg }), photoKey, user.id, Date.now()).first();
    await env.DB.prepare(
      "INSERT INTO rate (user_id, day, n) VALUES (?1, ?2, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1"
    ).bind(user.id, today).run();
    await invalidatePng(env, row.day, waitUntil);
    return json({ day: row.day });
  } catch (e) {
    if (photoKey) await env.PHOTOS.delete(photoKey);
    return json({ error: "지금은 등록할 수 없어요. 잠시 뒤 다시 해 주세요." }, 503);
  }
}
