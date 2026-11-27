import { json } from "../../../../lib/cards.js";
import { rpOf, randomId, newChallenge } from "../../../../lib/auth.js";

// 새 패스키 만들기(가입): 닉네임만 받는다
export async function onRequestPost({ request, env }) {
  let d; try { d = await request.json(); } catch { return json({ error: "잘못된 요청이에요." }, 400); }
  const nick = typeof d.nick === "string" ? d.nick.trim().slice(0, 12) : "";
  if (!nick) return json({ error: "닉네임을 적어 주세요." }, 400);
  const rp = rpOf(request), userId = randomId(16);
  const c = await newChallenge(env, "register", { userId, nick });
  return json({
    cid: c.id, challenge: c.challenge,
    rp: { id: rp.id, name: "오늘의 한 장" },
    user: { id: userId, name: nick, displayName: nick },
    pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -8 }, { type: "public-key", alg: -257 }],
    authenticatorSelection: { residentKey: "required", requireResidentKey: true, userVerification: "preferred" },
  });
}
