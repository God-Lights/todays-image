import { CARDS, ANCHOR, BGK, todayDn, mod, json } from "../../lib/cards.js";
import { getUser } from "../../lib/auth.js";

// 오늘 카드 한 장만 돌려준다. 날짜는 서버(KST)가 정하고, 다른 날은 물어볼 방법이 없다.
export async function onRequestGet({ request, env }) {
  const day = todayDn(), k = day - ANCHOR;
  if (k >= 0 && k < CARDS.length) return json({ day, kind: "base", card: CARDS[k], bg: BGK[k % BGK.length], photo: "", mine: false });
  const row = await env.DB.prepare("SELECT data, photo, user_id FROM cards WHERE day = ?").bind(day).first();
  if (row) {
    const d = JSON.parse(row.data), user = await getUser(request, env);
    return json({ day, kind: "slot", card: d.card, bg: d.bg, photo: row.photo ? `/photo/${row.photo}` : "", mine: !!user && user.id === row.user_id });
  }
  return json({ day, kind: "rerun", card: CARDS[mod(k, CARDS.length)], bg: BGK[mod(k + 1, BGK.length)], photo: "", mine: false });
}
