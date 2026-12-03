/* Clivo calls: voice calls in chats, and lessons — a voice call with a shared teaching desk.
   The voice goes person to person over WebRTC (Opus, tuned down on weak networks). Setting up a call and
   everything on the desk travels as tiny messages through Supabase Realtime broadcast: a pen stroke is a few
   dozen numbers, never video, so the student sees the teacher's desk live even on a slow mobile connection.
   A call is a row in `games` (type 'call'), so it shows up in the chat as a card and rings for the others. */
(function () {
  'use strict';
  var STR = {
    en: { g_call: 'Call', callVoice: 'Voice call', callLesson: 'Lesson', callLessonP: 'Voice + a shared desk you write on', callVoiceP: 'Just talk', calling: 'Calling…', ringing: 'Ringing…', connecting: 'Connecting…', connected: 'Connected', reconnecting: 'Reconnecting…', incomingVoice: 'Incoming voice call', incomingLesson: 'Lesson is starting', accept: 'Accept', decline: 'Decline', join: 'Join', end: 'End', mute: 'Mute', unmute: 'Unmute', desk: 'Desk', minimize: 'Minimize', ongoing: 'Ongoing', missed: 'Missed call', noAnswer: 'No answer', declined: 'Declined', callEnded: 'Call ended', lessonEnded: 'Lesson ended', inCall: '{n} in the call', netGood: 'Good connection', netOk: 'Fair connection', netPoor: 'Weak connection — saving data', micNo: 'Clivo needs your microphone for calls. Allow it in the browser and try again.', noRtc: 'This browser can’t make calls.', busy: 'You are already in a call', alone: 'Waiting for others to join…',
      dPen: 'Pen', dHi: 'Highlighter', dEraser: 'Eraser', dLine: 'Line', dArrow: 'Arrow', dRect: 'Box', dCircle: 'Circle', dText: 'Text', dLaser: 'Pointer', dUndo: 'Undo', dClear: 'Clear page', dPage: 'Page', dNewPage: 'New page', dPhoto: 'Photo or picture', dBlank: 'Blank', dGrid: 'Grid', dLines: 'Lines', dDots: 'Dots', dAllow: 'Students can write', dFollow: 'Follow the teacher', dSave: 'Send this page to the chat', dSaved: 'Sent to the chat', dTextQ: 'Type the text', dTeacher: 'Teacher', dLive: 'Live desk', dLite: 'works on slow internet', dClose: 'Close desk', dReadOnly: 'The teacher is writing', dMove: 'Move', dRotate: 'Turn your phone sideways for a bigger desk', dSyncing: 'Getting the desk…', dUploading: 'Uploading the picture…', dBg: 'Paper' },
    uz: { g_call: 'Qo‘ng‘iroq', callVoice: 'Ovozli qo‘ng‘iroq', callLesson: 'Dars', callLessonP: 'Ovoz + birga yoziladigan doska', callVoiceP: 'Shunchaki gaplashish', calling: 'Qo‘ng‘iroq qilinmoqda…', ringing: 'Jiringlamoqda…', connecting: 'Ulanmoqda…', connected: 'Ulandi', reconnecting: 'Qayta ulanmoqda…', incomingVoice: 'Kiruvchi qo‘ng‘iroq', incomingLesson: 'Dars boshlanmoqda', accept: 'Qabul qilish', decline: 'Rad etish', join: 'Qo‘shilish', end: 'Tugatish', mute: 'Ovozni o‘chirish', unmute: 'Ovozni yoqish', desk: 'Doska', minimize: 'Kichraytirish', ongoing: 'Davom etmoqda', missed: 'O‘tkazib yuborilgan', noAnswer: 'Javob yo‘q', declined: 'Rad etildi', callEnded: 'Qo‘ng‘iroq tugadi', lessonEnded: 'Dars tugadi', inCall: 'Qo‘ng‘iroqda {n} kishi', netGood: 'Aloqa yaxshi', netOk: 'Aloqa o‘rtacha', netPoor: 'Aloqa zaif — trafik tejalmoqda', micNo: 'Qo‘ng‘iroq uchun Clivo’ga mikrofon kerak. Brauzerda ruxsat bering va qayta urinib ko‘ring.', noRtc: 'Bu brauzer qo‘ng‘iroq qila olmaydi.', busy: 'Siz allaqachon qo‘ng‘iroqdasiz', alone: 'Boshqalar qo‘shilishi kutilmoqda…',
      dPen: 'Ruchka', dHi: 'Marker', dEraser: 'O‘chirg‘ich', dLine: 'Chiziq', dArrow: 'Strelka', dRect: 'To‘rtburchak', dCircle: 'Doira', dText: 'Matn', dLaser: 'Ko‘rsatkich', dUndo: 'Qaytarish', dClear: 'Sahifani tozalash', dPage: 'Sahifa', dNewPage: 'Yangi sahifa', dPhoto: 'Rasm yoki surat', dBlank: 'Toza', dGrid: 'Katak', dLines: 'Chiziqli', dDots: 'Nuqtali', dAllow: 'O‘quvchilar yoza oladi', dFollow: 'O‘qituvchiga ergashish', dSave: 'Sahifani chatga yuborish', dSaved: 'Chatga yuborildi', dTextQ: 'Matnni yozing', dTeacher: 'O‘qituvchi', dLive: 'Jonli doska', dLite: 'sekin internetda ham ishlaydi', dClose: 'Doskani yopish', dReadOnly: 'O‘qituvchi yozmoqda', dMove: 'Surish', dRotate: 'Doskani kattaroq ko‘rish uchun telefonni yotqizing', dSyncing: 'Doska yuklanmoqda…', dUploading: 'Rasm yuklanmoqda…', dBg: 'Qog‘oz' },
    ru: { g_call: 'Звонок', callVoice: 'Голосовой звонок', callLesson: 'Урок', callLessonP: 'Голос + общая доска', callVoiceP: 'Просто поговорить', calling: 'Звоним…', ringing: 'Звонит…', connecting: 'Соединяем…', connected: 'На связи', reconnecting: 'Переподключаемся…', incomingVoice: 'Входящий звонок', incomingLesson: 'Начинается урок', accept: 'Принять', decline: 'Отклонить', join: 'Войти', end: 'Завершить', mute: 'Выкл. микрофон', unmute: 'Вкл. микрофон', desk: 'Доска', minimize: 'Свернуть', ongoing: 'Идёт', missed: 'Пропущенный', noAnswer: 'Нет ответа', declined: 'Отклонён', callEnded: 'Звонок завершён', lessonEnded: 'Урок завершён', inCall: 'В звонке: {n}', netGood: 'Связь хорошая', netOk: 'Связь средняя', netPoor: 'Слабая связь — экономим трафик', micNo: 'Для звонков Clivo нужен микрофон. Разрешите его в браузере и попробуйте снова.', noRtc: 'Этот браузер не умеет звонить.', busy: 'Вы уже в звонке', alone: 'Ждём остальных…',
      dPen: 'Ручка', dHi: 'Маркер', dEraser: 'Ластик', dLine: 'Линия', dArrow: 'Стрелка', dRect: 'Рамка', dCircle: 'Круг', dText: 'Текст', dLaser: 'Указка', dUndo: 'Отменить', dClear: 'Очистить страницу', dPage: 'Страница', dNewPage: 'Новая страница', dPhoto: 'Фото или картинка', dBlank: 'Чистая', dGrid: 'Клетка', dLines: 'Линейка', dDots: 'Точки', dAllow: 'Ученики могут писать', dFollow: 'Следовать за учителем', dSave: 'Отправить страницу в чат', dSaved: 'Отправлено в чат', dTextQ: 'Введите текст', dTeacher: 'Учитель', dLive: 'Живая доска', dLite: 'работает и на медленном интернете', dClose: 'Закрыть доску', dReadOnly: 'Пишет учитель', dMove: 'Двигать', dRotate: 'Поверните телефон — доска станет больше', dSyncing: 'Загружаем доску…', dUploading: 'Загружаем картинку…', dBg: 'Бумага' }
  };
  var TT = window.CLIVO_T = window.CLIVO_T || {};
  Object.keys(STR).forEach(function (l) { TT[l] = Object.assign(TT[l] || {}, STR[l]); });

  var C = null, DB = null;
  function t(k) { return C.t(k); }
  function tf(k, o) { return C.tf(k, o); }
  function esc(s) { return C.esc(s); }
  function me() { return (DB && DB.me) || {}; }
  function person(u) { return C.S.people[u] || { id: u }; }
  function first(n) { return String(n || '…').split(' ')[0]; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function now() { return Date.now(); }
  function mmss(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return (s >= 3600 ? Math.floor(s / 3600) + ':' + ('0' + Math.floor(s / 60 % 60)).slice(-2) : Math.floor(s / 60)) + ':' + ('0' + s % 60).slice(-2); }

  var ICON = {
    phone: '<path d="M5 3.5h3.2l1.6 4.2-2.1 1.4a11 11 0 0 0 5.2 5.2l1.4-2.1 4.2 1.6V17a2 2 0 0 1-2 2A15.5 15.5 0 0 1 3 5.5a2 2 0 0 1 2-2z"/>',
    phoneX: '<path d="M3.6 13.4c4.6-4.3 12.2-4.3 16.8 0l-1.9 2.6-3.3-1.3.2-2.4a10.4 10.4 0 0 0-6.8 0l.2 2.4-3.3 1.3z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    micOff: '<path d="M3 3l18 18M9 9v2a3 3 0 0 0 5 2.2M15 9.5V6a3 3 0 0 0-5.7-1.3M5.5 11a6.5 6.5 0 0 0 10.7 5M18.5 11a6.4 6.4 0 0 1-.6 2.7M12 17.5V21"/>',
    desk: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10M12 16v4M7 12l3-3 2.5 2.5L17 7"/>',
    min: '<path d="M6 15l6-6 6 6"/>',
    pen: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/>', hi: '<path d="M9 15l-4 4h5l2-2M9 15l7.5-9.5a2 2 0 0 1 3 2.6L12 17z"/>', eraser: '<path d="M8 20h12M4.6 14.6l8.8-8.8a2 2 0 0 1 2.8 0l2 2a2 2 0 0 1 0 2.8L10 19H7.4z"/>',
    line: '<path d="M5 19L19 5"/>', arrow: '<path d="M5 19L19 5M10 5h9v9"/>', rect: '<rect x="4" y="6" width="16" height="12" rx="1.5"/>', circle: '<circle cx="12" cy="12" r="8"/>', text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13M17 11.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-6.2-3.7L3.5 14a1.5 1.5 0 0 1 2.6-1.5L8 15"/>', zoomIn: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5M8 11h6M11 8v6"/>', zoomOut: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5M8 11h6"/>', rotate: '<rect x="7" y="2" width="10" height="18" rx="2" transform="rotate(-30 12 11)"/><path d="M3 15a9 9 0 0 0 6 6"/>',
    laser: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>', plus: '<path d="M12 5v14M5 12h14"/>', send: '<path d="M21.5 2.5L10.5 13.5M21.5 2.5l-7 19-4-8.5-8.5-4z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', paper: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.2a3.5 3.5 0 0 1 0 7.6M18 15c2.4.6 4 2.6 4 6"/>'
  };
  function ic(n, cls) { return '<svg class="ci ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; }

  /* STUN finds the shortest path; the TURN relays carry the voice when two phones sit behind strict mobile networks. */
  var ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
    { urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turn:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject' }];
  var iceP = null;
  function iceServers() {
    if (!iceP) iceP = fetch('/api/clivo/turn').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return j && j.iceServers && j.iceServers.length ? ICE.concat(j.iceServers) : ICE; }).catch(function () { return ICE; });
    return iceP;
  }

  /* ---------------- the call as a row: who joined, who left, how it ended ---------------- */
  function cstate(g) {
    var joined = {}, left = {}, declined = {}, ended = 0, t0 = 0, created = new Date(g.created_at).getTime();
    joined[g.created_by] = created;
    (g.moves || []).forEach(function (m) {
      if (m.a === 'join') { joined[m.u] = m.t || created; delete left[m.u]; if (m.u !== g.created_by && !t0) t0 = m.t || created; }
      if (m.a === 'leave') left[m.u] = m.t || now();
      if (m.a === 'decline') declined[m.u] = 1;
      if (m.a === 'end' && !ended) ended = m.t || now();
    });
    var active = Object.keys(joined).filter(function (u) { return !left[u]; });
    if (!ended && t0 && active.length === 0) ended = Math.max.apply(null, Object.keys(left).map(function (u) { return left[u]; }));
    if (!ended && !t0 && now() - created > 75000) ended = created + 75000;
    return { joined: joined, left: left, declined: declined, active: ended ? [] : active, ended: ended, t0: t0, created: created, mode: (g.opts && g.opts.mode) || 'voice', host: g.created_by, answered: !!t0 };
  }

  /* ---------------- the active call ---------------- */
  var CALL = null, RING = null;
  function rtcOk() { return !!(window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  async function micStream() {
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }, video: false });
  }
  async function startCall(chat, mode) {
    if (!rtcOk()) return C.toast(t('noRtc'));
    if (CALL) return C.toast(t('busy'));
    var stream; try { stream = await micStream(); } catch (e) { return C.toast(t('micNo')); }
    var gid; try { gid = await DB.gameNew(chat.id, 'call', { mode: mode }); } catch (e) { stream.getTracks().forEach(function (x) { x.stop(); }); return C.toast(C.errText(e)); }
    enter(gid, chat.id, mode, me().id, stream, true);
  }
  async function joinCall(g) {
    if (!rtcOk()) return C.toast(t('noRtc'));
    if (CALL) { if (CALL.gid === g.id) { expand(); return; } return C.toast(t('busy')); }
    stopRing();
    var stream; try { stream = await micStream(); } catch (e) { return C.toast(t('micNo')); }
    try { await DB.gameMove(g.id, { a: 'join' }); } catch (e) { stream.getTracks().forEach(function (x) { x.stop(); }); return C.toast(C.errText(e)); }
    var st = cstate(g);
    enter(g.id, g.chat_id, st.mode, g.created_by, stream, false);
  }
  function enter(gid, chatId, mode, host, stream, mine) {
    CALL = { gid: gid, chat: chatId, mode: mode, host: host, stream: stream, peers: {}, muted: false, t0: mine ? 0 : now(), started: now(), mine: mine, q: 'good', ui: 'full', desk: null, outbox: [], net: {} };
    CALL.ch = DB.rt('clivo-call-' + gid).on('broadcast', { event: 's' }, function (p) { onSig(p.payload || {}); }).subscribe(function (status) {
      if (status === 'SUBSCRIBED') { send({ k: 'hi', n: me().name }); if (mode === 'lesson' && host !== me().id) setTimeout(function () { deskNeed(); }, 600); }
    });
    CALL.level = meter(stream);
    CALL.tick = setInterval(tick, 1000);
    CALL.stats = setInterval(netCheck, 2500);
    CALL.flush = setInterval(flushDesk, 120);
    if (mine) CALL.noAnswer = setTimeout(function () { if (CALL && CALL.gid === gid && !Object.keys(CALL.peers).length) { DB.gameMove(gid, { a: 'end' }).catch(function () {}); leave(true); } }, 70000);
    window.addEventListener('beforeunload', unloadLeave);
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (CALL) CALL.lock = l; }).catch(function () {});
    render();
    if (mode === 'lesson') openDesk(host === me().id);
  }
  function unloadLeave() { if (CALL) try { DB.gameMove(CALL.gid, { a: CALL.mine && Object.keys(CALL.peers).length <= 1 ? 'end' : 'leave' }); } catch (e) {} }
  function send(o) { if (!CALL || !CALL.ch) return; o.from = me().id; try { CALL.ch.send({ type: 'broadcast', event: 's', payload: o }); } catch (e) {} }

  async function peer(uid, offerer) {
    var old = CALL.peers[uid]; if (old) closePeer(uid);
    var servers = await iceServers();
    var pc = new RTCPeerConnection({ iceServers: servers, bundlePolicy: 'max-bundle', iceCandidatePoolSize: 2 });
    var P = CALL.peers[uid] = { pc: pc, uid: uid, offerer: offerer, state: 'connecting', muted: false, queue: [] };
    CALL.stream.getTracks().forEach(function (tr) { pc.addTrack(tr, CALL.stream); });
    pc.onicecandidate = function (e) { if (e.candidate) send({ k: 'ice', to: uid, c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); };
    pc.ontrack = function (e) {
      var a = P.audio; if (!a) { a = P.audio = document.createElement('audio'); a.autoplay = true; a.setAttribute('playsinline', ''); a.className = 'call-audio'; document.body.appendChild(a); }
      a.srcObject = e.streams[0]; a.play().catch(function () {}); P.level = meter(e.streams[0]);
    };
    pc.onconnectionstatechange = function () {
      var s = pc.connectionState; P.state = s;
      if (s === 'connected') { if (!CALL.t0) CALL.t0 = now(); clearTimeout(CALL.noAnswer); setBitrate(P, CALL.q); }
      if (s === 'failed' && P.offerer) restart(P);
      if (s === 'disconnected') { clearTimeout(P.rt); P.rt = setTimeout(function () { if (pc.connectionState === 'disconnected' && P.offerer) restart(P); }, 3500); }
      render();
    };
    if (offerer) {
      var o = await pc.createOffer(); o.sdp = tune(o.sdp); await pc.setLocalDescription(o);
      send({ k: 'offer', to: uid, sdp: pc.localDescription.sdp });
    }
    render();
    return P;
  }
  async function restart(P) { try { P.state = 'reconnecting'; render(); var o = await P.pc.createOffer({ iceRestart: true }); o.sdp = tune(o.sdp); await P.pc.setLocalDescription(o); send({ k: 'offer', to: P.uid, sdp: P.pc.localDescription.sdp }); } catch (e) {} }
  /* Opus: forward error correction and silence suppression for lossy, slow links */
  function tune(sdp) { return sdp.replace(/a=fmtp:(\d+) (.*useinbandfec=1.*)/, function (m, pt, rest) { return 'a=fmtp:' + pt + ' ' + rest.replace(/;?usedtx=\d/, '').replace(/;?maxaveragebitrate=\d+/, '') + ';usedtx=1;maxaveragebitrate=32000;stereo=0;sprop-stereo=0'; }); }
  function setBitrate(P, q) {
    var b = q === 'poor' ? 12000 : q === 'ok' ? 20000 : 32000;
    P.pc.getSenders().forEach(function (s) { if (!s.track || s.track.kind !== 'audio' || !s.getParameters) return; var p = s.getParameters(); if (!p.encodings || !p.encodings.length) p.encodings = [{}]; if (p.encodings[0].maxBitrate === b) return; p.encodings[0].maxBitrate = b; s.setParameters(p).catch(function () {}); });
  }
  async function onSig(m) {
    if (!CALL || !m || m.from === me().id || (m.to && m.to !== me().id)) return;
    var u = m.from;
    if (m.n && !C.S.people[u]) C.S.people[u] = { id: u, name: m.n };
    if (m.k === 'hi') { send({ k: 'yo', to: u, n: me().name, mute: CALL.muted }); if (me().id < u) peer(u, true); if (CALL.desk && CALL.host === me().id) deskSend(u); return; }
    if (m.k === 'yo') { if (me().id < u && !CALL.peers[u]) peer(u, true); return; }
    if (m.k === 'offer') {
      var P = CALL.peers[u]; if (!P || P.offerer) P = await peer(u, false);
      await P.pc.setRemoteDescription({ type: 'offer', sdp: m.sdp });
      var a = await P.pc.createAnswer(); a.sdp = tune(a.sdp); await P.pc.setLocalDescription(a);
      send({ k: 'answer', to: u, sdp: P.pc.localDescription.sdp });
      P.queue.splice(0).forEach(function (c) { P.pc.addIceCandidate(c).catch(function () {}); });
      return;
    }
    if (m.k === 'answer') { var Q = CALL.peers[u]; if (Q && Q.pc.signalingState === 'have-local-offer') { await Q.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); Q.queue.splice(0).forEach(function (c) { Q.pc.addIceCandidate(c).catch(function () {}); }); } return; }
    if (m.k === 'ice') { var R = CALL.peers[u]; if (!R) return; if (R.pc.remoteDescription) R.pc.addIceCandidate(m.c).catch(function () {}); else R.queue.push(m.c); return; }
    if (m.k === 'st') { if (CALL.peers[u]) { CALL.peers[u].muted = !!m.mute; render(); } return; }
    if (m.k === 'bye') { closePeer(u); render(); return; }
    if (m.k === 'd') { deskIn(m, u); return; }
  }
  function closePeer(u) {
    var P = CALL && CALL.peers[u]; if (!P) return;
    try { P.pc.close(); } catch (e) {}
    if (P.audio) { P.audio.srcObject = null; P.audio.remove(); }
    if (P.level) P.level.stop();
    delete CALL.peers[u];
  }
  function leave(silent) {
    if (!CALL) return; var c = CALL;
    send({ k: 'bye' });
    if (!silent) DB.gameMove(c.gid, { a: (c.mode === 'lesson' && c.host === me().id) || isDM(c.chat) || Object.keys(c.peers).length === 0 ? 'end' : 'leave' }).catch(function () {});
    Object.keys(c.peers).forEach(closePeer);
    c.stream.getTracks().forEach(function (x) { x.stop(); });
    if (c.level) c.level.stop();
    clearInterval(c.tick); clearInterval(c.stats); clearInterval(c.flush); clearTimeout(c.noAnswer);
    try { DB.unrt(c.ch); } catch (e) {}
    if (c.lock) try { c.lock.release(); } catch (e) {}
    window.removeEventListener('beforeunload', unloadLeave);
    closeDesk(true);
    CALL = null; render();
    tone('end');
  }
  function isDM(chatId) { var c = C.S.byId[chatId]; return c && c.kind === 'dm'; }
  function toggleMute() {
    if (!CALL) return; CALL.muted = !CALL.muted;
    CALL.stream.getAudioTracks().forEach(function (tr) { tr.enabled = !CALL.muted; });
    send({ k: 'st', mute: CALL.muted }); render();
  }

  /* speaking rings: a tiny analyser per voice */
  var AC = null;
  function meter(stream) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      var src = AC.createMediaStreamSource(stream), an = AC.createAnalyser(); an.fftSize = 256; src.connect(an);
      var buf = new Uint8Array(an.frequencyBinCount);
      return { get: function () { an.getByteTimeDomainData(buf); var s = 0; for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; s += v * v; } return Math.min(1, Math.sqrt(s / buf.length) * 4); }, stop: function () { try { src.disconnect(); } catch (e) {} } };
    } catch (e) { return { get: function () { return 0; }, stop: function () {} }; }
  }
  var raf = 0;
  function animate() {
    cancelAnimationFrame(raf); if (!CALL) return;
    $$('[data-lv]').forEach(function (el) { var u = el.getAttribute('data-lv'), L = u === me().id ? (CALL.muted ? null : CALL.level) : CALL.peers[u] && CALL.peers[u].level; var v = L ? L.get() : 0; el.style.setProperty('--lv', v.toFixed(3)); el.classList.toggle('talk', v > .08); });
    raf = requestAnimationFrame(animate);
  }

  /* network: round trip and loss decide the voice bitrate */
  async function netCheck() {
    if (!CALL) return; var worst = 'good';
    for (var u in CALL.peers) {
      var P = CALL.peers[u]; if (P.state !== 'connected') continue;
      try {
        var rep = await P.pc.getStats(), rtt = 0, lost = 0, recv = 0;
        rep.forEach(function (s) { if (s.type === 'candidate-pair' && s.nominated && s.currentRoundTripTime != null) rtt = s.currentRoundTripTime * 1000; if (s.type === 'inbound-rtp' && s.kind === 'audio') { lost = s.packetsLost || 0; recv = s.packetsReceived || 0; } });
        var dl = lost - (P.lost || 0), dr = recv - (P.recv || 0); P.lost = lost; P.recv = recv;
        var loss = dr + dl > 0 ? dl / (dr + dl) : 0, q = loss > .08 || rtt > 600 ? 'poor' : loss > .025 || rtt > 300 ? 'ok' : 'good';
        P.q = q; if (q === 'poor' || (q === 'ok' && worst === 'good')) worst = q;
        setBitrate(P, q);
      } catch (e) {}
    }
    if (CALL.q !== worst) { CALL.q = worst; render(); }
  }
  function tick() {
    if (!CALL) return;
    var el = $('#call-time'); if (el) el.textContent = CALL.t0 ? mmss(now() - CALL.t0) : '';
    var pl = $('#cpill-time'); if (pl) pl.textContent = CALL.t0 ? mmss(now() - CALL.t0) : '…';
  }

  /* ---------------- tones: ringing, connect, end ---------------- */
  var toneCtx = null;
  function tone(kind) {
    try {
      toneCtx = toneCtx || new (window.AudioContext || window.webkitAudioContext)(); var c = toneCtx, t0 = c.currentTime;
      var beep = function (f, at, len, v) { var o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(.0001, t0 + at); g.gain.exponentialRampToValueAtTime(v || .12, t0 + at + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + len); o.connect(g); g.connect(c.destination); o.start(t0 + at); o.stop(t0 + at + len + .05); };
      if (kind === 'ring') { [0, .18].forEach(function (a) { beep(880, a, .15, .1); beep(1320, a, .15, .06); }); }
      if (kind === 'end') { beep(660, 0, .18, .08); beep(440, .18, .25, .08); }
      if (kind === 'join') { beep(660, 0, .12, .07); beep(990, .12, .18, .07); }
    } catch (e) {}
  }
  function stopRing() { if (RING) { clearInterval(RING.iv); if (RING.el) RING.el.remove(); RING = null; } if (navigator.vibrate) try { navigator.vibrate(0); } catch (e) {} }
  function incoming(g) {
    if (CALL || (RING && RING.gid === g.id)) return;
    var st = cstate(g); if (st.ended || st.joined[me().id] || st.declined[me().id]) return;
    if (now() - st.created > 60000) return;
    stopRing();
    var caller = person(g.created_by), chat = C.S.byId[g.chat_id], el = document.createElement('div');
    el.className = 'call-in'; el.setAttribute('role', 'dialog');
    el.innerHTML = '<div class="ci-card"><div class="ci-av" data-lv="x">' + C.avatar(caller.id ? caller : { id: g.created_by, name: '?' }, 84) + '<i></i><i></i></div><b>' + esc(caller.name || '…') + '</b><small>' + esc(st.mode === 'lesson' ? '🎓 ' + t('incomingLesson') : '📞 ' + t('incomingVoice')) + (chat && chat.kind !== 'dm' ? ' · ' + esc(C.chatTitle(chat)) : '') + '</small>' +
      '<div class="ci-acts"><button class="ci-no" aria-label="' + esc(t('decline')) + '">' + ic('phoneX') + '<span>' + esc(t('decline')) + '</span></button><button class="ci-yes" aria-label="' + esc(t('accept')) + '">' + ic(st.mode === 'lesson' ? 'desk' : 'phone') + '<span>' + esc(t('accept')) + '</span></button></div></div>';
    document.body.appendChild(el); requestAnimationFrame(function () { el.classList.add('on'); });
    RING = { gid: g.id, el: el, iv: setInterval(function () { tone('ring'); if (navigator.vibrate) try { navigator.vibrate([300, 200, 300]); } catch (e) {} }, 2200) };
    tone('ring');
    $('.ci-no', el).onclick = function () { stopRing(); DB.gameMove(g.id, { a: 'decline' }).then(function () { if (isDM(g.chat_id)) DB.gameMove(g.id, { a: 'end' }); }).catch(function () {}); };
    $('.ci-yes', el).onclick = function () { stopRing(); joinCall(g); };
    setTimeout(function () { if (RING && RING.gid === g.id) stopRing(); }, Math.max(1000, 60000 - (now() - st.created)));
  }

  /* ---------------- call UI: a full screen, or a pill at the top while you keep chatting ---------------- */
  function expand() { if (CALL) { CALL.ui = 'full'; render(); } }
  function people() { if (!CALL) return []; var ids = [me().id].concat(Object.keys(CALL.peers)); return ids; }
  function stateText() {
    if (!CALL) return ''; var ps = Object.keys(CALL.peers).map(function (u) { return CALL.peers[u]; });
    if (!ps.length) return CALL.mine ? (C.S.byId[CALL.chat] && C.S.byId[CALL.chat].kind === 'dm' ? t('ringing') : t('alone')) : t('connecting');
    if (ps.some(function (p) { return p.state === 'connected'; })) return t('connected');
    if (ps.some(function (p) { return p.state === 'reconnecting' || p.state === 'disconnected'; })) return t('reconnecting');
    return t('connecting');
  }
  function render() {
    var root = $('#call'); if (!CALL) { if (root) root.remove(); var p0 = $('#cpill'); if (p0) p0.remove(); document.documentElement.classList.remove('in-call'); cancelAnimationFrame(raf); return; }
    document.documentElement.classList.add('in-call');
    var chat = C.S.byId[CALL.chat], ids = people(), title = chat ? (chat.kind === 'dm' && chat.other ? chat.other.name : C.chatTitle(chat)) : '';
    var q = CALL.q, bars = '<span class="cq ' + q + '" title="' + esc(t(q === 'good' ? 'netGood' : q === 'ok' ? 'netOk' : 'netPoor')) + '"><i></i><i></i><i></i></span>';
    // the pill
    var pill = $('#cpill'); if (!pill) { pill = document.createElement('div'); pill.id = 'cpill'; document.body.appendChild(pill); }
    pill.className = 'cpill' + (CALL.ui === 'mini' && !(CALL.desk && CALL.desk.open) ? ' on' : '');
    pill.innerHTML = '<button class="cp-main" id="cp-open">' + ic(CALL.mode === 'lesson' ? 'desk' : 'phone') + '<b>' + esc(title) + '</b><span id="cpill-time">' + (CALL.t0 ? mmss(now() - CALL.t0) : '…') + '</span>' + bars + '</button>' +
      (CALL.mode === 'lesson' || CALL.desk ? '<button class="cp-b" id="cp-desk" aria-label="' + esc(t('desk')) + '">' + ic('desk') + '</button>' : '') +
      '<button class="cp-b' + (CALL.muted ? ' on' : '') + '" id="cp-mute" aria-label="' + esc(t(CALL.muted ? 'unmute' : 'mute')) + '">' + ic(CALL.muted ? 'micOff' : 'mic') + '</button><button class="cp-b end" id="cp-end" aria-label="' + esc(t('end')) + '">' + ic('phoneX') + '</button>';
    $('#cp-open').onclick = expand; $('#cp-mute').onclick = toggleMute; $('#cp-end').onclick = function () { leave(); };
    var cpd = $('#cp-desk'); if (cpd) cpd.onclick = function () { openDesk(); };
    // the full screen
    if (!root) { root = document.createElement('div'); root.id = 'call'; root.setAttribute('role', 'dialog'); document.body.appendChild(root); }
    root.className = 'call' + (CALL.ui === 'full' && !(CALL.desk && CALL.desk.open) ? ' on' : '') + (CALL.mode === 'lesson' ? ' lesson' : '');
    root.innerHTML = '<div class="call-bg"></div><header class="call-top"><button class="cb-ic" id="call-min" aria-label="' + esc(t('minimize')) + '">' + ic('min') + '</button><div class="call-ttl"><b>' + esc(title) + '</b><small><span>' + esc(CALL.mode === 'lesson' ? '🎓 ' + t('callLesson') : t('callVoice')) + '</span> · <span id="call-time">' + (CALL.t0 ? mmss(now() - CALL.t0) : '') + '</span></small></div>' + bars + '</header>' +
      '<div class="call-ppl n' + Math.min(ids.length, 4) + '">' + ids.map(function (u) {
        var p = u === me().id ? me() : person(u), P = CALL.peers[u], muted = u === me().id ? CALL.muted : P && P.muted;
        return '<div class="cpp"><div class="cpp-av" data-lv="' + esc(u) + '">' + C.avatar(p.id ? p : { id: u, name: '?' }, ids.length > 2 ? 86 : 120) + (muted ? '<em class="cpp-m">' + ic('micOff') + '</em>' : '') + '</div><b>' + esc(u === me().id ? C.t('you') : first(p.name)) + (u === CALL.host && CALL.mode === 'lesson' ? ' · ' + esc(t('dTeacher')) : '') + '</b>' + (P && P.state !== 'connected' ? '<small>' + esc(P.state === 'reconnecting' || P.state === 'disconnected' ? t('reconnecting') : t('connecting')) + '</small>' : '') + '</div>';
      }).join('') + '</div>' +
      '<p class="call-st">' + esc(stateText()) + (q !== 'good' ? ' · ' + esc(t(q === 'ok' ? 'netOk' : 'netPoor')) : '') + '</p>' +
      '<div class="call-acts"><button class="ca' + (CALL.muted ? ' on' : '') + '" id="ca-mute">' + ic(CALL.muted ? 'micOff' : 'mic') + '<span>' + esc(t(CALL.muted ? 'unmute' : 'mute')) + '</span></button>' +
      '<button class="ca" id="ca-desk">' + ic('desk') + '<span>' + esc(t('desk')) + '</span></button>' +
      '<button class="ca end" id="ca-end">' + ic('phoneX') + '<span>' + esc(t('end')) + '</span></button></div>';
    $('#call-min').onclick = function () { CALL.ui = 'mini'; render(); };
    $('#ca-mute').onclick = toggleMute; $('#ca-end').onclick = function () { leave(); };
    $('#ca-desk').onclick = function () { openDesk(); };
    animate();
    if (CALL.desk && CALL.desk.open) deskChrome();
  }

  /* ======================================================================= the teaching desk
     Pages of 1600 × 1000. Everything on a page is an item: a stroke (pen or highlighter), a line, an arrow, a box,
     a circle or a text. The teacher (whoever started the lesson) leads: students follow the teacher's page and may
     write when the teacher allows it. Changes go out in small batches every 120 ms. */
  var W = 1600, H = 1000, COLORS = ['#111111', '#E5484D', '#2F6FE4', '#1F9D55', '#F5A623', '#8E44AD', '#FFFFFF'];
  function newPage(bg) { return { id: 'p' + Math.random().toString(36).slice(2, 8), bg: bg || { t: 'lines' }, items: [] }; }
  function D() { return CALL && CALL.desk; }
  function canDraw() { var d = D(); return d && (CALL.host === me().id || d.all); }
  function openDesk(isHost) {
    if (!CALL) return;
    if (!CALL.desk) CALL.desk = { pages: [newPage()], cur: 0, hostCur: 0, follow: true, all: false, tool: 'pen', color: '#111111', width: 4, open: true, synced: CALL.host === me().id, live: {}, ptrs: {}, imgs: {} };
    CALL.desk.open = true;
    if (CALL.host === me().id && !CALL.desk.announced) { CALL.desk.announced = 1; deskOp({ op: 'open' }); }
    if (!CALL.desk.synced) deskNeed();
    deskBuild(); render();
  }
  function closeDesk(gone) { var el = $('#desk'); if (el) el.remove(); if (CALL && CALL.desk) CALL.desk.open = false; if (!gone) render(); window.removeEventListener('resize', deskFit); }
  function deskNeed() { if (!CALL) return; send({ k: 'd', ops: [{ op: 'need' }] }); }
  function deskOp(o) { if (!CALL) return; CALL.outbox.push(o); }
  function flushDesk() {
    if (!CALL || !CALL.outbox.length) return;
    var ops = CALL.outbox.splice(0), merged = [], last = {};
    ops.forEach(function (o) { if (o.op === 'ptr') { last.ptr = o; return; } if (o.op === 'sp') { var k = o.id; if (last[k]) { last[k].p = last[k].p.concat(o.p); return; } last[k] = o; } merged.push(o); });
    if (last.ptr) merged.push(last.ptr);
    send({ k: 'd', ops: merged });
  }
  /* the whole desk for someone who just arrived, cut into pieces that fit a realtime message */
  function deskSend(to) {
    var d = D(); if (!d) return;
    var s = JSON.stringify({ pages: d.pages, cur: d.cur, all: d.all }), n = Math.ceil(s.length / 48000), id = Math.random().toString(36).slice(2, 7);
    for (var i = 0; i < n; i++) send({ k: 'd', to: to, ops: [{ op: 'state', sid: id, i: i, n: n, part: s.slice(i * 48000, (i + 1) * 48000) }] });
  }
  var parts = {};
  function deskIn(m, from) {
    var ops = m.ops || [];
    ops.forEach(function (o) {
      if (o.op === 'need') { if (CALL.host === me().id && D()) deskSend(from); return; }
      if (o.op === 'open') { if (!D()) openDesk(false); else if (!D().open) openDesk(false); return; }
      if (!D()) { if (o.op !== 'state') return; CALL.desk = { pages: [newPage()], cur: 0, hostCur: 0, follow: true, all: false, tool: 'pen', color: '#111111', width: 4, open: false, synced: false, live: {}, ptrs: {}, imgs: {} }; }
      var d = D(), pg;
      if (o.op === 'state') {
        var b = parts[o.sid] = parts[o.sid] || []; b[o.i] = o.part;
        if (b.filter(function (x) { return x != null; }).length === o.n) { var st = JSON.parse(b.join('')); delete parts[o.sid]; d.pages = st.pages; d.all = st.all; d.hostCur = st.cur; if (d.follow) d.cur = st.cur; d.synced = true; if (!d.open) openDesk(false); deskBuild(); }
        return;
      }
      pg = d.pages.filter(function (p) { return p.id === o.pg; })[0];
      if (o.op === 'sp') { var L = d.live[o.id] = d.live[o.id] || { id: o.id, pg: o.pg, k: o.k, c: o.c, w: o.w, p: [] }; L.p = L.p.concat(o.p); drawLive(); return; }
      if (o.op === 'add' && pg) { delete d.live[o.it.id]; if (!pg.items.some(function (x) { return x.id === o.it.id; })) pg.items.push(o.it); if (pg === d.pages[d.cur]) drawPage(); drawLive(); return; }
      if (o.op === 'del' && pg) { pg.items = pg.items.filter(function (x) { return o.ids.indexOf(x.id) < 0; }); if (pg === d.pages[d.cur]) drawPage(); return; }
      if (o.op === 'clr' && pg) { pg.items = []; if (pg === d.pages[d.cur]) drawPage(); return; }
      if (o.op === 'np') { if (!d.pages.some(function (p) { return p.id === o.page.id; })) d.pages.splice(o.at != null ? o.at : d.pages.length, 0, o.page); deskChrome(); return; }
      if (o.op === 'bg' && pg) { pg.bg = o.bg; if (pg === d.pages[d.cur]) drawPage(); return; }
      if (o.op === 'pg') { d.hostCur = o.i; if (d.follow && CALL.host !== me().id) { d.cur = Math.min(o.i, d.pages.length - 1); drawPage(); deskChrome(); } return; }
      if (o.op === 'perm') { d.all = !!o.all; deskChrome(); return; }
      if (o.op === 'ptr') { d.ptrs[from] = { x: o.x, y: o.y, pg: o.pg, at: now(), trail: ((d.ptrs[from] || {}).trail || []).concat([[o.x, o.y, now()]]).slice(-14) }; drawLive(); return; }
    });
  }

  function deskBuild() {
    var d = D(); if (!d) return;
    var el = $('#desk');
    if (!el) {
      el = document.createElement('div'); el.id = 'desk'; el.className = 'desk'; document.body.appendChild(el);
      el.innerHTML = '<header class="dk-top" id="dk-top"></header><div class="dk-stage" id="dk-stage"><div class="dk-paper" id="dk-paper"><canvas id="dk-c0"></canvas><canvas id="dk-c1"></canvas><div class="dk-sync" id="dk-sync" hidden>' + esc(t('dSyncing')) + '</div></div></div><footer class="dk-bar" id="dk-bar"></footer><input type="file" id="dk-file" accept="image/*" hidden>';
      window.addEventListener('resize', deskFit);
      bindPaper();
      $('#dk-file').onchange = function () { var f = this.files && this.files[0]; this.value = ''; if (f) addPhoto(f); };
    }
    deskChrome(); deskFit();
  }
  function deskChrome() {
    var d = D(), el = $('#desk'); if (!d || !el) return;
    var host = CALL.host === me().id, chat = C.S.byId[CALL.chat], ids = people();
    var tools = ((d.zoom || 1) > 1 ? [['hand', 'dMove']] : []).concat([['pen', 'dPen'], ['hi', 'dHi'], ['line', 'dLine'], ['arrow', 'dArrow'], ['rect', 'dRect'], ['circle', 'dCircle'], ['text', 'dText'], ['eraser', 'dEraser'], ['laser', 'dLaser']]);
    var draw = canDraw();
    $('#dk-top').innerHTML = '<button class="cb-ic" id="dk-close" aria-label="' + esc(t('dClose')) + '">' + ic('min') + '</button><div class="dk-ttl"><b>' + esc(t('dLive')) + '</b><small>' + esc(t('dLite')) + '</small></div>' +
      '<div class="dk-ppl">' + ids.slice(0, 5).map(function (u) { var p = u === me().id ? me() : person(u); return '<span class="dk-pp" data-lv="' + esc(u) + '" title="' + esc(p.name || '') + '">' + C.avatar(p.id ? p : { id: u, name: '?' }, 28) + '</span>'; }).join('') + '</div>' +
      '<button class="cb-ic" id="dk-zoom" aria-label="zoom">' + ic((d.zoom || 1) > 1 ? 'zoomOut' : 'zoomIn') + '</button><span class="cq ' + CALL.q + '"><i></i><i></i><i></i></span><button class="cb-ic' + (CALL.muted ? ' on' : '') + '" id="dk-mute">' + ic(CALL.muted ? 'micOff' : 'mic') + '</button><button class="cb-ic end" id="dk-end">' + ic('phoneX') + '</button>';
    $('#dk-close').onclick = function () { closeDesk(); CALL.ui = 'mini'; render(); };
    $('#dk-mute').onclick = function () { toggleMute(); deskChrome(); };
    $('#dk-zoom').onclick = function () { d.zoom = (d.zoom || 1) > 1 ? 1 : 2; if (d.zoom === 1 && d.tool === 'hand') d.tool = 'pen'; deskChrome(); deskFit(); };
    $('#dk-end').onclick = function () { leave(); };
    var pages = '<div class="dk-pages">' + d.pages.map(function (p, i) { return '<button class="dk-pg' + (i === d.cur ? ' on' : '') + (!host && i === d.hostCur ? ' hostpg' : '') + '" data-pg="' + i + '">' + (i + 1) + '</button>'; }).join('') + (host ? '<button class="dk-pg add" id="dk-np" aria-label="' + esc(t('dNewPage')) + '">' + ic('plus') + '</button>' : '') + '</div>';
    var tb = draw ? '<div class="dk-tools">' + tools.map(function (x) { return '<button class="dk-t' + (d.tool === x[0] ? ' on' : '') + '" data-tool="' + x[0] + '" title="' + esc(t(x[1])) + '" aria-label="' + esc(t(x[1])) + '">' + ic(x[0]) + '</button>'; }).join('') +
      '<span class="dk-sep"></span>' + COLORS.map(function (c) { return '<button class="dk-col' + (d.color === c ? ' on' : '') + '" data-col="' + c + '" style="--c:' + c + '" aria-label="' + c + '"></button>'; }).join('') +
      '<span class="dk-sep"></span>' + [2, 4, 8].map(function (w) { return '<button class="dk-w' + (d.width === w ? ' on' : '') + '" data-w="' + w + '"><i style="width:' + (w + 2) + 'px;height:' + (w + 2) + 'px"></i></button>'; }).join('') +
      '<span class="dk-sep"></span><button class="dk-t" id="dk-undo" title="' + esc(t('dUndo')) + '">' + ic('undo') + '</button>' + (host ? '<button class="dk-t" id="dk-clr" title="' + esc(t('dClear')) + '">' + ic('trash') + '</button><button class="dk-t" id="dk-photo" title="' + esc(t('dPhoto')) + '">' + ic('img') + '</button><button class="dk-t" id="dk-bgb" title="' + esc(t('dBg')) + '">' + ic('paper') + '</button>' : '') + '</div>'
      : '<div class="dk-ro">✍️ ' + esc(t('dReadOnly')) + '</div>';
    var opts = host ? '<label class="dk-sw"><input type="checkbox" id="dk-all"' + (d.all ? ' checked' : '') + '><i></i>' + ic('users') + '<span>' + esc(t('dAllow')) + '</span></label><button class="dk-save" id="dk-save">' + ic('send') + '<span>' + esc(t('dSave')) + '</span></button>'
      : '<label class="dk-sw"><input type="checkbox" id="dk-fol"' + (d.follow ? ' checked' : '') + '><i></i><span>' + esc(t('dFollow')) + '</span></label>';
    $('#dk-bar').innerHTML = pages + tb + '<div class="dk-opts">' + opts + '</div>';
    $$('[data-pg]').forEach(function (b) { b.onclick = function () { goPage(+b.getAttribute('data-pg')); }; });
    $$('[data-tool]').forEach(function (b) { b.onclick = function () { d.tool = b.getAttribute('data-tool'); deskChrome(); }; });
    $$('[data-col]').forEach(function (b) { b.onclick = function () { d.color = b.getAttribute('data-col'); if (d.tool === 'eraser' || d.tool === 'laser') d.tool = 'pen'; deskChrome(); }; });
    $$('[data-w]').forEach(function (b) { b.onclick = function () { d.width = +b.getAttribute('data-w'); deskChrome(); }; });
    var np = $('#dk-np'); if (np) np.onclick = function () { var p = newPage(d.pages[d.cur].bg.t === 'img' ? { t: 'lines' } : { t: d.pages[d.cur].bg.t }); d.pages.splice(d.cur + 1, 0, p); deskOp({ op: 'np', page: p, at: d.cur + 1 }); goPage(d.cur + 1); };
    var un = $('#dk-undo'); if (un) un.onclick = undo;
    var cl = $('#dk-clr'); if (cl) cl.onclick = function () { var pg = d.pages[d.cur]; pg.items = []; deskOp({ op: 'clr', pg: pg.id }); drawPage(); };
    var ph = $('#dk-photo'); if (ph) ph.onclick = function () { $('#dk-file').click(); };
    var bgb = $('#dk-bgb'); if (bgb) bgb.onclick = bgMenu;
    var al = $('#dk-all'); if (al) al.onchange = function () { d.all = this.checked; deskOp({ op: 'perm', all: d.all }); };
    var fo = $('#dk-fol'); if (fo) fo.onchange = function () { d.follow = this.checked; if (d.follow) { d.cur = Math.min(d.hostCur, d.pages.length - 1); drawPage(); deskChrome(); } };
    var sv = $('#dk-save'); if (sv) sv.onclick = savePage;
    $('#dk-sync').hidden = d.synced;
    $('#dk-paper').classList.toggle('ro', !draw);
    $('#dk-paper').setAttribute('data-tool', draw ? d.tool : 'none');
    var portrait = window.innerHeight > window.innerWidth * 1.15 && window.innerWidth < 700, hint = $('#dk-rot');
    if (portrait && !hint && !d.rotSeen) { hint = document.createElement('div'); hint.id = 'dk-rot'; hint.className = 'dk-rot'; hint.innerHTML = ic('rotate') + '<span>' + esc(t('dRotate')) + '</span><button aria-label="ok">' + ic('x') + '</button>'; $('#dk-stage').appendChild(hint); hint.querySelector('button').onclick = function () { d.rotSeen = 1; hint.remove(); }; }
    if (!portrait && hint) hint.remove();
  }
  function goPage(i) {
    var d = D(); if (!d) return; d.cur = Math.max(0, Math.min(i, d.pages.length - 1));
    if (CALL.host === me().id) deskOp({ op: 'pg', i: d.cur }); else if (d.cur !== d.hostCur) d.follow = false;
    drawPage(); deskChrome();
  }
  function bgMenu() {
    var d = D(); C.UI.menu([['blank', 'dBlank'], ['lines', 'dLines'], ['grid', 'dGrid'], ['dots', 'dDots']].map(function (x) { return { ic: 'paper', t: t(x[1]), act: function () { var pg = d.pages[d.cur]; pg.bg = { t: x[0] }; deskOp({ op: 'bg', pg: pg.id, bg: pg.bg }); drawPage(); } }; }), (function () { var r = $('#dk-bgb').getBoundingClientRect(); return { x: r.left, y: r.top - 200 }; })());
  }
  function undo() {
    var d = D(), pg = d.pages[d.cur], mine = pg.items.filter(function (x) { return x.by === me().id; }), last = mine[mine.length - 1];
    if (!last) return; pg.items = pg.items.filter(function (x) { return x !== last; }); deskOp({ op: 'del', pg: pg.id, ids: [last.id] }); drawPage();
  }

  /* sizing: the paper keeps 16:10 and fills what it can */
  var scale = 1;
  function deskFit() {
    var st = $('#dk-stage'), pp = $('#dk-paper'); if (!st || !pp) return;
    var r = st.getBoundingClientRect(), z = (D() && D().zoom) || 1, w = Math.min(r.width - 12, (r.height - 12) * W / H) * z, h = w * H / W;
    st.classList.toggle('zoomed', z > 1);
    pp.style.width = w + 'px'; pp.style.height = h + 'px'; scale = w / W;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    ['#dk-c0', '#dk-c1'].forEach(function (s) { var c = $(s); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; c.getContext('2d').setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0); });
    drawPage(); drawLive();
  }
  function imgFor(bg, cb) {
    var d = D(); if (!bg || bg.t !== 'img') return null;
    var e = d.imgs[bg.path]; if (e) return e.ok ? e.img : null;
    e = d.imgs[bg.path] = { ok: false, img: new Image() }; e.img.crossOrigin = 'anonymous';
    var setSrc = function (u) { e.img.onload = function () { e.ok = true; drawPage(); if (cb) cb(); }; e.img.src = u; };
    if (bg.local) setSrc(bg.local); else DB.mediaUrl(bg.path).then(function (u) { if (u) setSrc(u); }).catch(function () {});
    return null;
  }
  function paperBg(x, bg) {
    x.fillStyle = '#FFFEF9'; x.fillRect(0, 0, W, H);
    if (bg.t === 'lines') { x.strokeStyle = 'rgba(47,111,228,.22)'; x.lineWidth = 2; for (var y = 110; y < H; y += 64) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.strokeStyle = 'rgba(229,72,77,.35)'; x.beginPath(); x.moveTo(120, 0); x.lineTo(120, H); x.stroke(); }
    if (bg.t === 'grid') { x.strokeStyle = 'rgba(47,111,228,.16)'; x.lineWidth = 1.5; for (var gx = 0; gx <= W; gx += 50) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); } for (var gy = 0; gy <= H; gy += 50) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); } }
    if (bg.t === 'dots') { x.fillStyle = 'rgba(0,0,0,.22)'; for (var dx = 40; dx < W; dx += 40) for (var dy = 40; dy < H; dy += 40) { x.beginPath(); x.arc(dx, dy, 2, 0, 6.3); x.fill(); } }
    if (bg.t === 'img') { var im = imgFor(bg); if (im) { var s = Math.min(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); } }
  }
  function drawItem(x, it) {
    x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = it.c; x.fillStyle = it.c; x.lineWidth = it.w;
    var p = it.p || [];
    if (it.k === 'hi') { x.globalAlpha = .32; x.lineWidth = it.w * 4; x.lineCap = 'square'; }
    if (it.k === 'pen' || it.k === 'hi') {
      x.beginPath();
      if (p.length === 2) { x.arc(p[0], p[1], x.lineWidth / 2, 0, 6.3); x.fill(); }
      else { x.moveTo(p[0], p[1]); for (var i = 2; i < p.length - 2; i += 2) { var mx = (p[i] + p[i + 2]) / 2, my = (p[i + 1] + p[i + 3]) / 2; x.quadraticCurveTo(p[i], p[i + 1], mx, my); } if (p.length >= 4) x.lineTo(p[p.length - 2], p[p.length - 1]); x.stroke(); }
    } else if (it.k === 'line' || it.k === 'arrow') {
      x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[2], p[3]); x.stroke();
      if (it.k === 'arrow') { var a = Math.atan2(p[3] - p[1], p[2] - p[0]), L = 14 + it.w * 3; x.beginPath(); x.moveTo(p[2], p[3]); x.lineTo(p[2] - L * Math.cos(a - .45), p[3] - L * Math.sin(a - .45)); x.lineTo(p[2] - L * Math.cos(a + .45), p[3] - L * Math.sin(a + .45)); x.closePath(); x.fill(); }
    } else if (it.k === 'rect') { x.strokeRect(Math.min(p[0], p[2]), Math.min(p[1], p[3]), Math.abs(p[2] - p[0]), Math.abs(p[3] - p[1])); }
    else if (it.k === 'circle') { x.beginPath(); x.ellipse((p[0] + p[2]) / 2, (p[1] + p[3]) / 2, Math.abs(p[2] - p[0]) / 2, Math.abs(p[3] - p[1]) / 2, 0, 0, 6.3); x.stroke(); }
    else if (it.k === 'text') { x.font = '600 ' + it.s + 'px Manrope, system-ui, sans-serif'; x.textBaseline = 'top'; String(it.txt).split('\n').forEach(function (ln, i) { x.fillText(ln, p[0], p[1] + i * it.s * 1.25); }); }
    x.restore();
  }
  function drawPage() {
    var d = D(), c = $('#dk-c0'); if (!d || !c) return; var x = c.getContext('2d'), pg = d.pages[d.cur]; if (!pg) return;
    paperBg(x, pg.bg); pg.items.forEach(function (it) { drawItem(x, it); });
  }
  function drawLive() {
    var d = D(), c = $('#dk-c1'); if (!d || !c) return; var x = c.getContext('2d'), pg = d.pages[d.cur];
    x.clearRect(0, 0, W, H);
    Object.keys(d.live).forEach(function (k) { var L = d.live[k]; if (pg && L.pg === pg.id) drawItem(x, L); });
    if (draft) drawItem(x, draft);
    var tnow = now(), any = false;
    Object.keys(d.ptrs).forEach(function (u) {
      var P = d.ptrs[u]; if (!pg || P.pg !== pg.id || tnow - P.at > 1800) return; any = true;
      P.trail.forEach(function (q, i) { var age = (tnow - q[2]) / 700; if (age > 1) return; x.beginPath(); x.fillStyle = 'rgba(255,40,60,' + (.35 * (1 - age)) + ')'; x.arc(q[0], q[1], 6 + i * .6, 0, 6.3); x.fill(); });
      x.save(); x.shadowColor = '#FF2A3C'; x.shadowBlur = 24; x.fillStyle = '#FF3B4E'; x.beginPath(); x.arc(P.x, P.y, 11, 0, 6.3); x.fill(); x.restore();
      var nm = first((u === me().id ? me() : person(u)).name); x.font = '700 22px Manrope, sans-serif'; x.fillStyle = 'rgba(0,0,0,.6)'; x.fillText(nm, P.x + 16, P.y + 14);
    });
    if (any) { cancelAnimationFrame(liveRaf); liveRaf = requestAnimationFrame(drawLive); }
  }
  var liveRaf = 0, draft = null;

  /* drawing with a finger, a pen or a mouse */
  function bindPaper() {
    var pp = $('#dk-paper'), cur = null, lastSent = 0;
    function pt(e) { var r = pp.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)]; }
    function uid() { return me().id.slice(0, 4) + Math.random().toString(36).slice(2, 8); }
    pp.addEventListener('pointerdown', function (e) {
      var d = D(); if (!d || !canDraw() || cur || !e.isPrimary || d.tool === 'hand') return; e.preventDefault(); pp.setPointerCapture(e.pointerId);
      var p = pt(e), pg = d.pages[d.cur], tool = d.tool;
      if (tool === 'text') { textAt(p); return; }
      if (tool === 'eraser') { cur = { erase: true }; eraseAt(p); return; }
      if (tool === 'laser') { cur = { laser: true }; laser(p); return; }
      cur = { id: uid(), k: tool, c: d.color, w: tool === 'hi' ? d.width * 1.5 : d.width, p: tool === 'pen' || tool === 'hi' ? [p[0], p[1]] : [p[0], p[1], p[0], p[1]], by: me().id, pg: pg.id, sent: 0 };
      draft = cur; drawLive();
    });
    pp.addEventListener('pointermove', function (e) {
      var d = D(); if (!d) return; var p = pt(e);
      if (!cur) { return; }
      if (cur.erase) { eraseAt(p); return; }
      if (cur.laser) { laser(p); return; }
      if (cur.k === 'pen' || cur.k === 'hi') { var n = cur.p.length; if (Math.abs(cur.p[n - 2] - p[0]) + Math.abs(cur.p[n - 1] - p[1]) < 3) return; cur.p.push(p[0], p[1]);
        if (now() - lastSent > 100) { lastSent = now(); deskOp({ op: 'sp', id: cur.id, pg: cur.pg, k: cur.k, c: cur.c, w: cur.w, p: cur.p.slice(cur.sent) }); cur.sent = cur.p.length; } }
      else { cur.p[2] = p[0]; cur.p[3] = p[1]; }
      drawLive();
    });
    function up() {
      var d = D(); if (!cur || !d) { cur = null; return; }
      if (cur.erase || cur.laser) { cur = null; return; }
      var it = { id: cur.id, k: cur.k, c: cur.c, w: cur.w, p: cur.p, by: cur.by }, pg = d.pages.filter(function (x) { return x.id === cur.pg; })[0];
      if ((it.k !== 'pen' && it.k !== 'hi') && Math.abs(it.p[2] - it.p[0]) + Math.abs(it.p[3] - it.p[1]) < 6) { cur = null; draft = null; drawLive(); return; }
      if (pg) { pg.items.push(it); deskOp({ op: 'add', pg: pg.id, it: it }); }
      cur = null; draft = null; drawPage(); drawLive();
    }
    pp.addEventListener('pointerup', up); pp.addEventListener('pointercancel', up);
    function laser(p) { var d = D(), pg = d.pages[d.cur]; d.ptrs[me().id] = { x: p[0], y: p[1], pg: pg.id, at: now(), trail: ((d.ptrs[me().id] || {}).trail || []).concat([[p[0], p[1], now()]]).slice(-14) }; deskOp({ op: 'ptr', x: p[0], y: p[1], pg: pg.id }); drawLive(); }
    function eraseAt(p) {
      var d = D(), pg = d.pages[d.cur], host = CALL.host === me().id, hit = [];
      pg.items.forEach(function (it) { if (!host && it.by !== me().id) return; if (near(it, p)) hit.push(it.id); });
      if (!hit.length) return; pg.items = pg.items.filter(function (x) { return hit.indexOf(x.id) < 0; }); deskOp({ op: 'del', pg: pg.id, ids: hit }); drawPage();
    }
    function textAt(p) {
      var d = D(), pg = d.pages[d.cur], r = pp.getBoundingClientRect(), box = document.createElement('textarea');
      box.className = 'dk-input'; box.rows = 1; box.placeholder = t('dTextQ'); box.style.left = (p[0] / W * r.width) + 'px'; box.style.top = (p[1] / H * r.height) + 'px'; box.style.color = d.color; box.style.fontSize = Math.max(14, (20 + d.width * 6) * scale) + 'px';
      pp.appendChild(box); setTimeout(function () { box.focus(); }, 30);
      var done = false; function fin() { if (done) return; done = true; var v = box.value.trim(); box.remove(); if (!v) return; var it = { id: uid(), k: 'text', c: d.color, w: 1, s: 20 + d.width * 6, txt: v.slice(0, 400), p: p, by: me().id }; pg.items.push(it); deskOp({ op: 'add', pg: pg.id, it: it }); drawPage(); }
      box.addEventListener('blur', fin); box.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); fin(); } if (e.key === 'Escape') { box.value = ''; fin(); } });
    }
  }
  function near(it, p) {
    var r = 18 + (it.w || 2) * 2, q = it.p;
    if (it.k === 'text') { var lines = String(it.txt).split('\n'), wd = Math.max.apply(null, lines.map(function (l) { return l.length; })) * it.s * .55, ht = lines.length * it.s * 1.25; return p[0] >= q[0] - 10 && p[0] <= q[0] + wd && p[1] >= q[1] - 10 && p[1] <= q[1] + ht; }
    if (it.k === 'pen' || it.k === 'hi') { for (var i = 0; i < q.length; i += 2) if (Math.abs(q[i] - p[0]) < r && Math.abs(q[i + 1] - p[1]) < r) return true; return false; }
    var segs = it.k === 'rect' || it.k === 'circle' ? [[q[0], q[1], q[2], q[1]], [q[2], q[1], q[2], q[3]], [q[2], q[3], q[0], q[3]], [q[0], q[3], q[0], q[1]]] : [[q[0], q[1], q[2], q[3]]];
    return segs.some(function (s) { var dx = s[2] - s[0], dy = s[3] - s[1], l2 = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / l2)), x = s[0] + k * dx - p[0], y = s[1] + k * dy - p[1]; return x * x + y * y < r * r; });
  }
  /* a photo of the textbook page or the worksheet becomes the paper: squeezed to ~150 KB before it leaves the phone */
  async function addPhoto(file) {
    var d = D(); if (!d || !CALL) return;
    C.toast(t('dUploading'));
    try {
      var u0 = URL.createObjectURL(file), img = await new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = u0; });
      var s = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
      var blob = await new Promise(function (ok) { cv.toBlob(ok, 'image/webp', .74); });
      var path = await DB.upload(CALL.chat, blob, 'webp', 'image/webp');
      var p = newPage({ t: 'img', path: path, w: w, h: h }); d.imgs[path] = { ok: true, img: img };
      d.pages.splice(d.cur + 1, 0, p); deskOp({ op: 'np', page: p, at: d.cur + 1 }); goPage(d.cur + 1);
    } catch (e) { C.toast(C.errText(e)); }
  }
  async function savePage() {
    var d = D(); if (!d) return; var chat = C.S.byId[CALL.chat]; if (!chat) return;
    try {
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d'), pg = d.pages[d.cur];
      paperBg(x, pg.bg); pg.items.forEach(function (it) { drawItem(x, it); });
      var blob = await new Promise(function (ok) { cv.toBlob(ok, 'image/webp', .86); });
      var path = await DB.upload(chat.id, blob, 'webp', 'image/webp');
      C.post(chat, 'image', '🎓 ' + t('callLesson') + ' · ' + t('dPage') + ' ' + (d.cur + 1), { path: path, w: W, h: H });
      C.toast(t('dSaved'));
    } catch (e) { C.toast(C.errText(e)); }
  }

  /* ---------------- the call card in the chat ---------------- */
  function draw(g, el) {
    var st = cstate(g), live = !st.ended, mine = g.created_by === me().id, inIt = CALL && CALL.gid === g.id;
    var lesson = st.mode === 'lesson', icon = lesson ? '🎓' : '📞', dur = st.t0 ? mmss((st.ended || now()) - st.t0) : '';
    var txt = live ? t('ongoing') + (st.active.length > 1 ? ' · ' + tf('inCall', { n: st.active.length }) : '') : !st.answered ? (mine ? (Object.keys(st.declined).length ? t('declined') : t('noAnswer')) : t('missed')) : (lesson ? t('lessonEnded') : t('callEnded')) + (dur ? ' · ' + dur : '');
    el.innerHTML = '<div class="callcard' + (live ? ' live' : '') + (!live && !st.answered ? ' miss' : '') + '"><span class="cc-ic">' + icon + '</span><span class="cc-t"><b>' + esc(lesson ? t('callLesson') : t('callVoice')) + '</b><small>' + esc(txt) + '</small></span>' +
      (live && !inIt ? '<button class="cc-b" data-cjoin="1">' + esc(t('join')) + '</button>' : inIt ? '<button class="cc-b ghost" data-copen="1">' + esc(t('ongoing')) + '</button>' : '') + '</div>';
    var j = el.querySelector('[data-cjoin]'); if (j) j.onclick = function (e) { e.stopPropagation(); joinCall(g); };
    var o = el.querySelector('[data-copen]'); if (o) o.onclick = function (e) { e.stopPropagation(); expand(); };
  }
  function btn(c) { if (!c || c.kind === 'channel' || c.kind === 'saved' || !rtcOk()) return ''; return '<button class="ib" id="b-call" title="' + esc(t('callVoice')) + '" aria-label="' + esc(t('callVoice')) + '">' + ic('phone') + '</button>'; }
  function bind(c) {
    var b = document.getElementById('b-call'); if (!b) return;
    b.onclick = function () {
      var r = b.getBoundingClientRect();
      C.UI.menu([{ ic: 'mic', t: t('callVoice'), act: function () { startCall(c, 'voice'); } }, { ic: 'book', t: t('callLesson') + ' — ' + t('callLessonP'), act: function () { startCall(c, 'lesson'); } }], { x: r.right - 260, y: r.bottom + 4 });
    };
  }
  function onGame(g) {
    if (!g || g.type !== 'call') return;
    C.S.games[g.id] = g;
    var st = cstate(g);
    if (CALL && CALL.gid === g.id && st.ended) { leave(true); return; }
    if (RING && RING.gid === g.id && (st.ended || st.joined[me().id] || st.declined[me().id])) stopRing();
    if (g.created_by !== me().id && !st.ended) incoming(g);
  }
  window.ClivoCall = {
    init: function (core) {
      C = core; DB = core.DB;
      C.UI.addIcons({ mic: ICON.mic, phone: ICON.phone });
      DB.on('game', onGame);
      setInterval(function () { $$('.callcard.live').forEach(function (el) { var box = el.parentNode, gid = box && box.getAttribute('data-game'); if (gid && C.S.games[gid]) draw(C.S.games[gid], box); }); }, 15000);
    },
    btn: btn, bind: bind, draw: draw, cstate: cstate, active: function () { return CALL; }, start: startCall, join: joinCall
  };
})();
