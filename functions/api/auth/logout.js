import { endSession } from "../../../lib/auth.js";
export const onRequestPost = ({ request, env }) => endSession(env, request);
