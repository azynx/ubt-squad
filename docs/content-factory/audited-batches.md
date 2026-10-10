# Generic audited batch discovery and approval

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

The token binds the manifest/audit and current unit identities, revisions, states and digests. Each existing Firestore transaction rechecks the entire batch and approves at most 80 pending units using the existing workflow and catalog lock (below its 100-update cap). The UI continues with the returned token. Concurrent changes, failed writes and stale requests stop progression. Earlier successful chunks remain approved; the UI refreshes actual counts and reports that partial progress is not a rollback. Reopening a fresh report permits deliberate resumption. Rate limits and the existing catalog size limit still apply.

Approval writes verified founder receipts only. Publication remains the existing separate deliberate workflow. No learningEvents, mastery or XP writes occur. Audit files and generated server sources are blocked from unauthenticated static/Vite access; only authorized report APIs expose private editorial content.

## Verification

`npm run test:audited-batches` tests repository discovery, arbitrary future manifests, Physics, drift/missing units/incomplete audits/blockers, warnings, multi-chunk receipts, other-subject preservation, founder authorization, replay rejection and private student providers.

`npm run test:audited-batches:browser` mounts the real Admin and real API routes with isolated auth/storage. Set `BATCH_WEBKIT=1` for WebKit. It verifies every current card, confirmation, all chunks, zero publication, private reports, account-switch cleanup and desktop/390px mobile. Fixture approvals never touch repository records or production Firestore.

Verified on this branch: full TypeScript, production build and curriculum validator passed. Batch/Factory/Math A-C/History A/Subject Hub/curriculum suites: 70 passed; one optional Firestore-emulator test skipped because no emulator is configured. Chromium and WebKit passed the real generic Admin/API flow. The Admin select truncates overlong selected text inside its own control to prevent WebKit mobile overflow; page overflow is not hidden.
