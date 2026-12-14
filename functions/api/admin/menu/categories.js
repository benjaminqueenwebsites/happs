import { requireAdmin } from '../../../../lib/auth.js';
import { logAudit, markDraftDirty } from '../../../../lib/db.js';
import { errorResponse, jsonResponse, makeId, readJsonBody, slugify } from '../../../../lib/http.js';

export async function onRequestGet(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const res = await context.env.DB.prepare(
    'SELECT id, name, slug, description, sort_order, is_visible, updated_at FROM menu_categories WHERE business_id = ? ORDER BY sort_order ASC, name ASC'
  ).bind(auth.business_id).all();

  return jsonResponse({ categories: res.results || [] });
}

export async function onRequestPost(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const body = await readJsonBody(context.request);
  if (!body) return errorResponse('Invalid JSON payload.', 400);

  const name = String(body.name || '').trim();
  if (!name) return errorResponse('Category name is required.', 400);

  const maxRow = await context.env.DB.prepare(
    'SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM menu_categories WHERE business_id = ?'
  ).bind(auth.business_id).first();

  const id = makeId('cat');
  const slug = slugify(name);
  const description = String(body.description || '').trim();
  const isVisible = body.is_visible === false || body.is_visible === 0 ? 0 : 1;
  const sortOrder = (maxRow?.max_order || 0) + 1;

  await context.env.DB.prepare(
    'INSERT INTO menu_categories (id, business_id, name, slug, description, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(id, auth.business_id, name, slug, description, sortOrder, isVisible).run();

  await markDraftDirty(context.env, auth.business_id);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'create',
    section: 'Menu Management',
    summary: `Added menu category "${name}".`
  });

  const created = await context.env.DB.prepare(
    'SELECT id, name, slug, description, sort_order, is_visible FROM menu_categories WHERE id = ? AND business_id = ?'
  ).bind(id, auth.business_id).first();

  return jsonResponse({ category: created }, 201);
}

export async function onRequestPut(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const body = await readJsonBody(context.request);
  if (!body || !body.id) return errorResponse('Category id is required.', 400);

  const existing = await context.env.DB.prepare(
    'SELECT id, name FROM menu_categories WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(body.id, auth.business_id).first();
  if (!existing) return errorResponse('Category not found.', 404);

  const name = String(body.name || existing.name).trim();
  if (!name) return errorResponse('Category name cannot be empty.', 400);

  await context.env.DB.prepare(
    "UPDATE menu_categories SET name = ?, slug = ?, description = ?, is_visible = ?, updated_at = datetime('now') WHERE id = ? AND business_id = ?"
  )
    .bind(
      name,
      slugify(name),
      String(body.description ?? '').trim(),
      body.is_visible === false || body.is_visible === 0 ? 0 : 1,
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
    summary: `Updated menu category "${name}".`
  });

  return jsonResponse({ ok: true });
}

export async function onRequestDelete(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const id = new URL(context.request.url).searchParams.get('id');
  if (!id) return errorResponse('Category id is required.', 400);

  const existing = await context.env.DB.prepare(
    'SELECT id, name FROM menu_categories WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(id, auth.business_id).first();
  if (!existing) return errorResponse('Category not found.', 404);

  await context.env.DB.prepare('DELETE FROM menu_categories WHERE id = ? AND business_id = ?')
    .bind(id, auth.business_id)
    .run();

  await markDraftDirty(context.env, auth.business_id);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'delete',
    section: 'Menu Management',
    summary: `Deleted menu category "${existing.name}" and its items.`
  });

  return jsonResponse({ ok: true });
}
