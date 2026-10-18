# Mathematics A–C — compact founder review

87/145 skills; 870/1450 KK units generated, technically validated and audited by the assistant. Remaining: 58 skills / 580 units. **0 approved, 0 published. All stored units: needs_review. READY FOR FOUNDER APPROVAL.**

Batch A content is unchanged from b20a89e. Its earlier publication authorization is superseded by the current instruction: do not approve or publish. No material was regenerated in Batch A.

| Batch | Official topics | Skills | Units / audited | Issues found / fixed | Unresolved | Visual units | Checks | State |
|---|---|---:|---:|---:|---:|---:|---|---|
| A | 01–04 | 27 | 270 / 270 | 35 / 35 | 0 | 15 | 216 independently checked answers; all 270 units exercised in browser | READY FOR FOUNDER APPROVAL |
| B | 05–09 | 28 | 280 / 280 | 3 / 3 | 0 | 6 | 224 independently checked answers; all 280 units exercised in browser | READY FOR FOUNDER APPROVAL |
| C | 10–13 | 32 | 320 / 320 | 4 / 4 | 0 | 24 | 256 independently checked answers; all 320 units exercised in browser | READY FOR FOUNDER APPROVAL |

Issue counts are affected units, not invented totals of independent defects. B includes two improvements before initial persistence and one persisted editorial revision. C has four persisted revisions, including two corrected answer keys. A retains its existing 35-unit audit history.

## Representative corrections and checks

- **cf_math_b_quadratic_formula_09_v1** — До сохранения: иррациональный отвлекающий ответ заменён точной конечной записью; ключ 2 сохранён.
- **cf_math_b_logarithmic_systems_06_v1** — До сохранения: логарифмическая система переработана с точными вариантами; сумма логарифмов 4 и x=y дают x=100.
- **cf_math_b_quadratic_formula_10_v1** — Challenge: площадь прямоугольника → квадратное уравнение → допустимый корень → периметр 20, вместо прямого решения уравнения.
- **cf_math_c_quadratic_inequalities_07_v1** — Исправлен ключ 5→3: P(n)=−n²+8n−12>0 выполняется для целых n=3,4,5.
- **cf_math_c_interval_method_06_v1** — Исправлен ключ 3→2: (t−1)(t−3)(t−5)<0 на 0≤t≤6 выполняется для целых t=0,4.
- **cf_math_c_trig_inequalities_06_v1** — Заголовок согласован с отрицательной проекцией cos α<0; ответ 2 сохранён.
- **cf_math_c_derivative_meaning_02_v1** — Русский термин «секущая» заменён казахским «қиюшы» в заголовке, тексте и описании диаграммы.

- **cf_math_b_rational_equation_domain_04_v1** — Қысқарту қатесі: (x−4)/(x−4)=1 теңдеуінде x=4 шешім бе? Шешім болса 1, болмаса 0 таңда. **Answer: 0.**
- **cf_math_b_trig_equations_interval_10_v1** — Бірнеше кезең және шет: cos(2x)=0 теңдеуінің [−π;2π) аралығында неше түбірі бар? **Answer: 6.**
- **cf_math_b_system_solution_count_02_v1** — Бірдей сол жақ, әртүрлі оң жақ: x+y=3, 2x+2y=8. Бірінші теңдеуді 2-ге көбейтсек оң жағы 6 болады, 8 емес. Түзулер параллель, жүйе шешілмейді. **Answer: LEARN.**
- **cf_math_c_rational_inequalities_05_v1** — Қысқартудың шарты: (x²−4)/(x−2)≥0 теңсіздігін [−3;3] ішінде орындайтын бүтін x саны қанша? **Answer: 5.**
- **cf_math_c_function_graphs_03_v1** — Түзудегі ордината: Берілген y=2x−2 графигінде x=3. y қандай? **Answer: 4.**
- **cf_math_c_tangent_line_10_v1** — Берілген көлбеуліктің жанамасы: y=x² графигіне көлбеулігі 6 жанаманың y осімен қиылысу y мәні қандай? **Answer: -9.**
- **cf_math_c_area_under_graph_10_v1** — Қиылысуды тап та интегралда: y=2x және y=x² графиктері шектейтін аудан қандай? **Answer: 4/3.**
- **cf_math_c_optimization_modeling_10_v1** — Бүтін шешімді таңдау: R(n)=−2n²+18n, n — 0≤n≤9 бүтін. Ең үлкен R қандай? **Answer: 40.**

## Verification and limits

Each skill has 2 LEARN / 3 APPLY / 2 TRANSFER / 2 RECALL / 1 CHALLENGE. The independent Python AST audit checks 696 assessment keys across A–C; separate SymPy/problem-facts solutions verify all 480 B/C keys. File hashes and per-unit content digests bind audits to the current revisions. The visual ledger inspects every B/C skill.visualRequirements; 30 B/C real units attach existing unit-circle, number-line or function-graph primitives. No assessment unit-circle readout leaks the answer.

Browser verification uses the real Hub, API auth middleware, player, grading and evidence acknowledgement with an isolated disposable store and Firebase SDK fixture. Simulated approve/publish receipts exist only in memory, never in production/repository records. It does not claim a live Firebase production write. Knowledge Twin remains the authority; completion sets no mastery or XP.

Textbook alignment metadata remains scopeReview=textbook_alignment_required; the internal taxonomy acceptance does not claim external textbook validation. Founder approval and publishing are separate future operations on these exact digests. No D/E production, merge or deployment.

Final verification after integrating current main b62a17e: TypeScript, curriculum hashes, build and 91 tests passed; 1 Firestore emulator test skipped because the emulator is not configured. Browser passed all 870 units / 696 graded answers / 45 visuals / 870 acknowledged events, plus mobile checks for 14 visual skills. Production client assets contain no private Math batch IDs. See batches-abc-review/verification.json and screenshots/ for evidence. Regenerate this report with npm run report:math:abc after rerunning the independent audits; rerun browser/tests/build when content or executable code changes.
