import { QuestionBankItem } from '../types';

export const SECTION_4_SPACE_QUESTIONS: QuestionBankItem[] = [
  // =========================================================================
  // TOPIC 8: geometry_logic (20 Verified Questions)
  // =========================================================================
  {
    id: 'qb_math_geo_01',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Үшбұрыштың екі ішкі бұрышы 45° және 75°-қа тең. Оның үшінші бұрышының сыртқы бұрышы неше градусқа тең?',
    options: [
      { id: 'A', text: '60°' },
      { id: 'B', text: '120°' },
      { id: 'C', text: '135°' },
      { id: 'D', text: '150°' }
    ],
    correctAnswer: 'B',
    explanation: 'Үшбұрыштың үшінші ішкі бұрышы: 180° − (45° + 75°) = 60°. Оның сыртқы бұрышы қалған екі ішкі бұрыштың қосындысына тең (немесе 180° − 60°): 45° + 75° = 120°.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_geo_02',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Тік бұрышты үшбұрыштың бір сүйір бұрышы 34°-қа тең. Екінші сүйір бұрышының шамасын табыңыз:',
    options: [
      { id: 'A', text: '46°' },
      { id: 'B', text: '54°' },
      { id: 'C', text: '56°' },
      { id: 'D', text: '66°' }
    ],
    correctAnswer: 'C',
    explanation: 'Тік бұрышты үшбұрыштың екі сүйір бұрышының қосындысы 90°-қа тең: 90° − 34° = 56°.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_geo_03',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Тор көзді қағазға сызылған векторлар мен кесінділер берілген. Бір тор көздің ұзындығы 1 см болса, катеттері 6 см және 8 см болатын тік бұрышты үшбұрыштың гипотенузасы неше см болады?',
    options: [
      { id: 'A', text: '9 см' },
      { id: 'B', text: '10 см' },
      { id: 'C', text: '12 см' },
      { id: 'D', text: '14 см' }
    ],
    correctAnswer: 'B',
    explanation: 'Пифагор теоремасы бойынша: c = √(6² + 8²) = √(36 + 64) = √100 = 10 см.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_geo_04',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Дұрыс алтыбұрыштың барлық ішкі бұрыштарының қосындысы қанша градусқа тең?',
    options: [
      { id: 'A', text: '540°' },
      { id: 'B', text: '600°' },
      { id: 'C', text: '720°' },
      { id: 'D', text: '900°' }
    ],
    correctAnswer: 'C',
    explanation: 'n-бұрыштың ішкі бұрыштарының қосындысы: 180° × (n − 2). Мұнда n = 6: 180° × (6 − 2) = 180° × 4 = 720°.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_geo_05',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Дұрыс сегізбұрыштың бір ішкі бұрышы неше градусқа тең?',
    options: [
      { id: 'A', text: '120°' },
      { id: 'B', text: '135°' },
      { id: 'C', text: '140°' },
      { id: 'D', text: '144°' }
    ],
    correctAnswer: 'B',
    explanation: 'Дұрыс n-бұрыштың бір сыртқы бұрышы: 360° / 8 = 45°. Онда бір ішкі бұрышы: 180° − 45° = 135°.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_geo_06',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Шеңбердің ұзындығы 24π см болса, оның радиусы нешеге тең?',
    options: [
      { id: 'A', text: '6 см' },
      { id: 'B', text: '8 см' },
      { id: 'C', text: '12 см' },
      { id: 'D', text: '24 см' }
    ],
    correctAnswer: 'C',
    explanation: 'Шеңбер ұзындығының формуласы C = 2πR. 2πR = 24π => 2R = 24 => R = 12 см.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_geo_07',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Екі параллель түзуді қиюшы қиғанда пайда болатын тұстас бұрыштардың бірі екіншісінен 40°-қа артық. Кіші бұрыштың шамасын табыңыз:',
    options: [
      { id: 'A', text: '50°' },
      { id: 'B', text: '60°' },
      { id: 'C', text: '70°' },
      { id: 'D', text: '80°' }
    ],
    correctAnswer: 'C',
    explanation: 'Ішкі тұстас бұрыштардың қосындысы 180°: x + (x + 40°) = 180° => 2x = 140° => x = 70°.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_geo_08',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Тік бұрышты үшбұрыштың гипотенузасы 16 см. Осы үшбұрыштың тік бұрышынан гипотенузаға жүргізілген медиананың ұзындығы неше см?',
    options: [
      { id: 'A', text: '4 см' },
      { id: 'B', text: '6 см' },
      { id: 'C', text: '8 см' },
      { id: 'D', text: '10 см' }
    ],
    correctAnswer: 'C',
    explanation: 'Тік бұрышты үшбұрыштың тік бұрышынан гипотенузаға түсірілген медиана гипотенузаның жартысына тең: m = 16 / 2 = 8 см.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_geo_09',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Теңбүйірлі үшбұрыштың төбесіндегі бұрышы 50°. Табанындағы бір бұрыштың шамасын табыңыз:',
    options: [
      { id: 'A', text: '50°' },
      { id: 'B', text: '60°' },
      { id: 'C', text: '65°' },
      { id: 'D', text: '70°' }
    ],
    correctAnswer: 'C',
    explanation: 'Теңбүйірлі үшбұрыштың табанындағы бұрыштары өзара тең: (180° − 50°) / 2 = 130° / 2 = 65°.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_geo_10',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Сағат тілі 15:00-ден 15:20-ға дейін жылжығанда минуттық тіл қанша градусқа бұрылады?',
    options: [
      { id: 'A', text: '90°' },
      { id: 'B', text: '100°' },
      { id: 'C', text: '120°' },
      { id: 'D', text: '140°' }
    ],
    correctAnswer: 'C',
    explanation: 'Минуттық тіл 1 минутта 360° / 60 = 6° бұрылады. 20 минутта: 20 × 6° = 120°.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 7
  },
  {
    id: 'qb_math_geo_11',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Сағат 04:00 болғанда сағаттық және минуттық тілдердің арасындағы бұрыш қанша градус?',
    options: [
      { id: 'A', text: '90°' },
      { id: 'B', text: '105°' },
      { id: 'C', text: '120°' },
      { id: 'D', text: '135°' }
    ],
    correctAnswer: 'C',
    explanation: 'Сағат циферблатында әр 1 сағаттық бөлік 360° / 12 = 30°-қа тең. 4-те тұрғанда арақашықтық 4 бөлік: 4 × 30° = 120°.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_geo_12',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Үшбұрыштың қабырғалары 5 см және 9 см. Үшінші қабырғасының ұзындығы бүтін сан болса, оның ең үлкен мүмкін мәні қандай?',
    options: [
      { id: 'A', text: '12 см' },
      { id: 'B', text: '13 см' },
      { id: 'C', text: '14 см' },
      { id: 'D', text: '15 см' }
    ],
    correctAnswer: 'B',
    explanation: 'Үшбұрыш теңсіздігі бойынша үшінші қабырға қалған екеуінің қосындысынан кіші болуы керек: c < 5 + 9 => c < 14. Ең үлкен бүтін мәні: 13 см.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_geo_13',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Ромбтың диагональдары 12 см және 16 см. Ромбтың қабырғасын табыңыз:',
    options: [
      { id: 'A', text: '8 см' },
      { id: 'B', text: '10 см' },
      { id: 'C', text: '12 см' },
      { id: 'D', text: '14 см' }
    ],
    correctAnswer: 'B',
    explanation: 'Ромбтың диагональдары тік бұрышпен қиылысады және қақ бөлінеді. Катеттері: 12/2 = 6 см және 16/2 = 8 см. Пифагор теоремасы: a = √(6² + 8²) = 10 см.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_geo_14',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Дұрыс бесбұрыштың барлық диагональдарының жалпы саны нешеу?',
    options: [
      { id: 'A', text: '4' },
      { id: 'B', text: '5' },
      { id: 'C', text: '8' },
      { id: 'D', text: '10' }
    ],
    correctAnswer: 'B',
    explanation: 'n-бұрыштың диагональдар саны формуласы: N = n(n − 3) / 2. Мұнда n = 5: 5 × (5 − 3) / 2 = 5 × 2 / 2 = 5.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_geo_15',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Екі ұқсас үшбұрыштың ұқсастық коэффициенті k = 3. Егер кіші үшбұрыштың ауданы 14 см² болса, үлкен үшбұрыштың ауданы неше см²?',
    options: [
      { id: 'A', text: '42 см²' },
      { id: 'B', text: '84 см²' },
      { id: 'C', text: '126 см²' },
      { id: 'D', text: '144 см²' }
    ],
    correctAnswer: 'C',
    explanation: 'Ұқсас үшбұрыштар аудандарының қатынасы ұқсастық коэффициентінің квадратына тең (k² = 3² = 9). S₂ = 14 × 9 = 126 см².',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_geo_16',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Шеңберге іштей сызылған бұрыш 40°-қа тең. Осы бұрыш тірелетін доғаға сәйкес келетін центрлік бұрыштың шамасы қандай?',
    options: [
      { id: 'A', text: '20°' },
      { id: 'B', text: '40°' },
      { id: 'C', text: '80°' },
      { id: 'D', text: '120°' }
    ],
    correctAnswer: 'C',
    explanation: 'Центрлік бұрыш өзімен бірдей доғаға тірелетін іштей сызылған бұрыштан 2 есе үлкен: 40° × 2 = 80°.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_geo_17',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Тіктөртбұрыштың ұзындығы 20%-ға арттырылып, ені 20%-ға кемітілді. Оның ауданы қалай өзгерді?',
    options: [
      { id: 'A', text: 'Өзгерген жоқ' },
      { id: 'B', text: '4%-ға азайды' },
      { id: 'C', text: '4%-ға көбейді' },
      { id: 'D', text: '2%-ға азайды' }
    ],
    correctAnswer: 'B',
    explanation: 'Жаңа аудан: (1 + 0.20) × (1 − 0.20) = 1.2 × 0.8 = 0.96. Демек, 1 − 0.96 = 0.04 немесе 4%-ға азайды.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_geo_18',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Қабырғасы 10 см болатын шаршының ішіне сызылған дөңгелектің радиусы неше см болады?',
    options: [
      { id: 'A', text: '2.5 см' },
      { id: 'B', text: '5 см' },
      { id: 'C', text: '5√2 см' },
      { id: 'D', text: '10 см' }
    ],
    correctAnswer: 'B',
    explanation: 'Шаршыға іштей сызылған дөңгелектің диаметрі шаршының қабырғасына тең (2R = 10 см). Радиусы: R = 10 / 2 = 5 см.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_geo_19',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Теңқабырғалы үшбұрыштың бір сыртқы бұрышы неше градусқа тең?',
    options: [
      { id: 'A', text: '60°' },
      { id: 'B', text: '90°' },
      { id: 'C', text: '120°' },
      { id: 'D', text: '150°' }
    ],
    correctAnswer: 'C',
    explanation: 'Теңқабырғалы үшбұрыштың әрбір ішкі бұрышы 60°. Оның сыртқы бұрышы: 180° − 60° = 120°.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_geo_20',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'geometry_logic',
    topicName: 'Геометриялық логикалық есептер',
    questionText: 'Шеңбердің центрі арқылы өтпейтін хорда ұзындығы 16 см. Шеңбер радиусы 10 см болса, шеңбер центрінен осы хордаға дейінгі қашықтық неше см?',
    options: [
      { id: 'A', text: '5 см' },
      { id: 'B', text: '6 см' },
      { id: 'C', text: '7 см' },
      { id: 'D', text: '8 см' }
    ],
    correctAnswer: 'B',
    explanation: 'Центрден түсірілген перпендикуляр хорданы қақ бөледі: 16 / 2 = 8 см. Тік бұрышты үшбұрыштан (Пифагор): d = √(10² − 8²) = √(100 − 64) = √36 = 6 см.',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },

  // =========================================================================
  // TOPIC 9: perimeter_area (20 Verified Questions)
  // =========================================================================
  {
    id: 'qb_math_pa_01',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Тіктөртбұрыштың ұзындығы 14 см, ал периметрі 44 см. Осы тіктөртбұрыштың ауданын табыңыз:',
    options: [
      { id: 'A', text: '96 см²' },
      { id: 'B', text: '112 см²' },
      { id: 'C', text: '124 см²' },
      { id: 'D', text: '140 см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Жарты периметр: 44 / 2 = 22 см. Ені: 22 − 14 = 8 см. Ауданы: S = 14 × 8 = 112 см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pa_02',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Ауданы 64 см² болатын шаршының периметрін табыңыз:',
    options: [
      { id: 'A', text: '16 см' },
      { id: 'B', text: '24 см' },
      { id: 'C', text: '32 см' },
      { id: 'D', text: '40 см' }
    ],
    correctAnswer: 'C',
    explanation: 'Шаршы қабырғасы: a = √64 = 8 см. Периметрі: P = 4 × 8 = 32 см.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_pa_03',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Тік бұрышты үшбұрыштың катеттері 9 см және 12 см. Осы үшбұрыштың ауданын табыңыз:',
    options: [
      { id: 'A', text: '48 см²' },
      { id: 'B', text: '54 см²' },
      { id: 'C', text: '108 см²' },
      { id: 'D', text: '60 см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Тік бұрышты үшбұрыштың ауданы: S = (a × b) / 2 = (9 × 12) / 2 = 108 / 2 = 54 см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pa_04',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Трапецияның табандары 8 см және 14 см, ал биіктігі 6 см. Трапецияның ауданын табыңыз:',
    options: [
      { id: 'A', text: '54 см²' },
      { id: 'B', text: '66 см²' },
      { id: 'C', text: '72 см²' },
      { id: 'D', text: '132 см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Трапецияның ауданы: S = ((a + b) / 2) × h = ((8 + 14) / 2) × 6 = 11 × 6 = 66 см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pa_05',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Шеңбердің радиусы 7 см болса, оның дөңгелегінің ауданын табыңыз (π ≈ 22/7 деп алыңыз):',
    options: [
      { id: 'A', text: '44 см²' },
      { id: 'B', text: '132 см²' },
      { id: 'C', text: '154 см²' },
      { id: 'D', text: '176 см²' }
    ],
    correctAnswer: 'C',
    explanation: 'Дөңгелек ауданы: S = πR² = (22/7) × 7² = (22/7) × 49 = 22 × 7 = 154 см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_pa_06',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Параллелограммның қабырғасы 15 см, осы қабырғаға түсірілген биіктігі 8 см. Параллелограммның ауданын табыңыз:',
    options: [
      { id: 'A', text: '60 см²' },
      { id: 'B', text: '90 см²' },
      { id: 'C', text: '120 см²' },
      { id: 'D', text: '150 см²' }
    ],
    correctAnswer: 'C',
    explanation: 'Параллелограммның ауданы: S = a × h = 15 × 8 = 120 см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pa_07',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Шаршының периметрі 36 см. Оның диагоналінің ұзындығы неше см?',
    options: [
      { id: 'A', text: '6 см' },
      { id: 'B', text: '9 см' },
      { id: 'C', text: '9√2 см' },
      { id: 'D', text: '18 см' }
    ],
    correctAnswer: 'C',
    explanation: 'Шаршының қабырғасы: a = 36 / 4 = 9 см. Диагоналі d = a√2 = 9√2 см.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pa_08',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Тіктөртбұрыш тәрізді жер телімінің ауданы 600 м², ені 20 м. Осы телімді қоршау үшін неше метр шарбақ қажет?',
    options: [
      { id: 'A', text: '80 м' },
      { id: 'B', text: '100 м' },
      { id: 'C', text: '120 м' },
      { id: 'D', text: '150 м' }
    ],
    correctAnswer: 'B',
    explanation: 'Ұзындығы: 600 / 20 = 30 м. Қоршаудың ұзындығы оның периметріне тең: P = 2 × (30 + 20) = 2 × 50 = 100 м.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pa_09',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Бөлменің едені өлшемдері 4 м және 6 м болатын тіктөртбұрыш. Осы еденге қабырғасы 40 см болатын шаршы пішінді кафель плиткасынан неше дана қажет?',
    options: [
      { id: 'A', text: '120 дана' },
      { id: 'B', text: '150 дана' },
      { id: 'C', text: '180 дана' },
      { id: 'D', text: '200 дана' }
    ],
    correctAnswer: 'B',
    explanation: 'Еденнің ауданы: 400 см × 600 см = 240 000 см². 1 плитка ауданы: 40 × 40 = 1 600 см². Қажетті плитка саны: 240 000 / 1 600 = 150 дана.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_pa_10',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Қабырғасы 12 см болатын шаршының ауданы қабырғалары 8 см және 18 см болатын тіктөртбұрыштың ауданынан нешеге артық не кем?',
    options: [
      { id: 'A', text: 'Шаршынікі 10 см²-ге артық' },
      { id: 'B', text: 'Шаршынікі 10 см²-ге кем' },
      { id: 'C', text: 'Аудандары тең' },
      { id: 'D', text: 'Тіктөртбұрыштікі 12 см²-ге артық' }
    ],
    correctAnswer: 'C',
    explanation: 'Шаршының ауданы: S₁ = 12 × 12 = 144 см². Тіктөртбұрыштың ауданы: S₂ = 8 × 18 = 144 см². Олардың аудандары тең.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pa_11',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Үшбұрыштың қабырғалары 3 : 4 : 5 қатынасындай, ал периметрі 48 см. Осы үшбұрыштың ауданын табыңыз:',
    options: [
      { id: 'A', text: '72 см²' },
      { id: 'B', text: '96 см²' },
      { id: 'C', text: '120 см²' },
      { id: 'D', text: '144 см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Бөліктер қосындысы: 3x + 4x + 5x = 48 => 12x = 48 => x = 4. Қабырғалары: 12 см, 16 см, 20 см. Бұл тік бұрышты үшбұрыш (Пифагор үштігі): S = (12 × 16) / 2 = 96 см².',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pa_12',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Ромбтың диагональдары 10 см және 24 см. Ромбтың ауданын табыңыз:',
    options: [
      { id: 'A', text: '60 см²' },
      { id: 'B', text: '120 см²' },
      { id: 'C', text: '140 см²' },
      { id: 'D', text: '240 см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Ромбтың ауданы диагональдарының көбейтіндісінің жартысына тең: S = (d₁ × d₂) / 2 = (10 × 24) / 2 = 120 см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pa_13',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Шеңбердің радиусы 3 есе арттырылса, дөңгелектің ауданы неше есе артады?',
    options: [
      { id: 'A', text: '3 есе' },
      { id: 'B', text: '6 есе' },
      { id: 'C', text: '9 есе' },
      { id: 'D', text: '27 есе' }
    ],
    correctAnswer: 'C',
    explanation: 'Аудан радиустың квадратына пропорционал: S = πR². Жаңа аудан: S₂ = π(3R)² = 9πR² = 9S. Демек, 9 есе артады.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_pa_14',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Тіктөртбұрыштың периметрі 30 см, ал ауданы 54 см². Осы тіктөртбұрыштың ұзындығы мен енінің айырмасын табыңыз:',
    options: [
      { id: 'A', text: '2 см' },
      { id: 'B', text: '3 см' },
      { id: 'C', text: '4 см' },
      { id: 'D', text: '5 см' }
    ],
    correctAnswer: 'B',
    explanation: 'a + b = 15, a × b = 54. Бұл сандар: 9 және 6 (себебі 9 + 6 = 15, 9 × 6 = 54). Олардың айырмасы: 9 − 6 = 3 см.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pa_15',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Үшбұрыштың табаны 16 см, ал ауданы 48 см². Үшбұрыштың табанына түсірілген биіктігін табыңыз:',
    options: [
      { id: 'A', text: '3 см' },
      { id: 'B', text: '6 см' },
      { id: 'C', text: '8 см' },
      { id: 'D', text: '12 см' }
    ],
    correctAnswer: 'B',
    explanation: 'S = (a × h) / 2 => 48 = (16 × h) / 2 => 48 = 8h => h = 6 см.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pa_16',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Теңқабырғалы үшбұрыштың қабырғасы 6 см. Осы үшбұрыштың ауданын табыңыз:',
    options: [
      { id: 'A', text: '9 см²' },
      { id: 'B', text: '9√3 см²' },
      { id: 'C', text: '18√3 см²' },
      { id: 'D', text: '36 см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Теңқабырғалы үшбұрыш ауданының формуласы: S = (a²√3) / 4 = (6²√3) / 4 = (36√3) / 4 = 9√3 см².',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pa_17',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Ұзындығы 20 см сымды иіп қабырғалары бүтін сандар болатын тіктөртбұрыш жасады. Осы тіктөртбұрыштың ауданы ең көп дегенде қанша бола алады?',
    options: [
      { id: 'A', text: '21 см²' },
      { id: 'B', text: '24 см²' },
      { id: 'C', text: '25 см²' },
      { id: 'D', text: '28 см²' }
    ],
    correctAnswer: 'C',
    explanation: 'Периметрі 20 см болса, жарты периметрі a + b = 10 см. Қосындысы тұрақты сандардың көбейтіндісі олар өзара тең (немесе жақын) болғанда ең үлкен болады: a = 5, b = 5 (шаршы). S = 5 × 5 = 25 см².',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_pa_18',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Екі шеңбердің радиустары 8 см және 6 см. Осы екі дөңгелектің аудандарының айырмасын табыңыз:',
    options: [
      { id: 'A', text: '14π см²' },
      { id: 'B', text: '24π см²' },
      { id: 'C', text: '28π см²' },
      { id: 'D', text: '32π см²' }
    ],
    correctAnswer: 'C',
    explanation: 'S₁ = π × 8² = 64π; S₂ = π × 6² = 36π. Айырмасы: 64π − 36π = 28π см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pa_19',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Тіктөртбұрыштың ұзындығы енінен 3 есе ұзын, ал периметрі 64 см. Осы тіктөртбұрыштың ауданын табыңыз:',
    options: [
      { id: 'A', text: '144 см²' },
      { id: 'B', text: '192 см²' },
      { id: 'C', text: '216 см²' },
      { id: 'D', text: '256 см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Жарты периметр: a + b = 32 см. a = 3b болғандықтан: 3b + b = 32 => 4b = 32 => b = 8 см. Ұзындығы: a = 24 см. Ауданы: S = 24 × 8 = 192 см².',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pa_20',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'perimeter_area',
    topicName: 'Периметр және аудан',
    questionText: 'Үстелдің бетіне радиусы 30 см болатын дөңгелек майлық қойылды. Осы майлықтың жиегін көмкеру үшін неше см өрнекті жіп қажет (π ≈ 3,14)?',
    options: [
      { id: 'A', text: '94,2 см' },
      { id: 'B', text: '188,4 см' },
      { id: 'C', text: '282,6 см' },
      { id: 'D', text: '376,8 см' }
    ],
    correctAnswer: 'B',
    explanation: 'Шеңбердің ұзындығы: C = 2πR = 2 × 3,14 × 30 = 60 × 3,14 = 188,4 см.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },

  // =========================================================================
  // TOPIC 10: surface_area (20 Verified Questions)
  // =========================================================================
  {
    id: 'qb_math_sa_01',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Қыры 5 см болатын кубтың толық бетінің ауданын табыңыз:',
    options: [
      { id: 'A', text: '100 см²' },
      { id: 'B', text: '125 см²' },
      { id: 'C', text: '150 см²' },
      { id: 'D', text: '175 см²' }
    ],
    correctAnswer: 'C',
    explanation: 'Кубтың 6 бірдей жағы бар: S = 6 × a² = 6 × 5² = 6 × 25 = 150 см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sa_02',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Тікбұрышты параллелепипедтің өлшемдері 4 см, 6 см және 8 см. Оның толық бетінің ауданын табыңыз:',
    options: [
      { id: 'A', text: '192 см²' },
      { id: 'B', text: '208 см²' },
      { id: 'C', text: '216 см²' },
      { id: 'D', text: '240 см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Толық бетінің ауданы: S = 2 × (ab + bc + ac) = 2 × (4×6 + 6×8 + 4×8) = 2 × (24 + 48 + 32) = 2 × 104 = 208 см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sa_03',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Толық бетінің ауданы 96 см² болатын кубтың көлемін табыңыз:',
    options: [
      { id: 'A', text: '36 см³' },
      { id: 'B', text: '48 см³' },
      { id: 'C', text: '64 см³' },
      { id: 'D', text: '81 см³' }
    ],
    correctAnswer: 'C',
    explanation: '6a² = 96 => a² = 16 => a = 4 см. Кубтың көлемі: V = a³ = 4³ = 64 см³.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_sa_04',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Цилиндр табанының радиусы 3 см, ал биіктігі 7 см. Осы цилиндрдің бүйір бетінің ауданын табыңыз:',
    options: [
      { id: 'A', text: '21π см²' },
      { id: 'B', text: '42π см²' },
      { id: 'C', text: '60π см²' },
      { id: 'D', text: '84π см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Цилиндрдің бүйір бетінің ауданы: S_бүйір = 2πRh = 2π × 3 × 7 = 42π см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sa_05',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Цилиндрдің радиусы 4 см, биіктігі 6 см болса, оның толық бетінің ауданы нешеге тең?',
    options: [
      { id: 'A', text: '48π см²' },
      { id: 'B', text: '64π см²' },
      { id: 'C', text: '80π см²' },
      { id: 'D', text: '96π см²' }
    ],
    correctAnswer: 'C',
    explanation: 'S_толық = 2πR(R + h) = 2π × 4 × (4 + 6) = 8π × 10 = 80π см².',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sa_06',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Кубтың қырын 2 есе арттырса, оның толық бетінің ауданы неше есе артады?',
    options: [
      { id: 'A', text: '2 есе' },
      { id: 'B', text: '4 есе' },
      { id: 'C', text: '6 есе' },
      { id: 'D', text: '8 есе' }
    ],
    correctAnswer: 'B',
    explanation: 'Бет ауданы қырдың квадратына тәуелді: S = 6a². Жаңа бет ауданы: 6 × (2a)² = 6 × 4a² = 4S (4 есе артады).',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sa_07',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Конустың табан радиусы 5 см, ал жасаушысы (l) 13 см. Конустың бүйір бетінің ауданын табыңыз:',
    options: [
      { id: 'A', text: '60π см²' },
      { id: 'B', text: '65π см²' },
      { id: 'C', text: '75π см²' },
      { id: 'D', text: '90π см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Конустың бүйір бетінің формуласы: S = πRl = π × 5 × 13 = 65π см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sa_08',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Сфераның радиусы 6 см болса, оның бетінің ауданы нешеге тең?',
    options: [
      { id: 'A', text: '72π см²' },
      { id: 'B', text: '108π см²' },
      { id: 'C', text: '144π см²' },
      { id: 'D', text: '288π см²' }
    ],
    correctAnswer: 'C',
    explanation: 'Сфераның бет ауданының формуласы: S = 4πR² = 4π × 6² = 4π × 36 = 144π см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sa_09',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Өлшемдері 5 м × 4 м × 3 м болатын бөлменің қабырғаларын бояу керек. Есік пен терезелердің жалпы ауданы 6 м² болса, боялатын қабырғалардың ауданы қанша?',
    options: [
      { id: 'A', text: '48 м²' },
      { id: 'B', text: '54 м²' },
      { id: 'C', text: '60 м²' },
      { id: 'D', text: '66 м²' }
    ],
    correctAnswer: 'A',
    explanation: 'Бөлме қабырғаларының (бүйір беті) ауданы: P_еден × h = 2 × (5 + 4) × 3 = 18 × 3 = 54 м². Есік-терезелерді алып тастағанда: 54 − 6 = 48 м².',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_sa_10',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Қыры 1 см болатын 8 бірдей кішкене кубтан бір үлкен куб құрастырылды. Үлкен кубтың толық бетінің ауданын табыңыз:',
    options: [
      { id: 'A', text: '16 см²' },
      { id: 'B', text: '24 см²' },
      { id: 'C', text: '32 см²' },
      { id: 'D', text: '48 см²' }
    ],
    correctAnswer: 'B',
    explanation: '8 кубтан құралған үлкен кубтың қыры 2 см болады (себебі 2³ = 8). Оның толық бетінің ауданы: S = 6 × a² = 6 × 2² = 6 × 4 = 24 см².',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sa_11',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Көлемі 125 см³ болатын кубтың бір жағының ауданы неше см²?',
    options: [
      { id: 'A', text: '15 см²' },
      { id: 'B', text: '20 см²' },
      { id: 'C', text: '25 см²' },
      { id: 'D', text: '30 см²' }
    ],
    correctAnswer: 'C',
    explanation: 'V = a³ = 125 => a = 5 см. Бір жағының ауданы: S = a² = 5² = 25 см².',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sa_12',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Тікбұрышты параллелепипедтің табанының ауданы 30 см², ал көлемі 150 см³. Оның биіктігі неше см?',
    options: [
      { id: 'A', text: '4 см' },
      { id: 'B', text: '5 см' },
      { id: 'C', text: '6 см' },
      { id: 'D', text: '8 см' }
    ],
    correctAnswer: 'B',
    explanation: 'V = S_табан × h => 150 = 30 × h => h = 150 / 30 = 5 см.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sa_13',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Цилиндр пішінді су құбырының диаметрі 20 см, ал ұзындығы 10 м. Құбырдың сыртқы бүйір бетінің ауданын табыңыз (π ≈ 3,14):',
    options: [
      { id: 'A', text: '3,14 м²' },
      { id: 'B', text: '6,28 м²' },
      { id: 'C', text: '9,42 м²' },
      { id: 'D', text: '12,56 м²' }
    ],
    correctAnswer: 'B',
    explanation: 'Диаметр d = 20 см = 0,2 м. Бүйір беті S = πdh = 3,14 × 0,2 × 10 = 6,28 м².',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sa_14',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Дұрыс төртбұрышты пирамиданың табаны қабырғасы 6 см болатын шаршы, ал бүйір жағының апофемасы 5 см. Пирамиданың толық бетінің ауданын табыңыз:',
    options: [
      { id: 'A', text: '60 см²' },
      { id: 'B', text: '72 см²' },
      { id: 'C', text: '96 см²' },
      { id: 'D', text: '120 см²' }
    ],
    correctAnswer: 'C',
    explanation: 'Табан ауданы: S_табан = 6² = 36 см². Бүйір беті: 4 × ((6 × 5) / 2) = 4 × 15 = 60 см². Толық беті: 36 + 60 = 96 см².',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sa_15',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Үсті ашық тікбұрышты аквариумның өлшемдері: ұзындығы 50 см, ені 30 см, биіктігі 40 см. Аквариумды жасау үшін неше см² шыны пайдаланылды?',
    options: [
      { id: 'A', text: '6 400 см²' },
      { id: 'B', text: '7 900 см²' },
      { id: 'C', text: '8 400 см²' },
      { id: 'D', text: '9 400 см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Үсті ашық болғандықтан 1 табан және 4 қабырға: S = (50 × 30) + 2 × (50 × 40 + 30 × 40) = 1 500 + 2 × (2 000 + 1 200) = 1 500 + 6 400 = 7 900 см².',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sa_16',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Шардың бет ауданы 36π см². Осы шардың радиусын табыңыз:',
    options: [
      { id: 'A', text: '2 см' },
      { id: 'B', text: '3 см' },
      { id: 'C', text: '4 см' },
      { id: 'D', text: '6 см' }
    ],
    correctAnswer: 'B',
    explanation: 'S = 4πR² => 36π = 4πR² => R² = 9 => R = 3 см.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sa_17',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Қыры 4 см болатын ағаш кубты барлық жағынан бояп, содан соң қыры 1 см болатын кішкентай кубиктерге кесті. Барлығы неше жағы боялмаған кішкентай кубик болады?',
    options: [
      { id: 'A', text: '4' },
      { id: 'B', text: '8' },
      { id: 'C', text: '12' },
      { id: 'D', text: '16' }
    ],
    correctAnswer: 'B',
    explanation: 'Жалпы кубик саны: 4³ = 64. Бірде-бір жағы боялмаған ішкі кубиктер саны: (n − 2)³ = (4 − 2)³ = 2³ = 8 кубик.',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_sa_18',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Қыры 3 см болатын ағаш кубты толық бояп, қыры 1 см болатын 27 кубикке бөлді. Олардың ішінен дәл 3 жағы боялған неше кубик бар?',
    options: [
      { id: 'A', text: '4' },
      { id: 'B', text: '6' },
      { id: 'C', text: '8' },
      { id: 'D', text: '12' }
    ],
    correctAnswer: 'C',
    explanation: 'Дәл 3 жағы боялған кубиктер тек үлкен кубтың төбелерінде орналасады. Кез келген кубта дәл 8 төбе бар, демек 8 кубик.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_sa_19',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Тік призманың табаны — қабырғалары 3 см және 4 см болатын тік бұрышты үшбұрыш. Призманың бүйір қыры (биіктігі) 10 см. Осы призманың бүйір бетінің ауданын табыңыз:',
    options: [
      { id: 'A', text: '70 см²' },
      { id: 'B', text: '120 см²' },
      { id: 'C', text: '132 см²' },
      { id: 'D', text: '144 см²' }
    ],
    correctAnswer: 'B',
    explanation: 'Табан үшбұрышының гипотенузасы c = √(3² + 4²) = 5 см. Табанның периметрі: P = 3 + 4 + 5 = 12 см. Бүйір бетінің ауданы: S = P × h = 12 × 10 = 120 см².',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sa_20',
    subjectId: 'math_literacy',
    sectionId: 'space_and_shape',
    topicId: 'surface_area',
    topicName: 'Геометриялық денелердің бет ауданы',
    questionText: 'Цилиндр мен конустың табан радиустары мен биіктіктері бірдей. Цилиндрдің көлемі 72 см³ болса, конустың көлемі неше см³?',
    options: [
      { id: 'A', text: '18 см³' },
      { id: 'B', text: '24 см³' },
      { id: 'C', text: '36 см³' },
      { id: 'D', text: '48 см³' }
    ],
    correctAnswer: 'B',
    explanation: 'Конустың көлемі дәл сондай цилиндр көлемінің үштен біріне тең: V = 72 / 3 = 24 см³.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  }
];
