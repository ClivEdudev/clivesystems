var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// functions/api/site.js
var site_exports = {};
__export(site_exports, {
  onRequest: () => onRequest,
  onRequestGet: () => onRequestGet
});

// functions/_lib.js
var json = /* @__PURE__ */ __name((body, status = 200, cache = "no-store") => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache } }), "json");
function store(env, prefix) {
  const kv = env.KV;
  if (!kv) throw new Error("KV binding missing");
  return {
    get: /* @__PURE__ */ __name(async (k) => {
      const v = await kv.get(prefix + k);
      if (v == null) return null;
      try {
        return JSON.parse(v);
      } catch {
        return null;
      }
    }, "get"),
    set: /* @__PURE__ */ __name((k, v, opts) => kv.put(prefix + k, JSON.stringify(v), opts), "set"),
    del: /* @__PURE__ */ __name((k) => kv.delete(prefix + k), "del"),
    list: /* @__PURE__ */ __name(async (p) => {
      const out = [];
      let cursor;
      do {
        const r = await kv.list({ prefix: prefix + (p || ""), cursor });
        r.keys.forEach((x) => out.push(x.name.slice(prefix.length)));
        cursor = r.list_complete ? null : r.cursor;
      } while (cursor);
      return out;
    }, "list")
  };
}
__name(store, "store");
async function whoIs(request, env) {
  const h = request.headers.get("authorization") || "";
  if (!/^Bearer [a-f0-9]{48}$/.test(h)) return null;
  let r;
  try {
    r = await fetch((env.CID_API || "https://clivedu.me/api") + "/me", { headers: { authorization: h } });
  } catch {
    return { error: "c-ID server unreachable" };
  }
  if (r.status === 401 || r.status === 403) return null;
  if (!r.ok) return { error: "c-ID server error" };
  const j = await r.json().catch(() => null), u = j && j.user;
  if (!u || !u.id) return null;
  return { uid: String(u.id), cid: String(u.cid || ""), name: String(u.name || u.first || "Clive orbit").slice(0, 40), avatar: /^[gbn]\d\d$/.test(u.avatar || "") ? u.avatar : null };
}
__name(whoIs, "whoIs");
var ownerCid = /* @__PURE__ */ __name((env) => String(env.CLIVE_OWNER_CID || "777777777777").replace(/\D/g, ""), "ownerCid");
async function limited(env, key, max, sec) {
  try {
    const w = Math.floor(Date.now() / (sec * 1e3)), k = "rl:" + key + "-" + w;
    const n = parseInt(await env.KV.get(k) || "0", 10);
    if (n >= max) return true;
    await env.KV.put(k, String(n + 1), { expirationTtl: Math.max(60, sec * 2) });
  } catch {
  }
  return false;
}
__name(limited, "limited");

// functions/api/site.js
async function onRequestGet({ env }) {
  const site = await store(env, "admin:").get("site");
  return json(site || { v: 1, empty: true }, 200, "public, max-age=20, must-revalidate");
}
__name(onRequestGet, "onRequestGet");
var onRequest = /* @__PURE__ */ __name(() => json({ error: "method not allowed" }, 405), "onRequest");

// functions/api/sync.js
var sync_exports = {};
__export(sync_exports, {
  onRequest: () => onRequest2
});
var CODE = /^CLV-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
var MAX_BYTES = 600 * 1024;
async function keyFor(code) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("clive-sync:" + code));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(keyFor, "keyFor");
async function onRequest2({ request, env }) {
  const st = store(env, "sync:");
  const ip = request.headers.get("cf-connecting-ip") || "?";
  if (await limited(env, "sync:" + ip, 60, 600)) return json({ error: "too many tries" }, 429);
  if (request.method === "GET") {
    const code = (new URL(request.url).searchParams.get("code") || "").toUpperCase();
    if (!CODE.test(code)) return json({ error: "bad code" }, 400);
    const saved = await st.get(await keyFor(code));
    if (!saved) return json({ error: "not found" }, 404);
    return json({ data: saved.data, at: saved.at });
  }
  if (request.method === "POST") {
    const text = await request.text();
    if (text.length > MAX_BYTES) return json({ error: "too large" }, 413);
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return json({ error: "bad json" }, 400);
    }
    const code = String(body.code || "").toUpperCase();
    if (!CODE.test(code) || !body.data || body.data.app !== "clive") return json({ error: "bad request" }, 400);
    await st.set(await keyFor(code), { data: body.data, at: (/* @__PURE__ */ new Date()).toISOString() });
    return json({ ok: true });
  }
  return json({ error: "method not allowed" }, 405);
}
__name(onRequest2, "onRequest");

// functions/api/contact.js
var contact_exports = {};
__export(contact_exports, {
  onRequest: () => onRequest3,
  onRequestPost: () => onRequestPost
});
var clip = /* @__PURE__ */ __name((s, n) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, n), "clip");
async function onRequestPost({ request, env }) {
  const ip = request.headers.get("cf-connecting-ip") || "?";
  if (await limited(env, "contact:" + ip, 5, 3600)) return json({ error: "too many messages" }, 429);
  let b;
  try {
    b = await request.json();
  } catch {
    return json({ error: "bad json" }, 400);
  }
  if (b.website) return json({ ok: true });
  const m = { name: clip(b.name, 80), contact: clip(b.contact, 120), topic: clip(b.topic, 60), message: clip(b.message, 4e3), lang: clip(b.lang, 5), at: (/* @__PURE__ */ new Date()).toISOString(), country: request.cf && request.cf.country || "" };
  if (!m.name || !m.message) return json({ error: "name and message are needed" }, 400);
  await env.KV.put("contact:" + m.at, JSON.stringify(m), { expirationTtl: 180 * 86400 });
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    const text = "\u2709\uFE0F New message on clivesystems.online\n\n" + m.name + (m.contact ? " \xB7 " + m.contact : "") + "\n" + (m.topic ? m.topic + "\n" : "") + "\n" + m.message;
    try {
      await fetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }) });
    } catch {
    }
  }
  return json({ ok: true });
}
__name(onRequestPost, "onRequestPost");
var onRequest3 = /* @__PURE__ */ __name(() => json({ error: "method not allowed" }, 405), "onRequest");

// functions/api/admin/[[path]].js
var path_exports = {};
__export(path_exports, {
  isOwner: () => isOwner,
  onRequest: () => onRequest4
});
var MAX_BYTES2 = 400 * 1024;
var KEEP = 40;
var LANGS = ["en", "uz", "ru"];
var KEY_RE = /^[A-Za-z0-9._-]{1,80}$/;
function clean(s, max = 4e3) {
  s = String(s == null ? "" : s).slice(0, max);
  return s.replace(/<\s*\/?\s*(script|style|iframe|object|embed|link|meta|base|form|svg|math)[^>]*>/gi, "").replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/(href|src)\s*=\s*("|')?\s*(javascript|data|vbscript):[^"'\s>]*\2?/gi, '$1="#"');
}
__name(clean, "clean");
var plain = /* @__PURE__ */ __name((s, max) => String(s == null ? "" : s).replace(/<[^>]*>/g, "").replace(/[<>]/g, "").trim().slice(0, max), "plain");
function normalize(input) {
  const out = { v: 1, text: { en: {}, uz: {}, ru: {} }, banner: { on: false, tone: "info", href: "", en: "", uz: "", ru: "" }, contact: { email: "", telegram: "" } };
  const t = input && input.text || {};
  for (const l of LANGS) {
    const src = t[l] || {};
    for (const k of Object.keys(src).slice(0, 3e3)) if (KEY_RE.test(k) && typeof src[k] === "string") out.text[l][k] = clean(src[k]);
  }
  const b = input && input.banner || {};
  out.banner.on = !!b.on;
  out.banner.tone = ["info", "good", "warn"].includes(b.tone) ? b.tone : "info";
  out.banner.href = /^(https:\/\/|\/|[a-z0-9-]+\.html)/i.test(b.href || "") ? plain(b.href, 300) : "";
  for (const l of LANGS) out.banner[l] = plain(b[l], 300);
  const c = input && input.contact || {};
  const email = plain(c.email, 120);
  out.contact.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
  const tg = plain(c.telegram, 40).replace(/^@/, "").replace(/^https?:\/\/t\.me\//i, "");
  out.contact.telegram = /^[A-Za-z0-9_]{4,32}$/.test(tg) ? tg : "";
  return out;
}
__name(normalize, "normalize");
async function isOwner(env, st, who) {
  if (!who || !who.uid) return false;
  if (env.CLIVE_OWNER_UID) return who.uid === String(env.CLIVE_OWNER_UID);
  const bound = await st.get("owner");
  if (bound && bound.uid) return bound.uid === who.uid;
  if (who.cid.replace(/\D/g, "") === ownerCid(env)) {
    await st.set("owner", { uid: who.uid, cid: who.cid, at: (/* @__PURE__ */ new Date()).toISOString() });
    return true;
  }
  return false;
}
__name(isOwner, "isOwner");
async function onRequest4({ request, env }) {
  const st = store(env, "admin:");
  const path = new URL(request.url).pathname.replace(/\/$/, "");
  const who = await whoIs(request, env);
  if (who && who.error) return json({ error: who.error }, 502);
  if (!who) return json({ error: "Sign in with your c-ID first." }, 401);
  const owner = await isOwner(env, st, who);
  if (path === "/api/admin/whoami") return json({ owner, name: who.name, cid: who.cid });
  if (!owner) return json({ error: "Only the owner can use the control panel." }, 403);
  if (path === "/api/admin/save" && request.method === "POST") {
    const text = await request.text();
    if (text.length > MAX_BYTES2) return json({ error: "Too much to save at once." }, 413);
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return json({ error: "bad json" }, 400);
    }
    const site = normalize(body.site);
    const at = (/* @__PURE__ */ new Date()).toISOString();
    site.at = at;
    site.by = who.cid;
    const prev = await st.get("site");
    if (body.base && prev && prev.at && prev.at !== body.base) return json({ error: "Saved from another device in the meantime. Reload the panel.", conflict: true }, 409);
    await st.set("site", site);
    await st.set("history/" + at, site);
    const keys = (await st.list("history/")).sort();
    for (const k of keys.slice(0, Math.max(0, keys.length - KEEP))) await st.del(k);
    return json({ ok: true, site });
  }
  if (path === "/api/admin/history") {
    const keys = await st.list("history/");
    return json({ items: keys.map((k) => k.slice(8)).sort().reverse() });
  }
  if (path === "/api/admin/restore" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const at = String(body.at || "");
    const old = /^[0-9TZ:.-]{20,30}$/.test(at) ? await st.get("history/" + at) : null;
    if (!old) return json({ error: "That version is gone." }, 404);
    const site = normalize(old);
    site.at = (/* @__PURE__ */ new Date()).toISOString();
    site.by = who.cid;
    site.restoredFrom = at;
    await st.set("site", site);
    await st.set("history/" + site.at, site);
    return json({ ok: true, site });
  }
  return json({ error: "not found" }, 404);
}
__name(onRequest4, "onRequest");

// functions/api/clivo/[[path]].js
var path_exports2 = {};
__export(path_exports2, {
  onRequest: () => onRequest5
});
function randomPassword() {
  const b = new Uint8Array(24);
  crypto.getRandomValues(b);
  return "C" + [...b].map((x) => x.toString(16).padStart(2, "0")).join("") + "!x9";
}
__name(randomPassword, "randomPassword");
async function onRequest5({ request, env }) {
  const URL_ = String(env.SUPABASE_URL || "").replace(/\/$/, ""), ANON = env.SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY || "", SECRET = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY || "";
  const path = new URL(request.url).pathname.replace(/\/$/, "");
  const ready = !!(URL_ && ANON && SECRET);
  function adminHeaders(extra) {
    const h = Object.assign({ apikey: SECRET, "content-type": "application/json" }, extra || {});
    if (SECRET.startsWith("eyJ")) h.authorization = "Bearer " + SECRET;
    return h;
  }
  __name(adminHeaders, "adminHeaders");
  async function sb(p, opts = {}) {
    const r = await fetch(URL_ + p, { method: opts.method || "GET", headers: adminHeaders(opts.headers), body: opts.body ? JSON.stringify(opts.body) : void 0 });
    const text = await r.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    return { ok: r.ok, status: r.status, data };
  }
  __name(sb, "sb");
  if (path === "/api/clivo/config") return json(ready ? { ready: true, url: URL_, key: ANON } : { ready: false }, 200, "public, max-age=60");
  if (path === "/api/clivo/turn") {
    const id = env.CF_TURN_KEY_ID, tok = env.CF_TURN_API_TOKEN;
    if (!id || !tok) return json({ iceServers: [] });
    try {
      const r = await fetch("https://rtc.live.cloudflare.com/v1/turn/keys/" + id + "/credentials/generate-ice-servers", { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: JSON.stringify({ ttl: 86400 }) });
      const j = await r.json();
      return json({ iceServers: j.iceServers ? [].concat(j.iceServers) : [] });
    } catch {
      return json({ iceServers: [] });
    }
  }
  if (path === "/api/clivo/session") {
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405);
    if (!ready) return json({ error: "Clivo is not connected to its server yet." }, 503);
    const ip = request.headers.get("cf-connecting-ip") || "?";
    if (await limited(env, "clivo:" + ip, 120, 600)) return json({ error: "Too many tries. Wait 10 minutes." }, 429);
    const who = await whoIs(request, env);
    if (who && who.error) return json({ error: who.error }, 502);
    if (!who) return json({ error: "Sign in with your c-ID first." }, 401);
    let owner;
    if (env.CLIVE_OWNER_UID) owner = who.uid === String(env.CLIVE_OWNER_UID);
    else {
      const o = await store(env, "admin:").get("owner").catch(() => null);
      owner = o && o.uid ? o.uid === who.uid : who.cid.replace(/\D/g, "") === ownerCid(env);
    }
    const password = randomPassword(), email = "cid" + who.uid.replace(/\D/g, "") + "@clivesystems.netlify.app";
    const found = await sb("/rest/v1/profiles?select=id,banned&cid_uid=eq." + encodeURIComponent(who.uid));
    if (!found.ok) return json({ error: "Clivo database is not set up yet." }, 503);
    let id = found.data && found.data[0] && found.data[0].id;
    if (id) {
      const up = await sb("/auth/v1/admin/users/" + id, { method: "PUT", body: { password } });
      if (!up.ok) return json({ error: "Could not open your Clivo account." }, 502);
    } else {
      const made = await sb("/auth/v1/admin/users", { method: "POST", body: { email, password, email_confirm: true, user_metadata: { cid_uid: who.uid } } });
      if (!made.ok) {
        const list = await sb("/auth/v1/admin/users?per_page=1000");
        const u = list.ok && list.data && (list.data.users || []).find((x) => x.email === email);
        if (!u) return json({ error: "Could not create your Clivo account." }, 502);
        id = u.id;
        await sb("/auth/v1/admin/users/" + id, { method: "PUT", body: { password } });
      } else id = made.data.id;
    }
    const prof = { id, cid_uid: who.uid, name: who.name, role: owner ? "owner" : "member", last_seen: (/* @__PURE__ */ new Date()).toISOString() };
    if (!found.data[0] && who.avatar) prof.avatar = who.avatar;
    const saved = await sb("/rest/v1/profiles?on_conflict=id", { method: "POST", headers: { prefer: "resolution=merge-duplicates,return=minimal" }, body: prof });
    if (!saved.ok) return json({ error: "Could not save your Clivo profile." }, 502);
    return json({ email, password, id, owner });
  }
  return json({ error: "not found" }, 404);
}
__name(onRequest5, "onRequest");

// worker.js
var ROUTES = [
  [/^\/api\/site\/?$/, site_exports],
  [/^\/api\/sync\/?$/, sync_exports],
  [/^\/api\/contact\/?$/, contact_exports],
  [/^\/api\/admin\//, path_exports],
  [/^\/api\/clivo\//, path_exports2]
];
var worker_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.clivesystems.online") {
      url.hostname = "clivesystems.online";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname.startsWith("/api/")) {
      for (const [re, mod] of ROUTES) {
        if (!re.test(url.pathname)) continue;
        const h = mod["onRequest" + request.method[0] + request.method.slice(1).toLowerCase()] || mod.onRequest;
        try {
          return await h({ request, env, ctx, params: {} });
        } catch (e) {
          return new Response(JSON.stringify({ error: "server error" }), { status: 500, headers: { "content-type": "application/json" } });
        }
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404, headers: { "content-type": "application/json" } });
    }
    return env.ASSETS.fetch(request);
  }
};

// ../../../tmp/wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../tmp/wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-7DeRHk/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../tmp/wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-7DeRHk/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
