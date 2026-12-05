/* Clivo 3: the parts other messengers don't have.
   - A status with an end time ("🌷 Focusing until 15:40") that follows your Vaqt focus sessions. While you focus,
     in class or asleep, notifications wait quietly and arrive as one summary; people who write to you are told,
     and their message goes silently.
   - Questions and answers: questions in groups are marked, the asker (or an admin) marks the reply that answered it,
     and the helper collects "helped" thanks on their profile.
   - Living blocks: a shared checklist, an event with RSVPs, a countdown and "Add to Reja", a Hisob maths challenge.
   - Word lens: translate any message in place; look up a word in four languages, hear it, save it to your word bank.
   - Catch-up: "while you were away" at the first unread message, with jumps to mentions, questions, links and files.
   - Slash commands: /calc, /todo, /event, /math, /focus, /status, /en /ru /uz /de (translate before sending) and more.
   Clivo (clivo.js) hands its helpers over with ClivoPower.init(core) and calls the hooks below. */
(function () {
  'use strict';

  /* ---------------- words ---------------- */
  var STR = {
    en: { stSet: 'Set a status', stNone: 'No status', stClear: 'Clear status', stFor: 'For how long', stCustom: 'Your own status', stCustomP: 'e.g. Preparing for the exam', stSave: 'Set status', stUntil: 'until {t}', stVaqt: 'Follow my Vaqt focus sessions', stVaqtD: 'When you start focusing in Vaqt, your status changes by itself', stQuietD: 'Focus, class and sleep make Clivo quiet: notifications wait and arrive together afterwards.',
      st_focus: 'Focusing', st_study: 'Studying', st_class: 'In class', st_break: 'On a break', st_sleep: 'Sleeping', st_away: 'Away', st_custom: 'Busy', stHour: 'h', stMin: 'min', stEndless: 'Until I clear it', stLeft: '{t} left', stTomorrow: 'tomorrow', stPick: 'Pick a time', stPickL: 'Until',
      quietNote: '{n} is {s} {u}. Your message will arrive quietly.', heldH: 'While you were {s}', heldP: '{n} messages waited quietly', heldOpen: 'Open', quietOn: 'Quiet: {n} waiting',
      q: 'Question', qReplies: '{n} replies', qOne: '1 reply', qAnswered: 'Answered by {n}', qAnswer: 'The answer', markAns: 'Mark as the answer', unmarkAns: 'Unmark the answer', marked: 'Marked as the answer. {n} gets a thank-you.',
      questions: 'Questions', qOpen: 'Open', qDone: 'Answered', qNone: 'No questions here yet. Anything that ends with “?” shows up here.', helped1: 'Helped 1 person', helpedN: 'Helped {n} people', lv1: 'Helper', lv2: 'Trusted helper', lv3: 'Pillar of the orbit',
      g_todo: 'Checklist', g_event: 'Event', g_math: 'Hisob challenge', g_todo_d: 'A shared list everyone can tick', g_event_d: 'A time and place, with who is coming', g_math_d: 'A maths task everyone solves, fastest first',
      todoNew: 'New checklist', todoT: 'What is the list for?', todoItems: 'Items, one per line', todoAdd: 'Add an item', todoDone: 'All done! 🎉', todoBy: '{n} did it',
      evNew: 'New event', evT: 'What is happening?', evDate: 'Day', evTime: 'Time', evPlace: 'Where (optional)', evNote: 'Note (optional)', evGo: 'Going', evMaybe: 'Maybe', evNo: 'Can’t', evIn: 'in {t}', evNow: 'happening now', evPast: 'was {t}', evCancel: 'Cancel the event', evCancelled: 'Cancelled', evReja: 'Add to Reja', evIcs: 'Calendar file', rejaAdded: 'Added to Reja', rejaHas: 'Already in Reja', rejaNone: 'Open Reja once first, then add events from Clivo.',
      mathNew: 'Hisob challenge', mathTopic: 'Topic', mathLevel: 'Level', mathAns: 'Your answer', mathCheck: 'Check', mathNo: 'Not quite — try again', mathSolved: 'Solved in {s}', mathFirst: 'First!', mathHow: 'How to solve it', mathNext: 'Another one', mathLoading: 'Getting the task…', mathTries: '{n} tries',
      p_calc: 'Work it out', p_miss: 'Which number goes in the box?', p_pat: 'What comes next?', p_rem: 'What is the remainder?', p_simp: 'Simplify', p_solve: 'Find x', p_pctof: 'Find the percentage',
      translate: 'Translate', trFrom: 'Translated from {l}', trHide: 'hide', trFail: 'Could not translate right now', lookup: 'Look up a word', lookupSel: 'Look up “{w}”', lookupPick: 'Tap a word', wordSave: 'Save to my words', wordSaved: 'Saved to your word bank on the Clive site', wordHas: 'Already in your words', listen: 'Listen',
      L_en: 'English', L_uz: 'Uzbek', L_ru: 'Russian', L_de: 'German',
      cupH: 'While you were away', cupP: '{n} messages from {p} people', cupP1: '{n} messages from 1 person', cupMen: '{n} mentions of you', cupMen1: 'You were mentioned', cupQ: '{n} open questions', cupQ1: '1 open question', cupLink: '{n} links', cupFile: '{n} photos and files', cupBlock: '{n} blocks and games', cupEnd: 'Skip to the latest',
      cmdH: 'Commands', c_calc: 'Work out a sum: /calc 2^10 × 3', c_todo: 'Shared checklist: /todo Trip; tickets; snacks', c_event: 'Event with RSVPs', c_math: 'Hisob maths challenge', c_poll: 'Poll', c_roll: 'Roll a die', c_flip: 'Flip a coin',
      c_focus: 'Focus status: /focus 25', c_status: 'Set your status', c_en: 'Translate into English before sending', c_ru: 'Translate into Russian before sending', c_uz: 'Translate into Uzbek before sending', c_de: 'Translate into German before sending', c_shrug: 'Add ¯\\_(ツ)_/¯', c_help: 'All commands',
      calcBad: 'That sum doesn’t work', trReady: 'Translated — check it and send', flipH: 'heads', flipT: 'tails', flipped: 'flipped a coin: {r}', focusSet: 'Focusing for {n} min. Notifications will wait.', statusSet: 'Status set', create: 'Create', cmdUnknown: 'No such command. Type / to see them all.' },
    uz: { stSet: 'Holat qo‘yish', stNone: 'Holat yo‘q', stClear: 'Holatni olib tashlash', stFor: 'Qancha vaqtga', stCustom: 'O‘z holatingiz', stCustomP: 'masalan: Imtihonga tayyorlanyapman', stSave: 'Holatni qo‘yish', stUntil: '{t} gacha', stVaqt: 'Vaqt’dagi fokusga ergashish', stVaqtD: 'Vaqt’da fokusni boshlasangiz, holatingiz o‘zi o‘zgaradi', stQuietD: 'Fokus, dars va uyqu Clivo’ni jim qiladi: bildirishnomalar kutib turadi va keyin birga keladi.',
      st_focus: 'Fokusda', st_study: 'O‘qiyapti', st_class: 'Darsda', st_break: 'Tanaffusda', st_sleep: 'Uxlayapti', st_away: 'Yo‘q', st_custom: 'Band', stHour: 'soat', stMin: 'daq', stEndless: 'O‘zim olib tashlaguncha', stLeft: '{t} qoldi', stTomorrow: 'ertaga', stPick: 'Vaqtni tanlash', stPickL: 'Gacha',
      quietNote: '{n} {u} {s}. Xabaringiz jimgina yetib boradi.', heldH: '{s} paytingizda', heldP: '{n} ta xabar jimgina kutdi', heldOpen: 'Ochish', quietOn: 'Jim: {n} ta kutmoqda',
      q: 'Savol', qReplies: '{n} ta javob', qOne: '1 ta javob', qAnswered: '{n} javob berdi', qAnswer: 'Javob', markAns: 'Javob deb belgilash', unmarkAns: 'Javob belgisini olish', marked: 'Javob deb belgilandi. {n} rahmat oladi.',
      questions: 'Savollar', qOpen: 'Ochiq', qDone: 'Javob berilgan', qNone: 'Hali savol yo‘q. «?» bilan tugagan har bir xabar shu yerda chiqadi.', helped1: '1 kishiga yordam bergan', helpedN: '{n} kishiga yordam bergan', lv1: 'Yordamchi', lv2: 'Ishonchli yordamchi', lv3: 'Orbita tayanchi',
      g_todo: 'Ro‘yxat', g_event: 'Tadbir', g_math: 'Hisob bellashuvi', g_todo_d: 'Hamma belgilaydigan umumiy ro‘yxat', g_event_d: 'Vaqt, joy va kim kelishi', g_math_d: 'Hamma yechadigan misol, eng tezi birinchi',
      todoNew: 'Yangi ro‘yxat', todoT: 'Ro‘yxat nima uchun?', todoItems: 'Bandlar, har biri yangi qatorda', todoAdd: 'Band qo‘shish', todoDone: 'Hammasi bajarildi! 🎉', todoBy: '{n} bajardi',
      evNew: 'Yangi tadbir', evT: 'Nima bo‘ladi?', evDate: 'Kun', evTime: 'Vaqt', evPlace: 'Qayerda (ixtiyoriy)', evNote: 'Izoh (ixtiyoriy)', evGo: 'Boraman', evMaybe: 'Balki', evNo: 'Bora olmayman', evIn: '{t} dan keyin', evNow: 'hozir bo‘lyapti', evPast: '{t} oldin edi', evCancel: 'Tadbirni bekor qilish', evCancelled: 'Bekor qilindi', evReja: 'Reja’ga qo‘shish', evIcs: 'Kalendar fayli', rejaAdded: 'Reja’ga qo‘shildi', rejaHas: 'Reja’da allaqachon bor', rejaNone: 'Avval Reja’ni bir marta oching, keyin Clivo’dan tadbir qo‘shasiz.',
      mathNew: 'Hisob bellashuvi', mathTopic: 'Mavzu', mathLevel: 'Daraja', mathAns: 'Javobingiz', mathCheck: 'Tekshirish', mathNo: 'Unchalik emas — yana urinib ko‘ring', mathSolved: '{s} da yechildi', mathFirst: 'Birinchi!', mathHow: 'Yechimi', mathNext: 'Yana bitta', mathLoading: 'Misol tayyorlanmoqda…', mathTries: '{n} urinish',
      p_calc: 'Hisoblang', p_miss: 'Katakchaga qaysi son?', p_pat: 'Keyingi son qaysi?', p_rem: 'Qoldiq nechaga teng?', p_simp: 'Qisqartiring', p_solve: 'x ni toping', p_pctof: 'Foizni toping',
      translate: 'Tarjima qilish', trFrom: '{l} tilidan tarjima', trHide: 'yashirish', trFail: 'Hozir tarjima qilib bo‘lmadi', lookup: 'So‘zni ko‘rish', lookupSel: '«{w}» ni ko‘rish', lookupPick: 'So‘zni bosing', wordSave: 'So‘zlarimga saqlash', wordSaved: 'Clive saytidagi so‘zlaringizga saqlandi', wordHas: 'Bu so‘z allaqachon bor', listen: 'Tinglash',
      L_en: 'Ingliz', L_uz: 'O‘zbek', L_ru: 'Rus', L_de: 'Nemis',
      cupH: 'Siz yo‘qligingizda', cupP: '{p} kishidan {n} ta xabar', cupP1: '1 kishidan {n} ta xabar', cupMen: 'Sizni {n} marta eslashdi', cupMen1: 'Sizni eslashdi', cupQ: '{n} ta ochiq savol', cupQ1: '1 ta ochiq savol', cupLink: '{n} ta havola', cupFile: '{n} ta rasm va fayl', cupBlock: '{n} ta blok va o‘yin', cupEnd: 'Eng oxirgisiga o‘tish',
      cmdH: 'Buyruqlar', c_calc: 'Hisoblash: /calc 2^10 × 3', c_todo: 'Umumiy ro‘yxat: /todo Sayohat; chipta; ovqat', c_event: 'Tadbir va kim keladi', c_math: 'Hisob bellashuvi', c_poll: 'So‘rovnoma', c_roll: 'Zar tashlash', c_flip: 'Tanga tashlash',
      c_focus: 'Fokus holati: /focus 25', c_status: 'Holat qo‘yish', c_en: 'Yuborishdan oldin inglizchaga tarjima', c_ru: 'Yuborishdan oldin ruschaga tarjima', c_uz: 'Yuborishdan oldin o‘zbekchaga tarjima', c_de: 'Yuborishdan oldin nemischaga tarjima', c_shrug: '¯\\_(ツ)_/¯ qo‘shish', c_help: 'Barcha buyruqlar',
      calcBad: 'Bu misol hisoblanmaydi', trReady: 'Tarjima qilindi — tekshirib yuboring', flipH: 'gerb', flipT: 'raqam', flipped: 'tanga tashladi: {r}', focusSet: '{n} daqiqa fokus. Bildirishnomalar kutib turadi.', statusSet: 'Holat qo‘yildi', create: 'Yaratish', cmdUnknown: 'Bunday buyruq yo‘q. Hammasini ko‘rish uchun / yozing.' },
    ru: { stSet: 'Поставить статус', stNone: 'Без статуса', stClear: 'Убрать статус', stFor: 'На сколько', stCustom: 'Свой статус', stCustomP: 'например: Готовлюсь к экзамену', stSave: 'Поставить', stUntil: 'до {t}', stVaqt: 'Следовать за фокусом в Vaqt', stVaqtD: 'Начнёте фокус в Vaqt — статус сменится сам', stQuietD: 'Фокус, урок и сон делают Clivo тихим: уведомления ждут и приходят вместе потом.',
      st_focus: 'В фокусе', st_study: 'Учится', st_class: 'На уроке', st_break: 'На перерыве', st_sleep: 'Спит', st_away: 'Нет на месте', st_custom: 'Занят', stHour: 'ч', stMin: 'мин', stEndless: 'Пока не уберу', stLeft: 'осталось {t}', stTomorrow: 'завтра', stPick: 'Выбрать время', stPickL: 'До',
      quietNote: '{n}: {s} {u}. Сообщение придёт тихо.', heldH: 'Пока вы были: {s}', heldP: '{n} сообщений ждали тихо', heldOpen: 'Открыть', quietOn: 'Тихо: ждут {n}',
      q: 'Вопрос', qReplies: '{n} ответов', qOne: '1 ответ', qAnswered: 'Ответил(а) {n}', qAnswer: 'Ответ', markAns: 'Отметить как ответ', unmarkAns: 'Снять отметку ответа', marked: 'Отмечено как ответ. {n} получает спасибо.',
      questions: 'Вопросы', qOpen: 'Открытые', qDone: 'С ответом', qNone: 'Вопросов пока нет. Всё, что заканчивается на «?», появится здесь.', helped1: 'Помог(ла) 1 человеку', helpedN: 'Помог(ла) {n} людям', lv1: 'Помощник', lv2: 'Надёжный помощник', lv3: 'Опора орбиты',
      g_todo: 'Список', g_event: 'Событие', g_math: 'Задача Hisob', g_todo_d: 'Общий список, который отмечают все', g_event_d: 'Время, место и кто придёт', g_math_d: 'Задача для всех, кто быстрее',
      todoNew: 'Новый список', todoT: 'Для чего список?', todoItems: 'Пункты, каждый с новой строки', todoAdd: 'Добавить пункт', todoDone: 'Всё готово! 🎉', todoBy: 'сделал(а) {n}',
      evNew: 'Новое событие', evT: 'Что будет?', evDate: 'День', evTime: 'Время', evPlace: 'Где (по желанию)', evNote: 'Заметка (по желанию)', evGo: 'Приду', evMaybe: 'Может быть', evNo: 'Не смогу', evIn: 'через {t}', evNow: 'идёт сейчас', evPast: 'было {t} назад', evCancel: 'Отменить событие', evCancelled: 'Отменено', evReja: 'Добавить в Reja', evIcs: 'Файл календаря', rejaAdded: 'Добавлено в Reja', rejaHas: 'Уже есть в Reja', rejaNone: 'Сначала откройте Reja один раз, потом добавляйте события из Clivo.',
      mathNew: 'Задача Hisob', mathTopic: 'Тема', mathLevel: 'Уровень', mathAns: 'Ваш ответ', mathCheck: 'Проверить', mathNo: 'Не совсем — попробуйте ещё', mathSolved: 'Решено за {s}', mathFirst: 'Первый!', mathHow: 'Как решать', mathNext: 'Ещё одну', mathLoading: 'Готовлю задачу…', mathTries: 'попыток: {n}',
      p_calc: 'Вычислите', p_miss: 'Какое число в окошке?', p_pat: 'Какое число следующее?', p_rem: 'Чему равен остаток?', p_simp: 'Сократите', p_solve: 'Найдите x', p_pctof: 'Найдите процент',
      translate: 'Перевести', trFrom: 'Перевод с языка: {l}', trHide: 'скрыть', trFail: 'Сейчас не получилось перевести', lookup: 'Посмотреть слово', lookupSel: 'Посмотреть «{w}»', lookupPick: 'Нажмите на слово', wordSave: 'Сохранить в мои слова', wordSaved: 'Сохранено в ваши слова на сайте Clive', wordHas: 'Это слово уже есть', listen: 'Послушать',
      L_en: 'английский', L_uz: 'узбекский', L_ru: 'русский', L_de: 'немецкий',
      cupH: 'Пока вас не было', cupP: '{n} сообщений от {p} человек', cupP1: '{n} сообщений от 1 человека', cupMen: 'Вас упомянули {n} раз', cupMen1: 'Вас упомянули', cupQ: 'Открытых вопросов: {n}', cupQ1: '1 открытый вопрос', cupLink: 'Ссылок: {n}', cupFile: 'Фото и файлов: {n}', cupBlock: 'Блоков и игр: {n}', cupEnd: 'К последним',
      cmdH: 'Команды', c_calc: 'Посчитать: /calc 2^10 × 3', c_todo: 'Общий список: /todo Поездка; билеты; еда', c_event: 'Событие и кто придёт', c_math: 'Задача Hisob', c_poll: 'Опрос', c_roll: 'Бросить кубик', c_flip: 'Подбросить монету',
      c_focus: 'Статус фокуса: /focus 25', c_status: 'Поставить статус', c_en: 'Перевести на английский перед отправкой', c_ru: 'Перевести на русский перед отправкой', c_uz: 'Перевести на узбекский перед отправкой', c_de: 'Перевести на немецкий перед отправкой', c_shrug: 'Добавить ¯\\_(ツ)_/¯', c_help: 'Все команды',
      calcBad: 'Это не посчитать', trReady: 'Переведено — проверьте и отправьте', flipH: 'орёл', flipT: 'решка', flipped: 'подбросил(а) монету: {r}', focusSet: 'Фокус на {n} мин. Уведомления подождут.', statusSet: 'Статус поставлен', create: 'Создать', cmdUnknown: 'Нет такой команды. Наберите /, чтобы увидеть все.' }
  };
  STR.en = Object.assign(STR.en, { g_chess: 'Chess', g_chess_d: 'A real game, played on the Shaxmat board', chNew: 'Chess challenge', chTime: 'Time', chColor: 'Your colour', chW: 'White', chB: 'Black', chR: 'Random', chNoClock: 'No clock', chWait: 'Waiting for an opponent', chJoin: 'Accept and play', chOpen: 'Open the board', chToMove: '{n} to move', chYourMove: 'Your move', chMoves: '{n} moves', chWon: '{n} won', chDraw: 'Draw', chAborted: 'Called off', c_chess: 'Chess challenge: /chess 5+3' });
  STR.uz = Object.assign(STR.uz, { g_chess: 'Shaxmat', g_chess_d: 'Haqiqiy o‘yin, Shaxmat taxtasida', chNew: 'Shaxmat bellashuvi', chTime: 'Vaqt', chColor: 'Rangingiz', chW: 'Oq', chB: 'Qora', chR: 'Tasodifiy', chNoClock: 'Soatsiz', chWait: 'Raqib kutilmoqda', chJoin: 'Qabul qilish va o‘ynash', chOpen: 'Taxtani ochish', chToMove: '{n} yurishi', chYourMove: 'Sizning yurishingiz', chMoves: '{n} yurish', chWon: '{n} yutdi', chDraw: 'Durang', chAborted: 'Bekor qilindi', c_chess: 'Shaxmat bellashuvi: /chess 5+3' });
  STR.ru = Object.assign(STR.ru, { g_chess: 'Шахматы', g_chess_d: 'Настоящая партия на доске Shaxmat', chNew: 'Вызов на партию', chTime: 'Контроль', chColor: 'Ваш цвет', chW: 'Белые', chB: 'Чёрные', chR: 'Случайно', chNoClock: 'Без часов', chWait: 'Ждём соперника', chJoin: 'Принять и играть', chOpen: 'Открыть доску', chToMove: 'Ход: {n}', chYourMove: 'Ваш ход', chMoves: '{n} ходов', chWon: '{n} выиграл(а)', chDraw: 'Ничья', chAborted: 'Отменена', c_chess: 'Вызов на шахматы: /chess 5+3' });
  var TT = window.CLIVO_T = window.CLIVO_T || {};
  Object.keys(STR).forEach(function (l) { TT[l] = Object.assign(TT[l] || {}, STR[l]); });

  var C = null, P = {};
  function t(k) { return C.t(k); }
  function tf(k, o) { return C.tf(k, o); }
  function esc(s) { return C.esc(s); }
  function me() { return C.DB.me || {}; }
  function people(uid) { return C.S.people[uid] || {}; }
  function first(n) { return String(n || '…').split(' ')[0]; }

  /* ======================================================================= status and quiet delivery */
  var QUIET = { focus: 1, class: 1, sleep: 1 };
  var PRE = [['focus', '🌷', [25, 50, 90]], ['study', '📚', [60, 120, 180]], ['class', '🏫', [80, 160]], ['break', '🍵', [15, 30]], ['sleep', '🌙', [480, 600]], ['away', '🚶', [60, 240, 0]]];
  function stOf(p) { var s = p && p.status; if (!s || !(s.k || s.t)) return null; if (s.until && s.until < Date.now()) return null; return s; }
  function stText(s) { return s.t || t('st_' + (s.k || 'custom')); }
  /* an end time people can read at a glance: 24-hour clock (12-hour only if an English speaker turned 24-hour off), the day when it isn't today */
  function clock(ms) { var d = new Date(ms); if (C.lang() === 'en' && !C.PR.get('h24')) return C.time(d.toISOString()); return d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2); }
  function dayWord(ms) { var a = new Date(ms), b = new Date(); if (a.toDateString() === b.toDateString()) return ''; b.setDate(b.getDate() + 1); if (a.toDateString() === b.toDateString()) return t('stTomorrow') + ' '; return a.toLocaleDateString(C.LOC[C.lang()], { weekday: 'short' }) + ' '; }
  function endLabel(ms) { return dayWord(ms) + clock(ms); }
  function span(min) { min = Math.max(1, Math.round(min)); var h = Math.floor(min / 60), m = min % 60; return (h ? h + ' ' + t('stHour') : '') + (h && m ? ' ' : '') + (m || !h ? m + ' ' + t('stMin') : ''); }
  function stUntil(s) { return s.until ? tf('stUntil', { t: endLabel(s.until) }) : ''; }
  function stLeft(s) { return s.until ? tf('stLeft', { t: span((s.until - Date.now()) / 60000) }) : ''; }
  function quiet(s) { return !!(s && QUIET[s.k]); }
  P.statusLine = function (p) { var s = stOf(p); return s ? (s.e || '💬') + ' ' + stText(s) + (s.until ? ' · ' + stUntil(s) + ' (' + stLeft(s) + ')' : '') : ''; };
  P.nameBadge = function (uid, a) { var s = stOf(Object.assign({}, a, people(uid))); return s ? ' <span class="stz" title="' + esc(stText(s) + ' ' + stUntil(s)) + '">' + esc(s.e || '💬') + '</span>' : ''; };
  P.rowBadge = function (c) { if (c.kind !== 'dm' || !c.other) return ''; var s = stOf(Object.assign({}, c.other, people(c.other.id))); return s ? ' <span class="stz">' + esc(s.e || '💬') + '</span>' : ''; };
  async function setStatus(s, quietly) {
    try { await C.DB.updateMe({ status: s }); } catch (e) { return C.toast(C.errText(e)); }
    C.S.people[me().id] = Object.assign(C.S.people[me().id] || {}, { status: s });
    side(); if (!quietly) C.toast(s ? t('statusSet') : t('stNone'));
  }
  P.side = function () { return '<button class="stb" id="b-st" title="' + esc(t('stSet')) + '"></button>'; };
  function side() {
    var b = document.getElementById('b-st'); if (!b) return;
    var s = stOf(me());
    b.className = 'stb' + (s ? ' on' : '') + (quiet(s) ? ' q' : '');
    b.innerHTML = s ? '<span class="se">' + esc(s.e || '💬') + '</span><span class="sx"><b>' + esc(stText(s)) + '</b>' + (s.until ? '<small>' + esc(stUntil(s) + ' · ' + stLeft(s)) + '</small>' : '') + (held.n ? '<small class="hn">' + esc(tf('quietOn', { n: held.n })) + '</small>' : '') + '</span>'
      : '<span class="se">' + C.ic('plus') + '</span><span class="sx"><b>' + esc(t('stSet')) + '</b></span>';
  }
  P.bindSide = function () { side(); var b = document.getElementById('b-st'); if (b) b.onclick = statusSheet; };
  function statusSheet() {
    var cur = stOf(me()), pick = cur && cur.k ? cur.k : null, mins = null;
    var sh = C.sheet('<h3>' + esc(t('stSet')) + '</h3><div class="stg2">' + PRE.map(function (p) { return '<button data-k="' + p[0] + '" class="' + (pick === p[0] ? 'on' : '') + (QUIET[p[0]] ? ' qk' : '') + '"><span>' + p[1] + '</span><b>' + esc(t('st_' + p[0])) + '</b></button>'; }).join('') + '</div>' +
      '<p class="lh" id="stfl" hidden>' + esc(t('stFor')) + '</p><div class="seg" id="stmin" hidden></div>' +
      '<p class="lh">' + esc(t('stCustom')) + '</p><div class="stc"><input id="ste" maxlength="2" value="💬" aria-label="Emoji"><input id="stt" maxlength="60" placeholder="' + esc(t('stCustomP')) + '" value="' + esc(cur && cur.k === 'custom' ? cur.t : '') + '"></div>' +
      '<p class="muted small">' + esc(t('stQuietD')) + '</p>' +
      '<label class="srow"><span><b>' + esc(t('stVaqt')) + '</b><small>' + esc(t('stVaqtD')) + '</small></span><input type="checkbox" id="stv"' + (localStorage.getItem('clivo.vsync') === 'off' ? '' : ' checked') + '></label>' +
      '<div class="row2">' + (cur ? '<button class="btn" id="stx">' + esc(t('stClear')) + '</button>' : '') + '<button class="btn pri" id="sts">' + esc(t('stSave')) + '</button></div>', 'tall');
    var $ = function (s) { return sh.querySelector(s); };
    function minsFor(k) {
      var p = PRE.filter(function (x) { return x[0] === k; })[0]; if (!p) return;
      $('#stfl').hidden = false; var box = $('#stmin'); box.hidden = false; mins = p[2][0];
      var opts = p[2].filter(function (m) { return m; }), dflt = new Date(Date.now() + 60 * 60000); dflt.setMinutes(Math.ceil(dflt.getMinutes() / 15) * 15, 0, 0);
      box.innerHTML = opts.map(function (m, i) { return '<button data-m="' + m + '" class="' + (i ? '' : 'on') + '"><b>' + esc(span(m)) + '</b><small>→ ' + esc(endLabel(Date.now() + m * 60000)) + '</small></button>'; }).join('') +
        '<button data-m="pick"><b>⏰ ' + esc(t('stPick')) + '</b><small id="stpv">' + esc(t('stPickL')) + '…</small></button><button data-m="0"><b>∞</b><small>' + esc(t('stEndless')) + '</small></button>' +
        '<label class="stpick" id="stpk" hidden><span>' + esc(t('stPickL')) + '</span><input type="time" id="stti" value="' + ('0' + dflt.getHours()).slice(-2) + ':' + ('0' + dflt.getMinutes()).slice(-2) + '"><em id="stpe"></em></label>';
      var ti = box.querySelector('#stti'), pk = box.querySelector('#stpk');
      function picked() { var v = ti.value.split(':'), d = new Date(); d.setHours(+v[0] || 0, +v[1] || 0, 0, 0); if (d.getTime() <= Date.now() + 60000) d.setDate(d.getDate() + 1); return d.getTime(); }
      function showPick() { var at = picked(); mins = (at - Date.now()) / 60000; box.querySelector('#stpe').textContent = endLabel(at) + ' · ' + span(mins); box.querySelector('#stpv').textContent = endLabel(at); }
      ti.oninput = showPick;
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) { b.onclick = function () { var v = b.getAttribute('data-m'); pk.hidden = v !== 'pick'; if (v === 'pick') { showPick(); setTimeout(function () { try { ti.showPicker && ti.showPicker(); } catch (e) {} ti.focus(); }, 60); } else mins = +v; Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); }); }; });
    }
    Array.prototype.forEach.call(sh.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { pick = b.getAttribute('data-k'); $('#stt').value = ''; Array.prototype.forEach.call(sh.querySelectorAll('[data-k]'), function (x) { x.classList.toggle('on', x === b); }); minsFor(pick); }; });
    $('#stt').oninput = function () { if (this.value.trim()) { pick = 'custom'; Array.prototype.forEach.call(sh.querySelectorAll('[data-k]'), function (x) { x.classList.remove('on'); }); minsFor('away'); } };
    if (pick && pick !== 'custom') minsFor(pick);
    $('#stv').onchange = function () { localStorage.setItem('clivo.vsync', this.checked ? 'on' : 'off'); if (this.checked) syncVaqt(); };
    var x = $('#stx'); if (x) x.onclick = function () { C.close(sh); setStatus(null); };
    $('#sts').onclick = function () {
      if (!pick) return C.toast(t('stSet'));
      var p = PRE.filter(function (q) { return q[0] === pick; })[0], s = { k: pick, e: p ? p[1] : ($('#ste').value || '💬').slice(0, 2), t: pick === 'custom' ? $('#stt').value.trim().slice(0, 60) : '' };
      if (pick === 'custom' && !s.t) return $('#stt').focus();
      if (mins) s.until = Date.now() + mins * 60000;
      C.close(sh); setStatus(s);
    };
  }
  /* Vaqt is on the same site: a running focus session sets the status, its end clears it */
  function vaqtUntil() {
    try { var v = JSON.parse(localStorage.getItem('clive.vaqt.v1') || 'null'), r = v && v.run; if (!r || r.phase !== 'focus' || r.pausedAt) return 0; var u = r.start + ((r.planned || 1500) + (r.pausedTotal || 0)) * 1000; return u > Date.now() ? u : 0; } catch (e) { return 0; }
  }
  function syncVaqt() {
    if (!C || !C.DB.me || localStorage.getItem('clivo.vsync') === 'off') return;
    var u = vaqtUntil(), cur = me().status;
    if (u) { if (!(cur && cur.auto && Math.abs((cur.until || 0) - u) < 60000)) setStatus({ k: 'focus', e: '🌷', t: '', until: u, auto: 1 }, true); }
    else if (cur && cur.auto && cur.until > Date.now()) setStatus(null, true);
  }
  window.addEventListener('storage', function (e) { if (e.key === 'clive.vaqt.v1') syncVaqt(); });
  /* while I am quiet, notifications wait; when it ends, one summary */
  var held = { n: 0, chats: {}, s: null };
  P.hold = function (c, m) {
    var s = stOf(me()); if (!quiet(s)) return false;
    held.n++; held.s = s; held.chats[c.id] = (held.chats[c.id] || 0) + 1; side();
    return true;
  };
  function heldDigest() {
    var ids = Object.keys(held.chats); if (!ids.length) { held.n = 0; return; }
    var s = held.s, list = ids.map(function (id) { return C.S.byId[id]; }).filter(Boolean);
    var sh = C.sheet('<h3>' + esc(tf('heldH', { s: stText(s).toLowerCase() })) + '</h3><p class="muted">' + esc(tf('heldP', { n: held.n })) + '</p><div class="hld">' +
      list.map(function (c) { return '<button data-c="' + c.id + '">' + C.chatAvatar(c, 40) + '<span><b>' + esc(C.chatTitle(c)) + '</b></span><em>' + held.chats[c.id] + '</em></button>'; }).join('') + '</div>');
    Array.prototype.forEach.call(sh.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { C.close(sh); location.hash = 'c/' + b.getAttribute('data-c'); }; });
    if (C.PR.get('sound')) C.UI.sound('in');
    held = { n: 0, chats: {}, s: null }; side();
  }
  /* the person I write to is focusing: tell me, and send quietly */
  function otherOf(c) { return c && c.kind === 'dm' && c.other ? Object.assign({}, c.other, people(c.other.id)) : null; }
  P.sendData = function (c, data) { var o = otherOf(c); if (o && quiet(stOf(o))) data.silent = true; };
  P.composerHint = function (c) {
    var cmp = document.getElementById('cmp'); if (!cmp) return;
    var old = document.getElementById('qhint'); if (old) old.remove();
    var o = otherOf(c), s = o && stOf(o); if (!quiet(s)) return;
    var d = document.createElement('div'); d.id = 'qhint'; d.className = 'qhint';
    d.innerHTML = '<span>' + esc(s.e || '🌷') + '</span><p>' + esc(tf('quietNote', { n: first(o.name), s: stText(s).toLowerCase(), u: stUntil(s) })) + '</p>';
    cmp.insertBefore(d, cmp.firstChild);
  };

  /* ======================================================================= questions and answers */
  var ANS = {}, BY = {};
  function isQ(m, c) { return !!(m && c && c.kind !== 'dm' && c.kind !== 'saved' && m.kind === 'text' && !m.deleted_at && !/^tmp/.test(m.id || '') && /[?？؟][\s\p{Extended_Pictographic}‍️]*$/u.test(m.body || '') && C.UI.plain(m.body).length >= 6); }
  function ansOf(c, qid) { return (ANS[c.id] || {})[qid]; }
  function loadAnswers(cid) {
    if (!C.DB.answers) return;
    C.DB.answers(cid).then(function (rows) { var o = ANS[cid] = {}; rows.forEach(function (r) { o[r.question] = r; BY[r.answer] = r.question; }); if (C.S.cur === cid) C.renderMsgs(); }).catch(function () {});
  }
  function onAnswer(r, type) {
    if (!r) return;
    if (type === 'DELETE') { Object.keys(ANS).forEach(function (cid) { var x = ANS[cid][r.question]; if (x) { delete BY[x.answer]; delete ANS[cid][r.question]; redrawPair(x); } }); return; }
    var o = ANS[r.chat_id] = ANS[r.chat_id] || {}, prev = o[r.question]; if (prev) delete BY[prev.answer];
    o[r.question] = r; BY[r.answer] = r.question; if (prev) redrawPair(prev); redrawPair(r);
  }
  function redrawPair(r) { if (C.findMsg(r.question)) C.redraw(r.question); if (C.findMsg(r.answer)) C.redraw(r.answer); }
  function repliesTo(id) { return (C.S.msgs[C.S.cur] || []).filter(function (x) { return x.reply_to === id && !x.deleted_at; }).length; }
  async function mark(c, q, a, on) {
    var o = ANS[c.id] = ANS[c.id] || {}, prev = o[q.id];
    if (on) { if (prev) delete BY[prev.answer]; o[q.id] = { question: q.id, answer: a.id, helper: a.user_id, chat_id: c.id }; BY[a.id] = q.id; }
    else { delete o[q.id]; if (prev) delete BY[prev.answer]; }
    if (prev) redrawPair(prev); redrawPair({ question: q.id, answer: a ? a.id : '' });
    try { if (on) { await C.DB.markAnswer(q.id, a.id); C.toast(tf('marked', { n: first((a.author || people(a.user_id)).name) })); } else await C.DB.unmarkAnswer(q.id); }
    catch (e) { C.toast(C.errText(e)); loadAnswers(c.id); }
  }
  function questionsSheet(c) {
    var sh = C.sheet('<h3>' + esc(t('questions')) + '</h3><div class="seg" id="qtab"><button data-v="open" class="on">' + esc(t('qOpen')) + '</button><button data-v="done">' + esc(t('qDone')) + '</button></div><div class="qlist" id="ql"><p class="muted">…</p></div>', 'tall');
    var rows = [], counts = {}, tab = 'open';
    function draw() {
      var list = rows.filter(function (m) { return isQ(m, c) && (tab === 'done') === !!ansOf(c, m.id); });
      sh.querySelector('#ql').innerHTML = list.length ? list.map(function (m) {
        var a = m.author || people(m.user_id), an = ansOf(c, m.id), hp = an ? people(an.helper) : null;
        return '<button data-j="' + m.id + '">' + C.avatar(a, 34) + '<span><b>' + esc(a.name || '…') + ' · ' + esc(C.time(m.created_at)) + '</b><p>' + esc(C.UI.plain(m.body).slice(0, 160)) + '</p><small>' + (an ? '✅ ' + esc(tf('qAnswered', { n: first(hp && hp.name) })) : '💬 ' + esc((counts[m.id] || 0) === 1 ? t('qOne') : tf('qReplies', { n: counts[m.id] || 0 }))) + '</small></span></button>';
      }).join('') : '<p class="muted c">' + esc(t('qNone')) + '</p>';
      Array.prototype.forEach.call(sh.querySelectorAll('[data-j]'), function (b) { b.onclick = function () { C.close(sh); C.jumpTo(b.getAttribute('data-j')); }; });
    }
    Array.prototype.forEach.call(sh.querySelectorAll('#qtab button'), function (b) { b.onclick = function () { tab = b.getAttribute('data-v'); Array.prototype.forEach.call(sh.querySelectorAll('#qtab button'), function (x) { x.classList.toggle('on', x === b); }); draw(); }; });
    Promise.all([C.DB.questions(c.id), C.DB.answers(c.id)]).then(async function (r) {
      rows = r[0]; rows.forEach(function (m) { if (m.author) C.S.people[m.user_id] = Object.assign(C.S.people[m.user_id] || {}, m.author); });
      var o = ANS[c.id] = {}; r[1].forEach(function (x) { o[x.question] = x; BY[x.answer] = x.question; });
      try { (await C.DB.replies(rows.map(function (m) { return m.id; }))).forEach(function (x) { counts[x.reply_to] = (counts[x.reply_to] || 0) + 1; }); } catch (e) {}
      draw();
    }).catch(function (e) { sh.querySelector('#ql').innerHTML = '<p class="muted c">' + esc(C.errText(e)) + '</p>'; });
  }
  P.profileExtra = function (sh, p) {
    var box = document.createElement('div'); box.className = 'helped'; box.hidden = true;
    var prof = sh.querySelector('.prof'), kv = sh.querySelector('.kv'); if (!prof) return; prof.insertBefore(box, kv);
    var s = P.statusLine(p); if (s) { var sl = document.createElement('p'); sl.className = 'pst'; sl.textContent = s; prof.insertBefore(sl, box); }
    if (!C.DB.helped) return;
    C.DB.helped(p.id).then(function (n) {
      if (!n) return; var lv = n >= 50 ? ['🌳', 'lv3'] : n >= 10 ? ['🌿', 'lv2'] : ['🌱', 'lv1'];
      box.hidden = false; box.innerHTML = '<span>' + lv[0] + '</span><b>' + esc(t(lv[1])) + '</b><small>' + esc(n === 1 ? t('helped1') : tf('helpedN', { n: n })) + '</small>';
    }).catch(function () {});
  };

  /* ======================================================================= what a message shows */
  var TR = {};
  P.msgClass = function (m, c) { return (isQ(m, c) ? ' isq' : '') + (BY[m.id] ? ' isans' : '') + (ansOf(c, m.id) ? ' qdone' : ''); };
  P.msgExtra = function (m, c) {
    if (m.deleted_at) return '';
    var h = '';
    var tr = TR[m.id];
    if (tr) h += '<div class="trn">' + (tr.text == null ? '<small>🌐 …</small>' : '<small>🌐 ' + esc(tf('trFrom', { l: t('L_' + tr.from) })) + ' · <button class="lnk" data-tr-off="1">' + esc(t('trHide')) + '</button></small><p>' + esc(tr.text) + '</p>') + '</div>';
    if (isQ(m, c)) {
      var an = ansOf(c, m.id);
      if (an) h += '<button class="qa ok" data-qa="' + esc(an.answer) + '">✅ ' + esc(tf('qAnswered', { n: first(people(an.helper).name || (an.helper === me().id ? me().name : '')) })) + '</button>';
      else { var n = repliesTo(m.id); h += '<span class="qa">❓ ' + esc(t('q')) + (n ? ' · ' + esc(n === 1 ? t('qOne') : tf('qReplies', { n: n })) : '') + '</span>'; }
    }
    if (BY[m.id]) h += '<button class="qa ans" data-qa="' + esc(BY[m.id]) + '">✅ ' + esc(t('qAnswer')) + '</button>';
    return h;
  };
  P.bindMsg = function (el, m) {
    Array.prototype.forEach.call(el.querySelectorAll('[data-qa]'), function (b) { b.onclick = function (e) { e.stopPropagation(); C.jumpTo(b.getAttribute('data-qa')); }; });
    var off = el.querySelector('[data-tr-off]'); if (off) off.onclick = function (e) { e.stopPropagation(); delete TR[m.id]; C.redraw(m.id); };
  };
  P.menuItems = function (m, c, sel) {
    var out = [], mine = m.user_id === me().id, admin = C.isAdmin(c);
    var q = m.reply_to ? C.findMsg(m.reply_to) : null;
    if (q && isQ(q, c) && m.user_id && m.user_id !== q.user_id && (q.user_id === me().id || admin)) {
      var on = ansOf(c, q.id) && ansOf(c, q.id).answer === m.id;
      out.push({ ic: 'check', t: on ? t('unmarkAns') : t('markAns'), act: function () { mark(c, q, m, !on); } });
    }
    if (isQ(m, c) && ansOf(c, m.id) && (mine || admin)) out.push({ ic: 'x', t: t('unmarkAns'), act: function () { mark(c, m, null, false); } });
    if (m.kind === 'text' && m.body && !/^:w/.test(m.body.trim())) {
      out.push({ ic: 'globe', t: t('translate'), act: function () { translateMsg(m); } });
      var w = sel && sel.trim().split(/\s+/).length <= 3 ? sel.trim() : '';
      out.push({ ic: 'book', t: w ? tf('lookupSel', { w: w.slice(0, 24) }) : t('lookup'), act: function () { if (w) wordCard(w); else pickWord(m); } });
    }
    return out;
  };
  P.headerItems = function (c) {
    var out = [];
    if (c.kind !== 'dm' && c.kind !== 'saved') out.push({ ic: 'help', t: t('questions'), act: function () { questionsSheet(c); } });
    out.push({ ic: 'smile', t: t('stSet'), act: statusSheet });
    return out;
  };
  P.attachItems = function (c) {
    if (c.kind === 'saved') return [{ ic: 'checks', t: t('g_todo'), act: todoSheet }];
    return [{ ic: 'checks', t: t('g_todo'), act: todoSheet }, { ic: 'cal', t: t('g_event'), act: function () { eventSheet(''); } }, { ic: 'chart', t: t('g_math'), act: mathSheet }, { ic: 'game', t: t('g_chess'), act: function () { needChess().catch(function () {}); chessSheet(); } }];
  };
  P.openChat = function (c) {
    loadAnswers(c.id);
    if (c.kind === 'dm' && c.other) C.DB.profile(c.other.id).then(function (p) { C.S.people[p.id] = Object.assign(C.S.people[p.id] || {}, p); if (C.S.cur === c.id) { C.header(); P.composerHint(c); } }).catch(function () {});
    P.composerHint(c);
  };

  /* ======================================================================= word lens */
  var LANGS = ['en', 'uz', 'ru', 'de'], SPEAK = { en: 'en-GB', uz: 'uz-UZ', ru: 'ru-RU', de: 'de-DE' };
  function guess(s) {
    s = String(s || '');
    if (/[ўқғҳ]/i.test(s)) return 'uz';
    if (/[а-яё]/i.test(s)) return 'ru';
    if (/[äöüß]/i.test(s) || /\b(der|die|das|und|ich|nicht|ist|ein|eine|mit|auf|sie|wir)\b/i.test(s)) return 'de';
    if (/[‘ʻ’']/.test(s) && /[og][‘ʻ’']/i.test(s) || /\b(va|bu|men|sen|siz|biz|bilan|uchun|qanday|nima|emas|kerak|bor|yo‘q|yoq|salom|rahmat|ham|lekin|juda|yaxshi|qachon|qayer|nega)\b/i.test(s) || /[a-z]{3,}(lar|ning|dagi|ga|dan|ni|mi)\b/i.test(s) && !/\b(the|and|is|are|you|to|of)\b/i.test(s)) return 'uz';
    return 'en';
  }
  function myLang() { var l = C.lang(); return l === 'uz' || l === 'ru' ? l : 'en'; }
  var trCache = null;
  function cacheGet(k) { if (!trCache) { try { trCache = JSON.parse(localStorage.getItem('clivo.tr') || '{}'); } catch (e) { trCache = {}; } } return trCache[k]; }
  function cachePut(k, v) { trCache[k] = v; var ks = Object.keys(trCache); if (ks.length > 400) ks.slice(0, ks.length - 400).forEach(function (x) { delete trCache[x]; }); try { localStorage.setItem('clivo.tr', JSON.stringify(trCache)); } catch (e) {} }
  async function translate(text, from, to) {
    text = String(text || '').trim(); if (!text || from === to) return text;
    var k = from + '|' + to + '|' + text; var hit = cacheGet(k); if (hit) return hit;
    var r = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text.slice(0, 480)) + '&langpair=' + from + '|' + to + '&de=clivesystems94@gmail.com');
    var j = await r.json(); var out = j && j.responseData && j.responseData.translatedText;
    if (!out || (j.responseStatus && +j.responseStatus !== 200)) throw new Error('tr');
    out = String(out).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    cachePut(k, out); return out;
  }
  async function translateMsg(m) {
    var text = C.UI.plain(m.body), from = guess(text), to = myLang(); if (from === to) to = to === 'en' ? 'uz' : 'en';
    TR[m.id] = { from: from, to: to, text: null }; C.redraw(m.id);
    try { TR[m.id].text = await translate(text, from, to); } catch (e) { delete TR[m.id]; C.toast(t('trFail')); }
    C.redraw(m.id);
  }
  function pickWord(m) {
    var words = []; C.UI.plain(m.body).split(/[\s,.!?;:()«»"“”—–\-]+/).forEach(function (w) { w = w.replace(/^[^\p{L}]+|[^\p{L}‘ʻ’']+$/gu, ''); if (w.length > 1 && words.indexOf(w) < 0) words.push(w); });
    var sh = C.sheet('<h3>' + esc(t('lookupPick')) + '</h3><div class="wpick">' + words.slice(0, 40).map(function (w) { return '<button>' + esc(w) + '</button>'; }).join('') + '</div>');
    Array.prototype.forEach.call(sh.querySelectorAll('.wpick button'), function (b) { b.onclick = function () { C.close(sh); wordCard(b.textContent); }; });
  }
  function speak(text, l) { try { var u = new SpeechSynthesisUtterance(text); u.lang = SPEAK[l]; var v = speechSynthesis.getVoices().filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf(l) === 0; })[0]; if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  function wordCard(word) {
    word = String(word).trim().slice(0, 40); var from = guess(word), got = {};
    var sh = C.sheet('<div class="wcard"><p class="wsrc" id="wsrc"></p><h2 id="ww"></h2><div class="wl" id="wl"></div><button class="btn pri block" id="wsv">' + C.ic('save') + esc(t('wordSave')) + '</button></div>');
    var $ = function (s) { return sh.querySelector(s); };
    function draw() {
      $('#ww').innerHTML = esc(word) + ' <button class="ib" data-sp="' + from + '" aria-label="' + esc(t('listen')) + '">' + C.ic('volume') + '</button>';
      $('#wsrc').innerHTML = LANGS.map(function (l) { return '<button data-l="' + l + '" class="' + (l === from ? 'on' : '') + '">' + l.toUpperCase() + '</button>'; }).join('');
      $('#wl').innerHTML = LANGS.filter(function (l) { return l !== from; }).map(function (l) { return '<div class="wr"><small>' + esc(t('L_' + l)) + '</small><b>' + esc(got[l] == null ? '…' : got[l]) + '</b>' + (got[l] ? '<button class="ib" data-sp="' + l + '" aria-label="' + esc(t('listen')) + '">' + C.ic('volume') + '</button>' : '') + '</div>'; }).join('');
      Array.prototype.forEach.call(sh.querySelectorAll('[data-l]'), function (b) { b.onclick = function () { from = b.getAttribute('data-l'); got = {}; draw(); load(); }; });
      Array.prototype.forEach.call(sh.querySelectorAll('[data-sp]'), function (b) { b.onclick = function () { var l = b.getAttribute('data-sp'); speak(l === from ? word : got[l], l); }; });
    }
    function load() { var f0 = from; LANGS.filter(function (l) { return l !== from; }).forEach(function (l) { translate(word, from, l).then(function (x) { if (f0 !== from) return; got[l] = x; draw(); }).catch(function () { if (f0 !== from) return; got[l] = '—'; draw(); }); }); }
    draw(); load();
    $('#wsv').onclick = function () {
      var row = LANGS.map(function (l) { return l === from ? word : (got[l] && got[l] !== '—' ? got[l] : ''); }), list = [];
      try { list = JSON.parse(localStorage.getItem('clive.words') || '[]') || []; } catch (e) {}
      if (list.some(function (x) { return x && x[LANGS.indexOf(from)] && String(x[LANGS.indexOf(from)]).toLowerCase() === word.toLowerCase(); })) { C.toast(t('wordHas')); return; }
      if (!row[0]) row[0] = word;
      list.unshift(row); try { localStorage.setItem('clive.words', JSON.stringify(list.slice(0, 200))); } catch (e) {}
      document.dispatchEvent(new CustomEvent('cid:changed')); C.close(sh); C.toast(t('wordSaved'));
    };
  }

  /* ======================================================================= catch-up */
  P.catchup = function (list, i, c) {
    var after = list.slice(i).filter(function (m) { return m.user_id !== me().id && !m.deleted_at && m.kind !== 'system'; });
    if (after.length < 12) return '';
    var ppl = []; after.forEach(function (m) { if (m.user_id && ppl.indexOf(m.user_id) < 0) ppl.push(m.user_id); });
    var men = after.filter(function (m) { return m.data && m.data.mentions && m.data.mentions.indexOf(me().id) >= 0; }),
      qs = after.filter(function (m) { return isQ(m, c) && !ansOf(c, m.id); }),
      links = after.filter(function (m) { return /https?:\/\//.test(m.body || ''); }),
      files = after.filter(function (m) { return m.kind === 'image' || m.kind === 'file' || m.kind === 'voice'; }),
      blocks = after.filter(function (m) { return m.kind === 'game'; });
    function chip(k, arr, one, many) { return arr.length ? '<button data-cup="' + arr[0].id + '">' + esc(arr.length === 1 && one ? t(one) : tf(many, { n: arr.length })) + '</button>' : ''; }
    return '<div class="cup"><div class="cuph"><b>' + esc(t('cupH')) + '</b><small>' + esc(tf(ppl.length === 1 ? 'cupP1' : 'cupP', { n: after.length, p: ppl.length })) + '</small></div><div class="cupa">' + ppl.slice(0, 6).map(function (u) { return C.avatar(people(u).id ? people(u) : { id: u, name: '?' }, 26); }).join('') + '</div>' +
      '<div class="cupc">' + chip('men', men, 'cupMen1', 'cupMen') + chip('q', qs, 'cupQ1', 'cupQ') + chip('l', links, null, 'cupLink') + chip('f', files, null, 'cupFile') + chip('b', blocks, null, 'cupBlock') + '<button data-cup-end="1">' + esc(t('cupEnd')) + ' ↓</button></div></div>';
  };
  P.afterRender = function () {
    Array.prototype.forEach.call(document.querySelectorAll('#ml [data-cup]'), function (b) { b.onclick = function () { C.jumpTo(b.getAttribute('data-cup')); }; });
    var e = document.querySelector('#ml [data-cup-end]'); if (e) e.onclick = function () { C.scrollEnd(true); };
  };

  /* ======================================================================= living blocks */
  P.blocks = { todo: 1, event: 1, math: 1, chess: 1, call: 1 };
  P.chessSheet = function () { needChess().catch(function () {}); chessSheet(); };
  var REDUCE = {
    todo: function (g) {
      var items = ((g.opts && g.opts.items) || []).slice(0, 40).map(function (x, i) { return { id: 'o' + i, x: String(x).slice(0, 140), by: g.created_by, done: null }; });
      g.moves.forEach(function (mv, k) {
        if (mv.a === 'add' && mv.x && items.length < 60) items.push({ id: 'm' + k, x: String(mv.x).slice(0, 140), by: mv.u, done: null });
        if (mv.a === 'tick') { var it = items.filter(function (i) { return i.id === mv.i; })[0]; if (it) it.done = mv.v ? { u: mv.u, t: mv.t } : null; }
        if (mv.a === 'del') { var j = -1; items.forEach(function (i, n) { if (i.id === mv.i) j = n; }); if (j >= 0 && (items[j].by === mv.u || mv.u === g.created_by)) items.splice(j, 1); }
      });
      return { title: (g.opts && g.opts.t) || '', items: items, done: items.filter(function (i) { return i.done; }).length };
    },
    event: function (g) {
      var r = {}, cancelled = false;
      g.moves.forEach(function (mv) { if (mv.a === 'rsvp' && /^[ymn]$/.test(mv.v)) r[mv.u] = mv.v; if (mv.a === 'cancel' && mv.u === g.created_by) cancelled = true; });
      var by = { y: [], m: [], n: [] }; Object.keys(r).forEach(function (u) { by[r[u]].push(u); });
      return { t: g.opts.t || '', at: +g.opts.at || 0, place: g.opts.place || '', note: g.opts.note || '', r: r, by: by, cancelled: cancelled };
    },
    chess: function (g) { return window.SXO && window.SXB ? window.SXO.reduce(g) : { loading: true }; },
    math: function (g) {
      var H = window.HISOB; if (!H) return { loading: true };
      var sk = H.skills[g.opts.sk]; if (!sk) return { bad: true };
      var task = sk(Math.max(1, Math.min(4, +g.opts.d || 2)), H.rng(g.seed)), t0 = new Date(g.created_at).getTime(), solved = {}, tries = {};
      g.moves.forEach(function (mv) { if (mv.a !== 'ans' || solved[mv.u]) return; tries[mv.u] = (tries[mv.u] || 0) + 1; if (H.check(task, mv.v)) solved[mv.u] = { ms: Math.max(0, (mv.t || t0) - t0), tries: tries[mv.u] }; });
      var board = Object.keys(solved).map(function (u) { return { u: u, ms: solved[u].ms, tries: solved[u].tries }; }).sort(function (a, b) { return a.ms - b.ms; });
      return { task: task, solved: solved, tries: tries, board: board };
    }
  };
  var hisobP = null;
  function needHisob() { if (window.HISOB) return Promise.resolve(); if (!hisobP) hisobP = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = '../hisob/tasks.js?v=1'; s.onload = ok; s.onerror = function () { hisobP = null; no(); }; document.head.appendChild(s); }); return hisobP; }
  var chessP = null;
  function needChess() {
    if (window.SXO && window.SXB) return Promise.resolve();
    if (!chessP) chessP = ['engine.js', 'pieces.js', 'board.js', 'online.js'].reduce(function (pr, f) { return pr.then(function () { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = '../shaxmat/' + f + '?v=' + ({ 'pieces.js': 3, 'board.js': 3, 'engine.js': 2, 'online.js': 2 }[f] || 1); s.onload = ok; s.onerror = function () { chessP = null; no(new Error('chess')); }; document.head.appendChild(s); }); }); }, Promise.resolve());
    return chessP;
  }
  function chessLook() { var s = null; try { s = JSON.parse(localStorage.getItem('shaxmat.v1') || 'null'); } catch (e) {} return { set: (s && s.set) || 'klassik', board: (s && s.board) || 'yongoq' }; }
  var TCS = [null, [3, 2], [5, 3], [10, 0], [15, 10]];
  function chessSheet(pre) {
    var tc = 2, col = 'r';
    var sh = C.sheet('<h3>♟️ ' + esc(t('chNew')) + '</h3><p class="lh">' + esc(t('chTime')) + '</p><div class="seg" id="ctc">' + TCS.map(function (x, i) { return '<button data-i="' + i + '" class="' + (i === tc ? 'on' : '') + '">' + (x ? x[0] + '+' + x[1] : '∞') + '</button>'; }).join('') + '</div>' +
      '<p class="lh">' + esc(t('chColor')) + '</p><div class="seg" id="ccl">' + [['w', '♔', 'chW'], ['r', '🎲', 'chR'], ['b', '♚', 'chB']].map(function (c) { return '<button data-c="' + c[0] + '" class="' + (c[0] === col ? 'on' : '') + '">' + c[1] + ' ' + esc(t(c[2])) + '</button>'; }).join('') + '</div><button class="btn pri block" id="cgo">' + esc(t('create')) + '</button>', 'tall');
    Array.prototype.forEach.call(sh.querySelectorAll('[data-i]'), function (b) { b.onclick = function () { tc = +b.getAttribute('data-i'); Array.prototype.forEach.call(sh.querySelectorAll('[data-i]'), function (x) { x.classList.toggle('on', x === b); }); }; });
    Array.prototype.forEach.call(sh.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { col = b.getAttribute('data-c'); Array.prototype.forEach.call(sh.querySelectorAll('[data-c]'), function (x) { x.classList.toggle('on', x === b); }); }; });
    sh.querySelector('#cgo').onclick = function () { C.close(sh); newBlock('chess', { tc: TCS[tc], c: col, look: chessLook() }); };
  }
  function mfmt(m) {
    var s = esc(typeof m === 'string' ? m : (m && (m[C.lang() === 'uz' ? 'u' : C.lang() === 'ru' ? 'r' : 'e'] || m.e)) || '');
    s = s.replace(/\{(−?[\dx]+)\/(\d+)\}/g, '<span class="frc"><span>$1</span><span>$2</span></span>').replace(/\^(\d+)/g, '<sup>$1</sup>').replace(/(^|[\d\s(>])x(?![a-zа-яё])/gi, '$1<var>x</var>').replace(/□/g, '<span class="bx"></span>');
    return s;
  }
  function stepHtml(s) { return Array.isArray(s) ? s.map(mfmt).join('') : mfmt(s); }
  function secs(ms) { return (ms / 1000).toFixed(ms < 10000 ? 1 : 0) + ' s'; }
  function dur(ms) { var m = Math.round(Math.abs(ms) / 60000); if (m < 60) return m + ' ' + t('stMin'); var h = Math.round(m / 60); if (h < 48) return h + ' ' + t('stHour'); return Math.round(h / 24) + ' d'; }
  P.drawBlock = function (g, el) {
    if (g.type === 'call') { if (window.ClivoCall) window.ClivoCall.draw(g, el); return; }
    var st = REDUCE[g.type](g), myId = me().id, h = '';
    var ICON = { todo: '☑️', event: '📅', math: '➗', chess: '♟️' };
    h = '<div class="gh"><span>' + ICON[g.type] + '</span><b>' + esc(t('g_' + g.type)) + '</b></div>';
    if (g.type === 'todo') {
      var pct = st.items.length ? Math.round(st.done / st.items.length * 100) : 0;
      h += (st.title ? '<p class="gq">' + esc(st.title) + '</p>' : '') + '<div class="tdb"><i style="width:' + pct + '%"></i></div><p class="gp">' + st.done + ' / ' + st.items.length + (st.items.length && st.done === st.items.length ? ' · ' + esc(t('todoDone')) : '') + '</p>' +
        '<ul class="todo">' + st.items.map(function (it) { var who = it.done ? people(it.done.u) : null; return '<li class="' + (it.done ? 'dn' : '') + '"><button class="tck" data-tk="' + it.id + '" aria-label="✓">' + (it.done ? C.ic('check') : '') + '</button><span>' + esc(it.x) + (it.done ? '<small>' + esc(tf('todoBy', { n: it.done.u === myId ? t('you') : first(who && who.name) })) + '</small>' : '') + '</span>' + (it.by === myId || g.created_by === myId ? '<button class="tdl" data-td="' + it.id + '" aria-label="×">' + C.ic('x') + '</button>' : '') + '</li>'; }).join('') + '</ul>' +
        '<form class="tadd" data-tadd="1"><input maxlength="140" placeholder="' + esc(t('todoAdd')) + '"><button class="ib" aria-label="+">' + C.ic('plus') + '</button></form>';
    } else if (g.type === 'event') {
      var d = new Date(st.at), mine = st.r[myId], loc = C.LOC[C.lang()];
      h += '<div class="evb' + (st.cancelled ? ' cx' : '') + '"><div class="evd"><small>' + esc(d.toLocaleDateString(loc, { month: 'short' })) + '</small><b>' + d.getDate() + '</b><small>' + esc(d.toLocaleDateString(loc, { weekday: 'short' })) + '</small></div><div class="evi"><p class="gq">' + esc(st.t) + '</p><p class="evt">' + esc(C.time(d.toISOString())) + (st.place ? ' · ' + esc(st.place) : '') + '</p>' +
        '<p class="evc" data-cd="' + st.at + '">' + esc(st.cancelled ? t('evCancelled') : cd(st.at)) + '</p></div></div>' + (st.note ? '<p class="evn">' + esc(st.note) + '</p>' : '') +
        (st.cancelled ? '' : '<div class="rsvp">' + [['y', '✅', 'evGo'], ['m', '🤔', 'evMaybe'], ['n', '❌', 'evNo']].map(function (o) { return '<button data-rs="' + o[0] + '" class="' + (mine === o[0] ? 'on' : '') + '">' + o[1] + ' ' + esc(t(o[2])) + ' <b>' + st.by[o[0]].length + '</b></button>'; }).join('') + '</div>' +
          (st.by.y.length ? '<div class="evp">' + st.by.y.slice(0, 8).map(function (u) { return C.avatar(people(u).id ? people(u) : { id: u }, 24); }).join('') + '</div>' : '') +
          '<div class="evx"><button class="btn sm" data-reja="1">' + C.ic('cal') + esc(t('evReja')) + '</button><button class="btn sm" data-ics="1">' + C.ic('file') + esc(t('evIcs')) + '</button>' + (g.created_by === myId ? '<button class="lnk" data-cx="1">' + esc(t('evCancel')) + '</button>' : '') + '</div>');
    } else if (g.type === 'chess') {
      if (st.loading) { h += '<p class="muted">' + esc(t('loading')) + '</p>'; el.innerHTML = h; needChess().then(function () { P.drawBlock(C.S.games[g.id] || g, el); }).catch(function () {}); return; }
      var mc = st.colorOf(myId), n = st.moves.length, lastU = n ? st.moves[n - 1] : null, look = st.look && window.SXP && window.SXP.sets[st.look.set] ? { set: st.look.set, board: window.SXP.boards[st.look.board] ? st.look.board : 'yongoq' } : chessLook(), pos = st.pos;
      var chk = pos.inCheck() ? window.SXE.sqName(pos.king[pos.side]) : null;
      var pl = function (c) { var u = st.players[c]; return '<span class="chp ' + c + (st.started && !st.result && st.turn === c ? ' on' : '') + '"><i></i>' + (u ? (u === myId ? esc(t('you')) : esc(first(people(u).name))) : '…') + '</span>'; };
      var stTxt = st.result ? (st.result.result === '*' ? t('chAborted') : st.result.result === '1/2-1/2' ? '🤝 ' + t('chDraw') : '🏆 ' + tf('chWon', { n: st.result.winner === myId ? t('you') : first(people(st.result.winner).name) })) : !st.started ? t('chWait') : st.turn === mc ? t('chYourMove') : tf('chToMove', { n: first(people(st.players[st.turn]).name) });
      h = '<div class="gh"><span>♟️</span><b>' + esc(t('g_chess')) + '</b><em class="chtc">' + (st.tc ? st.tc.base / 60000 + '+' + st.tc.inc / 1000 : '∞') + '</em></div>' +
        '<a class="chb" href="../shaxmat/#g/' + g.id + '" target="_blank" rel="noopener">' + window.SXB.mini(pos.fen(), { orient: mc || 'w', set: look.set, board: look.board, last: lastU ? [lastU.slice(0, 2), lastU.slice(2, 4)] : null, check: chk }) + '</a>' +
        '<div class="chps">' + pl('w') + '<small>' + esc(tf('chMoves', { n: Math.ceil(n / 2) })) + '</small>' + pl('b') + '</div>' +
        '<p class="gs' + (st.started && !st.result && st.turn === mc ? ' yt' : '') + '">' + esc(stTxt) + '</p>' +
        '<div class="chx">' + (!st.started && !st.result && g.created_by !== myId ? '<button class="btn pri sm" data-chj="1">' + esc(t('chJoin')) + '</button>' : '') + '<a class="btn sm' + (st.started && !st.result && mc ? ' pri' : '') + '" href="../shaxmat/#g/' + g.id + '" target="_blank" rel="noopener">' + esc(t('chOpen')) + ' →</a></div>';
    } else if (g.type === 'math') {
      if (st.loading) { h += '<p class="muted">' + esc(t('mathLoading')) + '</p>'; el.innerHTML = h; needHisob().then(function () { P.drawBlock(C.S.games[g.id] || g, el); }).catch(function () {}); return; }
      if (st.bad) { el.innerHTML = h; return; }
      var tk = st.task, my = st.solved[myId], tries = st.tries[myId] || 0, pkey = 'p_' + (tk.p === 'miss' || tk.p === 'pat' || tk.p === 'rem' || tk.p === 'simp' || tk.p === 'solve' || tk.p === 'pctof' ? tk.p : 'calc');
      h += '<p class="mk2">' + esc(t(pkey)) + '</p><div class="mex">' + (tk.k === 'pick' ? '' : mfmt(tk.ex)) + '</div>';
      if (tk.k === 'pick') h += '<div class="gopts">' + tk.opts.map(function (o, i) { return '<button data-mp="' + i + '"' + (my ? ' disabled' : '') + '>' + mfmt(o) + '</button>'; }).join('') + '</div>';
      else if (!my) h += '<form class="mans" data-mans="1"><input inputmode="' + (tk.keys && tk.keys.indexOf('/') >= 0 ? 'text' : 'decimal') + '" autocomplete="off" placeholder="' + esc(t('mathAns')) + '"><button class="btn pri sm">' + esc(t('mathCheck')) + '</button></form>' + (tries ? '<p class="gp">' + esc(tf('mathTries', { n: tries })) + '</p>' : '');
      if (my) h += '<p class="mok">✅ ' + esc(tf('mathSolved', { s: secs(my.ms) })) + (st.board[0] && st.board[0].u === myId ? ' · ' + esc(t('mathFirst')) : '') + '</p>';
      if (st.board.length) h += '<ol class="mlb">' + st.board.slice(0, 5).map(function (b, i) { return '<li>' + ['🥇', '🥈', '🥉', '4.', '5.'][i] + ' <b>' + esc(b.u === myId ? t('you') : first(people(b.u).name)) + '</b> <span>' + secs(b.ms) + '</span></li>'; }).join('') + '</ol>';
      if (my || tries >= 3) h += '<details class="mhow"><summary>' + esc(t('mathHow')) + '</summary><p>= <b>' + mfmt(tk.k === 'pick' ? tk.opts[tk.a] : window.HISOB.ans(tk)) + '</b></p><ol>' + (tk.how || []).map(function (s) { return '<li>' + stepHtml(s) + '</li>'; }).join('') + '</ol></details>';
      h += '<button class="lnk" data-mnext="1">↻ ' + esc(t('mathNext')) + '</button>';
    }
    el.innerHTML = h;
    var mv = function (o) { return C.move(g.id, o); };
    Array.prototype.forEach.call(el.querySelectorAll('[data-tk]'), function (b) { b.onclick = function (e) { e.stopPropagation(); var id = b.getAttribute('data-tk'), it = st.items.filter(function (x) { return x.id === id; })[0]; mv({ a: 'tick', i: id, v: !(it && it.done) }); if (navigator.vibrate) navigator.vibrate(6); }; });
    Array.prototype.forEach.call(el.querySelectorAll('[data-td]'), function (b) { b.onclick = function (e) { e.stopPropagation(); mv({ a: 'del', i: b.getAttribute('data-td') }); }; });
    var ta = el.querySelector('[data-tadd]'); if (ta) ta.onsubmit = function (e) { e.preventDefault(); var i = ta.querySelector('input'), v = i.value.trim(); if (!v) return; i.value = ''; mv({ a: 'add', x: v.slice(0, 140) }); };
    Array.prototype.forEach.call(el.querySelectorAll('[data-rs]'), function (b) { b.onclick = function (e) { e.stopPropagation(); mv({ a: 'rsvp', v: b.getAttribute('data-rs') }); }; });
    var rj = el.querySelector('[data-reja]'); if (rj) rj.onclick = function (e) { e.stopPropagation(); toReja(g, st); };
    var ics = el.querySelector('[data-ics]'); if (ics) ics.onclick = function (e) { e.stopPropagation(); icsFile(g, st); };
    var cx = el.querySelector('[data-cx]'); if (cx) cx.onclick = function (e) { e.stopPropagation(); mv({ a: 'cancel' }); };
    var ma = el.querySelector('[data-mans]'); if (ma) ma.onsubmit = function (e) {
      e.preventDefault(); var i = ma.querySelector('input'), v = i.value.trim(); if (!v) return;
      if (!window.HISOB.check(st.task, v)) { C.toast(t('mathNo')); i.classList.remove('bad'); void i.offsetWidth; i.classList.add('bad'); }
      mv({ a: 'ans', v: v.slice(0, 20) });
    };
    Array.prototype.forEach.call(el.querySelectorAll('[data-mp]'), function (b) { b.onclick = function (e) { e.stopPropagation(); var i = +b.getAttribute('data-mp'); if (i !== st.task.a) C.toast(t('mathNo')); mv({ a: 'ans', v: String(i) }); }; });
    var cj = el.querySelector('[data-chj]'); if (cj) cj.onclick = function (e) { e.stopPropagation(); cj.disabled = true; Promise.resolve(C.move(g.id, { a: 'join' })).then(function () { location.href = '../shaxmat/#g/' + g.id; }); };
    var nx = el.querySelector('[data-mnext]'); if (nx) nx.onclick = function (e) { e.stopPropagation(); newMath(g.opts.u, g.opts.d); };
  };
  function cd(at) { var d = at - Date.now(); if (d > 0) return tf('evIn', { t: dur(d) }); if (d > -2 * 3600e3) return t('evNow'); return tf('evPast', { t: dur(d) }); }
  setInterval(function () { Array.prototype.forEach.call(document.querySelectorAll('[data-cd]'), function (e) { if (!e.closest('.cx')) e.textContent = cd(+e.getAttribute('data-cd')); }); }, 30000);
  function pad2(n) { return ('0' + n).slice(-2); }
  function toReja(g, st) {
    var d = null; try { d = JSON.parse(localStorage.getItem('reja.v1') || 'null'); } catch (e) {}
    if (!d || !d.subjects) { C.toast(t('rejaNone')); return; }
    d.events = d.events || [];
    if (d.events.some(function (e) { return e.clivo === g.id; })) { C.toast(t('rejaHas')); return; }
    var CS = window.CID_SYNC, prev = CS && CS.snap ? CS.snap(d) : null, a = new Date(st.at), b = new Date(st.at + 3600e3);
    d.events.push({ id: 'cv' + g.id.slice(0, 8), title: st.t, date: a.getFullYear() + '-' + pad2(a.getMonth() + 1) + '-' + pad2(a.getDate()), start: pad2(a.getHours()) + ':' + pad2(a.getMinutes()), end: b.getDate() === a.getDate() ? pad2(b.getHours()) + ':' + pad2(b.getMinutes()) : '23:59', repeat: 'none', category: 'Life', color: '#5B7CFF', subject: null, notes: [st.place, st.note].filter(Boolean).join('\n'), remind: [30], clivo: g.id });
    if (CS && prev && CS.stamp) CS.stamp(d, prev);
    try { localStorage.setItem('reja.v1', JSON.stringify(d)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('cid:changed')); C.toast(t('rejaAdded'));
  }
  function icsFile(g, st) {
    function f(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); }
    function e(s) { return String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); }
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Clivo//EN', 'BEGIN:VEVENT', 'UID:' + g.id + '@clivo', 'DTSTAMP:' + f(Date.now()), 'DTSTART:' + f(st.at), 'DTEND:' + f(st.at + 3600e3), 'SUMMARY:' + e(st.t), st.place ? 'LOCATION:' + e(st.place) : '', st.note ? 'DESCRIPTION:' + e(st.note) : '', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = (st.t || 'event').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 40) + '.ics'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  async function newBlock(type, opts) { var c = C.S.byId[C.S.cur]; if (!c) return; try { await C.DB.gameNew(c.id, type, opts); } catch (e) { C.toast(C.errText(e)); } }
  function todoSheet(pre) {
    var sh = C.sheet('<h3>' + esc(t('todoNew')) + '</h3><input id="tdt" maxlength="80" placeholder="' + esc(t('todoT')) + '" value="' + esc(pre || '') + '"><p class="lh">' + esc(t('todoItems')) + '</p><textarea id="tdi" rows="5" class="native"></textarea><button class="btn pri block" id="tdg">' + esc(t('create')) + '</button>', 'tall');
    sh.querySelector('#tdg').onclick = function () { var tt = sh.querySelector('#tdt').value.trim(), it = sh.querySelector('#tdi').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 40); if (!tt && !it.length) return sh.querySelector('#tdt').focus(); C.close(sh); newBlock('todo', { t: tt, items: it }); };
  }
  function eventSheet(pre) {
    var d = new Date(Date.now() + 864e5); d.setHours(18, 0, 0, 0);
    var sh = C.sheet('<h3>' + esc(t('evNew')) + '</h3><input id="evt" maxlength="80" placeholder="' + esc(t('evT')) + '" value="' + esc(pre || '') + '"><div class="evrow"><label><small>' + esc(t('evDate')) + '</small><input type="date" id="evd" value="' + d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '"></label><label><small>' + esc(t('evTime')) + '</small><input type="time" id="evh" value="18:00"></label></div>' +
      '<input id="evp" maxlength="80" placeholder="' + esc(t('evPlace')) + '"><input id="evn" maxlength="200" placeholder="' + esc(t('evNote')) + '"><button class="btn pri block" id="evg">' + esc(t('create')) + '</button>', 'tall');
    var $ = function (s) { return sh.querySelector(s); };
    $('#evg').onclick = function () {
      var tt = $('#evt').value.trim(); if (!tt) return $('#evt').focus();
      var at = new Date($('#evd').value + 'T' + ($('#evh').value || '18:00')).getTime(); if (!at) return $('#evd').focus();
      C.close(sh); newBlock('event', { t: tt.slice(0, 80), at: at, place: $('#evp').value.trim().slice(0, 80), note: $('#evn').value.trim().slice(0, 200) });
    };
  }
  function numSkills(H, u, d) { var out = []; H.units[u].mix.forEach(function (m) { if (m[1] > d || out.indexOf(m[0]) >= 0) return; try { var k = H.skills[m[0]](d, H.rng(7)).k; if (k === 'num' || k === 'pick') out.push(m[0]); } catch (e) {} }); return out; }
  async function newMath(u, d) {
    try { await needHisob(); } catch (e) { return C.toast(C.errText(e)); }
    var H = window.HISOB; u = u == null ? Math.floor(Math.random() * H.units.length) : u; d = d || 2;
    var sks = numSkills(H, u, d); if (!sks.length) sks = numSkills(H, u, 4); if (!sks.length) return;
    newBlock('math', { u: u, d: d, sk: sks[Math.floor(Math.random() * sks.length)] });
  }
  async function mathSheet() {
    try { await needHisob(); } catch (e) { return C.toast(C.errText(e)); }
    var H = window.HISOB, u = 0, d = 2, L = C.lang() === 'uz' ? 'u' : C.lang() === 'ru' ? 'r' : 'e';
    var sh = C.sheet('<h3>➗ ' + esc(t('mathNew')) + '</h3><p class="lh">' + esc(t('mathTopic')) + '</p><div class="mtop">' + H.units.map(function (x, i) { return '<button data-u="' + i + '" class="' + (i ? '' : 'on') + '" style="--u:' + x.c + '"><span>' + esc(x.sym) + '</span>' + esc(x.t[L]) + '</button>'; }).join('') + '</div>' +
      '<p class="lh">' + esc(t('mathLevel')) + '</p><div class="seg" id="mlv">' + [1, 2, 3, 4].map(function (n) { return '<button data-d="' + n + '" class="' + (n === 2 ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div><button class="btn pri block" id="mgo">' + esc(t('create')) + '</button>', 'tall');
    Array.prototype.forEach.call(sh.querySelectorAll('[data-u]'), function (b) { b.onclick = function () { u = +b.getAttribute('data-u'); Array.prototype.forEach.call(sh.querySelectorAll('[data-u]'), function (x) { x.classList.toggle('on', x === b); }); }; });
    Array.prototype.forEach.call(sh.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { d = +b.getAttribute('data-d'); Array.prototype.forEach.call(sh.querySelectorAll('[data-d]'), function (x) { x.classList.toggle('on', x === b); }); }; });
    sh.querySelector('#mgo').onclick = function () { C.close(sh); newMath(u, d); };
  }

  /* ======================================================================= slash commands */
  var CMDS = ['calc', 'todo', 'event', 'math', 'chess', 'poll', 'focus', 'status', 'en', 'ru', 'uz', 'de', 'roll', 'flip', 'shrug', 'help'];
  P.composerInput = function (tx) {
    var v = tx.value, mp = document.getElementById('mnt'), m = /^\/([a-z]*)$/i.exec(v);
    if (!mp) return;
    if (!m) { if (mp.getAttribute('data-cmd')) { mp.hidden = true; mp.removeAttribute('data-cmd'); } return; }
    var q = m[1].toLowerCase(), list = CMDS.filter(function (c) { return c.indexOf(q) === 0; });
    if (!list.length || (list.length === 1 && list[0] === q)) { mp.hidden = true; mp.removeAttribute('data-cmd'); return; }
    mp.hidden = false; mp.setAttribute('data-cmd', '1');
    mp.innerHTML = list.map(function (c, i) { return '<button class="cmdi' + (i ? '' : ' on') + '" data-cm="' + c + '"><b>/' + c + '</b><span>' + esc(t('c_' + c)) + '</span></button>'; }).join('');
    Array.prototype.forEach.call(mp.querySelectorAll('[data-cm]'), function (b) { b.onmousedown = function (e) { e.preventDefault(); }; b.onclick = function () { tx.value = '/' + b.getAttribute('data-cm') + ' '; mp.hidden = true; mp.removeAttribute('data-cmd'); tx.focus(); C.grow(tx); C.sendState(); }; });
  };
  function clear(tx, c) { tx.value = ''; C.grow(tx); C.sendState(); try { localStorage.removeItem('clivo.d.' + c.id); } catch (e) {} var mp = document.getElementById('mnt'); if (mp) mp.hidden = true; }
  P.command = function (c, body, tx) {
    var m = /^\/([a-z]+)(?:\s+([\s\S]*))?$/i.exec(body.trim()); if (!m) return false;
    var cmd = m[1].toLowerCase(), arg = (m[2] || '').trim();
    if (CMDS.indexOf(cmd) < 0) { C.toast(t('cmdUnknown')); return true; }
    var group = c.kind !== 'saved';
    if (cmd === 'calc') { var v = calc(arg); if (v == null || !isFinite(v)) { C.toast(t('calcBad')); return true; } clear(tx, c); C.post(c, 'text', arg.replace(/\*/g, '×').replace(/\//g, '÷') + ' = ' + nfmt(v), { calc: 1 }); return true; }
    if (cmd === 'todo') { clear(tx, c); var parts = arg.split(/\s*[;\n]\s*/).filter(Boolean); if (parts.length > 1) newBlock('todo', { t: parts[0].slice(0, 80), items: parts.slice(1, 41) }); else todoSheet(arg); return true; }
    if (cmd === 'event' && group) { clear(tx, c); eventSheet(arg); return true; }
    if (cmd === 'chess' && c.kind !== 'saved') { clear(tx, c); var mt = /^(\d+)\s*\+\s*(\d+)$/.exec(arg); if (mt) newBlock('chess', { tc: [Math.min(60, +mt[1]), Math.min(60, +mt[2])], c: 'r', look: chessLook() }); else chessSheet(); return true; }
    if (cmd === 'math' && group) { clear(tx, c); if (/^\d+$/.test(arg)) newMath(Math.max(0, Math.min(9, +arg - 1)), 2); else mathSheet(); return true; }
    if (cmd === 'poll' && group) { clear(tx, c); C.pollSheet(); return true; }
    if (cmd === 'roll' && group) { clear(tx, c); C.startGame('dice', {}); return true; }
    if (cmd === 'flip') { clear(tx, c); var r = crypto.getRandomValues(new Uint8Array(1))[0] & 1; C.post(c, 'text', '🪙 ' + tf('flipped', { r: r ? t('flipH') : t('flipT') }), { flip: r }); return true; }
    if (cmd === 'shrug') { clear(tx, c); C.post(c, 'text', (arg ? arg + ' ' : '') + '¯\\_(ツ)_/¯', {}); return true; }
    if (cmd === 'focus') { clear(tx, c); var n = Math.max(5, Math.min(240, parseInt(arg, 10) || 25)); setStatus({ k: 'focus', e: '🌷', t: '', until: Date.now() + n * 60000 }, true); C.toast(tf('focusSet', { n: n })); return true; }
    if (cmd === 'status') { clear(tx, c); if (arg) setStatus({ k: 'custom', e: '💬', t: arg.slice(0, 60), until: Date.now() + 4 * 3600e3 }); else statusSheet(); return true; }
    if (/^(en|ru|uz|de)$/.test(cmd)) {
      if (!arg) return true;
      var from = guess(arg); if (from === cmd) from = myLang() === cmd ? 'en' : myLang();
      translate(arg, from, cmd).then(function (x) { tx.value = x; C.grow(tx); C.sendState(); tx.focus(); C.toast(t('trReady')); }).catch(function () { C.toast(t('trFail')); });
      return true;
    }
    if (cmd === 'help') { clear(tx, c); helpSheet(); return true; }
    return false;
  };
  function helpSheet() { var sh = C.sheet('<h3>' + esc(t('cmdH')) + '</h3><div class="cmdl">' + CMDS.map(function (c) { return '<div><b>/' + c + '</b><span>' + esc(t('c_' + c)) + '</span></div>'; }).join('') + '</div>'); }
  function nfmt(v) { var r = Math.round(v * 1e10) / 1e10; return (r < 0 ? '−' : '') + String(Math.abs(r)); }
  /* a small calculator: + − × ÷ ^ % ( ) √ sqrt pi, comma or point decimals */
  function calc(s) {
    s = String(s || '').toLowerCase().replace(/[×x·]/g, '*').replace(/[÷:]/g, '/').replace(/[−–]/g, '-').replace(/,/g, '.').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/\s+/g, '');
    if (!s || s.length > 120) return null;
    var i = 0;
    function peek() { return s[i]; }
    function num() {
      if (s.substr(i, 4) === 'sqrt') { i += 4; var v = fac(); return v < 0 ? NaN : Math.sqrt(v); }
      if (s.substr(i, 2) === 'pi') { i += 2; return Math.PI; }
      if (peek() === '(') { i++; var x = add(); if (peek() !== ')') throw 0; i++; return x; }
      var m = /^\d*\.?\d+/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return +m[0];
    }
    function fac() { if (peek() === '-') { i++; return -fac(); } if (peek() === '+') { i++; return fac(); } var b = num(); if (peek() === '%') { i++; b = b / 100; } if (peek() === '^') { i++; return Math.pow(b, fac()); } return b; }
    function mul() { var v = fac(); for (;;) { var c = peek(); if (c === '*') { i++; v *= fac(); } else if (c === '/') { i++; v /= fac(); } else if (c === '(' || (c && /[a-z\d]/.test(c) && /[)\d]/.test(s[i - 1]))) { v *= fac(); } else return v; } }
    function add() { var v = mul(); for (;;) { var c = peek(); if (c === '+') { i++; v += mul(); } else if (c === '-') { i++; v -= mul(); } else return v; } }
    try { var r = add(); return i === s.length ? r : null; } catch (e) { return null; }
  }
  P.calc = calc; P.guess = guess;

  /* ======================================================================= wiring */
  P.init = function (core) {
    C = core;
    C.UI.addIcons({ book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>', volume: '<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>' });
    C.DB.on('answer', onAnswer);
    var wasQuiet = false;
    setInterval(function () {
      if (!C.DB.me) return;
      syncVaqt();
      var q = quiet(stOf(me()));
      if (wasQuiet && !q && held.n) heldDigest();
      wasQuiet = q; side();
      var c = C.S.byId[C.S.cur]; if (c && c.kind === 'dm') { P.composerHint(c); C.headerSub(); }
    }, 20000);
    C.DB.on('me', function () { side(); setTimeout(syncVaqt, 500); });
    if (window.ClivoCall) window.ClivoCall.init(C);
  };
  P.callBtn = function (c) { return window.ClivoCall ? window.ClivoCall.btn(c) : ''; };
  P.bindCall = function (c) { if (window.ClivoCall) window.ClivoCall.bind(c); };
  window.ClivoPower = P;
})();
