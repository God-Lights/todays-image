import { json, todayDn } from "../../../lib/cards.js";
import { cardFor, isRenderer, rendererDenied, isoOf, JPG_KEY } from "../../../lib/today.js";
import { igToken, igUserId, igPublish, captionOf, alreadyPosted, markPosted } from "../../../lib/ig.js";

// 렌더러 전용: 오늘 카드를 인스타에 올린다 (피드, IG_STORY=1이면 스토리도). 같은 날 두 번 안 올림.
export async function onRequestPost({ request, env }) {
  if (!isRenderer(request, env)) return rendererDenied(env);
  const day = todayDn(), iso = isoOf(day);
  if (!(await env.PHOTOS.head(JPG_KEY(day)))) return json({ error: "오늘 카드 JPEG가 아직 없어요. 먼저 그려 주세요." }, 503);

  // 인스타 서버가 이미지를 가져갈 주소: 봇 차단이 없는 쪽 (요청이 들어온 주소 = 보통 *.pages.dev)
  const origin = (env.IG_IMAGE_ORIGIN || new URL(request.url).origin).replace(/\/$/, "");
  const imageUrl = `${origin}/png/${iso}.jpg`;
  const link = env.PUBLIC_SITE || "today-image.officialgl.com";
  const force = new URL(request.url).searchParams.get("force") === "1";

  const out = { day: iso, imageUrl, results: [] };
  try {
    const token = await igToken(env), userId = await igUserId(env, token);
    const c = await cardFor(env, day);
    const kinds = ["feed", ...(String(env.IG_STORY || "") === "1" ? ["story"] : [])];
    for (const kind of kinds) {
      if (!force && (await alreadyPosted(env, day, kind))) { out.results.push({ kind, skipped: "이미 올렸어요" }); continue; }
      const params = kind === "feed" ? { image_url: imageUrl, caption: captionOf(c.card, link) } : { image_url: imageUrl, media_type: "STORIES" };
      const id = await igPublish(env, token, userId, params);
      await markPosted(env, day, kind, id);
      out.results.push({ kind, mediaId: id });
    }
    return json(out);
  } catch (e) {
    return json({ ...out, error: e.message }, 502);
  }
}
