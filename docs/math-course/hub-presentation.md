# Mathematics Hub — granular course presentation

Based on main `a253379`, including merged PR #35. The official `math@2026`
specification, its wording, topic IDs and the 145 skill definitions are unchanged.
No course content was generated, approved or published in this change.

## Student structure

The Mathematics map renders 10 sections, **18 expandable official topic groups**
and **145 distinct granular lesson rows**. Rows remain in the structure even with
no available material. Opening a skill selects that exact skill in the topic
workspace; its published units alone supply LEARN / APPLY / TRANSFER / RECALL /
CHALLENGE. Topics are visibly curriculum groupings, not giant single lessons.

Rows show ready material count against the ten-slot plan, available actions and
the planned diagram family. Real history is included only with exact skill IDs,
current account ownership and valid timestamps. History counts are explicitly
not mastery. Existing Twin passports remain authoritative and do not inherit
coarse topic proof into split skills.

Original foundation/pilot units keep their original IDs and ownership and are
accessible through a separate existing-materials entry. They are not counted as
ready material for a granular skill without an editorial remapping decision.

The course status shows 18 official topics, 145 skills, 20 editorially reviewed
pilot units and 1,450 planned KK units. It explicitly distinguishes pilot inventory
from live publication. Full available packs are computed from published units
matching every recipe/proof/action/difficulty slot, deduped by logical unit ID.
Current granular full-pack count is zero.

## Independent sources

The existing authenticated `/api/learning-content` path remains intact. A
successful `{units: []}` response produces a neutral empty state. A real API
failure retains its error/retry banner and the full curriculum/skill map. Empty
rows during a failed or pending load indicate that loading is incomplete rather
than silently declaring the course empty. No fallback content was introduced.

## Verification and screenshots

- TypeScript passed (bounded local checker concurrency after a Windows memory
  exhaustion during simultaneous browser/typecheck runs).
- Subject Hub: 25 tests passed, including five new granular presentation tests.
- Math course: 9 tests passed; Curriculum: 10 tests passed; production build passed.
- Browser checks passed at 1440/1024/768/390/320 px, plus touch/keyboard and reduced
  motion. They exercise real HubMain, authenticated client API handling, map,
  workspace, player and evidence flow with isolated auth/storage transports.
- Tests confirm empty and failed API states retain all 18 groups / 145 skills,
  KK/RU names, direct skill selection, disabled actions for empty skills and
  preserved old-material sessions. No live Firebase account was used.

Screenshots were captured from `/learn/math` in that local browser harness:

| View | Desktop | Mobile |
| --- | --- | --- |
| Course map | [1440 px](hub-screenshots/math-1440.png) | [390 px](hub-screenshots/math-390.png) |
| Expanded first official topic | [1440 px](hub-screenshots/first-topic-1440.png) | [390 px](hub-screenshots/first-topic-390.png) |
| Geometry section / topics 14–15 | [1440 px](hub-screenshots/geometry-1440.png) | [390 px](hub-screenshots/geometry-390.png) |

Additional 320 px captures are in the same directory. The geometry section shows
30 planimetry skills; the entire geometry track remains 58 skills across topics
14–18. No merge or deployment was performed.
