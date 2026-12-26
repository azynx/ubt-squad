# SQUAD TWIN v1

An isolated deterministic knowledge-state engine. Entry point:
`src/features/squadTwin/index.ts`. No UI, Planner, Firestore subscriptions, auth
changes, persistence, rewards, network requests, LLM calls or implicit clock.

```ts
deriveSquadTwin({
  userId: firebaseUid,
  asOf: '2026-10-08T12:00:00Z',
  events: learningEvents,
  questions: accessFilteredCanonicalQuestions,
  topics: canonicalTopics.map(t => ({ subjectId: t.subjectId, topicId: t.id })),
  partial: false,
});
```

This is a future caller example, not a production integration. `TwinQuestion` is
structurally compatible with published `QuestionBankItem`; subject IDs are generic.
Pass the complete intended topic catalog to include unseen/unsupported topics.
An omitted topic cannot be evaluated. Subject state describes supplied catalog
coverage, never the entire subject beyond that scope. Caller must flag truncated,
offline or incomplete history with `partial: true`; it disables recall proof.

Only this user's `question_answer` events with boolean correctness, a canonical
question ID, matching subject/topic and a valid absolute timestamp at/before
`asOf` count. Missing event topic can be resolved from the authoritative question.
The existing `math` + `math_literacy` practice alias is preserved. New subjects
use their canonical ID without a hard-coded supported-subject whitelist.
Engagement/review clicks are not answer evidence. Draft/needs-review/archived or
ambiguous question metadata is excluded. Unknown question events cannot prove a
topic, but a recorded topic answer still interrupts its quiet recall gap.

Event IDs dedupe; conflicting IDs are rejected. Duplicate exam/question pairs
count once; conflicting exam correctness/hints count zero. Equal-time negative
or hinted answers conservatively revoke that question's proof. Output ordering
is stable across shuffled events/questions. ISO timestamps need an explicit
offset or Z; Date/Firestore Timestamp values use the existing timestamp adapter.

## Metrics and proof policy

Accuracy is rounded observed correct answers / accepted answers, **not mastery**.
No answers yields null accuracy and last-attempt time. Recurring mistakes count
wrong answers beyond the first for each distinct question text. Normalized text
deduplication prevents cloned question IDs from creating diversity. All actual
repeated answers remain in observed metrics.

The existing evidenceStrength boundaries are reused: 0 / below 5 / below 15 / 15+.
TWIN applies them to distinct-question coverage (capped by accepted attempts) so
repetition cannot manufacture stronger evidence. A topic needs at least five
distinct published canonical texts with known difficulty to be supported. Missing
coverage yields `support: unsupported`, `knowledgeState: insufficient`; no mastery
is inferred even for perfect answers on a small or incomplete bank.

Proofs are operational answer-evidence proxies, not cognitive/AI diagnoses:

| Proof | Required evidence |
| --- | --- |
| understand | Latest unhinted correct answer on five distinct texts |
| transfer | Latest unhinted correct answers on two distinct medium/hard texts; a bank-level variation proxy, not proof of real-world transfer |
| recall | After five distinct correct answers, later unhinted success following at least 24 hours without a recorded topic answer; complete history required |
| challenge | Latest unhinted correct answer on a canonical hard question |

Each proof returns `supported`, `insufficient` or `unsupported`, supporting
question/event IDs, oldest required supporting time and an explicit reason.
Unsupported transfer/challenge means the bank lacks the necessary difficulty
coverage. Event source labels cannot substitute for question difficulty. A later
wrong or hinted answer removes that question's support. Recall may repeat an old
question, but cannot bypass the five-question diversity requirement.

## State precedence

1. Insufficient metadata → `insufficient` / unsupported.
2. Supported topic with zero accepted answers → `unseen`.
3. Fewer than five accepted answers or five distinct questions → `insufficient`.
4. Latest five answers span at least three texts and contain three errors, or two
   errors with at least two recurring mistakes → `unstable`.
5. All four proofs supported → `proven`, until the freshness deadline.
6. Otherwise → `learning`, with missing proof names in the reason.

`review_due` is reached when the oldest required supporting answer among the four
proofs becomes seven days old. This conservative v1 product policy is explicit,
not a scientifically calibrated forgetting prediction. One fresh easy answer
cannot refresh unrelated transfer/challenge evidence. Refreshing diverse evidence
and delayed recall can renew proof. `reviewDueAt` is null until all proofs exist.

Subject rollup is conservative: proven requires every included topic proven;
all proven/review_due topics roll up to review_due if any are due. Any unstable
topic yields unstable. Mixed usable/unseen/unsupported coverage yields learning;
no usable coverage yields insufficient (all supported/unseen yields unseen).
Subject metrics aggregate accepted answers; no averaged mastery percentages.

## Validation

`npm run test:squad-twin` covers the requested evidence cases, exact time
boundaries, hint/failure revocation, duplicate text/IDs/exams, account isolation,
partial metadata/history, malformed/future timestamps, deterministic ordering,
immutable inputs and real published Kazakhstan History/Math Literacy metadata.
The generic engine does not load the bank itself; tests supply the actual catalog.
