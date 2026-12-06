// Local draft only. Not published. API_ORIGIN must be the approved HTTPS tunnel origin.
const dynamicPath = path => path === '/api' || path.startsWith('/api/') || path === '/socket.io' || path.startsWith('/socket.io/') || ['/images/blogs/', '/images/events/', '/images/partners/'].some(prefix => path.startsWith(prefix));
export default {
  async fetch(request, env) {
    const incoming = new URL(request.url);
    if (!dynamicPath(incoming.pathname)) return env.ASSETS.fetch(request);
    let origin;
    try {
      origin = new URL(env.API_ORIGIN);
      if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash || origin.origin === incoming.origin) throw Error('Invalid origin');
    } catch { return new Response('Backend connectivity is not configured.', { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
    const destination = new URL(incoming.pathname + incoming.search, origin);
    const headers = new Headers(request.headers);
    headers.delete('host');
    headers.set('Cache-Control', 'no-store');
    headers.set('X-Forwarded-Proto', incoming.protocol.slice(0, -1));
    headers.set('X-Forwarded-Host', incoming.host);
    const upstream = new Request(destination, request);
    const forwarded = new Request(upstream, { headers, cache: 'no-store', redirect: 'manual' });
    const response = await fetch(forwarded, { cf: { cacheEverything: false, cacheTtl: 0 } });
    // Return the original upgrade response and its WebSocket object unchanged.
    if (response.status === 101) return response;
    const outgoing = new Headers(response.headers);
    for (const header of ['Cache-Control', 'CDN-Cache-Control', 'Cloudflare-CDN-Cache-Control']) outgoing.set(header, 'no-store');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers: outgoing });
  }
};
