// Textbook B1, units 9–15: reported speech, modals of deduction, verb patterns,
// relative clauses and a review with contrast linkers. Written for this course.
import { ch, gap, ord } from '../build';
import type { TextbookUnit } from './types';

export const B1_UNITS_B: TextbookUnit[] = [
  {
    id: 'b1-9', title: 'What the Examiner Told Me', topic: ['Экзамен · косвенная речь: утверждения', 'Емтихан · төлеу сөз: хабарлы сөйлем'],
    text: [
      'After my first mock IELTS Speaking test, I asked the examiner for feedback. I wrote down everything she said.',
      'She said that my pronunciation was clear, but that I was speaking too fast. She told me that I had used some good words, for example "challenging" and "rewarding".',
      'Then she explained that my answers were too short. She said I should give a reason and an example every time. She also told me that I would get a higher band if I stopped saying "very good" and "very bad".',
      'Finally, she said that she had enjoyed our conversation. I told my mum that I was going to practise every day, and that\'s what I am doing now.',
    ],
    words: [
      ['mock test', 'пробный экзамен', 'сынақ емтихан'], ['feedback', 'обратная связь, отзыв', 'кері байланыс, пікір'], ['write down', 'записывать', 'жазып алу'], ['pronunciation', 'произношение', 'айтылым'],
      ['clear', 'чёткий, понятный', 'анық'], ['challenging', 'сложный, требующий усилий', 'күрделі, күш салуды қажет ететін'], ['rewarding', 'приносящий удовлетворение', 'қанағат сыйлайтын'], ['explain', 'объяснять', 'түсіндіру'],
      ['reason', 'причина', 'себеп'], ['band', 'балл IELTS', 'IELTS балы'],
    ],
    grammar: {
      title: ['Косвенная речь: как пересказать слова', 'Төлеу сөз: сөзді қалай жеткізу'],
      body: [
        'Когда пересказываем слова после {said / told}, время обычно «сдвигается назад»:\n• {"I am tired."} → {He said (that) he was tired.}\n• {"I\'m working."} → {He said he was working.}\n• {"I finished."} / {"I have finished."} → {He said he had finished.}\n• {"I will help."} → {She said she would help.}\n• {can → could}, {must → had to}\nМеняются местоимения и слова времени/места: {now → then}, {today → that day}, {tomorrow → the next day}, {yesterday → the day before}, {here → there}.\n{say} — без человека: {She said that…}; {tell} — с человеком: {She told me that…}',
        '{said / told}-дан кейін сөзді жеткізгенде шақ әдетте «артқа жылжиды»:\n• {"I am tired."} → {He said (that) he was tired.}\n• {"I\'m working."} → {He said he was working.}\n• {"I finished."} / {"I have finished."} → {He said he had finished.}\n• {"I will help."} → {She said she would help.}\n• {can → could}, {must → had to}\nЕсімдіктер мен уақыт/орын сөздері өзгереді: {now → then}, {today → that day}, {tomorrow → the next day}, {yesterday → the day before}, {here → there}.\n{say} — адамсыз: {She said that…}; {tell} — адаммен: {She told me that…}',
      ],
      table: [['am / is → was', '"I\'m busy." → He said he was busy.'], ['will → would', '"I\'ll call." → She said she would call.'], ['Past / Perfect → had + V3', '"I lost it." → He said he had lost it.'], ['say that / tell someone that', 'She told me that I was late.']],
      mistakes: [['She said me that I was late.', 'She told me that I was late.'], ['He told that he was tired.', 'He said that he was tired.'], ['She said she will come.', 'She said she would come.']],
    },
    exercises: [
      gap(['Перескажи', 'Жеткіз'], '"I am nervous." → She said that she ___ nervous.', ['was'], ['Am → was.', 'Am → was.']),
      gap(['Перескажи', 'Жеткіз'], '"I will help you." → He said that he ___ help me.', ['would'], ['Will → would.', 'Will → would.']),
      ch(['Say или tell?', 'Say әлде tell?'], ['said', 'told'], 1, ['Tell + человек (me).', 'Tell + адам (me).'], 'The examiner ___ me that my answers were too short.'),
      ch(['Что экзаменатор сказала о скорости речи?', 'Емтихан алушы сөйлеу жылдамдығы туралы не айтты?'], ['It was perfect', 'It was too fast', 'It was too slow'], 1, ['«…but that I was speaking too fast».', '«…but that I was speaking too fast».']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['She', 'said', 'that', 'she', 'had', 'enjoyed', 'our', 'conversation.'], ['"I enjoyed" → had enjoyed.', '"I enjoyed" → had enjoyed.']),
    ],
    canDo: ['Я могу пересказать, что мне сказали учитель, врач или экзаменатор.', 'Мұғалім, дәрігер не емтихан алушының айтқанын жеткізе аламын.'],
  },
  {
    id: 'b1-10', title: 'My University Interview', topic: ['Поступление · косвенные вопросы, просьбы, reporting verbs', 'Түсу · жанама сұрақтар, өтініштер, reporting verbs'],
    text: [
      'Last week I had an online interview for a foundation programme at a university in Malaysia. I was very nervous, but it went well.',
      'First the interviewer asked me why I had chosen that university. Then she asked whether I had ever studied abroad. I explained that I hadn\'t, but that I had attended an English summer camp.',
      'She wanted to know what I would do if I felt homesick. I said I would join a club and call my family every weekend. She also asked me to describe my biggest achievement.',
      'At the end she advised me to improve my writing score and reminded me to send my documents before 1 May. She promised to email me the results within two weeks.',
    ],
    words: [
      ['interview', 'собеседование', 'сұхбат'], ['foundation programme', 'подготовительная программа', 'дайындық бағдарламасы'], ['go well', 'пройти хорошо', 'жақсы өту'], ['whether', 'ли', '-ма, -ме (сұрақ)'],
      ['attend', 'посещать', 'қатысу'], ['homesick', 'тоскующий по дому', 'үйін сағынған'], ['achievement', 'достижение', 'жетістік'], ['advise', 'советовать', 'кеңес беру'],
      ['remind', 'напоминать', 'еске салу'], ['within', 'в течение', 'ішінде'],
    ],
    grammar: {
      title: ['Косвенные вопросы и reporting verbs', 'Жанама сұрақтар және reporting verbs'],
      body: [
        'Пересказывая вопрос, используем прямой порядок слов (без {do / did}) и сдвиг времени:\n• {"Why did you choose us?"} → {She asked me why I had chosen them.}\n• Вопрос да/нет → {if / whether}: {"Have you studied abroad?"} → {She asked whether I had studied abroad.}\nПросьбы и приказы → {ask / tell + someone + to + глагол}: {"Please describe…"} → {She asked me to describe…}; {"Don\'t be late."} → {He told me not to be late.}\nПолезные reporting verbs: {advise someone to…, remind someone to…, promise to…, offer to…, refuse to…, explain that…, agree to…}',
        'Сұрақты жеткізгенде тура сөз тәртібін ({do / did}-сыз) және шақ жылжуын қолданамыз:\n• {"Why did you choose us?"} → {She asked me why I had chosen them.}\n• Иә/жоқ сұрақ → {if / whether}: {"Have you studied abroad?"} → {She asked whether I had studied abroad.}\nӨтініш пен бұйрық → {ask / tell + someone + to + етістік}: {"Please describe…"} → {She asked me to describe…}; {"Don\'t be late."} → {He told me not to be late.}\nПайдалы reporting verbs: {advise someone to…, remind someone to…, promise to…, offer to…, refuse to…, explain that…, agree to…}',
      ],
      table: [['asked + wh- + subject + verb', 'She asked where I lived.'], ['asked + if / whether', 'He asked if I was ready.'], ['ask / tell + sb + to + verb', 'She asked me to wait.'], ['tell + sb + not to + verb', 'He told me not to worry.']],
      mistakes: [['She asked me where did I live.', 'She asked me where I lived.'], ['He asked me do I like it.', 'He asked me if I liked it.'], ['She told me don\'t be late.', 'She told me not to be late.']],
    },
    exercises: [
      ch(['Выбери косвенный вопрос', 'Жанама сұрақты таңда'], ['She asked where I lived.', 'She asked where did I live.'], 0, ['Прямой порядок, без did.', 'Тура тәртіп, did-сіз.']),
      gap(['If или whether', 'If әлде whether'], '"Are you ready?" → He asked me ___ I was ready.', ['if', 'whether'], ['Да/нет → if / whether.', 'Иә/жоқ → if / whether.']),
      ch(['Перескажи приказ', 'Бұйрықты жеткіз'], ['He told me not to be late.', "He told me don't be late."], 0, ['Tell + sb + not to.', 'Tell + sb + not to.'], '"Don\'t be late!"'),
      ch(['Что посоветовала интервьюер?', 'Сұхбат алушы не кеңес берді?'], ['Improve the writing score', 'Join a club', 'Call family every day'], 0, ['«she advised me to improve my writing score».', '«she advised me to improve my writing score».']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['She', 'reminded', 'me', 'to', 'send', 'my', 'documents.'], ['Remind + sb + to + глагол.', 'Remind + sb + to + етістік.']),
    ],
    canDo: ['Я могу рассказать о собеседовании: о чём спрашивали и что советовали.', 'Сұхбат туралы айта аламын: не сұрады және не кеңес берді.'],
  },
  {
    id: 'b1-11', title: 'The Mystery of the Empty Fridge', topic: ['Дом · модальные глаголы вероятности', 'Үй · ықтималдық модаль етістіктері'],
    text: [
      'When I came home on Saturday, the fridge was almost empty. Yesterday it had been full of food for my grandma\'s birthday.',
      '"It can\'t be the cat," I thought. "Cats don\'t eat salad." There were three dirty plates on the table, so it must be more than one person.',
      'My little brother was sleeping on the sofa with a smile on his face. He might know something. His phone was on the floor, and there were twelve messages from his football team. They could be the answer.',
      'Later my brother admitted everything: his team had won the match and he had invited them for a "small snack". Grandma\'s cake was safe — it was hidden at the neighbours\'. Mum must have known!',
    ],
    words: [
      ['mystery', 'загадка', 'жұмбақ'], ['almost', 'почти', 'дерлік'], ['full of', 'полный (чего-то)', '…-ға толы'], ['plate', 'тарелка', 'тарелка'],
      ['sofa', 'диван', 'диван'], ['admit', 'признаться', 'мойындау'], ['invite', 'приглашать', 'шақыру'], ['snack', 'перекус', 'жеңіл тамақ'],
      ['hidden', 'спрятанный', 'жасырылған'], ['safe', 'в безопасности', 'аман, қауіпсіз'],
    ],
    grammar: {
      title: ['must / might / could / can\'t: насколько я уверен', 'must / might / could / can\'t: қаншалықты сенімдімін'],
      body: [
        'Модальные глаголы помогают делать выводы:\n• {must} — я почти уверен, что ДА: {There are three plates, so it must be more than one person.}\n• {might / may / could} — возможно (50 %): {He might know something. They could be the answer.}\n• {can\'t} — я почти уверен, что НЕТ: {It can\'t be the cat.}\nО прошлом — {modal + have + V3}: {Mum must have known.} {He can\'t have eaten everything alone.} {They might have taken it.}\nВнимание: противоположность {must} в этом значении — {can\'t}, а не {mustn\'t}.',
        'Модаль етістіктер қорытынды жасауға көмектеседі:\n• {must} — ИӘ деп сенімдімін дерлік: {There are three plates, so it must be more than one person.}\n• {might / may / could} — мүмкін (50 %): {He might know something. They could be the answer.}\n• {can\'t} — ЖОҚ деп сенімдімін дерлік: {It can\'t be the cat.}\nӨткен туралы — {modal + have + V3}: {Mum must have known.} {He can\'t have eaten everything alone.} {They might have taken it.}\nНазар аудар: бұл мағынада {must}-тың қарамақарсысы — {can\'t}, {mustn\'t} емес.',
      ],
      table: [['must + verb (≈ 95 % yes)', 'She must be tired.'], ['might / may / could (≈ 50 %)', 'It might rain.'], ["can't + verb (≈ 95 % no)", "He can't be at home."], ['must / might / can\'t + have + V3', 'They must have left.']],
      mistakes: [["It mustn't be true. (вывод)", "It can't be true."], ['He must to be at work.', 'He must be at work.'], ['She must has forgotten.', 'She must have forgotten.']],
    },
    exercises: [
      ch(['Выбери модальный', 'Модальді таңда'], ['must', "can't", 'might'], 1, ['Почти уверен, что нет → can\'t.', 'Жоқ деп сенімдімін → can\'t.'], "It ___ be the cat — cats don't eat salad."),
      ch(['Выбери модальный', 'Модальді таңда'], ['must', "can't"], 0, ['Почти уверен, что да → must.', 'Иә деп сенімдімін → must.'], "She's been working for ten hours. She ___ be tired."),
      gap(['О прошлом', 'Өткен туралы'], 'Mum must ___ known about the party.', ['have'], ['Must + have + V3.', 'Must + have + V3.']),
      ch(['Кто съел еду?', 'Тамақты кім жеді?'], ['The cat', "The brother's football team", 'The neighbours'], 1, ['«he had invited them for a small snack».', '«he had invited them for a small snack».']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['He', 'might', 'know', 'something', 'about', 'it.'], ['Might + глагол без to.', 'Might + to-сыз етістік.']),
    ],
    canDo: ['Я могу делать выводы и предположения о настоящем и прошлом.', 'Қазіргі және өткен туралы қорытынды мен болжам жасай аламын.'],
  },
  {
    id: 'b1-12', title: 'Our Group Project Went Wrong', topic: ['Учёба · should have / could have / had to', 'Оқу · should have / could have / had to'],
    text: [
      'Our biology group project was due on Monday. There were four of us, and we had two weeks, so it should have been easy.',
      'But nobody wanted to be the leader. We should have divided the tasks on the first day. Instead, we kept saying "We\'ll do it later".',
      'On Sunday evening we realised we hadn\'t even chosen a topic. We had to work until 2 a.m. Aliya could have helped with the slides — she is brilliant at design — but she was at a wedding and nobody had told her about the meeting.',
      'Our presentation wasn\'t terrible, but it could have been much better. Next time we will make a plan, set deadlines and use a group chat. We shouldn\'t have left everything to the last minute.',
    ],
    words: [
      ['due', 'к сроку (сдать)', 'тапсыру мерзімі'], ['leader', 'лидер', 'көшбасшы'], ['divide tasks', 'распределить задачи', 'тапсырмаларды бөлу'], ['instead', 'вместо этого', 'оның орнына'],
      ['realise', 'понять', 'түсіну'], ['slides', 'слайды', 'слайдтар'], ['brilliant', 'блестящий, отличный', 'тамаша, керемет'], ['presentation', 'презентация', 'тұсаукесер, презентация'],
      ['set a deadline', 'установить срок', 'мерзім белгілеу'], ['the last minute', 'последний момент', 'соңғы сәт'],
    ],
    grammar: {
      title: ['Модальные о прошлом: should have, could have, had to', 'Өткен туралы модальдар: should have, could have, had to'],
      body: [
        '• {should have + V3} — нужно было сделать, но не сделали (критика, сожаление): {We should have divided the tasks.}\n• {shouldn\'t have + V3} — сделали, а не нужно было: {We shouldn\'t have left everything to the last minute.}\n• {could have + V3} — была возможность, но её не использовали: {Aliya could have helped.} {It could have been better.}\n• {had to + глагол} — пришлось (обязанность в прошлом): {We had to work until 2 a.m.}\n• {didn\'t have to + глагол} — не нужно было: {We didn\'t have to pay.}\nВ речи {should have} звучит как «шуд-ов».',
        '• {should have + V3} — істеу керек еді, бірақ істемедік (сын, өкініш): {We should have divided the tasks.}\n• {shouldn\'t have + V3} — істедік, бірақ керек емес еді: {We shouldn\'t have left everything to the last minute.}\n• {could have + V3} — мүмкіндік болды, бірақ пайдаланбадық: {Aliya could have helped.} {It could have been better.}\n• {had to + етістік} — тура келді (өткендегі міндет): {We had to work until 2 a.m.}\n• {didn\'t have to + етістік} — қажет болмады: {We didn\'t have to pay.}\nСөйлеуде {should have} «шуд-ов» болып естіледі.',
      ],
      table: [['should have + V3', 'You should have told me.'], ["shouldn't have + V3", "I shouldn't have eaten so much."], ['could have + V3', 'We could have won.'], ['had to / didn\'t have to', 'We had to wait for an hour.']],
      mistakes: [['We should divided the tasks.', 'We should have divided the tasks.'], ['I must have to work yesterday.', 'I had to work yesterday.'], ['You should have came.', 'You should have come.']],
    },
    exercises: [
      gap(['Критика о прошлом', 'Өткенге сын'], 'We should have ___ (make) a plan.', ['made'], ['Should have + V3: make → made.', 'Should have + V3: make → made.']),
      ch(['Выбери форму', 'Түрін таңда'], ['must', 'had to', 'should'], 1, ['Обязанность в прошлом → had to.', 'Өткендегі міндет → had to.'], 'We ___ work until 2 a.m. yesterday.'),
      ch(['Что значит?', 'Нені білдіреді?'], ['Она помогла', 'Она могла помочь, но не помогла', 'Она должна помочь'], 1, ['Could have + V3 = была возможность.', 'Could have + V3 = мүмкіндік болды.'], 'Aliya could have helped.'),
      ch(['Почему Алия не помогла?', 'Әлия неге көмектеспеді?'], ['She was ill', 'She was at a wedding and nobody told her', 'She refused'], 1, ['«she was at a wedding and nobody had told her».', '«she was at a wedding and nobody had told her».']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['We', "shouldn't", 'have', 'left', 'it', 'to', 'the', 'last', 'minute.'], ["Shouldn't have + V3.", "Shouldn't have + V3."]),
    ],
    canDo: ['Я могу критиковать прошлые решения и говорить, что можно было сделать иначе.', 'Өткен шешімдерді сынап, басқаша не істеуге болатынын айта аламын.'],
  },
  {
    id: 'b1-13', title: 'Stop Scrolling, Start Living', topic: ['Здоровье · герундий и инфинитив: разница смыслов', 'Денсаулық · герундий мен инфинитив: мағына айырмасы'],
    text: [
      'Last month I checked my screen time: seven hours a day! I decided to stop scrolling before bed. It was hard at first, because I remember checking my phone the second I opened my eyes, every single day.',
      'I tried putting my phone in another room at night, and it worked. I also tried to read a paper book every evening. I managed to finish two novels in a month.',
      'Of course, I sometimes forget to leave my phone outside. But I\'ll never forget feeling so tired every morning before this experiment.',
      'Yesterday, on my way to school, I stopped to talk to an old friend instead of looking at my screen. We talked for twenty minutes. I regret not doing this earlier.',
    ],
    words: [
      ['screen time', 'экранное время', 'экран уақыты'], ['scroll', 'листать ленту', 'лентаны айналдыру'], ['every single day', 'каждый божий день', 'күн сайын, бір күн қалдырмай'], ['manage to', 'суметь', 'үлгеру, қолынан келу'],
      ['novel', 'роман', 'роман'], ['experiment', 'эксперимент', 'тәжірибе'], ['on my way to', 'по дороге в', '…-ға бара жатып'], ['instead of', 'вместо', 'орнына'],
      ['regret', 'сожалеть', 'өкіну'], ['work (= succeed)', 'сработать', 'нәтиже беру'],
    ],
    grammar: {
      title: ['Глагол + -ing или to: меняется смысл', 'Етістік + -ing әлде to: мағына өзгереді'],
      body: [
        'После некоторых глаголов можно и {-ing}, и {to}, но смысл разный:\n• {stop + -ing} — прекратить: {I stopped scrolling.}; {stop + to} — остановиться, чтобы: {I stopped to talk to a friend.}\n• {remember / forget + -ing} — помнить/забыть, что было: {I remember checking my phone.}; {remember / forget + to} — не забыть сделать: {Remember to leave your phone outside.}\n• {try + -ing} — попробовать как эксперимент: {I tried putting my phone in another room.}; {try + to} — постараться (трудно): {I tried to read every evening.}\n• {regret + -ing} — жалеть о сделанном/несделанном: {I regret not doing this earlier.}\nТолько {-ing}: {enjoy, avoid, finish, mind, suggest}. Только {to}: {decide, manage, hope, plan, refuse, promise}.',
        'Кейбір етістіктерден кейін {-ing} те, {to} да болады, бірақ мағынасы әртүрлі:\n• {stop + -ing} — тоқтату: {I stopped scrolling.}; {stop + to} — … үшін тоқтау: {I stopped to talk to a friend.}\n• {remember / forget + -ing} — болғанды есте сақтау/ұмыту: {I remember checking my phone.}; {remember / forget + to} — істеуді ұмытпау: {Remember to leave your phone outside.}\n• {try + -ing} — тәжірибе ретінде байқап көру: {I tried putting my phone in another room.}; {try + to} — тырысу (қиын): {I tried to read every evening.}\n• {regret + -ing} — істегенге/істемегенге өкіну: {I regret not doing this earlier.}\nТек {-ing}: {enjoy, avoid, finish, mind, suggest}. Тек {to}: {decide, manage, hope, plan, refuse, promise}.',
      ],
      table: [['stop + -ing / stop + to', 'He stopped smoking. / He stopped to smoke.'], ['remember + -ing / + to', 'I remember meeting her. / Remember to call.'], ['try + -ing / + to', 'Try restarting it. / I tried to lift it.'], ['enjoy, avoid + -ing; decide, manage + to', 'I avoid eating late. I managed to finish.']],
      mistakes: [['I stopped to scroll. (= бросил)', 'I stopped scrolling.'], ["Don't forget locking the door.", "Don't forget to lock the door."], ['I managed finishing the book.', 'I managed to finish the book.']],
    },
    exercises: [
      ch(['Бросил курить', 'Темекіні тастады'], ['He stopped smoking.', 'He stopped to smoke.'], 0, ['Stop + -ing = прекратить.', 'Stop + -ing = тоқтату.']),
      ch(['Не забудь сделать', 'Істеуді ұмытпа'], ['Remember to turn off the light.', 'Remember turning off the light.'], 0, ['Remember + to = не забыть сделать.', 'Remember + to = істеуді ұмытпау.']),
      gap(['-ing или to?', '-ing әлде to?'], 'I managed ___ (finish) two novels.', ['to finish'], ['Manage + to.', 'Manage + to.']),
      ch(['Что помогло автору ночью?', 'Түнде авторға не көмектесті?'], ['Turning off Wi-Fi', 'Putting the phone in another room', 'Reading on the phone'], 1, ['«I tried putting my phone in another room at night, and it worked».', '«I tried putting my phone in another room at night, and it worked».']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['I', 'regret', 'not', 'doing', 'this', 'earlier.'], ['Regret + not + -ing.', 'Regret + not + -ing.']),
    ],
    canDo: ['Я понимаю и использую разницу между stop / remember / try + -ing и + to.', 'stop / remember / try + -ing пен + to арасындағы айырманы түсініп, қолдана аламын.'],
  },
  {
    id: 'b1-14', title: 'People Who Shaped Kazakhstan', topic: ['Культура · относительные придаточные', 'Мәдениет · анықтауыш бағыныңқы сөйлемдер'],
    text: [
      'Abai Kunanbayuly is the poet whose words every Kazakh student knows. He translated poems by Pushkin and Krylov into Kazakh, which helped many people discover Russian and European literature.',
      'Al-Farabi, who was born in the region of Otrar more than a thousand years ago, was a philosopher that wrote about music, logic and the ideal city. The national university in Almaty, where thousands of students study today, is named after him.',
      'Kanysh Satbayev was a geologist who studied the minerals of Central Kazakhstan. He became the first president of the Academy of Sciences of the Kazakh SSR.',
      'The book that I am reading now is about these three people. It shows that a country is built not only by rulers, but also by thinkers, writers and scientists.',
    ],
    words: [
      ['shape', 'формировать', 'қалыптастыру'], ['poet', 'поэт', 'ақын'], ['translate into', 'переводить на', '…-ға аудару'], ['literature', 'литература', 'әдебиет'],
      ['philosopher', 'философ', 'философ'], ['logic', 'логика', 'логика'], ['be named after', 'быть названным в честь', '… құрметіне аталу'], ['geologist', 'геолог', 'геолог'],
      ['minerals', 'полезные ископаемые', 'пайдалы қазбалар'], ['ruler', 'правитель', 'билеуші'],
    ],
    grammar: {
      title: ['who, which, that, whose, where', 'who, which, that, whose, where'],
      body: [
        'Относительные придаточные добавляют информацию о существительном:\n• {who} — люди: {a geologist who studied minerals}\n• {which} — вещи и животные: {poems which he translated}\n• {that} — люди и вещи (в разговоре): {the book that I am reading}\n• {whose} — чей: {the poet whose words everyone knows}\n• {where} — место: {the university where students study}\nDefining (без запятых) — нужна, чтобы понять, о ком речь: {The book that I\'m reading is about them.}\nNon-defining (с запятыми) — дополнительная информация; здесь нельзя {that}: {Al-Farabi, who was born near Otrar, …}\n{which} после запятой может относиться ко всему предложению: {He translated Pushkin, which helped many people.}',
        'Анықтауыш бағыныңқылар зат есім туралы ақпарат қосады:\n• {who} — адамдар: {a geologist who studied minerals}\n• {which} — заттар мен жануарлар: {poems which he translated}\n• {that} — адам да, зат та (ауызекі): {the book that I am reading}\n• {whose} — кімнің: {the poet whose words everyone knows}\n• {where} — орын: {the university where students study}\nDefining (үтірсіз) — кім туралы екенін түсіну үшін керек: {The book that I\'m reading is about them.}\nNon-defining (үтірмен) — қосымша ақпарат; мұнда {that} болмайды: {Al-Farabi, who was born near Otrar, …}\nҮтірден кейінгі {which} бүкіл сөйлемге қатысты болуы мүмкін: {He translated Pushkin, which helped many people.}',
      ],
      table: [['who / that — people', 'the man who lives next door'], ['which / that — things', 'the phone which I bought'], ['whose — possession', 'the girl whose bag was lost'], ['where — place', 'the city where I was born']],
      mistakes: [['The man which lives here…', 'The man who lives here…'], ['Abai, that was a poet, …', 'Abai, who was a poet, …'], ['The girl who her bag was lost…', 'The girl whose bag was lost…']],
    },
    exercises: [
      ch(['Выбери слово', 'Сөзді таңда'], ['who', 'whose', 'which'], 1, ['Чьи слова → whose.', 'Кімнің сөздері → whose.'], 'Abai is the poet ___ words every student knows.'),
      ch(['Выбери слово', 'Сөзді таңда'], ['which', 'where', 'who'], 1, ['Место → where.', 'Орын → where.'], 'This is the university ___ thousands of students study.'),
      ch(['Где ошибка?', 'Қате қайда?'], ['Al-Farabi, who was a philosopher, wrote about music.', 'Al-Farabi, that was a philosopher, wrote about music.'], 1, ['После запятой that нельзя.', 'Үтірден кейін that болмайды.']),
      ch(['Кем был Каныш Сатпаев?', 'Қаныш Сәтбаев кім болған?'], ['A poet', 'A geologist', 'A philosopher'], 1, ['«Kanysh Satbayev was a geologist».', '«Kanysh Satbayev was a geologist».']),
      gap(['Вставь слово', 'Сөзді қой'], 'The book ___ I am reading now is about these people.', ['that', 'which'], ['Вещь → that / which.', 'Зат → that / which.']),
    ],
    canDo: ['Я могу описывать людей, места и вещи длинными связными предложениями.', 'Адамдарды, жерлерді және заттарды ұзын байланысқан сөйлемдермен сипаттай аламын.'],
  },
  {
    id: 'b1-15', title: 'Review: "The Last Bus"', topic: ['Кино · рецензия, although / despite / however / whereas', 'Кино · рецензия, although / despite / however / whereas'],
    text: [
      'Our school film club has just finished its first short film, "The Last Bus", and I went to the premiere. Although the budget was tiny, the result is surprisingly strong.',
      'The plot is simple: a shy boy misses the last bus home and has to walk through the city at night. Despite the slow start, the tension grows with every scene. The dark aesthetic — empty streets, yellow lights, long silent shots — creates a lonely atmosphere.',
      'The main character\'s motivation is clear: he wants to prove to himself that he isn\'t afraid. However, some dialogue sounds unnatural, and the ending is a little too predictable.',
      'The first half is quiet and slow, whereas the second half is full of surprises. In spite of its weaknesses, I would recommend it to anyone who likes thoughtful films. My rating: 7 out of 10.',
    ],
    words: [
      ['premiere', 'премьера', 'премьера'], ['budget', 'бюджет', 'бюджет'], ['plot', 'сюжет', 'сюжет'], ['tension', 'напряжение', 'шиеленіс'],
      ['aesthetic', 'эстетика, стиль', 'эстетика, стиль'], ['atmosphere', 'атмосфера', 'атмосфера'], ['motivation', 'мотивация (героя)', 'уәж, мотивация'], ['predictable', 'предсказуемый', 'алдын ала болжауға болатын'],
      ['weakness', 'слабое место', 'әлсіз тұс'], ['thoughtful', 'вдумчивый, глубокий', 'терең ойлы'],
    ],
    grammar: {
      title: ['Контраст: although, despite, however, whereas', 'Қарама-қарсылық: although, despite, however, whereas'],
      body: [
        '• {although / even though} + предложение (подлежащее + глагол): {Although the budget was tiny, the film is strong.}\n• {despite / in spite of} + существительное или {-ing}: {Despite the slow start, …}, {In spite of being tired, I watched it.}\n• {However,} — в начале нового предложения, с запятой: {The acting is good. However, the ending is predictable.}\n• {whereas / while} — сравнение двух вещей: {The first half is slow, whereas the second half is exciting.}\nДля рецензии полезно: {The plot is…, The main character…, The atmosphere is…, I would recommend it to…, My rating is…}',
        '• {although / even though} + сөйлем (бастауыш + баяндауыш): {Although the budget was tiny, the film is strong.}\n• {despite / in spite of} + зат есім немесе {-ing}: {Despite the slow start, …}, {In spite of being tired, I watched it.}\n• {However,} — жаңа сөйлемнің басында, үтірмен: {The acting is good. However, the ending is predictable.}\n• {whereas / while} — екі нәрсені салыстыру: {The first half is slow, whereas the second half is exciting.}\nРецензияға пайдалы: {The plot is…, The main character…, The atmosphere is…, I would recommend it to…, My rating is…}',
      ],
      table: [['Although + clause', 'Although it rained, we went.'], ['Despite + noun / -ing', 'Despite the rain, we went.'], ['… . However, …', 'It was cheap. However, it broke.'], ['A, whereas B', 'I like tea, whereas my sister likes coffee.']],
      mistakes: [['Despite it was raining, we went.', 'Although it was raining, we went.'], ['Although the rain, we went.', 'Despite the rain, we went.'], ['In spite of I was tired…', 'In spite of being tired…']],
    },
    exercises: [
      ch(['Выбери связку', 'Байланыстырғышты таңда'], ['Although', 'Despite'], 1, ['Дальше существительное → despite.', 'Әрі қарай зат есім → despite.'], '___ the slow start, the film is exciting.'),
      ch(['Выбери связку', 'Байланыстырғышты таңда'], ['Although', 'In spite of'], 0, ['Дальше предложение → although.', 'Әрі қарай сөйлем → although.'], '___ the budget was tiny, the result is strong.'),
      gap(['Вставь связку сравнения', 'Салыстыру байланыстырғышын қой'], 'The first half is quiet, ___ the second half is full of surprises.', ['whereas', 'while'], ['Сравнение двух частей → whereas.', 'Екі бөлікті салыстыру → whereas.']),
      ch(['Что автору не понравилось?', 'Авторға не ұнамады?'], ['The music', 'Some dialogue and the ending', 'The atmosphere'], 1, ['«some dialogue sounds unnatural, and the ending is a little too predictable».', '«some dialogue sounds unnatural, and the ending is a little too predictable».']),
      ord(['Составь рекомендацию', 'Ұсынысты құрастыр'], ['I', 'would', 'recommend', 'it', 'to', 'anyone', 'who', 'likes', 'thrillers.'], ['Recommend it to + who.', 'Recommend it to + who.']),
    ],
    canDo: ['Я могу написать рецензию на фильм или книгу: сюжет, герой, атмосфера, плюсы и минусы.', 'Фильмге не кітапқа рецензия жаза аламын: сюжет, кейіпкер, атмосфера, артықшылықтар мен кемшіліктер.'],
  },
];
