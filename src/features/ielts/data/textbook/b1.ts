// Textbook B1: independent English — longer stories, opinions, technology, study abroad,
// passive, reported speech and conditionals. Written for this course.
import { ch, gap, ord } from '../build';
import type { TextbookLevel, TextbookUnit } from './types';
import { B1_UNITS_B } from './b1b';
import { B1_UNITS_C } from './b1c';
import { B1_FINAL_TEST } from './b1test';

const B1_UNITS_A: TextbookUnit[] = [
  {
    id: 'b1-1', title: "I've Been Learning to Code", topic: ['Технологии · Present Perfect Continuous', 'Технология · Present Perfect Continuous'],
    text: [
      "I've been learning to code for about eight months now. It all started when my friend Daniyar showed me a simple game he had made in Python.",
      "Since then I've been spending at least an hour a day on online courses. I've finished three courses and I've built two small projects: a to-do list and a quiz about Kazakh history.",
      "Lately I've been working on a bigger project — a website for our school's robotics club. I've been fixing bugs all week, so my eyes are tired, but I've learned more this week than in a whole month of watching videos.",
      "My parents keep asking me, \"How long have you been sitting at that computer?\" The honest answer is: too long. But I love it.",
    ],
    words: [
      ['code', 'программировать; код', 'код жазу; код'], ['since then', 'с тех пор', 'содан бері'], ['at least', 'как минимум', 'кем дегенде'], ['build (built)', 'создавать (программу)', 'жасау, құру'],
      ['project', 'проект', 'жоба'], ['lately', 'в последнее время', 'соңғы кезде'], ['bug', 'ошибка в программе, баг', 'бағдарламадағы қате'], ['fix', 'исправлять', 'түзету'],
      ['keep + -ing', 'постоянно что-то делать', 'үнемі … істеу'], ['honest', 'честный', 'шынайы, адал'],
    ],
    grammar: {
      title: ['Present Perfect Continuous и Present Perfect', 'Present Perfect Continuous пен Present Perfect'],
      body: [
        'Present Perfect Continuous = {have / has been + -ing}.\n• Действие началось в прошлом и длится до сих пор: {I\'ve been learning to code for eight months.}\n• Действие недавно шло и виден результат: {I\'ve been fixing bugs — my eyes are tired.}\nВопрос о длительности: {How long have you been sitting there?}\nPresent Perfect ({have + V3}) — про результат и количество: {I\'ve finished three courses. I\'ve built two projects.}\nСравни: {I\'ve been reading this book} (ещё читаю) — {I\'ve read this book} (прочитал).\nГлаголы состояния ({know, like, want, believe, own}) не ставим в Continuous: {I\'ve known him for years.}',
        'Present Perfect Continuous = {have / has been + -ing}.\n• Әрекет өткенде басталып, әлі жалғасып жатыр: {I\'ve been learning to code for eight months.}\n• Әрекет жақында жүрді және нәтижесі көрінеді: {I\'ve been fixing bugs — my eyes are tired.}\nҰзақтық туралы сұрақ: {How long have you been sitting there?}\nPresent Perfect ({have + V3}) — нәтиже мен сан туралы: {I\'ve finished three courses. I\'ve built two projects.}\nСалыстыр: {I\'ve been reading this book} (әлі оқып жүрмін) — {I\'ve read this book} (оқып біттім).\nКүй етістіктерін ({know, like, want, believe, own}) Continuous-қа қоймаймыз: {I\'ve known him for years.}',
      ],
      table: [['have / has been + -ing', "I've been learning for 8 months."], ['How long have you been + -ing?', 'How long have you been waiting?'], ['have + V3 (result, number)', "I've finished three courses."], ['state verb → Perfect only', "I've known her since 2020."]],
      mistakes: [["I'm learning English for three years.", "I've been learning English for three years."], ["I've been knowing him for years.", "I've known him for years."], ["I've been writing three essays today.", "I've written three essays today."]],
    },
    exercises: [
      gap(['Поставь в Present Perfect Continuous', 'Present Perfect Continuous-қа қой'], "She ___ (work) on this app since March.", ['has been working', "'s been working"], ['She → has been + working.', 'She → has been + working.']),
      ch(['Выбери форму', 'Түрін таңда'], ["I've read", "I've been reading"], 0, ['Количество (три книги) → Present Perfect.', 'Сан (үш кітап) → Present Perfect.'], '___ three books this month.'),
      ch(['Выбери форму', 'Түрін таңда'], ["I've known", "I've been knowing"], 0, ['Know — глагол состояния.', 'Know — күй етістігі.'], '___ Aruzhan since first grade.'),
      ch(['Почему у автора устали глаза?', 'Неге автордың көзі шаршады?'], ['He has been watching videos', 'He has been fixing bugs all week', 'He has finished three courses'], 1, ['«I\'ve been fixing bugs all week, so my eyes are tired».', '«I\'ve been fixing bugs all week, so my eyes are tired».']),
      ord(['Составь вопрос', 'Сұрақ құрастыр'], ['How', 'long', 'have', 'you', 'been', 'learning', 'English?'], ['How long + have + you + been + -ing.', 'How long + have + you + been + -ing.']),
    ],
    canDo: ['Я могу рассказать, чем занимаюсь давно и чего уже добился.', 'Ұзақ уақыттан бері немен айналысатынымды және не жеткенімді айта аламын.'],
  },
  {
    id: 'b1-2', title: 'By the Time I Woke Up', topic: ['История · Past Perfect', 'Оқиға · Past Perfect'],
    text: [
      'On the morning of my ҰБТ, everything went wrong. My alarm hadn\'t gone off because I had forgotten to charge my phone.',
      'By the time I woke up, my brother had already made breakfast and left for work. Mum had gone to the market. The house was silent.',
      'I ran to the bus stop, but the bus had just left. Luckily, a neighbour who had seen me running offered me a lift.',
      'When I arrived at the exam centre, the doors had not closed yet. I sat down, took a deep breath and opened the first question. I had studied for a year, and now nothing else mattered.',
    ],
    words: [
      ['alarm', 'будильник', 'оятқыш'], ['go off (alarm)', 'звенеть (о будильнике)', 'шырылдау (оятқыш)'], ['charge', 'заряжать', 'зарядтау'], ['by the time', 'к тому времени, как', '…-ған кезде (дейін)'],
      ['silent', 'тихий, безмолвный', 'үнсіз, тым-тырыс'], ['luckily', 'к счастью', 'бақытымызға қарай'], ['offer a lift', 'предложить подвезти', 'жеткізіп салуды ұсыну'], ['exam centre', 'экзаменационный центр', 'емтихан орталығы'],
      ['take a deep breath', 'сделать глубокий вдох', 'терең тыныс алу'], ['matter', 'иметь значение', 'маңызы болу'],
    ],
    grammar: {
      title: ['Past Perfect: что случилось раньше', 'Past Perfect: не бұрын болды'],
      body: [
        'Past Perfect = {had + V3}. Это «прошлое в прошлом»: действие произошло до другого момента в прошлом.\n• {By the time I woke up, my brother had already made breakfast.} — брат приготовил раньше, чем я проснулся.\n• {The bus had just left.} — автобус ушёл до того, как я пришёл.\nЧастые слова: {by the time, already, just, before, after, when, because}.\nЕсли порядок понятен из {before / after}, Past Perfect не обязателен: {I had breakfast after I woke up.}\nОтрицание: {hadn\'t + V3}. Вопрос: {Had you studied before the exam?}',
        'Past Perfect = {had + V3}. Бұл «өткеннің өткені»: әрекет өткендегі басқа сәттен бұрын болды.\n• {By the time I woke up, my brother had already made breakfast.} — ағам мен оянғанға дейін дайындап қойған.\n• {The bus had just left.} — автобус мен келгенге дейін кетіп қалған.\nЖиі сөздер: {by the time, already, just, before, after, when, because}.\nРеті {before / after}-дан түсінікті болса, Past Perfect міндетті емес: {I had breakfast after I woke up.}\nБолымсыз: {hadn\'t + V3}. Сұрақ: {Had you studied before the exam?}',
      ],
      table: [['had + V3', 'The bus had left.'], ["hadn't + V3", "My alarm hadn't gone off."], ['By the time + Past Simple, … had + V3', 'By the time I came, they had left.'], ['Had + you + V3?', 'Had you studied before?']],
      mistakes: [['When I arrived, the film already started.', 'When I arrived, the film had already started.'], ['I had went home.', 'I had gone home.'], ['By the time I had woken up, he made breakfast.', 'By the time I woke up, he had made breakfast.']],
    },
    exercises: [
      gap(['Поставь в Past Perfect', 'Past Perfect-ке қой'], 'When we got to the cinema, the film ___ (start).', ['had started', "'d started", 'had already started'], ['Фильм начался раньше → had started.', 'Фильм бұрын басталды → had started.']),
      ch(['Что случилось раньше?', 'Не бұрын болды?'], ['I woke up', 'My brother made breakfast'], 1, ['«By the time I woke up, my brother had already made breakfast».', '«By the time I woke up, my brother had already made breakfast».']),
      ch(['Почему будильник не зазвонил?', 'Неге оятқыш шырылдамады?'], ['It was broken', 'The phone wasn\'t charged', 'Mum turned it off'], 1, ['«…because I had forgotten to charge my phone».', '«…because I had forgotten to charge my phone».']),
      gap(['Третья форма', 'Үшінші түрі'], 'I had ___ (forget) my keys.', ['forgotten'], ['Forget → forgot → forgotten.', 'Forget → forgot → forgotten.']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['The', 'bus', 'had', 'just', 'left.'], ['Had + just + V3.', 'Had + just + V3.']),
    ],
    canDo: ['Я могу рассказать историю и показать, что произошло раньше.', 'Оқиғаны айтып, не бұрын болғанын көрсете аламын.'],
  },
  {
    id: 'b1-3', title: 'A Problem at the Hostel', topic: ['Путешествие · рассказ в прошедших временах', 'Саяхат · өткен шақтардағы әңгіме'],
    text: [
      'Last summer my friend and I were travelling around Turkey. We had booked a room in a hostel in Istanbul three months before the trip.',
      'When we arrived late at night, the receptionist was talking on the phone. She checked the computer and said that our booking didn\'t exist. We had paid online, and I had the confirmation email on my phone.',
      'While she was looking for a solution, I showed her the email. She realised that someone had typed the wrong dates. The hostel was full, but in the end she called another hostel nearby and they gave us a room for the same price.',
      'We were exhausted, but we had learned an important lesson: always save your booking confirmation.',
    ],
    words: [
      ['hostel', 'хостел', 'хостел'], ['book', 'бронировать', 'брондау'], ['booking', 'бронь', 'брондау, бронь'], ['exist', 'существовать', 'бар болу, болу'],
      ['confirmation', 'подтверждение', 'растау'], ['solution', 'решение (проблемы)', 'шешім'], ['realise', 'понять, осознать', 'түсіну, аңғару'], ['type', 'печатать, вводить', 'теру'],
      ['nearby', 'поблизости', 'жақын маңда'], ['exhausted', 'измотанный', 'әбден шаршаған'],
    ],
    grammar: {
      title: ['Три прошедших времени в одной истории', 'Бір оқиғадағы үш өткен шақ'],
      body: [
        'Хороший рассказ использует три времени:\n• Past Simple — главные события по порядку: {We arrived. She checked the computer.}\n• Past Continuous — фон, что происходило в тот момент: {The receptionist was talking on the phone.}\n• Past Perfect — что случилось ещё раньше: {We had booked a room three months before.}\nСвязки рассказа: {when, while, as soon as, after, then, in the end, luckily, unfortunately}.\nIELTS Speaking Part 2 часто просит: «Describe a time when…» — эти три времени делают ответ живым.',
        'Жақсы әңгіме үш шақты қолданады:\n• Past Simple — басты оқиғалар ретімен: {We arrived. She checked the computer.}\n• Past Continuous — фон, сол сәтте не болып жатты: {The receptionist was talking on the phone.}\n• Past Perfect — одан да бұрын не болды: {We had booked a room three months before.}\nӘңгіме байланыстырғыштары: {when, while, as soon as, after, then, in the end, luckily, unfortunately}.\nIELTS Speaking Part 2 жиі сұрайды: «Describe a time when…» — осы үш шақ жауапты жанды етеді.',
      ],
      table: [['Past Simple — events', 'We arrived late.'], ['Past Continuous — background', 'She was talking on the phone.'], ['Past Perfect — earlier', 'We had paid online.'], ['in the end / luckily', 'In the end, we got a room.']],
      mistakes: [['When we arrived, she talked on the phone. (фон)', 'When we arrived, she was talking on the phone.'], ['We paid online before, so we had the email.', 'We had paid online, so we had the email.'], ['At the end we got a room.', 'In the end we got a room.']],
    },
    exercises: [
      ch(['Выбери время для фона', 'Фонға шақты таңда'], ['talked', 'was talking', 'had talked'], 1, ['Что происходило в момент прихода → Past Continuous.', 'Келген сәтте не болып жатты → Past Continuous.'], 'When we arrived, the receptionist ___ on the phone.'),
      gap(['Что было раньше?', 'Не бұрын болды?'], 'We ___ (book) the room three months before.', ['had booked', "'d booked"], ['Раньше прибытия → had booked.', 'Келуден бұрын → had booked.']),
      ch(['В чём была проблема?', 'Мәселе неде болды?'], ['They forgot to pay', 'Someone typed the wrong dates', 'The hostel closed'], 1, ['«someone had typed the wrong dates».', '«someone had typed the wrong dates».']),
      ch(['In the end или at the end?', 'In the end әлде at the end?'], ['In the end', 'At the end'], 0, ['In the end = в итоге.', 'In the end = ақырында.'], '___, she found us a room.'),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['She', 'realised', 'that', 'someone', 'had', 'made', 'a', 'mistake.'], ['Ошибка случилась раньше → had made.', 'Қате бұрын болды → had made.']),
    ],
    canDo: ['Я могу рассказать о проблеме в путешествии и о том, как она решилась.', 'Саяхаттағы мәселе және оның қалай шешілгені туралы айта аламын.'],
  },
  {
    id: 'b1-4', title: 'Getting Used to Dorm Life', topic: ['Учёба за границей · used to / be used to / get used to', 'Шетелде оқу · used to / be used to / get used to'],
    text: [
      'When my sister Madina got a grant to study in Korea, she was excited but also nervous. At home she used to have her own room, and Mum would cook dinner every evening.',
      'In the dormitory she shares a small room with two other girls. At first she wasn\'t used to sleeping with the light on, because her roommates studied until 2 a.m.',
      'The food was another challenge. She didn\'t use to like spicy food, but now she eats kimchi every day. "You get used to everything," she says.',
      'After six months, she is used to the busy timetable and she has made friends from five countries. She still misses Mum\'s cooking, though.',
    ],
    words: [
      ['grant', 'грант', 'грант'], ['dormitory (dorm)', 'общежитие', 'жатақхана'], ['share', 'делить, жить вместе', 'бөлісу, бірге тұру'], ['roommate', 'сосед по комнате', 'бөлмелес'],
      ['at first', 'сначала', 'алғашында'], ['challenge', 'трудность, вызов', 'қиындық, сынақ'], ['spicy', 'острый', 'ащы'], ['timetable', 'расписание', 'кесте'],
      ['miss', 'скучать', 'сағыну'], ['though', 'однако (в конце фразы)', 'дегенмен'],
    ],
    grammar: {
      title: ['used to, would, be used to, get used to', 'used to, would, be used to, get used to'],
      body: [
        '• {used to + глагол} — привычка или состояние в прошлом, которых больше нет: {She used to have her own room.} Отрицание: {didn\'t use to}, вопрос: {Did you use to…?}\n• {would + глагол} — повторяющееся действие в прошлом (не состояние!): {Mum would cook dinner every evening.} Нельзя: {She would have a room.}\n• {be used to + -ing / существительное} — быть привычным к чему-то сейчас: {She is used to the busy timetable.}\n• {get used to + -ing / существительное} — привыкать: {You get used to everything.}\nВнимание: после {be / get used to} — форма {-ing}, а не инфинитив.',
        '• {used to + етістік} — өткендегі әдет немесе күй, қазір жоқ: {She used to have her own room.} Болымсыз: {didn\'t use to}, сұрақ: {Did you use to…?}\n• {would + етістік} — өткенде қайталанған әрекет (күй емес!): {Mum would cook dinner every evening.} Болмайды: {She would have a room.}\n• {be used to + -ing / зат есім} — қазір бір нәрсеге үйреніп қалу: {She is used to the busy timetable.}\n• {get used to + -ing / зат есім} — үйрену: {You get used to everything.}\nНазар аудар: {be / get used to}-дан кейін {-ing}, инфинитив емес.',
      ],
      table: [['used to + verb (past habit)', 'I used to live in a village.'], ['would + action verb (past)', 'Grandpa would tell us stories.'], ['be used to + -ing', "I'm used to getting up early."], ['get used to + noun / -ing', "You'll get used to the food."]],
      mistakes: [["I'm used to get up early.", "I'm used to getting up early."], ['She would have long hair.', 'She used to have long hair.'], ["I didn't used to like it.", "I didn't use to like it."]],
    },
    exercises: [
      ch(['Выбери форму', 'Түрін таңда'], ['used to', 'is used to', 'would'], 0, ['Состояние в прошлом → used to.', 'Өткендегі күй → used to.'], 'When I was a child, I ___ have a cat.'),
      gap(['Допиши -ing', '-ing қос'], "I'm not used to ___ (share) a room.", ['sharing'], ['Be used to + -ing.', 'Be used to + -ing.']),
      ch(['Можно ли would?', 'Would қолдануға бола ма?'], ['Mum would cook dinner every evening.', 'Mum would have a small car.'], 0, ['Would — только для повторяющихся действий.', 'Would — тек қайталанатын әрекетке.']),
      ch(['Как Мадина относится к острой еде сейчас?', 'Мадина қазір ащы тамаққа қалай қарайды?'], ['She still hates it', 'She eats kimchi every day', 'She never tried it'], 1, ['«…but now she eats kimchi every day».', '«…but now she eats kimchi every day».']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ["You'll", 'get', 'used', 'to', 'the', 'new', 'timetable.'], ['Get used to + существительное.', 'Get used to + зат есім.']),
    ],
    canDo: ['Я могу сравнить прошлое с настоящим и рассказать, к чему привык.', 'Өткенді қазіргімен салыстырып, неге үйренгенімді айта аламын.'],
  },
  {
    id: 'b1-5', title: 'If I Had a Million Tenge', topic: ['Мечты · Second Conditional', 'Армандар · Second Conditional'],
    text: [
      'Our English teacher asked us a simple question: "What would you do if you had a million tenge?" The answers were surprisingly different.',
      'Arman said that if he had that money, he would buy a powerful laptop and start a YouTube channel about programming. Dana would spend it on a trip to Japan.',
      'I said I wouldn\'t spend it at all. If I had a million tenge, I would put it in the bank and use it for university. My friends laughed, but the teacher said it was a sensible answer.',
      'Then she asked a harder question: "If you could change one thing about our city, what would it be?" Most of us agreed: if there were more parks and fewer cars, life would be much better.',
    ],
    words: [
      ['surprisingly', 'удивительно', 'таңқаларлық'], ['powerful', 'мощный', 'қуатты'], ['programming', 'программирование', 'бағдарламалау'], ['spend on', 'тратить на', '…-ға жұмсау'],
      ['at all', 'вообще', 'мүлдем'], ['sensible', 'разумный', 'парасатты, ақылға қонымды'], ['change', 'изменить', 'өзгерту'], ['fewer', 'меньше (исчисл.)', 'азырақ (саналатын)'],
      ['much better', 'намного лучше', 'әлдеқайда жақсы'], ['agree', 'соглашаться', 'келісу'],
    ],
    grammar: {
      title: ['Second Conditional: нереальное «если бы»', 'Second Conditional: шындыққа жанаспайтын «егер»'],
      body: [
        'Second Conditional — воображаемая ситуация сейчас или в будущем:\n{If + Past Simple, would + глагол}\n• {If I had a million tenge, I would buy a laptop.} (но у меня их нет)\n• {If there were more parks, life would be better.}\nПосле {if} с {I / he / she / it} часто говорят {were}: {If I were you, I would apply for the grant.} — это совет.\n{could} = «мог бы»: {If you could change one thing…}\nСравни с First Conditional (реально): {If I pass, I will go to university.} — Second (маловероятно/воображаемо): {If I won the lottery, I would travel.}',
        'Second Conditional — қазір немесе болашақтағы ойдан шығарылған жағдай:\n{If + Past Simple, would + етістік}\n• {If I had a million tenge, I would buy a laptop.} (бірақ менде жоқ)\n• {If there were more parks, life would be better.}\n{if}-тен кейін {I / he / she / it}-пен жиі {were} айтылады: {If I were you, I would apply for the grant.} — бұл кеңес.\n{could} = «…алар едім»: {If you could change one thing…}\nFirst Conditional-мен салыстыр (шынайы): {If I pass, I will go to university.} — Second (екіталай/ойдан): {If I won the lottery, I would travel.}',
      ],
      table: [['If + Past Simple, would + verb', 'If I had time, I would read more.'], ['If I were you, I would…', 'If I were you, I would rest.'], ['would / could', 'If I could fly, I would visit Mars.'], ['Question', 'What would you do if…?']],
      mistakes: [['If I would have money, I would travel.', 'If I had money, I would travel.'], ['If I have a million, I would buy a car.', 'If I had a million, I would buy a car.'], ['If I was you…', 'If I were you… (лучше для экзамена / емтиханға жақсырақ)']],
    },
    exercises: [
      gap(['Поставь глагол после if', 'If-тен кейінгі етістікті қой'], 'If I ___ (have) more free time, I would read more books.', ['had'], ['If + Past Simple.', 'If + Past Simple.']),
      ch(['Выбери вторую часть', 'Екінші бөлігін таңда'], ['I will travel', 'I would travel', 'I travelled'], 1, ['Second Conditional → would + глагол.', 'Second Conditional → would + етістік.'], 'If I won the lottery, ___.'),
      ch(['Дай совет', 'Кеңес бер'], ['If I were you, I would apply.', 'If I am you, I will apply.'], 0, ['Совет: If I were you, I would…', 'Кеңес: If I were you, I would…']),
      ch(['Что сделал бы автор с миллионом?', 'Автор миллионмен не істер еді?'], ['Buy a laptop', 'Put it in the bank for university', 'Go to Japan'], 1, ['«I would put it in the bank and use it for university».', '«I would put it in the bank and use it for university».']),
      ord(['Составь вопрос', 'Сұрақ құрастыр'], ['What', 'would', 'you', 'do', 'if', 'you', 'were', 'the', 'president?'], ['What would you do if + Past Simple?', 'What would you do if + Past Simple?']),
    ],
    canDo: ['Я могу говорить о мечтах и воображаемых ситуациях и давать советы.', 'Армандар мен ойдан шығарылған жағдайлар туралы айтып, кеңес бере аламын.'],
  },
  {
    id: 'b1-6', title: 'If I Had Known…', topic: ['Сожаления · Third Conditional, I wish', 'Өкініш · Third Conditional, I wish'],
    text: [
      'Last year I failed my driving test. I was so sure of myself that I hadn\'t practised parking. If I had practised more, I would have passed the first time.',
      'There is another thing I regret. I didn\'t apply for a summer school in Almaty because I thought my English wasn\'t good enough. Later I found out that two of my classmates went — and their English was the same as mine. If I had known that, I would have applied too.',
      'Now I try to think differently. I wish I spoke English more fluently, so I practise every day. I wish I had more confidence, so I take part in debates.',
      'Regrets are useful only if they change what you do next.',
    ],
    words: [
      ['fail', 'провалить', 'құлау, сәтсіз тапсыру'], ['driving test', 'экзамен на права', 'жүргізушілік емтихан'], ['be sure of yourself', 'быть самоуверенным', 'өзіне тым сену'], ['practise', 'практиковаться', 'жаттығу'],
      ['regret', 'сожалеть; сожаление', 'өкіну; өкініш'], ['apply for', 'подавать заявку', 'өтініш беру'], ['find out (found out)', 'узнать', 'білу, анықтау'], ['fluently', 'бегло', 'еркін'],
      ['confidence', 'уверенность', 'сенімділік'], ['take part in', 'участвовать', 'қатысу'],
    ],
    grammar: {
      title: ['Third Conditional и I wish', 'Third Conditional және I wish'],
      body: [
        'Third Conditional — о прошлом, которое уже нельзя изменить:\n{If + had + V3, would have + V3}\n• {If I had practised more, I would have passed.} (но я не практиковался и не сдал)\n• {If I had known, I would have applied.}\n{I wish} + Past Simple — желание, чтобы сейчас было иначе: {I wish I spoke English fluently.} (сейчас не говорю)\n{I wish} + Past Perfect — сожаление о прошлом: {I wish I had applied.} (не подал)\nПохоже: {If only I had more time!}',
        'Third Conditional — өзгерте алмайтын өткен туралы:\n{If + had + V3, would have + V3}\n• {If I had practised more, I would have passed.} (бірақ жаттықпадым, өтпедім)\n• {If I had known, I would have applied.}\n{I wish} + Past Simple — қазір басқаша болса екен: {I wish I spoke English fluently.} (қазір сөйлей алмаймын)\n{I wish} + Past Perfect — өткенге өкіну: {I wish I had applied.} (өтініш бермедім)\nҰқсас: {If only I had more time!}',
      ],
      table: [['If + had V3, would have V3', 'If I had known, I would have come.'], ['I wish + Past Simple (now)', 'I wish I had a car.'], ['I wish + had V3 (past)', 'I wish I had studied more.'], ['If only…', 'If only it were Friday!']],
      mistakes: [['If I would have known, I would have come.', 'If I had known, I would have come.'], ['I wish I can swim.', 'I wish I could swim.'], ['If I had studied, I would pass. (прошлое)', 'If I had studied, I would have passed.']],
    },
    exercises: [
      gap(['Допиши Third Conditional', 'Third Conditional-ды толықтыр'], 'If I had practised more, I would have ___ (pass).', ['passed'], ['Would have + V3.', 'Would have + V3.']),
      ch(['Выбери начало', 'Басын таңда'], ['If I knew', 'If I had known'], 1, ['Прошлое → had + V3.', 'Өткен → had + V3.'], '___ about the summer school, I would have applied.'),
      ch(['Желание о настоящем', 'Қазіргі тілек'], ['I wish I spoke English fluently.', 'I wish I speak English fluently.'], 0, ['I wish + Past Simple.', 'I wish + Past Simple.']),
      ch(['Почему автор не подал заявку?', 'Автор неге өтініш бермеді?'], ['He was ill', 'He thought his English wasn\'t good enough', 'It was too expensive'], 1, ['«I thought my English wasn\'t good enough».', '«I thought my English wasn\'t good enough».']),
      ord(['Составь сожаление', 'Өкінішті құрастыр'], ['I', 'wish', 'I', 'had', 'started', 'earlier.'], ['I wish + had + V3.', 'I wish + had + V3.']),
    ],
    canDo: ['Я могу говорить о сожалениях и о том, что было бы иначе.', 'Өкініштер және басқаша болуы мүмкін нәрселер туралы айта аламын.'],
  },
  {
    id: 'b1-7', title: 'This App Is Used by Thousands of Students', topic: ['Технологии · Passive: Present и Past', 'Технология · Passive: Present және Past'],
    text: [
      'Our study app was created two years ago by three students from Karaganda. At first it was used only by their classmates, but now it is used by thousands of students across Kazakhstan.',
      'The app is updated every month. New tests are added, and bugs are fixed as soon as they are reported. All the questions are checked by real teachers.',
      'Last month the app was attacked by hackers, but no personal data was stolen because all passwords are encrypted.',
      'The team was invited to a startup competition in Astana, and their project was chosen as one of the five best. "We were inspired by our own problems with exams," they said.',
    ],
    words: [
      ['create', 'создавать', 'жасау, құру'], ['across', 'по всему', 'бүкіл … бойынша'], ['update', 'обновлять', 'жаңарту'], ['report (a bug)', 'сообщать (об ошибке)', 'хабарлау (қате туралы)'],
      ['attack', 'атаковать', 'шабуыл жасау'], ['personal data', 'личные данные', 'жеке деректер'], ['steal (stolen)', 'красть', 'ұрлау'], ['encrypted', 'зашифрованный', 'шифрланған'],
      ['startup', 'стартап', 'стартап'], ['inspire', 'вдохновлять', 'шабыттандыру'],
    ],
    grammar: {
      title: ['Пассивный залог: Present и Past', 'Ырықсыз етіс: Present және Past'],
      body: [
        'Пассив = {be + V3}. Важно действие или объект, а не тот, кто делает.\n• Present: {am / is / are + V3} — {The app is updated every month.}\n• Past: {was / were + V3} — {The app was created two years ago.}\nКто сделал — через {by}: {It is used by thousands of students.} Если неважно или неизвестно, {by} не нужен: {My bike was stolen.}\nОтрицание: {isn\'t / wasn\'t + V3}. Вопрос: {When was it created? Is it used in schools?}\nПассив очень часто в новостях, технических текстах и IELTS Writing Task 1 (процессы).',
        'Ырықсыз етіс = {be + V3}. Кім істегені емес, әрекет немесе зат маңызды.\n• Present: {am / is / are + V3} — {The app is updated every month.}\n• Past: {was / were + V3} — {The app was created two years ago.}\nКім істегені — {by} арқылы: {It is used by thousands of students.} Маңызы жоқ не белгісіз болса, {by} керек емес: {My bike was stolen.}\nБолымсыз: {isn\'t / wasn\'t + V3}. Сұрақ: {When was it created? Is it used in schools?}\nЫрықсыз етіс жаңалықтарда, техникалық мәтіндерде және IELTS Writing Task 1-де (процестер) өте жиі.',
      ],
      table: [['is / are + V3', 'Bugs are fixed quickly.'], ['was / were + V3', 'The app was created in 2023.'], ['… by + agent', 'It was made by students.'], ['Was / Is + subject + V3?', 'When was it created?']],
      mistakes: [['The app was create in 2023.', 'The app was created in 2023.'], ['English is speak here.', 'English is spoken here.'], ['The tests checked by teachers.', 'The tests are checked by teachers.']],
    },
    exercises: [
      gap(['Поставь в пассив (Past)', 'Ырықсызға қой (Past)'], 'The app ___ (create) two years ago.', ['was created'], ['Past passive: was + V3.', 'Past passive: was + V3.']),
      gap(['Поставь в пассив (Present)', 'Ырықсызға қой (Present)'], 'New tests ___ (add) every month.', ['are added'], ['Tests — множественное → are + V3.', 'Tests — көпше → are + V3.']),
      ch(['Выбери форму', 'Түрін таңда'], ['spoke', 'is spoken', 'is speaking'], 1, ['Пассив: is + V3 (speak → spoken).', 'Ырықсыз: is + V3 (speak → spoken).'], 'Kazakh ___ by about 13 million people.'),
      ch(['Почему данные не украли?', 'Неге деректер ұрланбады?'], ['Passwords are encrypted', 'The hackers were caught', 'The app was closed'], 0, ['«…because all passwords are encrypted».', '«…because all passwords are encrypted».']),
      ord(['Составь вопрос', 'Сұрақ құрастыр'], ['When', 'was', 'the', 'app', 'created?'], ['Wh + was + subject + V3.', 'Wh + was + subject + V3.']),
    ],
    canDo: ['Я могу описать, как создаётся и работает продукт, используя пассив.', 'Өнімнің қалай жасалатынын және жұмыс істейтінін ырықсыз етіспен сипаттай аламын.'],
  },
  {
    id: 'b1-8', title: 'A New Library Will Be Opened', topic: ['Общество · Passive: future, perfect, modals; have something done', 'Қоғам · Passive: future, perfect, modals; have something done'],
    text: [
      'Good news for our town: a new public library will be opened next spring. The old cinema building has been bought by the akimat, and it is being repaired at the moment.',
      'According to the plan, the library will be divided into three zones: a quiet reading room, a coworking space and a kids\' corner. Laptops can be borrowed for free, and printing will be allowed for students.',
      'Some residents are worried that the building can\'t be finished on time. "Many promises have been made before," one woman told us.',
      'Meanwhile, the volunteers are having the old books cleaned and repaired so that they can be used again.',
    ],
    words: [
      ['public', 'общественный', 'қоғамдық'], ['akimat', 'акимат', 'әкімдік'], ['repair', 'ремонтировать', 'жөндеу'], ['according to', 'согласно', '… бойынша'],
      ['divide into', 'делить на', '…-ға бөлу'], ['coworking space', 'коворкинг', 'коворкинг'], ['borrow', 'брать на время', 'уақытша алу'], ['resident', 'житель', 'тұрғын'],
      ['promise', 'обещание', 'уәде'], ['meanwhile', 'тем временем', 'осы аралықта'],
    ],
    grammar: {
      title: ['Пассив в других временах и have something done', 'Басқа шақтардағы ырықсыз етіс және have something done'],
      body: [
        'Пассив можно образовать почти в любом времени — меняется только форма {be}:\n• Future: {will be + V3} — {The library will be opened next spring.}\n• Present Perfect: {has / have been + V3} — {The building has been bought.}\n• Present Continuous: {is / are being + V3} — {It is being repaired now.}\n• Модальные: {can / must / should be + V3} — {Laptops can be borrowed.}\n{have / get something done} — кто-то делает что-то для нас: {I had my phone repaired.} (не сам чинил) {She is having her hair cut.}',
        'Ырықсыз етісті кез келген дерлік шақта жасауға болады — тек {be} түрі өзгереді:\n• Future: {will be + V3} — {The library will be opened next spring.}\n• Present Perfect: {has / have been + V3} — {The building has been bought.}\n• Present Continuous: {is / are being + V3} — {It is being repaired now.}\n• Модаль: {can / must / should be + V3} — {Laptops can be borrowed.}\n{have / get something done} — біреу біз үшін бір нәрсе істейді: {I had my phone repaired.} (өзім жөндемедім) {She is having her hair cut.}',
      ],
      table: [['will be + V3', 'It will be finished in May.'], ['has / have been + V3', 'The tickets have been sold.'], ['is being + V3', 'The road is being repaired.'], ['have + object + V3', 'I had my laptop fixed.']],
      mistakes: [['The library will opened.', 'The library will be opened.'], ['It has been build.', 'It has been built.'], ['I repaired my phone at the shop. (не сам)', 'I had my phone repaired at the shop.']],
    },
    exercises: [
      gap(['Future passive', 'Future passive'], 'The library ___ (open) next spring.', ['will be opened'], ['Will be + V3.', 'Will be + V3.']),
      ch(['Выбери форму', 'Түрін таңда'], ['is repairing', 'is being repaired', 'has repaired'], 1, ['Сейчас, пассив → is being + V3.', 'Қазір, ырықсыз → is being + V3.'], 'The building ___ at the moment.'),
      ch(['Кто чинил телефон?', 'Телефонды кім жөндеді?'], ['I repaired it myself', 'Someone repaired it for me'], 1, ['Have something done = сделали для меня.', 'Have something done = мен үшін жасады.'], 'I had my phone repaired.'),
      ch(['Что можно взять бесплатно?', 'Тегін не алуға болады?'], ['Books only', 'Laptops', 'Printers'], 1, ['«Laptops can be borrowed for free».', '«Laptops can be borrowed for free».']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['Many', 'promises', 'have', 'been', 'made', 'before.'], ['Have been + V3.', 'Have been + V3.']),
    ],
    canDo: ['Я могу рассказать о городских новостях и планах с помощью пассива.', 'Қала жаңалықтары мен жоспарлары туралы ырықсыз етіспен айта аламын.'],
  },
];

export const BOOK_B1: TextbookLevel = {
  cefr: 'B1', tone: 'orange', band: '4.5–5.5',
  title: ['Книга B1 · Самостоятельный английский', 'B1 кітабы · Өз бетінше ағылшын'],
  goal: [
    'Длинные истории в прошедших временах, мечты и сожаления, пассив, косвенная речь, мнения и аргументы, технологии, учёба за границей, кино и экология. После книги — база для подготовки к IELTS.',
    'Өткен шақтардағы ұзақ әңгімелер, армандар мен өкініштер, ырықсыз етіс, төл сөз, пікір мен дәлел, технология, шетелде оқу, кино және экология. Кітаптан кейін — IELTS-ке дайындықтың негізі.',
  ],
  units: [...B1_UNITS_A, ...B1_UNITS_B, ...B1_UNITS_C],
  finalTest: B1_FINAL_TEST,
};
