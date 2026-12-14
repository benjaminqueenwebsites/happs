import { getAuthenticatedSession } from '../../../lib/auth.js';
import { errorResponse, jsonResponse } from '../../../lib/http.js';

export async function onRequestGet(context) {
  const auth = await getAuthenticatedSession(context.env, context.request);
  if (!auth) return errorResponse('Not authenticated.', 401);
  return jsonResponse({
    authenticated: true,
    user: {
      id: auth.user_id,
      email: auth.user_email,
      name: auth.user_name,
      role: auth.user_role,
      business_id: auth.business_id,
      business_slug: auth.business_slug,
      business_name: auth.business_name
    }
  });
}
