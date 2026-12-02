/* Gap: Russian in chats. People write to you; you answer by picking, building, typing or saying it.
   Saves to localStorage "gap.v1" and, through cidsync.js, to the learner's c-ID. */
(function () {
  'use strict';
  var G = window.GAP, KEY = 'gap.v1';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- words of the app (Uzbek or English) ---------------- */
  var W = {
    u: { chats: 'Chatlar', notebook: 'Daftar', rules: 'Qoidalar', me: 'Men', online: 'onlayn', typing: 'yozmoqda…', recording: 'ovozli xabar yozmoqda…',
      lastseen: 'yaqinda shu yerda edi', newchat: 'Yangi xabar', locked: 'Avvalgi suhbatni tugating', pick: 'Javobni tanlang', build: 'Gapni yig‘ing', type: 'Ruscha yozing',
      quiz: 'Tushundingizmi?', check: 'Tekshirish', send: 'Yuborish', say: 'Aytish', listening: 'Eshityapman…', heard: 'Eshitildi', notheard: 'Tushunmadim, yana ayting yoki tanlang',
      sayhint: 'Mikrofonni bosing va javoblardan birini ruscha ayting', wrong: 'Yana urinib ko‘ring', wrongorder: 'So‘zlar tartibi yoki shakli boshqacha', answer: 'To‘g‘ri javob',
      latinok: 'Lotin harflarida yozsangiz ham bo‘ladi: privet → привет', tr: 'Tarjima', lat: 'Lotin', text: 'Matn', save: 'Daftarga', saved: 'Daftarga saqlandi', unsave: 'O‘chirildi',
      partdone: 'Qism tugadi', next: 'Keyingi suhbat', nextwrote: 'sizga yozdi', allDone: 'Hozircha hamma suhbatlar tugadi! Yangi qismlar tez orada.', replay: 'Qaytadan o‘ynash',
      open: 'Ochish', bot: 'Padej-bot', botrole: 'kelishiklar bo‘yicha yordamchi', card: 'Qoida kartasi', uz: 'O‘zbekcha', ru: 'Ruscha',
      nbEmpty: 'Daftar bo‘sh. Chatdagi xabar yonidagi 🔖 tugmasini bosib, iboralarni saqlang.', review: 'Takrorlash', due: 'takrorlash vaqti keldi', knew: 'Bildim', again: 'Yana',
      reveal: 'Javobni ko‘rish', recall: 'Buni ruscha qanday aytasiz?', reviewDone: 'Barakalla! Hozircha takrorlash tugadi.', del: 'O‘chirish',
      rulesP: 'Rus tilidagi kelishiklar — bu siz har kuni ishlatadigan o‘zbekcha qo‘shimchalar, faqat boshqa joyda turadi.', lockedCard: 'Suhbatlarda ochiladi',
      name: 'Ismingiz', namep: 'Suhbatdoshlar sizga shu ism bilan murojaat qiladi', lang: 'Ilova tili', showLat: 'Lotin yozuvini ko‘rsatish', showTr: 'Tarjimani doim ko‘rsatish',
      speed: 'Ovoz tezligi', slow: 'Sekin', normal: 'Oddiy', cid: 'c-ID', cidOn: 'Natijalaringiz c-ID’ga saqlanadi va har bir qurilmada siz bilan.', cidOff: 'c-ID bilan kiring: natijalar boshqa telefon va kompyuterda ham saqlanadi.',
      cidBtn: 'Telegram orqali kirish', cidNum: 'c-ID raqami va parol bilan kirish', cidOpen: 'c-ID kartam', parts: 'qism', stars: 'yulduz', phrases: 'ibora', days: 'kun', reset: 'Hammasini boshidan boshlash',
      resetq: 'Barcha natijalar va daftar o‘chirilsinmi?', back: 'Orqaga', home: 'Clive orbitasi', novoice: 'Bu qurilmada ruscha ovoz yo‘q', welcomeH: 'Gap — rus tili chatda',
      welcomeP: 'Bu yerda dars yo‘q. Odamlar sizga ruscha yozadi, siz javob berasiz. Xato qilsangiz, Padej-bot o‘zbekcha tushuntiradi.', start: 'Boshladik', yourname: 'Ismingiz nima?',
      tapTr: 'Xabarni bossangiz, tarjimasi chiqadi', you: 'Siz', episode: 'qism' },
    e: { chats: 'Chats', notebook: 'Notebook', rules: 'Rules', me: 'Me', online: 'online', typing: 'typing…', recording: 'recording a voice message…',
      lastseen: 'last seen recently', newchat: 'New message', locked: 'Finish the previous chat first', pick: 'Choose your reply', build: 'Build the sentence', type: 'Type it in Russian',
      quiz: 'Did you get it?', check: 'Check', send: 'Send', say: 'Say it', listening: 'Listening…', heard: 'Heard', notheard: 'Didn’t catch that. Say it again or tap one',
      sayhint: 'Tap the mic and say one of the replies in Russian', wrong: 'Try again', wrongorder: 'The word order or a word form is different', answer: 'The answer',
      latinok: 'Latin letters work too: privet → привет', tr: 'Translation', lat: 'Latin', text: 'Text', save: 'Save', saved: 'Saved to your notebook', unsave: 'Removed',
      partdone: 'Episode finished', next: 'Next chat', nextwrote: 'wrote to you', allDone: 'You’ve finished every chat for now! New episodes are coming.', replay: 'Play again',
      open: 'Open', bot: 'Padej-bot', botrole: 'your helper for cases', card: 'Rule card', uz: 'Uzbek', ru: 'Russian',
      nbEmpty: 'Your notebook is empty. Tap 🔖 next to a message in a chat to save a phrase.', review: 'Review', due: 'due for review', knew: 'I knew it', again: 'Again',
      reveal: 'Show the answer', recall: 'How do you say this in Russian?', reviewDone: 'Well done! Nothing left to review for now.', del: 'Delete',
      rulesP: 'Russian cases are the Uzbek suffixes you use every day, just sitting in a different place.', lockedCard: 'Unlocks in the chats',
      name: 'Your name', namep: 'The people in the chats call you by this name', lang: 'App language', showLat: 'Show Latin letters', showTr: 'Always show translations',
      speed: 'Voice speed', slow: 'Slow', normal: 'Normal', cid: 'c-ID', cidOn: 'Your progress saves to your c-ID and follows you to every device.', cidOff: 'Sign in with c-ID to keep your progress on every phone and computer.',
      cidBtn: 'Sign in with Telegram', cidNum: 'Sign in with c-ID number and password', cidOpen: 'My c-ID card', parts: 'episodes', stars: 'stars', phrases: 'phrases', days: 'days', reset: 'Start everything over',
      resetq: 'Delete all progress and your notebook?', back: 'Back', home: 'Clive orbit', novoice: 'No Russian voice on this device', welcomeH: 'Gap: Russian in chats',
      welcomeP: 'No lessons here. People write to you in Russian and you reply. Make a mistake and Padej-bot explains it through Uzbek.', start: 'Let’s go', yourname: 'What’s your name?',
      tapTr: 'Tap a message to see the translation', you: 'You', episode: 'episode' }
  };

  /* ---------------- saved state ---------------- */
  function blank() { return { v: 1, name: '', lang: '', lat: 0, tr: 0, rate: 1, ep: {}, prog: {}, notes: {}, days: {}, seen: {} }; }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.v === 1 ? Object.assign(blank(), s) : blank(); } catch (e) { return blank(); } }
  var S = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('cid:changed'));
  }
  function L() {
    if (S.lang === 'u' || S.lang === 'e') return S.lang;
    var s = {}; try { s = JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}; } catch (e) {}
    var l = s.lang || (navigator.language || 'en').slice(0, 2);
    return l === 'en' ? 'e' : 'u';
  }
  function t(k) { return (W[L()] || W.u)[k] || W.e[k] || k; }
  function tx(o) { return o ? (o[L()] || o.u || o.e || '') : ''; }
  function today() { var d = new Date(Date.now() + 5 * 3600e3); return d.toISOString().slice(0, 10); }
  function markDay() { if (!S.days[today()]) { S.days[today()] = 1; save(); } }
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

  /* ---------------- voice ---------------- */
  var ruVoice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^ru/i.test(v.lang); });
    ruVoice = vs.filter(function (v) { return /google|milena|yuri|natural|online/i.test(v.name); })[0] || vs[0] || null;
  }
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

  /* ---------------- course helpers ---------------- */
  function contact(id) { return G.contacts.filter(function (c) { return c.id === id; })[0]; }
  function epsOf(cid) { return G.order.filter(function (e) { return G.episodes[e].who === cid; }); }
  function activeEp() { for (var i = 0; i < G.order.length; i++) if (!S.ep[G.order[i]]) return G.order[i]; return null; }
  function unlocked(eid) { var a = activeEp(); return !!S.ep[eid] || eid === a; }
  function visible(cid) { return epsOf(cid).some(unlocked); }
  function starsFor(m) { return m <= 1 ? 3 : m <= 3 ? 2 : 1; }
  function seenCard(id) { return !!S.seen[id] || (G.cards[id] && G.cards[id].always); }

  /* ---------------- layout ---------------- */
  var app = $('#app');
  var view = { tab: 'chats', chat: null };
  function route() {
    var h = (location.hash || '').slice(1).split('/');
    view.tab = ['chats', 'notebook', 'rules', 'me'].indexOf(h[0]) >= 0 ? h[0] : 'chats';
    view.chat = view.tab === 'chats' && h[1] && contact(h[1]) && visible(h[1]) ? h[1] : null;
    view.card = view.tab === 'rules' && h[1] && G.cards[h[1]] ? h[1] : null;
    render();
  }
  window.addEventListener('hashchange', route);
  function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }

  function avatar(c, size) {
    if (c === 'bot') return '<span class="av bot" style="width:' + size + 'px;height:' + size + 'px">🤖</span>';
    return '<span class="av" style="--c:' + c.c + ';width:' + size + 'px;height:' + size + 'px"><b>' + esc(c.lat.charAt(0)) + '</b><i>' + c.emoji + '</i></span>';
  }
  function tabsHTML() {
    var due = dueNotes().length;
    return [['chats', 'chat'], ['notebook', 'book'], ['rules', 'bot'], ['me', 'user']].map(function (x) {
      var badge = x[0] === 'notebook' && due ? '<em>' + due + '</em>' : x[0] === 'chats' && unreadCount() ? '<em>' + unreadCount() + '</em>' : '';
      return '<a href="#' + x[0] + '" class="tb' + (view.tab === x[0] ? ' on' : '') + '">' + ICON[x[1]] + '<span>' + esc(t(x[0])) + '</span>' + badge + '</a>';
    }).join('');
  }
  var ICON = {
    chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
    bot: '<svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none"/></svg>',
    ear: '<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    mark: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/></svg>',
    sendi: '<svg viewBox="0 0 24 24"><path d="M21.5 2.5L10.5 13.5M21.5 2.5l-7 19-4-8.5-8.5-4z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    orbit: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z" fill="currentColor" stroke="none"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  };
  function unreadCount() { var a = activeEp(); return a && !(S.prog[a] && S.prog[a].i) ? 1 : 0; }

  function render() {
    if (!S.name && !S.welcomed) return welcome();
    document.documentElement.lang = L() === 'e' ? 'en' : 'uz';
    var wide = window.innerWidth >= 900;
    var side = '<aside class="side"><header class="sh"><a class="logo" href="#chats" aria-label="Gap">' + LOGO + '<span><b>Gap</b><small>' + (L() === 'e' ? 'Russian in chats' : 'rus tili chatda') + '</small></span></a>' +
      '<a class="orb" href="../" title="' + esc(t('home')) + '" aria-label="' + esc(t('home')) + '">' + ICON.orbit + '</a></header>' +
      '<nav class="tabs" aria-label="Gap">' + tabsHTML() + '</nav><div class="pane" id="pane"></div></aside>';
    var main = '<section class="main" id="main" aria-live="polite"></section>';
    app.className = 'app ' + (view.chat || view.card ? 'in-chat' : 'in-list') + (wide ? ' wide' : '');
    app.innerHTML = side + main;
    if (view.tab === 'chats') { listChats(); if (view.chat) openChat(view.chat); else emptyMain(); }
    else if (view.tab === 'notebook') { notebook(); emptyMain(); }
    else if (view.tab === 'rules') { rules(); if (view.card) cardSheet(view.card); else emptyMain(); }
    else { me(); emptyMain(); }
  }
  window.addEventListener('resize', function () { var w = window.innerWidth >= 900; if (w !== app.classList.contains('wide')) app.classList.toggle('wide', w); });
  function emptyMain() {
    $('#main').innerHTML = '<div class="hello">' + LOGO_BIG + '<h2>' + esc(t('welcomeH')) + '</h2><p>' + esc(t('welcomeP')) + '</p><p class="small">' + esc(t('tapTr')) + '</p></div>';
  }
  var LOGO = '<svg class="lg" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 9a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5H17l-8 7v-7H11a5 5 0 0 1-5-5z" fill="#0E8F8A"/><path d="M14 16h3M20 16h.5M23.5 16h3" stroke="#FBF4E8" stroke-width="3" stroke-linecap="round"/><circle cx="31" cy="8" r="5" fill="#C7364A" stroke="#FBF4E8" stroke-width="2"/></svg>';
  var LOGO_BIG = LOGO.replace('class="lg"', 'class="lgb"');

  /* ---------------- welcome ---------------- */
  function welcome() {
    app.className = 'app welcome';
    app.innerHTML = '<div class="wel">' + LOGO_BIG + '<h1>Gap</h1><p class="lead">' + esc(t('welcomeP')) + '</p>' +
      '<div class="demo"><div class="bub them"><span>Привет! Как тебя зовут?</span><small>' + (L() === 'e' ? 'Hi! What’s your name?' : 'Salom! Isming nima?') + '</small></div></div>' +
      '<form id="wf"><label>' + esc(t('yourname')) + '<input id="wn" maxlength="24" autocomplete="given-name" value="' + esc(S.name) + '" required></label>' +
      '<div class="langs"><button type="button" data-l="u" class="' + (L() === 'u' ? 'on' : '') + '">O‘zbekcha</button><button type="button" data-l="e" class="' + (L() === 'e' ? 'on' : '') + '">English</button></div>' +
      '<button class="btn pri" type="submit">' + esc(t('start')) + ' →</button></form></div>';
    app.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); var n = $('#wn').value; welcome(); $('#wn').value = n; }; });
    $('#wf').onsubmit = function (e) { e.preventDefault(); var n = $('#wn').value.trim(); if (!n) return; S.name = n.slice(0, 24); S.welcomed = 1; save(); go('chats/dima'); route(); };
    setTimeout(function () { var i = $('#wn'); if (i && !i.value) i.focus(); }, 50);
  }

  /* ---------------- chat list ---------------- */
  function lastLine(cid) {
    var eps = epsOf(cid).filter(unlocked), last = null;
    eps.forEach(function (e) {
      var ls = G.episodes[e].lines, n = S.ep[e] ? ls.length : ((S.prog[e] && S.prog[e].i) || 0);
      for (var i = Math.min(n, ls.length) - 1; i >= 0; i--) if (ls[i].w === 'them' || ls[i].w === 'me') { last = { l: ls[i], e: e, i: i }; break; }
    });
    return last;
  }
  function listChats() {
    var a = activeEp();
    var rows = G.contacts.filter(function (c) { return visible(c.id); }).map(function (c) {
      var ll = lastLine(c.id), pre = '';
      if (ll) {
        if (ll.l.w === 'me') { var ch = (S.prog[ll.e] && S.prog[ll.e].ch && S.prog[ll.e].ch[ll.i]); var o = ll.l.o ? (ll.l.o[ch != null ? ch : firstOk(ll.l)] || {}) : ll.l; pre = '<i>' + esc(t('you')) + ':</i> ' + esc(fill(o.r || tx(o), true)); }
        else pre = ll.l.v ? '🎤 ' + esc(L() === 'e' ? 'Voice message' : 'Ovozli xabar') : esc(fill(ll.l.r, true));
      } else pre = '<b class="nw">' + esc(t('newchat')) + '</b>';
      var mine = a && G.episodes[a].who === c.id, unread = mine && !(S.prog[a] && S.prog[a].i);
      var st = epsOf(c.id).reduce(function (n, e) { return n + ((S.ep[e] && S.ep[e].stars) || 0); }, 0);
      return '<a class="row' + (view.chat === c.id ? ' on' : '') + '" href="#chats/' + c.id + '">' + avatar(c, 50) +
        '<span class="rt"><b>' + esc(c.name) + '</b><small>' + pre + '</small></span>' +
        '<span class="rm">' + (unread ? '<em>1</em>' : mine ? '<i class="dot"></i>' : st ? '<span class="st">' + ICON.star + st + '</span>' : '') + '</span></a>';
    }).join('');
    var bot = '<a class="row" href="#rules">' + avatar('bot', 50) + '<span class="rt"><b>' + esc(t('bot')) + '</b><small>' + esc(t('botrole')) + '</small></span><span class="rm"><span class="st">' + Object.keys(G.cards).filter(seenCard).length + '/' + Object.keys(G.cards).length + '</span></span></a>';
    var done = !a ? '<p class="alldone">🎉 ' + esc(t('allDone')) + '</p>' : '';
    $('#pane').innerHTML = '<div class="list">' + rows + bot + '</div>' + done;
  }
  function firstOk(l) { for (var i = 0; i < l.o.length; i++) if (l.o[i].ok) return i; return 0; }

  /* ---------------- the chat ---------------- */
  var run = null;   /* the episode being played */
  function openChat(cid) {
    var c = contact(cid), m = $('#main');
    if (run) { run.dead = true; run = null; }
    if (window.speechSynthesis) speechSynthesis.cancel();
    m.innerHTML = '<header class="ch">' +
      '<a class="ib back" href="#chats" aria-label="' + esc(t('back')) + '">' + ICON.back + '</a>' + avatar(c, 42) +
      '<span class="who"><b>' + esc(c.name) + '</b><small id="status">' + esc(tx(c.role)) + '</small></span>' +
      '<button class="tg' + (S.lat ? ' on' : '') + '" id="t-lat" type="button" aria-pressed="' + !!S.lat + '">' + esc(t('lat')) + '</button>' +
      '<button class="tg' + (S.tr ? ' on' : '') + '" id="t-tr" type="button" aria-pressed="' + !!S.tr + '">' + esc(t('tr')) + '</button></header>' +
      '<div class="msgs" id="msgs"></div><div class="dock" id="dock"></div>';
    $('#t-lat').onclick = function () { S.lat = S.lat ? 0 : 1; save(); this.classList.toggle('on'); m.classList.toggle('lat', !!S.lat); };
    $('#t-tr').onclick = function () { S.tr = S.tr ? 0 : 1; save(); this.classList.toggle('on'); m.classList.toggle('tr', !!S.tr); };
    m.classList.toggle('lat', !!S.lat); m.classList.toggle('tr', !!S.tr);
    var box = $('#msgs');
    /* history: finished episodes, then the one in progress */
    epsOf(cid).forEach(function (e) {
      if (!unlocked(e)) return;
      var ep = G.episodes[e], pr = S.prog[e] || {}, n = S.ep[e] ? ep.lines.length : (pr.i || 0);
      box.insertAdjacentHTML('beforeend', '<div class="sep"><span>' + esc(tx(ep.title)) + (S.ep[e] ? ' · ' + stars(S.ep[e].stars) : '') + '</span></div>');
      for (var i = 0; i < n; i++) box.insertAdjacentHTML('beforeend', lineHTML(ep.lines[i], e, i, cid));
    });
    scrollDown(true);
    var a = activeEp();
    if (a && G.episodes[a].who === cid) { run = { e: a, cid: cid, dead: false }; markDay(); step(); }
    else if (a) {
      var nx = contact(G.episodes[a].who);
      $('#dock').innerHTML = '<div class="dk-note">' + avatar(nx, 28) + '<span><b>' + esc(nx.name) + '</b> ' + esc(t('nextwrote')) + '</span><a class="btn pri sm" href="#chats/' + nx.id + '">' + esc(t('open')) + '</a></div>';
    } else $('#dock').innerHTML = '<div class="dk-note">🎉 ' + esc(t('allDone')) + '</div>';
  }
  function stars(n) { var s = ''; for (var i = 0; i < 3; i++) s += '<i class="' + (i < n ? 'on' : '') + '">★</i>'; return '<span class="stars">' + s + '</span>'; }
  function scrollDown(now) { var b = $('#msgs'); if (!b) return; if (now || reduced) b.scrollTop = b.scrollHeight; else b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }); }
  function noteId(r) { var h = 0; r = String(r); for (var i = 0; i < r.length; i++) h = (h * 31 + r.charCodeAt(i)) >>> 0; return 'n' + h.toString(36); }

  function bubble(cls, ru, u, e, extra, who) {
    var r = esc(ru), id = noteId(ru), sv = S.notes[id] ? ' on' : '';
    return '<div class="bub ' + cls + '" data-r="' + esc(ru) + '" data-u="' + esc(u) + '" data-e="' + esc(e) + '"' + (who ? ' data-who="' + who + '"' : '') + '>' + (extra || '') +
      '<span class="ru">' + r + '</span><span class="la">' + esc(toLat(ru)) + '</span><span class="tl">' + esc(L() === 'e' ? e : u) + '</span>' +
      '<span class="acts"><button type="button" class="ia" data-a="say" aria-label="Listen">' + ICON.ear + '</button><button type="button" class="ia' + sv + '" data-a="note" aria-label="' + esc(t('save')) + '">' + ICON.mark + '</button></span></div>';
  }
  function wave(text) {
    var h = 0, b = ''; for (var i = 0; i < 28; i++) { h = (h * 9301 + 49297 + text.charCodeAt(i % text.length)) % 233280; b += '<i style="height:' + (22 + (h / 233280) * 78).toFixed(0) + '%"></i>'; }
    return b;
  }
  function lineHTML(l, e, i, cid) {
    var who = G.episodes[e].who;
    if (l.w === 'them') {
      var ru = fill(l.r, true), u = fill(l.u), en = fill(l.e);
      if (l.v) {
        var dur = Math.max(2, Math.round(ru.length / 13));
        return '<div class="bub them voice" data-r="' + esc(ru) + '" data-u="' + esc(u) + '" data-e="' + esc(en) + '" data-who="' + who + '">' +
          '<span class="vrow"><button type="button" class="play" data-a="play" aria-label="Play">' + ICON.play + '</button><span class="wave">' + wave(ru) + '</span><small>0:' + (dur < 10 ? '0' : '') + dur + '</small></span>' +
          '<button type="button" class="txt" data-a="text">' + esc(t('text')) + '</button>' +
          '<span class="vt"><span class="ru">' + esc(ru) + '</span><span class="la">' + esc(toLat(ru)) + '</span><span class="tl">' + esc(L() === 'e' ? en : u) + '</span></span>' +
          '<span class="acts"><button type="button" class="ia' + (S.notes[noteId(ru)] ? ' on' : '') + '" data-a="note" aria-label="' + esc(t('save')) + '">' + ICON.mark + '</button></span></div>';
      }
      return bubble('them', ru, u, en, '', who);
    }
    if (l.w === 'me') {
      var ch = S.prog[e] && S.prog[e].ch && S.prog[e].ch[i];
      if (l.k === 'quiz') { var q = l.o[ch != null ? ch : firstOk(l)]; return '<div class="sys ok">✓ ' + esc(tx(l.q)) + ' — ' + esc(tx(q)) + '</div>'; }
      var o = l.k === 'pick' ? l.o[ch != null ? ch : firstOk(l)] : l;
      return bubble('mine', fill(o.r, true), fill(o.u), fill(o.e));
    }
    if (l.w === 'tip') return '<div class="tip">' + avatar('bot', 30) + '<div><b>' + esc(t('bot')) + '</b><p>' + hl(tx(l)) + '</p></div></div>';
    if (l.w === 'card') { var cd = G.cards[l.id]; return '<a class="cardmsg" href="#rules/' + l.id + '">' + avatar('bot', 30) + '<span class="cm"><small>' + esc(t('card')) + '</small><b>' + esc(cd.uzs) + ' ⇄ ' + esc(cd.ru) + '</b><span>' + esc(tx(cd.title)) + '</span></span><span class="go">' + esc(t('open')) + ' →</span></a>'; }
    if (l.w === 'sys') return '<div class="sys">' + esc(tx(l)) + '</div>';
    return '';
  }

  /* message actions: tap for translation, listen, save */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-a]'), b = ev.target.closest('.bub');
    if (a && b) {
      var act = a.getAttribute('data-a'), r = b.getAttribute('data-r');
      if (act === 'say') { speak(r, b.getAttribute('data-who')); return; }
      if (act === 'play') { playVoice(b); return; }
      if (act === 'text') { b.classList.toggle('show'); scrollDown(); return; }
      if (act === 'note') {
        var id = noteId(r);
        if (S.notes[id]) { delete S.notes[id]; a.classList.remove('on'); toast(t('unsave')); }
        else { S.notes[id] = { r: r, u: b.getAttribute('data-u'), e: b.getAttribute('data-e'), t: Date.now(), box: 0, due: Date.now() + 864e5 }; a.classList.add('on'); toast(t('saved')); }
        save(); return;
      }
    }
    if (b && !b.classList.contains('voice') && !ev.target.closest('.acts')) b.classList.toggle('show');
  });
  function playVoice(b) {
    var btn = b.querySelector('.play');
    if (b.classList.contains('playing')) { speechSynthesis.cancel(); b.classList.remove('playing'); btn.innerHTML = ICON.play; return; }
    document.querySelectorAll('.bub.playing').forEach(function (x) { x.classList.remove('playing'); x.querySelector('.play').innerHTML = ICON.play; });
    b.classList.add('playing', 'heard'); btn.innerHTML = ICON.pause;
    var ok = speak(b.getAttribute('data-r'), b.getAttribute('data-who'), function () { b.classList.remove('playing'); btn.innerHTML = ICON.play; });
    if (!ok) { b.classList.remove('playing'); btn.innerHTML = ICON.play; b.classList.add('show'); toast(t('novoice')); }
  }

  /* ---------------- playing an episode ---------------- */
  function prog(e) { return S.prog[e] || (S.prog[e] = { i: 0, m: 0, ch: {} }); }
  var fast = false;
  function wait(ms, fn) {
    var r = run; if (fast || reduced) ms = Math.min(ms, 120);
    setTimeout(function () { if (r && !r.dead && r === run) fn(); }, ms);
  }
  function setStatus(s) { var st = $('#status'); if (st) st.textContent = s; }
  function step() {
    if (!run || run.dead) return;
    var ep = G.episodes[run.e], p = prog(run.e), l = ep.lines[p.i], c = contact(run.cid);
    var box = $('#msgs'), dock = $('#dock'); if (!box) return;
    if (!l) return finish();
    if (l.w === 'me') { setStatus(t('online')); return task(l, p); }
    var d = l.w === 'them' ? Math.min(2400, 500 + fill(l.r, true).length * 32) * (l.v ? 1.3 : 1) : 600;
    if (l.w === 'them') {
      setStatus(l.v ? t('recording') : t('typing'));
      box.insertAdjacentHTML('beforeend', '<div class="bub them typing" id="typing"><i></i><i></i><i></i></div>'); scrollDown();
    } else if (l.w === 'tip' || l.w === 'card') {
      box.insertAdjacentHTML('beforeend', '<div class="tip typing" id="typing">' + avatar('bot', 30) + '<div class="dots"><i></i><i></i><i></i></div></div>'); scrollDown();
    }
    dock.innerHTML = '<button class="skip" type="button" id="skip">⏩</button>';
    $('#skip').onclick = function () { fast = true; };
    wait(d, function () {
      var ty = $('#typing'); if (ty) ty.remove();
      if (l.w === 'card') S.seen[l.id] = 1;
      box.insertAdjacentHTML('beforeend', lineHTML(l, run.e, p.i, run.cid));
      var el = box.lastElementChild; if (el) el.classList.add('pop');
      if (l.w === 'them' && l.v) { var vb = box.lastElementChild; setTimeout(function () { if (vb.isConnected) playVoice(vb); }, 250); }
      setStatus(tx(c.role));
      scrollDown(); p.i++; save();
      if (app.classList.contains('wide')) { listChats(); var tb0 = document.querySelector('.tabs'); if (tb0) tb0.innerHTML = tabsHTML(); }
      wait(l.w === 'them' && l.v ? 600 : 250, step);
    });
  }
  function done(l, p, chosen) {
    if (!run || run.dead || run.task !== l) return;   /* a double tap must not answer twice */
    run.task = null;
    if (chosen != null) p.ch[p.i] = chosen;
    var box = $('#msgs');
    box.insertAdjacentHTML('beforeend', lineHTML(l, run.e, p.i, run.cid));
    var el = box.lastElementChild; el.classList.add('pop', 'sent');
    if (l.k !== 'quiz') speak(el.getAttribute('data-r'), null);
    p.i++; save(); fast = false;
    $('#dock').innerHTML = ''; scrollDown();
    if (app.classList.contains('wide')) listChats();
    wait(700, step);
  }
  function miss(p) { p.m = (p.m || 0) + 1; save(); }
  function why(o) { return o.why ? '<b>🤖 ' + esc(t('bot')) + ':</b> ' + hl(tx(o.why)) : esc(t('wrong')); }

  function task(l, p) {
    run.task = l;
    var dock = $('#dock'), head = '<div class="dk-h"><span>' + esc(t(l.k)) + '</span></div>';
    if (l.k === 'pick' || l.k === 'quiz') {
      var opts = l.o.map(function (o, k) { return { o: o, k: k }; });
      if (l.k === 'pick') opts.sort(function (a, b) { return (noteId(a.o.r + p.i) > noteId(b.o.r + p.i)) ? 1 : -1; });
      var micBtn = l.k === 'pick' && Rec ? '<button type="button" class="mic" id="mic">' + ICON.mic + '<span>' + esc(t('say')) + '</span></button>' : '';
      dock.innerHTML = '<div class="dk-h"><span>' + esc(l.k === 'quiz' ? tx(l.q) : t('pick')) + '</span>' + micBtn + '</div><div class="opts">' + opts.map(function (x) {
        var o = x.o;
        if (l.k === 'quiz') return '<button type="button" class="op" data-k="' + x.k + '"><span class="ru">' + esc(tx(o)) + '</span></button>';
        return '<button type="button" class="op" data-k="' + x.k + '"><span class="ru">' + esc(fill(o.r, true)) + '</span><span class="la">' + esc(toLat(fill(o.r, true))) + '</span><span class="tl">' + esc(fill(L() === 'e' ? o.e : o.u)) + '</span></button>';
      }).join('') + '</div><p class="why" id="why" role="status"></p>';
      dock.querySelectorAll('.op').forEach(function (b) { b.onclick = function () { choose(+b.getAttribute('data-k'), b); }; });
      if ($('#mic')) $('#mic').onclick = function () { listen(function (said) {
        var best = -1, bs = 0; l.o.forEach(function (o, k) { var s = sim(said, fill(o.r, true)); if (s > bs) { bs = s; best = k; } });
        if (bs >= 0.62) { var b = dock.querySelector('.op[data-k="' + best + '"]'); toast('🎤 ' + said); choose(best, b); }
        else $('#why').innerHTML = '🎤 «' + esc(said) + '» — ' + esc(t('notheard'));
      }); };
      scrollDown();
      function choose(k, b) {
        var o = l.o[k];
        if (o.ok) { dock.querySelectorAll('.op').forEach(function (x) { x.disabled = true; }); b.classList.add('right'); setTimeout(function () { done(l, p, k); }, 260); return; }
        miss(p); b.classList.add('bad'); b.disabled = true; $('#why').innerHTML = why(o); scrollDown();
      }
      return;
    }
    if (l.k === 'build') {
      var ans = fill(l.r, true).replace(/[.,!?;:«»—]/g, ' ').split(/\s+/).filter(Boolean);
      var chips = ans.concat(l.extra || []).map(function (w, k) { return { w: w, k: k }; });
      chips.sort(function (a, b) { return noteId(a.w + a.k) > noteId(b.w + b.k) ? 1 : -1; });
      var placed = [], tries = 0;
      dock.innerHTML = head + '<p class="goal">' + esc(fill(L() === 'e' ? l.e : l.u)) + '</p><div class="line" id="line"></div><div class="chips" id="chips">' +
        chips.map(function (c) { return '<button type="button" class="chip" data-k="' + c.k + '">' + esc(c.w) + '</button>'; }).join('') + '</div>' +
        '<div class="dk-f"><p class="why" id="why" role="status"></p><button class="btn pri" type="button" id="chk" disabled>' + esc(t('check')) + '</button></div>';
      function draw() {
        $('#line').innerHTML = placed.map(function (c, n) { return '<button type="button" class="chip in" data-n="' + n + '">' + esc(c.w) + '</button>'; }).join('') || '<span class="ph">…</span>';
        $('#chips').querySelectorAll('.chip').forEach(function (b) { b.classList.toggle('used', placed.some(function (c) { return String(c.k) === b.getAttribute('data-k'); })); });
        $('#chk').disabled = !placed.length;
        $('#line').querySelectorAll('.chip').forEach(function (b) { b.onclick = function () { placed.splice(+b.getAttribute('data-n'), 1); draw(); }; });
      }
      $('#chips').querySelectorAll('.chip').forEach(function (b) { b.onclick = function () { if (b.classList.contains('used')) return; var k = +b.getAttribute('data-k'); placed.push(chips.filter(function (c) { return c.k === k; })[0]); speak(placed[placed.length - 1].w); draw(); }; });
      $('#chk').onclick = function () {
        var got = placed.map(function (c) { return c.w.toLowerCase(); }).join(' '), want = ans.map(function (w) { return w.toLowerCase(); }).join(' ');
        if (got === want) return done(l, p);
        tries++; miss(p); $('#line').classList.add('shake'); setTimeout(function () { var x = $('#line'); if (x) x.classList.remove('shake'); }, 500);
        var right = 0; while (right < placed.length && placed[right].w.toLowerCase() === ans[right].toLowerCase()) right++;
        placed = placed.slice(0, right); draw();
        $('#why').innerHTML = esc(t('wrongorder')) + (tries >= 2 ? ' · ' + esc(t('answer')) + ': <b>' + esc(ans.slice(0, right + 1).join(' ')) + '…</b>' : '');
      };
      draw(); scrollDown(); return;
    }
    if (l.k === 'type') {
      var want2 = fill(l.r, true), tries2 = 0;
      dock.innerHTML = head + '<p class="goal">«' + esc(fill(L() === 'e' ? l.e : l.u)) + '»</p>' +
        '<form class="typer" id="typer"><input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" lang="ru" placeholder="' + esc(l.hint || toLat(want2).toLowerCase()) + '"><button class="send" type="submit" aria-label="' + esc(t('send')) + '">' + ICON.sendi + '</button></form>' +
        '<p class="pv" id="pv"></p><p class="why" id="why" role="status">' + esc(t('latinok')) + '</p>';
      var ti = $('#ti');
      ti.oninput = function () { var v = ti.value; $('#pv').textContent = /[a-z']/i.test(v) ? toCyr(v) : ''; };
      $('#typer').onsubmit = function (ev) {
        ev.preventDefault(); var v = ti.value.trim(); if (!v) return;
        var okk = [want2].concat(l.acc || []).some(function (a) { return norm(a) === norm(v) || sim(a, v) >= 0.86; });
        if (okk) return done(l, p);
        tries2++; miss(p); ti.classList.add('shake'); setTimeout(function () { ti.classList.remove('shake'); }, 500);
        $('#why').innerHTML = esc(t('wrong')) + (tries2 >= 2 ? ' · ' + esc(t('answer')) + ': <b>' + esc(want2) + '</b> (' + esc(toLat(want2)) + ')' : '');
        if (tries2 >= 3) setTimeout(function () { done(l, p); }, 1400);
      };
      setTimeout(function () { if (window.innerWidth >= 700) ti.focus(); }, 50);
      scrollDown(); return;
    }
  }
  function listen(cb) {
    var b = $('#mic'); if (!Rec || !b) return;
    var r = new Rec(); r.lang = 'ru-RU'; r.interimResults = false; r.maxAlternatives = 3;
    b.classList.add('on'); b.querySelector('span').textContent = t('listening');
    r.onresult = function (e) { var best = e.results[0][0].transcript; cb(best); };
    r.onerror = function () { var w = $('#why'); if (w) w.textContent = t('notheard'); };
    r.onend = function () { b.classList.remove('on'); b.querySelector('span').textContent = t('say'); };
    try { r.start(); } catch (e) {}
  }
  function finish() {
    var e = run.e, p = prog(e), st = starsFor(p.m || 0);
    S.ep[e] = { t: Date.now(), stars: Math.max(st, (S.ep[e] && S.ep[e].stars) || 0), m: p.m || 0 };
    save();
    var nx = activeEp(), nc = nx && contact(G.episodes[nx].who);
    var box = $('#msgs');
    box.insertAdjacentHTML('beforeend', '<div class="sep fin"><span>' + esc(t('partdone')) + ' · ' + stars(st) + '</span></div>');
    $('#dock').innerHTML = '<div class="dk-end"><div class="big">' + stars(st) + '</div><p><b>' + esc(tx(G.episodes[e].title)) + '</b> · ' + esc(t('partdone')) + '</p>' +
      (nc ? '<a class="btn pri" href="#chats/' + nc.id + '">' + avatar(nc, 24) + ' ' + esc(nc.name) + ' ' + esc(t('nextwrote')) + ' →</a>' : '<p>🎉 ' + esc(t('allDone')) + '</p>') + '</div>';
    scrollDown(); listChats();
    var tb = document.querySelector('.tabs'); if (tb) tb.innerHTML = tabsHTML();
    run = null; fast = false;
  }

  /* ---------------- notebook: saved phrases, reviewed on a 1-3-7-16-35 day ladder ---------------- */
  var LADDER = [1, 3, 7, 16, 35];
  function dueNotes() { var n = Date.now(); return Object.keys(S.notes).filter(function (k) { return (S.notes[k].due || 0) <= n; }); }
  function notebook() {
    var ks = Object.keys(S.notes).sort(function (a, b) { return S.notes[b].t - S.notes[a].t; }), due = dueNotes();
    $('#pane').innerHTML = '<div class="pad">' + (ks.length ? '<button class="btn pri block" type="button" id="rev"' + (due.length ? '' : ' disabled') + '>' + esc(t('review')) + (due.length ? ' · ' + due.length + ' ' + esc(t('due')) : '') + '</button>' : '') +
      (ks.length ? '<ul class="notes">' + ks.map(function (k) { var n = S.notes[k];
        return '<li><button type="button" class="ia" data-say="' + esc(n.r) + '">' + ICON.ear + '</button><span><b>' + esc(n.r) + '</b><small>' + esc(L() === 'e' ? n.e : n.u) + '</small></span><button type="button" class="ia" data-del="' + k + '" aria-label="' + esc(t('del')) + '">' + ICON.trash + '</button></li>'; }).join('') + '</ul>'
        : '<p class="empty">' + esc(t('nbEmpty')) + '</p>') + '</div>';
    $('#pane').querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { speak(b.getAttribute('data-say')); }; });
    $('#pane').querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { delete S.notes[b.getAttribute('data-del')]; save(); notebook(); }; });
    var rv = $('#rev'); if (rv) rv.onclick = function () { review(dueNotes()); };
  }
  function review(q) {
    var m = $('#main'); app.classList.add('in-chat');
    if (!q.length) { m.innerHTML = '<div class="hello"><h2>✓</h2><p>' + esc(t('reviewDone')) + '</p><a class="btn pri" href="#notebook">' + esc(t('back')) + '</a></div>'; notebook(); return; }
    var k = q[0], n = S.notes[k];
    m.innerHTML = '<header class="ch"><a class="ib back" href="#notebook" aria-label="' + esc(t('back')) + '">' + ICON.back + '</a><span class="who"><b>' + esc(t('review')) + '</b><small>' + q.length + '</small></span></header>' +
      '<div class="flash"><p class="q">' + esc(t('recall')) + '</p><p class="big">' + esc(L() === 'e' ? n.e : n.u) + '</p><div class="ans" id="ans"><b>' + esc(n.r) + '</b><small>' + esc(toLat(n.r)) + '</small></div>' +
      '<div class="fr" id="rb"><button class="btn pri" type="button" id="rvl">' + esc(t('reveal')) + '</button></div></div>';
    $('#rvl').onclick = function () {
      $('#ans').classList.add('on'); speak(n.r);
      $('#rb').innerHTML = '<button class="btn" type="button" id="ag">' + esc(t('again')) + '</button><button class="btn pri" type="button" id="kn">' + esc(t('knew')) + '</button>';
      $('#kn').onclick = function () { n.box = Math.min((n.box || 0) + 1, LADDER.length - 1); n.due = Date.now() + LADDER[n.box] * 864e5; save(); review(q.slice(1)); };
      $('#ag').onclick = function () { n.box = 0; n.due = Date.now() + 10 * 60e3; save(); review(q.slice(1).concat(q.length > 1 ? [k] : [])); };
    };
  }

  /* ---------------- rules: Padej-bot cards ---------------- */
  function rules() {
    var ids = Object.keys(G.cards);
    $('#pane').innerHTML = '<div class="pad"><div class="botintro">' + avatar('bot', 44) + '<p>' + esc(t('rulesP')) + '</p></div><div class="cards">' + ids.map(function (id) {
      var c = G.cards[id], open = seenCard(id);
      return open ? '<a class="rc' + (view.card === id ? ' on' : '') + '" href="#rules/' + id + '"><span class="ri">' + esc(c.icon) + '</span><span><b>' + esc(c.uzs) + ' ⇄ ' + esc(c.ru) + '</b><small>' + esc(tx(c.title)) + '</small></span></a>'
        : '<span class="rc off"><span class="ri">' + ICON.lock + '</span><span><b>? ⇄ ?</b><small>' + esc(t('lockedCard')) + '</small></span></span>';
    }).join('') + '</div></div>';
  }
  function cardSheet(id) {
    var c = G.cards[id], m = $('#main'); S.seen[id] = 1; save();
    m.innerHTML = '<header class="ch"><a class="ib back" href="#rules" aria-label="' + esc(t('back')) + '">' + ICON.back + '</a>' + avatar('bot', 42) + '<span class="who"><b>' + esc(t('bot')) + '</b><small>' + esc(t('card')) + '</small></span></header>' +
      '<div class="sheet"><div class="swap"><span class="uz">' + esc(c.uzs) + '</span><span class="arr">⇄</span><span class="rus">' + esc(c.ru) + '</span></div><h2>' + esc(tx(c.title)) + '</h2><p>' + hl(tx(c.p)) + '</p>' +
      '<div class="ex"><div class="exh"><span>' + esc(t('uz')) + '</span><span>' + esc(t('ru')) + '</span></div>' + c.ex.map(function (x) {
        var r = x[1].replace(/\s*\(.*\)$/, '');
        return '<button type="button" class="exr" data-say="' + esc(r.replace(/[\[\]]/g, '')) + '"><span>' + hl(x[0]) + '</span><span>' + hl(x[1]) + ' ' + ICON.ear + '</span></button>';
      }).join('') + '</div></div>';
    m.querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { speak(b.getAttribute('data-say')); }; });
  }

  /* ---------------- me: name, settings, c-ID ---------------- */
  function me() {
    var CS = window.CID_SYNC, signed = CS && CS.auth && CS.auth();
    var nd = Object.keys(S.ep).length, st = Object.keys(S.ep).reduce(function (n, k) { return n + (S.ep[k].stars || 0); }, 0);
    $('#pane').innerHTML = '<div class="pad">' +
      '<div class="stats"><span><b>' + nd + '/' + G.order.length + '</b>' + esc(t('parts')) + '</span><span><b>' + st + '</b>' + esc(t('stars')) + '</span><span><b>' + Object.keys(S.notes).length + '</b>' + esc(t('phrases')) + '</span><span><b>' + Object.keys(S.days).length + '</b>' + esc(t('days')) + '</span></div>' +
      '<div class="cidbox' + (signed ? ' on' : '') + '"><b>🪪 c-ID</b><p>' + esc(signed ? t('cidOn') : t('cidOff')) + '</p>' + (signed ? '<a class="btn" href="../me.html">' + esc(t('cidOpen')) + '</a>' : '<button class="btn pri" type="button" id="cidin">' + esc(t('cidBtn')) + '</button><a class="lnk" href="../me.html">' + esc(t('cidNum')) + ' →</a>') + '</div>' +
      '<label class="fld">' + esc(t('name')) + '<input id="nm" maxlength="24" value="' + esc(S.name) + '"><small>' + esc(t('namep')) + ' → ' + esc(toCyr(nm())) + '</small></label>' +
      '<div class="fld">' + esc(t('lang')) + '<div class="seg"><button type="button" data-l="u" class="' + (L() === 'u' ? 'on' : '') + '">O‘zbekcha</button><button type="button" data-l="e" class="' + (L() === 'e' ? 'on' : '') + '">English</button></div></div>' +
      '<div class="fld">' + esc(t('speed')) + '<div class="seg"><button type="button" data-rate="0.75" class="' + (S.rate < 1 ? 'on' : '') + '">' + esc(t('slow')) + '</button><button type="button" data-rate="1" class="' + (S.rate >= 1 ? 'on' : '') + '">' + esc(t('normal')) + '</button></div></div>' +
      '<label class="sw"><input type="checkbox" id="slat"' + (S.lat ? ' checked' : '') + '>' + esc(t('showLat')) + '</label>' +
      '<label class="sw"><input type="checkbox" id="str"' + (S.tr ? ' checked' : '') + '>' + esc(t('showTr')) + '</label>' +
      '<button class="btn ghost" type="button" id="rst">' + esc(t('reset')) + '</button></div>';
    $('#nm').onchange = function () { S.name = this.value.trim().slice(0, 24); save(); me(); };
    $('#pane').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); save(); render(); }; });
    $('#pane').querySelectorAll('[data-rate]').forEach(function (b) { b.onclick = function () { S.rate = +b.getAttribute('data-rate'); save(); me(); speak('Привет! Как дела?', 'dima'); }; });
    $('#slat').onchange = function () { S.lat = this.checked ? 1 : 0; save(); };
    $('#str').onchange = function () { S.tr = this.checked ? 1 : 0; save(); };
    $('#rst').onclick = function () { if (!confirm(t('resetq'))) return; var keep = { name: S.name, lang: S.lang, welcomed: 1 }; S = Object.assign(blank(), keep); save(); go('chats'); };
    var ci = $('#cidin'); if (ci) ci.onclick = function () { if (CS) CS.signIn('Gap'); };
  }

  /* ---------------- little things ---------------- */
  var tt = 0;
  function toast(s) {
    var el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = s; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  /* new progress from another device arrived through c-ID */
  document.addEventListener('cid:synced', function () { var playing = !!run; S = load(); if (!playing) route(); });
  document.addEventListener('cid:signedin', function () { if (view.tab === 'me') me(); });
  document.addEventListener('cid:signedout', function () { if (view.tab === 'me') me(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});

  window.GapApp = { toLat: toLat, toCyr: toCyr, norm: norm, sim: sim, state: function () { return S; } };
  route();
})();
