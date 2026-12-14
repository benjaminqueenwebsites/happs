import { requireAdmin } from '../../../lib/auth.js';
import { logAudit, markDraftDirty } from '../../../lib/db.js';
import { errorResponse, jsonResponse, makeId, readJsonBody } from '../../../lib/http.js';

const ALLOWED_TYPES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
  ['image/svg+xml', 'svg'],
  ['image/x-icon', 'ico'],
  ['image/vnd.microsoft.icon', 'ico']
]);

const EXT_FALLBACK_MIME = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon'
};

const MAX_FILE_BYTES = 8 * 1024 * 1024;

export async function onRequestGet(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const res = await context.env.DB.prepare(
    `SELECT id, r2_key, url, filename, mime_type, size_bytes, title, caption, alt_text, role, sort_order, created_at, updated_at
     FROM media_assets WHERE business_id = ? ORDER BY sort_order ASC, created_at DESC`
  ).bind(auth.business_id).all();

  return jsonResponse({ media: res.results || [] });
}

export async function onRequestPost(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  let formData;
  try {
    formData = await context.request.formData();
  } catch {
    return errorResponse('Multipart form data expected.', 400);
  }

  const file = formData.get('file');
  if (!file || typeof file === 'string') return errorResponse('Image file is required.', 400);

  let mimeType = (file.type || '').toLowerCase();
  let ext = ALLOWED_TYPES.get(mimeType);
  if (!ext && file.name) {
    const fileExt = String(file.name).split('.').pop()?.toLowerCase() || '';
    if (EXT_FALLBACK_MIME[fileExt]) {
      mimeType = EXT_FALLBACK_MIME[fileExt];
      ext = ALLOWED_TYPES.get(mimeType);
    }
  }
  if (!ext) return errorResponse('Unsupported image type. Allowed: JPG, PNG, WebP, GIF, SVG, ICO.', 400);
  if (file.size > MAX_FILE_BYTES) return errorResponse('Image must be 8 MB or smaller.', 400);

  const id = makeId('img');
  const r2Key = `auth.businessid/{crypto.randomUUID()}.${ext}`;
  const publicUrl = `/media/${r2Key}`;
  const title = String(formData.get('title') || file.name || 'Uploaded Image').trim().slice(0, 120);
  const caption = String(formData.get('caption') || '').trim().slice(0, 300);
  const altText = String(formData.get('alt_text') || title).trim().slice(0, 200);
  const role = String(formData.get('role') || 'gallery').trim();

  const bytes = await file.arrayBuffer();
  await context.env.MEDIA_BUCKET.put(r2Key, bytes, { httpMetadata: { contentType: mimeType } });

  await context.env.DB.prepare(
    `INSERT INTO media_assets (
      id, business_id, r2_key, url, filename, mime_type, size_bytes, title, caption, alt_text, role
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(id, auth.business_id, r2Key, publicUrl, String(file.name || `image.${ext}`).slice(0, 180), mimeType, file.size, title, caption, altText, role)
    .run();

  await markDraftDirty(context.env, auth.business_id);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'upload',
    section: 'Photos & Media',
    summary: `Uploaded image "title"({role}).`
  });

  const asset = await context.env.DB.prepare('SELECT * FROM media_assets WHERE id = ?').bind(id).first();
  return jsonResponse({ asset }, 201);
}

export async function onRequestPut(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const body = await readJsonBody(context.request);
  if (!body || !body.id) return errorResponse('Media asset id is required.', 400);

  const existing = await context.env.DB.prepare(
    'SELECT * FROM media_assets WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(body.id, auth.business_id).first();
  if (!existing) return errorResponse('Media asset not found.', 404);

  await context.env.DB.prepare(
    `UPDATE media_assets SET
      title = ?, caption = ?, alt_text = ?, role = ?, sort_order = ?, updated_at = datetime('now')
    WHERE id = ? AND business_id = ?`
  )
    .bind(
      String(body.title ?? existing.title).trim(),
      String(body.caption ?? existing.caption).trim(),
      String(body.alt_text ?? existing.alt_text).trim(),
      String(body.role ?? existing.role).trim(),
      Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : existing.sort_order,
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
    section: 'Photos & Media',
    summary: `Updated image details for "${String(body.title ?? existing.title)}".`
  });

  return jsonResponse({ ok: true });
}

export async function onRequestDelete(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const id = new URL(context.request.url).searchParams.get('id');
  if (!id) return errorResponse('Media asset id is required.', 400);

  const existing = await context.env.DB.prepare(
    'SELECT id, r2_key, title FROM media_assets WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(id, auth.business_id).first();
  if (!existing) return errorResponse('Media asset not found.', 404);

  try {
    await context.env.MEDIA_BUCKET.delete(existing.r2_key);
  } catch {
    // Proceed even if object absent
  }

  await context.env.DB.prepare('DELETE FROM media_assets WHERE id = ? AND business_id = ?')
    .bind(id, auth.business_id)
    .run();

  await markDraftDirty(context.env, auth.business_id);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'delete',
    section: 'Photos & Media',
    summary: `Deleted image "${existing.title}".`
  });

  return jsonResponse({ ok: true });
}
