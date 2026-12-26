// Shared helpers for the Cloudflare Pages Functions. Everything the site keeps lives in one KV namespace (binding KV)
// under a prefix per job: admin:* (owner and site settings), sync:* (sync-code backups), rl:* (rate limits), contact:*.
export const json = (body, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });

export function store(env, prefix) {
  const kv = env.KV;
  if (!kv) throw new Error('KV binding missing');
  return {
    get: async (k) => { const v = await kv.get(prefix + k); if (v == null) return null; try { return JSON.parse(v); } catch { return null; } },
    set: (k, v, opts) => kv.put(prefix + k, JSON.stringify(v), opts),
    del: (k) => kv.delete(prefix + k),
    list: async (p) => { const out = []; let cursor; do { const r = await kv.list({ prefix: prefix + (p || ''), cursor }); r.keys.forEach((x) => out.push(x.name.slice(prefix.length))); cursor = r.list_complete ? null : r.cursor; } while (cursor); return out; },
  };
}

/* the c-ID sign-in token is checked with the c-ID server, which only answers real website sign-ins */
export async function whoIs(request, env) {
  const h = request.headers.get('authorization') || '';
  if (!/^Bearer [a-f0-9]{48}$/.test(h)) return null;
  let r;
  try { r = await fetch((env.CID_API || 'https://clivedu.me/api') + '/me', { headers: { authorization: h } }); } catch { return { error: 'c-ID server unreachable' }; }
  if (r.status === 401 || r.status === 403) return null;
  if (!r.ok) return { error: 'c-ID server error' };
  const j = await r.json().catch(() => null), u = j && j.user;
  if (!u || !u.id) return null;
  return { uid: String(u.id), cid: String(u.cid || ''), name: String(u.name || u.first || 'Clive orbit').slice(0, 40), avatar: /^[gbn]\d\d$/.test(u.avatar || '') ? u.avatar : null };
}

export const ownerCid = (env) => String(env.CLIVE_OWNER_CID || '777777777777').replace(/\D/g, '');

/* a fixed-window counter; KV keys expire on their own */
export async function limited(env, key, max, sec) {
  try {
    const w = Math.floor(Date.now() / (sec * 1000)), k = 'rl:' + key + '-' + w;
    const n = parseInt((await env.KV.get(k)) || '0', 10);
    if (n >= max) return true;
    await env.KV.put(k, String(n + 1), { expirationTtl: Math.max(60, sec * 2) });
  } catch {}
  return false;
}
