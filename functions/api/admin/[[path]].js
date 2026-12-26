// Owner control panel for clivesystems.
// GET  /api/admin/whoami    is this c-ID the owner?
// POST /api/admin/save      owner only: save new site settings (keeps the last 40 versions).
// GET  /api/admin/history   owner only: list saved versions.
// POST /api/admin/restore   owner only: bring back an older version.
// The first sign-in with the owner's c-ID number binds ownership to that account, so it stays with the account
// even if the c-ID number changes later. CLIVE_OWNER_UID in the environment pins it instead.
import { json, store, whoIs, ownerCid } from '../../_lib.js';

const MAX_BYTES = 400 * 1024;
const KEEP = 40;
const LANGS = ['en', 'uz', 'ru'];
const KEY_RE = /^[A-Za-z0-9._-]{1,80}$/;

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


export async function isOwner(env, st, who) {
  if (!who || !who.uid) return false;
  if (env.CLIVE_OWNER_UID) return who.uid === String(env.CLIVE_OWNER_UID);
  const bound = await st.get('owner');
  if (bound && bound.uid) return bound.uid === who.uid;
  if (who.cid.replace(/\D/g, '') === ownerCid(env)) {
    await st.set('owner', { uid: who.uid, cid: who.cid, at: new Date().toISOString() });
    return true;
  }
  return false;
}

export async function onRequest({ request, env }) {
  const st = store(env, 'admin:');
  const path = new URL(request.url).pathname.replace(/\/$/, '');
  const who = await whoIs(request, env);
  if (who && who.error) return json({ error: who.error }, 502);
  if (!who) return json({ error: 'Sign in with your c-ID first.' }, 401);
  const owner = await isOwner(env, st, who);

  if (path === '/api/admin/whoami') return json({ owner, name: who.name, cid: who.cid });
  if (!owner) return json({ error: 'Only the owner can use the control panel.' }, 403);

  if (path === '/api/admin/save' && request.method === 'POST') {
    const text = await request.text();
    if (text.length > MAX_BYTES) return json({ error: 'Too much to save at once.' }, 413);
    let body; try { body = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
    const site = normalize(body.site);
    const at = new Date().toISOString();
    site.at = at; site.by = who.cid;
    const prev = await st.get('site');
    if (body.base && prev && prev.at && prev.at !== body.base) return json({ error: 'Saved from another device in the meantime. Reload the panel.', conflict: true }, 409);
    await st.set('site', site);
    await st.set('history/' + at, site);
    const keys = (await st.list('history/')).sort();
    for (const k of keys.slice(0, Math.max(0, keys.length - KEEP))) await st.del(k);
    return json({ ok: true, site });
  }
  if (path === '/api/admin/history') {
    const keys = await st.list('history/');
    return json({ items: keys.map((k) => k.slice(8)).sort().reverse() });
  }
  if (path === '/api/admin/restore' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const at = String(body.at || '');
    const old = /^[0-9TZ:.-]{20,30}$/.test(at) ? await st.get('history/' + at) : null;
    if (!old) return json({ error: 'That version is gone.' }, 404);
    const site = normalize(old);
    site.at = new Date().toISOString(); site.by = who.cid; site.restoredFrom = at;
    await st.set('site', site);
    await st.set('history/' + site.at, site);
    return json({ ok: true, site });
  }
  return json({ error: 'not found' }, 404);
}
