/* Shaxmat: chess against bots, on one phone, with friends through Clivo; puzzles; a shop of piece sets and boards.
   Saves to localStorage "shaxmat.v1" (and the learner's c-ID through cidsync.js).
   Uses engine.js (rules + search, also in bot.js), pieces.js, board.js, online.js and words.js. */
(function () {
  'use strict';
  var E = window.SXE, PZ = window.SXP, SB = window.SXB, O = window.SXO, KEY = 'shaxmat.v1';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var app = $('#app');

  /* ---------------- saved state ---------------- */
  function blank() { return { v: 1, lang: '', name: '', coins: 0, earned: 0, gift: 0, owned: { sets: ['klassik', 'tekis'], boards: ['yongoq', 'turnir'], cap: ['yoq', 'chang'], win: ['konfetti'], snd: ['yogoch'] }, set: 'klassik', board: 'yongoq', fx: { cap: 'chang', win: 'konfetti', snd: 'yogoch' }, elo: 800, pelo: 1000, stats: { w: 0, d: 0, l: 0 }, bots: {}, hist: [], cur: null, puz: { done: {}, streak: 0, daily: {} }, online: {}, prefs: { sound: 1, haptic: 1, coords: 1, dots: 1, premove: 1, autoQ: 0, anim: 2, eval: 0, rotate: 1 } }; }
  function load() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} if (!s || s.v !== 1) return blank(); var b = blank(); Object.keys(b).forEach(function (k) { if (s[k] == null) s[k] = b[k]; }); s.prefs = Object.assign(b.prefs, s.prefs); s.puz = Object.assign(b.puz, s.puz); s.owned = s.owned || b.owned; ['cap', 'win', 'snd'].forEach(function (k) { if (!s.owned[k]) s.owned[k] = b.owned[k].slice(); }); s.fx = Object.assign({}, b.fx, s.fx); if (!PZ.sets[s.set]) s.set = 'klassik'; if (!PZ.boards[s.board]) s.board = 'yongoq'; return s; }
  function dev() { return !!(window.CliveDev && window.CliveDev.on()); }
  function devOwn(s) { if (!dev()) return s; var o = s.owned; o.sets = PZ.setOrder.slice(); o.boards = PZ.boardOrder.slice(); ['cap', 'win', 'snd'].forEach(function (k) { o[k] = Object.keys(PZ.fx[k]); }); return s; }
  var S = devOwn(load());
  document.addEventListener('clive:dev', function () { location.reload(); });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} document.dispatchEvent(new CustomEvent('cid:changed')); }
  function L() { if (/^[uer]$/.test(S.lang)) return S.lang; var s = {}; try { s = JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}; } catch (e) {} var l = (s.lang || navigator.language || 'uz').slice(0, 2); return l === 'en' ? 'e' : l === 'ru' ? 'r' : 'u'; }
  function t(k) { var w = window.SXW[L()] || window.SXW.u; return w[k] != null ? w[k] : window.SXW.e[k]; }
  function tf(k, o) { return String(t(k)).replace(/\{(\w+)\}/g, function (m, x) { return o[x] != null ? o[x] : m; }); }
  function tx(o) { return o == null ? '' : typeof o === 'string' ? o : (o[L()] || o.e || ''); }
  function today() { return new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); }
  function clockStr(ms) { if (ms == null) return ''; ms = Math.max(0, ms); var s = ms / 1000; if (s < 10) return '0:0' + s.toFixed(1); var m = Math.floor(s / 60); return m + ':' + ('0' + Math.floor(s % 60)).slice(-2); }
  function myName() { var p = null; try { p = JSON.parse(localStorage.getItem('clive.profile') || 'null'); } catch (e) {} return S.name || (p && (p.name || p.first_name)) || t('you'); }
  document.documentElement.lang = { u: 'uz', e: 'en', r: 'ru' }[L()];

  /* ---------------- sound: a wooden tock, a sharper capture, a bell for check ---------------- */
  var ac = null;
  function sfx(kind, pk) {
    if (S.prefs.haptic && navigator.vibrate) try { navigator.vibrate(kind === 'capture' ? 14 : kind === 'bad' ? [20, 40, 20] : kind === 'end' ? [10, 60, 10, 60, 30] : 7); } catch (e) {}
    if (!S.prefs.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var now = ac.currentTime;
      var tock = function (at, f, vol, len) {
        var n = ac.createBufferSource(), buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
        n.buffer = buf; var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 2.2; var g = ac.createGain(); g.gain.value = vol;
        n.connect(bp); bp.connect(g); g.connect(ac.destination); n.start(at);
        var o = ac.createOscillator(), g2 = ac.createGain(); o.frequency.setValueAtTime(f / 5, at); o.frequency.exponentialRampToValueAtTime(f / 9, at + len); g2.gain.setValueAtTime(vol * .5, at); g2.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(g2); g2.connect(ac.destination); o.start(at); o.stop(at + len + .02);
      };
      var bell = function (at, f, len, vol) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol || .12, at + .01); g.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + len + .05); };
      var blip = function (at, f, len, vol, type) { var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * .5, at + len); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + len + .02); };
      var pack = pk || (S.fx && S.fx.snd) || 'yogoch', piece = { move: 1, capture: 1, castle: 1, check: 1 }[kind];
      if (piece && pack === 'tosh') {
        var clack = function (at, f, v) { tock(at, f, v, .035); bell(at, f * 1.9, .05, .035); };
        if (kind === 'move') clack(now, 2600, 1); else if (kind === 'capture') { clack(now, 3000, 1.2); clack(now + .045, 2200, .9); } else if (kind === 'castle') { clack(now, 2600, .9); clack(now + .08, 2400, .9); } else { clack(now, 2700, 1); bell(now + .02, 1568, .35, .07); }
      } else if (piece && pack === 'retro') {
        if (kind === 'move') blip(now, 660, .06, .05); else if (kind === 'capture') { blip(now, 880, .05, .05); blip(now + .06, 440, .09, .05); } else if (kind === 'castle') { blip(now, 523, .05, .04); blip(now + .07, 784, .07, .04); } else { [523, 659, 784].forEach(function (f, i) { blip(now + i * .06, f, .08, .04); }); }
      } else if (piece && pack === 'shisha') {
        if (kind === 'move') { bell(now, 2637, .25, .05); bell(now, 3951, .18, .025); } else if (kind === 'capture') { bell(now, 3136, .3, .06); bell(now + .05, 2093, .35, .05); } else if (kind === 'castle') { bell(now, 2637, .2, .05); bell(now + .09, 2349, .25, .05); } else { bell(now, 1760, .5, .07); bell(now + .03, 2637, .45, .05); }
      }
      else if (kind === 'move') tock(now, 1500, .9, .07);
      else if (kind === 'capture') { tock(now, 1900, 1.1, .06); tock(now + .05, 1100, .8, .08); }
      else if (kind === 'castle') { tock(now, 1500, .8, .06); tock(now + .09, 1300, .8, .06); }
      else if (kind === 'check') { tock(now, 1600, .8, .06); bell(now + .02, 1320, .35, .08); bell(now + .02, 1980, .3, .05); }
      else if (kind === 'end') [523, 659, 784, 1046].forEach(function (f, i) { bell(now + i * .11, f, .5, .1); });
      else if (kind === 'bad') { bell(now, 220, .25, .1); bell(now + .12, 196, .3, .1); }
      else if (kind === 'ok') { bell(now, 880, .2, .08); bell(now + .08, 1320, .3, .08); }
      else if (kind === 'coin') [1320, 1760].forEach(function (f, i) { bell(now + i * .07, f, .25, .07); });
      else if (kind === 'tick') bell(now, 1500, .05, .03);
    } catch (e) {}
  }

  /* ---------------- bots ---------------- */
  var BOTS = [{ e: '🐱', c: '#F5A3C7', elo: 400 }, { e: '🧒', c: '#6FC8FF', elo: 600 }, { e: '🎓', c: '#9B7BFF', elo: 800 }, { e: '🫖', c: '#3DDC97', elo: 1000 }, { e: '🧔', c: '#F5C04A', elo: 1200 }, { e: '👨‍🏫', c: '#FF9B3D', elo: 1500 }, { e: '🐺', c: '#8892A8', elo: 1800 }, { e: '🔭', c: '#E9B44C', elo: 2100 }];
  function botName(i) { return t('bots')[i][0]; }
  function botLine(i) { return t('bots')[i][1]; }
  function botCoins(i) { return 15 + 10 * i; }
  var TCS = [null, [1, 0], [3, 2], [5, 3], [10, 0], [15, 10]];
  function tcLabel(tc) { return tc ? tc[0] + '+' + tc[1] : '∞'; }
  /* the engine thinks in two workers: one plays, one evaluates */
  function Worker2() { var w = null, id = 0, waits = {}; return { ask: function (q) { if (!w) { w = new Worker('bot.js?v=2'); w.onmessage = function (e) { var f = waits[e.data.id]; delete waits[e.data.id]; if (f) f(e.data); }; } q.id = ++id; return new Promise(function (ok) { waits[q.id] = ok; w.postMessage(q); }); }, stop: function () { if (w) { w.terminate(); w = null; waits = {}; } } }; }
  var BOT = Worker2(), EVAL = Worker2();

  /* ---------------- coins ---------------- */
  function addCoins(n, why) {
    if (!n) return; S.coins += n; S.earned = (S.earned || 0) + n; save();
    var el = $('#coins'); if (el) { $('b', el).textContent = S.coins; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    if (why) toast('🪙 ' + tf('coinsWon', { n: n }));
    sfx('coin');
  }
  function coinPill() { return '<a class="coins" id="coins" href="#shop"><i>🪙</i><b>' + S.coins + '</b></a>'; }

  /* ---------------- routing ---------------- */
  var view = {}, cleanup = null;
  function leave() { $$('.sheet-bg').forEach(function (d) { d.remove(); }); if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } }
  function route() {
    leave();
    var h = (location.hash || '#home').slice(1), m;
    if (!S.gift) return welcome();
    if ((m = /^g\/([\w-]+)$/.exec(h))) return onlineGame(m[1]);
    if (h === 'bots') return botsScreen();
    if (h === 'local') return localSetup();
    if (h === 'analysis') return analysisScreen(view.ana);
    if (h === 'online') return onlineHub();
    if (h === 'puzzles') return puzzlesScreen();
    if (h === 'shop') return shopScreen();
    if (h === 'me') return meScreen();
    if (h === 'play') return S.cur ? resumeGame() : homeScreen();
    if ((m = /^review\/(\d+)$/.exec(h))) return reviewGame(+m[1]);
    return homeScreen();
  }
  window.addEventListener('hashchange', route);
  var TABS = [['home', 'play', '<path d="M8 20h8M9.5 17h5l.6-3.5c1.6-1 2.9-2.8 2.9-5A4.9 4.9 0 0 0 13 3.6c-1.3 0-2.4.5-3.2 1.3L6 8.5l1.7 1.7 2.3-1.3-.5 2.3c-.6 1.2-1.4 2.7-1.4 3.7z"/>'], ['puzzles', 'puzzles', '<path d="M10 3h4v3a2 2 0 1 0 4 0h3v5h-2a2 2 0 1 0 0 4h2v6h-6v-2a2 2 0 1 0-4 0v2H3v-6h2a2 2 0 1 0 0-4H3V6h7z"/>'], ['shop', 'shop', '<path d="M4 8h16l-1.3 11.2a2 2 0 0 1-2 1.8H7.3a2 2 0 0 1-2-1.8zM8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/>'], ['me', 'me', '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.4-3.6 4.3-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/>']];
  function shell(tab, inner, cls) {
    app.className = 'app'; delete document.documentElement.dataset.clivo;
    app.innerHTML = '<header class="top"><a class="brand" href="#home">' + LOGO + '<b>Shaxmat</b></a>' + coinPill() + '</header><main class="scr ' + (cls || tab) + ' in">' + inner + '</main>' +
      '<nav class="tabs">' + TABS.map(function (x) { return '<a href="#' + x[0] + '"' + (tab === x[0] ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + x[2] + '</svg><span>' + esc(t(x[1])) + '</span></a>'; }).join('') + '</nav>';
    window.scrollTo(0, 0);
  }
  var LOGO = '<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lg1" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#F6D27A"/><stop offset="1" stop-color="#B9822A"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="#16130E"/><rect x="2" y="2" width="60" height="60" rx="14" fill="none" stroke="url(#lg1)" stroke-opacity=".5"/><path d="M21 52c-.3-5 .1-8.6 2.8-12.2 1.8-2.4 3.1-4.3 2.4-6.5-2.4 1.3-5 2.7-7.8 2.8-3.4.1-6.3-2.1-6-5.4.2-2.4 2.2-4.5 4.7-7.9 3.1-4.2 6.3-8 11-10.8l1.6-5 3.2 3.4 3.2-4.9 2 4.8c5.8 3.3 9.9 10.2 9.8 19.6-.1 8-3 14.7-3.6 22.6z" fill="url(#lg1)"/><circle cx="29.5" cy="20.5" r="1.8" fill="#16130E"/><rect x="16" y="53" width="34" height="5" rx="2" fill="url(#lg1)"/></svg>';

  /* ---------------- small UI pieces ---------------- */
  var tt = 0;
  function toast(s) { var el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = s; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 2400); }
  function sheet(html, cls) {
    var d = document.createElement('div'); d.className = 'sheet-bg'; d.innerHTML = '<div class="sheet ' + (cls || '') + '" role="dialog" aria-modal="true"><i class="grab"></i>' + html + '</div>';
    document.body.appendChild(d); requestAnimationFrame(function () { d.classList.add('on'); });
    d.addEventListener('click', function (e) { if (e.target === d) closeSheet(d); });
    return d;
  }
  function closeSheet(d) { if (!d) return; d.classList.remove('on'); setTimeout(function () { d.remove(); }, 260); }
  function ask(title, text, okL, danger) {
    return new Promise(function (ok) {
      var d = sheet('<h3>' + esc(title) + '</h3>' + (text ? '<p class="sub">' + esc(text) + '</p>' : '') + '<div class="row2"><button class="btn" data-a="0">' + esc(t('cancel')) + '</button><button class="btn ' + (danger ? 'danger' : 'pri') + '" data-a="1">' + esc(okL || t('yes')) + '</button></div>', 'small');
      $$('[data-a]', d).forEach(function (b) { b.onclick = function () { closeSheet(d); ok(b.getAttribute('data-a') === '1'); }; });
      d.addEventListener('click', function (e) { if (e.target === d) ok(false); });
    });
  }
  function avatar(o) { return '<span class="av" style="--c:' + (o.c || '#555') + '">' + (o.e ? '<i>' + o.e + '</i>' : esc((o.n || '?').slice(0, 1).toUpperCase())) + '</span>'; }
  function miniFor(fen, o) { return SB.mini(fen, Object.assign({ set: S.set, board: S.board }, o || {})); }

  /* ---------------- welcome: 200 coins to start ---------------- */
  function welcome() {
    app.className = 'app solo';
    app.innerHTML = '<section class="welcome"><div class="wboard">' + miniFor('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', { last: ['b8', 'c6'] }) + '</div>' + LOGO +
      '<h1>' + esc(t('welcomeH')) + '</h1><p>' + esc(t('welcomeP')) + '</p><div class="seg">' + [['u', 'O‘zbekcha'], ['e', 'English'], ['r', 'Русский']].map(function (l) { return '<button data-l="' + l[0] + '" class="' + (L() === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; }).join('') + '</div>' +
      '<button class="btn pri big" id="wgo"><span class="coin-burst">🪙</span> ' + esc(t('gift')) + '</button></section>';
    $$('[data-l]').forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); save(); document.documentElement.lang = { u: 'uz', e: 'en', r: 'ru' }[L()]; welcome(); }; });
    $('#wgo').onclick = function () { S.gift = 1; S.lang = L(); addCoins(200); location.hash = 'home'; route(); };
  }

  /* ---------------- home ---------------- */
  function homeScreen() {
    var D = dailyPuzzle(), dd = S.puz.daily[today()], st = S.stats, n = st.w + st.d + st.l;
    var botStack = BOTS.slice(0, 5).map(function (b, i) { return '<span style="--c:' + b.c + ';--i:' + i + '">' + b.e + '</span>'; }).join('');
    var h = '<section class="hero"><div class="hero-b">' + miniFor(S.cur ? S.cur.fen : 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', S.cur ? { orient: S.cur.my || 'w', last: S.cur.last } : { last: ['e2', 'e4'] }) + '</div><div class="hero-t"><h1>' + esc(t('hero')) + '</h1><p>' + esc(t('heroP')) + '</p>' +
      (S.cur ? '<div class="resume"><small>' + esc(t('resume')) + '</small><b>' + esc(tf('resumeP', { o: S.cur.mode === 'bot' ? botName(S.cur.level) : t('localTitle'), n: Math.floor(S.cur.moves.length / 2) + 1 })) + '</b><div class="row"><a class="btn pri" href="#play">' + esc(t('cont')) + '</a><button class="btn ghost" id="ab">' + esc(t('abandon')) + '</button></div></div>' : '<a class="btn pri big" href="#bots">' + esc(t('play')) + ' →</a>') + '</div></section>' +
      '<section class="modes"><a class="mode bot" href="#bots"><span class="stack">' + botStack + '</span><b>' + esc(t('vsBot')) + '</b><small>' + esc(t('vsBotP')) + '</small></a>' +
      '<a class="mode onl" href="#online"><span class="mi">⚔️</span><b>' + esc(t('online')) + '</b><small>' + esc(t('onlineP')) + '</small></a>' +
      '<a class="mode loc" href="#local"><span class="mi">🤝</span><b>' + esc(t('local')) + '</b><small>' + esc(t('localP')) + '</small></a>' +
      '<a class="mode ana" href="#analysis"><span class="mi">🔬</span><b>' + esc(t('analysis')) + '</b><small>' + esc(t('analysisP')) + '</small></a></section>' +
      '<a class="daily card" href="#puzzles"><div class="dmini">' + miniFor(D.f, { orient: D.f.split(' ')[1] === 'b' ? 'b' : 'w' }) + '</div><div><small>🧩 ' + esc(t('daily')) + '</small><b>' + esc(t(D.k === 'm1' ? 'mate1' : D.k === 'm2' ? 'mate2' : 'tactic')) + '</b><p>' + esc(dd ? t('dailyDone') : t('dailyP')) + '</p><span class="btn ' + (dd ? 'ghost' : 'pri') + ' sm">' + esc(dd ? '✓ ' + t('solved') : t('solve')) + '</span></div></a>' +
      '<section class="statrow"><div><small>' + esc(t('rating')) + '</small><b>' + S.elo + '</b></div><div><small>' + esc(t('prating')) + '</small><b>' + S.pelo + '</b></div><div><small>' + n + ' ' + esc(t('games')) + '</small><b class="wdl"><em class="w">' + st.w + '</em>/<em class="d">' + st.d + '</em>/<em class="l">' + st.l + '</em></b></div></section>' +
      '<h3 class="lab">' + esc(t('recent')) + '</h3>' + histList(5);
    shell('home', h);
    var ab = $('#ab'); if (ab) ab.onclick = async function () { if (await ask(t('abandon') + '?', '', t('abandon'), true)) { S.cur = null; save(); homeScreen(); } };
  }
  function histList(n) {
    if (!S.hist.length) return '<p class="empty">' + esc(t('noGames')) + '</p>';
    return '<div class="hist">' + S.hist.slice(0, n || 50).map(function (g, i) {
      var r = g.res === '1/2-1/2' ? 'd' : (g.res === '1-0') === (g.my === 'w') ? 'w' : 'l';
      return '<a class="hrow" href="#review/' + i + '"><div class="hm">' + miniFor(g.fen, { orient: g.my || 'w' }) + '</div><div class="hi"><b>' + esc(g.opp) + '</b><small>' + (g.op ? esc(g.op) + ' · ' : '') + esc(t('r_' + g.why) || g.why) + ' · ' + Math.ceil(g.moves.length / 2) + ' · ' + esc(new Date(g.at).toLocaleDateString({ u: 'uz', e: 'en', r: 'ru' }[L()], { day: 'numeric', month: 'short' })) + '</small></div><span class="res ' + r + '">' + (r === 'w' ? '+' : r === 'l' ? '−' : '½') + '</span></a>';
    }).join('') + '</div>';
  }

  /* ---------------- choosing a bot ---------------- */
  function botsScreen() {
    var pick = Math.min(S.lastBot != null ? S.lastBot : 2, 7), color = S.lastColor || 'w', tc = S.lastTc != null ? S.lastTc : 0, help = S.lastHelp != null ? S.lastHelp : 1;
    function draw() {
      var b = BOTS[pick], rec = S.bots[pick] || { w: 0, d: 0, l: 0 };
      var h = '<a class="backl" href="#home">← ' + esc(t('back')) + '</a><h2 class="ttl">' + esc(t('chooseBot')) + '</h2>' +
        '<div class="botrail">' + BOTS.map(function (x, i) { var r2 = S.bots[i]; return '<button class="bchip' + (i === pick ? ' on' : '') + (r2 && r2.w ? ' beat' : '') + '" data-b="' + i + '" style="--c:' + x.c + '"><span>' + x.e + '</span><small>' + x.elo + '</small></button>'; }).join('') + '</div>' +
        '<div class="botcard" style="--c:' + b.c + '"><div class="bface">' + b.e + '</div><div class="binfo"><h3>' + esc(botName(pick)) + '</h3><p class="elo">' + b.elo + ' · ' + '★'.repeat(Math.ceil((pick + 1) / 2)) + '<i>' + '★'.repeat(4 - Math.ceil((pick + 1) / 2)) + '</i></p><p class="quote">“' + esc(botLine(pick)) + '”</p><p class="rec">' + rec.w + ' ' + esc(t('wins')) + ' · ' + rec.d + ' ' + esc(t('draws')) + ' · ' + rec.l + ' ' + esc(t('losses')) + '</p></div><span class="bprize">🪙 ' + botCoins(pick) + '<small>' + esc(t('reward')) + '</small></span></div>' +
        '<p class="lab">' + esc(t('color')) + '</p><div class="colors">' + [['w', 'wk', 'white'], ['r', '', 'random'], ['b', 'bk', 'black']].map(function (c) { return '<button data-c="' + c[0] + '" class="' + (color === c[0] ? 'on' : '') + '">' + (c[1] ? '<img alt="" src="' + PZ.img(S.set, c[1]) + '">' : '<span class="half"><img alt="" src="' + PZ.img(S.set, 'wk') + '"><img alt="" src="' + PZ.img(S.set, 'bk') + '"></span>') + '<small>' + esc(t(c[2])) + '</small></button>'; }).join('') + '</div>' +
        '<p class="lab">' + esc(t('time')) + '</p><div class="seg tcs">' + TCS.map(function (x, i) { return '<button data-t="' + i + '" class="' + (tc === i ? 'on' : '') + '">' + (x ? '<b>' + x[0] + '</b><small>+' + x[1] + '</small>' : '<b>∞</b><small>' + esc(t('noClock')) + '</small>') + '</button>'; }).join('') + '</div>' +
        '<label class="tgl"><span><b>' + esc(t('assists')) + '</b><small>' + esc(t('assistsP')) + '</small></span><input type="checkbox" id="hlp"' + (help ? ' checked' : '') + '><i></i></label>' +
        '<button class="btn pri big" id="go">' + esc(t('start')) + ' · ' + esc(botName(pick)) + '</button>';
      shell('home', h, 'bots');
      $$('[data-b]').forEach(function (x) { x.onclick = function () { pick = +x.getAttribute('data-b'); sfx('move'); draw(); var on = $('.bchip.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }; });
      $$('[data-c]').forEach(function (x) { x.onclick = function () { color = x.getAttribute('data-c'); draw(); }; });
      $$('[data-t]').forEach(function (x) { x.onclick = function () { tc = +x.getAttribute('data-t'); draw(); }; });
      $('#hlp').onchange = function () { help = this.checked ? 1 : 0; };
      $('#go').onclick = function () { S.lastBot = pick; S.lastColor = color; S.lastTc = tc; S.lastHelp = help; var my = color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : color; newGame({ mode: 'bot', level: pick, my: my, tc: TCS[tc], help: help }); };
      var on = $('.bchip.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
    }
    draw();
  }
  function localSetup() {
    var tc = 0;
    function draw() {
      shell('home', '<a class="backl" href="#home">← ' + esc(t('back')) + '</a><h2 class="ttl">🤝 ' + esc(t('localTitle')) + '</h2><p class="sub">' + esc(t('localP')) + '</p>' +
        '<div class="localart">' + miniFor('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1') + '</div>' +
        '<p class="lab">' + esc(t('time')) + '</p><div class="seg tcs">' + TCS.map(function (x, i) { return '<button data-t="' + i + '" class="' + (tc === i ? 'on' : '') + '">' + (x ? '<b>' + x[0] + '</b><small>+' + x[1] + '</small>' : '<b>∞</b><small>' + esc(t('noClock')) + '</small>') + '</button>'; }).join('') + '</div>' +
        '<label class="tgl"><span><b>' + esc(t('rotate')) + '</b></span><input type="checkbox" id="rot"' + (S.prefs.rotate ? ' checked' : '') + '><i></i></label><button class="btn pri big" id="go">' + esc(t('start')) + '</button>', 'local');
      $$('[data-t]').forEach(function (x) { x.onclick = function () { tc = +x.getAttribute('data-t'); draw(); }; });
      $('#rot').onchange = function () { S.prefs.rotate = this.checked ? 1 : 0; save(); };
      $('#go').onclick = function () { newGame({ mode: 'local', my: null, tc: TCS[tc] }); };
    }
    draw();
  }

  /* ======================================================================= the game screen */
  var G = null;
  function newGame(o) {
    var tc = o.tc ? { base: o.tc[0] * 60000, inc: o.tc[1] * 1000 } : null;
    S.cur = { mode: o.mode, level: o.level, my: o.my, tc: o.tc || null, help: o.help, startFen: E.Pos.START, moves: [], clock: tc ? { w: tc.base, b: tc.base } : null, hints: 0, undos: 0, fen: E.Pos.START, at: Date.now() };
    save(); location.hash = 'play'; if (location.hash === '#play') route();
  }
  function resumeGame() { playScreen(S.cur); }

  function playScreen(cfg, online) {
    G = { cfg: cfg, mode: cfg.mode, startFen: cfg.startFen || E.Pos.START, moves: (cfg.moves || []).slice(), my: cfg.my, view: null, result: null, online: online || null, evals: {}, turnAt: Date.now(), look: cfg.look || null };
    G.tc = cfg.tc ? { base: cfg.tc[0] * 60000, inc: cfg.tc[1] * 1000 } : null;
    G.clock = cfg.clock ? Object.assign({}, cfg.clock) : G.tc ? { w: G.tc.base, b: G.tc.base } : null;
    rebuild();
    var orient = G.mode === 'local' ? (S.prefs.rotate ? (G.pos.side ? 'b' : 'w') : 'w') : (G.my || 'w');
    app.className = 'app game'; document.documentElement.dataset.clivo = 'off';
    app.innerHTML = '<header class="gtop"><button class="ib" id="gq" aria-label="' + esc(t('back')) + '"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="gt"><b id="gtt"></b><small id="gts"></small></div>' + coinPill() + '</header>' +
      '<main class="arena"><section class="bcol"><div class="pbar" id="ptop"></div><div class="bwrap"><div class="evb" id="evb"' + ((S.prefs.eval || G.mode === 'analysis') && G.mode !== 'online' ? '' : ' hidden') + '><i id="evf"></i><b id="evn"></b></div><div class="board" id="board"></div></div><div class="pbar me" id="pbot"></div></section>' +
      '<aside class="side"><div class="gstat" id="gstat"></div><div class="graph" id="graph" hidden></div><div class="moves" id="moves"></div><div class="nav" id="nav"></div><div class="acts" id="acts"></div></aside></main>';
    G.board = new SB.Board($('#board'), { orient: orient, set: gSet(), board: G.look ? G.look.board : S.board, coords: !!S.prefs.coords, anim: S.prefs.anim,
      canMove: function (c) { return canMove(c); }, targets: targets, onMove: userMove });
    document.documentElement.style.setProperty('--anim', [0, .2, .34, .5][S.prefs.anim] + 's');
    $('#gq').onclick = function () { location.hash = G && G.mode === 'online' ? 'online' : 'home'; };
    paint(false); bars(); actions();
    var iv = setInterval(tick, 100);
    var onKey = function (e) { if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; if (e.key === 'Escape' && G.pre) { G.pre = null; G.board.premove(null); } if (e.key === 'ArrowLeft') nav(-1); else if (e.key === 'ArrowRight') nav(1); else if (e.key === 'Home') nav(-999); else if (e.key === 'End') nav(999); };
    document.addEventListener('keydown', onKey);
    cleanup = function () { clearInterval(iv); document.removeEventListener('keydown', onKey); G = null; };
    if (!G.result) maybeBot();
    if (G.mode === 'bot' && !G.moves.length) say(botLine(G.cfg.level));
  }
  /* online games show the host's pieces and board to both players */
  function gSet() { return G && G.look ? G.look.set : S.set; }
  function okLook(l) { return l && PZ.sets[l.set] ? { set: l.set, board: PZ.boards[l.board] ? l.board : 'yongoq' } : null; }
  /* the other side's moves glide slowly enough to follow */
  var OPP_ANIM = [0, .55, .7, .85];
  function slowNext() {
    if (!G || !G.board || !S.prefs.anim) return; var el = G.board.el, d = OPP_ANIM[S.prefs.anim] || .7;
    el.style.setProperty('--anim', d + 's'); el.classList.add('opp'); clearTimeout(G.slowT);
    G.slowT = setTimeout(function () { el.style.removeProperty('--anim'); el.classList.remove('opp'); }, Math.max(d * 1000 + 80, 1150));
  }
  function rebuild() { G.pos = new E.Pos(G.startFen); G.sans = []; G.moves.forEach(function (u) { var m = G.pos.fromUci(u); if (!m) return; G.sans.push(G.pos.san(m)); G.pos.make(m); }); G.pos.stack = []; }
  function posAt(n) { var p = new E.Pos(G.startFen); for (var i = 0; i < n && i < G.moves.length; i++) { var m = p.fromUci(G.moves[i]); if (m) p.make(m); } p.stack = []; return p; }
  function turnColor() { return G.pos.side ? 'b' : 'w'; }
  function cur() { return G.view == null ? G.pos : posAt(G.view); }
  function preOK() { return S.prefs.premove !== 0 && !G.result && G.view == null && (G.mode === 'bot' || (G.mode === 'online' && G.online.st && G.online.st.started)) && turnColor() !== G.my; }
  function canMove(c) {
    if (!G) return false;
    if (G.mode === 'analysis') return c === (cur().side ? 'b' : 'w') && !cur().status().over;
    if (G.result || G.view != null || G.mode === 'review') return false;
    if (c === G.my && preOK()) return true;
    if (G.mode === 'local') return c === turnColor();
    if (G.mode === 'online') return G.online.st && G.online.st.started && c === G.my && c === turnColor();
    return c === G.my && c === turnColor() && !G.thinking;
  }
  function targets(from) { var s = E.sqOf(from), out = [], P0 = cur(), leg; if (G.mode !== 'analysis' && preOK()) { P0 = G.pos.clone ? G.pos.clone() : posAt(G.moves.length); P0.nullMove(); leg = P0.legal(); } else leg = P0.legal(); leg.forEach(function (m) { if (E.from(m) === s) { var to = E.sqName(E.to(m)); if (!out.some(function (o) { return o.to === to; })) out.push({ to: to, cap: !!(E.flags(m) & E.F.CAP) }); } }); return S.prefs.dots ? out : out.map(function (o) { return { to: o.to, cap: false, hide: 1 }; }); }
  async function userMove(from, to) {
    if (G.mode !== 'analysis' && preOK()) { if (G.pre && G.pre.from === from && G.pre.to === to) G.pre = null; else G.pre = { from: from, to: to }; G.board.premove(G.pre ? [from, to] : null); status(); return false; }
    var P0 = cur(), f = E.sqOf(from), tq = E.sqOf(to), cands = P0.legal().filter(function (m) { return E.from(m) === f && E.to(m) === tq; });
    if (!cands.length) return false;
    var m = cands[0];
    if (cands.length > 1) { var k = S.prefs.autoQ ? 'q' : await G.board.promo(to, P0.side ? 'b' : 'w'); if (!k) return false; m = cands.filter(function (x) { return 'pnbrqk'[E.promo(x) - 1] === k; })[0]; if (!m) return false; }
    play(P0.uci(m), true);
    return true;
  }
  /* apply a move to the game, wherever it came from */
  function play(uci, mine) {
    if (G.mode === 'analysis' && G.view != null) { G.moves.length = G.view; rebuild(); G.view = null; }
    var m = G.pos.fromUci(uci); if (!m) return false;
    var c = turnColor(), now = Date.now(), fl = E.flags(m), san = G.pos.san(m);
    if (G.clock && G.mode !== 'online' && G.moves.length >= 2) { G.clock[c] -= now - G.turnAt; if (G.clock[c] <= 0) { G.clock[c] = 0; return finish(c === 'w' ? '0-1' : '1-0', 'time'); } G.clock[c] += G.tc.inc; }
    G.pos.make(m); G.pos.stack = []; G.moves.push(uci); G.sans.push(san); G.turnAt = now; G.view = null;
    sfx(/[+#]/.test(san) ? 'check' : fl & E.F.CASTLE ? 'castle' : fl & E.F.CAP ? 'capture' : 'move');
    if (G.mode === 'local' && S.prefs.rotate) { var want = G.pos.side ? 'b' : 'w'; setTimeout(function () { if (G && G.board.orient !== want && !G.result) { G.board.flip(want); bars(); } }, 420); }
    G.board.arrows([]); G.board.hint(null);
    if (!mine && (G.mode === 'online' || G.mode === 'bot')) slowNext();
    paint(true); bars(); saveCur();
    if (fl & E.F.CAP) fxCapture(G.board, uci.slice(2, 4), c === 'w' ? 'b' : 'w');
    if (G.mode === 'online' && mine) sendOnline({ a: 'mv', m: uci });
    var st = G.pos.status();
    if (G.mode === 'analysis') { actions(); return true; }
    if (st.over) { finish(st.result, st.reason); return true; }
    if (S.prefs.eval && G.mode !== 'online') evalNow();
    if (!mine && G.pre) { var pr = G.pre; G.pre = null; G.board.premove(null); setTimeout(function () { if (!G || G.result || turnColor() !== G.my) return; var pm = G.pos.legal().filter(function (x) { return E.sqName(E.from(x)) === pr.from && E.sqName(E.to(x)) === pr.to; }); if (pm.length) play(G.pos.uci(pm.filter(function (x) { return !E.promo(x) || E.promo(x) === 5; })[0] || pm[0]), true); }, 60); }
    maybeBot();
    return true;
  }
  function saveCur() { if (G.mode !== 'bot' && G.mode !== 'local') return; if (!S.cur) return; S.cur.moves = G.moves.slice(); S.cur.clock = G.clock ? Object.assign({}, G.clock) : null; S.cur.fen = G.pos.fen(); var n = G.moves.length; S.cur.last = n ? [G.moves[n - 1].slice(0, 2), G.moves[n - 1].slice(2, 4)] : null; save(); }
  function paint(anim) {
    var n = G.view == null ? G.moves.length : G.view, p = G.view == null ? G.pos : posAt(n), u = G.moves[n - 1];
    var chk = p.inCheck() ? E.sqName(p.king[p.side]) : null, tip = null;
    if (G.result && G.view == null && G.result.reason === 'checkmate') { tip = chk; }
    G.board.set(p, { anim: anim, last: u ? [u.slice(0, 2), u.slice(2, 4)] : null, check: chk, tip: tip, promo: true });
    moveList(); status(); navBtns();
    if (G.mode === 'review' && G.rev) reviewArrows(n);
    if (S.prefs.eval && G.mode !== 'online') showEval(n);
    if (G.mode === 'analysis') anaRun();
  }
  function moveList() {
    var box = $('#moves'); if (!box) return; var cur = G.view == null ? G.moves.length : G.view, h = '<ol class="ml">';
    for (var i = 0; i < G.sans.length; i += 2) {
      h += '<li><span class="no">' + (i / 2 + 1) + '.</span>' + [i, i + 1].map(function (k) { if (k >= G.sans.length) return '<span></span>'; var cl = G.rev && G.rev.cls[k]; return '<button data-p="' + (k + 1) + '" class="' + (cur === k + 1 ? 'on' : '') + (cl ? ' c-' + cl : '') + '">' + esc(G.sans[k]) + (cl ? '<i class="ci ' + cl + '"></i>' : '') + '</button>'; }).join('') + '</li>';
    }
    box.innerHTML = h + '</ol>';
    $$('[data-p]', box).forEach(function (b) { b.onclick = function () { goto(+b.getAttribute('data-p')); }; });
    var on = $('.on', box); if (on) { var r = on.getBoundingClientRect(), rb = box.getBoundingClientRect(); if (r.left < rb.left || r.right > rb.right) box.scrollLeft += r.left - rb.left - rb.width / 2; if (r.top < rb.top || r.bottom > rb.bottom) box.scrollTop += r.top - rb.top - rb.height / 2; }
    else box.scrollLeft = box.scrollWidth, box.scrollTop = box.scrollHeight;
  }
  function goto(n) { if (n >= G.moves.length) n = null; if (n != null && n < 0) n = 0; G.view = n; paint(true); bars(); sfx('move'); }
  function nav(d) { var cur = G.view == null ? G.moves.length : G.view, n = Math.max(0, Math.min(G.moves.length, cur + d)); if (n === cur) return; goto(n); }
  function navBtns() {
    var box = $('#nav'); if (!box) return; var cur = G.view == null ? G.moves.length : G.view;
    box.innerHTML = '<button data-n="-999"' + (cur ? '' : ' disabled') + ' aria-label="⏮">⏮</button><button data-n="-1"' + (cur ? '' : ' disabled') + ' aria-label="◀">◀</button><button data-n="1"' + (cur < G.moves.length ? '' : ' disabled') + ' aria-label="▶">▶</button><button data-n="999"' + (cur < G.moves.length ? '' : ' disabled') + ' aria-label="⏭">⏭</button>' +
      (G.view != null && G.mode !== 'review' && !G.result ? '<button class="live" data-n="999">' + esc(t('live')) + '</button>' : '');
    $$('[data-n]', box).forEach(function (b) { b.onclick = function () { nav(+b.getAttribute('data-n')); }; });
  }
  function status() {
    var el = $('#gstat'), title = $('#gtt'), sub = $('#gts'); if (!el) return;
    if (G.mode === 'analysis') return anaStatus();
    var c = turnColor(), txt;
    if (G.result) txt = resultText();
    else if (G.mode === 'online' && G.online.st && !G.online.st.started) txt = '⏳ ' + t('waiting');
    else if (G.mode === 'local') txt = (c === 'w' ? t('whiteMove') : t('blackMove'));
    else txt = c === G.my ? t('yourMove') : t('theirMove');
    var chk = !G.result && G.pos.inCheck();
    el.className = 'gstat' + (chk ? ' chk' : '') + (G.result ? ' over' : '') + (!G.result && G.mode !== 'local' && c === G.my ? ' you' : '');
    el.innerHTML = '<span class="dotc ' + c + '"></span><b>' + esc(txt) + '</b>' + (chk ? '<em>' + esc(t('check')) + '</em>' : '') + (G.pre ? '<button class="prex" id="prex">' + esc(t('premove')) + ' ' + G.pre.from + '→' + G.pre.to + ' ✕</button>' : '');
    var px = $('#prex'); if (px) px.onclick = function () { G.pre = null; G.board.premove(null); status(); };
    if (title) title.textContent = G.mode === 'bot' ? BOTS[G.cfg.level].e + ' ' + botName(G.cfg.level) : G.mode === 'local' ? t('localTitle') : G.mode === 'review' ? t('review') : t('onlineH');
    var op = window.SXOP && G.startFen === E.Pos.START ? window.SXOP.name(G.sans) : null;
    if (sub) sub.textContent = (op ? op.name + ' · ' : '') + (G.tc ? tcLabel([G.tc.base / 60000, G.tc.inc / 1000]) : '∞') + ' · ' + tf('moveN', { n: Math.floor(G.moves.length / 2) + 1 });
  }
  function resultText() { var r = G.result, h = r.result === '1/2-1/2' ? t('draw') : G.my ? ((r.result === '1-0') === (G.my === 'w') ? t('win') : t('loss')) : (r.result === '1-0' ? t('whiteWins') : t('blackWins')); return r.result === '*' ? t('r_aborted') : h + ' · ' + t('r_' + r.reason); }
  /* the two players: name, rating, what they took, the clock */
  function playerInfo(c) {
    if (G.mode === 'bot') return c === G.my ? { n: myName(), sub: String(S.elo), c: '#E9B44C', you: true } : { n: botName(G.cfg.level), e: BOTS[G.cfg.level].e, c: BOTS[G.cfg.level].c, sub: String(BOTS[G.cfg.level].elo) };
    if (G.mode === 'local' || G.mode === 'review' || G.mode === 'analysis') { var rv = G.cfg.names; return { n: rv ? rv[c] : (c === 'w' ? t('white') : t('black')), c: c === 'w' ? '#EDE6D6' : '#2B2622', sub: '' }; }
    var on = G.online, uid = on.st && on.st.players[c], pr = uid ? on.people[uid] : null;
    return { n: uid ? (uid === on.me ? myName() : (pr && pr.name) || '…') : t('waiting'), c: '#' + ((uid || 'aaaaaa').replace(/-/g, '').slice(0, 6)), sub: uid === on.me && S.name ? t('you') : '', photo: pr && pr.photo };
  }
  function bars() {
    if (!G || !$('#ptop')) return;
    var bottom = G.board.orient, top = bottom === 'w' ? 'b' : 'w', p = G.view == null ? G.pos : posAt(G.view), mat = p.material();
    [['#ptop', top], ['#pbot', bottom]].forEach(function (x) {
      var c = x[1], inf = playerInfo(c), lostBy = c === 'w' ? 1 : 0, caps = '', diff = c === 'w' ? mat.w - mat.b : mat.b - mat.w;
      ['q', 'r', 'b', 'n', 'p'].forEach(function (k, i) { var n = mat.lost[lostBy][[5, 4, 3, 2, 1][i]]; for (var j = 0; j < n; j++) caps += '<img alt="" src="' + PZ.img(gSet(), (c === 'w' ? 'b' : 'w') + k) + '">'; });
      var el = $(x[0]);
      el.className = 'pbar' + (x[0] === '#pbot' ? ' me' : '') + (!G.result && turnColor() === c ? ' turn' : '');
      el.innerHTML = (inf.photo ? '<span class="av"><img alt="" src="' + esc(inf.photo) + '"></span>' : avatar(inf)) + '<div class="pn"><b>' + esc(inf.n) + (inf.sub ? ' <small>' + esc(inf.sub) + '</small>' : '') + '</b><span class="caps">' + caps + (diff > 0 ? '<em>+' + Math.round(diff / 100) + '</em>' : '') + '</span></div>' +
        (G.thinking && turnColor() === c ? '<span class="think"><i></i><i></i><i></i></span>' : '') + (G.clock || (G.online && G.online.st && G.online.st.tc) ? '<span class="clk" data-c="' + c + '"></span>' : '');
    });
    tick();
  }
  function tick() {
    if (!G) return; var now = Date.now();
    $$('.clk').forEach(function (el) {
      var c = el.getAttribute('data-c'), left;
      if (G.mode === 'online') { var st = G.online.st; left = st ? st.left(c, now + (G.online.off || 0)) : null; }
      else { left = G.clock ? G.clock[c] : null; if (left != null && !G.result && turnColor() === c && G.moves.length >= 2) left -= now - G.turnAt; }
      if (left == null) return;
      el.textContent = clockStr(left); el.classList.toggle('run', !G.result && turnColor() === c && (G.mode === 'online' ? G.online.st.moves.length >= 2 : G.moves.length >= 2)); el.classList.toggle('low', left < 20000);
      if (left <= 0 && !G.result && turnColor() === c) {
        if (G.mode === 'online') { if (c !== G.my && !G.online.flagged) { G.online.flagged = 1; sendOnline({ a: 'flag' }); } }
        else finish(c === 'w' ? '0-1' : '1-0', 'time');
      }
    });
  }
  function actions() {
    var box = $('#acts'); if (!box) return; var a = [];
    var I = { undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', hint: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2h5c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z"/>', flip: '<path d="M7 4v16M7 4 4 7M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/>', more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', draw: '<path d="M7 12h10M12 3v18" opacity=".0"/><path d="M8 9h8M8 15h8"/>', review: '<path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/>', again: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 3.5v5.1h5.1"/>', ana: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 11l2 2 3.5-4"/>', load: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>' };
    function btn(k, label, act, cls) { a.push({ k: k, label: label, act: act, cls: cls }); }
    if (G.mode === 'analysis') {
      btn('undo', t('undo'), function () { var n = G.view == null ? G.moves.length : G.view; if (!n) return; G.moves.length = n - 1; rebuild(); G.view = null; paint(true); bars(); sfx('move'); });
      btn('flip', t('flip'), function () { G.board.flip(); bars(); anaRun(true); });
      btn('load', t('load'), loadSheet);
      btn('again', t('reset'), function () { analysisScreen({}); });
      btn('more', t('more'), moreMenu);
    } else if (G.result) {
      btn('review', t('review'), function () { startReview(); }, 'pri');
      btn('ana', t('analysis'), function () { var n = G.view == null ? G.moves.length : G.view; analysisScreen({ startFen: G.startFen, moves: G.moves.slice(0, n), orient: G.board.orient }); });
      if (G.mode === 'bot') btn('again', t('rematch'), function () { newGame({ mode: 'bot', level: G.cfg.level, my: G.my === 'w' ? 'b' : 'w', tc: G.cfg.tc, help: G.cfg.help }); });
      if (G.mode === 'local') btn('again', t('newGame'), function () { newGame({ mode: 'local', tc: G.cfg.tc }); });
      btn('flip', t('flip'), function () { G.board.flip(); bars(); });
      btn('more', t('more'), moreMenu);
    } else if (G.mode === 'review') {
      btn('ana', t('analysis'), function () { var n = G.view == null ? G.moves.length : G.view; analysisScreen({ startFen: G.startFen, moves: G.moves.slice(0, n), orient: G.board.orient }); });
      btn('flip', t('flip'), function () { G.board.flip(); bars(); }); btn('more', t('more'), moreMenu);
    } else {
      if (G.mode !== 'online' && (G.mode === 'local' || G.cfg.help)) btn('undo', t('undo'), takeback);
      if (G.mode === 'bot' && G.cfg.help) btn('hint', t('hint'), hint);
      if (G.mode === 'online') btn('draw', t('offerDraw'), function () { sendOnline({ a: 'draw' }); toast(t('youOffered')); });
      btn('flip', t('flip'), function () { G.board.flip(); bars(); });
      btn('flag', t('resign'), resign, 'warn');
      btn('more', t('more'), moreMenu);
    }
    box.innerHTML = a.map(function (x, i) { return '<button class="act ' + (x.cls || '') + '" data-i="' + i + '"><svg viewBox="0 0 24 24">' + I[x.k] + '</svg><span>' + esc(x.label) + '</span></button>'; }).join('');
    $$('[data-i]', box).forEach(function (b) { b.onclick = function () { a[+b.getAttribute('data-i')].act(); }; });
  }
  function moreMenu() {
    var d = sheet('<h3>' + esc(t('more')) + '</h3><div class="menu">' +
      '<button data-m="pgn">📋 ' + esc(t('copyPgn')) + '</button><button data-m="fen">🧾 ' + esc(t('copyFen')) + '</button>' +
      (G.mode !== 'online' ? '<button data-m="eval">📊 ' + esc(t('evalBar')) + ' · ' + (S.prefs.eval ? '✓' : '—') + '</button>' : '') +
      (G.result || G.mode === 'review' ? '<button data-m="share">💬 ' + esc(t('share')) + '</button>' : '') +
      (G.mode === 'bot' && !G.result ? '<button data-m="draw">🤝 ' + esc(t('offerDraw')) + '</button>' : '') +
      '<button data-m="home">🏠 ' + esc(t('home')) + '</button></div>', 'small');
    $$('[data-m]', d).forEach(function (b) { b.onclick = function () {
      var m = b.getAttribute('data-m'); closeSheet(d);
      if (m === 'pgn') copy(pgnText());
      if (m === 'fen') copy(cur().fen());
      if (m === 'eval') { S.prefs.eval = S.prefs.eval ? 0 : 1; save(); $('#evb').hidden = !S.prefs.eval; if (S.prefs.eval) evalNow(); }
      if (m === 'share') shareGame();
      if (m === 'draw') botDraw();
      if (m === 'home') location.hash = 'home';
    }; });
  }
  function names() { return { w: playerInfo('w').n, b: playerInfo('b').n }; }
  function pgnText() { return O.pgn({ sans: G.sans, result: G.result }, names()); }
  function copy(s) { (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(function () { toast(t('copied')); }).catch(function () { var a = document.createElement('textarea'); a.value = s; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast(t('copied')); } catch (e) {} a.remove(); }); }
  function shareGame() {
    var n = names(), txt = '♟️ Shaxmat: ' + n.w + ' — ' + n.b + ' · ' + (G.result ? G.result.result + ' (' + t('r_' + G.result.reason) + ')' : '') + '\n' + G.sans.map(function (s, i) { return (i % 2 ? '' : (i / 2 + 1) + '. ') + s; }).join(' ');
    if (window.ClivoLink && window.ClivoLink.share) window.ClivoLink.share({ text: txt.slice(0, 590) }); else copy(txt);
  }
  /* bot moves */
  function maybeBot() {
    if (!G || G.mode !== 'bot' || G.result || turnColor() === G.my || G.thinking) return;
    G.thinking = true; bars(); var t0 = Date.now(), gameRef = G, lvl = G.cfg.level;
    /* a person takes a moment to answer: never reply before the player's piece has landed, and think a little longer
       when the position is busy. If the engine ever fails or hangs, it is restarted and a sensible move is played so
       the game never freezes. */
    var nLegal = G.pos.legal().length, done = false;
    var dog = setTimeout(function () { if (done) return; done = true; BOT.stop(); finishBot(null); }, 15000);
    BOT.ask({ fen: G.startFen, moves: G.moves, level: lvl }).then(function (r) { if (done) return; done = true; clearTimeout(dog); finishBot(r); });
    function finishBot(r) {
      var human = (lvl < 4 ? 900 : 650) + Math.min(700, nLegal * 14) + Math.random() * 600, wait = Math.max(animMs() + 150, human - (Date.now() - t0));
      setTimeout(function () {
        if (G !== gameRef || G.result) return; G.thinking = false;
        var u = r && !r.error && r.uci;
        if (!u || !G.pos.fromUci(u)) { var leg = G.pos.legal(); if (!leg.length) return bars(); u = G.pos.uci(leg[Math.floor(Math.random() * leg.length)]); }
        play(u, false);
      }, wait);
    }
  }
  function animMs() { return [0, 200, 340, 500][S.prefs.anim | 0] || 0; }
  function takeback() {
    if (G.thinking || !G.moves.length) return;
    var n = G.mode === 'bot' ? (turnColor() === G.my ? 2 : 1) : 1; n = Math.min(n, G.moves.length);
    G.moves.splice(-n, n); rebuild(); G.view = null; G.turnAt = Date.now(); if (S.cur) S.cur.undos = (S.cur.undos || 0) + 1; G.board.arrows([]);
    if (G.mode === 'local' && S.prefs.rotate) G.board.flip(G.pos.side ? 'b' : 'w');
    paint(true); bars(); saveCur(); sfx('move');
  }
  function hint() {
    if (G.thinking || turnColor() !== G.my) return; if (S.cur) S.cur.hints = (S.cur.hints || 0) + 1; save();
    var b = $('.act[data-i="1"]'); if (b) b.classList.add('busy');
    EVAL.ask({ mode: 'hint', fen: G.startFen, moves: G.moves, ms: 900 }).then(function (r) { if (b) b.classList.remove('busy'); if (!G || !r.uci) return; G.board.arrows([{ f: r.uci.slice(0, 2), t: r.uci.slice(2, 4), c: 'u' }]); G.board.hint(r.uci.slice(0, 2)); sfx('ok'); });
  }
  async function resign() {
    if (G.mode === 'online' && G.online.st && G.online.st.moves.length < 2) { if (await ask(t('abortQ'), '', t('abort'), true)) sendOnline({ a: 'abort' }); return; }
    if (!(await ask(t('resignQ'), '', t('resign'), true))) return;
    if (G.mode === 'online') return sendOnline({ a: 'resign' });
    var c = G.mode === 'local' ? turnColor() : G.my; finish(c === 'w' ? '0-1' : '1-0', 'resign');
  }
  function botDraw() {
    EVAL.ask({ mode: 'eval', fen: G.startFen, moves: G.moves, ms: 500 }).then(function (r) {
      var botSide = turnColor() !== G.my, s = botSide ? r.score : -r.score;
      if (G.moves.length > 30 && s < 40) finish('1/2-1/2', 'agreed'); else toast(t('drawNo'));
    });
  }
  function say(line) { var el = $('#ptop'); if (!el || !line) return; var b = document.createElement('div'); b.className = 'bubble'; b.textContent = line; el.appendChild(b); setTimeout(function () { b.classList.add('out'); setTimeout(function () { b.remove(); }, 400); }, 3200); }

  /* evaluation bar */
  function evalNow() { var n = G.moves.length, ref = G; EVAL.ask({ mode: 'eval', fen: G.startFen, moves: G.moves, ms: 350 }).then(function (r) { if (G !== ref || r.error) return; var w = G.pos.side && n === G.moves.length ? -r.score : r.score; if (n % 2) w = -r.score; G.evals[n] = { cp: n % 2 ? -r.score : r.score, mate: r.mate ? (n % 2 ? -r.mate : r.mate) : 0 }; showEval(G.view == null ? G.moves.length : G.view); }); }
  function showEval(n) { var e = G.evals[n], f = $('#evf'), nb = $('#evn'); if (!e || !f) return; var cp = e.mate ? (e.mate > 0 ? 1500 : -1500) : e.cp, pct = 50 + 50 * (2 / (1 + Math.exp(-cp / 400)) - 1); var flip = G.board.orient === 'b'; f.style.height = (flip ? 100 - pct : pct) + '%'; f.parentNode.classList.toggle('fl', flip); nb.textContent = e.mate ? '#' + Math.abs(e.mate) : (cp > 0 ? '+' : '') + (cp / 100).toFixed(1); nb.className = cp >= 0 ? 'w' : 'b'; }

  /* the end of a game: result, coins, rating, history */
  function finish(result, reason) {
    if (G.result) return; G.result = { result: result, reason: reason }; G.thinking = false;
    var mine = G.my, outcome = result === '1/2-1/2' ? 'd' : result === '*' ? null : mine ? ((result === '1-0') === (mine === 'w') ? 'w' : 'l') : null;
    var coins = 0, delta = 0, cur = S.cur || {};
    if (G.mode === 'bot' && outcome) {
      var lvl = G.cfg.level, assisted = (cur.hints || 0) + (cur.undos || 0) > 0;
      coins = outcome === 'w' ? botCoins(lvl) : outcome === 'd' ? Math.round(botCoins(lvl) / 2) : 3; if (assisted && outcome !== 'l') coins = Math.ceil(coins / 2);
      var exp = 1 / (1 + Math.pow(10, (BOTS[lvl].elo - S.elo) / 400)), sc = outcome === 'w' ? 1 : outcome === 'd' ? .5 : 0; delta = Math.round(32 * (sc - exp)); if (G.moves.length < 6 && outcome === 'l') delta = Math.min(delta, -4);
      S.elo = Math.max(100, S.elo + delta);
      S.bots[lvl] = S.bots[lvl] || { w: 0, d: 0, l: 0 }; S.bots[lvl][outcome]++;
      S.stats[outcome]++;
    }
    if (G.mode === 'online' && outcome && !S.online[G.online.gid]) { S.online[G.online.gid] = 1; coins = G.moves.length >= 10 ? (outcome === 'w' ? 50 : outcome === 'd' ? 20 : 5) : 0; S.stats[outcome]++; }
    if (G.mode === 'bot' || G.mode === 'local' || G.mode === 'online') {
      var opn = window.SXOP && G.startFen === E.Pos.START ? window.SXOP.name(G.sans) : null;
      S.hist.unshift({ op: opn ? opn.name : '', mode: G.mode, opp: G.mode === 'bot' ? BOTS[G.cfg.level].e + ' ' + botName(G.cfg.level) : G.mode === 'local' ? t('localTitle') : playerInfo(mine === 'w' ? 'b' : 'w').n, my: mine, res: result, why: reason, moves: G.moves.slice(), start: G.startFen, fen: G.pos.fen(), at: Date.now(), names: names() });
      S.hist = S.hist.slice(0, 60);
      if (G.mode !== 'online') S.cur = null;
    }
    save(); if (coins) addCoins(coins);
    paint(false); bars(); actions(); sfx(outcome === 'l' ? 'bad' : 'end');
    var title = result === '*' ? t('r_aborted') : outcome === 'w' ? t('win') : outcome === 'l' ? t('loss') : outcome === 'd' ? t('draw') : (result === '1-0' ? t('whiteWins') : result === '0-1' ? t('blackWins') : t('draw'));
    setTimeout(function () {
      if (!G) return;
      var d = sheet((outcome === 'w' ? winFx() : '') + '<div class="endc ' + (outcome || 'n') + '"><div class="crown">' + (outcome === 'w' ? '👑' : outcome === 'l' ? '♟️' : result === '1-0' || result === '0-1' ? '👑' : '🤝') + '</div><h2>' + esc(title) + '</h2><p class="sub">' + esc(t('r_' + reason)) + '</p>' +
        (coins || delta ? '<div class="rw">' + (coins ? '<span class="rc">🪙 <b>+' + coins + '</b>' + ((cur.hints || cur.undos) && G.mode === 'bot' && outcome !== 'l' ? '<small>' + esc(t('assisted')) + '</small>' : '') + '</span>' : '') + (delta ? '<span class="re ' + (delta > 0 ? 'up' : 'dn') + '">' + esc(tf('eloChange', { d: (delta > 0 ? '+' : '') + delta })) + '<small>' + S.elo + '</small></span>' : '') + '</div>' : '') +
        '<div class="row2"><button class="btn" id="ev">' + esc(t('review')) + '</button><button class="btn pri" id="ea">' + esc(G.mode === 'online' ? t('close') : t('rematch')) + '</button></div><button class="lnk" id="es">' + esc(t('share')) + '</button></div>', 'end');
      $('#ev', d).onclick = function () { closeSheet(d); startReview(); };
      $('#es', d).onclick = function () { closeSheet(d); shareGame(); };
      $('#ea', d).onclick = function () { closeSheet(d); if (G.mode === 'bot') newGame({ mode: 'bot', level: G.cfg.level, my: G.my === 'w' ? 'b' : 'w', tc: G.cfg.tc, help: G.cfg.help }); else if (G.mode === 'local') newGame({ mode: 'local', tc: G.cfg.tc }); };
    }, reason === 'checkmate' ? 900 : 400);
  }
  /* ---------------- effects: captures and wins ---------------- */
  function fxAt(host, cx, cy, sz, kind, col) {
    if (!host || !kind || kind === 'yoq' || !host.animate) return;
    var rnd = function (a, b) { return a + Math.random() * (b - a); }, made = [];
    function part(css, frames, dur, ease) { var e = document.createElement('i'); e.className = 'fxp'; e.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;' + css; host.appendChild(e); made.push(e); var a = e.animate(frames, { duration: dur, easing: ease || 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }); a.onfinish = function () { e.remove(); }; }
    var i, a, d;
    if (kind === 'chang') for (i = 0; i < 12; i++) { a = rnd(0, 6.28); d = rnd(.35, .8) * sz; var s0 = rnd(.08, .16) * sz; part('width:' + s0 + 'px;height:' + s0 + 'px;border-radius:50%;background:rgba(200,185,160,.75)', [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: .9 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * d + 'px),calc(-50% + ' + (Math.sin(a) * d - sz * .15) + 'px)) scale(2)', opacity: 0 }], rnd(420, 650)); }
    if (kind === 'uchqun') { part('width:' + sz * .9 + 'px;height:' + sz * .9 + 'px;border-radius:50%;background:radial-gradient(circle,rgba(255,240,180,.95),rgba(255,180,40,.4) 40%,transparent 70%)', [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.3)', opacity: 0 }], 360);
      for (i = 0; i < 16; i++) { a = i / 16 * 6.28 + rnd(-.2, .2); d = rnd(.5, 1.1) * sz; part('width:' + sz * .05 + 'px;height:' + sz * .22 + 'px;border-radius:2px;background:linear-gradient(#FFF6C8,#FFB020)', [{ transform: 'translate(-50%,-50%) rotate(' + (a * 57.3 + 90) + 'deg) translateY(0)', opacity: 1 }, { transform: 'translate(-50%,-50%) rotate(' + (a * 57.3 + 90) + 'deg) translateY(' + (-d) + 'px) scaleY(.3)', opacity: 0 }], rnd(380, 560), 'cubic-bezier(.1,.7,.3,1)'); } }
    if (kind === 'sinish') for (i = 0; i < 11; i++) { a = rnd(0, 6.28); d = rnd(.4, 1) * sz; var w = rnd(.12, .26) * sz; part('width:' + w + 'px;height:' + w + 'px;background:' + (col === 'w' ? 'linear-gradient(135deg,#FFF,#CFC6B4)' : 'linear-gradient(135deg,#5A4A40,#120C08)') + ';clip-path:polygon(50% 0,100% ' + Math.round(rnd(40, 100)) + '%,' + Math.round(rnd(0, 30)) + '% 100%)', [{ transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * d * .6 + 'px),calc(-50% + ' + Math.sin(a) * d * .5 + 'px)) rotate(' + rnd(-200, 200) + 'deg)', opacity: 1, offset: .45 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * d + 'px),calc(-50% + ' + (sz * .9) + 'px)) rotate(' + rnd(-500, 500) + 'deg)', opacity: 0 }], rnd(650, 900), 'linear'); }
    if (kind === 'olov') { for (i = 0; i < 12; i++) { var fs = rnd(.25, .5) * sz, dx = rnd(-.3, .3) * sz; part('width:' + fs + 'px;height:' + fs * 1.3 + 'px;border-radius:50% 50% 45% 45%;background:radial-gradient(circle at 50% 70%,#FFF3B0,#FF9A1F 40%,#E5391B 70%,transparent 72%);filter:blur(.5px);mix-blend-mode:screen', [{ transform: 'translate(calc(-50% + ' + dx + 'px),-30%) scale(.4)', opacity: .95 }, { transform: 'translate(calc(-50% + ' + dx * 1.4 + 'px),calc(-50% - ' + rnd(.5, 1) * sz + 'px)) scale(1.1)', opacity: 0 }], rnd(500, 800), 'ease-out'); }
      for (i = 0; i < 8; i++) part('width:3px;height:3px;border-radius:50%;background:#FFD36B;box-shadow:0 0 6px #FF9A1F', [{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + rnd(-.6, .6) * sz + 'px),calc(-50% - ' + rnd(.6, 1.3) * sz + 'px))', opacity: 0 }], rnd(700, 1100), 'ease-out'); }
  }
  function fxCapture(bd, sq, col) { if (!bd || !S.prefs.anim) return; var host = bd.pcEl, sz = host.clientWidth / 8, c = bd.xy(sq); fxAt(host, (c[0] + .5) * sz, (c[1] + .5) * sz, sz, (S.fx && S.fx.cap) || 'chang', col); }
  function winFx(kind) {
    kind = kind || (S.fx && S.fx.win) || 'konfetti'; var h = '<div class="conf ' + kind + '" aria-hidden="true">', i, r = Math.random;
    if (kind === 'mushak') { for (var b = 0; b < 4; b++) { var bx = 15 + r() * 70, by = 10 + r() * 35, hue = Math.floor(r() * 360); for (i = 0; i < 18; i++) { var a = i / 18 * 6.283; h += '<i class="fw" style="left:' + bx.toFixed(1) + '%;top:' + by.toFixed(1) + '%;--dx:' + (Math.cos(a) * 80).toFixed(0) + 'px;--dy:' + (Math.sin(a) * 80).toFixed(0) + 'px;--d:' + (b * .45).toFixed(2) + 's;background:hsl(' + (hue + i * 4) + ' 95% 65%)"></i>'; } } }
    else if (kind === 'lola') { for (i = 0; i < 26; i++) h += '<i class="pt" style="--x:' + (r() * 100).toFixed(1) + '%;--d:' + (r() * 1.2).toFixed(2) + 's;--r:' + Math.floor(r() * 720 - 360) + 'deg;--s:' + (r() * 60 - 30).toFixed(0) + 'px;background:' + ['#E5394B', '#FF6B8A', '#C2185B', '#FF8FA3'][i % 4] + '"></i>'; }
    else if (kind === 'tanga') { for (i = 0; i < 30; i++) h += '<i style="--x:' + (r() * 100).toFixed(1) + '%;--d:' + (r() * 1).toFixed(2) + 's;--r:' + Math.floor(r() * 720 - 360) + 'deg">🪙</i>'; }
    else for (i = 0; i < 26; i++) h += '<i style="--x:' + (r() * 100).toFixed(1) + '%;--d:' + (r() * .6).toFixed(2) + 's;--r:' + Math.floor(r() * 720 - 360) + 'deg">' + ['♛', '♚', '♞', '♝', '♜', '🪙'][i % 6] + '</i>';
    return h + '</div>';
  }
  function confetti() { var h = '<div class="conf" aria-hidden="true">'; for (var i = 0; i < 26; i++) h += '<i style="--x:' + (Math.random() * 100).toFixed(1) + '%;--d:' + (Math.random() * .6).toFixed(2) + 's;--r:' + Math.floor(Math.random() * 720 - 360) + 'deg">' + ['♛', '♚', '♞', '♝', '♜', '🪙'][i % 6] + '</i>'; return h + '</div>'; }

  /* ---------------- analysis board: any position, both sides, the engine thinking along ---------------- */
  function analysisScreen(o) {
    o = o || {};
    if (location.hash !== '#analysis') { view.ana = o; location.hash = 'analysis'; return; }
    view.ana = null;
    playScreen({ mode: 'analysis', startFen: o.startFen || E.Pos.START, moves: o.moves || [], my: null });
    if (o.orient && o.orient !== G.board.orient) { G.board.flip(o.orient); bars(); }
  }
  var anaTimer = 0;
  function anaRun(now) {
    clearTimeout(anaTimer); var ref = G, n = G.view == null ? G.moves.length : G.view, p = cur();
    var box = $('#anal'); if (box) box.classList.add('busy');
    anaTimer = setTimeout(function () {
      if (G !== ref) return;
      if (p.status().over) { G.board.arrows([]); var bx0 = $('#anal'); if (bx0) { bx0.classList.remove('busy'); bx0.innerHTML = ''; } return; }
      EVAL.stop();
      EVAL.ask({ mode: 'eval', fen: G.startFen, moves: G.moves.slice(0, n), ms: 1400 }).then(function (r) {
        if (G !== ref || (G.view == null ? G.moves.length : G.view) !== n || r.error) return;
        var w = p.side ? -1 : 1; G.evals[n] = { cp: (r.score || 0) * w, mate: r.mate ? r.mate * w : 0 }; showEval(n);
        var line = [], q = p.clone(); (r.pv || []).slice(0, 8).forEach(function (u) { var m = q.fromUci(u); if (!m) return; line.push(q.san(m)); q.make(m); });
        if (r.pv && r.pv[0]) G.board.arrows([{ f: r.pv[0].slice(0, 2), t: r.pv[0].slice(2, 4), c: 'g' }].concat(r.pv[1] ? [{ f: r.pv[1].slice(0, 2), t: r.pv[1].slice(2, 4), c: 'b' }] : []));
        var v = r.mate ? r.mate * w : (r.score || 0) * w, sc = r.mate ? '#' + v : (v >= 0 ? '+' : '') + (v / 100).toFixed(2);
        var bx = $('#anal'); if (bx) { bx.classList.remove('busy'); bx.innerHTML = '<span class="asc ' + (v >= 0 ? 'w' : 'b') + '">' + sc + '</span><span class="aline"><b>' + esc(t('best')) + ':</b> ' + esc(line.join(' ')) + '</span><small>' + esc(t('depth')) + ' ' + r.depth + '</small>'; }
      });
    }, now ? 0 : 120);
  }
  function anaStatus() {
    var p = cur(), c = p.side ? 'b' : 'w', st = p.status(), el = $('#gstat');
    $('#gtt').textContent = '🔬 ' + t('analysis');
    var op = window.SXOP && G.startFen === E.Pos.START ? window.SXOP.name(G.sans.slice(0, G.view == null ? G.sans.length : G.view)) : null;
    $('#gts').textContent = op ? op.name : t('analysisP');
    if (!el) return;
    el.className = 'gstat ana' + (st.over ? ' over' : '');
    el.innerHTML = '<span class="dotc ' + c + '"></span><b>' + esc(st.over ? (st.result === '1/2-1/2' ? t('draw') : st.result === '1-0' ? t('whiteWins') : t('blackWins')) + ' · ' + t('r_' + st.reason) : t('sideToMove') + ': ' + (c === 'w' ? t('white') : t('black'))) + '</b>' + (p.inCheck() && !st.over ? '<em>' + esc(t('check')) + '</em>' : '');
    if (!$('#anal')) { var a = document.createElement('div'); a.className = 'anal busy'; a.id = 'anal'; el.parentNode.insertBefore(a, el.nextSibling); }
  }
  function parsePgn(txt) {
    var fen = (/\[FEN "([^"]+)"\]/.exec(txt) || [])[1] || E.Pos.START, body = txt.replace(/\[[^\]]*\]/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/\([^)]*\)/g, ' ').replace(/\$\d+/g, ' ');
    var p = new E.Pos(fen), out = [];
    body.split(/\s+/).forEach(function (tok) { tok = tok.replace(/^\d+\.(\.\.)?/, '').replace(/[!?]+$/, ''); if (!tok || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(tok)) return; var m = p.fromSan(tok); if (!m) throw new Error(tok); out.push(p.uci(m)); p.make(m); });
    return { startFen: fen, moves: out };
  }
  function loadSheet() {
    var d = sheet('<h3>' + esc(t('loadPos')) + '</h3><p class="sub">' + esc(t('loadP')) + '</p><textarea id="ldt" rows="5" class="ldt" spellcheck="false" placeholder="rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"></textarea><div class="row2"><button class="btn" data-a="0">' + esc(t('cancel')) + '</button><button class="btn pri" data-a="1">' + esc(t('load')) + '</button></div>');
    $('[data-a="0"]', d).onclick = function () { closeSheet(d); };
    $('[data-a="1"]', d).onclick = function () {
      var v = $('#ldt', d).value.trim(); if (!v) return;
      try {
        var o;
        if (/^[pnbrqkPNBRQK1-8]+(\/[pnbrqkPNBRQK1-8]+){7}(\s|$)/.test(v)) { var p = new E.Pos(v); if (p.legal().length === 0 && !p.status().over) throw new Error('fen'); o = { startFen: p.fen(), moves: [] }; }
        else o = parsePgn(v);
        closeSheet(d); analysisScreen(o);
      } catch (e) { toast(t('badPos')); }
    };
  }

  /* ---------------- review: every move graded by the engine ---------------- */
  function reviewGame(i) {
    var g = S.hist[i]; if (!g) return homeScreen();
    playScreen({ mode: 'review', startFen: g.start || E.Pos.START, moves: g.moves, my: g.my, names: g.names });
    G.result = { result: g.res, reason: g.why }; paint(false); bars(); actions(); startReview();
  }
  function startReview() {
    if (!G) return; G.mode = G.mode === 'review' ? 'review' : G.mode; G.rev = { ev: [], cls: [], best: [] }; G.view = 0; paint(false); bars(); actions();
    var graph = $('#graph'); graph.hidden = false; graph.innerHTML = '<p class="sub">' + esc(t('analysing')) + ' <b id="revp">0%</b></p>';
    var ref = G, n = G.moves.length, k = 0;
    (function step() {
      if (G !== ref || k > n) return;
      var p = posAt(k);
      EVAL.ask({ mode: 'eval', fen: G.startFen, moves: G.moves.slice(0, k), ms: 260 }).then(function (r) {
        if (G !== ref) return;
        var w = p.side ? -1 : 1, cp = r.mate ? (r.mate * w > 0 ? 1200 : -1200) : (r.score || 0) * w;
        if (p.status().over) { var st = p.status(); cp = st.reason === 'checkmate' ? (st.winner === 0 ? 1200 : -1200) : 0; }
        G.rev.ev[k] = Math.max(-1200, Math.min(1200, cp)); G.rev.best[k] = r.pv && r.pv[0];
        if (k > 0) {
          var side = (k - 1) % 2 === 0 ? 1 : -1, loss = Math.max(0, (G.rev.ev[k - 1] - G.rev.ev[k]) * side);
          G.rev.cls[k - 1] = G.rev.best[k - 1] === G.moves[k - 1] ? 'best' : loss >= 280 ? 'blunder' : loss >= 120 ? 'mistake' : loss >= 55 ? 'inacc' : 'good';
          G.rev.loss = G.rev.loss || []; G.rev.loss[k - 1] = loss;
        }
        var pr = $('#revp'); if (pr) pr.textContent = Math.round(k / Math.max(1, n) * 100) + '%';
        k++; if (k <= n) step(); else drawGraph();
      });
    })();
  }
  function drawGraph() {
    var ev = G.rev.ev, n = ev.length, W = 300, H = 70, pts = ev.map(function (v, i) { return [i / Math.max(1, n - 1) * W, H / 2 - (2 / (1 + Math.exp(-v / 300)) - 1) * (H / 2 - 3)]; });
    var acc = { w: [], b: [] }; (G.rev.loss || []).forEach(function (l, i) { (i % 2 ? acc.b : acc.w).push(100 * Math.exp(-l / 200)); });
    var avg = function (a) { return a.length ? Math.round(a.reduce(function (s, x) { return s + x; }, 0) / a.length) : '—'; };
    var count = function (k, side) { return G.rev.cls.filter(function (c, i) { return c === k && (i % 2 === (side === 'w' ? 0 : 1)); }).length; };
    var area = 'M0 ' + H / 2 + ' ' + pts.map(function (p) { return 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ') + ' L' + W + ' ' + H / 2 + 'Z';
    $('#graph').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" id="gsv"><rect width="' + W + '" height="' + H + '" class="gbg"/><clipPath id="up"><rect width="' + W + '" height="' + H / 2 + '"/></clipPath><path d="' + area + '" class="gw"/><line x1="0" x2="' + W + '" y1="' + H / 2 + '" y2="' + H / 2 + '" class="gm"/><line id="gcur" y1="0" y2="' + H + '" class="gc"/></svg>' +
      '<div class="accs">' + ['w', 'b'].map(function (s) { return '<div class="acc ' + s + '"><small>' + esc(names()[s]) + '</small><b>' + avg(acc[s]) + '%</b><span><i class="ci best"></i>' + count('best', s) + ' <i class="ci inacc"></i>' + count('inacc', s) + ' <i class="ci mistake"></i>' + count('mistake', s) + ' <i class="ci blunder"></i>' + count('blunder', s) + '</span></div>'; }).join('') + '</div>';
    $('#gsv').onclick = function (e) { var r = this.getBoundingClientRect(); goto(Math.round((e.clientX - r.left) / r.width * (n - 1))); };
    paint(false);
  }
  function reviewArrows(n) {
    var r = G.rev, gc = $('#gcur'); if (gc && r.ev.length) { var x = n / Math.max(1, r.ev.length - 1) * 300; gc.setAttribute('x1', x); gc.setAttribute('x2', x); }
    var best = r.best[n - 1], played = G.moves[n - 1], cl = r.cls[n - 1], arr = [];
    if (n > 0 && best && played !== best && (cl === 'blunder' || cl === 'mistake' || cl === 'inacc')) arr.push({ f: best.slice(0, 2), t: best.slice(2, 4), c: 'g' });
    G.board.arrows(arr);
    var st = $('#gstat'); if (st && n > 0 && cl) { st.className = 'gstat rv ' + cl; st.innerHTML = '<i class="ci ' + cl + '"></i><b>' + esc(G.sans[n - 1]) + ' · ' + esc(t(cl === 'inacc' ? 'inacc' : cl)) + '</b>' + (arr.length ? '<em>' + esc(tf('bestWas', { m: sanOf(n - 1, best) })) + '</em>' : ''); }
  }
  function sanOf(n, uci) { var p = posAt(n), m = p.fromUci(uci); return m ? p.san(m) : uci; }

  /* ======================================================================= puzzles */
  var PUZ = null;
  function puzzles() { if (PUZ) return Promise.resolve(PUZ); return fetch('puzzles.json?v=1').then(function (r) { return r.json(); }).then(function (j) { PUZ = j; return j; }); }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var DAILY_FALLBACK = { f: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4', s: ['f3f7'], k: 'm1', r: 800 };
  function dailyPuzzle() { if (!PUZ) { puzzles().then(function () { if (/^#?(home)?$/.test(location.hash)) homeScreen(); }); return DAILY_FALLBACK; } var pool = PUZ.filter(function (p) { return p.r >= 900 && p.r <= 1600; }); return pool[hashStr('sx:' + today()) % pool.length]; }
  function puzzlesScreen() {
    puzzles().then(function (all) {
      var D = dailyPuzzle(), dd = S.puz.daily[today()], solved = Object.keys(S.puz.done).length;
      shell('puzzles', '<h2 class="ttl">🧩 ' + esc(t('puzzleH')) + '</h2><div class="pstats"><div><small>' + esc(t('prating')) + '</small><b>' + S.pelo + '</b></div><div><small>' + esc(t('streak')) + '</small><b>🔥 ' + (S.puz.streak || 0) + '</b></div><div><small>' + esc(t('solvedN')) + '</small><b>' + solved + '/' + all.length + '</b></div></div>' +
        '<a class="daily card big" id="pd" href="javascript:void 0"><div class="dmini">' + miniFor(D.f, { orient: D.f.split(' ')[1] }) + '</div><div><small>📅 ' + esc(t('daily')) + '</small><b>' + esc(t(D.k === 'm1' ? 'mate1' : D.k === 'm2' ? 'mate2' : 'tactic')) + '</b><p>' + esc(dd ? t('dailyDone') : t('dailyP')) + '</p><span class="btn ' + (dd ? 'ghost' : 'pri') + ' sm">' + esc(dd ? '✓ ' + t('solved') : t('solve')) + '</span></div></a>' +
        '<div class="pkinds">' + [['m1', '♛', 'mate1'], ['m2', '♚', 'mate2'], ['t', '⚔️', 'tactic']].map(function (k) { var n = all.filter(function (p) { return p.k === k[0]; }), d = n.filter(function (p) { return S.puz.done[hashStr(p.f)]; }).length; return '<button class="pk2" data-k="' + k[0] + '"><span>' + k[1] + '</span><b>' + esc(t(k[2])) + '</b><small>' + d + '/' + n.length + '</small><i style="--p:' + (d / n.length * 100).toFixed(0) + '%"></i></button>'; }).join('') + '</div>' +
        '<button class="btn pri big" id="pnext">' + esc(t('solve')) + ' →</button>', 'puzzles');
      $('#pd').onclick = function () { puzzleScreen(D, true); };
      $$('[data-k]').forEach(function (b) { b.onclick = function () { nextPuzzle(b.getAttribute('data-k')); }; });
      $('#pnext').onclick = function () { nextPuzzle(); };
    });
  }
  function nextPuzzle(kind) {
    puzzles().then(function (all) {
      var pool = all.filter(function (p) { return !S.puz.done[hashStr(p.f)] && (!kind || p.k === kind); });
      if (!pool.length) pool = all.filter(function (p) { return !kind || p.k === kind; });
      pool.sort(function (a, b) { return Math.abs(a.r - S.pelo) - Math.abs(b.r - S.pelo); });
      puzzleScreen(pool[Math.floor(Math.random() * Math.min(6, pool.length))], false, kind);
    });
  }
  function puzzleScreen(p, daily, kind) {
    leave();
    var pos = new E.Pos(p.f), me = pos.side ? 'b' : 'w', step = 0, failed = false, done = false, ref = {}, total = p.k === 'm2' ? 3 : p.s.length;
    function solAt(i) { if (p.s[i]) return p.s[i]; var mm = pos.legal().filter(function (m) { pos.make(m); var ok = pos.status().reason === 'checkmate'; pos.unmake(); return ok; })[0]; return mm ? pos.uci(mm) : null; }
    app.className = 'app game puz'; document.documentElement.dataset.clivo = 'off';
    app.innerHTML = '<header class="gtop"><button class="ib" id="gq"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="gt"><b>' + esc(daily ? t('daily') : t('puzzleH')) + '</b><small>' + p.r + ' · ' + esc(t(p.k === 'm1' ? 'mate1' : p.k === 'm2' ? 'mate2' : 'tactic')) + '</small></div>' + coinPill() + '</header>' +
      '<main class="arena"><section class="bcol"><div class="ptask"><span class="dotc ' + me + '"></span><b>' + esc(me === 'w' ? t('toMoveW') : t('toMoveB')) + '</b><em>' + esc(t(p.k === 'm1' ? 'mate1' : p.k === 'm2' ? 'mate2' : 'tactic')) + '</em></div><div class="bwrap"><div class="board" id="board"></div></div><div class="pfeed" id="pf"></div></section>' +
      '<aside class="side"><div class="acts" id="acts"><button class="act" id="ph"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2h5c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z"/></svg><span>' + esc(t('hint')) + '</span></button><button class="act" id="ps"><svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span>' + esc(t('showSol')) + '</span></button><button class="act pri" id="pn"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg><span>' + esc(t('next')) + '</span></button></div></aside></main>';
    var bd = new SB.Board($('#board'), { orient: me, set: S.set, board: S.board, coords: !!S.prefs.coords, anim: S.prefs.anim,
      canMove: function (c) { return !done && c === me && (pos.side ? 'b' : 'w') === me; },
      targets: function (from) { var s = E.sqOf(from), out = []; pos.legal().forEach(function (m) { if (E.from(m) === s) out.push({ to: E.sqName(E.to(m)), cap: !!(E.flags(m) & E.F.CAP) }); }); return out; },
      onMove: async function (from, to) {
        var cands = pos.legal().filter(function (m) { return E.from(m) === E.sqOf(from) && E.to(m) === E.sqOf(to); }); if (!cands.length) return false;
        var m = cands[0]; if (cands.length > 1) { var k = await bd.promo(to, me); if (!k) return false; m = cands.filter(function (x) { return 'pnbrqk'[E.promo(x) - 1] === k; })[0]; }
        var u = pos.uci(m), want = p.s[step], last = step >= total - 1;
        pos.make(m); var mate = pos.status().reason === 'checkmate';
        var ok = u === want || (p.k !== 't' && last && mate);
        if (!ok) { pos.unmake(); bd.set(pos, { anim: true, last: lastOf() }); bd.shake(); sfx('bad'); feed(t('tryAgain'), 'bad'); if (!failed) { failed = true; rate(false); } return true; }
        sfx(mate ? 'check' : (E.flags(m) & E.F.CAP) ? 'capture' : 'move'); if (E.flags(m) & E.F.CAP) fxCapture(bd, to, me === 'w' ? 'b' : 'w'); bd.set(pos, { anim: true, last: [from, to], check: pos.inCheck() ? E.sqName(pos.king[pos.side]) : null, tip: mate ? E.sqName(pos.king[pos.side]) : null });
        step++;
        if (step >= total || mate) { win(); return true; }
        feed(t('correct'), 'ok');
        setTimeout(function () { var r = pos.fromUci(p.s[step]); if (!r) return win(); var f = E.sqName(E.from(r)), tt2 = E.sqName(E.to(r)); pos.make(r); step++; sfx('move'); bd.set(pos, { anim: true, last: [f, tt2], check: pos.inCheck() ? E.sqName(pos.king[pos.side]) : null }); if (step >= total) win(); }, 800);
        return true;
      } });
    function lastOf() { return null; }
    bd.set(pos, { anim: false });
    function feed(s, cls) { var f = $('#pf'); f.className = 'pfeed on ' + (cls || ''); f.textContent = s; }
    function rate(ok) { var exp = 1 / (1 + Math.pow(10, (p.r - S.pelo) / 400)), d = Math.round(24 * ((ok ? 1 : 0) - exp)); S.pelo = Math.max(100, S.pelo + d); if (!ok) S.puz.streak = 0; save(); return d; }
    function win() {
      if (done) return; done = true; var key = hashStr(p.f), first = !S.puz.done[key], d = failed ? 0 : rate(true);
      S.puz.done[key] = 1; if (!failed) S.puz.streak = (S.puz.streak || 0) + 1;
      var coins = 0; if (first) coins += failed ? 2 : 5; if (daily && !S.puz.daily[today()]) { S.puz.daily[today()] = 1; coins += 25; }
      save(); if (coins) addCoins(coins);
      sfx('ok'); feed('✓ ' + t('puzzleDone') + (d ? ' · ' + (d > 0 ? '+' : '') + d : '') + (coins ? ' · 🪙 +' + coins : ''), 'ok big');
      $('#pn').classList.add('glow');
    }
    $('#gq').onclick = function () { location.hash = 'puzzles'; route(); };
    $('#ph').onclick = function () { var x = solAt(step); if (done || !x) return; bd.hint(x.slice(0, 2)); if (!failed) { failed = true; rate(false); } };
    $('#ps').onclick = function () { if (done) return; if (!failed) { failed = true; rate(false); } var x = solAt(step); if (x) bd.arrows([{ f: x.slice(0, 2), t: x.slice(2, 4), c: 'g' }]); };
    $('#pn').onclick = function () { nextPuzzle(kind); };
    cleanup = function () {};
    view.puz = ref;
  }

  /* ======================================================================= shop */
  function shopScreen(tab) {
    tab = tab || view.shopTab || 'sets'; view.shopTab = tab;
    var nSets = PZ.setOrder.length, nBoards = PZ.boardOrder.length, h = '<div class="shophero"><div><h2>' + esc(t('shopH')) + '</h2><p class="sub">' + esc(t('shopP')) + '</p><p class="shopn">' + esc(tf('setsCount', { n: nSets })) + ' · ' + esc(tf('boardsCount', { n: nBoards })) + ' · ' + esc(t('realistic')) + '</p></div><div class="bal">🪙 <b>' + S.coins + '</b></div></div>' +
      '<div class="seg stabs">' + [['sets', '♞', 'setsT'], ['boards', '▦', 'boardsT'], ['fx', '✨', 'fxT'], ['snd', '🔊', 'sndT']].map(function (x) { return '<button data-t="' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + ' ' + esc(t(x[2])) + '</button>'; }).join('') + '</div>';
    function label(own, on, price) { return on ? '<em class="eq">✓ ' + esc(t('equipped')) + '</em>' : own ? '<em>' + esc(t('equip')) + '</em>' : '<em class="price">🪙 ' + price + '</em>'; }
    if (tab === 'sets' || tab === 'boards') {
      var items = tab === 'sets' ? PZ.setOrder.map(function (id) { return { id: id, o: PZ.sets[id], own: S.owned.sets.indexOf(id) >= 0, on: S.set === id }; }) : PZ.boardOrder.map(function (id) { return { id: id, o: PZ.boards[id], own: S.owned.boards.indexOf(id) >= 0, on: S.board === id }; });
      h += '<div class="shopgrid">' + items.map(function (it) {
        var B = PZ.boards[S.board];
        var prev = tab === 'sets' ? '<div class="sprev" style="' + esc('--l:' + B.l + ';--d:' + B.d) + '">' + ['wk', 'bq', 'wn', 'bn', 'wr', 'bp'].map(function (c, i) { return '<i class="' + (i % 2 === (i < 3 ? 0 : 1) ? 'l' : 'd') + '"><img alt="" loading="lazy" src="' + PZ.img(it.id, c) + '"></i>'; }).join('') + '</div>'
          : '<div class="bprev" data-board="' + it.id + '" style="' + esc('--l:' + it.o.l + ';--d:' + it.o.d + ';--tex:' + (PZ.tex(it.o.tex) || 'none') + ';--texd:' + (PZ.tex(it.o.texd || it.o.tex) || 'none') + ';--frame:' + PZ.tex(it.o.frame) + ';--gloss:' + (it.o.gloss || 'none')) + '">' + Array.apply(null, Array(16)).map(function (_, i) { return '<i class="' + ((Math.floor(i / 4) + i) % 2 ? 'd' : 'l') + '" style="background-position:' + (i * 53 % 240) + 'px ' + (i * 97 % 240) + 'px">' + (i === 5 ? '<img alt="" src="' + PZ.img(S.set, 'wn') + '">' : i === 10 ? '<img alt="" src="' + PZ.img(S.set, 'bq') + '">' : '') + '</i>'; }).join('') + '</div>';
        return '<button class="item' + (it.on ? ' on' : '') + (it.own ? ' own' : '') + '" data-id="' + it.id + '">' + prev + '<span class="iname"><b>' + esc(tx(it.o.name)) + '</b>' + label(it.own, it.on, it.o.price) + '</span></button>';
      }).join('') + '</div>';
    } else {
      var groups = tab === 'fx' ? [['cap', 'capFx'], ['win', 'winFx']] : [['snd', 'sndT']];
      groups.forEach(function (g) {
        var list = PZ.fx[g[0]];
        h += '<h3 class="lab">' + esc(t(g[1])) + '</h3><div class="fxgrid">' + Object.keys(list).map(function (id) {
          var o = list[id], own = S.owned[g[0]].indexOf(id) >= 0, on = S.fx[g[0]] === id;
          return '<div class="fxi' + (on ? ' on' : '') + '"><button class="fxs" data-pv="' + g[0] + ':' + id + '" aria-label="' + esc(t('preview')) + '"><span class="fxe">' + o.icon + '</span><span class="fxplay">▶</span></button><span class="iname"><b>' + esc(tx(o.name)) + '</b>' + label(own, on, o.price) + '</span><button class="btn sm' + (on ? '' : own ? '' : ' pri') + '" data-fx="' + g[0] + ':' + id + '"' + (on ? ' disabled' : '') + '>' + (on ? '✓' : own ? esc(t('equipTxt')) : '🪙 ' + o.price) + '</button></div>';
        }).join('') + '</div>';
      });
    }
    shell('shop', h);
    $$('[data-t]').forEach(function (b) { b.onclick = function () { shopScreen(b.getAttribute('data-t')); }; });
    $$('.item').forEach(function (b) { b.onclick = function () { buy(tab, b.getAttribute('data-id')); }; });
    $$('[data-fx]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-fx').split(':'); buy(k[0], k[1]); }; });
    $$('[data-pv]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-pv').split(':'); preview(k[0], k[1], b); }; });
  }
  function preview(kind, id, el) {
    if (kind === 'snd') { var on = S.prefs.sound; S.prefs.sound = 1; ['move', 'capture', 'check'].forEach(function (x, i) { setTimeout(function () { sfx(x, id); }, i * 380); }); S.prefs.sound = on; setTimeout(function () { S.prefs.sound = on; }, 1200); return; }
    if (kind === 'cap') { var r = el.getBoundingClientRect(); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); fxAt(el, r.width / 2, r.height / 2, r.width * .8, id, 'b'); sfx('capture'); return; }
    if (kind === 'win') { var d = document.createElement('div'); d.className = 'fxwin'; d.innerHTML = winFx(id); document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3600); }
  }
  async function buy(tab, id) {
    var isFx = tab === 'cap' || tab === 'win' || tab === 'snd';
    var list = tab === 'sets' ? S.owned.sets : tab === 'boards' ? S.owned.boards : S.owned[tab], o = tab === 'sets' ? PZ.sets[id] : tab === 'boards' ? PZ.boards[id] : PZ.fx[tab][id];
    if (list.indexOf(id) < 0) {
      if (S.coins < o.price) { toast(tf('notEnough', { n: o.price - S.coins })); sfx('bad'); return; }
      var big = tab === 'sets' ? '<div class="bigprev">' + ['wk', 'wq', 'wn', 'bk', 'bq', 'bn'].map(function (c) { return '<img alt="" src="' + PZ.img(id, c) + '">'; }).join('') + '</div>' : tab === 'boards' ? '<div class="bigprev b"><div class="board" id="bpb"></div></div>' : '<div class="bigprev fx"><span>' + o.icon + '</span></div>';
      var d = sheet(big + '<h3>' + esc(tx(o.name)) + '</h3><p class="sub">' + esc(tf('buyQ', { n: tx(o.name), p: o.price })) + '</p><div class="row2"><button class="btn" data-a="0">' + esc(t('cancel')) + '</button><button class="btn pri" data-a="1">🪙 ' + o.price + ' · ' + esc(t('buy')) + '</button></div>');
      if (tab === 'boards') { var pb = new SB.Board($('#bpb', d), { set: S.set, board: id, coords: true, anim: 0 }); pb.set(new E.Pos('r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 4 5'), { anim: false, last: ['f8', 'c5'] }); }
      var yes = await new Promise(function (ok) { $$('[data-a]', d).forEach(function (b) { b.onclick = function () { closeSheet(d); ok(b.getAttribute('data-a') === '1'); }; }); d.addEventListener('click', function (e) { if (e.target === d) ok(false); }); });
      if (!yes) return;
      S.coins -= o.price; S.buys = S.buys || {}; S.buys[(isFx ? 'fx:' : '') + tab + ':' + id] = o.price; list.push(id); toast('✨ ' + t('bought2')); sfx('end');
    }
    if (tab === 'sets') S.set = id; else if (tab === 'boards') S.board = id; else S.fx[tab] = id;
    save(); shopScreen(isFx ? (tab === 'snd' ? 'snd' : 'fx') : tab);
  }
  /* ======================================================================= me */
  function meScreen() {
    var st = S.stats, n = st.w + st.d + st.l, pct = n ? Math.round(st.w / n * 100) : 0, CS = window.CID_SYNC, signed = CS && CS.auth && CS.auth();
    var h = '<div class="mehero"><div class="ring" style="--p:' + pct + '"><b>' + pct + '%</b><small>' + esc(t('wins')) + '</small></div><div><h2>' + esc(myName()) + '</h2><p class="sub">' + n + ' ' + esc(t('games')) + ' · ' + st.w + ' / ' + st.d + ' / ' + st.l + '</p><div class="chips"><span>♟️ ' + S.elo + '</span><span>🧩 ' + S.pelo + '</span><span>🪙 ' + S.coins + '</span></div></div></div>' +
      '<h3 class="lab">' + esc(t('chooseBot')) + '</h3><div class="botwins">' + BOTS.map(function (b, i) { var r = S.bots[i] || {}; return '<span class="' + (r.w ? 'beat' : '') + '" style="--c:' + b.c + '" title="' + esc(botName(i)) + '"><i>' + b.e + '</i><small>' + (r.w || 0) + '</small></span>'; }).join('') + '</div>' +
      '<h3 class="lab">' + esc(t('history')) + '</h3>' + histList(20) +
      '<h3 class="lab">' + esc(t('settings')) + '</h3><div class="card set">' +
      '<label class="fld"><span>' + esc(t('name')) + '</span><input id="nm" maxlength="24" value="' + esc(S.name) + '" placeholder="' + esc(myName()) + '"></label>' +
      '<div class="fld"><span>' + esc(t('lang')) + '</span><div class="seg">' + [['u', 'O‘zbekcha'], ['e', 'English'], ['r', 'Русский']].map(function (l) { return '<button data-l="' + l[0] + '" class="' + (L() === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="fld"><span>' + esc(t('anim')) + '</span><div class="seg">' + ['animOff', 'animFast', 'animNorm', 'animSlow'].map(function (k, i) { return '<button data-an="' + i + '" class="' + (S.prefs.anim === i ? 'on' : '') + '">' + esc(t(k)) + '</button>'; }).join('') + '</div></div>' +
      [['sound', 'sound'], ['haptic', 'haptics'], ['coords', 'coords'], ['dots', 'dots'], ['premove', 'premove'], ['autoQ', 'autoQ'], ['eval', 'evalBar'], ['rotate', 'rotate']].map(function (k) { return '<label class="tgl"><span><b>' + esc(t(k[1])) + '</b></span><input type="checkbox" data-pf="' + k[0] + '"' + (S.prefs[k[0]] ? ' checked' : '') + '><i></i></label>'; }).join('') + '</div>' +
      '<div class="card cid' + (signed ? ' on' : '') + '"><b>c-ID</b><p>' + esc(signed ? t('cidOn') : t('cidOff')) + '</p>' + (signed ? '' : '<button class="btn pri" id="cidin">' + esc(t('cidBtn')) + '</button>') + '</div>' +
      '<button class="btn ghost danger-t" id="rst">' + esc(t('resetAll')) + '</button>';
    shell('me', h);
    $('#nm').onchange = function () { S.name = this.value.trim().slice(0, 24); save(); };
    $$('[data-l]').forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); save(); document.documentElement.lang = { u: 'uz', e: 'en', r: 'ru' }[L()]; meScreen(); }; });
    $$('[data-an]').forEach(function (b) { b.onclick = function () { S.prefs.anim = +b.getAttribute('data-an'); save(); meScreen(); }; });
    $$('[data-pf]').forEach(function (b) { b.onchange = function () { S.prefs[b.getAttribute('data-pf')] = b.checked ? 1 : 0; save(); }; });
    var ci = $('#cidin'); if (ci) ci.onclick = function () { CS.signIn('Shaxmat'); };
    $('#rst').onclick = async function () { if (await ask(t('resetQ'), '', t('resetAll'), true)) { S = Object.assign(blank(), { lang: S.lang, gift: 1 }); save(); location.hash = 'home'; route(); } };
  }

  /* ======================================================================= online, through Clivo */
  var NET = { ready: false, p: null, people: {} };
  function clivo() {
    if (NET.p) return NET.p;
    NET.p = new Promise(function (ok, no) {
      function need(src) { return new Promise(function (a, b) { var s = document.createElement('script'); s.src = src; s.onload = a; s.onerror = b; document.head.appendChild(s); }); }
      (window.supabase ? Promise.resolve() : need('../assets/js/vendor/supabase.js?v=2120')).then(function () { return window.ClivoDB ? null : need('../clivo/clivo-db.js?v=9'); })
        .then(function () { return window.ClivoDB.start(); }).then(function () { window.ClivoDB.live(); NET.ready = true; ok(window.ClivoDB); }).catch(function (e) { NET.p = null; no(e); });
    });
    return NET.p;
  }
  async function person(DB, uid) { if (!uid) return null; if (NET.people[uid]) return NET.people[uid]; try { var p = await DB.profile(uid); NET.people[uid] = { name: p.name, photo: p.avatar && /^ph:/.test(p.avatar) && DB.photoUrl ? DB.photoUrl(p.avatar.slice(3)) : null }; } catch (e) { NET.people[uid] = { name: '…' }; } return NET.people[uid]; }
  async function onlineHub() {
    shell('home', '<a class="backl" href="#home">← ' + esc(t('back')) + '</a><h2 class="ttl">⚔️ ' + esc(t('onlineH')) + '</h2><div id="on"><p class="sub">' + esc(t('connecting')) + '</p></div>', 'online');
    var box = $('#on'), CS = window.CID_SYNC;
    if (!(CS && CS.auth && CS.auth())) { box.innerHTML = '<div class="card cid"><p>' + esc(t('onlineNeed')) + '</p><button class="btn pri" id="cidin">' + esc(t('cidBtn')) + '</button></div>'; $('#cidin').onclick = function () { CS && CS.signIn('Shaxmat'); }; return; }
    var DB; try { DB = await clivo(); } catch (e) { box.innerHTML = '<div class="card"><p>' + esc(t('onlineNeed')) + '</p><a class="btn pri" href="../clivo/">Clivo</a></div>'; return; }
    if (!$('#on')) return;
    var tc = 2, color = 'r', chats = [], games = [];
    try { chats = (await DB.myChats()).filter(function (c) { return c.kind !== 'channel' && c.kind !== 'saved'; }); } catch (e) {}
    try { games = await DB.games('chess'); } catch (e) {}
    var me = DB.me.id, states = games.map(function (g) { return { g: g, st: O.reduce(g) }; });
    var open = states.filter(function (x) { return !x.st.started && !x.st.result && x.g.created_by !== me; }),
      mine = states.filter(function (x) { return x.st.started && !x.st.result && x.st.colorOf(me); }),
      waitingMine = states.filter(function (x) { return !x.st.started && !x.st.result && x.g.created_by === me; }),
      done = states.filter(function (x) { return x.st.result && x.st.colorOf(me); }).slice(0, 8);
    await Promise.all(states.map(function (x) { return Promise.all([person(DB, x.st.players.w), person(DB, x.st.players.b), person(DB, x.g.created_by)]); }));
    var chatTitle = function (c) { return c.kind === 'dm' && c.other ? c.other.name : c.title; };
    var byChat = {}; chats.forEach(function (c) { byChat[c.id] = c; });
    var lobby = chats.filter(function (c) { return c.slug === 'games'; })[0];
    chats.sort(function (a, b) { return (b.kind === 'dm') - (a.kind === 'dm'); });
    function gRow(x, btn) { var o = x.st, w = NET.people[o.players.w] || {}, b = NET.people[o.players.b] || {}, c = byChat[x.g.chat_id]; return '<a class="grow" href="#g/' + x.g.id + '"><div class="hm">' + miniFor(o.pos.fen(), { orient: o.colorOf(me) || 'w', last: o.moves.length ? [o.moves[o.moves.length - 1].slice(0, 2), o.moves[o.moves.length - 1].slice(2, 4)] : null }) + '</div><div class="hi"><b>' + esc((o.players.w ? w.name : '?') + ' — ' + (o.players.b ? b.name : '?')) + '</b><small>' + esc((o.tc ? tcLabel([o.tc.base / 60000, o.tc.inc / 1000]) : '∞') + ' · ' + (c ? chatTitle(c) : '')) + '</small></div>' + (btn || '') + '</a>'; }
    box.innerHTML = '<div class="card chal"><h3>' + esc(t('challenge')) + '</h3><p class="sub">' + esc(t('challengeP')) + '</p>' +
      '<div class="seg tcs">' + TCS.map(function (x, i) { return '<button data-t="' + i + '" class="' + (tc === i ? 'on' : '') + '">' + (x ? '<b>' + x[0] + '</b><small>+' + x[1] + '</small>' : '<b>∞</b><small>' + esc(t('noClock')) + '</small>') + '</button>'; }).join('') + '</div>' +
      '<div class="colors sm">' + [['w', 'wk', 'white'], ['r', '', 'random'], ['b', 'bk', 'black']].map(function (c) { return '<button data-c="' + c[0] + '" class="' + (color === c[0] ? 'on' : '') + '">' + (c[1] ? '<img alt="" src="' + PZ.img(S.set, c[1]) + '">' : '<span class="half"><img alt="" src="' + PZ.img(S.set, 'wk') + '"><img alt="" src="' + PZ.img(S.set, 'bk') + '"></span>') + '<small>' + esc(t(c[2])) + '</small></button>'; }).join('') + '</div>' +
      '<div class="chats">' + (lobby ? '<button class="crow lobby" data-ch="' + lobby.id + '"><span class="av" style="--c:#FF9B3D"><i>🎲</i></span><b>' + esc(t('lobby')) + '</b><em>→</em></button>' : '') + chats.filter(function (c) { return c !== lobby; }).slice(0, 30).map(function (c) { return '<button class="crow" data-ch="' + c.id + '"><span class="av" style="--c:' + (c.color || '#5B7CFF') + '"><i>' + esc(c.kind === 'dm' ? (chatTitle(c) || '?').slice(0, 1) : (c.emoji || '💬')) + '</i></span><b>' + esc(chatTitle(c)) + '</b><em>→</em></button>'; }).join('') + '</div></div>' +
      (waitingMine.length ? '<h3 class="lab">' + esc(t('waiting')) + '</h3><div class="hist">' + waitingMine.map(function (x) { return gRow(x); }).join('') + '</div>' : '') +
      '<h3 class="lab">' + esc(t('openCh')) + '</h3><div class="hist">' + (open.length ? open.map(function (x) { return gRow(x, '<button class="btn pri sm" data-acc="' + x.g.id + '">' + esc(t('accept')) + '</button>'); }).join('') : '<p class="empty">' + esc(t('none')) + '</p>') + '</div>' +
      '<h3 class="lab">' + esc(t('myGames')) + '</h3><div class="hist">' + (mine.length ? mine.map(function (x) { return gRow(x); }).join('') : '<p class="empty">' + esc(t('none')) + '</p>') + '</div>' +
      (done.length ? '<h3 class="lab">' + esc(t('finished')) + '</h3><div class="hist">' + done.map(function (x) { return gRow(x, '<span class="res ' + (x.st.result.result === '1/2-1/2' ? 'd' : x.st.result.winner === me ? 'w' : 'l') + '">' + (x.st.result.result === '1/2-1/2' ? '½' : x.st.result.winner === me ? '+' : '−') + '</span>'); }).join('') + '</div>' : '');
    $$('[data-t]', box).forEach(function (b) { b.onclick = function () { tc = +b.getAttribute('data-t'); $$('[data-t]', box).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $$('[data-c]', box).forEach(function (b) { b.onclick = function () { color = b.getAttribute('data-c'); $$('[data-c]', box).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $$('[data-ch]', box).forEach(function (b) { b.onclick = async function () { b.disabled = true; try { var id = await DB.gameNew(b.getAttribute('data-ch'), 'chess', { tc: TCS[tc], c: color, look: { set: S.set, board: S.board } }); toast('✓ ' + t('sent')); location.hash = 'g/' + id; } catch (e) { b.disabled = false; toast(String(e.message || e)); } }; });
    $$('[data-acc]', box).forEach(function (b) { b.onclick = async function (e) { e.preventDefault(); var id = b.getAttribute('data-acc'); try { await DB.gameMove(id, { a: 'join' }); location.hash = 'g/' + id; } catch (er) { toast(String(er.message || er)); } }; });
  }
  async function onlineGame(gid) {
    shell('home', '<p class="sub c">' + esc(t('connecting')) + '</p>', 'online');
    var DB; try { DB = await clivo(); } catch (e) { location.hash = 'online'; return; }
    var row; try { row = await DB.game(gid); } catch (e) { location.hash = 'online'; return; }
    var me = DB.me.id, st = O.reduce(row);
    if (!st.started && !st.result && row.created_by !== me) { try { await DB.gameMove(gid, { a: 'join' }); row = await DB.game(gid); st = O.reduce(row); } catch (e) {} }
    await Promise.all([person(DB, st.players.w), person(DB, st.players.b)]);
    var on = { gid: gid, row: row, st: st, me: me, people: NET.people, off: 0, DB: DB };
    var host = row.created_by === me, look = okLook(st.look) || (host ? { set: S.set, board: S.board } : { set: 'klassik', board: 'yongoq' });
    /* an older game without the host's look: the host adds it the first time they open it */
    if (host && !st.look && !st.result) DB.gameMove(gid, { a: 'look', set: S.set, board: S.board }).catch(function () {});
    playScreen({ mode: 'online', moves: st.moves, my: st.colorOf(me) || 'w', tc: st.tc ? [st.tc.base / 60000, st.tc.inc / 1000] : null, look: look }, on);
    if (st.result) { G.result = st.result; paint(false); bars(); actions(); }
    if (!st.started) waitingCard();
    var handler = async function (g) {
      if (!G || !G.online || g.id !== gid) return;
      var prev = G.online.st, ns = O.reduce(g); G.online.row = g; G.online.st = ns;
      var nl = okLook(ns.look); if (nl && (!G.look || nl.set !== G.look.set || nl.board !== G.look.board)) { G.look = nl; G.board.theme(nl.set, nl.board); bars(); }
      if (!prev.started && ns.started) { await Promise.all([person(DB, ns.players.w), person(DB, ns.players.b)]); G.my = ns.colorOf(me) || G.my; if (G.board.orient !== G.my) G.board.flip(G.my); var wc = $('.waitc'); if (wc) wc.remove(); sfx('ok'); }
      if (ns.moves.length > G.moves.length) { for (var i = G.moves.length; i < ns.moves.length; i++) play(ns.moves[i], false); }
      else if (ns.moves.length < G.moves.length || ns.moves.join() !== G.moves.join()) { G.moves = ns.moves.slice(); rebuild(); paint(true); }
      if (ns.draw && ns.draw !== me && !ns.result) drawOffer(ns.draw);
      if (ns.result && !G.result) finish(ns.result.result, ns.result.reason);
      bars(); status(); actions();
    };
    DB.on('game', handler);
    var poll = setInterval(function () { if (!G || !G.online) return; DB.game(gid).then(function (g) { if (JSON.stringify(g.moves).length !== JSON.stringify(G.online.row.moves).length) handler(g); }).catch(function () {}); }, 8000);
    var prevClean = cleanup; cleanup = function () { clearInterval(poll); handler = function () {}; if (prevClean) prevClean(); };
  }
  function waitingCard() {
    var c = document.createElement('div'); c.className = 'waitc'; c.innerHTML = '<div class="spin">♞</div><b>' + esc(t('waiting')) + '</b><p>' + esc(tf('waitingP', { c: '' }).replace('«»', '').replace('“”', '')) + '</p><a class="btn" href="../clivo/">' + esc(t('openChat')) + '</a>';
    var bw = $('.bwrap'); if (bw) bw.appendChild(c);
  }
  function drawOffer(uid) {
    if ($('.drawoff')) return; var p = NET.people[uid] || {}, el = document.createElement('div'); el.className = 'drawoff';
    el.innerHTML = '<span>🤝 ' + esc(tf('drawOffered', { n: p.name || '…' })) + '</span><button class="btn pri sm" data-d="1">' + esc(t('acceptDraw')) + '</button><button class="btn sm" data-d="0">' + esc(t('decline')) + '</button>';
    $('.side').insertBefore(el, $('.side').firstChild);
    $$('[data-d]', el).forEach(function (b) { b.onclick = function () { sendOnline({ a: b.getAttribute('data-d') === '1' ? 'draw' : 'nodraw' }); el.remove(); }; });
  }
  function sendOnline(m) {
    if (!G || !G.online) return; var DB = G.online.DB, gid = G.online.gid;
    DB.gameMove(gid, m).then(function (mv) { if (mv && mv.t && G && G.online) G.online.off = mv.t - Date.now(); }).catch(function (e) { toast(String(e.message || e)); DB.game(gid).then(function (g) { if (G && G.online) { G.online.st = O.reduce(g); G.moves = G.online.st.moves.slice(); rebuild(); paint(true); bars(); } }); });
  }

  /* c-ID: another device changed things */
  document.addEventListener('cid:synced', function () { var g = G; S = devOwn(load()); if (!g) route(); });
  window.clivoTopic = function () { return 'Shaxmat' + (G && G.sans && G.sans.length ? ' · ' + G.sans.slice(-4).join(' ') : ''); };
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  window.Shaxmat = { state: function () { return S; }, game: function () { return G; }, play: function (u) { return play(u, true); }, newGame: newGame };
  route();
})();
