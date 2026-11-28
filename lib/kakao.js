// 카카오톡 "나에게 보내기" — 매일 아침 오늘 카드를 내 카톡(나와의 채팅)으로
// 필요한 환경 변수: KAKAO_REST_KEY, (클라이언트 시크릿을 켰다면) KAKAO_CLIENT_SECRET
import { getSetting, setSetting } from "./settings.js";
const KAUTH = "https://kauth.kakao.com", KAPI = "https://kapi.kakao.com";
const form = { "content-type": "application/x-www-form-urlencoded;charset=utf-8" };

export const redirectUri = request => `${new URL(request.url).origin}/api/kakao/callback`;
export const authorizeUrl = (env, request, state) =>
  `${KAUTH}/oauth/authorize?${new URLSearchParams({ client_id: env.KAKAO_REST_KEY, redirect_uri: redirectUri(request), response_type: "code", scope: "talk_message", state })}`;

async function tokenCall(env, params) {
  const body = new URLSearchParams({ client_id: env.KAKAO_REST_KEY, ...params });
  if (env.KAKAO_CLIENT_SECRET) body.set("client_secret", env.KAKAO_CLIENT_SECRET);
  const r = await fetch(`${KAUTH}/oauth/token`, { method: "POST", headers: form, body });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(j.error_description || j.error || `HTTP ${r.status}`);
  if (j.refresh_token) await setSetting(env, "kakao_refresh", j.refresh_token);   // 새로 주면 바꿔 저장
  return j.access_token;
}
export const kakaoConnect = (env, request, code) => tokenCall(env, { grant_type: "authorization_code", redirect_uri: redirectUri(request), code });
export async function kakaoAccessToken(env) {
  const saved = await getSetting(env, "kakao_refresh");
  if (!saved) throw new Error("카카오 연결이 안 돼 있어요. 사이트에 관리자로 로그인한 뒤 /api/kakao/login 을 한 번 열어 주세요.");
  try { return await tokenCall(env, { grant_type: "refresh_token", refresh_token: saved.v }); }
  catch (e) { throw new Error(`카카오 토큰 갱신 실패(${e.message}). /api/kakao/login 으로 다시 연결해 주세요.`); }
}

export async function sendToMe(env, token, template) {
  const r = await fetch(`${KAPI}/v2/api/talk/memo/default/send`, {
    method: "POST", headers: { ...form, authorization: `Bearer ${token}` },
    body: new URLSearchParams({ template_object: JSON.stringify(template) }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.result_code !== 0) throw new Error(`카톡 보내기 실패: ${j.msg || j.code || r.status}`);
}

// 피드 메시지: 카드 이미지 + 헤드라인 + 빨간 한 줄 + 버튼
export function cardTemplate(card, imageUrl, siteUrl) {
  const link = { web_url: siteUrl, mobile_web_url: siteUrl };
  return {
    object_type: "feed",
    content: {
      title: [card.h?.[0], card.h?.[1]].filter(Boolean).join(" ").slice(0, 200),
      description: (card.punch ? `“${card.punch}”` : card.tryTitle || "").slice(0, 200),
      image_url: imageUrl, image_width: 1080, image_height: 1080, link,
    },
    buttons: [{ title: "오늘 카드 보기", link }],
  };
}
