/* Clivo: the messenger of the Clive orbit. Chats for every project, private messages, groups, progress cards
   and games you play together. Sign-in is your c-ID. Data goes through ClivoDB (clivo-db.js). */
(function () {
  'use strict';
  var DB = window.ClivoDB, GM = window.ClivoGames, TT = window.CLIVO_T;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia && matchMedia('(hover: none)').matches;
  function settings() { try { return JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}; } catch (e) { return {}; } }
  function lang() { var l = localStorage.getItem('clivo.lang') || settings().lang || (navigator.language || 'en').slice(0, 2); return TT[l] ? l : 'en'; }
  function t(k) { return (TT[lang()] || TT.en)[k] != null ? (TT[lang()] || TT.en)[k] : (TT.en[k] != null ? TT.en[k] : k); }
  function tx(o) { return o ? (o[lang()] || o.en || o.uz || '') : ''; }
  (function theme() { var th = settings().theme || 'dark'; if (th === 'auto') th = window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', th); })();

  /* ---------------- state ---------------- */
  var S = { chats: [], byId: {}, cur: null, msgs: {}, more: {}, reacts: {}, games: {}, people: {}, blocked: {}, typing: {}, filter: 'all', q: '', reply: null, editing: null, offset: 0 };
  var app = $('#app'), QUICK = ['❤️', '👍', '😂', '😮', '🔥', '👏', '🙏'];
  var ICON = {
    plus: '<path d="M12 5v14M5 12h14"/>', send: '<path d="M21.5 2.5L10.5 13.5M21.5 2.5l-7 19-4-8.5-8.5-4z"/>', back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', edit: '<path d="M4 20l4.5-1L19 8.5a2.1 2.1 0 0 0-3-3L5.5 16z"/>', reply: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v4"/>',
    image: '<rect x="3" y="3.5" width="18" height="17" rx="2.5"/><circle cx="9" cy="9.5" r="2"/><path d="M21 16l-5-5L5 20.5"/>', chart: '<path d="M4 20V11M10 20V5M16 20v-6M2 20.5h20"/>', game: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/><circle cx="17.5" cy="13.5" r="1" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.3"/>', bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>', orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/>',
    down: '<path d="M6 9l6 6 6-6"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.2a3.5 3.5 0 0 1 0 7.6M18 15c2.4.6 4 2.6 4 6"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>', checks: '<path d="M2 12.5l4.5 4.5L16 7"/><path d="M10 15.5l1.5 1.5L21 7"/>', copy: '<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>', ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>', mute: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>', exit: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l-5-5 5-5M5 12h11"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'
  };
  function ic(n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; }
  var LOGO = '<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="clg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5B7CFF"/><stop offset="1" stop-color="#9B7BFF"/></linearGradient></defs><path d="M24 5C13.5 5 5 12.6 5 22c0 5.2 2.6 9.9 6.8 13L10 43l9.3-4.6c1.5.4 3.1.6 4.7.6 10.5 0 19-7.6 19-17S34.5 5 24 5z" fill="url(#clg)"/><ellipse cx="24" cy="22" rx="12" ry="5" fill="none" stroke="#fff" stroke-width="2.4" transform="rotate(-22 24 22)" opacity=".9"/><circle cx="24" cy="22" r="4.2" fill="#fff"/><circle cx="34.5" cy="17" r="2.6" fill="#F5C04A"/></svg>';

  /* ---------------- little helpers ---------------- */
  function initials(n) { return String(n || '?').trim().charAt(0).toUpperCase(); }
  var HUES = ['#5B7CFF', '#22CFC6', '#F5C04A', '#3DDC97', '#FF9B3D', '#FF5C7A', '#9B7BFF', '#2AABEE'];
  function hue(id) { var h = 0; id = String(id || ''); for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return HUES[h % HUES.length]; }
  function avatar(p, size, dot) {
    p = p || {}; var s = size || 40, on = dot && DB.online(p.id) ? '<i class="on"></i>' : '';
    if (p.avatar && /^[gbn]\d\d$/.test(p.avatar)) return '<span class="av" style="width:' + s + 'px;height:' + s + 'px"><img src="../assets/img/avatars/' + p.avatar + '.webp?v=2" alt="" loading="lazy">' + on + '</span>';
    return '<span class="av" style="width:' + s + 'px;height:' + s + 'px;--h:' + hue(p.id) + ';font-size:' + Math.round(s * 0.42) + 'px"><b>' + esc(initials(p.name)) + '</b>' + on + '</span>';
  }
  function chatAvatar(c, size) {
    if (c.kind === 'dm' && c.other) return avatar(c.other, size, true);
    var s = size || 48;
    return '<span class="av chat" style="width:' + s + 'px;height:' + s + 'px;--h:' + esc(c.color || '#5B7CFF') + ';font-size:' + Math.round(s * 0.48) + 'px"><b>' + esc(c.emoji || '💬') + '</b></span>';
  }
  function chatTitle(c) { return c.kind === 'dm' ? (c.other ? c.other.name : '…') : c.title; }
  function time(iso) { var d = new Date(iso); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function dayKey(iso) { var d = new Date(iso); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function dayLabel(iso) {
    var d = new Date(iso), n = new Date(), y = new Date(Date.now() - 864e5);
    if (dayKey(iso) === dayKey(n.toISOString())) return t('today');
    if (dayKey(iso) === dayKey(y.toISOString())) return t('yesterday');
    return d.toLocaleDateString(lang() === 'ru' ? 'ru-RU' : lang() === 'uz' ? 'uz-UZ' : 'en-GB', { day: 'numeric', month: 'long' });
  }
  function listTime(iso) { if (!iso) return ''; var d = new Date(iso); return dayKey(iso) === dayKey(new Date().toISOString()) ? time(iso) : d.toLocaleDateString(lang() === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'short' }); }
  function linkify(s) {
    return esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1" target="_blank" rel="noopener nofollow">$1</a>').replace(/\n/g, '<br>');
  }
  function emojiOnly(s) { return s && s.length <= 12 && /^(\p{Extended_Pictographic}|\p{Emoji_Component}|‍|️|\s)+$/u.test(s) && !/^\d+$/.test(s); }
  var tt = 0;
  function toast(s) { var el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = s; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 2400); }
  function errText(e) { var m = (e && e.message) || ''; if (/slow down/i.test(m)) return t('slowDown'); if (/row-level security|not allowed/i.test(m)) return S.cur && S.byId[S.cur] && S.byId[S.cur].kind === 'dm' ? t('dmBlocked') : t('notAllowed'); if (/closed/.test(m)) return t('dmClosed'); if (/blocked/.test(m)) return t('dmBlocked'); return t('error'); }
  function now() { return Date.now() + S.offset; }

  /* ---------------- start ---------------- */
  function screen(html) { app.className = 'app solo'; app.innerHTML = '<div class="solo-in">' + html + '</div>'; }
  async function start() {
    screen(LOGO + '<p class="muted">' + esc(t('loading')) + '</p>');
    try { await DB.start(); }
    catch (e) {
      if (e.code === 'nocid') return screen(LOGO + '<h1>' + esc(t('needCid')) + '</h1><p class="muted">' + esc(t('needCidP')) + '</p><a class="btn pri" href="../me.html">' + ic('user') + esc(t('openCid')) + '</a>');
      if (e.code === 'notready') return screen(LOGO + '<h1>' + esc(t('notReady')) + '</h1><p class="muted">' + esc(t('notReadyP')) + '</p><a class="btn" href="../">' + ic('orbit') + 'Clive orbit</a>');
      return screen(LOGO + '<h1>' + esc(t('error')) + '</h1><p class="muted">' + esc(e.message || '') + '</p><button class="btn pri" id="rt">' + esc(t('retry')) + '</button>'), $('#rt').onclick = start;
    }
    try { (await DB.blocks()).forEach(function (b) { S.blocked[b] = 1; }); } catch (e) {}
    shell();
    await loadChats();
    wire();
    if (!localStorage.getItem('clivo.rules')) rulesSheet();
    route();
  }
  function shell() {
    var me = DB.me;
    app.className = 'app';
    app.innerHTML =
      '<aside class="side" id="side"><header class="sh">' +
        '<a class="brand" href="#">' + LOGO + '<b>Clivo</b></a>' +
        '<button class="ib" id="b-new" title="' + esc(t('newChat')) + '" aria-label="' + esc(t('newChat')) + '">' + ic('edit') + '</button>' +
        '<button class="mebtn" id="b-me" aria-label="' + esc(t('profile')) + '">' + avatar(me, 36) + '</button></header>' +
        '<div class="sbar">' + ic('search') + '<input id="q" type="search" placeholder="' + esc(t('searchP')) + '" autocomplete="off"></div>' +
        '<nav class="flt" id="flt">' + ['all', 'projects', 'direct', 'groups'].map(function (f) { return '<button data-f="' + f + '" class="' + (S.filter === f ? 'on' : '') + '">' + esc(t(f)) + '</button>'; }).join('') + '</nav>' +
        '<div class="list" id="list" role="list"></div>' +
        (me.banned ? '<p class="banned">' + ic('ban') + esc(t('bannedNote')) + '</p>' : '') +
      '</aside><main class="main" id="main"></main>';
    $('#b-new').onclick = newChatSheet;
    $('#b-me').onclick = meSheet;
    $('#q').oninput = function () { S.q = this.value.trim().toLowerCase(); renderList(); searchPeople(); };
    $$('#flt button').forEach(function (b) { b.onclick = function () { S.filter = b.getAttribute('data-f'); $$('#flt button').forEach(function (x) { x.classList.toggle('on', x === b); }); renderList(); }; });
    emptyMain();
  }
  function emptyMain() {
    if (S.cur) return;
    $('#main').innerHTML = '<div class="pick">' + LOGO + '<h2>' + esc(t('pickChat')) + '</h2><p class="muted">' + esc(t('pickChatP')) + '</p></div>';
    app.classList.remove('open');
  }
  async function loadChats() {
    try { S.chats = await DB.myChats(); } catch (e) { toast(errText(e)); return; }
    S.byId = {}; S.chats.forEach(function (c) { S.byId[c.id] = c; });
    renderList(); badge();
  }
  function badge() {
    var n = S.chats.reduce(function (a, c) { return a + (c.muted ? 0 : c.unread || 0); }, 0);
    document.title = (n ? '(' + n + ') ' : '') + 'Clivo';
  }

  /* ---------------- the chat list ---------------- */
  function preview(c) {
    var l = c.last; if (!l) return '<i>' + esc(c.about || (c.kind === 'dm' ? t('sayHi') : '')) + '</i>';
    var who = l.user_id === DB.me.id ? t('you') + ': ' : (c.kind !== 'dm' && l.user_id && S.people[l.user_id] ? S.people[l.user_id].name.split(' ')[0] + ': ' : '');
    var tp = S.typing[c.id]; if (tp && Object.keys(tp).some(function (k) { return tp[k].until > Date.now(); })) return '<em class="ty">' + esc(t('typing')) + '</em>';
    if (l.deleted) return '<i>' + esc(t('deleted')) + '</i>';
    if (l.kind === 'image') return esc(who) + '📷 ' + esc(t('photo'));
    if (l.kind === 'game') return esc(who) + '🎲 ' + esc(t('g_' + (l.data && l.data.type)) || t('games'));
    if (l.kind === 'progress') return esc(who) + '📈 ' + esc(t('progress'));
    if (l.kind === 'system') return '<i>' + esc(t('created')) + '</i>';
    return esc(who) + esc(l.body || '');
  }
  function renderList() {
    var box = $('#list'); if (!box) return;
    var rows = S.chats.filter(function (c) {
      if (S.filter === 'projects' && !c.official) return false;
      if (S.filter === 'direct' && c.kind !== 'dm') return false;
      if (S.filter === 'groups' && (c.kind !== 'group' || c.official)) return false;
      if (c.kind === 'dm' && c.other && S.blocked[c.other.id]) return false;
      if (S.q && chatTitle(c).toLowerCase().indexOf(S.q) < 0) return false;
      return true;
    });
    box.innerHTML = rows.map(function (c) {
      var un = c.unread || 0;
      return '<a class="row' + (S.cur === c.id ? ' on' : '') + '" href="#c/' + c.id + '" role="listitem">' + chatAvatar(c, 50) +
        '<span class="rt"><span class="r1"><b>' + esc(chatTitle(c)) + (c.official ? ' <span class="vf">' + ic('check') + '</span>' : '') + '</b><time>' + esc(listTime(c.last ? c.last.at : null)) + '</time></span>' +
        '<span class="r2"><span class="pv">' + preview(c) + '</span>' + (un ? '<em class="' + (c.muted ? 'mut' : '') + '">' + (un > 99 ? '99+' : un) + '</em>' : '') + '</span></span></a>';
    }).join('') + '<div id="ppl"></div>';
  }
  var pplT = 0;
  function searchPeople() {
    clearTimeout(pplT);
    var box = $('#ppl'); if (!box) return;
    if (S.q.length < 2) { box.innerHTML = ''; return; }
    pplT = setTimeout(async function () {
      try {
        var ps = (await DB.people(S.q)).filter(function (p) { return !S.blocked[p.id]; });
        ps.forEach(function (p) { S.people[p.id] = p; });
        box.innerHTML = ps.length ? '<p class="lh">' + esc(t('people')) + '</p>' + ps.map(function (p) { return '<button class="row" data-p="' + p.id + '">' + avatar(p, 44, true) + '<span class="rt"><b>' + esc(p.name) + roleBadge(p) + '</b><span class="pv">' + esc(p.bio || (DB.online(p.id) ? t('online') : t('lastSeen'))) + '</span></span></button>'; }).join('') : '';
        $$('#ppl [data-p]').forEach(function (b) { b.onclick = function () { profileSheet(b.getAttribute('data-p')); }; });
      } catch (e) {}
    }, 250);
  }
  function roleBadge(p) { return p && p.role === 'owner' ? ' <span class="badge" title="' + esc(t('ownerBadge')) + '">' + ic('check') + '</span>' : ''; }

  /* ---------------- routing ---------------- */
  function route() {
    var h = (location.hash || '').slice(1).split('/');
    if (h[0] === 'c' && h[1]) openChat(h[1]);
    else { S.cur = null; DB.watch(null); emptyMain(); renderList(); }
  }
  window.addEventListener('hashchange', route);

  /* ---------------- a chat ---------------- */
  async function openChat(id) {
    var c = S.byId[id];
    if (!c) { await loadChats(); c = S.byId[id]; if (!c) { location.hash = ''; return; } }
    S.cur = id; S.reply = null; S.editing = null;
    if (S.q) { S.q = ''; var qi = $('#q'); if (qi) qi.value = ''; var pp = $('#ppl'); if (pp) pp.innerHTML = ''; }
    app.classList.add('open');
    DB.watch(id);
    renderList();
    var canPost = c.kind !== 'channel' || DB.me.role === 'owner';
    $('#main').innerHTML =
      '<header class="chh"><a class="ib back" href="#" aria-label="' + esc(t('back')) + '">' + ic('back') + '</a>' +
        '<button class="chi" id="chi">' + chatAvatar(c, 42) + '<span class="ct"><b>' + esc(chatTitle(c)) + (c.official ? ' <span class="vf">' + ic('check') + '</span>' : '') + '</b><small id="sub"></small></span></button>' +
        '<button class="ib" id="b-info" aria-label="' + esc(t('info')) + '">' + ic('info') + '</button></header>' +
      '<div class="msgs" id="msgs" role="log" aria-live="polite"><div class="top" id="top"></div><div id="ml"></div></div>' +
      '<button class="jump" id="jump" hidden>' + ic('down') + '<em id="jn"></em></button>' +
      (canPost && !DB.me.banned ? '<div class="cmp" id="cmp"><div class="bar" id="rbar" hidden></div><div class="cin">' +
        '<button class="ib" id="b-att" aria-label="' + esc(t('attach')) + '">' + ic('plus') + '</button>' +
        '<textarea id="tx" rows="1" placeholder="' + esc(t('write')) + '" maxlength="4000"></textarea>' +
        '<button class="sendb" id="b-send" aria-label="' + esc(t('send')) + '">' + ic('send') + '</button></div></div>'
        : '<div class="cmp ro">' + esc(DB.me.banned ? t('bannedNote') : t('channelOnly')) + '</div>');
    $('#chi').onclick = $('#b-info').onclick = function () { infoSheet(c); };
    sub();
    if (canPost && !DB.me.banned) wireComposer(c);
    var ml = $('#msgs');
    ml.addEventListener('scroll', function () {
      var near = ml.scrollHeight - ml.scrollTop - ml.clientHeight < 140;
      $('#jump').hidden = near; if (near) { $('#jn').textContent = ''; markRead(); }
      if (ml.scrollTop < 80 && S.more[id] && !ml._loading) older(id);
    });
    $('#jump').onclick = function () { scrollEnd(true); };
    if (!S.msgs[id]) {
      $('#ml').innerHTML = '<p class="muted c">' + esc(t('loading')) + '</p>';
      try { var rows = await DB.messages(id); S.msgs[id] = rows.reverse(); S.more[id] = rows.length === 40; await enrich(S.msgs[id]); }
      catch (e) { $('#ml').innerHTML = '<p class="muted c">' + esc(errText(e)) + '</p>'; return; }
      if (S.cur !== id) return;
    }
    renderMsgs(); scrollEnd(false); markRead();
    if (!touch && $('#tx')) $('#tx').focus();
  }
  function sub() {
    var c = S.byId[S.cur], el = $('#sub'); if (!c || !el) return;
    var tp = S.typing[c.id] || {}, names = Object.keys(tp).filter(function (k) { return tp[k].until > Date.now(); }).map(function (k) { return tp[k].n; });
    if (names.length) { el.innerHTML = '<em class="ty">' + esc(c.kind === 'dm' ? t('typing') : names.join(', ') + ' ' + (names.length > 1 ? t('typingMany') : t('typing'))) + '</em>'; return; }
    if (c.kind === 'dm' && c.other) el.textContent = DB.online(c.other.id) ? t('online') : t('lastSeen');
    else el.textContent = (c.members || 0) + ' ' + t('members');
  }
  async function older(id) {
    var ml = $('#msgs'), list = S.msgs[id]; if (!list || !list.length) return;
    ml._loading = true;
    try {
      var rows = await DB.messages(id, list[0].created_at); await enrich(rows);
      var h0 = ml.scrollHeight;
      S.msgs[id] = rows.reverse().concat(list); S.more[id] = rows.length === 40;
      renderMsgs(); ml.scrollTop = ml.scrollHeight - h0;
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
  function scrollEnd(smooth) { var ml = $('#msgs'); if (!ml) return; ml.scrollTo({ top: ml.scrollHeight, behavior: smooth && !reduced ? 'smooth' : 'auto' }); }
  var readT = 0;
  function markRead() {
    var c = S.byId[S.cur]; if (!c || document.hidden) return;
    if (c.unread) { c.unread = 0; renderList(); badge(); }
    clearTimeout(readT); readT = setTimeout(function () { DB.markRead(c.id).catch(function () {}); }, 400);
  }

  /* ---------------- messages ---------------- */
  function renderMsgs() {
    var id = S.cur, list = (S.msgs[id] || []).filter(function (m) { return !(m.user_id && S.blocked[m.user_id]); }), c = S.byId[id], out = [], lastDay = null;
    if (!list.length) { $('#ml').innerHTML = '<div class="empty">' + chatAvatar(c, 72) + '<p>' + esc(t('emptyChat')) + '</p></div>'; return; }
    list.forEach(function (m, i) {
      var dk = dayKey(m.created_at);
      if (dk !== lastDay) { out.push('<div class="day"><span>' + esc(dayLabel(m.created_at)) + '</span></div>'); lastDay = dk; }
      var prev = list[i - 1], next = list[i + 1];
      var first = !prev || prev.user_id !== m.user_id || prev.kind === 'system' || dayKey(prev.created_at) !== dk || new Date(m.created_at) - new Date(prev.created_at) > 300000;
      var last = !next || next.user_id !== m.user_id || next.kind === 'system' || dayKey(next.created_at) !== dk || new Date(next.created_at) - new Date(m.created_at) > 300000;
      out.push(msgHTML(m, c, first, last));
    });
    $('#ml').innerHTML = out.join('');
    $$('#ml .msg').forEach(bindMsg);
    $$('#ml img[data-path]').forEach(loadImg);
    $$('#ml [data-game]').forEach(function (el) { drawGame(el.getAttribute('data-game')); });
  }
  function msgHTML(m, c, first, last) {
    if (m.kind === 'system') { var who = m.user_id === DB.me.id ? t('you2') : ((m.author && m.author.name) || ''); return '<div class="sys">' + esc(who + ' ' + t('created')) + '</div>'; }
    var mine = m.user_id === DB.me.id, a = m.author || S.people[m.user_id] || {}, showName = first && !mine && c.kind !== 'dm';
    var cls = 'msg' + (mine ? ' mine' : '') + (first ? ' first' : '') + (last ? ' last' : '') + (m._tmp ? ' tmp' : '') + (m._fail ? ' fail' : '') + (m.kind === 'game' ? ' gm' : '') + (m.kind === 'progress' ? ' pg' : '');
    var body;
    if (m.deleted_at) body = '<p class="del">' + esc(t('deleted')) + '</p>';
    else if (m.kind === 'image') body = '<button class="img" data-open="1"><img data-path="' + esc(m.data.path || '') + '" alt="" style="aspect-ratio:' + ((m.data.w && m.data.h) ? m.data.w + '/' + m.data.h : '4/3') + '"></button>' + (m.body ? '<p class="tx">' + linkify(m.body) + '</p>' : '');
    else if (m.kind === 'progress') body = progressCard(m.data);
    else if (m.kind === 'game') body = '<div class="game" data-game="' + esc(m.data.game_id) + '"></div>';
    else body = '<p class="tx' + (emojiOnly(m.body) ? ' big' : '') + '">' + linkify(m.body) + '</p>';
    var rp = '';
    if (m.reply_to && !m.deleted_at) {
      var orig = (S.msgs[m.chat_id] || []).filter(function (x) { return x.id === m.reply_to; })[0];
      rp = '<button class="rq" data-jump="' + esc(m.reply_to) + '"><b>' + esc(orig ? ((orig.author && orig.author.name) || (S.people[orig.user_id] || {}).name || '') : '…') + '</b><span>' + esc(orig ? (orig.deleted_at ? t('deleted') : orig.kind === 'text' ? orig.body : orig.kind === 'image' ? '📷 ' + t('photo') : '🎲') : '') + '</span></button>';
    }
    var rx = reactsHTML(m.id);
    var meta = '<span class="meta">' + (m.edited_at && !m.deleted_at ? esc(t('edited')) + ' · ' : '') + esc(time(m.created_at)) + (mine ? (m._tmp ? ' ⏳' : m._fail ? ' ⚠️' : ic('checks', 'tk')) : '') + '</span>';
    return '<div class="' + cls + '" data-id="' + esc(m.id) + '">' +
      (!mine && c.kind !== 'dm' ? '<span class="mav">' + (last ? '<button class="avb" data-prof="' + esc(m.user_id) + '">' + avatar(a, 34) + '</button>' : '') + '</span>' : '') +
      '<div class="bub">' + (showName ? '<button class="nm" data-prof="' + esc(m.user_id) + '" style="color:' + hue(m.user_id) + '">' + esc(a.name || '…') + roleBadge(a) + '</button>' : '') + rp + body + (rx ? '<div class="rx">' + rx + '</div>' : '') + meta + '</div>' +
      (m._fail ? '<button class="retry" data-retry="1">' + esc(t('failed')) + '</button>' : '') + '</div>';
  }
  function reactsHTML(id) {
    var o = S.reacts[id]; if (!o) return '';
    return Object.keys(o).map(function (e) { var mine = o[e].indexOf(DB.me.id) >= 0; return '<button class="re' + (mine ? ' me' : '') + '" data-re="' + esc(e) + '">' + e + (o[e].length > 1 ? ' <b>' + o[e].length + '</b>' : '') + '</button>'; }).join('');
  }
  function findMsg(id) { return (S.msgs[S.cur] || []).filter(function (m) { return m.id === id; })[0]; }
  function bindMsg(el) {
    var id = el.getAttribute('data-id'), m = findMsg(id); if (!m) return;
    $$('[data-prof]', el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); profileSheet(b.getAttribute('data-prof')); }; });
    $$('[data-re]', el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); toggleReact(m, b.getAttribute('data-re')); }; });
    var j = $('[data-jump]', el); if (j) j.onclick = function (e) { e.stopPropagation(); var t0 = $('.msg[data-id="' + j.getAttribute('data-jump') + '"]'); if (t0) { t0.scrollIntoView({ block: 'center', behavior: 'smooth' }); t0.classList.add('flash'); setTimeout(function () { t0.classList.remove('flash'); }, 1200); } };
    var img = $('[data-open]', el); if (img) img.onclick = function (e) { e.stopPropagation(); var im = $('img', img); if (im && im.src) lightbox(im.src); };
    var rt = $('[data-retry]', el); if (rt) rt.onclick = function () { retry(m); };
    if (m._tmp || m.kind === 'system') return;
    var bub = $('.bub', el);
    /* desktop: right click; phones: press and hold. double tap = ❤️. swipe right = reply */
    bub.addEventListener('contextmenu', function (e) { e.preventDefault(); msgMenu(m, el); });
    var hold = 0, x0 = 0, y0 = 0, dx = 0, lastTap = 0, swiping = false;
    bub.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button,a,input,.game')) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; swiping = false;
      hold = setTimeout(function () { hold = 0; if (navigator.vibrate) navigator.vibrate(12); msgMenu(m, el); }, 480);
    });
    bub.addEventListener('pointermove', function (e) {
      if (!x0) return;
      var mx = e.clientX - x0, my = e.clientY - y0;
      if (Math.abs(my) > 10 || Math.abs(mx) > 10) { clearTimeout(hold); hold = 0; }
      if (touch && mx > 12 && Math.abs(my) < 24 && !m.deleted_at) { swiping = true; dx = Math.min(mx, 90); el.style.transform = 'translateX(' + dx + 'px)'; el.classList.toggle('swr', dx > 60); }
    });
    function up() {
      clearTimeout(hold);
      if (swiping) { el.style.transform = ''; el.classList.remove('swr'); if (dx > 60) setReply(m); }
      x0 = 0;
    }
    bub.addEventListener('pointerup', function (e) {
      var wasHold = hold === 0 && !swiping; up();
      if (wasHold || e.target.closest('button,a,input,.game')) return;
      var n = Date.now(); if (n - lastTap < 320 && !m.deleted_at) { toggleReact(m, '❤️', true); lastTap = 0; } else lastTap = n;
    });
    bub.addEventListener('pointercancel', up); bub.addEventListener('pointerleave', function () { clearTimeout(hold); });
    if (!touch && !m.deleted_at) {
      var hv = document.createElement('span'); hv.className = 'hov';
      hv.innerHTML = '<button title="' + esc(t('reply')) + '">' + ic('reply') + '</button><button title="❤️">❤️</button><button title="…">⋯</button>';
      var hb = hv.querySelectorAll('button');
      hb[0].onclick = function () { setReply(m); }; hb[1].onclick = function () { toggleReact(m, '❤️'); }; hb[2].onclick = function () { msgMenu(m, el); };
      el.appendChild(hv);
    }
  }
  async function toggleReact(m, e, pop) {
    if (m.deleted_at || DB.me.banned) return;
    var o = S.reacts[m.id] || {}, mine = (o[e] || []).indexOf(DB.me.id) >= 0, r = { message_id: m.id, user_id: DB.me.id, emoji: e };
    if (mine) dropReact(r); else addReact(r);
    redraw(m.id);
    if (pop && !mine) { var el = $('.msg[data-id="' + m.id + '"] .bub'); if (el) { var h = document.createElement('i'); h.className = 'heart'; h.textContent = '❤️'; el.appendChild(h); setTimeout(function () { h.remove(); }, 900); } }
    try { if (mine) await DB.unreact(m.id, e); else await DB.react(m.id, m.chat_id, e); }
    catch (er) { if (mine) addReact(r); else dropReact(r); redraw(m.id); }
  }
  function redraw(id) {
    var el = $('.msg[data-id="' + id + '"]'), m = findMsg(id); if (!el || !m) return;
    var list = S.msgs[S.cur], i = list.indexOf(m), c = S.byId[S.cur];
    var tmp = document.createElement('div');
    tmp.innerHTML = msgHTML(m, c, el.classList.contains('first'), el.classList.contains('last'));
    var n = tmp.firstChild; el.replaceWith(n); bindMsg(n);
    $$('img[data-path]', n).forEach(loadImg); $$('[data-game]', n).forEach(function (g) { drawGame(g.getAttribute('data-game')); });
  }
  var urls = {};
  async function loadImg(img) {
    var p = img.getAttribute('data-path'); if (!p) return;
    if (urls[p] && urls[p].until > Date.now()) { img.src = urls[p].u; return; }
    var u = await DB.mediaUrl(p).catch(function () { return null; });
    if (u) { urls[p] = { u: u, until: Date.now() + 50 * 60e3 }; img.src = u; }
  }
  function lightbox(src) {
    var lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = '<img src="' + esc(src) + '" alt=""><button class="ib" aria-label="' + esc(t('close')) + '">' + ic('x') + '</button>';
    lb.onclick = function () { lb.remove(); }; document.body.appendChild(lb);
  }

  /* message menu */
  function msgMenu(m, el) {
    if (m.deleted_at) return;
    var mine = m.user_id === DB.me.id, owner = DB.me.role === 'owner', c = S.byId[S.cur];
    var acts = [['reply', 'reply'], m.kind === 'text' ? ['copy', 'copy'] : null, mine && m.kind === 'text' ? ['edit', 'edit'] : null, (mine || owner) ? ['del', 'trash'] : null,
      !mine ? ['report', 'flag'] : null, !mine && m.user_id ? ['block', 'ban'] : null].filter(Boolean);
    var sh = sheet('<div class="qr">' + QUICK.map(function (e) { return '<button data-e="' + e + '">' + e + '</button>'; }).join('') + '</div>' +
      '<div class="acts">' + acts.map(function (a) { return '<button data-a="' + a[0] + '" class="' + (a[0] === 'del' || a[0] === 'block' || a[0] === 'report' ? 'warn' : '') + '">' + ic(a[1]) + esc(t(a[0])) + '</button>'; }).join('') + '</div>', 'menu');
    $$('[data-e]', sh).forEach(function (b) { b.onclick = function () { close(sh); toggleReact(m, b.getAttribute('data-e')); }; });
    $$('[data-a]', sh).forEach(function (b) {
      b.onclick = async function () {
        var a = b.getAttribute('data-a'); close(sh);
        if (a === 'reply') setReply(m);
        if (a === 'copy') { try { await navigator.clipboard.writeText(m.body); toast(t('copied')); } catch (e) {} }
        if (a === 'edit') setEdit(m);
        if (a === 'del') { if (!confirm(t('delQ'))) return; try { await DB.remove(m.id); m.deleted_at = new Date().toISOString(); redraw(m.id); } catch (e) { toast(errText(e)); } }
        if (a === 'report') reportSheet(m);
        if (a === 'block') blockUser(m.user_id);
      };
    });
  }
  function reportSheet(m) {
    var sh = sheet('<h3>' + esc(t('report')) + '</h3><p class="muted">' + esc(t('reportQ')) + '</p><div class="reasons">' +
      ['😠 Bullying / haqorat', '🔞 Not OK content', '📛 Spam', '🕵️ Asking for personal info', '…'].map(function (r) { return '<button class="chip" data-r="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') + '</div>' +
      '<textarea id="rr" rows="2" maxlength="300" placeholder="…"></textarea><div class="row2"><button class="btn" data-x="1">' + esc(t('cancel')) + '</button><button class="btn pri" id="rs">' + esc(t('report')) + '</button></div>');
    var why = '';
    $$('[data-r]', sh).forEach(function (b) { b.onclick = function () { $$('[data-r]', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); why = b.getAttribute('data-r'); }; });
    $('#rs', sh).onclick = async function () { try { await DB.report(m, (why + ' ' + $('#rr', sh).value).trim()); toast(t('reportSent')); close(sh); } catch (e) { toast(errText(e)); } };
  }
  async function blockUser(uid) {
    if (!confirm(t('blockQ'))) return;
    try { await DB.block(uid); S.blocked[uid] = 1; toast(t('blocked')); renderList(); if (S.cur) renderMsgs(); } catch (e) { toast(errText(e)); }
  }

  /* ---------------- composer ---------------- */
  var typT = 0, lastTyping = 0;
  function wireComposer(c) {
    var tx = $('#tx'), draft = sessionStorage.getItem('clivo.d.' + c.id);
    if (draft) tx.value = draft;
    grow(tx); sendState();
    tx.addEventListener('input', function () {
      grow(tx); sendState(); sessionStorage.setItem('clivo.d.' + c.id, tx.value);
      if (Date.now() - lastTyping > 2500 && tx.value.trim()) { lastTyping = Date.now(); DB.typing(c.id, DB.me.name.split(' ')[0]); }
    });
    tx.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !touch) { e.preventDefault(); send(); }
      if (e.key === 'Escape') { S.reply = null; S.editing = null; replyBar(); }
      if (e.key === 'ArrowUp' && !tx.value) { var mine = (S.msgs[c.id] || []).filter(function (m) { return m.user_id === DB.me.id && m.kind === 'text' && !m.deleted_at && !m._tmp; }).pop(); if (mine) { e.preventDefault(); setEdit(mine); } }
    });
    tx.addEventListener('paste', function (e) { var f = e.clipboardData && e.clipboardData.files && e.clipboardData.files[0]; if (f && /^image\//.test(f.type)) { e.preventDefault(); sendPhoto(f); } });
    $('#b-send').onclick = send;
    $('#b-att').onclick = attachSheet;
    var main = $('#main');
    main.ondragover = function (e) { e.preventDefault(); main.classList.add('drop'); };
    main.ondragleave = function () { main.classList.remove('drop'); };
    main.ondrop = function (e) { e.preventDefault(); main.classList.remove('drop'); var f = e.dataTransfer.files[0]; if (f && /^image\//.test(f.type)) sendPhoto(f); };
  }
  function grow(tx) { tx.style.height = 'auto'; tx.style.height = Math.min(tx.scrollHeight, 160) + 'px'; }
  function sendState() { var b = $('#b-send'), tx = $('#tx'); if (b && tx) b.classList.toggle('on', !!tx.value.trim()); }
  function setReply(m) { S.editing = null; S.reply = m; replyBar(); var tx = $('#tx'); if (tx) tx.focus(); }
  function setEdit(m) { S.reply = null; S.editing = m; replyBar(); var tx = $('#tx'); if (tx) { tx.value = m.body; grow(tx); sendState(); tx.focus(); } }
  function replyBar() {
    var b = $('#rbar'); if (!b) return;
    var m = S.editing || S.reply;
    if (!m) { b.hidden = true; b.innerHTML = ''; return; }
    var who = S.editing ? t('editing') : t('replyingTo') + ' ' + ((m.author && m.author.name) || (S.people[m.user_id] || {}).name || '');
    b.hidden = false;
    b.innerHTML = ic(S.editing ? 'edit' : 'reply') + '<span><b>' + esc(who) + '</b><small>' + esc(m.kind === 'text' ? m.body : m.kind === 'image' ? '📷 ' + t('photo') : '🎲') + '</small></span><button class="ib" aria-label="' + esc(t('cancel')) + '">' + ic('x') + '</button>';
    $('button', b).onclick = function () { if (S.editing) { $('#tx').value = ''; grow($('#tx')); } S.reply = null; S.editing = null; replyBar(); sendState(); };
  }
  async function send() {
    var tx = $('#tx'), body = tx.value.trim(), c = S.byId[S.cur]; if (!body || !c) return;
    if (S.editing) {
      var em = S.editing; S.editing = null; replyBar(); tx.value = ''; grow(tx); sendState(); sessionStorage.removeItem('clivo.d.' + c.id);
      if (body === em.body) return;
      var old = em.body; em.body = body; em.edited_at = new Date().toISOString(); redraw(em.id);
      try { await DB.edit(em.id, body); } catch (e) { em.body = old; redraw(em.id); toast(errText(e)); }
      return;
    }
    var reply = S.reply; S.reply = null; replyBar();
    tx.value = ''; grow(tx); sendState(); sessionStorage.removeItem('clivo.d.' + c.id);
    post(c, 'text', body, {}, reply ? reply.id : null);
  }
  async function post(c, kind, body, data, replyTo) {
    var tmp = { id: 'tmp' + Math.random().toString(36).slice(2), chat_id: c.id, user_id: DB.me.id, kind: kind, body: body, data: data || {}, reply_to: replyTo, created_at: new Date().toISOString(), author: DB.me, _tmp: 1 };
    (S.msgs[c.id] = S.msgs[c.id] || []).push(tmp);
    if (S.cur === c.id) { renderMsgs(); scrollEnd(true); }
    try {
      var row = await DB.send(c.id, kind, body, data, replyTo);
      var list = S.msgs[c.id], i = list.indexOf(tmp);
      if (list.some(function (m) { return m.id === row.id; })) list.splice(i, 1); else list[i] = row;
      bump(c.id, row);
      if (S.cur === c.id) renderMsgs();
    } catch (e) { tmp._tmp = 0; tmp._fail = 1; tmp._err = e; if (S.cur === c.id) renderMsgs(); toast(errText(e)); }
  }
  function retry(m) { var list = S.msgs[m.chat_id]; list.splice(list.indexOf(m), 1); post(S.byId[m.chat_id], m.kind, m.body, m.data, m.reply_to); }
  function bump(chatId, row) {
    var c = S.byId[chatId]; if (!c) return;
    c.last = { body: row.body, kind: row.kind, user_id: row.user_id, at: row.created_at, deleted: !!row.deleted_at, data: row.data };
    c.last_msg_at = row.created_at;
    S.chats.sort(function (a, b) { return new Date(b.last_msg_at) - new Date(a.last_msg_at); });
    renderList();
  }

  /* photos: resized in the browser before upload */
  function pickPhoto() { var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = function () { if (i.files[0]) sendPhoto(i.files[0]); }; i.click(); }
  async function sendPhoto(file) {
    var c = S.byId[S.cur]; if (!c) return;
    try {
      var img = await new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = URL.createObjectURL(file); });
      var sc = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * sc), h = Math.round(img.naturalHeight * sc);
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
      var blob = await new Promise(function (ok) { cv.toBlob(ok, 'image/webp', 0.82); });
      if (!blob || blob.size > 3e6) return toast(t('photoTooBig'));
      toast(t('sending'));
      var path = await DB.upload(c.id, blob, 'webp');
      post(c, 'image', '', { path: path, w: w, h: h });
    } catch (e) { toast(errText(e)); }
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
    if (g && g.ep && Object.keys(g.ep).length) {
      var st = Object.keys(g.ep).reduce(function (a, k) { return a + (g.ep[k].stars || 0); }, 0);
      out.push({ app: 'gap', icon: '🗺️', title: 'Gap', color: '#E2574C', stats: [[Object.keys(g.ep).length + '/7', 'scenes'], [st, 'stars'], [Object.keys(g.notes || {}).length, 'phrases']] });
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

  /* ---------------- attach + games ---------------- */
  var GAMES = [['ttt', '❌'], ['duel', '⚔️'], ['quiz', '🏆'], ['focus', '🌷'], ['chain', '🔗'], ['roleplay', '🎭'], ['rps', '✊'], ['dice', '🎲'], ['icebreak', '💬']];
  function attachSheet() {
    var sh = sheet('<div class="att"><button data-a="photo">' + ic('image') + '<span>' + esc(t('photo')) + '</span></button><button data-a="progress">' + ic('chart') + '<span>' + esc(t('progress')) + '</span></button></div>' +
      '<h3>' + esc(t('gamesH')) + '</h3><div class="glist">' + GAMES.map(function (g) { return '<button data-g="' + g[0] + '"><span class="ge">' + g[1] + '</span><span><b>' + esc(t('g_' + g[0])) + '</b><small>' + esc(t('g_' + g[0] + '_d')) + '</small></span></button>'; }).join('') + '</div>');
    $('[data-a="photo"]', sh).onclick = function () { close(sh); pickPhoto(); };
    $('[data-a="progress"]', sh).onclick = function () { close(sh); progressSheet(); };
    $$('[data-g]', sh).forEach(function (b) { b.onclick = function () { close(sh); gameSetup(b.getAttribute('data-g')); }; });
  }
  function gameSetup(type) {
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
  async function move(gid, m) {
    try { var mv = await DB.gameMove(gid, m); if (mv && mv.t) S.offset = mv.t - Date.now(); }
    catch (e) { toast(errText(e)); }
  }
  function pname(uid) { return uid === DB.me.id ? t('you') : ((S.people[uid] || {}).name || '…').split(' ')[0]; }

  /* drawing a game card from the moves */
  function drawGame(gid) {
    var el = $('[data-game="' + gid + '"]'); if (!el) return;
    var g = S.games[gid];
    if (!g) { el.innerHTML = '<p class="muted">' + esc(t('loading')) + '</p>'; DB.game(gid).then(function (row) { S.games[gid] = row; drawGame(gid); }).catch(function () {}); return; }
    var st = GM.state(g), me = DB.me.id, head = '<div class="gh"><span>' + (GAMES.filter(function (x) { return x[0] === g.type; })[0] || ['', '🎲'])[1] + '</span><b>' + esc(t('g_' + g.type)) + '</b></div>', html = '';
    var inGame = st.players && st.players.indexOf(me) >= 0;
    var joinBtn = '<button class="btn pri sm" data-mv=\'{"a":"join"}\'>' + esc(t('joinGame')) + '</button>';
    if (g.type === 'ttt') {
      var mark = ['❌', '⭕'];
      html = '<div class="ttt">' + st.board.map(function (v, i) { var win = st.line && st.line.indexOf(i) >= 0; return '<button class="' + (win ? 'w' : '') + '" data-mv=\'{"a":"mv","i":' + i + '}\'' + (v != null || st.over || st.next !== me ? ' disabled' : '') + '>' + (v != null ? mark[v] : '') + '</button>'; }).join('') + '</div>' +
        '<p class="gs">' + (st.players.length < 2 ? esc(t('waitingPlayer')) + (inGame ? '' : ' ' + joinBtn) : st.win ? esc(st.win === me ? t('youWon') : pname(st.win) + ' ' + t('won')) : st.draw ? esc(t('draw')) : st.next === me ? '<b>' + esc(t('yourTurn')) + '</b>' : esc(pname(st.next) + t('theirTurn'))) + '</p>' +
        '<p class="gp">' + st.players.map(function (p, i) { return mark[i] + ' ' + esc(pname(p)); }).join(' · ') + '</p>' + (st.over ? again(g) : '');
    }
    else if (g.type === 'rps') {
      var E = { r: '✊', p: '✋', s: '✌️' };
      if (st.players.length < 2) html = '<p class="gs">' + esc(t('waitingPlayer')) + '</p>' + (inGame ? '' : joinBtn);
      else if (st.over) html = '<div class="rps-res">' + st.players.map(function (p) { return '<span><b>' + E[st.pick[p]] + '</b><small>' + esc(pname(p)) + '</small></span>'; }).join('<i>vs</i>') + '</div><p class="gs"><b>' + esc(st.draw ? t('draw') : st.win === me ? t('youWon') : pname(st.win) + ' ' + t('won')) + '</b></p>' + again(g);
      else if (inGame && !st.pick[me]) html = '<p class="gs">' + esc(t('pick')) + '</p><div class="rps">' + ['r', 'p', 's'].map(function (c) { return '<button data-mv=\'{"a":"pick","c":"' + c + '"}\'>' + E[c] + '</button>'; }).join('') + '</div>';
      else html = '<p class="gs">' + esc(inGame ? t('waitPick') : st.players.map(pname).join(' vs ')) + '</p><div class="rps-res">' + st.players.map(function (p) { return '<span><b>' + (st.pick[p] ? '✅' : '🤔') + '</b><small>' + esc(pname(p)) + '</small></span>'; }).join('<i>vs</i>') + '</div>';
    }
    else if (g.type === 'dice') {
      html = '<div class="dice">' + st.rolls.slice(-6).map(function (r) { return '<span><b>' + ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][r.v - 1] + '</b><small>' + esc(pname(r.u)) + ' · ' + r.v + '</small></span>'; }).join('') + '</div><button class="btn pri sm" data-mv=\'{"a":"roll"}\'>🎲 ' + esc(t('roll')) + '</button>';
    }
    else if (g.type === 'icebreak') {
      html = '<p class="ice">' + esc(tx(st.card)) + '</p><button class="btn sm" data-mv=\'{"a":"next"}\'>' + esc(t('nextCard')) + ' →</button>';
    }
    else if (g.type === 'duel') {
      if (st.players.length < 2) html = '<p class="gs">' + esc(GM.LANG_NAME[g.opts.lang || 'en']) + ' · ' + esc(t('waitingPlayer')) + '</p>' + (inGame ? '' : joinBtn);
      else {
        var sc = '<p class="gp">' + st.players.map(function (p) { return esc(pname(p)) + ' <b>' + st.score[p] + '</b>'; }).join(' : ') + '</p>';
        if (st.over) html = sc + '<p class="gs"><b>' + esc(st.draw ? t('draw') : st.win === me ? t('youWon') : pname(st.win) + ' ' + t('won')) + '</b></p>' + again(g);
        else {
          var q = st.qs[st.round], R = st.rounds[st.round], tried = R.tried[me];
          html = '<p class="gr">' + esc(t('round')) + ' ' + (st.round + 1) + '/' + GM.DUEL_ROUNDS + '</p><p class="gq">«' + esc(q.q) + '» ' + esc(t('translateQ')) + '</p><div class="gopts">' +
            q.o.map(function (o, i) { return '<button data-mv=\'{"a":"ans","k":' + st.round + ',"c":' + i + '}\'' + (!inGame || tried != null ? ' disabled' : '') + ' class="' + (tried === i ? (i === q.a ? 'ok' : 'no') : '') + '">' + esc(o) + '</button>'; }).join('') + '</div>' + sc;
        }
      }
    }
    else if (g.type === 'quiz') {
      if (!st.started) html = '<p class="gs">' + esc(GM.LANG_NAME[g.opts.lang || 'en']) + ' · ' + GM.QUIZ_N + ' ?</p>' + (g.created_by === me ? '<button class="btn pri sm" data-mv=\'{"a":"start"}\'>' + esc(t('start')) + '</button>' : '<p class="muted small">' + esc(t('host')) + ': ' + esc(pname(g.created_by)) + '</p>');
      else {
        var n = now(), slot = GM.QUIZ_Q + GM.QUIZ_GAP, qi = Math.floor((n - st.t0) / slot), into = (n - st.t0) - qi * slot;
        if (n < st.t0) { html = '<p class="gq big">' + esc(t('getReady')) + '</p>'; tick(gid); }
        else if (qi >= GM.QUIZ_N) html = leaderboard(st.score);
        else {
          var Q = st.qs[qi], open = into < GM.QUIZ_Q, mine2 = st.ans[qi] && st.ans[qi][me];
          html = '<p class="gr">' + (qi + 1) + '/' + GM.QUIZ_N + '<span class="tm"><i style="width:' + (open ? Math.max(0, 100 - into / GM.QUIZ_Q * 100) : 0) + '%"></i></span></p><p class="gq">«' + esc(Q.q) + '» ' + esc(t('translateQ')) + '</p><div class="gopts">' +
            Q.o.map(function (o, i) { var cls = !open ? (i === Q.a ? 'ok' : mine2 === i ? 'no' : '') : (mine2 === i ? 'sel' : ''); return '<button data-mv=\'{"a":"ans","q":' + qi + ',"c":' + i + '}\'' + (!open || mine2 != null ? ' disabled' : '') + ' class="' + cls + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
            '<p class="gp">' + Object.keys(st.ans[qi] || {}).length + ' ✋</p>';
          tick(gid);
        }
      }
    }
    else if (g.type === 'focus') {
      var n2 = now();
      if (!st.started) html = '<p class="gs">' + st.min + ' ' + esc(t('minutes')) + ' · ' + st.players.length + ' ' + esc(t('players')) + '</p><p class="gp">' + st.players.map(pname).map(esc).join(', ') + '</p>' + (inGame ? '' : joinBtn) + (g.created_by === me ? ' <button class="btn pri sm" data-mv=\'{"a":"start"}\'>' + esc(t('start')) + '</button>' : '') + '<p class="muted small">' + esc(t('focusStay')) + '</p>';
      else if (n2 < st.end) {
        var left = Math.max(0, st.end - n2), mm = Math.floor(left / 60000), ss = Math.floor(left / 1000) % 60, pct = 1 - left / (st.min * 60000);
        html = '<div class="ring" style="--p:' + (pct * 100).toFixed(1) + '"><b>' + mm + ':' + ('0' + ss).slice(-2) + '</b></div><div class="fpl">' + st.players.map(function (p) { return '<span class="' + (st.left[p] ? 'gone' : '') + '">' + (st.left[p] ? '🥀' : '🌱') + ' ' + esc(pname(p)) + '</span>'; }).join('') + '</div>';
        if (inGame) watchFocus(g, st); tick(gid);
      } else {
        html = '<p class="gs"><b>' + esc(t('focusDone')) + '</b></p><div class="fpl">' + st.players.map(function (p) { return '<span class="' + (st.left[p] ? 'gone' : '') + '">' + (st.left[p] ? '🥀 ' + esc(pname(p)) + ' ' + esc(t('leftEarly')) : '🌷 ' + esc(pname(p)) + ' ' + esc(t('stayed'))) + '</span>'; }).join('') + '</div>';
        if (inGame && !st.left[me]) toVaqt(g, st);
      }
    }
    else if (g.type === 'chain') {
      var n3 = now(), expired = st.lastT && n3 - st.lastT > st.turn;
      html = '<div class="chain">' + st.words.slice(-8).map(function (w) { return '<span>' + esc(w.w) + '<small>' + esc(pname(w.u)) + '</small></span>'; }).join('<i>→</i>') + '</div>';
      if (st.over || expired) html += '<p class="gs"><b>' + esc(t('chainOver')) + '</b>' + (st.winner ? ' · 🏆 ' + esc(pname(st.winner)) : '') + '</p>' + leaderboard(st.score, true) + again(g);
      else {
        html += (st.need ? '<p class="gs">' + (function () { var L = '<b class="lt">' + esc(st.need.toUpperCase()) + '</b>', s0 = esc(t('chainNeed')); return s0.indexOf('{L}') >= 0 ? s0.replace('{L}', L) : s0 + ' ' + L; })() + (st.lastT ? ' · ' + Math.ceil((st.turn - (n3 - st.lastT)) / 1000) + 's' : '') + '</p>' : '') +
          '<form class="cf" data-chain="1"><input maxlength="24" placeholder="' + esc(st.need ? st.need.toUpperCase() + '…' : t('chainSend')) + '" autocomplete="off"><button class="btn pri sm">' + ic('send') + '</button></form>';
        if (st.lastT) tick(gid);
      }
    }
    else if (g.type === 'roleplay') {
      var scn = st.scene, myRole = st.roles[me];
      html = '<p class="gq">' + scn.icon + ' ' + esc(tx(scn.t)) + '</p><div class="roles">' + scn.roles.map(function (r, i) {
        var who = Object.keys(st.roles).filter(function (p) { return st.roles[p] === i; })[0];
        return '<span class="' + (who === me ? 'me' : '') + '"><b>' + esc(tx(r.n)) + '</b><small>' + (who ? esc(pname(who)) : '<i>' + esc(t('freeRole')) + '</i>') + '</small>' + (st.ended && st.star === who && who ? '<em>⭐ ' + esc(t('star')) + '</em>' : '') + (st.started && !st.ended && who && who !== me && myRole != null && !st.votes[me] ? '<button class="btn sm" data-mv=\'{"a":"vote","p":"' + who + '"}\'>👍</button>' : '') + '</span>';
      }).join('') + '</div>';
      if (myRole != null) html += '<div class="secret"><small>' + esc(t('yourRole')) + ': <b>' + esc(tx(scn.roles[myRole].n)) + '</b></small><p>🤫 ' + esc(tx(scn.roles[myRole].g)) + '</p></div>';
      else if (Object.keys(st.roles).length < scn.roles.length && !st.ended) html += joinBtn;
      if (!st.started && g.created_by === me) html += ' <button class="btn pri sm" data-mv=\'{"a":"start"}\'>' + esc(t('start')) + '</button>';
      if (st.started && !st.ended) html += '<p class="muted small">' + esc(t('roleplayHint')) + '</p>' + (g.created_by === me ? '<button class="btn sm" data-mv=\'{"a":"end"}\'>' + esc(t('end')) + '</button>' : '');
    }
    var ae = document.activeElement, keep = ae && ae.tagName === 'INPUT' && el.contains(ae) ? { v: ae.value, s: ae.selectionStart } : null;
    el.innerHTML = head + '<div class="gb">' + html + '</div>';
    if (keep) { var ni = $('.cf input', el); if (ni) { ni.value = keep.v; ni.focus(); try { ni.setSelectionRange(keep.s, keep.s); } catch (e) {} } }
    $$('[data-mv]', el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); b.disabled = true; move(gid, JSON.parse(b.getAttribute('data-mv'))); }; });
    var again2 = $('[data-again]', el); if (again2) again2.onclick = function (e) { e.stopPropagation(); startGame(g.type, Object.assign({}, g.opts)); };
    var cf = $('[data-chain]', el);
    if (cf) cf.onsubmit = function (e) {
      e.preventDefault(); var w = $('input', cf).value.trim().toLowerCase(); if (!w) return;
      if (st.need && w[0] !== st.need) { toast(t('chainBad')); return; }
      if (st.words.some(function (x) { return x.w === w; })) { toast(t('chainBad')); return; }
      $('input', cf).value = ''; move(gid, { a: 'w', w: w });
    };
  }
  function again(g) { return '<button class="btn sm" data-again="1">↻ ' + esc(t('rematch')) + '</button>'; }
  function leaderboard(score, small) {
    var ks = Object.keys(score || {}).sort(function (a, b) { return score[b] - score[a]; });
    if (!ks.length) return '';
    return (small ? '' : '<p class="gs"><b>' + esc(t('leaderboard')) + '</b></p>') + '<ol class="lb2">' + ks.slice(0, 8).map(function (k, i) { return '<li><span>' + (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + ' ' + esc(pname(k)) + '</span><b>' + score[k] + '</b></li>'; }).join('') + '</ol>';
  }
  var ticks = {};
  function tick(gid) { if (ticks[gid]) return; ticks[gid] = setTimeout(function () { delete ticks[gid]; drawGame(gid); }, 250); }
  /* focus together: leaving the tab for more than 10 seconds counts as leaving */
  var focusWatch = {};
  function watchFocus(g, st) {
    if (focusWatch[g.id]) return;
    var hiddenAt = 0, sent = false;
    function vis() {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt && !sent && Date.now() - hiddenAt > 10000 && now() < st.end) { sent = true; move(g.id, { a: 'left' }); }
    }
    document.addEventListener('visibilitychange', vis);
    focusWatch[g.id] = setTimeout(function () { document.removeEventListener('visibilitychange', vis); }, st.end - now() + 2000);
  }
  function toVaqt(g, st) {
    var key = 'clivo.vaqt.' + g.id; if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    try {
      var v = ls('clive.vaqt.v1'); if (!v || !Array.isArray(v.sessions)) return;
      var start0 = st.t0 - S.offset;
      v.sessions.push({ id: 'clivo' + g.id.slice(0, 8), start: start0, end: start0 + st.min * 60000, planned: st.min * 60, actual: st.min * 60, mode: 'timer', species: 'lola', tag: v.tags && v.tags[0] ? v.tags[0].id : 't0', status: 'done', interruptions: 0, note: 'Clivo · ' + t('g_focus') });
      localStorage.setItem('clive.vaqt.v1', JSON.stringify(v));
      document.dispatchEvent(new CustomEvent('cid:changed'));
      toast(t('addedVaqt'));
    } catch (e) {}
  }

  /* ---------------- sheets ---------------- */
  function sheet(html, cls) {
    var sh = document.createElement('div'); sh.className = 'sheet ' + (cls || '');
    sh.innerHTML = '<div class="sin" role="dialog" aria-modal="true">' + html + '</div>';
    sh.addEventListener('click', function (e) { if (e.target === sh || e.target.closest('[data-x]')) close(sh); });
    document.body.appendChild(sh);
    requestAnimationFrame(function () { sh.classList.add('on'); });
    var f = $('input,textarea', sh); if (f && !touch) setTimeout(function () { f.focus(); }, 80);
    return sh;
  }
  function close(sh) { sh.classList.remove('on'); setTimeout(function () { sh.remove(); }, reduced ? 0 : 200); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var s = $$('.sheet').pop(); if (s) close(s); } if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); var q = $('#q'); if (q) { app.classList.remove('open'); q.focus(); } } });

  function rulesSheet() {
    var sh = sheet('<div class="rules">' + LOGO + '<h2>' + esc(t('rulesH')) + '</h2><ul>' + t('rules').map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul><button class="btn pri block" id="ok">' + esc(t('rulesOk')) + '</button></div>', 'rulesh');
    $('#ok', sh).onclick = function () { localStorage.setItem('clivo.rules', '1'); close(sh); notifAsk(); };
  }
  function notifAsk() {
    if (!('Notification' in window) || Notification.permission !== 'default' || localStorage.getItem('clivo.notif')) return;
    var sh = sheet('<p>' + ic('bell') + ' ' + esc(t('notifAsk')) + '</p><div class="row2"><button class="btn" data-x="1">' + esc(t('later')) + '</button><button class="btn pri" id="al">' + esc(t('allow')) + '</button></div>');
    $('#al', sh).onclick = function () { Notification.requestPermission().then(function (p) { localStorage.setItem('clivo.notif', p === 'granted' ? 'on' : 'off'); }); close(sh); };
  }
  async function newChatSheet() {
    var sh = sheet('<h3>' + esc(t('newChat')) + '</h3><div class="sbar">' + ic('search') + '<input id="nq" type="search" placeholder="' + esc(t('search')) + '" autocomplete="off"></div>' +
      '<button class="row grp" id="ng">' + '<span class="av chat" style="width:44px;height:44px;--h:#9B7BFF;font-size:20px"><b>👥</b></span><span class="rt"><b>' + esc(t('newGroup')) + '</b></span></button>' +
      '<div id="nres"></div><div id="noff"></div>', 'tall');
    var res = $('#nres', sh);
    async function find(q) {
      try {
        var ps = (await DB.people(q)).filter(function (p) { return !S.blocked[p.id]; }); ps.forEach(function (p) { S.people[p.id] = p; });
        res.innerHTML = '<p class="lh">' + esc(t('people')) + '</p>' + (ps.map(function (p) { return '<button class="row" data-p="' + p.id + '">' + avatar(p, 44, true) + '<span class="rt"><b>' + esc(p.name) + roleBadge(p) + '</b><span class="pv">' + esc(p.bio || (DB.online(p.id) ? t('online') : t('lastSeen'))) + '</span></span></button>'; }).join('') || '<p class="muted">' + esc(t('nobody')) + '</p>');
        $$('[data-p]', res).forEach(function (b) { b.onclick = function () { close(sh); profileSheet(b.getAttribute('data-p')); }; });
      } catch (e) {}
    }
    var qt = 0; $('#nq', sh).oninput = function () { var v = this.value.trim(); clearTimeout(qt); qt = setTimeout(function () { find(v); }, 220); };
    $('#ng', sh).onclick = function () { close(sh); groupSheet(); };
    find('');
  }
  function pickPeople(sh, chosen, onlyNew) {
    var box = $('#pp', sh);
    async function find(q) {
      var ps = (await DB.people(q)).filter(function (p) { return !S.blocked[p.id] && !(onlyNew && onlyNew[p.id]); });
      ps.forEach(function (p) { S.people[p.id] = p; });
      box.innerHTML = ps.map(function (p) { return '<label class="row"><input type="checkbox" value="' + p.id + '"' + (chosen[p.id] ? ' checked' : '') + '>' + avatar(p, 40) + '<span class="rt"><b>' + esc(p.name) + '</b></span></label>'; }).join('') || '<p class="muted">' + esc(t('nobody')) + '</p>';
      $$('input', box).forEach(function (i) { i.onchange = function () { if (i.checked) chosen[i.value] = 1; else delete chosen[i.value]; }; });
    }
    var qt = 0; $('#ppq', sh).oninput = function () { var v = this.value.trim(); clearTimeout(qt); qt = setTimeout(function () { find(v); }, 220); };
    find('');
  }
  function groupSheet() {
    var EM = ['💬', '📚', '🎮', '🌷', '⚽', '🎵', '🧪', '🚀', '☕', '🎨'], CO = ['#5B7CFF', '#22CFC6', '#3DDC97', '#F5C04A', '#FF9B3D', '#FF5C7A', '#9B7BFF'], chosen = {}, e0 = EM[0], c0 = CO[0];
    var sh = sheet('<h3>' + esc(t('newGroup')) + '</h3><input id="gn" maxlength="60" placeholder="' + esc(t('groupName')) + '">' +
      '<div class="emo">' + EM.map(function (e, i) { return '<button data-e="' + e + '" class="' + (i ? '' : 'on') + '">' + e + '</button>'; }).join('') + '</div>' +
      '<div class="cols">' + CO.map(function (c, i) { return '<button data-c="' + c + '" style="--c:' + c + '" class="' + (i ? '' : 'on') + '"></button>'; }).join('') + '</div>' +
      '<p class="lh">' + esc(t('pickPeople')) + '</p><div class="sbar">' + ic('search') + '<input id="ppq" type="search" placeholder="' + esc(t('search')) + '"></div><div id="pp" class="pp"></div>' +
      '<button class="btn pri block" id="gc">' + esc(t('create')) + '</button>', 'tall');
    $$('[data-e]', sh).forEach(function (b) { b.onclick = function () { e0 = b.getAttribute('data-e'); $$('[data-e]', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $$('[data-c]', sh).forEach(function (b) { b.onclick = function () { c0 = b.getAttribute('data-c'); $$('[data-c]', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    pickPeople(sh, chosen);
    $('#gc', sh).onclick = async function () {
      var n = $('#gn', sh).value.trim(); if (!n) { $('#gn', sh).focus(); return; }
      try { var id = await DB.createGroup(n, e0, c0, Object.keys(chosen)); close(sh); await loadChats(); location.hash = 'c/' + id; } catch (e) { toast(errText(e)); }
    };
  }
  async function profileSheet(uid) {
    if (!uid) return;
    var p; try { p = await DB.profile(uid); } catch (e) { return toast(errText(e)); }
    S.people[uid] = p;
    var me = uid === DB.me.id, owner = DB.me.role === 'owner';
    if (me) return meSheet();
    var sh = sheet('<div class="prof">' + avatar(p, 96, true) + '<h2>' + esc(p.name) + roleBadge(p) + '</h2>' + (p.role === 'owner' ? '<span class="chip on">' + esc(t('ownerBadge')) + '</span>' : '') +
      '<p class="muted">' + esc(DB.online(uid) ? t('online') : t('lastSeen')) + '</p>' + (p.bio ? '<p class="bio">' + esc(p.bio) + '</p>' : '') +
      '<div class="pacts"><button class="btn pri" id="pm">' + ic('send') + esc(t('message')) + '</button>' +
      (S.blocked[uid] ? '<button class="btn" id="pu">' + esc(t('unblock')) + '</button>' : '<button class="btn" id="pb">' + ic('ban') + esc(t('block')) + '</button>') +
      '<button class="btn" id="pr">' + ic('flag') + esc(t('report')) + '</button>' +
      (owner ? '<button class="btn warn" id="pban">' + esc(p.banned ? t('unban') : t('ban')) + '</button>' : '') + '</div></div>');
    $('#pm', sh).onclick = async function () { try { var id = await DB.openDM(uid); close(sh); await loadChats(); location.hash = 'c/' + id; } catch (e) { toast(errText(e)); } };
    var pb = $('#pb', sh); if (pb) pb.onclick = function () { close(sh); blockUser(uid); };
    var pu = $('#pu', sh); if (pu) pu.onclick = async function () { try { await DB.unblock(uid); delete S.blocked[uid]; toast(t('unblocked')); close(sh); renderList(); if (S.cur) renderMsgs(); } catch (e) { toast(errText(e)); } };
    $('#pr', sh).onclick = function () { close(sh); reportSheet({ id: null, user_id: uid, body: '' }); };
    var pban = $('#pban', sh); if (pban) pban.onclick = async function () { try { await DB.ban(uid, !p.banned); toast(p.banned ? t('unban') : t('ban')); close(sh); } catch (e) { toast(errText(e)); } };
  }
  function meSheet() {
    var me = DB.me, av = me.avatar, AV = [];
    ['g', 'b', 'n'].forEach(function (k) { for (var i = 1; i <= 16; i++) AV.push(k + ('0' + i).slice(-2)); });
    var notif = 'Notification' in window && Notification.permission === 'granted' && localStorage.getItem('clivo.notif') !== 'off';
    var sh = sheet('<div class="prof">' + avatar(me, 84) + '<h2>' + esc(me.name) + roleBadge(me) + '</h2></div>' +
      '<p class="lh">' + esc(t('avatar')) + '</p><div class="avs">' + '<button data-av="" class="' + (!av ? 'on' : '') + '"><span class="av" style="width:44px;height:44px;--h:' + hue(me.id) + ';font-size:19px"><b>' + esc(initials(me.name)) + '</b></span></button>' + AV.map(function (a) { return '<button data-av="' + a + '" class="' + (av === a ? 'on' : '') + '"><img src="../assets/img/avatars/' + a + '.webp?v=2" alt="" loading="lazy"></button>'; }).join('') + '</div>' +
      '<p class="lh">' + esc(t('bio')) + '</p><input id="mb" maxlength="160" placeholder="' + esc(t('bioP')) + '" value="' + esc(me.bio || '') + '">' +
      '<p class="lh">' + esc(t('dmPolicy')) + '</p><div class="seg" id="dmp"><button data-v="everyone" class="' + (me.dm_policy !== 'nobody' ? 'on' : '') + '">' + esc(t('dmEveryone')) + '</button><button data-v="nobody" class="' + (me.dm_policy === 'nobody' ? 'on' : '') + '">' + esc(t('dmNobody')) + '</button></div>' +
      '<p class="lh">' + esc(t('notifications')) + '</p><div class="seg" id="nt"><button data-v="on" class="' + (notif ? 'on' : '') + '">' + esc(t('notifOn')) + '</button><button data-v="off" class="' + (notif ? '' : 'on') + '">' + esc(t('notifOff')) + '</button></div>' +
      '<p class="lh">' + esc(t('language')) + '</p><div class="seg" id="lg">' + [['uz', 'O‘zbekcha'], ['en', 'English'], ['ru', 'Русский']].map(function (l) { return '<button data-v="' + l[0] + '" class="' + (lang() === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; }).join('') + '</div>' +
      '<div id="blk"></div>' +
      (me.role === 'owner' ? '<button class="btn block" id="rep">' + ic('shield') + esc(t('reports')) + '</button>' : '') +
      '<div class="row2"><a class="btn" href="../me.html">c-ID</a><button class="btn" id="so">' + ic('exit') + esc(t('signOut')) + '</button></div>', 'tall');
    $$('[data-av]', sh).forEach(function (b) { b.onclick = async function () { var a = b.getAttribute('data-av') || null; try { await DB.updateMe({ avatar: a }); $$('[data-av]', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); $('#b-me').innerHTML = avatar(DB.me, 36); } catch (e) { toast(errText(e)); } }; });
    $('#mb', sh).onchange = async function () { try { await DB.updateMe({ bio: this.value.trim() }); toast('✓'); } catch (e) { toast(errText(e)); } };
    $$('#dmp button', sh).forEach(function (b) { b.onclick = async function () { try { await DB.updateMe({ dm_policy: b.getAttribute('data-v') }); $$('#dmp button', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); } catch (e) { toast(errText(e)); } }; });
    $$('#nt button', sh).forEach(function (b) { b.onclick = function () { var on = b.getAttribute('data-v') === 'on'; if (on && 'Notification' in window && Notification.permission !== 'granted') Notification.requestPermission().then(function (p) { localStorage.setItem('clivo.notif', p === 'granted' ? 'on' : 'off'); }); else localStorage.setItem('clivo.notif', on ? 'on' : 'off'); $$('#nt button', sh).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $$('#lg button', sh).forEach(function (b) { b.onclick = function () { localStorage.setItem('clivo.lang', b.getAttribute('data-v')); location.reload(); }; });
    $('#so', sh).onclick = async function () { await DB.signOut(); location.href = '../'; };
    var rep = $('#rep', sh); if (rep) rep.onclick = function () { close(sh); reportsSheet(); };
    var ids = Object.keys(S.blocked);
    if (ids.length) Promise.all(ids.map(function (i) { return DB.profile(i).catch(function () { return null; }); })).then(function (ps) {
      $('#blk', sh).innerHTML = '<p class="lh">' + esc(t('blockedPeople')) + '</p>' + ps.filter(Boolean).map(function (p) { return '<div class="row">' + avatar(p, 36) + '<span class="rt"><b>' + esc(p.name) + '</b></span><button class="btn sm" data-ub="' + p.id + '">' + esc(t('unblock')) + '</button></div>'; }).join('');
      $$('[data-ub]', sh).forEach(function (b) { b.onclick = async function () { var u = b.getAttribute('data-ub'); try { await DB.unblock(u); delete S.blocked[u]; b.closest('.row').remove(); renderList(); } catch (e) {} }; });
    });
  }
  async function reportsSheet() {
    var sh = sheet('<h3>' + ic('shield') + ' ' + esc(t('reports')) + '</h3><div id="rl"><p class="muted">' + esc(t('loading')) + '</p></div>', 'tall');
    try {
      var rs = await DB.reports();
      $('#rl', sh).innerHTML = rs.length ? rs.map(function (r) {
        return '<div class="rep" data-r="' + r.id + '"><p><b>' + esc(r.reported_p ? r.reported_p.name : '?') + '</b> · <small>' + esc(new Date(r.created_at).toLocaleString()) + '</small></p><p class="muted">' + esc(r.reason) + '</p>' + (r.snapshot ? '<blockquote>' + esc(r.snapshot) + '</blockquote>' : '') + '<p class="small muted">— ' + esc(r.reporter_p ? r.reporter_p.name : '') + '</p>' +
          '<div class="row2">' + (r.message_id ? '<button class="btn sm warn" data-dm="' + r.message_id + '">' + ic('trash') + esc(t('del')) + '</button>' : '') + (r.reported_p ? '<button class="btn sm warn" data-ban="' + r.reported_p.id + '" data-yes="' + (r.reported_p.banned ? '0' : '1') + '">' + esc(r.reported_p.banned ? t('unban') : t('ban')) + '</button>' : '') + '<button class="btn sm" data-ok="' + r.id + '">' + ic('check') + esc(t('resolve')) + '</button></div></div>';
      }).join('') : '<p class="muted">' + esc(t('noReports')) + '</p>';
      $$('[data-dm]', sh).forEach(function (b) { b.onclick = async function () { try { await DB.remove(b.getAttribute('data-dm')); b.disabled = true; } catch (e) { toast(errText(e)); } }; });
      $$('[data-ban]', sh).forEach(function (b) { b.onclick = async function () { try { await DB.ban(b.getAttribute('data-ban'), b.getAttribute('data-yes') === '1'); b.disabled = true; } catch (e) { toast(errText(e)); } }; });
      $$('[data-ok]', sh).forEach(function (b) { b.onclick = async function () { try { await DB.resolveReport(b.getAttribute('data-ok')); b.closest('.rep').remove(); } catch (e) { toast(errText(e)); } }; });
    } catch (e) { $('#rl', sh).innerHTML = '<p class="muted">' + esc(errText(e)) + '</p>'; }
  }
  async function infoSheet(c) {
    var sh = sheet('<div class="prof">' + chatAvatar(c, 84) + '<h2>' + esc(chatTitle(c)) + '</h2>' + (c.about ? '<p class="bio">' + esc(c.about) + '</p>' : '') + '<p class="muted">' + (c.members || 0) + ' ' + esc(t('members')) + '</p></div>' +
      '<div class="pacts"><button class="btn" id="im">' + ic(c.muted ? 'bell' : 'mute') + esc(c.muted ? t('unmute') : t('mute')) + '</button>' +
      (c.kind === 'group' && !c.official ? '<button class="btn" id="ia">' + ic('users') + esc(t('addPeople')) + '</button>' : '') +
      (c.kind === 'dm' && c.other ? '<button class="btn" id="ip">' + ic('user') + esc(t('profile')) + '</button>' : '') +
      '<button class="btn warn" id="il">' + ic('exit') + esc(t('leave')) + '</button></div><div id="mem"></div>', 'tall');
    $('#im', sh).onclick = async function () { try { await DB.setMuted(c.id, !c.muted); c.muted = !c.muted; close(sh); renderList(); badge(); } catch (e) { toast(errText(e)); } };
    $('#il', sh).onclick = async function () { if (!confirm(t('leaveQ'))) return; try { await DB.leave(c.id); close(sh); delete S.msgs[c.id]; location.hash = ''; await loadChats(); } catch (e) { toast(errText(e)); } };
    var ip = $('#ip', sh); if (ip) ip.onclick = function () { close(sh); profileSheet(c.other.id); };
    var ia = $('#ia', sh); if (ia) ia.onclick = function () { close(sh); addPeopleSheet(c); };
    if (c.kind === 'dm') return;
    try {
      var ms = await DB.members(c.id);
      ms.sort(function (a, b) { return (DB.online(b.user_id) ? 1 : 0) - (DB.online(a.user_id) ? 1 : 0); });
      ms.forEach(function (m) { if (m.profile) S.people[m.user_id] = m.profile; });
      $('#mem', sh).innerHTML = '<p class="lh">' + ms.length + ' ' + esc(t('members')) + '</p>' + ms.slice(0, 200).map(function (m) { var p = m.profile || {}; return '<button class="row" data-p="' + m.user_id + '">' + avatar(p, 40, true) + '<span class="rt"><b>' + esc(p.name || '…') + roleBadge(p) + '</b><span class="pv">' + esc(m.role === 'admin' ? t('admin') : DB.online(m.user_id) ? t('online') : t('lastSeen')) + '</span></span></button>'; }).join('');
      $$('#mem [data-p]', sh).forEach(function (b) { b.onclick = function () { close(sh); profileSheet(b.getAttribute('data-p')); }; });
    } catch (e) {}
  }
  async function addPeopleSheet(c) {
    var have = {}, chosen = {};
    try { (await DB.members(c.id)).forEach(function (m) { have[m.user_id] = 1; }); } catch (e) {}
    var sh = sheet('<h3>' + esc(t('addPeople')) + '</h3><div class="sbar">' + ic('search') + '<input id="ppq" type="search" placeholder="' + esc(t('search')) + '"></div><div id="pp" class="pp"></div><button class="btn pri block" id="ad">' + esc(t('done')) + '</button>', 'tall');
    pickPeople(sh, chosen, have);
    $('#ad', sh).onclick = async function () { try { await DB.addPeople(c.id, Object.keys(chosen)); close(sh); loadChats(); } catch (e) { toast(errText(e)); } };
  }

  /* ---------------- live events ---------------- */
  function wire() {
    DB.on('message', function (m, type) {
      if (m.user_id && S.blocked[m.user_id]) return;
      if (m.author) S.people[m.author.id] = Object.assign(S.people[m.author.id] || {}, m.author);
      var c = S.byId[m.chat_id];
      if (!c) { loadChats(); return; }
      var list = S.msgs[m.chat_id];
      if (list) {
        var i = -1; list.forEach(function (x, k) { if (x.id === m.id) i = k; });
        if (i >= 0) { Object.assign(list[i], m); if (S.cur === m.chat_id) redraw(m.id); }
        else {
          var tmp = list.filter(function (x) { return x._tmp && x.user_id === m.user_id && x.body === m.body && x.kind === m.kind; })[0];
          if (tmp) list[list.indexOf(tmp)] = m; else list.push(m);
          if (m.kind === 'game' && m.data && m.data.game_id && !S.games[m.data.game_id]) DB.game(m.data.game_id).then(function (g) { S.games[g.id] = g; drawGame(g.id); }).catch(function () {});
          if (S.cur === m.chat_id) {
            var ml = $('#msgs'), near = ml && ml.scrollHeight - ml.scrollTop - ml.clientHeight < 160;
            renderMsgs();
            if (near || m.user_id === DB.me.id) { scrollEnd(true); markRead(); }
            else { var jn = $('#jn'); jn.textContent = (+jn.textContent || 0) + 1; $('#jump').hidden = false; }
          }
        }
      }
      if (type === 'INSERT' || type === 'POLL') {
        if (!c.last || new Date(m.created_at) >= new Date(c.last.at)) bump(m.chat_id, m);
        if (m.user_id !== DB.me.id && !(S.cur === m.chat_id && !document.hidden)) {
          c.unread = (c.unread || 0) + 1; renderList(); badge();
          notify(c, m);
        }
        var tp = S.typing[m.chat_id]; if (tp && tp[m.user_id]) { delete tp[m.user_id]; if (S.cur === m.chat_id) sub(); }
      }
    });
    DB.on('reaction', function (r, type) {
      if (!r || !r.message_id || r.user_id === DB.me.id) return;
      if (type === 'DELETE') dropReact(r); else addReact(r);
      if (S.cur && findMsg(r.message_id)) redraw(r.message_id);
    });
    DB.on('game', function (g) {
      S.games[g.id] = g;
      var last = g.moves[g.moves.length - 1]; if (last && last.u !== DB.me.id && last.t) S.offset = S.offset || (last.t - Date.now());
      drawGame(g.id);
    });
    DB.on('member', function () { loadChats(); });
    DB.on('typing', function (chatId, p) {
      var tp = S.typing[chatId] = S.typing[chatId] || {}; tp[p.u] = { n: p.n, until: Date.now() + 4000 };
      if (S.cur === chatId) sub(); renderList();
      setTimeout(function () { if (S.cur === chatId) sub(); renderList(); }, 4100);
    });
    DB.on('presence', function () { if (S.cur) sub(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && S.cur) markRead(); });
  }
  function notify(c, m) {
    if (c.muted || localStorage.getItem('clivo.notif') !== 'on' || !('Notification' in window) || Notification.permission !== 'granted') return;
    if (!document.hidden && S.cur === c.id) return;
    var who = (m.author && m.author.name) || '';
    var body = m.kind === 'text' ? m.body : m.kind === 'image' ? '📷 ' + t('photo') : m.kind === 'game' ? '🎲 ' + t('g_' + (m.data && m.data.type)) : t('newMessage');
    try { var n = new Notification(c.kind === 'dm' ? who : chatTitle(c), { body: (c.kind === 'dm' ? '' : who + ': ') + body, tag: c.id, icon: 'icon-192.png' }); n.onclick = function () { window.focus(); location.hash = 'c/' + c.id; n.close(); }; } catch (e) {}
  }

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  start();
})();
