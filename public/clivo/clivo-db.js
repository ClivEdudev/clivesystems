/* Clivo data layer: everything the app asks of the server goes through here (Supabase: database, live updates,
   photos). Signing in: the c-ID sign-in is exchanged for a Clivo session at /api/clivo/session. */
(function () {
  'use strict';
  var sb = null, me = null, cfg = null, listeners = {}, live = null, typingChs = {}, presenceCh = null, online = {}, rtOk = false, pollT = 0, watched = null, lastSeenAt = {};
  var CID_KEY = 'clive.cid';
  function emit(ev, a, b) { (listeners[ev] || []).forEach(function (f) { try { f(a, b); } catch (e) { console.error(e); } }); }
  function cidToken() { try { var a = JSON.parse(localStorage.getItem(CID_KEY) || 'null'); return a && /^[a-f0-9]{48}$/.test(a.token || '') ? a.token : null; } catch (e) { return null; } }
  function err(code, msg) { var e = new Error(msg || code); e.code = code; return e; }
  function chk(r) { if (r.error) { var e = err(r.error.code || 'db', r.error.message); e.status = r.status; throw e; } return r.data; }
  var AUTHOR = 'author:profiles!messages_user_id_fkey(id,name,avatar,role,status)';

  var DB = {
    get me() { return me; },
    online: function (id) { return !!online[id]; },
    on: function (ev, f) { (listeners[ev] = listeners[ev] || []).push(f); },

    /* what the last visit left on this device: shown at once while the server answers */
    cached: function () {
      try { var tk = cidToken(), m = JSON.parse(localStorage.getItem('clivo.me') || 'null'); if (!m || !tk || localStorage.getItem('clivo.cid') !== tk.slice(0, 12)) return null; var c = JSON.parse(localStorage.getItem('clivo.chats.' + m.id) || 'null'); return c ? { me: m, chats: c } : null; } catch (e) { return null; }
    },
    prime: function (m) { if (!me) me = m; },
    keepChats: function (list) { try { if (me) localStorage.setItem('clivo.chats.' + me.id, JSON.stringify(list)); } catch (e) {} },
    start: async function () {
      var tok = cidToken();
      if (!tok) throw err('nocid');
      /* the public config rarely changes: use the saved copy and refresh it quietly */
      var saved = null; try { saved = JSON.parse(localStorage.getItem('clivo.cfg') || 'null'); } catch (e) {}
      var fresh = fetch('/api/clivo/config', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (c) {
        if (c && c.ready) {
          if (saved && saved.url && saved.url !== c.url) {
            // the backend moved: drop the old session and caches, then start clean
            try { Object.keys(localStorage).forEach(function (k) { if (/^clivo\.(auth|cid|me|chats\.|mc\.|mcl|jo\.)/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
            localStorage.setItem('clivo.cfg', JSON.stringify(c)); location.reload(); return c;
          }
          localStorage.setItem('clivo.cfg', JSON.stringify(c));
        }
        return c; }).catch(function () { return null; });
      cfg = saved && saved.ready ? saved : await fresh;
      if (!cfg || !cfg.ready) throw err('notready');
      sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'clivo.auth' }, realtime: { params: { eventsPerSecond: 20 } } });
      var s = (await sb.auth.getSession()).data.session, bound = localStorage.getItem('clivo.cid');
      if (!s || bound !== tok.slice(0, 12)) {
        if (s) await sb.auth.signOut();
        Object.keys(localStorage).forEach(function (k) { if (/^clivo\.(me|chats\.|mc\.|mcl)/.test(k)) localStorage.removeItem(k); });
        var r = await fetch('/api/clivo/session', { method: 'POST', headers: { authorization: 'Bearer ' + tok } });
        var j = await r.json().catch(function () { return {}; });
        if (r.status === 401) throw err('nocid');
        if (!r.ok) throw err('session', j.error);
        chk(await sb.auth.signInWithPassword({ email: j.email, password: j.password }));
        localStorage.setItem('clivo.cid', tok.slice(0, 12));
        s = (await sb.auth.getSession()).data.session;
      }
      var cm = null; try { cm = JSON.parse(localStorage.getItem('clivo.me') || 'null'); } catch (e) {}
      var prof = sb.from('profiles').select('*').eq('id', s.user.id).single().then(chk).then(function (p) { me = Object.assign(me || {}, p); localStorage.setItem('clivo.me', JSON.stringify(p)); emit('me', me); return p; });
      /* the official chats only need joining once a day */
      var day = new Date().toISOString().slice(0, 10), jk = 'clivo.jo.' + s.user.id;
      var join = localStorage.getItem(jk) === day ? Promise.resolve() : sb.rpc('join_officials').then(chk).then(function () { localStorage.setItem(jk, day); });
      if (cm && cm.id === s.user.id) { me = cm; prof.catch(function () {}); await join; }
      else { me = await prof; await join; }
      sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', me.id).then(function () {});
      this.live();
      return me;
    },
    signOut: async function () { try { await sb.auth.signOut(); } catch (e) {} Object.keys(localStorage).forEach(function (k) { if (/^clivo\.(cid|me|chats\.|mc\.|mcl|jo\.)/.test(k)) localStorage.removeItem(k); }); },

    /* ---------- reading ---------- */
    myChats: async function () { return chk(await sb.rpc('my_chats')); },
    messages: async function (chatId, before, since) {
      var q = sb.from('messages').select('*,' + AUTHOR).eq('chat_id', chatId).order('created_at', { ascending: false }).limit(40);
      if (before) q = q.lt('created_at', before);
      if (since) q = q.gt('created_at', since);
      return chk(await q);
    },
    search: async function (text, chatId) {
      var q = sb.from('messages').select('id,chat_id,user_id,kind,body,created_at,' + AUTHOR).ilike('body', '%' + text.replace(/[%_]/g, '') + '%').is('deleted_at', null).order('created_at', { ascending: false }).limit(50);
      if (chatId) q = q.eq('chat_id', chatId);
      return chk(await q);
    },
    media: async function (chatId, kinds) { return chk(await sb.from('messages').select('id,chat_id,user_id,kind,body,data,created_at').eq('chat_id', chatId).in('kind', kinds).is('deleted_at', null).order('created_at', { ascending: false }).limit(90)); },
    message: async function (id) { return chk(await sb.from('messages').select('*,' + AUTHOR).eq('id', id).maybeSingle()); },
    reactions: async function (ids) { if (!ids.length) return []; return chk(await sb.from('reactions').select('message_id,user_id,emoji').in('message_id', ids)); },
    members: async function (chatId) { return chk(await sb.from('members').select('user_id,role,profile:profiles(id,name,avatar,role,bio,last_seen,show_seen,status)').eq('chat_id', chatId)); },
    people: async function (q) {
      var r = sb.from('profiles').select('id,name,avatar,role,bio,last_seen,show_seen,dm_policy,status').neq('id', me.id).eq('banned', false).order('last_seen', { ascending: false, nullsFirst: false }).limit(30);
      if (q) r = r.ilike('name', '%' + q.replace(/[%_]/g, '') + '%');
      return chk(await r);
    },
    profile: async function (id) { return chk(await sb.from('profiles').select('id,name,avatar,role,bio,last_seen,show_seen,dm_policy,banned,created_at,status').eq('id', id).single()); },
    blocks: async function () { return chk(await sb.from('blocks').select('blocked')).map(function (b) { return b.blocked; }); },
    game: async function (id) { return chk(await sb.from('games').select('*').eq('id', id).single()); },
    rt: function (topic) { return sb.channel(topic, { config: { broadcast: { self: false, ack: false } } }); },
    unrt: function (ch) { if (ch) { try { if (sb.removeChannel) sb.removeChannel(ch); else if (ch.unsubscribe) ch.unsubscribe(); } catch (e) {} } },
    games: async function (type) { return chk(await sb.from('games').select('*').eq('type', type).order('created_at', { ascending: false }).limit(40)); },
    reports: async function () { return chk(await sb.from('reports').select('*,reporter_p:profiles!reports_reporter_fkey(name),reported_p:profiles!reports_reported_fkey(id,name,banned)').eq('resolved', false).order('created_at', { ascending: false })); },

    /* ---------- writing ---------- */
    send: async function (chatId, kind, body, data, replyTo) {
      return chk(await sb.from('messages').insert({ chat_id: chatId, user_id: me.id, kind: kind || 'text', body: body || '', data: data || {}, reply_to: replyTo || null }).select('*,' + AUTHOR).single());
    },
    edit: async function (id, body) { chk(await sb.from('messages').update({ body: body }).eq('id', id)); },
    remove: async function (id) { chk(await sb.from('messages').update({ deleted_at: new Date().toISOString() }).eq('id', id)); },
    react: async function (msgId, chatId, emoji) { chk(await sb.from('reactions').insert({ message_id: msgId, chat_id: chatId, user_id: me.id, emoji: emoji })); },
    unreact: async function (msgId, emoji) { chk(await sb.from('reactions').delete().eq('message_id', msgId).eq('user_id', me.id).eq('emoji', emoji)); },
    setMember: async function (chatId, f) { chk(await sb.from('members').update(f).eq('chat_id', chatId).eq('user_id', me.id)); },
    openSaved: async function () { return chk(await sb.rpc('open_saved')); },
    pin: async function (chatId, msgId) { chk(await sb.rpc('pin_message', { c: chatId, m: msgId || null })); },
    markRead: async function (chatId) { await sb.from('members').update({ last_read_at: new Date().toISOString() }).eq('chat_id', chatId).eq('user_id', me.id); },
    setMuted: async function (chatId, m) { chk(await sb.from('members').update({ muted: m }).eq('chat_id', chatId).eq('user_id', me.id)); },
    openDM: async function (uid) { return chk(await sb.rpc('open_dm', { other: uid })); },
    createGroup: async function (t, e, c, ids) { return chk(await sb.rpc('create_group', { t: t, e: e, col: c, people: ids })); },
    addPeople: async function (chatId, ids) { chk(await sb.rpc('add_to_group', { c: chatId, people: ids })); },
    leave: async function (chatId) { chk(await sb.from('members').delete().eq('chat_id', chatId).eq('user_id', me.id)); },
    kick: async function (chatId, uid) { chk(await sb.from('members').delete().eq('chat_id', chatId).eq('user_id', uid)); },
    renameChat: async function (chatId, f) { chk(await sb.from('chats').update(f).eq('id', chatId)); },
    updateMe: async function (f) {
      chk(await sb.from('profiles').update(f).eq('id', me.id)); Object.assign(me, f); try { localStorage.setItem('clivo.me', JSON.stringify(me)); } catch (e) {}
      if ('show_seen' in f && presenceCh) { if (f.show_seen) presenceCh.track({ at: Date.now() }); else presenceCh.untrack(); }
    },
    block: async function (uid) { chk(await sb.from('blocks').insert({ blocker: me.id, blocked: uid })); },
    unblock: async function (uid) { chk(await sb.from('blocks').delete().eq('blocker', me.id).eq('blocked', uid)); },
    report: async function (msg, reason) { chk(await sb.from('reports').insert({ reporter: me.id, message_id: msg ? msg.id : null, reported: msg ? msg.user_id : null, reason: reason || '', snapshot: msg ? (msg.body || '').slice(0, 500) : null })); },
    resolveReport: async function (id) { chk(await sb.from('reports').update({ resolved: true }).eq('id', id)); },
    ban: async function (uid, yes) { chk(await sb.rpc('owner_ban', { p: uid, yes: yes })); },
    /* ---------- questions and answers ---------- */
    answers: async function (chatId) { return chk(await sb.from('answers').select('question,answer,helper,marked_by,created_at').eq('chat_id', chatId).limit(500)); },
    questions: async function (chatId) { return chk(await sb.from('messages').select('id,chat_id,user_id,kind,body,created_at,reply_to,' + AUTHOR).eq('chat_id', chatId).eq('kind', 'text').is('deleted_at', null).like('body', '%?').order('created_at', { ascending: false }).limit(80)); },
    replies: async function (ids) { if (!ids.length) return []; return chk(await sb.from('messages').select('reply_to').in('reply_to', ids).is('deleted_at', null).limit(1000)); },
    markAnswer: async function (q, a) { chk(await sb.rpc('mark_answer', { q: q, a: a })); },
    unmarkAnswer: async function (q) { chk(await sb.rpc('unmark_answer', { q: q })); },
    helped: async function (uid) { return chk(await sb.rpc('helped', { p: uid })); },
    statusOf: async function (ids) { if (!ids.length) return []; return chk(await sb.from('profiles').select('id,status').in('id', ids)); },
    gameNew: async function (chatId, type, opts) { return chk(await sb.rpc('game_new', { c: chatId, t: type, o: opts || {} })); },
    gameMove: async function (id, move) { return chk(await sb.rpc('game_move', { g: id, m: move })); },
    upload: async function (chatId, blob, ext, type) {
      var path = chatId + '/' + crypto.randomUUID() + '.' + (ext || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
      chk(await sb.storage.from('clivo').upload(path, blob, { contentType: type || blob.type || 'application/octet-stream', upsert: false }));
      return path;
    },
    /* profile photos live in the public "avatars" bucket, in a folder named after the person */
    setPhoto: async function (blob) {
      var old = me.avatar && /^ph:/.test(me.avatar) ? me.avatar.slice(3) : null;
      var path = me.id + '/' + Date.now().toString(36) + '.webp';
      chk(await sb.storage.from('avatars').upload(path, blob, { contentType: 'image/webp', upsert: false }));
      await this.updateMe({ avatar: 'ph:' + path });
      if (old) sb.storage.from('avatars').remove([old]).catch(function () {});
      return path;
    },
    dropPhoto: async function () { var old = me.avatar && /^ph:/.test(me.avatar) ? me.avatar.slice(3) : null; await this.updateMe({ avatar: null }); if (old) sb.storage.from('avatars').remove([old]).catch(function () {}); },
    photoUrl: function (path) {
      if (sb) return sb.storage.from('avatars').getPublicUrl(path).data.publicUrl;
      var c = cfg; if (!c) { try { c = JSON.parse(localStorage.getItem('clivo.cfg') || 'null'); } catch (e) {} }
      return c && c.url ? c.url.replace(/\/$/, '') + '/storage/v1/object/public/avatars/' + path.split('/').map(encodeURIComponent).join('/') : '';
    },
    mediaUrl: async function (path, download) { var r = await sb.storage.from('clivo').createSignedUrl(path, 3600, download ? { download: download } : undefined); return r.data ? r.data.signedUrl : null; },

    /* ---------- live ---------- */
    live: function () {
      if (live) return;
      live = sb.channel('clivo-db')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, function (p) { onMsg(p.new, p.eventType); })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'reactions' }, function (p) { emit('reaction', p.eventType === 'DELETE' ? p.old : p.new, p.eventType); })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'answers' }, function (p) { emit('answer', p.eventType === 'DELETE' ? p.old : p.new, p.eventType); })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'games' }, function (p) { if (p.new && p.new.id) emit('game', p.new); })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, function (p) { emit('member', p.eventType === 'DELETE' ? p.old : p.new, p.eventType); })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chats' }, function (p) { if (p.new && p.new.id) emit('chat', p.new); })
        .subscribe(function (status) { rtOk = status === 'SUBSCRIBED'; emit('status', rtOk); });
      presenceCh = sb.channel('clivo-online', { config: { presence: { key: me.id } } })
        .on('presence', { event: 'sync' }, function () { online = {}; Object.keys(presenceCh.presenceState()).forEach(function (k) { online[k] = 1; }); emit('presence', online); })
        .subscribe(function (s) { if (s === 'SUBSCRIBED' && me.show_seen !== false) presenceCh.track({ at: Date.now() }); });
      setInterval(beat, 120000);
      document.addEventListener('visibilitychange', function () { if (document.hidden) beat(); });
      clearInterval(pollT);
      pollT = setInterval(function () { if (!rtOk && watched && !document.hidden) poll(watched); }, 4000);
    },
    watch: function (chatId) {
      watched = chatId;
      if (chatId && !typingChs[chatId]) {
        typingChs[chatId] = sb.channel('clivo-chat-' + chatId).on('broadcast', { event: 'typing' }, function (p) { if (p.payload && p.payload.u !== me.id) emit('typing', chatId, p.payload); }).subscribe();
      }
    },
    typing: function (chatId, name) { var ch = typingChs[chatId]; if (ch) ch.send({ type: 'broadcast', event: 'typing', payload: { u: me.id, n: name } }); }
  };
  function beat() { if (me && me.show_seen !== false) sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', me.id).then(function () {}); }
  async function onMsg(row, type) {
    if (!row || !row.id) return;
    var full = row;
    if (!row.author) { try { full = (await DB.message(row.id)) || row; } catch (e) {} }
    emit('message', full, type);
  }
  async function poll(chatId) {
    try {
      var rows = await DB.messages(chatId);
      rows.reverse().forEach(function (m) { var k = m.id + (m.edited_at || '') + (m.deleted_at || ''); if (!lastSeenAt[k]) { lastSeenAt[k] = 1; emit('message', m, 'POLL'); } });
    } catch (e) {}
  }
  window.ClivoDB = DB;
})();
