// Textbook A2: everyday English — past experiences, plans, comparisons, advice and rules.
// Written for this course.
import { ch, gap, ord } from '../build';
import type { TextbookLevel, TextbookUnit } from './types';
import { A2_UNITS_B } from './a2b';
import { A2_UNITS_C } from './a2c';
import { A2_FINAL_TEST } from './a2test';

const A2_UNITS_A: TextbookUnit[] = [
  {
    id: 'a2-1', title: 'A Trip to Turkestan', topic: ['Путешествие · Past Simple (повторение)', 'Саяхат · Past Simple (қайталау)'],
    text: [
      'Last spring my class went on a trip to Turkestan. We left Shymkent early in the morning and arrived after two hours by bus.',
      'First we saw the Mausoleum of Khoja Ahmed Yasawi. Our guide told us that it was built more than six hundred years ago. I took a lot of photos and bought a small souvenir for my mother.',
      'We didn\'t have much time, so we didn\'t visit the museum. Did I enjoy the trip? Yes, I did — it was the best day of the year!',
    ],
    words: [
      ['trip', 'поездка', 'сапар'], ['guide', 'гид', 'гид, жол бастаушы'], ['mausoleum', 'мавзолей', 'кесене'], ['built', 'построен', 'салынған'],
      ['ago', 'назад', 'бұрын'], ['souvenir', 'сувенир', 'кәдесый'], ['enjoy', 'получать удовольствие', 'ләззат алу'], ['early', 'рано', 'ерте'],
      ['first', 'сначала', 'алдымен'], ['the best', 'лучший', 'ең жақсы'],
    ],
    grammar: {
      title: ['Past Simple: повторяем и усиливаем', 'Past Simple: қайталау және бекіту'],
      body: [
        'Past Simple — законченные действия в прошлом, часто с {yesterday, last…, … ago, in 2020}.\n• правильные: {visit → visited}, {arrive → arrived}, {stop → stopped}, {study → studied}\n• неправильные: {leave → left}, {see → saw}, {take → took}, {buy → bought}, {tell → told}\nОтрицание и вопрос — через {did} + глагол в начальной форме: {We didn\'t visit. Did you enjoy it?}\nКраткий ответ: {Yes, I did. / No, I didn\'t.}\nВопрос со словом: {Where did you go? When did you arrive?}',
        'Past Simple — өткенде аяқталған әрекет, көбіне {yesterday, last…, … ago, in 2020}-мен.\n• дұрыс: {visit → visited}, {arrive → arrived}, {stop → stopped}, {study → studied}\n• бұрыс: {leave → left}, {see → saw}, {take → took}, {buy → bought}, {tell → told}\nБолымсыз және сұрақ — {did} + бастапқы түрдегі етістік: {We didn\'t visit. Did you enjoy it?}\nҚысқа жауап: {Yes, I did. / No, I didn\'t.}\nСұрау сөзімен: {Where did you go? When did you arrive?}',
      ],
      table: [['verb-ed / irregular', 'We left early.'], ['didn\'t + verb', 'We didn\'t visit the museum.'], ['Did + you + verb?', 'Did you enjoy it?'], ['Wh- + did + you + verb?', 'Where did you go?']],
      mistakes: [['We didn\'t visited.', 'We didn\'t visit.'], ['Where you went?', 'Where did you go?'], ['I buyed a souvenir.', 'I bought a souvenir.']],
    },
    exercises: [
      gap(['Поставь в Past Simple', 'Past Simple-ға қой'], 'We ___ (leave) Shymkent early.', ['left'], ['Leave → left.', 'Leave → left.']),
      ch(['Выбери вопрос', 'Сұрақты таңда'], ['When did you arrive?', 'When you arrived?', 'When did you arrived?'], 0, ['Wh + did + you + глагол без -ed.', 'Wh + did + you + -ed-сіз етістік.']),
      gap(['Напиши форму', 'Түрін жаз'], 'stop → ___', ['stopped'], ['Короткий глагол: удваиваем p.', 'Қысқа етістік: p екі еселенеді.']),
      ch(['Почему они не пошли в музей?', 'Олар неге мұражайға бармады?'], ['It was closed', 'They didn\'t have much time', 'It was expensive'], 1, ['«We didn\'t have much time».', '«We didn\'t have much time».']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['I', 'bought', 'a', 'souvenir', 'for', 'my', 'mother.'], ['Buy → bought.', 'Buy → bought.']),
    ],
    canDo: ['Я могу подробно рассказать о поездке в прошлом и задать вопросы о ней.', 'Өткендегі сапар туралы толық айтып, ол туралы сұрақ қоя аламын.'],
  },
  {
    id: 'a2-2', title: 'While I Was Walking Home', topic: ['История · Past Continuous', 'Оқиға · Past Continuous'],
    text: [
      'Yesterday evening I was walking home from school. It was raining and the streets were dark.',
      'While I was crossing the park, I heard a strange noise. A small dog was sitting under a bench. It was shaking with cold.',
      'I picked it up and took it home. When my mum saw the dog, she smiled. Now Bars lives with us!',
    ],
    words: [
      ['walk home', 'идти домой пешком', 'үйге жаяу қайту'], ['dark', 'тёмный', 'қараңғы'], ['while', 'пока, в то время как', '…-ған кезде'], ['strange', 'странный', 'біртүрлі'],
      ['noise', 'шум', 'шу, дыбыс'], ['bench', 'скамейка', 'орындық'], ['shake', 'дрожать', 'қалтырау'], ['pick up', 'поднять', 'көтеріп алу'],
      ['smile', 'улыбаться', 'жымию'], ['hear (heard)', 'слышать', 'есту'],
    ],
    grammar: {
      title: ['Past Continuous и Past Simple в одной истории', 'Бір оқиғадағы Past Continuous пен Past Simple'],
      body: [
        'Past Continuous = {was / were + -ing}: действие было в процессе в прошлом: {I was walking home.}\nОн создаёт «фон» истории, а Past Simple — короткое событие, которое его прерывает:\n• {While I was crossing the park, I heard a noise.}\n• {I was walking home when it started to rain.}\n{while} + длительное действие, {when} + короткое событие.\nОтрицание: {wasn\'t / weren\'t + -ing}. Вопрос: {What were you doing at 8 p.m.?}',
        'Past Continuous = {was / were + -ing}: өткенде жүріп жатқан әрекет: {I was walking home.}\nОл оқиғаның «фонын» береді, ал Past Simple — оны бөлетін қысқа оқиға:\n• {While I was crossing the park, I heard a noise.}\n• {I was walking home when it started to rain.}\n{while} + ұзақ әрекет, {when} + қысқа оқиға.\nБолымсыз: {wasn\'t / weren\'t + -ing}. Сұрақ: {What were you doing at 8 p.m.?}',
      ],
      table: [['was / were + -ing', 'It was raining.'], ['while + Past Continuous', 'While I was crossing the park…'], ['when + Past Simple', '…when I heard a noise.'], ['What were you doing?', 'What were you doing at 8?']],
      mistakes: [['I was walk home.', 'I was walking home.'], ['While I crossed, I was hearing a noise.', 'While I was crossing, I heard a noise.'], ['They was sleeping.', 'They were sleeping.']],
    },
    exercises: [
      gap(['Поставь в Past Continuous', 'Past Continuous-қа қой'], 'It ___ (rain) when I left school.', ['was raining'], ['It → was + raining.', 'It → was + raining.']),
      ch(['Выбери времена', 'Шақтарды таңда'], ['While I walked, I was seeing a dog.', 'While I was walking, I saw a dog.'], 1, ['Фон — Continuous, короткое событие — Simple.', 'Фон — Continuous, қысқа оқиға — Simple.']),
      ch(['When или while?', 'When әлде while?'], ['when', 'while'], 1, ['While + длительное действие.', 'While + ұзақ әрекет.'], '___ I was crossing the park, I heard a noise.'),
      gap(['Was или were?', 'Was әлде were?'], 'The streets ___ dark.', ['were'], ['Streets — множественное → were.', 'Streets — көпше → were.']),
      ord(['Составь вопрос', 'Сұрақ құрастыр'], ['What', 'were', 'you', 'doing', 'at', 'eight?'], ['What + were + you + -ing.', 'What + were + you + -ing.']),
    ],
    canDo: ['Я могу рассказать историю: что происходило и что случилось вдруг.', 'Оқиғаны айта аламын: не болып жатты және кенет не болды.'],
  },
  {
    id: 'a2-3', title: 'Have You Ever Been Abroad?', topic: ['Опыт · Present Perfect: ever / never', 'Тәжірибе · Present Perfect: ever / never'],
    text: [
      'Have you ever been abroad? I have been to Turkey and Georgia, but I have never flown to Europe.',
      'My cousin Aigerim has travelled a lot. She has visited twelve countries and she has tried food from all of them. Last year she went to Japan and ate sushi every day.',
      'I have never eaten sushi. Maybe one day I will try it!',
    ],
    words: [
      ['abroad', 'за границей', 'шетелде'], ['ever', 'когда-нибудь', 'бұрын-соңды, ешқашан (сұрақта)'], ['never', 'никогда', 'ешқашан'], ['fly (flown)', 'летать', 'ұшу'],
      ['travel', 'путешествовать', 'саяхаттау'], ['visit', 'посещать', 'бару'], ['try', 'пробовать', 'дәмін тату, байқап көру'], ['country', 'страна', 'ел'],
      ['maybe', 'может быть', 'мүмкін'], ['one day', 'однажды', 'бір күні'],
    ],
    grammar: {
      title: ['Present Perfect: жизненный опыт', 'Present Perfect: өмірлік тәжірибе'],
      body: [
        'Present Perfect = {have / has + 3-я форма (V3)}: {I have visited}, {she has tried}.\nОн говорит об опыте за всю жизнь, без точного времени: {Have you ever been abroad?}\n• {ever} — в вопросах: «когда-нибудь»\n• {never} — «никогда»: {I have never eaten sushi.}\n{been to} = побывал и вернулся; {gone to} = уехал и ещё там.\nЕсли называем КОГДА — только Past Simple: {Last year she went to Japan.}',
        'Present Perfect = {have / has + 3-форма (V3)}: {I have visited}, {she has tried}.\nОл нақты уақытсыз, бүкіл өмірдегі тәжірибені айтады: {Have you ever been abroad?}\n• {ever} — сұрақта: «бұрын-соңды»\n• {never} — «ешқашан»: {I have never eaten sushi.}\n{been to} = барып қайтқан; {gone to} = кетіп, әлі сонда.\nҚАШАН екенін айтсақ — тек Past Simple: {Last year she went to Japan.}',
      ],
      table: [['have / has + V3', 'She has visited 12 countries.'], ['Have you ever + V3?', 'Have you ever flown?'], ['have never + V3', 'I have never eaten sushi.'], ['time word → Past Simple', 'Last year she went to Japan.']],
      mistakes: [['I have been to Turkey last year.', 'I went to Turkey last year.'], ['Did you ever eat sushi?', 'Have you ever eaten sushi?'], ['She have visited…', 'She has visited…']],
    },
    exercises: [
      ch(['Present Perfect или Past Simple?', 'Present Perfect әлде Past Simple?'], ['has gone', 'went'], 1, ['Last year — точное время → Past Simple.', 'Last year — нақты уақыт → Past Simple.'], 'Last year she ___ to Japan.'),
      gap(['Напиши V3', 'V3 жаз'], 'Have you ever ___ (eat) plov?', ['eaten'], ['Eat — ate — eaten.', 'Eat — ate — eaten.']),
      ch(['Been или gone?', 'Been әлде gone?'], ['been', 'gone'], 1, ['Его нет дома, он ещё там → gone.', 'Ол үйде жоқ, әлі сонда → gone.'], "Dad isn't here. He has ___ to Almaty."),
      ch(['Сколько стран посетила Айгерим?', 'Айгерім неше елде болды?'], ['Two', 'Twelve', 'Twenty'], 1, ['«She has visited twelve countries».', '«She has visited twelve countries».']),
      ord(['Составь вопрос', 'Сұрақ құрастыр'], ['Have', 'you', 'ever', 'been', 'abroad?'], ['Have + you + ever + V3.', 'Have + you + ever + V3.']),
    ],
    canDo: ['Я могу рассказать о своём опыте и спросить «Have you ever…?».', 'Өз тәжірибем туралы айтып, «Have you ever…?» деп сұрай аламын.'],
  },
  {
    id: 'a2-4', title: 'Have You Done It Yet?', topic: ['Новости · just / already / yet', 'Жаңалықтар · just / already / yet'],
    text: [
      'Mum: Have you cleaned your room yet? Daniyar: Yes, I\'ve already cleaned it! And I\'ve just finished my homework.',
      'Mum: Great! Have you fed the cat? Daniyar: Not yet. I\'m going to do it now.',
      'Mum: And where is your phone? Daniyar: Oh no, I\'ve lost it again! Wait… I\'ve found it — it was under the sofa.',
    ],
    words: [
      ['yet', 'уже (в вопросе); ещё (в отрицании)', 'әлі, қазірге дейін'], ['already', 'уже', 'әлдеқашан'], ['just', 'только что', 'жаңа ғана'], ['feed (fed)', 'кормить', 'тамақтандыру'],
      ['lose (lost)', 'терять', 'жоғалту'], ['find (found)', 'находить', 'табу'], ['again', 'снова', 'тағы да'], ['finish', 'заканчивать', 'аяқтау'],
      ['not yet', 'ещё нет', 'әлі жоқ'], ['wait', 'подожди', 'күте тұр'],
    ],
    grammar: {
      title: ['Present Perfect: результат сейчас (just / already / yet)', 'Present Perfect: қазіргі нәтиже (just / already / yet)'],
      body: [
        'Present Perfect также сообщает новость, у которой есть результат сейчас: {I\'ve lost my phone} (= сейчас его нет).\n• {just} — только что: {I\'ve just finished.} (между have и V3)\n• {already} — уже, раньше чем ждали: {I\'ve already cleaned it.}\n• {yet} — в вопросе «уже?» и в отрицании «ещё не», стоит в конце: {Have you fed the cat yet? I haven\'t done it yet.}\nПолезные V3: {done, seen, eaten, written, found, lost, bought, made}.',
        'Present Perfect сонымен қатар қазір нәтижесі бар жаңалықты хабарлайды: {I\'ve lost my phone} (= қазір ол жоқ).\n• {just} — жаңа ғана: {I\'ve just finished.} (have пен V3 арасында)\n• {already} — әлдеқашан, күткеннен ерте: {I\'ve already cleaned it.}\n• {yet} — сұрақта «әлі?», болымсызда «әлі … жоқ», соңында тұрады: {Have you fed the cat yet? I haven\'t done it yet.}\nПайдалы V3: {done, seen, eaten, written, found, lost, bought, made}.',
      ],
      table: [['have just + V3', 'I\'ve just finished.'], ['have already + V3', 'I\'ve already cleaned it.'], ['Have you … yet?', 'Have you fed the cat yet?'], ['haven\'t … yet', 'I haven\'t done it yet.']],
      mistakes: [['I have yet finished.', 'I haven\'t finished yet.'], ['I just have finished.', 'I have just finished.'], ['Did you finish already?', 'Have you finished yet?']],
    },
    exercises: [
      ch(['Выбери слово', 'Сөзді таңда'], ['just', 'yet', 'ever'], 1, ['Вопрос «уже?» в конце → yet.', 'Соңындағы «әлі?» сұрағы → yet.'], 'Have you cleaned your room ___?'),
      ch(['Где верный порядок?', 'Қай рет дұрыс?'], ["I've finished just my homework.", "I've just finished my homework."], 1, ['Just — между have и V3.', 'Just — have пен V3 арасында.']),
      gap(['Напиши V3', 'V3 жаз'], "I've ___ (lose) my phone again!", ['lost'], ['Lose — lost — lost.', 'Lose — lost — lost.']),
      ch(['Покормил ли Данияр кота?', 'Данияр мысықты тамақтандырды ма?'], ['Yes', 'Not yet'], 1, ['«Not yet».', '«Not yet».']),
      ord(['Составь отрицание', 'Болымсыз құрастыр'], ['I', "haven't", 'done', 'it', 'yet.'], ['Yet — в конце.', 'Yet — соңында.']),
    ],
    canDo: ['Я могу сообщить новости и спросить, сделано ли что-то уже.', 'Жаңалық айтып, бір нәрсенің істелген-істелмегенін сұрай аламын.'],
  },
  {
    id: 'a2-5', title: 'How Long Have You Lived Here?', topic: ['Длительность · for / since', 'Ұзақтық · for / since'],
    text: [
      'Asel moved to Astana in 2020, so she has lived here for five years. She has studied at the same school since she was eleven.',
      'Her best friend is Kamila. They have known each other since the first day of school.',
      'How long have you had your phone? Asel has had hers for only two months, because she lost her old one in the summer.',
    ],
    words: [
      ['move to', 'переехать в', 'көшіп келу'], ['for', 'в течение (срок)', 'бойы (мерзім)'], ['since', 'с (момента)', 'бері (уақыттан)'], ['how long', 'как долго', 'қанша уақыт'],
      ['know each other', 'знать друг друга', 'бір-бірін білу'], ['the same', 'тот же самый', 'сол бір'], ['month', 'месяц', 'ай'], ['only', 'только', 'тек'],
      ['old one', 'старый (тот, что был)', 'ескісі'], ['hers', 'её (без существительного)', 'оныкі'],
    ],
    grammar: {
      title: ['Present Perfect + for / since: «уже столько времени»', 'Present Perfect + for / since: «осынша уақыттан бері»'],
      body: [
        'Если действие началось в прошлом и продолжается сейчас, по-английски нужен Present Perfect, а не Present Simple:\n{I have lived here for five years.} (а не {I live here for five years})\n• {for} + срок: {for two months, for a long time}\n• {since} + момент начала: {since 2020, since Monday, since I was eleven}\nВопрос: {How long have you lived here?}\nС глаголами состояния: {know, have, be, live, like}.',
        'Әрекет өткенде басталып, қазір де жалғасып жатса, ағылшын тілінде Present Simple емес, Present Perfect керек:\n{I have lived here for five years.} ({I live here for five years} емес)\n• {for} + мерзім: {for two months, for a long time}\n• {since} + басталған сәт: {since 2020, since Monday, since I was eleven}\nСұрақ: {How long have you lived here?}\nКүй етістіктерімен: {know, have, be, live, like}.',
      ],
      table: [['have / has + V3 + for + period', 'for five years'], ['have / has + V3 + since + start', 'since 2020'], ['How long have you + V3?', 'How long have you known her?'], ['have known / had / been', 'They have known each other…']],
      mistakes: [['I live here for five years.', 'I have lived here for five years.'], ['since two months', 'for two months'], ['for 2020', 'since 2020']],
    },
    exercises: [
      ch(['For или since?', 'For әлде since?'], ['for', 'since'], 1, ['2020 — момент начала → since.', '2020 — басталған сәт → since.'], 'She has lived here ___ 2020.'),
      ch(['For или since?', 'For әлде since?'], ['for', 'since'], 0, ['Two months — срок → for.', 'Two months — мерзім → for.'], 'She has had her phone ___ two months.'),
      ch(['Выбери верное', 'Дұрысын таңда'], ['I know her since school.', 'I have known her since school.'], 1, ['Длится до сих пор → Present Perfect.', 'Әлі жалғасады → Present Perfect.']),
      ord(['Составь вопрос', 'Сұрақ құрастыр'], ['How', 'long', 'have', 'you', 'lived', 'here?'], ['How long + have + you + V3.', 'How long + have + you + V3.']),
      gap(['Сколько лет Асель живёт в Астане? (цифрой)', 'Әсел Астанада неше жыл тұрады? (цифрмен)'], 'She has lived in Astana for ___ years.', ['5', 'five'], ['«for five years».', '«for five years».']),
    ],
    canDo: ['Я могу сказать, как давно что-то длится, с for и since.', 'Бір нәрсенің қанша уақыттан бері жалғасып келе жатқанын for және since арқылы айта аламын.'],
  },
  {
    id: 'a2-6', title: 'Bigger, Better, the Best', topic: ['Сравнение · comparatives, superlatives', 'Салыстыру · comparatives, superlatives'],
    text: [
      'Astana is newer than Almaty, but Almaty is bigger. Almaty is also warmer in winter, and the mountains are closer.',
      'For me, Shymkent is the friendliest city in Kazakhstan, and the food there is the best! Prices are also cheaper than in Astana.',
      'Which city is the most beautiful? It is a difficult question. Every city is more interesting than you think.',
    ],
    words: [
      ['newer', 'новее', 'жаңарақ'], ['bigger', 'больше', 'үлкенірек'], ['warm', 'тёплый', 'жылы'], ['close', 'близкий', 'жақын'],
      ['friendly', 'дружелюбный', 'ақжарқын'], ['price', 'цена', 'баға'], ['cheap', 'дешёвый', 'арзан'], ['which', 'который, какой (из)', 'қайсы'],
      ['beautiful', 'красивый', 'әдемі'], ['than', 'чем', '…-ға қарағанда'],
    ],
    grammar: {
      title: ['Сравнительная и превосходная степень', 'Салыстырмалы және күшейтпелі шырай'],
      body: [
        'Короткие прилагательные: {+er / the +est}: {new → newer → the newest}.\n• {big → bigger} (удвоение), {friendly → friendlier} ({y → i}), {nice → nicer}\nДлинные: {more / the most}: {beautiful → more beautiful → the most beautiful}.\nНеправильные: {good → better → the best}, {bad → worse → the worst}, {far → further → the furthest}.\nСравнение двух — {than}: {Astana is newer than Almaty.} Лучший из всех — {the …est / the most}.',
        'Қысқа сын есімдер: {+er / the +est}: {new → newer → the newest}.\n• {big → bigger} (екі еселеу), {friendly → friendlier} ({y → i}), {nice → nicer}\nҰзын сын есімдер: {more / the most}: {beautiful → more beautiful → the most beautiful}.\nБұрыс түрлер: {good → better → the best}, {bad → worse → the worst}, {far → further → the furthest}.\nЕкеуін салыстыру — {than}: {Astana is newer than Almaty.} Ең жақсысы — {the …est / the most}.',
      ],
      table: [['short + er + than', 'bigger than'], ['the + short + est', 'the friendliest'], ['more + long + than', 'more interesting than'], ['good / better / the best', 'the food is the best']],
      mistakes: [['more big', 'bigger'], ['the most good', 'the best'], ['bigger that Almaty', 'bigger than Almaty']],
    },
    exercises: [
      gap(['Сравнительная степень', 'Салыстырмалы шырай'], 'Almaty is ___ (big) than Astana.', ['bigger'], ['Big → bigger (удвоение g).', 'Big → bigger (g екі еселенеді).']),
      ch(['Выбери форму', 'Түрін таңда'], ['the most good', 'the best', 'the goodest'], 1, ['Good → better → the best.', 'Good → better → the best.']),
      ch(['Выбери форму', 'Түрін таңда'], ['beautifuller', 'more beautiful', 'most beautiful'], 1, ['Длинное слово → more.', 'Ұзын сөз → more.'], 'Burabay is ___ than my village.'),
      gap(['Вставь слово', 'Сөзді қой'], 'Prices are cheaper ___ in Astana.', ['than'], ['Сравнение → than.', 'Салыстыру → than.']),
      ch(['Какой город автор считает самым дружелюбным?', 'Автор қай қаланы ең ақжарқын деп санайды?'], ['Astana', 'Almaty', 'Shymkent'], 2, ['«Shymkent is the friendliest city».', '«Shymkent is the friendliest city».']),
    ],
    canDo: ['Я могу сравнивать места, вещи и людей и называть лучшее.', 'Орындарды, заттарды және адамдарды салыстырып, ең жақсысын атай аламын.'],
  },
];

export const BOOK_A2: TextbookLevel = {
  cefr: 'A2', tone: 'blue', band: '3.5–4',
  title: ['Книга A2 · Повседневный английский', 'A2 кітабы · Күнделікті ағылшын'],
  goal: ['Рассказывать о прошлом опыте и планах, сравнивать, советовать, договариваться и писать короткие письма.', 'Өткен тәжірибе мен жоспарлар туралы айту, салыстыру, кеңес беру, келісу және қысқа хат жазу.'],
  units: [...A2_UNITS_A, ...A2_UNITS_B, ...A2_UNITS_C],
  finalTest: A2_FINAL_TEST,
};
