# Generic audited batch discovery, approval and publication

`server/contentFactory/batch-manifests/*.json` is the repository catalog. No UI list of subjects, batch letters, counts or unit ID prefixes exists. `build-batch-catalog.ts` discovers every manifest at build, lint and dev startup and generates server-only JSON imports. The resulting server bundle contains the exact repository manifests, seed records and audits; production does not need filesystem hotlinks. Add a manifest and rebuild to discover a future batch. Discovery never approves content.

Current entries reference the existing Math A/B/C and History A records and audits without changing them. All seeds stay private. Firestore overlays still replace exact IDs (including rejection/archive), and student reads still query only persisted published records.

## Adding a batch

Add a version 1 JSON manifest with:

- unique `key`, `subjectId` from the configurable curriculum registry, `batchId`, `language`;
- frozen `requiredUnitIds` and `requiredSkillIds`, independent of mutable Firestore results;
- `unitsFile` and `auditFile` repository JSON paths;
- `auditMapping`: `unitsField`, `blockersField`, optional `dateField` (explicit null when not recorded).

The audit units array must contain each required ID exactly once with a 64-character SHA-256 `contentDigest` produced by the existing Factory validator. Blocker outcome must explicitly be zero or an empty array. Unknown/missing outcomes fail closed. Mapping is field configuration, not subject-specific code. The generator rejects overlapping batch identities, duplicate/undeclared seed identities and traversal paths. Missing sources produce a blocked batch, not fake readiness. Existing Math audits do not record a date; the UI says so rather than substituting file modification/deployment dates.

## Readiness and approval

Server cards count the actual current queue. Readiness requires every expected unit, complete audit coverage, matching current content digests, valid subject/language/skill/version identities, passing current validation, no exact duplicates, no unresolved audit blockers and an eligible lifecycle state. Already-approved records need matching founder receipts. Warnings remain visible and require explicit acknowledgement. A changed digest identifies the changed unit in the report.

Founder-only endpoints:

- `GET /api/content-factory` includes current batch summaries.
- `GET /api/content-factory/batches/:key/report` returns live summary and the private source audit.
- `POST /api/content-factory/batches/:key/approve` accepts only `reviewToken`, a substantive founder `note`, and `acknowledgedWarnings`.
- `POST /api/content-factory/batches/:key/publish` accepts the same bounded command for a separate explicit founder publication.

The token binds the manifest/audit and current unit identities, revisions, states, digests and review receipts. Each existing Firestore transaction rechecks the entire batch and approves at most 80 pending units using the existing workflow and catalog lock (below its 100-update cap). The UI continues with the returned token. Concurrent changes, failed writes and stale requests stop progression. Earlier successful chunks remain committed; the UI refreshes actual counts and reports that partial progress is not a rollback. Reopening a fresh report permits deliberate resumption. Rate limits and the existing catalog size limit still apply.

Approval writes verified founder receipts only. Publication remains the existing separate deliberate workflow. No learningEvents, mastery or XP writes occur. Audit files and generated server sources are blocked from unauthenticated static/Vite access; only authorized report APIs expose private editorial content.

## Separate publication

`publicationReady` requires no pending review, at least one approved unit, and all existing audit/identity/validation gates to pass. The latest approval receipt must belong to a founder with an actor ID and match the current content digest; older matching receipts cannot mask a stale latest receipt. Already-published records also need matching founder publication receipts. No draft, rejected, archived or needs_review unit may be released.

The report dialog states how many approved units will become visible, shows already-published counts, drift, blockers and warnings, and requires a new publication note (12–3000 characters), acknowledgement of every current warning, and **Confirm publication**. Approval never invokes publication. Individual publication uses the same note/warning gating in the UI; the server remains authoritative and repeats validation.

Each publish command re-reads and revalidates the full batch inside the existing Firestore catalog transaction. Only approved units transition to published via the existing workflow. Content and answer payloads remain unchanged. A chunk contains at most 80 total unit writes, including any archival of older releases; it never raises the store's 100-record mutation cap. Response `publishedThisRequest` counts only newly published required units, and `report.published` is the actual total. After completion, a command using the current report token returns zero publications without new review receipts. A stale replay is rejected and must reload.

After any stopped chunk, the UI refreshes the server report, displays the real published/remaining counts (or explicitly says counts are unavailable), and requires reopening the report for fresh confirmation. It never claims that earlier committed chunks rolled back. For example, after the first 80 units commit and the second request fails, the first 80 remain visible; **Continue publication** resumes the remaining approved units. Rate-limit/storage failures follow this same path.

Student `GET /api/learning-content` still reads only persisted `published` records, then checks publication/approval provenance in the existing provider. Approved units remain invisible. Batch publication writes only Factory unit lifecycle/review metadata and the existing catalog lock, with no XP, mastery, learningEvents or study-progress writes.

## Verification

`npm run test:audited-batches` tests repository discovery, arbitrary future manifests, Physics, drift/missing units/incomplete audits/blockers, warnings, multi-chunk receipts, other-subject preservation, founder authorization, replay rejection and private student providers.

`npm run test:audited-batches:browser` mounts the real Admin and real API routes with isolated auth/storage. Set `BATCH_WEBKIT=1` for WebKit. It verifies every current card, individual publication gating, separate confirmation, all chunks, approval without publication, a simulated second-publication-chunk storage failure, accurate partial counts, deliberate resumption, published-only student visibility, other-subject preservation, private reports, account-switch cleanup and desktop/390px mobile. Fixture approvals/publications never touch repository records or production Firestore.

Publication implementation verification: full TypeScript and production build passed. Batch/Factory/Math A-C/History A/curriculum suites: 59 passed; one optional Firestore-emulator test skipped because no emulator is configured. The 11 batch tests include 274+ chunked publication, audit/approval drift, immediate validation (even with matching digests), exact duplicates, authorization, note/warnings, idempotent completion, concurrent-edit partial progress and the write bound including older-version archives. Chromium and WebKit passed the real generic Admin/API flow. The Admin select truncates overlong selected text inside its own control to prevent WebKit mobile overflow; page overflow is not hidden.

Current main had removed `tsconfig.json` while retaining `lint: tsc --noEmit`. This branch restores the previous compiler configuration so the full TypeScript check runs rather than printing compiler help. Repository content/audit JSON is unchanged. These tests do not read or change live production approval/publication counts.
