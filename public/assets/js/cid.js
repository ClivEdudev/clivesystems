/* c-ID: the one Clive sign-in. Telegram sign-in through @clivedubot, the galaxy ID card,
   profile picture (anime, realistic or your own photo) and progress from clivedu.me.
   Talks to the ClivEdu API on clivedu.me, which only answers Clive websites. */
(function () {
  'use strict';
  var S = window.CID_SYNC || {};
  var API = S.api || 'https://clivedu.me/api';
  var AUTH = 'clive.cid';
  var L = {
    en: {
      specimen: 'Sample', name: 'Name', no: 'c-ID No.', issued: 'Issued', since: 'Member since', group: 'Group', rank: 'Rank',
      pts: 'points', streak: 'day streak', lessons: 'lessons', focus: 'focus min', citizen: 'Orbit citizen card',
      yourname: 'Your name', ga: 'Elementary', gb: 'Beginner', gnone: 'Explorer',
      get: 'Get your c-ID', getp: 'One ID for everything Clive makes. Sign in once with Telegram through @clivedubot and your number, picture and progress follow you to every device. One Telegram account, one c-ID.',
      students: 'Already in my class on clivedu.me? You already have a c-ID with your points inside. Just sign in.',
      signin: 'Sign in with Telegram', opening: 'Getting your sign-in link…', open: 'Open @clivedubot',
      steps: ['Tap <b>Open @clivedubot</b>', 'Press <b>START</b> in Telegram', 'Tap <b>Yes, it’s me</b>', 'Come back here, it opens by itself'],
      waiting: 'Waiting for Telegram…', cancel: 'Cancel', expired: 'The link expired. Try again.', refused: 'Sign-in was cancelled in Telegram.',
      fail: 'Couldn’t reach the c-ID server. Check your internet and try again.', many: 'Too many tries. Wait 10 minutes.',
      hi: 'Welcome back', pic: 'Change picture', editname: 'Edit name', flip: 'Turn the card', out: 'Sign out', outall: 'Sign out on every device',
      outallq: 'Sign out on every phone and computer where this c-ID is open?', yes: 'Yes, sign out everywhere', keep: 'Keep them',
      synced: 'Your Vaqt garden, Reja planner, words and settings save to this c‑ID.', syncnow: 'Saved', fromclass: 'English points come from clivedu.me',
      pick: 'Your picture', girls: 'Girls', boys: 'Boys', mine: 'My photo', upload: 'Choose a photo', uploadp: 'Square crop, saved small. Only you can see your photo; it is never public.',
      save: 'Save', saving: 'Saving…', remove: 'Remove photo', toobig: 'That photo could not be used. Try another one.', saved: 'Saved',
      newname: 'Your name on the card', namesave: 'Save name', realnote: 'These faces are AI-generated. None of them is a real person.',
      back: 'Back of the card', constellation: 'Your number as a constellation', belongs: 'This card belongs to', worksonly: 'Signing in needs Telegram or your own password.',
      daily: 'daily challenges', games: 'games played', best: 'best game', plants: 'plants grown', quizzes: 'quizzes', copy: 'Copy number', copied: 'c-ID number copied',
      rk: ['Stardust', 'Comet', 'Moon', 'Planet', 'Star', 'Nova', 'Galaxy'],
      del: 'Delete my c-ID', delq: 'This deletes your c-ID: the number is retired forever, your photo and the progress saved by every app (Vaqt, Reja, Sprachwerk, Gap…) are deleted, and you are signed out everywhere. Signing in again later opens a brand-new c-ID with a new number.', delclass: 'Also delete my English class points on clivedu.me', deltype: 'Type the last 4 digits of your number to confirm', delyes: 'Delete forever', deldone: 'Your c-ID was deleted',
      newno: 'New card number', newnoq: 'Retire this number and get a new one? Your name, picture and all progress stay. The old number is never used again.', newnoyes: 'Yes, new number', newnodone: 'Your new c-ID number is ready',
      pass: 'This pass opens', soon: 'Coming soon', more: 'and more', linked: 'Linked', open: 'Open', locked: 'Sign in',
      s_class: 'English class', s_sprachwerk: 'German', s_vaqt: 'Focus garden', s_reja: 'Study planner', s_gap: 'Russian in Tashkent', s_clivo: 'Messenger', s_dream: 'Grammar library',
      p_ru: 'Russian', p_math: 'Mathematics', p_web: 'Web development',
      apps: 'Your pass', appsp: 'One c-ID signs you in everywhere. Apps that save progress keep it in your c-ID.',
      wants: 'wants to sign you in with your c-ID', gets: 'It will see your name, picture and c-ID number, and save its own progress to your c-ID. It can’t see anything else.',
      allow: 'Allow and continue', deny: 'Not now', badapp: 'That app is not part of the Clive orbit.', first: 'Sign in with Telegram first, then you’ll come back to this step.',
      have: 'Already have a c-ID?', haveb: 'Sign in with my c-ID number', haveP: 'Type your c-ID number, or use a picture of the back of your card (the QR code), then your password.',
      num: 'c-ID number', pw: 'Password', pwin: 'Sign in', scan: 'Use a picture of my card', scanning: 'Reading the picture…', scanok: 'Number found',
      scanfail: 'No c-ID QR code found. Use a clear picture of the back of your card, or type the number.', badno: 'That is not a c-ID number. Check the 12 digits.',
      nopwyet: 'No password yet? Sign in with Telegram once, then set one on your card.', back2: 'Back',
      pwset: 'Set a password', pwchange: 'Change password', pwremove: 'Remove password',
      pwsetP: 'With a password you can sign in on any device with your c-ID number, without Telegram. Never share it: Clive will never ask you for it.',
      pwnew: 'New password', pwrep: 'Repeat the new password', pwcur: 'Current password', pwrule: 'At least 8 characters, letters and numbers. Not your c-ID number.',
      pwdiff: 'The two passwords are different.', pwdone: 'Password saved', pwgone: 'Password removed', pwsave: 'Save password',
      pwon: 'Password sign-in: on', pwoff: 'Password sign-in: off', viapw: 'You signed in with your password. To delete this c-ID or change its number, sign in with Telegram.',
      qr: 'Scan to sign in', show: 'Show', imgsaved: 'Saved. Keep the picture to yourself: it shows your c-ID number (your password still protects you).', savefail: 'Couldn’t make the picture. Try again.'
    },
    uz: {
      specimen: 'Namuna', name: 'Ism', no: 'c-ID raqami', issued: 'Berilgan', since: 'A’zo', group: 'Guruh', rank: 'Daraja',
      pts: 'ball', streak: 'kun ketma-ket', lessons: 'dars', focus: 'fokus daq', citizen: 'Orbita fuqarosi kartasi',
      yourname: 'Ismingiz', ga: 'Elementary', gb: 'Beginner', gnone: 'Kashfiyotchi',
      get: 'c-ID oling', getp: 'Clive yaratgan hamma narsa uchun bitta ID. @clivedubot orqali Telegram bilan bir marta kiring: raqamingiz, rasmingiz va natijalaringiz har bir qurilmada siz bilan. Bitta Telegram hisob, bitta c-ID.',
      students: 'clivedu.me’dagi sinfimdamisiz? Sizda allaqachon ballaringiz bilan c-ID bor. Shunchaki kiring.',
      signin: 'Telegram orqali kirish', opening: 'Kirish havolasi tayyorlanmoqda…', open: '@clivedubot’ni ochish',
      steps: ['<b>@clivedubot’ni ochish</b>ni bosing', 'Telegramda <b>START</b>ni bosing', '<b>Ha, menman</b>ni bosing', 'Shu yerga qayting, o‘zi ochiladi'],
      waiting: 'Telegram kutilmoqda…', cancel: 'Bekor qilish', expired: 'Havola eskirdi. Qaytadan urinib ko‘ring.', refused: 'Kirish Telegramda bekor qilindi.',
      fail: 'c-ID serveriga ulanib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.', many: 'Juda ko‘p urinish. 10 daqiqa kuting.',
      hi: 'Qaytganingiz bilan', pic: 'Rasmni o‘zgartirish', editname: 'Ismni o‘zgartirish', flip: 'Kartani aylantirish', out: 'Chiqish', outall: 'Barcha qurilmalardan chiqish',
      outallq: 'Bu c-ID ochiq turgan barcha telefon va kompyuterlardan chiqilsinmi?', yes: 'Ha, hammasidan chiqish', keep: 'Qoldirish',
      synced: 'Vaqt bog‘ingiz, Reja rejalashtirgichi, so‘zlar va sozlamalar shu c‑ID’ga saqlanadi.', syncnow: 'Saqlandi', fromclass: 'Ingliz tili ballari clivedu.me’dan',
      pick: 'Rasmingiz', girls: 'Qizlar', boys: 'O‘g‘illar', mine: 'Mening rasmim', upload: 'Rasm tanlash', uploadp: 'Kvadrat qilib qirqiladi va kichik saqlanadi. Rasmingizni faqat siz ko‘rasiz, u hech qachon ommaga ochilmaydi.',
      save: 'Saqlash', saving: 'Saqlanmoqda…', remove: 'Rasmni o‘chirish', toobig: 'Bu rasmni ishlatib bo‘lmadi. Boshqasini tanlang.', saved: 'Saqlandi',
      newname: 'Kartadagi ismingiz', namesave: 'Ismni saqlash', realnote: 'Bu yuzlarni sun’iy intellekt yaratgan. Ularning hech biri haqiqiy odam emas.',
      back: 'Kartaning orqasi', constellation: 'Raqamingiz yulduz turkumi ko‘rinishida', belongs: 'Bu karta egasi', worksonly: 'Kirish uchun Telegram yoki shaxsiy parolingiz kerak.',
      daily: 'kunlik sinov', games: 'o‘yin', best: 'eng yaxshi o‘yin', plants: 'o‘simlik', quizzes: 'test', copy: 'Raqamni nusxalash', copied: 'c-ID raqami nusxalandi',
      rk: ['Yulduz changi', 'Kometa', 'Oy', 'Sayyora', 'Yulduz', 'Nova', 'Galaktika'],
      del: 'c-ID’ni o‘chirish', delq: 'Bu c-ID’ingizni o‘chiradi: raqam butunlay bekor qilinadi, rasmingiz va barcha ilovalar (Vaqt, Reja, Sprachwerk, Gap…) saqlagan natijalar o‘chiriladi, barcha qurilmalardan chiqasiz. Keyinroq qayta kirsangiz, yangi raqamli yangi c-ID ochiladi.', delclass: 'clivedu.me’dagi ingliz tili ballarimni ham o‘chirish', deltype: 'Tasdiqlash uchun raqamingizning oxirgi 4 ta raqamini kiriting', delyes: 'Butunlay o‘chirish', deldone: 'c-ID’ingiz o‘chirildi',
      newno: 'Yangi karta raqami', newnoq: 'Bu raqam bekor qilinib, yangisi berilsinmi? Ismingiz, rasmingiz va barcha natijalaringiz saqlanadi. Eski raqam boshqa ishlatilmaydi.', newnoyes: 'Ha, yangi raqam', newnodone: 'Yangi c-ID raqamingiz tayyor',
      pass: 'Bu karta ochadi', soon: 'Tez orada', more: 'va boshqalar', linked: 'Ulangan', open: 'Ochiq', locked: 'Kirish',
      s_class: 'Ingliz tili sinfi', s_sprachwerk: 'Nemis tili', s_vaqt: 'Fokus bog‘i', s_reja: 'O‘qish rejasi', s_gap: 'Toshkentda rus tili', s_clivo: 'Messenjer', s_dream: 'Grammatika kutubxonasi',
      p_ru: 'Rus tili', p_math: 'Matematika', p_web: 'Veb-dasturlash',
      apps: 'Kartangiz', appsp: 'Bitta c-ID bilan hamma joyga kirasiz. Natijalarni saqlaydigan ilovalar ularni c-ID’ingizda saqlaydi.',
      wants: 'sizni c-ID orqali kiritmoqchi', gets: 'U ismingiz, rasmingiz va c-ID raqamingizni ko‘radi hamda o‘z natijalarini c-ID’ingizga saqlaydi. Boshqa hech narsani ko‘rmaydi.',
      allow: 'Ruxsat berish va davom etish', deny: 'Hozir emas', badapp: 'Bu ilova Clive orbitasiga kirmaydi.', first: 'Avval Telegram orqali kiring, keyin shu qadamga qaytasiz.',
      have: 'c-ID’ingiz bormi?', haveb: 'c-ID raqamim bilan kirish', haveP: 'c-ID raqamingizni yozing yoki kartangiz orqa tomonining rasmini (QR kod) tanlang, so‘ng parolni kiriting.',
      num: 'c-ID raqami', pw: 'Parol', pwin: 'Kirish', scan: 'Kartam rasmidan foydalanish', scanning: 'Rasm o‘qilmoqda…', scanok: 'Raqam topildi',
      scanfail: 'c-ID QR kodi topilmadi. Kartaning orqa tomonini aniq suratga oling yoki raqamni yozing.', badno: 'Bu c-ID raqami emas. 12 ta raqamni tekshiring.',
      nopwyet: 'Hali parol yo‘qmi? Bir marta Telegram orqali kiring va kartangizda parol qo‘ying.', back2: 'Orqaga',
      pwset: 'Parol qo‘yish', pwchange: 'Parolni almashtirish', pwremove: 'Parolni olib tashlash',
      pwsetP: 'Parol bilan istalgan qurilmada c-ID raqamingiz orqali Telegramsiz kira olasiz. Uni hech kimga bermang: Clive hech qachon parolingizni so‘ramaydi.',
      pwnew: 'Yangi parol', pwrep: 'Yangi parolni takrorlang', pwcur: 'Hozirgi parol', pwrule: 'Kamida 8 ta belgi, harf va raqam. c-ID raqamingiz emas.',
      pwdiff: 'Ikki parol bir xil emas.', pwdone: 'Parol saqlandi', pwgone: 'Parol olib tashlandi', pwsave: 'Parolni saqlash',
      pwon: 'Parol bilan kirish: yoqilgan', pwoff: 'Parol bilan kirish: o‘chiq', viapw: 'Siz parol bilan kirdingiz. Bu c-ID’ni o‘chirish yoki raqamini almashtirish uchun Telegram orqali kiring.',
      qr: 'Kirish uchun skanerlang', show: 'Ko‘rsatish', imgsaved: 'Saqlandi. Rasmni o‘zingizda saqlang: unda c-ID raqamingiz bor (parolingiz baribir himoya qiladi).', savefail: 'Rasm yaratilmadi. Qayta urinib ko‘ring.'
    },
    ru: {
      specimen: 'Образец', name: 'Имя', no: 'Номер c-ID', issued: 'Выдан', since: 'С нами с', group: 'Группа', rank: 'Ранг',
      pts: 'баллов', streak: 'дней подряд', lessons: 'уроков', focus: 'мин фокуса', citizen: 'Карта жителя орбиты',
      yourname: 'Ваше имя', ga: 'Elementary', gb: 'Beginner', gnone: 'Исследователь',
      get: 'Получите c-ID', getp: 'Один ID для всего, что делает Clive. Войдите один раз через Telegram в @clivedubot, и ваш номер, фото и прогресс будут с вами на любом устройстве. Один аккаунт Telegram — один c-ID.',
      students: 'Учитесь у меня на clivedu.me? У вас уже есть c-ID с вашими баллами. Просто войдите.',
      signin: 'Войти через Telegram', opening: 'Готовлю ссылку для входа…', open: 'Открыть @clivedubot',
      steps: ['Нажмите <b>Открыть @clivedubot</b>', 'Нажмите <b>START</b> в Telegram', 'Нажмите <b>Да, это я</b>', 'Вернитесь сюда, всё откроется само'],
      waiting: 'Жду Telegram…', cancel: 'Отмена', expired: 'Ссылка устарела. Попробуйте ещё раз.', refused: 'Вход отменён в Telegram.',
      fail: 'Не удалось связаться с сервером c-ID. Проверьте интернет и попробуйте снова.', many: 'Слишком много попыток. Подождите 10 минут.',
      hi: 'С возвращением', pic: 'Сменить фото', editname: 'Изменить имя', flip: 'Перевернуть карту', out: 'Выйти', outall: 'Выйти на всех устройствах',
      outallq: 'Выйти на всех телефонах и компьютерах, где открыт этот c-ID?', yes: 'Да, выйти везде', keep: 'Оставить',
      synced: 'Сад Vaqt, планировщик Reja, слова и настройки сохраняются в этот c‑ID.', syncnow: 'Сохранено', fromclass: 'Баллы по английскому — с clivedu.me',
      pick: 'Ваше фото', girls: 'Девушки', boys: 'Парни', mine: 'Моё фото', upload: 'Выбрать фото', uploadp: 'Обрежется до квадрата и сохранится в малом размере. Фото видите только вы, оно никогда не публикуется.',
      save: 'Сохранить', saving: 'Сохраняю…', remove: 'Удалить фото', toobig: 'Это фото не подошло. Попробуйте другое.', saved: 'Сохранено',
      newname: 'Имя на карте', namesave: 'Сохранить имя', realnote: 'Эти лица созданы ИИ. Ни одно из них не принадлежит реальному человеку.',
      back: 'Обратная сторона', constellation: 'Ваш номер в виде созвездия', belongs: 'Владелец карты', worksonly: 'Для входа нужен Telegram или ваш личный пароль.',
      daily: 'ежедневных заданий', games: 'игр', best: 'лучшая игра', plants: 'растений', quizzes: 'тестов', copy: 'Скопировать номер', copied: 'Номер c-ID скопирован',
      rk: ['Звёздная пыль', 'Комета', 'Луна', 'Планета', 'Звезда', 'Новая', 'Галактика'],
      del: 'Удалить мой c-ID', delq: 'Это удалит ваш c-ID: номер аннулируется навсегда, фото и прогресс всех приложений (Vaqt, Reja, Sprachwerk, Gap…) удалятся, и вы выйдете на всех устройствах. Если войти снова, откроется новый c-ID с новым номером.', delclass: 'Также удалить мои баллы по английскому на clivedu.me', deltype: 'Введите последние 4 цифры номера для подтверждения', delyes: 'Удалить навсегда', deldone: 'Ваш c-ID удалён',
      newno: 'Новый номер карты', newnoq: 'Аннулировать этот номер и выдать новый? Имя, фото и весь прогресс сохранятся. Старый номер больше никому не выдаётся.', newnoyes: 'Да, новый номер', newnodone: 'Ваш новый номер c-ID готов',
      pass: 'Эта карта открывает', soon: 'Скоро', more: 'и другое', linked: 'Подключено', open: 'Открыто', locked: 'Войти',
      s_class: 'Класс английского', s_sprachwerk: 'Немецкий', s_vaqt: 'Сад фокуса', s_reja: 'Учебный план', s_gap: 'Русский в Ташкенте', s_clivo: 'Мессенджер', s_dream: 'Библиотека грамматики',
      p_ru: 'Русский язык', p_math: 'Математика', p_web: 'Веб-разработка',
      apps: 'Ваша карта', appsp: 'Один c-ID открывает всё. Приложения хранят ваш прогресс в c-ID.',
      wants: 'хочет войти через ваш c-ID', gets: 'Оно увидит ваше имя, фото и номер c-ID и будет сохранять свой прогресс в ваш c-ID. Больше ничего.',
      allow: 'Разрешить и продолжить', deny: 'Не сейчас', badapp: 'Это приложение не входит в орбиту Clive.', first: 'Сначала войдите через Telegram, затем вернётесь к этому шагу.',
      have: 'Уже есть c-ID?', haveb: 'Войти по номеру c-ID', haveP: 'Введите номер c-ID или выберите фото обратной стороны карты (QR-код), затем пароль.',
      num: 'Номер c-ID', pw: 'Пароль', pwin: 'Войти', scan: 'По фото моей карты', scanning: 'Читаю фото…', scanok: 'Номер найден',
      scanfail: 'QR-код c-ID не найден. Сфотографируйте обратную сторону карты чётче или введите номер.', badno: 'Это не номер c-ID. Проверьте 12 цифр.',
      nopwyet: 'Пароля ещё нет? Войдите один раз через Telegram и задайте его на карте.', back2: 'Назад',
      pwset: 'Задать пароль', pwchange: 'Сменить пароль', pwremove: 'Удалить пароль',
      pwsetP: 'С паролем можно входить на любом устройстве по номеру c-ID, без Telegram. Никому его не сообщайте: Clive никогда не попросит ваш пароль.',
      pwnew: 'Новый пароль', pwrep: 'Повторите новый пароль', pwcur: 'Текущий пароль', pwrule: 'Минимум 8 символов, буквы и цифры. Не ваш номер c-ID.',
      pwdiff: 'Пароли не совпадают.', pwdone: 'Пароль сохранён', pwgone: 'Пароль удалён', pwsave: 'Сохранить пароль',
      pwon: 'Вход по паролю: включён', pwoff: 'Вход по паролю: выключен', viapw: 'Вы вошли по паролю. Чтобы удалить c-ID или сменить номер, войдите через Telegram.',
      qr: 'Сканируйте, чтобы войти', show: 'Показать', imgsaved: 'Сохранено. Не показывайте картинку другим: на ней номер c-ID (пароль всё равно защищает вас).', savefail: 'Не удалось сделать картинку. Попробуйте ещё раз.'
    }
  };
  var RANKS = [0, 100, 300, 700, 1500, 3000, 6000];
  /* everything a c-ID opens. kind: 'native' = part of clivesystems/clivedu.me, 'client' = signs in through the hub */
  var PASS = [
    { id: 'class', name: 'clivedu.me', icon: 'cap', c: '#22CFC6', url: 'https://clivedu.me/', kind: 'native' },
    { id: 'sprachwerk', name: 'Sprachwerk', icon: 'globe', c: '#F5C04A', url: 'https://sprachwerkclive.netlify.app/', kind: 'client', origins: ['https://sprachwerkclive.netlify.app'] },
    { id: 'vaqt', name: 'Vaqt', icon: 'leaf', c: '#3DDC97', url: 'vaqt/index.html', kind: 'native' },
    { id: 'gap', name: 'Gap', icon: 'quote', c: '#FF5C7A', url: 'gap/', kind: 'native' },
    { id: 'clivo', name: 'Clivo', icon: 'chat', c: '#5B7CFF', url: 'clivo/', kind: 'native' },
    { id: 'reja', name: 'Reja', icon: 'calendar', c: '#9B7BFF', url: 'reja/', kind: 'native' },
    { id: 'dream', name: 'English for Dream', icon: 'book', c: '#C9A35A', url: 'https://englishfordream.netlify.app/', kind: 'client', origins: ['https://englishfordream.netlify.app'] }
  ];
  var SOON = [{ k: 'p_math', icon: 'chart' }, { k: 'p_web', icon: 'code' }];
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) PASS.forEach(function (p) { if (p.origins) p.origins = p.origins.concat(['http://localhost:8767', 'http://localhost:8768']); });

  function go() {
    var C = window.Clive, $ = C.$, esc = C.esc;
    var stage = $('#cidstage'); if (!stage) return;
    var card = $('#cidcard'), side = $('#cidside');
    function tr(k) { var d = L[C.S.lang] || L.en; return d[k] != null ? d[k] : L.en[k]; }
    function auth() { return S.auth ? S.auth() : null; }
    function setAuth(a) { try { if (a) localStorage.setItem(AUTH, JSON.stringify(a)); else localStorage.removeItem(AUTH); } catch (e) {} }
    var me = null, photoURL = null, loginState = null, pollT = null, err = '';
    var pwForm = null;   /* the 'already have a c-ID' form: { no } */

    function api(path, o) {
      o = o || {}; var a = auth();
      var h = Object.assign({}, o.headers || {}); if (a) h.authorization = 'Bearer ' + a.token;
      var init = { method: o.method || 'GET', headers: h };
      if (o.json) { h['content-type'] = 'application/json'; init.body = JSON.stringify(o.json); }
      if (o.raw) { h['content-type'] = o.type || 'application/octet-stream'; init.body = o.raw; }
      return fetch(API + path, init).then(function (r) {
        if (r.status === 401 && a) { setAuth(null); me = null; render(); throw { status: 401 }; }
        if (o.blob) return r.ok ? r.blob() : null;
        return r.json().then(function (j) { if (!r.ok) throw Object.assign({ status: r.status }, j || {}); return j; });
      });
    }

    /* ---------------- the sky: every c-ID gets its own galaxy, drawn from its number ---------------- */
    function rng(seed) { var s = 0; for (var i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0; s = s || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
    var PAL = [['#6c4ff0', '#22cfc6', '#ff6fae'], ['#3a5bff', '#9b7bff', '#22cfc6'], ['#ff6fae', '#9b7bff', '#f5c04a'], ['#22cfc6', '#3a5bff', '#ff9b3d']];
    function sky(cv, seed, back) {
      var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      var W = Math.max(300, Math.round(r.width * dpr)), H = Math.round(W / 1.586);
      cv.width = W; cv.height = H;
      var g = cv.getContext('2d'), R = rng(seed + (back ? ':b' : '')), pal = PAL[Math.floor(R() * PAL.length)];
      var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#05061a'); bg.addColorStop(.55, '#0b0a2c'); bg.addColorStop(1, '#120a2b');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      /* nebula clouds */
      for (var i = 0; i < 9; i++) {
        var x = R() * W, y = R() * H, rad = (0.25 + R() * 0.45) * W, c = pal[i % 3];
        var ng = g.createRadialGradient(x, y, 0, x, y, rad);
        ng.addColorStop(0, hexA(c, 0.2 + R() * 0.2)); ng.addColorStop(0.5, hexA(c, 0.05)); ng.addColorStop(1, hexA(c, 0));
        g.fillStyle = ng; g.fillRect(0, 0, W, H);
      }
      for (i = 0; i < 260; i++) {             /* soft dust along a diagonal band, like the Milky Way */
        var t = R(), bx = t * W, by = H * (0.95 - t * 0.9) + (R() - .5) * H * 0.35, br = (0.01 + R() * 0.05) * W;
        var dg = g.createRadialGradient(bx, by, 0, bx, by, br); var cc = pal[Math.floor(R() * 3)];
        dg.addColorStop(0, hexA(cc, 0.05 + R() * 0.05)); dg.addColorStop(1, hexA(cc, 0));
        g.fillStyle = dg; g.beginPath(); g.arc(bx, by, br, 0, 6.283); g.fill();
      }
      /* spiral galaxy: drawn twice, once blurred for the glow and once sharp */
      var cx = W * (back ? 0.3 : 0.64), cy = H * (back ? 0.62 : 0.5), GR = W * (back ? 0.3 : 0.34), tilt = -0.5 + R() * 0.35, flat = 0.36 + R() * 0.14, arms = 2 + (R() > .55 ? 1 : 0), twist = 6.2 + R() * 2.5;
      var gal = document.createElement('canvas'); gal.width = W; gal.height = H; var q = gal.getContext('2d'); q.globalCompositeOperation = 'lighter';
      var N = Math.round(7000 * (W / 1200) + 1500);
      for (i = 0; i < N; i++) {
        var arm = i % arms, d = Math.pow(R(), 0.7), spread = (0.55 - d * 0.3) * (R() - .5);
        var ang = arm * (6.283 / arms) + d * twist + spread * 1.6;
        var rr = d * GR, px = Math.cos(ang) * rr + (R() - .5) * GR * 0.05, py = Math.sin(ang) * rr + (R() - .5) * GR * 0.05;
        var X = cx + px * Math.cos(tilt) - py * flat * Math.sin(tilt), Y = cy + px * Math.sin(tilt) + py * flat * Math.cos(tilt);
        var col = d < 0.12 ? '#fff1d6' : d < 0.3 ? (R() > .4 ? '#ffd2b0' : '#ffc4ec') : d < 0.6 ? (R() > .5 ? pal[0] : '#c9b8ff') : pal[1 + Math.floor(R() * 2)];
        q.fillStyle = hexA(col, (0.35 + R() * 0.5) * (1.05 - d * 0.45));
        var sz = (R() < 0.05 ? 2.2 : 0.8 + R() * 1.1) * dpr;
        q.fillRect(X, Y, sz, sz);
      }
      /* bright core */
      q.save(); q.translate(cx, cy); q.rotate(tilt); q.scale(1, flat);
      var core = q.createRadialGradient(0, 0, 0, 0, 0, GR * 0.42);
      core.addColorStop(0, 'rgba(255,246,228,1)'); core.addColorStop(0.1, 'rgba(255,220,180,.8)'); core.addColorStop(0.35, hexA(pal[0], .3)); core.addColorStop(1, 'rgba(0,0,0,0)');
      q.fillStyle = core; q.beginPath(); q.arc(0, 0, GR * 0.42, 0, 6.283); q.fill(); q.restore();
      g.save(); g.globalCompositeOperation = 'lighter';
      if ('filter' in g) { g.filter = 'blur(' + Math.round(6 * dpr) + 'px)'; g.globalAlpha = 0.75; g.drawImage(gal, 0, 0); g.filter = 'none'; g.globalAlpha = 1; }
      g.globalAlpha = 0.7; g.drawImage(gal, 0, 0); g.restore();
      g.globalCompositeOperation = 'source-over';
      /* stars */
      for (i = 0; i < 520 * (W / 1100); i++) {
        var sx = R() * W, sy = R() * H, a = R(), s2 = (a > 0.985 ? 1.8 : a > 0.9 ? 1.1 : 0.6) * dpr;
        g.fillStyle = 'rgba(255,255,255,' + (0.35 + R() * 0.65) + ')'; g.beginPath(); g.arc(sx, sy, s2, 0, 6.283); g.fill();
        if (a > 0.992) flare(g, sx, sy, 9 * dpr, pal[Math.floor(R() * 3)]);
      }
      /* a ringed planet and its moon */
      var pr = H * (0.17 + R() * 0.05), ppx = back ? W * 0.86 : W * 0.9, ppy = back ? H * 0.2 : H * 0.88;
      var pg = g.createRadialGradient(ppx - pr * 0.45, ppy - pr * 0.5, pr * 0.1, ppx, ppy, pr);
      pg.addColorStop(0, '#f6d7ff'); pg.addColorStop(0.35, pal[2]); pg.addColorStop(0.8, '#2a1652'); pg.addColorStop(1, '#0c0720');
      ring(g, ppx, ppy, pr, 'back', pal); g.fillStyle = pg; g.beginPath(); g.arc(ppx, ppy, pr, 0, 6.283); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; var atm = g.createRadialGradient(ppx, ppy, pr * 0.9, ppx, ppy, pr * 1.25); atm.addColorStop(0, hexA(pal[1], .35)); atm.addColorStop(1, hexA(pal[1], 0)); g.fillStyle = atm; g.beginPath(); g.arc(ppx, ppy, pr * 1.25, 0, 6.283); g.fill(); g.restore();
      ring(g, ppx, ppy, pr, 'front', pal);
      var mx = ppx - pr * 2.1, my = ppy - pr * 0.9, mr = pr * 0.16, mg = g.createRadialGradient(mx - mr * .4, my - mr * .4, 0, mx, my, mr);
      mg.addColorStop(0, '#fff'); mg.addColorStop(1, '#6b6f9a'); g.fillStyle = mg; g.beginPath(); g.arc(mx, my, mr, 0, 6.283); g.fill();
      /* legibility: darken where the text sits */
      var sc = g.createLinearGradient(0, 0, W * 0.6, 0); sc.addColorStop(0, 'rgba(4,5,20,.35)'); sc.addColorStop(1, 'rgba(4,5,20,0)'); g.fillStyle = sc; g.fillRect(0, 0, W, H);
      var sb = g.createLinearGradient(0, H * 0.6, 0, H); sb.addColorStop(0, 'rgba(4,5,20,0)'); sb.addColorStop(1, 'rgba(4,5,20,.45)'); g.fillStyle = sb; g.fillRect(0, 0, W, H);
    }
    function ring(g, x, y, r, part, pal) {
      g.save(); g.translate(x, y); g.rotate(-0.35); g.scale(1, 0.28);
      g.beginPath(); if (part === 'back') g.rect(-r * 2.4, -r * 2.4, r * 4.8, r * 2.4); else g.rect(-r * 2.4, 0, r * 4.8, r * 2.4); g.clip();
      for (var k = 0; k < 3; k++) { g.strokeStyle = hexA(k === 1 ? '#ffe6c2' : pal[1], 0.5 - k * 0.12); g.lineWidth = r * (0.12 - k * 0.025); g.beginPath(); g.arc(0, 0, r * (1.55 + k * 0.22), 0, 6.283); g.stroke(); }
      g.restore();
    }
    function flare(g, x, y, s, c) {
      g.save(); g.globalCompositeOperation = 'lighter';
      var fg = g.createRadialGradient(x, y, 0, x, y, s); fg.addColorStop(0, 'rgba(255,255,255,.9)'); fg.addColorStop(0.3, hexA(c, .4)); fg.addColorStop(1, hexA(c, 0));
      g.fillStyle = fg; g.beginPath(); g.arc(x, y, s, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - s * 1.8, y); g.lineTo(x + s * 1.8, y); g.moveTo(x, y - s * 1.8); g.lineTo(x, y + s * 1.8); g.stroke();
      g.restore();
    }
    function hexA(h, a) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; }

    /* twinkles and a shooting star now and then */
    var tw = [], twRAF = 0, twLast = 0, shoot = null, reduced = document.documentElement.getAttribute('data-motion') === 'reduced' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function twinkle() {
      cancelAnimationFrame(twRAF);
      tw = Array.prototype.map.call(card.querySelectorAll('canvas.tw'), function (cv) {
        var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
        var R = rng('tw' + cv.width), st = []; for (var i = 0; i < 46; i++) st.push({ x: R() * cv.width, y: R() * cv.height, p: R() * 6.28, s: (0.8 + R() * 1.4) * dpr, v: 0.6 + R() * 1.8 });
        return { cv: cv, g: cv.getContext('2d'), st: st, dpr: dpr };
      });
      if (reduced) return;
      var vis = true;
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(card);
      (function frame(now) {
        twRAF = requestAnimationFrame(frame);
        if (!vis || document.hidden || now - twLast < 33) return; twLast = now;
        var tt = now / 1000;
        tw.forEach(function (o, idx) {
          var g = o.g, W = o.cv.width, H = o.cv.height; g.clearRect(0, 0, W, H);
          o.st.forEach(function (s) { var a = 0.5 + 0.5 * Math.sin(tt * s.v + s.p); if (a < 0.55) return; g.fillStyle = 'rgba(255,255,255,' + ((a - 0.55) * 2).toFixed(2) + ')'; g.beginPath(); g.arc(s.x, s.y, s.s * a, 0, 6.283); g.fill(); });
          if (idx === 0) {
            if (!shoot && Math.random() < 0.006) shoot = { x: W * (0.2 + Math.random() * 0.6), y: -10, vx: W * 0.012, vy: H * 0.016, life: 1 };
            if (shoot) {
              var gr = g.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9);
              gr.addColorStop(0, 'rgba(255,255,255,' + shoot.life + ')'); gr.addColorStop(1, 'rgba(155,123,255,0)');
              g.strokeStyle = gr; g.lineWidth = 2 * o.dpr; g.beginPath(); g.moveTo(shoot.x, shoot.y); g.lineTo(shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9); g.stroke();
              shoot.x += shoot.vx; shoot.y += shoot.vy; shoot.life -= 0.025; if (shoot.life <= 0 || shoot.y > H + 40) shoot = null;
            }
          }
        });
      })(0);
    }

    /* ---------------- the card ---------------- */
    function fmtNo(n) { return /^\d{12}$/.test(n || '') ? n.replace(/(\d{4})(?=\d)/g, '$1 ') : '•••• •••• ••••'; }
    function fdate(ms) { if (!ms) return '—'; return new Date(ms).toLocaleDateString(C.S.lang === 'uz' ? 'uz-UZ' : C.S.lang === 'ru' ? 'ru-RU' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
    function rankOf(p) { var i = 0; while (i < RANKS.length - 1 && p >= RANKS[i + 1]) i++; return i; }
    function latin(s) {
      var map = { 'ʻ': '', '‘': '', '’': '', "'": '', 'Ш': 'SH', 'ш': 'SH', 'Ч': 'CH', 'ч': 'CH', 'Ж': 'J', 'ж': 'J', 'Х': 'X', 'х': 'X', 'Ц': 'TS', 'ц': 'TS', 'Щ': 'SH', 'щ': 'SH', 'Ю': 'YU', 'ю': 'YU', 'Я': 'YA', 'я': 'YA', 'Ё': 'YO', 'ё': 'YO', 'Й': 'Y', 'й': 'Y', 'Ы': 'I', 'ы': 'I', 'Э': 'E', 'э': 'E', 'Ў': 'O', 'ў': 'O', 'Қ': 'Q', 'қ': 'Q', 'Ғ': 'G', 'ғ': 'G', 'Ҳ': 'H', 'ҳ': 'H' };
      var ab = 'АБВГДЕЗИКЛМНОПРСТУФ', la = 'ABVGDEZIKLMNOPRSTUF';
      return String(s || '').split('').map(function (ch) { if (map[ch] != null) return map[ch]; var i = ab.indexOf(ch.toUpperCase()); return i >= 0 ? la[i] : ch; }).join('').toUpperCase().replace(/[^A-Z ]/g, '').trim();
    }
    function mrz(name, no, issued) {
      var parts = latin(name).split(/\s+/).filter(Boolean), sur = parts.length > 1 ? parts.slice(1).join('<') : parts[0] || 'CLIVE', giv = parts.length > 1 ? parts[0] : '';
      var l1 = ('CID<ORB' + sur + '<<' + giv + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 36);
      var d = new Date(issued || Date.now()), ds = String(d.getFullYear()).slice(2) + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
      var l2 = ((no || '000000000000') + '<UZB<' + ds + '<<CLIVEORBIT<<<<<<<<<<<<<<<<').slice(0, 36);
      return esc(l1) + '<br>' + esc(l2);
    }
    function face(u, size) {
      if (u && u.photo && photoURL) return '<img src="' + photoURL + '" alt="" width="' + size + '" height="' + size + '">';
      var av = (u && u.avatar) || (u ? '' : 'g08');
      if (/^[gbn]\d\d$/.test(av)) return '<img src="' + (C.root || '') + 'assets/img/avatars/' + av + '.webp?v=2" alt="" width="' + size + '" height="' + size + '">';
      return '<b>' + esc(String((u && u.name) || '?').charAt(0).toUpperCase()) + '</b>';
    }
    var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 6.9 7.4.4-5.8 4.6 2 7.1L12 16.4l-6.2 4.1 2-7.1L2 8.8l7.4-.4z" fill="currentColor"/></svg>';
    var CHIP = '<svg class="chip" viewBox="0 0 60 46" aria-hidden="true"><defs><linearGradient id="cidchipg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#e2b54a"/><stop offset="1" stop-color="#8a6417"/></linearGradient></defs><rect x="1" y="1" width="58" height="44" rx="9" fill="url(#cidchipg)" stroke="#6b4a0c" stroke-width="1"/><path d="M1 16h18M1 30h18M41 16h18M41 30h18M19 1v44M41 1v44M19 23h22" stroke="#6b4a0c" stroke-width="1.2" fill="none" opacity=".7"/></svg>';
    function constellation(no) {
      var d = (no && /^\d{12}$/.test(no) ? no : '314159265358').split('').map(Number), pts = d.map(function (v, i) { return [8 + i * (184 / 11), 10 + (9 - v) * 5.4 + (i % 2) * 4]; });
      var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
      return '<svg class="const" viewBox="0 0 200 72" aria-hidden="true"><path d="' + path + '" fill="none" stroke="rgba(190,180,255,.55)" stroke-width=".7" stroke-dasharray="2 2"/>' + pts.map(function (p, i) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (1.3 + d[i] * 0.18).toFixed(2) + '" fill="#fff"/><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (3.5 + d[i] * 0.3).toFixed(2) + '" fill="rgba(155,123,255,.25)"/>'; }).join('') + '</svg>';
    }
    /* the QR on the back holds only the c-ID number (as a sign-in link), never anything secret */
    function qrSVG(text) {
      if (!window.qrcode) return '';
      var q = window.qrcode(0, 'M'); q.addData(text); q.make();
      var n = q.getModuleCount(), d = '';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
      return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" aria-hidden="true"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path d="' + d + '" fill="#0b0a2c"/></svg>';
    }
    function cardHTML(data) {
      var u = data && data.user, s = (data && data.summary) || {}, v = C.vaqt() || { total: 0, plants: 0 };
      var pts = s.points || 0, rk = rankOf(pts), rn = tr('rk')[rk], grp = u ? (u.group === 'a' ? tr('ga') : u.group === 'b' ? tr('gb') : tr('gnone')) : '—';
      var nm = u ? u.name : tr('yourname');
      var front = '<div class="face front">' +
        '<canvas class="sky"></canvas><canvas class="tw"></canvas><div class="holo"></div><div class="glare"></div>' +
        (u ? '' : '<div class="specimen">' + esc(tr('specimen')) + '</div>') +
        '<div class="cf">' +
          '<header><span class="brand">' + STAR + 'CLIVE ORBIT</span>' + CHIP + '<span class="ttl"><b>c-ID</b><small>' + esc(tr('citizen')) + '</small></span></header>' +
          '<div class="mid"><div class="ph rk' + rk + '">' + face(u, 220) + '</div>' +
            '<div class="info"><small>' + esc(tr('name')) + '</small><h3 class="nm">' + esc(nm) + '</h3>' +
              '<span class="rank">' + STAR + esc(rn) + '</span>' +
              '<dl><div class="wide"><dt>' + esc(tr('no')) + '</dt><dd class="num">' + fmtNo(u && u.cid) + '</dd></div>' +
              '<div><dt>' + esc(tr('issued')) + '</dt><dd>' + esc(u ? fdate(data.cidAt || data.joined) : '—') + '</dd></div>' +
              '<div><dt>' + esc(tr('group')) + '</dt><dd>' + esc(grp) + '</dd></div></dl></div></div>' +
          '<div class="stats"><span><b>' + pts + '</b>' + esc(tr('pts')) + '</span><span><b>' + (s.streak || 0) + '</b>' + esc(tr('streak')) + '</span><span><b>' + (s.lessons || 0) + '</b>' + esc(tr('lessons')) + '</span><span><b>' + v.total + '</b>' + esc(tr('focus')) + '</span></div>' +
          '<div class="mrz" aria-hidden="true">' + mrz(nm, u && u.cid, u && (data.cidAt || data.joined)) + '</div>' +
        '</div></div>';
      var back = '<div class="face back" aria-label="' + esc(tr('back')) + '">' +
        '<canvas class="sky"></canvas><canvas class="tw"></canvas><div class="holo"></div>' +
        '<div class="cb"><div class="stripe"></div>' +
          '<div class="phead"><small>' + esc(tr('pass')) + '</small><span class="emb rk' + rk + '">' + STAR + esc(rn) + '</span></div>' +
          '<div class="pass">' + PASS.map(function (p) {
            var st = !u ? 'locked' : p.kind === 'native' || (data && data.apps && data.apps[p.id]) ? 'linked' : 'open';
            return '<span class="pt ' + st + '" style="--pc:' + p.c + '">' + C.icon(p.icon) + '<b>' + esc(p.name) + '</b><small>' + esc(tr('s_' + p.id)) + '</small><i>' + (st === 'linked' ? '✓ ' : '') + esc(tr(st)) + '</i></span>';
          }).join('') + SOON.map(function (x) { return '<span class="pt soon">' + C.icon(x.icon) + '<b>' + esc(tr(x.k)) + '</b><small>' + esc(tr('soon')) + '</small><i>· · ·</i></span>'; }).join('') +
          '<span class="pt soon more"><b>+</b><small>' + esc(tr('more')) + '</small></span>' +
          (u && u.cid ? '<span class="qr" title="' + esc(tr('qr')) + '">' + qrSVG(location.origin + location.pathname.replace(/[^/]*$/, '') + 'me.html#cid=' + u.cid) + '<small>' + esc(tr('qr')) + '<b>' + fmtNo(u.cid) + '</b></small></span>' : '') + '</div>' +
          (u && u.cid ? '' : '<div class="cons">' + constellation(u && u.cid) + '</div>') +

          '<p class="own">' + esc(tr('belongs')) + ' <b>' + esc(nm) + '</b>' + (u && u.username ? ' · @' + esc(u.username) : '') + '. ' + esc(tr('worksonly')) + '</p>' +
        '</div></div>';
      return '<div class="cidin">' + front + back + '</div>';
    }
    function paintCard() {
      card.innerHTML = cardHTML(me);
      var seed = (me && me.user && me.user.cid) || 'clive-sample';
      Array.prototype.forEach.call(card.querySelectorAll('canvas.sky'), function (cv, i) { sky(cv, seed, i === 1); });
      twinkle();
    }

    /* tilt and the holographic shine follow the pointer */
    var tiltOn = !reduced;
    stage.addEventListener('pointermove', function (e) {
      if (!tiltOn || e.pointerType === 'touch') return;
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--rx', ((0.5 - y) * 14).toFixed(2) + 'deg'); card.style.setProperty('--ry', ((x - 0.5) * 18).toFixed(2) + 'deg');
      card.style.setProperty('--hx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--hy', (y * 100).toFixed(1) + '%'); card.style.setProperty('--ha', (x * 220).toFixed(0) + 'deg');
    });
    stage.addEventListener('pointerleave', function () { ['--rx', '--ry'].forEach(function (k) { card.style.setProperty(k, '0deg'); }); });
    /* on touch screens the card turns flat (scales to a line, swaps faces, opens again): it looks the same in every browser */
    var touchy = window.matchMedia && matchMedia('(hover:none),(pointer:coarse)').matches;
    function turn() {
      if (!touchy) return card.classList.toggle('flip');
      card.classList.remove('turning'); void card.offsetWidth; card.classList.add('turning');
      setTimeout(function () { card.classList.toggle('flip'); }, 250);
      setTimeout(function () { card.classList.remove('turning'); }, 520);
    }
    card.addEventListener('dblclick', turn);
    var fb = document.getElementById('cid-flip'); if (fb) fb.addEventListener('click', function () { turn(); });
    /* save the card as a picture: both sides on one image. The back carries the QR, so the picture
       also works to sign in on another device (the password is still asked for). */
    var sb = document.getElementById('cid-save'); if (sb) sb.addEventListener('click', function () { saveCard(sb); });
    function saveCard(btn) {
      if (!me || !me.user || !me.user.cid) return;
      var lbl = btn.innerHTML; btn.disabled = true; btn.classList.add('busy');
      var box = document.createElement('div'); box.setAttribute('aria-hidden', 'true');
      box.style.cssText = 'position:fixed;left:-12000px;top:0;width:640px;pointer-events:none';
      var cd = document.createElement('div'); cd.className = 'cidcard snap'; box.appendChild(cd); document.body.appendChild(box);
      cd.innerHTML = cardHTML(me);
      var seed = me.user.cid;
      Array.prototype.forEach.call(cd.querySelectorAll('canvas.sky'), function (cv, i) { sky(cv, seed, i === 1); });
      var ms;
      function done(ok) { box.remove(); btn.disabled = false; btn.classList.remove('busy'); btn.innerHTML = lbl; if (!ok) alertBox(); }
      function alertBox() { var n = document.getElementById('cid-saven'); if (n) { n.textContent = tr('savefail'); n.hidden = false; } }
      (window.modernScreenshot ? Promise.resolve() : loadScript((C.root || '') + 'assets/js/vendor/modern-screenshot.js'))
        .then(function () { ms = window.modernScreenshot; return document.fonts ? document.fonts.ready : null; })
        .then(function () { return ms.domToCanvas(cd, { scale: 2, timeout: 15000 }); })
        .then(function (front) { cd.classList.add('flip'); return ms.domToCanvas(cd, { scale: 2, timeout: 15000 }).then(function (back) { return [front, back]; }); })
        .then(function (f) {
          var P = 56, G = 40, w = f[0].width, h = f[0].height, out = document.createElement('canvas');
          out.width = w + P * 2; out.height = h * 2 + G + P * 2 + 44;
          var g = out.getContext('2d'), bg = g.createLinearGradient(0, 0, out.width, out.height);
          bg.addColorStop(0, '#05061a'); bg.addColorStop(1, '#120a2b'); g.fillStyle = bg; g.fillRect(0, 0, out.width, out.height);
          g.shadowColor = 'rgba(60,30,200,.55)'; g.shadowBlur = 50; g.shadowOffsetY = 18;
          g.drawImage(f[0], P, P); g.drawImage(f[1], P, P + h + G);
          g.shadowColor = 'transparent';
          g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '600 26px system-ui,-apple-system,Segoe UI,sans-serif'; g.textAlign = 'center';
          g.fillText('c-ID · ' + fmtNo(me.user.cid) + ' · clivesystems.netlify.app', out.width / 2, out.height - P + 4);
          return new Promise(function (ok) { out.toBlob(ok, 'image/png'); });
        })
        .then(function (blob) {
          if (!blob) throw new Error('blob');
          var name = 'c-ID-' + me.user.cid + '.png', file = null;
          try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
          var touch = window.matchMedia && matchMedia('(hover:none)').matches;
          if (touch && file && navigator.canShare && navigator.canShare({ files: [file] })) {
            return navigator.share({ files: [file], title: 'c-ID' }).catch(function () {}).then(function () { done(true); });
          }
          var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
          done(true);
          var n = document.getElementById('cid-saven'); if (n) { n.textContent = tr('imgsaved'); n.hidden = false; }
        })
        .catch(function (e) { if (window.console) console.warn('c-ID image', e); done(false); });
    }
    var tx0 = null;
    card.addEventListener('touchstart', function (e) { tx0 = e.touches[0].clientX; }, { passive: true });
    card.addEventListener('touchend', function (e) { if (tx0 == null) return; var dx = e.changedTouches[0].clientX - tx0; if (Math.abs(dx) > 60) turn(); tx0 = null; });

    /* ---------------- side panel ---------------- */
    /* ---------------- the hub: an app asked to sign in with c-ID ---------------- */
    var connect = null;
    (function () {
      var q = new URLSearchParams(location.search), a = q.get('connect'), r = q.get('redirect');
      if (a) { try { sessionStorage.setItem('cid.connect', JSON.stringify({ app: a, redirect: r })); } catch (e) {} history.replaceState(null, '', location.pathname); }
      var c = null; try { c = JSON.parse(sessionStorage.getItem('cid.connect') || 'null'); } catch (e) {}
      if (!c) return;
      var p = PASS.filter(function (x) { return x.id === c.app && x.kind === 'client'; })[0], back = null;
      try { back = new URL(c.redirect); } catch (e) {}
      if (!p || !back || p.origins.indexOf(back.origin) < 0) { err = tr('badapp'); try { sessionStorage.removeItem('cid.connect'); } catch (e) {} return; }
      connect = { app: p, redirect: back.origin + back.pathname };
    })();
    function endConnect() { connect = null; try { sessionStorage.removeItem('cid.connect'); } catch (e) {} }
    function passList() {
      return '<div class="plist mt2"><b class="small">' + esc(tr('apps')) + '</b>' + PASS.map(function (p) {
        var ext = /^https?:/.test(p.url);
        return '<a href="' + esc(ext ? p.url : (C.root || '') + p.url) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + ' style="--pc:' + p.c + '"><span class="pi">' + C.icon(p.icon) + '</span><span><b>' + esc(p.name) + '</b><small>' + esc(tr('s_' + p.id)) + '</small></span>' + C.icon(ext ? 'ext' : 'arrow') + '</a>';
      }).join('') + '<p class="small faint">' + esc(tr('soon')) + ': ' + SOON.map(function (x) { return esc(tr(x.k)); }).join(', ') + ', ' + esc(tr('more')) + '.</p></div>';
    }
    function pwBox() {
      var has = !!me.hasPw, viaPw = me.via === 'pw';
      return '<div class="pwbox mt2"><p class="small" style="margin:0"><b>' + C.icon('lock') + ' ' + esc(tr(has ? 'pwon' : 'pwoff')) + '</b></p>' +
        (viaPw ? '<p class="small faint" style="margin:6px 0 0">' + esc(tr('viapw')) + '</p>' : '') +
        '<div class="row mt1"><button class="btn ghost sm" data-x="pw">' + C.icon('lock') + esc(tr(has ? 'pwchange' : 'pwset')) + '</button>' +
        (has && !viaPw ? '<button class="btn ghost sm" data-x="pwrm">' + esc(tr('pwremove')) + '</button>' : '') + '</div>' +
        '<form class="pwedit mt1" id="cid-pw" novalidate><p class="small" style="margin:0">' + esc(tr('pwsetP')) + '</p>' +
          '<input type="text" name="username" autocomplete="username" value="' + esc(me.user.cid) + '" hidden>' +
          (viaPw && has ? '<input class="input" id="pwc" type="password" autocomplete="current-password" placeholder="' + esc(tr('pwcur')) + '">' : '') +
          '<input class="input" id="pwn" type="password" autocomplete="new-password" maxlength="72" placeholder="' + esc(tr('pwnew')) + '">' +
          '<input class="input" id="pwr" type="password" autocomplete="new-password" maxlength="72" placeholder="' + esc(tr('pwrep')) + '">' +
          '<p class="small faint" style="margin:0">' + esc(tr('pwrule')) + '</p>' +
          '<div class="row"><button class="btn primary sm" type="submit" style="--c:var(--violet);--ci:#120a2b">' + C.icon('check') + esc(tr('pwsave')) + '</button><button class="btn ghost sm" type="button" data-x="pw0">' + esc(tr('deny')) + '</button></div></form></div>';
    }
    function luhnOk(n) {
      if (n === '777777777777') return true;   /* the developer's card */
      if (!/^\d{12}$/.test(n)) return false;
      var sm = 0; for (var i = 0; i < 11; i++) { var d = +n[10 - i]; if (i % 2 === 0) { d *= 2; if (d > 9) d -= 9; } sm += d; }
      return String((10 - sm % 10) % 10) === n[11];
    }
    /* read the c-ID number from a picture of the card: the QR on the back. BarcodeDetector where the
       browser has it, otherwise jsQR (loaded only now). Nothing leaves the device. */
    function numFrom(text) {
      var m = String(text || '').replace(/[\s-]/g, '').match(/(?:cid=)?(\d{12})/);
      return m && luhnOk(m[1]) ? m[1] : '';
    }
    function loadScript(src) {
      return new Promise(function (ok, no) { var sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
    }
    function readCard(file) {
      var url = URL.createObjectURL(file);
      return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = url; }).then(function (im) {
        var tryNative = ('BarcodeDetector' in window) ? new window.BarcodeDetector({ formats: ['qr_code'] }).detect(im).then(function (r) {
          for (var i = 0; i < r.length; i++) { var n = numFrom(r[i].rawValue); if (n) return n; } return '';
        }).catch(function () { return ''; }) : Promise.resolve('');
        return tryNative.then(function (n) {
          if (n) return n;
          return (window.jsQR ? Promise.resolve() : loadScript((C.root || '') + 'assets/js/vendor/jsqr.js')).then(function () {
            var sizes = [1200, 800, 1800, 500];
            for (var k = 0; k < sizes.length; k++) {
              var sc = Math.min(1, sizes[k] / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * sc)), h = Math.max(1, Math.round(im.naturalHeight * sc));
              var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
              var g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
              var res = window.jsQR(g.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'attemptBoth' });
              var got = res && numFrom(res.data); if (got) return got;
            }
            return '';
          });
        });
      }).then(function (n) { URL.revokeObjectURL(url); return n; }, function (e) { URL.revokeObjectURL(url); throw e; });
    }
    function render() {
      paintCard();
      var svb = document.getElementById('cid-save'); if (svb) svb.hidden = !(me && me.user && me.user.cid);
      var h = '';
      if (connect && me && me.user) {
        var ca = connect.app;
        h = '<span class="label" style="--acc:' + ca.c + '">' + C.icon(ca.icon) + esc(ca.name) + '</span>' +
          '<h2 class="mt1">' + esc(ca.name) + ' ' + esc(tr('wants')) + '</h2>' +
          '<p class="muted">' + esc(tr('gets')) + '</p>' +
          '<div class="row mt2"><button class="btn primary" style="--c:var(--violet);--ci:#120a2b" data-x="allow">' + C.icon('check') + esc(tr('allow')) + '</button><button class="btn ghost" data-x="deny">' + esc(tr('deny')) + '</button></div>';
      } else if (me && me.user) {
        var u = me.user, viaPw = me.via === 'pw';
        h = '<span class="label" style="--acc:var(--violet)">' + C.icon('id') + 'c-ID ' + esc(fmtNo(u.cid)) + '</span>' +
          '<h2 class="mt1">' + esc(tr('hi')) + ', ' + esc(String(u.name || '').split(' ')[0]) + '</h2>' +
          '<p class="muted">' + esc(tr('synced')) + '</p>' +
          '<div class="row mt2"><button class="btn primary" style="--c:var(--violet);--ci:#120a2b" data-x="pic">' + C.icon('image') + esc(tr('pic')) + '</button>' +
          '<button class="btn ghost" data-x="name">' + C.icon('pen') + esc(tr('editname')) + '</button>' +
          '<button class="btn ghost" data-x="flip">' + C.icon('refresh') + esc(tr('flip')) + '</button>' +
          '<button class="btn ghost" data-x="copy">' + C.icon('copy') + esc(tr('copy')) + '</button></div>' +
          '<p class="small faint mt2">' + C.icon('link') + ' <a href="https://clivedu.me/me/" target="_blank" rel="noopener">' + esc(tr('fromclass')) + '</a></p>' +
          pwBox() +
          '<div class="row mt2">' + (viaPw ? '' : '<button class="btn ghost sm" data-x="renum">' + C.icon('refresh') + esc(tr('newno')) + '</button>') + '<button class="btn ghost sm" data-x="out">' + esc(tr('out')) + '</button><button class="btn ghost sm" data-x="outall" style="--c:var(--rose)">' + esc(tr('outall')) + '</button>' + (viaPw ? '' : '<button class="btn ghost sm" data-x="del" style="--c:var(--rose);color:var(--rose)">' + C.icon('trash') + esc(tr('del')) + '</button>') + '</div>' +
          '<div class="confirm mt1 cdel" id="cid-del" role="alert"><p class="small" style="margin:0">' + esc(tr('delq')) + '</p><label class="small"><input type="checkbox" id="cid-delclass"> ' + esc(tr('delclass')) + '</label><input class="input" id="cid-del4" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="' + esc(tr('deltype')) + '"><div class="row"><button class="btn primary sm" data-x="del2" style="--c:var(--rose)">' + esc(tr('delyes')) + '</button><button class="btn ghost sm" data-x="del0">' + esc(tr('deny')) + '</button></div></div>' +
          passList() +
          '<div class="confirm mt1" id="cid-renum" role="alert"><span>' + esc(tr('newnoq')) + '</span><button class="btn primary sm" data-x="renum2" style="--c:var(--violet);--ci:#120a2b">' + esc(tr('newnoyes')) + '</button><button class="btn ghost sm" data-x="renum0">' + esc(tr('deny')) + '</button></div>' +
          '<div class="confirm mt1" id="cid-outall" role="alert"><span>' + esc(tr('outallq')) + '</span><button class="btn primary sm" data-x="outall2" style="--c:var(--rose)">' + esc(tr('yes')) + '</button><button class="btn ghost sm" data-x="outall0">' + esc(tr('keep')) + '</button></div>';
      } else if (loginState) {
        h = '<span class="label" style="--acc:var(--violet)">' + C.icon('send') + '@clivedubot</span><h2 class="mt1">' + esc(tr('get')) + '</h2>';
        if (loginState.link) {
          h += '<ol class="steps mt2">' + tr('steps').map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
            '<div class="row mt2"><a class="btn primary" style="--c:#2aabee;--ci:#fff" href="' + esc(loginState.link) + '" target="_blank" rel="noopener">' + C.icon('send') + esc(tr('open')) + '</a><button class="btn ghost" data-x="cancel">' + esc(tr('cancel')) + '</button></div>' +
            '<p class="small muted mt2 waiting"><span class="spin"></span>' + esc(tr('waiting')) + '</p>';
        } else h += '<p class="muted mt2 waiting"><span class="spin"></span>' + esc(tr('opening')) + '</p>';
      } else if (pwForm) {
        h = '<span class="label" style="--acc:var(--violet)">' + C.icon('lock') + 'c-ID</span><h2 class="mt1">' + esc(tr('have')) + '</h2>' +
          '<p class="muted">' + esc(tr('haveP')) + '</p>' +
          '<form class="pwf mt2" id="cidpw" autocomplete="on" novalidate>' +
            '<label class="pl">' + esc(tr('num')) + '<input class="input num" id="pw-no" name="username" inputmode="numeric" autocomplete="username" maxlength="16" placeholder="0000 0000 0000" value="' + esc(String(pwForm.no || '').replace(/(\d{4})(?=\d)/g, '$1 ')) + '"></label>' +
            '<button class="btn ghost sm" type="button" data-x="scan">' + C.icon('image') + esc(pwForm.busy ? tr('scanning') : tr('scan')) + '</button><input type="file" id="pw-file" accept="image/*" hidden>' +
            '<label class="pl">' + esc(tr('pw')) + '<span class="pwrow"><input class="input" id="pw-pw" name="password" type="password" autocomplete="current-password" maxlength="200"><button class="iconbtn" type="button" data-x="peek" aria-label="' + esc(tr('show')) + '">' + C.icon('eye') + '</button></span></label>' +
            '<div class="row"><button class="btn primary" type="submit" style="--c:var(--violet);--ci:#120a2b">' + C.icon('arrow') + esc(tr('pwin')) + '</button><button class="btn ghost" type="button" data-x="have0">' + esc(tr('back2')) + '</button></div>' +
          '</form><p class="small faint mt2">' + C.icon('info') + ' ' + esc(tr('nopwyet')) + '</p>';
      } else {
        h = '<span class="label" style="--acc:var(--violet)">' + C.icon('id') + 'c-ID</span><h2 class="mt1">' + esc(tr('get')) + '</h2>' +
          '<p class="muted">' + esc(connect ? connect.app.name + ' ' + tr('wants') + '. ' + tr('first') : tr('getp')) + '</p>' +
          '<p class="small mt1 cidnote">' + C.icon('cap') + esc(tr('students')) + '</p>' +
          '<div class="row mt2"><button class="btn primary" style="--c:#2aabee;--ci:#fff" data-x="signin">' + C.icon('send') + esc(tr('signin')) + '</button></div>' +
          '<div class="orline mt2"><span>' + esc(tr('have')) + '</span></div>' +
          '<div class="row mt1"><button class="btn ghost" data-x="have">' + C.icon('lock') + esc(tr('haveb')) + '</button></div>';
      }
      if (err) h += '<p class="small mt1" style="color:var(--rose)" role="alert">' + esc(err) + '</p>';
      side.innerHTML = h;
      var sc = $('#sync-card'); if (sc) sc.hidden = !!(me && me.user);
    }
    side.addEventListener('click', function (e) {
      var b = e.target.closest('[data-x]'); if (!b) return;
      var x = b.getAttribute('data-x'); err = '';
      if (x === 'signin') return startLogin();
      if (x === 'have') { pwForm = { no: '' }; render(); var f0 = $('#pw-no'); if (f0) f0.focus(); return; }
      if (x === 'have0') { pwForm = null; return render(); }
      if (x === 'scan') return $('#pw-file').click();
      if (x === 'peek') { var pi = $('#pw-pw'); pi.type = pi.type === 'password' ? 'text' : 'password'; return; }
      if (x === 'pw') { $('#cid-pw').classList.toggle('on'); var n0 = $('#pwc') || $('#pwn'); if (n0) n0.focus(); return; }
      if (x === 'pw0') return $('#cid-pw').classList.remove('on');
      if (x === 'pwrm') {
        if (!confirm(tr('pwremove') + '?')) return;
        return api('/cid/password/remove', { method: 'POST' }).then(function () { me.hasPw = false; C.toast(tr('pwgone')); render(); })
          .catch(function (e) { err = (e && e.error) || tr('fail'); render(); });
      }
      if (x === 'deny') { var bk = connect.redirect; endConnect(); location.href = bk; return; }
      if (x === 'allow') {
        b.disabled = true;
        return api('/cid/grant', { method: 'POST', json: { app: connect.app.id, redirect: connect.redirect } }).then(function (j) {
          var bk = connect.redirect; endConnect(); location.href = bk + '#cid_code=' + j.code;
        }).catch(function (e) { b.disabled = false; err = (e && e.error) || tr('fail'); render(); });
      }
      if (x === 'cancel') { stopLogin(); return render(); }
      if (x === 'flip') return turn();
      if (x === 'copy') return C.copy(me.user.cid, tr('copied'));
      if (x === 'pic') return picker();
      if (x === 'name') return nameSheet();
      if (x === 'out') { api('/logout', { method: 'POST' }).catch(function () {}); return signOut(); }
      if (x === 'outall') return $('#cid-outall').classList.add('on');
      if (x === 'del') return $('#cid-del').classList.add('on');
      if (x === 'del0') return $('#cid-del').classList.remove('on');
      if (x === 'del2') {
        var four = ($('#cid-del4').value || '').trim();
        b.disabled = true;
        return api('/cid/delete', { method: 'POST', json: { confirm: four, classToo: $('#cid-delclass').checked } }).then(function () {
          C.toast(tr('deldone')); try { localStorage.removeItem('clive.cid.sync'); } catch (e) {} signOut();
        }).catch(function (e) { b.disabled = false; err = (e && e.error) || tr('fail'); render(); });
      }
      if (x === 'renum') return $('#cid-renum').classList.add('on');
      if (x === 'renum0') return $('#cid-renum').classList.remove('on');
      if (x === 'renum2') {
        b.disabled = true;
        return api('/cid/renumber', { method: 'POST' }).then(function (j) {
          me.user = Object.assign(me.user, j.user); me.cidAt = j.cidAt; card.classList.remove('flip'); render(); C.toast(tr('newnodone') + ': ' + fmtNo(me.user.cid));
        }).catch(function (e) { b.disabled = false; err = (e && e.error) || tr('fail'); render(); });
      }
      if (x === 'outall0') return $('#cid-outall').classList.remove('on');
      if (x === 'outall2') { api('/logout-all', { method: 'POST' }).catch(function () {}).then(signOut); }
    });
    side.addEventListener('input', function (e) {
      if (e.target.id === 'pw-no' && pwForm) pwForm.no = e.target.value.replace(/\D/g, '').slice(0, 12);
    });
    side.addEventListener('change', function (e) {
      if (e.target.id !== 'pw-file' || !e.target.files[0] || !pwForm) return;
      var pwv = ($('#pw-pw') || {}).value || '';
      pwForm.busy = true; err = ''; render();
      readCard(e.target.files[0]).then(function (n) {
        pwForm.busy = false;
        if (n) { pwForm.no = n; C.toast(tr('scanok') + ': ' + fmtNo(n)); } else err = tr('scanfail');
        render(); var pi = $('#pw-pw'); if (pi) { pi.value = pwv; pi.focus(); }
      }).catch(function () { pwForm.busy = false; err = tr('scanfail'); render(); });
    });
    side.addEventListener('submit', function (e) {
      e.preventDefault(); err = '';
      var f = e.target, btn = f.querySelector('[type=submit]');
      if (f.id === 'cidpw') {
        var no = ($('#pw-no').value || '').replace(/\D/g, ''), pw = $('#pw-pw').value;
        pwForm.no = no;
        if (!luhnOk(no)) { err = tr('badno'); return render(); }
        if (!pw) { $('#pw-pw').focus(); return; }
        btn.disabled = true;
        return api('/login/password', { method: 'POST', json: { cid: no, password: pw } }).then(function (j) {
          pwForm = null; setAuth({ token: j.token, at: Date.now(), via: 'pw' });
          try { sessionStorage.removeItem('clive.cid.pulled'); } catch (x) {}
          refresh(true);
        }).catch(function (x) { btn.disabled = false; err = (x && x.error) || (x && x.status === 429 ? tr('many') : tr('fail')); render(); var pi = $('#pw-pw'); if (pi) pi.focus(); });
      }
      if (f.id === 'cid-pw') {
        var nw = $('#pwn').value, rp = $('#pwr').value, cur = $('#pwc') ? $('#pwc').value : undefined;
        var msg = f.querySelector('.perr'); if (!msg) { msg = document.createElement('p'); msg.className = 'small perr'; msg.style.cssText = 'color:var(--rose);margin:0'; msg.setAttribute('role', 'alert'); f.appendChild(msg); }
        msg.textContent = '';
        if (nw.length < 8) { msg.textContent = tr('pwrule'); return; }
        if (nw !== rp) { msg.textContent = tr('pwdiff'); return; }
        btn.disabled = true;
        return api('/cid/password', { method: 'POST', json: { password: nw, current: cur } }).then(function () {
          me.hasPw = true; C.toast(tr('pwdone')); render();
        }).catch(function (x) { btn.disabled = false; msg.textContent = (x && x.error) || tr('fail'); });
      }
    });
    /* a scanned card QR opens me.html#cid=<number>: fill the number in */
    (function () {
      var m = /^#cid=(\d{12})$/.exec(location.hash);
      if (!m) return;
      history.replaceState(null, '', location.pathname + location.search);
      if (!auth() && luhnOk(m[1])) pwForm = { no: m[1] };
    })();
    function signOut() { setAuth(null); try { localStorage.removeItem('clive.cid.sync'); } catch (e) {} me = null; if (photoURL) URL.revokeObjectURL(photoURL); photoURL = null; render(); }

    /* ---------------- sign-in through @clivedubot ---------------- */
    function startLogin() {
      loginState = { t: Date.now() }; render();
      api('/login/start', { method: 'POST' }).then(function (j) {
        if (!loginState) return;
        loginState = { code: j.code, link: j.link, until: Date.now() + (j.minutes || 10) * 60e3 };
        render(); poll();
      }).catch(function (e) { loginState = null; err = e && e.status === 429 ? tr('many') : tr('fail'); render(); });
    }
    function stopLogin() { loginState = null; clearTimeout(pollT); }
    function poll() {
      clearTimeout(pollT);
      if (!loginState || !loginState.code) return;
      if (Date.now() > loginState.until) { stopLogin(); err = tr('expired'); return render(); }
      pollT = setTimeout(function () {
        api('/login/status?code=' + encodeURIComponent(loginState.code)).then(function (j) {
          if (!loginState) return;
          if (j.state === 'done') { stopLogin(); setAuth({ token: j.token, at: Date.now() }); try { sessionStorage.removeItem('clive.cid.pulled'); } catch (e) {} refresh(true); }
          else if (j.state === 'expired') { stopLogin(); err = tr('expired'); render(); }
          else if (j.state === 'refused') { stopLogin(); err = tr('refused'); render(); }
          else poll();
        }).catch(function () { poll(); });
      }, document.hidden ? 4000 : 1800);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden && loginState && loginState.code) poll(); });

    function refresh(first) {
      if (!auth()) { me = null; render(); return; }
      api('/cid').then(function (j) {
        me = j;
        var done = function () { render(); if (first && S.pull) S.pull().then(function (ch) { if (ch) { render(); document.dispatchEvent(new CustomEvent('cid:synced')); } }); };
        if (j.user.photo) loadPhoto().then(done); else done();
      }).catch(function (e) { if (!(e && e.status === 401)) { err = tr('fail'); render(); } });
    }
    function loadPhoto() {
      return api('/cid/photo', { blob: true }).then(function (b) { if (photoURL) URL.revokeObjectURL(photoURL); photoURL = b ? URL.createObjectURL(b) : null; }).catch(function () {});
    }

    /* ---------------- picture picker ---------------- */
    var modal = null;
    function openModal(title, body, onMount) {
      closeModal();
      modal = document.createElement('div'); modal.className = 'cidmodal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', title);
      modal.innerHTML = '<div class="cm-bg" data-close></div><div class="cm"><div class="cm-h"><h3>' + esc(title) + '</h3><button class="iconbtn" data-close aria-label="Close">' + C.icon('x') + '</button></div><div class="cm-b">' + body + '</div></div>';
      document.body.appendChild(modal); document.body.style.overflow = 'hidden';
      modal.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeModal(); });
      if (onMount) onMount(modal);
      var f = modal.querySelector('button,input'); if (f) f.focus();
    }
    function closeModal() { if (modal) { modal.remove(); modal = null; document.body.style.overflow = ''; } }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal) closeModal(); });
    function grid(prefix, n) {
      var cur = me.user.photo ? '' : me.user.avatar;
      var h = '<div class="avgrid">'; for (var i = 1; i <= n; i++) { var id = prefix + ('0' + i).slice(-2); h += '<button data-av="' + id + '" aria-pressed="' + (cur === id) + '" aria-label="' + id + '"><img src="' + (C.root || '') + 'assets/img/avatars/' + id + '.webp?v=2" alt="" loading="lazy" width="96" height="96"></button>'; }
      return h + '</div>';
    }
    function picker(tab) {
      tab = tab || (me.user.photo ? 'mine' : /^b/.test(me.user.avatar || '') ? 'boys' : 'girls');
      var tabs = '<div class="seg cmtabs" role="tablist">' + ['girls', 'boys', 'mine'].map(function (k) { return '<button role="tab" data-tab="' + k + '" aria-pressed="' + (tab === k) + '">' + esc(tr(k)) + '</button>'; }).join('') + '</div>';
      var body = tabs;
      if (tab === 'girls' || tab === 'boys') body += grid(tab === 'girls' ? 'g' : 'b', 16) + '<p class="small faint">' + esc(tr('realnote')) + '</p>';
      else body += '<div class="upl"><div class="upv">' + (me.user.photo && photoURL ? '<img src="' + photoURL + '" alt="">' : C.icon('user')) + '</div><div><p class="small muted">' + esc(tr('uploadp')) + '</p>' +
        '<div class="row mt1"><label class="btn primary" style="--c:var(--violet);--ci:#120a2b;cursor:pointer">' + C.icon('upload') + esc(tr('upload')) + '<input type="file" accept="image/*" id="cid-file" hidden></label>' +
        (me.user.photo ? '<button class="btn ghost" data-rmphoto>' + C.icon('trash') + esc(tr('remove')) + '</button>' : '') + '</div><p class="small mt1" id="cid-umsg" role="status"></p></div></div>';
      openModal(tr('pick'), body, function (m) {
        m.querySelectorAll('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { picker(b.getAttribute('data-tab')); }); });
        m.querySelectorAll('[data-av]').forEach(function (b) {
          b.addEventListener('click', function () {
            var id = b.getAttribute('data-av');
            m.querySelectorAll('[data-av]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            var chain = me.user.photo ? api('/cid/photo', { method: 'DELETE' }) : Promise.resolve(null);
            chain.then(function () { return api('/profile', { method: 'POST', json: { avatar: id } }); }).then(function (j) { me.user = Object.assign(me.user, j.user, { photo: 0 }); render(); C.toast(tr('saved')); closeModal(); }).catch(function () { C.toast(tr('fail')); });
          });
        });
        var fi = m.querySelector('#cid-file'); if (fi) fi.addEventListener('change', function () { if (fi.files[0]) uploadPhoto(fi.files[0], m); });
        var rm = m.querySelector('[data-rmphoto]'); if (rm) rm.addEventListener('click', function () { api('/cid/photo', { method: 'DELETE' }).then(function (j) { me.user = Object.assign(me.user, j.user); photoURL = null; render(); picker('mine'); }); });
      });
    }
    function uploadPhoto(file, m) {
      var msg = m.querySelector('#cid-umsg'); msg.textContent = tr('saving');
      if (!/^image\//.test(file.type) || file.size > 25 * 1024 * 1024) { msg.textContent = tr('toobig'); return; }
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        URL.revokeObjectURL(url);
        /* redraw on a canvas: crops to a square, makes it small, and drops everything hidden in the file (like GPS location) */
        var S0 = Math.min(img.naturalWidth, img.naturalHeight), cv = document.createElement('canvas'), side = 384; cv.width = cv.height = side;
        var g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
        g.drawImage(img, (img.naturalWidth - S0) / 2, (img.naturalHeight - S0) / 2, S0, S0, 0, 0, side, side);
        var q = 0.86;
        (function tryEnc() {
          cv.toBlob(function (b) {
            if (!b) { msg.textContent = tr('toobig'); return; }
            if (b.size > 150 * 1024 && q > 0.45) { q -= 0.12; return tryEnc(); }
            api('/cid/photo', { method: 'POST', raw: b, type: b.type }).then(function (j) {
              me.user = Object.assign(me.user, j.user);
              if (photoURL) URL.revokeObjectURL(photoURL); photoURL = URL.createObjectURL(b);
              render(); closeModal(); C.toast(tr('saved'));
            }).catch(function (e) { msg.textContent = (e && e.error) || tr('toobig'); });
          }, 'image/webp', q);
        })();
      };
      img.onerror = function () { msg.textContent = tr('toobig'); };
      img.src = url;
    }
    function nameSheet() {
      openModal(tr('editname'), '<label class="fl"><span class="small" style="font-weight:700">' + esc(tr('newname')) + '</span><input class="input" id="cid-name" maxlength="40" autocomplete="name"></label><div class="row mt2"><button class="btn primary" style="--c:var(--violet);--ci:#120a2b" id="cid-nsave">' + esc(tr('namesave')) + '</button></div>', function (m) {
        var inp = m.querySelector('#cid-name'); inp.value = me.user.name || '';
        function go2() { var v = inp.value.trim(); if (!v) return; api('/profile', { method: 'POST', json: { name: v } }).then(function (j) { me.user = Object.assign(me.user, j.user); render(); closeModal(); C.toast(tr('saved')); }).catch(function () { C.toast(tr('fail')); }); }
        m.querySelector('#cid-nsave').addEventListener('click', go2);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go2(); });
      });
    }

    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(paintCard, 200); });
    document.addEventListener('clive:lang', render);
    document.addEventListener('cid:synced', function () { if (me) render(); });
    render(); refresh(false);
  }
  if (window.Clive && Clive.booted) go(); else document.addEventListener('clive:ready', go);
})();
