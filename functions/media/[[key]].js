export async function onRequestGet(context) {
  const parts = context.params.key;
  const key = Array.isArray(parts) ? parts.join('/') : String(parts || '');
  if (!key || key.includes('..')) {
    return new Response('Not Found', { status: 404 });
  }

  const object = await context.env.MEDIA_BUCKET.get(key);
  if (!object) {
    return new Response('Image Not Found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('X-Content-Type-Options', 'nosniff');

  const contentType = headers.get('Content-Type') || 'application/octet-stream';
  if (contentType.includes('svg')) {
    headers.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
  }

  return new Response(object.body, { headers });
}
