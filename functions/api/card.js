import { json } from "../../lib/cards.js";
import { cardFor, isRenderer, rendererDenied } from "../../lib/today.js";

// 렌더러 전용: 아무 날의 카드 (미리 그려 두려고)
export async function onRequestGet({ request, env }) {
  if (!isRenderer(request, env)) return rendererDenied(env);
  const day = Number(new URL(request.url).searchParams.get("day"));
  if (!Number.isInteger(day)) return json({ error: "잘못된 날짜예요." }, 400);
  const c = await cardFor(env, day);
  return json({ day: c.day, kind: c.kind, card: c.card, bg: c.bg, photo: c.photo, mine: false });
}
