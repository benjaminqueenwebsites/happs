import { createSession } from '../../../lib/auth.js';
import { verifyPassword } from '../../../lib/crypto.js';
import { logAudit } from '../../../lib/db.js';
import { errorResponse, jsonResponse, readJsonBody, verifySameOrigin } from '../../../lib/http.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  if (!verifySameOrigin(request)) return errorResponse('Invalid origin.', 403);

  const body = await readJsonBody(request);
  if (!body) return errorResponse('Invalid JSON payload.', 400);

  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password) return errorResponse('Email and password are required.', 400);

  const user = await env.DB.prepare(
    'SELECT id, business_id, email, name, role, password_hash, password_salt, is_active FROM users WHERE email = ? LIMIT 1'
  )
    .bind(email)
    .first();

  if (!user || !user.is_active) return errorResponse('Invalid email or password.', 401);

  const valid = await verifyPassword(password, user.password_hash, user.password_salt);
  if (!valid) return errorResponse('Invalid email or password.', 401);

  const { cookie } = await createSession(env, user, request);

  await logAudit(env, {
    businessId: user.business_id,
    userId: user.id,
    userName: user.name,
    action: 'login',
    section: 'Authentication',
    summary: `${user.name} signed in to the CMS.`
  });

  return jsonResponse(
    {
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        business_id: user.business_id
      }
    },
    200,
    { 'Set-Cookie': cookie }
  );
}
