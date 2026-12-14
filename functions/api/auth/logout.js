import { destroySession } from '../../../lib/auth.js';
import { errorResponse, jsonResponse, verifySameOrigin } from '../../../lib/http.js';

export async function onRequestPost(context) {
  if (!verifySameOrigin(context.request)) return errorResponse('Invalid origin.', 403);
  const clearCookie = await destroySession(context.env, context.request);
  return jsonResponse({ ok: true }, 200, { 'Set-Cookie': clearCookie });
}
