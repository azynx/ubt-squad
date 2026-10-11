# Kazakhstan History B/C — blocked draft, not production-ready

Base main: `420d9d2`. Branch: `codex/history-batches-bc`.

Only existing B/C boundaries were materialized. D–H definitions and legacy crosswalk/question mappings are unchanged. The 40 B skills have 355 units; the 36 C skills have 318 units, exactly matching their existing 8–10-slot profiles. All 673 units remain private `needs_review`, without review/publication receipts.

Same-ID collisions (`kipchak_khanate`, `kazakh_ethnogenesis`, `khanate_foundation`) receive `_b1`/`_c1` scope versions. Old evidence and units remain on their old identities. Registration review concerns topic/identity compatibility; it does not claim that the new content passed a factual/editorial audit.

## Actual audit outcome

Structural validation, exact pack counts, answer grading, source-ID isolation, digest inventory, and exact/numeric fingerprint checks pass. There are 155 B and 138 C **diagram-bearing units**. These counts do not claim that the requested visual categories are fulfilled.

The audit JSON records every digest and the unresolved findings. It explicitly says `blocked_editorial_review_incomplete`; it does not certify a completed factual audit. Generic batch reports discover both batches, show the audit/digest counts, and correctly return `approvalReady=false` and `publicationReady=false`. Both approval and publication commands fail while blockers remain.

### Exact remaining blockers

1. **Visual coverage:** 39 B skills and 34 C skills need the requested map/figure/document/artifact/archaeology/site representations beyond the current relation/timeline/cause diagrams. Individual skill IDs and missing categories are enumerated in each production-audit JSON. No diagram is mislabelled as a photograph or museum artifact. No external media rights are assumed.
2. **Editorial depth:** all 78 TRANSFER tasks (including the two extra comparative transfers) and all 76 CHALLENGE tasks need separately authored unfamiliar cases and mixed discrimination rather than the current template/order tasks. Distractors, Kazakh wording, and conceptual near-duplication need a full editorial pass. Title/skill-sensitive automated fingerprints do not establish semantic uniqueness.
3. **Source specificity:** `medieval_traveller_accounts` (8 units), `culture_13_15_comparison` (10 units), and `kazakh_sources_18` (9 units) require precise additional source anchors and skill-specific examples. The textbook's broad chapter ranges do not establish sufficient coverage. Jalayir geography was corrected and pinned to page 67. Complete claim-by-claim factual/editorial audit is still outstanding; no successful full audit is fabricated.

The reference-only textbook is pinned by SHA-256 and page ranges. Its copyrighted PDF is not redistributed. Disputed exact dates, population/army counts, and supposedly complete original legal codes were not made uniquely correct facts.

## Local commands

```text
npm run produce:history:bc
npm run audit:history:bc
npm run validate:history:bc
npx tsx scripts/validate-history-batches-bc.ts --require-ready
npm run test:history:bc
```

`--require-ready` intentionally exits nonzero until the recorded editorial blockers are resolved. Ordinary validation verifies truthful blocked state, complete inventory and matching digests. Production Firestore is never accessed by these scripts/tests.

Materialization does not create a successful audit. Audit recording does not create founder approval. The generator refuses silent changes to the frozen manifest rosters. Resolve the findings, rerun the full audit and regressions, then let the founder independently approve/publish after quota reset. No merge/deployment/publication was performed.
