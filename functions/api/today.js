import { todayDn, json } from "../../lib/cards.js";
import { cardFor } from "../../lib/today.js";
import { getUser } from "../../lib/auth.js";

// 오늘 카드 한 장만 돌려준다. 날짜는 서버(KST)가 정하고, 다른 날은 물어볼 방법이 없다.
export async function onRequestGet({ request, env }) {
  const c = await cardFor(env, todayDn());
  let mine = false;
  if (c.kind === "slot") { const user = await getUser(request, env); mine = !!user && user.id === c.userId; }
  return json({ day: c.day, kind: c.kind, card: c.card, bg: c.bg, photo: c.photo, mine });
}
