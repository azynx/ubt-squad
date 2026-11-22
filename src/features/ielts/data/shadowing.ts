import type { Bi, Cefr } from '../types';

export type ShadowingCategory = 'speaking' | 'academic' | 'daily' | 'pronunciation';

export interface ShadowingLine {
  text: string;
  ru: string;
  kk: string;
  stress: string[];
  tip: Bi;
}

export interface ShadowingTrack {
  id: string;
  title: Bi;
  category: ShadowingCategory;
  cefr: Cefr;
  accent: string;
  bandTarget: string;
  free?: boolean;
  blurb: Bi;
  lines: ShadowingLine[];
}

const CONTRACTIONS: Array<[RegExp, string]> = [
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bit's\b/g, 'it is'],
  [/\bthat's\b/g, 'that is'],
  [/\bthere's\b/g, 'there is'],
  [/\bwhat's\b/g, 'what is'],
  [/\bi've\b/g, 'i have'],
  [/\byou've\b/g, 'you have'],
  [/\bwe've\b/g, 'we have'],
  [/\bthey've\b/g, 'they have'],
  [/\bi'll\b/g, 'i will'],
  [/\bwe'll\b/g, 'we will'],
  [/\bthey'll\b/g, 'they will'],
  [/\bit'll\b/g, 'it will'],
  [/\bi'd\b/g, 'i would'],
  [/\bwouldn't\b/g, 'would not'],
  [/\bcouldn't\b/g, 'could not'],
  [/\bshouldn't\b/g, 'should not'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bhaven't\b/g, 'have not'],
  [/\bhasn't\b/g, 'has not'],
];

function expandText(text: string): string {
  let clean = text.toLowerCase().replace(/[’`]/g, "'");
  for (const [pattern, replacement] of CONTRACTIONS) clean = clean.replace(pattern, replacement);
  return clean;
}

function tokenizeNormalized(text: string): string[] {
  return (expandText(text).match(/[a-z0-9]+/g) || []).filter(Boolean);
}

export function scoreShadowingMatch(
  target: string,
  spoken: string,
): { pct: number; words: Array<{ raw: string; matched: boolean }> } {
  const displayWords = target.trim().split(/\s+/).filter(Boolean);
  if (!displayWords.length) return { pct: 0, words: [] };
  const spokenTokens = tokenizeNormalized(spoken);
  if (!spokenTokens.length) {
    return { pct: 0, words: displayWords.map((raw) => ({ raw, matched: false })) };
  }

  // Build ordered multiset / greedy window matching so word order matters loosely,
  // allowing speech recognition minor skips without shifting the rest out of sync.
  const spokenCounts = new Map<string, number>();
  for (const tok of spokenTokens) spokenCounts.set(tok, (spokenCounts.get(tok) || 0) + 1);

  const words = displayWords.map((raw) => {
    const tokens = tokenizeNormalized(raw);
    if (!tokens.length) return { raw, matched: true };
    const matched = tokens.every((tok) => {
      const n = spokenCounts.get(tok) || 0;
      if (n <= 0) return false;
      spokenCounts.set(tok, n - 1);
      return true;
    });
    return { raw, matched };
  });

  const matchedCount = words.filter((w) => w.matched).length;
  const pct = Math.round((matchedCount / displayWords.length) * 100);
  return { pct, words };
}

export const SHADOWING_TRACKS: ShadowingTrack[] = [
  {
    id: 'sh-p1-daily',
    title: ['Speaking Part 1: Утро и технологии', 'Speaking Part 1: Таңертеңгі тәртіп және технология'],
    category: 'speaking',
    cefr: 'B1',
    accent: 'British RP',
    bandTarget: '7.5+',
    free: true,
    blurb: ['Естественные ответы о привычках и гаджетах без заученной роботизации.', 'Табиғи сөйлеу мәнерімен әдеттер мен гаджеттер туралы жауаптар.'],
    lines: [
      {
        text: "To be honest, I'm definitely a morning person once I've had a strong cup of coffee.",
        ru: 'Честно говоря, я точно жаворонок — как только выпью чашку крепкого кофе.',
        kk: 'Шынымды айтсам, қою кофе ішкеннен кейін мен нағыз таңғы адаммын.',
        stress: ['honest', 'morning', 'strong', 'coffee'],
        tip: ['Свяжи «to be honest» в мягкий блок и выдели голосом «morning» и «strong».', '«To be honest» тіркесін бір тыныста айтып, «morning» және «strong» сөздеріне екпін түсір.'],
      },
      {
        text: 'Before heading out, I usually spend ten minutes scanning the headlines on my phone.',
        ru: 'Перед выходом я обычно трачу десять минут на просмотр заголовков новостей в телефоне.',
        kk: 'Үйден шығар алдында әдетте телефоннан жаңалық тақырыптарын қарауға он минут жұмсаймын.',
        stress: ['usually', 'ten', 'scanning', 'headlines'],
        tip: ['В фразовом глаголе «heading out» соединяй d + out: /hedɪŋˈaʊt/.', '«Heading out» тіркесінде d мен out дыбысын қосып айт.'],
      },
      {
        text: "It's become almost automatic, although I'm trying to cut down on screen time early in the day.",
        ru: 'Это стало почти автоматическим, хотя я стараюсь сократить экранное время с утра.',
        kk: 'Бұл аздап әдетке айналды, дегенмен таңертең экран уақытын азайтуға тырысып жүрмін.',
        stress: ['almost', 'automatic', 'cut', 'screen'],
        tip: ['Сделай короткую паузу перед «although» — так звучат живые спикеры IELTS.', '«Although» алдында қысқа үзіліс жаса — IELTS-те бұл табиғи естіледі.'],
      },
      {
        text: 'Whenever my schedule gets hectic, a quick walk outside helps me clear my head completely.',
        ru: 'Когда график становится напряжённым, быстрая прогулка помогает полностью прояснить голову.',
        kk: 'Кестем тығыз болған кезде, далада қысқа серуендеу ойымды жинақтауға көмектеседі.',
        stress: ['schedule', 'hectic', 'clear', 'completely'],
        tip: ['Тяни гласную в «clear» и чётко договаривай окончание -ly в «completely».', '«Clear» сөзіндегі дауыстыны созып, «completely» соңын анық айт.'],
      },
      {
        text: "I wouldn't say I'm addicted to apps, yet living without maps or messaging feels nearly impossible.",
        ru: 'Не сказал бы, что я зависим от приложений, но жить без карт и мессенджеров почти невозможно.',
        kk: 'Қосымшаларға тәуелдімін демес едім, бірақ картасыз не мессенджерсіз өмір сүру мүмкін емес сияқты.',
        stress: ['addicted', 'maps', 'nearly', 'impossible'],
        tip: ['Не глотай связку «wouldn\'t say» — скажи мягко с падающей интонацией.', '«Wouldn\'t say» тіркесін жұмсақ, төмендейтін интонациямен айт.'],
      },
      {
        text: 'Overall, striking a healthy balance between work and rest makes all the difference.',
        ru: 'В целом, здоровый баланс между работой и отдыхом решает всё.',
        kk: 'Жалпы алғанда, жұмыс пен демалыс арасындағы дұрыс тепе-теңдік бәрін шешеді.',
        stress: ['Overall', 'healthy', 'balance', 'difference'],
        tip: ['Идиома «makes all the difference» звучит уверенно на выдохе.', '«Makes all the difference» идиомасын сенімді түрде бір деммен айт.'],
      },
    ],
  },
  {
    id: 'sh-daily-cafe',
    title: ['Everyday Fluency: Кофе и small talk', 'Everyday Fluency: Кафе және small talk'],
    category: 'daily',
    cefr: 'A2',
    accent: 'Conversational',
    bandTarget: '6.5+',
    free: true,
    blurb: ['Бытовые фразы с вежливой интонацией, чтобы говорить плавно без запинок.', 'Күнделікті өмірде сыпайы интонациямен мүдірмей сөйлеуге арналған жаттығу.'],
    lines: [
      {
        text: 'Excuse me, could I possibly get a medium oat latte to take away, please?',
        ru: 'Извините, можно мне, пожалуйста, средний овсяный латте с собой?',
        kk: 'Кешіріңіз, өзіммен бірге орташа сұлы сүті қосылған латте алуға бола ма?',
        stress: ['possibly', 'medium', 'latte', 'away'],
        tip: ['Восходящая интонация на слове «please?» звучит дружелюбно и вежливо.', '«Please?» сөзінде дауысты жоғары көтеру сыпайы естіледі.'],
      },
      {
        text: 'I was wondering if you happen to have a quiet table near the window.',
        ru: 'Я хотел узнать, нет ли у вас тихого столика у окна.',
        kk: 'Терезенің жанында тыныш үстел бар ма екен деп сұрайын деген едім.',
        stress: ['wondering', 'quiet', 'table', 'window'],
        tip: ['«I was wondering if...» — идеальная вежливая конструкция для A2→B2.', '«I was wondering if...» — A2-ден B2-ге дейін мінсіз сыпайы құрылым.'],
      },
      {
        text: "Sorry to bother you, would you mind keeping an eye on my bag for a second?",
        ru: 'Простите за беспокойство, не присмотрите за моей сумкой секундочку?',
        kk: 'Мазалағаныма кешіріңіз, сөмкеме бір секунд қарай тұрасыз ба?',
        stress: ['bother', 'mind', 'eye', 'second'],
        tip: ['В «keeping an eye on» соединяй слова плавно: keeping-an-eye-on.', '«Keeping an eye on» сөздерін үзбей бірге оқы.'],
      },
      {
        text: 'This neighbourhood has changed so much since they opened the new park.',
        ru: 'Этот район так сильно изменился с тех пор, как открыли новый парк.',
        kk: 'Жаңа саябақ ашылғалы бері бұл аудан қатты өзгерді.',
        stress: ['neighbourhood', 'changed', 'opened', 'park'],
        tip: ['Выдели «so much» эмоционально — в Speaking важна выразительность.', '«So much» сөзін эмоциямен ерекшеле — Speaking-те бұл өте маңызды.'],
      },
      {
        text: "Let's grab lunch sometime next week once your exams are finally over.",
        ru: 'Давай как-нибудь пообедаем на следующей неделе, когда твои экзамены наконец закончатся.',
        kk: 'Емтихандарың аяқталған соң, келесі аптада бірге түскі ас ішейік.',
        stress: ['grab', 'lunch', 'next', 'over'],
        tip: ['Короче артикли, чётче смысловые слова: «grab», «lunch», «over».', 'Артикльдерді қысқа, ал «grab», «lunch», «over» сөздерін анық айт.'],
      },
      {
        text: 'Thanks a million for your help — I really appreciate it.',
        ru: 'Огромное спасибо за помощь — я это очень ценю.',
        kk: 'Көмегіңізге мың алғыс — мен мұны қатты бағалаймын.',
        stress: ['million', 'help', 'really', 'appreciate'],
        tip: ['«Thanks a million» звучит гораздо живее обычного «Thank you».', '«Thanks a million» қарапайым «Thank you»-дан әлдеқайда табиғи естіледі.'],
      },
    ],
  },
  {
    id: 'sh-pron-linking',
    title: ['Произношение: Сливание звуков и ритм', 'Айтылым: Дыбыстардың бірігуі және ырғақ'],
    category: 'pronunciation',
    cefr: 'B1',
    accent: 'Accent Drill',
    bandTarget: '7.5+',
    free: true,
    blurb: ['Убираем пословное чтение: connected speech, редукция и ударные доли.', 'Сөзбе-сөз оқудан арылу: байланысқан сөйлеу, редукция және екпін ырғағы.'],
    lines: [
      {
        text: 'Pick up a book and read it out loud for five minutes every evening.',
        ru: 'Возьми книгу и читай её вслух по пять минут каждый вечер.',
        kk: 'Кітап алып, күн сайын кешке бес минут дауыстап оқы.',
        stress: ['Pick', 'book', 'read', 'five'],
        tip: ['Соединяй согласную с гласной: pick_up_a, read_it_out.', 'Дауыссызды дауыстымен қос: pick_up_a, read_it_out.'],
      },
      {
        text: 'Most of us tend to rush when we get nervous in front of an examiner.',
        ru: 'Большинство из нас склонны торопиться, когда нервничают перед экзаменатором.',
        kk: 'Көбіміз емтихан алушының алдында қобалжығанда асығып кетеміз.',
        stress: ['Most', 'rush', 'nervous', 'examiner'],
        tip: ['«of» и «to» звучат очень тихо и быстро (/əv/, /tə/).', '«of» және «to» сөздерін өте қысқа әрі жеңіл айт (/əv/, /tə/).'],
      },
      {
        text: 'Slow down on purpose so every single consonant lands cleanly.',
        ru: 'Замедляйся намеренно, чтобы каждый согласный звук звучал чисто.',
        kk: 'Әрбір дауыссыз дыбыс таза естілуі үшін әдейі сәл баяула.',
        stress: ['Slow', 'purpose', 'every', 'cleanly'],
        tip: ['Не глотай -nd в «lands» и -t в «single consonant».', '«Lands» пен «consonant» соңындағы дыбыстарды жұтып қойма.'],
      },
      {
        text: "What's interesting is that clear rhythm matters far more than having no accent.",
        ru: 'Интересно то, что чёткий ритм важнее, чем полное отсутствие акцента.',
        kk: 'Қызығы сол, акценттің мүлде болмауынан гөрі анық ырғақ әлдеқайда маңызды.',
        stress: ['interesting', 'clear', 'rhythm', 'accent'],
        tip: ['В слове «interesting» три слога: IN-truh-sting, а не четыре.', '«Interesting» сөзі үш буынмен айтылады: IN-truh-sting.'],
      },
      {
        text: 'Try raising your pitch slightly at commas to signal that another idea is coming.',
        ru: 'Пробуй слегка поднимать тон на запятых, показывая, что мысль продолжается.',
        kk: 'Ойдың жалғасатынын білдіру үшін үтірде дауыс ырғағын сәл көтеріп көр.',
        stress: ['raising', 'pitch', 'commas', 'another'],
        tip: ['Восходящий тон в середине фразы не даёт речи звучать монотонно.', 'Сөйлем ортасындағы көтеріңкі тон дауыстың бірсарынды шығуына жол бермейді.'],
      },
      {
        text: 'Then drop your tone firmly on the final word to close your point.',
        ru: 'Затем твёрдо опусти тон на последнем слове, чтобы завершить мысль.',
        kk: 'Содан кейін ойыңды аяқтау үшін соңғы сөзде дауысты нық түсір.',
        stress: ['drop', 'firmly', 'final', 'close'],
        tip: ['Нисходящая интонация в конце сигнализирует экзаменатору о законченности мысли.', 'Соңындағы түсетін интонация ойдың аяқталғанын анық көрсетеді.'],
      },
    ],
  },
  {
    id: 'sh-p2-journey',
    title: ['Speaking Part 2: Незабываемое путешествие', 'Speaking Part 2: Ұмытылмас саяхат'],
    category: 'speaking',
    cefr: 'B2',
    accent: 'Band 8.5 Model',
    bandTarget: '8.5',
    blurb: ['Рассказ на 2 минуты с живыми деталями, инверсией и контрастом эмоций.', 'Жанды детальдар мен эмоциялар контрасты бар 2 минуттық үлгі әңгіме.'],
    lines: [
      {
        text: "One trip that immediately springs to mind is a spontaneous train journey across the mountains last autumn.",
        ru: 'Первая поездка, которая сразу приходит на ум — спонтанное путешествие на поезде через горы прошлой осенью.',
        kk: 'Бірден ойға келетін сапар — өткен күзде таулар арқылы пойызбен жасаған күтпеген саяхатым.',
        stress: ['immediately', 'springs', 'spontaneous', 'autumn'],
        tip: ['Фраза «immediately springs to mind» моментально задаёт планку Band 8.', '«Immediately springs to mind» тіркесі бірден Band 8 деңгейін көрсетеді.'],
      },
      {
        text: "At first, I'd hesitated to go because the weather forecast looked pretty gloomy.",
        ru: 'Сначала я сомневался, ехать ли, потому что прогноз погоды казался довольно мрачным.',
        kk: 'Басында ауа райы болжамы бұлыңғыр көрінгендіктен, баруға екіойлы болдым.',
        stress: ['hesitated', 'weather', 'pretty', 'gloomy'],
        tip: ['Past Perfect «I\'d hesitated» показывает хороший грамматический диапазон.', 'Past Perfect «I\'d hesitated» грамматикалық ауқымды жақсы көрсетеді.'],
      },
      {
        text: 'However, the moment the train climbed above the fog, the whole valley was glowing in golden sunlight.',
        ru: 'Однако в тот миг, когда поезд поднялся над туманом, вся долина засияла в золотом солнечном свете.',
        kk: 'Алайда пойыз тұманнан жоғары көтерілген сәтте бүкіл аңғар алтын күн сәулесіне бөленді.',
        stress: ['moment', 'climbed', 'glowing', 'sunlight'],
        tip: ['Чётко выделяй образные слова «glowing» и «golden» — визуализируй сцену.', '«Glowing» және «golden» сөздерін бейнелі етіп айт.'],
      },
      {
        text: 'Without a mobile signal for hours, passengers actually put their phones away and started chatting.',
        ru: 'Оставшись без связи на несколько часов, пассажиры убрали телефоны и начали общаться.',
        kk: 'Бірнеше сағат бойы байланыс болмаған соң, жолаушылар телефондарын қойып, сөйлесе бастады.',
        stress: ['Without', 'signal', 'actually', 'chatting'],
        tip: ['«Put their phones away» связывается с лёгкой паузой перед «and».', '«Put their phones away» тіркесінен кейін жеңіл үзіліс жаса.'],
      },
      {
        text: 'What struck me most was how liberating it felt to disconnect from constant notifications.',
        ru: 'Больше всего меня поразило, каким освобождающим оказалось отключение от постоянных уведомлений.',
        kk: 'Мені ең қатты таңғалдырғаны — үздіксіз хабарландырулардан ажыраудың қаншалықты еркіндік бергені.',
        stress: ['struck', 'most', 'liberating', 'disconnect'],
        tip: ['«What struck me most was...» — мощная Cleft-структура для Part 2.', '«What struck me most was...» — Part 2-ге өте тиімді күрделі құрылым.'],
      },
      {
        text: 'Even now, whenever life feels overwhelming, I look back on that weekend to slow down.',
        ru: 'Даже сейчас, когда жизнь кажется перегруженной, я вспоминаю те выходные, чтобы притормозить.',
        kk: 'Қазір де өмір тым қарбалас көрінгенде, баяулау үшін сол демалысты еске аламын.',
        stress: ['whenever', 'overwhelming', 'look', 'weekend'],
        tip: ['Финальная рефлексия связывает прошлое и настоящее на высоком уровне.', 'Соңғы қорытынды өткен мен қазіргіні әдемі байланыстырады.'],
      },
    ],
  },
  {
    id: 'sh-p2-skill',
    title: ['Speaking Part 2: Полезный навык', 'Speaking Part 2: Пайдалы дағды'],
    category: 'speaking',
    cefr: 'B2',
    accent: 'Band 8.5 Model',
    bandTarget: '8.5',
    blurb: ['Идиомы прогресса и преодоления трудностей на примере изучения навыка.', 'Жаңа дағдыны меңгеру мысалында прогресс идиомалары.'],
    lines: [
      {
        text: 'A practical skill that has completely transformed my routine is touch typing without looking at the keyboard.',
        ru: 'Практический навык, который полностью изменил мою рутину — слепая печать без взгляда на клавиатуру.',
        kk: 'Күнделікті жұмысымды түбегейлі өзгерткен пайдалы дағды — пернетақтаға қарамай теру.',
        stress: ['practical', 'completely', 'transformed', 'keyboard'],
        tip: ['Определительное придаточное «that has completely...» добавляет вес первому предложению.', 'Алғашқы сөйлемдегі күрделі анықтауыш сөйлем деңгейін бірден көтереді.'],
      },
      {
        text: 'During my first week, the learning curve felt painfully steep and frustrating.',
        ru: 'В первую неделю кривая обучения казалась мучительно крутой и раздражающей.',
        kk: 'Алғашқы аптада үйрену үдерісі тым ауыр әрі жүйкеге тиетіндей көрінді.',
        stress: ['first', 'learning', 'painfully', 'steep'],
        tip: ['Коллокация «steep learning curve» отлично заменяет простое «very hard».', '«Steep learning curve» тіркесі қарапайым «very hard» орнына керемет жарайды.'],
      },
      {
        text: 'I must have made hundreds of silly typos before my fingers finally built muscle memory.',
        ru: 'Наверное, я сделал сотни глупых опечаток, пока пальцы наконец не выработали мышечную память.',
        kk: 'Саусақтарым бұлшықет жадын қалыптастырғанша жүздеген ұсақ қате жіберген болармын.',
        stress: ['hundreds', 'silly', 'finally', 'muscle'],
        tip: ['Модальная догадка «I must have made...» звучит очень естественно.', '«I must have made...» болжам құрылымы өте табиғи естіледі.'],
      },
      {
        text: 'Instead of chasing speed right away, I forced myself to focus strictly on accuracy.',
        ru: 'Вместо того чтобы сразу гнаться за скоростью, я заставил себя сосредоточиться строго на точности.',
        kk: 'Бірден жылдамдық қумай, назарымды тек дәлдікке аударуға тырыстым.',
        stress: ['chasing', 'speed', 'strictly', 'accuracy'],
        tip: ['Контраст «chasing speed» ↔ «strictly on accuracy» выделяй интонацией.', 'Жылдамдық пен дәлдік арасындағы қарама-қайшылықты дауыспен ерекшеле.'],
      },
      {
        text: 'Once it clicked, writing essays became twice as fast because I stopped losing my train of thought.',
        ru: 'Как только всё сложилось, писать эссе стало вдвое быстрее, потому что я перестал терять ход мысли.',
        kk: 'Қалыпқа түскен соң, ойым үзілмейтін болғандықтан эссе жазу екі есе жылдамдады.',
        stress: ['clicked', 'twice', 'losing', 'thought'],
        tip: ['Выражения «once it clicked» и «train of thought» — золото для Fluency.', '«Once it clicked» пен «train of thought» — сөйлеу еркіндігі үшін таптырмас тіркес.'],
      },
      {
        text: 'Looking back, twenty minutes of daily discipline easily beat marathon weekend sessions.',
        ru: 'Оглядываясь назад, двадцать минут ежедневной дисциплины легко победили марафоны по выходным.',
        kk: 'Артқа қарасам, күн сайынғы жиырма минуттық тәртіп демалыстағы ұзақ сабақтардан әлдеқайда тиімді болды.',
        stress: ['twenty', 'daily', 'discipline', 'marathon'],
        tip: ['Пауза после вводного «Looking back,» подчёркивает структуру рассказа.', '«Looking back,» сөзінен кейін қысқа кідіріс жаса.'],
      },
    ],
  },
  {
    id: 'sh-p3-ai-work',
    title: ['Speaking Part 3: ИИ и будущее работы', 'Speaking Part 3: ЖИ және жұмыстың болашағы'],
    category: 'speaking',
    cefr: 'C1',
    accent: 'Band 9.0 Model',
    bandTarget: '8.5+',
    blurb: ['Абстрактная аргументация с балансом плюсов, рисков и оговорок для Band 8–9.', 'Band 8–9 деңгейіндегі дәлелдеу, тәуекел мен салыстыру аргументтері.'],
    lines: [
      {
        text: 'It is widely acknowledged that artificial intelligence will reshape routine desk jobs faster than expected.',
        ru: 'Широко признано, что искусственный интеллект изменит рутинную офисную работу быстрее, чем ожидалось.',
        kk: 'Жасанды интеллект күнделікті кеңсе жұмысын күтілгеннен тезірек өзгертетіні кеңінен мойындалған.',
        stress: ['widely', 'acknowledged', 'reshape', 'expected'],
        tip: ['Отличное безличное вступление для Part 3 вместо простого «I think».', 'Part 3-те «I think» орнына тамаша академиялық кіріспе.'],
      },
      {
        text: 'On the one hand, automating repetitive paperwork frees specialists to tackle complex creative decisions.',
        ru: 'С одной стороны, автоматизация рутинной бумажной работы освобождает специалистов для сложных творческих решений.',
        kk: 'Бір жағынан, қайталанатын қағазбастылықты автоматтандыру мамандарды күрделі шешімдерге босатады.',
        stress: ['automating', 'repetitive', 'complex', 'creative'],
        tip: ['Проговаривай все слоги в слове «repetitive»: re-PE-ti-tive.', '«Repetitive» сөзіндегі барлық буынды анық айт.'],
      },
      {
        text: 'Having said that, entry-level workers could struggle if fewer junior roles are available to learn on.',
        ru: 'Тем не менее, начинающие специалисты могут столкнуться с трудностями, если станет меньше стартовых вакансий для обучения.',
        kk: 'Дегенмен, үйренуге арналған бастапқы орындар азайса, жас мамандарға қиын болуы мүмкін.',
        stress: ['Having', 'struggle', 'junior', 'available'],
        tip: ['«Having said that,» звучит зрелее, чем заезженное «However».', '«Having said that» қарапайым «However»-ге қарағанда табиғи естіледі.'],
      },
      {
        text: 'For this reason, adaptability and critical thinking are rapidly becoming more valuable than pure memorisation.',
        ru: 'По этой причине адаптивность и критическое мышление стремительно становятся ценнее простого заучивания.',
        kk: 'Осы себепті бейімделгіштік пен сыни ойлау жай жаттаудан тезірек бағалана бастады.',
        stress: ['adaptability', 'critical', 'valuable', 'memorisation'],
        tip: ['Ударение в «adaptability» падает на предпоследний слог: a-dap-ta-BI-li-ty.', '«Adaptability» сөзінде екпінді -BI- буынына түсір.'],
      },
      {
        text: 'Universities also bear responsibility for updating curricula rather than testing outdated habits.',
        ru: 'Университеты также несут ответственность за обновление программ, а не проверку устаревших навыков.',
        kk: 'Университеттер де ескірген дағдыларды тексермей, оқу бағдарламаларын жаңартуға жауапты.',
        stress: ['Universities', 'responsibility', 'curricula', 'outdated'],
        tip: ['Множественное число «curricula» /kəˈrɪkjələ/ демонстрирует уровень C1.', '«Curricula» сөзін дұрыс айту C1 сөздік қорын көрсетеді.'],
      },
      {
        text: 'Ultimately, the technology itself is neutral; what truly counts is how fairly societies distribute its gains.',
        ru: 'В конечном счёте сама технология нейтральна; по-настоящему важно, насколько справедливо общества распределяют её плоды.',
        kk: 'Түптеп келгенде, технологияның өзі бейтарап; бастысы — қоғам оның пайдасын қаншалықты әділ бөлісетінінде.',
        stress: ['Ultimately', 'neutral', 'counts', 'fairly'],
        tip: ['Короткая пауза на точке с запятой усилит финальный вывод.', 'Үтір-нүктеде қысқа кідіріс жасасаң, қорытынды салмақты шығады.'],
      },
    ],
  },
  {
    id: 'sh-p3-cities',
    title: ['Speaking Part 3: Города будущего', 'Speaking Part 3: Болашақ қалалары'],
    category: 'speaking',
    cefr: 'C1',
    accent: 'Band 8.5 Model',
    bandTarget: '8.5',
    blurb: ['Урбанистика, экология и общественный транспорт в формате академической беседы.', 'Урбанистика, экология және қоғамдық көлік туралы академиялық пікір алмасу.'],
    lines: [
      {
        text: 'Rapid urbanisation has pushed many capitals to invest heavily in reliable public transit.',
        ru: 'Стремительная урбанизация подтолкнула многие столицы к крупным инвестициям в надёжный общественный транспорт.',
        kk: 'Жылдам урбанизация көптеген астаналарды сенімді қоғамдық көлікке ірі инвестиция салуға итермеледі.',
        stress: ['Rapid', 'urbanisation', 'invest', 'transit'],
        tip: ['Выделяй коллокацию «invest heavily» — так звучит естественная лексика.', '«Invest heavily» тіркесін бірге екпінмен айт.'],
      },
      {
        text: 'When buses and trams are punctual, commuters willingly leave private cars in their garages.',
        ru: 'Когда автобусы и трамваи приходят по расписанию, жители охотно оставляют личные машины в гаражах.',
        kk: 'Автобустар мен трамвайлар кестемен жүрсе, тұрғындар жеке көлігін үйінде қуана қалдырады.',
        stress: ['punctual', 'commuters', 'willingly', 'garages'],
        tip: ['Уверенный переход «punctual» → «commuters» — ключевые слова темы Cities.', '«Punctual» және «commuters» сөздерін анық дыбыста.'],
      },
      {
        text: 'Green corridors and shaded walkways also curb summer heat while encouraging daily movement.',
        ru: 'Зелёные коридоры и тенистые аллеи снижают летнюю жару и поощряют ежедневную ходьбу.',
        kk: 'Жасыл дәліздер мен көлеңкелі жолдар жазғы ыстықты басып, күнделікті серуенді ынталандырады.',
        stress: ['Green', 'shaded', 'curb', 'movement'],
        tip: ['Глагол «curb» (сдерживать) — отличный академический синоним «reduce».', '«Curb» етістігі — «reduce» сөзінің тамаша академиялық синонимі.'],
      },
      {
        text: 'Admittedly, retrofitting historic districts with bike lanes can spark fierce local debate.',
        ru: 'Признаться, переоборудование исторических районов велодорожками порой вызывает бурные споры.',
        kk: 'Шынында, тарихи аудандарға веложол салу кейде қызу пікірталас тудыруы мүмкін.',
        stress: ['Admittedly', 'historic', 'fierce', 'debate'],
        tip: ['Наречие уступки «Admittedly,» показывает умение видеть обе стороны.', '«Admittedly,» сөзі екі жақты пікірді ескере алатыныңды көрсетеді.'],
      },
      {
        text: 'Yet without bold planning, traffic congestion quietly drains billions in wasted productivity.',
        ru: 'Но без смелого планирования пробки незаметно съедают миллиарды из-за потерянной продуктивности.',
        kk: 'Алайда батыл жоспарлаусыз кептелістер өнімділікті төмендетіп, миллиардтаған шығын әкеледі.',
        stress: ['bold', 'congestion', 'drains', 'productivity'],
        tip: ['«Traffic congestion» и «wasted productivity» произноси чётко и без спешки.', '«Traffic congestion» тіркесін асықпай анық айт.'],
      },
      {
        text: 'Ultimately, the healthiest cities are designed around human footsteps rather than highway lanes.',
        ru: 'В итоге самые здоровые города проектируются вокруг шагов человека, а не полос шоссе.',
        kk: 'Соңында ең қолайлы қалалар тас жолдарға емес, жаяу жүргіншілерге арнап жобаланады.',
        stress: ['healthiest', 'human', 'footsteps', 'highway'],
        tip: ['Метафора «around human footsteps» запоминается экзаменатору.', '«Human footsteps» бейнелі тіркесі әсерлі естіледі.'],
      },
    ],
  },
  {
    id: 'sh-acad-sleep',
    title: ['Academic: Сон и память', 'Academic: Ұйқы және жады'],
    category: 'academic',
    cefr: 'C1',
    accent: 'Academic UK',
    bandTarget: '8.0+',
    blurb: ['Ритм лекции Section 4 из Listening и Reading: причины, механизмы, научные выводы.', 'Listening Section 4 және Reading форматындағы академиялық дәріс ырғағы.'],
    lines: [
      {
        text: 'Far from being passive rest, deep sleep acts as an overnight filing system for fragile memories.',
        ru: 'Глубокий сон — это не пассивный отдых, а ночная система сортировки хрупких воспоминаний.',
        kk: 'Терең ұйқы жай тынығу емес, жаңа естеліктерді реттейтін түнгі жүйе іспетті.',
        stress: ['passive', 'deep', 'overnight', 'fragile'],
        tip: ['«Far from being...» — сильный способ оспорить миф в начале абзаца.', '«Far from being...» — ойды бастаудың мықты академиялық тәсілі.'],
      },
      {
        text: 'During slow-wave sleep, the hippocampus replays newly acquired facts to the neocortex.',
        ru: 'Во время медленного сна гиппокамп заново проигрывает недавно усвоенные факты в неокортекс.',
        kk: 'Баяу ұйқы кезінде гиппокамп жаңа деректерді неокортекске қайталап жібереді.',
        stress: ['slow-wave', 'hippocampus', 'replays', 'newly'],
        tip: ['Разбей сложное слово по слогам: hip-po-CAM-pus.', '«Hippocampus» сөзін буынға бөліп жаттық: hip-po-CAM-pus.'],
      },
      {
        text: 'Consequently, pulling an all-nighter before an exam severely undermines long-term retention.',
        ru: 'Следовательно, бессонная ночь перед экзаменом серьёзно подрывает долгосрочное запоминание.',
        kk: 'Сондықтан емтихан алдында түні бойы ұйықтамау ұзақ мерзімді есте сақтауды бұзады.',
        stress: ['Consequently', 'all-nighter', 'severely', 'retention'],
        tip: ['Сделай короткую паузу после «Consequently,» и выдели «severely».', '«Consequently» сөзінен кейін кідіріс жасап, «severely» сөзіне екпін бер.'],
      },
      {
        text: 'Experimental evidence also shows that sleep deprivation weakens emotional regulation by forty percent.',
        ru: 'Экспериментальные данные также показывают, что нехватка сна ослабляет контроль эмоций на сорок процентов.',
        kk: 'Тәжірибелік деректер ұйқы жетіспеушілігі эмоцияны бақылауды қырық пайызға төмендететінін көрсетеді.',
        stress: ['evidence', 'deprivation', 'emotional', 'forty'],
        tip: ['В научном тексте числа («forty percent») проговаривай чётко и ровно.', 'Ғылыми мәтінде сандарды («forty percent») анық әрі байсалды айт.'],
      },
      {
        text: 'Even brief daytime naps can restore focus, provided they end before deep sleep begins.',
        ru: 'Даже короткий дневной сон способен вернуть концентрацию, если заканчивается до начала глубокой фазы.',
        kk: 'Тіпті күндізгі қысқа мызғу да, егер терең ұйқыға кетпей тұрып оянса, зейінді қалпына келтіреді.',
        stress: ['brief', 'restore', 'provided', 'deep'],
        tip: ['«Provided» здесь означает «при условии, что» — полезный маркер уровня C1.', '«Provided» мұнда «шартымен» деген мағынада — C1 деңгейінің белгісі.'],
      },
      {
        text: 'Consistent bedtimes therefore outperform occasional catch-up sleep over the weekend.',
        ru: 'Поэтому стабильное время отхода ко сну эффективнее попыток отоспаться в выходные.',
        kk: 'Сондықтан тұрақты ұйқы уақыты демалыста ұйқы қандырудан әлдеқайда тиімді.',
        stress: ['Consistent', 'outperform', 'occasional', 'weekend'],
        tip: ['Выдели «therefore» внутри предложения лёгким ударением.', 'Сөйлем ішіндегі «therefore» сөзін жеңіл екпінмен ерекшеле.'],
      },
    ],
  },
  {
    id: 'sh-acad-urban',
    title: ['Academic: Тепловые острова городов', 'Academic: Қалалық жылу аралдары'],
    category: 'academic',
    cefr: 'B2',
    accent: 'Academic UK',
    bandTarget: '7.5+',
    blurb: ['Научно-популярный стиль IELTS Reading: сравнение данных и причины явлений.', 'IELTS Reading стиліндегі ғылыми-көпшілік баяндау және себеп-салдар.'],
    lines: [
      {
        text: 'Dense concrete centres regularly register temperatures several degrees higher than nearby farmland.',
        ru: 'Плотные бетонные центры регулярно фиксируют температуру на несколько градусов выше, чем соседние поля.',
        kk: 'Тығыз бетонды орталықтарда ауа температурасы маңайдағы егістіктерден бірнеше градусқа жоғары болады.',
        stress: ['Dense', 'concrete', 'temperatures', 'higher'],
        tip: ['«Temperatures» обычно звучит в три слога: TEM-pruh-churz.', '«Temperatures» сөзі көбіне үш буын болып оқылады: TEM-pruh-churz.'],
      },
      {
        text: 'Dark tarmac absorbs solar radiation throughout the afternoon and releases heat long after sunset.',
        ru: 'Тёмный асфальт поглощает солнечную радиацию весь день и отдаёт тепло ещё долго после заката.',
        kk: 'Қою асфальт күн бойы күн сәулесін сіңіріп, күн батқан соң да жылу бөле береді.',
        stress: ['absorbs', 'solar', 'releases', 'sunset'],
        tip: ['Параллельные глаголы «absorbs ... and releases» читаются с ровным балансом.', '«Absorbs ... and releases» етістіктерін бірдей екпінмен теңестіріп айт.'],
      },
      {
        text: 'To counter this effect, planners are painting rooftops pale white and expanding street canopies.',
        ru: 'Чтобы ослабить этот эффект, архитекторы красят крыши в светло-белый цвет и расширяют кроны уличных деревьев.',
        kk: 'Бұл әсерді азайту үшін сәулетшілер шатырларды ақ түске бояп, көше ағаштарын көбейтуде.',
        stress: ['counter', 'pale', 'white', 'canopies'],
        tip: ['Ударение в «canopies» падает на первый слог: CA-nuh-peez.', '«Canopies» сөзінде екпін бірінші буынға түседі.'],
      },
      {
        text: 'Light-coloured surfaces reflect incoming rays instead of trapping warmth inside buildings.',
        ru: 'Светлые поверхности отражают падающие лучи, не запирая тепло внутри зданий.',
        kk: 'Ашық түсті беттер жылуды ғимарат ішінде ұстамай, сәулені кері шағылыстырады.',
        stress: ['reflect', 'incoming', 'trapping', 'warmth'],
        tip: ['Различай звонкий /r/ и чёткий /θ/ в конце «warmth».', '«Warmth» соңындағы /θ/ дыбысын анық шығар.'],
      },
      {
        text: 'Meanwhile, neighbourhood trees cool pavements by up to ten degrees through natural evaporation.',
        ru: 'Тем временем городские деревья охлаждают тротуары до десяти градусов за счёт естественного испарения.',
        kk: 'Сонымен қатар көше ағаштары табиғи булану арқылы тротуарларды он градусқа дейін салқындатады.',
        stress: ['trees', 'cool', 'ten', 'evaporation'],
        tip: ['Читай ровно по смысловым группам: «Meanwhile, / neighbourhood trees / cool pavements».', 'Сөйлемді мағыналық топтарға бөліп оқы.'],
      },
      {
        text: 'Even modest green upgrades noticeably trim air-conditioning demand during peak heatwaves.',
        ru: 'Даже скромное озеленение заметно снижает нагрузку на кондиционеры в пик жары.',
        kk: 'Тіпті шағын көгалдандыру да аптап ыстықта кондиционерлерге түсетін салмақты байқаларлықтай азайтады.',
        stress: ['modest', 'noticeably', 'trim', 'heatwaves'],
        tip: ['«Trim demand» — лаконичный синоним выражения «reduce electricity usage».', '«Trim demand» — қысқа әрі дәл академиялық тіркес.'],
      },
    ],
  },
  {
    id: 'sh-acad-econ',
    title: ['Academic: Поведенческая экономика', 'Academic: Мінез-құлық экономикасы'],
    category: 'academic',
    cefr: 'C1',
    accent: 'Academic UK',
    bandTarget: '8.5+',
    blurb: ['Лекционная речь с примерами «подталкиваний» (nudges) и принятием решений.', 'Шешім қабылдау және «итермелеу» (nudge) мысалдары бар дәріс үлгісі.'],
    lines: [
      {
        text: 'Traditional economics once assumed that consumers always weigh every option with cold logic.',
        ru: 'Традиционная экономика когда-то предполагала, что потребители всегда взвешивают каждый вариант с холодной логикой.',
        kk: 'Дәстүрлі экономика тұтынушылар әрқашан барлық нұсқаны салқын ақылмен өлшейді деп есептеген.',
        stress: ['Traditional', 'assumed', 'weigh', 'logic'],
        tip: ['В фразе «cold logic» оба слова ударны и звучат весомо.', '«Cold logic» тіркесіндегі екі сөзге де салмақты екпін түсір.'],
      },
      {
        text: 'In practice, busy people rely heavily on mental shortcuts and default settings.',
        ru: 'На практике занятые люди сильно полагаются на ментальные ярлыки и настройки по умолчанию.',
        kk: 'Іс жүзінде қолы тимейтін адамдар ойша қысқа жолдар мен әдепкі баптауларға сүйенеді.',
        stress: ['practice', 'shortcuts', 'default', 'settings'],
        tip: ['«Default» имеет ударение на втором слоге: de-FAULT.', '«Default» сөзінде екпін екінші буынға түседі: de-FAULT.'],
      },
      {
        text: 'A simple nudge alters how choices appear without banning any product or raising taxes.',
        ru: 'Простой «надж» меняет подачу выбора, не запрещая товары и не повышая налоги.',
        kk: 'Қарапайым «надж» тауарларға тыйым салмай не салық өсірмей-ақ, таңдауды ұсыну тәсілін өзгертеді.',
        stress: ['simple', 'nudge', 'alters', 'banning'],
        tip: ['Чёткий контраст «without banning ... or raising» читается на одном дыхании.', '«Without banning ... or raising» бөлігін бір ырғақпен айт.'],
      },
      {
        text: 'Placing fresh fruit at eye level in cafeterias gently steers students toward healthier lunches.',
        ru: 'Размещение свежих фруктов на уровне глаз в столовых мягко направляет студентов к более здоровому обеду.',
        kk: 'Асханада жаңа піскен жемістерді көз деңгейіне қою оқушыларды пайдалы асқа байқаусыз бағыттайды.',
        stress: ['fresh', 'eye', 'steers', 'healthier'],
        tip: ['Образный глагол «steers» отлично заменяет банальное «helps».', '«Steers» етістігі қарапайым «helps» сөзінен әлдеқайда көркем.'],
      },
      {
        text: 'Automatic enrolment in pension schemes likewise boosts participation overnight.',
        ru: 'Автоматическое включение в пенсионные программы аналогичным образом мгновенно повышает участие.',
        kk: 'Зейнетақы бағдарламаларына автоматты тіркеу де қатысу деңгейін бірден арттырады.',
        stress: ['Automatic', 'enrolment', 'likewise', 'overnight'],
        tip: ['«Likewise» — элегантная замена слова «also» в академическом письме и речи.', '«Likewise» — академиялық стильдегі «also» сөзінің әдемі баламасы.'],
      },
      {
        text: 'Critics still warn that subtle persuasion requires transparent rules to protect public trust.',
        ru: 'Критики по-прежнему предупреждают, что тонкое убеждение требует прозрачных правил для защиты доверия общества.',
        kk: 'Сыншылар әлі де мұндай ықпал қоғам сенімін сақтау үшін ашық ережелерді талап ететінін ескертеді.',
        stress: ['warn', 'subtle', 'transparent', 'trust'],
        tip: ['Внимание: буква «b» в слове «subtle» НЕ читается — /ˈsʌtəl/.', 'Назар аудар: «subtle» сөзінде «b» әрпі оқылмайды — /ˈsʌtəl/.'],
      },
    ],
  },
  {
    id: 'sh-daily-tutorial',
    title: ['Кампус: Обсуждение проекта (Section 3)', 'Кампус: Жобаны талқылау (Section 3)'],
    category: 'daily',
    cefr: 'B2',
    accent: 'Campus UK',
    bandTarget: '7.5+',
    blurb: ['Живая речь студентов: вежливое несогласие, уточнения и договорённости.', 'Студенттердің тірі диалогы: сыпайы келіспеу, нақтылау және жоспарлау.'],
    lines: [
      {
        text: 'Before we divide the slides, should we check what Dr Patel meant about the sample size?',
        ru: 'Прежде чем делить слайды, проверим, что доктор Патель имел в виду насчёт размера выборки?',
        kk: 'Слайдтарды бөлмес бұрын, доктор Пательдің іріктеу көлемі туралы не меңзегенін нақтылап алсақ қайтеді?',
        stress: ['divide', 'slides', 'meant', 'sample'],
        tip: ['Лёгкое повышение голоса в вопросах с «should we...?» звучит вовлечённо.', '«Should we...?» сұрағында дауыстың сәл көтерілуі табиғи естіледі.'],
      },
      {
        text: 'I see your point, though narrowing the survey to first-year students might skew our findings.',
        ru: 'Я понимаю твою мысль, хотя сужение опроса до первокурсников может исказить наши выводы.',
        kk: 'Ойыңды түсіндім, бірақ сауалнаманы тек бірінші курстармен шектеу нәтижені бұрмалауы мүмкін.',
        stress: ['point', 'narrowing', 'skew', 'findings'],
        tip: ['Формула вежливого несогласия для Listening и Speaking: «I see your point, though...».', 'Сыпайы қарсы пікір формуласы: «I see your point, though...».'],
      },
      {
        text: 'Fair enough — what if we interview sixty people from three separate faculties instead?',
        ru: 'Логично — а что, если вместо этого опросить шестьдесят человек с трёх разных факультетов?',
        kk: 'Орынды — оның орнына үш түрлі факультеттен алпыс адамнан сауалнама алсақ ше?',
        stress: ['Fair', 'sixty', 'three', 'separate'],
        tip: ['«Fair enough» — самая частая реакция согласия в Listening Section 3.', '«Fair enough» — Listening Section 3-те жиі кездесетін келісу тіркесі.'],
      },
      {
        text: 'That sounds way more balanced, and I can draft the questionnaire by Thursday noon.',
        ru: 'Это звучит намного более сбалансированно, а я могу набросать анкету к полудню четверга.',
        kk: 'Бұл әлдеқайда теңгерімді естіледі, ал мен бейсенбі түске дейін сауалнама жобасын жасай аламын.',
        stress: ['balanced', 'draft', 'Thursday', 'noon'],
        tip: ['Слово «questionnaire» чётко делится: kwes-chuh-NAIR.', '«Questionnaire» сөзінің екпіні соңында: kwes-chuh-NAIR.'],
      },
      {
        text: 'Wait, I thought the bibliography had to follow Harvard style rather than footnotes.',
        ru: 'Постой, я думал, список литературы должен быть в стиле Harvard, а не в сносках.',
        kk: 'Тоқта, библиография сілтеме ретінде емес, Harvard стилінде болуы керек деп ойлап едім.',
        stress: ['thought', 'bibliography', 'Harvard', 'footnotes'],
        tip: ['Обрати внимание на исправление ошибки — классическая ловушка экзамена.', 'Мұндай түзету сөздері емтихандағы басты тұзақтардың бірі.'],
      },
      {
        text: 'Good catch! Let us run a quick rehearsal tomorrow morning so nothing surprises us.',
        ru: 'Хорошо, что заметил! Давай проведём быструю репетицию завтра утром, чтобы без сюрпризов.',
        kk: 'Жақсы байқадың! Ештеңе тосынсый болмауы үшін ертең таңертең қысқа дайындық өткізейік.',
        stress: ['catch', 'rehearsal', 'tomorrow', 'surprises'],
        tip: ['Идиома «Good catch!» моментально оживляет диалог.', '«Good catch!» тіркесі диалогты бірден жандандырады.'],
      },
    ],
  },
  {
    id: 'sh-pron-hedging',
    title: ['Произношение: Уверенность и смягчение', 'Айтылым: Сенімді интонация және жұмсарту'],
    category: 'pronunciation',
    cefr: 'C1',
    accent: 'Accent Drill',
    bandTarget: '8.5+',
    blurb: ['Как не звучать категорично: академический hedging, паузы и интонация Band 8+.', 'Тым кесіп айтпау: академиялық hedging, кідірістер және Band 8+ интонациясы.'],
    lines: [
      {
        text: 'By and large, stricter screen policies appear to help younger pupils concentrate.',
        ru: 'В целом, более строгие правила в отношении экранов, по-видимому, помогают младшим школьникам сосредоточиться.',
        kk: 'Жалпы алғанда, экранға қатысты қатаң ережелер кіші оқушыларға зейін қоюға көмектесетін сияқты.',
        stress: ['large', 'stricter', 'appear', 'concentrate'],
        tip: ['Смягчение «appear to» избавляет аргумент от чрезмерной категоричности.', '«Appear to» жұмсартуы ойды тым кесіп айтудан сақтайды.'],
      },
      {
        text: 'To a certain extent, peer pressure explains why trends spread within days.',
        ru: 'До определённой степени давление сверстников объясняет, почему тренды расходятся за считанные дни.',
        kk: 'Белгілі бір дәрежеде құрдастар ықпалы трендтердің бірнеше күнде таралуын түсіндіреді.',
        stress: ['certain', 'extent', 'pressure', 'days'],
        tip: ['«To a certain extent» произноси плавно с акцентом на «certain» и «extent».', '«To a certain extent» тіркесін «certain» мен «extent» сөздерін бөліп айт.'],
      },
      {
        text: 'It is hard to draw a single conclusion because cultural norms vary so dramatically.',
        ru: 'Трудно сделать один однозначный вывод, потому что культурные нормы различаются слишком сильно.',
        kk: 'Мәдени нормалар тым қатты ерекшеленетіндіктен, бір ғана қорытынды жасау қиын.',
        stress: ['single', 'conclusion', 'cultural', 'dramatically'],
        tip: ['Эмоционально вытяни наречие «dramatically» для контраста.', 'Қарама-қайшылықты көрсету үшін «dramatically» сөзін мәнерлеп айт.'],
      },
      {
        text: 'Not only does remote study save commute time, it also opens courses to rural towns.',
        ru: 'Дистанционное обучение не только экономит время на дорогу, но и открывает курсы для небольших городов.',
        kk: 'Қашықтан оқу жол уақытын үнемдеп қана қоймай, шағын қалаларға да курстарды ашады.',
        stress: ['Not', 'remote', 'commute', 'rural'],
        tip: ['Инверсия «Not only does...» требует твёрдого ударения на «Not only».', '«Not only does...» инверсиясында «Not only» бөлігін анық екпінмен айт.'],
      },
      {
        text: 'Provided that funding remains steady, local libraries can remain vibrant community hubs.',
        ru: 'При условии стабильного финансирования местные библиотеки могут оставаться живыми центрами сообщества.',
        kk: 'Қаржыландыру тұрақты болған жағдайда, жергілікті кітапханалар қоғам орталығы болып қала алады.',
        stress: ['funding', 'steady', 'vibrant', 'hubs'],
        tip: ['Слово «vibrant» (/ˈvaɪbrənt/) звучит энергично и точно.', '«Vibrant» (/ˈvaɪbrənt/) сөзі жігерлі әрі дәл естіледі.'],
      },
      {
        text: 'That nuance is precisely what separates a thoughtful response from a memorised script.',
        ru: 'Именно этот нюанс отделяет вдумчивый ответ от заученного шаблона.',
        kk: 'Дәл осы нәзік айырмашылық ойлы жауапты жаттанды мәтіннен ерекшелейді.',
        stress: ['nuance', 'precisely', 'thoughtful', 'script'],
        tip: ['«Nuance» звучит /ˈnjuːɑːns/ — выдели это ключевое слово.', '«Nuance» (/ˈnjuːɑːns/) сөзін ерекшелеп оқы.'],
      },
    ],
  },
];
