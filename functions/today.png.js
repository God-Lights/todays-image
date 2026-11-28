import { todayDn } from "../lib/cards.js";
import { isoOf } from "../lib/today.js";

// 고정 주소 → 날짜가 박힌 주소로 넘긴다 (카톡·인스타가 날짜별로 따로 캐시하게)
export function onRequestGet({ request }) {
  const u = new URL(request.url);
  return new Response(null, { status: 302, headers: { location: `${u.origin}/png/${isoOf(todayDn())}.png`, "cache-control": "no-store" } });
}
