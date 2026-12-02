/* Gap: the course. Russian built one sentence at a time, explained through the Uzbek you already speak.
   Every unit is a bank of sentences: ru (Russian), u (Uzbek), e (English).
   x = extra tiles that look right but are wrong (the app adds more from the unit).
   alt = other correct word orders. [brackets] in ru mark an ending to choose; o = the wrong endings offered.
   n = the note shown after the answer: the Uzbek twin of the Russian rule. {name} = the learner's name. */
window.GAP = {
  units: [
    {
      id: 'u1', icon: '👋', title: { u: 'Salomlashish', e: 'Saying hello' },
      twin: { r: 'я → меня', z: 'men → meni' },
      about: { u: 'Salom, xayr, ism va «ruscha gapirasizmi?»', e: 'Hello, goodbye, your name and “do you speak Russian?”' },
      words: [['привет', 'salom', 'hi'], ['пока', 'xayr', 'bye'], ['спасибо', 'rahmat', 'thank you'], ['да', 'ha', 'yes'], ['нет', 'yo‘q', 'no'], ['хорошо', 'yaxshi', 'good'], ['извините', 'kechirasiz', 'excuse me'], ['немного', 'ozgina', 'a little']],
      s: [
        { ru: 'Привет! Меня зовут {name}.', u: 'Salom! Mening ismim {name}.', e: 'Hi! My name is {name}.', x: ['тебя', 'Пока'],
          n: { u: '«я → меня» xuddi «men → meni». «Меня зовут» so‘zma-so‘z: «meni … deb chaqirishadi».', e: '«я → меня» works like Uzbek «men → meni». «Меня зовут» is literally “me they call…”.' } },
        { ru: 'Как тебя зовут?', u: 'Ismingiz nima?', e: 'What is your name?', x: ['меня', 'Где'],
          n: { u: '«тебя» — «seni». Savol so‘zma-so‘z: «Seni qanday chaqirishadi?»', e: '«тебя» means “you” (as an object): “How do they call you?”' } },
        { ru: 'Приятно познакомиться!', u: 'Tanishganimdan xursandman!', e: 'Nice to meet you!', x: ['Спасибо'] },
        { ru: 'Как дела?', u: 'Ishlaring qalay?', e: 'How are you?', x: ['Где', 'зовут'] },
        { ru: 'Спасибо, хорошо.', u: 'Rahmat, yaxshi.', e: 'Thanks, I’m fine.', x: ['Привет', 'нет'] },
        { ru: 'Доброе утро!', u: 'Xayrli tong!', e: 'Good morning!', x: ['Добрый', 'вечер'],
          n: { u: '«утро» — o‘rta rod (-о), shuning uchun «доброе». «вечер» — erkak rod: «добрый вечер».', e: '«утро» is neuter (-о), so «доброе»; «вечер» is masculine: «добрый вечер».' } },
        { ru: 'Добрый вечер!', u: 'Xayrli kech!', e: 'Good evening!', x: ['Доброе', 'утро'] },
        { ru: 'Пока, до завтра!', u: 'Xayr, ertagacha!', e: 'Bye, see you tomorrow!', x: ['Привет'] },
        { ru: 'Извините, вы говорите по-русски?', u: 'Kechirasiz, siz ruscha gapirasizmi?', e: 'Excuse me, do you speak Russian?', x: ['ты', 'говоришь'],
          n: { u: '«вы» — «siz» (hurmat bilan), «ты» — «sen». Fe’l ham o‘zgaradi: «вы говорите», «ты говоришь».', e: '«вы» is polite “you”, «ты» is familiar. The verb changes too: «вы говорите», «ты говоришь».' } },
        { ru: 'Я немного говорю по-русски.', u: 'Men ozgina ruscha gapiraman.', e: 'I speak a little Russian.', x: ['говоришь', 'ты'], alt: ['Я говорю по-русски немного.', 'Я немного говорю по-русски'] }
      ]
    },
    {
      id: 'u2', icon: '🏠', title: { u: 'Bu kim? Bu nima?', e: 'Who and what' },
      twin: { r: 'мой / моя', z: 'mening' },
      about: { u: '«Это…», oila, «мой» va «моя»', e: '«Это…», family, «мой» and «моя»' },
      words: [['это', 'bu', 'this'], ['кто', 'kim', 'who'], ['что', 'nima', 'what'], ['друг', 'do‘st', 'friend'], ['мама', 'ona', 'mom'], ['брат', 'aka / uka', 'brother'], ['сестра', 'opa / singil', 'sister'], ['дом', 'uy', 'house']],
      s: [
        { ru: 'Это мой друг.', u: 'Bu mening do‘stim.', e: 'This is my friend.', x: ['моя', 'Кто'],
          n: { u: '«мой» — erkak rodidagi so‘zlar uchun (друг, брат, дом), «моя» — ayol rodida (мама, сестра). Rod so‘z oxirida: -а/-я bo‘lsa odatda «моя».', e: '«мой» goes with masculine words (друг, брат, дом), «моя» with feminine ones (мама, сестра). Words ending in -а/-я are usually feminine.' } },
        { ru: 'Это моя мама.', u: 'Bu mening onam.', e: 'This is my mom.', x: ['мой', 'Что'] },
        { ru: 'Кто это?', u: 'Bu kim?', e: 'Who is this?', x: ['Что', 'Где'], alt: ['Это кто?'] },
        { ru: 'Что это?', u: 'Bu nima?', e: 'What is this?', x: ['Кто'], alt: ['Это что?'] },
        { ru: 'Это мой брат Али.', u: 'Bu mening akam Ali.', e: 'This is my brother Ali.', x: ['моя'] },
        { ru: 'Он студент.', u: 'U (yigit) talaba.', e: 'He is a student.', x: ['Она', 'студентка'],
          n: { u: 'Hozirgi zamonda «bo‘lmoq» aytilmaydi: «Он студент» = «U talaba». O‘zbekchada ham «-dir» ko‘pincha tushib qoladi.', e: 'In the present tense Russian drops “to be”: «Он студент» = “He (is a) student”.' } },
        { ru: 'Она учительница.', u: 'U (qiz) o‘qituvchi.', e: 'She is a teacher.', x: ['Он', 'учитель'] },
        { ru: 'Мой дом большой.', u: 'Mening uyim katta.', e: 'My house is big.', x: ['Моя', 'большая'] },
        { ru: 'Моя сестра маленькая.', u: 'Singlim kichkina.', e: 'My sister is little.', x: ['Мой', 'маленький'],
          n: { u: 'Sifat ham rodga moslashadi: «большой дом», «маленькая сестра».', e: 'Adjectives match the gender too: «большой дом», «маленькая сестра».' } },
        { ru: 'Это мой телефон.', u: 'Bu mening telefonim.', e: 'This is my phone.', x: ['моя'] }
      ]
    },
    {
      id: 'u3', icon: '📍', title: { u: 'Qayerda?', e: 'Where is it?' },
      twin: { r: 'в / на + -е', z: '-da' },
      about: { u: '«Toshkentda», «ishda», «bozorda»', e: '“in Tashkent”, “at work”, “at the bazaar”' },
      words: [['где', 'qayerda', 'where'], ['живу', 'yashayman', 'I live'], ['работа', 'ish', 'work'], ['дома', 'uyda', 'at home'], ['рынок', 'bozor', 'market'], ['стол', 'stol', 'table'], ['сейчас', 'hozir', 'now'], ['метро', 'metro', 'metro']],
      s: [
        { ru: 'Где ты живёшь?', u: 'Qayerda yashaysan?', e: 'Where do you live?', x: ['Куда', 'живу'], alt: ['Ты где живёшь?'] },
        { ru: 'Я живу в Ташкент[е].', o: ['а', 'у'], u: 'Men Toshkentda yashayman.', e: 'I live in Tashkent.', x: ['на'],
          n: { u: '«-da» = «в/на» + so‘z oxiri «-е»: Toshkent-da → в Ташкент-е.', e: 'Uzbek «-da» = «в/на» + the ending «-е»: Toshkent-da → в Ташкент-е.' } },
        { ru: 'Мой брат в университет[е].', o: ['а', 'у'], u: 'Akam universitetda.', e: 'My brother is at the university.', x: ['на'] },
        { ru: 'Мама на работ[е].', o: ['а', 'у'], u: 'Onam ishda.', e: 'Mom is at work.', x: ['в'],
          n: { u: '«в» — ichida (shahar, bino), «на» — ustida yoki ish, bozor, maydon kabi joylarda: «на работе», «на рынке».', e: '«в» means inside (a city, a building); «на» means on, and is used for work, markets, squares: «на работе», «на рынке».' } },
        { ru: 'Я сейчас дома.', u: 'Men hozir uydaman.', e: 'I’m at home now.', x: ['дом', 'в'], alt: ['Сейчас я дома.', 'Я дома сейчас.'] },
        { ru: 'Мы на рынк[е].', o: ['а', 'у'], u: 'Biz bozordamiz.', e: 'We are at the market.', x: ['в'],
          n: { u: '«рынок» → «на рынке»: «о» tushib qoladi, xuddi o‘zbekcha «og‘iz → og‘zi» kabi.', e: '«рынок» → «на рынке»: the «о» drops out, like Uzbek «og‘iz → og‘zi».' } },
        { ru: 'Книга на стол[е].', o: ['а', 'у'], u: 'Kitob stol ustida.', e: 'The book is on the table.', x: ['в'] },
        { ru: 'Где метро?', u: 'Metro qayerda?', e: 'Where is the metro?', x: ['Куда'], alt: ['Метро где?'] },
        { ru: 'Метро на площад[и].', o: ['е', 'у'], u: 'Metro maydonda.', e: 'The metro is on the square.', x: ['в'],
          n: { u: '«-ь» bilan tugaydigan ayol rod so‘zlari «-и» oladi: «площадь → на площади».', e: 'Feminine words in «-ь» take «-и»: «площадь → на площади».' } },
        { ru: 'Ты в Самарканд[е]?', o: ['а', 'у'], u: 'Sen Samarqanddamisan?', e: 'Are you in Samarkand?', x: ['на'] }
      ]
    },
    {
      id: 'u4', icon: '❤️', title: { u: 'Kimni? Nimani?', e: 'Who and what you love' },
      twin: { r: '-а → -у', z: '-ni' },
      about: { u: '«musiqani yaxshi ko‘raman», «suv bering»', e: '“I love music”, “give me water”' },
      words: [['люблю', 'yaxshi ko‘raman', 'I love'], ['хочу', 'xohlayman', 'I want'], ['читаю', 'o‘qiyman', 'I read'], ['вижу', 'ko‘ryapman', 'I see'], ['чай', 'choy', 'tea'], ['вода', 'suv', 'water'], ['музыка', 'musiqa', 'music'], ['плов', 'osh', 'plov']],
      s: [
        { ru: 'Я люблю плов.', u: 'Men oshni yaxshi ko‘raman.', e: 'I love plov.', x: ['любишь', 'плова'],
          n: { u: 'Erkak rodidagi narsalar «-ni» bo‘lganda o‘zgarmaydi: плов, чай, фильм.', e: 'Masculine things don’t change as objects: плов, чай, фильм.' } },
        { ru: 'Я люблю музык[у].', o: ['а', 'е'], u: 'Men musiqani yaxshi ko‘raman.', e: 'I love music.',
          n: { u: '«-ni» — «-а» bilan tugaydigan so‘zlar «-у» oladi: музыка → музыку (musiqa → musiqani).', e: 'Uzbek «-ni»: words in «-а» switch to «-у»: музыка → музыку.' } },
        { ru: 'Я хочу чай.', u: 'Men choy xohlayman.', e: 'I want tea.', x: ['хочешь'] },
        { ru: 'Дайте, пожалуйста, вод[у].', o: ['а', 'е'], u: 'Iltimos, suv bering.', e: 'Give me water, please.', alt: ['Дайте воду, пожалуйста.'] },
        { ru: 'Я читаю книг[у].', o: ['а', 'е'], u: 'Men kitob o‘qiyapman.', e: 'I’m reading a book.', x: ['читаешь'] },
        { ru: 'Ты видишь машин[у]?', o: ['а', 'е'], u: 'Mashinani ko‘ryapsanmi?', e: 'Do you see the car?', x: ['вижу'] },
        { ru: 'Я знаю Анн[у].', o: ['а', 'е'], u: 'Men Annani taniyman.', e: 'I know Anna.', x: ['знаешь'] },
        { ru: 'Мы смотрим фильм.', u: 'Biz film ko‘ryapmiz.', e: 'We are watching a film.', x: ['смотрю', 'фильма'] },
        { ru: 'Я жду мам[у].', o: ['а', 'е'], u: 'Men onamni kutyapman.', e: 'I’m waiting for mom.' },
        { ru: 'Она любит Ташкент.', u: 'U (qiz) Toshkentni yaxshi ko‘radi.', e: 'She loves Tashkent.', x: ['люблю', 'Ташкенте'] }
      ]
    },
    {
      id: 'u5', icon: '🚕', title: { u: 'Qayerga?', e: 'Where to?' },
      twin: { r: 'в / на + -у', z: '-ga' },
      about: { u: '«maktabga», «uyga», «taksida»', e: '“to school”, “home”, “by taxi”' },
      words: [['куда', 'qayerga', 'where to'], ['иду', 'boryapman (piyoda)', 'I’m going (on foot)'], ['еду', 'boryapman (transportda)', 'I’m going (by transport)'], ['школа', 'maktab', 'school'], ['домой', 'uyga', 'home'], ['завтра', 'ertaga', 'tomorrow'], ['сегодня', 'bugun', 'today'], ['вокзал', 'vokzal', 'station']],
      s: [
        { ru: 'Куда ты идёшь?', u: 'Qayerga ketyapsan?', e: 'Where are you going?', x: ['Где', 'иду'], alt: ['Ты куда идёшь?'] },
        { ru: 'Я иду в университет.', u: 'Men universitetga ketyapman.', e: 'I’m going to the university.', x: ['университете'],
          n: { u: '«Где?» (qayerda) → «в университете», «Куда?» (qayerga) → «в университет». «-da» va «-ga» kabi.', e: '«Где?» (where) → «в университете»; «Куда?» (where to) → «в университет». Just like Uzbek «-da» and «-ga».' } },
        { ru: 'Я иду в школ[у].', o: ['е', 'а'], u: 'Men maktabga ketyapman.', e: 'I’m going to school.',
          n: { u: '«в школе» — maktabda, «в школу» — maktabga.', e: '«в школе» = at school, «в школу» = to school.' } },
        { ru: 'Мы едем на базар.', u: 'Biz bozorga ketyapmiz.', e: 'We are going to the bazaar.', x: ['базаре', 'идём'],
          n: { u: '«иду» — piyoda, «еду» — mashina, avtobus yoki metroda.', e: '«иду» is on foot, «еду» is by car, bus or metro.' } },
        { ru: 'Я иду домой.', u: 'Men uyga ketyapman.', e: 'I’m going home.', x: ['дома', 'дом'] },
        { ru: 'Завтра я еду в Самарканд.', u: 'Ertaga men Samarqandga boraman.', e: 'Tomorrow I’m going to Samarkand.', x: ['Самарканде'], alt: ['Я завтра еду в Самарканд.', 'Я еду в Самарканд завтра.'] },
        { ru: 'Мама едет на работ[у].', o: ['е', 'а'], u: 'Onam ishga ketyapti.', e: 'Mom is going to work.' },
        { ru: 'Отвезите меня на вокзал, пожалуйста.', u: 'Meni vokzalga olib boring, iltimos.', e: 'Take me to the station, please.', x: ['вокзале', 'я'] },
        { ru: 'Сегодня мы идём в кино.', u: 'Bugun biz kinoga boramiz.', e: 'Today we’re going to the cinema.', x: ['иду'], alt: ['Мы сегодня идём в кино.'] },
        { ru: 'Остановите здесь, пожалуйста.', u: 'Shu yerda to‘xtating, iltimos.', e: 'Stop here, please.', x: ['где'] }
      ]
    },
    {
      id: 'u6', icon: '🎒', title: { u: 'Menda bor', e: 'I have' },
      twin: { r: 'у меня есть', z: 'menda bor' },
      about: { u: '«Mening akam bor», «vaqtim yo‘q»', e: '“I have a brother”, “I have no time”' },
      words: [['у меня', 'menda', 'I have'], ['есть', 'bor', 'there is'], ['нет', 'yo‘q', 'there isn’t'], ['вопрос', 'savol', 'question'], ['время', 'vaqt', 'time'], ['машина', 'mashina', 'car'], ['телефон', 'telefon', 'phone'], ['деньги', 'pul', 'money']],
      s: [
        { ru: 'У меня есть брат.', u: 'Mening akam bor.', e: 'I have a brother.', x: ['Я', 'брата'],
          n: { u: 'O‘zbekcha «menda bor» = ruscha «у меня есть», so‘zma-so‘z bir xil!', e: 'Uzbek «menda bor» and Russian «у меня есть» are built the same way: “at me there is”.' } },
        { ru: 'У тебя есть сестра?', u: 'Opang bormi?', e: 'Do you have a sister?', x: ['ты', 'сестру'] },
        { ru: 'У меня есть вопрос.', u: 'Mening savolim bor.', e: 'I have a question.', x: ['Я', 'вопроса'] },
        { ru: 'У меня нет времени.', u: 'Vaqtim yo‘q.', e: 'I don’t have time.', x: ['время', 'есть'],
          n: { u: '«yo‘q» bo‘lganda so‘z shakli o‘zgaradi: время → нет времени, машина → нет машины.', e: 'After «нет» the word changes form: время → нет времени, машина → нет машины.' } },
        { ru: 'У меня нет машины.', u: 'Mashinam yo‘q.', e: 'I don’t have a car.', x: ['машина'] },
        { ru: 'У мамы есть телефон.', u: 'Onamning telefoni bor.', e: 'Mom has a phone.', x: ['мама'],
          n: { u: '«у мамы» — «onamda»: «мама → у мамы», xuddi «-ning/-da».', e: '«у мамы» = “at mom’s”: «мама → у мамы».' } },
        { ru: 'У нас есть время.', u: 'Vaqtimiz bor.', e: 'We have time.', x: ['мы', 'времени'] },
        { ru: 'У Димы есть машина.', u: 'Dimaning mashinasi bor.', e: 'Dima has a car.', x: ['Дима'] },
        { ru: 'У тебя есть деньги?', u: 'Puling bormi?', e: 'Do you have money?', x: ['ты'] }
      ]
    },
    {
      id: 'u7', icon: '🛒', title: { u: 'Raqamlar va narx', e: 'Numbers and prices' },
      twin: { r: 'два брата', z: 'ikkita aka' },
      about: { u: 'Bozorda: «Qancha turadi?», «arzonroq»', e: 'At the bazaar: “How much?”, “cheaper”' },
      words: [['один', 'bir', 'one'], ['два', 'ikki', 'two'], ['три', 'uch', 'three'], ['пять', 'besh', 'five'], ['десять', 'o‘n', 'ten'], ['сколько', 'qancha', 'how much'], ['дорого', 'qimmat', 'expensive'], ['хлеб', 'non', 'bread']],
      s: [
        { ru: 'Сколько стоит?', u: 'Qancha turadi?', e: 'How much is it?', x: ['Где', 'стоят'] },
        { ru: 'Сколько стоит хлеб?', u: 'Non qancha turadi?', e: 'How much is the bread?', x: ['хлеба'], alt: ['Хлеб сколько стоит?'] },
        { ru: 'Пять тысяч сумов.', u: 'Besh ming so‘m.', e: 'Five thousand sum.', x: ['тысячи'],
          n: { u: '5 dan boshlab so‘z ko‘plik shaklida keladi: «пять тысяч сумов». O‘zbekchada esa «besh ming so‘m» — o‘zgarmaydi.', e: 'From 5 up the noun takes a plural form: «пять тысяч сумов».' } },
        { ru: 'Дайте два яблока, пожалуйста.', u: 'Ikkita olma bering, iltimos.', e: 'Give me two apples, please.', x: ['яблоко', 'Дай'],
          n: { u: '2, 3, 4 dan keyin so‘z «-а/-и» oladi: два яблока, три брата.', e: 'After 2, 3, 4 the noun ends in «-а/-и»: два яблока, три брата.' } },
        { ru: 'Это дорого!', u: 'Bu qimmat!', e: 'That’s expensive!', x: ['дорогой'] },
        { ru: 'Можно дешевле?', u: 'Arzonroq bo‘ladimi?', e: 'Can it be cheaper?', x: ['дешёвый'] },
        { ru: 'Мне один кофе, пожалуйста.', u: 'Menga bitta kofe, iltimos.', e: 'One coffee for me, please.', x: ['Меня', 'одна'] },
        { ru: 'У меня три брата.', u: 'Mening uchta akam bor.', e: 'I have three brothers.', x: ['брат', 'братьев'] },
        { ru: 'Мне двадцать лет.', u: 'Men yigirma yoshdaman.', e: 'I’m twenty years old.', x: ['Меня', 'года'],
          n: { u: 'Yosh «мне» (menga) bilan aytiladi: «Мне двадцать лет» — so‘zma-so‘z «menga yigirma yil».', e: 'Age uses «мне» (to me): literally “to me twenty years”.' } }
      ]
    },
    {
      id: 'u8', icon: '☀️', title: { u: 'Har kuni', e: 'Every day' },
      twin: { r: 'работа-ю', z: 'ishlay-man' },
      about: { u: 'Fe’llar: «ishlayman», «o‘qiyman», «ichaman»', e: 'Verbs: I work, I study, I drink' },
      words: [['работаю', 'ishlayman', 'I work'], ['учусь', 'o‘qiyman', 'I study'], ['говорю', 'gapiraman', 'I speak'], ['делаешь', 'qilyapsan', 'you do'], ['утром', 'ertalab', 'in the morning'], ['вечером', 'kechqurun', 'in the evening'], ['часто', 'tez-tez', 'often'], ['каждый день', 'har kuni', 'every day']],
      s: [
        { ru: 'Что ты делаешь?', u: 'Nima qilyapsan?', e: 'What are you doing?', x: ['делаю', 'Кто'],
          n: { u: 'Fe’l oxiri kimligini ko‘rsatadi, xuddi o‘zbekchada: я -ю (-man), ты -ешь (-san), он -ет (-di), мы -ем (-miz), вы -ете (-siz), они -ют (-di).', e: 'The verb ending shows who: я -ю, ты -ешь, он -ет, мы -ем, вы -ете, они -ют — like Uzbek -man, -san, -di.' } },
        { ru: 'Я учусь в университете.', u: 'Men universitetda o‘qiyman.', e: 'I study at the university.', x: ['учишься', 'университет'] },
        { ru: 'Мой папа работает в банке.', u: 'Dadam bankda ishlaydi.', e: 'My dad works at a bank.', x: ['работаю', 'банк'] },
        { ru: 'Утром я пью чай.', u: 'Ertalab men choy ichaman.', e: 'In the morning I drink tea.', x: ['пьёшь', 'Вечером'], alt: ['Я утром пью чай.', 'Я пью чай утром.'] },
        { ru: 'Вечером мы смотрим кино.', u: 'Kechqurun biz kino ko‘ramiz.', e: 'In the evening we watch a film.', x: ['смотрю', 'Утром'], alt: ['Мы вечером смотрим кино.', 'Мы смотрим кино вечером.'] },
        { ru: 'Ты часто говоришь по-русски?', u: 'Sen tez-tez ruscha gapirasanmi?', e: 'Do you often speak Russian?', x: ['говорю'] },
        { ru: 'Каждый день я учу новые слова.', u: 'Har kuni men yangi so‘zlarni o‘rganaman.', e: 'Every day I learn new words.', x: ['учишь', 'новое'], alt: ['Я каждый день учу новые слова.'] },
        { ru: 'Они живут в Ташкенте.', u: 'Ular Toshkentda yashashadi.', e: 'They live in Tashkent.', x: ['живёт', 'Ташкент'] },
        { ru: 'Я работаю дома.', u: 'Men uyda ishlayman.', e: 'I work from home.', x: ['работает', 'дом'], alt: ['Я дома работаю.'] }
      ]
    }
  ]
};
