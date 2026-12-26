export type Copy = readonly [string, string];
export type Task = {
  kind: 'choice' | 'evidence' | 'order';
  prompt: string | Copy;
  options: string[];
  key: number[];
  why: Copy;
  proof?: string;
};
export type Lesson = {
  station: string; skill: Copy; tip: Copy;
  example: [string, string]; walkthrough: Copy; passage: string; tasks: Task[];
};

function choice(prompt: Task['prompt'], options: string[], answer: number, why: Copy, proof?: string): Task {
  return { kind: 'choice', prompt, options, key: [answer], why, proof };
}
function verdict(statement: string, answer: number, why: Copy, proof?: string) {
  return choice(statement, ['True', 'False', 'Not Given'], answer, why, proof);
}
function evidence(prompt: Copy, passage: string, answer: number, why: Copy): Task {
  return {kind: 'evidence', prompt, options: passage.split(/(?<=\.) /), key: [answer], why};
}
function build(options: string[], key: number[], why: Copy): Task {
  return {kind: 'order', prompt: ['Собери перефразированную фразу', 'Мағынасы бір сөйлем құрастыр'], options, key, why};
}

const cinema = 'The old cinema reopened in April and shows films daily. Students can attend weekday screenings free of charge. Weekend tickets cost £6 for everyone.';
const market = 'Some of the market stalls accept cash only. Every stall displays its prices. Most vendors arrive before eight.';
const museum = 'The museum runs two evening tours each Friday. Both tours start in the main hall. Visitors may take photos, but flash is prohibited.';
const archive = 'The archive received 240 photographs in May, twice as many as in April. In June the total fell by 40. Only half of the June photographs were in colour.';
const roof = 'The station roof once sheltered steam trains. Today it collects rainwater for a nearby garden. The system has cut the garden’s use of tap water by a third.';
const studio = 'In 2019 the studio moved from Soho to the South Bank. The move brought it closer to its main clients. It also gave the team space for a second editing room.';
const finalText = 'In 2022 a group of volunteers began digitising photographs of London. The first collection contained 800 images, most of them donated by local families. A year later, the team added another 400 images. Although the original photographs remain in storage, anyone can view the digital copies online at no cost. Researchers must book in advance to examine the originals. The archive plans to add audio interviews, but recording has not yet begun.';

export const route: Lesson[] = [
  {
    station: 'Westminster', skill: ['Перефразирование', 'Басқаша айту'],
    tip: ['Вопрос часто повторяет мысль другими словами. Сначала найди, кто что делает и при каком условии. Затем сравни смысл.', 'Сұрақта ой басқа сөздермен берілуі мүмкін. Кім, не істейді және қандай жағдайда? Мағынасын салыстыр.'],
    example: ['Admission is complimentary.', 'You can enter for free.'],
    walkthrough: ['Admission — это вход. В объявлении complimentary означает «без дополнительной платы». А вот complimentary remarks — уже «похвальные отзывы». Проверь контекст перед заменой.', 'Admission — кіру. Хабарландырудағы complimentary «ақысыз» дегенді білдіреді. Ал complimentary remarks — «мақтау сөздер». Сөзді алмастырмас бұрын мәнмәтінге қара.'],
    passage: cinema, tasks: [
      choice(['Какое выражение значит «бесплатно»?', 'Қай тіркес «тегін» дегенді білдіреді?'], ['weekday screenings', 'free of charge', 'for everyone'], 1,
        ['Charge здесь означает плату. Free of charge означает, что платить не нужно.', 'Charge бұл жерде төлем деген сөз. Free of charge — ақысыз.'], 'free of charge'),
      evidence(['Найди предложение, которое доказывает, что в субботу студенту нужен платный билет.', 'Сенбіде студент билетке ақша төлейтінін дәлелдейтін сөйлемді тап.'], cinema, 2,
        ['Saturday входит в weekend, а everyone включает студентов.', 'Saturday — демалыс күні. Everyone сөзіне студенттер де кіреді.']),
      build(['on weekdays.', 'pay nothing', 'Students', 'for films'], [2,1,3,0],
        ['Pay nothing заменяет free of charge. Условие on weekdays сохраняет смысл.', 'Pay nothing пен free of charge мағыналас. On weekdays шарты сақталды.']),
      verdict('Students can watch films for free every day.', 1,
        ['Every day включает выходные. В выходные все платят £6.', 'Every day демалыс күндерін де қамтиды. Сол күндері бәрі £6 төлейді.'], 'Weekend tickets cost £6 for everyone.'),
    ],
  },
  {
    station: 'Borough Market', skill: ['Слова-ограничители', 'Мөлшер сөздері'],
    tip: ['Отмечай some, most, every и only. Если текст говорит «некоторые», нельзя автоматически заключить «все» или «только некоторые».', 'Some, most, every және only сөздерін байқа. «Кейбірі» дегеннен бірден «бәрі» немесе «кейбірі ғана» деген қорытынды шықпайды.'],
    example: ['Most shops open early.', 'More than half open early.'],
    walkthrough: ['Представь десять магазинов. Если шесть открываются рано, обе фразы верны. Если ровно пять, обе неверны. Слово most не даёт точного числа.', 'Он дүкенді елестет. Алтауы ерте ашылса, екі сөйлем де дұрыс. Дәл бесеуі ерте ашылса, екеуі де қате. Most нақты санды көрсетпейді.'],
    passage: market, tasks: [
      evidence(['Где сказано, что цены видны у каждого продавца?', 'Барлық сауда орнында баға көрсетілгенін қай сөйлем дәлелдейді?'], market, 1,
        ['Every stall означает каждую торговую точку без исключения.', 'Every stall — барлық сауда орны.']),
      verdict('More than half the vendors arrive before 8 am.', 0,
        ['Most означает больше половины.', 'Most дегеніміз — жартысынан көбі.'], 'Most vendors arrive before eight.'),
      verdict('Every stall accepts card payments.', 1,
        ['Cash only исключает карты хотя бы в части торговых точек.', 'Cash only кейбір сауда орындары карта қабылдамайтынын білдіреді.'], 'Some of the market stalls accept cash only.'),
      verdict('Exactly twelve vendors arrive before eight.', 2,
        ['Most сообщает долю, а точного числа нет.', 'Most үлесті көрсетеді. Нақты сан берілмеген.']),
    ],
  },
  {
    station: 'South Kensington', skill: ['False или Not Given?', 'False әлде Not Given?'],
    tip: ['True подтверждается текстом. Для False найди противоречие. Когда нельзя доказать ни утверждение, ни обратное, выбирай Not Given.', 'True мәтінмен расталады. False үшін қайшылық тап. Екі жаққа да дәлел жоқ болса, Not Given таңда.'],
    example: ['The tour lasts an hour.', 'It costs £5. → Not Given'],
    walkthrough: ['Час — длительность экскурсии. Вопрос касается цены. В тексте нет ни цены, ни слова free, поэтому £5 нельзя подтвердить или опровергнуть.', 'Бір сағат — экскурсия ұзақтығы. Ал сұрақ баға туралы. Мәтінде баға да, free сөзі де жоқ, сондықтан £5 екенін растай да, жоққа шығара да алмаймыз.'],
    passage: museum, tasks: [
      verdict('The two Friday evening tours start in different places.', 1,
        ['Обе группы начинают в одном зале. Это прямое противоречие.', 'Екі топ та бір залдан бастайды. Бұл тікелей қайшылық.'], 'Both tours start in the main hall.'),
      verdict('The Friday tours are led by volunteers.', 2,
        ['О ведущих экскурсий ничего не сказано.', 'Экскурсияны кім өткізетіні айтылмаған.']),
      verdict('Taking photographs without a flash is allowed.', 0,
        ['Запрещена только вспышка. Фотографировать разрешено.', 'Тек жарқылға тыйым салынған. Суретке түсіруге болады.'], 'Visitors may take photos, but flash is prohibited.'),
      evidence(['Найди доказательство того, что за вечер проходит больше одной экскурсии.', 'Кешке бірден көп экскурсия өтетінін дәлелде.'], museum, 0,
        ['Two evening tours задаёт точное количество.', 'Two evening tours нақты санды көрсетеді.']),
    ],
  },
  {
    station: 'Waterloo', skill: ['Числа и сравнения', 'Сандар мен салыстыру'],
    tip: ['Подчеркни единицу измерения и точку отсчёта. Fell by показывает размер изменения, fell to показывает итог.', 'Өлшем бірлігі мен бастапқы санды белгіле. Fell by өзгеріс мөлшерін, fell to соңғы мәнді көрсетеді.'],
    example: ['Sales fell by 10 from 50.', 'Sales fell to 40.'],
    walkthrough: ['Начни с 50. Слово by даёт величину снижения. Вычитаем 10 и получаем 40. Если бы было fell to 10, итогом стало бы 10.', '50-ден баста. By төмендеу мөлшерін көрсетеді. 10-ды азайтсақ, 40 қалады. Fell to 10 болса, соңғы мән 10 болар еді.'],
    passage: archive, tasks: [
      choice('How many photographs arrived in April?', ['480','120','200'], 1,
        ['В мае было вдвое больше, чем в апреле. Делим 240 на два.', 'Мамырда сәуірден екі есе көп болды. 240-ты екіге бөлеміз.'], 'twice as many as in April'),
      choice('What was the June total?', ['40','280','200'], 2,
        ['Fell by 40 означает 240 − 40 = 200.', 'Fell by 40 дегеніміз 240 − 40 = 200.'], 'In June the total fell by 40.'),
      choice('How many June images were in colour?', ['100','120','20'], 0,
        ['Половина июньских 200 снимков — 100.', 'Маусымдағы 200 суреттің жартысы — 100.'], 'Only half of the June photographs were in colour.'),
      verdict('The archive received more photographs in June than in April.', 0,
        ['В июне пришло 200, в апреле 120. Сравнивай именно эти месяцы.', 'Маусымда 200, сәуірде 120 түсті. Дәл осы айларды салыстыр.']),
    ],
  },
  {
    station: 'King’s Cross', skill: ['Главная мысль', 'Негізгі ой'],
    tip: ['Сформулируй тему и то, что о ней говорится. Хороший заголовок охватывает весь абзац. Деталь из первой строки может отвлекать.', 'Тақырыпты және автордың ол туралы не айтқанын анықта. Жақсы тақырыпша бүкіл абзацты қамтиды.'],
    example: ['A former bank now houses paintings.', 'A new use for an old building'],
    walkthrough: ['A former bank описывает прошлое, now houses paintings — настоящее. Заголовок о смене назначения здания связывает обе части. Заголовок о деньгах объяснил бы лишь первое слово.', 'A former bank өткенді, now houses paintings қазіргі қызметін сипаттайды. Ғимараттың жаңа қызметі туралы тақырып екі бөлікті де біріктіреді.'],
    passage: roof, tasks: [
      choice('Choose the best heading.', ['The history of steam trains','How a station roof helps save water','A guide to London gardens'], 1,
        ['Крыша, сбор воды и экономия связаны во всех трёх предложениях. Паровозы упомянуты для контраста.', 'Шатыр, су жинау және үнемдеу бүкіл мәтінді байланыстырады. Пойыздар тек салыстыру үшін аталған.']),
      evidence(['Выбери предложение с измеримым результатом.', 'Нақты нәтижені көрсететін сөйлемді таңда.'], roof, 2,
        ['By a third показывает, насколько сократился расход воды.', 'By a third су шығыны қаншаға азайғанын көрсетеді.']),
      build(['collects', 'for a garden.', 'The roof', 'rainwater'], [2,0,3,1],
        ['Сохранили объект, действие и цель.', 'Нысан, әрекет және мақсат сақталды.']),
      verdict('The garden no longer needs any tap water.', 1,
        ['Расход сократился на треть. Две трети остались.', 'Шығын үштен бірге азайды. Үштен екі бөлігі қалды.'], 'cut the garden’s use of tap water by a third'),
    ],
  },
  {
    station: 'South Bank', skill: ['Связи между фразами', 'Сөйлемдер байланысы'],
    tip: ['Подставляй вместо it или they возможное существительное. Проверь, сохраняется ли логика. Иногда местоимение обозначает целое событие.', 'It немесе they орнына ықтимал зат есімді қой. Мағынасы сақтала ма? Есімдік тұтас оқиғаны да білдіруі мүмкін.'],
    example: ['The train was late. This upset Mia.', 'This = the delay'],
    walkthrough: ['Замени This на The delay. Получится The delay upset Mia. Слово This отсылает ко всей ситуации с опозданием поезда, а не к самому поезду.', 'This орнына The delay қой. The delay upset Mia шығады. This пойыздың өзіне емес, оның кешіккеніне қатысты.'],
    passage: studio, tasks: [
      choice('What does “it” in “brought it closer” refer to?', ['The studio','The move','Soho'], 0,
        ['К клиентам приблизилась студия.', 'Клиенттерге студия жақындады.'], 'The move brought it closer to its main clients.'),
      choice('What does “It” at the start of the final sentence refer to?', ['The editing room','A client','The move'], 2,
        ['Also вводит второе следствие переезда.', 'Also көшудің екінші нәтижесін көрсетеді.'], 'It also gave the team space'),
      evidence(['Где говорится о дополнительной площади?', 'Қосымша орын туралы қай жерде айтылған?'], studio, 2,
        ['Space for a second editing room означает место для ещё одной монтажной.', 'Space for a second editing room екінші монтаж бөлмесіне орын барын білдіреді.']),
      verdict('Saving money was the main reason for moving.', 2,
        ['Описаны результаты переезда. Его главная причина неизвестна.', 'Көшудің нәтижелері айтылған. Басты себебі белгісіз.']),
    ],
  },
  {
    station: 'London Bridge', skill: ['Итоговый тест', 'Қорытынды сынақ'],
    tip: ['Прочитай текст целиком. Проверь каждый ответ по тексту. В финале разбор откроется после всех шести вопросов.', 'Мәтінді толық оқы. Әр жауапты мәтінмен тексер. Талдау алты сұрақтан кейін ашылады.'],
    example: ['6 questions', 'Reading challenge'],
    walkthrough: ['Сначала найди тему абзаца, затем сравни числа и ограничения. Если утверждение звучит правдоподобно, всё равно проверь, есть ли в тексте доказательство.', 'Алдымен абзац тақырыбын тап, содан кейін сандар мен шектеулерді салыстыр. Тұжырым шындыққа ұқсаса да, дәлелін мәтіннен ізде.'],
    passage: finalText, tasks: [
      choice('Which heading best fits this passage?', ['How to record an interview','Making London’s photo archive accessible','Why local families left London'],1,
        ['Основная тема — цифровая коллекция и доступ к ней.', 'Негізгі тақырып — цифрлық жинақ және оны көру мүмкіндігі.']),
      verdict('More than half the first collection came from local families.',0,
        ['Most of them означает больше половины этих снимков.', 'Most of them суреттердің жартысынан көбін білдіреді.']),
      choice('How many images had been collected after the second batch was added?', ['400','800','1,200'],2,
        ['К первым 800 добавили ещё 400 через год.', 'Бір жылдан кейін алғашқы 800 суретке тағы 400 қосылды.'], 'A year later, the team added another 400 images.'),
      verdict('There is no fee for viewing the digital images online.',0,
        ['No fee перефразирует at no cost.', 'No fee мен at no cost мағыналас.'], 'anyone can view the digital copies online at no cost'),
      verdict('Researchers can inspect the originals without a reservation.',1,
        ['Must book in advance означает обязательную предварительную запись.', 'Must book in advance алдын ала жазылуды міндеттейді.'], 'Researchers must book in advance to examine the originals.'),
      verdict('The first audio interview will be with a photographer.',2,
        ['Запись ещё не началась. Кого пригласят первым, в тексте не сказано.', 'Жазу әлі басталған жоқ. Алғашқы сұхбат кіммен өтетіні айтылмаған.']),
    ],
  },
];
