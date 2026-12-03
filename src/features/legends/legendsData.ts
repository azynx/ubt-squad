export type LegendRarity = 'rare' | 'epic' | 'mythic' | 'galactic';
export type LegendCategory = 'khans' | 'scientists' | 'alash' | 'world';
export type LegendPackTier = 'starter' | 'daily' | 'vip_mythic';

export type LegendPortrait =
  | { kind: 'atlas'; atlas: 'steppe' | 'world'; row: 0 | 1 | 2; col: 0 | 1 | 2 }
  | { kind: 'image'; src: string };

export interface LegendCard {
  id: string;
  name: { kk: string; ru: string };
  era: { kk: string; ru: string };
  category: LegendCategory;
  rarity: LegendRarity;
  ovr: number;
  stats: { int: number; wis: number; lead: number; mind: number };
  portrait: LegendPortrait;
  perk: { kk: string; ru: string };
  lore: { kk: string; ru: string };
  examQuestion: {
    kk: { q: string; options: string[]; answerIndex: number };
    ru: { q: string; options: string[]; answerIndex: number };
  };
}

export interface OwnedLegendState {
  copies: number;
  stars: number; // 1..5
  obtainedAt: string;
}

export interface LegendCollectionStore {
  owned: Record<string, OwnedLegendState>;
  pityToMythic: number;
  pityToGalactic: number;
  totalOpened: number;
  showcaseIds: string[]; // up to 3 pinned legends
  claimedMilestones: string[];
  lastDailyDay: string;
}

export const GALACTIC_PITY_LIMIT = 25;
export const MYTHIC_PITY_LIMIT = 10;

export const RARITY_WEIGHTS: Record<LegendPackTier, Record<LegendRarity, number>> = {
  starter: { rare: 0.645, epic: 0.25, mythic: 0.1, galactic: 0.005 },
  daily: { rare: 0.645, epic: 0.25, mythic: 0.1, galactic: 0.005 },
  vip_mythic: { rare: 0.3, epic: 0.42, mythic: 0.25, galactic: 0.03 },
};

const FOUNDER_BDAY_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400"><defs><radialGradient id="g" cx="50%" cy="34%" r="68%"><stop offset="0%" stop-color="#fff4c4"/><stop offset="45%" stop-color="#f3c969"/><stop offset="100%" stop-color="#171209"/></radialGradient><linearGradient id="c" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fff3be"/><stop offset="50%" stop-color="#e5a934"/><stop offset="100%" stop-color="#8b5a0c"/></linearGradient></defs><rect width="320" height="400" fill="url(#g)"/><rect x="14" y="14" width="292" height="372" rx="22" fill="none" stroke="#f3c969" stroke-width="3" opacity="0.75"/><circle cx="160" cy="170" r="82" fill="#14100a" stroke="url(#c)" stroke-width="5"/><path d="M108 188 L120 132 L144 158 L160 116 L176 158 L200 132 L212 188 Z" fill="url(#c)"/><rect x="112" y="194" width="96" height="14" rx="7" fill="url(#c)"/><text x="160" y="294" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="900" fill="#fff7df">FOUNDER '26</text><text x="160" y="324" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="800" fill="#f3c969">BIRTHDAY LIMITED · OVR 100</text></svg>`,
)}`;

export const LEGENDS_CATALOG: LegendCard[] = [
  {
    id: 'founder-birthday-2026',
    name: { kk: 'Алтын Негізін Қалаушы · Birthday ’26', ru: 'Золотой Основатель · Birthday ’26' },
    era: { kk: '2026 · Туған күн эксклюзиві', ru: '2026 · Эксклюзив ко Дню Рождения' },
    category: 'khans',
    rarity: 'galactic',
    ovr: 100,
    stats: { int: 100, wis: 100, lead: 100, mind: 100 },
    portrait: { kind: 'image', src: FOUNDER_BDAY_SVG },
    perk: { kk: 'Лимиттік Алтын Мөр (+35% барлық стат)', ru: 'Лимитированная Золотая Печать (+35% ко всем статам)' },
    lore: {
      kk: 'ҰБТ SQUAD негізін қалаушының туған күніне арнап шығарылған 100 OVR Галактикалық карта. Тек мереке күндері 3D сыйлық капсуласынан беріледі!',
      ru: 'Лимитированная 100 OVR Галактическая карта, выпущенная в честь Дня Рождения основателя ҰБТ SQUAD. Выдаётся только из праздничной 3D-капсулы!',
    },
    examQuestion: {
      kk: { q: 'ҰБТ SQUAD платформасының басты ұраны қандай?', options: ['Өзің түсін. Бірге өс.', 'Тек жатта', 'Қайталама'], answerIndex: 0 },
      ru: { q: 'Какой главный девиз платформы ҰБТ SQUAD?', options: ['Пойми сам. Расти вместе.', 'Просто зубри', 'Учись в одиночку'], answerIndex: 0 },
    },
  },
  // ── 4 GALACTIC LEGENDS (OVR 98–99) ──
  {
    id: 'al-farabi',
    name: { kk: 'Әбу Насыр әл-Фараби', ru: 'Абу Наср аль-Фараби' },
    era: { kk: '870–950 · Екінші Ұстаз', ru: '870–950 · Второй Учитель мира' },
    category: 'scientists',
    rarity: 'galactic',
    ovr: 99,
    stats: { int: 99, wis: 99, lead: 94, mind: 98 },
    portrait: { kind: 'atlas', atlas: 'steppe', row: 1, col: 1 },
    perk: { kk: 'Аристотельден кейінгі Екінші Ұстаз (+25% INT)', ru: 'Второй Учитель после Аристотеля (+25% INT в дуэли)' },
    lore: {
      kk: 'Отырарда (Фараб) дүниеге келген ұлы ойшыл. «Қайырымды қала тұрғындарының көзқарастары» еңбегінің авторы, логика мен астролабия шебері.',
      ru: 'Уроженец Отрара (Фараба), прославившийся на весь Восток как «Второй Учитель» после Аристотеля. Автор «Трактата о взглядах жителей добродетельного города».',
    },
    examQuestion: {
      kk: { q: 'Әл-Фараби қай қалада дүниеге келді?', options: ['Отырар (Фараб)', 'Түркістан', 'Самарқанд'], answerIndex: 0 },
      ru: { q: 'В каком городе родился Абу Наср аль-Фараби?', options: ['Отрар (Фараб)', 'Туркестан', 'Самарканд'], answerIndex: 0 },
    },
  },
  {
    id: 'abai',
    name: { kk: 'Абай Құнанбайұлы', ru: 'Абай Кунанбаев' },
    era: { kk: '1845–1904 · Ұлы ақын, ойшыл', ru: '1845–1904 · Великий поэт и мыслитель' },
    category: 'alash',
    rarity: 'galactic',
    ovr: 99,
    stats: { int: 98, wis: 99, lead: 96, mind: 99 },
    portrait: { kind: 'atlas', atlas: 'steppe', row: 1, col: 2 },
    perk: { kk: '«Қара сөздер» — командаға +1 энергия береді', ru: '«Слова назидания» — заряжают твой отряд мудростью' },
    lore: {
      kk: 'Қазақ жазба әдебиетінің негізін қалаушы, 45 «Қара сөздің» авторы. «Адам бол» қағидаты мен ғылымға шақырған данышпан.',
      ru: 'Основоположник казахской письменной литературы, автор 45 «Слов назидания». Проповедовал знание, труд и гуманизм.',
    },
    examQuestion: {
      kk: { q: 'Абайдың «Қара сөздері» неше бөлімнен тұрады?', options: ['45', '33', '52'], answerIndex: 0 },
      ru: { q: 'Сколько «Слов назидания» написал Абай Кунанбаев?', options: ['45', '33', '52'], answerIndex: 0 },
    },
  },
  {
    id: 'einstein',
    name: { kk: 'Альберт Эйнштейн', ru: 'Альберт Эйнштейн' },
    era: { kk: '1879–1955 · Салыстырмалылық теориясы', ru: '1879–1955 · Теория относительности' },
    category: 'world',
    rarity: 'galactic',
    ovr: 98,
    stats: { int: 99, wis: 97, lead: 89, mind: 99 },
    portrait: { kind: 'atlas', atlas: 'world', row: 0, col: 1 },
    perk: { kk: 'E = mc² критикалық соққысын 2 еселейді', ru: 'Формула E = mc² усиливает критическую атаку отряда' },
    lore: {
      kk: 'Жалпы және арнайы салыстырмалылық теориясының авторы. Нобель сыйлығын фотоэффект заңын ашқаны үшін 1921 жылы алды!',
      ru: 'Автор теории относительности. Внимание на ЕНТ: Нобелевскую премию 1921 года он получил именно за объяснение законов ФОТОЭФФЕКТА!',
    },
    examQuestion: {
      kk: { q: 'Эйнштейн 1921 ж. Нобель сыйлығын не үшін алды?', options: ['Фотоэффект заңы', 'Салыстырмалылық', 'Лазер ойлап табу'], answerIndex: 0 },
      ru: { q: 'За какое открытие Эйнштейн получил Нобелевскую премию 1921 года?', options: ['Закон фотоэффекта', 'Теория относительности', 'Открытие рентгена'], answerIndex: 0 },
    },
  },
  {
    id: 'kasym-khan',
    name: { kk: 'Қасым хан', ru: 'Касым хан' },
    era: { kk: '1511–1518 · «Қасқа жол»', ru: '1511–1518 · «Қасқа жол»' },
    category: 'khans',
    rarity: 'galactic',
    ovr: 98,
    stats: { int: 93, wis: 95, lead: 99, mind: 96 },
    portrait: { kind: 'atlas', atlas: 'steppe', row: 0, col: 0 },
    perk: { kk: 'Хандық халқын 1 млн-ға жеткізген — +30 Қалқан', ru: 'Объединил миллион человек под одним знаменем (+30 Щита)' },
    lore: {
      kk: 'Жәнібек ханның ұлы. Тұсында Қазақ хандығы Еділден Жетісуға дейін созылып, халық саны 1 миллионға, әскері 300 мыңға жетті.',
      ru: 'Сын Жанибека. При нём территория Казахского ханства расширилась до максимальных границ, население достигло 1 млн, принят свод законов «Қасқа жол».',
    },
    examQuestion: {
      kk: { q: 'Қасым ханның заңдар жинағы қалай аталады?', options: ['Қасқа жол', 'Ескі жол', 'Жеті жарғы'], answerIndex: 0 },
      ru: { q: 'Как называется свод законов Касым хана?', options: ['Қасқа жол', 'Ескі жол', 'Жеті жарғы'], answerIndex: 0 },
    },
  },

  // ── 6 MYTHIC LEGENDS (OVR 95–97) ──
  {
    id: 'tomiris',
    name: { kk: 'Томирис патшайым', ru: 'Царица Томирис' },
    era: { kk: 'б.з.б. VI ғ. · Сақ массагеттері', ru: 'VI в. до н.э. · Сакский союз массагетов' },
    category: 'khans',
    rarity: 'mythic',
    ovr: 97,
    stats: { int: 92, wis: 94, lead: 99, mind: 95 },
    portrait: { kind: 'atlas', atlas: 'steppe', row: 1, col: 0 },
    perk: { kk: 'Кир патшаны жеңген қолбасшы (+20% Шабуыл)', ru: 'Победительница Кира II Великого (+20% урона отряда)' },
    lore: {
      kk: 'Б.з.б. 530 жылы парсы патшасы II Кирдің әскерін талқандап, даланың тәуелсіздігін сақтап қалған даңқты сақ билеушісі.',
      ru: 'В 530 г. до н.э. царица саков-массагетов Томирис разгромила армию персидского царя Кира II, защитив независимость Великой степи.',
    },
    examQuestion: {
      kk: { q: 'Томирис б.з.б. 530 ж. кімнің әскерін жеңді?', options: ['II Кир', 'I Дарий', 'Ескендір Зұлқарнайын'], answerIndex: 0 },
      ru: { q: 'Чью армию победила царица Томирис в 530 г. до н.э.?', options: ['Кира II', 'Дария I', 'Александра Македонского'], answerIndex: 0 },
    },
  },
  {
    id: 'newton',
    name: { kk: 'Исаак Ньютон', ru: 'Исаак Ньютон' },
    era: { kk: '1643–1727 · Классикалық механика', ru: '1643–1727 · Классическая механика' },
    category: 'world',
    rarity: 'mythic',
    ovr: 97,
    stats: { int: 99, wis: 95, lead: 86, mind: 97 },
    portrait: { kind: 'atlas', atlas: 'world', row: 0, col: 0 },
    perk: { kk: 'Үш заң — жаудың қорғанысын бұзады', ru: 'Три закона движения пробивают щиты противника' },
    lore: {
      kk: 'Бүкіләлемдік тартылыс заңы, динамиканың үш заңы және дифференциалдық есептеудің негізін қалаушы. Физикадағы №1 есім.',
      ru: 'Сформулировал закон всемирного тяготения, три закона динамики и основы матанализа. Главная легенда раздела механики.',
    },
    examQuestion: {
      kk: { q: 'Ньютонның екінші заңы қалай жазылады?', options: ['F = m·a', 'p = m·V', 'E = h·ν'], answerIndex: 0 },
      ru: { q: 'Какая формула выражает второй закон Ньютона?', options: ['F = m·a', 'p = m·V', 'E = h·ν'], answerIndex: 0 },
    },
  },
  {
    id: 'ablai-khan',
    name: { kk: 'Абылай хан', ru: 'Абылай хан' },
    era: { kk: '1771–1781 · Үш жүздің ханы', ru: '1771–1781 · Хан трёх жузов' },
    category: 'khans',
    rarity: 'mythic',
    ovr: 97,
    stats: { int: 95, wis: 97, lead: 98, mind: 96 },
    portrait: { kind: 'atlas', atlas: 'steppe', row: 0, col: 1 },
    perk: { kk: '1771 Түркістан — барлық карталарға +6 OVR аура', ru: '1771 Туркестан — даёт ауру сплочения всему отряду' },
    lore: {
      kk: 'Шын есімі — Әбілмансұр («Сабалақ»). 1771 жылы Түркістанда үш жүздің ханы болып сайланып, Қытай мен Ресей арасында шебер дипломатия жүргізді.',
      ru: 'Настоящее имя — Абильмансур. В 1771 году в Туркестане избран ханом всех трёх жузов; укрепил единство земли в сложную эпоху.',
    },
    examQuestion: {
      kk: { q: 'Абылай ханның шын есімі кім?', options: ['Әбілмансұр', 'Қайып', 'Бөкей'], answerIndex: 0 },
      ru: { q: 'Настоящее имя Абылай хана при рождении?', options: ['Абильмансур', 'Кайып', 'Бокей'], answerIndex: 0 },
    },
  },
  {
    id: 'bukeikhanov',
    name: { kk: 'Әлихан Бөкейхан', ru: 'Алихан Букейханов' },
    era: { kk: '1866–1937 · Алаш көсемі', ru: '1866–1937 · Лидер Алаш-Орды' },
    category: 'alash',
    rarity: 'mythic',
    ovr: 96,
    stats: { int: 97, wis: 96, lead: 98, mind: 95 },
    portrait: { kind: 'atlas', atlas: 'steppe', row: 2, col: 0 },
    perk: { kk: '«Алаш» партиясы — бірінші жүрістен +2 энергия', ru: 'Алаш-Орда 1917 — стартовый импульс для всей команды' },
    lore: {
      kk: '1917 жылы желтоқсанда Орынборда II Жалпықазақ съезінде құрылған «Алаш-Орда» үкіметінің төрағасы, ғалым-энциклопедист.',
      ru: 'Председатель правительства «Алаш-Орда» (создано в декабре 1917 г. на II Всеказахском съезде в Оренбурге), выдающийся учёный и экономист.',
    },
    examQuestion: {
      kk: { q: 'Алаш-Орда үкіметі қай қалада құрылды?', options: ['Орынбор', 'Семей', 'Верный'], answerIndex: 0 },
      ru: { q: 'В каком городе было образовано правительство Алаш-Орда в 1917 году?', options: ['Оренбург', 'Семей', 'Верный'], answerIndex: 0 },
    },
  },
  {
    id: 'satbayev',
    name: { kk: 'Қаныш Сәтбаев', ru: 'Каныш Сатпаев' },
    era: { kk: '1899–1964 · Ғылым академиясы', ru: '1899–1964 · Первый академик КЗ' },
    category: 'scientists',
    rarity: 'mythic',
    ovr: 96,
    stats: { int: 98, wis: 96, lead: 94, mind: 94 },
    portrait: { kind: 'atlas', atlas: 'steppe', row: 2, col: 1 },
    perk: { kk: 'Жезқазған қазынасы — 25% бонус жұлдыз сынығы', ru: 'Металлогения Джезказгана — усиливает мощь защиты' },
    lore: {
      kk: '1946 жылы Қазақ КСР Ғылым академиясының тұңғыш президенті болып сайланған ұлы геолог, Жезқазған мыс кен орнын ашқан ғалым.',
      ru: 'Основатель и первый президент Академии наук Казахской ССР (1946 г.), открывший богатейшее Джезказганское месторождение.',
    },
    examQuestion: {
      kk: { q: 'Қаныш Сәтбаев 1946 жылы қай ұйымның тұңғыш президенті болды?', options: ['ҚазКСР Ғылым академиясы', 'ҚазМУ', 'Одақтас министрлік'], answerIndex: 0 },
      ru: { q: 'Президентом какого учреждения стал К. Сатпаев в 1946 году?', options: ['АН Казахской ССР', 'КазГУ', 'Госплан'], answerIndex: 0 },
    },
  },
  {
    id: 'tesla',
    name: { kk: 'Никола Тесла', ru: 'Никола Тесла' },
    era: { kk: '1856–1943 · Айнымалы ток', ru: '1856–1943 · Переменный ток' },
    category: 'world',
    rarity: 'mythic',
    ovr: 95,
    stats: { int: 98, wis: 93, lead: 88, mind: 96 },
    portrait: { kind: 'atlas', atlas: 'world', row: 0, col: 2 },
    perk: { kk: 'Найзағай доғасы барлық жауға 24 залал тигізеді', ru: 'Электрическая дуга бьёт цепью по отряду соперника' },
    lore: {
      kk: 'Айнымалы ток жүйесін, асинхронды қозғалтқышты және магнит индукциясы бірлігін (Тл — Тесла) сыйлаған гений-инженер.',
      ru: 'Изобретатель систем переменного тока и вращающегося магнитного поля. В его честь названа единица магнитной индукции — Тесла (Тл).',
    },
    examQuestion: {
      kk: { q: 'Тесла (Тл) қай физикалық шаманың өлшем бірлігі?', options: ['Магнит индукциясы', 'Электр кедергісі', 'Сыйымдылық'], answerIndex: 0 },
      ru: { q: 'Единицей какой величины является Тесла (Тл)?', options: ['Магнитная индукция', 'Сопротивление', 'Электроёмкость'], answerIndex: 0 },
    },
  },

  // ── 6 EPIC LEGENDS (OVR 90–94) ──
  {
    id: 'kenesary',
    name: { kk: 'Кенесары Қасымұлы', ru: 'Кенесары Касымов' },
    era: { kk: '1837–1847 · Соңғы хан', ru: '1837–1847 · Последний казахский хан' },
    category: 'khans',
    rarity: 'epic',
    ovr: 94,
    stats: { int: 89, wis: 90, lead: 98, mind: 94 },
    portrait: { kind: 'atlas', atlas: 'steppe', row: 0, col: 2 },
    perk: { kk: '10 жылдық ерлік — критикалық шабуылды күшейтеді', ru: '10-летнее движение — мощный пробивающий удар' },
    lore: {
      kk: '1837–1847 жылдардағы бүкілқазақтық ұлт-азаттық көтерілістің басшысы. 1841 жылы хан болып сайланып, қазақ хандығын қалпына келтірді.',
      ru: 'Руководитель крупнейшего национально-освободительного восстания 1837–1847 гг.; в 1841 году был избран ханом всех трёх жузов.',
    },
    examQuestion: {
      kk: { q: 'Кенесары қай жылы хан болып сайланды?', options: ['1841 ж.', '1837 ж.', '1847 ж.'], answerIndex: 0 },
      ru: { q: 'В каком году Кенесары Касымов был избран ханом?', options: ['1841 г.', '1837 г.', '1847 г.'], answerIndex: 0 },
    },
  },
  {
    id: 'curie',
    name: { kk: 'Мария Склодовская-Кюри', ru: 'Мария Кюри' },
    era: { kk: '1867–1934 · Радиоактивтілік', ru: '1867–1934 · Дважды Нобелевский лауреат' },
    category: 'world',
    rarity: 'epic',
    ovr: 94,
    stats: { int: 97, wis: 95, lead: 88, mind: 95 },
    portrait: { kind: 'atlas', atlas: 'world', row: 1, col: 0 },
    perk: { kk: 'Радий сәулесі команданың HP-сын қалпына келтіреді', ru: 'Энергия радия восстанавливает стойкость отряда' },
    lore: {
      kk: 'Физикадан және химиядан — екі түрлі ғылымнан Нобель сыйлығын алған тарихтағы жалғыз ғалым. Полоний мен радий элементтерін ашты.',
      ru: 'Единственный человек в истории, получивший Нобелевскую премию сразу по двум разным наукам — физике и химии. Открыла полоний и радий.',
    },
    examQuestion: {
      kk: { q: 'Мария Кюри қай элементтерді ашты?', options: ['Полоний мен радий', 'Гелий мен неон', 'Темір мен никель'], answerIndex: 0 },
      ru: { q: 'Какие элементы открыла Мария Кюри?', options: ['Полоний и радий', 'Гелий и неон', 'Кобальт и никель'], answerIndex: 0 },
    },
  },
  {
    id: 'mendeleev',
    name: { kk: 'Дмитрий Менделеев', ru: 'Дмитрий Менделеев' },
    era: { kk: '1869 ж. · Периодтық заң', ru: '1869 г. · Периодическая система' },
    category: 'world',
    rarity: 'epic',
    ovr: 93,
    stats: { int: 96, wis: 94, lead: 86, mind: 93 },
    portrait: { kind: 'atlas', atlas: 'world', row: 1, col: 1 },
    perk: { kk: 'Химиялық жүйе — 18 қорғаныс береді', ru: 'Точная формула таблицы — даёт крепкую защиту' },
    lore: {
      kk: '1869 жылы химиялық элементтердің периодтық жүйесін ашып, әлі табылмаған элементтердің қасиеттерін дәл болжады.',
      ru: 'В 1869 году открыл периодический закон химических элементов и предсказал свойства ещё не открытых элементов.',
    },
    examQuestion: {
      kk: { q: 'Менделеев периодтық заңды қай жылы ашты?', options: ['1869 ж.', '1895 ж.', '1901 ж.'], answerIndex: 0 },
      ru: { q: 'В каком году Менделеев открыл периодический закон?', options: ['1869 г.', '1895 г.', '1901 г.'], answerIndex: 0 },
    },
  },
  {
    id: 'valikhanov',
    name: { kk: 'Шоқан Уәлиханов', ru: 'Чокан Валиханов' },
    era: { kk: '1835–1865 · Қашқария зерттеушісі', ru: '1835–1865 · Просветитель и разведчик' },
    category: 'scientists',
    rarity: 'epic',
    ovr: 92,
    stats: { int: 95, wis: 92, lead: 90, mind: 91 },
    portrait: { kind: 'atlas', atlas: 'steppe', row: 2, col: 2 },
    perk: { kk: 'Қашғар картасы — дәл соққы мүмкіндігін арттырады', ru: 'Экспедиция в Кашгарию — точный критический манёвр' },
    lore: {
      kk: 'Абылай ханның шөбересі, Қашғарияға саяхат жасап «Манас» эпосын алғаш жазып алған ұлы қазақ ғалымы әрі этнографы.',
      ru: 'Правнук Абылай хана, прославленный востоковед, совершивший легендарную экспедицию в Кашгарию и записавший эпос «Манас».',
    },
    examQuestion: {
      kk: { q: 'Шоқан 1858–1859 жж. қай аймаққа атақты сапар шекті?', options: ['Қашқария', 'Сібір', 'Кавказ'], answerIndex: 0 },
      ru: { q: 'Какой труднодоступный регион прославила экспедиция Ч. Валиханова 1858–1859 гг.?', options: ['Кашгария', 'Камчатка', 'Тибет'], answerIndex: 0 },
    },
  },
  {
    id: 'turing',
    name: { kk: 'Алан Тьюринг', ru: 'Алан Тьюринг' },
    era: { kk: '1912–1954 · Информатика атасы', ru: '1912–1954 · Отец информатики и ИИ' },
    category: 'world',
    rarity: 'epic',
    ovr: 92,
    stats: { int: 98, wis: 90, lead: 84, mind: 94 },
    portrait: { kind: 'atlas', atlas: 'world', row: 2, col: 0 },
    perk: { kk: 'Кодты бұзу — қарсыластың келесі жүрісін әлсіретеді', ru: 'Взлом шифра — ослабляет следующую атаку врага' },
    lore: {
      kk: 'Заманауи алгоритмдер мен Тьюринг машинасының авторы, жасанды интеллект тестін (Turing Test) ойлап тапқан математик.',
      ru: 'Создатель математической модели алгоритмов (машина Тьюринга) и знаменитого теста на искусственный интеллект.',
    },
    examQuestion: {
      kk: { q: 'ЖИ санасын тексеруге арналған атақты тест қалай аталады?', options: ['Тьюринг тесті', 'Пифагор тесті', 'Паскаль тесті'], answerIndex: 0 },
      ru: { q: 'Как называется знаменитый тест для проверки искусственного интеллекта?', options: ['Тест Тьюринга', 'Тест Бора', 'Тест Ома'], answerIndex: 0 },
    },
  },
  {
    id: 'shakespeare',
    name: { kk: 'Уильям Шекспир', ru: 'Уильям Шекспир' },
    era: { kk: '1564–1616 · IELTS C2 Идиома шебері', ru: '1564–1616 · Мастер английского слова' },
    category: 'world',
    rarity: 'epic',
    ovr: 90,
    stats: { int: 91, wis: 94, lead: 86, mind: 95 },
    portrait: { kind: 'atlas', atlas: 'world', row: 1, col: 2 },
    perk: { kk: '«Break the ice» — 1500+ жаңа сөз бен идиома сыйлады', ru: 'Ввёл в английский сотни идиом IELTS/SAT (+15% WIS)' },
    lore: {
      kk: 'Ағылшын тіліне «break the ice», «wild-goose chase», «heart of gold» сияқты жүздеген идиома енгізген ұлы драматург.',
      ru: 'Подарил английскому языку сотни выражений, которые до сих пор обожают экзаменаторы IELTS и SAT.',
    },
    examQuestion: {
      kk: { q: '«Break the ice» идиомасының мағынасы?', options: ['Сөйлесуді жеңіл бастау', 'Мұз жару', 'Достықты бұзу'], answerIndex: 0 },
      ru: { q: 'Что означает идиома «Break the ice»?', options: ['Разрядить обстановку / начать общение', 'Сломать план', 'Уйти домой'], answerIndex: 0 },
    },
  },

  // ── 6 RARE LEGENDS (OVR 85–89) — including all 4 real archaeological reconstructions ──
  {
    id: 'kerey-khan',
    name: { kk: 'Керей хан', ru: 'Керей хан' },
    era: { kk: '1465–1473 · Тұңғыш хан', ru: '1465–1473 · Первый казахский хан' },
    category: 'khans',
    rarity: 'rare',
    ovr: 89,
    stats: { int: 86, wis: 89, lead: 93, mind: 88 },
    portrait: { kind: 'image', src: '/history-media/kerey-reconstruction-480.webp' },
    perk: { kk: 'Қозыбасы іргетасы — сенімді бастау қалқаны', ru: 'Основатель Казахского ханства (1465) — крепкий старт' },
    lore: {
      kk: '1465 жылы Жәнібекпен бірге Шу мен Талас бойындағы Қозыбасыда Қазақ хандығының іргесін қалаған тұңғыш хан.',
      ru: 'В 1465 году вместе с Жанибеком основал Казахское ханство в междуречье Шу и Таласа (местность Козыбасы).',
    },
    examQuestion: {
      kk: { q: 'Қазақ хандығы қай жылы құрылды?', options: ['1465 ж.', '1511 ж.', '1395 ж.'], answerIndex: 0 },
      ru: { q: 'В каком году было основано Казахское ханство?', options: ['1465 г.', '1511 г.', '1395 г.'], answerIndex: 0 },
    },
  },
  {
    id: 'janibek-khan',
    name: { kk: 'Жәнібек хан', ru: 'Жанибек хан' },
    era: { kk: '1465–1480 · Негізін қалаушы', ru: '1465–1480 · Сооснователь ханства' },
    category: 'khans',
    rarity: 'rare',
    ovr: 89,
    stats: { int: 88, wis: 90, lead: 91, mind: 87 },
    portrait: { kind: 'image', src: '/history-media/janibek-reconstruction-480.webp' },
    perk: { kk: 'Шу-Талас қолдауы — шабуыл мен қорғаныс теңгерімі', ru: 'Союзник Керея — сбалансированный урон и броня' },
    lore: {
      kk: 'Әз-Жәнібек — Әбілқайыр хандығынан бөлініп, Жетісуда Есенбұға ханмен келісімге келіп Қазақ хандығын құрған тұлға.',
      ru: 'Сооснователь Казахского ханства; получил земли Западного Жетысу по договору с могульским ханом Есен-Букой.',
    },
    examQuestion: {
      kk: { q: 'Моғолстанның қай ханы Керей мен Жәнібекке жер берді?', options: ['Есенбұға', 'Тоғылық Темір', 'Шағатай'], answerIndex: 0 },
      ru: { q: 'Какой хан Могулистана выделил земли Керею и Жанибеку?', options: ['Есен-Бука', 'Тоглук-Тимур', 'Тимур'], answerIndex: 0 },
    },
  },
  {
    id: 'golden-man',
    name: { kk: 'Алтын Адам (Есік қорғаны)', ru: 'Золотой человек (Иссык)' },
    era: { kk: 'б.з.б. V–IV ғғ. · Сақ жауынгері', ru: 'V–IV вв. до н.э. · Сакский воин' },
    category: 'khans',
    rarity: 'rare',
    ovr: 88,
    stats: { int: 84, wis: 86, lead: 91, mind: 89 },
    portrait: { kind: 'image', src: '/history-media/batch_a_gold.webp' },
    perk: { kk: '4000 алтын әшекей — жау соққысының жартысын тоқтатады', ru: 'Золотые доспехи Саков — надёжный щит команды' },
    lore: {
      kk: '1969 жылы Кемал Ақышев Есік қорғанынан тапқан сақ жауынгері. Күміс тостағанда 26 таңбалы жазу сақталған.',
      ru: 'Найден в 1969 году археологом Кемалем Акишевым в кургане Иссык (Жетысу). Рядом обнаружена серебряная чаша с 26 знаками.',
    },
    examQuestion: {
      kk: { q: 'Есік қорғанынан Алтын адамды кім тапты?', options: ['Кемал Ақышев', 'Әлкей Марғұлан', 'Карл Байпақов'], answerIndex: 0 },
      ru: { q: 'Кто открыл Золотого человека в Иссыкском кургане (1969)?', options: ['Кемаль Акишев', 'Алькей Маргулан', 'Лев Гумилёв'], answerIndex: 0 },
    },
  },
  {
    id: 'kultegin',
    name: { kk: 'Күлтегін (Түрік қағанаты)', ru: 'Культегин (Тюркский каганат)' },
    era: { kk: '684–731 · Орхон жазбасы', ru: '684–731 · Орхонские письмена' },
    category: 'khans',
    rarity: 'rare',
    ovr: 87,
    stats: { int: 85, wis: 88, lead: 90, mind: 86 },
    portrait: { kind: 'image', src: '/history-media/bc_kultegin_copy.webp' },
    perk: { kk: 'Тасқа қашалған ерлік — тұрақты шабуыл', ru: 'Руны Орхона — уверенная атака каждый ход' },
    lore: {
      kk: 'Екінші Түрік қағанатының даңқты қолбасшысы. Орхон-Енисей тас жазбаларының («Күлтегін» жыры) бас кейіпкері.',
      ru: 'Прославленный полководец Второго Тюркского каганата; в его честь высечена знаменитая руническая стела Орхона.',
    },
    examQuestion: {
      kk: { q: '«Күлтегін» ескерткіші қай жазумен жазылған?', options: ['Орхон-Енисей рунасы', 'Араб жазуы', 'Латын'], answerIndex: 0 },
      ru: { q: 'Каким письмом высечена надпись на стеле Культегина?', options: ['Орхоно-енисейские руны', 'Арабская вязь', 'Кириллица'], answerIndex: 0 },
    },
  },
  {
    id: 'pythagoras',
    name: { kk: 'Пифагор', ru: 'Пифагор Самосский' },
    era: { kk: 'б.з.б. VI ғ. · Геометрия негізі', ru: 'VI в. до н.э. · Теорема прямоугольных треугольников' },
    category: 'world',
    rarity: 'rare',
    ovr: 86,
    stats: { int: 92, wis: 87, lead: 80, mind: 88 },
    portrait: { kind: 'atlas', atlas: 'world', row: 2, col: 2 },
    perk: { kk: 'a² + b² = c² — дәл геометриялық соққы', ru: 'a² + b² = c² — точный расчётный удар' },
    lore: {
      kk: 'Тікбұрышты үшбұрыш теоремасының авторы — ЕНТ геометрия есептерінің 80%-ы осы формуладан басталады.',
      ru: 'Теорема Пифагора лежит в основе огромной доли задач по планиметрии и стереометрии на ЕНТ.',
    },
    examQuestion: {
      kk: { q: 'Катеттері 6 және 8 болатын үшбұрыштың гипотенузасы нешеге тең?', options: ['10', '14', '12'], answerIndex: 0 },
      ru: { q: 'Чему равна гипотенуза прямоугольного треугольника с катетами 6 и 8?', options: ['10', '14', '12'], answerIndex: 0 },
    },
  },
  {
    id: 'darwin',
    name: { kk: 'Чарльз Дарвин', ru: 'Чарльз Дарвин' },
    era: { kk: '1809–1882 · Эволюция теориясы', ru: '1809–1882 · Естественный отбор' },
    category: 'world',
    rarity: 'rare',
    ovr: 85,
    stats: { int: 90, wis: 89, lead: 82, mind: 86 },
    portrait: { kind: 'atlas', atlas: 'world', row: 2, col: 1 },
    perk: { kk: 'Табиғи сұрыпталу — раунд сайын күш қосады', ru: 'Эволюция — каждый раунд усиливает атаку отряда' },
    lore: {
      kk: 'Табиғи сұрыпталу арқылы түрлердің эволюциялық дамуын дәлелдеген ағылшын натуралисі (Биология ЕНТ-да міндетті).',
      ru: 'Создатель эволюционной теории естественного отбора — базовый вопрос биологии на ЕНТ.',
    },
    examQuestion: {
      kk: { q: 'Дарвин бойынша эволюцияның негізгі қозғаушы күші не?', options: ['Табиғи сұрыпталу', 'Мутация ғана', 'Климаттың бірден өзгеруі'], answerIndex: 0 },
      ru: { q: 'Что, по Дарвину, является главной движущей силой эволюции?', options: ['Естественный отбор', 'Только дрейф генов', 'Случайный рост'], answerIndex: 0 },
    },
  },
];

/** Seeded deterministic PRNG (Mulberry32) so simulations and shuffles are reproducible. */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Unbiased Fisher-Yates shuffle using inclusive 0..i range. */
export function shuffleFisherYates<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function pickRarityWithPity(
  tier: LegendPackTier,
  pityToMythic: number,
  pityToGalactic: number,
  rng: () => number,
): LegendRarity {
  if (pityToGalactic + 1 >= GALACTIC_PITY_LIMIT) return 'galactic';
  if (pityToMythic + 1 >= MYTHIC_PITY_LIMIT) return rng() < 0.08 ? 'galactic' : 'mythic';

  const w = RARITY_WEIGHTS[tier];
  const r = rng();
  if (r < w.galactic) return 'galactic';
  if (r < w.galactic + w.mythic) return 'mythic';
  if (r < w.galactic + w.mythic + w.epic) return 'epic';
  return 'rare';
}

export function rollBoosterPack(
  tier: LegendPackTier,
  store: LegendCollectionStore,
  rng: () => number = Math.random,
): { pulled: LegendCard[]; nextStore: LegendCollectionStore; topRarity: LegendRarity } {
  let pityM = store.pityToMythic;
  let pityG = store.pityToGalactic;
  const pulled: LegendCard[] = [];

  for (let slot = 0; slot < 5; slot++) {
    let rarity = pickRarityWithPity(tier, pityM, pityG, rng);
    // Guarantee at least 1 Epic+ in slot 5 (or Mythic+ in vip_mythic)
    if (slot === 4) {
      const hasHigh = pulled.some((c) => c.rarity === 'epic' || c.rarity === 'mythic' || c.rarity === 'galactic');
      if (tier === 'vip_mythic' && !pulled.some((c) => c.rarity === 'mythic' || c.rarity === 'galactic')) {
        rarity = rng() < 0.08 ? 'galactic' : 'mythic';
      } else if (!hasHigh && rarity === 'rare') {
        rarity = 'epic';
      }
    }

    if (rarity === 'galactic') {
      pityG = 0;
      pityM = 0;
    } else if (rarity === 'mythic') {
      pityM = 0;
      pityG += 1;
    } else {
      pityM += 1;
      pityG += 1;
    }

    const pool = LEGENDS_CATALOG.filter((c) => c.rarity === rarity);
    const chosen = pool[Math.floor(rng() * pool.length)] || LEGENDS_CATALOG[0];
    pulled.push(chosen);
  }

  const nextOwned: Record<string, OwnedLegendState> = { ...store.owned };
  const nowIso = new Date().toISOString();
  for (const card of pulled) {
    const prev = nextOwned[card.id];
    nextOwned[card.id] = prev
      ? { ...prev, copies: prev.copies + 1 }
      : { copies: 1, stars: 1, obtainedAt: nowIso };
  }

  // Auto-pin top 3 if showcase still empty
  let showcaseIds = [...store.showcaseIds];
  if (showcaseIds.length < 3) {
    const sortedOwnedIds = Object.keys(nextOwned).sort((a, b) => {
      const ca = LEGENDS_CATALOG.find((x) => x.id === a)?.ovr ?? 0;
      const cb = LEGENDS_CATALOG.find((x) => x.id === b)?.ovr ?? 0;
      return cb - ca;
    });
    for (const id of sortedOwnedIds) {
      if (showcaseIds.length >= 3) break;
      if (!showcaseIds.includes(id)) showcaseIds.push(id);
    }
  }

  const rankWeight: Record<LegendRarity, number> = { rare: 1, epic: 2, mythic: 3, galactic: 4 };
  const topRarity = pulled.reduce<LegendRarity>(
    (best, c) => (rankWeight[c.rarity] > rankWeight[best] ? c.rarity : best),
    'rare',
  );

  return {
    pulled,
    topRarity,
    nextStore: {
      ...store,
      owned: nextOwned,
      pityToMythic: pityM,
      pityToGalactic: pityG,
      totalOpened: store.totalOpened + 1,
      showcaseIds,
    },
  };
}

export const defaultStore = (): LegendCollectionStore => ({
  owned: {},
  pityToMythic: 0,
  pityToGalactic: 0,
  totalOpened: 0,
  showcaseIds: [],
  claimedMilestones: [],
  lastDailyDay: '',
});

const storageKey = (uid?: string) => `ubt_legends_store_v1_${uid || 'guest'}`;

export function loadLegendStore(uid?: string): LegendCollectionStore {
  if (typeof window === 'undefined') return defaultStore();
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return defaultStore();
    const parsed = JSON.parse(raw);
    return { ...defaultStore(), ...parsed };
  } catch {
    return defaultStore();
  }
}

export function saveLegendStore(uid: string | undefined, store: LegendCollectionStore): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(store));
  } catch {}
}

/** Unlocks the exclusive 5-star OVR 100 Founder's Birthday Galactic Card in the student's collection. */
export function grantFounderBirthdayLegend(uid?: string): void {
  const store = loadLegendStore(uid);
  const existing = store.owned['founder-birthday-2026'];
  const nextOwned = {
    ...store.owned,
    'founder-birthday-2026': {
      copies: (existing?.copies || 0) + 1,
      stars: 5,
      obtainedAt: existing?.obtainedAt || new Date().toISOString(),
    },
  };
  const nextShowcase = store.showcaseIds.includes('founder-birthday-2026')
    ? store.showcaseIds
    : ['founder-birthday-2026', ...store.showcaseIds].slice(0, 3);
  saveLegendStore(uid, { ...store, owned: nextOwned, showcaseIds: nextShowcase });
}

export function computeAvailablePacks(opts: {
  store: LegendCollectionStore;
  todayStr: string;
  streak: number;
  totalQuestions: number;
  pro: boolean;
}): { id: string; tier: LegendPackTier; labelKk: string; labelRu: string }[] {
  const { store, todayStr, streak, totalQuestions, pro } = opts;
  const unclaimed: { id: string; tier: LegendPackTier; labelKk: string; labelRu: string }[] = [];
  const claimed = new Set(store.claimedMilestones);

  if (!claimed.has('starter-1')) unclaimed.push({ id: 'starter-1', tier: 'starter', labelKk: 'Бастаушы пак #1', labelRu: 'Стартовый пак #1' });
  if (!claimed.has('starter-2')) unclaimed.push({ id: 'starter-2', tier: 'starter', labelKk: 'Бастаушы пак #2', labelRu: 'Стартовый пак #2' });

  if (!claimed.has(`daily-${todayStr}`)) {
    unclaimed.push({
      id: `daily-${todayStr}`,
      tier: pro ? 'vip_mythic' : 'daily',
      labelKk: pro ? 'Күнделікті Pro Мифтік пак' : 'Күнделікті тегін пак',
      labelRu: pro ? 'Ежедневный VIP Мифик пак' : 'Ежедневный бесплатный пак',
    });
  }
  if (pro && !claimed.has(`pro-bonus-${todayStr}`)) {
    unclaimed.push({
      id: `pro-bonus-${todayStr}`,
      tier: 'vip_mythic',
      labelKk: 'VIP Pro Бонус-пак (3% Galactic)',
      labelRu: 'VIP Pro Бонус-пак (3% Galactic)',
    });
  }

  for (const s of [3, 7, 14, 30]) {
    if (streak >= s && !claimed.has(`streak-${s}`)) {
      unclaimed.push({
        id: `streak-${s}`,
        tier: s >= 7 ? 'vip_mythic' : 'daily',
        labelKk: `🔥 ${s} күн стрик сыйлығы`,
        labelRu: `🔥 Пак за стрик ${s} дн.`,
      });
    }
  }

  const qTier = Math.floor(totalQuestions / 20) * 20;
  if (qTier >= 20 && !claimed.has(`questions-${qTier}`)) {
    unclaimed.push({
      id: `questions-${qTier}`,
      tier: qTier >= 100 ? 'vip_mythic' : 'daily',
      labelKk: `🎯 ${qTier} сұрақ шешкенің үшін`,
      labelRu: `🎯 Награда за ${qTier} решённых вопросов`,
    });
  }

  return unclaimed;
}

/* ────────────────────── 3v3 Legend Clash Engine ────────────────────── */

export interface ClashUnit {
  card: LegendCard;
  hp: number;
  maxHp: number;
  shield: number;
}

export interface ClashState {
  player: ClashUnit[];
  enemy: ClashUnit[];
  energy: number;
  turn: number;
  winner: 'player' | 'enemy' | null;
  log: string[];
}

export function createClashMatch(playerCards: LegendCard[], seed = Date.now()): ClashState {
  const rng = createSeededRng(seed);
  const pickedPlayer = playerCards.slice(0, 3);
  const enemyPool = shuffleFisherYates(LEGENDS_CATALOG, rng).slice(0, 3);

  const toUnit = (card: LegendCard): ClashUnit => {
    const maxHp = 90 + Math.round((card.ovr - 80) * 4);
    return { card, hp: maxHp, maxHp, shield: 0 };
  };

  return {
    player: pickedPlayer.map(toUnit),
    enemy: enemyPool.map(toUnit),
    energy: 3,
    turn: 1,
    winner: null,
    log: ['⚔️ 3v3 Битва Легенд началась!'],
  };
}

export function resolveClashAction(
  state: ClashState,
  action: 'attack' | 'shield' | 'ultimate' | 'endTurn',
  unitIndex = 0,
  quizBonus = false,
): ClashState {
  if (state.winner) return state;
  const player = state.player.map((u) => ({ ...u }));
  const enemy = state.enemy.map((u) => ({ ...u }));
  let energy = state.energy;
  let turn = state.turn;
  const log = [...state.log];

  const firstAliveEnemy = enemy.findIndex((u) => u.hp > 0);
  const actor = player[unitIndex]?.hp > 0 ? player[unitIndex] : player.find((u) => u.hp > 0);

  if (action === 'attack' && energy >= 1 && actor && firstAliveEnemy >= 0) {
    energy -= 1;
    const target = enemy[firstAliveEnemy];
    const dmg = Math.round(actor.card.stats.int * 0.34);
    const blocked = Math.min(target.shield, dmg);
    target.shield -= blocked;
    target.hp = Math.max(0, target.hp - (dmg - blocked));
    log.unshift(`⚡ ${actor.card.name.ru} бьёт ${target.card.name.ru} на ${dmg} урона!`);
  } else if (action === 'shield' && energy >= 1 && actor) {
    energy -= 1;
    const gain = Math.round(actor.card.stats.wis * 0.32);
    actor.shield += gain;
    log.unshift(`🛡️ ${actor.card.name.ru} поднимает щит +${gain}.`);
  } else if (action === 'ultimate' && energy >= 2 && actor && firstAliveEnemy >= 0) {
    energy -= 2;
    const mult = quizBonus ? 1.5 : 1.0;
    const dmg = Math.round(actor.card.stats.lead * 0.56 * mult);
    const target = enemy[firstAliveEnemy];
    const blocked = Math.min(target.shield, dmg);
    target.shield -= blocked;
    target.hp = Math.max(0, target.hp - (dmg - blocked));
    log.unshift(`🌟 УЛЬТА! ${actor.card.name.ru}${quizBonus ? ' (x1.5 Бонус ЕНТ!)' : ''} наносит ${dmg}!`);
  }

  if (enemy.every((u) => u.hp <= 0)) {
    return { player, enemy, energy, turn, winner: 'player', log: ['🏆 ПОБЕДА ОТРЯДА!', ...log.slice(0, 6)] };
  }

  // Auto end turn if endTurn clicked OR energy reaches 0
  if (action === 'endTurn' || energy <= 0) {
    const aliveEnemy = enemy.find((u) => u.hp > 0);
    const alivePlayerIdx = player.findIndex((u) => u.hp > 0);
    if (aliveEnemy && alivePlayerIdx >= 0) {
      const target = player[alivePlayerIdx];
      const eDmg = Math.round(aliveEnemy.card.stats.int * 0.29);
      const blocked = Math.min(target.shield, eDmg);
      target.shield -= blocked;
      target.hp = Math.max(0, target.hp - (eDmg - blocked));
      log.unshift(`🔥 ${aliveEnemy.card.name.ru} контратакует ${target.card.name.ru} на ${eDmg}!`);
    }
    energy = 3;
    turn += 1;
    if (player.every((u) => u.hp <= 0)) {
      return { player, enemy, energy, turn, winner: 'enemy', log: ['💀 Враг одолел отряд — усиль звёзды!', ...log.slice(0, 6)] };
    }
  }

  return { player, enemy, energy, turn, winner: null, log: log.slice(0, 7) };
}
