// 패스키(WebAuthn) 로그인 — 외부 라이브러리 없이 WebCrypto만 쓴다.
// 가입 때 브라우저가 공개키를 SPKI로 넘겨 주므로(getPublicKey) CBOR 해석이 필요 없다.
import { json, sha256 } from "./cards.js";

const SESSION_DAYS = 30;
const enc = new TextEncoder();

export const b64u = buf => {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ""; for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
export const unb64u = s => {
  if (typeof s !== "string" || !/^[A-Za-z0-9_-]*$/.test(s)) throw new Error("bad b64u");
  const p = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  return Uint8Array.from(atob(p), c => c.charCodeAt(0));
};
export const randomId = (n = 16) => b64u(crypto.getRandomValues(new Uint8Array(n)));
const digest = async bytes => new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
const eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

export const rpOf = request => { const u = new URL(request.url); return { id: u.hostname, origin: u.origin }; };

// ---------- 세션 ----------
const cookieOf = (request, name) => {
  const m = (request.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? m[1] : "";
};
export async function getUser(request, env) {
  const t = cookieOf(request, "sid");
  if (!t) return null;
  const row = await env.DB.prepare(
    "SELECT u.id, u.nick FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires > ?"
  ).bind(await sha256(t), Date.now()).first();
  return row ? { id: row.id, nick: row.nick } : null;
}
export async function startSession(env, request, user) {
  const t = randomId(32), exp = Date.now() + SESSION_DAYS * 864e5;
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires) VALUES (?, ?, ?)").bind(await sha256(t), user.id, exp).run();
  await env.DB.prepare("DELETE FROM sessions WHERE expires < ?").bind(Date.now()).run();
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return json({ user }, 200, { "set-cookie": `sid=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure}` });
}
export async function endSession(env, request) {
  const t = cookieOf(request, "sid");
  if (t) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(t)).run();
  return json({ ok: true }, 200, { "set-cookie": "sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0" });
}
export const isAdmin = (env, user) => !!user && String(env.ADMIN_USER_IDS || "").split(",").map(s => s.trim()).includes(user.id);

// ---------- 챌린지 ----------
export async function newChallenge(env, kind, extra = {}) {
  const id = randomId(12), challenge = randomId(32);
  await env.DB.prepare("DELETE FROM challenges WHERE expires < ?").bind(Date.now()).run();
  await env.DB.prepare("INSERT INTO challenges (id, challenge, kind, user_id, nick, expires) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(id, challenge, kind, extra.userId || null, extra.nick || null, Date.now() + 5 * 60e3).run();
  return { id, challenge };
}
export async function takeChallenge(env, id, kind) {
  if (typeof id !== "string") return null;
  const row = await env.DB.prepare("SELECT * FROM challenges WHERE id = ? AND kind = ? AND expires > ?").bind(id, kind, Date.now()).first();
  await env.DB.prepare("DELETE FROM challenges WHERE id = ?").bind(id).run();   // 한 번만 쓸 수 있다
  return row;
}

// ---------- 검증 ----------
// clientDataJSON: type, challenge, origin 확인
export function checkClientData(clientDataJSON, type, challenge, origin) {
  const c = JSON.parse(new TextDecoder().decode(clientDataJSON));
  if (c.type !== type) throw new Error("type");
  if (c.challenge !== challenge) throw new Error("challenge");
  if (c.origin !== origin) throw new Error("origin");
}
// authenticatorData: rpIdHash(32) | flags(1) | signCount(4) ...
export async function checkAuthData(authData, rpId) {
  if (authData.length < 37) throw new Error("authData");
  if (!eq(authData.slice(0, 32), await digest(enc.encode(rpId)))) throw new Error("rpId");
  if (!(authData[32] & 0x01)) throw new Error("user not present");
  return new DataView(authData.buffer, authData.byteOffset + 33, 4).getUint32(0);
}
// ES256 서명은 DER로 오므로 WebCrypto가 원하는 r||s(64바이트)로 바꾼다
function derToRaw(der) {
  let i = 2; if (der[1] & 0x80) i += der[1] & 0x7f;
  const read = () => { if (der[i++] !== 0x02) throw new Error("der"); const len = der[i++]; let v = der.slice(i, i + len); i += len; while (v.length > 32 && v[0] === 0) v = v.slice(1); const o = new Uint8Array(32); o.set(v, 32 - v.length); return o; };
  const r = read(), s = read(), out = new Uint8Array(64); out.set(r); out.set(s, 32); return out;
}
const ALGS = {
  "-7":   { imp: { name: "ECDSA", namedCurve: "P-256" }, ver: { name: "ECDSA", hash: "SHA-256" }, sig: derToRaw },
  "-257": { imp: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, ver: { name: "RSASSA-PKCS1-v1_5" }, sig: s => s },
  "-8":   { imp: { name: "Ed25519" }, ver: { name: "Ed25519" }, sig: s => s },
};
export const supportedAlg = alg => String(alg) in ALGS;
export async function checkKey(spki, alg) {
  const a = ALGS[String(alg)];
  await crypto.subtle.importKey("spki", spki, a.imp, false, ["verify"]);   // 잘못된 키면 여기서 실패
}
export async function verifySignature(spki, alg, authData, clientDataJSON, signature) {
  const a = ALGS[String(alg)];
  const key = await crypto.subtle.importKey("spki", spki, a.imp, false, ["verify"]);
  const hash = await digest(clientDataJSON);
  const data = new Uint8Array(authData.length + hash.length); data.set(authData); data.set(hash, authData.length);
  return crypto.subtle.verify(a.ver, key, a.sig(signature), data);
}
