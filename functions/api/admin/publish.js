import { requireAdmin } from '../../../lib/auth.js';
import { compileDraftBundle, logAudit, saveDraftSiteDocument } from '../../../lib/db.js';
import { mergeWithDefaults } from '../../../lib/defaults.js';
import { errorResponse, jsonResponse, makeId, readJsonBody } from '../../../lib/http.js';

export async function onRequestPost(context) {
  const { auth, error } = await requireAdmin(context);
  if (error) return error;

  const { env } = context;
  const body = await readJsonBody(context.request);
  if (!body || !body.action) {
    return errorResponse('Action is required (publish, unpublish, republish, restore).', 400);
  }

  const action = String(body.action);

  if (action === 'publish') {
    const bundle = await compileDraftBundle(env, auth.business_id, auth.business_name);
    const serialized = JSON.stringify(bundle);
    const note = String(body.note || 'Published updates').trim().slice(0, 200);

    await env.DB.prepare(
      `INSERT INTO site_documents (id, business_id, doc_key, content_json, updated_at, updated_by)
       VALUES (?, ?, 'published', ?, datetime('now'), ?)
       ON CONFLICT(business_id, doc_key) DO UPDATE SET
         content_json = excluded.content_json,
         updated_at = datetime('now'),
         updated_by = excluded.updated_by`
    ).bind(makeId('doc'), auth.business_id, serialized, auth.user_name).run();

    const maxRev = await env.DB.prepare(
      'SELECT COALESCE(MAX(revision_number), 0) AS max_rev FROM site_revisions WHERE business_id = ?'
    ).bind(auth.business_id).first();

    const nextRev = (maxRev?.max_rev || 0) + 1;
    await env.DB.prepare(
      'INSERT INTO site_revisions (id, business_id, revision_number, note, snapshot_json, published_by_name) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(makeId('rev'), auth.business_id, nextRev, note, serialized, auth.user_name).run();

    await env.DB.prepare(
      "UPDATE businesses SET site_status = 'published', has_draft_changes = 0, last_published_at = datetime('now'), last_published_by = ?, updated_at = datetime('now') WHERE id = ?"
    ).bind(auth.user_name, auth.business_id).run();

    await logAudit(env, {
      businessId: auth.business_id,
      userId: auth.user_id,
      userName: auth.user_name,
      action: 'publish',
      section: 'Publishing',
      summary: `Published revision #${nextRev}: ${note}`
    });

    return jsonResponse({ ok: true, revision_number: nextRev, site_status: 'published' });
  }

  if (action === 'unpublish') {
    await env.DB.prepare(
      "UPDATE businesses SET site_status = 'unpublished', updated_at = datetime('now') WHERE id = ?"
    ).bind(auth.business_id).run();

    await logAudit(env, {
      businessId: auth.business_id,
      userId: auth.user_id,
      userName: auth.user_name,
      action: 'unpublish',
      section: 'Publishing',
      summary: 'Took the public website offline (unpublished).'
    });

    return jsonResponse({ ok: true, site_status: 'unpublished' });
  }

  if (action === 'republish') {
    await env.DB.prepare(
      "UPDATE businesses SET site_status = 'published', updated_at = datetime('now') WHERE id = ?"
    ).bind(auth.business_id).run();

    await logAudit(env, {
      businessId: auth.business_id,
      userId: auth.user_id,
      userName: auth.user_name,
      action: 'republish',
      section: 'Publishing',
      summary: 'Made the public website live again.'
    });

    return jsonResponse({ ok: true, site_status: 'published' });
  }

  if (action === 'restore') {
    const revId = String(body.revision_id || '').trim();
    if (!revId) return errorResponse('revision_id is required.', 400);

    const rev = await env.DB.prepare(
      'SELECT * FROM site_revisions WHERE id = ? AND business_id = ? LIMIT 1'
    ).bind(revId, auth.business_id).first();
    if (!rev) return errorResponse('Revision not found.', 404);

    let snapshot;
    try {
      snapshot = JSON.parse(rev.snapshot_json);
    } catch {
      return errorResponse('Corrupted revision snapshot.', 500);
    }

    const restoredSite = mergeWithDefaults(snapshot.site || {}, auth.business_name);
    await saveDraftSiteDocument(env, auth.business_id, restoredSite, auth.user_name);

    const statements = [
      env.DB.prepare('DELETE FROM menu_items WHERE business_id = ?').bind(auth.business_id),
      env.DB.prepare('DELETE FROM menu_categories WHERE business_id = ?').bind(auth.business_id),
      env.DB.prepare('DELETE FROM promotions WHERE business_id = ?').bind(auth.business_id)
    ];

    for (const c of snapshot.categories || []) {
      statements.push(
        env.DB.prepare(
          'INSERT INTO menu_categories (id, business_id, name, slug, description, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).bind(c.id, auth.business_id, c.name, c.slug, c.description || '', c.sort_order || 0, c.is_visible ? 1 : 0)
      );
    }

    for (const item of snapshot.items || []) {
      statements.push(
        env.DB.prepare(
          `INSERT INTO menu_items (
            id, business_id, category_id, name, description, price_cents, price_label,
            image_url, media_id, dietary_labels, is_available, is_featured, is_special, special_badge, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          item.id, auth.business_id, item.category_id, item.name, item.description || '',
          item.price_cents || 0, item.price_label || '$0.00', item.image_url || '',
          item.media_id || null,
          JSON.stringify(Array.isArray(item.dietary_labels) ? item.dietary_labels : []),
          item.is_available ? 1 : 0, item.is_featured ? 1 : 0, item.is_special ? 1 : 0,
          item.special_badge || '', item.sort_order || 0
        )
      );
    }

    for (const p of snapshot.promotions || []) {
      statements.push(
        env.DB.prepare(
          `INSERT INTO promotions (
            id, business_id, title, promo_type, description, badge_text, price_note,
            image_url, starts_at, expires_at, is_active, show_on_home, show_on_menu, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          p.id, auth.business_id, p.title, p.promo_type || 'daily_special', p.description || '',
          p.badge_text || '', p.price_note || '', p.image_url || '',
          p.starts_at || null, p.expires_at || null, p.is_active ? 1 : 0,
          p.show_on_home ? 1 : 0, p.show_on_menu ? 1 : 0, p.sort_order || 0
        )
      );
    }

    await env.DB.batch(statements);

    await logAudit(env, {
      businessId: auth.business_id,
      userId: auth.user_id,
      userName: auth.user_name,
      action: 'restore',
      section: 'Publishing',
      summary: `Restored revision #${rev.revision_number} into draft. Click Publish to make live.`
    });

    return jsonResponse({ ok: true, restored_revision: rev.revision_number });
  }

  return errorResponse('Unsupported action.', 400);
}
