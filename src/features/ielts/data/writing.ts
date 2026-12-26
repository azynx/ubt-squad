// Writing lab tasks. Prompts, chart figures and model answers are written for
// this course; the chart data is illustrative, not real statistics.
import type { WritingTask } from '../types';
import { WRITING_MORE } from './writingSpeakingMore';

export const WRITING_TASKS: WritingTask[] = [
  {
    id: 'wt2-free-university', task: 2, free: true, minWords: 250, minutes: 40,
    kind: ['Opinion · согласен или нет', 'Opinion · келісесің бе, жоқ па'],
    prompt: 'Some people believe that university education should be free for everyone. To what extent do you agree or disagree?',
    plan: [
      ['Введение: перефразируй тему и назови свою позицию', 'Кіріспе: тақырыпты басқаша айтып, ұстанымыңды ата'],
      ['Абзац 1: главный довод «за» + объяснение + пример', '1-абзац: «қолдайтын» негізгі уәж + түсіндіру + мысал'],
      ['Абзац 2: возражение (кто платит?) и твой ответ на него', '2-абзац: қарсы пікір (кім төлейді?) және оған жауабың'],
      ['Заключение: повтори позицию другими словами', 'Қорытынды: ұстанымыңды басқа сөздермен қайтала'],
    ],
    starters: ['I largely agree that…', 'The main argument in favour of… is that…', 'Admittedly, … . Nevertheless, …', 'In conclusion, …'],
    model:
      'It is sometimes argued that higher education should cost students nothing. I largely agree with this view, although I believe that free tuition should be combined with clear conditions.\n\nThe strongest argument for free university education is that it gives talented people an equal chance. When fees are high, young people from poorer families often choose not to apply, even if they have excellent grades. As a result, a country loses future doctors, engineers and teachers. A gifted student from a rural area, for example, may give up the idea of studying medicine simply because the family cannot afford six years of fees. In states where tuition is paid from taxes, by contrast, a student\'s background matters far less than their ability. Society as a whole benefits, because graduates tend to earn more, pay more tax and contribute to economic growth.\n\nAdmittedly, free education is expensive, and critics point out that taxpayers who never attended university would be paying for those who did. This concern is reasonable, but it overlooks the fact that everyone depends on the services graduates provide, from hospitals to schools. A nurse or an engineer who was educated at public expense serves many people who never went to university themselves. Nevertheless, public money should not be wasted. Governments could therefore require students to make satisfactory progress each year, or to work in the country for a period after graduating, in return for their free place.\n\nIn conclusion, I believe that university education should be free because it promotes fairness and benefits the whole of society. However, this support ought to depend on students taking their studies seriously, so that the investment made by taxpayers is not lost.',
    modelNote: [
      'Позиция названа во введении и не меняется. Второй абзац признаёт возражение и отвечает на него — это признак band 7.5+.',
      'Ұстаным кіріспеде аталған және өзгермейді. Екінші абзац қарсы пікірді мойындап, оған жауап береді — бұл band 7.5+ белгісі.',
    ],
  },
  {
    id: 'wt2-language-age', task: 2, minWords: 250, minutes: 40,
    kind: ['Discussion · две точки зрения', 'Discussion · екі көзқарас'],
    prompt: 'Some people think that children should begin learning a foreign language at primary school, while others believe it is better to start at secondary school. Discuss both views and give your own opinion.',
    plan: [
      ['Введение: назови обе точки зрения и свою позицию', 'Кіріспе: екі көзқарасты да, өз ұстанымыңды да ата'],
      ['Абзац 1: почему начинать в начальной школе', '1-абзац: бастауыш мектепте бастаудың себептері'],
      ['Абзац 2: почему некоторые за среднюю школу — и что ты об этом думаешь', '2-абзац: кейбіреулер неге орта мектепті қолдайды — және сен не ойлайсың'],
      ['Заключение: твой выбор и главная причина', 'Қорытынды: сенің таңдауың және негізгі себебі'],
    ],
    starters: ['On the one hand, …', 'Those who favour… argue that…', 'On the other hand, …', 'In my view, …'],
    model:
      'People disagree about the best age to begin a foreign language. While some argue that secondary school is early enough, I believe that starting at primary school brings greater benefits.\n\nOn the one hand, there are reasons to wait. Young children are still learning to read and write in their own language, and some teachers worry that a second language will confuse them or take time away from basic subjects. In addition, older pupils can understand grammar rules and study more independently, so they may make faster progress in the first months. Supporters of this view also point out that primary teachers are rarely trained as language specialists, which means that the quality of early lessons may be low.\n\nOn the other hand, the advantages of an early start seem to me more convincing. Young children imitate sounds easily and are not afraid of making mistakes, which helps them to develop natural pronunciation and confidence in speaking. Moreover, a child who begins at seven has many more years of practice than one who begins at twelve, and language learning depends heavily on time. A pupil who has heard English every week since the age of seven, for instance, tends to speak it more confidently at fifteen than a classmate who started later. Early lessons based on songs, games and stories also create a positive attitude that makes later study easier. The fear that two languages cause confusion is not supported by the experience of bilingual families, where children manage both without difficulty.\n\nIn conclusion, although older students can analyse a language more efficiently, I believe that foreign languages should be introduced at primary school, because early exposure builds both ability and enthusiasm.',
    modelNote: [
      'Обе точки зрения раскрыты, а собственное мнение видно уже во введении. Абзац с позицией автора длиннее — так показывается, какой взгляд ему ближе.',
      'Екі көзқарас та ашылған, ал автордың пікірі кіріспеден-ақ көрінеді. Автор ұстанымы бар абзац ұзағырақ — оған қай көзқарас жақын екені осылай көрсетіледі.',
    ],
  },
  {
    id: 'wt2-traffic', task: 2, minWords: 250, minutes: 40,
    kind: ['Problem / Solution · причины и меры', 'Problem / Solution · себептер мен шаралар'],
    prompt: 'In many cities, traffic congestion is becoming a serious problem. What are the causes of this problem, and what measures could be taken to solve it?',
    plan: [
      ['Введение: проблема + о чём будет эссе', 'Кіріспе: мәселе + эссе не туралы болатыны'],
      ['Абзац 1: две причины с объяснением', '1-абзац: түсіндірмесі бар екі себеп'],
      ['Абзац 2: две меры, каждая отвечает на свою причину', '2-абзац: екі шара, әрқайсысы өз себебіне жауап береді'],
      ['Заключение: главная причина и главное решение', 'Қорытынды: негізгі себеп пен негізгі шешім'],
    ],
    starters: ['One of the main causes of… is…', 'A further reason is that…', 'To tackle this problem, …', 'Another effective measure would be…'],
    model:
      'Traffic jams have become a daily experience in large cities around the world. This essay will examine the main causes of congestion and suggest some measures that could reduce it.\n\nOne of the main causes is the rapid growth in car ownership. As incomes rise, more families can afford a car, and many households now own two or three. Roads that were designed decades ago simply cannot carry so many vehicles. As a result, even a minor accident can block a whole district for hours. A further reason is that public transport is often inadequate. When buses are slow, crowded and unreliable, people naturally prefer to drive, even for short journeys, and this adds still more cars to the streets.\n\nTo tackle this problem, governments should first invest in public transport. If cities offered frequent, comfortable buses and trains with separate lanes, a large number of commuters would leave their cars at home. If a bus arrived every five minutes and had its own lane, for example, it would often be faster than driving. Another effective measure would be to charge drivers for entering the city centre at busy times. Such schemes have reduced traffic considerably in the cities that introduced them, and the money collected can be spent on improving buses and cycle paths. Finally, employers could allow staff to start work at different times or to work from home, which would spread traffic more evenly through the day.\n\nIn conclusion, congestion is caused mainly by the increasing number of private cars and by poor alternatives to driving. The most effective solution is to make public transport attractive while discouraging unnecessary car journeys.',
    modelNote: [
      'Вопрос из двух частей — и два абзаца: причины, затем меры. Каждая мера отвечает на названную причину, поэтому текст связный.',
      'Сұрақ екі бөліктен тұрады — абзац та екеу: себептер, содан кейін шаралар. Әр шара аталған себепке жауап береді, сондықтан мәтін байланысты.',
    ],
  },
  {
    id: 'wt2-remote-work', task: 2, minWords: 250, minutes: 40,
    kind: ['Advantages / Disadvantages · что перевешивает', 'Advantages / Disadvantages · қайсысы басым'],
    prompt: 'More and more people are working from home rather than in an office. Do the advantages of this development outweigh the disadvantages?',
    plan: [
      ['Введение: тренд + твой ответ, что перевешивает', 'Кіріспе: тренд + қайсысы басым деген жауабың'],
      ['Абзац 1: недостатки (тот взгляд, с которым ты согласен меньше)', '1-абзац: кемшіліктер (сен азырақ келісетін көзқарас)'],
      ['Абзац 2: преимущества и почему они важнее', '2-абзац: артықшылықтар және олардың неге маңыздырақ екені'],
      ['Заключение: прямой ответ на вопрос', 'Қорытынды: сұраққа тікелей жауап'],
    ],
    starters: ['The main drawback of… is…', 'Despite these drawbacks, …', 'The most significant benefit is…', 'On balance, …'],
    model:
      'Working from home has become increasingly common in recent years. Although this trend has some drawbacks, I believe that its advantages are more significant.\n\nThe main drawback of remote work is isolation. Employees who rarely meet their colleagues may feel lonely, and it is harder for them to learn from more experienced staff. Young employees are affected most, because they miss the informal advice that is usually picked up in an office. In addition, the boundary between work and private life can disappear when the kitchen table becomes a desk, so some people end up working longer hours than before.\n\nDespite these drawbacks, the benefits are considerable. The most significant is the time saved by not commuting. A worker who used to spend two hours a day travelling now has that time for family, exercise or rest, which improves both health and motivation. This flexibility is particularly valuable for parents and for people who live in remote areas, who might otherwise be unable to accept the job at all. Companies also gain, because they need less office space and can employ talented people who live far away. Furthermore, fewer journeys mean less traffic and lower emissions, so cities become cleaner. The problem of isolation, moreover, can be reduced: many firms now ask staff to come to the office once or twice a week, which keeps teams connected while preserving most of the flexibility.\n\nOn balance, I am convinced that the advantages of working from home outweigh the disadvantages. The loss of daily contact is real, but it can be managed, whereas the gains in time, cost and environmental impact are difficult to achieve in any other way.',
    modelNote: [
      'Ответ на вопрос «перевешивают ли» дан во введении и в заключении. Сначала идёт более слабая сторона, затем сильная — так позиция звучит убедительнее.',
      '«Басым ба» деген сұраққа жауап кіріспеде де, қорытындыда да берілген. Алдымен әлсіз жағы, содан кейін мықты жағы келеді — осылайша ұстаным сенімдірек естіледі.',
    ],
  },
  {
    id: 'wt2-social-media', task: 2, minWords: 250, minutes: 40,
    kind: ['Two-part question · два вопроса', 'Two-part question · екі сұрақ'],
    prompt: 'Many young people today spend several hours a day on social media. Why is this the case? Is this a positive or negative development?',
    plan: [
      ['Введение: тема + короткий ответ на оба вопроса', 'Кіріспе: тақырып + екі сұраққа қысқа жауап'],
      ['Абзац 1: ответ на первый вопрос — причины', '1-абзац: бірінші сұраққа жауап — себептер'],
      ['Абзац 2: ответ на второй вопрос — твоя оценка с доводами', '2-абзац: екінші сұраққа жауап — уәждері бар бағаң'],
      ['Заключение: оба ответа в одном-двух предложениях', 'Қорытынды: екі жауап бір-екі сөйлемде'],
    ],
    starters: ['There are two main reasons why…', 'This is largely because…', 'In my opinion, this is a… development', 'Overall, …'],
    model:
      'Social media now occupies a large part of young people\'s daily lives. This is mainly because these platforms are designed to hold attention, and in my opinion the development is largely negative.\n\nThere are two main reasons why teenagers and young adults spend so long online. The first is social. Friendships are increasingly maintained through messages, photos and group chats, so being absent from these platforms can mean being left out. The second reason is the design of the applications themselves. Endless feeds, notifications and short videos reward users with constant novelty, and companies deliberately use these features because their income depends on the time people spend looking at the screen.\n\nIn my opinion, this is a negative development on the whole. Hours spent scrolling are hours taken from sleep, study and physical activity, and a number of studies have linked heavy use to anxiety and poor concentration. If a teenager checks a phone every few minutes while doing homework, it becomes almost impossible to think deeply about anything. Young people also tend to compare themselves with the carefully edited lives they see online, which can damage their self-confidence. It is true that social media helps users to stay in touch and to find communities with shared interests. However, these benefits could be obtained in far less time than the several hours many people currently spend.\n\nOverall, young people use social media heavily because their social lives take place there and because the platforms are built to be difficult to leave. Although there are some advantages, I believe that the present level of use does more harm than good.',
    modelNote: [
      'Каждому вопросу отдан свой абзац. Во втором абзаце признана польза — и объяснено, почему вред всё же больше.',
      'Әр сұраққа өз абзацы берілген. Екінші абзацта пайдасы мойындалған — және зияны неге бәрібір көп екені түсіндірілген.',
    ],
  },
  {
    id: 'wt1-commuting', task: 1, free: true, minWords: 150, minutes: 20,
    kind: ['Bar chart · три способа, три года', 'Bar chart · үш тәсіл, үш жыл'],
    prompt: 'The chart below shows the percentage of people in one city who travelled to work by car, bus and bicycle in 2000, 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    chart: {
      title: 'How people travelled to work (%)', unit: '%', series: ['Car', 'Bus', 'Bicycle'],
      rows: [
        { label: '2000', values: [45, 35, 8] },
        { label: '2010', values: [52, 25, 12] },
        { label: '2020', values: [48, 18, 22] },
      ],
    },
    plan: [
      ['Введение: перефразируй условие', 'Кіріспе: шартты басқаша айт'],
      ['Overview: что осталось первым, что упало, что выросло', 'Overview: не бірінші болып қалды, не төмендеді, не өсті'],
      ['Абзац 1: машина и автобус с цифрами', '1-абзац: көлік пен автобус, сандармен'],
      ['Абзац 2: велосипед и сравнение с автобусом', '2-абзац: велосипед және автобуспен салыстыру'],
    ],
    starters: ['The bar chart compares…', 'Overall, …', 'In 2000, … This figure rose to…', 'By contrast, …'],
    model:
      'The bar chart compares the proportion of commuters in one city who travelled to work by car, bus and bicycle in 2000, 2010 and 2020.\n\nOverall, the car remained the most common way of getting to work throughout the period. Bus use fell steadily, while cycling became considerably more popular, overtaking the bus by 2020.\n\nIn 2000, 45% of commuters drove to work. This figure rose to a peak of 52% in 2010 before falling slightly to 48% ten years later. By contrast, the share of people travelling by bus declined in every year shown, from 35% in 2000 to 25% in 2010 and just 18% in 2020, roughly half its original level.\n\nCycling followed the opposite pattern. Only 8% of commuters cycled in 2000, but the proportion increased to 12% in 2010 and then almost doubled to 22% in 2020. As a result, the bicycle, which had been by far the least used of the three, ended the period four percentage points ahead of the bus.',
    modelNote: [
      'Overview стоит вторым абзацем и не содержит цифр. Данные сгруппированы и сравниваются, а не перечисляются подряд.',
      'Overview екінші абзац болып тұр және онда сан жоқ. Деректер қатарынан тізілмей, топталып салыстырылған.',
    ],
  },
  {
    id: 'wt1-teen-time', task: 1, minWords: 150, minutes: 20,
    kind: ['Table · четыре занятия, два года', 'Table · төрт іс, екі жыл'],
    prompt: 'The chart below shows the average number of hours per week that teenagers in one country spent on four activities in 2005 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    chart: {
      title: 'Hours per week spent by teenagers', unit: 'h', series: ['2005', '2020'],
      rows: [
        { label: 'Watching TV', values: [14, 6] },
        { label: 'Internet', values: [5, 21] },
        { label: 'Sport', values: [6, 5] },
        { label: 'Reading', values: [4, 3] },
      ],
    },
    plan: [
      ['Введение: перефразируй условие', 'Кіріспе: шартты басқаша айт'],
      ['Overview: что резко выросло, что упало, что почти не изменилось', 'Overview: не күрт өсті, не төмендеді, не өзгермеді дерлік'],
      ['Абзац 1: телевизор и интернет — главные изменения', '1-абзац: теледидар мен интернет — негізгі өзгерістер'],
      ['Абзац 2: спорт и чтение — малые изменения', '2-абзац: спорт пен оқу — шағын өзгерістер'],
    ],
    starters: ['The chart shows how many hours…', 'Overall, …', '…, almost three times the figure for…', 'The other two activities…'],
    model:
      'The chart shows how many hours per week teenagers in one country spent on four leisure activities in 2005 and 2020.\n\nOverall, time spent online increased dramatically, while television viewing fell sharply. Sport and reading changed very little and remained the least time-consuming activities in both years.\n\nIn 2005, watching television was the main activity, at 14 hours a week, almost three times the figure for internet use (5 hours). By 2020 the position had been reversed: teenagers spent 21 hours a week online, more than four times as long as in 2005, whereas television viewing had dropped to 6 hours, less than half its earlier level.\n\nThe other two activities saw only minor falls. Time devoted to sport decreased from 6 to 5 hours a week, and reading declined from 4 to 3 hours. Consequently, in 2020 teenagers spent more time on the internet than on the other three activities combined.',
    modelNote: [
      'Сравнения выражены по-разному: «almost three times», «more than four times as long», «less than half». Последнее предложение делает вывод из цифр, а не объясняет причины.',
      'Салыстырулар әртүрлі берілген: «almost three times», «more than four times as long», «less than half». Соңғы сөйлем себепті түсіндірмейді, сандардан қорытынды жасайды.',
    ],
  },
  ...WRITING_MORE,
];
