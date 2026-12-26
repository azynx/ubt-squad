import type { Bi } from '../types';

export interface ParaphraseUpgrade {
  id: string;
  category: 'opinion' | 'cause' | 'trends' | 'contrast' | 'problems' | 'academic';
  band5: string;
  band7: string;
  band9: string;
  example: string;
  ru: string;
  kk: string;
  free?: boolean;
}

export interface WritingBlueprint {
  id: string;
  task: 1 | 2;
  title: Bi;
  when: Bi;
  free?: boolean;
  steps: Array<{ label: string; tip: Bi; starter: string }>;
  sample: string;
}

export interface SpeakingBooster {
  id: string;
  group: 'buying-time' | 'opinions' | 'idioms' | 'part3-depth';
  phrase: string;
  ru: string;
  kk: string;
  example: string;
  band: '7.5+' | '8.0+' | '8.5+';
  free?: boolean;
}

export interface ExamTrap {
  id: string;
  skill: 'listening' | 'reading' | 'writing' | 'speaking';
  title: Bi;
  wrong: string;
  right: string;
  why: Bi;
  free?: boolean;
}

export const PARAPHRASE_UPGRADES: ParaphraseUpgrade[] = [
  // ---- opinion (6) ----
  {
    id: 'up-op-1', category: 'opinion', free: true,
    band5: 'I think that...',
    band7: 'In my view, it is clear that...',
    band9: 'There is a compelling case to be made that...',
    example: 'There is a compelling case to be made that early financial education prevents lifelong debt.',
    ru: 'Есть убедительные основания полагать, что...',
    kk: 'Осы пікірді қолдайтын салмақты дәлелдер бар...',
  },
  {
    id: 'up-op-2', category: 'opinion', free: true,
    band5: 'I strongly agree with this.',
    band7: 'I firmly support this perspective.',
    band9: 'I fully endorse this standpoint on economic and social grounds.',
    example: 'I fully endorse this standpoint on both public health and environmental grounds.',
    ru: 'Я полностью поддерживаю эту позицию с экономической и социальной точек зрения.',
    kk: 'Бұл көзқарасты экономикалық және әлеуметтік негізде толық қолдаймын.',
  },
  {
    id: 'up-op-3', category: 'opinion',
    band5: 'Many people believe...',
    band7: 'It is widely believed that...',
    band9: 'A prevailing assumption among policymakers is that...',
    example: 'A prevailing assumption among urban planners is that wider roads reduce delays.',
    ru: 'Преобладающее убеждение среди специалистов заключается в том, что...',
    kk: 'Мамандар арасындағы басым пікір бойынша...',
  },
  {
    id: 'up-op-4', category: 'opinion',
    band5: 'This idea is completely wrong.',
    band7: 'This argument appears unconvincing.',
    band9: 'Such a view overlooks a critical body of empirical evidence.',
    example: 'Such a narrow view overlooks compelling evidence on preventive healthcare.',
    ru: 'Подобный взгляд упускает из виду важную доказательную базу.',
    kk: 'Мұндай көзқарас маңызды дәлелді деректерді ескермейді.',
  },
  {
    id: 'up-op-5', category: 'opinion',
    band5: 'Both sides are partly right.',
    band7: 'There are valid arguments on both sides.',
    band9: 'While both positions carry merit, the long-term benefits tip the balance.',
    example: 'While both positions carry merit, long-term literacy gains clearly tip the balance.',
    ru: 'Хотя обе позиции имеют смысл, долгосрочные плюсы перевешивают.',
    kk: 'Екі ұстанымның да жөні бар, дегенмен ұзақ мерзімді пайдасы басым түседі.',
  },
  {
    id: 'up-op-6', category: 'opinion',
    band5: 'It is very important to...',
    band7: 'It is crucial to...',
    band9: 'It is of paramount importance that governments prioritise...',
    example: 'It is of paramount importance that municipalities safeguard clean drinking water.',
    ru: 'Крайне важно, чтобы власти ставили в приоритет...',
    kk: 'Биліктің бұл мәселені басымдыққа алуы аса маңызды.',
  },

  // ---- cause (6) ----
  {
    id: 'up-ca-1', category: 'cause', free: true,
    band5: 'This happens because of...',
    band7: 'This occurs largely due to...',
    band9: 'This trend is predominantly driven by...',
    example: 'Youth migration to megacities is predominantly driven by scarce regional employment.',
    ru: 'Эта тенденция в основном обусловлена...',
    kk: 'Бұл үрдістің негізгі қозғаушы күші — ...',
  },
  {
    id: 'up-ca-2', category: 'cause', free: true,
    band5: 'It creates many problems.',
    band7: 'It gives rise to serious issues.',
    band9: 'It precipitates far-reaching unintended consequences.',
    example: 'Unchecked suburban sprawl precipitates far-reaching ecological consequences.',
    ru: 'Это влечёт за собой далеко идущие непредвиденные последствия.',
    kk: 'Бұл алысқа баратын күтпеген салдарға әкеп соғады.',
  },
  {
    id: 'up-ca-3', category: 'cause',
    band5: 'This makes the problem worse.',
    band7: 'This worsens the existing situation.',
    band9: 'This further exacerbates an already acute strain on...',
    example: 'Shortage of affordable housing further exacerbates financial pressure on families.',
    ru: 'Это ещё сильнее усугубляет и без того острую нагрузку на...',
    kk: 'Бұл онсыз да өткір болып тұрған жағдайды одан әрі ушықтырады.',
  },
  {
    id: 'up-ca-4', category: 'cause',
    band5: 'It helps people get better.',
    band7: 'It leads to noticeable progress.',
    band9: 'It acts as a catalyst for measurable social mobility.',
    example: 'Bilingual STEM education acts as a catalyst for measurable career mobility.',
    ru: 'Это служит катализатором ощутимой социальной мобильности.',
    kk: 'Бұл өлшенетін әлеуметтік ілгерілеуге катализатор болады.',
  },
  {
    id: 'up-ca-5', category: 'cause',
    band5: 'Money is the main reason.',
    band7: 'Financial cost is the primary factor.',
    band9: 'Economic viability remains the decisive underlying determinant.',
    example: 'Long-term economic viability remains the decisive underlying determinant of green policy.',
    ru: 'Экономическая целесообразность остаётся решающим глубинным фактором.',
    kk: 'Экономикалық тиімділік негізгі айқындаушы фактор болып қала береді.',
  },
  {
    id: 'up-ca-6', category: 'cause',
    band5: 'Thanks to modern tech...',
    band7: 'As a result of rapid innovation...',
    band9: 'Owing to the rapid proliferation of digital infrastructure...',
    example: 'Owing to the rapid proliferation of cloud tools, cross-border teamwork has flourished.',
    ru: 'Благодаря стремительному распространению цифровой инфраструктуры...',
    kk: 'Цифрлық инфрақұрылымның қарқынды таралуы арқасында...',
  },

  // ---- trends (6) ----
  {
    id: 'up-tr-1', category: 'trends', free: true,
    band5: 'The number went up a lot.',
    band7: 'The figure rose sharply.',
    band9: 'The proportion surged threefold over the two-decade period.',
    example: 'The proportion of solar generation surged threefold between 2005 and 2025.',
    ru: 'Доля выросла в три раза за двадцатилетний период.',
    kk: 'Жиырма жыл ішінде үлесі үш есеге күрт өсті.',
  },
  {
    id: 'up-tr-2', category: 'trends',
    band5: 'It went down slowly.',
    band7: 'There was a gradual decline.',
    band9: 'Consumption experienced a steady, uninterrupted contraction.',
    example: 'Coal consumption experienced a steady, uninterrupted contraction after 2014.',
    ru: 'Потребление пережило плавное непрерывное сокращение.',
    kk: 'Тұтыну көлемі біртіндеп, үздіксіз қысқара түсті.',
  },
  {
    id: 'up-tr-3', category: 'trends',
    band5: 'It stayed the same.',
    band7: 'The rate remained stable.',
    band9: 'Output plateaued at approximately 42% for the remainder of the span.',
    example: 'Recycling output plateaued at roughly 42% for the remainder of the decade.',
    ru: 'Показатель вышел на плато примерно в 42% на оставшийся период.',
    kk: 'Көрсеткіш кезеңнің соңына дейін шамамен 42% деңгейінде тұрақтады.',
  },
  {
    id: 'up-tr-4', category: 'trends',
    band5: 'It reached the highest point.',
    band7: 'It peaked at 80%.',
    band9: 'Figures culminated in a peak of 80% before tapering off.',
    example: 'University enrolment culminated in a peak of 80% before tapering off in 2022.',
    ru: 'Цифры достигли пика в 80%, прежде чем постепенно снизиться.',
    kk: 'Көрсеткіштер 80% шегіне жетіп, содан кейін біртіндеп төмендеді.',
  },
  {
    id: 'up-tr-5', category: 'trends',
    band5: 'It changed up and down.',
    band7: 'The figures fluctuated.',
    band9: 'Attendance exhibited pronounced volatility prior to stabilising.',
    example: 'Cinema attendance exhibited pronounced volatility prior to 2019.',
    ru: 'Посещаемость демонстрировала заметную изменчивость до стабилизации.',
    kk: 'Қатысу деңгейі тұрақтанғанға дейін айқын ауытқулар көрсетті.',
  },
  {
    id: 'up-tr-6', category: 'trends',
    band5: 'A is much bigger than B.',
    band7: 'A far exceeded B.',
    band9: 'A outstripped B by a margin of nearly two to one.',
    example: 'Spending on mobile gaming outstripped console sales by nearly two to one.',
    ru: 'А превзошёл B с перевесом почти два к одному.',
    kk: 'А көрсеткіші В-дан шамамен екі есе артық болды.',
  },

  // ---- contrast (6) ----
  {
    id: 'up-co-1', category: 'contrast', free: true,
    band5: 'On the other hand, some disagree.',
    band7: 'Conversely, critics point out that...',
    band9: 'By sharp contrast, opponents contend that...',
    example: 'By sharp contrast, opponents contend that subsidies shield inefficient firms.',
    ru: 'В резком контрасте с этим оппоненты утверждают, что...',
    kk: 'Керісінше, қарсы тарап мұны басқаша бағалайды...',
  },
  {
    id: 'up-co-2', category: 'contrast',
    band5: 'Although it is expensive...',
    band7: 'Despite the high cost...',
    band9: 'Notwithstanding the steep upfront expenditure...',
    example: 'Notwithstanding the steep upfront expenditure, high-speed rail slashes regional emissions.',
    ru: 'Несмотря на высокие первоначальные затраты...',
    kk: 'Бастапқы шығындардың жоғарылығына қарамастан...',
  },
  {
    id: 'up-co-3', category: 'contrast',
    band5: 'Cities grow while villages shrink.',
    band7: 'Urban areas expand whereas rural regions decline.',
    band9: 'A stark divergence has emerged between thriving hubs and depopulating towns.',
    example: 'A stark divergence has emerged between coastal hubs and rural provinces.',
    ru: 'Возникла резкая разница между процветающими центрами и пустеющими городками.',
    kk: 'Дамыған орталықтар мен халқы азайған өңірлер арасында үлкен алшақтық пайда болды.',
  },
  {
    id: 'up-co-4', category: 'contrast',
    band5: 'But we must be careful.',
    band7: 'However, caution is necessary.',
    band9: 'That said, any blanket policy risks overlooking local nuance.',
    example: 'That said, any blanket restriction risks penalising conscientious small businesses.',
    ru: 'При этом любая универсальная мера рискует не учесть местные особенности.',
    kk: 'Дегенмен, бірыңғай шектеулер жергілікті ерекшеліктерді ескермеуі мүмкін.',
  },
  {
    id: 'up-co-5', category: 'contrast',
    band5: 'Before, people used cash, now cards.',
    band7: 'Cash has largely been replaced by cards.',
    band9: 'Contactless payments have eclipsed cash transactions across all age brackets.',
    example: 'Contactless payments have eclipsed traditional cash transactions in major cities.',
    ru: 'Бесконтактные платежи затмили операции с наличными во всех возрастных группах.',
    kk: 'Байланыссыз төлемдер барлық жас топтарында қолма-қол ақшаны ығыстырды.',
  },
  {
    id: 'up-co-6', category: 'contrast',
    band5: 'Even if rules change...',
    band7: 'Even when regulations tighten...',
    band9: 'Irrespective of how stringent legislation becomes...',
    example: 'Irrespective of how stringent guidelines become, enforcement remains the true bottleneck.',
    ru: 'Независимо от того, насколько строгими станут законы...',
    kk: 'Заң талаптары қаншалықты қатаңдаса да...',
  },

  // ---- problems (6) ----
  {
    id: 'up-pr-1', category: 'problems', free: true,
    band5: 'We should fix this problem fast.',
    band7: 'Urgent action is required to address this.',
    band9: 'Targeted intervention is warranted to mitigate this systemic bottleneck.',
    example: 'Targeted financial intervention is warranted to mitigate teacher shortages.',
    ru: 'Необходимо адресное вмешательство, чтобы смягчить эту системную проблему.',
    kk: 'Бұл жүйелі түйткілді жұмсарту үшін мақсатты шаралар қажет.',
  },
  {
    id: 'up-pr-2', category: 'problems',
    band5: 'Governments must make laws.',
    band7: 'Authorities ought to enforce stricter rules.',
    band9: 'Regulators should couple statutory limits with transparent incentives.',
    example: 'Regulators should couple emission caps with tax incentives for clean transit.',
    ru: 'Регуляторам следует сочетать законодательные лимиты с прозрачными стимулами.',
    kk: 'Реттеуші органдар заңды шектеулерді ашық ынталандырулармен ұштастыруы тиіс.',
  },
  {
    id: 'up-pr-3', category: 'problems',
    band5: 'One way is only temporary.',
    band7: 'That is just a short-term fix.',
    band9: 'At best, subsidies serve as a stopgap rather than a structural remedy.',
    example: 'Price freezes serve merely as a stopgap rather than a structural remedy.',
    ru: 'В лучшем случае субсидии служат временной заплаткой, а не структурным решением.',
    kk: 'Бұл жүйелі шешім емес, тек уақытша амал ғана.',
  },
  {
    id: 'up-pr-4', category: 'problems',
    band5: 'People need better awareness.',
    band7: 'Public education plays a vital role.',
    band9: 'Sustained public outreach fosters lasting behavioural shifts.',
    example: 'Sustained school nutrition campaigns foster lasting dietary shifts.',
    ru: 'Постоянная просветительская работа формирует устойчивые изменения привычек.',
    kk: 'Тұрақты ағарту жұмысы мінез-құлықтың ұзақ мерзімді өзгеруіне әкеледі.',
  },
  {
    id: 'up-pr-5', category: 'problems',
    band5: 'Big cities are too crowded.',
    band7: 'Urban areas suffer from overcrowding.',
    band9: 'Metropolitan centres are grappling with acute infrastructure strain.',
    example: 'Growing metropolitan centres are grappling with acute housing and water strain.',
    ru: 'Крупные мегаполисы сталкиваются с острой перегрузкой инфраструктуры.',
    kk: 'Ірі мегаполистер инфрақұрылымға түскен ауыр салмақпен күресуде.',
  },
  {
    id: 'up-pr-6', category: 'problems',
    band5: 'Only a combined effort works.',
    band7: 'Everyone needs to cooperate.',
    band9: 'Meaningful progress hinges on coordinated public-private stewardship.',
    example: 'Meaningful river restoration hinges on coordinated public-private stewardship.',
    ru: 'Ощутимый прогресс зависит от слаженного партнёрства государства и бизнеса.',
    kk: 'Нақты ілгерілеу мемлекет пен бизнестің үйлескен іс-қимылына байланысты.',
  },

  // ---- academic (6) ----
  {
    id: 'up-ac-1', category: 'academic', free: true,
    band5: 'A lot of people use smartphones.',
    band7: 'Smartphone usage has become widespread.',
    band9: 'Mobile connectivity has become virtually ubiquitous in daily life.',
    example: 'Mobile banking has become virtually ubiquitous across urban and rural regions alike.',
    ru: 'Мобильная связь стала практически повсеместной в повседневной жизни.',
    kk: 'Мобильді байланыс күнделікті өмірде іс жүзінде барлық жерде орнықты.',
  },
  {
    id: 'up-ac-2', category: 'academic',
    band5: 'This shows a clear connection.',
    band7: 'Data reveals a strong correlation.',
    band9: 'Empirical patterns point to an unmistakable link between...',
    example: 'Longitudinal data points to an unmistakable link between sleep quality and recall.',
    ru: 'Эмпирические закономерности указывают на несомненную связь между...',
    kk: 'Деректер үлгілері екі құбылыс арасындағы айқын байланысты көрсетеді.',
  },
  {
    id: 'up-ac-3', category: 'academic',
    band5: 'Children learn fast.',
    band7: 'Young learners acquire skills quickly.',
    band9: 'Early childhood marks a uniquely receptive window for language acquisition.',
    example: 'Early childhood represents a uniquely receptive window for phonological acquisition.',
    ru: 'Раннее детство представляет собой особенно восприимчивый период для усвоения языка.',
    kk: 'Ерте балалық шақ тіл меңгеруге ерекше бейім кезең саналады.',
  },
  {
    id: 'up-ac-4', category: 'academic',
    band5: 'This can last a long time.',
    band7: 'The impact persists for years.',
    band9: 'The repercussions linger well into subsequent decades.',
    example: 'Underfunding public libraries can have repercussions lingering into future generations.',
    ru: 'Последствия сохраняются на протяжении последующих десятилетий.',
    kk: 'Оның салдары келесі онжылдықтарға дейін созылуы мүмкін.',
  },
  {
    id: 'up-ac-5', category: 'academic',
    band5: 'We can use this method everywhere.',
    band7: 'This model works in many contexts.',
    band9: 'This framework proves readily transferable across diverse cultural settings.',
    example: 'Community mentoring proves readily transferable across diverse school systems.',
    ru: 'Этот подход легко переносится на различные культурные условия.',
    kk: 'Бұл үлгі әртүрлі ортада оңай қолданылады.',
  },
  {
    id: 'up-ac-6', category: 'academic',
    band5: 'To finish, I would say...',
    band7: 'In conclusion, it seems clear that...',
    band9: 'Taken together, these considerations underscore the urgency of...',
    example: 'Taken together, these findings underscore the urgency of retraining programs.',
    ru: 'В совокупности эти соображения подчёркивают срочность...',
    kk: 'Осының бәрі бірге алғанда шаралардың өзектілігін айқындайды.',
  },
];

export const WRITING_BLUEPRINTS: WritingBlueprint[] = [
  {
    id: 'wb-t1-line',
    task: 1,
    free: true,
    title: ['Task 1: Линейный график (Динамика во времени)', 'Task 1: Сызықтық график (Уақыт бойынша динамика)'],
    when: ['Когда на оси X показаны годы или месяцы и сравниваются несколько категорий.', 'X осінде жылдар мен айлар беріліп, бірнеше санат салыстырылғанда.'],
    steps: [
      { label: 'Paraphrase (1–2 предл.)', tip: ['Перефразируй задание: кто, что, где, период (без слова "below").', 'Тапсырманы өз сөзіңмен жаз: кім, не, қайда, қай кезең («below» сөзінсіз).'], starter: 'The line graph illustrates shifts in ... across ... between ... and ...' },
      { label: 'Overview (ключ к Band 7+)', tip: ['Главные тренды без точных цифр: кто вырос больше всех, кто упал, кто лидировал.', 'Нақты сансыз басты трендтер: қайсысы ең көп өсті, қайсысы төмендеді.'], starter: 'Overall, it is evident that ... rose markedly, whereas ... followed a downward trajectory.' },
      { label: 'Body 1 (Лидеры роста)', tip: ['Группируй растущие линии: точка старта, пик, конец и сравнение.', 'Өскен сызықтарды топта: басталу нүктесі, шегі, соңы және салыстыру.'], starter: 'Starting at ... in ..., the figure for ... climbed steadily to reach a peak of ...' },
      { label: 'Body 2 (Падение и пересечения)', tip: ['Опиши отстающие линии, плато и моменты пересечения.', 'Төмендеген сызықтарды, тұрақтану мен қиылысу нүктелерін сипатта.'], starter: 'By contrast, ... dipped from ... to ..., narrowing the gap with ...' },
    ],
    sample: 'Overall, renewable power generation climbed steadily across the twenty-year span, whereas reliance on coal contracted sharply. While wind power overtook hydroelectricity in 2018, solar output recorded the steepest percentage expansion.',
  },
  {
    id: 'wb-t1-bar',
    task: 1,
    title: ['Task 1: Столбчатая диаграмма (Сравнение групп)', 'Task 1: Бағандық диаграмма (Топтарды салыстыру)'],
    when: ['Когда сравниваются страны, возрастные группы или категории бюджета.', 'Елдер, жас топтары немесе бюджет санаттары салыстырылғанда.'],
    steps: [
      { label: 'Paraphrase', tip: ['Укажи единицы измерения: millions of tonnes, percentages, US dollars.', 'Өлшем бірлігін нақты көрсет: пайыз, миллион тонна, доллар.'], starter: 'The bar chart compares the proportion of ... spent by ... across five nations.' },
      { label: 'Overview', tip: ['Назови максимальную/минимальную категории и главный контраст.', 'Ең жоғары және ең төмен санаттар мен басты айырмашылықты ата.'], starter: 'Overall, housing absorbed the largest share in every country, while leisure accounted for the smallest.' },
      { label: 'Body 1 (Высокие категории)', tip: ['Сравни крайние значения с помощью «twice as high», «exceeded by».', 'Ең жоғары мәндерді «twice as high», «exceeded by» тіркестерімен салыстыр.'], starter: 'Residents in ... allocated nearly ...% to ..., outstripping ... by ... percentage points.' },
      { label: 'Body 2 (Второстепенные и исключения)', tip: ['Обязательно отметь исключение из общей закономерности.', 'Жалпы заңдылықтан ауытқыған ерекшелікті міндетті түрде жаз.'], starter: 'Notably, ... stood out as the sole exception, where transport exceeded food.' },
    ],
    sample: 'Overall, urban commuters spent roughly twice as much time travelling by rail as rural residents, although car dependency remained the dominant pattern in both areas.',
  },
  {
    id: 'wb-t1-table',
    task: 1,
    title: ['Task 1: Таблица и круговые диаграммы', 'Task 1: Кесте және дөңгелек диаграммалар'],
    when: ['Когда в задании 2–3 pie charts или большая таблица со множеством чисел.', 'Тапсырмада 2–3 дөңгелек диаграмма немесе сандары көп кесте болғанда.'],
    steps: [
      { label: 'Paraphrase', tip: ['Не переписывай столбец за столбцом — назови тему таблицы целиком.', 'Бағандарды тізбелей бермей, кестенің жалпы тақырыбын ата.'], starter: 'The table breaks down demographic and spending figures across four major cities.' },
      { label: 'Overview', tip: ['Объедини мелкие доли ("collectively made up less than...") и выдели доминанту.', 'Ұсақ үлестерді біріктіріп, ең ірі үлесті бөліп көрсет.'], starter: 'Overall, two primary sources consistently accounted for over three-quarters of total revenue.' },
      { label: 'Body 1 (Крупные сегменты)', tip: ['Используй синонимы долей: accounted for, comprised, constituted, made up.', 'Үлес синонимдерін алмастыр: accounted for, comprised, constituted.'], starter: 'Energy production constituted 44% of the total, followed closely by manufacturing at 31%.' },
      { label: 'Body 2 (Мелкие доли и сдвиги)', tip: ['Сгруппируй малые категории логически, не делай список всех строк.', 'Кіші санаттарды логикалық түрде топта, бәрін бөлек тізіп шықпа.'], starter: 'Meanwhile, the remaining three categories collectively represented under 15%.' },
    ],
    sample: 'Overall, tuition fees remained the single largest stream of university income in both years, while private research grants expanded faster than any minor category.',
  },
  {
    id: 'wb-t1-map',
    task: 1,
    title: ['Task 1: Карта или процесс (Map / Process)', 'Task 1: Карта немесе үдеріс (Map / Process)'],
    when: ['Когда даны две карты «До и После» или схема производства/цикла.', '«Бұрын және Қазір» екі картасы не өндіріс сызбасы берілгенде.'],
    steps: [
      { label: 'Paraphrase', tip: ['Для процесса: how X is produced in N stages. Для карты: how site changed.', 'Үдеріс үшін: қанша кезеңде өндіріледі. Карта үшін: аумақ қалай өзгерді.'], starter: 'The two maps depict the redevelopment of a coastal town between 1995 and the present day.' },
      { label: 'Overview', tip: ['Для карты: главная трансформация (деревня → курорт). Для процесса: число этапов.', 'Карта: басты өзгеріс. Үдеріс: жалпы кезеңдер саны мен соңғы өнім.'], starter: 'Overall, the area underwent extensive commercialisation, replacing farmland with transport and leisure hubs.' },
      { label: 'Body 1 (Север / Этапы 1–4)', tip: ['Используй Passive Voice и стороны света (to the north-west, adjacent to).', 'Ырықсыз етіс пен бағыттарды қолдан (to the north-west, adjacent to).'], starter: 'In the northern section, the former orchard was cleared to make way for a residential block.' },
      { label: 'Body 2 (Юг / Что сохранилось)', tip: ['Обязательно укажи, что осталось неизменным (remained intact).', 'Өзгеріссіз қалған нысандарды міндетті түрде ата (remained intact).'], starter: 'By contrast, the historic lighthouse along the southern cliff remained completely untouched.' },
    ],
    sample: 'Overall, the industrial port evolved from an agricultural village into a modern tourist waterfront, though the railway line and primary harbour stayed in their original positions.',
  },
  {
    id: 'wb-t2-opinion',
    task: 2,
    free: true,
    title: ['Task 2: Agree / Disagree (Эссе-позиция)', 'Task 2: Agree / Disagree (Ұстаным эссесі)'],
    when: ['«To what extent do you agree or disagree?» — нужна чёткая и последовательная позиция.', '«Қаншалықты келісесіз?» сұрағында нақты әрі дәйекті ұстаным қажет.'],
    steps: [
      { label: 'Introduction (Перефраз + Тезис)', tip: ['Не пиши "this essay will discuss". Сразу дай ясный ответ с причиной.', '«This essay will discuss» деп жазба. Бірден себебі бар нақты тезис бер.'], starter: 'While some argue that ..., I firmly contend that ... because ...' },
      { label: 'Body 1 (Главный аргумент)', tip: ['1 абзац = 1 центральная идея → объяснение → конкретный пример.', '1 абзац = 1 негізгі ой → түсіндірме → нақты мысал.'], starter: 'The primary justification for this stance is that ...' },
      { label: 'Body 2 (Второй аргумент или оговорка)', tip: ['Покажи баланс, признав встречный довод и мягко опровергнув его.', 'Қарсы уәжді атап өтіп, оны салмақты түрде теріске шығар (Band 8 тәсілі).'], starter: 'Admittedly, critics warn that ...; nevertheless, this risk can be offset by ...' },
      { label: 'Conclusion', tip: ['Переформулируй тезис новыми словами, без новых аргументов в конце.', 'Тезисті басқа сөздермен қорытындыла, соңында жаңа ой қоспа.'], starter: 'In conclusion, because ..., governments should ...' },
    ],
    sample: 'While universal free public transport requires heavy municipal investment, I strongly believe its long-term economic and environmental returns far outweigh the initial tax burden.',
  },
  {
    id: 'wb-t2-discuss',
    task: 2,
    title: ['Task 2: Discuss Both Views + Opinion', 'Task 2: Екі көзқарасты талқылау + Өз пікірің'],
    when: ['«Discuss both views and give your own opinion» — раскрой ОБЕ стороны одинаково глубоко.', 'Екі көзқарасты да тең дәрежеде талдап, өз ойыңды нақты көрсет.'],
    steps: [
      { label: 'Introduction', tip: ['Упомяни оба лагеря и сразу обозначь, к какой стороне склоняешься сам.', 'Екі тарапты да атап, өзің қай жағында екеніңді кіріспеде-ақ білдір.'], starter: 'Opinions remain divided over whether ... or ...; in my view, ... holds stronger weight.' },
      { label: 'Body 1 (Сторона A)', tip: ['Пиши объективно о чужой точке зрения: Proponents of ... argue that...', 'Бірінші тарапты бейтарап түрде аш: Proponents of ... argue that...'], starter: 'Those who favour ... often point out that ...' },
      { label: 'Body 2 (Сторона B — твоя)', tip: ['Во втором абзаце подробно раскрой поддерживаемую позицию.', 'Екінші абзацта өзің қолдайтын көзқарасты тереңірек дәлелде.'], starter: 'On the other hand, there is an equally compelling case—which I share—that ...' },
      { label: 'Conclusion', tip: ['Подведи итог обеих сторон и утверди своё мнение ещё раз.', 'Екі көзқарасты түйіндеп, өз ұстанымыңды тағы бір бекіт.'], starter: 'In conclusion, although ... offers clear convenience, prioritising ... remains wiser.' },
    ],
    sample: 'Those who advocate strict homework limits highlight childhood burnout; however, structured daily practice—a view I endorse—builds lasting independent study habits.',
  },
  {
    id: 'wb-t2-probsol',
    task: 2,
    title: ['Task 2: Causes & Solutions (Причины и решения)', 'Task 2: Себептер мен шешімдер'],
    when: ['«Why is this happening and what measures can be taken?» — без "I think", фокус на логике.', '«Мұның себебі неде және қандай шаралар қолдануға болады?» сұрағына арналған.'],
    steps: [
      { label: 'Introduction', tip: ['Перефразируй проблему и анонсируй 2 причины и 2 практических шага.', 'Мәселені өз сөзіңмен жеткізіп, 2 себеп пен 2 шешім барын білдір.'], starter: 'This shift stems largely from ..., yet targeted policies can reverse the trend.' },
      { label: 'Body 1 (2 причины с примером)', tip: ['Свяжи глубинную причину (экономика/среда) с поведенческим фактором.', 'Терең себепті (экономика/орта) мінез-құлық факторымен байланыстыр.'], starter: 'Foremost among the drivers is ..., compounded by ...' },
      { label: 'Body 2 (2 конкретных решения)', tip: ['Не пиши абстрактно "raise awareness": кто (government/schools) + что делает.', 'Жалпылама жазба: нақты кім (мемлекет/мектеп) және не істеуі керектігін көрсет.'], starter: 'Addressing this effectively requires authorities to ..., paired with school-level ...' },
      { label: 'Conclusion', tip: ['Соедини причину и ответственность сторон в одну цельную финальную фразу.', 'Себеп пен тараптардың жауапкершілігін бір мықты қорытындыға біріктір.'], starter: 'Ultimately, only a combination of ... and ... will resolve ... sustainably.' },
    ],
    sample: 'Addressing urban loneliness effectively requires municipalities to fund walkable community hubs, alongside workplaces adopting more predictable hybrid schedules.',
  },
  {
    id: 'wb-t2-outweigh',
    task: 2,
    title: ['Task 2: Do Advantages Outweigh Disadvantages?', 'Task 2: Артықшылығы басым ба, әлде кемшілігі ме?'],
    when: ['Важно сравнить ВЕС плюсов и минусов, а не просто перечислить их по списку.', 'Тек тізіп шықпай, артықшылық пен кемшіліктің САЛМАҒЫН салыстыру маңызды.'],
    steps: [
      { label: 'Introduction', tip: ['Прямо ответь словом «outweigh» или «outweighed by» — иначе минус за Task Response.', 'Кіріспеде «outweigh» сөзімен нақты жауап бер, әйтпесе баға төмендейді.'], starter: 'Although ... introduces certain drawbacks, its long-term gains decisively outweigh them.' },
      { label: 'Body 1 (Более слабая сторона)', tip: ['Сначала признай меньшую сторону (например, 1–2 минуса), чтобы показать глубину.', 'Алдымен салмағы аздау жағын (мысалы, 1–2 кемшілікті) ашып көрсет.'], starter: 'The chief concern surrounding this development is undoubtedly ...' },
      { label: 'Body 2 (Преобладающая сторона)', tip: ['Покажи, почему более сильная сторона перекрывает минусы на уровне общества.', 'Неліктен басым жағы қоғам деңгейінде кемшіліктерді жауып кететінін дәлелде.'], starter: 'Nevertheless, these drawbacks pale beside the broader benefits for ...' },
      { label: 'Conclusion', tip: ['Чётко повтори перевес одной стороны с условием смягчения рисков.', 'Тәуекелдерді азайту шартын ескере отырып, басым жағын қайта түйінде.'], starter: 'In conclusion, provided basic safeguards exist, the benefits markedly exceed the costs.' },
    ],
    sample: 'Although remote work weakens spontaneous office mentoring, greater workforce inclusion and lower commuting emissions render the net benefits decisively positive.',
  },
];

export const SPEAKING_BOOSTERS: SpeakingBooster[] = [
  // ---- buying-time (6) ----
  { id: 'sb-bt-1', group: 'buying-time', free: true, band: '7.5+', phrase: "That's an intriguing question—I haven't actually given it much thought until now, but...", ru: 'Интересный вопрос — я не задумывался об этом раньше, но...', kk: 'Қызықты сұрақ екен — бұрын көп ойланбаппын, дегенмен...', example: "That's an intriguing question, yet I suppose local museums matter most for identity." },
  { id: 'sb-bt-2', group: 'buying-time', free: true, band: '8.0+', phrase: 'It depends largely on the context, though generally speaking...', ru: 'Во многом зависит от контекста, хотя в целом...', kk: 'Көбіне жағдайға байланысты, дегенмен жалпы алғанда...', example: 'It depends largely on the context, though generally speaking cities need quieter parks.' },
  { id: 'sb-bt-3', group: 'buying-time', band: '8.0+', phrase: 'Let me put it this way...', ru: 'Позвольте мне выразиться так...', kk: 'Былайша жеткізіп көрейін...', example: 'Let me put it this way: convenience often wins until people miss real conversation.' },
  { id: 'sb-bt-4', group: 'buying-time', band: '8.5+', phrase: "Off the top of my head, I'd highlight two main shifts.", ru: 'Навскидку я бы выделил два главных сдвига.', kk: 'Бірден ойға келгені — екі негізгі өзгерісті атар едім.', example: "Off the top of my head, I'd highlight faster connectivity and smaller apartments." },
  { id: 'sb-bt-5', group: 'buying-time', band: '7.5+', phrase: 'Strictly speaking, I would distinguish between short-term and long-term effects.', ru: 'Строго говоря, я бы разделил краткосрочный и долгосрочный эффекты.', kk: 'Дәлірек айтсақ, қысқа мерзімді және ұзақ мерзімді әсерлерді бөлер едім.', example: 'Strictly speaking, screens save minutes today yet tire the eyes over time.' },
  { id: 'sb-bt-6', group: 'buying-time', band: '8.5+', phrase: "What springs immediately to mind is...", ru: 'Первое, что сразу приходит на ум — это...', kk: 'Бірден ойға келетіні — ...', example: 'What springs immediately to mind is the night train I took through the canyon.' },

  // ---- opinions (6) ----
  { id: 'sb-op-1', group: 'opinions', free: true, band: '7.5+', phrase: "From my personal standpoint, I'm inclined to think that...", ru: 'С моей личной точки зрения, я склонен думать, что...', kk: 'Өз басым ... деп ойлауға бейіммін.', example: "From my personal standpoint, I'm inclined to think paper books aid concentration." },
  { id: 'sb-op-2', group: 'opinions', band: '8.0+', phrase: "Having weighed both sides, I'm convinced that...", ru: 'Взвесив обе стороны, я убеждён, что...', kk: 'Екі жағын да таразылай келе, мен ... сенімдімін.', example: "Having weighed both sides, I'm convinced early sports teach teamwork best." },
  { id: 'sb-op-3', group: 'opinions', band: '8.5+', phrase: "I wouldn't go so far as to say it's harmful, yet...", ru: 'Я бы не стал заходить так далеко, чтобы называть это вредным, но...', kk: 'Оны зиянды деуге дейін бармас едім, дегенмен...', example: "I wouldn't go so far as to ban ads completely, yet children's feeds need limits." },
  { id: 'sb-op-4', group: 'opinions', band: '8.0+', phrase: 'It stands to reason that...', ru: 'Логично предположить, что...', kk: 'Ойлап қарасақ, ... заңды нәрсе.', example: 'It stands to reason that safer bike lanes encourage more teenagers to cycle.' },
  { id: 'sb-op-5', group: 'opinions', band: '8.5+', phrase: "If I'm being completely candid...", ru: 'Если говорить предельно откровенно...', kk: 'Толықтай ашық айтсам...', example: "If I'm being completely candid, most notifications distract us without adding real value." },
  { id: 'sb-op-6', group: 'opinions', band: '7.5+', phrase: "There's a fine line between ... and ...", ru: 'Между ... и ... очень тонкая грань.', kk: '... мен ... арасында өте нәзік шек бар.', example: "There's a fine line between healthy ambition and relentless burnout." },

  // ---- idioms (6) ----
  { id: 'sb-id-1', group: 'idioms', free: true, band: '7.5+', phrase: 'a double-edged sword', ru: 'палка о двух концах (плюсы и минусы)', kk: 'екі жүзді семсер (пайдасы да, зияны да бар)', example: 'Working from home is a double-edged sword: flexible hours, yet zero boundary with rest.' },
  { id: 'sb-id-2', group: 'idioms', band: '8.0+', phrase: 'a breath of fresh air', ru: 'глоток свежего воздуха (что-то новое и приятное)', kk: 'жаңа леп, сергітетін жаңалық', example: 'Switching from memorising lists to shadowing native speakers was a breath of fresh air.' },
  { id: 'sb-id-3', group: 'idioms', band: '8.0+', phrase: 'hit the ground running', ru: 'сразу взяться за дело в полную силу', kk: 'бірден ширақ кірісіп кету', example: 'Our orientation week helped new students hit the ground running in October.' },
  { id: 'sb-id-4', group: 'idioms', band: '8.5+', phrase: 'the tip of the iceberg', ru: 'лишь верхушка айсберга (малая часть проблемы)', kk: 'айсбергтің ұшы ғана (мәселенің көрінген бөлігі)', example: 'Rising grocery prices are just the tip of the iceberg regarding urban living costs.' },
  { id: 'sb-id-5', group: 'idioms', band: '8.0+', phrase: 'step out of my comfort zone', ru: 'выйти из зоны комфорта', kk: 'жайлылық аймағынан шығу', example: 'Giving presentations in English forced me to step out of my comfort zone.' },
  { id: 'sb-id-6', group: 'idioms', band: '8.5+', phrase: 'stand the test of time', ru: 'выдержать испытание временем', kk: 'уақыт сынынан өту', example: 'Despite streaming apps, well-written novels still stand the test of time.' },

  // ---- part3-depth (6) ----
  { id: 'sb-p3-1', group: 'part3-depth', free: true, band: '8.0+', phrase: 'Looking at the broader picture, societies often...', ru: 'Если смотреть шире, общества часто...', kk: 'Кеңірек ауқымда қарасақ, қоғамдар жиі...', example: 'Looking at the broader picture, preventative health saves far more than emergency care.' },
  { id: 'sb-p3-2', group: 'part3-depth', free: true, band: '8.5+', phrase: 'In stark contrast to a generation ago...', ru: 'В резком контрасте с поколением назад...', kk: 'Бір буын бұрынғымен салыстырғанда...', example: 'In stark contrast to a generation ago, career switches in your thirties feel routine.' },
  { id: 'sb-p3-3', group: 'part3-depth', band: '8.0+', phrase: 'This is particularly pronounced among younger demographics.', ru: 'Это особенно заметно среди молодёжи.', kk: 'Бұл әсіресе жастар арасында айқын байқалады.', example: 'Preference for short video explanations is particularly pronounced among university freshmen.' },
  { id: 'sb-p3-4', group: 'part3-depth', band: '8.5+', phrase: 'Had governments invested earlier, congestion might be far milder today.', ru: 'Если бы власти вложились раньше, пробки сегодня были бы мягче.', kk: 'Билік ертерек инвестиция салғанда, бүгін кептелістер жеңілірек болар еді.', example: 'Had planners preserved tram lines in the nineties, air quality would be noticeably cleaner.' },
  { id: 'sb-p3-5', group: 'part3-depth', band: '8.5+', phrase: 'It hinges ultimately on whether rules are enforced fairly.', ru: 'В конечном счёте всё упирается в справедливое соблюдение правил.', kk: 'Түптеп келгенде бәрі ережелердің әділ орындалуына тіреледі.', example: 'Success hinges ultimately on whether rural schools receive equal digital bandwidth.' },
  { id: 'sb-p3-6', group: 'part3-depth', band: '8.0+', phrase: 'At the risk of oversimplifying, I think the core issue is...', ru: 'Рискуя упростить, скажу, что суть проблемы в...', kk: 'Тым қарапайымдатып айтсам да, негізгі түйткіл — ...', example: 'At the risk of oversimplifying, the core issue is short-term thinking in city budgets.' },
];

export const EXAM_TRAPS: ExamTrap[] = [
  {
    id: 'tr-l-1', skill: 'listening', free: true,
    title: ['Ловушка самоисправления (Self-Correction)', 'Өзін-өзі түзету тұзағы'],
    wrong: 'Записывать первое услышанное число («£19») сразу в бланк.',
    right: 'Дослушать фразу до конца: спикер часто говорит «Oh, actually that was last month—now it is £24».',
    why: ['В IELTS Listening Section 1 и 3 дикторы специально меняют время, цену или фамилию сразу после «sorry», «actually», «oh wait».', 'Listening Section 1 мен 3-те сөйлеушілер «sorry», «actually», «oh wait» сөздерінен кейін баға не уақытты әдейі өзгертеді.'],
  },
  {
    id: 'tr-l-2', skill: 'listening',
    title: ['Единственное или множественное число (-s)', 'Жекеше немесе көпше түр (-s)'],
    wrong: 'Написать «student» вместо «students» в пробеле после «most ...».',
    right: 'Перед прослушиванием проверь грамматику вокруг пропуска: артикли «a/an», глагол «are», слово «many».',
    why: ['Потеря одной буквы «-s» в Listening аннулирует балл за весь вопрос.', 'Listening-те «-s» жалғауын түсіріп алу бүкіл жауаптың балын жояды.'],
  },
  {
    id: 'tr-l-3', skill: 'listening',
    title: ['Отвлекающие слова (All Options Mentioned)', 'Бірнеше нұсқаны қатар атау'],
    wrong: 'Выбрать вариант A просто потому, что его произнесли громко в аудио.',
    right: 'В MCQ часто называют ВСЕ варианты, но 2 из них отвергают словами «used to», «unfortunately», «too far».',
    why: ['Экзамен проверяет понимание смысла, а не распознавание отдельных знакомых слов.', 'Емтихан таныс сөзді тануды емес, толық мағынаны түсінуді тексереді.'],
  },
  {
    id: 'tr-r-1', skill: 'reading', free: true,
    title: ['FALSE против NOT GIVEN', 'FALSE және NOT GIVEN айырмашылығы'],
    wrong: 'Ставить NOT GIVEN, когда в тексте есть прямое противоречие, или FALSE по личным знаниям.',
    right: 'FALSE = текст прямо опровергает утверждение. NOT GIVEN = об этом факте вообще ничего не сказано.',
    why: ['Проверяй антонимы, кванторы («always» vs «sometimes», «all» vs «some») и модальные глаголы.', 'Антонимдер мен мөлшер сөздерді («all» vs «some») мұқият салыстыр.'],
  },
  {
    id: 'tr-r-2', skill: 'reading',
    title: ['Лимит слов: ONE WORD ONLY', 'Сөз санының шегі: ONE WORD ONLY'],
    wrong: 'Переписать из текста «the cold pack» (3 слова), когда просили ONE WORD ONLY.',
    right: 'Писать ровно «pack» и никогда не придумывать своё слово, которого нет в абзаце.',
    why: ['Превышение лимита слов автоматически даёт 0 за вопрос, даже если смысл верный.', 'Сөз шегінен асып кетсе, мағынасы дұрыс болса да 0 балл беріледі.'],
  },
  {
    id: 'tr-r-3', skill: 'reading',
    title: ['Опасные кванторы в MCQ', 'Тесттегі қауіпті шектеуші сөздер'],
    wrong: 'Выбирать вариант со словами «always / only / completely / never», если текст говорит мягче.',
    right: 'Ищи перефраз и точные границы: «mainly», «some», «tend to», «often».',
    why: ['Академические тексты почти всегда осторожны в оценках и избегают 100% обобщений.', 'Академиялық мәтіндер әдетте 100% үзілді-кесілді қорытындыдан аулақ болады.'],
  },
  {
    id: 'tr-r-4', skill: 'reading',
    title: ['Ловля точного слова без перефраза', 'Парафразсыз тікелей сөз қуу'],
    wrong: 'Искать в тексте слово «expensive» глазами вместо его синонимов.',
    right: 'Переводи ключевое слово вопроса в смысл: «expensive» → «costly / steep / unaffordable / budget burden».',
    why: ['Более 80% ответов IELTS Reading зашифрованы через синонимы и перефраз.', 'IELTS Reading жауаптарының 80%-дан астамы синонимдер мен парафраз арқылы беріледі.'],
  },
  {
    id: 'tr-w-1', skill: 'writing', free: true,
    title: ['Task 1 без Overview — потолок Band 5.0', 'Overview-сыз Task 1 — шегі Band 5.0'],
    wrong: 'Перечислять все цифры по порядку без отдельного абзаца «Overall, ...».',
    right: 'Начинай второй абзац с «Overall, ...» и дай 2–3 главные тенденции без цифр.',
    why: ['По официальному рубрикатору без ясного Overview оценка за Task Achievement ограничена Band 5.', 'Ресми критерий бойынша айқын Overview болмаса, Task Achievement 5 балдан аспайды.'],
  },
  {
    id: 'tr-w-2', skill: 'writing',
    title: ['Личное мнение внутри Task 1', 'Task 1 ішінде жеке пікір жазу'],
    wrong: 'Добавлять в конце графика «I think governments should build solar plants».',
    right: 'Описывать ТОЛЬКО то, что видно на графике. Никаких причин «почему» и советов!',
    why: ['Придумывание причин и мнений в Academic Task 1 снижает балл за релевантность.', 'Графикте жоқ себептер мен пікір қосу Task Achievement балын түсіреді.'],
  },
  {
    id: 'tr-w-3', skill: 'writing',
    title: ['Task 2: Ответил только на половину вопроса', 'Task 2: Сұрақтың жартысына ғана жауап беру'],
    wrong: 'Писать только про плюсы в вопросе «advantages and disadvantages», или забыть своё мнение.',
    right: 'Подчеркни ВСЕ части задания: например, «Discuss both views AND give your opinion».',
    why: ['Пропуск второй части вопроса жёстко режет Task Response до Band 5.5–6.0.', 'Екі бөлімді сұрақтың бір бөлігін тастап кету Task Response балын 5.5–6.0-ге түсіреді.'],
  },
  {
    id: 'tr-w-4', skill: 'writing',
    title: ['Переспам связками (Mechanical Linkers)', 'Дәнекер сөздерді тым көп қолдану'],
    wrong: 'Начинать каждое предложение с «Firstly, Moreover, Furthermore, In addition, Consequently».',
    right: 'Связывай абзацы через местоимения и смысл: «This shift», «Such measures», «As a result».',
    why: ['Экзаменаторы снижают балл Coherence and Cohesion за механическое повторение вводных слов.', 'Кіріспе сөздерді механикалық түрде әр сөйлем басына қою Coherence балын төмендетеді.'],
  },
  {
    id: 'tr-s-1', skill: 'speaking', free: true,
    title: ['Односложные ответы в Part 1', 'Part 1-де бір-екі сөзбен жауап беру'],
    wrong: 'На вопрос «Do you like cooking?» ответить «Yes, I do. It is good.» и замолчать.',
    right: 'Схема «Прямой ответ → Причина → Короткий пример» (3–4 естественных предложения).',
    why: ['Короткие ответы не дают экзаменатору материала по лексике и грамматике.', 'Тым қысқа жауап емтихан алушыға лексика мен грамматиканы бағалауға мүмкіндік бермейді.'],
  },
  {
    id: 'tr-s-2', skill: 'speaking',
    title: ['Молчание на сложный вопрос Part 3', 'Part 3-тегі қиын сұрақта үнсіз қалу'],
    wrong: 'Замирать на 5 секунд с «Эээ... I don\'t know» из-за страха пауз.',
    right: 'Используй естественные мостики: «That\'s an intriguing question...» и сразу приводи аргумент.',
    why: ['Паузы поиска идей допустимы, но частый «языковой стоп» тянет Fluency вниз.', 'Ойлану кідірісі рұқсат, бірақ үнемі тоқтап қалу Fluency балын түсіреді.'],
  },
  {
    id: 'tr-s-3', skill: 'speaking',
    title: ['Роботизированные «шаблоны из YouTube»', 'YouTube-тағы жаттанды шаблондар'],
    wrong: 'Заучивать сложные идиомы вроде «it is raining cats and dogs» и вставлять невпопад.',
    right: 'Лучше 2 точные коллокации («quality time», «steep learning curve») живым голосом, чем неестественный монолог.',
    why: ['Экзаменаторы мгновенно слышат заученный текст и не засчитывают его как естественную беглость.', 'Емтихан алушы жатталған мәтінді бірден байқайды және оны еркін сөйлеуге жатқызбайды.'],
  },
];
