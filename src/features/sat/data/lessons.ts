// Digital SAT Full Lesson Library — 24 lessons across all 8 official domains.
// Math foundations adapted with CC BY 4.0 attribution from ORCCA (PCCMathSAC/orcca)
// and CC0-1.0 Digital SAT Desmos workflows (lukefinigan/awesome-digital-sat).
// All YouTube video IDs verified via official YouTube oEmbed.
import type { DomainId, Section, SkillId } from '../types';
import type { Tri } from './playbook';

export interface SatDrill {
  prompt: string;
  options: string[];
  answer: number;
  explain: Tri;
}

export interface SatLesson {
  id: string;
  section: Section;
  domain: DomainId;
  skill: SkillId;
  minutes: number;
  title: Tri;
  summary: Tri;
  theory: Tri[];
  formulas?: string[];
  trap: Tri;
  desmos?: {
    expr: string;
    note: Tri;
  };
  worked: {
    prompt: string;
    steps: Tri[];
    answer: string;
  };
  drills: SatDrill[];
  video?: {
    youtubeId: string;
    title: string;
    channel: string;
  };
}

export const SAT_LESSONS: SatLesson[] = [
  // ==================== MATH: ALGEBRA (5 lessons) ====================
  {
    id: 'sat-m-linear1',
    section: 'math',
    domain: 'algebra',
    skill: 'linear1',
    minutes: 8,
    title: [
      'Linear Equations & One-Variable Speedrun',
      'Линейные уравнения и метод Desmos LHS/RHS',
      'Сызықтық теңдеулер және Desmos LHS/RHS әдісі',
    ],
    summary: [
      'Solve multi-step equations fast, clear fractions in one move, and double-check every answer in Desmos.',
      'Решай многошаговые уравнения быстро, убирай дроби за один шаг и мгновенно проверяй корни в Desmos.',
      'Көпқадамды теңдеулерді тез шешіп, бөлшектерден бір қадамда құтылып, Desmos-та тексер.',
    ],
    theory: [
      [
        'Always read the LAST clause of the question first: Digital SAT loves asking for 2x + 1 or 3x instead of x.',
        'Всегда читай ПОСЛЕДНЮЮ строку вопроса: SAT обожает спрашивать значение 2x + 1 или 3x вместо просто x.',
        'Әрдайым сұрақтың СОҢҒЫ жолын оқы: SAT тек x емес, 2x + 1 немесе 3x мәнін сұрауды жақсы көреді.',
      ],
      [
        'Clear all fractions in one step by multiplying both sides by the Least Common Denominator (LCD).',
        'Убирай все дроби одним шагом — умножай обе части уравнения на наименьший общий знаменатель (НОЗ).',
        'Барлық бөлшектерді бір қадамда жой — екі жақты ең кіші ортақ бөлімге көбейт.',
      ],
      [
        'Desmos instant check: type y = (left side) and y = (right side) — the x-coordinate of their intersection is the exact solution.',
        'Мгновенная проверка в Desmos: вбей y = (левая часть) и y = (правая часть) — координата x пересечения и есть корень.',
        'Desmos-та жылдам тексеру: y = (сол жақ) және y = (оң жақ) деп жаз — қиылысу нүктесінің x координатасы дайын түбір.',
      ],
    ],
    formulas: ['ax + b = cx + d  ⇒  x = (d − b) / (a − c)', 'y = LHS  ∩  y = RHS  ⇒  x-value is the root'],
    trap: [
      'Solving for x = 8 and clicking 8 immediately when the stem actually asked for 2x + 1 = 17.',
      'Найти x = 8 и сразу нажать 8, хотя в вопросе просили найти 2x + 1 = 17.',
      'x = 8 тауып, бірден 8-ді белгілеу, ал сұрақта 2x + 1 = 17 сұралған.',
    ],
    desmos: {
      expr: 'y = 3(2x - 5) + 4   and   y = 4x + 7',
      note: [
        'Click the gray intersection dot — its x-coordinate (9) solves the equation with zero algebra errors.',
        'Кликни по серой точке пересечения — её x-координата (9) даёт точный корень без ошибок со знаками.',
        'Сұр қиылысу нүктесін бас — оның x координатасы (9) таңба қатесіз нақты жауап береді.',
      ],
    },
    worked: {
      prompt: 'Solve for x: 3(2x − 5) + 4 = 4x + 7',
      steps: [
        ['Distribute 3: 6x − 15 + 4 = 4x + 7 → 6x − 11 = 4x + 7', 'Раскрой скобки: 6x − 15 + 4 = 4x + 7 → 6x − 11 = 4x + 7', 'Жақшаны аш: 6x − 15 + 4 = 4x + 7 → 6x − 11 = 4x + 7'],
        ['Subtract 4x and add 11: 2x = 18 → x = 9', 'Вычти 4x и прибавь 11: 2x = 18 → x = 9', '4x-ті азайтып, 11 қос: 2x = 18 → x = 9'],
        ['Verify: 3(18 − 5) + 4 = 43 and 4(9) + 7 = 43 ✓', 'Проверка: 3(18 − 5) + 4 = 43 и 4(9) + 7 = 43 ✓', 'Тексеру: 3(18 − 5) + 4 = 43 және 4(9) + 7 = 43 ✓'],
      ],
      answer: 'x = 9',
    },
    drills: [
      {
        prompt: 'If 5(x − 2) = 3x + 6, what is the value of 2x + 1?',
        options: ['8', '15', '17', '19'],
        answer: 2,
        explain: [
          '5x − 10 = 3x + 6 ⇒ 2x = 16 ⇒ x = 8. Notice we need 2x + 1 = 16 + 1 = 17!',
          '5x − 10 = 3x + 6 ⇒ 2x = 16 ⇒ x = 8. Нам нужно 2x + 1 = 16 + 1 = 17 (ловушка — выбрать 8!).',
          '5x − 10 = 3x + 6 ⇒ 2x = 16 ⇒ x = 8. Сұралғаны 2x + 1 = 16 + 1 = 17!',
        ],
      },
      {
        prompt: 'If (x + 4) / 3 = (2x − 1) / 5, what is the value of x?',
        options: ['17', '19', '23', '27'],
        answer: 2,
        explain: [
          'Cross-multiply: 5(x + 4) = 3(2x − 1) ⇒ 5x + 20 = 6x − 3 ⇒ x = 23.',
          'Умножь крест-накрест: 5(x + 4) = 3(2x − 1) ⇒ 5x + 20 = 6x − 3 ⇒ x = 23.',
          'Айқастырып көбейт: 5(x + 4) = 3(2x − 1) ⇒ 5x + 20 = 6x − 3 ⇒ x = 23.',
        ],
      },
    ],
    video: {
      youtubeId: 'TFmt1VwZte8',
      title: 'Digital SAT Math - Desmos Lesson #1: Solve any Equation!',
      channel: 'Tutorllini Test Prep',
    },
  },
  {
    id: 'sat-m-linfn',
    section: 'math',
    domain: 'algebra',
    skill: 'linfn',
    minutes: 9,
    title: [
      'Linear Functions, Slope & Perpendicular Lines',
      'Линейные функции, наклон (Slope) и перпендикулярные прямые',
      'Сызықтық функциялар, бұрыштық коэффициент және перпендикуляр түзулер',
    ],
    summary: [
      'Master y = mx + b word-problem interpretation, parallel slopes, and negative-reciprocal perpendicular slopes.',
      'Разберись в смысле m и b в текстовых задачах, параллельных и перпендикулярных прямых.',
      'Мәтіндік есептердегі m мен b мағынасын, параллель және перпендикуляр түзулерді меңгер.',
    ],
    theory: [
      [
        'In y = mx + b: m is the rate of change ("per hour", "each mile"), and b is the fixed starting value at x = 0.',
        'В y = mx + b: m — это скорость изменения («за час», «за милю»), а b — стартовая сумма при x = 0.',
        'y = mx + b теңдеуінде: m — өзгеру жылдамдығы («сағатына», «әр мильге»), b — бастапқы тұрақты мән.',
      ],
      [
        'From standard form Ax + By = C, slope is always m = −A / B and y-intercept is C / B.',
        'Из общего вида Ax + By = C наклон сразу равен m = −A / B, а пересечение с осью y равно C / B.',
        'Ax + By = C түрінен бұрыштық коэффициент m = −A / B, ал y-қиылысу C / B.',
      ],
      [
        'Parallel lines share the exact same slope (m₁ = m₂). Perpendicular lines have negative reciprocal slopes (m₂ = −1 / m₁).',
        'У параллельных прямых наклоны равны (m₁ = m₂). У перпендикулярных — обратные с минусом (m₂ = −1 / m₁).',
        'Параллель түзулерде m₁ = m₂. Перпендикуляр түзулерде кері және қарама-қарсы таңбалы: m₂ = −1 / m₁.',
      ],
    ],
    formulas: ['m = (y₂ − y₁) / (x₂ − x₁)', 'Ax + By = C  ⇒  m = −A/B', 'Perpendicular: m₁ · m₂ = −1'],
    trap: [
      'Forgetting to flip BOTH the fraction AND the sign for a perpendicular slope (turning 2/3 into 3/2 instead of −3/2).',
      'Забыть поменять И дробь, И знак для перпендикуляра (взять 3/2 вместо −3/2).',
      'Перпендикуляр үшін бөлшекті де, таңбаны да ауыстыруды ұмыту (2/3-тен −3/2 орнына 3/2 алу).',
    ],
    worked: {
      prompt: 'Find the equation of the line passing through (2, 7) and (6, 19).',
      steps: [
        ['Slope m = (19 − 7) / (6 − 2) = 12 / 4 = 3.', 'Наклон m = (19 − 7) / (6 − 2) = 12 / 4 = 3.', 'Коэффициент m = (19 − 7) / (6 − 2) = 12 / 4 = 3.'],
        ['Plug (2, 7) into y = 3x + b: 7 = 6 + b ⇒ b = 1.', 'Подставь (2, 7) в y = 3x + b: 7 = 6 + b ⇒ b = 1.', '(2, 7) нүктесін қой: 7 = 6 + b ⇒ b = 1.'],
      ],
      answer: 'y = 3x + 1',
    },
    drills: [
      {
        prompt: 'A van rental charges C(m) = 0.30m + 45 dollars for driving m miles. What is the best interpretation of 0.30?',
        options: ['The flat base rental fee', 'The additional cost in dollars for each mile driven', 'The maximum distance the van can drive', 'The total cost for 45 miles'],
        answer: 1,
        explain: [
          '0.30 is the slope multiplying m (miles), so it is the cost per additional mile ($0.30/mile).',
          '0.30 — это наклон перед m (мили), значит это доплата за каждую пройденную милю.',
          '0.30 — m (миль) алдындағы коэффициент, яғни әр қосымша мильдің бағасы.',
        ],
      },
      {
        prompt: 'Line k is perpendicular to y = (2/3)x − 5 and passes through (4, 1). What is the y-intercept of line k?',
        options: ['−5', '3', '7', '11'],
        answer: 2,
        explain: [
          'Perpendicular slope is m = −3/2. Plug (4, 1): 1 = (−3/2)(4) + b ⇒ 1 = −6 + b ⇒ b = 7.',
          'Перпендикулярный наклон m = −3/2. Подставь (4, 1): 1 = −6 + b ⇒ b = 7.',
          'Перпендикуляр коэффициенті m = −3/2. (4, 1) қойсақ: 1 = −6 + b ⇒ b = 7.',
        ],
      },
    ],
  },
  {
    id: 'sat-m-systems',
    section: 'math',
    domain: 'algebra',
    skill: 'systems',
    minutes: 10,
    title: [
      'Systems of Equations: No Solution & Infinite Solutions',
      'Системы уравнений: нет решений и бесконечно много решений',
      'Теңдеулер жүйесі: шешімі жоқ және шексіз көп шешімдер',
    ],
    summary: [
      'Crush the #1 most frequent SAT Algebra parameter question (finding k for no/infinite solutions) in 15 seconds.',
      'Решай самый частый вопрос SAT по алгебре (найти k, при котором нет или бесконечно много решений) за 15 секунд.',
      'SAT алгебрасындағы ең жиі сұрақты (шешімі жоқ не шексіз көп болатын k-ны табу) 15 секундта шеш.',
    ],
    theory: [
      [
        'Write both equations in standard form: a₁x + b₁y = c₁ and a₂x + b₂y = c₂.',
        'Запиши оба уравнения в стандартном виде: a₁x + b₁y = c₁ и a₂x + b₂y = c₂.',
        'Екі теңдеуді де стандартты түрге келтір: a₁x + b₁y = c₁ және a₂x + b₂y = c₂.',
      ],
      [
        'NO SOLUTION (parallel distinct lines): a₁/a₂ = b₁/b₂ ≠ c₁/c₂.',
        'НЕТ РЕШЕНИЙ (параллельные прямые): a₁/a₂ = b₁/b₂ ≠ c₁/c₂.',
        'ШЕШІМІ ЖОҚ (параллель түзулер): a₁/a₂ = b₁/b₂ ≠ c₁/c₂.',
      ],
      [
        'INFINITELY MANY SOLUTIONS (identical lines): a₁/a₂ = b₁/b₂ = c₁/c₂.',
        'БЕСКОНЕЧНО МНОГО РЕШЕНИЙ (совпадающие прямые): a₁/a₂ = b₁/b₂ = c₁/c₂.',
        'ШЕКСІЗ КӨП ШЕШІМ (беттесетін түзулер): a₁/a₂ = b₁/b₂ = c₁/c₂.',
      ],
    ],
    formulas: ['No solution: a₁/a₂ = b₁/b₂ ≠ c₁/c₂', 'Infinite solutions: a₁/a₂ = b₁/b₂ = c₁/c₂'],
    trap: [
      'Forgetting to rearrange terms so x and y are on the SAME side in the SAME order before taking ratios!',
      'Брать отношения коэффициентов, не перенеся x и y в одну сторону и в одном порядке!',
      'x пен y-ті бір жаққа және бір ретпен қоймай тұрып, қатынас алу!',
    ],
    desmos: {
      expr: 'kx + 6y = 18   and   4x + 8y = 24  (add slider k)',
      note: [
        'Add slider k in Desmos and slide until the two lines become parallel (no solution) or overlap completely (infinite).',
        'Добавь ползунок k в Desmos и двигай, пока прямые не станут параллельны (нет решений) или не совпадут полностью.',
        'Desmos-та k жүгірткісін қосып, түзулер параллель не толық беттескенше жылжыт.',
      ],
    },
    worked: {
      prompt: 'For what value of k does the system kx + 6y = 18 and 4x + 8y = 24 have infinitely many solutions?',
      steps: [
        ['Compare ratios: k / 4 = 6 / 8 = 18 / 24.', 'Сравни отношения: k / 4 = 6 / 8 = 18 / 24.', 'Қатынастарды теңестір: k / 4 = 6 / 8 = 18 / 24.'],
        ['Since 6/8 = 3/4 and 18/24 = 3/4, we get k/4 = 3/4 ⇒ k = 3.', 'Так как 6/8 = 3/4 и 18/24 = 3/4, получаем k/4 = 3/4 ⇒ k = 3.', '6/8 = 3/4 және 18/24 = 3/4 болғандықтан, k/4 = 3/4 ⇒ k = 3.'],
      ],
      answer: 'k = 3',
    },
    drills: [
      {
        prompt: 'If 2x + 3y = 14 and 4x + ky = 20 have NO solution, what is the value of k?',
        options: ['3', '4', '6', '9'],
        answer: 2,
        explain: [
          'For no solution: 2/4 = 3/k ⇒ 1/2 = 3/k ⇒ k = 6 (and 14/20 ≠ 1/2, confirming parallel non-overlapping lines).',
          'Для отсутствия решений: 2/4 = 3/k ⇒ k = 6 (и 14/20 ≠ 1/2 — прямые параллельны).',
          'Шешімі болмау үшін: 2/4 = 3/k ⇒ k = 6 (ал 14/20 ≠ 1/2).',
        ],
      },
      {
        prompt: 'If x + y = 11 and 3x − y = 17, what is the value of x?',
        options: ['4', '6', '7', '9'],
        answer: 2,
        explain: [
          'Add the two equations directly to eliminate y: 4x = 28 ⇒ x = 7.',
          'Сложи оба уравнения, чтобы убрать y: 4x = 28 ⇒ x = 7.',
          'y-ті жою үшін екі теңдеуді қос: 4x = 28 ⇒ x = 7.',
        ],
      },
    ],
    video: {
      youtubeId: 'oL9_EOn5x7w',
      title: 'Digital SAT Math - Desmos Lesson #2: Systems of Equations',
      channel: 'Tutorllini Test Prep',
    },
  },
  {
    id: 'sat-m-inequalities',
    section: 'math',
    domain: 'algebra',
    skill: 'inequalities',
    minutes: 8,
    title: [
      'Linear Inequalities & Budget Word Problems',
      'Линейные неравенства и задачи на бюджет',
      'Сызықтық теңсіздіктер және бюджет есептері',
    ],
    summary: [
      'Avoid the negative-flip blunder, decode "at least / at most", and visualize solution regions in Desmos.',
      'Не ошибайся со сменой знака при делении на минус, различай «не менее / не более» и проверяй области в Desmos.',
      'Теріс санға бөлгенде таңбаны ауыстыруды ұмытпа, «кемінде / ең көбі» сөздерін дұрыс аудар.',
    ],
    theory: [
      [
        'Dividing or multiplying an inequality by a NEGATIVE number ALWAYS flips the inequality sign (< becomes >).',
        'При умножении или делении неравенства на ОТРИЦАТЕЛЬНОЕ число знак ВСЕГДА переворачивается.',
        'Теңсіздікті ТЕРІС санға көбейткенде не бөлгенде таңба МІНДЕТТІ түрде кері ауысады.',
      ],
      [
        '"At least" means ≥ (greater than or equal). "At most" or "no more than" means ≤.',
        '«At least» (как минимум) — это ≥. «At most / no more than» (не более) — это ≤.',
        '«At least» (кемінде) — ≥. «At most / no more than» (ең көбі) — ≤.',
      ],
      [
        'For whole-item maximums (like pizzas ≤ 13.33), ALWAYS round DOWN to 13 — rounding up breaks the budget!',
        'Для максимума целых предметов (например, пицц ≤ 13.33) ВСЕГДА округляй ВНИЗ до 13 — иначе превысишь бюджет.',
        'Бүтін заттардың максимумын тапқанда (мысалы ≤ 13.33) ӘРҚАШАН ТӨМЕН қарай (13) дөңгелекте.',
      ],
    ],
    formulas: ['−ax ≤ b  (a > 0)  ⇒  x ≥ −b/a', 'At least ⇒ ≥   |   At most ⇒ ≤'],
    trap: [
      'Answering 7 when the inequality says x > 7 (strict!) and asks for the LEAST INTEGER — the answer is 8.',
      'Ответить 7, когда неравенство строгое x > 7 и спрашивают наименьшее ЦЕЛОЕ число — правильный ответ 8.',
      'Қатаң x > 7 теңсіздігінде ең кіші бүтін санды сұрағанда 7 деп қою — дұрысы 8.',
    ],
    desmos: {
      expr: '12x + 4y <= 200   and   y >= 10',
      note: [
        'Desmos shades the feasible region automatically — click the corner point to read the exact max/min!',
        'Desmos сам закрасит область решений — просто кликни по угловой точке пересечения!',
        'Desmos шешім аймағын өзі бояйды — бұрыштық қиылысу нүктесін басып, максимумды оқы!',
      ],
    },
    worked: {
      prompt: 'Solve for x: −3x + 7 ≤ 22',
      steps: [
        ['Subtract 7 from both sides: −3x ≤ 15.', 'Вычти 7 из обеих частей: −3x ≤ 15.', 'Екі жақтан 7-ні азайт: −3x ≤ 15.'],
        ['Divide by −3 and FLIP the sign: x ≥ −5.', 'Раздели на −3 и ПЕРЕВЕРНИ знак: x ≥ −5.', '−3-ке бөл де, таңбаны АУЫСТЫР: x ≥ −5.'],
      ],
      answer: 'x ≥ −5',
    },
    drills: [
      {
        prompt: 'If 2x − 5 > 9, what is the LEAST integer value of x?',
        options: ['6', '7', '8', '9'],
        answer: 2,
        explain: [
          '2x > 14 ⇒ x > 7. Since the inequality is strict, the smallest integer strictly greater than 7 is 8.',
          '2x > 14 ⇒ x > 7. Неравенство строгое, поэтому наименьшее целое больше 7 — это 8.',
          '2x > 14 ⇒ x > 7. Қатаң теңсіздік болғандықтан 7-ден үлкен ең кіші бүтін сан — 8.',
        ],
      },
      {
        prompt: 'A club has $200 to buy $12 pizzas (p) and $4 sodas (s). If they must buy at least 10 sodas, what is the maximum whole number of pizzas they can buy?',
        options: ['12', '13', '14', '16'],
        answer: 1,
        explain: [
          '10 sodas cost $40, leaving $160 for pizzas. 12p ≤ 160 ⇒ p ≤ 13.33, so at most 13 whole pizzas ($156 + $40 = $196).',
          '10 напитков стоят $40, остаётся $160. 12p ≤ 160 ⇒ p ≤ 13.33 ⇒ максимум 13 целых пицц.',
          '10 сусын $40 тұрады, қалғаны $160. 12p ≤ 160 ⇒ p ≤ 13.33 ⇒ ең көбі 13 бүтін пицца.',
        ],
      },
    ],
  },
  {
    id: 'sat-m-desmos-reg',
    section: 'math',
    domain: 'algebra',
    skill: 'linear2',
    minutes: 10,
    title: [
      'Desmos Regression Superpower (~ Tilde Method)',
      'Суперсила регрессии Desmos (метод тильды ~)',
      'Desmos регрессия суперкүші (~ тильда әдісі)',
    ],
    summary: [
      'Use Desmos tables + the tilde (~) operator to instantly solve linear, quadratic, and exponential parameter questions.',
      'Используй таблицы Desmos и символ тильды (~), чтобы за секунды находить a, b, c для любых графиков и уравнений.',
      'Кез келген функцияның a, b, c параметрлерін секунд ішінде табу үшін Desmos кестесі мен тильда (~) әдісін қолдан.',
    ],
    theory: [
      [
        'Whenever a question gives 2 points on a line or 3 points on a parabola, click + → Table in Desmos and type the points into x₁ and y₁.',
        'Когда даны 2 точки прямой или 3 точки параболы, нажми + → Table в Desmos и вбей их в столбцы x₁ и y₁.',
        'Түзудің 2 нүктесі немесе параболаның 3 нүктесі берілсе, Desmos-та + → Table арқылы x₁, y₁ бағандарына енгіз.',
      ],
      [
        'In the next line type y₁ ~ m x₁ + b (linear), y₁ ~ a x₁² + b x₁ + c (quadratic), or y₁ ~ a b^(x₁) (exponential).',
        'Ниже вбей y₁ ~ m x₁ + b (прямая), y₁ ~ a x₁² + b x₁ + c (квадратичная) или y₁ ~ a b^(x₁) (показательная).',
        'Келесі жолға y₁ ~ m x₁ + b, y₁ ~ a x₁² + b x₁ + c немесе y₁ ~ a b^(x₁) деп жаз.',
      ],
      [
        'Desmos prints the exact coefficients instantly with R² = 1 — saving 2–3 minutes of painful substitution on hard Module 2!',
        'Desmos мгновенно выдаст точные коэффициенты с R² = 1 — это экономит 2–3 минуты на сложном Модуле 2!',
        'Desmos дәл коэффициенттерді R² = 1 арқылы бірден шығарады — Модуль 2-де 2–3 минут үнемдейсің!',
      ],
    ],
    formulas: ['Linear: y₁ ~ m x₁ + b', 'Quadratic: y₁ ~ a x₁² + b x₁ + c', 'Exponential: y₁ ~ a · b^(x₁)'],
    trap: [
      'Using "=" instead of "~" (tilde) — "=" will just show an error instead of fitting the parameters!',
      'Написать «=» вместо тильды «~» — знак равенства выдаст ошибку вместо подбора параметров.',
      'Тильда «~» орнына «=» жазу — теңдік белгісі параметрлерді есептемейді.',
    ],
    desmos: {
      expr: 'Table (0,4), (1,6), (2,12)  →  y1 ~ a x1^2 + b x1 + c',
      note: [
        'Desmos immediately outputs a = 2, b = 0, c = 4 without solving a 3×3 system by hand.',
        'Desmos мгновенно выведет a = 2, b = 0, c = 4 без ручного решения системы 3×3.',
        'Desmos 3×3 жүйесін қолмен шешпей-ақ a = 2, b = 0, c = 4 деп бірден шығарады.',
      ],
    },
    worked: {
      prompt: 'A line passes through (1, 5) and (4, 14). Find m and b using Desmos regression.',
      steps: [
        ['Enter x₁ = [1, 4], y₁ = [5, 14] in a Desmos table.', 'Введи x₁ = [1, 4], y₁ = [5, 14] в таблицу Desmos.', 'Desmos кестесіне x₁ = [1, 4], y₁ = [5, 14] енгіз.'],
        ['Type y₁ ~ m x₁ + b ⇒ Desmos displays m = 3, b = 2.', 'Набери y₁ ~ m x₁ + b ⇒ Desmos выдаст m = 3, b = 2.', 'y₁ ~ m x₁ + b деп жаз ⇒ Desmos m = 3, b = 2 шығарады.'],
      ],
      answer: 'y = 3x + 2',
    },
    drills: [
      {
        prompt: 'Which Desmos expression automatically finds a, b, and c for a parabola passing through points in columns x₁ and y₁?',
        options: ['y1 = a x1^2 + b x1 + c', 'y1 ~ a x1^2 + b x1 + c', 'y ~ ax^2 + bx + c', 'f(x1) = a x1^2 + c'],
        answer: 1,
        explain: [
          'Regression in Desmos requires matching table column names (x1, y1) and the tilde (~) operator.',
          'Для регрессии в Desmos нужны имена столбцов таблицы (x1, y1) и символ тильды (~).',
          'Desmos регрессиясы үшін кесте бағандарының аттары (x1, y1) және тильда (~) қажет.',
        ],
      },
      {
        prompt: 'The parabola f(x) = ax² + bx + c passes through (0, 4), (1, 6), and (2, 12). What is the value of a + b + c?',
        options: ['4', '6', '8', '12'],
        answer: 1,
        explain: [
          'Shortcut! Plug x = 1 into f(x): f(1) = a(1)² + b(1) + c = a + b + c. And the given point (1, 6) tells us f(1) = 6!',
          'Супер-лайфхак! Подставь x = 1: f(1) = a + b + c. А точка (1, 6) уже дана — значит a + b + c = 6! (Регрессия тоже даст a=2, b=0, c=4.)',
          'Лайфхак! x = 1 қойсақ: f(1) = a + b + c. Берілген (1, 6) нүктесі бойынша f(1) = 6!',
        ],
      },
    ],
    video: {
      youtubeId: 'jCT0jTVzKy0',
      title: "The only SAT Math Desmos Guide you'll ever need",
      channel: 'LearnSATMath',
    },
  },

  // ==================== MATH: ADVANCED MATH (4 lessons) ====================
  {
    id: 'sat-m-quadratics',
    section: 'math',
    domain: 'advanced',
    skill: 'nonlinear',
    minutes: 11,
    title: [
      'Quadratics: Vertex, Discriminant & Sum of Solutions',
      'Квадратные уравнения: вершина, дискриминант и теорема Виета',
      'Квадрат теңдеулер: төбесі, дискриминант және Виет теоремасы',
    ],
    summary: [
      'Master the 3 quadratic forms, discriminant root-counting (D > 0, = 0, < 0), and Vieta sum/product shortcuts.',
      'Освой 3 формы параболы, подсчёт корней по дискриминанту и формулы суммы/произведения корней −b/a и c/a.',
      'Параболаның 3 түрін, дискриминант арқылы түбір санын және −b/a, c/a формулаларын меңгер.',
    ],
    theory: [
      [
        'Sum of roots = −b/a, Product of roots = c/a. You NEVER need the quadratic formula when asked for the sum of solutions!',
        'Сумма корней = −b/a, произведение = c/a. Если просят сумму корней — НИКОГДА не ищи корни по отдельности!',
        'Түбірлер қосындысы = −b/a, көбейтіндісі = c/a. Қосынды сұралса, түбірлерді бөлек табудың қажеті жоқ!',
      ],
      [
        'Discriminant D = b² − 4ac controls real solutions: D > 0 (2 roots), D = 0 (exactly 1 root), D < 0 (0 real roots).',
        'Дискриминант D = b² − 4ac определяет число корней: D > 0 (2 корня), D = 0 (ровно 1 корень), D < 0 (нет вещественных корней).',
        'Дискриминант D = b² − 4ac түбір санын көрсетеді: D > 0 (2 түбір), D = 0 (1 түбір), D < 0 (нақты түбір жоқ).',
      ],
      [
        'Vertex form y = a(x − h)² + k puts the vertex directly at (h, k). Notice the MINUS inside (x − h)!',
        'Вершинная форма y = a(x − h)² + k сразу показывает вершину (h, k). Внимание на знак МИНУС внутри (x − h)!',
        'Төбелік түр y = a(x − h)² + k парабола төбесін (h, k) бірден көрсетеді. (x − h) ішіндегі МИНУС таңбасына мұқият бол!',
      ],
    ],
    formulas: ['Sum of roots = −b / a', 'Product of roots = c / a', 'D = b² − 4ac', 'Vertex x = −b / (2a)'],
    trap: [
      'Reading vertex of y = (x − 4)² − 9 as (−4, −9) instead of (+4, −9). Remember h flips sign, k keeps its sign!',
      'Считать вершину y = (x − 4)² − 9 точкой (−4, −9) вместо (+4, −9). Знак у h меняется, у k — остаётся!',
      'y = (x − 4)² − 9 төбесін (+4, −9) орнына (−4, −9) деп оқу.',
    ],
    desmos: {
      expr: 'y = x^2 - 8x + k  (slider k) — vertex touches x-axis at k = 16',
      note: [
        'Graph the parabola in Desmos: clicking the vertex gives (h, k) and clicking x-intercepts gives all roots immediately.',
        'Построй параболу в Desmos: клик по вершине даст (h, k), а клики по оси X сразу покажут все корни.',
        'Параболаны Desmos-та сал: төбесін бассаң (h, k), X осіндегі нүктелер түбірлерді көрсетеді.',
      ],
    },
    worked: {
      prompt: 'For what value of k does x² − 8x + k = 0 have exactly one real solution?',
      steps: [
        ['Set discriminant D = b² − 4ac = 0 with a = 1, b = −8, c = k.', 'Приравняй дискриминант к нулю: b² − 4ac = 0, где a = 1, b = −8, c = k.', 'Дискриминантты нөлге теңестір: b² − 4ac = 0.'],
        ['(−8)² − 4(1)(k) = 0 ⇒ 64 − 4k = 0 ⇒ k = 16.', '64 − 4k = 0 ⇒ k = 16.', '64 − 4k = 0 ⇒ k = 16.'],
      ],
      answer: 'k = 16',
    },
    drills: [
      {
        prompt: 'What is the SUM of the solutions to 2x² − 10x + 7 = 0?',
        options: ['−5', '3.5', '5', '10'],
        answer: 2,
        explain: [
          'Use Vieta: sum of solutions = −b / a = −(−10) / 2 = 5. Takes 3 seconds!',
          'По Виету: сумма корней = −b / a = −(−10) / 2 = 5. Решается за 3 секунды!',
          'Виет теоремасы бойынша: −b / a = 10 / 2 = 5!',
        ],
      },
      {
        prompt: 'The vertex of y = (x − 4)² − 9 is (h, k). What is the value of h + k?',
        options: ['−13', '−5', '5', '13'],
        answer: 1,
        explain: [
          'From y = (x − 4)² − 9, h = 4 and k = −9. Therefore h + k = 4 + (−9) = −5.',
          'Из y = (x − 4)² − 9 вершина (4, −9), значит h + k = 4 + (−9) = −5.',
          'Төбесі (4, −9), сондықтан h + k = 4 + (−9) = −5.',
        ],
      },
    ],
    video: {
      youtubeId: '5a9jd8UCyIQ',
      title: 'Mastering SAT Math: Ace Quadratic Equations Every Time!',
      channel: 'Carmel Valley Test Prep',
    },
  },
  {
    id: 'sat-m-equivalent',
    section: 'math',
    domain: 'advanced',
    skill: 'equivalent',
    minutes: 9,
    title: [
      'Equivalent Expressions, Factoring & Plug-In Verification',
      'Тождественные преобразования, разложение и проверка в Desmos',
      'Теңбе-тең өрнектер, көбейткіштерге жіктеу және Desmos-та тексеру',
    ],
    summary: [
      'Recognize Difference of Squares instantly and verify ANY equivalent-expression MCQ by graphing both in Desmos.',
      'Мгновенно узнавай разность квадратов и проверяй ЛЮБОЕ задание на «equivalent expression» совпадением графиков в Desmos.',
      'Квадраттар айырымын бірден танып, кез келген теңбе-тең өрнекті Desmos-та графиктердің беттесуі арқылы тексер.',
    ],
    theory: [
      [
        'The Big 3 identities tested on every Digital SAT: a² − b² = (a−b)(a+b), (a+b)² = a² + 2ab + b², (a−b)² = a² − 2ab + b².',
        'Три главные формулы каждого SAT: a² − b² = (a−b)(a+b), (a+b)² = a² + 2ab + b², (a−b)² = a² − 2ab + b².',
        'Әр SAT-та кездесетін 3 негізгі формула: a² − b², (a+b)², (a−b)².',
      ],
      [
        'Ultimate Desmos cheat code: graph y = (original expression), then graph y = (option A/B/C/D). The ONLY option whose curve completely overlaps the original is 100% correct!',
        'Главный чит-код Desmos: построй y = (исходное выражение) и по очереди варианты A/B/C/D. Полностью совпавший график — 100% правильный ответ!',
        'Desmos чит-коды: y = (берілген өрнек) және нұсқаларды сал. Графигі толық беттесетін жалғыз нұсқа — 100% дұрыс жауап!',
      ],
      [
        'No-Desmos plug-in trick: test x = 2 or x = 3 (avoid 0 and 1, which can create accidental ties).',
        'Если проверяешь подстановкой — бери x = 2 или x = 3 (не 0 и не 1, чтобы избежать случайных совпадений).',
        'Сан қойып тексергенде x = 2 не 3 ал (0 мен 1 кездейсоқ сәйкестік беруі мүмкін).',
      ],
    ],
    formulas: ['a² − b² = (a − b)(a + b)', '(a ± b)² = a² ± 2ab + b²', 'x^(m/n) = ⁿ√(xᵐ)'],
    trap: [
      'Writing (x + 3)² = x² + 9 and forgetting the middle term +6x!',
      'Раскрывать (x + 3)² как x² + 9, забывая удвоенное произведение +6x!',
      '(x + 3)²-ты x² + 9 деп ашып, ортаңғы +6x мүшесін ұмыту!',
    ],
    desmos: {
      expr: 'y = (3x + 2)^2 - (3x - 2)^2   vs   y = 24x',
      note: [
        'Both graphs overlap 100% on the exact same line — instant visual proof of equivalence.',
        'Оба графика полностью накладываются друг на друга — мгновенное доказательство тождества.',
        'Екі график бір-біріне 100% беттеседі — теңбе-теңдіктің жылдам дәлелі.',
      ],
    },
    worked: {
      prompt: 'For x ≠ 3, simplify (x² − 9) / (x − 3).',
      steps: [
        ['Factor numerator using Difference of Squares: (x − 3)(x + 3) / (x − 3).', 'Разложи числитель по разности квадратов: (x − 3)(x + 3) / (x − 3).', 'Алымын квадраттар айырымымен жікте: (x − 3)(x + 3) / (x − 3).'],
        ['Cancel (x − 3) since x ≠ 3 ⇒ x + 3.', 'Сократи (x − 3), так как x ≠ 3 ⇒ x + 3.', '(x − 3)-ті қысқарт ⇒ x + 3.'],
      ],
      answer: 'x + 3',
    },
    drills: [
      {
        prompt: 'Which expression is equivalent to (3x + 2)² − (3x − 2)²?',
        options: ['8', '12x', '24x', '18x² + 8'],
        answer: 2,
        explain: [
          'Expand: (9x² + 12x + 4) − (9x² − 12x + 4) = 24x. Quick plug-in at x = 1: 5² − 1² = 24, and 24(1) = 24 ✓.',
          '(9x² + 12x + 4) − (9x² − 12x + 4) = 24x. Проверка при x = 1: 25 − 1 = 24 ✓.',
          '(9x² + 12x + 4) − (9x² − 12x + 4) = 24x. x = 1 қойып тексер: 25 − 1 = 24 ✓.',
        ],
      },
      {
        prompt: 'If (x + a)(x + b) = x² + 5x − 14 for all real x, what is the value of a + b?',
        options: ['−14', '−5', '5', '9'],
        answer: 2,
        explain: [
          'Expanding (x + a)(x + b) gives x² + (a + b)x + ab. Matching the x-term directly gives a + b = 5!',
          'При раскрытии (x + a)(x + b) = x² + (a + b)x + ab, значит коэффициент при x сразу равен a + b = 5.',
          '(x + a)(x + b) = x² + (a + b)x + ab, демек a + b = 5.',
        ],
      },
    ],
  },
  {
    id: 'sat-m-exponential',
    section: 'math',
    domain: 'advanced',
    skill: 'nlfn',
    minutes: 9,
    title: [
      'Exponential Growth, Decay & Doubling Time',
      'Показательный рост, убывание и период удвоения',
      'Көрсеткіштік өсу, кему және екі еселену периоды',
    ],
    summary: [
      'Distinguish linear vs exponential change, convert percentages into growth/decay factors, and decode fractional exponents t/k.',
      'Различай линейный и показательный рост, переводи проценты в множители и читай дробные степени t/k.',
      'Сызықтық пен көрсеткіштік өсуді ажырат, пайызды көбейткішке айналдыр және t/k дәрежесін түсін.',
    ],
    theory: [
      [
        'Standard exponential model: y = a(1 ± r)^(t/k), where a is the initial amount, r is the rate as a decimal, and k is the time for ONE cycle.',
        'Базовая модель: y = a(1 ± r)^(t/k), где a — начальное значение, r — процент в долях, k — время ОДНОГО цикла.',
        'Негізгі модель: y = a(1 ± r)^(t/k), мұнда a — бастапқы мән, r — үлес, k — БІР цикл уақыты.',
      ],
      [
        'Linear = same AMOUNT added each step (+50/year). Exponential = same PERCENT multiplied each step (×1.05/year).',
        'Линейный рост = прибавляется одно ЧИСЛО (+50 в год). Показательный = умножается на ПРОЦЕНТ (×1.05 в год).',
        'Сызықтық = бірдей САН қосылады. Көрсеткіштік = бірдей ПАЙЫЗҒА көбейтіледі.',
      ],
      [
        'If the base is 0.85, the decay rate is 1 − 0.85 = 0.15 (15% decrease — NOT 85% decrease!).',
        'Если основание 0.85, то снижение составляет 1 − 0.85 = 15% (НЕ 85%!).',
        'Негізі 0.85 болса, кему 1 − 0.85 = 15% (85% ЕМЕС!).',
      ],
    ],
    formulas: ['Growth: y = a(1 + r)^(t/k)', 'Decay: y = a(1 − r)^(t/k)', 'Half-life: y = a(0.5)^(t/h)'],
    trap: [
      'Reading y = 24000(0.85)^t as an "85% decrease" instead of a "15% decrease" (you keep 85%, you lose 15%).',
      'Думать, что (0.85)^t означает «падение на 85%» вместо «падение на 15%» (остаётся 85%, теряется 15%).',
      '(0.85)^t дегенді «15% кему» орнына «85% кему» деп шатастыру.',
    ],
    worked: {
      prompt: 'A bacteria colony starts at 500 cells and doubles every 3 hours. How many cells are present after 6 hours?',
      steps: [
        ['Write P(t) = 500 · 2^(t/3) because one doubling period is k = 3.', 'Запиши P(t) = 500 · 2^(t/3), так как период удвоения k = 3.', 'Екі еселену периоды k = 3 болғандықтан: P(t) = 500 · 2^(t/3).'],
        ['Plug t = 6: P(6) = 500 · 2^(6/3) = 500 · 2² = 2,000.', 'Подставь t = 6: P(6) = 500 · 2² = 2,000.', 't = 6 қой: P(6) = 500 · 2² = 2,000.'],
      ],
      answer: '2,000 cells',
    },
    drills: [
      {
        prompt: 'A car bought for $24,000 loses 15% of its value every year. Which function models its value after t years?',
        options: ['V(t) = 24000(0.15)^t', 'V(t) = 24000(0.85)^t', 'V(t) = 24000(1.15)^t', 'V(t) = 24000 − 0.15t'],
        answer: 1,
        explain: [
          'Losing 15% leaves 100% − 15% = 85% = 0.85 each year: V(t) = 24000(0.85)^t.',
          'Потеря 15% оставляет 85% = 0.85 каждый год: V(t) = 24000(0.85)^t.',
          '15% жоғалса, жыл сайын 85% = 0.85 қалады: V(t) = 24000(0.85)^t.',
        ],
      },
      {
        prompt: 'In A(t) = 120(1.08)^(t/4), by what percent does A increase every 4 years?',
        options: ['2%', '4%', '8%', '32%'],
        answer: 2,
        explain: [
          'When t increases by 4, the exponent t/4 increases by 1, multiplying A by 1.08 (an 8% increase).',
          'Когда t растёт на 4, степень t/4 растёт на 1, то есть A умножается на 1.08 (+8%).',
          't 4-ке артқанда, t/4 дәрежесі 1-ге артады, яғни A 1.08-ге көбейеді (+8%).',
        ],
      },
    ],
    video: {
      youtubeId: 'P6fkZwGTAhA',
      title: 'The BEST Way to Solve SAT Quadratic & Function Word Problems',
      channel: 'Penguin SAT Prep',
    },
  },
  {
    id: 'sat-m-nlsystems',
    section: 'math',
    domain: 'advanced',
    skill: 'nlsystems',
    minutes: 9,
    title: [
      'Nonlinear Systems & Extraneous Radical Solutions',
      'Нелинейные системы и посторонние корни в уравнениях с корнями',
      'Сызықтық емес жүйелер және түбірлі теңдеулердің бөгде түбірлері',
    ],
    summary: [
      'Find line-parabola intersections in Desmos and catch extraneous roots created by squaring both sides.',
      'Находи пересечения прямой и параболы в Desmos и отсеивай посторонние корни после возведения в квадрат.',
      'Түзу мен параболаның қиылысуын Desmos-та тауып, квадраттаудан шыққан бөгде түбірлерді сүзіп таста.',
    ],
    theory: [
      [
        'Whenever you square both sides of √(expr) = rhs, you MUST plug every candidate root back into the ORIGINAL equation.',
        'Когда возводишь в квадрат уравнение с корнем √(expr) = rhs, ОБЯЗАТЕЛЬНО подставь каждый найденный x обратно в исходное уравнение.',
        'Түбірлі теңдеудің екі жағын квадраттаған соң, табылған әр түбірді БАСТАПҚЫ теңдеуге қойып тексер.',
      ],
      [
        'A principal square root √(...) can NEVER equal a negative number!',
        'Арифметический квадратный корень √(...) НИКОГДА не может равняться отрицательному числу!',
        'Арифметикалық квадрат түбір √(...) ЕШҚАШАН теріс санға тең бола алмайды!',
      ],
      [
        'For a line y = mx + b and parabola y = ax² + bx + c: set them equal and check the discriminant D to count intersections (0, 1, or 2) — or just graph both in Desmos!',
        'Для пересечения прямой и параболы приравняй их и проверь дискриминант D (0, 1 или 2 точки) — или просто построй обе в Desmos!',
        'Түзу мен параболаның қиылысу санын білу үшін екеуін теңестіріп дискриминантты тексер не Desmos-та сал!',
      ],
    ],
    formulas: ['√A = B  ⇒  A = B² AND B ≥ 0', 'Parabola ∩ Line: D > 0 (2), D = 0 (tangent, 1), D < 0 (0)'],
    trap: [
      'Including an extraneous root like x = 1 in √(2x + 7) = x − 4 because 3 ≠ −3!',
      'Записать посторонний корень x = 1 для √(2x + 7) = x − 4, не проверив, что √9 = 3 ≠ −3!',
      '√(2x + 7) = x − 4 теңдеуінде x = 1 бөгде түбірін тексермей жауапқа қосу!',
    ],
    desmos: {
      expr: 'y = sqrt(2x + 7)   and   y = x - 4',
      note: [
        'Desmos ONLY draws the positive root curve, so it automatically rejects extraneous roots — you see ONLY x = 9!',
        'Desmos строит только реальный арифметический корень, поэтому автоматически отбрасывает посторонние корни — виден ТОЛЬКО x = 9!',
        'Desmos тек нақты түбір графигін салады, сондықтан бөгде түбірді автоматты түрде алып тастайды — тек x = 9 көрінеді!',
      ],
    },
    worked: {
      prompt: 'Find the intersection points of y = x² and y = 2x + 3.',
      steps: [
        ['Set equal: x² = 2x + 3 ⇒ x² − 2x − 3 = 0.', 'Приравняй: x² − 2x − 3 = 0.', 'Теңестір: x² − 2x − 3 = 0.'],
        ['Factor: (x − 3)(x + 1) = 0 ⇒ x = 3 (y = 9) and x = −1 (y = 1).', 'Разложи: (x − 3)(x + 1) = 0 ⇒ (3, 9) и (−1, 1).', 'Жікте: (x − 3)(x + 1) = 0 ⇒ (3, 9) және (−1, 1).'],
      ],
      answer: '(3, 9) and (−1, 1)',
    },
    drills: [
      {
        prompt: 'What is the real solution to √(2x + 7) = x − 4?',
        options: ['1 only', '9 only', '1 and 9', 'No real solution'],
        answer: 1,
        explain: [
          'Squaring gives x² − 10x + 9 = 0 ⇒ x = 1 or 9. Testing x = 1 gives √9 = −3 (false!). Testing x = 9 gives √25 = 5 ✓.',
          'После квадрата: x = 1 или 9. При x = 1: √9 = 3 ≠ −3 (посторонний!). При x = 9: √25 = 5 ✓.',
          'Квадраттағанда x = 1 не 9. x = 1 кезінде 3 ≠ −3 (бөгде). Тек x = 9 дұрыс ✓.',
        ],
      },
      {
        prompt: 'How many real intersection points do the graphs of y = x² + 5 and y = 2x have?',
        options: ['0', '1', '2', 'Infinitely many'],
        answer: 0,
        explain: [
          'x² − 2x + 5 = 0 has discriminant D = (−2)² − 4(1)(5) = −16 < 0, so the graphs never intersect (0 points).',
          'x² − 2x + 5 = 0 имеет D = 4 − 20 = −16 < 0, значит графики не пересекаются (0 точек).',
          'x² − 2x + 5 = 0 дискриминанты D = −16 < 0, сондықтан 0 қиылысу нүктесі.',
        ],
      },
    ],
    video: {
      youtubeId: 'e-O4nwVHQ-Y',
      title: "The Last SAT Desmos Guide You'll Need",
      channel: 'James Lu SAT',
    },
  },

  // ==================== MATH: PROBLEM-SOLVING & DATA ANALYSIS (3 lessons) ====================
  {
    id: 'sat-m-percent',
    section: 'math',
    domain: 'data',
    skill: 'percent',
    minutes: 8,
    title: [
      'Percentages, Reverse Discounts & "Percent Greater Than"',
      'Проценты, обратная скидка и ловушка «на p% больше»',
      'Пайыздар, кері жеңілдік және «p%-ға артық» тұзағы',
    ],
    summary: [
      'Use single-step multipliers for successive changes and decode the deadly "p% of" vs "p% greater than" wording.',
      'Считай цепочки процентов через множители и не попадайся в ловушку «p% от» vs «на p% больше».',
      'Тізбекті пайыздарды көбейткішпен есепте және «p%-ы» мен «p%-ға артық» айырмасын шатастырма.',
    ],
    theory: [
      [
        'Increase by p%: multiply by (1 + p/100). Decrease by p%: multiply by (1 − p/100).',
        'Увеличить на p%: умножь на (1 + p/100). Уменьшить на p%: умножь на (1 − p/100).',
        'p%-ға арттыру: (1 + p/100)-ге көбейт. p%-ға кеміту: (1 − p/100)-ге көбейт.',
      ],
      [
        'To reverse a discount (find the ORIGINAL price), DIVIDE by (1 − p/100) — never add p% of the sale price!',
        'Чтобы вернуть исходную цену до скидки, ДЕЛИ на (1 − p/100) — никогда не прибавляй p% к скидочной цене!',
        'Жеңілдікке дейінгі бағаны табу үшін (1 − p/100)-ге БӨЛ!',
      ],
      [
        'Watch the wording: "150% OF 20" = 1.50 × 20 = 30, whereas "150% GREATER THAN 20" = (1 + 1.50) × 20 = 50!',
        'Различай формулировки: «150% OF 20» = 1.5 × 20 = 30, а «150% GREATER THAN 20» = 2.5 × 20 = 50!',
        'Айырмасы: «150% OF 20» = 30, ал «150% GREATER THAN 20» = 2.5 × 20 = 50!',
      ],
    ],
    formulas: ['New = Original × (1 ± p/100)', 'Percent Change = (New − Old) / Old × 100%', 'p% greater than x = x(1 + p/100)'],
    trap: [
      'Thinking "+20% then −20%" cancels out to 0%. In reality 1.20 × 0.80 = 0.96, a 4% net decrease!',
      'Думать, что «+20%, а потом −20%» вернёт исходную цену. На деле 1.20 × 0.80 = 0.96 (−4%)!',
      '«+20%, сосын −20%» бұрынғы бағаны береді деп ойлау. Шындығында 1.20 × 0.80 = 0.96 (−4%)!',
    ],
    worked: {
      prompt: 'A stock rises by 20% on Monday and falls by 20% on Tuesday. What is the overall percent change?',
      steps: [
        ['Multiply the two factors: 1.20 × 0.80 = 0.96.', 'Перемножь множители: 1.20 × 0.80 = 0.96.', 'Көбейткіштерді көбейт: 1.20 × 0.80 = 0.96.'],
        ['0.96 − 1.00 = −0.04 ⇒ a 4% net decrease.', '0.96 − 1.00 = −0.04 ⇒ итоговое снижение на 4%.', '0.96 − 1.00 = −0.04 ⇒ 4%-ға төмендеді.'],
      ],
      answer: '4% decrease',
    },
    drills: [
      {
        prompt: 'After a 25% discount, a jacket costs $90. What was its original price before the discount?',
        options: ['$112.50', '$115.00', '$120.00', '$125.00'],
        answer: 2,
        explain: [
          '0.75 × Original = 90 ⇒ Original = 90 / 0.75 = $120. (Trap: 90 × 1.25 = $112.50 is WRONG!)',
          '0.75 × Цена = 90 ⇒ Цена = 90 / 0.75 = $120. (Ловушка: прибавить 25% к 90 неверно!)',
          '0.75 × Баға = 90 ⇒ Баға = 90 / 0.75 = $120.',
        ],
      },
      {
        prompt: 'The number x is 150% greater than 20. What is the value of x?',
        options: ['30', '35', '50', '170'],
        answer: 2,
        explain: [
          '"150% greater than 20" = 20 + 1.50(20) = 20 + 30 = 50.',
          '«На 150% больше 20» = 20 + 1.50 × 20 = 50 (а 30 — это просто 150% от 20!).',
          '«20-дан 150%-ға артық» = 20 + 30 = 50.',
        ],
      },
    ],
  },
  {
    id: 'sat-m-stats',
    section: 'math',
    domain: 'data',
    skill: 'onevar',
    minutes: 9,
    title: [
      'Statistics: Mean, Median, Standard Deviation & Sampling',
      'Статистика: среднее, медиана, стандартное отклонение и выборки',
      'Статистика: орта мән, медиана, стандартты ауытқу және іріктеме',
    ],
    summary: [
      'Compare standard deviation visually without formulas, understand outlier impact, and master SAT margin-of-error rules.',
      'Сравнивай стандартное отклонение на глаз без расчётов, понимай влияние выбросов и правила margin of error.',
      'Стандартты ауытқуды көзбен салыстыр, шеткі мәндердің әсерін және margin of error ережесін меңгер.',
    ],
    theory: [
      [
        'Standard deviation (SD) measures SPREAD from the mean. Points clustered near the middle = small SD; points pushed to the far ends = large SD.',
        'Стандартное отклонение (SD) — это РАЗБРОС вокруг среднего. Точки в центре = малый SD; точки по краям = большой SD.',
        'Стандартты ауытқу (SD) — орта мәннен ШАШЫРАУ. Ортада жиналса = кіші SD; шеттерде болса = үлкен SD.',
      ],
      [
        'Outliers pull the MEAN strongly, while the MEDIAN barely moves (resistant to extremes).',
        'Выбросы сильно тянут СРЕДНЕЕ (mean), а МЕДИАНА почти не меняется.',
        'Шеткі мәндер ОРТА МӘНДІ (mean) қатты тартады, ал МЕДИАНА дерлік өзгермейді.',
      ],
      [
        'Survey generalization rule: you can ONLY generalize to the exact population that was RANDOMLY sampled — never to a larger group!',
        'Правило выборок: вывод распространяется ТОЛЬКО на ту популяцию, из которой делали СЛУЧАЙНУЮ выборку!',
        'Іріктеме ережесі: қорытынды тек КЕЗДЕЙСОҚ таңдалған топқа ғана таралады!',
      ],
    ],
    formulas: ['Mean = Sum / Count', 'Plausible interval = Estimate ± Margin of Error', 'Larger sample ⇒ Smaller margin of error'],
    trap: [
      'Thinking a margin of error of ±4% means "it is impossible for the true value to be outside this interval" — on SAT, always look for the word "plausible"!',
      'Считать, что погрешность ±4% даёт 100% гарантию. На SAT правильный ответ всегда содержит мягкое слово «plausible» (правдоподобно)!',
      '±4% қателігі 100% кепілдік береді деп ойлау — SAT-та дұрыс жауап әрқашан «plausible» (ықтимал) сөзімен келеді!',
    ],
    desmos: {
      expr: 'mean([2,3,4,5,6])   median([2,3,4,5,6])   stdev([1,1,1,9,9,9])',
      note: [
        'Desmos has built-in mean(), median(), and stdev() functions — just paste any list inside square brackets!',
        'В Desmos встроены функции mean(), median() и stdev() — просто вбей числа в квадратных скобках!',
        'Desmos-та mean(), median(), stdev() дайын функциялары бар — сандарды тік жақшаға сал!',
      ],
    },
    worked: {
      prompt: 'If 100 is appended to {2, 3, 4, 5, 6}, how do the mean and median change?',
      steps: [
        ['Original: mean = 4, median = 4.', 'Было: среднее = 4, медиана = 4.', 'Бұрын: орта = 4, медиана = 4.'],
        ['New {2, 3, 4, 5, 6, 100}: mean jumps to 120/6 = 20 (+16!), median moves only to (4+5)/2 = 4.5 (+0.5).', 'Стало: среднее взлетело до 20 (+16!), а медиана сместилась лишь до 4.5 (+0.5).', 'Жаңасы: орта мән 20-ға секірді (+16!), ал медиана тек 4.5 болды (+0.5).'],
      ],
      answer: 'Mean increases drastically; median increases slightly',
    },
    drills: [
      {
        prompt: 'Which of the following data sets has the LARGEST standard deviation?',
        options: ['{5, 5, 5, 5, 5, 5}', '{4, 5, 5, 5, 5, 6}', '{3, 4, 5, 5, 6, 7}', '{1, 1, 1, 9, 9, 9}'],
        answer: 3,
        explain: [
          'All four sets have mean 5, but {1, 1, 1, 9, 9, 9} places every value 4 units away from the mean — maximum spread!',
          'У всех наборов среднее 5, но в {1, 1, 1, 9, 9, 9} все числа максимально удалены от центра (на 4 единицы).',
          'Барлығында орта мән 5, бірақ {1, 1, 1, 9, 9, 9} сандары ортадан ең алыс шашыраған.',
        ],
      },
      {
        prompt: 'A random sample of 400 students from a 2,000-student school shows 60% favor later start times (margin of error ±4%). Which conclusion is best supported?',
        options: [
          'Exactly 60% of all students in the city favor later start times.',
          'It is plausible that between 56% and 64% of students at this school favor later start times.',
          'At least 64% of students at this school favor later start times.',
          'The survey is invalid because fewer than half the school was surveyed.',
        ],
        answer: 1,
        explain: [
          '60% ± 4% gives the plausible range 56% to 64% specifically for THIS school (the randomly sampled population).',
          '60% ± 4% даёт правдоподобный диапазон 56%–64% именно для ЭТОЙ школы (а не всего города!).',
          '60% ± 4% тек ОСЫ мектеп оқушылары үшін 56%–64% ықтимал аралығын береді.',
        ],
      },
    ],
  },
  {
    id: 'sat-m-prob',
    section: 'math',
    domain: 'data',
    skill: 'probability',
    minutes: 8,
    title: [
      'Conditional Probability, Two-Way Tables & Residuals',
      'Условная вероятность, таблицы сопряжённости и остатки (Residuals)',
      'Шартты ықтималдық, екі өлшемді кестелер және қалдықтар (Residuals)',
    ],
    summary: [
      'Never miss the denominator in "Given that..." probability questions and compute scatterplot residuals in 5 seconds.',
      'Всегда выбирай верный знаменатель в условной вероятности «If a [group] is chosen...» и считай residual за 5 секунд.',
      '«Егер [топтан] таңдалса...» шартты ықтималдығында бөлгішті дәл тауып, residual-ды 5 секундта есепте.',
    ],
    theory: [
      [
        'Conditional probability rule: whatever comes after "If a ... is chosen at random" or "Given that..." is your DENOMINATOR!',
        'Правило условной вероятности: всё, что стоит после «If a ... is chosen at random» — это твой ЗНАМЕНАТЕЛЬ!',
        'Шартты ықтималдық: «If a ... is chosen» сөзінен кейінгі топ — сенің БӨЛГІШІҢ!',
      ],
      [
        'Residual = Actual y − Predicted y. Positive residual means the data point lies ABOVE the line of best fit.',
        'Residual (остаток) = Фактический y − Предсказанный y (по прямой). Если > 0, точка лежит ВЫШЕ прямой.',
        'Residual = Нақты y − Болжанған y. Оң болса, нүкте түзуден ЖОҒАРЫ жатыр.',
      ],
    ],
    formulas: ['P(A | B) = Count(A and B) / Count(B)', 'Residual = y_actual − y_predicted'],
    trap: [
      'Dividing by the grand total (100) instead of the conditioned subgroup total (40)!',
      'Делить на общий итог таблицы (100) вместо подгруппы из условия (40)!',
      'Шарттағы кіші топтың (40) орнына бүкіл кестенің қосындысына (100) бөлу!',
    ],
    worked: {
      prompt: 'A line of best fit is y = 2.5x + 10. At x = 8, the actual observed value is 34. Find the residual.',
      steps: [
        ['Predicted y at x = 8: 2.5(8) + 10 = 30.', 'Предсказанный y при x = 8: 2.5(8) + 10 = 30.', 'Болжанған y: 2.5(8) + 10 = 30.'],
        ['Residual = Actual − Predicted = 34 − 30 = +4.', 'Остаток = Факт − Прогноз = 34 − 30 = +4.', 'Қалдық = Нақты − Болжанған = 34 − 30 = +4.'],
      ],
      answer: '+4',
    },
    drills: [
      {
        prompt: 'In a group of 100 adults, 40 drink tea (25 of whom also drink coffee, and 15 do not). If a tea drinker is selected at random, what is the probability they also drink coffee?',
        options: ['0.25', '0.40', '0.625', '0.75'],
        answer: 2,
        explain: [
          'Conditioned on "a tea drinker" ⇒ denominator is 40 (NOT 100!). 25 / 40 = 5/8 = 0.625.',
          'Условие «из любителей чая» ⇒ знаменатель 40 (а не 100!). 25 / 40 = 0.625.',
          '«Шай ішетіндерден» таңдалғандықтан бөлгіш — 40. 25 / 40 = 0.625.',
        ],
      },
      {
        prompt: 'For the line of best fit y = 3x + 2, an observation lies at (5, 13). What is its residual?',
        options: ['−4', '−2', '+2', '+4'],
        answer: 0,
        explain: [
          'Predicted y = 3(5) + 2 = 17. Residual = Actual − Predicted = 13 − 17 = −4.',
          'Прогноз y = 3(5) + 2 = 17. Остаток = 13 − 17 = −4.',
          'Болжам y = 17. Қалдық = 13 − 17 = −4.',
        ],
      },
    ],
    video: {
      youtubeId: 'QHtajcZRDU0',
      title: '[2026 SAT] All of SAT Math Explained in 10 Minutes',
      channel: 'juanteachesmath',
    },
  },

  // ==================== MATH: GEOMETRY & TRIGONOMETRY (2 lessons) ====================
  {
    id: 'sat-m-geom-trig',
    section: 'math',
    domain: 'geometry',
    skill: 'trig',
    minutes: 10,
    title: [
      'Right Triangles, SOH-CAH-TOA & Similar Scaling',
      'Прямоугольные треугольники, тригонометрия и подобие',
      'Тікбұрышты үшбұрыштар, тригонометрия және ұқсастық',
    ],
    summary: [
      'Nail the #1 SAT trig identity sin(x°) = cos(90° − x°), special triangles (30-60-90, 45-45-90), and Area = k² scaling.',
      'Освой главное тригонометрическое тождество SAT sin(x°) = cos(90° − x°), особые треугольники и масштабирование площадей k².',
      'SAT-тың басты тригонометрия теңдігі sin(x°) = cos(90° − x°), арнайы үшбұрыштар және ауданның k² есе өзгеруін меңгер.',
    ],
    theory: [
      [
        'Complementary Angle Identity (appears on almost EVERY test!): if A + B = 90°, then sin(A) = cos(B) and cos(A) = sin(B).',
        'Тождество дополнительных углов (почти на каждом SAT!): если A + B = 90°, то sin(A) = cos(B)!',
        'Толықтауыш бұрыштар теңдігі (әр SAT-та дерлік бар!): A + B = 90° болса, sin(A) = cos(B)!',
      ],
      [
        'Similar shapes with linear scale factor k: perimeter scales by k, AREA scales by k², and VOLUME scales by k³.',
        'Для подобных фигур с коэффициентом k: периметр растёт в k раз, ПЛОЩАДЬ — в k² раз, ОБЪЁМ — в k³ раз.',
        'Ұқсастық коэффициенті k болса: периметр k есе, АУДАН k² есе, КӨЛЕМ k³ есе артады.',
      ],
      [
        'Pythagorean triples to spot instantly: 3-4-5, 5-12-13, 8-15-17, 7-24-25 (and their multiples like 6-8-10).',
        'Пифагоровы тройки на автомате: 3-4-5, 5-12-13, 8-15-17, 7-24-25 (и их кратные вроде 6-8-10).',
        'Пифагор үштіктерін жатқа біл: 3-4-5, 5-12-13, 8-15-17, 7-24-25.',
      ],
    ],
    formulas: ['sin(x°) = cos(90° − x°)', 'SOH-CAH-TOA', 'Area ratio = k²  |  Volume ratio = k³'],
    trap: [
      'Scaling the area of a similar triangle by k instead of k²!',
      'Умножать площадь подобного треугольника на k вместо k²!',
      'Ұқсас үшбұрыш ауданын k² орнына k-ға көбейту!',
    ],
    worked: {
      prompt: 'In right triangle ABC with ∠C = 90°, sin(A) = 5/13. Find cos(B) and cos(A).',
      steps: [
        ['Since A + B = 90°, cos(B) = sin(A) = 5/13 immediately.', 'Так как A + B = 90°, сразу cos(B) = sin(A) = 5/13.', 'A + B = 90° болғандықтан, cos(B) = sin(A) = 5/13.'],
        ['By the 5-12-13 triple, adjacent leg to A is 12, so cos(A) = 12/13.', 'По тройке 5-12-13 прилежащий катет к A равен 12 ⇒ cos(A) = 12/13.', '5-12-13 үштігі бойынша іргелес катет 12 ⇒ cos(A) = 12/13.'],
      ],
      answer: 'cos(B) = 5/13, cos(A) = 12/13',
    },
    drills: [
      {
        prompt: 'In right triangle ABC, ∠C = 90° and sin(A) = 0.6. What is the value of cos(B)?',
        options: ['0.4', '0.6', '0.8', '1.0'],
        answer: 1,
        explain: [
          'Because ∠A + ∠B = 90°, cos(B) = sin(A) = 0.6 with zero calculation!',
          'Так как ∠A + ∠B = 90°, cos(B) = sin(A) = 0.6 без единого вычисления!',
          '∠A + ∠B = 90° болғандықтан, cos(B) = sin(A) = 0.6!',
        ],
      },
      {
        prompt: 'Two similar triangles have corresponding sides in the ratio 2 : 5. If the smaller triangle has an area of 12 cm², what is the area of the larger triangle?',
        options: ['30 cm²', '48 cm²', '60 cm²', '75 cm²'],
        answer: 3,
        explain: [
          'Linear ratio k = 5/2 ⇒ Area ratio k² = 25/4. Larger area = 12 × (25/4) = 75 cm².',
          'Отношение сторон k = 5/2 ⇒ отношение площадей k² = 25/4 ⇒ 12 × 25/4 = 75 см².',
          'Қабырға қатынасы 5/2 ⇒ аудан қатынасы 25/4 ⇒ 12 × 25/4 = 75 см².',
        ],
      },
    ],
    video: {
      youtubeId: 'KiEdjUw6rs0',
      title: 'All of SAT Math Explained in One Video (2026)',
      channel: 'The SAT Gamified',
    },
  },
  {
    id: 'sat-m-circles',
    section: 'math',
    domain: 'geometry',
    skill: 'circles',
    minutes: 9,
    title: [
      'Circle Equations, Completing the Square & Arcs',
      'Уравнение окружности, выделение полного квадрата и дуги',
      'Шеңбер теңдеуі, толық квадрат бөлу және доға ұзындығы',
    ],
    summary: [
      'Extract center (h, k) and radius r from both standard and expanded circle equations, plus solve arc/sector fractions.',
      'Находи центр (h, k) и радиус r из стандартного и раскрытого уравнения окружности, а также длину дуги и площадь сектора.',
      'Шеңбердің орталығы мен радиусын тауып, доға ұзындығы мен сектор ауданын есепте.',
    ],
    theory: [
      [
        'Standard circle equation: (x − h)² + (y − k)² = r². Center is (h, k) (flip signs!) and radius is √(right side)!',
        'Уравнение окружности: (x − h)² + (y − k)² = r². Центр — (h, k) (знаки меняем!), радиус — корень из правой части!',
        'Шеңбер теңдеуі: (x − h)² + (y − k)² = r². Орталық (h, k), радиус — оң жақтың түбірі!',
      ],
      [
        'Completing the square shortcut: for x² + bx + y² + cy = d, center is (−b/2, −c/2) and r² = d + (b/2)² + (c/2)².',
        'Быстрый приём для x² + bx + y² + cy = d: центр равен (−b/2, −c/2), а r² = d + (b/2)² + (c/2)².',
        'Жылдам тәсіл: x² + bx + y² + cy = d үшін орталық (−b/2, −c/2), ал r² = d + (b/2)² + (c/2)².',
      ],
      [
        'Arc & Sector proportion: central angle / 360° = arc length / (2πr) = sector area / (πr²).',
        'Пропорция дуги и сектора: угол / 360° = дуга / (2πr) = площадь сектора / (πr²).',
        'Пропорция: бұрыш / 360° = доға / (2πr) = сектор / (πr²).',
      ],
    ],
    formulas: ['(x − h)² + (y − k)² = r²', 'Arc = (θ / 360°) · 2πr', 'Sector = (θ / 360°) · πr²', '180° = π radians'],
    trap: [
      'Saying the radius of (x + 2)² + (y − 5)² = 49 is 49 instead of √49 = 7!',
      'Назвать радиус окружности (x + 2)² + (y − 5)² = 49 числом 49 вместо √49 = 7!',
      'Радиусты √49 = 7 орнына 49 деп белгілеу!',
    ],
    desmos: {
      expr: 'x^2 - 6x + y^2 + 8y = 11',
      note: [
        'Paste the expanded circle straight into Desmos — click the top and bottom points to read diameter = 12 ⇒ radius = 6!',
        'Вставь раскрытое уравнение прямо в Desmos — кликни по верхней и нижней точкам: диаметр 12 ⇒ радиус 6!',
        'Теңдеуді Desmos-қа тура енгіз — жоғарғы және төменгі нүктеден диаметр 12 ⇒ радиус 6!',
      ],
    },
    worked: {
      prompt: 'Find the center and radius of x² − 6x + y² + 8y = 11.',
      steps: [
        ['Half of −6 is −3; half of +8 is +4 ⇒ center is (3, −4).', 'Половина от −6 это −3; от +8 это +4 ⇒ центр (3, −4).', '−6-ның жартысы −3, +8-дің жартысы +4 ⇒ орталық (3, −4).'],
        ['Add (−3)² + 4² = 9 + 16 = 25 to the right side: r² = 11 + 25 = 36 ⇒ r = 6.', 'Прибавь 9 + 16 = 25 к правой части: r² = 11 + 25 = 36 ⇒ r = 6.', 'Оң жаққа 9 + 16 = 25 қос: r² = 36 ⇒ r = 6.'],
      ],
      answer: 'Center (3, −4), radius r = 6',
    },
    drills: [
      {
        prompt: 'What is the radius of the circle (x + 2)² + (y − 5)² = 49?',
        options: ['2', '5', '7', '49'],
        answer: 2,
        explain: [
          'The right side equals r², so r² = 49 ⇒ r = 7.',
          'Справа стоит r², значит r² = 49 ⇒ r = 7.',
          'Оң жақта r² тұр, яғни r = √49 = 7.',
        ],
      },
      {
        prompt: 'A circle has radius 10 and a central angle of 72°. What is the length of the minor arc?',
        options: ['2π', '4π', '5π', '20π'],
        answer: 1,
        explain: [
          '72° / 360° = 1/5 of the circle. Circumference = 2π(10) = 20π ⇒ Arc = (1/5)(20π) = 4π.',
          '72° / 360° = 1/5 круга. Длина всей окружности 20π ⇒ дуга = 20π / 5 = 4π.',
          '72° / 360° = 1/5. Барлық шеңбер 20π ⇒ доға = 4π.',
        ],
      },
    ],
  },

  // ==================== READING & WRITING: STANDARD ENGLISH CONVENTIONS (2 lessons) ====================
  {
    id: 'sat-rw-boundaries',
    section: 'rw',
    domain: 'conventions',
    skill: 'boundaries',
    minutes: 10,
    title: [
      'Sentence Boundaries: Period, Semicolon, Colon & Dash',
      'Пунктуация SAT: точка, точка с запятой, двоеточие и тире',
      'SAT тыныс белгілері: нүкте, нүктелі үтір, қос нүкте және сызықша',
    ],
    summary: [
      'Master the Golden Rule of Independent Clauses — worth ~7–9 guaranteed points on every Digital SAT!',
      'Освой Золотое правило независимых предложений (IC) — это 7–9 гарантированных вопросов на каждом Digital SAT!',
      'Тәуелсіз сөйлемдердің (IC) алтын ережесін меңгер — әр SAT-та 7–9 кепілді балл!',
    ],
    theory: [
      [
        'Period (.) = Semicolon (;) = Comma + FANBOYS (, and / , but / , so). On SAT, if two answer choices differ ONLY between "." and ";", BOTH are usually wrong because they are grammatically identical!',
        'Точка (.) = Точка с запятой (;) = Запятая + FANBOYS (, and / , but / , so). Если два варианта отличаются ТОЛЬКО точкой и точкой с запятой — обычно ОБА неверны!',
        'Нүкте (.) = Нүктелі үтір (;) = Үтір + FANBOYS. Егер екі нұсқа тек «.» және «;» арқылы ерекшеленсе, екеуі де қате болуы ықтимал!',
      ],
      [
        'NEVER join two independent clauses with just a comma (comma splice error!).',
        'НИКОГДА не соединяй два полных предложения одной запятой (ошибка Comma Splice!).',
        'Екі толық сөйлемді жалғыз үтірмен ЕШҚАШАН байланыстырма (Comma Splice қатесі!).',
      ],
      [
        'Colon (:) requires a COMPLETE independent clause BEFORE it; whatever comes after explains, lists, or defines it.',
        'Перед двоеточием (:) ВСЕГДА должно стоять ПОЛНОЕ предложение; после него идёт пояснение, список или пример.',
        'Қос нүктенің (:) алдында ӘРҚАШАН ТОЛЫҚ сөйлем болуы шарт.',
      ],
    ],
    formulas: ['IC. IC   =   IC; IC   =   IC, FANBOYS IC', 'IC : explanation / list', 'IC, DC  (no semicolon!)'],
    trap: [
      'Picking ", however," between two complete sentences — "however" is NOT a FANBOYS conjunction! You need "; however," or ". However,".',
      'Выбрать «, however,» между двумя полными предложениями — «however» не союз FANBOYS! Нужна точка с запятой: «; however,».',
      'Екі толық сөйлемнің арасына «, however,» қою — дұрысы «; however,» немесе «. However,»!',
    ],
    worked: {
      prompt: 'The telescope detected three faint exoplanets _____ scientists confirmed that one orbits in the habitable zone.',
      steps: [
        ['Left side ("The telescope detected three faint exoplanets") = Independent Clause (IC).', 'Слева — полное предложение (IC).', 'Сол жағы — толық сөйлем (IC).'],
        ['Right side ("scientists confirmed...") = Independent Clause (IC). So we need ";" or "." or ", and" — NOT a bare comma!', 'Справа — полное предложение (IC). Нужны «;» или «.», а НЕ просто запятая!', 'Оң жағы да толық сөйлем (IC). Сондықтан «;» немесе «.» қажет!'],
      ],
      answer: 'exoplanets; scientists',
    },
    drills: [
      {
        prompt: 'The coral reef survived the warm summer _____ researchers remained cautious about next year.',
        options: ['summer, however,', 'summer; however,', 'summer, however', 'summer however,'],
        answer: 1,
        explain: [
          'Both sides are complete independent clauses. "However" requires a semicolon (or period) before it: "summer; however,".',
          'Обе части — полные предложения. Перед «however» нужна точка с запятой: «summer; however,».',
          'Екі жағы да толық сөйлем, сондықтан «however» алдында нүктелі үтір керек.',
        ],
      },
      {
        prompt: 'Biologist Maria Chen discovered a surprising trait in Arctic moss _____ it can photosynthesize beneath thick winter snow.',
        options: ['moss:', 'moss, because', 'moss; which', 'moss and'],
        answer: 0,
        explain: [
          'An independent clause introduces an explanation ("a surprising trait"), making the colon (moss:) exact and clean.',
          'Перед двоеточием — полное предложение, а после него — раскрытие «surprising trait». Двоеточие идеально!',
          'Қос нүктенің алдында толық сөйлем бар, ал артында сол ерекшелік түсіндіріледі.',
        ],
      },
    ],
    video: {
      youtubeId: 'zeP0fu3i9v0',
      title: 'Every SAT Punctuation rule in 16 minutes',
      channel: 'Jelly SAT Prep',
    },
  },
  {
    id: 'sat-rw-form',
    section: 'rw',
    domain: 'conventions',
    skill: 'form',
    minutes: 9,
    title: [
      'Subject-Verb Agreement, Tense & Modifiers',
      'Согласование подлежащего и глагола, времена и причастные обороты',
      'Бастауыш пен баяндауыштың қиысуы, шақтар және анықтауыштар',
    ],
    summary: [
      'Cross out prepositional phrases to expose the true subject, and lock introductory modifiers to the right noun.',
      'Вычёркивай предложные обороты (of/in/with...), чтобы увидеть настоящее подлежащее, и проверяй вводные обороты.',
      'Нағыз бастауышты көру үшін предлогты тіркестерді сызып таста да, кіріспе анықтауышты дәл бастауышпен байланыстыр.',
    ],
    theory: [
      [
        'Subject-Verb Trick: Mentally delete everything between the subject and verb (prepositional phrases like "of the ancient bronze statues").',
        'Лайфхак: мысленно вычеркни всё между подлежащим и глаголом (обороты с of/in/from). «The collection [of rare coins] IS...».',
        'Тәсіл: бастауыш пен етістік арасындағы предлогты тіркестерді алып таста: «The collection [of rare coins] IS...».',
      ],
      [
        '3-vs-1 Shortcut: If three options are plural verbs (have, are, were) and only ONE is singular (has), the unique singular choice is almost always right!',
        'Приём 3-против-1: если 3 варианта во множественном числе и только 1 в единственном — этот единственный почти всегда верный!',
        '3-ке қарсы 1 тәсілі: 3 нұсқа көпше, тек 1 нұсқа жекеше болса — сол жалғыз нұсқа көбіне дұрыс!',
      ],
      [
        'Dangling Modifier Rule: An opening descriptive phrase ("Built in 1892, ...") MUST be followed immediately by the noun it describes ("the bridge", NOT "engineers").',
        'Правило вводного оборота: сразу после запятой в «Built in 1892, ...» должно стоять ТО, что было построено («the bridge», а не «engineers»)!',
        'Анықтауыш ережесі: «Built in 1892, ...» үтірінен кейін бірден салынған НЫСАН («the bridge») тұруы тиіс!',
      ],
    ],
    formulas: ['Singular subject → verb ends in -s (runs, is, has)', 'Modifier, [EXACT NOUN described]'],
    trap: [
      'Matching the verb to the closest plural noun ("coins") instead of the true singular subject ("collection")!',
      'Согласовать глагол с ближайшим словом («coins» — множественное), забыв, что подлежащее — «collection» (единственное)!',
      'Етістікті нағыз бастауышпен емес, ең жақын көпше сөзбен сәйкестендіру!',
    ],
    worked: {
      prompt: 'Having analyzed decades of glacier core samples, _____ concluded that volcanic ash accelerated melting.',
      steps: [
        ['Who analyzed the samples? The researchers — NOT "the data" or "the report"!', 'Кто анализировал пробы? Исследователи (researchers), а не «данные» или «отчёт»!', 'Сынамаларды кім талдады? Зерттеушілер (researchers)!'],
        ['Therefore the noun immediately after the comma must be "the researchers".', 'Значит сразу после запятой должно стоять «the researchers».', 'Сондықтан үтірден кейін бірден «the researchers» тұруы керек.'],
      ],
      answer: 'the researchers',
    },
    drills: [
      {
        prompt: 'A series of underwater earthquakes near the volcanic archipelago _____ triggered rare tsunami warnings.',
        options: ['have', 'were', 'has', 'are'],
        answer: 2,
        explain: [
          'Cross out "of underwater earthquakes near the volcanic archipelago". Subject = "A series" (singular) ⇒ "has".',
          'Вычеркни всё после of: подлежащее «A series» (ед. ч.) ⇒ «has». (И три варианта — мн. ч., только «has» — ед. ч.!)',
          'Предлогты тіркесті алып тастасақ, бастауыш — «A series» (жекеше) ⇒ «has».',
        ],
      },
      {
        prompt: 'Painted over four years in total silence, _____ astonished visitors at the 1924 exhibition.',
        options: ['visitors admired the mural that', 'the artist revealed the mural and', 'the mural', 'there was a mural that'],
        answer: 2,
        explain: [
          'What was "painted over four years"? The mural! So "the mural" must appear right after the comma.',
          'Что было написано за 4 года? Фреска (the mural)! Она обязана стоять сразу после запятой.',
          '4 жыл бойы салынған не? The mural — үтірден кейін бірден сол тұруы шарт.',
        ],
      },
    ],
    video: {
      youtubeId: 'gEBv9EUSTe0',
      title: 'Digital SAT Reading & Writing: The Ultimate Study Guide',
      channel: 'The English Language Arts Guy',
    },
  },

  // ==================== READING & WRITING: EXPRESSION OF IDEAS (2 lessons) ====================
  {
    id: 'sat-rw-transitions',
    section: 'rw',
    domain: 'expression',
    skill: 'transitions',
    minutes: 8,
    title: [
      'Logical Transitions: Contrast, Cause & Continuation',
      'Логические связки: контраст, причина и продолжение',
      'Логикалық байланыс сөздер: қарама-қарсылық, себеп және жалғастыру',
    ],
    summary: [
      'Classify every transition into 4 logical buckets and eliminate synonymous twin options in 5 seconds.',
      'Раздели все связки на 4 логических типа и за 5 секунд отсеивай варианты-синонимы.',
      'Барлық байланыс сөздерді 4 топқа бөліп, синоним нұсқаларды 5 секундта алып таста.',
    ],
    theory: [
      [
        'The 4 SAT Transition Buckets: 1) Contrast (However, Nevertheless, Conversely), 2) Cause/Effect (Therefore, Consequently, Thus), 3) Addition (Moreover, Furthermore, In addition), 4) Example/Specific (For instance, Specifically).',
        '4 главных типа связок SAT: 1) Контраст (However, Nevertheless), 2) Следствие (Therefore, Consequently), 3) Дополнение (Moreover, Furthermore), 4) Пример (For instance, Specifically).',
        '4 негізгі топ: 1) Қарсылық (However, Nevertheless), 2) Салдар (Therefore, Consequently), 3) Қосымша (Moreover), 4) Мысал (For instance).',
      ],
      [
        'Golden Elimination Rule: If two options belong to the EXACT same bucket (e.g., "Moreover" and "Furthermore"), BOTH are wrong!',
        'Золотое правило исключения: если два варианта — полные синонимы (например, Moreover и Furthermore), ОБА неверны!',
        'Алтын ереже: егер екі нұсқа бірдей мағыналы синоним болса (Moreover / Furthermore), ЕКЕУІ де қате!',
      ],
      [
        'Read sentence 1 and sentence 2 WITHOUT looking at the options first, name the relationship in your head ("but" / "so" / "also"), then match!',
        'Прочитай 1-е и 2-е предложение, не глядя на варианты, назови связь про себя («но» / «поэтому» / «также») — и сразу выбери совпадение!',
        'Нұсқаларға қарамай екі сөйлем арасындағы байланысты («бірақ» / «сондықтан» / «сонымен қатар») атап, сәйкесін таңда!',
      ],
    ],
    formulas: ['Opposite → However / Nevertheless', 'Result → Consequently / Therefore', 'Extra point → Moreover / Furthermore'],
    trap: [
      'Picking "Therefore" just because it sounds academic when Sentence 2 actually contradicts Sentence 1!',
      'Выбирать «Therefore», потому что оно звучит научно, хотя второе предложение противоречит первому!',
      'Екінші сөйлем біріншісіне қарсы болса да, «Therefore» сөзін таңдап қою!',
    ],
    worked: {
      prompt: 'Early electric cars had a range of barely 40 miles. _____, urban commuters in 1905 loved them because they required no hand cranking.',
      steps: [
        ['Sentence 1 is negative (tiny 40-mile range); Sentence 2 is positive (commuters loved them).', '1-е предложение — минус (запас всего 40 миль), 2-е — плюс (горожане их любили).', '1-сөйлем — кемшілік, 2-сөйлем — артықшылық.'],
        ['Negative → Positive calls for a CONTRAST transition: "Nevertheless,".', 'Минус → Плюс требует связку КОНТРАСТА: «Nevertheless,».', 'Қарама-қарсылық байланысы қажет: «Nevertheless,».'],
      ],
      answer: 'Nevertheless,',
    },
    drills: [
      {
        prompt: 'Desert beetles live in one of the driest habitats on Earth. _____, microscopic bumps on their wings harvest drinkable droplets directly from morning fog.',
        options: ['Therefore,', 'Nevertheless,', 'Similarly,', 'For example,'],
        answer: 1,
        explain: [
          'Living in an ultra-dry desert contrasts sharply with harvesting drinkable water ⇒ "Nevertheless,".',
          'Жизнь в засушливой пустыне контрастирует с тем, что жук добывает питьевую воду ⇒ «Nevertheless,».',
          'Құрғақ шөлде су жинауы қарама-қарсы факт ⇒ «Nevertheless,».',
        ],
      },
      {
        prompt: 'The new lithium-iron battery charges twice as fast as older cells. _____, it eliminates cobalt from the supply chain.',
        options: ['However,', 'In contrast,', 'Furthermore,', 'Still,'],
        answer: 2,
        explain: [
          'Both sentences list advantages of the battery ⇒ Addition transition ("Furthermore,"). Notice the other 3 are all contrast twins!',
          'Оба предложения перечисляют плюсы батареи ⇒ связка дополнения «Furthermore,» (три остальных — контраст!).',
          'Екі сөйлем де батареяның артықшылығын айтады ⇒ «Furthermore,».',
        ],
      },
    ],
    video: {
      youtubeId: 'xvhccF_tkIE',
      title: 'SAT English Hacks | Transitions',
      channel: 'Penguin SAT Prep',
    },
  },
  {
    id: 'sat-rw-synthesis',
    section: 'rw',
    domain: 'expression',
    skill: 'synthesis',
    minutes: 7,
    title: [
      'Rhetorical Synthesis (Read the Goal First Hack)',
      'Риторический синтез (чит-код: сначала цель, потом заметки)',
      'Риторикалық синтез (алдымен мақсатты оқу лайфхагы)',
    ],
    summary: [
      'Save 30+ seconds per Rhetorical Synthesis question by reading the student GOAL before touching the bullet points.',
      'Экономь по 30+ секунд на каждом вопросе с заметками: сначала читай ЦЕЛЬ ученика, и только потом — пункты.',
      'Студенттің МАҚСАТЫН бірінші оқып, әр синтез сұрағында 30+ секунд үнемде.',
    ],
    theory: [
      [
        'Step 1: SKIP the bulleted notes initially! Read the exact goal ("The student wants to emphasize a DIFFERENCE between X and Y").',
        'Шаг 1: СНАЧАЛА пропусти список заметок! Прочитай точную цель («ученик хочет подчеркнуть РАЗЛИЧИЕ между X и Y»).',
        '1-қадам: Алдымен тізімді өткізіп, соңғы сұрақтағы нақты МАҚСАТТЫ оқы.',
      ],
      [
        'Step 2: Scan the 4 choices — usually ONLY ONE choice actually fulfills the exact goal verb (compare, introduce to an unfamiliar audience, highlight similarity, emphasize timeline).',
        'Шаг 2: Проверь 4 варианта — обычно ТОЛЬКО ОДИН реально выполняет глагол цели (сравнить, представить новичку, выделить сходство).',
        '2-қадам: 4 нұсқаны тексер — көбіне тек БІРЕУІ ғана мақсатты дәл орындайды.',
      ],
      [
        'Step 3: Quickly verify that your chosen sentence does NOT distort any number or fact from the bullets.',
        'Шаг 3: Быстро сверь с заметками, что в выбранном варианте не перевраны даты и числа.',
        '3-қадам: Таңдалған нұсқадағы сандар мен фактілер тізімге сай екенін жылдам тексер.',
      ],
    ],
    formulas: ['Goal FIRST → Match Goal Verb → Fact-check Bullets'],
    trap: [
      'Picking a factually TRUE statement from the bullets that completely ignores the student’s specific goal!',
      'Выбрать правдивое утверждение из заметок, которое вообще не отвечает на поставленную цель ученика!',
      'Тізімдегі шын фактіні таңдап, бірақ сұрақтағы мақсатты елемеу!',
    ],
    worked: {
      prompt: 'Goal: Emphasize a DIFFERENCE in habitat between the snow leopard and the clouded leopard. Notes: Snow leopards live in high alpine mountains (3,000–5,000 m); clouded leopards inhabit dense lowland rainforests.',
      steps: [
        ['Look for a choice that explicitly contrasts BOTH animals’ habitats (using "whereas", "while", or "unlike").', 'Ищи вариант, который явно противопоставляет среды обитания ОБОИХ хищников («whereas / while»).', 'ЕКІ жануардың да мекендеу ортасын салыстыратын нұсқаны ізде («whereas / while»).'],
        ['Reject choices that mention only one animal or compare their diet instead of habitat.', 'Отбрось варианты, где назван только один вид или речь о еде вместо среды.', 'Тек бір түрді немесе басқа сипатты айтатын нұсқаларды сыз.'],
      ],
      answer: 'Whereas snow leopards inhabit high alpine mountains, clouded leopards live in dense lowland rainforests.',
    },
    drills: [
      {
        prompt: 'Notes: • Maya Lin designed the Vietnam Veterans Memorial in 1981 at age 21. • She used reflective black granite. • Goal: Introduce Maya Lin to an audience UNFAMILIAR with her work.',
        options: [
          'Maya Lin used reflective black granite in 1981.',
          'Architect Maya Lin, designer of the Vietnam Veterans Memorial, used reflective black granite.',
          'At age 21, she completed the famous 1981 design.',
          'Reflective black granite became popular after 1981.',
        ],
        answer: 1,
        explain: [
          '"Unfamiliar audience" requires naming WHO she is (Architect Maya Lin, designer of the Vietnam Veterans Memorial).',
          'Для незнакомой аудитории нужно пояснить, КТО она такая («Architect Maya Lin, designer of...»).',
          'Таныс емес аудиторияға оның кім екенін («Architect Maya Lin...») таныстыру қажет.',
        ],
      },
      {
        prompt: 'Notes: • Lake Baikal is 1,642 m deep. • Lake Tanganyika is 1,470 m deep. • Goal: Emphasize which lake is deeper.',
        options: [
          'Both Lake Baikal and Lake Tanganyika exceed 1,400 meters in depth.',
          'Lake Tanganyika reaches an impressive depth of 1,470 meters.',
          'At 1,642 meters, Lake Baikal is deeper than Lake Tanganyika (1,470 meters).',
          'Lake Baikal and Lake Tanganyika are two major freshwater lakes.',
        ],
        answer: 2,
        explain: [
          'Only choice C explicitly compares the two depths to show which lake is deeper.',
          'Только вариант C прямо сравнивает глубины и показывает, какое озеро глубже.',
          'Тек C нұсқасы қай көлдің тереңірек екенін нақты көрсетеді.',
        ],
      },
    ],
    video: {
      youtubeId: 'WsvEQ_MDzGY',
      title: 'Transition Punctuation & Expression Rules on The Digital SAT',
      channel: 'Mr. Mousa SAT',
    },
  },

  // ==================== READING & WRITING: CRAFT & STRUCTURE (3 lessons) ====================
  {
    id: 'sat-rw-words',
    section: 'rw',
    domain: 'craft',
    skill: 'words',
    minutes: 8,
    title: [
      'Words in Context: Predict Before Peeking',
      'Слова в контексте: метод предсказания до просмотра вариантов',
      'Мәтінмәндегі сөздер: нұсқаларға қарамай болжау әдісі',
    ],
    summary: [
      'Use context clues, contrast signals, and positive/negative charge to nail Tier-2 vocabulary even when words look tough.',
      'Используй подсказки контекста и полярность (+/−), чтобы точно выбирать академические слова даже без идеального перевода.',
      'Мәтінмән белгілері мен (+/−) бағыты арқылы күрделі академиялық сөздерді дәл тап.',
    ],
    theory: [
      [
        'Cover the 4 choices and plug YOUR OWN simple word into the blank first (e.g., "strengthened", "short-lived", "hidden").',
        'Закрой 4 варианта и сначала вставь в пропуск СВОЁ простое слово (например, «усилил», «кратковременный», «скрытый»).',
        'Алдымен 4 нұсқаны жауып, бос орынға ӨЗІҢНІҢ қарапайым сөзіңді қойып көр.',
      ],
      [
        'Every SAT Words-in-Context passage contains a direct CLUE phrase echoing or contrasting the blank — find the colon, semicolon, or "although".',
        'В каждом абзаце SAT спрятана прямая ПОДСКАЗКА (повторяющая или противопоставляющая смысл пропуска) — ищи двоеточие или «although».',
        'Әр мәтінде бос орынның мағынасын ашатын ТІКЕЛЕЙ кілт сөз бар — қос нүкте не «although» ізде.',
      ],
      [
        'Never pick a fancy word just because it sounds smart; never eliminate an unfamiliar word if the other 3 clearly fail the polarity test!',
        'Не выбирай «умное» слово просто за красоту, и не вычёркивай незнакомое слово, если остальные 3 точно не подходят по смыслу!',
        'Таныс емес сөзді қалған 3 нұсқа мүлде келмесе, сызып тастама!',
      ],
    ],
    formulas: ['Read clue → Predict simple word → Check + / − polarity → Eliminate 3'],
    trap: [
      'Picking a word that sounds fine with the general topic ("ocean") even though it contradicts the sentence’s specific logic!',
      'Выбирать слово, которое просто «по теме абзаца», хотя оно противоречит конкретной логике предложения.',
      'Сөйлемнің нақты логикасына емес, тек жалпы тақырыпқа келетін сөзді таңдау.',
    ],
    worked: {
      prompt: 'Although the startup’s initial prototypes were clumsy, its latest wearable sensor is remarkably _____: testers forgot they were wearing it within minutes.',
      steps: [
        ['Clue after colon: "testers forgot they were wearing it" ⇒ our own word = "unnoticeable / unobtrusive".', 'Подсказка после двоеточия: «тестеры забывали, что он надет» ⇒ своё слово = «незаметный».', 'Кілт сөз: «киіп тұрғанын ұмытып кетті» ⇒ өз сөзіміз = «байқалмайтын».'],
        ['Match the exact synonym: "unobtrusive".', 'Выбираем точный синоним: «unobtrusive».', 'Дәл синоним: «unobtrusive».'],
      ],
      answer: 'unobtrusive',
    },
    drills: [
      {
        prompt: 'Critics expected the restoration to erase the painting’s original charm, but the conservator’s touch was so _____ that even curators struggled to spot where repairs ended.',
        options: ['ostentatious', 'subtle', 'haphazard', 'redundant'],
        answer: 1,
        explain: [
          'Clue: "even curators struggled to spot where repairs ended" ⇒ delicate / barely noticeable = "subtle".',
          'Подсказка: «даже кураторы едва замечали реставрацию» ⇒ «subtle» (тонкий, незаметный).',
          'Кілт сөз: «кураторлар да жөнделген жерді әрең байқады» ⇒ «subtle».',
        ],
      },
      {
        prompt: 'Rather than remaining static over centuries, spoken languages are inherently _____, constantly absorbing new slang and dropping obsolete forms.',
        options: ['immutable', 'dynamic', 'austere', 'obscure'],
        answer: 1,
        explain: [
          '"Rather than remaining static" + "constantly absorbing... and dropping" directly defines "dynamic" (ever-changing).',
          '«Вместо того чтобы оставаться статичным» + «постоянно меняется» = «dynamic».',
          '«Тұрақты болмай, үнемі өзгереді» = «dynamic».',
        ],
      },
    ],
  },
  {
    id: 'sat-rw-structure',
    section: 'rw',
    domain: 'craft',
    skill: 'structure',
    minutes: 8,
    title: [
      'Text Structure & Function of the Underlined Sentence',
      'Структура текста и роль подчёркнутого предложения',
      'Мәтін құрылымы және асты сызылған сөйлемнің рөлі',
    ],
    summary: [
      'Ask WHAT the underlined sentence DOES (illustrates, qualifies, rebuts, transitions) rather than just repeating its topic.',
      'Смотри на ДЕЙСТВИЕ подчёркнутого предложения (иллюстрирует, ограничивает, опровергает), а не просто на тему.',
      'Асты сызылған сөйлемнің тақырыбына емес, ҚЫЗМЕТІНЕ (дәлелдейді, жоққа шығарады, нақтылайды) назар аудар.',
    ],
    theory: [
      [
        'Read the sentence BEFORE and AFTER the underlined portion — function is ALWAYS defined by how it connects to its neighbors.',
        'Читай предложение ДО и ПОСЛЕ подчёркнутого — функция всегда определяется связью с соседями.',
        'Асты сызылған сөйлемнің АЛДЫНДАҒЫ және КЕЙІНГІ сөйлемдерін оқы — қызметі сол байланыстан көрінеді.',
      ],
      [
        'Check the FIRST verb of each option carefully: "It concedes...", "It illustrates...", "It challenges...", "It summarizes...". Eliminate any wrong verb immediately!',
        'Сразу проверяй ПЕРВЫЙ глагол каждого варианта: «оспаривает», «иллюстрирует», «уступает». Неверный глагол сразу вычёркивай!',
        'Әр нұсқаның АЛҒАШҚЫ етістігін тексер: «жоққа шығарады», «мысал келтіреді», «мойындайды».',
      ],
    ],
    formulas: ['Neighbor Before → [Underlined Move] → Neighbor After'],
    trap: [
      'Choosing an option whose first half is right ("It introduces a study") while the second half invents a claim never made in the text!',
      'Выбрать вариант, у которого первая половина верная, а вторая додумывает вывод, которого не было в абзаце!',
      'Бірінші бөлігі дұрыс, бірақ екінші бөлігі мәтінде жоқ ойды қосатын нұсқаны таңдау!',
    ],
    worked: {
      prompt: 'For years, urban planners assumed wider highways permanently eased congestion. [In 2019, a twenty-city study showed traffic returned to previous levels within three years of every expansion.] As a result, many cities now invest in rail instead.',
      steps: [
        ['Sentence 1 states an old assumption; the bracketed sentence gives empirical data disproving it; Sentence 3 shows the policy shift.', '1-е — старая гипотеза; выделенное — данные, которые её опровергают; 3-е — новый вывод.', '1-сөйлем — ескі болжам; ерекшеленген — оны жоққа шығаратын дерек.'],
        ['Function: "It presents empirical findings that undermine the assumption mentioned in the previous sentence."', 'Функция: «приводит данные, опровергающие предположение из предыдущего предложения».', 'Қызметі: «алдыңғы сөйлемдегі болжамды жоққа шығаратын дерек келтіреді».'],
      ],
      answer: 'Presents evidence that undermines the earlier assumption',
    },
    drills: [
      {
        prompt: 'Astronomers long thought exoplanet GJ 1214b was wrapped in dense water vapor. [Yet new James Webb infrared spectra reveal strong carbon dioxide signatures instead.] Researchers are now revising models of sub-Neptune atmospheres.',
        options: [
          'It confirms the long-standing water-vapor hypothesis.',
          'It provides new observational evidence that challenges an earlier view.',
          'It explains how infrared telescopes are manufactured.',
          'It summarizes the history of Neptune exploration.',
        ],
        answer: 1,
        explain: [
          '"Yet new ... spectra reveal ... instead" directly challenges the earlier assumption.',
          '«Yet ... instead» прямо оспаривает прежнюю гипотезу новыми данными.',
          '«Yet ... instead» бұрынғы көзқарасты жаңа дерекпен жоққа шығарады.',
        ],
      },
      {
        prompt: 'What is the overall structure of a passage that opens with a puzzle about migrating monarch butterflies and ends with a team’s newly proposed magnetic-compass explanation?',
        options: [
          'It compares two unrelated species and dismisses both.',
          'It introduces a biological mystery and then presents a hypothesis explaining it.',
          'It critiques a research method without offering alternatives.',
          'It traces a chronological biography of a biologist.',
        ],
        answer: 1,
        explain: [
          'Opening puzzle + closing proposed explanation = "introduces a mystery, then presents a hypothesis".',
          'Загадка в начале + предложенное объяснение в конце = вариант B.',
          'Басындағы жұмбақ + соңындағы болжам = B нұсқасы.',
        ],
      },
    ],
  },
  {
    id: 'sat-rw-crosstext',
    section: 'rw',
    domain: 'craft',
    skill: 'crosstext',
    minutes: 8,
    title: [
      'Cross-Text Connections (Text 1 vs Text 2)',
      'Связь двух текстов (как Автор 2 отвечает Автору 1)',
      'Екі мәтін байланысы (2-автордың 1-авторға жауабы)',
    ],
    summary: [
      'Map each author’s claim in 6 words, determine Agree / Disagree / Qualify, and avoid flipping Text 1 with Text 2.',
      'Сожми позицию каждого автора до 6 слов, определи Согласие / Спор / Уточнение и не перепутай, кто кому отвечает.',
      'Әр автордың ойын 6 сөзбен түйіндеп, Келісу / Қарсылық / Нақтылау қатынасын анықта.',
    ],
    theory: [
      [
        'Summarize Text 1 in one short phrase (e.g., "T1: AI tutors replace drills"). Summarize Text 2 ("T2: AI works best WITH human teachers").',
        'Сократи Текст 1 до одной короткой фразы, затем Текст 2 — и сразу сравни их главные тезисы.',
        '1-мәтінді және 2-мәтінді бір қысқа сөйлеммен түйіндеп, тікелей салыстыр.',
      ],
      [
        'Pay strict attention to DIRECTION: "How would the author of Text 2 respond to Text 1?" Answer strictly from Text 2’s perspective!',
        'Следи за НАПРАВЛЕНИЕМ: если спрашивают реакцию Автора 2 на Текст 1 — отвечай строго с позиции Текста 2!',
        'БАҒЫТҚА мұқият бол: 2-автордың 1-мәтінге жауабы сұралса, тек 2-мәтін тұрғысынан жауап бер!',
      ],
    ],
    formulas: ['T1 Claim (5 words)  ↔  T2 Claim (5 words)  ⇒  Agree / Disagree / Nuance'],
    trap: [
      'Picking a choice that accurately summarizes Text 1 instead of answering how Text 2 would respond to it!',
      'Выбрать пересказ Текста 1 вместо реакции Автора 2!',
      '2-автордың жауабы орнына 1-мәтіннің мазмұнын таңдап қою!',
    ],
    worked: {
      prompt: 'Text 1: Historian A argues medieval guilds stifled innovation by banning new tools. Text 2: Historian B shows guilds actually funded apprenticeships that spread complex mechanical techniques across Europe.',
      steps: [
        ['T1 = guilds blocked innovation; T2 = guilds spread technical skills.', 'Т1 = гильдии тормозили прогресс; Т2 = гильдии распространяли технологии.', 'Т1 = гильдиялар дамуды тежеді; Т2 = технологияны таратты.'],
        ['Text 2 would DISAGREE with Text 1 by pointing to guilds’ role in training and spreading technical skills.', 'Автор 2 возразил бы, указав на роль гильдий в обучении и распространении технологий.', '2-автор гильдиялардың техникалық дағдыны таратудағы рөлін алға тартып қарсы шығар еді.'],
      ],
      answer: 'By challenging Text 1’s claim and citing guilds’ role in spreading technical skills',
    },
    drills: [
      {
        prompt: 'Text 1 claims vertical farms will soon replace open-field wheat farming. Text 2 notes that vertical farms excel for leafy greens but require far too much electricity for calorie-dense grains like wheat. How would Text 2 respond to Text 1?',
        options: [
          'By agreeing that vertical farms should immediately replace all wheat fields',
          'By arguing that vertical farms are useful for certain crops but impractical for wheat due to energy costs',
          'By asserting that leafy greens cannot grow indoors',
          'By claiming open-field farming uses more electricity than indoor lamps',
        ],
        answer: 1,
        explain: [
          'Text 2 qualifies Text 1: great for leafy greens, impractical for wheat because of high electricity demand.',
          'Текст 2 уточняет: вертикальные фермы хороши для зелени, но слишком энергозатратны для пшеницы.',
          '2-мәтін жасыл шөпке тиімді, бірақ бидай үшін энергиясы тым көп екенін көрсетеді.',
        ],
      },
      {
        prompt: 'Text 1 says silent study rooms boost memory retention. Text 2 reports that mild ambient café noise improved creative brainstorming but hurt verbatim memorization. On what point do BOTH authors agree?',
        options: [
          'Background noise helps students memorize exact facts.',
          'Quiet environments are better than noisy ones for memorization.',
          'Creative brainstorming requires total silence.',
          'Ambient noise has no measurable effect on cognition.',
        ],
        answer: 1,
        explain: [
          'T1 says silence boosts memory; T2 says noise hurts verbatim memorization ⇒ both agree quiet beats noise for memorization.',
          'Т1: тишина помогает памяти; Т2: шум мешает запоминанию ⇒ оба согласны, что для запоминания лучше тишина.',
          'Екі автор да есте сақтау үшін тыныштық жақсырақ екеніне келіседі.',
        ],
      },
    ],
  },

  // ==================== READING & WRITING: INFORMATION & IDEAS (3 lessons) ====================
  {
    id: 'sat-rw-central',
    section: 'rw',
    domain: 'ideas',
    skill: 'central',
    minutes: 8,
    title: [
      'Central Ideas & Details: Avoiding Scope Traps',
      'Главная мысль и детали: как обойти ловушки обобщения',
      'Негізгі ой және детальдар: шектен тыс жалпылаудан сақтану',
    ],
    summary: [
      'Spot the 3 classic SAT wrong-answer traps: Too Extreme ("always/never"), Out of Scope, and True Detail But Not Main Idea.',
      'Узнавай 3 главные ловушки SAT: крайние слова («always/never»), выход за рамки текста и мелкая деталь вместо главной идеи.',
      'SAT-тың 3 басты тұзағын таны: шектен тыс сөздер («always/never»), мәтіннен тыс ой және ұсақ деталь.',
    ],
    theory: [
      [
        'Every correct SAT Reading answer is 100% demonstrably paraphraseable from the passage — ZERO outside assumptions allowed!',
        'Каждый верный ответ SAT на 100% перефразирует сам текст — никаких догадок «из жизни»!',
        'Әр дұрыс жауап тек мәтіннің өзінен 100% дәлелденеді — сырттан ой қосуға болмайды!',
      ],
      [
        'Beware extreme words ("exclusively", "completely", "proves beyond doubt") unless the passage itself uses extreme language.',
        'Остерегайся крайних слов («исключительно», «полностью», «доказывает на 100%»), если их нет в самом тексте.',
        'Мәтіннің өзінде жоқ болса, «тек», «толығымен» сияқты шектен тыс сөздерден сақ бол.',
      ],
    ],
    formulas: ['Main Idea = covers the WHOLE paragraph, not just sentence 1'],
    trap: [
      'Picking a choice that repeats one vivid example from the middle of the paragraph while missing the author’s overarching takeaway!',
      'Выбрать яркий пример из середины абзаца вместо общего вывода автора!',
      'Автордың басты қорытындысы орнына ортадағы бір ғана мысалды таңдау!',
    ],
    worked: {
      prompt: 'Passage: Although bamboo is classified as a grass rather than a tree, its tensile strength rivals steel. Builders in Colombia and Indonesia increasingly use treated bamboo for bridges and multi-story schools because it regrows in three years instead of thirty.',
      steps: [
        ['Combine both halves: strong material + fast regrowth ⇒ gaining popularity in sustainable construction.', 'Соедини обе части: прочность + быстрый рост ⇒ растущее применение в строительстве.', 'Екі бөлікті қос: беріктік + тез өсу ⇒ құрылыста кең қолданыс.'],
      ],
      answer: 'Bamboo’s strength and rapid regrowth make it an increasingly attractive building material.',
    },
    drills: [
      {
        prompt: 'Passage: Sea otters eat sea urchins that would otherwise overgraze coastal kelp forests. When otter populations recover, kelp forests rebound rapidly, storing carbon and sheltering hundreds of fish species. What is the main idea?',
        options: [
          'Sea urchins are the only threat to coastal oceans worldwide.',
          'Recovering sea otter populations help restore kelp ecosystems by keeping sea urchins in check.',
          'Kelp forests store more carbon than tropical rainforests.',
          'Fish species cannot survive without eating sea otters.',
        ],
        answer: 1,
        explain: [
          'Choice B accurately covers the full causal chain (otters → control urchins → kelp & fish recover) with no out-of-scope claims.',
          'Вариант B точно передаёт всю цепочку без крайностей («only threat») и выдумок («more than rainforests»).',
          'B нұсқасы бүкіл себеп-салдар тізбегін артық сөзсіз дәл жеткізеді.',
        ],
      },
      {
        prompt: 'Which answer-choice wording is MOST often a red flag on SAT Main Idea questions?',
        options: ['"suggests that..."', '"highlights how..."', '"proves that all future studies will fail..."', '"explains why..."'],
        answer: 2,
        explain: [
          'Extreme absolute predictions ("all future studies will fail") almost never match the cautious academic tone of SAT passages.',
          'Крайние абсолютные заявления («все будущие исследования провалятся») почти всегда неверны на SAT.',
          'Шектен тыс абсолютты тұжырымдар SAT-та әрдайым дерлік қате болады.',
        ],
      },
    ],
  },
  {
    id: 'sat-rw-evidence',
    section: 'rw',
    domain: 'ideas',
    skill: 'evidence',
    minutes: 9,
    title: [
      'Command of Evidence: Support & Weaken Claims',
      'Доказательства: усиление и ослабление гипотезы',
      'Дәлелдемелер: болжамды күшейту және әлсірету',
    ],
    summary: [
      'Isolate the EXACT hypothesis (X causes Y), then predict what observation directly confirms or undercuts it.',
      'Выдели точную гипотезу (X вызывает Y) и заранее сформулируй, какой факт её подтвердит или разрушит.',
      'Нақты болжамды (X → Y) бөліп алып, оны қандай дерек дәлелдейтінін не әлсірететінін алдын ала болжа.',
    ],
    theory: [
      [
        'Underline the exact claim first! Many passages contain two competing hypotheses — be 100% sure WHICH one the question asks you to support or weaken.',
        'Сначала подчеркни точную гипотезу! В тексте часто две версии — убедись, КАКУЮ именно просят поддержать или ослабить.',
        'Алдымен нақты болжамды анықта! Мәтінде екі нұсқа болса, ҚАЙСЫСЫН дәлелдеу не әлсірету керектігін тексер.',
      ],
      [
        'To SUPPORT a quote question (literature/poetry), match EVERY element of the claim inside the quotation — not just the mood!',
        'В вопросах с цитатами из поэзии/прозы правильная цитата содержит ВСЕ элементы утверждения, а не просто похожее настроение.',
        'Әдеби дәйексөз сұрақтарында дұрыс нұсқа тұжырымның БАРЛЫҚ бөлігін қамтуы тиіс.',
      ],
    ],
    formulas: ['Claim: X → Y  |  Support: When X happens, Y follows  |  Weaken: X happens WITHOUT Y (or Z caused Y)'],
    trap: [
      'Picking a choice that supports the OPPOSITE hypothesis mentioned in sentence 1!',
      'Выбрать вариант, который доказывает ПРОТИВОПОЛОЖНУЮ гипотезу из начала абзаца!',
      'Алғашқы сөйлемдегі ҚАРАМА-ҚАРСЫ болжамды қолдайтын нұсқаны таңдап қою!',
    ],
    worked: {
      prompt: 'Hypothesis: Bees prefer blue flowers solely because blue petals reflect more ultraviolet light than yellow petals. Which finding most directly WEAKENS this hypothesis?',
      steps: [
        ['Claim says: preference is SOLELY due to UV reflection.', 'Гипотеза: пчёлы выбирают синие цветы ТОЛЬКО из-за УФ-отражения.', 'Болжам: аралар көк гүлді ТЕК УК-сәуле үшін таңдайды.'],
        ['Weakener: Bees still prefer blue flowers even when UV-blocking glass removes all UV reflection!', 'Ослабление: пчёлы всё равно выбирают синие цветы даже под стеклом, полностью блокирующим УФ!', 'Әлсірету: УК-сәулені толық жабатын әйнек астында да аралар көк гүлді таңдай береді!'],
      ],
      answer: 'Bees still choose blue flowers even when ultraviolet reflection is completely blocked.',
    },
    drills: [
      {
        prompt: 'Claim: A novelist depicts the narrator as feeling alienated from her hometown despite its physical beauty. Which quote best illustrates this claim?',
        options: [
          '"The valley glowed in amber sunlight, and every neighbor greeted me by name."',
          '"Though the cedar hills shimmered like emeralds, I walked the familiar avenue as though trespassing in someone else’s memory."',
          '"Winter arrived early that year, burying the fences in gray snow."',
          '"I packed two suitcases and bought a morning train ticket to the capital."',
        ],
        answer: 1,
        explain: [
          'Requires TWO elements: physical beauty ("cedar hills shimmered like emeralds") + alienation ("trespassing in someone else’s memory"). Only B has both!',
          'Нужны ДВА элемента: красота («shimmered like emeralds») + отчуждение («trespassing»). Оба есть только в B!',
          'ЕКІ элемент қажет: сұлулық + жатсыну. Екеуі де тек B нұсқасында бар!',
        ],
      },
      {
        prompt: 'Researchers hypothesize that bilingual infants switch attention faster because managing two languages exercises executive control. Which finding most directly SUPPORTS this?',
        options: [
          'Bilingual adults earn higher salaries in international trade.',
          'Infants exposed equally to two languages outperform monolingual peers on non-verbal rule-switching tasks.',
          'Monolingual infants learn single words slightly earlier on average.',
          'All infants respond to musical rhythms by six months of age.',
        ],
        answer: 1,
        explain: [
          'Choice B directly links bilingual exposure to faster non-verbal rule-switching (executive control).',
          'Вариант B прямо связывает билингвизм с лучшим переключением правил (исполнительный контроль).',
          'B нұсқасы екі тілділікті ережені тез ауыстырумен тікелей байланыстырады.',
        ],
      },
    ],
  },
  {
    id: 'sat-rw-quant-inf',
    section: 'rw',
    domain: 'ideas',
    skill: 'inference',
    minutes: 9,
    title: [
      'Logical Inferences & Quantitative Graph Questions',
      'Логические выводы (Completes the Text) и графики в R&W',
      'Логикалық қорытындылар және R&W график сұрақтары',
    ],
    summary: [
      'Build airtight "Because A and B, therefore ___" chains for Inference prompts and double-check graph axes/units.',
      'Строй чёткую логическую цепочку «Так как A и B, следовательно ___» и проверяй оси и единицы в таблицах.',
      '«A және B болғандықтан, демек ___» тізбегін құрып, кесте мен график осьтерін мұқият тексер.',
    ],
    theory: [
      [
        'For "Which choice most logically completes the text?", treat the passage like a math equation: combine Premise 1 + Premise 2 to deduce the missing Conclusion.',
        'В заданиях «most logically completes the text» относись к абзацу как к уравнению: Посылка 1 + Посылка 2 ⇒ Вывод.',
        '«Most logically completes the text» сұрағын теңдеу сияқты шеш: 1-алғышарт + 2-алғышарт ⇒ Қорытынды.',
      ],
      [
        'For Quantitative R&W graphs: check the title, axis units (thousands vs percent!), and legend BEFORE reading the 4 options — 2 choices usually misread the numbers outright!',
        'В вопросах с таблицами и графиками сначала проверь заголовок, единицы (тысячи или проценты!) и легенду — 2 варианта обычно прямо врут по цифрам!',
        'График сұрақтарында алдымен тақырып пен өлшем бірлігін тексер — 2 нұсқада сандар әдейі қате беріледі!',
      ],
    ],
    formulas: ['Premise 1 + Premise 2 → Necessary Conclusion (no leap!)'],
    trap: [
      'Making a logical leap (choosing something that MIGHT be true in real life, rather than what MUST follow from the text)!',
      'Делать логический скачок: выбирать то, что «могло бы быть в жизни», вместо того, что прямо следует из текста!',
      'Мәтіннен тікелей шығатын емес, «өмірде болуы мүмкін» ойды таңдау!',
    ],
    worked: {
      prompt: 'Ancient Roman concrete grows stronger when exposed to seawater because seawater reacts with volcanic ash to form interlocking crystals. Modern Portland cement lacks volcanic ash and cracks in saltwater. Therefore, marine engineers designing long-lasting seawalls could likely _____.',
      steps: [
        ['Premise 1: Volcanic ash + seawater = self-healing strong Roman concrete.', 'Посылка 1: Вулканический пепел + морская вода = прочный римский бетон.', '1-алғышарт: Жанартау күлі + теңіз суы = берік рим бетоны.'],
        ['Premise 2: Modern cement lacks volcanic ash and cracks ⇒ Conclusion: improve durability by incorporating volcanic ash into marine concrete mixes.', 'Посылка 2: В современном цементе нет пепла ⇒ Вывод: добавить вулканический пепел для долговечности морских дамб.', 'Қорытынды: теңіз бөгеттерінің төзімділігін арттыру үшін бетонға жанартау күлін қосу.'],
      ],
      answer: 'improve seawall durability by incorporating volcanic ash into concrete mixes',
    },
    drills: [
      {
        prompt: 'Some deep-sea squid produce light via symbiotic bacteria that require oxygen to glow. Yet biologists recently filmed glowing squid in nearly oxygen-free waters. This suggests that _____.',
        options: [
          'all deep-sea fish are blind',
          'these squid either use a different light-producing mechanism or host bacteria adapted to ultra-low oxygen',
          'oxygen levels in the deep ocean have doubled since 1950',
          'symbiotic bacteria cannot survive anywhere in the ocean',
        ],
        answer: 1,
        explain: [
          'If typical bacteria need oxygen, yet squid glow with almost no oxygen, then either the mechanism differs or the bacteria tolerate near-zero oxygen — zero unsupported leaps!',
          'Если обычным бактериям нужен кислород, а кальмары светятся почти без него, значит либо механизм иной, либо бактерии адаптированы к нехватке O₂.',
          'Бактерияға оттек керек, бірақ кальмар оттексіз дерлік жарқырайды ⇒ механизм басқа не бактерия бейімделген.',
        ],
      },
      {
        prompt: 'A study reports that 80% of surveyed commuters chose bikes when protected bike lanes existed, compared to 18% on streets without them. A city claims painting a simple white stripe without physical barriers will achieve the same 80% rate. What is the key logical flaw?',
        options: [
          'The survey had an even number of participants.',
          'The study measured PROTECTED lanes, not unprotected painted stripes.',
          'Bicycles are cheaper than cars.',
          'Some commuters prefer walking in winter.',
        ],
        answer: 1,
        explain: [
          'The data applies specifically to PROTECTED lanes; assuming an unprotected painted stripe performs identically is an unsupported leap.',
          'Данные получены для ЗАЩИЩЁННЫХ велодорожек, а не простой белой полосы краской.',
          'Дерек ҚОРҒАЛҒАН жолақтарға қатысты, жай боялған сызыққа емес.',
        ],
      },
    ],
  },
];
// ai-studio-resync: 2026-12-14
