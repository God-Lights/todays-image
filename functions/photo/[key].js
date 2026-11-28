import { todayDn } from "../../lib/cards.js";
import { getUser } from "../../lib/auth.js";
import { isRenderer } from "../../lib/today.js";

// 사진은 오늘 카드 것, 또는 내가 올린 카드 것만 내보낸다
export async function onRequestGet({ request, params, env }) {
  const key = String(params.key || "");
  if (!/^[0-9a-f-]{36}\.jpg$/.test(key)) return new Response("Not found", { status: 404 });
  const row = await env.DB.prepare("SELECT day, user_id FROM cards WHERE photo = ?").bind(key).first();
  if (!row) return new Response("Not found", { status: 404 });
  if (row.day !== todayDn() && !isRenderer(request, env)) {
    const user = await getUser(request, env);
    if (!user || user.id !== row.user_id) return new Response("Not found", { status: 404 });
  }
  const obj = await env.PHOTOS.get(key);
  if (!obj) return new Response("Not found", { status: 404 });
  return new Response(obj.body, { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=600" } });
}
