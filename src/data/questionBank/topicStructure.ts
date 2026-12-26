export interface TopicDefinition {
  id: string;
  name: string;
  sectionId: string;
  sectionName: string;
  subjectId: 'history' | 'math_literacy';
  targetCount: number; // Planned published coverage, including this expansion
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
        targetCount: 56,
        description: 'Сандық заңдылықтар, бөлшектер, дәрежелер және логикалық есептеулер'
      },
      {
        id: 'word_problems_equations',
        name: 'Теңдеулер және әріпті өрнектер арқылы шешілетін мәтіндік есептер',
        sectionId: 'numeric_reasoning',
        sectionName: 'Сандық талқылау',
        subjectId: 'math_literacy',
        targetCount: 54,
        description: 'Жұмыс, бірлескен еңбек, қозғалыс, жылдамдық және пропорция есептері'
      },
      {
        id: 'percentages_diagrams',
        name: 'Пайыздық есептер және диаграммалар',
        sectionId: 'numeric_reasoning',
        sectionName: 'Сандық талқылау',
        subjectId: 'math_literacy',
        targetCount: 47,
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
        targetCount: 47,
        description: 'Статистикалық сипаттамалар: орта мән, ең үлкен айырма (құлаш), қатардың медианасы мен модасы'
      },
      {
        id: 'statistics_probability',
        name: 'Статистика, кестелер, гистограмма, жиындар, логика, комбинаторика және ықтималдық',
        sectionId: 'uncertainty',
        sectionName: 'Анықсыздық',
        subjectId: 'math_literacy',
        targetCount: 50,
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
        targetCount: 45,
        description: 'Тура және кері пропорционалдық байланыстар, уақыт пен құн тәуелділігі'
      },
      {
        id: 'sequences_tables',
        name: 'Тізбектер және кестедегі ақпаратты талдау',
        sectionId: 'dependencies_patterns',
        sectionName: 'Өзгерістер мен тәуелділіктер',
        subjectId: 'math_literacy',
        targetCount: 45,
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
        targetCount: 48,
        description: 'Бұрыштар, сызбалар, симметрия, тор көзді парақтағы логика'
      },
      {
        id: 'perimeter_area',
        name: 'Периметр және аудан',
        sectionId: 'space_and_shape',
        sectionName: 'Кеңістік пен форма',
        subjectId: 'math_literacy',
        targetCount: 45,
        description: 'Үшбұрыш, тіктөртбұрыш, трапеция, дөңгелек ауданы мен периметрі'
      },
      {
        id: 'surface_area',
        name: 'Геометриялық денелердің бет ауданы',
        sectionId: 'space_and_shape',
        sectionName: 'Кеңістік пен форма',
        subjectId: 'math_literacy',
        targetCount: 45,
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
        targetCount: 40,
        description: 'Алғашқы адамдар, тұрақтар (Шабақты, Бөріқазған, Қаратау), Ботай энеолит мәдениеті'
      },
      {
        id: 'bronze_age',
        name: 'Қола дәуірі (Андрон және Беғазы-Дәндібай мәдениеті)',
        sectionId: 'hist_ancient',
        sectionName: 'Ежелгі кезең',
        subjectId: 'history',
        targetCount: 31,
        description: 'Мыс пен қалайы қорыту, металлургия, петроглифтер (Таңбалы, Тасқора)'
      },
      {
        id: 'saka_tribes',
        name: 'Сақ тайпалары (Сақтар)',
        sectionId: 'hist_ancient',
        sectionName: 'Ежелгі кезең',
        subjectId: 'history',
        targetCount: 35,
        description: 'Тиграхауда, парадарайя, хаомаварга, Томирис, Шырақ, Алтын адам, аң стилі'
      },
      {
        id: 'wusun_kangly',
        name: 'Үйсіндер мен Қаңлылар',
        sectionId: 'hist_ancient',
        sectionName: 'Ежелгі кезең',
        subjectId: 'history',
        targetCount: 30,
        description: 'Жетісудағы күнбағылар (гуньмо), Сырдария бойындағы қаңлы мемлекеті, Битянь'
      },
      {
        id: 'xiongnu_huns',
        name: 'Ғұндар және Ұлы халықтар қоныс аударуы',
        sectionId: 'hist_ancient',
        sectionName: 'Ежелгі кезең',
        subjectId: 'history',
        targetCount: 32,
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
        targetCount: 33,
        description: 'Бумын, Мұқан, Іштеми қағандар, «он оқ бұдун» жүйесі, Суяб астанасы'
      },
      {
        id: 'turgesh_karluk',
        name: 'Түргеш және Қарлұқ қағанаттары (751 ж. Атлах шайқасы)',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 30,
        description: 'Үшлік, Сұлу қаған, 751 жылғы Талас (Атлах) шайқасы және оның әлемдік маңызы'
      },
      {
        id: 'oguz_kimak_karakhan',
        name: 'Оғыз, Қимақ және Қарахан мемлекеттері',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 30,
        description: 'Сатұқ Боғра хан, 960 жылы исламды қабылдау, Ябғу билігі, Янгикент'
      },
      {
        id: 'kipchak_khanate',
        name: 'Қыпшақ хандығы және Дешті Қыпшақ',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 28,
        description: 'XI–XIII ғғ. Дешті Қыпшақ жері, оң және сол қанат, әскери дәстүрлер'
      },
      {
        id: 'mongol_golden_horde',
        name: 'Моңғол шапқыншылығы, Отырар қорғанысы және Алтын Орда',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 30,
        description: '1219 ж. Отырар ойраны, Қайыр хан, Бату хан, Берке, Өзбек хан, Алтын Орданың ыдырауы'
      },
      {
        id: 'ak_orda_mogholstan',
        name: 'Ақ Орда, Моғолстан, Ноғай Ордасы және Әбілқайыр хандығы',
        sectionId: 'hist_medieval',
        sectionName: 'Орта ғасырлар',
        subjectId: 'history',
        targetCount: 30,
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
        targetCount: 37,
        description: '1465–1466 жж. Қозыбасы, Жетісуға көшу, қазақ халқы мен мемлекетінің біржола дербестелуі'
      },
      {
        id: 'kasym_haqnazar_khan',
        name: 'Қасым хан және Хақназар хан кезеңі',
        sectionId: 'hist_khanate',
        sectionName: 'Қазақ хандығы',
        subjectId: 'history',
        targetCount: 30,
        description: '«Қасым ханның қасқа жолы», 1 миллион халық, Хақназардың хандықты біріктіруі'
      },
      {
        id: 'esim_zhangir_khan',
        name: 'Есім хан және Салқам Жәңгір (1643 ж. Орбұлақ шайқасы)',
        sectionId: 'hist_khanate',
        sectionName: 'Қазақ хандығы',
        subjectId: 'history',
        targetCount: 30,
        description: '«Есім ханның ескі жолы», Тұрсын хан бүлігі, 600 жауынгермен Орбұлақ жеңісі'
      },
      {
        id: 'tauke_zheti_zhargy',
        name: 'Тәуке хан және «Жеті жарғы» заңдар кодексі',
        sectionId: 'hist_khanate',
        sectionName: 'Қазақ хандығы',
        subjectId: 'history',
        targetCount: 30,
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
        targetCount: 31,
        description: 'Абылайдың дипломатиясы, Ресей мен Цин империясы арасындағы саясат, 1837–1847 жж. азаттық соғысы'
      },
      {
        id: 'alash_movement',
        name: 'Алаш қозғалысы және Алашорда үкіметі',
        sectionId: 'hist_modern',
        sectionName: 'Жаңа және қазіргі заман',
        subjectId: 'history',
        targetCount: 33,
        description: 'Әлихан Бөкейханов, Ахмет Байтұрсынұлы, Міржақып Дулатұлы, 1917 жылғы Орынбор съезі'
      },
      {
        id: 'soviet_period_ww2',
        name: 'Кеңес дәуірі және Ұлы Отан соғысы жылдары (1941–1945)',
        sectionId: 'hist_modern',
        sectionName: 'Жаңа және қазіргі заман',
        subjectId: 'history',
        targetCount: 35,
        description: 'Голощекин зобалаңы, Панфиловшылар дивизиясы, Бауыржан Момышұлы, Әлия, Мәншүк, Талғат Бигелдинов'
      },
      {
        id: 'zheltoksan_independence',
        name: '1986 жылғы Желтоқсан көтерілісі және Тәуелсіз Қазақстан',
        sectionId: 'hist_modern',
        sectionName: 'Жаңа және қазіргі заман',
        subjectId: 'history',
        targetCount: 34,
        description: '1986 ж. Желтоқсан оқиғасы, 1991 ж. 16 желтоқсан мемлекеттік тәуелсіздік туралы Конституциялық заң, Ата заң, Теңге'
      }
    ]
  }
];

// Internal curriculum topics retain the four public section IDs. These are bank
// subdivisions, not additional official exam sections. Existing topic IDs stay stable.
const INTERNAL_TOPICS: readonly [string, string, string, string][] = [
  ['numeric_reasoning', 'financial_literacy', 'Қаржылық сауаттылық: бюджет, тариф және жинақ', 'Бюджет, төлем шарттары, қарапайым және күрделі пайыз, қаржылық жоспарлау'],
  ['uncertainty', 'venn_sets', 'Жиындар және Эйлер–Венн диаграммалары', 'Қиылысу, бірігу, толықтыру, үш жиын және деректердің үйлесімділігі'],
  ['dependencies_patterns', 'coordinate_graph_reasoning', 'Координаталар және графиктерді түсіндіру', 'Графиктен ақпарат оқу, өзгеріс жылдамдығы, бөліктік тәуелділік және модельдің шектері'],
  ['space_and_shape', 'volume_capacity', 'Көлем және сыйымдылық', 'Кеңістіктегі көлем, ығыстыру, толтыру, қаптау және өлшем бірліктері'],
  ['hist_ancient', 'eneolithic_botai', 'Энеолит және Ботай мәдениеті', 'Мыс-тас дәуірі, Ботай қонысы, шаруашылық және археологиялық дәлелдер'],
  ['hist_ancient', 'sarmatians', 'Сарматтар және батыс өңірдің ерте көшпелілері', 'Савромат-сармат бірлестіктері, қоныстары, қоғамы және ескерткіштері'],
  ['hist_medieval', 'naiman_kereit_jalayir', 'Наймандар, керейіттер және жалайырлар', 'Тайпалық мемлекеттер, билеушілер, жазу және моңғол жаулап алуы'],
  ['hist_medieval', 'kazakh_ethnogenesis', 'Қазақ халқының қалыптасуы және этникалық сабақтастық', 'Этногенез, этноним, тілдік және мәдени орта, жүздер'],
  ['hist_modern', 'jungar_wars', 'Қазақ–жоңғар соғыстары', 'Шапқыншылықтың себептері, құрылтайлар, батырлар және қорғаныс'],
  ['hist_modern', 'russian_colonial_reforms', 'Ресейдің отарлық саясаты және әкімшілік реформалар', 'XVIII–XIX ғасырлардағы бекіністер, реформалар, қоныстандыру және жер қатынастары'],
  ['hist_modern', 'regional_uprisings', 'Сырым, Исатай–Махамбет, Жанқожа және Есет қозғалыстары', 'Аймақтық азаттық қозғалыстардың себептері, жетекшілері, барысы және нәтижелері'],
  ['hist_modern', 'uprising_1916', '1916 жылғы ұлт-азаттық қозғалыс', 'Торғай және Жетісу, жарлық, жетекшілер, босқыншылық және Ақпан революциясы'],
  ['hist_modern', 'famine_repressions_1920s_1930s', '1920–1930 жылдардағы ашаршылық және қуғын-сүргін', 'Әскери коммунизм, ЖЭС, тәркілеу, ұжымдастыру, аштық және лагерьлер'],
  ['hist_modern', 'postwar_kazakhstan', 'Соғыстан кейінгі Қазақстан: жылымық және тоқырау', '1946–1985 жылдардағы экономика, тың игеру, ядролық сынақтар, ғарыш және қоғамдық өмір'],
  ['hist_modern', 'culture_education_science', 'Қазақстанның мәдениеті, білімі және ғылымы', 'Ортағасырлық мұра, ағартушылар, әдебиет, өнер және ғылыми мекемелер'],
  ['hist_modern', 'independent_kazakhstan', 'Тәуелсіз Қазақстан: институттар, экономика және әлем', '1992 жылдан кейінгі мемлекеттілік, нарыққа көшу және халықаралық қатынастар'],
];
for (const [sectionId, id, name, description] of INTERNAL_TOPICS) {
  const section = [...MATH_LITERACY_SECTIONS, ...KAZAKHSTAN_HISTORY_SECTIONS].find(s => s.id === sectionId)!;
  section.topics.push({ id, name, description, sectionId, sectionName: section.name.replace(/^\d+\. /, ''), subjectId: section.subjectId, targetCount: 25 });
}

// Flat lists for lookups
export const ALL_MATH_TOPICS: TopicDefinition[] = MATH_LITERACY_SECTIONS.flatMap((s) => s.topics);
export const ALL_HISTORY_TOPICS: TopicDefinition[] = KAZAKHSTAN_HISTORY_SECTIONS.flatMap((s) => s.topics);
export const ALL_QUESTION_BANK_TOPICS: TopicDefinition[] = [...ALL_MATH_TOPICS, ...ALL_HISTORY_TOPICS];

export function findTopicById(topicId: string): TopicDefinition | undefined {
  return ALL_QUESTION_BANK_TOPICS.find((t) => t.id === topicId);
}
