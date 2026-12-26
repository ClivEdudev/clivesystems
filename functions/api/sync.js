// Clive sync: one backup per sync code. The code is the only key, so treat it like a password; keys are hashed before storage.
import { json, store, limited } from '../_lib.js';

const CODE = /^CLV-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const MAX_BYTES = 600 * 1024;
async function keyFor(code) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('clive-sync:' + code));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequest({ request, env }) {
  const st = store(env, 'sync:');
  const ip = request.headers.get('cf-connecting-ip') || '?';
  if (await limited(env, 'sync:' + ip, 60, 600)) return json({ error: 'too many tries' }, 429);
  if (request.method === 'GET') {
    const code = (new URL(request.url).searchParams.get('code') || '').toUpperCase();
    if (!CODE.test(code)) return json({ error: 'bad code' }, 400);
    const saved = await st.get(await keyFor(code));
    if (!saved) return json({ error: 'not found' }, 404);
    return json({ data: saved.data, at: saved.at });
  }
  if (request.method === 'POST') {
    const text = await request.text();
    if (text.length > MAX_BYTES) return json({ error: 'too large' }, 413);
    let body; try { body = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
    const code = String(body.code || '').toUpperCase();
    if (!CODE.test(code) || !body.data || body.data.app !== 'clive') return json({ error: 'bad request' }, 400);
    await st.set(await keyFor(code), { data: body.data, at: new Date().toISOString() });
    return json({ ok: true });
  }
  return json({ error: 'method not allowed' }, 405);
}
