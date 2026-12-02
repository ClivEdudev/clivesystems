/* Gap: the course. Every chat is a person who writes to you in Russian.
   Lines: w = who. 'them' (the contact), 'me' (your turn: k = pick | build | type | quiz), 'tip' (Padej-bot jumps in),
   'card' (a grammar card), 'sys' (a note in the middle). r = Russian, u = Uzbek, e = English.
   {name} is the learner's name (in Cyrillic inside Russian text). v:1 = a voice message.
   In examples, [square brackets] mark the part to highlight. */
window.GAP = {
  order: ['d1', 'g1', 'd2', 't1', 'g2', 'd3', 'a1'],

  contacts: [
    { id: 'dima', name: 'Дима', lat: 'Dima', c: '#2F7DE1', emoji: '🎧', voice: { pitch: 1, rate: 1 },
      role: { u: 'Guruhdoshingiz, toshkentlik', e: 'Your groupmate from Tashkent' } },
    { id: 'galya', name: 'Тётя Галя', lat: 'Tyotya Galya', c: '#C7364A', emoji: '🌷', voice: { pitch: 1.25, rate: 0.9 },
      role: { u: 'Qo‘shningiz, rus opa', e: 'Your neighbour, a Russian auntie' } },
    { id: 'rustam', name: 'Рустам-ака', lat: 'Rustam aka', c: '#E08A1E', emoji: '🚕', voice: { pitch: 0.8, rate: 1 },
      role: { u: 'Taksi haydovchisi', e: 'Taxi driver' } },
    { id: 'anna', name: 'Анна · HR', lat: 'Anna', c: '#6A4FD8', emoji: '💼', voice: { pitch: 1.1, rate: 0.95 },
      role: { u: 'Ish suhbati, «Silk Road Tours»', e: 'Job interview, “Silk Road Tours”' } }
  ],

  episodes: {
    /* ---------------- Дима 1: tanishuv ---------------- */
    d1: { scene: 'uni', who: 'dima', title: { u: 'Tanishuv', e: 'Meeting' }, lines: [
      { w: 'them', r: 'Привет! 👋 Я Дима, из твоей группы.', u: 'Salom! 👋 Men Dima, guruhingdanman.', e: 'Hi! 👋 I’m Dima, from your group.' },
      { w: 'them', r: 'А тебя как зовут?', u: 'Sening isming nima?', e: 'And what’s your name?' },
      { w: 'me', k: 'pick', o: [
        { r: 'Привет! Меня зовут {name}.', u: 'Salom! Mening ismim {name}.', e: 'Hi! My name is {name}.', ok: 1 },
        { r: 'Привет! Тебя зовут {name}.', u: 'Salom! Sening isming {name}.', e: 'Hi! Your name is {name}.',
          why: { u: '«Тебя» — seni. O‘zingiz haqingizda «Меня зовут» deysiz: «meni … deb chaqirishadi».', e: '«Тебя» means “you”. About yourself say «Меня зовут»: literally “they call me…”.' } },
        { r: 'Пока! Меня зовут {name}.', u: 'Xayr! Mening ismim {name}.', e: 'Bye! My name is {name}.',
          why: { u: '«Пока» — xayr degani. Salomlashganda «Привет».', e: '«Пока» means bye. To say hi use «Привет».' } }
      ] },
      { w: 'tip', u: '«Меня зовут…» so‘zma-so‘z: «Meni … deb chaqirishadi». Ko‘ryapsizmi, «я» → «меня», xuddi «men» → «meni» kabi.', e: '«Меня зовут…» is literally “Me they call…”. «я» → «меня», just like Uzbek «men» → «meni».' },
      { w: 'them', r: 'Приятно познакомиться, {name}! 😊', u: 'Tanishganimdan xursandman, {name}! 😊', e: 'Nice to meet you, {name}! 😊' },
      { w: 'them', r: 'Ты откуда?', u: 'Qayerliksan?', e: 'Where are you from?' },
      { w: 'me', k: 'pick', o: [
        { r: 'Я из Андижана.', u: 'Men Andijondanman.', e: 'I’m from Andijan.', ok: 1 },
        { r: 'Я из Самарканда.', u: 'Men Samarqanddanman.', e: 'I’m from Samarkand.', ok: 1 },
        { r: 'Я из Ташкент.', u: 'Men Toshkentdanman.', e: 'I’m from Tashkent.',
          why: { u: '«из» dan keyin so‘z o‘zgaradi: Ташкент → из Ташкент[а]. Xuddi o‘zbekchada Toshkent → Toshkent[dan].', e: 'After «из» the word changes: Ташкент → из Ташкент[а], like Uzbek Toshkent → Toshkent[dan].' } }
      ] },
      { w: 'card', id: 'iz' },
      { w: 'them', r: 'Круто! А я местный, из Ташкента 🙂', u: 'Zo‘r! Men esa shu yerlikman, Toshkentdan 🙂', e: 'Cool! I’m local, from Tashkent 🙂' },
      { w: 'them', r: 'Как дела? Как первая неделя?', u: 'Ishlar qalay? Birinchi hafta qanday?', e: 'How are you? How’s the first week?' },
      { w: 'me', k: 'pick', o: [
        { r: 'Нормально, спасибо! А у тебя?', u: 'Yaxshi, rahmat! O‘zingda-chi?', e: 'Fine, thanks! And you?', ok: 1 },
        { r: 'Отлично! Всё хорошо.', u: 'A’lo! Hammasi yaxshi.', e: 'Great! All good.', ok: 1 },
        { r: 'Спасибо, до свидания.', u: 'Rahmat, xayr.', e: 'Thanks, goodbye.',
          why: { u: 'Bu xayrlashish. Suhbat endigina boshlandi-ku 🙂', e: 'That’s a goodbye, and the chat has only just started 🙂' } }
      ] },
      { w: 'them', r: 'Тоже норм 😄 Слушай, у тебя есть Telegram? Добавлю тебя в чат группы.', u: 'Menda ham yaxshi 😄 Qara, Telegraming bormi? Seni guruh chatiga qo‘shaman.', e: 'Fine too 😄 Listen, do you have Telegram? I’ll add you to the group chat.' },
      { w: 'tip', u: '«У тебя есть…?» = «Senda … bormi?». Rus tilida ham xuddi o‘zbekchadek: kimda + bor. «У меня есть» = «Menda bor».', e: '«У тебя есть…?» = “Do you have…?”, built like Uzbek «Senda … bormi?»: at-you + there-is. «У меня есть» = «Menda bor».' },
      { w: 'me', k: 'type', r: 'Да, есть!', u: 'Ha, bor!', e: 'Yes, I do!', acc: ['да есть'] },
      { w: 'them', r: 'Супер! Добавил 👍 До завтра!', u: 'Zo‘r! Qo‘shdim 👍 Ertagacha!', e: 'Great! Added you 👍 See you tomorrow!' },
      { w: 'me', k: 'pick', o: [
        { r: 'Пока! До завтра!', u: 'Xayr! Ertagacha!', e: 'Bye! See you tomorrow!', ok: 1 },
        { r: 'Привет!', u: 'Salom!', e: 'Hi!', why: { u: '«Привет» — salom. Xayrlashganda «Пока» yoki «До завтра».', e: '«Привет» is hello. To say bye: «Пока» or «До завтра».' } },
        { r: 'Доброе утро!', u: 'Xayrli tong!', e: 'Good morning!', why: { u: 'Bu «Xayrli tong». Dima xayrlashyapti.', e: 'That’s “Good morning”. Dima is saying goodbye.' } }
      ] }
    ] },

    /* ---------------- Тётя Галя 1: qo‘shni ---------------- */
    g1: { scene: 'home', who: 'galya', title: { u: 'Yangi qo‘shni', e: 'The new neighbour' }, lines: [
      { w: 'sys', u: 'Yangi suhbat: qo‘shningiz sizga yozdi', e: 'New chat: your neighbour wrote to you' },
      { w: 'them', r: 'Здравствуйте! Вы живёте в пятой квартире, да?', u: 'Assalomu alaykum! Siz beshinchi xonadonda yashaysizmi?', e: 'Hello! You live in flat five, right?' },
      { w: 'them', r: 'Я Галина Петровна, ваша соседка. Можно просто тётя Галя 🙂', u: 'Men Galina Petrovna, qo‘shningizman. Shunchaki Galya opa deyavering 🙂', e: 'I’m Galina Petrovna, your neighbour. Just call me Aunt Galya 🙂' },
      { w: 'me', k: 'pick', o: [
        { r: 'Здравствуйте! Очень приятно.', u: 'Assalomu alaykum! Juda xursandman.', e: 'Hello! Very nice to meet you.', ok: 1 },
        { r: 'Привет, Галя!', u: 'Salom, Galya!', e: 'Hi, Galya!',
          why: { u: 'Kattalarga «Привет» deyilmaydi. «Здравствуйте» — hurmat bilan, xuddi «Assalomu alaykum» kabi.', e: 'You don’t say «Привет» to an older person. «Здравствуйте» is the respectful hello.' } },
        { r: 'Пока, тётя Галя!', u: 'Xayr, Galya opa!', e: 'Bye, Aunt Galya!', why: { u: '«Пока» — xayr. Hozir salomlashish vaqti.', e: '«Пока» is bye. It’s time to say hello.' } }
      ] },
      { w: 'card', id: 'vy' },
      { w: 'them', r: 'Ой, сумки такие тяжёлые… 😅', u: 'Voy, sumkalar shunaqa og‘ir… 😅', e: 'Oh, these bags are so heavy… 😅' },
      { w: 'me', k: 'pick', o: [
        { r: 'Давайте я помогу!', u: 'Keling, yordam beray!', e: 'Let me help!', ok: 1 },
        { r: 'Дай сумку!', u: 'Sumkani ber!', e: 'Give me the bag!',
          why: { u: '«Дай» — «ber», sen bilan va buyruq ohangida. Kattalarga: «Давайте я помогу».', e: '«Дай» is a blunt “give”, said to a friend. To an elder: «Давайте я помогу».' } },
        { r: 'Я не знаю.', u: 'Bilmayman.', e: 'I don’t know.', why: { u: 'Opa yordamga muhtoj, «bilmayman» mos emas 🙂', e: 'She needs a hand, “I don’t know” doesn’t fit 🙂' } }
      ] },
      { w: 'them', r: 'Спасибо большое! Какой вежливый человек! 🌷', u: 'Katta rahmat! Qanday odobli odam! 🌷', e: 'Thank you so much! What a polite person! 🌷' },
      { w: 'me', k: 'type', r: 'Не за что!', u: 'Arzimaydi!', e: 'You’re welcome!', hint: 'ne za chto' },
      { w: 'them', r: 'Заходите вечером на чай! Я испекла пирог 🥧', u: 'Kechqurun choyga kiring! Pirog pishirdim 🥧', e: 'Come over for tea tonight! I baked a pie 🥧' },
      { w: 'me', k: 'pick', o: [
        { r: 'Спасибо, с удовольствием!', u: 'Rahmat, jon deb!', e: 'Thank you, I’d love to!', ok: 1 },
        { r: 'Нет.', u: 'Yo‘q.', e: 'No.', why: { u: 'Juda qisqa va qo‘pol eshitiladi. Rad etsangiz ham: «Спасибо, но сегодня не могу».', e: 'Too short and rude. Even to say no: «Спасибо, но сегодня не могу».' } },
        { r: 'Чай — это вода.', u: 'Choy — bu suv.', e: 'Tea is water.', why: { u: 'Bu «Choy — bu suv» degani 😄', e: 'That says “Tea is water” 😄' } }
      ] },
      { w: 'tip', u: '«С удовольствием» — «mamnuniyat bilan». «с» = «bilan», va undan keyin so‘z o‘zgaradi: удовольствие → с удовольстви[ем].', e: '«С удовольствием» = “with pleasure”. «с» = “with”, and the word after it changes: удовольствие → с удовольстви[ем].' },
      { w: 'them', r: 'Жду вас в семь! 😊', u: 'Soat yettida kutaman! 😊', e: 'I’ll expect you at seven! 😊' }
    ] },

    /* ---------------- Дима 2: qayerda uchrashamiz ---------------- */
    d2: { scene: 'metro', who: 'dima', title: { u: 'Qayerdasan?', e: 'Where are you?' }, lines: [
      { w: 'them', r: 'Привет! Ты где? 📍', u: 'Salom! Qayerdasan? 📍', e: 'Hi! Where are you? 📍' },
      { w: 'tip', u: '«Где?» = «Qayerda?». Javobda «в» yoki «на» + so‘z oxiri -е: в библиотеке, на улице. Xuddi «-da»: kutubxonada, ko‘chada.', e: '«Где?» = “Where?”. Answer with «в» or «на» + the ending -е: в библиотеке, на улице, like Uzbek -da.' },
      { w: 'me', k: 'pick', o: [
        { r: 'Я в библиотеке.', u: 'Men kutubxonadaman.', e: 'I’m in the library.', ok: 1 },
        { r: 'Я в университете.', u: 'Men universitetdaman.', e: 'I’m at the university.', ok: 1 },
        { r: 'Я в библиотека.', u: 'Men kutubxonadaman.', e: 'I’m in the library.',
          why: { u: '«Где?» savoliga so‘z -е bilan tugaydi: библиотек[е]. O‘zbekchadagi «-da» kabi.', e: 'For «Где?» the word ends in -е: библиотек[е], like Uzbek -da.' } }
      ] },
      { w: 'card', id: 'gde' },
      { w: 'them', r: 'Понял. Давай встретимся у метро в два часа?', u: 'Tushundim. Soat ikkida metro yonida uchrashamizmi?', e: 'Got it. Shall we meet by the metro at two?' },
      { w: 'me', k: 'pick', o: [
        { r: 'Давай! А какое метро?', u: 'Mayli! Qaysi metro?', e: 'Sure! Which metro station?', ok: 1 },
        { r: 'Давай! В два часов.', u: 'Mayli! Soat ikkida.', e: 'Sure! At two.',
          why: { u: '2, 3, 4 dan keyin «часа»: два час[а]. 5 dan boshlab «часов»: пять час[ов].', e: 'After 2, 3, 4 it’s «часа»: два час[а]. From 5 on: пять час[ов].' } },
        { r: 'Я не люблю метро.', u: 'Men metroni yoqtirmayman.', e: 'I don’t like the metro.', why: { u: 'Dima joy taklif qildi, rozilik bildiring yoki savol bering 🙂', e: 'Dima suggested a place: agree or ask something 🙂' } }
      ] },
      { w: 'them', v: 1, r: 'Метро «Пахтакор». Я буду у выхода номер два.', u: '«Paxtakor» metrosi. Ikkinchi chiqish yonida bo‘laman.', e: 'Pakhtakor station. I’ll be at exit number two.' },
      { w: 'me', k: 'quiz', q: { u: 'Dima qayerda kutadi?', e: 'Where will Dima wait?' }, o: [
        { u: '«Paxtakor», 2-chiqish', e: 'Pakhtakor, exit 2', ok: 1 }, { u: '«Paxtakor», 5-chiqish', e: 'Pakhtakor, exit 5' }, { u: '«Chorsu» metrosi', e: 'Chorsu station' } ] },
      { w: 'me', k: 'build', r: 'Хорошо, я буду в два.', u: 'Yaxshi, ikkida bo‘laman.', e: 'OK, I’ll be there at two.', extra: ['часов', 'три'] },
      { w: 'them', r: 'Отлично 👍 Если опоздаешь — напиши.', u: 'Zo‘r 👍 Kechiksang — yoz.', e: 'Great 👍 If you’re late, text me.' },
      { w: 'me', k: 'type', r: 'Хорошо!', u: 'Xo‘p!', e: 'OK!', acc: ['xorosho', 'horosho', 'khorosho', 'харашо'] }
    ] },

    /* ---------------- Рустам-ака: taksi ---------------- */
    t1: { scene: 'taxi', who: 'rustam', title: { u: 'Taksida', e: 'In the taxi' }, lines: [
      { w: 'sys', u: '🚕 Taksi chaqirildi. Haydovchi: Rustam aka', e: '🚕 Taxi booked. Driver: Rustam aka' },
      { w: 'them', r: 'Ассалому алейкум! Я подъехал, белый «Кобальт».', u: 'Assalomu alaykum! Yetib keldim, oq «Kobalt».', e: 'Hello! I’m here, a white Cobalt.' },
      { w: 'them', r: 'Куда едем?', u: 'Qayerga boramiz?', e: 'Where are we going?' },
      { w: 'tip', u: '«Куда?» = «Qayerga?». Javob: в/на + so‘z, oxiriga -е QO‘SHILMAYDI: на Чорсу, в аэропорт. Bu o‘zbekchadagi «-ga».', e: '«Куда?» = “Where to?”. Answer with в/на + the word, WITHOUT -е: на Чорсу, в аэропорт. That’s Uzbek -ga.' },
      { w: 'me', k: 'pick', o: [
        { r: 'На Чорсу, пожалуйста.', u: 'Chorsuga, iltimos.', e: 'To Chorsu, please.', ok: 1 },
        { r: 'В аэропорт, пожалуйста.', u: 'Aeroportga, iltimos.', e: 'To the airport, please.', ok: 1 },
        { r: 'В аэропорте, пожалуйста.', u: 'Aeroportda, iltimos.', e: 'At the airport, please.',
          why: { u: '«Куда?» (qayerga) savoliga -е qo‘shilmaydi: в аэропорт. «в аэропорт[е]» = aeroport[da].', e: 'For «Куда?» there’s no -е: в аэропорт. «в аэропорт[е]» means “at the airport”.' } }
      ] },
      { w: 'card', id: 'kuda' },
      { w: 'them', r: 'Хорошо. Музыка не мешает? 🎶', u: 'Xo‘p. Musiqa xalaqit bermayaptimi? 🎶', e: 'OK. Is the music bothering you? 🎶' },
      { w: 'me', k: 'pick', o: [
        { r: 'Нет, всё нормально.', u: 'Yo‘q, hammasi joyida.', e: 'No, it’s fine.', ok: 1 },
        { r: 'Можно потише, пожалуйста?', u: 'Pastroq qilsangiz bo‘ladimi?', e: 'Could you turn it down, please?', ok: 1 },
        { r: 'Да, нормально мешает.', u: 'Ha, yaxshi xalaqit beryapti.', e: 'Yes, it bothers fine.', why: { u: 'Aralash gap chiqdi 🙂 «Нет, всё нормально» — yo‘q, hammasi joyida.', e: 'That’s a muddle 🙂 «Нет, всё нормально» = no, it’s fine.' } }
      ] },
      { w: 'them', v: 1, r: 'Приехали! С вас двадцать пять тысяч.', u: 'Yetib keldik! Sizdan yigirma besh ming.', e: 'We’re here! That’s twenty-five thousand.' },
      { w: 'me', k: 'quiz', q: { u: 'Qancha to‘lash kerak?', e: 'How much do you pay?' }, o: [
        { u: '25 000 so‘m', e: '25,000 som', ok: 1 }, { u: '20 000 so‘m', e: '20,000 som' }, { u: '35 000 so‘m', e: '35,000 som' } ] },
      { w: 'card', id: 'son' },
      { w: 'me', k: 'type', r: 'Спасибо! До свидания!', u: 'Rahmat! Xayr!', e: 'Thank you! Goodbye!', acc: ['спасибо до свидания'], hint: 'spasibo! do svidaniya!' },
      { w: 'them', r: 'Хорошего дня! 🚕', u: 'Kuningiz yaxshi o‘tsin! 🚕', e: 'Have a good day! 🚕' }
    ] },

    /* ---------------- Тётя Галя 2: bozor ---------------- */
    g2: { scene: 'bazaar', who: 'galya', title: { u: 'Bozorga', e: 'To the bazaar' }, lines: [
      { w: 'them', r: 'Добрый день! Вы идёте на базар?', u: 'Xayrli kun! Bozorga ketyapsizmi?', e: 'Good afternoon! Are you going to the bazaar?' },
      { w: 'me', k: 'pick', o: [
        { r: 'Да, иду. Вам что-нибудь купить?', u: 'Ha, ketyapman. Sizga biror narsa olib kelaymi?', e: 'Yes, I am. Can I buy you anything?', ok: 1 },
        { r: 'Да, иду на базаре.', u: 'Ha, bozorda ketyapman.', e: 'Yes, I’m going at the bazaar.',
          why: { u: '«Куда?» — на базар (bozor[ga]). «на базар[е]» = bozor[da].', e: '«Куда?» → на базар. «на базар[е]» means “at the bazaar”.' } },
        { r: 'Нет, я иду на базар.', u: 'Yo‘q, bozorga ketyapman.', e: 'No, I’m going to the bazaar.', why: { u: '«Нет» (yo‘q) dedingiz-u, keyin «bozorga ketyapman» 😄', e: 'You said «Нет» (no) and then “I’m going to the bazaar” 😄' } }
      ] },
      { w: 'them', v: 1, r: 'Ой, спасибо! Купите, пожалуйста, хлеб, молоко и два килограмма картошки.', u: 'Voy, rahmat! Iltimos, non, sut va ikki kilo kartoshka olib keling.', e: 'Oh, thank you! Please buy bread, milk and two kilos of potatoes.' },
      { w: 'me', k: 'quiz', q: { u: 'Galya opa nimalarni so‘radi?', e: 'What did Aunt Galya ask for?' }, o: [
        { u: 'Non, sut, 2 kg kartoshka', e: 'Bread, milk, 2 kg potatoes', ok: 1 }, { u: 'Non, choy, 2 kg piyoz', e: 'Bread, tea, 2 kg onions' }, { u: 'Sut, tuxum, 5 kg kartoshka', e: 'Milk, eggs, 5 kg potatoes' } ] },
      { w: 'tip', u: '«Купите хлеб» = «Nonni oling». -а bilan tugaydigan so‘zlar tushum kelishigida -у bo‘ladi: вода → вод[у]. Xuddi «-ni»: suv[ni].', e: '«Купите хлеб» = “Buy bread”. Words ending in -а take -у when they’re the object: вода → вод[у], like Uzbek -ni.' },
      { w: 'card', id: 'vin' },
      { w: 'them', r: 'И ещё воду, если не тяжело 🙏', u: 'Og‘ir bo‘lmasa, suv ham 🙏', e: 'And water too, if it’s not too heavy 🙏' },
      { w: 'me', k: 'pick', o: [
        { r: 'Хорошо, куплю воду.', u: 'Xo‘p, suv olaman.', e: 'OK, I’ll buy water.', ok: 1 },
        { r: 'Хорошо, куплю вода.', u: 'Xo‘p, suv olaman.', e: 'OK, I’ll buy water.', why: { u: 'Nimani? — вод[у]. -а → -у, xuddi suv → suv[ni].', e: 'What? → вод[у]. -а becomes -у when it’s the object.' } },
        { r: 'Вода тяжёлый.', u: 'Suv og‘ir.', e: 'Water heavy.', why: { u: '«вода» — ayol jinsi: «тяжёлая». Va opa iltimos qildi-ku 🙂', e: '«вода» is feminine: «тяжёлая». And she asked nicely 🙂' } }
      ] },
      { w: 'me', k: 'build', r: 'Я куплю хлеб и молоко.', u: 'Non va sut olaman.', e: 'I’ll buy bread and milk.', extra: ['хлеба', 'вода'] },
      { w: 'them', r: 'Вы золото! 💛 Деньги отдам вечером.', u: 'Siz oltinsiz! 💛 Pulni kechqurun beraman.', e: 'You’re a treasure! 💛 I’ll pay you back tonight.' },
      { w: 'me', k: 'type', r: 'Не за что!', u: 'Arzimaydi!', e: 'Don’t mention it!' }
    ] },

    /* ---------------- Дима 3: ovozli xabarlar ---------------- */
    d3: { scene: 'evening', who: 'dima', title: { u: 'Shanba rejalari', e: 'Saturday plans' }, lines: [
      { w: 'them', v: 1, r: 'Слушай, в субботу идём в кино. Пойдёшь с нами?', u: 'Qara, shanba kuni kinoga boramiz. Biz bilan borasanmi?', e: 'Listen, we’re going to the cinema on Saturday. Will you come with us?' },
      { w: 'me', k: 'quiz', q: { u: 'Dima nimani taklif qilyapti?', e: 'What is Dima suggesting?' }, o: [
        { u: 'Shanba kuni kinoga borish', e: 'The cinema on Saturday', ok: 1 }, { u: 'Yakshanba kuni parkka borish', e: 'The park on Sunday' }, { u: 'Shanba kuni dars qilish', e: 'Studying on Saturday' } ] },
      { w: 'tip', u: '«с нами» = «biz bilan». «с» = «bilan», va so‘z o‘zgaradi: мы → с нами, Дима → с Дим[ой].', e: '«с нами» = “with us”. «с» = “with”, and the word changes: мы → с нами, Дима → с Дим[ой].' },
      { w: 'card', id: 's' },
      { w: 'me', k: 'pick', o: [
        { r: 'Конечно! А во сколько?', u: 'Albatta! Soat nechada?', e: 'Sure! What time?', ok: 1 },
        { r: 'Конечно! А в каком кинотеатре?', u: 'Albatta! Qaysi kinoteatrda?', e: 'Sure! Which cinema?', ok: 1 },
        { r: 'Я в кино сейчас.', u: 'Hozir kinodaman.', e: 'I’m at the cinema now.', why: { u: 'Dima shanba haqida so‘rayapti, hozir haqida emas.', e: 'Dima is asking about Saturday, not about now.' } }
      ] },
      { w: 'them', v: 1, r: 'В шесть вечера. Потом можем пойти в кафе.', u: 'Kechki soat oltida. Keyin kafega borishimiz mumkin.', e: 'At six in the evening. Then we can go to a café.' },
      { w: 'me', k: 'quiz', q: { u: 'Kino soat nechada?', e: 'What time is the film?' }, o: [
        { u: '18:00', e: '6 pm', ok: 1 }, { u: '16:00', e: '4 pm' }, { u: '06:00', e: '6 am' } ] },
      { w: 'me', k: 'build', r: 'Отлично, я пойду с вами.', u: 'Zo‘r, men sizlar bilan boraman.', e: 'Great, I’ll go with you.', extra: ['вы', 'в'] },
      { w: 'them', r: 'Ура! 🎉 Билеты куплю я.', u: 'Ura! 🎉 Chiptalarni men olaman.', e: 'Yay! 🎉 I’ll get the tickets.' },
      { w: 'me', k: 'pick', o: [
        { r: 'Спасибо, Дима! До субботы!', u: 'Rahmat, Dima! Shanbagacha!', e: 'Thanks, Dima! See you on Saturday!', ok: 1 },
        { r: 'Спасибо, Дима! До пятницы!', u: 'Rahmat, Dima! Jumagacha!', e: 'Thanks, Dima! See you on Friday!', why: { u: 'Uchrashuv shanba (суббота) kuni. «Пятница» — juma.', e: 'You’re meeting on Saturday (суббота). «Пятница» is Friday.' } }
      ] }
    ] },

    /* ---------------- Анна: ish suhbati ---------------- */
    a1: { scene: 'office', who: 'anna', title: { u: 'Ish suhbati', e: 'Job interview' }, lines: [
      { w: 'sys', u: '💼 Siz «Silk Road Tours» turistik kompaniyasiga rezyume yubordingiz', e: '💼 You sent your CV to the “Silk Road Tours” travel company' },
      { w: 'them', r: 'Добрый день! Меня зовут Анна, я HR-менеджер. Спасибо за ваше резюме.', u: 'Xayrli kun! Mening ismim Anna, HR-menejerman. Rezyumeingiz uchun rahmat.', e: 'Good afternoon! My name is Anna, I’m the HR manager. Thank you for your CV.' },
      { w: 'them', r: 'Расскажите, пожалуйста, немного о себе.', u: 'Iltimos, o‘zingiz haqingizda biroz gapirib bering.', e: 'Please tell me a little about yourself.' },
      { w: 'me', k: 'pick', o: [
        { r: 'Добрый день! Я учусь в университете, на факультете туризма.', u: 'Xayrli kun! Universitetda, turizm fakultetida o‘qiyman.', e: 'Good afternoon! I study at university, in the tourism faculty.', ok: 1 },
        { r: 'Привет, Аня! Я норм.', u: 'Salom, Anya! Men yaxshi.', e: 'Hi, Anya! I’m good.', why: { u: 'Ish suhbatida «Привет», «Аня» va «норм» juda norasmiy. «Добрый день» va to‘liq ism.', e: 'In an interview «Привет», «Аня» and «норм» are far too casual. Use «Добрый день» and her full name.' } },
        { r: 'Я туризм в университете.', u: 'Men universitetda turizm.', e: 'I tourism at university.', why: { u: 'Fe’l yo‘q: «учусь» (o‘qiyman) kerak.', e: 'There’s no verb: you need «учусь» (I study).' } }
      ] },
      { w: 'them', r: 'Какие языки вы знаете?', u: 'Qaysi tillarni bilasiz?', e: 'Which languages do you speak?' },
      { w: 'me', k: 'build', r: 'Я знаю узбекский, русский и английский.', u: 'O‘zbek, rus va ingliz tillarini bilaman.', e: 'I speak Uzbek, Russian and English.', extra: ['знаешь', 'языки'] },
      { w: 'them', r: 'Отлично. У вас есть опыт работы?', u: 'A’lo. Ish tajribangiz bormi?', e: 'Excellent. Do you have any work experience?' },
      { w: 'tip', u: '«У вас есть…?» = «Sizda … bormi?». Javob: «Да, у меня есть…» = «Ha, menda … bor». Bu gap rus va o‘zbek tilida bir xil quriladi!', e: '«У вас есть…?» = “Do you have…?”. Answer: «Да, у меня есть…». It’s built exactly like Uzbek «menda … bor».' },
      { w: 'card', id: 'est' },
      { w: 'me', k: 'pick', o: [
        { r: 'Да, у меня есть небольшой опыт работы гидом.', u: 'Ha, menda gidlik bo‘yicha biroz tajriba bor.', e: 'Yes, I have a little experience as a guide.', ok: 1 },
        { r: 'Нет, у меня нет опыта, но я быстро учусь.', u: 'Yo‘q, tajribam yo‘q, lekin tez o‘rganaman.', e: 'No, I don’t have experience, but I learn fast.', ok: 1 },
        { r: 'Да, я есть опыт.', u: 'Ha, men tajriba bor.', e: 'Yes, I is experience.', why: { u: '«Menda bor» = «у меня есть». «Я есть» deyilmaydi.', e: '“I have” is «у меня есть», never «я есть».' } }
      ] },
      { w: 'them', r: 'Хорошо. Когда вы можете начать?', u: 'Yaxshi. Qachon boshlay olasiz?', e: 'Good. When can you start?' },
      { w: 'me', k: 'type', r: 'В понедельник.', u: 'Dushanba kuni.', e: 'On Monday.', hint: 'v ponedelnik' },
      { w: 'them', r: 'Прекрасно! Мы вам позвоним. Хорошего дня!', u: 'Ajoyib! Sizga qo‘ng‘iroq qilamiz. Kuningiz xayrli o‘tsin!', e: 'Wonderful! We’ll call you. Have a good day!' },
      { w: 'me', k: 'pick', o: [
        { r: 'Спасибо, до свидания!', u: 'Rahmat, xayr!', e: 'Thank you, goodbye!', ok: 1 },
        { r: 'Пока, Аня!', u: 'Xayr, Anya!', e: 'Bye, Anya!', why: { u: 'Rasmiy suhbatda «До свидания» deyiladi.', e: 'In a formal chat say «До свидания».' } }
      ] }
    ] }
  },

  /* Padej-bot: Russian cases through the Uzbek suffixes students already use every day */
  cards: {
    iz: { icon: '↩', uzs: '-dan', ru: 'из + -а / -ы', title: { u: 'Qayerdan? → из', e: 'From where? → из' },
      p: { u: 'O‘zbekcha qo‘shimcha so‘zning oxirida turadi. Rus tilida esa kichik so‘z OLDINGA chiqadi (из), oxiri ham biroz o‘zgaradi: undosh + а, -а → -ы.', e: 'Uzbek puts the suffix at the end. Russian puts a little word IN FRONT (из) and nudges the ending too: consonant + а, -а → -ы.' },
      ex: [['Toshkent[dan]', '[из] Ташкент[а]'], ['Andijon[dan]', '[из] Андижан[а]'], ['Samarqand[dan]', '[из] Самарканд[а]'], ['Moskva[dan]', '[из] Москв[ы]']] },
    gde: { icon: '📍', uzs: '-da', ru: 'в / на + -е', title: { u: 'Qayerda? → в / на … -е', e: 'Where? → в / на … -е' },
      p: { u: '«-da» rus tilida ikkiga bo‘linadi: oldida «в» yoki «на», oxirida «-е». Ko‘p joylar uchun «в», ochiq joy va tadbirlar uchun «на» (на улице, на работе).', e: 'Uzbek -da splits in two: «в» or «на» in front, «-е» at the end. Mostly «в»; «на» for open places and events (на улице, на работе).' },
      ex: [['Toshkent[da]', '[в] Ташкент[е]'], ['kutubxona[da]', '[в] библиотек[е]'], ['ish[da]', '[на] работ[е]'], ['kafe[da]', '[в] кафе (o‘zgarmaydi)']] },
    kuda: { icon: '➜', uzs: '-ga', ru: 'в / на + (-у)', title: { u: 'Qayerga? → в / на', e: 'Where to? → в / на' },
      p: { u: '«-ga» uchun ham «в / на» oldinga chiqadi, lekin oxiriga -е QO‘SHILMAYDI. -а bilan tugasa -у bo‘ladi. Esda tuting: в Ташкенте = Toshkentda, в Ташкент = Toshkentga.', e: 'For -ga, «в / на» also go in front, but WITHOUT -е. Words in -а take -у. Remember: в Ташкенте = in Tashkent, в Ташкент = to Tashkent.' },
      ex: [['Toshkent[ga]', '[в] Ташкент'], ['ish[ga]', '[на] работ[у]'], ['maktab[ga]', '[в] школ[у]'], ['uy[ga]', '[домой] (alohida so‘z)']] },
    vin: { icon: '🎯', uzs: '-ni', ru: '-а → -у', title: { u: 'Nimani? Kimni? → -у', e: 'What? Whom? → -у' },
      p: { u: 'Tushum kelishigi. Rus tilida old so‘z yo‘q, faqat oxiri o‘zgaradi. -а / -я bilan tugaydigan so‘zlar -у / -ю bo‘ladi. Ko‘p erkak jinsidagi narsalar o‘zgarmaydi: хлеб → хлеб.', e: 'The object case. No little word in front, only the ending changes: -а / -я → -у / -ю. Many masculine things stay as they are: хлеб → хлеб.' },
      ex: [['suv[ni] olaman', 'куплю вод[у]'], ['kitob[ni] o‘qiyman', 'читаю книг[у]'], ['Dima[ni] ko‘rdim', 'видел Дим[у]'], ['non[ni] olaman', 'куплю хлеб']] },
    s: { icon: '🤝', uzs: 'bilan', ru: 'с + -ой / -ом', title: { u: 'Kim bilan? → с', e: 'With whom? → с' },
      p: { u: '«bilan» so‘zdan keyin keladi, «с» esa oldin. Oxiri: -а → -ой, undosh → -ом. Olmoshlar o‘zgacha: мы → с нами, вы → с вами.', e: 'Uzbek bilan comes after the word, Russian «с» comes before. Endings: -а → -ой, consonant → -ом. Pronouns are special: с нами, с вами.' },
      ex: [['Dima [bilan]', '[с] Дим[ой]'], ['do‘stim [bilan]', '[с] друг[ом]'], ['biz [bilan]', '[с] нами'], ['shakar [bilan]', 'чай [с] сахар[ом]']] },
    est: { icon: '🎒', uzs: '-da bor', ru: 'у … есть', title: { u: 'Menda bor → у меня есть', e: 'I have → у меня есть' },
      p: { u: 'Eng yoqimli moslik: rus tilida ham «kimda + bor» deyiladi. «у» = «-da», «есть» = «bor», «нет» = «yo‘q».', e: 'The nicest match of all: Russian also says “at-me there-is”. «у» = -da, «есть» = bor, «нет» = yo‘q.' },
      ex: [['men[da] bor', '[у] меня [есть]'], ['siz[da] bormi?', '[у] вас [есть]?'], ['Dima[da] bor', '[у] Дим[ы] [есть]'], ['men[da] yo‘q', '[у] меня [нет]']] },
    vy: { icon: '🙏', uzs: 'sen / siz', ru: 'ты / Вы', title: { u: 'Sen va Siz → ты и Вы', e: 'Sen and Siz → ты and Вы' },
      p: { u: 'Xuddi o‘zbekchadek: do‘stlarga «ты», kattalar, notanishlar va ishda «Вы». Salomlashish ham o‘zgaradi.', e: 'Exactly like Uzbek: «ты» for friends, «Вы» for elders, strangers and work. The greeting changes too.' },
      ex: [['sen', '[ты]'], ['Siz', '[Вы]'], ['Salom!', '[Привет]!'], ['Assalomu alaykum!', '[Здравствуйте]!']] },
    son: { icon: '🔢', uzs: '2 · 5', ru: 'тысяча · тысячи · тысяч', title: { u: 'Sonlardan keyingi so‘z', e: 'The word after a number' },
      p: { u: 'O‘zbekchada sondan keyin so‘z o‘zgarmaydi. Rus tilida: 1 → тысяча, 2–4 → тысячи, 5 va undan ko‘p → тысяч. Xuddi shunday: час / часа / часов.', e: 'In Uzbek the word after a number never changes. In Russian: 1 → тысяча, 2–4 → тысячи, 5+ → тысяч. Same with час / часа / часов.' },
      ex: [['bir ming', 'одна тысяч[а]'], ['uch ming', 'три тысяч[и]'], ['yigirma besh ming', 'двадцать пять тысяч'], ['soat ikkida', 'в два час[а]']] },
    abc: { icon: 'Ж', uzs: 'A → А', ru: 'кириллица', title: { u: 'Kirill harflari', e: 'Cyrillic letters' }, always: 1,
      p: { u: 'Lotin yozuvida o‘qisangiz, mana kalit. Ko‘p harflar o‘zbek kirill yozuvidagi bilan bir xil. Ilovada «Lotin» tugmasini yoqsangiz, har bir xabar ostida lotincha ham chiqadi.', e: 'Read Latin script? Here’s the key. Turn on “Latin” in the app and every message shows a Latin version underneath.' },
      ex: [['a, b, v, g, d', 'а, б, в, г, д'], ['ye, yo, j, z, i, y', 'е, ё, ж, з, и, й'], ['k, l, m, n, o, p, r', 'к, л, м, н, о, п, р'], ['s, t, u, f, x, ts', 'с, т, у, ф, х, ц'], ['ch, sh, sh’, e, yu, ya', 'ч, ш, щ, э, ю, я'], ['i (qattiq), ’ (yumshoq)', 'ы, ь']] }
  }
};
