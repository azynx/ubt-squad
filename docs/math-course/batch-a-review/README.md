# Batch A — founder editorial review packet

27 Mathematics skills under the unchanged official topics 01–04. 270 KK LearningUnits, produced in 14 bounded runs (at most 2 skills / 20 units per run). No new taxonomy. Each pack contains 2 LEARN, 3 APPLY, 2 TRANSFER, 2 RECALL and 1 CHALLENGE.

| Stage | Count |
| --- | ---: |
| Generated | 270 |
| Factory validated | 270 |
| Independently checked assessment answer keys | 216 |
| Founder reviewed / approved / published | 0 / 0 / 0 |
| Units with closed-schema visual configurations | 15 |
| Complete published granular packs | 0 |

All records are `needs_review`, version 1. Thirty-five editorial amendments and three earlier root-notation clarifications have revision 2 and agent edit receipts; the other 232 have revision 1. No founder approval/publication receipts exist. IDs and exact payload digests are pinned in the run JSON files. Re-running production refuses to overwrite a changed payload without an explicit edit and preserves existing revision history. The prior 60-unit pilot is unchanged.

## Editorial revision

[One compact editorial report with 20 representative examples](editorial-audit.md): all 270 audited; 35 amended through agent edit, 235 unchanged. The current digest/revision ledger covers all 270. User publication authorization has been received, but trusted founder operations are pending a server containing the exact audited Batch A revision (the verified Preview founder queue has only the prior 60 pilot units); no live publication is claimed.

## Review all content

Each linked Markdown packet contains the actual KK teaching text, question, options, key, operation-specific explanation, visual configuration and digest. Its JSON companion lists validation results, warnings and source corrections. Automated validation does not establish educational or language quality.

| Run | Skills | Units | Visual units | Packet |
| --- | --- | ---: | ---: | --- |
| 01 | Арифметикалық квадрат түбір; Түбірдің қасиеттері | 20 | 3 | [run-01](run-01.md) / [digests](run-01.json) |
| 02 | Түбірлерді ықшамдау; Түбірлерге амалдар қолдану | 20 | 0 | [run-02](run-02.md) / [digests](run-02.json) |
| 03 | Бөлімді иррационалдықтан арылту; Санды өрнектердегі амалдар реті | 20 | 0 | [run-03](run-03.md) / [digests](run-03.json) |
| 04 | Әріпті өрнектер және мәнін табу; Бүтін және бөлшек өрнектердің мәні | 20 | 0 | [run-04](run-04.md) / [digests](run-04.json) |
| 05 | Бүтін көрсеткішті дәреже; Нөлдік көрсеткіш | 20 | 0 | [run-05](run-05.md) / [digests](run-05.json) |
| 06 | Теріс көрсеткіш; Дәрежелердің қасиеттері | 20 | 0 | [run-06](run-06.md) / [digests](run-06.json) |
| 07 | Санның стандарт түрі; Синус, косинус және тангенс | 20 | 4 | [run-07](run-07.md) / [digests](run-07.json) |
| 08 | Радиан және бірлік шеңбер; Бірлік шеңбердегі мәндер мен таңбалар | 20 | 6 | [run-08](run-08.md) / [digests](run-08.json) |
| 09 | Негізгі тригонометриялық тепе-теңдіктер; Келтіру формулалары | 20 | 2 | [run-09](run-09.md) / [digests](run-09.json) |
| 10 | Қосу және қос бұрыш формулалары; Тригонометриялық өрнектерді түрлендіру | 20 | 0 | [run-10](run-10.md) / [digests](run-10.json) |
| 11 | Көпмүшелерге амалдар; Қысқаша көбейту формулалары | 20 | 0 | [run-11](run-11.md) / [digests](run-11.json) |
| 12 | Ортақ көбейткішті шығару; Топтау арқылы жіктеу | 20 | 0 | [run-12](run-12.md) / [digests](run-12.json) |
| 13 | Формулалар арқылы жіктеу; Алгебралық бөлшектерді ықшамдау | 20 | 0 | [run-13](run-13.md) / [digests](run-13.json) |
| 14 | Бөлшектің дәрежесі және формуланы түрлендіру | 10 | 0 | [run-14](run-14.md) / [digests](run-14.json) |

## Technical verification

- Factory validation: schema, topic/skill scope, exact pack slots, one valid key, domains supported by the checking expression, options, duplicate and near-duplicate checks. No unresolved validation errors or duplicate warnings.
- Independent Python AST arithmetic interpreter checks all 216 numeric assessment keys separately from the TypeScript parser. It verifies one matching option and the authored key, triangle geometry and assessment visual leakage. This validates calculations, not whether a prompt semantically matches its model; founder review must check that distinction.
- [Independent audit](independent-audit.json) pins the complete draft file SHA-256 and assessment results. Units contain varied solve/error diagnosis/context/recall/multi-step tasks; difficulty and KK language remain editorial review items.
- Corrections before draft persistence: run 11 replaced accidentally Russian polynomial text with KK; run 13 fixed an unclosed checking-expression parenthesis. A final notation audit added explicit root-scope parentheses in principal-square-root units 02, 04 and 09 via the existing edit transition (revision 2). All current payloads passed revalidation.
- Real SubjectHubMain, LearningSession, API auth middleware and Factory routes were exercised locally on `/learn/math`: all 270 units rendered, 216 correct answers received feedback, 15 visuals rendered, 135 sessions completed and 270 learningEvents received persistence acknowledgements.
- Browser release transitions and persistence are disposable in-memory fixtures. No live account, production Firebase write or production publication is claimed. Only fixtures were approved/published to test student access; repository records remain private.
- Student access checks: signed-out 401, student founder-queue access 403, needs_review and approved-only units invisible, published fixtures visible, successful empty catalog accepted. Errors propagate independently of the curriculum map.
- Session completion creates evidence only; it writes no XP or mastery. Twin remains the authority. Client build does not bundle private draft records.

## Screenshots from the actual Hub/player

[Private Batch A status](screenshots/private-batch-status.png) · [Root lesson](screenshots/principal_square_root-learn.png) · [Root assessment](screenshots/principal_square_root-apply.png) · [Triangle assessment](screenshots/trig_ratios-apply.png) · [Unit circle on mobile](screenshots/unit-circle-mobile.png)

## Checks run

TypeScript and production build passed. Relevant suites: 113 tests passed (including 10 upstream History regression checks); one Firestore emulator integration test was skipped because no emulator was running. The final browser sweep passed all 27 packs. It exposed and resolved a transition race that could erase a fast first answer; input now resets before the next unit paints. Build retains its existing large-chunk warning.

## Storage and publication checkpoint

The records are persisted in `server/contentFactory/data/math-batch-a-drafts.json`, integrated into the existing server-only Factory base queue alongside the original pilot. Firestore overlays and existing trusted founder approve/publish transactions remain unchanged. Nothing was written to live Firestore, merged or deployed. Publication is authorized but remains pending: the available Preview does not contain Batch A; deployment is not authorized.

Batch A is ready for one founder editorial review checkpoint. User authorization to publish has been received. Review the compact editorial report and use the current pinned digests in the trusted founder workflow. Approval and explicit publication remain separate operations; neither is performed by this packet.

Course remainder: 118 skills / 1180 planned units in B–E are not generated yet (B 28, C 32, D 30, E 28 skills). The existing 20 Mathematics pilot units are preserved separately, not counted as complete granular packs or silently reassigned.

## Reproduce

`npm run produce:math:a` → `npm run audit:math:a` → `npm run report:math-course` → `npm run test:math:production`. Typecheck: `npm run lint`; build: `npm run build`; browser: `npm run test:math:production:browser` (Playwright must be installed or PLAYWRIGHT_MODULE must point to the available bundled runtime).
