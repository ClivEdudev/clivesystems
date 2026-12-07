/* Clivo: the messenger of the Clive orbit. Sign-in is your c-ID; data goes through ClivoDB (clivo-db.js).
   Parts: ui.js (menus, emoji, formatting), settings.js (preferences), voice.js (voice messages), games.js (games and polls). */
(function () {
  'use strict';
  var DB = window.ClivoDB, GM = window.ClivoGames, TT = window.CLIVO_T, UI = window.ClivoUI, PR = window.ClivoPrefs, VO = window.ClivoVoice;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = UI.esc, touch = UI.touch, PW = window.ClivoPower || null;
  function lang() { var l = localStorage.getItem('clivo.lang'); if (!l) { try { l = (JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}).lang; } catch (e) {} } l = l || (navigator.language || 'en').slice(0, 2); return TT[l] ? l : 'en'; }
  function t(k) { var L = TT[lang()] || TT.en; return L[k] != null ? L[k] : (TT.en[k] != null ? TT.en[k] : k); }
  function tf(k, o) { return String(t(k)).replace(/\{(\w+)\}/g, function (_, x) { return o[x] != null ? o[x] : ''; }); }
  function tx(o) { return o ? (o[lang()] || o.en || o.uz || '') : ''; }
  var LOC = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB' };
  document.documentElement.lang = lang();

  /* ---------------- state ---------------- */
  var S = { chats: [], byId: {}, cur: null, msgs: {}, more: {}, reacts: {}, games: {}, people: {}, blocked: {}, typing: {}, filter: 'all', q: '', reply: null, editing: null,
    offset: 0, archive: false, sel: null, sep: {}, mem: {}, ment: {}, pinMsg: {}, search: null, rec: null };
  var HKEY = 'clivo.hidden';
  function hidden() { try { return JSON.parse(localStorage.getItem(HKEY + '.' + DB.me.id) || '{}'); } catch (e) { return {}; } }
  function hide(ids) { var h = hidden(); ids.forEach(function (i) { h[i] = 1; }); var k = Object.keys(h); if (k.length > 3000) k.slice(0, k.length - 3000).forEach(function (x) { delete h[x]; }); localStorage.setItem(HKEY + '.' + DB.me.id, JSON.stringify(h)); }
  var app = $('#app');
  var LIC = {
    send: '<path d="M21.5 2.5L10.5 13.5M21.5 2.5l-7 19-4-8.5-8.5-4z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', edit2: '<path d="M4 20l4.5-1L19 8.5a2.1 2.1 0 0 0-3-3L5.5 16z"/>',
    down: '<path d="M6 9l6 6 6-6"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.2a3.5 3.5 0 0 1 0 7.6M18 15c2.4.6 4 2.6 4 6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/>',
    chart: '<path d="M4 20V11M10 20V5M16 20v-6M2 20.5h20"/>', game: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/><circle cx="17.5" cy="13.5" r="1" fill="currentColor"/>',
    checks: '<path d="M2 12.5l4.5 4.5L16 7"/><path d="M10 15.5l1.5 1.5L21 7"/>', more: '<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    palette: '<path d="M12 3a9 9 0 0 0 0 18c1 0 1.5-.8 1.5-1.5 0-.4-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1 0-.8.7-1.4 1.5-1.4H16a5 5 0 0 0 5-5c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11.5" r="1.3" fill="currentColor"/><circle cx="10.5" cy="7.5" r="1.3" fill="currentColor"/><circle cx="15" cy="8" r="1.3" fill="currentColor"/>',
    msg: '<path d="M12 3.5c-5 0-9 3.4-9 7.7 0 2.4 1.3 4.6 3.3 6L5.5 21l4.4-2.2c.7.2 1.4.3 2.1.3 5 0 9-3.4 9-7.9s-4-7.7-9-7.7z"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    data: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.3-2.5 4"/><circle cx="12" cy="17.3" r=".9" fill="currentColor"/>',
    kbd: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'
  };
  UI.addIcons(LIC);
  function ic(n, cls) { return LIC[n] ? '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + LIC[n] + '</svg>' : UI.icon(n, cls); }
  var LOGO = '<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5C13.5 5 5 12.6 5 22c0 5.2 2.6 9.9 6.8 13L10 43l9.3-4.6c1.5.4 3.1.6 4.7.6 10.5 0 19-7.6 19-17S34.5 5 24 5z" fill="currentColor"/><ellipse cx="24" cy="22" rx="12" ry="5" fill="none" stroke="var(--bg)" stroke-width="2.4" transform="rotate(-22 24 22)"/><circle cx="24" cy="22" r="4.2" fill="var(--bg)"/><circle cx="34.5" cy="17" r="2.4" fill="var(--bg)"/></svg>';

  /* ---------------- small helpers ---------------- */
  function initials(n) { return String(n || '?').trim().charAt(0).toUpperCase(); }
  var HUES = ['#5B7CFF', '#22CFC6', '#F5C04A', '#3DDC97', '#FF9B3D', '#FF5C7A', '#9B7BFF', '#2AABEE'];
  function hue(id) { var h = 0; id = String(id || ''); for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return HUES[h % HUES.length]; }
  function avatar(p, size, dot) {
    p = p || {}; var s = size || 40, on = dot && DB.online(p.id) ? '<i class="on"></i>' : '';
    if (p.avatar && /^ph:[\w-]+\/[\w.-]+$/.test(p.avatar)) return '<span class="av" style="width:' + s + 'px;height:' + s + 'px"><img src="' + esc(DB.photoUrl(p.avatar.slice(3))) + '" alt="" loading="lazy" draggable="false">' + on + '</span>';
    if (p.avatar && /^[gbn]\d\d$/.test(p.avatar)) return '<span class="av" style="width:' + s + 'px;height:' + s + 'px"><img src="../assets/img/avatars/' + p.avatar + '.webp?v=2" alt="" loading="lazy" draggable="false">' + on + '</span>';
    return '<span class="av" style="width:' + s + 'px;height:' + s + 'px;--h:' + hue(p.id) + ';font-size:' + Math.round(s * 0.42) + 'px"><b>' + esc(initials(p.name)) + '</b>' + on + '</span>';
  }
  function chatAvatar(c, size) {
    if (c.kind === 'dm' && c.other) return avatar(c.other, size, true);
    var s = size || 48;
    if (c.kind === 'saved') return '<span class="av chat sv" style="width:' + s + 'px;height:' + s + 'px">' + ic('save') + '</span>';
    var icn = OFFICIAL_IC[c.slug];
    if (icn) return '<span class="av chat ic" style="width:' + s + 'px;height:' + s + 'px">' + (icn.length <= 2 ? '<b style="font-size:' + Math.round(s * 0.34) + 'px">' + icn + '</b>' : ic(icn)) + '</span>';
    return '<span class="av chat" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * 0.36) + 'px"><b>' + esc(mono(c.title)) + '</b></span>';
  }
  var OFFICIAL_IC = { clive: 'orbit', lounge: 'msg', english: 'EN', russian: 'RU', german: 'DE', vaqt: 'clock', reja: 'cal', games: 'game' };
  function mono(t) { var w = String(t || '?').replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean); return ((w[0] || '?').charAt(0) + (w[1] ? w[1].charAt(0) : (w[0] || '').charAt(1) || '')).toUpperCase(); }
  function chatTitle(c) { return c.kind === 'dm' ? (c.other ? c.other.name : '…') : c.kind === 'saved' ? t('saved') : c.title; }
  /* replay a one-shot animation class on an element */
  function anim(el, cls, keep) {
    if (!el || !PR.get('motion')) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    if (!keep) el.addEventListener('animationend', function f(e) { if (e.target !== el) return; el.classList.remove(cls); el.removeEventListener('animationend', f); });
  }
  function isMuted(c) { return !!(c && (c.muted || (c.mute_until && new Date(c.mute_until) > Date.now()))); }
  function canPin(c) { return c && (c.kind === 'dm' || c.kind === 'saved' || DB.me.role === 'owner' || c.my_role === 'admin'); }
  function isAdmin(c) { return c && (DB.me.role === 'owner' || c.my_role === 'admin'); }
  function time(iso) { var d = new Date(iso); if (PR.get('h24')) return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); var h = d.getHours() % 12 || 12; return h + ':' + ('0' + d.getMinutes()).slice(-2) + (d.getHours() < 12 ? ' AM' : ' PM'); }
  function dayKey(iso) { var d = new Date(iso); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function dayLabel(iso) {
    var d = new Date(iso), y = new Date(Date.now() - 864e5);
    if (dayKey(iso) === dayKey(new Date().toISOString())) return t('today');
    if (dayKey(iso) === dayKey(y.toISOString())) return t('yesterday');
    return d.toLocaleDateString(LOC[lang()], { day: 'numeric', month: 'long', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
  }
  function full(iso) { return new Date(iso).toLocaleString(LOC[lang()], { dateStyle: 'medium', timeStyle: 'short' }); }
  function listTime(iso) {
    if (!iso) return ''; var d = new Date(iso);
    if (dayKey(iso) === dayKey(new Date().toISOString())) return time(iso);
    if (Date.now() - d < 6 * 864e5) return d.toLocaleDateString(LOC[lang()], { weekday: 'short' });
    return d.toLocaleDateString(LOC[lang()], { day: 'numeric', month: 'short' });
  }
  function seen(p) {
    if (!p) return '';
    if (DB.online(p.id)) return t('online');
    if (p.show_seen === false || !p.last_seen) return t('seenRecently');
    var d = new Date(p.last_seen), ago = Date.now() - d;
    if (ago < 120000) return t('seenNow');
    if (dayKey(p.last_seen) === dayKey(new Date().toISOString())) return tf('seenAt', { t: time(p.last_seen) });
    if (dayKey(p.last_seen) === dayKey(new Date(Date.now() - 864e5).toISOString())) return tf('seenYday', { t: time(p.last_seen) });
    if (ago < 30 * 864e5) return tf('seenOn', { d: d.toLocaleDateString(LOC[lang()], { day: 'numeric', month: 'short' }) });
    return t('seenLong');
  }
  function sticker(m) { return m && m.kind === 'text' && !m.deleted_at && /^:wg-[a-z]+:$/.test(String(m.body || '').trim()); }
  function emojiOnly(s) {
    if (!PR.get('bigEmoji') || !s) return false;
    var w = (s.match(/:wg?-[a-z]+:/g) || []).length; if (w) { var rest = s.replace(/:wg?-[a-z]+:/g, '').trim(); return w <= 3 && (!rest || emojiOnly0(rest)); }
    return emojiOnly0(s);
  }
  function emojiOnly0(s) { return s && s.length <= 12 && /^(\p{Extended_Pictographic}|\p{Emoji_Component}|‍|️|\s)+$/u.test(s) && !/^[\d\s#*]+$/.test(s); }
  var tt = 0;
  function toast(s, undo) {
    var el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = '<span>' + esc(s) + '</span>' + (undo ? '<button>' + esc(t('undo')) + '</button>' : '');
    if (undo) $('button', el).onclick = function () { el.classList.remove('on'); undo(); };
    el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, undo ? 4500 : 2400);
  }
  function errText(e) {
    var m = (e && e.message) || '';
    if (/slow down/i.test(m)) return t('slowDown');
    if (/row-level security|not allowed|permission/i.test(m)) return S.cur && S.byId[S.cur] && S.byId[S.cur].kind === 'dm' ? t('dmBlocked') : t('notAllowed');
    if (/closed/.test(m)) return t('dmClosed'); if (/blocked/.test(m)) return t('dmBlocked');
    if (/size|too large|exceeded/i.test(m)) return t('tooBig');
    if (/mime|type/i.test(m)) return t('badType');
    return t('error');
  }
  function now() { return Date.now() + S.offset; }
  function copy(text) { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast(t('copied')); }, function () { toast(t('error')); }); }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(function (ok) {
      var sh = sheet('<h3>' + esc(title) + '</h3>' + (text ? '<p class="muted">' + esc(text) + '</p>' : '') + '<div class="row2"><button class="btn" data-x="1">' + esc(t('cancel')) + '</button><button class="btn ' + (danger ? 'dang' : 'pri') + '" id="cfok">' + esc(okLabel || t('ok')) + '</button></div>', 'small', function () { ok(false); });
      $('#cfok', sh).onclick = function () { sh._done = 1; close(sh); ok(true); };
    });
  }



  /* ---------------- gestures (phones): swipe back, swipe chats, pull sheets down ---------------- */
  /* a horizontal drag that locks its direction after a few pixels, so vertical scrolling still works */
  function hdrag(el, o) {
    var st = null;
    el.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1 || (o.can && !o.can(e))) { st = null; return; }
      var p = e.touches[0]; st = { x: p.clientX, y: p.clientY, t: Date.now(), lock: 0, dx: 0 };
    }, { passive: true });
    el.addEventListener('touchmove', function (e) {
      if (!st) return; var p = e.touches[0], dx = p.clientX - st.x, dy = p.clientY - st.y;
      if (!st.lock) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.2 && (!o.dir || o.dir * dx > 0)) { st.lock = 1; o.start && o.start(dx); } else { st = null; return; }
      }
      if (e.cancelable) e.preventDefault();
      st.dx = dx; st.v = dx / Math.max(1, Date.now() - st.t); o.move(dx);
    }, { passive: false });
    function end() { if (!st) return; var s0 = st; st = null; if (s0.lock) o.end(s0.dx, s0.dx / Math.max(1, Date.now() - s0.t)); }
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  }
  function noSwipe(e) { return e.target.closest && e.target.closest('input,textarea,pre,.stg,.vw,.recb,.cmr,.ep,.flt,[contenteditable]'); }
  /* like Telegram: drag a chat to the right to go back to the list */
  function backSwipe() {
    var main = $('#main'); if (!main) return;
    var W = 0;
    hdrag(main, {
      dir: 1,
      can: function (e) { return innerWidth < 860 && app.classList.contains('open') && !S.sel && !S.rec && !noSwipe(e) && !$('.sheet') && !$('.cm'); },
      start: function () { W = innerWidth; app.classList.add('swiping'); app.style.setProperty('--sx', '0px'); },
      move: function (dx) { dx = Math.max(0, dx); app.style.setProperty('--sx', dx + 'px'); app.style.setProperty('--sp', (dx / W).toFixed(3)); },
      end: function (dx, v) {
        var go = dx > W * 0.33 || (v > 0.45 && dx > 40);
        app.classList.add('settle'); app.style.setProperty('--sx', (go ? W : 0) + 'px'); app.style.setProperty('--sp', go ? 1 : 0);
        setTimeout(function () { app.classList.remove('swiping', 'settle'); app.style.removeProperty('--sx'); app.style.removeProperty('--sp'); if (go) { S.swiped = 1; location.hash = ''; } }, 230);
        if (go) { tipDone('swipeBack'); if (navigator.vibrate) navigator.vibrate(6); }
      }
    });
  }
  /* swipe a chat row: left archives it, right marks it read / unread */
  function rowSwipe(r, c) {
    var act = null, kind = '';
    hdrag(r, {
      can: function () { return !S.q; },
      start: function (dx) {
        kind = dx < 0 ? (c.kind === 'saved' ? '' : 'arch') : 'read'; if (!kind) return;
        act = document.createElement('div'); act.className = 'ract ' + (dx < 0 ? 'l' : 'r');
        var rd = c.unread || c.mentions;
        act.innerHTML = kind === 'arch' ? ic('archive') + '<b>' + esc(c.archived ? t('unarchive') : t('archive')) + '</b>' : ic(rd ? 'read' : 'unread') + '<b>' + esc(rd ? t('markRead') : t('markUnread')) + '</b>';
        act.style.top = r.offsetTop + 'px'; act.style.height = r.offsetHeight + 'px';
        r.parentNode.insertBefore(act, r); r.classList.add('sw');
      },
      move: function (dx) { if (!act) return; dx = kind === 'arch' ? Math.min(0, dx) : Math.max(0, dx); dx = Math.sign(dx) * Math.min(Math.abs(dx), 160); r.style.transform = 'translateX(' + dx + 'px)'; act.classList.toggle('go', Math.abs(dx) > 80); },
      end: function (dx) {
        if (!act) return; var go = Math.abs(dx) > 80, a = act; act = null;
        r.style.transition = 'transform .25s var(--eo)'; r.style.transform = go && kind === 'arch' ? 'translateX(-100%)' : '';
        r._swiped = Date.now();
        setTimeout(function () {
          a.remove(); r.style.transition = ''; r.classList.remove('sw');
          if (!go) return;
          tipDone('rowSwipe'); if (navigator.vibrate) navigator.vibrate(8);
          if (kind === 'arch') { setM(c, { archived: !c.archived }); toast(c.archived ? t('archivedOk') : t('unarchivedOk'), function () { setM(c, { archived: !c.archived }); }); }
          else if (c.unread || c.mentions) { c.unread = 0; c.mentions = 0; renderList(); badge(); DB.markRead(c.id).catch(function () {}); }
          else if (c.last) { c.unread = 1; renderList(); badge(); DB.setMember(c.id, { last_read_at: new Date(new Date(c.last.at).getTime() - 1000).toISOString() }).catch(function () {}); }
        }, 250);
      }
    });
    r.addEventListener('click', function (e) { if (r._swiped && Date.now() - r._swiped < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  /* settings: drag right to go back a page */
  function setSwipe(p) {
    hdrag(p, {
      dir: 1, can: function (e) { return touch && !noSwipe(e); },
      move: function (dx) { p.style.transition = 'none'; p.style.transform = 'translateX(' + Math.max(0, dx) + 'px)'; },
      end: function (dx, v) {
        p.style.transition = ''; p.style.transform = '';
        if (dx > 90 || (v > 0.45 && dx > 40)) { var b = $('#spb', p); if (b) b.click(); }
      }
    });
  }
  /* sheets on phones: pull down from the top to close */
  function sheetDrag(sh) {
    var sin = $('.sin', sh), st = null;
    sin.addEventListener('touchstart', function (e) { if (sin.scrollTop > 0 || noSwipe(e) || e.target.closest('canvas')) { st = null; return; } st = { y: e.touches[0].clientY, x: e.touches[0].clientX, t: Date.now(), lock: 0, dy: 0 }; }, { passive: true });
    sin.addEventListener('touchmove', function (e) {
      if (!st) return; var dy = e.touches[0].clientY - st.y, dx = e.touches[0].clientX - st.x;
      if (!st.lock) { if (Math.abs(dy) < 8) return; if (dy > 0 && dy > Math.abs(dx)) st.lock = 1; else { st = null; return; } }
      if (e.cancelable) e.preventDefault(); st.dy = Math.max(0, dy); sin.style.transition = 'none'; sin.style.transform = 'translateY(' + st.dy + 'px)';
    }, { passive: false });
    sin.addEventListener('touchend', function () {
      if (!st || !st.lock) { st = null; return; } var dy = st.dy, v = dy / Math.max(1, Date.now() - st.t); st = null;
      sin.style.transition = ''; if (dy > 110 || v > 0.5) { sin.style.transform = 'translateY(110%)'; close(sh); } else sin.style.transform = '';
    });
  }

  /* ---------------- speed: messages of likely chats are fetched before you open them ---------------- */
  var pf = {};
  async function prefetch(id) {
    var c = S.byId[id]; if (!c || S.msgs[id] || pf[id]) return; pf[id] = 1;
    try { var rows = await DB.messages(id, null, c.cleared_at); if (S.msgs[id]) return; rows.reverse(); await enrich(rows); if (!S.msgs[id]) { S.msgs[id] = rows; S.more[id] = rows.length === 40; } } catch (e) {} finally { delete pf[id]; }
  }
  function prefetchTop() {
    var list = S.chats.filter(function (c) { return !c.archived; }).slice(0, 8);
    list.sort(function (a, b) { return (b.unread ? 1 : 0) - (a.unread ? 1 : 0); });
    list.slice(0, 6).reduce(function (p, c) { return p.then(function () { return prefetch(c.id); }); }, new Promise(function (ok) { setTimeout(ok, 900); }));
  }

  /* ---------------- tips: one short hint at a time, each shown once ---------------- */
  function tipsSeen() { try { return JSON.parse(localStorage.getItem('clivo.tips') || '{}'); } catch (e) { return {}; } }
  function tipDone(k) { var o = tipsSeen(); if (o[k]) return; o[k] = 1; try { localStorage.setItem('clivo.tips', JSON.stringify(o)); } catch (e) {} var c = $('#tipc'); if (c && c.getAttribute('data-k') === k) c.remove(); }
  var tipT = 0;
  function tip(k, text, icn) {
    if (tipsSeen()[k] || $('#tipc') || localStorage.getItem('clivo.notips')) return;
    clearTimeout(tipT);
    tipT = setTimeout(function () {
      if (tipsSeen()[k] || $('#tipc') || $('.sheet')) return;
      var d = document.createElement('div'); d.className = 'tipc'; d.id = 'tipc'; d.setAttribute('data-k', k); d.setAttribute('role', 'status');
      d.innerHTML = '<span class="tpi">' + ic(icn || 'help') + '</span><p>' + text + '</p><button class="btn sm" id="tipok">' + esc(t('gotIt')) + '</button>';
      document.body.appendChild(d); requestAnimationFrame(function () { d.classList.add('on'); });
      $('#tipok', d).onclick = function () { d.classList.remove('on'); tipDone(k); setTimeout(function () { d.remove(); }, 250); };
    }, 1400);
  }
  function tipsFor(where) {
    if (where === 'list') { if (touch) tip('rowSwipe', esc(t('tipRow')), 'archive'); else tip('ctrlk', esc(t('tipCtrlK')), 'search'); }
    if (where === 'chat') { if (touch && innerWidth < 860) tip('swipeBack', esc(t('tipBack')), 'back'); else tip('holdMsg', esc(t('tipHold')), 'more'); if (tipsSeen().swipeBack || !touch) tip(touch ? 'holdMsg' : 'mention', esc(touch ? t('tipHold') : t('tipMention')), touch ? 'more' : 'msg'); }
  }

  /* ---------------- coming from a project: "talk about this" and screenshots ----------------
     A project hands over { app, name, topic, url, chat, help, img } either through IndexedDB
     (same site) or the address (#share=..., from Sprachwerk and ClivEdu Class). */
  var SRC_HOSTS = ['clivesystems.online', 'www.clivesystems.online', 'clivesystems.netlify.app', 'sprachwerkclive.netlify.app', 'clivedu.me', 'www.clivedu.me', 'cliveduclass.netlify.app', location.host];
  var APP_CHAT = { vaqt: 'vaqt', reja: 'reja', gap: 'russian', hisob: 'math', sprachwerk: 'german', class: 'english', clivedu: 'english', site: 'clive', games: 'games' };
  function safeUrl(u) { try { var x = new URL(u, location.href); return /^https?:$/.test(x.protocol) && SRC_HOSTS.indexOf(x.host) >= 0 ? x.href : ''; } catch (e) { return ''; } }
  function idb(mode, fn) {
    return new Promise(function (ok) {
      if (!window.indexedDB) return ok(null);
      var rq = indexedDB.open('clivo-share', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
      rq.onerror = function () { ok(null); };
      rq.onsuccess = function () { try { var tx = rq.result.transaction('kv', mode), st = tx.objectStore('kv'), r = fn(st); tx.oncomplete = function () { ok(r && 'result' in r ? r.result : null); rq.result.close(); }; tx.onerror = function () { ok(null); }; } catch (e) { ok(null); } };
    });
  }
  function dataBlob(u) { var m = /^data:([^;,]+)(;base64)?,(.*)$/.exec(u || ''); if (!m) return null; var b = atob(m[3]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: m[1] }); }
  /* run at load, before sign-in: move a share from the address into IndexedDB so it survives the sign-in */
  var shareReady = (function () {
    var h = location.hash || '', m = /^#share=(.+)$/.exec(h);
    if (!m) return Promise.resolve();
    history.replaceState(null, '', location.pathname + location.search);
    var o = null; try { o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { try { o = JSON.parse(decodeURIComponent(m[1])); } catch (e2) {} }
    if (!o || typeof o !== 'object') return Promise.resolve();
    if (typeof o.img === 'string') o.img = dataBlob(o.img);
    o.at = Date.now();
    return idb('readwrite', function (st) { st.put(o, 'pending'); });
  })();
  async function takeShare() {
    await shareReady;
    var o = await idb('readonly', function (st) { return st.get('pending'); });
    if (!o) return;
    await idb('readwrite', function (st) { st.delete('pending'); });
    if (!o.at || Date.now() - o.at > 30 * 60e3) return;
    shareSheet(o);
  }
  function slugChat(slug) { return S.chats.filter(function (c) { return c.slug === slug; })[0]; }
  function srcOf(o) { var s = { app: String(o.app || '').slice(0, 20), name: String(o.name || o.app || '').slice(0, 40), topic: String(o.topic || '').slice(0, 140) }; var u = safeUrl(o.url); if (u) s.url = u; return s; }
  function srcChip(d) {
    var s = d && d.src; if (!s || !s.name) return '';
    var u = s.url && safeUrl(s.url), inner = ic('open') + '<span><b>' + esc(s.name) + '</b>' + (s.topic ? '<small>' + esc(s.topic) + '</small>' : '') + '</span>';
    return u ? '<a class="srcl" href="' + esc(u) + '" target="_blank" rel="noopener">' + inner + '</a>' : '<span class="srcl">' + inner + '</span>';
  }
  function shareSheet(o) {
    var src = srcOf(o), home = slugChat(APP_CHAT[src.app] || o.chat) || slugChat('clive'), pick = home ? home.id : (S.chats[0] && S.chats[0].id);
    var img = o.img instanceof Blob ? o.img : null, strokes = [], cur = null, pen = false, col = '#FF453A', url = img ? URL.createObjectURL(img) : '';
    var targets = S.chats.filter(function (c) { return canPost(c) && !c.archived && !(c.kind === 'dm' && c.other && S.blocked[c.other.id]); });
    targets.sort(function (a, b) { return (b.id === pick) - (a.id === pick); });
    var sh = sheet('<h3 class="shh">' + ic(o.help ? 'help' : 'msg') + '<span>' + esc(o.help ? t('askHelp') : tf('shareFrom', { app: src.name })) + '</span></h3>' +
      srcChip({ src: src }) +
      (img ? '<div class="shot" id="shot"><span class="shf"><img id="simg" alt="" draggable="false"><canvas id="scv"></canvas></span></div>' +
        '<div class="shtools"><button class="btn sm" id="spen">' + ic('edit2') + esc(t('markUp')) + '</button><span class="sws" id="sws">' + ['#FF453A', '#FFD60A', '#FFFFFF', '#000000'].map(function (k, i) { return '<button data-col="' + k + '" class="' + (i ? '' : 'on') + '" style="--sw:' + k + '" aria-label="' + k + '"></button>'; }).join('') + '</span><button class="ib" id="sund" title="' + esc(t('undo')) + '" aria-label="' + esc(t('undo')) + '">' + ic('back') + '</button></div>' : '') +
      '<textarea id="stx" rows="2" maxlength="2000" placeholder="' + esc(t('shareP')) + '">' + esc(o.help ? t('helpText') : String(o.text || '').slice(0, 600)) + '</textarea>' +
      '<p class="lh">' + esc(t('sendTo')) + '</p><div class="stg" id="stg">' + targets.slice(0, 24).map(function (c) { return '<button data-t="' + c.id + '" class="' + (c.id === pick ? 'on' : '') + '">' + chatAvatar(c, 44) + '<span>' + esc(chatTitle(c)) + '</span></button>'; }).join('') + '</div>' +
      '<div class="row2"><button class="btn" data-x="1">' + esc(t('cancel')) + '</button><button class="btn pri" id="sgo">' + ic('send') + esc(t('send')) + '</button></div>', 'tall share', function () { if (url) URL.revokeObjectURL(url); });
    $$('#stg [data-t]', sh).forEach(function (b) { b.onclick = function () { pick = b.getAttribute('data-t'); $$('#stg [data-t]', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); anim(b, 'pop'); }; });
    var cv = $('#scv', sh), im = $('#simg', sh), W = 0, H = 0;
    function paint() {
      if (!cv) return; var g = cv.getContext('2d'); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
      strokes.forEach(function (st) { g.strokeStyle = st.c; g.lineWidth = Math.max(4, W / 160); g.beginPath(); st.p.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke(); });
    }
    if (img) {
      im.onload = function () { W = cv.width = im.naturalWidth; H = cv.height = im.naturalHeight; paint(); };
      im.src = url;
      function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
      cv.addEventListener('pointerdown', function (e) { if (!pen) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = { c: col, p: [pt(e)] }; strokes.push(cur); paint(); });
      cv.addEventListener('pointermove', function (e) { if (!cur) return; cur.p.push(pt(e)); paint(); });
      ['pointerup', 'pointercancel'].forEach(function (k) { cv.addEventListener(k, function () { cur = null; }); });
      $('#spen', sh).onclick = function () { pen = !pen; this.classList.toggle('on', pen); $('#shot', sh).classList.toggle('pen', pen); };
      $('#sund', sh).onclick = function () { strokes.pop(); paint(); };
      $$('#sws [data-col]', sh).forEach(function (b) { b.onclick = function () { col = b.getAttribute('data-col'); $$('#sws button', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); if (!pen) $('#spen', sh).click(); }; });
    }
    $('#sgo', sh).onclick = async function () {
      var c = S.byId[pick]; if (!c) return; var btn = this, cap = $('#stx', sh).value.trim(); btn.disabled = true;
      try {
        if (img) {
          var w = W, h = H, sc = Math.min(1, 1920 / Math.max(w, h)), out = document.createElement('canvas'); out.width = Math.round(w * sc); out.height = Math.round(h * sc);
          var g = out.getContext('2d'); g.drawImage(im, 0, 0, out.width, out.height); g.drawImage(cv, 0, 0, out.width, out.height);
          var blob = await new Promise(function (ok) { out.toBlob(ok, 'image/webp', 0.86); });
          toast(t('sending'));
          var path = await DB.upload(c.id, blob, 'webp', 'image/webp');
          sh._done = 1; close(sh); location.hash = 'c/' + c.id;
          post(c, 'image', cap, { path: path, w: out.width, h: out.height, src: src });
        } else {
          sh._done = 1; close(sh); location.hash = 'c/' + c.id;
          post(c, 'text', cap || src.topic || src.name, { src: src });
        }
      } catch (e) { btn.disabled = false; toast(errText(e)); }
    };
  }

  /* ---------------- start ---------------- */
  function screen(html) { app.className = 'app solo'; app.innerHTML = '<div class="solo-in">' + html + '</div>'; }
  async function start() {
    /* show what we had last time straight away; the server catches up underneath */
    var c0 = DB.cached();
    if (c0) { try { DB.prime(c0.me); S.chats = c0.chats; S.byId = {}; S.chats.forEach(function (c) { S.byId[c.id] = c; }); shell(); renderList(); app.classList.add('warm'); } catch (e) { c0 = null; } }
    if (!c0) screen(LOGO + '<p class="muted">' + esc(t('loading')) + '</p>');
    try { await DB.start(); }
    catch (e) {
      if (e.code === 'nocid') return screen(LOGO + '<h1>' + esc(t('needCid')) + '</h1><p class="muted">' + esc(t('needCidP')) + '</p><a class="btn pri" href="../me.html">' + ic('user') + esc(t('openCid')) + '</a>');
      if (e.code === 'notready') return screen(LOGO + '<h1>' + esc(t('notReady')) + '</h1><p class="muted">' + esc(t('notReadyP')) + '</p><a class="btn" href="../">' + ic('orbit') + 'Clive orbit</a>');
      screen(LOGO + '<h1>' + esc(t('error')) + '</h1><p class="muted">' + esc(e.message || '') + '</p><button class="btn pri" id="rt">' + esc(t('retry')) + '</button>'); $('#rt').onclick = start; return;
    }
    var bl = DB.blocks().then(function (l) { l.forEach(function (b) { S.blocked[b] = 1; }); }).catch(function () {});
    if (!c0) shell();
    await Promise.all([loadChats(), bl]);
    renderList(); app.classList.remove('warm'); S.ready = true;
    DB.on('me', function () { var b = $('#b-me'); if (b) b.innerHTML = avatar(DB.me, 36); });
    wire();
    if (!localStorage.getItem('clivo.rules')) rulesSheet();
    route();
    takeShare();
    prefetchTop();
    tipsFor('list');
  }
  function shell() {
    var me = DB.me;
    app.className = 'app';
    app.innerHTML =
      '<aside class="side" id="side"><header class="sh">' +
        '<button class="mebtn" id="b-me" aria-label="' + esc(t('settings')) + '">' + avatar(me, 36) + '</button>' +
        '<a class="brand" href="#">' + LOGO + '<b>Clivo</b></a>' +
        '<button class="ib" id="b-new" title="' + esc(t('newChat')) + '" aria-label="' + esc(t('newChat')) + '">' + ic('edit2') + '</button>' +
        '<button class="ib" id="b-set" title="' + esc(t('settings')) + '" aria-label="' + esc(t('settings')) + '">' + ic('gear') + '</button></header>' + (PW ? PW.side() : '') +
        '<div class="sbar">' + ic('search') + '<input id="q" type="search" placeholder="' + esc(t('searchP')) + '" autocomplete="off"><kbd>Ctrl K</kbd></div>' +
        '<nav class="flt" id="flt">' + ['all', 'unread', 'projects', 'direct', 'groups'].map(function (f) { return '<button data-f="' + f + '" class="' + (S.filter === f ? 'on' : '') + '">' + esc(t(f)) + '</button>'; }).join('') + '</nav>' +
        '<div class="list" id="list" role="list"></div>' +
        (me.banned ? '<p class="banned">' + ic('ban') + esc(t('bannedNote')) + '</p>' : '') +
        '<div class="setp" id="setp" hidden></div>' +
      '</aside><main class="main" id="main"></main>';
    $('#b-new').onclick = newChatSheet;
    $('#b-me').onclick = function () { openSettings('main'); };
    $('#b-set').onclick = function () { openSettings('main'); };
    $('#q').oninput = function () { S.q = this.value.trim().toLowerCase(); renderList(); searchAll(); };
    $('#q').onkeydown = function (e) { if (e.key === 'Escape') { this.value = ''; S.q = ''; renderList(); searchAll(); this.blur(); } if (e.key === 'Enter') { var f = $('#list .row'); if (f) f.click(); } };
    $$('#flt button').forEach(function (b) { b.onclick = function () { S.filter = b.getAttribute('data-f'); $$('#flt button').forEach(function (x) { x.classList.toggle('on', x === b); }); S.listOk = 0; renderList(); }; });
    UI.hold($('#b-new'), function (e) { UI.menu([{ ic: 'msg', t: t('newChat'), act: newChatSheet }, { ic: 'users', t: t('newGroup'), act: groupSheet }, { ic: 'save', t: t('saved'), act: openSavedChat }], { x: e.clientX, y: e.clientY }); });
    emptyMain();
    backSwipe(); setSwipe($('#setp'));
    if (PW) PW.bindSide();
  }
  function emptyMain() {
    if (S.cur) return;
    $('#main').innerHTML = '<div class="pick wall w-' + esc(PR.wall(null)) + '">' + LOGO + '<h2>' + esc(t('pickChat')) + '</h2><p class="muted">' + esc(t('pickChatP')) + '</p></div>';
    app.classList.remove('open');
  }
  async function loadChats() {
    try { S.chats = await DB.myChats(); } catch (e) { toast(errText(e)); return; }
    S.byId = {}; S.chats.forEach(function (c) { S.byId[c.id] = c; });
    DB.keepChats(S.chats);
    var hh = hidden(); S.chats.forEach(function (c) { if (c.last && (c.last.deleted || hh[c.last.id])) refreshLast(c); });
    sortChats(); renderList(); badge();
    if (S.cur && S.byId[S.cur]) { headerSub(); pinnedBar(); }
  }
  function sortChats() { S.chats.sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || new Date(b.last_msg_at) - new Date(a.last_msg_at); }); }
  function badge() {
    var n = S.chats.reduce(function (a, c) { return a + (isMuted(c) || c.archived ? 0 : c.unread || 0); }, 0);
    document.title = (n ? '(' + n + ') ' : '') + 'Clivo';
  }

  /* ---------------- the chat list ---------------- */
  function who(uid) { return uid === DB.me.id ? t('you') : ((S.people[uid] || {}).name || '').split(' ')[0]; }
  function draftOf(id) { var d = ''; try { d = localStorage.getItem('clivo.d.' + id) || ''; } catch (e) {} return d.trim(); }
  function preview(c) {
    var dr = S.cur !== c.id && draftOf(c.id); if (dr) return '<b class="drf">' + esc(t('draft')) + ':</b> ' + esc(UI.plain(dr).slice(0, 80));
    var l = c.last; if (!l) return '<i>' + esc(c.kind === 'saved' ? t('savedP') : c.about || (c.kind === 'dm' ? t('sayHi') : '')) + '</i>';
    var tp = S.typing[c.id]; if (tp && Object.keys(tp).some(function (k) { return tp[k].until > Date.now(); })) return '<em class="ty">' + esc(t('typing')) + '</em>';
    var w = l.user_id === DB.me.id ? t('you') + ': ' : (c.kind !== 'dm' && c.kind !== 'saved' && l.user_id && S.people[l.user_id] ? who(l.user_id) + ': ' : '');
    if (l.deleted) return '<i>' + esc(t('deleted')) + '</i>';
    var b = { image: '📷 ' + t('photo'), voice: '🎤 ' + t('voice'), file: '📎 ' + ((l.data && l.data.name) || t('file')), progress: '📈 ' + t('progress'), system: t('created') }[l.kind];
    if (l.kind === 'game') { var gty = l.data && l.data.type; b = (gty === 'poll' ? '📊 ' + t('poll') : ({ todo: '☑️ ', event: '📅 ', math: '➗ ', chess: '♟️ ', call: (l.data && l.data.mode === 'lesson' ? '🎓 ' : '📞 ') }[gty] || '🎲 ') + t('g_' + gty)); }
    if (l.kind === 'system') return '<i>' + esc(b) + '</i>';
    if (l.kind === 'text' && /^:wg-[a-z]+:$/.test(String(l.body || '').trim())) b = '🐺 ' + t('sticker');
    return esc(w) + esc(b || UI.plain(l.body));
  }
  function rowHTML(c) {
    var un = c.unread || 0, mu = isMuted(c);
    return '<a class="row' + (S.cur === c.id ? ' on' : '') + (c.pinned ? ' pinned' : '') + '" href="#c/' + c.id + '" role="listitem" data-c="' + c.id + '">' + chatAvatar(c, 52) +
      '<span class="rt"><span class="r1"><b>' + esc(chatTitle(c)) + (PW ? PW.rowBadge(c) : '') + (c.official ? ' <span class="vf">' + ic('check') + '</span>' : '') + (mu ? ic('mute', 'mi') : '') + '</b>' +
      (c.last && c.last.user_id === DB.me.id && !c.last.deleted ? ic('checks', 'tk' + (c.others_read && new Date(c.others_read) >= new Date(c.last.at) ? ' rd' : '')) : '') + '<time>' + esc(listTime(c.last ? c.last.at : null)) + '</time></span>' +
      '<span class="r2"><span class="pv">' + preview(c) + '</span>' + (c.mentions ? '<em class="at">@</em>' : '') + (un ? '<em class="' + (mu ? 'mut' : '') + '">' + (un > 99 ? '99+' : un) + '</em>' : (c.pinned ? ic('pin', 'pn') : '')) + '</span></span></a>';
  }
  function renderList() {
    var box = $('#list'); if (!box) return;
    var arch = S.chats.filter(function (c) { return c.archived; });
    var rows = S.chats.filter(function (c) {
      if (!!c.archived !== S.archive && !S.q) return false;
      if (S.filter === 'unread' && !(c.unread || c.mentions)) return false;
      if (S.filter === 'projects' && !c.official) return false;
      if (S.filter === 'direct' && c.kind !== 'dm') return false;
      if (S.filter === 'groups' && (c.kind !== 'group' || c.official)) return false;
      if (c.kind === 'dm' && c.other && S.blocked[c.other.id]) return false;
      if (S.q && chatTitle(c).toLowerCase().indexOf(S.q) < 0) return false;
      return true;
    });
    var h = '';
    if (S.archive) h += '<button class="arch back" id="arch">' + ic('back') + '<span>' + esc(t('archived')) + '</span></button>';
    else if (arch.length && !S.q) { var au = arch.reduce(function (a, c) { return a + (c.unread || 0); }, 0); h += '<button class="arch" id="arch">' + ic('archive') + '<span>' + esc(t('archived')) + ' <small>' + arch.length + '</small></span>' + (au ? '<em>' + au + '</em>' : '') + '</button>'; }
    var unc = rows.filter(function (c) { return c.unread || c.mentions; });
    if (S.filter === 'unread' && unc.length > 1) h += '<button class="arch allrd" id="allrd">' + ic('read') + '<span>' + esc(t('markAllRead')) + ' <small>' + unc.length + '</small></span></button>';
    h += rows.map(rowHTML).join('');
    if (!rows.length) h += '<p class="muted c lempty">' + esc(S.q ? t('nothingFound') : S.filter === 'unread' ? t('allRead') : t('noChats')) + '</p>';
    var before = {}, unr = {}, moving = PR.get('motion') && box.offsetParent && S.listOk;
    if (moving) $$('#list .row[data-c]').forEach(function (r) { var k = r.getAttribute('data-c'); before[k] = r.getBoundingClientRect().top; var em = r.querySelector('.r2>em'); unr[k] = em ? em.textContent : ''; });
    box.innerHTML = h + '<div id="ppl"></div><div id="mres"></div>';
    if (!S.listOk && rows.length) {
      S.listOk = 1;
      if (PR.get('motion')) { box.classList.add('st'); $$('#list .row[data-c]').slice(0, 16).forEach(function (r, i) { r.style.setProperty('--k', i); }); setTimeout(function () { box.classList.remove('st'); }, 900); }
    } else if (moving) {
      $$('#list .row[data-c]').forEach(function (r) {
        var k = r.getAttribute('data-c'), y0 = before[k], em = r.querySelector('.r2>em');
        if (em && em.textContent !== unr[k]) anim(em, 'pop');
        if (y0 == null) { anim(r, 'nw'); return; }
        var d = y0 - r.getBoundingClientRect().top; if (Math.abs(d) < 2) return;
        r.style.transition = 'none'; r.style.transform = 'translateY(' + d + 'px)'; if (d > 0) r.classList.add('lift');
        requestAnimationFrame(function () { requestAnimationFrame(function () { r.style.transition = 'transform .42s cubic-bezier(.2,.8,.2,1)'; r.style.transform = ''; setTimeout(function () { r.style.transition = ''; r.classList.remove('lift'); }, 450); }); });
      });
    }
    var a = $('#arch'); if (a) a.onclick = function () { S.archive = !S.archive; S.listOk = 0; renderList(); };
    $$('#list .row[data-c]').forEach(function (r) {
      var c = S.byId[r.getAttribute('data-c')]; UI.hold(r, function (e) { chatMenu(c, e, r); });
      r.addEventListener(touch ? 'touchstart' : 'mouseenter', function () { prefetch(c.id); }, { passive: true });
      if (touch) rowSwipe(r, c);
    });
    var ar = $('#allrd'); if (ar) ar.onclick = function () { unc.forEach(function (c) { c.unread = 0; c.mentions = 0; DB.markRead(c.id).catch(function () {}); }); renderList(); badge(); toast(t('allMarked')); };
  }
  var pplT = 0;
  function searchAll() {
    clearTimeout(pplT);
    var box = $('#ppl'), mb = $('#mres'); if (!box) return;
    if (S.q.length < 2) { box.innerHTML = ''; mb.innerHTML = ''; return; }
    var q = S.q;
    pplT = setTimeout(async function () {
      try {
        var ps = (await DB.people(q)).filter(function (p) { return !S.blocked[p.id]; });
        ps.forEach(function (p) { S.people[p.id] = Object.assign(S.people[p.id] || {}, p); });
        if (q !== S.q) return;
        box.innerHTML = ps.length ? '<p class="lh">' + esc(t('people')) + '</p>' + ps.map(function (p) { return '<button class="row" data-p="' + p.id + '">' + avatar(p, 46, true) + '<span class="rt"><b>' + esc(p.name) + roleBadge(p) + '</b><span class="pv">' + esc(p.bio || seen(p)) + '</span></span></button>'; }).join('') : '';
        $$('#ppl [data-p]').forEach(function (b) { b.onclick = function () { profileSheet(b.getAttribute('data-p')); }; UI.hold(b, function (e) { personMenu(b.getAttribute('data-p'), e); }); });
      } catch (e) {}
      if (q.length < 3) { mb.innerHTML = ''; return; }
      try {
        var ms = (await DB.search(q)).filter(function (m) { return S.byId[m.chat_id] && !(m.user_id && S.blocked[m.user_id]); });
        if (q !== S.q) return;
        mb.innerHTML = ms.length ? '<p class="lh">' + esc(t('messages')) + '</p>' + ms.slice(0, 30).map(function (m) {
          var c = S.byId[m.chat_id], b = UI.plain(m.body), i = b.toLowerCase().indexOf(q), s0 = Math.max(0, i - 24);
          var snip = (s0 ? '…' : '') + esc(b.slice(s0, i)) + '<mark>' + esc(b.substr(i, q.length)) + '</mark>' + esc(b.slice(i + q.length, i + q.length + 60));
          return '<button class="row" data-m="' + m.id + '" data-mc="' + m.chat_id + '">' + chatAvatar(c, 46) + '<span class="rt"><span class="r1"><b>' + esc(chatTitle(c)) + '</b><time>' + esc(listTime(m.created_at)) + '</time></span><span class="pv">' + (m.author && c.kind !== 'dm' ? esc(m.author.name.split(' ')[0]) + ': ' : '') + snip + '</span></span></button>';
        }).join('') : '';
        $$('#mres [data-m]').forEach(function (b) { b.onclick = function () { S.jump = b.getAttribute('data-m'); var cid = b.getAttribute('data-mc'); if (S.cur === cid) jumpTo(S.jump); else location.hash = 'c/' + cid; }; });
      } catch (e) {}
    }, 260);
  }
  function roleBadge(p) { return p && p.role === 'owner' ? ' <span class="badge" title="' + esc(t('ownerBadge')) + '">' + ic('check') + '</span>' : ''; }

  /* the menu for a chat (right-click or hold on its row, or ⋮ in its header) */
  function muteItems(c) {
    function mute(ms) { var until = ms ? new Date(Date.now() + ms).toISOString() : null; setM(c, { muted: !ms, mute_until: until }); toast(t('muted')); }
    return [{ ic: 'clock', t: t('mute1h'), act: function () { mute(3600e3); } }, { ic: 'clock', t: t('mute8h'), act: function () { mute(8 * 3600e3); } }, { ic: 'clock', t: t('mute1d'), act: function () { mute(864e5); } }, { ic: 'clock', t: t('mute7d'), act: function () { mute(7 * 864e5); } }, { ic: 'mute', t: t('muteForever'), act: function () { mute(0); } }];
  }
  async function setM(c, f) {
    var old = {}; Object.keys(f).forEach(function (k) { old[k] = c[k]; c[k] = f[k]; });
    sortChats(); renderList(); badge(); if (S.cur === c.id) headerSub();
    try { await DB.setMember(c.id, f); } catch (e) { Object.assign(c, old); sortChats(); renderList(); toast(errText(e)); }
  }
  function chatMenu(c, e, held) {
    if (!c) return;
    var items = [
      { ic: c.pinned ? 'unpin' : 'pin', t: c.pinned ? t('unpinChat') : t('pinChat'), act: function () { if (!c.pinned && S.chats.filter(function (x) { return x.pinned; }).length >= 5) return toast(t('pinLimit')); setM(c, { pinned: !c.pinned }); } },
      isMuted(c) ? { ic: 'bell', t: t('unmute'), act: function () { setM(c, { muted: false, mute_until: null }); } } : { ic: 'mute', t: t('mute'), sub: muteItems(c) },
      c.unread || c.mentions ? { ic: 'read', t: t('markRead'), act: function () { c.unread = 0; c.mentions = 0; renderList(); badge(); DB.markRead(c.id).catch(function () {}); } }
        : (c.last ? { ic: 'unread', t: t('markUnread'), act: function () { c.unread = Math.max(1, c.unread || 0); renderList(); badge(); DB.setMember(c.id, { last_read_at: new Date(new Date(c.last.at).getTime() - 1000).toISOString() }).catch(function () {}); } } : null),
      c.kind === 'saved' ? null : { ic: 'archive', t: c.archived ? t('unarchive') : t('archive'), act: function () { setM(c, { archived: !c.archived }); toast(c.archived ? t('archivedOk') : t('unarchivedOk'), function () { setM(c, { archived: !c.archived }); }); } },
      '-',
      { ic: 'info', t: c.kind === 'dm' ? t('profile') : t('info'), act: function () { if (c.kind === 'dm' && c.other) profileSheet(c.other.id); else infoSheet(c); } },
      { ic: 'clean', t: t('clearHistory'), danger: true, act: function () { clearHistory(c); } },
      (!c.official && c.kind !== 'saved') ? { ic: 'exit', t: c.kind === 'dm' ? t('deleteChat') : t('leave'), danger: true, act: function () { leaveChat(c); } } : null
    ];
    UI.menu(items, { x: e.clientX, y: e.clientY, held: held, touch: e.touch });
  }
  async function clearHistory(c) {
    if (!(await confirmBox(t('clearHistory'), t('clearQ'), t('clear'), true))) return;
    var ts = new Date().toISOString();
    await setM(c, { cleared_at: ts, last_read_at: ts });
    c.last = null; c.unread = 0; delete S.msgs[c.id]; renderList();
    if (S.cur === c.id) openChat(c.id);
  }
  async function leaveChat(c) {
    if (!(await confirmBox(c.kind === 'dm' ? t('deleteChat') : t('leave'), c.kind === 'dm' ? t('deleteDmQ') : t('leaveQ'), c.kind === 'dm' ? t('delete') : t('leave'), true))) return;
    try { await DB.leave(c.id); delete S.msgs[c.id]; if (S.cur === c.id) location.hash = ''; await loadChats(); } catch (e) { toast(errText(e)); }
  }
  function personMenu(uid, e, chat) {
    var p = S.people[uid] || {}; if (uid === DB.me.id) return;
    UI.menu([
      { ic: 'user', t: t('profile'), act: function () { profileSheet(uid); } },
      { ic: 'msg', t: t('message'), act: function () { dmWith(uid); } },
      chat && chat.kind !== 'dm' && $('#tx') ? { ic: 'at', t: t('mention'), act: function () { insertMention(uid, p.name); } } : null,
      '-',
      S.blocked[uid] ? { ic: 'ban', t: t('unblock'), act: function () { unblockUser(uid); } } : { ic: 'ban', t: t('block'), danger: true, act: function () { blockUser(uid); } },
      chat && isAdmin(chat) && chat.kind === 'group' && !chat.official ? { ic: 'exit', t: t('removeFromGroup'), danger: true, act: async function () { try { await DB.kick(chat.id, uid); toast('✓'); loadChats(); } catch (er) { toast(errText(er)); } } } : null
    ], { x: e.clientX, y: e.clientY, title: p.name, touch: e.touch });
  }
  async function dmWith(uid) { try { var id = await DB.openDM(uid); await loadChats(); location.hash = 'c/' + id; } catch (e) { toast(errText(e)); } }
  async function openSavedChat() { try { var id = await DB.openSaved(); if (!S.byId[id]) await loadChats(); location.hash = 'c/' + id; } catch (e) { toast(errText(e)); } }

  /* ---------------- routing ---------------- */
  function route() {
    if (!S.ready) return;
    var h = (location.hash || '').slice(1).split('/');
    if (h[0] === 'to' && h[1]) { var sc = slugChat(decodeURIComponent(h[1])); history.replaceState(null, '', '#' + (sc ? 'c/' + sc.id : '')); if (sc) openChat(sc.id); else route(); return; }
    if (h[0] === 'c' && h[1]) openChat(h[1]);
    else { var was = app.classList.contains('open') && innerWidth < 860 && !S.swiped; S.swiped = 0; leaveChatView(); emptyMain(); renderList(); if (was) anim($('#side'), 'enter'); }
  }
  function leaveChatView() { if (S.rec) { S.rec.cancel(); S.rec = null; } S.cur = null; S.sel = null; S.search = null; DB.watch(null); }
  window.addEventListener('hashchange', route);

  /* ---------------- a chat ---------------- */
  function canPost(c) { return !DB.me.banned && (c.kind !== 'channel' || DB.me.role === 'owner' || c.my_role === 'admin'); }
  async function openChat(id) {
    var c = S.byId[id];
    if (!c) { await loadChats(); c = S.byId[id]; if (!c) { location.hash = ''; return; } }
    var fresh = S.cur !== id;
    if (fresh) { if (S.rec) { S.rec.cancel(); S.rec = null; } S.sel = null; S.search = null; S.opening = id; }
    S.cur = id; S.reply = null; S.editing = null;
    if (S.q && !S.jump) { S.q = ''; var qi = $('#q'); if (qi) qi.value = ''; }
    app.classList.add('open');
    DB.watch(id);
    renderList();
    $('#main').innerHTML =
      '<header class="chh" id="chh"></header><div class="pinb" id="pinb" hidden></div><div class="srch" id="srch" hidden></div>' +
      '<div class="msgs wall w-' + esc(PR.wall(id)) + '" id="msgs" role="log" aria-live="polite"><div id="ml"></div></div>' +
      '<button class="jump" id="jump" hidden aria-label="' + esc(t('toBottom')) + '">' + ic('down') + '<em id="jn"></em></button>' +
      '<button class="jump at" id="jat" hidden aria-label="@">@</button>' +
      (canPost(c) ? '<div class="cmp" id="cmp"><div class="bar" id="rbar" hidden></div><div class="mnt" id="mnt" hidden></div><div class="cin" id="cin"></div></div>'
        : '<div class="cmp ro">' + (c.kind === 'channel' ? '<button class="btn sm" id="chmute">' + ic(isMuted(c) ? 'bell' : 'mute') + esc(isMuted(c) ? t('unmute') : t('mute')) + '</button>' : esc(t('bannedNote'))) + '</div>');
    if (fresh) { anim($('#main'), 'enter'); tipsFor('chat'); }
    header();
    pinnedBar();
    if (canPost(c)) composer(c);
    var cm = $('#chmute'); if (cm) cm.onclick = function () { setM(c, isMuted(c) ? { muted: false, mute_until: null } : { muted: true }); openChat(id); };
    var ml = $('#msgs');
    S.stick = true;
    /* stay pinned to the newest message while photos, games and reactions finish loading */
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { if (S.stick && S.cur === id) ml.scrollTop = ml.scrollHeight; }); ro.observe($('#ml')); ml._ro = ro; }
    ml.addEventListener('scroll', function () {
      var near = ml.scrollHeight - ml.scrollTop - ml.clientHeight < 140;
      S.stick = ml.scrollHeight - ml.scrollTop - ml.clientHeight < 24;
      $('#jump').hidden = near; if (near) { $('#jn').textContent = ''; markRead(); }
      if (ml.scrollTop < 120 && S.more[id] && !ml._loading) older(id);
    });
    $('#jump').onclick = function () { scrollEnd(true); };
    $('#jat').onclick = function () { var m = $$('#ml .msg.menme').pop(); if (m) { m.scrollIntoView({ block: 'center', behavior: 'smooth' }); flash(m); } $('#jat').hidden = true; };
    ml.addEventListener('click', function (e) { if (S.sel) { var el = e.target.closest('.msg[data-id]'); if (el && !e.target.closest('.chk')) toggleSel(el.getAttribute('data-id')); } });
    S.sep[id] = null;
    var fromCache = false;
    if (!S.msgs[id]) {
      var mc = msgCache(id);
      if (mc) { S.msgs[id] = mc; S.more[id] = true; fromCache = true; refreshMsgs(id); }
      else {
        $('#ml').innerHTML = '<div class="skel">' + [62, 40, 70, 34, 55].map(function (w, i) { return '<i class="' + (i % 2 ? 'r' : '') + '" style="width:' + w + '%"></i>'; }).join('') + '</div>';
        try { var rows = await DB.messages(id, null, c.cleared_at); S.msgs[id] = rows.reverse(); S.more[id] = rows.length === 40; }
        catch (e) { $('#ml').innerHTML = '<p class="muted c">' + esc(errText(e)) + '</p>'; return; }
        if (S.cur !== id) return;
        enrich(S.msgs[id]).then(function () { if (S.cur === id) keepBottom(renderMsgs); });
      }
    }
    var list = S.msgs[id];
    if (c.unread && list.length) {
      var others = list.filter(function (m) { return m.user_id !== DB.me.id && !m.deleted_at; });
      var first = others[Math.max(0, others.length - c.unread)]; if (first) S.sep[id] = first.id;
    }
    renderMsgs();
    if (S.jump) { var j = S.jump; S.jump = null; jumpTo(j); }
    else if (S.sep[id] && c.unread > 3) { var sp = $('#ml .unsep'); if (sp) sp.scrollIntoView({ block: 'start' }); }
    else scrollEnd(false);
    $('#jat').hidden = !c.mentions;
    if (PW) PW.openChat(c);
    markRead();
    if (!touch && $('#tx')) $('#tx').focus();
  }
  function header() {
    var c = S.byId[S.cur], h = $('#chh'); if (!c || !h) return;
    if (S.sel) {
      var n = S.sel.size, list = Array.from(S.sel).map(findMsg).filter(Boolean), allMine = list.length && list.every(function (m) { return m.user_id === DB.me.id || DB.me.role === 'owner'; });
      h.className = 'chh sel';
      h.innerHTML = '<button class="ib" id="sx" aria-label="' + esc(t('cancel')) + '">' + ic('x') + '</button><b class="seln">' + esc(tf('selected', { n: n })) + '</b>' +
        '<button class="ib" id="scp" title="' + esc(t('copy')) + '"' + (n ? '' : ' disabled') + '>' + ic('copy') + '</button><button class="ib" id="sfw" title="' + esc(t('forward')) + '"' + (n ? '' : ' disabled') + '>' + ic('fwd') + '</button>' +
        '<button class="ib warn" id="sdl" title="' + esc(t('delete')) + '"' + (n ? '' : ' disabled') + '>' + ic('trash') + '</button>';
      $('#sx').onclick = function () { S.sel = null; header(); renderMsgs(); };
      $('#scp').onclick = function () { copy(list.filter(function (m) { return m.kind === 'text'; }).map(function (m) { return (m.author ? m.author.name + ': ' : '') + m.body; }).join('\n')); };
      $('#sfw').onclick = function () { forwardSheet(list); };
      $('#sdl').onclick = function () { deleteMsgs(list, allMine); };
      return;
    }
    h.className = 'chh';
    h.innerHTML = '<a class="ib back" href="#" aria-label="' + esc(t('back')) + '">' + ic('back') + (unreadElsewhere() ? '<em class="bu">' + unreadElsewhere() + '</em>' : '') + '</a>' +
      '<button class="chi" id="chi">' + chatAvatar(c, 42) + '<span class="ct"><b>' + esc(chatTitle(c)) + (c.official ? ' <span class="vf">' + ic('check') + '</span>' : '') + (isMuted(c) ? ic('mute', 'mi') : '') + '</b><small id="sub"></small></span></button>' +
      (PW && PW.callBtn ? PW.callBtn(c) : '') + '<button class="ib" id="b-srch" title="' + esc(t('searchChat')) + ' (Ctrl F)" aria-label="' + esc(t('searchChat')) + '">' + ic('search') + '</button>' +
      '<button class="ib" id="b-more" aria-label="' + esc(t('more')) + '">' + ic('more') + '</button>';
    $('#chi').onclick = function () { if (c.kind === 'dm' && c.other) profileSheet(c.other.id); else infoSheet(c); };
    $('#b-srch').onclick = function () { chatSearch(true); };
    if (PW && PW.bindCall) PW.bindCall(c);
    $('#b-more').onclick = function (e) { var r = this.getBoundingClientRect(); headerMenu(c, { clientX: r.right - 230, clientY: r.bottom + 4 }); };
    UI.hold($('#chi'), function (e) { headerMenu(c, e); });
    headerSub();
  }
  function unreadElsewhere() { return S.chats.reduce(function (a, x) { return a + (x.id === S.cur || isMuted(x) || x.archived ? 0 : x.unread || 0); }, 0); }
  function headerMenu(c, e) {
    UI.menu([
      { ic: 'search', t: t('searchChat'), hint: 'Ctrl F', act: function () { chatSearch(true); } },
      isMuted(c) ? { ic: 'bell', t: t('unmute'), act: function () { setM(c, { muted: false, mute_until: null }); header(); } } : { ic: 'mute', t: t('mute'), sub: muteItems(c) },
      { ic: c.pinned ? 'unpin' : 'pin', t: c.pinned ? t('unpinChat') : t('pinChat'), act: function () { setM(c, { pinned: !c.pinned }); } },
      { ic: 'select', t: t('selectMsgs'), act: function () { S.sel = new Set(); header(); renderMsgs(); } },
      { ic: 'wall', t: t('wallpaper'), act: function () { wallSheet(c); } },
    ].concat(PW ? PW.headerItems(c) : []).concat([
      { ic: 'info', t: c.kind === 'dm' ? t('profile') : t('info'), act: function () { if (c.kind === 'dm' && c.other) profileSheet(c.other.id); else infoSheet(c); } },
      '-',
      { ic: 'clean', t: t('clearHistory'), danger: true, act: function () { clearHistory(c); } },
      (!c.official && c.kind !== 'saved') ? { ic: 'exit', t: c.kind === 'dm' ? t('deleteChat') : t('leave'), danger: true, act: function () { leaveChat(c); } } : null
    ]), { x: e.clientX, y: e.clientY, touch: e.touch });
  }
  function headerSub() {
    var c = S.byId[S.cur], el = $('#sub'); if (!c || !el) return;
    var tp = S.typing[c.id] || {}, names = Object.keys(tp).filter(function (k) { return tp[k].until > Date.now(); }).map(function (k) { return tp[k].n; });
    if (names.length) { el.innerHTML = '<em class="ty">' + esc(c.kind === 'dm' ? t('typing') : names.slice(0, 2).join(', ') + ' ' + (names.length > 1 ? t('typingMany') : t('typing'))) + '</em>'; return; }
    if (c.kind === 'dm' && c.other && PW && PW.statusLine(Object.assign({}, c.other, S.people[c.other.id]))) { el.textContent = PW.statusLine(Object.assign({}, c.other, S.people[c.other.id])); el.className = 'stl'; }
    else if (c.kind === 'dm' && c.other) { el.textContent = seen(S.people[c.other.id] ? Object.assign({}, c.other, S.people[c.other.id]) : c.other); el.className = DB.online(c.other.id) ? 'onl' : ''; }
    else if (c.kind === 'saved') el.textContent = t('savedP');
    else { var on = 0; (S.mem[c.id] || []).forEach(function (m) { if (DB.online(m.user_id)) on++; }); el.textContent = tf('membersN', { n: c.members || 0 }) + (on > 1 ? ', ' + tf('onlineN', { n: on }) : ''); el.className = ''; if (!S.mem[c.id]) members(c.id).then(headerSub); }
  }
  async function members(cid) {
    if (S.mem[cid]) return S.mem[cid];
    try { var ms = await DB.members(cid); ms.forEach(function (m) { if (m.profile) S.people[m.user_id] = Object.assign(S.people[m.user_id] || {}, m.profile); }); S.mem[cid] = ms; } catch (e) { S.mem[cid] = []; }
    return S.mem[cid];
  }

  /* pinned message bar */
  async function pinnedBar() {
    var c = S.byId[S.cur], b = $('#pinb'); if (!c || !b) return;
    if (!c.pinned_msg) { b.hidden = true; return; }
    var m = findMsg(c.pinned_msg) || S.pinMsg[c.pinned_msg];
    if (!m) { try { m = await DB.message(c.pinned_msg); S.pinMsg[c.pinned_msg] = m; } catch (e) {} }
    if (!m || S.cur !== c.id) { b.hidden = true; return; }
    b.hidden = false;
    b.innerHTML = '<button class="pinx" id="pjump">' + ic('pin') + '<span><b>' + esc(t('pinnedMsg')) + '</b><small>' + esc(msgSummary(m)) + '</small></span></button>' + (canPin(c) ? '<button class="ib" id="punp" title="' + esc(t('unpin')) + '">' + ic('x') + '</button>' : '');
    $('#pjump').onclick = function () { jumpTo(m.id); };
    var u = $('#punp'); if (u) u.onclick = function () { pinMsg(c, null); };
  }
  async function pinMsg(c, m) {
    var old = c.pinned_msg; c.pinned_msg = m ? m.id : null; if (m) S.pinMsg[m.id] = m; pinnedBar();
    try { await DB.pin(c.id, m ? m.id : null); toast(m ? t('pinned') : t('unpinned')); } catch (e) { c.pinned_msg = old; pinnedBar(); toast(errText(e)); }
  }
  function msgSummary(m) {
    if (!m) return ''; if (m.deleted_at) return t('deleted');
    return { image: '📷 ' + (m.body || t('photo')), voice: '🎤 ' + t('voice') + ' ' + VO.clock((m.data || {}).dur || 0), file: '📎 ' + ((m.data || {}).name || t('file')), progress: '📈 ' + ((m.data || {}).title || t('progress')), game: (m.data && m.data.type === 'poll' ? '📊 ' + t('poll') : '🎲 ' + t('g_' + (m.data || {}).type)) }[m.kind] || UI.plain(m.body);
  }

  /* search inside a chat */
  function chatSearch(on) {
    var b = $('#srch'); if (!b) return;
    if (!on) { S.search = null; b.hidden = true; $$('#ml .msg.hit').forEach(function (x) { x.classList.remove('hit'); }); return; }
    S.search = { q: '', res: [], i: 0 }; b.hidden = false;
    b.innerHTML = ic('search') + '<input id="sq" type="search" placeholder="' + esc(t('searchChat')) + '" autocomplete="off"><span id="sn"></span><button class="ib" id="sup" aria-label="↑">' + ic('down', 'up') + '</button><button class="ib" id="sdn" aria-label="↓">' + ic('down') + '</button><button class="ib" id="scl" aria-label="' + esc(t('close')) + '">' + ic('x') + '</button>';
    var qi = $('#sq'), tm = 0; qi.focus();
    function show() { var s = S.search; $('#sn').textContent = s.res.length ? (s.i + 1) + ' / ' + s.res.length : (s.q.length > 1 ? t('nothingFound') : ''); if (s.res[s.i]) jumpTo(s.res[s.i].id, true); }
    qi.oninput = function () { var v = qi.value.trim(); clearTimeout(tm); tm = setTimeout(async function () { if (!S.search) return; S.search.q = v; S.search.res = v.length > 1 ? await DB.search(v, S.cur).catch(function () { return []; }) : []; S.search.i = 0; show(); }, 280); };
    qi.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); } if (e.key === 'Escape') chatSearch(false); };
    function step(d) { var s = S.search; if (!s || !s.res.length) return; s.i = (s.i + d + s.res.length) % s.res.length; show(); }
    $('#sup').onclick = function () { step(1); }; $('#sdn').onclick = function () { step(-1); }; $('#scl').onclick = function () { chatSearch(false); };
  }
  async function jumpTo(id, hit) {
    var tries = 0;
    while (!$('#ml .msg[data-id="' + id + '"]') && S.more[S.cur] && tries < 25) { tries++; await older(S.cur, true); }
    var el = $('#ml .msg[data-id="' + id + '"]');
    if (!el) return toast(t('notFound'));
    $$('#ml .msg.hit').forEach(function (x) { x.classList.remove('hit'); });
    el.scrollIntoView({ block: 'center', behavior: PR.get('motion') ? 'smooth' : 'auto' });
    if (hit) el.classList.add('hit'); else flash(el);
  }
  function flash(el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 1400); }
  async function older(id, quiet) {
    var ml = $('#msgs'), list = S.msgs[id]; if (!list || !list.length || !ml) return;
    ml._loading = true;
    try {
      var rows = await DB.messages(id, list[0].created_at, (S.byId[id] || {}).cleared_at); await enrich(rows);
      var h0 = ml.scrollHeight, top0 = ml.scrollTop;
      S.msgs[id] = rows.reverse().concat(list); S.more[id] = rows.length === 40;
      if (S.cur === id) { renderMsgs(); if (!quiet || true) ml.scrollTop = ml.scrollHeight - h0 + top0; }
    } catch (e) {}
    ml._loading = false;
  }
  async function enrich(rows) {
    rows.forEach(function (m) { if (m.author) S.people[m.author.id] = Object.assign(S.people[m.author.id] || {}, m.author); });
    var ids = rows.map(function (m) { return m.id; }).filter(function (x) { return !/^tmp/.test(x); });
    try { (await DB.reactions(ids)).forEach(addReact); } catch (e) {}
    var gids = rows.filter(function (m) { return m.kind === 'game' && m.data && m.data.game_id && !S.games[m.data.game_id]; }).map(function (m) { return m.data.game_id; });
    await Promise.all(gids.map(function (g) { return DB.game(g).then(function (row) { S.games[g] = row; }).catch(function () {}); }));
  }
  function addReact(r) { var o = S.reacts[r.message_id] = S.reacts[r.message_id] || {}; var a = o[r.emoji] = o[r.emoji] || []; if (a.indexOf(r.user_id) < 0) a.push(r.user_id); }
  function dropReact(r) { var o = S.reacts[r.message_id]; if (!o || !o[r.emoji]) return; o[r.emoji] = o[r.emoji].filter(function (u) { return u !== r.user_id; }); if (!o[r.emoji].length) delete o[r.emoji]; }
  function scrollEnd(smooth) { var ml = $('#msgs'); if (!ml) return; S.stick = true; ml.scrollTo({ top: ml.scrollHeight, behavior: smooth && PR.get('motion') ? 'smooth' : 'auto' }); }
  var readT = 0;
  function markRead() {
    var c = S.byId[S.cur]; if (!c || document.hidden) return;
    var ml = $('#msgs'); if (ml && ml.scrollHeight - ml.scrollTop - ml.clientHeight > 200 && c.unread) return;
    if (c.unread || c.mentions) { c.unread = 0; c.mentions = 0; renderList(); badge(); }
    clearTimeout(readT); readT = setTimeout(function () { DB.markRead(c.id).catch(function () {}); }, 400);
  }

  /* ---------------- messages ---------------- */
  function visible(list) { var h = hidden(); return list.filter(function (m) { return !(m.user_id && S.blocked[m.user_id]) && !h[m.id] && !m.deleted_at && !m._gone; }); }
  function renderMsgs() {
    var id = S.cur, c = S.byId[id]; if (!c || !$('#ml')) return;
    var list = visible(S.msgs[id] || []), out = [], lastDay = null;
    $('#msgs').classList.toggle('selm', !!S.sel);
    if (!list.length) { $('#ml').innerHTML = '<div class="empty">' + chatAvatar(c, 76) + '<p>' + esc(c.kind === 'saved' ? t('savedEmpty') : t('emptyChat')) + '</p>' + (c.kind === 'dm' ? '<button class="btn sm" id="hi">👋 ' + esc(t('sayHiBtn')) + '</button>' : '') + '</div>'; var hi = $('#hi'); if (hi) hi.onclick = function () { post(c, 'text', '👋', {}); }; return; }
    list.forEach(function (m, i) {
      var dk = dayKey(m.created_at);
      if (dk !== lastDay) { out.push('<div class="day"><span>' + esc(dayLabel(m.created_at)) + '</span></div>'); lastDay = dk; }
      if (S.sep[id] === m.id) { out.push('<div class="unsep"><span>' + esc(t('unreadMsgs')) + '</span></div>'); if (PW) out.push(PW.catchup(list, i, c)); }
      var prev = list[i - 1], next = list[i + 1];
      var first = !prev || prev.user_id !== m.user_id || prev.kind === 'system' || dayKey(prev.created_at) !== dk || new Date(m.created_at) - new Date(prev.created_at) > 300000 || S.sep[id] === m.id;
      var last = !next || next.user_id !== m.user_id || next.kind === 'system' || dayKey(next.created_at) !== dk || new Date(next.created_at) - new Date(m.created_at) > 300000 || S.sep[id] === next.id;
      out.push(msgHTML(m, c, first, last));
    });
    $('#ml').innerHTML = out.join('');
    $$('#ml .msg').forEach(bindMsg);
    if (PW) PW.afterRender(c);
    keepMsgs(id);
    var opening = S.opening === id && PR.get('motion'), n = list.length;
    if (S.opening === id) S.opening = null;
    list.forEach(function (m, i) {
      var el = null;
      if (opening && i >= n - 8) { el = $('#ml .msg[data-id="' + m.id + '"]'); if (el) { el.classList.add('st'); el.style.setProperty('--k', i - Math.max(0, n - 8)); } }
      else if (!m._seen && !opening && i >= n - 4 && PR.get('motion')) { el = $('#ml .msg[data-id="' + m.id + '"]'); if (el) { anim(el, 'in'); m._inAt = Date.now(); } }
      else if (m._inAt && Date.now() - m._inAt < 380) { el = $('#ml .msg[data-id="' + m.id + '"]'); if (el) { el.classList.add('in'); el.style.setProperty('--ad', (m._inAt - Date.now()) + 'ms'); } }
      m._seen = 1;
    });
    if (opening) setTimeout(function () { $$('#ml .msg.st').forEach(function (e) { e.classList.remove('st'); }); }, 900);
  }
  /* ---------- the last messages of each chat are kept on this device, so chats open at once ---------- */
  function msgCache(id) { try { var l = JSON.parse(localStorage.getItem('clivo.mc.' + id) || 'null'); return Array.isArray(l) && l.length ? l : null; } catch (e) { return null; } }
  var mcT = {};
  function keepMsgs(id) {
    clearTimeout(mcT[id]);
    mcT[id] = setTimeout(function () {
      var l = (S.msgs[id] || []).filter(function (m) { return !m._tmp && !m._fail && !/^tmp/.test(m.id); }).slice(-30).map(function (m) { var o = {}; Object.keys(m).forEach(function (k) { if (k[0] !== '_') o[k] = m[k]; }); return o; });
      try {
        localStorage.setItem('clivo.mc.' + id, JSON.stringify(l));
        var idx = JSON.parse(localStorage.getItem('clivo.mcl') || '[]').filter(function (x) { return x !== id; }); idx.unshift(id);
        idx.slice(24).forEach(function (x) { localStorage.removeItem('clivo.mc.' + x); }); localStorage.setItem('clivo.mcl', JSON.stringify(idx.slice(0, 24)));
      } catch (e) {}
    }, 700);
  }
  function keepBottom(fn) { var ml = $('#msgs'), near = ml && ml.scrollHeight - ml.scrollTop - ml.clientHeight < 60; fn(); if (near) scrollEnd(false); }
  async function refreshMsgs(id) {
    var c = S.byId[id]; if (!c) return;
    try {
      var rows = (await DB.messages(id, null, c.cleared_at)).reverse(), cur = S.msgs[id] || [], seen = {};
      await enrich(rows);
      rows.forEach(function (m) { seen[m.id] = 1; m._seen = 1; });
      var last = rows.length ? rows[rows.length - 1].created_at : '';
      cur.forEach(function (m) { if (!seen[m.id] && (m._tmp || m._fail || (last && m.created_at > last))) rows.push(m); });
      var sig = function (l) { return l.map(function (m) { return m.id + (m.edited_at || '') + (m.deleted_at || '') + (S.reacts[m.id] ? JSON.stringify(S.reacts[m.id]) : ''); }).join(); };
      var changed = sig(rows) !== sig(cur);
      S.msgs[id] = rows; S.more[id] = rows.length >= 40;
      if (changed && S.cur === id) keepBottom(renderMsgs); else keepMsgs(id);
    } catch (e) {}
  }
  /* let messages leave with a small exit animation, then redraw */
  function outMsgs(ids) {
    if (!PR.get('motion')) return Promise.resolve();
    var els = ids.map(function (i) { return $('#ml .msg[data-id="' + i + '"]'); }).filter(Boolean);
    if (!els.length) return Promise.resolve();
    els.forEach(function (e) { e.style.height = e.offsetHeight + 'px'; e.classList.add('out'); });
    return new Promise(function (ok) { setTimeout(ok, 300); });
  }
  function tick(m, c) {
    if (m._tmp) return '<span class="st">' + ic('clock') + '</span>';
    if (m._fail) return '<span class="st err">!</span>';
    var rd = c.kind === 'saved' || (c.others_read && new Date(c.others_read) >= new Date(m.created_at));
    return ic(rd ? 'checks' : 'check', 'tk' + (rd ? ' rd' : ''));
  }
  function msgHTML(m, c, first, last) {
    if (m.kind === 'system') { var wh = m.user_id === DB.me.id ? t('you2') : ((m.author && m.author.name) || ''); return '<div class="sys">' + esc(wh + ' ' + t('created')) + '</div>'; }
    var mine = m.user_id === DB.me.id, a = m.author || S.people[m.user_id] || {}, grp = c.kind !== 'dm' && c.kind !== 'saved', d = m.data || {};
    var showName = first && !mine && grp, menMe = d.mentions && d.mentions.indexOf(DB.me.id) >= 0;
    var cls = 'msg k-' + m.kind + (sticker(m) ? ' stk' : '') + (mine ? ' mine' : '') + (first ? ' first' : '') + (last ? ' last' : '') + (m._tmp ? ' tmp' : '') + (m._fail ? ' fail' : '') + (menMe ? ' menme' : '') + (S.sel && S.sel.has(m.id) ? ' chosen' : '') + (PW ? PW.msgClass(m, c) : '');
    var body;
    if (m.deleted_at) body = '<p class="del">' + ic('trash') + esc(t('deleted')) + '</p>';
    else if (m.kind === 'image') body = '<button class="img" data-img="1"><img data-path="' + esc(d.path || '') + '" alt="" style="aspect-ratio:' + ((d.w && d.h) ? d.w + '/' + d.h : '4/3') + '" draggable="false">' + (PR.get('autoPhotos') ? '' : '<span class="tapl">' + ic('down') + esc(t('tapLoad')) + '</span>') + '</button>' + (m.body ? '<p class="tx">' + UI.fmt(m.body, d.mn, DB.me.id) + '</p>' : '');
    else if (m.kind === 'voice') body = VO.html(d);
    else if (m.kind === 'file') body = fileHTML(d);
    else if (m.kind === 'progress') body = progressCard(d);
    else if (m.kind === 'game') body = '<div class="game" data-game="' + esc(d.game_id) + '"></div>';
    else body = '<p class="tx' + (emojiOnly(m.body) ? ' big' : '') + (sticker(m) ? ' stkr' : '') + '">' + UI.fmt(m.body, d.mn, DB.me.id) + '</p>';
    var fw = (d.fwd && !m.deleted_at ? '<p class="fwd">' + ic('fwd') + esc(t('fwdFrom')) + ' <b>' + esc(d.fwd) + '</b></p>' : '') + srcChip(d);
    var rp = '';
    if (m.reply_to && !m.deleted_at) {
      var orig = findMsg(m.reply_to);
      rp = '<button class="rq" data-jump="' + esc(m.reply_to) + '" style="--q:' + (orig ? hue(orig.user_id) : 'var(--acc)') + '"><b>' + esc(orig ? ((orig.author && orig.author.name) || (S.people[orig.user_id] || {}).name || '') : '…') + '</b><span>' + esc(orig ? msgSummary(orig) : t('olderMsg')) + '</span></button>';
    }
    var rx = reactsHTML(m.id);
    var meta = '<span class="meta" title="' + esc(full(m.created_at)) + '">' + (d.silent ? ic('silent', 'sl') : '') + (m.edited_at && !m.deleted_at ? esc(t('edited')) + ' ' : '') + esc(time(m.created_at)) + (mine ? tick(m, c) : '') + '</span>';
    return '<div class="' + cls + '" data-id="' + esc(m.id) + '">' + (S.sel ? '<span class="chk">' + ic('check') + '</span>' : '') +
      (!mine && grp ? '<span class="mav">' + (last ? '<button class="avb" data-prof="' + esc(m.user_id) + '">' + avatar(a, 34) + '</button>' : '') + '</span>' : '') +
      '<div class="bub">' + (showName ? '<button class="nm" data-prof="' + esc(m.user_id) + '" style="color:' + hue(m.user_id) + '">' + esc(a.name || '…') + roleBadge(a) + (PW ? PW.nameBadge(m.user_id, a) : '') + '</button>' : '') + fw + rp + body + (PW ? PW.msgExtra(m, c) : '') + (rx ? '<div class="rx">' + rx + '</div>' : '') + meta + '</div>' +
      (m._fail ? '<button class="retry" data-retry="1">' + esc(t('failed')) + '</button>' : '') + '</div>';
  }
  function fileHTML(d) {
    var ext = String(d.name || '').split('.').pop().toLowerCase(), k = /pdf/.test(ext) ? 'pdf' : /docx?|odt|rtf/.test(ext) ? 'doc' : /xlsx?|csv/.test(ext) ? 'xls' : /pptx?/.test(ext) ? 'ppt' : /zip|rar|7z/.test(ext) ? 'zip' : /mp3|wav|ogg|m4a/.test(ext) ? 'aud' : 'oth';
    return '<button class="fil k' + k + '" data-file="1"><span class="fi">' + esc((ext || 'file').slice(0, 4).toUpperCase()) + '</span><span class="fn"><b>' + esc(d.name || t('file')) + '</b><small>' + esc(UI.size(d.size || 0)) + ' · ' + esc(t('download')) + '</small></span></button>';
  }
  function reactsHTML(id) {
    var o = S.reacts[id]; if (!o) return '';
    return Object.keys(o).map(function (e) { var mine = o[e].indexOf(DB.me.id) >= 0, ps = o[e].slice(0, 3); return '<button class="re' + (mine ? ' me' : '') + '" data-re="' + esc(e) + '"><span>' + UI.emo(e) + '</span>' + (o[e].length > 3 || S.byId[S.cur] && S.byId[S.cur].kind === 'dm' ? '<b>' + o[e].length + '</b>' : '<span class="rav">' + ps.map(function (u) { return avatar(S.people[u] || { id: u }, 18); }).join('') + '</span>') + '</button>'; }).join('');
  }
  function findMsg(id) { return (S.msgs[S.cur] || []).filter(function (m) { return m.id === id; })[0]; }
  function bindMsg(el) {
    var id = el.getAttribute('data-id'), m = findMsg(id); if (!m) return;
    var c = S.byId[S.cur];
    $$('[data-prof]', el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); if (S.sel) return; profileSheet(b.getAttribute('data-prof')); }; UI.hold(b, function (e) { personMenu(b.getAttribute('data-prof'), e, c); }); });
    $$('[data-re]', el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); toggleReact(m, b.getAttribute('data-re')); }; UI.hold(b, function (e) { reactorsMenu(m, b.getAttribute('data-re'), e); }); });
    var j = $('[data-jump]', el); if (j) j.onclick = function (e) { e.stopPropagation(); jumpTo(j.getAttribute('data-jump')); };
    var rt = $('[data-retry]', el); if (rt) rt.onclick = function () { retry(m); };
    $$('.spo', el).forEach(function (s) { s.onclick = function (e) { e.stopPropagation(); s.classList.add('shown'); }; });
    var img = $('img[data-path]', el); if (img) { if (PR.get('autoPhotos') || m._loadImg) loadImg(img); else $('[data-img]', el).onclick = function (e) { e.stopPropagation(); m._loadImg = 1; var tl = $('.tapl', el); if (tl) tl.remove(); loadImg(img); this.onclick = null; }; }
    var ib = $('[data-img]', el); if (ib && (PR.get('autoPhotos') || m._loadImg)) ib.onclick = function (e) { e.stopPropagation(); if (S.sel) return; lightbox(m); };
    var fb = $('[data-file]', el); if (fb) fb.onclick = function (e) { e.stopPropagation(); if (!S.sel) download(m); };
    var vc = $('.voice', el); if (vc) VO.bind(vc, m.data || {}, function () { return DB.mediaUrl(m.data.path); });
    var g = $('[data-game]', el); if (g) drawGame(g.getAttribute('data-game'));
    $$('a[data-link]', el).forEach(function (a) { UI.hold(a, function (e) { UI.menu([{ ic: 'open', t: t('openLink'), act: function () { window.open(a.href, '_blank', 'noopener'); } }, { ic: 'link', t: t('copyLink'), act: function () { copy(a.href); } }], { x: e.clientX, y: e.clientY, title: a.href.slice(0, 60), touch: e.touch }); }); });
    if (PW) PW.bindMsg(el, m, c);
    if (m._tmp || m.kind === 'system') return;
    var bub = $('.bub', el);
    UI.hold(el, function (e) { if (S.sel) return toggleSel(id); if (e.target.closest && e.target.closest('a[data-link],[data-prof],[data-re]')) return; msgMenu(m, el, e); });
    /* double tap = quick reaction; swipe right on phones = reply */
    var lastTap = 0, x0 = 0, y0 = 0, dx = 0, sw = false;
    bub.addEventListener('pointerup', function (e) {
      if (S.sel || e.target.closest('button,a,input,.game,.voice')) return;
      var n = Date.now(); if (n - lastTap < 300 && !m.deleted_at) { toggleReact(m, PR.get('dbl'), true); lastTap = 0; } else lastTap = n;
    });
    if (touch && PR.get('swipeReply')) {
      var badge = null, armed = false;
      var swEnd = function () {
        if (!sw) return; sw = false;
        el.classList.add('swback'); el.style.transform = '';
        if (badge) { var b0 = badge; badge = null; b0.classList.add('out'); setTimeout(function () { b0.remove(); }, 260); }
        setTimeout(function () { el.classList.remove('swback', 'swr'); }, 260);
        if (dx < -60) setReply(m);
        armed = false;
      };
      bub.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; sw = false; armed = false; }, { passive: true });
      bub.addEventListener('touchmove', function (e) {
        var mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
        if (!sw && mx < -14 && Math.abs(my) < 18 && !m.deleted_at && canPost(c)) {
          sw = true; el.classList.remove('swback');
          badge = document.createElement('span'); badge.className = 'swi'; badge.innerHTML = '<svg viewBox="0 0 36 36" class="swr-ring"><circle cx="18" cy="18" r="16"/></svg>' + ic('reply');
          bub.appendChild(badge);
        }
        if (!sw) return;
        /* rubber band: follows the finger, then resists past the trigger point */
        var raw = Math.min(mx + 14, 0), d = raw > -64 ? raw : -64 - Math.pow(-raw - 64, .7);
        dx = Math.max(d, -96);
        var pr = Math.min(-dx / 64, 1);
        el.style.transform = 'translateX(' + dx + 'px)';
        if (badge) badge.style.setProperty('--p', pr.toFixed(3));
        var on = dx < -60;
        if (on !== armed) { armed = on; el.classList.toggle('swr', on); if (on && navigator.vibrate) navigator.vibrate(10); }
      }, { passive: true });
      bub.addEventListener('touchend', swEnd);
      bub.addEventListener('touchcancel', function () { dx = 0; swEnd(); });
    }
    if (!touch && !m.deleted_at) {
      var hv = document.createElement('span'); hv.className = 'hov';
      hv.innerHTML = (canPost(c) ? '<button title="' + esc(t('reply')) + '">' + ic('reply') + '</button>' : '') + '<button title="' + esc(PR.get('dbl')) + '">' + UI.emo(PR.get('dbl')) + '</button><button title="' + esc(t('more')) + '">' + ic('more') + '</button>';
      var hb = hv.querySelectorAll('button'), k = 0;
      if (canPost(c)) hb[k++].onclick = function (e) { e.stopPropagation(); setReply(m); };
      hb[k++].onclick = function (e) { e.stopPropagation(); toggleReact(m, PR.get('dbl')); };
      hb[k].onclick = function (e) { e.stopPropagation(); var r = this.getBoundingClientRect(); msgMenu(m, el, { clientX: r.left, clientY: r.bottom + 4 }); };
      el.appendChild(hv);
    }
  }
  function reactorsMenu(m, e, ev) {
    var us = ((S.reacts[m.id] || {})[e] || []);
    UI.menu(us.map(function (u) { var p = S.people[u] || {}; return { e: e, t: u === DB.me.id ? t('you') : (p.name || '…'), act: function () { if (u !== DB.me.id) profileSheet(u); } }; }), { x: ev.clientX, y: ev.clientY, touch: ev.touch });
  }
  async function toggleReact(m, e, pop) {
    if (m.deleted_at || DB.me.banned || /^tmp/.test(m.id)) return;
    var o = S.reacts[m.id] || {}, mine = (o[e] || []).indexOf(DB.me.id) >= 0, r = { message_id: m.id, user_id: DB.me.id, emoji: e };
    if (mine) dropReact(r); else addReact(r);
    S.people[DB.me.id] = Object.assign(S.people[DB.me.id] || {}, DB.me);
    redraw(m.id);
    if (!mine) anim($('.msg[data-id="' + m.id + '"] [data-re="' + CSS.escape(e) + '"]'), 'pop');
    if (pop && !mine) { var el = $('.msg[data-id="' + m.id + '"] .bub'); if (el) { var h = document.createElement('i'); h.className = 'heart'; h.innerHTML = UI.emo(e); el.appendChild(h); setTimeout(function () { h.remove(); }, 900); } }
    try { if (mine) await DB.unreact(m.id, e); else await DB.react(m.id, m.chat_id, e); }
    catch (er) { if (mine) addReact(r); else dropReact(r); redraw(m.id); }
  }
  function redraw(id) {
    var el = $('#ml .msg[data-id="' + id + '"]'), m = findMsg(id); if (!el || !m) return;
    if (m.deleted_at) { outMsgs([id]).then(renderMsgs); return; }
    var tmp = document.createElement('div');
    tmp.innerHTML = msgHTML(m, S.byId[S.cur], el.classList.contains('first'), el.classList.contains('last'));
    var n = tmp.firstChild; el.replaceWith(n); bindMsg(n);
  }
  var urls = {};
  async function signed(p) { if (urls[p] && urls[p].until > Date.now()) return urls[p].u; var u = await DB.mediaUrl(p).catch(function () { return null; }); if (u) urls[p] = { u: u, until: Date.now() + 50 * 60e3 }; return u; }
  async function loadImg(img) { var p = img.getAttribute('data-path'); if (!p) return; var u = await signed(p); if (u) img.src = u; }
  async function download(m) {
    var d = m.data || {}; toast(t('downloading'));
    var u = await DB.mediaUrl(d.path, d.name || 'clivo-file').catch(function () { return null; });
    if (!u) return toast(t('error'));
    var a = document.createElement('a'); a.href = u; a.download = d.name || ''; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  }
  async function lightbox(m) {
    var src = await signed(m.data.path); if (!src) return;
    var lb = document.createElement('div'); lb.className = 'lb';
    lb.innerHTML = '<div class="lbt"><span>' + avatar(m.author || S.people[m.user_id], 34) + '<span><b>' + esc((m.author || S.people[m.user_id] || {}).name || '') + '</b><small>' + esc(full(m.created_at)) + '</small></span></span>' +
      '<button class="ib" data-a="fwd" title="' + esc(t('forward')) + '">' + ic('fwd') + '</button><button class="ib" data-a="dl" title="' + esc(t('save')) + '">' + ic('down') + '</button><button class="ib" data-a="x" title="' + esc(t('close')) + '">' + ic('x') + '</button></div>' +
      '<img src="' + esc(src) + '" alt="" draggable="false">' + (m.body ? '<p class="lbc">' + UI.fmt(m.body) + '</p>' : '');
    document.body.appendChild(lb);
    var img = $('img', lb), z = 1;
    function shut() { lb.remove(); document.removeEventListener('keydown', key, true); }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); shut(); } }
    document.addEventListener('keydown', key, true);
    lb.onclick = function (e) { var a = e.target.closest('[data-a]'); if (a) { var k = a.getAttribute('data-a'); if (k === 'x') shut(); if (k === 'dl') saveImage(m); if (k === 'fwd') { shut(); forwardSheet([m]); } return; } if (e.target === lb) shut(); };
    img.onclick = function (e) { e.stopPropagation(); z = z === 1 ? 2 : 1; img.style.transform = 'scale(' + z + ')'; };
    UI.hold(img, function (e) { UI.menu([{ ic: 'down', t: t('saveImage'), act: function () { saveImage(m); } }, { ic: 'fwd', t: t('forward'), act: function () { shut(); forwardSheet([m]); } }, { ic: 'copy', t: t('copyImage'), act: function () { copyImage(src); } }], { x: e.clientX, y: e.clientY, touch: e.touch }); });
  }
  async function saveImage(m) { var u = await DB.mediaUrl(m.data.path, 'clivo-' + m.id.slice(0, 8) + '.webp').catch(function () { return null; }); if (!u) return; var a = document.createElement('a'); a.href = u; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); }
  async function copyImage(src) {
    try { var b = await (await fetch(src)).blob(); var bm = await createImageBitmap(b), cv = document.createElement('canvas'); cv.width = bm.width; cv.height = bm.height; cv.getContext('2d').drawImage(bm, 0, 0); var png = await new Promise(function (ok) { cv.toBlob(ok, 'image/png'); }); await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); toast(t('copied')); } catch (e) { toast(t('error')); }
  }

  /* the message menu: right-click, press and hold, or ⋯ */
  function msgMenu(m, el, e) {
    if (m.deleted_at) return;
    tipDone('holdMsg');
    var c = S.byId[S.cur], mine = m.user_id === DB.me.id, owner = DB.me.role === 'owner', grp = c.kind !== 'dm' && c.kind !== 'saved';
    var sel = !touch && window.getSelection && String(window.getSelection()) && el.contains(window.getSelection().anchorNode) ? String(window.getSelection()) : '';
    var pinned = c.pinned_msg === m.id, poster = canPost(c);
    var items = [
      poster ? { ic: 'reply', t: t('reply'), act: function () { setReply(m); } } : null,
      grp && !mine && m.user_id && !S.blocked[m.user_id] ? { ic: 'msg', t: t('replyPrivately'), act: async function () { await dmWith(m.user_id); setTimeout(function () { var tx = $('#tx'); if (tx) { tx.value = '> ' + UI.plain(m.body).slice(0, 80) + '\n'; tx.focus(); grow(tx); sendState(); } }, 400); } } : null,
      sel ? { ic: 'copy', t: t('copySel'), act: function () { copy(sel); } } : null,
      m.body && m.kind !== 'game' ? { ic: 'copy', t: t('copyText'), act: function () { copy(UI.plain(m.body)); } } : null,
      touch && m.body && m.kind === 'text' ? { ic: 'text', t: t('selectText'), act: function () { selectTextSheet(m); } } : null,
      mine && m.kind === 'text' && poster ? { ic: 'edit', t: t('edit'), act: function () { setEdit(m); } } : null,
      canPin(c) ? { ic: pinned ? 'unpin' : 'pin', t: pinned ? t('unpin') : t('pin'), act: function () { pinMsg(c, pinned ? null : m); } } : null,
      m.kind !== 'game' && m.kind !== 'system' ? { ic: 'fwd', t: t('forward'), act: function () { forwardSheet([m]); } } : null,
      m.kind !== 'game' && c.kind !== 'saved' ? { ic: 'save', t: t('saveToSaved'), act: function () { saveToSaved(m); } } : null,
      m.kind === 'image' ? { ic: 'down', t: t('saveImage'), act: function () { saveImage(m); } } : null,
      m.kind === 'file' || m.kind === 'voice' ? { ic: 'down', t: t('download'), act: function () { download(m); } } : null,
      { ic: 'select', t: t('select'), act: function () { S.sel = new Set([m.id]); header(); renderMsgs(); } },
      { ic: 'info', t: t('msgInfo'), act: function () { msgInfo(m); } },
      '-',
      { ic: 'trash', t: t('delete'), danger: true, act: function () { deleteMsgs([m], mine || owner); } },
      !mine && m.user_id ? { ic: 'flag', t: t('report'), danger: true, act: function () { reportSheet(m); } } : null
    ];
    if (PW) { var px = PW.menuItems(m, c, sel), at = items.indexOf('-'); items.splice.apply(items, [at, 0].concat(px)); }
    var mineR = Object.keys(S.reacts[m.id] || {}).filter(function (k) { return S.reacts[m.id][k].indexOf(DB.me.id) >= 0; });
    UI.menu(items, { x: e.clientX, y: e.clientY, held: el, touch: e.touch, react: DB.me.banned ? null : { list: PR.get('quick'), mine: mineR, more: true, pick: function (em) { toggleReact(m, em); } } });
  }
  function selectTextSheet(m) { var sh = sheet('<h3>' + esc(t('selectText')) + '</h3><textarea class="native seltx" readonly rows="8">' + esc(UI.plain(m.body)) + '</textarea><button class="btn pri block" id="cpa">' + ic('copy') + esc(t('copyText')) + '</button>'); $('#cpa', sh).onclick = function () { copy(UI.plain(m.body)); close(sh); }; }
  function msgInfo(m) {
    var c = S.byId[S.cur], rd = c.others_read && new Date(c.others_read) >= new Date(m.created_at);
    sheet('<h3>' + esc(t('msgInfo')) + '</h3><div class="kv"><span>' + esc(t('sentAt')) + '</span><b>' + esc(full(m.created_at)) + '</b>' + (m.edited_at ? '<span>' + esc(t('editedAt')) + '</span><b>' + esc(full(m.edited_at)) + '</b>' : '') +
      (m.user_id === DB.me.id && c.kind !== 'saved' ? '<span>' + esc(t('status')) + '</span><b>' + esc(rd ? (c.kind === 'dm' ? t('readStatus') : t('readSome')) : t('delivered')) + '</b>' : '') +
      '<span>' + esc(t('from')) + '</span><b>' + esc(((m.author || S.people[m.user_id] || {}).name) || '') + '</b></div>', 'small');
  }
  async function deleteMsgs(list, canAll) {
    list = list.filter(function (m) { return !m.deleted_at && !/^tmp/.test(m.id); }); if (!list.length) return;
    var all = list.every(function (m) { return m.user_id === DB.me.id || DB.me.role === 'owner'; }) && canAll;
    var sh = sheet('<h3>' + esc(list.length > 1 ? tf('deleteN', { n: list.length }) : t('deleteMsg')) + '</h3><p class="muted">' + esc(all ? t('deleteQ') : t('deleteMeQ')) + '</p>' +
      '<div class="stack">' + (all ? '<button class="btn dang block" id="dall">' + ic('trash') + esc(S.byId[S.cur].kind === 'saved' ? t('delete') : t('delEveryone')) + '</button>' : '') +
      (S.byId[S.cur].kind !== 'saved' ? '<button class="btn block' + (all ? '' : ' dang') + '" id="dme">' + esc(t('delForMe')) + '</button>' : '') + '<button class="btn block" data-x="1">' + esc(t('cancel')) + '</button></div>', 'small');
    var da = $('#dall', sh); if (da) da.onclick = function () { close(sh); softDelete(list, true); };
    var dm = $('#dme', sh); if (dm) dm.onclick = function () { close(sh); softDelete(list, false); };
  }
  /* deleting waits 5 seconds behind an Undo button, so a wrong tap never costs a message */
  var pend = {};
  async function softDelete(list, everyone) {
    var c = S.byId[S.cur], ids = list.map(function (m) { return m.id; }), done = false, key = 'd' + Date.now() + Math.random();
    S.sel = null; header();
    await outMsgs(ids);
    list.forEach(function (m) { m._gone = 1; }); renderMsgs(); refreshLast(c);
    function commit() {
      if (done) return; done = true; delete pend[key];
      if (!everyone) { hide(ids); return; }
      list.forEach(function (m) {
        DB.remove(m.id).then(function () { m.deleted_at = new Date().toISOString(); m.body = ''; if (c.pinned_msg === m.id && S.cur === c.id) pinnedBar(); })
          .catch(function (e) { m._gone = 0; if (S.cur === c.id) renderMsgs(); refreshLast(c); toast(errText(e)); });
      });
    }
    pend[key] = commit;
    var tm = setTimeout(commit, 5200);
    toast(list.length > 1 ? tf('deletedN', { n: list.length }) : t(everyone ? 'msgDeleted' : 'deletedForMe'), function () {
      if (done) return; done = true; clearTimeout(tm); delete pend[key];
      list.forEach(function (m) { m._gone = 0; }); if (S.cur === c.id) renderMsgs(); refreshLast(c);
    });
  }
  window.addEventListener('pagehide', function () { Object.keys(pend).forEach(function (k) { pend[k](); }); });
  /* the chat list shows the newest message that is still there */
  function okMsg(m, h) { return m && !m.deleted_at && !m._gone && !h[m.id] && !/^tmp/.test(m.id) && !(m.user_id && S.blocked[m.user_id]); }
  async function refreshLast(c) {
    if (!c) return; var h = hidden(), list = S.msgs[c.id], m = null, i;
    if (list) for (i = list.length - 1; i >= 0; i--) if (okMsg(list[i], h)) { m = list[i]; break; }
    if (!m && !(list && list.length && !S.more[c.id])) {
      try { var rows = await DB.messages(c.id, null, c.cleared_at); for (i = 0; i < rows.length; i++) if (okMsg(rows[i], h)) { m = rows[i]; break; } } catch (e) { return; }
    }
    c.last = m ? { id: m.id, body: m.body, kind: m.kind, user_id: m.user_id, at: m.created_at, deleted: false, data: m.data } : null;
    renderList();
  }
  function toggleSel(id) {
    if (!S.sel) return; var m = findMsg(id); if (!m || m._tmp || m.kind === 'system') return;
    if (S.sel.has(id)) S.sel.delete(id); else S.sel.add(id);
    var el = $('#ml .msg[data-id="' + id + '"]'); if (el) el.classList.toggle('chosen', S.sel.has(id));
    header();
  }
  async function saveToSaved(m) { try { var sid = await DB.openSaved(); await fwdTo(sid, [m]); toast(t('savedOk')); if (!S.byId[sid]) loadChats(); } catch (e) { toast(errText(e)); } }
  async function fwdTo(cid, list, comment) {
    if (comment) await DB.send(cid, 'text', comment, {}, null);
    for (var i = 0; i < list.length; i++) {
      var m = list[i]; if (m.deleted_at || m.kind === 'game' || m.kind === 'system') continue;
      var src = S.byId[m.chat_id], from = (m.data && m.data.fwd) || (src && src.kind === 'channel' ? src.title : ((m.author || S.people[m.user_id] || {}).name || ''));
      var d = Object.assign({}, m.data || {}, { fwd: from }); delete d.mentions; delete d.mn; delete d.silent;
      var row = await DB.send(cid, m.kind, m.body, d, null);
      if (S.msgs[cid] && !S.msgs[cid].some(function (x) { return x.id === row.id; })) S.msgs[cid].push(row);
      bump(cid, row);
    }
  }
  function forwardSheet(list) {
    list = list.filter(function (m) { return !m.deleted_at && m.kind !== 'game' && m.kind !== 'system'; });
    if (!list.length) return toast(t('cantForward'));
    var chosen = {};
    var sh = sheet('<h3>' + esc(t('forwardTo')) + '</h3><div class="sbar">' + ic('search') + '<input id="fq" type="search" placeholder="' + esc(t('search')) + '"></div><div class="pp" id="fl"></div><input id="fcm" placeholder="' + esc(t('addComment')) + '" maxlength="500"><button class="btn pri block" id="fgo" disabled>' + ic('fwd') + esc(t('forward')) + '</button>', 'tall');
    function draw(q) {
      $('#fl', sh).innerHTML = S.chats.filter(function (c) { return canPost(c) && (!q || chatTitle(c).toLowerCase().indexOf(q) >= 0) && !(c.kind === 'dm' && c.other && S.blocked[c.other.id]); }).map(function (c) {
        return '<label class="row"><input type="checkbox" value="' + c.id + '"' + (chosen[c.id] ? ' checked' : '') + '>' + chatAvatar(c, 40) + '<span class="rt"><b>' + esc(chatTitle(c)) + '</b></span></label>';
      }).join('');
      $$('#fl input', sh).forEach(function (i) { i.onchange = function () { if (i.checked) chosen[i.value] = 1; else delete chosen[i.value]; var n = Object.keys(chosen).length; $('#fgo', sh).disabled = !n || n > 10; }; });
    }
    draw(''); $('#fq', sh).oninput = function () { draw(this.value.trim().toLowerCase()); };
    $('#fgo', sh).onclick = async function () {
      var ids = Object.keys(chosen), cm = $('#fcm', sh).value.trim(); this.disabled = true;
      try { for (var i = 0; i < ids.length; i++) await fwdTo(ids[i], list, cm); close(sh); toast(t('forwarded')); S.sel = null; header(); renderMsgs(); if (ids.length === 1 && ids[0] !== S.cur) location.hash = 'c/' + ids[0]; }
      catch (e) { toast(errText(e)); this.disabled = false; }
    };
  }

  /* ---------------- composer ---------------- */
  var lastTyping = 0;
  function composer(c) {
    var box = $('#cin');
    box.innerHTML = '<button class="ib" id="b-att" aria-label="' + esc(t('attach')) + '" title="' + esc(t('attach')) + '">' + ic('plus') + '</button>' +
      '<div class="tw"><textarea id="tx" rows="1" placeholder="' + esc(c.kind === 'channel' ? t('broadcast') : t('write')) + '" maxlength="4000"' + (PR.get('spell') ? '' : ' spellcheck="false"') + '></textarea>' +
      '<button class="ib emb" id="b-emo" aria-label="Emoji" title="Emoji">' + ic('smile') + '</button></div>' +
      '<button class="sendb" id="b-send" aria-label="' + esc(t('send')) + '">' + ic('send', 'snd') + ic('mic', 'mc') + '</button>';
    var tx = $('#tx'), draft = localStorage.getItem('clivo.d.' + c.id);
    if (draft) tx.value = draft;
    grow(tx); sendState();
    tx.addEventListener('input', function () {
      grow(tx); sendState(); localStorage.setItem('clivo.d.' + c.id, tx.value);
      if (Date.now() - lastTyping > 2500 && tx.value.trim()) { lastTyping = Date.now(); DB.typing(c.id, DB.me.name.split(' ')[0]); }
      mentionPop();
      if (PW) PW.composerInput(tx, c);
    });
    tx.addEventListener('keydown', function (e) {
      var mp = $('#mnt');
      if (mp && !mp.hidden) {
        var bs = $$('button', mp), i = bs.findIndex(function (b) { return b.classList.contains('on'); });
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (bs[i]) bs[i].classList.remove('on'); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length; bs[i].classList.add('on'); return; }
        if ((e.key === 'Enter' || e.key === 'Tab') && bs[i]) { e.preventDefault(); bs[i].click(); return; }
        if (e.key === 'Escape') { mp.hidden = true; return; }
      }
      var enter = e.key === 'Enter' && !e.shiftKey && !e.isComposing;
      if (enter && ((PR.get('enterSend') && !touch && !e.ctrlKey) || e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); return; }
      if (e.key === 'Escape') { if (S.reply || S.editing) { if (S.editing) { tx.value = ''; grow(tx); } S.reply = null; S.editing = null; replyBar(); sendState(); } else tx.blur(); }
      if (e.key === 'ArrowUp' && !tx.value) { var mine = visible(S.msgs[c.id] || []).filter(function (m) { return m.user_id === DB.me.id && m.kind === 'text' && !m.deleted_at && !m._tmp; }).pop(); if (mine) { e.preventDefault(); setEdit(mine); } }
      if (e.ctrlKey || e.metaKey) {
        var k = e.key.toLowerCase(), w = k === 'b' ? '**' : k === 'i' ? '__' : (e.shiftKey && k === 'x') ? '~~' : (e.shiftKey && k === 'm') ? '`' : (e.shiftKey && k === 'p') ? '||' : null;
        if (w) { e.preventDefault(); wrap(tx, w); }
      }
    });
    tx.addEventListener('paste', function (e) { var f = e.clipboardData && e.clipboardData.files && e.clipboardData.files[0]; if (f) { e.preventDefault(); sendFile(f); } });
    $('#b-send').onclick = function (e) { if (this.classList.contains('on') || S.editing) send(); else if (e.detail === 0) startVoice(); };
    /* phones: tapping send must not close the keyboard, so the bar stays where it is */
    ['#b-send', '#b-emo'].forEach(function (q) { var b = $(q); if (b) b.addEventListener('mousedown', function (e) { if (document.activeElement === tx) e.preventDefault(); }); });
    var sendT0 = 0; $('#b-send').addEventListener('touchstart', function () { sendT0 = Date.now(); }, { passive: true });
    $('#b-send').addEventListener('touchend', function (e) { if (Date.now() - sendT0 < 380 && document.activeElement === tx && (this.classList.contains('on') || S.editing)) { e.preventDefault(); send(); } });
    tx.addEventListener('focus', function () { setTimeout(keepBar, 60); setTimeout(keepBar, 350); });
    holdVoice($('#b-send'), c);
    UI.hold($('#b-send'), function (e) { if (!tx.value.trim()) return; UI.menu([{ ic: 'silent', t: t('sendSilent'), act: function () { send(true); } }, { ic: 'text', t: t('sendPlain'), act: function () { send(false, true); } }], { x: e.clientX - 180, y: e.clientY - 100, touch: e.touch }); });
    $('#b-att').onclick = function () { var r = this.getBoundingClientRect(); attachMenu(r.left, r.top - 8); };
    $('#b-emo').onclick = function () { var r = this.getBoundingClientRect(); UI.emojiPicker({ x: r.right - 330, y: r.top, keep: true, pick: function (em) { insertAt(tx, em); }, sticker: function (tok) { var rp = S.reply ? S.reply.id : null; post(c, 'text', tok, {}, rp); if (S.reply) { S.reply = null; replyBar(); } } }); };
    UI.hold(tx, function () {});
    var main = $('#main');
    main.ondragover = function (e) { e.preventDefault(); main.classList.add('drop'); };
    main.ondragleave = function (e) { if (!main.contains(e.relatedTarget)) main.classList.remove('drop'); };
    main.ondrop = function (e) { e.preventDefault(); main.classList.remove('drop'); Array.prototype.slice.call(e.dataTransfer.files || [], 0, 10).forEach(sendFile); };
    replyBar();
    if (PW) PW.composerHint(c);
  }
  function wrap(tx, w) { var a = tx.selectionStart, b = tx.selectionEnd, v = tx.value; tx.value = v.slice(0, a) + w + v.slice(a, b) + w + v.slice(b); tx.selectionStart = a + w.length; tx.selectionEnd = b + w.length; tx.dispatchEvent(new Event('input')); }
  function insertAt(tx, s) { var a = tx.selectionStart || tx.value.length, b = tx.selectionEnd || a; tx.value = tx.value.slice(0, a) + s + tx.value.slice(b); tx.selectionStart = tx.selectionEnd = a + s.length; tx.dispatchEvent(new Event('input')); tx.focus(); }
  /* keyboard: size the app to the part of the screen the keyboard leaves free (iOS ignores interactive-widget) */
  function keepBar() {
    var ml = $('#ml'), cm = $('.cmp');
    if (window.scrollY) window.scrollTo(0, 0);
    if (ml) { S.stick = true; ml.scrollTop = ml.scrollHeight; }
    if (cm && cm.scrollIntoView && window.visualViewport) { var r = cm.getBoundingClientRect(); if (r.bottom > visualViewport.height + 2) cm.scrollIntoView({ block: 'end' }); }
  }
  (function fitViewport() {
    var vv = window.visualViewport; if (!vv) return;
    var root = document.documentElement, raf = 0;
    function fit() {
      raf = 0;
      root.style.setProperty('--vvh', Math.round(vv.height) + 'px');
      var kb = touch && (window.innerHeight - vv.height > 120) || (touch && document.activeElement && document.activeElement.id === 'tx' && vv.height < (fit.full || 0) - 120);
      if (!kb) fit.full = Math.max(fit.full || 0, vv.height);
      var was = root.classList.contains('kb'); root.classList.toggle('kb', kb);
      /* keyboard just opened while writing: jump to the newest message */
      if (kb && !was && document.activeElement && document.activeElement.id === 'tx') keepBar();
      if (window.scrollY || vv.offsetTop) window.scrollTo(0, 0);
    }
    function q() { if (!raf) raf = requestAnimationFrame(fit); }
    vv.addEventListener('resize', q); vv.addEventListener('scroll', q); window.addEventListener('orientationchange', function () { setTimeout(fit, 300); });
    fit();
  })();
  function grow(tx) { tx.style.height = 'auto'; tx.style.height = Math.min(tx.scrollHeight, 180) + 'px'; }
  function sendState() { var b = $('#b-send'), tx = $('#tx'); if (!b || !tx) return; var on = !!tx.value.trim(); b.classList.toggle('on', on || !!S.editing); b.classList.toggle('mic', !on && !S.editing && VO.supported()); b.setAttribute('aria-label', on ? t('send') : t('recordVoice')); }
  /* @mentions */
  async function mentionPop() {
    var tx = $('#tx'), mp = $('#mnt'), c = S.byId[S.cur]; if (!tx || !mp || !c || c.kind === 'dm' || c.kind === 'saved') return;
    var before = tx.value.slice(0, tx.selectionStart), m = before.match(/(^|\s)@([^\s@]{0,20})$/u);
    if (!m) { mp.hidden = true; return; }
    var q = m[2].toLowerCase(), ms = await members(c.id);
    var list = ms.filter(function (x) { return x.user_id !== DB.me.id && x.profile && x.profile.name.toLowerCase().indexOf(q) >= 0; }).slice(0, 6);
    if (!list.length) { mp.hidden = true; return; }
    mp.hidden = false;
    mp.innerHTML = list.map(function (x, i) { return '<button class="' + (i ? '' : 'on') + '" data-u="' + x.user_id + '">' + avatar(x.profile, 28, true) + '<span>' + esc(x.profile.name) + '</span></button>'; }).join('');
    $$('button', mp).forEach(function (b) { b.onmousedown = function (e) { e.preventDefault(); }; b.onclick = function () { var u = b.getAttribute('data-u'); insertMention(u, (S.people[u] || {}).name, m[2].length + 1); mp.hidden = true; }; });
  }
  function insertMention(uid, name, back) {
    var tx = $('#tx'); if (!tx || !name) return;
    var a = tx.selectionStart; if (back) { tx.value = tx.value.slice(0, a - back) + tx.value.slice(a); a -= back; }
    tx.selectionStart = tx.selectionEnd = a; insertAt(tx, '@' + name + ' ');
    var l = S.ment[S.cur] = S.ment[S.cur] || []; if (!l.some(function (x) { return x.id === uid; })) l.push({ id: uid, n: name });
  }
  function setReply(m) { S.editing = null; S.reply = m; replyBar(); var tx = $('#tx'); if (tx) tx.focus(); }
  function setEdit(m) { S.reply = null; S.editing = m; replyBar(); var tx = $('#tx'); if (tx) { tx.value = m.body; grow(tx); sendState(); tx.focus(); } }
  function replyBar() {
    var b = $('#rbar'); if (!b) return;
    var m = S.editing || S.reply;
    if (!m) { b.hidden = true; b.innerHTML = ''; sendState(); return; }
    var w = S.editing ? t('editing') : t('replyingTo') + ' ' + ((m.author && m.author.name) || (S.people[m.user_id] || {}).name || '');
    b.hidden = false;
    b.innerHTML = ic(S.editing ? 'edit' : 'reply') + '<span><b>' + esc(w) + '</b><small>' + esc(msgSummary(m)) + '</small></span><button class="ib" aria-label="' + esc(t('cancel')) + '">' + ic('x') + '</button>';
    $('span', b).onclick = function () { jumpTo(m.id); };
    $('button', b).onclick = function () { if (S.editing) { $('#tx').value = ''; grow($('#tx')); } S.reply = null; S.editing = null; replyBar(); };
    sendState();
  }
  async function send(silent, plain) {
    var tx = $('#tx'), body = tx.value.trim(), c = S.byId[S.cur]; if (!body || !c) return;
    anim($('#b-send'), 'fly');
    if (S.editing) {
      var em = S.editing; S.editing = null; replyBar(); tx.value = ''; grow(tx); sendState(); localStorage.removeItem('clivo.d.' + c.id);
      if (body === em.body) return;
      var old = em.body; em.body = body; em.edited_at = new Date().toISOString(); redraw(em.id);
      try { await DB.edit(em.id, body); } catch (e) { em.body = old; redraw(em.id); toast(errText(e)); }
      return;
    }
    if (PW && !plain && /^\//.test(body) && PW.command(c, body, tx)) return;
    if (plain) body = body.replace(/(\*\*|__|~~|\|\||`)/g, '​$1');
    var data = {}, mn = (S.ment[c.id] || []).filter(function (x) { return body.indexOf('@' + x.n) >= 0; });
    if (mn.length) { data.mentions = mn.map(function (x) { return x.id; }); data.mn = mn; }
    if (silent) data.silent = true;
    if (PW) PW.sendData(c, data);
    S.ment[c.id] = [];
    var reply = S.reply; S.reply = null; replyBar();
    tx.value = ''; grow(tx); sendState(); localStorage.removeItem('clivo.d.' + c.id); $('#mnt').hidden = true;
    post(c, 'text', body, data, reply ? reply.id : null);
  }
  async function post(c, kind, body, data, replyTo) {
    var tmp = { id: 'tmp' + Math.random().toString(36).slice(2), chat_id: c.id, user_id: DB.me.id, kind: kind, body: body, data: data || {}, reply_to: replyTo, created_at: new Date().toISOString(), author: DB.me, _tmp: 1 };
    (S.msgs[c.id] = S.msgs[c.id] || []).push(tmp);
    S.sep[c.id] = null;
    if (S.cur === c.id) { renderMsgs(); scrollEnd(true); }
    if (PR.get('sound') && !(data && data.silent)) UI.sound('send');
    try {
      var row = await DB.send(c.id, kind, body, data, replyTo);
      var list = S.msgs[c.id], i = list.indexOf(tmp);
      row._seen = 1; row._inAt = tmp._inAt;
      if (list.some(function (m) { return m.id === row.id; })) list.splice(i, 1); else list[i] = row;
      bump(c.id, row);
      if (S.cur === c.id) renderMsgs();
      return row;
    } catch (e) { tmp._tmp = 0; tmp._fail = 1; if (S.cur === c.id) renderMsgs(); toast(errText(e)); }
  }
  function retry(m) { var list = S.msgs[m.chat_id]; list.splice(list.indexOf(m), 1); post(S.byId[m.chat_id], m.kind, m.body, m.data, m.reply_to); }
  function bump(chatId, row) {
    var c = S.byId[chatId]; if (!c) return;
    c.last = { id: row.id, body: row.body, kind: row.kind, user_id: row.user_id, at: row.created_at, deleted: !!row.deleted_at, data: row.data };
    c.last_msg_at = row.created_at;
    sortChats(); renderList();
  }
  /* attachments */
  function attachMenu(x, y) {
    var c = S.byId[S.cur];
    UI.menu([
      { ic: 'image', t: t('photo'), act: function () { pick('image/*', true); } },
      { ic: 'file', t: t('file'), act: function () { pick('', true); } },
      VO.supported() ? { ic: 'mic', t: t('voice'), act: startVoice } : null,
      c.kind !== 'saved' ? { ic: 'poll', t: t('poll'), act: pollSheet } : null,
      { ic: 'chart', t: t('progress'), act: progressSheet },
      c.kind !== 'saved' ? { ic: 'game', t: t('gamesH'), act: gamesSheet } : null
    ].concat(PW ? PW.attachItems(c) : []), { x: x, y: y - 440 });
  }
  function pick(accept, multi) { var i = document.createElement('input'); i.type = 'file'; if (accept) i.accept = accept; i.multiple = !!multi; i.onchange = function () { Array.prototype.slice.call(i.files, 0, 10).forEach(sendFile); }; i.click(); }
  function sendFile(f) { if (/^image\/(png|jpe?g|webp|gif|bmp)$/.test(f.type)) sendPhoto(f); else sendDoc(f); }
  /* a photo is shown first, with a caption box: nothing is sent by a stray tap */
  function sendPhoto(file) {
    var c = S.byId[S.cur]; if (!c) return;
    var u = URL.createObjectURL(file);
    var sh = sheet('<h3>' + esc(t('sendPhotoQ')) + '</h3><div class="shot"><img src="' + u + '" alt=""></div><textarea id="pcap" rows="2" maxlength="2000" placeholder="' + esc(t('addCaption')) + '"></textarea>' +
      '<div class="row2"><button class="btn" data-x="1">' + esc(t('cancel')) + '</button><button class="btn pri" id="pgo">' + ic('send') + esc(t('send')) + '</button></div>', 'share', function () { URL.revokeObjectURL(u); });
    $('#pgo', sh).onclick = function () { var cap = $('#pcap', sh).value.trim(); sh._done = 1; close(sh); setTimeout(function () { URL.revokeObjectURL(u); }, 400); uploadPhoto(c, file, cap); };
  }
  async function uploadPhoto(c, file, cap) {
    try {
      var img = await new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = URL.createObjectURL(file); });
      var sc = Math.min(1, 1920 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * sc), h = Math.round(img.naturalHeight * sc);
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
      var blob = await new Promise(function (ok) { cv.toBlob(ok, 'image/webp', 0.84); });
      if (!blob || blob.size > 20e6) return toast(t('tooBig'));
      toast(t('sending'));
      var path = await DB.upload(c.id, blob, 'webp', 'image/webp');
      post(c, 'image', cap || '', { path: path, w: w, h: h });
    } catch (e) { toast(errText(e)); }
  }
  /* the storage only takes these types as they are; anything else travels as plain bytes and keeps its name */
  var OKTYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/aac', 'audio/wav', 'application/pdf', 'text/plain', 'application/zip', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];
  async function sendDoc(file, sure) {
    var c = S.byId[S.cur]; if (!c) return;
    if (file.size > 20 * 1048576) return toast(t('tooBig'));
    if (!sure) { if (await confirmBox(t('sendFileQ'), file.name + ' · ' + UI.size(file.size), t('send'))) sendDoc(file, true); return; }
    try { toast(t('sending')); var ext = String(file.name).split('.').pop(); var ft = String(file.type || '').split(';')[0], path = await DB.upload(c.id, file, ext, OKTYPES.indexOf(ft) >= 0 ? ft : 'application/octet-stream'); post(c, 'file', '', { path: path, name: String(file.name).slice(0, 120), size: file.size, mime: file.type || '' }); }
    catch (e) { toast(errText(e)); }
  }
  /* voice messages */
  function voiceTick(s0, lv, levels) {
    var tm = $('#rtm'); if (tm) tm.textContent = VO.clock(s0);
    var wv = $('#rwv'); if (wv) wv.innerHTML = VO.bars(levels.slice(-40).map(function (x) { return Math.max(0.08, x); }));
  }
  async function sendVoice(c, out) {
    if (out.dur < 0.6) return toast(t('tooShort'));
    try { toast(t('sending')); var mt = String(out.type || 'audio/webm').split(';')[0].trim(); var path = await DB.upload(c.id, out.blob, out.ext, mt); post(c, 'voice', '', { path: path, dur: out.dur, wave: out.wave, mime: mt }); } catch (e) { toast(errText(e)); }
  }
  /* recording with both hands free: trash or send */
  function lockedVoice(c) {
    var cin = $('#cin');
    cin.innerHTML = '<button class="ib warn" id="rcx" aria-label="' + esc(t('cancel')) + '">' + ic('trash') + '</button><div class="recb"><i class="rdot"></i><b id="rtm">0:00</b><span class="vw live" id="rwv"></span></div><button class="sendb on" id="rgo" aria-label="' + esc(t('send')) + '">' + ic('send', 'snd') + '</button>';
    function back() { composer(c); }
    $('#rcx').onclick = function () { if (S.rec) S.rec.cancel(); S.rec = null; back(); };
    $('#rgo').onclick = async function () { var r = S.rec; S.rec = null; if (!r) return; var out = await r.stop(); back(); sendVoice(c, out); };
  }
  async function startVoice() {
    var c = S.byId[S.cur]; if (!c || S.rec || !VO.supported()) return;
    try { S.rec = await VO.start(voiceTick); } catch (e) { S.rec = null; toast(t('micDenied')); return; }
    lockedVoice(c);
  }
  /* like Telegram: hold the mic to record, let go to send, slide left to cancel, slide up to lock */
  function holdVoice(btn, c) {
    var st = null;
    function clean() { var cin = $('#cin'); if (cin) cin.classList.remove('rec'); $$('.recov,.lockp').forEach(function (x) { x.remove(); }); btn.classList.remove('holding'); btn.style.transform = ''; }
    btn.addEventListener('pointerdown', async function (e) {
      if (e.button || btn.classList.contains('on') || S.editing || !btn.classList.contains('mic') || S.rec || st) return;
      e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (er) {}
      var my = st = { x: e.clientX, y: e.clientY, t: Date.now(), up: false, dead: false, lock: false };
      var cin = $('#cin'); cin.classList.add('rec'); btn.classList.add('holding');
      var ov = document.createElement('div'); ov.className = 'recov';
      ov.innerHTML = '<i class="rdot"></i><b id="rtm">0:00</b><span class="vw live" id="rwv"></span><span class="slc" id="slc">' + ic('back') + esc(t('slideCancel')) + '</span>';
      cin.appendChild(ov);
      var lk = document.createElement('div'); lk.className = 'lockp'; lk.innerHTML = ic('lock') + '<i class="lka"></i>'; cin.appendChild(lk);
      if (navigator.vibrate) navigator.vibrate(12);
      var r;
      try { r = await VO.start(voiceTick); } catch (er) { clean(); st = null; toast(t('micDenied')); return; }
      if (my.dead) { r.cancel(); return; }
      if (my.up) { r.cancel(); clean(); st = null; toast(Date.now() - my.t > 900 ? t('holdAgain') : t('holdToRec')); return; }
      S.rec = r;
    });
    btn.addEventListener('pointermove', function (e) {
      var my = st; if (!my || my.dead || my.lock) return;
      var dx = Math.min(0, e.clientX - my.x), dy = Math.min(0, e.clientY - my.y);
      var sl = $('#slc'); if (sl) { sl.style.transform = 'translateX(' + dx + 'px)'; sl.style.opacity = String(1 + dx / 140); }
      btn.style.transform = 'translate(' + (dx * 0.3) + 'px,' + (dy * 0.3) + 'px) scale(1.55)';
      var lk = $('.lockp'); if (lk) lk.style.setProperty('--ly', Math.max(-30, dy * 0.4) + 'px');
      if (dx < -110) { my.dead = true; if (S.rec) { S.rec.cancel(); S.rec = null; } clean(); st = null; if (navigator.vibrate) navigator.vibrate([10, 40, 10]); toast(t('recCancelled')); }
      else if (dy < -80) { my.lock = true; clean(); st = null; if (navigator.vibrate) navigator.vibrate(15); if (S.rec) lockedVoice(c); else my.dead = true; }
    });
    async function up() {
      var my = st; if (!my) return; my.up = true;
      if (!S.rec) return;
      st = null; clean();
      var r = S.rec; S.rec = null;
      if (Date.now() - my.t < 350) { r.cancel(); toast(t('holdToRec')); return; }
      sendVoice(c, await r.stop());
    }
    btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
    btn.addEventListener('contextmenu', function (e) { if (btn.classList.contains('mic')) e.preventDefault(); });
  }
  /* polls */
  function pollSheet() {
    var sh = sheet('<h3>' + esc(t('newPoll')) + '</h3><input id="pq" maxlength="200" placeholder="' + esc(t('pollQ')) + '"><p class="lh">' + esc(t('pollOptions')) + '</p><div id="po" class="pollin"></div><button class="btn sm" id="padd">' + ic('plus') + esc(t('addOption')) + '</button>' +
      '<label class="sw"><input type="checkbox" id="pmu"><span>' + esc(t('multiAnswers')) + '</span></label><label class="sw"><input type="checkbox" id="pan"><span>' + esc(t('anonVote')) + '</span></label><button class="btn pri block" id="pgo">' + esc(t('create')) + '</button>', 'tall');
    var po = $('#po', sh);
    function add(v) { if ($$('input', po).length >= 10) return; var i = document.createElement('input'); i.maxLength = 100; i.placeholder = t('option') + ' ' + ($$('input', po).length + 1); i.value = v || ''; po.appendChild(i); i.oninput = function () { var ins = $$('input', po); if (i === ins[ins.length - 1] && i.value) add(); }; }
    add(); add();
    $('#padd', sh).onclick = function () { add(); };
    $('#pgo', sh).onclick = async function () {
      var q = $('#pq', sh).value.trim(), o = $$('input', po).map(function (i) { return i.value.trim(); }).filter(Boolean);
      if (!q) return $('#pq', sh).focus(); if (o.length < 2) return toast(t('twoOptions'));
      close(sh);
      try { await DB.gameNew(S.cur, 'poll', { q: q, o: o, multi: $('#pmu', sh).checked, anon: $('#pan', sh).checked }); } catch (e) { toast(errText(e)); }
    };
  }

  /* ---------------- progress cards ---------------- */
  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  async function myProgress() {
    var out = [], day0 = new Date(); day0.setHours(0, 0, 0, 0);
    var v = ls('clive.vaqt.v1');
    if (v && v.sessions && v.sessions.length) {
      var done = v.sessions.filter(function (s) { return s.status !== 'withered' && !s.sample; });
      var todayMin = Math.round(done.filter(function (s) { return s.start >= day0.getTime(); }).reduce(function (a, s) { return a + (s.actual || 0); }, 0) / 60);
      var hrs = Math.round(done.reduce(function (a, s) { return a + (s.actual || 0); }, 0) / 360) / 10;
      out.push({ app: 'vaqt', icon: '🌷', title: 'Vaqt', color: '#3DDC97', stats: [[todayMin, 'focusToday'], [hrs, 'hours'], [done.length, 'plants']] });
    }
    var g = ls('gap.v1');
    if (g && g.v === 2 && g.done && Object.keys(g.done).length) {
      out.push({ app: 'gap', icon: '🧩', title: 'Gap', color: '#2F5BD8', stats: [[Object.keys(g.done).length + '/32', 'lessonsW'], [g.xp || 0, 'xpW'], [Object.keys(g.days || {}).length, 'daysW']] });
    }
    var hb = ls('hisob.v1');
    if (hb && hb.v === 1 && ((hb.done && Object.keys(hb.done).length) || hb.xp)) {
      out.push({ app: 'hisob', icon: '➗', title: 'Hisob', color: '#FF6B2C', stats: [[Object.keys(hb.done || {}).length + '/40', 'lessonsW'], [hb.xp || 0, 'xpW'], [Object.keys(hb.daily || {}).filter(function (d) { return hb.daily[d].ok; }).length, 'targetsW']] });
    }
    var r = ls('reja.v1');
    if (r && Array.isArray(r.tasks) && r.tasks.length) {
      var dn = r.tasks.filter(function (x) { return x.done || x.status === 'done'; }).length;
      out.push({ app: 'reja', icon: '📅', title: 'Reja', color: '#9B7BFF', stats: [[dn, 'tasksDone'], [r.tasks.length - dn, 'tasksLeft']] });
    }
    try {
      var a = ls('clive.cid');
      if (a && a.token) {
        var api = (window.CID_SYNC && window.CID_SYNC.api) || 'https://clivedu.me/api';
        var j = await fetch(api + '/cid', { headers: { authorization: 'Bearer ' + a.token } }).then(function (x) { return x.ok ? x.json() : null; });
        var s = j && j.summary;
        if (s && (s.points || s.lessons)) out.unshift({ app: 'english', icon: '🎓', title: t('english'), color: '#22CFC6', stats: [[s.points || 0, 'points'], [s.streak || 0, 'streak'], [s.lessons || 0, 'lessons']] });
      }
    } catch (e) {}
    return out;
  }
  function progressCard(d) {
    if (!d || !d.stats) return '';
    return '<div class="prog" style="--pc:' + esc(d.color || '#5B7CFF') + '"><div class="ph"><span class="pi">' + esc(d.icon || '📈') + '</span><b>' + esc(d.title || '') + '</b></div><div class="ps">' +
      d.stats.map(function (s) { return '<span><b>' + esc(s[0]) + '</b><small>' + esc(t(s[1])) + '</small></span>'; }).join('') + '</div></div>';
  }
  async function progressSheet() {
    var sh = sheet('<h3>' + esc(t('shareProgress')) + '</h3><p class="muted c">' + esc(t('loading')) + '</p>');
    var cards = await myProgress();
    var inner = $('.sin', sh); if (!inner) return;
    inner.innerHTML = '<h3>' + esc(t('shareProgress')) + '</h3>' + (cards.length ? '<div class="pcards">' + cards.map(function (d, i) { return '<button class="pcard" data-i="' + i + '">' + progressCard(d) + '</button>'; }).join('') + '</div>' : '<p class="muted">' + esc(t('noProgress')) + '</p>');
    $$('[data-i]', sh).forEach(function (b) { b.onclick = function () { close(sh); post(S.byId[S.cur], 'progress', '', cards[+b.getAttribute('data-i')]); }; });
  }

  /* ---------------- games and polls ---------------- */
  var GAMES = [['ttt', '❌'], ['duel', '⚔️'], ['quiz', '🏆'], ['focus', '🌷'], ['chain', '🔗'], ['roleplay', '🎭'], ['rps', '✊'], ['dice', '🎲'], ['icebreak', '💬']].concat(PW && PW.chessSheet ? [['chess', '♟️']] : []);
  function gamesSheet() {
    var sh = sheet('<h3>' + esc(t('gamesH')) + '</h3><div class="glist">' + GAMES.map(function (g) { return '<button data-g="' + g[0] + '"><span class="ge">' + g[1] + '</span><span><b>' + esc(t('g_' + g[0])) + '</b><small>' + esc(t('g_' + g[0] + '_d')) + '</small></span></button>'; }).join('') + '</div>', 'tall');
    $$('[data-g]', sh).forEach(function (b) { b.onclick = function () { close(sh); gameSetup(b.getAttribute('data-g')); }; });
  }
  function gameSetup(type) {
    if (type === 'chess' && PW && PW.chessSheet) return PW.chessSheet();
    var opts = {}, html = '';
    if (type === 'duel' || type === 'quiz') { opts.lang = 'en'; html = '<p class="lbl">' + esc(t('lang')) + '</p><div class="seg" data-k="lang">' + ['en', 'ru', 'de'].map(function (l) { return '<button data-v="' + l + '" class="' + (l === 'en' ? 'on' : '') + '">' + GM.LANG_NAME[l] + '</button>'; }).join('') + '</div>'; }
    if (type === 'focus') { opts.min = 25; html = '<p class="lbl">' + esc(t('minutes')) + '</p><div class="seg" data-k="min">' + [10, 25, 45].map(function (m) { return '<button data-v="' + m + '" class="' + (m === 25 ? 'on' : '') + '">' + m + '</button>'; }).join('') + '</div><p class="muted small">' + esc(t('focusStay')) + '</p>'; }
    if (type === 'roleplay') { opts.s = ''; html = '<p class="lbl">' + esc(t('scene')) + '</p><div class="scn" data-k="s"><button data-v="" class="on">🎲 ' + esc(t('random')) + '</button>' + GM.SCENES.map(function (s) { return '<button data-v="' + s.id + '">' + s.icon + ' ' + esc(tx(s.t)) + '</button>'; }).join('') + '</div>'; }
    if (!html) return startGame(type, opts);
    var sh = sheet('<h3>' + esc(t('g_' + type)) + '</h3>' + html + '<button class="btn pri block" id="go">' + esc(t('play')) + '</button>');
    $$('[data-k]', sh).forEach(function (grp) { $$('button', grp).forEach(function (b) { b.onclick = function () { $$('button', grp).forEach(function (x) { x.classList.toggle('on', x === b); }); var v = b.getAttribute('data-v'); opts[grp.getAttribute('data-k')] = grp.getAttribute('data-k') === 'min' ? +v : v; }; }); });
    $('#go', sh).onclick = function () { close(sh); startGame(type, opts); };
  }
  async function startGame(type, opts) {
    var c = S.byId[S.cur]; if (!c) return;
    if (type === 'roleplay' && !opts.s) opts.s = GM.SCENES[Math.floor(Math.random() * GM.SCENES.length)].id;
    try { await DB.gameNew(c.id, type, opts); } catch (e) { toast(errText(e)); }
  }
  async function move(gid, m) { try { var mv = await DB.gameMove(gid, m); if (mv && mv.t) S.offset = mv.t - Date.now(); } catch (e) { toast(errText(e)); } }
  function pname(uid) { return uid === DB.me.id ? t('you') : ((S.people[uid] || {}).name || '…').split(' ')[0]; }
  function drawGame(gid) {
    var el = $('[data-game="' + gid + '"]'); if (!el) return;
    var g = S.games[gid];
    if (!g) { el.innerHTML = '<p class="muted">' + esc(t('loading')) + '</p>'; DB.game(gid).then(function (row) { S.games[gid] = row; drawGame(gid); }).catch(function () {}); return; }
    if (PW && PW.blocks[g.type]) return PW.drawBlock(g, el);
    var st = GM.state(g), me = DB.me.id, html = '';
    var head = g.type === 'poll' ? '<div class="gh"><span>📊</span><b>' + esc(st.anon ? t('anonPoll') : t('poll')) + (st.closed ? ' · ' + esc(t('closed')) : '') + '</b></div>' : '<div class="gh"><span>' + (GAMES.filter(function (x) { return x[0] === g.type; })[0] || ['', '🎲'])[1] + '</span><b>' + esc(t('g_' + g.type)) + '</b>' + (st.players && st.players.length ? '<em class="gpl">' + st.players.slice(0, 4).map(function (p) { return avatar(S.people[p] || { id: p }, 20); }).join('') + '</em>' : '') + '</div>';
    var inGame = st.players && st.players.indexOf(me) >= 0;
    var joinBtn = '<button class="btn pri sm" data-mv=\'{"a":"join"}\'>' + esc(t('joinGame')) + '</button>';
    if (g.type === 'poll') {
      var mine = st.vote[me] || [], showRes = mine.length || st.closed;
      html = '<p class="gq">' + esc(st.q) + '</p><div class="poll' + (st.multi ? ' multi' : '') + '">' + st.o.map(function (o, i) {
        var p = st.total ? Math.round(st.counts[i] / st.total * 100) : 0, my = mine.indexOf(i) >= 0;
        return '<button class="po' + (my ? ' my' : '') + (showRes ? ' res' : '') + (showRes && st.counts[i] === st.top && st.top ? ' top' : '') + '" data-po="' + i + '"' + (st.closed ? ' disabled' : '') + ' style="--p:' + (showRes ? p : 0) + '%">' +
          '<span class="pc">' + (my ? ic('check') : '') + '</span><span class="pt">' + esc(o) + '</span>' + (showRes ? '<b>' + p + '%</b>' : '') + '</button>' +
          (showRes && !st.anon && st.voters[i].length ? '<span class="pv2">' + st.voters[i].slice(0, 5).map(function (u) { return avatar(S.people[u] || { id: u }, 18); }).join('') + '</span>' : '');
      }).join('') + '</div><p class="gp">' + esc(tf('votes', { n: st.total })) + (mine.length && !st.closed ? ' · <button class="lnk" data-retract="1">' + esc(t('retract')) + '</button>' : '') + (g.created_by === me && !st.closed ? ' · <button class="lnk" data-mv=\'{"a":"close"}\'>' + esc(t('closePoll')) + '</button>' : '') + '</p>' +
        (st.multi && !st.closed ? '<button class="btn sm pri" data-vote="1" hidden>' + esc(t('vote')) + '</button>' : '');
    }
    else if (g.type === 'ttt') {
      var lastI = -1; g.moves.forEach(function (mv) { if (mv.a === 'mv') lastI = mv.i; });
      var X = function (fresh) { return '<svg viewBox="0 0 40 40" class="mk mx' + (fresh ? ' fresh' : '') + '"><path d="M10 10L30 30"/><path d="M30 10L10 30"/></svg>'; };
      var O = function (fresh) { return '<svg viewBox="0 0 40 40" class="mk mo' + (fresh ? ' fresh' : '') + '"><circle cx="20" cy="20" r="11"/></svg>'; };
      html = vsBar(st.players, function (p, i) { return (i ? O(false) : X(false)); }, st.over ? null : st.next) +
        '<div class="ttt">' + st.board.map(function (v, i) { var win = st.line && st.line.indexOf(i) >= 0; return '<button class="' + (win ? 'w' : '') + (v == null && !st.over && st.next === me ? ' can' : '') + '" data-mv=\'{"a":"mv","i":' + i + '}\'' + (v != null || st.over || st.next !== me ? ' disabled' : '') + '>' + (v === 0 ? X(i === lastI) : v === 1 ? O(i === lastI) : '') + '</button>'; }).join('') + '</div>' +
        '<p class="gs">' + (st.players.length < 2 ? esc(t('waitingPlayer')) + (inGame ? '' : ' ' + joinBtn) : st.win ? '🏆 <b>' + esc(st.win === me ? t('youWon') : pname(st.win) + ' ' + t('won')) + '</b>' : st.draw ? '🤝 ' + esc(t('draw')) : st.next === me ? '<b class="yt">' + esc(t('yourTurn')) + '</b>' : esc(pname(st.next) + t('theirTurn'))) + '</p>' + (st.over ? again() : '');
    }
    else if (g.type === 'rps') {
      var E = { r: '✊', p: '✋', s: '✌️' }, lastT = g.moves.length ? g.moves[g.moves.length - 1].t || 0 : 0, fresh = st.over && now() - lastT < 2500;
      if (st.players.length < 2) html = vsBar(st.players, function () { return '<span class="hand">🤔</span>'; }) + '<p class="gs">' + esc(t('waitingPlayer')) + '</p>' + (inGame ? '' : joinBtn);
      else if (st.over) {
        html = '<div class="rps-arena' + (fresh ? ' fresh' : '') + '">' + st.players.map(function (p, i) { var w = st.win === p; return '<div class="rsd s' + i + (w ? ' win' : st.win ? ' lose' : '') + '">' + avatar(S.people[p] || { id: p }, 34) + '<span class="hand">' + E[st.pick[p]] + '</span><small>' + esc(pname(p)) + '</small></div>'; }).join('<i class="gvs">VS</i>') + '</div>' +
          '<p class="gs gbig">' + (st.draw ? '🤝 ' + esc(t('draw')) : '🏆 <b>' + esc(st.win === me ? t('youWon') : pname(st.win) + ' ' + t('won')) + '</b>') + '</p>' + again();
        if (fresh) tickG(gid);
      }
      else if (inGame && !st.pick[me]) html = vsBar(st.players, function (p) { return '<span class="hand gsm">' + (st.pick[p] ? '✅' : '🤔') + '</span>'; }) + '<p class="gs">' + esc(t('pick')) + '</p><div class="rps">' + ['r', 'p', 's'].map(function (k) { return '<button data-mv=\'{"a":"pick","c":"' + k + '"}\'><span>' + E[k] + '</span></button>'; }).join('') + '</div>';
      else html = '<div class="rps-arena wait">' + st.players.map(function (p, i) { return '<div class="rsd s' + i + '">' + avatar(S.people[p] || { id: p }, 34) + '<span class="hand shake">' + (st.pick[p] ? '✊' : '🤔') + '</span><small>' + esc(pname(p)) + (st.pick[p] ? ' ✓' : '') + '</small></div>'; }).join('<i class="gvs">VS</i>') + '</div><p class="gs">' + esc(inGame ? t('waitPick') : '…') + '</p>';
    }
    else if (g.type === 'dice') {
      var rolls = st.rolls.slice(-6), last = rolls[rolls.length - 1], best = rolls.reduce(function (m, r) { return Math.max(m, r.v); }, 0);
      html = (last ? '<div class="dstage">' + die(last.v, now() - (last.t || 0) < 1500 ? 'gbig roll' : 'gbig') + '<p>' + avatar(S.people[last.u] || { id: last.u }, 22) + ' <b>' + esc(pname(last.u)) + '</b> · ' + last.v + '</p></div>' : '<div class="dstage">' + die(6, 'gbig ghost') + '</div>') +
        (rolls.length > 1 ? '<div class="dhist">' + rolls.slice(0, -1).reverse().map(function (r) { return '<span class="' + (r.v === best ? 'best' : '') + '">' + die(r.v, '') + '<small>' + esc(pname(r.u)) + '</small></span>'; }).join('') + '</div>' : '') +
        '<button class="btn pri sm gbtn" data-mv=\'{"a":"roll"}\'>🎲 ' + esc(t('roll')) + '</button>';
      if (last && now() - (last.t || 0) < 1500) tickG(gid);
    }
    else if (g.type === 'icebreak') html = '<div class="icecard" style="--k:' + (st.i % 5) + '"><span class="iq">“</span><p>' + esc(tx(st.card)) + '</p><small>#' + (st.i + 1) + '</small></div><button class="btn sm gbtn" data-mv=\'{"a":"next"}\'>' + esc(t('nextCard')) + ' →</button>';
    else if (g.type === 'duel') {
      if (st.players.length < 2) html = vsBar(st.players, function () { return ''; }) + '<p class="gs">' + esc(GM.LANG_NAME[g.opts.lang || 'en']) + ' · ' + esc(t('waitingPlayer')) + '</p>' + (inGame ? '' : joinBtn);
      else {
        var dots = '<div class="rdots">' + st.rounds.map(function (R2, k) { var w = R2.winner ? st.players.indexOf(R2.winner) : -1; return '<i class="' + (k === st.round && !st.over ? 'now' : '') + (w >= 0 ? ' p' + w : k < st.round ? ' miss' : '') + '"></i>'; }).join('') + '</div>';
        var face = vsBar(st.players, function (p) { return '<b class="sc">' + st.score[p] + '</b>'; });
        if (st.over) html = face + dots + '<p class="gs gbig">' + (st.draw ? '🤝 ' + esc(t('draw')) : '🏆 <b>' + esc(st.win === me ? t('youWon') : pname(st.win) + ' ' + t('won')) + '</b>') + '</p>' + again();
        else { var q = st.qs[st.round], R = st.rounds[st.round], tried = R.tried[me];
          html = face + dots + '<div class="qcard"><small>' + esc(t('round')) + ' ' + (st.round + 1) + '/' + GM.DUEL_ROUNDS + ' · ' + esc(t('translateQ')) + '</small><b>' + esc(q.q) + '</b></div><div class="gopts kh">' +
            q.o.map(function (o, i) { return '<button data-mv=\'{"a":"ans","k":' + st.round + ',"c":' + i + '}\'' + (!inGame || tried != null ? ' disabled' : '') + ' class="k' + i + (tried === i ? (i === q.a ? ' ok' : ' no') : '') + '"><i>' + SHAPES[i] + '</i><span>' + esc(o) + '</span></button>'; }).join('') + '</div>'; }
      }
    }
    else if (g.type === 'quiz') {
      if (!st.started) html = '<div class="qcard"><small>' + esc(GM.LANG_NAME[g.opts.lang || 'en']) + '</small><b>' + GM.QUIZ_N + ' × ⚡</b></div><div class="plist">' + st.players.map(function (p) { return avatar(S.people[p] || { id: p }, 28); }).join('') + '</div>' + (g.created_by === me ? '<button class="btn pri sm gbtn" data-mv=\'{"a":"start"}\'>▶ ' + esc(t('start')) + '</button>' : '<p class="muted small">' + esc(t('host')) + ': ' + esc(pname(g.created_by)) + '</p>');
      else {
        var n = now(), slot = GM.QUIZ_Q + GM.QUIZ_GAP, qi = Math.floor((n - st.t0) / slot), into = (n - st.t0) - qi * slot;
        if (n < st.t0) { html = '<div class="qcard qgo"><b>' + esc(t('getReady')) + '</b><span class="gcnt">' + Math.ceil((st.t0 - n) / 1000) + '</span></div>'; tickG(gid); }
        else if (qi >= GM.QUIZ_N) html = podium(st.score);
        else { var Q = st.qs[qi], open = into < GM.QUIZ_Q, mine2 = st.ans[qi] && st.ans[qi][me], left2 = Math.max(0, GM.QUIZ_Q - into);
          html = '<div class="qhead"><span class="qn">' + (qi + 1) + '/' + GM.QUIZ_N + '</span><span class="tring" style="--p:' + (open ? left2 / GM.QUIZ_Q * 100 : 0).toFixed(1) + '"><b>' + (open ? Math.ceil(left2 / 1000) : '✓') + '</b></span><span class="qn">' + Object.keys(st.ans[qi] || {}).length + ' ✋</span></div>' +
            '<div class="qcard"><small>' + esc(t('translateQ')) + '</small><b>' + esc(Q.q) + '</b></div><div class="gopts kh">' +
            Q.o.map(function (o, i) { var cls = !open ? (i === Q.a ? ' ok' : mine2 === i ? ' no' : ' dim') : (mine2 === i ? ' sel' : ''); return '<button data-mv=\'{"a":"ans","q":' + qi + ',"c":' + i + '}\'' + (!open || mine2 != null ? ' disabled' : '') + ' class="k' + i + cls + '"><i>' + SHAPES[i] + '</i><span>' + esc(o) + '</span></button>'; }).join('') + '</div>'; tickG(gid); }
      }
    }
    else if (g.type === 'focus') {
      var n2 = now(), garden = function (pct2) { return st.players.map(function (p) { var gone = st.left[p], stage = gone ? '🥀' : pct2 >= 1 ? '🌷' : pct2 > .66 ? '🪴' : pct2 > .33 ? '🌿' : '🌱'; return '<span class="fp' + (gone ? ' gone' : '') + '"><em style="--g:' + (gone ? .8 : (0.7 + Math.min(1, pct2) * 0.6)).toFixed(2) + '">' + stage + '</em>' + avatar(S.people[p] || { id: p }, 24) + '<small>' + esc(pname(p)) + '</small></span>'; }).join(''); };
      if (!st.started) html = '<div class="fhero"><span class="fbig">🌱</span><b>' + st.min + ' ' + esc(t('minutes')) + '</b><small>' + st.players.length + ' ' + esc(t('players')) + '</small></div><div class="fgarden">' + garden(0) + '</div>' + (inGame ? '' : joinBtn) + (g.created_by === me ? ' <button class="btn pri sm gbtn" data-mv=\'{"a":"start"}\'>▶ ' + esc(t('start')) + '</button>' : '') + '<p class="muted small">' + esc(t('focusStay')) + '</p>';
      else if (n2 < st.end) {
        var left = Math.max(0, st.end - n2), mm = Math.floor(left / 60000), ss = Math.floor(left / 1000) % 60, pct = 1 - left / (st.min * 60000);
        html = '<div class="ring" style="--p:' + (pct * 100).toFixed(1) + '"><b>' + mm + ':' + ('0' + ss).slice(-2) + '</b></div><div class="fgarden">' + garden(pct) + '</div>';
        if (inGame) watchFocus(g, st); tickG(gid);
      } else {
        html = '<p class="gs gbig">🌷 <b>' + esc(t('focusDone')) + '</b></p><div class="fgarden">' + garden(1) + '</div>';
        if (inGame && !st.left[me]) toVaqt(g, st);
      }
    }
    else if (g.type === 'chain') {
      var n3 = now(), expired = st.lastT && n3 - st.lastT > st.turn, secLeft = st.lastT ? Math.max(0, Math.ceil((st.turn - (n3 - st.lastT)) / 1000)) : 0;
      html = '<div class="train">' + (st.words.length ? st.words.slice(-6).map(function (w, k, arr) { var L = GM.lastLetter(w.w), body = esc(w.w), i2 = w.w.toLowerCase().lastIndexOf(L); if (i2 >= 0 && k === arr.length - 1) body = esc(w.w.slice(0, i2)) + '<u>' + esc(w.w.slice(i2, i2 + 1)) + '</u>' + esc(w.w.slice(i2 + 1)); return '<span class="car" style="--h:' + hue(w.u) + '"><b>' + body + '</b><small>' + esc(pname(w.u)) + '</small></span>'; }).join('') : '<span class="car ghost"><b>🚂</b></span>') + '</div>';
      if (st.over || expired) html += '<p class="gs gbig">🏁 <b>' + esc(t('chainOver')) + '</b>' + (st.winner ? ' · 🏆 ' + esc(pname(st.winner)) : '') + '</p>' + podium(st.score, true) + again();
      else {
        html += (st.need ? '<div class="need"><span class="nlt">' + esc(st.need.toUpperCase()) + '</span>' + (st.lastT ? '<span class="tring gsm" style="--p:' + (secLeft / (st.turn / 1000) * 100).toFixed(1) + '"><b>' + secLeft + '</b></span>' : '') + '</div>' : '') +
          '<form class="cf" data-chain="1"><input maxlength="24" placeholder="' + esc(st.need ? st.need.toUpperCase() + '…' : t('chainSend')) + '" autocomplete="off"><button class="btn pri sm">' + ic('send') + '</button></form>';
        if (st.lastT) tickG(gid);
      }
    }
    else if (g.type === 'roleplay') {
      var scn = st.scene, myRole = st.roles[me];
      html = '<div class="scene"><span>' + scn.icon + '</span><b>' + esc(tx(scn.t)) + '</b></div><div class="roles">' + scn.roles.map(function (r, i) {
        var wh = Object.keys(st.roles).filter(function (p) { return st.roles[p] === i; })[0];
        return '<span class="role' + (wh === me ? ' me' : '') + (wh ? '' : ' free') + (st.ended && st.star === wh && wh ? ' star' : '') + '">' + (wh ? avatar(S.people[wh] || { id: wh }, 32) : '<i class="gph">?</i>') + '<b>' + esc(tx(r.n)) + '</b><small>' + (wh ? esc(pname(wh)) : esc(t('freeRole'))) + '</small>' + (st.ended && st.star === wh && wh ? '<em>⭐ ' + esc(t('star')) + '</em>' : '') + (st.started && !st.ended && wh && wh !== me && myRole != null && !st.votes[me] ? '<button class="btn sm" data-mv=\'{"a":"vote","p":"' + wh + '"}\'>👍</button>' : '') + '</span>';
      }).join('') + '</div>';
      if (myRole != null) html += '<div class="secret"><small>🤫 ' + esc(t('yourRole')) + ': <b>' + esc(tx(scn.roles[myRole].n)) + '</b></small><p>' + esc(tx(scn.roles[myRole].g)) + '</p></div>';
      else if (Object.keys(st.roles).length < scn.roles.length && !st.ended) html += joinBtn;
      if (!st.started && g.created_by === me) html += ' <button class="btn pri sm gbtn" data-mv=\'{"a":"start"}\'>▶ ' + esc(t('start')) + '</button>';
      if (st.started && !st.ended) html += '<p class="muted small">' + esc(t('roleplayHint')) + '</p>' + (g.created_by === me ? '<button class="btn sm" data-mv=\'{"a":"end"}\'>' + esc(t('end')) + '</button>' : '');
    }
    var ae = document.activeElement, keep = ae && ae.tagName === 'INPUT' && el.contains(ae) ? { v: ae.value, s: ae.selectionStart } : null;
    el.setAttribute('data-gt', g.type);
    el.innerHTML = head + '<div class="gb">' + html + '</div>';
    if (keep) { var ni = $('.cf input', el); if (ni) { ni.value = keep.v; ni.focus(); try { ni.setSelectionRange(keep.s, keep.s); } catch (e) {} } }
    $$('[data-mv]', el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); b.disabled = true; move(gid, JSON.parse(b.getAttribute('data-mv'))); }; });
    var ag = $('[data-again]', el); if (ag) ag.onclick = function (e) { e.stopPropagation(); startGame(g.type, Object.assign({}, g.opts)); };
    if (g.type === 'poll') {
      var picked = (st.vote[me] || []).slice(), vb = $('[data-vote]', el);
      $$('[data-po]', el).forEach(function (b) { b.onclick = function (e) {
        e.stopPropagation(); var i = +b.getAttribute('data-po');
        if (!st.multi) { move(gid, { a: 'vote', c: [i] }); return; }
        var k = picked.indexOf(i); if (k >= 0) picked.splice(k, 1); else picked.push(i);
        b.classList.toggle('my', picked.indexOf(i) >= 0); $('.pc', b).innerHTML = picked.indexOf(i) >= 0 ? ic('check') : ''; if (vb) vb.hidden = false;
      }; });
      if (vb) vb.onclick = function (e) { e.stopPropagation(); move(gid, { a: 'vote', c: picked }); };
      var rr = $('[data-retract]', el); if (rr) rr.onclick = function (e) { e.stopPropagation(); move(gid, { a: 'vote', c: [] }); };
    }
    var cf = $('[data-chain]', el);
    if (cf) cf.onsubmit = function (e) {
      e.preventDefault(); var w = $('input', cf).value.trim().toLowerCase(); if (!w) return;
      if ((st.need && w[0] !== st.need) || st.words.some(function (x) { return x.w === w; })) { toast(t('chainBad')); return; }
      $('input', cf).value = ''; move(gid, { a: 'w', w: w });
    };
  }
  function again() { return '<button class="btn sm" data-again="1">↻ ' + esc(t('rematch')) + '</button>'; }
  var SHAPES = ['▲', '◆', '●', '■'], PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  function die(v, cls) { var h = ''; for (var k = 1; k <= 9; k++) h += '<i' + (PIPS[v].indexOf(k) >= 0 ? ' class="on"' : '') + '></i>'; return '<span class="die ' + (cls || '') + '">' + h + '</span>'; }
  function vsBar(players, extra, turn) {
    var p = players.slice(0, 2); while (p.length < 2) p.push(null);
    return '<div class="vsb">' + p.map(function (u, i) { return '<span class="vsp' + (u && turn === u ? ' turn' : '') + (u ? '' : ' gempty') + '">' + (u ? avatar(S.people[u] || { id: u }, 32) : '<i class="gph">?</i>') + '<small>' + (u ? esc(pname(u)) : '…') + '</small>' + (u && extra ? extra(u, i) : '') + '</span>'; }).join('<i class="gvs">VS</i>') + '</div>';
  }
  function podium(score, small) {
    var ks = Object.keys(score || {}).sort(function (a, b) { return score[b] - score[a]; }); if (!ks.length) return '';
    var top = ks.slice(0, 3), order = top.length === 3 ? [top[1], top[0], top[2]] : top.length === 2 ? [top[1], top[0]] : [top[0]];
    return '<div class="podium' + (small ? ' gsm' : '') + '">' + order.map(function (k) { var r = top.indexOf(k); return '<div class="pod r' + r + '">' + avatar(S.people[k] || { id: k }, r ? 30 : 38) + '<small>' + esc(pname(k)) + '</small><span><b>' + ['🥇', '🥈', '🥉'][r] + '</b><em>' + score[k] + '</em></span></div>'; }).join('') + '</div>' +
      (ks.length > 3 ? '<ol class="lb2" start="4">' + ks.slice(3, 8).map(function (k) { return '<li><span>' + esc(pname(k)) + '</span><b>' + score[k] + '</b></li>'; }).join('') + '</ol>' : '');
  }
  function leaderboard(score, small) {
    var ks = Object.keys(score || {}).sort(function (a, b) { return score[b] - score[a]; }); if (!ks.length) return '';
    return (small ? '' : '<p class="gs"><b>' + esc(t('leaderboard')) + '</b></p>') + '<ol class="lb2">' + ks.slice(0, 8).map(function (k, i) { return '<li><span>' + (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + ' ' + esc(pname(k)) + '</span><b>' + score[k] + '</b></li>'; }).join('') + '</ol>';
  }
  var ticks = {};
  function tickG(gid) { if (ticks[gid]) return; ticks[gid] = setTimeout(function () { delete ticks[gid]; drawGame(gid); }, 250); }
  var focusWatch = {};
  function watchFocus(g, st) {
    if (focusWatch[g.id]) return;
    var hiddenAt = 0, sent = false;
    function vis() { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && !sent && Date.now() - hiddenAt > 10000 && now() < st.end) { sent = true; move(g.id, { a: 'left' }); } }
    document.addEventListener('visibilitychange', vis);
    focusWatch[g.id] = setTimeout(function () { document.removeEventListener('visibilitychange', vis); }, st.end - now() + 2000);
  }
  function toVaqt(g, st) {
    var key = 'clivo.vaqt.' + g.id; if (localStorage.getItem(key)) return; localStorage.setItem(key, '1');
    try {
      var v = ls('clive.vaqt.v1'); if (!v || !Array.isArray(v.sessions)) return;
      var s0 = st.t0 - S.offset;
      v.sessions.push({ id: 'clivo' + g.id.slice(0, 8), start: s0, end: s0 + st.min * 60000, planned: st.min * 60, actual: st.min * 60, mode: 'timer', species: 'lola', tag: v.tags && v.tags[0] ? v.tags[0].id : 't0', status: 'done', interruptions: 0, note: 'Clivo · ' + t('g_focus') });
      localStorage.setItem('clive.vaqt.v1', JSON.stringify(v)); document.dispatchEvent(new CustomEvent('cid:changed')); toast(t('addedVaqt'));
    } catch (e) {}
  }

  /* ---------------- sheets ---------------- */
  function sheet(html, cls, onClose) {
    UI.closeMenu();
    var sh = document.createElement('div'); sh.className = 'sheet ' + (cls || ''); sh._onClose = onClose;
    sh.innerHTML = '<div class="sin" role="dialog" aria-modal="true">' + html + '</div>';
    sh.addEventListener('click', function (e) { if (e.target === sh || e.target.closest('[data-x]')) close(sh); });
    document.body.appendChild(sh);
    requestAnimationFrame(function () { sh.classList.add('on'); });
    if (touch) sheetDrag(sh);
    var f = $('input:not([type=checkbox]),textarea', sh); if (f && !touch) setTimeout(function () { f.focus(); }, 80);
    return sh;
  }
  function close(sh) { if (!sh || sh._closing) return; sh._closing = 1; sh.classList.remove('on'); if (sh._onClose && !sh._done) sh._onClose(); setTimeout(function () { sh.remove(); }, PR.get('motion') ? 200 : 0); }
  function rulesSheet() {
    var sh = sheet('<div class="rules">' + LOGO + '<h2>' + esc(t('rulesH')) + '</h2><ul>' + t('rules').map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul><button class="btn pri block" id="ok">' + esc(t('rulesOk')) + '</button></div>', 'rulesh');
    $('#ok', sh).onclick = function () { localStorage.setItem('clivo.rules', '1'); close(sh); notifAsk(); };
  }
  function notifAsk() {
    if (!('Notification' in window) || Notification.permission !== 'default' || localStorage.getItem('clivo.notif')) return;
    var sh = sheet('<p>' + ic('bell') + ' ' + esc(t('notifAsk')) + '</p><div class="row2"><button class="btn" data-x="1">' + esc(t('later')) + '</button><button class="btn pri" id="al">' + esc(t('allow')) + '</button></div>', 'small');
    $('#al', sh).onclick = function () { Notification.requestPermission().then(function (p) { localStorage.setItem('clivo.notif', p === 'granted' ? 'on' : 'off'); }); close(sh); };
  }
  function newChatSheet() {
    var sh = sheet('<h3>' + esc(t('newChat')) + '</h3><div class="sbar">' + ic('search') + '<input id="nq" type="search" placeholder="' + esc(t('search')) + '" autocomplete="off"></div>' +
      '<button class="row grp" id="ng"><span class="av chat" style="width:44px;height:44px;--h:#9B7BFF;font-size:20px"><b>👥</b></span><span class="rt"><b>' + esc(t('newGroup')) + '</b></span></button>' +
      '<button class="row grp" id="nsv">' + chatAvatar({ kind: 'saved' }, 44) + '<span class="rt"><b>' + esc(t('saved')) + '</b><span class="pv">' + esc(t('savedP')) + '</span></span></button><div id="nres"></div>', 'tall');
    var res = $('#nres', sh);
    async function find(q) {
      try {
        var ps = (await DB.people(q)).filter(function (p) { return !S.blocked[p.id]; }); ps.forEach(function (p) { S.people[p.id] = Object.assign(S.people[p.id] || {}, p); });
        res.innerHTML = '<p class="lh">' + esc(t('people')) + '</p>' + (ps.map(function (p) { return '<button class="row" data-p="' + p.id + '">' + avatar(p, 44, true) + '<span class="rt"><b>' + esc(p.name) + roleBadge(p) + '</b><span class="pv">' + esc(p.bio || seen(p)) + '</span></span></button>'; }).join('') || '<p class="muted">' + esc(t('nobody')) + '</p>');
        $$('[data-p]', res).forEach(function (b) { b.onclick = function () { close(sh); profileSheet(b.getAttribute('data-p')); }; UI.hold(b, function (e) { personMenu(b.getAttribute('data-p'), e); }); });
      } catch (e) {}
    }
    var qt = 0; $('#nq', sh).oninput = function () { var v = this.value.trim(); clearTimeout(qt); qt = setTimeout(function () { find(v); }, 220); };
    $('#ng', sh).onclick = function () { close(sh); groupSheet(); };
    $('#nsv', sh).onclick = function () { close(sh); openSavedChat(); };
    find('');
  }
  function pickPeople(sh, chosen, skip) {
    var box = $('#pp', sh);
    async function find(q) {
      var ps = (await DB.people(q)).filter(function (p) { return !S.blocked[p.id] && !(skip && skip[p.id]); });
      ps.forEach(function (p) { S.people[p.id] = Object.assign(S.people[p.id] || {}, p); });
      box.innerHTML = ps.map(function (p) { return '<label class="row"><input type="checkbox" value="' + p.id + '"' + (chosen[p.id] ? ' checked' : '') + '>' + avatar(p, 40) + '<span class="rt"><b>' + esc(p.name) + '</b></span></label>'; }).join('') || '<p class="muted">' + esc(t('nobody')) + '</p>';
      $$('input', box).forEach(function (i) { i.onchange = function () { if (i.checked) chosen[i.value] = 1; else delete chosen[i.value]; }; });
    }
    var qt = 0; $('#ppq', sh).oninput = function () { var v = this.value.trim(); clearTimeout(qt); qt = setTimeout(function () { find(v); }, 220); };
    find('');
  }
  var EMO = ['💬', '📚', '🎮', '🌷', '⚽', '🎵', '🧪', '🚀', '☕', '🎨', '🎓', '🧠', '💼', '🏆', '🌍', '❤️'], COLS = ['#5B7CFF', '#2AABEE', '#22CFC6', '#3DDC97', '#F5C04A', '#FF9B3D', '#FF5C7A', '#9B7BFF'];
  function groupSheet(edit) {
    var chosen = {}, e0 = edit ? edit.emoji : EMO[0], c0 = edit ? edit.color : COLS[0];
    var sh = sheet('<h3>' + esc(edit ? t('editGroup') : t('newGroup')) + '</h3><div class="gprev" id="gpv"></div><input id="gn" maxlength="60" placeholder="' + esc(t('groupName')) + '" value="' + esc(edit ? edit.title : '') + '">' +
      (edit ? '<textarea id="ga" maxlength="300" rows="2" placeholder="' + esc(t('about')) + '">' + esc(edit.about || '') + '</textarea>' : '') +

      (edit ? '' : '<p class="lh">' + esc(t('pickPeople')) + '</p><div class="sbar">' + ic('search') + '<input id="ppq" type="search" placeholder="' + esc(t('search')) + '"></div><div id="pp" class="pp"></div>') +
      '<button class="btn pri block" id="gc">' + esc(edit ? t('save') : t('create')) + '</button>', 'tall');
    function pv() { $('#gpv', sh).innerHTML = chatAvatar({ kind: 'group', title: $('#gn', sh).value || '?' }, 64); }
    pv(); $('#gn', sh).addEventListener('input', pv);
    $$('[data-e]', sh).forEach(function (b) { b.onclick = function () { e0 = b.getAttribute('data-e'); $$('[data-e]', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); pv(); }; });
    $$('[data-c]', sh).forEach(function (b) { b.onclick = function () { c0 = b.getAttribute('data-c'); $$('[data-c]', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); pv(); }; });
    if (!edit) pickPeople(sh, chosen);
    $('#gc', sh).onclick = async function () {
      var n = $('#gn', sh).value.trim(); if (!n) { $('#gn', sh).focus(); return; }
      try {
        if (edit) { var f = { title: n, about: $('#ga', sh).value.trim(), emoji: e0, color: c0 }; await DB.renameChat(edit.id, f); Object.assign(edit, f); close(sh); renderList(); if (S.cur === edit.id) header(); toast('✓'); }
        else { var id = await DB.createGroup(n, e0, c0, Object.keys(chosen)); close(sh); await loadChats(); location.hash = 'c/' + id; }
      } catch (e) { toast(errText(e)); }
    };
  }
  async function profileSheet(uid) {
    if (!uid) return;
    if (uid === DB.me.id) return openSettings('profile');
    var p; try { p = await DB.profile(uid); } catch (e) { return toast(errText(e)); }
    S.people[uid] = Object.assign(S.people[uid] || {}, p);
    var owner = DB.me.role === 'owner';
    var sh = sheet('<div class="prof">' + avatar(p, 104, true) + '<h2>' + esc(p.name) + roleBadge(p) + '</h2>' + (p.role === 'owner' ? '<span class="chip on">' + esc(t('ownerBadge')) + '</span>' : '') +
      '<p class="muted ' + (DB.online(uid) ? 'onl' : '') + '">' + esc(seen(p)) + '</p>' + (p.bio ? '<p class="bio">' + esc(p.bio) + '</p>' : '') +
      '<div class="pacts"><button class="pa" id="pm">' + ic('msg') + '<span>' + esc(t('message')) + '</span></button>' +
      (S.blocked[uid] ? '<button class="pa" id="pu">' + ic('ban') + '<span>' + esc(t('unblock')) + '</span></button>' : '<button class="pa warn" id="pb">' + ic('ban') + '<span>' + esc(t('block')) + '</span></button>') +
      '<button class="pa warn" id="pr">' + ic('flag') + '<span>' + esc(t('report')) + '</span></button>' +
      (owner ? '<button class="pa warn" id="pban">' + ic('shield') + '<span>' + esc(p.banned ? t('unban') : t('ban')) + '</span></button>' : '') + '</div>' +
      '<div class="kv"><span>' + esc(t('joined')) + '</span><b>' + esc(new Date(p.created_at).toLocaleDateString(LOC[lang()], { month: 'long', year: 'numeric' })) + '</b><span>' + esc(t('dms')) + '</span><b>' + esc(p.dm_policy === 'nobody' ? t('dmNobody') : t('dmEveryone')) + '</b></div></div>');
    if (PW) PW.profileExtra(sh, p);
    $('#pm', sh).onclick = function () { close(sh); dmWith(uid); };
    var pb = $('#pb', sh); if (pb) pb.onclick = function () { close(sh); blockUser(uid); };
    var pu = $('#pu', sh); if (pu) pu.onclick = function () { close(sh); unblockUser(uid); };
    $('#pr', sh).onclick = function () { close(sh); reportSheet({ id: null, user_id: uid, body: '' }); };
    var pban = $('#pban', sh); if (pban) pban.onclick = async function () { try { await DB.ban(uid, !p.banned); toast(p.banned ? t('unban') : t('ban')); close(sh); } catch (e) { toast(errText(e)); } };
  }
  async function blockUser(uid) {
    if (!(await confirmBox(t('block'), t('blockQ'), t('block'), true))) return;
    try { await DB.block(uid); S.blocked[uid] = 1; toast(t('blocked'), function () { unblockUser(uid); }); renderList(); if (S.cur) renderMsgs(); } catch (e) { toast(errText(e)); }
  }
  async function unblockUser(uid) { try { await DB.unblock(uid); delete S.blocked[uid]; toast(t('unblocked')); renderList(); if (S.cur) renderMsgs(); } catch (e) { toast(errText(e)); } }
  function reportSheet(m) {
    var sh = sheet('<h3>' + esc(t('report')) + '</h3><p class="muted">' + esc(t('reportQ')) + '</p><div class="reasons">' +
      t('reasons').map(function (r) { return '<button class="chip" data-r="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') + '</div>' +
      '<textarea id="rr" rows="2" maxlength="300" placeholder="' + esc(t('details')) + '"></textarea><div class="row2"><button class="btn" data-x="1">' + esc(t('cancel')) + '</button><button class="btn dang" id="rs">' + esc(t('report')) + '</button></div>');
    var why = '';
    $$('[data-r]', sh).forEach(function (b) { b.onclick = function () { $$('[data-r]', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); why = b.getAttribute('data-r'); }; });
    $('#rs', sh).onclick = async function () { try { await DB.report(m, (why + ' ' + $('#rr', sh).value).trim()); toast(t('reportSent')); close(sh); } catch (e) { toast(errText(e)); } };
  }
  function wallSheet(c) {
    var cur = PR.get('chatWall')[c.id] || '';
    var sh = sheet('<h3>' + esc(t('wallpaper')) + '</h3><p class="muted small">' + esc(t('wallChatP')) + '</p><div class="walls"><button class="wt' + (!cur ? ' on' : '') + '" data-w=""><span class="wpv wall w-' + esc(PR.get('wall')) + '"></span><small>' + esc(t('wallDefault')) + '</small></button>' +
      PR.WALLS.filter(function (w) { return w !== 'custom' || PR.hasBg(); }).map(function (w) { return '<button class="wt' + (cur === w ? ' on' : '') + '" data-w="' + w + '"><span class="wpv wall w-' + w + '"></span><small>' + esc(t('w_' + w)) + '</small></button>'; }).join('') + '</div>');
    $$('[data-w]', sh).forEach(function (b) { b.onclick = function () { PR.setWall(c.id, b.getAttribute('data-w')); var ml = $('#msgs'); if (ml && S.cur === c.id) ml.className = 'msgs wall w-' + PR.wall(c.id); close(sh); }; });
  }
  async function infoSheet(c) {
    var admin = isAdmin(c) && c.kind === 'group' && !c.official || (DB.me.role === 'owner' && c.kind !== 'dm' && c.kind !== 'saved');
    var sh = sheet('<div class="prof">' + chatAvatar(c, 92) + '<h2>' + esc(chatTitle(c)) + '</h2>' + (c.about ? '<p class="bio">' + esc(c.about) + '</p>' : '') + '<p class="muted">' + (c.kind === 'saved' ? esc(t('savedP')) : esc(tf('membersN', { n: c.members || 0 }))) + '</p></div>' +
      '<div class="pacts">' + (c.kind !== 'saved' ? '<button class="pa" id="im">' + ic(isMuted(c) ? 'bell' : 'mute') + '<span>' + esc(isMuted(c) ? t('unmute') : t('mute')) + '</span></button>' : '') +
      '<button class="pa" id="is">' + ic('search') + '<span>' + esc(t('search')) + '</span></button><button class="pa" id="iw">' + ic('wall') + '<span>' + esc(t('wallpaper')) + '</span></button>' +
      (admin ? '<button class="pa" id="ie">' + ic('edit') + '<span>' + esc(t('edit')) + '</span></button>' : '') +
      (c.kind === 'group' && !c.official ? '<button class="pa" id="ia">' + ic('users') + '<span>' + esc(t('addPeople')) + '</span></button>' : '') +
      (!c.official && c.kind !== 'saved' ? '<button class="pa warn" id="il">' + ic('exit') + '<span>' + esc(t('leave')) + '</span></button>' : '') + '</div>' +
      '<nav class="tabs" id="itabs">' + (c.kind !== 'saved' ? '<button data-t="mem" class="on">' + esc(t('membersT')) + '</button>' : '') + '<button data-t="img"' + (c.kind === 'saved' ? ' class="on"' : '') + '>' + esc(t('mediaT')) + '</button><button data-t="file">' + esc(t('filesT')) + '</button><button data-t="voice">' + esc(t('voiceT')) + '</button></nav><div id="itab"></div>', 'tall');
    var im = $('#im', sh); if (im) im.onclick = function (e) { if (isMuted(c)) { setM(c, { muted: false, mute_until: null }); close(sh); } else { var r = im.getBoundingClientRect(); UI.menu(muteItems(c), { x: r.left, y: r.bottom }); close(sh); } };
    $('#is', sh).onclick = function () { close(sh); if (S.cur !== c.id) location.hash = 'c/' + c.id; setTimeout(function () { chatSearch(true); }, 300); };
    $('#iw', sh).onclick = function () { close(sh); wallSheet(c); };
    var ie = $('#ie', sh); if (ie) ie.onclick = function () { close(sh); groupSheet(c); };
    var ia = $('#ia', sh); if (ia) ia.onclick = function () { close(sh); addPeopleSheet(c); };
    var il = $('#il', sh); if (il) il.onclick = function () { close(sh); leaveChat(c); };
    async function tab(k) {
      $$('#itabs button', sh).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === k); });
      var box = $('#itab', sh); box.innerHTML = '<p class="muted c">' + esc(t('loading')) + '</p>';
      if (k === 'mem') {
        var ms = (await members(c.id)).slice();
        ms.sort(function (a, b) { return (b.role === 'admin') - (a.role === 'admin') || (DB.online(b.user_id) ? 1 : 0) - (DB.online(a.user_id) ? 1 : 0); });
        box.innerHTML = ms.slice(0, 300).map(function (m) { var p = m.profile || {}; return '<button class="row" data-p="' + m.user_id + '">' + avatar(p, 40, true) + '<span class="rt"><b>' + esc(p.name || '…') + roleBadge(p) + '</b><span class="pv">' + esc(m.role === 'admin' ? t('admin') : seen(p)) + '</span></span></button>'; }).join('');
        $$('[data-p]', box).forEach(function (b) { b.onclick = function () { close(sh); profileSheet(b.getAttribute('data-p')); }; UI.hold(b, function (e) { personMenu(b.getAttribute('data-p'), e, c); }); });
        return;
      }
      var rows = await DB.media(c.id, [k === 'img' ? 'image' : k]).catch(function () { return []; });
      if (!rows.length) { box.innerHTML = '<p class="muted c">' + esc(t('nothingYet')) + '</p>'; return; }
      if (k === 'img') {
        box.innerHTML = '<div class="mgrid">' + rows.map(function (m) { return '<button data-m="' + m.id + '"><img data-path="' + esc(m.data.path) + '" alt=""></button>'; }).join('') + '</div>';
        $$('img[data-path]', box).forEach(loadImg);
        $$('[data-m]', box).forEach(function (b) { var m = rows.filter(function (x) { return x.id === b.getAttribute('data-m'); })[0]; b.onclick = function () { lightbox(m); }; UI.hold(b, function (e) { UI.menu([{ ic: 'search', t: t('showInChat'), act: function () { close(sh); S.jump = m.id; if (S.cur === c.id) jumpTo(m.id); else location.hash = 'c/' + c.id; } }, { ic: 'down', t: t('saveImage'), act: function () { saveImage(m); } }, { ic: 'fwd', t: t('forward'), act: function () { forwardSheet([m]); } }], { x: e.clientX, y: e.clientY, touch: e.touch }); }); });
      } else {
        box.innerHTML = rows.map(function (m) { return '<div class="mrow" data-m="' + m.id + '">' + (k === 'file' ? fileHTML(m.data) : VO.html(m.data)) + '<small>' + esc(listTime(m.created_at)) + '</small></div>'; }).join('');
        $$('[data-m]', box).forEach(function (el) { var m = rows.filter(function (x) { return x.id === el.getAttribute('data-m'); })[0]; var f = $('[data-file]', el); if (f) f.onclick = function () { download(m); }; var v = $('.voice', el); if (v) VO.bind(v, m.data, function () { return DB.mediaUrl(m.data.path); }); });
      }
    }
    $$('#itabs button', sh).forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-t')); }; });
    tab(c.kind === 'saved' ? 'img' : 'mem');
  }
  async function addPeopleSheet(c) {
    var have = {}, chosen = {};
    (await members(c.id)).forEach(function (m) { have[m.user_id] = 1; });
    var sh = sheet('<h3>' + esc(t('addPeople')) + '</h3><div class="sbar">' + ic('search') + '<input id="ppq" type="search" placeholder="' + esc(t('search')) + '"></div><div id="pp" class="pp"></div><button class="btn pri block" id="ad">' + esc(t('done')) + '</button>', 'tall');
    pickPeople(sh, chosen, have);
    $('#ad', sh).onclick = async function () { try { await DB.addPeople(c.id, Object.keys(chosen)); delete S.mem[c.id]; close(sh); loadChats(); } catch (e) { toast(errText(e)); } };
  }
  async function reportsSheet() {
    var sh = sheet('<h3>' + ic('shield') + ' ' + esc(t('reports')) + '</h3><div id="rl"><p class="muted">' + esc(t('loading')) + '</p></div>', 'tall');
    try {
      var rs = await DB.reports();
      $('#rl', sh).innerHTML = rs.length ? rs.map(function (r) {
        return '<div class="rep"><p><b>' + esc(r.reported_p ? r.reported_p.name : '?') + '</b> · <small>' + esc(full(r.created_at)) + '</small></p><p class="muted">' + esc(r.reason) + '</p>' + (r.snapshot ? '<blockquote>' + esc(r.snapshot) + '</blockquote>' : '') + '<p class="small muted">— ' + esc(r.reporter_p ? r.reporter_p.name : '') + '</p>' +
          '<div class="row2">' + (r.message_id ? '<button class="btn sm dang" data-dm="' + r.message_id + '">' + ic('trash') + esc(t('delete')) + '</button>' : '') + (r.reported_p ? '<button class="btn sm dang" data-ban="' + r.reported_p.id + '" data-yes="' + (r.reported_p.banned ? '0' : '1') + '">' + esc(r.reported_p.banned ? t('unban') : t('ban')) + '</button>' : '') + '<button class="btn sm" data-ok="' + r.id + '">' + ic('check') + esc(t('resolve')) + '</button></div></div>';
      }).join('') : '<p class="muted">' + esc(t('noReports')) + '</p>';
      $$('[data-dm]', sh).forEach(function (b) { b.onclick = async function () { try { await DB.remove(b.getAttribute('data-dm')); b.disabled = true; } catch (e) { toast(errText(e)); } }; });
      $$('[data-ban]', sh).forEach(function (b) { b.onclick = async function () { try { await DB.ban(b.getAttribute('data-ban'), b.getAttribute('data-yes') === '1'); b.disabled = true; } catch (e) { toast(errText(e)); } }; });
      $$('[data-ok]', sh).forEach(function (b) { b.onclick = async function () { try { await DB.resolveReport(b.getAttribute('data-ok')); b.closest('.rep').remove(); } catch (e) { toast(errText(e)); } }; });
    } catch (e) { $('#rl', sh).innerHTML = '<p class="muted">' + esc(errText(e)) + '</p>'; }
  }

  /* ---------------- settings ---------------- */
  var SETPAGES = ['profile', 'appearance', 'chats', 'notifications', 'privacy', 'data', 'language', 'help', 'keys'];
  var SETIC = { profile: 'user', appearance: 'palette', chats: 'msg', notifications: 'bell', privacy: 'lock', data: 'data', language: 'globe', help: 'help', keys: 'kbd' };
  function sw(k, label, desc) { return '<label class="srow"><span><b>' + esc(label) + '</b>' + (desc ? '<small>' + esc(desc) + '</small>' : '') + '</span><input type="checkbox" class="tg" data-k="' + k + '"' + (PR.get(k) ? ' checked' : '') + '></label>'; }
  function seg(k, opts, cur, srv) { return '<div class="seg" data-' + (srv ? 'srv' : 'seg') + '="' + k + '">' + opts.map(function (o) { return '<button data-v="' + esc(o[0]) + '" class="' + (String(cur) === String(o[0]) ? 'on' : '') + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; }
  function slider(k, min, max, step, unit) { return '<div class="sld"><input type="range" data-r="' + k + '" data-u="' + unit + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + PR.get(k) + '"><output>' + PR.get(k) + unit + '</output></div>'; }
  function openSettings(page) {
    var p = $('#setp'); if (!p) return;
    UI.closeMenu();
    app.classList.remove('open');
    p.hidden = false; p.classList.add('on');
    var me = DB.me, h = '';
    var back = '<header class="sph"><button class="ib" id="spb" aria-label="' + esc(t('back')) + '">' + ic('back') + '</button><b>' + esc(page === 'main' ? t('settings') : t('set_' + page)) + '</b></header>';
    if (page === 'main') {
      h = '<button class="mecard" data-go="profile">' + avatar(me, 64) + '<span><b>' + esc(me.name) + roleBadge(me) + '</b><small>' + esc(me.bio || t('addBio')) + '</small></span>' + ic('next', 'nx') + '</button>' +
        '<div class="sgrp"><button class="sl" id="sv">' + ic('save') + '<span>' + esc(t('saved')) + '</span>' + ic('next', 'nx') + '</button></div>' +
        '<div class="sgrp">' + SETPAGES.slice(1).map(function (k) { return '<button class="sl" data-go="' + k + '">' + ic(SETIC[k]) + '<span>' + esc(t('set_' + k)) + '</span>' + ic('next', 'nx') + '</button>'; }).join('') + '</div>' +
        '<div class="sgrp">' + (me.role === 'owner' ? '<button class="sl" id="srep">' + ic('shield') + '<span>' + esc(t('reports')) + '</span>' + ic('next', 'nx') + '</button>' : '') +
        '<a class="sl" href="../me.html">' + ic('key') + '<span>c-ID</span>' + ic('open', 'nx') + '</a><a class="sl" href="../">' + ic('orbit') + '<span>Clive orbit</span>' + ic('open', 'nx') + '</a>' +
        '<button class="sl warn" id="so">' + ic('exit') + '<span>' + esc(t('signOut')) + '</span></button></div><p class="ver">Clivo 2.0 · ' + esc(t('madeBy')) + '</p>';
    }
    if (page === 'profile') {
      var AV = []; ['g', 'b', 'n'].forEach(function (k) { for (var i = 1; i <= 16; i++) AV.push(k + ('0' + i).slice(-2)); });
      h = '<div class="prof">' + avatar(me, 96) + '<h2>' + esc(me.name) + roleBadge(me) + '</h2><p class="muted small">' + esc(t('nameFromCid')) + '</p></div>' +
        '<p class="lh">' + esc(t('bio')) + '</p><div class="sgrp pad"><textarea id="mb" maxlength="160" rows="2" placeholder="' + esc(t('bioP')) + '">' + esc(me.bio || '') + '</textarea><small class="cnt" id="mbc">' + (me.bio || '').length + '/160</small></div>' +
        '<p class="lh">' + esc(t('avatar')) + '</p><div class="sgrp pad"><div class="phact"><button class="btn sm" id="pcid">' + ic('key') + esc(t('useCidPic')) + '</button><button class="btn sm" id="pup">' + ic('image') + esc(t('uploadPic')) + '</button>' +
          (/^ph:/.test(me.avatar || '') ? '<button class="btn sm" id="prm">' + ic('trash') + esc(t('removePic')) + '</button>' : '') + '<input type="file" id="pfile" accept="image/*" hidden></div><div class="avs"><button data-av="" class="' + (!me.avatar ? 'on' : '') + '"><span class="av" style="width:46px;height:46px;--h:' + hue(me.id) + ';font-size:19px"><b>' + esc(initials(me.name)) + '</b></span></button>' +
        AV.map(function (a) { return '<button data-av="' + a + '" class="' + (me.avatar === a ? 'on' : '') + '"><img src="../assets/img/avatars/' + a + '.webp?v=2" alt="" loading="lazy"></button>'; }).join('') + '</div></div>';
    }
    if (page === 'appearance') {
      h = '<div class="apv wall w-' + esc(PR.get('wall')) + '" id="apv"><div class="msg first last"><div class="bub"><button class="nm" style="color:#22CFC6">Malika</button><p class="tx">' + esc(t('pvA')) + '</p><span class="meta">19:40</span></div></div><div class="msg mine first last"><div class="bub"><p class="tx">' + esc(t('pvB')) + '</p><span class="meta">19:41' + ic('checks', 'tk rd') + '</span></div></div></div>' +
        '<p class="lh">' + esc(t('theme')) + '</p><div class="sgrp pad">' + seg('theme', [['site', t('th_site')], ['dark', t('th_dark')], ['oled', t('th_oled')], ['light', t('th_light')], ['auto', t('th_auto')]], PR.get('theme')) + '</div>' +
        '<p class="lh">' + esc(t('accent')) + '</p><div class="sgrp pad"><div class="accs">' + PR.ACCENTS.map(function (a, i) { return '<button data-acc="' + i + '" class="' + (PR.get('accent') === i ? 'on' : '') + (a ? '' : ' mono') + '" style="--a:' + (a || '#0A0A0A') + ';--b:' + (a || '#EDEDED') + '" aria-label="' + (a ? i + 1 : t('monoAccent')) + '" title="' + (a ? '' : esc(t('monoAccent'))) + '"></button>'; }).join('') + '<label class="accc' + (PR.get('accent') === -1 ? ' on' : '') + '" title="' + esc(t('customColour')) + '" style="--a:' + PR.get('accentHex') + '"><input type="color" id="acch" value="' + PR.get('accentHex') + '"></label>' + '</div></div>' +
        '<p class="lh">' + esc(t('myBubbles')) + '</p><div class="sgrp pad">' + seg('mine', [['accent', t('mb_fill')], ['soft', t('mb_soft')], ['line', t('mb_line')]], PR.get('mine')) + '</div>' +
        '<p class="lh">' + esc(t('wallpaper')) + '</p><div class="sgrp pad"><div class="walls">' + PR.WALLS.map(function (w) {
          if (w === 'custom') return '<button class="wt' + (PR.get('wall') === w && PR.hasBg() ? ' on' : '') + '" data-wall="custom"><span class="wpv wall w-custom' + (PR.hasBg() ? '' : ' empty') + '">' + (PR.hasBg() ? '' : ic('plus')) + '</span><small>' + esc(t('w_custom')) + '</small></button>';
          return '<button class="wt' + (PR.get('wall') === w ? ' on' : '') + '" data-wall="' + w + '"><span class="wpv wall w-' + w + '"></span><small>' + esc(t('w_' + w)) + '</small></button>'; }).join('') + '</div>' +
          (PR.hasBg() ? '<div class="bgx"><p class="small">' + esc(t('dim')) + '</p>' + slider('wdim', 0, 80, 1, '%') + '<p class="small">' + esc(t('blur')) + '</p>' + slider('wblur', 0, 30, 1, 'px') + '<div class="row2"><button class="btn sm" id="bgch">' + ic('image') + esc(t('changePhoto')) + '</button><button class="btn sm" id="bgrm">' + ic('trash') + esc(t('remove')) + '</button></div></div>' : '') +
          '<input type="file" id="bgin" accept="image/*" hidden></div>' +
        '<p class="lh">' + esc(t('font')) + '</p><div class="sgrp pad">' + seg('font', [['manrope', 'Manrope'], ['system', t('f_system')], ['rounded', t('f_rounded')], ['serif', t('f_serif')], ['mono', t('f_mono')]], PR.get('font')) + '</div>' +
        '<p class="lh">' + esc(t('textSize')) + '</p><div class="sgrp pad">' + slider('text', 13, 20, 0.5, 'px') + '</div>' +
        '<p class="lh">' + esc(t('bubbleShape')) + '</p><div class="sgrp pad">' + seg('bubble', [['round', t('bs_round')], ['tail', t('bs_tail')], ['sharp', t('bs_sharp')]], PR.get('bubble')) + '<p class="small muted">' + esc(t('bubbleRound')) + '</p>' + slider('radius', 4, 26, 1, 'px') + '<p class="small muted">' + esc(t('msgWidth')) + '</p>' + slider('mw', 55, 92, 1, '%') + '</div>' +
        '<p class="lh">' + esc(t('density')) + '</p><div class="sgrp pad">' + seg('density', [['comfy', t('comfy')], ['compact', t('compact')]], PR.get('density')) + '<p class="small muted">' + esc(t('listSize')) + '</p>' + seg('listSize', [['normal', t('ls_normal')], ['big', t('ls_big')]], PR.get('listSize')) + '</div>' +
        '<div class="sgrp">' + sw('bigEmoji', t('bigEmoji'), t('bigEmojiD')) + sw('previews', t('showPreviews')) + sw('listAvatars', t('listAvatars')) + sw('motion', t('animations'), t('animationsD')) + '</div>';
    }
    if (page === 'chats') {
      h = '<div class="sgrp">' + sw('enterSend', t('enterSend'), t('enterSendD')) + sw('h24', t('h24')) + sw('spell', t('spell')) + sw('swipeReply', t('swipeReply')) + sw('autoPhotos', t('autoPhotos'), t('autoPhotosD')) + '</div>' +
        '<p class="lh">' + esc(t('quickReacts')) + '</p><div class="sgrp pad"><div class="qrs" id="qrs">' + PR.get('quick').map(function (e, i) { return '<button data-q="' + i + '">' + UI.emo(e) + '</button>'; }).join('') + '</div><small class="muted">' + esc(t('quickReactsD')) + '</small></div>' +
        '<p class="lh">' + esc(t('dblTap')) + '</p><div class="sgrp pad"><div class="qrs"><button id="dbl">' + UI.emo(PR.get('dbl')) + '</button></div><small class="muted">' + esc(t('dblTapD')) + '</small></div>' +
        '<p class="lh">' + esc(t('formatting')) + '</p><div class="sgrp pad fmtx">' + UI.fmt(t('fmtHelp')) + '</div>';
    }
    if (page === 'notifications') {
      var perm = 'Notification' in window ? Notification.permission : 'unsupported', non = perm === 'granted' && localStorage.getItem('clivo.notif') !== 'off';
      h = '<div class="sgrp"><label class="srow"><span><b>' + esc(t('desktopNotif')) + '</b><small>' + esc(perm === 'denied' ? t('notifBlocked') : perm === 'unsupported' ? t('notifNo') : t('desktopNotifD')) + '</small></span><input type="checkbox" class="tg" id="nton"' + (non ? ' checked' : '') + (perm === 'denied' || perm === 'unsupported' ? ' disabled' : '') + '></label>' +
        sw('notifPreview', t('notifPreview'), t('notifPreviewD')) + sw('sound', t('sounds'), t('soundsD')) + sw('inapp', t('inapp'), t('inappD')) + '</div>' +
        '<div class="sgrp"><button class="sl" id="tsnd">' + ic('bell') + '<span>' + esc(t('testSound')) + '</span></button></div>' +
        '<p class="lh">' + esc(t('mutedChats')) + '</p><div class="sgrp">' + (S.chats.filter(isMuted).map(function (c) { return '<button class="sl" data-um="' + c.id + '">' + chatAvatar(c, 30) + '<span>' + esc(chatTitle(c)) + '</span><small>' + esc(t('unmute')) + '</small></button>'; }).join('') || '<p class="muted pad">' + esc(t('noneYet')) + '</p>') + '</div>';
    }
    if (page === 'privacy') {
      h = '<p class="lh">' + esc(t('dmPolicy')) + '</p><div class="sgrp pad">' + seg('dm_policy', [['everyone', t('dmEveryone')], ['nobody', t('dmNobody')]], me.dm_policy || 'everyone', 1) + '<small class="muted">' + esc(t('dmPolicyD')) + '</small></div>' +
        '<p class="lh">' + esc(t('lastSeenP')) + '</p><div class="sgrp pad">' + seg('show_seen', [['1', t('everyone')], ['0', t('nobody')]], me.show_seen === false ? '0' : '1', 1) + '<small class="muted">' + esc(t('lastSeenD')) + '</small></div>' +
        '<p class="lh">' + esc(t('blockedPeople')) + '</p><div class="sgrp" id="blk"><p class="muted pad">' + esc(Object.keys(S.blocked).length ? t('loading') : t('noneYet')) + '</p></div>' +
        '<div class="sgrp pad"><p class="small muted">' + esc(t('privacyNote')) + '</p></div>';
    }
    if (page === 'data') {
      var used = 0; try { for (var k in localStorage) if (/^clivo/.test(k)) used += (localStorage.getItem(k) || '').length; } catch (e) {}
      h = '<div class="sgrp">' + sw('autoPhotos', t('autoPhotos'), t('autoPhotosD')) + '</div>' +
        '<div class="sgrp"><div class="srow"><span><b>' + esc(t('localData')) + '</b><small>' + esc(UI.size(used * 2)) + '</small></span></div>' +
        '<button class="sl" id="clrd">' + ic('clean') + '<span>' + esc(t('clearDrafts')) + '</span></button><button class="sl" id="clrh">' + ic('trash') + '<span>' + esc(t('restoreHidden')) + '</span></button>' +
        '<button class="sl" id="clre">' + ic('smile') + '<span>' + esc(t('clearRecentEmoji')) + '</span></button><button class="sl warn" id="rst">' + ic('palette') + '<span>' + esc(t('resetLook')) + '</span></button></div>';
    }
    if (page === 'language') h = '<div class="sgrp">' + [['uz', 'O‘zbekcha'], ['en', 'English'], ['ru', 'Русский']].map(function (l) { return '<button class="sl" data-lang="' + l[0] + '"><span>' + l[1] + '</span>' + (lang() === l[0] ? ic('check', 'nx') : '') + '</button>'; }).join('') + '</div>';
    if (page === 'help') {
      var G = [['back', 'g_back', 'g_backD'], ['send', 'g_reply', 'g_replyD'], ['archive', 'g_row', 'g_rowD'], ['more', 'g_hold', 'g_holdD'], ['heart', 'g_dbl', 'g_dblD'], ['down', 'g_sheet', 'g_sheetD'], ['msg', 'g_draft', 'g_draftD'], ['search', 'g_find', 'g_findD'], ['orbit', 'g_proj', 'g_projD']];
      h = '<p class="lh">' + esc(t('gestures')) + '</p><div class="sgrp gst">' + G.map(function (g) { return '<div class="gi">' + ic(g[0]) + '<span><b>' + esc(t(g[1])) + '</b><small>' + esc(t(g[2])) + '</small></span></div>'; }).join('') + '</div>' +
        '<div class="sgrp"><label class="srow"><span><b>' + esc(t('showTips')) + '</b></span><input type="checkbox" class="tg" id="tipon"' + (localStorage.getItem('clivo.notips') ? '' : ' checked') + '></label><button class="sl" id="tipre">' + ic('clean') + '<span>' + esc(t('tipsAgain')) + '</span></button></div>';
    }
    if (page === 'keys') h = '<div class="sgrp keys">' + [['Ctrl K', t('k_search')], ['Ctrl F', t('k_find')], ['Alt ↑ / ↓', t('k_switch')], ['↑', t('k_edit')], ['Esc', t('k_esc')], ['Ctrl Enter', t('k_send')], ['Shift Enter', t('k_newline')], ['Ctrl B', t('k_bold')], ['Ctrl I', t('k_italic')], ['Ctrl Shift X', t('k_strike')], ['Ctrl Shift M', t('k_mono')], ['Ctrl Shift P', t('k_spoiler')], [t('rightClick'), t('k_menu')]].map(function (k) { return '<div class="srow"><span>' + esc(k[1]) + '</span><kbd>' + esc(k[0]) + '</kbd></div>'; }).join('') + '</div>';
    var dir = S.setPage && S.setPage !== page ? (page === 'main' ? 'pb' : 'pf') : '';
    S.setPage = page;
    p.innerHTML = back + '<div class="spb">' + h + '</div>';
    if (dir) anim($('.spb', p), dir);
    p.scrollTop = 0;
    $('#spb', p).onclick = function () { if (page === 'main') { p.classList.remove('on'); S.setPage = null; setTimeout(function () { p.hidden = true; }, 200); } else openSettings('main'); };
    $$('[data-go]', p).forEach(function (b) { b.onclick = function () { openSettings(b.getAttribute('data-go')); }; });
    var tpo = $('#tipon', p); if (tpo) tpo.onchange = function () { if (tpo.checked) localStorage.removeItem('clivo.notips'); else localStorage.setItem('clivo.notips', '1'); };
    var tpr = $('#tipre', p); if (tpr) tpr.onclick = function () { localStorage.removeItem('clivo.tips'); localStorage.removeItem('clivo.notips'); if (tpo) tpo.checked = true; toast('✓'); };
    $$('input.tg[data-k]', p).forEach(function (i) { i.onchange = function () { PR.set(i.getAttribute('data-k'), i.checked); afterPref(i.getAttribute('data-k')); }; });
    $$('[data-seg]', p).forEach(function (g) { $$('button', g).forEach(function (b) { b.onclick = function () { $$('button', g).forEach(function (x) { x.classList.toggle('on', x === b); }); PR.set(g.getAttribute('data-seg'), b.getAttribute('data-v')); afterPref(g.getAttribute('data-seg')); }; }); });
    $$('[data-srv]', p).forEach(function (g) { $$('button', g).forEach(function (b) { b.onclick = async function () { var k = g.getAttribute('data-srv'), v = b.getAttribute('data-v'); if (k === 'show_seen') v = v === '1'; try { var f = {}; f[k] = v; await DB.updateMe(f); $$('button', g).forEach(function (x) { x.classList.toggle('on', x === b); }); toast('✓'); } catch (e) { toast(errText(e)); } }; }); });
    $$('[data-r]', p).forEach(function (r) { r.oninput = function () { var k = r.getAttribute('data-r'); PR.set(k, +r.value); r.nextElementSibling.textContent = r.value + (r.getAttribute('data-u') || ''); }; });
    $$('[data-acc]', p).forEach(function (b) { b.onclick = function () { PR.set('accent', +b.getAttribute('data-acc')); $$('[data-acc],.accc', p).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    var ach = $('#acch', p); if (ach) ach.oninput = function () { PR.set('accentHex', ach.value); PR.set('accent', -1); ach.parentNode.style.setProperty('--a', ach.value); $$('[data-acc]', p).forEach(function (x) { x.classList.remove('on'); }); ach.parentNode.classList.add('on'); };
    var bgin = $('#bgin', p);
    function pickBg() { bgin.click(); }
    if (bgin) bgin.onchange = async function () { var f = bgin.files[0]; if (!f) return; try { await PR.setBg(f); PR.set('wall', 'custom'); afterPref('wall'); openSettings('appearance'); toast(t('bgSet')); } catch (e) { toast(t('tooBig')); } };
    var bgch = $('#bgch', p); if (bgch) bgch.onclick = pickBg;
    var bgrm = $('#bgrm', p); if (bgrm) bgrm.onclick = async function () { if (!(await confirmBox(t('removePhotoQ'), '', t('remove'), true))) return; PR.dropBg(); if (PR.get('wall') === 'custom') PR.set('wall', 'plain'); afterPref('wall'); openSettings('appearance'); };
    $$('[data-wall]', p).forEach(function (b) { b.onclick = function () { var w = b.getAttribute('data-wall'); if (w === 'custom' && !PR.hasBg()) { pickBg(); return; } PR.set('wall', w); $$('[data-wall]', p).forEach(function (x) { x.classList.toggle('on', x === b); }); $('#apv').className = 'apv wall w-' + w; afterPref('wall'); }; });
    $$('[data-lang]', p).forEach(function (b) { b.onclick = function () { localStorage.setItem('clivo.lang', b.getAttribute('data-lang')); location.reload(); }; });
    $$('[data-um]', p).forEach(function (b) { b.onclick = function () { var c = S.byId[b.getAttribute('data-um')]; if (c) setM(c, { muted: false, mute_until: null }); b.remove(); }; });
    $$('#qrs [data-q]', p).forEach(function (b) { b.onclick = function () { var r = b.getBoundingClientRect(), i = +b.getAttribute('data-q'); UI.emojiPicker({ x: r.left, y: r.top, pick: function (em) { var q = PR.get('quick').slice(); q[i] = em; PR.set('quick', q); b.innerHTML = UI.emo(em); } }); }; });
    var dbl = $('#dbl', p); if (dbl) dbl.onclick = function () { var r = dbl.getBoundingClientRect(); UI.emojiPicker({ x: r.left, y: r.top, pick: function (em) { PR.set('dbl', em); dbl.innerHTML = UI.emo(em); } }); };
    var sv = $('#sv', p); if (sv) sv.onclick = function () { p.classList.remove('on'); p.hidden = true; openSavedChat(); };
    var srep = $('#srep', p); if (srep) srep.onclick = reportsSheet;
    var so = $('#so', p); if (so) so.onclick = async function () { if (await confirmBox(t('signOut'), t('signOutQ'), t('signOut'), true)) { await DB.signOut(); location.href = '../'; } };
    var mb = $('#mb', p); if (mb) { mb.oninput = function () { $('#mbc').textContent = mb.value.length + '/160'; }; mb.onchange = async function () { try { await DB.updateMe({ bio: mb.value.trim() }); toast(t('savedOk')); } catch (e) { toast(errText(e)); } }; }
    var pfile = $('#pfile', p);
    async function photoFrom(blob) {
      try {
        var u = URL.createObjectURL(blob), im = await new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = u; });
        var sd = Math.min(im.naturalWidth, im.naturalHeight), cv = document.createElement('canvas'); cv.width = cv.height = 320;
        cv.getContext('2d').drawImage(im, (im.naturalWidth - sd) / 2, (im.naturalHeight - sd) / 2, sd, sd, 0, 0, 320, 320); URL.revokeObjectURL(u);
        var out = await new Promise(function (ok) { cv.toBlob(ok, 'image/webp', 0.86); });
        toast(t('sending')); await DB.setPhoto(out); $('#b-me').innerHTML = avatar(DB.me, 36); openSettings('profile'); toast(t('picSaved'));
      } catch (e) { toast(errText(e)); }
    }
    if (pfile) { $('#pup', p).onclick = function () { pfile.click(); }; pfile.onchange = function () { if (pfile.files[0]) photoFrom(pfile.files[0]); }; }
    var prm = $('#prm', p); if (prm) prm.onclick = async function () { try { await DB.dropPhoto(); $('#b-me').innerHTML = avatar(DB.me, 36); openSettings('profile'); } catch (e) { toast(errText(e)); } };
    var pcid = $('#pcid', p); if (pcid) pcid.onclick = async function () {
      var a = null; try { a = JSON.parse(localStorage.getItem('clive.cid') || 'null'); } catch (e) {}
      if (!a || !a.token) return toast(t('noCidPic'));
      var api = (window.CID_SYNC && window.CID_SYNC.api) || 'https://clivedu.me/api', hd = { authorization: 'Bearer ' + a.token };
      try {
        pcid.disabled = true;
        var j = await fetch(api + '/cid', { headers: hd }).then(function (r) { return r.ok ? r.json() : null; }), u = j && j.user;
        if (u && u.photo) { var b = await fetch(api + '/cid/photo', { headers: hd }).then(function (r) { return r.ok ? r.blob() : null; }); if (b) return photoFrom(b); }
        if (u && /^[gbn]\d\d$/.test(u.avatar || '')) { await DB.updateMe({ avatar: u.avatar }); $('#b-me').innerHTML = avatar(DB.me, 36); openSettings('profile'); return toast(t('picSaved')); }
        toast(t('noCidPic'));
      } catch (e) { toast(t('error')); } finally { pcid.disabled = false; }
    };
    $$('[data-av]', p).forEach(function (b) { b.onclick = async function () { var a = b.getAttribute('data-av') || null; try { if (/^ph:/.test(DB.me.avatar || '')) await DB.dropPhoto(); await DB.updateMe({ avatar: a }); $$('[data-av]', p).forEach(function (x) { x.classList.toggle('on', x === b); }); $('#b-me').innerHTML = avatar(DB.me, 36); $('.prof .av', p).outerHTML = avatar(DB.me, 96); } catch (e) { toast(errText(e)); } }; });
    var nt = $('#nton', p); if (nt) nt.onchange = function () { if (nt.checked && Notification.permission !== 'granted') Notification.requestPermission().then(function (r) { localStorage.setItem('clivo.notif', r === 'granted' ? 'on' : 'off'); nt.checked = r === 'granted'; }); else localStorage.setItem('clivo.notif', nt.checked ? 'on' : 'off'); };
    var ts = $('#tsnd', p); if (ts) ts.onclick = function () { UI.sound('in'); setTimeout(function () { UI.sound('mention'); }, 500); };
    var clrd = $('#clrd', p); if (clrd) clrd.onclick = function () { Object.keys(localStorage).forEach(function (k) { if (/^clivo\.d\./.test(k)) localStorage.removeItem(k); }); renderList(); toast('✓'); };
    var clrh = $('#clrh', p); if (clrh) clrh.onclick = function () { localStorage.removeItem(HKEY + '.' + DB.me.id); toast('✓'); };
    var clre = $('#clre', p); if (clre) clre.onclick = function () { localStorage.removeItem('clivo.emoji'); toast('✓'); };
    var rst = $('#rst', p); if (rst) rst.onclick = async function () { if (await confirmBox(t('resetLook'), t('resetQ'), t('reset'), true)) { PR.reset(); openSettings('appearance'); } };
    if (page === 'privacy' && Object.keys(S.blocked).length) Promise.all(Object.keys(S.blocked).map(function (i) { return DB.profile(i).catch(function () { return null; }); })).then(function (ps) {
      var b = $('#blk', p); if (!b) return;
      b.innerHTML = ps.filter(Boolean).map(function (x) { return '<div class="sl">' + avatar(x, 30) + '<span>' + esc(x.name) + '</span><button class="btn sm" data-ub="' + x.id + '">' + esc(t('unblock')) + '</button></div>'; }).join('');
      $$('[data-ub]', b).forEach(function (u) { u.onclick = async function () { await unblockUser(u.getAttribute('data-ub')); u.closest('.sl').remove(); }; });
    });
  }
  function afterPref(k) {
    if (k === 'wall') { if (S.cur) { var ml = $('#msgs'); if (ml) ml.className = 'msgs wall w-' + PR.wall(S.cur); } else emptyMain(); }
    if (k === 'h24' || k === 'bigEmoji' || k === 'autoPhotos') { renderList(); if (S.cur) renderMsgs(); }
    if (k === 'previews' || k === 'listAvatars') renderList();
    if (k === 'spell') { var tx = $('#tx'); if (tx) tx.spellcheck = PR.get('spell'); }
  }

  /* ---------------- live events ---------------- */
  function wire() {
    DB.on('message', function (m, type) {
      if (m.user_id && S.blocked[m.user_id]) return;
      if (m.author) S.people[m.author.id] = Object.assign(S.people[m.author.id] || {}, m.author);
      var c = S.byId[m.chat_id];
      if (!c) { loadChats(); return; }
      if (c.cleared_at && new Date(m.created_at) <= new Date(c.cleared_at)) return;
      var list = S.msgs[m.chat_id];
      if (list) {
        var i = -1; list.forEach(function (x, k) { if (x.id === m.id) i = k; });
        if (i >= 0) { Object.assign(list[i], m); if (S.cur === m.chat_id) redraw(m.id); if (c.pinned_msg === m.id) pinnedBar(); }
        else {
          var tmp = list.filter(function (x) { return x._tmp && x.user_id === m.user_id && x.body === m.body && x.kind === m.kind; })[0];
          if (tmp) { m._seen = 1; m._inAt = tmp._inAt; list[list.indexOf(tmp)] = m; } else list.push(m);
          if (m.kind === 'game' && m.data && m.data.game_id && !S.games[m.data.game_id]) DB.game(m.data.game_id).then(function (g) { S.games[g.id] = g; drawGame(g.id); }).catch(function () {});
          if (S.cur === m.chat_id) {
            var ml = $('#msgs'), near = ml && ml.scrollHeight - ml.scrollTop - ml.clientHeight < 160;
            renderMsgs();
            if (near || m.user_id === DB.me.id) { scrollEnd(true); markRead(); }
            else { var jn = $('#jn'); jn.textContent = (+jn.textContent || 0) + 1; $('#jump').hidden = false; }
          }
        }
      } else if (type === 'UPDATE' && c.last && c.last.id === m.id) { c.last.body = m.body; c.last.deleted = !!m.deleted_at; renderList(); }
      if (type === 'UPDATE' && m.deleted_at && c.last && c.last.id === m.id) refreshLast(c);
      if (type === 'INSERT' || type === 'POLL') {
        if (!c.last || new Date(m.created_at) >= new Date(c.last.at)) bump(m.chat_id, m);
        if (m.user_id !== DB.me.id && !(S.cur === m.chat_id && !document.hidden)) {
          var menMe = m.data && m.data.mentions && m.data.mentions.indexOf(DB.me.id) >= 0;
          c.unread = (c.unread || 0) + 1; if (menMe) c.mentions = (c.mentions || 0) + 1; renderList(); badge();
          if (S.cur) header();
          alertNew(c, m, menMe);
        }
        var tp = S.typing[m.chat_id]; if (tp && tp[m.user_id]) { delete tp[m.user_id]; if (S.cur === m.chat_id) headerSub(); }
      }
    });
    DB.on('reaction', function (r, type) {
      if (!r || !r.message_id || r.user_id === DB.me.id) return;
      if (type === 'DELETE') dropReact(r); else addReact(r);
      if (S.cur && findMsg(r.message_id)) { redraw(r.message_id); if (type !== 'DELETE') anim($('.msg[data-id="' + r.message_id + '"] [data-re="' + CSS.escape(r.emoji) + '"]'), 'pop'); }
    });
    DB.on('game', function (g) { S.games[g.id] = g; var last = g.moves[g.moves.length - 1]; if (last && last.u !== DB.me.id && last.t && !S.offset) S.offset = last.t - Date.now(); drawGame(g.id); });
    DB.on('member', function (r, type) {
      if (type === 'UPDATE' && r && r.user_id !== DB.me.id) {
        var c = S.byId[r.chat_id]; if (!c || !r.last_read_at) return;
        if (!c.others_read || new Date(r.last_read_at) > new Date(c.others_read)) { c.others_read = r.last_read_at; renderList(); if (S.cur === c.id) $$('#ml .msg.mine').forEach(function (el) { var m = findMsg(el.getAttribute('data-id')); if (m && !m._tmp && new Date(m.created_at) <= new Date(c.others_read)) { var tk = $('.meta .tk', el); if (tk) tk.outerHTML = ic('checks', 'tk rd'); } }); }
        return;
      }
      if (type === 'UPDATE') return;
      if (r && r.chat_id) delete S.mem[r.chat_id];
      loadChats();
    });
    DB.on('chat', function (ch) {
      var c = S.byId[ch.id]; if (!c) return;
      ['title', 'about', 'emoji', 'color', 'pinned_msg'].forEach(function (k) { if (k in ch) c[k] = ch[k]; });
      renderList(); if (S.cur === c.id) { header(); pinnedBar(); }
    });
    DB.on('typing', function (chatId, p) {
      var tp = S.typing[chatId] = S.typing[chatId] || {}; tp[p.u] = { n: p.n, until: Date.now() + 4000 };
      if (S.cur === chatId) headerSub(); renderList();
      setTimeout(function () { if (S.cur === chatId) headerSub(); renderList(); }, 4100);
    });
    DB.on('presence', function () { if (S.cur) headerSub(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && S.cur) markRead(); });
    document.addEventListener('keydown', keys);
  }
  function alertNew(c, m, menMe) {
    if (PW && PW.hold(c, m, menMe)) return;
    if (c.archived && !menMe) return;
    if (isMuted(c) && !menMe) return;
    if (m.data && m.data.silent && !menMe) return;
    var w = (m.author && m.author.name) || '', body = msgSummary(m), title = c.kind === 'dm' ? w : chatTitle(c);
    if (PR.get('sound')) UI.sound(menMe ? 'mention' : 'in');
    if (document.hidden) {
      if (localStorage.getItem('clivo.notif') === 'on' && 'Notification' in window && Notification.permission === 'granted') {
        try { var n = new Notification(title, { body: PR.get('notifPreview') ? (c.kind === 'dm' ? '' : w + ': ') + body : t('newMessage'), tag: c.id, icon: 'icon-192.png', silent: true }); n.onclick = function () { window.focus(); location.hash = 'c/' + c.id; n.close(); }; } catch (e) {}
      }
      return;
    }
    if (!PR.get('inapp') || S.cur === c.id) return;
    var b = document.createElement('button'); b.className = 'inapp';
    b.innerHTML = chatAvatar(c, 38) + '<span><b>' + esc(title) + (menMe ? ' · @' : '') + '</b><small>' + esc((c.kind === 'dm' ? '' : w.split(' ')[0] + ': ') + (PR.get('notifPreview') ? body : t('newMessage'))) + '</small></span>';
    b.onclick = function () { b.remove(); location.hash = 'c/' + c.id; };
    $$('.inapp').forEach(function (x) { x.remove(); });
    document.body.appendChild(b); requestAnimationFrame(function () { b.classList.add('on'); });
    setTimeout(function () { b.classList.remove('on'); setTimeout(function () { b.remove(); }, 300); }, 4200);
  }
  function keys(e) {
    var tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' || tag === 'textarea';
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); var q = $('#q'); if (q) { app.classList.remove('open'); q.focus(); q.select(); } return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && S.cur) { e.preventDefault(); chatSearch(true); return; }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault(); var vis = S.chats.filter(function (c) { return !c.archived; }), i = vis.findIndex(function (c) { return c.id === S.cur; });
      var n = vis[i + (e.key === 'ArrowDown' ? 1 : -1)] || vis[e.key === 'ArrowDown' ? 0 : vis.length - 1]; if (n) location.hash = 'c/' + n.id; return;
    }
    if (e.key === 'Escape' && !typing) {
      var s = $$('.sheet').pop(); if (s) return close(s);
      if ($('.lb')) return;
      if (S.sel) { S.sel = null; header(); renderMsgs(); return; }
      if (S.search) return chatSearch(false);
      var sp = $('#setp'); if (sp && !sp.hidden) { sp.classList.remove('on'); sp.hidden = true; S.setPage = null; return; }
      if (S.cur) location.hash = '';
    }
    if (!typing && S.cur && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !$('.sheet') && !$('.cm')) { var tx = $('#tx'); if (tx) tx.focus(); }
  }

  /* Clivo 3 (power.js) works with these */
  if (PW) PW.init({ S: S, DB: DB, UI: UI, PR: PR, GM: GM, t: t, tf: tf, tx: tx, esc: esc, ic: ic, lang: lang, LOC: LOC, touch: touch, avatar: avatar, chatAvatar: chatAvatar, chatTitle: chatTitle,
    sheet: sheet, close: close, toast: toast, errText: errText, copy: copy, findMsg: findMsg, redraw: redraw, renderMsgs: renderMsgs, header: header, headerSub: headerSub, profileSheet: profileSheet,
    jumpTo: jumpTo, post: post, move: move, startGame: startGame, pollSheet: pollSheet, time: time, isAdmin: isAdmin, canPost: canPost, grow: grow, sendState: sendState, scrollEnd: scrollEnd });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  start();
})();
