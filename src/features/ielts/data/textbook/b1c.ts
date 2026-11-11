// Textbook B1, units 16–22: arguments and opinions, environment, phrasal verbs,
// complaints, describing a process, formal letters and a review. Written for this course.
import { ch, gap, ord } from '../build';
import type { TextbookUnit } from './types';

export const B1_UNITS_C: TextbookUnit[] = [
  {
    id: 'b1-16', title: 'Should Phones Be Banned at School?', topic: ['Мнение · эссе «за и против», связки', 'Пікір · «жақтау мен қарсы» эссесі, байланыстырғыштар'],
    text: [
      'Many schools around the world have banned smartphones in class. Some people believe this is the right decision, whereas others think it goes too far.',
      'On the one hand, phones are a serious distraction. Students check social media during lessons and, as a result, they remember less. Moreover, banning phones may reduce cyberbullying during the school day.',
      'On the other hand, phones can be useful learning tools. Students can look up words, use educational apps and contact their parents in an emergency. Therefore, a complete ban may not be the best solution.',
      'From my point of view, phones should be kept in bags during lessons but allowed during breaks. In this way, students can learn without distractions and still feel safe.',
    ],
    words: [
      ['ban', 'запрещать; запрет', 'тыйым салу; тыйым'], ['go too far', 'заходить слишком далеко', 'шектен шығу'], ['distraction', 'отвлечение', 'алаңдататын нәрсе'], ['as a result', 'в результате', 'нәтижесінде'],
      ['moreover', 'более того', 'оның үстіне'], ['reduce', 'уменьшать', 'азайту'], ['cyberbullying', 'кибербуллинг', 'кибербуллинг'], ['emergency', 'экстренный случай', 'төтенше жағдай'],
      ['therefore', 'поэтому', 'сондықтан'], ['from my point of view', 'с моей точки зрения', 'менің ойымша'],
    ],
    grammar: {
      title: ['Связки для аргументов и фразы мнения', 'Дәлелге арналған байланыстырғыштар және пікір фразалары'],
      body: [
        'Эссе «за и против» строится так: вступление → аргументы «за» → аргументы «против» → твоё мнение.\n• Добавить: {Moreover, Furthermore, In addition, Also}\n• Противопоставить: {On the one hand… On the other hand…, However, whereas}\n• Результат: {As a result, Therefore, so}\n• Пример: {For example, For instance, such as}\n• Мнение: {In my opinion, From my point of view, I strongly believe that…, I partly agree…}\n• Согласие/несогласие в разговоре: {I totally agree. That\'s a good point, but… I\'m not sure about that. I totally disagree with that.}\nСвязки с запятой ставим в начале предложения: {Therefore, a complete ban is not the answer.}',
        '«Жақтау мен қарсы» эссесі былай құрылады: кіріспе → «жақтайтын» дәлелдер → «қарсы» дәлелдер → өз пікірің.\n• Қосу: {Moreover, Furthermore, In addition, Also}\n• Қарсы қою: {On the one hand… On the other hand…, However, whereas}\n• Нәтиже: {As a result, Therefore, so}\n• Мысал: {For example, For instance, such as}\n• Пікір: {In my opinion, From my point of view, I strongly believe that…, I partly agree…}\n• Сөйлесудегі келісу/келіспеу: {I totally agree. That\'s a good point, but… I\'m not sure about that. I totally disagree with that.}\nҮтірлі байланыстырғыштарды сөйлем басына қоямыз: {Therefore, a complete ban is not the answer.}',
      ],
      table: [['Moreover, / In addition,', 'Moreover, it saves time.'], ['On the other hand,', 'On the other hand, it is expensive.'], ['As a result, / Therefore,', 'Therefore, I disagree.'], ['From my point of view,', 'From my point of view, it is fair.']],
      mistakes: [['On the other side, …', 'On the other hand, …'], ['In my opinion, I think that…', 'In my opinion, … / I think that…'], ['I am agree.', 'I agree.']],
    },
    exercises: [
      ch(['Выбери связку', 'Байланыстырғышты таңда'], ['Moreover', 'However', 'For example'], 1, ['Противопоставление → However.', 'Қарсы қою → However.'], 'Phones are distracting. ___, they can be useful for learning.'),
      ch(['Выбери связку', 'Байланыстырғышты таңда'], ['Therefore', 'Although'], 0, ['Вывод из сказанного → Therefore.', 'Айтылғаннан қорытынды → Therefore.'], 'Students remember less when they use phones. ___, phones should stay in bags.'),
      ch(['Где ошибка?', 'Қате қайда?'], ['I agree with you.', 'I am agree with you.'], 1, ['Agree — глагол, без am.', 'Agree — етістік, am-сыз.']),
      ch(['Какое мнение у автора?', 'Автордың пікірі қандай?'], ['Ban phones completely', 'Phones in bags during lessons, allowed in breaks', 'Allow phones everywhere'], 1, ['«phones should be kept in bags during lessons but allowed during breaks».', '«phones should be kept in bags during lessons but allowed during breaks».']),
      gap(['Допиши фразу', 'Фразаны толықтыр'], 'On the one hand, … On the other ___, …', ['hand'], ['On the one hand / on the other hand.', 'On the one hand / on the other hand.']),
    ],
    canDo: ['Я могу написать эссе «за и против» и выразить согласие или несогласие.', '«Жақтау мен қарсы» эссесін жазып, келісу не келіспеуді білдіре аламын.'],
  },
  {
    id: 'b1-17', title: 'Our Clean-Up Day', topic: ['Экология · both / either / neither, each / every, few / little', 'Экология · both / either / neither, each / every, few / little'],
    text: [
      'Every spring the river near our school is full of rubbish. This year our class decided to do something about it, and we organised a clean-up day with a local volunteer group.',
      'Each volunteer got gloves and two bags: one for plastic and one for glass. Both bags filled up very quickly. Neither my friend nor I had expected so much rubbish — we found bottles, old tyres and even a broken chair.',
      'Few people from the neighbourhood joined us at first, but after a little while some parents and children came to help. By the evening we had collected more than two hundred bags.',
      'The akimat promised to put more bins along the river. Either they keep their promise, or we will write to the local newspaper. Either way, we are not going to stop.',
    ],
    words: [
      ['rubbish', 'мусор', 'қоқыс'], ['organise', 'организовать', 'ұйымдастыру'], ['volunteer group', 'волонтёрская группа', 'волонтерлер тобы'], ['gloves', 'перчатки', 'қолғап'],
      ['tyre', 'шина', 'дөңгелек (шина)'], ['neighbourhood', 'район, округа', 'аудан, маңай'], ['collect', 'собирать', 'жинау'], ['bin', 'мусорный бак', 'қоқыс жәшігі'],
      ['keep a promise', 'сдержать обещание', 'уәдеде тұру'], ['either way', 'так или иначе', 'қалай болғанда да'],
    ],
    grammar: {
      title: ['Слова количества: both, either, neither, each, every, few, little', 'Мөлшер сөздері: both, either, neither, each, every, few, little'],
      body: [
        '• {both} — оба: {Both bags filled up.} {both A and B}\n• {either} — любой из двух / один из двух: {either A or B}; в отрицании «тоже не»: {I don\'t like it either.}\n• {neither} — ни один из двух: {neither A nor B} (глагол утвердительный!): {Neither my friend nor I had expected it.}\n• {each} — каждый по отдельности, {every} — все как группа; оба + единственное число: {Each volunteer got gloves. Every spring…}\n• {few} (исчисл.) / {little} (неисчисл.) — мало (негативно): {Few people came.}; {a few / a little} — немного (позитивно): {a few parents came.}',
        '• {both} — екеуі де: {Both bags filled up.} {both A and B}\n• {either} — екеуінің кез келгені / біреуі: {either A or B}; болымсызда «да емес»: {I don\'t like it either.}\n• {neither} — екеуінің ешқайсысы: {neither A nor B} (етістік болымды!): {Neither my friend nor I had expected it.}\n• {each} — әрқайсысы жеке, {every} — бәрі топ ретінде; екеуі де + жекеше: {Each volunteer got gloves. Every spring…}\n• {few} (саналатын) / {little} (саналмайтын) — аз (жағымсыз): {Few people came.}; {a few / a little} — аздап (жағымды): {a few parents came.}',
      ],
      table: [['both A and B', 'Both Dana and Asel came.'], ['either A or B', 'You can pay either by card or in cash.'], ['neither A nor B + positive verb', 'Neither he nor I knew.'], ['few / a few, little / a little', 'We have a little time and a few ideas.']],
      mistakes: [["Neither he nor I didn't know.", 'Neither he nor I knew.'], ['Every students got a bag.', 'Every student got a bag.'], ["I don't like it too.", "I don't like it either."]],
    },
    exercises: [
      ch(['Выбери слово', 'Сөзді таңда'], ['Both', 'Either', 'Neither'], 2, ['Ни один из двух → neither … nor.', 'Екеуінің ешқайсысы → neither … nor.'], '___ my friend nor I expected so much rubbish.'),
      ch(['Выбери слово', 'Сөзді таңда'], ['a few', 'a little'], 1, ['Water — неисчисляемое → a little.', 'Water — саналмайтын → a little.'], 'Can I have ___ water, please?'),
      ch(['Где ошибка?', 'Қате қайда?'], ['Every volunteer got gloves.', 'Every volunteers got gloves.'], 1, ['Every + единственное число.', 'Every + жекеше.']),
      ch(['Что пообещал акимат?', 'Әкімдік не уәде берді?'], ['To clean the river itself', 'To put more bins along the river', 'To pay the volunteers'], 1, ['«The akimat promised to put more bins along the river».', '«The akimat promised to put more bins along the river».']),
      gap(['Тоже не', 'Мен де емес'], "I don't like plastic bags. — I don't like them ___.", ['either'], ['В отрицании «тоже» → either.', 'Болымсызда «да» → either.']),
    ],
    canDo: ['Я могу рассказать об экологической проблеме и волонтёрском проекте.', 'Экологиялық мәселе және волонтерлік жоба туралы айта аламын.'],
  },
  {
    id: 'b1-18', title: 'Setting Up a School Podcast', topic: ['Проект · фразовые глаголы', 'Жоба · фразалық етістіктер'],
    text: [
      'Last autumn three of us decided to set up a podcast about school life. Aruzhan came up with the name, "Break Time", and I offered to sort out the recording equipment.',
      'At first nothing worked. We couldn\'t figure out how to remove the noise, and we almost gave up. Then a teacher pointed out that our microphone was too close to the laptop fan. We looked into a few free editing programs and picked the easiest one.',
      'The hardest part was finding guests. Several teachers turned us down because they were too busy. We kept putting off the first episode until our friend Timur brought up a great idea: interview the school cleaners and cooks, people nobody ever asks.',
      'That episode got more listens than any other. We\'re carrying on with the podcast this year, and we\'re looking forward to recording episode twenty.',
    ],
    words: [
      ['set up', 'создать, организовать', 'құру, ұйымдастыру'], ['come up with', 'придумать', 'ойлап табу'], ['sort out', 'уладить, разобраться', 'реттеу, шешу'], ['figure out', 'понять, разобраться', 'түсініп алу'],
      ['give up', 'сдаться', 'бас тарту'], ['point out', 'указать (на что-то)', 'көрсету, назар аудару'], ['look into', 'изучить, разобраться', 'зерттеу, қарастыру'], ['turn down', 'отказать', 'бас тарту (ұсыныстан)'],
      ['put off', 'откладывать', 'кейінге қалдыру'], ['bring up', 'поднять (тему), предложить', 'көтеру (тақырып), ұсыну'],
    ],
    grammar: {
      title: ['Фразовые глаголы: разделяемые и неразделяемые', 'Фразалық етістіктер: бөлінетін және бөлінбейтін'],
      body: [
        'Фразовый глагол = глагол + частица; смысл часто нельзя угадать по словам.\nРазделяемые (separable) — дополнение может стоять посередине; местоимение — ТОЛЬКО посередине:\n• {set up a podcast / set a podcast up / set it up}\n• {turn down the offer / turn it down}, {put off the meeting / put it off}, {sort out the problem / sort it out}, {figure out the answer / figure it out}\nНеразделяемые — дополнение всегда после частицы:\n• {look into the problem}, {look after a child}, {come up with an idea}, {look forward to the trip}, {get on with someone}\nБез дополнения: {give up, carry on, grow up, break down}.\nПосле {look forward to} — {-ing}: {We\'re looking forward to recording.}',
        'Фразалық етістік = етістік + шылау; мағынасын сөздерден жиі болжау мүмкін емес.\nБөлінетін (separable) — толықтауыш ортада тұра алады; есімдік — ТЕК ортада:\n• {set up a podcast / set a podcast up / set it up}\n• {turn down the offer / turn it down}, {put off the meeting / put it off}, {sort out the problem / sort it out}, {figure out the answer / figure it out}\nБөлінбейтін — толықтауыш әрқашан шылаудан кейін:\n• {look into the problem}, {look after a child}, {come up with an idea}, {look forward to the trip}, {get on with someone}\nТолықтауышсыз: {give up, carry on, grow up, break down}.\n{look forward to}-дан кейін — {-ing}: {We\'re looking forward to recording.}',
      ],
      table: [['set it up / turn it down', 'They turned it down.'], ['look into + noun', "We'll look into the problem."], ['come up with + idea', 'She came up with a plan.'], ['look forward to + -ing', "I'm looking forward to seeing you."]],
      mistakes: [['They turned down it.', 'They turned it down.'], ["I'm looking forward to see you.", "I'm looking forward to seeing you."], ['We came up an idea.', 'We came up with an idea.']],
    },
    exercises: [
      ch(['Порядок слов', 'Сөз тәртібі'], ['Several teachers turned us down.', 'Several teachers turned down us.'], 0, ['Местоимение посередине.', 'Есімдік ортада.']),
      ch(['Что значит «figure out»?', '«Figure out» нені білдіреді?'], ['Нарисовать', 'Разобраться, понять', 'Отказаться'], 1, ['Figure out = понять, как.', 'Figure out = қалай екенін түсіну.']),
      gap(['Допиши частицу', 'Шылауды қос'], 'Aruzhan came up ___ the name of the podcast.', ['with'], ['Come up with = придумать.', 'Come up with = ойлап табу.']),
      ch(['В чём была проблема со звуком?', 'Дыбыспен не мәселе болды?'], ['The laptop was broken', 'The microphone was too close to the laptop fan', 'The room was too big'], 1, ['«our microphone was too close to the laptop fan».', '«our microphone was too close to the laptop fan».']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ["We're", 'looking', 'forward', 'to', 'recording', 'episode', 'twenty.'], ['Look forward to + -ing.', 'Look forward to + -ing.']),
    ],
    canDo: ['Я могу рассказать о проекте, используя частые фразовые глаголы.', 'Жоба туралы жиі кездесетін фразалық етістіктермен айта аламын.'],
  },
  {
    id: 'b1-19', title: 'There Seems to Be a Mistake', topic: ['Жалоба · вежливые фразы, косвенные вопросы, question tags', 'Шағым · сыпайы фразалар, жанама сұрақтар, question tags'],
    text: [
      'Waiter: Is everything all right with your meal? — Customer: Yes, thank you, it was delicious. Could we have the bill, please?',
      'Customer: Excuse me, I think there seems to be a mistake. We ordered two teas, not four, didn\'t we, Aida? — Aida: Yes, just two. And we didn\'t have dessert. — Waiter: I\'m so sorry. Let me check that for you.',
      'Waiter: You\'re right, the bill was for table six. Here is the correct one. — Customer: Thank you. Could you tell me whether the service charge is included? — Waiter: Yes, it\'s already included, so you don\'t need to leave a tip.',
      'Customer: That\'s fine, then. Do you know if we can pay by card? — Waiter: Of course. I apologise again for the mix-up. — Customer: No problem. These things happen, don\'t they?',
    ],
    words: [
      ['meal', 'еда, приём пищи', 'тамақ, ас'], ['bill', 'счёт', 'есепшот'], ['there seems to be', 'кажется, есть', 'бар сияқты'], ['order', 'заказывать', 'тапсырыс беру'],
      ['check', 'проверить', 'тексеру'], ['correct', 'правильный', 'дұрыс'], ['service charge', 'плата за обслуживание', 'қызмет ақысы'], ['included', 'включён', 'кіреді, қосылған'],
      ['apologise', 'извиняться', 'кешірім сұрау'], ['mix-up', 'путаница', 'шатасу'],
    ],
    grammar: {
      title: ['Вежливая жалоба: косвенные вопросы и question tags', 'Сыпайы шағым: жанама сұрақтар мен question tags'],
      body: [
        'Чтобы жалоба звучала вежливо, а не грубо:\n• Мягкое начало: {I\'m afraid there\'s a problem with…, There seems to be a mistake…, I\'m sorry to bother you, but…}\n• Косвенный вопрос — вежливее прямого. После вступления порядок слов прямой: {Could you tell me whether the service is included?} (не {is the service included}), {Do you know if we can pay by card?}, {I was wondering if you could help me.}\n• Question tags — «не так ли?»: утверждение → отрицательный хвост, отрицание → положительный: {We ordered two teas, didn\'t we?} {These things happen, don\'t they?} {You aren\'t busy, are you?}\nПолезно: {Could you check that, please? I\'d like a refund. Could I speak to the manager?}',
        'Шағым дөрекі емес, сыпайы естілуі үшін:\n• Жұмсақ бастау: {I\'m afraid there\'s a problem with…, There seems to be a mistake…, I\'m sorry to bother you, but…}\n• Жанама сұрақ — тура сұрақтан сыпайы. Кіріспеден кейін сөз тәртібі тура: {Could you tell me whether the service is included?} ({is the service included} емес), {Do you know if we can pay by card?}, {I was wondering if you could help me.}\n• Question tags — «солай емес пе?»: болымды → болымсыз «құйрық», болымсыз → болымды: {We ordered two teas, didn\'t we?} {These things happen, don\'t they?} {You aren\'t busy, are you?}\nПайдалы: {Could you check that, please? I\'d like a refund. Could I speak to the manager?}',
      ],
      table: [['There seems to be a mistake…', 'There seems to be a mistake in the bill.'], ['Could you tell me + where / if + S + V', 'Could you tell me where the toilet is?'], ['positive, + negative tag', "It's expensive, isn't it?"], ['negative, + positive tag', "You didn't order it, did you?"]],
      mistakes: [['Could you tell me where is the station?', 'Could you tell me where the station is?'], ["We ordered two teas, did we?", "We ordered two teas, didn't we?"], ['Give me the manager!', 'Could I speak to the manager, please?']],
    },
    exercises: [
      ch(['Выбери вежливый вопрос', 'Сыпайы сұрақты таңда'], ['Could you tell me whether the service is included?', 'Could you tell me is the service included?'], 0, ['Прямой порядок после вступления.', 'Кіріспеден кейін тура тәртіп.']),
      gap(['Допиши хвост', '«Құйрығын» толықтыр'], 'We ordered two teas, ___ we?', ["didn't"], ['Утверждение в Past Simple → didn\'t.', 'Past Simple болымды → didn\'t.']),
      gap(['Допиши хвост', '«Құйрығын» толықтыр'], "You aren't busy, ___ you?", ['are'], ['Отрицание → положительный хвост.', 'Болымсыз → болымды «құйрық».']),
      ch(['Почему счёт был неправильный?', 'Есепшот неге дұрыс емес еді?'], ['The waiter added a tip', 'It was the bill for table six', 'The prices had changed'], 1, ['«the bill was for table six».', '«the bill was for table six».']),
      ch(['Как начать жалобу вежливо?', 'Шағымды сыпайы қалай бастау керек?'], ['This is wrong!', "I'm afraid there's a problem with the bill.", 'You made a mistake again.'], 1, ['Мягкое начало: I\'m afraid…', 'Жұмсақ бастау: I\'m afraid…']),
    ],
    canDo: ['Я могу вежливо пожаловаться на ошибку в счёте или бронировании и решить проблему.', 'Есепшоттағы не броньдағы қатеге сыпайы шағымданып, мәселені шеше аламын.'],
  },
  {
    id: 'b1-20', title: 'How Kumis Is Made', topic: ['Процесс · пассив и связки последовательности (IELTS Task 1)', 'Процесс · ырықсыз етіс және реттілік байланыстырғыштары (IELTS Task 1)'],
    text: [
      'Kumis is a traditional drink made from mare\'s milk. It has been drunk on the steppe for centuries, and the process is still similar today.',
      'First, the mares are milked several times a day, usually in summer when the grass is fresh. Next, the milk is poured into a container where a little old kumis has been left. Traditionally, a leather bag called a saba was used.',
      'After that, the milk is stirred with a wooden stick for a long time. This mixing is very important: if the milk is not stirred enough, the kumis will be sour and flat. Then the drink is left in a cool place to ferment for several hours or more.',
      'Finally, the kumis is poured into bowls and served cold. It is said to be good for health, and guests are often offered a bowl as soon as they enter a yurt.',
    ],
    words: [
      ['mare', 'кобыла', 'бие'], ['for centuries', 'веками', 'ғасырлар бойы'], ['milk (v.)', 'доить', 'сауу'], ['container', 'ёмкость', 'ыдыс'],
      ['leather', 'кожаный', 'былғары, теріден'], ['stir', 'размешивать', 'араластыру, пісу'], ['wooden', 'деревянный', 'ағаш'], ['ferment', 'бродить', 'ашу (ашыту)'],
      ['serve', 'подавать (еду)', 'ұсыну (тағам)'], ['it is said', 'говорят, что', 'айтуларынша'],
    ],
    grammar: {
      title: ['Описание процесса: пассив + связки', 'Процесті сипаттау: ырықсыз етіс + байланыстырғыштар'],
      body: [
        'В IELTS Writing Task 1 бывает задание «опиши процесс» по схеме. Правила:\n• Пассив в Present Simple — важен этап, а не человек: {The milk is poured into a container.}\n• Связки последовательности: {First / Firstly, Next, Then, After that, Once…, When…, Finally}.\n• {Once / after} + пассив: {Once the milk has been stirred, it is left to ferment.}\n• Цель — {in order to / so that}: {The milk is stirred in order to make it smooth.}\n• Безличный пассив: {It is said that… / Kumis is said to be healthy.}\nСтруктура: вступление (что показано) → обзор (сколько этапов, начало и конец) → этапы по порядку.',
        'IELTS Writing Task 1-де сызба бойынша «процесті сипатта» тапсырмасы болады. Ережелер:\n• Present Simple ырықсыз етіс — адам емес, кезең маңызды: {The milk is poured into a container.}\n• Реттілік байланыстырғыштары: {First / Firstly, Next, Then, After that, Once…, When…, Finally}.\n• {Once / after} + ырықсыз: {Once the milk has been stirred, it is left to ferment.}\n• Мақсат — {in order to / so that}: {The milk is stirred in order to make it smooth.}\n• Жақсыз ырықсыз: {It is said that… / Kumis is said to be healthy.}\nҚұрылым: кіріспе (не көрсетілген) → шолу (неше кезең, басы мен соңы) → кезеңдер ретімен.',
      ],
      table: [['First, … is + V3', 'First, the mares are milked.'], ['Next / Then / After that', 'Then the drink is left to ferment.'], ['Once … has been + V3', 'Once it has been stirred, …'], ['Finally, …', 'Finally, it is served cold.']],
      mistakes: [['First, they milk the mares. (в Task 1)', 'First, the mares are milked.'], ['The milk is pour into a bag.', 'The milk is poured into a bag.'], ['At last, it is served. (последний этап)', 'Finally, it is served.']],
    },
    exercises: [
      gap(['Поставь в пассив', 'Ырықсызға қой'], 'The milk ___ (stir) with a wooden stick.', ['is stirred'], ['Present passive: is + V3.', 'Present passive: is + V3.']),
      ch(['Выбери связку для последнего этапа', 'Соңғы кезеңге байланыстырғышты таңда'], ['Finally', 'First', 'Moreover'], 0, ['Последний этап → Finally.', 'Соңғы кезең → Finally.']),
      ch(['Что будет, если плохо размешать?', 'Жақсы пісілмесе не болады?'], ['The kumis will be sweet', 'The kumis will be sour and flat', 'Nothing will change'], 1, ['«if the milk is not stirred enough, the kumis will be sour and flat».', '«if the milk is not stirred enough, the kumis will be sour and flat».']),
      ch(['Как называется кожаный мешок?', 'Былғары ыдыс қалай аталады?'], ['A yurt', 'A saba', 'A bowl'], 1, ['«a leather bag called a saba».', '«a leather bag called a saba».']),
      ord(['Составь этап', 'Кезеңді құрастыр'], ['Then', 'the', 'drink', 'is', 'left', 'to', 'ferment.'], ['Связка + пассив.', 'Байланыстырғыш + ырықсыз.']),
    ],
    canDo: ['Я могу описать процесс по этапам, как в IELTS Writing Task 1.', 'IELTS Writing Task 1-дегідей процесті кезең-кезеңімен сипаттай аламын.'],
  },
  {
    id: 'b1-21', title: 'A Letter to a Summer School', topic: ['Письмо · официальный стиль (IELTS General Task 1)', 'Хат · ресми стиль (IELTS General Task 1)'],
    text: [
      'Dear Sir or Madam,',
      'I am writing to enquire about the English summer programme for teenagers which is advertised on your website. I am a 17-year-old student from Kazakhstan, and I am planning to take the IELTS exam next year.',
      'I would be grateful if you could send me more information about the course. In particular, I would like to know whether accommodation is provided, how many students there are in each class, and whether the course includes exam preparation. Could you also let me know if any scholarships are available?',
      'I look forward to hearing from you. Yours faithfully, Aidana Serikova',
    ],
    words: [
      ['enquire about', 'узнавать, запрашивать', 'сұрау, білгісі келу'], ['advertise', 'рекламировать', 'жарнамалау'], ['be grateful', 'быть благодарным', 'риза болу'], ['in particular', 'в частности', 'атап айтқанда'],
      ['accommodation', 'жильё', 'тұрғын орын'], ['provide', 'предоставлять', 'беру, қамтамасыз ету'], ['include', 'включать', 'қамту'], ['available', 'доступный', 'қолжетімді'],
      ['look forward to hearing from you', 'жду вашего ответа', 'жауабыңызды күтемін'], ['Yours faithfully', 'С уважением (если имя адресата неизвестно)', 'Құрметпен (алушы аты белгісіз болса)'],
    ],
    grammar: {
      title: ['Официальное письмо: структура и фразы', 'Ресми хат: құрылым және фразалар'],
      body: [
        'В IELTS General Task 1 нужно письмо от 150 слов. Сначала определи стиль:\n• Официальный (незнакомому человеку, организации): {Dear Sir or Madam} → {Yours faithfully}; {Dear Mr Smith} → {Yours sincerely}. Без сокращений ({I am}, не {I\'m}).\n• Неофициальный (другу): {Dear Tom / Hi Tom} → {Best wishes / Love}. Сокращения можно.\nСтруктура: цель письма → детали (обычно 3 пункта из задания) → вежливое окончание.\nОфициальные фразы: {I am writing to enquire about / complain about / apply for…}, {I would be grateful if you could…}, {I would like to know whether…}, {Could you let me know…?}, {I look forward to hearing from you.}',
        'IELTS General Task 1-де 150 сөзден тұратын хат керек. Алдымен стильді анықта:\n• Ресми (бейтаныс адамға, ұйымға): {Dear Sir or Madam} → {Yours faithfully}; {Dear Mr Smith} → {Yours sincerely}. Қысқартусыз ({I am}, {I\'m} емес).\n• Бейресми (досқа): {Dear Tom / Hi Tom} → {Best wishes / Love}. Қысқартуға болады.\nҚұрылым: хаттың мақсаты → егжей-тегжей (әдетте тапсырмадағы 3 тармақ) → сыпайы аяқталу.\nРесми фразалар: {I am writing to enquire about / complain about / apply for…}, {I would be grateful if you could…}, {I would like to know whether…}, {Could you let me know…?}, {I look forward to hearing from you.}',
      ],
      table: [['Dear Sir or Madam → Yours faithfully', 'formal, name unknown'], ['Dear Mr Smith → Yours sincerely', 'formal, name known'], ['I am writing to + verb', 'I am writing to complain about…'], ['I would be grateful if you could…', '…if you could send me details.']],
      mistakes: [['Dear Sir or Madam, … Yours sincerely', 'Dear Sir or Madam, … Yours faithfully'], ['I look forward to hear from you.', 'I look forward to hearing from you.'], ["Hi! I'm writing coz I wanna know… (formal)", 'I am writing to enquire about…']],
    },
    exercises: [
      ch(['Выбери окончание', 'Аяқталуын таңда'], ['Yours faithfully', 'Yours sincerely', 'Love'], 0, ['Dear Sir or Madam → Yours faithfully.', 'Dear Sir or Madam → Yours faithfully.']),
      gap(['Допиши фразу', 'Фразаны толықтыр'], 'I look forward to ___ (hear) from you.', ['hearing'], ['Look forward to + -ing.', 'Look forward to + -ing.']),
      ch(['Какая фраза официальная?', 'Қай фраза ресми?'], ['I would be grateful if you could send me more information.', 'Send me more info, please.'], 0, ['Официальный стиль: I would be grateful if…', 'Ресми стиль: I would be grateful if…']),
      ch(['Чего НЕ спрашивает Айдана?', 'Айдана НЕНІ сұрамайды?'], ['Accommodation', 'Class size', 'The price of flights'], 2, ['Она спрашивает о жилье, размере группы, подготовке и стипендиях.', 'Ол тұрғын орын, топ көлемі, дайындық пен шәкіртақы туралы сұрайды.']),
      ord(['Составь начало письма', 'Хаттың басын құрастыр'], ['I', 'am', 'writing', 'to', 'enquire', 'about', 'your', 'course.'], ['Цель письма в первой фразе.', 'Хаттың мақсаты бірінші сөйлемде.']),
    ],
    canDo: ['Я могу написать официальное письмо-запрос или жалобу для IELTS General Task 1.', 'IELTS General Task 1 үшін ресми сұрау не шағым хатын жаза аламын.'],
  },
  {
    id: 'b1-22', title: 'Ready for B2?', topic: ['Повторение · вся книга B1', 'Қайталау · бүкіл B1 кітабы'],
    text: [
      'A year ago I couldn\'t have a conversation in English without stopping every few seconds. If someone had told me that I would read a whole novel in English, I wouldn\'t have believed them.',
      'I\'ve been practising every day since September. I\'ve finished this book, I\'ve watched three series without subtitles, and I\'ve written twenty essays which were checked by my teacher.',
      'Some things are still difficult. I wish I could understand fast native speakers, and I keep forgetting to use the Past Perfect. However, I\'m used to thinking in English now, and I don\'t panic when I make a mistake.',
      'My teacher said that I was ready to start B2. She told me to keep reading and to try speaking clubs. I\'m looking forward to the next level.',
    ],
    words: [
      ['have a conversation', 'вести разговор', 'сөйлесу'], ['whole', 'целый', 'бүтін, тұтас'], ['without subtitles', 'без субтитров', 'субтитрсіз'], ['check', 'проверять', 'тексеру'],
      ['native speaker', 'носитель языка', 'тіл иесі'], ['keep + -ing', 'постоянно делать', 'үнемі істеу'], ['panic', 'паниковать', 'үрейлену'], ['make a mistake', 'ошибаться', 'қате жіберу'],
      ['speaking club', 'разговорный клуб', 'сөйлеу клубы'], ['level', 'уровень', 'деңгей'],
    ],
    grammar: {
      title: ['Повторение B1: карта времён и конструкций', 'B1 қайталау: шақтар мен құрылымдар картасы'],
      body: [
        'Проверь себя на каждой строке:\n• Present Perfect Continuous: {I\'ve been practising since September.}\n• Past Perfect: {When I arrived, they had left.}\n• used to / be used to: {I used to panic. I\'m used to it now.}\n• Second / Third Conditional: {If I had time, I would… / If I had known, I would have…}\n• I wish: {I wish I could understand fast speakers.}\n• Пассив: {The essays were checked by my teacher.}\n• Косвенная речь: {She said that I was ready. She told me to keep reading.}\n• Модальные вероятности: {It must / might / can\'t be…}\n• -ing / to: {I keep forgetting to use it.}\n• Relative clauses: {essays which were checked}\nЕсли какая-то строка непонятна — вернись в юнит до финального теста.',
        'Әр жол бойынша өзіңді тексер:\n• Present Perfect Continuous: {I\'ve been practising since September.}\n• Past Perfect: {When I arrived, they had left.}\n• used to / be used to: {I used to panic. I\'m used to it now.}\n• Second / Third Conditional: {If I had time, I would… / If I had known, I would have…}\n• I wish: {I wish I could understand fast speakers.}\n• Ырықсыз етіс: {The essays were checked by my teacher.}\n• Төлеу сөз: {She said that I was ready. She told me to keep reading.}\n• Ықтималдық модальдары: {It must / might / can\'t be…}\n• -ing / to: {I keep forgetting to use it.}\n• Relative clauses: {essays which were checked}\nҚай жол түсініксіз болса — қорытынды тесттен бұрын сол юнитке орал.',
      ],
      table: [['have been + -ing', "I've been studying for a year."], ['If + had V3, would have V3', 'If I had known, I would have come.'], ['was / were + V3', 'It was written in 1890.'], ['She told me to + verb', 'She told me to keep reading.']],
      mistakes: [["I'm studying here since 2023.", "I've been studying here since 2023."], ['If I would know, I would tell you.', 'If I knew, I would tell you.'], ["I'm used to think in English.", "I'm used to thinking in English."]],
    },
    exercises: [
      gap(['Present Perfect Continuous', 'Present Perfect Continuous'], "I ___ (practise) every day since September.", ['have been practising', "'ve been practising", 'have been practicing', "'ve been practicing"], ['Have been + -ing.', 'Have been + -ing.']),
      ch(['Third Conditional', 'Third Conditional'], ["I wouldn't have believed them", "I wouldn't believe them", "I won't believe them"], 0, ['If + had V3 → would have + V3.', 'If + had V3 → would have + V3.'], 'If someone had told me, ___.'),
      ch(['Пассив', 'Ырықсыз етіс'], ['My essays were checked by my teacher.', 'My essays checked by my teacher.'], 0, ['Нужен were + V3.', 'Were + V3 керек.']),
      ch(['Что посоветовала учительница?', 'Мұғалім не кеңес берді?'], ['Stop reading', 'Keep reading and try speaking clubs', 'Take a break'], 1, ['«She told me to keep reading and to try speaking clubs».', '«She told me to keep reading and to try speaking clubs».']),
      ord(['Составь предложение', 'Сөйлем құрастыр'], ['I', 'keep', 'forgetting', 'to', 'use', 'the', 'Past', 'Perfect.'], ['Keep + -ing, forget + to.', 'Keep + -ing, forget + to.']),
    ],
    canDo: ['Я могу связно рассказать о своём прогрессе, используя всю грамматику B1.', 'B1 грамматикасының бәрін қолданып, өз прогресім туралы байланыстырып айта аламын.'],
  },
];
