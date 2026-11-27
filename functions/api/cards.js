import { FIRST_FREE, todayDn, cleanCard, json, sha256 } from "../../lib/cards.js";

const PER_DAY = 3;            // 한 사람(IP)당 하루 등록 수
const MAX_PHOTO = 900_000;    // data URL 글자 수

export async function onRequestPost({ request, env }) {
  if (Number(request.headers.get("content-length") || 0) > 1_200_000) return json({ error: "사진이 너무 커요." }, 413);
  let d;
  try { d = await request.json(); } catch { return json({ error: "잘못된 요청이에요." }, 400); }
  if (!d || typeof d !== "object") return json({ error: "잘못된 요청이에요." }, 400);

  const card = cleanCard(d);
  if (!card.h[1] || !card.body) return json({ error: "헤드라인 둘째 줄과 본문은 꼭 채워 주세요." }, 400);
  let bg = ["club", "king", "game", "photo"].includes(d.bg) ? d.bg : "club";

  // 하루 3장 제한 (IP는 소금 친 해시로만 남긴다)
  const today = todayDn();
  const ip = request.headers.get("cf-connecting-ip") || "0";
  const ipHash = await sha256((env.IP_SALT || "todays-image") + ip);
  const used = await env.DB.prepare("SELECT n FROM rate WHERE ip_hash = ? AND day = ?").bind(ipHash, today).first();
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

  // 지우기 토큰: 원문은 올린 사람에게만, DB엔 해시만
  const token = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, "0")).join("");
  const tokenHash = await sha256(token);

  // 선착순: '맨 마지막 날 + 1'(최소 오늘, 최소 기본 카드 다음 날)을 한 문장으로 잡는다 → 동시에 눌러도 겹치지 않음
  try {
    const row = await env.DB.prepare(
      `INSERT INTO cards (day, data, photo, token_hash, ip_hash, created_at)
       SELECT MAX(?1, ?2, COALESCE((SELECT MAX(day) FROM cards), 0) + 1), ?3, ?4, ?5, ?6, ?7
       RETURNING day`
    ).bind(FIRST_FREE, today, JSON.stringify({ card, bg }), photoKey, tokenHash, ipHash, Date.now()).first();
    await env.DB.prepare(
      "INSERT INTO rate (ip_hash, day, n) VALUES (?1, ?2, 1) ON CONFLICT(ip_hash, day) DO UPDATE SET n = n + 1"
    ).bind(ipHash, today).run();
    return json({ day: row.day, token });
  } catch (e) {
    if (photoKey) await env.PHOTOS.delete(photoKey);
    return json({ error: "지금은 등록할 수 없어요. 잠시 뒤 다시 해 주세요." }, 503);
  }
}
