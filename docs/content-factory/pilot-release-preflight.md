# Pilot publication preflight — execution pending

The founder explicitly approved all 60 revision-2 units in this task after manual
review. `pilot-release-preflight.json` pins their IDs, draft revision, immutable
version and exact `contentDigest` at content commit `e444cf4`. No content was
regenerated or edited after that approval. This manifest records intent and
content identity; it is not a Firebase-authenticated approval/publication receipt.

## Final local student-path smoke

Passed with the actual editor, provider, Subject Hub, learning session,
`saveHubSession` and evidence builder. Only Firebase verification/storage transport
was isolated. The local test HTTP store acknowledged the event before success.

- needs_review and approved-only units were excluded; the provider returned only
  the deliberately published test fixture.
- Student selected the topic, started a session, answered 2⁵ = 32, saw correct
  operation-specific feedback and finished.
- A failed commit produced a save error and no success/event; retry acknowledged
  one `learningEvents/{id}` write before “Сессия сақталды”.
- Event retained `questionId=cf_pilot_2_3_v1`, `unitVersion=1`,
  `logicalUnitId=cf_pilot_2_3`, real answer correctness and completion metadata.
- No mastery/XP write occurred. Content completion does not award knowledge
  proof directly; existing Twin logic remains unchanged.

This is a local transport smoke, not a production Firestore acknowledgement.
Factory tests: 19 passed / 1 emulator skip. Hub tests: 15 passed. TypeScript and
production build passed. Browser smoke passed. Test approvals/publications were
isolated fixtures and did not change the 60 repository drafts or production.

## Deployment/access blocker

PR #30 remains Draft. Current main is `47d6f72`, preceding Content Factory.
The known Preview URL is `https://squad-225532553967.asia-southeast1.run.app`.
Its observed index bundle `index-Vvzkra5S.js` contains neither ContentFactoryAdmin
nor SubjectHubMain; founder administration did not offer Content Factory.
No local Firebase/Google Cloud ADC or deployment CLI is configured.

Real approve/publish operations performed in this task: **0 / 0**.
The founder's content decision is accepted; applying it through the verified
founder endpoint is pending deployment/access, not another editorial review.

## Resume through the existing trusted workflow

1. Open a deployed PR #30 Preview in the verified founder session and verify the
   project/database target.
2. Compare each live unit with the pinned revision/contentDigest; stop on any
   mismatch. Never regenerate the approved content.
3. Apply founder APPROVE with explicit warning acknowledgements and substantive
   founder review notes, using optimistic revision checks.
4. Verify a real student session and server-acknowledged learningEvent before
   pilot publication. Do not claim the local fixture as that verification.
5. Apply explicit PUBLISH to precisely the same 60 digests, then read back their
   approval/publication receipts and authenticated student-provider results.

Intended KK scope: Math roots/powers, Informatics loops/lists, Reading Literacy
science/weather: 20 units per subject, 10 per skill, six skills in total.
If all six packs publish, Factory coverage will leave **415 of 421 KK skills**
uncovered and **421 RU skills** uncovered. These are projected counts, not a
claim that publication already happened; legacy Hub content is separate.

No merge, deployment, next-batch generation or production publication occurred.
