import { json, todayDn } from "../../../lib/cards.js";
import { cardFor, isRenderer, rendererDenied, isoOf, JPG_KEY } from "../../../lib/today.js";
import { kakaoAccessToken, sendToMe, cardTemplate } from "../../../lib/kakao.js";
import { alreadySent, markSent } from "../../../lib/settings.js";

// 렌더러 전용: 오늘 카드를 내 카톡(나에게 보내기)으로. 같은 날 두 번 안 보냄.
export async function onRequestPost({ request, env }) {
  if (!isRenderer(request, env)) return rendererDenied(env);
  const day = todayDn(), iso = isoOf(day);
  const force = new URL(request.url).searchParams.get("force") === "1";
  if (!force && (await alreadySent(env, day, "kakao"))) return json({ day: iso, skipped: "오늘은 이미 보냈어요" });
  if (!(await env.PHOTOS.head(JPG_KEY(day)))) return json({ error: "오늘 카드 이미지가 아직 없어요. 먼저 그려 주세요." }, 503);
  // 카카오 서버가 이미지를 가져갈 주소: 봇 차단이 없는 쪽 (요청이 들어온 주소 = 보통 *.pages.dev)
  const origin = (env.IMAGE_ORIGIN || new URL(request.url).origin).replace(/\/$/, "");
  const imageUrl = `${origin}/png/${iso}.jpg`;
  const siteUrl = env.PUBLIC_SITE || "https://today-image.officialgl.com/today";
  try {
    const c = await cardFor(env, day);
    await sendToMe(env, await kakaoAccessToken(env), cardTemplate(c.card, imageUrl, siteUrl));
    await markSent(env, day, "kakao", imageUrl);
    return json({ day: iso, sent: true, imageUrl });
  } catch (e) {
    return json({ day: iso, imageUrl, error: e.message }, 502);
  }
}
