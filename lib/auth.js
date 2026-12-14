import { generateSessionToken, sha256Hex } from './crypto.js';
import { buildCookie, errorResponse, parseCookies, verifySameOrigin } from './http.js';

export const SESSION_COOKIE_NAME = 'happs_cms_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export async function createSession(env, user, request) {
  const rawToken = generateSessionToken();
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
  const userAgent = (request.headers.get('User-Agent') || '').slice(0, 250);

  await env.DB.prepare(
    'INSERT INTO sessions (id, user_id, business_id, expires_at, user_agent) VALUES (?, ?, ?, ?, ?)'
  )
    .bind(tokenHash, user.id, user.business_id, expiresAt, userAgent)
    .run();

  await env.DB.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?")
    .bind(user.id)
    .run();

  const cookie = buildCookie(SESSION_COOKIE_NAME, rawToken, request.url, SESSION_TTL_SECONDS);
  return { cookie, expiresAt };
}

export async function getAuthenticatedSession(env, request) {
  const cookies = parseCookies(request.headers.get('Cookie'));
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken || rawToken.length < 32) return null;

  const tokenHash = await sha256Hex(rawToken);
  const row = await env.DB.prepare(
    `SELECT
       s.id AS session_id,
       s.expires_at AS session_expires_at,
       u.id AS user_id,
       u.email AS user_email,
       u.name AS user_name,
       u.role AS user_role,
       u.is_active AS user_active,
       b.id AS business_id,
       b.slug AS business_slug,
       b.name AS business_name,
       b.site_status AS site_status,
       b.has_draft_changes AS has_draft_changes,
       b.last_published_at AS last_published_at,
       b.last_published_by AS last_published_by
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     JOIN businesses b ON b.id = s.business_id
     WHERE s.id = ?
     LIMIT 1`
  )
    .bind(tokenHash)
    .first();

  if (!row || !row.user_active) return null;
  if (new Date(row.session_expires_at).getTime() <= Date.now()) {
    await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(tokenHash).run();
    return null;
  }
  return row;
}

export async function destroySession(env, request) {
  const cookies = parseCookies(request.headers.get('Cookie'));
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (rawToken) {
    const tokenHash = await sha256Hex(rawToken);
    await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(tokenHash).run();
  }
  return buildCookie(SESSION_COOKIE_NAME, '', request.url, 0);
}

export async function requireAdmin(context) {
  if (!verifySameOrigin(context.request)) {
    return { error: errorResponse('Cross-origin request blocked.', 403) };
  }
  const auth = await getAuthenticatedSession(context.env, context.request);
  if (!auth) {
    return { error: errorResponse('Authentication required.', 401) };
  }
  return { auth };
}
