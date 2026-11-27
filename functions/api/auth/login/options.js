import { json } from "../../../../lib/cards.js";
import { rpOf, newChallenge } from "../../../../lib/auth.js";

// 패스키로 로그인: 아이디 입력 없이 기기에 저장된 패스키를 고른다
export async function onRequestPost({ request, env }) {
  const c = await newChallenge(env, "login");
  return json({ cid: c.id, challenge: c.challenge, rpId: rpOf(request).id });
}
