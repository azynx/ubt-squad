// A thirty-second strategy for every skill: the move, and the trap to expect.
import type { SkillId } from '../types';

/** English, Russian, Kazakh. */
export type Tri = [string, string, string];

export const PLAYBOOK: Record<SkillId, { move: Tri; trap: Tri }> = {
  words: {
    move: ['Cover the options and put your own word in the blank. Then match it.', 'Закрой варианты и подставь своё слово. Потом найди похожее.', 'Нұсқаларды жауып, өз сөзіңді қой. Сосын соған жақынын тап.'],
    trap: ['A smart-sounding word with the wrong direction.', 'Умное слово с обратным смыслом.', 'Ақылды естілетін, бірақ мағынасы кері сөз.'],
  },
  structure: {
    move: ['Ask what each sentence does (claim, objection, example), not what it says.', 'Спроси, что делает каждое предложение: тезис, возражение, пример.', 'Әр сөйлем не істейді деп сұра: тезис, қарсылық, мысал.'],
    trap: ['A true detail dressed up as the main purpose.', 'Верная деталь вместо главной цели.', 'Негізгі мақсаттың орнына берілген дұрыс деталь.'],
  },
  crosstext: {
    move: ['Sum up each text in five words, then decide: agree, limit, or reject.', 'Сожми каждый текст в пять слов: согласие, уточнение или спор.', 'Әр мәтінді бес сөзбен түйіндеп, келісе ме, шектей ме, қарсы ма — анықта.'],
    trap: ['Disagreement stronger than Text 2 actually voices.', 'Спор жёстче, чем во втором тексте.', 'Екінші мәтіндегіден гөрі қатаң қарсылық.'],
  },
  central: {
    move: ['Find the sentence that all the others serve.', 'Найди предложение, на которое работают остальные.', 'Қалғандары қызмет ететін сөйлемді тап.'],
    trap: ['Too narrow (one detail) or too wide (the whole world).', 'Слишком узко или слишком широко.', 'Тым тар немесе тым кең жауап.'],
  },
  evidence: {
    move: ['Underline both variables in the claim. The proof needs both.', 'Отметь обе переменные тезиса. Доказательство содержит обе.', 'Тезистегі екі айнымалыны белгіле. Дәлелде екеуі де болуы керек.'],
    trap: ['On topic, but it does not test the claim.', 'По теме, но тезис не проверяет.', 'Тақырыпта, бірақ тезисті тексермейді.'],
  },
  quant: {
    move: ['Read the claim first, then only the bars or cells it needs.', 'Сначала тезис, потом только нужные столбцы.', 'Алдымен тезис, сосын тек керекті бағандар.'],
    trap: ['True numbers that prove a different point.', 'Верные цифры для другого вывода.', 'Басқа қорытындыны дәлелдейтін дұрыс сандар.'],
  },
  inference: {
    move: ['Choose what must follow, even if it sounds boring.', 'Бери то, что следует точно, даже если это скучно.', 'Қызықсыз болса да, міндетті түрде шығатынын таңда.'],
    trap: ['"Prove", "always", "main cause": one step too far.', '«Доказывает», «всегда»: шаг лишний.', '«Дәлелдейді», «әрқашан»: бір қадам артық.'],
  },
  boundaries: {
    move: ['Is each side a full sentence? Then use a period, a semicolon, or a comma with a conjunction.', 'Обе части полные? Тогда точка, точка с запятой или запятая с союзом.', 'Екі жағы да толық па? Онда нүкте, нүктелі үтір не жалғаулықты үтір.'],
    trap: ['The lonely comma between two sentences.', 'Одинокая запятая между предложениями.', 'Екі сөйлем арасындағы жалғыз үтір.'],
  },
  form: {
    move: ['Cross out everything between subject and verb.', 'Вычеркни всё между подлежащим и сказуемым.', 'Бастауыш пен баяндауыш арасын сызып таста.'],
    trap: ['The nearest noun pretending to be the subject.', 'Ближнее существительное притворяется подлежащим.', 'Бастауыш болып көрінетін жақын зат есім.'],
  },
  transitions: {
    move: ['Cover the options. Name the link yourself: add, contrast, cause, example.', 'Закрой варианты и назови связь: плюс, контраст, причина, пример.', 'Нұсқаларды жауып, байланысты ата: қосу, қарсы қою, себеп, мысал.'],
    trap: ['"However" chosen because it sounds academic.', '«However» только потому, что звучит умно.', 'Тек ақылды естілгені үшін таңдалған «however».'],
  },
  synthesis: {
    move: ['Read the goal first. The notes barely matter.', 'Сначала цель. Заметки почти не важны.', 'Алдымен мақсат. Жазбалар онша маңызды емес.'],
    trap: ['Accurate, and it does not do the goal.', 'Всё верно, но цель не выполнена.', 'Бәрі дұрыс, бірақ мақсат орындалмаған.'],
  },
  linear1: {
    move: ['Solve for exactly what is asked. Sometimes that is 2x + 1.', 'Найди ровно то, что спросили, иногда это 2x + 1.', 'Дәл сұралғанын тап, кейде ол 2x + 1.'],
    trap: ['Stopping at x.', 'Остановиться на x.', 'x-ке жетіп тоқтау.'],
  },
  linear2: {
    move: ['Get y = mx + b, or set one variable to zero for an intercept.', 'Приведи к y = mx + b или обнули переменную.', 'y = mx + b түріне келтір не айнымалыны нөлге теңе.'],
    trap: ['Perpendicular means flip and change the sign. Both.', 'Перпендикуляр: перевернуть и сменить знак.', 'Перпендикуляр: төңкер әрі таңбасын ауыстыр.'],
  },
  linfn: {
    move: ['Slope is per one. The intercept is the start.', 'Наклон на единицу, b это старт.', 'Көлбеу бір бірлікке, b — бастапқы мән.'],
    trap: ['f(x + 3) at x = 0 is f(3), not f(0).', 'f(x + 3) при x = 0 это f(3).', 'x = 0 болғанда f(x + 3) — бұл f(3).'],
  },
  systems: {
    move: ['Add or subtract first, or paste both into the calculator.', 'Сложи или вычти, либо построй в калькуляторе.', 'Қос не азайт, немесе калькуляторда сал.'],
    trap: ['Solving for y when they want x.', 'Найти y, когда нужен x.', 'x керек кезде y табу.'],
  },
  inequalities: {
    move: ['Solve like an equation, then test one number.', 'Реши как уравнение и проверь число.', 'Теңдеудей шеш те, бір санмен тексер.'],
    trap: ['Dividing by a negative flips the sign.', 'Деление на минус переворачивает знак.', 'Теріс санға бөлгенде таңба ауысады.'],
  },
  equivalent: {
    move: ['Plug x = 2 into the question and every option.', 'Подставь x = 2 в условие и варианты.', 'x = 2 мәнін шартқа да, нұсқаларға да қой.'],
    trap: ['Forgetting the middle terms.', 'Потерять средние члены.', 'Ортаңғы мүшелерді ұмыту.'],
  },
  nonlinear: {
    move: ['Graph it and tap the zeros. One solution means b² − 4ac = 0.', 'Построй и найди нули. Один корень: b² − 4ac = 0.', 'Графигін сал. Бір түбір: b² − 4ac = 0.'],
    trap: ['The root they excluded.', 'Корень, который исключили условием.', 'Шартпен алынып тасталған түбір.'],
  },
  nlsystems: {
    move: ['Graph both and read the intersection.', 'Построй оба и посмотри пересечение.', 'Екеуін де салып, қиылысуын қара.'],
    trap: ['Giving x when they asked for y.', 'Ответить x вместо y.', 'y орнына x жазу.'],
  },
  nlfn: {
    move: ['Vertex form shows the vertex. Exponentials count doublings.', 'Вершина видна из формы, экспоненту считай удвоениями.', 'Төбе формадан көрінеді, экспонентаны еселеумен сана.'],
    trap: ['Where the maximum is, or what it is.', 'Где максимум или чему он равен.', 'Максимум қайда, әлде неге тең.'],
  },
  ratios: {
    move: ['Find one unit, then multiply.', 'Найди одну единицу, потом умножь.', 'Бір бірлікті тауып, сосын көбейт.'],
    trap: ['Part to part is not part to whole.', 'Часть к части не равна части к целому.', 'Бөліктің бөлікке қатынасы бүтінге қатынасы емес.'],
  },
  percent: {
    move: ['Turn every change into a multiplier: +20% is ×1.2.', 'Любое изменение это множитель: +20% это ×1,2.', 'Әр өзгеріс — көбейткіш: +20% деген ×1,2.'],
    trap: ['Adding percents of different bases.', 'Складывать проценты от разных баз.', 'Әртүрлі негіздің пайыздарын қосу.'],
  },
  onevar: {
    move: ['Totals for means. Sorting for medians.', 'Среднее через сумму, медиана через сортировку.', 'Орташа — қосындымен, медиана — реттеумен.'],
    trap: ['Outliers drag the mean, barely the median.', 'Выброс тянет среднее, а не медиану.', 'Шеткі мән орташаны тартады, медиананы емес.'],
  },
  twovar: {
    move: ['Slope: predicted change in y per one x.', 'Наклон: прогноз изменения y на единицу x.', 'Көлбеу: x бірге артқандағы y болжамы.'],
    trap: ['"Guarantees". A trend guarantees nothing.', '«Гарантирует». Тренд ничего не гарантирует.', '«Кепілдік береді». Тренд кепілдік бермейді.'],
  },
  probability: {
    move: ['Circle the group after "if" or "given". That is the denominator.', 'Группа после «если» это знаменатель.', '«Егер»-ден кейінгі топ — бөлім.'],
    trap: ['Dividing by the grand total.', 'Делить на общий итог.', 'Жалпы қосындыға бөлу.'],
  },
  inferstats: {
    move: ['Estimate plus or minus the margin, for that population only.', 'Оценка плюс-минус погрешность, только для той группы.', 'Бағалау ± қате, тек сол топқа.'],
    trap: ['A bigger biased sample is still biased.', 'Большая кривая выборка всё равно кривая.', 'Үлкен болса да бұрмаланған іріктеме — бұрмаланған.'],
  },
  claims: {
    move: ['Random sample: generalize. Random assignment: cause.', 'Случайная выборка обобщает, случайное деление даёт причину.', 'Кездейсоқ іріктеу — жалпылау, кездейсоқ бөлу — себеп.'],
    trap: ['Cause from a survey.', 'Причина из простого опроса.', 'Сауалнамадан себеп шығару.'],
  },
  area: {
    move: ['Scale k gives area k² and volume k³.', 'Масштаб k: площадь k², объём k³.', 'Масштаб k: аудан k², көлем k³.'],
    trap: ['Diameter used as radius.', 'Диаметр вместо радиуса.', 'Радиус орнына диаметр.'],
  },
  angles: {
    move: ['Mark every equal angle, then look for similar triangles.', 'Отметь равные углы и ищи подобие.', 'Тең бұрыштарды белгілеп, ұқсастық ізде.'],
    trap: ['Using DB instead of the whole AB.', 'DB вместо всей AB.', 'Бүкіл AB орнына DB.'],
  },
  trig: {
    move: ['SOH-CAH-TOA. And sin x = cos(90 − x).', 'SOH-CAH-TOA и sin x = cos(90 − x).', 'SOH-CAH-TOA және sin x = cos(90 − x).'],
    trap: ['Reading from the wrong angle.', 'Смотреть не от того угла.', 'Басқа бұрыштан қарау.'],
  },
  circles: {
    move: ['An arc is a fraction of 2πr. Complete squares for the center.', 'Дуга это доля 2πr. Центр через полный квадрат.', 'Доға — 2πr бөлігі. Центр толық квадратпен.'],
    trap: ['r² handed in as r.', 'r² вместо r.', 'r орнына r².'],
  },
};
