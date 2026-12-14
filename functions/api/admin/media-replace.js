import { requireAdmin } from '../../../lib/auth.js';
import { getDraftSiteDocument, logAudit, saveDraftSiteDocument } from '../../../lib/db.js';
import { errorResponse, jsonResponse } from '../../../lib/http.js';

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

function replaceUrlDeep(value, oldUrl, newUrl) {
  if (typeof value === 'string') return value === oldUrl ? newUrl : value;
  if (Array.isArray(value)) return value.map((item) => replaceUrlDeep(item, oldUrl, newUrl));
  if (value && typeof value === 'object') {
    const next = {};
    for (const [k, v] of Object.entries(value)) {
      next[k] = replaceUrlDeep(v, oldUrl, newUrl);
    }
    return next;
  }
  return value;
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

  const mediaId = String(formData.get('id') || '').trim();
  const file = formData.get('file');
  if (!mediaId || !file || typeof file === 'string') {
    return errorResponse('Media id and replacement file are required.', 400);
  }

  const existing = await context.env.DB.prepare(
    'SELECT * FROM media_assets WHERE id = ? AND business_id = ? LIMIT 1'
  ).bind(mediaId, auth.business_id).first();
  if (!existing) return errorResponse('Media asset not found.', 404);

  let mimeType = (file.type || '').toLowerCase();
  let ext = ALLOWED_TYPES.get(mimeType);
  if (!ext && file.name) {
    const fileExt = String(file.name).split('.').pop()?.toLowerCase() || '';
    if (EXT_FALLBACK_MIME[fileExt]) {
      mimeType = EXT_FALLBACK_MIME[fileExt];
      ext = ALLOWED_TYPES.get(mimeType);
    }
  }
  if (!ext) return errorResponse('Unsupported image type.', 400);
  if (file.size > MAX_FILE_BYTES) return errorResponse('Image must be 8 MB or smaller.', 400);

  const newKey = `auth.businessid/{crypto.randomUUID()}.${ext}`;
  const newUrl = `/media/${newKey}`;
  const oldUrl = existing.url;

  const bytes = await file.arrayBuffer();
  await context.env.MEDIA_BUCKET.put(newKey, bytes, { httpMetadata: { contentType: mimeType } });

  try {
    await context.env.MEDIA_BUCKET.delete(existing.r2_key);
  } catch {
    // Ignore missing old key
  }

  await context.env.DB.prepare(
    `UPDATE media_assets SET
      r2_key = ?, url = ?, filename = ?, mime_type = ?, size_bytes = ?, updated_at = datetime('now')
    WHERE id = ? AND business_id = ?`
  )
    .bind(newKey, newUrl, String(file.name || existing.filename).slice(0, 180), mimeType, file.size, mediaId, auth.business_id)
    .run();

  await context.env.DB.prepare('UPDATE menu_items SET image_url = ? WHERE business_id = ? AND image_url = ?')
    .bind(newUrl, auth.business_id, oldUrl)
    .run();

  await context.env.DB.prepare('UPDATE promotions SET image_url = ? WHERE business_id = ? AND image_url = ?')
    .bind(newUrl, auth.business_id, oldUrl)
    .run();

  const draft = await getDraftSiteDocument(context.env, auth.business_id, auth.business_name);
  const updatedContent = replaceUrlDeep(draft.content, oldUrl, newUrl);
  await saveDraftSiteDocument(context.env, auth.business_id, updatedContent, auth.user_name);

  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'replace',
    section: 'Photos & Media',
    summary: `Replaced image file for "${existing.title}".`
  });

  return jsonResponse({ ok: true, url: newUrl, asset_id: mediaId });
}
