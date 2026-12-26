// Clivo sign-in bridge: c-ID -> Supabase.
// GET  /api/clivo/config    public: the Supabase project address and its public (anon/publishable) key
// POST /api/clivo/session   Bearer <c-ID token>: checks the c-ID, makes sure it has a Clivo account and profile,
//                           gives that account a fresh one-time password and returns it for an immediate sign-in.
// POST /api/clivo/turn      short-lived TURN relays for calls (Cloudflare Realtime), when CF_TURN_KEY_ID and CF_TURN_API_TOKEN are set.
// Environment: SUPABASE_URL, SUPABASE_ANON_KEY (or SUPABASE_PUBLISHABLE_KEY), SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY, a secret).
import { json, store, whoIs, ownerCid, limited } from '../../_lib.js';

function randomPassword() { const b = new Uint8Array(24); crypto.getRandomValues(b); return 'C' + [...b].map((x) => x.toString(16).padStart(2, '0')).join('') + '!x9'; }

export async function onRequest({ request, env }) {
  const URL_ = String(env.SUPABASE_URL || '').replace(/\/$/, ''), ANON = env.SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY || '', SECRET = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY || '';
  const path = new URL(request.url).pathname.replace(/\/$/, '');
  const ready = !!(URL_ && ANON && SECRET);
  function adminHeaders(extra) {
    const h = Object.assign({ apikey: SECRET, 'content-type': 'application/json' }, extra || {});
    if (SECRET.startsWith('eyJ')) h.authorization = 'Bearer ' + SECRET;   // legacy service_role keys are JWTs; new sb_secret_ keys go in apikey only
    return h;
  }
  async function sb(p, opts = {}) {
    const r = await fetch(URL_ + p, { method: opts.method || 'GET', headers: adminHeaders(opts.headers), body: opts.body ? JSON.stringify(opts.body) : undefined });
    const text = await r.text(); let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    return { ok: r.ok, status: r.status, data };
  }

  if (path === '/api/clivo/config') return json(ready ? { ready: true, url: URL_, key: ANON } : { ready: false }, 200, 'public, max-age=60');

  if (path === '/api/clivo/turn') {
    const id = env.CF_TURN_KEY_ID, tok = env.CF_TURN_API_TOKEN;
    if (!id || !tok) return json({ iceServers: [] });
    try {
      const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + id + '/credentials/generate-ice-servers', { method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify({ ttl: 86400 }) });
      const j = await r.json();
      return json({ iceServers: j.iceServers ? [].concat(j.iceServers) : [] });
    } catch { return json({ iceServers: [] }); }
  }

  if (path === '/api/clivo/session') {
    if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
    if (!ready) return json({ error: 'Clivo is not connected to its server yet.' }, 503);
    const ip = request.headers.get('cf-connecting-ip') || '?';
    if (await limited(env, 'clivo:' + ip, 120, 600)) return json({ error: 'Too many tries. Wait 10 minutes.' }, 429);
    const who = await whoIs(request, env);
    if (who && who.error) return json({ error: who.error }, 502);
    if (!who) return json({ error: 'Sign in with your c-ID first.' }, 401);

    let owner;
    if (env.CLIVE_OWNER_UID) owner = who.uid === String(env.CLIVE_OWNER_UID);
    else { const o = await store(env, 'admin:').get('owner').catch(() => null); owner = o && o.uid ? o.uid === who.uid : who.cid.replace(/\D/g, '') === ownerCid(env); }
    /* the account e-mail is only an internal name; it keeps the old host so existing Clivo accounts stay the same */
    const password = randomPassword(), email = 'cid' + who.uid.replace(/\D/g, '') + '@clivesystems.netlify.app';
    const found = await sb('/rest/v1/profiles?select=id,banned&cid_uid=eq.' + encodeURIComponent(who.uid));
    if (!found.ok) return json({ error: 'Clivo database is not set up yet.' }, 503);
    let id = found.data && found.data[0] && found.data[0].id;
    if (id) {
      const up = await sb('/auth/v1/admin/users/' + id, { method: 'PUT', body: { password } });
      if (!up.ok) return json({ error: 'Could not open your Clivo account.' }, 502);
    } else {
      const made = await sb('/auth/v1/admin/users', { method: 'POST', body: { email, password, email_confirm: true, user_metadata: { cid_uid: who.uid } } });
      if (!made.ok) {
        /* the auth account exists without a profile (a half-finished earlier sign-in): find it and reset it */
        const list = await sb('/auth/v1/admin/users?per_page=1000');
        const u = list.ok && list.data && (list.data.users || []).find((x) => x.email === email);
        if (!u) return json({ error: 'Could not create your Clivo account.' }, 502);
        id = u.id;
        await sb('/auth/v1/admin/users/' + id, { method: 'PUT', body: { password } });
      } else id = made.data.id;
    }
    const prof = { id, cid_uid: who.uid, name: who.name, role: owner ? 'owner' : 'member', last_seen: new Date().toISOString() };
    if (!found.data[0] && who.avatar) prof.avatar = who.avatar;
    const saved = await sb('/rest/v1/profiles?on_conflict=id', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: prof });
    if (!saved.ok) return json({ error: 'Could not save your Clivo profile.' }, 502);
    return json({ email, password, id, owner });
  }
  return json({ error: 'not found' }, 404);
}
