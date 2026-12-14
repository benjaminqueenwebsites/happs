import { requireAdmin } from '../../../lib/auth.js';
import { jsonResponse } from '../../../lib/http.js';

export async function onRequestGet(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const { env } = context;
  const businessId = auth.business_id;

  const [catCount, itemCount, promoCount, mediaCount, logsRes, revisionsRes] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS cnt FROM menu_categories WHERE business_id = ?').bind(businessId).first(),
    env.DB.prepare('SELECT COUNT(*) AS cnt FROM menu_items WHERE business_id = ?').bind(businessId).first(),
    env.DB.prepare('SELECT COUNT(*) AS cnt FROM promotions WHERE business_id = ? AND is_active = 1').bind(businessId).first(),
    env.DB.prepare('SELECT COUNT(*) AS cnt FROM media_assets WHERE business_id = ?').bind(businessId).first(),
    env.DB.prepare(
      'SELECT id, user_name, action, section, summary, created_at FROM audit_logs WHERE business_id = ? ORDER BY created_at DESC LIMIT 15'
    ).bind(businessId).all(),
    env.DB.prepare(
      'SELECT id, revision_number, note, published_by_name, created_at FROM site_revisions WHERE business_id = ? ORDER BY revision_number DESC LIMIT 20'
    ).bind(businessId).all()
  ]);

  return jsonResponse({
    business: {
      id: auth.business_id,
      slug: auth.business_slug,
      name: auth.business_name,
      site_status: auth.site_status,
      has_draft_changes: Boolean(auth.has_draft_changes),
      last_published_at: auth.last_published_at,
      last_published_by: auth.last_published_by
    },
    counts: {
      categories: catCount?.cnt || 0,
      menu_items: itemCount?.cnt || 0,
      active_promotions: promoCount?.cnt || 0,
      media_assets: mediaCount?.cnt || 0
    },
    recent_changes: logsRes.results || [],
    revisions: revisionsRes.results || []
  });
}
