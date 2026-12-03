from lib import *
from p_data import PD, pd, P
from p_more import vaqt_icon

R = '../'
CSS = '''
.ph{display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(24px,4vw,64px);align-items:center;padding-block:clamp(32px,6vw,80px) clamp(24px,4vw,56px)}
@media(max-width:900px){.ph{grid-template-columns:1fr}}
.ph .logo{width:72px;height:72px;border-radius:22px;overflow:hidden;margin-bottom:22px;box-shadow:0 14px 40px -14px var(--c)}
.ph .logo img,.ph .logo svg{width:100%;height:100%}
.ph .logo.ic{display:grid;place-items:center;background:color-mix(in srgb,var(--c) 18%,var(--card));color:var(--c)}
.ph .logo.ic svg{width:38px;height:38px}
.ph h1{font-size:clamp(2.3rem,4.4vw,3.9rem);hyphens:manual}
.comp{position:relative;min-height:360px}
.comp .browser{width:86%}
.comp .phone{position:absolute;right:0;bottom:-28px;width:36%;min-width:130px;padding:8px;border-radius:32px}
.comp .phone img{border-radius:25px}
.comp .phone::before{width:56px;height:15px;top:13px}
.comp .halo{position:absolute;inset:-10% -5%;z-index:-1;background:radial-gradient(50% 50% at 60% 50%,color-mix(in srgb,var(--c) 30%,transparent),transparent 70%)}
.feats{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:980px){.feats{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.feats{grid-template-columns:1fr}}
.how{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:820px){.how{grid-template-columns:1fr}}
.how .card{border-top:3px solid var(--c)}
.how .n{font:700 2.4rem/1 var(--head);color:var(--c);opacity:.9;margin-bottom:14px;display:block}
.dt{display:grid;grid-template-columns:200px 1fr;gap:0}
.dt>*{padding:14px 0;border-bottom:1px solid var(--line)}
.dt dt{color:var(--mute);font-weight:700}
.dt dd{margin:0}
@media(max-width:560px){.dt{grid-template-columns:1fr}.dt dt{border:0;padding-bottom:0}}
.nextp{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.nextp a{flex:1;min-width:220px}
.nextp small{display:block;color:var(--mute);font-weight:700}
.nextp b{font:600 1.4rem/1.2 var(--head)}
.isl{display:grid;place-items:center;min-height:380px}
.isl svg{width:min(440px,100%)}
.species{grid-template-columns:repeat(4,minmax(0,1fr))}
@media(max-width:900px){.species{grid-template-columns:1fr 1fr}}
.species .card{text-align:center;padding:14px}
.species .pv{height:150px;display:grid;place-items:center}
.species .pv svg{height:150px;width:auto}
.species b{font-family:var(--head);font-weight:600;display:block}
.keys{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 24px}
@media(max-width:600px){.keys{grid-template-columns:1fr}}
.keys div{display:flex;gap:12px;align-items:center;color:var(--sub)}
.keys .kbd{min-width:52px;text-align:center;padding:7px 8px;font-size:.82rem}
.labs{grid-template-columns:repeat(4,minmax(0,1fr))}
@media(max-width:980px){.labs{grid-template-columns:1fr 1fr}}
@media(max-width:520px){.labs{grid-template-columns:1fr}}
'''

def feat_grid(pid, feats, c):
    return '<div class="grid feats">' + ''.join(f'<article class="card glow" style="--c:{c}" data-reveal="{(i%3)*60}"><span class="ico">{ic(icn)}</span>{T(f"pp.{pid}.f{i}.h",*h,tag="h3")}{T(f"pp.{pid}.f{i}.p",*p,tag="p")}</article>' for i,(icn,h,p) in enumerate(feats)) + '</div>'

def how_grid(pid, steps, c):
    return '<div class="grid how">' + ''.join(f'<article class="card" style="--c:{c}" data-reveal="{i*80}"><span class="n">{i+1}</span>{T(f"pp.{pid}.h{i}.h",*h,tag="h3")}{T(f"pp.{pid}.h{i}.p",*p,tag="p")}</article>' for i,(h,p) in enumerate(steps)) + '</div>'

ORDER = ['ustaxona','vaqt','gap','hisob','shaxmat','clivo','reja','class','sprachwerk']

def product_page(pid, hero_pic, feats, steps, built, extra='', logo=None, open_label=None, sec_btn=''):
    p = P(pid); c = p['c']
    i = ORDER.index(pid); nx = P(ORDER[(i+1)%len(ORDER)]); pv = P(ORDER[(i-1)%len(ORDER)])
    url = p['url'] if p['ext'] else R + p['url']
    tgt = ' target="_blank" rel="noopener"' if p['ext'] else ''
    lg = logo or f'<div class="logo ic">{ic(p["icon"])}</div>'
    body = f'''<section class="wrap ph" style="--c:{c}">
<div data-reveal>
<div class="crumbs"><a href="{R}index.html">Clive</a>{ic('chevr')}<a href="{R}ecosystem.html">{T('nav.orbit','Orbit','Orbita','Орбита')}</a>{ic('chevr')}<span>{p['name']}</span></div>
{lg}
<span class="label" style="--acc:{c}">{ic(p['icon'])}{pd(pid,'tag')}</span>
<h1 class="mt1">{p['name']}</h1>
{pd(pid,'short','p','lead mt2')}
<div class="row mt3"><a class="btn primary" style="--c:{c};--ci:{p['ci']}" href="{url}"{tgt}>{open_label or (T('o.open','Open','Ochish','Открыть') + ' ' + p['name'])}{ic('ext' if p['ext'] else 'arrow')}</a>{sec_btn}</div>
<div class="row mt2"><span class="chip c" style="--c:{c}">{pd(pid,'price')}</span><span class="chip">{pd(pid,'langs')}</span></div>
</div>
<div data-reveal="100">{hero_pic}</div></section>
<section class="band"><div class="wrap" style="--acc:{c}">
{sh(f'pp.{pid}.fl','Inside','Ichida','Внутри',f'pp.{pid}.fh','What it does','Nima qiladi','Что умеет')}
{feat_grid(pid, feats, c)}</div></section>
<section class="band"><div class="wrap" style="--acc:{c}">
{sh(f'pp.{pid}.hl','How it works','Qanday ishlaydi','Как это работает',f'pp.{pid}.hh','Three steps','Uch qadam','Три шага')}
{how_grid(pid, steps, c)}</div></section>
{extra}
<section class="band"><div class="wrap grid g2" style="align-items:start;--acc:{c}">
<div>{sh(f'pp.{pid}.dl','Details','Tafsilotlar','Подробности',f'pp.{pid}.dh','The facts','Faktlar','Факты')}</div>
<dl class="dt card" data-reveal style="padding-block:6px">
<dt>{T('o.for','For','Kim uchun','Для кого')}</dt><dd>{pd(pid,'for')}</dd>
<dt>{T('o.on','Works on','Qayerda ishlaydi','Где работает')}</dt><dd>{pd(pid,'on')}</dd>
<dt>{T('o.langs','Languages','Tillar','Языки')}</dt><dd>{pd(pid,'langs')}</dd>
<dt>{T('o.t.sign','Sign-in','Kirish','Вход')}</dt><dd>{pd(pid,'sign')}</dd>
<dt>{T('o.price','Price','Narxi','Цена')}</dt><dd>{pd(pid,'price')}</dd>
<dt>{T('pp.built','Built with','Nima bilan qurilgan','Сделано на')}</dt><dd>{esc(built)}</dd>
</dl></div></section>
<section class="band tight"><div class="wrap nextp">
<a class="card glow" style="--c:{pv['c']}" href="{R}{pv['page']}"><small>{T('pp.prev','Previous planet','Oldingi sayyora','Предыдущая планета')}</small><b>← {pv['name']}</b></a>
<a class="card glow" style="--c:{nx['c']};text-align:right" href="{R}{nx['page']}"><small>{T('pp.next','Next planet','Keyingi sayyora','Следующая планета')}</small><b>{nx['name']} →</b></a>
</div></section>'''
    return body

def comp(pid, dom):
    p = P(pid)
    return f'<div class="comp" style="--c:{p["c"]}"><div class="halo"></div><div class="browser"><div class="bar"><i></i><i></i><i></i><span>{dom}</span></div><img src="{R}assets/img/{p["img"]}" alt="{esc(p["name"])} on a computer" width="960" height="600"></div><div class="phone"><img src="{R}assets/img/{p["phone"]}" alt="{esc(p["name"])} on a phone" width="390" height="844" loading="lazy"></div></div>'

def build_all():
    out = {}
    # ---------------- Gap
    feats = [
     ('hand',('Build sentences from tiles','So‘zlardan gap yig‘ing','Собирайте фразы из плиток'),('Every exercise is a real sentence: tap the Russian word tiles into the right order, or build the meaning back in Uzbek. No typing, no Russian keyboard.','Har bir mashq — haqiqiy gap: ruscha so‘z plitkalarini to‘g‘ri tartibda bosing yoki ma’nosini o‘zbekcha yig‘ing. Yozish ham, rus klaviaturasi ham kerak emas.','Каждое упражнение — настоящая фраза: расставьте русские слова по порядку или соберите смысл по-узбекски. Без клавиатуры.')),
     ('bridge',('Every ending has an Uzbek twin','Har bir qo‘shimchaning o‘zbekcha egizagi bor','У каждого окончания есть узбекский близнец'),('-da = в Ташкенте, -ni = музыку, -ga = в школу, menda bor = у меня есть. Pick the ending yourself, then see the rule next to the Uzbek one you know.','-da = в Ташкенте, -ni = музыку, -ga = в школу, menda bor = у меня есть. Qo‘shimchani o‘zingiz tanlang, so‘ng qoidani o‘zingiz bilgan o‘zbekcha bilan yonma-yon ko‘ring.','-da = в Ташкенте, -ni = музыку, -ga = в школу, menda bor = у меня есть. Выберите окончание сами и увидите правило рядом с узбекским.')),
     ('pin',('A path of 8 units','8 bo‘limli yo‘l','Путь из 8 разделов'),('Greetings, family, where things are, what you love, where you go, what you have, prices at the bazaar and your day — four short lessons and a checkpoint each.','Salomlashish, oila, qayerda, nimani yoqtirasiz, qayerga borasiz, nimangiz bor, bozordagi narxlar va kuningiz — har birida to‘rt qisqa dars va sinov.','Приветствия, семья, где что находится, что любите, куда идёте, что у вас есть, цены на базаре и ваш день — по четыре урока и проверке.')),
     ('mic',('Hear every sentence','Har bir gapni eshiting','Слушайте каждую фразу'),('A Russian voice reads the words as you tap them; listening drills ask you to build what you hear, at normal or slow speed.','Plitkalarni bosganingizda ruscha ovoz o‘qiydi; tinglash mashqlarida eshitganingizni yig‘asiz, oddiy yoki sekin tezlikda.','Русский голос читает слова по мере нажатия; в упражнениях на слух собираете услышанное, обычно или медленно.')),
     ('sparkle',('Streaks and a daily goal','Ketma-ketlik va kunlik maqsad','Серии и дневная цель'),('Five minutes a day keeps the fire lit. XP, a weekly chart, perfect-lesson gold and a combo counter keep it fun.','Kuniga besh daqiqa — olov o‘chmaydi. XP, haftalik grafik, xatosiz dars uchun oltin va kombo hisoblagichi.','Пять минут в день — огонь не гаснет. XP, недельный график, золото за урок без ошибок и комбо.')),
     ('book',('Mistakes come back','Xatolar qaytib keladi','Ошибки возвращаются'),('Get a sentence wrong and it returns at the end of the lesson and in “Fix your mistakes” until you get it right. Every sentence you learn goes into your phrasebook.','Gapni xato qilsangiz, u dars oxirida va «Xatolar ustida ishlash» bo‘limida to‘g‘ri bo‘lguncha qaytadi. O‘rgangan gaplaringiz daftaringizga tushadi.','Ошибётесь — фраза вернётся в конце урока и в «Работе над ошибками», пока не выйдет. Выученное попадает в разговорник.')),
     ('id',('Saved to your c-ID','c-ID’ingizga saqlanadi','Сохраняется в c-ID'),('Your path, XP and streak follow you from your phone to the computer in class.','Yo‘lingiz, XP va ketma-ketligingiz telefondan sinfdagi kompyuterga ko‘chadi.','Путь, XP и серия переходят с телефона на компьютер в классе.')),
     ('wifi',('Works offline','Oflayn ishlaydi','Работает офлайн'),('Install it like an app; lessons run without internet.','Ilova kabi o‘rnating; darslar internetsiz ishlaydi.','Установите как приложение; уроки работают без интернета.')),
    ]
    steps = [(('Tell Gap your name','Ismingizni ayting','Скажите своё имя'),('It appears in the sentences, written in Cyrillic: Меня зовут …','U gaplarda kirillchada chiqadi: Меня зовут …','Оно появится во фразах кириллицей: Меня зовут …')),
             (('Do lesson one','Birinchi darsni qiling','Пройдите первый урок'),('Match five words, then build ten short sentences. Five minutes.','Beshta so‘zni juftlang, so‘ng o‘nta qisqa gap yig‘ing. Besh daqiqa.','Сопоставьте пять слов и соберите десять коротких фраз. Пять минут.')),
             (('Keep the fire lit','Olovni o‘chirmang','Не дайте огню погаснуть'),('Come back tomorrow: the path opens one lesson at a time, and your mistakes wait in Review.','Ertaga qayting: yo‘l darsma-dars ochiladi, xatolaringiz esa Takror bo‘limida kutadi.','Возвращайтесь завтра: путь открывается урок за уроком, а ошибки ждут в Повторении.'))]
    out['gap'] = product_page('gap', comp('gap','clivesystems.netlify.app/gap'), feats, steps, 'HTML, CSS, JavaScript · Web Speech · service worker · c-ID sync',
        logo=f'<div class="logo"><img src="{R}gap/icon.svg" alt="Gap logo" width="72" height="72"></div>', open_label=T('pp.gap.open','Open Gap','Gap’ni ochish','Открыть Gap'))

    # ---------------- Hisob
    feats = [
     ('pin',('A number line you drag','Suriladigan sonlar o‘qi','Числовая прямая, которую тянешь'),('Where is 3/4? Where is √50? Drag the pin, then see the true spot. Estimating is half of maths.','3/4 qayerda? √50 qayerda? Pinni suring, keyin haqiqiy joyini ko‘ring. Taxmin qilish — matematikaning yarmi.','Где 3/4? Где √50? Тяните булавку и смотрите, где правильно. Оценка — половина математики.')),
     ('calc',('Equations on real scales','Tarozidagi tenglamalar','Уравнения на весах'),('3x + 2 = x + 10 is a balance with blocks. Take the same from both sides until x stands alone, and see how many moves you needed.','3x + 2 = x + 10 — bu bloklar bilan tarozi. Ikkala tomondan bir xil olib tashlang, x yolg‘iz qolguncha, va necha qadam ketganini ko‘ring.','3x + 2 = x + 10 — это весы с блоками. Снимайте одинаковое с обеих сторон, пока x не останется один, и считайте ходы.')),
     ('sparkle',('Fractions you shade','Bo‘yaladigan kasrlar','Дроби, которые закрашиваешь'),('Show 2/3 on a pizza cut into twelve, compare 3/5 and 0.58, add 1/3 + 1/4 with the common bottom drawn out.','2/3 ni o‘n ikkiga bo‘lingan pitsada ko‘rsating, 3/5 va 0,58 ni solishtiring, 1/3 + 1/4 ni umumiy maxraj bilan qo‘shing.','Покажите 2/3 на пицце из двенадцати кусков, сравните 3/5 и 0,58, сложите 1/3 + 1/4 через общий знаменатель.')),
     ('flame',('A daily target','Kunlik nishon','Цель дня'),('Six numbers, four operations, one three-digit target — the same for everyone each day. Share your moves and time in the maths chat on Clivo.','Oltita son, to‘rt amal, bitta uch xonali nishon — har kuni hamma uchun bir xil. Qadamlaringiz va vaqtingizni Clivo’dagi matematika chatida ulashing.','Шесть чисел, четыре действия, одна трёхзначная цель — каждый день одна для всех. Делитесь ходами и временем в чате математики в Clivo.')),
     ('bolt',('A one-minute sprint','Bir daqiqalik sprint','Спринт на минуту'),('Quick sums against the clock in three levels. A right answer moves on by itself, so it is all about speed.','Uch darajada vaqtga qarshi tezkor misollar. To‘g‘ri javob o‘zi o‘tadi, hamma gap tezlikda.','Быстрые примеры на время, три уровня. Верный ответ переходит дальше сам — всё решает скорость.')),
     ('book',('Every mistake explained','Har bir xato tushuntiriladi','Каждая ошибка объяснена'),('Get one wrong and the worked solution appears in the teacher’s handwriting; the topic comes back in “Weak spots” until it sticks.','Xato qilsangiz, yechim o‘qituvchi qo‘lyozmasida chiqadi; mavzu esa «Zaif joylar»da mustahkamlanguncha qaytadi.','Ошиблись — решение появляется почерком учителя, а тема возвращается в «Слабых местах», пока не закрепится.')),
     ('layers',('Ten units, endless tasks','O‘nta bo‘lim, cheksiz misollar','Десять разделов, бесконечные задачи'),('From adding to order of operations through fractions, percentages, negatives, equations and roots. Every task is generated, so a lesson never repeats.','Qo‘shishdan amallar tartibigacha: kasrlar, foizlar, manfiy sonlar, tenglamalar va ildizlar. Har bir misol yangidan yaratiladi, dars hech qachon takrorlanmaydi.','От сложения до порядка действий: дроби, проценты, отрицательные числа, уравнения и корни. Каждая задача создаётся заново, урок не повторяется.')),
     ('chat',('Stuck? Ask in Clivo','Qotib qoldingizmi? Clivo’da so‘rang','Застряли? Спросите в Clivo'),('The chat head sends a screenshot of the problem to the Hisob chat on Clivo, so someone can help.','Chat tugmasi misolning skrinshotini Clivo’dagi Hisob chatiga yuboradi — kimdir yordam beradi.','Кнопка чата отправляет скриншот задачи в чат Hisob в Clivo, чтобы вам помогли.')),
    ]
    steps = [(('Pick where to start','Qayerdan boshlashni tanlang','Выберите, откуда начать'),('From the very start, from fractions or from equations. Everything before stays open.','Boshidan, kasrlardan yoki tenglamalardan. Oldingi hammasi ochiq qoladi.','С самого начала, с дробей или с уравнений. Всё, что раньше, остаётся открытым.')),
             (('Do a five-minute lesson','Besh daqiqalik dars qiling','Пройдите урок на пять минут'),('Ten tasks of different kinds: type, drag, balance, shade, pick.','Har xil o‘nta topshiriq: yozing, suring, muvozanatlang, bo‘yang, tanlang.','Десять разных заданий: напишите, потяните, уравновесьте, закрасьте, выберите.')),
             (('Hit the daily target','Kunlik nishonga yeting','Возьмите цель дня'),('One new puzzle every morning, then a sprint to see how fast you have got.','Har tongda yangi jumboq, keyin qanchalik tezlashganingizni ko‘rish uchun sprint.','Каждое утро новая головоломка, потом спринт — проверить, насколько вы ускорились.'))]
    # ---------------- Shaxmat
    sfeats = [
     ('knight',('Eight bots with a character','Xarakterli sakkizta bot','Восемь ботов с характером'),('Mushuk blunders on purpose, the Teahouse host plays solid, Ulugh Beg calculates deep. Each one says something before the game and pays more coins the stronger it is.','Mushuk ataylab xato qiladi, Choyxonachi mustahkam o‘ynaydi, Ulug‘bek chuqur hisoblaydi. Har biri o‘yin oldidan nimadir deydi, kuchlirog‘i ko‘proq tanga beradi.','Котёнок ошибается нарочно, хозяин чайханы играет надёжно, Улугбек считает глубоко. Каждый что-то говорит перед партией, и чем сильнее — тем больше монет.')),
     ('chat',('Play friends through Clivo','Do‘stlar bilan Clivo orqali','С друзьями через Clivo'),('Type /chess 5+3 in any chat. The challenge shows a live board that moves as you play; accept it and the real board opens.','Istalgan chatda /chess 5+3 deb yozing. Bellashuv kartasida taxta o‘yin bilan birga yuradi; qabul qiling — haqiqiy taxta ochiladi.','Напишите /chess 5+3 в любом чате. В карточке вызова доска двигается вместе с партией; примите — откроется настоящая доска.')),
     ('users',('Two players, one phone','Bitta telefonda ikki o‘yinchi','Двое на одном телефоне'),('Pass and play with the board turning to whoever moves, with or without a clock.','Navbat bilan o‘ynang, taxta kim yursa o‘sha tomonga buriladi, soat bilan yoki soatsiz.','Играйте по очереди: доска поворачивается к тому, чей ход, с часами или без.')),
     ('sparkle',('Pieces worth collecting','Yig‘ishga arziydigan donalar','Фигуры, которые хочется собрать'),('Pieces lit like real objects: boxwood and ebony, rosewood, marble, bone, bronze, Rishtan ceramic, jade, crystal, lapis and gold, and a wolf-headed knight. Sixteen boards from walnut with real grain to Khiva carving, plus capture effects, victory fireworks and sound packs. All bought with coins you win.','Haqiqiy buyumlardek yoritilgan donalar: shamshod va qora daraxt, atirgul daraxti, marmar, suyak, bronza, Rishton sopoli, nefrit, billur, lojuvard va oltin hamda bo‘ri boshli ot. Haqiqiy tolali yong‘oqdan Xiva o‘ymakorligigacha o‘n oltita taxta, urib olish effektlari, g‘alaba mushaklari va ovoz to‘plamlari. Hammasi yutgan tangalaringizga.','Фигуры со светом, как настоящие: самшит и эбен, палисандр, мрамор, кость, бронза, риштанская керамика, нефрит, хрусталь, лазурит и золото и конь с головой волка. Шестнадцать досок — от ореха с настоящей текстурой до хивинской резьбы, эффекты взятия, салют победы и наборы звуков. Всё — за выигранные монеты.')),
     ('flame',('A puzzle a day','Kuniga bitta jumboq','Задача в день'),('Mate in one, mate in two and tactics, with a puzzle rating and a streak. The daily one is the same for everyone and pays 25 coins.','Bir yurishda mot, ikki yurishda mot va taktika — jumboq reytingi va ketma-ketlik bilan. Kunlik jumboq hamma uchun bir xil va 25 tanga beradi.','Мат в один, мат в два и тактика, с рейтингом задач и серией. Задача дня одна для всех и даёт 25 монет.')),
     ('search',('An analysis board','Tahlil taxtasi','Доска анализа'),('Paste a FEN or a whole PGN, try moves for both sides and watch the engine’s best line, score and arrows update as you go. Opening names come up as you play.','FEN yoki butun PGN’ni joylashtiring, ikkala tomon uchun yurishlarni sinab ko‘ring va dvigatelning eng yaxshi yo‘li, bahosi va strelkalarini kuzating. O‘ynayotganingizda debyut nomlari chiqadi.','Вставьте FEN или целый PGN, пробуйте ходы за обе стороны и смотрите, как меняются лучшая линия, оценка и стрелки движка. Названия дебютов появляются по ходу игры.')),
     ('chart',('A review of every game','Har bir o‘yin tahlili','Разбор каждой партии'),('The engine grades each move as best, inaccuracy, mistake or blunder, draws the evaluation graph and shows the better move with an arrow.','Dvigatel har bir yurishni eng yaxshi, noaniqlik, xato yoki qo‘pol xato deb baholaydi, baho grafigini chizadi va yaxshiroq yurishni strelka bilan ko‘rsatadi.','Движок оценивает каждый ход: лучший, неточность, ошибка или зевок, рисует график оценки и показывает лучший ход стрелкой.')),
    ]
    ssteps = [(('Pick an opponent','Raqib tanlang','Выберите соперника'),('A bot, a friend on your phone, or a chat on Clivo. Choose a colour and a clock.','Bot, telefoningizdagi do‘st yoki Clivo’dagi chat. Rang va soatni tanlang.','Бот, друг на вашем телефоне или чат в Clivo. Выберите цвет и часы.')),
             (('Play, then look back','O‘ynang, keyin tahlil qiling','Сыграйте и разберите'),('Every finished game goes into your history with a full review.','Har bir tugagan o‘yin to‘liq tahlil bilan tarixingizga tushadi.','Каждая партия попадает в историю с полным разбором.')),
             (('Spend your coins','Tangalarni sarflang','Тратьте монеты'),('Wins, draws and puzzles pay coins. Turn them into a set and a board that feel like yours.','G‘alaba, durang va jumboqlar tanga beradi. Ularni o‘zingizga yoqqan donalar va taxtaga aylantiring.','Победы, ничьи и задачи приносят монеты. Превратите их в свои фигуры и доску.'))]
    out['shaxmat'] = product_page('shaxmat', comp('shaxmat','clivesystems.netlify.app/shaxmat'), sfeats, ssteps, 'HTML, CSS, JavaScript · own chess engine in a Web Worker · SVG pieces · Supabase realtime through Clivo · c-ID sync',
        logo=f'<div class="logo"><img src="{R}shaxmat/icon.svg" alt="Shaxmat logo" width="72" height="72"></div>', open_label=T('pp.shaxmat.open','Open Shaxmat','Shaxmat’ni ochish','Открыть Shaxmat'))

    out['hisob'] = product_page('hisob', comp('hisob','clivesystems.netlify.app/hisob'), feats, steps, 'HTML, CSS, JavaScript · generated tasks · service worker · c-ID sync',
        logo=f'<div class="logo"><img src="{R}hisob/icon.svg" alt="Hisob logo" width="72" height="72"></div>', open_label=T('pp.hisob.open','Open Hisob','Hisob’ni ochish','Открыть Hisob'))

    # ---------------- Ustaxona
    ufeats = [
     ('store',('Real orders, not exercises','Mashq emas, haqiqiy buyurtma','Не упражнения, а заказы'),('Rustam aka at the teahouse wants his name as a big heading. Dilnoza opa at the bakery wants a price list. Seven shops on one street, 25 orders, each one a real little website for a real kind of business.','Choyxonadagi Rustam aka nomini katta sarlavha qilib xohlaydi. Novvoyxonadagi Dilnoza opa narxlar ro‘yxatini so‘raydi. Bitta ko‘chada yettita do‘kon, 25 ta buyurtma — har biri haqiqiy biznes uchun kichik sayt.','Рустам-ака из чайханы хочет своё название большим заголовком. Дилноза-опа из пекарни просит прайс. Семь лавок на одной улице, 25 заказов — каждый маленький настоящий сайт для настоящего дела.')),
     ('layers',('The sketch sits on your page','Eskiz sahifangiz ustida','Эскиз лежит на вашей странице'),('The client’s sketch floats over your page like tracing paper, or slides across it with a divider. You see exactly where you are off, down to the pixel, and a match score climbs as you type.','Mijoz eskizi sahifangiz ustida kalka qog‘ozdek turadi yoki ajratgich bilan suriladi. Qayerda farq borligini pikselgacha ko‘rasiz, yozganingiz sari moslik foizi o‘sadi.','Эскиз клиента лежит поверх страницы, как калька, или сдвигается разделителем. Видно, где расхождение, до пикселя, а процент совпадения растёт, пока вы пишете.')),
     ('search',('Tap the page, see the code','Sahifani bosing — kodni ko‘ring','Нажмите на страницу — увидите код')),
     ('sliders',('Drag numbers, pick colours','Sonlarni suring, rang tanlang','Тяните числа, выбирайте цвета')),
     ('eye',('X-ray for boxes','Qutilar uchun rentgen','Рентген для блоков')),
     ('chat',('A mentor, not a textbook','Darslik emas, usta','Не учебник, а мастер')),
     ('phone',('Laptop and phone','Noutbuk va telefon','Ноутбук и телефон')),
     ('star',('Flawless pays more','Benuqson ko‘proq to‘laydi','Без ошибок — дороже')),
     ('trophy',('Graduate with a portfolio','Portfolio bilan bitiring','Выпускайтесь с портфолио')),
    ]
    utexts = [
     ('Tap any heading, button or card in your page and the code that made it lights up. A side panel shows its CSS rules, so cause and effect are always one tap apart.','Sahifangizdagi istalgan sarlavha, tugma yoki kartani bosing — uni yaratgan kod yonadi. Yon panel uning CSS qoidalarini ko‘rsatadi, sabab va natija doim bir bosishda.','Нажмите на любой заголовок, кнопку или карточку — подсветится код, который их создал. Боковая панель покажет CSS-правила: причина и следствие всегда в одном нажатии.'),
     ('Put the cursor on 24px and a slider appears; on a colour and you get swatches. Drag a padding and watch the card breathe. You learn what a number does by feeling it.','Kursorni 24px ustiga qo‘ying — slayder chiqadi; rang ustiga — ranglar palitrasi. Paddingni suring va karta qanday “nafas olishini” ko‘ring. Son nima qilishini his qilib o‘rganasiz.','Поставьте курсор на 24px — появится ползунок, на цвет — палитра. Потяните padding и смотрите, как карточка «дышит». Вы понимаете, что делает число, на ощупь.'),
     ('One button shows every box’s padding, border and margin in colour, so the box model stops being a diagram and becomes something you can see on your own page.','Bitta tugma har bir qutining padding, border va marginini rangda ko‘rsatadi — box model chizma emas, o‘z sahifangizda ko‘rinadigan narsaga aylanadi.','Одна кнопка показывает padding, border и margin каждого блока цветом — блочная модель перестаёт быть схемой и становится видна на вашей странице.'),
     ('Usta Karim hands you one new tool per order, with a short example you can drop into your code. Every tool you earn goes into your toolbox to look up later.','Usta Karim har buyurtmada bitta yangi asbob beradi, kodingizga qo‘yish mumkin bo‘lgan qisqa misol bilan. Olgan har bir asbobingiz keyin qarash uchun asboblar qutisiga tushadi.','Уста Карим выдаёт по одному новому инструменту на заказ, с коротким примером, который можно вставить в код. Каждый полученный инструмент ложится в ящик, чтобы найти его потом.'),
     ('Switch the preview between a laptop and a 390-pixel phone. The responsive orders are checked on both, just like a real client would.','Ko‘rinishni noutbuk va 390 pikselli telefon o‘rtasida almashtiring. Moslashuvchan buyurtmalar ikkalasida tekshiriladi, xuddi haqiqiy mijoz kabi.','Переключайте превью между ноутбуком и телефоном на 390 пикселей. Адаптивные заказы проверяются на обоих, как сделал бы настоящий клиент.'),
     ('Deliver without hints or peeking at the sketch’s code and the client adds 20%. Then watch a replay of your page being built, step by step. Sometimes a client comes back with a change, just like in real life.','Maslahat va eskiz kodiga qaramasdan topshirsangiz, mijoz 20% qo‘shadi. Keyin sahifangiz qadam-baqadam qurilishining takrorini ko‘ring. Ba’zan mijoz o‘zgartirish bilan qaytadi, xuddi hayotdagidek.','Сдайте без подсказок и без подглядывания в код эскиза — клиент добавит 20%. Потом смотрите повтор того, как строилась страница. Иногда клиент возвращается с правкой, как в жизни.'),
     ('Ranks from apprentice to master, every delivered site kept in your portfolio, and a final free project — your own studio’s site — that earns the certificate.','Shogirddan ustagacha darajalar, topshirilgan har bir sayt portfoliongizda, va oxirida erkin loyiha — o‘z studiyangiz sayti — sertifikat olib keladi.','Ранги от ученика до мастера, каждый сданный сайт в портфолио и финальный свободный проект — сайт вашей студии, который приносит сертификат.'),
    ]
    ufeats = ufeats[:2] + [(i, h, p) for (i, h), p in zip(ufeats[2:], utexts)]
    usteps = [(('Walk down the street','Ko‘chaga chiqing','Пройдитесь по улице'),('The teahouse is open first. Every finished order opens the next shop, and new tools come with it.','Avval choyxona ochiq. Har bir bajarilgan buyurtma keyingi do‘konni ochadi, yangi asboblar ham birga keladi.','Первой открыта чайхана. Каждый выполненный заказ открывает следующую лавку и новые инструменты.')),
             (('Build until it matches','Mos kelguncha quring','Стройте, пока не совпадёт'),('Read the brief, write the code, and watch your page close in on the sketch. The checklist says what is still different.','Topshiriqni o‘qing, kod yozing va sahifangiz eskizga yaqinlashishini kuzating. Ro‘yxat nima hali farq qilishini aytadi.','Прочитайте задание, пишите код и смотрите, как страница приближается к эскизу. Список подскажет, что ещё отличается.')),
             (('Deliver and get paid','Topshiring va haq oling','Сдайте и получите оплату'),('Press Deliver, collect your fee, and see your site land in the portfolio. Then the next client is waiting.','Topshirishni bosing, haqingizni oling va saytingiz portfolioga tushganini ko‘ring. Keyingi mijoz kutyapti.','Нажмите «Сдать», получите гонорар и посмотрите, как сайт попадает в портфолио. Следующий клиент уже ждёт.'))]
    out['ustaxona'] = product_page('ustaxona', comp('ustaxona','clivesystems.netlify.app/ustaxona'), ufeats, usteps, 'HTML, CSS, JavaScript · live preview in a sandboxed frame · element-by-element style matching · own code editor · service worker · c-ID sync',
        logo=f'<div class="logo"><img src="{R}ustaxona/icon.svg" alt="Ustaxona logo" width="72" height="72"></div>', open_label=T('pp.ustaxona.open','Open Ustaxona','Ustaxona’ni ochish','Открыть Ustaxona'))

    # ---------------- Clivo
    feats = [
     ('orbit',('A chat for every project','Har bir loyiha uchun chat','Чат для каждого проекта'),('Choyxona for everyone, plus English, Russian, German, Vaqt and Reja chats, and Clive’s own news channel. You’re in them the moment you sign in.','Hamma uchun Choyxona, ingliz, rus, nemis tillari, Vaqt va Reja chatlari hamda Clive’ning yangiliklar kanali. Kirgan zahoti ulardasiz.','Чайхана для всех, чаты английского, русского, немецкого, Vaqt и Reja и новостной канал Clive. Вы в них сразу после входа.')),
     ('send',('Fast, simple messaging','Tez va oddiy yozishma','Быстрая и простая переписка'),('Replies, reactions, edits, photos, typing dots and unread counts. Double-tap for ❤️, swipe right to reply, hold for everything else.','Javoblar, reaksiyalar, tahrir, rasmlar, «yozyapti» belgisi va o‘qilmaganlar soni. ❤️ uchun ikki marta bosing, javob uchun o‘ngga suring, qolgani uchun bosib turing.','Ответы, реакции, правки, фото, «печатает» и счётчик непрочитанного. Двойной тап — ❤️, свайп вправо — ответ, удержание — всё остальное.')),
     ('chart',('Share your progress','Yutuqlaringizni ulashing','Делитесь прогрессом'),('One tap turns your Vaqt garden, Gap stars or English points into a card in the chat.','Bir bosishda Vaqt bog‘ingiz, Gap yulduzlaringiz yoki ingliz tili ballaringiz chatda karta bo‘ladi.','Одно нажатие — и ваш сад Vaqt, звёзды Gap или баллы английского становятся карточкой в чате.')),
     ('sparkle',('Games together','Birga o‘yinlar','Игры вместе'),('Word duels and group quizzes in English, Russian or German, word chains, tic-tac-toe, dice and question cards.','Ingliz, rus yoki nemis tilida so‘z duellari va guruh viktorinalari, so‘z zanjiri, krestik-nolik, zar va savol kartalari.','Дуэли слов и викторины на английском, русском или немецком, цепочки слов, крестики-нолики, кубик и карточки с вопросами.')),
     ('leaf',('Focus together','Birga fokus','Фокус вместе'),('Start a focus session with friends. Whoever stays to the end grows a tulip, and the session lands in their Vaqt garden.','Do‘stlar bilan fokus sessiyasini boshlang. Oxirigacha qolganlar lola o‘stiradi, sessiya esa Vaqt bog‘iga tushadi.','Начните сессию фокуса с друзьями. Кто досидит до конца, вырастит тюльпан, и сессия попадёт в его сад Vaqt.')),
     ('quote',('Role-play to relax','Dam olish uchun rolli o‘yin','Ролевые игры для отдыха'),('Bargain at Chorsu, a wedding toast, a job interview: everyone gets a role and a secret goal, then votes for the best actor.','Chorsuda savdolashuv, to‘y tosti, ish suhbati: har kim rol va maxfiy maqsad oladi, oxirida eng yaxshi aktyorga ovoz beradi.','Торг на Чорсу, тост на свадьбе, собеседование: каждый получает роль и тайную цель, а в конце голосует за лучшего актёра.')),
     ('shield',('Safe by design','Xavfsizlik birinchi','Безопасность прежде всего'),('Your c-ID number is never shown. Block anyone, close your DMs, report a message in two taps; Clive reviews reports.','c-ID raqamingiz hech kimga ko‘rinmaydi. Istalgan odamni bloklang, shaxsiy xabarlarni yoping, xabarni ikki bosishda shikoyat qiling; shikoyatlarni Clive ko‘rib chiqadi.','Номер c-ID никому не виден. Блокируйте, закрывайте личку, жалуйтесь на сообщение в два касания; жалобы рассматривает Clive.')),
     ('id',('One c-ID','Bitta c-ID','Один c-ID'),('No new account: sign in with the c-ID you already use for Vaqt, Gap and the English class.','Yangi akkaunt kerak emas: Vaqt, Gap va ingliz tili darsi uchun ishlatadigan c-ID bilan kiring.','Новый аккаунт не нужен: войдите с c-ID, который уже используете для Vaqt, Gap и уроков английского.')),
    ]
    steps = [(('Sign in with c-ID','c-ID bilan kiring','Войдите через c-ID'),('Your name and picture come from your c-ID. Nobody sees your c-ID number.','Ismingiz va rasmingiz c-ID’dan olinadi. c-ID raqamingizni hech kim ko‘rmaydi.','Имя и фото берутся из c-ID. Номер c-ID никто не видит.')),
             (('Say hi in Choyxona','Choyxonada salom bering','Поздоровайтесь в Чайхане'),('Every project chat is already in your list. Ask a question, share a win.','Barcha loyiha chatlari ro‘yxatingizda. Savol bering, yutug‘ingizni ulashing.','Все чаты проектов уже в списке. Спросите, поделитесь успехом.')),
             (('Tap + and play','+ ni bosing va o‘ynang','Нажмите + и играйте'),('Send a progress card, a photo, or start a game right in the chat.','Yutuq kartasi, rasm yuboring yoki chatning o‘zida o‘yin boshlang.','Отправьте карточку прогресса, фото или начните игру прямо в чате.'))]
    out['clivo'] = product_page('clivo', comp('clivo','clivesystems.netlify.app/clivo'), feats, steps, 'HTML, CSS, JavaScript · Supabase (Postgres with row-level security, Realtime, Storage) · Netlify Functions · c-ID sign-in',
        logo=f'<div class="logo"><img src="{R}clivo/icon.svg" alt="Clivo logo" width="72" height="72"></div>', open_label=T('pp.clivo.open','Open Clivo','Clivo’ni ochish','Открыть Clivo'))

    # ---------------- ClivEdu Class
    feats = [
     ('phone',('Opens when class starts','Dars boshlanganda ochiladi','Открывается со звонком'),('The lesson opens on every student’s phone the moment class begins.','Dars boshlanishi bilan har bir o‘quvchining telefonida ochiladi.','Урок открывается на телефоне каждого ученика в момент начала занятия.')),
     ('board',('Made for the smart board','Aqlli doska uchun','Для интерактивной доски'),('It runs on the old built-in browser of the classroom’s smart board.','Sinfdagi aqlli doskaning eski ichki brauzerida ishlaydi.','Работает во встроенном старом браузере доски в классе.')),
     ('game',('Class game','Sinf o‘yini','Игра класса'),('A live quiz on the board; students join with a code and answer on their phones.','Doskada jonli viktorina; o‘quvchilar kod bilan qo‘shilib, telefonda javob beradi.','Живая викторина на доске; ученики входят по коду и отвечают с телефонов.')),
     ('calendar',('Daily challenge','Kunlik sinov','Ежедневный вызов'),('Two minutes a day to keep the streak going.','Seriyani davom ettirish uchun kuniga ikki daqiqa.','Две минуты в день, чтобы серия не прерывалась.')),
     ('target',('Practice','Mashq','Практика'),('Play the lesson games alone, any time.','Dars o‘yinlarini istalgan vaqtda yakka o‘ynang.','Играйте в игры урока сами, в любое время.')),
     ('cards',('Word bank','So‘z banki','Банк слов'),('Flashcards for every word, with Uzbek on the back.','Har bir so‘z uchun kartochkalar, orqasida o‘zbekcha.','Карточки для каждого слова, на обороте — узбекский.')),
     ('trophy',('Levels and 12 badges','Darajalar va 12 nishon','Уровни и 12 значков'),('Points, streaks and badges like “Five lessons” and “7 days in a row”.','Ballar, seriyalar va “Besh dars”, “7 kun ketma-ket” kabi nishonlar.','Баллы, серии и значки вроде «Пять уроков» и «7 дней подряд».')),
     ('send',('Sign in with Telegram','Telegram orqali kirish','Вход через Telegram'),('Keep points and badges on every phone.','Ballar va nishonlarni har bir telefonda saqlang.','Баллы и значки сохраняются на любом телефоне.')),
     ('globe',('Uzbek in every lesson','Har darsda o‘zbekcha','Узбекский в каждом уроке'),('Translations everywhere; Beginner lessons stick to what the group already knows.','Hamma joyda tarjimalar; Beginner darslari guruh bilgan narsaga tayanadi.','Переводы везде; уроки Beginner опираются на то, что группа уже знает.')),
    ]
    steps = [(('Pick your group','Guruhingizni tanlang','Выберите группу'),('Elementary (Mon, Thu, Fri 14:00) or Beginner (Mon, Thu 15:30).','Elementary (Du, Pa, Ju 14:00) yoki Beginner (Du, Pa 15:30).','Elementary (Пн, Чт, Пт 14:00) или Beginner (Пн, Чт 15:30).')),
             (('Class starts','Dars boshlanadi','Урок начинается'),('Today’s lesson opens on your phone and on the board at the same time.','Bugungi dars telefoningizda va doskada bir vaqtda ochiladi.','Сегодняшний урок открывается на телефоне и на доске одновременно.')),
             (('Play, earn, revise','O‘yna, yig‘, takrorla','Играй, копи, повторяй'),('Answer in the class game, collect points, and revise any lesson later on your road.','Sinf o‘yinida javob bering, ball yig‘ing va istalgan darsni keyinroq takrorlang.','Отвечайте в игре класса, копите баллы и повторяйте любой урок позже.'))]
    extra = f'''<section class="band tight"><div class="wrap"><div class="cta" style="--c:var(--turq)" data-reveal>
{T('pp.class.x.h','See this week’s timetable','Shu haftaning jadvalini ko‘ring','Расписание на эту неделю','h2')}
{T('pp.class.x.p','Both groups, on Tashkent time, with a live countdown to the next lesson.','Ikkala guruh, Toshkent vaqti bilan, keyingi darsgacha jonli hisoblagich bilan.','Обе группы по ташкентскому времени и живой отсчёт до следующего урока.','p','lead')}
<div class="row"><a class="btn primary" style="--c:var(--turq);--ci:#02201e" href="{R}learn.html">{T('h.nc.cta','Timetable','Dars jadvali','Расписание')}{ic('arrow')}</a></div></div></div></section>'''
    out['class'] = product_page('class', comp('class','clivedu.me'), feats, steps, 'JavaScript lesson engine · Netlify · Telegram login · live quiz rounds', extra,
        logo=f'<div class="logo"><img src="{R}assets/img/clivedu-logo.webp" alt="ClivEdu Class logo" width="72" height="72"></div>', open_label=T('pp.class.open','Open clivedu.me','clivedu.me’ni ochish','Открыть clivedu.me'))

    # ---------------- Sprachwerk
    feats = [
     ('train',('Linie A1','Linie A1','Linie A1'),('A metro line through 13 stations that follow the Goethe A1 topics, from Laute to Reisen.','Goethe A1 mavzulari bo‘yicha 13 bekatli metro chizig‘i: Laute’dan Reisen’gacha.','Линия метро из 13 станций по темам Goethe A1: от Laute до Reisen.')),
     ('board',('Slide lessons','Slayd darslar','Уроки-слайды'),('Grammar as slides: the formula, colour-coded examples, and a “Warum?” slide on why German works that way.','Grammatika slaydlarda: formula, rangli misollar va nemis tili nega shunday ekani haqida “Warum?” slaydi.','Грамматика в слайдах: формула, цветные примеры и слайд «Warum?» о том, почему в немецком так.')),
     ('refresh',('Review','Takrorlash','Повторение'),('Words come back when you’re about to forget them.','So‘zlar unutayotganingizda qaytib keladi.','Слова возвращаются, когда вы вот-вот их забудете.')),
     ('send',('Berlin Missions','Berlin Missions','Berlin Missions'),('Voiced role-plays: café, train station, doctor, hotel, a party.','Ovozli rolli o‘yinlar: kafe, vokzal, shifokor, mehmonxona, ziyofat.','Озвученные ролевые сценки: кафе, вокзал, врач, отель, вечеринка.')),
     ('mic',('Shadow Studio','Shadow Studio','Shadow Studio'),('Speak along with native audio, karaoke-style, then get scored.','Karaoke uslubida asl audio bilan birga gapiring va baho oling.','Говорите вместе с носителем, как в караоке, и получайте оценку.')),
     ('headphones',('Lazy Mode','Lazy Mode','Lazy Mode'),('A hands-free audio loop. Put the phone down and just listen.','Qo‘l tegizmasdan audio aylanma. Telefonni qo‘ying va shunchaki tinglang.','Аудио без рук. Положите телефон и просто слушайте.')),
     ('star',('Memory Galaxy','Memory Galaxy','Memory Galaxy'),('Every word is a star; watch your forgetting curve live.','Har bir so‘z yulduz; unutish egri chizig‘ingizni jonli kuzating.','Каждое слово — звезда; следите за кривой забывания вживую.')),
     ('bridge',('English Bridge','English Bridge','English Bridge'),('Decode German with your English: water → Wasser, ten → zehn.','Nemischani inglizchangiz bilan oching: water → Wasser, ten → zehn.','Расшифровывайте немецкий через английский: water → Wasser, ten → zehn.')),
     ('radar',('Genus Radar','Genus Radar','Genus Radar'),('Type any noun; the radar predicts der, die or das from its ending.','Istalgan otni yozing; radar oxiriga qarab der, die yoki das ni taxmin qiladi.','Введите любое существительное — радар угадает der, die или das по окончанию.')),
     ('wave',('Sound Lab','Sound Lab','Sound Lab'),('The alphabet, umlauts and minimal-pair ear training.','Alifbo, umlautlar va minimal juftliklar bilan eshitish mashqi.','Алфавит, умлауты и тренировка слуха на минимальных парах.')),
     ('game',('Games','O‘yinlar','Игры'),('Der·Die·Das Rush, Memory, Blitz and Zahlen-Funk.','Der·Die·Das Rush, Memory, Blitz va Zahlen-Funk.','Der·Die·Das Rush, Memory, Blitz и Zahlen-Funk.')),
     ('clock',('Hear the time','Vaqtni eshiting','Услышать время'),('Tap the clock on the start screen to hear the time in German.','Bosh ekrandagi soatni bosing — vaqtni nemischa eshitasiz.','Нажмите на часы на главном экране, чтобы услышать время по-немецки.')),
    ]
    steps = [(('Start at the Sound Lab','Sound Lab’dan boshlang','Начните с Sound Lab'),('Ten minutes with the sounds makes every word after it easier to read aloud.','Tovushlar bilan o‘n daqiqa keyingi har bir so‘zni ovoz chiqarib o‘qishni osonlashtiradi.','Десять минут со звуками — и каждое следующее слово легче читать вслух.')),
             (('Ride the line','Chiziq bo‘ylab yuring','Едьте по линии'),('One station at a time: greetings, numbers, family, food, the city.','Bekatma-bekat: salomlashish, sonlar, oila, ovqat, shahar.','Станция за станцией: приветствия, числа, семья, еда, город.')),
             (('Review and speak','Takrorlang va gapiring','Повторяйте и говорите'),('Daily review, then speak along in Shadow Studio and the Berlin Missions.','Kunlik takrorlash, keyin Shadow Studio va Berlin Missions’da birga gapiring.','Ежедневное повторение, затем говорите в Shadow Studio и Berlin Missions.'))]
    extra = f'''<section class="band tight"><div class="wrap"><div class="card" style="--c:var(--gold)" data-reveal>
<ul class="list-check" style="--c:var(--gold)">
<li>{ic('wifi')}{T('pp.sw.n1','Works offline after the first visit, and installs like an app.','Birinchi tashrifdan keyin oflayn ishlaydi va ilova kabi o‘rnatiladi.','Работает офлайн после первого визита и устанавливается как приложение.')}</li>
<li>{ic('mic')}{T('pp.sw.n2','Pronunciation scoring uses the browser’s German speech recognition; Chrome on desktop or Android works best.','Talaffuzni baholash brauzerning nemischa nutqni tanish funksiyasidan foydalanadi; kompyuter yoki Android’dagi Chrome eng yaxshi ishlaydi.','Оценка произношения использует распознавание немецкой речи в браузере; лучше всего — Chrome на компьютере или Android.')}</li>
<li>{ic('cloud')}{T('pp.sw.n3','Progress stays in your browser; optional Google sign-in merges it between devices without overwriting.','Natijalar brauzeringizda qoladi; ixtiyoriy Google orqali kirish ularni qurilmalar orasida ustiga yozmasdan birlashtiradi.','Прогресс хранится в браузере; вход через Google по желанию объединяет его между устройствами без перезаписи.')}</li>
</ul></div></div></section>'''
    out['sprachwerk'] = product_page('sprachwerk', comp('sprachwerk','sprachwerkclive.netlify.app'), feats, steps, 'HTML, CSS, JavaScript · service worker · Web Speech API · Netlify Functions · Netlify Blobs', extra,
        logo=f'<div class="logo"><img src="{R}assets/img/sprachwerk-logo.webp" alt="Sprachwerk logo" width="72" height="72"></div>')

    # ---------------- Reja
    feats = [
     ('calendar',('A real calendar','Haqiqiy taqvim','Настоящий календарь'),('Day, week, month and agenda views. Classes sit in their pairs, events and extra lessons around them, deadlines as red flags.','Kun, hafta, oy va ro‘yxat ko‘rinishlari. Darslar o‘z juftliklarida, tadbirlar va qo‘shimcha darslar atrofida, muddatlar qizil bayroqchalar bilan.','Вид дня, недели, месяца и списка. Пары стоят на своих местах, события и доп. занятия вокруг, дедлайны — красными флажками.')),
     ('hand',('Hold and drag','Bosib turing va suring','Зажмите и перетащите'),('Press and hold a class, drag it to another day or pair, then choose: only this time, or every week from now on. Undo is one tap away.','Darsni bosib turing, boshqa kun yoki juftlikka suring va tanlang: faqat shu safar yoki bundan buyon har hafta. Bekor qilish bir bosishda.','Зажмите пару, перетащите на другой день или пару и выберите: только в этот раз или каждую неделю. Отмена — одним касанием.')),
     ('repeat',('A and B weeks','A va B haftalar','Недели A и B'),('Classes that run every other week show up only in their week, so the timetable never lies.','Har ikki haftada bir bo‘ladigan darslar faqat o‘z haftasida chiqadi, jadval hech qachon adashtirmaydi.','Пары через неделю появляются только в свою неделю, и расписание не врёт.')),
     ('upload',('Deadlines with files','Fayl biriktirilgan muddatlar','Дедлайны с файлами'),('Give each assignment a date, a time and any files up to 45 MB: the brief, a photo of the board, a recording.','Har bir topshiriqqa sana, vaqt va 45 MB gacha istalgan fayl biriktiring: topshiriq matni, doska surati, yozuv.','У каждого задания дата, время и любые файлы до 45 МБ: условие, фото доски, запись.')),
     ('pen',('Notes during class','Dars paytida qaydlar','Заметки на паре'),('A quick note box for the class that is on right now. Homework becomes an assignment, an extra lesson lands in the calendar.','Hozir ketayotgan dars uchun tezkor qayd maydoni. Uy vazifasi topshiriqqa, qo‘shimcha dars taqvimga aylanadi.','Быстрая заметка для текущей пары. Домашка становится заданием, доп. занятие попадает в календарь.')),
     ('bell',('Reminders','Eslatmalar','Напоминания'),('Browser notifications a day and a few hours before each deadline, plus an .ics export so your phone calendar rings too.','Har bir muddatdan bir kun va bir necha soat oldin brauzer bildirishnomasi, telefon taqvimi ham eslatishi uchun .ics eksport.','Уведомления браузера за день и за несколько часов до дедлайна и экспорт .ics, чтобы напомнил и календарь телефона.')),
    ]
    steps = [(('Check the timetable','Jadvalni tekshiring','Проверьте расписание'),('Your subjects, pair times and A/B weeks are already in Settings. Drag anything that changed.','Fanlaringiz, juftlik vaqtlari va A/B haftalar Sozlamalarda tayyor. O‘zgarganini surib qo‘ying.','Предметы, время пар и недели A/B уже в настройках. Перетащите то, что изменилось.')),
             (('Add what is due','Muddatlarni qo‘shing','Добавьте дедлайны'),('Each assignment gets a deadline, files and reminders.','Har bir topshiriq muddat, fayl va eslatmalarga ega bo‘ladi.','У каждого задания дедлайн, файлы и напоминания.')),
             (('Open Today','Bugunni oching','Откройте «Сегодня»'),('See the class that is on now, write notes, and tick off what is done.','Hozirgi darsni ko‘ring, qayd yozing va bajarilganini belgilang.','Смотрите текущую пару, пишите заметки и отмечайте сделанное.'))]
    out['reja'] = product_page('reja', comp('reja','clivesystems.netlify.app/reja'), feats, steps, 'HTML, CSS, JavaScript · IndexedDB for files · Notifications · service worker · .ics export', '',
        open_label=T('pp.reja.open','Open Reja','Reja’ni ochish','Открыть Reja'))

    # ---------------- Vaqt
    feats = [
     ('leaf',('Grow a garden','Bog‘ o‘stiring','Растите сад'),('34 Uzbek plants in five rarity tiers, from lola and rayhon to chinor, lotus and the eight-point star flower. Each one is drawn with real light and shade, and about one session in 25 grows a golden one.','Beshta noyoblik darajasidagi 34 ta o‘zbek o‘simligi: lola va rayhondan chinor, nilufar va sakkiz qirrali yulduzgulgacha. Har biri haqiqiy yorug‘lik va soya bilan chizilgan, taxminan har 25 sessiyadan biri oltin o‘simlik beradi.','34 узбекских растения пяти уровней редкости: от лолы и райхона до чинары, лотоса и восьмиконечного звёздного цветка. Каждое нарисовано с настоящим светом и тенью, а примерно каждая 25-я сессия даёт золотое.')),
     ('store',('The Bazaar','Bozor','Базар'),('Spend focus coins on seeds, 16 decorations (from a tandir oven to a little minaret), six sceneries and streak freezes.','Fokus tangalarini urug‘lar, 16 ta bezak (tandirdan kichik minoragacha), oltita manzara va seriya himoyasiga sarflang.','Тратьте монеты фокуса на семена, 16 украшений (от тандыра до маленького минарета), шесть пейзажей и заморозки серии.')),
     ('star',('Levels and daily quests','Darajalar va kunlik topshiriqlar','Уровни и ежедневные задания'),('Every focused minute is XP. Climb from Seed to Elder chinor, and pick up three fresh quests each day.','Har bir fokusli daqiqa XP beradi. Urug‘dan Keksa chinorgacha ko‘tariling va har kuni uchta yangi topshiriq oling.','Каждая минута фокуса — это XP. Растите от Семени до Старой чинары и берите три новых задания каждый день.')),
     ('trophy',('57 awards','57 ta yutuq','57 наград'),('Bronze to diamond, across growth, time, streaks, depth, habits and more. Each one pays out coins.','Bronzadan olmosgacha: o‘sish, vaqt, seriyalar, chuqurlik, odatlar va boshqalar. Har biri tanga beradi.','От бронзы до бриллианта: рост, время, серии, глубина, привычки и другое. Каждая приносит монеты.')),
     ('shield',('Deep focus','Chuqur fokus','Глубокий фокус'),('Strict: leave the tab and your plant wilts. Gentle: it only counts the interruptions.','Qat’iy: varaqni tark etsangiz, o‘simlik so‘liydi. Yumshoq: faqat chalg‘ishlar sanaladi.','Строгий: ушли с вкладки — растение вянет. Мягкий: только считаются отвлечения.')),
     ('timer',('Three ways to time','Vaqtni o‘lchashning uch usuli','Три режима времени'),('Timer with one-tap presets, Pomodoro cycles with short and long breaks, or Flow that counts up.','Bir bosishda tanlanadigan taymer, qisqa va uzun tanaffusli Pomodoro yoki oldinga sanaydigan Flow.','Таймер с быстрыми пресетами, циклы Pomodoro с короткими и длинными перерывами или Flow со счётом вверх.')),
     ('sun',('A living dial','Jonli siferblat','Живой циферблат'),('The sky in the dial follows your time of day. Breaks bring a breathing circle and a stretch tip.','Siferblatdagi osmon kun vaqtiga qarab o‘zgaradi. Tanaffusda nafas doirasi va cho‘zilish maslahati chiqadi.','Небо в циферблате меняется со временем суток. В перерывах — дыхательный круг и совет размяться.')),
     ('tag',('Tags and tasks','Teglar va vazifalar','Теги и задачи'),('See where your hours go, pick a task, focus on it and tick it off.','Soatlaringiz qayerga ketishini ko‘ring, vazifani tanlang, unga e’tibor qarating va belgilang.','Смотрите, куда уходят часы, выбирайте задачу, сосредоточьтесь и отметьте её.')),
     ('chart',('Stats','Statistika','Статистика'),('The week by tag, a month calendar, your best hours, how focused you felt, and a 26-week heatmap.','Teglar bo‘yicha hafta, oylik taqvim, eng samarali soatlaringiz, fokus hissiyotingiz va 26 haftalik xarita.','Неделя по тегам, календарь месяца, лучшие часы, ваши оценки фокуса и тепловая карта за 26 недель.')),
     ('clock',('Time tracker','Vaqt hisoblagichi','Трекер времени'),('Log time you spent away from the screen, edit any session, export to CSV.','Ekrandan tashqarida o‘tkazgan vaqtni yozing, istalgan sessiyani tahrirlang, CSV ga eksport qiling.','Записывайте время вне экрана, правьте любую сессию, экспортируйте в CSV.')),
     ('headphones',('Sounds and mini timer','Ovozlar va mini taymer','Звуки и мини-таймер'),('Ten real recordings to mix: rain drops, a thunderstorm, a mountain stream, ocean waves, a campfire, wind in the trees, birdsong, night crickets, wind chimes and a ticking clock. Plus a floating timer window where supported.','Aralashtirish uchun o‘nta haqiqiy yozuv: yomg‘ir tomchilari, momaqaldiroq, tog‘ soyi, dengiz to‘lqinlari, gulxan, daraxtlardagi shamol, qushlar sayrashi, tungi chirildoqlar, shamol qo‘ng‘iroqchalari va soat. Qo‘llansa, suzuvchi taymer oynasi ham bor.','Десять настоящих записей для микса: капли дождя, гроза, горный ручей, морские волны, костёр, ветер в деревьях, пение птиц, ночные сверчки, музыка ветра и тиканье часов. Где поддерживается — плавающее окно таймера.')),
     ('wifi',('Offline and private','Oflayn va shaxsiy','Офлайн и приватно'),('Works without internet and installs like an app. Your data stays on your device unless you sync it.','Internetsiz ishlaydi va ilova kabi o‘rnatiladi. Sinxronlamaguningizcha ma’lumotlaringiz qurilmangizda qoladi.','Работает без интернета и ставится как приложение. Данные остаются на устройстве, пока вы их не синхронизируете.')),
    ]
    steps = [(('Choose a seed and a tag','Urug‘ va teg tanlang','Выберите семя и тег'),('Set the time on the dial, pick what you’re working on.','Siferblatda vaqtni belgilang, nima ustida ishlayotganingizni tanlang.','Задайте время на циферблате и выберите, над чем работаете.')),
             (('Press start, stay','Boshlashni bosing, qoling','Нажмите старт и останьтесь'),('Keep the tab open. Your plant grows in real time.','Varaqni ochiq qoldiring. O‘simligingiz real vaqtda o‘sadi.','Не закрывайте вкладку. Растение растёт в реальном времени.')),
             (('Watch the garden grow','Bog‘ o‘sishini kuzating','Смотрите, как растёт сад'),('Every session lands in your garden and your stats.','Har bir sessiya bog‘ingizga va statistikangizga tushadi.','Каждая сессия попадает в ваш сад и статистику.'))]
    keys = [('Space',('Start or pause','Boshlash yoki pauza','Старт или пауза')),('1 · 2 · 3',('Timer, Pomodoro, Flow','Taymer, Pomodoro, Flow','Таймер, Pomodoro, Flow')),('↑ ↓',('Add or remove 5 minutes','5 daqiqa qo‘shish yoki ayirish','Прибавить или убавить 5 минут')),('F',('Full screen','To‘liq ekran','Полный экран')),('M',('Sounds on or off','Ovozlarni yoqish yoki o‘chirish','Звуки вкл. или выкл.')),('G · B · A',('Garden, Bazaar, awards','Bog‘, bozor, yutuqlar','Сад, базар, награды')),('S · T',('Stats, tasks','Statistika, vazifalar','Статистика, задачи'))]
    kk = ''.join(f'<div><span class="kbd">{esc(k)}</span>{T(f"pp.vaqt.k{i}",*v)}</div>' for i,(k,v) in enumerate(keys))
    extra = f'''<section class="band"><div class="wrap" style="--acc:var(--green)">
{sh('pp.vaqt.sp.l','The seeds','Urug‘lar','Семена','pp.vaqt.sp.h','34 plants from home','Uyimizdan 34 ta o‘simlik','34 растения из дома',('pp.vaqt.sp.p','Lola and paxta are free. The other 32 unlock in the Bazaar with coins you earn by focusing, from common to legendary. Bigger trees want longer sessions.','Lola va paxta bepul. Qolgan 32 tasi fokus orqali topgan tangalaringiz bilan Bozorda ochiladi: oddiydan afsonaviygacha. Katta daraxtlar uzunroq sessiyalarni xohlaydi.','Лола и пахта бесплатны. Остальные 32 открываются на Базаре за монеты, заработанные фокусом, — от обычных до легендарных. Большим деревьям нужны сессии длиннее.'))}
<div class="grid species" id="species"></div></div></section>
<section class="band tight"><div class="wrap grid g2" style="align-items:start;--acc:var(--green)">
<div>{sh('pp.vaqt.k.l','Keyboard','Klaviatura','Клавиатура','pp.vaqt.k.h','Shortcuts','Tezkor tugmalar','Горячие клавиши')}</div>
<div class="card keys" data-reveal>{kk}</div></div></section>'''
    J('pp.vaqt.free','Free','Bepul','Бесплатно'); J('pp.vaqt.coins','{n} coins','{n} tanga','{n} монет'); J('pp.vaqt.min','best from {n} min','{n} daqiqadan','лучше от {n} мин')
    pic = f'<div class="isl" id="vq-island" aria-hidden="true"></div>'
    out['vaqt'] = product_page('vaqt', pic, feats, steps, 'HTML, CSS, JavaScript · SVG plants · Web Audio · service worker · Document Picture-in-Picture', extra,
        logo=f'<div class="logo">{vaqt_icon("pvi")}</div>', open_label=T('pp.vaqt.open','Open Vaqt','Vaqt’ni ochish','Открыть Vaqt'),
        sec_btn=f'<button class="btn ghost" id="vq-25" style="--c:var(--green)">{ic("timer")}{T("pp.vaqt.25","Start 25 minutes now","Hozir 25 daqiqa boshlash","Начать 25 минут сейчас")}</button>')
    return out

def build():
    pages = build_all()
    titles = {'ustaxona':('Ustaxona · learn the web by building it','Ustaxona · vebni qurib o‘rganing','Ustaxona · учите веб, создавая его','Ustaxona: learn HTML and CSS by building websites for the shops on one street. The client’s sketch sits over your page, you tap anything to see its code, and you get paid when it matches. Free, in Uzbek, English and Russian.'),
              'shaxmat':('Shaxmat · chess, beautifully','Shaxmat · chiroyli shaxmat','Shaxmat · шахматы, красиво','Shaxmat: chess against eight bots, with a friend on one phone or online through Clivo. Daily puzzles, game review, and piece sets and boards to collect. Free, in Uzbek, English and Russian.'),
              'hisob':('Hisob · maths you can touch','Hisob · qo‘l bilan his qilinadigan matematika','Hisob · математика, которую можно потрогать','Hisob: maths you can touch. Number lines you drag, equations on balance scales, fractions you shade and a daily target puzzle. Every wrong answer explained. Free, in Uzbek, English and Russian.'),
              'gap':('Gap · Russian in Tashkent','Gap · Toshkentda rus tili','Gap · русский в Ташкенте','Gap: learn Russian by building sentences from word tiles, with every ending explained through its Uzbek twin. Free, offline, synced with c-ID.'),
              'clivo':('Clivo · the orbit messenger','Clivo · orbita messenjeri','Clivo · мессенджер орбиты','Clivo: the messenger of the Clive orbit. A chat for every project, progress cards and games you play together. Sign in with c-ID.'),
              'class':('ClivEdu Class','ClivEdu Class','ClivEdu Class','ClivEdu Class at clivedu.me: the live classroom for Clive’s English groups.'),
              'sprachwerk':('Sprachwerk','Sprachwerk','Sprachwerk','Sprachwerk: learn German with Linie A1, slide lessons, Berlin Missions and Shadow Studio.'),
              'reja':('Reja · study planner','Reja · o‘qish rejasi','Reja · планировщик учёбы','Reja: a study and life planner with a real calendar, A/B weeks, drag-to-move classes, deadlines with files and reminders.'),
              'vaqt':('Vaqt · focus garden','Vaqt · fokus bog‘i','Vaqt · сад фокуса','Vaqt: a focus timer and time tracker that grows an Uzbek garden. 34 plants, a bazaar, levels and 57 awards. Free, offline, in three languages.')}
    out = {}
    for pid, body in pages.items():
        en,uz,ru,desc = titles[pid]
        scripts = ['assets/js/garden.js','assets/js/vaqtpage.js'] if pid == 'vaqt' else []
        out[P(pid)['page']] = page('product', R, f'pt.p.{pid}', en, uz, ru, desc, body, CSS, scripts)
    return out
