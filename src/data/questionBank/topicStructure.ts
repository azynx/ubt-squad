export interface TopicDefinition {
  id: string;
  name: string;
  sectionId: string;
  sectionName: string;
  subjectId: 'history' | 'math_literacy';
  targetCount: number; // e.g. 20
  description?: string;
  keywords?: string[];
}

export interface SectionDefinition {
  id: string;
  name: string;
  subjectId: 'history' | 'math_literacy';
  topics: TopicDefinition[];
}

// =========================================================================
// 1. MATHEMATICAL LITERACY (4 Sections, 10 Topics according to ҰБТ standard)
// =========================================================================
export const MATH_LITERACY_SECTIONS: SectionDefinition[] = [
  {
    id: 'numeric_reasoning',
    name: '1. Сандық талқылау',
    subjectId: 'math_literacy',
    topics: [
      {
        id: 'numeric_expressions',
        name: 'Сандық өрнектермен берілген логикалық тапсырмалар',
        sectionId: 'numeric_reasoning',
        sectionName: 'Сандық талқылау',
        subjectId: 'math_literacy',
        targetCount: 20,
        description: 'Сандық заңдылықтар, бөлшектер, дәрежелер және логикалық есептеулер'
      },
      {
        id: 'word_problems_equations',
        name: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
        sectionId: 'numeric_reasoning',
        sectionName: 'Сандық талқылау',
        subjectId: 'math_literacy',
        targetCount: 20,
        description: 'Жұмыс, бірлескен еңбек, қозғалыс, жылдамдық және пропорция есептері'
      },
      {
        id: 'percentages_diagrams',
        name: 'Пайыздық есептер және диаграммалар',
        sectionId: 'numeric_reasoning',
        sectionName: 'Сандық талқылау',
        subjectId: 'math_literacy',
        targetCount: 20,
        description: 'Бағаның өзгеруі, жеңілдіктер, қоспалар мен ерітінділер, дөңгелек және бағанды диаграммалар'
      }
    ]
  },
  {
    id: 'uncertainty',
    name: '2. Анықсыздық',
    subjectId: 'math_literacy',
    topics: [
      {
        id: 'mean_range_median_mode',
        name: 'Арифметикалық орта, құлаш, медиана, мода',
        sectionId: 'uncertainty',
        sectionName: 'Анықсыздық',
        subjectId: 'math_literacy',
        targetCount: 20,
        description: 'Статистикалық сипаттамалар: орта мән, ең үлкен айырма (құлаш), қатардың медианасы мен модасы'
      },
      {
        id: 'statistics_probability',
        name: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
        sectionId: 'uncertainty',
        sectionName: 'Анықсыздық',
        subjectId: 'math_literacy',
        targetCount: 20,
        description: 'Ықтималдық теориясы, комбинаторика (теру, орналастыру), Эйлер-Венн дөңгелектері'
      }
    ]
  },
  {
    id: 'dependencies_patterns',
    name: '3. Өзгерістер мен тәуелділіктер',
    subjectId: 'math_literacy',
    topics: [
      {
        id: 'dependencies',
        name: 'Шамалар арасындағы тәуелділік',
        sectionId: 'dependencies_patterns',
        sectionName: 'Өзгерістер мен тәуелділіктер',
        subjectId: 'math_literacy',
        targetCount: 20,
        description: 'Тура және кері пропорционалдық байланыстар, уақыт пен құн тәуелділігі'
      },
      {
        id: 'sequences_tables',
        name: 'Тізбектер және кестедегі ақпаратты талдау',
        sectionId: 'dependencies_patterns',
        sectionName: 'Өзгерістер мен тәуелділіктер',
        subjectId: 'math_literacy',
        targetCount: 20,
        description: 'Сандық тізбектер, сандар реті, кестедегі жасырын белгісізді табу'
      }
    ]
  },
  {
    id: 'space_and_shape',
    name: '4. Кеңістік пен форма',
    subjectId: 'math_literacy',
    topics: [
      {
        id: 'geometry_logic',
        name: 'Геометриялық логикалық есептер',
        sectionId: 'space_and_shape',
        sectionName: 'Кеңістік пен форма',
        subjectId: 'math_literacy',
        targetCount: 20,
        description: 'Бұрыштар, сызбалар, симметрия, тор көзді парақтағы логика'
      },
      {
        id: 'perimeter_area',
        name: 'Периметр және аудан',
        sectionId: 'space_and_shape',
        sectionName: 'Кеңістік пен форма',
        subjectId: 'math_literacy',
        targetCount: 20,
        description: 'Үшбұрыш, тіктөртбұрыш, трапеция, дөңгелек ауданы мен периметрі'
      },
      {
        id: 'surface_area',
        name: 'Геометриялық денелердің бет ауданы',
        sectionId: 'space_and_shape',
        sectionName: 'Кеңістік пен форма',
        subjectId: 'math_literacy',
        targetCount: 20,
        description: 'Куб, параллелепипед, цилиндр, конус және олардың көлемдері мен бет аудандары'
      }
    ]
  }
];

// =========================================================================
// 2. KAZAKHSTAN HISTORY (4 Historical Periods / Sections)
// =========================================================================
export const KAZAKHSTAN_HISTORY_SECTIONS: SectionDefinition[] = [
  {
    id: 'hist_ancient',
    name: '1. Ежелгі кезең',
    subjectId: 'history',
    topics: [
      {
        id: 'stone_age',
        name: 'Тас дәуірі (Палеолит, Мезолит, Неолит)',
        sectionId: 'hist_ancient',
        sectionName: 'Ежелгі кезең',
        subjectId: 'history',
        targetCount: 20,
        description: 'Алғашқы адамдар, тұрақтар (Шабақты, Бөріқазған, Қаратау), Ботай энеолит мәдениеті'
      },
      {
        id: 'bronze_age',
        name: 'Қола дәуірі (Андрон және Беғазы-Дәндібай мәдениеті)',
        sectionId: 'hist_ancient',
        sectionName: 'Ежелгі кезең',
        subjectId: 'history',
        targetCount: 20,
        description: 'Мыс пен қалайы қорыту, металлургия, петроглифтер (Таңбалы, Тасқора)'
      },
      {
        id: 'saka_tribes',
        name: 'Сақ тайпалары (Сақтар)',
        sectionId: 'hist_ancient',
        sectionName: 'Ежелгі кезең',
        subjectId: 'history',
        targetCount: 20,
        description: 'Тиграхауда, парадарайя, хаомаварга, Томирис, Шырақ, Алтын адам, аң стилі'
      },
      {
        id: 'wusun_kangly',
        name: 'Үйсіндер мен Қаңлылар',
        sectionId: 'hist_ancient',
        sectionName: 'Ежелгі кезең',
        subjectId: 'history',
        targetCount: 20,
        description: 'Жетісудағы күнбағылар (гуньмо), Сырдария бойындағы қаңлы мемлекеті, Битянь'
      },
      {
        id: 'xiongnu_huns',
        name: 'Ғұндар және Ұлы халықтар қоныс аударуы',
        sectionId: 'hist_ancient',
        sectionName: 'Ежелгі кезең',
        subjectId: 'history',
        targetCount: 20,
        description: 'Мөде шаньюй, Еділ (Аттила), Каталаун шайқасы, полихромдық стиль'
      }
    ]
  },
  {
    id: 'hist_medieval',
    name: '2. Орта ғасырлар',
    subjectId: 'history',
    topics: [
      {
        id: 'turkic_khaganate',
        name: 'Түрік қағанаты және Батыс Түрік қағанаты',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 20,
        description: 'Бумын, Мұқан, Іштеми қағандар, «он оқ бұдун» жүйесі, Суяб астанасы'
      },
      {
        id: 'turgesh_karluk',
        name: 'Түргеш және Қарлұқ қағанаттары (751 ж. Атлах шайқасы)',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 20,
        description: 'Үшлік, Сұлу қаған, 751 жылғы Талас (Атлах) шайқасы және оның әлемдік маңызы'
      },
      {
        id: 'oguz_kimak_karakhan',
        name: 'Оғыз, Қимақ және Қарахан мемлекеттері',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 20,
        description: 'Сатұқ Боғра хан, 960 жылы исламды қабылдау, Ябғу билігі, Янгикент'
      },
      {
        id: 'kipchak_khanate',
        name: 'Қыпшақ хандығы және Дешті Қыпшақ',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 20,
        description: 'XI–XIII ғғ. Дешті Қыпшақ жері, оң және сол қанат, әскери дәстүрлер'
      },
      {
        id: 'mongol_golden_horde',
        name: 'Моңғол шапқыншылығы, Отырар қорғанысы және Алтын Орда',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 20,
        description: '1219 ж. Отырар ойраны, Қайыр хан, Бату хан, Берке, Өзбек хан, Алтын Орданың ыдырауы'
      },
      {
        id: 'ak_orda_mogholstan',
        name: 'Ақ Орда, Моғолстан, Ноғай Ордасы және Әбілқайыр хандығы',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 20,
        description: 'Орыс хан, Тоқтамыс, Едіге, Тоғылық Темір, «көшпелі өзбектер» мемлекеті'
      }
    ]
  },
  {
    id: 'hist_khanate',
    name: '3. Қазақ хандығы',
    subjectId: 'history',
    topics: [
      {
        id: 'khanate_foundation',
        name: 'Қазақ хандығының құрылуы (Керей мен Жәнібек)',
        sectionId: 'hist_khanate',
        sectionName: 'Қазақ хандығы',
        subjectId: 'history',
        targetCount: 20,
        description: '1465–1466 жж. Қозыбасы, Жетісуға көшу, қазақ халқы мен мемлекетінің біржола дербестелуі'
      },
      {
        id: 'kasym_haqnazar_khan',
        name: 'Қасым хан және Хақназар хан кезеңі',
        sectionId: 'hist_khanate',
        sectionName: 'Қазақ хандығы',
        subjectId: 'history',
        targetCount: 20,
        description: '«Қасым ханның қасқа жолы», 1 миллион халық, Хақназардың хандықты біріктіруі'
      },
      {
        id: 'esim_zhangir_khan',
        name: 'Есім хан және Салқам Жәңгір (1643 ж. Орбұлақ шайқасы)',
        sectionId: 'hist_khanate',
        sectionName: 'Қазақ хандығы',
        subjectId: 'history',
        targetCount: 20,
        description: '«Есім ханның ескі жолы», Тұрсын хан бүлігі, 600 жауынгермен Орбұлақ жеңісі'
      },
      {
        id: 'tauke_zheti_zhargy',
        name: 'Тәуке хан және «Жеті жарғы» заңдар кодексі',
        sectionId: 'hist_khanate',
        sectionName: 'Қазақ хандығы',
        subjectId: 'history',
        targetCount: 20,
        description: '«Қой үстіне бозторғай жұмыртқалаған заман», Төле, Қазыбек, Әйтеке билер кеңесі'
      }
    ]
  },
  {
    id: 'hist_modern',
    name: '4. Жаңа және қазіргі заман',
    subjectId: 'history',
    topics: [
      {
        id: 'abylai_kenesary',
        name: 'Абылай хан дәуірі және Кенесары хан көтерілісі',
        sectionId: 'hist_modern',
        sectionName: 'Жаңа және қазіргі заман',
        subjectId: 'history',
        targetCount: 20,
        description: 'Абылайдың дипломатиясы, Ресей мен Цин империясы арасындағы саясат, 1837–1847 жж. азаттық соғысы'
      },
      {
        id: 'alash_movement',
        name: 'Алаш қозғалысы және Алашорда үкіметі',
        sectionId: 'hist_modern',
        sectionName: 'Жаңа және қазіргі заман',
        subjectId: 'history',
        targetCount: 20,
        description: 'Әлихан Бөкейханов, Ахмет Байтұрсынұлы, Міржақып Дулатұлы, 1917 жылғы Орынбор съезі'
      },
      {
        id: 'soviet_period_ww2',
        name: 'Кеңес дәуірі және Ұлы Отан соғысы жылдары (1941–1945)',
        sectionId: 'hist_modern',
        sectionName: 'Жаңа және қазіргі заман',
        subjectId: 'history',
        targetCount: 20,
        description: 'Голощекин зобалаңы, Панфиловшылар дивизиясы, Бауыржан Момышұлы, Әлия, Мәншүк, Талғат Бигелдинов'
      },
      {
        id: 'zheltoksan_independence',
        name: '1986 жылғы Желтоқсан көтерілісі және Тәуелсіз Қазақстан',
        sectionId: 'hist_modern',
        sectionName: 'Жаңа және қазіргі заман',
        subjectId: 'history',
        targetCount: 20,
        description: '1986 ж. Желтоқсан оқиғасы, 1991 ж. 16 желтоқсан Тәуелсіздік Декларациясы, Ата заң, Теңге'
      }
    ]
  }
];

// Flat lists for lookups
export const ALL_MATH_TOPICS: TopicDefinition[] = MATH_LITERACY_SECTIONS.flatMap((s) => s.topics);
export const ALL_HISTORY_TOPICS: TopicDefinition[] = KAZAKHSTAN_HISTORY_SECTIONS.flatMap((s) => s.topics);
export const ALL_QUESTION_BANK_TOPICS: TopicDefinition[] = [...ALL_MATH_TOPICS, ...ALL_HISTORY_TOPICS];

export function findTopicById(topicId: string): TopicDefinition | undefined {
  return ALL_QUESTION_BANK_TOPICS.find((t) => t.id === topicId);
}
