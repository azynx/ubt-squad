// Lessons: Writing Task 1, Writing Task 2, Speaking, and the C2 reading lesson.
import type { Lesson } from '../types';
import { card, ch, gap, ord } from './build';

export const LESSONS_B: Lesson[] = [
  // ---------------------------------------------------------------- READING
  {
    id: 'r5', module: 'reading', cefr: 'C2', minutes: 14,
    title: ['Позиция автора, вывод из текста и сложные MCQ', 'Автор ұстанымы, мәтіннен қорытынды және күрделі MCQ'],
    goal: ['Брать баллы в третьем, самом трудном тексте', 'Үшінші, ең қиын мәтіннен ұпай жинау'],
    cards: [
      card(
        ['Третий текст — это спор', 'Үшінші мәтін — пікірталас'],
        [
          'В нём проверяют не факты, а отношение автора. Ищи слова оценки:\n• {surprisingly}, {unfortunately}, {so-called}, {merely}\n• {claims}, {alleges} — автор держит дистанцию\n• {shows}, {demonstrates} — автор согласен',
          'Онда фактілер емес, автордың көзқарасы тексеріледі. Бағалау сөздерін ізде:\n• {surprisingly}, {unfortunately}, {so-called}, {merely}\n• {claims}, {alleges} — автор қашықтық сақтайды\n• {shows}, {demonstrates} — автор келіседі',
        ],
        'The so-called "miracle diet" has, unsurprisingly, failed every controlled trial.   →   sceptical', 'yellow',
      ),
      card(
        ['Вывод — то, что обязательно следует из текста', 'Қорытынды — мәтіннен міндетті түрде шығатын нәрсе'],
        [
          'Ответ не написан прямо, но его можно доказать строками текста.\nПроверка: могу ли я показать предложения, из которых это следует обязательно?\n«Скорее всего, так и есть в жизни» — не вывод.',
          'Жауап тікелей жазылмаған, бірақ оны мәтін жолдарымен дәлелдеуге болады.\nТексеру: бұл міндетті түрде шығатын сөйлемдерді көрсете аламын ба?\n«Өмірде солай шығар» — қорытынды емес.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Четыре типа неверных вариантов', 'Қате нұсқалардың төрт түрі'],
        [
          'В сложном multiple choice все варианты содержат слова из текста. Неверные варианты:\n• верно, но отвечает на другой вопрос\n• слишком категорично: {all}, {never}, {always}\n• причина и следствие поменяны местами\n• в тексте этого нет\nСначала ответь на вопрос своими словами, потом ищи похожий вариант.',
          'Күрделі multiple choice-та барлық нұсқада мәтіндегі сөздер бар. Қате нұсқалар:\n• дұрыс, бірақ басқа сұраққа жауап береді\n• тым кесімді: {all}, {never}, {always}\n• себеп пен салдар орны ауыстырылған\n• мәтінде бұл жоқ\nАлдымен сұраққа өз сөзіңмен жауап бер, содан кейін ұқсас нұсқаны ізде.',
        ],
        undefined, 'green',
      ),
      card(
        ['Вопросы обо всём тексте', 'Бүкіл мәтін туралы сұрақтар'],
        [
          'Главная цель автора и лучший заголовок определяются по вступлению, заключению и по тому, куда поворачивает аргумент.\nВарианты, которые описывают один абзац или одну деталь, неверны.',
          'Автордың негізгі мақсаты мен ең дұрыс тақырып кіріспе, қорытынды және аргументтің қай жаққа бұрылатыны арқылы анықталады.\nБір абзацты немесе бір детальды сипаттайтын нұсқалар қате.',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Как автор относится к диете?', 'Автор диетаға қалай қарайды?'],
        [['Скептически', 'Күмәнмен'], ['С восторгом', 'Сүйсініспен'], ['Нейтрально', 'Бейтарап']], 0,
        ['"So-called" и "unsurprisingly" показывают недоверие.', '"So-called" және "unsurprisingly" сөздері сенімсіздікті көрсетеді.'],
        'The so-called "miracle diet" has, unsurprisingly, failed every controlled trial.'),
      ch(['Что показывает глагол "claims"?', '"Claims" етістігі нені көрсетеді?'],
        [
          ['Автор согласен с компанией', 'Автор компаниямен келіседі'],
          ['Автор не берёт на себя ответственность за это утверждение', 'Автор бұл тұжырым үшін жауапкершілікті өз мойнына алмайды'],
        ], 1,
        ['Claims — дистанция: это слова компании, а не автора.', 'Claims — қашықтық: бұл автордың емес, компанияның сөзі.'],
        'The company claims that its product is completely safe.'),
      ch(['Какой вывод следует из текста?', 'Мәтіннен қандай қорытынды шығады?'],
        ['The project faced serious difficulties.', 'The bridge was unsafe.', 'The engineers were dismissed.'], 0,
        ['Бюджет вырос втрое, инженеры ушли — трудности доказаны. Остальное в тексте не сказано.', 'Бюджет үш есе өсті, инженерлер кетті — қиындықтар дәлелденген. Қалғаны мәтінде айтылмаған.'],
        'By the time the bridge opened, its budget had tripled and two chief engineers had resigned.'),
      ch(['В тексте: "many researchers suggest". В варианте ответа: "all scientists agree". Что не так?', 'Мәтінде: "many researchers suggest". Жауап нұсқасында: "all scientists agree". Қатесі неде?'],
        [
          ['Вариант слишком категоричен', 'Нұсқа тым кесімді'],
          ['Вариант верный', 'Нұсқа дұрыс'],
        ], 0,
        ['Many ≠ all, suggest ≠ agree.', 'Many ≠ all, suggest ≠ agree.']),
    ],
    takeaway: ['Читай оценочные слова автора. Вывод должен доказываться строками текста.', 'Автордың бағалау сөздерін оқы. Қорытынды мәтін жолдарымен дәлелденуі керек.'],
  },

  // ------------------------------------------------------------ WRITING · 1
  {
    id: 'w1a', module: 'writing1', cefr: 'B1', free: true, minutes: 12,
    title: ['Task 1: структура отчёта и overview', 'Task 1: есеп құрылымы және overview'],
    goal: ['Писать отчёт по графику из четырёх понятных абзацев', 'График бойынша төрт түсінікті абзацтан тұратын есеп жазу'],
    cards: [
      card(
        ['Что требуется', 'Не талап етіледі'],
        [
          '20 минут, от 150 слов. Нужно описать график, таблицу, схему или карту.\nПиши только то, что видно в данных. Причины и своё мнение не нужны — за них баллы не добавляют.',
          '20 минут, кемінде 150 сөз. График, кесте, сұлба немесе картаны сипаттау керек.\nТек деректерде көрініп тұрғанды жаз. Себептер мен өз пікіріңнің қажеті жоқ — олар үшін ұпай қосылмайды.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Четыре абзаца', 'Төрт абзац'],
        [
          '1. Introduction — перефразируй условие одним предложением.\n2. Overview — две главные особенности без цифр.\n3. Body 1 — детали с цифрами.\n4. Body 2 — детали с цифрами.',
          '1. Introduction — тапсырма шартын бір сөйлеммен басқаша айт.\n2. Overview — екі негізгі ерекшелік, сандарсыз.\n3. Body 1 — сандармен берілген детальдар.\n4. Body 2 — сандармен берілген детальдар.',
        ],
        'The bar chart illustrates how many tourists travelled to three cities between 2010 and 2020.', 'pink',
      ),
      card(
        ['Overview решает оценку', 'Overview бағаны шешеді'],
        [
          'Без ясного overview оценка за Task Achievement не поднимется выше 5.\nНачни с {Overall, it is clear that…}. Что искать:\n• что выросло или упало сильнее всего\n• что было самым большим и самым маленьким\n• общее направление',
          'Анық overview болмаса, Task Achievement бағасы 5-тен аспайды.\n{Overall, it is clear that…} деп баста. Не іздеу керек:\n• не ең қатты өсті немесе төмендеді\n• не ең үлкен және ең кіші болды\n• жалпы бағыт',
        ],
        'Overall, car use rose steadily over the period, while travel by bus declined.', 'green',
      ),
      card(
        ['Выбирай и сравнивай', 'Таңда және салыстыр'],
        [
          'Перечислять каждую цифру не нужно. Сгруппируй похожие данные, назови ключевые значения и сравни их между собой.\nКритерий так и сформулирован: «выбирает и сообщает главные особенности, делает сравнения».',
          'Әр санды тізіп шығудың қажеті жоқ. Ұқсас деректерді топтап, негізгі мәндерді ата және өзара салыстыр.\nКритерийдің өзі солай айтады: «негізгі ерекшеліктерді таңдап хабарлайды, салыстырулар жасайды».',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Где стоит overview и что в нём?', 'Overview қайда тұрады және онда не болады?'],
        [
          ['После введения; главные тренды без цифр', 'Кіріспеден кейін; негізгі трендтер, сандарсыз'],
          ['В конце; все цифры графика', 'Соңында; графиктің барлық саны'],
          ['Его можно не писать', 'Оны жазбауға да болады'],
        ], 0,
        ['Overview — второй абзац, общая картина.', 'Overview — екінші абзац, жалпы көрініс.']),
      ch(['Какое предложение подходит для Task 1?', 'Қай сөйлем Task 1-ге сай келеді?'],
        [
          'I think the government should invest in buses.',
          'Bus use fell from 40% to 25% between 2000 and 2020.',
          'This happened because petrol became cheaper.',
        ], 1,
        ['Только данные: без мнения и без причин.', 'Тек деректер: пікірсіз және себепсіз.']),
      ch(['Лучший парафраз условия:', 'Шарттың ең жақсы парафразы:'],
        [
          'The chart shows the number of tourists visiting three cities.',
          'The bar chart illustrates how many tourists travelled to three cities.',
        ], 1,
        ['Изменены глагол и структура, смысл тот же.', 'Етістік пен құрылым өзгерген, мағынасы сол.'],
        'The chart shows the number of tourists visiting three cities.'),
      ord(['Расставь абзацы отчёта', 'Есеп абзацтарын ретімен қой'], ['Introduction', 'Overview', 'Body 1', 'Body 2'],
        ['Введение → общая картина → детали.', 'Кіріспе → жалпы көрініс → детальдар.']),
    ],
    takeaway: ['Введение, overview без цифр, два абзаца с цифрами. Никакого мнения.', 'Кіріспе, сансыз overview, сандары бар екі абзац. Ешқандай пікір жоқ.'],
  },
  {
    id: 'w1b', module: 'writing1', cefr: 'B2', minutes: 13,
    title: ['Язык трендов и сравнений', 'Трендтер мен салыстыру тілі'],
    goal: ['Описывать рост, падение и разницу точно и разнообразно', 'Өсуді, төмендеуді және айырмашылықты дәл әрі түрлендіріп сипаттау'],
    cards: [
      card(
        ['Две конструкции вместо одной', 'Бір құрылымның орнына екеу'],
        [
          'Глагол + наречие: {rose sharply}, {fell gradually}.\nПрилагательное + существительное: {a sharp rise}, {a gradual fall}.\nЧередуй их — это балл и за лексику, и за грамматику.',
          'Етістік + үстеу: {rose sharply}, {fell gradually}.\nСын есім + зат есім: {a sharp rise}, {a gradual fall}.\nОларды алмастырып қолдан — бұл лексикаға да, грамматикаға да ұпай.',
        ],
        'Prices fell sharply.   =   There was a sharp fall in prices.', 'yellow',
      ),
      card(
        ['Словарь движения', 'Қозғалыс сөздігі'],
        [
          '• рост: {rise}, {increase}, {grow}, {climb}\n• резкий рост: {surge}, {soar}\n• падение: {fall}, {decline}, {drop}, {decrease}\n• резкое падение: {plummet}, {plunge}\n• без изменений: {remain stable}, {level off}\n• колебания: {fluctuate}\n• максимум: {peak at}; минимум: {hit a low of}',
          '• өсу: {rise}, {increase}, {grow}, {climb}\n• күрт өсу: {surge}, {soar}\n• төмендеу: {fall}, {decline}, {drop}, {decrease}\n• күрт төмендеу: {plummet}, {plunge}\n• өзгеріссіз: {remain stable}, {level off}\n• ауытқу: {fluctuate}\n• ең жоғары нүкте: {peak at}; ең төменгі: {hit a low of}',
        ],
        undefined, 'pink',
      ),
      card(
        ['Предлоги с цифрами', 'Сандармен қолданылатын предлогтар'],
        [
          '• {rose from 10 to 20} — от и до\n• {rose by 10} — на сколько\n• {a rise of 10} — рост в размере\n• {stood at 20}, {peaked at 30} — значение\n• {in 2010}, {between 2010 and 2020}, {over the period}',
          '• {rose from 10 to 20} — неден неге дейін\n• {rose by 10} — қаншаға\n• {a rise of 10} — өсім мөлшері\n• {stood at 20}, {peaked at 30} — мәні\n• {in 2010}, {between 2010 and 2020}, {over the period}',
        ],
        undefined, 'green',
      ),
      card(
        ['Сравнения и времена', 'Салыстыру және шақтар'],
        [
          '{twice as many… as}, {three times higher than}, {slightly more than}, {far fewer… than}, {the highest proportion}.\nКонтраст: {while}, {whereas}.\nПрошедшие годы — Past Simple. Прогноз: {is expected to}, {is projected to}.',
          '{twice as many… as}, {three times higher than}, {slightly more than}, {far fewer… than}, {the highest proportion}.\nҚарама-қарсылық: {while}, {whereas}.\nӨткен жылдар — Past Simple. Болжам: {is expected to}, {is projected to}.',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      gap(['Вставь предлог', 'Предлогты қой'], 'Sales rose ___ 200 to 350 units.', ['from'],
        ['From… to… — от и до.', 'From… to… — неден неге дейін.']),
      gap(['Вставь предлог', 'Предлогты қой'], 'Unemployment increased ___ 5% (from 10% to 15%).', ['by'],
        ['By показывает, на сколько изменилось значение.', 'By мәннің қаншаға өзгергенін көрсетеді.']),
      ch(['Как сказать это короче?', 'Мұны қалай қысқа айтуға болады?'],
        ['It peaked at 80% in 2015.', 'It rose by 80% in 2015.', 'It fluctuated at 80% in 2015.'], 0,
        ['Peak at = достичь максимума.', 'Peak at = ең жоғары нүктеге жету.'],
        'The figure reached its highest point of 80% in 2015.'),
      ch(['Какой вариант означает то же самое?', 'Қай нұсқа сол мағынаны береді?'],
        ['Prices fell sharply.', 'Prices fell gradually.', 'Prices rose sharply.'], 0,
        ['A sharp fall = fell sharply.', 'A sharp fall = fell sharply.'], 'There was a sharp fall in prices.'),
    ],
    takeaway: ['Чередуй «rose sharply» и «a sharp rise». Следи за предлогами from, to, by, at.', '«Rose sharply» пен «a sharp rise» тіркестерін алмастыр. From, to, by, at предлогтарын қадағала.'],
  },

  // ------------------------------------------------------------ WRITING · 2
  {
    id: 'w2a', module: 'writing2', cefr: 'B1', free: true, minutes: 12,
    title: ['Task 2: типы эссе и разбор вопроса', 'Task 2: эссе түрлері және сұрақты талдау'],
    goal: ['Понимать, что именно спрашивают, и отвечать на все части вопроса', 'Нақты не сұралып тұрғанын түсініп, сұрақтың барлық бөлігіне жауап беру'],
    cards: [
      card(
        ['Что требуется', 'Не талап етіледі'],
        [
          '40 минут, от 250 слов. Task 2 даёт две трети оценки за Writing.\nЧетыре критерия по 25%: Task Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy.',
          '40 минут, кемінде 250 сөз. Task 2 Writing бағасының үштен екісін береді.\nТөрт критерий, әрқайсысы 25%: Task Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Пять типов вопроса', 'Сұрақтың бес түрі'],
        [
          '• Opinion: {To what extent do you agree or disagree?}\n• Discussion: {Discuss both views and give your own opinion.}\n• Advantages and disadvantages: {Do the advantages outweigh the disadvantages?}\n• Problem and solution: {What are the causes? What measures can be taken?}\n• Two-part question: два разных вопроса',
          '• Opinion: {To what extent do you agree or disagree?}\n• Discussion: {Discuss both views and give your own opinion.}\n• Advantages and disadvantages: {Do the advantages outweigh the disadvantages?}\n• Problem and solution: {What are the causes? What measures can be taken?}\n• Two-part question: екі бөлек сұрақ',
        ],
        undefined, 'pink',
      ),
      card(
        ['Разбор вопроса за две минуты', 'Сұрақты екі минутта талдау'],
        [
          'Найди три вещи:\n• тема — о чём вопрос\n• фокус — какой именно аспект темы\n• задание — что нужно сделать\nЕсли ответить не на все части или уйти от фокуса, Task Response не поднимется выше 5.',
          'Үш нәрсені тап:\n• тақырып — сұрақ не туралы\n• фокус — тақырыптың нақты қай қыры\n• тапсырма — не істеу керек\nБарлық бөлікке жауап бермесең немесе фокустан ауытқысаң, Task Response 5-тен аспайды.',
        ],
        'Some people think universities should only offer subjects that are useful for the economy. To what extent do you agree?', 'green',
      ),
      card(
        ['План за пять минут', 'Бес минутта жоспар'],
        [
          'Запиши позицию, две главные идеи и по одному примеру к каждой.\nПлан экономит время: не придётся придумывать аргументы посреди абзаца и переписывать.',
          'Ұстанымыңды, екі негізгі идеяны және әрқайсысына бір мысалдан жаз.\nЖоспар уақыт үнемдейді: абзацтың ортасында аргумент ойлап тауып, қайта жазудың қажеті болмайды.',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Какой это тип вопроса?', 'Бұл сұрақтың қай түрі?'],
        ['Opinion', 'Discussion', 'Problem and solution'], 1,
        ['Нужно обсудить обе точки зрения и дать своё мнение.', 'Екі көзқарасты да талқылап, өз пікіріңді айту керек.'],
        'Discuss both views and give your own opinion.'),
      ch(['На сколько частей нужно ответить?', 'Неше бөлікке жауап беру керек?'],
        [['На одну: только причины', 'Біреуіне: тек себептер'], ['На две: причины и решения', 'Екеуіне: себептер мен шешімдер']], 1,
        ['Каждая часть вопроса должна быть раскрыта.', 'Сұрақтың әр бөлігі ашылуы керек.'],
        'What are the causes of this problem and what measures can be taken?'),
      ch(['Каков фокус вопроса?', 'Сұрақтың фокусы қандай?'],
        [
          ['Образование в целом', 'Жалпы білім беру'],
          ['Начало школы в четыре года', 'Мектепті төрт жаста бастау'],
          ['Зарплаты учителей', 'Мұғалімдердің жалақысы'],
        ], 1,
        ['Эссе об образовании в целом будет не по фокусу.', 'Жалпы білім беру туралы эссе фокустан тыс болады.'],
        'Some people believe that children should start school at the age of four. To what extent do you agree or disagree?'),
      ch(['Что будет, если написать 190 слов вместо 250?', '250 сөздің орнына 190 сөз жазсаң не болады?'],
        [
          ['Ничего, если нет ошибок', 'Қате болмаса, ештеңе болмайды'],
          ['Идеи не будут раскрыты, и балл за Task Response снизится', 'Идеялар ашылмай қалады да, Task Response балы төмендейді'],
        ], 1,
        ['Короткий ответ не может полностью раскрыть позицию.', 'Қысқа жауап ұстанымды толық аша алмайды.']),
    ],
    takeaway: ['Тема, фокус, задание. Ответь на каждую часть вопроса.', 'Тақырып, фокус, тапсырма. Сұрақтың әр бөлігіне жауап бер.'],
  },
  {
    id: 'w2b', module: 'writing2', cefr: 'B2', minutes: 14,
    title: ['Структура эссе на band 7: четыре абзаца и PEEL', 'Band 7 эссе құрылымы: төрт абзац және PEEL'],
    goal: ['Писать абзацы, в которых идея развита до конца', 'Идеясы соңына дейін дамытылған абзацтар жазу'],
    cards: [
      card(
        ['Каркас', 'Қаңқа'],
        [
          '• Introduction — 2 предложения: парафраз вопроса и твой тезис\n• Body 1 — первая идея\n• Body 2 — вторая идея\n• Conclusion — 1–2 предложения: вывод без новых идей\nВремя: 5 минут на план, 30 на текст, 5 на проверку.',
          '• Introduction — 2 сөйлем: сұрақтың парафразы және сенің тезисің\n• Body 1 — бірінші идея\n• Body 2 — екінші идея\n• Conclusion — 1–2 сөйлем: жаңа идеясыз қорытынды\nУақыт: жоспарға 5 минут, мәтінге 30, тексеруге 5.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Тезис — прямой ответ на вопрос', 'Тезис — сұраққа тікелей жауап'],
        [
          'Позиция должна быть понятна уже из введения и не меняться до конца.\n• {I completely agree that…}\n• {While I accept that…, I believe that…}\nФраза «у этого вопроса есть плюсы и минусы» — не тезис.',
          'Ұстаным кіріспеден-ақ түсінікті болып, соңына дейін өзгермеуі керек.\n• {I completely agree that…}\n• {While I accept that…, I believe that…}\n«Бұл мәселенің артықшылығы да, кемшілігі де бар» деген сөйлем — тезис емес.',
        ],
        'I strongly agree that governments should invest more in public transport.', 'pink',
      ),
      card(
        ['Абзац по схеме PEEL', 'PEEL сұлбасы бойынша абзац'],
        [
          '• Point — главная мысль абзаца\n• Explain — почему это так\n• Example — конкретный пример\n• Link — вывод, который возвращает к вопросу\nОдна идея, развитая до конца, сильнее трёх идей списком.',
          '• Point — абзацтың негізгі ойы\n• Explain — неге олай\n• Example — нақты мысал\n• Link — сұраққа қайта оралтатын түйін\nСоңына дейін дамытылған бір идея тізіммен берілген үш идеядан күштірек.',
        ],
        'One major benefit of remote work is improved productivity. Without a daily commute, employees have more time and energy. For instance, a programmer who saves two hours of travel can finish a project sooner. As a result, both workers and companies gain.', 'green',
      ),
      card(
        ['Заключение', 'Қорытынды'],
        [
          'Начни с {In conclusion,} и повтори позицию другими словами.\nНовых аргументов и примеров в заключении быть не должно.\nЭссе без заключения теряет баллы за Task Response: оставь на него две минуты.',
          '{In conclusion,} деп бастап, ұстанымыңды басқа сөздермен қайтала.\nҚорытындыда жаңа аргументтер мен мысалдар болмауы керек.\nҚорытындысыз эссе Task Response бойынша ұпай жоғалтады: оған екі минут қалдыр.',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ord(['Собери абзац по схеме PEEL', 'PEEL сұлбасымен абзац құрастыр'],
        [
          'One major benefit of remote work is improved productivity.',
          'Without a daily commute, employees have more time and energy.',
          'For instance, a programmer who saves two hours of travel can finish a project sooner.',
          'As a result, both workers and companies gain.',
        ],
        ['Мысль → объяснение → пример → вывод.', 'Ой → түсіндіру → мысал → түйін.']),
      ch(['Какой вариант — ясный тезис?', 'Қай нұсқа — анық тезис?'],
        [
          'This is a controversial issue nowadays.',
          'I strongly agree that governments should invest more in public transport.',
          'There are advantages and disadvantages.',
        ], 1,
        ['Тезис называет позицию автора.', 'Тезис автордың ұстанымын атайды.']),
      ch(['Чего НЕ должно быть в заключении?', 'Қорытындыда не БОЛМАУЫ керек?'],
        [['Новых аргументов', 'Жаңа аргументтер'], ['Повторения позиции', 'Ұстанымды қайталау']], 0,
        ['Заключение подводит итог сказанному.', 'Қорытынды айтылғанды түйіндейді.']),
      ch(['Сколько главных идей в одном абзаце?', 'Бір абзацта неше негізгі идея болады?'],
        [['Одна, развитая до конца', 'Біреу, соңына дейін дамытылған'], ['Три-четыре коротко', 'Үш-төрт, қысқаша']], 0,
        ['Band 7 требует развитых идей, а не списка.', 'Band 7 тізімді емес, дамытылған идеяларды талап етеді.']),
    ],
    takeaway: ['Тезис во введении. В каждом абзаце: мысль, объяснение, пример, вывод.', 'Тезис кіріспеде. Әр абзацта: ой, түсіндіру, мысал, түйін.'],
  },
  {
    id: 'w2c', module: 'writing2', cefr: 'B2', minutes: 12,
    title: ['Связность без «Moreover» в каждом предложении', 'Әр сөйлемде «Moreover» болмайтын байланыс'],
    goal: ['Связывать текст естественно, а не механически', 'Мәтінді механикалық емес, табиғи байланыстыру'],
    cards: [
      card(
        ['Связность — не количество слов-связок', 'Байланыс — дәнекер сөздердің саны емес'],
        [
          'На band 7 средства связи используются «уместно», на band 6 — «механически или с перебором».\nСвязка в начале каждого предложения — признак band 6. Естественно: одна явная связка на два-три предложения.',
          'Band 7-де байланыс құралдары «орынды», band 6-да — «механикалық немесе шамадан тыс» қолданылады.\nӘр сөйлемнің басындағы дәнекер сөз — band 6 белгісі. Табиғи түрі: екі-үш сөйлемге бір айқын дәнекер.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Связки по назначению', 'Дәнекерлер қызметі бойынша'],
        [
          '• добавление: {In addition}, {Furthermore}, {Also}\n• контраст: {However}, {On the other hand}, {Although}, {Whereas}\n• причина и следствие: {Because}, {Therefore}, {As a result}\n• пример: {For example}, {For instance}, {such as}\n• итог: {In conclusion}, {To sum up}',
          '• қосу: {In addition}, {Furthermore}, {Also}\n• қарама-қарсылық: {However}, {On the other hand}, {Although}, {Whereas}\n• себеп пен салдар: {Because}, {Therefore}, {As a result}\n• мысал: {For example}, {For instance}, {such as}\n• қорытынды: {In conclusion}, {To sum up}',
        ],
        undefined, 'pink',
      ),
      card(
        ['Невидимые связки', 'Көрінбейтін дәнекерлер'],
        [
          'То, что отличает band 7 и выше:\n• указательные слова: {this}, {these}, {such} + существительное\n• местоимения вместо повтора: {it}, {they}\n• синонимы вместо повторения одного слова',
          'Band 7 мен одан жоғарыны ерекшелейтін нәрсе:\n• сілтеу сөздері: {this}, {these}, {such} + зат есім\n• қайталаудың орнына есімдік: {it}, {they}\n• бір сөзді қайталаудың орнына синонимдер',
        ],
        'Many cities are banning cars from their centres. This policy reduces pollution, and such measures also make streets safer.', 'green',
      ),
      card(
        ['Пунктуация связок', 'Дәнекерлердің тыныс белгілері'],
        [
          '• {However,} стоит после точки, а не после запятой\n• {Although X, Y.} — это одно предложение\n• {Despite} + существительное или -ing, без {of}',
          '• {However,} үтірден кейін емес, нүктеден кейін тұрады\n• {Although X, Y.} — бұл бір сөйлем\n• {Despite} + зат есім немесе -ing, {of} сөзінсіз',
        ],
        'Prices rose. However, sales increased.', 'blue',
      ),
    ],
    practice: [
      ch(['Выбери связку', 'Дәнекерді таңда'], ['However', 'Therefore', 'For example', 'In addition'], 0,
        ['Вторая мысль противопоставлена первой.', 'Екінші ой біріншісіне қарама-қарсы.'],
        'Online courses are cheap. ___, they require a lot of self-discipline.'),
      ch(['Выбери слово', 'Сөзді таңда'], ['This', 'They', 'These', 'It'], 0,
        ['This migration — указательное слово + существительное в единственном числе.', 'This migration — сілтеу сөзі + жекеше түрдегі зат есім.'],
        'Many people moved to cities. ___ migration caused housing shortages.'),
      ch(['Где пунктуация правильная?', 'Қай жерде тыныс белгілері дұрыс?'],
        ['Prices rose, however sales increased.', 'Prices rose. However, sales increased.', 'Prices rose however, sales increased.'], 1,
        ['However начинает новое предложение и отделяется запятой.', 'However жаңа сөйлемді бастайды және үтірмен бөлінеді.']),
      gap(['Вставь слово', 'Сөзді қой'], '___ the high cost, many families choose private schools.', ['Despite', 'In spite of'],
        ['Despite + существительное.', 'Despite + зат есім.']),
    ],
    takeaway: ['Меньше «Moreover», больше this, such и синонимов.', '«Moreover» азырақ, this, such және синонимдер көбірек.'],
  },
  {
    id: 'w2d', module: 'writing2', cefr: 'C1', minutes: 13,
    title: ['Лексика и грамматика: с band 6 до band 7', 'Лексика мен грамматика: band 6-дан band 7-ге'],
    goal: ['Поднять Lexical Resource и Grammar на один балл', 'Lexical Resource пен Grammar-ды бір балға көтеру'],
    cards: [
      card(
        ['Band 7 по лексике — это сочетания слов', 'Лексика бойынша band 7 — сөз тіркестері'],
        [
          'Нужны не редкие слова, а естественные сочетания:\n{make a decision}, {play a key role}, {raise awareness}, {pose a threat}, {a wide range of}, {have an impact on}.\nОшибка в сочетании ({do a mistake}) заметна сразу.',
          'Сирек сөздер емес, табиғи тіркестер керек:\n{make a decision}, {play a key role}, {raise awareness}, {pose a threat}, {a wide range of}, {have an impact on}.\nТіркестегі қате ({do a mistake}) бірден көзге түседі.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Замени простые слова', 'Қарапайым сөздерді ауыстыр'],
        [
          '{good → beneficial}, {bad → harmful}, {big problem → serious issue}, {a lot of → a great deal of}, {think → believe / argue}, {show → demonstrate}.\nЗаменяй только тогда, когда точно знаешь значение и сочетаемость нового слова.',
          '{good → beneficial}, {bad → harmful}, {big problem → serious issue}, {a lot of → a great deal of}, {think → believe / argue}, {show → demonstrate}.\nЖаңа сөздің мағынасы мен тіркесімін нақты білгенде ғана ауыстыр.',
        ],
        'Smoking is bad for health.   →   Smoking is detrimental to health.', 'pink',
      ),
      card(
        ['Band 7 по грамматике', 'Грамматика бойынша band 7'],
        [
          'Нужны разные сложные структуры и частые предложения без ошибок.\nЧередуй: придаточные, условные, пассив, {Although…}.\nПассив уместен, когда деятель не важен: {More schools should be built.}',
          'Әртүрлі күрделі құрылымдар және жиі кездесетін қатесіз сөйлемдер керек.\nАлмастырып қолдан: бағыныңқылар, шартты сөйлемдер, ырықсыз етіс, {Although…}.\nІс иесі маңызды болмағанда ырықсыз етіс орынды: {More schools should be built.}',
        ],
        'If governments invested more in public transport, fewer people would rely on cars.', 'green',
      ),
      card(
        ['Чего избегать', 'Неден аулақ болу керек'],
        [
          '• сокращений: {don\'t → do not}\n• разговорных слов: {kids}, {stuff}, {a lot}\n• заученных клише: {Every coin has two sides}\n• категоричности: вместо {everyone knows} пиши {tend to}, {may}, {is likely to}',
          '• қысқартулардан: {don\'t → do not}\n• ауызекі сөздерден: {kids}, {stuff}, {a lot}\n• жатталған клишелерден: {Every coin has two sides}\n• кесімді тұжырымнан: {everyone knows} орнына {tend to}, {may}, {is likely to} деп жаз',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Выбери верное сочетание', 'Дұрыс тіркесті таңда'], ['make', 'do', 'give'], 0,
        ['Make a decision.', 'Make a decision.'], '___ a decision'),
      ch(['Какой вариант академичнее?', 'Қай нұсқа академиялық?'],
        ['Smoking is really bad for you.', 'Smoking is detrimental to health.'], 1,
        ['Detrimental to — формальное сочетание.', 'Detrimental to — ресми тіркес.']),
      ch(['Что подходит для эссе?', 'Эссеге қайсысы жарайды?'],
        ["Kids don't like homework.", 'Many children tend to dislike homework.'], 1,
        ['Без сокращений и разговорных слов, с осторожной формулировкой.', 'Қысқартусыз, ауызекі сөзсіз, сақ тұжырыммен.']),
      gap(['Поставь глагол в нужную форму', 'Етістікті қажет формаға қой'], 'If cities ___ (build) more cycle lanes, pollution would fall.', ['built'],
        ['Второй тип условного: If + Past Simple.', 'Шартты сөйлемнің екінші түрі: If + Past Simple.']),
    ],
    takeaway: ['Сочетания слов важнее редких слов. Сложные структуры — без ошибок.', 'Сөз тіркестері сирек сөздерден маңызды. Күрделі құрылымдар — қатесіз.'],
  },
  {
    id: 'w2e', module: 'writing2', cefr: 'C2', minutes: 14,
    title: ['Эссе на band 8–9: позиция с нюансами', 'Band 8–9 эссесі: реңкті ұстаным'],
    goal: ['Писать глубже, а не длиннее', 'Ұзағырақ емес, тереңірек жазу'],
    cards: [
      card(
        ['Чем band 8 отличается от band 7', 'Band 8-дің band 7-ден айырмашылығы'],
        [
          'Band 8 — это «хорошо развитый ответ с уместными, развёрнутыми и подкреплёнными идеями».\nРазница в глубине. Разверни одну идею цепочкой: утверждение → причина → последствие → пример → что из этого следует.',
          'Band 8 — «орынды, кеңейтілген және дәлелденген идеялары бар жақсы дамытылған жауап».\nАйырмашылық тереңдікте. Бір идеяны тізбекпен өрбіт: тұжырым → себеп → салдар → мысал → бұдан не шығады.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Позиция с оговоркой и ответ на возражение', 'Ескертпелі ұстаным және қарсы пікірге жауап'],
        [
          'Сильная позиция признаёт пределы своей правоты.\n• {While this is true of…, it does not hold for…}\n• возражение и ответ: {Admittedly, … . Nevertheless, …}\n• {Critics argue that…; however, this overlooks…}',
          'Мықты ұстаным өз дұрыстығының шегін мойындайды.\n• {While this is true of…, it does not hold for…}\n• қарсы пікір және жауап: {Admittedly, … . Nevertheless, …}\n• {Critics argue that…; however, this overlooks…}',
        ],
        'Admittedly, online courses are cheaper. Nevertheless, they cannot replace laboratory work.', 'pink',
      ),
      card(
        ['Точные слова вместо общих', 'Жалпы сөздердің орнына дәл сөздер'],
        [
          'Вместо {bad for the environment} — что именно происходит.\nТематические сочетания: {curb emissions}, {widen the gap}, {foster innovation}, {undermine trust}, {alleviate poverty}.',
          '{Bad for the environment} орнына — нақты не болып жатқанын жаз.\nТақырыптық тіркестер: {curb emissions}, {widen the gap}, {foster innovation}, {undermine trust}, {alleviate poverty}.',
        ],
        'Cutting trees is bad for nature.   →   Deforestation accelerates soil erosion.', 'green',
      ),
      card(
        ['Связность, которую не замечают', 'Байқалмайтын байланыс'],
        [
          'На band 9 связность «не привлекает внимания».\nМеньше слов-связок в начале предложений, больше отсылок: {this approach}, {such concerns}, {the former}, {the latter}.\nНачинай предложения по-разному и держи одну центральную тему в каждом абзаце.',
          'Band 9-да байланыс «назар аудартпайды».\nСөйлем басындағы дәнекер сөздер азырақ, сілтемелер көбірек: {this approach}, {such concerns}, {the former}, {the latter}.\nСөйлемдерді әртүрлі баста және әр абзацта бір негізгі тақырыпты ұста.',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Где есть возражение и ответ на него?', 'Қай жерде қарсы пікір және оған жауап бар?'],
        [
          'Online courses are cheap. Online courses are popular.',
          'Admittedly, online courses are cheaper. Nevertheless, they cannot replace laboratory work.',
        ], 1,
        ['Admittedly признаёт довод, nevertheless отвечает на него.', 'Admittedly уәжді мойындайды, nevertheless оған жауап береді.']),
      ch(['Какой вариант точнее?', 'Қай нұсқа дәлірек?'],
        ['Cutting trees is bad for nature.', 'Deforestation accelerates soil erosion.'], 1,
        ['Названо конкретное последствие.', 'Нақты салдар аталған.']),
      ord(['Разверни идею цепочкой', 'Идеяны тізбекпен өрбіт'],
        [
          'Remote work reduces commuting.',
          'This cuts both household costs and emissions.',
          'A daily forty-kilometre drive, for example, is no longer needed.',
          'Over time, cities may therefore need fewer roads.',
        ],
        ['Утверждение → последствие → пример → что из этого следует.', 'Тұжырым → салдар → мысал → бұдан не шығады.']),
      ch(['Выбери верное сочетание', 'Дұрыс тіркесті таңда'], ['curb', 'short', 'low'], 0,
        ['Curb emissions — сдерживать выбросы.', 'Curb emissions — шығарындыларды тежеу.'], '___ emissions'),
    ],
    takeaway: ['Одна идея, развитая цепочкой, плюс возражение и ответ на него.', 'Тізбекпен өрбітілген бір идея және қарсы пікір мен оған жауап.'],
  },

  // --------------------------------------------------------------- SPEAKING
  {
    id: 'sp1', module: 'speaking', cefr: 'B1', free: true, minutes: 11,
    title: ['Part 1: отвечай по формуле A-R-E', 'Part 1: A-R-E формуласымен жауап бер'],
    goal: ['Давать ответы нужной длины с первой минуты экзамена', 'Емтиханның алғашқы минутынан қажет ұзындықта жауап беру'],
    cards: [
      card(
        ['Как оценивают Speaking', 'Speaking қалай бағаланады'],
        [
          'Четыре критерия по 25%: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation.\nАкцент не снижает балл. Важно, чтобы речь была понятной и текла без долгих пауз.',
          'Төрт критерий, әрқайсысы 25%: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation.\nАкцент балды төмендетпейді. Сөзің түсінікті болып, ұзақ үзіліссіз ағуы маңызды.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Part 1: вопросы о тебе', 'Part 1: өзің туралы сұрақтар'],
        [
          '4–5 минут: дом, учёба, хобби, привычки.\nХороший ответ — два-три предложения. Одно слово — слишком мало, минутный монолог — слишком много.',
          '4–5 минут: үй, оқу, хобби, әдеттер.\nЖақсы жауап — екі-үш сөйлем. Бір сөз — тым аз, бір минуттық монолог — тым көп.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Формула A-R-E', 'A-R-E формуласы'],
        [
          '• Answer — прямой ответ\n• Reason — почему\n• Example — деталь или пример',
          '• Answer — тікелей жауап\n• Reason — неге\n• Example — деталь немесе мысал',
        ],
        'Do you like cooking? — Yes, I do, quite a lot. I find it relaxing after a long day of studying. Last weekend, for example, I cooked dinner for my whole family.', 'green',
      ),
      card(
        ['Заготовки вместо заученных ответов', 'Жатталған жауаптың орнына дайын тіркестер'],
        [
          'Экзаменатор слышит заученный текст и снижает балл. Учи не ответы, а фразы:\n{To be honest}, {It depends}, {I\'d say}, {I\'m really into}, {I\'m not a big fan of}.\nНе понял вопрос — попроси повторить: {Sorry, could you repeat that, please?}',
          'Емтихан алушы жатталған мәтінді естіп, балды төмендетеді. Жауаптарды емес, тіркестерді жатта:\n{To be honest}, {It depends}, {I\'d say}, {I\'m really into}, {I\'m not a big fan of}.\nСұрақты түсінбесең — қайталауды сұра: {Sorry, could you repeat that, please?}',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ord(['Собери ответ по формуле A-R-E', 'A-R-E формуласымен жауап құрастыр'],
        [
          'Yes, I do, quite a lot.',
          'I find it relaxing after a long day of studying.',
          'Last weekend, for example, I cooked dinner for my whole family.',
        ],
        ['Ответ → причина → пример.', 'Жауап → себеп → мысал.']),
      ch(['Какой ответ лучше?', 'Қай жауап жақсырақ?'],
        [
          'Study.',
          "I'm a student. I'm in my final year at school, so most of my time goes on maths and English.",
        ], 1,
        ['Прямой ответ и развитие в два предложения.', 'Тікелей жауап және екі сөйлеммен дамыту.'],
        'Do you work or study?'),
      ch(['Что НЕ оценивается в Speaking?', 'Speaking-те не БАҒАЛАНБАЙДЫ?'],
        [['Беглость', 'Сөйлеу еркіндігі'], ['Произношение', 'Айтылым'], ['Правильность твоего мнения', 'Пікіріңнің дұрыстығы']], 2,
        ['Оценивают язык, а не взгляды.', 'Көзқарас емес, тіл бағаланады.']),
      ch(['Ты не понял вопрос. Что сказать?', 'Сұрақты түсінбедің. Не дейсің?'],
        ['Sorry, could you repeat that, please?', 'What?', 'I don\'t know.'], 0,
        ['Вежливая просьба повторить не снижает балл.', 'Сыпайы түрде қайталауды сұрау балды төмендетпейді.']),
    ],
    takeaway: ['Ответ, причина, пример — два-три предложения на каждый вопрос.', 'Жауап, себеп, мысал — әр сұраққа екі-үш сөйлем.'],
  },
  {
    id: 'sp2', module: 'speaking', cefr: 'B2', minutes: 13,
    title: ['Part 2: карточка и рассказ на две минуты', 'Part 2: карточка және екі минуттық әңгіме'],
    goal: ['Говорить две минуты без остановки по карточке', 'Карточка бойынша екі минут тоқтамай сөйлеу'],
    cards: [
      card(
        ['Формат', 'Формат'],
        [
          'Тебе дают карточку с темой и тремя-четырьмя пунктами, минуту на подготовку и бумагу для заметок.\nГоворить нужно одну-две минуты. Экзаменатор остановит сам: говори, пока не остановят.',
          'Саған тақырып пен үш-төрт тармағы бар карточка, дайындалуға бір минут және жазба қағазы беріледі.\nБір-екі минут сөйлеу керек. Емтихан алушы өзі тоқтатады: тоқтатқанша сөйлей бер.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Минута подготовки', 'Дайындық минуты'],
        [
          'Не пиши предложения — не успеешь. Запиши ключевые слова к каждому пункту:\n• кто или что\n• когда и где\n• что произошло\n• почему это важно\nДобавь два-три сильных слова, которые хочешь использовать.',
          'Сөйлем жазба — үлгермейсің. Әр тармаққа түйінді сөздер жаз:\n• кім немесе не\n• қашан және қайда\n• не болды\n• бұл неге маңызды\nҚолданғың келетін екі-үш мықты сөзді қос.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Структура рассказа', 'Әңгіме құрылымы'],
        [
          '1. Начало: {I\'d like to talk about…}\n2. Прошлое: что случилось — Past Simple и Past Continuous\n3. Детали и чувства\n4. Сейчас: {Looking back, …}, {What made it special was…}\nСмена времён в рассказе — это балл за грамматику.',
          '1. Басы: {I\'d like to talk about…}\n2. Өткен шақ: не болды — Past Simple және Past Continuous\n3. Детальдар мен сезімдер\n4. Қазір: {Looking back, …}, {What made it special was…}\nӘңгімедегі шақтардың ауысуы — грамматикаға ұпай.',
        ],
        'I\'d like to talk about my grandfather. When I was a child, he used to take me fishing every summer.', 'green',
      ),
      card(
        ['Если мысли закончились', 'Ой таусылса'],
        [
          'Не замолкай. Добавь:\n• сравнение тогда и сейчас\n• свои чувства\n• что бы ты изменил: {If I had the chance, I would…}\n• планы: {I\'m hoping to… again}',
          'Үндемей қалма. Мыналарды қос:\n• сол кез бен қазіргіні салыстыру\n• өз сезімдерің\n• не өзгертер едің: {If I had the chance, I would…}\n• жоспарлар: {I\'m hoping to… again}',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Что писать за минуту подготовки?', 'Дайындық минутында не жазасың?'],
        [['Полные предложения', 'Толық сөйлемдер'], ['Ключевые слова к каждому пункту', 'Әр тармаққа түйінді сөздер']], 1,
        ['На предложения не хватит времени.', 'Сөйлемдерге уақыт жетпейді.']),
      ch(['Выбери начало рассказа', 'Әңгіменің басын таңда'], ["I'd like to", 'I want talk', 'I am talk'], 0,
        ['I\'d like to talk about…', 'I\'d like to talk about…'], '___ talk about a trip I took last summer.'),
      ch(['Ты раскрыл все пункты за 50 секунд. Что делать?', 'Барлық тармақты 50 секундта айтып бітірдің. Не істейсің?'],
        [
          ['Замолчать и ждать', 'Үндемей күту'],
          ['Продолжать: чувства, сравнение, планы', 'Жалғастыру: сезімдер, салыстыру, жоспарлар'],
        ], 1,
        ['Говори, пока экзаменатор не остановит.', 'Емтихан алушы тоқтатқанша сөйле.']),
      ord(['Собери рассказ', 'Әңгімені құрастыр'],
        [
          "I'd like to talk about my grandfather.",
          'When I was a child, he used to take me fishing every summer.',
          'What I admired most was his patience.',
          'Looking back, he taught me to stay calm under pressure.',
        ],
        ['Начало → прошлое → деталь → взгляд из настоящего.', 'Басы → өткен шақ → деталь → бүгінгі көзқарас.']),
    ],
    takeaway: ['Ключевые слова в заметках. Рассказ: начало, прошлое, чувства, сейчас.', 'Жазбада түйінді сөздер. Әңгіме: басы, өткен шақ, сезімдер, қазір.'],
  },
  {
    id: 'sp3', module: 'speaking', cefr: 'C1', minutes: 13,
    title: ['Part 3: развёрнутое мнение', 'Part 3: кеңейтілген пікір'],
    goal: ['Отвечать на абстрактные вопросы в четыре-шесть предложений', 'Абстрактілі сұрақтарға төрт-алты сөйлеммен жауап беру'],
    cards: [
      card(
        ['Part 3 — об обществе', 'Part 3 — қоғам туралы'],
        [
          '4–5 минут вопросов о трендах, причинах и будущем.\nГовори о людях в целом, а не о себе: {people tend to…}, {in my country…}, {these days…}.',
          'Трендтер, себептер және болашақ туралы 4–5 минуттық сұрақтар.\nӨзің туралы емес, жалпы адамдар туралы айт: {people tend to…}, {in my country…}, {these days…}.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Формула O-R-E-C', 'O-R-E-C формуласы'],
        [
          '• Opinion — мнение\n• Reason — причина\n• Example — пример\n• Contrast — оговорка: {Having said that…}, {On the other hand…}',
          '• Opinion — пікір\n• Reason — себеп\n• Example — мысал\n• Contrast — ескертпе: {Having said that…}, {On the other hand…}',
        ],
        'I think the main reason is job opportunities. Cities simply offer more careers and higher salaries. In Kazakhstan, for instance, many young people move to Almaty or Astana after school. Having said that, some are now returning to smaller towns because they can work online.', 'pink',
      ),
      card(
        ['Осторожные формулировки', 'Сақ тұжырымдар'],
        [
          '{It seems to me that}, {I suppose}, {To some extent}, {It depends on}.\nПредположения о будущем: {might}, {could well}, {I imagine}, {is likely to}.\nТак ты звучишь естественно и показываешь диапазон грамматики.',
          '{It seems to me that}, {I suppose}, {To some extent}, {It depends on}.\nБолашақ туралы болжамдар: {might}, {could well}, {I imagine}, {is likely to}.\nОсылайша табиғи сөйлейсің әрі грамматика ауқымын көрсетесің.',
        ],
        undefined, 'green',
      ),
      card(
        ['Если не знаешь, что сказать', 'Не айтарыңды білмесең'],
        [
          'Выиграй время фразой: {That\'s an interesting question.}, {I\'ve never really thought about it, but…}, {Let me think.}\nДумай вслух по-английски. Молчание снижает балл за Fluency сильнее, чем простая мысль.',
          'Мына тіркестермен уақыт ұт: {That\'s an interesting question.}, {I\'ve never really thought about it, but…}, {Let me think.}\nАғылшынша дауыстап ойлан. Үнсіздік Fluency балын қарапайым ойдан гөрі көбірек төмендетеді.',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Лучшее начало ответа:', 'Жауаптың ең жақсы басы:'],
        [
          'I imagine that online learning will become far more common, mainly because…',
          'I study online.',
          'Yes.',
        ], 0,
        ['Предположение о будущем и сразу причина.', 'Болашақ туралы болжам және бірден себеп.'],
        'How will education change in the future?'),
      ch(['Какая фраза вводит оговорку?', 'Қай тіркес ескертпені бастайды?'],
        ['Having said that,', 'For example,', 'First of all,'], 0,
        ['Having said that = тем не менее.', 'Having said that = дегенмен.']),
      ch(['О чём должен быть ответ?', 'Жауап не туралы болуы керек?'],
        [
          ['О людях в целом, с причинами и примером', 'Жалпы адамдар туралы, себептері мен мысалымен'],
          ['Только о твоих покупках', 'Тек өз сатып алуларың туралы'],
        ], 0,
        ['Part 3 проверяет умение рассуждать об обществе.', 'Part 3 қоғам туралы пайымдай алуды тексереді.'],
        'Why do some people prefer to shop online?'),
      ch(['Нужно время подумать. Что сказать?', 'Ойлануға уақыт керек. Не дейсің?'],
        ["That's an interesting question. Let me think.", '…', "I don't know."], 0,
        ['Фраза заполняет паузу и звучит естественно.', 'Тіркес үзілісті толтырады әрі табиғи естіледі.']),
    ],
    takeaway: ['Мнение, причина, пример, оговорка. Не молчи — думай вслух.', 'Пікір, себеп, мысал, ескертпе. Үндемей қалма — дауыстап ойлан.'],
  },
  {
    id: 'sp4', module: 'speaking', cefr: 'C2', minutes: 13,
    title: ['Speaking на band 8+: естественность', 'Speaking band 8+: табиғилық'],
    goal: ['Звучать свободно и точно, а не заученно', 'Жаттанды емес, еркін әрі дәл сөйлеу'],
    cards: [
      card(
        ['Что такое беглость на band 8', 'Band 8-дегі еркін сөйлеу деген не'],
        [
          'Паузы допустимы, когда ты обдумываешь мысль, но не когда ищешь слово или грамматическую форму.\nЕстественные связки речи: {Well,}, {I mean,}, {Mind you,}, {As a matter of fact,}, {Come to think of it,}.',
          'Ойыңды ойластырып тұрғанда үзіліс жасауға болады, бірақ сөз немесе грамматикалық форма іздеп тұрғанда — жоқ.\nСөйлеудің табиғи дәнекерлері: {Well,}, {I mean,}, {Mind you,}, {As a matter of fact,}, {Come to think of it,}.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Идиомы и фразовые глаголы — мало и точно', 'Идиомалар мен фразалық етістіктер — аз әрі дәл'],
        [
          'Band 8 требует менее частой и идиоматичной лексики.\n• {once in a blue moon} — очень редко\n• {a blessing in disguise} — не было бы счастья, да несчастье помогло\n• {the tip of the iceberg} — верхушка айсберга\n• {put up with}, {come up with}, {cut down on}\nОдна неверная идиома хуже, чем ни одной.',
          'Band 8 сирегірек кездесетін және идиомалық лексиканы талап етеді.\n• {once in a blue moon} — өте сирек\n• {a blessing in disguise} — жамандықтың артынан келген жақсылық\n• {the tip of the iceberg} — мәселенің көрінетін бөлігі ғана\n• {put up with}, {come up with}, {cut down on}\nБір қате идиома ешбір идиома айтпағаннан жаман.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Произношение — это не акцент', 'Айтылым — акцент емес'],
        [
          'Оценивают:\n• ударение на смысловых словах\n• деление фразы на смысловые группы с короткими паузами\n• интонацию: повышение и понижение тона\n• слитность слов\nЗаписывай себя в тренажёре и слушай запись.',
          'Мыналар бағаланады:\n• мағыналы сөздерге екпін түсіру\n• сөйлемді қысқа үзілістермен мағыналық топтарға бөлу\n• интонация: тонның көтерілуі мен төмендеуі\n• сөздердің жалғасып айтылуы\nТренажёрде өзіңді жазып алып, жазбаны тыңда.',
        ],
        undefined, 'green',
      ),
      card(
        ['Забыл слово — перефразируй', 'Сөзді ұмытсаң — басқаша айт'],
        [
          'Опиши предмет: {It\'s a kind of…}, {the thing you use to…}.\nОшибся — исправься быстро и иди дальше: {he go— he went}.\nУмение обойти незнакомое слово — признак высокого уровня.',
          'Затты сипатта: {It\'s a kind of…}, {the thing you use to…}.\nҚателессең — тез түзетіп, әрі қарай жүр: {he go— he went}.\nБейтаныс сөзді айналып өте білу — жоғары деңгейдің белгісі.',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Что значит эта идиома?', 'Бұл идиома нені білдіреді?'],
        [['Очень редко', 'Өте сирек'], ['Каждую ночь', 'Әр түн сайын'], ['Очень быстро', 'Өте тез']], 0,
        ['Once in a blue moon = very rarely.', 'Once in a blue moon = very rarely.'],
        'I go to the cinema once in a blue moon.'),
      ch(['Выбери фразовый глагол', 'Фразалық етістікті таңда'], ['cut down on', 'come up with', 'put up with'], 0,
        ['Cut down on = сократить потребление.', 'Cut down on = тұтынуды азайту.'], 'I need to ___ sugar.'),
      ch(['Ты забыл слово "ladle" (половник). Что сказать?', '"Ladle" (ожау) сөзін ұмыттың. Не дейсің?'],
        [
          'the big spoon you use for serving soup',
          'I forgot the word, sorry.',
        ], 0,
        ['Перефразируй и продолжай говорить.', 'Басқаша айтып, сөйлей бер.']),
      ch(['Какая пауза допустима на band 8?', 'Band 8-де қандай үзіліс рұқсат етіледі?'],
        [
          ['Пауза, чтобы обдумать мысль', 'Ойды ойластыру үшін жасалған үзіліс'],
          ['Пауза, чтобы вспомнить форму глагола', 'Етістік формасын еске түсіру үшін жасалған үзіліс'],
        ], 0,
        ['Паузы из-за содержания нормальны, из-за языка — нет.', 'Мазмұнға байланысты үзіліс қалыпты, тілге байланысты — жоқ.']),
    ],
    takeaway: ['Мало идиом, но точно. Забыл слово — опиши его.', 'Идиома аз, бірақ дәл. Сөзді ұмытсаң — сипаттап айт.'],
  },
];
