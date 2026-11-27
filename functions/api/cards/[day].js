import { json, sha256 } from "../../../lib/cards.js";

// 올린 사람(토큰) 또는 관리자(ADMIN_TOKEN)만 내릴 수 있다
export async function onRequestDelete({ request, params, env }) {
  const day = Number(params.day);
  if (!Number.isInteger(day)) return json({ error: "잘못된 날짜예요." }, 400);
  const auth = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!auth) return json({ error: "권한이 없어요." }, 401);
  const row = await env.DB.prepare("SELECT token_hash, photo FROM cards WHERE day = ?").bind(day).first();
  if (!row) return json({ error: "없는 카드예요." }, 404);
  const isAdmin = env.ADMIN_TOKEN && auth === env.ADMIN_TOKEN;
  if (!isAdmin && (await sha256(auth)) !== row.token_hash) return json({ error: "권한이 없어요." }, 403);
  await env.DB.prepare("DELETE FROM cards WHERE day = ?").bind(day).run();
  if (row.photo) await env.PHOTOS.delete(row.photo);
  return json({ ok: true });
}
