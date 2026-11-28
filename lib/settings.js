// 서버 설정값 (갱신되는 외부 토큰 등)
export async function getSetting(env, k) {
  return (await env.DB.prepare("SELECT v, updated FROM settings WHERE k = ?").bind(k).first()) || null;
}
export async function setSetting(env, k, v) {
  await env.DB.prepare("INSERT INTO settings (k, v, updated) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET v = ?2, updated = ?3").bind(k, v, Date.now()).run();
}
// 하루 한 번만 보내기 기록
export async function alreadySent(env, day, channel) {
  return !!(await env.DB.prepare("SELECT 1 FROM sends WHERE day = ? AND channel = ?").bind(day, channel).first());
}
export async function markSent(env, day, channel, ref) {
  await env.DB.prepare("INSERT OR REPLACE INTO sends (day, channel, ref, at) VALUES (?, ?, ?, ?)").bind(day, channel, String(ref || ""), Date.now()).run();
}
