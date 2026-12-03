/* Hisob: maths you can touch. A path of ten units where you drag pins on number lines, balance scales,
   shade fractions and build numbers from tiles; a daily target puzzle that is the same for everyone;
   a one-minute sprint. Every wrong answer comes with its worked solution.
   Saves to localStorage "hisob.v1" and, through cidsync.js, to the learner's c-ID. Tasks come from tasks.js. */
(function () {
  'use strict';
  var H = window.HISOB, UNITS = H.units, KEY = 'hisob.v1';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var app = $('#app');

  /* ---------------- words ---------------- */
  var W = {
    u: { path: 'Yo‘l', daily: 'Kunlik', sprint: 'Tezkor', me: 'Men', start: 'Boshlash', check: 'Tekshirish', next: 'Davom', again: 'Yana',
      right: ['Zo‘r!', 'Barakalla!', 'To‘g‘ri!', 'Aynan!', 'Ajoyib!'], wrong: 'Unchalik emas', ans: 'Javob', how: 'Yechim', showHow: 'Yechimni ko‘rish', close: 'Yopish',
      calc: 'Hisoblang', miss: 'Katakchaga qaysi son?', pat: 'Keyingi son qaysi?', rem: 'Qoldiq nechaga teng?', line: 'Sonlar o‘qida belgilang', scale: 'x ni yolg‘iz qoldiring',
      make: 'Nishonga yeting', shade: 'Shuncha qismini bo‘yang', big: 'Qaysi biri katta?', which: 'Qaysi javob to‘g‘ri?', divby: '{m} ga qoldiqsiz bo‘linadigan sonni toping', simp: 'Qisqartiring', solve: 'x ni toping', pctof: 'Foizni toping',
      lineHint: 'Pinni suring yoki o‘qqa bosing', shadeHint: 'Bo‘laklarni bosing', makeHint: 'Son, amal, keyin yana son', scaleHint: 'Ikkala tomonga bir xil amal', shaded: 'bo‘yalgan',
      undo: 'Orqaga', reset: 'Qaytadan', giveup: 'Bilmayman', moves: 'qadam', best: 'eng yaxshisi', target: 'Nishon',
      notInt: 'Butun son chiqmadi', notPos: 'Musbat son chiqishi kerak', pickOp: 'Endi amalni tanlang', both: 'Ikkala tomondan', solved: 'Muvozanat!',
      lesson: 'Dars', unit: 'Bo‘lim', checkpoint: 'Bo‘lim sinovi', locked: 'Avval oldingi darsni tugating', done: 'Dars tugadi!', unitDone: 'Bo‘lim tugadi!', perfect: 'Xatosiz!',
      xp: 'XP', acc: 'aniqlik', time: 'vaqt', min: 'daq', sec: 'son', cont: 'Davom etish', streak: 'kun ketma-ket', goal: 'Kunlik maqsad', goalMet: 'Bugungi maqsad bajarildi!', today: 'bugun',
      practice: 'Zaif joylar', practiceP: 'Adashgan mavzularingiz qaytadan', hi: 'Salom', hiAnon: 'Xush kelibsiz',
      dailyH: 'Kunlik nishon', dailyP: 'Oltita son, to‘rt amal, bitta nishon. Hamma uchun bir xil.', solvedIn: 'yechildi', next2: 'Keyingi nishon', dailyGo: 'Bugungi nishon', dailyDone: 'Bugungi nishon olindi', dailyGave: 'Bugun taslim bo‘ldingiz — ertaga yana!', dailyStreak: 'kunlik ketma-ket', solution: 'Bir yo‘li',
      sprintH: 'Bir daqiqa', sprintP: 'Qancha ko‘p misol yechsangiz, shuncha yaxshi. To‘g‘ri javob o‘zi o‘tadi.', easy: 'Oson', mid: 'O‘rta', hard: 'Qiyin', go: 'Boshladik', skip: 'O‘tkazish', score: 'to‘g‘ri', newBest: 'Yangi rekord!', ready: 'Tayyormisiz?',
      share: 'Clivo’da ulashish', shareDaily: 'Hisob · Kunlik nishon #{n}: {t} — {m} qadamda, {s} da ✅', shareSprint: 'Hisob · Tezkor ({l}): 1 daqiqada {n} ta to‘g‘ri javob ⚡ Kim ko‘proq?', shareUnit: 'Hisob · «{u}» bo‘limini tugatdim 🎉',
      name: 'Ismingiz', lang: 'Ilova tili', theme: 'Ko‘rinish', auto: 'Avto', paper: 'Daftar', board: 'Doska', sound: 'Ovoz effektlari', totalxp: 'jami XP', lessons: 'dars', solvedN: 'nishon',
      mastery: 'Bo‘limlar', resetAll: 'Hammasini boshidan boshlash', resetq: 'Barcha natijalar o‘chirilsinmi?', stay: 'Qolaman', leave: 'Chiqish', quit: 'Darsdan chiqasizmi?', quitP: 'Shu darsdagi natija saqlanmaydi.',
      cidOn: 'Natijalaringiz c-ID’ga saqlanadi va har bir qurilmada siz bilan.', cidOff: 'c-ID bilan kiring: natijalar boshqa telefon va kompyuterda ham saqlanadi.', cidBtn: 'Telegram orqali kirish', cidNum: 'c-ID raqami va parol bilan', cidOpen: 'c-ID kartam',
      welcomeH: 'Matematikani qo‘l bilan his qiling', welcomeP: 'Pinni sonlar o‘qida suring, tarozini muvozanatlang, kasrni bo‘yang, plitkalardan son yasang. Har kuni 5 daqiqa.', yourname: 'Ismingiz (ixtiyoriy)', where: 'Qayerdan boshlaymiz?', fromStart: 'Boshidan', fromFrac: 'Kasrlardan', fromEq: 'Tenglamalardan', letsgo: 'Boshladik',
      keys: 'Klaviatura: raqamlar, Enter tekshiradi, Esc chiqadi', of: 'dan' },
    e: { path: 'Path', daily: 'Daily', sprint: 'Sprint', me: 'Me', start: 'Start', check: 'Check', next: 'Continue', again: 'Again',
      right: ['Great!', 'Well done!', 'Correct!', 'Exactly!', 'Nice!'], wrong: 'Not quite', ans: 'Answer', how: 'Solution', showHow: 'See the solution', close: 'Close',
      calc: 'Work it out', miss: 'Which number goes in the box?', pat: 'What comes next?', rem: 'What is the remainder?', line: 'Place it on the number line', scale: 'Get x on its own',
      make: 'Hit the target', shade: 'Shade this much', big: 'Which is bigger?', which: 'Which answer is right?', divby: 'Find the number that divides by {m} exactly', simp: 'Simplify', solve: 'Find x', pctof: 'Find the percentage',
      lineHint: 'Drag the pin or tap the line', shadeHint: 'Tap the pieces', makeHint: 'A number, an operation, another number', scaleHint: 'Do the same to both sides', shaded: 'shaded',
      undo: 'Undo', reset: 'Start over', giveup: 'I don’t know', moves: 'moves', best: 'best', target: 'Target',
      notInt: 'That isn’t a whole number', notPos: 'The result has to be positive', pickOp: 'Now pick an operation', both: 'From both sides', solved: 'Balanced!',
      lesson: 'Lesson', unit: 'Unit', checkpoint: 'Unit checkpoint', locked: 'Finish the lesson before this one first', done: 'Lesson complete!', unitDone: 'Unit complete!', perfect: 'No mistakes!',
      xp: 'XP', acc: 'accuracy', time: 'time', min: 'min', sec: 's', cont: 'Continue', streak: 'day streak', goal: 'Daily goal', goalMet: 'Today’s goal reached!', today: 'today',
      practice: 'Weak spots', practiceP: 'The topics you slipped on, again', hi: 'Hi', hiAnon: 'Welcome',
      dailyH: 'Daily target', dailyP: 'Six numbers, four operations, one target. The same for everyone.', solvedIn: 'solved', next2: 'Next target', dailyGo: 'Today’s target', dailyDone: 'Today’s target is hit', dailyGave: 'You gave up today — again tomorrow!', dailyStreak: 'daily streak', solution: 'One way',
      sprintH: 'One minute', sprintP: 'Solve as many as you can. A right answer moves on by itself.', easy: 'Easy', mid: 'Medium', hard: 'Hard', go: 'Go', skip: 'Skip', score: 'right', newBest: 'New best!', ready: 'Ready?',
      share: 'Share in Clivo', shareDaily: 'Hisob · Daily target #{n}: {t} — in {m} moves, {s} ✅', shareSprint: 'Hisob · Sprint ({l}): {n} right in one minute ⚡ Who can beat it?', shareUnit: 'Hisob · I finished the “{u}” unit 🎉',
      name: 'Your name', lang: 'App language', theme: 'Look', auto: 'Auto', paper: 'Notebook', board: 'Chalkboard', sound: 'Sound effects', totalxp: 'total XP', lessons: 'lessons', solvedN: 'targets',
      mastery: 'Units', resetAll: 'Start everything over', resetq: 'Delete all progress?', stay: 'Stay', leave: 'Leave', quit: 'Leave the lesson?', quitP: 'Progress in this lesson won’t be saved.',
      cidOn: 'Your progress saves to your c-ID and follows you to every device.', cidOff: 'Sign in with c-ID to keep your progress on every phone and computer.', cidBtn: 'Sign in with Telegram', cidNum: 'With c-ID number and password', cidOpen: 'My c-ID card',
      welcomeH: 'Maths you can touch', welcomeP: 'Drag pins along number lines, balance scales, shade fractions, build numbers from tiles. Five minutes a day.', yourname: 'Your name (optional)', where: 'Where shall we start?', fromStart: 'From the start', fromFrac: 'From fractions', fromEq: 'From equations', letsgo: 'Let’s go',
      keys: 'Keyboard: digits, Enter checks, Esc leaves', of: 'of' },
    r: { path: 'Путь', daily: 'Дня', sprint: 'Спринт', me: 'Я', start: 'Начать', check: 'Проверить', next: 'Дальше', again: 'Ещё',
      right: ['Отлично!', 'Молодец!', 'Верно!', 'Точно!', 'Здорово!'], wrong: 'Не совсем', ans: 'Ответ', how: 'Решение', showHow: 'Посмотреть решение', close: 'Закрыть',
      calc: 'Вычислите', miss: 'Какое число в окошке?', pat: 'Какое число следующее?', rem: 'Чему равен остаток?', line: 'Отметьте на числовой прямой', scale: 'Оставьте x в одиночестве',
      make: 'Получите число', shade: 'Закрасьте столько', big: 'Что больше?', which: 'Какой ответ верный?', divby: 'Найдите число, которое делится на {m} без остатка', simp: 'Сократите', solve: 'Найдите x', pctof: 'Найдите процент',
      lineHint: 'Тяните булавку или нажмите на прямую', shadeHint: 'Нажимайте на части', makeHint: 'Число, действие, ещё число', scaleHint: 'Одно и то же с обеих сторон', shaded: 'закрашено',
      undo: 'Назад', reset: 'Заново', giveup: 'Не знаю', moves: 'ходов', best: 'лучший', target: 'Цель',
      notInt: 'Получилось не целое число', notPos: 'Результат должен быть положительным', pickOp: 'Теперь выберите действие', both: 'С обеих сторон', solved: 'Равновесие!',
      lesson: 'Урок', unit: 'Раздел', checkpoint: 'Проверка раздела', locked: 'Сначала пройдите предыдущий урок', done: 'Урок пройден!', unitDone: 'Раздел пройден!', perfect: 'Без ошибок!',
      xp: 'XP', acc: 'точность', time: 'время', min: 'мин', sec: 'с', cont: 'Дальше', streak: 'дней подряд', goal: 'Цель на день', goalMet: 'Цель на сегодня выполнена!', today: 'сегодня',
      practice: 'Слабые места', practiceP: 'Темы, где вы ошибались, ещё раз', hi: 'Привет', hiAnon: 'Добро пожаловать',
      dailyH: 'Цель дня', dailyP: 'Шесть чисел, четыре действия, одна цель. Одна для всех.', solvedIn: 'решено', next2: 'Следующая цель', dailyGo: 'Цель дня', dailyDone: 'Цель дня взята', dailyGave: 'Сегодня вы сдались — завтра снова!', dailyStreak: 'дней подряд', solution: 'Один из путей',
      sprintH: 'Одна минута', sprintP: 'Решите как можно больше. Верный ответ переходит дальше сам.', easy: 'Легко', mid: 'Средне', hard: 'Сложно', go: 'Поехали', skip: 'Пропустить', score: 'верно', newBest: 'Новый рекорд!', ready: 'Готовы?',
      share: 'Поделиться в Clivo', shareDaily: 'Hisob · Цель дня #{n}: {t} — за {m} ходов, {s} ✅', shareSprint: 'Hisob · Спринт ({l}): {n} верных за минуту ⚡ Кто больше?', shareUnit: 'Hisob · Я прошёл раздел «{u}» 🎉',
      name: 'Ваше имя', lang: 'Язык', theme: 'Вид', auto: 'Авто', paper: 'Тетрадь', board: 'Доска', sound: 'Звуки', totalxp: 'всего XP', lessons: 'уроков', solvedN: 'целей',
      mastery: 'Разделы', resetAll: 'Начать всё сначала', resetq: 'Удалить весь прогресс?', stay: 'Остаться', leave: 'Выйти', quit: 'Выйти из урока?', quitP: 'Результат этого урока не сохранится.',
      cidOn: 'Ваш прогресс сохраняется в c-ID и доступен на всех устройствах.', cidOff: 'Войдите через c-ID, чтобы прогресс был на всех телефонах и компьютерах.', cidBtn: 'Войти через Telegram', cidNum: 'По номеру c-ID и паролю', cidOpen: 'Моя карта c-ID',
      welcomeH: 'Математика, которую можно потрогать', welcomeP: 'Двигайте булавку по числовой прямой, уравновешивайте весы, закрашивайте дроби, собирайте числа из плиток. Пять минут в день.', yourname: 'Ваше имя (по желанию)', where: 'С чего начнём?', fromStart: 'С самого начала', fromFrac: 'С дробей', fromEq: 'С уравнений', letsgo: 'Поехали',
      keys: 'Клавиатура: цифры, Enter проверяет, Esc выходит', of: 'из' }
  };

  /* ---------------- saved state ---------------- */
  function blank() { return { v: 1, name: '', lang: '', theme: 'auto', sfx: 1, goal: 30, start: 0, xp: 0, days: {}, done: {}, mist: {}, daily: {}, spr: {} }; }
  function load() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} return s && s.v === 1 ? Object.assign(blank(), s) : blank(); }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} document.dispatchEvent(new CustomEvent('cid:changed')); }
  function L() {
    if (/^[uer]$/.test(S.lang)) return S.lang;
    var s = {}; try { s = JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}; } catch (e) {}
    var l = (s.lang || navigator.language || 'uz').slice(0, 2); return l === 'en' ? 'e' : l === 'ru' ? 'r' : 'u';
  }
  function t(k) { var w = W[L()] || W.u; return w[k] != null ? w[k] : W.e[k]; }
  function tf(k, o) { return String(t(k)).replace(/\{(\w+)\}/g, function (m, x) { return o[x] != null ? o[x] : m; }); }
  function tx(o) { return o == null ? '' : typeof o === 'string' ? o : (o[L()] || o.u || o.e || ''); }
  function today() { return new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); }
  function dayOff(n) { return new Date(Date.now() + 5 * 3600e3 - n * 864e5).toISOString().slice(0, 10); }
  function htmlLang() { document.documentElement.lang = { u: 'uz', e: 'en', r: 'ru' }[L()]; }
  function applyTheme() {
    var th = S.theme === 'paper' ? 'light' : S.theme === 'board' ? 'dark' : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', th);
    var m = $('meta[name=theme-color]'); if (m) m.content = th === 'dark' ? '#17211E' : '#FBF9F3';
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  /* ---------------- maths on screen ---------------- */
  function fmt(m) {
    if (Array.isArray(m)) return m.map(fmt).join('');
    var s = esc(tx(m));
    s = s.replace(/\{(−?[\dx]+)\/(\d+)\}/g, '<span class="fr"><span>$1</span><span>$2</span></span>');
    s = s.replace(/\^(\d+)/g, '<sup>$1</sup>');
    s = s.replace(/(^|[\d\s(>])x(?![a-zа-яё])/gi, '$1<var>x</var>');
    s = s.replace(/□/g, '<span class="box"></span>');
    if (L() !== 'e') s = s.replace(/(\d)\.(\d)/g, '$1,$2');
    return s;
  }
  function numStr(x) { var s = H.N(x); return L() !== 'e' ? s.replace('.', ',') : s; }

  /* ---------------- icons ---------------- */
  var IC = {
    path: '<path d="M5 19c3 0 3-5 7-5s4-5 7-5"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="9" r="2"/><circle cx="12" cy="14" r="1.6"/>',
    daily: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    sprint: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>', me: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.4-3.6 4.3-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/>',
    fire: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.1 0-4.6 5-6.6 4.4-11.4 3.4 1.6 5.4 4.6 5.1 7.7 1-.6 1.6-1.7 1.8-2.9 1.3 1.4 1.7 3.4 1.7 5 0 4.4-2.7 7.7-6.5 7.7z"/>',
    star: '<path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6-4.5-4.2 6.1-.8z"/>', crown: '<path d="m3.5 8 4.2 3.6L12 5l4.3 6.6L20.5 8l-1.8 10.5H5.3z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 3.5v5.1h5.1"/>', share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
    bolt: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', del: '<path d="M9 5h11v14H9l-6-7z"/><path d="m12.5 9.5 5 5m0-5-5 5"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z"/>', lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
  };
  function ic(n, c) { return '<svg class="i' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }
  var LOGO = '<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#FF6B2C"/><path d="M16 0v64M32 0v64M48 0v64M0 16h64M0 32h64M0 48h64" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/><path d="M19 32h26" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/><circle cx="32" cy="20.5" r="4.4" fill="#fff"/><circle cx="32" cy="43.5" r="4.4" fill="#1C2340"/></svg>';

  /* ---------------- sound and touch ---------------- */
  var actx = null;
  function sfx(kind) {
    if (navigator.vibrate) try { navigator.vibrate(kind === 'bad' ? [18, 40, 18] : kind === 'tap' ? 4 : 10); } catch (e) {}
    if (!S.sfx) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var seq = { tap: [[660, 0.03]], ok: [[660, 0.07], [990, 0.11]], bad: [[220, 0.12], [196, 0.16]], done: [[523, 0.09], [659, 0.09], [784, 0.09], [1046, 0.22]], pop: [[880, 0.05]], tick: [[1200, 0.02]] }[kind] || [], at = actx.currentTime;
      seq.forEach(function (n) {
        var o = actx.createOscillator(), g = actx.createGain(); o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(kind === 'tick' ? 0.05 : 0.14, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + n[1]);
        o.connect(g); g.connect(actx.destination); o.start(at); o.stop(at + n[1] + 0.02); at += n[1] * 0.8;
      });
    } catch (e) {}
  }

  /* ---------------- progress helpers ---------------- */
  function lkey(ui, n) { return 'u' + (ui + 1) + '.' + n; }
  function dev() { return !!(window.CliveDev && window.CliveDev.on()); }
  document.addEventListener('clive:dev', function () { location.reload(); });
  function isOpen(ui, n) {
    if (dev()) return true;
    if (ui < S.start) return true;
    if (ui === S.start && n === 1) return true;
    if (S.done[lkey(ui, n)]) return true;
    var pu = n === 1 ? ui - 1 : ui, pn = n === 1 ? 4 : n - 1;
    return pu >= 0 && !!S.done[lkey(pu, pn)];
  }
  function current() { for (var u = 0; u < UNITS.length; u++) for (var n = 1; n <= 4; n++) if (!S.done[lkey(u, n)] && isOpen(u, n)) return [u, n]; return null; }
  function streak() { var n = 0; if (!(S.days[today()] > 0)) { if (!(S.days[dayOff(1)] > 0)) return 0; } for (var i = S.days[today()] > 0 ? 0 : 1; i < 999; i++) { if (S.days[dayOff(i)] > 0) n++; else break; } return n; }
  function dstreak() { var n = 0, i = S.daily[today()] && S.daily[today()].ok ? 0 : 1; for (; i < 999; i++) { var d = S.daily[dayOff(i)]; if (d && d.ok) n++; else break; } return n; }
  function addXp(n) { S.xp += n; S.days[today()] = (S.days[today()] || 0) + n; }
  function unitDone(ui) { var c = 0; for (var n = 1; n <= 4; n++) if (S.done[lkey(ui, n)]) c++; return c; }
  function ms2(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  /* ---------------- shell and tabs ---------------- */
  var view = { tab: 'path' }, mode = null;   /* mode: null | 'lesson' | 'sprint' */
  function route() {
    applyTheme(); htmlLang();
    if (mode) return;
    if (!S.welcomed) return welcome();
    var h = (location.hash || '#path').slice(1); view.tab = /^(path|daily|sprint|me)$/.test(h) ? h : 'path';
    shell();
  }
  function shell() {
    var tabs = ['path', 'daily', 'sprint', 'me'], dd = S.daily[today()], dot = !(dd && (dd.ok || dd.gave));
    var nav = function (cls) { return '<nav class="' + cls + '">' + tabs.map(function (k) { return '<a href="#' + k + '"' + (view.tab === k ? ' aria-current="page"' : '') + '>' + ic(k) + '<span>' + esc(t(k)) + '</span>' + (k === 'daily' && dot ? '<i class="dot"></i>' : '') + '</a>'; }).join('') + '</nav>'; };
    app.className = 'app';
    app.innerHTML = '<header class="top"><a class="brand" href="#path">' + LOGO + '<b>Hisob</b></a>' + nav('tabs') +
      '<div class="chips"><span class="chip fire' + (S.days[today()] > 0 ? ' on' : '') + '" title="' + esc(t('streak')) + '">' + ic('fire') + streak() + '</span><span class="chip xp">' + ic('bolt') + S.xp + '</span></div></header>' +
      '<main id="page" class="page ' + view.tab + '"></main>' + nav('bottom');
    var page = $('#page');
    ({ path: pathView, daily: dailyView, sprint: sprintView, me: meView })[view.tab](page);
    page.classList.add('in');
  }
  window.addEventListener('hashchange', function () { if (!mode) route(); });

  /* ---------------- welcome ---------------- */
  function welcome() {
    app.className = 'app solo'; document.documentElement.setAttribute('data-clivo', 'off');
    var langs = [['u', 'O‘zbekcha'], ['e', 'English'], ['r', 'Русский']];
    app.innerHTML = '<section class="welcome">' + LOGO + '<h1>' + esc(t('welcomeH')) + '</h1><p>' + esc(t('welcomeP')) + '</p>' +
      '<div class="demo" aria-hidden="true"><span class="dm a">7 × 8</span><span class="dm b"><span class="fr"><span>3</span><span>4</span></span></span><span class="dm c">2<var>x</var> + 3 = 11</span><span class="dm d">√49</span></div>' +
      '<div class="seg" role="group">' + langs.map(function (l) { return '<button type="button" data-l="' + l[0] + '" class="' + (L() === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; }).join('') + '</div>' +
      '<label class="fld"><span>' + esc(t('yourname')) + '</span><input id="wn" maxlength="24" autocomplete="given-name" value="' + esc(S.name) + '"></label>' +
      '<p class="lab">' + esc(t('where')) + '</p><div class="starts">' + [[0, 'fromStart', '+'], [3, 'fromFrac', '½'], [7, 'fromEq', 'x']].map(function (o) { return '<button type="button" data-st="' + o[0] + '" class="' + (S.start === o[0] ? 'on' : '') + '"><b>' + fmt(o[2]) + '</b><span>' + esc(t(o[1])) + '</span></button>'; }).join('') + '</div>' +
      '<button class="btn pri big" id="wgo">' + esc(t('letsgo')) + '</button></section>';
    $$('[data-l]').forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); S.name = $('#wn').value.trim().slice(0, 24); htmlLang(); welcome(); }; });
    $$('[data-st]').forEach(function (b) { b.onclick = function () { S.start = +b.getAttribute('data-st'); $$('[data-st]').forEach(function (x) { x.classList.toggle('on', x === b); }); sfx('tap'); }; });
    $('#wgo').onclick = function () { S.name = $('#wn').value.trim().slice(0, 24); S.lang = L(); S.welcomed = 1; save(); document.documentElement.removeAttribute('data-clivo'); location.hash = 'path'; route(); };
  }

  /* ---------------- the path ---------------- */
  var XS = [0, 62, 0, -62];
  function pathView(page) {
    var cur = current(), tg = S.days[today()] || 0, pct = Math.min(1, tg / S.goal), R = 22, C = 2 * Math.PI * R;
    var mk = Object.keys(S.mist).filter(function (k) { return H.skills[k]; }), dd = S.daily[today()];
    var h = '<section class="pad">' +
      '<div class="hello card"><div><p class="sm">' + esc(S.name ? t('hi') + ', ' + S.name : t('hiAnon')) + '</p><h2>' + esc(cur ? tx(UNITS[cur[0]].t) : t('unitDone')) + '</h2>' +
      '<p class="sm">' + esc(t('goal')) + ': ' + tg + ' / ' + S.goal + ' XP</p></div>' +
      '<svg class="ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="' + R + '" class="rt"/><circle cx="28" cy="28" r="' + R + '" class="rv" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - pct)) + '"/></svg>' +
      (cur ? '<button class="btn pri" id="go">' + ic('play') + esc(t('start')) + '</button>' : '') + '</div>' +
      '<div class="quick">' +
      (!(dd && (dd.ok || dd.gave)) ? '<a class="card qk daily" href="#daily">' + ic('daily') + '<span><b>' + esc(t('dailyGo')) + '</b><small>#' + H.daily(today()).no + ' · ' + esc(t('target')) + ' ' + H.daily(today()).target + '</small></span></a>' : '') +
      (mk.length ? '<button class="card qk prac" id="prac">' + ic('reset') + '<span><b>' + esc(t('practice')) + '</b><small>' + esc(t('practiceP')) + '</small></span><em>' + mk.length + '</em></button>' : '') +
      '</div>';
    UNITS.forEach(function (u, ui) {
      var dn = unitDone(ui);
      h += '<section class="unit" style="--u:' + u.c + '" id="unit' + ui + '"><header><span class="sym">' + fmt(u.sym) + '</span><div><small>' + esc(t('unit')) + ' ' + (ui + 1) + ' · ' + dn + '/4</small><h3>' + esc(tx(u.t)) + '</h3><p>' + esc(tx(u.s)) + '</p></div></header>' +
        '<div class="nodes"><svg class="trail" viewBox="0 0 320 384" aria-hidden="true"><path d="M160 48 C 222 72, 222 120, 222 144 S 160 216, 160 240 S 98 312, 98 336" /></svg>';
      for (var n = 1; n <= 4; n++) {
        var k = lkey(ui, n), d = S.done[k], open = isOpen(ui, n), here = cur && cur[0] === ui && cur[1] === n;
        h += '<button class="node' + (d ? ' done' : '') + (open ? '' : ' locked') + (here ? ' here' : '') + (n === 4 ? ' cp' : '') + (d && d.best >= 100 ? ' gold' : '') + '" style="--x:' + XS[n - 1] + 'px" data-u="' + ui + '" data-n="' + n + '" aria-label="' + esc(t('lesson') + ' ' + n + (n === 4 ? ' · ' + t('checkpoint') : '')) + '">' +
          '<span class="disc">' + (d ? ic(n === 4 ? 'crown' : 'check') : open ? (n === 4 ? ic('flag') : '<b>' + n + '</b>') : ic('lock')) + '</span>' +
          (here ? '<span class="tag">' + esc(t('start')) + '</span>' : d ? '<span class="pct">' + d.best + '%</span>' : '') + '</button>';
      }
      h += '</div></section>';
    });
    page.innerHTML = h + '</section>';
    var go = $('#go'); if (go) go.onclick = function () { startLesson(cur[0], cur[1]); };
    var pr = $('#prac'); if (pr) pr.onclick = function () { startLesson(-1, 0); };
    $$('.node', page).forEach(function (b) { b.onclick = function () { if (b.classList.contains('locked')) { sfx('bad'); return toast(t('locked')); } startLesson(+b.getAttribute('data-u'), +b.getAttribute('data-n')); }; });
    if (cur && !view.scrolled) { view.scrolled = 1; var el = $('#unit' + cur[0]); if (el && cur[0] > 0) setTimeout(function () { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }, 30); }
  }

  /* ---------------- a lesson ---------------- */
  var lesson = null, cur = null, keys = null, combo = 0;
  function startLesson(ui, n) {
    var tasks = ui < 0 ? H.practice(S.mist, 10) : H.lesson(ui, n);
    if (!tasks.length) return;
    var ks = ''; tasks.forEach(function (x) { ks += x.keys || ''; if (x.u === 6 || (typeof x.a === 'number' && x.a < 0)) ks += '-'; if (typeof x.a === 'number' && x.a !== Math.round(x.a)) ks += '.'; if (typeof x.a === 'object') ks += '/'; });
    if (ui === 6 || ui === 9) ks += '-'; if (ui === 4) ks += '/'; if (ui === 5) ks += '.';
    lesson = { ui: ui, n: n, key: ui < 0 ? 'prac' : lkey(ui, n), queue: tasks.map(function (x) { return x; }), total: tasks.length, base: tasks.length, done: 0, first: 0, t0: Date.now(), ks: ks };
    combo = 0; mode = 'lesson'; document.documentElement.setAttribute('data-clivo', 'off');
    app.className = 'app lesson';
    app.innerHTML = '<header class="ltop"><button class="ib" id="lq" aria-label="' + esc(t('leave')) + '">' + ic('x') + '</button><div class="bar"><i id="lb"></i></div><span class="cmb" id="cmb"></span></header>' +
      '<main class="stage" id="stage"></main><footer class="foot" id="foot"></footer>';
    $('#lq').onclick = quit;
    step();
  }
  async function quit() {
    if (lesson && lesson.done > 0 && !(await confirmBox(t('quit'), t('quitP'), t('leave'), t('stay')))) return;
    lesson = null; mode = null; document.documentElement.removeAttribute('data-clivo'); route();
  }
  function progress() { var b = $('#lb'); if (b) b.style.width = (lesson.done / lesson.total * 100) + '%'; }
  function step() {
    progress();
    if (!lesson.queue.length) return finish();
    cur = lesson.queue.shift(); keys = null;
    var st = $('#stage'), f = $('#foot'); f.className = 'foot'; f.innerHTML = '';
    st.className = 'stage'; void st.offsetWidth; st.classList.add('in');
    var p = cur.p === 'divby' ? tf('divby', { m: cur.pv }) : t(cur.p);
    st.innerHTML = '<p class="kind">' + esc(p) + '</p>';
    ({ num: numEx, line: lineEx, scale: scaleEx, make: makeEx, frac: fracEx, pick: pickEx })[cur.k](cur, st, f);
  }
  function foot(html) { var f = $('#foot'); f.innerHTML = html; return f; }

  /* type the answer */
  function numEx(x, st) {
    var v = '';
    st.insertAdjacentHTML('beforeend', '<div class="ex">' + fmt(x.ex) + '</div><div class="ansbox" id="ab" aria-live="polite"><span class="typed"></span><i class="caret"></i></div>');
    var allow = lesson ? lesson.ks : '-';
    foot(pad(allow) + '');
    function show() { var s = v.replace(/-/g, '−'); var m = /^(−?\d+)\/(\d*)$/.exec(s); $('.typed', st).innerHTML = m && m[2] ? fmt('{' + m[1] + '/' + m[2] + '}') : esc(L() !== 'e' ? s.replace('.', ',') : s); $('#ab').classList.toggle('has', !!v); $('#pchk').disabled = !v; }
    function press(k) {
      if (k === 'ok') { if (v) judge(H.check(x, v), { typed: v }); return; }
      if (k === 'del') v = v.slice(0, -1);
      else if (k === '-') { if (allow.indexOf('-') < 0) return; v = v.charAt(0) === '-' ? v.slice(1) : '-' + v; }
      else if (k === '/') { if (allow.indexOf('/') < 0 || v.indexOf('/') >= 0 || !/\d$/.test(v)) return; v += '/'; }
      else if (k === '.') { if (allow.indexOf('.') < 0 || /[./]/.test(v.split('/').pop()) || v.indexOf('/') >= 0) return; v += (/\d$/.test(v) ? '' : '0') + '.'; }
      else if (/^\d$/.test(k)) { if (v.replace(/\D/g, '').length >= 7) return; v += k; }
      sfx('tap'); show();
    }
    padWire(press); show();
    keys = function (k) { if (/^\d$/.test(k)) press(k); else if (k === 'Backspace') press('del'); else if (k === 'Enter') press('ok'); else if (k === '-' || k === '/') press(k); else if (k === '.' || k === ',') press('.'); };
  }
  function pad(allow) {
    var K = [['7', '8', '9', 'del'], ['4', '5', '6', '-'], ['1', '2', '3', '/'], ['.', '0', 'ok']];
    return '<div class="npad" role="group">' + K.map(function (r) { return r.map(function (k) {
      if (k === 'ok') return '<button type="button" class="pk ok" id="pchk" data-k="ok">' + esc(t('check')) + '</button>';
      if (k === 'del') return '<button type="button" class="pk fn" data-k="del" aria-label="Backspace">' + ic('del') + '</button>';
      var off = (k === '-' || k === '/' || k === '.') && allow.indexOf(k) < 0;
      return '<button type="button" class="pk' + (/\d/.test(k) ? '' : ' fn') + '" data-k="' + k + '"' + (off ? ' disabled' : '') + '>' + (k === '-' ? '±' : k === '.' ? (L() === 'e' ? '.' : ',') : k) + '</button>';
    }).join(''); }).join('') + '</div>';
  }
  function padWire(press) { $$('.pk').forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.classList.add('dn'); press(b.getAttribute('data-k')); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('dn'); }); }); b.addEventListener('click', function (e) { if (e.detail === 0) press(b.getAttribute('data-k')); }); }); }

  /* place it on a number line */
  function lineEx(x, st) {
    var Ln = x.line, span = Ln.hi - Ln.lo, val = Ln.lo + span * (Ln.lo < 0 ? 0.08 : 0.04), moved = false;
    var lab = function (v) { return Ln.pct ? Math.round(v * 100) + '%' : numStr(Math.round(v * 100) / 100); };
    var ticks = '', nT = Math.round(span / Ln.step);
    for (var i = 0; i <= nT; i++) { var v = Ln.lo + i * Ln.step, major = Math.abs(v / Ln.lab - Math.round(v / Ln.lab)) < 1e-9 || i === 0 || i === nT; ticks += '<i class="tk' + (major ? ' mj' : '') + '" style="left:' + (i / nT * 100) + '%">' + (major ? '<b>' + esc(lab(v)) + '</b>' : '') + '</i>'; }
    st.insertAdjacentHTML('beforeend', '<div class="ex">' + fmt(x.ex) + '</div><div class="nl" id="nl" tabindex="0" role="slider" aria-valuemin="' + Ln.lo + '" aria-valuemax="' + Ln.hi + '"><div class="rail">' + ticks + '<span class="pin" id="pin"><em></em></span><span class="truth" id="tru" hidden><em></em></span></div></div><p class="hint">' + esc(t('lineHint')) + '</p>');
    foot('<button class="btn pri big" id="chk" disabled>' + esc(t('check')) + '</button>');
    var nl = $('#nl'), rail = $('.rail', nl), pin = $('#pin'), drag = false;
    function put() { pin.style.left = ((val - Ln.lo) / span * 100) + '%'; nl.setAttribute('aria-valuenow', val.toFixed(2)); $('#chk').disabled = !moved; }
    function at(e) { var r = rail.getBoundingClientRect(); val = Ln.lo + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * span; moved = true; put(); }
    nl.addEventListener('pointerdown', function (e) { if (cur !== x || nl.classList.contains('shown')) return; drag = true; nl.setPointerCapture(e.pointerId); at(e); pin.classList.add('grab'); sfx('tick'); });
    nl.addEventListener('pointermove', function (e) { if (drag) at(e); });
    nl.addEventListener('pointerup', function () { drag = false; pin.classList.remove('grab'); });
    nl.addEventListener('pointercancel', function () { drag = false; pin.classList.remove('grab'); });
    put();
    function go() {
      var ok = Math.abs(val - Ln.v) <= Ln.tol + 1e-9, tr = $('#tru');
      nl.classList.add('shown'); tr.hidden = false; tr.style.left = ((Ln.v - Ln.lo) / span * 100) + '%'; $('em', tr).textContent = Ln.pct ? Math.round(Ln.v * 100) + '%' : numStr(Math.round(Ln.v * 100) / 100);
      pin.classList.add(ok ? 'ok' : 'no');
      judge(ok, {});
    }
    $('#chk').onclick = go;
    keys = function (k) { if (k === 'Enter') { if (moved) go(); } else if (k === 'ArrowRight' || k === 'ArrowLeft') { val = Math.max(Ln.lo, Math.min(Ln.hi, val + (k === 'ArrowRight' ? 1 : -1) * span / 100)); moved = true; put(); } };
  }

  /* balance the scales */
  function scaleOps(s) {
    var o = [];
    if (s.lc > 0 && s.rc > 0) { o.push(['c', 1]); var m = Math.min(s.lc, s.rc); if (m > 1) o.push(['c', m]); }
    if (s.lx > 0 && s.rx > 0) o.push(['x', 1]);
    var g = H.gcd(H.gcd(s.lx, s.lc), H.gcd(s.rx, s.rc));
    for (var k = 2; k <= g; k++) if (g % k === 0) o.push(['d', k]);
    return o;
  }
  function scaleApply(s, op) {
    var n = Object.assign({}, s);
    if (op[0] === 'c') { n.lc -= op[1]; n.rc -= op[1]; } else if (op[0] === 'x') { n.lx -= op[1]; n.rx -= op[1]; } else { n.lx /= op[1]; n.lc /= op[1]; n.rx /= op[1]; n.rc /= op[1]; }
    return n;
  }
  function scaleDone(s) { return (s.lx === 1 && s.lc === 0 && s.rx === 0) || (s.rx === 1 && s.rc === 0 && s.lx === 0); }
  function scaleBest(s0) {
    var q = [[s0, 0]], seen = {}; while (q.length) { var e = q.shift(), s = e[0], k = [s.lx, s.lc, s.rx, s.rc].join(); if (seen[k]) continue; seen[k] = 1; if (scaleDone(s)) return e[1]; scaleOps(s).forEach(function (o) { q.push([scaleApply(s, o), e[1] + 1]); }); }
    return 9;
  }
  function scaleEx(x, st) {
    var s0 = { lx: x.scale.a, lc: x.scale.b, rx: x.scale.c, rc: x.scale.d }, s = s0, hist = [], moves = 0, best = scaleBest(s0);
    st.insertAdjacentHTML('beforeend', '<div class="scale" id="sc"><div class="beam"><div class="pan l" id="pl"></div><div class="pan r" id="pr"></div></div><div class="post"></div></div><div class="ex eq" id="eqs"></div><p class="hint">' + esc(t('scaleHint')) + '</p>');
    function load(side, X, C) {
      var h = ''; for (var i = 0; i < X; i++) h += '<span class="xb">x</span>';
      var tens = C > 12 ? Math.floor(C / 10) : 0, ones = C - tens * 10;
      for (var j = 0; j < tens; j++) h += '<span class="tb">10</span>';
      for (var k = 0; k < ones; k++) h += '<span class="ub"></span>';
      $(side).innerHTML = '<div class="load">' + h + '</div><i class="plate"></i>';
    }
    function opLabel(o) { return o[0] === 'c' ? '− ' + o[1] : o[0] === 'x' ? '− x' : '÷ ' + o[1]; }
    function draw(anim) {
      load('#pl', s.lx, s.lc); load('#pr', s.rx, s.rc);
      $('#eqs').innerHTML = fmt(H.eqStr(s.lx, s.lc, s.rx, s.rc));
      if (anim) { var sc = $('#sc'); sc.classList.remove('wob'); void sc.offsetWidth; sc.classList.add('wob'); }
      if (scaleDone(s)) {
        $('#sc').classList.add('win'); sfx('ok');
        foot('');
        setTimeout(function () { judge(true, { scaleFirst: moves <= best + 1, note: moves + ' ' + t('moves') + ' · ' + t('best') + ' ' + best }); }, 650);
        return;
      }
      var ops = scaleOps(s);
      foot('<p class="hint sm">' + esc(t('both')) + '</p><div class="ops">' + ops.map(function (o, i) { return '<button type="button" class="opb" data-i="' + i + '">' + fmt(opLabel(o)) + '</button>'; }).join('') + '</div>' +
        '<div class="row"><button class="btn ghost" id="sund"' + (hist.length ? '' : ' disabled') + '>' + ic('undo') + esc(t('undo')) + '</button><button class="btn ghost" id="sgu">' + esc(t('giveup')) + '</button></div>');
      $$('.opb').forEach(function (b) { b.onclick = function () { var o = ops[+b.getAttribute('data-i')]; hist.push(s); s = scaleApply(s, o); moves++; sfx('pop'); draw(true); }; });
      $('#sund').onclick = function () { if (!hist.length) return; s = hist.pop(); sfx('tap'); draw(); };
      $('#sgu').onclick = function () { judge(false, {}); };
      keys = function (k) { if (/^[1-9]$/.test(k) && ops[+k - 1]) $$('.opb')[+k - 1].click(); };
    }
    draw();
  }

  /* reach the target from tiles (lessons and the daily puzzle) */
  function makeBoard(host, cfg, onWin, onGive) {
    var tiles = cfg.nums.map(function (v, i) { return { id: i, v: v }; }), hist = [], log = [], selA = null, op = null, nid = 100, moves = 0;
    host.innerHTML = '<div class="tgt"><small>' + esc(t('target')) + '</small><b>' + cfg.target + '</b></div><div class="tiles" id="tl"></div><ol class="log" id="lg"></ol>' +
      '<div class="ops four">' + cfg.ops.map(function (o) { return '<button type="button" class="opb mo" data-o="' + o + '">' + o + '</button>'; }).join('') + '</div>' +
      '<div class="row"><button class="btn ghost" id="mu">' + ic('undo') + esc(t('undo')) + '</button><button class="btn ghost" id="mr">' + ic('reset') + esc(t('reset')) + '</button>' + (onGive ? '<button class="btn ghost" id="mg">' + esc(t('giveup')) + '</button>' : '') + '</div>';
    function draw(pop) {
      $('#tl', host).innerHTML = tiles.map(function (x) { return '<button type="button" class="tile' + (selA === x.id ? ' sel' : '') + (x.v === cfg.target ? ' hit' : '') + (pop === x.id ? ' pop' : '') + '" data-id="' + x.id + '">' + x.v + '</button>'; }).join('');
      $('#lg', host).innerHTML = log.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');
      $$('.mo', host).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-o') === op); b.disabled = selA == null; });
      $('#mu', host).disabled = !hist.length; $('#mr', host).disabled = !hist.length;
      $$('.tile', host).forEach(function (b) { b.onclick = function () { tap(+b.getAttribute('data-id'), b); }; });
    }
    function tap(id, el) {
      if (host.classList.contains('over')) return;
      if (selA == null || op == null) { selA = selA === id ? null : id; sfx('tap'); return draw(); }
      if (id === selA) { selA = null; op = null; return draw(); }
      var A = tiles.filter(function (x) { return x.id === selA; })[0], B = tiles.filter(function (x) { return x.id === id; })[0], r = H.OPS[op](A.v, B.v);
      if (r !== Math.round(r)) { shake(el); return toast(t('notInt')); }
      if (r <= 0) { shake(el); return toast(t('notPos')); }
      hist.push({ tiles: tiles.slice(), log: log.slice() });
      var nt = { id: nid++, v: r }, at = tiles.indexOf(B);
      tiles = tiles.filter(function (x) { return x !== A && x !== B; }); tiles.splice(Math.min(at, tiles.length), 0, nt);
      log.push(A.v + ' ' + op + ' ' + B.v + ' = ' + r); moves++; selA = r === cfg.target ? null : nt.id; op = null; sfx('pop'); draw(nt.id);
      if (r === cfg.target) { host.classList.add('over'); setTimeout(function () { onWin(moves, log); }, 450); }
    }
    function shake(el) { sfx('bad'); el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); }
    $$('.mo', host).forEach(function (b) { b.onclick = function () { if (selA == null) return toast(t('makeHint')); op = op === b.getAttribute('data-o') ? null : b.getAttribute('data-o'); sfx('tap'); draw(); }; });
    $('#mu', host).onclick = function () { var h = hist.pop(); if (!h) return; tiles = h.tiles; log = h.log; selA = null; op = null; sfx('tap'); draw(); };
    $('#mr', host).onclick = function () { if (!hist.length) return; tiles = hist[0].tiles; log = []; hist = []; selA = null; op = null; sfx('tap'); draw(); };
    if (onGive) $('#mg', host).onclick = onGive;
    draw();
    return { key: function (k) { var o = { '+': '+', '-': '−', '*': '×', 'x': '×', '/': '÷' }[k]; if (o && selA != null) { op = o; draw(); } } };
  }
  function makeEx(x, st) {
    st.insertAdjacentHTML('beforeend', '<div class="mk" id="mk"></div><p class="hint">' + esc(t('makeHint')) + '</p>');
    foot('');
    var b = makeBoard($('#mk'), x.make, function () { judge(true, {}); }, function () { $('#mk').classList.add('over'); judge(false, {}); });
    keys = function (k) { b.key(k); };
  }

  /* shade a fraction */
  function fracEx(x, st) {
    var F = x.frac, on = {}, n = F.n;
    var parts = '';
    if (F.shape === 'pie') {
      parts = '<svg class="pie" viewBox="-52 -52 104 104">';
      for (var i = 0; i < n; i++) {
        var a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
        parts += '<path class="pc" data-i="' + i + '" d="M0 0 L' + (48 * Math.cos(a0)).toFixed(2) + ' ' + (48 * Math.sin(a0)).toFixed(2) + ' A48 48 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + (48 * Math.cos(a1)).toFixed(2) + ' ' + (48 * Math.sin(a1)).toFixed(2) + ' Z"/>';
      }
      parts += '</svg>';
    } else { parts = '<div class="fbar">'; for (var j = 0; j < n; j++) parts += '<button type="button" class="pc" data-i="' + j + '" aria-label="' + (j + 1) + '"></button>'; parts += '</div>'; }
    st.insertAdjacentHTML('beforeend', '<div class="ex">' + fmt(x.ex) + '</div><div class="fwrap">' + parts + '</div><p class="hint" id="fc">' + esc(t('shadeHint')) + '</p>');
    foot('<button class="btn pri big" id="chk" disabled>' + esc(t('check')) + '</button>');
    function count() { return Object.keys(on).filter(function (k) { return on[k]; }).length; }
    $$('.pc', st).forEach(function (p) { p.addEventListener('click', function () { if (st.classList.contains('shown')) return; var i = p.getAttribute('data-i'); on[i] = !on[i]; p.classList.toggle('on', !!on[i]); sfx('tap'); $('#fc').textContent = count() + ' / ' + n + ' ' + t('shaded'); $('#chk').disabled = !count(); }); });
    function go() { st.classList.add('shown'); judge(count() === x.a, {}); }
    $('#chk').onclick = go;
    keys = function (k) { if (k === 'Enter' && count()) go(); };
  }

  /* pick an option */
  function pickEx(x, st) {
    st.insertAdjacentHTML('beforeend', (x.ex ? '<div class="ex">' + fmt(x.ex) + '</div>' : '') + '<div class="opts n' + x.opts.length + '">' + x.opts.map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '"><small>' + (i + 1) + '</small><span>' + fmt(o) + '</span></button>'; }).join('') + '</div>');
    foot('');
    function go(i) { if (st.classList.contains('shown')) return; st.classList.add('shown'); var ok = i === x.a; $$('.opt', st).forEach(function (b, j) { b.classList.add(j === x.a ? 'right' : j === i ? 'wrongp' : 'dim'); }); judge(ok, {}); }
    $$('.opt', st).forEach(function (b) { b.onclick = function () { go(+b.getAttribute('data-i')); }; });
    keys = function (k) { if (/^[1-4]$/.test(k) && +k <= x.opts.length) go(+k - 1); };
  }

  /* right or wrong: the sheet with the answer and the worked solution */
  function howHtml(x) { return '<ol class="how">' + (x.how || []).map(function (s) { return '<li>' + fmt(s) + '</li>'; }).join('') + '</ol>'; }
  function judge(ok, o) {
    var x = cur, first = !x._retry && (o.scaleFirst !== false);
    lesson.tries = (lesson.tries || 0) + 1;
    if (ok) { lesson.done++; if (first) lesson.first++; combo++; sfx('ok'); if (S.mist[x.sk]) { S.mist[x.sk].n--; if (S.mist[x.sk].n <= 0) delete S.mist[x.sk]; } }
    else { combo = 0; sfx('bad'); var again = Object.assign({}, x, { _retry: 1 }); lesson.queue.push(again); lesson.total++; var m = S.mist[x.sk] || { n: 0, d: x.d || 2 }; S.mist[x.sk] = { n: Math.min(5, m.n + 1), d: x.d || m.d }; }
    var cm = $('#cmb'); if (cm) { cm.innerHTML = combo >= 3 ? ic('fire') + combo : ''; cm.classList.toggle('on', combo >= 3); }
    progress();
    var R = t('right'), ansLine = x.k === 'pick' || x.k === 'frac' || x.k === 'line' || x.k === 'make' ? '' : '<p class="va">' + esc(t('ans')) + ': <b>' + fmt(x.k === 'scale' ? 'x = ' + x.a : H.ans(x)) + '</b></p>';
    if (x.k === 'make' && !ok) ansLine = '<p class="va">' + esc(t('solution')) + ':</p>';
    var f = foot('<div class="verdict"><p class="vt">' + ic(ok ? 'check' : 'x') + esc(ok ? R[Math.floor(Math.random() * R.length)] : t('wrong')) + (o.note ? '<small>' + esc(o.note) + '</small>' : '') + '</p>' +
      (ok ? '<details class="hw"><summary>' + esc(t('showHow')) + '</summary>' + howHtml(x) + '</details>' : ansLine + howHtml(x)) + '</div>' +
      '<button class="btn big ' + (ok ? 'go' : 'nope') + '" id="nx">' + esc(t('next')) + '</button>');
    f.classList.add(ok ? 'good' : 'bad', 'up');
    $('#nx').onclick = step; setTimeout(function () { var n = $('#nx'); if (n) n.focus({ preventScroll: true }); }, 50);
    keys = function (k) { if (k === 'Enter') step(); };
  }
  document.addEventListener('keydown', function (e) {
    if (/input|textarea/i.test((e.target && e.target.tagName) || '')) return;
    if (mode === 'sprint' && spr && spr.keys) { if (e.key === 'Escape') return endSprint(true); if (/^[\d\-.,/]$|^Backspace$|^Enter$/.test(e.key)) { e.preventDefault(); spr.keys(e.key); } return; }
    if (view.tab === 'daily' && !mode && dkeys) { dkeys(e.key); return; }
    if (!lesson || !keys) return;
    if (e.key === 'Escape') return quit();
    if (/^[\d\-.,/+*x]$|^Backspace$|^Enter$|^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); keys(e.key); }
  });

  function finish() {
    var acc = Math.min(100, Math.round(lesson.first / Math.max(1, lesson.base) * 100)), mins = Math.max(1, Math.round((Date.now() - lesson.t0) / 60000)),
      xp = 10 + lesson.first + (acc === 100 ? 5 : 0), before = S.days[today()] || 0, ui = lesson.ui;
    addXp(xp);
    var unitEnd = false;
    if (ui >= 0) { var d = S.done[lesson.key] || { n: 0, best: 0 }; S.done[lesson.key] = { n: d.n + 1, best: Math.max(d.best || 0, acc), t: Date.now() }; unitEnd = lesson.n === 4 && d.n === 0; }
    save(); sfx('done');
    var met = before < S.goal && S.days[today()] >= S.goal;
    mode = null; document.documentElement.removeAttribute('data-clivo');
    app.className = 'app solo';
    app.innerHTML = '<section class="fin">' + confetti() + '<div class="medal' + (acc === 100 ? ' gold' : '') + '">' + ic(unitEnd ? 'crown' : 'star') + '</div>' +
      '<h1>' + esc(unitEnd ? t('unitDone') : acc === 100 ? t('perfect') : t('done')) + '</h1>' + (unitEnd ? '<p class="sub">' + esc(tx(UNITS[ui].t)) + '</p>' : '') +
      '<div class="fstats"><span class="fx"><small>' + esc(t('xp')) + '</small><b id="fxp">0</b></span><span class="fa"><small>' + esc(t('acc')) + '</small><b>' + acc + '%</b></span><span class="ft"><small>' + esc(t('time')) + '</small><b>' + mins + ' ' + esc(t('min')) + '</b></span></div>' +
      (met ? '<p class="met">' + ic('fire') + esc(t('goalMet')) + ' · ' + streak() + ' ' + esc(t('streak')) + '</p>' : '') +
      '<button class="btn pri big" id="fgo">' + esc(t('cont')) + '</button>' + (unitEnd ? '<button class="btn ghost" id="fsh">' + ic('share') + esc(t('share')) + '</button>' : '') + '</section>';
    var n = 0, el = $('#fxp'), iv = setInterval(function () { n++; el.textContent = '+' + n; if (n >= xp) clearInterval(iv); }, Math.max(20, 600 / xp));
    lesson = null; view.scrolled = 0;
    $('#fgo').onclick = function () { location.hash = 'path'; route(); };
    var sh = $('#fsh'); if (sh) sh.onclick = function () { shareClivo(tf('shareUnit', { u: tx(UNITS[ui].t) })); };
    $('#fgo').focus();
  }
  function confetti() { var h = '<div class="conf" aria-hidden="true">'; for (var i = 0; i < 28; i++) h += '<i style="--x:' + (Math.random() * 100).toFixed(1) + '%;--d:' + (Math.random() * 0.6).toFixed(2) + 's;--r:' + Math.floor(Math.random() * 360) + 'deg;--c:' + ['var(--acc)', 'var(--pen)', 'var(--good)', 'var(--gold)'][i % 4] + '">' + ['+', '×', '÷', '=', '%', '½', '√'][i % 7] + '</i>'; return h + '</div>'; }

  /* ---------------- the daily target ---------------- */
  var dkeys = null, dT0 = 0;
  function dailyView(page) {
    var D = H.daily(today()), rec = S.daily[today()];
    var week = ''; for (var i = 6; i >= 0; i--) { var r = S.daily[dayOff(i)], wd = new Date(dayOff(i) + 'T12:00:00').toLocaleDateString({ u: 'uz', e: 'en', r: 'ru' }[L()], { weekday: 'short' }); week += '<span class="dd' + (r && r.ok ? ' ok' : r && r.gave ? ' gave' : '') + (i === 0 ? ' now' : '') + '"><i>' + (r && r.ok ? ic('check') : '') + '</i><small>' + esc(wd.slice(0, 2)) + '</small></span>'; }
    page.innerHTML = '<section class="pad narrow"><div class="dhead"><div><small>#' + D.no + ' · ' + esc(new Date(today() + 'T12:00:00').toLocaleDateString({ u: 'uz', e: 'en', r: 'ru' }[L()], { day: 'numeric', month: 'long' })) + '</small><h2>' + esc(t('dailyH')) + '</h2><p class="sm">' + esc(t('dailyP')) + '</p></div>' +
      '<span class="chip big' + (dstreak() ? ' on' : '') + '">' + ic('fire') + dstreak() + '<small>' + esc(t('dailyStreak')) + '</small></span></div><div class="dweek">' + week + '</div><div class="card mk daily" id="dm"></div></section>';
    var host = $('#dm');
    if (rec && (rec.ok || rec.gave)) {
      host.innerHTML = '<div class="tgt"><small>' + esc(t('target')) + '</small><b>' + D.target + '</b></div>' + (rec.ok ? '<p class="dres">' + ic('check') + esc(t('dailyDone')) + '</p><div class="fstats sm"><span><small>' + esc(t('moves')) + '</small><b>' + rec.mv + '</b></span><span><small>' + esc(t('time')) + '</small><b>' + ms2(rec.ms) + '</b></span></div><ol class="log">' + (rec.log || []).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>' : '<p class="dres gave">' + esc(t('dailyGave')) + '</p><p class="va">' + esc(t('solution')) + ':</p><ol class="log">' + D.sol.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>') +
        '<p class="sm cnt">' + ic('clock') + esc(t('next2')) + ': <b id="cd"></b></p>' + (rec.ok ? '<button class="btn pri" id="dsh">' + ic('share') + esc(t('share')) + '</button>' : '');
      var cd = $('#cd'), tick = function () { if (!document.body.contains(cd)) return; var now = Date.now() + 5 * 3600e3, left = 864e5 - now % 864e5, h = Math.floor(left / 3600e3), m = Math.floor(left % 3600e3 / 60e3), s = Math.floor(left % 60e3 / 1000); cd.textContent = h + ':' + ('0' + m).slice(-2) + ':' + ('0' + s).slice(-2); setTimeout(tick, 1000); }; tick();
      var sh = $('#dsh'); if (sh) sh.onclick = function () { shareClivo(tf('shareDaily', { n: D.no, t: D.target, m: rec.mv, s: ms2(rec.ms) })); };
      dkeys = null; return;
    }
    dT0 = 0;
    var b = makeBoard(host, D, function (mv, log) {
      var ms = Date.now() - (dT0 || Date.now()); S.daily[today()] = { ok: 1, mv: mv, ms: ms, log: log }; addXp(15); save(); sfx('done'); toast('🎯 ' + t('dailyDone') + ' · +15 XP'); setTimeout(function () { if (!mode && view.tab === 'daily') shell(); }, 700);
    }, async function () { if (!(await confirmBox(t('giveup') + '?', '', t('giveup'), t('stay')))) return; S.daily[today()] = { gave: 1 }; save(); shell(); });
    host.addEventListener('pointerdown', function () { if (!dT0) dT0 = Date.now(); }, { once: true });
    dkeys = function (k) { b.key(k); };
  }

  /* ---------------- the sprint ---------------- */
  var spr = null, LV = [['e', 'easy'], ['m', 'mid'], ['h', 'hard']];
  function sprintView(page) {
    var lvl = S.sprLv || 'e';
    page.innerHTML = '<section class="pad narrow"><div class="shero card"><div class="clock" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/></svg><b>60</b></div><h2>' + esc(t('sprintH')) + '</h2><p class="sm">' + esc(t('sprintP')) + '</p>' +
      '<div class="levels">' + LV.map(function (l) { return '<button type="button" data-lv="' + l[0] + '" class="' + (lvl === l[0] ? 'on' : '') + '"><b>' + esc(t(l[1])) + '</b><small>' + ic('star') + (S.spr[l[0]] || 0) + '</small></button>'; }).join('') + '</div>' +
      '<button class="btn pri big" id="sgo">' + ic('bolt') + esc(t('go')) + '</button></div></section>';
    $$('[data-lv]', page).forEach(function (b) { b.onclick = function () { S.sprLv = b.getAttribute('data-lv'); save(); sprintView(page); }; });
    $('#sgo').onclick = function () { runSprint(S.sprLv || 'e'); };
  }
  function runSprint(lv) {
    mode = 'sprint'; document.documentElement.setAttribute('data-clivo', 'off');
    spr = { lv: lv, n: 0, tries: 0, combo: 0, t0: 0, v: '', task: null, end: 0, timer: 0 };
    app.className = 'app lesson sprint';
    app.innerHTML = '<header class="ltop"><button class="ib" id="sq" aria-label="' + esc(t('leave')) + '">' + ic('x') + '</button><div class="bar time"><i id="tb"></i></div><span class="sc" id="sc">0</span></header><main class="stage" id="stage"><div class="count" id="cnt">3</div></main><footer class="foot" id="foot"></footer>';
    $('#sq').onclick = function () { endSprint(true); };
    var c = 3, cnt = $('#cnt'); sfx('tick');
    var iv = setInterval(function () { c--; if (c > 0) { cnt.textContent = c; sfx('tick'); cnt.classList.remove('go'); void cnt.offsetWidth; cnt.classList.add('go'); } else { clearInterval(iv); begin(); } }, 650);
    function begin() {
      if (!spr) return;
      spr.t0 = Date.now(); spr.end = spr.t0 + 60000; next();
      foot(pad(lv === 'e' ? '' : '-').replace('class="pk ok"', 'class="pk ok skip"').replace(esc(t('check')), esc(t('skip'))));
      padWire(press);
      spr.timer = setInterval(function () { var left = spr.end - Date.now(); $('#tb').style.width = Math.max(0, left / 600) + '%'; $('#tb').classList.toggle('low', left < 10000); if (left <= 0) endSprint(false); }, 100);
      spr.keys = function (k) { if (/^\d$/.test(k)) press(k); else if (k === 'Backspace') press('del'); else if (k === 'Enter') press('ok'); else if (k === '-') press('-'); };
    }
    function next() { spr.task = H.sprint(lv); spr.v = ''; var st = $('#stage'); st.innerHTML = '<div class="ex big">' + fmt(spr.task.ex) + '</div><div class="ansbox" id="ab"><span class="typed"></span><i class="caret"></i></div>'; st.classList.remove('in'); void st.offsetWidth; st.classList.add('in'); }
    function show() { $('.typed').textContent = spr.v.replace('-', '−'); }
    function press(k) {
      if (!spr || !spr.task) return;
      if (k === 'ok') { spr.tries++; spr.combo = 0; sfx('bad'); var st = $('#stage'); st.classList.add('skip'); setTimeout(function () { st.classList.remove('skip'); }, 200); return next(); }
      if (k === 'del') spr.v = spr.v.slice(0, -1); else if (k === '-') spr.v = spr.v.charAt(0) === '-' ? spr.v.slice(1) : '-' + spr.v; else if (/^\d$/.test(k) && spr.v.length < 6) spr.v += k; else return;
      show(); sfx('tap');
      if (H.check(spr.task, spr.v)) { spr.n++; spr.tries++; spr.combo++; $('#sc').textContent = spr.n; $('#sc').classList.remove('bump'); void $('#sc').offsetWidth; $('#sc').classList.add('bump'); sfx('ok'); $('#ab').classList.add('ok'); setTimeout(next, 160); }
    }
  }
  function endSprint(quitIt) {
    if (!spr) return; clearInterval(spr.timer);
    var s = spr; spr = null; mode = null; document.documentElement.removeAttribute('data-clivo');
    if (quitIt || !s.t0) return route();
    var best = S.spr[s.lv] || 0, nb = s.n > best; if (nb) S.spr[s.lv] = s.n; var xp = Math.min(30, s.n); if (xp) addXp(xp); save(); sfx('done');
    var lname = t(LV.filter(function (l) { return l[0] === s.lv; })[0][1]);
    app.className = 'app solo';
    app.innerHTML = '<section class="fin">' + (nb ? confetti() : '') + '<div class="medal' + (nb ? ' gold' : '') + '">' + ic('bolt') + '</div><h1>' + s.n + ' ' + esc(t('score')) + '</h1>' + (nb && best ? '<p class="met">' + ic('star') + esc(t('newBest')) + '</p>' : '<p class="sub">' + esc(t('best')) + ': ' + Math.max(best, s.n) + '</p>') +
      '<div class="fstats"><span class="fx"><small>' + esc(t('xp')) + '</small><b>+' + xp + '</b></span><span class="fa"><small>' + esc(t('acc')) + '</small><b>' + Math.round(s.n / Math.max(1, s.tries) * 100) + '%</b></span><span class="ft"><small>' + esc(lname) + '</small><b>60 ' + esc(t('sec')) + '</b></span></div>' +
      '<button class="btn pri big" id="fa">' + ic('bolt') + esc(t('again')) + '</button><div class="row"><button class="btn ghost" id="fsh">' + ic('share') + esc(t('share')) + '</button><button class="btn ghost" id="fb">' + esc(t('close')) + '</button></div></section>';
    $('#fa').onclick = function () { runSprint(s.lv); };
    $('#fb').onclick = function () { location.hash = 'sprint'; route(); };
    $('#fsh').onclick = function () { shareClivo(tf('shareSprint', { l: lname, n: s.n })); };
  }

  /* ---------------- me ---------------- */
  function meView(page) {
    var CS = window.CID_SYNC, signed = CS && CS.auth && CS.auth(), nd = Object.keys(S.done).length, ds = Object.keys(S.daily).filter(function (k) { return S.daily[k].ok; }).length;
    var wk = '', max = Math.max(S.goal, 1); for (var i = 6; i >= 0; i--) { var d = dayOff(i), x = S.days[d] || 0, wd = new Date(d + 'T12:00:00').toLocaleDateString({ u: 'uz', e: 'en', r: 'ru' }[L()], { weekday: 'short' }); wk += '<span class="wd' + (x >= S.goal ? ' met' : '') + (i === 0 ? ' now' : '') + '"><i style="height:' + Math.max(6, Math.min(100, x / max * 100)) + '%"></i><small>' + esc(wd.slice(0, 2)) + '</small></span>'; }
    page.innerHTML = '<section class="pad">' +
      '<div class="stats"><span>' + ic('fire') + '<b>' + streak() + '</b>' + esc(t('streak')) + '</span><span>' + ic('bolt') + '<b>' + S.xp + '</b>' + esc(t('totalxp')) + '</span><span>' + ic('star') + '<b>' + nd + '/40</b>' + esc(t('lessons')) + '</span><span>' + ic('daily') + '<b>' + ds + '</b>' + esc(t('solvedN')) + '</span></div>' +
      '<div class="week card">' + wk + '</div>' +
      '<h3 class="lab">' + esc(t('mastery')) + '</h3><div class="mast">' + UNITS.map(function (u, ui) { var dn = unitDone(ui); return '<a href="#path" class="mu" style="--u:' + u.c + '" data-u="' + ui + '"><span class="sym">' + fmt(u.sym) + '</span><span class="mt"><b>' + esc(tx(u.t)) + '</b><i><em style="width:' + dn * 25 + '%"></em></i></span><small>' + dn + '/4</small></a>'; }).join('') + '</div>' +
      '<div class="card set"><label class="fld"><span>' + esc(t('name')) + '</span><input id="nm" maxlength="24" value="' + esc(S.name) + '"></label>' +
      '<div class="fld"><span>' + esc(t('goal')) + '</span><div class="seg">' + [20, 30, 50, 80].map(function (g) { return '<button type="button" data-goal="' + g + '" class="' + (S.goal === g ? 'on' : '') + '">' + g + ' XP</button>'; }).join('') + '</div></div>' +
      '<div class="fld"><span>' + esc(t('lang')) + '</span><div class="seg">' + [['u', 'O‘zbekcha'], ['e', 'English'], ['r', 'Русский']].map(function (l) { return '<button type="button" data-l="' + l[0] + '" class="' + (L() === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="fld"><span>' + esc(t('theme')) + '</span><div class="seg">' + [['auto', 'auto'], ['paper', 'paper'], ['board', 'board']].map(function (l) { return '<button type="button" data-th="' + l[0] + '" class="' + (S.theme === l[0] ? 'on' : '') + '">' + esc(t(l[1])) + '</button>'; }).join('') + '</div></div>' +
      '<label class="sw"><input type="checkbox" id="ssfx"' + (S.sfx ? ' checked' : '') + '><span>' + esc(t('sound')) + '</span></label></div>' +
      '<div class="cidbox card' + (signed ? ' on' : '') + '"><b>c-ID</b><p>' + esc(signed ? t('cidOn') : t('cidOff')) + '</p>' + (signed ? '<a class="btn" href="../me.html">' + esc(t('cidOpen')) + '</a>' : '<button class="btn pri" type="button" id="cidin">' + esc(t('cidBtn')) + '</button><a class="lnk" href="../me.html">' + esc(t('cidNum')) + '</a>') + '</div>' +
      '<p class="kbd">' + esc(t('keys')) + '</p><button class="btn ghost" type="button" id="rst">' + esc(t('resetAll')) + '</button></section>';
    $('#nm').onchange = function () { S.name = this.value.trim().slice(0, 24); save(); };
    $$('[data-goal]', page).forEach(function (b) { b.onclick = function () { S.goal = +b.getAttribute('data-goal'); save(); shell(); }; });
    $$('[data-l]', page).forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-l'); save(); htmlLang(); shell(); }; });
    $$('[data-th]', page).forEach(function (b) { b.onclick = function () { S.theme = b.getAttribute('data-th'); save(); applyTheme(); shell(); }; });
    $$('.mu', page).forEach(function (a) { a.onclick = function () { view.scrolled = 1; setTimeout(function () { var el = $('#unit' + a.getAttribute('data-u')); if (el) { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); } }, 40); }; });
    $('#ssfx').onchange = function () { S.sfx = this.checked ? 1 : 0; save(); };
    $('#rst').onclick = async function () { if (!(await confirmBox(t('resetq'), '', t('resetAll'), t('stay')))) return; S = Object.assign(blank(), { name: S.name, lang: S.lang, theme: S.theme, welcomed: 1 }); save(); location.hash = 'path'; route(); };
    var ci = $('#cidin'); if (ci) ci.onclick = function () { if (CS) CS.signIn('Hisob'); };
  }

  /* ---------------- small helpers ---------------- */
  function shareClivo(text) {
    if (window.ClivoLink && window.ClivoLink.share) window.ClivoLink.share({ text: text });
    else window.open('../clivo/#to/math', '_blank');
  }
  var tt = 0;
  function toast(s) {
    var el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = s; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 2400);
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
    if (mode === 'lesson' && cur) { var ex = cur.ex ? tx(cur.ex) : cur.k === 'scale' ? H.eqStr(cur.scale.a, cur.scale.b, cur.scale.c, cur.scale.d) : cur.k === 'make' ? t('target') + ' ' + cur.make.target : ''; return 'Hisob · ' + ex.replace(/[{}]/g, '').replace(/\^2/g, '²'); }
    if (view.tab === 'daily') return 'Hisob · ' + t('dailyH') + ' #' + H.daily(today()).no;
    return 'Hisob · ' + t(view.tab);
  };
  document.addEventListener('cid:synced', function () { if (mode) return; S = load(); route(); });
  document.addEventListener('cid:signedin', function () { if (view.tab === 'me' && !mode) route(); });
  document.addEventListener('cid:signedout', function () { if (view.tab === 'me' && !mode) route(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});

  window.HisobApp = { state: function () { return S; }, start: startLesson, fmt: fmt, cur: function () { return cur; } };
  route();
})();
