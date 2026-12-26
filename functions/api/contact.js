// POST /api/contact: messages from the contact form. Each one is kept in KV (contact:<time>) for 180 days and, when
// TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set, also sent to Clive on Telegram.
import { json, limited } from '../_lib.js';

const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);

export async function onRequestPost({ request, env }) {
  const ip = request.headers.get('cf-connecting-ip') || '?';
  if (await limited(env, 'contact:' + ip, 5, 3600)) return json({ error: 'too many messages' }, 429);
  let b; try { b = await request.json(); } catch { return json({ error: 'bad json' }, 400); }
  if (b.website) return json({ ok: true });                       /* honeypot: bots fill the hidden field */
  const m = { name: clip(b.name, 80), contact: clip(b.contact, 120), topic: clip(b.topic, 60), message: clip(b.message, 4000), lang: clip(b.lang, 5), at: new Date().toISOString(), country: request.cf && request.cf.country || '' };
  if (!m.name || !m.message) return json({ error: 'name and message are needed' }, 400);
  await env.KV.put('contact:' + m.at, JSON.stringify(m), { expirationTtl: 180 * 86400 });
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    const text = '✉️ New message on clivesystems.online\n\n' + m.name + (m.contact ? ' · ' + m.contact : '') + '\n' + (m.topic ? m.topic + '\n' : '') + '\n' + m.message;
    try { await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }) }); } catch {}
  }
  return json({ ok: true });
}
export const onRequest = () => json({ error: 'method not allowed' }, 405);
