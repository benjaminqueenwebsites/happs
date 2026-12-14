import { getAuthenticatedSession } from '../../../lib/auth.js';
import {
  compileDraftBundle,
  filterActivePromotions,
  resolvePublicBusiness
} from '../../../lib/db.js';
import { mergeWithDefaults } from '../../../lib/defaults.js';
import { errorResponse, jsonResponse } from '../../../lib/http.js';

export async function onRequestGet(context) {
  const { env, request } = context;
  const url = new URL(request.url);
  const wantPreview = url.searchParams.get('preview') === '1';

  const business = await resolvePublicBusiness(env, request.url);
  if (!business) {
    return errorResponse('Website not configured yet.', 404);
  }

  if (wantPreview) {
    const auth = await getAuthenticatedSession(env, request);
    if (auth && auth.business_id === business.id) {
      const draftBundle = await compileDraftBundle(env, business.id, business.name);
      return jsonResponse({
        status: 'preview',
        is_preview: true,
        business_id: business.id,
        business_slug: business.slug,
        last_published_at: business.last_published_at,
        ...draftBundle,
        promotions: filterActivePromotions(draftBundle.promotions)
      });
    }
  }

  if (business.site_status === 'unpublished') {
    return jsonResponse({
      status: 'unpublished',
      is_preview: false,
      business_name: business.name,
      phone: '(215) 739-6542',
      address: '1862 Frankford Ave, Philadelphia, PA 19125'
    });
  }

  const publishedRow = await env.DB.prepare(
    "SELECT content_json, updated_at FROM site_documents WHERE business_id = ? AND doc_key = 'published' LIMIT 1"
  )
    .bind(business.id)
    .first();

  if (!publishedRow) {
    const fallback = mergeWithDefaults({}, business.name);
    return jsonResponse({
      status: 'published',
      is_preview: false,
      business_id: business.id,
      business_slug: business.slug,
      last_published_at: business.last_published_at,
      site: fallback,
      categories: [],
      items: [],
      promotions: [],
      gallery: []
    });
  }

  let parsed = {};
  try {
    parsed = JSON.parse(publishedRow.content_json);
  } catch {
    parsed = {};
  }

  return jsonResponse({
    status: 'published',
    is_preview: false,
    business_id: business.id,
    business_slug: business.slug,
    last_published_at: business.last_published_at || publishedRow.updated_at,
    site: mergeWithDefaults(parsed.site || parsed, business.name),
    categories: Array.isArray(parsed.categories) ? parsed.categories.filter((c) => c.is_visible !== 0) : [],
    items: Array.isArray(parsed.items) ? parsed.items : [],
    promotions: filterActivePromotions(Array.isArray(parsed.promotions) ? parsed.promotions : []),
    gallery: Array.isArray(parsed.gallery) ? parsed.gallery : []
  });
}
