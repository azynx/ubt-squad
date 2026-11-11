// Textbook A2, units 15–22: conditionals, phrasal verbs and tech, shopping and returns,
// a film plot with who/which and -ed/-ing, used to, airport and hotel, informal email, review.
import { ch, gap, ord } from '../build';
import type { TextbookUnit } from './types';

export const A2_UNITS_C: TextbookUnit[] = [
  {
    id: 'a2-15', title: 'If You Study Hard…', topic: ['Учёба и карьера · if (0 и 1)', 'Оқу мен мансап · if (0 және 1)'],
    text: [
      'If you heat ice, it melts. That\'s a fact. But exams are not so simple! My teacher always says: "If you study a little every day, you will pass easily."',
      'If I get 120 points in the ҰБТ, I will apply for a grant to study computer science. If I don\'t get a grant, I\'ll study in my city and work part-time.',
      'In the future I want to become a programmer. If I learn English well, I will be able to work for an international company.',
    ],
    words: [
      ['heat', 'нагревать', 'қыздыру'], ['melt', 'таять', 'еру'], ['fact', 'факт', 'дерек, факт'], ['pass (an exam)', 'сдать (экзамен)', '(емтихан) тапсыру'],
      ['points', 'баллы', 'балл, ұпай'], ['apply for', 'подавать заявку на', 'өтініш беру'], ['grant', 'грант', 'грант'], ['part-time', 'неполный рабочий день', 'толық емес жұмыс күні'],
      ['become', 'становиться', 'болу, айналу'], ['be able to', 'быть в состоянии', '…-ға мүмкіндігі болу'],
    ],
    grammar: {
      title: ['Условные предложения: Zero и First Conditional', 'Шартты сөйлемдер: Zero және First Conditional'],
      body: [
        '{Zero}: {If + Present Simple, Present Simple} — факты и законы, которые всегда верны: {If you heat ice, it melts.}\n{First}: {If + Present Simple, will + глагол} — реальное условие в будущем: {If you study every day, you will pass.}\nВАЖНО: после {if} будущее НЕ ставим: {If I get 120 points} (а не {If I will get}).\nМожно менять части местами: {You will pass if you study.} (без запятой)\nОтрицание: {If I don\'t get a grant, I\'ll work part-time.}',
        '{Zero}: {If + Present Simple, Present Simple} — әрқашан дұрыс фактілер: {If you heat ice, it melts.}\n{First}: {If + Present Simple, will + етістік} — болашақтағы нақты шарт: {If you study every day, you will pass.}\nМАҢЫЗДЫ: {if}-тен кейін келер шақ ҚОЙЫЛМАЙДЫ: {If I get 120 points} ({If I will get} емес).\nБөліктердің орнын ауыстыруға болады: {You will pass if you study.} (үтірсіз)\nБолымсыз: {If I don\'t get a grant, I\'ll work part-time.}',
      ],
      table: [['If + Present, Present (fact)', 'If you heat ice, it melts.'], ['If + Present, will + verb', 'If you study, you will pass.'], ['If + don\'t…, will…', 'If I don\'t get a grant, I\'ll work.'], ['will … if …', 'I\'ll call you if I have time.']],
      mistakes: [['If I will study, I will pass.', 'If I study, I will pass.'], ['If you heat ice, it will melts.', 'If you heat ice, it melts.'], ['If I won\'t get…', 'If I don\'t get…']],
    },
    exercises: [
      ch(['Выбери форму после if', 'If-тен кейінгі түрді таңда'], ['will study', 'study'], 1, ['После if — Present Simple.', 'If-тен кейін — Present Simple.'], 'If you ___ every day, you will pass.'),
      gap(['Вставь will-форму', 'Will түрін қой'], 'If I learn English well, I ___ able to work abroad.', ['will be', "'ll be"], ['Главная часть → will.', 'Басты бөлік → will.']),
      ch(['Это факт (Zero). Выбери', 'Бұл факт (Zero). Таңда'], ['If you heat ice, it melts.', 'If you heat ice, it will melt tomorrow.'], 0, ['Факт → Present + Present.', 'Факт → Present + Present.']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['If', 'I', "don't", 'get', 'a', 'grant,', "I'll", 'work', 'part-time.'], ['If + Present, will.', 'If + Present, will.']),
      ch(['Кем хочет стать автор?', 'Автор кім болғысы келеді?'], ['A teacher', 'A programmer', 'A doctor'], 1, ['«I want to become a programmer».', '«I want to become a programmer».']),
    ],
    canDo: ['Я могу говорить о реальных условиях и планах на учёбу и карьеру.', 'Нақты шарттар мен оқу, мансап жоспарлары туралы айта аламын.'],
  },
  {
    id: 'a2-16', title: 'Turn It On!', topic: ['Технологии · фразовые глаголы', 'Технология · фразалық етістіктер'],
    text: [
      'My grandmother got a new smartphone, and I helped her to set it up. First we turned it on and chose the language. Then we looked for her favourite app and downloaded it.',
      'She wanted to find out how to make video calls. "It\'s easy," I said. "Just tap here and wait for the person to pick up."',
      'At the end I told her: "Turn off the sound at night and charge the phone every evening." Now she sends me voice messages every day!',
    ],
    words: [
      ['set up', 'настроить', 'баптау, орнату'], ['turn on / off', 'включить / выключить', 'қосу / өшіру'], ['look for', 'искать', 'іздеу'], ['app', 'приложение', 'қосымша'],
      ['download', 'скачать', 'жүктеп алу'], ['find out', 'узнать', 'білу, анықтау'], ['video call', 'видеозвонок', 'бейнеқоңырау'], ['tap', 'нажать (на экран)', 'басу (экранды)'],
      ['pick up', 'взять трубку', 'тұтқаны көтеру'], ['charge', 'заряжать', 'зарядтау'],
    ],
    grammar: {
      title: ['Самые частые фразовые глаголы', 'Ең жиі фразалық етістіктер'],
      body: [
        'Фразовый глагол = глагол + маленькое слово, и смысл меняется: {look} (смотреть) → {look for} (искать).\nСамые частые на A2:\n• {turn on / off} — включить / выключить\n• {wake up} — проснуться, {get up} — встать\n• {look for} — искать, {find out} — узнать\n• {give up} — бросить, сдаться\n• {pick up} — поднять; взять трубку; забрать\n• {set up} — настроить\nМестоимение ставим в середину: {turn it on} (а не {turn on it}).',
        'Фразалық етістік = етістік + кішкентай сөз, мағынасы өзгереді: {look} (қарау) → {look for} (іздеу).\nA2-дегі ең жиілері:\n• {turn on / off} — қосу / өшіру\n• {wake up} — ояну, {get up} — тұру\n• {look for} — іздеу, {find out} — білу\n• {give up} — тастау, бас тарту\n• {pick up} — көтеру; тұтқаны алу; алып кету\n• {set up} — баптау\nЕсімдік ортаға қойылады: {turn it on} ({turn on it} емес).',
      ],
      table: [['turn on / off', 'Turn off the sound.'], ['look for', 'We looked for the app.'], ['find out', 'She wanted to find out how…'], ['turn it on (pronoun in the middle)', 'Turn it on!']],
      mistakes: [['Turn on it.', 'Turn it on.'], ['I\'m looking my phone.', 'I\'m looking for my phone.'], ['Find out it.', 'Find it out.']],
    },
    exercises: [
      ch(['Выбери фразовый глагол', 'Фразалық етістікті таңда'], ['look for', 'look at', 'look after'], 0, ['Искать → look for.', 'Іздеу → look for.'], 'We ___ her favourite app.'),
      ch(['Где верный порядок?', 'Қай рет дұрыс?'], ['Turn on it.', 'Turn it on.'], 1, ['Местоимение — в середину.', 'Есімдік — ортаға.']),
      gap(['Вставь слово', 'Сөзді қой'], 'Turn ___ the sound at night.', ['off'], ['Выключить звук — turn off.', 'Дыбысты өшіру — turn off.']),
      ch(['Что значит «find out»?', '«Find out» нені білдіреді?'], ['Узнать', 'Выйти', 'Найти снаружи'], 0, ['Find out = узнать.', 'Find out = білу.']),
      ch(['Что бабушка делает теперь каждый день?', 'Әже енді күнде не істейді?'], ['Plays games', 'Sends voice messages', 'Makes videos'], 1, ['«she sends me voice messages every day».', '«she sends me voice messages every day».']),
    ],
    canDo: ['Я могу объяснить, как пользоваться телефоном и приложением, с фразовыми глаголами.', 'Телефон мен қосымшаны қалай қолдану керегін фразалық етістіктермен түсіндіре аламын.'],
  },
  {
    id: 'a2-17', title: 'Can I Try This On?', topic: ['Покупки · размеры, примерочная, возврат', 'Сауда · өлшем, киім өлшеу бөлмесі, қайтару'],
    text: [
      'Shop assistant: Hello, can I help you? Me: Yes, I\'m looking for a jacket. Can I try this one on? Assistant: Of course. The fitting rooms are over there.',
      'Me: It\'s too small. Have you got it in a larger size? Assistant: Here\'s a medium. Me: This one fits perfectly. How much is it? Assistant: It\'s 25,000 tenge, but it\'s 20% off today.',
      'A week later I came back: "Excuse me, I\'d like to return this jacket. The zip is broken. Here\'s the receipt." "No problem. Would you like a refund or an exchange?"',
    ],
    words: [
      ['try on', 'примерить', 'киіп көру'], ['fitting room', 'примерочная', 'киім өлшеу бөлмесі'], ['size', 'размер', 'өлшем'], ['medium', 'средний (M)', 'орташа (M)'],
      ['fit', 'подходить по размеру', 'шақ келу'], ['20% off', 'скидка 20%', '20% жеңілдік'], ['return', 'вернуть', 'қайтару'], ['broken', 'сломанный', 'сынған'],
      ['receipt', 'чек', 'түбіртек, чек'], ['refund / exchange', 'возврат денег / обмен', 'ақшаны қайтару / айырбас'],
    ],
    grammar: {
      title: ['Вежливые фразы в магазине и one / ones', 'Дүкендегі сыпайы сөздер және one / ones'],
      body: [
        'Покупатель: {Can I try this on? Have you got it in a larger / smaller size? It fits. It doesn\'t fit. How much is it? Can I pay by card?}\nВозврат: {I\'d like to return this. It\'s broken. Here\'s the receipt.}\nПродавец: {Can I help you? Would you like a refund or an exchange?}\n{one / ones} заменяют уже названную вещь, чтобы не повторять: {Can I try this one on? I like the black ones.}\n{fit} — подходить по размеру, {suit} — идти (к лицу).',
        'Сатып алушы: {Can I try this on? Have you got it in a larger / smaller size? It fits. It doesn\'t fit. How much is it? Can I pay by card?}\nҚайтару: {I\'d like to return this. It\'s broken. Here\'s the receipt.}\nСатушы: {Can I help you? Would you like a refund or an exchange?}\n{one / ones} бұрын аталған затты алмастырады: {Can I try this one on? I like the black ones.}\n{fit} — өлшеміне сай келу, {suit} — жарасу.',
      ],
      table: [['Can I try … on?', 'Can I try this one on?'], ['Have you got it in a … size?', '…in a larger size?'], ['I\'d like to return…', 'I\'d like to return this jacket.'], ['refund / exchange', 'Would you like a refund?']],
      mistakes: [['Can I try on it?', 'Can I try it on?'], ['It is fit.', 'It fits.'], ['I want to give back money.', 'I\'d like a refund.']],
    },
    exercises: [
      ch(['Как попросить примерить?', 'Киіп көруді қалай сұрау керек?'], ['Can I try on it?', 'Can I try it on?'], 1, ['Try it on — местоимение в середине.', 'Try it on — есімдік ортада.']),
      gap(['Вставь слово', 'Сөзді қой'], 'Have you got it in a larger ___ ?', ['size'], ['Size — размер.', 'Size — өлшем.']),
      ch(['Почему вернули куртку?', 'Күртешені неге қайтарды?'], ['It was too big', 'The zip was broken', 'The colour was wrong'], 1, ['«The zip is broken».', '«The zip is broken».']),
      ch(['Сколько скидка?', 'Жеңілдік қанша?'], ['10%', '20%', '25%'], 1, ['«20% off today».', '«20% off today».']),
      ord(['Составь фразу для возврата', 'Қайтару сөйлемін құрастыр'], ["I'd", 'like', 'to', 'return', 'this', 'jacket.'], ['Вежливый возврат.', 'Сыпайы қайтару.']),
    ],
    canDo: ['Я могу примерить одежду, спросить размер и цену, вернуть или обменять товар.', 'Киім киіп көріп, өлшемі мен бағасын сұрап, тауарды қайтарып не айырбастай аламын.'],
  },
  {
    id: 'a2-18', title: 'A Film I Loved', topic: ['Кино · who / which / that, -ed / -ing', 'Кино · who / which / that, -ed / -ing'],
    text: [
      'Last weekend I watched a film called "The Last Signal". It\'s about a girl who lives in a small village in the mountains, which has no internet.',
      'One day she finds an old radio that still works. She hears a message from a boy who needs help. The middle of the film was a bit boring, but the ending was amazing — I was really surprised!',
      'I recommend it to everybody who likes stories about friendship. I was so excited after it that I couldn\'t sleep.',
    ],
    words: [
      ['film called…', 'фильм под названием…', '…деген фильм'], ['be about', 'быть о (сюжет)', 'туралы болу'], ['village', 'деревня', 'ауыл'], ['still', 'всё ещё', 'әлі де'],
      ['message', 'сообщение', 'хабарлама'], ['the ending', 'концовка', 'соңы'], ['surprised', 'удивлённый', 'таңданған'], ['recommend', 'советовать, рекомендовать', 'ұсыну'],
      ['friendship', 'дружба', 'достық'], ['excited', 'взволнованный, в восторге', 'толқыған, қуанған'],
    ],
    grammar: {
      title: ['Who / which / that и прилагательные -ed / -ing', 'Who / which / that және -ed / -ing сын есімдері'],
      body: [
        'Придаточное описывает, КАКОЙ человек или предмет:\n• {who} — для людей: {a girl who lives in a village}\n• {which} — для вещей и мест: {a village which has no internet}\n• {that} — для людей и вещей в разговоре: {an old radio that still works}\nКак пересказать фильм: {It\'s about… One day… Then… At the end… I recommend it to…} (в Present Simple!).\n{-ing} — каким был фильм: {boring, amazing, surprising, exciting}.\n{-ed} — что чувствовал я: {bored, amazed, surprised, excited}.',
        'Бағыныңқы сөйлем адамның немесе заттың ҚАНДАЙ екенін сипаттайды:\n• {who} — адамдар үшін: {a girl who lives in a village}\n• {which} — заттар мен орындар үшін: {a village which has no internet}\n• {that} — ауызекі тілде адам мен зат үшін: {an old radio that still works}\nФильмді қалай баяндау керек: {It\'s about… One day… Then… At the end… I recommend it to…} (Present Simple-да!).\n{-ing} — фильм қандай болды: {boring, amazing, surprising, exciting}.\n{-ed} — мен не сезіндім: {bored, amazed, surprised, excited}.',
      ],
      table: [['person + who', 'a boy who needs help'], ['thing / place + which / that', 'a radio that still works'], ['-ing = the thing', 'The film was boring.'], ['-ed = my feeling', 'I was bored.']],
      mistakes: [['a girl which lives…', 'a girl who lives…'], ['I was boring at the film.', 'I was bored. / The film was boring.'], ['It was about a girl. She lived… (retelling in Past)', 'It\'s about a girl who lives…']],
    },
    exercises: [
      ch(['Who или which?', 'Who әлде which?'], ['who', 'which'], 0, ['Девочка — человек → who.', 'Қыз — адам → who.'], "It's about a girl ___ lives in the mountains."),
      ch(['Who или which?', 'Who әлде which?'], ['who', 'which'], 1, ['Деревня — место → which.', 'Ауыл — орын → which.'], 'a village ___ has no internet'),
      ch(['-ed или -ing?', '-ed әлде -ing?'], ['bored', 'boring'], 1, ['Описываем фильм → boring.', 'Фильмді сипаттаймыз → boring.'], 'The middle of the film was a bit ___.'),
      ch(['-ed или -ing?', '-ed әлде -ing?'], ['surprised', 'surprising'], 0, ['Моё чувство → surprised.', 'Менің сезімім → surprised.'], 'I was really ___!'),
      ch(['Что нашла героиня?', 'Кейіпкер не тапты?'], ['A phone', 'An old radio', 'A letter'], 1, ['«she finds an old radio that still works».', '«she finds an old radio that still works».']),
    ],
    canDo: ['Я могу кратко пересказать сюжет фильма или книги и описать впечатления.', 'Фильмнің немесе кітаптың сюжетін қысқа баяндап, әсерімді айта аламын.'],
  },
  {
    id: 'a2-19', title: 'When I Was Little, I Used to…', topic: ['Детство · used to, mine / yours', 'Балалық шақ · used to, mine / yours'],
    text: [
      'When I was little, I used to live in my grandparents\' village. I used to wake up early and help my grandfather with the horses. I didn\'t use to like vegetables, but now I love them!',
      'My brother and I used to share a room. His bed was near the window and mine was near the door. We used to argue: "This toy is mine!" "No, it\'s yours, but I\'m playing with it!"',
      'Did you use to have a favourite toy? Whose was it before — yours or your sister\'s?',
    ],
    words: [
      ['little', 'маленький (о возрасте)', 'кішкентай'], ['used to', 'раньше (бывало)', 'бұрын … ететін'], ['vegetables', 'овощи', 'көкөністер'], ['share', 'делить', 'бөлісу'],
      ['argue', 'спорить', 'дауласу'], ['toy', 'игрушка', 'ойыншық'], ['mine', 'мой (без сущ.)', 'менікі'], ['yours', 'твой (без сущ.)', 'сенікі'],
      ['whose', 'чей', 'кімдікі'], ['favourite', 'любимый', 'сүйікті'],
    ],
    grammar: {
      title: ['Used to: привычки прошлого + mine / yours / whose', 'Used to: өткен әдеттер + mine / yours / whose'],
      body: [
        '{used to + глагол} — то, что было раньше регулярно, а сейчас уже нет: {I used to live in a village.}\nОтрицание и вопрос — через {did}, и тогда {use to} без {d}: {I didn\'t use to like vegetables. Did you use to have a toy?}\nПритяжательные без существительного: {mine, yours, his, hers, ours, theirs}: {This toy is mine.}\nСравни: {my bed} — {mine}.\n{Whose…?} — чей?: {Whose is it?} Ответ: {It\'s my sister\'s.}',
        '{used to + етістік} — бұрын тұрақты болған, қазір жоқ нәрсе: {I used to live in a village.}\nБолымсыз бен сұрақ — {did} арқылы, сонда {use to} {d}-сыз: {I didn\'t use to like vegetables. Did you use to have a toy?}\nЗат есімсіз тәуелдік есімдіктер: {mine, yours, his, hers, ours, theirs}: {This toy is mine.}\nСалыстыр: {my bed} — {mine}.\n{Whose…?} — кімдікі?: {Whose is it?} Жауап: {It\'s my sister\'s.}',
      ],
      table: [['used to + verb', 'I used to live in a village.'], ['didn\'t use to + verb', 'I didn\'t use to like vegetables.'], ['Did you use to…?', 'Did you use to have a toy?'], ['mine / yours / his / hers / ours / theirs', 'This toy is mine.']],
      mistakes: [['I use to live there. (past)', 'I used to live there.'], ['Did you used to…?', 'Did you use to…?'], ['This is mine toy.', 'This is my toy. / This toy is mine.']],
    },
    exercises: [
      gap(['Вставь used to', 'Used to қой'], 'I ___ to wake up early in the village.', ['used'], ['Used to — привычка в прошлом.', 'Used to — өткендегі әдет.']),
      ch(['Выбери вопрос', 'Сұрақты таңда'], ['Did you used to have a toy?', 'Did you use to have a toy?'], 1, ['После did — use без d.', 'Did-тен кейін — d-сыз use.']),
      ch(['My или mine?', 'My әлде mine?'], ['my', 'mine'], 1, ['Без существительного → mine.', 'Зат есімсіз → mine.'], 'His bed was near the window and ___ was near the door.'),
      gap(['Вставь вопросительное слово', 'Сұрау сөзін қой'], '___ is this bag? — It\'s Dana\'s.', ['Whose'], ['Чей → whose.', 'Кімдікі → whose.']),
      ch(['Что изменилось у автора?', 'Авторда не өзгерді?'], ['He stopped liking horses', 'He now loves vegetables', 'He moved to the village'], 1, ['«I didn\'t use to like vegetables, but now I love them».', '«I didn\'t use to like vegetables, but now I love them».']),
    ],
    canDo: ['Я могу рассказать о детстве и прошлых привычках и сказать, чьё что.', 'Балалық шағым мен бұрынғы әдеттерім туралы айтып, не кімдікі екенін айта аламын.'],
  },
  {
    id: 'a2-20', title: 'At the Airport and the Hotel', topic: ['Путешествие · регистрация, бронирование, Could you…?', 'Саяхат · тіркеу, брондау, Could you…?'],
    text: [
      'At check-in: "Good morning. Can I see your passport and ticket, please? Do you have any bags to check in?" "Just one suitcase." "Here is your boarding pass. Your gate is B12 and boarding starts at 9:40."',
      'Announcement: "Flight KC 851 to Istanbul is now boarding at gate B12. Passengers are requested to have their boarding passes ready."',
      'At the hotel: "Hello, I have a reservation for two nights under the name Seitkali." "Yes, a double room. Could you sign here, please?" "Could you tell me what time breakfast is?" "From seven to ten. Your room is on the fourth floor."',
    ],
    words: [
      ['check-in', 'регистрация', 'тіркелу'], ['passport', 'паспорт', 'төлқұжат'], ['suitcase', 'чемодан', 'шабадан'], ['boarding pass', 'посадочный талон', 'отырғызу талоны'],
      ['gate', 'выход на посадку', 'шығу есігі'], ['flight', 'рейс', 'рейс'], ['announcement', 'объявление', 'хабарландыру'], ['reservation', 'бронь', 'брондау'],
      ['double room', 'двухместный номер', 'екі орындық бөлме'], ['sign', 'подписать', 'қол қою'],
    ],
    grammar: {
      title: ['Вежливые просьбы: Could you…? / Could I…? / Could you tell me…?', 'Сыпайы өтініштер: Could you…? / Could I…? / Could you tell me…?'],
      body: [
        '{Could you + глагол…?} — вежливо попросить кого-то: {Could you sign here, please?}\n{Could I / Can I + глагол…?} — попросить для себя: {Could I have a window seat?}\nКосвенный вопрос ещё вежливее, и в нём прямой порядок слов: {Could you tell me what time breakfast is?} (а не {what time is breakfast}).\nВ аэропорту: {check in, boarding pass, gate, boarding starts at…, the flight is delayed / cancelled}.\nВ отеле: {I have a reservation under the name…; single / double room; check out}.',
        '{Could you + етістік…?} — біреуден сыпайы сұрау: {Could you sign here, please?}\n{Could I / Can I + етістік…?} — өзің үшін сұрау: {Could I have a window seat?}\nЖанама сұрақ одан да сыпайы, онда сөз тәртібі тура: {Could you tell me what time breakfast is?} ({what time is breakfast} емес).\nӘуежайда: {check in, boarding pass, gate, boarding starts at…, the flight is delayed / cancelled}.\nҚонақүйде: {I have a reservation under the name…; single / double room; check out}.',
      ],
      table: [['Could you + verb?', 'Could you sign here?'], ['Could I have…?', 'Could I have a window seat?'], ['Could you tell me + what time … is?', 'Could you tell me what time breakfast is?'], ['under the name…', 'a reservation under the name Seitkali']],
      mistakes: [['Could you tell me what time is breakfast?', 'Could you tell me what time breakfast is?'], ['Could you to sign?', 'Could you sign?'], ['I have reservation.', 'I have a reservation.']],
    },
    exercises: [
      ch(['Выбери вежливую просьбу', 'Сыпайы өтінішті таңда'], ['Sign here!', 'Could you sign here, please?'], 1, ['Could you… please — вежливо.', 'Could you… please — сыпайы.']),
      ch(['Где правильный порядок?', 'Қай рет дұрыс?'], ['Could you tell me what time breakfast is?', 'Could you tell me what time is breakfast?'], 0, ['В косвенном вопросе — прямой порядок.', 'Жанама сұрақта — тура тәртіп.']),
      gap(['Номер выхода (gate)', 'Шығу есігінің нөмірі (gate)'], 'The gate is ___.', ['B12', 'b12'], ['«Your gate is B12».', '«Your gate is B12».']),
      ch(['Во сколько начинается посадка?', 'Отырғызу нешеде басталады?'], ['9:00', '9:40', '10:00'], 1, ['«boarding starts at 9:40».', '«boarding starts at 9:40».']),
      ch(['На сколько ночей бронь?', 'Неше түнге брондалған?'], ['One', 'Two', 'Four'], 1, ['«a reservation for two nights».', '«a reservation for two nights».']),
    ],
    canDo: ['Я могу пройти регистрацию, понять объявление и заселиться в отель.', 'Тіркелуден өтіп, хабарландыруды түсініп, қонақүйге орналаса аламын.'],
  },
  {
    id: 'a2-21', title: 'An Email to a Friend', topic: ['Письмо · неформальный email, связки', 'Жазу · бейресми хат, байланыстырғыштар'],
    text: [
      'Hi Mira,\nHow are you? I\'m sorry I didn\'t write earlier — I\'ve been really busy because of the olympiad. Guess what? I came second in the regional English olympiad!',
      'First we wrote a long test, then we had an interview, and finally they announced the results. I was so nervous, although the teachers were very kind.',
      'Are you free next Saturday? I\'d love to celebrate. We could meet at the café near the park at four. Let me know!\nBest wishes,\nAidana',
    ],
    words: [
      ['earlier', 'раньше', 'ертерек'], ['busy', 'занят', 'бос емес'], ['because of', 'из-за', '…-ге байланысты'], ['Guess what?', 'Представляешь?', 'Білесің бе?'],
      ['came second', 'заняла второе место', 'екінші орын алды'], ['interview', 'собеседование', 'сұхбат'], ['announce', 'объявлять', 'жариялау'], ['nervous', 'нервный, волнуюсь', 'толқыған'],
      ['although', 'хотя', 'дегенмен, …-са да'], ['celebrate', 'праздновать', 'тойлау'],
    ],
    grammar: {
      title: ['Как написать неформальное письмо', 'Бейресми хатты қалай жазу керек'],
      body: [
        'Структура:\n• Начало: {Hi / Dear + имя,}\n• Вступление: {How are you? Thanks for your email. Sorry I didn\'t write earlier.}\n• Главная новость и детали.\n• Предложение / вопрос: {Are you free…? We could… Let me know!}\n• Конец: {Best wishes, / Love, / See you soon,} + имя.\nСвязки:\n• порядок: {First, … then, … after that, … finally}\n• причина и результат: {because, because of, so}\n• контраст: {but, although}',
        'Құрылымы:\n• Басы: {Hi / Dear + есім,}\n• Кіріспе: {How are you? Thanks for your email. Sorry I didn\'t write earlier.}\n• Басты жаңалық және детальдар.\n• Ұсыныс / сұрақ: {Are you free…? We could… Let me know!}\n• Соңы: {Best wishes, / Love, / See you soon,} + есім.\nБайланыстырғыштар:\n• рет: {First, … then, … after that, … finally}\n• себеп және нәтиже: {because, because of, so}\n• қарсылық: {but, although}',
      ],
      table: [['Hi + name,', 'Hi Mira,'], ['First… then… finally…', 'First we wrote a test…'], ['although + clause', 'although the teachers were kind'], ['Best wishes, + name', 'Best wishes, Aidana']],
      mistakes: [['Dear friend Mira!', 'Hi Mira,'], ['because the olympiad', 'because of the olympiad'], ['Although… but…', 'Although… (without but)']],
    },
    exercises: [
      ch(['Because или because of?', 'Because әлде because of?'], ['because', 'because of'], 1, ['Перед существительным → because of.', 'Зат есім алдында → because of.'], "I've been busy ___ the olympiad."),
      ch(['Какое место заняла Айдана?', 'Айдана қай орын алды?'], ['First', 'Second', 'Third'], 1, ['«I came second».', '«I came second».']),
      ord(['Расставь этапы', 'Кезеңдерді ретте'], ['First we wrote a test,', 'then we had an interview,', 'and finally they announced the results.'], ['First → then → finally.', 'First → then → finally.']),
      ch(['Как закончить неформальное письмо?', 'Бейресми хатты қалай аяқтау керек?'], ['Yours faithfully,', 'Best wishes,', 'To whom it may concern'], 1, ['Best wishes — для друга.', 'Best wishes — досқа.']),
      gap(['Где предлагает встретиться Айдана?', 'Айдана қайда кездесуді ұсынады?'], 'At the café near the ___ .', ['park'], ['«the café near the park».', '«the café near the park».']),
    ],
    canDo: ['Я могу написать другу письмо о новостях с приглашением на встречу.', 'Досыма жаңалықтар мен кездесуге шақыруы бар хат жаза аламын.'],
  },
  {
    id: 'a2-22', title: 'Review: My Summer Plans', topic: ['Итог книги A2 · всё вместе', 'A2 кітабының қорытындысы · бәрі бірге'],
    text: [
      'This school year has been the hardest but the most interesting so far. I\'ve passed all my exams, and I\'ve just finished a project about the Aral Sea.',
      'This summer I\'m flying to Istanbul with my family on the 5th of July — we booked the tickets in March. I\'m going to practise my English there, and if the weather is good, we\'ll take a boat trip.',
      'When I was younger, I used to be shy and I didn\'t like speaking English. Now I enjoy talking to new people. My advice? You should try a little every day and never give up!',
    ],
    words: [
      ['so far', 'до сих пор, пока что', 'әзірге'], ['project', 'проект', 'жоба'], ['boat trip', 'прогулка на лодке', 'қайықпен серуен'], ['shy', 'застенчивый', 'ұялшақ'],
      ['advice', 'совет', 'кеңес'], ['school year', 'учебный год', 'оқу жылы'], ['hardest', 'самый трудный', 'ең қиын'], ['practise', 'практиковать', 'жаттығу'],
      ['talk to', 'разговаривать с', 'сөйлесу'], ['never give up', 'никогда не сдавайся', 'ешқашан берілме'],
    ],
    grammar: {
      title: ['Повторение: вся грамматика A2 в одном тексте', 'Қайталау: бір мәтінде A2 грамматикасы толық'],
      body: [
        'Найди в тексте:\n• Present Perfect: {has been, I\'ve passed, I\'ve just finished}\n• превосходная степень: {the hardest, the most interesting}\n• три формы будущего: {I\'m flying} (договорённость), {I\'m going to practise} (намерение), {we\'ll take} (в условии)\n• First Conditional: {if the weather is good, we\'ll…}\n• used to: {I used to be shy}\n• -ing после глагола: {I enjoy talking}\n• совет: {You should try}\n• фразовый глагол: {give up}',
        'Мәтіннен тап:\n• Present Perfect: {has been, I\'ve passed, I\'ve just finished}\n• күшейтпелі шырай: {the hardest, the most interesting}\n• келер шақтың үш түрі: {I\'m flying} (келісім), {I\'m going to practise} (ниет), {we\'ll take} (шартта)\n• First Conditional: {if the weather is good, we\'ll…}\n• used to: {I used to be shy}\n• етістіктен кейінгі -ing: {I enjoy talking}\n• кеңес: {You should try}\n• фразалық етістік: {give up}',
      ],
    },
    exercises: [
      ch(['Какая форма будущего? «I\'m flying… we booked the tickets»', 'Келер шақтың қай түрі? «I\'m flying… we booked the tickets»'], ['Arrangement (Present Continuous)', 'Prediction (will)', 'Fact (Present Simple)'], 0, ['Билеты куплены → договорённость.', 'Билеттер алынған → келісім.']),
      gap(['Поставь глагол', 'Етістікті қой'], 'If the weather ___ (be) good, we will take a boat trip.', ['is'], ['После if — Present Simple.', 'If-тен кейін — Present Simple.']),
      ch(['Выбери верное', 'Дұрысын таңда'], ['I used to be shy.', 'I use to be shy. (о прошлом)'], 0, ['Прошлая привычка → used to.', 'Өткен әдет → used to.']),
      ch(['-ing или to?', '-ing әлде to?'], ['talking', 'to talk'], 0, ['Enjoy + -ing.', 'Enjoy + -ing.'], 'Now I enjoy ___ to new people.'),
      ch(['Когда семья летит в Стамбул?', 'Отбасы Ыстамбұлға қашан ұшады?'], ['In March', 'On the 5th of July', 'In August'], 1, ['«on the 5th of July».', '«on the 5th of July».']),
      gap(['Present Perfect с just', 'Just бар Present Perfect'], "I've just ___ (finish) a project.", ['finished'], ['Have + just + V3.', 'Have + just + V3.']),
    ],
    canDo: ['Я могу рассказать об учебном годе, планах на лето и своём опыте — это уровень A2.', 'Оқу жылы, жазғы жоспарлар және тәжірибем туралы айта аламын — бұл A2 деңгейі.'],
  },
];
