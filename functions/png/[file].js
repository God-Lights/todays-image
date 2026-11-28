import { todayDn } from "../../lib/cards.js";
import { dayOf, isRenderer, PNG_KEY, JPG_KEY } from "../../lib/today.js";

// 오늘 날짜 이미지만 내보낸다 (지난 날·내일 것은 404)
export async function onRequestGet({ request, params, env }) {
  const m = /^(\d{4}-\d{2}-\d{2})\.(png|jpg)$/.exec(String(params.file || ""));
  const day = m ? dayOf(m[1]) : null;
  if (day === null) return new Response("Not found", { status: 404 });
  if (day !== todayDn() && !isRenderer(request, env)) return new Response("Not found", { status: 404 });
  const png = m[2] === "png";
  const obj = await env.PHOTOS.get(png ? PNG_KEY(day) : JPG_KEY(day));
  if (!obj) return new Response("오늘 카드 이미지를 준비하고 있어요. 잠시 뒤 다시 열어 주세요.", { status: 503, headers: { "retry-after": "300", "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  return new Response(obj.body, { headers: { "content-type": png ? "image/png" : "image/jpeg", "cache-control": "public, max-age=600", etag: obj.httpEtag } });
}
