/* Clivo games. Every game is a list of moves stored on the server (game_move appends them with the server's time
   and a server random number). Each client works out the same state from the same moves, so nobody can overwrite
   anybody else's turn. */
(function () {
  'use strict';

  /* ---------------- word banks (Uzbek meaning → word) ---------------- */
  var WORDS = {
    en: [['kitob','book'],['suv','water'],['non','bread'],['do‘st','friend'],['maktab','school'],['uy','house'],['shahar','city'],['ish','work'],['vaqt','time'],['kun','day'],['tun','night'],['oila','family'],['ota','father'],['ona','mother'],['bola','child'],['qiz','girl'],['yo‘l','road'],['daraxt','tree'],['gul','flower'],['olma','apple'],['dengiz','sea'],['tog‘','mountain'],['quyosh','sun'],['oy','moon'],['yulduz','star'],['qalam','pen'],['stol','table'],['deraza','window'],['eshik','door'],['sovuq','cold'],['issiq','hot'],['katta','big'],['kichik','small'],['yangi','new'],['eski','old'],['tez','fast'],['sekin','slow'],['baxtli','happy'],['kuchli','strong'],['chiroyli','beautiful']],
    ru: [['kitob','книга'],['suv','вода'],['non','хлеб'],['do‘st','друг'],['maktab','школа'],['uy','дом'],['shahar','город'],['ish','работа'],['vaqt','время'],['kun','день'],['tun','ночь'],['oila','семья'],['ota','отец'],['ona','мать'],['bola','ребёнок'],['qiz','девочка'],['yo‘l','дорога'],['daraxt','дерево'],['gul','цветок'],['olma','яблоко'],['dengiz','море'],['tog‘','гора'],['quyosh','солнце'],['oy','луна'],['yulduz','звезда'],['qalam','ручка'],['stol','стол'],['deraza','окно'],['eshik','дверь'],['sovuq','холодный'],['issiq','горячий'],['katta','большой'],['kichik','маленький'],['yangi','новый'],['eski','старый'],['tez','быстро'],['sekin','медленно'],['baxtli','счастливый'],['bozor','рынок'],['choy','чай']],
    de: [['kitob','das Buch'],['suv','das Wasser'],['non','das Brot'],['do‘st','der Freund'],['maktab','die Schule'],['uy','das Haus'],['shahar','die Stadt'],['ish','die Arbeit'],['vaqt','die Zeit'],['kun','der Tag'],['tun','die Nacht'],['oila','die Familie'],['ota','der Vater'],['ona','die Mutter'],['bola','das Kind'],['yo‘l','die Straße'],['daraxt','der Baum'],['gul','die Blume'],['olma','der Apfel'],['dengiz','das Meer'],['tog‘','der Berg'],['quyosh','die Sonne'],['oy','der Mond'],['yulduz','der Stern'],['qalam','der Stift'],['stol','der Tisch'],['deraza','das Fenster'],['eshik','die Tür'],['sovuq','kalt'],['issiq','heiß'],['katta','groß'],['kichik','klein'],['yangi','neu'],['eski','alt'],['tez','schnell'],['sekin','langsam'],['baxtli','glücklich'],['kuchli','stark'],['choy','der Tee'],['bozor','der Markt']]
  };
  var LANG_NAME = { en: 'English', ru: 'Русский', de: 'Deutsch' };

  /* a small seeded random generator, so every phone draws the same questions */
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function questions(lang, seed, n) {
    var bank = WORDS[lang] || WORDS.en, r = rng(seed), order = shuffle(bank.map(function (x, i) { return i; }), r), out = [];
    for (var k = 0; k < n; k++) {
      var right = bank[order[k % bank.length]];
      var wrong = shuffle(bank.filter(function (w) { return w !== right; }), r).slice(0, 3).map(function (w) { return w[1]; });
      var opts = shuffle([right[1]].concat(wrong), r);
      out.push({ q: right[0], o: opts, a: opts.indexOf(right[1]) });
    }
    return out;
  }

  /* ---------------- role-play scenes ---------------- */
  var SCENES = [
    { id: 'bazaar', icon: '🍉', t: { en: 'Bargain at Chorsu', uz: 'Chorsuda savdolashuv', ru: 'Торг на Чорсу' }, roles: [
      { n: { en: 'Seller', uz: 'Sotuvchi', ru: 'Продавец' }, g: { en: 'Sell the melon for at least 40 000. Praise it a lot.', uz: 'Qovunni kamida 40 000 ga soting. Uni rosa maqtang.', ru: 'Продайте дыню минимум за 40 000. Хвалите её.' } },
      { n: { en: 'Buyer', uz: 'Xaridor', ru: 'Покупатель' }, g: { en: 'You have only 30 000. Get the melon anyway.', uz: 'Sizda bor-yo‘g‘i 30 000. Baribir qovunni oling.', ru: 'У вас только 30 000. Всё равно купите дыню.' } },
      { n: { en: 'Neighbour', uz: 'Qo‘shni', ru: 'Сосед' }, g: { en: 'You know a cheaper melon two rows away. Hint at it.', uz: 'Ikki qator narida arzonroq qovun borligini bilasiz. Shama qiling.', ru: 'Вы знаете дыню дешевле через два ряда. Намекните.' } } ] },
    { id: 'metro', icon: '🚇', t: { en: 'Lost in the metro', uz: 'Metroda adashib qoldik', ru: 'Потерялись в метро' }, roles: [
      { n: { en: 'Tourist', uz: 'Turist', ru: 'Турист' }, g: { en: 'You must reach Chorsu in 15 minutes. You speak a little.', uz: '15 daqiqada Chorsuga yetishingiz kerak. Biroz gapira olasiz.', ru: 'Вам надо попасть на Чорсу за 15 минут. Говорите чуть-чуть.' } },
      { n: { en: 'Local', uz: 'Mahalliy', ru: 'Местный' }, g: { en: 'Help, but you are also late for class.', uz: 'Yordam bering, lekin o‘zingiz ham darsga kechikyapsiz.', ru: 'Помогите, но вы сами опаздываете на пару.' } },
      { n: { en: 'Station worker', uz: 'Bekat xodimi', ru: 'Дежурная' }, g: { en: 'Explain the route very formally, with lots of details.', uz: 'Yo‘lni juda rasmiy va mayda-chuydasigacha tushuntiring.', ru: 'Объясните маршрут очень официально и подробно.' } } ] },
    { id: 'interview', icon: '💼', t: { en: 'The job interview', uz: 'Ish suhbati', ru: 'Собеседование' }, roles: [
      { n: { en: 'HR manager', uz: 'HR-menejer', ru: 'HR-менеджер' }, g: { en: 'Ask three questions. Find out if they really speak English.', uz: 'Uchta savol bering. Ingliz tilini chindan bilishini aniqlang.', ru: 'Задайте три вопроса. Узнайте, правда ли кандидат знает английский.' } },
      { n: { en: 'Candidate', uz: 'Nomzod', ru: 'Кандидат' }, g: { en: 'You really want this job. Hide that you are 20 minutes late.', uz: 'Bu ish sizga juda kerak. 20 daqiqa kechikkaningizni yashiring.', ru: 'Вам очень нужна работа. Скройте, что опоздали на 20 минут.' } },
      { n: { en: 'The boss', uz: 'Rahbar', ru: 'Начальник' }, g: { en: 'Walk in halfway and ask something surprising.', uz: 'O‘rtasida kirib keling va kutilmagan savol bering.', ru: 'Войдите в середине и задайте неожиданный вопрос.' } } ] },
    { id: 'cafe', icon: '🍲', t: { en: 'Trouble at the café', uz: 'Kafedagi chalkashlik', ru: 'Переполох в кафе' }, roles: [
      { n: { en: 'Waiter', uz: 'Ofitsiant', ru: 'Официант' }, g: { en: 'It is your first day. Recommend the plov to everyone.', uz: 'Bugun birinchi kuningiz. Hammaga palovni tavsiya qiling.', ru: 'У вас первый день. Всем советуйте плов.' } },
      { n: { en: 'Guest', uz: 'Mehmon', ru: 'Гость' }, g: { en: 'You cannot eat onions. Order something safe.', uz: 'Siz piyoz yeya olmaysiz. Xavfsiz narsa buyurtma qiling.', ru: 'Вам нельзя лук. Закажите что-нибудь безопасное.' } },
      { n: { en: 'Chef', uz: 'Oshpaz', ru: 'Повар' }, g: { en: 'Every dish has onions. Defend your cooking.', uz: 'Har bir taomda piyoz bor. Oshxonangizni himoya qiling.', ru: 'Во всех блюдах есть лук. Защищайте свою кухню.' } } ] },
    { id: 'space', icon: '🚀', t: { en: 'Space station Clive-1', uz: 'Clive-1 kosmik stansiyasi', ru: 'Станция «Клайв-1»' }, roles: [
      { n: { en: 'Captain', uz: 'Kapitan', ru: 'Капитан' }, g: { en: 'The oxygen is low. Keep everyone calm and decide fast.', uz: 'Kislorod kam qoldi. Hammani tinchlantiring va tez qaror qiling.', ru: 'Кислорода мало. Успокойте всех и решайте быстро.' } },
      { n: { en: 'Engineer', uz: 'Muhandis', ru: 'Инженер' }, g: { en: 'You can fix it, but you need the alien’s help.', uz: 'Tuzata olasiz, lekin o‘zga sayyoralikning yordami kerak.', ru: 'Вы можете починить, но нужна помощь инопланетянина.' } },
      { n: { en: 'Alien visitor', uz: 'O‘zga sayyoralik', ru: 'Пришелец' }, g: { en: 'You only understand polite words. Help only if they are polite.', uz: 'Faqat odobli so‘zlarni tushunasiz. Odob bilan so‘rashsa yordam bering.', ru: 'Вы понимаете только вежливые слова. Помогайте, если просят вежливо.' } } ] }
  ];
  var ICE = [
    { en: 'Which app in the Clive orbit do you use most, and why?', uz: 'Clive orbitasidagi qaysi ilovadan ko‘proq foydalanasiz va nega?', ru: 'Каким приложением орбиты Clive вы пользуетесь чаще всего и почему?' },
    { en: 'Would you rather speak five languages or play five instruments?', uz: 'Besh tilda gapirishni afzal ko‘rasizmi yoki beshta cholg‘u chalishni?', ru: 'Что лучше: говорить на пяти языках или играть на пяти инструментах?' },
    { en: 'What is one word in English you love the sound of?', uz: 'Ingliz tilida ohangi sizga yoqadigan bitta so‘z qaysi?', ru: 'Какое английское слово вам нравится по звучанию?' },
    { en: 'Describe your perfect Saturday in three words.', uz: 'Ideal shanbangizni uch so‘z bilan tasvirlang.', ru: 'Опишите идеальную субботу тремя словами.' },
    { en: 'Plov, lagman or somsa? Defend your choice.', uz: 'Palov, lag‘mon yoki somsa? Tanlovingizni himoya qiling.', ru: 'Плов, лагман или самса? Защитите свой выбор.' },
    { en: 'If you could live in any city for a year, which one?', uz: 'Bir yil istalgan shaharda yashay olsangiz, qaysi birini tanlardingiz?', ru: 'Если бы можно было год прожить в любом городе, где бы вы жили?' },
    { en: 'What did you learn this week that surprised you?', uz: 'Shu hafta sizni hayratga solgan qaysi narsani o‘rgandingiz?', ru: 'Что нового и удивительного вы узнали на этой неделе?' },
    { en: 'Teach everyone one word from a language they don’t know.', uz: 'Hammaga ular bilmaydigan tildan bitta so‘z o‘rgating.', ru: 'Научите всех одному слову из языка, которого они не знают.' },
    { en: 'What is the best advice a teacher ever gave you?', uz: 'Ustozingiz bergan eng yaxshi maslahat qaysi?', ru: 'Какой лучший совет дал вам учитель?' },
    { en: 'Morning person or night owl? What do you do at your best hour?', uz: 'Erta turuvchimisiz yoki tungi boyo‘g‘li? Eng yaxshi soatingizda nima qilasiz?', ru: 'Жаворонок или сова? Что вы делаете в свой лучший час?' },
    { en: 'Which film or series would you watch again right now?', uz: 'Qaysi film yoki serialni hozir yana ko‘rardingiz?', ru: 'Какой фильм или сериал вы бы пересмотрели прямо сейчас?' },
    { en: 'Invent a new holiday. What do people do on it?', uz: 'Yangi bayram o‘ylab toping. O‘sha kuni odamlar nima qiladi?', ru: 'Придумайте новый праздник. Что люди в этот день делают?' }
  ];

  /* ---------------- working out the state ---------------- */
  var DUEL_ROUNDS = 8, QUIZ_N = 8, QUIZ_Q = 12000, QUIZ_GAP = 3500, CHAIN_TURN = 30000;
  function joined(g) {
    var p = [g.created_by];
    g.moves.forEach(function (m) { if (m.a === 'join' && p.indexOf(m.u) < 0) p.push(m.u); });
    return p;
  }
  var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function lastLetter(w) {
    var s = w.toLowerCase().replace(/[^a-zа-яёäöüßʻ‘’']/g, '');
    for (var i = s.length - 1; i >= 0; i--) if ('ьъыйʻ‘’\''.indexOf(s[i]) < 0) return s[i];
    return s[s.length - 1] || '';
  }
  var REDUCE = {
    ttt: function (g) {
      var pl = joined(g).slice(0, 2), b = Array(9).fill(null), turn = 0, win = null, line = null;
      g.moves.forEach(function (m) {
        if (m.a !== 'mv' || win || pl.length < 2) return;
        var who = pl.indexOf(m.u); if (who !== turn % 2 || b[m.i] || m.i < 0 || m.i > 8) return;
        b[m.i] = who; turn++;
        LINES.forEach(function (L) { if (b[L[0]] != null && b[L[0]] === b[L[1]] && b[L[1]] === b[L[2]]) { win = pl[b[L[0]]]; line = L; } });
      });
      return { players: pl, board: b, next: pl.length < 2 ? null : pl[turn % 2], win: win, line: line, draw: !win && turn === 9, over: !!win || turn === 9 };
    },
    rps: function (g) {
      var pl = joined(g).slice(0, 2), pick = {};
      g.moves.forEach(function (m) { if (m.a === 'pick' && pl.indexOf(m.u) >= 0 && !pick[m.u] && 'rps'.indexOf(m.c) >= 0) pick[m.u] = m.c; });
      var both = pl.length === 2 && pick[pl[0]] && pick[pl[1]], win = null;
      if (both) { var a = pick[pl[0]], b = pick[pl[1]]; if (a !== b) win = ({ rs: 1, sp: 1, pr: 1 })[a + b] ? pl[0] : pl[1]; }
      return { players: pl, pick: pick, over: !!both, win: win, draw: both && !win };
    },
    dice: function (g) { return { rolls: g.moves.filter(function (m) { return m.a === 'roll'; }).map(function (m) { return { u: m.u, v: (m.r % 6) + 1, t: m.t }; }) }; },
    icebreak: function (g) { var n = g.moves.filter(function (m) { return m.a === 'next'; }).length, order = shuffle(ICE.map(function (x, i) { return i; }), rng(g.seed)); return { i: n, card: ICE[order[n % ICE.length]] }; },
    duel: function (g) {
      var pl = joined(g).slice(0, 2), qs = questions(g.opts.lang || 'en', g.seed, DUEL_ROUNDS), score = {}, round = 0, rounds = [];
      pl.forEach(function (p) { score[p] = 0; });
      for (var k = 0; k < DUEL_ROUNDS; k++) rounds.push({ winner: null, tried: {} });
      g.moves.forEach(function (m) {
        if (m.a !== 'ans' || pl.length < 2 || pl.indexOf(m.u) < 0 || m.k !== round || round >= DUEL_ROUNDS) return;
        var R = rounds[round]; if (R.tried[m.u] != null || R.winner) return;
        R.tried[m.u] = m.c;
        if (m.c === qs[round].a) { R.winner = m.u; score[m.u]++; round++; }
        else if (Object.keys(R.tried).length === 2) round++;
      });
      var over = round >= DUEL_ROUNDS, best = null;
      if (over && pl.length === 2) best = score[pl[0]] === score[pl[1]] ? null : (score[pl[0]] > score[pl[1]] ? pl[0] : pl[1]);
      return { players: pl, qs: qs, round: round, rounds: rounds, score: score, over: over, win: best, draw: over && !best };
    },
    quiz: function (g) {
      var start = g.moves.filter(function (m) { return m.a === 'start' && m.u === g.created_by; })[0], qs = questions(g.opts.lang || 'en', g.seed, QUIZ_N), score = {}, ans = {};
      if (!start) return { started: false, players: joined(g), qs: qs };
      var t0 = start.t + 2500;
      g.moves.forEach(function (m) {
        if (m.a !== 'ans') return;
        var q = m.q, s = t0 + q * (QUIZ_Q + QUIZ_GAP);
        if (q < 0 || q >= QUIZ_N || m.t < s || m.t > s + QUIZ_Q) return;
        ans[q] = ans[q] || {}; if (ans[q][m.u] != null) return;
        ans[q][m.u] = m.c;
        score[m.u] = (score[m.u] || 0) + (m.c === qs[q].a ? 500 + Math.round(500 * (1 - (m.t - s) / QUIZ_Q)) : 0);
      });
      return { started: true, t0: t0, qs: qs, ans: ans, score: score, players: joined(g), end: t0 + QUIZ_N * (QUIZ_Q + QUIZ_GAP) };
    },
    focus: function (g) {
      var pl = joined(g), start = g.moves.filter(function (m) { return m.a === 'start' && m.u === g.created_by; })[0], left = {};
      g.moves.forEach(function (m) { if (m.a === 'left' && start && m.t > start.t && !left[m.u]) left[m.u] = m.t; });
      var min = Math.min(60, Math.max(5, +g.opts.min || 25));
      return { players: pl, min: min, started: !!start, t0: start ? start.t : null, end: start ? start.t + min * 60000 : null, left: left };
    },
    chain: function (g) {
      var words = [], used = {}, score = {}, lastT = null, over = false;
      g.moves.forEach(function (m) {
        if (over) return;
        if (m.a !== 'w') return;
        if (lastT && m.t - lastT > CHAIN_TURN) { over = true; return; }
        var w = String(m.w || '').trim().toLowerCase();
        if (!/^[a-zа-яёäöüßʻ‘’'-]{2,24}$/.test(w) || used[w]) return;
        if (words.length && w[0] !== lastLetter(words[words.length - 1].w)) return;
        words.push({ w: w, u: m.u }); used[w] = 1; score[m.u] = (score[m.u] || 0) + 1; lastT = m.t;
      });
      return { words: words, score: score, lastT: lastT, need: words.length ? lastLetter(words[words.length - 1].w) : null, over: over, turn: CHAIN_TURN, winner: words.length ? words[words.length - 1].u : null };
    },
    poll: function (g) {
      var o = (g.opts && g.opts.o) || [], vote = {}, closed = false;
      g.moves.forEach(function (m) {
        if (closed) return;
        if (m.a === 'close' && m.u === g.created_by) { closed = true; return; }
        if (m.a !== 'vote') return;
        var c = (Array.isArray(m.c) ? m.c : []).filter(function (i) { return i >= 0 && i < o.length; });
        if (!g.opts.multi) c = c.slice(0, 1);
        if (c.length) vote[m.u] = c; else delete vote[m.u];
      });
      var counts = o.map(function () { return 0; }), voters = o.map(function () { return []; });
      Object.keys(vote).forEach(function (u) { vote[u].forEach(function (i) { counts[i]++; voters[i].push(u); }); });
      var top = Math.max.apply(null, counts.concat([0]));
      return { q: g.opts.q || '', o: o, multi: !!g.opts.multi, anon: !!g.opts.anon, vote: vote, counts: counts, voters: voters, total: Object.keys(vote).length, closed: closed, top: top };
    },
    roleplay: function (g) {
      var sc = SCENES.filter(function (s) { return s.id === g.opts.s; })[0] || SCENES[g.seed % SCENES.length], pl = joined(g), roles = {}, votes = {}, ended = false, started = false;
      pl.slice(0, sc.roles.length).forEach(function (p, i) { roles[p] = i; });
      g.moves.forEach(function (m) {
        if (m.a === 'start' && m.u === g.created_by) started = true;
        if (m.a === 'vote' && started && !votes[m.u] && roles[m.p] != null && m.p !== m.u) votes[m.u] = m.p;
        if (m.a === 'end' && m.u === g.created_by) ended = true;
      });
      var tally = {}; Object.keys(votes).forEach(function (v) { tally[votes[v]] = (tally[votes[v]] || 0) + 1; });
      var star = null, top = 0; Object.keys(tally).forEach(function (p) { if (tally[p] > top) { top = tally[p]; star = p; } });
      return { scene: sc, players: pl, roles: roles, started: started, ended: ended, votes: votes, tally: tally, star: ended ? star : null };
    }
  };

  window.ClivoGames = {
    WORDS: WORDS, LANG_NAME: LANG_NAME, SCENES: SCENES, ICE: ICE,
    QUIZ_N: QUIZ_N, QUIZ_Q: QUIZ_Q, QUIZ_GAP: QUIZ_GAP, DUEL_ROUNDS: DUEL_ROUNDS,
    state: function (g) { var f = REDUCE[g.type]; return f ? f(g) : {}; },
    lastLetter: lastLetter, questions: questions
  };
})();
