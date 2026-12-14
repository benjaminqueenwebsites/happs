import { mergeWithDefaults } from './defaults.js';
import { makeId } from './http.js';

export async function resolvePublicBusiness(env, requestUrl) {
  const url = new URL(requestUrl);
  const slugParam = (url.searchParams.get('site') || '').trim().toLowerCase();
  const host = url.hostname.toLowerCase();

  let biz = null;
  if (slugParam) {
    biz = await env.DB.prepare('SELECT * FROM businesses WHERE slug = ? LIMIT 1')
      .bind(slugParam)
      .first();
  }
  if (!biz && host) {
    biz = await env.DB.prepare('SELECT * FROM businesses WHERE primary_domain = ? LIMIT 1')
      .bind(host)
      .first();
  }
  if (!biz) {
    biz = await env.DB.prepare("SELECT * FROM businesses WHERE slug = 'happs' LIMIT 1").first();
  }
  if (!biz) {
    biz = await env.DB.prepare('SELECT * FROM businesses ORDER BY created_at ASC LIMIT 1').first();
  }
  return biz;
}

export async function getDraftSiteDocument(env, businessId, businessName) {
  const row = await env.DB.prepare(
    "SELECT content_json, updated_at, updated_by FROM site_documents WHERE business_id = ? AND doc_key = 'draft' LIMIT 1"
  )
    .bind(businessId)
    .first();

  let parsed = {};
  if (row?.content_json) {
    try {
      parsed = JSON.parse(row.content_json);
    } catch {
      parsed = {};
    }
  }
  return {
    content: mergeWithDefaults(parsed, businessName),
    updated_at: row?.updated_at || null,
    updated_by: row?.updated_by || null
  };
}

export async function saveDraftSiteDocument(env, businessId, content, userName) {
  const id = makeId('doc');
  const serialized = JSON.stringify(content);
  await env.DB.prepare(
    `INSERT INTO site_documents (id, business_id, doc_key, content_json, updated_at, updated_by)
     VALUES (?, ?, 'draft', ?, datetime('now'), ?)
     ON CONFLICT(business_id, doc_key) DO UPDATE SET
       content_json = excluded.content_json,
       updated_at = datetime('now'),
       updated_by = excluded.updated_by`
  )
    .bind(id, businessId, serialized, userName)
    .run();

  await markDraftDirty(env, businessId);
}

export async function markDraftDirty(env, businessId) {
  await env.DB.prepare(
    "UPDATE businesses SET has_draft_changes = 1, updated_at = datetime('now') WHERE id = ?"
  )
    .bind(businessId)
    .run();
}

export async function compileDraftBundle(env, businessId, businessName) {
  const { content } = await getDraftSiteDocument(env, businessId, businessName);

  const categoriesRes = await env.DB.prepare(
    'SELECT id, name, slug, description, sort_order, is_visible FROM menu_categories WHERE business_id = ? ORDER BY sort_order ASC, name ASC'
  )
    .bind(businessId)
    .all();

  const itemsRes = await env.DB.prepare(
    `SELECT id, category_id, name, description, price_cents, price_label, image_url, media_id,
            dietary_labels, is_available, is_featured, is_special, special_badge, sort_order
     FROM menu_items WHERE business_id = ? ORDER BY sort_order ASC, name ASC`
  )
    .bind(businessId)
    .all();

  const promosRes = await env.DB.prepare(
    `SELECT id, title, promo_type, description, badge_text, price_note, image_url,
            starts_at, expires_at, is_active, show_on_home, show_on_menu, sort_order
     FROM promotions WHERE business_id = ? ORDER BY sort_order ASC, created_at DESC`
  )
    .bind(businessId)
    .all();

  const galleryRes = await env.DB.prepare(
    `SELECT id, url, title, caption, alt_text, role, sort_order
     FROM media_assets WHERE business_id = ? AND role = 'gallery'
     ORDER BY sort_order ASC, created_at DESC`
  )
    .bind(businessId)
    .all();

  const items = (itemsRes.results || []).map((row) => {
    let labels = [];
    try {
      labels = JSON.parse(row.dietary_labels || '[]');
      if (!Array.isArray(labels)) labels = [];
    } catch {
      labels = [];
    }
    return { ...row, dietary_labels: labels };
  });

  return {
    site: content,
    categories: categoriesRes.results || [],
    items,
    promotions: promosRes.results || [],
    gallery: galleryRes.results || []
  };
}

export function filterActivePromotions(promotions) {
  const today = new Date().toISOString().slice(0, 10);
  return (promotions || []).filter((p) => {
    if (!p.is_active) return false;
    if (p.starts_at && p.starts_at > today) return false;
    if (p.expires_at && p.expires_at < today) return false;
    return true;
  });
}

export async function logAudit(env, { businessId, userId = null, userName = 'Owner', action, section, summary }) {
  try {
    await env.DB.prepare(
      'INSERT INTO audit_logs (id, business_id, user_id, user_name, action, section, summary) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
      .bind(makeId('aud'), businessId, userId, userName, action, section, summary)
      .run();
  } catch {
    // Non-blocking audit logging
  }
}

export function formatPriceFromCents(cents) {
  const num = Number(cents);
  if (!Number.isFinite(num) || num < 0) return '$0.00';
  return `$${(num / 100).toFixed(2)}`;
}

export function parsePriceToCents(input) {
  if (typeof input === 'number' && Number.isFinite(input)) {
    return Math.max(0, Math.round(input * 100));
  }
  const cleaned = String(input || '').replace(/[^0-9.]/g, '');
  const parsed = parseFloat(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.round(parsed * 100);
}
