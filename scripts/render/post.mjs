// 오늘 카드를 인스타에 올리라고 사이트에 요청한다 (토큰·게시는 전부 Cloudflare 쪽에서)
const TOKEN = (process.env.RENDER_TOKEN || "").trim();
if (!TOKEN) { console.error("RENDER_TOKEN이 없어요."); process.exit(1); }
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 todays-image-render";
const CANDIDATES = [process.env.SITE_URL, "https://today-image.officialgl.com", process.env.PAGES_URL, "https://todays-image.pages.dev"]
  .filter(Boolean).map(u => u.trim().replace(/\/$/, "")).filter((u, i, a) => u && a.indexOf(u) === i);
const force = process.env.FORCE === "true" ? "?force=1" : "";
for (const base of CANDIDATES) {
  let res;
  try { res = await fetch(`${base}/api/ig/post${force}`, { method: "POST", headers: { authorization: `Bearer ${TOKEN}`, "user-agent": UA } }); }
  catch (e) { console.log(`· ${base}: 연결 안 됨`); continue; }
  if (res.headers.get("cf-mitigated")) { console.log(`· ${base}: Cloudflare 봇 차단 → 다음 주소`); continue; }
  const j = await res.json().catch(() => ({}));
  console.log(JSON.stringify(j, null, 2));
  process.exit(res.ok ? 0 : 1);
}
console.error("닿는 주소가 없어요."); process.exit(1);
