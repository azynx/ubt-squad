# Mathematics course foundation — review checkpoint

Based on main `4879c64` (merged Math Visual Engine PR #33).
This is the first requested deliverable: taxonomy, geometry architecture and
coverage plan. It is not a completed or published Mathematics course.

## Proposed scope

- Official specification: `math@2026`, unchanged 10 sections / 18 topics.
- Proposed granular skills: **145** (87 algebra/analysis, 58 geometry).
- Planned first-language content: **1,450 KK units**, 10 slots per skill.
- Newly generated / approved / published course units: **0 / 0 / 0**.
- Original 20 Mathematics pilot revision-2 records remain unchanged, including
  IDs, versions, skill ownership and digests. Reuse candidates are recorded
  separately; they are not credited as completed granular packs.
- All 145 mappings need review. Fourteen skills additionally require textbook
  scope alignment; internal pedagogy is not an official curriculum claim.
- Production publication status is unknown: this report inventories repository
  records and does not claim to have read live Firestore.

| Batch | Official topics | Skills | Planned KK units |
| --- | --- | ---: | ---: |
| A | 01–04 | 27 | 270 |
| B | 05–09 | 28 | 280 |
| C | 10–13 | 32 | 320 |
| D | 14–15 | 30 | 300 |
| E | 16–18 | 28 | 280 |

Each production run is capped at two skills / 20 units. Generate only after the
relevant mapping is reviewed, validate, produce a review packet and stop for
editorial review. Approval and explicit publication use the existing workflow.

## Review artifacts

- [Complete bilingual skill map](skill-map.md)
- [Machine-readable coverage and original pilot digests](coverage.json)
- [Geometry architecture, integration and limitations](geometry-architecture.md)

The Hub reuses the Math Visual Engine from main through optional geometry
metadata. A bounded adapter adds schematic 3D vectors. Assessment diagrams reject
computed worked-solution displays. Cross-section rendering remains unfinished
and is explicitly excluded from completed coverage.

## Verification

TypeScript and production build passed. Taxonomy/geometry tests: 9 passed;
Subject Hub tests: 20 passed; Content Factory tests: 19 passed, one Firestore
Emulator test skipped because no emulator was available. Existing Curriculum,
Twin and Math Visual unit suites also passed during this checkpoint.

Browser smoke tests passed for the real geometry renderer/player at 320, 390
and 1440 px, and for existing Hub and Factory flows. They use isolated fixtures;
they do not claim a live-account or production Firestore verification. Content
completion does not write mastery or rewards.

The remaining work is editorial mapping/scope review followed by content batches
A–E, per-batch validation/review and explicit founder publication. All granular
packs are currently incomplete. No merge or deployment is part of this checkpoint.
