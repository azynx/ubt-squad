// Textbook A2, units 7–14: adverbs and as…as, will / might, three futures, must / have to,
// should at the doctor's, quantity, indefinite pronouns, -ing and to-infinitive.
import { ch, gap, ord } from '../build';
import type { TextbookUnit } from './types';

export const A2_UNITS_B: TextbookUnit[] = [
  {
    id: 'a2-7', title: 'Run As Fast As You Can', topic: ['Спорт · наречия, as…as, too / enough', 'Спорт · үстеулер, as…as, too / enough'],
    text: [
      'Our school had a sports day last Friday. Timur runs very fast, but this time Ali ran faster and won the race. Timur wasn\'t as fast as usual because his leg hurt.',
      'I played basketball badly — I am not tall enough, and the ball was too heavy for me! But I tried hard and our team played well.',
      'After the games we were too tired to walk home, so my dad picked us up by car.',
    ],
    words: [
      ['sports day', 'день спорта', 'спорт күні'], ['race', 'забег, гонка', 'жарыс'], ['as usual', 'как обычно', 'әдеттегідей'], ['badly', 'плохо', 'нашар'],
      ['heavy', 'тяжёлый', 'ауыр'], ['try hard', 'очень стараться', 'қатты тырысу'], ['well', 'хорошо (наречие)', 'жақсы (үстеу)'], ['too', 'слишком', 'тым'],
      ['enough', 'достаточно', 'жеткілікті'], ['pick up', 'забрать (на машине)', 'алып кету'],
    ],
    grammar: {
      title: ['Наречия образа действия, as…as, too и enough', 'Қимыл-сын үстеулері, as…as, too және enough'],
      body: [
        'Прилагательное описывает предмет, наречие — действие: {a quick runner} → {He runs quickly.}\nОбычно {+ly}: {slow → slowly}, {careful → carefully}, {easy → easily}.\nИсключения: {good → well}, {fast → fast}, {hard → hard}, {late → late}.\n{as + прил. + as} — «такой же, как»: {not as fast as usual}.\n{too + прил.} — «слишком» (плохо): {too heavy}. {прил. + enough} — «достаточно»: {tall enough}.\n{too tired to walk} — слишком устали, чтобы идти.',
        'Сын есім затты сипаттайды, үстеу — әрекетті: {a quick runner} → {He runs quickly.}\nӘдетте {+ly}: {slow → slowly}, {careful → carefully}, {easy → easily}.\nЕрекшеліктер: {good → well}, {fast → fast}, {hard → hard}, {late → late}.\n{as + сын есім + as} — «сондай … сияқты»: {not as fast as usual}.\n{too + сын есім} — «тым» (жаман мағына): {too heavy}. {сын есім + enough} — «жеткілікті»: {tall enough}.\n{too tired to walk} — жүруге тым шаршаған.',
      ],
      table: [['verb + adverb', 'He runs quickly.'], ['good → well', 'They played well.'], ['as + adj + as', 'not as fast as usual'], ['too + adj / adj + enough', 'too heavy / tall enough']],
      mistakes: [['He plays good.', 'He plays well.'], ['enough tall', 'tall enough'], ['as fast than', 'as fast as']],
    },
    exercises: [
      ch(['Good или well?', 'Good әлде well?'], ['good', 'well'], 1, ['Действие (played) → наречие well.', 'Әрекет (played) → well үстеуі.'], 'Our team played ___.'),
      gap(['Сделай наречие', 'Үстеу жаса'], 'careful → ___', ['carefully'], ['+ly.', '+ly.']),
      ch(['Выбери порядок', 'Ретті таңда'], ["I'm not enough tall.", "I'm not tall enough."], 1, ['Enough — после прилагательного.', 'Enough — сын есімнен кейін.']),
      ch(['Too или enough?', 'Too әлде enough?'], ['too', 'enough'], 0, ['Мяч слишком тяжёлый → too heavy.', 'Доп тым ауыр → too heavy.'], 'The ball was ___ heavy for me.'),
      ch(['Почему Тимур проиграл?', 'Тимур неге жеңілді?'], ['He was late', 'His leg hurt', 'He was too tired'], 1, ['«because his leg hurt».', '«because his leg hurt».']),
    ],
    canDo: ['Я могу описать, как кто-то что-то делает, и сравнить с помощью as…as, too, enough.', 'Біреудің бір нәрсені қалай істейтінін сипаттап, as…as, too, enough арқылы салыстыра аламын.'],
  },
  {
    id: 'a2-8', title: 'I\'ll Help You! It Might Snow', topic: ['Будущее · will, might / may', 'Келер шақ · will, might / may'],
    text: [
      'Aruzhan: This box is so heavy! Daniyar: Wait, I\'ll help you. Aruzhan: Thanks! I think I\'ll take a taxi home today.',
      'Daniyar: Good idea. Look at the sky — it might snow tonight. The forecast says it will be minus fifteen.',
      'Aruzhan: Then I won\'t go to the gym. I may stay at home and watch a film. Daniyar: I\'m sure you\'ll enjoy it!',
    ],
    words: [
      ['box', 'коробка', 'қорап'], ['so heavy', 'такой тяжёлый', 'сондай ауыр'], ['I think', 'думаю', 'менің ойымша'], ['idea', 'идея', 'идея, ой'],
      ['sky', 'небо', 'аспан'], ['might', 'может (быть)', 'мүмкін'], ['forecast', 'прогноз', 'болжам'], ['minus fifteen', 'минус пятнадцать', 'минус он бес'],
      ['gym', 'спортзал', 'спортзал'], ['I\'m sure', 'я уверен', 'сенімдімін'],
    ],
    grammar: {
      title: ['Will и might / may', 'Will және might / may'],
      body: [
        '{will + глагол} — для:\n• решений в момент речи: {Wait, I\'ll help you.}\n• обещаний и предложений: {I\'ll call you tonight.}\n• прогнозов и мнений: {I think it will be cold. I\'m sure you\'ll enjoy it.}\nОтрицание: {won\'t} (= will not).\n{might / may + глагол} — «может быть», мы не уверены (примерно 50%): {It might snow. I may stay at home.}\nСравни: {It will snow} (уверен) — {It might snow} (возможно).',
        '{will + етістік} — мыналар үшін:\n• сөйлеу сәтіндегі шешім: {Wait, I\'ll help you.}\n• уәде мен ұсыныс: {I\'ll call you tonight.}\n• болжам мен пікір: {I think it will be cold. I\'m sure you\'ll enjoy it.}\nБолымсыз: {won\'t} (= will not).\n{might / may + етістік} — «мүмкін», сенімді емеспіз (шамамен 50%): {It might snow. I may stay at home.}\nСалыстыр: {It will snow} (сенімді) — {It might snow} (мүмкін).',
      ],
      table: [['I\'ll + verb (decision now)', 'I\'ll help you.'], ['I think / I\'m sure + will', 'I\'m sure you\'ll enjoy it.'], ['won\'t + verb', 'I won\'t go to the gym.'], ['might / may + verb', 'It might snow tonight.']],
      mistakes: [['I will to help you.', 'I will help you.'], ['It might snows.', 'It might snow.'], ['I don\'t will go.', 'I won\'t go.']],
    },
    exercises: [
      ch(['Реакция в момент речи', 'Сөйлеу сәтіндегі реакция'], ["I'm going to help you.", "I'll help you."], 1, ['Решение прямо сейчас → will.', 'Дәл қазіргі шешім → will.'], 'This box is heavy! — Wait, ___'),
      ch(['Неуверенный прогноз', 'Сенімсіз болжам'], ['It will snow.', 'It might snow.'], 1, ['«Может быть» → might.', '«Мүмкін» → might.']),
      gap(['Отрицание will (одно слово)', 'Will болымсызы (бір сөз)'], 'Then I ___ go to the gym.', ["won't"], ['Will not = won\'t.', 'Will not = won\'t.']),
      ch(['Где ошибка?', 'Қате қайда?'], ['I may stay at home.', 'I may to stay at home.'], 1, ['После may — глагол без to.', 'May-дан кейін — to-сыз етістік.']),
      ord(['Составь прогноз', 'Болжам құрастыр'], ['I', 'think', 'it', 'will', 'be', 'cold.'], ['I think + will.', 'I think + will.']),
    ],
    canDo: ['Я могу предложить помощь, пообещать и сказать, что точно или возможно случится.', 'Көмек ұсынып, уәде беріп, не нақты немесе мүмкін болатынын айта аламын.'],
  },
  {
    id: 'a2-9', title: 'Plans, Intentions and Arrangements', topic: ['Три вида будущего', 'Келер шақтың үш түрі'],
    text: [
      'Kamila is calling her friend. "Hi Dina! What are you doing on Saturday? I\'m meeting Aidar at the cinema at seven. Do you want to come?"',
      '"Sorry, I can\'t. My family is flying to Almaty on Saturday morning — we booked the tickets last month. But I\'m going to buy a new jacket today. Do you want to come shopping?"',
      '"Sure! I\'ll meet you at the mall at four. I\'ll be the one in the red coat!"',
    ],
    words: [
      ['call', 'звонить', 'қоңырау шалу'], ['meet', 'встречаться', 'кездесу'], ['want to come', 'хотеть прийти', 'келгісі келу'], ['fly', 'лететь', 'ұшу'],
      ['book tickets', 'бронировать билеты', 'билет брондау'], ['go shopping', 'ходить по магазинам', 'дүкен аралау'], ['mall', 'торговый центр', 'сауда орталығы'], ['sure', 'конечно', 'әрине'],
      ['arrangement', 'договорённость', 'келісім'], ['intention', 'намерение', 'ниет'],
    ],
    grammar: {
      title: ['Will, going to или Present Continuous?', 'Will, going to әлде Present Continuous?'],
      body: [
        'В английском три основных способа говорить о будущем:\n• {Present Continuous} — договорённость, всё уже назначено (время, место, билеты): {I\'m meeting Aidar at seven. We\'re flying on Saturday.}\n• {be going to} — намерение, план в голове: {I\'m going to buy a new jacket.}\n• {will} — решение прямо сейчас, обещание, прогноз: {I\'ll meet you at four.}\nПодсказка: если можно записать в календарь с конкретным временем — Present Continuous.',
        'Ағылшын тілінде келешек туралы айтудың негізгі үш тәсілі бар:\n• {Present Continuous} — келісім, бәрі белгіленген (уақыт, орын, билет): {I\'m meeting Aidar at seven. We\'re flying on Saturday.}\n• {be going to} — ниет, ойдағы жоспар: {I\'m going to buy a new jacket.}\n• {will} — дәл қазіргі шешім, уәде, болжам: {I\'ll meet you at four.}\nКеңес: егер оны нақты уақытымен күнтізбеге жазуға болса — Present Continuous.',
      ],
      table: [['Present Continuous (arrangement)', 'I\'m meeting Aidar at 7.'], ['going to (intention)', 'I\'m going to buy a jacket.'], ['will (decision now)', 'I\'ll meet you at four.'], ['What are you doing on Saturday?', 'asking about plans']],
      mistakes: [['I will meet Aidar at 7, we agreed yesterday.', 'I\'m meeting Aidar at 7.'], ['What will you do on Saturday? (about arrangements)', 'What are you doing on Saturday?'], ['I going to buy…', 'I\'m going to buy…']],
    },
    exercises: [
      ch(['Билеты куплены. Какая форма?', 'Билеттер алынған. Қай түрі?'], ['We will fly', "We're flying", 'We fly'], 1, ['Договорённость → Present Continuous.', 'Келісім → Present Continuous.'], '___ to Almaty on Saturday.'),
      ch(['Это намерение. Какая форма?', 'Бұл ниет. Қай түрі?'], ["I'll buy", "I'm going to buy"], 1, ['План в голове → going to.', 'Ойдағы жоспар → going to.'], '___ a new jacket today.'),
      ch(['Решение сейчас. Какая форма?', 'Қазіргі шешім. Қай түрі?'], ["I'll meet you at four.", "I'm meeting you at four."], 0, ['Только что решила → will.', 'Жаңа ғана шешті → will.'], 'Sure! ___'),
      ord(['Спроси о планах', 'Жоспарлар туралы сұра'], ['What', 'are', 'you', 'doing', 'on', 'Saturday?'], ['Present Continuous для планов.', 'Жоспарлар үшін Present Continuous.']),
      ch(['Почему Дина не пойдёт в кино?', 'Дина неге киноға бармайды?'], ['She is ill', 'She is flying to Almaty', 'She has no money'], 1, ['«My family is flying to Almaty on Saturday».', '«My family is flying to Almaty on Saturday».']),
    ],
    canDo: ['Я могу договориться о встрече и выбрать нужную форму будущего.', 'Кездесуге келісіп, келер шақтың керекті түрін таңдай аламын.'],
  },
  {
    id: 'a2-10', title: 'School Rules', topic: ['Правила · must / have to', 'Ережелер · must / have to'],
    text: [
      'At our school we have to wear a uniform from Monday to Friday. On Saturdays we don\'t have to wear it, so I usually wear jeans.',
      'You must switch off your phone in lessons, and you mustn\'t use it during tests. Students mustn\'t run in the corridors.',
      'Last year we had to take exams in May. This year I have to study harder, because the ҰБТ is in June!',
    ],
    words: [
      ['rule', 'правило', 'ереже'], ['uniform', 'форма', 'мектеп формасы'], ['switch off', 'выключать', 'өшіру'], ['during', 'во время', 'кезінде'],
      ['corridor', 'коридор', 'дәліз'], ['take an exam', 'сдавать экзамен', 'емтихан тапсыру'], ['study harder', 'учиться усерднее', 'көбірек оқу'], ['allowed', 'разрешено', 'рұқсат етілген'],
      ['must', 'должен (обязательно)', 'міндетті'], ['have to', 'приходится, нужно', 'тиіс, керек'],
    ],
    grammar: {
      title: ['Must, have to, mustn\'t, don\'t have to', 'Must, have to, mustn\'t, don\'t have to'],
      body: [
        '{must} и {have to} — обязанность: {You must switch off your phone. We have to wear a uniform.}\n{have to} чаще для внешних правил; {must} — когда говорящий сам считает это важным.\n{He / she} → {has to}. Прошлое → {had to}: {We had to take exams.}\nВАЖНО — отрицания разные по смыслу:\n• {mustn\'t} = нельзя, запрещено: {You mustn\'t run.}\n• {don\'t have to} = не обязательно, можно не делать: {We don\'t have to wear it on Saturdays.}',
        '{must} және {have to} — міндет: {You must switch off your phone. We have to wear a uniform.}\n{have to} көбіне сыртқы ережелер үшін; {must} — сөйлеуші өзі маңызды деп санағанда.\n{He / she} → {has to}. Өткен шақ → {had to}: {We had to take exams.}\nМАҢЫЗДЫ — болымсыздардың мағынасы әртүрлі:\n• {mustn\'t} = болмайды, тыйым салынған: {You mustn\'t run.}\n• {don\'t have to} = міндетті емес: {We don\'t have to wear it on Saturdays.}',
      ],
      table: [['must / have to + verb', 'We have to wear a uniform.'], ['mustn\'t + verb (= forbidden)', 'You mustn\'t use your phone.'], ['don\'t have to (= not necessary)', 'You don\'t have to come.'], ['had to (past)', 'We had to take exams.']],
      mistakes: [['He have to study.', 'He has to study.'], ['You don\'t have to run! (meaning forbidden)', 'You mustn\'t run!'], ['We must took exams last year.', 'We had to take exams last year.']],
    },
    exercises: [
      ch(['Запрещено или не обязательно?', 'Тыйым ба, міндетті емес пе?'], ["mustn't", "don't have to"], 1, ['По субботам можно не носить — не обязательно.', 'Сенбіде кимеуге болады — міндетті емес.'], 'On Saturdays we ___ wear a uniform.'),
      ch(['Запрещено или не обязательно?', 'Тыйым ба, міндетті емес пе?'], ["mustn't", "don't have to"], 0, ['Бегать нельзя — запрет.', 'Жүгіруге болмайды — тыйым.'], 'Students ___ run in the corridors.'),
      gap(['Have to в прошедшем', 'Have to өткен шақта'], 'Last year we ___ to take exams in May.', ['had'], ['Прошлое → had to.', 'Өткен шақ → had to.']),
      ch(['Где ошибка?', 'Қате қайда?'], ['She has to study.', 'She have to study.'], 1, ['She → has to.', 'She → has to.']),
      ch(['Что нужно делать на уроках?', 'Сабақта не істеу керек?'], ['Switch off your phone', 'Wear jeans', 'Run'], 0, ['«You must switch off your phone in lessons».', '«You must switch off your phone in lessons».']),
    ],
    canDo: ['Я могу рассказать о правилах: что обязательно, что запрещено, что не нужно.', 'Ережелер туралы айта аламын: не міндетті, не тыйым, не керек емес.'],
  },
  {
    id: 'a2-11', title: 'At the Doctor\'s', topic: ['Здоровье · should, симптомы', 'Денсаулық · should, белгілер'],
    text: [
      'Doctor: Good morning. What\'s the matter? Patient: I\'ve got a sore throat and a headache. I feel hot and I can\'t sleep well.',
      'Doctor: Let me check. You have a temperature of thirty-eight. It\'s probably a cold. You should stay in bed for two days and drink a lot of warm water.',
      'Doctor: You shouldn\'t go to school tomorrow. Take this medicine three times a day after meals. If you don\'t feel better in three days, you should come back.',
    ],
    words: [
      ['What\'s the matter?', 'Что случилось? (что беспокоит)', 'Не болды? (не мазалайды)'], ['sore throat', 'больное горло', 'тамақ ауруы'], ['headache', 'головная боль', 'бас ауруы'],
      ['feel hot', 'жарко, температурю', 'ыстықтау'], ['temperature', 'температура', 'дене қызуы'], ['probably', 'вероятно', 'сірә'], ['a cold', 'простуда', 'суық тию'],
      ['should', 'следует', 'керек (кеңес)'], ['three times a day', 'три раза в день', 'күніне үш рет'], ['after meals', 'после еды', 'тамақтан кейін'],
    ],
    grammar: {
      title: ['Should для советов + как описать симптомы', 'Кеңес үшін should + белгілерді сипаттау'],
      body: [
        '{should + глагол} — совет: {You should stay in bed.} {shouldn\'t} — совет не делать: {You shouldn\'t go to school.}\nВопрос за советом: {What should I do?}\nСимптомы у врача:\n• {I\'ve got a headache / a stomachache / a toothache}\n• {I\'ve got a sore throat / a cough / a temperature}\n• {My head / leg / back hurts.}\n• {I feel sick / tired / dizzy.}\n{I\'ve got} = {I have} в британском разговорном.',
        '{should + етістік} — кеңес: {You should stay in bed.} {shouldn\'t} — істемеу кеңесі: {You shouldn\'t go to school.}\nКеңес сұрау: {What should I do?}\nДәрігерде белгілерді айту:\n• {I\'ve got a headache / a stomachache / a toothache}\n• {I\'ve got a sore throat / a cough / a temperature}\n• {My head / leg / back hurts.}\n• {I feel sick / tired / dizzy.}\nБритандық ауызекі тілде {I\'ve got} = {I have}.',
      ],
      table: [['should + verb', 'You should drink water.'], ['shouldn\'t + verb', 'You shouldn\'t go out.'], ['I\'ve got a + illness', 'I\'ve got a sore throat.'], ['My … hurts.', 'My back hurts.']],
      mistakes: [['You should to rest.', 'You should rest.'], ['My head is hurt.', 'My head hurts.'], ['I have sore throat.', 'I have a sore throat.']],
    },
    exercises: [
      ch(['Выбери совет', 'Кеңесті таңда'], ['You should stay in bed.', 'You should to stay in bed.', 'You should staying in bed.'], 0, ['Should + глагол без to.', 'Should + to-сыз етістік.']),
      gap(['Вставь слово', 'Сөзді қой'], "I've got a sore ___ .", ['throat'], ['Sore throat — больное горло.', 'Sore throat — тамақ ауруы.']),
      ch(['Как правильно?', 'Қалай дұрыс?'], ['My head is hurting me very.', 'My head hurts.'], 1, ['My + часть тела + hurts.', 'My + дене мүшесі + hurts.']),
      ch(['Как часто принимать лекарство?', 'Дәріні қанша рет ішу керек?'], ['Once a day', 'Three times a day', 'Every hour'], 1, ['«three times a day after meals».', '«three times a day after meals».']),
      ord(['Спроси совета', 'Кеңес сұра'], ['What', 'should', 'I', 'do?'], ['What + should + I + verb.', 'What + should + I + verb.']),
    ],
    canDo: ['Я могу описать симптомы врачу и дать или попросить совет.', 'Дәрігерге белгілерді айтып, кеңес беріп немесе сұрай аламын.'],
  },
  {
    id: 'a2-12', title: 'How Much Flour Do We Need?', topic: ['Рецепт · much / many, a few / a little', 'Рецепт · much / many, a few / a little'],
    text: [
      'Today we\'re making baursaks! How much flour do we need? About half a kilo. How many eggs? Just two.',
      'We need a little sugar, a little salt and some warm milk. We don\'t need any butter. Be careful: if you add too much flour, the dough will be hard.',
      'There isn\'t enough oil in the bottle — we have no oil at all! Can you buy a few more things at the shop? We also need a lot of patience.',
    ],
    words: [
      ['flour', 'мука', 'ұн'], ['half a kilo', 'полкило', 'жарты келі'], ['salt', 'соль', 'тұз'], ['butter', 'сливочное масло', 'сары май'],
      ['add', 'добавлять', 'қосу'], ['dough', 'тесто', 'қамыр'], ['oil', 'масло (растительное)', 'өсімдік майы'], ['not at all', 'совсем нет', 'мүлде жоқ'],
      ['a few more', 'ещё несколько', 'тағы бірнеше'], ['patience', 'терпение', 'шыдамдылық'],
    ],
    grammar: {
      title: ['Количество: much / many, a few / a little, some / any / no', 'Мөлшер: much / many, a few / a little, some / any / no'],
      body: [
        '• {many} + исчисляемые: {How many eggs?} • {much} + неисчисляемые: {How much flour?}\n• {a lot of} — с обоими, в утверждениях: {a lot of patience, a lot of eggs}\n• {a few} + исчисляемые — несколько: {a few things}\n• {a little} + неисчисляемые — немного: {a little sugar}\n• {some} — в утверждении, {any} — в вопросе/отрицании, {no} = not any: {We have no oil = We don\'t have any oil.}\n• {too much / too many} — слишком много; {enough} — достаточно: {There isn\'t enough oil.}',
        '• {many} + саналатын: {How many eggs?} • {much} + саналмайтын: {How much flour?}\n• {a lot of} — екеуімен де, бекітуде: {a lot of patience, a lot of eggs}\n• {a few} + саналатын — бірнеше: {a few things}\n• {a little} + саналмайтын — аздап: {a little sugar}\n• {some} — бекітуде, {any} — сұрақ/болымсызда, {no} = not any: {We have no oil = We don\'t have any oil.}\n• {too much / too many} — тым көп; {enough} — жеткілікті: {There isn\'t enough oil.}',
      ],
      table: [['How many + plural', 'How many eggs?'], ['How much + uncountable', 'How much flour?'], ['a few + plural / a little + uncountable', 'a few things / a little salt'], ['no + noun = not any', 'We have no oil.']],
      mistakes: [['How many flour?', 'How much flour?'], ['a few sugar', 'a little sugar'], ['We don\'t have no oil.', 'We have no oil. / We don\'t have any oil.']],
    },
    exercises: [
      ch(['Much или many?', 'Much әлде many?'], ['many', 'much'], 1, ['Flour — неисчисляемое → much.', 'Flour — саналмайтын → much.'], 'How ___ flour do we need?'),
      ch(['A few или a little?', 'A few әлде a little?'], ['a few', 'a little'], 1, ['Salt — неисчисляемое → a little.', 'Salt — саналмайтын → a little.'], 'Add ___ salt.'),
      ch(['A few или a little?', 'A few әлде a little?'], ['a few', 'a little'], 0, ['Things — исчисляемое → a few.', 'Things — саналатын → a few.'], 'Can you buy ___ things?'),
      ch(['Где ошибка?', 'Қате қайда?'], ["We don't have any oil.", "We don't have no oil."], 1, ['Двойное отрицание нельзя.', 'Қос болымсызға болмайды.']),
      gap(['Сколько яиц нужно? (цифрой)', 'Неше жұмыртқа керек? (цифрмен)'], 'We need ___ eggs.', ['2', 'two'], ['«Just two».', '«Just two».']),
    ],
    canDo: ['Я могу говорить о количестве продуктов и понять простой рецепт.', 'Өнім мөлшері туралы айтып, қарапайым рецептті түсіне аламын.'],
  },
  {
    id: 'a2-13', title: 'Somebody Took My Bag!', topic: ['Потеря · somebody / anything / nowhere', 'Жоғалту · somebody / anything / nowhere'],
    text: [
      'Yesterday I left my bag on a bench in the park. When I came back, it was gone. Somebody took it! I looked everywhere, but I found nothing.',
      'I asked a woman: "Did you see anybody with a black bag?" "No, sorry, I didn\'t see anything."',
      'I went to the police station. There was nobody at the desk. Then my phone rang: someone found my bag and gave it to the park guard. Everything was inside!',
    ],
    words: [
      ['leave (left)', 'оставить', 'қалдыру'], ['gone', 'пропал, исчез', 'жоқ болды'], ['everywhere', 'везде', 'барлық жерде'], ['nothing', 'ничего', 'ештеңе'],
      ['anybody', 'кто-нибудь (в вопросе)', 'біреу (сұрақта)'], ['police station', 'полицейский участок', 'полиция бөлімі'], ['nobody', 'никто', 'ешкім'], ['ring (rang)', 'звонить (о телефоне)', 'шылдырлау'],
      ['guard', 'охранник', 'күзетші'], ['inside', 'внутри', 'ішінде'],
    ],
    grammar: {
      title: ['Неопределённые местоимения: some- / any- / no- / every-', 'Белгісіздік есімдіктері: some- / any- / no- / every-'],
      body: [
        '• {some-} — в утверждении: {somebody / someone, something, somewhere}\n• {any-} — в вопросе и отрицании: {anybody, anything, anywhere}\n• {no-} — «никто/ничего», глагол утвердительный: {nobody, nothing, nowhere}\n• {every-} — «все/всё/везде»: {everybody, everything, everywhere}\nВ одном предложении только одно отрицание: {I found nothing} = {I didn\'t find anything}.\nС {every-, some-, no-body} глагол в единственном числе: {Everything was inside. Nobody is here.}',
        '• {some-} — бекітуде: {somebody / someone, something, somewhere}\n• {any-} — сұрақ пен болымсызда: {anybody, anything, anywhere}\n• {no-} — «ешкім/ештеңе», етістік болымды: {nobody, nothing, nowhere}\n• {every-} — «барлығы/бәрі/барлық жерде»: {everybody, everything, everywhere}\nБір сөйлемде тек бір болымсыз: {I found nothing} = {I didn\'t find anything}.\n{every-, some-, no-body}-мен етістік жекеше: {Everything was inside. Nobody is here.}',
      ],
      table: [['somebody / something (+)', 'Somebody took it.'], ['anybody / anything (? / −)', 'Did you see anybody?'], ['nobody / nothing (= not any)', 'There was nobody.'], ['everything + singular verb', 'Everything was inside.']],
      mistakes: [['I didn\'t see nothing.', 'I didn\'t see anything.'], ['Everybody are here.', 'Everybody is here.'], ['Did you see somebody? (neutral question)', 'Did you see anybody?']],
    },
    exercises: [
      ch(['Выбери слово', 'Сөзді таңда'], ['anything', 'nothing'], 0, ['Didn\'t + any-.', 'Didn\'t + any-.'], "I didn't see ___."),
      ch(['Выбери слово', 'Сөзді таңда'], ['anybody', 'nobody'], 1, ['There was + no- (утвердительный глагол).', 'There was + no- (болымды етістік).'], 'There was ___ at the desk.'),
      ch(['Где ошибка?', 'Қате қайда?'], ['Everything was inside.', 'Everything were inside.'], 1, ['Everything → was.', 'Everything → was.']),
      gap(['Вставь слово', 'Сөзді қой'], 'I looked ___ , but I found nothing.', ['everywhere'], ['Везде — everywhere.', 'Барлық жерде — everywhere.']),
      ch(['Где была сумка в конце?', 'Сөмке соңында қайда болды?'], ['At the police station', 'With the park guard', 'Under the bench'], 1, ['«gave it to the park guard».', '«gave it to the park guard».']),
    ],
    canDo: ['Я могу рассказать о потере вещи и использовать somebody / anything / nothing.', 'Зат жоғалтқаным туралы айтып, somebody / anything / nothing қолдана аламын.'],
  },
  {
    id: 'a2-14', title: 'I Decided to Learn the Guitar', topic: ['Цели и хобби · -ing или to', 'Мақсат пен хобби · -ing әлде to'],
    text: [
      'Last year I decided to learn the guitar. I enjoy playing music, and I wanted to play songs for my friends.',
      'At first I hated practising every day, and I almost gave up. But my teacher told me to keep going. I managed to learn five songs in three months!',
      'Now I\'m thinking about joining a band. I hope to play at the school concert in spring. Would you like to listen?',
    ],
    words: [
      ['decide', 'решать', 'шешу'], ['learn the guitar', 'учиться играть на гитаре', 'гитара үйрену'], ['practise', 'практиковаться', 'жаттығу'], ['almost', 'почти', 'сәл қалды, дерлік'],
      ['give up', 'бросить, сдаться', 'тастау, бас тарту'], ['keep going', 'продолжать', 'жалғастыра беру'], ['manage to', 'суметь', 'үлгеру, қолынан келу'], ['think about', 'думать о', 'ойлану'],
      ['join a band', 'вступить в группу', 'топқа қосылу'], ['hope', 'надеяться', 'үміттену'],
    ],
    grammar: {
      title: ['Глагол + -ing или глагол + to', 'Етістік + -ing әлде етістік + to'],
      body: [
        'После одних глаголов идёт {-ing}, после других — {to + глагол}. Их надо запомнить парами.\n• {+ -ing}: {enjoy, like, love, hate, finish, keep, mind, give up, practise} → {I enjoy playing.}\n• {+ to}: {want, decide, hope, plan, learn, manage, need, would like} → {I decided to learn.}\nПосле предлогов ({about, of, at, for}) — всегда {-ing}: {thinking about joining}, {good at singing}.\n{tell / ask + человек + to}: {My teacher told me to keep going.}',
        'Кейбір етістіктерден кейін {-ing}, ал басқаларынан кейін {to + етістік} келеді. Оларды жұбымен жаттау керек.\n• {+ -ing}: {enjoy, like, love, hate, finish, keep, mind, give up, practise} → {I enjoy playing.}\n• {+ to}: {want, decide, hope, plan, learn, manage, need, would like} → {I decided to learn.}\nДемеуліктерден ({about, of, at, for}) кейін — әрқашан {-ing}: {thinking about joining}, {good at singing}.\n{tell / ask + адам + to}: {My teacher told me to keep going.}',
      ],
      table: [['enjoy / finish / give up + -ing', 'I enjoy playing.'], ['want / decide / hope + to', 'I hope to play.'], ['preposition + -ing', 'thinking about joining'], ['tell / ask + sb + to', 'He told me to practise.']],
      mistakes: [['I enjoy to play.', 'I enjoy playing.'], ['I decided learning.', 'I decided to learn.'], ['I\'m thinking about join.', 'I\'m thinking about joining.']],
    },
    exercises: [
      ch(['-ing или to?', '-ing әлде to?'], ['playing', 'to play'], 0, ['Enjoy + -ing.', 'Enjoy + -ing.'], 'I enjoy ___ music.'),
      ch(['-ing или to?', '-ing әлде to?'], ['learning', 'to learn'], 1, ['Decide + to.', 'Decide + to.'], 'I decided ___ the guitar.'),
      gap(['Поставь форму', 'Түрін қой'], "I'm thinking about ___ (join) a band.", ['joining'], ['После предлога about → -ing.', 'About демеулігінен кейін → -ing.']),
      gap(['Поставь форму', 'Түрін қой'], 'I almost gave up ___ (practise).', ['practising', 'practicing'], ['Give up + -ing.', 'Give up + -ing.']),
      ch(['Сколько песен выучил герой?', 'Кейіпкер неше ән үйренді?'], ['Three', 'Five', 'Ten'], 1, ['«I managed to learn five songs».', '«I managed to learn five songs».']),
    ],
    canDo: ['Я могу рассказать о целях и хобби, правильно выбирая -ing или to.', 'Мақсаттар мен хобби туралы -ing немесе to-ны дұрыс таңдап айта аламын.'],
  },
];
