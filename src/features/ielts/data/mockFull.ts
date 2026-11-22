import type { Bi } from '../types';

export interface MockWritingTask {
  task: 1 | 2;
  kind: Bi;
  prompt: string;
  chart?: { title: string; unit: string; series: string[]; rows: Array<{ label: string; values: number[] }> };
  minWords: number;
  minutes: number;
  plan: Bi[];
  model: string;
}

export interface MockSpeakingExam {
  part1Topic: Bi;
  part1: string[];
  part2Title: string;
  part2Bullets: string[];
  part3Topic: Bi;
  part3: string[];
  phrases: string[];
  modelNote: Bi;
}

export interface MockExtra {
  n: number;
  theme: Bi;
  writing: [MockWritingTask, MockWritingTask];
  speaking: MockSpeakingExam;
}

const W = (ru: string, kk: string): Bi => [ru, kk];

export const MOCK_EXTRAS: Record<number, MockExtra> = {
  1: {
    n: 1,
    theme: W('Энергетика, удалённая работа и путешествия', 'Энергетика, қашықтан жұмыс және саяхат'),
    writing: [
      {
        task: 1,
        kind: W('Столбчатая диаграмма', 'Бағандық диаграмма'),
        prompt: 'The chart shows the percentage of electricity generated from wind and solar power in three countries in 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
        chart: {
          title: 'Clean Electricity Share (%)',
          unit: '%',
          series: ['2015', '2025'],
          rows: [
            { label: 'Germany', values: [21, 46] },
            { label: 'Spain', values: [24, 52] },
            { label: 'Kazakhstan', values: [4, 19] },
          ],
        },
        minWords: 150,
        minutes: 20,
        plan: [
          W('Перефраз: что, где, какие годы и единицы (%).', 'Қайта баяндау: не, қайда, жылдар мен өлшем (%).'),
          W('Overview: во всех трёх странах доля заметно выросла; Испания лидирует в оба года.', 'Overview: үш елде де үлес айтарлықтай өсті; Испания екі жылда да көш бастады.'),
          W('Body 1: Испания и Германия — высокий старт и скачок выше 45%.', 'Body 1: Испания мен Германия — жоғары старт және 45%-дан асу.'),
          W('Body 2: Казахстан — самый низкий процент, но почти пятикратный относительный рост.', 'Body 2: Қазақстан — ең төмен үлес, бірақ шамамен бес есе өсім.'),
        ],
        model: 'The bar chart compares the proportion of electricity produced from wind and solar sources across Germany, Spain, and Kazakhstan in two benchmark years, 2015 and 2025.\n\nOverall, reliance on clean energy expanded substantially in every country over the decade shown. Spain consistently recorded the highest renewable share in both years, whereas Kazakhstan started from a minimal base yet achieved the fastest proportional increase.\n\nLooking first at the European nations, Spain led in 2015 with wind and solar supplying 24% of total power, marginally ahead of Germany at 21%. By 2025, clean generation in both economies had climbed steeply: Spain crossed the halfway threshold to reach 52%, an increase of 28 percentage points, while Germany more than doubled its output to 46%.\n\nBy sharp contrast, Kazakhstan depended far less on renewable power at the outset, generating merely 4% of electricity from wind and sun in 2015. Nevertheless, its share rose nearly fivefold to 19% by 2025, trimming part of the initial gap.',
      },
      {
        task: 2,
        kind: W('Мнение (Agree / Disagree)', 'Пікір (Agree / Disagree)'),
        prompt: 'Many companies now allow employees to work remotely for most of the week. Do the advantages of this trend outweigh the disadvantages?',
        minWords: 250,
        minutes: 40,
        plan: [
          W('Введение: перефраз + ясный тезис («преимущества перевешивают»).', 'Кіріспе: қайта баяндау + нақты тезис («артықшылығы басым»).'),
          W('Body 1 (Минусы): ослабление командной связи и размытие границ отдыха.', 'Body 1 (Кемшіліктері): командалық байланыстың әлсіреуі және демалыс шегінің жойылуы.'),
          W('Body 2 (Преобладающие плюсы): экономия часов в пробках, снижение выбросов и доступ к талантам.', 'Body 2 (Басым артықшылықтар): жол уақытын үнемдеу, экология және кадр таңдауы.'),
          W('Заключение: итог с условием гибридного ритма.', 'Қорытынды: гибридтік формат шартымен түйін.'),
        ],
        model: 'Flexible work arrangements that allow employees to perform most of their duties away from corporate headquarters have become commonplace across knowledge industries. Although shifting away from physical offices introduces social and mentoring hurdles, I strongly believe its economic, personal, and environmental benefits far outweigh the drawbacks.\n\nAdmittedly, working predominantly from home poses legitimate risks for team cohesion and career development. Early-career recruits often learn crucial soft skills by observing senior colleagues handle clients or debug urgent problems in person, something scheduled video calls rarely replicate naturally. Furthermore, without a clear physical boundary between a desk and a living room, conscientious employees frequently struggle to disconnect in the evening, raising the threat of gradual burnout, eye fatigue, and prolonged social isolation.\n\nNevertheless, these manageable drawbacks pale beside the broader societal gains. Eliminating daily rush-hour commutes hands workers back up to ten hours every week for family care, exercise, or further study, noticeably boosting morale and employee retention. For example, parents can accompany younger children to school calmly instead of racing trains across congested suburbs. On a city-wide level, fewer peak-hour cars ease road crowding and trim transport emissions immediately. Equally important, remote hiring lets employers recruit talented engineers, designers, and educators living in smaller regional towns rather than squeezing everyone into unaffordable capital housing markets, spreading opportunity and disposable income more evenly across nations.\n\nIn conclusion, provided organisations schedule regular in-person workshops to mentor junior staff and guard against overwork, the autonomy, environmental relief, and wider talent inclusion offered by remote work decisively outweigh its disadvantages.',
      },
    ],
    speaking: {
      part1Topic: W('Ежедневные привычки и технологии', 'Күнделікті әдеттер мен технология'),
      part1: [
        'Do you prefer reading news on your phone or on paper?',
        'What app do you open first in the morning, and why?',
        'How much time do you usually spend away from screens each day?',
        'Would you like to work from home in the future?',
      ],
      part2Title: 'Describe a memorable journey you made by public transport.',
      part2Bullets: [
        'Where you travelled from and to',
        'Who you were travelling with',
        'What interesting things you saw along the way',
        'And explain why this trip stayed in your memory',
      ],
      part3Topic: W('Будущее городов и транспорта', 'Қалалар мен көліктің болашағы'),
      part3: [
        'How can cities persuade drivers to switch to public transport?',
        'Do you think remote work will reduce traffic permanently?',
        'Should governments subsidise train tickets across long distances?',
        'How might cities change physically if fewer people commute daily?',
      ],
      phrases: ['immediately springs to mind', 'cut down on commuting', 'strike a healthy balance', 'in stark contrast to'],
      modelNote: W('В Part 2 удерживай прошлые времена (Past Simple + Past Continuous) и опиши хотя бы одну неожиданную деталь в пути.', 'Part 2-де өткен шақтарды (Past Simple + Past Continuous) сақтап, жолдағы кемінде бір тосын детальді сипатта.'),
    },
  },
  2: {
    n: 2,
    theme: W('Чтение, библиотеки и урбанистика', 'Оқу, кітапханалар және урбанистика'),
    writing: [
      {
        task: 1,
        kind: W('Сравнительный график', 'Салыстырмалы график'),
        prompt: 'The chart shows annual library visits per 1,000 residents across three age groups in 2010 and 2024. Summarise the main features and make comparisons.',
        chart: {
          title: 'Annual Library Visits (per 1,000)',
          unit: 'visits',
          series: ['2010', '2024'],
          rows: [
            { label: 'Ages 12–17', values: [420, 310] },
            { label: 'Ages 18–34', values: [280, 490] },
            { label: 'Ages 55+', values: [510, 540] },
          ],
        },
        minWords: 150,
        minutes: 20,
        plan: [
          W('Перефраз: годовые визиты в библиотеку на 1000 жителей по трём возрастным группам.', 'Қайта баяндау: үш жас тобы бойынша жылдық кітапханаға бару жиілігі.'),
          W('Overview: старшая группа осталась самой активной; молодёжь 18–34 резко выросла, а подростки снизились.', 'Overview: егде топ ең белсенді болды; 18–34 жас күрт өсті, жасөспірімдер азайды.'),
          W('Body 1: рост группы 18–34 (коворкинги и учёба) и стабильность 55+.', 'Body 1: 18–34 тобының өсуі мен 55+ тұрақтылығы.'),
          W('Body 2: спад у подростков 12–17.', 'Body 2: 12–17 жасөспірімдер тобындағы төмендеу.'),
        ],
        model: 'The bar chart compares the average number of annual public library visits per 1,000 residents among three demographic cohorts in 2010 and 2024.\n\nOverall, residents aged 55 and above remained the most frequent visitors in both periods, whereas young adults aged 18 to 34 experienced the most dramatic growth. Conversely, teenage usage moved in the opposite direction, dropping noticeably over the fourteen-year span.\n\nTurning to the adult cohorts, older citizens visited 510 times per 1,000 people in 2010 and rose gently to 540 by 2024, retaining top position by a comfortable margin. Even more strikingly, attendance among 18-to-34-year-olds surged from just 280 visits—the lowest rate in 2010—to 490 in 2024, climbing by three-quarters and nearly overtaking the oldest age bracket.\n\nIn sharp contrast, adolescents aged 12 to 17 turned away from library buildings. Their visits declined from 420 per 1,000 in 2010 to 310 in 2024, falling by more than a quarter to become the least active group.',
      },
      {
        task: 2,
        kind: W('Обсуждение обеих сторон', 'Екі көзқарасты талқылау'),
        prompt: 'Some people think paper books will soon disappear as digital screens take over. Others believe printed books will always remain popular. Discuss both views and give your own opinion.',
        minWords: 250,
        minutes: 40,
        plan: [
          W('Введение: оба взгляда + тезис (бумажные книги сохранятся в нише глубокого чтения).', 'Кіріспе: екі көзқарас + тезис (қағаз кітаптар терең оқу саласында сақталады).'),
          W('Body 1: аргументы в пользу экранов (цена, вес, мгновенный поиск и озвучка).', 'Body 1: экран пайдасына дәлелдер (баға, салмақ, іздеу және дыбыстау).'),
          W('Body 2: почему печать выживет (фокус без уведомлений, память, тактильность).', 'Body 2: қағаз кітап неге сақталады (зейін, жады, тактильдік әсер).'),
          W('Заключение: сосуществование, но не исчезновение бумаги.', 'Қорытынды: екеуінің қатар өмір сүруі.'),
        ],
        model: 'Tablets, dedicated e-readers, and audiobook subscriptions have transformed daily reading habits, leading some observers to predict the complete demise of paper volumes. Others maintain that printed editions possess enduring advantages that software cannot imitate. Having considered both perspectives, I believe digital formats will dominate everyday reference, yet physical books will remain deeply valued.\n\nAdvocates of screens highlight clear logistical efficiency. A compact smartphone or thin tablet can house thousands of academic textbooks, journals, and novels without straining a student’s backpack or requiring storage shelves inside small city apartments. Instant keyword search, adjustable fonts, and built-in bilingual dictionaries help language learners read unfamiliar texts much faster. In addition, inexpensive digital licensing makes rare or newly published titles available immediately to scholars living in isolated provinces or rural schools without nearby bookshops.\n\nNevertheless, printed pages guard something increasingly scarce in modern life: sustained, unbroken attention. Reading on multi-purpose devices routinely exposes readers to message pop-ups, banners, and social notifications that fragment concentration within minutes. By contrast, a paper book anchors visual memory cleanly to physical left and right pages, a spatial layout that cognitive studies associate with stronger long-term recall of dense arguments. Beyond academic focus, printed books endure without batteries, serve as cherished personal gifts and family keepsakes, and anchor calming screen-free evening rituals that give tired eyes welcome rest.\n\nIn conclusion, while screens have clearly captured fast news and mobile commuting time, the concentration, sensory calm, and cultural permanence of physical books will guarantee their continued popularity alongside digital libraries.',
      },
    ],
    speaking: {
      part1Topic: W('Книги и привычки чтения', 'Кітаптар мен оқу әдеттері'),
      part1: [
        'Did you enjoy reading books when you were a child?',
        'Do you prefer reading non-fiction or stories, and why?',
        'Have you ever visited a local library recently?',
        'Is reading still popular among young people in your country?',
      ],
      part2Title: 'Describe a book or article that changed how you see a topic.',
      part2Bullets: [
        'What the book or article was about',
        'When and why you decided to read it',
        'Which idea inside it surprised you most',
        'And explain how it influenced your daily thinking',
      ],
      part3Topic: W('Знания в цифровую эпоху', 'Цифрлық дәуірдегі білім'),
      part3: [
        'Should cities keep funding physical libraries when information is online?',
        'How does reading long texts compare with watching short educational videos?',
        'Why do people sometimes distrust online news sources?',
        'What role do schools play in building critical reading skills?',
      ],
      phrases: ['uninterrupted attention', 'stand the test of time', 'on balance', 'deep comprehension'],
      modelNote: W('В Part 3 сравнивай форматы (книга vs короткие ролики) через конкретные эффекты на память и внимание.', 'Part 3-те форматтарды (кітап vs қысқа видео) есте сақтау мен зейінге әсері арқылы салыстыр.'),
    },
  },
  3: {
    n: 3,
    theme: W('Питание, спорт и здоровый образ жизни', 'Тамақтану, спорт және салауатты өмір'),
    writing: [
      {
        task: 1,
        kind: W('Групповой график', 'Топтық график'),
        prompt: 'The chart shows the weekly hours students spend exercising vs using social media in three university years. Summarise the main features and make comparisons.',
        chart: {
          title: 'Weekly Hours: Sport vs Social Media',
          unit: 'hrs',
          series: ['Sport', 'Social Media'],
          rows: [
            { label: 'Year 1', values: [6, 14] },
            { label: 'Year 2', values: [5, 17] },
            { label: 'Year 3', values: [4, 21] },
          ],
        },
        minWords: 150,
        minutes: 20,
        plan: [
          W('Перефраз: часы спорта и соцсетей среди студентов трёх курсов.', 'Қайта баяндау: үш курс студенттерінің спорт және әлеуметтік желі уақыты.'),
          W('Overview: экранное время резко растёт с курса на курс, тогда как спорт плавно падает.', 'Overview: курс өскен сайын экран уақыты өсіп, спорт біртіндеп азаяды.'),
          W('Body 1: показатели Year 1 и Year 2 с точными цифрами.', 'Body 1: 1 және 2-курс деректері нақты сандармен.'),
          W('Body 2: максимальный разрыв на Year 3 (21 час против 4).', 'Body 2: 3-курстағы ең үлкен алшақтық (21 сағатқа қарсы 4 сағат).'),
        ],
        model: 'The bar chart illustrates the average weekly hours devoted to physical exercise and social media platforms by university students across their first, second, and third academic years.\n\nOverall, a clear inverse relationship emerges across the degree timeline: screen hours climbed steadily with each advancing year, while time dedicated to athletic activity declined gradually, considerably widening the gap between the two daily habits.\n\nDuring Year 1, undergraduates spent an average of 14 hours per week browsing social networks—already more than twice the 6 hours committed to physical training and campus team sports. By Year 2, online engagement rose by three hours to 17 weekly hours, whereas exercise edged down correspondingly by one hour from 6 to 5 hours.\n\nThis imbalance became most pronounced among third-year learners preparing for graduation. While weekly sport fell further to just 4 hours, social media consumption surged to a peak of 21 hours per week—exceeding physical activity by more than a five-to-one margin.',
      },
      {
        task: 2,
        kind: W('Причины и решения', 'Себептер мен шешімдер'),
        prompt: 'In many cities, obesity and lifestyle diseases are rising despite easier access to fitness gyms. Why is this happening, and what solutions could be effective?',
        minWords: 250,
        minutes: 40,
        plan: [
          W('Введение: констатация парадокса + краткий анонс причин и мер.', 'Кіріспе: парадокс + себептер мен шараларға қысқа шолу.'),
          W('Body 1 (Причины): сидячий труд, доставка ультрапереработанной еды, маркетинг.', 'Body 1 (Себептер): отырықшы жұмыс, фастфуд жеткізу, жарнама.'),
          W('Body 2 (Решения): маркировка сахара, шаговая среда и спорт в школах/офисах.', 'Body 2 (Шешімдер): қант белгілеу, жаяу орта және мектеп/кеңсе спорты.'),
          W('Заключение: системное изменение среды важнее одних абонементов.', 'Қорытынды: ортаны өзгерту абонементтен маңыздырақ.'),
        ],
        model: 'Although commercial fitness centres, yoga studios, and step-counting watches have never been easier to find, rates of obesity and metabolic illnesses keep climbing across modern cities. This apparent contradiction persists because everyday routines have grown sedentary and ultra-processed diets dominate urban budgets, though reshaping street design and nutrition policy can reverse the trend.\n\nTwo everyday forces quietly undermine gym memberships. First, modern desk-based work and doorstep delivery apps strip incidental physical movement out of daily life. Sitting motionless behind a monitor for nine or ten hours cannot easily be offset by two short evenings on a treadmill if walking to work or climbing stairs disappears completely. Second, packaged snacks and sweetened drinks loaded with refined sugar and palm oil are marketed aggressively inside mobile feeds and priced noticeably below fresh vegetables, fruit, or lean protein, nudging exhausted workers toward calorie-dense convenience meals.\n\nReversing this trajectory requires altering everyday urban defaults rather than lecturing individual citizens about willpower. Municipal planners should construct continuous shaded pavements, safe separated bicycle lanes, and inviting neighbourhood parks so walking or cycling to university becomes faster and pleasanter than sitting inside crowded traffic. At a national level, governments can introduce clear front-of-package sugar warnings, curb junk-food commercials aimed at children, and fund nutritious school lunches alongside public subsidies for regional produce markets so healthy routines feel natural.\n\nIn conclusion, rising urban obesity stems from inactive daily schedules and heavily marketed processed calories rather than scarce gyms; lasting progress depends on combining walkable cities with smart food regulation.',
      },
    ],
    speaking: {
      part1Topic: W('Здоровье, еда и режим дня', 'Денсаулық, тағам және күн тәртібі'),
      part1: [
        'What kind of physical activity do you enjoy most?',
        'Do you think home-cooked meals are healthier than restaurant food?',
        'How many hours of sleep do you usually need to feel sharp?',
        'Did you play any team sports at school?',
      ],
      part2Title: 'Describe a healthy habit you started recently.',
      part2Bullets: [
        'What the habit is and how often you do it',
        'Why you decided to adopt it',
        'What challenges you faced at the beginning',
        'And explain how it has affected your energy levels',
      ],
      part3Topic: W('Общественное здоровье и урбанизация', 'Қоғамдық денсаулық және қала өмірі'),
      part3: [
        'Why do people often quit fitness routines after a few weeks?',
        'Should governments tax sugary beverages to fund healthcare?',
        'Does city planning affect how healthy citizens are?',
        'Are fitness influencers helpful or misleading for teenagers?',
      ],
      phrases: ['sedentary lifestyle', 'outweigh the effort', 'steep learning curve', 'sustainable routine'],
      modelNote: W('Покажи контраст «раньше vs после внедрения привычки» и назови 1–2 конкретные сложности в первую неделю.', 'Бұрынғы және қазіргі күйді салыстырып, алғашқы аптадағы 1–2 қиындықты нақты ата.'),
    },
  },
  4: {
    n: 4,
    theme: W('Образование, языки и наука', 'Білім, тілдер және ғылым'),
    writing: [
      {
        task: 1,
        kind: W('Диаграмма бюджета', 'Бюджет диаграммасы'),
        prompt: 'The chart shows the percentage of household budget spent on education vs housing in four cities in 2024. Summarise the main features and make comparisons.',
        chart: {
          title: 'Household Budget Share (%)',
          unit: '%',
          series: ['Education', 'Housing'],
          rows: [
            { label: 'Astana', values: [18, 34] },
            { label: 'London', values: [12, 45] },
            { label: 'Seoul', values: [24, 38] },
            { label: 'Berlin', values: [8, 36] },
          ],
        },
        minWords: 150,
        minutes: 20,
        plan: [
          W('Перефраз: доля семейного бюджета на образование и жильё в 4 городах.', 'Қайта баяндау: 4 қалада отбасы бюджетінің білім мен тұрғын үйге үлесі.'),
          W('Overview: жильё везде вдвое-вчетверо дороже образования; Сеул лидирует по учёбе, Лондон по жилью.', 'Overview: тұрғын үй барлық қалада білімнен көп; білімде Сеул, тұрғын үйде Лондон алда.'),
          W('Body 1: расходы на жильё (Лондон 45% vs Астана 34%).', 'Body 1: тұрғын үй шығындары (Лондон 45% vs Астана 34%).'),
          W('Body 2: образование (Сеул 24% и Астана 18% против Берлина 8%).', 'Body 2: білім шығындары (Сеул 24%, Астана 18% және Берлин 8%).'),
        ],
        model: 'The bar chart compares the percentage of total household spending allocated to education and housing across Astana, London, Seoul, and Berlin in 2024.\n\nOverall, accommodation absorbed a considerably higher share of family income than schooling in every surveyed city. London posted the steepest housing burden, while families in Seoul devoted by far the largest portion of their budgets to education.\n\nHousing costs accounted for over one-third of all household expenditure across all four hubs. Residents in London spent nearly half their budget (45%) on rent or mortgages, outstripping Seoul at 38% and Berlin at 36%, whereas Astana recorded the lowest accommodation figure at 34%.\n\nEducation outlays varied much more sharply across regions. Households in Seoul dedicated 24% of spending to tuition and extra classes—three times the 8% recorded in Berlin, where public universities largely charge no tuition. Astana ranked second in education investment at 18%, noticeably above London at 12%.',
      },
      {
        task: 2,
        kind: W('Двойной вопрос (Two-Part)', 'Қос сұрақ (Two-Part)'),
        prompt: 'Universities today teach many subjects entirely online rather than in lecture halls. Why is this happening, and is it a positive or negative development overall?',
        minWords: 250,
        minutes: 40,
        plan: [
          W('Введение: причины цифровизации вузов + ясная позиция (в целом позитивно при живой практике).', 'Кіріспе: ЖОО цифрландыру себептері + нақты пікір (тұтастай оң құбылыс).'),
          W('Body 1 (Причины): масштаб, экономия кампуса, запись лекций с субтитрами.', 'Body 1 (Себептер): ауқым, кампус үнемі, жазылған дәрістер.'),
          W('Body 2 (Оценка: позитив + условие): равный доступ регионам, но семинары и лаборатории нужны очно.', 'Body 2 (Бағалау): өңірлерге тең қолжетімділік, бірақ зертхана офлайн болуы тиіс.'),
          W('Заключение: баланс онлайн-теории и очного наставничества.', 'Қорытынды: онлайн теория мен офлайн тәжірибе теңгерімі.'),
        ],
        model: 'Universities across the world increasingly broadcast core coursework digitally rather than gathering hundreds of learners inside physical lecture halls. This widespread shift reflects economic constraints alongside genuine pedagogical convenience, and I view it as a broadly positive transformation provided hands-on seminars stay face-to-face.\n\nFinancial pressures and global student mobility chiefly explain this rapid move online. Constructing, lighting, and heating giant auditoriums strains tight university budgets, whereas filming structured video lectures once lets distinguished professors teach thousands of remote undergraduates simultaneously. At the same time, learners appreciate pausing dense technical explanations, turning on bilingual captions, replaying difficult charts before exams, and balancing paid part-time shifts alongside their studies—flexibility rigid physical timetables rarely allow.\n\nOn balance, widening fair access to rigorous academic teaching far outweighs the loss of passive 200-seat auditorium lectures, where little personal discussion occurs anyway. Talented young people living in distant agricultural provinces or caring for elderly relatives at home can now earn respected qualifications without paying unsustainable capital-city rents. For instance, first-generation college students in small mining or farming towns can study engineering lectures taught in capital universities without leaving their communities. However, transferring an entire degree into isolated bedroom screens risks damaging practical laboratory competence, engineering teamwork, spontaneous debate, and peer friendships. Pairing recorded theoretical modules with vibrant small-group campus tutorials or regional study hubs successfully captures the strongest elements of both worlds.\n\nIn conclusion, online university delivery has expanded due to cost efficiency and growing student demand for flexibility, representing clear educational progress whenever institutions safeguard in-person mentoring, scientific debate, and hands-on laboratory practice.',
      },
    ],
    speaking: {
      part1Topic: W('Учёба и концентрация', 'Оқу және зейін қою'),
      part1: [
        'Which school subject did you find most fascinating?',
        'Do you study better alone in silence or in a small group?',
        'What new skill would you love to master this year?',
        'How do you avoid distractions while preparing for tests?',
      ],
      part2Title: 'Describe a teacher or mentor who inspired you to work harder.',
      part2Bullets: [
        'Who this person was and what they taught you',
        'How their teaching style differed from others',
        'A specific lesson or advice you remember clearly',
        'And explain why their encouragement mattered to you',
      ],
      part3Topic: W('Высшее образование и навыки', 'Жоғары білім және дағдылар'),
      part3: [
        'Do university degrees still guarantee a good career today?',
        'Should schools focus more on critical thinking than memorising facts?',
        'Why are bilingual speakers often valued in international teams?',
        'Can AI tutors replace human teachers completely?',
      ],
      phrases: ['democratise access', 'sparked my curiosity', 'passive memorisation', 'hands-on guidance'],
      modelNote: W('Используй эмоциональные глаголы в Part 2 (encouraged, challenged, transformed) и живую историю урока.', 'Part 2-де эмоциялық етістіктерді (encouraged, challenged) қолданып, сабақтан нақты оқиға келтір.'),
    },
  },
  5: {
    n: 5,
    theme: W('Климат, отходы и возобновляемые ресурсы', 'Климат, қалдықтар және жаңартылатын ресурстар'),
    writing: [
      {
        task: 1,
        kind: W('График переработки', 'Қайта өңдеу графигі'),
        prompt: 'The chart shows recycling rates for plastic, glass, and paper in a region in 2010 and 2024. Summarise the main features and compare them.',
        chart: {
          title: 'Municipal Waste Recycled (%)',
          unit: '%',
          series: ['2010', '2024'],
          rows: [
            { label: 'Paper', values: [48, 72] },
            { label: 'Glass', values: [35, 68] },
            { label: 'Plastic', values: [14, 34] },
          ],
        },
        minWords: 150,
        minutes: 20,
        plan: [
          W('Перефраз: процент переработки бумаги, стекла и пластика в 2010 и 2024 гг.', 'Қайта баяндау: 2010 және 2024 жылдардағы қағаз, шыны және пластикті қайта өңдеу үлесі.'),
          W('Overview: переработка выросла по всем трём материалам; бумага на первом месте, пластик отстаёт.', 'Overview: үш материал бойынша да өсім бар; қағаз бірінші, пластик соңында.'),
          W('Body 1: бумага и стекло (рост до ~70%).', 'Body 1: қағаз бен шыны (~70%-ға дейін өсім).'),
          W('Body 2: пластик (рост более чем в 2 раза, но всё ещё треть от общего).', 'Body 2: пластик (екі еседен астам өсім, бірақ әлі де үштен бір шамасында).'),
        ],
        model: 'The bar chart compares the proportion of municipal paper, glass, and plastic waste recovered for recycling in one region in 2010 and 2024.\n\nOverall, material recovery expanded visibly across all three municipal waste streams over the fourteen-year period. Paper consistently recorded the highest recycling rate, glass registered the largest absolute gain among the three categories, and plastic lagged far behind the other materials despite climbing significantly from its low starting point.\n\nPaper led throughout the timeframe, increasing by exactly half from 48% in 2010 to 72% by 2024. Glass experienced an even steeper upward shift: starting at 35% in 2010, recovery nearly doubled to reach 68% in 2024, narrowing the historical gap with paper from 13 percentage points down to just 4 points.\n\nBy contrast, plastic recycling began from a meagre baseline of 14% in 2010. Although its recovery rate surged more than twofold to 34% in 2024, around two-thirds of plastic packaging still went unrecycled into municipal landfills.',
      },
      {
        task: 2,
        kind: W('Ответственность за экологию', 'Экологиялық жауапкершілік'),
        prompt: 'Some people say individuals can do little to protect the environment and only governments and large corporations can make a real difference. To what extent do you agree or disagree?',
        minWords: 250,
        minutes: 40,
        plan: [
          W('Введение: перефраз + сбалансированная позиция (крупный масштаб за властями, но спрос граждан двигает реформы).', 'Кіріспе: билік шешуші рөл атқарады, бірақ азаматтар сұранысы реформаны қозғайды.'),
          W('Body 1: почему главные рычаги у государств и корпораций (энергосеть, налоги на выбросы).', 'Body 1: мемлекет пен компаниялардың басты тетіктері (энергия желісі, салық).'),
          W('Body 2: зачем нужны привычки людей (выбор товаров, голосование кошельком и сортировка).', 'Body 2: адамдардың әдеттері неге маңызды (тұтынушы сұранысы).'),
          W('Заключение: не «или-или», а связка законодательства и личного выбора.', 'Қорытынды: заң мен жеке таңдаудың бірлесуі.'),
        ],
        model: 'Tackling climate change and industrial pollution frequently triggers debate over whether ordinary citizens possess real leverage compared with national governments and global corporations. While state regulation and corporate reform undeniably deliver the largest direct emissions cuts, I partly disagree with dismissing individual action because everyday consumer choices make ambitious environmental laws feasible.\n\nAdmittedly, structural transformations sit well beyond any single household budget or personal habit. Only national ministries can phase out coal power stations, tighten industrial exhaust rules, subsidise regional high-speed rail networks, and outlaw multi-layer disposable packaging across supermarket chains. If a single regional utility replaces fossil-fuel boilers with offshore wind turbines, it prevents more greenhouse gas in a single month than ten thousand conscientious families could offset by switching off bedroom lamps, unplugging chargers, or rinsing glass bottles every evening.\n\nNevertheless, portraying citizens as completely powerless overlooks how democratic pressure and competitive consumer markets actually evolve. When millions shift steadily toward reusable containers, public rail transit, secondhand textiles, and lower-meat diets, profit-driven corporations race to redesign supply chains rapidly so they do not forfeit loyal market share. Even more vitally, visible community sorting habits and petitions signal clearly to elected lawmakers that bold climate legislation carries durable voter support rather than risking backlash, giving governments the confidence to enforce green taxes and invest billions into cleaner urban electricity grids.\n\nIn conclusion, although binding legislation and corporate industrial overhaul supply the necessary physical scale, everyday public choices serve as the indispensable catalyst that keeps environmental progress politically and commercially unstoppable.',
      },
    ],
    speaking: {
      part1Topic: W('Природа и экология дома', 'Табиғат және үйдегі экология'),
      part1: [
        'Is there a park or green area near where you live?',
        'Do people in your neighbourhood sort plastic and paper?',
        'What season of the year feels most comfortable to you?',
        'Have you noticed changes in local weather over recent years?',
      ],
      part2Title: 'Describe a natural place you enjoyed visiting.',
      part2Bullets: [
        'Where this place is located',
        'When you went there and what the scenery looked like',
        'What activities you did during the visit',
        'And explain how being in nature made you feel',
      ],
      part3Topic: W('Экологическая политика', 'Экологиялық саясат'),
      part3: [
        'Should single-use plastic bags be banned completely everywhere?',
        'Why is it hard for developing economies to abandon cheap fossil fuels quickly?',
        'Do environmental campaigns actually change teenager habits?',
        'Who should pay more for cleaning pollution: producers or consumers?',
      ],
      phrases: ['indispensable catalyst', 'consumer demand', 'far-reaching repercussions', 'binding regulations'],
      modelNote: W('Разделяй «крупные решения» (top-down) и «бытовые шаги» (bottom-up) — экзаменаторы ценят эту лексику в Part 3.', 'Part 3-те «top-down» (билік) және «bottom-up» (қоғам) терминдерін қолдану деңгейіңді көтереді.'),
    },
  },
  6: {
    n: 6,
    theme: W('Искусство, музыка и культурное наследие', 'Өнер, музыка және мәдени мұра'),
    writing: [
      {
        task: 1,
        kind: W('Музеи и концерты', 'Мұражайлар мен концерттер'),
        prompt: 'The chart shows attendance at museums, concerts, and cinemas (in thousands) in one city across 2018 and 2024. Summarise the main features.',
        chart: {
          title: 'Cultural Venue Visitors (thousands)',
          unit: 'k',
          series: ['2018', '2024'],
          rows: [
            { label: 'Museums', values: [310, 410] },
            { label: 'Concerts', values: [260, 480] },
            { label: 'Cinemas', values: [690, 520] },
          ],
        },
        minWords: 150,
        minutes: 20,
        plan: [
          W('Перефраз: посетители музеев, концертов и кинотеатров в тысячах за 2018 и 2024 гг.', 'Қайта баяндау: мұражай, концерт және кинотеатр көрермендері (мың адам).'),
          W('Overview: кино осталось первым, но резко просело; живые концерты показали самый большой скачок.', 'Overview: кино бірінші орында қалса да төмендеді; концерттер ең қатты өсті.'),
          W('Body 1: спад кино (690k → 520k) на фоне роста живых событий.', 'Body 1: киноның төмендеуі (690k → 520k).'),
          W('Body 2: рост концертов почти вдвое и уверенный подъём музеев.', 'Body 2: концерттердің екі есеге жуық өсуі және мұражайлар өсімі.'),
        ],
        model: 'The bar chart tracks annual attendance figures, measured in thousands of visits, at public museums, live concert halls, and commercial cinemas in a single city in 2018 and 2024.\n\nOverall, cinemas stayed in first place across both years despite experiencing a steep downturn, whereas live music venues recorded a remarkable surge and museums grew steadily, narrowing the attendance gap among all three cultural attractions.\n\nIn 2018, movie theatres drew 690,000 tickets—comfortably exceeding the combined annual audience of city museums (310,000) and concert halls (260,000). Over the following six years, however, cinema footfall dropped by roughly a quarter as streaming expanded, slipping by 170,000 admissions to stand at 520,000 in 2024.\n\nLive cultural experiences enjoyed precisely the reverse fortune. Concert attendance nearly doubled, jumping by 220,000 tickets to reach 480,000 visitors and close right behind cinema. Museums likewise climbed by nearly a third, adding 100,000 visits to reach 410,000.',
      },
      {
        task: 2,
        kind: W('Бюджет на искусство vs медицина', 'Өнерге немесе медицинаға бюджет'),
        prompt: 'Some argue that funding museums and public art is a waste of taxpayers’ money that should go entirely to healthcare and roads. Do you agree or disagree?',
        minWords: 250,
        minutes: 40,
        plan: [
          W('Введение: признание важности медицины + ясное несогласие с полной отменой культуры.', 'Кіріспе: медицина маңызын мойындау + мәдениетті толық қысқартуға келіспеу.'),
          W('Body 1: приоритет базовой инфраструктуры понятен при дефиците бюджета.', 'Body 1: бюджет тапшылығында базалық инфрақұрылым басымдығы түсінікті.'),
          W('Body 2: почему искусство окупается (туризм, психическое здоровье, культурная память).', 'Body 2: өнер неге ақталады (туризм, психикалық саулық, мәдени жады).'),
          W('Заключение: сбалансированный бюджет, а не полное урезание искусства.', 'Қорытынды: теңгерімді бюджет.'),
        ],
        model: 'Public subsidies for municipal galleries, orchestral halls, and historical museums regularly draw criticism whenever local hospitals face urgent equipment shortages or wintry potholes damage daily commuter roads. While essential physical infrastructure rightly deserves the overwhelming share of national tax revenue, I strongly disagree that eliminating public arts budgets altogether would serve modern society wisely.\n\nCritics defending strict fiscal prioritisation advance an urgent humanitarian point. Modern clinics save endangered lives directly, while staffed ambulance depots and reliable paved highways keep regional food deliveries and vital emergency medicine moving smoothly every hour. During acute fiscal recessions, allocating scarce state funds to marble sculptures before hospital surgical wards appears difficult to justify to overburdened taxpayers trying to afford basic household bills.\n\nHowever, dismissing public culture as wasteful luxury overlooks its substantial economic return and quiet support for community health itself. Vibrant national museums, open seasonal festivals, and carefully restored architectural quarters attract curious international tourists whose spending sustains thousands of hoteliers, chefs, drivers, and young local artisans, generating fresh taxable salaries rather than draining public coffers. Just as crucially, free neighbourhood choirs, libraries, youth theatres, and public art workshops give energetic teenagers safe creative purpose while offering retired citizens vital protection against chronic loneliness—reducing stress and lowering long-term pressure on public mental healthcare budgets across busy cities.\n\nIn conclusion, healthcare and safe transport must remain the primary pillars of any government budget, yet stripping modest, consistent funding from museums and public art is deeply shortsighted because living culture pays enduring economic, civic, and emotional dividends.',
      },
    ],
    speaking: {
      part1Topic: W('Музыка и творчество', 'Музыка және шығармашылық'),
      part1: [
        'What kind of music helps you relax or focus?',
        'Have you ever been to a live concert or festival?',
        'Did you learn to play any musical instrument at school?',
        'Do you enjoy visiting art galleries or historical museums?',
      ],
      part2Title: 'Describe a song, film, or artwork from your culture that makes you proud.',
      part2Bullets: [
        'What it is and who created it',
        'Where you first heard or saw it',
        'What emotions or message it carries',
        'And explain why you would recommend it to a visitor from abroad',
      ],
      part3Topic: W('Культура в эпоху стриминга', 'Стриминг дәуіріндегі мәдениет'),
      part3: [
        'Has music streaming helped independent local artists or mostly global stars?',
        'Why do people still pay high prices for live concerts?',
        'Should schools require art and music lessons for every student?',
        'How can traditional culture stay attractive to Generation Alpha?',
      ],
      phrases: ['tangible economic return', 'social cohesion', 'preserve cultural identity', 'live atmosphere'],
      modelNote: W('В Part 2 не пересказывай сюжет целиком: выбери 1 яркий момент и объясни его культурное значение.', 'Part 2-де оқиғаны бастан-аяқ мазмұндамай, бір жарқын сәті мен мәдени мәнін аш.'),
    },
  },
  7: {
    n: 7,
    theme: W('Потребительство, мода и реклама', 'Тұтынушылық, сән және жарнама'),
    writing: [
      {
        task: 1,
        kind: W('Онлайн-покупки по категориям', 'Санат бойынша онлайн сатып алу'),
        prompt: 'The chart compares online vs in-store spending across three retail sectors (in % of total sales) in 2025. Summarise the main features.',
        chart: {
          title: 'Online vs In-Store Sales Share (%)',
          unit: '%',
          series: ['Online', 'In-Store'],
          rows: [
            { label: 'Electronics', values: [68, 32] },
            { label: 'Clothing', values: [54, 46] },
            { label: 'Groceries', values: [22, 78] },
          ],
        },
        minWords: 150,
        minutes: 20,
        plan: [
          W('Перефраз: доли онлайн и офлайн продаж в 3 секторах в 2025 году.', 'Қайта баяндау: 2025 жылы үш сектордағы онлайн және офлайн сатылым үлестері.'),
          W('Overview: электроника ушла в онлайн, продукты покупают вживую, одежда разделена почти поровну.', 'Overview: электроника онлайнда, азық-түлік офлайнда басым; киім теңге жуық.'),
          W('Body 1: электроника (68% онлайн) и одежда (54% онлайн).', 'Body 1: электроника (68%) мен киім (54%).'),
          W('Body 2: продуктовая розница — исключение (78% в магазинах).', 'Body 2: азық-түлік — ерекшелік (78% дүкенде).'),
        ],
        model: 'The bar chart illustrates the proportional breakdown between digital e-commerce and traditional brick-and-mortar store spending across three major retail categories—electronics, clothing, and groceries—during 2025.\n\nOverall, preferred purchasing channels varied sharply according to product type. Electronic goods were sold overwhelmingly through websites, apparel expenditure was split relatively evenly between screens and high streets, whereas household grocery buying remained firmly anchored in physical supermarkets.\n\nLooking first at consumer technology and fashion, electronics recorded by far the highest online share at 68% of total category revenue, more than double the 32% purchased inside physical showrooms. Clothing followed with a slight digital lead, as e-commerce platforms captured 54% of sales compared with 46% completed in conventional fitting rooms and malls.\n\nGrocery retailing displayed virtually the mirror opposite of electronics. More than three-quarters of weekly household food budgets (78%) were still spent inside local aisles, leaving online delivery apps with just 22% of total grocery turnover.',
      },
      {
        task: 2,
        kind: W('Сверхпотребление и реклама', 'Шамадан тыс тұтыну және жарнама'),
        prompt: 'Targeted advertising on social media encourages people to buy things they do not truly need. What problems does this cause, and how can consumers and platforms curb it?',
        minWords: 250,
        minutes: 40,
        plan: [
          W('Введение: перефраз + обозначение проблем (долги, отходы) и решений.', 'Кіріспе: қайта баяндау + мәселелер (қарыз, қалдық) және шешімдер.'),
          W('Body 1 (Проблемы): импульсивные рассрочки у молодёжи и текстильный мусор.', 'Body 1 (Мәселелер): жастардың несиеге сатып алуы мен артық қалдықтар.'),
          W('Body 2 (Решения): финансовая грамотность, маркировка алгоритмов и «правило 48 часов».', 'Body 2 (Шешімдер): қаржылық сауаттылық, алгоритмді ашу және 48 сағат ережесі.'),
          W('Заключение: регуляция рекламы + осознанный выбор.', 'Қорытынды: жарнаманы реттеу + саналы таңдау.'),
        ],
        model: 'Algorithmic advertising embedded seamlessly inside short-video feeds pinpoints individual insecurities and serves instant discount links straight to smartphone screens. This hyper-personalised persuasion drives young families into preventable debt and intensifies fast-fashion waste, yet sensible platform transparency combined with personal budgeting habits can steadily restore healthy restraint.\n\nTwo troubling social costs stand out immediately. Financially, merging targeted social ads with frictionless «buy now, pay later» instalments lures university students and entry-level workers into chronic overspending before their incomes ever stabilise. Confirming several small impulse orders at midnight feels effortless until overlapping monthly repayments quietly swallow essential rent or tuition savings. Environmentally, rapid algorithmic micro-trends pressure consumers into treating synthetic jackets, seasonal accessories, and novelty electronic gadgets as single-season disposables, flooding overflowing municipal landfills while burning enormous fresh water, chemical dye, and global shipping energy reserves abroad.\n\nCurbing mindless overconsumption demands coordinated steps from regulators, technology platforms, and buyers alike. National consumer watchdogs ought to prohibit automated credit promotions aimed at minors under eighteen and enforce unmistakable, bold sponsorship badges whenever online creators accept corporate fees to endorse merchandise. Equally helpful, secondary schools should embed practical digital finance habits into classes—such as practising a mandatory 48-hour cooling-off rule before purchasing non-essential basket items and disabling behavioural tracking cookies inside phone settings—so young shoppers clearly recognise emotional marketing triggers before tapping pay.\n\nIn conclusion, targeted feed advertisements inflate artificial urgency, resulting in avoidable personal debt and industrial textile clutter; pairing clear legal advertising disclosures with deliberate buyer pause routines offers a durable remedy.',
      },
    ],
    speaking: {
      part1Topic: W('Покупки и стиль', 'Сауда және стиль'),
      part1: [
        'Do you enjoy shopping in big malls or ordering online?',
        'What factor matters most to you when buying shoes or a jacket?',
        'Have you ever bought something because of a video ad?',
        'Do you prefer keeping a minimal wardrobe or following seasonal styles?',
      ],
      part2Title: 'Describe a useful item you bought that lasted much longer than expected.',
      part2Bullets: [
        'What the item is and where you bought it',
        'Why you needed it at that time',
        'How often you still use it today',
        'And explain why you consider it great value for money',
      ],
      part3Topic: W('Общество потребления', 'Тұтыну қоғамы'),
      part3: [
        'Why are instalment apps («buy now, pay later») so popular today?',
        'Does advertising manipulate people or simply inform them about options?',
        'How can brands make clothing more durable and repairable?',
        'Are younger generations becoming more minimalist or more materialistic?',
      ],
      phrases: ['impulse buying', 'value for money', 'planned obsolescence', 'algorithmic persuasion'],
      modelNote: W('Слова «impulse buying» и «value for money» естественно ложатся как в Part 1, так и в Part 2/3.', '«Impulse buying» мен «value for money» тіркестері барлық бөлімге тамаша жарасады.'),
    },
  },
  8: {
    n: 8,
    theme: W('Искусственный интеллект и конфиденциальность', 'Жасанды интеллект және құпиялылық'),
    writing: [
      {
        task: 1,
        kind: W('Использование ИИ по секторам', 'Секторлар бойынша ЖИ қолдану'),
        prompt: 'The chart shows the percentage of firms adopting AI tools in three sectors across 2022 and 2025. Summarise the main features and make comparisons.',
        chart: {
          title: 'Businesses Adopting AI Tools (%)',
          unit: '%',
          series: ['2022', '2025'],
          rows: [
            { label: 'Finance', values: [36, 74] },
            { label: 'Retail', values: [18, 49] },
            { label: 'Manufacturing', values: [15, 38] },
          ],
        },
        minWords: 150,
        minutes: 20,
        plan: [
          W('Перефраз: доля компаний, внедривших ИИ в финансах, ритейле и производстве.', 'Қайта баяндау: қаржы, сауда және өндірісте ЖИ енгізген компаниялар үлесі.'),
          W('Overview: быстрое удвоение во всех отраслях; финансы сохраняют солидный отрыв.', 'Overview: барлық салада екі еседен астам өсім; қаржы саласы көш басында.'),
          W('Body 1: финансовый сектор (36% → 74%).', 'Body 1: қаржы секторы (36% → 74%).'),
          W('Body 2: ритейл и промышленность (опережение ритейла до почти половины фирм).', 'Body 2: бөлшек сауда мен өндіріс.'),
        ],
        model: 'The bar chart tracks the percentage of business enterprises adopting artificial intelligence tools across three major industries—finance, retail, and manufacturing—in two separate years, 2022 and 2025.\n\nOverall, commercial AI integration expanded rapidly across every surveyed sector over the three-year timeframe, more than doubling in every single branch, while financial institutions maintained a clear and commanding lead over all other industries in both periods.\n\nAlready ahead of other fields in 2022, finance led comfortably with 36% of enterprises employing automated workflows—exactly double the uptake recorded in retail. By 2025, adoption in the financial sector had jumped by 38 percentage points to reach 74%, meaning roughly three in every four banks and financial companies integrated AI.\n\nRetailers and industrial manufacturers also scaled usage quickly from smaller 2022 baselines of 18% and 15% respectively. Retail posted the steeper growth among the pair, climbing to 49% by 2025—almost half the sector—while manufacturing rose steadily to 38%, remaining slightly above half the rate of finance.',
      },
      {
        task: 2,
        kind: W('Приватность против удобства', 'Құпиялылық және қолайлылық'),
        prompt: 'Facial recognition cameras and smart tracking make cities safer and services faster, yet threaten personal privacy. Do the benefits outweigh the risks?',
        minWords: 250,
        minutes: 40,
        plan: [
          W('Введение: баланс безопасности и риска злоупотреблений + ясная позиция.', 'Кіріспе: қауіпсіздік пен бақылау тәуекелі + нақты ұстаным.'),
          W('Body 1: аргументы в пользу технологии (поиск пропавших людей, быстрый транспорт).', 'Body 1: технология пайдасы (құқық бұзушылықты ашу, жылдам қызмет).'),
          W('Body 2: почему бесконтрольное слежение опаснее (утечки, ошибки алгоритма, цензура).', 'Body 2: бақылаусыз жинау неге қауіпті (деректердің таралуы, қателіктер).'),
          W('Заключение: польза есть только при строгом судебном контроле.', 'Қорытынды: қатаң заңды бақылау болмаса тәуекел басым.'),
        ],
        model: 'Biometric recognition cameras and automated urban tracking promise rapid airport screening and swifter emergency response, yet provoke serious public concern over permanent mass surveillance. Unless strict independent court oversight restricts exactly how personal data is gathered, stored, encrypted, and routinely erased, I firmly believe the long-term threats to personal privacy decisively outweigh everyday administrative convenience.\n\nSupporters rightly point to tangible civic benefits. Dedicated municipal police teams can use smart optical search to locate disoriented elderly citizens wandering away from clinics or trace dangerous hit-and-run vehicles within minutes rather than inspecting weeks of blurry tapes manually. Meanwhile, busy rush-hour commuters understandably welcome gliding smoothly through subway ticket barriers, concert entrances, or bank lobbies in seconds without digging inside bags for physical wallets or plastic ID cards.\n\nHowever, unlike an email password or payment PIN, biometric facial geometry is completely immutable—it can never be replaced once stolen, leaked, or abused. Connecting thousands of municipal street lenses into real-time tracking grids exposes ordinary law-abiding residents to commercial data breaches, automated identity theft, and humiliating false matches when lighting drops or software misreads diverse faces. Even more subtly, knowing every casual walk through a city plaza is automatically logged discourages candid political discussion, investigative journalism, and spontaneous personal expression, creating an unhealthy culture of self-censorship.\n\nIn conclusion, while narrow biometric verification may assist urgent kidnapping rescues or violent crime warrants with mandatory data expiry, blanket continuous surveillance carries far heavier dangers to civic trust and liberty than the minor speed gains it provides.',
      },
    ],
    speaking: {
      part1Topic: W('Цифровая приватность и сервисы', 'Цифрлық құпиялылық және сервистер'),
      part1: [
        'Do you feel comfortable paying with your phone instead of cash?',
        'How often do you check privacy permissions on your apps?',
        'What new technology surprised you most in the last five years?',
        'Would you trust a self-driving taxi in your city?',
      ],
      part2Title: 'Describe a digital tool or piece of software that saves you time.',
      part2Bullets: [
        'What the tool does and how you found it',
        'How you use it in your studies or daily work',
        'What problem it solved for you',
        'And explain whether it has any limitations',
      ],
      part3Topic: W('Регулирование ИИ и данных', 'ЖИ және деректерді реттеу'),
      part3: [
        'Should companies pay users or ask simpler consent before using personal data?',
        'What jobs will become MORE human and valuable as AI grows?',
        'Are young people too careless about sharing photos publicly?',
        'How can schools teach students to use AI honestly instead of cheating?',
      ],
      phrases: ['independent oversight', 'chill effect', 'double-edged convenience', 'strict safeguards'],
      modelNote: W('Когда говоришь об ИИ, избегай крайностей («уничтожит всё»): показывай взвешенный анализ плюсов и ограничений.', 'ЖИ туралы айтқанда шеткі пікірлерден аулақ болып, пайдасы мен шектеуін тең талда.'),
    },
  },
  9: {
    n: 9,
    theme: W('Труд, карьера и миграция молодёжи', 'Еңбек, мансап және жастар көші-қоны'),
    writing: [
      {
        task: 1,
        kind: W('Безработица выпускников', 'Түлектер арасындағы жұмыссыздық'),
        prompt: 'The chart shows unemployment rates among young adults aged 20–24 vs adults aged 35–44 in three regions in 2024. Summarise the main features.',
        chart: {
          title: 'Unemployment Rate (%) by Age',
          unit: '%',
          series: ['Ages 20–24', 'Ages 35–44'],
          rows: [
            { label: 'North', values: [11, 4] },
            { label: 'Central', values: [7, 3] },
            { label: 'South', values: [16, 6] },
          ],
        },
        minWords: 150,
        minutes: 20,
        plan: [
          W('Перефраз: уровень безработицы среди 20–24 и 35–44 лет в трёх регионах в 2024.', 'Қайта баяндау: үш өңірдегі екі жас тобындағы жұмыссыздық деңгейі.'),
          W('Overview: молодёжная безработица везде более чем вдвое выше взрослой; самый острый уровень на Юге.', 'Overview: жастар арасындағы көрсеткіш барлық өңірде екі еседен астам жоғары.'),
          W('Body 1: регион South (максимум 16% и 6%) против Central (минимум 7% и 3%).', 'Body 1: South өңірі мен Central өңірін салыстыру.'),
          W('Body 2: North на промежуточном уровне (11% и 4%).', 'Body 2: North өңіріндегі орташа көрсеткіштер.'),
        ],
        model: 'The bar chart compares regional unemployment percentages between young adults aged 20 to 24 and established mid-career workers aged 35 to 44 across three areas—North, Central, and South—in 2024.\n\nOverall, youth joblessness consistently exceeded mid-career rates by well over twofold in every single geographic zone. Across both age cohorts, the Southern region experienced the sharpest employment strain, whereas the Central area sustained the healthiest labour market conditions.\n\nLooking first at the two regional extremes, unemployment among 20-to-24-year-olds in the South reached a peak of 16%, nearly triple the 6% rate observed among adults aged 35 to 44 in the same area. By sharp contrast, the Central region kept joblessness noticeably lower for both generations, posting just 7% among young graduates and an impressively low 3% for older adults.\n\nMeanwhile, the Northern territory occupied a clear intermediate position on both counts. Exactly 11% of Northern twenty-somethings lacked employment in 2024—almost three times the regional 4% recorded for mid-career workers.',
      },
      {
        task: 2,
        kind: W('Карьера и оплачиваемые стажировки', 'Мансап және тәжірибе'),
        prompt: 'Today, many graduates move abroad or to huge capitals in search of higher salaries, leaving smaller towns behind. What problems does this create, and how can regions retain talent?',
        minWords: 250,
        minutes: 40,
        plan: [
          W('Введение: «утечка мозгов» из малых городов + тезис о мерах удержания.', 'Кіріспе: шағын қалалардан мамандардың кетуі және оларды ұстап қалу шаралары.'),
          W('Body 1 (Проблемы): нехватка врачей/учителей на местах и старение населения.', 'Body 1 (Мәселелер): өңірлердегі дәрігер мен мұғалім тапшылығы.'),
          W('Body 2 (Решения): удалённая занятость, региональные гранты, транспорт и досуг.', 'Body 2 (Шешімдер): қашықтан жұмыс, өңірлік гранттар, инфрақұрылым.'),
          W('Заключение: не запрещать переезд, а делать малые города привлекательными.', 'Қорытынды: көшуге тыйым салмай, өңірді тартымды ету.'),
        ],
        model: 'Every summer, ambitious university graduates depart provincial towns for densely populated capitals or foreign financial hubs in pursuit of higher wages, stronger networks, and faster career promotion. This persistent internal brain drain severely weakens regional communities, yet targeted digital infrastructure and thoughtful career incentives can persuade young specialists to build deeply rewarding lives closer to home.\n\nUnchecked talent migration creates a painful downward cycle for smaller municipalities. Rural hospitals, agricultural water plants, and regional secondary schools struggle persistently to recruit qualified physicians, STEM teachers, and civil managers, compelling families to travel hours merely for routine check-ups. As younger earners relocate permanently, local shops lose steady customers and municipal tax revenues shrink rapidly, leaving councils unable to maintain parks, sports complexes, public libraries, or commuter buses—accelerated deterioration that pushes the next graduating cohort to emigrate too.\n\nReversing provincial stagnation works far better through tangible opportunity than bureaucratic residency barriers. Rolling out gigabit fibre-optic internet and subsidising modern regional coworking spaces allows software developers, translators, and analysts to earn international salaries remotely while enjoying affordable family mortgages near relatives. At the same time, pairing medical or engineering university scholarships with attractive local housing stipends for graduates serving three years provincially makes staying financially compelling, while upgraded intercity fast rail turns weekend concerts or conferences in major capitals into effortless day trips.\n\nIn conclusion, graduate emigration steadily erodes essential regional services and community vitality, and can best be countered by connecting smaller towns reliably to modern remote work and fair housing incentives.',
      },
    ],
    speaking: {
      part1Topic: W('Работа, планы и города', 'Жұмыс, жоспарлар және қалалар'),
      part1: [
        'What kind of work environment motivates you most?',
        'Would you prefer working in a big international corporation or a small startup?',
        'What makes a town feel lively and welcoming for young people?',
        'Is it important to have clear five-year career goals?',
      ],
      part2Title: 'Describe a career or job you think would be rewarding.',
      part2Bullets: [
        'What the role involves day to day',
        'What skills or training someone needs for it',
        'Why people choose this profession',
        'And explain why you would find it meaningful',
      ],
      part3Topic: W('Будущее рынка труда', 'Еңбек нарығының болашағы'),
      part3: [
        'Why do graduates sometimes end up working outside their university major?',
        'Should companies pay internships fairly instead of expecting unpaid work?',
        'How can small towns attract young families back from huge capitals?',
        'Is switching careers at age forty becoming normal?',
      ],
      phrases: ['brain drain', 'career mobility', 'regional inequality', 'sense of purpose'],
      modelNote: W('В Part 3 приводи примеры профессий из реальной жизни (engineers, rural teachers, remote designers) — ответы будут звучать живее.', 'Part 3-те нақты мамандықтарды (инженер, ауыл мұғалімі, дизайнер) мысалға келтірсең, жауабың жанды шығады.'),
    },
  },
  10: {
    n: 10,
    theme: W('Космос, открытия и глобальное сотрудничество', 'Ғарыш, жаңалықтар және жаһандық серіктестік'),
    writing: [
      {
        task: 1,
        kind: W('Расходы на исследования', 'Зерттеу шығындары'),
        prompt: 'The chart shows government R&D spending (in % of GDP) across three countries in 2015 and 2025. Summarise the main features and make comparisons.',
        chart: {
          title: 'Public R&D Investment (% of GDP)',
          unit: '%',
          series: ['2015', '2025'],
          rows: [
            { label: 'South Korea', values: [4.1, 4.9] },
            { label: 'Finland', values: [2.9, 3.5] },
            { label: 'Brazil', values: [1.3, 1.2] },
          ],
        },
        minWords: 150,
        minutes: 20,
        plan: [
          W('Перефраз: госрасходы на науку и разработки в % от ВВП за 2015 и 2025.', 'Қайта баяндау: ЖІӨ үлесі ретінде ғылымға салынған мемлекеттік инвестициялар.'),
          W('Overview: Южная Корея лидирует с огромным отрывом; Финляндия выросла, Бразилия слегка просела.', 'Overview: Оңтүстік Корея айқын көш бастады; Финляндия өсті, Бразилия сәл төмендеді.'),
          W('Body 1: Южная Корея (4.1% → 4.9%, почти 5% ВВП) и Финляндия (2.9% → 3.5%).', 'Body 1: Оңтүстік Корея мен Финляндия өсімі.'),
          W('Body 2: Бразилия — спад с 1.3% до 1.2% и разрыв в 4 раза с лидером.', 'Body 2: Бразилиядағы шамалы төмендеу және алшақтық.'),
        ],
        model: 'The bar chart compares public government expenditure on scientific research and development, expressed as a percentage of gross domestic product, across three countries—South Korea, Finland, and Brazil—in 2015 and 2025.\n\nOverall, South Korea dedicated by far the largest share of economic output to scientific research in both benchmark years, while Finland achieved steady expansion across the period. By sharp contrast, Brazilian public R&D investment failed to grow over the ten-year timeframe.\n\nSpecifically, South Korea maintained a commanding advantage over its peers: already investing 4.1% of GDP in 2015, public funding climbed by 0.8 percentage points to reach nearly one-twentieth of national output (4.9%) in 2025. Finland followed a comparable upward trajectory, expanding cleanly from 2.9% to 3.5% over the decade—an impressive relative rise of roughly one-fifth.\n\nBrazil diverged noticeably from both Asian and European patterns. Investment edged down marginally from 1.3% of GDP in 2015 to 1.2% in 2025, leaving its research share at less than a quarter of South Korea’s intensity.',
      },
      {
        task: 2,
        kind: W('Космические программы vs земные проблемы', 'Ғарыш бағдарламасы vs Жер мәселелері'),
        prompt: 'Some people feel that billions spent on space exploration should be redirected entirely to fighting poverty and hunger on Earth. To what extent do you agree or disagree?',
        minWords: 250,
        minutes: 40,
        plan: [
          W('Введение: эмпатия к бедности + ясный ответ (сокращать космос полностью близоруко).', 'Кіріспе: кедейлікке жанашырлық + ғарышты толық жабу қысқа ойлау екенін көрсету.'),
          W('Body 1: моральный аргумент критиков (голод и чистая вода требуют срочных денег).', 'Body 1: сыншылардың моральдық уәжі (аштық пен ауыз су шұғыл қаражатты қажет етеді).'),
          W('Body 2: как космос реально помогает Земле (климат, засухи, GPS, медицина).', 'Body 2: ғарыш Жерге қалай көмектеседі (климат мониторингі, құрғақшылық, GPS).'),
          W('Заключение: оба направления не враги; международное сотрудничество делит затраты.', 'Қорытынды: екеуі бір-біріне қарсы емес, халықаралық ынтымақ шығынды азайтады.'),
        ],
        model: 'Channelling billions into orbital observatories and planetary rockets while millions of families still endure extreme hunger strikes many citizens as morally indefensible. While ending acute global poverty must remain humanity’s foremost ethical duty, I largely disagree with halting space budgets completely because aerospace research generates practical instruments that directly protect fragile livelihoods on Earth.\n\nAdvocates of full budget redirection advance an intuitively powerful humanitarian argument. Constructing a single flagship deep-space craft absorbs vast financial sums comparable to equipping hundreds of rural water-purification plants, school meal kitchens, infectious-disease wards, or agricultural irrigation canals. Whenever mothers lack clean drinking water or affordable infant vaccines, allocating huge state budgets toward distant lifeless moons instead of urgent local clinics understandably provokes widespread public frustration and political criticism.\n\nNevertheless, portraying orbital science as completely detached from earthly welfare ignores how satellite systems quietly defend vulnerable regions today. Weather-forecasting and soil-moisture constellations detect approaching tropical cyclones, desert locust swarms, and multi-month agricultural droughts far ahead of traditional ground gauges, allowing aid agencies to prevent mass famine across vulnerable farming belts. Furthermore, rigorous engineering constraints inside spacecraft capsules have famously spun off directly into lightweight solar membranes, compact water filters, satellite rural classrooms, and portable medical ultrasound scanners now operating smoothly inside remote clinics worldwide. Abolishing space programmes would ultimately deprive developing farmers and doctors of essential life-saving tools.\n\nIn conclusion, humanity need not choose blindly between feeding citizens and exploring orbit; pooling launch costs across peaceful international partnerships enables scientific discovery to continue guarding global harvests, clean water, and public health.',
      },
    ],
    speaking: {
      part1Topic: W('Наука, любопытство и новости', 'Ғылым, қызығушылық және жаңалықтар'),
      part1: [
        'Did you enjoy science experiments when you were at school?',
        'What everyday invention could you hardly live without?',
        'Do you enjoy looking at the night sky or stars?',
        'Are you curious about how machines work inside?',
      ],
      part2Title: 'Describe a scientific discovery or invention you find impressive.',
      part2Bullets: [
        'What the discovery or invention is',
        'How you first learned about it',
        'How it helps ordinary people today',
        'And explain why you find it remarkable',
      ],
      part3Topic: W('Наука и международные проекты', 'Ғылым және халықаралық жобалар'),
      part3: [
        'Should basic scientific research be funded by governments or private billionaires?',
        'Why is global teamwork crucial for major discoveries today?',
        'How can scientists explain complex findings clearly to the public?',
        'What scientific problem do you hope is solved in the next twenty years?',
      ],
      phrases: ['spin-off technologies', 'morally misplaced', 'bridge global challenges', 'long-term return'],
      modelNote: W('Финальный Mock №10 проверяет зрелость аргументов: покажи связь глобальных технологий с обычной жизнью человека.', 'Соңғы №10 тестте жаһандық технологияның қарапайым адам өміріне әсерін көрсет.'),
    },
  },
};

export const getMockExtra = (n: number): MockExtra => MOCK_EXTRAS[n] ?? MOCK_EXTRAS[1];
