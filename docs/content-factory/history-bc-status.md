# History B/C — continuing PR43, still blocked

Base main: `420d9d222b66b4ce0cf4ded1e703a9d00dd37432`. Branch: `codex/history-batches-bc`.
The existing 673-unit inventory, IDs, slots, skill identities and frozen manifests are preserved. All units remain `needs_review`; no founder approval/publication receipts, production Firestore writes, merge or deployment.

## Actual progress

All 78 TRANSFER and 76 CHALLENGE tasks have separately authored replacements in `history-bc-assessment-revisions.txt` plus two distinct comparative transfers. Authored presence does not certify pedagogical quality. Nine source-specific stage tasks have completed source/key/editorial review; the remaining 145 require that review, including improvement of shallow cases and distractors, natural Kazakh and semantic duplication.

Student-unit visuals now include coordinate-based educational geographic locators, verified partial dynasty trees, 15 skill-specific functional culture panels and seven locally optimized source images. Modern coastline/region locators are not historical borders or territory-change maps. Conditional object illustrations are explicitly labelled and do not fulfill museum/portrait/document requirements.

Local reusable images, each with creator, source URL, individual license URL, retrieval date, local filename, SHA256 and modification notes in `batchBCAssets.json`:

- Otrar archaeological site: GaiJorayev, CC BY4.0, modern aerial photo.
- Otrar coin: Петров Эдуард, CC BY-SA4.0; artifact photograph, museum ownership unverified.
- Kultegin: ChelseaFunNumberOne, CC BY-SA4.0; modern ENU replica, not original inscription.
- Yasawi mausoleum: Adam Harangozó, CC BY-SA4.0; modern site photograph.
- Codex Cumanicus: Géza Kuun1880 edition, public-domain title page, not medieval manuscript original.
- Rubruck: anonymous medieval illuminator, public-domain MS66A f67r; XIV-century copy, disputed action in illustration not asserted as certain.
- N.Rychkov: public-domain1772 edition title, distinguishes journey1771 from publication1772.

Natural Earth modern land/lake basis is public domain with pinned original hashes. UNESCO site coordinates are distinguished from rounded regional centroids. No runtime image hotlinks. Reference-only copyrighted source PDFs/HTML remain outside the repository; no scans from the modern textbook are redistributed.

The three previously missing source anchors are now pinned: UNESCO report PDF144/printed135 for Kayalyk/Rubruck; e-history XIV–XV culture sections for written/oral channels; XVIII introductory paragraphs and original Rychkov title for1771/1772. Karakhan fiscal rights have a separate definition/restrictions anchor and textbook131. Adjacent disputed statements in those sources are explicitly excluded.

35 individually named unit revisions have completed factual claim/key/representation review (B27,C8), recorded in `history-bc-factual-review-notes.json` and digest-bound `history-bc-factual-review.json`. The other 638 units are not factually signed off. This is a completed subset review, not a completed batch audit.

## Exact remaining blockers

1. Visual requirements: B16 skills, C25 skills still have missing categories. See `history-batch-b/visual-coverage.json` and `history-batch-c/visual-coverage.json` for every skill/category, fulfilled representation, missing requirement and empty waiver list. Remaining territory changes, figures, museum artifacts, original inscriptions/documents, site photography and relevant dynasty models cannot be replaced by generic diagrams. No rights or unsupported historical likenesses are assumed.
2. Pedagogy/editorial: B37 TRANSFER +37 CHALLENGE and C36 TRANSFER +35 CHALLENGE remain pending full review. The revised Karakhan challenge fixes a false-statement feedback bug; original traveller author/occupation ambiguity was also removed. Exact fingerprints pass but do not close semantic-duplicate review.
3. Factual audit: B328 + C310 remaining units require claim-by-claim review of historical statements, chronology, sources and answer ambiguity. Changed reviewed digests lose their sign-off; builds never create factual approval.

`approvalReady=false`, `publicationReady=false`. All673 audit digests match; changedSinceAudit=0. Digest inventory is not full factual/editorial certification. Generic Content Factory discovery/approval remains subject-independent; unrelated future manifests do not depend on History assets.

## Revisions and verification

Do not rerun baseline `produce:history:bc` to regenerate these packs. Explicit revisions operate on existing IDs:

```text
npx tsx scripts/revise-history-bc.ts
npx tsx scripts/revise-history-bc-sources.ts
npx tsx scripts/build-history-bc-resource-pin.ts --refresh-unit-pins
```

Resource pins bind actual student renderer source, diagrams, geography, local media metadata and optimized image bytes to each visual unit. Text hashing normalizes CRLF/LF; media hashing remains byte-exact. Ordinary lint/build recompute expected resources but never mutate drafts or sign off reviews.

Only after the explicitly named revisions are reviewed: `record-history-bc-factual-review.ts --record-reviewed-revisions`. This command records manual notes for35 named units; it cannot turn all673 into audited content.

```text
npm run audit:history:bc
npm run validate:history-course
npm run validate:history:bc
npm run validate:curriculum
npm run test:history:bc
npm run test:history:bc:browser
```

`validate-history-batches-bc.ts --require-ready` intentionally fails while the above blockers remain. Normal validation verifies truthful blocked state, frozen inventory, exact digests, private gates and grading. Chromium/WebKit visual fixtures use the actual student renderer at1440px/390px, verify local image decoding, disclosure, maps, dynasty/culture interactions and overflow without auth or Firestore.

## Verification of this continuation

Full TypeScript and production build PASS (existing large-chunk warning remains). Combined History B/C, History A/course, Content Factory/API/editorial/generic batch discovery, student-content/learningEvents isolation, Subject Hub and Math A/B/C regressions: 81 PASS, 1 Firestore-emulator SKIP because no emulator is configured. No production Firestore dependency.

History curriculum, shared curriculum/source hashes, B/C manifest/inventory/digests and exact fingerprint checks PASS. Chromium and WebKit exercise all76 skill visuals at1440px/390px, local image decoding/provenance disclosure, geographic locators, dynasty and culture controls. WebKit passed a clean retry after an initial browser-process startup closure. Screenshots inspected locally; no content approval/publication.

Approval-ready validation intentionally FAILS with visual-coverage, stage-editorial-depth and factual-review-completion. Ordinary validation reports355/318 matching digests and changedSinceAudit0. Exact/normalized fingerprint checks are not semantic duplicate certification.
