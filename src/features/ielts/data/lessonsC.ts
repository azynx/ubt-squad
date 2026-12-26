// Lessons C: paraphrase, collocations, cohesion, more Reading / Listening question types,
// Task 1 processes and maps, Task 2 essay types, Speaking Part 2 and pronunciation.
// Everything here is written for this course.
import type { Lesson } from '../types';
import { card, ch, gap, ord } from './build';

export const LESSONS_C: Lesson[] = [
  // ---------------------------------------------------------------- GRAMMAR / VOCAB
  {
    id: 'g5', module: 'grammar', cefr: 'B1', minutes: 10,
    title: ['Парафраз: одна мысль — разные слова', 'Парафраз: бір ой — әртүрлі сөздер'],
    goal: ['Узнавать ответ, даже если в тексте другие слова', 'Мәтінде басқа сөздер болса да, жауапты тану'],
    cards: [
      card(
        ['Почему это главный навык IELTS', 'Неліктен бұл IELTS-тің басты дағдысы'],
        [
          'В вопросах почти никогда нет тех же слов, что в тексте или записи. Экзамен проверяет, узнаёшь ли ты ту же мысль в другой форме.\n• {buy} → {purchase}\n• {not enough money} → {a lack of funds}\n• {most people} → {the majority}',
          'Сұрақтарда мәтіндегі немесе жазбадағы сөздер дерлік қайталанбайды. Емтихан сол ойды басқа түрде тани алатыныңды тексереді.\n• {buy} → {purchase}\n• {not enough money} → {a lack of funds}\n• {most people} → {the majority}',
        ],
        'Question: Why did the museum close?   Text: …was shut because of a lack of funds.', 'yellow',
      ),
      card(
        ['Пять способов перефразировать', 'Перифраздың бес тәсілі'],
        [
          '• синоним: {big} → {large}\n• другая часть речи: {to decide} → {a decision}\n• активный ↔ пассивный: {They built it} → {It was built}\n• отрицание противоположного: {cheap} → {not expensive}\n• общее ↔ частное: {cars and buses} → {vehicles}',
          '• синоним: {big} → {large}\n• басқа сөз табы: {to decide} → {a decision}\n• етіс ауыстыру: {They built it} → {It was built}\n• қарама-қарсының болымсызы: {cheap} → {not expensive}\n• жалпы ↔ жалқы: {cars and buses} → {vehicles}',
        ],
        'Unemployment increased.  →  The number of people without work went up.', 'blue',
      ),
      card(
        ['В Writing парафраз — это баллы', 'Writing-те парафраз — бұл ұпай'],
        [
          'Введение эссе и отчёта начинается с перефразированного задания. Копировать задание слово в слово нельзя: такие слова не засчитываются.\nМеняй и слова, и структуру предложения.',
          'Эссе мен есептің кіріспесі тапсырманы басқаша айтудан басталады. Тапсырманы сөзбе-сөз көшіруге болмайды: ондай сөздер есептелмейді.\nСөздерді де, сөйлем құрылымын да өзгерт.',
        ],
        'Task: Some people think children should learn to cook at school.\n→ It is sometimes argued that cooking ought to be part of the school curriculum.', 'green',
      ),
    ],
    practice: [
      ch(['Какой вариант передаёт ту же мысль?', 'Қай нұсқа сол ойды береді?'],
        ['The firm hired more staff.', 'The company employed additional workers.', 'The company lost workers.'], 1,
        ['Firm → company, hired → employed, more staff → additional workers.', 'Firm → company, hired → employed, more staff → additional workers.'],
        'The firm hired more staff.'),
      ch(['Найди парафраз для "a decline in sales"', '"a decline in sales" парафразын тап'],
        ['sales went up', 'sales fell', 'sales were stable'], 1,
        ['Decline = падение, значит sales fell.', 'Decline = төмендеу, яғни sales fell.']),
      gap(['Перефразируй с существительным: "They decided quickly" → They made a quick ___.', 'Зат есіммен айт: "They decided quickly" → They made a quick ___.'],
        'They made a quick ___.', ['decision'], ['Decide → decision: глагол стал существительным.', 'Decide → decision: етістік зат есімге айналды.']),
      ch(['Какое введение лучше для задания "Many people work from home"?', '"Many people work from home" тапсырмасына қай кіріспе жақсы?'],
        ['Many people work from home.', 'A growing number of employees now do their jobs remotely.', 'Home is where people work.'], 1,
        ['Слова и структура изменены, смысл сохранён.', 'Сөздер мен құрылым өзгерген, мағына сақталған.']),
      ch(['"Not expensive" — это парафраз для…', '"Not expensive" — бұл ... парафразы'],
        ['cheap / affordable', 'luxurious', 'free of charge'], 0,
        ['Отрицание противоположного: not expensive ≈ affordable. «Бесплатно» — уже другое.', 'Қарама-қарсының болымсызы: not expensive ≈ affordable. «Тегін» — басқа мағына.']),
      ord(['Собери пассивный парафраз', 'Ырықсыз етіс парафразын құрастыр'],
        ['The bridge', 'was designed', 'by a local', 'engineer.'],
        ['Активное "A local engineer designed the bridge" → пассив.', 'Белсенді "A local engineer designed the bridge" → ырықсыз етіс.']),
    ],
    takeaway: ['Ищи в тексте не слова из вопроса, а их смысл.', 'Мәтіннен сұрақтағы сөзді емес, оның мағынасын ізде.'],
  },
  {
    id: 'g6', module: 'grammar', cefr: 'B2', minutes: 9,
    title: ['Коллокации: слова, которые ходят парами', 'Коллокациялар: бірге жүретін сөздер'],
    goal: ['Звучать естественно и поднять Lexical Resource', 'Табиғи сөйлеу және Lexical Resource-ты көтеру'],
    cards: [
      card(
        ['Что такое коллокация', 'Коллокация деген не'],
        [
          'Это привычное сочетание слов. Носители говорят {heavy rain}, а не {strong rain}; {make a mistake}, а не {do a mistake}.\nЭкзаменатор замечает такие пары: это прямой критерий Lexical Resource.',
          'Бұл әдеттегі сөз тіркесі. Тілді тумасынан білетіндер {heavy rain} дейді, {strong rain} демейді; {make a mistake} дейді, {do a mistake} демейді.\nЕмтихан алушы мұндай жұптарды байқайды: бұл Lexical Resource-тың тікелей критерийі.',
        ],
        'heavy traffic · a strong argument · a high price · pose a threat', 'pink',
      ),
      card(
        ['Make или do?', 'Make пе, do ма?'],
        [
          '• {make} — создаём результат: {make a decision}, {make progress}, {make a plan}, {make money}\n• {do} — выполняем действие, работу: {do homework}, {do research}, {do damage}, {do a course}',
          '• {make} — нәтиже жасаймыз: {make a decision}, {make progress}, {make a plan}, {make money}\n• {do} — әрекетті, жұмысты орындаймыз: {do homework}, {do research}, {do damage}, {do a course}',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Как учить', 'Қалай үйрену керек'],
        [
          'Учи не отдельные слова, а целые сочетания: {raise awareness}, {meet a deadline}, {a growing concern}.\nПри чтении выписывай по 3 пары из каждого текста и используй их в своём эссе.',
          'Жеке сөздерді емес, тұтас тіркестерді үйрен: {raise awareness}, {meet a deadline}, {a growing concern}.\nОқығанда әр мәтіннен 3 жұп жазып ал да, эссеңде қолдан.',
        ],
        undefined, 'green',
      ),
    ],
    practice: [
      ch(['Выбери правильную коллокацию', 'Дұрыс коллокацияны таңда'], ['do a decision', 'make a decision', 'take a decision about it all'], 1,
        ['Make a decision — результат, который мы создаём.', 'Make a decision — біз жасайтын нәтиже.']),
      gap(['Вставь глагол', 'Етістікті қой'], 'Scientists ___ research on climate change.', ['do', 'conduct', 'carry out'],
        ['Do / conduct / carry out research — все три верны.', 'Do / conduct / carry out research — үшеуі де дұрыс.']),
      ch(['Как сказать «сильный дождь»?', '«Қатты жаңбыр» қалай айтылады?'], ['strong rain', 'heavy rain', 'big rain'], 1,
        ['Heavy rain / heavy traffic — устойчивые сочетания.', 'Heavy rain / heavy traffic — тұрақты тіркестер.']),
      gap(['Вставь глагол', 'Етістікті қой'], 'The campaign aims to ___ awareness of air pollution.', ['raise'],
        ['Raise awareness — повышать осведомлённость.', 'Raise awareness — хабардарлықты арттыру.']),
      ch(['Какое сочетание естественное?', 'Қай тіркес табиғи?'], ['a high price', 'a tall price', 'an expensive price'], 0,
        ['Цена бывает high или low. "Expensive price" — ошибка: дорогим бывает товар.', 'Баға high немесе low болады. "Expensive price" — қате: тауар қымбат болады.']),
      ch(['Выбери верное', 'Дұрысын таңда'], ['meet a deadline', 'reach a deadline', 'do a deadline'], 0,
        ['Meet a deadline — уложиться в срок.', 'Meet a deadline — мерзімге үлгеру.']),
    ],
    takeaway: ['Учи слова парами — так ты звучишь как носитель.', 'Сөздерді жұбымен үйрен — сонда табиғи естіледі.'],
  },
  {
    id: 'g7', module: 'grammar', cefr: 'B2', minutes: 9,
    title: ['Связность: связки и отсылки', 'Байланыс: байланыстырғыштар мен сілтемелер'],
    goal: ['Поднять Coherence and Cohesion без перебора связок', 'Байланыстырғыштарды асыра пайдаланбай Coherence and Cohesion-ды көтеру'],
    cards: [
      card(
        ['Связки по смыслу', 'Мағынасына қарай байланыстырғыштар'],
        [
          '• добавить: {Furthermore}, {In addition}, {Moreover}\n• противопоставить: {However}, {Nevertheless}, {whereas}\n• причина/результат: {because of}, {As a result}, {Consequently}\n• пример: {For instance}, {such as}',
          '• қосу: {Furthermore}, {In addition}, {Moreover}\n• қарсы қою: {However}, {Nevertheless}, {whereas}\n• себеп/нәтиже: {because of}, {As a result}, {Consequently}\n• мысал: {For instance}, {such as}',
        ],
        undefined, 'blue',
      ),
      card(
        ['Отсылки важнее связок', 'Сілтемелер байланыстырғыштардан маңыздырақ'],
        [
          'Высокий балл дают не {Firstly, Secondly, Thirdly} в каждом предложении, а слова, которые связывают мысли:\n• {this}, {these}, {such}: {This trend…}, {Such policies…}\n• местоимения: {it}, {they}\n• синонимы вместо повтора: {cars} → {these vehicles}',
          'Жоғары баллды әр сөйлемдегі {Firstly, Secondly, Thirdly} емес, ойларды байланыстыратын сөздер береді:\n• {this}, {these}, {such}: {This trend…}, {Such policies…}\n• есімдіктер: {it}, {they}\n• қайталаудың орнына синоним: {cars} → {these vehicles}',
        ],
        'Many cities have banned cars from their centres. This policy has reduced noise, and such measures are now spreading.', 'yellow',
      ),
      card(
        ['Частая ошибка', 'Жиі кездесетін қате'],
        [
          '{On the other hand} — только для второй стороны того же вопроса, а не вместо {However}.\n{Moreover} нельзя ставить перед противоположной мыслью.\nОдна связка на 2–3 предложения — достаточно.',
          '{On the other hand} — {However} орнына емес, тек сол мәселенің екінші жағы үшін.\nҚарама-қарсы ойдың алдына {Moreover} қойылмайды.\n2–3 сөйлемге бір байланыстырғыш — жеткілікті.',
        ],
        undefined, 'pink',
      ),
    ],
    practice: [
      ch(['Выбери связку', 'Байланыстырғышты таңда'], ['Moreover', 'However', 'For instance'], 1,
        ['Вторая мысль противоположна первой — нужно However.', 'Екінші ой біріншісіне қарсы — However керек.'],
        'Online courses are cheap. ___, many students find it hard to stay motivated.'),
      ch(['Выбери связку', 'Байланыстырғышты таңда'], ['As a result', 'Whereas', 'Nevertheless'], 0,
        ['Пробки — причина, дольше ехать — результат.', 'Кептеліс — себеп, ұзағырақ жүру — нәтиже.'],
        'Traffic has increased. ___, journeys take twice as long.'),
      gap(['Вставь слово-отсылку', 'Сілтеме сөзді қой'], 'Many schools now offer free lunches. ___ policy has improved attendance.', ['This', 'Such a'],
        ['This policy — отсылка к предыдущему предложению.', 'This policy — алдыңғы сөйлемге сілтеме.']),
      ch(['Где ошибка в связке?', 'Байланыстырғыштағы қате қайда?'],
        ['Cars are convenient. Moreover, they cause pollution.', 'Cars are convenient. However, they cause pollution.', 'Cars are convenient. They also save time.'], 0,
        ['Moreover добавляет похожую мысль, а здесь противоположная.', 'Moreover ұқсас ойды қосады, ал мұнда қарама-қарсы ой.']),
      ord(['Собери связное предложение', 'Байланысты сөйлем құрастыр'],
        ['Cities grew rapidly,', 'whereas', 'many villages', 'lost residents.'],
        ['Whereas соединяет две противоположные части одного предложения.', 'Whereas бір сөйлемнің екі қарама-қарсы бөлігін байланыстырады.']),
    ],
    takeaway: ['Связывай мысли отсылками (this, such, these), а связки ставь редко и точно.', 'Ойларды сілтемелермен (this, such, these) байланыстыр, ал байланыстырғышты сирек әрі дәл қой.'],
  },

  // ---------------------------------------------------------------- READING
  {
    id: 'r6', module: 'reading', cefr: 'B2', minutes: 12,
    title: ['Matching Headings: заголовки к абзацам', 'Matching Headings: абзацтарға тақырып'],
    goal: ['Быстро находить главную мысль абзаца', 'Абзацтың негізгі ойын тез табу'],
    cards: [
      card(
        ['Заголовок = главная мысль, а не деталь', 'Тақырып = деталь емес, негізгі ой'],
        [
          'Каждый абзац отвечает на один вопрос. Заголовок называет этот ответ.\nЛовушка: в неверном заголовке есть слово из абзаца, но оно описывает только одну деталь.',
          'Әр абзац бір сұраққа жауап береді. Тақырып сол жауапты атайды.\nТұзақ: қате тақырыпта абзацтағы сөз бар, бірақ ол тек бір детальды сипаттайды.',
        ],
        undefined, 'orange',
      ),
      card(
        ['Порядок работы', 'Жұмыс реті'],
        [
          '1. Прочитай все заголовки и подчеркни ключевые слова.\n2. В абзаце прочитай первое и последнее предложение, затем бегло середину.\n3. Скажи главную мысль своими словами — потом ищи заголовок.\n4. Сомнительные абзацы оставь на конец: варианты сократятся.',
          '1. Барлық тақырыпты оқып, кілт сөздерді белгіле.\n2. Абзацтың бірінші және соңғы сөйлемін оқы, кейін ортасын жүгіртіп шық.\n3. Негізгі ойды өз сөзіңмен айт — содан кейін тақырып ізде.\n4. Күмәнді абзацтарды соңына қалдыр: нұсқалар азаяды.',
        ],
        undefined, 'blue',
      ),
      card(
        ['Слова-сигналы', 'Белгі сөздер'],
        [
          'Если абзац начинается с {However} или {Yet}, главная мысль часто во втором предложении.\nЗаголовки с {causes}, {effects}, {solutions}, {history}, {comparison} подсказывают тип абзаца.',
          'Абзац {However} немесе {Yet} сөзімен басталса, негізгі ой көбіне екінші сөйлемде.\n{causes}, {effects}, {solutions}, {history}, {comparison} сөздері бар тақырыптар абзац түрін көрсетеді.',
        ],
        undefined, 'green',
      ),
    ],
    practice: [
      ch(['Выбери заголовок к абзацу', 'Абзацқа тақырып таңда'],
        ['The cost of building new roads', 'Why wider roads do not reduce traffic', 'A history of motorways'], 1,
        ['Абзац объясняет причину: новые полосы привлекают новых водителей. Цена — только деталь.', 'Абзац себебін түсіндіреді: жаңа жолақтар жаңа жүргізушілерді тартады. Баға — тек деталь.'],
        'When a road is widened, journeys become faster for a while. Soon, however, more people decide to drive, and the road becomes as crowded as before. Engineers call this "induced demand". Even expensive projects costing billions have failed to solve congestion for this reason.'),
      ch(['Где обычно главная мысль абзаца?', 'Абзацтың негізгі ойы көбіне қайда?'],
        [['В первом или последнем предложении', 'Бірінші немесе соңғы сөйлемде'], ['Всегда в середине', 'Әрқашан ортасында'], ['В самом длинном предложении', 'Ең ұзын сөйлемде']], 0,
        ['Начни с первого и последнего предложения, но проверь середину.', 'Бірінші және соңғы сөйлемнен баста, бірақ ортасын тексер.']),
      ch(['Абзац начинается с "However". Что это значит?', 'Абзац "However" сөзімен басталады. Бұл нені білдіреді?'],
        [['Главная мысль, скорее всего, после However', 'Негізгі ой, сірә, However-ден кейін'], ['Абзац повторяет предыдущий', 'Абзац алдыңғысын қайталайды'], ['Абзац можно пропустить', 'Абзацты өткізіп жіберуге болады']], 0,
        ['However разворачивает мысль — именно этот поворот и есть главное.', 'However ойды бұрады — дәл осы бұрылыс басты нәрсе.']),
      ch(['Выбери заголовок', 'Тақырып таңда'],
        ['Benefits of learning outdoors', 'Problems with school buildings', 'How to plan a school trip'], 0,
        ['Все детали (внимание, здоровье, интерес) — это выгоды.', 'Барлық детальдар (зейін, денсаулық, қызығушылық) — пайдалар.'],
        'Children who have lessons outside pay more attention, take more exercise and often show greater interest in science. Teachers report fewer behaviour problems after outdoor sessions.'),
    ],
    takeaway: ['Сначала своими словами назови главную мысль, потом ищи заголовок.', 'Алдымен негізгі ойды өз сөзіңмен ата, содан кейін тақырып ізде.'],
  },
  {
    id: 'r7', module: 'reading', cefr: 'B2', minutes: 10,
    title: ['Sentence & Summary Completion', 'Sentence & Summary Completion'],
    goal: ['Не терять баллы на лимите слов и грамматике', 'Сөз лимиті мен грамматикадан ұпай жоғалтпау'],
    cards: [
      card(
        ['Лимит слов — закон', 'Сөз лимиті — заң'],
        [
          '{NO MORE THAN TWO WORDS} — три слова будут ошибкой, даже если смысл верный.\nСлова берутся из текста без изменений. Числа можно писать цифрами.',
          '{NO MORE THAN TWO WORDS} — мағынасы дұрыс болса да, үш сөз қате саналады.\nСөздер мәтіннен өзгертусіз алынады. Сандарды цифрмен жазуға болады.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Грамматика подсказывает ответ', 'Грамматика жауапты көрсетеді'],
        [
          'Перед пропуском {a/an} → нужно существительное в единственном числе.\nПеред пропуском {the most} → прилагательное.\nПосле {to} → глагол.\nОпредели часть речи до того, как ищешь в тексте.',
          'Бос орынның алдында {a/an} → жекеше түрдегі зат есім керек.\nАлдында {the most} → сын есім.\n{to}-дан кейін → етістік.\nМәтіннен іздемес бұрын сөз табын анықта.',
        ],
        'The scientists used a ___ to measure the temperature.  →  noun (thermometer)', 'yellow',
      ),
      card(
        ['Summary идёт по порядку', 'Summary ретімен жүреді'],
        [
          'Ответы в summary обычно идут в том же порядке, что и в тексте. Найди первое и последнее место — между ними всё остальное.',
          'Summary-дегі жауаптар әдетте мәтіндегі ретпен жүреді. Алғашқы және соңғы орынды тап — қалғаны солардың арасында.',
        ],
        undefined, 'green',
      ),
    ],
    practice: [
      ch(['Какая часть речи нужна?', 'Қай сөз табы керек?'],
        [['Существительное', 'Зат есім'], ['Глагол', 'Етістік'], ['Наречие', 'Үстеу']], 0,
        ['После "an" — существительное (например, "an increase").', '"An"-нан кейін — зат есім (мысалы, "an increase").'],
        'There was an ___ in the number of visitors.'),
      gap(['Заполни пропуск (ONE WORD ONLY) по тексту', 'Мәтін бойынша толтыр (ONE WORD ONLY)'],
        'Bees find flowers mainly by their ___.', ['smell', 'scent'],
        ['Text: "Bees locate flowers chiefly through scent." Locate → find, chiefly → mainly.', 'Мәтін: "Bees locate flowers chiefly through scent." Locate → find, chiefly → mainly.']),
      ch(['Лимит TWO WORDS. Какой ответ засчитают?', 'TWO WORDS лимиті. Қай жауап есептеледі?'],
        ['the local library', 'local library', 'in the local library'], 1,
        ['"Local library" — два слова. Артикль и предлог — уже три и четыре.', '"Local library" — екі сөз. Артикль мен демеулікпен — үш және төрт.']),
      gap(['Заполни пропуск (A NUMBER)', 'Толтыр (A NUMBER)'], 'The tower was finished in ___.', ['1889'],
        ['Text: "…completed in 1889". Finished = completed.', 'Мәтін: "…completed in 1889". Finished = completed.']),
    ],
    takeaway: ['Сначала часть речи и лимит слов, потом поиск в тексте.', 'Алдымен сөз табы мен сөз лимиті, кейін мәтіннен іздеу.'],
  },

  // ---------------------------------------------------------------- LISTENING
  {
    id: 'l4', module: 'listening', cefr: 'B1', minutes: 9,
    title: ['Карты и планы (Section 2)', 'Карталар мен жоспарлар (Section 2)'],
    goal: ['Следить за маршрутом по описанию', 'Сипаттама бойынша бағытты қадағалау'],
    cards: [
      card(
        ['Слова направления', 'Бағыт сөздері'],
        [
          '• {opposite} — напротив\n• {next to}, {beside} — рядом\n• {between A and B} — между\n• {at the end of} — в конце\n• {on your left/right} — слева/справа\n• {in the corner} — в углу\n• {go past} — пройти мимо',
          '• {opposite} — қарсысында\n• {next to}, {beside} — жанында\n• {between A and B} — арасында\n• {at the end of} — соңында\n• {on your left/right} — сол/оң жағыңда\n• {in the corner} — бұрышта\n• {go past} — жанынан өту',
        ],
        undefined, 'pink',
      ),
      card(
        ['Найди точку старта', 'Бастапқы нүктені тап'],
        [
          'До записи найди на плане «You are here» или вход и посмотри, где север. Все указания будут от этой точки.\nВ записи места идут по порядку — веди пальцем по плану.',
          'Жазба басталмай тұрып, жоспардан «You are here» белгісін немесе кіреберісті тауып, солтүстік қай жақта екенін қара. Барлық нұсқау осы нүктеден беріледі.\nЖазбада орындар ретімен айтылады — жоспар бойымен саусақпен жүр.',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Где кафе?', 'Кафе қайда?'],
        ['Next to the gift shop', 'Opposite the gift shop', 'Behind the gift shop'], 1,
        ['"Across from" = opposite.', '"Across from" = opposite.'],
        'Speaker: "The café is directly across from the gift shop."'),
      ch(['Куда идти?', 'Қайда бару керек?'],
        ['Turn right after the lifts', 'Go past the lifts and turn left', 'Take the lift to the first floor'], 1,
        ['Сначала go past, потом left. Лифты — ориентир, а не цель.', 'Алдымен go past, кейін left. Лифттер — бағдар, мақсат емес.'],
        'Speaker: "Walk past the lifts, and the toilets are on your left."'),
      gap(['Вставь слово', 'Сөзді қой'], 'The library is ___ the bank and the post office.', ['between'],
        ['Между двумя зданиями — between.', 'Екі ғимарат арасында — between.']),
      ch(['Говорящий поправляет себя. Где выход?', 'Сөйлеуші өзін түзетеді. Шығатын жер қайда?'],
        ['In the north corner', 'In the south corner'], 1,
        ['"Actually, no — the south one" — засчитывается последнее, исправленное.', '"Actually, no — the south one" — соңғы, түзетілген нұсқа есептеледі.'],
        'Speaker: "The exit is in the north corner… actually, no — it\'s the south one, they moved it last year."'),
    ],
    takeaway: ['Найди старт и север до записи и веди пальцем по плану.', 'Жазбаға дейін бастау мен солтүстікті тауып, жоспар бойымен саусақпен жүр.'],
  },

  // ---------------------------------------------------------------- WRITING TASK 1
  {
    id: 'w1c', module: 'writing1', cefr: 'B2', minutes: 12,
    title: ['Task 1: процесс (схема этапов)', 'Task 1: процесс (кезеңдер сызбасы)'],
    goal: ['Описать процесс по порядку, без пропусков', 'Процесті ретімен, ештеңе өткізбей сипаттау'],
    cards: [
      card(
        ['Структура', 'Құрылым'],
        [
          '1. Введение: что показывает схема (перефраз).\n2. Overview: сколько этапов, где начало и конец, природный это процесс или производственный.\n3–4. Два абзаца с этапами по порядку.\nВыводов и мнений нет.',
          '1. Кіріспе: сызба нені көрсетеді (парафраз).\n2. Overview: неше кезең, басы мен соңы қайда, табиғи процесс пе әлде өндірістік пе.\n3–4. Кезеңдер ретімен екі абзац.\nПікір мен қорытынды жоқ.',
        ],
        undefined, 'green',
      ),
      card(
        ['Пассив — главный инструмент', 'Ырықсыз етіс — басты құрал'],
        [
          'В производственном процессе важно, что делают, а не кто:\n{The beans are harvested}, {they are then dried}, {after which they are ground}.\nСвязки порядка: {First}, {Next}, {Once…}, {After that}, {Finally}.',
          'Өндірістік процесте кім емес, не жасалатыны маңызды:\n{The beans are harvested}, {they are then dried}, {after which they are ground}.\nРет байланыстырғыштары: {First}, {Next}, {Once…}, {After that}, {Finally}.',
        ],
        'Once the bottles have been washed, they are filled and sealed.', 'yellow',
      ),
    ],
    practice: [
      ch(['Что писать в overview процесса?', 'Процестің overview бөлігіне не жазылады?'],
        [['Число этапов, начало и конец', 'Кезеңдер саны, басы мен соңы'], ['Своё мнение о процессе', 'Процесс туралы пікірің'], ['Все детали каждого этапа', 'Әр кезеңнің барлық деталі']], 0,
        ['Overview — общая картина без деталей.', 'Overview — детальсыз жалпы көрініс.']),
      gap(['Поставь глагол в пассив', 'Етістікті ырықсыз етіске қой'], 'The milk ___ (heat) to 72°C.', ['is heated'],
        ['Present Simple Passive: is + V3.', 'Present Simple Passive: is + V3.']),
      ord(['Собери предложение', 'Сөйлем құрастыр'], ['Once the clay', 'has been shaped,', 'it is fired', 'in an oven.'],
        ['Once + Present Perfect Passive → следующий этап.', 'Once + Present Perfect Passive → келесі кезең.']),
      ch(['Какая связка показывает последний этап?', 'Қай байланыстырғыш соңғы кезеңді көрсетеді?'], ['Initially', 'Finally', 'Meanwhile'], 1,
        ['Finally — завершение процесса.', 'Finally — процестің аяқталуы.']),
    ],
    takeaway: ['Процесс = пассив + связки порядка + overview с числом этапов.', 'Процесс = ырықсыз етіс + рет байланыстырғыштары + кезең саны бар overview.'],
  },
  {
    id: 'w1d', module: 'writing1', cefr: 'B2', minutes: 10,
    title: ['Task 1: карты «было — стало»', 'Task 1: «болған — болды» карталары'],
    goal: ['Описывать изменения места на двух картах', 'Екі картадағы жердің өзгерісін сипаттау'],
    cards: [
      card(
        ['Главный вопрос: что изменилось', 'Басты сұрақ: не өзгерді'],
        [
          'Overview: насколько сильно изменилось место ({became more urban}, {was largely redeveloped}) и что осталось.\nСравнивай по зонам: север, юг, центр.',
          'Overview: жер қаншалықты өзгерді ({became more urban}, {was largely redeveloped}) және не сақталды.\nАймақтар бойынша салыстыр: солтүстік, оңтүстік, орталық.',
        ],
        undefined, 'blue',
      ),
      card(
        ['Глаголы изменений', 'Өзгеріс етістіктері'],
        [
          '• {was replaced by} — заменён\n• {was demolished} — снесён\n• {was converted into} — переделан в\n• {was extended} — расширен\n• {A new car park was built} — построен\n• {remained unchanged} — не изменился',
          '• {was replaced by} — орнына ... келді\n• {was demolished} — бұзылды\n• {was converted into} — ... болып қайта жасалды\n• {was extended} — кеңейтілді\n• {A new car park was built} — салынды\n• {remained unchanged} — өзгеріссіз қалды',
        ],
        'The farmland to the east was converted into a housing estate, while the river remained unchanged.', 'pink',
      ),
    ],
    practice: [
      ch(['Какой глагол значит «снести»?', 'Қай етістік «бұзу» дегенді білдіреді?'], ['extended', 'demolished', 'converted'], 1,
        ['Demolish — снести здание.', 'Demolish — ғимаратты бұзу.']),
      gap(['Вставь глагол', 'Етістікті қой'], 'The old factory was ___ into a shopping centre.', ['converted', 'turned'],
        ['Convert into — переделать в.', 'Convert into — ... болып қайта жасау.']),
      ch(['Какое время для карты 1990 → сейчас?', '1990 → қазір картасына қай шақ?'],
        ['Past Simple и Present Perfect', 'Только Future', 'Только Present Continuous'], 0,
        ['Изменения в прошлом — Past Simple; результат к сегодня — Present Perfect.', 'Өткендегі өзгерістер — Past Simple; бүгінгі нәтиже — Present Perfect.']),
    ],
    takeaway: ['Карта = пассив изменений + сравнение по зонам + что не изменилось.', 'Карта = өзгерістердің ырықсыз етісі + аймақ бойынша салыстыру + не өзгермеді.'],
  },

  // ---------------------------------------------------------------- WRITING TASK 2
  {
    id: 'w2f', module: 'writing2', cefr: 'B2', minutes: 11,
    title: ['Эссе «проблема — решение»', '«Мәселе — шешім» эссесі'],
    goal: ['Каждой причине — своё решение', 'Әр себепке — өз шешімі'],
    cards: [
      card(
        ['Как узнать тип', 'Түрін қалай тануға болады'],
        [
          'В задании: {What are the causes…? What solutions…?} или {What problems… and how can they be solved?}\nОтвечай на обе части — иначе Task Response не выше 5.',
          'Тапсырмада: {What are the causes…? What solutions…?} немесе {What problems… and how can they be solved?}\nЕкі бөлікке де жауап бер — әйтпесе Task Response 5-тен аспайды.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['План', 'Жоспар'],
        [
          'Введение: перефраз + «у проблемы несколько причин, но есть решения».\nАбзац 1: две причины, объяснение, пример.\nАбзац 2: решения, связанные с этими причинами (кто делает, как это помогает).\nЗаключение: кратко итог.',
          'Кіріспе: парафраз + «мәселенің бірнеше себебі бар, бірақ шешімдері де бар».\n1-абзац: екі себеп, түсіндіру, мысал.\n2-абзац: осы себептерге байланысты шешімдер (кім жасайды, қалай көмектеседі).\nҚорытынды: қысқаша нәтиже.',
        ],
        'Cause: cheap fast food → Solution: tax on sugary drinks and free school meals', 'green',
      ),
    ],
    practice: [
      ch(['Задание: "Why are fewer people reading books? How can this be changed?" Тип эссе?', 'Тапсырма: "Why are fewer people reading books? How can this be changed?" Эссе түрі?'],
        ['Opinion', 'Problem / Solution', 'Advantages / Disadvantages'], 1,
        ['Why = причины, How can this be changed = решения.', 'Why = себептер, How can this be changed = шешімдер.']),
      ch(['Какое решение лучше связано с причиной «дети много сидят в телефоне»?', '«Балалар телефонда көп отырады» себебімен қай шешім жақсы байланысқан?'],
        ['Build more roads', 'Schools introduce daily reading time without phones', 'Raise taxes on cars'], 1,
        ['Решение должно отвечать на конкретную причину.', 'Шешім нақты себепке жауап беруі керек.']),
      gap(['Вставь глагол-коллокацию', 'Етістік-коллокацияны қой'], 'The government should ___ measures to reduce obesity.', ['take', 'introduce'],
        ['Take / introduce measures — принимать меры.', 'Take / introduce measures — шаралар қабылдау.']),
    ],
    takeaway: ['Ответь и на «почему», и на «что делать» — и свяжи решения с причинами.', '«Неге» және «не істеу керек» сұрағына жауап бер — шешімдерді себептермен байланыстыр.'],
  },
  {
    id: 'w2g', module: 'writing2', cefr: 'B2', minutes: 10,
    title: ['Эссе «плюсы и минусы»', '«Артықшылықтар мен кемшіліктер» эссесі'],
    goal: ['Сбалансированно раскрыть обе стороны', 'Екі жақты да теңгерімді ашу'],
    cards: [
      card(
        ['Два вида задания', 'Тапсырманың екі түрі'],
        [
          '1. {Discuss the advantages and disadvantages} — мнение не обязательно, но можно в заключении.\n2. {Do the advantages outweigh the disadvantages?} — мнение обязательно и с самого введения.',
          '1. {Discuss the advantages and disadvantages} — пікір міндетті емес, бірақ қорытындыда айтуға болады.\n2. {Do the advantages outweigh the disadvantages?} — пікір міндетті және кіріспеден бастап.',
        ],
        undefined, 'orange',
      ),
      card(
        ['Полезный язык', 'Пайдалы тіркестер'],
        [
          '{The main benefit of… is that…}\n{Another advantage is…}\n{On the downside,…}\n{A major drawback is…}\n{The advantages clearly outweigh the drawbacks.}',
          '{The main benefit of… is that…}\n{Another advantage is…}\n{On the downside,…}\n{A major drawback is…}\n{The advantages clearly outweigh the drawbacks.}',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['"Do the advantages outweigh the disadvantages?" Нужно ли мнение?', '"Do the advantages outweigh the disadvantages?" Пікір керек пе?'],
        [['Да, с введения', 'Иә, кіріспеден бастап'], ['Нет', 'Жоқ'], ['Только в последнем предложении', 'Тек соңғы сөйлемде']], 0,
        ['Вопрос прямо спрашивает твою оценку.', 'Сұрақ сенің бағаңды тікелей сұрайды.']),
      ch(['Выбери синоним к "drawback"', '"Drawback" синонимін таңда'], ['benefit', 'disadvantage', 'solution'], 1,
        ['Drawback = disadvantage.', 'Drawback = disadvantage.']),
      ord(['Собери предложение', 'Сөйлем құрастыр'], ['In my view,', 'the benefits', 'clearly outweigh', 'the drawbacks.'],
        ['Готовая фраза для позиции.', 'Ұстанымға арналған дайын тіркес.']),
    ],
    takeaway: ['Пойми, спрашивают ли твоё мнение, и раскрой обе стороны.', 'Пікіріңді сұрай ма, соны түсін де, екі жақты да аш.'],
  },

  // ---------------------------------------------------------------- SPEAKING
  {
    id: 'sp5', module: 'speaking', cefr: 'B1', minutes: 9,
    title: ['Part 2: говорить 2 минуты без пауз', 'Part 2: 2 минут кідіріссіз сөйлеу'],
    goal: ['Превратить карточку в историю', 'Карточканы әңгімеге айналдыру'],
    cards: [
      card(
        ['Минута подготовки', 'Дайындыққа бір минут'],
        [
          'Не пиши предложения — пиши 6–8 ключевых слов по пунктам карточки.\nДобавь пятый пункт сам: {how I felt} — это даёт ещё 20 секунд речи.',
          'Сөйлем жазба — карточка тармақтары бойынша 6–8 кілт сөз жаз.\nБесінші тармақты өзің қос: {how I felt} — бұл тағы 20 секунд сөйлеуге мүмкіндік береді.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Формула истории', 'Әңгіме формуласы'],
        [
          'Когда → где → кто → что случилось → проблема или сюрприз → чем закончилось → что я чувствую сейчас.\nИстория с деталями ({It was a freezing morning in January…}) звучит живее, чем список фактов.',
          'Қашан → қайда → кім → не болды → мәселе немесе тосын жағдай → немен аяқталды → қазір не сезінемін.\nДетальдары бар әңгіме ({It was a freezing morning in January…}) фактілер тізімінен тартымдырақ естіледі.',
        ],
        "I'd like to talk about the day I first performed on stage. It was in my second year at school…", 'yellow',
      ),
      card(
        ['Если мысли кончились', 'Ой таусылса'],
        [
          'Используй мостики, а не молчание:\n{What I remember most is…}\n{Looking back, I think…}\n{The reason it mattered to me was…}',
          'Үнсіз қалма, көпір тіркестерді қолдан:\n{What I remember most is…}\n{Looking back, I think…}\n{The reason it mattered to me was…}',
        ],
        undefined, 'green',
      ),
    ],
    practice: [
      ch(['Что делать в минуту подготовки?', 'Дайындық минутында не істеу керек?'],
        [['Записать ключевые слова по пунктам', 'Тармақтар бойынша кілт сөздерді жазу'], ['Написать полный текст', 'Толық мәтін жазу'], ['Молча думать', 'Үнсіз ойлану']], 0,
        ['Полный текст не успеть, а ключевые слова держат структуру.', 'Толық мәтінге уақыт жетпейді, ал кілт сөздер құрылымды ұстайды.']),
      ch(['Какой мостик поможет продолжить?', 'Қай көпір тіркес жалғастыруға көмектеседі?'],
        ['Um… that\'s all.', 'Looking back, I think it taught me patience.', 'I don\'t know.'], 1,
        ['Рефлексия даёт ещё 15–20 секунд связной речи.', 'Ой толғау тағы 15–20 секунд байланысты сөйлеуге мүмкіндік береді.']),
      ord(['Собери начало ответа', 'Жауаптың басын құрастыр'], ["I'd like to talk about", 'a trip I took', 'with my cousins', 'last summer.'],
        ['Классическое начало Part 2.', 'Part 2-нің классикалық басы.']),
    ],
    takeaway: ['Ключевые слова + история с чувствами = 2 минуты без пауз.', 'Кілт сөздер + сезімі бар әңгіме = кідіріссіз 2 минут.'],
  },
  {
    id: 'sp6', module: 'speaking', cefr: 'B2', minutes: 8,
    title: ['Произношение и беглость', 'Айтылым және еркін сөйлеу'],
    goal: ['Понять, что оценивают в Pronunciation и Fluency', 'Pronunciation мен Fluency-де не бағаланатынын түсіну'],
    cards: [
      card(
        ['Акцент — не проблема', 'Акцент — мәселе емес'],
        [
          'Оценивают понятность, а не британский акцент. Важнее всего:\n• ударение в словах: {PHOtograph} — {phoTOgraphy}\n• окончания: {worked} [t], {played} [d], {wanted} [ɪd]\n• паузы между смысловыми группами, а не посреди фразы',
          'Британ акценті емес, түсініктілігі бағаланады. Ең маңыздысы:\n• сөздегі екпін: {PHOtograph} — {phoTOgraphy}\n• жалғаулар: {worked} [t], {played} [d], {wanted} [ɪd]\n• кідірістер сөйлемнің ортасында емес, мағыналық топтардың арасында',
        ],
        undefined, 'blue',
      ),
      card(
        ['Беглость', 'Еркін сөйлеу'],
        [
          'Короткие паузы для мысли нормальны. Плохо — долгие паузы и самоисправления в каждом предложении.\nПомогают «заполнители» носителей: {Well,…}, {Let me think…}, {I\'d say that…}',
          'Ойлануға арналған қысқа кідірістер қалыпты. Жаманы — ұзақ кідірістер және әр сөйлемде өзін түзету.\nТілді тумасынан білетіндердің «толтырғыштары» көмектеседі: {Well,…}, {Let me think…}, {I\'d say that…}',
        ],
        undefined, 'pink',
      ),
    ],
    practice: [
      ch(['Где ударение в "photography"?', '"Photography" сөзіндегі екпін қайда?'], ['PHO-to-gra-phy', 'pho-TO-gra-phy', 'pho-to-GRA-phy'], 1,
        ['Суффикс -graphy тянет ударение на слог перед ним.', '-graphy жұрнағы екпінді алдындағы буынға тартады.']),
      ch(['Как произносится окончание в "wanted"?', '"Wanted" сөзінің жалғауы қалай айтылады?'], ['[t]', '[d]', '[ɪd]'], 2,
        ['После t и d окончание -ed звучит как [ɪd].', 't мен d-дан кейін -ed жалғауы [ɪd] болып айтылады.']),
      ch(['Что лучше, если нужно подумать?', 'Ойлану керек болса, қайсысы жақсы?'], ['Молчать 5 секунд', '"Well, let me think about that for a second…"', 'Сказать "I don\'t know"'], 1,
        ['Заполнитель сохраняет беглость.', 'Толтырғыш еркін сөйлеуді сақтайды.']),
    ],
    takeaway: ['Ударение, окончания и паузы в нужных местах важнее акцента.', 'Екпін, жалғаулар және дұрыс жердегі кідірістер акценттен маңыздырақ.'],
  },
];
