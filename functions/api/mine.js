import { json } from "../../lib/cards.js";
import { getUser } from "../../lib/auth.js";

// 내 카드는 지난 것·오늘·아직 안 열린 것까지 전부 볼 수 있다
export async function onRequestGet({ request, env }) {
  const user = await getUser(request, env);
  if (!user) return json({ error: "로그인이 필요해요." }, 401);
  const { results } = await env.DB.prepare("SELECT day, data, photo FROM cards WHERE user_id = ? ORDER BY day").bind(user.id).all();
  return json({ cards: results.map(r => { const d = JSON.parse(r.data); return { day: r.day, card: d.card, bg: d.bg, photo: r.photo ? `/photo/${r.photo}` : "" }; }) });
}
