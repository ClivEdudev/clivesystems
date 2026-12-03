/* Gap: Russian built one sentence at a time. Short lessons: tap word tiles to build Russian from Uzbek,
   pick the right case ending, match words, build what you hear. Every rule is shown next to its Uzbek twin
   (-da = в/на + -е, -ni = -у, menda bor = у меня есть). The course is in content.js.
   Saves to localStorage "gap.v1" (v: 2) and, through cidsync.js, to the learner's c-ID. */
(function () {
  'use strict';
  var G = window.GAP, KEY = 'gap.v1', UNITS = G.units;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var app = $('#app');

  var W = {
    u: { path: 'Yo‘l', review: 'Takror', me: 'Men', start: 'Boshlash', cont: 'Davom etish', check: 'Tekshirish', next: 'Davom', skip: 'Keyinroq',
      build: 'Ruschaga tarjima qiling', rev: 'Ma’nosini yig‘ing', listen: 'Eshitganingizni yig‘ing', end: 'To‘g‘ri qo‘shimchani tanlang', match: 'Juftlarini toping',
      right: ['Zo‘r!', 'Barakalla!', 'To‘g‘ri!', 'Ajoyib!', 'Aynan shunday!'], wrong: 'To‘g‘ri javob:', almost: 'Deyarli!', twin: 'O‘zbekcha egizagi',
      lesson: 'Dars', unit: 'Bo‘lim', locked: 'Avval oldingi darsni tugating', done: 'Dars tugadi!', xp: 'XP', acc: 'aniqlik', time: 'vaqt',
      streak: 'kun ketma-ket', today: 'bugun', goal: 'Kunlik maqsad', goalMet: 'Bugungi maqsad bajarildi!', perfect: 'Xatosiz!',
      mist: 'Xatolar ustida ishlash', mistP: 'Adashgan gaplaringiz qaytadan', noMist: 'Hozircha xato yo‘q — zo‘r!', words: 'So‘zlar o‘yini', wordsP: 'Ruscha va o‘zbekcha juftlar',
      ears: 'Tinglash mashqi', earsP: 'Faqat quloq bilan', phrasebook: 'Gaplar daftari', phrasebookP: 'O‘rgangan gaplaringiz', empty: 'Birinchi darsni tugating — bu yerda mashqlar paydo bo‘ladi.',
      name: 'Ismingiz', namep: 'Gaplarda shu ism ishlatiladi', lang: 'Ilova tili', speed: 'Ovoz tezligi', slow: 'Sekin', normal: 'Oddiy', lat: 'Plitkalar ostida lotincha', sound: 'Ovoz effektlari',
      totalxp: 'jami XP', lessons: 'dars', wordsN: 'gap', reset: 'Hammasini boshidan boshlash', resetq: 'Barcha natijalar o‘chirilsinmi?',
      cidOn: 'Natijalaringiz c-ID’ga saqlanadi va har bir qurilmada siz bilan.', cidOff: 'c-ID bilan kiring: natijalar boshqa telefon va kompyuterda ham saqlanadi.', cidBtn: 'Telegram orqali kirish', cidNum: 'c-ID raqami va parol bilan', cidOpen: 'c-ID kartam',
      welcomeH: 'Rus tilini gapma-gap quring', welcomeP: 'Har kuni 5 daqiqa. So‘zlardan gap yig‘asiz, rus qo‘shimchalarini o‘zbekcha qo‘shimchalar orqali tushunasiz: -da, -ni, -ga.', yourname: 'Ismingiz nima?', go: 'Boshladik',
      quit: 'Darsdan chiqasizmi?', quitP: 'Shu darsdagi natija saqlanmaydi.', stay: 'Qolaman', leave: 'Chiqish', novoice: 'Bu qurilmada ruscha ovoz yo‘q — eshitish mashqlari o‘rniga yozma mashq beriladi.',
      tapHint: 'So‘zlarni bosing', play: 'Tinglash', slowPlay: 'Sekin', clear: 'Tozalash', unitDone: 'Bo‘lim tugadi', of: '/', keys: 'Klaviatura: 1–9 so‘z tanlaydi, Backspace olib tashlaydi, Enter tekshiradi',
      checkpoint: 'Bo‘lim sinovi', min: 'daq' },
    e: { path: 'Path', review: 'Review', me: 'Me', start: 'Start', cont: 'Continue', check: 'Check', next: 'Continue', skip: 'Later',
      build: 'Translate into Russian', rev: 'Build the meaning', listen: 'Build what you hear', end: 'Pick the right ending', match: 'Find the pairs',
      right: ['Great!', 'Well done!', 'Correct!', 'Nice!', 'Exactly!'], wrong: 'Correct answer:', almost: 'Almost!', twin: 'The Uzbek twin',
      lesson: 'Lesson', unit: 'Unit', locked: 'Finish the lesson before this one first', done: 'Lesson complete!', xp: 'XP', acc: 'accuracy', time: 'time',
      streak: 'day streak', today: 'today', goal: 'Daily goal', goalMet: 'Today’s goal reached!', perfect: 'No mistakes!',
      mist: 'Fix your mistakes', mistP: 'The sentences you got wrong, again', noMist: 'No mistakes to fix — nice!', words: 'Word match', wordsP: 'Russian and Uzbek pairs',
      ears: 'Listening drill', earsP: 'Ears only', phrasebook: 'Phrasebook', phrasebookP: 'Sentences you’ve learned', empty: 'Finish your first lesson and practice shows up here.',
      name: 'Your name', namep: 'Used in the sentences', lang: 'App language', speed: 'Voice speed', slow: 'Slow', normal: 'Normal', lat: 'Latin letters under tiles', sound: 'Sound effects',
      totalxp: 'total XP', lessons: 'lessons', wordsN: 'sentences', reset: 'Start everything over', resetq: 'Delete all progress?',
      cidOn: 'Your progress saves to your c-ID and follows you to every device.', cidOff: 'Sign in with c-ID to keep your progress on every phone and computer.', cidBtn: 'Sign in with Telegram', cidNum: 'With c-ID number and password', cidOpen: 'My c-ID card',
      welcomeH: 'Build Russian, one sentence at a time', welcomeP: 'Five minutes a day. You build sentences from word tiles, and every Russian ending is explained through the Uzbek one you know: -da, -ni, -ga.', yourname: 'What’s your name?', go: 'Let’s go',
      quit: 'Leave the lesson?', quitP: 'Progress in this lesson won’t be saved.', stay: 'Stay', leave: 'Leave', novoice: 'No Russian voice on this device — listening drills become reading ones.',
      tapHint: 'Tap the words', play: 'Listen', slowPlay: 'Slow', clear: 'Clear', unitDone: 'Unit complete', of: '/', keys: 'Keyboard: 1–9 picks a word, Backspace removes, Enter checks',
      checkpoint: 'Unit checkpoint', min: 'min' }
  };

  /* ---------------- saved state ---------------- */
  function blank() { return { v: 2, name: '', lang: '', rate: 1, lat: 1, sfx: 1, goal: 20, xp: 0, days: {}, done: {}, mist: {} }; }
  function load() {
    var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!s) return blank();
    if (s.v !== 2) return Object.assign(blank(), { name: s.name || '', lang: s.lang || '', rate: s.rate || 1 });   /* the old map course: keep the person, start the new path */
    return Object.assign(blank(), s);
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} document.dispatchEvent(new CustomEvent('cid:changed')); }
  function L() {
    if (S.lang === 'u' || S.lang === 'e') return S.lang;
    var s = {}; try { s = JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}; } catch (e) {}
    return (s.lang || (navigator.language || 'uz').slice(0, 2)) === 'en' ? 'e' : 'u';
  }
  function t(k) { return (W[L()] || W.u)[k] != null ? (W[L()] || W.u)[k] : W.e[k]; }
  function tx(o) { return o ? (o[L()] || o.u || o.e || '') : ''; }
  function tr(s) { return L() === 'e' ? s.e : s.u; }
  function today() { return new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); }
  function streak() { var n = 0, d = Date.now() + 5 * 3600e3; if (!S.days[today()]) d -= 864e5; while (S.days[new Date(d - n * 864e5).toISOString().slice(0, 10)]) n++; return n; }
  if (!S.name) { try { var pf = JSON.parse(localStorage.getItem('clive.profile') || 'null'); if (pf && pf.name) S.name = String(pf.name).split(' ')[0]; } catch (e) {} }
  document.documentElement.lang = L() === 'e' ? 'en' : 'uz';
  (function theme() {
    var s = {}; try { s = JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}; } catch (e) {}
    var th = s.theme || 'light'; if (th === 'auto') th = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', th === 'dark' ? 'dark' : 'light');
  })();

  /* ---------------- letters ---------------- */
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
  var L2C = [['shch', 'щ'], ['yo', 'ё'], ['yu', 'ю'], ['ya', 'я'], ['ye', 'е'], ['zh', 'ж'], ['kh', 'х'], ['ts', 'ц'], ['ch', 'ч'], ['sh', 'ш'], ['o‘', 'о'], ['o\'', 'о'], ['g‘', 'г'], ['g\'', 'г'],
    ['a', 'а'], ['b', 'б'], ['v', 'в'], ['w', 'в'], ['g', 'г'], ['d', 'д'], ['e', 'е'], ['z', 'з'], ['i', 'и'], ['k', 'к'], ['q', 'к'], ['l', 'л'], ['m', 'м'], ['n', 'н'], ['o', 'о'], ['p', 'п'], ['r', 'р'],
    ['s', 'с'], ['t', 'т'], ['u', 'у'], ['f', 'ф'], ['x', 'х'], ['h', 'х'], ['c', 'ц'], ['j', 'ж'], ['y', 'й']];
  function toCyr(s) {
    if (/[а-яё]/i.test(s)) return s;
    var out = '', i = 0;
    while (i < s.length) {
      var low = s.slice(i).toLowerCase(), hit = null;
      for (var k = 0; k < L2C.length; k++) if (low.indexOf(L2C[k][0]) === 0) { hit = L2C[k]; break; }
      if (!hit) { out += s[i]; i++; continue; }
      var r = hit[1]; if (s[i] !== s[i].toLowerCase()) r = r.toUpperCase();
      out += r; i += hit[0].length;
    }
    return out;
  }
  function nm() { return (S.name || '').trim() || (L() === 'e' ? 'Alex' : 'Aziz'); }

  /* ---------------- sentences → tiles ---------------- */
  function fill(s, ru) { return s.replace(/\{name\}/g, ru ? toCyr(nm()) : nm()); }
  function plainRu(s) { return fill(s.ru, true).replace(/\[|\]/g, ''); }
  function toks(s) { return s.replace(/[.,!?¿¡«»"…:;]/g, ' ').split(/\s+/).filter(Boolean); }
  function key(w) { return w.toLowerCase().replace(/ё/g, 'е').replace(/[‘’ʻʼ`']/g, '\''); }
  function same(a, b) { return a.length === b.length && a.every(function (w, i) { return key(w) === key(b[i]); }); }
  var ALL = []; UNITS.forEach(function (u, ui) { u.s.forEach(function (s, si) { s.id = u.id + '.' + si; s.unit = ui; ALL.push(s); }); });
  function byId(id) { return ALL.filter(function (s) { return s.id === id; })[0]; }
  function rnd(seed) { var x = 0; for (var i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) >>> 0; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); r = r || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), z = a[i]; a[i] = a[j]; a[j] = z; } return a; }
  /* the bank: the answer's words plus look-alikes, never a word the answer already needs */
  function bank(answer, extra, pool, n) {
    var need = {}; answer.forEach(function (w) { need[key(w)] = (need[key(w)] || 0) + 1; });
    var add = [], seen = {};
    (extra || []).concat(shuffle(pool)).forEach(function (w) { var k = key(w); if (add.length >= n || need[k] || seen[k]) return; seen[k] = 1; add.push(w); });
    return shuffle(answer.concat(add));
  }
  function ruPool(s) { var u = UNITS[s.unit], out = []; u.s.forEach(function (x) { if (x !== s) out = out.concat(toks(plainRu(x))); }); return out; }
  function trBare(s) { return fill(tr(s)).replace(/\s*\([^)]*\)/g, ''); }
  function trPool(s) { var u = UNITS[s.unit], out = []; u.s.forEach(function (x) { if (x !== s) out = out.concat(toks(trBare(x))); }); return out; }

  /* ---------------- lessons: 4 per unit, the 4th is a checkpoint ---------------- */
  function lessonKey(ui, li) { return UNITS[ui].id + '.' + (li + 1); }
  function dev() { return !!(window.CliveDev && window.CliveDev.on()); }
  document.addEventListener('clive:dev', function () { location.reload(); });
  function isOpen(ui, li) {
    if (dev()) return true;
    if (ui === 0 && li === 0) return true;
    var p = li > 0 ? lessonKey(ui, li - 1) : lessonKey(ui - 1, 3);
    return !!S.done[p];
  }
  function ex(kind, s) { return { kind: kind, s: s }; }
  function canHear() { return !!(window.speechSynthesis && ruVoice); }
  function makeLesson(ui, li) {
    var u = UNITS[ui], r = rnd(u.id + li + (S.done[lessonKey(ui, li)] ? Date.now() : '')), n = u.s.length, list = [];
    if (li < 3) {
      var a = Math.floor(n * li / 3), b = Math.floor(n * (li + 1) / 3) + (li === 2 ? 0 : 1), part = u.s.slice(a, Math.min(n, b + 1));
      list.push({ kind: 'match', words: shuffle(u.words, r).slice(0, 5) });
      part.forEach(function (s) { list.push(ex(/\[/.test(s.ru) ? 'end' : 'build', s)); });
      shuffle(part, r).slice(0, 2).forEach(function (s) { list.push(ex('rev', s)); });
      shuffle(part, r).slice(0, 2).forEach(function (s) { list.push(ex(/\[/.test(s.ru) && r() < 0.5 ? 'build' : 'listen', s)); });
      list = [list[0]].concat(shuffle(list.slice(1), r));
    } else {
      list.push({ kind: 'match', words: shuffle(u.words, r).slice(0, 5) });
      shuffle(u.s, r).slice(0, 8).forEach(function (s, i) { list.push(ex(['build', 'listen', 'rev', 'build'][i % 4] === 'build' && /\[/.test(s.ru) ? 'end' : ['build', 'listen', 'rev', 'build'][i % 4], s)); });
    }
    return list.map(function (e) { if (e.kind === 'listen' && !canHear()) e.kind = 'build'; return e; });
  }
  function learned() { var out = []; UNITS.forEach(function (u, ui) { for (var li = 0; li < 4; li++) if (S.done[lessonKey(ui, li)]) { u.s.forEach(function (s) { if (out.indexOf(s) < 0) out.push(s); }); break; } }); return out; }

  /* ---------------- voice and sounds ---------------- */
  var ruVoice = null;
  function pickVoice() { if (!window.speechSynthesis) return; var vs = speechSynthesis.getVoices().filter(function (v) { return /^ru/i.test(v.lang); }); ruVoice = vs.filter(function (v) { return /google|milena|yuri|natural|online|svetlana|dmitry/i.test(v.name); })[0] || vs[0] || null; }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(text, slow) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text); u.lang = 'ru-RU'; if (ruVoice) u.voice = ruVoice; u.rate = (S.rate || 1) * (slow ? 0.6 : 0.95);
    speechSynthesis.speak(u);
  }
  var actx = null;
  function sfx(kind) {
    if (!S.sfx) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var notes = kind === 'ok' ? [660, 880] : kind === 'done' ? [523, 659, 784, 1047] : kind === 'tap' ? [440] : [220, 180];
      notes.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain(), at = actx.currentTime + i * (kind === 'done' ? 0.11 : 0.08);
        o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(kind === 'tap' ? 0.04 : 0.12, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + (kind === 'tap' ? 0.06 : 0.22));
        o.connect(g); g.connect(actx.destination); o.start(at); o.stop(at + 0.25);
      });
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate(kind === 'bad' ? [20, 40, 20] : kind === 'tap' ? 5 : 12);
  }

  /* ---------------- icons ---------------- */
  var IC = {
    path: '<path d="M6 20c0-4 4-5 6-8s0-5 2-8"/><circle cx="6" cy="20" r="2"/><circle cx="14" cy="4" r="2"/>',
    review: '<path d="M4 12a8 8 0 1 1 2.3 5.6"/><path d="M4 18v-6h6"/>', me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', vol: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    turtle: '<path d="M4 15c0-4 3.6-7 8-7s8 3 8 7z"/><path d="M6 15v3M18 15v3M20 13h2M8 8l1 3M16 8l-1 3"/>', fire: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-9z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', check: '<path d="M4 12.5l5 5L20 6.5"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>', ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/>', puzzle: '<path d="M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3V3z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v17H6a2 2 0 0 0-2 2z"/><path d="M19 17H6a2 2 0 0 0-2 2"/>', redo: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v6h-6"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'
  };
  function ic(n, c) { return '<svg class="i' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }
  var LOGO = '<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="var(--acc)"/><path d="M9 13a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9l-6 5v-5h0a3 3 0 0 1-3-3z" fill="#fff"/><path d="M15 21v-8h7" stroke="var(--acc)" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25" cy="20.5" r="1.8" fill="var(--warm)"/></svg>';

  /* ---------------- shell ---------------- */
  var view = { tab: 'path' };
  function route() {
    var h = (location.hash || '').slice(1);
    if (!S.welcomed) return welcome();
    view.tab = ['review', 'me'].indexOf(h) >= 0 ? h : 'path';
    shell();
  }
  window.addEventListener('hashchange', function () { if (!lesson) route(); });
  function goalRing() {
    var x = S.days[today()] || 0, p = Math.min(1, x / S.goal), C = 2 * Math.PI * 15;
    return '<span class="ring" title="' + esc(t('goal')) + ': ' + x + '/' + S.goal + ' XP"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" class="tr"/><circle cx="18" cy="18" r="15" class="pr" style="stroke-dasharray:' + (C * p).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg><b>' + x + '</b></span>';
  }
  function shell() {
    var tabs = [['path', t('path')], ['review', t('review')], ['me', t('me')]];
    app.className = 'app';
    app.innerHTML = '<header class="top"><a class="brand" href="#path">' + LOGO + '<b>Gap</b></a>' +
      '<nav class="tabs">' + tabs.map(function (x) { return '<a href="#' + x[0] + '"' + (view.tab === x[0] ? ' aria-current="page"' : '') + '>' + ic(x[0]) + '<span>' + esc(x[1]) + '</span></a>'; }).join('') + '</nav>' +
      '<span class="hud"><span class="fire' + (S.days[today()] ? ' lit' : '') + '" title="' + esc(t('streak')) + '">' + ic('fire') + '<b>' + streak() + '</b></span>' + goalRing() + '</span></header>' +
      '<main class="page" id="page"></main>' +
      '<nav class="bottom">' + tabs.map(function (x) { return '<a href="#' + x[0] + '"' + (view.tab === x[0] ? ' aria-current="page"' : '') + '>' + ic(x[0]) + '<span>' + esc(x[1]) + '</span></a>'; }).join('') + '</nav>';
    var page = $('#page');
    if (view.tab === 'path') pathView(page);
    if (view.tab === 'review') reviewView(page);
    if (view.tab === 'me') meView(page);
  }

  function welcome() {
    app.className = 'app solo';
    app.innerHTML = '<section class="wel"><div class="wel-art" aria-hidden="true">' + ['Я', 'живу', 'в', 'Ташкенте'].map(function (w, i) { return '<span class="tile" style="--i:' + i + '">' + w + '</span>'; }).join('') +
      '<p class="wel-tw"><b>-da</b> = <b>в … -е</b></p></div>' +
      '<div class="wel-card"><div class="brandbig">' + LOGO + '<b>Gap</b></div><h1>' + esc(t('welcomeH')) + '</h1><p>' + esc(t('welcomeP')) + '</p>' +
      '<label class="fld">' + esc(t('yourname')) + '<input id="wn" maxlength="24" autocomplete="given-name" value="' + esc(S.name) + '"></label>' +
      '<div class="seg"><button type="button" data-l="u" class="' + (L() === 'u' ? 'on' : '') + '">O‘zbekcha</button><button type="button" data-l="e" class="' + (L() === 'e' ? 'on' : '') + '">English</button></div>' +
      '<button class="btn pri big" type="button" id="wgo">' + esc(t('go')) + '</button></div></section>';
    $$('[data-l]').forEach(function (b) { b.onclick = function () { S.name = $('#wn').value.trim(); S.lang = b.getAttribute('data-l'); welcome(); }; });
    $('#wgo').onclick = function () { S.name = $('#wn').value.trim().slice(0, 24); S.lang = L(); S.welcomed = 1; save(); location.hash = 'path'; route(); };
  }

  /* ---------------- the path ---------------- */
  function pathView(page) {
    var cur = null;
    UNITS.forEach(function (u, ui) { for (var li = 0; li < 4; li++) if (!cur && isOpen(ui, li) && !S.done[lessonKey(ui, li)]) cur = [ui, li]; });
    var h = '';
    UNITS.forEach(function (u, ui) {
      var dn = [0, 1, 2, 3].filter(function (li) { return S.done[lessonKey(ui, li)]; }).length, open = isOpen(ui, 0);
      h += '<section class="unit' + (open ? '' : ' shut') + (dn === 4 ? ' full' : '') + '" style="--k:' + ui + '">' +
        '<header class="uh"><span class="ui">' + u.icon + '</span><span class="ut"><small>' + esc(t('unit')) + ' ' + (ui + 1) + '</small><b>' + esc(tx(u.title)) + '</b><em>' + esc(tx(u.about)) + '</em></span>' +
        '<span class="twin" title="' + esc(t('twin')) + '"><b>' + esc(u.twin.z) + '</b><i>=</i><b lang="ru">' + esc(u.twin.r) + '</b></span>' +
        '<span class="upr"><i style="width:' + (dn * 25) + '%"></i></span></header><div class="nodes">';
      for (var li = 0; li < 4; li++) {
        var k = lessonKey(ui, li), d = S.done[k], op = isOpen(ui, li), here = cur && cur[0] === ui && cur[1] === li;
        h += '<button class="node n' + li + (d ? ' done' : '') + (op ? '' : ' locked') + (here ? ' here' : '') + (li === 3 ? ' cp' : '') + (d && d.best === 100 ? ' gold' : '') + '" data-u="' + ui + '" data-l="' + li + '" aria-label="' + esc(t('lesson') + ' ' + (li + 1)) + '">' +
          '<span class="nb">' + (li === 3 ? ic('crown') : d ? ic('check') : op ? ic('star') : ic('lock')) + '</span>' +
          (here ? '<span class="go">' + esc(d ? t('cont') : t('start')) + '</span>' : '') + '<small>' + esc(li === 3 ? t('checkpoint') : t('lesson') + ' ' + (li + 1)) + '</small></button>';
      }
      h += '</div></section>';
    });
    page.innerHTML = '<div class="pathw">' + h + '</div>';
    $$('.node', page).forEach(function (b) { b.onclick = function () {
      var ui = +b.getAttribute('data-u'), li = +b.getAttribute('data-l');
      if (!isOpen(ui, li)) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); toast(t('locked')); return; }
      startLesson({ key: lessonKey(ui, li), ui: ui, list: makeLesson(ui, li) });
    }; });
    var here = $('.node.here', page); if (here) setTimeout(function () { here.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 120);
    if (!canHear() && window.speechSynthesis && !sessionStorage.getItem('gap.nv')) setTimeout(function () { pickVoice(); if (!ruVoice) { toast(t('novoice')); sessionStorage.setItem('gap.nv', 1); } }, 1500);
  }

  /* ---------------- review ---------------- */
  function reviewView(page) {
    var lr = learned(), mist = Object.keys(S.mist).map(byId).filter(Boolean);
    if (!lr.length) { page.innerHTML = '<section class="pad"><div class="empty">' + ic('review') + '<p>' + esc(t('empty')) + '</p><a class="btn pri" href="#path">' + esc(t('start')) + '</a></div></section>'; return; }
    page.innerHTML = '<section class="pad"><div class="drills">' +
      '<button class="drill d1" id="dm"' + (mist.length ? '' : ' disabled') + '>' + ic('redo') + '<span><b>' + esc(t('mist')) + '</b><small>' + esc(mist.length ? t('mistP') + ' · ' + mist.length : t('noMist')) + '</small></span></button>' +
      '<button class="drill d2" id="dw">' + ic('puzzle') + '<span><b>' + esc(t('words')) + '</b><small>' + esc(t('wordsP')) + '</small></span></button>' +
      (canHear() ? '<button class="drill d3" id="de">' + ic('ear') + '<span><b>' + esc(t('ears')) + '</b><small>' + esc(t('earsP')) + '</small></span></button>' : '') + '</div>' +
      '<h2 class="sh2">' + ic('book') + esc(t('phrasebook')) + ' <small>' + lr.length + '</small></h2><div class="pb">' +
      lr.map(function (s) { var ru = plainRu(s); return '<button class="pbr" data-say="' + esc(ru) + '"><span><b lang="ru">' + esc(ru) + '</b>' + (S.lat ? '<em>' + esc(toLat(ru)) + '</em>' : '') + '<small>' + esc(fill(tr(s))) + '</small></span>' + ic('vol') + '</button>'; }).join('') + '</div></section>';
    $$('[data-say]', page).forEach(function (b) { b.onclick = function () { speak(b.getAttribute('data-say')); }; });
    var dm = $('#dm'); if (dm) dm.onclick = function () { startLesson({ key: 'mist', list: shuffle(mist).slice(0, 10).map(function (s) { return ex(/\[/.test(s.ru) ? 'end' : 'build', s); }) }); };
    $('#dw').onclick = function () { var ws = []; lr.forEach(function (s) { var u = UNITS[s.unit]; u.words.forEach(function (w) { if (ws.indexOf(w) < 0) ws.push(w); }); }); ws = shuffle(ws); startLesson({ key: 'words', list: [0, 1, 2].map(function (i) { return { kind: 'match', words: ws.slice(i * 5, i * 5 + 5).length === 5 ? ws.slice(i * 5, i * 5 + 5) : shuffle(ws).slice(0, 5) }; }) }); };
    var de = $('#de'); if (de) de.onclick = function () { startLesson({ key: 'ears', list: shuffle(lr).slice(0, 8).map(function (s) { return ex('listen', s); }) }); };
  }

  /* ---------------- me ---------------- */
  function meView(page) {
    var CS = window.CID_SYNC, signed = CS && CS.auth && CS.auth(), nd = Object.keys(S.done).length;
    page.innerHTML = '<section class="pad">' +
      '<div class="stats"><span>' + ic('fire') + '<b>' + streak() + '</b>' + esc(t('streak')) + '</span><span>' + ic('bolt') + '<b>' + S.xp + '</b>' + esc(t('totalxp')) + '</span><span>' + ic('star') + '<b>' + nd + '</b>' + esc(t('lessons')) + '</span><span>' + ic('book') + '<b>' + learned().length + '</b>' + esc(t('wordsN')) + '</span></div>' +
      '<div class="week">' + week() + '</div>' +
      '<div class="card set"><label class="fld">' + esc(t('name')) + '<input id="nm" maxlength="24" value="' + esc(S.name) + '"><small>' + esc(t('namep')) + ' → <span lang="ru">' + esc(toCyr(nm())) + '</span></small></label>' +
      '<div class="fld">' + esc(t('goal')) + '<div class="seg">' + [10, 20, 30, 50].map(function (g) { return '<button type="button" data-goal="' + g + '" class="' + (S.goal === g ? 'on' : '') + '">' + g + ' XP</button>'; }).join('') + '</div></div>' +
      '<div class="fld">' + esc(t('lang')) + '<div class="seg"><button type="button" data-l="u" class="' + (L() === 'u' ? 'on' : '') + '">O‘zbekcha</button><button type="button" data-l="e" class="' + (L() === 'e' ? 'on' : '') + '">English</button></div></div>' +
      '<div class="fld">' + esc(t('speed')) + '<div class="seg"><button type="button" data-rate="0.75" class="' + (S.rate < 1 ? 'on' : '') + '">' + esc(t('slow')) + '</button><button type="button" data-rate="1" class="' + (S.rate >= 1 ? 'on' : '') + '">' + esc(t('normal')) + '</button></div></div>' +
      '<label class="sw"><input type="checkbox" id="slat"' + (S.lat ? ' checked' : '') + '><span>' + esc(t('lat')) + '</span></label><label class="sw"><input type="checkbox" id="ssfx"' + (S.sfx ? ' checked' : '') + '><span>' + esc(t('sound')) + '</span></label></div>' +
      '<div class="cidbox card' + (signed ? ' on' : '') + '"><b>c-ID</b><p>' + esc(signed ? t('cidOn') : t('cidOff')) + '</p>' + (signed ? '<a class="btn" href="../me.html">' + esc(t('cidOpen')) + '</a>' : '<button class="btn pri" type="button" id="cidin">' + esc(t('cidBtn')) + '</button><a class="lnk" href="../me.html">' + esc(t('cidNum')) + '</a>') + '</div>' +
      '<p class="kbd">' + esc(t('keys')) + '</p><button class="btn ghost" type="button" id="rst">' + esc(t('reset')) + '</button></section>';
    $('#nm').onchange = function () { S.name = this.value.trim().slice(0, 24); save(); shell(); };
    $$('[data-goal]', page).forEach(function (b) { b.onclick = function () { S.goal = +b.getAttribute('data-goal'); save(); shell(); }; });
    $$('[data-l]', page).forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); save(); document.documentElement.lang = L() === 'e' ? 'en' : 'uz'; shell(); }; });
    $$('[data-rate]', page).forEach(function (b) { b.onclick = function () { S.rate = +b.getAttribute('data-rate'); save(); shell(); speak('Привет! Как дела?'); }; });
    $('#slat').onchange = function () { S.lat = this.checked ? 1 : 0; save(); };
    $('#ssfx').onchange = function () { S.sfx = this.checked ? 1 : 0; save(); };
    $('#rst').onclick = async function () { if (!(await confirmBox(t('resetq'), '', t('reset'), t('stay')))) return; S = Object.assign(blank(), { name: S.name, lang: S.lang, welcomed: 1 }); save(); location.hash = 'path'; route(); };
    var ci = $('#cidin'); if (ci) ci.onclick = function () { if (CS) CS.signIn('Gap'); };
  }
  function week() {
    var out = '', d0 = Date.now() + 5 * 3600e3, max = Math.max(S.goal, 1);
    for (var i = 6; i >= 0; i--) {
      var d = new Date(d0 - i * 864e5).toISOString().slice(0, 10), x = S.days[d] || 0, wd = new Date(d + 'T12:00:00').toLocaleDateString(L() === 'e' ? 'en' : 'uz', { weekday: 'short' });
      out += '<span class="wd' + (x >= S.goal ? ' met' : '') + (i === 0 ? ' now' : '') + '"><i style="height:' + Math.max(6, Math.min(100, x / max * 100)) + '%"></i><small>' + esc(wd.slice(0, 2)) + '</small></span>';
    }
    return out;
  }

  /* ---------------- a lesson ---------------- */
  var lesson = null;
  function startLesson(o) {
    lesson = { key: o.key, ui: o.ui, queue: o.list.slice(), base: o.list.length, total: o.list.length, done: 0, first: 0, tries: 0, wrongIds: {}, t0: Date.now(), retry: {} };
    app.className = 'app lesson'; document.documentElement.setAttribute('data-clivo', 'off');
    app.innerHTML = '<header class="lh"><button class="ib" id="lx" aria-label="' + esc(t('leave')) + '">' + ic('x') + '</button><span class="bar"><i id="lb"></i></span><span class="combo" id="cmb"></span></header>' +
      '<main class="stage" id="stage"></main><footer class="foot" id="foot"></footer>';
    $('#lx').onclick = quit;
    step();
  }
  async function quit() { if (lesson && lesson.done > 0 && !(await confirmBox(t('quit'), t('quitP'), t('leave'), t('stay')))) return; lesson = null; document.documentElement.removeAttribute('data-clivo'); if (window.speechSynthesis) speechSynthesis.cancel(); route(); }
  function progress() { var b = $('#lb'); if (b) b.style.width = (lesson.done / lesson.total * 100) + '%'; }
  var cur = null;
  function step() {
    progress();
    if (!lesson.queue.length) return finish();
    cur = lesson.queue.shift();
    var st = $('#stage'); st.classList.remove('in'); void st.offsetWidth; st.classList.add('in');
    if (cur.kind === 'match') return matchEx(cur);
    return tileEx(cur);
  }
  function foot(html) { var f = $('#foot'); f.className = 'foot'; f.innerHTML = html; return f; }

  /* build / rev / listen / end */
  function tileEx(e) {
    var s = e.s, ru = plainRu(s), st = $('#stage'), ans, pool, prompt = '', title = t(e.kind), isRu = e.kind !== 'rev';
    if (e.kind === 'end') {
      var m = /^(.*?)([^\s\[]*)\[([^\]]+)\](.*)$/.exec(fill(s.ru, true)), right = m[3];
      ans = [right]; pool = shuffle([right].concat(s.o || []));
      prompt = '<p class="tl">' + esc(fill(tr(s))) + '</p>';
      st.innerHTML = '<p class="kind">' + esc(title) + '</p>' + prompt + '<p class="ends" lang="ru">' + esc(m[1]) + '<span class="stem">' + esc(m[2]) + '<span class="slot" id="slot"></span></span>' + esc(m[4]) + '</p>' +
        (S.lat ? '<p class="la">' + esc(toLat(ru)) + '</p>' : '') + '<div class="bank one" id="bank"></div>';
    } else {
      ans = isRu ? toks(ru) : toks(trBare(s));
      pool = bank(ans, isRu ? (s.x || []).map(function (w) { return w; }) : [], isRu ? ruPool(s) : trPool(s), Math.max(3, Math.min(5, 9 - ans.length)));
      if (e.kind === 'build') prompt = '<div class="say me"><span class="who">' + LOGO + '</span><p class="bub">' + esc(fill(tr(s))) + '</p></div>';
      if (e.kind === 'rev') prompt = '<div class="say"><button class="spk" id="spk" aria-label="' + esc(t('play')) + '">' + ic('vol') + '</button><p class="bub" lang="ru">' + esc(ru) + (S.lat ? '<em>' + esc(toLat(ru)) + '</em>' : '') + '</p></div>';
      if (e.kind === 'listen') prompt = '<div class="ears"><button class="spk big" id="spk" aria-label="' + esc(t('play')) + '">' + ic('vol') + '</button><button class="spk sm" id="slw" aria-label="' + esc(t('slowPlay')) + '">' + ic('turtle') + '</button></div>';
      st.innerHTML = '<p class="kind">' + esc(title) + '</p>' + prompt + '<div class="line" id="line" aria-label="' + esc(t('tapHint')) + '"></div><div class="bank" id="bank"></div>';
    }
    var chosen = [], line = $('#line') || $('#slot'), bk = $('#bank');
    bk.innerHTML = pool.map(function (w, i) { return '<button class="tile" data-i="' + i + '" style="--d:' + i + '"' + (isRu ? ' lang="ru"' : '') + '><span>' + esc(w) + '</span>' + (isRu && S.lat ? '<small>' + esc(toLat(w)) + '</small>' : '') + '</button>'; }).join('');
    function redraw() {
      $$('.tile', bk).forEach(function (b) { b.classList.toggle('used', chosen.indexOf(+b.getAttribute('data-i')) >= 0); });
      line.innerHTML = chosen.map(function (i, k) { return '<button class="tile in" data-k="' + k + '"' + (isRu ? ' lang="ru"' : '') + '>' + esc(pool[i]) + '</button>'; }).join('');
      $$('[data-k]', line).forEach(function (b) { b.onclick = function () { if (locked) return; chosen.splice(+b.getAttribute('data-k'), 1); sfx('tap'); redraw(); }; });
      $('#chk').disabled = !chosen.length;
    }
    var locked = false;
    function pick(i) {
      if (locked || chosen.indexOf(i) >= 0) return;
      if (e.kind === 'end') chosen = [i]; else chosen.push(i);
      sfx('tap'); if (isRu && e.kind !== 'listen') speak(pool[i]);
      redraw();
      var last = $$('.tile.in', line).pop(); if (last) last.classList.add('pop');
    }
    $$('.tile', bk).forEach(function (b) { b.onclick = function () { pick(+b.getAttribute('data-i')); }; });
    foot('<button class="btn pri big" id="chk" disabled>' + esc(t('check')) + '</button>');
    $('#chk').onclick = check;
    var spk = $('#spk'); if (spk) { spk.onclick = function () { speak(ru); spk.classList.remove('wave'); void spk.offsetWidth; spk.classList.add('wave'); }; setTimeout(function () { if (cur === e) spk.click(); }, 350); }
    var slw = $('#slw'); if (slw) slw.onclick = function () { speak(ru, true); };
    keys = function (k) {
      if (locked) return;
      if (/^[1-9]$/.test(k)) { var b = $$('.tile', bk).filter(function (x) { return !x.classList.contains('used'); })[+k - 1]; if (b) b.click(); }
      if (k === 'Backspace' && chosen.length) { chosen.pop(); redraw(); }
      if (k === 'Enter' && chosen.length) check();
      if (k === ' ' && spk) spk.click();
    };
    function check() {
      if (locked || !chosen.length) return; locked = true;
      var got = chosen.map(function (i) { return pool[i]; }), ok = false;
      if (e.kind === 'end') ok = got[0] === ans[0];
      else ok = same(got, ans) || (isRu && (s.alt || []).some(function (a) { return same(got, toks(fill(a, true))); }));
      if (e.kind === 'end') { var sl = $('#slot'); sl.classList.add(ok ? 'ok' : 'no'); }
      line.classList.add(ok ? 'ok' : 'no');
      judge(ok, e);
    }
  }

  /* match five pairs */
  function matchEx(e) {
    var st = $('#stage'), ws = e.words, left = shuffle(ws.map(function (w, i) { return i; })), right = shuffle(ws.map(function (w, i) { return i; })), sel = null, okN = 0, miss = 0;
    st.innerHTML = '<p class="kind">' + esc(t('match')) + '</p><div class="pairs"><div class="col">' + left.map(function (i) { return '<button class="tile pr" data-s="l" data-i="' + i + '" lang="ru"><span>' + esc(ws[i][0]) + '</span>' + (S.lat ? '<small>' + esc(toLat(ws[i][0])) + '</small>' : '') + '</button>'; }).join('') +
      '</div><div class="col">' + right.map(function (i) { return '<button class="tile pr" data-s="r" data-i="' + i + '"><span>' + esc(L() === 'e' ? ws[i][2] : ws[i][1]) + '</span></button>'; }).join('') + '</div></div>';
    foot('<p class="hint">' + esc(t('tapHint')) + '</p>');
    $$('.pr', st).forEach(function (b) { b.onclick = function () {
      if (b.classList.contains('gone') || b.classList.contains('hit')) return;
      if (b.getAttribute('data-s') === 'l') speak(ws[+b.getAttribute('data-i')][0]);
      if (!sel || sel.getAttribute('data-s') === b.getAttribute('data-s')) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); sfx('tap'); return; }
      var a = sel; sel = null; a.classList.remove('sel');
      if (a.getAttribute('data-i') === b.getAttribute('data-i')) {
        [a, b].forEach(function (x) { x.classList.add('hit'); setTimeout(function () { x.classList.add('gone'); }, 380); }); okN++; sfx('ok');
        if (okN === ws.length) setTimeout(function () { lesson.done++; if (!miss) lesson.first++; lesson.tries++; step(); }, 600);
      } else { miss++; [a, b].forEach(function (x) { x.classList.remove('bad'); void x.offsetWidth; x.classList.add('bad'); }); sfx('bad'); }
    }; });
    keys = null;
  }

  /* right or wrong: the sheet at the bottom with the answer and the Uzbek twin */
  var combo = 0, keys = null;
  function judge(ok, e) {
    var s = e.s, ru = plainRu(s), firstTry = !e._retry;
    lesson.tries++;
    if (ok) { lesson.done++; if (firstTry) lesson.first++; combo++; sfx('ok'); if (S.mist[s.id]) { S.mist[s.id]--; if (S.mist[s.id] <= 0) delete S.mist[s.id]; } }
    else { combo = 0; sfx('bad'); e._retry = 1; lesson.queue.push(e); lesson.total++; S.mist[s.id] = (S.mist[s.id] || 0) + 1; }
    var cm = $('#cmb'); if (cm) { cm.innerHTML = combo >= 3 ? ic('fire') + combo : ''; cm.classList.toggle('on', combo >= 3); }
    progress();
    var right = t('right'), note = s.n ? '<div class="twinn"><b>' + esc(t('twin')) + '</b><p>' + esc(tx(s.n)) + '</p></div>' : '';
    var f = foot('<div class="verdict"><p class="vt">' + ic(ok ? 'check' : 'x') + esc(ok ? right[Math.floor(Math.random() * right.length)] : t('wrong')) + '</p>' +
      '<p class="va" lang="ru">' + esc(ru) + ' <button class="spk xs" id="vsp" aria-label="' + esc(t('play')) + '">' + ic('vol') + '</button></p>' + (S.lat ? '<p class="vl">' + esc(toLat(ru)) + '</p>' : '') + '<p class="vtr">' + esc(fill(tr(s))) + '</p>' + note + '</div>' +
      '<button class="btn big ' + (ok ? 'go' : 'nope') + '" id="nx">' + esc(t('next')) + '</button>');
    f.classList.add(ok ? 'good' : 'bad', 'up');
    $('#vsp').onclick = function () { speak(ru); };
    if (ok && e.kind !== 'rev') speak(ru);
    $('#nx').onclick = step; $('#nx').focus({ preventScroll: true });
    keys = function (k) { if (k === 'Enter') step(); };
  }
  document.addEventListener('keydown', function (e) {
    if (!lesson || !keys || /input|textarea/i.test((e.target && e.target.tagName) || '')) return;
    if (e.key === 'Escape') return quit();
    if (/^[1-9]$/.test(e.key) || e.key === 'Backspace' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); keys(e.key); }
  });

  function finish() {
    var acc = Math.min(100, Math.round(lesson.first / Math.max(1, lesson.base) * 100)), mins = Math.max(1, Math.round((Date.now() - lesson.t0) / 60000)),
      xp = 10 + lesson.first + (acc === 100 ? 5 : 0), before = S.days[today()] || 0;
    S.xp += xp; S.days[today()] = before + xp;
    if (/^u\d+\.\d$/.test(lesson.key)) { var d = S.done[lesson.key] || { n: 0, best: 0 }; S.done[lesson.key] = { n: d.n + 1, best: Math.max(d.best || 0, acc), t: Date.now() }; }
    save(); sfx('done');
    var met = before < S.goal && S.days[today()] >= S.goal, unitEnd = /\.4$/.test(lesson.key);
    app.className = 'app solo';
    app.innerHTML = '<section class="fin">' + confetti() + '<div class="medal' + (acc === 100 ? ' gold' : '') + '">' + ic(unitEnd ? 'crown' : 'star') + '</div>' +
      '<h1>' + esc(unitEnd ? t('unitDone') : acc === 100 ? t('perfect') : t('done')) + '</h1>' +
      '<div class="fstats"><span class="fx"><small>' + esc(t('xp')) + '</small><b id="fxp">0</b></span><span class="fa"><small>' + esc(t('acc')) + '</small><b>' + acc + '%</b></span><span class="ft"><small>' + esc(t('time')) + '</small><b>' + mins + ' ' + esc(t('min')) + '</b></span></div>' +
      (met ? '<p class="met">' + ic('fire') + esc(t('goalMet')) + ' · ' + streak() + ' ' + esc(t('streak')) + '</p>' : '') +
      '<button class="btn pri big" id="fgo">' + esc(t('cont')) + '</button></section>';
    var n = 0, el = $('#fxp'), iv = setInterval(function () { n++; el.textContent = '+' + n; if (n >= xp) clearInterval(iv); }, Math.max(20, 600 / xp));
    lesson = null; document.documentElement.removeAttribute('data-clivo');
    $('#fgo').onclick = function () { location.hash = 'path'; route(); };
    $('#fgo').focus();
  }
  function confetti() { var h = '<div class="conf" aria-hidden="true">'; for (var i = 0; i < 26; i++) h += '<i style="--x:' + (Math.random() * 100).toFixed(1) + '%;--d:' + (Math.random() * 0.6).toFixed(2) + 's;--r:' + Math.floor(Math.random() * 360) + 'deg;--c:' + ['var(--acc)', 'var(--warm)', 'var(--teal)', 'var(--gold)'][i % 4] + '"></i>'; return h + '</div>'; }

  /* ---------------- small helpers ---------------- */
  var tt = 0;
  function toast(s) {
    var el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = s; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }
  function confirmBox(title, text, okL, noL) {
    return new Promise(function (ok) {
      var d = document.createElement('div'); d.className = 'dlg';
      d.innerHTML = '<div class="dlgi" role="dialog" aria-modal="true"><h3>' + esc(title) + '</h3>' + (text ? '<p>' + esc(text) + '</p>' : '') + '<div class="row"><button class="btn" data-a="0">' + esc(noL) + '</button><button class="btn nope" data-a="1">' + esc(okL) + '</button></div></div>';
      document.body.appendChild(d); requestAnimationFrame(function () { d.classList.add('on'); });
      d.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b && e.target !== d) return; d.classList.remove('on'); setTimeout(function () { d.remove(); }, 200); ok(!!(b && b.getAttribute('data-a') === '1')); });
    });
  }
  window.clivoTopic = function () {
    if (lesson && cur && cur.s) return 'Gap · ' + plainRu(cur.s);
    return 'Gap · ' + t(view.tab);
  };
  document.addEventListener('cid:synced', function () { if (lesson) return; S = load(); route(); });
  document.addEventListener('cid:signedin', function () { if (view.tab === 'me' && !lesson) route(); });
  document.addEventListener('cid:signedout', function () { if (view.tab === 'me' && !lesson) route(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});

  window.GapApp = { toLat: toLat, toCyr: toCyr, state: function () { return S; }, lessonOf: makeLesson, units: UNITS };
  route();
})();
