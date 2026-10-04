import { QuestionBankItem } from '../types';

export const SECTION_2_UNCERTAINTY_QUESTIONS: QuestionBankItem[] = [
  // =========================================================================
  // TOPIC 4: mean_range_median_mode (20 Verified Questions)
  // =========================================================================
  {
    id: 'qb_math_mrm_01',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Сандар қатары берілген: 4, 8, 12, 16, 20. Осы сандардың арифметикалық ортасын табыңыз:',
    options: [
      { id: 'A', text: '10' },
      { id: 'B', text: '12' },
      { id: 'C', text: '14' },
      { id: 'D', text: '16' }
    ],
    correctAnswer: 'B',
    explanation: 'Арифметикалық орта = (4 + 8 + 12 + 16 + 20) / 5 = 60 / 5 = 12.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_mrm_02',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Сандар қатарының медианасын табыңыз: 15, 3, 8, 22, 11, 7, 19',
    options: [
      { id: 'A', text: '8' },
      { id: 'B', text: '11' },
      { id: 'C', text: '15' },
      { id: 'D', text: '12' }
    ],
    correctAnswer: 'B',
    explanation: 'Сандарды өсу ретімен тіземіз: 3, 7, 8, 11, 15, 19, 22. Жеті санның ортасында тұрған 4-ші сан — 11.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_mrm_03',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Сандар қатарының модасын табыңыз: 5, 8, 12, 8, 6, 9, 8, 5, 7',
    options: [
      { id: 'A', text: '5' },
      { id: 'B', text: '7' },
      { id: 'C', text: '8' },
      { id: 'D', text: '9' }
    ],
    correctAnswer: 'C',
    explanation: 'Мода — қатарда ең көп қайталанатын сан. 8 саны үш рет қайталанған, демек мода = 8.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_mrm_04',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Қатардың өзгеріс ауқымын (құлашын) табыңыз: 14, 28, 7, 45, 19, 36, 12',
    options: [
      { id: 'A', text: '31' },
      { id: 'B', text: '38' },
      { id: 'C', text: '42' },
      { id: 'D', text: '45' }
    ],
    correctAnswer: 'B',
    explanation: 'Құлаш = ең үлкен сан − ең кіші сан = 45 − 7 = 38.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_mrm_05',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Жұп санды қатардың медианасын табыңыз: 6, 10, 4, 14, 18, 12',
    options: [
      { id: 'A', text: '10' },
      { id: 'B', text: '11' },
      { id: 'C', text: '12' },
      { id: 'D', text: '13' }
    ],
    correctAnswer: 'B',
    explanation: 'Өсу ретімен: 4, 6, 10, 12, 14, 18. Ортадағы екі санның орташа мәні: (10 + 12) / 2 = 11.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_mrm_06',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Оқушының алғашқы төрт тесттегі орташа балы 75. Орташа балы 80 болу үшін ол бесінші тесттен неше балл алуы керек?',
    options: [
      { id: 'A', text: '85' },
      { id: 'B', text: '90' },
      { id: 'C', text: '95' },
      { id: 'D', text: '100' }
    ],
    correctAnswer: 'D',
    explanation: '4 тесттің жалпы балы: 4 × 75 = 300. 5 тесттен орташа 80 болуы үшін жалпы: 5 × 80 = 400 балл керек. 5-ші тесттен: 400 − 300 = 100 балл.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_mrm_07',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Сандар қатарының арифметикалық ортасы 15-ке тең: 10, 14, x, 22. x санын табыңыз:',
    options: [
      { id: 'A', text: '12' },
      { id: 'B', text: '14' },
      { id: 'C', text: '15' },
      { id: 'D', text: '16' }
    ],
    correctAnswer: 'B',
    explanation: '(10 + 14 + x + 22) / 4 = 15 => 46 + x = 60 => x = 14.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_mrm_08',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Бір аптадағы ауа температурасы: 18°, 20°, 22°, 19°, 23°, 21°, 24°. Апталық температураның құлашы қандай?',
    options: [
      { id: 'A', text: '4°' },
      { id: 'B', text: '5°' },
      { id: 'C', text: '6°' },
      { id: 'D', text: '7°' }
    ],
    correctAnswer: 'C',
    explanation: 'Құлаш = ең жоғары − ең төмен = 24° − 18° = 6°.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_mrm_09',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: '10 санның арифметикалық ортасы 18. Егер әрбір санға 3 қосылса, жаңа арифметикалық орта нешеге тең болады?',
    options: [
      { id: 'A', text: '18' },
      { id: 'B', text: '21' },
      { id: 'C', text: '24' },
      { id: 'D', text: '30' }
    ],
    correctAnswer: 'B',
    explanation: 'Қасиет: әрбір санға k қосылса, арифметикалық орта да k-ға өседі: 18 + 3 = 21.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_mrm_10',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Қатардың модасы мен медианасының қосындысын табыңыз: 4, 7, 7, 9, 12, 15',
    options: [
      { id: 'A', text: '14' },
      { id: 'B', text: '15' },
      { id: 'C', text: '16' },
      { id: 'D', text: '17' }
    ],
    correctAnswer: 'B',
    explanation: 'Модасы = 7 (екі рет). Медианасы = (7 + 9) / 2 = 8. Қосындысы = 7 + 8 = 15.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_mrm_11',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Үш санның арифметикалық ортасы 24. Олардың екеуі 18 және 27 болса, үшінші санды табыңыз:',
    options: [
      { id: 'A', text: '24' },
      { id: 'B', text: '25' },
      { id: 'C', text: '26' },
      { id: 'D', text: '27' }
    ],
    correctAnswer: 'D',
    explanation: '3 × 24 = 72. Үшінші сан: 72 − (18 + 27) = 72 − 45 = 27.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_mrm_12',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Сыныптағы 12 қыздың орташа бойы 160 см, ал 8 ұлдың орташа бойы 170 см. Барлық оқушылардың орташа бойы қандай?',
    options: [
      { id: 'A', text: '164 см' },
      { id: 'B', text: '165 см' },
      { id: 'C', text: '166 см' },
      { id: 'D', text: '168 см' }
    ],
    correctAnswer: 'A',
    explanation: 'Жалпы бой ұзындығы: (12 × 160) + (8 × 170) = 1920 + 1360 = 3280 см. Орташа: 3280 / 20 = 164 см.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_mrm_13',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Сандар қатарында: 2, 5, 7, x, 14 сандары өсу ретімен жазылған. Медианасы 7 болса, x-тің қабылдай алатын ең кіші мәні:',
    options: [
      { id: 'A', text: '7' },
      { id: 'B', text: '8' },
      { id: 'C', text: '9' },
      { id: 'D', text: '10' }
    ],
    correctAnswer: 'A',
    explanation: '5 санның ортасында 7 тұрғандықтан, өсу реті бұзылмауы үшін x саны 7-ден кем болмауы керек. Ең кіші мәні 7.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_mrm_14',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: '6 санның арифметикалық ортасы 15-ке тең. Оған 8-ге тең бір сан қосылса, жаңа арифметикалық орта қандай болады?',
    options: [
      { id: 'A', text: '13' },
      { id: 'B', text: '14' },
      { id: 'C', text: '14.5' },
      { id: 'D', text: '15' }
    ],
    correctAnswer: 'B',
    explanation: 'Бастапқы қосынды: 6 × 15 = 90. Жаңа қосынды: 90 + 8 = 98. Жаңа сан саны: 7. Жаңа орта: 98 / 7 = 14.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_mrm_15',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Кестеде футболшының ойында соққан голдары көрсетілген: 0, 1, 1, 2, 2, 2, 3, 5. Голдар санының медианасы мен модасын табыңыз:',
    options: [
      { id: 'A', text: 'Медиана = 2, Мода = 2' },
      { id: 'B', text: 'Медиана = 1.5, Мода = 2' },
      { id: 'C', text: 'Медиана = 2, Мода = 1' },
      { id: 'D', text: 'Медиана = 2.5, Мода = 2' }
    ],
    correctAnswer: 'A',
    explanation: 'Өсу ретімен берілген 8 сан. Ортадағы 4-ші және 5-ші сандар: 2 және 2 => Медиана = (2+2)/2 = 2. Ең жиі қайталанатыны: 2 (3 рет) => Мода = 2.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_mrm_16',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: '4 санның арифметикалық ортасы 10, ал басқа 6 санның арифметикалық ортасы 20. Барлық 10 санның орташа мәні:',
    options: [
      { id: 'A', text: '15' },
      { id: 'B', text: '16' },
      { id: 'C', text: '17' },
      { id: 'D', text: '18' }
    ],
    correctAnswer: 'B',
    explanation: 'Жалпы қосынды: (4 × 10) + (6 × 20) = 40 + 120 = 160. Орташа мәні: 160 / 10 = 16.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_mrm_17',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Қатардың құлашы 24-ке тең. Егер ең кіші сан 16 болса, ең үлкен сан неше?',
    options: [
      { id: 'A', text: '36' },
      { id: 'B', text: '38' },
      { id: 'C', text: '40' },
      { id: 'D', text: '42' }
    ],
    correctAnswer: 'C',
    explanation: 'Құлаш = Үлкен сан − Кіші сан => Үлкен сан = 16 + 24 = 40.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_mrm_18',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Егер сандар қатарының барлық мүшелерін 2 есе арттырсақ, оның құлашы қалай өзгереді?',
    options: [
      { id: 'A', text: 'Өзгермейді' },
      { id: 'B', text: '2 есе артады' },
      { id: 'C', text: '4 есе артады' },
      { id: 'D', text: '2-ге артады' }
    ],
    correctAnswer: 'B',
    explanation: 'Жаңа үлкен сан 2X, жаңа кіші сан 2Y. Жаңа құлаш: 2X − 2Y = 2(X − Y), яғни 2 есе артады.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_mrm_19',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Бес оқушының салмақтары: 42, 45, 48, 51, 54 кг. Арифметикалық орта салмақ пен медиананың айырмасы:',
    options: [
      { id: 'A', text: '0' },
      { id: 'B', text: '1' },
      { id: 'C', text: '2' },
      { id: 'D', text: '3' }
    ],
    correctAnswer: 'A',
    explanation: 'Арифметикалық прогрессия құрайтын симметриялы қатарда орта мән медианаға дәл тең болады: Орта = (42+45+48+51+54)/5 = 48 кг. Медиана = 48 кг. Айырмасы 0.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_mrm_20',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'mean_range_median_mode',
    topicName: 'Арифметикалық орта, құлаш, медиана, мода',
    questionText: 'Қатарда 1, 2, 2, 3, 3, 3, 4, 4, 4, 4 сандары берілген. Модасы қандай?',
    options: [
      { id: 'A', text: '1' },
      { id: 'B', text: '2' },
      { id: 'C', text: '3' },
      { id: 'D', text: '4' }
    ],
    correctAnswer: 'D',
    explanation: '4 саны 4 рет қайталанған (басқалардан жиі), сондықтан мода = 4.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },

  // =========================================================================
  // TOPIC 5: statistics_probability (20 Verified Questions)
  // =========================================================================
  {
    id: 'qb_math_sp_01',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Ойын сүйегін бір рет лақтырғанда жай санның түсу ықтималдығы қандай?',
    options: [
      { id: 'A', text: '1/6' },
      { id: 'B', text: '1/3' },
      { id: 'C', text: '1/2' },
      { id: 'D', text: '2/3' }
    ],
    correctAnswer: 'C',
    explanation: 'Ойын сүйегіндегі сандар: 1, 2, 3, 4, 5, 6. Жай сандар: 2, 3, 5 (барлығы 3 сан). Ықтималдық: P = 3/6 = 1/2.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sp_02',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Қорапта 5 қызыл, 7 көк және 8 жасыл шар бар. Кездейсоқ алынған бір шардың көк болу ықтималдығы қандай?',
    options: [
      { id: 'A', text: '0.25' },
      { id: 'B', text: '0.35' },
      { id: 'C', text: '0.40' },
      { id: 'D', text: '0.45' }
    ],
    correctAnswer: 'B',
    explanation: 'Барлық шарлар: 5 + 7 + 8 = 20. Көк шарлар: 7. P = 7 / 20 = 0.35.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sp_03',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: '7 адамның ішінен төраға мен орынбасарды неше тәсілмен таңдауға болады?',
    options: [
      { id: 'A', text: '21' },
      { id: 'B', text: '42' },
      { id: 'C', text: '49' },
      { id: 'D', text: '14' }
    ],
    correctAnswer: 'B',
    explanation: 'Орын тәртібі маңызды (орналастыру A(7, 2)): Төрағаны 7 тәсілмен, орынбасарды қалған 6 тәсілмен таңдаймыз: 7 × 6 = 42.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sp_04',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: '10 оқушының ішінен жарысқа 3 адамнан тұратын команданы неше тәсілмен жасақтауға болады?',
    options: [
      { id: 'A', text: '120' },
      { id: 'B', text: '240' },
      { id: 'C', text: '720' },
      { id: 'D', text: '30' }
    ],
    correctAnswer: 'A',
    explanation: 'Орын маңызды емес (теру C(10, 3)): C = (10 × 9 × 8) / (3 × 2 × 1) = 720 / 6 = 120.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sp_05',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Сыныптағы 25 оқушының 18-і ағылшын тілін, 15-і француз тілін үйренеді. Егер әр оқушы кем дегенде бір тіл оқыса, екі тілді де үйренетін неше оқушы бар?',
    options: [
      { id: 'A', text: '6' },
      { id: 'B', text: '8' },
      { id: 'C', text: '10' },
      { id: 'D', text: '12' }
    ],
    correctAnswer: 'B',
    explanation: 'Қосу формуласы (Эйлер-Венн): n(A ∩ B) = n(A) + n(B) − n(A ∪ B) = 18 + 15 − 25 = 33 − 25 = 8 оқушы.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_sp_06',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Екі тиын бір уақытта лақтырылды. Екеуінің де «Елтаңба» жағымен түсу ықтималдығы қандай?',
    options: [
      { id: 'A', text: '1/2' },
      { id: 'B', text: '1/3' },
      { id: 'C', text: '1/4' },
      { id: 'D', text: '3/4' }
    ],
    correctAnswer: 'C',
    explanation: 'Барлық жағдайлар 4: (Е,Е), (Е,С), (С,Е), (С,С). Қолайлы жағдай 1: (Е,Е). P = 1/4.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sp_07',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: '0, 1, 2, 3, 4 цифрларынан цифрлары қайталанбайтын неше үш таңбалы сан құрастыруға болады?',
    options: [
      { id: 'A', text: '48' },
      { id: 'B', text: '60' },
      { id: 'C', text: '64' },
      { id: 'D', text: '100' }
    ],
    correctAnswer: 'A',
    explanation: 'Бірінші орынға 0 тұра алмайды (4 мүмкіндік: 1,2,3,4). Екінші орынға қалған 4 цифр (0 қосылды). Үшінші орынға қалған 3 цифр. Барлығы: 4 × 4 × 3 = 48 сан.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sp_08',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Екі ойын сүйегі бірге лақтырылды. Түскен ұпайлардың қосындысы 7 болу ықтималдығы қандай?',
    options: [
      { id: 'A', text: '1/6' },
      { id: 'B', text: '5/36' },
      { id: 'C', text: '7/36' },
      { id: 'D', text: '1/12' }
    ],
    correctAnswer: 'A',
    explanation: 'Барлық нәтиже: 6 × 6 = 36. Қосындысы 7 болатын жұптар: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) — барлығы 6 жұп. P = 6 / 36 = 1/6.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 6
  },
  {
    id: 'qb_math_sp_09',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: '«ҚАЗАҚ» сөзіндегі әріптердің орнын ауыстыру арқылы неше түрлі сөз (мағынасыз болса да) құрастыруға болады?',
    options: [
      { id: 'A', text: '30' },
      { id: 'B', text: '60' },
      { id: 'C', text: '120' },
      { id: 'D', text: '24' }
    ],
    correctAnswer: 'A',
    explanation: 'Барлығы 5 әріп, «Қ» 2 рет, «А» 2 рет қайталанады. Қайталанбалы алмастыру: P = 5! / (2! × 2!) = 120 / (2 × 2) = 120 / 4 = 30.',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sp_10',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: '1-ден 30-ға дейінгі сандар ішінен кездейсоқ таңдалған санның 3-ке немесе 5-ке бөліну ықтималдығы қандай?',
    options: [
      { id: 'A', text: '7/15' },
      { id: 'B', text: '8/15' },
      { id: 'C', text: '1/2' },
      { id: 'D', text: '3/5' }
    ],
    correctAnswer: 'A',
    explanation: '3-ке бөлінетіндер: [30/3] = 10. 5-ке бөлінетіндер: [30/5] = 6. Екеуіне де бөлінетіндер (15-ке): [30/15] = 2. Барлығы: 10 + 6 − 2 = 14 сан. P = 14 / 30 = 7/15.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sp_11',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Дөңгелек үстелдің басына 5 адамды неше түрлі тәсілмен отырғызуға болады?',
    options: [
      { id: 'A', text: '24' },
      { id: 'B', text: '60' },
      { id: 'C', text: '120' },
      { id: 'D', text: '20' }
    ],
    correctAnswer: 'A',
    explanation: 'Дөңгелек бойындағы алмастыру формуласы: (n − 1)! = (5 − 1)! = 4! = 24.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_sp_12',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Лотереядағы 100 билеттің 5-і ұтысты. Кездейсоқ сатып алынған 1 билеттің ұтыссыз болу ықтималдығы қандай?',
    options: [
      { id: 'A', text: '0.05' },
      { id: 'B', text: '0.90' },
      { id: 'C', text: '0.95' },
      { id: 'D', text: '0.98' }
    ],
    correctAnswer: 'C',
    explanation: 'Ұтыссыз билеттер саны: 100 − 5 = 95. Ықтималдық: P = 95 / 100 = 0.95.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_sp_13',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Сөредегі 5 түрлі оқулықты қатарға неше тәсілмен қоюға болады?',
    options: [
      { id: 'A', text: '20' },
      { id: 'B', text: '25' },
      { id: 'C', text: '60' },
      { id: 'D', text: '120' }
    ],
    correctAnswer: 'D',
    explanation: 'Алмастырулар саны: P = 5! = 5 × 4 × 3 × 2 × 1 = 120.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_sp_14',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Үш тиын қатар лақтырылды. Кемінде бір «Елтаңба» түсу ықтималдығы қандай?',
    options: [
      { id: 'A', text: '1/8' },
      { id: 'B', text: '3/8' },
      { id: 'C', text: '5/8' },
      { id: 'D', text: '7/8' }
    ],
    correctAnswer: 'D',
    explanation: 'Барлық нәтиже 2³ = 8. Бірде-бір рет «Елтаңба» түспеу (тек Сан түсу) ықтималдығы: 1/8. Кері оқиға: 1 − 1/8 = 7/8.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  },
  {
    id: 'qb_math_sp_15',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Сыныптағы 20 оқушының 12-сі шахмат, 9-ы тоғызқұмалақ ойнайды, ал 3 оқушы екеуін де ойнамайды. Неше оқушы екі ойынды да ойнайды?',
    options: [
      { id: 'A', text: '4' },
      { id: 'B', text: '5' },
      { id: 'C', text: '6' },
      { id: 'D', text: '7' }
    ],
    correctAnswer: 'A',
    explanation: 'Кемінде біреуін ойнайтындар: 20 − 3 = 17 оқушы. Екеуін де ойнайтындар: (12 + 9) − 17 = 21 − 17 = 4 оқушы.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sp_16',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Нысанаға тигізу ықтималдығы 0.8. Атқыш 2 рет оқ атқанда екеуінде де нысанаға тигізу ықтималдығы қандай?',
    options: [
      { id: 'A', text: '0.16' },
      { id: 'B', text: '0.64' },
      { id: 'C', text: '0.80' },
      { id: 'D', text: '0.96' }
    ],
    correctAnswer: 'B',
    explanation: 'Тәуелсіз оқиғалардың көбейтіндісі: 0.8 × 0.8 = 0.64.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_sp_17',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: '4 түрлі жейде мен 3 түрлі шалбардан неше түрлі киім жиынтығын құрастыруға болады?',
    options: [
      { id: 'A', text: '7' },
      { id: 'B', text: '12' },
      { id: 'C', text: '14' },
      { id: 'D', text: '16' }
    ],
    correctAnswer: 'B',
    explanation: 'Көбейту ережесі: 4 × 3 = 12 түрлі жиынтық.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 2
  },
  {
    id: 'qb_math_sp_18',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Жәшікте 4 ақ, 6 қара шар бар. Қайтарылмай бірінен соң бірі алынған екі шардың да қара болу ықтималдығы қандай?',
    options: [
      { id: 'A', text: '1/3' },
      { id: 'B', text: '1/2' },
      { id: 'C', text: '9/25' },
      { id: 'D', text: '5/18' }
    ],
    correctAnswer: 'A',
    explanation: '1-ші қара: 6/10. 2-ші қара: 5/9. P = (6/10) × (5/9) = 30/90 = 1/3.',
    difficulty: 'medium',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 4
  },
  {
    id: 'qb_math_sp_19',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: 'Телефон нөмірінің соңғы 2 цифрын ұмытып қалған адам оларды кездейсоқ терді. Оның бірінші әрекеттен дұрыс табу ықтималдығы:',
    options: [
      { id: 'A', text: '1/10' },
      { id: 'B', text: '1/90' },
      { id: 'C', text: '1/100' },
      { id: 'D', text: '1/99' }
    ],
    correctAnswer: 'C',
    explanation: '00-ден 99-ға дейін 100 түрлі нұсқа бар. Дұрысы біреу. P = 1/100.',
    difficulty: 'easy',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 3
  },
  {
    id: 'qb_math_sp_20',
    subjectId: 'math_literacy',
    sectionId: 'uncertainty',
    topicId: 'statistics_probability',
    topicName: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
    questionText: '6 адам кезекке тұрды. Екі дос Асан мен Үсеннің қатар тұру тәсілдерінің саны қанша?',
    options: [
      { id: 'A', text: '120' },
      { id: 'B', text: '240' },
      { id: 'C', text: '360' },
      { id: 'D', text: '720' }
    ],
    correctAnswer: 'B',
    explanation: 'Асан мен Үсенді 1 тұтас адам деп есептесек, барлығы 5 элемент: 5! = 120. Олар өз араларында 2! = 2 тәсілмен орын ауыстырады. 120 × 2 = 240.',
    difficulty: 'hard',
    sourceType: 'official_sample',
    status: 'published',
    createdAt: '2025-01-15T10:00:00Z',
    usageCount: 5
  }
];
