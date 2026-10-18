# SQUAD CURRICULUM OS

Foundation branch based on main `c0dde5c` (2026-10-08). No Dashboard, Planner, Twin policy, Firestore security, question text or student data migration changes.

## Audit and compatibility

| Existing system | Finding and treatment |
|---|---|
| Study subject catalog / onboarding | Sixteen full UNT IDs plus creative/shortened IDs existed. Full UNT choices and pairs now derive from the centralized registry; German/French are added. Creative/shortened configurations remain separate and unchanged. Invalid standard pairs remain rejected by the existing profile validator. |
| Canonical bank | `ALL_COMBINED_STARTER_QUESTIONS` has 1,491 repository entries: 909 History and 582 Math Literacy. Status remains authoritative; 650 History entries need review. The report distinguishes published, mapped and review-queued questions. |
| `topicStructure` | Forty-five internal bank topics, not the official full UNT taxonomy. Their IDs, section IDs and existing questions remain untouched. |
| Twin | Four existing proof types: understand, transfer, recall, challenge. No apply proof exists yet. Bridge retains real one-to-one compatible receipts; apply and specialized proofs stay unsupported without separate evidence. No state or threshold changes. |
| Personal Study Engine | Uses the catalog adapter; selected/mandatory ordering and existing profiles retain IDs. No scoring or planning behavior changes. |
| Planner | Existing adapter and persistence remain unchanged. No curriculum feed is connected to Planner. |
| Knowledge Map | Existing presentation and deterministic legacy topic map remain unchanged. This graph is a separate future data source. |
| Mock UNT | Partial subject union, demo seeds and a legacy default blueprint remain. Its product configuration is not an official all-subject coverage source. Future integration must use this registry/versioned format, with explicit compatibility work. |
| Repository question service | Existing runtime normalization is specialized to History/Math Literacy. Other subjects must not be passed through that service and relabeled as History. No fabricated bank support flags. |

## Trusted official layer

The [current NTC full UNT specification listing](https://testcenter.kz/?page_id=23376), its [Russian listing](https://testcenter.kz/?page_id=15094&lang=ru), and [full UNT format/combinations](https://testcenter.kz/?page_id=23360) were checked on 2026-10-08. This excludes teacher certification and shortened/creative programs from the full UNT registry.

Each of the 18 subject files in `src/curriculum/specifications/2026` pins its source URL, SHA-256, source language, effective year, checked date, printed section/topic codes and page provenance. Source PDFs are stored locally under `sources/`; `manifest.json` identifies the exact retrieved files. Official wording retains the source language; only whitespace/font glyph artifacts are normalized. Publication-directory date is not treated as an effective date. The PDFs specify applicability from 2026, so effective date precision is year, with no invented commencement day.

The full format is 120 questions, maximum 140 points, 240 minutes. Three mandatory subjects have 20/10/10 questions; two profiles have 40 each. Per-subject difficulty is 50/30/20 from the pinned specifications. These are exam-level distributions, never topic-frequency predictions. No invented topic weights are present.

Unresolved source issues are explicit in [coverage.md](coverage.md). Kazakh literature rows 23–24 overlap in the original PDF and remain blocked for generation. Kazakh/Russian language sources here use the native-language variant; the separate non-native variants are not silently conflated. A supplemental 2027 history dates list does not establish a new 2027 specification. Public accessibility of the PDFs is recorded as provenance; no unverified reuse license is claimed.

## Two taxonomies and reviewed graph

Official IDs: `history@2026/section/01`, `history@2026/topic/01`.

Internal IDs: `history@2026/skill/stone_age`, `cs@2026/skill/loops`. Subject IDs and legacy topic/question IDs remain stable. Internal IDs pin the curriculum version so future changes cannot silently reinterpret historical receipts.

`skills.ts` provides 370 coarse foundation reasoning units, 45 preserved legacy units, and six granular Python units. Foundation units prepare recipes/metadata, not completed lessons or granular coverage. Internal names are explicitly SQUAD names. Where a reviewed Russian translation of the source label is unavailable, the original wording is retained after a Russian SQUAD prefix; this is a documented localization gap, not an invented official translation.

Each skill maps to valid official topic IDs. Legacy crosswalks are reviewed at topic-scope level, not a claim that every question was newly fact-checked. Broad or uncertain topics and all heuristic legacy migrations go to the question-level review queue. Surface/volume ambiguity is excluded from trusted mappings. Multiple candidate topics never imply that one question assesses all of them.

Only the explicit basic Python prerequisites are linked: variables → conditions/loops/functions; conditions → loops/tracing; loops → lists/tracing. These are SQUAD pedagogy, not NTC prerequisite claims. Other uncertain relationships remain unlinked. The graph is not a forced linear path. Node metadata includes supported proof types, official formats/difficulty, actual mapped published question counts, and null learning estimates pending editorial budgeting.

## APIs and evidence boundaries

- `activeSpecification(subjectId, asOf)` resolves the registry pin and rejects archived, unresolved, future or expired records. `specification(id)` also reads archived versions for historical data.
- `buildCurriculumGraph(asOf, questions, mappings)` is pure; provide access-filtered authoritative metadata. It does not fetch Firebase, invent mastery, or interpret question count as student knowledge.
- `skillProofPassport(skill, twinTopic)` only retains an exact compatible, reviewed legacy topic receipt. Newly split/coarse skills receive no inherited proof. Lessons opened, XP and curriculum availability cannot grant proof. Existing Twin still controls delayed recall, unique questions and challenge evidence.
- `validateGenerationRequest(request, asOf)` checks the exact field set, current specification, topic/section/skill ownership, reviewed mapping, recipe action, proof type, difficulty, format and language. Unknown or unresolved nodes fail closed.
- `assessmentDraft(request, payload, asOf)` returns a separate draft envelope with `sourceType: ai_generated`, `status: needs_review`. Payload fields cannot promote the envelope. This is a contract, not an LLM runtime or a publishing endpoint. Publishing remains an explicit trusted validation operation.
- `mapQuestions` preserves question IDs and adds metadata-only crosswalks or review records. `curriculumCoverage` counts only published questions with unambiguous mappings. Mock seeds and live Firestore inventory are not included.

There is no Next Best Move scoring, Today Mission scheduler, new UX or AI content generation in this change. The graph and evidence contracts prepare those later integrations without changing current behavior.

## Version updates

Add a new pinned specification file and source manifest entry, derive reviewed internal skills/crosswalks for its exact version, archive the old spec, and update `activeSpecId` explicitly. Keep old files/IDs and proof receipts addressable. Do not overwrite existing student evidence or migrate legacy topic IDs by guessed similarity. Add the version to the specification index and validate it at an explicit evaluation date. Unknown new rules/variants stay unresolved until verified.

## Reproducible checks and reports

```sh
npm run validate:curriculum
npm run validate:curriculum -- --as-of=2026-10-08
npm run report:curriculum
npm run test:curriculum
npm run lint
npm run build
```

Validation checks registry/pair references, official provenance and taxonomy, source hashes/pages, skill ownership, recipes, prerequisite existence/cycles, question mappings and active versions. The tests also cover invalid generation requests, isolated review queues, coverage status gates and real Twin receipt compatibility. Coverage reports are pinned to the checked source date, not the machine clock. See [coverage.md](coverage.md), detailed [coverage.json](coverage.json) and [mapping-review-queue.json](mapping-review-queue.json).

Verified on this branch: TypeScript and production build passed; curriculum validation verified all 18 PDF hashes. Ten curriculum tests and 62 relevant existing tests passed (72 total), covering Personal Study/persistence, Planner, Knowledge Map, canonical bank and Twin. Build retains the existing large-chunk warning. No merge or deployment was performed.
