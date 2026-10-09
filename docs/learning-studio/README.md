# SQUAD Learning Studio — Warm Precision

Presentation-only redesign from current GitHub main `137965d` (PR #31 merged).
Branch: `codex/squad-learning-studio`. No merge or deployment.

## Visual system

Warm paper study surface on deep navy, Manrope body typography and restrained
Unbounded section numbers. Shared local CSS tokens define the requested palette,
spacing, radii and 180/240 ms motion. A darker muted ink variant keeps small text
above 4.5:1 contrast on paper. Gold marker underlines, cyan concept brackets,
coral misconception strokes, dividers and whitespace replace nested cards.

Subject-specific SVG motifs use coordinate curves, logical/code connectors,
timeline geometry, physics trajectories or editorial text marks. They are
decorative geometry, never generated prerequisites or stock illustrations.

## Redesigned surfaces

- Subject home: open hero, curriculum counts, resume context and subject motif.
- Map: desktop section rail, vertical editorial chapters/topic rows and a context
  rail. Counts and skill states retain their original scopes; a compatible skill
  is never promoted into mastery of an entire official topic.
- SQUAD THINKS: the existing last acknowledged topic, or a neutral invitation to
  choose a topic. No new diagnosis, difficulty inference or estimated duration.
- Workspace: breadcrumb, skill selection, compact Proof Passport and the existing
  five available learning actions rendered as a linear track. Verified-source,
  published-content and signed-in availability checks remain unchanged.
- Focus: one active task, thin progress, minimal subject/action context and the
  original player. General navigation, map rails and curator widget are hidden
  during focus without unmounting those shared systems; they return on exit.
- LEARN: textbook typography and existing interactive teaching visuals.
- Informatics: escaped monospaced code, line numbers and restrained syntax colors.
  Debug lines can be inspected visually; no invented bug line or runtime code eval.
- Reading: 60/40 passage/question composition on desktop; stacked reading on mobile.
  Paragraph numbers are decorative. Evidence highlighting occurs after submission
  only when the original evidence reference literally exists in the passage.
- Feedback: original authored reasoning, gold/cyan correct status or a calm coral
  misconception treatment. Internal evidence descriptions are not printed as extra
  student explanations. No generated explanation, answer key or content rewrite.
- Challenge: distinct action/difficulty/proof labels. Recorded evidence is stated
  only after successful session acknowledgement; mastery remains Twin's decision.
- Empty/error states: small inline notices, neutral line geometry and original retry
  behavior. Unavailable materials never replace the curriculum.

## Mobile behavior

Subject hero → SQUAD THINKS → horizontally scrollable section navigation → topic
rows. Workspace shows skill context, Proof Passport, then a vertical learning
track. Reading stacks passage above question. Focus footer remains sticky with
safe-area padding. All visible buttons retain at least 44 px height. Reduced
motion removes transitions/animation. Keyboard, touch, history navigation and
subject/language switching remain available.

## Validation

| Check | Result |
| --- | --- |
| TypeScript (`npm run lint`) | Passed |
| Production client/server build | Passed; existing large-chunk warning remains |
| Subject Hub/model/service/Studio tests | 20 passed |
| Knowledge Twin tests | 20 passed |
| Published-content transport/backend tests | 9 passed |
| Subject Hub browser checks | All five actions; Math, Informatics, Reading; passed |
| Content Factory browser smoke | Founder review/publish boundaries and released student session/evidence fixture; passed |
| Responsive | 320, 390, 768, 1024, 1440 px; no page overflow |
| Focus shell | Nav/sidebar/widget hidden, nav restored on return |
| Proof rendering | All six states from actual deterministic engine output; Apply stays unsupported when no receipt exists |
| Session behavior | Answer validation, next/back, failed save/retry and acknowledged learningEvents preserved |
| Independent sources | Provider failure/empty, missing evidence, guest/account reset and retry preserved |

Browser checks run in local Edge against real presentation/player/provider code
with isolated auth/Firestore/HTTP fixtures. Screenshots show authored starter
content and controlled test evidence, not a deployed user account. Test publication
is fixture-only; no production pilot approval/publication occurs in these checks.

## Viewport captures

| Width | Subject home |
| --- | --- |
| 320 | [Capture](screenshots/home-viewport-320.png) |
| 390 | [Capture](screenshots/home-viewport-390.png) |
| 768 | [Capture](screenshots/home-viewport-768.png) |
| 1024 | [Capture](screenshots/home-viewport-1024.png) |
| 1440 | [Capture](screenshots/home-viewport-1440.png) |

[Mobile workspace](screenshots/workspace-390.png) ·
[Interactive LEARN](screenshots/learn-focus-1440.png) ·
[Mobile answer/feedback](screenshots/math-feedback-390.png) ·
[Informatics](screenshots/cs-session-1440.png) ·
[Reading](screenshots/reading_literacy-session-1440.png) ·
[Challenge](screenshots/challenge-focus-390.png) ·
[Actual legacy Twin proof fixture](screenshots/legacy-real-proof-mobile.png)

## Files changed

Presentation: `src/features/subjectHub/SubjectLearningHub.tsx`,
`StudioPresentation.tsx` (new reusable components), `LearningSession.tsx`,
`ContentRenderer.tsx`, `subjectHub.css`.

Shared chrome hooks only: `src/App.tsx`, `src/components/Navbar.tsx`,
`src/components/Sidebar.tsx`. No new shared state, unmounting, authentication,
Firebase or reward behavior.

Verification: `tests/learning-studio.test.tsx`, `tests/subject-hub-browser.test.ts`,
`tests/content-factory-browser.test.ts` (old summary selector updated to the same
real count in the new hero), `package.json` test script, this report and captures.

Unchanged: Curriculum OS data, routes, topic/skill IDs, LearningUnit schema,
starter/pilot/question content, Content Factory workflow, published provider,
Knowledge Twin engine, proof policy, Firebase rules, learningEvents builder,
save/acknowledgement service and existing account/security behavior.
