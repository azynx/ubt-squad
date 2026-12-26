import { QuestionBankItem } from '../types';

export const SECTION_3_DEPENDENCIES_QUESTIONS: QuestionBankItem[] = [
  // =========================================================================
  // TOPIC 6: dependencies (20 Verified Questions)
  // =========================================================================
  {
    id: 'qb_math_dep_01',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: '4 шебер 6 күнде 48 бұйым жасайды. Дәл осындай қарқынмен 5 шебер 8 күнде неше бұйым жасайды?',
    options: [
      { id: 'A', text: '60' },
      { id: 'B', text: '75' },
      { id: 'C', text: '80' },
      { id: 'D', text: '90' }
    ],
    correctAnswer: 'C',
    explanation: '1 шебердің 1 күндік өнімділігі: 48 / (4 × 6) = 48 / 24 = 2 бұйым/күн. 5 шебер 8 күнде: 5 × 8 × 2 = 80 бұйым жасайды.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_dep_02',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Шамалар кері пропорционал байланыста. Егер x = 6 болғанда y = 12 болса, x = 9 болғанда y нешеге тең болады?',
    options: [
      { id: 'A', text: '8' },
      { id: 'B', text: '9' },
      { id: 'C', text: '16' },
      { id: 'D', text: '18' }
    ],
    correctAnswer: 'A',
    explanation: 'Кері пропорционалдықта көбейтінді тұрақты: x × y = 6 × 12 = 72. Егер x = 9 болса, y = 72 / 9 = 8.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_dep_03',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: '10 сиырға 30 күнге жететін шөп қоры бар. Егер сиыр саны 15-ке дейін көбейтілсе, сол шөп қоры неше күнге жетеді?',
    options: [
      { id: 'A', text: '15 күн' },
      { id: 'B', text: '20 күн' },
      { id: 'C', text: '25 күн' },
      { id: 'D', text: '45 күн' }
    ],
    correctAnswer: 'B',
    explanation: 'Кері пропорционал: 10 × 30 = 15 × x => 300 = 15x => x = 20 күн.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_dep_04',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Автомобиль 80 км/сағ жылдамдықпен 4 сағат жүрді. Егер жылдамдығын 20 км/сағ-қа азайтса, осы қашықтықты неше сағатта жүріп өтеді?',
    options: [
      { id: 'A', text: '4.8 сағ' },
      { id: 'B', text: '5 сағ' },
      { id: 'C', text: '5.33 сағ' },
      { id: 'D', text: '6 сағ' }
    ],
    correctAnswer: 'C',
    explanation: 'Қашықтық: S = 80 × 4 = 320 км. Жаңа жылдамдық: 80 − 20 = 60 км/сағ. Уақыт: t = 320 / 60 = 16 / 3 = 5 1/3 сағат = 5 сағат 20 минут (5.33 сағат).',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_dep_05',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Картадағы масштаб 1:500 000. Екі қаланың арақашықтығы картада 6 см болса, жер бетіндегі нақты арақашықтық қанша км?',
    options: [
      { id: 'A', text: '3 км' },
      { id: 'B', text: '30 км' },
      { id: 'C', text: '300 км' },
      { id: 'D', text: '12 км' }
    ],
    correctAnswer: 'B',
    explanation: 'Нақты арақашықтық = 6 см × 500 000 = 3 000 000 см = 30 000 м = 30 км.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_dep_06',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: '12 станок 8 сағатта 2400 бөлшек дайындайды. Дәл сондай 15 станок 6 сағатта неше бөлшек дайындайды?',
    options: [
      { id: 'A', text: '2100' },
      { id: 'B', text: '2250' },
      { id: 'C', text: '2400' },
      { id: 'D', text: '2500' }
    ],
    correctAnswer: 'B',
    explanation: '1 станоктың 1 сағаттағы өнімі: 2400 / (12 × 8) = 2400 / 96 = 25 бөлшек. 15 станок 6 сағатта: 15 × 6 × 25 = 90 × 25 = 2250 бөлшек.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_dep_07',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'y шамасы x-ке тура пропорционал. Егер x = 4 болғанда y = 14 болса, x = 10 болғанда y неше болады?',
    options: [
      { id: 'A', text: '28' },
      { id: 'B', text: '32' },
      { id: 'C', text: '35' },
      { id: 'D', text: '40' }
    ],
    correctAnswer: 'C',
    explanation: 'Тура пропорционалдық коэффиценті k = y / x = 14 / 4 = 3.5. y = 3.5 × 10 = 35.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_dep_08',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Трактор 1 га жерді жыртуға 15 литр жанармай жұмсайды. 180 литр жанармаймен неше гектар жер жыртуға болады?',
    options: [
      { id: 'A', text: '10 га' },
      { id: 'B', text: '11 га' },
      { id: 'C', text: '12 га' },
      { id: 'D', text: '14 га' }
    ],
    correctAnswer: 'C',
    explanation: '180 / 15 = 12 га.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_dep_09',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Айфон қуаттағышы телефонды 1.5 сағатта толық (100%) қуаттайды. 45 минутта телефон неше пайызға қуатталады? (Қуаттау қарқыны бірқалыпты)',
    options: [
      { id: 'A', text: '40%' },
      { id: 'B', text: '50%' },
      { id: 'C', text: '60%' },
      { id: 'D', text: '75%' }
    ],
    correctAnswer: 'B',
    explanation: '1.5 сағат = 90 минут. 45 минут — оның жартысы (45/90 = 1/2). Демек 50% қуатталады.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_dep_10',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Егер шеңбердің радиусын 3 есе арттырсақ, оның ауданы неше есе артады?',
    options: [
      { id: 'A', text: '3 есе' },
      { id: 'B', text: '6 есе' },
      { id: 'C', text: '9 есе' },
      { id: 'D', text: '27 есе' }
    ],
    correctAnswer: 'C',
    explanation: 'Аудан формуласы: S = πr². Жаңа аудан: π(3r)² = 9πr², демек аудан 3² = 9 есе өседі.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_dep_11',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Көлік тұрақты жылдамдықпен 2 сағатта 150 км жол жүрді. Дәл осындай жылдамдықпен 5 сағатта қанша жол жүреді?',
    options: [
      { id: 'A', text: '350 км' },
      { id: 'B', text: '375 км' },
      { id: 'C', text: '400 км' },
      { id: 'D', text: '425 км' }
    ],
    correctAnswer: 'B',
    explanation: 'Жылдамдық = 150 / 2 = 75 км/сағ. 5 сағатта: 75 × 5 = 375 км.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_dep_12',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Құрылыс алаңындағы шұңқырды 6 экскаватор 4 сағатта қазып бітіреді. Осы жұмысты 3 сағатта бітіру үшін неше экскаватор қажет?',
    options: [
      { id: 'A', text: '7' },
      { id: 'B', text: '8' },
      { id: 'C', text: '9' },
      { id: 'D', text: '10' }
    ],
    correctAnswer: 'B',
    explanation: 'Кері пропорционал: 6 × 4 = n × 3 => 24 = 3n => n = 8 экскаватор.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_dep_13',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: '3 адам 3 күнде 3 қап ұн жейді. 6 адам 6 күнде неше қап ұн жейді?',
    options: [
      { id: 'A', text: '6 қап' },
      { id: 'B', text: '9 қап' },
      { id: 'C', text: '12 қап' },
      { id: 'D', text: '18 қап' }
    ],
    correctAnswer: 'C',
    explanation: '1 адам 1 күнде жейтіні: 3 / (3 × 3) = 1/3 қап. 6 адам 6 күнде: 6 × 6 × (1/3) = 36 / 3 = 12 қап ұн.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_dep_14',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Картада 4 см кесінді нақты өмірдегі 120 км қашықтықты көрсетеді. Картаның масштабы:',
    options: [
      { id: 'A', text: '1 : 300 000' },
      { id: 'B', text: '1 : 3 000 000' },
      { id: 'C', text: '1 : 30 000 000' },
      { id: 'D', text: '1 : 480 000' }
    ],
    correctAnswer: 'B',
    explanation: '120 км = 12 000 000 см. Масштаб = 4 : 12 000 000 = 1 : 3 000 000.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_dep_15',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Тігінші 4 көйлекті 10 сағатта тігеді. Ол 14 көйлекті неше сағатта тігеді?',
    options: [
      { id: 'A', text: '28 сағ' },
      { id: 'B', text: '32 сағ' },
      { id: 'C', text: '35 сағ' },
      { id: 'D', text: '40 сағ' }
    ],
    correctAnswer: 'C',
    explanation: '1 көйлекке кететін уақыт: 10 / 4 = 2.5 сағат. 14 көйлекке: 14 × 2.5 = 35 сағат.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_dep_16',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Кубтың қырын 2 есе арттырса, оның көлемі неше есе артады?',
    options: [
      { id: 'A', text: '2 есе' },
      { id: 'B', text: '4 есе' },
      { id: 'C', text: '6 есе' },
      { id: 'D', text: '8 есе' }
    ],
    correctAnswer: 'D',
    explanation: 'V = a³. Жаңа көлем: (2a)³ = 8a³, яғни 8 есе артады.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_dep_17',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: '9 комбайн егістікті 4 күнде орып бітіреді. Осы егістікті 3 күнде бітіру үшін неше қосымша комбайн тарту керек?',
    options: [
      { id: 'A', text: '2 комбайн' },
      { id: 'B', text: '3 комбайн' },
      { id: 'C', text: '4 комбайн' },
      { id: 'D', text: '5 комбайн' }
    ],
    correctAnswer: 'B',
    explanation: 'Барлығы қажетті комбайн саны: 9 × 4 = x × 3 => x = 12 комбайн. Қосымша керек: 12 − 9 = 3 комбайн.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_dep_18',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Көлік 100 км жолға 8 литр бензин жағады. 450 км жолға неше литр бензин қажет?',
    options: [
      { id: 'A', text: '32 л' },
      { id: 'B', text: '34 л' },
      { id: 'C', text: '36 л' },
      { id: 'D', text: '40 л' }
    ],
    correctAnswer: 'C',
    explanation: '1 км-ге 0.08 литр. 450 × 0.08 = 36 литр.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_dep_19',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Жұмысшы 8 сағаттық жұмыс күнінде 96 бөлшек жасады. Оның еңбек өнімділігі (1 сағаттағы өнімі):',
    options: [
      { id: 'A', text: '10' },
      { id: 'B', text: '12' },
      { id: 'C', text: '14' },
      { id: 'D', text: '16' }
    ],
    correctAnswer: 'B',
    explanation: '96 / 8 = 12 бөлшек/сағат.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 1
  },
  {
    id: 'qb_math_dep_20',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'dependencies',
    topicName: 'Шамалар арасындағы тәуелділік',
    questionText: 'Дыбыс ауада 340 м/с жылдамдықпен тарайды. Найзағай жарқылынан кейін 5 секундтан соң күн күркіресе, найзағай қандай қашықтықта орын алған?',
    options: [
      { id: 'A', text: '1200 м' },
      { id: 'B', text: '1500 м' },
      { id: 'C', text: '1700 м' },
      { id: 'D', text: '2000 м' }
    ],
    correctAnswer: 'C',
    explanation: 'S = v × t = 340 м/с × 5 с = 1700 метр (1.7 км).',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },

  // =========================================================================
  // TOPIC 7: sequences_tables (20 Verified Questions)
  // =========================================================================
  {
    id: 'qb_math_st_01',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Тізбектегі заңдылықты анықтап, сұрақ белгісінің орнындағы санды табыңыз: 3, 5, 9, 17, 33, ?',
    options: [
      { id: 'A', text: '49' },
      { id: 'B', text: '55' },
      { id: 'C', text: '65' },
      { id: 'D', text: '67' }
    ],
    correctAnswer: 'C',
    explanation: 'Айырмашылықтар: +2, +4, +8, +16... 2-нің дәрежелері. Келесі айырма: +32. 33 + 32 = 65.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_st_02',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Фибоначчи тізбегі: 1, 1, 2, 3, 5, 8, 13, X, 34. X мәнін табыңыз:',
    options: [
      { id: 'A', text: '19' },
      { id: 'B', text: '20' },
      { id: 'C', text: '21' },
      { id: 'D', text: '22' }
    ],
    correctAnswer: 'C',
    explanation: 'Фибоначчиде әр сан алдыңғы екі санның қосындысы: 8 + 13 = 21. Тексеру: 21 + 13 = 34.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_st_03',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Кестеде 3 дүкендегі алма, алмұрт, банан бағалары берілген (тг/кг):\n«А» дүкені: Алма=400, Алмұрт=600, Банан=800\n«Б» дүкені: Алма=450, Алмұрт=550, Банан=750\n«В» дүкені: Алма=500, Алмұрт=500, Банан=780\n2 кг алма, 3 кг алмұрт, 1 кг банан сатып алу қай дүкенде ең арзан түседі?',
    options: [
      { id: 'A', text: '«А» дүкенінде (3400 тг)' },
      { id: 'B', text: '«Б» дүкенінде (3300 тг)' },
      { id: 'C', text: '«В» дүкенінде (3280 тг)' },
      { id: 'D', text: 'Барлығында бірдей' }
    ],
    correctAnswer: 'C',
    explanation: 'А: (2×400)+(3×600)+(1×800) = 800+1800+800 = 3400 тг.\nБ: (2×450)+(3×550)+(1×750) = 900+1650+750 = 3300 тг.\nВ: (2×500)+(3×500)+(1×780) = 1000+1500+780 = 3280 тг (ең арзаны).',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_st_04',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Тізбектегі белгісіз санды табыңыз: 100, 96, 88, 76, 60, ?',
    options: [
      { id: 'A', text: '40' },
      { id: 'B', text: '42' },
      { id: 'C', text: '44' },
      { id: 'D', text: '48' }
    ],
    correctAnswer: 'A',
    explanation: 'Азаю заңдылығы: −4, −8, −12, −16, келесісі −20. 60 − 20 = 40.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_st_05',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Арифметикалық прогрессияның бірінші мүшесі a1 = 3, айырымы d = 4. Осы прогрессияның 15-ші мүшесін табыңыз:',
    options: [
      { id: 'A', text: '55' },
      { id: 'B', text: '59' },
      { id: 'C', text: '61' },
      { id: 'D', text: '63' }
    ],
    correctAnswer: 'B',
    explanation: 'an = a1 + (n − 1)d => a15 = 3 + 14 × 4 = 3 + 56 = 59.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_st_06',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Геометриялық прогрессияның бірінші мүшесі b1 = 2, еселігі q = 3. Алғашқы 4 мүшесінің қосындысын табыңыз:',
    options: [
      { id: 'A', text: '60' },
      { id: 'B', text: '70' },
      { id: 'C', text: '80' },
      { id: 'D', text: '84' }
    ],
    correctAnswer: 'C',
    explanation: 'Мүшелері: 2, 6, 18, 54. Қосындысы: 2 + 6 + 18 + 54 = 80.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_st_07',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Сандық қатардың заңдылығын анықтап, сұрақ белгісінің орнындағы санды табыңыз: 1, 8, 27, 64, ?',
    options: [
      { id: 'A', text: '100' },
      { id: 'B', text: '121' },
      { id: 'C', text: '125' },
      { id: 'D', text: '144' }
    ],
    correctAnswer: 'C',
    explanation: 'Бұл натурал сандардың кубтары: 1³, 2³, 3³, 4³, 5³ = 125.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_st_08',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Кесте бойынша 4 пәннен ең жоғары орташа балл жинаған оқушыны анықтаңыз:\nАружан: 80, 85, 90, 85 (Қосынды = 340)\nБекзат: 95, 75, 80, 80 (Қосынды = 330)\nДидар: 90, 90, 85, 85 (Қосынды = 350)\nЕркебұлан: 70, 80, 90, 95 (Қосынды = 335)',
    options: [
      { id: 'A', text: 'Аружан (орташасы 85)' },
      { id: 'B', text: 'Бекзат (орташасы 82.5)' },
      { id: 'C', text: 'Дидар (орташасы 87.5)' },
      { id: 'D', text: 'Еркебұлан (орташасы 83.75)' }
    ],
    correctAnswer: 'C',
    explanation: 'Дидардың орташа балы: 350 / 4 = 87.5 балл (ең жоғарғысы).',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_st_09',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Тізбектегі заңдылықты анықтаңыз: 2, 3, 5, 8, 12, 17, ?',
    options: [
      { id: 'A', text: '21' },
      { id: 'B', text: '22' },
      { id: 'C', text: '23' },
      { id: 'D', text: '24' }
    ],
    correctAnswer: 'C',
    explanation: 'Айырмашылықтар: +1, +2, +3, +4, +5, келесісі +6. 17 + 6 = 23.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_st_10',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Қос қатар заңдылығы: 4, 15, 8, 12, 12, 9, 16, ?',
    options: [
      { id: 'A', text: '6' },
      { id: 'B', text: '7' },
      { id: 'C', text: '8' },
      { id: 'D', text: '10' }
    ],
    correctAnswer: 'A',
    explanation: 'Екі тәуелсіз тізбек кезектесіп келеді:\n1) Тақ орындар: 4, 8, 12, 16 (+4-тен артып отыр);\n2) Жұп орындар: 15, 12, 9, ? (−3-тен азайып отыр). 9 − 3 = 6.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_st_11',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: '1, 4, 7, 10, ... арифметикалық прогрессиясының алғашқы 20 мүшесінің қосындысын табыңыз:',
    options: [
      { id: 'A', text: '590' },
      { id: 'B', text: '600' },
      { id: 'C', text: '610' },
      { id: 'D', text: '620' }
    ],
    correctAnswer: 'A',
    explanation: 'a1 = 1, d = 3. a20 = 1 + 19 × 3 = 1 + 57 = 58. S20 = (1 + 58) / 2 × 20 = 59 × 10 = 590.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_st_12',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Тізбектегі артық санды табыңыз: 2, 3, 5, 7, 9, 11, 13',
    options: [
      { id: 'A', text: '3' },
      { id: 'B', text: '5' },
      { id: 'C', text: '7' },
      { id: 'D', text: '9' }
    ],
    correctAnswer: 'D',
    explanation: 'Барлық сандар жай сандар (тек 1-ге және өзіне бөлінеді), ал 9 саны құрама сан (3-ке бөлінеді).',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_st_13',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Кестеде такси тарифі берілген: Отырғызу — 400 теңге, алғашқы 3 км тегін, әрбір келесі 1 км — 120 теңге. 15 км жол жүрген жолаушы неше теңге төлейді?',
    options: [
      { id: 'A', text: '1640 тг' },
      { id: 'B', text: '1840 тг' },
      { id: 'C', text: '1960 тг' },
      { id: 'D', text: '2200 тг' }
    ],
    correctAnswer: 'B',
    explanation: 'Төленетін километр: 15 − 3 = 12 км. Құны: 400 + 12 × 120 = 400 + 1440 = 1840 теңге.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_st_14',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Тізбектің 100-ші мүшесін табыңыз: 5, 8, 11, 14, 17, ...',
    options: [
      { id: 'A', text: '298' },
      { id: 'B', text: '302' },
      { id: 'C', text: '305' },
      { id: 'D', text: '308' }
    ],
    correctAnswer: 'B',
    explanation: 'an = 5 + (100 − 1) × 3 = 5 + 99 × 3 = 5 + 297 = 302.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_st_15',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Заңдылықты анықтап, сұрақ белгісінің орнындағы санды табыңыз: 1, 2, 6, 24, 120, ?',
    options: [
      { id: 'A', text: '240' },
      { id: 'B', text: '480' },
      { id: 'C', text: '600' },
      { id: 'D', text: '720' }
    ],
    correctAnswer: 'D',
    explanation: 'Факториал қатары: 1!, 2!, 3!, 4!, 5!, келесісі 6! = 120 × 6 = 720.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_st_16',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: '3×3 сиқырлы квадратының барлық қатарлары мен бағандарының қосындысы 15-ке тең. Орталық ұяшықта қандай сан тұрады?',
    options: [
      { id: 'A', text: '3' },
      { id: 'B', text: '4' },
      { id: 'C', text: '5' },
      { id: 'D', text: '6' }
    ],
    correctAnswer: 'C',
    explanation: '1-ден 9-ға дейінгі сандардан құралған сиқырлы квадраттың центрінде қашанда орташа сан — 5 орналасады.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_st_17',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Тізбектегі бос орынды толтырыңыз: 64, 32, 16, 8, ?',
    options: [
      { id: 'A', text: '6' },
      { id: 'B', text: '4' },
      { id: 'C', text: '2' },
      { id: 'D', text: '1' }
    ],
    correctAnswer: 'B',
    explanation: 'Әр сан 2-ге бөлініп отыр. 8 / 2 = 4.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 1
  },
  {
    id: 'qb_math_st_18',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Кестеде 4 баланың 100 м қашықтыққа жүгіру уақыты берілген: Әли — 14.2 с, Дәурен — 13.8 с, Мұрат — 14.5 с, Серік — 13.5 с. Жарыс жеңімпазы кім?',
    options: [
      { id: 'A', text: 'Әли' },
      { id: 'B', text: 'Дәурен' },
      { id: 'C', text: 'Мұрат' },
      { id: 'D', text: 'Серік' }
    ],
    correctAnswer: 'D',
    explanation: 'Жүгіруде ең аз уақыт көрсеткен адам жеңімпаз: 13.5 секундпен Серік бірінші келді.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_st_19',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Тізбек: 7, 14, 28, 56, ... Осы геометриялық прогрессияның 7-ші мүшесін табыңыз:',
    options: [
      { id: 'A', text: '224' },
      { id: 'B', text: '448' },
      { id: 'C', text: '896' },
      { id: 'D', text: '1792' }
    ],
    correctAnswer: 'B',
    explanation: 'b1 = 7, q = 2. b7 = 7 × 2⁶ = 7 × 64 = 448.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_st_20',
    subjectId: 'math_literacy',
    sectionId: 'dependencies_patterns',
    topicId: 'sequences_tables',
    topicName: 'Тізбектер және кестедегі ақпаратты талдау',
    questionText: 'Кестеде тауардың айлар бойынша сатылымы берілген: Қаңтар — 120, Ақпан — 150, Наурыз — 180, Сәуір — 210. Осы қарқын сақталса, Маусым айында қанша тауар сатылады?',
    options: [
      { id: 'A', text: '240' },
      { id: 'B', text: '250' },
      { id: 'C', text: '270' },
      { id: 'D', text: '300' }
    ],
    correctAnswer: 'C',
    explanation: 'Ай сайын 30-ға өсіп отыр: Мамыр = 210 + 30 = 240, Маусым = 240 + 30 = 270.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  }
];
