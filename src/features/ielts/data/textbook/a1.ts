// Textbook A1: from zero to simple sentences about yourself and your day. Written for this course.
import { ch, gap, ord } from '../build';
import type { TextbookLevel } from './types';
import { A1_UNITS_B } from './a1b';
import { A1_UNITS_C } from './a1c';
import { A1_FINAL_TEST } from './a1test';

export const BOOK_A1: TextbookLevel = {
  cefr: 'A1', tone: 'green', band: '2.5–3',
  title: ['Книга A1 · Первые шаги', 'A1 кітабы · Алғашқы қадамдар'],
  goal: ['Рассказать о себе, семье и своём дне простыми предложениями.', 'Өзің, отбасың және күнің туралы қарапайым сөйлемдермен айту.'],
  units: [
    {
      id: 'a1-1', title: 'Hello, I am Dana', topic: ['Знакомство · to be', 'Танысу · to be'],
      text: [
        'Hello! My name is Dana. I am sixteen years old. I am from Karaganda, a city in Kazakhstan.',
        'I am a student. My school is big and my teachers are kind. My best friend is Arman. He is sixteen too. We are in the same class.',
        'Arman is tall and funny. I am not tall, but I am good at English. Are you a student too?',
      ],
      words: [
        ['name', 'имя', 'есім, ат'], ['years old', 'лет (о возрасте)', 'жаста'], ['city', 'город', 'қала'], ['student', 'ученик, студент', 'оқушы, студент'],
        ['kind', 'добрый', 'мейірімді'], ['best friend', 'лучший друг', 'ең жақын дос'], ['the same', 'тот же, одинаковый', 'бірдей, сол'], ['tall', 'высокий', 'бойшаң'],
        ['funny', 'смешной', 'күлкілі, көңілді'], ['good at', 'хорош в чём-то', '…-ға мықты'],
      ],
      grammar: {
        title: ['Глагол to be: am / is / are', 'To be етістігі: am / is / are'],
        body: [
          'В русском мы говорим «Я студент» без глагола. В английском глагол обязателен: {I am a student}.\n• {I} → {am}\n• {he / she / it} → {is}\n• {we / you / they} → {are}\nОтрицание: после глагола ставим {not}: {I am not tall}.\nВопрос: глагол выходит вперёд: {Are you a student?}\nВ речи чаще сокращают: {I\'m}, {she\'s}, {they\'re}, {isn\'t}, {aren\'t}.',
          'Қазақ тілінде «Мен оқушымын» дейміз, жалғау бар, етістік жоқ. Ағылшын тілінде етістік міндетті: {I am a student}.\n• {I} → {am}\n• {he / she / it} → {is}\n• {we / you / they} → {are}\nБолымсыз: етістіктен кейін {not}: {I am not tall}.\nСұрақ: етістік алға шығады: {Are you a student?}\nСөйлеуде жиі қысқартады: {I\'m}, {she\'s}, {they\'re}, {isn\'t}, {aren\'t}.',
        ],
        table: [['I am / I\'m', 'I am sixteen.'], ['He / She / It is', 'She is from Almaty.'], ['We / You / They are', 'They are friends.'], ['Is he…? / Are you…?', 'Are you a student?']],
        mistakes: [['I sixteen.', 'I am sixteen.'], ['She are kind.', 'She is kind.'], ['You are student?', 'Are you a student?']],
      },
      exercises: [
        ch(['Выбери форму to be', 'To be түрін таңда'], ['am', 'is', 'are'], 1, ['He / she / it → is.', 'He / she / it → is.'], 'Arman ___ tall.'),
        ch(['Выбери форму to be', 'To be түрін таңда'], ['am', 'is', 'are'], 2, ['We → are.', 'We → are.'], 'We ___ in the same class.'),
        gap(['Вставь am / is / are', 'Am / is / are қой'], 'I ___ from Karaganda.', ['am'], ['I → am.', 'I → am.']),
        gap(['Сделай отрицание (одно слово)', 'Болымсыз жаса (бір сөз)'], 'I am ___ tall.', ['not'], ['Not ставится после am.', 'Not am-нан кейін тұрады.']),
        ord(['Составь вопрос', 'Сұрақ құрастыр'], ['Are', 'you', 'a', 'student?'], ['В вопросе глагол to be стоит первым.', 'Сұрақта to be етістігі бірінші тұрады.']),
        ch(['Что верно по тексту?', 'Мәтін бойынша қайсысы дұрыс?'], ['Dana is tall.', 'Arman is funny.', 'Dana is from Almaty.'], 1,
          ['«Arman is tall and funny». Дана — не высокая, она из Караганды.', '«Arman is tall and funny». Дана бойшаң емес, Қарағандыдан.']),
      ],
      canDo: ['Я могу представиться: имя, возраст, город, учёба.', 'Өзімді таныстыра аламын: есім, жас, қала, оқу.'],
    },
    {
      id: 'a1-2', title: 'My Family', topic: ['Семья · have / has, \'s', 'Отбасы · have / has, \'s'],
      text: [
        'I have a big family. My father\'s name is Bolat. He is a doctor. My mother is a teacher. She has a lot of books.',
        'I have one brother and two sisters. My brother has a bike. My sisters have a cat called Mysh.',
        'My grandparents live with us. Their house has a small garden. I love my family!',
      ],
      words: [
        ['family', 'семья', 'отбасы'], ['father', 'отец', 'әке'], ['mother', 'мать', 'ана'], ['doctor', 'врач', 'дәрігер'], ['teacher', 'учитель', 'мұғалім'],
        ['brother', 'брат', 'аға / іні'], ['sister', 'сестра', 'апа / сіңлі'], ['grandparents', 'бабушка и дедушка', 'ата-әже'], ['garden', 'сад', 'бақ'], ['bike', 'велосипед', 'велосипед'],
      ],
      grammar: {
        title: ['Have / has и притяжательный \'s', 'Have / has және тәуелдік \'s'],
        body: [
          'Чтобы сказать «у меня есть», англичане говорят «я имею»: {I have a brother}.\n• {I / you / we / they} → {have}\n• {he / she / it} → {has}\nПринадлежность человеку показывает {\'s}: {my father\'s name} = имя моего отца.\nПритяжательные слова: {my, your, his, her, our, their}.',
          '«Менде бар» дегенді ағылшындар «мен иеленемін» деп айтады: {I have a brother}.\n• {I / you / we / they} → {have}\n• {he / she / it} → {has}\nАдамға тиесілікті {\'s} көрсетеді: {my father\'s name} = әкемнің аты.\nТәуелдік сөздер: {my, your, his, her, our, their}.',
        ],
        table: [['I / you / we / they have', 'They have a cat.'], ['he / she / it has', 'She has a lot of books.'], ['noun + \'s', 'Arman\'s bike'], ['my / his / her / their', 'Their house is small.']],
        mistakes: [['She have a cat.', 'She has a cat.'], ['the name of my father', 'my father\'s name'], ['He is have a bike.', 'He has a bike.']],
      },
      exercises: [
        ch(['Have или has?', 'Have әлде has?'], ['have', 'has'], 1, ['She → has.', 'She → has.'], 'My mother ___ a lot of books.'),
        ch(['Have или has?', 'Have әлде has?'], ['have', 'has'], 0, ['They → have.', 'They → have.'], 'My sisters ___ a cat.'),
        gap(['Вставь притяжательное слово', 'Тәуелдік сөзді қой'], 'My grandparents live with us. ___ house has a garden.', ['Their', 'their'], ['Их = their.', 'Олардың = their.']),
        ord(['Собери: «Имя моего отца — Болат»', 'Құрастыр: «Әкемнің аты — Болат»'], ['My', "father's", 'name', 'is', 'Bolat.'], ['Father\'s name — имя отца.', 'Father\'s name — әкенің аты.']),
        ch(['Кто врач?', 'Кім дәрігер?'], ['The mother', 'The father', 'The brother'], 1, ['«My father… He is a doctor.»', '«My father… He is a doctor.»']),
      ],
      canDo: ['Я могу рассказать о семье и о том, что у кого есть.', 'Отбасым және кімде не бар екені туралы айта аламын.'],
    },
    {
      id: 'a1-3', title: 'My Day', topic: ['Мой день · Present Simple', 'Менің күнім · Present Simple'],
      text: [
        'I get up at seven o\'clock every day. I have breakfast with my family and I go to school by bus.',
        'Lessons start at eight thirty. We study maths, history and English. At one o\'clock we have lunch.',
        'After school I do my homework. In the evening I watch videos or read. I go to bed at eleven.',
      ],
      words: [
        ['get up', 'вставать', 'тұру (ұйқыдан)'], ['every day', 'каждый день', 'күн сайын'], ['breakfast', 'завтрак', 'таңғы ас'], ['by bus', 'на автобусе', 'автобуспен'],
        ['lesson', 'урок', 'сабақ'], ['start', 'начинаться', 'басталу'], ['lunch', 'обед', 'түскі ас'], ['homework', 'домашнее задание', 'үй тапсырмасы'],
        ['in the evening', 'вечером', 'кешке'], ['go to bed', 'ложиться спать', 'ұйықтауға жату'],
      ],
      grammar: {
        title: ['Present Simple: то, что бывает регулярно', 'Present Simple: тұрақты болатын іс'],
        body: [
          'Present Simple описывает привычки и расписание: {I get up at seven every day}.\nДля {I, you, we, they} глагол не меняется: {I go}, {they study}.\nСлова-подсказки: {every day}, {usually}, {always}, {often}, {never}.\nВремя: {at seven o\'clock}, {at eight thirty}, но {in the morning / in the evening}.',
          'Present Simple әдет пен кестені сипаттайды: {I get up at seven every day}.\n{I, you, we, they} үшін етістік өзгермейді: {I go}, {they study}.\nБелгі сөздер: {every day}, {usually}, {always}, {often}, {never}.\nУақыт: {at seven o\'clock}, {at eight thirty}, бірақ {in the morning / in the evening}.',
        ],
        table: [['I / you / we / they + verb', 'We study English.'], ['at + time', 'at one o\'clock'], ['in the + part of day', 'in the evening'], ['by + transport', 'by bus, by car']],
        mistakes: [['I am go to school.', 'I go to school.'], ['in seven o\'clock', 'at seven o\'clock'], ['at the evening', 'in the evening']],
      },
      exercises: [
        ch(['Выбери предлог', 'Демеулікті таңда'], ['at', 'in', 'on'], 0, ['С точным временем — at.', 'Нақты уақытпен — at.'], 'Lessons start ___ eight thirty.'),
        ch(['Выбери предлог', 'Демеулікті таңда'], ['at', 'in', 'by'], 1, ['In the evening — устойчиво.', 'In the evening — тұрақты тіркес.'], 'I read ___ the evening.'),
        gap(['Вставь глагол из текста', 'Мәтіндегі етістікті қой'], 'I ___ to bed at eleven.', ['go'], ['Go to bed — ложиться спать.', 'Go to bed — ұйықтауға жату.']),
        ch(['Где ошибка?', 'Қате қайда?'], ['I am get up at seven.', 'I get up at seven.'], 0, ['В Present Simple нет am перед глаголом.', 'Present Simple-да етістік алдында am жоқ.']),
        ord(['Составь предложение', 'Сөйлем құрастыр'], ['I', 'go', 'to', 'school', 'by', 'bus.'], ['By bus — на автобусе.', 'By bus — автобуспен.']),
      ],
      canDo: ['Я могу описать свой обычный день и назвать время.', 'Әдеттегі күнімді сипаттап, уақытты айта аламын.'],
    },
    {
      id: 'a1-4', title: 'My Brother Works in a Café', topic: ['Он / она · -s, do / does', 'Ол · -s, do / does'],
      text: [
        'My brother Aidos is twenty. He works in a café in the city centre. He makes coffee and cleans the tables.',
        'He doesn\'t work on Mondays. On Mondays he plays football with his friends.',
        'Does he like his job? Yes, he does. He says the people are friendly and the coffee is very good.',
      ],
      words: [
        ['work', 'работать', 'жұмыс істеу'], ['café', 'кафе', 'кафе'], ['city centre', 'центр города', 'қала орталығы'], ['make coffee', 'варить кофе', 'кофе жасау'],
        ['clean', 'убирать, чистить', 'тазалау'], ['on Mondays', 'по понедельникам', 'дүйсенбі сайын'], ['play football', 'играть в футбол', 'футбол ойнау'],
        ['like', 'нравиться, любить', 'ұнату'], ['job', 'работа', 'жұмыс'], ['friendly', 'дружелюбный', 'ақжарқын, достық'],
      ],
      grammar: {
        title: ['Present Simple с he / she / it', 'He / she / it-пен Present Simple'],
        body: [
          'С {he, she, it} к глаголу добавляем {-s}: {he works}, {she plays}.\n• после {-sh, -ch, -o, -x}: {-es} → {watches}, {goes}\n• согласная + {y}: {-ies} → {study → studies}\nОтрицание: {doesn\'t} + глагол без -s: {He doesn\'t work}.\nВопрос: {Does} + он + глагол без -s: {Does he like his job?}\nКороткий ответ: {Yes, he does. / No, he doesn\'t.}',
          '{He, she, it}-пен етістікке {-s} қосамыз: {he works}, {she plays}.\n• {-sh, -ch, -o, -x}-тен кейін: {-es} → {watches}, {goes}\n• дауыссыз + {y}: {-ies} → {study → studies}\nБолымсыз: {doesn\'t} + -s-сіз етістік: {He doesn\'t work}.\nСұрақ: {Does} + ол + -s-сіз етістік: {Does he like his job?}\nҚысқа жауап: {Yes, he does. / No, he doesn\'t.}',
        ],
        table: [['he / she / it + verb-s', 'She works.'], ['doesn\'t + verb', 'He doesn\'t work.'], ['Does + he + verb?', 'Does she like it?'], ['I / you / we / they: don\'t / Do', 'Do you play football?']],
        mistakes: [['He work in a café.', 'He works in a café.'], ['He doesn\'t works.', 'He doesn\'t work.'], ['Does he likes it?', 'Does he like it?']],
      },
      exercises: [
        gap(['Поставь глагол в форму', 'Етістікті дұрыс түрге қой'], 'My brother ___ (work) in a café.', ['works'], ['He → works.', 'He → works.']),
        gap(['Поставь глагол в форму', 'Етістікті дұрыс түрге қой'], 'She ___ (watch) TV every evening.', ['watches'], ['После -ch → -es.', '-ch-тан кейін → -es.']),
        ch(['Выбери отрицание', 'Болымсызды таңда'], ["He don't work on Mondays.", "He doesn't work on Mondays.", "He doesn't works on Mondays."], 1, ['Doesn\'t + глагол без -s.', 'Doesn\'t + -s-сіз етістік.']),
        ord(['Составь вопрос', 'Сұрақ құрастыр'], ['Does', 'he', 'like', 'his', 'job?'], ['Does + he + like (без -s).', 'Does + he + like (-s-сіз).']),
        ch(['Что Айдос делает по понедельникам?', 'Айдос дүйсенбіде не істейді?'], ['Works in the café', 'Plays football', 'Makes coffee'], 1, ['«On Mondays he plays football».', '«On Mondays he plays football».']),
      ],
      canDo: ['Я могу рассказать о работе и привычках другого человека.', 'Басқа адамның жұмысы мен әдеттері туралы айта аламын.'],
    },
    {
      id: 'a1-5', title: 'My Room', topic: ['Моя комната · there is / are', 'Менің бөлмем · there is / are'],
      text: [
        'This is my room. It is small but comfortable. There is a bed next to the window and there is a desk opposite the door.',
        'There are two shelves above the desk. There are a lot of books on the shelves. Under the bed there is a box with my old toys.',
        'There aren\'t any posters on the walls, but there is a big map of the world.',
      ],
      words: [
        ['room', 'комната', 'бөлме'], ['comfortable', 'удобный, уютный', 'жайлы'], ['bed', 'кровать', 'төсек'], ['next to', 'рядом с', 'жанында'], ['window', 'окно', 'терезе'],
        ['opposite', 'напротив', 'қарсысында'], ['shelf / shelves', 'полка / полки', 'сөре / сөрелер'], ['above', 'над', 'үстінде (жоғарыда)'], ['under', 'под', 'астында'], ['wall', 'стена', 'қабырға'],
      ],
      grammar: {
        title: ['There is / there are и предлоги места', 'There is / there are және орын демеуліктері'],
        body: [
          'Чтобы сказать, что где-то что-то находится, используем {there is} (одна вещь) и {there are} (много).\n{There is a bed. There are two shelves.}\nОтрицание: {there isn\'t a…}, {there aren\'t any…}\nВопрос: {Is there a desk? Are there any books?}\nПредлоги: {in} (в), {on} (на), {at} (у, возле: {at the door}), {under} (под), {behind} (за), {next to} (рядом), {opposite} (напротив), {above} (над), {between} (между).',
          'Бір жерде бір нәрсе бар екенін айту үшін {there is} (бір зат) және {there are} (көп) қолданамыз.\n{There is a bed. There are two shelves.}\nБолымсыз: {there isn\'t a…}, {there aren\'t any…}\nСұрақ: {Is there a desk? Are there any books?}\nДемеуліктер: {in} (ішінде), {on} (үстінде), {at} (жанында: {at the door}), {under} (астында), {behind} (артында), {next to} (қасында), {opposite} (қарсысында), {above} (жоғарыда), {between} (арасында).',
        ],
        table: [['There is + a + singular', 'There is a desk.'], ['There are + plural', 'There are two shelves.'], ['There aren\'t any + plural', 'There aren\'t any posters.'], ['Is there…? / Are there…?', 'Are there any books?']],
        mistakes: [['There is two shelves.', 'There are two shelves.'], ['In my room is a bed.', 'There is a bed in my room.'], ['There aren\'t posters any.', 'There aren\'t any posters.']],
      },
      exercises: [
        ch(['There is или there are?', 'There is әлде there are?'], ['There is', 'There are'], 1, ['Books — множественное число.', 'Books — көпше түр.'], '___ a lot of books on the shelves.'),
        ch(['Выбери предлог', 'Демеулікті таңда'], ['under', 'above', 'opposite'], 0, ['Коробка под кроватью — under.', 'Жәшік төсек астында — under.'], 'The box is ___ the bed.'),
        gap(['Вставь слово', 'Сөзді қой'], "There aren't ___ posters on the walls.", ['any'], ['В отрицании с множественным — any.', 'Көпше түрмен болымсызда — any.']),
        ord(['Составь вопрос', 'Сұрақ құрастыр'], ['Is', 'there', 'a', 'desk?'], ['Is there — вопрос.', 'Is there — сұрақ.']),
        ch(['Что висит на стене?', 'Қабырғада не ілулі?'], ['Posters', 'A map of the world', 'Shelves with toys'], 1, ['«there is a big map of the world».', '«there is a big map of the world».']),
      ],
      canDo: ['Я могу описать комнату и сказать, где что находится.', 'Бөлмені сипаттап, не қайда тұрғанын айта аламын.'],
    },
    {
      id: 'a1-6', title: 'Shopping for Dinner', topic: ['Еда · a / an, some / any', 'Тамақ · a / an, some / any'],
      text: [
        'Today I am cooking dinner, so I go to the shop with a list. I need some rice, an onion, two carrots and some meat.',
        'Is there any milk at home? I don\'t know, so I buy a bottle. I don\'t need any bread; we have a lot.',
        'At the till the woman asks, "Do you need a bag?" I say, "No, thanks. I have one."',
      ],
      words: [
        ['dinner', 'ужин', 'кешкі ас'], ['shop', 'магазин', 'дүкен'], ['list', 'список', 'тізім'], ['rice', 'рис', 'күріш'], ['onion', 'лук', 'пияз'],
        ['carrot', 'морковь', 'сәбіз'], ['meat', 'мясо', 'ет'], ['bottle', 'бутылка', 'бөтелке'], ['bread', 'хлеб', 'нан'], ['bag', 'пакет, сумка', 'пакет, сөмке'],
      ],
      grammar: {
        title: ['Исчисляемые и неисчисляемые: a / an, some / any', 'Саналатын және саналмайтын: a / an, some / any'],
        body: [
          'Исчисляемое можно посчитать: {a carrot, two carrots}. Неисчисляемое — нет: {rice, milk, bread, meat}.\n• {a} перед согласным звуком: {a bag}; {an} перед гласным: {an onion}\n• {some} — «немного, несколько» в утверждении: {some rice}\n• {any} — в отрицании и вопросе: {any milk?}, {I don\'t need any bread}\nС неисчисляемыми не ставим {a} и не делаем множественное число.',
          'Саналатынды санауға болады: {a carrot, two carrots}. Саналмайтынды — жоқ: {rice, milk, bread, meat}.\n• дауыссыз дыбыс алдында {a}: {a bag}; дауысты алдында {an}: {an onion}\n• {some} — бекітуде «біраз, бірнеше»: {some rice}\n• {any} — болымсыз бен сұрақта: {any milk?}, {I don\'t need any bread}\nСаналмайтынмен {a} қойылмайды және көпше түр жасалмайды.',
        ],
        table: [['a + consonant sound', 'a carrot'], ['an + vowel sound', 'an onion'], ['some (+)', 'I need some rice.'], ['any (− / ?)', 'Is there any milk?']],
        mistakes: [['a rice', 'some rice'], ['a onion', 'an onion'], ['I don\'t need some bread.', 'I don\'t need any bread.']],
      },
      exercises: [
        ch(['A или an?', 'A әлде an?'], ['a', 'an'], 1, ['Onion начинается с гласного звука.', 'Onion дауысты дыбыстан басталады.'], 'I need ___ onion.'),
        ch(['Some или any?', 'Some әлде any?'], ['some', 'any'], 1, ['Вопрос → any.', 'Сұрақ → any.'], 'Is there ___ milk at home?'),
        ch(['Some или any?', 'Some әлде any?'], ['some', 'any'], 0, ['Утверждение → some.', 'Бекіту → some.'], 'I need ___ meat.'),
        ch(['Где ошибка?', 'Қате қайда?'], ['I buy a rice.', 'I buy some rice.'], 0, ['Rice неисчисляемое — без a.', 'Rice саналмайды — a-сыз.']),
        gap(['Вставь слово из текста', 'Мәтіндегі сөзді қой'], 'I buy a ___ of milk.', ['bottle'], ['A bottle of milk — бутылка молока.', 'A bottle of milk — бір бөтелке сүт.']),
      ],
      canDo: ['Я могу сказать, что нужно купить, и спросить, есть ли продукт.', 'Не сатып алу керегін айтып, өнім бар-жоғын сұрай аламын.'],
    },
    {
      id: 'a1-7', title: 'What Are You Doing Now?', topic: ['Сейчас · Present Continuous', 'Қазір · Present Continuous'],
      text: [
        'It is Saturday afternoon. I am sitting in the park and I am writing to you. The sun is shining and children are playing near the lake.',
        'My father usually works on Saturdays, but today he is staying at home. He is cooking plov! My mother is reading a book.',
        'What are you doing now? Are you studying?',
      ],
      words: [
        ['afternoon', 'день (после полудня)', 'түс ауа'], ['sit', 'сидеть', 'отыру'], ['write', 'писать', 'жазу'], ['shine', 'светить', 'жарқырау'], ['near', 'около', 'жанында'],
        ['lake', 'озеро', 'көл'], ['usually', 'обычно', 'әдетте'], ['stay at home', 'оставаться дома', 'үйде қалу'], ['cook', 'готовить', 'тамақ пісіру'], ['now', 'сейчас', 'қазір'],
      ],
      grammar: {
        title: ['Present Continuous: что происходит сейчас', 'Present Continuous: қазір не болып жатыр'],
        body: [
          'Present Continuous = {am / is / are} + глагол{-ing}: {I am writing}.\nОн для действий прямо сейчас ({now, at the moment}) и временных ситуаций ({today}).\nСравни:\n• {He usually works on Saturdays} — привычка (Simple)\n• {Today he is staying at home} — сейчас, временно (Continuous)\nОрфография: {sit → sitting}, {write → writing}, {play → playing}.',
          'Present Continuous = {am / is / are} + етістік{-ing}: {I am writing}.\nДәл қазіргі ({now, at the moment}) және уақытша ({today}) әрекет үшін.\nСалыстыр:\n• {He usually works on Saturdays} — әдет (Simple)\n• {Today he is staying at home} — қазір, уақытша (Continuous)\nЖазылуы: {sit → sitting}, {write → writing}, {play → playing}.',
        ],
        table: [['am / is / are + verb-ing', 'She is reading.'], ['am not / isn\'t / aren\'t + -ing', 'I\'m not studying.'], ['Are you + -ing?', 'Are you studying?'], ['usually + Simple / now + Continuous', 'He usually works; now he is resting.']],
        mistakes: [['I writing now.', 'I am writing now.'], ['He is cook plov.', 'He is cooking plov.'], ['I am usually get up at 7.', 'I usually get up at 7.']],
      },
      exercises: [
        gap(['Поставь в Present Continuous', 'Present Continuous-қа қой'], 'Look! The children ___ (play) near the lake.', ['are playing'], ['Are + playing.', 'Are + playing.']),
        ch(['Simple или Continuous?', 'Simple әлде Continuous?'], ['works', 'is working'], 0, ['Usually → привычка → Present Simple.', 'Usually → әдет → Present Simple.'], 'My father usually ___ on Saturdays.'),
        ch(['Simple или Continuous?', 'Simple әлде Continuous?'], ['cooks', 'is cooking'], 1, ['Today / now → Continuous.', 'Today / now → Continuous.'], 'Today he ___ plov.'),
        gap(['Напиши -ing форму', '-ing түрін жаз'], 'sit → ___', ['sitting'], ['Короткий слог: удвой t.', 'Қысқа буын: t екі еселенеді.']),
        ord(['Составь вопрос', 'Сұрақ құрастыр'], ['What', 'are', 'you', 'doing', 'now?'], ['What + are + you + doing.', 'What + are + you + doing.']),
      ],
      canDo: ['Я могу описать, что происходит прямо сейчас, и отличить это от привычки.', 'Дәл қазір не болып жатқанын сипаттап, оны әдеттен ажырата аламын.'],
    },
    {
      id: 'a1-8', title: 'Last Weekend', topic: ['Прошлое · Past Simple', 'Өткен шақ · Past Simple'],
      text: [
        'Last weekend was great. On Saturday I visited my grandmother in the village. We walked to the river and she told me stories about her childhood.',
        'On Sunday I was tired, so I stayed at home. I watched a film and I played chess with my brother. He won!',
        'Were you busy last weekend? What did you do?',
      ],
      words: [
        ['last weekend', 'в прошлые выходные', 'өткен демалыста'], ['visit', 'навещать', 'бару, қонаққа бару'], ['village', 'деревня, аул', 'ауыл'], ['walk', 'гулять, идти пешком', 'жаяу жүру'],
        ['river', 'река', 'өзен'], ['tell (told)', 'рассказывать', 'айту, әңгімелеу'], ['childhood', 'детство', 'балалық шақ'], ['tired', 'уставший', 'шаршаған'],
        ['chess', 'шахматы', 'шахмат'], ['win (won)', 'выигрывать', 'жеңу'],
      ],
      grammar: {
        title: ['Past Simple: was / were и глаголы с -ed', 'Past Simple: was / were және -ed етістіктер'],
        body: [
          'To be в прошлом: {I / he / she / it} → {was}, {we / you / they} → {were}.\nПравильные глаголы получают {-ed}: {visit → visited}, {stay → stayed}.\nНеправильные надо выучить: {go → went}, {tell → told}, {win → won}, {have → had}.\nОтрицание и вопрос — через {did}, глагол в начальной форме:\n{I didn\'t go. Did you go?}\nСлова-подсказки: {yesterday, last week, ago}.',
          'Өткен шақтағы to be: {I / he / she / it} → {was}, {we / you / they} → {were}.\nДұрыс етістіктерге {-ed} жалғанады: {visit → visited}, {stay → stayed}.\nБұрыс етістіктерді жаттау керек: {go → went}, {tell → told}, {win → won}, {have → had}.\nБолымсыз бен сұрақ {did} арқылы, етістік бастапқы түрде:\n{I didn\'t go. Did you go?}\nБелгі сөздер: {yesterday, last week, ago}.',
        ],
        table: [['I / he / she / it was', 'I was tired.'], ['we / you / they were', 'Were you busy?'], ['verb + -ed', 'We walked to the river.'], ['didn\'t / Did + base verb', 'What did you do?']],
        mistakes: [['I goed to school.', 'I went to school.'], ['Did you visited her?', 'Did you visit her?'], ['They was at home.', 'They were at home.']],
      },
      exercises: [
        ch(['Was или were?', 'Was әлде were?'], ['was', 'were'], 0, ['I → was.', 'I → was.'], 'On Sunday I ___ tired.'),
        gap(['Поставь в Past Simple', 'Past Simple-ға қой'], 'I ___ (watch) a film.', ['watched'], ['Правильный глагол + -ed.', 'Дұрыс етістік + -ed.']),
        gap(['Неправильный глагол', 'Бұрыс етістік'], 'My brother ___ (win) the game.', ['won'], ['Win → won.', 'Win → won.']),
        ch(['Выбери вопрос', 'Сұрақты таңда'], ['What did you do?', 'What did you did?', 'What you did?'], 0, ['Did + глагол в начальной форме.', 'Did + бастапқы түрдегі етістік.']),
        ch(['Где была героиня в субботу?', 'Кейіпкер сенбіде қайда болды?'], ['At home', 'In the village', 'At school'], 1, ['«On Saturday I visited my grandmother in the village».', '«On Saturday I visited my grandmother in the village».']),
        ord(['Составь предложение', 'Сөйлем құрастыр'], ['I', "didn't", 'go', 'out', 'on', 'Sunday.'], ['Didn\'t + go.', 'Didn\'t + go.']),
      ],
      canDo: ['Я могу рассказать о прошлых выходных и спросить о них.', 'Өткен демалыс туралы айтып, сұрай аламын.'],
    },
    ...A1_UNITS_B,
    ...A1_UNITS_C,
  ],
  finalTest: A1_FINAL_TEST,
};
