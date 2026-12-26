# SQUAD Learning Studio — Constellation

Presentation-only redesign from current GitHub main `137965d` (PR #31 merged).
Branch: `codex/squad-learning-studio`. No merge or deployment.

## Visual system

Deep navy subject hero on a lavender studio surface, mint proof/context zones,
peach chapter headers and gold action buttons. Subject home uses a bold Unbounded
heading; task text remains Manrope for readability. Local fonts are retained.
No external font requests are introduced.

Original SVG scenes give subjects a distinct identity: geometric solids for math,
a code window for informatics, an open book for reading/languages and architectural
geometry for history. Geometry is decorative, never generated prerequisites,
student evidence or stock illustration. Each SVG gradient uses React useId to
avoid collisions. Desktop art sits beside the title; mobile art moves above it.

Curriculum chapters retain their editorial topic rows, grouped by tinted chapter
headers. Rounded interactive surfaces, restrained orbit lines and shallow gold
button shadows follow the supplied references. Focus mode uses a quiet lavender
reading surface, selected answers use violet, and real feedback uses mint/coral.
The original accessible sizes, reduced-motion handling and error semantics remain.
Small hero metadata is contrast-tested against the actual dark hero background.

### Pangram Pangram type shortlist

- [PP Neue Montreal / Neue Montreal Text](https://pangrampangram.com/products/neue-montreal):
  recommended UI/body family; the foundry documents Cyrillic support and a Text
  variant designed for smaller sizes and long reading.
- [PP Right Grotesk Wide](https://pangrampangram.com/products/right-grotesk):
  recommended expressive heading candidate; the foundry documents Cyrillic cuts.

These are recommendations, **not installed fonts**. The public specimen text does
not individually confirm every Kazakh glyph (Ә Ғ Қ Ң Ө Ұ Ү Һ І); inspect the exact
licensed font files before switching. Cyrillic support alone is not sufficient.
The current local Manrope/Unbounded combination stays usable in KK/RU.

[Foundry licensing FAQ](https://pangrampangram.com/pages/faq): trial fonts are for
personal/noncommercial use. The foundry categorizes WebApps under App License,
with coverage based on active users. No trial or paid font files were downloaded,
no purchase was made and no unlicensed fonts were bundled. Font replacement can
follow once the project's appropriate license and Kazakh glyph coverage are known.

## Redesigned surfaces

- Subject home: dark illustrated hero, real curriculum counts and resume context.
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
- Empty/error states: small inline notices, neutral geometry and original retry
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
