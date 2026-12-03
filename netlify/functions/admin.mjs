// Owner control panel for clivesystems.
// GET  /api/site            public: the owner's live changes (texts, banner, contact), read by every page.
// GET  /api/admin/whoami    is this c-ID the owner?
// POST /api/admin/save      owner only: save new site settings (keeps the last 40 versions).
// GET  /api/admin/history   owner only: list saved versions.
// POST /api/admin/restore   owner only: bring back an older version.
//
// Who is the owner: the c-ID sign-in token is checked with the c-ID server (clivedu.me/api/me), which only
// answers real website sign-ins (not app tokens). The first sign-in with c-ID number OWNER_CID binds the
// owner to that account, so ownership stays with the account even if the c-ID number is changed later.
import { getStore } from '@netlify/blobs';

export const config = { path: ['/api/site', '/api/admin/*'] };

const OWNER_CID = (process.env.CLIVE_OWNER_CID || '777777777777').replace(/\D/g, '');
const CID_API = process.env.CID_API || 'https://clivedu.me/api';
const MAX_BYTES = 400 * 1024;
const KEEP = 40;
const LANGS = ['en', 'uz', 'ru'];
const KEY_RE = /^[A-Za-z0-9._-]{1,80}$/;

const json = (body, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });

/* owner-written text may contain simple formatting (<b>, <i>, <a href="https://…">, <br>), never scripts */
function clean(s, max = 4000) {
  s = String(s == null ? '' : s).slice(0, max);
  return s
    .replace(/<\s*\/?\s*(script|style|iframe|object|embed|link|meta|base|form|svg|math)[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*("|')?\s*(javascript|data|vbscript):[^"'\s>]*\2?/gi, '$1="#"');
}
const plain = (s, max) => String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim().slice(0, max);

function normalize(input) {
  const out = { v: 1, text: { en: {}, uz: {}, ru: {} }, banner: { on: false, tone: 'info', href: '', en: '', uz: '', ru: '' }, contact: { email: '', telegram: '' } };
  const t = (input && input.text) || {};
  for (const l of LANGS) {
    const src = t[l] || {};
    for (const k of Object.keys(src).slice(0, 3000)) if (KEY_RE.test(k) && typeof src[k] === 'string') out.text[l][k] = clean(src[k]);
  }
  const b = (input && input.banner) || {};
  out.banner.on = !!b.on;
  out.banner.tone = ['info', 'good', 'warn'].includes(b.tone) ? b.tone : 'info';
  out.banner.href = /^(https:\/\/|\/|[a-z0-9-]+\.html)/i.test(b.href || '') ? plain(b.href, 300) : '';
  for (const l of LANGS) out.banner[l] = plain(b[l], 300);
  const c = (input && input.contact) || {};
  const email = plain(c.email, 120);
  out.contact.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '';
  const tg = plain(c.telegram, 40).replace(/^@/, '').replace(/^https?:\/\/t\.me\//i, '');
  out.contact.telegram = /^[A-Za-z0-9_]{4,32}$/.test(tg) ? tg : '';
  return out;
}

async function whoIs(req) {
  const h = req.headers.get('authorization') || '';
  if (!/^Bearer [a-f0-9]{48}$/.test(h)) return null;
  let r;
  try { r = await fetch(CID_API + '/me', { headers: { authorization: h } }); } catch { return { error: 'c-ID server unreachable' }; }
  if (r.status === 401 || r.status === 403) return null;
  if (!r.ok) return { error: 'c-ID server error' };
  const j = await r.json().catch(() => null);
  const u = j && j.user;
  if (!u || !u.id) return null;
  return { uid: String(u.id), cid: String(u.cid || ''), name: u.name || '' };
}

async function isOwner(store, who) {
  if (!who || !who.uid) return false;
  const pinned = process.env.CLIVE_OWNER_UID;
  if (pinned) return who.uid === String(pinned);
  const bound = await store.get('owner', { type: 'json' });
  if (bound && bound.uid) return bound.uid === who.uid;
  if (who.cid.replace(/\D/g, '') === OWNER_CID) {       /* first owner sign-in: bind ownership to this account */
    await store.setJSON('owner', { uid: who.uid, cid: who.cid, at: new Date().toISOString() });
    return true;
  }
  return false;
}

export default async (req) => {
  const store = getStore('clive-admin');
  const path = new URL(req.url).pathname.replace(/\/$/, '');

  if (path === '/api/site') {
    if (req.method !== 'GET') return json({ error: 'method not allowed' }, 405);
    const site = await store.get('site', { type: 'json' });
    return json(site || { v: 1, empty: true }, 200, 'public, max-age=20, must-revalidate');
  }

  const who = await whoIs(req);
  if (who && who.error) return json({ error: who.error }, 502);
  if (!who) return json({ error: 'Sign in with your c-ID first.' }, 401);
  const owner = await isOwner(store, who);

  if (path === '/api/admin/whoami') return json({ owner, name: who.name, cid: who.cid });
  if (!owner) return json({ error: 'Only the owner can use the control panel.' }, 403);

  if (path === '/api/admin/save' && req.method === 'POST') {
    const text = await req.text();
    if (text.length > MAX_BYTES) return json({ error: 'Too much to save at once.' }, 413);
    let body; try { body = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
    const site = normalize(body.site);
    const at = new Date().toISOString();
    site.at = at; site.by = who.cid;
    const prev = await store.get('site', { type: 'json' });
    if (body.base && prev && prev.at && prev.at !== body.base) return json({ error: 'Saved from another device in the meantime. Reload the panel.', conflict: true }, 409);
    await store.setJSON('site', site);
    await store.setJSON('history/' + at, site);
    const { blobs } = await store.list({ prefix: 'history/' });
    const old = blobs.map((b) => b.key).sort().slice(0, Math.max(0, blobs.length - KEEP));
    for (const k of old) await store.delete(k);
    return json({ ok: true, site });
  }

  if (path === '/api/admin/history') {
    const { blobs } = await store.list({ prefix: 'history/' });
    return json({ items: blobs.map((b) => b.key.slice(8)).sort().reverse() });
  }

  if (path === '/api/admin/restore' && req.method === 'POST') {
    const body = await req.json().catch(() => ({}));
    const at = String(body.at || '');
    const old = /^[0-9TZ:.-]{20,30}$/.test(at) ? await store.get('history/' + at, { type: 'json' }) : null;
    if (!old) return json({ error: 'That version is gone.' }, 404);
    const site = normalize(old);
    site.at = new Date().toISOString(); site.by = who.cid; site.restoredFrom = at;
    await store.setJSON('site', site);
    await store.setJSON('history/' + site.at, site);
    return json({ ok: true, site });
  }

  return json({ error: 'not found' }, 404);
};
