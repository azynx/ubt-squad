// Lessons: English from zero (A1–A2) and the grammar line (B1–C2).
import type { Lesson } from '../types';
import { card, ch, gap, ord } from './build';

export const LESSONS_F: Lesson[] = [
  // ------------------------------------------------------------- FOUNDATION
  {
    id: 'f1', module: 'foundation', cefr: 'A1', free: true, minutes: 10,
    title: ['Первые предложения: порядок слов и глагол to be', 'Алғашқы сөйлемдер: сөз тәртібі және to be етістігі'],
    goal: ['Строить простое английское предложение без ошибок в порядке слов', 'Сөз тәртібінде қателеспей, қарапайым ағылшын сөйлемін құру'],
    cards: [
      card(
        ['Порядок слов жёсткий', 'Сөз тәртібі қатаң'],
        [
          'В английском предложении порядок такой: кто — делает — что.\nПодлежащее + глагол + дополнение.\nВ русском и казахском слова можно переставлять, в английском — нельзя: от порядка зависит смысл.',
          'Ағылшын сөйлемінде тәртіп мынадай: кім — істейді — нені.\nБастауыш + етістік + толықтауыш.\nОрыс және қазақ тілдерінде сөздердің орнын ауыстыруға болады, ағылшын тілінде — болмайды: мағына тәртіпке байланысты.',
        ],
        'I like tea.     My brother plays football.', 'yellow',
      ),
      card(
        ['Подлежащее обязательно', 'Бастауыш міндетті'],
        [
          'В английском предложении всегда есть подлежащее. Если деятеля нет, ставят {it}.\nПо-русски: «Холодно». По-английски: {It is cold}.\nПо-казахски: «Суық». По-английски: {It is cold}.',
          'Ағылшын сөйлемінде бастауыш әрқашан болады. Іс иесі болмаса, {it} қойылады.\nОрысша: «Холодно». Ағылшынша: {It is cold}.\nҚазақша: «Суық». Ағылшынша: {It is cold}.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Глагол to be: am, is, are', 'To be етістігі: am, is, are'],
        [
          '• {I am} — я\n• {he / she / it is} — он, она, оно\n• {you / we / they are} — ты, вы, мы, они\nВ русском и казахском этот глагол в настоящем времени пропускают, в английском он нужен всегда: {She is a doctor}.\nКраткие формы: {I\'m}, {he\'s}, {they\'re}.',
          '• {I am} — мен\n• {he / she / it is} — ол\n• {you / we / they are} — сен, сіз, біз, олар\nОрыс және қазақ тілдерінде осы шақта бұл етістік айтылмайды, ағылшын тілінде ол әрқашан қажет: {She is a doctor}.\nҚысқа түрлері: {I\'m}, {he\'s}, {they\'re}.',
        ],
        undefined, 'green',
      ),
      card(
        ['Отрицание и вопрос', 'Болымсыз түр және сұрақ'],
        [
          'Отрицание: добавь {not} после глагола — {I am not tired}.\nВопрос: поставь глагол перед подлежащим — {Are you ready?}\nКраткий ответ: {Yes, I am.} / {No, I\'m not.}',
          'Болымсыз түр: етістіктен кейін {not} қос — {I am not tired}.\nСұрақ: етістікті бастауыштың алдына қой — {Are you ready?}\nҚысқа жауап: {Yes, I am.} / {No, I\'m not.}',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      gap(['Вставь нужную форму to be', 'To be етістігінің қажет формасын қой'], 'She ___ a doctor.', ['is'],
        ['He / she / it → is.', 'He / she / it → is.']),
      ord(['Собери предложение', 'Сөйлемді құрастыр'], ['My brother', 'is', 'a student'],
        ['Подлежащее + глагол + дополнение.', 'Бастауыш + етістік + толықтауыш.']),
      gap(['Вставь нужную форму to be', 'To be етістігінің қажет формасын қой'], 'They ___ from Astana.', ['are'],
        ['You / we / they → are.', 'You / we / they → are.']),
      ch(['Как сказать по-английски «Холодно» / «Суық»?', '«Суық» / «Холодно» дегенді ағылшынша қалай айтасың?'],
        ['Cold.', 'Is cold.', 'It is cold.'], 2,
        ['Нужны подлежащее it и глагол is.', 'It бастауышы мен is етістігі қажет.']),
    ],
    takeaway: ['Кто — делает — что. Подлежащее и глагол есть всегда.', 'Кім — істейді — нені. Бастауыш пен етістік әрқашан болады.'],
  },
  {
    id: 'f2', module: 'foundation', cefr: 'A1', minutes: 10,
    title: ['Present Simple: привычки и факты', 'Present Simple: әдеттер мен фактілер'],
    goal: ['Рассказывать о себе, своём дне и привычках', 'Өзің, күнің және әдеттерің туралы айту'],
    cards: [
      card(
        ['Когда использовать', 'Қашан қолданылады'],
        [
          'Present Simple — для того, что происходит регулярно или всегда верно.\nСлова-подсказки: {always}, {usually}, {often}, {sometimes}, {never}, {every day}.',
          'Present Simple — үнемі болатын немесе әрқашан шын нәрселер үшін.\nКөмекші сөздер: {always}, {usually}, {often}, {sometimes}, {never}, {every day}.',
        ],
        'I study English every day.     Water boils at 100 degrees.', 'yellow',
      ),
      card(
        ['He, she, it — добавь -s', 'He, she, it — -s қос'],
        [
          'После {he}, {she}, {it} к глаголу добавляется -s.\n• {work → works}\n• {go → goes}, {watch → watches}\n• {study → studies}\nЭто самая частая ошибка начинающих.',
          '{He}, {she}, {it} сөздерінен кейін етістікке -s қосылады.\n• {work → works}\n• {go → goes}, {watch → watches}\n• {study → studies}\nБұл — бастаушылардың ең жиі қатесі.',
        ],
        'She works in a bank.', 'pink',
      ),
      card(
        ['Отрицание и вопрос: do / does', 'Болымсыз түр және сұрақ: do / does'],
        [
          'Отрицание: {do not (don\'t)} или {does not (doesn\'t)} + глагол.\nВопрос: {Do} / {Does} + подлежащее + глагол.\nПосле {does} глагол стоит без -s: {She doesn\'t like fish}, {Does he work here?}',
          'Болымсыз түр: {do not (don\'t)} немесе {does not (doesn\'t)} + етістік.\nСұрақ: {Do} / {Does} + бастауыш + етістік.\n{Does} сөзінен кейін етістік -s жалғаусыз тұрады: {She doesn\'t like fish}, {Does he work here?}',
        ],
        undefined, 'green',
      ),
    ],
    practice: [
      gap(['Поставь глагол в нужную форму', 'Етістікті қажет формаға қой'], 'He ___ (work) in a bank.', ['works'],
        ['He → works.', 'He → works.']),
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ["don't", "doesn't", "isn't"], 1,
        ['She → doesn\'t + глагол без -s.', 'She → doesn\'t + -s жалғаусыз етістік.'], 'She ___ like fish.'),
      gap(['Вставь слово, чтобы получился вопрос', 'Сұрақ шығуы үшін сөз қой'], '___ you speak English?', ['Do'],
        ['Вопрос с you: Do you…?', 'You сөзімен сұрақ: Do you…?']),
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['go', 'goes', 'going'], 1,
        ['My sister = she → goes.', 'My sister = she → goes.'], 'My sister ___ to school by bus.'),
    ],
    takeaway: ['Привычки и факты — Present Simple. He, she, it → глагол с -s.', 'Әдеттер мен фактілер — Present Simple. He, she, it → етістікке -s.'],
  },
  {
    id: 'f3', module: 'foundation', cefr: 'A1', minutes: 10,
    title: ['Артикли a, an, the и множественное число', 'A, an, the артикльдері және көпше түр'],
    goal: ['Понять логику артиклей, которых нет в русском и казахском', 'Орыс және қазақ тілдерінде жоқ артикльдердің логикасын түсіну'],
    cards: [
      card(
        ['A / an — один из многих', 'A / an — көптің бірі'],
        [
          '{A} или {an} ставят перед исчисляемым существительным в единственном числе, когда предмет не конкретный или назван впервые.\n{An} — перед гласным звуком: {an apple}, {an idea}, {an hour}.\nСказать просто {I have book} нельзя: нужно {I have a book}.',
          '{A} немесе {an} жекеше түрдегі саналатын зат есімнің алдына, зат нақты емес немесе алғаш аталғанда қойылады.\n{An} — дауысты дыбыстың алдында: {an apple}, {an idea}, {an hour}.\nЖай ғана {I have book} деуге болмайды: {I have a book} деу керек.',
        ],
        'She is a teacher.     I have an idea.', 'yellow',
      ),
      card(
        ['The — конкретный, известный', 'The — нақты, белгілі'],
        [
          '{The} ставят, когда понятно, о каком именно предмете речь:\n• он уже упоминался: {I saw a film. The film was long.}\n• он единственный: {the sun}, {the internet}, {the government}\n• он уточнён: {the book on the table}',
          '{The} қай зат туралы айтылып тұрғаны түсінікті болғанда қойылады:\n• ол бұрын аталған: {I saw a film. The film was long.}\n• ол жалғыз: {the sun}, {the internet}, {the government}\n• ол нақтыланған: {the book on the table}',
        ],
        undefined, 'pink',
      ),
      card(
        ['Множественное число', 'Көпше түр'],
        [
          '• обычно +s: {book → books}\n• после s, x, ch, sh +es: {box → boxes}\n• согласная + y → ies: {city → cities}\n• исключения: {man → men}, {woman → women}, {child → children}, {person → people}\nС множественным числом {a / an} не ставят. Когда говорим о чём-то в целом, артикля нет: {Children like games}.',
          '• әдетте +s: {book → books}\n• s, x, ch, sh әріптерінен кейін +es: {box → boxes}\n• дауыссыз + y → ies: {city → cities}\n• ерекше түрлері: {man → men}, {woman → women}, {child → children}, {person → people}\nКөпше түрмен {a / an} қойылмайды. Жалпы айтқанда артикль болмайды: {Children like games}.',
        ],
        undefined, 'green',
      ),
    ],
    practice: [
      ch(['Выбери артикль', 'Артикльді таңда'], ['a', 'an', 'the'], 1,
        ['Idea начинается с гласного звука → an.', 'Idea дауысты дыбыстан басталады → an.'], 'I have ___ idea.'),
      gap(['Поставь слово во множественное число', 'Сөзді көпше түрге қой'], 'There are three ___ (child) in the room.', ['children'],
        ['Child → children, исключение.', 'Child → children, ерекше түрі.']),
      ch(['Выбери артикль', 'Артикльді таңда'], ['A', 'An', 'The'], 2,
        ['Солнце одно → the sun.', 'Күн жалғыз → the sun.'], '___ sun is very hot today.'),
      ch(['Какое предложение правильное?', 'Қай сөйлем дұрыс?'], ['She is teacher.', 'She is a teacher.', 'She is an teacher.'], 1,
        ['Профессия в единственном числе всегда с a / an.', 'Жекеше түрдегі мамандық әрқашан a / an артиклімен айтылады.']),
    ],
    takeaway: ['Один из многих — a / an. Конкретный — the. В целом — без артикля.', 'Көптің бірі — a / an. Нақты — the. Жалпы — артикльсіз.'],
  },
  {
    id: 'f4', module: 'foundation', cefr: 'A2', minutes: 11,
    title: ['Past Simple: рассказать о прошлом', 'Past Simple: өткен шақ туралы айту'],
    goal: ['Рассказывать о событиях, которые уже закончились', 'Аяқталған оқиғалар туралы айту'],
    cards: [
      card(
        ['Законченное действие в прошлом', 'Өткен шақтағы аяқталған іс'],
        [
          'Past Simple — когда действие закончилось и известно, когда оно было.\nСлова-подсказки: {yesterday}, {last week}, {in 2020}, {two days ago}.\nПравильные глаголы получают -ed: {work → worked}, {play → played}, {study → studied}.',
          'Past Simple — іс аяқталған және оның қашан болғаны белгілі болғанда.\nКөмекші сөздер: {yesterday}, {last week}, {in 2020}, {two days ago}.\nДұрыс етістіктерге -ed жалғанады: {work → worked}, {play → played}, {study → studied}.',
        ],
        'I visited my grandparents last weekend.', 'yellow',
      ),
      card(
        ['Неправильные глаголы', 'Бұрыс етістіктер'],
        [
          'Самые частые глаголы меняются целиком, их учат наизусть:\n{go → went}, {have → had}, {see → saw}, {make → made}, {take → took}, {get → got}, {come → came}, {buy → bought}, {write → wrote}, {say → said}.\nУчи по пять глаголов в день в тренажёре слов.',
          'Ең жиі етістіктер түгел өзгереді, оларды жаттау керек:\n{go → went}, {have → had}, {see → saw}, {make → made}, {take → took}, {get → got}, {come → came}, {buy → bought}, {write → wrote}, {say → said}.\nСөз тренажёрінде күніне бес етістіктен жатта.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Отрицание и вопрос: did', 'Болымсыз түр және сұрақ: did'],
        [
          'Отрицание: {did not (didn\'t)} + глагол в начальной форме — {I didn\'t go}.\nВопрос: {Did} + подлежащее + глагол — {Did you see it?}\nГлагол to be в прошлом: {I / he / she / it was}, {you / we / they were}.',
          'Болымсыз түр: {did not (didn\'t)} + бастапқы формадағы етістік — {I didn\'t go}.\nСұрақ: {Did} + бастауыш + етістік — {Did you see it?}\nTo be етістігінің өткен шағы: {I / he / she / it was}, {you / we / they were}.',
        ],
        undefined, 'green',
      ),
    ],
    practice: [
      gap(['Поставь глагол в Past Simple', 'Етістікті Past Simple-ға қой'], 'I ___ (go) to London last year.', ['went'],
        ['Go → went, неправильный глагол.', 'Go → went, бұрыс етістік.']),
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ["didn't", "doesn't", "wasn't"], 0,
        ['Yesterday → прошлое: didn\'t + call.', 'Yesterday → өткен шақ: didn\'t + call.'], 'She ___ call me yesterday.'),
      gap(['Вставь слово, чтобы получился вопрос', 'Сұрақ шығуы үшін сөз қой'], '___ you watch the film last night?', ['Did'],
        ['Вопрос в прошлом: Did you…?', 'Өткен шақтағы сұрақ: Did you…?']),
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['was', 'were', 'did'], 1,
        ['We → were.', 'We → were.'], 'We ___ at home last night.'),
    ],
    takeaway: ['Когда — известно, действие закончено: Past Simple. После did — начальная форма.', 'Қашан болғаны белгілі, іс аяқталған: Past Simple. Did сөзінен кейін — бастапқы форма.'],
  },
  {
    id: 'f5', module: 'foundation', cefr: 'A2', minutes: 11,
    title: ['Сейчас и в будущем: Continuous, going to, will', 'Қазір және болашақта: Continuous, going to, will'],
    goal: ['Говорить о том, что происходит сейчас, и о планах', 'Қазір болып жатқан іс пен жоспарлар туралы айту'],
    cards: [
      card(
        ['Present Continuous: прямо сейчас', 'Present Continuous: дәл қазір'],
        [
          '{am / is / are} + глагол с -ing — действие происходит в момент речи.\nСлова-подсказки: {now}, {at the moment}, {Look!}\nТак же говорят о точных договорённостях на будущее: {I\'m meeting Ali tomorrow}.',
          '{am / is / are} + -ing жалғаулы етістік — іс сөйлеп тұрған сәтте болып жатыр.\nКөмекші сөздер: {now}, {at the moment}, {Look!}\nБолашаққа нақты келісілген істер туралы да осылай айтады: {I\'m meeting Ali tomorrow}.',
        ],
        'I am reading a book now.     Look! It is raining.', 'yellow',
      ),
      card(
        ['Going to: намерение', 'Going to: ниет'],
        [
          '{am / is / are going to} + глагол — ты уже решил это сделать.\nТак же делают прогноз, когда видны признаки: {Look at the clouds. It\'s going to rain.}',
          '{am / is / are going to} + етістік — мұны істеуге шешім қабылдап қойғансың.\nБелгілері көрініп тұрғанда болжам да осылай жасалады: {Look at the clouds. It\'s going to rain.}',
        ],
        'I am going to take IELTS in June.', 'pink',
      ),
      card(
        ['Will: решение сейчас, обещание, мнение', 'Will: қазіргі шешім, уәде, пікір'],
        [
          '{will} + глагол используют, когда:\n• решение принято в момент речи: {I\'ll help you}\n• дают обещание: {I will call you}\n• высказывают мнение о будущем: {I think it will be difficult}\nКраткая форма: {I\'ll}, отрицание: {won\'t}.',
          '{will} + етістік мына жағдайларда қолданылады:\n• шешім сөйлеп тұрған сәтте қабылданды: {I\'ll help you}\n• уәде беріледі: {I will call you}\n• болашақ туралы пікір айтылады: {I think it will be difficult}\nҚысқа түрі: {I\'ll}, болымсыз түрі: {won\'t}.',
        ],
        undefined, 'green',
      ),
    ],
    practice: [
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['rains', 'is raining', 'rain'], 1,
        ['Look! → действие происходит сейчас.', 'Look! → іс қазір болып жатыр.'], 'Look! It ___.'),
      gap(['Вставь нужную форму to be', 'To be етістігінің қажет формасын қой'], 'I ___ going to study medicine.', ['am', "'m"],
        ['I → am going to.', 'I → am going to.']),
      ch(['Звонит телефон. Что ты скажешь?', 'Телефон шырылдады. Не дейсің?'], ["I'll answer it.", "I'm going to answer it.", 'I answer it.'], 0,
        ['Решение принято в момент речи → will.', 'Шешім сөйлеп тұрған сәтте қабылданды → will.']),
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['cooks', 'is cooking', 'cook'], 1,
        ['At the moment → Present Continuous.', 'At the moment → Present Continuous.'], 'She ___ dinner at the moment.'),
    ],
    takeaway: ['Сейчас — am/is/are + -ing. План — going to. Решил только что — will.', 'Қазір — am/is/are + -ing. Жоспар — going to. Жаңа ғана шештің — will.'],
  },
  {
    id: 'f6', module: 'foundation', cefr: 'A2', minutes: 11,
    title: ['Сравнения и модальные глаголы', 'Салыстыру және модаль етістіктер'],
    goal: ['Сравнивать предметы и говорить «могу, должен, стоит»', 'Заттарды салыстыру және «алам, тиіспін, жөн» деп айту'],
    cards: [
      card(
        ['Сравнительная степень', 'Салыстырмалы шырай'],
        [
          '• короткое слово + er + than: {cheap → cheaper than}\n• длинное слово: {more} + слово + {than}: {more expensive than}\n• исключения: {good → better}, {bad → worse}\nУсиление: {much better}, {a bit cheaper}.',
          '• қысқа сөз + er + than: {cheap → cheaper than}\n• ұзын сөз: {more} + сөз + {than}: {more expensive than}\n• ерекше түрлері: {good → better}, {bad → worse}\nКүшейту: {much better}, {a bit cheaper}.',
        ],
        'Almaty is bigger than Taraz.     This phone is more expensive than that one.', 'yellow',
      ),
      card(
        ['Превосходная степень', 'Күшейтпелі шырай'],
        [
          '• {the} + короткое слово + est: {the cheapest}\n• {the most} + длинное слово: {the most expensive}\n• исключения: {the best}, {the worst}\nРавенство: {as tall as}; неравенство: {not as tall as}.',
          '• {the} + қысқа сөз + est: {the cheapest}\n• {the most} + ұзын сөз: {the most expensive}\n• ерекше түрлері: {the best}, {the worst}\nТеңдік: {as tall as}; теңсіздік: {not as tall as}.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Модальные глаголы', 'Модаль етістіктер'],
        [
          '• {can} — могу, умею\n• {must}, {have to} — должен\n• {should} — стоит, совет\n• {may}, {might} — возможно\nПосле модального глагола идёт глагол в начальной форме, без {to} и без -s: {She can swim}.',
          '• {can} — істей аламын\n• {must}, {have to} — тиіспін\n• {should} — жөн, кеңес\n• {may}, {might} — мүмкін\nМодаль етістіктен кейін етістік бастапқы формада, {to}-сыз және -s жалғаусыз тұрады: {She can swim}.',
        ],
        'You should sleep more before the exam.', 'green',
      ),
    ],
    practice: [
      gap(['Поставь слово в сравнительную степень', 'Сөзді салыстырмалы шырайға қой'], 'This book is ___ (interesting) than that one.', ['more interesting'],
        ['Длинное слово → more interesting.', 'Ұзын сөз → more interesting.']),
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['can swim', 'cans swim', 'can to swim'], 0,
        ['После can — глагол без to и без -s.', 'Can сөзінен кейін — to-сыз және -s жалғаусыз етістік.'], 'He ___ very well.'),
      gap(['Поставь слово в сравнительную степень', 'Сөзді салыстырмалы шырайға қой'], 'Almaty is ___ (big) than Taraz.', ['bigger'],
        ['Короткое слово: big → bigger, согласная удваивается.', 'Қысқа сөз: big → bigger, дауыссыз қосарланады.']),
      ch(['Дай совет другу перед экзаменом', 'Емтихан алдында досыңа кеңес бер'], ['You should sleep more.', 'You can sleep more.', 'You might sleep more.'], 0,
        ['Совет → should.', 'Кеңес → should.']),
    ],
    takeaway: ['Короткое слово + er, длинное — more. После модального глагола — начальная форма.', 'Қысқа сөз + er, ұзын сөз — more. Модаль етістіктен кейін — бастапқы форма.'],
  },

  // ---------------------------------------------------------------- GRAMMAR
  {
    id: 'g0', module: 'grammar', cefr: 'B1', free: true, minutes: 12,
    title: ['Present Perfect или Past Simple', 'Present Perfect әлде Past Simple'],
    goal: ['Перестать путать два самых нужных времени для IELTS', 'IELTS-ке ең қажет екі шақты шатастыруды доғару'],
    cards: [
      card(
        ['Главное различие', 'Негізгі айырмашылық'],
        [
          'Past Simple: время в прошлом названо и закончилось — {yesterday}, {in 2019}, {last year}, {two days ago}.\nPresent Perfect ({have / has} + третья форма): важен результат сейчас или опыт, а время не названо — {ever}, {never}, {already}, {yet}, {just}, {recently}.',
          'Past Simple: өткен уақыт аталған және аяқталған — {yesterday}, {in 2019}, {last year}, {two days ago}.\nPresent Perfect ({have / has} + үшінші форма): қазіргі нәтиже немесе тәжірибе маңызды, ал уақыт аталмаған — {ever}, {never}, {already}, {yet}, {just}, {recently}.',
        ],
        'I visited Astana in 2022.     I have visited Astana three times.', 'yellow',
      ),
      card(
        ['Since и for', 'Since және for'],
        [
          '{since} — с какого момента: {since 2020}, {since Monday}.\n{for} — как долго: {for three years}, {for a long time}.\n{I have lived here for five years} — живу до сих пор.\n{I lived there for five years} — больше не живу.',
          '{since} — қай сәттен бері: {since 2020}, {since Monday}.\n{for} — қанша уақыт: {for three years}, {for a long time}.\n{I have lived here for five years} — әлі де тұрамын.\n{I lived there for five years} — енді тұрмаймын.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Где это нужно в IELTS', 'IELTS-те бұл қайда керек'],
        [
          '• Speaking Part 1, опыт: {I\'ve never been abroad}\n• Writing Task 2, тренды до настоящего момента: {In recent years, online learning has become popular}\n• Writing Task 1, законченные годы на графике: только Past Simple — {In 2010, sales rose}',
          '• Speaking Part 1, тәжірибе: {I\'ve never been abroad}\n• Writing Task 2, қазіргі сәтке дейінгі трендтер: {In recent years, online learning has become popular}\n• Writing Task 1, графиктегі аяқталған жылдар: тек Past Simple — {In 2010, sales rose}',
        ],
        undefined, 'green',
      ),
    ],
    practice: [
      gap(['Поставь глагол в нужное время', 'Етістікті қажет шаққа қой'], 'I ___ (never / be) to Paris.', ['have never been', "'ve never been"],
        ['Опыт без названного времени → Present Perfect.', 'Уақыты аталмаған тәжірибе → Present Perfect.']),
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['went', 'has gone', 'has been'], 0,
        ['Last week — законченное время → Past Simple.', 'Last week — аяқталған уақыт → Past Simple.'], 'She ___ to Astana last week.'),
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['since', 'for', 'from'], 0,
        ['2015 — момент начала → since.', '2015 — басталған сәт → since.'], 'I have known him ___ 2015.'),
      gap(['Они живут здесь до сих пор. Поставь глагол', 'Олар әлі де осында тұрады. Етістікті қой'], 'They ___ (live) here for ten years.', ['have lived', "'ve lived", 'have been living'],
        ['Действие продолжается → Present Perfect.', 'Іс жалғасып жатыр → Present Perfect.']),
    ],
    takeaway: ['Время названо и закончилось — Past Simple. Результат или опыт — Present Perfect.', 'Уақыт аталған және аяқталған — Past Simple. Нәтиже немесе тәжірибе — Present Perfect.'],
  },
  {
    id: 'g1', module: 'grammar', cefr: 'B2', minutes: 13,
    title: ['Сложные предложения для band 6.5–7', 'Band 6.5–7 үшін күрделі сөйлемдер'],
    goal: ['Строить сложные предложения трёх типов без ошибок', 'Үш түрлі күрделі сөйлемді қатесіз құру'],
    cards: [
      card(
        ['Зачем это нужно', 'Бұл не үшін керек'],
        [
          'Критерий Grammatical Range: на band 6 — «смесь простых и сложных форм», на band 7 — «разнообразие сложных структур».\nСложное предложение — это главная часть и придаточная. Одних простых предложений для band 7 мало, даже без ошибок.',
          'Grammatical Range критерийі: band 6 — «қарапайым және күрделі формалардың қоспасы», band 7 — «күрделі құрылымдардың алуан түрі».\nКүрделі сөйлем — басыңқы және бағыныңқы бөлік. Қатесіз болса да, band 7 үшін тек жай сөйлемдер жеткіліксіз.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Relative clauses', 'Relative clauses'],
        [
          '• {who} — о людях, {which} — о предметах, {that} — оба случая\n• {where} — место, {whose} — чей\nДополнительная информация выделяется запятыми и требует {which}, а не {that}.',
          '• {who} — адамдар туралы, {which} — заттар туралы, {that} — екеуіне де\n• {where} — орын, {whose} — кімдікі\nҚосымша ақпарат үтірмен бөлінеді және {that} емес, {which} қолданылады.',
        ],
        'Students who study abroad become more independent.     Almaty, which is the largest city, attracts many students.', 'pink',
      ),
      card(
        ['Условные предложения', 'Шартты сөйлемдер'],
        [
          '• Реальное будущее: {If} + Present, {will} — {If prices rise, people will buy less.}\n• Гипотеза: {If} + Past Simple, {would} — {If governments invested more, traffic would decrease.}\n• Сожаление о прошлом: {If} + {had} + третья форма, {would have}.\nВ эссе чаще всего нужен второй тип.',
          '• Нақты болашақ: {If} + Present, {will} — {If prices rise, people will buy less.}\n• Болжам: {If} + Past Simple, {would} — {If governments invested more, traffic would decrease.}\n• Өткенге өкініш: {If} + {had} + үшінші форма, {would have}.\nЭсседе көбіне екінші түрі керек.',
        ],
        undefined, 'green',
      ),
      card(
        ['Уступка и контраст', 'Қарсылықты және салыстыру'],
        [
          '• {Although} / {Even though} + предложение\n• {Despite} / {In spite of} + существительное или форма на -ing\n• {While} / {Whereas} — сопоставление двух фактов',
          '• {Although} / {Even though} + сөйлем\n• {Despite} / {In spite of} + зат есім немесе -ing формасы\n• {While} / {Whereas} — екі фактіні салыстыру',
        ],
        'Although technology saves time, it can reduce face-to-face contact.', 'blue',
      ),
    ],
    practice: [
      gap(['Вставь относительное местоимение', 'Қатыстық есімдікті қой'], 'People ___ exercise regularly tend to live longer.', ['who', 'that'],
        ['О людях — who или that.', 'Адамдар туралы — who немесе that.']),
      gap(['Поставь глагол в нужную форму', 'Етістікті қажет формаға қой'], 'If I ___ (have) more time, I would learn a third language.', ['had'],
        ['Второй тип: If + Past Simple, would.', 'Екінші түр: If + Past Simple, would.']),
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['Although', 'Despite', 'However', 'Because'], 1,
        ['После despite стоит существительное: despite the rain.', 'Despite сөзінен кейін зат есім тұрады: despite the rain.'], '___ the rain, the match continued.'),
      ch(['Какое предложение сложное?', 'Қай сөйлем күрделі?'],
        ['Cities are crowded and noisy.', 'Although cities are crowded, many people prefer them.', 'Many people prefer cities.'], 1,
        ['В нём есть главная и придаточная части.', 'Онда басыңқы және бағыныңқы бөлік бар.']),
    ],
    takeaway: ['В каждом абзаце эссе — хотя бы одно придаточное: who/which, if или although.', 'Эссенің әр абзацында — кемінде бір бағыныңқы: who/which, if немесе although.'],
  },
  {
    id: 'g2', module: 'grammar', cefr: 'B2', minutes: 12,
    title: ['Ошибки, которые держат на band 6', 'Band 6-да ұстап тұратын қателер'],
    goal: ['Убрать четыре самые частые ошибки из письма и речи', 'Жазу мен сөйлеуден ең жиі төрт қатені жою'],
    cards: [
      card(
        ['Артикли', 'Артикльдер'],
        [
          '• исчисляемое существительное в единственном числе не стоит без артикля: {a problem}, {the problem}\n• множественное число и неисчисляемые в общем смысле — без артикля: {Children need attention}, {Pollution is rising}\n• единственное в своём роде: {the government}, {the environment}, {the internet}',
          '• жекеше түрдегі саналатын зат есім артикльсіз тұрмайды: {a problem}, {the problem}\n• көпше түр мен саналмайтын зат есімдер жалпы мағынада — артикльсіз: {Children need attention}, {Pollution is rising}\n• жалғыз нәрселер: {the government}, {the environment}, {the internet}',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Согласование подлежащего и сказуемого', 'Бастауыш пен баяндауыштың қиысуы'],
        [
          '• {The number of cars is rising} — число, единственное\n• {A number of people are…} — несколько человек, множественное\n• {Everyone has}, {Each student has}\n• {One of the reasons is…}\nНайди главное слово подлежащего и согласуй глагол с ним.',
          '• {The number of cars is rising} — сан, жекеше\n• {A number of people are…} — бірнеше адам, көпше\n• {Everyone has}, {Each student has}\n• {One of the reasons is…}\nБастауыштың негізгі сөзін тауып, етістікті сонымен қиыстыр.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Неисчисляемые существительные', 'Саналмайтын зат есімдер'],
        [
          'Без -s и без {a / an}: {information}, {advice}, {research}, {knowledge}, {equipment}, {furniture}, {evidence}, {homework}, {traffic}.\nКоличество: {much research}, {a piece of advice}, {some information}.',
          '-s жалғаусыз және {a / an} артикльсіз: {information}, {advice}, {research}, {knowledge}, {equipment}, {furniture}, {evidence}, {homework}, {traffic}.\nМөлшері: {much research}, {a piece of advice}, {some information}.',
        ],
        undefined, 'green',
      ),
      card(
        ['Формы глагола', 'Етістік формалары'],
        [
          '• после предлога — форма на -ing: {interested in learning}, {instead of driving}\n• {since}, {in recent years} → Present Perfect: {has increased since 2010}\n• {avoid}, {enjoy}, {consider} + -ing; {decide}, {want}, {need} + to',
          '• көмекші сөзден (предлогтан) кейін — -ing формасы: {interested in learning}, {instead of driving}\n• {since}, {in recent years} → Present Perfect: {has increased since 2010}\n• {avoid}, {enjoy}, {consider} + -ing; {decide}, {want}, {need} + to',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['is', 'are'], 0,
        ['The number of… → единственное число.', 'The number of… → жекеше түр.'], 'The number of students ___ increasing.'),
      ch(['Какое предложение правильное?', 'Қай сөйлем дұрыс?'], ['I need an advice.', 'I need some advice.', 'I need advices.'], 1,
        ['Advice — неисчисляемое.', 'Advice — саналмайтын зат есім.']),
      gap(['Поставь глагол в нужное время', 'Етістікті қажет шаққа қой'], 'Pollution ___ (increase) dramatically since 2000.', ['has increased'],
        ['Since → Present Perfect.', 'Since → Present Perfect.']),
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['The', 'A', '—'], 0,
        ['Интернет один → the internet.', 'Интернет жалғыз → the internet.'], '___ internet has changed the way we learn.'),
    ],
    takeaway: ['Перед сдачей проверь четыре вещи: артикли, согласование, -s у неисчисляемых, формы глагола.', 'Тапсырар алдында төрт нәрсені тексер: артикльдер, қиысу, саналмайтындардағы -s, етістік формалары.'],
  },
  {
    id: 'g3', module: 'grammar', cefr: 'C1', minutes: 14,
    title: ['Продвинутые структуры: cleft, инверсия, причастные обороты', 'Жоғары деңгейлі құрылымдар: cleft, инверсия, есімше оралымдар'],
    goal: ['Добавить в письмо структуры уровня band 7.5–8', 'Жазуға band 7.5–8 деңгейіндегі құрылымдарды қосу'],
    cards: [
      card(
        ['Cleft sentences: выделить главное', 'Cleft sentences: негізгіні ерекшелеу'],
        [
          '• {It is… that…}: {It is education that changes lives.}\n• {What… is…}: {What governments need to do is invest in schools.}\nСтруктура ставит логическое ударение на нужную часть предложения.',
          '• {It is… that…}: {It is education that changes lives.}\n• {What… is…}: {What governments need to do is invest in schools.}\nҚұрылым сөйлемнің қажет бөлігіне логикалық екпін түсіреді.',
        ],
        undefined, 'yellow',
      ),
      card(
        ['Инверсия после отрицательных слов', 'Болымсыз сөздерден кейінгі инверсия'],
        [
          'После {Not only}, {Rarely}, {Never}, {Only by…} порядок слов как в вопросе: вспомогательный глагол перед подлежащим.',
          '{Not only}, {Rarely}, {Never}, {Only by…} сөздерінен кейін сөз тәртібі сұрақтағыдай: көмекші етістік бастауыштың алдында тұрады.',
        ],
        'Not only does this save money, but it also protects the environment.     Only by investing in education can a country develop.', 'pink',
      ),
      card(
        ['Причастные обороты', 'Есімше оралымдар'],
        [
          'Сокращают придаточное:\n• {Having finished school, many students take a gap year.}\n• {Faced with rising prices, families cut their spending.}\nПодлежащее в обеих частях должно быть одним и тем же, иначе это ошибка.',
          'Бағыныңқы сөйлемді қысқартады:\n• {Having finished school, many students take a gap year.}\n• {Faced with rising prices, families cut their spending.}\nЕкі бөліктегі бастауыш бірдей болуы керек, әйтпесе бұл — қате.',
        ],
        undefined, 'green',
      ),
      card(
        ['Мера', 'Мөлшер'],
        [
          'Одной-двух таких структур на эссе достаточно. Band 7 требует, чтобы большинство предложений было без ошибок.\nИспользуй только то, что получается безошибочно. Ошибка в сложной структуре стоит дороже, чем чистое простое предложение.',
          'Бір эссеге осындай бір-екі құрылым жеткілікті. Band 7 сөйлемдердің көбі қатесіз болуын талап етеді.\nТек қатесіз шығатынын қолдан. Күрделі құрылымдағы қате таза жай сөйлемнен қымбатқа түседі.',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Выбери верный вариант', 'Дұрыс нұсқаны таңда'], ['is the plan', 'the plan is', 'does the plan'], 0,
        ['После Not only — инверсия: is the plan.', 'Not only сөзінен кейін — инверсия: is the plan.'], 'Not only ___ expensive, but it is also risky.'),
      gap(['Вставь вспомогательный глагол', 'Көмекші етістікті қой'], 'Rarely ___ I seen such rapid progress.', ['have'],
        ['Rarely + have + подлежащее + третья форма.', 'Rarely + have + бастауыш + үшінші форма.']),
      ch(['Какое предложение правильное?', 'Қай сөйлем дұрыс?'],
        ['Having completed the survey, the researchers analysed the data.', 'Having completed the survey, the data was analysed.'], 0,
        ['Опрос завершили исследователи: подлежащее должно совпадать.', 'Сауалнаманы зерттеушілер аяқтады: бастауыш сәйкес келуі керек.']),
      ord(['Собери предложение с инверсией', 'Инверсиясы бар сөйлемді құрастыр'],
        ['Only by investing in education', 'can', 'a country', 'develop'],
        ['Only by… + вспомогательный глагол + подлежащее + глагол.', 'Only by… + көмекші етістік + бастауыш + етістік.']),
    ],
    takeaway: ['Одна-две сильные структуры на эссе — и только те, в которых ты уверен.', 'Бір эссеге бір-екі мықты құрылым — тек өзің сенімді болғандары.'],
  },
  {
    id: 'g4', module: 'grammar', cefr: 'C2', minutes: 14,
    title: ['Точность и стиль: номинализация, hedging, регистр', 'Дәлдік пен стиль: номинализация, hedging, регистр'],
    goal: ['Писать академично и точно, как на band 8–9', 'Band 8–9 деңгейіндегідей академиялық әрі дәл жазу'],
    cards: [
      card(
        ['Номинализация', 'Номинализация'],
        [
          'Академический стиль выражает действия существительными: {grow → growth}, {decide → decision}, {fail → failure}, {consume → consumption}.\nТак в одном предложении помещается причина и следствие.',
          'Академиялық стиль іс-әрекетті зат есіммен береді: {grow → growth}, {decide → decision}, {fail → failure}, {consume → consumption}.\nОсылайша бір сөйлемге себеп пен салдар сыяды.',
        ],
        'People consume more, so waste grows.   →   Rising consumption has led to an increase in waste.', 'yellow',
      ),
      card(
        ['Hedging: точная степень уверенности', 'Hedging: сенімділіктің дәл дәрежесі'],
        [
          'От уверенного к осторожному: {will} → {is likely to} → {may / might} → {could conceivably}.\nДругие средства: {This suggests that…}, {There is some evidence that…}, {tend to}.\nКатегоричное утверждение без доказательств ослабляет аргумент.',
          'Сенімдіден сақ пікірге қарай: {will} → {is likely to} → {may / might} → {could conceivably}.\nБасқа тәсілдер: {This suggests that…}, {There is some evidence that…}, {tend to}.\nДәлелсіз кесімді тұжырым аргументті әлсіретеді.',
        ],
        undefined, 'pink',
      ),
      card(
        ['Регистр', 'Регистр'],
        [
          'В эссе: {get → obtain}, {a lot of → numerous}, {big → substantial}, {kids → children}, {things → factors}.\nВ Speaking наоборот: книжные слова звучат неестественно, а фразовые глаголы и разговорные обороты уместны.',
          'Эсседе: {get → obtain}, {a lot of → numerous}, {big → substantial}, {kids → children}, {things → factors}.\nSpeaking-те керісінше: кітаби сөздер жасанды естіледі, ал фразалық етістіктер мен ауызекі тіркестер орынды.',
        ],
        undefined, 'green',
      ),
      card(
        ['Без лишних слов', 'Артық сөзсіз'],
        [
          '{due to the fact that} → {because}; {in order to} → {to}; {at this moment in time} → {now}.\nДлинная фраза не делает текст умнее. На band 9 лексика используется точно и естественно.',
          '{due to the fact that} → {because}; {in order to} → {to}; {at this moment in time} → {now}.\nҰзын тіркес мәтінді ақылдырақ етпейді. Band 9 деңгейінде лексика дәл әрі табиғи қолданылады.',
        ],
        undefined, 'blue',
      ),
    ],
    practice: [
      ch(['Какой вариант написан с номинализацией?', 'Қай нұсқа номинализациямен жазылған?'],
        ['Because prices rose, people protested.', 'The rise in prices led to protests.', 'Prices rose and people protested.'], 1,
        ['Глаголы rose и protested стали существительными rise и protests.', 'Rose және protested етістіктері rise және protests зат есімдеріне айналды.']),
      ch(['Какое утверждение сформулировано осторожно и точно?', 'Қай тұжырым сақ әрі дәл айтылған?'],
        ['Social media causes anxiety in all teenagers.', 'Social media may contribute to anxiety among teenagers.', 'Everyone knows social media is harmful.'], 1,
        ['May contribute to — утверждение, которое можно защитить.', 'May contribute to — қорғауға болатын тұжырым.']),
      gap(['Образуй существительное от слова в скобках', 'Жақшадағы сөзден зат есім жаса'], 'The ___ (fail) of the policy surprised many experts.', ['failure'],
        ['Fail → failure.', 'Fail → failure.']),
      ch(['Выбери формальный вариант для эссе', 'Эссеге ресми нұсқаны таңда'], ['lots of problems', 'numerous problems', 'loads of problems'], 1,
        ['Numerous — нейтральное академическое слово.', 'Numerous — бейтарап академиялық сөз.'], 'a lot of problems'),
    ],
    takeaway: ['Существительные вместо глаголов, точная степень уверенности, ни одного лишнего слова.', 'Етістік орнына зат есім, сенімділіктің дәл дәрежесі, бірде-бір артық сөз жоқ.'],
  },
];
