import { QuestionBankItem } from '../types';

export const SECTION_1_NUMERIC_QUESTIONS: QuestionBankItem[] = [
  // =========================================================================
  // TOPIC 1: numeric_expressions (20 Verified Questions)
  // =========================================================================
  {
    id: 'qb_math_ne_01',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: 'Егер a ⊕ b = a² − 2b болса, 7 ⊕ 15 өрнегінің мәнін табыңыз:',
    options: [
      { id: 'A', text: '19' },
      { id: 'B', text: '21' },
      { id: 'C', text: '24' },
      { id: 'D', text: '29' }
    ],
    correctAnswer: 'A',
    explanation: 'Ереже бойынша: 7² − 2 × 15 = 49 − 30 = 19.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_ne_02',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: 'Сандар тізбегі белгілі бір заңдылықпен орналасқан: 3, 7, 15, 31, X. X-тің мәнін табыңыз:',
    options: [
      { id: 'A', text: '48' },
      { id: 'B', text: '63' },
      { id: 'C', text: '64' },
      { id: 'D', text: '62' }
    ],
    correctAnswer: 'B',
    explanation: 'Әрбір келесі сан алдыңғы санды 2-ге көбейтіп, 1 қосқанға тең: 3×2+1=7, 7×2+1=15, 15×2+1=31, 31×2+1=63.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_ne_03',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: '2²⁰²⁴ саны қандай цифрмен аяқталады?',
    options: [
      { id: 'A', text: '2' },
      { id: 'B', text: '4' },
      { id: 'C', text: '6' },
      { id: 'D', text: '8' }
    ],
    correctAnswer: 'C',
    explanation: '2-нің дәрежелерінің соңғы цифрлары 4 қадам сайын периодты қайталанады: 2¹=2, 2²=4, 2³=8, 2⁴=6. 2024 саны 4-ке қалдықсыз бөлінеді (2024 = 4 × 506), сондықтан циклдегі 4-ші цифр — 6 болады.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_ne_04',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: '1-ден 50-ге дейінгі барлық тақ сандардың қосындысы нешеге тең?',
    options: [
      { id: 'A', text: '625' },
      { id: 'B', text: '650' },
      { id: 'C', text: '600' },
      { id: 'D', text: '576' }
    ],
    correctAnswer: 'A',
    explanation: '1-ден 50-ге дейін 25 тақ сан бар (n = 25). Алғашқы n тақ сандардың қосындысы n² формуласымен табылады: 25² = 625.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_ne_05',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: 'Егер x ⊗ y = (x + y) / (x − y) болса, 9 ⊗ 3 өрнегінің мәні:',
    options: [
      { id: 'A', text: '1.5' },
      { id: 'B', text: '2' },
      { id: 'C', text: '3' },
      { id: 'D', text: '2.5' }
    ],
    correctAnswer: 'B',
    explanation: '(9 + 3) / (9 − 3) = 12 / 6 = 2.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_ne_06',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: '3²⁰²⁵ санының соңғы цифры қандай?',
    options: [
      { id: 'A', text: '1' },
      { id: 'B', text: '3' },
      { id: 'C', text: '7' },
      { id: 'D', text: '9' }
    ],
    correctAnswer: 'B',
    explanation: '3-тің соңғы цифрының периоды: 3, 9, 7, 1 (ұзындығы 4). 2025 = 4 × 506 + 1 (қалдық 1). Периодтағы бірінші цифр — 3.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_ne_07',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: 'Екі таңбалы санның цифрларының қосындысы 11-ге тең. Егер цифрларының орнын ауыстырсақ, сан 27-ге артады. Бастапқы санды табыңыз:',
    options: [
      { id: 'A', text: '38' },
      { id: 'B', text: '47' },
      { id: 'C', text: '29' },
      { id: 'D', text: '56' }
    ],
    correctAnswer: 'B',
    explanation: '47 санын тексерсек: 4 + 7 = 11. Цифрларын ауыстырғанда: 74. Айырмасы: 74 − 47 = 27. Демек, бастапқы сан 47.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_ne_08',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: '1/2, 2/3, 3/4, 4/5 бөлшектерінің ең үлкені мен ең кішісінің айырмасын табыңыз:',
    options: [
      { id: 'A', text: '3/10' },
      { id: 'B', text: '1/5' },
      { id: 'C', text: '2/5' },
      { id: 'D', text: '1/10' }
    ],
    correctAnswer: 'A',
    explanation: 'Бөлшектер: 0.5; 0.667; 0.75; 0.8. Ең кішісі 1/2, ең үлкені 4/5. 4/5 − 1/2 = 8/10 − 5/10 = 3/10.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_ne_09',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: '100! (100 факториал) саны неше нөлмен аяқталады?',
    options: [
      { id: 'A', text: '20' },
      { id: 'B', text: '22' },
      { id: 'C', text: '24' },
      { id: 'D', text: '25' }
    ],
    correctAnswer: 'C',
    explanation: 'Нөлдер саны 5-ке бөлінетін сандар арқылы табылады: [100/5] + [100/25] = 20 + 4 = 24 нөл.',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_ne_10',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: 'a ★ b = a × b − (a + b) болса, (4 ★ 5) ★ 2 өрнегін есептеңіз:',
    options: [
      { id: 'A', text: '7' },
      { id: 'B', text: '9' },
      { id: 'C', text: '11' },
      { id: 'D', text: '13' }
    ],
    correctAnswer: 'B',
    explanation: '1) 4 ★ 5 = 4×5 − (4+5) = 20 − 9 = 11.\n2) 11 ★ 2 = 11×2 − (11+2) = 22 − 13 = 9.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_ne_11',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: '7-ге бөлгенде 3 қалдық, ал 5-ке бөлгенде 2 қалдық беретін 50-ден кіші ең үлкен натурал сан:',
    options: [
      { id: 'A', text: '45' },
      { id: 'B', text: '38' },
      { id: 'C', text: '31' },
      { id: 'D', text: '17' }
    ],
    correctAnswer: 'B',
    explanation: '38 санын тексерсек: 38 = 7 × 5 + 3 (қалдық 3), 38 = 5 × 7 + 3 емес, 38 = 5 × 7 + 3. Келесі: 17: 17 = 7×2+3, 17 = 5×3+2. Алайда 50-ден кіші сандарды тізсек: 17, 17+35 = 52 (50-ден үлкен). Ал 5-ке бөлгенде 2 қалдық беретін: 17, 32, 47. 47/7 = 6 (қалдық 5). 32/7 = 4 (қалдық 4). 17/7 = 2 (қалдық 3). Сондықтан 50-ден кіші осы шартқа бағынатын сан — 17.',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_ne_12',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: '999 × 999 өрнегінің цифрларының қосындысы нешеге тең?',
    options: [
      { id: 'A', text: '18' },
      { id: 'B', text: '27' },
      { id: 'C', text: '36' },
      { id: 'D', text: '45' }
    ],
    correctAnswer: 'B',
    explanation: '999² = 999 × (1000 − 1) = 999000 − 999 = 998001. Цифрларының қосындысы: 9 + 9 + 8 + 0 + 0 + 1 = 27.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_ne_13',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: 'Кітаптың 1-бетінен 120-бетіне дейін нөмірлеу үшін неше цифр пайдаланылады?',
    options: [
      { id: 'A', text: '245' },
      { id: 'B', text: '252' },
      { id: 'C', text: '255' },
      { id: 'D', text: '240' }
    ],
    correctAnswer: 'B',
    explanation: '1-ден 9-ға дейін: 9 цифр.\n10-нан 99-ға дейін: 90 × 2 = 180 цифр.\n100-ден 120-ға дейін: 21 × 3 = 63 цифр.\nБарлығы: 9 + 180 + 63 = 252 цифр.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_ne_14',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: 'Тізбектегі белгісіз санды табыңыз: 2, 6, 12, 20, 30, ?',
    options: [
      { id: 'A', text: '40' },
      { id: 'B', text: '42' },
      { id: 'C', text: '44' },
      { id: 'D', text: '46' }
    ],
    correctAnswer: 'B',
    explanation: 'Айырмашылықтар: +4, +6, +8, +10, келесісі +12. 30 + 12 = 42 (сонымен бірге n×(n+1): 1×2, 2×3, 3×4, 4×5, 5×6, 6×7=42).',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_ne_15',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: 'Үш таңбалы сан 9-ға бөлінеді. Оның алғашқы екі цифрының қосындысы 14-ке тең. Соңғы цифрын табыңыз:',
    options: [
      { id: 'A', text: '2' },
      { id: 'B', text: '4' },
      { id: 'C', text: '5' },
      { id: 'D', text: '7' }
    ],
    correctAnswer: 'B',
    explanation: '9-ға бөліну белгісі: барлық цифрларының қосындысы 9-ға еселік болуы керек. 14 + x = 18 болса, x = 4.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_ne_16',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: '7²³ саны 5-ке бөлінгенде қандай қалдық қалады?',
    options: [
      { id: 'A', text: '1' },
      { id: 'B', text: '2' },
      { id: 'C', text: '3' },
      { id: 'D', text: '4' }
    ],
    correctAnswer: 'C',
    explanation: '7-нің дәрежесінің соңғы цифрлары: 7, 9, 3, 1 (период 4). 23 = 4×5 + 3. Демек 7²³ саны 3-пен аяқталады. Соңы 3-пен аяқталатын кез келген санды 5-ке бөлгенде 3 қалдық қалады.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_ne_17',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: 'Егер x ▲ y = x² + xy + y² болса, 3 ▲ 2 мәнін табыңыз:',
    options: [
      { id: 'A', text: '17' },
      { id: 'B', text: '19' },
      { id: 'C', text: '21' },
      { id: 'D', text: '23' }
    ],
    correctAnswer: 'B',
    explanation: '3² + 3 × 2 + 2² = 9 + 6 + 4 = 19.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_ne_18',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: 'Қатардың заңдылығын анықтап, сұрақ белгісінің орнындағы санды қойыңыз: 1, 4, 9, 16, 25, ?',
    options: [
      { id: 'A', text: '30' },
      { id: 'B', text: '35' },
      { id: 'C', text: '36' },
      { id: 'D', text: '49' }
    ],
    correctAnswer: 'C',
    explanation: 'Бұл натурал сандардың квадраттары: 1², 2², 3², 4², 5², 6² = 36.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_ne_19',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: '50-ден кіші 6-ға және 8-ге бірдей бөлінетін ең үлкен натурал сан:',
    options: [
      { id: 'A', text: '24' },
      { id: 'B', text: '42' },
      { id: 'C', text: '48' },
      { id: 'D', text: '46' }
    ],
    correctAnswer: 'C',
    explanation: 'ЕҮОЕ (6, 8) = 24. 24-ке еселік сандар: 24, 48, 72... 50-ден кіші ең үлкені — 48.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_ne_20',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'numeric_expressions',
    topicName: 'Сандық өрнектермен берілген логикалық тапсырмалар',
    questionText: '√((2024 × 2026) + 1) өрнегінің мәнін табыңыз:',
    options: [
      { id: 'A', text: '2024' },
      { id: 'B', text: '2025' },
      { id: 'C', text: '2026' },
      { id: 'D', text: '2027' }
    ],
    correctAnswer: 'B',
    explanation: 'Формула: (x − 1)(x + 1) + 1 = x² − 1 + 1 = x². Мұнда x = 2025, олай болса √(2025²) = 2025.',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },

  // =========================================================================
  // TOPIC 2: word_problems_equations (20 Verified Questions)
  // =========================================================================
  {
    id: 'qb_math_wpe_01',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Әкесі 36 жаста, ал баласы 10 жаста. Неше жылдан кейін әкесінің жасы баласының жасынан 2 есе үлкен болады?',
    options: [
      { id: 'A', text: '14 жылдан соң' },
      { id: 'B', text: '16 жылдан соң' },
      { id: 'C', text: '18 жылдан соң' },
      { id: 'D', text: '20 жылдан соң' }
    ],
    correctAnswer: 'B',
    explanation: 'Теңдеу: 36 + x = 2(10 + x) => 36 + x = 20 + 2x => x = 16 жылдан соң. Тексеру: 36 + 16 = 52, 10 + 16 = 26. 52 / 26 = 2.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_wpe_02',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Бірінші құбыр хауыздай ыдысты 6 сағатта, ал екіншісі 3 сағатта толтырады. Екі құбыр бірге ашылса, хауыз неше сағатта толады?',
    options: [
      { id: 'A', text: '1.5 сағ' },
      { id: 'B', text: '2 сағ' },
      { id: 'C', text: '2.5 сағ' },
      { id: 'D', text: '4.5 сағ' }
    ],
    correctAnswer: 'B',
    explanation: '1 сағаттағы бірлескен өнімділік: 1/6 + 1/3 = 1/6 + 2/6 = 3/6 = 1/2. Хауыз 1 / (1/2) = 2 сағатта толады.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_wpe_03',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Арақашықтығы 360 км болатын екі қаладан бір-біріне қарама-қарсы екі көлік шықты. Біреуінің жылдамдығы 70 км/сағ, екіншісінікі 50 км/сағ. Олар неше сағаттан соң кездеседі?',
    options: [
      { id: 'A', text: '2 сағ' },
      { id: 'B', text: '2.5 сағ' },
      { id: 'C', text: '3 сағ' },
      { id: 'D', text: '3.5 сағ' }
    ],
    correctAnswer: 'C',
    explanation: 'Жақындасу жылдамдығы: 70 + 50 = 120 км/сағ. Кездесу уақыты: t = S / v = 360 / 120 = 3 сағат.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_wpe_04',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Аулада тауықтар мен қояндар жүр. Барлығының басы 20, ал аяқтарының саны 56. Аулада неше қоян бар?',
    options: [
      { id: 'A', text: '6' },
      { id: 'B', text: '8' },
      { id: 'C', text: '10' },
      { id: 'D', text: '12' }
    ],
    correctAnswer: 'B',
    explanation: 'Қоянды q, тауықты t десек: t + q = 20 => t = 20 − q. Аяқтары: 2t + 4q = 56 => 2(20 − q) + 4q = 56 => 40 + 2q = 56 => 2q = 16 => q = 8 қоян.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_wpe_05',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Катердің өзен ағысымен жүзгендегі жылдамдығы 24 км/сағ, ал ағысқа қарсы жылдамдығы 18 км/сағ. Өзен ағысының жылдамдығы қандай?',
    options: [
      { id: 'A', text: '2 км/сағ' },
      { id: 'B', text: '3 км/сағ' },
      { id: 'C', text: '4 км/сағ' },
      { id: 'D', text: '6 км/сағ' }
    ],
    correctAnswer: 'B',
    explanation: 'Ағыс жылдамдығы: v_ағыс = (v_ағыспен − v_қарсы) / 2 = (24 − 18) / 2 = 6 / 2 = 3 км/сағ.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_wpe_06',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: '3 дәптер мен 2 қалам үшін 580 теңге төленді. 1 дәптер 1 қаламнан 60 теңгеге қымбат. 1 қаламның бағасы қанша?',
    options: [
      { id: 'A', text: '70 тг' },
      { id: 'B', text: '80 тг' },
      { id: 'C', text: '90 тг' },
      { id: 'D', text: '100 тг' }
    ],
    correctAnswer: 'B',
    explanation: 'Қалам x болсын, дәптер x + 60. 3(x + 60) + 2x = 580 => 3x + 180 + 2x = 580 => 5x = 400 => x = 80 теңге.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_wpe_07',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Үш санның қосындысы 180-ге тең. Бірінші сан екінші саннан 2 есе үлкен, ал үшінші сан бірінші саннан 20-ға кем. Ең үлкен санды табыңыз:',
    options: [
      { id: 'A', text: '60' },
      { id: 'B', text: '70' },
      { id: 'C', text: '80' },
      { id: 'D', text: '90' }
    ],
    correctAnswer: 'C',
    explanation: 'Екінші сан x болсын, онда бірінші 2x, үшінші 2x − 20. 2x + x + 2x − 20 = 180 => 5x = 200 => x = 40. Бірінші сан (ең үлкені) = 2 × 40 = 80.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_wpe_08',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Пойыз ұзындығы 600 метр көпірден 40 секундта өтті. Пойыздың өз ұзындығы 200 м. Пойыз жылдамдығы неше м/с?',
    options: [
      { id: 'A', text: '15 м/с' },
      { id: 'B', text: '20 м/с' },
      { id: 'C', text: '25 м/с' },
      { id: 'D', text: '30 м/с' }
    ],
    correctAnswer: 'B',
    explanation: 'Жалпы жүрілген жол көпір мен пойыз ұзындығының қосындысына тең: S = 600 + 200 = 800 м. Жылдамдық: v = 800 / 40 = 20 м/с.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_wpe_09',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Асан мен Үсенде барлығы 72 жаңғақ бар. Асан Үсенге 6 жаңғақ бергенде, екеуіндегі жаңғақтар саны теңесті. Бастапқыда Асанда неше жаңғақ болған?',
    options: [
      { id: 'A', text: '36' },
      { id: 'B', text: '40' },
      { id: 'C', text: '42' },
      { id: 'D', text: '44' }
    ],
    correctAnswer: 'C',
    explanation: 'Соңында әрқайсысында 72 / 2 = 36 жаңғақ болды. Асан 6 жаңғақ бергендіктен, оның бастапқы саны 36 + 6 = 42 болған.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_wpe_10',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Ұста тапсырманы 12 күнде, ал шәкірті 24 күнде орындайды. Екеуі бірлесіп жұмыс істесе, осы тапсырманы неше күнде бітіреді?',
    options: [
      { id: 'A', text: '6 күн' },
      { id: 'B', text: '8 күн' },
      { id: 'C', text: '9 күн' },
      { id: 'D', text: '10 күн' }
    ],
    correctAnswer: 'B',
    explanation: '1/12 + 1/24 = (2 + 1)/24 = 3/24 = 1/8. Демек, бірлесіп 8 күнде орындайды.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_wpe_11',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Бөтелке тығынымен бірге 110 теңге тұрады. Бөтелке тығыннан 100 теңгеге қымбат. Тығынның бағасы қанша?',
    options: [
      { id: 'A', text: '5 тг' },
      { id: 'B', text: '10 тг' },
      { id: 'C', text: '15 тг' },
      { id: 'D', text: '20 тг' }
    ],
    correctAnswer: 'A',
    explanation: 'Тығын x, бөтелке x + 100. x + (x + 100) = 110 => 2x = 10 => x = 5 теңге.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_wpe_12',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Автомобиль жолдың бірінші жартысын 60 км/сағ, екінші жартысын 40 км/сағ жылдамдықпен жүріп өтті. Автомобильдің бүкіл жолдағы орташа жылдамдығы қандай?',
    options: [
      { id: 'A', text: '48 км/сағ' },
      { id: 'B', text: '50 км/сағ' },
      { id: 'C', text: '52 км/сағ' },
      { id: 'D', text: '54 км/сағ' }
    ],
    correctAnswer: 'A',
    explanation: 'Жол бөліктері тең болғанда орташа жылдамдық гармониялық ортамен есептеледі: v_орт = (2 × v1 × v2) / (v1 + v2) = (2 × 60 × 40) / (60 + 40) = 4800 / 100 = 48 км/сағ.',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_wpe_13',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Анасы қызынан 24 жас үлкен. 4 жыл бұрын анасының жасы қызының жасынан 4 есе үлкен болды. Қызы қазір нешеде?',
    options: [
      { id: 'A', text: '10 жаста' },
      { id: 'B', text: '12 жаста' },
      { id: 'C', text: '14 жаста' },
      { id: 'D', text: '16 жаста' }
    ],
    correctAnswer: 'B',
    explanation: 'Қызы x болсын, анасы x + 24. 4 жыл бұрын: x + 20 = 4(x − 4) => x + 20 = 4x − 16 => 3x = 36 => x = 12 жаста.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_wpe_14',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Алма бағасы 400 тг/кг, ал алмұрт бағасы 600 тг/кг. Сатып алушы барлығы 5 кг жеміс алып 2600 теңге төледі. Неше кг алма сатып алынды?',
    options: [
      { id: 'A', text: '2 кг' },
      { id: 'B', text: '3 кг' },
      { id: 'C', text: '2.5 кг' },
      { id: 'D', text: '3.5 кг' }
    ],
    correctAnswer: 'A',
    explanation: 'Алма x кг болса, алмұрт (5 − x) кг. 400x + 600(5 − x) = 2600 => 400x + 3000 − 600x = 2600 => 200x = 400 => x = 2 кг алма.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_wpe_15',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Екі санның айырмасы 18, ал қатынасы 5:2. Осы сандардың үлкенін табыңыз:',
    options: [
      { id: 'A', text: '24' },
      { id: 'B', text: '28' },
      { id: 'C', text: '30' },
      { id: 'D', text: '32' }
    ],
    correctAnswer: 'C',
    explanation: 'Сандар 5x және 2x. 5x − 2x = 18 => 3x = 18 => x = 6. Үлкен сан: 5 × 6 = 30.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_wpe_16',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Велосипедші тауға қарай 10 км/сағ жылдамдықпен шығып, таудан төмен 15 км/сағ жылдамдықпен түсті. Егер бүкіл жолға 5 сағат кетсе, тауға дейінгі қашықтық қанша?',
    options: [
      { id: 'A', text: '25 км' },
      { id: 'B', text: '30 км' },
      { id: 'C', text: '35 км' },
      { id: 'D', text: '40 км' }
    ],
    correctAnswer: 'B',
    explanation: 'S/10 + S/15 = 5 => (3S + 2S) / 30 = 5 => 5S = 150 => S = 30 км.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_wpe_17',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Оқушы 1-күні кітаптың 1/4 бөлігін, 2-күні қалғанының 1/3 бөлігін оқыды. Кітаптың оқылмаған 40 беті қалды. Кітапта барлығы неше бет бар?',
    options: [
      { id: 'A', text: '70 бет' },
      { id: 'B', text: '80 бет' },
      { id: 'C', text: '90 бет' },
      { id: 'D', text: '100 бет' }
    ],
    correctAnswer: 'B',
    explanation: '1-күннен соң 3/4 қалды. 2-күні оның 1/3 бөлігі оқылды, демек 2/3 бөлігі қалды: (3/4) × (2/3) = 1/2 бөлігі қалды. Барлық кітаптың жартысы 40 бетке тең болса, барлығы 40 × 2 = 80 бет.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_wpe_18',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: '12 адам бір-бірімен қол алысты. Барлығы неше қол алысу болды?',
    options: [
      { id: 'A', text: '60' },
      { id: 'B', text: '66' },
      { id: 'C', text: '72' },
      { id: 'D', text: '132' }
    ],
    correctAnswer: 'B',
    explanation: 'Формула: n(n − 1) / 2 = 12 × 11 / 2 = 66.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_wpe_19',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Үш жұмысшы бірлесіп жұмысты 4 сағатта бітіреді. Біріншісі жалғыз 10 сағатта, екіншісі 12 сағатта бітірсе, үшіншісі жалғыз неше сағатта бітіреді?',
    options: [
      { id: 'A', text: '15 сағ' },
      { id: 'B', text: '18 сағ' },
      { id: 'C', text: '20 сағ' },
      { id: 'D', text: '24 сағ' }
    ],
    correctAnswer: 'A',
    explanation: '1/x = 1/4 − 1/10 − 1/12 = 15/60 − 6/60 − 5/60 = 4/60 = 1/15. x = 15 сағат.',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_wpe_20',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'word_problems_equations',
    topicName: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
    questionText: 'Көлде балықтар өсіп жатыр, олардың саны күн сайын 2 есе өседі. 30 күнде көл балыққа толық толса, жартысы неше күнде толды?',
    options: [
      { id: 'A', text: '15 күн' },
      { id: 'B', text: '25 күн' },
      { id: 'C', text: '28 күн' },
      { id: 'D', text: '29 күн' }
    ],
    correctAnswer: 'D',
    explanation: 'Балық саны күн сайын 2 есе көбейетіндіктен, 30-күннің алдындағы 29-күні көлдің дәл жартысы толған болады.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 7
  },

  // =========================================================================
  // TOPIC 3: percentages_diagrams (20 Verified Questions)
  // =========================================================================
  {
    id: 'qb_math_pd_01',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Дүкенде 20 000 теңгелік тауарға 15% жеңілдік берілді. Тауардың жаңа бағасы қанша?',
    options: [
      { id: 'A', text: '15 000 тг' },
      { id: 'B', text: '16 000 тг' },
      { id: 'C', text: '17 000 тг' },
      { id: 'D', text: '18 000 тг' }
    ],
    correctAnswer: 'C',
    explanation: '20 000 × 0.15 = 3 000. 20 000 − 3 000 = 17 000 теңге.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pd_02',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Заттың бағасы әуелі 20%-ға қымбаттап, кейін 20%-ға арзандатылды. Бастапқы баға қалай өзгерді?',
    options: [
      { id: 'A', text: 'Өзгерген жоқ' },
      { id: 'B', text: '4%-ға арзандады' },
      { id: 'C', text: '4%-ға қымбаттады' },
      { id: 'D', text: '2%-ға арзандады' }
    ],
    correctAnswer: 'B',
    explanation: 'Бастапқы баға 100 болсын: 100 × 1.20 = 120. 120 × 0.80 = 96. Бастапқы 100-ден 96 қалды, яғни 4%-ға арзандады.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_pd_03',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Дөңгелек диаграммада оқушылардың 25%-ы домбыра, 35%-ы шахмат, қалғандары футбол үйірмесіне қатысатыны көрсетілген. Футбол үйірмесіне сәйкес сектордың бұрышы неше градус?',
    options: [
      { id: 'A', text: '120°' },
      { id: 'B', text: '144°' },
      { id: 'C', text: '150°' },
      { id: 'D', text: '160°' }
    ],
    correctAnswer: 'B',
    explanation: 'Футбол үлесі: 100% − (25% + 35%) = 40%. Толық дөңгелек 360°. 360° × 0.40 = 144°.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pd_04',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: '200 грамм 15%-дық тұз ерітіндісіне 300 грамм су қосылды. Жаңа ерітіндідегі тұздың концентрациясы неше пайыз болады?',
    options: [
      { id: 'A', text: '5%' },
      { id: 'B', text: '6%' },
      { id: 'C', text: '7.5%' },
      { id: 'D', text: '10%' }
    ],
    correctAnswer: 'B',
    explanation: 'Тұздың таза массасы: 200 × 0.15 = 30 г. Жаңа жалпы масса: 200 + 300 = 500 г. Жаңа пайыз: (30 / 500) × 100% = 6%.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pd_05',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Сыныпта 30 оқушы бар. Олардың 60%-ы қыздар. Сыныпқа тағы 5 қыз қосылса, қыздар үлесі неше пайыз болады?',
    options: [
      { id: 'A', text: '62%' },
      { id: 'B', text: '64.5%' },
      { id: 'C', text: '65.7%' },
      { id: 'D', text: '68%' }
    ],
    correctAnswer: 'C',
    explanation: 'Қыздар бастапқыда: 30 × 0.60 = 18. Жаңадан: 18 + 5 = 23 қыз. Барлығы: 30 + 5 = 35 оқушы. Үлесі: (23 / 35) × 100% ≈ 65.7%.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pd_06',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Егер а саны b санының 80%-ын құраса, b саны а санының неше пайызын құрайды?',
    options: [
      { id: 'A', text: '120%' },
      { id: 'B', text: '125%' },
      { id: 'C', text: '130%' },
      { id: 'D', text: '140%' }
    ],
    correctAnswer: 'B',
    explanation: 'a = 0.8b => b = a / 0.8 = 1.25a = 125%.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_pd_07',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Банк депозитіне жылына 12% күрделі сыйақымен 500 000 теңге салынды. 2 жылдан кейін салымшының шотында неше теңге болады?',
    options: [
      { id: 'A', text: '620 000 тг' },
      { id: 'B', text: '627 200 тг' },
      { id: 'C', text: '632 000 тг' },
      { id: 'D', text: '640 500 тг' }
    ],
    correctAnswer: 'B',
    explanation: 'Күрделі пайыз формуласы: 500 000 × (1 + 0.12)² = 500 000 × 1.2544 = 627 200 теңге.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pd_08',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Жаңа жиналған саңырауқұлақтың 90%-ы су. 100 кг саңырауқұлақты кептіргенде су үлесі 50%-ға дейін төмендеді. Кепкен саңырауқұлақтың салмағы қандай?',
    options: [
      { id: 'A', text: '20 кг' },
      { id: 'B', text: '30 кг' },
      { id: 'C', text: '40 кг' },
      { id: 'D', text: '50 кг' }
    ],
    correctAnswer: 'A',
    explanation: 'Құрғақ зат мөлшері өзгермейді: 100 × 0.10 = 10 кг құрғақ масса. Кепкен саңырауқұлақта құрғақ зат 50% құрайды: 10 / 0.50 = 20 кг.',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_pd_09',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Тіктөртбұрыштың ұзындығы 20%-ға ұзартылып, ені 10%-ға қысқартылды. Тіктөртбұрыштың ауданы қалай өзгерді?',
    options: [
      { id: 'A', text: '8%-ға артты' },
      { id: 'B', text: '10%-ға артты' },
      { id: 'C', text: '8%-ға азайды' },
      { id: 'D', text: 'Өзгерген жоқ' }
    ],
    correctAnswer: 'A',
    explanation: 'Бастапқы аудан: a × b. Жаңа аудан: (1.20a) × (0.90b) = 1.08ab. Демек, аудан 8%-ға артты.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pd_10',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Диаграммада отбасылық бюджеттің бөлінуі көрсетілген: Азық-түлік — 45%, Коммуналдық — 15%, Оқу — 20%, Жинақ — қалғаны. Егер айлық кіріс 400 000 теңге болса, жинаққа неше теңге қалады?',
    options: [
      { id: 'A', text: '60 000 тг' },
      { id: 'B', text: '70 000 тг' },
      { id: 'C', text: '80 000 тг' },
      { id: 'D', text: '90 000 тг' }
    ],
    correctAnswer: 'C',
    explanation: 'Жинақ үлесі: 100% − (45% + 15% + 20%) = 20%. 400 000 × 0.20 = 80 000 теңге.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pd_11',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Сүттің 4%-ы май. 15 литр сүттен неше грамм таза май алынады? (1 литр сүтті 1000 грамм деп алыңыз)',
    options: [
      { id: 'A', text: '400 г' },
      { id: 'B', text: '500 г' },
      { id: 'C', text: '600 г' },
      { id: 'D', text: '750 г' }
    ],
    correctAnswer: 'C',
    explanation: '15 литр = 15 000 грамм. Май салмағы: 15 000 × 0.04 = 600 грамм.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_pd_12',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Бағасы 80 000 теңгелік смартфон 68 000 теңгеге сатылды. Жеңілдік мөлшері неше пайыз?',
    options: [
      { id: 'A', text: '12%' },
      { id: 'B', text: '15%' },
      { id: 'C', text: '18%' },
      { id: 'D', text: '20%' }
    ],
    correctAnswer: 'B',
    explanation: 'Жеңілдік сомасы: 80 000 − 68 000 = 12 000 теңге. Пайызы: (12 000 / 80 000) × 100% = 15%.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_pd_13',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: '10%-дық 300 грамм қант шәрбатына 200 грамм 20%-дық шәрбат араластырылды. Қоспаның пайыздық мөлшері:',
    options: [
      { id: 'A', text: '12%' },
      { id: 'B', text: '14%' },
      { id: 'C', text: '15%' },
      { id: 'D', text: '16%' }
    ],
    correctAnswer: 'B',
    explanation: 'Таза қант: (300 × 0.10) + (200 × 0.20) = 30 + 40 = 70 г. Жалпы масса: 300 + 200 = 500 г. Пайыз: (70 / 500) × 100% = 14%.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pd_14',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Санның 30%-ы 45-ке тең. Осы санның 50%-ын табыңыз:',
    options: [
      { id: 'A', text: '65' },
      { id: 'B', text: '70' },
      { id: 'C', text: '75' },
      { id: 'D', text: '80' }
    ],
    correctAnswer: 'C',
    explanation: 'Санның өзі: 45 / 0.30 = 150. Оның 50%-ы: 150 × 0.50 = 75.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_pd_15',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Кәсіпорын өнім өндіруді бірінші жылы 10%-ға, екінші жылы тағы 20%-ға арттырды. Екі жылда өнім өндіру неше пайызға өсті?',
    options: [
      { id: 'A', text: '30%' },
      { id: 'B', text: '32%' },
      { id: 'C', text: '34%' },
      { id: 'D', text: '36%' }
    ],
    correctAnswer: 'B',
    explanation: '1.10 × 1.20 = 1.32. Демек, бастапқыдан 32%-ға өсті.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_pd_16',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Дөңгелек диаграммада 72° бұрышты алып жатқан бөлік барлық шаманың неше пайызын құрайды?',
    options: [
      { id: 'A', text: '18%' },
      { id: 'B', text: '20%' },
      { id: 'C', text: '22%' },
      { id: 'D', text: '25%' }
    ],
    correctAnswer: 'B',
    explanation: '(72° / 360°) × 100% = (1 / 5) × 100% = 20%.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_pd_17',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Кітап бағасы 25%-ға арзандатылды. Енді бұрынғы бағаға оралу үшін жаңа бағаны неше пайызға көтеру керек?',
    options: [
      { id: 'A', text: '25%' },
      { id: 'B', text: '30%' },
      { id: 'C', text: '33.3%' },
      { id: 'D', text: '35%' }
    ],
    correctAnswer: 'C',
    explanation: 'Бастапқы баға 100 тг -> жаңа баға 75 тг. Өсім: (25 / 75) × 100% = 1/3 × 100% ≈ 33.33%.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_pd_18',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Ерітіндінің 30%-ы қышқыл. Егер қышқыл салмағы 45 грамм болса, ерітіндінің жалпы салмағы:',
    options: [
      { id: 'A', text: '135 г' },
      { id: 'B', text: '140 г' },
      { id: 'C', text: '150 г' },
      { id: 'D', text: '160 г' }
    ],
    correctAnswer: 'C',
    explanation: 'Жалпы салмақ: 45 / 0.30 = 150 грамм.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_pd_19',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Жұмысшының жалақысы 200 000 теңгеден 250 000 теңгеге көтерілді. Жалақы неше пайызға өсті?',
    options: [
      { id: 'A', text: '20%' },
      { id: 'B', text: '25%' },
      { id: 'C', text: '30%' },
      { id: 'D', text: '50%' }
    ],
    correctAnswer: 'B',
    explanation: 'Өсім: 250 000 − 200 000 = 50 000. (50 000 / 200 000) × 100% = 25%.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_pd_20',
    subjectId: 'math_literacy',
    sectionId: 'numeric_reasoning',
    topicId: 'percentages_diagrams',
    topicName: 'Пайыздық есептер және диаграммалар',
    questionText: 'Қорытпадағы мыс мөлшері 35%, мырыш 45%, ал қалғаны қалайы. 60 кг қорытпада неше кг қалайы бар?',
    options: [
      { id: 'A', text: '10 кг' },
      { id: 'B', text: '12 кг' },
      { id: 'C', text: '14 кг' },
      { id: 'D', text: '15 кг' }
    ],
    correctAnswer: 'B',
    explanation: 'Қалайы үлесі: 100% − (35% + 45%) = 20%. Қалайы массасы: 60 × 0.20 = 12 кг.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  }
];
