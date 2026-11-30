/* Reja in Uzbek and Russian.
   English stays the source. This file holds the translations and a small translator that keeps whatever is
   on screen in the chosen language: phrases are looked up as they appear (text, placeholders, tooltips),
   labels joined with " · " are translated part by part, and phrases with numbers go through patterns.
   Your own content (assignment titles, notes, events, goals, file names) is never touched.
   The language is shared with the rest of Clive (clive.settings.lang). */
(function () {
  'use strict';
  /* en: [uz, ru] */
  var D = {
    'A heads-up so you are never late.': ['Kechikmaslik uchun oldindan eslatma.', 'Напоминание заранее, чтобы не опаздывать.'],
    'Add': ['Qo‘shish', 'Добавить'],
    'Add (N)': ['Qo‘shish (N)', 'Добавить (N)'],
    'Add an event or an assignment with the + button.': ['+ tugmasi bilan tadbir yoki topshiriq qo‘shing.', 'Добавьте событие или задание кнопкой +.'],
    'Add assignment': ['Topshiriq qo‘shish', 'Добавить задание'],
    'Add class': ['Dars qo‘shish', 'Добавить пару'],
    'Add one with its deadline, reminders and files, or take a homework note during class.': ['Muddati, eslatmalari va fayllari bilan qo‘shing yoki dars paytida uy vazifasini yozib oling.', 'Добавьте задание со сроком, напоминаниями и файлами или запишите домашку прямо на паре.'],
    'Add your first assignment with the + button.': ['Birinchi topshiriqni + tugmasi bilan qo‘shing.', 'Добавьте первое задание кнопкой +.'],
    'Added to your calendar': ['Taqvimingizga qo‘shildi', 'Добавлено в календарь'],
    'Agenda': ['Ro‘yxat', 'Список'],
    'All': ['Hammasi', 'Все'],
    'All files': ['Barcha fayllar', 'Все файлы'],
    'All subjects': ['Barcha fanlar', 'Все предметы'],
    'Allow notifications': ['Bildirishnomalarga ruxsat berish', 'Разрешить уведомления'],
    'Anything the teacher said that you should not forget…': ['O‘qituvchi aytgan, unutmaslik kerak bo‘lgan gaplar…', 'Всё, что сказал преподаватель и что нельзя забыть…'],
    'Appearance': ['Ko‘rinish', 'Внешний вид'],
    'Assignment': ['Topshiriq', 'Задание'],
    'Assignment added': ['Topshiriq qo‘shildi', 'Задание добавлено'],
    'Assignment deleted': ['Topshiriq o‘chirildi', 'Задание удалено'],
    'Assignments': ['Topshiriqlar', 'Задания'],
    'At deadline': ['Muddat vaqtida', 'В момент срока'],
    'At start': ['Boshlanishida', 'В начале'],
    'Backup': ['Zaxira nusxa', 'Резервная копия'],
    'Backup restored': ['Zaxira nusxa tiklandi', 'Копия восстановлена'],
    'Before each class': ['Har bir darsdan oldin', 'Перед каждой парой'],
    'Blocked in your browser settings for this site.': ['Bu sayt uchun brauzer sozlamalarida bloklangan.', 'Заблокировано в настройках браузера для этого сайта.'],
    'Browser notifications': ['Brauzer bildirishnomalari', 'Уведомления браузера'],
    'Calendar': ['Taqvim', 'Календарь'],
    'Cancel': ['Bekor qilish', 'Отмена'],
    'Cancelled this time': ['Bu safar bekor qilingan', 'В этот раз отменена'],
    'Category': ['Turkum', 'Категория'],
    'Class removed': ['Dars olib tashlandi', 'Пара удалена'],
    'Class times': ['Dars vaqtlari', 'Время пар'],
    'Class times updated': ['Dars vaqtlari yangilandi', 'Время пар обновлено'],
    'Classes repeat until': ['Darslar shu sanagacha takrorlanadi', 'Пары повторяются до'],
    'Close': ['Yopish', 'Закрыть'],
    'Colour': ['Rang', 'Цвет'],
    'Could not save: browser storage is full.': ['Saqlab bo‘lmadi: brauzer xotirasi to‘la.', 'Не удалось сохранить: хранилище браузера заполнено.'],
    'Dark': ['Qorong‘i', 'Тёмная'],
    'Date': ['Sana', 'Дата'],
    'Day': ['Kun', 'День'],
    'Deadline': ['Muddat', 'Срок'],
    'Deadlines': ['Muddatlar', 'Сроки'],
    'Delete': ['O‘chirish', 'Удалить'],
    'Delete note': ['Qaydni o‘chirish', 'Удалить заметку'],
    'Does not repeat': ['Takrorlanmaydi', 'Не повторяется'],
    'Doing': ['Jarayonda', 'В работе'],
    'Done': ['Bajarildi', 'Готово'],
    'Download backup': ['Zaxira nusxani yuklab olish', 'Скачать копию'],
    'Drop files here': ['Fayllarni shu yerga tashlang', 'Перетащите файлы сюда'],
    'Due': ['Muddat', 'Срок'],
    'Due soon': ['Muddati yaqin', 'Скоро срок'],
    'Edit class': ['Darsni tahrirlash', 'Изменить пару'],
    'Ends': ['Tugashi', 'Конец'],
    'Erase': ['O‘chirib tashlash', 'Стереть'],
    'Erase all plans, notes and attached files in this browser? This cannot be undone.': ['Shu brauzerdagi barcha rejalar, qaydlar va biriktirilgan fayllar o‘chirilsinmi? Buni qaytarib bo‘lmaydi.', 'Стереть все планы, заметки и прикреплённые файлы в этом браузере? Это нельзя отменить.'],
    'Erase plans, notes and files in this browser.': ['Shu brauzerdagi rejalar, qaydlar va fayllarni o‘chirish.', 'Стереть планы, заметки и файлы в этом браузере.'],
    'Essay': ['Insho', 'Эссе'],
    'Event': ['Tadbir', 'Событие'],
    'Event deleted': ['Tadbir o‘chirildi', 'Событие удалено'],
    'Every day': ['Har kuni', 'Каждый день'],
    'Every week': ['Har hafta', 'Каждую неделю'],
    'Every week from now on': ['Bundan buyon har hafta', 'Каждую неделю с этого момента'],
    'Everything stays in this browser. Download a backup now and then, especially before clearing browser data. Files are not inside the backup; keep the originals too.': ['Hammasi shu brauzerda saqlanadi. Vaqti-vaqti bilan, ayniqsa brauzer ma’lumotlarini tozalashdan oldin, zaxira nusxa yuklab oling. Fayllar zaxiraga kirmaydi, asl nusxalarini ham saqlang.', 'Всё хранится в этом браузере. Время от времени скачивайте копию, особенно перед очисткой данных браузера. Файлы в копию не входят, храните оригиналы.'],
    'Export to calendar (.ics)': ['Taqvimga eksport (.ics)', 'Экспорт в календарь (.ics)'],
    'Export your classes and deadlines to your phone’s calendar (Google Calendar, Apple Calendar, Outlook). Its alarms ring even when the browser is closed. Export again after adding new deadlines.': ['Darslar va muddatlarni telefon taqvimiga eksport qiling (Google Calendar, Apple Calendar, Outlook). Uning signallari brauzer yopiq bo‘lsa ham chalinadi. Yangi muddat qo‘shgach, qayta eksport qiling.', 'Экспортируйте пары и сроки в календарь телефона (Google Календарь, Apple Календарь, Outlook). Его будильники звонят, даже когда браузер закрыт. После новых сроков экспортируйте снова.'],
    'Extra lesson': ['Qo‘shimcha dars', 'Доп. занятие'],
    'Extra lesson added to your calendar': ['Qo‘shimcha dars taqvimga qo‘shildi', 'Доп. занятие добавлено в календарь'],
    'Files (any type, up to 60 MB each)': ['Fayllar (har qanday turdagi, har biri 60 MB gacha)', 'Файлы (любые, до 60 МБ каждый)'],
    'Files you attach to assignments collect here.': ['Topshiriqlarga biriktirgan fayllaringiz shu yerda to‘planadi.', 'Файлы из заданий собираются здесь.'],
    'Firefox can’t install websites as apps. Open this page in Chrome, Edge or Safari to install it.': ['Firefox saytlarni ilova sifatida o‘rnata olmaydi. O‘rnatish uchun sahifani Chrome, Edge yoki Safari’da oching.', 'Firefox не умеет устанавливать сайты как приложения. Откройте страницу в Chrome, Edge или Safari.'],
    'Open this page in Safari.': ['Bu sahifani Safari’da oching.', 'Откройте эту страницу в Safari.'],
    'Tap the Share button: the square with an arrow pointing up.': ['Ulashish tugmasini bosing: yuqoriga strelkali kvadrat.', 'Нажмите «Поделиться»: квадрат со стрелкой вверх.'],
    'Choose “Add to Home Screen”, then tap “Add”.': ['“Ekranga qo‘shish”ni tanlang, so‘ng “Qo‘shish”ni bosing.', 'Выберите «На экран “Домой”», затем «Добавить».'],
    'Open your browser’s menu (⋮ or ⋯).': ['Brauzer menyusini oching (⋮ yoki ⋯).', 'Откройте меню браузера (⋮ или ⋯).'],
    'Choose “Install app” or “Add to Home screen”.': ['“Ilovani o‘rnatish” yoki “Bosh ekranga qo‘shish”ni tanlang.', 'Выберите «Установить приложение» или «Добавить на главный экран».'],
    'Install Reja': ['Reja’ni o‘rnatish', 'Установить Reja'],
    'Reja opens like an app, straight to today’s classes, and works offline. It gets its own icon, separate from Clive.': ['Reja ilova kabi to‘g‘ridan-to‘g‘ri bugungi darslarga ochiladi va internetsiz ishlaydi. Uning Clive’dan alohida o‘z belgisi bo‘ladi.', 'Reja открывается как приложение, сразу на сегодняшних парах, и работает без интернета. У неё своя иконка, отдельно от Clive.'],
    'Reja is installed. You’ll find it with your other apps.': ['Reja o‘rnatildi. Uni boshqa ilovalaringiz orasida topasiz.', 'Reja установлена. Найдёте её среди других приложений.'],
    'From': ['Qachondan', 'С'],
    'To': ['Qachongacha', 'До'],
    'Good morning.': ['Xayrli tong.', 'Доброе утро.'],
    'Good afternoon.': ['Xayrli kun.', 'Добрый день.'],
    'Good evening.': ['Xayrli kech.', 'Добрый вечер.'],
    'Good night.': ['Xayrli tun.', 'Доброй ночи.'],
    'Health': ['Salomatlik', 'Здоровье'],
    'High': ['Yuqori', 'Высокий'],
    'Homework': ['Uy vazifasi', 'Домашнее задание'],
    'Homework saved with a deadline': ['Uy vazifasi muddat bilan saqlandi', 'Домашнее задание сохранено со сроком'],
    'ICT lecture on Thu': ['Payshanba: AKT ma’ruzasi', 'Лекция по ИКТ в чт'],
    'In a week': ['Bir haftadan keyin', 'Через неделю'],
    'In progress': ['Jarayonda', 'В работе'],
    'Kind': ['Turi', 'Вид'],
    'Laboratory': ['Laboratoriya', 'Лабораторная'],
    'Later': ['Keyinroq', 'Позже'],
    'Lecture': ['Ma’ruza', 'Лекция'],
    'Life': ['Hayot', 'Жизнь'],
    'Light': ['Yorug‘', 'Светлая'],
    'Light or dark': ['Yorug‘ yoki qorong‘i', 'Светлая или тёмная'],
    'Language': ['Til', 'Язык'],
    'Link to a subject (optional)': ['Fanga bog‘lash (ixtiyoriy)', 'Привязать к предмету (необязательно)'],
    'Linked to the class happening now.': ['Hozir ketayotgan darsga bog‘langan.', 'Привязано к текущей паре.'],
    'Low': ['Past', 'Низкий'],
    'Mark done': ['Bajarildi deb belgilash', 'Отметить выполненным'],
    'Month': ['Oy', 'Месяц'],
    'Move this class?': ['Bu dars ko‘chirilsinmi?', 'Перенести эту пару?'],
    'Moved class removed': ['Ko‘chirilgan dars olib tashlandi', 'Перенесённая пара удалена'],
    'Moved here this time': ['Bu safar shu yerga ko‘chirilgan', 'В этот раз перенесена сюда'],
    'Name': ['Nomi', 'Название'],
    'New assignment': ['Yangi topshiriq', 'Новое задание'],
    'New event': ['Yangi tadbir', 'Новое событие'],
    'New note': ['Yangi qayd', 'Новая заметка'],
    'Next': ['Keyingi', 'Следующее'],
    'Next class': ['Keyingi dars', 'Следующая пара'],
    'Next 3 weeks': ['Keyingi 3 hafta', 'Ближайшие 3 недели'],
    'No assignments yet.': ['Hali topshiriqlar yo‘q.', 'Заданий пока нет.'],
    'No class soon': ['Yaqin orada dars yo‘q', 'Пар скоро нет'],
    'No classes or events today.': ['Bugun dars ham, tadbir ham yo‘q.', 'Сегодня нет ни пар, ни событий.'],
    'No classes today.': ['Bugun dars yo‘q.', 'Сегодня пар нет.'],
    'No classes. Pick a few things that make you better and tick them off.': ['Dars yo‘q. Sizni yaxshiroq qiladigan bir nechta ishni tanlang va bajaring.', 'Пар нет. Выберите пару дел, которые делают вас лучше, и отметьте их.'],
    'No deadline': ['Muddatsiz', 'Без срока'],
    'no deadline': ['muddatsiz', 'без срока'],
    'No matches': ['Hech narsa topilmadi', 'Ничего не найдено'],
    'No notes yet.': ['Hali qaydlar yo‘q.', 'Заметок пока нет.'],
    'None': ['Yo‘q', 'Нет'],
    'None. Nice.': ['Yo‘q. Zo‘r.', 'Нет. Отлично.'],
    'Normal': ['Oddiy', 'Обычный'],
    'Note': ['Qayd', 'Заметка'],
    'Note deleted': ['Qayd o‘chirildi', 'Заметка удалена'],
    'Note saved': ['Qayd saqlandi', 'Заметка сохранена'],
    'Note:': ['Qayd:', 'Заметка:'],
    'Notes': ['Qaydlar', 'Заметки'],
    'Notes from this class': ['Shu darsdagi qaydlar', 'Заметки с этой пары'],
    'Notes you take during class show up here.': ['Dars paytida yozgan qaydlaringiz shu yerda chiqadi.', 'Здесь появятся заметки, сделанные на парах.'],
    'Nothing due in the next 7 days.': ['Keyingi 7 kunda muddat yo‘q.', 'В ближайшие 7 дней сроков нет.'],
    'Nothing due in the next 7 days. Add your first assignment with the + button.': ['Keyingi 7 kunda muddat yo‘q. Birinchi topshiriqni + tugmasi bilan qo‘shing.', 'В ближайшие 7 дней сроков нет. Добавьте первое задание кнопкой +.'],
    'Nothing scheduled ahead.': ['Oldinda hech narsa rejalashtirilmagan.', 'Впереди ничего не запланировано.'],
    'Notifications are blocked for this site in your browser settings.': ['Brauzer sozlamalarida bu sayt uchun bildirishnomalar bloklangan.', 'Уведомления для этого сайта заблокированы в настройках браузера.'],
    'Notifications are on': ['Bildirishnomalar yoqildi', 'Уведомления включены'],
    'Notifications were not allowed.': ['Bildirishnomalarga ruxsat berilmadi.', 'Уведомления не разрешены.'],
    'Now': ['Hozir', 'Сейчас'],
    '● Now': ['● Hozir', '● Сейчас'],
    'Off': ['O‘chiq', 'Выкл.'],
    'On. Reminders pop up while Reja is open or installed.': ['Yoqilgan. Eslatmalar Reja ochiq yoki o‘rnatilgan bo‘lsa chiqadi.', 'Включено. Напоминания приходят, пока Reja открыта или установлена.'],
    'Only this time': ['Faqat bu safar', 'Только в этот раз'],
    'Open': ['Ochish', 'Открыть'],
    'Open assignments': ['Ochiq topshiriqlar', 'Открытые задания'],
    'Overdue': ['Muddati o‘tgan', 'Просрочено'],
    'overdue': ['muddati o‘tgan', 'просрочено'],
    'PDF, Word, PowerPoint, Excel, images, audio, video, ZIP…': ['PDF, Word, PowerPoint, Excel, rasmlar, audio, video, ZIP…', 'PDF, Word, PowerPoint, Excel, изображения, аудио, видео, ZIP…'],
    'Pair': ['Para', 'Пара'],
    'Personal': ['Shaxsiy', 'Личное'],
    'Presentation': ['Taqdimot', 'Презентация'],
    'Press and hold a class or event, then drag it to move it. Tap an empty slot to add an event. Solid = lecture, stripes = seminar, dots = laboratory, red flags = deadlines.': ['Darsni yoki tadbirni bosib turing va ko‘chirish uchun suring. Bo‘sh joyni bossangiz, tadbir qo‘shiladi. To‘liq rang — ma’ruza, chiziqlar — seminar, nuqtalar — laboratoriya, qizil bayroqlar — muddatlar.', 'Нажмите и удерживайте пару или событие, затем перетащите. Нажмите на пустое место, чтобы добавить событие. Сплошной цвет — лекция, полосы — семинар, точки — лабораторная, красные флажки — сроки.'],
    'Press and hold a class, then drag it to another day or pair. Tap a class to edit it, or an empty cell to add one. Week A has the Thursday ICT lecture.': ['Darsni bosib turing va boshqa kun yoki paraga suring. Tahrirlash uchun darsni, yangisini qo‘shish uchun bo‘sh katakni bosing. A haftada payshanba kuni AKT ma’ruzasi bor.', 'Нажмите и удерживайте пару, затем перетащите на другой день или пару. Нажмите на пару, чтобы изменить её, или на пустую клетку, чтобы добавить. На неделе A есть лекция по ИКТ в четверг.'],
    'Previous': ['Oldingi', 'Назад'],
    'Priority': ['Muhimlik', 'Приоритет'],
    'Project': ['Loyiha', 'Проект'],
    'Quick note for this class': ['Shu dars uchun tezkor qayd', 'Быстрая заметка к этой паре'],
    'Reading': ['O‘qish', 'Чтение'],
    'Recent notes': ['So‘nggi qaydlar', 'Последние заметки'],
    'Reja home': ['Reja bosh sahifasi', 'Главная Reja'],
    'Reja is fresh again': ['Reja yana toza', 'Reja снова чистая'],
    'Reja test': ['Reja sinovi', 'Проверка Reja'],
    'Remind me': ['Eslatish', 'Напомнить'],
    'Remind me before the deadline': ['Muddatdan oldin eslatish', 'Напомнить до срока'],
    'Reminders': ['Eslatmalar', 'Напоминания'],
    'Reminders on your phone, even when Reja is closed': ['Reja yopiq bo‘lsa ham telefoningizda eslatmalar', 'Напоминания на телефоне, даже когда Reja закрыта'],
    'Reminders work. You will get one like this before each deadline.': ['Eslatmalar ishlayapti. Har bir muddatdan oldin shunday xabar olasiz.', 'Напоминания работают. Такое придёт перед каждым сроком.'],
    'Remove': ['Olib tashlash', 'Убрать'],
    'Repeat': ['Takrorlash', 'Повтор'],
    'Requirements, pages, links, what the teacher said…': ['Talablar, sahifalar, havolalar, o‘qituvchi aytganlari…', 'Требования, страницы, ссылки, что сказал преподаватель…'],
    'Restore backup': ['Zaxirani tiklash', 'Восстановить копию'],
    'Restore class': ['Darsni qaytarish', 'Вернуть пару'],
    'Room': ['Xona', 'Аудитория'],
    'Save': ['Saqlash', 'Сохранить'],
    'Save note': ['Qaydni saqlash', 'Сохранить заметку'],
    'Saved': ['Saqlandi', 'Сохранено'],
    'Saved as an assignment. Add files later.': ['Topshiriq sifatida saqlanadi. Fayllarni keyin qo‘shing.', 'Сохранится как задание. Файлы добавите позже.'],
    'Search': ['Qidiruv', 'Поиск'],
    'Search (/)': ['Qidiruv (/)', 'Поиск (/)'],
    'Search assignments, notes, files, events…': ['Topshiriq, qayd, fayl va tadbirlarni qidiring…', 'Ищите задания, заметки, файлы, события…'],
    'Sections': ['Bo‘limlar', 'Разделы'],
    'Self-improvement': ['O‘zini rivojlantirish', 'Саморазвитие'],
    'Self-improvement day': ['O‘zini rivojlantirish kuni', 'День саморазвития'],
    'Semester': ['Semestr', 'Семестр'],
    'Seminar': ['Seminar', 'Семинар'],
    'Sends a sample reminder now.': ['Hozir namunaviy eslatma yuboradi.', 'Отправит пробное напоминание.'],
    'Set the start and end of each pair. Every class moves with it.': ['Har bir paraning boshlanishi va tugashini belgilang. Barcha darslar unga moslashadi.', 'Укажите начало и конец каждой пары. Все занятия сдвинутся вместе с ней.'],
    'Settings': ['Sozlamalar', 'Настройки'],
    'Short name': ['Qisqa nomi', 'Короткое название'],
    'Show all': ['Hammasini ko‘rsatish', 'Показать все'],
    'Sign in with c-ID': ['c-ID bilan kirish', 'Войти через c-ID'],
    'Sign in with your c-ID and Reja stays the same on your phone, laptop and every other device, files included.': ['c-ID bilan kiring va Reja telefon, noutbuk va boshqa qurilmalaringizda fayllari bilan birga bir xil bo‘ladi.', 'Войдите через c-ID, и Reja будет одинаковой на телефоне, ноутбуке и любом другом устройстве, вместе с файлами.'],
    'Sign out': ['Chiqish', 'Выйти'],
    'Signed out. Reja keeps working on this device.': ['Chiqdingiz. Reja shu qurilmada ishlashda davom etadi.', 'Вы вышли. Reja продолжит работать на этом устройстве.'],
    'Social': ['Ijtimoiy', 'Общение'],
    'Start over': ['Qaytadan boshlash', 'Начать заново'],
    'Starts': ['Boshlanishi', 'Начало'],
    'Status': ['Holati', 'Статус'],
    'Study': ['O‘qish', 'Учёба'],
    'Subject': ['Fan', 'Предмет'],
    'Subject saved': ['Fan saqlandi', 'Предмет сохранён'],
    'Subjects': ['Fanlar', 'Предметы'],
    'Swap A and B': ['A va B ni almashtirish', 'Поменять A и B'],
    'Sync now': ['Hozir sinxronlash', 'Синхронизировать'],
    'Sync with c-ID': ['c-ID bilan sinxronlash', 'Синхронизация с c-ID'],
    'Synced with your c-ID': ['c-ID bilan sinxronlandi', 'Синхронизировано с c-ID'],
    'Teacher': ['O‘qituvchi', 'Преподаватель'],
    'Test': ['Sinash', 'Проверить'],
    'Test / exam': ['Test / imtihon', 'Тест / экзамен'],
    'Test it': ['Sinab ko‘ring', 'Проверьте'],
    'That file is not a Reja backup.': ['Bu fayl Reja zaxira nusxasi emas.', 'Этот файл не копия Reja.'],
    'That file is not in this browser.': ['Bu fayl shu brauzerda yo‘q.', 'Этого файла нет в этом браузере.'],
    'Theme': ['Rang sxemasi', 'Тема'],
    'This browser cannot show notifications.': ['Bu brauzer bildirishnoma ko‘rsata olmaydi.', 'Этот браузер не умеет показывать уведомления.'],
    'This browser cannot show notifications. Use “Export to calendar” in Settings.': ['Bu brauzer bildirishnoma ko‘rsata olmaydi. Sozlamalardagi “Taqvimga eksport”dan foydalaning.', 'Этот браузер не умеет показывать уведомления. Используйте «Экспорт в календарь» в настройках.'],
    'This browser does not support notifications.': ['Bu brauzer bildirishnomalarni qo‘llab-quvvatlamaydi.', 'Этот браузер не поддерживает уведомления.'],
    'This week': ['Shu hafta', 'Эта неделя'],
    'Time': ['Vaqt', 'Время'],
    'Timetable updated': ['Jadval yangilandi', 'Расписание обновлено'],
    'Timetable, class times, reminders and backups.': ['Jadval, dars vaqtlari, eslatmalar va zaxira nusxalar.', 'Расписание, время пар, напоминания и копии.'],
    'Tip: in the calendar, press and hold a class, then drag it to a new day or pair.': ['Maslahat: taqvimda darsni bosib turing va yangi kun yoki paraga suring.', 'Совет: в календаре нажмите и удерживайте пару, затем перетащите на другой день или пару.'],
    'Title': ['Sarlavha', 'Название'],
    'To do': ['Bajarish kerak', 'Сделать'],
    'Today': ['Bugun', 'Сегодня'],
    'Tomorrow': ['Ertaga', 'Завтра'],
    'Turn on': ['Yoqish', 'Включить'],
    'Turn on notifications to get deadline reminders': ['Muddat eslatmalarini olish uchun bildirishnomalarni yoqing', 'Включите уведомления, чтобы получать напоминания о сроках'],
    'Type': ['Turi', 'Тип'],
    'Type to search': ['Qidirish uchun yozing', 'Начните вводить'],
    'Undo': ['Qaytarish', 'Отменить'],
    'Untitled': ['Nomsiz', 'Без названия'],
    'Wait a moment: files are still saving.': ['Biroz kuting: fayllar hali saqlanmoqda.', 'Подождите: файлы ещё сохраняются.'],
    'Wednesday is yours: a day to improve yourself.': ['Chorshanba sizniki: o‘zingizni rivojlantirish kuni.', 'Среда ваша: день, чтобы стать лучше.'],
    'Wednesday plan': ['Chorshanba rejasi', 'План на среду'],
    'Week': ['Hafta', 'Неделя'],
    'Week A has the Thursday ICT lecture': ['A haftada payshanba kuni AKT ma’ruzasi bor', 'На неделе A есть лекция по ИКТ в четверг'],
    'Weekly timetable': ['Haftalik jadval', 'Расписание на неделю'],
    'What was set? e.g. Exercises 3–7, page 42': ['Nima berildi? Masalan: 3–7-mashqlar, 42-bet', 'Что задали? Например: упр. 3–7, стр. 42'],
    'Which weeks': ['Qaysi haftalar', 'Какие недели'],
    'Work': ['Ish', 'Работа'],
    'Write it down before you forget…': ['Unutmasdan yozib qo‘ying…', 'Запишите, пока не забыли…'],
    'You will get a notification. For alarms when the browser is closed, export to your calendar in Settings.': ['Bildirishnoma olasiz. Brauzer yopiq paytdagi signallar uchun Sozlamalarda taqvimga eksport qiling.', 'Придёт уведомление. Для будильников при закрытом браузере экспортируйте в календарь в настройках.'],
    'Your self-improvement day. Line up what you want to work on.': ['O‘zingizni rivojlantirish kuni. Nima ustida ishlashni rejalashtiring.', 'Ваш день саморазвития. Наметьте, над чем поработать.'],
    'Your setup': ['Sozlamalaringiz', 'Ваши настройки'],
    'Your six subjects, their classes, notes and files.': ['Oltita faningiz, ularning darslari, qaydlari va fayllari.', 'Ваши шесть предметов, их пары, заметки и файлы.'],
    'Your timetable is loaded. Check the class times in Settings.': ['Jadvalingiz yuklandi. Sozlamalarda dars vaqtlarini tekshiring.', 'Расписание загружено. Проверьте время пар в настройках.'],
    'Your timetable, assignments, notes and files (up to 4 MB each) are the same on every device where you sign in.': ['Jadval, topshiriqlar, qaydlar va fayllaringiz (har biri 4 MB gacha) kirgan har bir qurilmangizda bir xil.', 'Расписание, задания, заметки и файлы (до 4 МБ каждый) одинаковы на всех устройствах, где вы вошли.'],
    'classes today': ['bugungi darslar', 'пар сегодня'],
    'done this week': ['shu hafta bajarildi', 'сделано за неделю'],
    'due': ['muddat', 'срок'],
    'due in 7 days': ['7 kun ichida muddat', 'сроков за 7 дней'],
    'e.g. 1 hour of German, read 30 pages, gym': ['masalan: 1 soat nemis tili, 30 bet o‘qish, sport zali', 'например: час немецкого, 30 страниц, спортзал'],
    'e.g. B-214': ['masalan: B-214', 'например: B-214'],
    'e.g. Essay on the 1991 independence, 2 pages': ['masalan: 1991-yilgi mustaqillik haqida insho, 2 bet', 'например: эссе о независимости 1991 года, 2 страницы'],
    'e.g. Extra lesson Saturday 15:00, room 214': ['masalan: shanba 15:00 da qo‘shimcha dars, 214-xona', 'например: доп. занятие в субботу в 15:00, ауд. 214'],
    'e.g. Gym, Group study, Dinner with family': ['masalan: sport zali, guruhda o‘qish, oila bilan kechki ovqat', 'например: спортзал, учёба в группе, ужин с семьёй'],
    'in progress': ['jarayonda', 'в работе'],
    'or tap to choose': ['yoki tanlash uchun bosing', 'или нажмите, чтобы выбрать'],
    'saving…': ['saqlanmoqda…', 'сохраняется…'],
    'study & life': ['o‘qish va hayot', 'учёба и жизнь'],
    'study & life planner': ['o‘qish va hayot rejalashtirgichi', 'планировщик учёбы и жизни'],
    'to go': ['qoldi', 'осталось'],
    'left': ['qoldi', 'осталось'],
    'free': ['bo‘sh', 'свободно'],
    'Tonight 23:59': ['Bugun 23:59', 'Сегодня 23:59'],
    'Tomorrow 09:00': ['Ertaga 09:00', 'Завтра 09:00'],
    'Reja, my study planner': ['Reja, o‘qish rejalashtirgichim', 'Reja, мой учебный планировщик']
  };
  var DL = {};   /* lower-case lookup for case-insensitive fallbacks */
  Object.keys(D).forEach(function (k) { DL[k.toLowerCase()] = D[k]; });

  /* phrases with numbers or names inside: [regex, uz, ru]; $1.. are filled in, {T1}.. are translated first */
  function ruN(n, one, few, many) { n = Math.abs(+n) % 100; var d = n % 10; return n > 10 && n < 20 ? many : d === 1 ? one : d >= 2 && d <= 4 ? few : many; }
  var P = [
    [/^(\d+) \/ (\d+) done$/, '$1 / $2 bajarildi', '$1 / $2 выполнено'],
    [/^pair (\d+)$/i, '$1-para', '$1-я пара'],
    [/^Pair (\d+) · (.+)$/, '$1-para · $2', '$1-я пара · $2'],
    [/^wk ([AB])$/, '$1 hafta', 'нед. $1'],
    [/^Week ([AB])$/, '$1 hafta', 'Неделя $1'],
    [/^Week ([AB]) only$/, 'Faqat $1 hafta', 'Только неделя $1'],
    [/^This week is week ([AB])$/, 'Bu hafta — $1 hafta', 'Эта неделя — неделя $1'],
    [/^Every other week \(([AB])\)$/, 'Har ikki haftada ($1)', 'Через неделю ($1)'],
    [/^Next: (.+)$/, 'Keyingisi: $1', 'Следующая: $1'],
    [/^(\d+)h (\d+)m$/, '$1 s $2 daq', '$1 ч $2 мин'],
    [/^(\d+)m$/, '$1 daq', '$1 мин'],
    [/^(\d+)d$/, '$1 kun', '$1 дн'],
    [/^(\d+) min$/, '$1 daqiqa', '$1 мин'],
    [/^(\d+) hours?$/, '$1 soat', function (m) { return m[1] + ' ' + ruN(m[1], 'час', 'часа', 'часов'); }],
    [/^(\d+) days?$/, '$1 kun', function (m) { return m[1] + ' ' + ruN(m[1], 'день', 'дня', 'дней'); }],
    [/^(\d+) weeks?$/, '$1 hafta', function (m) { return m[1] + ' ' + ruN(m[1], 'неделя', 'недели', 'недель'); }],
    [/^Show all (\d+)$/, 'Hammasini ko‘rsatish ($1)', 'Показать все ($1)'],
    [/^Saved with (.+), (.+)$/, '$1 bilan saqlanadi, $2', 'Сохранится к паре «$1», $2'],
    [/^Using (.+) of about (.+) available to this site\.$/, 'Saytga ajratilgan taxminan $2 dan $1 ishlatilmoqda.', 'Используется $1 из примерно $2, доступных сайту.'],
    [/^Due (\d\d:\d\d): (.+)$/, 'Muddat $1: $2', 'Срок $1: $2'],
    [/^Due: (.+)$/, 'Muddat: $1', 'Срок: $1'],
    [/^⚑ Due: (.+)$/, '⚑ Muddat: $1', '⚑ Срок: $1'],
    [/^(\d+) · (\d\d:\d\d–\d\d:\d\d)$/, '$1-para · $2', '$1-я пара · $2'],
    [/^All files · (\d+)$/, 'Barcha fayllar · $1', 'Все файлы · $1']
  ];

  var LANGS = { en: 0, uz: 1, ru: 2 };
  function lang() { try { var s = JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}; return LANGS[s.lang] ? s.lang : 'en'; } catch (e) { return 'en'; } }
  var cur = lang();

  function fill(tpl, m) { return typeof tpl === 'function' ? tpl(m) : tpl.replace(/\$(\d)/g, function (x, i) { return m[+i] != null ? m[+i] : ''; }); }
  function one(s) {
    var i = LANGS[cur]; if (!i) return s;
    var e = D[s] || DL[s.toLowerCase()]; if (e) return e[i - 1];
    for (var k = 0; k < P.length; k++) { var m = s.match(P[k][0]); if (m) return fill(P[k][i], m); }
    return null;
  }
  /* translate one phrase; labels joined with " · " are done part by part */
  function tr(s) {
    if (!LANGS[cur] || !s) return s;
    var t = s.trim(); if (!t || !/[A-Za-z]/.test(t)) return s;
    var r = one(t);
    if (r == null && t.indexOf(' · ') > 0) { var parts = t.split(' · '), any = false; parts = parts.map(function (p) { var x = one(p); if (x != null) { any = true; return x; } return p; }); if (any) r = parts.join(' · '); }
    if (r == null) return s;
    var lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0];
    return lead + r + tail;
  }
  /* template strings used from reja.js: t('Class hidden for {d}', { d: … }) */
  var T = {
    'Class hidden for {d}': ['{d} uchun dars yashirildi', 'Пара скрыта на {d}'],
    'Could not store {f}: the browser is out of space.': ['{f} saqlanmadi: brauzerda joy qolmadi.', 'Не удалось сохранить {f}: в браузере нет места.'],
    'Could not store {f}.': ['{f} saqlanmadi.', 'Не удалось сохранить {f}.'],
    'Done: {t}': ['Bajarildi: {t}', 'Готово: {t}'],
    'Exported {n}. Open the file to add it to your calendar.': ['{n} eksport qilindi. Taqvimga qo‘shish uchun faylni oching.', 'Экспортировано: {n}. Откройте файл, чтобы добавить в календарь.'],
    'Getting {f} from your c-ID…': ['{f} c-ID’dan olinmoqda…', 'Загружаю {f} из c-ID…'],
    'Moved for {d} only': ['Faqat {d} uchun ko‘chirildi', 'Перенесена только на {d}'],
    'Swapped. This week is now week {w}': ['Almashtirildi. Bu hafta endi {w} hafta', 'Поменяли. Эта неделя теперь неделя {w}'],
    'Timetable updated: {d}, pair {p}': ['Jadval yangilandi: {d}, {p}-para', 'Расписание обновлено: {d}, {p}-я пара'],
    '{s} → {d}, pair {p}': ['{s} → {d}, {p}-para', '{s} → {d}, {p}-я пара'],
    'The timetable changes: {d}, pair {p}': ['Jadval o‘zgaradi: {d}, {p}-para', 'Расписание меняется: {d}, {p}-я пара'],
    ', still every other week': [', avvalgidek ikki haftada bir', ', по-прежнему через неделю'],
    '{c} today': ['Bugun {c}', 'Сегодня {c}'],
    '{d} this week': ['bu hafta {d}', '{d} на этой неделе'],
    'Due {r}: {t}': ['Muddat {r}: {t}', 'Срок {r}: {t}'],
    'Due now: {t}': ['Muddat hozir: {t}', 'Срок сейчас: {t}'],
    '{s} in {m} min': ['{s}: {m} daqiqadan keyin', '{s} через {m} мин'],
    '{t} in {n} h': ['{t}: {n} soatdan keyin', '{t} через {n} ч'],
    '{t} in {n} min': ['{t}: {n} daqiqadan keyin', '{t} через {n} мин'],
    '{t} now': ['{t}: hozir', '{t}: сейчас'],
    '{t} tomorrow': ['{t}: ertaga', '{t}: завтра'],
    '{s} moved to {d}': ['{s} {d} ga ko‘chirildi', '{s}: перенесена на {d}'],
    'Just {d} moves. Every other week stays the same.': ['Faqat {d} ko‘chadi. Qolgan haftalar o‘zgarmaydi.', 'Переносится только {d}. Остальные недели не меняются.'],
    'Next: ': ['Keyingisi: ', 'Следующая: '],
    '{n} stay on this device only.': ['{n} faqat shu qurilmada qoladi.', '{n} остаются только на этом устройстве.']
  };
  function t(s, o) {
    var i = LANGS[cur], x = s;
    if (i) { if (T[s]) x = T[s][i - 1]; else { var y = one(s); if (y != null) x = y; } }
    return o ? x.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }) : x;
  }

  /* ---------- dates, relative times and counts ---------- */
  var CAL = {
    en: { dow: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], dows: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], mon: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], ms: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
    uz: { dow: ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'], dows: ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'], mon: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'], ms: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'], gen: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'] },
    ru: { dow: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'], dows: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], mon: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'], ms: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], gen: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'] }
  };
  function fdate(d, o) {
    d = new Date(d); var c = CAL[cur];
    if (cur === 'uz') return o === 'long' ? c.dow[d.getDay()] + ', ' + d.getDate() + '-' + c.gen[d.getMonth()] : c.dows[d.getDay()] + ', ' + d.getDate() + '-' + c.ms[d.getMonth()];
    if (cur === 'ru') return o === 'long' ? c.dow[d.getDay()] + ', ' + d.getDate() + ' ' + c.gen[d.getMonth()] : c.dows[d.getDay()] + ', ' + d.getDate() + ' ' + c.ms[d.getMonth()];
    return (o === 'long' ? c.dow[d.getDay()] + ', ' : c.dows[d.getDay()] + ' ') + d.getDate() + ' ' + c.mon[d.getMonth()].slice(0, o === 'long' ? 20 : 3);
  }
  function rel(ms) {
    var d = ms - Date.now(), a = Math.abs(d), m = Math.round(a / 60000), h = Math.round(a / 3600000), dd = Math.round(a / 86400000), past = d < 0;
    if (cur === 'uz') { var s = m < 60 ? m + ' daqiqa' : h < 36 ? h + ' soat' : dd + ' kun'; return past ? s + ' oldin' : s + 'dan keyin'; }
    if (cur === 'ru') { var r = m < 60 ? m + ' мин' : h < 36 ? h + ' ч' : dd + ' ' + ruN(dd, 'день', 'дня', 'дней'); return past ? r + ' назад' : 'через ' + r; }
    var e = m < 60 ? m + ' min' : h < 36 ? h + ' h' : dd + ' days'; return past ? e + ' ago' : 'in ' + e;
  }
  var NOUN = {
    'class': ['dars', ['пара', 'пары', 'пар']],
    'deadline': ['muddat', ['срок', 'срока', 'сроков']],
    'note': ['qayd', ['заметка', 'заметки', 'заметок']],
    'calendar item': ['taqvim yozuvi', ['запись', 'записи', 'записей']],
    'bigger file': ['katta fayl', ['большой файл', 'больших файла', 'больших файлов']],
    'open assignment': ['ochiq topshiriq', ['открытое задание', 'открытых задания', 'открытых заданий']]
  };
  function plural(n, w) {
    var x = NOUN[w];
    if (cur === 'uz' && x) return n + ' ta ' + x[0];
    if (cur === 'ru' && x) return n + ' ' + ruN(n, x[1][0], x[1][1], x[1][2]);
    return n + ' ' + w + (n === 1 ? '' : /(s|sh|ch|x)$/.test(w) ? 'es' : 's');
  }

  /* ---------- keep the screen in the chosen language ---------- */
  var SKIP = '.tt, .nm, .note p, .goal span, .fn, .flag, .blk b, .slot b, .hl > b, .sub h3, .ico, .search .r b, [translate="no"], input, textarea, script, style';
  var busy = false;
  function node(n) {
    if (n.__en == null) n.__en = n.data;
    var v = tr(n.__en); if (n.data !== v) n.data = v;
  }
  function attrs(el) {
    ['placeholder', 'title', 'aria-label'].forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var k = '__en_' + a, cur0 = el.getAttribute(a);
      if (el[k] == null || (cur0 !== el[k + 'o'])) el[k] = cur0;
      var v = tr(el[k]); el[k + 'o'] = v; if (cur0 !== v) el.setAttribute(a, v);
    });
  }
  function walk(root) {
    if (!root || cur === 'en' && !root.__wasTr) { /* still restore English after a switch back */ }
    busy = true;
    try {
      if (root.nodeType === 3) { if (!(root.parentElement && root.parentElement.closest(SKIP))) node(root); return; }
      if (root.nodeType !== 1 || root.closest && root.closest(SKIP)) return;
      attrs(root);
      root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(function (e) { if (!e.closest(SKIP) || e.matches('input,textarea')) attrs(e); });
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { var p = n.parentElement; if (p && !p.closest(SKIP) && /[A-Za-z]/.test(n.__en != null ? n.__en : n.data)) node(n); }
    } finally { busy = false; }
  }
  var mo = new MutationObserver(function (list) {
    if (busy) return;
    list.forEach(function (m) {
      if (m.type === 'characterData') { var p = m.target.parentElement; if (p && !p.closest(SKIP)) { m.target.__en = m.target.data; busy = true; node(m.target); busy = false; } }
      else if (m.type === 'attributes') { busy = true; attrs(m.target); busy = false; }
      else m.addedNodes.forEach(function (a) { walk(a); });
    });
  });
  function start() {
    walk(document.body);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
  }
  function set(l) {
    if (!(l in LANGS)) return;
    cur = l;
    try { var s = JSON.parse(localStorage.getItem('clive.settings') || '{}') || {}; s.lang = l; localStorage.setItem('clive.settings', JSON.stringify(s)); } catch (e) {}
    document.documentElement.lang = l;
    document.dispatchEvent(new CustomEvent('reja:lang', { detail: l }));
    walk(document.body);
  }
  window.addEventListener('storage', function (e) { if (e.key === 'clive.settings' && lang() !== cur) set(lang()); });
  document.documentElement.lang = cur;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.RJ = { lang: function () { return cur; }, set: set, t: t, tr: tr, fdate: fdate, rel: rel, plural: plural, cal: function () { return CAL[cur]; } };
})();
