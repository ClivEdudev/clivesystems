from lib import *

# product facts shared by the orbit page, product pages and comparison table: (en, uz, ru)
PD = {
 'vaqt': {
  'tag': ('Focus garden & time tracker', 'Fokus bog‘i va vaqt hisoblagichi', 'Сад фокуса и трекер времени'),
  'short': ('Focus sessions grow an Uzbek garden: 34 plants, a bazaar, levels, daily quests and 57 awards. Works offline.', 'Fokus sessiyalari o‘zbek bog‘ini o‘stiradi: 34 ta o‘simlik, bozor, darajalar, kunlik topshiriqlar va 57 ta yutuq. Oflayn ishlaydi.', 'Сессии фокуса растят узбекский сад: 34 растения, базар, уровни, ежедневные задания и 57 наград. Работает офлайн.'),
  'for': ('Anyone who wants to focus: students, teachers, makers', 'Diqqatini jamlamoqchi bo‘lgan har kim: o‘quvchilar, o‘qituvchilar, ijodkorlar', 'Всем, кто хочет сосредоточиться: ученикам, учителям, авторам'),
  'on': ('Any browser · installable · offline', 'Istalgan brauzer · o‘rnatiladi · oflayn', 'Любой браузер · устанавливается · офлайн'),
  'langs': ('English, Uzbek, Russian', 'Ingliz, o‘zbek, rus', 'Английский, узбекский, русский'),
  'price': ('Free', 'Bepul', 'Бесплатно'),
  'sign': ('None needed · optional sync code', 'Kerak emas · ixtiyoriy sinxron kod', 'Не нужен · по желанию код синхронизации'),
 },
 'gap': {
  'tag': ('Russian, built sentence by sentence', 'Rus tili, gapma-gap', 'Русский, фраза за фразой'),
  'short': ('Short daily lessons where you build Russian sentences from word tiles and pick the right endings. Every rule is shown next to its Uzbek twin: -da, -ni, -ga, menda bor.', 'Qisqa kunlik darslar: ruscha gaplarni so‘z plitkalaridan yig‘asiz va to‘g‘ri qo‘shimchani tanlaysiz. Har bir qoida o‘zbekcha egizagi bilan: -da, -ni, -ga, menda bor.', 'Короткие ежедневные уроки: собираете русские фразы из плиток и выбираете окончания. Каждое правило — рядом с узбекским близнецом: -da, -ni, -ga, menda bor.'),
  'for': ('Uzbek speakers who understand some Russian but freeze when they have to answer', 'Rus tilini biroz tushunadigan, lekin javob berishda qotib qoladigan o‘zbekzabonlar', 'Узбекоговорящим, которые немного понимают по-русски, но теряются, когда надо ответить'),
  'on': ('Any browser · installable · offline', 'Istalgan brauzer · o‘rnatiladi · oflayn', 'Любой браузер · устанавливается · офлайн'),
  'langs': ('Russian, explained in Uzbek or English', 'Rus tili, o‘zbekcha yoki inglizcha tushuntirish bilan', 'Русский с объяснениями на узбекском или английском'),
  'price': ('Free', 'Bepul', 'Бесплатно'),
  'sign': ('None needed · c-ID to sync', 'Kerak emas · sinxron uchun c-ID', 'Не нужен · c-ID для синхронизации'),
 },
 'hisob': {
  'tag': ('Maths you can touch', 'Qo‘l bilan his qilinadigan matematika', 'Математика, которую можно потрогать'),
  'short': ('Drag a pin along the number line, balance an equation on real scales, shade fractions, build the daily target from six tiles. Every wrong answer comes with its worked solution.', 'Pinni sonlar o‘qida suring, tenglamani tarozida muvozanatlang, kasrni bo‘yang, kunlik nishonni oltita plitkadan yasang. Har bir xato javob yechimi bilan keladi.', 'Двигайте булавку по числовой прямой, уравновешивайте уравнение на весах, закрашивайте дроби, собирайте цель дня из шести плиток. Каждый неверный ответ — с решением.'),
  'for': ('School students and anyone who wants their maths back: from adding to equations', 'Maktab o‘quvchilari va matematikani qayta tiklamoqchi bo‘lgan har kim: qo‘shishdan tenglamalargacha', 'Школьникам и всем, кто хочет вернуть математику: от сложения до уравнений'),
  'on': ('Any browser · installable · offline', 'Istalgan brauzer · o‘rnatiladi · oflayn', 'Любой браузер · устанавливается · офлайн'),
  'langs': ('Uzbek, English, Russian', 'O‘zbek, ingliz, rus', 'Узбекский, английский, русский'),
  'price': ('Free', 'Bepul', 'Бесплатно'),
  'sign': ('None needed · c-ID to sync', 'Kerak emas · sinxron uchun c-ID', 'Не нужен · c-ID для синхронизации'),
 },
 'shaxmat': {
  'tag': ('Chess, beautifully', 'Chiroyli shaxmat', 'Шахматы, красиво'),
  'short': ('Play eight bots, from a kitten to Ulugh Beg, a friend on the same phone, or anyone in a Clivo chat. Daily puzzles, a review that grades every move, and piece sets and boards to buy with the coins you win.', 'Mushukdan Ulug‘bekkacha sakkizta bot, bitta telefonda do‘st yoki Clivo chatidagi istalgan kishi bilan o‘ynang. Kunlik jumboqlar, har bir yurishni baholaydigan tahlil va yutgan tangalaringizga olinadigan donalar va taxtalar.', 'Играйте с восемью ботами — от котёнка до Улугбека, с другом на одном телефоне или с кем угодно в чате Clivo. Задачи дня, разбор с оценкой каждого хода и наборы фигур и досок за выигранные монеты.'),
  'for': ('Anyone who plays chess or wants to start: beginners to club players', 'Shaxmat o‘ynaydigan yoki boshlamoqchi bo‘lgan har kim: yangi boshlovchidan klub o‘yinchisigacha', 'Всем, кто играет в шахматы или хочет начать: от новичков до клубных игроков'),
  'on': ('Any browser · installable · bots and puzzles offline', 'Istalgan brauzer · o‘rnatiladi · botlar va jumboqlar oflayn', 'Любой браузер · устанавливается · боты и задачи офлайн'),
  'langs': ('Uzbek, English, Russian', 'O‘zbek, ingliz, rus', 'Узбекский, английский, русский'),
  'price': ('Free', 'Bepul', 'Бесплатно'),
  'sign': ('None needed · c-ID to play online and sync', 'Kerak emas · onlayn o‘yin va sinxron uchun c-ID', 'Не нужен · c-ID для игры онлайн и синхронизации'),
 },
 'ustaxona': {
  'tag': ('Learn the web by building it', 'Vebni qurib o‘rganing', 'Учите веб, создавая его'),
  'short': ('A workshop on a street of real shops. A teahouse, a bakery, a barber and five more order websites from you; you write the HTML and CSS while their sketch sits on top of your page, and you get paid in so‘m when it matches. Tap anything on the page to see its code, drag numbers to change them, and graduate with a portfolio.', 'Haqiqiy do‘konlar ko‘chasidagi ustaxona. Choyxona, novvoyxona, sartarosh va yana beshta do‘kon sizdan sayt buyuradi; siz HTML va CSS yozasiz, ularning eskizi sahifangiz ustida turadi va mos kelganda so‘mda haq olasiz. Sahifadagi istalgan narsani bosib kodini ko‘ring, sonlarni surib o‘zgartiring va portfolio bilan bitiring.', 'Мастерская на улице настоящих лавок. Чайхана, пекарня, барбершоп и ещё пять заказывают у вас сайты; вы пишете HTML и CSS, их эскиз лежит поверх вашей страницы, и когда совпадёт — получаете оплату в сумах. Нажмите на что угодно на странице, чтобы увидеть код, тяните числа, чтобы менять их, и выпускайтесь с портфолио.'),
  'for': ('Complete beginners who want to make websites, from the first tag to a responsive site of their own', 'Sayt yaratmoqchi bo‘lgan mutlaq yangi boshlovchilar: birinchi tegdan o‘z moslashuvchan saytigacha', 'Полным новичкам, которые хотят делать сайты: от первого тега до своего адаптивного сайта'),
  'on': ('Any browser · laptop or phone · installable · offline', 'Istalgan brauzer · noutbuk yoki telefon · o‘rnatiladi · oflayn', 'Любой браузер · ноутбук или телефон · устанавливается · офлайн'),
  'langs': ('Uzbek, English, Russian', 'O‘zbek, ingliz, rus', 'Узбекский, английский, русский'),
  'price': ('Free', 'Bepul', 'Бесплатно'),
  'sign': ('None needed · c-ID to sync', 'Kerak emas · sinxron uchun c-ID', 'Не нужен · c-ID для синхронизации'),
 },
 'clivo': {
  'tag': ('The messenger of the orbit', 'Orbitaning messenjeri', 'Мессенджер орбиты'),
  'short': ('The messenger of the orbit, built for people who learn: voice calls and live lessons with a shared desk that works on slow internet, a status that follows your Vaqt focus and holds notifications until you are done, questions that get marked answers and helpers who earn thanks, shared checklists, events that land in Reja, Hisob maths challenges, tap-a-word translation into your word bank, and catch-up cards for busy chats.', 'O‘rganadiganlar uchun qurilgan orbita messenjeri: ovozli qo‘ng‘iroqlar va sekin internetda ham ishlaydigan umumiy doskali jonli darslar, Vaqt fokusiga ergashadigan va siz tugatguningizcha bildirishnomalarni ushlab turadigan holat, javobi belgilanadigan savollar va rahmat oladigan yordamchilar, umumiy ro‘yxatlar, Reja’ga tushadigan tadbirlar, Hisob bellashuvlari, so‘zni bosib tarjima qilish va so‘zlar daftariga saqlash hamda gavjum chatlar uchun «siz yo‘qligingizda» kartasi.', 'Мессенджер орбиты для тех, кто учится: голосовые звонки и живые уроки с общей доской, которая работает и на медленном интернете, статус, который следует за фокусом в Vaqt и придерживает уведомления, вопросы с отмеченными ответами и помощники, которым говорят спасибо, общие списки, события прямо в Reja, задачи Hisob, перевод слова по нажатию в ваш словарь и сводка «пока вас не было» для шумных чатов.'),
  'for': ('Everyone in the orbit: my students, learners of English, Russian and German, Vaqt gardeners', 'Orbitadagi hamma: o‘quvchilarim, ingliz, rus va nemis tilini o‘rganuvchilar, Vaqt bog‘bonlari', 'Всем в орбите: моим ученикам, тем, кто учит английский, русский и немецкий, садовникам Vaqt'),
  'on': ('Any browser · installable', 'Istalgan brauzer · o‘rnatiladi', 'Любой браузер · устанавливается'),
  'langs': ('Uzbek, English, Russian', 'O‘zbek, ingliz, rus', 'Узбекский, английский, русский'),
  'price': ('Free', 'Bepul', 'Бесплатно'),
  'sign': ('c-ID', 'c-ID', 'c-ID'),
 },
 'class': {
  'tag': ('The live classroom', 'Jonli sinfxona', 'Живой класс'),
  'short': ('My students’ site at clivedu.me: each lesson opens on their phones while it plays on the smart board.', 'O‘quvchilarimning clivedu.me’dagi sayti: har bir dars aqlli doskada ko‘rsatilayotganda telefonlarida ochiladi.', 'Сайт моих учеников на clivedu.me: каждый урок открывается у них на телефонах, пока идёт на интерактивной доске.'),
  'for': ('My two English groups', 'Mening ikki ingliz tili guruhim', 'Мои две группы английского'),
  'on': ('Phones in class · smart board', 'Darsda telefonlar · aqlli doska', 'Телефоны на уроке · интерактивная доска'),
  'langs': ('English with Uzbek translations', 'Ingliz tili, o‘zbekcha tarjimalar bilan', 'Английский с переводом на узбекский'),
  'price': ('Free for my students', 'O‘quvchilarim uchun bepul', 'Бесплатно для моих учеников'),
  'sign': ('Telegram', 'Telegram', 'Telegram'),
 },
 'sprachwerk': {
  'tag': ('German, engineered', 'Nemis tili, puxta qurilgan', 'Немецкий, собранный как механизм'),
  'short': ('My German-learning app: Linie A1, slide lessons, Berlin Missions, Shadow Studio, Memory Galaxy.', 'Nemis tilini o‘rganish ilovam: Linie A1, slayd darslar, Berlin Missions, Shadow Studio, Memory Galaxy.', 'Моё приложение для немецкого: Linie A1, уроки-слайды, Berlin Missions, Shadow Studio, Memory Galaxy.'),
  'for': ('Self-learners of German, starting with me', 'Nemis tilini mustaqil o‘rganuvchilar, mendan boshlab', 'Тем, кто учит немецкий сам, начиная с меня'),
  'on': ('Any browser · installable · offline', 'Istalgan brauzer · o‘rnatiladi · oflayn', 'Любой браузер · устанавливается · офлайн'),
  'langs': ('German, explained in English', 'Nemis tili, inglizcha tushuntirish bilan', 'Немецкий с объяснениями на английском'),
  'price': ('Free', 'Bepul', 'Бесплатно'),
  'sign': ('Optional Google sign-in', 'Ixtiyoriy Google orqali kirish', 'Вход через Google по желанию'),
 },
 'reja': {
  'tag': ('Study & life planner', 'O‘qish va hayot rejalashtirgichi', 'Планировщик учёбы и жизни'),
  'short': ('My university week in one calendar: classes by pair, A and B weeks, deadlines with files, notes during class, and reminders. Hold and drag a class to move it.', 'Universitet haftam bitta taqvimda: juftliklar bo‘yicha darslar, A va B haftalar, fayl biriktirilgan muddatlar, dars paytidagi qaydlar va eslatmalar. Darsni bosib turing va surib ko‘chiring.', 'Моя учебная неделя в одном календаре: пары, недели A и B, дедлайны с файлами, заметки на паре и напоминания. Зажмите пару и перетащите, чтобы перенести.'),
  'for': ('Students who juggle classes, assignments and life, starting with me', 'Darslar, topshiriqlar va hayotni birga olib boradigan talabalar, mendan boshlab', 'Студентам, которые совмещают пары, задания и жизнь, начиная с меня'),
  'on': ('Any browser · installable · offline', 'Istalgan brauzer · o‘rnatiladi · oflayn', 'Любой браузер · устанавливается · офлайн'),
  'langs': ('English, with Uzbek subject names', 'Ingliz tili, fanlar nomi o‘zbekcha', 'Английский, названия предметов на узбекском'),
  'price': ('Free', 'Bepul', 'Бесплатно'),
  'sign': ('None · saves in the browser', 'Kerak emas · brauzerda saqlanadi', 'Не нужен · сохраняет в браузере'),
 },
}

def pd(pid, field, tag='span', cls=''):
    en, uz, ru = PD[pid][field]
    return T(f'pd.{pid}.{field}', en, uz, ru, tag=tag, cls=cls)

def P(pid):
    return [p for p in PRODUCTS if p['id'] == pid][0]
