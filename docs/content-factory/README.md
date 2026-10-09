# SQUAD Content Factory v1

## Pipeline and boundaries

Current main already supplies Curriculum OS, generic Subject Hub, recipes,
LearningUnit/Session and append-only learningEvents. Factory adds a production
envelope and trusted backend:

1. Validate a current verified topic and reviewed internal skill/recipe request.
2. Generate one bounded original draft on the server using the existing AI service,
   or the controlled original fixture generator used for this pilot.
3. Store needs_review, including checks, fingerprints and provenance.
4. Verified founder reviews content, answers, language, scope and warnings.
5. APPROVE records the exact content digest; it does not release content.
6. PUBLISH is a separate explicit operation, revalidating the current version.
7. /api/learning-content returns published, approval/digest-verified Hub DTOs.

The student provider exposes no review queue or generation metadata. APIs use
existing Firebase bearer authentication. Privileged routes use the existing
verified founder policy, not client role flags. v1 does not invent editor
permissions from writable profile fields; future editor roles require trusted claims.

contentFactoryUnits/{versionId} and contentFactoryControl/catalog are server-only
Firestore paths with explicit client deny rules. Operations use Admin SDK/ADC
on the existing server. No API keys enter browser bundles. Static middleware
also blocks server bundles/maps and private editorial sources, including Vite's
development filesystem surface. No rules are deployed by this PR.

## Model and validation

FactoryUnit keeps immutable id (logicalId_vN), integer version, optimistic revision
and stable curriculum IDs. It adds officialSectionId, learningAction, recipeAction,
format/language/type/difficulty, payload, source, timestamps, generation metadata,
validation, append-only review history and provenance. Sources support AI-generated,
authored and canonical. v1 generation creates AI-generated drafts; canonical
questions retain their existing Hub path.

Validation checks current specification, verified topic/reviewed skill,
recipe/proof/type/format, nonempty payload, answer keys/choices, language metadata,
visuals, bounded payload, invalid claims/markup and duplicate choices. Numeric
answers use a small arithmetic parser. Python trace/index fixtures use closed
models and require exact corresponding code; arbitrary code is never executed.
Quotation checks confirm an answer exists in the original text, not that its
interpretation is educationally sound.

Fingerprints include subject, skill, language, action, type, normalized content
and semantic answer structure. Option order/key renaming does not evade exact
matching. Numeric masking flags template near-duplicates. Exact duplicates block
approval/publication; near-duplicates require warning acknowledgement and editorial
reasoning. Detectors do not prove semantic equivalence, language or educational quality.

Errors block approval. Every warning must be acknowledged at approve and publish.
Editing resets approval. Queue reads refresh validation against the current
catalog so concurrent duplicate candidates remain visible.

## Versioning and evidence

Editing a published version creates a new needs_review version and leaves the
old release usable. Publishing the approved replacement atomically archives the
previous release. Historical payload/review history remains available to editors.
Optimistic revision and Firestore catalog transaction lock prevent stale reviews
and conflicting version/duplicate decisions.

Hub receives immutable versioned unit IDs. Session question IDs retain that exact
version; learningEvent metadata records unitVersion and logicalUnitId. Old evidence
is never rewritten. Lessons remain explanation events without correctness.
Publishing/opening/lesson completion never grants knowledge state, proof, XP or a
completed topic. Twin logic is unchanged.

Hub loads reviewed content independently of private evidence/bank and refreshes
every 30 seconds, or on re-entry/retry. Failed reads display a real error and do
not substitute draft content. Existing published starter/canonical materials remain.

## Pilot: private review queue

60 KK units are all needs_review, with no reviews/publications. The generator is
controlled-original-fixtures-v1: original constrained drafts authored for this
implementation, not an external Gemini batch or copied exam questions. The live
server generator is wired; no paid external calls were run.

| Subject | Existing skill | Proposed scope | Units |
| --- | --- | --- | ---: |
| Mathematics | math@2026/skill/topic_01_reasoning | Nonnegative roots; small arithmetic/context examples | 10 |
| Mathematics | math@2026/skill/topic_02_reasoning | Integer powers and exponent properties | 10 |
| Informatics | cs@2026/skill/loops | Trace, conditions, bugs, fragments, ranges, nested aggregation | 10 |
| Informatics | cs@2026/skill/lists | Index, mutation, code repairs, slicing, swapping, filtering | 10 |
| Reading | reading_literacy@2026/skill/topic_07_reasoning | Original school/science texts and evidence | 10 |
| Reading | reading_literacy@2026/skill/topic_05_reasoning | Weather observation texts and limitations | 10 |

Each proposed pack has 2 LEARN, 3 APPLY, 2 TRANSFER, 2 RECALL and 1 CHALLENGE.
Automatic validation: **60 pass / 0 fail**. Editorial reviewed/approved/published:
**0 / 0 / 0**. All 60 require founder review before student release. Open
**Admin → Content Factory**, inspect/edit/reject, approve with reasoning and
warning acknowledgement, then deliberately publish.

Pack counts do not prove complete official-topic coverage. Coarse foundation
skills cover broader topics than these examples. Recall units do not certify a
time gap; challenge labels do not replace harder evidence. Reading interpretation,
KK wording, template similarity, difficulty and context diversity require editorial
decisions. No RU pilot packs exist yet.

pilot-review-packet.md contains every payload/key/model for concrete review.
pilot-editorial-revision.md lists all 60 changed IDs and the reason for each change.
Revision 2 retains unpublished v1 IDs, preserves creation time and updates revision/time.
All drafts still need founder review. Reading uses semantic answer contracts, not
quote-matching as a substitute for interpretation. Arbitrary generated code is not
executed by runtime validation; tests execute only trusted authored fixtures through
a restricted Python AST harness. Python 3 is required for test:content-factory
(optionally set PYTHON to its executable path).
pilot-report.json is the revised machine-readable coverage snapshot. The admin
API/UI report reflects live releases, with separate KK/RU full/partial/uncovered
skill counts. Counts concern Factory units; existing Hub starter/canonical content
is not falsely counted as Factory output. No Factory published coverage exists
yet for the 370 topics/421 skills.

## Batch preparation and limits

npm run plan:content-factory -- --subject=cs --language=kk --maxSkills=2 --maxUnits=10
plans missing action slots. Optional --section and --actions scope requests.
Queued/approved work is not regenerated. Planning does not invoke AI or publish;
the admin /plan API uses the live catalog.

Limits: maxSkills 10, maxUnits 50 for planning; one generated unit per request;
30 KB payloads; bounded output tokens; five generation calls/minute per founder;
60 review operations/minute; 5,000 Factory version documents for v1. The catalog
cap fails explicitly. Partitioning, pagination, background jobs, usage budgets and
indexed per-skill duplicate search remain future work. Immutable version docs
provide the scaling boundary.

npm run generate:content-factory:pilot rebuilds only private drafts/reports.
It cannot approve/publish or write Firebase. It must not manufacture editorial
receipts or replace an approved published version.

## Verification

Run test:content-factory, test:content-factory:browser, test:subject-hub, lint,
build and validate:curriculum npm scripts.

Tests cover invalid/unresolved nodes, malicious generator status, answer/model
validation, duplicates, warnings/approval/rejection, version replacement,
historical evidence identity, student provider/Hub discovery, real auth/role
middleware, static protection and account isolation. Browser tests use actual
editor/Hub/provider and real local API workflow with isolated Firebase token
verification/storage. Test approvals are fixtures, not pilot review receipts.
They do not claim production Firestore/ADC/index verification.

No deployment, merge, paid batch generation or automatic editorial publication
is part of this change.
