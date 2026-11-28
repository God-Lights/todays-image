import { CARDS, ANCHOR, BGK, mod } from "./cards.js";

// 어느 날의 카드 (기본 → 직접 만든 카드 → 재방송)
export async function cardFor(env, day) {
  const k = day - ANCHOR;
  if (k >= 0 && k < CARDS.length) return { day, kind: "base", card: CARDS[k], bg: BGK[k % BGK.length], photo: "", userId: null };
  const row = await env.DB.prepare("SELECT data, photo, user_id FROM cards WHERE day = ?").bind(day).first();
  if (row) {
    const d = JSON.parse(row.data);
    return { day, kind: "slot", card: d.card, bg: d.bg, photo: row.photo ? `/photo/${row.photo}` : "", userId: row.user_id };
  }
  return { day, kind: "rerun", card: CARDS[mod(k, CARDS.length)], bg: BGK[mod(k + 1, BGK.length)], photo: "", userId: null };
}

// PNG 렌더러(GitHub Actions)만 가진 토큰
export const isRenderer = (request, env) =>
  !!env.RENDER_TOKEN && (request.headers.get("authorization") || "") === `Bearer ${env.RENDER_TOKEN}`;

export const PNG_KEY = day => `png/${day}.png`;
export const JPG_KEY = day => `png/${day}.jpg`;
export const isoOf = day => new Date(day * 864e5).toISOString().slice(0, 10);
export const dayOf = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 : null; };

// 그날 카드가 바뀌면(등록·삭제) 만들어 둔 PNG를 버리고, 설정돼 있으면 바로 다시 그리게 한다
export async function invalidatePng(env, day, waitUntil) {
  await env.PHOTOS.delete([PNG_KEY(day), JPG_KEY(day)]);
  if (env.GH_DISPATCH_TOKEN) {
    waitUntil(fetch("https://api.github.com/repos/God-Lights/todays-image/actions/workflows/render.yml/dispatches", {
      method: "POST",
      headers: { authorization: `Bearer ${env.GH_DISPATCH_TOKEN}`, accept: "application/vnd.github+json", "user-agent": "todays-image", "content-type": "application/json" },
      body: JSON.stringify({ ref: "main", inputs: { days: String(day) } }),
    }).catch(() => {}));
  }
}
