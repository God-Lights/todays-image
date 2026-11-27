import { json } from "../../../../lib/cards.js";
import { rpOf, unb64u, takeChallenge, checkClientData, checkAuthData, supportedAlg, checkKey, startSession } from "../../../../lib/auth.js";

export async function onRequestPost({ request, env }) {
  let d; try { d = await request.json(); } catch { return json({ error: "잘못된 요청이에요." }, 400); }
  const ch = await takeChallenge(env, d.cid, "register");
  if (!ch) return json({ error: "시간이 지났어요. 다시 해 주세요." }, 400);
  const rp = rpOf(request);
  try {
    if (typeof d.id !== "string" || d.id.length > 512) throw new Error("id");
    if (!supportedAlg(d.alg)) return json({ error: "이 기기의 패스키 방식은 아직 지원하지 않아요." }, 400);
    checkClientData(unb64u(d.clientDataJSON), "webauthn.create", ch.challenge, rp.origin);
    await checkAuthData(unb64u(d.authenticatorData), rp.id);
    const spki = unb64u(d.publicKey);
    await checkKey(spki, d.alg);
    const now = Date.now();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO users (id, nick, created_at) VALUES (?, ?, ?)").bind(ch.user_id, ch.nick, now),
      env.DB.prepare("INSERT INTO credentials (id, user_id, public_key, alg, sign_count, created_at) VALUES (?, ?, ?, ?, 0, ?)")
        .bind(d.id, ch.user_id, d.publicKey, Number(d.alg), now),
    ]);
    return startSession(env, request, { id: ch.user_id, nick: ch.nick });
  } catch (e) {
    return json({ error: "패스키를 확인하지 못했어요. 다시 해 주세요." }, 400);
  }
}
