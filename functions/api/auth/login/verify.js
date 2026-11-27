import { json } from "../../../../lib/cards.js";
import { rpOf, unb64u, takeChallenge, checkClientData, checkAuthData, verifySignature, startSession } from "../../../../lib/auth.js";

export async function onRequestPost({ request, env }) {
  let d; try { d = await request.json(); } catch { return json({ error: "잘못된 요청이에요." }, 400); }
  const ch = await takeChallenge(env, d.cid, "login");
  if (!ch) return json({ error: "시간이 지났어요. 다시 해 주세요." }, 400);
  const rp = rpOf(request);
  try {
    const cred = await env.DB.prepare(
      "SELECT c.id, c.public_key, c.alg, c.sign_count, u.id AS user_id, u.nick FROM credentials c JOIN users u ON u.id = c.user_id WHERE c.id = ?"
    ).bind(String(d.id || "")).first();
    if (!cred) return json({ error: "이 사이트에 등록된 패스키가 아니에요. 먼저 패스키를 만들어 주세요." }, 400);
    const cdj = unb64u(d.clientDataJSON), ad = unb64u(d.authenticatorData);
    checkClientData(cdj, "webauthn.get", ch.challenge, rp.origin);
    const count = await checkAuthData(ad, rp.id);
    if (!(await verifySignature(unb64u(cred.public_key), cred.alg, ad, cdj, unb64u(d.signature)))) throw new Error("sig");
    if (cred.sign_count > 0 && count <= cred.sign_count) throw new Error("counter");   // 복제된 인증기 의심
    await env.DB.prepare("UPDATE credentials SET sign_count = ? WHERE id = ?").bind(count, cred.id).run();
    return startSession(env, request, { id: cred.user_id, nick: cred.nick });
  } catch (e) {
    return json({ error: "로그인하지 못했어요. 다시 해 주세요." }, 400);
  }
}
