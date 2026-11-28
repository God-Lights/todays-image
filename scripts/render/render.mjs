// 오늘·내일 카드를 실제 브라우저로 그려 PNG로 올린다.
// 사이트와 똑같은 캔버스 코드로 그리므로 화면에서 보는 카드와 같은 그림이 나온다.
import { chromium } from "playwright";

// 커스텀 도메인이 Cloudflare 봇 차단에 걸리면 같은 배포의 *.pages.dev 주소로 그린다 (함수·D1·R2 동일)
const CANDIDATES = [process.env.SITE_URL, "https://today-image.officialgl.com", process.env.PAGES_URL, "https://todays-image.pages.dev"]
  .filter(Boolean).map(u => u.trim().replace(/\/$/, "")).filter((u, i, a) => u && a.indexOf(u) === i);
let BASE = CANDIDATES[0];
const TOKEN = (process.env.RENDER_TOKEN || "").trim();
if (!TOKEN) { console.error("RENDER_TOKEN이 없어요."); process.exit(1); }
const auth = { authorization: `Bearer ${TOKEN}`, "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 todays-image-render" };
const DAY = 864e5, KST = 9 * 3600e3;
const today = Math.floor((Date.now() + KST) / DAY);
const days = (process.env.DAYS || "").trim()
  ? process.env.DAYS.split(",").map(s => Number(s.trim())).filter(Number.isInteger)
  : [today, today + 1];
const iso = d => new Date(d * DAY).toISOString().slice(0, 10);

// 네트워크가 잠깐 끊겨도 세 번까지 다시 시도한다
async function call(url, opts = {}) {
  for (let i = 1; ; i++) {
    try { return await fetch(url, opts); }
    catch (e) { if (i >= 3) throw new Error(`${url} 연결 실패: ${e.cause?.code || e.message}`); await new Promise(r => setTimeout(r, 2000 * i)); }
  }
}
async function must(res, what) {
  if (res.ok) return res;
  const text = await res.text().catch(() => "");
  let msg = ""; try { msg = JSON.parse(text).error || ""; } catch {}
  if (!msg) {
    // 사이트 코드가 아닌 Cloudflare 앞단(봇 차단·방화벽)이 막은 경우
    const mit = res.headers.get("cf-mitigated");
    msg = `사이트까지 못 갔어요(Cloudflare 앞단 차단${mit ? ": cf-mitigated=" + mit : ""}). server=${res.headers.get("server")} ray=${res.headers.get("cf-ray")} 본문: ${text.replace(/\s+/g, " ").slice(0, 160)}`;
  }
  throw new Error(`${what} ${res.status} — ${msg}`);
}

// 봇 차단 없이 렌더러 API에 닿는 주소를 고른다
for (const u of CANDIDATES) {
  try {
    const res = await fetch(`${u}/api/card?day=${today}`, { headers: auth });
    if (res.headers.get("cf-mitigated")) { console.log(`· ${u}: Cloudflare 봇 차단 → 다음 주소`); continue; }
    BASE = u; console.log(`· 그릴 주소: ${u} (${res.status})`); break;
  } catch (e) { console.log(`· ${u}: 연결 안 됨 (${e.cause?.code || e.message})`); }
}
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let failed = 0;
for (const day of days) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1280 }, timezoneId: "Asia/Seoul", locale: "ko-KR" });
  try {
    const r = await must(await call(`${BASE}/api/card?day=${day}`, { headers: auth }), "카드 조회");
    const card = await r.json();
    const page = await ctx.newPage();
    // 하루 종일 쓰는 그림이라 시계를 그날 아침 7시(KST)로 고정 → 날짜 줄이 늘 "아침"
    await page.clock.setFixedTime(new Date(day * DAY - KST + 7 * 3600e3));
    // 페이지가 부르는 API를 이 날의 카드로 바꿔 끼운다
    await page.route("**/api/today", route => route.fulfill({ json: card }));
    await page.route("**/api/next", route => route.fulfill({ json: { day } }));
    await page.route("**/api/auth/me", route => route.fulfill({ json: { user: null } }));
    await page.route("**/photo/**", async route => {
      const res = await call(route.request().url(), { headers: auth });
      await route.fulfill({ status: res.status, headers: { "content-type": res.headers.get("content-type") || "image/jpeg" }, body: Buffer.from(await res.arrayBuffer()) });
    });
    await page.goto(`${BASE}/#today`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(3000);   // 배경·글꼴이 다 들어온 뒤 마지막으로 다시 그려질 때까지
    const src = await page.$eval("#cardImg", el => el.src);
    if (!src.startsWith("data:image/png")) throw new Error("카드 이미지가 안 그려졌어요");
    const png = Buffer.from(src.split(",")[1], "base64");
    await must(await call(`${BASE}/api/png/${day}`, { method: "PUT", headers: { ...auth, "content-type": "image/png" }, body: png }), "PNG 업로드");
    // 같은 그림의 JPEG (가벼워서 카톡 메시지 이미지로 씀)
    const jsrc = await page.evaluate(() => { const im = document.getElementById("cardImg"), c = document.createElement("canvas"); c.width = c.height = 1080; c.getContext("2d").drawImage(im, 0, 0, 1080, 1080); return c.toDataURL("image/jpeg", 0.92); });
    const jpg = Buffer.from(jsrc.split(",")[1], "base64");
    await must(await call(`${BASE}/api/png/${day}`, { method: "PUT", headers: { ...auth, "content-type": "image/jpeg" }, body: jpg }), "JPEG 업로드");
    console.log(`✓ ${iso(day)} (${card.kind}) PNG ${Math.round(png.length / 1024)}KB · JPEG ${Math.round(jpg.length / 1024)}KB`);
  } catch (e) {
    failed++; console.error(`✗ ${iso(day)}: ${e.message}`);
  } finally { await ctx.close(); }
}
await browser.close();
process.exit(failed ? 1 : 0);
