# Personal study planning

## Storage and compatibility

Authenticated settings live at `users/{uid}/studyProfiles/current` (version 1). Only their owner may read/write them. A Firestore batch writes settings and legacy `users.selectedSubjects` labels together. Private exam date, availability, goal and self-assessment never enter group-member documents. Failed writes do not close onboarding or claim success. Old learning data is not migrated or overwritten.

After authentication/profile restoration, an acknowledged missing `studyProfiles/current` shows a non-blocking KAZ/RU setup invitation for both existing and new accounts. Account creation date never determines eligibility. The same onboarding opens only after the user chooses setup. Deferral is scoped to the authenticated UID and browser-tab session, with an in-memory fallback when storage is unavailable; it does not write account data. A valid private profile suppresses automatic invitations. Dashboard/profile settings and SQUAD Planner provide explicit editing later.

Private profile readiness is tracked independently of analytics: unavailable learning history cannot prevent an invitation when the private document is known to be absent, and does not become fake zero-data analytics. A pending, denied or empty cached profile result cannot establish absence. Account changes clear hook state and unsubscribe all four evidence listeners. After an analytics read failure the statistics UI requires an explicit retry.

The catalog in `src/data/study/subjectCatalog.ts` separates eligible subjects, mandatory subjects per exam configuration and question-bank availability. FLOW/profile pickers use the same names. Existing Mock UNT keeps its scoring/question configuration and consumes catalog identities. This does not claim that Mock UNT supports every newly selectable configuration.

Catalog format references (checked 2026-10-07): [full-term UNT, NTC](https://testcenter.kz/?page_id=23360), [shortened UNT, NTC](https://testcenter.kz/?page_id=16204&lang=ru). Creative goal ceilings include the university creative exams; those exams are not available in the application. General/special disciplines are configurable category slots because their actual disciplines depend on the chosen educational program.

## Evidence policy

Only acknowledged own-user `question_answer` events and answered questions in completed `examAttempts` count. Mistake-review clicks can contain `correct:true` without answering a question and are deliberately excluded. Completed-exam events and exam answers are deduplicated by exam ID/question ID. Unanswered exam items affect the stored mock score, but are not invented answer attempts.

- No attempts: accuracy and response time are `null`, displayed as insufficient data.
- 1–4 topic attempts: insufficient evidence.
- 5–14: preliminary observation.
- 15+: more evidence, without a claim of measured mastery.
- Repeat recommendation additionally requires at least three distinct questions, three wrong answers, and accuracy below 65% or at least two repeat errors. One wrong answer never triggers it.
- Response time is averaged only when actually measured. No substitute durations are generated.
- Trend compares the last five with the previous five timestamped answers, in percentage points. It requires chronologically separable windows and is disabled for partial/cached history.

Listeners load up to 2,000 records per source without requiring a new composite index. Reaching that bound or using cached evidence marks the result as a partial sample. It is not advertised as lifetime statistics. Topic identifiers from different historical sources are not heuristically merged, avoiding false aggregation.

No predicted score or topic mastery is computed. The dashboard can show the last completed real Mock UNT whose subject set exactly matches the selected configuration. Otherwise it states that prediction data is insufficient.

## Planning and minutes

An initial plan uses the selected configuration/subjects, declared goal, exam date, days per week, available minutes and optional self-assessment. It is labeled `Бастапқы жоспар` / `Начальный план`, explicitly not AI diagnosis. Declared beginner/confident levels adjust the time weights. Declared ambition modestly prioritizes profile subjects, with an increased weight during the last 30 days; this is a scheduling rule, not inferred knowledge.

Days are spread deterministically across the week. Dates use Asia/Almaty; no study is scheduled on/after the declared exam date. Integer allocation never exceeds the declared daily budget. Evidence can move up to ten minutes to the most supported repeat topic from other selected subjects while keeping their minimum allocation. Explanations show observed answer/error counts and the actual minutes transferred. Unsupported-bank subjects remain selectable and receive study-time tasks rather than invented diagnostic questions.

DailyMission contains generic subject tasks. Answer counts come from real attempts. Minutes use the maximum of measured answer time and logged subject time, avoiding double counting a timer running during the same practice; this conservatively undercounts separate activity instead of inventing minutes. The timer logs elapsed complete minutes, capped at 120 per session, and does not infer knowledge. Existing unattributed Pomodoro sessions are preserved but cannot be assigned to a subject retrospectively.

The trusted reward endpoint independently loads the private profile and own evidence and builds the same plan; submitted tasks, UID and XP amounts do not authorize a reward. Completion requires every planned task's targets, and the existing reward marker grants 300 XP once per day. Legacy accounts without personal settings retain their previous server eligibility rules. Evidence remains under the application's existing client-recorded learning-event/session trust model; this feature does not claim proctored or tamper-proof learning measurements.

## Validation and release

Run `npm run lint`, `npm run build`, `npm run test:personal-study`. Browser checks use `tests/personal-study-browser.test.ts`, optionally `STUDY_WEBKIT=1`, and the supplied Playwright module path. Its local fixture is explicitly isolated from production Firebase. The emulator test requires `FIREBASE_PROJECT_ID=demo-ubt-study`, `FIRESTORE_DATABASE_ID=(default)` and localhost `FIRESTORE_EMULATOR_HOST`; it refuses production projects.

Release requires both application/server changes and reviewed Firestore rules. No deployment is performed by this PR. A real authenticated production smoke check is pending deployment; local browser fixtures and emulator tests are not represented as a production verification.
