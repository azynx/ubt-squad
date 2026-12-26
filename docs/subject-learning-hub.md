# Subject Learning Hub v1

## Architecture

`/learn/:subjectId` uses the existing App tab routing with history/back support. The
Dashboard links selected and mandatory subjects to this destination and retains
the existing History/Math Literacy practice buttons and other product features.

`SubjectHubMain` owns authenticated transport; `SubjectLearningHub` and its topic
workspace render the existing Curriculum OS registry, active specification,
sections, topics, internal skills and recipe steps. There are no subject-specific
pages or duplicated topic catalogs. `model.ts` also accepts published units from
a future content provider without changes to the presentation components.

The current registry renders all 18 subjects, 119 sections and 370 topics.
The tested slices render Mathematics (10 sections / 18 topics), Informatics
(6 / 13), and Reading Literacy (3 / 14). Most of these topics deliberately have
no learning content yet.

## Content and sessions

`LearningUnit` pins subject/specification/topic/skill, action, recipe action,
proof type, language, content type, payload, difficulty, source, publication
status, creation date and validation provenance. Optional canonical IDs retain
the original question and legacy evidence topic/section identifiers; event
metadata also records the official curriculum identifiers.

`ContentRenderer` supplies the reusable renderer registry. `LearningSession`
provides previous/next, answer submission, feedback and acknowledged completion.
Declared payloads support explanation, example, single/multi select, code
trace/debug, reading text, short answer and interactive content. The initial
pack exercises explanations/examples, select answers, code traces, quoted text
evidence and three deterministic teaching visuals; it is not an entire course.

The bounded initial pack has 36 units: six per subject per language (KK/RU), for
one topic/skill in each of Mathematics, Informatics and Reading Literacy. Each
has two learn units and apply/transfer/recall/challenge exercises. They are
authored AI-generated seeds, not claimed human-reviewed content. A private
fixed-seed gate checks numeric square-root identities, loop outputs or quoted
text evidence, keyed options and curriculum/recipe consistency before publication.
This gate is not a general Content Factory review pipeline. Future drafts stay
`needs_review` until an appropriate publishing pipeline validates them.

Existing access-filtered canonical questions use reviewed Curriculum OS mappings
and original IDs. They are shown in their existing KK language, without fabricated
translations. Official titles are taken verbatim from Curriculum OS.

Availability distinguishes available (all five action categories), partial,
needs_review and unavailable. Available means starter material exists, not that
the official topic is fully covered or mastered.

## Evidence and security

The feature reads `learningEvents` with an explicit `userId == auth.currentUser.uid`
query and reads the existing public published `questionBank` feed independently.
Cache/pending writes never manufacture acknowledged evidence. A private history
read failure does not remove public material; bank errors do not erase private
history. Signed-out visitors can inspect curriculum but cannot submit sessions.
Account changes dispose feeds and clear the current session.

The session writer derives correctness from validated answers and writes an
atomic batch of append-only `learningEvents` with Firebase UID/server timestamps.
It awaits server acknowledgement. Stable IDs permit retry after a lost response;
existing server documents must match the submitted session before success is
reported. Read-only lessons create explanation events without correctness or a
question ID. The UI grants no mastery, XP, rewards or completed-topic state.
No new Firestore collections or security rules are introduced.

Existing Twin logic is unchanged. Only registry-supported subjects (History and
Math Literacy) expose compatible real state. Reviewed legacy skill mappings may
show their proof passport; a proven narrow skill does not prove its broader
official topic. New subjects/skills explicitly return unsupported diagnostics
and proofs. Apply is not an invented fifth Twin proof. Repeated unit answers keep
the same question identity across languages, so repetition cannot become unique
question evidence. Recall/challenge labels do not bypass Twin thresholds.

Resume uses only a real acknowledged finished-session event. Without such data,
the next-action area is a neutral topic selection, not a recommendation.

## Verification and remaining work

Run `npm run test:subject-hub`, `npm run test:subject-hub:browser`,
`npm run lint`, `npm run build` and existing curriculum/Twin/personal-study tests.
Browser checks exercise the actual components at 320, 390, 768 and 1440 px,
routes/back/forward, sessions, retry, account isolation, error states, real proof
fixtures and the unchanged Dashboard destinations. Firebase transport is isolated
in tests; these checks do not claim production deployment or production-account
verification.

Before Content Factory: add a reviewed unit persistence/provider and publishing
workflow, broader skill/recipe content coverage, provenance/editor review,
validated translations and metadata/evidence coverage for additional Twin
subjects. The current schema/renderer can accept these units; those production
pipelines and thousands of lessons are outside v1.
