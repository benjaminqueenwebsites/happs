import { requireAdmin } from '../../../lib/auth.js';
import { logAudit, markDraftDirty } from '../../../lib/db.js';
import { errorResponse, jsonResponse, makeId, readJsonBody } from '../../../lib/http.js';

export async function onRequestGet(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const res = await context.env.DB.prepare(
    `SELECT id, title, promo_type, description, badge_text, price_note, image_url,
            starts_at, expires_at, is_active, show_on_home, show_on_menu, sort_order, updated_at
     FROM promotions WHERE business_id = ? ORDER BY sort_order ASC, created_at DESC`
  ).bind(auth.business_id).all();

  return jsonResponse({ promotions: res.results || [] });
}

export async function onRequestPost(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const body = await readJsonBody(context.request);
  if (!body) return errorResponse('Invalid JSON payload.', 400);

  const title = String(body.title || '').trim();
  if (!title) return errorResponse('Promotion title is required.', 400);

  const maxRow = await context.env.DB.prepare(
    'SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM promotions WHERE business_id = ?'
  ).bind(auth.business_id).first();

  const id = makeId('promo');
  await context.env.DB.prepare(
    `INSERT INTO promotions (
      id, business_id, title, promo_type, description, badge_text, price_note,
      image_url, starts_at, expires_at, is_active, show_on_home, show_on_menu, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      auth.business_id,
      title,
      String(body.promo_type || 'daily_special'),
      String(body.description || '').trim(),
      String(body.badge_text || '').trim(),
      String(body.price_note || '').trim(),
      String(body.image_url || '').trim(),
      body.starts_at ? String(body.starts_at).trim() : null,
      body.expires_at ? String(body.expires_at).trim() : null,
      body.is_active === false || body.is_active === 0 ? 0 : 1,
      body.show_on_home === false || body.show_on_home === 0 ? 0 : 1,
      body.show_on_menu === false || body.show_on_menu === 0 ? 0 : 1,
      (maxRow?.max_order || 0) + 1
    )
    .run();

  await markDraftDirty(context.env, auth.business_id);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'create',
    section: 'Promotions',
    summary: `Added promotion "${title}".`
  });

  return jsonResponse({ ok: true, id }, 201);
}

export async function onRequestPut(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const body = await readJsonBody(context.request);
  if (!body || !body.id) return errorResponse('Promotion id is required.', 400);

  const existing = await context.env.DB.prepare(
    'SELECT * FROM promotions WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(body.id, auth.business_id).first();
  if (!existing) return errorResponse('Promotion not found.', 404);

  const title = String(body.title ?? existing.title).trim();
  if (!title) return errorResponse('Promotion title cannot be empty.', 400);

  await context.env.DB.prepare(
    `UPDATE promotions SET
      title = ?, promo_type = ?, description = ?, badge_text = ?, price_note = ?,
      image_url = ?, starts_at = ?, expires_at = ?, is_active = ?,
      show_on_home = ?, show_on_menu = ?, updated_at = datetime('now')
    WHERE id = ? AND business_id = ?`
  )
    .bind(
      title,
      String(body.promo_type ?? existing.promo_type),
      String(body.description ?? existing.description).trim(),
      String(body.badge_text ?? existing.badge_text).trim(),
      String(body.price_note ?? existing.price_note).trim(),
      String(body.image_url ?? existing.image_url).trim(),
      body.starts_at !== undefined ? (body.starts_at ? String(body.starts_at).trim() : null) : existing.starts_at,
      body.expires_at !== undefined ? (body.expires_at ? String(body.expires_at).trim() : null) : existing.expires_at,
      body.is_active !== undefined ? (body.is_active ? 1 : 0) : existing.is_active,
      body.show_on_home !== undefined ? (body.show_on_home ? 1 : 0) : existing.show_on_home,
      body.show_on_menu !== undefined ? (body.show_on_menu ? 1 : 0) : existing.show_on_menu,
      body.id,
      auth.business_id
    )
    .run();

  await markDraftDirty(context.env, auth.business_id);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'update',
    section: 'Promotions',
    summary: `Updated promotion "${title}".`
  });

  return jsonResponse({ ok: true });
}

export async function onRequestDelete(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const id = new URL(context.request.url).searchParams.get('id');
  if (!id) return errorResponse('Promotion id is required.', 400);

  const existing = await context.env.DB.prepare(
    'SELECT id, title FROM promotions WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(id, auth.business_id).first();
  if (!existing) return errorResponse('Promotion not found.', 404);

  await context.env.DB.prepare('DELETE FROM promotions WHERE id = ? AND business_id = ?')
    .bind(id, auth.business_id)
    .run();

  await markDraftDirty(context.env, auth.business_id);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'delete',
    section: 'Promotions',
    summary: `Deleted promotion "${existing.title}".`
  });

  return jsonResponse({ ok: true });
}
