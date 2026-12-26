// GET /api/site: the owner's live changes (texts, banner, contact), read by every page.
import { json, store } from '../_lib.js';
export async function onRequestGet({ env }) {
  const site = await store(env, 'admin:').get('site');
  return json(site || { v: 1, empty: true }, 200, 'public, max-age=20, must-revalidate');
}
export const onRequest = () => json({ error: 'method not allowed' }, 405);
