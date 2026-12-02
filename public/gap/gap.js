/* Gap: Russian on the streets of Tashkent. A story map, scenes with the people you meet, and Padej-bot,
   who explains Russian cases through the Uzbek suffixes you already use. The course is in content.js.
   Saves to localStorage "gap.v1" and, through cidsync.js, to the learner's c-ID. */
(function () {
  'use strict';
  var G = window.GAP, ART = window.GAP_ART, KEY = 'gap.v1';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W = {
    u: { map: 'Xarita', stamps: 'Markalar', book: 'Daftar', me: 'Men', start: 'Boshlash', go: 'Davom', replay: 'Qaytadan', locked: 'Avvalgi joyni tugating',
      here: 'Shu yerga!', yourTurn: 'Sizning navbatingiz', pick: 'Javobni tanlang', build: 'Gapni yig‘ing', type: 'Ruscha yozing', quiz: 'Tushundingizmi?',
      check: 'Tekshirish', send: 'Yuborish', say: 'Aytish', listening: 'Eshityapman…', notheard: 'Tushunmadim. Yana ayting yoki tanlang', wrong: 'Yana urinib ko‘ring',
      wrongorder: 'So‘zlar tartibi yoki shakli boshqacha', answer: 'To‘g‘ri javob', latinok: 'Lotin harflarida ham bo‘ladi: privet → привет', tr: 'Tarjima', lat: 'Lotin',
      text: 'Matnni ko‘rsatish', voice: 'ovozli xabar', save: 'Daftarga', saved: 'Daftarga saqlandi', unsaved: 'Daftardan olindi', you: 'Siz', bot: 'Padej-bot',
      newStamp: 'Yangi marka!', openStamp: 'Markani ochish', sceneDone: 'Sahna tugadi', next: 'Keyingi joy', toMap: 'Xaritaga', allDone: 'Hamma joylar tugadi! Yangi sahnalar tez orada.',
      script: 'Matn', scriptH: 'Sahna matni', stampsP: 'Har bir marka — rus tilidagi kelishik va uning o‘zbekcha egizagi. Ular sahnalarda ochiladi.', lockedStamp: 'Sahnalarda ochiladi',
      uz: 'O‘zbekcha', ru: 'Ruscha', flip: 'Aylantirish', bookEmpty: 'Daftar bo‘sh. Sahnada 🔖 tugmasini bosib, iboralarni saqlang.', review: 'Takrorlash', due: 'ta takrorlash kerak',
      knew: 'Bildim', again: 'Yana', recall: 'Ruscha qanday aytiladi?', reveal: 'Ko‘rsatish', swipe: 'O‘ngga suring — bildim, chapga — yana', reviewDone: 'Barakalla! Hozircha takrorlash tugadi.',
      del: 'O‘chirish', name: 'Ismingiz', namep: 'Qahramonlar sizga shu ism bilan murojaat qiladi', lang: 'Ilova tili', speed: 'Ovoz tezligi', slow: 'Sekin', normal: 'Oddiy',
      showLat: 'Lotin yozuvini doim ko‘rsatish', showTr: 'Tarjimani doim ko‘rsatish', cidOn: 'Natijalaringiz c-ID’ga saqlanadi va har bir qurilmada siz bilan.',
      cidOff: 'c-ID bilan kiring: natijalar boshqa telefon va kompyuterda ham saqlanadi.', cidBtn: 'Telegram orqali kirish', cidNum: 'c-ID raqami va parol bilan', cidOpen: 'c-ID kartam',
      parts: 'sahna', starsW: 'yulduz', phrases: 'ibora', reset: 'Hammasini boshidan boshlash', resetq: 'Barcha natijalar va daftar o‘chirilsinmi?', novoice: 'Bu qurilmada ruscha ovoz yo‘q',
      welcomeH: 'Toshkent ko‘chalarida rus tili', welcomeP: 'Darslik yo‘q. Toshkent bo‘ylab yurasiz, odamlar siz bilan ruscha gaplashadi, siz javob berasiz. Xato qilsangiz, Padej-bot o‘zbekcha tushuntiradi.',
      yourname: 'Ismingiz nima?', letsgo: 'Yo‘lga chiqdik', tapHint: 'Bosing — davom etadi', streak: 'kun ketma-ket', orbit: 'Clive orbitasi' },
    e: { map: 'Map', stamps: 'Stamps', book: 'Notebook', me: 'Me', start: 'Start', go: 'Next', replay: 'Play again', locked: 'Finish the previous place first',
      here: 'Go here!', yourTurn: 'Your turn', pick: 'Choose your reply', build: 'Build the sentence', type: 'Type it in Russian', quiz: 'Did you get it?',
      check: 'Check', send: 'Send', say: 'Say it', listening: 'Listening…', notheard: 'Didn’t catch that. Say it again or tap one', wrong: 'Try again',
      wrongorder: 'The word order or a word form is different', answer: 'The answer', latinok: 'Latin letters work too: privet → привет', tr: 'Translation', lat: 'Latin',
      text: 'Show the text', voice: 'voice message', save: 'Save', saved: 'Saved to your notebook', unsaved: 'Removed from your notebook', you: 'You', bot: 'Padej-bot',
      newStamp: 'New stamp!', openStamp: 'Open the stamp', sceneDone: 'Scene complete', next: 'Next place', toMap: 'Back to the map', allDone: 'You’ve been everywhere! New scenes are coming.',
      script: 'Script', scriptH: 'The scene so far', stampsP: 'Each stamp is a Russian case and its Uzbek twin. You earn them in the scenes.', lockedStamp: 'Earned in the scenes',
      uz: 'Uzbek', ru: 'Russian', flip: 'Flip', bookEmpty: 'Your notebook is empty. Tap 🔖 in a scene to save a phrase.', review: 'Review', due: 'to review',
      knew: 'I knew it', again: 'Again', recall: 'How do you say it in Russian?', reveal: 'Show', swipe: 'Swipe right if you knew it, left to see it again', reviewDone: 'Well done! Nothing left to review for now.',
      del: 'Delete', name: 'Your name', namep: 'The people you meet call you by this name', lang: 'App language', speed: 'Voice speed', slow: 'Slow', normal: 'Normal',
      showLat: 'Always show Latin letters', showTr: 'Always show translations', cidOn: 'Your progress saves to your c-ID and follows you to every device.',
      cidOff: 'Sign in with c-ID to keep your progress on every phone and computer.', cidBtn: 'Sign in with Telegram', cidNum: 'With c-ID number and password', cidOpen: 'My c-ID card',
      parts: 'scenes', starsW: 'stars', phrases: 'phrases', reset: 'Start everything over', resetq: 'Delete all progress and your notebook?', novoice: 'No Russian voice on this device',
      welcomeH: 'Russian on the streets of Tashkent', welcomeP: 'No textbook. You walk through Tashkent, people speak Russian to you, and you answer. Make a mistake and Padej-bot explains it through Uzbek.',
      yourname: 'What’s your name?', letsgo: 'Let’s go', tapHint: 'Tap to continue', streak: 'day streak', orbit: 'Clive orbit' }
  };
  var PLACES = {
    uni: { u: 'Universitet', e: 'University', x: 92, y: 812 }, home: { u: 'Mahalla', e: 'The mahalla', x: 300, y: 706 },
    metro: { u: '«Paxtakor» metrosi', e: 'Pakhtakor metro', x: 104, y: 590 }, taxi: { u: 'Taksida', e: 'In a taxi', x: 302, y: 474 },
    bazaar: { u: 'Chorsu bozori', e: 'Chorsu bazaar', x: 96, y: 360 }, evening: { u: 'Kino oqshomi', e: 'Cinema night', x: 296, y: 246 },
    office: { u: 'Ofis', e: 'The office', x: 150, y: 120 }
  };

  /* ---------------- saved state (same shape as before, so progress carries over) ---------------- */
  function blank() { return { v: 1, name: '', lang: '', lat: 0, tr: 0, rate: 1, ep: {}, prog: {}, notes: {}, days: {}, seen: {} }; }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.v === 1 ? Object.assign(blank(), s) : blank(); } catch (e) { return blank(); } }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} document.dispatchEvent(new CustomEvent('cid:changed')); }
  function L() {
    if (S.lang === 'u' || S.lang === 'e') return S.lang;
    var s = {}; try { s = JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}; } catch (e) {}
    var l = s.lang || (navigator.language || 'en').slice(0, 2);
    return l === 'en' ? 'e' : 'u';
  }
  function t(k) { return (W[L()] || W.u)[k] || W.e[k] || k; }
  function tx(o) { return o ? (o[L()] || o.u || o.e || '') : ''; }
  function today() { return new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); }
  function markDay() { if (!S.days[today()]) { S.days[today()] = 1; save(); } }
  function streak() { var n = 0, d = Date.now() + 5 * 3600e3; while (S.days[new Date(d - n * 864e5).toISOString().slice(0, 10)]) n++; return n; }
  if (!S.name) { try { var pf = JSON.parse(localStorage.getItem('clive.profile') || 'null'); if (pf && pf.name) S.name = String(pf.name).split(' ')[0]; } catch (e) {} }

  /* ---------------- letters: Cyrillic ⇄ Latin ---------------- */
  var C2L = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  var VOW = 'аеёиоуыэюяaeiouy';
  function toLat(s) {
    var out = '', prev = ' ';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i], lo = ch.toLowerCase(), r = C2L[lo];
      if (r == null) { out += ch; prev = ch; continue; }
      if (lo === 'е' && (/[\s«"(—-]/.test(prev) || VOW.indexOf(prev.toLowerCase()) >= 0 || prev === 'ь' || prev === 'ъ')) r = 'ye';
      if (lo === 'ь' || lo === 'ъ') r = '’';
      if (ch !== lo) r = r.charAt(0).toUpperCase() + r.slice(1);
      out += r; prev = ch;
    }
    return out;
  }
  var L2C = [['shch', 'щ'], ['sch', 'щ'], ['yo‘', 'йо'], ['yo\'', 'йо'], ['yo', 'ё'], ['yu', 'ю'], ['ya', 'я'], ['ye', 'е'], ['zh', 'ж'], ['kh', 'х'], ['ts', 'ц'], ['ch', 'ч'], ['sh', 'ш'], ['o‘', 'о'], ['o\'', 'о'], ['g‘', 'г'], ['g\'', 'г'],
    ['a', 'а'], ['b', 'б'], ['v', 'в'], ['w', 'в'], ['g', 'г'], ['d', 'д'], ['e', 'е'], ['z', 'з'], ['i', 'и'], ['k', 'к'], ['q', 'к'], ['l', 'л'], ['m', 'м'], ['n', 'н'], ['o', 'о'], ['p', 'п'], ['r', 'р'],
    ['s', 'с'], ['t', 'т'], ['u', 'у'], ['f', 'ф'], ['x', 'х'], ['h', 'х'], ['c', 'ц'], ['j', 'ж'], ['\'', 'ь'], ['’', 'ь']];
  function toCyr(s) {
    var out = '', i = 0;
    while (i < s.length) {
      var low = s.slice(i).toLowerCase(), hit = null;
      for (var k = 0; k < L2C.length; k++) if (low.indexOf(L2C[k][0]) === 0) { hit = L2C[k]; break; }
      if (!hit && low[0] === 'y') { var pv = out.slice(-1).toLowerCase(); hit = ['y', /[бвгджзклмнпрстфхцчшщ]/.test(pv) ? 'ы' : 'й']; }   /* after a consonant ы, otherwise й */
      if (!hit) { out += s[i]; i++; continue; }
      var src = s.substr(i, hit[0].length), r = hit[1];
      if (src[0] !== src[0].toLowerCase()) r = r.charAt(0).toUpperCase() + r.slice(1);
      out += r; i += hit[0].length;
    }
    return out;
  }
  /* compare answers loosely: Latin or Cyrillic, ё/е, ы/и/й, soft signs and punctuation don't matter */
  function norm(s) {
    s = String(s || '').toLowerCase().replace(/ё/g, 'е');
    if (/[а-я]/.test(s)) s = toLat(s);
    s = s.replace(/[’'`ʼ‘]/g, '').replace(/[^a-z0-9 ]+/g, ' ');
    s = s.replace(/shch|sch/g, 'sh').replace(/zh/g, 'j').replace(/kh|h/g, 'x').replace(/ye/g, 'e').replace(/yo/g, 'o').replace(/[yi]+/g, 'i').replace(/c(?!h)/g, 'ts').replace(/w/g, 'v').replace(/q/g, 'k');
    s = s.replace(/(.)\1+/g, '$1');
    return s.replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j; if (!m) return n; if (!n) return m;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function sim(a, b) { a = norm(a); b = norm(b); return 1 - lev(a, b) / Math.max(1, a.length, b.length); }

  function nm() { return S.name || (L() === 'e' ? 'friend' : 'do‘stim'); }
  function fill(s, cyr) { return String(s || '').replace(/\{name\}/g, cyr ? toCyr(nm()) : nm()); }
  /* [highlight] → <mark> */
  function hl(s) { return esc(s).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>'); }

  function contact(id) { return G.contacts.filter(function (c) { return c.id === id; })[0]; }
  function activeEp() { for (var i = 0; i < G.order.length; i++) if (!S.ep[G.order[i]]) return G.order[i]; return null; }
  function unlocked(e) { return !!S.ep[e] || e === activeEp(); }
  function starsFor(m) { return m <= 1 ? 3 : m <= 3 ? 2 : 1; }
  function totalStars() { return Object.keys(S.ep).reduce(function (n, k) { return n + (S.ep[k].stars || 0); }, 0); }
  function seenCard(id) { return !!S.seen[id] || !!(G.cards[id] && G.cards[id].always); }
  function noteId(r) { var h = 0; r = String(r); for (var i = 0; i < r.length; i++) h = (h * 31 + r.charCodeAt(i)) >>> 0; return 'n' + h.toString(36); }
  function starRow(n, big) { var s = ''; for (var i = 0; i < 3; i++) s += '<i class="' + (i < n ? 'on' : '') + '">★</i>'; return '<span class="stars' + (big ? ' big' : '') + '">' + s + '</span>'; }

  var IC = {
    map: '<svg viewBox="0 0 24 24"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
    stamp: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="2.4 2"/><path d="M9 14l2-5 2 5M9.8 12.3h2.4"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
    me: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    ear: '<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    mark: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M21.5 2.5L10.5 13.5M21.5 2.5l-7 19-4-8.5-8.5-4z"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M9 6h12M9 12h12M9 18h12M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    orbit: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    flame: '<svg viewBox="0 0 24 24"><path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-9-1 2-2 3-3.5 3.5C11 7 11 4 9 2c0 4-4 6.5-4 12 0 4.3 3 8 7 8z" fill="currentColor" stroke="none"/></svg>'
  };

  /* ---------------- routing ---------------- */
  var app = $('#app'), view = {};
  function route() {
    stopPlay();
    var old = $('body > .sheet'); if (old) old.remove();
    var h = (location.hash || '').slice(1).split('/');
    view = { tab: h[0] || 'map', arg: h[1] || null };
    if (!S.name && !S.welcomed) return welcome();
    document.documentElement.lang = L() === 'e' ? 'en' : 'uz';
    if (view.tab === 'play' && G.episodes[view.arg] && unlocked(view.arg)) return play(view.arg);
    if (view.tab === 'stamps') return shell(stampsView);
    if (view.tab === 'book') return shell(bookView);
    if (view.tab === 'me') return shell(meView);
    view.tab = 'map'; shell(mapView);
  }
  window.addEventListener('hashchange', route);
  function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }

  function shell(fill) {
    app.className = 'app tabbed';
    var due = dueNotes().length;
    app.innerHTML = '<header class="top"><a class="brand" href="#map">' + logo() + '<b>Gap</b></a>' +
      '<span class="chips"><span class="chip st" title="' + esc(t('starsW')) + '">★ ' + totalStars() + '</span><span class="chip fl" title="' + esc(t('streak')) + '">' + IC.flame + streak() + '</span></span>' +
      '<a class="orb" href="../" title="' + esc(t('orbit')) + '" aria-label="' + esc(t('orbit')) + '">' + IC.orbit + '</a></header>' +
      '<main class="page" id="page"></main>' +
      '<nav class="dock" aria-label="Gap">' + [['map', 'map'], ['stamps', 'stamp'], ['book', 'book'], ['me', 'me']].map(function (x) {
        return '<a href="#' + x[0] + '" class="' + (view.tab === x[0] ? 'on' : '') + '">' + IC[x[1]] + '<span>' + esc(t(x[0])) + '</span>' + (x[0] === 'book' && due ? '<em>' + due + '</em>' : '') + '</a>';
      }).join('') + '</nav>';
    fill($('#page'));
  }
  function logo() { return '<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c-7 0-12 5-12 12 0 9 12 22 12 22s12-13 12-22c0-7-5-12-12-12z" fill="#E2574C"/><circle cx="20" cy="15" r="6.5" fill="#FFF8EE"/><path d="M16.5 15h2M21.5 15h2" stroke="#1F1A3D" stroke-width="2.4" stroke-linecap="round"/></svg>'; }

  /* ---------------- welcome ---------------- */
  function welcome() {
    app.className = 'app welcome';
    app.innerHTML = '<div class="wel"><div class="wel-art">' + ART.scene('bazaar') + '<div class="wel-who">' + ART.person('dima') + ART.person('galya') + ART.person('rustam') + '</div></div>' +
      '<div class="wel-card"><div class="brandbig">' + logo() + '<b>Gap</b></div><h1>' + esc(t('welcomeH')) + '</h1><p>' + esc(t('welcomeP')) + '</p>' +
      '<form id="wf"><label>' + esc(t('yourname')) + '<input id="wn" maxlength="24" autocomplete="given-name" value="' + esc(S.name) + '" required></label>' +
      '<div class="seg"><button type="button" data-l="u" class="' + (L() === 'u' ? 'on' : '') + '">O‘zbekcha</button><button type="button" data-l="e" class="' + (L() === 'e' ? 'on' : '') + '">English</button></div>' +
      '<button class="btn pri big" type="submit">' + esc(t('letsgo')) + ' →</button></form></div></div>';
    $$('[data-l]').forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); var n = $('#wn').value; welcome(); $('#wn').value = n; }; });
    $('#wf').onsubmit = function (e) { e.preventDefault(); var n = $('#wn').value.trim(); if (!n) return; S.name = n.slice(0, 24); S.welcomed = 1; save(); go('map'); };
  }

  /* ---------------- the map ---------------- */
  function curveThrough(pts) { return pts.reduce(function (d, p, i) { if (!i) return 'M' + p.x + ' ' + p.y; var q = pts[i - 1]; return d + ' C' + q.x + ' ' + (q.y - 60) + ' ' + p.x + ' ' + (p.y + 60) + ' ' + p.x + ' ' + p.y; }, ''); }
  function mapView(page) {
    var a = activeEp(), pts = G.order.map(function (e) { return PLACES[G.episodes[e].scene]; });
    var doneN = G.order.filter(function (e) { return S.ep[e]; }).length;
    var pins = G.order.map(function (e) {
      var ep = G.episodes[e], p = PLACES[ep.scene], c = contact(ep.who), st = S.ep[e] ? 'done' : e === a ? 'now' : 'lock';
      return '<a class="pin ' + st + (p.x > 200 ? ' r' : '') + '" ' + (st === 'lock' ? 'role="link" aria-disabled="true"' : 'href="#play/' + e + '"') + ' style="left:' + (p.x / 4) + '%;top:' + (p.y / 9.4) + '%;--c:' + c.c + '">' +
        '<span class="face">' + ART.person(ep.who) + (st === 'lock' ? '<i class="lk">' + IC.lock + '</i>' : '') + '</span>' +
        '<span class="lbl"><b>' + esc(tx(p)) + '</b><small>' + (st === 'done' ? starRow(S.ep[e].stars) : st === 'now' ? esc(t('here')) : esc(c.name)) + '</small></span>' +
        (st === 'now' ? '<span class="ping"></span>' : '') + '</a>';
    }).join('');
    page.innerHTML = '<section class="mapwrap"><div class="map" id="map">' +
      '<svg class="mapart" viewBox="0 0 400 940" preserveAspectRatio="none" aria-hidden="true">' +
        '<rect width="400" height="940" fill="#F6EBD6"/>' +
        '<path d="M-20 300 Q120 260 200 330 T420 300" stroke="#9FD7F0" stroke-width="34" fill="none"/><path d="M-20 300 Q120 260 200 330 T420 300" stroke="#C8EAF8" stroke-width="14" fill="none"/>' +
        '<ellipse cx="320" cy="860" rx="90" ry="60" fill="#CDE7B0"/><ellipse cx="40" cy="160" rx="80" ry="70" fill="#CDE7B0"/><ellipse cx="360" cy="560" rx="60" ry="50" fill="#CDE7B0"/>' +
        '<path d="M0 640 H400 M0 420 H400 M200 0 V940" stroke="#fff" stroke-width="16" opacity=".8"/><path d="M0 640 H400 M0 420 H400 M200 0 V940" stroke="#E7D7BC" stroke-width="2" stroke-dasharray="8 8"/>' +
        '<path d="' + curveThrough(pts) + '" stroke="#1F1A3D" stroke-opacity=".22" stroke-width="7" fill="none" stroke-dasharray="2 12" stroke-linecap="round"/>' +
        (doneN ? '<path d="' + curveThrough(pts.slice(0, Math.min(doneN + 1, pts.length))) + '" stroke="#E2574C" stroke-width="7" fill="none" stroke-linecap="round"/>' : '') +
      '</svg>' + pins + '</div>' +
      (a ? '' : '<p class="alldone">🎉 ' + esc(t('allDone')) + '</p>') + '</section>';
    var now = $('.pin.now'); if (now) setTimeout(function () { now.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); }, 60);
    $$('.pin.lock').forEach(function (p) { p.onclick = function () { toast(t('locked')); }; });
  }

  /* ---------------- voice ---------------- */
  var ruVoice = null;
  function pickVoice() { if (!window.speechSynthesis) return; var vs = speechSynthesis.getVoices().filter(function (v) { return /^ru/i.test(v.lang); }); ruVoice = vs.filter(function (v) { return /google|milena|yuri|natural|online/i.test(v.name); })[0] || vs[0] || null; }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(text, who, done) {
    if (!window.speechSynthesis) { if (done) done(); return false; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(String(text).replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, ''));
    u.lang = 'ru-RU'; if (ruVoice) u.voice = ruVoice;
    var c = who && contact(who), vo = (c && c.voice) || {};
    u.pitch = vo.pitch || 1; u.rate = (vo.rate || 1) * (S.rate || 1);
    u.onend = u.onerror = function () { if (done) done(); };
    speechSynthesis.speak(u);
    if (!ruVoice && speechSynthesis.getVoices().length) toast(t('novoice'));
    return true;
  }
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;

  /* ---------------- a scene ---------------- */
  var P = null;   /* the scene being played */
  function stopPlay() { if (P) P.dead = true; P = null; if (window.speechSynthesis) speechSynthesis.cancel(); }
  function prog(e) { return S.prog[e] || (S.prog[e] = { i: 0, m: 0, ch: {} }); }
  function play(e) {
    var ep = G.episodes[e], c = contact(ep.who), place = PLACES[ep.scene];
    if (S.ep[e] && !S.prog[e]) S.prog[e] = { i: 0, m: 0, ch: {}, intro: 1 };
    var p = prog(e);
    app.className = 'app playing scene-' + ep.scene + (S.lat ? ' lat' : '') + (S.tr ? ' tr' : '');
    app.innerHTML = '<div class="play" style="--c:' + c.c + '">' +
      '<div class="stage" id="stage">' + ART.scene(ep.scene) + '<div class="actor" id="actor">' + ART.person(ep.who) + '</div><div class="botpop" id="botpop">' + ART.bot() + '</div></div>' +
      '<header class="pbar"><a class="ib" href="#map" aria-label="' + esc(t('toMap')) + '">' + IC.back + '</a>' +
        '<div class="pt"><b>' + esc(tx(place)) + '</b><small>' + esc(tx(ep.title)) + ' · ' + esc(c.name) + '</small><span class="pbarline"><i id="pfill"></i></span></div>' +
        '<button class="tg' + (S.lat ? ' on' : '') + '" id="t-lat" type="button">' + esc(t('lat')) + '</button><button class="tg' + (S.tr ? ' on' : '') + '" id="t-tr" type="button">' + esc(t('tr')) + '</button>' +
        '<button class="ib" id="t-script" type="button" aria-label="' + esc(t('script')) + '">' + IC.list + '</button></header>' +
      '<section class="box" id="box" aria-live="polite"></section><div class="sheet" id="sheet" hidden></div></div>';
    $('#t-lat').onclick = function () { S.lat = S.lat ? 0 : 1; save(); this.classList.toggle('on'); app.classList.toggle('lat', !!S.lat); };
    $('#t-tr').onclick = function () { S.tr = S.tr ? 0 : 1; save(); this.classList.toggle('on'); app.classList.toggle('tr', !!S.tr); };
    $('#t-script').onclick = scriptSheet;
    P = { e: e, ep: ep, p: p, c: c, dead: false };
    markDay();
    if (!p.i || p.intro) intro(); else show();
  }
  function intro() {
    var ep = P.ep, c = P.c, box = $('#box');
    actor('');
    box.className = 'box intro';
    box.innerHTML = '<div class="introcard"><span class="tag" style="--c:' + c.c + '">' + esc(c.name) + '</span><h2>' + esc(tx(ep.title)) + '</h2><p>' + esc(tx(c.role)) + '</p>' +
      (S.ep[P.e] ? '<p>' + starRow(S.ep[P.e].stars) + '</p>' : '') +
      '<button class="btn pri big" type="button" id="begin">' + esc(S.ep[P.e] ? t('replay') : t('start')) + ' ▸</button></div>';
    $('#begin').onclick = function () { delete P.p.intro; save(); show(); };
  }
  function progressBar() { var f = $('#pfill'); if (f) f.style.width = Math.round(100 * P.p.i / P.ep.lines.length) + '%'; }
  function actor(mode) { var a = $('#actor'), b = $('#botpop'); if (a) a.className = 'actor ' + (mode || ''); if (b) b.className = 'botpop' + (mode === 'bot' ? ' on' : ''); }

  function show() {
    if (!P || P.dead) return;
    var l = P.ep.lines[P.p.i], box = $('#box');
    progressBar();
    if (!l) return finish();
    box.className = 'box'; box.onclick = null;
    if (l.w === 'them') return themLine(l);
    if (l.w === 'tip') return tipLine(l);
    if (l.w === 'card') return stampLine(l);
    if (l.w === 'sys') { actor('dim'); box.innerHTML = '<p class="narr">' + esc(tx(l)) + '</p>' + nextBtn(); bindNext(); return; }
    if (l.w === 'me') return task(l);
  }
  function advance() { if (!P || P.dead) return; if (window.speechSynthesis) speechSynthesis.cancel(); P.p.i++; save(); show(); }
  function nextBtn() { return '<div class="nx"><span class="hint">' + esc(t('tapHint')) + '</span><button class="btn pri" type="button" id="nx">' + esc(t('go')) + ' ▸</button></div>'; }
  function bindNext(onFirstTap) {
    var box = $('#box');
    function nx() { if (onFirstTap && onFirstTap()) return; advance(); }
    $('#nx').onclick = function (e) { e.stopPropagation(); nx(); };
    box.onclick = function (e) { if (e.target.closest('button,a,input')) return; nx(); };
  }
  function lineTools(ru) {
    return '<span class="tools"><button type="button" class="ia" data-a="say" aria-label="Listen">' + IC.ear + '</button><button type="button" class="ia' + (S.notes[noteId(ru)] ? ' on' : '') + '" data-a="note" aria-label="' + esc(t('save')) + '">' + IC.mark + '</button><button type="button" class="chipbtn" data-a="tr">' + esc(t('tr')) + '</button></span>';
  }
  function bindTools(ru, u, en, who) {
    $$('#box [data-a]').forEach(function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var a = b.getAttribute('data-a');
        if (a === 'say') speak(ru, who);
        if (a === 'tr') $('#box').classList.toggle('show');
        if (a === 'note') { var id = noteId(ru); if (S.notes[id]) { delete S.notes[id]; b.classList.remove('on'); toast(t('unsaved')); } else { S.notes[id] = { r: ru, u: u, e: en, t: Date.now(), box: 0, due: Date.now() + 864e5 }; b.classList.add('on'); toast(t('saved')); } save(); }
      };
    });
  }
  function typeOut(el, text, done) {
    if (reduced) { el.textContent = text; if (done) done(); return function () {}; }
    var i = 0, alive = true; el.textContent = '';
    (function step() { if (!alive) return; i += 2; el.textContent = text.slice(0, i); if (i < text.length) setTimeout(step, 22); else { alive = false; if (done) done(); } })();
    return function () { if (!alive) return; alive = false; el.textContent = text; if (done) done(); };
  }
  function themLine(l) {
    var ru = fill(l.r, true), u = fill(l.u), en = fill(l.e), box = $('#box'), who = P.ep.who;
    actor('talk');
    if (l.v) {
      box.className = 'box voicebox';
      box.innerHTML = '<span class="tag" style="--c:' + P.c.c + '">' + esc(P.c.name) + ' · 🎤 ' + esc(t('voice')) + '</span>' +
        '<div class="vrow"><button type="button" class="play" id="vplay" aria-label="Play">' + IC.play + '</button><span class="wave">' + wave(ru) + '</span></div>' +
        '<button type="button" class="chipbtn" id="vtext">' + esc(t('text')) + '</button>' +
        '<div class="vt"><p class="ru">' + esc(ru) + '</p><p class="la">' + esc(toLat(ru)) + '</p><p class="tl">' + esc(L() === 'e' ? en : u) + '</p>' + lineTools(ru) + '</div>' + nextBtn();
      var vb = $('#vplay');
      function stopV() { box.classList.remove('playing'); vb.innerHTML = IC.play; }
      function playIt() { box.classList.add('playing'); vb.innerHTML = IC.pause; if (!speak(ru, who, stopV)) { stopV(); box.classList.add('showtext'); } }
      vb.onclick = function (e) { e.stopPropagation(); if (box.classList.contains('playing')) { speechSynthesis.cancel(); stopV(); } else playIt(); };
      $('#vtext').onclick = function (e) { e.stopPropagation(); box.classList.add('showtext'); };
      bindTools(ru, u, en, who); bindNext();
      setTimeout(function () { if (P && !P.dead && box.isConnected) playIt(); }, 350);
      return;
    }
    box.innerHTML = '<span class="tag" style="--c:' + P.c.c + '">' + esc(P.c.name) + '</span><p class="ru" id="ru"></p><p class="la">' + esc(toLat(ru)) + '</p><p class="tl">' + esc(L() === 'e' ? en : u) + '</p>' + lineTools(ru) + nextBtn();
    var typing = true, finishType = typeOut($('#ru'), ru, function () { typing = false; });
    bindTools(ru, u, en, who);
    bindNext(function () { if (typing) { finishType(); return true; } return false; });
  }
  function wave(text) { var h = 0, b = ''; for (var i = 0; i < 32; i++) { h = (h * 9301 + 49297 + text.charCodeAt(i % text.length)) % 233280; b += '<i style="height:' + (20 + (h / 233280) * 80).toFixed(0) + '%"></i>'; } return b; }
  function tipLine(l) {
    actor('bot');
    $('#box').className = 'box botbox';
    $('#box').innerHTML = '<span class="tag bot">🤖 ' + esc(t('bot')) + '</span><p class="tipp">' + hl(tx(l)) + '</p>' + nextBtn();
    bindNext();
  }
  function stampLine(l) {
    var cd = G.cards[l.id], fresh = !S.seen[l.id];
    S.seen[l.id] = 1; save();
    actor('bot');
    $('#box').className = 'box botbox';
    $('#box').innerHTML = '<div class="earn">' + stampHTML(l.id, true) + '<div><span class="tag bot">' + esc(fresh ? t('newStamp') : t('bot')) + '</span><h3>' + esc(tx(cd.title)) + '</h3><button type="button" class="lnk" id="openst">' + esc(t('openStamp')) + ' →</button></div></div>' + nextBtn();
    $('#openst').onclick = function (e) { e.stopPropagation(); stampSheet(l.id, true); };
    bindNext();
  }

  /* your turn */
  function task(l) {
    var p = P.p, box = $('#box'); P.task = l;
    actor('listen');
    box.className = 'box turn';
    var head = '<span class="tag you">' + esc(t('yourTurn')) + ' · ' + esc(l.k === 'quiz' ? tx(l.q) : t(l.k)) + '</span>';
    if (l.k === 'pick' || l.k === 'quiz') {
      var order = l.o.map(function (o, k) { return k; });
      if (l.k === 'pick') order.sort(function (a, b) { return noteId(l.o[a].r + p.i) > noteId(l.o[b].r + p.i) ? 1 : -1; });
      box.innerHTML = '<div class="turnh">' + head + (l.k === 'pick' && Rec ? '<button class="mic" type="button" id="mic">' + IC.mic + '<span>' + esc(t('say')) + '</span></button>' : '') + '</div><div class="opts">' + order.map(function (k) {
        var o = l.o[k];
        if (l.k === 'quiz') return '<button type="button" class="op" data-k="' + k + '"><span class="r">' + esc(tx(o)) + '</span></button>';
        var r = fill(o.r, true);
        return '<button type="button" class="op" data-k="' + k + '"><span class="r">' + esc(r) + '</span><span class="la">' + esc(toLat(r)) + '</span><span class="tl">' + esc(fill(L() === 'e' ? o.e : o.u)) + '</span></button>';
      }).join('') + '</div><p class="why" id="why" role="status"></p>';
      var choose = function (k, b) {
        var o = l.o[k];
        if (o.ok) { $$('.op', box).forEach(function (x) { x.disabled = true; }); b.classList.add('right'); setTimeout(function () { answered(l, k); }, 300); return; }
        miss(); b.classList.add('bad'); b.disabled = true; $('#why').innerHTML = o.why ? '<b>🤖 ' + esc(t('bot')) + ':</b> ' + hl(tx(o.why)) : esc(t('wrong')); actor('bot');
      };
      $$('.op', box).forEach(function (b) { b.onclick = function () { choose(+b.getAttribute('data-k'), b); }; });
      if ($('#mic')) $('#mic').onclick = function () { listen(function (said) {
        var best = -1, bs = 0; l.o.forEach(function (o, k) { var s = sim(said, fill(o.r, true)); if (s > bs) { bs = s; best = k; } });
        if (bs >= 0.62) { toast('🎤 ' + said); choose(best, $('.op[data-k="' + best + '"]', box)); } else $('#why').innerHTML = '🎤 «' + esc(said) + '» · ' + esc(t('notheard'));
      }); };
      return;
    }
    if (l.k === 'build') {
      var ans = fill(l.r, true).replace(/[.,!?;:«»—]/g, ' ').split(/\s+/).filter(Boolean);
      var chips = ans.concat(l.extra || []).map(function (w, k) { return { w: w, k: k }; });
      chips.sort(function (a, b) { return noteId(a.w + a.k) > noteId(b.w + b.k) ? 1 : -1; });
      var placed = [], tries = 0;
      box.innerHTML = head + '<p class="goal">«' + esc(fill(L() === 'e' ? l.e : l.u)) + '»</p><div class="rail" id="rail"></div><div class="tiles" id="tiles">' +
        chips.map(function (c) { return '<button type="button" class="tile" data-k="' + c.k + '">' + esc(c.w) + '</button>'; }).join('') + '</div>' +
        '<div class="row2"><p class="why" id="why" role="status"></p><button class="btn pri" type="button" id="chk" disabled>' + esc(t('check')) + '</button></div>';
      var draw = function () {
        $('#rail').innerHTML = placed.map(function (c, n) { return '<button type="button" class="tile in" data-n="' + n + '">' + esc(c.w) + '</button>'; }).join('') || '<span class="ph">· · ·</span>';
        $$('#tiles .tile').forEach(function (b) { b.classList.toggle('used', placed.some(function (c) { return String(c.k) === b.getAttribute('data-k'); })); });
        $('#chk').disabled = !placed.length;
        $$('#rail .tile').forEach(function (b) { b.onclick = function () { placed.splice(+b.getAttribute('data-n'), 1); draw(); }; });
      };
      $$('#tiles .tile').forEach(function (b) { b.onclick = function () { if (b.classList.contains('used')) return; var k = +b.getAttribute('data-k'); var c = chips.filter(function (x) { return x.k === k; })[0]; placed.push(c); speak(c.w); draw(); }; });
      $('#chk').onclick = function () {
        var got = placed.map(function (c) { return c.w.toLowerCase(); }).join(' '), want = ans.map(function (w) { return w.toLowerCase(); }).join(' ');
        if (got === want) return answered(l);
        tries++; miss(); var r = $('#rail'); r.classList.add('shake'); setTimeout(function () { r.classList.remove('shake'); }, 450);
        var right = 0; while (right < placed.length && placed[right].w.toLowerCase() === ans[right].toLowerCase()) right++;
        placed = placed.slice(0, right); draw();
        $('#why').innerHTML = esc(t('wrongorder')) + (tries >= 2 ? ' · ' + esc(t('answer')) + ': <b>' + esc(ans.slice(0, right + 1).join(' ')) + '…</b>' : '');
      };
      draw(); return;
    }
    if (l.k === 'type') {
      var want2 = fill(l.r, true), tries2 = 0;
      box.innerHTML = head + '<p class="goal">«' + esc(fill(L() === 'e' ? l.e : l.u)) + '»</p>' +
        '<form class="typer" id="typer"><input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" lang="ru" placeholder="' + esc(l.hint || toLat(want2).toLowerCase()) + '"><button class="send" type="submit" aria-label="' + esc(t('send')) + '">' + IC.send + '</button></form>' +
        '<p class="pv" id="pv"></p><p class="why" id="why" role="status">' + esc(t('latinok')) + '</p>';
      var ti = $('#ti');
      ti.oninput = function () { var v = ti.value; $('#pv').textContent = /[a-z']/i.test(v) ? toCyr(v) : ''; };
      $('#typer').onsubmit = function (ev) {
        ev.preventDefault(); var v = ti.value.trim(); if (!v) return;
        if ([want2].concat(l.acc || []).some(function (a) { return norm(a) === norm(v) || sim(a, v) >= 0.86; })) return answered(l);
        tries2++; miss(); ti.classList.add('shake'); setTimeout(function () { ti.classList.remove('shake'); }, 450);
        $('#why').innerHTML = esc(t('wrong')) + (tries2 >= 2 ? ' · ' + esc(t('answer')) + ': <b>' + esc(want2) + '</b> (' + esc(toLat(want2)) + ')' : '');
        if (tries2 >= 3) setTimeout(function () { answered(l); }, 1500);
      };
      if (window.innerWidth >= 700) setTimeout(function () { ti.focus(); }, 60);
    }
  }
  function miss() { P.p.m = (P.p.m || 0) + 1; save(); }
  function answered(l, k) {
    if (!P || P.dead || P.task !== l) return;   /* a double tap must not answer twice */
    P.task = null;
    if (k != null) P.p.ch[P.p.i] = k;
    var box = $('#box');
    if (l.k === 'quiz') { P.p.i++; save(); toast('✓ ' + tx(l.o[k])); return setTimeout(show, 450); }
    var o = l.k === 'pick' ? l.o[k] : l, r = fill(o.r, true);
    actor('listen');
    box.className = 'box mine';
    box.onclick = null;
    box.innerHTML = '<span class="tag you">' + esc(t('you')) + ' ✓</span><p class="ru">' + esc(r) + '</p><p class="la">' + esc(toLat(r)) + '</p><p class="tl">' + esc(fill(L() === 'e' ? o.e : o.u)) + '</p>';
    speak(r, null);
    P.p.i++; save();
    var me = P;
    setTimeout(function () { if (P === me && !me.dead) show(); }, reduced ? 400 : 1300);
  }
  function listen(cb) {
    var b = $('#mic'); if (!Rec || !b) return;
    var r = new Rec(); r.lang = 'ru-RU'; r.interimResults = false; r.maxAlternatives = 3;
    b.classList.add('on'); b.querySelector('span').textContent = t('listening');
    r.onresult = function (e) { cb(e.results[0][0].transcript); };
    r.onerror = function () { var w = $('#why'); if (w) w.textContent = t('notheard'); };
    r.onend = function () { b.classList.remove('on'); b.querySelector('span').textContent = t('say'); };
    try { r.start(); } catch (e) {}
  }
  function finish() {
    var e = P.e, p = P.p, st = starsFor(p.m || 0), first = !S.ep[e], old = S.ep[e] || {};
    S.ep[e] = { t: old.t || Date.now(), stars: Math.max(st, old.stars || 0), m: Math.min(p.m || 0, old.m != null ? old.m : 99) };
    delete S.prog[e]; save();
    var nx = activeEp(), nep = nx && G.episodes[nx];
    actor('happy');
    $('#box').className = 'box done';
    $('#box').onclick = null;
    $('#box').innerHTML = '<div class="fin">' + starRow(st, true) + '<h2>' + esc(t('sceneDone')) + '</h2><p>' + esc(tx(P.ep.title)) + '</p>' +
      '<div class="row2c">' + (nep && first ? '<a class="btn pri big" href="#play/' + nx + '">' + esc(t('next')) + ': ' + esc(tx(PLACES[nep.scene])) + ' ▸</a>' : '') + '<a class="btn" href="#map">' + esc(t('toMap')) + '</a></div></div>';
    if (!reduced) confetti();
  }
  function confetti() {
    var st = $('#stage'); if (!st) return;
    for (var i = 0; i < 40; i++) { var c = document.createElement('i'); c.className = 'cf'; c.style.left = Math.random() * 100 + '%'; c.style.background = ['#E2574C', '#FFB020', '#12A39A', '#7B5CD6'][i % 4]; c.style.animationDelay = Math.random() * .6 + 's'; st.appendChild(c); }
  }
  function scriptSheet() {
    var sh = $('#sheet'), out = [];
    for (var i = 0; i < P.p.i; i++) {
      var l = P.ep.lines[i];
      if (l.w === 'them') out.push('<li class="th"><b>' + esc(P.c.name) + '</b><span>' + esc(fill(l.r, true)) + '</span><small>' + esc(fill(L() === 'e' ? l.e : l.u)) + '</small></li>');
      else if (l.w === 'me' && l.k !== 'quiz') { var o = l.k === 'pick' ? l.o[P.p.ch[i] != null ? P.p.ch[i] : l.o.findIndex(function (x) { return x.ok; })] : l; out.push('<li class="mi"><b>' + esc(t('you')) + '</b><span>' + esc(fill(o.r, true)) + '</span><small>' + esc(fill(L() === 'e' ? o.e : o.u)) + '</small></li>'); }
      else if (l.w === 'tip') out.push('<li class="bt"><b>' + esc(t('bot')) + '</b><span>' + hl(tx(l)) + '</span></li>');
    }
    sh.hidden = false;
    sh.innerHTML = '<div class="shin"><header><b>' + esc(t('scriptH')) + '</b><button class="ib" type="button" id="shx" aria-label="Close">' + IC.x + '</button></header><ol class="scr">' + (out.join('') || '<li>…</li>') + '</ol></div>';
    $('#shx').onclick = function () { sh.hidden = true; };
    sh.onclick = function (e) { if (e.target === sh) sh.hidden = true; };
  }

  /* ---------------- stamps: Padej-bot's rules ---------------- */
  function stampHTML(id, big) {
    var c = G.cards[id], open = seenCard(id);
    return '<span class="stamp' + (open ? '' : ' off') + (big ? ' big' : '') + '"><span class="sin"><span class="si">' + (open ? esc(c.icon) : IC.lock) + '</span><b>' + (open ? esc(c.uzs) : '?') + '</b><small>' + (open ? esc(c.ru) : '') + '</small></span></span>';
  }
  function stampsView(page) {
    var ids = Object.keys(G.cards), n = ids.filter(seenCard).length;
    page.innerHTML = '<section class="pad"><div class="botsay">' + ART.bot('happy') + '<p>' + esc(t('stampsP')) + '</p></div><p class="count">' + n + ' / ' + ids.length + '</p><div class="album">' +
      ids.map(function (id) { return seenCard(id) ? '<a href="#stamps/' + id + '" class="alb">' + stampHTML(id) + '<span>' + esc(tx(G.cards[id].title)) + '</span></a>' : '<span class="alb lockd">' + stampHTML(id) + '<span>' + esc(t('lockedStamp')) + '</span></span>'; }).join('') + '</div></section>';
    if (view.arg && G.cards[view.arg] && seenCard(view.arg)) stampSheet(view.arg);
  }
  function stampSheet(id, inScene) {
    var c = G.cards[id], sh = inScene ? $('#sheet') : document.createElement('div');
    if (!inScene) { sh.className = 'sheet'; document.body.appendChild(sh); }
    sh.hidden = false;
    sh.innerHTML = '<div class="shin card"><header><b>🤖 ' + esc(t('bot')) + '</b><button class="ib" type="button" id="shx" aria-label="Close">' + IC.x + '</button></header>' +
      '<button type="button" class="flip" id="flip" aria-label="' + esc(t('flip')) + '"><span class="fa"><small>' + esc(t('uz')) + '</small><b>' + esc(c.uzs) + '</b></span><span class="fb"><small>' + esc(t('ru')) + '</small><b>' + esc(c.ru) + '</b></span></button>' +
      '<h2>' + esc(tx(c.title)) + '</h2><p>' + hl(tx(c.p)) + '</p><div class="ex">' + c.ex.map(function (x) {
        var r = x[1].replace(/\s*\(.*\)$/, '').replace(/[\[\]]/g, '');
        return '<button type="button" class="exr" data-say="' + esc(r) + '"><span>' + hl(x[0]) + '</span><span class="arr">→</span><span>' + hl(x[1]) + '</span>' + IC.ear + '</button>';
      }).join('') + '</div></div>';
    function close() { if (inScene) sh.hidden = true; else { sh.remove(); if (location.hash.indexOf('#stamps/') === 0) history.replaceState(null, '', '#stamps'); } }
    $('#shx', sh).onclick = close;
    sh.onclick = function (e) { if (e.target === sh) close(); };
    $('#flip', sh).onclick = function () { this.classList.toggle('on'); };
    setTimeout(function () { var f = $('#flip', sh); if (f && !reduced) f.classList.add('on'); }, 700);
    $$('[data-say]', sh).forEach(function (b) { b.onclick = function () { speak(b.getAttribute('data-say')); }; });
  }

  /* ---------------- notebook: a swipe deck ---------------- */
  var LADDER = [1, 3, 7, 16, 35];
  function dueNotes() { var n = Date.now(); return Object.keys(S.notes).filter(function (k) { return (S.notes[k].due || 0) <= n; }); }
  function bookView(page) {
    var ks = Object.keys(S.notes).sort(function (a, b) { return S.notes[b].t - S.notes[a].t; }), due = dueNotes();
    if (view.arg === 'review' && due.length) return deck(page, due);
    page.innerHTML = '<section class="pad">' + (ks.length ? (due.length ? '<a class="btn pri big block" href="#book/review">' + esc(t('review')) + ' · ' + due.length + ' ' + esc(t('due')) + '</a>' : '<p class="count">✓ ' + esc(t('reviewDone')) + '</p>') : '') +
      (ks.length ? '<ul class="notes">' + ks.map(function (k) { var n = S.notes[k];
        return '<li><button type="button" class="ia" data-say="' + esc(n.r) + '">' + IC.ear + '</button><span><b>' + esc(n.r) + '</b><small>' + esc(L() === 'e' ? n.e : n.u) + '</small></span><button type="button" class="ia" data-del="' + k + '" aria-label="' + esc(t('del')) + '">' + IC.trash + '</button></li>'; }).join('') + '</ul>'
        : '<div class="empty">' + ART.bot() + '<p>' + esc(t('bookEmpty')) + '</p></div>') + '</section>';
    $$('[data-say]', page).forEach(function (b) { b.onclick = function () { speak(b.getAttribute('data-say')); }; });
    $$('[data-del]', page).forEach(function (b) { b.onclick = function () { delete S.notes[b.getAttribute('data-del')]; save(); route(); }; });
  }
  function deck(page, q) {
    if (!q.length) { page.innerHTML = '<section class="pad"><div class="empty">' + ART.bot('happy') + '<p>' + esc(t('reviewDone')) + '</p><a class="btn pri" href="#book">' + esc(t('book')) + '</a></div></section>'; return; }
    var k = q[0], n = S.notes[k];
    page.innerHTML = '<section class="pad"><p class="count">' + q.length + '</p><div class="dk"><div class="fc" id="fc"><small>' + esc(t('recall')) + '</small><h2>' + esc(L() === 'e' ? n.e : n.u) + '</h2>' +
      '<div class="ans" id="ans"><b>' + esc(n.r) + '</b><small>' + esc(toLat(n.r)) + '</small></div><button class="btn" type="button" id="rv">' + esc(t('reveal')) + '</button></div></div>' +
      '<p class="hint c">' + esc(t('swipe')) + '</p><div class="row2c"><button class="btn" type="button" id="ag">← ' + esc(t('again')) + '</button><button class="btn pri" type="button" id="kn">' + esc(t('knew')) + ' →</button></div></section>';
    var fc = $('#fc'), x0 = null, dx = 0, done = false;
    function reveal() { $('#ans').classList.add('on'); $('#rv').hidden = true; speak(n.r); }
    function judge(ok) {
      if (done) return; done = true;
      if (ok) { n.box = Math.min((n.box || 0) + 1, LADDER.length - 1); n.due = Date.now() + LADDER[n.box] * 864e5; }
      else { n.box = 0; n.due = Date.now() + 10 * 60e3; }
      save(); fc.style.transition = 'transform .25s, opacity .25s'; fc.style.transform = 'translateX(' + (ok ? 120 : -120) + '%) rotate(' + (ok ? 14 : -14) + 'deg)'; fc.style.opacity = 0;
      setTimeout(function () { deck(page, q.slice(1).concat(ok || q.length < 2 ? [] : [k])); }, 230);
    }
    $('#rv').onclick = function (e) { e.stopPropagation(); reveal(); };
    $('#kn').onclick = function () { judge(true); }; $('#ag').onclick = function () { judge(false); };
    fc.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; x0 = e.clientX; dx = 0; fc.setPointerCapture(e.pointerId); fc.style.transition = 'none'; });
    fc.addEventListener('pointermove', function (e) { if (x0 == null) return; dx = e.clientX - x0; fc.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 20) + 'deg)'; fc.classList.toggle('yes', dx > 60); fc.classList.toggle('no', dx < -60); });
    fc.addEventListener('pointerup', function () { if (x0 == null) return; x0 = null; if (Math.abs(dx) > 90) judge(dx > 0); else { fc.style.transition = 'transform .2s'; fc.style.transform = ''; fc.classList.remove('yes', 'no'); if (Math.abs(dx) < 6) reveal(); } });
  }

  /* ---------------- me ---------------- */
  function meView(page) {
    var CS = window.CID_SYNC, signed = CS && CS.auth && CS.auth();
    page.innerHTML = '<section class="pad">' +
      '<div class="stats"><span><b>' + Object.keys(S.ep).length + '/' + G.order.length + '</b>' + esc(t('parts')) + '</span><span><b>' + totalStars() + '</b>' + esc(t('starsW')) + '</span><span><b>' + Object.keys(S.notes).length + '</b>' + esc(t('phrases')) + '</span><span><b>' + streak() + '</b>' + esc(t('streak')) + '</span></div>' +
      '<div class="cidbox' + (signed ? ' on' : '') + '"><b>🪪 c-ID</b><p>' + esc(signed ? t('cidOn') : t('cidOff')) + '</p>' + (signed ? '<a class="btn" href="../me.html">' + esc(t('cidOpen')) + '</a>' : '<button class="btn pri" type="button" id="cidin">' + esc(t('cidBtn')) + '</button><a class="lnk" href="../me.html">' + esc(t('cidNum')) + ' →</a>') + '</div>' +
      '<label class="fld">' + esc(t('name')) + '<input id="nm" maxlength="24" value="' + esc(S.name) + '"><small>' + esc(t('namep')) + ' → ' + esc(toCyr(nm())) + '</small></label>' +
      '<div class="fld">' + esc(t('lang')) + '<div class="seg"><button type="button" data-l="u" class="' + (L() === 'u' ? 'on' : '') + '">O‘zbekcha</button><button type="button" data-l="e" class="' + (L() === 'e' ? 'on' : '') + '">English</button></div></div>' +
      '<div class="fld">' + esc(t('speed')) + '<div class="seg"><button type="button" data-rate="0.75" class="' + (S.rate < 1 ? 'on' : '') + '">' + esc(t('slow')) + '</button><button type="button" data-rate="1" class="' + (S.rate >= 1 ? 'on' : '') + '">' + esc(t('normal')) + '</button></div></div>' +
      '<label class="sw"><input type="checkbox" id="slat"' + (S.lat ? ' checked' : '') + '>' + esc(t('showLat')) + '</label><label class="sw"><input type="checkbox" id="str"' + (S.tr ? ' checked' : '') + '>' + esc(t('showTr')) + '</label>' +
      '<button class="btn ghost" type="button" id="rst">' + esc(t('reset')) + '</button></section>';
    $('#nm').onchange = function () { S.name = this.value.trim().slice(0, 24); save(); route(); };
    $$('[data-l]', page).forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); save(); route(); }; });
    $$('[data-rate]', page).forEach(function (b) { b.onclick = function () { S.rate = +b.getAttribute('data-rate'); save(); route(); speak('Привет! Как дела?', 'dima'); }; });
    $('#slat').onchange = function () { S.lat = this.checked ? 1 : 0; save(); };
    $('#str').onchange = function () { S.tr = this.checked ? 1 : 0; save(); };
    $('#rst').onclick = function () { if (!confirm(t('resetq'))) return; S = Object.assign(blank(), { name: S.name, lang: S.lang, welcomed: 1 }); save(); go('map'); };
    var ci = $('#cidin'); if (ci) ci.onclick = function () { if (CS) CS.signIn('Gap'); };
  }

  var tt = 0;
  function toast(s) {
    var el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = s; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  document.addEventListener('cid:synced', function () { if (P) return; S = load(); route(); });
  document.addEventListener('cid:signedin', function () { if (view.tab === 'me') route(); });
  document.addEventListener('cid:signedout', function () { if (view.tab === 'me') route(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});

  window.GapApp = { toLat: toLat, toCyr: toCyr, norm: norm, sim: sim, state: function () { return S; } };
  route();
})();
