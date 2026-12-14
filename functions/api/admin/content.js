import { requireAdmin } from '../../../lib/auth.js';
import { getDraftSiteDocument, logAudit, saveDraftSiteDocument } from '../../../lib/db.js';
import { mergeWithDefaults } from '../../../lib/defaults.js';
import { errorResponse, jsonResponse, readJsonBody } from '../../../lib/http.js';

export async function onRequestGet(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const draft = await getDraftSiteDocument(context.env, auth.business_id, auth.business_name);
  return jsonResponse({
    content: draft.content,
    updated_at: draft.updated_at,
    updated_by: draft.updated_by
  });
}

export async function onRequestPut(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const body = await readJsonBody(context.request);
  if (!body || typeof body.content !== 'object') {
    return errorResponse('Valid content object is required.', 400);
  }

  const sanitized = mergeWithDefaults(body.content, auth.business_name);
  const newName = String(sanitized.business.name || auth.business_name).trim().slice(0, 120);
  if (newName) {
    sanitized.business.name = newName;
    await context.env.DB.prepare('UPDATE businesses SET name = ? WHERE id = ?')
      .bind(newName, auth.business_id)
      .run();
  }

  await saveDraftSiteDocument(context.env, auth.business_id, sanitized, auth.user_name);

  const sectionLabel = String(body.section || 'Website Content').slice(0, 60);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'save_draft',
    section: sectionLabel,
    summary: `Saved draft changes in ${sectionLabel}.`
  });

  return jsonResponse({ ok: true, content: sanitized });
}
