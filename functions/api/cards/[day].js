import { json } from "../../../lib/cards.js";
import { getUser, isAdmin } from "../../../lib/auth.js";
import { invalidatePng } from "../../../lib/today.js";

// 올린 사람 또는 관리자(ADMIN_USER_IDS)만 내릴 수 있다
export async function onRequestDelete({ request, params, env, waitUntil }) {
  const day = Number(params.day);
  if (!Number.isInteger(day)) return json({ error: "잘못된 날짜예요." }, 400);
  const user = await getUser(request, env);
  if (!user) return json({ error: "로그인이 필요해요." }, 401);
  const row = await env.DB.prepare("SELECT user_id, photo FROM cards WHERE day = ?").bind(day).first();
  if (!row) return json({ error: "없는 카드예요." }, 404);
  if (row.user_id !== user.id && !isAdmin(env, user)) return json({ error: "내 카드만 내릴 수 있어요." }, 403);
  await env.DB.prepare("DELETE FROM cards WHERE day = ?").bind(day).run();
  if (row.photo) await env.PHOTOS.delete(row.photo);
  await invalidatePng(env, day, waitUntil);
  return json({ ok: true });
}
