import { getUser, isAdmin } from "../../../lib/auth.js";
import { kakaoConnect } from "../../../lib/kakao.js";

const page = (status, msg) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font:16px/1.6 sans-serif;padding:24px;background:#0E0718;color:#F3EEFF">${msg}</body>`, { status, headers: { "content-type": "text/html; charset=utf-8", "set-cookie": "kstate=; Path=/api/kakao; HttpOnly; Secure; SameSite=Lax; Max-Age=0" } });
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  const user = await getUser(request, env);
  if (!user || !isAdmin(env, user)) return page(403, "관리자로 로그인한 상태에서만 연결할 수 있어요.");
  const cookie = (request.headers.get("cookie") || "").match(/(?:^|;\s*)kstate=([^;]+)/);
  if (!cookie || cookie[1] !== u.searchParams.get("state")) return page(400, "요청이 만료됐어요. /api/kakao/login 을 다시 열어 주세요.");
  if (u.searchParams.get("error")) return page(400, `카카오에서 거절됐어요: ${esc(u.searchParams.get("error_description") || u.searchParams.get("error"))}`);
  try {
    await kakaoConnect(env, request, u.searchParams.get("code") || "");
    return page(200, "✅ 카카오톡 연결 완료! 이제 매일 아침 7시 30분에 오늘 카드가 <b>나와의 채팅</b>으로 와요.<br>바로 시험하려면 GitHub Actions에서 '카톡으로 보내기'를 체크하고 실행하세요.");
  } catch (e) {
    return page(400, `연결 실패: ${esc(e.message)}<br>카카오 개발자 콘솔의 Redirect URI가 <code>${esc(u.origin)}/api/kakao/callback</code>인지, '카카오톡 메시지 전송' 동의항목을 켰는지 확인해 주세요.`);
  }
}
