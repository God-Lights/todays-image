import { json } from "../../../lib/cards.js";
import { getUser, isAdmin } from "../../../lib/auth.js";

export async function onRequestGet({ request, env }) {
  const user = await getUser(request, env);
  return json({ user: user ? { ...user, admin: isAdmin(env, user) } : null });
}
