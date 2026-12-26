// clivesystems on Cloudflare Workers: static files from public/ (with _headers and _redirects) and the /api/* endpoints.
// The endpoint code lives in functions/ (Pages-style handlers), routed here by path.
import * as site from './functions/api/site.js';
import * as sync from './functions/api/sync.js';
import * as contact from './functions/api/contact.js';
import * as admin from './functions/api/admin/[[path]].js';
import * as clivo from './functions/api/clivo/[[path]].js';

const ROUTES = [
  [/^\/api\/site\/?$/, site], [/^\/api\/sync\/?$/, sync], [/^\/api\/contact\/?$/, contact],
  [/^\/api\/admin\//, admin], [/^\/api\/clivo\//, clivo],
];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    /* one address for the site: www and the old workers.dev name go to clivesystems.online */
    if (url.hostname === 'www.clivesystems.online') { url.hostname = 'clivesystems.online'; return Response.redirect(url.toString(), 301); }
    if (url.pathname.startsWith('/api/')) {
      for (const [re, mod] of ROUTES) {
        if (!re.test(url.pathname)) continue;
        const h = mod['onRequest' + request.method[0] + request.method.slice(1).toLowerCase()] || mod.onRequest;
        try { return await h({ request, env, ctx, params: {} }); }
        catch (e) { return new Response(JSON.stringify({ error: 'server error' }), { status: 500, headers: { 'content-type': 'application/json' } }); }
      }
      return new Response(JSON.stringify({ error: 'not found' }), { status: 404, headers: { 'content-type': 'application/json' } });
    }
    return env.ASSETS.fetch(request);
  },
};
