import { requireAdmin } from '../../../../lib/auth.js';
import { formatPriceFromCents, logAudit, markDraftDirty, parsePriceToCents } from '../../../../lib/db.js';
import { errorResponse, jsonResponse, makeId, readJsonBody } from '../../../../lib/http.js';

export async function onRequestGet(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const res = await context.env.DB.prepare(
    `SELECT id, category_id, name, description, price_cents, price_label, image_url, media_id,
            dietary_labels, is_available, is_featured, is_special, special_badge, sort_order, updated_at
     FROM menu_items WHERE business_id = ? ORDER BY sort_order ASC, name ASC`
  ).bind(auth.business_id).all();

  const items = (res.results || []).map((row) => {
    let labels = [];
    try {
      labels = JSON.parse(row.dietary_labels || '[]');
      if (!Array.isArray(labels)) labels = [];
    } catch {
      labels = [];
    }
    return { ...row, dietary_labels: labels };
  });

  return jsonResponse({ items });
}

export async function onRequestPost(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const body = await readJsonBody(context.request);
  if (!body) return errorResponse('Invalid JSON payload.', 400);

  const name = String(body.name || '').trim();
  const categoryId = String(body.category_id || '').trim();
  if (!name || !categoryId) return errorResponse('Item name and category are required.', 400);

  const cat = await context.env.DB.prepare(
    'SELECT id FROM menu_categories WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(categoryId, auth.business_id).first();
  if (!cat) return errorResponse('Selected category does not exist.', 404);

  const maxRow = await context.env.DB.prepare(
    'SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM menu_items WHERE business_id = ? AND category_id = ?'
  ).bind(auth.business_id, categoryId).first();

  const priceCents = parsePriceToCents(body.price ?? body.price_label ?? body.price_cents ?? 0);
  const priceLabel = formatPriceFromCents(priceCents);
  const labels = Array.isArray(body.dietary_labels)
    ? body.dietary_labels.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const id = makeId('item');
  await context.env.DB.prepare(
    `INSERT INTO menu_items (
      id, business_id, category_id, name, description, price_cents, price_label,
      image_url, media_id, dietary_labels, is_available, is_featured, is_special, special_badge, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      auth.business_id,
      categoryId,
      name,
      String(body.description || '').trim(),
      priceCents,
      priceLabel,
      String(body.image_url || '').trim(),
      body.media_id ? String(body.media_id) : null,
      JSON.stringify(labels),
      body.is_available === false || body.is_available === 0 ? 0 : 1,
      body.is_featured ? 1 : 0,
      body.is_special ? 1 : 0,
      String(body.special_badge || '').trim(),
      (maxRow?.max_order || 0) + 1
    )
    .run();

  await markDraftDirty(context.env, auth.business_id);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'create',
    section: 'Menu Management',
    summary: `Added menu item "name"({priceLabel}).`
  });

  return jsonResponse({ ok: true, id }, 201);
}

export async function onRequestPut(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const body = await readJsonBody(context.request);
  if (!body || !body.id) return errorResponse('Menu item id is required.', 400);

  const existing = await context.env.DB.prepare(
    'SELECT * FROM menu_items WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(body.id, auth.business_id).first();
  if (!existing) return errorResponse('Menu item not found.', 404);

  const categoryId = String(body.category_id || existing.category_id).trim();
  const cat = await context.env.DB.prepare(
    'SELECT id FROM menu_categories WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(categoryId, auth.business_id).first();
  if (!cat) return errorResponse('Target category does not exist.', 404);

  const name = String(body.name ?? existing.name).trim();
  if (!name) return errorResponse('Item name cannot be empty.', 400);

  const priceCents =
    body.price !== undefined || body.price_label !== undefined
      ? parsePriceToCents(body.price ?? body.price_label)
      : existing.price_cents;
  const priceLabel = formatPriceFromCents(priceCents);

  let labels = [];
  if (Array.isArray(body.dietary_labels)) {
    labels = body.dietary_labels.map((s) => String(s).trim()).filter(Boolean);
  } else {
    try {
      labels = JSON.parse(existing.dietary_labels || '[]');
    } catch {
      labels = [];
    }
  }

  await context.env.DB.prepare(
    `UPDATE menu_items SET
      category_id = ?, name = ?, description = ?, price_cents = ?, price_label = ?,
      image_url = ?, media_id = ?, dietary_labels = ?, is_available = ?, is_featured = ?,
      is_special = ?, special_badge = ?, updated_at = datetime('now')
    WHERE id = ? AND business_id = ?`
  )
    .bind(
      categoryId,
      name,
      String(body.description ?? existing.description).trim(),
      priceCents,
      priceLabel,
      String(body.image_url ?? existing.image_url).trim(),
      body.media_id !== undefined ? (body.media_id ? String(body.media_id) : null) : existing.media_id,
      JSON.stringify(labels),
      body.is_available !== undefined ? (body.is_available ? 1 : 0) : existing.is_available,
      body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : existing.is_featured,
      body.is_special !== undefined ? (body.is_special ? 1 : 0) : existing.is_special,
      String(body.special_badge ?? existing.special_badge).trim(),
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
    section: 'Menu Management',
    summary: `Updated menu item "${name}".`
  });

  return jsonResponse({ ok: true });
}

export async function onRequestDelete(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const id = new URL(context.request.url).searchParams.get('id');
  if (!id) return errorResponse('Item id is required.', 400);

  const existing = await context.env.DB.prepare(
    'SELECT id, name FROM menu_items WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(id, auth.business_id).first();
  if (!existing) return errorResponse('Menu item not found.', 404);

  await context.env.DB.prepare('DELETE FROM menu_items WHERE id = ? AND business_id = ?')
    .bind(id, auth.business_id)
    .run();

  await markDraftDirty(context.env, auth.business_id);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'delete',
    section: 'Menu Management',
    summary: `Deleted menu item "${existing.name}".`
  });

  return jsonResponse({ ok: true });
}
