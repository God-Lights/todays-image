import { getUser, isAdmin, randomId } from "../../../lib/auth.js";
import { authorizeUrl } from "../../../lib/kakao.js";

const page = (status, msg) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font:16px/1.6 sans-serif;padding:24px;background:#0E0718;color:#F3EEFF">${msg}</body>`, { status, headers: { "content-type": "text/html; charset=utf-8" } });
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// 관리자만: 카카오 로그인으로 "나에게 보내기" 권한을 한 번 연결한다
export async function onRequestGet({ request, env }) {
  if (!env.KAKAO_REST_KEY) return page(503, "Cloudflare 환경 변수에 <b>KAKAO_REST_KEY</b>를 넣고 다시 배포해 주세요.");
  const user = await getUser(request, env);
  if (!user) return page(401, `먼저 <a style="color:#2EE6FF" href="/#make">사이트</a>에서 패스키로 로그인한 뒤 이 주소를 다시 열어 주세요.`);
  if (!isAdmin(env, user)) return page(403, `관리자만 연결할 수 있어요. Cloudflare 환경 변수 <b>ADMIN_USER_IDS</b>에 내 id를 넣고 다시 배포해 주세요.<br>내 id: <code>${esc(user.id)}</code>`);
  const state = randomId(16);
  return new Response(null, { status: 302, headers: {
    location: authorizeUrl(env, request, state),
    "set-cookie": `kstate=${state}; Path=/api/kakao; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
  } });
}
