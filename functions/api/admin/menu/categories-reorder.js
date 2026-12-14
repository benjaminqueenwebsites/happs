import { requireAdmin } from '../../../../lib/auth.js';
import { logAudit, markDraftDirty } from '../../../../lib/db.js';
import { errorResponse, jsonResponse, readJsonBody } from '../../../../lib/http.js';

export async function onRequestPost(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const body = await readJsonBody(context.request);
  if (!body || !Array.isArray(body.ordered_ids)) {
    return errorResponse('ordered_ids array is required.', 400);
  }

  const statements = body.ordered_ids.map((id, idx) =>
    context.env.DB.prepare(
      "UPDATE menu_categories SET sort_order = ?, updated_at = datetime('now') WHERE id = ? AND business_id = ?"
    ).bind(idx + 1, String(id), auth.business_id)
  );
  if (statements.length > 0) await context.env.DB.batch(statements);

  await markDraftDirty(context.env, auth.business_id);
  await logAudit(context.env, {
    businessId: auth.business_id,
    userId: auth.user_id,
    userName: auth.user_name,
    action: 'reorder',
    section: 'Menu Management',
    summary: 'Reordered menu categories.'
  });

  return jsonResponse({ ok: true });
}
