# Repository course publication

Main command: `npm run course:publish`. Also: `course:check`, `course:resume`,
`course:verify`, and `course:publish -- --dry-run`.

## Ownership and discovery

Batch manifests select repository JSON inventories and pinned audit files. The
units files are the canonical inventories. Adding a new unit does not require
editing frozen audited identity lists: discovery and the generated private
catalog include it, but an old audit never approves that new unit. Adding a
subject still requires its real curriculum/specification/skill registration.
Existing identifiers, scope mappings and historical learning evidence are not
reparented. The current curriculum is an UNT skill tree, not a grade tree; this
pipeline does not invent school-grade assignments.

The generated `public/course-content/release.json` contains only student DTOs
and navigation. It contains no private authoring records/audits/review receipts.
Navigation follows official topic order and keeps exact skill and version IDs.
The existing Hub opens `?unit=...&language=kk|ru` links. Both frontend and the
default student API read static releases; progress/authentication remain separate.
The shared question bank, FLOW, chat and user-learning services are preserved;
their runtime database calls are outside this content publication command.

## Validation and automatic approval

Structural validation uses the existing curriculum/content validator. Question
identity ignores titles, option IDs, topic and skill names, and keeps the actual
question/context/representation. Cheap token similarity selects bounded pairs
for further semantic review. An uncertain candidate is blocked, not declared a
confirmed semantic duplicate. Safe correction currently trims prose boundaries
and option text; it does not change code, answer keys, facts or frozen audits.

Complete existing editorial audits with zero unresolved blockers and exact
content digests are reusable quality evidence. Automatic approval is a pipeline
decision, never a fabricated founder receipt. Partial/incomplete audits do not
establish factual confidence. History B/C therefore remain private.

For genuinely new semantic content, configure `reviewer` in
`course-pipeline.config.json`:

```json
{
  "model": "YOUR_LICENSED_GEMINI_MODEL",
  "contextFile": "docs/content-factory/unit-source-context.json",
  "maxReviews": 20
}
```

`GEMINI_API_KEY` stays in the process environment. Source context is a JSON object
keyed by unit ID, each value `{digest,sources:[{file,sha256,anchor,excerpt}]}`.
Files must be repository `docs/` text/JSON/Markdown sources. Excerpts must exist
in their exact hashed file. This is authoring provenance, not a manual approval
queue. Only the current unit, up to six bounded excerpts and up to four candidate
units reach the model. All factual/answer/alignment/language/distractor/reasoning/
source-coverage checks must pass, confidence must be at least 0.98, and cited
anchors must belong to the supplied evidence. No API key, missing evidence,
unsupported source, malformed result or ambiguity blocks that unit. API failure
or review budget exhaustion stops safely for resume. A model confidence number
without source coverage cannot approve historical facts. No real model calls
were made during implementation testing.

## Cache, checkpoints and partial release

`.cache/course-pipeline/` holds an exclusive process lock, per-unit review journal,
state hashes and checkpoints. A dead-process lock can be recovered. Cache keys
include immutable identities/lifecycle, source content, pinned audits, curriculum,
validator, renderers, assets, repository source documents and reviewer policy.
Changing one unit invalidates its entry; changing review dependencies deliberately
invalidates affected trust. Already cached semantic reviews are not repeated.
Each completed unit survives an interruption. Stage checkpoints are DISCOVERED,
STRUCTURE_VALIDATED, CONTENT_VALIDATED, DEDUPLICATED, REGISTERED, BUILT, DEPLOYED,
VERIFIED. `resume` reevaluates hashes and continues from safe cached work, checks
the built release hash and skips successful identical deployment.

Invalid units go to `logs/rejected-units.json`. Valid units still register and
build. Previously verified static releases survive a failed replacement. Explicit
rejection/archive is respected. Published immutable IDs cannot be rewritten:
create a new version. Cross-batch identity collision, missing canonical inventory
or an invalid release stops the whole operation. Dry-run writes no cache, files,
logs, release, build or deployment.

## Migration gate and production deployment

The old production provider may have founder-published Firestore overlays not in
Git. Replacing it blindly would remove those lessons. Deployment therefore requires
an offline publication export imported with:

`npm run course:import-legacy -- /absolute/path/to/saved-export.json`

The input is `FactoryUnit[]`; only genuine founder approval AND publication
receipts matching the current digest pass the old provider's validator. An empty
export is appropriate only when the previous publication catalog is confirmed
empty. This command writes `server/contentFactory/data/legacy-published.json`;
it NEVER fetches, changes or deletes Firestore. Imported versions remain usable
by their original IDs. An offline export was unavailable in this environment, so
the production migration gate remains intentionally closed. No automatic empty
export is generated.

Current deploy target is the existing `squad` Cloud Run service in
`grand-runway-jpthm`, `asia-southeast1`. The adapter invokes only `gcloud run deploy`
with source/project/region/service; it does not invoke seeding, functions, database
migrations or rules/index deployment. Docker builds from repository assets,
excludes environment secrets, and the server respects Cloud Run's `PORT`.
Authenticated `gcloud` and Cloud Build/Run permissions are required. That CLI is
absent here; no production deployment was performed. The container itself was
not Docker-built locally.

An optional Firebase Hosting adapter is supported only for a separately configured
Hosting target. It uses `firebase deploy --only hosting:<target>`, never Firestore
or Functions. Current UBT SQUAD uses Cloud Run, so no Hosting config is fabricated.

Post-publish verification requires the exact release ID and valid JSON, validates
all unit/navigation identities, local assets and subject routes. Release integrity
is SHA-256, not a security signature. The browser regression additionally opens
actual Hub sessions in Chromium/WebKit on desktop/mobile with Firestore calls
forbidden. HTTP 200 SPA HTML alone is never accepted as a content release.

## Verification status

Actual repository inventory: six batches, 1,817 units. Static eligible release:
1,143 units. Rejected: History B/C's 673 incompletely audited units and Math A
`cf_math_a_trig_identities_09_v1`, which repeats `_05_v1`. Draft JSON inventories
and their audit manifests remain intact. Production deployment and production
post-publish verification are NOT PASS: offline legacy migration and deployment
credentials/CLI are unavailable. Local build and Chromium/WebKit static course
flows passed with zero database operations. The implementation does not claim
that incomplete History batches are publication-ready.

The acceptance fixture covers A/B/C, new valid content, exact duplicate, whitespace
fix, critically invalid key, partial release, cached rerun, interruption/resume,
future batch discovery, frozen audits, legacy migration, immutable replacement
and explicit revocation. Dependency-graph inspection rejects Firebase SDK/store/
application AI-service imports in the pipeline executable. Browser verification
forbids database SDK operations and external requests. User-runtime tests remain
separate; the Firestore emulator test is skipped without an emulator.

SDK references: [Gemini GenerateContent](https://ai.google.dev/api/generate-content)
and [Cloud Run deploy](https://docs.cloud.google.com/sdk/gcloud/reference/run/deploy).
