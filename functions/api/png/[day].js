import { json, todayDn } from "../../../lib/cards.js";
import { isRenderer, rendererDenied, PNG_KEY, JPG_KEY } from "../../../lib/today.js";

// 렌더러 전용: 그린 PNG/JPEG를 R2에 올린다 (오늘·내일만)
export async function onRequestPut({ request, params, env }) {
  if (!isRenderer(request, env)) return rendererDenied(env);
  const day = Number(params.day), t = todayDn();
  if (!Number.isInteger(day) || day < t || day > t + 1) return json({ error: "오늘이나 내일만 올릴 수 있어요." }, 400);
  const buf = new Uint8Array(await request.arrayBuffer());
  if (buf.length < 8 || buf.length > 6_000_000) return json({ error: "크기가 이상해요." }, 400);
  const isPng = [0x89, 0x50, 0x4e, 0x47].every((b, i) => buf[i] === b);
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
  if (!isPng && !isJpg) return json({ error: "PNG나 JPEG만 돼요." }, 400);
  await env.PHOTOS.put(isPng ? PNG_KEY(day) : JPG_KEY(day), buf, { httpMetadata: { contentType: isPng ? "image/png" : "image/jpeg" }, customMetadata: { rendered: String(Date.now()) } });
  return json({ ok: true, day, type: isPng ? "png" : "jpg", bytes: buf.length });
}
