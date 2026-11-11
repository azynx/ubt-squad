// Textbook A1, units 16–21: numbers and prices, the café, jobs and articles, plans with
// "going to", everyday signs and messages, forms and a short text about yourself.
import { ch, gap, ord } from '../build';
import type { TextbookUnit } from './types';

export const A1_UNITS_C: TextbookUnit[] = [
  {
    id: 'a1-16', title: 'Numbers, Time and Prices', topic: ['Числа, время, цены, алфавит', 'Сандар, уақыт, баға, әліпби'],
    text: [
      'The train to Almaty leaves at quarter past nine and arrives at half past six in the evening. A ticket costs eight thousand five hundred tenge.',
      'My phone number is eight seven zero one, two three four, fifty-six, seventy-eight. My name is Aliya, that\'s A-L-I-Y-A.',
      'My birthday is on the third of March. There are about one hundred and twenty students in my year at school.',
    ],
    words: [
      ['quarter past', 'четверть (после часа)', 'ширек өткенде'], ['half past', 'половина (после часа)', 'жарымы өткенде'], ['quarter to', 'без четверти', 'ширегі қалғанда'],
      ['leave', 'отправляться, уходить', 'кету, жүріп кету'], ['arrive', 'прибывать', 'келу, жету'], ['ticket', 'билет', 'билет'], ['cost', 'стоить', 'тұру (баға)'],
      ['thousand', 'тысяча', 'мың'], ['hundred', 'сто', 'жүз'], ['third', 'третий', 'үшінші'],
    ],
    grammar: {
      title: ['Числа, время, даты и цены', 'Сандар, уақыт, даталар және баға'],
      body: [
        'Числа: {13 thirteen — 30 thirty} (ударение разное!), {100 a hundred}, {125 one hundred and twenty-five}, {1,000 a thousand}, {2,500 two thousand five hundred}.\nВремя:\n• {9:15} — {quarter past nine}\n• {9:30} — {half past nine}\n• {9:45} — {quarter to ten}\n• {9:05} — {five past nine}, {9:50} — {ten to ten}\nДаты — порядковые числа: {the first, second, third, fourth… twenty-first}: {on the third of March}.\nЦены: {How much is it? — It\'s 500 tenge.} {£4.50} читается {four pounds fifty}.\nТелефоны читают по цифре: {0} = {oh / zero}.',
        'Сандар: {13 thirteen — 30 thirty} (екпіні әртүрлі!), {100 a hundred}, {125 one hundred and twenty-five}, {1,000 a thousand}, {2,500 two thousand five hundred}.\nУақыт:\n• {9:15} — {quarter past nine}\n• {9:30} — {half past nine}\n• {9:45} — {quarter to ten}\n• {9:05} — {five past nine}, {9:50} — {ten to ten}\nДаталар — реттік сандар: {the first, second, third, fourth… twenty-first}: {on the third of March}.\nБаға: {How much is it? — It\'s 500 tenge.} {£4.50} — {four pounds fifty} деп оқылады.\nТелефонды цифрлап оқиды: {0} = {oh / zero}.',
      ],
      table: [['9:15 / 9:30 / 9:45', 'quarter past nine / half past nine / quarter to ten'], ['1st / 2nd / 3rd / 4th', 'first / second / third / fourth'], ['125', 'one hundred and twenty-five'], ['How much is…?', 'How much is the ticket?']],
      mistakes: [['on three March', 'on the third of March'], ['half nine past', 'half past nine'], ['one hundred twenty', 'one hundred and twenty']],
    },
    exercises: [
      ch(['Как сказать 9:45?', '9:45 қалай айтылады?'], ['quarter past nine', 'quarter to ten', 'half past nine'], 1, ['До десяти осталось 15 минут → quarter to ten.', 'Онға 15 минут қалды → quarter to ten.']),
      ch(['Когда отправляется поезд?', 'Пойыз қашан жүреді?'], ['9:15', '9:30', '6:30'], 0, ['«leaves at quarter past nine».', '«leaves at quarter past nine».']),
      gap(['Сколько стоит билет? (цифрами)', 'Билет қанша тұрады? (цифрмен)'], 'A ticket costs ___ tenge.', ['8500', '8,500', 'eight thousand five hundred'], ['Eight thousand five hundred = 8 500.', 'Eight thousand five hundred = 8 500.']),
      gap(['Напиши порядковое число', 'Реттік санды жаз'], 'My birthday is on the ___ of March. (3)', ['third', '3rd'], ['3 → third.', '3 → third.']),
      gap(['Как пишется имя? (по буквам в тексте)', 'Есім қалай жазылады? (мәтіндегі әріптер)'], 'Her name is ___.', ['Aliya'], ['A-L-I-Y-A.', 'A-L-I-Y-A.']),
      ch(['Как спросить цену?', 'Бағаны қалай сұрау керек?'], ['How many is it?', 'How much is it?', 'What cost it?'], 1, ['Цена → How much.', 'Баға → How much.']),
    ],
    canDo: ['Я могу назвать время, дату, цену и телефон и продиктовать имя по буквам.', 'Уақытты, датаны, бағаны, телефонды айтып, есімді әріптеп айта аламын.'],
  },
  {
    id: 'a1-17', title: 'At the Café', topic: ['В кафе · I\'d like, Can I have…?', 'Кафеде · I\'d like, Can I have…?'],
    text: [
      'Waiter: Hello! Are you ready to order? Customer: Yes, I\'d like a chicken sandwich and a salad, please.',
      'Waiter: Anything to drink? Customer: Can I have an orange juice? And a cup of tea for my friend, please.',
      'Customer: How much is that? Waiter: That\'s three thousand two hundred tenge. Customer: Here you are. Thank you!',
    ],
    words: [
      ['waiter', 'официант', 'даяшы'], ['ready', 'готов', 'дайын'], ['order', 'заказывать; заказ', 'тапсырыс беру'], ['chicken', 'курица', 'тауық еті'],
      ['sandwich', 'бутерброд, сэндвич', 'сэндвич'], ['salad', 'салат', 'салат'], ['drink', 'напиток; пить', 'сусын; ішу'], ['orange juice', 'апельсиновый сок', 'апельсин шырыны'],
      ['a cup of tea', 'чашка чая', 'бір кесе шай'], ['Here you are.', 'Вот, пожалуйста (передавая)', 'Мінеки, алыңыз'],
    ],
    grammar: {
      title: ['Как вежливо заказать и спросить цену', 'Сыпайы тапсырыс беру және баға сұрау'],
      body: [
        'Заказ: {I\'d like…, please.} или {Can I have…, please?} Это вежливее, чем {I want…}.\nПредложение официанта: {Would you like…? Anything to drink? Anything else?}\nОтвет: {Yes, please. / No, thank you.}\nЦена: {How much is it / that?} → {That\'s… tenge.}\nПередавая деньги: {Here you are.}\nМеню: {starters, main courses, desserts, drinks}.',
        'Тапсырыс: {I\'d like…, please.} немесе {Can I have…, please?} Бұл {I want…}-тан сыпайырақ.\nДаяшының ұсынысы: {Would you like…? Anything to drink? Anything else?}\nЖауап: {Yes, please. / No, thank you.}\nБаға: {How much is it / that?} → {That\'s… tenge.}\nАқша бергенде: {Here you are.}\nМәзір: {starters, main courses, desserts, drinks}.',
      ],
      table: [['I\'d like + noun, please.', 'I\'d like a salad, please.'], ['Can I have + noun?', 'Can I have a tea?'], ['Would you like…?', 'Would you like anything else?'], ['How much is that?', 'That\'s 3,200 tenge.']],
      mistakes: [['I want sandwich.', 'I\'d like a sandwich, please.'], ['Can I have a orange juice?', 'Can I have an orange juice?'], ['How many is it?', 'How much is it?']],
    },
    exercises: [
      ch(['Как вежливо заказать?', 'Сыпайы қалай тапсырыс беру керек?'], ['I want a salad.', "I'd like a salad, please.", 'Give salad.'], 1, ['I\'d like… please — вежливо.', 'I\'d like… please — сыпайы.']),
      gap(['A или an?', 'A әлде an?'], 'Can I have ___ orange juice?', ['an'], ['Orange — с гласного звука.', 'Orange — дауыстыдан басталады.']),
      ch(['Что сказать, передавая деньги?', 'Ақша бергенде не айту керек?'], ['Here you are.', 'You are welcome.', 'Excuse me.'], 0, ['Here you are — вот, пожалуйста.', 'Here you are — мінеки.']),
      gap(['Сколько стоит заказ? (цифрами)', 'Тапсырыс қанша тұрады? (цифрмен)'], 'That\'s ___ tenge.', ['3200', '3,200', 'three thousand two hundred'], ['Three thousand two hundred.', 'Three thousand two hundred.']),
      ord(['Составь вопрос официанта', 'Даяшының сұрағын құрастыр'], ['Are', 'you', 'ready', 'to', 'order?'], ['Ready to order — готовы заказать.', 'Ready to order — тапсырыс беруге дайын.']),
    ],
    canDo: ['Я могу заказать еду и напитки в кафе и спросить, сколько это стоит.', 'Кафеде тамақ пен сусынға тапсырыс беріп, бағасын сұрай аламын.'],
  },
  {
    id: 'a1-18', title: 'What Does Your Mother Do?', topic: ['Профессии · a / an / the', 'Мамандықтар · a / an / the'],
    text: [
      'My mother is an engineer. She works for a big company. The company builds bridges.',
      'My father is a driver. He drives a bus in the city. The bus is red and very old!',
      'My aunt is a nurse at the hospital near our house. I want to be a doctor, because I like helping people.',
    ],
    words: [
      ['engineer', 'инженер', 'инженер'], ['company', 'компания', 'компания'], ['build', 'строить', 'салу'], ['driver', 'водитель', 'жүргізуші'],
      ['nurse', 'медсестра', 'мейірбике'], ['aunt', 'тётя', 'апай, тәте'], ['doctor', 'врач', 'дәрігер'], ['want to be', 'хотеть стать', 'болғысы келу'],
      ['help people', 'помогать людям', 'адамдарға көмектесу'], ['What do you do?', 'Кем ты работаешь?', 'Кім болып жұмыс істейсің?'],
    ],
    grammar: {
      title: ['Артикли a / an / the', 'A / an / the артикльдері'],
      body: [
        '{a / an} — «один из многих», когда предмет упоминается впервые или не важно какой:\n• профессии: {She is an engineer. He is a driver.}\n• первое упоминание: {He drives a bus.}\n{the} — «тот самый», конкретный, уже знакомый:\n• второе упоминание: {The bus is red.}\n• единственный в ситуации: {the hospital near our house}, {the sun}\nБез артикля: имена, города, языки и общие понятия во множественном числе: {I like helping people.}\nВопрос о профессии: {What do you do? / What does she do?}',
        '{a / an} — «көптің бірі», зат алғаш аталғанда немесе қайсысы маңызды болмаса:\n• мамандықтар: {She is an engineer. He is a driver.}\n• алғаш аталуы: {He drives a bus.}\n{the} — «нақ сол», нақты, белгілі зат:\n• екінші рет аталуы: {The bus is red.}\n• жағдайда жалғыз: {the hospital near our house}, {the sun}\nАртикльсіз: есімдер, қалалар, тілдер және көпше түрдегі жалпы ұғымдар: {I like helping people.}\nМамандық туралы сұрақ: {What do you do? / What does she do?}',
      ],
      table: [['a / an + job', 'She is an engineer.'], ['a + first mention', 'He drives a bus.'], ['the + second mention', 'The bus is red.'], ['no article + name / city', 'I live in Astana.']],
      mistakes: [['She is engineer.', 'She is an engineer.'], ['I live in the Astana.', 'I live in Astana.'], ['He drives a bus. A bus is red.', 'He drives a bus. The bus is red.']],
    },
    exercises: [
      ch(['Выбери артикль', 'Артикльді таңда'], ['a', 'an', 'the'], 1, ['Профессия + гласный звук → an.', 'Мамандық + дауысты дыбыс → an.'], 'My mother is ___ engineer.'),
      ch(['Выбери артикль', 'Артикльді таңда'], ['a', 'an', 'the'], 2, ['Автобус уже упомянут → the.', 'Автобус бұрын аталды → the.'], 'He drives a bus. ___ bus is red.'),
      ch(['Где ошибка?', 'Қате қайда?'], ['He is a driver.', 'He is driver.'], 1, ['Перед профессией нужен a / an.', 'Мамандық алдында a / an керек.']),
      gap(['Вставь слово из текста', 'Мәтіндегі сөзді қой'], 'My aunt is a ___ at the hospital.', ['nurse'], ['Nurse — медсестра.', 'Nurse — мейірбике.']),
      ord(['Спроси о профессии', 'Мамандық туралы сұра'], ['What', 'does', 'your', 'mother', 'do?'], ['What does she do? — кем она работает.', 'What does she do? — ол кім болып істейді.']),
    ],
    canDo: ['Я могу рассказать о профессиях и правильно поставить a / an / the.', 'Мамандықтар туралы айтып, a / an / the дұрыс қоя аламын.'],
  },
  {
    id: 'a1-19', title: 'This Weekend I\'m Going to…', topic: ['Планы и погода · be going to', 'Жоспар мен ауа райы · be going to'],
    text: [
      'The weather forecast says it is going to be sunny and hot on Saturday, but on Sunday it is going to rain.',
      'So on Saturday my friends and I are going to have a picnic by the river. I\'m going to take some sandwiches.',
      'On Sunday I\'m not going to go out. I\'m going to stay at home and study for my test. What are you going to do?',
    ],
    words: [
      ['weather forecast', 'прогноз погоды', 'ауа райы болжамы'], ['sunny', 'солнечный', 'шуақты'], ['hot', 'жаркий', 'ыстық'], ['rain', 'дождь; идёт дождь', 'жаңбыр; жаңбыр жауу'],
      ['picnic', 'пикник', 'пикник'], ['cold', 'холодный', 'суық'], ['windy', 'ветреный', 'желді'], ['cloudy', 'облачный', 'бұлтты'], ['snow', 'снег', 'қар'], ['plan', 'план', 'жоспар'],
    ],
    grammar: {
      title: ['Be going to: планы и прогнозы', 'Be going to: жоспарлар мен болжамдар'],
      body: [
        '{am / is / are + going to + глагол} — для планов, которые уже решены: {I\'m going to study.}\nИ для прогнозов по признакам: {Look at the clouds! It\'s going to rain.}\nОтрицание: {I\'m not going to go out.}\nВопрос: {What are you going to do?}\nПогода: {It\'s sunny / hot / cold / windy / cloudy. It\'s raining / snowing.}',
        '{am / is / are + going to + етістік} — шешіліп қойған жоспарлар үшін: {I\'m going to study.}\nБелгілерге қарап болжау үшін де: {Look at the clouds! It\'s going to rain.}\nБолымсыз: {I\'m not going to go out.}\nСұрақ: {What are you going to do?}\nАуа райы: {It\'s sunny / hot / cold / windy / cloudy. It\'s raining / snowing.}',
      ],
      table: [['I\'m going to + verb', 'I\'m going to stay at home.'], ['He / She is going to', 'She\'s going to visit us.'], ['I\'m not going to', 'I\'m not going to go out.'], ['What are you going to do?', 'Are you going to come?']],
      mistakes: [['I going to study.', 'I\'m going to study.'], ['She is going to visits us.', 'She is going to visit us.'], ['It\'s going to raining.', 'It\'s going to rain.']],
    },
    exercises: [
      gap(['Вставь недостающее слово', 'Жетіспейтін сөзді қой'], "I'm going ___ take some sandwiches.", ['to'], ['Going to + глагол.', 'Going to + етістік.']),
      ch(['Какая погода будет в воскресенье?', 'Жексенбіде ауа райы қандай болады?'], ['Sunny', 'Rainy', 'Snowy'], 1, ['«on Sunday it is going to rain».', '«on Sunday it is going to rain».']),
      ch(['Где ошибка?', 'Қате қайда?'], ["We're going to have a picnic.", "We going to have a picnic."], 1, ['Нужен are: we\'re going to.', 'Are керек: we\'re going to.']),
      ord(['Составь вопрос', 'Сұрақ құрастыр'], ['What', 'are', 'you', 'going', 'to', 'do?'], ['What + are + you + going to + do.', 'What + are + you + going to + do.']),
      ch(['Как сказать «ветрено»?', '«Желді» қалай айтылады?'], ["It's windy.", "It's wind.", "It windy."], 0, ['It\'s + прилагательное: windy.', 'It\'s + сын есім: windy.']),
    ],
    canDo: ['Я могу рассказать о своих планах и описать погоду.', 'Жоспарларым туралы айтып, ауа райын сипаттай аламын.'],
  },
  {
    id: 'a1-20', title: 'Signs, Timetables and Messages', topic: ['Чтение в жизни · вывески, расписание, чат', 'Өмірдегі оқу · белгілер, кесте, чат'],
    text: [
      'SIGN 1: "CLOSED on Sundays. Open Mon–Sat 9:00–18:00."  SIGN 2: "No parking." SIGN 3: "Exit →" SIGN 4: "Please do not touch."',
      'BUS 12 TIMETABLE — City Centre: 7:30, 8:15, 9:00, then every 30 minutes until 21:00.',
      'Message from Dana: "Hi! Sorry, I\'m late. The bus didn\'t come. I\'m going to be at the café at 5:30, not 5. Can you wait? :)"',
    ],
    words: [
      ['closed', 'закрыто', 'жабық'], ['open', 'открыто', 'ашық'], ['parking', 'парковка', 'көлік тұрағы'], ['exit', 'выход', 'шығу'],
      ['touch', 'трогать', 'ұстау, қол тигізу'], ['timetable', 'расписание', 'кесте'], ['every 30 minutes', 'каждые 30 минут', 'әр 30 минут сайын'], ['until', 'до (времени)', 'дейін'],
      ['late', 'опоздавший, поздно', 'кешігу, кеш'], ['wait', 'ждать', 'күту'],
    ],
    grammar: {
      title: ['Как читать вывески, расписания и короткие сообщения', 'Белгілерді, кестелерді және қысқа хабарламаларды қалай оқу керек'],
      body: [
        'Вывески короткие и без лишних слов:\n• {No + -ing / noun} = запрещено: {No parking. No smoking.}\n• {Please do not…} = просьба не делать\n• {Mon–Sat} = с понедельника по субботу, {9:00–18:00} = с 9 до 18\nРасписания: {every 30 minutes} = каждые полчаса, {until 21:00} = до 21:00, {then} = потом.\nСообщения в чатах проще обычного текста: часто нет подлежащего ({Sorry, late!}), есть сокращения ({pls} = please, {u} = you, {thx} = thanks).',
        'Белгілер қысқа әрі артық сөзсіз:\n• {No + -ing / зат есім} = тыйым салынған: {No parking. No smoking.}\n• {Please do not…} = істемеуді сұрау\n• {Mon–Sat} = дүйсенбіден сенбіге дейін, {9:00–18:00} = 9-дан 18-ге дейін\nКестелер: {every 30 minutes} = әр жарты сағат сайын, {until 21:00} = 21:00-ге дейін, {then} = содан кейін.\nЧат хабарламалары қарапайым: көбіне бастауыш жоқ ({Sorry, late!}), қысқартулар бар ({pls} = please, {u} = you, {thx} = thanks).',
      ],
      table: [['No + noun / -ing', 'No parking.'], ['Mon–Sat', 'Monday to Saturday'], ['every 30 minutes', '9:00, 9:30, 10:00…'], ['pls / u / thx', 'please / you / thanks']],
    },
    exercises: [
      ch(['Можно ли прийти в магазин в воскресенье?', 'Дүкенге жексенбіде баруға бола ма?'], ['Yes', 'No'], 1, ['«CLOSED on Sundays».', '«CLOSED on Sundays».']),
      ch(['Что значит «No parking»?', '«No parking» нені білдіреді?'], ['Здесь можно парковаться', 'Парковаться нельзя', 'Парковка платная'], 1, ['No + noun = запрещено.', 'No + зат есім = тыйым.']),
      gap(['Когда идёт автобус после 9:00? (цифрами)', '9:00-ден кейін автобус қашан жүреді? (цифрмен)'], 'The next bus after 9:00 is at ___.', ['9:30', '9.30'], ['Every 30 minutes → 9:30.', 'Every 30 minutes → 9:30.']),
      gap(['Во сколько Дана будет в кафе?', 'Дана кафеде нешеде болады?'], 'Dana is going to be at the café at ___.', ['5:30', '5.30', 'half past five'], ['«at 5:30, not 5».', '«at 5:30, not 5».']),
      ch(['Почему Дана опаздывает?', 'Дана неге кешігіп жатыр?'], ['She was ill', "The bus didn't come", 'She was at work'], 1, ['«The bus didn\'t come».', '«The bus didn\'t come».']),
    ],
    canDo: ['Я могу понять вывеску, расписание автобуса и короткое сообщение в чате.', 'Белгіні, автобус кестесін және чаттағы қысқа хабарламаны түсіне аламын.'],
  },
  {
    id: 'a1-21', title: 'Filling In a Form', topic: ['Письмо · анкета и рассказ о себе', 'Жазу · сауалнама және өзің туралы мәтін'],
    text: [
      'HOTEL REGISTRATION FORM — First name: Daniyar. Surname: Omarov. Nationality: Kazakh. Date of birth: 14/07/2008. Address: 25 Abay Street, Almaty. Phone: +7 701 555 12 34.',
      'About me: My name is Daniyar and I am seventeen. I am from Almaty. I am a student at school number 25. I live with my parents and my sister. I like football and computer games. Next year I am going to study in Astana.',
    ],
    words: [
      ['form', 'анкета, бланк', 'сауалнама, бланк'], ['first name', 'имя', 'есім'], ['surname', 'фамилия', 'тегі'], ['nationality', 'национальность, гражданство', 'ұлты, азаматтығы'],
      ['date of birth', 'дата рождения', 'туған күні'], ['address', 'адрес', 'мекенжай'], ['street', 'улица', 'көше'], ['registration', 'регистрация', 'тіркеу'],
      ['fill in', 'заполнять', 'толтыру'], ['next year', 'в следующем году', 'келесі жылы'],
    ],
    grammar: {
      title: ['Анкета и короткий текст о себе (5–7 предложений)', 'Сауалнама және өзің туралы қысқа мәтін (5–7 сөйлем)'],
      body: [
        'В анкете: {First name} — имя, {Surname / Last name} — фамилия, {Nationality} — Kazakh (не Kazakhstan!), {Date of birth} — день / месяц / год, {Address} — сначала номер дома, потом улица и город: {25 Abay Street, Almaty}.\nПлан рассказа о себе:\n• 1. имя и возраст\n• 2. откуда ты\n• 3. учёба или работа\n• 4. семья\n• 5. что любишь\n• 6. план на будущее ({going to})\nКаждое предложение — одна мысль, начинай с {I}, {My}.',
        'Сауалнамада: {First name} — есім, {Surname / Last name} — тегі, {Nationality} — Kazakh (Kazakhstan емес!), {Date of birth} — күн / ай / жыл, {Address} — алдымен үй нөмірі, сосын көше мен қала: {25 Abay Street, Almaty}.\nӨзің туралы мәтін жоспары:\n• 1. есім және жас\n• 2. қайдан екенің\n• 3. оқу немесе жұмыс\n• 4. отбасы\n• 5. не ұнайды\n• 6. болашақ жоспар ({going to})\nӘр сөйлем — бір ой, {I}, {My}-дан баста.',
      ],
      table: [['First name / Surname', 'Daniyar / Omarov'], ['Nationality', 'Kazakh'], ['Date of birth', '14/07/2008'], ['Address', '25 Abay Street, Almaty']],
      mistakes: [['Nationality: Kazakhstan', 'Nationality: Kazakh'], ['Address: Almaty, Abay Street 25', 'Address: 25 Abay Street, Almaty'], ['I seventeen.', 'I am seventeen.']],
    },
    exercises: [
      ch(['Что писать в Nationality?', 'Nationality-ге не жазылады?'], ['Kazakhstan', 'Kazakh', 'Almaty'], 1, ['Национальность — прилагательное: Kazakh.', 'Ұлты — сын есім: Kazakh.']),
      gap(['Заполни: фамилия Данияра', 'Толтыр: Данияр тегі'], 'Surname: ___', ['Omarov'], ['Surname = фамилия.', 'Surname = тегі.']),
      ch(['Как правильно записать адрес?', 'Мекенжайды қалай дұрыс жазу керек?'], ['Almaty, street Abay 25', '25 Abay Street, Almaty'], 1, ['Номер → улица → город.', 'Нөмір → көше → қала.']),
      ord(['Собери предложение для рассказа о себе', 'Өзің туралы мәтінге сөйлем құрастыр'], ['Next', 'year', 'I', 'am', 'going', 'to', 'study', 'in', 'Astana.'], ['План на будущее — going to.', 'Болашақ жоспар — going to.']),
      ord(['Собери первое предложение', 'Бірінші сөйлемді құрастыр'], ['My', 'name', 'is', 'Daniyar', 'and', 'I', 'am', 'seventeen.'], ['Имя и возраст — начало рассказа.', 'Есім мен жас — мәтіннің басы.']),
      ch(['Сколько предложений в рассказе «About me»?', '«About me» мәтінінде неше сөйлем бар?'], ['4', '6', '10'], 1, ['6 предложений — в рамках A1 (5–7).', '6 сөйлем — A1 талабына сай (5–7).']),
    ],
    canDo: ['Я могу заполнить анкету в отеле или аэропорту и написать о себе 5–7 предложений.', 'Қонақүй немесе әуежай сауалнамасын толтырып, өзім туралы 5–7 сөйлем жаза аламын.'],
  },
];
