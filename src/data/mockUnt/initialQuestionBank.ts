import { QuestionBankItem } from '../../types/mockUnt';

export const INITIAL_QUESTION_BANK: QuestionBankItem[] = [
  // ==========================================
  // 1. ҚАЗАҚСТАН ТАРИХЫ (Mandatory: 20 questions)
  // ==========================================
  {
    id: 'qb-hist-001',
    subjectId: 'history',
    topicId: 'turkic_khaganate',
    topicName: 'Түрік қағанаты',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Түрік қағанатының негізін қалаған билеуші кім?',
    options: [
      { id: 'A', text: 'Бумын қаған' },
      { id: 'B', text: 'Мұқан қаған' },
      { id: 'C', text: 'Іштеми қаған' },
      { id: 'D', text: 'Білге қаған' }
    ],
    correctAnswer: 'A',
    explanation: '552 жылы Бумын жужандарды жеңіп, «Елхан» лауазымын алып, Түрік қағанатының негізін қалады.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 14
  },
  {
    id: 'qb-hist-002',
    subjectId: 'history',
    topicId: 'kazakh_khanate',
    topicName: 'Қазақ хандығының құрылуы',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Қазақ хандығы қай ғасырда және қай жерде алғаш бой көтерді?',
    options: [
      { id: 'A', text: 'XV ғасыр ортасы, Жетісу (Қозыбасы)' },
      { id: 'B', text: 'XIV ғасыр басы, Сарайшық' },
      { id: 'C', text: 'XVI ғасыр, Түркістан' },
      { id: 'D', text: 'XIII ғасыр, Отырар' }
    ],
    correctAnswer: 'A',
    explanation: '1465–1466 жылдары Керей мен Жәнібек сұлтандар Әбілқайыр хандығынан бөлініп, Жетісудың батысындағы Қозыбасыда Қазақ хандығының негізін салды.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 22
  },
  {
    id: 'qb-hist-003',
    subjectId: 'history',
    topicId: 'kasym_khan',
    topicName: 'Қасым хан дәуірі',
    difficulty: 'medium',
    questionType: 'single',
    questionText: '«Қасым ханның қасқа жолы» заңдар жинағы неше бөлімнен тұрды?',
    options: [
      { id: 'A', text: '5 бөлім' },
      { id: 'B', text: '3 бөлім' },
      { id: 'C', text: '7 бөлім' },
      { id: 'D', text: '4 бөлім' }
    ],
    correctAnswer: 'A',
    explanation: 'Қасым ханның заңдары 5 негізгі бөлімнен тұрған: Мүлік заңы, Қылмыс заңы, Әскери заң, Елшілік жоралары және Жұртшылық заңы.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 19
  },
  {
    id: 'qb-hist-004',
    subjectId: 'history',
    topicId: 'zheti_zhargy',
    topicName: 'Тәуке хан & Жеті жарғы',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'XVII ғасырдың соңында қабылданған «Жеті жарғы» заңдар жинағын құрастыруға қатысқан үш жүздің ұлы билері:',
    options: [
      { id: 'A', text: 'Төле би, Қазыбек би, Әйтеке би' },
      { id: 'B', text: 'Бұқар жырау, Доспамбет, Ақтамберді' },
      { id: 'C', text: 'Махамбет, Исатай, Сырым' },
      { id: 'D', text: 'Шортанбай, Мұрат, Дулат' }
    ],
    correctAnswer: 'A',
    explanation: 'Тәуке ханның бастамасымен Күлтөбенің басында Төле би, Қаз дауысты Қазыбек би және Әйтеке билер «Жеті жарғыны» бірлесе бекітті.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 30
  },
  {
    id: 'qb-hist-005',
    subjectId: 'history',
    topicId: 'anyrakay',
    topicName: 'Аңырақай шайқасы',
    difficulty: 'medium',
    questionType: 'single',
    questionText: '1729–1730 жылдары қазақ жасақтарының жоңғарларға қарсы азаттық күресіндегі тарихи ірі жеңісі қай жерде өтті?',
    options: [
      { id: 'A', text: 'Аңырақай (Итішпес көлі маңы)' },
      { id: 'B', text: 'Бұланты өзені бойы' },
      { id: 'C', text: 'Ордабасы тауы' },
      { id: 'D', text: 'Аягөз өзені' }
    ],
    correctAnswer: 'A',
    explanation: 'Аңырақай шайқасы Балқаш көлінің оңтүстік-батысында, Итішпес көлі төңірегінде өтіп, жоңғар басқыншыларына шешуші соққы берілді.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 17
  },
  {
    id: 'qb-hist-006',
    subjectId: 'history',
    topicId: 'kenesary',
    topicName: 'Кенесары Қасымұлы бастаған көтеріліс',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Кенесары Қасымұлы бастаған ұлт-азаттық көтеріліс қай жылдар аралығын қамтыды?',
    options: [
      { id: 'A', text: '1837–1847 жж.' },
      { id: 'B', text: '1836–1838 жж.' },
      { id: 'C', text: '1783–1797 жж.' },
      { id: 'D', text: '1822–1824 жж.' }
    ],
    correctAnswer: 'A',
    explanation: 'Кенесары хан бастаған бүкілқазақтық көтеріліс 1837 жылдан 1847 жылға дейін 10 жылға созылды.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 25
  },
  {
    id: 'qb-hist-007',
    subjectId: 'history',
    topicId: 'alash_orda',
    topicName: 'Алаш қозғалысы',
    difficulty: 'hard',
    questionType: 'single',
    questionText: '1917 жылы желтоқсанда өткен Екінші жалпықазақ сиезінде құрылған үкімет қалай аталды және төрағасы кім болды?',
    options: [
      { id: 'A', text: 'Алашорда, төрағасы — Әлихан Бөкейханов' },
      { id: 'B', text: 'Түркістан автономиясы, төрағасы — Мұстафа Шоқай' },
      { id: 'C', text: 'Қазревком, төрағасы — Станислав Пестковский' },
      { id: 'D', text: 'Үш жүз партиясы, төрағасы — Көлбай Төгісов' }
    ],
    correctAnswer: 'A',
    explanation: '1917 жылы Орынборда өткен сиезде Алаш автономиясы жарияланып, Алашорда Ұлт кеңесінің төрағалығына баламалы негізде Әлихан Бөкейханов сайланды.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 28
  },
  {
    id: 'qb-hist-008',
    subjectId: 'history',
    topicId: 'ww2_heroes',
    topicName: 'Екінші дүниежүзілік соғыс жылдарындағы Қазақстан',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Мәскеу түбіндегі шайқаста генерал-майор И. Панфилов басқарған 316-атқыштар дивизиясы қай қалада жасақталды?',
    options: [
      { id: 'A', text: 'Алматы' },
      { id: 'B', text: 'Шымкент' },
      { id: 'C', text: 'Ақтөбе' },
      { id: 'D', text: 'Семей' }
    ],
    correctAnswer: 'A',
    explanation: 'Даңқты 316-атқыштар дивизиясы (кейін 8-гвардиялық) 1941 жылдың шілде-тамыз айларында Алматы қаласында жасақталды.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 16
  },
  {
    id: 'qb-hist-009',
    subjectId: 'history',
    topicId: 'independence',
    topicName: 'Қазақстан Республикасының тәуелсіздігі',
    difficulty: 'easy',
    questionType: 'single',
    questionText: '«Қазақстан Республикасының мемлекеттік тәуелсіздігі туралы» Конституциялық Заң қашан қабылданды?',
    options: [
      { id: 'A', text: '1991 жыл 16 желтоқсан' },
      { id: 'B', text: '1990 жыл 25 қазан' },
      { id: 'C', text: '1991 жыл 1 желтоқсан' },
      { id: 'D', text: '1992 жыл 4 маусым' }
    ],
    correctAnswer: 'A',
    explanation: '1991 жылы 16 желтоқсанда Қазақстан Республикасының Жоғарғы Кеңесі «ҚР мемлекеттік тәуелсіздігі туралы» Конституциялық Заңын қабылдады.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 35
  },
  {
    id: 'qb-hist-010',
    subjectId: 'history',
    topicId: 'saka_period',
    topicName: 'Сақ тайпаларының мәдениеті',
    difficulty: 'medium',
    questionType: 'single',
    questionText: '«Алтын адам» ескерткіші қай кезеңге жатады және қай жерден табылды?',
    options: [
      { id: 'A', text: 'б.з.б. V–IV ғғ., Есік қорғаны' },
      { id: 'B', text: 'б.з.б. VIII ғ., Шілікті қорғаны' },
      { id: 'C', text: 'б.з.б. III ғ., Берел қорғаны' },
      { id: 'D', text: 'б.з.б. VI ғ., Бесшатыр қорғаны' }
    ],
    correctAnswer: 'A',
    explanation: '1969–1970 жылдары К. Ақышев бастаған археологтар Алматы маңындағы Есік қорғанынан сақ патшазадасының Алтын киімін тапты.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 24
  },

  // ==========================================
  // 2. МАТЕМАТИКАЛЫҚ САУАТТЫЛЫҚ (Mandatory: 10 questions)
  // ==========================================
  {
    id: 'qb-mathlit-001',
    subjectId: 'math_literacy',
    topicId: 'logic_patterns',
    topicName: 'Логика және заңдылықтар',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Сандар тізбегіндегі келесі санды анықтаңыз: 3, 7, 15, 31, ?',
    options: [
      { id: 'A', text: '63' },
      { id: 'B', text: '59' },
      { id: 'C', text: '62' },
      { id: 'D', text: '65' }
    ],
    correctAnswer: 'A',
    explanation: 'Заңдылық: әрбір келесі сан алдыңғы санды 2-ге көбейтіп 1-ді қосқанға тең (2n + 1). 31 * 2 + 1 = 63.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 40
  },
  {
    id: 'qb-mathlit-002',
    subjectId: 'math_literacy',
    topicId: 'percentages',
    topicName: 'Пайыздық есептер',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Тауар бағасы алдымен 20%-ға қымбаттап, кейін 20%-ға арзандады. Тауардың бастапқы бағасы қалай өзгерді?',
    options: [
      { id: 'A', text: '4%-ға арзандады' },
      { id: 'B', text: 'Өзгерген жоқ' },
      { id: 'C', text: '2%-ға қымбаттады' },
      { id: 'D', text: '4%-ға қымбаттады' }
    ],
    correctAnswer: 'A',
    explanation: 'Бастапқы баға 100 болсын. 20% артқанда: 120. 120-ның 20%-ы: 24. Жоғалғаннан кейін: 120 - 24 = 96. Бастапқыдан (100 - 96 = 4) 4%-ға арзандады.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 38
  },
  {
    id: 'qb-mathlit-003',
    subjectId: 'math_literacy',
    topicId: 'probability_combinatorics',
    topicName: 'Ықтималдық және санау',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Жәшікте 5 қызыл, 4 жасыл және 3 көк шар бар. Кездейсоқ алынған бір шардың жасыл болу ықтималдығы қандай?',
    options: [
      { id: 'A', text: '1/3' },
      { id: 'B', text: '1/4' },
      { id: 'C', text: '5/12' },
      { id: 'D', text: '1/2' }
    ],
    correctAnswer: 'A',
    explanation: 'Барлық шарлар саны: 5 + 4 + 3 = 12. Жасыл шарлар: 4. Ықтималдық: P = 4 / 12 = 1/3.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 29
  },
  {
    id: 'qb-mathlit-004',
    subjectId: 'math_literacy',
    topicId: 'speed_work',
    topicName: 'Қозғалыс және жұмыс есептері',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Бірінші жұмысшы жұмысты 6 сағатта, ал екіншісі 3 сағатта бітіреді. Екеуі бірлесіп істесе, бұл жұмысты қанша уақытта аяқтайды?',
    options: [
      { id: 'A', text: '2 сағат' },
      { id: 'B', text: '4.5 сағат' },
      { id: 'C', text: '1.5 сағат' },
      { id: 'D', text: '2.5 сағат' }
    ],
    correctAnswer: 'A',
    explanation: 'Өнімділік: 1/6 + 1/3 = 1/6 + 2/6 = 3/6 = 1/2. Жалпы уақыт = 1 / (1/2) = 2 сағат.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 31
  },

  // ==========================================
  // 3. ОҚУ САУАТТЫЛЫҒЫ (Mandatory: 10 questions)
  // ==========================================
  {
    id: 'qb-read-001',
    subjectId: 'reading_literacy',
    topicId: 'main_idea',
    topicName: 'Мәтіннің негізгі идеясы',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Мәтінді оқып, автордың негізгі ойын анықтаңыз:\n«Кітап оқу — миға арналған жаттығу. Спорт дене бұлшықеттерін қалай шынықтырса, жүйелі кітап оқу адамның сыни ойлауын, сөздік қорын және есте сақтау қабілетін солай жетілдіреді.»',
    options: [
      { id: 'A', text: 'Кітап оқу адамның интеллектуалдық дамуына өте пайдалы' },
      { id: 'B', text: 'Спортпен шұғылдану кітап оқудан маңыздырақ' },
      { id: 'C', text: 'Кітапты тек бос уақытта ғана оқу керек' },
      { id: 'D', text: 'Жаттығу тек спортшыларға қажет' }
    ],
    correctAnswer: 'A',
    explanation: 'Мәтінде кітап оқудың миды жаттықтырып, ойлау мен есте сақтауды жетілдіретіндігі салыстыру арқылы баяндалған.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 27
  },
  {
    id: 'qb-read-002',
    subjectId: 'reading_literacy',
    topicId: 'context_meaning',
    topicName: 'Сөз мәнмәтіні',
    difficulty: 'medium',
    questionType: 'single',
    questionText: '«Жасанды интеллект дәуірінде адамның ең басты қазынасы — үздіксіз бейімделу мен шығармашылық болып қалмақ.» Сөйлемдегі «бейімделу» сөзінің мәнмәтіндік мағынасы:',
    options: [
      { id: 'A', text: 'Жаңа жағдайлар мен өзгерістерге үйреніп, икемделу' },
      { id: 'B', text: 'Өз көзқарасынан толық бас тарту' },
      { id: 'C', text: 'Белгілі бір мамандықта өмір бойы қалу' },
      { id: 'D', text: 'Ешқандай жаңа технологияны үйренбеу' }
    ],
    correctAnswer: 'A',
    explanation: 'Бейімделу — жаңа талаптарға, өзгермелі ортаға сәйкес дағдыларды игеруді білдіреді.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 21
  },

  // ==========================================
  // 4. МАТЕМАТИКА (Profile 1)
  // ==========================================
  {
    id: 'qb-math-001',
    subjectId: 'math',
    topicId: 'quadratic_equations',
    topicName: 'Квадраттық теңдеулер',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'x² - 7x + 10 = 0 теңдеуінің түбірлерін табыңыз:',
    options: [
      { id: 'A', text: 'x₁ = 2, x₂ = 5' },
      { id: 'B', text: 'x₁ = -2, x₂ = -5' },
      { id: 'C', text: 'x₁ = 1, x₂ = 10' },
      { id: 'D', text: 'x₁ = -1, x₂ = 7' }
    ],
    correctAnswer: 'A',
    explanation: 'Виет теоремасы бойынша: x₁ + x₂ = 7, x₁ * x₂ = 10. Түбірлері: 2 және 5.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 45
  },
  {
    id: 'qb-math-002',
    subjectId: 'math',
    topicId: 'trigonometry',
    topicName: 'Тригонометрия',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Егер sin(α) = 3/5 және α бірінші ширекте болса, cos(α) мәнін есептеңіз:',
    options: [
      { id: 'A', text: '4/5' },
      { id: 'B', text: '-4/5' },
      { id: 'C', text: '3/4' },
      { id: 'D', text: '5/4' }
    ],
    correctAnswer: 'A',
    explanation: 'Негізгі тригонометриялық теңбе-теңдік: cos²(α) = 1 - sin²(α) = 1 - 9/25 = 16/25. I ширекте cos оң болғандықтан, cos(α) = 4/5.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 39
  },
  {
    id: 'qb-math-003',
    subjectId: 'math',
    topicId: 'derivatives',
    topicName: 'Туынды және интеграл',
    difficulty: 'hard',
    questionType: 'single',
    questionText: 'f(x) = 3x³ - 5x² + 7x - 4 функциясының x = 1 нүктесіндегі туындысының мәнін табыңыз:',
    options: [
      { id: 'A', text: '6' },
      { id: 'B', text: '8' },
      { id: 'C', text: '12' },
      { id: 'D', text: '5' }
    ],
    correctAnswer: 'A',
    explanation: 'f\'(x) = 9x² - 10x + 7. x = 1 болғанда: f\'(1) = 9(1)² - 10(1) + 7 = 9 - 10 + 7 = 6.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 33
  },

  // ==========================================
  // 5. ИНФОРМАТИКА (Profile 2 / Universal)
  // ==========================================
  {
    id: 'qb-cs-001',
    subjectId: 'cs',
    topicId: 'python_loops',
    topicName: 'Циклдер және шарттар',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Python тілінде келесі код орындалған соң экранға қандай мән шығады?\ns = 0\nfor i in range(1, 5):\n    s += i\nprint(s)',
    options: [
      { id: 'A', text: '10' },
      { id: 'B', text: '15' },
      { id: 'C', text: '4' },
      { id: 'D', text: '14' }
    ],
    correctAnswer: 'A',
    explanation: 'range(1, 5) мәндері: 1, 2, 3, 4. Қосынды: 1 + 2 + 3 + 4 = 10.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 42
  },
  {
    id: 'qb-cs-002',
    subjectId: 'cs',
    topicId: 'sql_databases',
    topicName: 'Деректер қоры және SQL',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'SQL тілінде кестеден барлық жазбаларды сұрыптаусыз таңдап алу командасы:',
    options: [
      { id: 'A', text: 'SELECT * FROM Students;' },
      { id: 'B', text: 'GET ALL Students;' },
      { id: 'C', text: 'SHOW TABLE Students;' },
      { id: 'D', text: 'FILTER * IN Students;' }
    ],
    correctAnswer: 'A',
    explanation: 'SQL стандартында деректерді оқу үшін SELECT операторы қолданылады: SELECT * FROM <кесте_аты>;',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 36
  },
  {
    id: 'qb-cs-003',
    subjectId: 'cs',
    topicId: 'networking_cybersecurity',
    topicName: 'Компьютерлік желілер & Қауіпсіздік',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Веб-беттерді қауіпсіз шифрланған түрде жеткізуге арналған хаттама:',
    options: [
      { id: 'A', text: 'HTTPS' },
      { id: 'B', text: 'FTP' },
      { id: 'C', text: 'SMTP' },
      { id: 'D', text: 'HTTP' }
    ],
    correctAnswer: 'A',
    explanation: 'HTTPS (HyperText Transfer Protocol Secure) мәліметтерді SSL/TLS арқылы шифрлап, қауіпсіз тасымалдайды.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 30
  },

  // ==========================================
  // 6. ФИЗИКА (Profile)
  // ==========================================
  {
    id: 'qb-phys-001',
    subjectId: 'physics',
    topicId: 'newton_laws',
    topicName: 'Ньютон заңдары',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Массасы 4 кг денені 3 м/с² үдеумен қозғайтын күшті табыңыз:',
    options: [
      { id: 'A', text: '12 Н' },
      { id: 'B', text: '7 Н' },
      { id: 'C', text: '1.33 Н' },
      { id: 'D', text: '0.75 Н' }
    ],
    correctAnswer: 'A',
    explanation: 'Ньютонның екінші заңы: F = m * a = 4 кг * 3 м/с² = 12 Н.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 22
  },

  // ==========================================
  // 7. БИОЛОГИЯ (Profile)
  // ==========================================
  {
    id: 'qb-bio-001',
    subjectId: 'biology',
    topicId: 'cell_structure',
    topicName: 'Жасуша құрылысы',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Жасушаның «энергетикалық станциясы» деп аталатын органоид:',
    options: [
      { id: 'A', text: 'Митохондрия' },
      { id: 'B', text: 'Рибосома' },
      { id: 'C', text: 'Лизосома' },
      { id: 'D', text: 'Гольджи жиынтығы' }
    ],
    correctAnswer: 'A',
    explanation: 'Митохондрияда жасушалық тыныс алу процесі жүріп, АТФ түрінде энергия синтезделеді.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 31
  },

  // ==========================================
  // 8. ХИМИЯ (Profile)
  // ==========================================
  {
    id: 'qb-chem-001',
    subjectId: 'chemistry',
    topicId: 'periodic_table',
    topicName: 'Периодтық заң және химиялық байланыс',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Су молекуласындағы (H₂O) сутек пен оттек атомдары арасындағы химиялық байланыс түрі:',
    options: [
      { id: 'A', text: 'Ковалентті полюсті' },
      { id: 'B', text: 'Иондық' },
      { id: 'C', text: 'Ковалентті полюссіз' },
      { id: 'D', text: 'Металдық' }
    ],
    correctAnswer: 'A',
    explanation: 'Электртерістілігі әртүрлі бейметалдар (H және O) арасында ковалентті полюсті байланыс түзіледі.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 26
  },

  // ==========================================
  // 9. ГЕОГРАФИЯ (Profile)
  // ==========================================
  {
    id: 'qb-geog-001',
    subjectId: 'geography',
    topicId: 'kz_relief',
    topicName: 'Қазақстанның жер бедері',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Қазақстанның ең биік шыңы және оның биіктігі:',
    options: [
      { id: 'A', text: 'Хантәңірі (6995 м)' },
      { id: 'B', text: 'Мұзтау (4506 м)' },
      { id: 'C', text: 'Бесшоқы (1484 м)' },
      { id: 'D', text: 'Ақсораң (1565 м)' }
    ],
    correctAnswer: 'A',
    explanation: 'Қазақстан аумағындағы ең биік нүкте — Орталық Тянь-Шань тауындағы Хантәңірі шыңы (6995 м).',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 25
  },
  {
    id: 'qb-geog-002',
    subjectId: 'geography',
    topicId: 'world_oceans',
    topicName: 'Дүниежүзілік мұхит және гидросфера',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Дүниежүзіндегі ең терең шұңғыма және оның тереңдігі:',
    options: [
      { id: 'A', text: 'Мариан шұңғымасы (11 022 м)' },
      { id: 'B', text: 'Пуэрто-Рико шұңғымасы (8742 м)' },
      { id: 'C', text: 'Зонд шұңғымасы (7729 м)' },
      { id: 'D', text: 'Филиппин шұңғымасы (10 540 м)' }
    ],
    correctAnswer: 'A',
    explanation: 'Тынық мұхитында орналасқан Мариан шұңғымасының ең терең нүктесі — «Челленджер түбі» (11 022 метр).',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ ресми спецификациясы',
    status: 'published',
    createdAt: '2025-01-15T08:00:00Z',
    createdBy: 'system',
    usageCount: 18
  },
  {
    id: 'qb-geog-003',
    subjectId: 'geography',
    topicId: 'economic_geography',
    topicName: 'Қазақстанның экономикалық аудандары',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Қазақстанның қара металлургиясының басты орталығы (толық циклді металлургиялық комбинат):',
    options: [
      { id: 'A', text: 'Теміртау қаласы' },
      { id: 'B', text: 'Ақтөбе қаласы' },
      { id: 'C', text: 'Өскемен қаласы' },
      { id: 'D', text: 'Павлодар қаласы' }
    ],
    correctAnswer: 'A',
    explanation: 'Теміртау қаласында шойын, болат және прокат өндіретін толық циклді Қарағанды металлургия комбинаты (Qarmet) орналасқан.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ экономикалық география',
    status: 'published',
    createdAt: '2025-01-15T08:00:00Z',
    createdBy: 'system',
    usageCount: 22
  },
  {
    id: 'qb-geog-004',
    subjectId: 'geography',
    topicId: 'world_demography',
    topicName: 'Дүниежүзі халқының географиясы',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Халық саны бойынша дүниежүзіндегі ең ірі мемлекет (2023 жылдан бастап бірінші орынға шыққан):',
    options: [
      { id: 'A', text: 'Үндістан' },
      { id: 'B', text: 'Қытай' },
      { id: 'C', text: 'АҚШ' },
      { id: 'D', text: 'Индонезия' }
    ],
    correctAnswer: 'A',
    explanation: '2023 жылы БҰҰ деректері бойынша Үндістан халық саны бойынша Қытайды басып озып, әлемде 1-орынға шықты (1,43 млрд-тан астам).',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ дүниежүзілік демография',
    status: 'published',
    createdAt: '2025-01-15T08:00:00Z',
    createdBy: 'system',
    usageCount: 16
  },
  {
    id: 'qb-geog-005',
    subjectId: 'geography',
    topicId: 'kz_nature_zones',
    topicName: 'Қазақстанның табиғат зоналары',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Қазақстан аумағының ең үлкен бөлігін алып жатқан табиғат зоналары:',
    options: [
      { id: 'A', text: 'Шөл және шөлейт' },
      { id: 'B', text: 'Орманды дала' },
      { id: 'C', text: 'Тайга және тундра' },
      { id: 'D', text: 'Саванналар' }
    ],
    correctAnswer: 'A',
    explanation: 'Қазақстан аумағының 58%-ға жуығын шөл (44%) және шөлейт (14%) зоналары алып жатыр.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ физикалық география',
    status: 'published',
    createdAt: '2025-01-15T08:00:00Z',
    createdBy: 'system',
    usageCount: 20
  },

  // ==========================================
  // 10. ДҮНИЕЖҮЗІ ТАРИХЫ (Profile)
  // ==========================================
  {
    id: 'qb-whist-001',
    subjectId: 'world_history',
    topicId: 'ancient_rome',
    topicName: 'Ежелгі өркениеттер',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Батыс Рим империясының құлаған жылы (Ежелгі дүние тарихының аяқталуы):',
    options: [
      { id: 'A', text: '476 жыл' },
      { id: 'B', text: '395 жыл' },
      { id: 'C', text: '1453 жыл' },
      { id: 'D', text: '410 жыл' }
    ],
    correctAnswer: 'A',
    explanation: '476 жылы варвар қолбасшысы Одоакр соңғы Батыс Рим императоры Ромул Августулды тақтан тайдырды.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 20
  },
  {
    id: 'qb-whist-002',
    subjectId: 'world_history',
    topicId: 'renaissance',
    topicName: 'Қайта өрлеу дәуірі (Ренессанс)',
    difficulty: 'easy',
    questionType: 'single',
    questionText: '«Мона Лиза» («Джоконда») және «Құпия кеш» туындыларының авторы, Қайта өрлеу дәуірінің ұлы тұлғасы:',
    options: [
      { id: 'A', text: 'Леонардо да Винчи' },
      { id: 'B', text: 'Микеланджело Буонарроти' },
      { id: 'C', text: 'Рафаэль Санти' },
      { id: 'D', text: 'Сандро Боттичелли' }
    ],
    correctAnswer: 'A',
    explanation: 'Леонардо да Винчи — итальяндық Қайта өрлеу дәуірінің әмбебап данышпаны, атақты «Мона Лиза» мен «Құпия кеш» туындыларының авторы.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ дүниежүзі тарихы',
    status: 'published',
    createdAt: '2025-01-15T08:00:00Z',
    createdBy: 'system',
    usageCount: 24
  },
  {
    id: 'qb-whist-003',
    subjectId: 'world_history',
    topicId: 'ww1',
    topicName: 'Бірінші дүниежүзілік соғыс (1914–1918)',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Бірінші дүниежүзілік соғыстың басталуына сылтау болған тарихи оқиға:',
    options: [
      { id: 'A', text: 'Сараевода австриялық эрцгерцог Франц Фердинандтың өлтірілуі' },
      { id: 'B', text: '«Лузитания» кемесінің суға батырылуы' },
      { id: 'C', text: 'Германияның Польшаға басып кіруі' },
      { id: 'D', text: 'Версаль бітім шартының бұзылуы' }
    ],
    correctAnswer: 'A',
    explanation: '1914 жылғы 28 маусымда Сараево қаласында сербиялық ұлтшыл Гаврило Принциптің эрцгерцог Франц Фердинандты өлтіруі Бірінші дүниежүзілік соғысқа сылтау болды.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ жаңа заман тарихы',
    status: 'published',
    createdAt: '2025-01-15T08:00:00Z',
    createdBy: 'system',
    usageCount: 30
  },
  {
    id: 'qb-whist-004',
    subjectId: 'world_history',
    topicId: 'un_founding',
    topicName: 'Екінші дүниежүзілік соғыс және БҰҰ құрылуы',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Біріккен Ұлттар Ұйымының (БҰҰ) Жарғысы қай жылы қабылданып, ұйым ресми жұмысын бастады?',
    options: [
      { id: 'A', text: '1945 жылы 24 қазанда' },
      { id: 'B', text: '1944 жылы 1 қыркүйекте' },
      { id: 'C', text: '1949 жылы 4 сәуірде' },
      { id: 'D', text: '1939 жылы 23 тамызда' }
    ],
    correctAnswer: 'A',
    explanation: '1945 жылғы 24 қазанда Сан-Франциско конференциясында БҰҰ Жарғысы күшіне еніп, БҰҰ ресми құрылды. 24 қазан — БҰҰ күні.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ қазіргі заман тарихы',
    status: 'published',
    createdAt: '2025-01-15T08:00:00Z',
    createdBy: 'system',
    usageCount: 22
  },
  {
    id: 'qb-whist-005',
    subjectId: 'world_history',
    topicId: 'french_revolution',
    topicName: 'Ұлы Француз буржуазиялық революциясы',
    difficulty: 'hard',
    questionType: 'single',
    questionText: '1789 жылы 14 шілдеде басталған Ұлы Француз революциясының алғашқы шешуші символикалық қадамы:',
    options: [
      { id: 'A', text: 'Бастилия қамалының алынуы' },
      { id: 'B', text: 'Людовик XVI-ның өлім жазасына кесілуі' },
      { id: 'C', text: 'Ватерлоо шайқасы' },
      { id: 'D', text: 'Якобин диктатурасының орнауы' }
    ],
    correctAnswer: 'A',
    explanation: '1789 жылғы 14 шілдеде көтерілісшілер абсолютизмнің символы болған Бастилия қамалын басып алды. Бұл күн Францияның Ұлттық мерекесі ретінде аталып өтеді.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ жаңа заман тарихы',
    status: 'published',
    createdAt: '2025-01-15T08:00:00Z',
    createdBy: 'system',
    usageCount: 19
  },

  // ==========================================
  // 11. АҒЫЛШЫН ТІЛІ (Profile)
  // ==========================================
  {
    id: 'qb-eng-001',
    subjectId: 'english',
    topicId: 'grammar_tenses',
    topicName: 'Verb Tenses',
    difficulty: 'medium',
    questionType: 'single',
    questionText: 'Choose the correct form: "By the time we arrived at the cinema, the movie ______."',
    options: [
      { id: 'A', text: 'had already started' },
      { id: 'B', text: 'already started' },
      { id: 'C', text: 'has already started' },
      { id: 'D', text: 'was starting' }
    ],
    correctAnswer: 'A',
    explanation: 'Past Perfect (had + V3) is used for an action that happened before another past action.',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 22
  },

  // ==========================================
  // 12. АДАМ. ҚОҒАМ. ҚҰҚЫҚ (Profile)
  // ==========================================
  {
    id: 'qb-law-001',
    subjectId: 'law',
    topicId: 'constitution',
    topicName: 'ҚР Конституциясы',
    difficulty: 'easy',
    questionType: 'single',
    questionText: 'Қазақстан Республикасының Конституциясы бойынша мемлекеттік биліктің бірден-бір бастауы:',
    options: [
      { id: 'A', text: 'Халық' },
      { id: 'B', text: 'Парламент' },
      { id: 'C', text: 'Үкімет' },
      { id: 'D', text: 'Соттар' }
    ],
    correctAnswer: 'A',
    explanation: 'ҚР Конституциясының 3-бабына сәйкес: «Мемлекеттік биліктің бірден-бір бастауы — халық».',
    sourceType: 'official_sample',
    sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
    status: 'published',
    createdAt: '2025-01-10T08:00:00Z',
    createdBy: 'system',
    usageCount: 18
  }
];
