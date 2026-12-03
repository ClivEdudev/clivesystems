/* c-ID sync: when you are signed in with your c-ID, your Clive data on this site
   (profile, settings, saved words, the Vaqt garden, the Reja planner, Gap and Hisob) is saved to your c-ID
   and comes back on every other device you sign in on. Loaded on every page, in Reja and in Vaqt.

   How devices stay in step:
   - apps say "something changed" (cid:changed) and the change goes up within a few seconds;
   - every save is made on top of the copy this device last saw; if another device saved in between,
     the server hands back its copy, the two are merged here, and the merged copy is saved;
   - Reja stamps every item (assignment, note, class, setting) with the time it changed and remembers
     deletions, so edits made on two devices both survive the merge;
   - when newer data arrives, cid:synced tells the open app to reload it. */
(function () {
  'use strict';
  var API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8787/api' : 'https://clivedu.me/api';
  var KEYS = ['clive.settings', 'clive.profile', 'clive.words', 'clive.vaqt.v1', 'reja.v1', 'gap.v1', 'hisob.v1', 'shaxmat.v1', 'ustaxona.v1'];
  var AUTH = 'clive.cid', META = 'clive.cid.sync';
  function load(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function auth() { var a = load(AUTH, null); return a && /^[a-f0-9]{48}$/.test(a.token || '') ? a : null; }
  function bundle() { var o = { app: 'clive', v: 2 }; KEYS.forEach(function (k) { o[k] = load(k, null); }); return o; }
  function hash(o) { var s = JSON.stringify(o), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h >>> 0) + ':' + s.length; }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function restore(o) {
    if (!o || o.app !== 'clive') return false;
    KEYS.forEach(function (k) { if (o[k] != null) save(k, o[k]); });
    return true;
  }

  /* ---------- item-level merge for stamped data (Reja) ----------
     data._t: { unitKey: time it last changed }, data._d: { unitKey: time it was deleted }.
     Units: each item of an id'd list ("tasks:ab12"), each key of a map ("cancelled:2026-12-01:x"),
     and every other top-level field ("settings", "periods"). */
  var LISTS = ['subjects', 'slots', 'tasks', 'notes', 'events', 'goals', 'oneoffs'], MAPS = ['cancelled', 'fired'], SKIP = { _t: 1, _d: 1, v: 1, created: 1 };
  function units(d) {
    var u = {};
    if (!d) return u;
    Object.keys(d).forEach(function (k) {
      if (SKIP[k]) return;
      if (LISTS.indexOf(k) >= 0 && Array.isArray(d[k])) d[k].forEach(function (x) { if (x && x.id != null) u[k + ':' + x.id] = x; });
      else if (MAPS.indexOf(k) >= 0 && d[k] && typeof d[k] === 'object') Object.keys(d[k]).forEach(function (kk) { u[k + ':' + kk] = d[k][kk]; });
      else u[k] = d[k];
    });
    return u;
  }
  /* a text snapshot of every unit, so in-place edits are noticed */
  function snap(d) { var u = units(d), o = {}; Object.keys(u).forEach(function (k) { o[k] = JSON.stringify(u[k]); }); return o; }
  function stamp(d, prev) {
    /* compare with the last saved snapshot and stamp whatever changed or disappeared; returns the new snapshot */
    var now = Date.now(), cur = snap(d), t = d._t = d._t || {}, del = d._d = d._d || {};
    Object.keys(cur).forEach(function (k) { if (!prev || cur[k] !== prev[k]) { t[k] = now; delete del[k]; } });
    if (prev) Object.keys(prev).forEach(function (k) { if (!(k in cur)) { del[k] = now; delete t[k]; } });
    var old = now - 90 * 864e5; Object.keys(del).forEach(function (k) { if (del[k] < old) delete del[k]; });
    return cur;
  }
  function stampedMerge(mine, theirs) {
    if (!mine) return theirs; if (!theirs) return mine;
    var a = units(mine), b = units(theirs), ta = mine._t || {}, tb = theirs._t || {}, da = mine._d || {}, db = theirs._d || {};
    var out = clone(theirs), keep = {}, t = {}, d = {};
    Object.keys(da).concat(Object.keys(db)).forEach(function (k) { d[k] = Math.max(da[k] || 0, db[k] || 0); });
    var all = {}; Object.keys(a).concat(Object.keys(b)).forEach(function (k) { all[k] = 1; });
    Object.keys(all).forEach(function (k) {
      var inA = k in a, inB = k in b, xa = ta[k] || 0, xb = tb[k] || 0, pick, when;
      if (inA && (!inB || xa > xb)) { pick = a[k]; when = xa; } else { pick = b[k]; when = xb; }
      if (d[k] && d[k] >= when) return;
      keep[k] = clone(pick); if (when) t[k] = when;
    });
    /* rebuild: lists keep their order (theirs first, then new items of mine), maps and fields as chosen */
    Object.keys(out).forEach(function (k) { if (!SKIP[k] && LISTS.indexOf(k) < 0 && MAPS.indexOf(k) < 0 && !(k in keep)) delete out[k]; });
    LISTS.forEach(function (L) {
      if (!Array.isArray(theirs[L]) && !Array.isArray(mine[L])) return;
      var order = [], seen = {};
      [].concat(theirs[L] || [], mine[L] || []).forEach(function (x) { if (x && x.id != null && !seen[x.id]) { seen[x.id] = 1; order.push(x.id); } });
      out[L] = order.filter(function (id) { return (L + ':' + id) in keep; }).map(function (id) { return keep[L + ':' + id]; });
    });
    /* two devices that each started from the built-in timetable have the same classes under different ids: keep one */
    if (Array.isArray(out.slots)) { var sig = {}; out.slots = out.slots.filter(function (s) { var g = [s.dow, s.period, s.subject, s.type, s.parity].join('|'); if (sig[g]) return false; sig[g] = 1; return true; }); }
    MAPS.forEach(function (M) {
      if (!theirs[M] && !mine[M]) return;
      out[M] = {}; Object.keys(keep).forEach(function (k) { if (k.indexOf(M + ':') === 0) out[M][k.slice(M.length + 1)] = keep[k]; });
    });
    Object.keys(keep).forEach(function (k) { if (k.indexOf(':') < 0) out[k] = keep[k]; });
    out._t = t; out._d = d;
    return out;
  }

  /* Gap (Russian in Tashkent): finished episodes, saved phrases, study days and seen rule cards from both devices.
     A finished episode keeps its best stars; an episode in progress keeps the copy that got further. */
  function gapMerge(a, b) {
    if (!a) return b; if (!b) return a;
    if (a.v === 2 || b.v === 2) {   /* the sentence-building course */
      if (a.v !== 2) return b; if (b.v !== 2) return a;
      var o = clone(b); o.xp = Math.max(a.xp || 0, b.xp || 0);
      o.done = Object.assign({}, a.done || {}, b.done || {});
      Object.keys(a.done || {}).forEach(function (k) { var x = a.done[k], y = (b.done || {})[k]; if (y) o.done[k] = { n: Math.max(x.n || 0, y.n || 0), best: Math.max(x.best || 0, y.best || 0), t: Math.max(x.t || 0, y.t || 0) }; });
      o.days = Object.assign({}, a.days || {}, b.days || {});
      Object.keys(a.days || {}).forEach(function (d) { o.days[d] = Math.max(a.days[d] || 0, (b.days || {})[d] || 0); });
      o.mist = Object.assign({}, a.mist || {}, b.mist || {});
      ['name', 'lang', 'welcomed'].forEach(function (k) { if (!o[k] && a[k]) o[k] = a[k]; });
      return o;
    }
    var out = clone(b);
    ['ep', 'notes', 'days', 'seen', 'prog'].forEach(function (k) { out[k] = Object.assign({}, a[k] || {}, b[k] || {}); });
    Object.keys(a.ep || {}).forEach(function (e) { var x = a.ep[e], y = (b.ep || {})[e]; if (y) out.ep[e] = { t: Math.min(x.t || 0, y.t || 0) || x.t || y.t, stars: Math.max(x.stars || 0, y.stars || 0), m: Math.min(x.m == null ? 99 : x.m, y.m == null ? 99 : y.m) }; });
    Object.keys(a.notes || {}).forEach(function (n) { var x = a.notes[n], y = (b.notes || {})[n]; if (y && (x.due || 0) > (y.due || 0)) out.notes[n] = x; });
    Object.keys(a.prog || {}).forEach(function (e) { var x = a.prog[e], y = (b.prog || {})[e]; if (y && (x.i || 0) > (y.i || 0)) out.prog[e] = x; });
    ['name', 'lang'].forEach(function (k) { if (!out[k] && a[k]) out[k] = a[k]; });
    return out;
  }
  /* Hisob (maths): lessons keep their best accuracy, days and XP keep the larger count, a solved daily target beats a given-up one,
     sprint records keep the higher score. */
  function hisobMerge(a, b) {
    if (!a) return b; if (!b) return a;
    var o = clone(b); o.xp = Math.max(a.xp || 0, b.xp || 0);
    o.done = Object.assign({}, a.done || {}, b.done || {});
    Object.keys(a.done || {}).forEach(function (k) { var x = a.done[k], y = (b.done || {})[k]; if (y) o.done[k] = { n: Math.max(x.n || 0, y.n || 0), best: Math.max(x.best || 0, y.best || 0), t: Math.max(x.t || 0, y.t || 0) }; });
    o.days = Object.assign({}, a.days || {}, b.days || {});
    Object.keys(a.days || {}).forEach(function (d) { o.days[d] = Math.max(a.days[d] || 0, (b.days || {})[d] || 0); });
    o.daily = Object.assign({}, a.daily || {}, b.daily || {});
    Object.keys(a.daily || {}).forEach(function (d) { var x = a.daily[d], y = (b.daily || {})[d]; if (y && x.ok && (!y.ok || (x.mv || 99) < (y.mv || 99))) o.daily[d] = x; });
    o.spr = Object.assign({}, a.spr || {}, b.spr || {});
    Object.keys(a.spr || {}).forEach(function (l) { o.spr[l] = Math.max(a.spr[l] || 0, (b.spr || {})[l] || 0); });
    o.mist = Object.assign({}, a.mist || {}, b.mist || {});
    o.start = Math.max(a.start || 0, b.start || 0);
    ['name', 'lang', 'welcomed'].forEach(function (k) { if (!o[k] && a[k]) o[k] = a[k]; });
    return o;
  }
  /* Shaxmat (chess): bought sets and boards are kept from both sides, coins are what was ever earned minus what was spent,
     ratings and records keep the larger, game history is merged by finish time. */
  function shaxmatMerge(a, b) {
    if (!a) return b; if (!b) return a;
    var o = clone((b.earned || 0) >= (a.earned || 0) ? b : a), x = o === b ? a : b;
    o.earned = Math.max(a.earned || 0, b.earned || 0);
    o.buys = Object.assign({}, a.buys || {}, b.buys || {});
    ['sets', 'boards', 'cap', 'win', 'snd'].forEach(function (k) { var u = {}; [].concat((a.owned || {})[k] || [], (b.owned || {})[k] || []).forEach(function (i) { u[i] = 1; }); o.owned = o.owned || {}; o.owned[k] = Object.keys(u); });
    var spent = 0; Object.keys(o.buys).forEach(function (k) { spent += o.buys[k] || 0; });
    o.coins = Math.max(0, o.earned - spent);
    o.gift = Math.max(a.gift || 0, b.gift || 0);
    o.stats = o.stats || {}; ['w', 'd', 'l'].forEach(function (k) { o.stats[k] = Math.max((a.stats || {})[k] || 0, (b.stats || {})[k] || 0); });
    o.bots = o.bots || {}; Object.keys(x.bots || {}).forEach(function (i) { var p = x.bots[i], q = o.bots[i] || {}; o.bots[i] = { w: Math.max(p.w || 0, q.w || 0), d: Math.max(p.d || 0, q.d || 0), l: Math.max(p.l || 0, q.l || 0) }; });
    var seen = {}, h = []; [].concat(a.hist || [], b.hist || []).forEach(function (g) { var k = g && g.at + ':' + (g.moves || []).length; if (g && !seen[k]) { seen[k] = 1; h.push(g); } });
    o.hist = h.sort(function (p, q) { return q.at - p.at; }).slice(0, 60);
    o.puz = o.puz || {}; o.puz.done = Object.assign({}, (a.puz || {}).done || {}, (b.puz || {}).done || {}); o.puz.daily = Object.assign({}, (a.puz || {}).daily || {}, (b.puz || {}).daily || {});
    o.online = Object.assign({}, a.online || {}, b.online || {});
    ['name', 'lang'].forEach(function (k) { if (!o[k] && x[k]) o[k] = x[k]; });
    return o;
  }
  /* Ustaxona (web development): delivered orders from both sides, the newer draft of each order, the larger earnings */
  function ustaxonaMerge(a, b) {
    if (!a) return b; if (!b) return a;
    var o = clone((b.earned || 0) >= (a.earned || 0) ? b : a), x = o === b ? a : b;
    o.earned = Math.max(a.earned || 0, b.earned || 0);
    o.done = Object.assign({}, x.done || {}, o.done || {});
    o.tools = Object.assign({}, a.tools || {}, b.tools || {});
    var dr = {}; [a.drafts || {}, b.drafts || {}].forEach(function (d) { Object.keys(d).forEach(function (k) { if (!dr[k] || (d[k].at || 0) > (dr[k].at || 0)) dr[k] = d[k]; }); });
    Object.keys(dr).forEach(function (k) { if (o.done[k] && (o.done[k].at || 0) > (dr[k].at || 0)) delete dr[k]; }); o.drafts = dr;
    ['studio', 'lang'].forEach(function (k) { if (!o[k] && x[k]) o[k] = x[k]; });
    o.welcomed = Math.max(a.welcomed || 0, b.welcomed || 0); o.onboard = Math.max(a.onboard || 0, b.onboard || 0);
    return o;
  }
  /* both sides changed: keep everything from both where we can */
  function merge(mine, theirs) {
    var out = clone(theirs);
    var w = {}, words = [];
    [].concat(theirs['clive.words'] || [], mine['clive.words'] || []).forEach(function (x) { var k = x && x[0]; if (k && !w[k]) { w[k] = 1; words.push(x); } });
    out['clive.words'] = words;
    var a = mine['clive.vaqt.v1'], b = theirs['clive.vaqt.v1'];
    if (a && b && a.sessions && b.sessions) {
      var big = a.sessions.length >= b.sessions.length ? a : b, seen = {}, all = [];
      [].concat(a.sessions, b.sessions).forEach(function (s) { var k = (s.start || 0) + ':' + (s.mode || ''); if (!seen[k]) { seen[k] = 1; all.push(s); } });
      out['clive.vaqt.v1'] = Object.assign({}, big, { sessions: all.sort(function (x, y) { return (x.start || 0) - (y.start || 0); }) });
    } else if (a && !b) out['clive.vaqt.v1'] = a;
    out['reja.v1'] = stampedMerge(mine['reja.v1'], theirs['reja.v1']);
    out['gap.v1'] = gapMerge(mine['gap.v1'], theirs['gap.v1']);
    out['hisob.v1'] = hisobMerge(mine['hisob.v1'], theirs['hisob.v1']);
    out['shaxmat.v1'] = shaxmatMerge(mine['shaxmat.v1'], theirs['shaxmat.v1']);
    out['ustaxona.v1'] = ustaxonaMerge(mine['ustaxona.v1'], theirs['ustaxona.v1']);
    ['clive.settings', 'clive.profile'].forEach(function (k) { if (theirs[k] == null && mine[k] != null) out[k] = mine[k]; });
    return out;
  }

  function req(method, body, base) {
    var a = auth(); if (!a) return Promise.reject('signed out');
    var o = { method: method, headers: { authorization: 'Bearer ' + a.token } };
    if (body) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify({ data: body }); if (o.body.length < 60000) o.keepalive = true; }
    var q = '/cid/app?app=clive' + (base != null ? '&base=' + encodeURIComponent(base) : '');
    return fetch(API + q, o).then(function (r) {
      if (r.status === 401) { try { localStorage.removeItem(AUTH); } catch (e) {} fire('cid:signedout'); throw 'signed out'; }
      return r.json().then(function (j) { j = j || {}; j._status = r.status; return j; });
    });
  }
  function fire(n) { try { document.dispatchEvent(new CustomEvent(n)); } catch (e) {} }

  /* bring in a copy from the server: merge it with what's here and tell the open app if anything changed */
  function adopt(data, t) {
    var mine = bundle(), hm = hash(mine);
    var next = merge(mine, data);
    restore(next);
    var after = bundle();
    save(META, { t: t, h: hash(after), at: Date.now() });
    if (hash(after) !== hm) fire('cid:synced');
    return hash(after) !== hash(data);   /* true: the server still needs our part */
  }

  var busy = false, again = false;
  function push(force) {
    if (!auth()) return Promise.resolve(false);
    if (busy) { again = true; return Promise.resolve(false); }
    var b = bundle(), h = hash(b), m = load(META, {});
    if (!force && m.h === h) return Promise.resolve(false);
    if (m.t == null) return pull().then(function () { return load(META, {}).t != null ? push(force) : false; });
    if (JSON.stringify(b).length > 290000) { b['reja.v1'] = null; }
    busy = true;
    return req('POST', b, m.t).then(function (j) {
      busy = false;
      if (j.ok) { save(META, { t: j.t, h: h, at: Date.now() }); fire('cid:pushed'); }
      else if (j.conflict) { if (adopt(j.data, j.t)) again = true; }
      if (again) { again = false; setTimeout(function () { push(true); }, 300); }
      return !!j.ok;
    }, function () { busy = false; return false; });
  }
  /* returns true when data from another device was brought in */
  var pulling = null;
  function pull() {
    if (!auth()) return Promise.resolve(false);
    if (pulling) return pulling;
    try { sessionStorage.setItem('clive.cid.pulled', String(Date.now())); } catch (e) {}
    pulling = req('GET').then(function (j) {
      pulling = null;
      var m = load(META, {});
      if (!j.data) { save(META, { t: 0, h: '', at: Date.now() }); return push(true).then(function () { return false; }); }
      if ((j.t || 0) === (m.t || 0) && m.h) { save(META, Object.assign(m, { at: Date.now() })); push(); return false; }
      var before = hash(bundle());
      if (adopt(j.data, j.t)) push(true);
      return hash(bundle()) !== before;
    }).catch(function () { pulling = null; return false; });
    return pulling;
  }

  /* ---------- sign in with c-ID from inside an app (Reja, Vaqt) ---------- */
  var L = {
    en: { h: 'Sign in with c-ID', p: 'Your c-ID keeps {app} the same on your phone, laptop and every other device. Sign in once with Telegram through @clivedubot.', open: 'Open @clivedubot', wait: 'Waiting for you to tap “Yes, it’s me” in Telegram…', s1: 'Tap Open @clivedubot', s2: 'Press START in Telegram', s3: 'Tap Yes, it’s me, then come back here', ok: 'Signed in. Your data is syncing.', fail: 'Could not start sign-in. Check your connection and try again.', exp: 'The sign-in link expired. Try again.', no: 'Sign-in was cancelled in Telegram.', many: 'Too many tries. Wait 10 minutes.', close: 'Close', again: 'Try again', on: 'Synced with your c-ID', off: 'Not signed in', syncnow: 'Sync now', out: 'Sign out', ago: 'last synced {t}', now: 'just now' },
    uz: { h: 'c-ID bilan kirish', p: 'c-ID {app}ni telefon, noutbuk va boshqa qurilmalaringizda bir xil saqlaydi. @clivedubot orqali Telegram bilan bir marta kiring.', open: '@clivedubot’ni ochish', wait: 'Telegramda “Ha, menman”ni bosishingizni kutyapmiz…', s1: '@clivedubot’ni ochishni bosing', s2: 'Telegramda START ni bosing', s3: '“Ha, menman”ni bosing va shu yerga qayting', ok: 'Kirdingiz. Ma’lumotlaringiz sinxronlanmoqda.', fail: 'Kirishni boshlab bo‘lmadi. Internetni tekshirib, qayta urining.', exp: 'Kirish havolasi eskirdi. Qayta urining.', no: 'Telegramda kirish bekor qilindi.', many: 'Juda ko‘p urinish. 10 daqiqa kuting.', close: 'Yopish', again: 'Qayta urinish', on: 'c-ID bilan sinxron', off: 'Kirilmagan', syncnow: 'Hozir sinxronlash', out: 'Chiqish', ago: 'oxirgi sinxron: {t}', now: 'hozirgina' },
    ru: { h: 'Войти через c-ID', p: 'c-ID держит {app} одинаковым на телефоне, ноутбуке и любом другом устройстве. Войдите один раз через Telegram в @clivedubot.', open: 'Открыть @clivedubot', wait: 'Ждём, когда вы нажмёте «Да, это я» в Telegram…', s1: 'Нажмите «Открыть @clivedubot»', s2: 'Нажмите START в Telegram', s3: 'Нажмите «Да, это я» и вернитесь сюда', ok: 'Вы вошли. Данные синхронизируются.', fail: 'Не удалось начать вход. Проверьте интернет и попробуйте снова.', exp: 'Ссылка для входа устарела. Попробуйте снова.', no: 'Вход отменён в Telegram.', many: 'Слишком много попыток. Подождите 10 минут.', close: 'Закрыть', again: 'Ещё раз', on: 'Синхронизировано с c-ID', off: 'Вход не выполнен', syncnow: 'Синхронизировать', out: 'Выйти', ago: 'последняя синхронизация: {t}', now: 'только что' }
  };
  function lang() { var s = load('clive.settings', {}) || {}; return L[s.lang] ? s.lang : 'en'; }
  function tr(k, o) { var s = (L[lang()][k] || L.en[k] || k); return o ? s.replace(/\{(\w+)\}/g, function (m, x) { return o[x] != null ? o[x] : m; }) : s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function ago(ts) { if (!ts) return ''; var s = Math.round((Date.now() - ts) / 1000); if (s < 45) return tr('now'); var m = Math.round(s / 60); if (m < 60) return m + ' min'; var h = Math.round(m / 60); return h < 48 ? h + ' h' : Math.round(h / 24) + ' d'; }
  function status() { var m = load(META, {}); return { on: !!auth(), at: m.at || 0, text: auth() ? tr('on') + (m.at ? ' · ' + tr('ago', { t: ago(m.at) }) : '') : tr('off') }; }

  var css = null;
  function style() {
    if (css) return; css = document.createElement('style');
    css.textContent = '.cidm{position:fixed;inset:0;z-index:600;display:grid;place-items:center;padding:18px;background:rgba(3,5,14,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}' +
      '.cidm .bx{width:min(420px,100%);background:#0E1330;color:#EEF1FF;border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:22px;box-shadow:0 30px 80px -30px rgba(0,0,0,.8);font:400 15px/1.5 Manrope,system-ui,sans-serif}' +
      '.cidm h3{margin:0 0 8px;font:700 20px/1.2 Unbounded,Manrope,sans-serif}.cidm p{margin:0 0 12px;color:#B8BFDC}.cidm ol{margin:0 0 14px;padding-left:20px;color:#B8BFDC;display:grid;gap:4px}' +
      '.cidm .rw{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}.cidm a,.cidm button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:99px;font:700 15px Manrope,sans-serif;border:1px solid rgba(255,255,255,.18);background:transparent;color:inherit;cursor:pointer;text-decoration:none}' +
      '.cidm .pri{background:linear-gradient(135deg,#5B7CFF,#9B7BFF);border-color:transparent;color:#fff}.cidm .msg{min-height:1.5em;color:#9FB0FF;font-size:14px}.cidm .msg.bad{color:#FF8BA0}';
    document.head.appendChild(css);
  }
  var lg = null;
  function signIn(app) {
    style();
    if (lg) lg.close();
    var el = document.createElement('div'); el.className = 'cidm'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="bx"><h3>' + esc(tr('h')) + '</h3><p>' + esc(tr('p', { app: app || 'Clive' })) + '</p><ol><li>' + esc(tr('s1')) + '</li><li>' + esc(tr('s2')) + '</li><li>' + esc(tr('s3')) + '</li></ol><div class="msg" aria-live="polite"></div><div class="rw"><a class="pri" target="_blank" rel="noopener" hidden>' + esc(tr('open')) + '</a><button type="button" class="again" hidden>' + esc(tr('again')) + '</button><button type="button" class="x">' + esc(tr('close')) + '</button></div></div>';
    document.body.appendChild(el);
    var msg = el.querySelector('.msg'), a = el.querySelector('a'), again = el.querySelector('.again'), timer = 0, code = null, until = 0, dead = false;
    function say(s, bad) { msg.textContent = s || ''; msg.className = 'msg' + (bad ? ' bad' : ''); }
    function close() { dead = true; clearTimeout(timer); el.remove(); lg = null; document.removeEventListener('visibilitychange', onVis); }
    function onVis() { if (!document.hidden && code) { clearTimeout(timer); poll(); } }
    function start() {
      again.hidden = true; a.hidden = true; say('…');
      fetch(API + '/login/start', { method: 'POST' }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw r.status; return j; }); }).then(function (j) {
        if (dead) return;
        code = j.code; until = Date.now() + (j.minutes || 10) * 60e3; a.href = j.link; a.hidden = false; say(tr('wait')); poll();
      }).catch(function (s) { say(s === 429 ? tr('many') : tr('fail'), true); again.hidden = false; });
    }
    function poll() {
      clearTimeout(timer); if (dead || !code) return;
      if (Date.now() > until) { code = null; say(tr('exp'), true); again.hidden = false; a.hidden = true; return; }
      timer = setTimeout(function () {
        fetch(API + '/login/status?code=' + encodeURIComponent(code)).then(function (r) { return r.json(); }).then(function (j) {
          if (dead) return;
          if (j.state === 'done' && j.token) {
            save(AUTH, { token: j.token, at: Date.now() }); try { localStorage.removeItem(META); sessionStorage.removeItem('clive.cid.pulled'); } catch (e) {}
            say(tr('ok')); fire('cid:signedin');
            pull().then(function () { setTimeout(close, 900); });
          } else if (j.state === 'expired') { code = null; say(tr('exp'), true); again.hidden = false; a.hidden = true; }
          else if (j.state === 'refused') { code = null; say(tr('no'), true); again.hidden = false; a.hidden = true; }
          else poll();
        }).catch(function () { poll(); });
      }, document.hidden ? 4000 : 1800);
    }
    document.addEventListener('visibilitychange', onVis);
    el.querySelector('.x').onclick = close; again.onclick = start;
    el.addEventListener('click', function (e) { if (e.target === el) close(); });
    lg = { close: close };
    start();
  }
  function signOut() {
    var a = auth();
    if (a) fetch(API + '/logout', { method: 'POST', headers: { authorization: 'Bearer ' + a.token } }).catch(function () {});
    try { localStorage.removeItem(AUTH); localStorage.removeItem(META); } catch (e) {}
    fire('cid:signedout');
  }

  /* ---------- files kept under your c-ID (Reja attachments) ---------- */
  var FILE_MAX = 4 * 1024 * 1024;
  function fileReq(method, id, blob) {
    var a = auth(); if (!a) return Promise.reject('signed out');
    var o = { method: method, headers: { authorization: 'Bearer ' + a.token } };
    if (blob) { o.headers['content-type'] = 'application/octet-stream'; o.body = blob; }
    return fetch(API + '/cid/file?id=' + encodeURIComponent(id), o).then(function (r) {
      if (r.status === 401) { try { localStorage.removeItem(AUTH); } catch (e) {} fire('cid:signedout'); throw 'signed out'; }
      return r;
    });
  }
  var files = {
    max: FILE_MAX,
    put: function (id, blob) { return fileReq('POST', id, blob).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); }); },
    get: function (id, type) { return fileReq('GET', id).then(function (r) { if (!r.ok) throw r.status; return r.blob(); }).then(function (b) { return type ? new Blob([b], { type: type }) : b; }); },
    del: function (id) { return fileReq('DELETE', id).then(function (r) { return r.ok; }).catch(function () { return false; }); }
  };

  window.CID_SYNC = { pull: pull, push: push, api: API, auth: auth, KEYS: KEYS, stamp: stamp, units: units, snap: snap, merge: stampedMerge, signIn: signIn, signOut: signOut, status: status, files: files };

  /* ---------- developer mode: the developer's c-ID (or the teacher account) opens every lock in every app ---------- */
  var DEV = 'clive.dev', DEV_CID = '777777777777';
  function devOn() { var d = load(DEV, null); return !!(d && d.on && auth()); }
  function checkDev(force) {
    var a = auth(), d = load(DEV, null);
    if (!a) { if (d) { try { localStorage.removeItem(DEV); } catch (e) {} fire('clive:dev'); } return; }
    if (!force && d && Date.now() - (d.at || 0) < 10 * 60e3) return;
    fetch(API + '/cid', { headers: { authorization: 'Bearer ' + a.token } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.user) return;
      var on = j.user.cid === DEV_CID || !!j.user.teacher, was = devOn();
      save(DEV, { on: on, at: Date.now() });
      if (on !== was) fire('clive:dev');
    }).catch(function () {});
  }
  window.CliveDev = { on: devOn, check: checkDev, cid: DEV_CID };
  document.addEventListener('cid:signedin', function () { checkDev(true); });
  document.addEventListener('cid:signedout', function () { checkDev(true); });
  checkDev(false);

  /* ---------- keep devices in step ---------- */
  var pushT = 0;
  document.addEventListener('cid:changed', function () { if (!auth()) return; clearTimeout(pushT); pushT = setTimeout(function () { push(); }, 2500); });
  function stale(ms) { var last = +(sessionStorage.getItem('clive.cid.pulled') || 0); return Date.now() - last > ms; }
  function tick() { if (auth() && document.visibilityState === 'visible' && stale(40e3)) pull(); }
  if (auth() && stale(15e3)) pull();
  document.addEventListener('visibilitychange', function () {
    if (!auth()) return;
    if (document.visibilityState === 'hidden') { clearTimeout(pushT); push(); }
    else if (stale(15e3)) pull();
  });
  window.addEventListener('online', function () { if (auth()) pull(); });
  setInterval(tick, 45e3);
})();
