import { FIRST_FREE, todayDn, json } from "../../lib/cards.js";

// 지금 등록하면 들어갈 날 (내용은 주지 않는다)
export async function onRequestGet({ env }) {
  const row = await env.DB.prepare("SELECT MAX(day) AS last FROM cards").first();
  const day = Math.max(FIRST_FREE, todayDn(), (row && row.last !== null ? row.last : 0) + 1);
  return json({ day });
}
