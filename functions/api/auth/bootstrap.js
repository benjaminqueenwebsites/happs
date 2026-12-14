import { hashPassword, timingSafeEqualHex } from '../../../lib/crypto.js';
import { errorResponse, jsonResponse, makeId, readJsonBody, verifySameOrigin } from '../../../lib/http.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  if (!verifySameOrigin(request)) return errorResponse('Invalid origin.', 403);

  if (!env.SETUP_SECRET || String(env.SETUP_SECRET).length < 16) {
    return errorResponse('Initial setup endpoint is disabled (SETUP_SECRET not configured).', 403);
  }

  const countRow = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM users').first();
  if ((countRow?.cnt || 0) > 0) {
    return errorResponse('Owner account already exists. Setup endpoint is locked.', 403);
  }

  const body = await readJsonBody(request);
  if (!body) return errorResponse('Invalid JSON payload.', 400);

  if (!timingSafeEqualHex(String(body.setup_secret || ''), String(env.SETUP_SECRET))) {
    return errorResponse('Invalid setup secret.', 403);
  }

  const email = String(body.email || '').trim().toLowerCase();
  const name = String(body.name || 'Owner').trim();
  const password = String(body.password || '');
  const businessSlug = String(body.business_slug || 'happs').trim().toLowerCase();

  if (!email || !email.includes('@')) return errorResponse('A valid email address is required.', 400);
  if (password.length < 10) return errorResponse('Password must be at least 10 characters long.', 400);

  const biz = await env.DB.prepare('SELECT id FROM businesses WHERE slug = ? LIMIT 1')
    .bind(businessSlug)
    .first();
  if (!biz) return errorResponse('Target business not found. Run database migrations first.', 404);

  const { saltHex, hashHex } = await hashPassword(password);
  await env.DB.prepare(
    'INSERT INTO users (id, business_id, email, name, role, password_hash, password_salt, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)'
  )
    .bind(makeId('usr'), biz.id, email, name, 'owner', hashHex, saltHex)
    .run();

  return jsonResponse({ ok: true, message: 'Initial owner account created. You may now log in.' }, 201);
}
