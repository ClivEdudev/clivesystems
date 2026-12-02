/* Clivo 2 text: settings, menus and new features (uz / en / ru). Merged into CLIVO_T. */
(function () {
  var A = {
    en: {
      monoAccent: 'Black and white', w_grain: 'Grain', w_lines: 'Lines', w_fog: 'Fog', w_paper: 'Paper', unread: 'Unread', saved: 'Saved messages', savedP: 'Notes, links and messages you keep for yourself', savedEmpty: 'Forward messages here or write notes to yourself. Only you can see this chat.',
      seenRecently: 'last seen recently', seenNow: 'last seen just now', seenAt: 'last seen at {t}', seenYday: 'last seen yesterday at {t}', seenOn: 'last seen {d}', seenLong: 'last seen a long time ago',
      undo: 'Undo', tooBig: 'That file is too big (20 MB max)', badType: 'This kind of file can’t be sent', ok: 'OK', settings: 'Settings',
      voice: 'Voice message', file: 'File', poll: 'Poll', g_: 'Game', archived: 'Archived chats', nothingFound: 'Nothing found', allRead: 'You’re all caught up ✨', noChats: 'No chats here yet', messages: 'Messages',
      muted: 'Notifications muted', mute1h: 'For 1 hour', mute8h: 'For 8 hours', mute1d: 'For 1 day', mute7d: 'For 7 days', muteForever: 'Until I turn it back on',
      unpinChat: 'Unpin chat', pinChat: 'Pin chat', pinLimit: 'You can pin up to 5 chats', markRead: 'Mark as read', markUnread: 'Mark as unread', unarchive: 'Unarchive', archive: 'Archive',
      archivedOk: 'Chat archived', unarchivedOk: 'Chat back in your list', clearHistory: 'Clear history', deleteChat: 'Delete chat', clearQ: 'Messages in this chat disappear for you. Others still see them.', clear: 'Clear',
      deleteDmQ: 'The chat leaves your list. If you write again, it comes back.', delete: 'Delete', mention: 'Mention', removeFromGroup: 'Remove from group', toBottom: 'Go to latest',
      selected: '{n} selected', forward: 'Forward', searchChat: 'Search in chat', more: 'More', selectMsgs: 'Select messages', wallpaper: 'Chat wallpaper', membersN: '{n} members', onlineN: '{n} online',
      pinnedMsg: 'Pinned message', unpin: 'Unpin', pin: 'Pin', pinned: 'Message pinned', unpinned: 'Message unpinned', notFound: 'Couldn’t find that message',
      sayHiBtn: 'Say hi', unreadMsgs: 'Unread messages', tapLoad: 'Tap to load', fwdFrom: 'Forwarded from', olderMsg: 'An older message', download: 'Download', openLink: 'Open link', copyLink: 'Copy link',
      downloading: 'Downloading…', saveImage: 'Save image', copyImage: 'Copy image', replyPrivately: 'Reply privately', copySel: 'Copy selected text', copyText: 'Copy text', selectText: 'Select text',
      saveToSaved: 'Save to Saved messages', select: 'Select', msgInfo: 'Message info', sentAt: 'Sent', editedAt: 'Edited', status: 'Status', readStatus: 'Read', readSome: 'Read by members', delivered: 'Delivered', from: 'From',
      deleteN: 'Delete {n} messages?', deleteMsg: 'Delete message?', deleteQ: 'Delete for everyone, or only hide it on your devices?', deleteMeQ: 'This hides the message for you only.',
      delEveryone: 'Delete for everyone', delForMe: 'Delete for me', deletedForMe: 'Hidden for you', savedOk: 'Saved', cantForward: 'This can’t be forwarded', forwardTo: 'Forward to…', addComment: 'Add a comment (optional)', forwarded: 'Forwarded',
      broadcast: 'Post to the channel…', sendSilent: 'Send without sound', sendPlain: 'Send without formatting', recordVoice: 'Record a voice message', micDenied: 'Allow the microphone to record voice messages', tooShort: 'Too short to send',
      newPoll: 'New poll', pollQ: 'Ask a question', pollOptions: 'Options', addOption: 'Add an option', multiAnswers: 'Several answers allowed', anonVote: 'Anonymous voting', option: 'Option', twoOptions: 'Add at least two options',
      anonPoll: 'Anonymous poll', closed: 'closed', votes: '{n} votes', retract: 'Take back vote', closePoll: 'Close poll', vote: 'Vote',
      editGroup: 'Edit group', about: 'About this group', dms: 'Private messages', reasons: ['😠 Bullying or insults', '🔞 Not OK content', '📛 Spam or ads', '🕵️ Asks for personal info', '🎭 Pretends to be someone', '… Something else'], details: 'Details (optional)',
      wallChatP: 'Only for this chat. Everything else uses your main wallpaper.', wallDefault: 'My default',
      membersT: 'Members', mediaT: 'Photos', filesT: 'Files', voiceT: 'Voice', nothingYet: 'Nothing here yet', showInChat: 'Show in chat',
      addBio: 'Add a line about yourself', madeBy: 'made in Tashkent by Clive', nameFromCid: 'Your name comes from your c-ID.', pvA: 'Did you finish the Gap scene? 🗺️', pvB: 'Yes! Padej-bot gave me a stamp 🎉',
      theme: 'Theme', th_site: 'Like the site', th_dark: 'Night', th_light: 'Day', th_auto: 'Auto', accent: 'Accent colour', textSize: 'Text size', bubbleRound: 'Bubble corners', density: 'Message spacing', comfy: 'Comfortable', compact: 'Compact',
      bigEmoji: 'Big emoji', bigEmojiD: 'Messages with only emoji show large', showPreviews: 'Message previews in the chat list', listAvatars: 'Photos in the chat list', animations: 'Animations', animationsD: 'Turn off for a calmer, faster feel',
      enterSend: 'Enter sends', enterSendD: 'Shift+Enter makes a new line. When off, use Ctrl+Enter to send.', h24: '24-hour time', spell: 'Spell check', swipeReply: 'Swipe right to reply (phones)', autoPhotos: 'Load photos automatically', autoPhotosD: 'Turn off to save mobile data',
      quickReacts: 'Quick reactions', quickReactsD: 'Tap one to change it. They show at the top of every message menu.', dblTap: 'Double tap', dblTapD: 'The reaction you give with a double tap.', formatting: 'Formatting',
      fmtHelp: '**bold**  __italic__  ~~strike~~  `code`  ||spoiler||\n@name mentions someone in a group.',
      desktopNotif: 'Notifications', notifBlocked: 'Blocked in this browser. Allow them in the site settings.', notifNo: 'This browser can’t show notifications.', desktopNotifD: 'When Clivo is in the background',
      notifPreview: 'Show message text', notifPreviewD: 'Off: only “New message”', sounds: 'Sounds', soundsD: 'A soft sound when you send and receive', inapp: 'In-app banners', inappD: 'A small banner when a message arrives in another chat',
      testSound: 'Play a test sound', mutedChats: 'Muted chats', noneYet: 'None', dmPolicyD: 'Clive can always write to you.', lastSeenP: 'Who sees my last seen and online', everyone: 'Everyone', nobody: 'Nobody',
      lastSeenD: 'If you hide it, others see “last seen recently”.', privacyNote: 'Your c-ID number, phone and Telegram are never shown in Clivo. Photos and files are only visible to members of the chat they were sent in.',
      localData: 'Clivo data on this device', clearDrafts: 'Clear unsent drafts', restoreHidden: 'Show messages I deleted for me', clearRecentEmoji: 'Clear recent emoji', resetLook: 'Reset look and chat settings', reset: 'Reset', resetQ: 'Theme, colours, wallpaper and chat settings go back to how they were.',
      k_search: 'Search chats and people', k_find: 'Search in this chat', k_switch: 'Previous / next chat', k_edit: 'Edit your last message', k_esc: 'Close / cancel / back', k_send: 'Send', k_newline: 'New line',
      k_bold: 'Bold', k_italic: 'Italic', k_strike: 'Strikethrough', k_mono: 'Code', k_spoiler: 'Spoiler', rightClick: 'Right-click / hold', k_menu: 'Menu for a message, chat or person',
      signOutQ: 'You can sign in again any time with your c-ID.',
      set_profile: 'My profile', set_appearance: 'Look', set_chats: 'Chats', set_notifications: 'Notifications and sounds', set_privacy: 'Privacy and safety', set_data: 'Data and storage', set_language: 'Language', set_keys: 'Keyboard shortcuts',
      w_stars: 'Night sky', w_plain: 'Plain', w_aurora: 'Aurora', w_dots: 'Dots', w_grid: 'Grid', w_waves: 'Waves', w_sunset: 'Sunset', w_mint: 'Mint', w_tashkent: 'Tashkent'
    },
    uz: {
      monoAccent: 'Oq-qora', w_grain: 'Don', w_lines: 'Chiziqlar', w_fog: 'Tuman', w_paper: 'Qog‘oz', unread: 'O‘qilmagan', saved: 'Saqlanganlar', savedP: 'O‘zingiz uchun eslatmalar, havolalar va xabarlar', savedEmpty: 'Xabarlarni shu yerga yuboring yoki o‘zingizga eslatma yozing. Bu chatni faqat siz ko‘rasiz.',
      seenRecently: 'yaqinda shu yerda edi', seenNow: 'hozirgina shu yerda edi', seenAt: 'soat {t} da shu yerda edi', seenYday: 'kecha {t} da shu yerda edi', seenOn: '{d} da shu yerda edi', seenLong: 'ancha oldin shu yerda edi',
      undo: 'Qaytarish', tooBig: 'Fayl juda katta (ko‘pi bilan 20 MB)', badType: 'Bunday faylni yuborib bo‘lmaydi', ok: 'OK', settings: 'Sozlamalar',
      voice: 'Ovozli xabar', file: 'Fayl', poll: 'So‘rovnoma', g_: 'O‘yin', archived: 'Arxivlangan chatlar', nothingFound: 'Hech narsa topilmadi', allRead: 'Hammasini o‘qib bo‘ldingiz ✨', noChats: 'Bu yerda hali chat yo‘q', messages: 'Xabarlar',
      muted: 'Bildirishnomalar o‘chirildi', mute1h: '1 soatga', mute8h: '8 soatga', mute1d: '1 kunga', mute7d: '7 kunga', muteForever: 'O‘zim yoqmagunimcha',
      unpinChat: 'Mahkamlashni olib tashlash', pinChat: 'Chatni mahkamlash', pinLimit: 'Ko‘pi bilan 5 ta chatni mahkamlash mumkin', markRead: 'O‘qilgan deb belgilash', markUnread: 'O‘qilmagan deb belgilash', unarchive: 'Arxivdan chiqarish', archive: 'Arxivlash',
      archivedOk: 'Chat arxivlandi', unarchivedOk: 'Chat ro‘yxatga qaytdi', clearHistory: 'Tarixni tozalash', deleteChat: 'Chatni o‘chirish', clearQ: 'Bu chatdagi xabarlar siz uchun o‘chadi. Boshqalar ularni ko‘raveradi.', clear: 'Tozalash',
      deleteDmQ: 'Chat ro‘yxatingizdan ketadi. Yana yozsangiz, qaytib keladi.', delete: 'O‘chirish', mention: 'Eslatish', removeFromGroup: 'Guruhdan chiqarish', toBottom: 'Oxirgi xabarlarga',
      selected: '{n} ta tanlandi', forward: 'Uzatish', searchChat: 'Chatdan qidirish', more: 'Yana', selectMsgs: 'Xabarlarni tanlash', wallpaper: 'Chat foni', membersN: '{n} a’zo', onlineN: '{n} onlayn',
      pinnedMsg: 'Mahkamlangan xabar', unpin: 'Mahkamlashni olish', pin: 'Mahkamlash', pinned: 'Xabar mahkamlandi', unpinned: 'Mahkamlash olib tashlandi', notFound: 'Bu xabar topilmadi',
      sayHiBtn: 'Salom yozish', unreadMsgs: 'O‘qilmagan xabarlar', tapLoad: 'Yuklash uchun bosing', fwdFrom: 'Kimdan uzatildi:', olderMsg: 'Eskiroq xabar', download: 'Yuklab olish', openLink: 'Havolani ochish', copyLink: 'Havolani nusxalash',
      downloading: 'Yuklanmoqda…', saveImage: 'Rasmni saqlash', copyImage: 'Rasmni nusxalash', replyPrivately: 'Shaxsan javob berish', copySel: 'Belgilangan matnni nusxalash', copyText: 'Matnni nusxalash', selectText: 'Matnni belgilash',
      saveToSaved: 'Saqlanganlarga qo‘shish', select: 'Tanlash', msgInfo: 'Xabar haqida', sentAt: 'Yuborilgan', editedAt: 'Tahrirlangan', status: 'Holati', readStatus: 'O‘qildi', readSome: 'A’zolar o‘qidi', delivered: 'Yetkazildi', from: 'Kimdan',
      deleteN: '{n} ta xabar o‘chirilsinmi?', deleteMsg: 'Xabar o‘chirilsinmi?', deleteQ: 'Hamma uchun o‘chirilsinmi yoki faqat sizdan yashirilsinmi?', deleteMeQ: 'Xabar faqat siz uchun yashiriladi.',
      delEveryone: 'Hamma uchun o‘chirish', delForMe: 'Faqat men uchun', deletedForMe: 'Siz uchun yashirildi', savedOk: 'Saqlandi', cantForward: 'Buni uzatib bo‘lmaydi', forwardTo: 'Kimga uzatamiz?', addComment: 'Izoh qo‘shing (ixtiyoriy)', forwarded: 'Uzatildi',
      broadcast: 'Kanalga yozing…', sendSilent: 'Ovozsiz yuborish', sendPlain: 'Formatlashsiz yuborish', recordVoice: 'Ovozli xabar yozish', micDenied: 'Ovozli xabar uchun mikrofonga ruxsat bering', tooShort: 'Yuborish uchun juda qisqa',
      newPoll: 'Yangi so‘rovnoma', pollQ: 'Savol bering', pollOptions: 'Variantlar', addOption: 'Variant qo‘shish', multiAnswers: 'Bir nechta javob mumkin', anonVote: 'Anonim ovoz berish', option: 'Variant', twoOptions: 'Kamida ikkita variant qo‘shing',
      anonPoll: 'Anonim so‘rovnoma', closed: 'yopilgan', votes: '{n} ta ovoz', retract: 'Ovozni qaytarib olish', closePoll: 'So‘rovnomani yopish', vote: 'Ovoz berish',
      editGroup: 'Guruhni tahrirlash', about: 'Guruh haqida', dms: 'Shaxsiy xabarlar', reasons: ['😠 Haqorat yoki tahqir', '🔞 Nomaqbul kontent', '📛 Spam yoki reklama', '🕵️ Shaxsiy ma’lumot so‘raydi', '🎭 Boshqa odam bo‘lib ko‘rinadi', '… Boshqa sabab'], details: 'Batafsil (ixtiyoriy)',
      wallChatP: 'Faqat shu chat uchun. Qolganlarida asosiy foningiz turadi.', wallDefault: 'Asosiy fonim',
      membersT: 'A’zolar', mediaT: 'Rasmlar', filesT: 'Fayllar', voiceT: 'Ovozli', nothingYet: 'Hali hech narsa yo‘q', showInChat: 'Chatda ko‘rsatish',
      addBio: 'O‘zingiz haqingizda bir gap qo‘shing', madeBy: 'Toshkentda Clive yaratgan', nameFromCid: 'Ismingiz c-ID’dan olinadi.', pvA: 'Gap sahnasini tugatdingmi? 🗺️', pvB: 'Ha! Padej-bot marka berdi 🎉',
      theme: 'Mavzu', th_site: 'Saytdagidek', th_dark: 'Tun', th_light: 'Kun', th_auto: 'Avto', accent: 'Asosiy rang', textSize: 'Matn o‘lchami', bubbleRound: 'Xabar burchaklari', density: 'Xabarlar oralig‘i', comfy: 'Keng', compact: 'Zich',
      bigEmoji: 'Katta emoji', bigEmojiD: 'Faqat emojidan iborat xabarlar katta ko‘rinadi', showPreviews: 'Chat ro‘yxatida xabar matni', listAvatars: 'Chat ro‘yxatida rasmlar', animations: 'Animatsiyalar', animationsD: 'O‘chirsangiz, tinchroq va tezroq',
      enterSend: 'Enter yuboradi', enterSendD: 'Shift+Enter yangi qator. O‘chiq bo‘lsa, Ctrl+Enter yuboradi.', h24: '24 soatlik vaqt', spell: 'Imloni tekshirish', swipeReply: 'O‘ngga surib javob berish (telefon)', autoPhotos: 'Rasmlarni avtomatik yuklash', autoPhotosD: 'Mobil internetni tejash uchun o‘chiring',
      quickReacts: 'Tezkor reaksiyalar', quickReactsD: 'Almashtirish uchun bosing. Ular har bir xabar menyusining tepasida chiqadi.', dblTap: 'Ikki marta bosish', dblTapD: 'Ikki marta bosganda qo‘yiladigan reaksiya.', formatting: 'Formatlash',
      fmtHelp: '**qalin**  __qiya__  ~~chizilgan~~  `kod`  ||yashirin||\n@ism guruhda kimnidir eslatadi.',
      desktopNotif: 'Bildirishnomalar', notifBlocked: 'Bu brauzerda bloklangan. Sayt sozlamalarida ruxsat bering.', notifNo: 'Bu brauzer bildirishnoma ko‘rsata olmaydi.', desktopNotifD: 'Clivo orqa fonda bo‘lganda',
      notifPreview: 'Xabar matnini ko‘rsatish', notifPreviewD: 'O‘chiq: faqat “Yangi xabar”', sounds: 'Ovozlar', soundsD: 'Yuborganda va kelganda yumshoq ovoz', inapp: 'Ilova ichidagi bannerlar', inappD: 'Boshqa chatga xabar kelganda kichik banner',
      testSound: 'Sinov ovozini chalish', mutedChats: 'Ovozi o‘chirilgan chatlar', noneYet: 'Yo‘q', dmPolicyD: 'Clive sizga har doim yoza oladi.', lastSeenP: 'Oxirgi faolligim va onlaynligimni kim ko‘radi', everyone: 'Hamma', nobody: 'Hech kim',
      lastSeenD: 'Yashirsangiz, boshqalar “yaqinda shu yerda edi” deb ko‘radi.', privacyNote: 'c-ID raqamingiz, telefoningiz va Telegramingiz Clivo’da hech qachon ko‘rinmaydi. Rasm va fayllarni faqat ular yuborilgan chat a’zolari ko‘radi.',
      localData: 'Bu qurilmadagi Clivo ma’lumotlari', clearDrafts: 'Yuborilmagan qoralamalarni tozalash', restoreHidden: 'O‘zim uchun o‘chirgan xabarlarni qaytarish', clearRecentEmoji: 'Oxirgi emojilarni tozalash', resetLook: 'Ko‘rinish va chat sozlamalarini tiklash', reset: 'Tiklash', resetQ: 'Mavzu, ranglar, fon va chat sozlamalari avvalgi holatga qaytadi.',
      k_search: 'Chat va odamlarni qidirish', k_find: 'Shu chatdan qidirish', k_switch: 'Oldingi / keyingi chat', k_edit: 'Oxirgi xabaringizni tahrirlash', k_esc: 'Yopish / bekor qilish / orqaga', k_send: 'Yuborish', k_newline: 'Yangi qator',
      k_bold: 'Qalin', k_italic: 'Qiya', k_strike: 'Chizilgan', k_mono: 'Kod', k_spoiler: 'Yashirin', rightClick: 'O‘ng tugma / bosib turish', k_menu: 'Xabar, chat yoki odam menyusi',
      signOutQ: 'Istalgan payt c-ID bilan qayta kirishingiz mumkin.',
      set_profile: 'Profilim', set_appearance: 'Ko‘rinish', set_chats: 'Chatlar', set_notifications: 'Bildirishnoma va ovozlar', set_privacy: 'Maxfiylik va xavfsizlik', set_data: 'Ma’lumot va xotira', set_language: 'Til', set_keys: 'Klaviatura tugmalari',
      w_stars: 'Tungi osmon', w_plain: 'Oddiy', w_aurora: 'Shafaq', w_dots: 'Nuqtalar', w_grid: 'Katak', w_waves: 'To‘lqinlar', w_sunset: 'Quyosh botishi', w_mint: 'Yalpiz', w_tashkent: 'Toshkent'
    },
    ru: {
      monoAccent: 'Чёрно-белый', w_grain: 'Зерно', w_lines: 'Линии', w_fog: 'Туман', w_paper: 'Бумага', unread: 'Непрочитанные', saved: 'Избранное', savedP: 'Заметки, ссылки и сообщения для себя', savedEmpty: 'Пересылайте сюда сообщения или пишите заметки себе. Этот чат видите только вы.',
      seenRecently: 'был(а) недавно', seenNow: 'был(а) только что', seenAt: 'был(а) в {t}', seenYday: 'был(а) вчера в {t}', seenOn: 'был(а) {d}', seenLong: 'был(а) давно',
      undo: 'Отменить', tooBig: 'Файл слишком большой (до 20 МБ)', badType: 'Такой файл нельзя отправить', ok: 'OK', settings: 'Настройки',
      voice: 'Голосовое', file: 'Файл', poll: 'Опрос', g_: 'Игра', archived: 'Архив', nothingFound: 'Ничего не найдено', allRead: 'Всё прочитано ✨', noChats: 'Здесь пока нет чатов', messages: 'Сообщения',
      muted: 'Уведомления выключены', mute1h: 'На 1 час', mute8h: 'На 8 часов', mute1d: 'На 1 день', mute7d: 'На 7 дней', muteForever: 'Пока не включу',
      unpinChat: 'Открепить чат', pinChat: 'Закрепить чат', pinLimit: 'Можно закрепить до 5 чатов', markRead: 'Отметить прочитанным', markUnread: 'Отметить непрочитанным', unarchive: 'Вернуть из архива', archive: 'В архив',
      archivedOk: 'Чат в архиве', unarchivedOk: 'Чат снова в списке', clearHistory: 'Очистить историю', deleteChat: 'Удалить чат', clearQ: 'Сообщения исчезнут у вас. Остальные их по-прежнему видят.', clear: 'Очистить',
      deleteDmQ: 'Чат уйдёт из списка. Если напишете снова, он вернётся.', delete: 'Удалить', mention: 'Упомянуть', removeFromGroup: 'Удалить из группы', toBottom: 'К последним',
      selected: 'Выбрано: {n}', forward: 'Переслать', searchChat: 'Поиск в чате', more: 'Ещё', selectMsgs: 'Выбрать сообщения', wallpaper: 'Фон чата', membersN: '{n} участников', onlineN: '{n} в сети',
      pinnedMsg: 'Закреплённое сообщение', unpin: 'Открепить', pin: 'Закрепить', pinned: 'Сообщение закреплено', unpinned: 'Сообщение откреплено', notFound: 'Сообщение не найдено',
      sayHiBtn: 'Поздороваться', unreadMsgs: 'Непрочитанные сообщения', tapLoad: 'Нажмите, чтобы загрузить', fwdFrom: 'Переслано от', olderMsg: 'Более раннее сообщение', download: 'Скачать', openLink: 'Открыть ссылку', copyLink: 'Копировать ссылку',
      downloading: 'Скачивание…', saveImage: 'Сохранить фото', copyImage: 'Копировать фото', replyPrivately: 'Ответить лично', copySel: 'Копировать выделенное', copyText: 'Копировать текст', selectText: 'Выделить текст',
      saveToSaved: 'В Избранное', select: 'Выбрать', msgInfo: 'О сообщении', sentAt: 'Отправлено', editedAt: 'Изменено', status: 'Статус', readStatus: 'Прочитано', readSome: 'Прочитано участниками', delivered: 'Доставлено', from: 'От',
      deleteN: 'Удалить {n} сообщений?', deleteMsg: 'Удалить сообщение?', deleteQ: 'Удалить у всех или только скрыть у себя?', deleteMeQ: 'Сообщение будет скрыто только у вас.',
      delEveryone: 'Удалить у всех', delForMe: 'Удалить у меня', deletedForMe: 'Скрыто у вас', savedOk: 'Сохранено', cantForward: 'Это нельзя переслать', forwardTo: 'Переслать в…', addComment: 'Комментарий (по желанию)', forwarded: 'Переслано',
      broadcast: 'Написать в канал…', sendSilent: 'Отправить без звука', sendPlain: 'Без форматирования', recordVoice: 'Записать голосовое', micDenied: 'Разрешите микрофон для голосовых', tooShort: 'Слишком коротко',
      newPoll: 'Новый опрос', pollQ: 'Задайте вопрос', pollOptions: 'Варианты', addOption: 'Добавить вариант', multiAnswers: 'Можно несколько ответов', anonVote: 'Анонимное голосование', option: 'Вариант', twoOptions: 'Добавьте хотя бы два варианта',
      anonPoll: 'Анонимный опрос', closed: 'закрыт', votes: 'Голосов: {n}', retract: 'Отменить голос', closePoll: 'Закрыть опрос', vote: 'Голосовать',
      editGroup: 'Изменить группу', about: 'О группе', dms: 'Личные сообщения', reasons: ['😠 Травля или оскорбления', '🔞 Недопустимый контент', '📛 Спам или реклама', '🕵️ Просит личные данные', '🎭 Выдаёт себя за другого', '… Другое'], details: 'Подробности (по желанию)',
      wallChatP: 'Только для этого чата. В остальных — основной фон.', wallDefault: 'Мой основной',
      membersT: 'Участники', mediaT: 'Фото', filesT: 'Файлы', voiceT: 'Голосовые', nothingYet: 'Пока ничего нет', showInChat: 'Показать в чате',
      addBio: 'Добавьте пару слов о себе', madeBy: 'сделано в Ташкенте, Clive', nameFromCid: 'Имя берётся из вашего c-ID.', pvA: 'Ты прошёл сцену в Gap? 🗺️', pvB: 'Да! Падеж-бот дал марку 🎉',
      theme: 'Тема', th_site: 'Как на сайте', th_dark: 'Ночь', th_light: 'День', th_auto: 'Авто', accent: 'Цвет акцента', textSize: 'Размер текста', bubbleRound: 'Углы сообщений', density: 'Плотность', comfy: 'Свободно', compact: 'Компактно',
      bigEmoji: 'Большие эмодзи', bigEmojiD: 'Сообщения только из эмодзи показываются крупно', showPreviews: 'Текст сообщений в списке чатов', listAvatars: 'Фото в списке чатов', animations: 'Анимации', animationsD: 'Без них спокойнее и быстрее',
      enterSend: 'Enter отправляет', enterSendD: 'Shift+Enter — новая строка. Если выключено, отправка по Ctrl+Enter.', h24: '24-часовой формат', spell: 'Проверка орфографии', swipeReply: 'Свайп вправо для ответа (телефон)', autoPhotos: 'Загружать фото автоматически', autoPhotosD: 'Выключите, чтобы экономить трафик',
      quickReacts: 'Быстрые реакции', quickReactsD: 'Нажмите, чтобы заменить. Они видны вверху меню каждого сообщения.', dblTap: 'Двойное нажатие', dblTapD: 'Реакция на двойное нажатие.', formatting: 'Форматирование',
      fmtHelp: '**жирный**  __курсив__  ~~зачёркнутый~~  `код`  ||спойлер||\n@имя упоминает человека в группе.',
      desktopNotif: 'Уведомления', notifBlocked: 'Запрещены в этом браузере. Разрешите в настройках сайта.', notifNo: 'Этот браузер не умеет показывать уведомления.', desktopNotifD: 'Когда Clivo в фоне',
      notifPreview: 'Показывать текст', notifPreviewD: 'Выкл.: только «Новое сообщение»', sounds: 'Звуки', soundsD: 'Мягкий звук при отправке и получении', inapp: 'Баннеры в приложении', inappD: 'Небольшой баннер, когда пишут в другой чат',
      testSound: 'Проиграть звук', mutedChats: 'Чаты без звука', noneYet: 'Нет', dmPolicyD: 'Clive может написать вам всегда.', lastSeenP: 'Кто видит, когда я был(а) в сети', everyone: 'Все', nobody: 'Никто',
      lastSeenD: 'Если скрыть, другие увидят «был(а) недавно».', privacyNote: 'Номер c-ID, телефон и Telegram в Clivo никогда не показываются. Фото и файлы видят только участники чата, куда они отправлены.',
      localData: 'Данные Clivo на устройстве', clearDrafts: 'Очистить черновики', restoreHidden: 'Вернуть удалённые у меня', clearRecentEmoji: 'Очистить недавние эмодзи', resetLook: 'Сбросить вид и настройки чатов', reset: 'Сбросить', resetQ: 'Тема, цвета, фон и настройки чатов вернутся к исходным.',
      k_search: 'Поиск чатов и людей', k_find: 'Поиск в этом чате', k_switch: 'Предыдущий / следующий чат', k_edit: 'Изменить последнее сообщение', k_esc: 'Закрыть / отмена / назад', k_send: 'Отправить', k_newline: 'Новая строка',
      k_bold: 'Жирный', k_italic: 'Курсив', k_strike: 'Зачёркнутый', k_mono: 'Код', k_spoiler: 'Спойлер', rightClick: 'Правая кнопка / удержание', k_menu: 'Меню сообщения, чата или человека',
      signOutQ: 'Войти снова можно в любой момент через c-ID.',
      set_profile: 'Мой профиль', set_appearance: 'Оформление', set_chats: 'Чаты', set_notifications: 'Уведомления и звуки', set_privacy: 'Приватность', set_data: 'Данные и память', set_language: 'Язык', set_keys: 'Горячие клавиши',
      w_stars: 'Ночное небо', w_plain: 'Без узора', w_aurora: 'Сияние', w_dots: 'Точки', w_grid: 'Клетка', w_waves: 'Волны', w_sunset: 'Закат', w_mint: 'Мята', w_tashkent: 'Ташкент'
    }
  };
  var T = window.CLIVO_T = window.CLIVO_T || {};
  Object.keys(A).forEach(function (l) { T[l] = Object.assign(T[l] || {}, A[l]); });
})();
/* Clivo 2.1: sharing from the projects */
(function () {
  var A = {
    en: { shareFrom: 'Share from {app}', askHelp: 'Ask for help', markUp: 'Mark it', shareP: 'Say something about it…', helpText: 'Can someone help me with this?', sendTo: 'Send to' },
    uz: { shareFrom: '{app}dan ulashish', askHelp: 'Yordam so‘rash', markUp: 'Belgilash', shareP: 'Bu haqida biror narsa yozing…', helpText: 'Kimdir shu bo‘yicha yordam bera oladimi?', sendTo: 'Kimga yuborish' },
    ru: { shareFrom: 'Поделиться из {app}', askHelp: 'Попросить помощи', markUp: 'Отметить', shareP: 'Напишите пару слов…', helpText: 'Кто-нибудь может помочь с этим?', sendTo: 'Кому отправить' }
  };
  var T = window.CLIVO_T = window.CLIVO_T || {};
  Object.keys(A).forEach(function (l) { T[l] = Object.assign(T[l] || {}, A[l]); });
})();
/* Clivo 2.2: gestures, tips, drafts */
(function () {
  var A = {
    en: { draft: 'Draft', markAllRead: 'Mark all as read', allMarked: 'All chats read', gotIt: 'Got it', set_help: 'Tips and gestures', gestures: 'Gestures and shortcuts', showTips: 'Show tips', tipsAgain: 'Show all tips again',
      tipRow: 'Swipe a chat left to archive it, or right to mark it read.', tipCtrlK: 'Press Ctrl K anywhere to jump to a chat or person.', tipBack: 'Swipe right anywhere in a chat to go back. Swipe a message left to reply.', tipHold: 'Hold a message (or right-click it) for reply, react, copy, forward and more. Double-tap to send ❤️.', tipMention: 'Type @ to mention someone. Press ↑ to edit your last message.',
      g_back: 'Swipe right', g_backD: 'Go back from a chat or a settings page', g_reply: 'Swipe a message left', g_replyD: 'Reply to it', g_row: 'Swipe a chat', g_rowD: 'Left archives it, right marks it read or unread', g_hold: 'Hold or right-click', g_holdD: 'Every option for a message, chat or person', g_dbl: 'Double-tap a message', g_dblD: 'Send your quick reaction', g_sheet: 'Pull a panel down', g_sheetD: 'Close it', g_draft: 'Drafts', g_draftD: 'Unsent text stays in the chat and shows in the list', g_find: 'Ctrl K · Ctrl F', g_findD: 'Find chats and people, or search inside a chat', g_proj: 'Clivo button in every project', g_projD: 'Talk about what you are doing, share a screenshot or ask for help' },
    uz: { draft: 'Qoralama', markAllRead: 'Hammasini o‘qilgan qilish', allMarked: 'Barcha chatlar o‘qildi', gotIt: 'Tushunarli', set_help: 'Maslahatlar va imo-ishoralar', gestures: 'Imo-ishoralar va tezkor tugmalar', showTips: 'Maslahatlarni ko‘rsatish', tipsAgain: 'Barcha maslahatlarni qayta ko‘rsatish',
      tipRow: 'Chatni chapga suring — arxivlanadi, o‘ngga — o‘qilgan bo‘ladi.', tipCtrlK: 'Istalgan joyda Ctrl K bosib chat yoki odamga o‘ting.', tipBack: 'Orqaga qaytish uchun chatda o‘ngga suring. Javob berish uchun xabarni chapga suring.', tipHold: 'Javob, reaksiya, nusxa, uzatish va boshqalar uchun xabarni bosib turing (yoki o‘ng tugma). ❤️ uchun ikki marta bosing.', tipMention: 'Kimnidir belgilash uchun @ yozing. Oxirgi xabarni tahrirlash uchun ↑ bosing.',
      g_back: 'O‘ngga surish', g_backD: 'Chat yoki sozlamalar sahifasidan orqaga', g_reply: 'Xabarni chapga surish', g_replyD: 'Unga javob berish', g_row: 'Chatni surish', g_rowD: 'Chapga — arxiv, o‘ngga — o‘qilgan/o‘qilmagan', g_hold: 'Bosib turish yoki o‘ng tugma', g_holdD: 'Xabar, chat yoki odam uchun barcha amallar', g_dbl: 'Xabarni ikki marta bosish', g_dblD: 'Tezkor reaksiya yuborish', g_sheet: 'Oynani pastga tortish', g_sheetD: 'Yopish', g_draft: 'Qoralamalar', g_draftD: 'Yuborilmagan matn chatda qoladi va ro‘yxatda ko‘rinadi', g_find: 'Ctrl K · Ctrl F', g_findD: 'Chat va odamlarni topish yoki chat ichida qidirish', g_proj: 'Har bir loyihada Clivo tugmasi', g_projD: 'Nima qilayotganingiz haqida gaplashing, skrinshot ulashing yoki yordam so‘rang' },
    ru: { draft: 'Черновик', markAllRead: 'Прочитать все', allMarked: 'Все чаты прочитаны', gotIt: 'Понятно', set_help: 'Подсказки и жесты', gestures: 'Жесты и горячие клавиши', showTips: 'Показывать подсказки', tipsAgain: 'Показать все подсказки снова',
      tipRow: 'Смахните чат влево — в архив, вправо — прочитано.', tipCtrlK: 'Нажмите Ctrl K, чтобы быстро открыть чат или найти человека.', tipBack: 'Смахните вправо в чате, чтобы вернуться. Смахните сообщение влево, чтобы ответить.', tipHold: 'Удерживайте сообщение (или правая кнопка): ответ, реакция, копирование, пересылка. Двойное касание — ❤️.', tipMention: 'Наберите @, чтобы упомянуть. ↑ — изменить последнее сообщение.',
      g_back: 'Смахнуть вправо', g_backD: 'Назад из чата или настроек', g_reply: 'Смахнуть сообщение влево', g_replyD: 'Ответить на него', g_row: 'Смахнуть чат', g_rowD: 'Влево — в архив, вправо — прочитано/непрочитано', g_hold: 'Удержание или правая кнопка', g_holdD: 'Все действия с сообщением, чатом или человеком', g_dbl: 'Двойное касание', g_dblD: 'Быстрая реакция', g_sheet: 'Потянуть панель вниз', g_sheetD: 'Закрыть её', g_draft: 'Черновики', g_draftD: 'Неотправленный текст остаётся и виден в списке', g_find: 'Ctrl K · Ctrl F', g_findD: 'Найти чаты и людей или искать в чате', g_proj: 'Кнопка Clivo в каждом проекте', g_projD: 'Обсудить, что вы делаете, поделиться скриншотом или попросить помощи' }
  };
  var T = window.CLIVO_T = window.CLIVO_T || {};
  Object.keys(A).forEach(function (l) { T[l] = Object.assign(T[l] || {}, A[l]); });
})();
/* Clivo 2.3: hold-to-record, undo delete, more looks */
(function () {
  var A = {
    en: { lessonsW: 'lessons', xpW: 'XP', daysW: 'days', th_oled: 'Pure black', myBubbles: 'My messages', mb_fill: 'Filled', mb_soft: 'Soft', mb_line: 'Outline', w_custom: 'My photo', dim: 'Darken', blur: 'Blur', changePhoto: 'Change photo', remove: 'Remove', font: 'Font', f_system: 'System', f_rounded: 'Rounded', f_serif: 'Serif', f_mono: 'Mono', bubbleShape: 'Bubbles', bs_round: 'Round', bs_tail: 'With tail', bs_sharp: 'Sharp', msgWidth: 'Message width', listSize: 'Chat list', ls_normal: 'Normal', ls_big: 'Large', customColour: 'Any colour', bgSet: 'Background set', removePhotoQ: 'Remove your background photo?',
      slideCancel: 'Slide to cancel', holdToRec: 'Hold the mic to record, let go to send', holdAgain: 'Microphone ready. Now hold the button to record', recCancelled: 'Recording cancelled', msgDeleted: 'Message deleted', deletedN: '{n} messages deleted', sendPhotoQ: 'Send photo', addCaption: 'Add a caption…', sendFileQ: 'Send this file?' },
    uz: { lessonsW: 'dars', xpW: 'XP', daysW: 'kun', th_oled: 'Butunlay qora', myBubbles: 'Mening xabarlarim', mb_fill: 'To‘liq', mb_soft: 'Yumshoq', mb_line: 'Chiziqli', w_custom: 'Mening rasmim', dim: 'Qoraytirish', blur: 'Xiralashtirish', changePhoto: 'Rasmni almashtirish', remove: 'O‘chirish', font: 'Shrift', f_system: 'Tizim', f_rounded: 'Yumaloq', f_serif: 'Serif', f_mono: 'Mono', bubbleShape: 'Pufakchalar', bs_round: 'Yumaloq', bs_tail: 'Dumli', bs_sharp: 'Burchakli', msgWidth: 'Xabar kengligi', listSize: 'Chatlar ro‘yxati', ls_normal: 'Oddiy', ls_big: 'Katta', customColour: 'Istalgan rang', bgSet: 'Fon o‘rnatildi', removePhotoQ: 'Fon rasmi o‘chirilsinmi?',
      slideCancel: 'Bekor qilish uchun suring', holdToRec: 'Yozish uchun mikrofonni bosib turing, yuborish uchun qo‘yib yuboring', holdAgain: 'Mikrofon tayyor. Endi tugmani bosib turing', recCancelled: 'Yozuv bekor qilindi', msgDeleted: 'Xabar o‘chirildi', deletedN: '{n} ta xabar o‘chirildi', sendPhotoQ: 'Rasm yuborish', addCaption: 'Izoh qo‘shing…', sendFileQ: 'Bu fayl yuborilsinmi?' },
    ru: { lessonsW: 'уроков', xpW: 'XP', daysW: 'дней', th_oled: 'Чисто чёрная', myBubbles: 'Мои сообщения', mb_fill: 'Заливка', mb_soft: 'Мягкие', mb_line: 'Контур', w_custom: 'Моё фото', dim: 'Затемнение', blur: 'Размытие', changePhoto: 'Сменить фото', remove: 'Убрать', font: 'Шрифт', f_system: 'Системный', f_rounded: 'Округлый', f_serif: 'С засечками', f_mono: 'Моно', bubbleShape: 'Пузыри', bs_round: 'Круглые', bs_tail: 'С хвостиком', bs_sharp: 'Острые', msgWidth: 'Ширина сообщений', listSize: 'Список чатов', ls_normal: 'Обычный', ls_big: 'Крупный', customColour: 'Любой цвет', bgSet: 'Фон установлен', removePhotoQ: 'Убрать фоновое фото?',
      slideCancel: 'Влево — отмена', holdToRec: 'Удерживайте микрофон для записи, отпустите — отправить', holdAgain: 'Микрофон готов. Теперь удерживайте кнопку', recCancelled: 'Запись отменена', msgDeleted: 'Сообщение удалено', deletedN: 'Удалено сообщений: {n}', sendPhotoQ: 'Отправить фото', addCaption: 'Добавьте подпись…', sendFileQ: 'Отправить этот файл?' }
  };
  var T = window.CLIVO_T = window.CLIVO_T || {};
  Object.keys(A).forEach(function (l) { T[l] = Object.assign(T[l] || {}, A[l]); });
})();
