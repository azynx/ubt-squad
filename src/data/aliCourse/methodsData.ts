import { StudyMethod } from './types';

export const studyMethods: StudyMethod[] = [
  {
    id: 'harvard_case',
    title: 'Гарвард Кейс Әдісі',
    subtitle: 'Harvard Case Method',
    category: 'university',
    icon: '🏛️',
    badge: 'HARVARD',
    description: 'Тарихи фактілерді құр жаттамай, өзіңді сол оқиғаның ортасындағы шешім қабылдаушы тұлғаның орнына қойып талдау. «Мен Кир шапқыншылығы кезінде Томирис болсам, қалай әрекет етер едім?» деген сияқты.',
    howToUseInAliCourse: 'Әр параграфты оқығанда, тарихи тұлғалардың қабылдаған шешімінің себеп-салдарын өзің талдап, конспект соңындағы сұрақтарға стратегиялық көзбен қара.',
    toolType: 'feynman_guide'
  },
  {
    id: 'oxford_tutorial',
    title: 'Оксфорд Тьюториал & Дебат',
    subtitle: 'Oxford Tutorial System',
    category: 'university',
    icon: '🎓',
    badge: 'OXFORD',
    description: 'Оқыған материалын жеке профессорға немесе оқу досына қорғау, қарсы дәлел келтіру арқылы сын тұрғысынан ұғыну. Әлсіз тұстар бірден ашылады.',
    howToUseInAliCourse: 'Сквад мүшелерімен немесе курстағы Фейнман бөліміне дайындықта тақырып бойынша қарсы сұрақтар құрастырып, дәлелдер келтір.',
    toolType: 'feynman_guide'
  },
  {
    id: 'chinese_deep_focus',
    title: 'Қытайлық ГаоКао Фокусы',
    subtitle: 'GaoKao Deep Concentration',
    category: 'productivity',
    icon: '🐉',
    badge: 'FOCUS',
    description: 'Қытайдағы ГаоКао емтиханына дайындалушылар қолданатын 100% алаңдамау жүйесі: телефон мен хабарламаларды өшіріп, 50 минут бойы тек бір ғана материалды талдау.',
    howToUseInAliCourse: 'Курстың бір параграфын бастағанда толық экран режимін қосып, 50 минуттық үзіліссіз цикл жаса.',
    toolType: 'pomodoro'
  },
  {
    id: 'feynman_technique',
    title: 'Фейнман әдісі',
    subtitle: 'The Feynman Technique',
    category: 'cognitive',
    icon: '🧠',
    badge: 'NOBEL',
    description: 'Күрделі тақырыпты 10 жасар балаға түсіндіргендей, ешқандай түсініксіз күрделі терминдерсіз қарапайым тілмен айтып беру. Егер түсіндіре алмасаң — демек толық ұқпағансың.',
    howToUseInAliCourse: 'Курстағы әрбір деңгейдің «🗣 Фейнман тапсырмасы» бөлімінде өз сөзіңмен мәтін жаз. AI оны тексеріп, ұпай қояды.',
    toolType: 'feynman_guide'
  },
  {
    id: 'pomodoro_technique',
    title: 'Помодоро жүйесі (25/5)',
    subtitle: 'Pomodoro Technique',
    category: 'productivity',
    icon: '⏱️',
    badge: 'TIME',
    description: '25 минут толық зейін қойып оқып, 5 минут тынығу. 4 циклден кейін 20–30 минут ұзақ демалыс алу. Мидың шаршауын болдырмай, нейропластиканы арттырады.',
    howToUseInAliCourse: 'Төмендегі интерактивті таймерді іске қосып, 25 минут ішінде 1 параграфтың конспектісі мен флэш-карталарын аяқта.',
    toolType: 'pomodoro'
  },
  {
    id: 'spaced_repetition',
    title: 'Интервалды қайталау (Spaced Repetition)',
    subtitle: 'Ebbinghaus Forgetting Curve',
    category: 'memory',
    icon: '📈',
    badge: 'MEMORY',
    description: 'Эббингауздың ұмыту қисығына қарсы тұру үшін ақпаратты белгілі бір аралықтармен (1-күн, 3-күн, 7-күн, 14-күн, 30-күн) қайта қарау. Бұл мәліметті ұзақ мерзімді жадыға бекітеді.',
    howToUseInAliCourse: '«Қателер банкі» бұл жүйеге толық бейімделген: қателескен сұрақтарың дәл осы интервалдар бойынша автоматты қайта шығып отырады.',
    toolType: 'spaced_calc'
  },
  {
    id: 'active_recall',
    title: 'Белсенді еске түсіру (Active Recall)',
    subtitle: 'Active Retrieval Practice',
    category: 'cognitive',
    icon: '⚡',
    badge: 'CORE',
    description: 'Материалды көзбен оқып шығу — жай ғана тану әсерін береді. Нағыз оқу — сұрақты оқып, жауабын парақты жауып тұрып мидан күш салып іздеп табу.',
    howToUseInAliCourse: 'Курстағы флэш-карталарды аудармас бұрын алдымен жауапты өз ойыңнан 3 секунд ішінде дауыстап айтып көр.',
    toolType: 'active_recall'
  },
  {
    id: 'interleaving',
    title: 'Интерливинг (Араластырып оқу)',
    subtitle: 'Interleaved Practice',
    category: 'cognitive',
    icon: '🔀',
    badge: 'AGILITY',
    description: 'Бір ғана тақырыпты үздіксіз қайталай бермей, әртүрлі дәуірлер мен пәндерді араластырып шешу. Мысалы: 10 сұрақ қола дәуірі, 10 сұрақ сақтар, 5 есеп матсауаттылық.',
    howToUseInAliCourse: 'Бір деңгейді өтіп болған соң, алдыңғы өткен параграфтардың сұрақтарымен араластырып тест тапсыр.',
    toolType: 'interleaving_planner'
  },
  {
    id: 'sq3r_method',
    title: 'SQ3R Оқу жүйесі',
    subtitle: 'Survey, Question, Read, Recite, Review',
    category: 'university',
    icon: '📖',
    badge: 'STUDY',
    description: '1. Шолу (Survey) → 2. Сұрақ қою (Question) → 3. Мұқият оқу (Read) → 4. Қайталап айту (Recite) → 5. Қайта шолу (Review). Оқулықты терең меңгерудің классикалық форматы.',
    howToUseInAliCourse: 'Параграфты ашқанда алдымен тақырыбы мен сұрақтарын бір шолып шығып (Survey), содан кейін ғана конспектіге кіріс.',
    toolType: 'sq3r_checker'
  },
  {
    id: 'blurting_technique',
    title: 'Блертинг әдісі (Blurting)',
    subtitle: 'Brain Dump Under Time Limit',
    category: 'memory',
    icon: '📝',
    badge: 'BLURT',
    description: 'Тақырыпты оқып болған соң барлық кітапты жауып, бос ақ қағазға немесе экранға есіңде қалған барлық даталарды, есімдерді, терминдерді 3 минут ішінде жазып тастау.',
    howToUseInAliCourse: 'Төмендегі интерактивті блертинг алаңына параграф бойынша есіңде қалған деректерді 2 минутта жазып жаттық.',
    toolType: 'blurting'
  },
  {
    id: 'mind_mapping',
    title: 'Интеллект-карта (Mind Mapping)',
    subtitle: 'Tony Buzan Concept Maps',
    category: 'memory',
    icon: '🗺️',
    badge: 'VISUAL',
    description: 'Орталыққа негізгі тақырыпты (мысалы, Сақтар) қойып, одан бұтақтар ретінде: жазба деректер, топтары, археология, өнері деп бөлшектеп сызу.',
    howToUseInAliCourse: 'Әр тақырыптың басты фактілерін блок-сызба түрінде көз алдыңа елестетіп, сызбалық байланыстарды жаттап ал.',
    toolType: 'mindmap_tips'
  },
  {
    id: 'cornell_notes',
    title: 'Корнелл жазбалар жүйесі',
    subtitle: 'Cornell Note Taking',
    category: 'university',
    icon: '📋',
    badge: 'CORNELL',
    description: 'Парақты үш бөлікке бөлу: оң жағы — негізгі конспект, сол жағы — түйінді сөздер мен сұрақтар (Cues), төменгі бөлігі — 2-3 сөйлемдік қорытынды (Summary).',
    howToUseInAliCourse: 'Курстың конспектісін осы құрылым бойынша қарап, түйінді сөздерді флэш-карта түрінде жадыңа сақта.',
    toolType: 'cornell'
  },
  {
    id: 'dual_coding',
    title: 'Қос кодтау теориясы (Dual Coding)',
    subtitle: 'Paivio Verbal & Visual Coding',
    category: 'cognitive',
    icon: '👁️',
    badge: 'DUAL',
    description: 'Мәтіндік ақпаратты (жылдар, терминдер) көрнекі визуалды белгілермен (карталар, пиктограммалар, түстер) байланыстырып қабылдау арқылы есте сақтауды 2 есе арттыру.',
    howToUseInAliCourse: 'Курстағы әр ошақтың (Маргуш, Соғды, Шаш) жанындағы карталық координаттары мен белгілерін бірге жатта.',
    toolType: 'active_recall'
  },
  {
    id: 'pareto_principle',
    title: 'Парето қағидасы 80/20',
    subtitle: 'The 80/20 Rule in Testing',
    category: 'productivity',
    icon: '🎯',
    badge: '80/20',
    description: 'ҰБТ тесттерінде сұрақтардың 80%-ы тарих оқулығындағы негізгі 20% түйінді даталар мен тұжырымдардан келеді. Барлық ұсақ-түйекке уақыт құртпай, алтын өзекке ден қой.',
    howToUseInAliCourse: 'Біздің конспектілерде қарамен ерекшеленген даталар мен адам есімдері — дәл осы 20% алтын өзек!',
    toolType: 'pareto_selector'
  },
  {
    id: 'sleep_memory_consolidation',
    title: 'Ұйқы және жадыны бекіту',
    subtitle: 'Sleep Consolidation & Brain Wave',
    category: 'memory',
    icon: '🌙',
    badge: 'RECOVERY',
    description: 'Жатталған ақпарат күндіз қысқа мерзімді гиппокампта сақталады. Ұйқы кезінде (әсіресе REM фазасында) ол ұзақ мерзімді ми қабығына қайта жазылады. Ұйқысыз жаттау — босқа уақыт құрту.',
    howToUseInAliCourse: 'Кешкісін жатар алдында 15 минут Али курсының флэш-карталарын шолып шығып, 7-8 сағат тынық ұйықтаңыз.',
    toolType: 'spaced_calc'
  }
];
