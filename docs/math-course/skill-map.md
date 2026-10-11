# Mathematics granular skill map — production coverage

Base main: `420d9d222b66b4ce0cf4ded1e703a9d00dd37432`. Specification: `math@2026`.

**145 skills, 1450 planned KK units. Batches A�C: 1450 generated units, 145 staged packs, 0 new approvals/publications.**

Official IDs and KK wording below are read from the unchanged pinned specification. KK/RU skill names, prerequisites, pack recipes and proposed scopes are SQUAD pedagogy. Batches A–C use the merged topic/skill mapping authorized for production; D/E retain their review gates. Content approval is separate and all new units remain needs_review. Prerequisites guide teaching, never unlock gates.

## Pack budget

10 units per skill: LEARN 2 (concept/worked example), APPLY 3 (solve/error diagnosis/variation), TRANSFER 2 (new context/model choice), RECALL 2 (varied unaided retrieval), CHALLENGE 1 (multi-step exam-style task). This is a quality budget, not a filler quota. See coverage.json for exact recipe/proof/difficulty slots. Delayed recall and mastery remain exclusively Twin decisions.

KK first. RU names are provided; RU course-unit production is not included in the KK total. Official exam difficulty proportions do not prescribe the teaching-pack mix.

## Review-sensitive scope

The official analysis topic is broad; it does not explicitly enumerate derivatives, integrals or optimization. Topic-13 choices, infinite geometric sums and cross-sections retain their proposed textbook-alignment metadata. The user authorized production using the merged internal taxonomy for A–C. These are SQUAD teaching scopes, not additional official NTC topics or claims of externally verified textbook alignment.

- `math@2026/skill/infinite_geometric_sum`
- `math@2026/skill/function_domain_range`
- `math@2026/skill/function_graphs`
- `math@2026/skill/function_transformations`
- `math@2026/skill/derivative_meaning`
- `math@2026/skill/derivative_rules`
- `math@2026/skill/tangent_line`
- `math@2026/skill/monotonicity_extrema`
- `math@2026/skill/optimization_modeling`
- `math@2026/skill/antiderivative_integral`
- `math@2026/skill/area_under_graph`
- `math@2026/skill/applied_equation_models`

## Existing pilot and coverage

20 Mathematics revision-2 pilot units have a prior founder editorial APPROVE decision in the pinned preflight manifest, while the repository Factory records remain needs_review. This report does not infer production Firestore publication. IDs, versions, skillIds and content digests are preserved. Proposed reuse references below are not remappings, duplicated content, or credited complete granular packs. An editor must confirm each fit; changing an approved payload requires a new reviewed revision.

145 granular skills have 10 private directly assigned units each; 0 have no generated pack. There are 0 published complete granular packs. 20 pilot reuse candidates and existing Hub seed slices stay accessible under their original foundation skill IDs. No foundation or legacy ID is removed.

## Batches

| Batch | Official topics | Skills | Planned KK units |
| --- | --- | ---: | ---: |
| A | 01, 02, 03, 04 | 27 | 270 |
| B | 05, 06, 07, 08, 09 | 28 | 280 |
| C | 10, 11, 12, 13 | 32 | 320 |
| D | 14, 15 | 30 | 300 |
| E | 16, 17, 18 | 28 | 280 |

Inside a batch: at most 2 skills / 20 units per production run, deterministic validation, private needs_review review packet, then continue to the next run; stop once the batch is ready for founder editorial publication review. Never batch approve/publish automatically. Existing immutable pilot packs are reused through their original IDs until an explicit reviewed reassignment/version strategy is chosen.

## 01 Сандар

### 01 — Түбірлерге амалдар қолдану. Санды және әріпті өрнектер. Бүтін және бөлшек өрнектер.

Official topic: `math@2026/topic/01`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/principal_square_root | Арифметикалық квадрат түбір<br>Арифметический квадратный корень | — | mathematics / 10 | root_tiles | 10 private assigned; reuse candidates: cf_pilot_1_1_v1, cf_pilot_1_3_v1, cf_pilot_1_6_v1 |
| math@2026/skill/root_properties | Түбірдің қасиеттері<br>Свойства корней | principal_square_root | mathematics / 10 | root_tiles | 10 private assigned; reuse candidates: cf_pilot_1_5_v1, cf_pilot_1_8_v1, cf_pilot_1_9_v1 |
| math@2026/skill/simplifying_radicals | Түбірлерді ықшамдау<br>Упрощение радикалов | root_properties | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/radical_operations | Түбірлерге амалдар қолдану<br>Действия с радикалами | simplifying_radicals | mathematics / 10 | No required diagram | 10 private assigned; reuse candidates: cf_pilot_1_2_v1, cf_pilot_1_4_v1, cf_pilot_1_7_v1, cf_pilot_1_10_v1 |
| math@2026/skill/rationalizing_denominator | Бөлімді иррационалдықтан арылту<br>Рационализация знаменателя | radical_operations, identities | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/numeric_expression_order | Санды өрнектердегі амалдар реті<br>Порядок действий в числовых выражениях | — | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/variable_expressions | Әріпті өрнектер және мәнін табу<br>Буквенные выражения и подстановка | numeric_expression_order | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/fraction_expressions | Бүтін және бөлшек өрнектердің мәні<br>Значения целых и дробных выражений | variable_expressions | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

### 02 — Дәрежелерге амалдар қолдану.

Official topic: `math@2026/topic/02`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/integer_powers | Бүтін көрсеткішті дәреже<br>Степень с целым показателем | numeric_expression_order | mathematics / 10 | No required diagram | 10 private assigned; reuse candidates: cf_pilot_2_1_v1, cf_pilot_2_8_v1 |
| math@2026/skill/zero_exponent | Нөлдік көрсеткіш<br>Нулевой показатель | integer_powers | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/negative_exponent | Теріс көрсеткіш<br>Отрицательный показатель | zero_exponent, fraction_expressions | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/exponent_laws | Дәрежелердің қасиеттері<br>Законы степеней | integer_powers | mathematics / 10 | No required diagram | 10 private assigned; reuse candidates: cf_pilot_2_2_v1, cf_pilot_2_3_v1, cf_pilot_2_4_v1, cf_pilot_2_5_v1, cf_pilot_2_6_v1, cf_pilot_2_7_v1, cf_pilot_2_9_v1, cf_pilot_2_10_v1 |
| math@2026/skill/scientific_notation | Санның стандарт түрі<br>Стандартный вид числа | negative_exponent, exponent_laws | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

### 03 — Тригонометрия.

Official topic: `math@2026/topic/03`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/trig_ratios | Синус, косинус және тангенс<br>Синус, косинус и тангенс | fraction_expressions | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/radians_unit_circle | Радиан және бірлік шеңбер<br>Радианы и единичная окружность | trig_ratios | mathematics / 10 | angle, circle | 10 private assigned; no candidates |
| math@2026/skill/unit_circle_values | Бірлік шеңбердегі мәндер мен таңбалар<br>Значения и знаки на единичной окружности | radians_unit_circle | mathematics / 10 | circle | 10 private assigned; no candidates |
| math@2026/skill/trig_identities | Негізгі тригонометриялық тепе-теңдіктер<br>Основные тригонометрические тождества | trig_ratios | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/trig_reduction | Келтіру формулалары<br>Формулы приведения | unit_circle_values | mathematics / 10 | circle | 10 private assigned; no candidates |
| math@2026/skill/trig_sum_double_angle | Қосу және қос бұрыш формулалары<br>Формулы сложения и двойного угла | trig_identities, unit_circle_values | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/trig_expression_transform | Тригонометриялық өрнектерді түрлендіру<br>Преобразование тригонометрических выражений | trig_reduction, trig_sum_double_angle | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

### 04 — Алгебралық өрнектер және түрлендірулер. Формулалар. Қысқаша көбейту формулалары. Бөлшектің дәрежесі. Көпмүшені жіктеу. Алгебралық өрнектерді ықшамдау.

Official topic: `math@2026/topic/04`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/polynomial_operations | Көпмүшелерге амалдар<br>Действия с многочленами | variable_expressions | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/identities | Қысқаша көбейту формулалары<br>Формулы сокращённого умножения | polynomial_operations | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/common_factor | Ортақ көбейткішті шығару<br>Вынесение общего множителя | polynomial_operations | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/factorization_grouping | Топтау арқылы жіктеу<br>Разложение группировкой | common_factor | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/factorization_identities | Формулалар арқылы жіктеу<br>Разложение с помощью тождеств | identities, common_factor | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/algebraic_fractions | Алгебралық бөлшектерді ықшамдау<br>Упрощение алгебраических дробей | fraction_expressions, factorization_identities | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/fraction_power | Бөлшектің дәрежесі және формуланы түрлендіру<br>Степень дроби и преобразование формулы | algebraic_fractions, exponent_laws | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

## 02 Теңдеулер

### 05 — Сызықтық теңдеулер. Квадрат теңдеулер. Бөлшек-рационал теңдеулер.

Official topic: `math@2026/topic/05`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/linear_equations | Сызықтық теңдеулер<br>Линейные уравнения | variable_expressions | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/quadratic_equations | Квадрат теңдеудің құрылымы<br>Структура квадратного уравнения | linear_equations, identities | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/discriminant | Дискриминант және түбірлер саны<br>Дискриминант и число корней | quadratic_equations, principal_square_root | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/quadratic_formula | Квадрат теңдеудің түбірлері<br>Корни квадратного уравнения | discriminant | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/vieta | Виет теоремасы<br>Теорема Виета | quadratic_equations | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/quadratic_factorization | Түбірлер арқылы квадрат үшмүшені жіктеу<br>Разложение квадратного трёхчлена по корням | vieta, quadratic_formula | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/rational_equation_domain | Рационал теңдеудің мүмкін мәндері<br>Допустимые значения рационального уравнения | algebraic_fractions, linear_equations | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/rational_equations | Бөлшек-рационал теңдеулерді шешу<br>Решение дробно-рациональных уравнений | rational_equation_domain, quadratic_formula | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

### 06 — Тригонометриялық теңдеулер. Иррационал теңдеулер.

Official topic: `math@2026/topic/06`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/basic_trig_equations | Қарапайым тригонометриялық теңдеулер<br>Простейшие тригонометрические уравнения | unit_circle_values | mathematics / 10 | circle | 10 private assigned; no candidates |
| math@2026/skill/trig_equation_transform | Тригонометриялық теңдеуді түрлендіру<br>Преобразование тригонометрических уравнений | basic_trig_equations, trig_expression_transform | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/trig_equations_interval | Берілген аралықтағы тригонометриялық түбірлер<br>Тригонометрические корни на заданном промежутке | basic_trig_equations | mathematics / 10 | circle | 10 private assigned; no candidates |
| math@2026/skill/irrational_equation_domain | Иррационал теңдеудегі шектеулер<br>Ограничения в иррациональном уравнении | root_properties, linear_equations | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/irrational_equations | Иррационал теңдеулер және бөгде түбірлер<br>Иррациональные уравнения и посторонние корни | irrational_equation_domain, quadratic_formula | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

### 07 — Көрсеткіштік теңдеулер. Логарифмдік теңдеулер.

Official topic: `math@2026/topic/07`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/exponential_equations | Бір негізге келтірілетін көрсеткіштік теңдеулер<br>Показательные уравнения с общим основанием | exponent_laws, linear_equations | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/exponential_substitution | Көрсеткіштік теңдеудегі алмастыру<br>Замена в показательном уравнении | exponential_equations, quadratic_formula | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/logarithm_definition | Логарифмнің анықтамасы<br>Определение логарифма | exponent_laws | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/logarithm_laws | Логарифмнің қасиеттері<br>Свойства логарифмов | logarithm_definition | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/log_equation_domain | Логарифмдік теңдеудегі анықталу облысы<br>Область определения логарифмического уравнения | logarithm_definition, linear_equations | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/logarithmic_equations | Логарифмдік теңдеулерді шешу<br>Решение логарифмических уравнений | logarithm_laws, log_equation_domain, quadratic_formula | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

## 03 Теңдеулер жүйесі

### 08 — Екі айнымалысы бар сызықтық теңдеулер жүйесі. Екі айнымалысы бар сызықтық емес теңдеулер жүйесі.

Official topic: `math@2026/topic/08`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/linear_system_substitution | Сызықтық жүйені алмастыру әдісі<br>Подстановка в линейной системе | linear_equations | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/linear_system_elimination | Сызықтық жүйені қосу әдісі<br>Исключение в линейной системе | linear_equations | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/system_solution_count | Сызықтық жүйенің шешімдер саны<br>Число решений линейной системы | linear_system_elimination | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/nonlinear_systems | Сызықтық емес жүйені алмастыру<br>Подстановка в нелинейной системе | linear_system_substitution, quadratic_formula | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/symmetric_systems | Симметриялы жүйелер<br>Симметричные системы | nonlinear_systems, vieta | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

### 09 — Тригонометриялық теңдеулер жүйелері. Иррационал теңдеулер жүйелері. Көрсеткіштік теңдеулер жүйелері. Логарифмдік теңдеулер жүйелері.

Official topic: `math@2026/topic/09`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/trig_systems | Тригонометриялық теңдеулер жүйесі<br>Системы тригонометрических уравнений | trig_equation_transform, linear_system_substitution | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/irrational_systems | Иррационал теңдеулер жүйесі<br>Системы иррациональных уравнений | irrational_equations, nonlinear_systems | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/exponential_systems | Көрсеткіштік теңдеулер жүйесі<br>Системы показательных уравнений | exponential_substitution, linear_system_substitution | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/logarithmic_systems | Логарифмдік теңдеулер жүйесі<br>Системы логарифмических уравнений | logarithmic_equations, nonlinear_systems | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

## 04 Теңсіздіктер

### 10 — Сызықтық, квадрат және рационал теңсіздіктер. Қарапайым тригонометриялық теңсіздіктер. Қарапайым иррационал теңсіздіктер. Көрсеткіштік теңсіздіктер. Логарифмдік теңсіздіктер.

Official topic: `math@2026/topic/10`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/linear_inequalities | Сызықтық теңсіздіктер<br>Линейные неравенства | linear_equations | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/quadratic_inequalities | Квадрат теңсіздіктер<br>Квадратные неравенства | quadratic_formula, linear_inequalities | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/interval_method | Аралықтар әдісі<br>Метод интервалов | quadratic_factorization, linear_inequalities | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/rational_inequalities | Рационал теңсіздіктер<br>Рациональные неравенства | interval_method, rational_equation_domain | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/irrational_inequalities | Қарапайым иррационал теңсіздіктер<br>Простейшие иррациональные неравенства | irrational_equation_domain, quadratic_inequalities | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/exponential_inequalities | Көрсеткіштік теңсіздіктер<br>Показательные неравенства | exponential_equations, linear_inequalities | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/logarithmic_inequalities | Логарифмдік теңсіздіктер<br>Логарифмические неравенства | logarithm_laws, log_equation_domain, linear_inequalities | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/trig_inequalities | Қарапайым тригонометриялық теңсіздіктер<br>Простейшие тригонометрические неравенства | unit_circle_values, linear_inequalities | mathematics / 10 | circle | 10 private assigned; no candidates |

## 05 Теңсіздіктер жүйесі

### 11 — Сызықтық теңсіздіктер жүйесі. Бір айнымалысы бар бөлшек-рационал теңсіздіктер жүйесі. Сызықтық емес теңсіздіктер жүйесі. Көрсеткіштік теңсіздіктер жүйесі. Логарифмдік теңсіздіктер жүйесі

Official topic: `math@2026/topic/11`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/linear_inequality_systems | Сызықтық теңсіздіктер жүйесі<br>Системы линейных неравенств | linear_inequalities | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/rational_inequality_systems | Бөлшек-рационал теңсіздіктер жүйесі<br>Системы дробно-рациональных неравенств | rational_inequalities, linear_inequality_systems | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/nonlinear_inequality_systems | Сызықтық емес теңсіздіктер жүйесі<br>Системы нелинейных неравенств | quadratic_inequalities, linear_inequality_systems | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/exponential_inequality_systems | Көрсеткіштік теңсіздіктер жүйесі<br>Системы показательных неравенств | exponential_inequalities, linear_inequality_systems | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/logarithmic_inequality_systems | Логарифмдік теңсіздіктер жүйесі<br>Системы логарифмических неравенств | logarithmic_inequalities, linear_inequality_systems | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

## 06 Тізбектер

### 12 — Арифметикалық және геометриялық прогрессиялар .

Official topic: `math@2026/topic/12`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/arithmetic_progression | Арифметикалық прогрессия және айырма<br>Арифметическая прогрессия и разность | variable_expressions | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/arithmetic_nth_term | Арифметикалық прогрессияның n-ші мүшесі<br>n-й член арифметической прогрессии | arithmetic_progression | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/arithmetic_sum | Арифметикалық прогрессияның қосындысы<br>Сумма арифметической прогрессии | arithmetic_nth_term | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/geometric_progression | Геометриялық прогрессия және еселік<br>Геометрическая прогрессия и знаменатель | exponent_laws | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/geometric_nth_term | Геометриялық прогрессияның n-ші мүшесі<br>n-й член геометрической прогрессии | geometric_progression | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/geometric_sum | Геометриялық прогрессияның қосындысы<br>Сумма геометрической прогрессии | geometric_nth_term | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/infinite_geometric_sum | Шексіз кемімелі геометриялық прогрессия<br>Бесконечно убывающая геометрическая прогрессия | geometric_sum, fraction_expressions | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/progression_modeling | Прогрессиямен мәтіндік есептер<br>Текстовые задачи на прогрессии | arithmetic_sum, geometric_sum | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

## 07 Математикалық модельдеу мен талдау

### 13 — Математикалық анализ бастамалары. Математикалық модельдеудің көмегімен есеп шығару.

Official topic: `math@2026/topic/13`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/function_domain_range | Функцияның анықталу облысы мен мәндері<br>Область определения и значения функции | rational_equation_domain, log_equation_domain | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/function_graphs | Функция графигін оқу<br>Чтение графика функции | function_domain_range | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/function_transformations | Функция графигін түрлендіру<br>Преобразования графика функции | function_graphs | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/derivative_meaning | Туындының геометриялық және физикалық мағынасы<br>Геометрический и физический смысл производной | function_graphs | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/derivative_rules | Туындыны есептеу ережелері<br>Правила вычисления производной | derivative_meaning, exponent_laws | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/tangent_line | Графикке жанаманың теңдеуі<br>Уравнение касательной к графику | derivative_rules, linear_equations | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/monotonicity_extrema | Функцияның өсуі, кемуі және экстремумдары<br>Монотонность и экстремумы функции | derivative_rules, interval_method | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/optimization_modeling | Шектеулері бар оңтайландыру моделі<br>Модель оптимизации с ограничениями | monotonicity_extrema | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/antiderivative_integral | Алғашқы функция және анықталған интеграл<br>Первообразная и определённый интеграл | derivative_rules | mathematics / 10 | No required diagram | 10 private assigned; no candidates |
| math@2026/skill/area_under_graph | График астындағы аудан<br>Площадь под графиком | antiderivative_integral, function_graphs | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/applied_equation_models | Мәтіндік есептің математикалық моделі<br>Математическая модель текстовой задачи | rational_equations, linear_system_substitution | mathematics / 10 | No required diagram | 10 private assigned; no candidates |

## 08 Планиметрия

### 14 — Геометриялық фигуралар туралы түсінік. Геометриялық фигуралардың өзара орналасуы.

Official topic: `math@2026/topic/14`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/points_lines_angles | Нүкте, түзу, сәуле және бұрыш<br>Точка, прямая, луч и угол | — | mathematics / 10 | angle | 10 private assigned; no candidates |
| math@2026/skill/parallel_perpendicular_plane | Жазықтықтағы параллельдік және перпендикулярлық<br>Параллельность и перпендикулярность на плоскости | points_lines_angles | mathematics / 10 | angle | 10 private assigned; no candidates |
| math@2026/skill/angle_relationships | Сыбайлас, вертикаль және сәйкес бұрыштар<br>Смежные, вертикальные и соответственные углы | parallel_perpendicular_plane | mathematics / 10 | angle | 10 private assigned; no candidates |
| math@2026/skill/triangle_types_angles | Үшбұрыш түрлері және бұрыштар қосындысы<br>Виды треугольников и сумма углов | angle_relationships | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/triangle_congruence | Үшбұрыштар теңдігінің белгілері<br>Признаки равенства треугольников | triangle_types_angles | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/triangle_similarity | Үшбұрыштар ұқсастығының белгілері<br>Признаки подобия треугольников | triangle_types_angles | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/triangle_special_lines | Үшбұрыштың медианасы, биссектрисасы, биіктігі<br>Медиана, биссектриса и высота треугольника | triangle_types_angles | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/quadrilateral_properties | Төртбұрыштар және параллелограмм<br>Четырёхугольники и параллелограмм | parallel_perpendicular_plane | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/rectangle_rhombus_square | Тіктөртбұрыш, ромб және шаршы қасиеттері<br>Свойства прямоугольника, ромба и квадрата | quadrilateral_properties | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/trapezoid_properties | Трапеция және орта сызық<br>Трапеция и средняя линия | quadrilateral_properties | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/polygon_angles | Көпбұрыштардың бұрыштары<br>Углы многоугольников | triangle_types_angles | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/circle_elements | Шеңбер, радиус, диаметр және хорда<br>Окружность, радиус, диаметр и хорда | points_lines_angles | mathematics / 10 | circle | 10 private assigned; no candidates |
| math@2026/skill/tangent_secant_relations | Жанама, қиюшы және олардың орналасуы<br>Касательная, секущая и их положение | circle_elements, parallel_perpendicular_plane | mathematics / 10 | circle | 10 private assigned; no candidates |
| math@2026/skill/central_inscribed_angles | Центрлік және іштей сызылған бұрыштар<br>Центральные и вписанные углы | circle_elements, triangle_types_angles | mathematics / 10 | circle | 10 private assigned; no candidates |

### 15 — Метрикалық қатыстар. Векторлар және түрлендірулер.

Official topic: `math@2026/topic/15`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/pythagorean_theorem | Пифагор теоремасы<br>Теорема Пифагора | triangle_types_angles, root_properties | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/special_right_triangles | 30°, 45°, 60° тікбұрышты үшбұрыштар<br>Прямоугольные треугольники 30°, 45°, 60° | pythagorean_theorem, trig_ratios | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/triangle_metric_lines | Медиана, биссектриса және биіктік ұзындықтары<br>Длины медианы, биссектрисы и высоты | triangle_special_lines, pythagorean_theorem | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/triangle_area | Үшбұрыш ауданы<br>Площадь треугольника | triangle_special_lines | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/sine_cosine_rules | Синустар және косинустар теоремалары<br>Теоремы синусов и косинусов | trig_ratios, triangle_types_angles | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/similarity_metric_ratios | Ұқсастықтағы ұзындық пен аудан қатынастары<br>Отношения длин и площадей при подобии | triangle_similarity, triangle_area | mathematics / 10 | triangle | 10 private assigned; no candidates |
| math@2026/skill/quadrilateral_areas | Төртбұрыштардың аудандары<br>Площади четырёхугольников | quadrilateral_properties, triangle_area | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/circle_length_arc | Шеңбер ұзындығы және доға<br>Длина окружности и дуга | circle_elements, radians_unit_circle | mathematics / 10 | circle | 10 private assigned; no candidates |
| math@2026/skill/circle_area_sector | Дөңгелек және сектор ауданы<br>Площадь круга и сектора | circle_length_arc | mathematics / 10 | circle | 10 private assigned; no candidates |
| math@2026/skill/circle_metric_relations | Хорда, жанама және қиюшының метрлік қатынастары<br>Метрические соотношения хорд, касательных и секущих | tangent_secant_relations, triangle_similarity | mathematics / 10 | circle | 10 private assigned; no candidates |
| math@2026/skill/inscribed_circumscribed | Іштей және сырттай сызылған шеңберлер<br>Вписанные и описанные окружности | triangle_metric_lines, central_inscribed_angles | mathematics / 10 | triangle, circle | 10 private assigned; no candidates |
| math@2026/skill/coordinate_distance_midpoint | Жазықтықтағы қашықтық және кесінді ортасы<br>Расстояние и середина отрезка на плоскости | pythagorean_theorem | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/line_circle_equations | Түзу және шеңбер теңдеулері<br>Уравнения прямой и окружности | coordinate_distance_midpoint, linear_equations | mathematics / 10 | coordinate | 10 private assigned; no candidates |
| math@2026/skill/planar_vector_operations | Жазықтықтағы векторлар және амалдар<br>Векторы на плоскости и операции | coordinate_distance_midpoint | mathematics / 10 | vector | 10 private assigned; no candidates |
| math@2026/skill/planar_scalar_product | Жазықтықтағы скаляр көбейтінді<br>Скалярное произведение на плоскости | planar_vector_operations, sine_cosine_rules | mathematics / 10 | vector | 10 private assigned; no candidates |
| math@2026/skill/planar_transformations | Қозғалыс, симметрия және гомотетия<br>Движение, симметрия и гомотетия | coordinate_distance_midpoint, triangle_similarity | mathematics / 10 | coordinate | 10 private assigned; no candidates |

## 09 Cтереометрия

### 16 — Кеңістіктегі геометриялық фигуралар туралы түсінік.

Official topic: `math@2026/topic/16`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/space_incidence | Кеңістіктегі нүкте, түзу және жазықтық<br>Точка, прямая и плоскость в пространстве | points_lines_angles | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/space_parallelism | Кеңістіктегі параллельдік<br>Параллельность в пространстве | space_incidence, parallel_perpendicular_plane | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/space_perpendicularity | Кеңістіктегі перпендикулярлық<br>Перпендикулярность в пространстве | space_incidence, parallel_perpendicular_plane | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/prisms_structure | Призма және параллелепипед құрылысы<br>Строение призмы и параллелепипеда | space_parallelism, quadrilateral_properties | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/pyramids_structure | Пирамида және оның элементтері<br>Пирамида и её элементы | space_incidence, triangle_types_angles | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/cylinder_structure | Цилиндр және оның элементтері<br>Цилиндр и его элементы | space_parallelism, circle_elements | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/cone_structure | Конус және оның элементтері<br>Конус и его элементы | pyramids_structure, circle_elements | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/sphere_structure | Сфера және шар<br>Сфера и шар | circle_elements, space_incidence | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/polyhedron_sections | Көпжақтың жазықтықпен қимасы<br>Сечение многогранника плоскостью | prisms_structure, pyramids_structure, space_incidence | mathematics / 10 | solid | 10 private assigned; no candidates |

### 17 — Кеңістіктегі метрикалық қатыстар.

Official topic: `math@2026/topic/17`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/space_angles | Кеңістіктегі түзулер мен жазықтықтар арасындағы бұрыш<br>Углы между прямыми и плоскостями | space_parallelism, space_perpendicularity, trig_ratios | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/space_distances | Нүктеден түзуге және жазықтыққа қашықтық<br>Расстояние от точки до прямой и плоскости | space_perpendicularity, pythagorean_theorem | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/skew_lines_distance | Айқас түзулер арасындағы қашықтық<br>Расстояние между скрещивающимися прямыми | space_distances | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/prism_surface | Призманың бетінің ауданы<br>Площадь поверхности призмы | prisms_structure, quadrilateral_areas | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/prism_volume | Призманың көлемі<br>Объём призмы | prisms_structure, triangle_area, quadrilateral_areas | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/pyramid_surface | Пирамиданың бетінің ауданы<br>Площадь поверхности пирамиды | pyramids_structure, triangle_area, pythagorean_theorem | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/pyramid_volume | Пирамиданың көлемі<br>Объём пирамиды | pyramids_structure, prism_volume | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/cylinder_surface_volume | Цилиндрдің бетінің ауданы және көлемі<br>Площадь поверхности и объём цилиндра | cylinder_structure, circle_area_sector, prism_volume | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/cone_surface_volume | Конустың бетінің ауданы және көлемі<br>Площадь поверхности и объём конуса | cone_structure, pythagorean_theorem, circle_area_sector | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/sphere_surface_volume | Шардың бетінің ауданы және көлемі<br>Площадь поверхности и объём шара | sphere_structure, circle_area_sector | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/section_metric_relations | Қимадағы метрлік қатынастар<br>Метрические соотношения в сечениях | polyhedron_sections, space_distances, triangle_area | mathematics / 10 | solid | 10 private assigned; no candidates |
| math@2026/skill/composite_solids | Құрама денелердің аудан-көлем моделі<br>Модели площади и объёма составных тел | prism_volume, pyramid_volume, cylinder_surface_volume, cone_surface_volume | mathematics / 10 | solid | 10 private assigned; no candidates |

## 10 Кеңістіктегі векторлар мен түрлендірулер

### 18 — Кеңістіктегі векторлар мен түрлендірулер.

Official topic: `math@2026/topic/18`

| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |
| --- | --- | --- | --- | --- | --- |
| math@2026/skill/vector_3d_coordinates | Кеңістіктегі вектор координаталары<br>Координаты вектора в пространстве | planar_vector_operations, space_incidence | mathematics / 10 | vector | 10 private assigned; no candidates |
| math@2026/skill/vector_3d_operations | Кеңістіктегі векторларға амалдар<br>Операции с векторами в пространстве | vector_3d_coordinates | mathematics / 10 | vector | 10 private assigned; no candidates |
| math@2026/skill/vector_3d_length | Кеңістіктегі вектор ұзындығы<br>Длина вектора в пространстве | vector_3d_coordinates, pythagorean_theorem | mathematics / 10 | vector | 10 private assigned; no candidates |
| math@2026/skill/vector_3d_scalar_product | Кеңістіктегі скаляр көбейтінді<br>Скалярное произведение в пространстве | vector_3d_operations, planar_scalar_product | mathematics / 10 | vector | 10 private assigned; no candidates |
| math@2026/skill/vector_3d_angle | Векторлар арасындағы бұрыш<br>Угол между векторами | vector_3d_scalar_product, vector_3d_length | mathematics / 10 | vector | 10 private assigned; no candidates |
| math@2026/skill/vector_space_relations | Векторлармен параллельдік пен перпендикулярлық<br>Параллельность и перпендикулярность через векторы | vector_3d_scalar_product, space_parallelism, space_perpendicularity | mathematics / 10 | vector | 10 private assigned; no candidates |
| math@2026/skill/space_transformations | Кеңістіктегі симметрия және түрлендірулер<br>Симметрия и преобразования в пространстве | vector_3d_coordinates, planar_transformations | mathematics / 10 | vector | 10 private assigned; no candidates |

## Validation and source

Run `npm run report:math-course` to regenerate this map and coverage.json deterministically. `npm run test:math-course` verifies scope, graph, recipe alignment, immutable pilot identities/digests and fail-closed diagram models. The report makes no completion or mastery claim.

[Pinned official NTC specification](https://testcenter.kz/wp-content/uploads/2025/10/09_%D0%9C%D0%B0%D1%82%D0%B5%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0_%D0%BA%D0%B0%D0%B7.pdf); SHA-256 `820241f58f448ab1519396e21150c57bf776f6d24b62735ce1d7042523c58074`. The official files are byte-for-byte unchanged.
