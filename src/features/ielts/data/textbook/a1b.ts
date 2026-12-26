// Textbook A1, units 9–15: the rest of the A1 grammar inventory and a final review.
import { ch, gap, ord } from '../build';
import type { TextbookUnit } from './types';

export const A1_UNITS_B: TextbookUnit[] = [
  {
    id: 'a1-9', title: 'I Can Swim, but I Can\'t Cook', topic: ['Умения · can / can\'t', 'Біліктер · can / can\'t'],
    text: [
      'My friend Timur can do a lot of things. He can swim very well and he can play the guitar. He can\'t cook, but he can make tea!',
      'I can speak three languages: Kazakh, Russian and a little English. I can\'t drive a car yet because I am only sixteen.',
      'Can you help me with my English homework? Yes, I can!',
    ],
    words: [
      ['can', 'мочь, уметь', 'алу, білу (қабілет)'], ['swim', 'плавать', 'жүзу'], ['play the guitar', 'играть на гитаре', 'гитара ойнау'], ['cook', 'готовить', 'тамақ пісіру'],
      ['speak', 'говорить (на языке)', 'сөйлеу'], ['language', 'язык', 'тіл'], ['a little', 'немного', 'аздап'], ['drive', 'водить машину', 'көлік жүргізу'],
      ['yet', 'ещё (в отрицании)', 'әлі'], ['help', 'помогать', 'көмектесу'],
    ],
    grammar: {
      title: ['Can / can\'t: умение и просьба', 'Can / can\'t: қабілет және өтініш'],
      body: [
        '{Can} одинаковый для всех лиц: {I can, he can, they can}. После него глагол без {to} и без {-s}: {He can swim}.\nОтрицание: {can\'t} (= {cannot}).\nВопрос: {Can} в начало: {Can you swim?} → {Yes, I can. / No, I can\'t.}\n{Can} ещё и для просьбы: {Can you help me?}',
        '{Can} барлық жақта бірдей: {I can, he can, they can}. Одан кейін етістік {to}-сыз және {-s}-сіз: {He can swim}.\nБолымсыз: {can\'t} (= {cannot}).\nСұрақ: {Can} алға шығады: {Can you swim?} → {Yes, I can. / No, I can\'t.}\n{Can} өтініш үшін де: {Can you help me?}',
      ],
      table: [['I / he / they + can + verb', 'She can swim.'], ['can\'t + verb', 'I can\'t drive.'], ['Can + you + verb?', 'Can you cook?'], ['Yes, I can. / No, I can\'t.', 'Can he sing? — No, he can\'t.']],
      mistakes: [['He can swims.', 'He can swim.'], ['I can to drive.', 'I can drive.'], ['Do you can swim?', 'Can you swim?']],
    },
    exercises: [
      ch(['Выбери верное', 'Дұрысын таңда'], ['He can plays the guitar.', 'He can play the guitar.', 'He cans play the guitar.'], 1, ['После can — глагол без -s.', 'Can-нан кейін — -s-сіз етістік.']),
      gap(['Вставь can или can\'t', 'Can немесе can\'t қой'], "I'm sixteen, so I ___ drive a car yet.", ["can't", 'cannot'], ['Ещё нельзя → can\'t.', 'Әлі болмайды → can\'t.']),
      ord(['Составь вопрос', 'Сұрақ құрастыр'], ['Can', 'you', 'help', 'me?'], ['Can — первым.', 'Can — бірінші.']),
      ch(['Короткий ответ на «Can Timur cook?»', '«Can Timur cook?» сұрағына қысқа жауап'], ["Yes, he can.", "No, he can't.", "No, he doesn't."], 1, ['«He can\'t cook» — значит No, he can\'t.', '«He can\'t cook» — демек No, he can\'t.']),
      ch(['Сколько языков знает героиня?', 'Кейіпкер неше тіл біледі?'], ['Two', 'Three', 'Four'], 1, ['Kazakh, Russian and a little English.', 'Kazakh, Russian and a little English.']),
    ],
    canDo: ['Я могу сказать, что умею и не умею, и вежливо попросить о помощи.', 'Не істей алатынымды және алмайтынымды айтып, көмек сұрай аламын.'],
  },
  {
    id: 'a1-10', title: 'This Is My City', topic: ['Город · this / that, множественное число', 'Қала · this / that, көпше түр'],
    text: [
      'This is Astana. This building is my school, and that tall tower over there is Baiterek.',
      'These people are tourists. They are taking photos. Those children near the fountain are my neighbours.',
      'There are many new buildings here. The streets are wide and the parks are green. I like my city!',
    ],
    words: [
      ['building', 'здание', 'ғимарат'], ['tower', 'башня', 'мұнара'], ['over there', 'вон там', 'әне жақта'], ['people', 'люди', 'адамдар'],
      ['tourist', 'турист', 'турист'], ['take a photo', 'фотографировать', 'суретке түсіру'], ['children', 'дети', 'балалар'], ['fountain', 'фонтан', 'фонтан'],
      ['neighbour', 'сосед', 'көрші'], ['street', 'улица', 'көше'],
    ],
    grammar: {
      title: ['This / that / these / those и множественное число', 'This / that / these / those және көпше түр'],
      body: [
        '• {this} — это (одно, рядом), {these} — эти (много, рядом)\n• {that} — то (одно, далеко), {those} — те (много, далеко)\nМножественное число: обычно {+s}: {street → streets}.\n• после {-s, -sh, -ch, -x}: {+es} → {bus → buses}\n• согласная + {y} → {-ies}: {city → cities}\nНеправильные надо запомнить: {child → children}, {person → people}, {man → men}, {woman → women}, {tooth → teeth}.',
        '• {this} — бұл (бір, жақын), {these} — бұлар (көп, жақын)\n• {that} — ол (бір, алыс), {those} — олар (көп, алыс)\nКөпше түр: әдетте {+s}: {street → streets}.\n• {-s, -sh, -ch, -x}-тен кейін: {+es} → {bus → buses}\n• дауыссыз + {y} → {-ies}: {city → cities}\nБұрыс түрлерді жаттау керек: {child → children}, {person → people}, {man → men}, {woman → women}, {tooth → teeth}.',
      ],
      table: [['this + singular', 'this building'], ['these + plural', 'these people'], ['that + singular', 'that tower'], ['those + plural', 'those children']],
      mistakes: [['this people', 'these people'], ['childs', 'children'], ['peoples are', 'people are']],
    },
    exercises: [
      ch(['This или these?', 'This әлде these?'], ['This', 'These'], 1, ['People — множественное → these.', 'People — көпше → these.'], '___ people are tourists.'),
      ch(['That или those?', 'That әлде those?'], ['that', 'those'], 0, ['Tower — одна и далеко → that.', 'Tower — біреу әрі алыс → that.'], '___ tall tower is Baiterek.'),
      gap(['Напиши множественное число', 'Көпше түрін жаз'], 'one child → two ___', ['children'], ['Неправильная форма.', 'Бұрыс түр.']),
      gap(['Напиши множественное число', 'Көпше түрін жаз'], 'one city → many ___', ['cities'], ['Согласная + y → -ies.', 'Дауыссыз + y → -ies.']),
      ch(['Где ошибка?', 'Қате қайда?'], ['These streets are wide.', 'This streets are wide.'], 1, ['Streets — множественное, нужно these.', 'Streets — көпше, these керек.']),
    ],
    canDo: ['Я могу показать и назвать предметы рядом и вдали, в единственном и множественном числе.', 'Жақын және алыс заттарды жекеше және көпше түрде көрсетіп ата аламын.'],
  },
  {
    id: 'a1-11', title: 'Where Do You Live?', topic: ['Вопросы · question words, me / him / them', 'Сұрақтар · сұрау сөздері, me / him / them'],
    text: [
      'At the sports club a girl asks me some questions. "What is your name?" "Ruslan." "Where do you live?" "In Shymkent." "How old are you?" "Fifteen."',
      '"Who is your coach?" "Mr Serik. He is great. I like him a lot." "When do you train?" "On Tuesdays and Fridays."',
      '"How many people are in your team?" "Twelve. I play with them every week. Do you want to join us?"',
    ],
    words: [
      ['ask', 'спрашивать', 'сұрау'], ['question', 'вопрос', 'сұрақ'], ['live', 'жить', 'тұру, өмір сүру'], ['coach', 'тренер', 'жаттықтырушы'],
      ['train', 'тренироваться', 'жаттығу'], ['team', 'команда', 'команда'], ['every week', 'каждую неделю', 'апта сайын'], ['want', 'хотеть', 'қалау'],
      ['join', 'присоединиться', 'қосылу'], ['a lot', 'очень, много', 'өте, көп'],
    ],
    grammar: {
      title: ['Вопросительные слова и местоимения-объекты', 'Сұрау сөздері және объект есімдіктері'],
      body: [
        '• {What} — что / какой, {Where} — где, {When} — когда, {Who} — кто, {Why} — почему\n• {How old} — сколько лет, {How many} — сколько (исчисляемых), {How much} — сколько (неисчисляемого)\nПорядок: вопросительное слово + {do / does / is / are} + подлежащее: {Where do you live?}\nПосле глагола используем форму-объект: {I → me}, {he → him}, {she → her}, {we → us}, {they → them}: {I like him}.',
        '• {What} — не / қандай, {Where} — қайда, {When} — қашан, {Who} — кім, {Why} — неге\n• {How old} — неше жаста, {How many} — неше (саналатын), {How much} — қанша (саналмайтын)\nРеті: сұрау сөзі + {do / does / is / are} + бастауыш: {Where do you live?}\nЕтістіктен кейін объект түрі қолданылады: {I → me}, {he → him}, {she → her}, {we → us}, {they → them}: {I like him}.',
      ],
      table: [['Where + do + you + verb?', 'Where do you live?'], ['How many + plural?', 'How many people?'], ['How much + uncountable?', 'How much water?'], ['verb + me / him / her / us / them', 'I play with them.']],
      mistakes: [['Where you live?', 'Where do you live?'], ['I like he.', 'I like him.'], ['How much people?', 'How many people?']],
    },
    exercises: [
      ch(['Выбери вопросительное слово', 'Сұрау сөзін таңда'], ['Where', 'When', 'Who'], 1, ['Ответ — дни недели → when.', 'Жауабы — апта күндері → when.'], '___ do you train? — On Tuesdays.'),
      ch(['How many или how much?', 'How many әлде how much?'], ['How many', 'How much'], 0, ['People исчисляемые → how many.', 'People саналады → how many.'], '___ people are in your team?'),
      gap(['Замени they на объект', 'They-ді объект түрге ауыстыр'], 'I play with ___ every week.', ['them'], ['They → them после предлога.', 'Демеуліктен кейін they → them.']),
      ord(['Составь вопрос', 'Сұрақ құрастыр'], ['Where', 'do', 'you', 'live?'], ['Wh-слово + do + you + verb.', 'Wh-сөзі + do + you + verb.']),
      ch(['Где ошибка?', 'Қате қайда?'], ['I like him a lot.', 'I like he a lot.'], 1, ['После глагола — him.', 'Етістіктен кейін — him.']),
    ],
    canDo: ['Я могу задать простые вопросы о человеке и ответить на них.', 'Адам туралы қарапайым сұрақтар қойып, жауап бере аламын.'],
  },
  {
    id: 'a1-12', title: 'Turn Left at the Bank', topic: ['Дорога · повелительное наклонение', 'Жол сілтеу · бұйрық рай'],
    text: [
      'Excuse me, how do I get to the library? — Go straight on along this street. Turn left at the bank.',
      'Walk past the supermarket. The library is on the right, opposite the post office. Don\'t cross the big road here; use the bridge.',
      'Thank you very much! — You\'re welcome. Have a nice day!',
    ],
    words: [
      ['Excuse me', 'извините', 'кешіріңіз'], ['get to', 'добраться до', 'жету'], ['go straight on', 'идти прямо', 'тура жүру'], ['turn left / right', 'повернуть налево / направо', 'солға / оңға бұрылу'],
      ['bank', 'банк', 'банк'], ['walk past', 'пройти мимо', 'жанынан өту'], ['on the right', 'справа', 'оң жақта'], ['post office', 'почта', 'пошта'],
      ['cross', 'переходить', 'кесіп өту'], ['bridge', 'мост', 'көпір'],
    ],
    grammar: {
      title: ['Повелительное наклонение: просьбы и инструкции', 'Бұйрық рай: өтініштер мен нұсқаулар'],
      body: [
        'Для инструкций берём глагол в начальной форме без подлежащего: {Turn left. Go straight on.}\nЗапрет: {Don\'t} + глагол: {Don\'t cross the road.}\nВежливость: {please}: {Please sit down.}\nДля дороги полезны: {go straight on, turn left / right, walk past, it\'s on the left / right, opposite, next to}.',
        'Нұсқау үшін бастауышсыз бастапқы түрдегі етістік: {Turn left. Go straight on.}\nТыйым: {Don\'t} + етістік: {Don\'t cross the road.}\nСыпайылық: {please}: {Please sit down.}\nЖол үшін пайдалы: {go straight on, turn left / right, walk past, it\'s on the left / right, opposite, next to}.',
      ],
      table: [['verb ...', 'Turn left at the bank.'], ['Don\'t + verb', 'Don\'t cross here.'], ['Please + verb', 'Please wait.'], ['It\'s on the left / right', 'The library is on the right.']],
      mistakes: [['You turn left!', 'Turn left.'], ['No cross the road.', 'Don\'t cross the road.'], ['Go straight.', 'Go straight on.']],
    },
    exercises: [
      ch(['Выбери запрет', 'Тыйымды таңда'], ["Not cross the road.", "Don't cross the road.", "No crossing road."], 1, ['Запрет = Don\'t + глагол.', 'Тыйым = Don\'t + етістік.']),
      gap(['Вставь слово', 'Сөзді қой'], 'Turn ___ at the bank.', ['left'], ['В тексте — налево.', 'Мәтінде — солға.']),
      ch(['Где библиотека?', 'Кітапхана қайда?'], ['On the left, next to the bank', 'On the right, opposite the post office', 'Behind the supermarket'], 1, ['«on the right, opposite the post office».', '«on the right, opposite the post office».']),
      ord(['Составь инструкцию', 'Нұсқау құрастыр'], ['Walk', 'past', 'the', 'supermarket.'], ['Walk past — пройти мимо.', 'Walk past — жанынан өту.']),
      ch(['Как ответить на «Thank you»?', '«Thank you»-ға қалай жауап беру керек?'], ["You're welcome.", "Yes, please.", "Excuse me."], 0, ['You\'re welcome — пожалуйста (в ответ на спасибо).', 'You\'re welcome — оқасы жоқ.']),
    ],
    canDo: ['Я могу спросить дорогу и понять простые указания.', 'Жол сұрап, қарапайым нұсқауларды түсіне аламын.'],
  },
  {
    id: 'a1-13', title: 'On Monday, in May, at Night', topic: ['Время · on / in / at, always / never', 'Уақыт · on / in / at, always / never'],
    text: [
      'My birthday is on the twelfth of May. In summer I usually go to my grandparents\' village.',
      'I always get up early on weekdays, but at the weekend I sometimes sleep until ten. I never drink coffee at night.',
      'My exams are in June, so in spring I am often very busy.',
    ],
    words: [
      ['birthday', 'день рождения', 'туған күн'], ['May', 'май', 'мамыр'], ['summer', 'лето', 'жаз'], ['usually', 'обычно', 'әдетте'], ['always', 'всегда', 'әрқашан'],
      ['weekday', 'будний день', 'жұмыс күні'], ['sometimes', 'иногда', 'кейде'], ['never', 'никогда', 'ешқашан'], ['exam', 'экзамен', 'емтихан'], ['busy', 'занятой', 'бос емес'],
    ],
    grammar: {
      title: ['Предлоги времени и слова частоты', 'Уақыт демеуліктері және жиілік сөздері'],
      body: [
        '• {at} — время и точки: {at 7 o\'clock, at night, at the weekend}\n• {on} — дни и даты: {on Monday, on the 12th of May}\n• {in} — месяцы, сезоны, годы, части дня: {in May, in summer, in 2025, in the morning}\nСлова частоты: {always (100%) → usually → often → sometimes → never (0%)}.\nОни стоят перед основным глаголом, но после {be}: {I always get up early. She is often busy.}',
        '• {at} — уақыт пен нүктелер: {at 7 o\'clock, at night, at the weekend}\n• {on} — күндер мен даталар: {on Monday, on the 12th of May}\n• {in} — айлар, жыл мезгілдері, жылдар, тәулік бөліктері: {in May, in summer, in 2025, in the morning}\nЖиілік сөздері: {always (100%) → usually → often → sometimes → never (0%)}.\nНегізгі етістік алдында, бірақ {be}-дан кейін тұрады: {I always get up early. She is often busy.}',
      ],
      table: [['at + time', 'at ten o\'clock'], ['on + day / date', 'on Monday'], ['in + month / season / year', 'in June'], ['always / never + verb; be + often', 'I never drink coffee. I am often busy.']],
      mistakes: [['in Monday', 'on Monday'], ['on summer', 'in summer'], ['I get up always early.', 'I always get up early.']],
    },
    exercises: [
      ch(['Выбери предлог', 'Демеулікті таңда'], ['in', 'on', 'at'], 1, ['С датой — on.', 'Датамен — on.'], 'My birthday is ___ the twelfth of May.'),
      ch(['Выбери предлог', 'Демеулікті таңда'], ['in', 'on', 'at'], 0, ['С месяцем — in.', 'Аймен — in.'], 'My exams are ___ June.'),
      ch(['Выбери предлог', 'Демеулікті таңда'], ['in', 'on', 'at'], 2, ['At night — устойчиво.', 'At night — тұрақты тіркес.'], 'I never drink coffee ___ night.'),
      ord(['Поставь always на место', 'Always-ты орнына қой'], ['I', 'always', 'get', 'up', 'early.'], ['Частотное слово — перед глаголом.', 'Жиілік сөзі — етістік алдында.']),
      ch(['Где верный порядок?', 'Қай рет дұрыс?'], ['I am often busy.', 'I often am busy.'], 0, ['С be — после него.', 'Be-мен — одан кейін.']),
    ],
    canDo: ['Я могу назвать дату, месяц и сезон и сказать, как часто что-то делаю.', 'Датаны, айды, маусымды атап, бір нәрсені қаншалықты жиі істейтінімді айта аламын.'],
  },
  {
    id: 'a1-14', title: 'I Love Reading', topic: ['Хобби · like + -ing, would like', 'Хобби · like + -ing, would like'],
    text: [
      'I love reading, especially adventure stories. My sister likes drawing, and my brother enjoys playing computer games.',
      'I don\'t like getting up early, and I hate waiting for the bus in winter.',
      'This weekend there is a book fair. Would you like to come with me? — Yes, I\'d love to!',
    ],
    words: [
      ['love', 'обожать', 'жақсы көру'], ['reading', 'чтение', 'оқу'], ['especially', 'особенно', 'әсіресе'], ['adventure', 'приключение', 'шытырман оқиға'],
      ['drawing', 'рисование', 'сурет салу'], ['enjoy', 'получать удовольствие', 'ләззат алу'], ['hate', 'ненавидеть', 'жек көру'], ['wait for', 'ждать', 'күту'],
      ['winter', 'зима', 'қыс'], ['fair', 'ярмарка', 'жәрмеңке'],
    ],
    grammar: {
      title: ['Like / love / hate + -ing и would like', 'Like / love / hate + -ing және would like'],
      body: [
        'После {like, love, enjoy, hate, don\'t mind} глагол обычно с {-ing}: {I love reading. She enjoys drawing.}\n{Would like} = вежливое «хотел бы»: {I\'d like a coffee. Would you like to come?}\nНе путай:\n• {Do you like reading?} — нравится ли вообще\n• {Would you like to read this?} — хочешь ли сейчас, предложение',
        '{like, love, enjoy, hate, don\'t mind}-тан кейін етістік әдетте {-ing}-пен: {I love reading. She enjoys drawing.}\n{Would like} = сыпайы «қалар едім»: {I\'d like a coffee. Would you like to come?}\nШатастырма:\n• {Do you like reading?} — жалпы ұнай ма\n• {Would you like to read this?} — қазір қалайсың ба, ұсыныс',
      ],
      table: [['like / love / hate + verb-ing', 'I hate waiting.'], ['enjoy + verb-ing', 'He enjoys playing.'], ['would like + noun / to + verb', 'I\'d like to come.'], ['Would you like…? — Yes, I\'d love to.', 'Would you like some tea?']],
      mistakes: [['I like read.', 'I like reading.'], ['She enjoys to draw.', 'She enjoys drawing.'], ['Do you like to come with me now?', 'Would you like to come with me?']],
    },
    exercises: [
      gap(['Поставь глагол в нужную форму', 'Етістікті дұрыс түрге қой'], 'My sister likes ___ (draw).', ['drawing'], ['Like + -ing.', 'Like + -ing.']),
      ch(['Выбери верное', 'Дұрысын таңда'], ['He enjoys to play games.', 'He enjoys playing games.'], 1, ['После enjoy — только -ing.', 'Enjoy-дан кейін — тек -ing.']),
      ch(['Как пригласить вежливо?', 'Сыпайы қалай шақыру керек?'], ['Do you like to come?', 'Would you like to come?', 'You like come?'], 1, ['Приглашение = Would you like to…?', 'Шақыру = Would you like to…?']),
      ord(['Составь ответ', 'Жауап құрастыр'], ['Yes,', "I'd", 'love', 'to!'], ['Ответ на приглашение.', 'Шақыруға жауап.']),
      ch(['Что не любит героиня?', 'Кейіпкерге не ұнамайды?'], ['Reading', 'Waiting for the bus in winter', 'Book fairs'], 1, ['«I hate waiting for the bus in winter».', '«I hate waiting for the bus in winter».']),
    ],
    canDo: ['Я могу рассказать о хобби, что мне нравится и не нравится, и пригласить друга.', 'Хоббиім, ұнайтын және ұнамайтын нәрселер туралы айтып, досымды шақыра аламын.'],
  },
  {
    id: 'a1-15', title: 'Review: A Letter to a New Friend', topic: ['Итог книги A1 · всё вместе', 'A1 кітабының қорытындысы · бәрі бірге'],
    text: [
      'Hi Sam! My name is Aruzhan and I am fifteen. I live in Pavlodar with my parents and my little brother. Our flat is small, but there is a balcony with a lot of flowers.',
      'I go to school every day except Sunday. I can speak Kazakh and Russian, and now I am learning English. I love reading and I sometimes play volleyball.',
      'Last summer I visited Burabay with my family. We swam in the lake and climbed a mountain. Where do you live? What do you like doing? Write soon!',
    ],
    words: [
      ['flat', 'квартира', 'пәтер'], ['little brother', 'младший брат', 'інім'], ['balcony', 'балкон', 'балкон'], ['flower', 'цветок', 'гүл'],
      ['except', 'кроме', '…-дан басқа'], ['learn', 'учить', 'үйрену'], ['volleyball', 'волейбол', 'волейбол'], ['last summer', 'прошлым летом', 'өткен жазда'],
      ['climb', 'подниматься, лезть', 'өрмелеу, шығу'], ['write soon', 'пиши скорее', 'тезірек жаз'],
    ],
    grammar: {
      title: ['Повторение: вся грамматика A1', 'Қайталау: A1 грамматикасы толық'],
      body: [
        'В письме Аружан есть почти вся грамматика книги. Найди в тексте:\n• {to be}: {I am fifteen}\n• {there is}: {there is a balcony}\n• Present Simple + частота: {I go… every day}, {I sometimes play}\n• Present Continuous: {now I am learning}\n• {can}: {I can speak}\n• {love + -ing}: {I love reading}\n• Past Simple: {I visited, we swam, climbed}\n• вопросы: {Where do you live? What do you like doing?}',
        'Аружанның хатында кітаптың барлық грамматикасы дерлік бар. Мәтіннен тап:\n• {to be}: {I am fifteen}\n• {there is}: {there is a balcony}\n• Present Simple + жиілік: {I go… every day}, {I sometimes play}\n• Present Continuous: {now I am learning}\n• {can}: {I can speak}\n• {love + -ing}: {I love reading}\n• Past Simple: {I visited, we swam, climbed}\n• сұрақтар: {Where do you live? What do you like doing?}',
      ],
    },
    exercises: [
      ch(['Выбери форму', 'Түрін таңда'], ['am', 'is', 'are'], 0, ['I → am.', 'I → am.'], 'I ___ fifteen.'),
      ch(['Simple или Continuous?', 'Simple әлде Continuous?'], ['learn', 'am learning'], 1, ['Now → Continuous.', 'Now → Continuous.'], 'Now I ___ English.'),
      gap(['Past Simple', 'Past Simple'], 'Last summer we ___ (swim) in the lake.', ['swam'], ['Swim → swam (неправильный).', 'Swim → swam (бұрыс).']),
      ch(['Выбери предлог', 'Демеулікті таңда'], ['in', 'on', 'at'], 0, ['С городом — in.', 'Қаламен — in.'], 'I live ___ Pavlodar.'),
      ch(['Выбери вопрос', 'Сұрақты таңда'], ['What do you like doing?', 'What you like do?', 'What do you like do?'], 0, ['Do + like + -ing.', 'Do + like + -ing.']),
      gap(['Вставь can / can\'t', 'Can / can\'t қой'], 'I ___ speak Kazakh and Russian.', ['can'], ['Она говорит на двух языках.', 'Ол екі тілде сөйлейді.']),
      ch(['Что есть на балконе?', 'Балконда не бар?'], ['A bike', 'A lot of flowers', 'A table'], 1, ['«a balcony with a lot of flowers».', '«a balcony with a lot of flowers».']),
      ord(['Составь вопрос', 'Сұрақ құрастыр'], ['Where', 'do', 'you', 'live?'], ['Wh + do + you + verb.', 'Wh + do + you + verb.']),
    ],
    canDo: ['Я могу написать короткое письмо о себе, своей жизни и прошлых каникулах — это уровень A1.', 'Өзім, өмірім және өткен демалысым туралы қысқа хат жаза аламын — бұл A1 деңгейі.'],
  },
];
