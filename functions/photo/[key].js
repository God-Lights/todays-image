import { todayDn } from "../../lib/cards.js";

// 사진도 오늘 카드 것만 내보낸다 (지난·내일 카드 사진은 404)
export async function onRequestGet({ params, env }) {
  const key = String(params.key || "");
  if (!/^[0-9a-f-]{36}\.jpg$/.test(key)) return new Response("Not found", { status: 404 });
  const row = await env.DB.prepare("SELECT day FROM cards WHERE photo = ?").bind(key).first();
  if (!row || row.day !== todayDn()) return new Response("Not found", { status: 404 });
  const obj = await env.PHOTOS.get(key);
  if (!obj) return new Response("Not found", { status: 404 });
  return new Response(obj.body, { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=600" } });
}
