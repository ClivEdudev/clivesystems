// Clivo sign-in bridge: c-ID → Supabase.
// GET  /api/clivo/config    public: the Supabase project address and its public (publishable/anon) key
// POST /api/clivo/session   Bearer <c-ID token>: checks the c-ID with the c-ID server, makes sure this c-ID has a
//                           Clivo account and profile, gives that account a fresh one-time password and returns it.
//                           The browser signs in with it straight away; the next sign-in replaces it.
// Environment: SUPABASE_URL, SUPABASE_ANON_KEY (or SUPABASE_PUBLISHABLE_KEY), SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY).
import { getStore } from '@netlify/blobs';

export const config = { path: ['/api/clivo/config', '/api/clivo/session', '/api/clivo/turn'] };

const env = (k) => process.env[k] || '';
const URL_ = () => env('SUPABASE_URL').replace(/\/$/, '');
const ANON = () => env('SUPABASE_ANON_KEY') || env('SUPABASE_PUBLISHABLE_KEY');
const SECRET = () => env('SUPABASE_SERVICE_ROLE_KEY') || env('SUPABASE_SECRET_KEY');
const CID_API = env('CID_API') || 'https://clivedu.me/api';
const OWNER_CID = (env('CLIVE_OWNER_CID') || '265366036787').replace(/\D/g, '');
const AVATAR = /^[gbn]\d\d$/;

const json = (body, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });

function adminHeaders(extra) {
  const k = SECRET(), h = Object.assign({ apikey: k, 'content-type': 'application/json' }, extra || {});
  if (k.startsWith('eyJ')) h.authorization = 'Bearer ' + k;   // legacy service_role keys are JWTs; new sb_secret_ keys go in apikey only
  return h;
}
async function sb(path, opts = {}) {
  const r = await fetch(URL_() + path, { method: opts.method || 'GET', headers: adminHeaders(opts.headers), body: opts.body ? JSON.stringify(opts.body) : undefined });
  const text = await r.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { ok: r.ok, status: r.status, data };
}
function randomPassword() { const b = new Uint8Array(24); crypto.getRandomValues(b); return 'C' + [...b].map((x) => x.toString(16).padStart(2, '0')).join('') + '!x9'; }

async function whoIs(req) {
  const h = req.headers.get('authorization') || '';
  if (!/^Bearer [a-f0-9]{48}$/.test(h)) return null;
  let r;
  try { r = await fetch(CID_API + '/me', { headers: { authorization: h } }); } catch { return { error: 'c-ID server unreachable' }; }
  if (r.status === 401 || r.status === 403) return null;
  if (!r.ok) return { error: 'c-ID server error' };
  const j = await r.json().catch(() => null), u = j && j.user;
  if (!u || !u.id) return null;
  return { uid: String(u.id), cid: String(u.cid || ''), name: String(u.name || u.first || 'Clive orbit').slice(0, 40), avatar: AVATAR.test(u.avatar || '') ? u.avatar : null };
}
async function isOwner(who) {
  if (env('CLIVE_OWNER_UID')) return who.uid === env('CLIVE_OWNER_UID');
  try { const o = await getStore('clive-admin').get('owner', { type: 'json' }); if (o && o.uid) return o.uid === who.uid; } catch {}
  return who.cid.replace(/\D/g, '') === OWNER_CID;
}
async function limited(key, max, sec) {
  try {
    const st = getStore('clivo-rl'), w = Math.floor(Date.now() / (sec * 1000)), k = key + '-' + w;
    const n = ((await st.get(k, { type: 'json' })) || {}).n || 0;
    if (n >= max) return true;
    await st.setJSON(k, { n: n + 1 });
  } catch {}
  return false;
}

export default async (req, context) => {
  const path = new URL(req.url).pathname.replace(/\/$/, '');
  const ready = !!(URL_() && ANON() && SECRET());

  if (path === '/api/clivo/config') return json(ready ? { ready: true, url: URL_(), key: ANON() } : { ready: false }, 200, 'public, max-age=60');

  /* TURN relays for calls. With a Cloudflare Realtime TURN key in the environment (CF_TURN_KEY_ID, CF_TURN_API_TOKEN)
     each caller gets short-lived credentials; without it the client falls back to its built-in STUN/TURN list. */
  if (path === '/api/clivo/turn') {
    const id = process.env.CF_TURN_KEY_ID, tok = process.env.CF_TURN_API_TOKEN;
    if (!id || !tok) return json({ iceServers: [] }, 200, 'no-store');
    try {
      const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + id + '/credentials/generate-ice-servers', { method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify({ ttl: 86400 }) });
      const j = await r.json();
      return json({ iceServers: j.iceServers ? [].concat(j.iceServers) : [] }, 200, 'no-store');
    } catch { return json({ iceServers: [] }, 200, 'no-store'); }
  }

  if (path === '/api/clivo/session') {
    if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
    if (!ready) return json({ error: 'Clivo is not connected to its server yet.' }, 503);
    const ip = (context && context.ip) || req.headers.get('x-nf-client-connection-ip') || '?';
    if (await limited('ip:' + ip, 120, 600)) return json({ error: 'Too many tries. Wait 10 minutes.' }, 429);
    const who = await whoIs(req);
    if (who && who.error) return json({ error: who.error }, 502);
    if (!who) return json({ error: 'Sign in with your c-ID first.' }, 401);

    const owner = await isOwner(who), password = randomPassword(), email = 'cid' + who.uid.replace(/\D/g, '') + '@clivesystems.netlify.app';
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
};
